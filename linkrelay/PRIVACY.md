# Privacy

LinkRelay is made by Eureky Labs (https://eurekylabs.com). It works entirely inside your browser.

## No data leaves your browser

- No analytics, telemetry, tracking, crash reporting, accounts or cloud sync.
- No remote configuration and no remote code. All code ships in the extension package.
- The extension itself makes no network requests (the manifest CSP sets `connect-src 'none'` for extension pages, and the code contains no `fetch`, XMLHttpRequest, WebSocket, EventSource or `sendBeacon`).
- When a link is routed, the browser opens the link you clicked in the destination window. The destination website receives an ordinary navigation request, just as if you had opened the link yourself (details such as the referrer can differ from a native click; see SECURITY.md).
- The Settings and welcome pages link to https://eurekylabs.com ("by Eureky Labs"). It's an ordinary link: nothing is loaded from it, and it opens in a new tab only if you click it.

## What is stored

### `chrome.storage.session` (in memory, cleared when the browser session ends)

Readable only by extension pages; content scripts cannot access it. Contents:

- Routing rules: random rule ID, scope (`tab` or `window`), the source tab or window ID, the destination window ID, enabled flag, opening mode, activate/focus options, the dedicated tab ID, and a "destination closed" flag. These are browser-session IDs, not durable identities.
- The pause flag.
- Session-local window labels ("Window 1", ...) and any aliases you typed for windows.
- Which window is "the other window" for the always-open lists, if one was picked or used: a window ID.
- A change counter.

It is reset on extension install, update or reload, and at browser startup. Rules are removed as their tabs and windows close. Rules are never restored across a browser restart.

### `chrome.storage.local` (persistent)

- Your defaults for new routes: opening mode (new tab / reuse dedicated tab), switch to the new tab, and bring the destination window to the front. They are saved as soon as you change them on the Settings page.
- Your language setting, under the key `uiLanguage`: one of `auto` (follow the browser language), `en`, `id`, `de`, `es`, `fr`, `it`, `pt-BR`, `ru`, `ja`, `ko`, `zh-CN` or `zh-TW`. It holds only that choice.
- Your toolbar icon look, under the keys `iconColor` (`blue`, `ink`, `orange`, `teal`, `berry` or `violet`) and `iconStyle` (`tile` or `clear`). They hold only those choices.
- Firefox only: whether the right-click menu is on, under the key `menuEnabled` (`true` or `false`). In Chrome and Edge the browser's permission records this instead.
- The site allowlist and blocklist, and the **Every link on these sites** list, if you use them: the list mode and the **host names you added** (for example `example.com`). Entries are reduced to the host name before saving, so a pasted URL's path, query or fragment is never stored. "Turn off on this site" and "Always send links from this site" in the popup store the current page's host name, and only when you click them.
- The **Links to these sites** list, if you use it: the host names you added, each with the **path you typed**, if any (for example `google.com/maps`). Query and fragment are dropped before saving. Nothing is added to it automatically.
- Whether Alt+Shift+click (quick click) is on, under the key `quickClick`, if you turned it off.
- The lists stay on this device until you remove entries or uninstall the extension; they are never synced or sent anywhere.

### Never stored

- Link URLs or query strings.
- Page titles.
- Browsing history or click history.

A link URL exists only transiently in memory while a click is being routed, and is discarded afterwards. Short-lived request IDs (32 random hex characters, containing no URL) are kept in memory for de-duplication. On tabs without a route, the content script sends only a payload-free handshake message that contains no URL or page data.

The optional context menu (FR-16) stores nothing: the link address from a menu click is used once for the same checks as a routed click and then discarded.

`chrome.storage.sync` is never used.

## Site access

The install prompt asks for no site access. The bundled fonts load from the extension package (the manifest CSP allows `font-src 'self'` only); no font or other resource is fetched from the network. Temporary access comes from opening the popup on a tab. Persistent access is granted only if you click **Always allow** (one site) or **Allow all websites** (on the welcome page that opens after install, or on the Settings page) and confirm the browser prompt. The welcome page explains why before asking, and LinkRelay keeps working without it if you choose **Not now**. Granting access to a site lets the browser run the extension's content script there; the code is designed to read only the address of links you click on routed tabs. A host permission technically allows more, which is why it is opt-in and revocable at any time (popup, Settings page, or the browser's extension details page).

## Deleting your data

Remove the extension from `chrome://extensions`, `edge://extensions` or Firefox's `about:addons`. This deletes everything it stored. To clear only the session data without removing it, use **Remove** / **Remove all routes**, or reload the extension.

## Contact

Questions about this policy: contact@eurekylabs.com, or open an issue at https://github.com/Eureky-Labs/LinkRelay/issues.
