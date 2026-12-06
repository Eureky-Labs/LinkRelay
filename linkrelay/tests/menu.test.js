import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController, MENU_OPEN_LINK, MENU_TOGGLE_PAUSE } from '../lib/controller.js';
import { frameIsLocal } from '../lib/routing.js';

async function setup({ grantMenu = true } = {}) {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://source.example/list', { active: true, activeTabGrant: true });
  if (grantMenu) f.permissions.apis.push('contextMenus');
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  const menu = (tabId, linkUrl, extra = {}) =>
    c.onMenuClicked({ menuItemId: MENU_OPEN_LINK, linkUrl, pageUrl: 'ignored', ...extra }, tabId === null ? undefined : { id: tabId });
  return { f, A, B, src, c, ui, menu };
}

test('menu items exist only while the optional permission is granted', async () => {
  const { f, c, ui } = await setup({ grantMenu: false });
  assert.equal(await c.ensureMenus(), false);
  assert.equal(f.menus.size, 0);
  assert.equal((await ui('getOptionsState')).contextMenu, false);
  f.permissions.apis.push('contextMenus');
  await c.onPermissionsChanged();
  assert.deepEqual([...f.menus.keys()].sort(), [MENU_OPEN_LINK, MENU_TOGGLE_PAUSE].sort());
  const link = f.menus.get(MENU_OPEN_LINK);
  assert.deepEqual(link.contexts, ['link']);
  assert.deepEqual(link.documentUrlPatterns, ['http://*/*', 'https://*/*']);
  assert.deepEqual(link.targetUrlPatterns, ['http://*/*', 'https://*/*']);
  assert.deepEqual(f.menus.get(MENU_TOGGLE_PAUSE).contexts, ['action']);
  await c.ensureMenus();
  assert.equal(f.menus.size, 2, 'recreating is idempotent');
  assert.equal((await ui('getOptionsState')).contextMenu, true);
  await c.onFreshSession();
  assert.equal(f.menus.size, 2, 'menus are recreated on install/startup');
});

test('"Open link in route destination" dispatches through the active rule', async () => {
  const { f, B, src, ui, menu } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const res = await menu(src.id, 'https://dest.example/page');
  assert.equal(res.status, 'dispatched');
  assert.equal(f.log.created.length, 1);
  assert.equal(f.log.created[0].windowId, B.id);
  assert.equal(f.log.created[0].url, 'https://dest.example/page');
});

test('menu respects pause, site lists and URL validation, with a notice; without a route it uses the other window', async () => {
  const { f, B, src, ui, menu } = await setup();
  // Paused: nothing opens; a notice is shown (script injected via the menu's activeTab grant).
  await ui('setPaused', { paused: true });
  assert.equal((await menu(src.id, 'https://dest.example/')).reason, 'paused');
  const notices = () => f.log.messages.filter((m) => m.tabId === src.id && m.message.type === 'notice');
  assert.equal(notices().at(-1).message.code, 'menu-failed');
  await ui('setPaused', { paused: false });
  // No route: the link opens in the other window (here the only other one).
  assert.equal((await menu(src.id, 'https://dest.example/')).status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, B.id);
  const opened = f.log.created.length;

  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await ui('setPaused', { paused: true });
  assert.equal((await menu(src.id, 'https://dest.example/')).reason, 'paused');
  await ui('setPaused', { paused: false });

  await ui('addSite', { list: 'block', entry: 'source.example' });
  assert.equal((await menu(src.id, 'https://dest.example/')).reason, 'site-blocked');
  await ui('removeSite', { list: 'block', entry: 'source.example' });

  for (const bad of ['javascript:alert(1)', 'https://u:p@dest.example/', 'file:///etc/passwd', undefined]) {
    assert.equal((await menu(src.id, bad)).status, 'rejected', String(bad));
  }
  assert.equal(f.log.created.length, opened);
  assert.equal((await menu(src.id, 'https://dest.example/')).status, 'dispatched');
});

test('menu applies the local-network guard to the page and to the frame holding the link', async () => {
  const { f, B, src, ui, menu } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal((await menu(src.id, 'http://192.168.0.1/')).reason, 'local-network');
  const notices = f.log.messages.filter((m) => m.message.type === 'notice');
  assert.equal(notices.at(-1).message.code, 'menu-local-network');
  assert.equal((await menu(src.id, 'http://10.0.0.1/', { frameUrl: 'https://ads.example/frame' })).reason, 'local-network');
  assert.equal(f.log.created.length, 0);
});

test('menu ignores clicks without the permission, unknown items and missing tabs', async () => {
  const { f, B, src, c, ui, menu } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal(await c.onMenuClicked({ menuItemId: 'other', linkUrl: 'https://d.example/' }, { id: src.id }), null);
  assert.equal(await menu(null, 'https://d.example/'), null);
  f.permissions.apis.length = 0;
  assert.equal(await menu(src.id, 'https://d.example/'), null);
  assert.equal(f.log.created.length, 0);
});

test('toolbar menu item toggles pause', async () => {
  const { c } = await setup();
  await c.onMenuClicked({ menuItemId: MENU_TOGGLE_PAUSE }, undefined);
  assert.equal((await c.store.read()).paused, true);
  await c.onMenuClicked({ menuItemId: MENU_TOGGLE_PAUSE }, undefined);
  assert.equal((await c.store.read()).paused, false);
});

test('subframe guard fails closed for frames without a resolvable local host', async () => {
  assert.equal(frameIsLocal('http://nas.local/ui'), true);
  assert.equal(frameIsLocal('blob:http://192.168.1.5/0d3c-uuid'), true);
  for (const f of ['about:blank', 'about:srcdoc', 'data:text/html,<a>', 'blob:https://ads.example/uuid', 'not a url', '', 42]) {
    assert.equal(frameIsLocal(f), false, String(f));
  }
  // Intranet top page, public or opaque frame: local-network links are refused.
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const intranet = f.addTab(A.id, 'http://intranet.local/home', { active: true, activeTabGrant: true });
  const c = createController(f.chrome);
  await c.ready();
  await c.handleMessage({ type: 'setRoute', scope: 'tab', tabId: intranet.id, targetWindowId: B.id, mode: 'new-tab' }, f.extensionSender);
  f.permissions.apis.push('contextMenus');
  const open = (frameUrl) => c.onMenuClicked({ menuItemId: MENU_OPEN_LINK, linkUrl: 'http://10.0.0.9/admin', frameUrl }, { id: intranet.id });
  for (const frame of ['about:srcdoc', 'about:blank', 'data:text/html,x', 'blob:https://ads.example/u', 'https://ads.example/f']) {
    assert.equal((await open(frame)).reason, 'local-network', frame);
  }
  assert.equal(f.log.created.length, 0);
  assert.equal((await open('http://intranet.local/frame')).status, 'dispatched', 'provably local frame is allowed');
  assert.equal((await open(undefined)).status, 'dispatched', 'top-frame link on a local page is allowed');
  // Public destinations are unaffected by opaque frames.
  const pub = await c.onMenuClicked({ menuItemId: MENU_OPEN_LINK, linkUrl: 'https://dest.example/', frameUrl: 'about:srcdoc' }, { id: intranet.id });
  assert.equal(pub.status, 'dispatched');
});
