/*
 * Host permission and content-script registration handling.
 *
 * Two ways the extension can run its top-frame content script:
 *  1. Restricted tab mode: the user invokes the action (popup / shortcut),
 *     Chrome grants `activeTab` for that tab, and the worker injects with
 *     chrome.scripting.executeScript. Temporary, per tab.
 *  2. Persistent site access: the user explicitly grants an optional host
 *     permission. The worker registers a dynamic content script for exactly
 *     the granted HTTP(S) patterns (persistAcrossSessions: false).
 *
 * Content scripts loaded anywhere stay inert unless the worker tells them a
 * route is active for their tab.
 */

export const CONTENT_SCRIPT_ID = 'local-link-router-content';
export const CONTENT_FILES = Object.freeze(['lib/eligibility.js', 'content.js']);
export const BROAD_ORIGINS = Object.freeze(['http://*/*', 'https://*/*']);

/** Origin match pattern ("https://example.com/*") for an http(s) URL, or null. */
export function originPatternFor(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (!parsed.hostname) return null;
  // Match patterns do not include ports; a host pattern covers all ports.
  return `${parsed.protocol}//${parsed.hostname}/*`;
}

/** Keep only HTTP(S) host patterns we are willing to register scripts for. */
export function httpOrigins(origins) {
  if (!Array.isArray(origins)) return [];
  return [...new Set(origins.filter((o) => typeof o === 'string' &&
    (o.startsWith('http://') || o.startsWith('https://') || o === '*://*/*')))].sort();
}

export function hasBroadAccess(origins) {
  const set = new Set(origins || []);
  return (set.has('http://*/*') && set.has('https://*/*')) || set.has('*://*/*') || set.has('<all_urls>');
}

/**
 * Bring dynamic content-script registrations in line with the permissions the
 * browser actually reports. Never assumes previous consent.
 * Returns the list of registered match patterns.
 */
let registrationChain = Promise.resolve();

export function reconcileRegistrations(chrome) {
  // Serialized: worker start-up and permission events can overlap, and
  // concurrent register calls would fail with a duplicate script ID.
  const run = registrationChain.then(() => reconcileNow(chrome));
  registrationChain = run.catch(() => {});
  return run;
}

async function reconcileNow(chrome) {
  const granted = await chrome.permissions.getAll();
  const wanted = httpOrigins(granted.origins);
  let existing = [];
  try {
    existing = await chrome.scripting.getRegisteredContentScripts({ ids: [CONTENT_SCRIPT_ID] });
  } catch {
    existing = [];
  }
  const current = existing[0] ? [...existing[0].matches].sort() : null;
  const same = current !== null && current.length === wanted.length &&
    current.every((m, i) => m === wanted[i]);
  if (same) return wanted;
  if (current !== null) {
    await chrome.scripting.unregisterContentScripts({ ids: [CONTENT_SCRIPT_ID] });
  }
  if (wanted.length > 0) {
    await chrome.scripting.registerContentScripts([{
      id: CONTENT_SCRIPT_ID,
      matches: wanted,
      js: [...CONTENT_FILES],
      runAt: 'document_start',
      allFrames: false,
      world: 'ISOLATED',
      persistAcrossSessions: false
    }]);
  }
  return wanted;
}

/**
 * Whether the extension currently has host access to a tab. Without the
 * `tabs` permission, Chrome only populates `tab.url` when the extension has
 * host access to that tab (an optional host grant or a live activeTab grant),
 * so a present http(s) URL is a reliable signal of access.
 */
export function tabAccess(tab) {
  if (!tab || typeof tab.url !== 'string' || tab.url === '') return 'no-access';
  try {
    const { protocol } = new URL(tab.url);
    if (protocol !== 'http:' && protocol !== 'https:') return 'unsupported';
  } catch {
    return 'unsupported';
  }
  return 'granted';
}

/** Idempotently inject the content script into a tab's top frame. */
export async function injectInto(chrome, tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: false },
      files: [...CONTENT_FILES],
      world: 'ISOLATED',
      injectImmediately: false
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) };
  }
}
