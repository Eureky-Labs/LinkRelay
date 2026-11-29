/* Static checks: manifest permissions, referenced files, and a source audit. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

/** Extension runtime sources (everything the browser loads). */
function extensionSources() {
  const files = ['background.js', 'content.js', 'popup.js', 'options.js', 'welcome.js', 'popup.html', 'options.html', 'welcome.html', 'ui.css'];
  for (const f of readdirSync(path.join(ROOT, 'lib', 'locales'))) files.push(path.join('lib', 'locales', f));
  for (const f of readdirSync(path.join(ROOT, 'lib'))) if (f.endsWith('.js')) files.push(path.join('lib', f));
  return files.map((f) => ({ file: f, text: readFileSync(path.join(ROOT, f), 'utf8') }));
}

/** Strip comments so documentation text does not trigger the audit. */
function code(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

test('manifest is MV3 with the minimal permission set', () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual([...manifest.permissions].sort(), ['activeTab', 'scripting', 'storage']);
  assert.deepEqual(manifest.optional_host_permissions, ['http://*/*', 'https://*/*']);
  assert.deepEqual(manifest.optional_permissions, ['contextMenus'], 'context menu is opt-in');
  assert.equal(manifest.host_permissions, undefined, 'no mandatory host access');
  assert.equal(manifest.content_scripts, undefined, 'no static content scripts');
  assert.equal(manifest.externally_connectable, undefined);
  assert.equal(manifest.web_accessible_resources, undefined);
  assert.equal(manifest.incognito, 'not_allowed');
  assert.equal(manifest.update_url, undefined, 'no self-updater');
  for (const forbidden of ['tabs', 'history', 'cookies', 'webRequest', 'debugger', 'nativeMessaging',
    'unlimitedStorage', 'webNavigation', 'clipboardRead', 'downloads', '<all_urls>']) {
    assert.ok(!manifest.permissions.includes(forbidden), forbidden);
  }
  assert.equal(manifest.background.service_worker, 'background.js');
  assert.equal(manifest.background.type, 'module');
});

test('extension page CSP forbids remote and inline code', () => {
  const csp = manifest.content_security_policy.extension_pages;
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /connect-src 'none'/);
  assert.match(csp, /(^|; )media-src 'self'(;|$)/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|wasm-unsafe-eval|https?:|\*/);
});

test('every file referenced by the manifest exists', () => {
  const refs = [
    manifest.background.service_worker, manifest.action.default_popup, manifest.options_ui.page,
    ...Object.values(manifest.icons), ...Object.values(manifest.action.default_icon)
  ];
  for (const ref of refs) assert.ok(existsSync(path.join(ROOT, ref)), ref);
});

test('PNG icons have the declared dimensions', () => {
  for (const [size, ref] of Object.entries(manifest.icons)) {
    const buf = readFileSync(path.join(ROOT, ref));
    assert.equal(buf.subarray(1, 4).toString(), 'PNG', ref);
    assert.equal(buf.readUInt32BE(16), Number(size), `${ref} width`);
    assert.equal(buf.readUInt32BE(20), Number(size), `${ref} height`);
  }
});

test('no network APIs, dynamic code, or unsafe DOM sinks in extension code', () => {
  const banned = [
    [/\bfetch\s*\(/, 'fetch'], [/XMLHttpRequest/, 'XMLHttpRequest'], [/\bWebSocket\b/, 'WebSocket'],
    [/\bEventSource\b/, 'EventSource'], [/sendBeacon/, 'sendBeacon'], [/\beval\s*\(/, 'eval'],
    [/new\s+Function\b/, 'new Function'], [/\bimport\s*\(/, 'dynamic import'], [/importScripts/, 'importScripts'],
    [/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write/, 'HTML sink'],
    [/storage\.sync/, 'storage.sync'], [/console\.(log|info|debug|warn|error)/, 'console logging'],
    [/setTimeout\s*\(\s*['"`]/, 'string setTimeout'], [/https?:\/\/(?!www\.w3\.org\/|eurekylabs\.com\/')[a-z0-9-]+\.[a-z]/i, 'remote URL']
  ];
  for (const { file, text } of extensionSources()) {
    const body = file.endsWith('.js') ? code(text) : text.replace(/<!--[\s\S]*?-->/g, '');
    for (const [re, label] of banned) {
      assert.doesNotMatch(body, re, `${label} in ${file}`);
    }
  }
});

test("the maker's site is the only outside address, and only as a link opened in a new tab", () => {
  const hits = extensionSources().filter(({ file, text }) => (file.endsWith('.js') ? code(text) : text).includes('eurekylabs.com'));
  assert.deepEqual(hits.map((h) => h.file), [path.join('lib', 'page.js')]);
  const page = code(hits[0].text);
  assert.equal(page.match(/eurekylabs\.com/g).length, 1, 'one definition, in MAKER');
  assert.match(page, /MAKER = Object\.freeze\(\{ name: 'Eureky Labs', url: 'https:\/\/eurekylabs\.com\/' \}\)/);
  assert.match(page, /el\('a', \{ class: 'maker', attrs: \{ href: MAKER\.url, target: '_blank', rel: 'noopener noreferrer' \} \}/);
  assert.equal(page.match(/MAKER\.url/g).length, 1, 'MAKER.url is used only as that link');
});

test("the maker's logos are bundled, light and dark, and contain only shapes", () => {
  for (const f of ['icons/maker/eureky-labs-color.svg', 'icons/maker/eureky-labs-reverse.svg']) {
    const svg = readFileSync(path.join(ROOT, f), 'utf8');
    assert.match(svg, /^<svg [^>]*viewBox="0 0 784\.87 137\.6"/, `${f}: the horizontal logo`);
    assert.doesNotMatch(svg, /<(script|image|foreignObject|style|a)\b|\bhref=|url\((?!#)/i, `${f}: no scripts, images, styles or outside references`);
  }
});

test('HTML pages have no inline scripts or inline event handlers', () => {
  for (const page of ['popup.html', 'options.html', 'welcome.html']) {
    const html = readFileSync(path.join(ROOT, page), 'utf8');
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      assert.match(m[1], /\bsrc="[^"]+\.js"/, `${page}: script must be external`);
      assert.equal(m[2].trim(), '', `${page}: inline script body`);
    }
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, `${page}: inline handler`);
  }
});

test('session storage is restricted to trusted contexts and only the worker writes routes', () => {
  const controller = readFileSync(path.join(ROOT, 'lib/controller.js'), 'utf8');
  assert.match(controller, /setAccessLevel\(\{ accessLevel: 'TRUSTED_CONTEXTS' \}\)/);
  for (const f of ['content.js', 'popup.js', 'options.js', 'welcome.js']) {
    assert.doesNotMatch(code(readFileSync(path.join(ROOT, f), 'utf8')), /chrome\.storage/, f);
  }
});
