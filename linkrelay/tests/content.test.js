/*
 * Runs the real content script (lib/eligibility.js + content.js) inside a
 * Node vm context with a minimal fake DOM and chrome.runtime.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const ELIGIBILITY = readFileSync(new URL('lib/eligibility.js', root), 'utf8');
const CONTENT = readFileSync(new URL('content.js', root), 'utf8');
const PAGE = 'https://source.example/list';
const flush = async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r)); };

function fakeElement(tag) {
  return {
    tag, style: {}, children: [], attrs: {}, removed: false, textContent: '',
    setAttribute(k, v) { this.attrs[k] = v; },
    attachShadow() { return fakeElement('#shadow'); },
    append(...nodes) { this.children.push(...nodes); },
    addEventListener() {},
    remove() { this.removed = true; }
  };
}

function anchor(attrs) {
  return {
    nodeType: 1, namespaceURI: 'http://www.w3.org/1999/xhtml', localName: 'a', baseURI: PAGE,
    isContentEditable: false,
    hasAttribute: (n) => Object.hasOwn(attrs, n),
    getAttribute: (n) => (Object.hasOwn(attrs, n) ? attrs[n] : null)
  };
}

function createPage({ respond, prerendering = false, url = PAGE } = {}) {
  const listeners = {};
  const docListeners = {};
  const sent = [];
  const navigations = [];
  const opened = [];
  const notices = [];
  let onMessage = null;
  const makeRuntime = () => ({
    id: 'ext',
    async sendMessage(msg) {
      if (!this || this.id === undefined) throw new Error('Extension context invalidated.');
      sent.push(msg);
      return respond ? respond(msg) : (msg.type === 'hello' ? { active: true, seq: 1 } : { status: 'dispatched' });
    },
    onMessage: { addListener: (fn) => { onMessage = fn; }, removeListener: () => {} }
  });
  let runtime = makeRuntime();
  const documentElement = fakeElement('html');
  documentElement.append = (n) => notices.push(n);
  const sandbox = {
    chrome: { runtime },
    window: {
      addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
      removeEventListener(type, fn) { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); },
      open(url, target, features) { opened.push({ url, target, features }); return null; }
    },
    document: {
      URL: PAGE, baseURI: PAGE, documentElement, prerendering,
      createElement: fakeElement,
      querySelector: () => null,
      addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); }
    },
    location: { href: url, protocol: new URL(url).protocol, assign(to) { navigations.push(to); } },
    // Plain http:// pages are not secure contexts: no crypto.randomUUID().
    crypto: { getRandomValues: (a) => globalThis.crypto.getRandomValues(a) },
    setTimeout, clearTimeout, URL, console
  };
  const ctx = vm.createContext(sandbox);
  const inject = () => { vm.runInContext(ELIGIBILITY, ctx); vm.runInContext(CONTENT, ctx); };

  function click(attrs = { href: 'https://dest.example/a' }, over = {}) {
    const ev = {
      type: 'click', isTrusted: true, button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false,
      defaultPrevented: false, prevented: 0,
      preventDefault() { this.defaultPrevented = true; this.prevented += 1; },
      stopPropagation() { throw new Error('must not stop propagation'); },
      stopImmediatePropagation() { throw new Error('must not stop propagation'); },
      composedPath: () => [anchor(attrs)],
      ...over
    };
    for (const fn of listeners.click || []) fn(ev);
    return ev;
  }
  const push = (message, sender = { id: 'ext' }) => {
    let reply;
    onMessage(message, sender, (r) => { reply = r; });
    return reply;
  };
  /** Extension reload: old runtime invalidated, new injections get a new one. */
  function reloadExtension() {
    runtime.id = undefined;
    runtime = makeRuntime();
    sandbox.chrome = { runtime };
  }
  const activatePrerender = () => {
    sandbox.document.prerendering = false;
    for (const fn of docListeners.prerenderingchange || []) fn();
  };
  return {
    inject, click, push, sent, navigations, opened, notices, listeners, reloadExtension, activatePrerender,
    get runtime() { return runtime; }
  };
}

const routes = (page) => page.sent.filter((m) => m.type === 'route');

test('passthrough until the worker confirms an active route', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello' ? { active: false, seq: 1 } : { status: 'dispatched' }) });
  page.inject();
  const before = page.click(); // handshake not even answered yet
  assert.equal(before.prevented, 0);
  await flush();
  assert.equal(page.click().prevented, 0);
  assert.equal(routes(page).length, 0);
  assert.equal(page.sent.filter((m) => m.type === 'hello').length, 1);
  assert.deepEqual(Object.keys(page.sent[0]), ['type'], 'hello carries no page data');
});

test('active route: eligible click is prevented once and routed once', async () => {
  const page = createPage();
  page.inject();
  await flush();
  const ev = page.click({ href: '/next?x=1' });
  assert.equal(ev.prevented, 1);
  await flush();
  assert.equal(routes(page).length, 1);
  assert.equal(routes(page)[0].url, 'https://source.example/next?x=1');
  assert.match(routes(page)[0].requestId, /^[0-9a-f]{32}$/, 'works without crypto.randomUUID (http pages)');
  assert.deepEqual(Object.keys(routes(page)[0]).sort(), ['requestId', 'type', 'url']);
  assert.equal(page.navigations.length, 0, 'source page untouched');
});

test('duplicate injection keeps a single listener', async () => {
  const page = createPage();
  page.inject();
  page.inject();
  page.inject();
  await flush();
  assert.equal(page.listeners.click.length, 1);
  page.click();
  await flush();
  assert.equal(routes(page).length, 1);
});

test('ineligible interactions keep native behavior', async () => {
  const page = createPage();
  page.inject();
  await flush();
  const cases = [
    [{ href: 'https://d.example/' }, { isTrusted: false }],
    [{ href: 'https://d.example/' }, { ctrlKey: true }],
    [{ href: 'https://d.example/' }, { metaKey: true }],
    [{ href: 'https://d.example/' }, { shiftKey: true }],
    [{ href: 'https://d.example/' }, { altKey: true }],
    [{ href: 'https://d.example/' }, { button: 1 }],
    [{ href: 'https://d.example/' }, { defaultPrevented: true }],
    [{ href: '#top' }, {}],
    [{ href: 'mailto:a@b.c' }, {}],
    [{ href: 'https://d.example/f.zip', download: '' }, {}],
    [{ href: 'https://d.example/', target: '_top' }, {}],
    [{ href: 'https://d.example/', target: 'named' }, {}]
  ];
  for (const [attrs, over] of cases) {
    const ev = page.click(attrs, over);
    assert.equal(ev.prevented, 0, JSON.stringify([attrs, over]));
  }
  await flush();
  assert.equal(routes(page).length, 0);
});

test('state pushes invalidate the snapshot; stale sequence numbers are ignored', async () => {
  const page = createPage();
  page.inject();
  await flush();
  assert.equal(page.push({ type: 'state', active: false, seq: 5 }).ready, true);
  assert.equal(page.click().prevented, 0);
  page.push({ type: 'state', active: true, seq: 4 }); // out of order
  assert.equal(page.click().prevented, 0);
  page.push({ type: 'state', active: true, seq: 6 });
  assert.equal(page.click().prevented, 1);
});

test('messages from other senders are ignored', async () => {
  const page = createPage();
  page.inject();
  await flush();
  page.push({ type: 'state', active: false, seq: 99 }, { id: 'other-extension' });
  page.push({ type: 'state', active: false, seq: 99 }, { id: 'ext', tab: { id: 1 } });
  assert.equal(page.click().prevented, 1);
});

test('definitive rejection with fallback approximates native navigation', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello' ? { active: true, seq: 1 } : { status: 'rejected', reason: 'target-closed', fallback: true }) });
  page.inject();
  await flush();
  page.click({ href: 'https://d.example/self' });
  await flush();
  assert.deepEqual(page.navigations, ['https://d.example/self']);
  // The rejection also re-synchronizes; force active again to test _blank.
  page.push({ type: 'state', active: true, seq: 50 });
  page.click({ href: 'https://d.example/blank', target: '_blank' });
  await flush();
  assert.deepEqual(page.opened, [{ url: 'https://d.example/blank', target: '_blank', features: 'noopener' }]);
});

test('uncertain result: no navigation, no retry, visible notice', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello' ? { active: true, seq: 1 } : { status: 'uncertain', reason: 'create-failed' }) });
  page.inject();
  await flush();
  page.click();
  await flush();
  assert.equal(routes(page).length, 1);
  assert.equal(page.navigations.length + page.opened.length, 0);
  assert.equal(page.notices.length, 1);
});

test('delivery failures: undeliverable falls back, ambiguous channel errors do not', async () => {
  let mode = 'undeliverable';
  const page = createPage({
    respond: (m) => {
      if (m.type === 'hello') return { active: true, seq: 1 };
      if (mode === 'undeliverable') throw new Error('Could not establish connection. Receiving end does not exist.');
      throw new Error('A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received');
    }
  });
  page.inject();
  await flush();
  page.click({ href: 'https://d.example/1' });
  await flush();
  assert.deepEqual(page.navigations, ['https://d.example/1']);
  mode = 'ambiguous';
  page.push({ type: 'state', active: true, seq: 9 });
  page.click({ href: 'https://d.example/2' });
  await flush();
  assert.deepEqual(page.navigations, ['https://d.example/1'], 'no second navigation');
  assert.equal(page.notices.length, 1);
});

test('orphaned script after extension reload is inert and detaches', async () => {
  const page = createPage();
  page.inject();
  await flush();
  page.reloadExtension();
  assert.equal(page.click().prevented, 0);
  assert.equal(page.listeners.click.length, 0, 'orphan removed its listener');
  await flush();
  assert.equal(routes(page).length, 0);
});

test('reinjection after extension reload takes over from the orphan', async () => {
  // Worst case: the new injection shares the old instance's isolated world
  // (same global object, so the instance marker is visible).
  const page = createPage();
  page.inject();
  await flush();
  page.reloadExtension();
  page.inject();
  await flush();
  const ev = page.click();
  assert.equal(ev.prevented, 1, 'exactly one preventDefault per click');
  assert.equal(page.listeners.click.length, 1, 'only the live instance remains');
  await flush();
  assert.equal(routes(page).length, 1);
});

test('prerendered documents handshake only after activation', async () => {
  const page = createPage({ prerendering: true });
  page.inject();
  await flush();
  assert.equal(page.sent.length, 0);
  assert.equal(page.click().prevented, 0);
  page.activatePrerender();
  await flush();
  assert.equal(page.sent.filter((m) => m.type === 'hello').length, 1);
  assert.equal(page.click().prevented, 1);
});

test('frames without a web address (about:blank, srcdoc) stay untouched', async () => {
  for (const url of ['about:blank', 'about:srcdoc']) {
    const page = createPage({ url });
    page.inject();
    await flush();
    assert.equal(page.sent.length, 0, `${url}: no hello`);
    assert.equal((page.listeners.click || []).length, 0, `${url}: no click listener`);
    assert.equal(page.click().prevented, 0, url);
  }
});

test('links list: only links to listed sites are taken while no route is on', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello'
    ? { active: false, seq: 1, links: ['google.com/maps'], quick: false } : { status: 'dispatched' }) });
  page.inject();
  await flush();
  assert.equal(page.click({ href: 'https://dest.example/a' }).prevented, 0);
  assert.equal(page.click({ href: 'https://www.google.com/search?q=maps' }).prevented, 0);
  const ev = page.click({ href: 'https://www.google.com/maps/place/Cafe' });
  assert.equal(ev.prevented, 1);
  await flush();
  assert.deepEqual(routes(page).map((m) => [m.url, m.force]), [['https://www.google.com/maps/place/Cafe', undefined]]);
  // A plain click is still ineligible with modifiers.
  assert.equal(page.click({ href: 'https://www.google.com/maps/x' }, { shiftKey: true }).prevented, 0);
});

test('quick click: Alt+Shift sends one link with force, only when the worker says quick clicks are on', async () => {
  let quick = true;
  const page = createPage({ respond: (m) => (m.type === 'hello'
    ? { active: false, seq: 1, links: [], quick } : { status: 'dispatched' }) });
  page.inject();
  await flush();
  assert.equal(page.click({ href: 'https://dest.example/a' }).prevented, 0, 'plain click stays native');
  assert.equal(page.click({ href: 'https://dest.example/a' }, { altKey: true, shiftKey: true }).prevented, 1);
  assert.equal(page.click({ href: 'https://dest.example/a' }, { altKey: true, shiftKey: true, metaKey: true }).prevented, 0);
  await flush();
  assert.deepEqual(routes(page).map((m) => [m.url, m.force]), [['https://dest.example/a', true]]);
  page.push({ type: 'state', active: false, seq: 2, links: [], quick: false });
  assert.equal(page.click({ href: 'https://dest.example/b' }, { altKey: true, shiftKey: true }).prevented, 0);
});

test('a refused quick click never navigates the page and explains why', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello'
    ? { active: false, seq: 1, links: [], quick: true }
    : { status: 'rejected', reason: 'paused', fallback: true }) });
  page.inject();
  await flush();
  page.click({ href: 'https://dest.example/a' }, { altKey: true, shiftKey: true });
  await flush();
  assert.deepEqual(page.navigations, []);
  assert.deepEqual(page.opened, []);
  assert.equal(page.notices.length, 1);
});

test('malformed list snapshots are ignored', async () => {
  const page = createPage({ respond: (m) => (m.type === 'hello'
    ? { active: false, seq: 1, links: 'google.com', quick: 'yes' } : { status: 'dispatched' }) });
  page.inject();
  await flush();
  assert.equal(page.click({ href: 'https://google.com/' }).prevented, 0);
  assert.equal(page.click({ href: 'https://google.com/' }, { altKey: true, shiftKey: true }).prevented, 0);
});
