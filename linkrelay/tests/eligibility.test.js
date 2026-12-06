import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../lib/eligibility.js';

const E = globalThis.LinkRelayEligibility;
const DOC = 'https://example.com/docs/page.html?q=1';

const click = (over = {}) => ({
  type: 'click', isTrusted: true, button: 0, ctrlKey: false, metaKey: false,
  shiftKey: false, altKey: false, defaultPrevented: false, ...over
});

const link = (over = {}) => ({
  hrefAttr: 'https://other.example/a', baseURI: DOC, documentURL: DOC,
  target: null, hasDownload: false, editable: false, ...over
});

/** Duck-typed element for findLink. */
function element(localName, attrs = {}, extra = {}) {
  return {
    nodeType: 1,
    namespaceURI: 'http://www.w3.org/1999/xhtml',
    localName,
    baseURI: DOC,
    isContentEditable: false,
    hasAttribute: (n) => Object.hasOwn(attrs, n),
    getAttribute: (n) => (Object.hasOwn(attrs, n) ? attrs[n] : null),
    ...extra
  };
}
const doc = (base = null) => ({
  URL: DOC, baseURI: DOC,
  querySelector: (sel) => (sel === 'base[target]' && base ? element('base', { target: base }) : null)
});

test('trusted unmodified primary click is eligible', () => {
  assert.equal(E.classifyEvent(click()).eligible, true);
});

test('modifier, non-primary, untrusted and prevented clicks are not eligible', () => {
  for (const over of [
    { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true },
    { button: 1 }, { button: 2 }, { isTrusted: false }, { defaultPrevented: true },
    { type: 'auxclick' }
  ]) {
    assert.equal(E.classifyEvent(click(over)).eligible, false, JSON.stringify(over));
  }
  assert.equal(E.classifyEvent(null).eligible, false);
});

test('absolute and relative http(s) links resolve against baseURI', () => {
  assert.deepEqual(E.classifyLink(link()), { eligible: true, url: 'https://other.example/a', target: '_self' });
  const rel = E.classifyLink(link({ hrefAttr: '../guide/x.html?y=2' }));
  assert.equal(rel.url, 'https://example.com/guide/x.html?y=2');
  const http = E.classifyLink(link({ hrefAttr: 'http://plain.example/' }));
  assert.equal(http.eligible, true);
});

test('targets: _self, absent and _blank eligible; named, _parent, _top native', () => {
  assert.equal(E.classifyLink(link({ target: '_self' })).target, '_self');
  assert.equal(E.classifyLink(link({ target: '_BLANK ' })).target, '_blank');
  assert.equal(E.classifyLink(link({ target: '' })).eligible, true);
  for (const target of ['_parent', '_top', 'frameA', '_new']) {
    assert.equal(E.classifyLink(link({ target })).reason, 'explicit-target', target);
  }
});

test('fragments, empty hrefs and downloads stay native', () => {
  assert.equal(E.classifyLink(link({ hrefAttr: '#section' })).reason, 'fragment');
  assert.equal(E.classifyLink(link({ hrefAttr: '#' })).reason, 'fragment');
  assert.equal(E.classifyLink(link({ hrefAttr: `${DOC}#part` })).reason, 'fragment');
  assert.equal(E.classifyLink(link({ hrefAttr: '?q=1#part' })).reason, 'fragment');
  // Different query + fragment is a real navigation.
  assert.equal(E.classifyLink(link({ hrefAttr: '?q=2#part' })).eligible, true);
  assert.equal(E.classifyLink(link({ hrefAttr: '' })).reason, 'empty-href');
  assert.equal(E.classifyLink(link({ hrefAttr: '   ' })).reason, 'empty-href');
  assert.equal(E.classifyLink(link({ hrefAttr: null })).reason, 'empty-href');
  assert.equal(E.classifyLink(link({ hasDownload: true })).reason, 'download');
});

test('non-HTTP(S) schemes are never eligible', () => {
  for (const href of ['mailto:a@b.c', 'tel:123', 'javascript:void(0)', 'data:text/plain,hi',
    'blob:https://example.com/uuid', 'file:///etc/hosts', 'ftp://example.com/', 'chrome://settings',
    'about:blank', 'view-source:https://example.com']) {
    const res = E.classifyLink(link({ hrefAttr: href }));
    assert.equal(res.eligible, false, href);
  }
});

test('credential-bearing and editable links are excluded', () => {
  assert.equal(E.classifyLink(link({ hrefAttr: 'https://user:pw@example.com/' })).reason, 'credentials-in-url');
  assert.equal(E.classifyLink(link({ hrefAttr: 'https://user@example.com/' })).reason, 'credentials-in-url');
  assert.equal(E.classifyLink(link({ editable: true })).reason, 'editable');
});

test('validateDestinationUrl normalizes and bounds input', () => {
  assert.deepEqual(E.validateDestinationUrl('https://EXAMPLE.com'), { ok: true, url: 'https://example.com/' });
  assert.equal(E.validateDestinationUrl(42).ok, false);
  assert.equal(E.validateDestinationUrl('not a url').ok, false);
  assert.equal(E.validateDestinationUrl(`https://e.com/${'a'.repeat(E.MAX_URL_LENGTH)}`).reason, 'url-too-long');
});

test('findLink walks the composed path to the nearest <a href> or <area href>', () => {
  const span = element('span');
  const a = element('a', { href: '/x', target: '_blank' });
  const found = E.findLink([span, a, element('div'), element('body')], doc());
  assert.equal(found.hrefAttr, '/x');
  assert.equal(found.target, '_blank');
  const area = element('area', { href: 'https://e.com/' });
  assert.equal(E.findLink([area], doc()).hrefAttr, 'https://e.com/');
});

test('findLink ignores anchors without href and stops at controls/forms/editable', () => {
  assert.equal(E.findLink([element('a', {}), element('body')], doc()), null);
  const a = element('a', { href: '/x' });
  assert.equal(E.findLink([element('button'), a], doc()), null);
  assert.equal(E.findLink([element('input'), a], doc()), null);
  assert.equal(E.findLink([element('div', {}, { isContentEditable: true }), a], doc()), null);
  assert.equal(E.findLink([element('form')], doc()), null);
  const svgA = { ...element('a', { href: '/x' }), namespaceURI: 'http://www.w3.org/2000/svg' };
  assert.equal(E.findLink([svgA], doc()), null);
});

test('findLink applies <base target> when the link has no target', () => {
  const a = element('a', { href: '/x' });
  const found = E.findLink([a], doc('frameA'));
  assert.equal(found.target, 'frameA');
  assert.equal(E.classifyLink(found).reason, 'explicit-target');
  const own = element('a', { href: '/x', target: '_self' });
  assert.equal(E.findLink([own], doc('frameA')).target, '_self');
});

test('evaluateClick combines event and link checks', () => {
  const a = element('a', { href: 'https://dest.example/p' });
  const ev = { ...click(), composedPath: () => [a] };
  assert.deepEqual(E.evaluateClick(ev, doc()), { eligible: true, url: 'https://dest.example/p', target: '_self' });
  assert.equal(E.evaluateClick({ ...ev, isTrusted: false }, doc()).eligible, false);
  assert.equal(E.evaluateClick({ ...click(), composedPath: () => [element('div')] }, doc()).reason, 'no-link');
});

test('API object is frozen and cannot be replaced by later scripts', () => {
  assert.ok(Object.isFrozen(E));
  assert.throws(() => { 'use strict'; globalThis.LinkRelayEligibility = {}; });
});

test('quick click: Alt+Shift with the primary button only', () => {
  const quick = { quick: true };
  assert.equal(E.classifyEvent(click({ altKey: true, shiftKey: true }), quick).eligible, true);
  assert.equal(E.classifyEvent(click({ altKey: true, shiftKey: true })).eligible, false, 'plain mode keeps modifier clicks native');
  for (const over of [{}, { altKey: true }, { shiftKey: true }, { altKey: true, shiftKey: true, ctrlKey: true },
    { altKey: true, shiftKey: true, metaKey: true }, { altKey: true, shiftKey: true, button: 1 },
    { altKey: true, shiftKey: true, defaultPrevented: true }, { altKey: true, shiftKey: true, isTrusted: false }]) {
    assert.equal(E.classifyEvent(click(over), quick).eligible, false, JSON.stringify(over));
  }
});

test('matchesLinkEntry: host and subdomains, optional path prefix on segment boundaries', () => {
  const m = E.matchesLinkEntry;
  assert.equal(m('google.com', 'https://www.google.com/search?q=x'), true);
  assert.equal(m('google.com/maps', 'https://www.google.com/maps/place/Halfway+Coffee'), true);
  assert.equal(m('google.com/maps', 'https://www.google.com/maps?q=cafe'), true);
  assert.equal(m('google.com/maps', 'https://www.google.com/search?q=maps'), false);
  assert.equal(m('google.com/maps', 'https://www.google.com/mapsearch'), false, 'segment boundary');
  assert.equal(m('google.com', 'https://notgoogle.com/'), false, 'no lookalikes');
  assert.equal(m('maps.app.goo.gl', 'https://maps.app.goo.gl/abc'), true);
  assert.equal(m('example.com/a/b', 'https://example.com/a/b/c'), true);
  assert.equal(m('example.com/A', 'https://example.com/a'), false, 'paths are case-sensitive');
  for (const bad of ['javascript:alert(1)', 'not a url', '', null]) assert.equal(m('example.com', bad), false);
  for (const bad of ['', null, 42]) assert.equal(m(bad, 'https://example.com/'), false);
});
