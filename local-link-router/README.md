# Local Link Router

A Manifest V3 extension for Chrome and Microsoft Edge (desktop) that routes ordinary link clicks from a source tab or window into another existing browser window. The source page stays unchanged: a plain left click on a link in Window A opens it in Window B instead.

Everything runs locally. There is no backend, account, analytics, or network access of its own. See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

> **Verification status:** see [Verification status](#verification-status). Automated mock tests and a headless real-browser smoke test (Chrome for Testing and Edge, macOS) exist; a quick manual pass (popup, `activeTab`, permission prompt, options page) was reported working by the user; the full manual checklist has not been run.

## Requirements

- Chrome or Microsoft Edge on desktop, version 116 or later (`minimum_chrome_version` is 116).
- No build step, no runtime dependencies. The folder is loaded as-is.
- Node.js 22 or later, only to run the tests (optional). The test script uses a glob pattern, which needs Node 21+.

## Install (Load unpacked)

The extension is installed manually from this folder (`local-link-router/`, the directory that contains `manifest.json`).

### Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `local-link-router` folder.

### Microsoft Edge

1. Open `edge://extensions`.
2. Turn on the **Developer mode** toggle (left pane or bottom of the page, depending on the Edge version).
3. Click **Load unpacked** and select the `local-link-router` folder.

### Pin the toolbar icon

Click the puzzle-piece (Extensions) button in the toolbar and pin **Local Link Router**. The popup and the badge are the main interface.

## Quick start: Window A to Window B

1. Open at least two normal browser windows. Window A holds the pages whose links you want to route; Window B is the destination.
2. In Window A, open a normal http(s) page and click the toolbar icon (or press Alt+Shift+L). Opening the popup authorizes the current tab temporarily through `activeTab`.
3. Choose the scope:
   - **Current tab**: only this tab is routed.
   - **Entire current window**: every tab in this window is routed, but only on sites the extension may access (see [Granting site access](#granting-site-access)).
4. Choose the destination from the list (labelled "Window 1", "Window 2", ... with tab count and an optional alias), or click **New window** to create one.
5. Choose the opening behavior:
   - **New tab** (default): every routed click opens a new tab in Window B.
   - **Reuse dedicated tab**: the first routed click creates a dedicated tab in Window B; later clicks navigate that same tab, replacing whatever you loaded in it. No other tab is touched.
   - **Activate destination tab** (default on): the new or reused tab becomes the active tab of Window B.
   - **Focus destination window** (default off): additionally brings Window B to the front. Independent of tab activation.
6. Click **Set route** (the button reads **Update route** when a route already exists).
7. Click a link in Window A. It opens in Window B and Window A does not navigate.

### Badge

| Badge | Meaning |
| --- | --- |
| `ON` | The worker has an enabled route for this tab, the destination window exists, the tab is accessible, and a live content script acknowledged the route. Best-effort indication. |
| `!` | A route exists but is not effective: site access missing, unsupported page, destination closed or invalid, or the page script is not ready (reload the page or reopen the popup). |
| (empty) | No effective route for this tab, or routing is paused. |

The popup shows the same status in words. The tooltip of the toolbar icon also carries it.

## Granting site access

The extension asks for no site access at install time. Which pages can be routed depends on how access was granted:

- **Temporary, tab only (default).** Opening the popup (toolbar click or Alt+Shift+L) grants `activeTab` for the current tab. It lasts until that tab navigates to another site or closes. Same-origin reloads are reinjected while the grant lasts, after the page finishes loading. After a cross-origin navigation, clicks are native until you open the popup on that tab again.
- **Persistent access for one site.** In the popup, under **Site access**, click **Grant persistent access to `<origin>`** (for example `https://example.com/*`). The browser shows a permission prompt. The extension then registers a content script for that origin and routing works on reloads and in new tabs on that site.
- **Optional access to all HTTP(S) sites.** Under **Access to all HTTP(S) sites (optional)**, tick **I understand** and click **Grant access to all sites**. Needed only if a window rule should cover every site you open in that window. The browser warns that the extension can "read and change" data on all websites; the code is designed to read only the address of the clicked link, but the permission technically allows more.

These grants are extension-wide. They are not limited to Window A: the extension is allowed on those sites in every window, and routing happens only where a route exists.

### Revoking access

- In the popup: **Revoke site access** (single site) or **Revoke access to all sites**.
- On the options page (popup footer: **Manage rules and permissions**).
- In the browser: extension details page, **Site access**.

Revoking removes the registered content script for those sites; scripts already loaded in open pages become inert because the worker re-checks access before dispatching. Note: removing a single-site permission while all-sites access is granted may not reduce access; revoke broad access separately.

## Site allowlist and blocklist

Decide on which pages a click may be routed. The lists match the **page you click on**, not the link's destination.

- **Popup:** on an accessible page, **Turn off routing on this site** adds the page's host name to the blocklist; **Turn routing back on for this site** removes every blocklist entry that matches it. In allowlist mode the popup also offers **Add this site to the allowlist** / **Remove this site from the allowlist**.
- **Options page → Site allowlist and blocklist:** add or remove entries, and choose between **Every site the extension can access, except blocked sites** (default) and **Only allowlisted sites**.
- An entry is a host name: `example.com` also covers `docs.example.com`, but not `badexample.com`. You can paste a full URL; only the host name is kept (scheme, port, path and query are dropped). Up to 200 entries per list.
- The blocklist always wins over the allowlist. A listed site still needs site access (temporary or persistent) to be routed; the lists never grant access.
- On a blocked or not-allowed page, links behave normally and the badge shows `!` with the reason in its tooltip.
- The lists are saved in `chrome.storage.local` on this device until you remove them (see [PRIVACY.md](PRIVACY.md)).

Separately, a link from a public page to a **local-network address** (`localhost`, `*.local`, loopback, private or link-local IP literals) is never routed; it keeps its native navigation. See [SECURITY.md](SECURITY.md).

## Context menu (optional)

Off by default. On the options page, **Context menu (optional) → Enable context menu** asks the browser for the optional "context menus" permission. Once granted:

- Right-click a link → **Open link in route destination**. The link opens in the destination window of the route that applies to the current tab (tab route, else window route), with the same checks as a routed click: pause, the site lists, site access, the local-network guard, and the destination window still existing. Links in iframes work through this menu (normal clicks route only in the top frame). If the link cannot be sent, nothing opens and the page shows a short notice explaining why.
- Right-click the toolbar icon → **Pause or resume all routing**.

**Disable context menu** removes the permission again. The keyboard shortcuts are described under [Pause and resume](#pause-and-resume).

## Resetting rules

- **Clear route** in the popup removes the route for the selected scope.
- **Clear all rules** on the options page removes every route.
- **Reload the extension** (Reload button on the extensions page) or restart the browser. Routes are session-only and are never restored after a restart: tab and window IDs are only valid within one browser session.

## Pause and resume

- The **Pause** / **Resume** button in the popup (also on the options page) stops all routing without deleting routes.
- **Alt+Shift+L** opens the popup (the `_execute_action` command; Alt+Shift+L is the suggested default and may be changed or conflict with other shortcuts).
- The command **Pause or resume all routing** has no default key. Assign one at `chrome://extensions/shortcuts` or `edge://extensions/shortcuts`.

## Rule precedence

1. Global pause overrides everything.
2. A tab rule overrides a window rule. **Disable for this tab** on a tab that follows a window route creates an explicit, marked exception: that tab stays native. The popup button then reads **Remove tab exception** (options page: **Remove exception**); it deletes the exception so the tab follows the current window rule again. Plain tab routes still use **Disable route** / **Enable route**.
3. Otherwise the window rule of the tab's window applies.

A tab or window has at most one rule. There is no chained routing: a destination tab is not a user click. The destination must differ from the source window (same-window routes are rejected).

Rules are removed or invalidated automatically when their source tab/window closes (on worker start a rule is dropped only after `tabs.get` / `windows.get` confirms its source is gone, because a tab being dragged between windows is briefly missing from `windows.getAll`); a closed destination window marks the rule as having a missing destination, and the source tabs show an in-page notice. Moving a dedicated tab out of the destination window discards its ID. When another window gains focus, the badge of that window's active tab is refreshed. Content-script registration reconciliation (on worker start and on permission changes) is serialized.

## Updating manually

There is no auto-updater. To update: replace the files in the folder, then click **Reload** on the extension's card in `chrome://extensions` or `edge://extensions`. Routes must be reconfigured afterwards, and site permissions you granted stay with the extension.

## Running tests

Zero dependencies; the built-in Node test runner is used.

```sh
cd local-link-router
npm test              # runs: node --test "tests/**/*.test.js" (needs Node 22+)
node --test "tests/**/*.test.js"   # equivalent
npm run check         # runs tools/check.mjs: JSON, syntax and classic-script checks
```

There is also a dev-only real-browser smoke test (`tests/browser/smoke.mjs`, no dependencies); it needs a Chromium-based browser binary and is not part of `npm test`:

```sh
CHROME_PATH="/path/to/Google Chrome for Testing" node tests/browser/smoke.mjs   # add --headed for a visible window
```

See [TESTING.md](TESTING.md) for what is covered and for the manual browser checklist.

## Project layout

```text
local-link-router/
├── manifest.json        MV3 manifest (permissions, CSP, commands)
├── background.js         service worker entry; registers listeners synchronously
├── content.js            top-frame content script (classic script, inert until handshake)
├── popup.html/.js/.css   toolbar popup
├── options.html/.js      options page: rules, aliases, site access, defaults
├── lib/
│   ├── controller.js     worker logic: UI messages, handshake, lifecycle, badge
│   ├── routing.js        validation and dispatch to the destination window
│   ├── state.js          rule schema, rule selection, serialized session store
│   ├── sites.js          site allowlist/blocklist, local-network guard
│   ├── permissions.js    host access checks, content-script registration, injection
│   ├── eligibility.js    click and URL eligibility (shared by content script and worker)
│   └── messages.js       user-facing status and error text
├── icons/
├── tests/                Node tests, browser/smoke.mjs (real-browser smoke test), fixtures/ (HTML pages for manual testing)
├── tools/                icon generator; static checks
├── README.md  SECURITY.md  PRIVACY.md  TESTING.md  LICENSE
```

## What gets routed

A trusted, unmodified, primary-button click on a real `<a href>` (or `<area href>`) with an http(s) URL, no `download` attribute, and an effective target of none, `_self` or `_blank`. Everything else keeps native behavior: Ctrl/Cmd/Shift/Alt-click, middle and right click, same-document fragment links, empty hrefs, `mailto:`/`tel:`/`javascript:`/`data:`/`blob:`/`file:` links, links in form controls or editable content, links with `_top`, `_parent` or a named target (including a named target inherited from `<base>`), URLs that contain credentials, events already prevented by the page, and synthetic (script-generated) clicks.

## Known limitations and deviations

**Feature status**

- Implemented (P1/P2): FR-13 site allowlist/blocklist plus per-site grant/revoke, FR-16 optional context-menu action, session-local window aliases, an options page managing multiple rules, keyboard shortcut (popup, plus a pause toggle command).
- Not implemented: FR-17 domain-based routing and import/export.
- FR-16 uses an *optional* `contextMenus` permission, so the menu does not exist until you enable it. A menu that the browser keeps after the permission is revoked (until the worker restarts) does nothing: clicks are ignored without the permission.
- FR-13 matches host names (with subdomains) of the source page only. There are no wildcard paths, per-port or per-scheme entries, and no destination-based lists (that would be FR-17).
- Links from a public page to literal local-network hosts are not routed (security guard, see SECURITY.md). Host names that merely resolve to private addresses are not detected.

**What is not routed**

- The click listener runs in the bubble phase on `window`, after page handlers. Links whose page handler calls `preventDefault()` (many SPA routers) or `stopPropagation()` are not routed; native behavior is kept.
- Not routed: closed shadow DOM, cross-origin and same-origin iframes (top frame only), scripted navigation (`window.open`, `location` assignments), form submissions, the PDF viewer, browser internal pages and extension store pages.
- Incognito is not allowed (`"incognito": "not_allowed"`).
- Response-driven downloads (`Content-Disposition`) cannot be detected beforehand and may open as a download in the destination window.

**Authorization and readiness**

- Restricted tab mode (`activeTab`) is temporary: after a cross-origin navigation, clicks are native until the popup is opened again on that tab (reopening the popup re-authorizes and reinjects). Same-origin reloads are reinjected while the grant lasts, after the page finishes loading.
- The content script is injected with `executeScript` after page load, or via registered scripts at `document_start`. Clicks made before the script has initialized and acknowledged the route are native. Prerendered documents handshake only after activation.
- After the extension is reloaded, the orphaned script in already-open pages detaches its own listeners and clicks are native until the page is reloaded or a fresh injection takes over; a new injection never leaves two active listeners (a second instance would see the click as already prevented and would not route it).
- Badge `ON` is a best-effort indication, not a guarantee.
- The popup may close when the browser shows a permission prompt. The worker reconciles on `permissions.onAdded` anyway; reopen the popup to see the status.
- Removing a single-site permission while all-sites access is granted may not reduce access; revoke broad access separately.

**Navigation differences**

- If routing fails definitively (no route, missing permission, destination closed), the content script falls back on a best-effort `location.assign` or `window.open(url, '_blank', 'noopener')`. This may differ from a native click in referrer, `rel`, `ping` and user activation, and a popup blocker may block the `_blank` fallback. Uncertain results (timeout, channel closed) show an in-page notice and are never retried.
- Destination navigation uses `tabs.create` / `tabs.update`, which differs from native clicks in referrer, opener, `rel`, `ping`, user activation and site session flows.
- **Focus destination window** uses `chrome.windows.update({focused: true})`. OS window managers (notably macOS Spaces and Windows focus-stealing prevention) may ignore it or behave differently. Reported working on macOS in the quick manual pass; not checked with Spaces, other OSes or full-screen windows.
- A new destination window is created with `windows.create({focused: false})`; some platforms may still focus it.

**Internals**

- Request-ID de-duplication is in memory only (the worker stays alive while a message is in flight).
- Window labels ("Window 1", ...) are session-local numbers assigned by the extension; native window names are not available to extensions.

## Verification status

- **Automated Node suite:** 96 tests (`npm test`) pass on Node 24.22.3. They run against a fake `chrome` API; the content-script tests run the real `content.js` and `eligibility.js` in a `node:vm` context with a fake DOM.
- **Automated real-browser smoke test** (`tests/browser/smoke.mjs`), run on 2026-11-29 on macOS (Apple Silicon), headless: Chrome for Testing 152.0.7977.75, 28/28 checks passed; Microsoft Edge 158.0.4370.45, 28/28 checks passed. It covers basic A to B routing, `target=_blank`, ineligible clicks staying native, reuse of the dedicated tab, pause/resume, the site blocklist (add and remove), a loopback link not being routed, both context-menu items being created when the permission is held, same-origin reload, routing after the service worker was stopped, a window rule, and a closed destination (native fallback, badge `!`). Test-only deviation: the copy of the extension under test gets `host_permissions: ["http://smoke.test/*"]` and the `contextMenus` permission pre-granted, because permission prompts and toolbar clicks cannot be automated. So it exercises the persistent-site-access path (registered content scripts plus `executeScript`) but **not** `activeTab`, permission prompts, or the popup and options page UI.
- **Quick manual pass (user-reported, 2026-11-29, macOS, browser/version not recorded):** the user reported that a short manual check worked: loading unpacked, an A to B route set from the popup via the toolbar click (`activeTab` path), the permission prompt for site access and revocation in the browser's extension settings, the options page, and the focus / background-tab options. The full manual checklist rows were not filled in.
- **Still unverified in a real browser:**
  - loss of temporary access after a cross-origin navigation, and reauthorization on reopening the popup;
  - browser restart behavior and prerendering;
  - SPA, shadow DOM, iframe and SSO sites;
  - which branded browser the manual pass used; Chrome and Edge not each confirmed manually;
  - Windows and Linux;
  - nothing beyond the above for FR-13 / FR-16: manual checks #35–38 (site blocklist in the popup, allowlist mode, local-network link, context menu) were reported done by the user on 2026-11-29 with no failures reported (macOS, browser not recorded; result cells not filled in).
- Use the manual checklist in [TESTING.md](TESTING.md) to verify, and record results there. The manual Result cells there are still "Not run".
- This is not a security certification; see [SECURITY.md](SECURITY.md).

## License

GPL-3.0-only (GNU General Public License, version 3). See [LICENSE](LICENSE).
