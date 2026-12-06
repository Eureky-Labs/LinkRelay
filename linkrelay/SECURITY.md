# Security

This document describes the permissions, trust boundaries and known limits of LinkRelay. It is a description of the design as implemented, not a security certification. See [Static review is not a certification](#static-review-is-not-a-certification).

## Permissions and rationale

Declared in `manifest.json` (the Firefox build's manifest differs only where noted below):

| Permission | Why it is needed |
| --- | --- |
| `activeTab` | When the user opens the popup (toolbar click or Alt+Shift+L), the browser grants temporary access to the current tab. This lets the worker see that tab's URL and inject the content script, without any standing host permission. |
| `scripting` | `chrome.scripting.executeScript` (inject the content script into an authorized tab) and `registerContentScripts` (register the content script for origins the user explicitly granted). |
| `storage` | `storage.session` for session-only routing rules; `storage.local` for three non-sensitive defaults (opening mode, activate tab, focus window) and the site allowlist/blocklist (host names only). |
| `optional_permissions`: `contextMenus` | Never granted at install. Requested only when you click **Enable context menu** on the options page (FR-16). It adds menu items and gives no access to page contents. A menu click grants `activeTab` for that tab, like opening the popup. Revoke it with **Disable context menu** or from the browser's extension details page. **Firefox:** the permission is called `menus`, and Firefox can't make it optional, so the Firefox build declares it in `permissions`. Firefox shows no install prompt for it and it gives no access to pages; the menu items are still created only after the user turns them on in Settings (stored as `menuEnabled`). |
| `optional_host_permissions`: `http://*/*`, `https://*/*` | Never granted at install and not in the install prompt. Requested at runtime only on a user gesture: for one origin pattern (popup), or for all HTTP(S) sites from the welcome page (after it explains why and what the extension won't do with it, with a **Not now** choice) or from the Settings page (after an explicit "I understand" confirmation). The browser's own prompt confirms each request. Grants are extension-wide, not limited to the source window. |

Explicitly **not** requested: `tabs`, `history`, `cookies`, `webRequest`, `debugger`, `nativeMessaging`, `unlimitedStorage`, `externally_connectable`, any mandatory `host_permissions`, and `contextMenus` as a mandatory permission (it is optional only; Firefox's `menus` is the one exception, explained above).

### Access check without the `tabs` permission

Without `tabs`, `tab.url` is populated only for tabs the extension has host access to (a granted optional host permission or a live `activeTab` grant). The worker uses this as its access check: a tab with an http(s) `url` is accessible, a tab without one is treated as "no site access", and a non-http(s) URL is treated as unsupported. The worker never calls `tabs.query` with URL filters and never reads titles. Listing windows and tab counts (for the destination list) and creating or updating tabs do not require `tabs`.

## Messaging boundaries

- There is **no** `externally_connectable` and no external message endpoint. Web pages and other extensions cannot message the worker.
- The worker derives the source tab and window from `sender.tab`, never from fields in the message.
- **Route requests** (`type: 'route'`) are accepted only from content scripts of this extension: the sender must carry `sender.tab` and a valid `frameId` (the top frame, or a subframe for links inside iframes), be an active (non-prerendered) document, and be in a non-incognito tab in a normal, non-incognito source window, from a frame whose URL is http(s). A subframe click is judged by its tab's page (route, site lists, host access) and, for the local-network guard, by its own frame as well. The worker then re-validates immediately before dispatch: a fresh `tabs.get` of the source tab, host access to it, the effective rule (pause, tab rule, window rule), the destination window (exists, normal, non-incognito, different from the source window), and the URL (http(s) only, bounded length, no credentials in the URL).
- **Privileged UI messages** (get state, set/clear routes, pause, aliases, preferences, create window) are accepted only when `sender.id` is this extension and the browser-supplied `sender.url` is under the extension's own origin (and `sender.origin`, when present, matches). This covers the popup and the options page; the options page opens in a tab, so it does carry `sender.tab`. Any other sender with `sender.tab` is treated as a content script and may send only `hello` and `route`; every other message type from it is rejected, as is any sender without `sender.tab` that is not an extension page.
- **Payload validation**: message types are looked up with `Object.hasOwn`, ids must be non-negative integers, scope and mode are checked against allow-lists, aliases are stripped of control characters and truncated to 40 characters, stored state is re-sanitized on every read.
- **Request-ID dedupe**: each click carries a random request ID (the content script generates 32 hex characters with `crypto.getRandomValues`, because `crypto.randomUUID` is unavailable on plain `http://` pages; the worker accepts `[A-Za-z0-9-]{8,64}`). The worker remembers recent IDs in memory only (60 s, at most 256) and rejects repeats, so a click is dispatched at most once. Results distinguish `dispatched`, definitive `rejected`, and `uncertain`; uncertain outcomes are never retried automatically.
- The worker also sends messages to content scripts (`state`, `notice`). The content script ignores them unless they come from this extension and not from a tab.

## Content Security Policy

`manifest.json` sets a strict policy for extension pages:

```text
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none';
object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
```

There are no inline scripts, no `eval`, no `new Function`, and no remote code. The extension code makes no `fetch`, XMLHttpRequest, WebSocket, EventSource or `sendBeacon` calls (`connect-src 'none'` also blocks them from extension pages).

## Content script threat boundaries

- Takes a click only when the worker's snapshot says so: any eligible link on a tab with an active route or on a site in **Every link on these sites**; otherwise only a link matching the user's **Links to these sites** entries (the snapshot carries those entries into the isolated world, where the page can't read them), or an Alt+Shift click (quick click) where the worker says quick clicks are on. The worker re-checks all of it (pause, site lists, rules, the entries, the quick-click setting) before dispatch and never trusts the snapshot or the message for the decision. A refused quick click never falls back to a same-tab navigation.
- Runs in the **isolated world**, in the top frame and in every subframe the extension has host access to (`allFrames: true`; frames without access, and frames without an http(s) URL, are skipped), as a classic script. It does not patch `history`, `window.open`, or any page API, and does not run page-provided code.
- **Inert until handshake**: it starts in passthrough mode, sends `hello` (carrying no URL or page data) to the worker, and intercepts clicks only after the worker replies that a route is active for this tab. Pause, permission changes, route changes and destination closure make the worker push an inactive state. Scripts on tabs without a route stay passthrough.
- It reads only the clicked link's `href`, `target` and `download` attributes (plus `base[target]` and the document base URI for resolution). It does not read page text, form values, cookies, storage or the clipboard.
- **Synthetic and untrusted events are ignored** (`event.isTrusted` must be true), as are already-prevented events and clicks with modifiers or a non-primary button.
- **Credential-bearing URLs** (`user:pass@host`) are never routed, by the content script and again by the worker.
- No `innerHTML`. In-page notices are built with DOM APIs, rendered with `textContent` inside a **closed shadow root**, and use fixed text from a built-in table (the worker can only select a code, not supply text).
- Idempotent: repeated injection reuses the first live instance, so there is one listener and one routing message per click. Each instance keeps a handle to the runtime it was installed with. After the extension is reloaded or removed, the orphaned instance notices that its runtime id is gone, detaches its own listeners and falls back to native behavior, and a fresh injection takes over. Even if two instances were ever live at once, the second sees the click as already prevented (`defaultPrevented`) and does not route, so a click is never routed twice.
- Prerendered documents send their `hello` only after activation (`prerenderingchange`), and the worker answers an inert snapshot to senders that are not in an active document. Subframe scripts say `hello` too; only the top frame's script updates the badge. Without a click to take (no route, no matching list entry, no quick click), the only message the script ever sends is the payload-free `hello`.

## Storage

- `chrome.storage.session` holds routing state (see [PRIVACY.md](PRIVACY.md)). The worker sets its access level to `TRUSTED_CONTEXTS`, so content scripts cannot read it. Firefox has no `setAccessLevel` and never exposes session storage to content scripts; the Firefox smoke test confirms a content script sees no `storage.session`.
- `chrome.storage.local` holds only the three default preferences and the site allowlist/blocklist, which contains only host names you added. Entries are normalized to bare host names, so pasted URLs never leave their path or query behind.
- `chrome.storage.sync` is never used. Link URLs, query strings, titles and click or browsing history are never stored.

## Limits of this design

- **A granted host permission technically enables access to website contents**, even though this code only reads link attributes. Permissions are an access boundary, not a sandbox against future code changes: a modified or malicious version of the extension that holds the same permissions could do more. Grant the narrowest access you need and revoke it afterwards; avoid all-sites access unless you need window-wide routing on arbitrary sites. Review the source before loading it.
- **Navigation differs from native clicks.** Destination pages are opened with `tabs.create` / `tabs.update`, which can differ from a native click in referrer, opener relationship, `rel`, `ping`, user activation and site-specific session or SSO flows. The destination website receives an ordinary navigation request. The best-effort fallback after a definitive failure (`location.assign` / `window.open(..., 'noopener')`) has the same caveats.
- **Initiator-less navigation.** Because `tabs.create` / `tabs.update` navigations have no page initiator, the browser treats them like a navigation the user started: `SameSite=Strict` cookies of the destination are sent, and protections for requests from public pages into the local network do not apply. Two mitigations: only trusted, unmodified clicks on real links are routed (a page cannot trigger routing by script), and a link from a public page to a literal local-network host (`localhost`, `*.localhost`, `*.local`, loopback, private, link-local and CGNAT IPv4 literals, `::1`, `fc00::/7`, `fe80::/10`) is refused and falls back to the page's own navigation. For a link inside a subframe (a routed click or the context menu), it may go to a local-network host only if that frame is itself provably local; frames without a resolvable host (`about:blank`, `srcdoc`, `data:`, a `blob:` from a public origin) count as public. Residual risk: a routed page could still lure a click on a link to a public site whose state-changing GET endpoint relies on `SameSite=Strict`, and host names that resolve to private addresses are not detected. Use the blocklist (or allowlist mode) to keep routing off untrusted sites.
- No self-updater: updates are manual, so you decide when new code runs.
- Routes depend on session IDs; they are never restored after a restart.
- Other known limitations (SPA handlers, shadow DOM, iframes, focus behavior, etc.) are listed in the README under "Known limitations and deviations". Not-implemented features (context menu, domain routing, import/export) are listed there too.

## Static review is not a certification

The code was written to a security-minded specification and covered by 117 automated unit and mock tests (including a static audit of the extension sources for network APIs, `eval`, `innerHTML`, `storage.sync`, console logging and remote URLs) and headless real-browser smoke tests (28 checks on Chrome for Testing 152 and Edge 158; 37 checks on Firefox 161; macOS, using test-only host permissions). No independent security audit or penetration test has been done. A quick manual pass of the popup, `activeTab`, permission prompts and options page was reported working by the user (macOS, browser not recorded); the user also reported manual checks of the site lists and context menu done without failures; the full manual checklist, Windows and Linux have not been verified in a real browser (see the README "Verification status"). Do not treat the absence of known issues as proof that none exist.

## Reporting issues

Please open an issue in the project repository. Describe the browser and version, platform, steps to reproduce, and expected versus actual behavior. Do not include private URLs or personal data in the report.
