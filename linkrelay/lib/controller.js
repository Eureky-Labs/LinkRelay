/*
 * Service-worker application logic: privileged UI messages, content-script
 * handshakes, lifecycle reconciliation, badge, and route-state broadcast.
 *
 * `createController(chrome)` takes the chrome API object as a dependency so the
 * whole worker can be exercised in Node with a fake browser.
 */

import './eligibility.js';
import {
  createStore, selectRule, ruleProblem, ruleKey, sanitizeAlias,
  readPreferences, writePreferences, readQuickClick, writeQuickClick, SCOPES, MODES
} from './state.js';
import {
  reconcileRegistrations, tabAccess, injectInto, originPatternFor, hasBroadAccess, httpOrigins,
  menuPermission, menusApi, menuSwitchIsPermission, readMenuPref, writeMenuPref
} from './permissions.js';
import { createRouter } from './routing.js';
import { statusText } from './messages.js';
import {
  createTranslator, resolveLocale, readLanguagePref, writeLanguagePref, sanitizeLanguagePref,
  LANGUAGE_PREFS, noticeStrings
} from './i18n.js';
import {
  readIconColor, writeIconColor, readIconStyle, writeIconStyle, toolbarIconPaths, ICON_COLORS, ICON_STYLES
} from './appearance.js';
import {
  createSiteStore, emptySiteLists, siteProblem, matchingEntries, pageHost, normalizeListEntry, autoListed,
  SITE_LISTS, SITE_MODES, MAX_SITE_ENTRIES
} from './sites.js';

const PING_TIMEOUT_MS = 1000;
export const MENU_OPEN_LINK = 'lr-open-link';
export const MENU_TOGGLE_PAUSE = 'lr-toggle-pause';
const HTTP_PATTERNS = Object.freeze(['http://*/*', 'https://*/*']);
const BADGE_COLORS = Object.freeze({ on: '#1a7f37', warn: '#b35900' });

const isId = (v) => Number.isInteger(v) && v >= 0;

export function createController(chrome) {
  const store = createStore(chrome.storage.session);
  const sites = createSiteStore(chrome.storage.local);
  const router = createRouter({ chrome, store, readSites: sites.read });
  const extensionOrigin = chrome.runtime.getURL('');
  let initPromise = null;
  // Only this worker writes the language preference, so a cache is safe; it
  // is rebuilt from storage after every worker start.
  let localeCache = null;

  // ---------------------------------------------------------------- helpers

  async function safe(promise, fallback = null) {
    try {
      return await promise;
    } catch {
      return fallback;
    }
  }

  function browserLanguage() {
    try {
      return chrome.i18n && typeof chrome.i18n.getUILanguage === 'function' ? chrome.i18n.getUILanguage() : 'en';
    } catch {
      return 'en';
    }
  }

  async function languageInfo() {
    const pref = await readLanguagePref(chrome.storage.local);
    const browser = resolveLocale('auto', browserLanguage());
    return { pref, locale: resolveLocale(pref, browserLanguage()), browser };
  }

  async function translator() {
    if (!localeCache) localeCache = (await languageInfo()).locale;
    return createTranslator(localeCache);
  }

  /**
   * `sender.url` is filled in by the browser, not by the sender. Extension
   * pages (the popup, and the options page which opens in a tab and therefore
   * also carries `sender.tab`) live under the extension origin; content
   * scripts always report the web page's URL and cannot claim this origin.
   */
  function isExtensionPage(sender) {
    if (!sender || sender.id !== chrome.runtime.id) return false;
    if (typeof sender.url !== 'string' || !sender.url.startsWith(extensionOrigin)) return false;
    // `origin` is also browser-supplied (Chrome 80+); require it to agree.
    return sender.origin === undefined || `${sender.origin}/` === extensionOrigin;
  }

  /** Per-operation lookups: window objects and the site lists, read once. */
  function makeWindowCache() {
    const cache = new Map();
    let lists = null;
    const getWindow = async (windowId) => {
      if (!cache.has(windowId)) cache.set(windowId, safe(chrome.windows.get(windowId)));
      return cache.get(windowId);
    };
    let quick = null;
    getWindow.sites = () => (lists ||= safe(sites.read(), emptySiteLists()));
    getWindow.quick = () => (quick ||= safe(readQuickClick(chrome.storage.local), true));
    return getWindow;
  }

  /**
   * Evaluate the effective routing status of a tab (without contacting it).
   * `tab` must come from the browser (tabs.get / getAll), not from a message.
   */
  async function evaluateTab(tab, state, getWindow) {
    const sel = selectRule(state, tab.id, tab.windowId);
    if (!sel.rule) return evaluateLists(tab, state, getWindow, sel);
    const rule = sel.rule;
    const problem = ruleProblem(rule, tab.windowId);
    if (problem) return { rule, source: rule, active: false, code: problem };
    const target = await getWindow(rule.targetWindowId);
    if (!target) return { rule, source: rule, active: false, code: 'target-closed' };
    if (target.type !== 'normal' || target.incognito) {
      return { rule, source: rule, active: false, code: 'target-invalid' };
    }
    if (tab.incognito) return { rule, source: rule, active: false, code: 'unsupported-page' };
    const access = tabAccess(tab);
    if (access === 'unsupported') return { rule, source: rule, active: false, code: 'unsupported-page' };
    if (access !== 'granted') return { rule, source: rule, active: false, code: 'no-permission' };
    const listProblem = siteProblem(await getWindow.sites(), tab.url);
    if (listProblem) return { rule, source: rule, active: false, code: listProblem };
    return { rule, source: rule, active: true, code: 'ok' };
  }

  /**
   * No route decides for this tab. Where LinkRelay is not paused or turned
   * off, the always-open lists and quick clicks apply (`lists: true`), and on
   * an auto-listed site every link goes to the other window (code
   * 'auto-site', active). Not inside the other window itself.
   */
  async function evaluateLists(tab, state, getWindow, sel) {
    const base = { rule: null, source: sel.source, active: false, code: sel.reason, lists: false };
    if (sel.reason !== 'no-route' || state.paused || tab.incognito || tabAccess(tab) !== 'granted') return base;
    const lists = await getWindow.sites();
    if (siteProblem(lists, tab.url)) return base;
    if (state.listWindowId !== null && tab.windowId === state.listWindowId) return base;
    if (autoListed(lists, tab.url)) return { ...base, active: true, code: 'auto-site', lists: true };
    return { ...base, lists: true };
  }

  /** The list and quick-click parts of a content-script snapshot. */
  async function listSnapshot(evaluation, getWindow) {
    const applies = evaluation.active || evaluation.lists === true;
    const quick = applies && await getWindow.quick();
    const links = evaluation.lists === true && !evaluation.active ? (await getWindow.sites()).links : [];
    return { links: [...links], quick };
  }

  /** Tabs whose badge reflects LinkRelay: a route, or an auto-listed site. */
  const showsBadge = (evaluation) => !!evaluation.rule || evaluation.code === 'auto-site';

  async function setBadge(tabId, text, code) {
    const t = await translator();
    const title = t('badge.title', { name: t('app.name'), status: statusText(code, t) });
    await safe(chrome.action.setBadgeText({ tabId, text }));
    if (text) {
      await safe(chrome.action.setBadgeBackgroundColor({
        tabId, color: text === 'ON' ? BADGE_COLORS.on : BADGE_COLORS.warn
      }));
    }
    await safe(chrome.action.setTitle({ tabId, title }));
  }

  async function sendToTab(tabId, message) {
    const send = safe(chrome.tabs.sendMessage(tabId, message, { frameId: 0 }));
    let timer;
    const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), PING_TIMEOUT_MS); });
    try {
      return await Promise.race([send, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Push the route snapshot to a tab's content script (if any) and update the
   * badge. The content script's reply doubles as a readiness check, so the
   * badge only says ON when a live listener acknowledged an active route.
   */
  async function syncTab(tab, state, getWindow) {
    if (!tab || !isId(tab.id)) return null;
    const evaluation = await evaluateTab(tab, state, getWindow);
    const message = {
      type: 'state', active: evaluation.active, seq: state.seq, code: evaluation.code,
      ...(await listSnapshot(evaluation, getWindow)),
      notices: noticeStrings((await translator()).locale)
    };
    const reply = await sendToTab(tab.id, message);
    // Scripts in subframes (links inside iframes) get the same snapshot, sent
    // to all frames without waiting. Only the top frame's reply above counts
    // as readiness for the badge.
    void safe(chrome.tabs.sendMessage(tab.id, message));
    const ready = !!reply && reply.ready === true;
    let text = '';
    let code = evaluation.code;
    if (showsBadge(evaluation)) {
      if (evaluation.active && ready) text = 'ON';
      else {
        text = '!';
        if (evaluation.active) code = 'not-ready';
      }
    }
    await setBadge(tab.id, text, code);
    return { ...evaluation, code, ready, badge: text };
  }

  async function syncTabById(tabId) {
    const tab = await safe(chrome.tabs.get(tabId));
    if (!tab) return null;
    const state = await store.read();
    return syncTab(tab, state, makeWindowCache());
  }

  async function allNormalWindows() {
    const windows = await safe(chrome.windows.getAll({ populate: true, windowTypes: ['normal'] }), []);
    return windows.filter((w) => w.type === 'normal' && !w.incognito);
  }

  async function syncAll() {
    const state = await store.read();
    const getWindow = makeWindowCache();
    const windows = await allNormalWindows();
    await Promise.all(windows.flatMap((w) => (w.tabs || []).map((t) => syncTab(t, state, getWindow))));
  }

  /** Inject into tabs governed by an effective rule where access exists. */
  async function injectRelevantTabs({ onlyWindowId = null, onlyTabId = null } = {}) {
    const state = await store.read();
    const getWindow = makeWindowCache();
    const windows = await allNormalWindows();
    const jobs = [];
    for (const w of windows) {
      if (onlyWindowId !== null && w.id !== onlyWindowId) continue;
      for (const t of w.tabs || []) {
        if (onlyTabId !== null && t.id !== onlyTabId) continue;
        jobs.push((async () => {
          const ev = await evaluateTab(t, state, getWindow);
          if (!ev.active) return { tabId: t.id, injected: false, code: ev.code };
          const res = await injectInto(chrome, t.id);
          return { tabId: t.id, injected: res.ok, code: res.ok ? 'ok' : 'unsupported-page' };
        })());
      }
    }
    return Promise.all(jobs);
  }

  async function notifyTabs(tabIds, code) {
    const notices = noticeStrings((await translator()).locale);
    await Promise.all(tabIds.map((id) => sendToTab(id, { type: 'notice', code, notices })));
  }

  // ------------------------------------------------------------ lifecycle

  /**
   * Drop rules whose source no longer exists, flag closed targets, discard
   * dedicated tabs that vanished or moved. Run on every worker start, so
   * routing state stays valid across service-worker suspension.
   */
  async function reconcileState() {
    const windows = await allNormalWindows();
    const windowIds = new Set(windows.map((w) => w.id));
    const tabWindow = new Map();
    for (const w of windows) for (const t of w.tabs || []) tabWindow.set(t.id, w.id);

    await store.mutate(async (state) => {
      let changed = false;
      for (const [key, rule] of Object.entries(state.rules)) {
        let sourceExists = rule.scope === 'tab' ? tabWindow.has(rule.sourceId) : windowIds.has(rule.sourceId);
        if (!sourceExists) {
          // Confirm before deleting: a tab being dragged between windows is
          // briefly absent from windows.getAll() but still exists.
          sourceExists = rule.scope === 'tab'
            ? !!(await safe(chrome.tabs.get(rule.sourceId)))
            : !!(await safe(chrome.windows.get(rule.sourceId)));
        }
        if (!sourceExists) {
          delete state.rules[key];
          changed = true;
          continue;
        }
        if (!windowIds.has(rule.targetWindowId) && !rule.targetClosed) {
          rule.targetClosed = true;
          changed = true;
        }
        if (rule.dedicatedTabId !== null && tabWindow.get(rule.dedicatedTabId) !== rule.targetWindowId) {
          rule.dedicatedTabId = null;
          changed = true;
        }
      }
      for (const id of Object.keys(state.labels)) {
        if (!windowIds.has(Number(id))) { delete state.labels[id]; changed = true; }
      }
      for (const id of Object.keys(state.aliases)) {
        if (!windowIds.has(Number(id))) { delete state.aliases[id]; changed = true; }
      }
      if (state.listWindowId !== null && !windowIds.has(state.listWindowId)) {
        state.listWindowId = null;
        changed = true;
      }
      return changed ? undefined : { skipWrite: true };
    });
  }

  async function initialize() {
    // Chrome and Edge open session storage to content scripts unless told not
    // to. Firefox has no setAccessLevel, and never exposes session storage to
    // content scripts, so there is nothing to restrict there. Check before
    // calling: a missing method would throw here, before safe() could catch it.
    if (typeof chrome.storage.session.setAccessLevel === 'function') {
      await safe(chrome.storage.session.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' }));
    }
    await safe(reconcileRegistrations(chrome));
    await safe(reconcileState());
    await applyIconColor();
  }

  /** The toolbar icon follows the chosen color; blue is the manifest default. */
  async function applyIconColor() {
    const color = await readIconColor(chrome.storage.local);
    const style = await readIconStyle(chrome.storage.local);
    await safe(chrome.action.setIcon({ path: toolbarIconPaths(color, style) }));
    return { iconColor: color, iconStyle: style };
  }

  function ready() {
    if (!initPromise) initPromise = initialize();
    return initPromise;
  }

  async function onFreshSession() {
    // Browser startup or install/update/reload: never restore stale IDs.
    await ready();
    await store.reset();
    await safe(reconcileRegistrations(chrome));
    await safe(chrome.action.setBadgeText({ text: '' }));
    await ensureMenus();
    await syncAll();
  }

  async function onTabRemoved(tabId) {
    await ready();
    await store.mutate((state) => {
      let changed = false;
      if (state.rules[ruleKey('tab', tabId)]) {
        delete state.rules[ruleKey('tab', tabId)];
        changed = true;
      }
      for (const rule of Object.values(state.rules)) {
        if (rule.dedicatedTabId === tabId) { rule.dedicatedTabId = null; changed = true; }
      }
      return changed ? undefined : { skipWrite: true };
    });
  }

  async function onWindowRemoved(windowId) {
    await ready();
    const affectedSources = await store.mutate((state) => {
      const sources = [];
      let changed = false;
      if (state.rules[ruleKey('window', windowId)]) {
        delete state.rules[ruleKey('window', windowId)];
        changed = true;
      }
      for (const rule of Object.values(state.rules)) {
        if (rule.targetWindowId === windowId && !rule.targetClosed) {
          rule.targetClosed = true;
          rule.dedicatedTabId = null;
          sources.push(rule);
          changed = true;
        }
      }
      if (state.labels[windowId] !== undefined) { delete state.labels[windowId]; changed = true; }
      if (state.listWindowId === windowId) { state.listWindowId = null; changed = true; }
      if (state.aliases[windowId] !== undefined) { delete state.aliases[windowId]; changed = true; }
      return changed ? sources : { skipWrite: true, value: [] };
    });
    await syncAll();
    // Warn the source tabs that lost their destination.
    const tabIds = new Set();
    const windows = await allNormalWindows();
    for (const rule of affectedSources || []) {
      if (rule.scope === 'tab') tabIds.add(rule.sourceId);
      else {
        const w = windows.find((x) => x.id === rule.sourceId);
        for (const t of (w && w.tabs) || []) tabIds.add(t.id);
      }
    }
    await notifyTabs([...tabIds], 'target-closed');
  }

  async function onTabMoved(tabId) {
    await ready();
    const tab = await safe(chrome.tabs.get(tabId));
    if (!tab) return;
    await store.mutate((state) => {
      let changed = false;
      for (const rule of Object.values(state.rules)) {
        if (rule.dedicatedTabId === tabId && tab.windowId !== rule.targetWindowId) {
          rule.dedicatedTabId = null;
          changed = true;
        }
      }
      return changed ? undefined : { skipWrite: true };
    });
    await injectRelevantTabs({ onlyTabId: tabId });
    await syncTabById(tabId);
  }

  async function onTabUpdated(tabId, changeInfo) {
    await ready();
    if (!changeInfo || (changeInfo.status !== 'complete' && changeInfo.status !== 'loading')) return;
    if (changeInfo.status === 'complete') {
      // Re-inject after reloads / same-origin navigations where access still
      // exists (idempotent; registered scripts may already be present).
      await injectRelevantTabs({ onlyTabId: tabId });
    }
    await syncTabById(tabId);
  }

  // ------------------------------------------- context menu (FR-16)

  const MENU_PERMISSION = menuPermission(chrome);
  // Chrome and Edge: holding the optional permission means the menu is on.
  // Firefox: the permission is always held; a stored setting is the switch.
  const MENU_SWITCH = menuSwitchIsPermission(chrome) ? 'permission' : 'setting';

  async function menuEnabled() {
    if (!menusApi(chrome)) return false;
    if (!(await safe(chrome.permissions.contains({ permissions: [MENU_PERMISSION] }), false))) return false;
    return MENU_SWITCH === 'permission' || await readMenuPref(chrome.storage.local);
  }

  /** Firefox only: turn the menu on or off (in Chrome and Edge the permission does this). */
  async function setMenuEnabled(msg) {
    if (MENU_SWITCH !== 'setting') return { ok: false, error: 'invalid-message' };
    if (typeof msg.enabled !== 'boolean') return { ok: false, error: 'invalid-message' };
    await writeMenuPref(chrome.storage.local, msg.enabled);
    await ensureMenus();
    return { ok: true, contextMenu: await menuEnabled() };
  }

  function createMenu(props) {
    return new Promise((resolve) => {
      try {
        menusApi(chrome).create(props, () => { void chrome.runtime.lastError; resolve(); });
      } catch {
        resolve();
      }
    });
  }

  /** Idempotently (re)create the menu items when the optional permission is held. */
  async function ensureMenus() {
    const menus = menusApi(chrome);
    if (!menus) return false;
    await safe(menus.removeAll());
    if (!(await menuEnabled())) return false;
    const t = await translator();
    await createMenu({
      id: MENU_OPEN_LINK,
      title: t('menu.openLink'),
      contexts: ['link'],
      documentUrlPatterns: [...HTTP_PATTERNS],
      targetUrlPatterns: [...HTTP_PATTERNS]
    });
    await createMenu({ id: MENU_TOGGLE_PAUSE, title: t('menu.togglePause'), contexts: ['action'] });
    return true;
  }

  async function onMenuClicked(info, tab) {
    await ready();
    if (!info || !(await menuEnabled())) return null;
    if (info.menuItemId === MENU_TOGGLE_PAUSE) return togglePause();
    if (info.menuItemId !== MENU_OPEN_LINK || !tab || !isId(tab.id)) return null;
    const result = await router.openLink(tab.id, info.linkUrl, info.frameUrl);
    if (result.status !== 'dispatched') {
      // The menu click granted activeTab, so a notice can be shown even on
      // a page without a content script yet. The link itself is not opened.
      const code = result.status === 'uncertain' ? 'uncertain'
        : result.reason === 'target-closed' ? 'target-closed'
          : result.reason === 'local-network' ? 'menu-local-network' : 'menu-failed';
      const notice = { type: 'notice', code, notices: noticeStrings((await translator()).locale) };
      const reply = await sendToTab(tab.id, notice);
      if (!reply && (await injectInto(chrome, tab.id)).ok) await sendToTab(tab.id, notice);
      await syncTabById(tab.id);
    }
    return result;
  }

  async function onPermissionsChanged() {
    await ready();
    await ensureMenus();
    await safe(reconcileRegistrations(chrome));
    await injectRelevantTabs();
    await syncAll();
  }

  // ------------------------------------------------------- UI operations

  /** Give each window a stable, session-local display number. */
  async function assignLabels(windows) {
    return store.mutate((state) => {
      let changed = false;
      for (const w of windows) {
        if (!isId(w.id)) continue;
        if (state.labels[w.id] === undefined) {
          state.labels[w.id] = state.nextLabel++;
          changed = true;
        }
      }
      return changed ? undefined : { skipWrite: true, value: state };
    });
  }

  function describeWindow(w, state, focusedId) {
    return {
      id: w.id,
      number: state.labels[w.id] ?? null,
      label: `Window ${state.labels[w.id] ?? '?'}`,
      alias: state.aliases[w.id] || '',
      tabCount: (w.tabs || []).length,
      focused: w.id === focusedId
    };
  }

  function publicRule(rule) {
    return rule ? { ...rule } : null;
  }

  async function siteAccessInfo(tab) {
    const access = tabAccess(tab);
    const all = await safe(chrome.permissions.getAll(), { origins: [] });
    const origins = httpOrigins(all.origins);
    const broad = hasBroadAccess(all.origins);
    if (access === 'unsupported' || access === 'no-access') {
      return { access, kind: 'none', pattern: null, origins, broad };
    }
    const pattern = originPatternFor(tab.url);
    const persistent = pattern ? await safe(chrome.permissions.contains({ origins: [pattern] }), false) : false;
    const lists = await safe(sites.read(), emptySiteLists());
    return {
      access, kind: broad ? 'broad' : persistent ? 'persistent' : 'temporary', pattern, origins, broad,
      host: pageHost(tab.url),
      listMode: lists.mode,
      blockedBy: matchingEntries(lists.block, tab.url),
      allowedBy: matchingEntries(lists.allow, tab.url),
      autoBy: matchingEntries(lists.auto, tab.url),
      listCode: siteProblem(lists, tab.url)
    };
  }

  async function getPopupState({ tabId }) {
    if (!isId(tabId)) return { ok: false, error: 'invalid-tab' };
    const tab = await safe(chrome.tabs.get(tabId));
    if (!tab) return { ok: false, error: 'invalid-tab' };
    if (tab.incognito) return { ok: false, error: 'unsupported-page' };
    const windows = await allNormalWindows();
    const state = await assignLabels(windows);
    const getWindow = makeWindowCache();
    const evaluation = await evaluateTab(tab, state, getWindow);
    // Opening the popup grants activeTab: (re)authorize the current tab if a
    // route applies to it, e.g. after a cross-origin navigation or reload.
    if (evaluation.active) await injectInto(chrome, tab.id);
    const synced = await syncTab(tab, state, getWindow);
    const focused = await safe(chrome.windows.getLastFocused({ windowTypes: ['normal'] }));
    const prefs = await readPreferences(chrome.storage.local);
    return {
      ok: true,
      paused: state.paused,
      tab: { id: tab.id, windowId: tab.windowId },
      sourceWindowLabel: describeWindow({ id: tab.windowId, tabs: [] }, state, null).label,
      tabRule: publicRule(state.rules[ruleKey('tab', tab.id)]),
      windowRule: publicRule(state.rules[ruleKey('window', tab.windowId)]),
      effective: {
        ruleId: synced && synced.rule ? synced.rule.id : null,
        scope: synced && synced.source ? synced.source.scope : null,
        code: synced ? synced.code : evaluation.code,
        badge: synced ? synced.badge : ''
      },
      destinations: windows
        .filter((w) => w.id !== tab.windowId)
        .map((w) => describeWindow(w, state, focused && focused.id)),
      newWindowId: windows.some((w) => w.id === state.newWindowId && w.id !== tab.windowId) ? state.newWindowId : null,
      site: await siteAccessInfo(tab),
      prefs,
      language: await languageInfo()
    };
  }

  async function validateTarget(targetWindowId, sourceWindowId) {
    if (!isId(targetWindowId)) return 'no-destination';
    const target = await safe(chrome.windows.get(targetWindowId));
    if (!target) return 'target-closed';
    if (target.type !== 'normal' || target.incognito) return 'target-invalid';
    if (target.id === sourceWindowId) return 'same-window';
    return null;
  }

  async function setRoute(msg) {
    if (!SCOPES.includes(msg.scope)) return { ok: false, error: 'invalid-scope' };
    if (!MODES.includes(msg.mode)) return { ok: false, error: 'invalid-mode' };
    if (!isId(msg.tabId)) return { ok: false, error: 'invalid-tab' };
    const tab = await safe(chrome.tabs.get(msg.tabId));
    if (!tab || tab.incognito) return { ok: false, error: 'invalid-tab' };
    const sourceWindow = await safe(chrome.windows.get(tab.windowId));
    if (!sourceWindow || sourceWindow.type !== 'normal' || sourceWindow.incognito) {
      return { ok: false, error: 'invalid-scope' };
    }
    const targetError = await validateTarget(msg.targetWindowId, tab.windowId);
    if (targetError) return { ok: false, error: targetError };

    const sourceId = msg.scope === 'tab' ? tab.id : tab.windowId;
    const rule = await store.mutate((state) => {
      const key = ruleKey(msg.scope, sourceId);
      const existing = state.rules[key];
      const keepDedicated = existing && existing.mode === 'reuse-tab' && msg.mode === 'reuse-tab' &&
        existing.targetWindowId === msg.targetWindowId;
      const next = {
        id: existing ? existing.id : crypto.randomUUID(),
        scope: msg.scope,
        sourceId,
        targetWindowId: msg.targetWindowId,
        enabled: true,
        mode: msg.mode,
        activateTargetTab: msg.activateTargetTab !== false,
        focusTargetWindow: msg.focusTargetWindow === true,
        dedicatedTabId: keepDedicated ? existing.dedicatedTabId : null,
        targetClosed: false,
        exception: false
      };
      state.rules[key] = next;
      return next;
    });

    const injections = await injectRelevantTabs(
      msg.scope === 'tab' ? { onlyTabId: tab.id } : { onlyWindowId: tab.windowId }
    );
    await syncAll();
    const current = await syncTabById(tab.id);
    return {
      ok: true,
      rule: publicRule(rule),
      injectedTabs: injections.filter((r) => r.injected).length,
      skippedTabs: injections.filter((r) => !r.injected).length,
      current: current ? { code: current.code, badge: current.badge } : null
    };
  }

  async function resolveRuleKey(msg) {
    if (typeof msg.ruleId === 'string') {
      const state = await store.read();
      const entry = Object.entries(state.rules).find(([, r]) => r.id === msg.ruleId);
      return entry ? entry[0] : null;
    }
    if (!SCOPES.includes(msg.scope) || !isId(msg.tabId)) return null;
    const tab = await safe(chrome.tabs.get(msg.tabId));
    if (!tab) return null;
    return ruleKey(msg.scope, msg.scope === 'tab' ? tab.id : tab.windowId);
  }

  async function setRuleEnabled(msg) {
    const enabled = msg.enabled === true;
    const key = await resolveRuleKey(msg);
    if (!key) return { ok: false, error: 'no-route' };
    const outcome = await store.mutate(async (state) => {
      const rule = state.rules[key];
      if (rule && enabled && rule.exception) {
        // Lifting a per-tab exception: the tab follows the window rule again.
        delete state.rules[key];
        return { ok: true, exceptionRemoved: true };
      }
      if (rule) {
        if (enabled && rule.targetClosed) return { skipWrite: true, value: { ok: false, error: 'target-closed' } };
        rule.enabled = enabled;
        return { ok: true };
      }
      // Disabling a tab that only inherits a window rule creates an explicit
      // disabled tab rule: a per-tab exception.
      if (!enabled && key.startsWith('tab:')) {
        const tabId = Number(key.slice(4));
        const tab = await safe(chrome.tabs.get(tabId));
        const windowRule = tab && state.rules[ruleKey('window', tab.windowId)];
        if (windowRule) {
          state.rules[key] = {
            ...windowRule, id: crypto.randomUUID(), scope: 'tab', sourceId: tabId,
            enabled: false, dedicatedTabId: null, exception: true
          };
          return { ok: true, exception: true };
        }
      }
      return { skipWrite: true, value: { ok: false, error: 'no-route' } };
    });
    if (outcome.ok) {
      if (enabled) await injectRelevantTabs();
      await syncAll();
    }
    return outcome;
  }

  async function clearRoute(msg) {
    const key = await resolveRuleKey(msg);
    if (!key) return { ok: false, error: 'no-route' };
    const removed = await store.mutate((state) => {
      if (!state.rules[key]) return { skipWrite: true, value: false };
      delete state.rules[key];
      return true;
    });
    await syncAll();
    return removed ? { ok: true } : { ok: false, error: 'no-route' };
  }

  async function clearAll() {
    await store.mutate((state) => { state.rules = {}; });
    await syncAll();
    return { ok: true };
  }

  async function setPaused(msg) {
    const paused = msg.paused === true;
    await store.mutate((state) => { state.paused = paused; });
    if (!paused) await injectRelevantTabs();
    await syncAll();
    return { ok: true, paused };
  }

  async function togglePause() {
    const state = await store.read();
    return setPaused({ paused: !state.paused });
  }

  async function createDestinationWindow() {
    const before = await safe(chrome.windows.getLastFocused({ windowTypes: ['normal'] }));
    const win = await safe(chrome.windows.create({ type: 'normal', focused: false }));
    if (!win || !isId(win.id)) return { ok: false, error: 'create-window-failed' };
    // Firefox ignores `focused: false`: the new window comes to the front and
    // the panel closes with it. Put the user's window back in front. (Only
    // then: in Chrome and Edge the panel is still open, and focusing its
    // window would close it.) The reopened panel offers the new window first.
    if (before && before.focused && isId(before.id) && before.id !== win.id) {
      const now = win.focused ? win : await safe(chrome.windows.getLastFocused({ windowTypes: ['normal'] }));
      if (now && now.id === win.id) await safe(chrome.windows.update(before.id, { focused: true }));
    }
    await store.mutate((state) => { state.newWindowId = win.id; });
    await assignLabels([win]);
    return { ok: true, windowId: win.id };
  }

  async function setAlias(msg) {
    if (!isId(msg.windowId)) return { ok: false, error: 'invalid-window' };
    const win = await safe(chrome.windows.get(msg.windowId));
    if (!win) return { ok: false, error: 'invalid-window' };
    const alias = sanitizeAlias(msg.alias);
    await store.mutate((state) => {
      if (alias) state.aliases[msg.windowId] = alias;
      else delete state.aliases[msg.windowId];
    });
    return { ok: true, alias };
  }

  async function getOptionsState() {
    const windows = await allNormalWindows();
    const state = await assignLabels(windows);
    const getWindow = makeWindowCache();
    const all = await safe(chrome.permissions.getAll(), { origins: [] });
    const rules = [];
    for (const rule of Object.values(state.rules)) {
      let sourceWindowId = rule.sourceId;
      if (rule.scope === 'tab') {
        const t = await safe(chrome.tabs.get(rule.sourceId));
        sourceWindowId = t ? t.windowId : null;
      }
      const target = await getWindow(rule.targetWindowId);
      let problem = ruleProblem(rule, sourceWindowId);
      if (!problem && !target) problem = 'target-closed';
      rules.push({
        ...rule,
        sourceLabel: rule.scope === 'tab'
          ? `Tab ${rule.sourceId} in Window ${state.labels[sourceWindowId] ?? '?'}`
          : `Window ${state.labels[rule.sourceId] ?? '?'}`,
        sourceAlias: rule.scope === 'window' ? (state.aliases[rule.sourceId] || '') : '',
        targetLabel: `Window ${state.labels[rule.targetWindowId] ?? '?'}`,
        sourceNumber: (rule.scope === 'tab' ? state.labels[sourceWindowId] : state.labels[rule.sourceId]) ?? null,
        targetNumber: state.labels[rule.targetWindowId] ?? null,
        targetAlias: state.aliases[rule.targetWindowId] || '',
        problem
      });
    }
    return {
      ok: true,
      paused: state.paused,
      rules,
      windows: windows.map((w) => describeWindow(w, state, null)),
      origins: httpOrigins(all.origins),
      broad: hasBroadAccess(all.origins),
      prefs: await readPreferences(chrome.storage.local),
      sites: await safe(sites.read(), emptySiteLists()),
      listWindowId: windows.some((w) => w.id === state.listWindowId) ? state.listWindowId : null,
      quickClick: await readQuickClick(chrome.storage.local),
      contextMenu: await menuEnabled(),
      menuSwitch: MENU_SWITCH,
      language: await languageInfo()
    };
  }

  // ------------------------------------------------ site lists (FR-13)

  // The popup's per-site buttons work on lists of page hosts, not on `links`.
  const TAB_LISTS = Object.freeze(['allow', 'block', 'auto']);

  async function applySiteChange(fn) {
    const lists = await sites.mutate(fn);
    await injectRelevantTabs();
    await syncAll();
    return { ok: true, sites: lists };
  }

  async function setSiteMode(msg) {
    if (!SITE_MODES.includes(msg.mode)) return { ok: false, error: 'invalid-list' };
    return applySiteChange((lists) => { lists.mode = msg.mode; });
  }

  function addEntry(lists, list, host) {
    if (lists[list].includes(host)) return null;
    if (lists[list].length >= MAX_SITE_ENTRIES) return 'too-many-sites';
    lists[list].push(host);
    return null;
  }

  async function addSite(msg) {
    if (!SITE_LISTS.includes(msg.list)) return { ok: false, error: 'invalid-list' };
    const host = normalizeListEntry(msg.list, msg.entry);
    if (!host) return { ok: false, error: 'invalid-site' };
    const current = await sites.read();
    if (!current[msg.list].includes(host) && current[msg.list].length >= MAX_SITE_ENTRIES) {
      return { ok: false, error: 'too-many-sites' };
    }
    return applySiteChange((lists) => { addEntry(lists, msg.list, host); });
  }

  async function removeSite(msg) {
    if (!SITE_LISTS.includes(msg.list)) return { ok: false, error: 'invalid-list' };
    const host = normalizeListEntry(msg.list, msg.entry);
    if (!host) return { ok: false, error: 'invalid-site' };
    return applySiteChange((lists) => { lists[msg.list] = lists[msg.list].filter((e) => e !== host); });
  }

  /**
   * Popup shortcut: add the current tab's host to a list, or remove every
   * entry of that list that matches it. The host comes from the browser's
   * tab object, never from the message.
   */
  async function setSiteForTab(msg) {
    if (!TAB_LISTS.includes(msg.list) || !isId(msg.tabId)) return { ok: false, error: 'invalid-list' };
    const tab = await safe(chrome.tabs.get(msg.tabId));
    if (!tab || tab.incognito) return { ok: false, error: 'invalid-tab' };
    const host = pageHost(tab.url);
    if (!host) return { ok: false, error: 'unsupported-page' };
    if (msg.include === true) {
      const current = await sites.read();
      if (!matchingEntries(current[msg.list], tab.url).length && current[msg.list].length >= MAX_SITE_ENTRIES) {
        return { ok: false, error: 'too-many-sites' };
      }
      return applySiteChange((lists) => {
        if (!matchingEntries(lists[msg.list], tab.url).length) addEntry(lists, msg.list, host);
      });
    }
    return applySiteChange((lists) => {
      const matched = new Set(matchingEntries(lists[msg.list], tab.url));
      lists[msg.list] = lists[msg.list].filter((e) => !matched.has(e));
    });
  }

  /** "The other window" for the lists: a window, or null for automatic. */
  async function setListWindow(msg) {
    if (msg.windowId !== null) {
      if (!isId(msg.windowId)) return { ok: false, error: 'invalid-window' };
      const win = await safe(chrome.windows.get(msg.windowId));
      if (!win || win.type !== 'normal' || win.incognito) return { ok: false, error: 'invalid-window' };
    }
    await store.mutate((state) => { state.listWindowId = msg.windowId; });
    await syncAll();
    return { ok: true, listWindowId: msg.windowId };
  }

  async function setQuickClick(msg) {
    if (typeof msg.enabled !== 'boolean') return { ok: false, error: 'invalid-message' };
    await writeQuickClick(chrome.storage.local, msg.enabled);
    await syncAll();
    return { ok: true, quickClick: msg.enabled };
  }

  async function setPreferences(msg) {
    const prefs = await writePreferences(chrome.storage.local, msg.prefs);
    return { ok: true, prefs };
  }

  async function getIconColor() {
    return {
      ok: true,
      iconColor: await readIconColor(chrome.storage.local),
      iconStyle: await readIconStyle(chrome.storage.local)
    };
  }

  async function setIconColor(msg) {
    if (!ICON_COLORS.includes(msg.iconColor)) return { ok: false, error: 'invalid-icon-color' };
    await writeIconColor(chrome.storage.local, msg.iconColor);
    return { ok: true, ...(await applyIconColor()) };
  }

  async function setIconStyle(msg) {
    if (!ICON_STYLES.includes(msg.iconStyle)) return { ok: false, error: 'invalid-icon-style' };
    await writeIconStyle(chrome.storage.local, msg.iconStyle);
    return { ok: true, ...(await applyIconColor()) };
  }

  async function getLanguage() {
    return { ok: true, ...(await languageInfo()) };
  }

  /** Switch the UI language; badge tooltips, menus and page notices follow. */
  async function setLanguage(msg) {
    if (!LANGUAGE_PREFS.includes(msg.language)) return { ok: false, error: 'invalid-language' };
    await writeLanguagePref(chrome.storage.local, sanitizeLanguagePref(msg.language));
    localeCache = null;
    await ensureMenus();
    await syncAll();
    return { ok: true, ...(await languageInfo()) };
  }

  const PRIVILEGED = {
    getPopupState, setRoute, setRuleEnabled, clearRoute, clearAll, setPaused,
    createDestinationWindow, setAlias, getOptionsState, setPreferences,
    setSiteMode, addSite, removeSite, setSiteForTab, getLanguage, setLanguage,
    getIconColor, setIconColor, setIconStyle, setMenuEnabled, setListWindow, setQuickClick
  };

  // ------------------------------------------------------------ messages

  async function handleContentMessage(message, sender) {
    if (message.type === 'route') return router.route(message, sender);
    if (message.type === 'hello') {
      if (!sender.tab || !Number.isInteger(sender.frameId) || sender.frameId < 0 ||
          sender.documentLifecycle === 'prerender' || !globalThis.LinkRelayEligibility.isHttpUrl(sender.url)) {
        return { active: false, seq: 0 };
      }
      const tab = await safe(chrome.tabs.get(sender.tab.id));
      if (!tab) return { active: false, seq: 0 };
      const state = await store.read();
      const getWindowFor = makeWindowCache();
      const evaluation = await evaluateTab(tab, state, getWindowFor);
      // The top frame's script is live; reflect that on the badge. Subframes
      // (ads, embeds) say hello too, but the badge follows the top frame.
      if (sender.frameId === 0) {
        const text = showsBadge(evaluation) ? (evaluation.active ? 'ON' : '!') : '';
        await setBadge(tab.id, text, evaluation.code);
      }
      return {
        active: evaluation.active, seq: state.seq, code: evaluation.code,
        ...(await listSnapshot(evaluation, getWindowFor)),
        notices: noticeStrings((await translator()).locale)
      };
    }
    return { ok: false, error: 'unknown-message' };
  }

  /** Single entry point for runtime.onMessage. Never trusts payload IDs for content senders. */
  async function handleMessage(message, sender) {
    await ready();
    if (!message || typeof message !== 'object' || typeof message.type !== 'string') {
      return { ok: false, error: 'invalid-message' };
    }
    if (!sender || sender.id !== chrome.runtime.id) return { ok: false, error: 'invalid-sender' };
    if (!isExtensionPage(sender)) {
      if (sender.tab) return handleContentMessage(message, sender);
      return { ok: false, error: 'invalid-sender' };
    }
    const handler = Object.hasOwn(PRIVILEGED, message.type) ? PRIVILEGED[message.type] : null;
    if (!handler) return { ok: false, error: 'unknown-message' };
    try {
      return await handler(message);
    } catch (error) {
      return { ok: false, error: 'internal-error', detail: String(error && error.message ? error.message : error) };
    }
  }

  return {
    ready,
    store,
    router,
    handleMessage,
    onFreshSession,
    onTabRemoved,
    onWindowRemoved,
    onTabMoved,
    onTabUpdated,
    onTabActivated: async (tabId) => { await ready(); await syncTabById(tabId); },
    onTabCreated: async (tabId) => { await ready(); await syncTabById(tabId); },
    onWindowFocused: async (windowId) => {
      await ready();
      if (!isId(windowId)) return; // WINDOW_ID_NONE (-1) when focus leaves the browser
      const [active] = await safe(chrome.tabs.query({ active: true, windowId }), []);
      if (active) await syncTabById(active.id);
    },
    onPermissionsChanged,
    onMenuClicked,
    ensureMenus,
    togglePause,
    syncAll
  };
}
