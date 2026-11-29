/*
 * Service worker entry point. All listeners are registered synchronously at
 * top level (required for MV3 event-driven wake-up); each handler awaits the
 * controller's asynchronous initialization before acting. No state is kept in
 * worker globals beyond what can be rebuilt from chrome.storage.session.
 */

import { createController } from './lib/controller.js';
import { menusApi } from './lib/permissions.js';

const controller = createController(chrome);

function run(task) {
  task().catch(() => {
    // Swallow: event handlers must never throw into the browser. Failures
    // surface to the user through badge/popup status, not logs of URLs.
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  controller.handleMessage(message, sender).then(
    (response) => sendResponse(response),
    () => sendResponse({ ok: false, error: 'internal-error' })
  );
  return true; // async response
});

chrome.runtime.onInstalled.addListener((details) => {
  run(() => controller.onFreshSession());
  // First install only (not updates or reloads): open the three-step guide.
  if (details && details.reason === 'install') {
    run(() => chrome.tabs.create({ url: chrome.runtime.getURL('welcome.html') }));
  }
});
chrome.runtime.onStartup.addListener(() => run(() => controller.onFreshSession()));

chrome.tabs.onRemoved.addListener((tabId) => run(() => controller.onTabRemoved(tabId)));
chrome.tabs.onAttached.addListener((tabId) => run(() => controller.onTabMoved(tabId)));
chrome.tabs.onDetached.addListener((tabId) => run(() => controller.onTabMoved(tabId)));
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => run(() => controller.onTabUpdated(tabId, changeInfo)));
chrome.tabs.onCreated.addListener((tab) => run(() => controller.onTabCreated(tab.id)));
chrome.tabs.onActivated.addListener(({ tabId }) => run(() => controller.onTabActivated(tabId)));
chrome.windows.onRemoved.addListener((windowId) => run(() => controller.onWindowRemoved(windowId)));
chrome.windows.onFocusChanged.addListener((windowId) => run(() => controller.onWindowFocused(windowId)));

// FR-16: the menu permission (`contextMenus`, or `menus` in Firefox) is
// optional, so the API only exists once granted. Register the click listener
// at top level when available, and again right after the permission is
// granted while this worker lives.
let menuListening = false;
function listenForMenuClicks() {
  const menus = menusApi(chrome);
  if (menuListening || !menus) return;
  menus.onClicked.addListener((info, tab) => run(() => controller.onMenuClicked(info, tab)));
  menuListening = true;
}
listenForMenuClicks();

chrome.permissions.onAdded.addListener(() => {
  listenForMenuClicks();
  run(() => controller.onPermissionsChanged());
});
chrome.permissions.onRemoved.addListener(() => run(() => controller.onPermissionsChanged()));

chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-pause') run(() => controller.togglePause());
});

// Start initialization (permission/registration/state reconciliation) on
// every worker start, including wake-ups after suspension.
run(() => controller.ready());
