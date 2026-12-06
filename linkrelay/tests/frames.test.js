import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController } from '../lib/controller.js';
import { CONTENT_SCRIPT_ID } from '../lib/permissions.js';
import { validateRouteSender } from '../lib/routing.js';

// Links inside iframes (embedded pages, user-made pages on sites like muse.ai):
// the content script runs in every frame it can reach, and the worker accepts
// clicks from subframes, judged by the tab's page (route, site lists) and, for
// the local-network guard, by the frame as well.

const FRAME = { frameId: 7, url: 'https://embed.example/index.html' };

async function setup({ pageUrl = 'https://host.example/s/page' } = {}) {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, pageUrl, { active: true, activeTabGrant: true });
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  let n = 0;
  const click = (url = 'https://maps.example/place', frame = FRAME) =>
    c.handleMessage({ type: 'route', requestId: `frame-${String(++n).padStart(6, '0')}`, url }, f.senderFor(src.id, frame));
  const hello = (frame = FRAME) => c.handleMessage({ type: 'hello' }, f.senderFor(src.id, frame));
  return { f, A, B, src, c, ui, click, hello };
}

test('sender validation accepts subframes but still needs an http(s) frame', () => {
  const ok = { id: 'x', tab: { id: 1 }, frameId: 3, url: 'https://embed.example/' };
  assert.equal(validateRouteSender(ok, 'x'), null);
  assert.equal(validateRouteSender({ ...ok, url: 'about:srcdoc' }, 'x'), 'unsupported-page');
  assert.equal(validateRouteSender({ ...ok, frameId: -1 }, 'x'), 'invalid-sender');
  assert.equal(validateRouteSender({ ...ok, frameId: undefined }, 'x'), 'invalid-sender');
});

test('a click in a subframe routes with the tab route', async () => {
  const { f, B, src, ui, click, hello } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const snapshot = await hello();
  assert.equal(snapshot.active, true, 'a subframe script is told the route is on');
  assert.equal((await click()).status, 'dispatched');
  assert.deepEqual(f.log.created.map((t) => [t.windowId, t.url]), [[B.id, 'https://maps.example/place']]);
});

test('a subframe hello on a tab without a route stays inert', async () => {
  const { hello } = await setup();
  assert.equal((await hello()).active, false);
});

test('site lists judge the page in the tab, not the frame', async () => {
  const { f, B, src, ui, click } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  await ui('addSite', { list: 'block', entry: 'host.example' });
  const r = await click();
  assert.equal(r.status, 'rejected');
  assert.equal(r.reason, 'site-blocked');
  assert.equal(f.log.created.length, 0);
});

test('a public subframe on a local page cannot route into the local network', async () => {
  const { f, B, src, ui, click } = await setup({ pageUrl: 'http://192.168.1.10/dashboard' });
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const r = await click('http://192.168.1.20/admin', { frameId: 4, url: 'https://ads.example/frame' });
  assert.equal(r.status, 'rejected');
  assert.equal(r.reason, 'local-network');
  assert.equal(r.fallback, true, 'the native click still happens in the frame');
  assert.equal((await click('http://192.168.1.20/admin', { frameId: 4, url: 'http://192.168.1.10/panel' })).status, 'dispatched',
    'a local frame on a local page may still link inside the network');
  assert.equal(f.log.created.length, 1);
});

test('state pushes reach every frame; the badge still waits for the top frame', async () => {
  const { f, B, src, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  const states = f.log.messages.filter((m) => m.tabId === src.id && m.message.type === 'state');
  assert.ok(states.some((m) => m.options && m.options.frameId === 0), 'readiness asked of the top frame');
  assert.ok(states.some((m) => !m.options || m.options.frameId === undefined), 'broadcast to all frames');
  assert.equal(f.badges.get(src.id), 'ON');
});

test('scripts are injected and registered for all frames', async () => {
  const { f, B, src, c, ui } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.ok(f.log.injectTargets.length > 0);
  assert.ok(f.log.injectTargets.every((t) => t.allFrames === true));
  f.permissions.origins.push('https://docs.example/*');
  await c.onPermissionsChanged();
  assert.equal(f.registered[0].allFrames, true);
});

test('an older top-frame-only registration is replaced', async () => {
  const { f, c } = await setup();
  f.permissions.origins.push('https://docs.example/*');
  await f.chrome.scripting.registerContentScripts([{
    id: CONTENT_SCRIPT_ID, matches: ['https://docs.example/*'], js: ['lib/eligibility.js', 'content.js'],
    runAt: 'document_start', allFrames: false, world: 'ISOLATED', persistAcrossSessions: false
  }]);
  await c.onPermissionsChanged();
  assert.equal(f.registered.length, 1);
  assert.equal(f.registered[0].allFrames, true);
});

test('a frame without a web address is told to stay inert', async () => {
  const { B, src, ui, hello } = await setup();
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  for (const url of ['about:srcdoc', 'about:blank', 'data:text/html,x']) {
    assert.equal((await hello({ frameId: 9, url })).active, false, url);
  }
});
