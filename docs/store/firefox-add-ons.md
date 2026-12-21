# Firefox Add-ons (AMO) listing: LinkRelay

> Last updated: 2026-12-21 (1.0.3 public)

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
| Version | 1.0.3 (bump `linkrelay/manifest.json` for every upload; AMO rejects a version number that already exists for the add-on) |
| Manifest | V3, event page (`background.scripts: ["background.js"]`, `type: "module"`) |
| Add-on ID | `linkrelay@eurekylabs.com` (`browser_specific_settings.gecko.id`). Permanent on AMO. Never change it. |
| Minimum Firefox | 140.0 (desktop). First release that reads `data_collection_permissions`; also covers `optional_host_permissions` (128) and `commands.openShortcutSettings` (137). 140 is an ESR release. |
| Data collection | `data_collection_permissions: { required: ["none"] }` |
| Incognito | `not_allowed` |
| Package | `dist/linkrelay-firefox-1.0.3.zip` from `npm run package` (limit on AMO: 200 MB; this is under 1 MB) |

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
| License | MIT License. AMO asks for the license with each version: pick **MIT License**. Versions submitted before 2026-12-21 were GPL-3.0-only. The Eureky Labs name and logo are excluded from the license (see `TRADEMARKS.md`). |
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

LinkRelay is free and open source, under the MIT License. Source code, issues and translations:
https://github.com/Eureky-Labs/LinkRelay

Made by Eureky Labs: https://eurekylabs.com
```

One Firefox behavior is explained to reviewers rather than in the listing: Firefox ignores a request to open a window without focusing it, so "New window" in the panel brings the new window to the front (LinkRelay then returns your window to the front and preselects the new window the next time you open the panel). It is covered in the reviewer note.

### Category

**Tabs**, the category for tab and window tools. AMO has no Productivity category. No second category.

### Tags

AMO now offers only a fixed list of tags (ad blocker, privacy, youtube and so on). None fits LinkRelay, so the listing has no tags.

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
| Icon | Uploaded on the listing (Edit Product Page); AMO does not use the manifest `icons` for the listing | Uploaded 2026-12-21 (the 1.0.1 listing had shown AMO's default icon until then) | `linkrelay/icons/icon-128.png` (128×128 PNG, the blue tile) |
| Screenshots 1–5 | 1280×800 | Uploaded 2026-12-07 | `store-assets/store-1-overview.png` … `store-5-menu-privacy.png`, in that order |
| Promo tile 440×280 | | Not used by AMO | AMO has no field for it. |

All five are 1280×800 PNG, the size Mozilla recommends, with the English interface. AMO takes one set of screenshots for all languages; only the captions are localized.

Captions (English):

1. `Links clicked in this window open in the other window. The toolbar icon shows ON.`
2. `Pick the window links should open in, then press Start sending links.`
3. `Send links from every tab in a window, name your windows and choose how links open.`
4. `Choose which sites send links: allowed and blocked site lists in Settings.`
5. `Send a single link from the right-click menu (optional). LinkRelay collects no data.`

## Localized listings

English is the default listing. AMO has no Indonesian locale, so 10 other languages get a translated name, summary and description (images are shared). AMO reads the names and summaries from the package's `_locales`; the descriptions come from these files:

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

The "Version notes" field (release notes, shown on the version's page). For 1.0.3 (1.0.2 was never submitted here, so these notes include its fix):

```
The 16-pixel toolbar icon is now the 32-pixel drawing scaled down, so the arrow no longer breaks into fragments on screens without high-DPI scaling. All six colours, with or without a background. LinkRelay is now under the MIT License. No other changes.
```

For 1.0.1 (the first version for AMO; 1.0.0 was never submitted there):

```
First release. Route link clicks from one tab, or from a whole window, to another window you choose, including links inside embedded pages (iframes) on sites LinkRelay can access. Or list sites whose links always open in the other window, list sites where every link does, or Alt+Shift+click a single link. New tab or one reused tab, site allow and block lists, window names, optional right-click menu, 12 interface languages. Collects no data.
```

## Review notes (Notes for Reviewers)

Sent to Mozilla's reviewers as **Notes for Reviewers** (AMO limit: 3,000 characters, line breaks counted as two).

```
LinkRelay 1.0.3 by Eureky Labs. Source: https://github.com/Eureky-Labs/LinkRelay (MIT License).

SOURCE CODE
No bundler, minifier, transpiler or generated JavaScript: the .js files in the package are the repository files as written. Only manifest.json is derived, by linkrelay/tools/firefox-manifest.mjs (event-page background, gecko ID, strict_min_version, data_collection_permissions, menus as a required permission). Build: "cd linkrelay && npm run package" (it only zips files). web-ext lint: no errors; one warning about Firefox for Android, which isn't supported (no windows API).

HOW TO TEST
1. Open two Firefox windows, A and B.
2. In A, open any http(s) website.
3. Click the LinkRelay toolbar icon (or press Alt+Shift+L), pick window B, press "Start sending links".
4. Click a link in A: it opens in B, and A stays where it is. Ctrl-click, middle-click and right-click behave normally.
No account is needed.

DATA AND NETWORK
Collects and transmits nothing; makes no network requests (extension-page CSP: connect-src 'none'). Routes live in storage.session (cleared when the browser closes). storage.local holds only settings and the site lists the user enters. Clicked URLs are used once in memory and never stored. data_collection_permissions: required ["none"].

PERMISSIONS
- activeTab: the toolbar click (or shortcut) gives temporary access to that tab, so its link clicks can be sent.
- scripting: injects the click listener into the tab the user set up and into sites the user allowed. It reads only the address of a clicked link.
- storage: routes (session) and settings (local). Nothing is synced.
- menus: required because Firefox can't make menus optional. No install warning, no page access. The menu items stay off until the user turns them on in Settings (menuEnabled, default off).
- optional_host_permissions http(s)://*/*: never in the install prompt. Requested only on a user click (the welcome page, which explains why and offers "Not now"; "Always allow" in the panel; Settings). Removable at any time.
- No tabs permission. Incognito: not_allowed.

FIREFOX-SPECIFIC
- Firefox ignores windows.create({focused: false}), so "New window" brings the new window forward; LinkRelay refocuses the user's window and preselects the new one.
- Shortcuts are managed in about:addons (the Settings button calls commands.openShortcutSettings, Firefox 137+).
- strict_min_version 140.0: the first release that reads data_collection_permissions.

Docs: linkrelay/PRIVACY.md, linkrelay/SECURITY.md, linkrelay/TESTING.md. Contact: contact@eurekylabs.com.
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
| 1.0.3 | 2026-12-21 | License: MIT (was GPL-3.0-only). Includes the 1.0.2 icon fix: 16px toolbar icon: the 32px drawing scaled down, in all six colours and both styles, so the arrow no longer breaks into fragments on screens without high-DPI scaling (such as 1920×1080). | Submitted 2026-12-21; public the same day (auto-approved). Listing descriptions in all 11 locales switched to the MIT sentence the same day. The version's License field still says GPL-3.0-only: AMO copies the previous version's license and only the API can change it |
| 1.0.2 | 2026-12-21 | 16px toolbar icon: the 32px drawing scaled down, in all six colours and both styles, so the arrow no longer breaks into fragments on screens without high-DPI scaling (such as 1920×1080). | GitHub release only; never submitted (superseded by 1.0.3) |
| 1.0.1 | 2026-12-06 | First version for AMO: the 1.0.0 features with the new arc icon (all six colours, both styles), links inside iframes routed where LinkRelay has access to the iframe's site, the "Always open in the other window" lists and Alt+Shift+click. 1.0.0 was never submitted here. | Submitted 2026-12-07; public on AMO (checked 2026-12-21): https://addons.mozilla.org/firefox/addon/linkrelay/ |
| 1.0.0 | 2026-11-30 | First release for Firefox 140 and later: same features as the Chrome version; `menus` held from install (the right-click menu stays off until turned on in Settings); no data collected. | Never submitted (superseded by 1.0.1) |

## Rejection history

None yet.
