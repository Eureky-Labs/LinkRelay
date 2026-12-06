# Contributing to LinkRelay

Thanks for helping. Bug reports, translation fixes and pull requests are all welcome.

## Ground rules

LinkRelay exists to be focused and trustworthy, so a few things are not up for change:

- **No network requests, analytics, telemetry or remote code.** The extension-page CSP sets `connect-src 'none'`. Keep it that way.
- **No new permissions without a strong reason.** Site access stays optional and user-initiated, and the extension never asks for `tabs`, `history`, `cookies` or `webRequest`.
- **Never store link URLs, page titles or browsing history.**
- **No runtime dependencies and no build step.** Plain JavaScript modules, HTML and CSS; the `linkrelay/` folder is what ships.
- **No `innerHTML` with untrusted strings.** Build DOM nodes with `textContent`.

[`LinkRelay.md`](LinkRelay.md) is the original specification, and [`linkrelay/SECURITY.md`](linkrelay/SECURITY.md) explains the security model.

## Reporting a bug

Open an issue with:

- the browser and version (`chrome://version`, `edge://version` or Firefox's `about:support`) and your OS;
- what you did, what you expected, and what happened;
- the text of the popup's status card, and the badge you saw (`ON`, `!` or none).

Please don't paste URLs from private sites. A public page that shows the problem is best.

For a security problem, please don't open a public issue. Use GitHub's private vulnerability reporting (the **Security** tab → **Report a vulnerability**).

## Fixing a translation

Every interface string lives in `linkrelay/lib/locales/<language>.js`, and the manifest strings (store summary, shortcut names) live in `linkrelay/_locales/<dir>/messages.json`. English (`en.js`) is the reference.

- Keep every `{placeholder}` exactly as it is.
- Keep button labels short: the popup is 360px wide.
- Use the words Chrome itself uses in your language for tab, window, extension and site access.
- Run `npm test` in `linkrelay/` before you send the pull request.

The README is translated too, in `docs/readme/README.<language>.md`, and so is the store description, in `store-assets/descriptions/<locale>.txt`. Fixes to those are just as welcome.

The interface translations beyond English, Chinese and Japanese haven't been reviewed by native speakers yet, so a pull request that just says "this sounds unnatural, here's better wording" is a great contribution.

## Adding a language

1. Copy `linkrelay/lib/locales/en.js` to `linkrelay/lib/locales/<code>.js` (a BCP 47 code such as `nl` or `pt-PT`) and translate every value. Plural keys end in `.one` and `.other`. If your language has more plural forms, phrase both so they read correctly for any number (see `ru.js`).
2. Register it in `linkrelay/lib/i18n.js`: import it, add it to `LANGUAGES` (named in its own language) and `DICTIONARIES`, and map its primary subtag in `BY_LANGUAGE`.
3. Add `linkrelay/_locales/<dir>/messages.json` with the four manifest strings. Chrome uses an underscore here (`pt_PT`). `extDescription` must be at most 132 characters.
4. If the script needs a font that isn't bundled (`linkrelay/fonts/` has Inter's Latin, Latin Extended and Cyrillic subsets), add a `:root:lang(<code>)` system font stack in `linkrelay/ui.css`, as Japanese and Korean do.
5. Update the locale lists in `linkrelay/tests/i18n.test.js`, then run `npm test`.

Right-to-left languages (Arabic, Hebrew, Persian) also need layout work. Please open an issue first.

## Code changes

```sh
cd linkrelay
npm test        # must pass
npm run check   # must pass
```

- Load the folder unpacked and try your change in a real browser. `linkrelay/TESTING.md` has the manual checklist, and `tests/browser/smoke.mjs` is an optional headless check.
- Add or update tests in `linkrelay/tests/` for behavior changes.
- Keep each pull request to one change, and say in the description what you tested by hand.
- If you change permissions, stored data or what a page script can see, update `linkrelay/PRIVACY.md`, `linkrelay/SECURITY.md`, `docs/store/chrome-web-store.md` and `docs/store/firefox-add-ons.md` in the same pull request. A manifest change also has to work in Firefox: `tools/firefox-manifest.mjs` derives the Firefox manifest, and `tests/firefox.test.js` checks it.

## License

By contributing, you agree that your contributions are licensed under the GNU General Public License, version 3 only (GPL-3.0-only), the same license as the project.

The Eureky Labs name and logo aren't part of that license. See [TRADEMARKS.md](TRADEMARKS.md).
