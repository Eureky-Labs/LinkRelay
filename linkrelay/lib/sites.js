/*
 * Site allowlist / blocklist (FR-13).
 *
 * Lists hold bare hostnames that the user typed or added from the popup. An
 * entry matches that host and all of its subdomains ("example.com" matches
 * "example.com" and "docs.example.com"). Ports and schemes are never stored.
 * `allow`, `block` and `auto` are matched against the *source* page where the
 * click happened. `links` ("links to these sites") is the one list matched
 * against link destinations; its entries may add a path the user typed
 * ("google.com/maps").
 *
 * `auto`: every link on these sites opens in the other window, without a
 * route. `links`: a link to one of these sites opens in the other window,
 * from any page. Neither applies where a route, the pause, the blocklist,
 * allowlist mode or a tab turned off decides first.
 *
 * Precedence: blocklist > allowlist mode > everything else. A site that is
 * blocked or not allowed behaves as if no route applied: links stay native.
 *
 * Stored in chrome.storage.local (persistent, user configuration). Visited
 * URLs are never written here; only hostnames the user explicitly listed.
 */

export const SITES_KEY = 'siteLists';
export const SITE_MODES = Object.freeze(['all', 'allowlist']);
export const MAX_SITE_ENTRIES = 200;
const MAX_HOST_LENGTH = 253;
const HOST_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV6_RE = /^\[[0-9a-f:.]+\]$/;

import './eligibility.js';

const E = globalThis.LinkRelayEligibility;

export const SITE_LISTS = Object.freeze(['allow', 'block', 'auto', 'links']);

export function emptySiteLists() {
  return { mode: 'all', allow: [], block: [], auto: [], links: [] };
}

/**
 * Normalize user input to a bare lowercase hostname, or null when invalid.
 * Accepts "example.com", "*.example.com", "https://example.com/path",
 * "Example.COM:8080". Internationalized names are converted to punycode.
 */
export function normalizeSiteEntry(input) {
  if (typeof input !== 'string') return null;
  let value = input.trim().toLowerCase();
  if (!value || value.length > 2048) return null;
  if (value.startsWith('*.')) value = value.slice(2);
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//.test(value);
  if (hasScheme && !/^https?:\/\//.test(value)) return null;
  let url;
  try {
    url = new URL(hasScheme ? value : `http://${value}`);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/\.$/, '');
  if (!host || host.length > MAX_HOST_LENGTH) return null;
  if (!HOST_RE.test(host) && !IPV6_RE.test(host)) return null;
  return host;
}

/**
 * Normalize an entry of the `links` list: a hostname as for
 * normalizeSiteEntry, plus an optional path ("google.com/maps"). Query,
 * fragment and trailing slashes are dropped. Returns null when invalid.
 */
export function normalizeLinkEntry(input) {
  if (typeof input !== 'string') return null;
  let value = input.trim();
  if (!value || value.length > 2048) return null;
  if (value.startsWith('*.')) value = value.slice(2);
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value);
  if (hasScheme && !/^https?:\/\//i.test(value)) return null;
  let url;
  try {
    url = new URL(hasScheme ? value : `http://${value}`);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;
  const host = normalizeSiteEntry(url.hostname);
  if (!host) return null;
  const path = url.pathname.replace(/\/+$/, '').replace(/\/{2,}/g, '/');
  return path ? `${host}${path}` : host;
}

/** The normalizer for each list. */
export function normalizeListEntry(list, input) {
  return list === 'links' ? normalizeLinkEntry(input) : normalizeSiteEntry(input);
}

function sanitizeList(raw, normalize = normalizeSiteEntry) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    const host = normalize(item);
    if (host && !out.includes(host)) out.push(host);
    if (out.length >= MAX_SITE_ENTRIES) break;
  }
  return out.sort();
}

export function sanitizeSiteLists(raw) {
  const lists = emptySiteLists();
  if (!raw || typeof raw !== 'object') return lists;
  if (SITE_MODES.includes(raw.mode)) lists.mode = raw.mode;
  lists.allow = sanitizeList(raw.allow);
  lists.block = sanitizeList(raw.block);
  lists.auto = sanitizeList(raw.auto);
  lists.links = sanitizeList(raw.links, normalizeLinkEntry);
  return lists;
}

/** True when every link on this page should go to the other window. */
export function autoListed(lists, pageUrl) {
  return matchingEntries(lists.auto, pageUrl).length > 0;
}

/** True when a link to `url` should go to the other window from any page. */
export function linkListed(lists, url) {
  return lists.links.some((entry) => E.matchesLinkEntry(entry, url));
}

export function hostMatches(entry, host) {
  return host === entry || host.endsWith(`.${entry}`);
}

/** Hostname of an http(s) page URL, or null. */
export function pageHost(pageUrl) {
  try {
    const url = new URL(pageUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.hostname.replace(/\.$/, '').toLowerCase() || null;
  } catch {
    return null;
  }
}

/**
 * Why routing is not allowed on this page, or null when the lists permit it.
 * Returns 'site-blocked' or 'site-not-allowed'.
 */
export function siteProblem(lists, pageUrl) {
  const host = pageHost(pageUrl);
  if (!host) return null; // non-HTTP pages are rejected elsewhere
  if (lists.block.some((e) => hostMatches(e, host))) return 'site-blocked';
  if (lists.mode === 'allowlist' && !lists.allow.some((e) => hostMatches(e, host))) return 'site-not-allowed';
  return null;
}

/** Entries in `list` that match this page (used to offer "remove" in the popup). */
export function matchingEntries(list, pageUrl) {
  const host = pageHost(pageUrl);
  return host ? list.filter((e) => hostMatches(e, host)) : [];
}

export async function readSiteLists(localArea) {
  const data = await localArea.get(SITES_KEY);
  return sanitizeSiteLists(data[SITES_KEY]);
}

/** Serialized writer so concurrent popup/options edits cannot lose updates. */
export function createSiteStore(localArea) {
  let chain = Promise.resolve();
  function mutate(fn) {
    const run = chain.then(async () => {
      const current = await readSiteLists(localArea);
      const next = sanitizeSiteLists(fn(current) || current);
      await localArea.set({ [SITES_KEY]: next });
      return next;
    });
    chain = run.catch(() => {});
    return run;
  }
  return { read: () => readSiteLists(localArea), mutate };
}

/**
 * True for hosts that are on the local machine or a private network by their
 * literal form: localhost, *.localhost, *.local, and loopback / private /
 * link-local IPv4 and IPv6 literals. Names that merely *resolve* to private
 * addresses cannot be detected without DNS and are not covered.
 */
export function isLocalNetworkHost(host) {
  if (typeof host !== 'string' || !host) return false;
  const h = host.toLowerCase().replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) return true;
  const v4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127);
  }
  if (h.startsWith('[') && h.endsWith(']')) {
    const v6 = h.slice(1, -1);
    if (v6 === '::1' || v6 === '::') return true;
    if (/^f[cd][0-9a-f]{0,2}:/.test(v6)) return true; // fc00::/7 unique local
    if (/^fe[89ab][0-9a-f]?:/.test(v6)) return true; // fe80::/10 link local
    const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isLocalNetworkHost(mapped[1]);
    // URL parser renders IPv4-mapped addresses in hex form (::ffff:7f00:1).
    const hex = v6.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hex) {
      const n = (parseInt(hex[1], 16) << 16 >>> 0) + parseInt(hex[2], 16);
      return isLocalNetworkHost([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'));
    }
  }
  return false;
}

/**
 * Routing opens destinations with tabs.create/update, which carry no page
 * initiator. Refuse to launder a public page's link into a local-network
 * navigation; the content script falls back to the native navigation, where
 * the browser's own private-network protections apply.
 */
export function crossesIntoLocalNetwork(sourceUrl, destinationUrl) {
  const src = pageHost(sourceUrl);
  const dst = pageHost(destinationUrl);
  if (!src || !dst) return false;
  return isLocalNetworkHost(dst) && !isLocalNetworkHost(src);
}
