/*
 * Generates the PWA icons in icons/ with no dependencies:
 *   node tools/make-icons.js
 * Draws a pink→purple tile with a white target, rasterised with 4×4
 * supersampling and written as RGBA PNGs using Node's zlib.
 */

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const OUT = path.join(__dirname, "..", "icons");

const PINK = [236, 72, 153];
const PURPLE = [139, 92, 246];
const WHITE = [255, 255, 255];

// ── PNG encoding ──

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
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ── Drawing ──

// Signed distance to a rounded square of half-size h and corner radius r (centred at 0,0).
function sdRoundRect(x, y, h, r) {
  const qx = Math.abs(x) - h + r;
  const qy = Math.abs(y) - h + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function mix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }

// Returns [r, g, b, a] (0–255, a 0–1) for a point in unit coordinates (-1..1).
function shade(x, y, opts) {
  const tile = opts.maskable ? -1 : sdRoundRect(x, y, 1, 0.42);
  if (tile > 0) return [0, 0, 0, 0];
  const t = Math.min(1, Math.max(0, (x + y + 2) / 4));
  let col = mix(PINK, PURPLE, t);
  // Target: two rings and a bullseye, scaled into the maskable safe zone when needed.
  const s = opts.maskable ? 0.72 : 0.9;
  const d = Math.hypot(x, y) / s;
  const inRing = (d > 0.56 && d < 0.72) || (d > 0.26 && d < 0.4) || d < 0.12;
  if (inRing) col = WHITE;
  return [col[0], col[1], col[2], 1];
}

function render(size, opts) {
  const SS = 4;
  const buf = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = ((px + (sx + 0.5) / SS) / size) * 2 - 1;
          const y = ((py + (sy + 0.5) / SS) / size) * 2 - 1;
          const c = shade(x, y, opts);
          r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3];
        }
      }
      const i = (py * size + px) * 4;
      if (a > 0) {
        buf[i] = Math.round(r / a);
        buf[i + 1] = Math.round(g / a);
        buf[i + 2] = Math.round(b / a);
      }
      buf[i + 3] = Math.round((a / (SS * SS)) * 255);
    }
  }
  return encodePng(size, buf);
}

fs.mkdirSync(OUT, { recursive: true });
const ICONS = [
  { file: "icon-192.png", size: 192, maskable: false },
  { file: "icon-512.png", size: 512, maskable: false },
  { file: "icon-maskable-512.png", size: 512, maskable: true },
  { file: "apple-touch-icon.png", size: 180, maskable: true }, // iOS adds its own rounding
];
for (const icon of ICONS) {
  const png = render(icon.size, icon);
  fs.writeFileSync(path.join(OUT, icon.file), png);
  console.log("wrote icons/" + icon.file + "  (" + png.length + " bytes)");
}
