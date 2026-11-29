import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController } from '../lib/controller.js';
import { CONTENT_SCRIPT_ID, originPatternFor, httpOrigins, hasBroadAccess, tabAccess } from '../lib/permissions.js';

async function setup({ grant = true } = {}) {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://source.example/list', { active: true, activeTabGrant: grant });
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  const content = (tabId, message) => c.handleMessage(message, f.senderFor(tabId));
  let n = 0;
  const click = (tabId, url = 'https://dest.example/') =>
    content(tabId, { type: 'route', requestId: `click-${String(++n).padStart(6, '0')}`, url });
  return { f, A, B, src, c, ui, content, click };
}

const rules = async (c) => Object.values((await c.store.read()).rules);

test('setRoute validates scope, mode, destination and same-window', async () => {
  const { A, B, src, ui } = await setup();
  const base = { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' };
  assert.equal((await ui('setRoute', { ...base, scope: 'frame' })).error, 'invalid-scope');
  assert.equal((await ui('setRoute', { ...base, mode: 'x' })).error, 'invalid-mode');
  assert.equal((await ui('setRoute', { ...base, targetWindowId: undefined })).error, 'no-destination');
  assert.equal((await ui('setRoute', { ...base, targetWindowId: 999 })).error, 'target-closed');
  assert.equal((await ui('setRoute', { ...base, targetWindowId: A.id })).error, 'same-window');
  const ok = await ui('setRoute', base);
  assert.equal(ok.ok, true);
  assert.equal(ok.injectedTabs, 1);
  assert.equal(ok.current.badge, 'ON');
});

test('setRoute rejects incognito tabs and non-normal destination windows', async () => {
  const { f, src, ui } = await setup();
  const popupWin = f.addWindow({ type: 'popup' });
  assert.equal((await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: popupWin.id, mode: 'new-tab' })).error, 'target-invalid');
  const priv = f.addWindow({ incognito: true });
  assert.equal((await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: priv.id, mode: 'new-tab' })).error, 'target-invalid');
  f.tabs.get(src.id).incognito = true;
  assert.equal((await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: 2, mode: 'new-tab' })).error, 'invalid-tab');
});

test('privileged messages are refused from content scripts and foreign senders', async () => {
  const { f, B, src, c } = await setup();
  const msg = { type: 'setRoute', scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' };
  assert.equal((await c.handleMessage(msg, f.senderFor(src.id))).error, 'unknown-message');
  assert.equal((await c.handleMessage(msg, { id: 'evil', url: 'chrome-extension://evil/popup.html' })).error, 'invalid-sender');
  assert.equal((await c.handleMessage(msg, { id: f.chrome.runtime.id, url: 'https://evil.example/' })).error, 'invalid-sender');
  assert.equal((await c.handleMessage({ type: 'clearAll' }, f.senderFor(src.id))).error, 'unknown-message');
  assert.equal((await c.handleMessage({ type: '__proto__' }, f.extensionSender)).error, 'unknown-message');
  assert.equal((await c.handleMessage('nope', f.extensionSender)).error, 'invalid-message');
  assert.deepEqual(await rules(c), []);
});

test('options page opened in a tab is privileged; content scripts never are', async () => {
  const { f, A, c } = await setup();
  const optionsTab = f.addTab(A.id, 'chrome-extension://test-extension-id/options.html');
  const optionsSender = { id: f.chrome.runtime.id, tab: { id: optionsTab.id }, frameId: 0,
    url: 'chrome-extension://test-extension-id/options.html' };
  assert.equal((await c.handleMessage({ type: 'getOptionsState' }, optionsSender)).ok, true);
  const contentSender = f.senderFor(f.addTab(A.id, 'https://x.example/', { activeTabGrant: true }).id);
  assert.equal((await c.handleMessage({ type: 'getOptionsState' }, contentSender)).error, 'unknown-message');
  assert.equal((await c.handleMessage({ type: 'route', requestId: 'opt-route-0001', url: 'https://d.example/' }, optionsSender)).error, 'unknown-message',
    'extension pages cannot use the content routing path');
});

test('end-to-end: set route, click routes, disable, enable, clear', async () => {
  const { f, B, src, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal((await click(src.id)).status, 'dispatched');
  await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: false });
  assert.equal((await click(src.id)).reason, 'disabled');
  assert.equal(f.tabs.get(src.id).contentActive, false, 'content script told to go inert');
  await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: true });
  assert.equal(f.tabs.get(src.id).contentActive, true);
  await ui('clearRoute', { scope: 'tab', tabId: src.id });
  assert.equal((await click(src.id)).reason, 'no-route');
  assert.equal(f.badges.get(src.id), '');
  assert.equal(f.log.created.length, 1);
});

test('popup "Disable for this tab" creates a disabled tab exception to a window rule', async () => {
  const { f, A, B, src, ui, click } = await setup();
  const sibling = f.addTab(A.id, 'https://sibling.example/', { activeTabGrant: true });
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const res = await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: false });
  assert.equal(res.exception, true);
  assert.equal((await click(src.id)).reason, 'tab-exception');
  assert.equal((await click(sibling.id)).status, 'dispatched');
  // Lifting the exception makes the tab follow the (current) window rule again.
  const C = f.addWindow();
  await ui('setRoute', { scope: 'window', tabId: sibling.id, targetWindowId: C.id, mode: 'new-tab' });
  const lifted = await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: true });
  assert.equal(lifted.exceptionRemoved, true);
  assert.equal((await click(src.id)).status, 'dispatched');
  assert.equal(f.log.created.at(-1).windowId, C.id, 'uses the updated window rule, not a frozen copy');
});

test('window rule: injects into accessible tabs only; ungranted tab shows "!"', async () => {
  const { f, A, B, src, ui, click } = await setup();
  const granted = f.addTab(A.id, 'https://granted.example/');
  const ungranted = f.addTab(A.id, 'https://ungranted.example/');
  const internal = f.addTab(A.id, 'chrome://settings/');
  f.permissions.origins.push('https://granted.example/*');
  const res = await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal(res.injectedTabs, 2);
  assert.equal(res.skippedTabs, 2);
  assert.equal(f.badges.get(granted.id), 'ON');
  assert.equal(f.badges.get(ungranted.id), '!');
  assert.equal(f.badges.get(internal.id), '!');
  assert.equal((await click(granted.id)).status, 'dispatched');
  assert.ok(!f.log.injected.includes(ungranted.id));
});

test('window rule: a newly opened authorized tab routes once its script says hello', async () => {
  const { f, A, B, src, ui, content, click } = await setup();
  f.permissions.origins.push('https://new.example/*');
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const fresh = f.addTab(A.id, 'https://new.example/page');
  f.attachContent(fresh.id); // registered content script ran at document_start
  const hello = await content(fresh.id, { type: 'hello' });
  assert.equal(hello.active, true);
  assert.equal(f.badges.get(fresh.id), 'ON');
  assert.equal((await click(fresh.id)).status, 'dispatched');
});

test('hello on unrelated windows returns an inert snapshot', async () => {
  const { f, B, src, ui, content } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const elsewhere = f.addTab(B.id, 'https://elsewhere.example/', { activeTabGrant: true });
  assert.equal((await content(elsewhere.id, { type: 'hello' })).active, false);
  assert.equal(f.badges.get(elsewhere.id), '');
});

test('tabs.onRemoved removes the tab rule and resets matching dedicated tab IDs', async () => {
  const { f, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'reuse-tab' });
  await click(src.id);
  const dedicated = f.log.created[0].id;
  assert.equal((await rules(c))[0].dedicatedTabId, dedicated);
  f.removeTab(dedicated);
  await c.onTabRemoved(dedicated);
  assert.equal((await rules(c))[0].dedicatedTabId, null);
  f.removeTab(src.id);
  await c.onTabRemoved(src.id);
  assert.deepEqual(await rules(c), []);
});

test('windows.onRemoved: source window rule removed, target rules invalidated with notice', async () => {
  const { f, A, B, src, c, ui, click } = await setup();
  const C = f.addWindow();
  const cTab = f.addTab(C.id, 'https://c.example/', { activeTabGrant: true });
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await ui('setRoute', { scope: 'window', tabId: cTab.id, targetWindowId: A.id, mode: 'new-tab' });
  f.removeWindow(B.id);
  await c.onWindowRemoved(B.id);
  const tabRule = (await rules(c)).find((r) => r.scope === 'tab');
  assert.equal(tabRule.targetClosed, true);
  assert.equal(f.badges.get(src.id), '!');
  assert.ok(f.log.messages.some((m) => m.tabId === src.id && m.message.type === 'notice' && m.message.code === 'target-closed'));
  assert.equal((await click(src.id)).reason, 'target-closed');
  // Re-enabling a rule whose target closed is refused until a new destination is chosen.
  assert.equal((await ui('setRuleEnabled', { scope: 'tab', tabId: src.id, enabled: true })).error, 'target-closed');
  f.removeWindow(C.id);
  await c.onWindowRemoved(C.id);
  assert.equal((await rules(c)).some((r) => r.scope === 'window'), false);
});

test('tab moved into its own target window invalidates the tab rule; moving back restores it', async () => {
  const { f, A, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  f.moveTab(src.id, B.id);
  await c.onTabMoved(src.id);
  assert.equal((await click(src.id)).reason, 'same-window');
  assert.equal(f.badges.get(src.id), '!');
  f.moveTab(src.id, A.id);
  await c.onTabMoved(src.id);
  assert.equal((await click(src.id)).status, 'dispatched');
});

test('tab moved out of a routed window stops following the window rule', async () => {
  const { f, A, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const C = f.addWindow();
  f.moveTab(src.id, C.id);
  await c.onTabMoved(src.id);
  assert.equal((await click(src.id)).reason, 'no-route');
  assert.ok(A);
});

test('dedicated tab dragged out of the target window is discarded', async () => {
  const { f, A, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'reuse-tab' });
  await click(src.id);
  const dedicated = f.log.created[0].id;
  f.moveTab(dedicated, A.id);
  await c.onTabMoved(dedicated);
  assert.equal((await rules(c))[0].dedicatedTabId, null);
});

test('worker restart: a new controller over the same session storage keeps routing', async () => {
  const { f, B, src, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const restarted = createController(f.chrome); // globals lost, storage.session kept
  await restarted.ready();
  const res = await restarted.handleMessage(
    { type: 'route', requestId: 'after-restart-01', url: 'https://dest.example/' }, f.senderFor(src.id));
  assert.equal(res.status, 'dispatched');
});

test('worker restart reconciles rules whose IDs vanished while suspended', async () => {
  const { f, B, src, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  f.removeTab(src.id); // event missed while the worker was asleep
  const restarted = createController(f.chrome);
  await restarted.ready();
  assert.deepEqual(Object.values((await restarted.store.read()).rules), []);
});

test('browser restart / install / reload: stale rule IDs are never restored', async () => {
  const { f, B, src, c, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await c.onFreshSession();
  assert.deepEqual(await rules(c), []);
  assert.equal((await c.handleMessage({ type: 'route', requestId: 'stale-0000001', url: 'https://d.example/' }, f.senderFor(src.id))).reason, 'no-route');
});

test('master pause/resume via UI and keyboard command', async () => {
  const { f, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await ui('setPaused', { paused: true });
  assert.equal(f.badges.get(src.id), '');
  assert.equal((await click(src.id)).reason, 'paused');
  await c.togglePause();
  assert.equal(f.badges.get(src.id), 'ON');
  assert.equal((await click(src.id)).status, 'dispatched');
});

test('permission grant registers scripts for exact patterns; revocation unregisters', async () => {
  const { f, c } = await setup();
  assert.equal(f.registered.length, 0, 'no registration without consent');
  f.permissions.origins.push('https://docs.example/*');
  await c.onPermissionsChanged();
  assert.deepEqual(f.registered.map((s) => [s.id, s.matches, s.runAt, s.allFrames, s.world, s.persistAcrossSessions]),
    [[CONTENT_SCRIPT_ID, ['https://docs.example/*'], 'document_start', false, 'ISOLATED', false]]);
  f.permissions.origins.push('http://*/*', 'https://*/*');
  await c.onPermissionsChanged();
  assert.deepEqual(f.registered[0].matches, ['http://*/*', 'https://*/*', 'https://docs.example/*']);
  f.permissions.origins = [];
  await c.onPermissionsChanged();
  assert.equal(f.registered.length, 0);
});

test('permission revoked: content script told to go inert and routing refused', async () => {
  const { f, A, B, src, c, ui, click } = await setup();
  const site = f.addTab(A.id, 'https://docs.example/');
  f.permissions.origins.push('https://docs.example/*');
  await c.onPermissionsChanged();
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal(f.tabs.get(site.id).contentActive, true);
  f.permissions.origins = [];
  await c.onPermissionsChanged();
  assert.equal(f.tabs.get(site.id).contentActive, false);
  assert.equal(f.badges.get(site.id), '!');
  assert.equal((await click(site.id)).reason, 'no-permission');
});

test('restricted mode: reload re-injects while the grant lasts; cross-origin loses access', async () => {
  const { f, B, src, c, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const before = f.log.injected.length;
  f.tabs.get(src.id).listener = undefined; // new document after reload
  await c.onTabUpdated(src.id, { status: 'loading' });
  assert.equal(f.badges.get(src.id), '!', 'not ready during load');
  await c.onTabUpdated(src.id, { status: 'complete' });
  assert.equal(f.log.injected.length, before + 1);
  assert.equal(f.badges.get(src.id), 'ON');
  // Cross-origin navigation: Chrome drops the activeTab grant.
  const t = f.tabs.get(src.id);
  t.realUrl = 'https://elsewhere.example/'; t.activeTabGrant = false; t.listener = undefined;
  await c.onTabUpdated(src.id, { status: 'complete' });
  assert.equal(f.log.injected.length, before + 1, 'no injection without access');
  assert.equal(f.badges.get(src.id), '!');
  assert.equal((await click(src.id)).reason, 'no-permission');
  // Reopening the popup re-grants activeTab and re-injects.
  t.activeTabGrant = true;
  const view = await ui('getPopupState', { tabId: src.id });
  assert.equal(view.effective.badge, 'ON');
  assert.equal(f.log.injected.length, before + 2);
});

test('getPopupState lists other normal windows only, with session-local labels and aliases', async () => {
  const { f, A, B, src, ui } = await setup();
  f.addWindow({ type: 'popup' });
  f.addWindow({ incognito: true });
  await ui('setAlias', { windowId: B.id, alias: '  Reading <b>pane</b>\u0000 ' });
  const view = await ui('getPopupState', { tabId: src.id });
  assert.equal(view.ok, true);
  assert.deepEqual(view.destinations.map((d) => d.id), [B.id]);
  assert.equal(view.destinations[0].alias, 'Reading <b>pane</b>');
  assert.match(view.destinations[0].label, /^Window \d+$/);
  assert.equal(view.site.kind, 'temporary');
  assert.equal(view.site.pattern, 'https://source.example/*');
  assert.equal(view.prefs.mode, 'new-tab');
  assert.equal(view.prefs.activateTargetTab, true);
  assert.equal(view.prefs.focusTargetWindow, false);
  assert.ok(A);
});

test('createDestinationWindow creates exactly one window and returns its ID', async () => {
  const { f, ui } = await setup();
  const before = f.windows.size;
  const res = await ui('createDestinationWindow');
  assert.equal(res.ok, true);
  assert.equal(f.windows.size, before + 1);
  assert.ok(f.windows.has(res.windowId));
});

test('options state reports rules with problems; preferences are validated', async () => {
  const { f, B, src, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'reuse-tab' });
  f.removeWindow(B.id);
  const view = await ui('getOptionsState');
  assert.equal(view.rules.length, 1);
  assert.equal(view.rules[0].problem, 'target-closed');
  const saved = await ui('setPreferences', { prefs: { mode: 'bogus', activateTargetTab: false, focusTargetWindow: 'yes' } });
  assert.deepEqual(saved.prefs, { mode: 'new-tab', activateTargetTab: false, focusTargetWindow: false });
});

test('storage never contains URLs', async () => {
  const { f, B, src, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'reuse-tab' });
  await click(src.id, 'https://secret.example/path?token=abc');
  const dump = JSON.stringify([f.chrome.storage.session._dump(), f.chrome.storage.local._dump()]);
  assert.doesNotMatch(dump, /secret\.example|token=abc|source\.example|https?:/);
});

test('permission helpers', () => {
  assert.equal(originPatternFor('https://a.example:8443/x?y'), 'https://a.example/*');
  assert.equal(originPatternFor('chrome://settings'), null);
  assert.equal(originPatternFor('nonsense'), null);
  assert.deepEqual(httpOrigins(['https://b/*', 'chrome://x/*', 'http://a/*', 'https://b/*']), ['http://a/*', 'https://b/*']);
  assert.equal(hasBroadAccess(['http://*/*', 'https://*/*']), true);
  assert.equal(hasBroadAccess(['https://*/*']), false);
  assert.equal(tabAccess({ url: 'https://x/' }), 'granted');
  assert.equal(tabAccess({}), 'no-access');
  assert.equal(tabAccess({ url: 'chrome://newtab/' }), 'unsupported');
});
