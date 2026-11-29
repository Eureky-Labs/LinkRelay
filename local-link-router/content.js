/*
 * Top-frame content script (isolated world, classic script).
 *
 * - Inert by default ("passthrough"). It only intercepts clicks after the
 *   service worker confirms an active route for this tab (handshake), and goes
 *   back to passthrough on any invalidation message.
 * - Reads only the clicked link's href/target/download attributes. Never reads
 *   page text, form values, cookies, or storage. On unrelated tabs the only
 *   message ever sent is a payload-free `hello` handshake; link URLs are sent
 *   only for clicks on a tab whose route the worker confirmed as active.
 * - Idempotent: repeated injection into the same document re-uses the first
 *   instance (one listener, one routing message per click).
 * - Listens in the bubble phase on `window`, i.e. after the page's own
 *   handlers. A page that already called preventDefault() (typical for SPA
 *   routers) keeps its behavior; a page that stops propagation is simply not
 *   routed. Propagation is never stopped by this script.
 */
(function localLinkRouterContent() {
  'use strict';

  const INSTANCE_KEY = Symbol.for('local-link-router.content.v1');
  const existing = globalThis[INSTANCE_KEY];
  if (existing && typeof existing.alive === 'function' && existing.alive()) {
    // Already installed in this document: re-handshake, never add listeners.
    existing.hello();
    return;
  }
  // Otherwise either first injection, or the previous instance belongs to an
  // invalidated extension context (extension reloaded); that instance stays
  // inert because its runtime is gone, and this one takes over.

  const E = globalThis.LocalLinkRouterEligibility;
  if (!E) return; // eligibility.js must be injected first

  const RESPONSE_TIMEOUT_MS = 8000;
  const NOTICE_TEXT = {
    'target-closed': 'Local Link Router: the destination window was closed. Choose a new destination in the extension popup.',
    'uncertain': 'Local Link Router: the link may not have opened in the destination window. Check it before retrying.',
    'failed': 'Local Link Router: the link could not be routed. Open the extension popup for details.',
    'menu-local-network': 'Local Link Router: links to local-network addresses are not opened in another window from a public page. Open the link normally instead.',
    'menu-failed': 'Local Link Router: this link was not opened. There is no active route on this page, routing is paused, or this site is excluded. Open the extension popup for details.',
    'unavailable': 'Local Link Router: the extension is unavailable (it may have been reloaded). Reload this page.'
  };

  const snapshot = { active: false, seq: -1 };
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
    window.removeEventListener('click', onClick, false);
    try { runtime.onMessage.removeListener(onMessage); } catch { /* context gone */ }
  }

  function applySnapshot(msg) {
    if (!msg || typeof msg.active !== 'boolean' || !Number.isInteger(msg.seq)) return;
    if (msg.seq < snapshot.seq) return; // stale, out-of-order update
    snapshot.seq = msg.seq;
    snapshot.active = msg.active;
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
    const text = NOTICE_TEXT[code];
    if (!text || !document.documentElement) return;
    if (noticeHost) noticeHost.remove();
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'closed' });
    const box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = [
      'position:fixed', 'z-index:2147483647', 'right:16px', 'bottom:16px', 'max-width:360px',
      'padding:10px 36px 10px 12px', 'border-radius:8px', 'font:13px/1.4 system-ui,sans-serif',
      'background:#1f2328', 'color:#fff', 'box-shadow:0 4px 16px rgba(0,0,0,.3)'
    ].join(';');
    box.textContent = text;
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Dismiss');
    close.style.cssText = 'position:absolute;top:4px;right:6px;border:0;background:none;color:#fff;font-size:18px;cursor:pointer';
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

  async function dispatch(url, target, documentUrlAtClick) {
    let result;
    try {
      result = await withTimeout(
        runtime.sendMessage({ type: 'route', requestId: newRequestId(), url }),
        RESPONSE_TIMEOUT_MS
      );
    } catch (error) {
      snapshot.active = false;
      const text = String(error && error.message ? error.message : error);
      if (/receiving end does not exist|context invalidated/i.test(text)) {
        // Provably never delivered (no worker listener / extension reloaded):
        // nothing was dispatched, so native-equivalent navigation is safe.
        if (!fallbackNavigate(url, target, documentUrlAtClick)) showNotice('unavailable');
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
      if (result.fallback === true && fallbackNavigate(url, target, documentUrlAtClick)) return;
      if (result.reason !== 'duplicate') showNotice('failed');
      return;
    }
    // Uncertain completion: never retry automatically, never navigate source.
    showNotice('uncertain');
  }

  function onClick(event) {
    if (!snapshot.active) return;
    if (!runtimeAlive()) {
      retire();
      return;
    }
    const decision = E.evaluateClick(event, document);
    if (!decision.eligible) return;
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
      if (Object.hasOwn(NOTICE_TEXT, message.code)) showNotice(message.code);
      sendResponse({ ready: true });
      return false;
    }
    return false;
  }

  window.addEventListener('click', onClick, false);
  runtime.onMessage.addListener(onMessage);
  // Back/forward cache restore or prerender activation: re-sync before routing.
  window.addEventListener('pageshow', (e) => { if (e.persisted) { snapshot.active = false; hello(); } });
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => hello(), { once: true });
  }

  Object.defineProperty(globalThis, INSTANCE_KEY, {
    value: Object.freeze({ hello, alive: runtimeAlive }), writable: true, configurable: true, enumerable: false
  });

  if (!document.prerendering) hello();
})();
