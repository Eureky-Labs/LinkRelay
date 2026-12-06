import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController, MENU_OPEN_LINK } from '../lib/controller.js';
import { normalizeLinkEntry, sanitizeSiteLists, SITES_KEY } from '../lib/sites.js';

// "Always open in the other window": links to listed sites (from any page),
// every link on listed sites, and Alt+Shift+click. Without a route they all
// go to one session-only "other window": the one picked in Settings, else the
// only other window, else a new window LinkRelay opens and then keeps using.

async function setup({ windows = 2, url = 'https://reading.example/list' } = {}) {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const others = [];
  for (let i = 1; i < windows; i++) others.push(f.addWindow());
  const src = f.addTab(A.id, url, { active: true, activeTabGrant: true });
  for (const w of others) f.addTab(w.id, 'https://other.example/');
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  let n = 0;
  const click = (to = 'https://www.google.com/maps/place/Cafe', { tabId = src.id, force } = {}) =>
    c.handleMessage({ type: 'route', requestId: `list-${String(++n).padStart(6, '0')}`, url: to, ...(force ? { force: true } : {}) },
      f.senderFor(tabId));
  const hello = (tabId = src.id) => c.handleMessage({ type: 'hello' }, f.senderFor(tabId));
  const listWindow = async () => (await c.store.read()).listWindowId;
  return { f, A, others, B: others[0], src, c, ui, click, hello, listWindow };
}

// ------------------------------------------------------------ entries

test('link entries keep a host and an optional path; site lists gain auto and links', () => {
  assert.equal(normalizeLinkEntry('google.com/maps'), 'google.com/maps');
  assert.equal(normalizeLinkEntry('https://www.Google.com/maps/?q=secret#x'), 'www.google.com/maps');
  assert.equal(normalizeLinkEntry('Example.com/'), 'example.com');
  assert.equal(normalizeLinkEntry('*.example.com/docs//'), 'example.com/docs');
  assert.equal(normalizeLinkEntry('maps.app.goo.gl'), 'maps.app.goo.gl');
  for (const bad of ['', 'ftp://example.com/', 'https://u:p@example.com/', 'not a host!', 42]) {
    assert.equal(normalizeLinkEntry(bad), null, String(bad));
  }
  const lists = sanitizeSiteLists({ auto: ['News.example', 'bad host!'], links: ['google.com/maps', 'google.com/maps', 7] });
  assert.deepEqual(lists.auto, ['news.example']);
  assert.deepEqual(lists.links, ['google.com/maps']);
  assert.deepEqual(sanitizeSiteLists(null), { mode: 'all', allow: [], block: [], auto: [], links: [] });
});

test('list messages: add, remove, validate; only hosts and typed paths are stored', async () => {
  const { f, ui } = await setup();
  assert.equal((await ui('addSite', { list: 'links', entry: 'https://www.google.com/maps/place/x?q=1' })).ok, true);
  assert.equal((await ui('addSite', { list: 'auto', entry: 'https://news.example/today?id=9' })).ok, true);
  assert.equal((await ui('addSite', { list: 'auto', entry: 'ftp://x' })).error, 'invalid-site');
  assert.equal((await ui('addSite', { list: 'nope', entry: 'x.example' })).error, 'invalid-list');
  const stored = (await f.chrome.storage.local.get(SITES_KEY))[SITES_KEY];
  assert.deepEqual(stored.links, ['www.google.com/maps/place/x']);
  assert.deepEqual(stored.auto, ['news.example']);
  assert.equal((await ui('removeSite', { list: 'links', entry: 'www.google.com/maps/place/x' })).ok, true);
  assert.deepEqual((await f.chrome.storage.local.get(SITES_KEY))[SITES_KEY].links, []);
});

// ------------------------------------------------------------ links list

test('a link to a listed site opens in the only other window, which is then remembered', async () => {
  const { f, B, ui, click, listWindow } = await setup();
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  assert.equal((await click()).status, 'dispatched');
  assert.deepEqual(f.log.created.map((t) => [t.windowId, t.url]), [[B.id, 'https://www.google.com/maps/place/Cafe']]);
  assert.equal(await listWindow(), B.id);
  const other = await click('https://www.google.com/search?q=cafe');
  assert.equal(other.status, 'rejected');
  assert.equal(other.reason, 'no-route');
  assert.equal(other.fallback, true, 'unlisted links open normally');
  assert.equal(f.log.created.length, 1);
});

test('with several other windows, LinkRelay opens a new window once and keeps using it', async () => {
  const { f, A, ui, click, listWindow } = await setup({ windows: 3 });
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  const before = f.windows.size;
  assert.equal((await click()).status, 'dispatched');
  assert.equal(f.windows.size, before + 1, 'one new window');
  const created = await listWindow();
  assert.ok(![A.id].includes(created) && f.windows.has(created));
  assert.deepEqual(f.log.createdWindows.map((w) => w.url), ['https://www.google.com/maps/place/Cafe']);
  assert.equal((await click('https://www.google.com/maps/place/Two')).status, 'dispatched');
  assert.equal(f.windows.size, before + 1, 'no second window');
  assert.deepEqual(f.log.created.at(-1).windowId, created);
});

test('two quick clicks before the new window exists still make only one window', async () => {
  const { f, ui, click } = await setup({ windows: 3 });
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  const before = f.windows.size;
  const [a, b] = await Promise.all([click('https://www.google.com/maps/1'), click('https://www.google.com/maps/2')]);
  assert.equal(a.status, 'dispatched');
  assert.equal(b.status, 'dispatched');
  assert.equal(f.windows.size, before + 1);
});

test('the chosen other window is used; closing it falls back to automatic', async () => {
  const { f, others, ui, c, click, listWindow } = await setup({ windows: 3 });
  const [, C] = others;
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  assert.equal((await ui('setListWindow', { windowId: C.id })).ok, true);
  assert.equal((await ui('setListWindow', { windowId: 999 })).error, 'invalid-window');
  await click();
  assert.equal(f.log.created.at(-1).windowId, C.id);
  f.removeWindow(C.id);
  await c.onWindowRemoved(C.id);
  assert.equal(await listWindow(), null);
  assert.equal((await ui('getOptionsState')).listWindowId, null);
  assert.equal((await ui('setListWindow', { windowId: null })).ok, true);
});

test('links clicked inside the other window itself open normally', async () => {
  const { f, B, ui, click } = await setup();
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  await click();
  const inB = f.addTab(B.id, 'https://reading.example/two', { activeTabGrant: true });
  const r = await click('https://www.google.com/maps/place/Other', { tabId: inB.id });
  assert.equal(r.status, 'rejected');
  assert.equal(r.reason, 'same-window');
  assert.equal(r.fallback, true);
});

// ------------------------------------------------------------ auto list

test('on a listed site every link goes to the other window; the badge says ON', async () => {
  const { f, B, src, ui, click, hello } = await setup({ url: 'https://news.example/today' });
  await ui('addSite', { list: 'auto', entry: 'news.example' });
  const snap = await hello();
  assert.equal(snap.active, true);
  assert.equal(snap.code, 'auto-site');
  assert.equal(f.badges.get(src.id), 'ON');
  assert.equal((await click('https://anything.example/story')).status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, B.id);
});

test('the popup can add and remove the current site from the auto list', async () => {
  const { f, src, ui } = await setup({ url: 'https://news.example/today' });
  assert.equal((await ui('setSiteForTab', { list: 'auto', tabId: src.id, include: true })).ok, true);
  const state = await ui('getPopupState', { tabId: src.id });
  assert.deepEqual(state.site.autoBy, ['news.example']);
  assert.equal(state.effective.code, 'auto-site');
  assert.equal(f.badges.get(src.id), 'ON');
  await ui('setSiteForTab', { list: 'auto', tabId: src.id, include: false });
  assert.equal((await ui('getPopupState', { tabId: src.id })).effective.code, 'no-route');
});

// ------------------------------------------------------------ precedence

test('pause, blocked sites and tabs turned off win over the lists; a route wins too', async () => {
  const { f, A, B, others, src, ui, click } = await setup({ windows: 3, url: 'https://news.example/today' });
  const C = others[1];
  await ui('addSite', { list: 'auto', entry: 'news.example' });
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  await ui('setPaused', { paused: true });
  assert.equal((await click()).reason, 'paused');
  await ui('setPaused', { paused: false });
  await ui('addSite', { list: 'block', entry: 'news.example' });
  assert.equal((await click()).reason, 'site-blocked');
  await ui('removeSite', { list: 'block', entry: 'news.example' });
  // A window route on A with this tab left out: LinkRelay is off in this tab.
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: false });
  assert.equal((await click()).reason, 'tab-exception');
  await ui('clearRoute', { scope: 'tab', tabId: src.id });
  await ui('clearRoute', { scope: 'window', windowId: A.id, tabId: src.id });
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: C.id, mode: 'new-tab' });
  assert.equal((await click()).status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, C.id, 'the route decides, not the lists');
});

// ------------------------------------------------------------ quick click

test('Alt+Shift+click sends one link to the other window, unless it is turned off', async () => {
  const { f, B, ui, click, hello } = await setup();
  const snap = await hello();
  assert.equal(snap.active, false);
  assert.equal(snap.quick, true, 'on by default');
  assert.equal((await click('https://plain.example/a', { force: true })).status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, B.id);
  assert.equal((await ui('setQuickClick', { enabled: false })).ok, true);
  assert.equal((await hello()).quick, false);
  const off = await click('https://plain.example/b', { force: true });
  assert.equal(off.status, 'rejected');
  assert.equal(off.fallback, false, 'never a same-tab fallback for a quick click');
  assert.equal((await ui('getOptionsState')).quickClick, false);
});

test('snapshots carry the links list where it applies, and nothing where LinkRelay is off', async () => {
  const { src, ui, hello } = await setup();
  await ui('addSite', { list: 'links', entry: 'google.com/maps' });
  assert.deepEqual((await hello()).links, ['google.com/maps']);
  await ui('addSite', { list: 'block', entry: 'reading.example' });
  const blocked = await hello();
  assert.deepEqual(blocked.links, []);
  assert.equal(blocked.quick, false);
  await ui('removeSite', { list: 'block', entry: 'reading.example' });
  await ui('setPaused', { paused: true });
  assert.deepEqual((await hello(src.id)).links, []);
});

// ------------------------------------------------------------ menu

test('the menu opens a link in the other window even without a route', async () => {
  const { f, B, src, c, ui } = await setup();
  await ui('setMenuEnabled', { enabled: true });
  f.permissions.apis.push('contextMenus');
  await c.ensureMenus();
  const r = await c.onMenuClicked({ menuItemId: MENU_OPEN_LINK, linkUrl: 'https://plain.example/menu', frameUrl: undefined }, { id: src.id });
  assert.equal(r.status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, B.id);
});
