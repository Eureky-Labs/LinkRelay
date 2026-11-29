# Rehearsal: lr-demo (LinkRelay core flow, 16:9 promo loop)

Gold: `hero-demo` (named targets, a cursor gesture on a toolbar, a second surface paying off, the loop putting everything back) for the beats; `subscriptions` for the flight (a chip carried from one place into a row of another, handed off to the real element). Layout from framing.md "Pinned, bottom bleed" for a pair of windows (closest to `window-row` / `overlap`): Window 1 inset 24 px top and left, Window 2 inset 24 px right, both off the bottom; Window 1 in front with the hero shadow, Window 2 behind with the quieter window shadow.

Changed from the gold: the whole desktop is a "world" laid out in real px and drawn at 0.72, because the real 360 x 589 popup has to open under its toolbar button and stay a gutter clear of the stage's foot (0.72 is the largest scale that fits). Look from `linkrelay-shared` (tokens, Inter, the grid ground, the real popup parts), Lucide for the toolbar glyphs, stage radius 0 for the video, no `compact` (deliberate: ships as a video).

Beats (14.0 s loop, exactly: the script pads to LOOP with the stage clock):
1. 0.6 s: cursor clicks LinkRelay's toolbar button in Window 1; the popup opens under it, "Off for this tab", Window 2 preselected (it is the last-used window, as the real popup does).
2. Cursor confirms Window 2, presses Start sending links: the dot fills with the check, the title rolls to "On: links go to Window 2", the body crossfades, the route form fades and the panel eases to the Summary (the real popup's next state); the toolbar icon gets its ON badge.
3. Cursor clicks the page margin; the popup closes, the badge stays.
4. Cursor clicks the "How tide tables are made" link: Window 1 stays put; the link lifts off as an opaque tab-shaped chip laid over its own words and flies into Window 2's tab strip, whose new slot opens while it travels; it lands as the new active tab, the URL rolls to northwind.blog/tide-tables and the page crossfades to the article "How tide tables are made".
5. Payoff holds (~2.3 s with the cursor at rest). Reset: the cursor closes the new tab with its x (seen cause), page and URL return; 80 ms later the ON badge leaves (reverse stagger); the popup state is snapped back while hidden; cursor returns to its rest point.

Poster: the payoff, filmed with `--reduced --still --pad 0` at 1920 x 1080 (ON badge on Window 1, the link still in place, Window 2 on the new "How tide tables are made" tab with the article).

Export: recorded with `--skip 14000` (the second loop), so the first frame has no mount fade (the address field's Swap faded in on mount in the first loop); frame 1 and frame 420 are identical (SSIM 1.0), so the video loops without a seam.
Captured: wide 960 x 540 only (light, standard fidelity); contact sheets of the whole loop, close-ups of the popup morph, the flight/landing (60 ms steps, 6x zoom), the reset and seam; reduced-motion poster.
Gate (final loop, `--gate --every 500 --count 30`): `rehearsal passed (necessary, not sufficient: references/verify.md and the fresh eye in review.md still stand)`; coverage inconclusive only from sampling gaps.
Film (non-gate candidates left):
- `half-pixel glyph` in the popup's Pause all button: the shared Popup drawn at 0.72; not editable here.
- `steps in its box: lr-foot`: the popup's footer rides up by layout while the popup shrinks to the Summary (340 ms); text may snap to whole px during the glide.
- `vanishes with no exit: ss-fly`: the flyer is unmounted the frame the real tab shows at identical geometry (the kit's Fly handoff; same line in the `subscriptions` gold).
- `handoff shift: ss-bar` (after the content revision): two filler bars at nearly the same spot in Window 2's two pages during the 200 ms page crossfade; not a handoff.
- `appears with no entrance: ss-fly`: the chip appears whole on the press frame, opaque over the link's own words, and lifts at once. A fade-in or transparent bud showed the link title twice for 2 to 3 frames (review finding 7), which read worse.
Fixes made from film: popup grid columns overflowing the popup (minmax(0,1fr)), Window 1 too tall for its width (widened to 724), tab strip shrinking tabs when the slot opened (handoff shift; tabs now flex: none), bar/ink pitch in the reading list rows, bar-to-favicon gaps, article column clear of Window 1's edge, loop overrun.
Assumptions:
- Window 2's address field starts after a 120 px gap behind Window 1 (where Chrome's reload/home buttons sit) so its address reads whole; a bar-padding version tripped `uneven inset`, this version keeps the bar's insets even.
- The badge leaving with the tab close is a reverse-stagger exit, not a product cause (closing a tab does not turn LinkRelay off). Turning it off for real would add ~4 s of popup.
- Window 2 does not come forward: LinkRelay's focus option is off by default, so the visible link is the flyer.
Content revision (coordinator, to match `lr-store` / store-1-overview.png; beats and timing unchanged):
- Window 1: tabs "Saturday reading" + "Project notes", northwind.blog/reading, page title "Saturday reading", three real links ("A field guide to city birds", "How tide tables are made" = the clicked one, "Why old bridges hum"), then filler links as pale link-blue bars with gray meta bars, hairlines between rows, the store's row anatomy (the link is its title, not the row).
- Window 2: real tab titles "Project plan", "Calendar", "Trip plan" (it opens on Trip plan; the page title is "Trip plan", northwind.app/trip-plan); the new tab is "How tide tables are made" at northwind.blog/tide-tables, the article's title; the flying chip carries the same title (truncated as Chrome truncates the tab).
- Empty band under Window 1's last row: the list now runs off the crop (seventh row cut by the stage edge, rule 11).
- Active-tab favicons in the accent (as the store draws them), inactive ones gray.

Review (fresh eye, opus, against hero-demo):
1. Empty pane under Window 2's pages → fixed: both pages now run off the crop (more paragraphs).
2. Poster shows little of LinkRelay (only the ON badge) → kept: the brief asks for the payoff frame as the poster; mid-flight would be a poster caught mid-change.
3. Source page mostly bars → fixed in the content revision (real page title, three real links, real tab titles).
4. Payoff lands in the back window → kept: LinkRelay's "bring that window to the front" option is off by default; "switches to it" means the tab.
5. Start→On morph showed a blank card for a few frames → fixed: form fades in 120 ms, the panel starts easing at 60 ms, the summary fades in from 80 ms (no empty frame).
6. Reset turns the badge off with no cause → kept as a known compromise (see Assumptions); a real Turn off pass would push the loop past 16 s.
7. Flying chip doubled the link text at take-off → fixed: the chip is opaque from its first frame (see the `appears with no entrance` line above).
8. A sliver of Window 2's first tab and its x show beside Window 1's edge → kept: with four tabs at Chrome's width Window 2 cannot start its strip past Window 1's edge; it reads as an overlapped window.
Unresolved:
Not checked: 390 / compact (none by brief), dark theme, playback in the viewer page (pause/replay), real-time rAF pacing on a device.
