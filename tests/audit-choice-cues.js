#!/usr/bin/env node
/*
 * Choice-cue audit for the interned v4 bank (read-only).
 * Usage: node tests/audit-choice-cues.js [repoRoot] [--ids ids.json]
 *   repoRoot  checkout whose data/v4 to read (default: this checkout)
 *   --ids     optional ids json ({sections:{reading:{cell:[ids]}}}) to limit the scan
 * Reports:
 *  1. Explanations that name choices by position ("the first choice", "choice B").
 *     The app shows choices in stored order and builds shuffle source order, so
 *     position words in authored explanations usually point at the wrong choice.
 *     Lists the items where the ordinal points at the stored key.
 *  2. Tone items whose key shares its lead attitude word with a distractor while
 *     no other lead word repeats ("pick from the repeated lead" cue).
 */
"use strict";
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
const root = args[0] && !args[0].startsWith("--") ? path.resolve(args[0]) : path.join(__dirname, "..");
let only = null;
const ia = args.indexOf("--ids");
if (ia >= 0) {
  const j = JSON.parse(fs.readFileSync(args[ia + 1], "utf8"));
  only = new Set();
  for (const s in j.sections) for (const c in j.sections[s]) j.sections[s][c].forEach(id => only.add(id));
}
function load(section) {
  const raw = JSON.parse(fs.readFileSync(path.join(root, "data", "v4", section + ".json"), "utf8"));
  const S = raw.strings;
  return raw.questions.filter(r => Array.isArray(r.o)).map(r => ({ id: r.id, t: r.t, d: r.d, o: r.o.map(k => S[k]), c: r.c, e: S[r.e] }));
}
const ORD = { first: 0, second: 1, third: 2, fourth: 3 };
const reOrd = /\b(first|second|third|fourth)(?: and (first|second|third|fourth))? (?:choice|choices|option|options)\b/ig;
const reLetter = /\b(?:choice|option) ([A-D])\b/g;
for (const section of ["reading", "writing"]) {
  const qs = load(section).filter(q => !only || only.has(q.id));
  let ordN = 0; const ordKey = []; const tone = { n: 0, cue: 0, ids: [] };
  for (const q of qs) {
    const refs = [];
    for (const m of q.e.matchAll(reOrd)) for (const w of [m[1], m[2]].filter(Boolean)) refs.push(ORD[w.toLowerCase()]);
    for (const m of q.e.matchAll(reLetter)) refs.push("ABCD".indexOf(m[1]));
    if (refs.length) { ordN++; if (refs.includes(q.c)) ordKey.push(q.id); }
    if (q.t === "tone") {
      tone.n++;
      const lead = q.o.map(o => o.split(/[ ,]/)[0].toLowerCase());
      const cnt = {}; lead.forEach(x => (cnt[x] = (cnt[x] || 0) + 1));
      const keyShared = cnt[lead[q.c]] > 1;
      const otherRepeat = Object.keys(cnt).some(k => k !== lead[q.c] && cnt[k] > 1);
      if (keyShared && !otherRepeat) { tone.cue++; tone.ids.push(q.id); }
    }
  }
  console.log(`${section}: ${qs.length} choice items; explanations with position words: ${ordN}; of these the position points at the stored key: ${ordKey.length}`);
  if (ordKey.length) console.log("  key-pointing: " + ordKey.join(" "));
  if (tone.n) console.log(`  tone items: ${tone.n}; repeated-lead cue (key in the only repeated lead group): ${tone.cue}`);
}
