#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
/*
 * Writes the icon SVG masters (development only, no dependencies):
 *   icons/colors/<color>/{tile,tile-32,tile-16,clear,clear-32,clear-16}.svg
 * for the six colorways. tools/render-icons.mjs then renders the PNGs from them.
 *
 * The mark is the "Arc" (designed in OpenDesign): your window bottom-left in
 * front, with three window dots; the window you picked top-right; a solid-headed
 * circular-arc arrow from yours into it. The bottom-right corner stays clear for
 * the toolbar badge.
 *
 * tile  : colorway gradient tile with a sheen; the picked window in the colorway
 *         tint, your window white; accent arrow on a white ring, so it crosses
 *         the gap between the windows cleanly.
 * clear : no tile; the windows take shades of the colorway solved for luminance
 *         (light back, dark front) so they hold on light and dark toolbars; the
 *         arrow is the accent inside a transparent ring. Ink uses neutral greys
 *         and a dark arrow without a ring (a ring would vanish on dark toolbars).
 * Sizes : 128 grid (tile.svg, clear.svg, shown at 96) and a pixel-aligned 32
 *         drawing. The -16 files are the 32 drawing scaled down: it reads as the
 *         same icon on 1x screens, where a hand-placed 16px grid broke the arrow
 *         into fragments.
 *
 * Usage: node tools/build-icon-svgs.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const n = (v) => +(+v).toFixed(2);
const rad = (d) => (d * Math.PI) / 180;
const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

/* ------------------------------------------------------------ color math */
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgbHex = (rgb) =>
  '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');

function luminance(hex) {
  const [r, g, b] = hexRgb(hex).map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast ratio of two #rrggbb colors. */
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function oklch(hex) {
  const [r, g, b] = hexRgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
function oklchLin(L, C, h) {
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
function oklchHex(L, C, h) {
  let c = C, lin = oklchLin(L, c, h);
  while (lin.some((v) => v < 0 || v > 1) && c > 0) { c -= 0.002; lin = oklchLin(L, Math.max(c, 0), h); }
  return rgbHex(lin.map((v) => toGam(Math.min(1, Math.max(0, v)))));
}
/** Same hue as `hex`, chroma scaled, lightness solved for a target WCAG luminance. */
function shade(hex, targetY, chromaScale) {
  const [, C, h] = oklch(hex);
  let lo = 0, hi = 1, out = hex;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    out = oklchHex(mid, C * chromaScale, h);
    if (luminance(out) < targetY) lo = mid; else hi = mid;
  }
  return out;
}

/* ------------------------------------------------------------- colorways */
// Tile gradient, accent and tint per colorway (violet's tile used to be flat; it is a gradient now).
export const COLOURWAYS = [
  { id: 'blue', top: '#346de9', bot: '#1d4ac0', accent: '#2f6fed', tint: '#cfdcfb' },
  { id: 'orange', top: '#fb7a1e', bot: '#d9480f', accent: '#d9480f', tint: '#fdd3b8' },
  { id: 'teal', top: '#17a398', bot: '#0b6e66', accent: '#0b7d73', tint: '#b9e5df' },
  { id: 'berry', top: '#e8366f', bot: '#b0174a', accent: '#c21d55', tint: '#f6bed1' },
  { id: 'violet', top: '#7b60ec', bot: '#5a3cc9', accent: '#6a4ddb', tint: '#d3c8f8' },
  { id: 'ink', top: '#48484d', bot: '#1d1d1f', accent: '#2c2c2e', tint: '#d1d1d6', neutral: true },
];
/** Window and arrow colors of the clear (no tile) style. */
export function clearTones(c) {
  if (c.neutral) return { back: '#c7c7cc', front: '#8e8e93', accent: '#1d1d1f', ring: false };
  return { back: shade(c.accent, 0.4, 0.5), front: shade(c.accent, 0.12, 0.78), accent: c.accent, ring: true };
}

/* -------------------------------------------------------------- geometry */
const RX = { 128: 28, 32: 7 };
const WIN = {
  128: { back: { x: 49, y: 21, w: 60, h: 48, rx: 11 }, front: { x: 19, y: 57, w: 66, h: 50, rx: 11 }, gap: 8, halo: 5 },
  32: { back: { x: 12, y: 5, w: 15, h: 12, rx: 2.75 }, front: { x: 5, y: 14, w: 16, h: 13, rx: 2.75 }, gap: 2, halo: 1.25 },
};
const ARROW = {
  128: { tail: [62, 85], h0: -80, R: 50, sweep: 38, w: 12, hl: 13, hw: 11, join: 2 },
  32: { tail: [16, 21.5], h0: -80, R: 12.5, sweep: 38, w: 3, hl: 3.25, hw: 2.9, join: 0.5 },
};
const grow = (r, g) => ({ x: r.x - g, y: r.y - g, w: r.w + 2 * g, h: r.h + 2 * g, rx: r.rx + g });
const rect = (r, fill, extra = '') => `<rect x="${n(r.x)}" y="${n(r.y)}" width="${n(r.w)}" height="${n(r.h)}" rx="${n(r.rx)}" fill="${fill}"${extra}/>`;
// three window dots: r 2.5 on an 8-unit step at 128, 1-px squares on a 2-px step at 32
const dots = (size) => {
  const w = WIN[size].front;
  return [0, 1, 2].map((i) => size === 128 ? [w.x + w.rx + i * 8, w.y + w.rx] : [Math.floor(w.x + w.rx) + i * 2, Math.floor(w.y + w.rx)]);
};
const dotMark = (size, fill) => dots(size).map(([x, y]) => size === 128 ? `<circle cx="${x}" cy="${y}" r="2.5" fill="${fill}"/>` : `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`).join('');
// the arrow (extra = 0) or a ring around it (extra > 0): circular arc from the tail, clockwise, solid head
function arrow(a, color, extra = 0) {
  const [tx, ty] = a.tail;
  const ox = tx + a.R * Math.cos(rad(a.h0 + 90)), oy = ty + a.R * Math.sin(rad(a.h0 + 90));
  const h1 = a.h0 + a.sweep;
  const ex = ox + a.R * Math.cos(rad(h1 - 90)), ey = oy + a.R * Math.sin(rad(h1 - 90));
  const dir = [Math.cos(rad(h1)), Math.sin(rad(h1))], nn = [-dir[1], dir[0]];
  const tip = [ex + dir[0] * a.hl, ey + dir[1] * a.hl];
  const c1 = [ex + nn[0] * a.hw, ey + nn[1] * a.hw], c2 = [ex - nn[0] * a.hw, ey - nn[1] * a.hw];
  return `<path d="M${n(tx)} ${n(ty)}A${n(a.R)} ${n(a.R)} 0 0 1 ${n(ex)} ${n(ey)}" fill="none" stroke="${color}" stroke-width="${n(a.w + 2 * extra)}" stroke-linecap="round"/>` +
    `<path d="M${n(tip[0])} ${n(tip[1])}L${n(c1[0])} ${n(c1[1])}L${n(c2[0])} ${n(c2[1])}Z" fill="${color}" stroke="${color}" stroke-width="${n(a.join + 2 * extra)}" stroke-linejoin="round"/>`;
}
const open = (s, px = s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${px}" height="${px}">`;
const lin = (id, a, b, y1, user) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="${y1}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

/* ------------------------------------------------------------- 128 / 32 */
function tileVector(size, c) {
  const W = WIN[size], s = size;
  const defs = lin('t', c.top, c.bot, s, true) + `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    lin('b', c.tint, mix(c.tint, c.accent, 0.1), 1) + lin('f', '#ffffff', mix('#ffffff', c.tint, 0.3), 1);
  return open(s) + `<defs>${defs}</defs><rect width="${s}" height="${s}" rx="${RX[s]}" fill="url(#t)"/><rect width="${s}" height="${s}" rx="${RX[s]}" fill="url(#s)"/>` +
    rect(W.back, 'url(#b)') + rect(grow(W.front, W.gap), 'url(#t)') + rect(W.front, 'url(#f)') + dotMark(size, mix(c.accent, '#ffffff', 0.58)) +
    arrow(ARROW[size], '#ffffff', W.halo) + arrow(ARROW[size], c.accent) + '</svg>\n';
}
function clearVector(size, c) {
  const W = WIN[size], s = size, t = clearTones(c);
  const ring = t.ring ? arrow(ARROW[size], '#000', W.gap) : '';
  const holes = size === 128 ? dots(128).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#000"/>`).join('') : dots(32).map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#000"/>`).join('');
  const defs = `<mask id="mb" maskUnits="userSpaceOnUse" x="0" y="0" width="${s}" height="${s}"><rect width="${s}" height="${s}" fill="#fff"/>${rect(grow(W.front, W.gap), '#000')}${ring}</mask>` +
    `<mask id="mf" maskUnits="userSpaceOnUse" x="0" y="0" width="${s}" height="${s}"><rect width="${s}" height="${s}" fill="#fff"/>${holes}${ring}</mask>`;
  return open(s) + `<defs>${defs}</defs>` + rect(W.back, t.back, ' mask="url(#mb)"') + rect(W.front, t.front, ' mask="url(#mf)"') + arrow(ARROW[size], t.accent) + '</svg>\n';
}

/* ---------------------------------------------------------------- output */
/** Every icon SVG, keyed '<color>/<file>.svg'. */
export function buildIconSet() {
  const set = new Map();
  for (const c of COLOURWAYS) {
    set.set(`${c.id}/tile.svg`, tileVector(128, c).replace(/width="128" height="128"/, 'width="96" height="96"'));
    set.set(`${c.id}/tile-32.svg`, tileVector(32, c));
    set.set(`${c.id}/tile-16.svg`, tileVector(32, c).replace(/width="32" height="32"/, 'width="16" height="16"'));
    set.set(`${c.id}/clear.svg`, clearVector(128, c).replace(/width="128" height="128"/, 'width="96" height="96"'));
    set.set(`${c.id}/clear-32.svg`, clearVector(32, c));
    set.set(`${c.id}/clear-16.svg`, clearVector(32, c).replace(/width="32" height="32"/, 'width="16" height="16"'));
  }
  return set;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const set = buildIconSet();
  for (const [key, svg] of set) {
    const out = path.join(ROOT, 'icons', 'colors', key);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, svg);
  }
  process.stdout.write(`wrote ${set.size} files\n`);
}
