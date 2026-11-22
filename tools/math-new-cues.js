#!/usr/bin/env node
// Answer-cue tables for the served (medium/hard) math-new items: key rank among numeric choices
// (π multiples and radicals evaluated), key as the unique longest / shortest text choice, stored key
// position, small typed answers. With --kinds, the same per item kind (the hint plus the stem's last
// sentence with numbers masked; math-new/cue-lib.js), for kinds with at least --min items (default 6).
//   node tools/math-new-cues.js [repoRoot] [--kinds] [--min 6]
const path = require("path");
const args = process.argv.slice(2);
const root = args.find(a => !a.startsWith("--") && !/^\d+$/.test(a)) || ".";
const raw = require(path.resolve(root, "data/v4/math.json")); const S = raw.strings;
const { numOf, kindOf } = require(path.resolve(root, "math-new/cue-lib.js"));
const minN = args.includes("--min") ? +args[args.indexOf("--min") + 1] : 6;
const F = {}, K = {};
const blank = () => ({ n: 0, typed: 0, rank: [0, 0, 0, 0], longest: 0, shortest: 0, text: 0, pos: [0, 0, 0, 0], small: {} });
for (const r of raw.questions) {
  const kit = r.k !== undefined ? raw.kits[r.k] : null; const h = kit ? raw.codes[kit[0]] : "";
  if (!/^mn-/.test(h) || r.d === "easy") continue;
  const kk = r.d.charAt(0).toUpperCase() + " " + kindOf(h, S[r.q]);
  for (const f of [F[h] = F[h] || blank(), K[kk] = K[kk] || blank()]) {
    f.n++;
    if (r.a) { f.typed++; if (/^[0-4]$/.test(r.a[0])) f.small[r.a[0]] = (f.small[r.a[0]] || 0) + 1; continue; }
    const o = r.o.map(i => S[i]); f.pos[r.c]++; const v = o.map(numOf);
    if (v.every(x => x !== null)) f.rank[v.slice().sort((a, b) => a - b).indexOf(v[r.c])]++;
    else { f.text++; const L = o.map(x => x.length); if (L.filter(x => x >= L[r.c]).length === 1) f.longest++; if (L.filter(x => x <= L[r.c]).length === 1) f.shortest++; }
  }
}
const row = (name, f, w) => console.log(name.padEnd(w), String(f.n).padStart(6), (100 * f.typed / f.n).toFixed(0).padStart(7), f.rank.join("/").padStart(18), (f.text ? f.longest + "/" + f.text : "-").padStart(9), (f.text ? f.shortest + "/" + f.text : "-").padStart(9), f.pos.join("/").padStart(16), "  " + JSON.stringify(f.small));
const head = (w, first) => console.log(first.padEnd(w), "served".padStart(6), "typed%".padStart(7), "rank lo..hi".padStart(18), "longest".padStart(9), "shortest".padStart(9), "position A/B/C/D".padStart(16), "  small typed answers");
head(20, "family");
for (const [h, f] of Object.entries(F).sort()) row(h, f, 20);
if (args.includes("--kinds")) {
  console.log("\nper kind (M/H + hint | last sentence of the stem, numbers masked), kinds with " + minN + "+ items:");
  head(96, "kind");
  for (const [k, f] of Object.entries(K).sort((a, b) => a[0].slice(2).localeCompare(b[0].slice(2)))) if (f.n >= minN) row(k.slice(0, 96), f, 96);
}
