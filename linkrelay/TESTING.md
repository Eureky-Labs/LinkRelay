# Testing

Three parts: automated tests (Node, mocked browser APIs), automated real-browser smoke tests (headless, dev-only; Chromium and Firefox), and a manual checklist for real Chrome and Edge, plus a short one for Firefox (B2). **The full manual checklist has not been run;** only a quick user-reported manual pass (see A2, done on the old UI before the redesign) was done. The redesigned popup, settings and welcome pages have not been checked by hand in a real browser. Every manual "Result" cell below is still pre-filled with "Not run"; the separate "Automated smoke" column records only what the smoke test covered.

## A. Automated tests

Requirements: Node.js 22 or later (the test script uses a glob pattern, which needs Node 21+). No dependencies, no install step.

```sh
cd linkrelay
npm test                           # runs: node --test "tests/**/*.test.js"
node --test "tests/**/*.test.js"   # same thing
npm run check                      # runs tools/check.mjs: JSON + syntax + classic-script checks
```

Status: 117 tests across nine files, all passing on Node 24.22.3. The browser API is replaced by a fake `chrome` object in `tests/helpers/fake-chrome.js`.

- **`tests/eligibility.test.js` (13)**: event checks (trusted, primary button, no modifiers, not prevented), link checks (`href`, fragments, `download`, `target` values including inherited `<base target>`, schemes, credentials in URLs, form controls and editable content), URL validation, `findLink` over the composed path, and the frozen API object.
- **`tests/routing.test.js` (22)**: rule selection (precedence of pause, tab rule, disabled tab exception and window rule; static rule problems; state sanitization) and dispatch with the fake chrome API: sender validation (top frame, incognito, http(s) only), request-ID de-duplication, new tab versus dedicated tab, serialization of concurrent clicks, closed or invalid destination, focus failure not treated as a failed dispatch, `rejected` versus `uncertain` results, IDs in the message being ignored in favor of `sender.tab`, revoked access.
- **`tests/lifecycle.test.js` (26)**: setRoute validation, the privileged-message boundary (content scripts and foreign senders refused; the options page opened in a tab is privileged), end-to-end set/disable/enable/clear, the "Leave this tab out" exception, window rules (injection into accessible tabs only, newly opened tabs, `hello` on unrelated windows), tab/window removal, tab moves, dedicated tab dragged out, worker restart and reconcile, reset on fresh session, pause and the keyboard command, permission grant/revoke and registration, restricted-mode reload and cross-origin loss, popup/options state, and a check that storage never contains URLs.
- **`tests/content.test.js` (12)**: runs the real `content.js` and `eligibility.js` in a `node:vm` context with a fake DOM (and no `crypto.randomUUID`, as on plain `http://` pages): passthrough until handshake, one prevented and routed click, duplicate injection, ineligible interactions, state pushes and stale sequence numbers, messages from other senders ignored, rejection fallback, uncertain results, delivery failures, orphaned script after an extension reload, reinjection taking over from the orphan, and prerendered documents handshaking only after activation.
- **`tests/sites.test.js` (9)**: FR-13 entry normalization (host names only, punycode, rejected schemes and credentials), list sanitizing and caps, subdomain matching without lookalikes, blocklist-over-allowlist precedence, the local-network guard (literal loopback, private, link-local, IPv4-mapped IPv6 and decimal IPv4), the router refusing public-to-local routing with a native fallback, the popup blocklist toggle (content script told to go inert, badge `!`, restored on removal), allowlist mode, input validation and the privileged-only boundary, and that persistent storage holds only host names.
- **`tests/menu.test.js` (7)**: FR-16 menu items created only while the optional permission is held (link item limited to HTTP(S) pages and links; pause item on the toolbar icon), idempotent recreation and recreation on startup, dispatch through the active rule, pause / no route / blocklist / invalid URLs refused with an in-page notice, the local-network guard for the page and for a subframe (failing closed for frames without a resolvable local host: `about:`, `srcdoc`, `data:`, foreign `blob:`), clicks ignored without the permission, and the pause toggle.
- **`tests/i18n.test.js` (10)**: dictionary completeness and placeholders for all twelve locales (en, id, de, es, fr, it, pt-BR, ru, ja, ko, zh-CN, zh-TW), the `_locales` manifest strings for each, locale matching (including zh-HK / zh-MO / zh-Hant to Traditional Chinese, other zh to Simplified, every pt variant to pt-BR, and the legacy `in` code to Indonesian), the language setting (`uiLanguage`) and its validation, the localized badge tooltip, right-click menu items and in-page notices, and the toolbar icon color and background setting (`iconColor`, `iconStyle`): defaults, `setIcon` paths, validation, and that web pages cannot change it.
- **`tests/firefox.test.js` (8)**: the Firefox manifest derived by `tools/firefox-manifest.mjs` (event page, add-on ID, `strict_min_version` 140.0, no data collection, `menus` as a required permission, everything else identical to `manifest.json`), and the controller against the fake's Firefox mode (`createFakeChrome({ firefox: true })`): starting without `storage.session.setAccessLevel`, the menu permission name read from the manifest, the menu staying off until `setMenuEnabled` turns it on (and surviving a restart; refused from web pages and in Chrome), and **New window** refocusing the user's window only when the new one took focus, with the panel offering the new window first.
- **`tests/manifest.test.js` (7)**: permission set and absence of forbidden permissions, CSP string, referenced files exist, icon sizes, a static source audit (no network APIs, `eval`/`new Function`, `innerHTML`, `storage.sync`, console logging or remote URLs), no inline scripts or handlers in the HTML pages, and session storage restricted to trusted contexts.

These tests show the logic is consistent against a fake browser. They do not prove that real Chrome or Edge behaves the same way.

## A2. Real-browser smoke test (automated, dev-only)

`tests/browser/smoke.mjs` is a zero-dependency script that drives a real Chromium-based browser. It is not part of `npm test`.

```sh
CHROME_PATH="/path/to/Google Chrome for Testing" node tests/browser/smoke.mjs
# or point CHROME_PATH at Microsoft Edge's binary; add --headed for a visible window
```

How it works:

- Launches the browser with `--remote-debugging-pipe --enable-unsafe-extension-debugging` and loads the extension through the CDP command `Extensions.loadUnpacked` (branded Chrome 137+ ignores `--load-extension`).
- Uses `--use-mock-keychain --password-store=basic` (otherwise macOS Keychain access can hang the browser's network stack in non-interactive runs), disables HTTPS upgrades, and maps the host `smoke.test` to 127.0.0.1 so the test pages are insecure contexts, like ordinary `http://` sites.
- Uses trusted mouse input and a local HTTP server; no external network access.
- **Test-only deviation:** the copy of the extension under test gets `host_permissions: ["http://smoke.test/*"]`, because permission prompts and toolbar clicks cannot be automated. It therefore exercises the persistent-site-access path (registered content scripts plus `executeScript`) but **not** `activeTab`, permission prompts, or the popup and options page UI. Routes are set by sending messages to the worker, not through the popup.

Results obtained on 2026-11-29, macOS (Apple Silicon), headless:

| Browser | Result |
| --- | --- |
| Chrome for Testing 152.0.7977.75 | 28/28 checks passed (re-run after the UI redesign, and again on 2026-11-30 after the Firefox changes) |
| Microsoft Edge 158.0.4370.45 | 28/28 checks passed (re-run on 2026-11-30 after the UI redesign and the Firefox changes) |

The 28 checks: extension loads unpacked without a build step; source page is an insecure context; both context-menu items exist (the test copy pre-grants `contextMenus` as a required permission, so, as in the Firefox build, the stored setting is the switch and the test turns it on with `setMenuEnabled`; checked with `contextMenus.update`, menus are not clicked); `setRoute` accepted with badge `ON`; basic A to B creates exactly one tab in B with the link URL; source page unchanged; `target=_blank` routed; Cmd-click (macOS) / Ctrl-click not routed; fragment link, `download` attribute, `target=_top`, page `preventDefault` and credential URL not routed; synthetic `element.click()` not routed; reuse dedicated tab creates one tab then reuses it; duplicate injection still gives one destination tab per click; paused gives native navigation; resume routes again; a blocklisted source site keeps native navigation and routing resumes after removing it; a link to a loopback address is not routed and navigates natively; same-origin reload still routes; after stopping the service worker (CDP `Target.closeTarget` on the worker) routing continues from session state; window rule accepted; a newly opened authorized tab in the window routes; badge `!` after the destination window closed; destination closed gives native navigation in the source (no link loss).

### Firefox (`tests/browser/smoke-firefox.mjs`)

```sh
FIREFOX_PATH=/Applications/Firefox.app/Contents/MacOS/firefox node tests/browser/smoke-firefox.mjs   # --headed for visible windows
```

Firefox has no CDP, so this one drives Firefox over WebDriver BiDi (`--remote-debugging-port`, Node's built-in WebSocket, no dependencies):

- Installs a copy of the extension with the **derived Firefox manifest** as a temporary add-on (`webExtension.install`). The copy gets the same test-only `host_permissions: ["http://smoke.test/*"]`.
- BiDi won't navigate a tab to a `moz-extension:` URL, so privileged calls run in the welcome page the extension opens on install. Evaluating script there needs `MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1` (set for the child process only).
- Profile prefs: `network.dns.localDomains` maps `smoke.test` to the loopback address (pages stay insecure contexts); HTTPS-First/Only off; a fixed extension UUID; `extensions.background.idle.timeout` lowered to 2 s so the event page can unload between clicks throughout the run.
- Trusted clicks come from `input.performActions`; Firefox's "log in with credentials?" prompt is dismissed.
- `SMOKE_SCREENSHOTS=<dir>` also saves the welcome, settings and panel pages as PNGs. BiDi can't capture extension pages, so for this the copy also gets `<all_urls>` (for `tabs.captureVisibleTab`). The pages then show broad site access, so use a run without it for check results.

Result obtained on 2026-11-30, macOS (Apple Silicon), headless: **Firefox 161.0, 37/37 checks passed.** The same 28 routing checks as above, except that the worker-stop check becomes "routing continues after 6 s idle with a 2 s event-page timeout" and the context-menu check goes through the Settings page. Plus these Firefox checks: the add-on installs; the welcome page opens on install and names Firefox 140 (not Chrome and Edge); `chrome.*` returns promises; the copy holds its test host access; content scripts see no `storage.session`; the menu is off after install; the Settings note mentions no permission prompt; **Turn on right-click menu** (a trusted click) creates both items; **Change shortcuts** opens `about:addons`; after **New window** the user's window is back in front.

Not covered on Firefox: the toolbar panel as a real panel (only rendered in a tab for screenshots), `activeTab`, the site-access prompt, real window focus (headless reports focus but shows no windows), browser restart.

Also on 2026-11-30: Mozilla's add-on linter (`npx web-ext lint` on the unzipped Firefox package) reported 0 errors, 0 warnings, 0 notices.

**Quick manual pass (user-reported, 2026-11-29, on the old UI before the redesign):** the user ran a short manual check on macOS and reported that it worked: loading unpacked, an A to B route set from the popup on an `https://` site via the toolbar click (`activeTab` path), granting site access from the popup (permission prompt) and revoking it from the browser's extension settings (routing stops), the options page rules table and buttons, and the focus / background-tab options. Browser and version were not recorded, and the individual rows in the checklist below were not filled in.

**Still unverified in a real browser** (not exercised by the smoke test or the quick manual pass above):

- The redesigned popup, settings and welcome pages by hand in a real browser session. They were only rendered headless in Chrome for Testing for screenshots (en, zh-TW, zh-CN, ja; light and dark; 360px popup, 1440px and 390px pages). (Edge passed the automated smoke test after the redesign on 2026-11-30 but was not used for screenshots.)
- Loss of temporary access after a cross-origin navigation, and reauthorization on reopening the popup.
- Browser restart behavior.
- Prerendering in a real browser (covered only by the Node content-script test).
- SPA, shadow DOM, iframe and SSO sites.
- Which branded browser and version the manual pass used (not recorded); Chrome and Edge were not each confirmed manually.
- Windows and Linux (macOS only).
- Which browser was used for the manual checks; Chrome and Edge were not each confirmed. (Update: manual checks #35–38 (site blocklist in the popup, allowlist mode, local-network link, context menu) were reported done by the user on 2026-11-29 with no failures reported (macOS, browser not recorded; result cells not filled in).)

## B. Manual browser checklist

### Setup

1. Load the extension unpacked in Chrome (`chrome://extensions`) and/or Edge (`edge://extensions`); pin the icon (see README).
2. Serve the fixtures over http (file:// pages are not supported):

   ```sh
   cd linkrelay/tests/fixtures
   python3 -m http.server 8000
   ```

3. Open **Window A** (normal window) with `http://localhost:8000/links.html`. Open **Window B** (a second normal window, any page). Keep the extensions page handy for reloading and for the service-worker inspector.
4. Fixtures:
   - `links.html`: numbered link cases (1.1 to 16) with the expected behavior printed next to each. Section 16 has ten links for rapid clicking.
   - `target.html`: shows the URL it was opened at (relative link 2.1 opens it with `?x=1`).
   - `base-target.html`: declares `<base target="namedframe">`; its plain link must stay native.
5. Default setup used in most rows: popup in A, scope **This tab**, destination Window B, **A new tab for each link**, **Switch to the new tab** on, **Bring that window to the front** off (both under **Options**), **Start sending links**. The badge should show `ON`.
6. "Source unchanged" means Window A's tab keeps the same URL, scroll position and history entry.

Mark each manual Result cell Pass / Fail / Skipped, with browser version and OS in the notes. The "Automated smoke" column is informational: it notes where the headless smoke test (A2) covered the same behavior, always with the caveats in A2 (test-only host permission, no popup or options UI, routes set by worker messages), and it never replaces the manual result. The Edge smoke results cited in the "Automated smoke" column below predate the redesign; only Chrome for Testing was re-run. Tests use `https://example.com/` links, so a network connection is needed for the destination pages to load; routing itself can be judged from which tab navigates.

### Acceptance test matrix

| # | Test | Steps | Expected result | Result (Chrome) | Result (Edge) | Automated smoke |
|---|------|-------|-----------------|-----------------|---------------|-----------------|
| 1 | Basic link A to B | Default setup. In A click link 1.1. | Exactly one new tab in B at `https://example.com/`; A is unchanged. | Not run | Not run | Automated smoke: PASS (Chrome for Testing 152 headless, Edge 158 headless, macOS) |
| 2 | Window rule, existing authorized tabs | In A open two more tabs on `http://localhost:8000/links.html`. In the popup choose **Whole window**, destination B, **Always allow localhost** (or, in Settings → Site access → All websites, tick **I understand this covers every website.** and click **Allow all websites**), then **Start sending links**. Click link 1.1 in each A tab. | Each tab routes to B (badge `ON` on each tab); no A tab navigates. | Not run | Not run | Not covered |
| 3 | Window rule, newly opened authorized tab | With the row 2 setup, open a new tab in A at `http://localhost:8000/links.html`. Wait for load, then click link 1.1. | Routes to B once the script has initialized (badge `ON`). Clicks before `ON` may be native. | Not run | Not run | Automated smoke: PASS (same builds; access via test-only host permission) |
| 4 | Window rule, ungranted site | Window route set, no persistent access (revoke it first). In an A tab other than the one the popup was opened on, load `http://localhost:8000/links.html` and click link 1.1. | Native click (A navigates itself); badge `!`; opening the popup on that tab shows "This site needs access". | Not run | Not run | Not covered |
| 5 | Tab rule versus window rule | With the row 2 window route, open the popup in tab T1, choose **Send this tab elsewhere**, destination a third window C (or B with different options, e.g. reuse) and **Start sending links**. Click a link in T1 and in another A tab. Then in tab T2 click **Leave this tab out**; click a link in T2. Finally click **Include this tab again** in T2 and click a link in T2 again. | T1 follows its own tab rule; other tabs follow the window rule; T2 (marked exception) behaves natively, and its popup shows "This tab is left out" with **Include this tab again**. After removing the exception T2 follows the window rule again. | Not run | Not run | Not covered |
| 6 | Master pause / resume | With a working route, click **Pause all**. Click link 1.1. Click **Resume** (or run the "Pause or resume all routing" command if you assigned a key). Click again. | While paused: native, no badge. After resume: routes again without reconfiguring. | Not run | Not run | Automated smoke: PASS (same builds; pause/resume via worker message, not the popup button or command) |
| 7 | New tab, active/inactive x focus on/off | For each of the four combinations of **Switch to the new tab** and **Bring that window to the front** (under **Options**), click **Change**, set the boxes, click **Save changes**, and click link 1.1. | One new tab in B each time. Activate on: the new tab is B's active tab; off: B's previous tab stays active. Focus on: B comes to the front (may be limited by the OS); off: A stays in front. Never an extra navigation. Note platform behavior. | Not run | Not run | Not covered |
| 8 | Reuse dedicated tab | Mode **One tab, reused for every link**. Open an unrelated tab U in B first. Click link 1.1, then links 3.1 and 3.2. | The first click creates one dedicated tab in B; later clicks navigate that same tab (same tab ID; check via the tab title/behavior). U and any other tabs in B are unchanged. | Not run | Not run | Automated smoke: partial (same builds; one dedicated tab created, then reused; unrelated tab and closed/moved cases not checked) |
| 9 | Dedicated tab closed or moved | After row 8: close the dedicated tab; click a link. Repeat, but this time drag the dedicated tab into a different window; click a link. | A new dedicated tab is created in B each time; the moved/closed tab is not reused. | Not run | Not run | Not covered |
| 10 | Concurrent clicks | New-tab mode: in section 16 click several links in rapid succession (double-click, and click different links within a few hundred ms). Repeat in reuse mode starting with no dedicated tab. | New-tab mode: one tab per click, none lost, none duplicated. Reuse mode: exactly one dedicated tab exists afterwards. | Not run | Not run | Not covered |
| 11 | Ctrl/Cmd/Shift/Alt/middle/right click | Ctrl-click, Cmd-click, Shift-click, Alt-click, middle-click and right-click link 1.1. | Each is handled by the browser natively (new tab, new window, download, context menu...) and none is routed to B. | Not run | Not run | Automated smoke: partial (same builds; Cmd-click on macOS / Ctrl-click only) |
| 12 | Fragment / download / non-HTTP(S) / forms / buttons | Click 5.1, 5.2, 5.3, 6.1, 7.1, 7.2, 7.3, 7.4, 7.5 (button, then the blob link), 7.6, 8.1, 8.2 (submit), 8.3, 4.1, 4.2, 4.3, 14.1. Also open `base-target.html` and click its link. | All behave natively; nothing is routed. | Not run | Not run | Automated smoke: partial (same builds; fragment, download, target=_top, page preventDefault, credential URL only) |
| 13 | Source and destination same window | Try to set the destination to the source window (popup lists only other windows; also close all but one window and try **Start sending links**). To test the worker check: set a tab route to B, then drag that tab into B and click a link. | The popup cannot select the source window; with no other window it offers **New window**. A tab moved into its own destination window is not routed (status "Pick a different window"). | Not run | Not run | Not covered |
| 14 | Target closes before or during dispatch | Close B, then click link 1.1. Also try closing B right as you click (best effort). | No silent link loss: either the link opens natively as a best-effort fallback in A, or an in-page notice appears. Badge `!`, popup says "The other window was closed". No duplicate navigations. | Not run | Not run | Automated smoke: PASS (same builds; destination closed before the click: native navigation in source, badge `!`; mid-click race not tested) |
| 15 | Source tab closes / moves | Tab route in A: close the source tab (rule gone in Settings). Window route: close window A (rule gone). Tab route: move the tab to a third window (rule follows the tab). Window route: move a tab out of A. | Rules are removed when their source closes; a tab rule follows its tab; a tab moved out of a window-rule window no longer follows that window's rule. | Not run | Not run | Not covered |
| 16 | Worker suspends / restarts | With a working route, open the extension's service worker inspector (extensions page, "service worker" link) and stop it, or use `chrome://serviceworker-internals` / `edge://serviceworker-internals` and Stop. Wait a moment, then click link 1.1. Also leave everything idle for over a minute. | Routing continues without reconfiguring; the worker wakes on the click and the route survives (state in `storage.session`). | Not run | Not run | Automated smoke: PASS (same builds; worker stopped via CDP; idle over a minute not tested) |
| 17 | Browser restarts | With routes set, quit and restart the browser (restore previous session if offered). Open the Settings page and the popup. | No routes are restored; the Settings page lists none and the popup shows no route. IDs from the previous session are never used. | Not run | Not run | Not covered |
| 18 | Permission revoked | With persistent access granted and routing working on the page, revoke access (popup **Remove access**, or the browser's extension details page). Without reloading the page, click link 1.1. | The page's script is inert; click is native; badge `!`/empty; status says site access is missing. | Not run | Not run | Not covered |
| 19 | Cross-origin navigation in restricted mode | Temporary access only (no persistent grant). Route from a tab; navigate that tab to a different origin (e.g. type `http://127.0.0.1:8000/links.html` in the address bar); click a link. Then open the popup on that tab and click again. | After the cross-origin navigation clicks are native (badge not `ON`). After reopening the popup the tab is re-authorized and routing works. | Not run | Not run | Not covered |
| 20 | Same-origin reload | Temporary access only. Route from a tab, then reload it (same origin). Wait for load; click link 1.1. | Script is reinjected while the grant lasts; routes (allow a moment for badge `ON`). | Not run | Not run | Automated smoke: partial (same builds; same-origin reload routes, but via registered scripts, not the temporary-access reinjection) |
| 21 | Duplicate injection | Route from a tab, then reopen the popup and click **Change**, then **Save changes**, several times (each reinjects). Click link 1.1 once. | One destination navigation only, one tab created. | Not run | Not run | Automated smoke: partial (same builds; duplicate injection gives one tab per click; not done through the popup) |
| 22 | Synthetic click / malformed message / invalid scheme | Click 13.1's button (script calls `anchor.click()`), and the 7.x and 14.1 links. Malformed messages cannot be sent from a web page (no `externally_connectable`); they are covered by the Node tests only. | 13.1 navigates natively in A; nothing is routed. Invalid schemes remain native. | Not run | Not run | Automated smoke: partial (same builds; synthetic `element.click()` not routed) |
| 23 | Incognito / restricted browser pages | Try the popup on an incognito window (extension is not allowed there unless you enable it on the details page; it should stay unsupported), on `chrome://extensions` / `edge://extensions`, a new-tab page, the web store, and a `file://` page. | Not routed; the popup says "This page can’t send links" and hides the setup form. No route can be set on them. | Not run | Not run | Not covered |
| 24 | SPA links / shadow DOM / iframes / SSO | Click 9.1 (page calls `preventDefault`), 11.1 (open shadow root), 12.1 (iframe link), and a link on a real SPA site and a site that uses single sign-on if available. | 9.1 native/does nothing (not routed). 11.1 routes (open shadow DOM). 12.1 native (top frame only). SPA links with their own handlers and SSO flows are not guaranteed; record what happens. | Not run | Not run | Not covered |
| 25 | Privacy audit | Open the worker inspector, Network tab, and use the extension (set routes, route links, pause). Inspect `storage.session` and `storage.local` in the inspector's Application tab (or the console: `chrome.storage.session.get()`). | No network requests initiated by the extension. Storage contains no link URLs, query strings, titles or history. | Not run | Not run | Not covered |
| 26 | Installation | Remove the extension, then Load unpacked the `linkrelay` folder on each browser. | Loads without errors and without a build step; the extensions page shows no manifest errors; the popup and Settings page open. | Not run | Not run | Automated smoke: partial (same builds; loaded unpacked via CDP without a build; the extensions page and popup/options opening not checked) |

### Additional checks

| # | Test | Steps | Expected result | Chrome | Edge | Automated smoke |
|---|------|-------|-----------------|--------|------|-----------------|
| 27 | Relative URL | Click 2.1. | Opens `target.html?x=1` in B; the target page shows the full URL. | Not run | Not run | Not covered |
| 28 | Dynamic anchor | Click 10.1's button, then the new link. | The new link routes. | Not run | Not run | Not covered |
| 29 | Area element | Click the blue rectangle in 15. | Routes to B. | Not run | Not run | Not covered |
| 30 | `_blank` / `_self` | Click 3.1 and 3.2. | Both routed to B; A unchanged. | Not run | Not run | Automated smoke: partial (same builds; `target=_blank` routed) |
| 31 | Keyboard | Press Alt+Shift+L (Option+Shift+L on macOS). Assign a key to "Pause or resume all routing" and press it. | Shortcut opens the popup. The pause command toggles pause (check the popup). Note any shortcut conflicts. | Not run | Not run | Not covered |
| 32 | Permission prompt | In the popup click **Always allow <host>**. Then on the Settings page, under Site access → All websites, tick **I understand this covers every website.** and click **Allow all websites**. | The browser prompt appears (the popup may close); after accepting, reopening the popup shows "Always allowed" (or "All sites allowed") and routing works after a reload. **Remove access** (popup) and **Remove** / **Remove access to all websites** (Settings) work. | Not run | Not run | Not covered |
| 33 | Options page | Open **Settings** from the popup footer. Check the Active routes list; use **Turn off** / **Turn on** (or **Include tab again** on a tab exception) and **Remove** per rule; **Remove all routes**; edit window names; change the defaults (they save immediately); remove sites under Site access. | Actions take effect and the badge/popup update. | Not run | Not run | Not covered |
| 34 | Aliases and new window | Under **Options** in the popup, **Save name** for a destination; click **New window**. | The alias shows in the list; a new window is created and selected; check whether it takes focus on your platform. | Not run | Not run | Not covered |
| 35 | Site blocklist (popup) | With a route active on a site, open the popup and click **Turn off on this site**; click a link. Reopen the popup and click **Turn back on for this site**; click again. | First click navigates natively in A, badge `!` with the tooltip "Turned off on this site"; after turning it back on, the click routes to B. | Not run | Not run | Automated smoke: partial (same builds; blocklist add/remove via worker messages, not the popup buttons) |
| 36 | Allowlist mode (options) | Settings → Allowed and blocked sites: choose **Only allowed sites**, add a site you have routed with **Allow site**, then try a routed tab on another site. Paste a full URL (`https://example.com/a?b=1`) into an add box. | Only the allowed site routes; the other shows `!` "This site is not on the allowed list"; the pasted URL is stored as `example.com`. | Not run | Not run | Not covered |
| 37 | Local-network link | On a routed **public** site, click a link to `http://192.168.1.1/` or `http://localhost/` (e.g. via DevTools add an `<a>`). | Not routed; the source tab navigates natively (the browser's own protections apply). | Not run | Not run | Automated smoke: partial (same builds; loopback `127.0.0.1` link) |
| 38 | Context menu | Settings → **Turn on right-click menu** (accept the prompt). On a routed tab right-click a link → **Open link in the route’s window**; also try on a page with no route, and right-click the toolbar icon → **Pause or resume all routing**. Then **Turn off right-click menu**. | Prompt appears; the link opens in B; on an unrouted page nothing opens and a notice explains why; the toolbar item toggles pause; after disabling, the items disappear (or do nothing). | Not run | Not run | Automated smoke: partial (same builds; items created with the permission pre-granted; not clicked) |
| 39 | Welcome page, first install only | Remove the extension, then Load unpacked it again (a fresh install). Then click **Reload** on the extension card, and, if you can, load an updated copy. Open the popup and click **How it works**. | A tab with `welcome.html` (the three setup steps) opens once, on the fresh install only; reload and update do not open it. **How it works** opens it again. | Not run | Not run | Not covered |
| 40 | Language switch | Settings → Language and defaults → **Language**: pick 繁體中文, then 简体中文, 日本語, English. After each choice check the popup, the Settings page, the welcome page, the toolbar icon tooltip (hover), the right-click menu items (enable the right-click menu first), and an in-page notice (e.g. close the destination window and click a link; or right-click a link on an unrouted page). | All of these switch to the chosen language without reloading the extension. The extension name on the extensions page and the shortcut descriptions at `chrome://extensions/shortcuts` do not change (they follow the browser language only). | Not run | Not run | Not covered |
| 41 | Browser language follows a zh-TW browser | Start the browser with a Traditional Chinese UI (for example `--lang=zh-TW`, or the OS/browser language setting). Leave Language on **Browser language (…)**. Open the popup and Settings. Repeat with zh-HK or zh-CN if you can. | Traditional Chinese for zh-TW (also zh-HK, zh-MO, zh-Hant); Simplified for other zh; the Language list shows **Browser language (…)** naming the matched language. | Not run | Not run | Not covered |
| 42 | Popup on a browser page hides the form | Open the popup on `chrome://extensions` / `edge://extensions`, a new-tab page, the web store and a `file://` page. Once, also with an existing route in another tab of the same window. | The state card says "This page can’t send links"; the setup form (window cards, **Start sending links**) is hidden; only existing routes are shown. | Not run | Not run | Not covered |

## B2. Firefox manual checks

Setup: build with `npm run package`, then in Firefox 140 or later open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → `dist/linkrelay-firefox-<version>.zip`. Serve the fixtures as in B. Run the routing rows of B in Firefox as well. These rows cover what's different:

| # | Test | Steps | Expected result | Firefox | Automated smoke |
|---|------|-------|-----------------|---------|-----------------|
| F1 | Install | Load the zip. | A welcome tab opens and says it runs in Firefox 140 or later. No permission prompt appears. | Not run | Covered (welcome text) |
| F2 | Toolbar panel and `activeTab` | On `http://localhost:8000/links.html` in Window A, click the LinkRelay icon. Pick Window B, **Start sending links**, click a link. | The panel works like in Chrome; the link opens in B, A stays put. | Not run | Not covered |
| F3 | New window | In the panel click **New window**. | A new window opens; Firefox closes the panel; Window A comes back to the front. Click the icon again: the new window is already selected. | Not run | Partial (focus only, headless) |
| F4 | Site access prompt | In the panel click **Always allow <host>**; later revoke it in `about:addons` → LinkRelay → Permissions. | Firefox asks once; after revoking, routing in that site stops after a reload. | Not run | Not covered |
| F5 | Right-click menu | Settings → **Turn on right-click menu**. Right-click a link on a routed tab, and right-click the toolbar icon. Then **Turn off right-click menu**. | No prompt; both items appear and work; turning off removes them. | Not run | Covered (items created, not clicked) |
| F6 | Shortcuts | Settings → **Change shortcuts**. Assign a key to **Pause or resume all routing**. | Opens Firefox's **Manage Extension Shortcuts**; the key toggles pause. | Not run | Partial (page opens) |
| F7 | Event page idle | Set a route, leave Firefox idle for over a minute, click a routed link. | Routes as before. | Not run | Covered (2 s timeout) |
| F8 | Private window | Open a private window and the panel there. | LinkRelay isn't available in private windows (`incognito: not_allowed`). | Not run | Not covered |

### Worker suspend and browser restart: how to

- **Suspend the worker.** Chrome: `chrome://extensions`, open the extension's **service worker** link (opens DevTools); or open `chrome://serviceworker-internals`, find the extension's scope (`chrome-extension://<id>/`) and click **Stop**. Edge: same via `edge://extensions` and `edge://serviceworker-internals`. Opening DevTools on the worker keeps it alive; close DevTools (or Stop) before testing the restart behavior.
- **Browser restart.** Quit the browser completely, relaunch, and check the options page. Note whether the browser restored previous tabs; stale IDs must not produce active routes.

### Reporting results

Fill in the Result columns above and record browser version, OS and anything unexpected next to the row. Untested platforms (Windows, Linux) should stay marked "Not run". Do not change the "Automated smoke" column; it records only the 2026-11-29 headless run described in A2 (Chrome for Testing after the redesign, Edge before it).
