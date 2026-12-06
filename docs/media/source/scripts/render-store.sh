#!/usr/bin/env bash
# Render the Chrome Web Store screenshots for one language.
# Run from the Stageshow checkout, with `npm run dev` up:
#   bash scripts/render-store.sh <preview-url> <lang> <outdir> [stage-id ...]
# Films each stage at 2x, keeps that as <outdir>/2x/<name>@2x.png, and writes
# the store size (1280×800, 24-bit RGB, no alpha) as <outdir>/<name>.png.
set -euo pipefail
PREVIEW="${1:?preview url}"; LANG_CODE="${2:?lang}"; OUT="${3:?outdir}"; shift 3
STAGES=("$@"); [ ${#STAGES[@]} -eq 0 ] && STAGES=(lrs-overview lrs-setup lrs-scope lrs-lists lrs-menu)
name() {
  case "$1" in
    lrs-overview) echo store-1-overview ;; lrs-setup) echo store-2-setup ;;
    lrs-scope) echo store-3-whole-window ;; lrs-lists) echo store-4-site-lists ;;
    lrs-menu) echo store-5-menu-privacy ;; *) echo "unknown stage $1" >&2; exit 1 ;;
  esac
}
mkdir -p "$OUT/2x"
for id in "${STAGES[@]}"; do
  n=$(name "$id")
  node scripts/film.mjs "${PREVIEW%/}/?capture=lr-store&lang=${LANG_CODE}" --still --pad 0 --width 1280 \
    --select "#${id} .ss-fit" --out "$OUT/2x/${n}@2x.png" > "$OUT/2x/${n}.film.txt" 2>&1 || { cat "$OUT/2x/${n}.film.txt"; exit 1; }
  ffmpeg -loglevel error -y -i "$OUT/2x/${n}@2x.png" -vf "scale=1280:800:flags=lanczos,format=rgb24" "$OUT/${n}.png"
  echo "$OUT/${n}.png"
done
