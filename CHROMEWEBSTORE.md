# Chrome Web Store listing: LinkRelay

> Last updated: 2026-12-06

Everything the Chrome Web Store developer dashboard asks for, ready to paste. The store strips Markdown from descriptions, so copy the text inside the code blocks as plain text.

## Before you submit

1. **Developer account.** Register at https://chrome.google.com/webstore/devconsole (one-time US$5 fee), set the publisher name to Eureky Labs, and verify contact@eurekylabs.com as the contact email (see Account and contact below).
2. **Make the GitHub repository public.** The privacy policy URL below points to GitHub and must load for anyone.
3. **Build the package.**
   ```sh
   cd linkrelay
   npm test && npm run check && npm run package
   ```
   This writes `dist/linkrelay-<version>.zip` at the repository root, with runtime files only.
4. **Load the zip's contents unpacked once and click through the popup, settings and welcome pages** (see `linkrelay/TESTING.md`).
5. In the dashboard: **New item**, upload the zip, then fill in the tabs below.

## Package

| Field | Value |
|---|---|
| Name (manifest) | LinkRelay – Open Links in Another Window (`__MSG_extName__`, localized; the toolbar tooltip is just LinkRelay) |
| Version | 1.0.1 (bump `manifest.json` for every upload; the store rejects a version that isn't higher) |
| Manifest | V3, `minimum_chrome_version` 116 |
| Package | `dist/linkrelay-1.0.1.zip` from `npm run package` |

## Store listing tab

**Name:** LinkRelay – Open Links in Another Window. It comes from the manifest. Each language shows the brand LinkRelay followed by a translated description (45 characters at most, from `extName` in `_locales/<dir>/messages.json`). One plain description, no keyword list: the store treats keyword lists in names as spam.

**Summary** (from `_locales/en/messages.json`, 106 of 132 characters; each of the 12 languages has its own in `_locales/`):

```
Click a link in one browser window and it opens in another window you choose. Runs locally, no account.
```

**Description** (English; paste as plain text):

```
LinkRelay opens the links you click in one browser window in another window you choose. The page you clicked on stays where it is.

Keep a list of search results, articles or documentation in one window and read every link in a second window: on another monitor, beside your notes, or in the window you are already working in.

WHAT IT DOES
• Sends ordinary link clicks from one tab, or from every tab in a window, to the window you pick.
• Opens each link in a new tab, or reuses one tab for every link.
• Can switch to the new tab and bring that window to the front, or leave you where you are.
• Lets you name windows so they are easy to tell apart.
• Pause everything with one click when links should open normally for a while.
• Allowed and blocked site lists, for when only some sites should send links.
• Always open some links in the other window, without starting a route: list sites such as google.com/maps, and links to them open there from any page. Or list sites where every link should go there.
• Alt+Shift-click (Option+Shift-click on a Mac) sends a single link to the other window.
• Links inside embedded pages (iframes) are sent too, on sites LinkRelay can access.
• The toolbar icon shows ON when links from the current tab are being sent.
• Ctrl-click, Cmd-click, middle-click and right-click keep working as usual.
• Optional right-click menu item: "Open link in the route's window". It works without a route too.
• Available in 12 languages: English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文.

HOW TO USE IT
1. Open two browser windows.
2. In the window you read in, open a website and click the LinkRelay icon.
3. Pick the window links should open in, then press Start sending links.
4. Click a link. It opens in the other window.

PRIVACY
LinkRelay runs entirely in your browser. There is no account, no analytics and no tracking, and the extension makes no network requests of its own. It never stores the links you click or your browsing history. Its install prompt asks for no site access. Right after install, its welcome page explains why it asks for access to all websites and what it won't do with it, and you can say no: then opening its panel gives it temporary access to the current tab only. You can allow specific sites, or all sites, at any time, and remove that access at any time.

Routes last until you close the browser.

OPEN SOURCE
LinkRelay is free and open source, under the GNU General Public License v3. Source code, issues and translations:
https://github.com/Eureky-Labs/LinkRelay

Made by Eureky Labs: https://eurekylabs.com
```

**Category:** choose the closest one in the dashboard's current list; tab and window tools usually go under **Productivity → Tools** or **Make Chrome Yours → Functionality & UI**. The store renamed its categories in 2024, so check the names in the dashboard.

**Language:** English is the default. The package has 12 `_locales`, so the dashboard lets you set a description for each of them: pick the language at the top of the Store listing tab and paste its file. The summary for each language comes from its `_locales/<dir>/messages.json` automatically.

| Language | Description file (plain text, paste as is) |
|---|---|
| Bahasa Indonesia | `store-assets/descriptions/id.txt` |
| Deutsch | `store-assets/descriptions/de.txt` |
| Español | `store-assets/descriptions/es.txt` |
| Français | `store-assets/descriptions/fr.txt` |
| Italiano | `store-assets/descriptions/it.txt` |
| Português (Brasil) | `store-assets/descriptions/pt_BR.txt` |
| Русский | `store-assets/descriptions/ru.txt` |
| 日本語 | `store-assets/descriptions/ja.txt` |
| 한국어 | `store-assets/descriptions/ko.txt` |
| 简体中文 | `store-assets/descriptions/zh_CN.txt` |
| 繁體中文 | `store-assets/descriptions/zh_TW.txt` |

They translate the English description above, and they quote each language's own interface labels (from `linkrelay/lib/locales/`). They are machine translations that no native speaker has reviewed yet. When the English description changes, update these files in the same commit.

### Graphics

| Asset | Size | Status | File |
|---|---|---|---|
| Store icon | 128×128 | ✅ Ready | `linkrelay/icons/icon-128.png` |
| Screenshots 1–5 | 1280×800 | ✅ Ready | `store-assets/store-1-overview.png`, `store-2-setup.png`, `store-3-whole-window.png`, `store-4-site-lists.png`, `store-5-menu-privacy.png` (Global screenshots, in this order) |
| Localized screenshots | 1280×800 | ✅ Ready | `store-assets/localized/<lang>/store-1…5-*.png` for the 11 non-English languages: pick the language at the top of the Store listing tab and upload its five under Localized screenshots. English leaves that slot empty and shows the global five. |
| Small promo tile | 440×280 | ✅ Ready | `store-assets/promo-tile-440x280.png` |
| Marquee promo tile | 1400×560 | ✅ Ready | `store-assets/marquee-1400x560.png` |
| Promo video | YouTube URL | ⬜ Optional | `docs/media/lr-demo.mp4` can be uploaded to YouTube |

The screenshots are 24-bit PNG without alpha, as the store requires. 1: the route-on popup and a link that has opened in the second window. 2: the popup's setup form. 3: the form on Whole window, with a named window and the Opening choices. 4: the settings page's allowed and blocked sites. 5: the right-click menu item beside the Privacy card. All match the current UI; each language shows the extension's own interface strings, while the headlines and page text are machine translations no native speaker has reviewed yet (like the descriptions). They are rendered from `docs/media/source/examples/lr-store/` (see the README there).

## Privacy tab

**Single purpose:**

```
LinkRelay opens links that the user clicks in one browser window in another browser window the user has chosen.
```

**Permission justifications:**

| Permission | Type | Justification (paste) |
|---|---|---|
| `activeTab` | permissions | When the user clicks the LinkRelay toolbar icon or presses its keyboard shortcut, LinkRelay gets temporary access to that one tab, so it can send the links the user clicks there to the window they picked. Nothing is accessed before that click, and the access ends when the tab moves to another site or closes. |
| `scripting` | permissions | Adds LinkRelay's click listener to the tab the user set up, and to tabs on sites the user chose to allow. The script only reads the address of a link the user clicks on a routed tab. It does not read or change page content. |
| `storage` | permissions | Keeps the user's routes in session memory, which is cleared when the browser closes. On this device it saves the user's settings: default opening mode, interface language, icon color, and the allowed and blocked site lists. Nothing is synced or sent anywhere. |
| `contextMenus` | optional permissions | Requested only if the user turns on the right-click menu in Settings. It adds "Open link in the route's window" to the link menu and "Pause or resume all routing" to the toolbar icon's menu. It gives no access to pages. |
| `http://*/*`, `https://*/*` | optional host permissions | Not in the install prompt. Requested only on a user click: "Allow all websites" on the welcome page shown after install (which first explains why it's needed and what the extension doesn't do with it, and offers "Not now"), "Always allow" for one site in the panel, or "Allow all websites" in Settings, so that every tab in a window, including tabs opened later, can send the links the user clicks without opening the panel on each tab. The user can remove this access at any time in the panel, in Settings, or on the browser's extension page. |

**Remote code:**

```
No, I am not using remote code.
```

All JavaScript ships in the package. The extension-page CSP is `script-src 'self'`.

**Data usage:** tick nothing. LinkRelay collects none of the listed data types.

| Data type | Collected | Notes for your own reference |
|---|---|---|
| Personally identifiable information | No | |
| Health information | No | |
| Financial and payment information | No | |
| Authentication information | No | |
| Personal communications | No | |
| Location | No | |
| Web history | No | Clicked link addresses are used once, in memory, to open the link, and are never stored or sent. |
| User activity | No | |
| Website content | No | |

**Certifications:** tick all three.

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Privacy policy URL:**

```
https://github.com/Eureky-Labs/LinkRelay/blob/main/linkrelay/PRIVACY.md
```

This works once the repository is public. Open the link in a private window to check it before you submit.

## Distribution tab

| Field | Value |
|---|---|
| Payment | Free |
| Visibility | Public. Choose Unlisted if you want a soft launch first. |
| Regions | All regions |

## Account and contact

| Field | Value |
|---|---|
| Publisher name | Eureky Labs |
| Contact email | contact@eurekylabs.com (shown publicly; the dashboard sends a verification email to it) |
| Homepage URL | https://eurekylabs.com |
| Support URL | https://github.com/Eureky-Labs/LinkRelay/issues |
| Trader status | The dashboard asks whether you publish as a trader (EU Digital Services Act). As a business brand, Eureky Labs is likely a trader. A trader's address, phone number and email are shown to users in the EU, so decide this before you submit. |

## Review notes

- **Broad host access is optional and user-initiated.** `optional_host_permissions` covers all http(s) sites, which reviewers look at closely. The justification above explains that it is not in the install prompt and is requested only on a click, after the welcome page explains it. If review asks, point to `linkrelay/SECURITY.md` and `linkrelay/PRIVACY.md`.
- **No `tabs` permission.** Window and tab enumeration don't need it, and the extension never reads tab URLs or titles.
- **Incognito** is `not_allowed`.

## Microsoft Edge Add-ons (optional, later)

The same zip can be submitted at https://partner.microsoft.com/dashboard/microsoftedge/ (free). Edge asks for similar listing and privacy fields; the text above can be reused.

## Version history

| Version | Date | Changes | Status |
|---|---|---|---|
| 1.0.1 | 2026-12-06 | New icon: the arc mark, in all six colours and both styles. Five store screenshots (three new) in all 12 languages, a new promo tile and a marquee tile. Links inside iframes (embedded pages) are routed too, where LinkRelay has access to the iframe's site. New: "Always open in the other window" lists (links to listed sites, every link on listed sites), Alt+Shift+click for one link, and the right-click item now works without a route (it then uses the other window). | Submitted for review 2026-12-06 (auto-publish on approval) |
| 1.0.0 | 2026-11-29 | First release: route link clicks from a tab or a whole window to another window; new or reused tab; site lists; window names; right-click menu; 12 interface languages. | Submitted 2026-12-03; live on the Chrome Web Store 2026-12-04: https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj |

## Rejection history

None yet.
