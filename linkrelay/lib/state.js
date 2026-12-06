/*
 * Route state: schema, validation, rule selection, and a serialized store.
 *
 * Active routes live in chrome.storage.session (in memory, trusted extension
 * contexts only, cleared when the browser session ends). Only non-sensitive
 * preferences live in chrome.storage.local. storage.sync is never used.
 */

export const SCHEMA_VERSION = 1;
export const SESSION_KEY = 'routerState';
export const PREFS_KEY = 'preferences';

export const SCOPES = Object.freeze(['tab', 'window']);
export const MODES = Object.freeze(['new-tab', 'reuse-tab']);
export const MAX_ALIAS_LENGTH = 40;
const MAX_RULES = 500;

export const DEFAULT_PREFERENCES = Object.freeze({
  mode: 'new-tab',
  activateTargetTab: true,
  focusTargetWindow: false
});

export function emptyState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    paused: false,
    seq: 0,
    rules: {},
    labels: {},
    nextLabel: 1,
    aliases: {},
    // The last window made with the panel's "New window"; the panel offers it first.
    newWindowId: null,
    // "The other window" for the always-open lists and quick clicks, when no
    // route decides: picked in Settings, or chosen/created on first use.
    listWindowId: null
  };
}

export function ruleKey(scope, sourceId) {
  return `${scope}:${sourceId}`;
}

const isId = (v) => Number.isInteger(v) && v >= 0;
const isRuleId = (v) => typeof v === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(v);

/** Validate and normalize a single stored rule; returns null when invalid. */
export function sanitizeRule(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!isRuleId(raw.id)) return null;
  if (!SCOPES.includes(raw.scope)) return null;
  if (!isId(raw.sourceId) || !isId(raw.targetWindowId)) return null;
  if (!MODES.includes(raw.mode)) return null;
  return {
    id: raw.id,
    scope: raw.scope,
    sourceId: raw.sourceId,
    targetWindowId: raw.targetWindowId,
    enabled: raw.enabled === true,
    mode: raw.mode,
    activateTargetTab: raw.activateTargetTab !== false,
    focusTargetWindow: raw.focusTargetWindow === true,
    dedicatedTabId: isId(raw.dedicatedTabId) ? raw.dedicatedTabId : null,
    targetClosed: raw.targetClosed === true,
    // A disabled tab rule created only to opt one tab out of a window rule.
    exception: raw.scope === 'tab' && raw.exception === true
  };
}

export function sanitizeAlias(value) {
  if (typeof value !== 'string') return '';
  // Strip control characters; aliases are rendered with textContent only.
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_ALIAS_LENGTH);
}

/** Validate a whole stored state object, dropping anything malformed. */
export function sanitizeState(raw) {
  const state = emptyState();
  if (!raw || typeof raw !== 'object' || raw.schemaVersion !== SCHEMA_VERSION) return state;
  state.paused = raw.paused === true;
  state.seq = isId(raw.seq) ? raw.seq : 0;
  if (raw.rules && typeof raw.rules === 'object') {
    for (const value of Object.values(raw.rules).slice(0, MAX_RULES)) {
      const rule = sanitizeRule(value);
      if (rule) state.rules[ruleKey(rule.scope, rule.sourceId)] = rule;
    }
  }
  if (raw.labels && typeof raw.labels === 'object') {
    for (const [k, v] of Object.entries(raw.labels)) {
      if (/^\d+$/.test(k) && isId(v)) state.labels[k] = v;
    }
  }
  state.nextLabel = Number.isInteger(raw.nextLabel) && raw.nextLabel > 0 ? raw.nextLabel : 1;
  state.newWindowId = isId(raw.newWindowId) ? raw.newWindowId : null;
  state.listWindowId = isId(raw.listWindowId) ? raw.listWindowId : null;
  if (raw.aliases && typeof raw.aliases === 'object') {
    for (const [k, v] of Object.entries(raw.aliases)) {
      const alias = sanitizeAlias(v);
      if (/^\d+$/.test(k) && alias) state.aliases[k] = alias;
    }
  }
  return state;
}

export function sanitizePreferences(raw) {
  const prefs = { ...DEFAULT_PREFERENCES };
  if (!raw || typeof raw !== 'object') return prefs;
  if (MODES.includes(raw.mode)) prefs.mode = raw.mode;
  if (typeof raw.activateTargetTab === 'boolean') prefs.activateTargetTab = raw.activateTargetTab;
  if (typeof raw.focusTargetWindow === 'boolean') prefs.focusTargetWindow = raw.focusTargetWindow;
  return prefs;
}

/**
 * Determine which rule governs a tab.
 *
 * Precedence: global pause > tab rule (enabled or explicitly disabled) >
 * window rule. Returns `{ rule, source, reason }` where `rule` is the
 * effective enabled rule or null, and `source` is the rule that decided the
 * outcome (useful for UI), and `reason` explains a null result.
 */
export function selectRule(state, tabId, windowId) {
  const tabRule = state.rules[ruleKey('tab', tabId)] || null;
  const windowRule = state.rules[ruleKey('window', windowId)] || null;
  const deciding = tabRule || windowRule;
  if (!deciding) return { rule: null, source: null, reason: 'no-route' };
  if (state.paused) return { rule: null, source: deciding, reason: 'paused' };
  if (!deciding.enabled) {
    return { rule: null, source: deciding, reason: tabRule && windowRule ? 'tab-exception' : 'disabled' };
  }
  return { rule: deciding, source: deciding, reason: null };
}

/**
 * Static validity of an effective rule relative to the source window.
 * Target existence is checked separately against the live browser.
 */
export function ruleProblem(rule, sourceWindowId) {
  if (!rule) return 'no-route';
  if (rule.targetClosed) return 'target-closed';
  if (rule.targetWindowId === sourceWindowId) return 'same-window';
  return null;
}

/**
 * Serialized read/modify/write store over a chrome.storage area. All writes
 * go through one promise chain so concurrent events cannot lose updates
 * while the worker is alive; nothing is cached across suspension.
 */
export function createStore(area) {
  let chain = Promise.resolve();

  async function read() {
    const data = await area.get(SESSION_KEY);
    return sanitizeState(data[SESSION_KEY]);
  }

  function mutate(fn) {
    const run = chain.then(async () => {
      const state = await read();
      const result = await fn(state);
      if (result && result.skipWrite) return result.value;
      state.seq += 1;
      await area.set({ [SESSION_KEY]: state });
      return result === undefined ? state : result;
    });
    // Keep the chain alive after failures.
    chain = run.catch(() => {});
    return run;
  }

  async function reset() {
    return mutate((state) => {
      const fresh = emptyState();
      fresh.seq = state.seq;
      Object.assign(state, fresh);
    });
  }

  return { read, mutate, reset };
}

export async function readPreferences(localArea) {
  const data = await localArea.get(PREFS_KEY);
  return sanitizePreferences(data[PREFS_KEY]);
}

const QUICK_CLICK_KEY = 'quickClick';

/** Alt+Shift+click opens a link in the other window; on unless turned off. */
export async function readQuickClick(localArea) {
  try {
    return (await localArea.get(QUICK_CLICK_KEY))[QUICK_CLICK_KEY] !== false;
  } catch {
    return true;
  }
}

export async function writeQuickClick(localArea, enabled) {
  await localArea.set({ [QUICK_CLICK_KEY]: enabled === true });
}

export async function writePreferences(localArea, prefs) {
  const clean = sanitizePreferences(prefs);
  await localArea.set({ [PREFS_KEY]: clean });
  return clean;
}
