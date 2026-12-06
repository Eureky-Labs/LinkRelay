# Media sources

The demo video, the Chrome Web Store screenshots and promo tile, the welcome-page video and the GitHub social preview are React scenes built with the [Stageshow](https://github.com/benjitaylor/skills) kit (MIT License). This folder keeps the scenes so they can be re-rendered, for example in another language or after a UI change. The kit itself is not copied here.

| Scene | Output |
|---|---|
| `examples/lr-demo/` | `docs/media/lr-demo.{mp4,webm,gif}` and `lr-demo-poster.png`: 960×540 design, 14 s loop |
| `examples/lr-welcome/` | `docs/media/lr-welcome.{mp4,webm}` and `lr-welcome-poster.png` (also in `linkrelay/media/`): 520×420 design, 10.33 s loop |
| `examples/lr-store/` | `store-assets/store-1-overview.png`, `store-2-setup.png`: 1280×800 |
| `examples/lr-tile/` | `store-assets/promo-tile-440x280.png` |
| `examples/lr-social/` | `docs/media/social-preview.png`: the GitHub social preview, 1280×640 (upload it in the repository's Settings → General → Social preview) |
| `examples/linkrelay-shared/` | The shared LinkRelay look (tokens from `linkrelay/ui.css`) and the popup, rebuilt as React parts |
| `examples/linkrelay-popup/` | A specimen sheet of the shared popup |
| `scripts/record.mjs` | Records a stage under a virtual clock to MP4, WebM and GIF |

Each scene folder has a `REHEARSAL.md` with its design decisions and known compromises.

## Re-rendering

1. Get a copy of Stageshow (`npx skills add benjitaylor/skills --skill stageshow`, or clone the repository), then run `npm install` in its `stageshow/` folder. Node 20.19 or later and Google Chrome are needed.
2. Copy `examples/*` from here into Stageshow's `examples/`, and `scripts/*` into its `scripts/`. Then copy `linkrelay/lib/i18n.js` and the `linkrelay/lib/locales/` folder into Stageshow's `examples/linkrelay-shared/lib/`: the store scenes translate through the extension's own strings.
3. Start the preview with `npm run dev`. Restart it after adding example folders.
4. Stills, filmed at 2x:
   ```sh
   node scripts/film.mjs "<preview>/?capture=lr-store" --still --select '#<stage id> .ss-fit' --out shots/store-1.png
   ```
   Then downscale to the exact store size and drop the alpha channel:
   ```sh
   ffmpeg -i shots/store-1.png -vf "scale=1280:800:flags=lanczos,format=rgb24" store-1-overview.png
   ```
5. Videos:
   ```sh
   node scripts/record.mjs "<preview>/?capture=lr-demo" --out out/lr-demo --seconds 14 --skip 14000 --fps 30 --scale 2 --gif-width 720
   node scripts/record.mjs "<preview>/?capture=lr-welcome" --out out/lr-welcome --seconds 10.3333333 --skip 17366.6667 --fps 30 --scale 2 --formats mp4,webm
   ```
   `--skip` starts past the first loop, so the first frame matches the last. For the demo it is one whole loop. For the welcome video it is one loop (10.33 s) plus 7.03 s, so the video and its poster start on the payoff hold. Check the timing in each scene's `REHEARSAL.md` if you change the script.
