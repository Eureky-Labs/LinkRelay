# Changelog

Notable changes to LinkRelay, newest first. Each version has a [GitHub release](https://github.com/Eureky-Labs/LinkRelay/releases) with both packages and their SHA-256 checksums.

## [1.0.3] – 2026-12-21

The stores go from 1.0.1 straight to 1.0.3, so this is also the store release of the 1.0.2 icon fix.

### Changed

- LinkRelay is now under the MIT License. Versions 1.0.0 to 1.0.2 were released under GPL-3.0-only. The Eureky Labs name and logo are still not covered by the license (see [TRADEMARKS.md](TRADEMARKS.md)).

## [1.0.2] – 2026-12-21

Released on GitHub only. The stores got this fix in 1.0.3.

### Fixed

- The 16-pixel toolbar icon, which Chrome shows on screens without high-DPI scaling (such as 1920×1080), is now the 32-pixel drawing scaled down. The hand-drawn 16-pixel version broke the arrow into fragments, so the icon was hard to recognize. All six colours and both styles.

## [1.0.1] – 2026-12-06

On the Chrome Web Store since 2026-12-07. Also on Firefox Add-ons and Microsoft Edge Add-ons (submitted on 2026-12-07; both live by 2026-12-21).

### Added

- **Always open in the other window**, a new card in Settings with two lists that work without starting a route:
  - **Links to these sites:** from any page, a link to a listed site opens in the other window. An entry can include a path, so `google.com/maps` covers map links but not Google search results.
  - **Every link on these sites:** on a listed site, every link opens in the other window. The panel can add or remove the current site.
- **Quick click:** Alt+Shift+click (⌥ Option + ⇧ Shift + click on a Mac) sends one link to the other window. It is on by default and can be turned off in Settings.
- **The other window** for these: the window you pick in Settings, or else the only other window, or else a new window that LinkRelay opens and keeps using for the rest of the session. Links you click inside that window open normally.
- **Links inside iframes** (embedded pages) are routed too, when LinkRelay has access to the iframe's site.

### Changed

- New icon: the arc mark, in six colours, with or without a background.
- The right-click item **Open link in the route's window** now works without a route: the link opens in the other window.
- New Chrome Web Store screenshots, small promo tile and marquee tile, in 12 languages.

### Notes

- Pause, the blocklist, allowlist mode and a tab left out of a route all win over the new lists; a tab with an active route sends its links to the route's window.
- The new interface strings in 10 of the 12 languages are machine translations that no native speaker has reviewed yet. Corrections are welcome.

## [1.0.0] – 2026-12-03

First release. On the Chrome Web Store since 2026-12-04.

- Send ordinary link clicks from one tab, or from every tab in a window, to another window you choose.
- Open each link in a new tab, or reuse one tab in the other window; choose whether to switch to it and bring that window to the front.
- Window names, Pause all, allowed and blocked site lists, and an optional right-click menu.
- Ctrl-click, Cmd-click, middle-click, right-click and download links keep working as usual.
- 12 interface languages, light and dark mode, six toolbar icon colours.
- No account, no analytics, no network requests of its own.

[1.0.3]: https://github.com/Eureky-Labs/LinkRelay/releases/tag/v1.0.3
[1.0.2]: https://github.com/Eureky-Labs/LinkRelay/releases/tag/v1.0.2
[1.0.1]: https://github.com/Eureky-Labs/LinkRelay/releases/tag/v1.0.1
[1.0.0]: https://github.com/Eureky-Labs/LinkRelay/releases/tag/v1.0.0
