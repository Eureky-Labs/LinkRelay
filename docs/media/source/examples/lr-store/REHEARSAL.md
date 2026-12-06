# Rehearsal: lr-store (Chrome Web Store screenshots, 1280 x 800)

Gold: `overlap` / `static-card` for the overview (one event told by two surfaces: the clicked link in Window 1 is the article title in Window 2's new tab); `close-up` for setup (the window kept whole with its chrome and lights, inset top and right, off the bottom, the subject whole). The layout differs from the golds on purpose: these are full-bleed store images with copy inside them, on a pale brand-blue ground with LinkRelay's grid (framing.md, "Stage with gutters").
Beats: stills, no script. Overview: the hand cursor on the clicked link, the popup open in its On state, the new tab active at the end of Window 2's strip. Setup: the arrow cursor on Start sending links, shown in its hover state.
Captured: 1280 wide at 2x, light theme only, `--pad 0`. Selectors: `#lrs-overview .ss-fit` and `#lrs-setup .ss-fit`.
Copy: welcome.h1, welcome.lead (first sentence), step3.title, step3.body, welcome.mock.from/.to ("Window 1", "Window 2"), plus the popup strings from STR. Page content (Saturday reading, the article titles, northwind.blog) is fictional.

Film (final still):
- overview: `framing: div.ss-window runs off the bottom but sits off center (left 64, right 536)`, `framing: satellite div.ss-window sits 64px from the right edge where the gutter is 212px`, and `framing: div.ss-window ends 64px short of the right edge`. These stand. The brief asks for two windows side by side (the product's own steps.note: "Two windows side by side, one to click in and one to read in"). Together they span gutter to gutter (64 | 32 | 64). Film judges each window as a lone hero and reads the 212px top inset below the copy as the gutter. Window 2 can't run off the right: that would cut its new tab and toolbar buttons, which film flagged in draft 1.
- setup: `framing: div.ss-window runs off the bottom but sits off center (left 472, right 64)`. This stands too. Copy fills the left column. The window can't bleed right because the LinkRelay toolbar icon, which the popup hangs from, sits at its right end. Every other edge uses the 64px gutter: the window's top and right, the copy's left, and 68px under the popup.
- Fixed along the way: tab `uneven inset` (tabs now carry Chrome's close button), `tight lines` (bars sit in the real rows' 21px line box), `layout` overflow (the windows are tall enough for their pages), and `narrower than tall` on setup (the window shows 744 wide by 736 tall).

Review (fresh-eye agent, opus) and my response:
- Overview: "close the popup, it hides the story." Declined. The brief asks for the popup open in its On state. Taken instead: a dashed accent arrow from Window 1's label to Window 2's label, and a large cursor.
- Overview: the orphan "there." in the status card. Declined. It's the real popup string at its real 360px width. The "1 Window 1" chip is the popup's own window glyph; Window 2's chip is tinted like the selected destination.
- Setup: "scale up, let the chrome run off top/left so the popup takes 55%." Declined. The whole popup, with Start and the footer, has to stay in frame, and the close-up gold keeps the lights. At 588px tall the popup caps the zoom at about 1.05x, so 1.0x with one 64px gutter was chosen. Taken: one gutter, a balanced subhead (no orphan), link-blue page bars, a large cursor.
Not checked: dark theme (not requested); the real store page rendering; a second reviewer pass after the fixes.

## Shots 3–5 (added 2026-12-06) and languages

All five stills take `?lang=<locale>` (one of the 12 in `linkrelay/lib/i18n.js`). UI text comes from the extension's own `createTranslator`; headlines and page text come from `linkrelay-shared/copy.json` (machine-translated, like the store descriptions). Each stage sits in a `LangScope` that sets `lang=`, so Chinese and Japanese pick the right glyphs. The overview's summary line now reads as the real popup does: "New tab for each link · switches to it".

- **3, whole window** (`#lrs-scope`): the Setup frame with four tabs in the strip and the popup's form on Whole window, the destination named "Research", and the Opening choices. The popup's "only on sites you have allowed" note is left out: it only shows while not all sites are allowed, and with it the popup ran off the frame. The window is scaled to 0.9 so the whole popup, with Start and its footer, fits.
- **4, site lists** (`#lrs-lists`): the settings page in a browser window, scrolled to "Allowed and blocked sites" with "Only allowed sites" chosen. The page parts are in `linkrelay-shared/Settings.tsx`, ported from `options.html` and `ui.css`.
- **5, right-click menu** (`#lrs-menu`): Chrome's menu on a link, its own items as bars (their words are Chrome's, not ours, and change with the browser's language), LinkRelay's item real and hovered; the settings page's Privacy card beside it.

Film (final stills), and why these stand:
- 3: `framing: div.ss-window ... narrower than tall` and `runs off the bottom but sits off center`. Same call as Setup: copy fills the left column and the popup hangs from the icon at the window's right end. `tight stack` on the status card is the real popup's spacing.
- 4: `framing: div.ss-window ends 64px short of the right edge`. The window spans gutter to gutter under the headline, like the overview's pair.
- 5: `uneven gutters` / `ends 64px short` for the Privacy card, and the window off center. Two surfaces side by side on the overview's columns (window 64–744, card 776–1216), tops aligned at 196.
