// Generates icons/icon-{16,32,48,128}.png procedurally (no dependencies).
// Usage: node tools/generate-icons.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'icons');
const SIZES = [16, 32, 48, 128];
const SS = 4; // supersamples per axis

const BLUE = [0x25, 0x63, 0xeb];
const WHITE = [255, 255, 255];

// ---- shape tests in normalized [0,1] coordinates ----

function inRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
  const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function inArrow(x, y, x0, tip, cy, thickness, headLen, headHalf) {
  const headStart = tip - headLen;
  if (x >= x0 && x <= headStart && Math.abs(y - cy) <= thickness / 2) return true;
  if (x >= headStart && x <= tip) {
    return Math.abs(y - cy) <= (headHalf * (tip - x)) / headLen;
  }
  return false;
}

function inGlyph(x, y, size) {
  if (size <= 16) {
    // Simple bold right arrow, legible at tiny sizes.
    return inArrow(x, y, 0.2, 0.82, 0.5, 0.16, 0.3, 0.28);
  }
  // Two windows with an arrow routing from the left one to the right one.
  const win = (x0, x1) => inRoundedRect(x, y, x0, 0.3, x1, 0.7, 0.05);
  const titleBar = (x0, x1) => y >= 0.3 && y <= 0.4 && x >= x0 && x <= x1;
  const winOutline = (x0, x1) =>
    win(x0, x1) && !inRoundedRect(x, y, x0 + 0.045, 0.4, x1 - 0.045, 0.7 - 0.045, 0.015);
  const left = winOutline(0.1, 0.36) || titleBar(0.1, 0.36);
  const right = winOutline(0.64, 0.9) || titleBar(0.64, 0.9);
  const arrow = inArrow(x, y, 0.3, 0.7, 0.55, 0.075, 0.12, 0.1);
  return left || right || arrow;
}

function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const total = SS * SS;
  const radius = size <= 16 ? 0.2 : 0.22;
  for (let py = 0; py < size; py++) {
    for (let pxl = 0; pxl < size; pxl++) {
      let bg = 0;
      let glyph = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (pxl + (sx + 0.5) / SS) / size;
          const y = (py + (sy + 0.5) / SS) / size;
          if (inRoundedRect(x, y, 0, 0, 1, 1, radius)) {
            bg++;
            if (inGlyph(x, y, size)) glyph++;
          }
        }
      }
      const o = (py * size + pxl) * 4;
      if (bg === 0) continue; // fully transparent
      const g = glyph / bg;
      for (let c = 0; c < 3; c++) {
        px[o + c] = Math.round(BLUE[c] * (1 - g) + WHITE[c] * g);
      }
      px[o + 3] = Math.round((bg / total) * 255);
    }
  }
  return px;
}

// ---- PNG encoding ----

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([len, typeAndData, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(OUT_DIR, { recursive: true });
for (const size of SIZES) {
  const file = join(OUT_DIR, `icon-${size}.png`);
  writeFileSync(file, encodePng(size, render(size)));
  console.log(`wrote ${file}`);
}
