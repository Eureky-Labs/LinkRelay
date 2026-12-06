// The store screenshots are React scenes in docs/media/source. Their UI text
// comes from lib/locales through createTranslator, and the rest (page titles,
// headlines) from one copy.json. These checks keep both complete in every
// language, so no screenshot falls back to English or shows a raw key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { LOCALES } from '../lib/i18n.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SHARED = path.join(ROOT, 'docs/media/source/examples/linkrelay-shared');
const SCENES = ['linkrelay-shared', 'lr-store', 'lr-marquee'].map((d) => path.join(ROOT, 'docs/media/source/examples', d));

const dictionaries = Object.fromEntries(
  await Promise.all(LOCALES.map(async (code) => [code, (await import(`../lib/locales/${code}.js`)).default]))
);

test('scene copy has every locale', () => {
  const copy = JSON.parse(readFileSync(path.join(SHARED, 'copy.json'), 'utf8'));
  assert.ok(Object.keys(copy).length > 0);
  for (const [key, entry] of Object.entries(copy)) {
    assert.deepEqual(Object.keys(entry).sort(), [...LOCALES].sort(), key);
    for (const [code, text] of Object.entries(entry)) assert.ok(typeof text === 'string' && text.trim(), `${key} ${code}`);
  }
});

const sources = () => SCENES.filter(existsSync).flatMap((dir) =>
  readdirSync(dir).filter((n) => /\.tsx?$/.test(n)).map((f) => readFileSync(path.join(dir, f), 'utf8')));

test('locale keys the scenes use exist in every locale', () => {
  const keys = new Set();
  for (const src of sources()) {
    for (const [, k] of src.matchAll(/\bt\(\s*'([a-z][\w.]*)'/g)) keys.add(k);
    for (const [, k] of src.matchAll(/\bt\.count\(\s*'([a-z][\w.]*)'/g)) keys.add(`${k}.other`);
    // Keys handed to t() through a list ('nav.lists', 'privacy.local'): any literal English has
    for (const [, k] of src.matchAll(/'([a-z]+(?:\.[a-zA-Z]+)+)'/g)) if (Object.hasOwn(dictionaries.en, k)) keys.add(k);
  }
  assert.ok(keys.size > 0, 'no t() calls found');
  for (const k of keys) for (const code of LOCALES) assert.ok(Object.hasOwn(dictionaries[code], k), `${code} lacks ${k}`);
});

test('copy keys the scenes use exist in copy.json', () => {
  const copy = JSON.parse(readFileSync(path.join(SHARED, 'copy.json'), 'utf8'));
  const used = new Set(sources().flatMap((src) => [...src.matchAll(/\bcopy\(\s*'([\w.]+)'/g)].map((m) => m[1])));
  assert.ok(used.size > 0, 'no copy() calls found');
  for (const k of used) assert.ok(Object.hasOwn(copy, k), `copy.json lacks ${k}`);
});

test('sceneLang falls back to English', async () => {
  const { sceneLang, LANGS, dirName } = await import(path.join(SHARED, 'lang.mjs'));
  assert.deepEqual(LANGS, [...LOCALES]);
  assert.equal(sceneLang('?lang=ja'), 'ja');
  assert.equal(sceneLang('?capture=lr-store&lang=pt-BR'), 'pt-BR');
  assert.equal(sceneLang(''), 'en');
  assert.equal(sceneLang('?lang=xx'), 'en');
  assert.equal(dirName('zh-TW'), 'zh_TW');
  assert.equal(dirName('ja'), 'ja');
});

test('scene copy uses the product\'s own terms', () => {
  const copy = JSON.parse(readFileSync(path.join(SHARED, 'copy.json'), 'utf8'));
  // pt-BR calls a tab "guia" ("{n} guias"), never "aba"
  assert.match(dictionaries['pt-BR']['tabs.other'], /guias/);
  assert.match(copy['shot3.sub']['pt-BR'], /\bguia\b/i);
  assert.doesNotMatch(copy['shot3.sub']['pt-BR'], /\baba\b/i);
  // The menu shot's line names the window the way the menu item beside it does
  for (const [code, phrase] of [['zh-TW', '轉送的視窗'], ['zh-CN', '转发的窗口']]) {
    assert.ok(dictionaries[code]['menu.openLink'].includes(phrase), code);
    assert.ok(copy['shot5.sub'][code].includes(phrase), `${code} shot5.sub`);
  }
  // German links open themselves: "Links sich öffnen", as in step3.body
  assert.match(copy['shot4.sub'].de, /sich/);
});

test('the scenes load every Inter subset the extension ships', () => {
  const faces = (css) => [...css.matchAll(/@font-face\s*{[^}]*?url\("[^"]*?([\w-]+\.woff2)"\)/g)].map((m) => m[1]).sort();
  const product = faces(readFileSync(path.join(ROOT, 'linkrelay/ui.css'), 'utf8'));
  assert.ok(product.length >= 3, 'ui.css faces');
  assert.deepEqual(faces(readFileSync(path.join(SHARED, 'look.css'), 'utf8')), product);
  for (const f of product) assert.ok(existsSync(path.join(SHARED, 'assets', f)), `assets/${f}`);
});
