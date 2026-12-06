/*
 * Minimal in-memory model of the chrome.* APIs used by the service worker.
 * It mimics the important permission semantics: without the `tabs`
 * permission, `tab.url` is only present for tabs the extension has access to.
 *
 * createFakeChrome({ firefox: true }) models the Firefox differences that
 * matter here: no storage.session.setAccessLevel, the menu permission and API
 * are `menus` and the permission is required (held from install, as the
 * manifest says), and windows.create ignores `focused: false` (the new window
 * takes focus).
 */

const clone = (v) => (v === undefined ? v : structuredClone(v));

function storageArea() {
  let data = {};
  return {
    async get(key) {
      if (key === undefined || key === null) return clone(data);
      const keys = Array.isArray(key) ? key : [key];
      const out = {};
      for (const k of keys) if (Object.hasOwn(data, k)) out[k] = clone(data[k]);
      return out;
    },
    async set(obj) { data = { ...data, ...clone(obj) }; },
    async clear() { data = {}; },
    async setAccessLevel() {},
    _dump: () => clone(data)
  };
}

function originMatches(pattern, url) {
  if (pattern === '<all_urls>' || pattern === '*://*/*') return /^https?:/.test(url);
  const u = new URL(url);
  const m = /^(\*|https?):\/\/([^/]+)\/\*$/.exec(pattern);
  if (!m) return false;
  const [, scheme, host] = m;
  if (scheme !== '*' && `${scheme}:` !== u.protocol) return false;
  if (host === '*') return true;
  if (host.startsWith('*.')) return u.hostname === host.slice(2) || u.hostname.endsWith(host.slice(1));
  return u.hostname === host;
}

export function createFakeChrome({ firefox = false } = {}) {
  let nextWindowId = 1;
  let nextTabId = 100;
  const windows = new Map();
  const tabs = new Map();
  const log = { created: [], createdWindows: [], updated: [], focused: [], injected: [], injectTargets: [], messages: [] };
  const badges = new Map();
  const titles = new Map();
  const icons = new Map();
  const ui = { language: 'en-US' };
  const failures = { focus: false, create: null, update: null };

  const permissions = { origins: [], apis: firefox ? ['menus'] : [] };
  const menus = new Map();
  const menusApi = {
    create(props, callback) {
      if (menus.has(props.id)) throw new Error(`Cannot create item with duplicate id ${props.id}`);
      menus.set(props.id, clone(props));
      if (callback) callback();
      return props.id;
    },
    async removeAll() { menus.clear(); },
    onClicked: { addListener() {} }
  };
  let registered = [];

  function hasAccess(tab) {
    if (!/^https?:/.test(tab.realUrl || '')) return false; // restricted pages: never
    if (tab.activeTabGrant) return true;
    return permissions.origins.some((p) => originMatches(p, tab.realUrl));
  }

  function publicTab(tab) {
    const out = { id: tab.id, windowId: tab.windowId, active: tab.active, incognito: tab.incognito, index: 0 };
    if (hasAccess(tab)) out.url = tab.realUrl;
    return out;
  }

  function publicWindow(w, populate) {
    const out = { id: w.id, type: w.type, incognito: w.incognito, focused: w.focused };
    if (populate) out.tabs = [...tabs.values()].filter((t) => t.windowId === w.id).map(publicTab);
    return out;
  }

  const chrome = {
    runtime: {
      id: 'test-extension-id',
      getURL: (p) => `chrome-extension://test-extension-id/${p}`,
      getManifest: () => (firefox
        ? { permissions: ['activeTab', 'scripting', 'storage', 'menus'] }
        : { permissions: ['activeTab', 'scripting', 'storage'], optional_permissions: ['contextMenus'] })
    },
    storage: { session: storageArea(), local: storageArea() },
    windows: {
      async get(id) {
        const w = windows.get(id);
        if (!w) throw new Error(`No window with id: ${id}.`);
        return publicWindow(w, false);
      },
      async getAll({ populate, windowTypes } = {}) {
        return [...windows.values()]
          .filter((w) => !windowTypes || windowTypes.includes(w.type))
          .map((w) => publicWindow(w, populate));
      },
      async getLastFocused() {
        const w = [...windows.values()].find((x) => x.focused) || [...windows.values()][0];
        return publicWindow(w, false);
      },
      async create(props = {}) {
        const focus = firefox || props.focused !== false;
        if (focus) for (const other of windows.values()) other.focused = false;
        const w = addWindow({ type: props.type || 'normal', focused: focus });
        addTab(w.id, props.url || 'chrome://newtab/', { active: true });
        log.createdWindows.push({ id: w.id, url: props.url ?? null, focused: props.focused });
        return publicWindow(w, true);
      },
      async update(id, props) {
        if (!windows.has(id)) throw new Error(`No window with id: ${id}.`);
        if (props.focused && failures.focus) throw new Error('Focus failed');
        if (props.focused) {
          log.focused.push(id);
          for (const w of windows.values()) w.focused = w.id === id;
        }
        return publicWindow(windows.get(id), false);
      }
    },
    tabs: {
      async get(id) {
        const t = tabs.get(id);
        if (!t) throw new Error(`No tab with id: ${id}.`);
        return publicTab(t);
      },
      async query(filter = {}) {
        return [...tabs.values()]
          .filter((t) => (filter.active === undefined || t.active === filter.active) &&
            (filter.windowId === undefined || t.windowId === filter.windowId))
          .map(publicTab);
      },
      async create({ windowId, url, active }) {
        if (failures.create) throw failures.create;
        if (!windows.has(windowId)) throw new Error(`No window with id: ${windowId}.`);
        const t = addTab(windowId, url, { active });
        log.created.push({ id: t.id, windowId, url, active });
        return publicTab(t);
      },
      async update(id, props) {
        if (failures.update) throw failures.update;
        const t = tabs.get(id);
        if (!t) throw new Error(`No tab with id: ${id}.`);
        if (props.url) t.realUrl = props.url;
        if (props.active !== undefined) t.active = props.active;
        log.updated.push({ id, ...props });
        return publicTab(t);
      },
      async sendMessage(tabId, message, options) {
        const t = tabs.get(tabId);
        log.messages.push({ tabId, message, options });
        if (!t || typeof t.listener !== 'function') {
          throw new Error('Could not establish connection. Receiving end does not exist.');
        }
        return t.listener(message);
      }
    },
    permissions: {
      async getAll() { return { origins: [...permissions.origins], permissions: ['activeTab', 'scripting', 'storage', ...permissions.apis] }; },
      async contains({ origins = [], permissions: apis = [] }) {
        return apis.every((a) => permissions.apis.includes(a)) && origins.every((o) => permissions.origins.includes(o) ||
          permissions.origins.some((p) => originMatches(p, o.replace(/\*$/, ''))));
      },
      async request({ origins = [], permissions: apis = [] }) { permissions.origins.push(...origins); permissions.apis.push(...apis); return true; },
      async remove({ origins = [], permissions: apis = [] }) {
        permissions.origins = permissions.origins.filter((o) => !origins.includes(o));
        permissions.apis = permissions.apis.filter((a) => !apis.includes(a));
        return true;
      }
    },
    scripting: {
      async executeScript({ target }) {
        const t = tabs.get(target.tabId);
        if (!t || !hasAccess(t)) throw new Error('Cannot access contents of the page.');
        log.injected.push(target.tabId);
        log.injectTargets.push({ ...target });
        if (!t.listener) t.listener = defaultContentListener(t);
        return [{ result: undefined }];
      },
      async getRegisteredContentScripts({ ids } = {}) {
        return clone(registered.filter((s) => !ids || ids.includes(s.id)));
      },
      async registerContentScripts(scripts) {
        for (const s of scripts) {
          if (registered.some((r) => r.id === s.id)) throw new Error(`Duplicate script ID '${s.id}'`);
        }
        registered.push(...clone(scripts));
      },
      async unregisterContentScripts({ ids } = {}) {
        registered = registered.filter((s) => ids && !ids.includes(s.id));
      }
    },
    get contextMenus() { return !firefox && permissions.apis.includes('contextMenus') ? menusApi : undefined; },
    get menus() { return firefox && permissions.apis.includes('menus') ? menusApi : undefined; },
    action: {
      async setBadgeText({ tabId, text }) { badges.set(tabId ?? 'global', text); },
      async setBadgeBackgroundColor() {},
      async setTitle({ tabId, title }) { titles.set(tabId ?? 'global', title); },
      async setIcon({ tabId, path }) { icons.set(tabId ?? 'global', path); }
    },
    i18n: { getUILanguage: () => ui.language }
  };

  /** Simulated content script: acknowledges state pushes. */
  function defaultContentListener(tab) {
    return (message) => {
      if (message.type === 'state') {
        tab.contentActive = message.active;
        return { ready: true };
      }
      return { ready: true };
    };
  }

  function addWindow({ type = 'normal', incognito = false, focused = false } = {}) {
    const w = { id: nextWindowId++, type, incognito, focused };
    windows.set(w.id, w);
    return w;
  }

  function addTab(windowId, url, { active = false, incognito = false, activeTabGrant = false } = {}) {
    const t = { id: nextTabId++, windowId, realUrl: url, active, incognito, activeTabGrant };
    tabs.set(t.id, t);
    return t;
  }

  function removeTab(id) { tabs.delete(id); }
  function removeWindow(id) {
    windows.delete(id);
    for (const [tid, t] of tabs) if (t.windowId === id) tabs.delete(tid);
  }
  function moveTab(id, windowId) { tabs.get(id).windowId = windowId; }

  /** Sender object as Chrome would construct it for a content script message. */
  function senderFor(tabId, { frameId = 0, url } = {}) {
    const t = tabs.get(tabId);
    const frameUrl = url ?? t.realUrl;
    return { id: chrome.runtime.id, tab: publicTab(t), frameId, url: frameUrl, origin: new URL(frameUrl).origin };
  }

  const extensionSender = { id: chrome.runtime.id, url: 'chrome-extension://test-extension-id/popup.html' };

  if (firefox) delete chrome.storage.session.setAccessLevel;

  return {
    chrome,
    windows, tabs, log, badges, titles, icons, ui, failures, permissions, menus,
    get registered() { return registered; },
    addWindow, addTab, removeTab, removeWindow, moveTab, senderFor, extensionSender,
    attachContent(tabId) { const t = tabs.get(tabId); t.listener = defaultContentListener(t); }
  };
}
