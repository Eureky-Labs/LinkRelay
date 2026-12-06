/*
 * Content script (isolated world, classic script). Runs in the top frame and
 * in every subframe the extension has host access to, so links inside
 * iframes are routed too; the worker judges a subframe click by its tab's
 * page, plus the local-network guard on the frame itself.
 *
 * - Inert by default ("passthrough"). It only intercepts clicks after the
 *   service worker confirms an active route for this tab (handshake), and goes
 *   back to passthrough on any invalidation message.
 * - Reads only the clicked link's href/target/download attributes. Never reads
 *   page text, form values, cookies, or storage. Without a click to take, the
 *   only message ever sent is a payload-free `hello` handshake. A link URL is
 *   sent only for a click the worker's snapshot says to take: any link on a
 *   tab with an active route or on an auto-listed site, a link matching the
 *   user's "links to these sites" list, or an Alt+Shift click (quick click)
 *   where quick clicks are on.
 * - Idempotent: repeated injection into the same document re-uses the first
 *   instance (one listener, one routing message per click).
 * - Listens in the bubble phase on `window`, i.e. after the page's own
 *   handlers. A page that already called preventDefault() (typical for SPA
 *   routers) keeps its behavior; a page that stops propagation is simply not
 *   routed. Propagation is never stopped by this script.
 */
(function linkRelayContent() {
  'use strict';

  const INSTANCE_KEY = Symbol.for('linkrelay.content.v1');
  const existing = globalThis[INSTANCE_KEY];
  if (existing && typeof existing.alive === 'function' && existing.alive()) {
    // Already installed in this document: re-handshake, never add listeners.
    existing.hello();
    return;
  }
  // Otherwise either first injection, or the previous instance belongs to an
  // invalidated extension context (extension reloaded); that instance stays
  // inert because its runtime is gone, and this one takes over.

  const E = globalThis.LinkRelayEligibility;
  if (!E) return; // eligibility.js must be injected first
  // Only web pages: a frame without a web address (about:blank, srcdoc) is
  // left alone, since the worker would refuse its clicks.
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

  const RESPONSE_TIMEOUT_MS = 8000;
  // Notice codes -> string keys. The worker sends the strings in the user's
  // chosen language with every snapshot; English stays as the fallback for a
  // notice shown before the first snapshot (or after the worker is gone).
  const NOTICE_KEYS = {
    'target-closed': 'targetClosed',
    'uncertain': 'uncertain',
    'failed': 'failed',
    'menu-local-network': 'menuLocalNetwork',
    'menu-failed': 'menuFailed',
    'unavailable': 'unavailable'
  };
  const noticeText = {
    targetClosed: 'LinkRelay: the other window was closed. Pick a new one from the toolbar icon.',
    uncertain: 'LinkRelay: the link may not have opened in the other window. Check there before you click again.',
    failed: 'LinkRelay: the link could not be sent. Open the toolbar icon to see why.',
    menuLocalNetwork: 'LinkRelay: links to local-network addresses are not sent from a public page. Open the link normally instead.',
    menuFailed: 'LinkRelay: this link was not opened. There is no route on this page, routing is paused, or this site is turned off. Open the toolbar icon to see why.',
    unavailable: 'LinkRelay: the extension was reloaded. Reload this page.',
    dismiss: 'Dismiss'
  };

  /** Accept translated notice strings from the worker (plain text, bounded). */
  function applyNotices(notices) {
    if (!notices || typeof notices !== 'object') return;
    for (const key of Object.keys(noticeText)) {
      const value = notices[key];
      if (typeof value === 'string' && value.length > 0 && value.length <= 400) noticeText[key] = value;
    }
  }

  const snapshot = { active: false, seq: -1, links: [], quick: false };
  const MAX_LINK_ENTRIES = 200;

  /** The "links to these sites" entries from the worker (plain strings, bounded). */
  function linkEntries(value) {
    if (!Array.isArray(value)) return [];
    return value.filter((e) => typeof e === 'string' && e.length > 0 && e.length <= 2048).slice(0, MAX_LINK_ENTRIES);
  }
  // Keep a handle on the runtime this instance was installed with. After an
  // extension reload its `id` becomes undefined even if a newer instance
  // shares this isolated world and the global `chrome` object.
  const runtime = chrome.runtime;

  function runtimeAlive() {
    try {
      return !!(runtime && runtime.id);
    } catch {
      return false;
    }
  }

  /** Orphaned instance: detach so only the live instance handles clicks. */
  function retire() {
    snapshot.active = false;
    snapshot.links = [];
    snapshot.quick = false;
    window.removeEventListener('click', onClick, false);
    try { runtime.onMessage.removeListener(onMessage); } catch { /* context gone */ }
  }

  function applySnapshot(msg) {
    if (msg && typeof msg === 'object') applyNotices(msg.notices);
    if (!msg || typeof msg.active !== 'boolean' || !Number.isInteger(msg.seq)) return;
    if (msg.seq < snapshot.seq) return; // stale, out-of-order update
    snapshot.seq = msg.seq;
    snapshot.active = msg.active;
    snapshot.links = linkEntries(msg.links);
    snapshot.quick = msg.quick === true;
  }

  function hello() {
    if (!runtimeAlive()) {
      retire();
      return;
    }
    try {
      runtime.sendMessage({ type: 'hello' }).then(applySnapshot, () => {
        snapshot.active = false;
      });
    } catch {
      snapshot.active = false;
    }
  }

  // ------------------------------------------------------------- notices

  let noticeHost = null;
  function showNotice(code) {
    const text = Object.hasOwn(NOTICE_KEYS, code) ? noticeText[NOTICE_KEYS[code]] : null;
    if (!text || !document.documentElement) return;
    if (noticeHost) noticeHost.remove();
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'closed' });
    const box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = [
      'position:fixed', 'z-index:2147483647', 'right:16px', 'bottom:16px', 'max-width:360px',
      'padding:12px 40px 12px 14px', 'border-radius:10px', 'font:13px/1.45 system-ui,sans-serif',
      'background:#26251e', 'color:#f1f0ed', 'box-shadow:0 8px 24px rgba(38,37,30,.28)',
      'border-left:3px solid #2456d6', 'text-align:start'
    ].join(';');
    box.textContent = text;
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', noticeText.dismiss);
    close.style.cssText = 'position:absolute;top:6px;right:6px;width:28px;height:28px;border:0;border-radius:6px;background:none;color:#f1f0ed;font-size:18px;line-height:1;cursor:pointer';
    close.addEventListener('click', () => host.remove());
    box.append(close);
    root.append(box);
    document.documentElement.append(host);
    noticeHost = host;
    setTimeout(() => { if (noticeHost === host) { host.remove(); noticeHost = null; } }, 8000);
  }

  // -------------------------------------------------------------- routing

  /**
   * Per-click request ID. crypto.randomUUID() is only exposed in secure
   * contexts, so plain http:// pages would throw; getRandomValues() is
   * available everywhere.
   */
  function newRequestId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  /** Best-effort native-equivalent navigation after a definitive failure. */
  function fallbackNavigate(url, target, documentUrlAtClick) {
    if (location.href !== documentUrlAtClick) return false; // document state changed
    if (target === '_blank') {
      // With 'noopener' window.open() always returns null, so success cannot
      // be observed; a popup blocker may still suppress it.
      window.open(url, '_blank', 'noopener');
      return true;
    }
    location.assign(url);
    return true;
  }

  function withTimeout(promise, ms) {
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ status: 'uncertain', reason: 'timeout' }), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }

  /** Why a quick click was refused, as a notice code (it never falls back). */
  function quickNotice(reason) {
    if (reason === 'local-network') return 'menu-local-network';
    if (reason === 'target-closed') return 'target-closed';
    return 'menu-failed';
  }

  async function dispatch(url, target, documentUrlAtClick, { force = false } = {}) {
    let result;
    try {
      const message = { type: 'route', requestId: newRequestId(), url };
      if (force) message.force = true;
      result = await withTimeout(runtime.sendMessage(message), RESPONSE_TIMEOUT_MS);
    } catch (error) {
      snapshot.active = false;
      const text = String(error && error.message ? error.message : error);
      if (/receiving end does not exist|context invalidated/i.test(text)) {
        // Provably never delivered (no worker listener / extension reloaded):
        // nothing was dispatched, so native-equivalent navigation is safe. A
        // quick click asked for the other window, so it only says why.
        if (force || !fallbackNavigate(url, target, documentUrlAtClick)) showNotice('unavailable');
      } else {
        // e.g. the reply channel closed mid-dispatch: outcome unknown.
        showNotice('uncertain');
      }
      return;
    }
    if (!result || typeof result.status !== 'string') {
      showNotice('uncertain');
      return;
    }
    if (result.status === 'dispatched') return;
    if (result.status === 'rejected') {
      snapshot.active = false;
      hello(); // resynchronize
      if (result.reason === 'duplicate') return;
      if (force) {
        showNotice(quickNotice(result.reason));
        return;
      }
      if (result.fallback === true && fallbackNavigate(url, target, documentUrlAtClick)) return;
      showNotice('failed');
      return;
    }
    // Uncertain completion: never retry automatically, never navigate source.
    showNotice('uncertain');
  }

  function onClick(event) {
    if (!snapshot.active && !snapshot.quick && snapshot.links.length === 0) return;
    if (!runtimeAlive()) {
      retire();
      return;
    }
    if (snapshot.quick && event.altKey && event.shiftKey) {
      // Quick click: this one link goes to the other window.
      const quick = E.evaluateClick(event, document, { quick: true });
      if (!quick.eligible) return;
      event.preventDefault();
      dispatch(quick.url, quick.target, location.href, { force: true });
      return;
    }
    const decision = E.evaluateClick(event, document);
    if (!decision.eligible) return;
    // Without a route, only links to the listed sites are taken.
    if (!snapshot.active && !snapshot.links.some((entry) => E.matchesLinkEntry(entry, decision.url))) return;
    event.preventDefault(); // synchronous; propagation is left untouched
    dispatch(decision.url, decision.target, location.href);
  }

  function onMessage(message, sender, sendResponse) {
    if (!sender || !runtimeAlive() || sender.id !== runtime.id || sender.tab) return false;
    if (!message || typeof message.type !== 'string') return false;
    if (message.type === 'state') {
      applySnapshot(message);
      sendResponse({ ready: true });
      return false;
    }
    if (message.type === 'notice') {
      applyNotices(message.notices);
      if (Object.hasOwn(NOTICE_KEYS, message.code)) showNotice(message.code);
      sendResponse({ ready: true });
      return false;
    }
    return false;
  }

  window.addEventListener('click', onClick, false);
  runtime.onMessage.addListener(onMessage);
  // Back/forward cache restore or prerender activation: re-sync before routing.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    snapshot.active = false;
    snapshot.links = [];
    snapshot.quick = false;
    hello();
  });
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => hello(), { once: true });
  }

  Object.defineProperty(globalThis, INSTANCE_KEY, {
    value: Object.freeze({ hello, alive: runtimeAlive }), writable: true, configurable: true, enumerable: false
  });

  if (!document.prerendering) hello();
})();
