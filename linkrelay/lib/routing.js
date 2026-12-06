/*
 * Destination dispatch.
 *
 * Every routed click is re-validated here immediately before dispatch: the
 * sender (derived from `sender.tab`, never from message fields), the active
 * rule, host access to the source tab, and the destination window.
 *
 * Result contract returned to the content script:
 *   { status: 'dispatched', focusError?: true }
 *       A destination tab was created or navigated. Optional focus failure is
 *       reported separately and never triggers another navigation.
 *   { status: 'rejected', reason, fallback: boolean }
 *       Definitive failure before any navigation was started. `fallback`
 *       says whether the content script may approximate the native click.
 *   { status: 'uncertain', reason }
 *       A navigation call failed in a way that does not prove nothing
 *       happened. The content script must not retry or navigate the source.
 */

import './eligibility.js';
import { selectRule, ruleProblem, readPreferences, readQuickClick, DEFAULT_PREFERENCES } from './state.js';
import { tabAccess } from './permissions.js';
import {
  emptySiteLists, siteProblem, crossesIntoLocalNetwork, isLocalNetworkHost, pageHost, autoListed, linkListed
} from './sites.js';

const E = globalThis.LinkRelayEligibility;

const REQUEST_ID_RE = /^[A-Za-z0-9-]{8,64}$/;
const DEDUPE_TTL_MS = 60_000;
const DEDUPE_MAX = 256;

export function rejected(reason, fallback) {
  return { status: 'rejected', reason, fallback: fallback === true };
}

function errorText(error) {
  return String(error && error.message ? error.message : error);
}

/** Errors that prove the browser refused before creating/navigating anything. */
function isDefinitiveApiError(error) {
  return /no (window|tab) with id|invalid url|cannot access|incognito/i.test(errorText(error));
}

/**
 * Validate the message sender for a routing request. Only content scripts of
 * this extension in non-incognito tabs may route, from an HTTP(S) frame: the
 * top frame or a subframe (links inside iframes). A subframe click is judged
 * by its tab's page (route, site lists, access) and, for the local-network
 * guard, by its own frame as well.
 */
export function validateRouteSender(sender, runtimeId) {
  if (!sender || sender.id !== runtimeId) return 'invalid-sender';
  if (!sender.tab || !Number.isInteger(sender.tab.id) || sender.tab.id < 0) return 'invalid-sender';
  if (!Number.isInteger(sender.frameId) || sender.frameId < 0) return 'invalid-sender';
  if (sender.documentLifecycle !== undefined && sender.documentLifecycle !== 'active') return 'inactive-document';
  if (sender.tab.incognito) return 'incognito';
  if (!E.isHttpUrl(sender.url)) return 'unsupported-page';
  return null;
}

/** True only when a frame URL's effective host is a local-network host. */
export function frameIsLocal(frameUrl) {
  if (typeof frameUrl !== 'string') return false;
  let host = pageHost(frameUrl);
  if (!host) {
    try {
      const u = new URL(frameUrl);
      // blob: URLs carry their creator's origin (blob:https://site/uuid).
      if (u.protocol === 'blob:' && u.origin !== 'null') host = pageHost(`${u.origin}/`);
    } catch {
      host = null;
    }
  }
  return host ? isLocalNetworkHost(host) : false;
}

export function createRouter({ chrome, store, readSites = async () => emptySiteLists(), now = () => Date.now() }) {
  const ruleLocks = new Map();
  const recentRequests = new Map();

  function pruneRequests() {
    const cutoff = now() - DEDUPE_TTL_MS;
    for (const [id, at] of recentRequests) {
      if (at < cutoff || recentRequests.size > DEDUPE_MAX) recentRequests.delete(id);
      else break;
    }
  }

  /** Returns false if this request ID was already seen recently. */
  function claimRequest(requestId) {
    pruneRequests();
    if (recentRequests.has(requestId)) return false;
    recentRequests.set(requestId, now());
    return true;
  }

  /** Serialize work per rule (dedicated-tab creation must not race). */
  function withRuleLock(ruleId, fn) {
    const previous = ruleLocks.get(ruleId) || Promise.resolve();
    const run = previous.then(fn, fn);
    const tail = run.catch(() => {});
    ruleLocks.set(ruleId, tail);
    tail.then(() => {
      if (ruleLocks.get(ruleId) === tail) ruleLocks.delete(ruleId);
    });
    return run;
  }

  async function markTargetClosed(ruleId) {
    await store.mutate((state) => {
      const rule = Object.values(state.rules).find((r) => r.id === ruleId);
      if (!rule) return { skipWrite: true };
      rule.targetClosed = true;
      rule.dedicatedTabId = null;
      return undefined;
    });
  }

  async function openNewTab(rule, url) {
    try {
      await chrome.tabs.create({ windowId: rule.targetWindowId, url, active: rule.activateTargetTab });
      return null;
    } catch (error) {
      if (isDefinitiveApiError(error)) return rejected('target-unavailable', true);
      return { status: 'uncertain', reason: 'create-failed' };
    }
  }

  async function openInDedicatedTab(ruleId, url) {
    return withRuleLock(ruleId, async () => {
      // Re-read inside the lock: a concurrent click may have just created
      // the dedicated tab, or the rule may have changed.
      const state = await store.read();
      const rule = Object.values(state.rules).find((r) => r.id === ruleId);
      if (!rule || !rule.enabled || rule.mode !== 'reuse-tab') return rejected('route-changed', true);

      if (rule.dedicatedTabId !== null) {
        let existing = null;
        try {
          existing = await chrome.tabs.get(rule.dedicatedTabId);
        } catch {
          existing = null;
        }
        if (existing && existing.windowId === rule.targetWindowId) {
          const props = { url };
          if (rule.activateTargetTab) props.active = true;
          try {
            await chrome.tabs.update(existing.id, props);
            return null;
          } catch (error) {
            if (!/no tab with id/i.test(errorText(error))) {
              return { status: 'uncertain', reason: 'update-failed' };
            }
            // Tab vanished between get() and update(): create a new one.
          }
        }
      }

      let created;
      try {
        created = await chrome.tabs.create({
          windowId: rule.targetWindowId, url, active: rule.activateTargetTab
        });
      } catch (error) {
        if (isDefinitiveApiError(error)) return rejected('target-unavailable', true);
        return { status: 'uncertain', reason: 'create-failed' };
      }
      await store.mutate((s) => {
        const current = Object.values(s.rules).find((r) => r.id === ruleId);
        if (!current) return { skipWrite: true };
        current.dedicatedTabId = created.id;
        return undefined;
      });
      return null;
    });
  }

  /**
   * Handle a `{type:'route', requestId, url, force?}` message from a content
   * script. `force` marks a quick click (Alt+Shift): it may go to the other
   * window without a route, and a refusal never falls back to a same-tab
   * navigation (that is not what the user asked for).
   */
  async function route(message, sender) {
    const forced = !!message && message.force === true;
    const result = await routeClick(message, sender, forced);
    if (forced && result.status === 'rejected') result.fallback = false;
    return result;
  }

  async function routeClick(message, sender, forced) {
    const senderProblem = validateRouteSender(sender, chrome.runtime.id);
    if (senderProblem) return rejected(senderProblem, false);
    if (!message || typeof message.requestId !== 'string' || !REQUEST_ID_RE.test(message.requestId)) {
      return rejected('invalid-message', false);
    }
    const checked = E.validateDestinationUrl(message.url);
    if (!checked.ok) return rejected(checked.reason, false);
    if (!claimRequest(message.requestId)) return rejected('duplicate', false);
    // A link in a subframe may reach the local network only if that frame is
    // local too (same guard as the menu). The native click still happens.
    if (sender.frameId !== 0 && linksIntoLocalNetworkFrom(sender.url, checked.url)) {
      return rejected('local-network', true);
    }
    if (forced && !(await readQuickClick(chrome.storage.local))) return rejected('quick-click-off', false);
    return dispatchFromTab(sender.tab.id, checked.url, { forced });
  }

  /** True when `url` is a local-network address and `frameUrl` is not provably local. */
  function linksIntoLocalNetworkFrom(frameUrl, url) {
    return isLocalNetworkHost(pageHost(url)) && !frameIsLocal(frameUrl);
  }

  /**
   * FR-16: "Open link in route destination" from the link context menu. The
   * tab comes from the browser's menu event; the link may be in a subframe,
   * so the local-network guard also considers the frame's URL. Uses the same
   * rule, site-list and destination checks as a routed click.
   */
  async function openLink(tabId, linkUrl, frameUrl) {
    if (!Number.isInteger(tabId) || tabId < 0) return rejected('invalid-sender', false);
    const checked = E.validateDestinationUrl(linkUrl);
    if (!checked.ok) return rejected(checked.reason, false);
    // Fail closed: a link in a subframe may reach the local network only if
    // that frame is provably local. Frames without a resolvable host
    // (about:blank, srcdoc, data:, unparsable) count as public.
    if (frameUrl !== undefined && frameUrl !== null && linksIntoLocalNetworkFrom(frameUrl, checked.url)) {
      return rejected('local-network', false);
    }
    // The menu is an explicit request for this one link, like a quick click.
    return dispatchFromTab(tabId, checked.url, { forced: true });
  }

  async function rememberListWindow(windowId) {
    await store.mutate((state) => {
      if (state.listWindowId === windowId) return { skipWrite: true };
      state.listWindowId = windowId;
      return undefined;
    });
  }

  /**
   * "The other window" when no route decides (the lists, quick clicks, the
   * menu): the window picked in Settings or used before in this session;
   * else the only other normal window; else a new window, opened with the
   * link and then kept. Serialized, so quick clicks can't open two windows.
   */
  function openInListWindow(tab, url) {
    return withRuleLock('list-window', async () => {
      const state = await store.read();
      const prefs = await readPreferences(chrome.storage.local).catch(() => ({ ...DEFAULT_PREFERENCES }));
      let target = null;
      if (state.listWindowId !== null) {
        const w = await chrome.windows.get(state.listWindowId).catch(() => null);
        if (w && w.type === 'normal' && !w.incognito) target = w;
      }
      // Links clicked inside the other window itself open normally there.
      if (target && target.id === tab.windowId) return rejected('same-window', true);
      if (!target) {
        const all = await chrome.windows.getAll({ windowTypes: ['normal'] }).catch(() => []);
        const others = all.filter((w) => w.type === 'normal' && !w.incognito && w.id !== tab.windowId);
        if (others.length === 1) target = others[0];
      }
      if (target) {
        try {
          await chrome.tabs.create({ windowId: target.id, url, active: prefs.activateTargetTab });
        } catch (error) {
          if (isDefinitiveApiError(error)) return rejected('target-unavailable', true);
          return { status: 'uncertain', reason: 'create-failed' };
        }
        await rememberListWindow(target.id);
        const result = { status: 'dispatched' };
        if (prefs.focusTargetWindow) {
          try {
            await chrome.windows.update(target.id, { focused: true });
          } catch {
            result.focusError = true;
          }
        }
        return result;
      }
      let win;
      try {
        win = await chrome.windows.create({ type: 'normal', url, focused: prefs.focusTargetWindow === true });
      } catch (error) {
        if (isDefinitiveApiError(error)) return rejected('target-unavailable', true);
        return { status: 'uncertain', reason: 'create-failed' };
      }
      if (!win || !Number.isInteger(win.id)) return { status: 'uncertain', reason: 'create-failed' };
      await rememberListWindow(win.id);
      // Firefox ignores `focused: false`: put the window the user clicked in
      // back in front, unless they asked to switch to the other window.
      if (!prefs.focusTargetWindow && win.focused) {
        await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
      }
      return { status: 'dispatched' };
    });
  }

  /** Everything after sender/message validation; `url` is already validated. */
  async function dispatchFromTab(tabId, url, { forced = false } = {}) {
    const checked = { url };
    let tab;
    try {
      tab = await chrome.tabs.get(tabId);
    } catch {
      return rejected('source-gone', false);
    }
    if (tab.incognito) return rejected('incognito', false);
    const access = tabAccess(tab);
    if (access !== 'granted') return rejected(access === 'unsupported' ? 'unsupported-page' : 'no-permission', true);

    // FR-13: site lists are checked against the browser-reported page URL.
    const lists = await readSites().catch(() => emptySiteLists());
    const listProblem = siteProblem(lists, tab.url);
    if (listProblem) return rejected(listProblem, true);
    // A public page's link must not become an initiator-less navigation into
    // the local network; the native fallback keeps browser protections.
    if (crossesIntoLocalNetwork(tab.url, checked.url)) return rejected('local-network', true);

    const sourceWindow = await chrome.windows.get(tab.windowId).catch(() => null);
    if (!sourceWindow || sourceWindow.type !== 'normal' || sourceWindow.incognito) {
      return rejected('unsupported-page', true);
    }

    const state = await store.read();
    const { rule, reason } = selectRule(state, tab.id, tab.windowId);
    if (!rule) {
      // selectRule reports 'no-route' even while paused; the pause covers the
      // lists too.
      const why = reason === 'no-route' && state.paused ? 'paused' : reason;
      // No route here (not paused, not turned off): the always-open lists and
      // explicit requests (quick click, menu) use the other window.
      if (why === 'no-route' && (forced || autoListed(lists, tab.url) || linkListed(lists, checked.url))) {
        return openInListWindow(tab, checked.url);
      }
      return rejected(why, true);
    }
    const problem = ruleProblem(rule, tab.windowId);
    if (problem) return rejected(problem, true);

    let target;
    try {
      target = await chrome.windows.get(rule.targetWindowId);
    } catch {
      target = null;
    }
    if (!target) {
      await markTargetClosed(rule.id);
      return rejected('target-closed', true);
    }
    if (target.type !== 'normal' || target.incognito) return rejected('target-invalid', true);
    if (target.id === tab.windowId) return rejected('same-window', true);

    const failure = rule.mode === 'reuse-tab'
      ? await openInDedicatedTab(rule.id, checked.url)
      : await openNewTab(rule, checked.url);
    if (failure) return failure;

    const result = { status: 'dispatched' };
    if (rule.focusTargetWindow) {
      try {
        await chrome.windows.update(rule.targetWindowId, { focused: true });
      } catch {
        result.focusError = true;
      }
    }
    return result;
  }

  return { route, openLink, withRuleLock, _recentRequests: recentRequests };
}
