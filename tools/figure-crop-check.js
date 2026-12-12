#!/usr/bin/env node
/*
 * Figure crop check (r28, reviewer suggestion on the r27 re-crops): an item figure much wider
 * than any figure needs (over 1500 px) whose ink touches an edge of the image is most likely a
 * crop of the whole question from the booklet (stem, options and all, cut off at the page or
 * the next question), not the figure alone. Such a figure repeats the question in a picture,
 * shrinks to unreadable type on a phone and can carry the printed option numbers. Warnings
 * only: the reviewer decides; nothing here edits content or images.
 *
 * Figures of every width (figure-crop-check-2, after crop sweep 6 found narrower booklet crops
 * that still carry the printed question number, stem lines or box rules):
 *   - figure-edge: a figure at or under --min px with ink at an edge (the same test as above).
 *     A note, not a warning: about a third of these are real cuts, the rest are figures drawn
 *     to the edge or scans that end there as printed, so a person has to look.
 *   - figure-number: a likely printed question number ("38.", "02.", also "प्र.") at the left,
 *     in the top half of the figure. See printedNumber() for the heuristic.
 * The first summary line and --strict are as before (wide crops only), so scripts and reports
 * that quote them still match; a second summary line counts the new checks.
 *
 *   node tools/figure-crop-check.js               every content/<bank>/ (not _*)
 *   node tools/figure-crop-check.js msse-en ...   those banks
 *   options:
 *     --json        the report as JSON
 *     --strict      exit 1 when there is any wide-crop warning (default: warnings exit 0)
 *     --strict-all  exit 1 when there is any wide-crop warning, figure-number or figure-edge
 *     --wide-only   the r28 check alone: only figures over --min px are read (no new checks)
 *     --min <px>    the width over which a figure is a wide crop (default 1500)
 *
 * Ink: a pixel (alpha-composited on white) whose luminance differs from the image's background
 * (the median of its outermost rows and columns) by more than INK. An edge is touched when at
 * least TOUCH ink pixels lie in its outermost BAND pixels (a speck or a scanner dot is fewer).
 * PNG only (every item figure is one); an interlaced or unreadable file is listed, not checked.
 *
 * Module: check({ root, banks, min, wideOnly }) -> { checked, wide, min, warnings: [...],
 * edges: [...], numbers: [...], skipped: [...] }; decodePng(buffer) -> { width, height,
 * luma: Uint8Array }; printedNumber(img) -> { x, y, w, h, digits } or null (used by
 * tests/figure-crop-check-test.js).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const MIN_WIDTH = 1500;
const INK = 96;
const BAND = 2;
const TOUCH = 4;

// ── PNG: header only (width, height, type) and full decode to luminance ──
const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
function chunks(buf) {
  if (buf.length < 8 || !buf.subarray(0, 8).equals(SIG)) throw new Error("not a PNG");
  const out = [];
  for (let o = 8; o + 8 <= buf.length;) {
    const len = buf.readUInt32BE(o), type = buf.toString("latin1", o + 4, o + 8);
    if (o + 12 + len > buf.length) throw new Error("truncated chunk " + type);
    out.push({ type, data: buf.subarray(o + 8, o + 8 + len) });
    o += 12 + len;
    if (type === "IEND") break;
  }
  return out;
}
function header(buf) {
  const ih = chunks(buf).find(c => c.type === "IHDR");
  if (!ih || ih.data.length < 13) throw new Error("no IHDR");
  const d = ih.data;
  return { width: d.readUInt32BE(0), height: d.readUInt32BE(4), depth: d[8], color: d[9], interlace: d[12] };
}
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
function decodePng(buf) {
  const cs = chunks(buf);
  const h = header(buf);
  const { width: w, height: ht, depth, color } = h;
  if (h.interlace) throw new Error("interlaced PNG");
  const ch = CHANNELS[color];
  if (!ch || ![1, 2, 4, 8, 16].includes(depth)) throw new Error("unsupported PNG type " + color + "/" + depth);
  const plte = (cs.find(c => c.type === "PLTE") || {}).data;
  const trns = (cs.find(c => c.type === "tRNS") || {}).data;
  const raw = zlib.inflateSync(Buffer.concat(cs.filter(c => c.type === "IDAT").map(c => c.data)));
  const bpp = Math.max(1, (ch * depth) >> 3);           // bytes per pixel, for the filters
  const stride = Math.ceil((w * ch * depth) / 8);
  if (raw.length < (stride + 1) * ht) throw new Error("short image data");
  const cur = Buffer.alloc(stride), prev = Buffer.alloc(stride);
  const luma = new Uint8Array(w * ht);
  const max = (1 << depth) - 1;
  for (let y = 0; y < ht; y++) {
    const f = raw[y * (stride + 1)];
    raw.copy(cur, 0, y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = cur[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      else if (f !== 0) throw new Error("bad filter " + f);
      cur[i] = v & 255;
    }
    // Sample k of this row, scaled to 0-255.
    const sample = (k) => {
      if (depth === 8) return cur[k];
      if (depth === 16) return cur[2 * k];
      const bit = k * depth;
      return (((cur[bit >> 3] >> (8 - depth - (bit & 7))) & max) * 255) / max;
    };
    for (let x = 0; x < w; x++) {
      let r, g, bl, al = 255;
      if (color === 3) {
        const bit = x * depth, idx = depth === 8 ? cur[x] : (cur[bit >> 3] >> (8 - depth - (bit & 7))) & max;
        r = plte ? plte[idx * 3] : 0; g = plte ? plte[idx * 3 + 1] : 0; bl = plte ? plte[idx * 3 + 2] : 0;
        if (trns && idx < trns.length) al = trns[idx];
      } else if (color === 0 || color === 4) {
        r = g = bl = sample(x * ch);
        if (color === 4) al = sample(x * ch + 1);
        else if (trns && trns.length >= 2 && depth <= 8 && r === Math.round((trns.readUInt16BE(0) * 255) / max)) al = 0;
      } else {
        r = sample(x * ch); g = sample(x * ch + 1); bl = sample(x * ch + 2);
        if (color === 6) al = sample(x * ch + 3);
      }
      // On white, as the page shows it.
      const y8 = 0.299 * r + 0.587 * g + 0.114 * bl;
      luma[y * w + x] = Math.round((y8 * al + 255 * (255 - al)) / 255);
    }
    cur.copy(prev);
  }
  return { width: w, height: ht, luma };
}

// ── Edges ──
// The background: the median luminance of the outermost row and column on every side.
function background(img) {
  const { width: w, height: h, luma } = img;
  const hist = new Uint32Array(256);
  for (let x = 0; x < w; x++) { hist[luma[x]]++; hist[luma[(h - 1) * w + x]]++; }
  for (let y = 0; y < h; y++) { hist[luma[y * w]]++; hist[luma[y * w + w - 1]]++; }
  const half = (2 * w + 2 * h) / 2;
  let n = 0;
  for (let v = 0; v < 256; v++) { n += hist[v]; if (n >= half) return v; }
  return 255;
}
// Ink pixels in each edge's outermost BAND: { top, right, bottom, left }.
function edgeInk(img) {
  const { width: w, height: h, luma } = img;
  const bg = background(img);
  const ink = (x, y) => Math.abs(luma[y * w + x] - bg) > INK;
  const out = { top: 0, right: 0, bottom: 0, left: 0 };
  const band = Math.min(BAND, Math.floor(w / 2), Math.floor(h / 2)) || 1;
  for (let k = 0; k < band; k++) {
    for (let x = 0; x < w; x++) { if (ink(x, k)) out.top++; if (ink(x, h - 1 - k)) out.bottom++; }
    for (let y = 0; y < h; y++) { if (ink(k, y)) out.left++; if (ink(w - 1 - k, y)) out.right++; }
  }
  return { bg, ink: out, touched: Object.keys(out).filter(e => out[e] >= TOUCH) };
}

// ── Printed question number ──
// Booklet numbers hang in the left margin, ahead of the stem or figure: one to three digits of
// about one text-line height, then a full stop on the baseline, with blank paper above, below
// and to the left. The full stop is what tells "38." from a label like "(1)", "A" or "10".
// Tuned on the r37 figures and the 13 pre-batch-6 crops (reports/dev/2026-12-11-figure-crop-
// check-2.md): all 41 numbers crop sweep 6 found are hit, and no hit is anything but booklet
// text. It misses a number with no stop ("Q38", "38)") or one in the lower half.
const NUM = {
  minH: 10, maxH: 90,  // digit height range, px (the booklet renders are about 22-29 px)
  speck: 4,            // components with fewer ink pixels are ignored
  gap: 0.45,           // most space between digits, or before the stop (x digit height)
  right: 0.3,          // blank columns after the stop (the stem can follow a word space on)
  clear: 2.5,          // blank rows above and below, from the left edge to the number
  cornerX: 0.25,       // the number starts in the left quarter ...
  cornerY: 0.5,        // ... of the top half (some are centred on a one-line figure)
};
// Connected ink components (8-neighbour): [{ x0, y0, x1, y1, w, h, n }], and a label map
// (0 for paper, k + 1 for a pixel of comps[k]).
function components(img, bg) {
  const { width: w, height: h, luma } = img;
  const ink = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) ink[i] = Math.abs(luma[i] - bg) > INK ? 1 : 0;
  const label = new Int32Array(w * h), comps = [], stack = [];
  for (let i = 0; i < w * h; i++) {
    if (!ink[i] || label[i]) continue;
    const c = { x0: w, y0: h, x1: -1, y1: -1, n: 0 }, id = comps.length + 1;
    label[i] = id; stack.push(i);
    while (stack.length) {
      const p = stack.pop(), x = p % w, y = (p - x) / w;
      c.n++;
      if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const q = Y * w + X;
        if (ink[q] && !label[q]) { label[q] = id; stack.push(q); }
      }
    }
    c.w = c.x1 - c.x0 + 1; c.h = c.y1 - c.y0 + 1;
    comps.push(c);
  }
  return { label, comps };
}
function printedNumber(img, bg) {
  const { width: w, height: h } = img;
  if (bg === undefined) bg = background(img);
  const { label, comps } = components(img, bg);
  const sig = comps.filter(c => c.n >= NUM.speck);
  // Is there ink in this box? Specks don't count (a scanner dot above "56." is still paper).
  const inkIn = (x0, y0, x1, y1) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(w - 1, x1); y1 = Math.min(h - 1, y1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = label[y * w + x]; if (k && comps[k - 1].n >= NUM.speck) return true; }
    return false;
  };
  const seeds = sig.filter(c => c.x0 < w * NUM.cornerX && c.y0 < h * NUM.cornerY && c.h >= NUM.minH && c.h <= NUM.maxH && c.w <= 1.1 * c.h)
    .sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  for (const s of seeds) {
    const dh = s.h, digits = [s];
    let cur = s, stop = null;
    for (;;) {
      // The next component to the right on the same line.
      const next = sig.filter(c => c !== cur && c.x0 > cur.x0 && c.x0 - cur.x1 <= NUM.gap * dh && c.y1 >= s.y0 - 0.2 * dh && c.y0 <= s.y1 + 0.2 * dh)
        .sort((a, b) => a.x0 - b.x0)[0];
      if (!next) break;
      const onBase = Math.abs(next.y1 - s.y1) <= 0.2 * dh;
      if (next.w <= 0.45 * dh && next.h <= 0.45 * dh && onBase) { stop = next; break; }
      if (digits.length < 3 && onBase && Math.abs(next.h - dh) <= 0.25 * dh && next.w <= 1.1 * dh) { digits.push(next); cur = next; continue; }
      break;
    }
    if (!stop) continue;
    const x0 = s.x0, x1 = stop.x1, y0 = Math.min(...digits.map(d => d.y0)), y1 = Math.max(stop.y1, ...digits.map(d => d.y1));
    const clear = Math.round(NUM.clear * dh), pad = Math.round(0.3 * dh);
    if (inkIn(x1 + 1, y0, x1 + Math.round(NUM.right * dh), y1)) continue;  // glued to the next word
    if (inkIn(0, y0, x0 - 1, y1)) continue;                                  // ink to its left
    if (inkIn(0, y0 - clear, x1 + pad, y0 - 1)) continue;                    // ink above it
    if (inkIn(0, y1 + 1, x1 + pad, y1 + clear)) continue;                    // ink below it
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, digits: digits.length };
  }
  return null;
}

// ── Content ──
// Every item (and set) with an image figure: [{ bank, id, src, file }].
function figures(root, banks) {
  const out = [];
  const cdir = path.join(root, "content");
  const all = fs.readdirSync(cdir).filter(b => !b.startsWith("_") && fs.statSync(path.join(cdir, b)).isDirectory()).sort();
  for (const bank of banks && banks.length ? banks : all) {
    const d = path.join(cdir, bank);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter(f => f.endsWith(".jsonl") && f !== "history.jsonl").sort()) {
      for (const line of fs.readFileSync(path.join(d, f), "utf8").split("\n")) {
        if (!line.trim()) continue;
        let it; try { it = JSON.parse(line); } catch (_) { continue; }
        if (!it || !it.fig || it.fig.kind !== "img" || typeof it.fig.src !== "string") continue;
        if (it.retire || (it.review && it.review.status === "retired")) continue;
        out.push({ bank, id: it.id, src: it.fig.src, file: path.join(d, it.fig.src) });
      }
    }
  }
  return out;
}

function check(o = {}) {
  const root = o.root || path.join(__dirname, "..");
  const min = Number.isFinite(o.min) ? o.min : MIN_WIDTH;
  const byFile = new Map();
  for (const f of figures(root, o.banks)) {
    const e = byFile.get(f.file) || Object.assign({ ids: [] }, f);
    e.ids.push(f.id);
    byFile.set(f.file, e);
  }
  const warnings = [], edges = [], numbers = [], skipped = [];
  let wide = 0;
  for (const f of byFile.values()) {
    const rel = path.posix.join(f.bank, f.src);
    let buf, h;
    try { buf = fs.readFileSync(f.file); h = header(buf); } catch (e) { skipped.push({ src: rel, ids: f.ids, why: e.code === "ENOENT" ? "missing" : e.message }); continue; }
    const isWide = h.width > min;
    if (!isWide && o.wideOnly) continue;
    if (isWide) wide++;
    let img, r;
    try { img = decodePng(buf); r = edgeInk(img); } catch (e) { skipped.push({ src: rel, ids: f.ids, why: e.message }); continue; }
    const base = { src: rel, ids: f.ids, width: h.width, height: h.height };
    if (r.touched.length) (isWide ? warnings : edges).push(Object.assign({}, base, { edges: r.touched, ink: r.ink, bg: r.bg }));
    if (o.wideOnly) continue;
    const num = printedNumber(img, r.bg);
    if (num) numbers.push(Object.assign({}, base, { at: num }));
  }
  const out = { checked: byFile.size, wide, min, warnings, skipped };
  if (!o.wideOnly) Object.assign(out, { edges, numbers });
  return out;
}

module.exports = { check, decodePng, edgeInk, printedNumber, components, header, MIN_WIDTH, INK, BAND, TOUCH, NUM };

if (require.main === module) {
  const args = process.argv.slice(2);
  const flag = (k) => args.includes(k);
  const mi = args.indexOf("--min");
  const min = mi >= 0 ? Number(args[mi + 1]) : MIN_WIDTH;
  const banks = args.filter((a, i) => !a.startsWith("--") && !(mi >= 0 && i === mi + 1));
  const wideOnly = flag("--wide-only");
  const r = check({ banks, min, wideOnly });
  const edgeWord = (w) => `ink at the ${w.edges.join(", ")} edge${w.edges.length > 1 ? "s" : ""}`;
  if (flag("--json")) console.log(JSON.stringify(r, null, 1));
  else {
    for (const w of r.warnings) console.log(`WARN figure-crop ${w.src} (${w.width}x${w.height}): ${edgeWord(w)}; likely a whole-question booklet crop [${w.ids.join(", ")}]`);
    for (const w of r.numbers || []) console.log(`WARN figure-number ${w.src} (${w.width}x${w.height}): likely a printed question number at x ${w.at.x}, y ${w.at.y} (${w.at.w}x${w.at.h} px) [${w.ids.join(", ")}]`);
    for (const w of r.edges || []) console.log(`NOTE figure-edge ${w.src} (${w.width}x${w.height}): ${edgeWord(w)}; look for a cut figure or booklet text [${w.ids.join(", ")}]`);
    for (const s of r.skipped) console.log(`skip ${s.src}: ${s.why} [${s.ids.join(", ")}]`);
    console.log(`${r.checked} figure files, ${r.wide} wider than ${r.min} px, ${r.warnings.length} warning(s), ${r.skipped.length} skipped`);
    if (!wideOnly) console.log(`all widths: ${r.numbers.length} likely printed question number(s), ${r.edges.length} at or under ${r.min} px with ink at an edge`);
  }
  const any = r.warnings.length + (wideOnly ? 0 : r.numbers.length + r.edges.length);
  process.exit((flag("--strict") && r.warnings.length) || (flag("--strict-all") && any) ? 1 : 0);
}
