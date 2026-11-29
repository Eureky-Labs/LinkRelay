#!/usr/bin/env node
/*
 * Builds the Chrome Web Store / Edge Add-ons upload: dist/linkrelay-<version>.zip
 * at the repository root. Only runtime files go in (an allowlist, so a new
 * dev-only file can't slip into a release): no tests, tools, Markdown docs or
 * package.json. Needs the `zip` command (macOS and Linux have it).
 *
 *   npm run package
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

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
const out = path.join(OUT_DIR, `linkrelay-${manifest.version}.zip`);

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
rmSync(out, { force: true });
// -X drops macOS extended attributes; -q keeps the output to the summary below.
execFileSync('zip', ['-X', '-q', out, ...entries], { cwd: ROOT, stdio: 'inherit' });

const kb = (statSync(out).size / 1024).toFixed(0);
process.stdout.write(`${path.relative(process.cwd(), out)}: ${entries.length} files, ${kb} KB (version ${manifest.version})\n`);
