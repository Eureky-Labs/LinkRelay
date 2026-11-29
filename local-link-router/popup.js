/*
 * Popup UI. All rule mutations go through the service worker (single writer).
 * Permission requests are made here, directly inside click handlers, because
 * chrome.permissions.request requires a user gesture. Everything rendered uses
 * textContent / DOM APIs; no innerHTML.
 */

import { statusText, errorText } from './lib/messages.js';

const BROAD_ORIGINS = ['http://*/*', 'https://*/*'];
const $ = (id) => document.getElementById(id);

let view = null; // last popup state from the worker
let tabId = null;

async function send(type, payload = {}) {
  try {
    const response = await chrome.runtime.sendMessage({ type, ...payload });
    return response || { ok: false, error: 'no-response' };
  } catch {
    return { ok: false, error: 'no-response' };
  }
}

function showError(code) {
  const el = $('error');
  if (!code) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.textContent = errorText(code);
  el.hidden = false;
}

function setStatus(text, state) {
  const el = $('status');
  el.textContent = text;
  el.dataset.state = state || '';
}

function selectedScope() {
  return document.querySelector('input[name="scope"]:checked').value;
}

function ruleForScope(scope) {
  if (!view) return null;
  return scope === 'tab' ? view.tabRule : view.windowRule;
}

function destinationText(d) {
  const parts = [d.label];
  if (d.alias) parts.push(`“${d.alias}”`);
  parts.push(`${d.tabCount} tab${d.tabCount === 1 ? '' : 's'}`);
  if (d.focused) parts.push('last focused');
  return parts.join(' · ');
}

function renderDestinations(preferredId) {
  const select = $('destination');
  select.replaceChildren();
  const list = view.destinations;
  for (const d of list) {
    const opt = document.createElement('option');
    opt.value = String(d.id);
    opt.textContent = destinationText(d);
    select.append(opt);
  }
  $('no-destinations').hidden = list.length > 0;
  select.disabled = list.length === 0;
  if (preferredId !== undefined && list.some((d) => d.id === preferredId)) {
    select.value = String(preferredId);
  }
  syncAliasField();
}

function syncAliasField() {
  const id = Number($('destination').value);
  const d = view && view.destinations.find((x) => x.id === id);
  $('alias').value = d ? d.alias : '';
  $('alias').disabled = !d;
  $('save-alias').disabled = !d;
}

function renderForm({ keepDestination } = {}) {
  const scope = selectedScope();
  const rule = ruleForScope(scope);
  const settings = rule || view.prefs;
  document.querySelector(`input[name="mode"][value="${settings.mode}"]`).checked = true;
  $('activate').checked = settings.activateTargetTab;
  $('focus').checked = settings.focusTargetWindow;
  $('reuse-warning').hidden = settings.mode !== 'reuse-tab';

  const current = keepDestination ? Number($('destination').value) : undefined;
  renderDestinations(rule ? rule.targetWindowId : current);

  $('set').textContent = rule ? 'Update route' : 'Set route';
  const toggle = $('toggle');
  if (rule && rule.exception) {
    toggle.textContent = 'Remove tab exception';
    toggle.disabled = false;
  } else if (rule) {
    toggle.textContent = rule.enabled ? 'Disable route' : 'Enable route';
    toggle.disabled = false;
  } else if (scope === 'tab' && view.windowRule) {
    toggle.textContent = 'Disable for this tab';
    toggle.disabled = false;
  } else {
    toggle.textContent = 'Disable route';
    toggle.disabled = true;
  }
  $('clear').disabled = !rule;

  const notes = [];
  if (scope === 'tab' && view.windowRule && !view.tabRule) {
    notes.push('This tab currently follows the window route. A tab route takes precedence.');
  }
  if (scope === 'tab' && view.tabRule && view.tabRule.exception) {
    notes.push('This tab is excluded from the window route. Links here behave normally.');
  }
  if (scope === 'window') {
    notes.push('Window routing works only on sites the extension may access (persistent site access or the tab you opened this popup on).');
  }
  if (rule && rule.targetClosed) notes.push('The destination window of this route was closed.');
  $('scope-note').textContent = notes.join(' ');
}

function renderSite() {
  const site = view.site;
  const grant = $('grant-site');
  const revoke = $('revoke-site');
  grant.hidden = true;
  revoke.hidden = true;
  let text;
  if (site.access === 'unsupported' || !site.pattern) {
    text = 'This page cannot be routed (browser, extension store, file or other non-HTTP(S) page).';
  } else if (site.kind === 'broad') {
    text = 'Access to all HTTP(S) sites is granted.';
  } else if (site.kind === 'persistent') {
    text = `Persistent access granted for ${site.pattern}.`;
    revoke.hidden = false;
  } else {
    text = 'This tab is authorized temporarily (this tab only, until it leaves this site).';
    grant.textContent = `Grant persistent access to ${site.pattern}`;
    grant.hidden = false;
  }
  $('site-status').textContent = text;
  renderSiteLists(site);
  $('grant-broad').hidden = site.broad;
  $('revoke-broad').hidden = !site.broad;
  $('grant-broad').disabled = !$('broad-confirm').checked;
}

/** FR-13 controls; only shown when the page's host is known (access granted). */
function renderSiteLists(site) {
  const ids = ['block-site', 'unblock-site', 'allow-site', 'disallow-site'];
  for (const id of ids) $(id).hidden = true;
  const note = $('list-status');
  note.hidden = true;
  if (!site.host) return;
  const parts = [];
  if (site.blockedBy && site.blockedBy.length) {
    parts.push(`Routing is turned off here by the blocklist entry ${site.blockedBy.join(', ')}.`);
    $('unblock-site').hidden = false;
  } else {
    $('block-site').hidden = false;
  }
  if (site.listMode === 'allowlist') {
    if (site.allowedBy && site.allowedBy.length) {
      parts.push(`Allowed by ${site.allowedBy.join(', ')}.`);
      $('disallow-site').hidden = false;
    } else {
      parts.push('Allowlist mode is on and this site is not listed, so links here behave normally.');
      $('allow-site').hidden = false;
    }
  }
  if (parts.length) {
    note.textContent = parts.join(' ');
    note.hidden = false;
  }
}

async function onSiteList(list, include) {
  showError(null);
  const res = await send('setSiteForTab', { tabId, list, include });
  if (!res.ok) showError(res.error);
  await refresh({ keepDestination: true });
}

function render(options) {
  const paused = view.paused;
  const pause = $('pause');
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.setAttribute('aria-pressed', String(paused));
  const code = paused ? 'paused' : view.effective.code;
  const state = view.effective.badge === 'ON' ? 'on' : view.effective.badge === '!' ? 'warn' : '';
  setStatus(statusText(code), state);
  renderForm(options);
  renderSite();
}

async function refresh(options) {
  const res = await send('getPopupState', { tabId });
  if (!res.ok) {
    setStatus(errorText(res.error), 'warn');
    $('route-form').hidden = true;
    return;
  }
  view = res;
  $('route-form').hidden = false;
  render(options);
}

function readForm() {
  return {
    scope: selectedScope(),
    tabId,
    targetWindowId: Number($('destination').value),
    mode: document.querySelector('input[name="mode"]:checked').value,
    activateTargetTab: $('activate').checked,
    focusTargetWindow: $('focus').checked
  };
}

async function onSetRoute(event) {
  event.preventDefault();
  showError(null);
  if (!$('destination').value) {
    showError('no-destination');
    return;
  }
  const res = await send('setRoute', readForm());
  if (!res.ok) {
    showError(res.error);
    return;
  }
  await refresh();
}

async function onToggle() {
  showError(null);
  const scope = selectedScope();
  const rule = ruleForScope(scope);
  const enabled = rule ? !rule.enabled : false;
  const res = await send('setRuleEnabled', { scope, tabId, enabled });
  if (!res.ok) showError(res.error);
  await refresh();
}

async function onClear() {
  showError(null);
  const res = await send('clearRoute', { scope: selectedScope(), tabId });
  if (!res.ok) showError(res.error);
  await refresh();
}

async function onPause() {
  showError(null);
  const res = await send('setPaused', { paused: !view.paused });
  if (!res.ok) showError(res.error);
  await refresh({ keepDestination: true });
}

async function onNewWindow() {
  showError(null);
  const res = await send('createDestinationWindow');
  if (!res.ok) {
    showError(res.error);
    return;
  }
  await refresh();
  renderDestinations(res.windowId);
}

async function onSaveAlias() {
  showError(null);
  const windowId = Number($('destination').value);
  const res = await send('setAlias', { windowId, alias: $('alias').value });
  if (!res.ok) showError(res.error);
  await refresh({ keepDestination: true });
}

// Permission requests: call chrome.permissions.* first thing in the handler
// (no await before it) so the user gesture is preserved. The popup may close
// while the browser prompt is shown; the worker reconciles on
// permissions.onAdded regardless.
function onGrantSite() {
  showError(null);
  const pattern = view && view.site.pattern;
  if (!pattern) return;
  chrome.permissions.request({ origins: [pattern] }).then(
    (granted) => { if (!granted) showError('permission-denied'); return refresh({ keepDestination: true }); },
    () => showError('permission-denied')
  );
}

function onRevokeSite() {
  showError(null);
  const pattern = view && view.site.pattern;
  if (!pattern) return;
  chrome.permissions.remove({ origins: [pattern] }).then(
    () => refresh({ keepDestination: true }),
    () => showError('internal-error')
  );
}

function onGrantBroad() {
  showError(null);
  if (!$('broad-confirm').checked) return;
  chrome.permissions.request({ origins: BROAD_ORIGINS }).then(
    (granted) => { if (!granted) showError('permission-denied'); return refresh({ keepDestination: true }); },
    () => showError('permission-denied')
  );
}

function onRevokeBroad() {
  showError(null);
  chrome.permissions.remove({ origins: BROAD_ORIGINS }).then(
    () => refresh({ keepDestination: true }),
    () => showError('internal-error')
  );
}

async function main() {
  $('route-form').addEventListener('submit', onSetRoute);
  $('toggle').addEventListener('click', onToggle);
  $('clear').addEventListener('click', onClear);
  $('pause').addEventListener('click', onPause);
  $('new-window').addEventListener('click', onNewWindow);
  $('save-alias').addEventListener('click', onSaveAlias);
  $('destination').addEventListener('change', syncAliasField);
  $('grant-site').addEventListener('click', onGrantSite);
  $('revoke-site').addEventListener('click', onRevokeSite);
  $('grant-broad').addEventListener('click', onGrantBroad);
  $('revoke-broad').addEventListener('click', onRevokeBroad);
  $('block-site').addEventListener('click', () => onSiteList('block', true));
  $('unblock-site').addEventListener('click', () => onSiteList('block', false));
  $('allow-site').addEventListener('click', () => onSiteList('allow', true));
  $('disallow-site').addEventListener('click', () => onSiteList('allow', false));
  $('broad-confirm').addEventListener('change', () => { $('grant-broad').disabled = !$('broad-confirm').checked; });
  $('open-options').addEventListener('click', () => chrome.runtime.openOptionsPage());
  for (const input of document.querySelectorAll('input[name="scope"]')) {
    input.addEventListener('change', () => { showError(null); renderForm({ keepDestination: true }); });
  }
  for (const input of document.querySelectorAll('input[name="mode"]')) {
    input.addEventListener('change', () => {
      $('reuse-warning').hidden = document.querySelector('input[name="mode"]:checked').value !== 'reuse-tab';
    });
  }

  let tab;
  try {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  } catch {
    tab = null;
  }
  if (!tab || !Number.isInteger(tab.id)) {
    setStatus(errorText('invalid-tab'), 'warn');
    $('route-form').hidden = true;
    return;
  }
  tabId = tab.id;
  // Default the scope to whichever rule already governs this tab.
  const res = await send('getPopupState', { tabId });
  if (res.ok && !res.tabRule && res.windowRule) {
    document.querySelector('input[name="scope"][value="window"]').checked = true;
  }
  await refresh();
}

main();
