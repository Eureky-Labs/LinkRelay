<p align="center">
  <img src="linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Open Links in Another Window</h1>

<p align="center">
  <sub>by</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Click a link in one browser window. It opens in the window you choose.<br>
  The page you clicked on stays where it is.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="License: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome and Edge 116 or later">
  <img src="https://img.shields.io/badge/Firefox-140%2B-2f6fed" alt="Firefox 140 or later">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 interface languages">
</p>

<p align="center">
  <b>English</b> ·
  <a href="docs/readme/README.id.md">Bahasa Indonesia</a> ·
  <a href="docs/readme/README.de.md">Deutsch</a> ·
  <a href="docs/readme/README.es.md">Español</a> ·
  <a href="docs/readme/README.fr.md">Français</a> ·
  <a href="docs/readme/README.it.md">Italiano</a> ·
  <a href="docs/readme/README.pt-BR.md">Português (Brasil)</a> ·
  <a href="docs/readme/README.ru.md">Русский</a> ·
  <a href="docs/readme/README.ja.md">日本語</a> ·
  <a href="docs/readme/README.ko.md">한국어</a> ·
  <a href="docs/readme/README.zh-CN.md">简体中文</a> ·
  <a href="docs/readme/README.zh-TW.md">繁體中文</a>
</p>

<p align="center">
  <img src="docs/media/lr-demo.gif" width="720" alt="LinkRelay in action: in Window 1 the LinkRelay panel is set to send links to Window 2; clicking “How tide tables are made” in Window 1 opens it as a new tab in Window 2 while Window 1 stays put.">
</p>

Keep search results, a reading list or documentation in one window and read every link in another: on a second monitor, beside your notes, or in the window you're already working in. LinkRelay is an extension for Chrome, Microsoft Edge and Firefox on desktop. It runs entirely in your browser: no account, no analytics, and no network requests of its own.

## Install

**Chrome Web Store:** [Add LinkRelay to Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

If Chrome's Enhanced protection is on, installing may show "This extension is not trusted by Enhanced Safe Browsing". Chrome shows this for extensions from new developers until they have followed the store's policies for a few months ([Chrome Help](https://support.google.com/chrome/answer/2664769)). Choose **Continue to install** to add LinkRelay.

**Microsoft Edge Add-ons:** [Get LinkRelay for Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Firefox Add-ons:** [Add LinkRelay to Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**From source, Chrome or Edge 116+:**

1. Download this repository (Code → Download ZIP) and unzip it, or `git clone` it.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the `linkrelay` folder (the one with `manifest.json`).
4. Pin LinkRelay from the puzzle-piece menu in the toolbar.

**From source, Firefox 140+:** Firefox needs its own manifest, so build the package first (Node.js 22 or later).

1. Run `cd linkrelay && npm run package`. It writes `dist/linkrelay-firefox-<version>.zip`.
2. Open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on…**, then pick that zip.
3. Pin LinkRelay from the extensions (puzzle-piece) menu in the toolbar.

A temporary add-on is removed when Firefox quits.

## How to use it

1. Open two browser windows.
2. In the window you read in, open a website and click the LinkRelay icon (or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Pick the window links should open in, then press **Start sending links**.
4. Click a link. It opens in the other window, and the icon shows **ON** while links from this tab are being sent.

<p align="center">
  <img src="store-assets/store-2-setup.png" width="640" alt="The LinkRelay panel: “Off for this tab”, the This tab / Whole window switch, Window 2 selected as the destination, and the Start sending links button.">
</p>

## Features

- **One tab or a whole window.** Send links from just this tab, or from every tab in the window, including tabs you open later on sites you've allowed.
- **New tab or one reused tab.** Open each link in a new tab, or keep reusing one tab in the other window. Other tabs are never touched.
- **Stay where you are.** Choose whether to switch to the new tab and whether to bring that window to the front.
- **Named windows**, so "Window 2" can become "Research".
- **Pause all** with one click when links should open normally for a while.
- **Site lists.** Allow or block specific sites, or send links only from sites you've listed.
- **Normal clicks stay normal.** Ctrl-click, Cmd-click, middle-click, right-click and download links work as usual.
- **Always open some links in the other window.** List sites such as `google.com/maps`, and links to them open in the other window from any page, without starting a route. Or list sites where every link should go there.
- **Alt+Shift+click** (⌥⇧-click on a Mac) opens a single link in the other window.
- **Optional right-click menu:** "Open link in the route's window".
- **12 languages:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. The interface follows your browser's language, or pick one in Settings.
- **Light and dark mode**, and six toolbar icon colors.

## Privacy and permissions

LinkRelay never stores the links you click or your browsing history, and sends nothing anywhere. Routes live in session memory and end when you close the browser. The full details are in [PRIVACY.md](linkrelay/PRIVACY.md) and [SECURITY.md](linkrelay/SECURITY.md).

| Permission | Why |
|---|---|
| `activeTab` | Clicking the icon gives temporary access to that one tab, so its link clicks can be sent. |
| `scripting` | Adds the click listener to the tab you set up. It reads only the address of a link you click. |
| `storage` | Keeps routes in session memory and saves your settings on this device. |
| `contextMenus` *(optional)* | Only if you turn on the right-click menu in Settings. Firefox calls it `menus` and can't make it optional, so there it's held from install. It shows no prompt and gives no access to pages, and the menu still stays off until you turn it on. |
| Site access *(optional)* | Not in the install prompt. The welcome page that opens after install explains why LinkRelay needs it and what it won't do with it, then asks for all websites; you can choose **Not now**. You can also allow one site with **Always allow**, or all websites in Settings, so that every tab in a window can send links. You can remove it at any time. |

## Languages

The interface ships in 12 languages. The translations beyond English, Chinese and Japanese are new and haven't been reviewed by native speakers yet, so corrections are very welcome: open an issue or a pull request against `linkrelay/lib/locales/<language>.js`. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a new language.

## Development

There is no build step and there are no runtime dependencies: the `linkrelay` folder is the extension. Node.js 22 or later is needed only for the tests and tools.

```sh
cd linkrelay
npm test          # unit and integration tests (node:test, a fake chrome.* API)
npm run check     # syntax and manifest checks
npm run package   # dist/linkrelay-<version>.zip (Chrome Web Store, Edge Add-ons)
                  # and dist/linkrelay-firefox-<version>.zip (addons.mozilla.org)
```

The Firefox build uses the same files with a manifest derived by `linkrelay/tools/firefox-manifest.mjs`: an event page instead of a service worker, the add-on ID and minimum version, and the `menus` permission.

`linkrelay/TESTING.md` lists what the automated tests cover and the manual checklist for a real browser. The detailed user guide (badge states, site access, rule precedence, known limitations) is in [`linkrelay/README.md`](linkrelay/README.md), and the original product specification is in [`LinkRelay.md`](LinkRelay.md).

```
linkrelay/            the extension (load this folder unpacked)
├── manifest.json
├── background.js     service worker (an event page in Firefox)
├── content.js        click listener injected into routed tabs
├── popup.*  options.*  welcome.*  ui.css
├── lib/              routing, state, permissions, i18n and locales/
├── _locales/         manifest strings in 12 languages
├── tests/            node:test suites and a real-browser smoke test
└── tools/            check and package scripts, Firefox manifest
store-assets/         store screenshots, promo tile and translated descriptions
docs/media/           demo and welcome videos, and their sources
docs/store/           Chrome Web Store and Firefox Add-ons listings, permission justifications, privacy answers
```

## Contributing

Bug reports, translations and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first. LinkRelay keeps a few rules on purpose: no network requests, no analytics, no remote code, and no permission it doesn't need.

## License

Copyright (C) 2026 Eureky Labs

LinkRelay is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License, version 3, as published by the Free Software Foundation (GPL-3.0-only). It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See [LICENSE](LICENSE).

The Eureky Labs name and logo are trademarks of Eureky Labs and aren't covered by the GPL; see [TRADEMARKS.md](TRADEMARKS.md).

Third-party material:

- The bundled [Inter](https://rsms.me/inter/) font is under the SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](linkrelay/fonts/OFL.txt)).
- The UI icons in `linkrelay/lib/icons.js` are from [Lucide](https://lucide.dev) (ISC License).
- The demo, screenshots and welcome video were made with the [Stageshow](https://github.com/benjitaylor/skills) kit (MIT License); their sources are in [`docs/media/source/`](docs/media/source/).
