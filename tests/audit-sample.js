#!/usr/bin/env node
/*
 * Content audit, layer 2: draw a stratified random sample and print it for
 * blind solving and review.
 *
 *   node tests/audit-sample.js draw --seed 20261007 --total 620 --out FILE
 *        every section × topic × difficulty cell gets min(4, size) items, the
 *        rest is shared in proportion to cell size; writes the id list.
 *   node tests/audit-sample.js blind --sample FILE --pass 1 --from 0 --to 40
 *        prints items with choices in a pass-specific shuffled order, no key,
 *        no explanation, no hint.
 *   node tests/audit-sample.js grade --sample FILE --pass 1 --answers FILE
 *        maps blind letters ("id X" lines, or "id value" for typed answers)
 *        back to the stored key and prints agreement.
 *   node tests/audit-sample.js review --sample FILE --from 0 --to 40
 *        prints items with key, explanation, hint and per-choice rationales.
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const COACH = require("../coach.js");
const { valueOf } = require("./audit-math-recompute");
const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (k, dflt) => (argv.includes("--" + k) ? argv[argv.indexOf("--" + k) + 1] : dflt);

const d = loadAll();
const all = [...d.reading, ...d.writing, ...d.math];
const byId = new Map(all.map(q => [q.id, q]));

function shuffleWith(seed, arr) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function order(q, pass) { return shuffleWith(hashStr(q.id) ^ (pass * 2654435761), [0, 1, 2, 3].slice(0, q.options.length)); }
function figText(f) {
  if (!f) return "";
  if (f.type === "table") return "TABLE " + (f.title || "") + "\n  " + f.cols.join(" | ") + "\n" + f.rows.map(r => "  " + r.join(" | ")).join("\n");
  if (f.type === "geo") return "GEO FIGURE: " + f.alt + "\n  labels: " + f.items.filter(i => i[0] === "text").map(i => i[3]).join(", ");
  return "FIG " + JSON.stringify(f);
}

if (cmd === "draw") {
  const seed = +opt("seed", 20261007), total = +opt("total", 620), outF = opt("out");
  const cells = {};
  for (const q of all) (cells[q.section + "|" + q.topic + "|" + q.difficulty] = cells[q.section + "|" + q.topic + "|" + q.difficulty] || []).push(q.id);
  const keys = Object.keys(cells).sort();
  const base = Object.fromEntries(keys.map(k => [k, Math.min(4, cells[k].length)]));
  const rem = total - Object.values(base).reduce((a, b) => a + b, 0);
  const N = all.length;
  const alloc = Object.fromEntries(keys.map(k => [k, Math.min(cells[k].length, base[k] + Math.floor(rem * cells[k].length / N))]));
  let left = total - Object.values(alloc).reduce((a, b) => a + b, 0);
  const bySize = keys.slice().sort((a, b) => cells[b].length - cells[a].length);
  for (let i = 0; left > 0; i++) { const k = bySize[i % bySize.length]; if (alloc[k] < cells[k].length) { alloc[k]++; left--; } }
  const r = rng(seed), picked = [];
  for (const k of keys) {
    const ids = cells[k].slice().sort();
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    for (const id of ids.slice(0, alloc[k])) picked.push({ id, cell: k });
  }
  const sample = { seed, total: picked.length, method: "stratified by section x topic x difficulty; min(4,size) per cell, remainder proportional to cell size; mulberry32 Fisher-Yates over sorted ids", cells: Object.fromEntries(keys.map(k => [k, { size: cells[k].length, drawn: alloc[k] }])), items: picked };
  fs.writeFileSync(outF, JSON.stringify(sample, null, 1));
  console.log("drew", picked.length, "items from", keys.length, "cells, seed", seed);
}

const sample = cmd !== "draw" ? JSON.parse(fs.readFileSync(opt("sample"), "utf8")) : null;
const from = +opt("from", 0), to = +opt("to", 1e9);

if (cmd === "blind") {
  const pass = +opt("pass", 1);
  // pass 2+ visits the sample in a different random order so a second solve is not read in the first pass's sequence
  const seq = pass > 1 ? shuffleWith(pass * 7919, sample.items.map((it, i) => i)) : sample.items.map((it, i) => i);
  seq.slice(from, to).forEach((ix, n) => {
    const it = sample.items[ix];
    const q = byId.get(it.id);
    const lines = [`#${from + n} ${q.id} [${q.section}]`];
    if (q.passage) lines.push("P: " + q.passage);
    if (q.fig) lines.push(figText(q.fig));
    lines.push("Q: " + q.question);
    if (q.spr) lines.push("(typed answer)");
    else order(q, pass).forEach((oi, i) => lines.push("  " + "ABCD"[i] + ") " + q.options[oi]));
    console.log(lines.join("\n"));
  });
}

if (cmd === "grade") {
  const pass = +opt("pass", 1);
  const ans = fs.readFileSync(opt("answers"), "utf8").split("\n").map(l => l.trim()).filter(Boolean).map(l => l.split(/\s+/));
  let agree = 0, n = 0; const miss = [];
  const res = {};
  for (const [id, a] of ans) {
    const q = byId.get(id); if (!q) continue; n++;
    let ok;
    if (q.spr) ok = q.answers.some(k => Math.abs(valueOf(k) - valueOf(a)) < 1e-6);
    else { const oi = order(q, pass)["ABCD".indexOf(a.toUpperCase())]; ok = oi === q.correct; }
    res[id] = ok; if (ok) agree++; else miss.push(id + " answered " + a);
  }
  console.log(`pass ${pass}: ${agree}/${n} agree with stored key`); miss.forEach(m => console.log("  DISAGREE " + m));
  if (opt("json")) fs.writeFileSync(opt("json"), JSON.stringify(res));
}

if (cmd === "review") {
  sample.items.slice(from, to).forEach((it, n) => {
    const q = byId.get(it.id);
    const L = [`#${from + n} ${q.id} ${q.section}/${q.topic}/${q.difficulty}`];
    if (q.passage) L.push("P: " + q.passage);
    if (q.fig) L.push(figText(q.fig));
    L.push("Q: " + q.question);
    if (q.spr) L.push("  KEY (typed): " + q.answers.join(" | ") + (q.tol ? " tol " + q.tol : ""));
    else q.options.forEach((o, i) => { const w = q.why && q.why[i] ? COACH.rationaleText(q.why[i], o) : ""; L.push("  " + (i === q.correct ? "*" : " ") + "ABCD"[i] + ") " + o + (w ? "   [why: " + w + "]" : "")); });
    L.push("E: " + q.explanation);
    L.push("H: " + COACH.hintText(q.hint, q.topic));
    console.log(L.join("\n"));
  });
}
