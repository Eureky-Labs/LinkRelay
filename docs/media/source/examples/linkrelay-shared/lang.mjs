// Which language a scene renders in. Plain JS so the extension's node tests
// can import it. The codes and their order are LOCALES in linkrelay/lib/i18n.js.

export const LANGS = Object.freeze(['en', 'id', 'de', 'es', 'fr', 'it', 'pt-BR', 'ru', 'ja', 'ko', 'zh-CN', 'zh-TW']);

/** The scene's language from a query string (`?lang=ja`); English when missing or unknown. */
export function sceneLang(search) {
  const lang = new URLSearchParams(search || '').get('lang');
  return LANGS.includes(lang) ? lang : 'en';
}

/** The folder name for a language, as in linkrelay/_locales (pt-BR → pt_BR). */
export function dirName(code) {
  return code.replace('-', '_');
}
