#!/usr/bin/env node
/*
 * Real-browser smoke test (development only, zero dependencies).
 *
 * Launches Chrome for Testing / Chromium with --remote-debugging-pipe, loads
 * the extension with CDP Extensions.loadUnpacked (the supported replacement
 * for --load-extension), and checks routing with trusted mouse input. All pages are served from 127.0.0.1; no external
 * network access is needed (smoke.test is mapped to 127.0.0.1).
 *
 * DEVIATION (test-only): the copy of the extension under test gets
 * `host_permissions: ["http://smoke.test/*"]` (and the optional `contextMenus` permission) added to its manifest, because a
 * permission prompt / action click cannot be automated. This exercises the
 * persistent-site-access path (registered content scripts) but NOT the
 * activeTab path or the permission prompt itself.
 *
 * Usage: CHROME_PATH="/path/to/Google Chrome for Testing" node tests/browser/smoke.mjs
 *        [--headed]   (default: --headless=new)
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CHROME = process.env.CHROME_PATH;
const HEADED = process.argv.includes('--headed');
if (!CHROME || !existsSync(CHROME)) {
  console.error('Set CHROME_PATH to a Chromium/Chrome for Testing executable.');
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
  // Links inside iframes: same host, another host the copy may access, and a
  // host it may not (left native).
  const port = server.address().port;
  if (url.pathname === '/framed') {
    return res.end(`<!doctype html><meta charset="utf-8"><title>framed</title>
<style>body{margin:0}iframe{display:block;width:400px;height:80px;border:0;margin:0 0 10px}</style>
<iframe id="same" src="/inner?f=same"></iframe>
<iframe id="embed" src="http://${EMBED_HOST}:${port}/inner?f=embed"></iframe>
<iframe id="other" src="http://${OTHER_HOST}:${port}/inner?f=other"></iframe>`);
  }
  if (url.pathname === '/inner') {
    const f = (url.searchParams.get('f') || '').replace(/[^a-z]/g, '');
    return res.end(`<!doctype html><meta charset="utf-8"><style>body{margin:0}a{display:block;width:300px;height:60px;font-size:18px}</style>
<a href="http://${HOST}:${port}/dest?n=frame-${f}">link in ${f} frame</a>`);
  }
  res.statusCode = 404;
  res.end('not found');
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
// A non-loopback host name makes the pages *insecure contexts*, like ordinary
// http:// sites (127.0.0.1/localhost would count as secure).
const HOST = process.env.SMOKE_HOST || 'smoke.test';
const EMBED_HOST = 'embed.test';
const OTHER_HOST = 'other.test';
const BASE = `http://${HOST}:${server.address().port}`;

// ------------------------------------------------------- extension copy
const work = mkdtempSync(path.join(process.env.SMOKE_TMP || tmpdir(), 'lr-smoke-'));
const extDir = path.join(work, 'ext');
mkdirSync(extDir);
for (const f of ['manifest.json', 'background.js', 'content.js', 'popup.html', 'popup.js', 'ui.css',
  'options.html', 'options.js', 'welcome.html', 'welcome.js', 'lib', 'icons', 'fonts', 'media', '_locales']) {
  cpSync(path.join(ROOT, f), path.join(extDir, f), { recursive: true });
}
const manifest = JSON.parse(readFileSync(path.join(extDir, 'manifest.json'), 'utf8'));
manifest.host_permissions = [`http://${HOST}/*`, `http://${EMBED_HOST}/*`];
// FR-16: grant the optional contextMenus permission up front in the copy
// (the permission prompt cannot be automated). Once the menu permission is
// required, a stored setting is the menu's on/off switch (as in the Firefox
// build), so the test turns it on with setMenuEnabled below.
manifest.permissions = [...manifest.permissions, 'contextMenus'];
delete manifest.optional_permissions;
writeFileSync(path.join(extDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

// ---------------------------------------------------------------- launch
// Chrome 137+ ignores --load-extension in many builds; the supported way to
// load an unpacked extension for automation is CDP Extensions.loadUnpacked
// over --remote-debugging-pipe with --enable-unsafe-extension-debugging.
const profile = path.join(work, 'profile');
const browser = spawn(CHROME, [
  `--user-data-dir=${profile}`, '--remote-debugging-pipe', '--enable-unsafe-extension-debugging',
  '--no-first-run', '--no-default-browser-check', '--use-mock-keychain', '--password-store=basic',
  '--disable-background-networking', '--disable-component-update', '--disable-sync',
  `--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP ${EMBED_HOST} 127.0.0.1, MAP ${OTHER_HOST} 127.0.0.1`,
  '--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,HttpsFirstModeIncognito',
  ...(HEADED ? [] : ['--headless=new']), 'about:blank'
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

let cdp;
async function cleanup(code) {
  browser.kill('SIGTERM');
  server.close();
  await sleep(300);
  try { rmSync(work, { recursive: true, force: true }); } catch {}
  process.exit(code);
}

// ------------------------------------------------------------ CDP client
/** CDP over the browser's debugging pipe (fd 3: to browser, fd 4: from browser; NUL-delimited JSON). */
class CDP {
  constructor(proc) {
    this.out = proc.stdio[3];
    this.id = 0;
    this.pending = new Map();
    let buffer = '';
    proc.stdio[4].on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      let i;
      while ((i = buffer.indexOf('\0')) !== -1) {
        const m = JSON.parse(buffer.slice(0, i));
        buffer = buffer.slice(i + 1);
        if (m.id && this.pending.has(m.id)) {
          const { resolve, reject } = this.pending.get(m.id);
          this.pending.delete(m.id);
          if (m.error) reject(new Error(m.error.message)); else resolve(m.result);
        }
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.out.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  async eval(sessionId, expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
}

try {
  cdp = new CDP(browser);
  const loaded = await cdp.send('Extensions.loadUnpacked', { path: extDir });
  const extId = loaded.id;
  // Wait for its service worker to start.
  let sw = null;
  for (let i = 0; i < 100 && !sw; i++) {
    const { targetInfos } = await cdp.send('Target.getTargets');
    sw = targetInfos.find((t) => t.type === 'service_worker' && t.url === `chrome-extension://${extId}/background.js`);
    if (!sw) await sleep(100);
  }
  if (!sw) throw new Error('extension service worker did not start');
  record('extension loads unpacked without a build step', true, `id ${extId}`);

  async function attach(targetId) {
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    await cdp.send('Runtime.enable', {}, sessionId);
    return sessionId;
  }
  async function findTarget(pred, tries = 50) {
    for (let i = 0; i < tries; i++) {
      const { targetInfos } = await cdp.send('Target.getTargets');
      const t = targetInfos.find(pred);
      if (t) return t;
      await sleep(100);
    }
    throw new Error('target not found');
  }

  // An extension page (options page in a tab) to drive privileged APIs.
  const { targetId: optTargetId } = await cdp.send('Target.createTarget', { url: `chrome-extension://${extId}/options.html` });
  const optTarget = { targetId: optTargetId };
  const ext = await attach(optTarget.targetId);
  for (let i = 0; i < 100; i++) {
    const loaded = await cdp.eval(ext, `!!(globalThis.chrome && chrome.windows)`).catch(() => false);
    if (loaded) break;
    await sleep(100);
  }
  const X = (expr) => cdp.eval(ext, `(async () => { ${expr} })()`);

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

  const pageTarget = await findTarget((t) => t.type === 'page' && t.url === `${BASE}/source`);
  const page = await attach(pageTarget.targetId);
  const P = (expr) => cdp.eval(page, expr);
  record('source page is an insecure context (like a plain http:// site)', (await P('window.isSecureContext')) === false);

  // ---- FR-16: the worker created both context-menu items (update() rejects for unknown ids)
  const menuOn = await X(`return await chrome.runtime.sendMessage({ type: 'setMenuEnabled', enabled: true });`);
  let menuCheck = menuOn && menuOn.ok ? '' : `setMenuEnabled: ${JSON.stringify(menuOn)}`;
  for (let i = 0; i < 20 && !menuCheck.startsWith('setMenuEnabled'); i++) {
    menuCheck = await X(`try { await chrome.contextMenus.update('lr-open-link', {});
      await chrome.contextMenus.update('lr-toggle-pause', {}); return 'ok'; } catch (e) { return String(e.message || e); }`);
    if (menuCheck === 'ok') break;
    await sleep(200);
  }
  record('context menu items created when the permission is held and the menu is on', menuCheck === 'ok', menuCheck);

  const tabsInB = () => X(`return (await chrome.tabs.query({ windowId: ${ids.B} })).map(t => t.url);`);
  const send = (msg) => X(`return await chrome.runtime.sendMessage(${JSON.stringify(msg)});`);
  async function clickLink(selector, modifiers = 0) {
    const box = await P(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect();
      return { x: r.left + 5, y: r.top + r.height / 2 }; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1, modifiers }, page);
    }
    await sleep(900);
  }
  async function resetSource() {
    await cdp.send('Page.navigate', { url: `${BASE}/source` }, page);
    await waitLoaded(ids.tabA);
    await sleep(300);
  }

  // ---- FR-01 / FR-09: basic route A → B
  const set = await send({ type: 'setRoute', scope: 'tab', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false });
  record('setRoute accepted', set.ok === true, JSON.stringify(set.current || set.error));
  await sleep(300);
  const badge = await X(`return await chrome.action.getBadgeText({ tabId: ${ids.tabA} });`);
  record('badge shows ON on the routed tab', badge === 'ON', `badge=${JSON.stringify(badge)}`);

  let before = await tabsInB();
  await clickLink('#rel');
  let after = await tabsInB();
  let src = await P('location.href');
  record('basic A → B: exactly one new tab in B with the link URL',
    after.length === before.length + 1 && after.includes(`${BASE}/dest?n=1`), `${before.length} → ${after.length}`);
  record('source page unchanged after routing', src === `${BASE}/source`, src);

  // ---- target=_blank is routed too
  before = await tabsInB();
  await clickLink('#blank');
  after = await tabsInB();
  record('target=_blank routed to B', after.length === before.length + 1 && after.includes(`${BASE}/dest?n=blank`));

  // ---- FR-07: native behaviours
  const modifier = process.platform === 'darwin' ? 4 /* Meta */ : 2 /* Ctrl */;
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
  src = await P('location.href');
  record('paused: native navigation, nothing routed', after.length === before.length && src === `${BASE}/dest?n=1`, src);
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
  src = await P('location.href');
  record('blocklisted source site: native navigation, nothing routed',
    blocked.ok === true && after.length === before.length && src === `${BASE}/dest?n=1`, src);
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
  src = await P('location.href');
  record('link to a loopback address: not routed, native fallback in source',
    after.length === before.length && src.startsWith('http://127.0.0.1:') && src.endsWith('/dest?n=lan'), src);
  await resetSource();

  // ---- same-origin reload keeps routing (registered script / reinjection)
  await cdp.send('Page.reload', {}, page);
  await sleep(1200);
  before = await tabsInB();
  await clickLink('#rel');
  after = await tabsInB();
  record('after reload: routing still works', after.length === before.length + 1);

  // ---- worker suspension: stop the service worker, then click
  const swTarget = await findTarget((t) => t.type === 'service_worker' && t.url.includes(extId));
  try {
    const sw = await attach(swTarget.targetId);
    await cdp.eval(sw, 'void 0');
    await cdp.send('Target.closeTarget', { targetId: swTarget.targetId });
    await sleep(800);
    before = await tabsInB();
    await clickLink('#rel');
    after = await tabsInB();
    record('after service-worker stop: routing continues from session state', after.length === before.length + 1);
  } catch (e) {
    record('service-worker stop', false, `could not stop worker: ${e.message}`);
  }

  // ---- links inside iframes (top page and frames the copy can access)
  const framed = await X(`return (await chrome.tabs.create({ windowId: ${ids.A}, url: '${BASE}/framed', active: true })).id;`);
  await waitLoaded(framed);
  await sleep(600);
  const frameHosts = await X(`try {
      const r = await chrome.scripting.executeScript({ target: { tabId: ${framed}, allFrames: true }, func: () => location.host });
      return r.map((x) => x.result.split(':')[0]).sort().join(',');
    } catch (e) { return 'threw: ' + (e.message || e); }`);
  record('executeScript allFrames: frames without access are skipped, not an error',
    frameHosts === [EMBED_HOST, HOST, HOST].sort().join(','), frameHosts);
  const setF = await send({ type: 'setRoute', scope: 'tab', tabId: framed, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: false, focusTargetWindow: false });
  record('setRoute on a page with iframes injects', setF.ok === true && setF.injectedTabs === 1, JSON.stringify(setF.error || setF.injectedTabs));
  await sleep(400);
  const framedTarget = await findTarget((t) => t.type === 'page' && t.url === `${BASE}/framed`);
  const framedPage = await attach(framedTarget.targetId);
  async function clickInFrame(id) {
    const box = await cdp.eval(framedPage, `(() => { const r = document.getElementById('${id}').getBoundingClientRect(); return { x: r.left + 20, y: r.top + 20 }; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 }, framedPage);
    }
    await sleep(900);
  }
  for (const [id, label] of [['same', 'same-host iframe'], ['embed', 'cross-host iframe with access']]) {
    before = await tabsInB();
    await clickInFrame(id);
    after = await tabsInB();
    record(`${label}: link routed to B`, after.length === before.length + 1 && after.includes(`${BASE}/dest?n=frame-${id}`),
      `${before.length} → ${after.length}`);
  }
  before = await tabsInB();
  await clickInFrame('other');
  after = await tabsInB();
  record('cross-host iframe without access: not routed (native)', after.length === before.length);
  await X(`await chrome.tabs.remove(${framed});`);
  await sleep(300);

  // ---- always-open lists and quick click (no route on this tab)
  const listTab = await X(`return (await chrome.tabs.create({ windowId: ${ids.A}, url: '${BASE}/source?lists=1', active: true })).id;`);
  await waitLoaded(listTab);
  await sleep(500);
  const listTarget = await findTarget((t) => t.type === 'page' && t.url === `${BASE}/source?lists=1`);
  const listPage = await attach(listTarget.targetId);
  async function clickOn(session, selector, modifiers = 0) {
    const box = await cdp.eval(session, `(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return { x: r.left + 5, y: r.top + r.height / 2 }; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1, modifiers }, session);
    }
    await sleep(900);
  }
  const windowCount = () => X(`return (await chrome.windows.getAll({ windowTypes: ['normal'] })).length;`);
  record('lists: the other window can be set', (await send({ type: 'setListWindow', windowId: ids.B })).ok === true);
  record('lists: a links entry with a path is accepted', (await send({ type: 'addSite', list: 'links', entry: `${HOST}/dest` })).ok === true);
  await sleep(300);
  before = await tabsInB();
  await clickOn(listPage, '#rel');
  after = await tabsInB();
  record('links list: a link to a listed site opens in the other window without a route',
    after.length === before.length + 1 && after.includes(`${BASE}/dest?n=1`), `${before.length} → ${after.length}`);
  record('links list: the page stays put', (await cdp.eval(listPage, 'location.href')) === `${BASE}/source?lists=1`);
  await send({ type: 'removeSite', list: 'links', entry: `${HOST}/dest` });
  await sleep(300);
  // Quick click: Alt (1) + Shift (8). Chrome's own Alt+Shift+click would open a new window.
  const windowsBefore = await windowCount();
  before = await tabsInB();
  await clickOn(listPage, '#rel2', 1 | 8);
  after = await tabsInB();
  record('quick click: Alt+Shift+click sends one link to the other window',
    after.length === before.length + 1 && after.includes(`${BASE}/dest?n=2`), `${before.length} → ${after.length}`);
  record('quick click: no extra browser window, page stays put',
    (await windowCount()) === windowsBefore && (await cdp.eval(listPage, 'location.href')) === `${BASE}/source?lists=1`);
  await send({ type: 'setQuickClick', enabled: false });
  await sleep(300);
  before = await tabsInB();
  await clickOn(listPage, '#rel2', 1 | 8);
  after = await tabsInB();
  record('quick click turned off: not routed', after.length === before.length);
  await send({ type: 'setQuickClick', enabled: true });
  // Auto list: every link on the site goes to the other window.
  await cdp.send('Page.navigate', { url: `${BASE}/source?lists=1` }, listPage);
  await waitLoaded(listTab);
  await sleep(400);
  await send({ type: 'addSite', list: 'auto', entry: HOST });
  await sleep(400);
  const autoBadge = await X(`return await chrome.action.getBadgeText({ tabId: ${listTab} });`);
  record('auto list: badge shows ON on a listed site', autoBadge === 'ON', `badge=${JSON.stringify(autoBadge)}`);
  before = await tabsInB();
  await clickOn(listPage, '#blank');
  after = await tabsInB();
  record('auto list: every link on a listed site opens in the other window', after.length === before.length + 1);
  await send({ type: 'removeSite', list: 'auto', entry: HOST });
  await send({ type: 'setListWindow', windowId: null });
  await X(`await chrome.tabs.remove(${listTab});`);
  await sleep(300);

  // ---- window rule + new tab in A
  await send({ type: 'clearRoute', scope: 'tab', tabId: ids.tabA });
  const win = await send({ type: 'setRoute', scope: 'window', tabId: ids.tabA, targetWindowId: ids.B,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false });
  record('window rule accepted', win.ok === true);
  await X(`await chrome.tabs.create({ windowId: ${ids.A}, url: '${BASE}/source?second=1', active: true });`);
  await sleep(1200);
  const secondTarget = await findTarget((t) => t.type === 'page' && t.url === `${BASE}/source?second=1`);
  const second = await attach(secondTarget.targetId);
  const box2 = await cdp.eval(second, `(() => { const r = document.querySelector('#rel').getBoundingClientRect(); return { x: r.left + 5, y: r.top + r.height / 2 }; })()`);
  before = await tabsInB();
  for (const type of ['mousePressed', 'mouseReleased']) {
    await cdp.send('Input.dispatchMouseEvent', { type, x: box2.x, y: box2.y, button: 'left', clickCount: 1 }, second);
  }
  await sleep(900);
  after = await tabsInB();
  record('window rule: newly opened authorized tab routes', after.length === before.length + 1);

  // ---- target closes: fallback to native navigation in the source
  await X(`await chrome.windows.remove(${ids.B});`);
  // Poll: the worker handles the removal event on its own time. A badge that
  // stays ON (a stale update winning) still fails.
  let badge2 = '';
  for (let i = 0; i < 15; i++) {
    await sleep(200);
    badge2 = await X(`return await chrome.action.getBadgeText({ tabId: ${ids.tabA} });`);
    if (badge2 === '!') break;
  }
  record('badge shows ! after destination closed', badge2 === '!', `badge=${JSON.stringify(badge2)}`);
  await clickLink('#rel');
  src = await P('location.href');
  record('destination closed: native navigation in source (no link loss)', src === `${BASE}/dest?n=1`, src);
} catch (error) {
  record('smoke run', false, error.stack || String(error));
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
await cleanup(failed ? 1 : 0);
