/* The Firefox build: its derived manifest, and the Firefox API differences the code handles. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController, MENU_OPEN_LINK, MENU_TOGGLE_PAUSE } from '../lib/controller.js';
import { menuPermission, menusApi, menuSwitchIsPermission } from '../lib/permissions.js';
import { firefoxManifest, GECKO_ID } from '../tools/firefox-manifest.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const chromeManifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const ff = firefoxManifest(chromeManifest);

test('Firefox manifest: event page, gecko settings, required menus permission', () => {
  assert.deepEqual(ff.background, { scripts: ['background.js'], type: 'module' });
  assert.equal(ff.minimum_chrome_version, undefined);
  assert.deepEqual(ff.browser_specific_settings, {
    gecko: { id: GECKO_ID, strict_min_version: '140.0', data_collection_permissions: { required: ['none'] } }
  });
  assert.equal(GECKO_ID, 'linkrelay@eurekylabs.com', 'the AMO add-on ID never changes');
  // Firefox can't make the menu permission optional; it has no install prompt.
  assert.deepEqual(ff.permissions, ['activeTab', 'scripting', 'storage', 'menus']);
  assert.equal(ff.optional_permissions, undefined);
  assert.ok(existsSync(path.join(ROOT, ff.background.scripts[0])));
});

test('Firefox manifest: everything else is the Chrome manifest, unchanged', () => {
  const strip = (m) => {
    const out = structuredClone(m);
    for (const k of ['background', 'minimum_chrome_version', 'browser_specific_settings', 'permissions', 'optional_permissions']) delete out[k];
    return out;
  };
  assert.deepEqual(strip(ff), strip(chromeManifest));
  assert.deepEqual(chromeManifest.optional_permissions, ['contextMenus'], 'deriving does not touch the source');
  assert.equal(chromeManifest.background.service_worker, 'background.js');
});

async function setup({ firefox = true } = {}) {
  const f = createFakeChrome({ firefox });
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://source.example/list', { active: true, activeTabGrant: true });
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  return { f, A, B, src, c, ui };
}

test('Firefox: starts without storage.session.setAccessLevel and routes', async () => {
  const { f, B, src, c, ui } = await setup();
  assert.equal(f.chrome.storage.session.setAccessLevel, undefined);
  const set = await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal(set.ok, true);
  const res = await c.handleMessage({ type: 'route', requestId: 'click-000001', url: 'https://dest.example/' }, f.senderFor(src.id));
  assert.equal(res.status, 'dispatched');
});

test('the menu permission follows the manifest: menus in Firefox, contextMenus elsewhere', () => {
  const chromeFake = createFakeChrome().chrome;
  const firefoxFake = createFakeChrome({ firefox: true }).chrome;
  assert.equal(menuPermission(chromeFake), 'contextMenus');
  assert.equal(menuSwitchIsPermission(chromeFake), true);
  assert.equal(menuPermission(firefoxFake), 'menus');
  assert.equal(menuSwitchIsPermission(firefoxFake), false);
  const broken = { runtime: { getManifest() { throw new Error('no'); } } };
  assert.equal(menuPermission(broken), 'contextMenus');
  // The fake's Firefox mode must agree with the real derived manifest.
  assert.deepEqual(firefoxFake.runtime.getManifest().permissions, ff.permissions);
});

test('Firefox: the menu is off until turned on in settings, though the permission is held', async () => {
  const { f, src, c, ui } = await setup();
  assert.ok(menusApi(f.chrome));
  assert.equal(await c.ensureMenus(), false);
  assert.equal(f.menus.size, 0);
  let view = await ui('getOptionsState');
  assert.equal(view.contextMenu, false);
  assert.equal(view.menuSwitch, 'setting');
  assert.equal(await c.onMenuClicked({ menuItemId: MENU_OPEN_LINK, linkUrl: 'https://dest.example/' }, { id: src.id }), null,
    'clicks are ignored while off');

  assert.deepEqual(await ui('setMenuEnabled', { enabled: true }), { ok: true, contextMenu: true });
  assert.deepEqual([...f.menus.keys()].sort(), [MENU_OPEN_LINK, MENU_TOGGLE_PAUSE].sort());
  assert.equal((await ui('getOptionsState')).contextMenu, true);
  await c.onFreshSession();
  assert.equal(f.menus.size, 2, 'the setting survives a browser restart');

  assert.deepEqual(await ui('setMenuEnabled', { enabled: false }), { ok: true, contextMenu: false });
  assert.equal(f.menus.size, 0);
  assert.equal((await ui('setMenuEnabled', { enabled: 'yes' })).error, 'invalid-message');
  const fromPage = await c.handleMessage({ type: 'setMenuEnabled', enabled: true }, f.senderFor(src.id));
  assert.notEqual(fromPage.ok, true, 'web pages cannot turn it on');
  assert.equal(f.menus.size, 0);
});

test('Chrome: the permission is the switch; setMenuEnabled is refused', async () => {
  const { f, ui } = await setup({ firefox: false });
  assert.equal((await ui('getOptionsState')).menuSwitch, 'permission');
  assert.equal((await ui('setMenuEnabled', { enabled: true })).error, 'invalid-message');
  assert.equal(f.menus.size, 0);
});

test('Firefox: "New window" puts the user\'s window back in front; the panel offers the new window first', async () => {
  const { f, A, src, ui } = await setup();
  const res = await ui('createDestinationWindow');
  assert.equal(res.ok, true);
  assert.deepEqual(f.log.focused, [A.id], 'the source window is refocused once');
  const view = await ui('getPopupState', { tabId: src.id });
  assert.equal(view.newWindowId, res.windowId);
  assert.ok(view.destinations.some((d) => d.id === res.windowId));
  f.removeWindow(res.windowId);
  assert.equal((await ui('getPopupState', { tabId: src.id })).newWindowId, null, 'a closed window is not offered');
});

test('Chrome: "New window" opens in the background and nothing is refocused (the panel stays open)', async () => {
  const { f, src, ui } = await setup({ firefox: false });
  const res = await ui('createDestinationWindow');
  assert.equal(res.ok, true);
  assert.deepEqual(f.log.focused, []);
  assert.equal(f.windows.get(res.windowId).focused, false);
  assert.equal((await ui('getPopupState', { tabId: src.id })).newWindowId, res.windowId);
});
