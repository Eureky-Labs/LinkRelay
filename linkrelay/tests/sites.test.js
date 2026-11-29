import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeChrome } from './helpers/fake-chrome.js';
import { createController } from '../lib/controller.js';
import {
  normalizeSiteEntry, sanitizeSiteLists, siteProblem, hostMatches, isLocalNetworkHost,
  crossesIntoLocalNetwork, pageHost, SITES_KEY, MAX_SITE_ENTRIES
} from '../lib/sites.js';

async function setup() {
  const f = createFakeChrome();
  const A = f.addWindow({ focused: true });
  const B = f.addWindow();
  const src = f.addTab(A.id, 'https://docs.example.com/page', { active: true, activeTabGrant: true });
  const c = createController(f.chrome);
  await c.ready();
  const ui = (type, payload = {}) => c.handleMessage({ type, ...payload }, f.extensionSender);
  let n = 0;
  const click = (tabId, url = 'https://dest.example/') =>
    c.handleMessage({ type: 'route', requestId: `site-${String(++n).padStart(6, '0')}`, url }, f.senderFor(tabId));
  await ui('setRoute', { scope: 'window', tabId: src.id, targetWindowId: B.id, mode: 'new-tab' });
  return { f, A, B, src, c, ui, click };
}

test('normalizeSiteEntry keeps only a bare lowercase hostname', () => {
  assert.equal(normalizeSiteEntry('Example.COM'), 'example.com');
  assert.equal(normalizeSiteEntry('*.example.com'), 'example.com');
  assert.equal(normalizeSiteEntry('https://a.example.com/path?q=secret#x'), 'a.example.com');
  assert.equal(normalizeSiteEntry('example.com:8443'), 'example.com');
  assert.equal(normalizeSiteEntry('bücher.de'), 'xn--bcher-kva.de');
  assert.equal(normalizeSiteEntry('[::1]'), '[::1]');
  for (const bad of ['', '   ', 'ftp://x.com', 'javascript:alert(1)', 'user:pw@x.com', 'a b', '..', '-x.com', 42, null]) {
    assert.equal(normalizeSiteEntry(bad), null, String(bad));
  }
});

test('sanitizeSiteLists drops junk, dedupes, sorts and caps entries', () => {
  const lists = sanitizeSiteLists({ mode: 'evil', block: ['B.com', 'b.com', 'a.com', 'bad entry', {}], allow: 'x' });
  assert.equal(lists.mode, 'all');
  assert.deepEqual(lists.block, ['a.com', 'b.com']);
  assert.deepEqual(lists.allow, []);
  const many = Array.from({ length: MAX_SITE_ENTRIES + 50 }, (_, i) => `s${i}.example`);
  assert.equal(sanitizeSiteLists({ block: many }).block.length, MAX_SITE_ENTRIES);
});

test('matching covers subdomains but not lookalike hosts; blocklist wins', () => {
  assert.ok(hostMatches('example.com', 'example.com'));
  assert.ok(hostMatches('example.com', 'docs.example.com'));
  assert.ok(!hostMatches('example.com', 'badexample.com'));
  assert.ok(!hostMatches('example.com', 'example.com.evil.net'));
  const lists = { mode: 'allowlist', allow: ['example.com'], block: ['secret.example.com'] };
  assert.equal(siteProblem(lists, 'https://www.example.com/'), null);
  assert.equal(siteProblem(lists, 'https://secret.example.com/x'), 'site-blocked');
  assert.equal(siteProblem(lists, 'https://other.net/'), 'site-not-allowed');
  assert.equal(siteProblem({ mode: 'all', allow: [], block: [] }, 'https://other.net/'), null);
  assert.equal(pageHost('chrome://settings/'), null);
});

test('local-network detection covers literal loopback, private and link-local hosts', () => {
  for (const h of ['localhost', 'app.localhost', 'nas.local', '127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255',
    '192.168.0.1', '169.254.1.1', '100.64.0.1', '0.0.0.0', '[::1]', '[fd00::1]', '[fe80::1]', '[::ffff:7f00:1]']) {
    assert.ok(isLocalNetworkHost(h), h);
  }
  for (const h of ['example.com', '8.8.8.8', '172.32.0.1', '192.169.0.1', '[2001:db8::1]', 'local.example.com']) {
    assert.ok(!isLocalNetworkHost(h), h);
  }
  assert.ok(crossesIntoLocalNetwork('https://public.example/', 'http://192.168.1.1/admin'));
  assert.ok(crossesIntoLocalNetwork('https://public.example/', 'http://2130706433/'), 'decimal IPv4 is normalized by URL');
  assert.ok(!crossesIntoLocalNetwork('http://intranet.local/', 'http://10.0.0.2/'), 'local to local is allowed');
  assert.ok(!crossesIntoLocalNetwork('https://public.example/', 'https://other.example/'));
});

test('router refuses public-to-local-network routing with a native fallback', async () => {
  const { f, src, click } = await setup();
  const res = await click(src.id, 'http://192.168.1.1/reboot');
  assert.deepEqual([res.status, res.reason, res.fallback], ['rejected', 'local-network', true]);
  assert.equal(f.log.created.length, 0);
  assert.equal((await click(src.id)).status, 'dispatched');
});

test('popup blocklist toggle stops routing on the site and its subdomains, and restores it', async () => {
  const { f, A, src, ui, click } = await setup();
  f.attachContent(src.id);
  const sibling = f.addTab(A.id, 'https://example.com/', { activeTabGrant: true });
  const other = f.addTab(A.id, 'https://other.net/', { activeTabGrant: true });

  const blocked = await ui('setSiteForTab', { tabId: src.id, list: 'block', include: true });
  assert.equal(blocked.ok, true);
  assert.deepEqual(blocked.sites.block, ['docs.example.com'], 'adds the exact host from the browser tab');
  const res = await click(src.id);
  assert.deepEqual([res.reason, res.fallback], ['site-blocked', true]);
  assert.equal(f.tabs.get(src.id).contentActive, false, 'content script told to go inert');
  assert.equal(f.badges.get(src.id), '!');
  assert.equal((await click(sibling.id)).status, 'dispatched', 'parent domain not blocked by a subdomain entry');

  // A parent entry covers subdomains; "turn back on" from the subdomain removes it.
  await ui('addSite', { list: 'block', entry: 'example.com' });
  assert.equal((await click(sibling.id)).reason, 'site-blocked');
  const popup = await ui('getPopupState', { tabId: src.id });
  assert.deepEqual(popup.site.blockedBy, ['docs.example.com', 'example.com']);
  assert.equal(popup.effective.code, 'site-blocked');
  await ui('setSiteForTab', { tabId: src.id, list: 'block', include: false });
  assert.deepEqual((await ui('getOptionsState')).sites.block, []);
  assert.equal((await click(src.id)).status, 'dispatched');
  assert.equal(f.tabs.get(src.id).contentActive, true);
  assert.equal((await click(other.id)).status, 'dispatched');
});

test('allowlist mode routes only listed sites; blocklist still wins', async () => {
  const { f, A, ui, click, src } = await setup();
  const other = f.addTab(A.id, 'https://other.net/', { activeTabGrant: true });
  assert.equal((await ui('setSiteMode', { mode: 'allowlist' })).ok, true);
  assert.equal((await click(src.id)).reason, 'site-not-allowed');
  await ui('addSite', { list: 'allow', entry: 'https://example.com/' });
  assert.equal((await click(src.id)).status, 'dispatched');
  assert.equal((await click(other.id)).reason, 'site-not-allowed');
  await ui('addSite', { list: 'block', entry: 'docs.example.com' });
  assert.equal((await click(src.id)).reason, 'site-blocked');
  assert.equal((await ui('getPopupState', { tabId: other.id })).site.listCode, 'site-not-allowed');
  await ui('setSiteMode', { mode: 'all' });
  assert.equal((await click(other.id)).status, 'dispatched');
});

test('site-list messages validate input and are privileged-only', async () => {
  const { f, c, src, ui } = await setup();
  assert.equal((await ui('addSite', { list: 'block', entry: 'not a host' })).error, 'invalid-site');
  assert.equal((await ui('addSite', { list: 'other', entry: 'x.com' })).error, 'invalid-list');
  assert.equal((await ui('setSiteMode', { mode: 'everything' })).error, 'invalid-list');
  const internal = f.addTab(1, 'chrome://settings/');
  assert.equal((await ui('setSiteForTab', { tabId: internal.id, list: 'block', include: true })).error, 'unsupported-page');
  const fromPage = await c.handleMessage({ type: 'addSite', list: 'allow', entry: 'evil.example' }, f.senderFor(src.id));
  assert.equal(fromPage.error, 'unknown-message');
  assert.deepEqual((await ui('getOptionsState')).sites.allow, []);
});

test('site lists are the only new persistent data and never contain page paths', async () => {
  const { f, src, ui, click } = await setup();
  await ui('setSiteForTab', { tabId: src.id, list: 'block', include: true });
  await ui('setSiteForTab', { tabId: src.id, list: 'block', include: false });
  await ui('addSite', { list: 'allow', entry: 'https://example.com/private/path?token=abc' });
  await click(src.id, 'https://dest.example/secret?q=1');
  const local = f.chrome.storage.local._dump();
  assert.deepEqual(Object.keys(local).sort(), [SITES_KEY].sort().concat(Object.hasOwn(local, 'preferences') ? ['preferences'] : []).sort());
  const text = JSON.stringify(local);
  assert.doesNotMatch(text, /private|token|secret|dest\.example|\/page/);
  assert.deepEqual(local[SITES_KEY].allow, ['example.com']);
});
