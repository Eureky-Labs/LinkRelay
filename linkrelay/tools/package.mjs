#!/usr/bin/env node
/*
 * Builds the store uploads at the repository root:
 *   dist/linkrelay-<version>.zip          Chrome Web Store / Edge Add-ons
 *   dist/linkrelay-firefox-<version>.zip  addons.mozilla.org (also loads as a
 *                                         temporary add-on in about:debugging)
 * Only runtime files go in (an allowlist, so a new dev-only file can't slip
 * into a release): no tests, tools, Markdown docs or package.json. The two
 * packages hold the same files; only manifest.json differs (see
 * tools/firefox-manifest.mjs). Needs the `zip` command (macOS and Linux have it).
 *
 *   npm run package
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { firefoxManifest } from './firefox-manifest.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT_DIR = path.join(ROOT, '..', 'dist');

const FILES = [
  'manifest.json',
  'LICENSE',
  'background.js',
  'content.js',
  'popup.html', 'popup.js',
  'options.html', 'options.js',
  'welcome.html', 'welcome.js',
  'ui.css'
];
const DIRS = ['_locales', 'fonts', 'icons', 'lib', 'media'];

const manifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

function walk(rel) {
  const full = path.join(ROOT, rel);
  if (!statSync(full).isDirectory()) return [rel];
  return readdirSync(full)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .flatMap((name) => walk(path.join(rel, name)));
}

const missing = [...FILES, ...DIRS].filter((rel) => !existsSync(path.join(ROOT, rel)));
if (missing.length) {
  process.stderr.write(`missing: ${missing.join(', ')}\n`);
  process.exit(1);
}

const entries = [...FILES, ...DIRS.flatMap(walk)];
mkdirSync(OUT_DIR, { recursive: true });

function zip(name, cwd) {
  const out = path.join(OUT_DIR, name);
  rmSync(out, { force: true });
  // -X drops macOS extended attributes; -q keeps the output to the summary below.
  execFileSync('zip', ['-X', '-q', out, ...entries], { cwd, stdio: 'inherit' });
  const kb = (statSync(out).size / 1024).toFixed(0);
  process.stdout.write(`${path.relative(process.cwd(), out)}: ${entries.length} files, ${kb} KB (version ${manifest.version})\n`);
}

zip(`linkrelay-${manifest.version}.zip`, ROOT);

// Firefox: the same files in a staging copy, with the derived manifest.
const stage = mkdtempSync(path.join(tmpdir(), 'linkrelay-firefox-'));
try {
  for (const rel of [...FILES, ...DIRS]) cpSync(path.join(ROOT, rel), path.join(stage, rel), { recursive: true });
  writeFileSync(path.join(stage, 'manifest.json'), `${JSON.stringify(firefoxManifest(manifest), null, 2)}\n`);
  zip(`linkrelay-firefox-${manifest.version}.zip`, stage);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
