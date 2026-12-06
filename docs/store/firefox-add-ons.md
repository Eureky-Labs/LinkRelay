# Firefox Add-ons (AMO) listing: LinkRelay

> Last updated: 2026-12-07

What LinkRelay tells addons.mozilla.org (AMO) for the Firefox version: the listing text, the reviewer notes and the privacy answers, kept here so anyone can check them against the code. It is the Firefox counterpart of [chrome-web-store.md](chrome-web-store.md). AMO descriptions accept a limited set of Markdown (not HTML), so the description below is written in Markdown.

## Building the package

```sh
cd linkrelay
npm test && npm run check && npm run package
npx web-ext lint --source-dir <the unzipped Firefox package>
```

`npm run package` writes `dist/linkrelay-firefox-<version>.zip` (and the Chrome zip) at the repository root. Mozilla's linter reports no errors; its one warning concerns Firefox for Android, which LinkRelay doesn't support (it has no windows API).

## Package

| Field | Value |
|---|---|
| Name (manifest) | LinkRelay – Open Links in Another Window (`__MSG_extName__`, localized; the toolbar tooltip is just LinkRelay) |
| Version | 1.0.1 (bump `linkrelay/manifest.json` for every upload; AMO rejects a version number that already exists for the add-on) |
| Manifest | V3, event page (`background.scripts: ["background.js"]`, `type: "module"`) |
| Add-on ID | `linkrelay@eurekylabs.com` (`browser_specific_settings.gecko.id`). Permanent on AMO. Never change it. |
| Minimum Firefox | 140.0 (desktop). First release that reads `data_collection_permissions`; also covers `optional_host_permissions` (128) and `commands.openShortcutSettings` (137). 140 is an ESR release. |
| Data collection | `data_collection_permissions: { required: ["none"] }` |
| Incognito | `not_allowed` |
| Package | `dist/linkrelay-firefox-1.0.1.zip` from `npm run package` (limit on AMO: 200 MB; this is under 1 MB) |

The Firefox zip has the same runtime files as the Chrome zip. Only `manifest.json` differs, and it is generated from `linkrelay/manifest.json` by `linkrelay/tools/firefox-manifest.mjs` (the differences are listed at the top of that file).

## Source code

No source submission is needed. Mozilla asks for source only when the code was produced by a minifier, a bundler or concatenator, a template engine, or another tool that pre-processes files. LinkRelay has none of those: the `.js` files in the zip are the files in the repository as written. The only derived file is `manifest.json`, generated from `linkrelay/manifest.json` by `linkrelay/tools/firefox-manifest.mjs`. If a reviewer asks for source anyway, it is this repository at the tag for the version, and `npm run package` rebuilds the same files from it.

## Describe Add-on page

| Field | Value |
|---|---|
| Name | `LinkRelay – Open Links in Another Window`, from the manifest. Each language shows the brand LinkRelay followed by a translated description (`extName` in `_locales/<dir>/messages.json`, 45 characters at most). |
| Add-on URL | `linkrelay` |
| Experimental | No |
| Requires payment, non-free services or extra hardware | No |
| Firefox category | Tabs (AMO has no Productivity category) |
| Firefox for Android | Not supported (no windows API) |
| Support email | `contact@eurekylabs.com` |
| Support website | `https://github.com/Eureky-Labs/LinkRelay/issues` |
| Homepage | `https://eurekylabs.com/linkrelay` |
| License | GNU General Public License v3 (GPL-3.0-only). The Eureky Labs name and logo are excluded from the license (see `TRADEMARKS.md`). |
| Privacy policy | See below. |
| Notes for Reviewers | See the Review notes section. |

### Summary

Plain text, 106 of AMO's 250 characters (the same as the Chrome summary):

```
Click a link in one browser window and it opens in another window you choose. Runs locally, no account.
```

### Description

The Chrome description, with Markdown formatting and the Firefox facts added (the right-click menu, shortcuts).

```
LinkRelay opens the links you click in one browser window in another window you choose. The page you clicked on stays where it is.

Keep a list of search results, articles or documentation in one window and read every link in a second window: on another monitor, beside your notes, or in the window you are already working in.

**What it does**

- Sends ordinary link clicks from one tab, or from every tab in a window, to the window you pick.
- Opens each link in a new tab, or reuses one tab for every link.
- Can switch to the new tab and bring that window to the front, or leave you where you are.
- Lets you name windows so they are easy to tell apart.
- Pause everything with one click when links should open normally for a while.
- Allowed and blocked site lists, for when only some sites should send links.
- Always open some links in the other window, without starting a route: list sites such as google.com/maps, and links to them open there from any page. Or list sites where every link should go there.
- Alt+Shift-click (Option+Shift-click on a Mac) sends a single link to the other window.
- Links inside embedded pages (iframes) are sent too, on sites LinkRelay can access.
- The toolbar icon shows ON when links from the current tab are being sent.
- Ctrl-click, Cmd-click, middle-click and right-click keep working as usual.
- Optional right-click menu item: "Open link in the route's window". It is off until you turn it on in Settings, and it works without a route too.
- Keyboard shortcuts (open the panel: Alt+Shift+L; pause: set your own). Change them in Firefox's own shortcut manager: about:addons, the gear menu, Manage Extension Shortcuts.
- Available in 12 languages: English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文.

**How to use it**

1. Open two browser windows.
2. In the window you read in, open a website and click the LinkRelay icon.
3. Pick the window links should open in, then press Start sending links.
4. Click a link. It opens in the other window.

**Privacy**

LinkRelay runs entirely in your browser. There is no account, no analytics and no tracking, and the extension makes no network requests of its own. It never stores the links you click or your browsing history. It collects no data and says so to Firefox (the install prompt shows that no data is collected). Its install prompt asks for no site access. Right after install, its welcome page explains why it asks for access to all websites and what it won't do with it, and you can say no: then opening its panel gives it temporary access to the current tab only. You can allow specific sites, or all sites, at any time, and remove that access at any time.

Routes last until you close the browser.

**Open source**

LinkRelay is free and open source, under the GNU General Public License v3. Source code, issues and translations:
https://github.com/Eureky-Labs/LinkRelay

Made by Eureky Labs: https://eurekylabs.com
```

One Firefox behavior is explained to reviewers rather than in the listing: Firefox ignores a request to open a window without focusing it, so "New window" in the panel brings the new window to the front (LinkRelay then returns your window to the front and preselects the new window the next time you open the panel). It is covered in the reviewer note.

### Category

**Tabs**, the category for tab and window tools. AMO has no Productivity category. No second category.

### Tags

Entered under Basic Information, as keywords. Suggested: `links`, `windows`, `tabs`, `multi-monitor`, `productivity`, `open links`.

### Privacy policy

LinkRelay collects nothing and sends nothing, so AMO doesn't require a policy; the listing has one anyway:

```
LinkRelay collects no data and sends nothing anywhere. It makes no network requests of its own, has no account, analytics or tracking, and never stores the links you click or your browsing history.

On this device it stores your routes in session memory (cleared when the browser closes) and your settings: default opening mode, interface language, icon color and style, whether the right-click menu is on, whether Alt+Shift-click is on, and your site lists: host names, plus any path you typed under Links to these sites. Nothing is synced or sent.

Full policy: https://github.com/Eureky-Labs/LinkRelay/blob/main/linkrelay/PRIVACY.md
```

### Data collection declaration

There is no Developer Hub question for this; it comes from the manifest. `data_collection_permissions: { required: ["none"] }` tells Firefox that LinkRelay collects or transmits no data, and the install prompt and about:addons show "no data collected". Since 2025-11-03 AMO requires the key for every new add-on, and Firefox 140 (desktop) is the first release that reads it. Nothing to tick.

### Permissions

AMO has no per-permission justification field (unlike the Chrome Web Store). Firefox shows the permissions to users at install, and the justifications go to the reviewer in the notes below. What the Firefox build asks for:

| Permission | Type | Install prompt |
|---|---|---|
| `activeTab` | permission | No warning |
| `scripting` | permission | No warning |
| `storage` | permission | No warning |
| `menus` | permission (Firefox cannot make it optional) | No warning, and no access to pages |
| `http://*/*`, `https://*/*` | optional host permissions | Not in the install prompt. The welcome page explains it and asks for all sites (the user can choose "Not now"); also asked for per site in the panel, or for all sites in Settings |

The right-click menu items stay off until the user turns them on in Settings (stored setting `menuEnabled`, default off). In Chrome the same switch is the optional `contextMenus` permission.

### Remote code

AMO has no remote-code question. For the record: no remote code. All JavaScript ships in the package, the extension-page CSP is `script-src 'self'` with `connect-src 'none'`, and nothing is minified, obfuscated or generated.

## Images

| Asset | Size | Status | File |
|---|---|---|---|
| Icon | 128×128 in the package | Ready | `linkrelay/icons/icon-128.png` (from the manifest `icons`) |
| Screenshot 1 | 1280×800 | Ready | `store-assets/store-1-overview.png` |
| Screenshot 2 | 1280×800 | Ready | `store-assets/store-2-setup.png` |
| Promo tile 440×280 | | Not used by AMO | AMO has no field for it. |

Both are 1280×800 PNG, the size Mozilla recommends. Screenshot 1 shows the route-on popup and a link opened in the second window; screenshot 2 shows the popup's setup form. AMO takes one set of screenshots for all languages; only the captions are localized.

Captions:

```
Screenshot 1: Links clicked in this window open in the other window. The toolbar icon shows ON.
```

```
Screenshot 2: Pick the window links should open in, then press Start sending links.
```

## Localized listings

English is the default listing. The 11 other languages get a translated name, summary and description (images are shared), from these files:

| Language | Summary | Description (plain text, which is valid Markdown) |
|---|---|---|
| Bahasa Indonesia | `_locales/id/messages.json`, key `extDescription` | `store-assets/descriptions/id.txt` |
| Deutsch | `_locales/de/messages.json` | `store-assets/descriptions/de.txt` |
| Español | `_locales/es/messages.json` | `store-assets/descriptions/es.txt` |
| Français | `_locales/fr/messages.json` | `store-assets/descriptions/fr.txt` |
| Italiano | `_locales/it/messages.json` | `store-assets/descriptions/it.txt` |
| Português (Brasil) | `_locales/pt_BR/messages.json` | `store-assets/descriptions/pt_BR.txt` |
| Русский | `_locales/ru/messages.json` | `store-assets/descriptions/ru.txt` |
| 日本語 | `_locales/ja/messages.json` | `store-assets/descriptions/ja.txt` |
| 한국어 | `_locales/ko/messages.json` | `store-assets/descriptions/ko.txt` |
| 简体中文 | `_locales/zh_CN/messages.json` | `store-assets/descriptions/zh_CN.txt` |
| 繁體中文 | `_locales/zh_TW/messages.json` | `store-assets/descriptions/zh_TW.txt` |

(`_locales` is under `linkrelay/`.) The `.txt` descriptions are the Chrome ones: they use "•" bullets and capitalised headings, so they show as plain paragraphs and lines on AMO, which is fine. They are machine translations that no native speaker has reviewed. The summary of each is the manifest string `extDescription` in that locale's `messages.json`. Mozilla also says to choose a sensible default locale: leave it as English.

## Version notes

The "Version notes" field (release notes, shown on the version's page). For 1.0.1 (the first version for AMO; 1.0.0 was never submitted there):

```
First release. Route link clicks from one tab, or from a whole window, to another window you choose, including links inside embedded pages (iframes) on sites LinkRelay can access. Or list sites whose links always open in the other window, list sites where every link does, or Alt+Shift+click a single link. New tab or one reused tab, site allow and block lists, window names, optional right-click menu, 12 interface languages. Collects no data.
```

## Review notes (Notes for Reviewers)

Sent to Mozilla's reviewers as **Notes for Reviewers**.

```
LinkRelay 1.0.1 by Eureky Labs. Source: https://github.com/Eureky-Labs/LinkRelay (GPL-3.0-only).

SOURCE CODE
No source submission is needed: there is no bundler, minifier, transpiler, template engine or generated JavaScript. The .js files in the package are the files in the repository, as written. The only derived file is manifest.json: it is generated from linkrelay/manifest.json by linkrelay/tools/firefox-manifest.mjs (event-page background, gecko ID, strict_min_version, data_collection_permissions, and menus as a required permission instead of the optional contextMenus that Chrome uses). The package is built by "cd linkrelay && npm run package" from the repository root; it only zips files. Mozilla's web-ext lint reports no errors on this package; its one warning concerns Firefox for Android, which this add-on doesn't support (no windows API).

HOW TO TEST
1. Open two Firefox windows (A and B).
2. In window A, open any http(s) website (linkrelay/tests/fixtures/links.html served over http works as a test page; see linkrelay/TESTING.md).
3. Click the LinkRelay toolbar icon (or press Alt+Shift+L). In the panel, pick window B, then press "Start sending links".
4. Click a link in window A. It opens in window B, and window A stays where it is. Ctrl-click, middle-click and right-click still behave normally.
No account or login is needed.

DATA AND NETWORK
The extension collects and transmits nothing and makes no network requests (extension-page CSP: connect-src 'none'). Routes live in storage.session (cleared when the browser closes; Firefox never exposes it to content scripts). storage.local holds only preferences, the language choice, the toolbar icon color and style, the right-click menu and quick-click switches, and the site lists the user fills in (host names, plus an optional path in the "Links to these sites" list). Link URLs are used once in memory to open the link and are never stored. manifest: data_collection_permissions required: ["none"].

PERMISSIONS
- activeTab: clicking the toolbar icon (or the shortcut) gives temporary access to that tab, so LinkRelay can send the links the user clicks there to the window they picked. Nothing is accessed before that click.
- scripting: injects LinkRelay's click listener into the tab the user set up, and into tabs on sites the user chose to allow. The script reads only the address of a link the user clicks on a routed tab; it does not read or change page content.
- storage: routes in session memory; settings and site lists on this device. Nothing is synced.
- menus: required in the Firefox build because Firefox cannot make menus/contextMenus optional (its schema allows only menus.overrideContext as optional). It shows no install prompt and gives no access to pages. The right-click items ("Open link in the route's window", and "Pause or resume all routing" on the toolbar icon's menu) are still off until the user turns them on in Settings (stored setting menuEnabled, default off).
- optional_host_permissions http://*/*, https://*/*: not in the install prompt. Requested only on a user click: "Allow all websites" on the welcome page shown after install (which first explains why it's needed and what the extension doesn't do with it, and offers "Not now"), "Always allow" for one site in the panel, or "Allow all websites" in Settings, so that every tab in a window, including tabs opened later, can send links without opening the panel on each tab. The user can remove it at any time in the panel, in Settings, or in about:addons.
- No tabs permission: LinkRelay never reads tab URLs or titles. Incognito is not_allowed.

FIREFOX-SPECIFIC BEHAVIOR
- "New window" in the panel: Firefox ignores windows.create({focused: false}), so the new window comes to the front and the panel closes. LinkRelay brings the user's window back to the front and preselects the new window the next time the panel opens.
- Keyboard shortcuts are managed in Firefox's own shortcut manager (about:addons, gear menu, Manage Extension Shortcuts). The Settings button opens it with commands.openShortcutSettings (Firefox 137+).
- strict_min_version is 140.0 because that is the first release that reads data_collection_permissions.

Docs in the repository: linkrelay/PRIVACY.md, linkrelay/SECURITY.md, linkrelay/TESTING.md. Contact: contact@eurekylabs.com.
```

## Contact

| Field | Value |
|---|---|
| Publisher | Eureky Labs |
| Support email | contact@eurekylabs.com |
| Homepage | https://eurekylabs.com/linkrelay |
| Support site | https://github.com/Eureky-Labs/LinkRelay/issues |

## Version history

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.0.1 | 2026-12-06 | First version for AMO: the 1.0.0 features with the new arc icon (all six colours, both styles), links inside iframes routed where LinkRelay has access to the iframe's site, the "Always open in the other window" lists and Alt+Shift+click. 1.0.0 was never submitted here. | Draft |
| 1.0.0 | 2026-11-30 | First release for Firefox 140 and later: same features as the Chrome version; `menus` held from install (the right-click menu stays off until turned on in Settings); no data collected. | Draft |

## Rejection history

None yet.
