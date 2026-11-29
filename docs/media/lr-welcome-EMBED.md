# Embedding lr-welcome in welcome.html

Replaces the static `#duo` mock in the right column of `.hero`. The video is
one seamless loop (10.33 s = 310 frames, 30 fps; it starts on the payoff frame, which is also the poster), 1040 × 840 px (the 520 × 420 design at 2x),
light theme only, no audio track.

Copy the three files into the extension, e.g. `linkrelay/media/`:
`lr-welcome.webm`, `lr-welcome.mp4`, `lr-welcome-poster.png`.

## 1. manifest.json — allow the video (required)

The extension-page CSP is `default-src 'none'` with no `media-src`, so Chrome
blocks `<video>` sources until you add one. Add `media-src 'self'`:

```json
"content_security_policy": {
  "extension_pages": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
}
```

## 2. welcome.html — replace the whole `<div id="duo" …>…</div>`

No inline `style` attributes (the CSP has `style-src 'self'`); all styling is in ui.css.

```html
<!-- A link clicked in Window 1 opens as a new tab in Window 2. -->
<div id="duo" class="duo-video enter enter--visual" aria-hidden="true">
  <video class="duo-video__media" width="1040" height="840"
         autoplay muted loop playsinline preload="auto"
         poster="media/lr-welcome-poster.png"
         disablepictureinpicture disableremoteplayback tabindex="-1">
    <source src="media/lr-welcome.webm" type="video/webm">
    <source src="media/lr-welcome.mp4" type="video/mp4">
  </video>
  <img class="duo-video__poster" src="media/lr-welcome-poster.png" width="1040" height="840" alt="">
</div>
```

## 3. ui.css — replace the `.duo` / `.win*` / `.pulse` / `lr-*` keyframe block

```css
/* The hero video: a link clicked in Window 1 opens as a new tab in Window 2. */
.duo-video {
  position: relative;
  width: 100%;
  max-width: 560px;            /* never upscaled past ~1.9x in the stacked layout */
  margin-inline: auto;
  aspect-ratio: 520 / 420;
  overflow: hidden;
  border-radius: 28px;          /* the video itself is square-cornered */
  /* The video's own first colors, shown until it has loaded */
  background: linear-gradient(135deg, #d9e6ff 0%, #e9eefb 45%, #fde6d2 100%);
  box-shadow: var(--shadow-sm);
  isolation: isolate;           /* keeps the radius clip on the video layer in Safari/Chrome */
}

.duo-video__media,
.duo-video__poster {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.duo-video__poster { display: none; }

@media (prefers-reduced-motion: reduce) {
  .duo-video__media { display: none; }
  .duo-video__poster { display: block; }
}
```

Also delete the `.duo` / `.win__name` lines inside `@media (max-width: 520px)` and the
`.duo` dark-scheme rule. The video is light-only; on the dark page it reads as a
lit plate, the way the old `.duo` light plate would.

## 4. welcome.js — replace `setupDuo()` (required: the old one throws without `.win__arrived`)

```js
/** The hero video: loops on its own; paused under reduced motion. */
function setupDuo() {
  const video = $('duo').querySelector('video');
  if (!video) return;
  const query = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const sync = () => {
    if (query && query.matches) video.pause();
    else video.play().catch(() => {});
  };
  query?.addEventListener('change', sync);
  sync();
}
```

## Notes

- Order of sources: WebM (VP9) first, MP4 (H.264, yuv420p, faststart) as fallback; Chrome
  and Edge play either.
- `aria-hidden="true"` stays on the wrapper: the headline and lead beside it already say
  what the video shows.
- Below 960 px the hero stacks to one column; the video is centered and capped at 560 px.
  At a 390 px phone it draws at ~358 px wide (0.69x), so its UI text is ~8 px: legible as
  a picture, not readable word by word. There is no separate compact cut.
