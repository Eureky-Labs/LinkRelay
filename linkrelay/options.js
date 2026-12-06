/* Settings page: language, defaults, routes, window names, site access and lists, menu and keys. */

import { createTranslator } from './lib/i18n.js';
import { statusText, errorText } from './lib/messages.js';
import {
  $, send, el, loadLanguage, translateDocument, fillLanguageSelect, bindLanguageSelect, fillVersionLine, windowName, reveal
} from './lib/page.js';
import { icon, decorateIcons } from './lib/icons.js';
import { ICON_COLORS, toolbarMarkPath } from './lib/appearance.js';
import { IS_FIREFOX, IS_MAC, applyIconColor as showIconColor, loadIconColor } from './lib/page.js';
import { menuPermission } from './lib/permissions.js';

const BROAD_ORIGINS = ['http://*/*', 'https://*/*'];
const SITE_LIST_NAMES = ['block', 'allow', 'links', 'auto'];
let t = createTranslator('en');
let language = null;
let view = null;
let iconColor = 'blue';
let iconStyle = 'tile';

function showError(code) {
  $('error').hidden = !code;
  $('error').textContent = code ? errorText(code, t) : '';
}

function button(key, onClick, extra = '') {
  return el('button', { text: t(key), class: `btn ${extra}`.trim(), attrs: { type: 'button' }, on: { click: onClick } });
}

async function act(type, payload) {
  showError(null);
  const res = await send(type, payload);
  if (!res.ok) showError(res.error);
  await refresh();
  return res;
}

function howText(rule) {
  const parts = [t(rule.mode === 'reuse-tab' ? 'how.reuse' : 'how.newTab')];
  parts.push(t(rule.activateTargetTab ? 'how.activate' : 'how.background'));
  if (rule.focusTargetWindow) parts.push(t('how.focus'));
  return parts.join(' · ');
}

// -------------------------------------------------------------------- render

function renderRules() {
  const list = $('rules');
  list.hidden = view.rules.length === 0;
  $('no-rules').hidden = view.rules.length > 0;
  $('clear-all').disabled = view.rules.length === 0;
  list.replaceChildren(...view.rules.map((rule) => {
    const sourceWindow = windowName(t, rule.sourceNumber, rule.sourceAlias);
    const source = t(rule.scope === 'tab' ? 'route.fromTab' : 'route.fromWindow', { window: sourceWindow });
    let state;
    let tone = '';
    if (rule.problem) { state = statusText(rule.problem, t); tone = 'warn'; }
    else if (rule.exception) state = t('route.state.leftOut');
    else if (!rule.enabled) state = t('route.state.off');
    else if (view.paused) { state = t('route.state.paused'); tone = 'warn'; }
    else { state = t('route.state.on'); tone = 'on'; }
    const toggleKey = rule.exception ? 'route.includeTab' : rule.enabled ? 'route.turnOff' : 'route.turnOn';
    return el('li', {},
      el('div', { class: 'grow' },
        el('p', { class: 'route__line' },
          el('span', { text: source }),
          el('span', { class: 'route__to', text: t('route.to') }),
          el('span', { text: windowName(t, rule.targetNumber, rule.targetAlias) })),
        el('p', { class: 'route__how', text: rule.exception ? t('state.tabException.body') : howText(rule) })),
      el('span', { class: 'chip', text: state, attrs: { 'data-tone': tone } }),
      el('div', { class: 'actions' },
        button(toggleKey, () => act('setRuleEnabled', { ruleId: rule.id, enabled: !rule.enabled })),
        button('route.remove', () => act('clearRoute', { ruleId: rule.id }), 'btn--text btn--danger')));
  }));
}

function renderWindows() {
  $('window-list').replaceChildren(...view.windows.map((w) => {
    const id = `alias-${w.id}`;
    const input = el('input', { attrs: { type: 'text', id, maxlength: '40', autocomplete: 'off', spellcheck: 'false' } });
    input.value = w.alias;
    const save = () => act('setAlias', { windowId: w.id, alias: input.value });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    return el('li', {},
      el('label', { class: 'grow', attrs: { for: id } },
        el('span', { class: 'route__line', text: t('window.label', { n: w.number ?? '?' }) }),
        el('span', { class: 'route__how', text: t.count('tabs', w.tabCount) })),
      el('div', { class: 'add-row' }, input, button('common.save', save)));
  }));
}

function renderOrigins() {
  const specific = view.origins.filter((o) => !BROAD_ORIGINS.includes(o));
  $('origins').hidden = specific.length === 0;
  $('no-origins').hidden = view.origins.length > 0;
  $('origins').replaceChildren(...specific.map((origin) => el('li', {},
    el('span', { class: 'grow' }, el('code', { text: origin })),
    button('common.remove', () => {
      showError(null);
      chrome.permissions.remove({ origins: [origin] }).then(refresh, () => showError('internal-error'));
    }, 'btn--text btn--danger'))));
  $('broad-on').hidden = !view.broad;
  $('broad-confirm-row').hidden = view.broad;
  $('grant-broad').hidden = view.broad;
  $('revoke-broad').hidden = !view.broad;
  $('grant-broad').disabled = !$('broad-confirm').checked;
}

function renderSiteLists() {
  const lists = view.sites;
  for (const input of document.querySelectorAll('input[name="site-mode"]')) input.checked = input.value === lists.mode;
  $('allow-unused').hidden = lists.mode === 'allowlist';
  for (const name of SITE_LIST_NAMES) {
    const ul = $(`${name}-list`);
    ul.hidden = lists[name].length === 0;
    $(`no-${name}`).hidden = lists[name].length > 0;
    ul.replaceChildren(...lists[name].map((entry) => el('li', {},
      el('span', { class: 'grow' }, el('code', { text: entry })),
      button('common.remove', () => act('removeSite', { list: name, entry }), 'btn--text btn--danger'))));
  }
}

/** "The other window" for the always-open lists: automatic, or one window. */
function renderListWindow() {
  const select = $('list-window');
  const options = [el('option', { text: t('always.window.auto'), attrs: { value: '' } })];
  for (const w of view.windows) {
    options.push(el('option', { text: windowName(t, w.number, w.alias), attrs: { value: String(w.id) } }));
  }
  select.replaceChildren(...options);
  select.value = view.listWindowId === null ? '' : String(view.listWindowId);
  $('quick-click').checked = view.quickClick === true;
}

function renderMenu() {
  $('menu-status').textContent = t(view.contextMenu ? 'menu.on' : 'menu.off');
  $('menu-status').dataset.tone = view.contextMenu ? 'on' : '';
  $('grant-menu').hidden = view.contextMenu;
  $('revoke-menu').hidden = !view.contextMenu;
}

/** Icon color choices: the tiled mark in each colorway, blue first (the default). */
function renderSwatches() {
  for (const input of document.querySelectorAll('input[name="icon-style"]')) input.checked = input.value === iconStyle;
  $('swatches').replaceChildren(...ICON_COLORS.map((color) => {
    const input = el('input', { attrs: { type: 'radio', name: 'icon-color', value: color, checked: color === iconColor } });
    input.addEventListener('change', async () => {
      showError(null);
      const res = await send('setIconColor', { iconColor: color });
      if (!res.ok) { showError(res.error); return; }
      iconColor = res.iconColor;
      showIconColor(iconColor, iconStyle);
    });
    return el('label', { class: 'swatch' },
      input,
      el('img', { attrs: { src: toolbarMarkPath(color, iconStyle), alt: '', width: 44, height: 44 } }),
      el('span', { class: 'swatch__name', text: t(`iconColor.${color}`) }),
      color === 'blue' ? el('span', { class: 'swatch__note', text: t('iconColor.default') }) : null);
  }));
}

function renderDefaults() {
  for (const input of document.querySelectorAll('input[name="mode"]')) input.checked = input.value === view.prefs.mode;
  $('activate').checked = view.prefs.activateTargetTab;
  $('focus').checked = view.prefs.focusTargetWindow;
}

async function renderKeys() {
  let commands = [];
  try { commands = await chrome.commands.getAll(); } catch { /* keep "Not set" */ }
  const key = (name) => {
    const c = commands.find((x) => x.name === name);
    return c && c.shortcut ? el('kbd', { text: c.shortcut }) : document.createTextNode(t('keys.none'));
  };
  $('key-open').replaceChildren(key('_execute_action'));
  $('key-pause').replaceChildren(key('toggle-pause'));
}

function render() {
  $('status').textContent = view.paused ? statusText('paused', t) : t.count('routes.count', view.rules.length);
  $('pause').replaceChildren(icon(view.paused ? 'play' : 'pause'), el('span', { text: t(view.paused ? 'common.resume' : 'common.pauseAll') }));
  $('pause').setAttribute('aria-pressed', String(view.paused));
  renderRules();
  renderWindows();
  renderOrigins();
  renderSiteLists();
  renderListWindow();
  renderMenu();
  renderKeys();
}

async function refresh() {
  const res = await send('getOptionsState');
  if (!res.ok) {
    $('status').textContent = errorText(res.error, t);
    return;
  }
  view = res;
  render();
}

function applyLanguage(nextT, nextLanguage) {
  t = nextT;
  language = nextLanguage;
  translateDocument(t);
  decorateIcons();
  fillLanguageSelect($('language'), language, t);
  fillVersionLine($('version'), t);
  $('saved').textContent = '';
  renderSwatches();
  if (view) render();
}

// ---------------------------------------------------------------- section nav

function trackSections() {
  const links = [...document.querySelectorAll('.settings__nav a')];
  const mark = (id) => {
    for (const a of links) {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (visible.length) mark(visible[0].target.id);
  }, { rootMargin: '-80px 0px -60% 0px' });
  for (const a of links) {
    const section = document.getElementById(a.getAttribute('href').slice(1));
    if (section) observer.observe(section);
  }
  mark((location.hash || '#general').slice(1));
}

// ---------------------------------------------------------------------- main

function bind() {
  $('pause').addEventListener('click', () => act('setPaused', { paused: !view.paused }));
  $('clear-all').addEventListener('click', () => act('clearAll'));
  $('broad-confirm').addEventListener('change', () => { $('grant-broad').disabled = !$('broad-confirm').checked; });
  // Permission requests first in the handler: they need the user gesture.
  $('grant-broad').addEventListener('click', () => {
    showError(null);
    if (!$('broad-confirm').checked) return;
    chrome.permissions.request({ origins: BROAD_ORIGINS }).then(
      (granted) => { if (!granted) showError('permission-denied'); return refresh(); },
      () => showError('permission-denied')
    );
  });
  $('revoke-broad').addEventListener('click', () => {
    showError(null);
    chrome.permissions.remove({ origins: BROAD_ORIGINS }).then(refresh, () => showError('internal-error'));
  });
  // Chrome and Edge: the menu is an optional permission, asked for on click.
  // Firefox: the permission is held from install; a setting turns it on.
  $('grant-menu').addEventListener('click', () => {
    showError(null);
    if (view && view.menuSwitch === 'setting') return act('setMenuEnabled', { enabled: true });
    chrome.permissions.request({ permissions: [menuPermission(chrome)] }).then(
      (granted) => { if (!granted) showError('permission-denied'); return refresh(); },
      () => showError('permission-denied')
    );
  });
  $('revoke-menu').addEventListener('click', () => {
    showError(null);
    if (view && view.menuSwitch === 'setting') return act('setMenuEnabled', { enabled: false });
    chrome.permissions.remove({ permissions: [menuPermission(chrome)] }).then(refresh, () => showError('internal-error'));
  });
  $('change-keys').addEventListener('click', () => {
    // Firefox (137+) opens its own shortcut manager; Chrome and Edge have a page for it.
    if (typeof chrome.commands.openShortcutSettings === 'function') chrome.commands.openShortcutSettings().catch(() => {});
    else chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }).catch(() => {});
  });

  // Defaults save as soon as they change.
  $('defaults').addEventListener('change', async () => {
    const prefs = {
      mode: document.querySelector('input[name="mode"]:checked').value,
      activateTargetTab: $('activate').checked,
      focusTargetWindow: $('focus').checked
    };
    const res = await send('setPreferences', { prefs });
    $('saved').textContent = res.ok ? t('common.saved') : errorText(res.error, t);
    $('saved').dataset.tone = res.ok ? 'on' : '';
  });
  $('defaults').addEventListener('submit', (e) => e.preventDefault());

  for (const input of document.querySelectorAll('input[name="site-mode"]')) {
    input.addEventListener('change', () => act('setSiteMode', { mode: input.value }));
  }
  for (const name of SITE_LIST_NAMES) {
    $(`${name}-form`).addEventListener('submit', async (event) => {
      event.preventDefault();
      showError(null);
      const res = await send('addSite', { list: name, entry: $(`${name}-entry`).value });
      if (!res.ok) {
        showError(res.error);
        return;
      }
      $(`${name}-entry`).value = '';
      await refresh();
    });
  }
  $('list-window').addEventListener('change', (e) => {
    const value = e.target.value;
    act('setListWindow', { windowId: value === '' ? null : Number(value) });
  });
  $('quick-click').addEventListener('change', (e) => act('setQuickClick', { enabled: e.target.checked }));
  bindLanguageSelect($('language'), applyLanguage);
  for (const input of document.querySelectorAll('input[name="icon-style"]')) {
    input.addEventListener('change', async () => {
      showError(null);
      const res = await send('setIconStyle', { iconStyle: input.value });
      if (!res.ok) { showError(res.error); return; }
      iconStyle = res.iconStyle;
      showIconColor(iconColor, iconStyle);
      renderSwatches();
    });
  }
  chrome.permissions.onAdded.addListener(refresh);
  chrome.permissions.onRemoved.addListener(refresh);
}

async function main() {
  // Firefox asks for no menu permission (it is held from install); say so.
  if (IS_FIREFOX) document.querySelector('[data-i18n="menu.note"]')?.setAttribute('data-i18n', 'menu.noteFirefox');
  if (IS_MAC) $('quick-click-label').setAttribute('data-i18n', 'keys.quickClickMac');
  bind();
  try {
    ({ iconColor, iconStyle } = await loadIconColor());
    const lang = await loadLanguage();
    applyLanguage(createTranslator(lang.locale), lang);
    await refresh();
    if (view) renderDefaults();
    trackSections();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } finally {
    reveal();
  }
}

main();
