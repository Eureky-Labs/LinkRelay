/*
 * User-facing status and error text, keyed by internal codes. The words live
 * in lib/locales/; these maps only connect a code to its string key.
 */

const STATUS_KEYS = Object.freeze({
  'ok': 'status.ok',
  'no-route': 'status.noRoute',
  'paused': 'status.paused',
  'disabled': 'status.disabled',
  'tab-exception': 'status.tabException',
  'target-closed': 'status.targetClosed',
  'target-invalid': 'status.targetInvalid',
  'same-window': 'status.sameWindow',
  'no-permission': 'status.noPermission',
  'unsupported-page': 'status.unsupportedPage',
  'not-ready': 'status.notReady',
  'site-blocked': 'status.siteBlocked',
  'site-not-allowed': 'status.siteNotAllowed',
  'auto-site': 'status.autoSite'
});

const ERROR_KEYS = Object.freeze({
  'no-destination': 'error.noDestination',
  'target-closed': 'error.targetClosed',
  'target-invalid': 'error.targetInvalid',
  'same-window': 'error.sameWindow',
  'invalid-scope': 'error.invalidScope',
  'invalid-mode': 'error.invalidMode',
  'invalid-tab': 'error.invalidTab',
  'invalid-window': 'error.invalidWindow',
  'no-route': 'error.noRoute',
  'unsupported-page': 'error.unsupportedPage',
  'create-window-failed': 'error.createWindowFailed',
  'permission-denied': 'error.permissionDenied',
  'invalid-site': 'error.invalidSite',
  'invalid-list': 'error.invalidList',
  'too-many-sites': 'error.tooManySites',
  'invalid-language': 'error.invalidLanguage',
  'invalid-icon-color': 'error.invalidIconColor',
  'invalid-icon-style': 'error.invalidIconStyle',
  'internal-error': 'error.internalError',
  'no-response': 'error.noResponse'
});

export const STATUS_CODES = Object.freeze(Object.keys(STATUS_KEYS));
export const ERROR_CODES = Object.freeze(Object.keys(ERROR_KEYS));

export function statusText(code, t) {
  return t(STATUS_KEYS[code] || STATUS_KEYS['no-route']);
}

export function errorText(code, t) {
  return t(ERROR_KEYS[code] || ERROR_KEYS['internal-error']);
}
