#!/usr/bin/env node
/*
 * Real-Firefox smoke test (development only, zero dependencies).
 *
 * The Firefox counterpart of smoke.mjs. Firefox has no CDP, so this drives it
 * over WebDriver BiDi (--remote-debugging-port), installs the Firefox build of
 * the extension as a temporary add-on with `webExtension.install`, and clicks
 * links with trusted input from `input.performActions`. Privileged calls run in
 * the welcome page the extension opens on install. All pages are served
 * from 127.0.0.1; smoke.test is mapped to it with `network.dns.localDomains`.
 *
 * DEVIATION (test-only), as in smoke.mjs: the copy under test gets
 * `host_permissions: ["http://smoke.test/*"]`, because permission prompts and
 * toolbar clicks cannot be automated. It exercises the persistent-site-access
 * path, not activeTab or the prompts. (The Firefox build already holds the
 * `menus` permission; the menu is turned on with the settings page's button.)
 *
 * Firefox has no service worker to stop. Instead the event page's idle
 * timeout is lowered (extensions.background.idle.timeout), so the background
 * can be suspended between clicks for the whole run, and one check waits past
 * the timeout on purpose before clicking.
 *
 * Usage: FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox node tests/browser/smoke-firefox.mjs
 *        [--headed]   (default: -headless)
 *        SMOKE_SCREENSHOTS=<dir> also saves the welcome, settings and panel
 *        pages as PNGs (the panel rendered in a tab, with a route on). BiDi
 *        can't capture extension pages, so for this the copy also gets
 *        `<all_urls>` (for tabs.captureVisibleTab): the pages then show broad
 *        site access. Use a run without it for the check results.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { firefoxManifest, GECKO_ID } from '../../tools/firefox-manifest.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FIREFOX = process.env.FIREFOX_PATH || '/Applications/Firefox.app/Contents/MacOS/firefox';
const HEADED = process.argv.includes('--headed');
const SHOTS = process.env.SMOKE_SCREENSHOTS;
const IDLE_MS = 2000;
if (!existsSync(FIREFOX)) {
  console.error('Set FIREFOX_PATH to a Firefox executable.');
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// ------------------------------------------------------------ local server
const PAGE = `<!doctype html><meta charset="utf-8"><title>smoke source</title>
<style>a,button{display:block;margin:6px;font-size:18px}</style>
<a id="rel" href="/dest?n=1">relative</a>
<a id="rel2" href="/dest?n=2">relative 2</a>
<a id="blank" href="/dest?n=blank" target="_blank">blank</a>
<a id="frag" href="#here">fragment</a>
<a id="dl" href="/dest?n=dl" download>download</a>
<a id="top" href="/dest?n=top" target="_top">top</a>
<a id="prevented" href="/dest?n=prevented">prevented by page</a>
<a id="creds" href="http://u:p@127.0.0.1/dest?n=creds">credentials</a>
<a id="lan" href="/dest?n=lan">loopback address</a>
<p id="here">here</p>
<script>document.getElementById('prevented').addEventListener('click', e => e.preventDefault());
document.getElementById('lan').href = 'http://127.0.0.1:' + location.port + '/dest?n=lan';</script>`;
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  res.setHeader('content-type', 'text/html; charset=utf-8');
  if (url.pathname === '/source') return res.end(PAGE);
  if (url.pathname === '/dest') return res.end(`<!doctype html><title>dest ${url.search}</title><p>dest</p>`);
  res.statusCode = 404;
  res.end('not found');
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const HOST = 'smoke.test';
const BASE = `http://${HOST}:${server.address().port}`;

// ------------------------------------------------------- extension copy
const work = mkdtempSync(path.join(process.env.SMOKE_TMP || tmpdir(), 'lr-smoke-ff-'));
const extDir = path.join(work, 'ext');
mkdirSync(extDir);
for (const f of ['background.js', 'content.js', 'popup.html', 'popup.js', 'ui.css', 'LICENSE',
  'options.html', 'options.js', 'welcome.html', 'welcome.js', 'lib', 'icons', 'fonts', 'media', '_locales']) {
  cpSync(path.join(ROOT, f), path.join(extDir, f), { recursive: true });
}
const manifest = firefoxManifest(JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')));
manifest.host_permissions = [`http://${HOST}/*`, ...(SHOTS ? ['<all_urls>'] : [])];
writeFileSync(path.join(extDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

// ---------------------------------------------------------------- launch
const UUID = randomUUID();
const EXT = `moz-extension://${UUID}`;
const profile = path.join(work, 'profile');
mkdirSync(profile);
const prefs = {
  'network.dns.localDomains': HOST,
  'dom.security.https_first': false,
  'dom.security.https_first_pbm': false,
  'dom.security.https_only_mode': false,
  'extensions.webextensions.uuids': JSON.stringify({ [GECKO_ID]: UUID }),
  'extensions.background.idle.timeout': IDLE_MS,
  'browser.shell.checkDefaultBrowser': false,
  'datareporting.policy.dataSubmissionEnabled': false,
  'toolkit.telemetry.reportingpolicy.firstRun': false
};
writeFileSync(path.join(profile, 'user.js'),
  Object.entries(prefs).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));

const browser = spawn(FIREFOX, ['-profile', profile, '-no-remote', '--remote-debugging-port', '0',
  ...(HEADED ? [] : ['-headless']), 'about:blank'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  // BiDi may evaluate scripts in moz-extension: pages only with this set.
  env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' }
});
const wsUrl = await new Promise((resolve, reject) => {
  let log = '';
  const timer = setTimeout(() => reject(new Error(`Firefox did not start BiDi:\n${log}`)), 30000);
  const onData = (chunk) => {
    log += chunk;
    const m = log.match(/WebDriver BiDi listening on (ws:\/\/\S+)/);
    if (m) { clearTimeout(timer); resolve(m[1]); }
  };
  browser.stdout.on('data', onData);
  browser.stderr.on('data', onData);
});

async function cleanup(code) {
  try { await bidi.send('browser.close'); } catch {}
  browser.kill('SIGTERM');
  server.close();
  await sleep(500);
  try { rmSync(work, { recursive: true, force: true }); } catch {}
  process.exit(code);
}

// ------------------------------------------------------------ BiDi client
class BiDi {
  constructor(url) {
    this.ws = new WebSocket(`${url.replace(/\/$/, '')}/session`);
    this.id = 0;
    this.pending = new Map();
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.type === 'error') reject(new Error(`${m.error}: ${m.message}`)); else resolve(m.result);
      } else if (m.method === 'browsingContext.userPromptOpened') {
        // e.g. Firefox's "log in with credentials?" confirm on the credential link.
        this.send('browsingContext.handleUserPrompt', { context: m.params.context, accept: false }).catch(() => {});
      }
    };
    this.opened = new Promise((resolve, reject) => { this.ws.onopen = resolve; this.ws.onerror = reject; });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  /** Runs an async function body in a context; values cross as JSON. */
  async run(context, body) {
    const r = await this.send('script.evaluate', {
      expression: `(async () => JSON.stringify(await (async () => { ${body} })()))()`,
      target: { context }, awaitPromise: true, resultOwnership: 'none'
    });
    if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
    return r.result.type === 'string' ? JSON.parse(r.result.value) : undefined;
  }
}

const bidi = new BiDi(wsUrl);
try {
  await bidi.opened;
  const session = await bidi.send('session.new', { capabilities: {} });
  await bidi.send('session.subscribe', { events: ['browsingContext.userPromptOpened'] });
  const installed = await bidi.send('webExtension.install', { extensionData: { type: 'path', path: extDir } });
  record('extension installs as a temporary add-on', installed.extension === GECKO_ID,
    `Firefox ${session.capabilities.browserVersion}, id ${installed.extension}`);

  async function contexts() {
    return (await bidi.send('browsingContext.getTree', {})).contexts;
  }
  async function findContext(url, tries = 50) {
    for (let i = 0; i < tries; i++) {
      const c = (await contexts()).find((x) => x.url === url);
      if (c) return c.context;
      await sleep(100);
    }
    throw new Error(`no browsing context at ${url}`);
  }

  // An extension page to drive privileged APIs. BiDi won't navigate a tab to
  // a moz-extension: URL, but the extension opens its welcome page on install.
  let opt = null;
  for (let i = 0; i < 100 && !opt; i++) {
    opt = (await contexts()).find((c) => c.url.startsWith(`${EXT}/welcome.html`))?.context;
    if (!opt) await sleep(100);
  }
  if (!opt) throw new Error('the welcome page did not open on install');
  record('welcome page opens on install', true);
  await sleep(500);
  const X = (body) => bidi.run(opt, body);

  // ---- the welcome page names Firefox, not Chrome and Edge
  const fact = await X(`return document.querySelector('.hero__fact .chip').textContent;`);
  record('welcome page names Firefox as the supported browser', /Firefox 140/.test(fact) && !/Chrome/.test(fact), fact);

  // ---- the welcome page asks for all websites up front, and says why and what it isn't used for
  // (the test copy holds only the test site, so the ask shows unless screenshots added <all_urls>)
  const ask = await X(`const shown = (id) => !document.getElementById(id).hidden;
    const card = document.getElementById('access');
    return { actions: shown('access-actions'), cta: shown('cta-access'), on: shown('access-on'),
      words: [...card.querySelectorAll('h2, .card__head p, h3, .access-ask__col p, li, .access-ask__uses, .access-ask__fine')]
        .every((n) => n.textContent.trim().length > 0) };`);
  record('welcome page asks for all websites, with the reasons and what it won\'t do',
    SHOTS ? ask.on && !ask.actions && !ask.cta && ask.words : ask.actions && ask.cta && !ask.on && ask.words, JSON.stringify(ask));
  if (!SHOTS) {
    const skipped = await X(`document.getElementById('skip-all').click();
      return { note: !document.getElementById('access-skipped').hidden, actions: !document.getElementById('access-actions').hidden };`);
    record('"Not now" closes the ask and says how to allow sites later', skipped.note && !skipped.actions, JSON.stringify(skipped));
  }

  const promiseStyle = await X(`const p = chrome.tabs.query({});
    return { chromePromise: !!p && typeof p.then === 'function', hasBrowser: typeof browser === 'object' };`);
  record('chrome.* returns promises in Firefox MV3', promiseStyle.chromePromise, JSON.stringify(promiseStyle));

  const access = await X(`return await chrome.permissions.contains({ origins: ['http://${HOST}/*'] });`);
  record('test copy holds host access to the test site', access === true);

  const ids = await X(`
    const A = await chrome.windows.create({ url: '${BASE}/source', focused: true });
    const B = await chrome.windows.create({ url: '${BASE}/dest?n=existing', focused: false });
    return { A: A.id, B: B.id, tabA: A.tabs[0].id };`);
  async function waitLoaded(tabId) {
    for (let i = 0; i < 100; i++) {
      const t = await X(`return await chrome.tabs.get(${tabId});`);
      if (t.status === 'complete' && t.url) return true;
      await sleep(100);
    }
    return false;
  }
  await waitLoaded(ids.tabA);
  await sleep(300);

  const page = await findContext(`${BASE}/source`);
  const P = (expr) => bidi.run(page, `return (${expr});`);
  record('source page is an insecure context (like a plain http:// site)', (await P('window.isSecureContext')) === false);

  const tabsInB = () => X(`return (await chrome.tabs.query({ windowId: ${ids.B} })).map(t => t.url);`);
  const send = (msg) => X(`return await chrome.runtime.sendMessage(${JSON.stringify(msg)});`);
  async function clickIn(context, selector, modifierKey = null) {
    const box = await bidi.run(context, `const e = document.querySelector('${selector}');
      e.scrollIntoView({ block: 'center' });
      const r = e.getBoundingClientRect();
      return { x: Math.round(r.left + 5), y: Math.round(r.top + r.height / 2) };`);
    const pointer = [{ type: 'pointerMove', x: box.x, y: box.y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }];
    const actions = [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' },
      actions: modifierKey ? [{ type: 'pause' }, ...pointer, { type: 'pause' }] : pointer }];
    if (modifierKey) {
      actions.push({ type: 'key', id: 'keys', actions: [{ type: 'keyDown', value: modifierKey },
        { type: 'pause' }, { type: 'pause' }, { type: 'pause' }, { type: 'keyUp', value: modifierKey }] });
    }
    await bidi.send('input.performActions', { context, actions });
    await bidi.send('input.releaseActions', { context });
    await sleep(900);
  }
  const clickLink = (selector, modifierKey) => clickIn(page, selector, modifierKey);
  const src = async () => (await contexts()).find((c) => c.context === page)?.url;
  async function resetSource() {
    await bidi.send('browsingContext.navigate', { context: page, url: `${BASE}/source`, wait: 'complete' });
    await sleep(300);
  }

  // ---- FR-16 in Firefox: `menus` is held from install, but the menu stays off
  // until the settings page's button turns it on (a stored setting, not a prompt).
  // menus.update() rejects for ids that don't exist.
  const menuItems = () => X(`const menus = chrome.menus || chrome.contextMenus;
    try { await menus.update('lr-open-link', {}); await menus.update('lr-toggle-pause', {}); }
    catch (e) { return String(e.message || e); }
    try { await menus.update('lr-no-such-item', {}); return 'unknown id accepted, check is meaningless'; }
    catch { return 'ok'; }`);
  const offBefore = await menuItems();
  record('menu is off after install', /Cannot find menu item/.test(offBefore), offBefore);
  await X(`await chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });`);
  const options = await findContext(`${EXT}/options.html`);
  await sleep(800);
  const note = await bidi.run(options, `return document.querySelector('[data-i18n^="menu.note"]').textContent;`);
  record('settings: the menu note mentions no permission prompt', !!note && !/權限|permission/i.test(note), note);
  await clickIn(options, '#grant-menu');
  let menuCheck = '';
  for (let i = 0; i < 20 && menuCheck !== 'ok'; i++) {
    menuCheck = await menuItems();
    if (menuCheck !== 'ok') await sleep(200);
  }
  const shown = await bidi.run(options, `return { on: document.getElementById('revoke-menu').hidden === false,
    status: document.getElementById('menu-status').textContent };`);
  record('settings: "Turn on right-click menu" creates both menu items', menuCheck === 'ok' && shown.on, `${menuCheck}; ${shown.status}`);
  const before0 = (await contexts()).length;
  await clickIn(options, '#change-keys');
  await sleep(800);
  const addons = (await contexts()).find((c) => c.url.startsWith('about:addons'));
  record('settings: "Change shortcuts" opens Firefox\'s shortcut manager', !!addons,
    addons ? addons.url : `contexts ${before0} → ${(await contexts()).length}`);
  if (addons) await bidi.send('browsingContext.close', { context: addons.context });
  await bidi.send('browsingContext.close', { context: options });

  // ---- FR-01 / FR-09: basic route A → B
  const set = await send({ type: 'setRoute', scope: 'tab', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false });
  record('setRoute accepted', set.ok === true, JSON.stringify(set.current || set.error));
  await sleep(300);
  const badge = await X(`return await chrome.action.getBadgeText({ tabId: ${ids.tabA} });`);
  record('badge shows ON on the routed tab', badge === 'ON', `badge=${JSON.stringify(badge)}`);

  // Firefox never exposes session storage to content scripts (there is no
  // setAccessLevel to call). Check it from the content-script world.
  const sessionFromContent = await X(`const [r] = await chrome.scripting.executeScript({ target: { tabId: ${ids.tabA} },
    func: async () => { try { if (!chrome.storage || !chrome.storage.session) return 'absent';
      const all = await chrome.storage.session.get(null); return 'readable: ' + Object.keys(all).join(','); }
      catch (e) { return 'refused: ' + e.message; } } });
    return r.result;`);
  record('content scripts cannot read session storage (where routes live)',
    !String(sessionFromContent).startsWith('readable'), sessionFromContent);

  let before = await tabsInB();
  await clickLink('#rel');
  let after = await tabsInB();
  let at = await src();
  record('basic A → B: exactly one new tab in B with the link URL',
    after.length === before.length + 1 && after.includes(`${BASE}/dest?n=1`), `${before.length} → ${after.length}`);
  record('source page unchanged after routing', at === `${BASE}/source`, at);

  if (SHOTS) {
    mkdirSync(SHOTS, { recursive: true });
    const shot = async (windowId, tabId, name, width, height) => {
      const url = await X(`await chrome.windows.update(${windowId}, { width: ${width}, height: ${height} });
        await chrome.tabs.update(${tabId}, { active: true });
        await new Promise((r) => setTimeout(r, 1000));
        return await chrome.tabs.captureVisibleTab(${windowId}, { format: 'png' });`);
      writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
    };
    const me = await X(`return await chrome.tabs.getCurrent();`);
    await shot(me.windowId, me.id, 'welcome', 1280, 2600);
    const optTab = await X(`return (await chrome.tabs.create({ windowId: ${me.windowId}, url: chrome.runtime.getURL('options.html') })).id;`);
    await sleep(1000);
    await shot(me.windowId, optTab, 'settings', 1280, 3000);
    await X(`await chrome.tabs.remove(${optTab}); await chrome.tabs.update(${me.id}, { active: true });`);
    // The panel reads the active tab of its own window: load it in the
    // background next to the source tab, then bring it forward to capture it.
    const panelTab = await X(`return (await chrome.tabs.create({ windowId: ${ids.A}, url: chrome.runtime.getURL('popup.html'), active: false })).id;`);
    await sleep(1200);
    await shot(ids.A, panelTab, 'panel', 400, 1000);
    // The same panel with its form open (Change), to show the route options.
    const panelCtx = (await contexts()).find((c) => c.url.startsWith(`${EXT}/popup.html`))?.context;
    if (panelCtx) {
      await bidi.run(panelCtx, `document.getElementById('edit').click(); return true;`);
      await shot(ids.A, panelTab, 'panel-form', 400, 1000);
    }
    await X(`await chrome.tabs.remove(${panelTab}); await chrome.tabs.update(${ids.tabA}, { active: true });
      await chrome.windows.update(${ids.A}, { width: 1280, height: 900 });`);
    await sleep(300);
  }

  // ---- target=_blank is routed too
  before = await tabsInB();
  await clickLink('#blank');
  after = await tabsInB();
  record('target=_blank routed to B', after.length === before.length + 1 && after.includes(`${BASE}/dest?n=blank`));

  // ---- FR-07: native behaviours
  const modifier = process.platform === 'darwin' ? '' /* Meta */ : '' /* Control */;
  before = await tabsInB();
  await clickLink('#rel2', modifier);
  after = await tabsInB();
  record('Cmd/Ctrl-click not routed', after.length === before.length);
  await resetSource();

  for (const [sel, label] of [['#frag', 'fragment'], ['#dl', 'download attribute'], ['#top', 'target=_top'],
    ['#prevented', 'page called preventDefault'], ['#creds', 'credential URL']]) {
    before = await tabsInB();
    await clickLink(sel);
    after = await tabsInB();
    record(`${label}: not routed`, after.length === before.length);
    await resetSource();
  }

  // ---- synthetic click
  before = await tabsInB();
  await P(`document.querySelector('#rel').click()`);
  await sleep(900);
  after = await tabsInB();
  record('synthetic element.click() not routed (native navigation)', after.length === before.length);
  await resetSource();

  // ---- FR-12: reuse dedicated tab
  await send({ type: 'setRoute', scope: 'tab', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'reuse-tab', activateTargetTab: false, focusTargetWindow: false });
  await sleep(300);
  before = await tabsInB();
  await clickLink('#rel');
  await clickLink('#rel2');
  after = await tabsInB();
  record('reuse dedicated tab: one tab created, then reused',
    after.length === before.length + 1 && after.includes(`${BASE}/dest?n=2`) &&
    after.filter((u) => u === `${BASE}/dest?n=existing`).length === 1, `${before.length} → ${after.length}`);

  // ---- duplicate injection
  await X(`await chrome.scripting.executeScript({ target: { tabId: ${ids.tabA} }, files: ['lib/eligibility.js', 'content.js'] });
           await chrome.scripting.executeScript({ target: { tabId: ${ids.tabA} }, files: ['lib/eligibility.js', 'content.js'] });`);
  await send({ type: 'setRoute', scope: 'tab', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false });
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record('duplicate injection: still one destination tab per click', after.length === before.length + 1);

  // ---- pause / resume
  await send({ type: 'setPaused', paused: true });
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  at = await src();
  record('paused: native navigation, nothing routed', after.length === before.length && at === `${BASE}/dest?n=1`, at);
  await resetSource();
  await send({ type: 'setPaused', paused: false });
  await sleep(300);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record('resumed: routing works again', after.length === before.length + 1);

  // ---- FR-13: blocklist turns routing off for the source site, then back on
  const blocked = await send({ type: 'addSite', list: 'block', entry: HOST });
  await sleep(300);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  at = await src();
  record('blocklisted source site: native navigation, nothing routed',
    blocked.ok === true && after.length === before.length && at === `${BASE}/dest?n=1`, at);
  await resetSource();
  await send({ type: 'removeSite', list: 'block', entry: HOST });
  await sleep(300);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record('removed from blocklist: routing works again', after.length === before.length + 1);

  // ---- public page → loopback link is not laundered through tabs.create
  before = await tabsInB();
  await clickLink('#lan');
  after = await tabsInB();
  at = await src();
  record('link to a loopback address: not routed, native fallback in source',
    after.length === before.length && at.startsWith('http://127.0.0.1:') && at.endsWith('/dest?n=lan'), at);
  await resetSource();

  // ---- same-origin reload keeps routing (registered script / reinjection)
  await bidi.send('browsingContext.reload', { context: page, wait: 'complete' });
  await sleep(1200);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record('after reload: routing still works', after.length === before.length + 1);

  // ---- event-page suspension: stay idle past the timeout, then click
  await sleep(IDLE_MS * 3);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record(`after ${IDLE_MS * 3} ms idle (event page timeout ${IDLE_MS} ms): routing continues from session state`,
    after.length === before.length + 1);

  // ---- window rule + new tab in A
  await send({ type: 'clearRoute', scope: 'tab', tabId: ids.tabA });
  const win = await send({ type: 'setRoute', scope: 'window', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false });
  record('window rule accepted', win.ok === true);
  await X(`await chrome.tabs.create({ windowId: ${ids.A}, url: '${BASE}/source?second=1', active: true });`);
  await sleep(1200);
  const second = await findContext(`${BASE}/source?second=1`);
  before = await tabsInB();
  await clickIn(second, '#rel');
  after = await tabsInB();
  record('window rule: newly opened authorized tab routes', after.length === before.length + 1);

  // ---- "New window" destination: Firefox ignores windows.create({ focused: false }),
  // so the background puts the user's window back in front.
  await X(`await chrome.windows.update(${ids.A}, { focused: true });`);
  await sleep(300);
  const created = await send({ type: 'createDestinationWindow' });
  await sleep(800);
  const focusedAfter = await X(`return (await chrome.windows.getLastFocused()).id;`);
  record('"New window": the user\'s window is back in front afterwards', created.ok && focusedAfter === ids.A,
    created.ok ? `new ${created.windowId}, focused ${focusedAfter}, source ${ids.A}` : created.error);
  if (created.ok) await X(`await chrome.windows.remove(${created.windowId});`);

  // ---- target closes: fallback to native navigation in the source
  await X(`await chrome.windows.remove(${ids.B});`);
  await sleep(600);
  const badge2 = await X(`return await chrome.action.getBadgeText({ tabId: ${ids.tabA} });`);
  record('badge shows ! after destination closed', badge2 === '!', `badge=${JSON.stringify(badge2)}`);
  await clickLink('#rel');
  at = await src();
  record('destination closed: native navigation in source (no link loss)', at === `${BASE}/dest?n=1`, at);

} catch (error) {
  record('smoke run', false, error.stack || String(error));
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
await cleanup(failed ? 1 : 0);
