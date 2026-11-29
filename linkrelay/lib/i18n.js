/*
 * Runtime translation for every extension context (worker, popup, settings,
 * welcome page). chrome.i18n always follows the browser UI language and
 * cannot be switched at runtime, so the in-extension language setting uses
 * these dictionaries instead; _locales/ only localizes the manifest (store
 * listing, extension name, command descriptions).
 */

import en from './locales/en.js';
import id from './locales/id.js';
import de from './locales/de.js';
import es from './locales/es.js';
import fr from './locales/fr.js';
import it from './locales/it.js';
import ptBR from './locales/pt-BR.js';
import ru from './locales/ru.js';
import ja from './locales/ja.js';
import ko from './locales/ko.js';
import zhCN from './locales/zh-CN.js';
import zhTW from './locales/zh-TW.js';

export const LANGUAGE_KEY = 'uiLanguage';

/**
 * Offered languages, each named in its own language: English first, then
 * Latin-script names alphabetically, then Cyrillic, then CJK. `flag` is the
 * flag of the locale's usual country, shown beside the name as a visual cue
 * where the system can draw flag emoji (see fillLanguageSelect in page.js).
 */
export const LANGUAGES = Object.freeze([
  Object.freeze({ code: 'en', name: 'English', flag: '🇺🇸' }),
  Object.freeze({ code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' }),
  Object.freeze({ code: 'de', name: 'Deutsch', flag: '🇩🇪' }),
  Object.freeze({ code: 'es', name: 'Español', flag: '🇪🇸' }),
  Object.freeze({ code: 'fr', name: 'Français', flag: '🇫🇷' }),
  Object.freeze({ code: 'it', name: 'Italiano', flag: '🇮🇹' }),
  Object.freeze({ code: 'pt-BR', name: 'Português (Brasil)', flag: '🇧🇷' }),
  Object.freeze({ code: 'ru', name: 'Русский', flag: '🇷🇺' }),
  Object.freeze({ code: 'ja', name: '日本語', flag: '🇯🇵' }),
  Object.freeze({ code: 'ko', name: '한국어', flag: '🇰🇷' }),
  Object.freeze({ code: 'zh-CN', name: '简体中文', flag: '🇨🇳' }),
  Object.freeze({ code: 'zh-TW', name: '繁體中文', flag: '🇹🇼' })
]);

const DICTIONARIES = Object.freeze({
  en, id, de, es, fr, it, 'pt-BR': ptBR, ru, ja, ko, 'zh-CN': zhCN, 'zh-TW': zhTW
});
export const LOCALES = Object.freeze(Object.keys(DICTIONARIES));
export const LANGUAGE_PREFS = Object.freeze(['auto', ...LOCALES]);

/** Primary language subtags that map straight to one locale ("in" is the legacy code for Indonesian). */
const BY_LANGUAGE = Object.freeze({
  id: 'id', in: 'id', de: 'de', es: 'es', fr: 'fr', it: 'it', pt: 'pt-BR', ru: 'ru', ja: 'ja', ko: 'ko'
});

/** Map a BCP 47 tag (navigator.language, chrome.i18n.getUILanguage()) to a supported locale. */
export function matchLocale(tag) {
  const t = String(tag || '').toLowerCase().replace(/_/g, '-');
  if (t === 'zh' || t.startsWith('zh-')) {
    // Traditional for Taiwan, Hong Kong, Macau and explicit Hant; Simplified otherwise.
    return /^zh-(tw|hk|mo)\b|^zh-hant\b/.test(t) ? 'zh-TW' : 'zh-CN';
  }
  // Every Portuguese variant gets Brazilian Portuguese, the only one shipped.
  const primary = t.split('-')[0];
  return Object.hasOwn(BY_LANGUAGE, primary) ? BY_LANGUAGE[primary] : 'en';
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
