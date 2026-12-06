/*
 * Popup UI. All rule mutations go through the service worker (single writer).
 * Permission requests are made here, directly inside click handlers, because
 * chrome.permissions.request requires a user gesture. Everything rendered uses
 * textContent / DOM APIs; no innerHTML.
 *
 * Flow: the state card says what happens on this tab. Below it, the panel for
 * the chosen scope is one of: the setup form (no route yet), the route summary
 * (route set), or the follow/exception panel (this tab and its window route).
 */

import { createTranslator } from './lib/i18n.js';
import { errorText } from './lib/messages.js';
import { $, send, el, loadLanguage, loadIconColor, translateDocument, windowName, hostFromPattern, reveal } from './lib/page.js';
import { icon, decorateIcons } from './lib/icons.js';

let t = createTranslator('en');
let view = null; // last popup state from the worker
let tabId = null;
let scope = 'tab';
let editing = false; // changing an existing route
let chosen = null; // destination window id picked in the form
let formDirty = false; // the user changed an option in the form

// ------------------------------------------------------------------ helpers

function showError(code) {
  const box = $('error');
  box.hidden = !code;
  box.textContent = code ? errorText(code, t) : '';
}

function ruleFor(s) {
  if (!view) return null;
  return s === 'tab' ? view.tabRule : view.windowRule;
}

function destName(windowId) {
  const d = view && view.destinations.find((x) => x.id === windowId);
  return d ? windowName(t, d.number, d.alias) : t('window.unknown');
}

function host() {
  return view.site.host || hostFromPattern(view.site.pattern);
}

function unsupported() {
  return view.site.access === 'unsupported';
}

/** "New tab · Switch to it · …"; withMode false leaves out the opening mode (shown on its own). */
function howText(settings, withMode = true) {
  const parts = withMode ? [t(settings.mode === 'reuse-tab' ? 'how.reuse' : 'how.newTab')] : [];
  parts.push(t(settings.activateTargetTab ? 'how.activate' : 'how.background'));
  if (settings.focusTargetWindow) parts.push(t('how.focus'));
  return parts.join(' · ');
}

function setButton(button, text, onClick) {
  button.textContent = text;
  button.onclick = onClick;
  button.hidden = false;
}

// --------------------------------------------------------------- state card

function stateCard() {
  const code = view.paused ? 'paused' : view.effective.code;
  const eff = view.effective.scope === 'tab' ? view.tabRule : view.effective.scope === 'window' ? view.windowRule : null;
  const target = eff ? destName(eff.targetWindowId) : t('window.unknown');
  if (code === 'paused') {
    return { tone: 'paused', key: 'paused', action: [t('common.resume'), onPause] };
  }
  if (unsupported()) return { tone: 'idle', key: 'unsupported' };
  switch (code) {
    case 'ok': return { tone: 'on', key: 'ok', params: { window: target } };
    case 'auto-site':
      return { tone: 'on', key: 'autoSite', params: { host: host() }, action: [t('site.unauto'), () => onSiteList('auto', false)] };
    case 'disabled': return { tone: 'idle', key: 'disabled' };
    case 'tab-exception': return { tone: 'idle', key: 'tabException' };
    case 'target-closed': return { tone: 'warn', key: 'targetClosed' };
    case 'target-invalid': return { tone: 'warn', key: 'targetInvalid' };
    case 'same-window': return { tone: 'warn', key: 'sameWindow' };
    case 'no-permission':
      return {
        tone: 'warn', key: 'noPermission', params: { host: host() },
        action: view.site.pattern ? [t('action.allowHost', { host: host() }), onGrantSite] : null
      };
    case 'not-ready': return { tone: 'warn', key: 'notReady', action: [t('action.reloadPage'), onReload] };
    case 'site-blocked':
      return { tone: 'warn', key: 'siteBlocked', params: { host: host() }, action: [t('action.turnBackOn'), () => onSiteList('block', false)] };
    case 'site-not-allowed':
      return { tone: 'warn', key: 'siteNotAllowed', params: { host: host() }, action: [t('action.allowSite'), () => onSiteList('allow', true)] };
    default: return { tone: 'idle', key: 'noRoute' };
  }
}

function renderState() {
  const card = stateCard();
  $('state').dataset.tone = card.tone;
  const dot = $('state').querySelector('.dot');
  if (card.tone === 'on') dot.replaceChildren(icon('check'));
  else if (card.tone === 'paused') dot.replaceChildren(icon('pause'));
  else dot.textContent = card.tone === 'warn' ? '!' : '';
  $('state-title').textContent = t(`state.${card.key}.title`, card.params);
  $('state-body').textContent = t(`state.${card.key}.body`, card.params);
  const action = $('state-action');
  action.hidden = true;
  if (card.action) setButton(action, card.action[0], card.action[1]);
}

// ------------------------------------------------------------------- panels

function panelMode() {
  const rule = ruleFor(scope);
  if (scope === 'tab' && view.tabRule && view.tabRule.exception) return 'exception';
  if (editing) return 'form';
  if (rule && !rule.targetClosed) return 'summary';
  if (scope === 'tab' && !view.tabRule && view.windowRule) return 'follow';
  if (unsupported() && !rule) return 'none';
  return 'form';
}

function renderSummary(rule) {
  const chip = $('summary-chip');
  chip.textContent = t(rule.enabled ? 'summary.on' : 'summary.off');
  chip.dataset.tone = rule.enabled && !view.paused ? 'on' : '';
  $('summary-dest').textContent = destName(rule.targetWindowId);
  $('summary-how').textContent = howText(rule);
  $('toggle').textContent = t(rule.enabled ? 'route.turnOff' : 'route.turnOn');
}

function renderFollow(mode) {
  const target = destName(view.windowRule.targetWindowId);
  const primary = $('follow-primary');
  const secondary = $('follow-secondary');
  if (mode === 'exception') {
    $('follow-title').textContent = t('exception.title');
    $('follow-body').textContent = t('exception.body', { window: target });
    setButton(primary, t('exception.include'), () => onSetEnabled('tab', true));
    secondary.hidden = true;
  } else {
    $('follow-title').textContent = t('follow.title');
    $('follow-body').textContent = t('follow.body', { window: target });
    setButton(primary, t('follow.leaveOut'), () => onSetEnabled('tab', false));
    setButton(secondary, t('follow.sendElsewhere'), () => { editing = true; render(); });
  }
}

function renderDestinations(rule) {
  const list = view.destinations;
  const ids = list.map((d) => d.id);
  if (!ids.includes(chosen)) {
    const focused = list.find((d) => d.focused);
    chosen = rule && ids.includes(rule.targetWindowId) ? rule.targetWindowId
      : ids.includes(view.newWindowId) ? view.newWindowId
        : focused ? focused.id : list.length ? list[0].id : null;
  }
  const box = $('dests');
  box.replaceChildren(...list.map((d) => {
    const meta = [t.count('tabs', d.tabCount)];
    if (d.focused) meta.push(t('dest.lastUsed'));
    const input = el('input', { attrs: { type: 'radio', name: 'dest', value: d.id, checked: d.id === chosen } });
    input.addEventListener('change', () => { chosen = d.id; showError(null); renderAlias(); });
    return el('label', { class: 'dest' },
      input,
      el('span', { class: 'dest__glyph', attrs: { 'aria-hidden': 'true' } }, el('span', { text: d.number ?? '' })),
      el('span', {},
        el('span', { class: 'dest__name', text: windowName(t, d.number, d.alias) }),
        el('span', { class: 'dest__meta', text: meta.join(' · ') })),
      el('span', { class: 'dest__tick', attrs: { 'aria-hidden': 'true' } }, icon('check')));
  }));
  $('no-dests').hidden = list.length > 0;
  renderAlias();
}

function renderAlias() {
  const d = view.destinations.find((x) => x.id === chosen);
  $('alias-block').hidden = !d;
  if (!d) return;
  $('alias-label').textContent = t('alias.label', { window: t('window.label', { n: d.number ?? '?' }) });
  $('alias').value = d.alias;
}

function readOptions() {
  return {
    mode: document.querySelector('input[name="mode"]:checked').value,
    activateTargetTab: $('activate').checked,
    focusTargetWindow: $('focus').checked
  };
}

function renderOptionsSummary() {
  const settings = readOptions();
  $('more-summary').textContent = howText(settings, false);
  $('reuse-warning').hidden = settings.mode !== 'reuse-tab';
}

function renderForm(rule) {
  if (!formDirty) {
    const settings = rule || view.prefs;
    document.querySelector(`input[name="mode"][value="${settings.mode}"]`).checked = true;
    $('activate').checked = settings.activateTargetTab;
    $('focus').checked = settings.focusTargetWindow;
  }
  renderOptionsSummary();
  renderDestinations(rule);
  $('window-note').hidden = !(scope === 'window' && !view.site.broad);
  $('set').replaceChildren(icon('check'), el('span', { text: t(rule ? 'form.update' : 'form.start') }));
  $('set').disabled = view.destinations.length === 0;
  const secondary = $('cancel-edit');
  if (editing) setButton(secondary, t('common.cancel'), onCancelEdit);
  else if (rule) setButton(secondary, t('route.remove'), onClear);
  else secondary.hidden = true;
}

function renderPanels() {
  const mode = panelMode();
  const rule = ruleFor(scope);
  $('summary').hidden = mode !== 'summary';
  $('follow').hidden = mode !== 'follow' && mode !== 'exception';
  $('route-form').hidden = mode !== 'form';
  if (mode === 'summary') renderSummary(rule);
  if (mode === 'follow' || mode === 'exception') renderFollow(mode);
  if (mode === 'form') renderForm(rule);
  // On a page that can never send links, only existing routes are worth a control.
  $('scope').hidden = unsupported() && !view.tabRule && !view.windowRule;
  $('tab-scope').disabled = unsupported() && !view.tabRule;
}

// --------------------------------------------------------------------- site

function renderSite() {
  const site = view.site;
  const section = $('site');
  section.hidden = unsupported() || !site.pattern;
  if (section.hidden) return;
  const h = host();
  $('site-host').textContent = h;
  const chip = $('site-chip');
  const kind = site.kind === 'broad' || site.kind === 'persistent' ? site.kind : 'temporary';
  chip.textContent = t(`site.chip.${kind}`);
  chip.dataset.tone = kind === 'temporary' ? '' : 'accent';
  $('site-note').textContent = t(`site.note.${kind}`, { host: h });
  $('grant-site').hidden = kind !== 'temporary';
  $('grant-site').textContent = t('site.grant', { host: h });
  $('revoke-site').hidden = kind !== 'persistent';

  for (const id of ['block-site', 'unblock-site', 'allow-site', 'disallow-site', 'auto-site', 'unauto-site']) $(id).hidden = true;
  const note = $('list-note');
  note.hidden = true;
  if (!site.host) return;
  const parts = [];
  if (site.blockedBy && site.blockedBy.length) {
    parts.push(t('site.blockedBy', { entries: site.blockedBy.join(', ') }));
    $('unblock-site').hidden = false;
  } else {
    $('block-site').hidden = false;
  }
  if (site.autoBy && site.autoBy.length) {
    parts.push(t('site.autoBy', { entries: site.autoBy.join(', ') }));
    $('unauto-site').hidden = false;
  } else if (!(site.blockedBy && site.blockedBy.length)) {
    $('auto-site').hidden = false;
  }
  if (site.listMode === 'allowlist') {
    if (site.allowedBy && site.allowedBy.length) {
      parts.push(t('site.allowedBy', { entries: site.allowedBy.join(', ') }));
      $('disallow-site').hidden = false;
    } else {
      parts.push(t('site.notListed'));
      $('allow-site').hidden = false;
    }
  }
  if (parts.length) {
    note.textContent = parts.join(' ');
    note.hidden = false;
  }
}

// ------------------------------------------------------------------- render

function render() {
  const pause = $('pause');
  pause.replaceChildren(icon(view.paused ? 'play' : 'pause'), el('span', { text: t(view.paused ? 'common.resume' : 'common.pauseAll') }));
  pause.setAttribute('aria-pressed', String(view.paused));
  for (const input of document.querySelectorAll('input[name="scope"]')) input.checked = input.value === scope;
  renderState();
  renderPanels();
  renderSite();
}

async function refresh() {
  const res = await send('getPopupState', { tabId });
  if (!res.ok) {
    $('state').dataset.tone = 'warn';
    $('state-title').textContent = errorText(res.error, t);
    $('state-body').textContent = '';
    for (const id of ['scope', 'summary', 'follow', 'route-form', 'site']) $(id).hidden = true;
    return;
  }
  view = res;
  render();
}

// ------------------------------------------------------------------ actions

async function act(type, payload, { keepEditing = false } = {}) {
  showError(null);
  const res = await send(type, payload);
  if (!res.ok) showError(res.error);
  else if (!keepEditing) { editing = false; formDirty = false; }
  await refresh();
  return res;
}

async function onSubmit(event) {
  event.preventDefault();
  if (chosen === null) {
    showError('no-destination');
    return;
  }
  await act('setRoute', { scope, tabId, targetWindowId: chosen, ...readOptions() });
}

function onSetEnabled(s, enabled) {
  return act('setRuleEnabled', { scope: s, tabId, enabled });
}

function onToggle() {
  const rule = ruleFor(scope);
  return onSetEnabled(scope, rule ? !rule.enabled : false);
}

function onClear() {
  return act('clearRoute', { scope, tabId });
}

function onCancelEdit() {
  editing = false;
  formDirty = false;
  chosen = null;
  showError(null);
  render();
}

function onPause() {
  return act('setPaused', { paused: !view.paused }, { keepEditing: true });
}

async function onNewWindow() {
  showError(null);
  const res = await send('createDestinationWindow');
  if (!res.ok) {
    showError(res.error);
    return;
  }
  chosen = res.windowId;
  await refresh();
}

function onSaveAlias() {
  return act('setAlias', { windowId: chosen, alias: $('alias').value }, { keepEditing: true });
}

function onSiteList(list, include) {
  return act('setSiteForTab', { tabId, list, include }, { keepEditing: true });
}

function onReload() {
  chrome.tabs.reload(tabId).then(() => window.close(), () => showError('invalid-tab'));
}

function openPage(path) {
  chrome.tabs.create({ url: chrome.runtime.getURL(path) }).then(() => window.close(), () => {});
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
    (granted) => { if (!granted) showError('permission-denied'); return refresh(); },
    () => showError('permission-denied')
  );
}

function onRevokeSite() {
  showError(null);
  const pattern = view && view.site.pattern;
  if (!pattern) return;
  chrome.permissions.remove({ origins: [pattern] }).then(() => refresh(), () => showError('internal-error'));
}

async function showShortcut() {
  try {
    const commands = await chrome.commands.getAll();
    const open = commands.find((c) => c.name === '_execute_action');
    if (!open || !open.shortcut) {
      $('shortcut').replaceChildren();
      return;
    }
    const sentence = t('footer.shortcut', { key: open.shortcut });
    $('shortcut').replaceChildren(
      el('kbd', { text: open.shortcut, attrs: { title: sentence, 'aria-hidden': 'true' } }),
      el('span', { class: 'visually-hidden', text: sentence }));
  } catch {
    $('shortcut').textContent = '';
  }
}

// --------------------------------------------------------------------- main

function bind() {
  $('route-form').addEventListener('submit', onSubmit);
  $('toggle').addEventListener('click', onToggle);
  $('edit').addEventListener('click', () => { editing = true; formDirty = false; chosen = null; render(); });
  $('clear').addEventListener('click', onClear);
  $('pause').addEventListener('click', onPause);
  $('new-window').addEventListener('click', onNewWindow);
  $('save-alias').addEventListener('click', onSaveAlias);
  $('grant-site').addEventListener('click', onGrantSite);
  $('revoke-site').addEventListener('click', onRevokeSite);
  $('block-site').addEventListener('click', () => onSiteList('block', true));
  $('unblock-site').addEventListener('click', () => onSiteList('block', false));
  $('auto-site').addEventListener('click', () => onSiteList('auto', true));
  $('unauto-site').addEventListener('click', () => onSiteList('auto', false));
  $('allow-site').addEventListener('click', () => onSiteList('allow', true));
  $('disallow-site').addEventListener('click', () => onSiteList('allow', false));
  $('allow-all').addEventListener('click', () => openPage('options.html#access'));
  $('open-options').addEventListener('click', () => chrome.runtime.openOptionsPage());
  $('open-guide').addEventListener('click', () => openPage('welcome.html'));
  for (const input of document.querySelectorAll('input[name="scope"]')) {
    input.addEventListener('change', () => {
      scope = input.value;
      editing = false;
      formDirty = false;
      chosen = null;
      showError(null);
      render();
    });
  }
  for (const input of document.querySelectorAll('input[name="mode"], #activate, #focus')) {
    input.addEventListener('change', () => { formDirty = true; renderOptionsSummary(); });
  }
}

async function main() {
  bind();
  try {
    const [language] = await Promise.all([loadLanguage(), loadIconColor()]);
    t = createTranslator(language.locale);
    translateDocument(t);
    decorateIcons();
    showShortcut();

    let tab;
    try {
      [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    } catch {
      tab = null;
    }
    if (!tab || !Number.isInteger(tab.id)) {
      $('state').dataset.tone = 'warn';
      $('state-title').textContent = errorText('invalid-tab', t);
      for (const id of ['scope', 'route-form', 'site']) $(id).hidden = true;
      return;
    }
    tabId = tab.id;
    const first = await send('getPopupState', { tabId });
    // Start on whichever rule already governs this tab.
    if (first.ok && !first.tabRule && first.windowRule) scope = 'window';
    if (first.ok && first.site && first.site.access === 'unsupported' && !first.tabRule) scope = 'window';
    await refresh();
  } finally {
    reveal();
  }
}

main();
