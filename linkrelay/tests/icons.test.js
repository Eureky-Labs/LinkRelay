import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ICON_COLORS, ICON_STYLES, toolbarIconPaths } from '../lib/appearance.js';
import { COLOURWAYS, buildIconSet, clearTones, contrast } from '../tools/build-icon-svgs.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const FILES = ['tile.svg', 'tile-32.svg', 'tile-16.svg', 'clear.svg', 'clear-32.svg', 'clear-16.svg'];
// Chrome's light and dark toolbar backgrounds
const TOOLBAR = { light: '#f1f3f4', dark: '#35363a' };

test('the generator covers exactly the colours the extension offers', () => {
  assert.deepEqual(COLOURWAYS.map((c) => c.id).sort(), [...ICON_COLORS].sort());
});

test('committed SVGs are the generator output', () => {
  const set = buildIconSet();
  assert.equal(set.size, ICON_COLORS.length * FILES.length);
  for (const colour of ICON_COLORS) for (const f of FILES) assert.ok(set.has(`${colour}/${f}`), `${colour}/${f}`);
  for (const [key, svg] of set) assert.equal(readFileSync(path.join(ROOT, 'icons/colors', key), 'utf8'), svg, key);
});

test('icon SVGs contain only shapes', () => {
  for (const [key, svg] of buildIconSet())
    assert.doesNotMatch(svg, /<(script|image|foreignObject|style|a)\b|\bhref=|url\((?!#)/i, key);
});

test('clear icons stay visible on light and dark toolbars', () => {
  for (const cw of COLOURWAYS) for (const bg of Object.values(TOOLBAR)) {
    const t = clearTones(cw);
    assert.ok(Math.max(...[t.back, t.front, t.accent].map((c) => contrast(c, bg))) >= 4.5, `${cw.id} on ${bg}`);
    assert.ok(contrast(t.back, bg) >= 1.4 || contrast(t.front, bg) >= 1.4, `${cw.id} windows on ${bg}`);
  }
});

test('every toolbar PNG the extension can ask for exists at its size', () => {
  for (const colour of ICON_COLORS) for (const style of ICON_STYLES)
    for (const [size, ref] of Object.entries(toolbarIconPaths(colour, style))) {
      const buf = readFileSync(path.join(ROOT, ref));
      assert.equal(buf.subarray(1, 4).toString(), 'PNG', ref);
      assert.equal(buf.readUInt32BE(16), Number(size), `${ref} width`);
      assert.equal(buf.readUInt32BE(20), Number(size), `${ref} height`);
    }
});
