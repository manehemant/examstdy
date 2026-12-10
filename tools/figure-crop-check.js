#!/usr/bin/env node
/*
 * Figure crop check (r28, reviewer suggestion on the r27 re-crops): an item figure much wider
 * than any figure needs (over 1500 px) whose ink touches an edge of the image is most likely a
 * crop of the whole question from the booklet (stem, options and all, cut off at the page or
 * the next question), not the figure alone. Such a figure repeats the question in a picture,
 * shrinks to unreadable type on a phone and can carry the printed option numbers. Warnings
 * only: the reviewer decides; nothing here edits content or images.
 *
 *   node tools/figure-crop-check.js               every content/<bank>/ (not _*)
 *   node tools/figure-crop-check.js msse-en ...   those banks
 *   options:
 *     --json       the report as JSON
 *     --strict     exit 1 when there is any warning (default: warnings exit 0)
 *     --min <px>   the width over which a figure is checked (default 1500)
 *
 * Ink: a pixel (alpha-composited on white) whose luminance differs from the image's background
 * (the median of its outermost rows and columns) by more than INK. An edge is touched when at
 * least TOUCH ink pixels lie in its outermost BAND pixels (a speck or a scanner dot is fewer).
 * PNG only (every item figure is one); an interlaced or unreadable file is listed, not checked.
 *
 * Module: check({ root, banks, min }) -> { checked, wide, warnings: [...], skipped: [...] };
 * decodePng(buffer) -> { width, height, luma: Uint8Array } (used by tests/figure-crop-check-test.js).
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
  const warnings = [], skipped = [];
  let wide = 0;
  for (const f of byFile.values()) {
    const rel = path.posix.join(f.bank, f.src);
    let buf, h;
    try { buf = fs.readFileSync(f.file); h = header(buf); } catch (e) { skipped.push({ src: rel, ids: f.ids, why: e.code === "ENOENT" ? "missing" : e.message }); continue; }
    if (h.width <= min) continue;
    wide++;
    let r;
    try { r = edgeInk(decodePng(buf)); } catch (e) { skipped.push({ src: rel, ids: f.ids, why: e.message }); continue; }
    if (r.touched.length) warnings.push({ src: rel, ids: f.ids, width: h.width, height: h.height, edges: r.touched, ink: r.ink, bg: r.bg });
  }
  return { checked: byFile.size, wide, min, warnings, skipped };
}

module.exports = { check, decodePng, edgeInk, header, MIN_WIDTH, INK, BAND, TOUCH };

if (require.main === module) {
  const args = process.argv.slice(2);
  const flag = (k) => args.includes(k);
  const mi = args.indexOf("--min");
  const min = mi >= 0 ? Number(args[mi + 1]) : MIN_WIDTH;
  const banks = args.filter((a, i) => !a.startsWith("--") && !(mi >= 0 && i === mi + 1));
  const r = check({ banks, min });
  if (flag("--json")) console.log(JSON.stringify(r, null, 1));
  else {
    for (const w of r.warnings) console.log(`WARN figure-crop ${w.src} (${w.width}x${w.height}): ink at the ${w.edges.join(", ")} edge${w.edges.length > 1 ? "s" : ""}; likely a whole-question booklet crop [${w.ids.join(", ")}]`);
    for (const s of r.skipped) console.log(`skip ${s.src}: ${s.why} [${s.ids.join(", ")}]`);
    console.log(`${r.checked} figure files, ${r.wide} wider than ${r.min} px, ${r.warnings.length} warning(s), ${r.skipped.length} skipped`);
  }
  process.exit(flag("--strict") && r.warnings.length ? 1 : 0);
}
