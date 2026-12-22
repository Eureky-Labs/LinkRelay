# Microsoft Edge Add-ons listing: LinkRelay

> Last updated: 2026-12-22 (1.0.3 live; the simplified descriptions were submitted on 2026-12-22 and are in review)

What LinkRelay tells the Microsoft Edge Add-ons store (Partner Center): the listing, the privacy answers and the certification notes, kept here so anyone can check them against the code. It is the Edge counterpart of [chrome-web-store.md](chrome-web-store.md); most text is shared with it.

## Package

The Chrome package, unchanged: `dist/linkrelay-<version>.zip` from `npm run package` (see chrome-web-store.md). Partner Center reads the name, summary and the 12 languages from the package's `_locales`.

| Field | Value |
|---|---|
| Version | 1.0.3 (every upload needs a higher version) |
| Store ID | `0RDCKBM817RC` |
| CRX ID | `hpdndacppbgpnhfgedpnjpehmbmjjhli` |
| Listing URL | https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli |

Package validation gives one warning: the French summary (`extDescription` in `_locales/fr/messages.json`) contains a character Partner Center doesn't support (the narrow no-break space before the colon); it removes it and uses the rest.

## Availability

Public, all markets (241 on 2026-12-07), including future markets.

## Properties

| Field | Value |
|---|---|
| Category | Productivity |
| Website | https://eurekylabs.com/linkrelay |
| Support contact | contact@eurekylabs.com |
| Mature content | No |

## Privacy

The same answers as the Chrome Web Store's Privacy tab (single purpose, remote code: no, no data types ticked, all three certifications, privacy policy URL). Partner Center asks only about the required permissions (`activeTab`, `scripting`, `storage`); the justifications are the Chrome ones, except `storage`, which lists the 1.0.1 settings:

```
Keeps the user's routes in session memory, which is cleared when the browser closes. On this device it saves the user's settings: default opening mode, interface language, icon color and style, whether the right-click menu and Alt+Shift-click are on, and the site lists the user fills in. Nothing is synced or sent anywhere.
```

## Store listings

All 12 languages from the package, each with:

| Field | Source |
|---|---|
| Description | English: the description in chrome-web-store.md. Others: `store-assets/descriptions/<lang>.txt` |
| Extension logo (300×300) | `store-assets/logo-300x300.png`, rendered from `linkrelay/icons/colors/blue/tile.svg` with the same padding as `icon-128.png` |
| Small promotional tile | `store-assets/promo-tile-440x280.png` (English in every language) |
| Large promotional tile | `store-assets/marquee-1400x560.png` (English in every language) |
| Screenshots | English: `store-assets/store-1…5-*.png`. Others: `store-assets/localized/<lang>/store-1…5-*.png` |

Search terms (English only; up to 7 terms, 21 words in total): `open links in another window`, `second monitor`, `multiple monitors`, `link router`, `tab management`, `dual screen`, `send links`.

## Submission

Testers need no credentials. Partner Center (as of 2026-12-21) makes the notes box read-only when "No" is picked for the tester question, yet says every submission needs notes, so pick "Yes, I need to provide credentials, accounts, or other info" and paste these. Notes for certification (limit: 2,000 characters):

```
LinkRelay 1.0.3 by Eureky Labs. Open source (MIT License): https://github.com/Eureky-Labs/LinkRelay. No account or login is needed. Also published on the Chrome Web Store and Firefox Add-ons.

HOW TO TEST
1. Open two Edge windows, A and B.
2. In A, open any http(s) website.
3. Click the LinkRelay toolbar icon (or press Alt+Shift+L), pick window B, press "Start sending links".
4. Click a link in A: it opens in B, and A stays where it is. Ctrl-click, middle-click and right-click behave normally.
Other features: "Whole window" in the panel, the "Other window" site lists in Settings, Alt+Shift+click on a single link, and the optional right-click menu (Settings).

PERMISSIONS
- activeTab + scripting: after the user clicks the icon, a click listener is added to that tab. It reads only the address of a link the user clicks.
- storage: routes (session storage, cleared when the browser closes) and settings on this device. Nothing is synced or sent.
- contextMenus (optional): requested only if the user turns on the right-click menu in Settings.
- http/https host access (optional): never in the install prompt. Requested only on a user click (the welcome page, which offers "Not now"; "Always allow" in the panel; Settings), so every tab in a window can send links. Removable at any time.

DATA
Collects and transmits no data and makes no network requests (extension-page CSP: connect-src 'none'). No remote code; nothing is minified or generated. Privacy policy: https://github.com/Eureky-Labs/LinkRelay/blob/main/linkrelay/PRIVACY.md
Contact: contact@eurekylabs.com
```

## Version history

| Version | Date | Status |
|---|---|---|
| 1.0.3 | 2026-12-21 | Submitted 2026-12-21; live the same day (store API reports 1.0.3, updated 2026-12-21 21:40). The description's license sentence switched to MIT in all 12 languages. License: MIT (was GPL-3.0-only). Includes the 1.0.2 icon fix: 16px toolbar icon: the 32px drawing scaled down, in all six colours and both styles, so the arrow no longer breaks into fragments on screens without high-DPI scaling (such as 1920×1080). |
| 1.0.2 | 2026-12-21 | GitHub release only; never submitted (superseded by 1.0.3). 16px toolbar icon: the 32px drawing scaled down, in all six colours and both styles, so the arrow no longer breaks into fragments on screens without high-DPI scaling (such as 1920×1080). |
| 1.0.1 | 2026-12-07 | Submitted 2026-12-07; live until 1.0.3 replaced it on 2026-12-21: https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli |

## Rejection history

None yet.
