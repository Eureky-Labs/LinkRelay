/*
 * Click eligibility and URL validation shared by the content script and the
 * service worker.
 *
 * This file deliberately contains no `import`/`export` statements so it can be
 * loaded both as a classic content script (via chrome.scripting) and as a
 * side-effect ES module import (service worker, Node tests). It publishes its
 * API on `globalThis.LinkRelayEligibility`.
 *
 * Nothing here reads page text, form values, or any attribute other than the
 * minimal link attributes required to decide eligibility.
 */
(function defineEligibility(root) {
  'use strict';

  const XHTML_NS = 'http://www.w3.org/1999/xhtml';
  const MAX_URL_LENGTH = 32768;
  const ROUTABLE_TARGETS = new Set(['', '_self', '_blank']);
  // Elements that are interactive controls in their own right. If one of these
  // sits between the click target and the anchor, the click belongs to the
  // control, not to the hyperlink.
  const CONTROL_ELEMENTS = new Set([
    'button', 'input', 'select', 'textarea', 'option', 'optgroup',
    'label', 'summary', 'details', 'video', 'audio', 'iframe', 'object', 'embed'
  ]);

  /**
   * Validate a destination URL. Returns `{ ok: true, url }` with a normalized
   * absolute URL string, or `{ ok: false, reason }`.
   */
  function validateDestinationUrl(input) {
    if (typeof input !== 'string' || input.length === 0) {
      return { ok: false, reason: 'invalid-url' };
    }
    if (input.length > MAX_URL_LENGTH) {
      return { ok: false, reason: 'url-too-long' };
    }
    let parsed;
    try {
      parsed = new URL(input);
    } catch {
      return { ok: false, reason: 'invalid-url' };
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, reason: 'unsupported-scheme' };
    }
    if (parsed.username !== '' || parsed.password !== '') {
      // Conservative exclusion: credential-bearing URLs are never routed.
      return { ok: false, reason: 'credentials-in-url' };
    }
    if (parsed.hostname === '') {
      return { ok: false, reason: 'invalid-url' };
    }
    return { ok: true, url: parsed.href };
  }

  /** True when `url` is an http(s) URL a content script could run on. */
  function isHttpUrl(url) {
    if (typeof url !== 'string') return false;
    try {
      const { protocol } = new URL(url);
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  }

  /**
   * Pure check of the event-level conditions. With `{ quick: true }` the
   * click must instead carry exactly Alt+Shift (the quick-click shortcut:
   * open this one link in the other window).
   * @param {{type?:string,isTrusted:boolean,button:number,ctrlKey:boolean,
   *          metaKey:boolean,shiftKey:boolean,altKey:boolean,defaultPrevented:boolean}} ev
   */
  function classifyEvent(ev, { quick = false } = {}) {
    if (!ev || typeof ev !== 'object') return { eligible: false, reason: 'no-event' };
    if (ev.type !== undefined && ev.type !== 'click') return { eligible: false, reason: 'not-click' };
    if (ev.isTrusted !== true) return { eligible: false, reason: 'untrusted' };
    if (ev.defaultPrevented) return { eligible: false, reason: 'default-prevented' };
    if (ev.button !== 0) return { eligible: false, reason: 'not-primary-button' };
    if (quick) {
      if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey) return { eligible: true };
      return { eligible: false, reason: 'not-quick-click' };
    }
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) {
      return { eligible: false, reason: 'modifier-key' };
    }
    return { eligible: true };
  }

  /**
   * Whether a link URL matches an entry of the "links to these sites" list:
   * "host" or "host/path". The host covers its subdomains (no lookalikes);
   * a path matches itself and anything below it, on segment boundaries.
   * Entries are already normalized (lowercase host, percent-encoded path).
   */
  function matchesLinkEntry(entry, url) {
    if (typeof entry !== 'string' || entry === '' || typeof url !== 'string') return false;
    const slash = entry.indexOf('/');
    const host = slash < 0 ? entry : entry.slice(0, slash);
    const path = slash < 0 ? '' : entry.slice(slash);
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return false;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const h = parsed.hostname.replace(/\.$/, '').toLowerCase();
    if (!host || !(h === host || h.endsWith(`.${host}`))) return false;
    if (!path) return true;
    return parsed.pathname === path || parsed.pathname.startsWith(`${path}/`);
  }

  /**
   * Pure check of link-level conditions.
   * @param {{hrefAttr:(string|null), baseURI:string, documentURL:string,
   *          target:(string|null), hasDownload:boolean, editable:boolean}} link
   */
  function classifyLink(link) {
    if (!link || typeof link !== 'object') return { eligible: false, reason: 'no-link' };
    if (link.editable) return { eligible: false, reason: 'editable' };
    if (link.hasDownload) return { eligible: false, reason: 'download' };
    if (typeof link.hrefAttr !== 'string' || link.hrefAttr.trim() === '') {
      return { eligible: false, reason: 'empty-href' };
    }
    const target = typeof link.target === 'string' ? link.target.trim().toLowerCase() : '';
    if (!ROUTABLE_TARGETS.has(target)) {
      return { eligible: false, reason: 'explicit-target' };
    }
    let resolved;
    try {
      resolved = new URL(link.hrefAttr.trim(), link.baseURI);
    } catch {
      return { eligible: false, reason: 'invalid-url' };
    }
    if (isSameDocumentFragment(resolved, link.documentURL, link.hrefAttr)) {
      return { eligible: false, reason: 'fragment' };
    }
    const checked = validateDestinationUrl(resolved.href);
    if (!checked.ok) return { eligible: false, reason: checked.reason };
    return { eligible: true, url: checked.url, target: target === '_blank' ? '_blank' : '_self' };
  }

  function isSameDocumentFragment(resolved, documentURL, hrefAttr) {
    if (hrefAttr.trim().startsWith('#')) return true;
    if (resolved.hash === '') return false;
    let doc;
    try {
      doc = new URL(documentURL);
    } catch {
      return false;
    }
    const strip = (u) => {
      const copy = new URL(u.href);
      copy.hash = '';
      return copy.href;
    };
    return strip(resolved) === strip(doc);
  }

  function isHtmlElement(node, localName) {
    return !!node && typeof node === 'object' && node.nodeType === 1 &&
      node.namespaceURI === XHTML_NS &&
      (localName === undefined || node.localName === localName);
  }

  function isEditable(node) {
    return !!node && node.isContentEditable === true;
  }

  /**
   * Walk `event.composedPath()` and locate the hyperlink that would be
   * activated. Returns a plain descriptor for classifyLink, or null.
   * DOM-dependent but duck-typed so it can be tested without a browser.
   */
  function findLink(path, doc) {
    if (!Array.isArray(path)) return null;
    for (const node of path) {
      if (!isHtmlElement(node)) continue;
      const name = node.localName;
      if (name === 'a' || name === 'area') {
        if (typeof node.hasAttribute !== 'function' || !node.hasAttribute('href')) {
          // An <a> without href is not a hyperlink; keep walking outward.
          continue;
        }
        let target = node.getAttribute('target');
        if (target === null && doc && typeof doc.querySelector === 'function') {
          const base = doc.querySelector('base[target]');
          if (base) target = base.getAttribute('target');
        }
        return {
          hrefAttr: node.getAttribute('href'),
          baseURI: node.baseURI || (doc && doc.baseURI) || '',
          documentURL: (doc && doc.URL) || '',
          target,
          hasDownload: node.hasAttribute('download'),
          editable: isEditable(node)
        };
      }
      if (CONTROL_ELEMENTS.has(name) || isEditable(node)) return null;
      if (name === 'form' || name === 'body' || name === 'html') return null;
    }
    return null;
  }

  /** Full decision for a DOM click event (`options` as for classifyEvent). */
  function evaluateClick(event, doc, options) {
    const ev = classifyEvent(event, options);
    if (!ev.eligible) return ev;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const link = findLink(path, doc);
    if (!link) return { eligible: false, reason: 'no-link' };
    return classifyLink(link);
  }

  const api = Object.freeze({
    validateDestinationUrl,
    isHttpUrl,
    classifyEvent,
    classifyLink,
    matchesLinkEntry,
    findLink,
    evaluateClick,
    MAX_URL_LENGTH
  });

  if (!root.LinkRelayEligibility) {
    Object.defineProperty(root, 'LinkRelayEligibility', {
      value: api, writable: false, configurable: false, enumerable: false
    });
  }
})(globalThis);
