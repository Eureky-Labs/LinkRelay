#!/usr/bin/env node
/*
 * Renders the PNG icons from the SVG masters (development only, no
 * dependencies). Uses a Chromium-based browser's own SVG rasterizer over the
 * DevTools pipe, so the PNGs match what the SVGs look like in the browser.
 *
 * Sources: icons/colors/<color>/ holds the "Arc" mark (designed in OpenDesign)
 * in six colorways: tile*.svg with the background tile, clear*.svg transparent;
 * -32 files are drawn for that size, and -16 files are the 32 drawing scaled
 * down. tools/build-icon-svgs.mjs writes those SVGs; run it first when the
 * mark changes.
 *
 *   colors/blue/tile-16.svg, tile-32.svg, tile.svg -> icon-16/32/48/128.png
 *     (manifest "icons": Chrome Web Store, extensions page; blue is the main color)
 *   colors/<color>/clear-16.svg, clear-32.svg      -> colors/<color>/toolbar-16/32.png
 *   colors/<color>/tile-16.svg, tile-32.svg        -> colors/<color>/toolbar-tile-16/32.png
 *     (toolbar: blue toolbar-tile is manifest "action.default_icon", since the
 *      tile is the default style; the rest are applied with
 *      chrome.action.setIcon when the user picks another color or style)
 *
 * The 128px icon keeps 16px of transparent padding around a 96px tile, as the
 * Chrome Web Store asks for; the other sizes use the whole square.
 *
 * Usage: CHROME_PATH="/path/to/Google Chrome for Testing" node tools/render-icons.mjs
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CHROME = process.env.CHROME_PATH;
if (!CHROME) {
  process.stderr.write('Set CHROME_PATH to a Chromium/Chrome for Testing executable.\n');
  process.exit(2);
}

export const ICON_COLORS = ['blue', 'ink', 'orange', 'teal', 'berry', 'violet'];

const JOBS = [
  { out: 'icon-16.png', size: 16, svg: 'colors/blue/tile-16.svg', pad: 0 },
  { out: 'icon-32.png', size: 32, svg: 'colors/blue/tile-32.svg', pad: 0 },
  { out: 'icon-48.png', size: 48, svg: 'colors/blue/tile.svg', pad: 0 },
  { out: 'icon-128.png', size: 128, svg: 'colors/blue/tile.svg', pad: 16 },
  ...ICON_COLORS.flatMap((c) => [
    { out: `colors/${c}/toolbar-16.png`, size: 16, svg: `colors/${c}/clear-16.svg`, pad: 0 },
    { out: `colors/${c}/toolbar-32.png`, size: 32, svg: `colors/${c}/clear-32.svg`, pad: 0 },
    { out: `colors/${c}/toolbar-tile-16.png`, size: 16, svg: `colors/${c}/tile-16.svg`, pad: 0 },
    { out: `colors/${c}/toolbar-tile-32.png`, size: 32, svg: `colors/${c}/tile-32.svg`, pad: 0 }
  ])
];

const profile = mkdtempSync(path.join(tmpdir(), 'lr-icons-'));
const browser = spawn(CHROME, [
  `--user-data-dir=${profile}`, '--remote-debugging-pipe', '--headless=new', '--no-first-run',
  '--use-mock-keychain', '--password-store=basic', 'about:blank'
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

let nextId = 0;
const pending = new Map();
let buffer = '';
browser.stdio[4].on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  let i;
  while ((i = buffer.indexOf('\0')) !== -1) {
    const message = JSON.parse(buffer.slice(0, i));
    buffer = buffer.slice(i + 1);
    const done = pending.get(message.id);
    if (done) { pending.delete(message.id); done(message); }
  }
});
function send(method, params = {}, sessionId) {
  const id = ++nextId;
  browser.stdio[3].write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
  return new Promise((resolve, reject) => pending.set(id, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result))));
}

let exitCode = 0;
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  for (const job of JOBS) {
    const svg = readFileSync(path.join(ROOT, 'icons', job.svg));
    const src = `data:image/svg+xml;base64,${svg.toString('base64')}`;
    const expression = `new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = ${job.size};
        const art = ${job.size - 2 * job.pad};
        canvas.getContext('2d').drawImage(img, ${job.pad}, ${job.pad}, art, art);
        resolve(canvas.toDataURL('image/png').split(',')[1]);
      };
      img.onerror = () => reject(new Error('could not load ${job.svg}'));
      img.src = ${JSON.stringify(src)};
    })`;
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    const out = path.join(ROOT, 'icons', job.out);
    writeFileSync(out, Buffer.from(r.result.value, 'base64'));
    process.stdout.write(`wrote ${path.relative(ROOT, out)} from ${job.svg}\n`);
  }
} catch (error) {
  process.stderr.write(`render-icons: ${error.message}\n`);
  exitCode = 1;
} finally {
  browser.kill('SIGTERM');
  setTimeout(() => {
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ }
    process.exit(exitCode);
  }, 300);
}
