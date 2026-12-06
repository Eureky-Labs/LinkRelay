/* Languages: dictionaries, locale matching, the language setting and where it shows. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import en from '../lib/locales/en.js';
import {
  LANGUAGES, LOCALES, LANGUAGE_KEY, matchLocale, resolveLocale, createTranslator, sanitizeLanguagePref
} from '../lib/i18n.js';
import { STATUS_CODES, ERROR_CODES, statusText, errorText } from '../lib/messages.js';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController, MENU_OPEN_LINK, MENU_TOGGLE_PAUSE } from '../lib/controller.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort();

test('every language has its own flag emoji: two regional-indicator letters', () => {
  const RI = 0x1f1e6;
  for (const l of LANGUAGES) {
    const points = [...l.flag].map((c) => c.codePointAt(0));
    assert.equal(points.length, 2, `${l.code}: two code points`);
    for (const p of points) assert.ok(p >= RI && p <= RI + 25, `${l.code}: regional indicator`);
  }
  assert.equal(new Set(LANGUAGES.map((l) => l.flag)).size, LANGUAGES.length, 'no two languages share a flag');
  const region = (l) => [...l.flag].map((c) => String.fromCharCode(c.codePointAt(0) - RI + 65)).join('');
  assert.equal(region(LANGUAGES.find((l) => l.code === 'pt-BR')), 'BR');
  assert.equal(region(LANGUAGES.find((l) => l.code === 'zh-TW')), 'TW');
});

test('every locale has exactly the English keys, with the same placeholders and no empty strings', async () => {
  assert.deepEqual(LOCALES, ['en', 'id', 'de', 'es', 'fr', 'it', 'pt-BR', 'ru', 'ja', 'ko', 'zh-CN', 'zh-TW']);
  assert.deepEqual(LANGUAGES.map((l) => l.code), LOCALES);
  for (const code of LOCALES) {
    const dict = (await import(`../lib/locales/${code}.js`)).default;
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(en).sort(), `${code}: key set`);
    for (const [key, value] of Object.entries(dict)) {
      assert.equal(typeof value, 'string', `${code} ${key}`);
      assert.ok(value.trim().length > 0, `${code} ${key} is empty`);
      assert.deepEqual(tokens(value), tokens(en[key]), `${code} ${key} placeholders`);
      assert.doesNotMatch(value, /<[a-z]/i, `${code} ${key}: no markup (rendered as text)`);
    }
  }
});

test('every status and error code has a string in every locale', () => {
  for (const code of LOCALES) {
    const t = createTranslator(code);
    for (const s of STATUS_CODES) assert.notEqual(statusText(s, t), '', `${code} status ${s}`);
    for (const e of ERROR_CODES) assert.notEqual(errorText(e, t), '', `${code} error ${e}`);
    assert.equal(errorText('nonsense', t), t('error.internalError'));
  }
});

test('browser languages map to the closest supported locale', () => {
  const cases = {
    'zh-TW': 'zh-TW', 'zh-HK': 'zh-TW', 'zh-MO': 'zh-TW', 'zh-Hant': 'zh-TW', 'zh_TW': 'zh-TW', 'zh-Hant-TW': 'zh-TW',
    'zh-CN': 'zh-CN', 'zh': 'zh-CN', 'zh-SG': 'zh-CN', 'zh-Hans': 'zh-CN',
    'ja': 'ja', 'ja-JP': 'ja', 'ko': 'ko', 'ko-KR': 'ko',
    'de': 'de', 'de-AT': 'de', 'es': 'es', 'es-419': 'es', 'es_MX': 'es', 'fr-CA': 'fr', 'it-IT': 'it',
    'pt-BR': 'pt-BR', 'pt-PT': 'pt-BR', 'pt': 'pt-BR', 'ru-RU': 'ru', 'id': 'id', 'in': 'id',
    'en-US': 'en', 'nl': 'en', 'ar': 'en', 'iddqd': 'en', '': 'en', undefined: 'en'
  };
  for (const [tag, want] of Object.entries(cases)) {
    assert.equal(matchLocale(tag === 'undefined' ? undefined : tag), want, tag);
  }
  assert.equal(resolveLocale('auto', 'zh-HK'), 'zh-TW');
  assert.equal(resolveLocale('ja', 'zh-HK'), 'ja', 'an explicit choice wins over the browser');
  assert.equal(sanitizeLanguagePref('xx'), 'auto');
});

test('translator fills parameters, picks plural forms and falls back to English', () => {
  const t = createTranslator('zh-TW');
  assert.equal(t('window.label', { n: 2 }), '視窗 2');
  assert.equal(t.count('tabs', 1), '1 個分頁');
  const e = createTranslator('en');
  assert.equal(e.count('tabs', 1), '1 tab');
  assert.equal(e.count('tabs', 3), '3 tabs');
  assert.equal(e('site.grant', { host: 'example.com' }), 'Always allow example.com');
  assert.equal(createTranslator('xx').locale, 'en');
  assert.equal(e('no.such.key'), 'no.such.key');
});

test('_locales covers the manifest strings in every shipped language', () => {
  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.equal(manifest.default_locale, 'en');
  const refs = JSON.stringify(manifest).match(/__MSG_(\w+)__/g).map((m) => m.slice(6, -2));
  const dirs = readdirSync(path.join(ROOT, '_locales')).sort();
  assert.deepEqual(dirs, ['de', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'pt_BR', 'ru', 'zh_CN', 'zh_TW']);
  for (const dir of dirs) {
    const messages = JSON.parse(readFileSync(path.join(ROOT, '_locales', dir, 'messages.json'), 'utf8'));
    for (const ref of refs) assert.ok(messages[ref] && messages[ref].message, `${dir}: ${ref}`);
    assert.ok(messages.extDescription.message.length <= 132, `${dir}: store description length`);
    assert.ok(messages.extName.message.startsWith('LinkRelay – '), `${dir}: name starts with the brand`);
    assert.ok(messages.extName.message.length <= 45, `${dir}: name length`);
    assert.equal(messages.extTitle.message, 'LinkRelay');
  }
});

async function setup(uiLanguage = 'en-US') {
  const f = createFakeChrome();
  f.ui.language = uiLanguage;
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://source.example/list', { active: true, activeTabGrant: true });
  f.permissions.apis.push('contextMenus');
  const c = createController(f.chrome);
  await c.ready();
  await c.ensureMenus();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  return { f, A, B, src, c, ui };
}

test('language setting: follows the browser by default, saves a choice, rejects unknown values', async () => {
  const { f, ui } = await setup('zh-HK');
  assert.deepEqual(await ui('getLanguage'), { ok: true, pref: 'auto', locale: 'zh-TW', browser: 'zh-TW' });
  assert.equal((await ui('setLanguage', { language: 'klingon' })).error, 'invalid-language');
  const res = await ui('setLanguage', { language: 'ja' });
  assert.equal(res.ok, true);
  assert.equal(res.locale, 'ja');
  assert.equal((await f.chrome.storage.local.get(LANGUAGE_KEY))[LANGUAGE_KEY], 'ja');
  assert.equal((await ui('getPopupState', { tabId: f.tabs.values().next().value.id })).language.locale, 'ja');
  assert.equal((await ui('getOptionsState')).language.pref, 'ja');
  await ui('setLanguage', { language: 'auto' });
  assert.equal((await ui('getLanguage')).locale, 'zh-TW');
});

test('language setting is privileged-only', async () => {
  const { f, c, src } = await setup();
  const fromPage = await c.handleMessage({ type: 'setLanguage', language: 'ja' }, f.senderFor(src.id));
  assert.notEqual(fromPage.ok, true);
  assert.equal((await f.chrome.storage.local.get(LANGUAGE_KEY))[LANGUAGE_KEY], undefined);
});

test('badge tooltip, menu items and page notices switch language with the setting', async () => {
  const { f, B, src, ui } = await setup();
  f.attachContent(src.id);
  await ui('setRoute', { scope: 'tab', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  assert.equal(f.titles.get(src.id), 'LinkRelay: On, links open in another window');
  assert.equal(f.menus.get(MENU_OPEN_LINK).title, 'Open link in the route’s window');

  await ui('setLanguage', { language: 'zh-TW' });
  assert.equal(f.titles.get(src.id), 'LinkRelay：已開啟，連結會開到另一個視窗');
  assert.equal(f.menus.get(MENU_OPEN_LINK).title, '在轉送的視窗中開啟連結');
  assert.equal(f.menus.get(MENU_TOGGLE_PAUSE).title, '暫停或繼續所有轉送');
  const state = f.log.messages.filter((m) => m.tabId === src.id && m.message.type === 'state').at(-1);
  assert.match(state.message.notices.targetClosed, /^LinkRelay：另一個視窗已關閉/);
  assert.equal(state.message.notices.dismiss, '關閉');
});

test('content script shows notices in the language the worker sent', () => {
  const ELIGIBILITY = readFileSync(path.join(ROOT, 'lib/eligibility.js'), 'utf8');
  const CONTENT = readFileSync(path.join(ROOT, 'content.js'), 'utf8');
  const shown = [];
  let onMessage = null;
  const node = () => ({
    style: {}, textContent: '', attrs: {}, children: [],
    setAttribute(k, v) { this.attrs[k] = v; }, append(...n) { this.children.push(...n); },
    attachShadow() { this.shadow = node(); return this.shadow; }, addEventListener() {}, remove() {}
  });
  const html = node();
  html.append = (n) => shown.push(n);
  const sandbox = {
    chrome: { runtime: { id: 'ext', sendMessage: async () => ({ active: false, seq: 1 }), onMessage: { addListener: (fn) => { onMessage = fn; } } } },
    window: { addEventListener() {}, removeEventListener() {} },
    document: { documentElement: html, createElement: node, addEventListener() {}, prerendering: false },
    location: { href: 'https://source.example/', protocol: 'https:' },
    crypto: globalThis.crypto, setTimeout, clearTimeout, URL
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(ELIGIBILITY, ctx);
  vm.runInContext(CONTENT, ctx);
  const ja = createTranslator('ja');
  onMessage({ type: 'notice', code: 'target-closed', notices: { targetClosed: ja('notice.targetClosed'), dismiss: ja('notice.dismiss') } }, { id: 'ext' }, () => {});
  const box = shown.at(-1).shadow.children[0];
  assert.equal(box.textContent, ja('notice.targetClosed'));
  assert.equal(box.children[0].attrs['aria-label'], ja('notice.dismiss'));
  // Oversized or non-string values are ignored; the last good text stays.
  onMessage({ type: 'notice', code: 'target-closed', notices: { targetClosed: 'x'.repeat(5000) } }, { id: 'ext' }, () => {});
  assert.equal(shown.at(-1).shadow.children[0].textContent, ja('notice.targetClosed'));
});

test('icon color: blue by default, a choice re-colors the toolbar, unknown values are rejected', async () => {
  const { ICON_COLORS, toolbarIconPaths } = await import('../lib/appearance.js');
  const { existsSync } = await import('node:fs');
  for (const color of ICON_COLORS) {
    for (const file of [...Object.values(toolbarIconPaths(color)), `icons/colors/${color}/tile.svg`, `icons/colors/${color}/clear.svg`]) {
      assert.ok(existsSync(path.join(ROOT, file)), file);
    }
  }
  const { f, c, ui, src } = await setup();
  assert.deepEqual(f.icons.get('global'), toolbarIconPaths('blue'), 'applied on worker start');
  assert.equal((await ui('getIconColor')).iconColor, 'blue');
  assert.equal((await ui('setIconColor', { iconColor: 'pink' })).error, 'invalid-icon-color');
  const res = await ui('setIconColor', { iconColor: 'teal' });
  assert.equal(res.iconColor, 'teal');
  assert.deepEqual(f.icons.get('global'), toolbarIconPaths('teal'));
  assert.equal((await ui('getIconColor')).iconColor, 'teal');
  const fromPage = await c.handleMessage({ type: 'setIconColor', iconColor: 'ink' }, f.senderFor(src.id));
  assert.notEqual(fromPage.ok, true, 'web pages cannot change the icon color');
  assert.equal((await ui('getIconColor')).iconColor, 'teal');

  // Background or not: the tiled mark by default, the transparent one on request.
  assert.equal((await ui('getIconColor')).iconStyle, 'tile');
  assert.deepEqual(toolbarIconPaths('teal'), toolbarIconPaths('teal', 'tile'));
  assert.equal((await ui('setIconStyle', { iconStyle: 'glossy' })).error, 'invalid-icon-style');
  const clear = await ui('setIconStyle', { iconStyle: 'clear' });
  assert.equal(clear.iconStyle, 'clear');
  assert.deepEqual(f.icons.get('global'), toolbarIconPaths('teal', 'clear'));
  for (const color of ICON_COLORS) {
    for (const file of Object.values(toolbarIconPaths(color, 'clear'))) assert.ok(existsSync(path.join(ROOT, file)), file);
  }
  const fromPage2 = await c.handleMessage({ type: 'setIconStyle', iconStyle: 'tile' }, f.senderFor(src.id));
  assert.notEqual(fromPage2.ok, true);
  assert.equal((await ui('getIconColor')).iconStyle, 'clear', 'unchanged by the page');
});
