import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createStore, selectRule, ruleProblem, emptyState, sanitizeState, ruleKey } from '../lib/state.js';
import { createRouter, validateRouteSender } from '../lib/routing.js';

let seq = 0;
const rid = () => `req-${String(++seq).padStart(8, '0')}`;

function rule(over = {}) {
  return {
    id: 'rule-0000-0001', scope: 'tab', sourceId: 0, targetWindowId: 0, enabled: true,
    mode: 'new-tab', activateTargetTab: true, focusTargetWindow: false,
    dedicatedTabId: null, targetClosed: false, ...over
  };
}

/** Browser with window A (source tab with host access) and window B. */
async function setup(ruleOver = {}, { grant = true } = {}) {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://source.example/list', { active: true, activeTabGrant: grant });
  const other = f.addTab(B.id, 'https://unrelated.example/');
  const store = createStore(f.chrome.storage.session);
  const r = rule({ sourceId: src.id, targetWindowId: B.id, ...ruleOver });
  if (r.scope === 'window') r.sourceId = ruleOver.sourceId ?? A.id;
  await store.mutate((s) => { s.rules[ruleKey(r.scope, r.sourceId)] = r; });
  const router = createRouter({ chrome: f.chrome, store });
  const route = (url = 'https://dest.example/x', over = {}) =>
    router.route({ type: 'route', requestId: rid(), url, ...over }, f.senderFor(src.id));
  return { f, A, B, src, other, store, router, route, rule: r };
}

// ------------------------------------------------------------ rule selection

test('selectRule precedence: pause > tab rule > window rule', () => {
  const s = emptyState();
  s.rules[ruleKey('window', 1)] = rule({ id: 'win-rule-0001', scope: 'window', sourceId: 1, targetWindowId: 2 });
  assert.equal(selectRule(s, 10, 1).rule.id, 'win-rule-0001');
  s.rules[ruleKey('tab', 10)] = rule({ id: 'tab-rule-0001', sourceId: 10, targetWindowId: 3 });
  assert.equal(selectRule(s, 10, 1).rule.id, 'tab-rule-0001');
  assert.equal(selectRule(s, 11, 1).rule.id, 'win-rule-0001', 'other tabs keep the window rule');
  s.rules[ruleKey('tab', 10)].enabled = false;
  assert.deepEqual([selectRule(s, 10, 1).rule, selectRule(s, 10, 1).reason], [null, 'tab-exception']);
  s.paused = true;
  assert.equal(selectRule(s, 11, 1).rule, null);
  assert.equal(selectRule(s, 11, 1).reason, 'paused');
  assert.equal(selectRule(emptyState(), 1, 1).reason, 'no-route');
});

test('ruleProblem flags same-window and closed targets', () => {
  assert.equal(ruleProblem(rule({ targetWindowId: 5 }), 5), 'same-window');
  assert.equal(ruleProblem(rule({ targetWindowId: 5, targetClosed: true }), 1), 'target-closed');
  assert.equal(ruleProblem(rule({ targetWindowId: 5 }), 1), null);
});

test('sanitizeState drops malformed rules and wrong schema versions', () => {
  const raw = {
    schemaVersion: 1, paused: 'yes', seq: 3,
    rules: {
      a: rule({ sourceId: 1, targetWindowId: 2 }),
      b: { ...rule(), scope: 'evil' },
      c: { ...rule(), id: '<script>' },
      d: { ...rule(), sourceId: -1 },
      e: { ...rule(), mode: 'overwrite-any-tab' }
    },
    aliases: { 2: '  Research\u0007  ', x: 'bad' }
  };
  const s = sanitizeState(raw);
  assert.equal(s.paused, false);
  assert.deepEqual(Object.keys(s.rules), ['tab:1']);
  assert.deepEqual(s.aliases, { 2: 'Research' });
  assert.deepEqual(sanitizeState({ ...raw, schemaVersion: 99 }).rules, {});
});

// ------------------------------------------------------------------ dispatch

test('basic A → B: exactly one destination tab, nothing touches the source', async () => {
  const { f, B, src, route } = await setup();
  const res = await route();
  assert.deepEqual(res, { status: 'dispatched' });
  assert.equal(f.log.created.length, 1);
  assert.deepEqual(f.log.created[0], { id: f.log.created[0].id, windowId: B.id, url: 'https://dest.example/x', active: true });
  assert.equal(f.tabs.get(src.id).realUrl, 'https://source.example/list');
  assert.equal(f.log.updated.length, 0);
  assert.equal(f.log.focused.length, 0, 'focus is off by default');
});

test('new tab: inactive + focus on, focus failure is not a dispatch failure', async () => {
  const { f, B, route } = await setup({ activateTargetTab: false, focusTargetWindow: true });
  assert.deepEqual(await route(), { status: 'dispatched' });
  assert.equal(f.log.created[0].active, false);
  assert.deepEqual(f.log.focused, [B.id]);
  f.failures.focus = true;
  const res = await route();
  assert.deepEqual(res, { status: 'dispatched', focusError: true });
  assert.equal(f.log.created.length, 2, 'no duplicate navigation after focus failure');
});

test('window rule routes from any accessible tab in the source window', async () => {
  const { f, A, route, router } = await setup({ scope: 'window' });
  assert.equal((await route()).status, 'dispatched');
  const second = f.addTab(A.id, 'https://second.example/', { activeTabGrant: true });
  const res = await router.route({ type: 'route', requestId: rid(), url: 'https://dest.example/2' }, f.senderFor(second.id));
  assert.equal(res.status, 'dispatched');
  assert.equal(f.log.created.length, 2);
});

test('window rule on an ungranted site is rejected with native fallback', async () => {
  const { route } = await setup({ scope: 'window' }, { grant: false });
  assert.deepEqual(await route(), { status: 'rejected', reason: 'no-permission', fallback: true });
});

test('disabled tab exception overrides enabled window rule', async () => {
  const { f, B, src, store, route } = await setup({ scope: 'window' });
  await store.mutate((s) => {
    s.rules[ruleKey('tab', src.id)] = rule({ id: 'exception-0001', sourceId: src.id, targetWindowId: B.id, enabled: false });
  });
  assert.deepEqual(await route(), { status: 'rejected', reason: 'tab-exception', fallback: true });
  assert.equal(f.log.created.length, 0);
});

test('master pause: native while paused, resumes afterwards', async () => {
  const { f, store, route } = await setup();
  await store.mutate((s) => { s.paused = true; });
  assert.equal((await route()).reason, 'paused');
  await store.mutate((s) => { s.paused = false; });
  assert.equal((await route()).status, 'dispatched');
  assert.equal(f.log.created.length, 1);
});

test('reuse dedicated tab: same tab reused, unrelated tabs untouched', async () => {
  const { f, other, store, route } = await setup({ mode: 'reuse-tab' });
  assert.equal((await route('https://dest.example/1')).status, 'dispatched');
  const dedicated = f.log.created[0].id;
  const state = await store.read();
  assert.equal(Object.values(state.rules)[0].dedicatedTabId, dedicated);
  assert.equal((await route('https://dest.example/2')).status, 'dispatched');
  assert.equal((await route('https://dest.example/3')).status, 'dispatched');
  assert.equal(f.log.created.length, 1);
  assert.deepEqual(f.log.updated.map((u) => u.id), [dedicated, dedicated]);
  assert.equal(f.tabs.get(dedicated).realUrl, 'https://dest.example/3');
  assert.equal(f.tabs.get(other.id).realUrl, 'https://unrelated.example/');
});

test('reuse dedicated tab: closed or moved dedicated tab gets replaced in B', async () => {
  const { f, A, B, route } = await setup({ mode: 'reuse-tab' });
  await route('https://dest.example/1');
  const first = f.log.created[0].id;
  f.removeTab(first);
  await route('https://dest.example/2');
  assert.equal(f.log.created.length, 2);
  const second = f.log.created[1].id;
  assert.equal(f.log.created[1].windowId, B.id);
  f.moveTab(second, A.id);
  await route('https://dest.example/3');
  assert.equal(f.log.created.length, 3);
  assert.equal(f.log.created[2].windowId, B.id);
  assert.equal(f.tabs.get(second).realUrl, 'https://dest.example/2', 'moved tab is not overwritten');
});

test('concurrent clicks never create more than one dedicated tab per rule', async () => {
  const { f, route } = await setup({ mode: 'reuse-tab' });
  const results = await Promise.all(Array.from({ length: 8 }, (_, i) => route(`https://dest.example/${i}`)));
  assert.ok(results.every((r) => r.status === 'dispatched'));
  assert.equal(f.log.created.length, 1);
  assert.equal(f.log.updated.length, 7);
});

test('duplicate request IDs are dispatched once', async () => {
  const { f, src, router } = await setup();
  const msg = { type: 'route', requestId: 'dup-request-0001', url: 'https://dest.example/x' };
  const [a, b] = await Promise.all([router.route(msg, f.senderFor(src.id)), router.route(msg, f.senderFor(src.id))]);
  assert.deepEqual([a.status, b.status].sort(), ['dispatched', 'rejected']);
  assert.equal(f.log.created.length, 1);
});

test('same-window destination is rejected', async () => {
  const { f, A, store, route } = await setup();
  await store.mutate((s) => { Object.values(s.rules)[0].targetWindowId = A.id; });
  assert.equal((await route()).reason, 'same-window');
  assert.equal(f.log.created.length, 0);
});

test('target closed before dispatch: definitive rejection, rule invalidated', async () => {
  const { f, B, store, route } = await setup();
  f.removeWindow(B.id);
  assert.deepEqual(await route(), { status: 'rejected', reason: 'target-closed', fallback: true });
  assert.equal(Object.values((await store.read()).rules)[0].targetClosed, true);
  assert.equal((await route()).reason, 'target-closed');
  assert.equal(f.log.created.length, 0);
});

test('target closes during dispatch: "No window" error is definitive, others uncertain', async () => {
  const { f, route } = await setup();
  f.failures.create = new Error('No window with id: 2.');
  assert.deepEqual(await route(), { status: 'rejected', reason: 'target-unavailable', fallback: true });
  f.failures.create = new Error('Tabs cannot be edited right now (user may be dragging a tab).');
  assert.deepEqual(await route(), { status: 'uncertain', reason: 'create-failed' });
});

test('reuse: ambiguous update failure is uncertain and does not create another tab', async () => {
  const { f, route } = await setup({ mode: 'reuse-tab' });
  await route('https://dest.example/1');
  f.failures.update = new Error('Tabs cannot be edited right now');
  assert.equal((await route('https://dest.example/2')).status, 'uncertain');
  assert.equal(f.log.created.length, 1);
});

test('sender validation: frames, incognito, missing tab, foreign extension, bad pages', () => {
  const ok = { id: 'x', tab: { id: 1 }, frameId: 0, url: 'https://a.example/' };
  assert.equal(validateRouteSender(ok, 'x'), null);
  assert.equal(validateRouteSender({ ...ok, frameId: 3, url: 'https://embed.example/' }, 'x'), null, 'subframes may route');
  assert.equal(validateRouteSender({ ...ok, frameId: -1 }, 'x'), 'invalid-sender');
  assert.equal(validateRouteSender({ ...ok, tab: { id: 1, incognito: true } }, 'x'), 'incognito');
  assert.equal(validateRouteSender({ ...ok, tab: undefined }, 'x'), 'invalid-sender');
  assert.equal(validateRouteSender({ ...ok, id: 'other' }, 'x'), 'invalid-sender');
  assert.equal(validateRouteSender({ ...ok, url: 'chrome://settings' }, 'x'), 'unsupported-page');
  assert.equal(validateRouteSender(null, 'x'), 'invalid-sender');
});

test('malformed messages and invalid schemes are not routed', async () => {
  const { f, src, router, route } = await setup();
  for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'https://u:p@dest.example/', 'data:text/html,x', 42, null]) {
    assert.equal((await route(url)).status, 'rejected', String(url));
  }
  assert.equal((await route('https://dest.example/', { requestId: 'x' })).reason, 'invalid-message');
  assert.equal((await router.route(null, f.senderFor(src.id))).reason, 'invalid-message');
  assert.equal(f.log.created.length, 0);
});

test('source/target IDs from the message are ignored (derived from sender.tab)', async () => {
  const { f, A, route } = await setup();
  const res = await route('https://dest.example/', { targetWindowId: A.id, tabId: 9999, windowId: A.id });
  assert.equal(res.status, 'dispatched');
  assert.notEqual(f.log.created[0].windowId, A.id);
});

test('revoked access: route rejected even if the content script still thinks it is active', async () => {
  const { f, src, route } = await setup({}, { grant: false });
  f.permissions.origins.push('https://source.example/*');
  assert.equal((await route()).status, 'dispatched');
  f.permissions.origins = [];
  assert.equal(f.tabs.get(src.id).activeTabGrant, false);
  assert.equal((await route()).reason, 'no-permission');
});

test('incognito source tabs are never routed', async () => {
  const { f, src, route } = await setup();
  f.tabs.get(src.id).incognito = true;
  assert.equal((await route()).reason, 'incognito');
});
