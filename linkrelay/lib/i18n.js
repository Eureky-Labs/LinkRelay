/*
 * Runtime translation for every extension context (worker, popup, settings,
 * welcome page). chrome.i18n always follows the browser UI language and
 * cannot be switched at runtime, so the in-extension language setting uses
 * these dictionaries instead; _locales/ only localizes the manifest (store
 * listing, extension name, command descriptions).
 */

import en from './locales/en.js';
import zhTW from './locales/zh-TW.js';
import zhCN from './locales/zh-CN.js';
import ja from './locales/ja.js';

export const LANGUAGE_KEY = 'uiLanguage';

/** Offered languages, each named in its own language. */
export const LANGUAGES = Object.freeze([
  Object.freeze({ code: 'en', name: 'English' }),
  Object.freeze({ code: 'zh-TW', name: '繁體中文' }),
  Object.freeze({ code: 'zh-CN', name: '简体中文' }),
  Object.freeze({ code: 'ja', name: '日本語' })
]);

const DICTIONARIES = Object.freeze({ en, 'zh-TW': zhTW, 'zh-CN': zhCN, ja });
export const LOCALES = Object.freeze(Object.keys(DICTIONARIES));
export const LANGUAGE_PREFS = Object.freeze(['auto', ...LOCALES]);

/** Map a BCP 47 tag (navigator.language, chrome.i18n.getUILanguage()) to a supported locale. */
export function matchLocale(tag) {
  const t = String(tag || '').toLowerCase().replace(/_/g, '-');
  if (t === 'zh' || t.startsWith('zh-')) {
    // Traditional for Taiwan, Hong Kong, Macau and explicit Hant; Simplified otherwise.
    return /^zh-(tw|hk|mo)\b|^zh-hant\b/.test(t) ? 'zh-TW' : 'zh-CN';
  }
  if (t === 'ja' || t.startsWith('ja-')) return 'ja';
  return 'en';
}

export function sanitizeLanguagePref(value) {
  return LANGUAGE_PREFS.includes(value) ? value : 'auto';
}

export function resolveLocale(pref, uiLanguage) {
  return LOCALES.includes(pref) ? pref : matchLocale(uiLanguage);
}

export function languageName(code) {
  const entry = LANGUAGES.find((l) => l.code === code);
  return entry ? entry.name : code;
}

/**
 * Translator for one locale. `t(key, params)` fills `{name}` tokens;
 * `t.count(key, n, params)` picks `key.one` / `key.other`. Unknown keys fall
 * back to English, then to the key itself (visible in tests, never blank).
 */
export function createTranslator(locale) {
  const dict = DICTIONARIES[locale] || en;
  function lookup(key) {
    if (Object.hasOwn(dict, key)) return dict[key];
    if (Object.hasOwn(en, key)) return en[key];
    return key;
  }
  function t(key, params) {
    const text = lookup(key);
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name) => (Object.hasOwn(params, name) ? String(params[name]) : match));
  }
  t.count = (key, n, params = {}) => t(`${key}.${n === 1 ? 'one' : 'other'}`, { n, ...params });
  t.locale = DICTIONARIES[locale] ? locale : 'en';
  return t;
}

export async function readLanguagePref(localArea) {
  try {
    const data = await localArea.get(LANGUAGE_KEY);
    return sanitizeLanguagePref(data[LANGUAGE_KEY]);
  } catch {
    return 'auto';
  }
}

export async function writeLanguagePref(localArea, value) {
  const clean = sanitizeLanguagePref(value);
  await localArea.set({ [LANGUAGE_KEY]: clean });
  return clean;
}

/** The in-page notice strings, per locale, for the content script's snapshot. */
export function noticeStrings(locale) {
  const t = createTranslator(locale);
  const keys = ['targetClosed', 'uncertain', 'failed', 'menuLocalNetwork', 'menuFailed', 'unavailable', 'dismiss'];
  return Object.fromEntries(keys.map((k) => [k, t(`notice.${k}`)]));
}
