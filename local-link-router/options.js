/* Options page: manage multiple rules, aliases, site access and defaults. */

import { statusText, errorText } from './lib/messages.js';

const BROAD_ORIGINS = ['http://*/*', 'https://*/*'];
const $ = (id) => document.getElementById(id);
let view = null;

async function send(type, payload = {}) {
  try {
    return (await chrome.runtime.sendMessage({ type, ...payload })) || { ok: false, error: 'no-response' };
  } catch {
    return { ok: false, error: 'no-response' };
  }
}

function showError(code) {
  $('error').hidden = !code;
  $('error').textContent = code ? errorText(code) : '';
}

function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function button(text, onClick) {
  const b = el('button', text, { type: 'button' });
  b.addEventListener('click', onClick);
  return b;
}

function withAlias(label, alias) {
  return alias ? `${label} “${alias}”` : label;
}

function renderRules() {
  const body = $('rules');
  body.replaceChildren();
  $('no-rules').hidden = view.rules.length > 0;
  $('clear-all').disabled = view.rules.length === 0;
  for (const rule of view.rules) {
    const tr = el('tr');
    tr.append(el('td', `${rule.scope === 'tab' ? 'Tab' : 'Window'} — ${withAlias(rule.sourceLabel, rule.sourceAlias)}`));
    tr.append(el('td', withAlias(rule.targetLabel, rule.targetAlias)));
    const behavior = [
      rule.mode === 'reuse-tab' ? 'Reuse dedicated tab' : 'New tab',
      rule.activateTargetTab ? 'activate tab' : 'background tab',
      rule.focusTargetWindow ? 'focus window' : 'keep focus'
    ].join(', ');
    tr.append(el('td', behavior));
    let status;
    if (rule.problem) status = statusText(rule.problem);
    else if (rule.exception) status = 'Tab excluded from window route';
    else if (!rule.enabled) status = 'Disabled';
    else if (view.paused) status = 'Paused';
    else status = 'Enabled';
    tr.append(el('td', status));
    const actions = el('td');
    actions.append(button(rule.exception ? 'Remove exception' : rule.enabled ? 'Disable' : 'Enable', async () => {
      showError(null);
      const res = await send('setRuleEnabled', { ruleId: rule.id, enabled: !rule.enabled });
      if (!res.ok) showError(res.error);
      await refresh();
    }));
    actions.append(document.createTextNode(' '));
    actions.append(button('Delete', async () => {
      showError(null);
      const res = await send('clearRoute', { ruleId: rule.id });
      if (!res.ok) showError(res.error);
      await refresh();
    }));
    tr.append(actions);
    body.append(tr);
  }
}

function renderWindows() {
  const list = $('windows');
  list.replaceChildren();
  for (const w of view.windows) {
    const li = el('li');
    const id = `alias-${w.id}`;
    li.append(el('label', `${w.label} (${w.tabCount} tab${w.tabCount === 1 ? '' : 's'})`, { for: id }));
    const input = el('input', undefined, { type: 'text', id, maxlength: '40' });
    input.value = w.alias;
    li.append(input);
    li.append(button('Save', async () => {
      showError(null);
      const res = await send('setAlias', { windowId: w.id, alias: input.value });
      if (!res.ok) showError(res.error);
      await refresh();
    }));
    list.append(li);
  }
}

function renderOrigins() {
  const list = $('origins');
  list.replaceChildren();
  const specific = view.origins.filter((o) => !BROAD_ORIGINS.includes(o));
  $('no-origins').hidden = view.origins.length > 0;
  for (const origin of specific) {
    const li = el('li');
    li.append(el('code', origin));
    li.append(button('Revoke', () => {
      showError(null);
      chrome.permissions.remove({ origins: [origin] }).then(refresh, () => showError('internal-error'));
    }));
    list.append(li);
  }
  $('grant-broad').hidden = view.broad;
  $('revoke-broad').hidden = !view.broad;
  $('grant-broad').disabled = !$('broad-confirm').checked;
}

function renderSiteLists() {
  const lists = view.sites;
  const mode = document.querySelector(`input[name="site-mode"][value="${lists.mode}"]`);
  if (mode) mode.checked = true;
  for (const name of ['block', 'allow']) {
    const ul = $(`${name}-list`);
    ul.replaceChildren();
    $(`no-${name}`).hidden = lists[name].length > 0;
    for (const host of lists[name]) {
      const li = el('li');
      li.append(el('code', host));
      li.append(document.createTextNode(' '));
      li.append(button('Remove', async () => {
        showError(null);
        const res = await send('removeSite', { list: name, entry: host });
        if (!res.ok) showError(res.error);
        await refresh();
      }));
      ul.append(li);
    }
  }
}

function renderMenu() {
  $('menu-status').textContent = view.contextMenu ? 'Context menu items are enabled.' : 'Context menu items are off.';
  $('grant-menu').hidden = view.contextMenu;
  $('revoke-menu').hidden = !view.contextMenu;
}

function renderDefaults() {
  document.querySelector(`input[name="mode"][value="${view.prefs.mode}"]`).checked = true;
  $('activate').checked = view.prefs.activateTargetTab;
  $('focus').checked = view.prefs.focusTargetWindow;
}

async function refresh() {
  const res = await send('getOptionsState');
  if (!res.ok) {
    $('status').textContent = errorText(res.error);
    return;
  }
  view = res;
  $('status').textContent = view.paused ? statusText('paused') : `${view.rules.length} route(s) configured.`;
  $('pause').textContent = view.paused ? 'Resume' : 'Pause';
  $('pause').setAttribute('aria-pressed', String(view.paused));
  renderRules();
  renderWindows();
  renderOrigins();
  renderSiteLists();
  renderMenu();
}

function main() {
  $('pause').addEventListener('click', async () => {
    const res = await send('setPaused', { paused: !view.paused });
    if (!res.ok) showError(res.error);
    await refresh();
  });
  $('clear-all').addEventListener('click', async () => {
    const res = await send('clearAll');
    if (!res.ok) showError(res.error);
    await refresh();
  });
  $('broad-confirm').addEventListener('change', () => { $('grant-broad').disabled = !$('broad-confirm').checked; });
  $('grant-broad').addEventListener('click', () => {
    showError(null);
    if (!$('broad-confirm').checked) return;
    chrome.permissions.request({ origins: BROAD_ORIGINS }).then(
      (granted) => { if (!granted) showError('permission-denied'); return refresh(); },
      () => showError('permission-denied')
    );
  });
  $('revoke-broad').addEventListener('click', () => {
    chrome.permissions.remove({ origins: BROAD_ORIGINS }).then(refresh, () => showError('internal-error'));
  });
  $('defaults').addEventListener('submit', async (event) => {
    event.preventDefault();
    const prefs = {
      mode: document.querySelector('input[name="mode"]:checked').value,
      activateTargetTab: $('activate').checked,
      focusTargetWindow: $('focus').checked
    };
    const res = await send('setPreferences', { prefs });
    $('saved').textContent = res.ok ? 'Saved.' : errorText(res.error);
  });
  for (const input of document.querySelectorAll('input[name="site-mode"]')) {
    input.addEventListener('change', async () => {
      showError(null);
      const res = await send('setSiteMode', { mode: input.value });
      if (!res.ok) showError(res.error);
      await refresh();
    });
  }
  for (const name of ['block', 'allow']) {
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
  // Permission request first in the handler: it needs the user gesture.
  $('grant-menu').addEventListener('click', () => {
    showError(null);
    chrome.permissions.request({ permissions: ['contextMenus'] }).then(
      (granted) => { if (!granted) showError('permission-denied'); return refresh(); },
      () => showError('permission-denied')
    );
  });
  $('revoke-menu').addEventListener('click', () => {
    showError(null);
    chrome.permissions.remove({ permissions: ['contextMenus'] }).then(refresh, () => showError('internal-error'));
  });
  chrome.permissions.onAdded.addListener(refresh);
  chrome.permissions.onRemoved.addListener(refresh);
  refresh().then(() => { if (view) renderDefaults(); });
}

main();
