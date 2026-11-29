# Rehearsal: lr-welcome

Gold: `overlap` for the layout (a front object over a window behind it, cut by the stage edges) and `subscriptions` for the motion (a chip leaves one surface and becomes a row in another; a `Fly` handoff). I kept: one gutter (32), both windows bleeding off the crop, `--ss-shadow-hero` on the front window and `--ss-shadow-window` on the back one, the held-chip recipe (it buds over the source's own words, then lands at the landing element's own rect), and marks for each beat. I changed: the product (two Chrome windows, LinkRelay's toolbar icon with the ON badge, its tokens through `linkrelay-shared/look.css`). The chip is a browser tab drawn at the link's size (13.5/11), so its title starts exactly over the link's words and it shrinks to the tab on the way. The ground is the welcome page's old `.duo` gradient instead of the gold's well.

Ground decision: a colored stage. The video is an opaque rectangle the page rounds to 28 px, and a grid painted inside a video would never line up with the page's own 24 px grid. Keeping the `.duo` plate's gradient is the existing design language for this slot.

Beats: calm, with Window 2 on its own "Weekend plans" tab (0.7 s) → the cursor clicks "Tide pools" in Window 1, the link lifts off as a tab, flies into Window 2's strip, and the page switches → the cursor clicks "Sea glass", and a second tab arrives the same way → payoff hold of 2.3 s (both new tabs, Sea glass active, Window 1 unchanged) → reset: the new tabs close right to left and Window 2 follows Chrome's tab-close order back to its own page → calm. Loop 310 frames = 10.33 s. The exported video starts at the payoff hold, so the poster equals its first frame.

Truth to the product: Window 2 has grey lights and stays behind, because LinkRelay's default is `focusTargetWindow: false` and `activateTargetTab: true` (lib/state.js). The new tab is activated but the window is never focused. The ON badge sits on the toolbar icon in Window 1 only.

Captured: wide (520 × 420 at 1280 viewport), 390 viewport, reduced-motion poster, zoomed flight (`flight-2`), tab handoff at 33 ms (`land-2`), reset at 50 ms (`reset-2`). Light theme only (brief).

Gate (final, `shots/lrw/loop-5.png`): `rehearsal passed (necessary, not sufficient: references/verify.md and the fresh eye in review.md still stand)`. The 390 run (`loop-5-390.png`) also passes.

Film candidates left standing, each looked at:
- `appears with no entrance` (tab favicon and title) / `vanishes with no exit` (`.ss-fly`): this is the Fly handoff. The flyer is removed in the same frame the tab's content shows, at the same geometry. `land-2.png` shows no shift; the 2 px `handoff shift` it first showed came from the strip's flex gap and is fixed (`STRIP_X` 69.5).
- `vanishes with no exit: article`: switching tabs. The page being left goes in one frame, as Chrome does, and the new page fades up over white in 160 ms. That replaced a crossfade the reviewer caught as onion skin.
- `jump: span "plans.page/weekend" width`: the address changes in one frame with the active tab, as Chrome's does.
- `handoff shift: span.ss-bar -1px`: a filler line on "Weekend plans" and one on the article lie 1 px apart across that same page switch. It isn't a handoff, and it never shows, because the new page fades up over white.
- `steps in its box: lr-tbicon__badge "ON"`: the shared ToolbarIcon is static in this scene; no motion is visible in any frame.
- `small text ... 7.9px` at 390: no compact cut, by the brief. See Unresolved.

Review (fresh eye, opus): 1) 7.9 px text at 390 → stands, reported (the brief says no compact). 2) Window 2 was a skeleton, and its tab a grey bar → fixed: "Weekend plans" tab and title with its own favicon. 3) Onion skin at both arrivals → fixed: the old page goes in one frame and the new one fades up over white; the address swaps in one frame. 4) The reset had no visible cause and snapped back in ~100 ms → now the tabs close right to left over ~0.9 s, with Window 2 following Chrome's close order (Sea glass → Tide pools → Weekend plans). It is an exit around an anchor; no cursor clicks the close button, because clicking Window 2 would focus it. 5) The tab slid 4 px after landing → that was the flight's own deceleration plus a 2 px offset; the offset is fixed. 6) Lopsided chip padding → tabs now carry Chrome's close button, on the active tab only, as Chrome does once tabs are narrow, so the chip and tab are balanced. 7) The bar 5 px from the favicon → gone with the real label. 8) Toolbar icon fine.

Assumptions: no window labels ("Window 1" / "Window 2"); the composition reads without them, and there is no ground for them that isn't a dead corner. The titles are short ("Tide pools", "Sea glass") so they fit a 104 px Chrome tab whole.

Unresolved: at a 358 px column the video draws at 0.69x, so its chrome text is ~7.5–8 px. It still reads as a picture, but not word by word. A compact cut (one window, cropped harder) would fix it if the stacked mobile hero matters.

Not checked: the real welcome page (28 px corner rounding, the 532 px column, the CSP change, welcome.js); the dark page around a light video; Safari; live playback pacing in the playground viewer (pause, resume, replay); anything inside film's sampling gaps (every run was marked inconclusive on 27–45 ms gaps).
