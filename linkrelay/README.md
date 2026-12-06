# LinkRelay

A Manifest V3 extension for Chrome, Microsoft Edge and Firefox (desktop) that routes ordinary link clicks from a source tab or window into another existing browser window. The source page stays unchanged: a plain left click on a link in Window A opens it in Window B instead.

Everything runs locally. There is no backend, account, analytics, or network access of its own. See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

> **Verification status:** see [Verification status](#verification-status). Automated mock tests and headless real-browser smoke tests (Chrome for Testing, Edge and Firefox, macOS) exist. The Firefox build has been checked only by its automated smoke test; nobody has used it by hand yet. The Chromium smoke test was re-run on Chrome for Testing and Edge after the UI redesign. A quick manual pass (popup, `activeTab`, permission prompt, options page) was reported working by the user on the old UI. The redesigned popup, settings and welcome pages have not been checked by hand in a real browser, and the full manual checklist has not been run.

## Requirements

- Chrome or Microsoft Edge on desktop, version 116 or later (`minimum_chrome_version` is 116), or Firefox on desktop, version 140 or later (`strict_min_version` in the Firefox manifest). Firefox for Android is not supported: it has no windows to route between.
- No build step, no runtime dependencies. Chrome and Edge load the folder as-is. Firefox needs a different `manifest.json`, which `npm run package` writes into the Firefox zip (see [Firefox](#firefox)).
- Node.js 22 or later, only to run the tests (optional). The test script uses a glob pattern, which needs Node 21+.

## Install (Load unpacked)

The extension is installed manually from this folder (`linkrelay/`, the directory that contains `manifest.json`).

### Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the `linkrelay` folder.

### Microsoft Edge

1. Open `edge://extensions`.
2. Turn on the **Developer mode** toggle (left pane or bottom of the page, depending on the Edge version).
3. Click **Load unpacked** and select the `linkrelay` folder.

### Firefox

Firefox can't use `manifest.json` as it is: it has no extension service worker (it runs the same `background.js` as an event page), and it needs an add-on ID. `tools/firefox-manifest.mjs` derives the Firefox manifest, and `npm run package` builds the Firefox package with it (Node.js 22 or later).

1. `cd linkrelay && npm run package`. This writes `dist/linkrelay-firefox-<version>.zip` at the repository root.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select that zip.

A temporary add-on is removed when Firefox quits. Release Firefox installs permanent add-ons only when Mozilla has signed them, which happens on addons.mozilla.org (see [`docs/store/firefox-add-ons.md`](../docs/store/firefox-add-ons.md)). After changing the source, rebuild and click **Reload** on the add-on in `about:debugging`.

### Pin the toolbar icon

Click the puzzle-piece (Extensions) button in the toolbar and pin **LinkRelay**. The popup and the badge are the main interface.

## Quick start: Window A to Window B

1. Open at least two normal browser windows. Window A holds the pages whose links you want to route; Window B is the destination.
2. In Window A, open a normal http(s) page and click the toolbar icon (or press Alt+Shift+L). Opening the popup authorizes the current tab temporarily through `activeTab`. A state card at the top says what happens on this tab and, when there is one, offers a single fix button (for example **Reload page**, **Turn back on**, **Resume**). On pages that can never send links (browser pages, extension stores, local files) the setup form is hidden and only existing routes are shown.
3. Choose the scope with the switch under the state card:
   - **This tab**: only this tab is routed.
   - **Whole window**: every tab in this window is routed, but only on sites the extension may access (see [Granting site access](#granting-site-access)). The form links to the access setting with **Allow all sites**.
4. Under "Open them in", pick the destination window card (labelled "Window 1", "Window 2", ... with tab count and an optional name), or click **New window** to create one.
5. Under **Opening** (always shown, below the windows), choose how links open:
   - **A new tab for each link** (default): every routed click opens a new tab in Window B.
   - **One tab, reused for every link**: the first routed click creates a dedicated tab in Window B; later clicks navigate that same tab, replacing whatever you loaded in it. No other tab is touched.

   Optionally open the collapsed **Options** disclosure for the rest:
   - **Switch to the new tab** (default on): the new or reused tab becomes the active tab of Window B.
   - **Bring that window to the front** (default off): additionally brings Window B to the front. Independent of tab activation.
   - **Save name** stores a name for the selected window.
6. Click **Start sending links**.
7. Click a link in Window A. It opens in Window B and Window A does not navigate.

Once a route exists, the popup shows a summary of it ("Links open in ...") with **Turn off** / **Turn on**, **Change** (reopens the form; the button then reads **Save changes**) and **Remove**. A tab that follows a window route instead shows **Leave this tab out** and **Send this tab elsewhere**.

### Badge

| Badge | Meaning |
| --- | --- |
| `ON` | The worker has an enabled route for this tab, the destination window exists, the tab is accessible, and a live content script acknowledged the route. Best-effort indication. |
| `!` | A route exists but is not effective: site access missing, unsupported page, destination closed or invalid, or the page script is not ready (reload the page or reopen the popup). |
| (empty) | No effective route for this tab, or routing is paused. |

The popup state card shows the same status in words. The tooltip of the toolbar icon also carries it.

## Language and welcome page

- **Language.** Settings → "Language and defaults" → **Language**: **Browser language (…)** (default; follows the browser UI language, with zh-HK, zh-MO and zh-Hant mapped to Traditional Chinese, other zh to Simplified Chinese, and every Portuguese variant to Português (Brasil)), English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. The choice changes the popup, the settings page, the welcome page, the toolbar tooltip, the right-click menu items and the in-page notices. It is stored in `chrome.storage.local` under `uiLanguage` (`auto`, `en`, `id`, `de`, `es`, `fr`, `it`, `pt-BR`, `ru`, `ja`, `ko`, `zh-CN` or `zh-TW`).
- **Icon color and background.** Settings → "Language and defaults" → **Icon color**: **With background** (default) or **No background**, and Blue (default), Ink, Orange, Teal, Berry or Violet. The choice changes the toolbar icon (applied with `chrome.action.setIcon`) and the icon shown inside the extension's pages. The Chrome Web Store listing and the extensions page always show the blue icon with its background, because an extension cannot change those at runtime. Stored in `chrome.storage.local` under `iconColor` and `iconStyle` (`tile` or `clear`).
- **Browser-language-only strings.** The extension name, the store description and the shortcut descriptions come from `_locales/` and follow the browser language only (a Chrome limitation); the language setting does not change them.
- **Defaults.** The defaults for new routes in the same Settings section are saved as soon as you change them. There is no Save button.
- **Welcome page.** `welcome.html` opens once, on first install (not on update or reload). Right under the intro it asks for access to all websites: it says why LinkRelay needs it, what it won't do with it, and that the browser's prompt will warn about access to data on all websites. **Allow all websites** shows the browser's prompt; **Not now** closes the ask and says how to allow sites later. Until access is granted, the intro's main button leads to this card. Below it are the three setup steps. The popup footer link **How it works** opens the page again; if all websites are already allowed, the card says so instead of asking.

## Granting site access

The install prompt asks for no site access. The welcome page then asks for all websites, with the reasons; LinkRelay works without it if you choose **Not now**. Which pages can be routed depends on how access was granted:

- **Temporary, tab only (default).** Opening the popup (toolbar click or Alt+Shift+L) grants `activeTab` for the current tab. It lasts until that tab navigates to another site or closes. Same-origin reloads are reinjected while the grant lasts, after the page finishes loading. After a cross-origin navigation, clicks are native until you open the popup on that tab again.
- **Persistent access for one site.** In the popup, under **This site**, click **Always allow `<host>`**. The browser shows a permission prompt for that origin (for example `https://example.com/*`). The extension then registers a content script for that origin and routing works on reloads and in new tabs on that site.
- **Optional access to all HTTP(S) sites.** Click **Allow all websites** on the welcome page (it explains first why it's needed and what LinkRelay won't do with it), or on the Settings page, under **Site access** → **All websites**, tick **I understand this covers every website.** and click **Allow all websites**. The popup has no such button; its whole-window form links to Settings with **Allow all sites**. With it, every site you open sends links, including in new tabs and in whole-window routes. The browser warns that the extension can "read and change" data on all websites; the code is designed to read only the address of the clicked link, but the permission technically allows more.

These grants are extension-wide. They are not limited to Window A: the extension is allowed on those sites in every window, and routing happens only where a route exists.

### Revoking access

- In the popup: **Remove access** (single site).
- On the Settings page (popup footer: **Settings**), section **Site access**: **Remove** next to a site, or **Remove access to all websites**.
- In the browser: extension details page, **Site access**.

Revoking removes the registered content script for those sites; scripts already loaded in open pages become inert because the worker re-checks access before dispatching. Note: removing a single-site permission while all-sites access is granted may not reduce access; revoke broad access separately.

## Site allowlist and blocklist

Decide on which pages a click may be routed. The lists match the **page you click on**, not the link's destination.

- **Popup:** on an accessible page, under **This site**, **Turn off on this site** adds the page's host name to the blocklist; **Turn back on for this site** removes every blocklist entry that matches it. In allowlist mode the popup also offers **Add to allowed sites** / **Remove from allowed sites**.
- **Settings page → Allowed and blocked sites:** add (**Block site**, **Allow site**) or **Remove** entries, and choose between **Every site, except blocked ones** (default) and **Only allowed sites**.
- An entry is a host name: `example.com` also covers `docs.example.com`, but not `badexample.com`. You can paste a full URL; only the host name is kept (scheme, port, path and query are dropped). Up to 200 entries per list.
- The blocklist always wins over the allowlist. A listed site still needs site access (temporary or persistent) to be routed; the lists never grant access.
- On a blocked or not-allowed page, links behave normally and the badge shows `!` with the reason in its tooltip.
- The lists are saved in `chrome.storage.local` on this device until you remove them (see [PRIVACY.md](PRIVACY.md)).

## Always open in the other window

Two more lists, on the Settings page under **Always open in the other window**. They work without starting a route:

- **Links to these sites:** from any page, a link to one of these sites opens in the other window; other links open normally. An entry is a host name, optionally with a path: `google.com/maps` covers `www.google.com/maps/place/…` but not Google search results. The host covers its subdomains as in the lists above; a path covers itself and everything below it (`/maps` matches `/maps` and `/maps/…`, not `/mapsearch`) and is case-sensitive. Query and fragment are dropped when saving.
- **Every link on these sites:** on these sites every link opens in the other window, as if you had started sending links from the panel. Host names only. The popup adds or removes the current site with **Always send links from this site** / **Stop always sending links from this site**; the badge then shows `ON`.
- **The other window:** **Automatic** (default) uses the only other normal window if there is exactly one, and otherwise opens a new window with the link; that window is then kept for the rest of the session. You can pick a window instead. It is session-only, like routes, and goes back to automatic when that window closes. Links you click inside that window itself open normally.
- Links open in a new tab, with the **Switch to the new tab** and **Bring that window to the front** defaults from Settings.
- Precedence: the pause, the blocklist (and allowlist mode), and a tab or window route turned off or left out all win over these lists; a tab or window route that is on sends every link to its own window instead.
- Access: the lists only work on pages LinkRelay can already run on. With only the toolbar click (temporary access), **Every link on these sites** can't start on its own; allow the site always, or all websites, to use the lists everywhere.
- Up to 200 entries per list, saved in `chrome.storage.local` on this device (see [PRIVACY.md](PRIVACY.md)).

## Quick click: Alt+Shift+click

Alt+Shift+click on a link (⌥⇧-click on a Mac) opens that one link in the other window: the route's window if a route is on for the tab, otherwise the other window described above. It does what the right-click menu item does, on pages LinkRelay can run on. It's on by default; turn it off under **Right-click menu and shortcuts** in Settings. It replaces the browser's own Alt+Shift+click (in Chrome and Edge, "open in a new window") on those pages. If the link can't be sent (paused, the site turned off, the tab left out), nothing opens and a short notice says why; it never falls back to opening the link in the same tab. On Windows, Alt+Shift may also be set to switch the keyboard layout.

Separately, a link from a public page to a **local-network address** (`localhost`, `*.local`, loopback, private or link-local IP literals) is never routed; it keeps its native navigation. See [SECURITY.md](SECURITY.md).

## Context menu (optional)

Off by default. On the Settings page, **Right-click menu and shortcuts → Right-click menu → Turn on right-click menu** asks the browser for the optional "context menus" permission. Firefox can't make that permission optional, so the Firefox build holds `menus` from install (Firefox shows no prompt for it, and it gives no access to pages). There the button only switches the menu on, a setting stored as `menuEnabled` in `chrome.storage.local`. Once it's on:

- Right-click a link → **Open link in the route’s window**. The link opens in the destination window of the route that applies to the current tab (tab route, else window route), or, with no route, in the other window used by the lists above (see [Always open in the other window](#always-open-in-the-other-window)). It goes through the same checks as a routed click: pause, the site lists, a tab left out, site access, the local-network guard, and the destination window still existing. It also works for links in iframes LinkRelay can't reach (see below). If the link cannot be sent, nothing opens and the page shows a short notice explaining why.
- Right-click the toolbar icon → **Pause or resume all routing**.

**Turn off right-click menu** removes the permission again (in Firefox, switches the menu off). The keyboard shortcuts are described under [Pause and resume](#pause-and-resume).

## Resetting rules

- **Remove** in the popup removes the route for the selected scope (or per route in the Settings page's "Active routes" list).
- **Remove all routes** on the Settings page removes every route.
- **Reload the extension** (Reload button on the extensions page) or restart the browser. Routes are session-only and are never restored after a restart: tab and window IDs are only valid within one browser session.

## Pause and resume

- The **Pause all** / **Resume** button in the popup header (also on the Settings page) stops all routing without deleting routes. While paused, the popup state card offers **Resume**.
- **Alt+Shift+L** opens the popup (the `_execute_action` command; Alt+Shift+L is the suggested default and may be changed or conflict with other shortcuts).
- The command **Pause or resume all routing** has no default key. Assign one at `chrome://extensions/shortcuts` or `edge://extensions/shortcuts`, or in Firefox at `about:addons` → gear menu → **Manage Extension Shortcuts**. The **Change shortcuts** button on the Settings page opens the right one.

## Rule precedence

1. Global pause overrides everything.
2. A tab rule overrides a window rule. **Leave this tab out** on a tab that follows a window route creates an explicit, marked exception: that tab stays native. The popup then shows "This tab is left out" with **Include this tab again** (Settings page: **Include tab again**); it deletes the exception so the tab follows the current window rule again. **Send this tab elsewhere** instead gives the tab its own tab route. Plain tab routes use **Turn off** / **Turn on**.
3. Otherwise the window rule of the tab's window applies.
4. With no rule at all (and not paused or turned off): **Every link on these sites**, **Links to these sites**, the quick click and the menu use the other window.

A tab or window has at most one rule. There is no chained routing: a destination tab is not a user click. The destination must differ from the source window (same-window routes are rejected).

Rules are removed or invalidated automatically when their source tab/window closes (on worker start a rule is dropped only after `tabs.get` / `windows.get` confirms its source is gone, because a tab being dragged between windows is briefly missing from `windows.getAll`); a closed destination window marks the rule as having a missing destination, and the source tabs show an in-page notice. Moving a dedicated tab out of the destination window discards its ID. When another window gains focus, the badge of that window's active tab is refreshed. Content-script registration reconciliation (on worker start and on permission changes) is serialized.

## Updating manually

There is no auto-updater. To update: replace the files in the folder, then click **Reload** on the extension's card in `chrome://extensions` or `edge://extensions` (in Firefox: rebuild the zip and load it again in `about:debugging`). Routes must be reconfigured afterwards, and site permissions you granted stay with the extension.

## Running tests

Zero dependencies; the built-in Node test runner is used.

```sh
cd linkrelay
npm test              # runs: node --test "tests/**/*.test.js" (needs Node 22+)
node --test "tests/**/*.test.js"   # equivalent
npm run check         # runs tools/check.mjs: JSON, syntax and classic-script checks
```

There is also a dev-only real-browser smoke test (`tests/browser/smoke.mjs`, no dependencies); it needs a Chromium-based browser binary and is not part of `npm test`:

```sh
CHROME_PATH="/path/to/Google Chrome for Testing" node tests/browser/smoke.mjs   # add --headed for a visible window
FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox node tests/browser/smoke-firefox.mjs   # Firefox, over WebDriver BiDi
```

See [TESTING.md](TESTING.md) for what is covered and for the manual browser checklist.

## Project layout

```text
linkrelay/
├── manifest.json        MV3 manifest (permissions, CSP incl. font-src 'self', commands)
├── background.js         service worker entry (event page in Firefox); registers listeners synchronously
├── content.js            content script, top frame and reachable iframes (classic script, inert until handshake)
├── popup.html/.js        toolbar popup
├── options.html/.js      Settings page: language, defaults, routes, window names, site access, site lists, menu
├── welcome.html/.js      first-install page with the three setup steps
├── ui.css                shared design system for all pages (replaces popup.css)
├── _locales/             manifest strings: en, zh_TW, zh_CN, ja (name, description, shortcuts)
├── fonts/                Inter (SIL Open Font License 1.1), OFL.txt
├── lib/
│   ├── controller.js     worker logic: UI messages, handshake, lifecycle, badge
│   ├── routing.js        validation and dispatch to the destination window
│   ├── state.js          rule schema, rule selection, serialized session store
│   ├── sites.js          site allowlist/blocklist, local-network guard
│   ├── permissions.js    host access checks, content-script registration, injection, menu permission
│   ├── eligibility.js    click and URL eligibility (shared by content script and worker)
│   ├── messages.js       user-facing status and error text
│   ├── i18n.js           translation runtime and language setting
│   ├── page.js           helpers shared by the popup, settings and welcome pages
│   ├── appearance.js     toolbar icon color and background setting
│   ├── icons.js          Lucide UI icons (via better-icons), built with createElementNS
│   └── locales/          12 dictionaries: en, id, de, es, fr, it, pt-BR, ru, ja, ko, zh-CN, zh-TW
├── icons/                "Arc" mark (designed in OpenDesign): colors/<color>/ tile*.svg and clear*.svg in six colorways (written by tools/build-icon-svgs.mjs), rendered PNGs; icon-*.png = blue tile for the manifest
├── tests/                Node tests, browser/smoke.mjs and smoke-firefox.mjs (real-browser smoke tests), fixtures/ (HTML pages for manual testing)
├── tools/                render-icons.mjs (SVG -> PNG via a Chromium binary, CHROME_PATH); static checks; package.mjs (both store zips); firefox-manifest.mjs
├── README.md  SECURITY.md  PRIVACY.md  TESTING.md  LICENSE   (LICENSE: GNU GPL v3.0)
```

## What gets routed

A trusted, unmodified, primary-button click on a real `<a href>` (or `<area href>`) with an http(s) URL, no `download` attribute, and an effective target of none, `_self` or `_blank`. With no route on the tab, only links that match **Links to these sites** are taken (or every link on a site in **Every link on these sites**). Alt+Shift+click is the one modified click LinkRelay takes (quick click, if on). Everything else keeps native behavior: Ctrl/Cmd/Shift/Alt-click, middle and right click, same-document fragment links, empty hrefs, `mailto:`/`tel:`/`javascript:`/`data:`/`blob:`/`file:` links, links in form controls or editable content, links with `_top`, `_parent` or a named target (including a named target inherited from `<base>`), URLs that contain credentials, events already prevented by the page, and synthetic (script-generated) clicks.

## Known limitations and deviations

**Feature status**

- Implemented (P1/P2): FR-13 site allowlist/blocklist plus per-site grant/revoke, FR-16 optional context-menu action, session-local window aliases, a Settings page managing multiple rules, keyboard shortcut (popup, plus a pause toggle command), a language setting (English, Traditional and Simplified Chinese, Japanese) and a first-install welcome page.
- FR-17 domain-based routing: partly, as **Links to these sites** (destination host and optional path) going to one "other window", plus **Every link on these sites** and the Alt+Shift quick click. Per-domain destinations and import/export are not implemented.
- FR-16 uses an *optional* `contextMenus` permission, so the menu does not exist until you enable it. A menu that the browser keeps after the permission is revoked (until the worker restarts) does nothing: clicks are ignored without the permission.
- FR-13 matches host names (with subdomains) of the source page only. There are no wildcard paths, per-port or per-scheme entries, and no destination-based lists (that would be FR-17).
- Links from a public page to literal local-network hosts are not routed (security guard, see SECURITY.md). Host names that merely resolve to private addresses are not detected.

**What is not routed**

- The click listener runs in the bubble phase on `window`, after page handlers. Links whose page handler calls `preventDefault()` (many SPA routers) or `stopPropagation()` are not routed; native behavior is kept.
- Links inside iframes are routed when LinkRelay has access to the iframe's site too. The route and the site lists follow the page in the tab, not the iframe. Clicking the toolbar icon or choosing **Always allow** only covers the page's own site, so an iframe from another site (an embedded post, a user-made page such as those on muse.ai) needs **all websites** access; otherwise the right-click menu still works there. Frames without a web address (`about:blank`, `srcdoc`) are not reached. A routed click opens the link with the browser's tab API, so an iframe's `sandbox` restrictions on pop-ups don't apply to it, as with the browser's own **Open link in new tab**.
- Not routed: closed shadow DOM, iframes LinkRelay has no access to, scripted navigation (`window.open`, `location` assignments), form submissions, the PDF viewer, browser internal pages and extension store pages.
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
- **Bring that window to the front** uses `chrome.windows.update({focused: true})`. OS window managers (notably macOS Spaces and Windows focus-stealing prevention) may ignore it or behave differently. Reported working on macOS in the quick manual pass; not checked with Spaces, other OSes or full-screen windows.
- A new destination window is created with `windows.create({focused: false})`; some platforms may still focus it.

**Firefox differences**

- **New window.** Firefox ignores `windows.create({ focused: false })`, so a window made with the panel's **New window** comes to the front and the panel closes. LinkRelay brings your window back to the front, and the next time you open the panel the new window is already selected: click **Start sending links** to finish.
- **Right-click menu permission.** `menus` is held from install instead of being optional (see [Context menu](#context-menu-optional)).
- **Session storage.** Chrome and Edge are told to keep `storage.session` away from content scripts (`setAccessLevel`). Firefox has no such call and never exposes session storage to content scripts, so the routes are private there too. The Firefox smoke test checks this.
- **Background.** The same `background.js` runs as an event page instead of a service worker. Firefox unloads it when idle and starts it again on the next event, as Chrome does with the worker.
- **Not supported:** Firefox for Android (no windows API).

**Internals**

- Request-ID de-duplication is in memory only (the worker stays alive while a message is in flight).
- Window labels ("Window 1", ...) are session-local numbers assigned by the extension; native window names are not available to extensions.
- The extension name, store description and shortcut descriptions follow the browser language only, not the language setting (they come from `_locales/`).

## Verification status

- **Automated Node suite:** 117 tests (`npm test`) pass on Node 24.22.3, including `tests/firefox.test.js` (the derived Firefox manifest, and the controller with Firefox's API differences). They run against a fake `chrome` API; the content-script tests run the real `content.js` and `eligibility.js` in a `node:vm` context with a fake DOM. They include `tests/i18n.test.js`: dictionary completeness and placeholders, locale matching, the language setting, the localized badge tooltip, menus and in-page notices, and the toolbar icon color and background setting.
- **Automated real-browser smoke test** (`tests/browser/smoke.mjs`), macOS (Apple Silicon), headless. Re-run on 2026-11-30 after the UI redesign and the Firefox changes: Chrome for Testing 152.0.7977.75 and Microsoft Edge 158.0.4370.45, 28/28 checks passed on each. It covers basic A to B routing, `target=_blank`, ineligible clicks staying native, reuse of the dedicated tab, pause/resume, the site blocklist (add and remove), a loopback link not being routed, both context-menu items being created when the permission is held, same-origin reload, routing after the service worker was stopped, a window rule, and a closed destination (native fallback, badge `!`). Test-only deviation: the copy of the extension under test gets `host_permissions: ["http://smoke.test/*"]` and the `contextMenus` permission pre-granted, because permission prompts and toolbar clicks cannot be automated. So it exercises the persistent-site-access path (registered content scripts plus `executeScript`) but **not** `activeTab`, permission prompts, or the popup and options page UI.
- **Automated Firefox smoke test** (`tests/browser/smoke-firefox.mjs`), macOS (Apple Silicon), headless, 2026-11-30: Firefox 161.0, 39/39 checks passed (37 before the welcome page's all-websites ask was added). It runs the same routing checks as the Chrome test over WebDriver BiDi, installs the Firefox package's manifest as a temporary add-on, and also checks that `chrome.*` returns promises in Firefox, that content scripts can't read session storage, that the welcome page names Firefox, that it asks for all websites with its reasons and that **Not now** closes the ask, that the menu is off after install and the Settings button turns it on, that **Change shortcuts** opens Firefox's shortcut manager, that **New window** leaves the user's window in front, and that routing continues after the event page has been idle past its (lowered) timeout. Same test-only deviation: `host_permissions: ["http://smoke.test/*"]` in the copy under test. Mozilla's linter (`web-ext lint`) reports no errors for the Firefox package, and one warning that concerns only Firefox for Android, which LinkRelay doesn't support. Firefox renders the panel, settings and welcome pages correctly in headless screenshots (zh-TW, dark).
- **Quick manual pass (user-reported, 2026-11-29, macOS, browser/version not recorded; done on the old UI, before the redesign):** the user reported that a short manual check worked: loading unpacked, an A to B route set from the popup via the toolbar click (`activeTab` path), the permission prompt for site access and revocation in the browser's extension settings, the options page, and the focus / background-tab options. The full manual checklist rows were not filled in.
- **Redesigned UI, rendered but not hand-checked:** the popup, settings and welcome pages were rendered headless in Chrome for Testing for screenshots (en, zh-TW, zh-CN, ja; light and dark; 360px popup, 1440px and 390px pages).
- **Still unverified in a real browser:**
  - the redesigned popup, settings and welcome pages in a real browser session (only headless screenshots exist), and the language switch and welcome-on-first-install behavior by hand;
  - loss of temporary access after a cross-origin navigation, and reauthorization on reopening the popup;
  - browser restart behavior and prerendering;
  - SPA, shadow DOM, iframe and SSO sites;
  - which branded browser the manual pass used; Chrome and Edge not each confirmed manually;
  - Firefox by hand: the toolbar panel itself (rendered only as a tab), `activeTab`, the site-access prompt, and the **New window** flow with real window focus (the headless test checks only which window reports focus);
  - Windows and Linux;
  - nothing beyond the above for FR-13 / FR-16: manual checks #35–38 (site blocklist in the popup, allowlist mode, local-network link, context menu) were reported done by the user on 2026-11-29 with no failures reported (macOS, browser not recorded; result cells not filled in).
- Use the manual checklist in [TESTING.md](TESTING.md) to verify, and record results there. The manual Result cells there are still "Not run".
- This is not a security certification; see [SECURITY.md](SECURITY.md).

## License

GPL-3.0-only, see [LICENSE](LICENSE). The bundled Inter font is under the SIL Open Font License 1.1 (`fonts/OFL.txt`); the UI icons in `lib/icons.js` are from Lucide (ISC License).
