# LinkRelay — Implementation Specification

**Version:** 1.0 draft  
**Target:** Chrome and Microsoft Edge desktop, Manifest V3  
**Purpose:** Implementation brief for Codex  
**License:** MIT (see LICENSE). Releases 1.0.0 to 1.0.2 were GPL-3.0-only; the project went back to MIT on 2026-12-21.

## 1. Objective

Build a small, auditable browser extension that routes ordinary hyperlink clicks from a selected source tab or source window to another existing browser window. The source page stays unchanged. The destination can receive a new tab or reuse a dedicated tab, optionally without stealing focus.

Example: Window A displays search results, documentation, or a list of articles. Clicking a link in A opens its content in Window B. All other windows behave normally unless explicitly configured.

This is an independent implementation inspired by the publicly described behavior of Smart Link Router. Do not copy its code or assets. Its actual source code has not been audited; feature parity is not guaranteed.

## 2. Non-negotiable constraints

- Manifest V3; vanilla JavaScript, HTML, and CSS; no runtime dependencies, bundler, framework, backend, account, or cloud sync.
- All routing decisions and settings remain inside the browser. No analytics, tracking, telemetry, remote configuration, remote code, or extension-initiated external requests.
- No access to cookies, browsing history, credentials, form fields, page text, clipboard, or network traffic. Read only link attributes and browser metadata needed for routing.
- Use the minimum permission set. Broad site access must be explicitly opt-in and clearly explained.
- Never route restricted browser pages, incognito/private browsing, downloads intentionally marked as such, or non-HTTP(S) destinations.
- Never insert untrusted strings via `innerHTML`, execute page-provided code, or log URLs to persistent storage.
- Deliver readable source code, tests, and installation instructions. Support manual installation via Load unpacked.

## 3. Functional requirements


| ID    | Requirement                                                                                                           | Priority |
| ----- | --------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-01 | Route clicks from the current tab                                                                                     | P0       |
| FR-02 | Route clicks from all authorized tabs in the current window, including newly opened tabs where site permission exists | P0       |
| FR-03 | Select an existing destination window, excluding the source window                                                    | P0       |
| FR-04 | Intercept eligible unmodified primary-button hyperlink clicks                                                         | P0       |
| FR-05 | Enable, disable, and clear a route from the popup                                                                     | P0       |
| FR-06 | Keep the source page unchanged on successful routing                                                                  | P0       |
| FR-07 | Preserve modifier clicks, middle clicks, context menus, and ineligible links                                          | P0       |
| FR-08 | Remove or invalidate rules when source/target IDs no longer exist                                                     | P0       |
| FR-09 | Open a new foreground or background destination tab                                                                   | P0       |
| FR-10 | Independently choose whether to focus the destination window                                                          | P0       |
| FR-11 | Show effective routing status via action badge and popup                                                              | P0       |
| FR-12 | Reuse one dedicated destination tab per rule (never overwrite unrelated tabs)                                         | P0       |
| FR-13 | Site allowlist/blocklist and per-site authorization controls                                                          | P1       |
| FR-14 | Session-local window aliases                                                                                          | P1       |
| FR-15 | Manage multiple rules in a dedicated options page                                                                     | P1       |
| FR-16 | Optional context-menu action and keyboard shortcut                                                                    | P1       |
| FR-17 | Domain-based routing and preference import/export                                                                     | P2       |


Internally support multiple rules from day one. A tab may have one tab rule; a window may have one window rule. An explicit disabled tab rule overrides an enabled window rule, allowing per-tab exceptions. A tab rule takes precedence over a window rule; a global pause overrides both. No chained routing: creating a destination tab is not itself a user click.

## 4. User interface

### Popup

- Header: LinkRelay, master pause/resume toggle, effective status.
- Scope: Current tab / Entire current window.
- Destination: list eligible normal browser windows other than source; show a session-local label, tab count, optional alias (P1). Do not require `tabs` permission merely to show titles or URLs. Native Chrome window names may not be exposed; do not pretend they are available.
- Optional Create new destination window button: create one normal window and save its returned ID. Do not create a window on every click.
- Opening behavior: New tab / Reuse dedicated tab.
- Activate destination tab: default on.
- Focus destination window: default off, independent of tab activation. Test platform-specific behavior and disclose differences.
- Site access: current authorization status, Grant access button, clear explanation of tab-only versus persistent per-site access. Offer broad HTTP(S) access separately, not as an installation prerequisite.
- Buttons: Set route / Update route / Disable route / Clear route.
- Show errors inline: no destination window, missing permission, closed destination, unsupported page, invalid scope.

Suggested initial defaults: new tab, activate destination tab, do not focus destination window, no broad host access, no persistent routing across browser restarts. Use a compact keyboard-accessible UI, native form controls, visible focus styles, and support light/dark modes.

### Badge

- `ON`: effective enabled route and current page is supported and authorized, to the extent reliably known.
- `!`: route configured but permission missing, unsupported page, or target unavailable.
- Empty: no effective route or master paused.
- Update on relevant tab/window events and permission changes. Do not imply routing is working when actual script readiness is unknown.

## 5. Permissions and site access

Suggested baseline manifest:

```json
{
  "manifest_version": 3,
  "name": "LinkRelay",
  "version": "1.0.0",
  "description": "Route links between browser windows locally.",
  "permissions": ["activeTab", "scripting", "storage"],
  "optional_host_permissions": ["http://*/*", "https://*/*"],
  "background": {"service_worker": "background.js"},
  "action": {"default_popup": "popup.html"},
  "incognito": "not_allowed"
}
```

Add icons and options page as needed. No mandatory host permissions, `tabs`, `history`, `cookies`, `webRequest`, `debugger`, `nativeMessaging`, `unlimitedStorage`, or `externally_connectable`. Optional context menu/commands may be added for P1 only if needed. Most window/tab enumeration, tab creation, and activation operations do not require the sensitive `tabs` permission; verify against current browser documentation.

### Restricted tab mode (default)

Use `activeTab` when the user invokes the extension action to authorize the current tab. Inject a top-frame content script with `chrome.scripting.executeScript`. The grant is temporary, applies to that tab, and may expire on cross-origin navigation or tab closure. A same-origin reload still needs script reinjection because the document is new. Verify grant availability and injection success; do not claim automatic cross-site coverage.

### Persistent site access / window mode

On an explicit user gesture, use `chrome.permissions.request` for a specific HTTP(S) origin pattern. Optionally offer a separate user-confirmed broad HTTP(S) grant. These grants are extension-wide, not limited to Window A; explain that distinction in the UI.

Use dynamically registered top-frame content scripts for granted patterns (`chrome.scripting.registerContentScripts`, document_start, isolated world, `persistAcrossSessions: false`), plus idempotent injection into already loaded eligible tabs. Reconcile registrations after grant/revocation, worker initialization, extension reload and browser startup. Check actual permissions with `chrome.permissions.contains`/`getAll`; never assume previous consent. Only inject manually where API access exists; scripts on non-source windows must remain inert. Use a route-state handshake rather than reading link URLs on unrelated tabs.

Window mode is only effective on authorized sites. `activeTab` alone cannot cover every tab or arbitrary new sites in a window. Provide a permission management control and support revocation. Do not silently upgrade access.

## 6. Click eligibility and routing semantics

Use a top-frame isolated-world listener and `event.composedPath()` to locate a real HTML `<a href>` (and optionally `<area href>` if tested). Resolve via `new URL(href, document.baseURI)`. Capture only the minimum necessary attributes. Do not patch browser navigation APIs or page JavaScript.


| Interaction                                                       | Expected behavior                    |
| ----------------------------------------------------------------- | ------------------------------------ |
| Trusted, unmodified primary-button click on eligible HTTP(S) link | Open in destination, preserve source |
| Ctrl/Cmd/Shift/Alt-click or middle/right click                    | Native behavior                      |
| Same-document fragment link                                       | Native behavior                      |
| `download` attribute                                              | Native behavior                      |
| `mailto:`, `tel:`, `javascript:`, `data:`, `blob:`, `file:`       | Native behavior                      |
| Buttons, form submissions, contenteditable controls               | Native behavior                      |
| Explicit named frame target, `_parent`, `_top`                    | Native behavior                      |
| `_self`, absent target, `_blank`                                  | Eligible if all other checks pass    |
| Already prevented event, untrusted/synthetic event                | Do not intercept                     |
| Inactive/unconfigured route, unauthorized site, missing target    | Native behavior where possible       |


Additional requirements:

- Exclude empty hrefs and same-document fragments. Ignore native downloads indicated by `download`; HTTP response-driven downloads cannot always be detected beforehand and are outside guaranteed coverage.
- Respect page handlers where possible; choose listener phase deliberately and document its effect. SPA router handlers can prevent or independently trigger navigation; avoid monkey-patching `history`, `window.open`, or page event APIs. Standard anchors are the MVP guarantee; complex SPA widgets, scripted links, closed shadow DOM, cross-origin iframes, browser internal pages, PDF viewer and store pages are not guaranteed.
- Maintain an in-memory ready/route snapshot for each eligible document, synchronized with the worker. Start in passthrough mode until initialized. Invalidate on pause, permission changes, route changes and target closure. Avoid blocking all clicks while awaiting an asynchronous decision.
- For an eligible click with a ready route, synchronously call `preventDefault()` and send a routing message. Do not unconditionally stop event propagation; document any targeted exceptions needed to prevent duplicate behavior.
- Validate the sender, active route and destination in the worker immediately before dispatch. Derive source tab/window from `sender.tab`, not from untrusted message fields. Require top-frame sender, non-incognito normal browser windows, HTTP(S) URL, valid route, and different source/destination window. Reject credential-bearing URL userinfo as a conservative exclusion. No external messaging endpoint.
- The worker must return a result distinguishing successful dispatch, definitive pre-dispatch failure, and uncertain completion. A successful tab creation/update must not be treated as failed merely because the optional focus operation failed.
- On definitive failure, if the original document is still current and the original link's ordinary `_self`/`_blank` behavior can be safely approximated, attempt best-effort native-equivalent navigation; otherwise expose a nonintrusive actionable error and let the user retry. Do not promise exact reproduction of referrer, `rel`, `ping`, named-target behavior, user activation or site JS. Do not automatically retry ambiguous results or blindly navigate the source after a timeout; that can cause double navigation. Prefer avoiding interception when target readiness is known to be stale.
- Use a per-click request ID and bounded in-memory deduplication; use session state if needed to survive worker suspension. Never persist click URLs or a history of clicks. Clean up request IDs promptly.

## 7. Destination handling

### New tab

Use `chrome.tabs.create({windowId: targetWindowId, url, active: activateTargetTab})`. Validate the target window first. Optionally call `chrome.windows.update(targetWindowId, {focused: true})` after successful creation. Focus failure is reported separately and must not trigger duplicate navigation.

### Reuse dedicated tab

Create a new dedicated tab on the first routed click and record its ID against the rule. On subsequent clicks validate the tab still exists in the target window before calling `chrome.tabs.update`. If missing or moved, discard its ID and create another dedicated tab. Do not choose or overwrite an arbitrary existing tab. Provide a clear indication that reuse may replace whatever the user has navigated to in that dedicated tab; default to new tabs. Serialize dedicated-tab creation per rule to prevent duplicate dedicated tabs from concurrent clicks.

## 8. State and lifecycle

Store active routing rules in `chrome.storage.session` so they survive service-worker suspension but are not restored blindly across browser restarts. Limit session storage access to trusted extension contexts; do not expose it to content scripts. Store only non-sensitive preferences (defaults, optional aliases policy, UI settings) in `chrome.storage.local`. Do not use `storage.sync`.

Illustrative schema (actual implementation may use keyed maps):

```json
{
  "schemaVersion": 1,
  "paused": false,
  "rules": [
    {
      "id": "generated-rule-id",
      "scope": "window",
      "sourceId": 12,
      "targetWindowId": 34,
      "enabled": true,
      "mode": "new-tab",
      "activateTargetTab": true,
      "focusTargetWindow": false,
      "dedicatedTabId": null
    }
  ]
}
```

- Source IDs are session-scoped tab IDs or window IDs according to `scope`; never use them as durable identities across restarts.
- Register worker listeners synchronously at top level; asynchronously load/reconcile state before acting. Do not rely on worker globals surviving suspension. Serialize mutations to avoid lost writes and initialization races.
- `tabs.onRemoved`: remove tab rules; reset any matching dedicated tab ID.
- `windows.onRemoved`: remove rules whose source window closed; invalidate or remove any rules targeting that window. Show a warning in relevant remaining source tabs when possible.
- `tabs.onAttached` / `onDetached`: recompute window rules and check dedicated tab ownership. Tab rules follow their tab if it moves, unless the new window is its own target (invalidate route).
- `tabs.onUpdated` / `onCreated` / `onActivated`, `windows.onFocusChanged`: reconcile route readiness, eligible injection and badge as appropriate; avoid polling or reading URLs without a grant.
- `permissions.onAdded` / `onRemoved`: reconcile registered scripts and reset readiness. Scripts that remain in a loaded document after revocation must be inert; worker must recheck permission before routing where applicable.
- `runtime.onStartup` / `onInstalled`: reconcile state/registrations; do not restore stale rule IDs. Browser restart, extension reload/update or disable may require reconfiguration.
- Content-script initialization must be idempotent; prevent duplicate listeners after reinjection. Handle disconnected worker/message channels safely. Do not keep the worker alive artificially.

## 9. Suggested module structure

```text
linkrelay/
├── manifest.json
├── background.js
├── content.js
├── lib/
│   ├── routing.js
│   ├── state.js
│   ├── permissions.js
│   └── eligibility.js
├── popup.html
├── popup.js
├── popup.css
├── icons/
├── tests/
│   ├── routing.test.js
│   ├── eligibility.test.js
│   ├── lifecycle.test.js
│   └── fixtures/
├── README.md
├── SECURITY.md
├── PRIVACY.md
└── LICENSE
```

Keep the project loadable directly without build output. If using ES modules in the worker, specify `"type": "module"` in the manifest background section. Content scripts must work as classic scripts; share logic without a bundler only where practical. Use the built-in Node test runner for pure logic and mocked Chrome API tests if Node is available for development; it is not a browser runtime dependency. Do not introduce third-party packages without approval.

## 10. Security and privacy verification

- Audit manifest, permissions, messaging boundaries and all source files before release.
- No `fetch`, XMLHttpRequest, WebSocket, EventSource, `sendBeacon`, dynamic remote imports, or externally loaded scripts/assets in extension code. Browser navigation to the user-selected URL is expected and distinct from extension telemetry.
- Use a strict extension-page CSP consistent with MV3. No inline executable scripts, `eval`, `new Function`, or remote code.
- Render labels safely with `textContent`; validate options, stored state, message payloads and URLs. Never store link URLs, query strings, page titles or browsing history.
- Document that a granted host permission technically enables access to website contents even though the code is designed not to read them. It is not a sandbox preventing all possible future code changes.
- The receiving website still receives ordinary navigation requests. Navigation via `tabs.create`/`tabs.update` may differ from native clicks in referrer, opener, site-specific session flows, and user activation; disclose this limitation.
- Provide manual, reviewable updates; no self-updater. Chrome/Edge extension unpacked installation is intended for local use.
- Do not claim production security certification or verified absence of vulnerabilities based solely on static review.

## 11. Acceptance test matrix

Test both Chrome and Edge desktop, initially on macOS; Windows/Linux compatibility is a target, not a verified claim until tested.


| Test                                                 | Expected result                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Basic link A → B                                     | Exactly one destination navigation; source remains unchanged              |
| Window rule, existing authorized tabs                | Each tab routes to B                                                      |
| Window rule, newly opened authorized tab             | Routes once initialized                                                   |
| Window rule, ungranted site                          | Native click, clear authorization status                                  |
| Tab rule versus window rule                          | Tab rule wins; disabled tab exception remains native                      |
| Master pause / resume                                | Native while paused; resumes valid rules                                  |
| New tab, active/inactive × focus on/off              | Configured behavior where supported; no extra navigation                  |
| Reuse dedicated tab                                  | Same dedicated ID reused, unrelated tabs unchanged                        |
| Dedicated tab closed or moved                        | New dedicated tab created in B                                            |
| Concurrent clicks                                    | No accidental duplicate dispatch or multiple dedicated tabs per rule      |
| Ctrl/Cmd/Shift/Alt/middle/right click                | Browser-native behavior                                                   |
| Fragment/download/non-HTTP(s)/forms/buttons          | Browser-native behavior                                                   |
| Source and destination same window                   | Rejected                                                                  |
| Target closes before or during dispatch              | No silent link loss; best-effort fallback or visible error; no duplicates |
| Source tab closes/moves                              | Rule removed/recomputed as specified                                      |
| Worker suspends/restarts                             | Valid session routing continues                                           |
| Browser restarts                                     | Stale window/tab IDs never reused as rules                                |
| Permission revoked                                   | Affected script becomes inert; routing disabled for that site             |
| Cross-origin navigation in restricted mode           | Native behavior until reauthorized                                        |
| Same-origin reload                                   | Reinject if grant still exists                                            |
| Duplicate injection                                  | Single listener and one route per click                                   |
| Synthetic click / malformed message / invalid scheme | Not routed                                                                |
| Incognito / restricted browser pages                 | Not routed                                                                |
| SPA links / shadow DOM / iframes / SSO               | Test and document limitations; no invasive workarounds                    |
| Privacy audit                                        | No extension-initiated external requests or URL/history persistence       |
| Installation                                         | Load unpacked works in both browsers without a build step                 |


Use local HTML fixtures for simple links, relative URLs, target attributes, modifier interactions, and dynamic anchors. Unit-test rule selection and eligibility logic; integration-test API failures with mocks. Provide a manual browser checklist for real focus, permission, navigation and worker-lifecycle behavior. Report actual test results, skipped tests, and unverified platforms honestly.

## 12. Delivery instructions for Claude Code

1. Inspect the existing repository before changing files. Preserve unrelated work. If the repository is empty, scaffold the project above.
2. Implement P0 first, with a clear separation of click eligibility, route state, permission handling, destination dispatch and UI. Consult current Chrome and Edge API documentation where needed. Do not introduce broad mandatory permissions as a shortcut.
3. Include meaningful automated tests and run them. Validate manifest JSON and source syntax. Perform real browser testing only if available; otherwise provide the exact manual steps and mark them unverified.
4. Write README instructions for loading the extension from `chrome://extensions` and `edge://extensions` using Developer mode → Load unpacked, configuring A → B, granting/revoking site access, resetting rules and updating manually.
5. Write SECURITY.md and PRIVACY.md documenting permission rationale, threat boundaries, lack of telemetry, local state, and known navigation/permission limitations.
6. Finish with a concise implementation summary, changed files, test commands/results, permission choices and unresolved limitations. Do not claim that a feature works if it has not been tested. Do not publish, install, or deploy automatically.

## 13. Primary API references

- [https://developer.chrome.com/docs/extensions/develop/concepts/activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
- [https://developer.chrome.com/docs/extensions/reference/api/scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [https://developer.chrome.com/docs/extensions/reference/api/permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions)
- [https://developer.chrome.com/docs/extensions/reference/api/tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs)
- [https://developer.chrome.com/docs/extensions/reference/api/windows](https://developer.chrome.com/docs/extensions/reference/api/windows)
- [https://developer.chrome.com/docs/extensions/reference/api/storage](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- [https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/)

These are implementation reference pointers; verify current API behavior during development. This specification is a design, not a completed or security-audited extension.