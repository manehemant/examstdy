#!/usr/bin/env node
/*
 * r28: tools/figure-crop-check.js (reviewer suggestion on the r27 re-crops): item figures wider
 * than 1500 px whose ink touches an image edge are warned about as likely whole-question
 * booklet crops.
 *
 * Unit: PNGs made here (every colour type the decoder reads, every row filter) decode to the
 * expected luminance; a wide figure with ink at an edge warns and names the edge; ink kept off
 * the edges, a figure 1500 px wide or less, a speck at the edge, or a dark background do not;
 * a transparent background reads as white; retired items are left out; a missing file is
 * listed as skipped.
 * Real content: the check reads every figure (none skipped), warns only about wide figures,
 * and exits 0 without --strict (warnings only); its warnings are printed as info, with the
 * eight 2026 PUP English figures counted apart (re-cropped and merged, so 0 is expected).
 *
 *   node tests/figure-crop-check-test.js
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;
const C = require(path.join(L.ROOT, "tools", "figure-crop-check.js"));

// ── A PNG encoder for the tests: rows of samples, each row with the next filter (0-4 in turn) ──
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
// rows: Buffer per row (already packed); bpp: bytes per pixel for the filters.
function encode(w, h, depth, color, rows, bpp, extra = []) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = depth; ihdr[9] = color;
  const out = [];
  let prev = Buffer.alloc(rows[0].length);
  rows.forEach((row, y) => {
    const f = y % 5, enc = Buffer.alloc(row.length);
    for (let i = 0; i < row.length; i++) {
      const a = i >= bpp ? row[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let p = 0;
      if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      enc[i] = (row[i] - p) & 255;
    }
    out.push(Buffer.from([f]), enc);
    prev = row;
  });
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), ...extra,
    chunk("IDAT", zlib.deflateSync(Buffer.concat(out))), chunk("IEND", Buffer.alloc(0))]);
}
// An 8-bit grey image from a function (x, y) -> 0-255.
function grey(w, h, fn) {
  const rows = [];
  for (let y = 0; y < h; y++) { const r = Buffer.alloc(w); for (let x = 0; x < w; x++) r[x] = fn(x, y); rows.push(r); }
  return encode(w, h, 8, 0, rows, 1);
}
const box = (x0, y0, x1, y1) => (x, y) => (x >= x0 && x < x1 && y >= y0 && y < y1 ? 0 : 255);

// ── Unit ──
function unit() {
  // Decoding: grey 8 with every filter; RGB; RGBA; palette 4-bit with tRNS; grey 1-bit; grey 16-bit.
  {
    const fn = (x, y) => (x * 7 + y * 13) & 255;
    const d = C.decodePng(grey(37, 11, fn));
    let ok = d.width === 37 && d.height === 11;
    for (let y = 0; y < 11 && ok; y++) for (let x = 0; x < 37; x++) if (d.luma[y * 37 + x] !== fn(x, y)) { ok = false; break; }
    check(ok, "decode: 8-bit grey through all five row filters gives back every sample");
  }
  {
    const rows = [Buffer.from([255, 0, 0, 0, 255, 0, 0, 0, 255, 10, 20, 30])];
    const d = C.decodePng(encode(4, 1, 8, 2, rows, 3));
    const want = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [10, 20, 30]].map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
    check([...d.luma].join() === want.join(), "decode: RGB to luminance", { got: [...d.luma], want });
  }
  {
    const rows = [Buffer.from([0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 128])];
    const d = C.decodePng(encode(3, 1, 8, 6, rows, 4));
    check(d.luma[0] === 255 && d.luma[1] === 0 && Math.abs(d.luma[2] - 127) <= 1, "decode: RGBA composited on white (transparent black reads white)", [...d.luma]);
  }
  {
    const plte = chunk("PLTE", Buffer.from([255, 255, 255, 0, 0, 0, 0, 0, 0]));
    const trns = chunk("tRNS", Buffer.from([255, 255, 0]));
    const rows = [Buffer.from([0x01, 0x20])];            // 4-bit indices 0, 1, 2, 0
    const d = C.decodePng(encode(4, 1, 4, 3, rows, 1, [plte, trns]));
    check([...d.luma].join() === "255,0,255,255", "decode: 4-bit palette, with a transparent entry read as white", [...d.luma]);
  }
  {
    const d = C.decodePng(encode(10, 1, 1, 0, [Buffer.from([0b10110000, 0b01000000])], 1));
    check([...d.luma].join() === "255,0,255,255,0,0,0,0,0,255", "decode: 1-bit grey", [...d.luma]);
  }
  {
    const d = C.decodePng(encode(2, 1, 16, 0, [Buffer.from([0xff, 0xff, 0x80, 0x00])], 2));
    check([...d.luma].join() === "255,128", "decode: 16-bit grey (high byte)", [...d.luma]);
  }
  {
    let msg = "";
    try { C.decodePng(Buffer.from("not a png")); } catch (e) { msg = e.message; }
    check(msg === "not a PNG", "decode: a file that isn't a PNG is refused", msg);
  }
  // Edges.
  const edges = (buf) => C.edgeInk(C.decodePng(buf)).touched;
  check(edges(grey(1600, 200, box(0, 50, 10, 150))).join() === "left", "edges: ink at the left edge is found and named");
  check(edges(grey(1600, 200, box(1500, 0, 1600, 200))).join() === "top,right,bottom", "edges: a block on the right side touches top, right and bottom");
  check(edges(grey(1600, 200, box(20, 20, 1580, 180))).length === 0, "edges: ink kept off the edges (a 20 px margin) touches none");
  check(edges(grey(1600, 200, (x, y) => (y === 0 && (x === 700 || x === 701) ? 0 : 255))).length === 0, "edges: a 2-pixel speck on the edge is not a touch");
  check(edges(grey(1600, 200, (x, y) => (x > 600 && x < 900 && y > 50 && y < 150 ? 255 : 0))).length === 0, "edges: a dark background with light ink in the middle touches none");
  check(edges(grey(1600, 200, (x, y) => (x < 30 && y > 50 && y < 150 ? 255 : 0))).join() === "left", "edges: on a dark background, light ink at the edge touches it");

  // check() over a made-up content tree.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-crop-"));
  try {
    const bank = "tb";
    fs.mkdirSync(path.join(root, "content", bank, "img"), { recursive: true });
    fs.mkdirSync(path.join(root, "content", "_skip"), { recursive: true });
    const put = (n, buf) => fs.writeFileSync(path.join(root, "content", bank, "img", n), buf);
    put("crop.png", grey(1600, 200, box(0, 50, 10, 150)));
    put("clean.png", grey(1600, 200, box(20, 20, 1580, 180)));
    put("narrow.png", grey(1500, 200, box(0, 50, 10, 150)));
    put("gone.png", grey(1600, 200, box(0, 50, 10, 150)));
    put("rgba.png", encode(1600, 20, 8, 6, Array.from({ length: 20 }, (_, y) => { const r = Buffer.alloc(1600 * 4); if (y < 3) for (let x = 100; x < 200; x++) r[x * 4 + 3] = 255; return r; }), 4));
    const item = (id, src, o = {}) => JSON.stringify(Object.assign({ id: bank + ":" + id, fig: { kind: "img", src: "img/" + src, alt: "x" } }, o));
    fs.writeFileSync(path.join(root, "content", bank, "a.jsonl"), [
      item("crop000001", "crop.png"), item("crop000002", "crop.png"), item("clean00001", "clean.png"), item("narrow0001", "narrow.png"),
      item("gone000001", "gone.png", { retire: { reason: "test" } }), item("missing001", "missing.png"), item("rgba000001", "rgba.png"),
      JSON.stringify({ id: bank + ":nofig00001" }), "not json",
    ].join("\n") + "\n");
    const r = C.check({ root });
    const w = Object.fromEntries(r.warnings.map(x => [x.src, x]));
    check(r.warnings.length === 2 && w["tb/img/crop.png"] && w["tb/img/crop.png"].edges.join() === "left" && w["tb/img/crop.png"].ids.join() === "tb:crop000001,tb:crop000002" && w["tb/img/crop.png"].width === 1600,
      "check: the wide crop with ink at its left edge warns once, naming the edge, its size and both items that use it", r.warnings);
    check(w["tb/img/rgba.png"] && w["tb/img/rgba.png"].edges.join() === "top", "check: a transparent figure is read on white (its ink at the top edge warns)", w["tb/img/rgba.png"]);
    check(!w["tb/img/clean.png"] && !w["tb/img/narrow.png"] && !w["tb/img/gone.png"], "check: no warning for a figure with margins, one 1500 px wide, or a retired item's");
    check(r.wide === 3 && r.checked === 5 && r.skipped.length === 1 && r.skipped[0].src === "tb/img/missing.png" && r.skipped[0].why === "missing",
      "check: counts (5 files of live items, 3 wider than 1500 px: 1500 itself isn't); a missing file is listed as skipped", { checked: r.checked, wide: r.wide, skipped: r.skipped });
    const r2 = C.check({ root, min: 1700 });
    check(r2.warnings.length === 0 && r2.wide === 0, "check: --min raises the width (nothing over 1700 px here)");
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

// ── Real content ──
function real() {
  const r = C.check({});
  check(r.checked > 400 && r.skipped.length === 0, `real content: all ${r.checked} figure files read (${r.wide} wider than ${r.min} px), none skipped`, r.skipped.slice(0, 5));
  check(r.warnings.every(w => w.width > C.MIN_WIDTH && w.edges.length > 0 && w.ids.length > 0), "real content: every warning is a figure over 1500 px with ink at an edge, and names its items");
  info(`real content: ${r.warnings.length} warning(s)`);
  const pup26 = r.warnings.filter(w => /^msse-en\/img\/pup-2026-/.test(w.src)).map(w => w.src.replace("msse-en/img/", ""));
  info(`2026 PUP English figures warned (re-cropped and merged, 0 expected): ${pup26.length}${pup26.length ? ": " + pup26.join(", ") : ""}`);
  // The command line: warnings alone exit 0; --strict exits 1 when there is any.
  const cli = path.join(L.ROOT, "tools", "figure-crop-check.js");
  let code = 0, out = "";
  try { out = execFileSync(process.execPath, [cli], { encoding: "utf8" }); } catch (e) { code = e.status; out = String(e.stdout || ""); }
  check(code === 0 && new RegExp(`${r.warnings.length} warning\\(s\\), 0 skipped`).test(out), "command line: the summary line, and exit 0 with warnings only", { code, tail: out.slice(-200) });
  let strict = 0;
  try { execFileSync(process.execPath, [cli, "--strict"], { encoding: "utf8" }); } catch (e) { strict = e.status; }
  check(strict === (r.warnings.length ? 1 : 0), "command line: --strict exits 1 when there is a warning (0 when none)", strict);
}

unit();
real();
process.exit(L.summary() ? 1 : 0);
