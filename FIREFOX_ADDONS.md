# Firefox Add-ons (AMO) listing: LinkRelay

> Last updated: 2026-11-29

Everything the addons.mozilla.org (AMO) Developer Hub asks for when you submit the Firefox version of LinkRelay, ready to paste. It is the Firefox counterpart of `CHROMEWEBSTORE.md`. AMO descriptions accept a limited set of Markdown (not HTML), so the description below is written in Markdown; paste the text inside the code blocks as is.

Facts about AMO come from Mozilla's Extension Workshop pages and the public AMO API, read on 2026-11-30. Anything I could not confirm is marked **Not verified** so you can check it on screen while you submit.

## Before you submit

1. **Mozilla account.** Register or log in at https://addons.mozilla.org (a free Mozilla account; there is no developer fee, unlike the Chrome Web Store's US$5). Then open the Developer Hub: **Submit Your First Add-on**.
2. **Make the GitHub repository public.** The reviewer note and the listing both link to https://github.com/Eureky-Labs/LinkRelay (source, issues, privacy policy). The repository is private until you say otherwise, so the links 404 for everyone else until then. Open them in a private window to check.
3. **Build the package** from the commit you are releasing (`dist/` isn't in git, so an old zip may be lying around):
   ```sh
   cd linkrelay
   npm test && npm run check && npm run package
   ```
   This writes `dist/linkrelay-firefox-<version>.zip` (and the Chrome zip) at the repository root. Check the new zip's `manifest.json`: `menus` is under `permissions`, there is no `optional_permissions`, and `browser_specific_settings.gecko` holds the ID, `strict_min_version` and `data_collection_permissions`.
4. **Run Mozilla's linter** on the new zip: `npx web-ext lint` on the unzipped package. On 2026-11-30 it reported 0 errors, 0 notices and 1 warning. The warning is about Firefox for Android only (`data_collection_permissions` needs Android 142); LinkRelay doesn't support Android (it has no windows API), so it is expected. The AMO upload runs the same validator.
5. **Load the zip once** in Firefox (about:debugging → This Firefox → Load Temporary Add-on) and click through the panel, Settings and welcome pages (see `linkrelay/TESTING.md`, section B2).
6. **Re-read the Add-on Policies.** Mozilla's page says a revised version takes effect on 2026-12-01. I could not see what changes, so skim https://extensionworkshop.com/documentation/publish/add-on-policies/ before you submit.
7. In the Developer Hub: choose **On this site** (listed), upload the zip, then follow the steps below.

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

## Submission steps

### Upload Version

1. Choose **On this site** (listed on AMO). Self-distribution ("On your own") only signs the file and does not list it.
2. Upload the zip. The validator runs; you can only continue with no errors. Warnings do not block, but fix any about security or privacy first.
3. **Compatible platforms:** tick Firefox for desktop only. LinkRelay uses the `windows` API, which Firefox for Android does not offer, and the manifest has no `gecko_android` section. **Not verified:** whether the form still shows Android categories when Android is not ticked; leave the Android category field empty.
4. **Source code question** (the upload step asks whether you need to provide source code): answer **No**.

   Why that is correct: Mozilla requires source only when the code was produced by a minifier, a bundler or concatenator, a template engine, or "any other custom tool that takes files, applies pre-processing, and generates file(s)". LinkRelay has none of those. There is no bundler, minifier, transpiler or generated JavaScript; the `.js` files in the zip are the files in the repository as written. The only derived file is `manifest.json` (see the reviewer note below). Mozilla's pages do not state the "no source needed" case in so many words; they only say when it is needed. **Not verified:** the exact wording of the question on the form.

   If a reviewer asks for source anyway, the answer is the public repository at the tag for the version, and `npm run package` rebuilds the same files from it (the build only zips files and writes the derived manifest). Zip the repository (without `node_modules`, `dist`, `.git`) and upload it under **Manage Status & Versions → the version → Source code** if asked.
5. **Continue.** AMO then asks for the listing details (next section).

## Describe Add-on page

| Field | Value |
|---|---|
| Name | `LinkRelay – Open Links in Another Window`, from the manifest. Each language shows the brand LinkRelay followed by a translated description (`extName` in `_locales/<dir>/messages.json`, 45 characters at most). **Not verified:** AMO's character limit for the name (the Extension Workshop pages state none); 45 characters should fit. |
| Add-on URL | `linkrelay` (generated from the name; click **Edit** if you want another). It is permanent and must be unique. A lookup of `https://addons.mozilla.org/api/v5/addons/addon/linkrelay/` on 2026-11-30 returned "Not found", so the slug looked free. |
| Experimental | Leave unticked. |
| Requires payment, non-free services or extra hardware | Leave unticked. LinkRelay is free and needs nothing else. |
| Firefox categories (up to 2) | **Tabs** (see below) |
| Firefox for Android categories | Leave empty. |
| Support email | `contact@eurekylabs.com` (shown publicly; forwarding has not been verified, send a test message first) |
| Support website | `https://github.com/Eureky-Labs/LinkRelay/issues` |
| Homepage | `https://eurekylabs.com` (listed in Extension Workshop's guide as one of three optional support fields: homepage, support email, support page) |
| License | GPL-3.0-only: pick the GNU General Public License v3 entry in the list (**Details** explains each). **Not verified:** the exact label of that entry. The Eureky Labs name and logo are excluded from the license (see `TRADEMARKS.md`); the license field cannot express that, and it needs no mention on AMO. |
| Privacy policy | See below. |
| Notes for Reviewers | See the Review notes section. |

### Summary

The Developer Hub summary field is limited to **250 characters**. Mozilla's advice is to keep it as short as possible. The Chrome summary fits (106 characters):

```
Click a link in one browser window and it opens in another window you choose. Runs locally, no account.
```

AMO does not treat the summary as Markdown, so it is plain text. **Not verified:** whether AMO fills the summary from the manifest `description` on first upload. Check the field after upload and paste the text above if it differs.

### Description

AMO supports a limited Markdown in the description (bold, italic, links, lists, blockquote, code blocks); HTML is not supported and shows as plain text. Mozilla's Developer Hub preview has been reported as slightly broken for lists, so check the real listing page after you save. The text is the Chrome description, with Markdown formatting and the Firefox facts added (the right-click menu, shortcuts).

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
- The toolbar icon shows ON when links from the current tab are being sent.
- Ctrl-click, Cmd-click, middle-click and right-click keep working as usual.
- Optional right-click menu item: "Open link in the route's window". It is off until you turn it on in Settings.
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

One Firefox behavior is worth knowing but not worth listing: Firefox ignores a request to open a window without focusing it, so "New window" in the panel brings the new window to the front (LinkRelay then returns your window to the front and preselects the new window the next time you open the panel). It is covered in the reviewer note.

### Categories

I read the extension categories from the public AMO API (`https://addons.mozilla.org/api/v5/addons/categories/`) on 2026-11-30. The list for Firefox extensions is: Alerts & Updates, Appearance, Bookmarks, Download Management, Feeds, News & Blogging, Games & Entertainment, Language Support, Other, Photos, Music & Videos, Privacy & Security, Search Tools, Shopping, Social & Communication, Tabs, Web Development. There is no Productivity category.

- **Choose: Tabs.** It is the category for tab and window tools.
- A second category is optional (the form allows up to 2). I would leave it empty. Mozilla warns that adding unneeded categories can backfire. If you want one, **Other** is the least wrong, but it adds little.

### Tags

Entered under Basic Information, as keywords. Suggested: `links`, `windows`, `tabs`, `multi-monitor`, `productivity`, `open links`. **Not verified:** a limit on the number of tags.

### Privacy policy

Mozilla's pages say a privacy policy is required when the add-on uses personal data or when data leaves the user's device. LinkRelay sends nothing anywhere and collects nothing, so ticking the box is not required. Ticking **This add-on has a privacy policy** anyway costs nothing and answers the question before a user asks it. The policy field takes Markdown, and Mozilla's guide says to put the full text in the listing even if you host it elsewhere. Short text to paste:

```
LinkRelay collects no data and sends nothing anywhere. It makes no network requests of its own, has no account, analytics or tracking, and never stores the links you click or your browsing history.

On this device it stores your routes in session memory (cleared when the browser closes) and your settings: default opening mode, interface language, icon color and style, whether the right-click menu is on, and your allowed and blocked site lists (host names only). Nothing is synced or sent.

Full policy: https://github.com/Eureky-Labs/LinkRelay/blob/main/linkrelay/PRIVACY.md
```

That URL works once the repository is public.

### Data collection declaration

There is no Developer Hub question for this; it comes from the manifest. `data_collection_permissions: { required: ["none"] }` tells Firefox that LinkRelay collects or transmits no data, and the install prompt and about:addons show "no data collected". Since 2025-11-03 AMO requires the key for every new add-on, and Firefox 140 (desktop) is the first release that reads it. Nothing to tick.

### Permissions

AMO has no per-permission justification field (unlike the Chrome Web Store). Firefox shows the permissions to users at install, and the justifications go to the reviewer in the notes below. For your own reference, what the Firefox build asks for:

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
| Icon | 128×128 in the package | Ready | `linkrelay/icons/icon-128.png` (AMO takes the listing icon from the manifest `icons`; Extension Workshop mentions 32×32 and 64×64 for uploads; **Not verified** which size AMO picks, 48 and 128 are both in the manifest) |
| Screenshot 1 | 1280×800 | Ready | `store-assets/store-1-overview.png` |
| Screenshot 2 | 1280×800 | Ready | `store-assets/store-2-setup.png` |
| Promo tile 440×280 | | Not used by AMO | `store-assets/promo-tile-440x280.png`. I found no AMO field for it in Mozilla's listing guide. |

Pixel sizes checked with `sips`: both screenshots are 1280×800 (PNG, 8-bit RGB), which is the size Mozilla recommends (1280×800 is the maximum display size; use a 1.6:1 ratio for other sizes). They suit AMO as they are. Screenshot 1 shows the route-on popup and a link opened in the second window. Screenshot 2 shows the popup's setup form. Both use the English interface. I did not check whether they show Chrome's browser frame; if they do and you want Firefox's, retake them in Firefox 140 or later. AMO takes only one set of screenshots for all languages; only the captions can be localized. Mozilla's advice is to keep text off the images and put the explanation in the caption.

Captions (paste, one per screenshot):

```
Screenshot 1: Links clicked in this window open in the other window. The toolbar icon shows ON.
```

```
Screenshot 2: Pick the window links should open in, then press Start sending links.
```

## Localized listings

Mozilla says almost all listing text, including the name, can be localized, with one set of images and localized captions. Add each language after the default (English) listing exists:

1. Developer Hub → your add-on → **Edit Product Page**.
2. Use the language selector on the listing form (**Not verified:** its exact label and location in the current Developer Hub), pick the language and paste the translated name, summary and description.

| Language | Summary | Description (paste as is; it is plain text, which is valid Markdown) |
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

(`_locales` is under `linkrelay/`.) The `.txt` descriptions are the Chrome ones: they use "•" bullets and capitalised headings, so they show as plain paragraphs and lines on AMO, which is fine. They are machine translations that no native speaker has reviewed. The summary of each is the manifest string `extDescription` in that locale's `messages.json` (AMO may already read it from the package; **Not verified**). Mozilla also says to choose a sensible default locale: leave it as English.

## Version notes

The "Version notes" field (release notes, shown on the version's page). Paste for 1.0.1 (the first version submitted to AMO; 1.0.0 stayed a draft here):

```
First release. Route link clicks from one tab, or from a whole window, to another window you choose, including links inside embedded pages (iframes) on sites LinkRelay can access. Or list sites whose links always open in the other window, list sites where every link does, or Alt+Shift+click a single link. New tab or one reused tab, site allow and block lists, window names, optional right-click menu, 12 interface languages. Collects no data.
```

## Review notes (Notes for Reviewers)

Paste into **Notes for Reviewers** on the Describe Add-on page (it is also under Manage Status & Versions → the version).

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
The extension collects and transmits nothing and makes no network requests (extension-page CSP: connect-src 'none'). Routes live in storage.session (cleared when the browser closes; Firefox never exposes it to content scripts). storage.local holds only preferences, the language choice, the toolbar icon color and style, the right-click menu switch, and host names the user adds to site lists. Link URLs are used once in memory to open the link and are never stored. manifest: data_collection_permissions required: ["none"].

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

## Review process

What Mozilla's docs say (Extension Workshop, "Signing and distribution overview"):

- Every upload first goes through automated validation (the same linter as `web-ext lint`). A pass is followed by automatic signing; for listed add-ons that means it is published right away.
- Mozilla says it can take **up to 24 hours** for a submission to be signed and published, or longer if it is selected for manual review.
- A human can review any add-on **at any time after submission**, including after it is live. A manual review can reject current or earlier versions or block the add-on. If an earlier version is public, visitors see that one; if none is, the listing is suspended.
- Reviewers judge against the Add-on Policies (unnecessary permissions, data handling, listing content, obfuscated code).
- Upload every new version from the add-on's own page, not as a new submission, or AMO treats it as a new add-on.

**Not verified:** typical manual review turnaround for non-Recommended listed add-ons. Mozilla's pages give no figure.

## What the user still has to do

- [ ] Make the GitHub repository public, and open the privacy policy and repository links in a private window to check them.
- [ ] Rebuild the Firefox zip (`npm test && npm run check && npm run package`) and confirm `menus` is in `permissions` in its `manifest.json`.
- [ ] Create or log in to the Mozilla account, and start the submission in the Developer Hub (free).
- [ ] Confirm contact@eurekylabs.com receives mail before it is shown publicly as the support email.
- [ ] Choose the GPL v3 entry in the license list.
- [ ] Add the English listing, screenshots and captions; then each of the 11 other languages, if you want them (machine translations, unreviewed).
- [ ] Paste the Notes for Reviewers text.
- [ ] Skim the Add-on Policies revision that takes effect on 2026-12-01.
- [ ] After approval, check the listing page in Firefox: description formatting (lists), screenshots, the install prompt (it should say that no data is collected and show no permission warnings for `menus`).

## Account and contact

| Field | Value |
|---|---|
| Publisher / display name | Eureky Labs (the AMO author name comes from your Mozilla account's profile; set it in your AMO profile) |
| Support email | contact@eurekylabs.com |
| Homepage | https://eurekylabs.com |
| Support site | https://github.com/Eureky-Labs/LinkRelay/issues |
| Trader status | **Not verified.** The Chrome Web Store asks about EU trader status. I could not confirm whether the Developer Hub asks the same; if it does, decide before you submit, as in `CHROMEWEBSTORE.md`. |

## Version history

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.0.1 | 2026-12-06 | First version for AMO: the 1.0.0 features with the new arc icon (all six colours, both styles), links inside iframes routed where LinkRelay has access to the iframe's site, the "Always open in the other window" lists and Alt+Shift+click. 1.0.0 was never submitted here. | Draft |
| 1.0.0 | 2026-11-30 | First release for Firefox 140 and later: same features as the Chrome version; `menus` held from install (the right-click menu stays off until turned on in Settings); no data collected. | Draft |

## Rejection history

None yet.
