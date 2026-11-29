/* User-facing status and error text, keyed by internal codes. */

export const STATUS_TEXT = Object.freeze({
  'ok': 'Routing active on this page',
  'no-route': 'No route for this tab',
  'paused': 'Paused — all links behave normally',
  'disabled': 'Route disabled',
  'tab-exception': 'Disabled for this tab (exception to the window route)',
  'target-closed': 'Destination window was closed — choose a new destination',
  'target-invalid': 'Destination window is unavailable',
  'same-window': 'Destination is the source window — choose another window',
  'no-permission': 'Site access missing — links on this page behave normally',
  'unsupported-page': 'This page cannot be routed (browser or non-HTTP(S) page)',
  'not-ready': 'Route set, but not yet active on this page (reload or reopen the popup)',
  'site-blocked': 'Routing is turned off for this site — links behave normally',
  'site-not-allowed': 'This site is not on the allowlist — links behave normally'
});

export const ERROR_TEXT = Object.freeze({
  'no-destination': 'Choose a destination window first.',
  'target-closed': 'The destination window no longer exists. Choose another one.',
  'target-invalid': 'That window cannot be used as a destination.',
  'same-window': 'The destination must be a different window from the source.',
  'invalid-scope': 'This tab or window cannot be used as a route source.',
  'invalid-mode': 'Invalid opening behavior.',
  'invalid-tab': 'This tab is not available (it may be a restricted or private page).',
  'invalid-window': 'That window no longer exists.',
  'no-route': 'There is no route to change for this scope.',
  'unsupported-page': 'This page cannot be routed.',
  'create-window-failed': 'Could not create a new window.',
  'permission-denied': 'Site access was not granted.',
  'invalid-site': 'Enter a host name such as example.com.',
  'invalid-list': 'Invalid site list.',
  'too-many-sites': 'That list is full. Remove an entry first.',
  'internal-error': 'Something went wrong. Try again.',
  'no-response': 'The extension background did not respond. Try reopening the popup.'
});

export function statusText(code) {
  return STATUS_TEXT[code] || STATUS_TEXT['no-route'];
}

export function errorText(code) {
  return ERROR_TEXT[code] || ERROR_TEXT['internal-error'];
}
