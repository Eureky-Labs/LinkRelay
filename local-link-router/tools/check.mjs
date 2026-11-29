#!/usr/bin/env node
/*
 * Development-only static checks (no dependencies):
 *  - manifest.json parses as JSON
 *  - every .js/.mjs source passes `node --check`
 *  - content-script files parse as classic scripts (no import/export)
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
let failures = 0;
const fail = (msg) => { failures += 1; process.stderr.write(`FAIL ${msg}\n`); };
const pass = (msg) => process.stdout.write(`ok   ${msg}\n`);

try {
  JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  pass('manifest.json is valid JSON');
} catch (e) {
  fail(`manifest.json: ${e.message}`);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(m?js)$/.test(name)) out.push(full);
  }
  return out;
}

for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file);
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    pass(`syntax ${rel}`);
  } catch (e) {
    fail(`syntax ${rel}: ${String(e.stderr || e.message).trim()}`);
  }
}

for (const rel of ['lib/eligibility.js', 'content.js']) {
  try {
    new vm.Script(readFileSync(path.join(ROOT, rel), 'utf8'), { filename: rel });
    pass(`classic script ${rel}`);
  } catch (e) {
    fail(`classic script ${rel}: ${e.message}`);
  }
}

if (failures) {
  process.stderr.write(`${failures} check(s) failed\n`);
  process.exit(1);
}
process.stdout.write('all checks passed\n');
