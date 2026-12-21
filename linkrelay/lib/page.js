/*
 * Helpers shared by the extension pages (popup, settings, welcome). DOM is
 * built with createElement/textContent only; no HTML strings are parsed.
 */

import { createTranslator, LANGUAGES, languageName, matchLocale } from './i18n.js';
import { tileIconPath, toolbarMarkPath } from './appearance.js';

export const $ = (id) => document.getElementById(id);

/** True in the Firefox build (its extension pages are served from moz-extension:). */
export const IS_FIREFOX = globalThis.location?.protocol === 'moz-extension:';
/** macOS: key names follow the Mac keyboard (⌥ Option instead of Alt). */
export const IS_MAC = /mac/i.test(globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || '');

export async function send(type, payload = {}) {
  try {
    const response = await chrome.runtime.sendMessage({ type, ...payload });
    return response || { ok: false, error: 'no-response' };
  } catch {
    return { ok: false, error: 'no-response' };
  }
}

/** el('button', { text, class, attrs, on: { click } }, ...children) */
export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  if (options.text !== undefined) node.textContent = options.text;
  if (options.class) node.className = options.class;
  for (const [k, v] of Object.entries(options.attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const [type, fn] of Object.entries(options.on || {})) node.addEventListener(type, fn);
  for (const child of children) if (child !== null && child !== undefined && child !== false) node.append(child);
  return node;
}

/** Ask the worker for the language setting; fall back to the browser language. */
export async function loadLanguage() {
  const res = await send('getLanguage');
  if (res.ok) return { pref: res.pref, locale: res.locale, browser: res.browser };
  const locale = matchLocale(globalThis.navigator && navigator.language);
  return { pref: 'auto', locale, browser: locale };
}

/** Fill [data-i18n], [data-i18n-aria-label], [data-i18n-title] and the document language. */
export function translateDocument(t, root = document) {
  for (const node of root.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
  for (const node of root.querySelectorAll('[data-i18n-aria-label]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
  }
  for (const node of root.querySelectorAll('[data-i18n-title]')) node.title = t(node.dataset.i18nTitle);
  const titleKey = document.documentElement.dataset.titleKey;
  if (titleKey) document.title = t(titleKey);
  document.documentElement.lang = t.locale;
}

/**
 * Who makes LinkRelay. Its site is the extension's only outside address, and
 * it's only ever a link the user can click; nothing loads it.
 *
 * The Eureky Labs name and logo (icons/maker/) are trademarks of Eureky Labs.
 * The MIT License covers copyright only and grants no right to use them; see
 * TRADEMARKS.md in the source repository. Remove them from versions you modify.
 */
export const MAKER = Object.freeze({ name: 'Eureky Labs', url: 'https://eurekylabs.com/' });

/** The maker's horizontal logo: ink on light pages, reversed on dark ones. */
const MAKER_LOGO = Object.freeze({ light: 'icons/maker/eureky-labs-color.svg', dark: 'icons/maker/eureky-labs-reverse.svg' });

/**
 * The localized "by Eureky Labs" with the maker's logo in place of its name,
 * as one link that opens the maker's site in a new tab. The words around the
 * name come from common.madeBy, so each language keeps its own word order.
 */
function makerLink(t) {
  const slot = '\u0000';
  const [before = '', after = ''] = t('common.madeBy', { maker: slot }).split(slot).map((s) => s.trim());
  const logo = el('picture', {},
    el('source', { attrs: { media: '(prefers-color-scheme: dark)', srcset: MAKER_LOGO.dark } }),
    el('img', { class: 'maker__logo', attrs: { src: MAKER_LOGO.light, alt: MAKER.name, width: 103, height: 18 } }));
  return el('a', { class: 'maker', attrs: { href: MAKER.url, target: '_blank', rel: 'noopener noreferrer' } },
    before ? el('span', { text: before }) : null, logo, after ? el('span', { text: after }) : null);
}

/** "Version 1.2.3 · by [logo]" into `node`: the page's last line. */
export function fillVersionLine(node, t) {
  node.replaceChildren(
    t('common.version', { version: chrome.runtime.getManifest().version }),
    el('span', { class: 'maker__sep', text: '·', attrs: { 'aria-hidden': 'true' } }),
    makerLink(t)
  );
}

let flagSupport;

/**
 * Whether this system draws flag emoji as flags. A flag is one glyph about as
 * wide as a single regional-indicator letter; without flag support (Chrome on
 * Windows, or no emoji font) the two letters are drawn side by side.
 */
export function canDrawFlags() {
  if (flagSupport !== undefined) return flagSupport;
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '32px sans-serif';
    const pair = ctx.measureText('\u{1F1FA}\u{1F1F8}').width;
    const one = ctx.measureText('\u{1F1FA}').width;
    flagSupport = one > 0 && pair < one * 1.5;
  } catch {
    flagSupport = false;
  }
  return flagSupport;
}

/**
 * A <select> of "Browser language (…)" plus every language in its own name,
 * each after its flag (and the automatic choice after a globe) where the
 * system can draw flags. Elsewhere the names stand alone.
 */
export function fillLanguageSelect(select, language, t) {
  const flags = canDrawFlags();
  const auto = t('lang.auto', { language: languageName(language.browser) });
  select.replaceChildren(
    el('option', { text: flags ? `\u{1F310} ${auto}` : auto, attrs: { value: 'auto' } }),
    ...LANGUAGES.map((l) => el('option', { text: flags ? `${l.flag} ${l.name}` : l.name, attrs: { value: l.code, lang: l.code } }))
  );
  select.value = language.pref;
}

/**
 * Wire a language <select>: saves through the worker, then calls
 * `onChange(t, language)` so the page can re-render in place.
 */
export function bindLanguageSelect(select, onChange) {
  select.addEventListener('change', async () => {
    const res = await send('setLanguage', { language: select.value });
    if (!res.ok) return;
    const language = { pref: res.pref, locale: res.locale, browser: res.browser };
    onChange(createTranslator(language.locale), language);
  });
}

/** "Window 2" or "Window 2 “Research”" in the current language. */
export function windowName(t, number, alias) {
  const label = Number.isInteger(number) ? t('window.label', { n: number }) : t('window.unknown');
  return alias ? t('window.withAlias', { label, alias }) : label;
}

/** "https://example.com/*" -> "example.com" */
export function hostFromPattern(pattern) {
  const m = /^[a-z]+:\/\/([^/]+)\//i.exec(pattern || '');
  return m ? m[1] : '';
}

/** Point img[data-brand] at the tiled mark and img[data-toolbar-icon] at the toolbar mark, in the chosen color and style. */
export function applyIconColor(color, style) {
  for (const img of document.querySelectorAll('img[data-brand]')) img.src = tileIconPath(color);
  for (const img of document.querySelectorAll('img[data-toolbar-icon]')) img.src = toolbarMarkPath(color, style);
}

/** Resolves to { iconColor, iconStyle } and applies it to the page's marks. */
export async function loadIconColor() {
  const res = await send('getIconColor');
  const appearance = res.ok ? { iconColor: res.iconColor, iconStyle: res.iconStyle } : { iconColor: 'blue', iconStyle: 'tile' };
  applyIconColor(appearance.iconColor, appearance.iconStyle);
  return appearance;
}

/** Show the page once its words are in place (avoids a flash of English). */
export function reveal() {
  document.documentElement.classList.remove('is-booting');
}
