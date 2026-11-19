#!/usr/bin/env node
/*
 * Repetition audit (2026-11-19). Read-only.
 *   node audit-repetition.js <repoRoot> [outJson]
 * Decodes data/v4/*.json (format 3) and content-dist chunks (format 4, via
 * packs/<id>/manifest.json); measures stems, repeated choice sets, near-
 * duplicate items/passages (numbers and names masked), template families,
 * implausible distractors; Monte Carlo of practice sets mirroring script.js
 * pickPracticeSet / pickByLevel / pickRandomQuestions and core/runner.js pick().
 * VARIETY=1: the sets are picked with core/variety.js's rules, as script.js and
 * core/runner.js do since the repetition fixes (the across-sets window kept
 * per simulated week).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = process.argv[2];
const SEED = 20261119;

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let rand = rng(SEED);
const USE_V = process.env.VARIETY === "1";
let V = null;
if (USE_V) {
  const mem = {};
  global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, _clear: () => { for (const k of Object.keys(mem)) delete mem[k]; } };
  V = require(path.join(__dirname, "..", "core", "variety.js"));
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sampleN(arr, n) { const p = new Set(); while (p.size < n) p.add(Math.floor(rand() * arr.length)); return [...p].map(i => arr[i]); }

function loadSat(section) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4", section + ".json"), "utf8"));
  const S = raw.strings, P = raw.passages;
  return raw.questions.map(r => ({
    id: r.id, bank: "sat-" + section, section, topic: r.t, diff: r.d,
    passage: r.p !== undefined ? P[r.p] : "", q: S[r.q],
    options: Array.isArray(r.o) ? r.o.map(k => S[k]) : null, correct: r.c,
    explanation: S[r.e], spr: Array.isArray(r.a), fig: r.fig !== undefined,
    hint: r.k !== undefined ? raw.codes[raw.kits[r.k][0]] || "" : "(none)",
    _tf: Number.isInteger(r.f) ? r.f : undefined,
  })).map(it => Object.assign(it, { question: it.q, _section: section, _topic: it.topic, _hint: it.hint === "(none)" ? "" : it.hint }));
}
function loadPacks() {
  const packs = {}, chunks = {};
  for (const id of fs.readdirSync(path.join(ROOT, "packs"))) {
    const mf = path.join(ROOT, "packs", id, "manifest.json");
    if (!fs.existsSync(mf)) continue;
    const m = JSON.parse(fs.readFileSync(mf, "utf8"));
    if (!m.chunks || id === "sat") continue;
    packs[id] = m.chunks.map(c => c.id);
    for (const c of m.chunks) {
      if (chunks[c.id]) continue;
      const raw = JSON.parse(fs.readFileSync(path.join(ROOT, m.dir || "content-dist/", c.file), "utf8"));
      const S = raw.strings;
      chunks[c.id] = raw.questions.map(r => ({
        id: r.id, bank: c.id, section: c.bank, topic: r.t, diff: r.d,
        passage: r.p !== undefined ? S[r.p] || "" : "", q: S[r.q],
        options: Array.isArray(r.o) ? r.o.map(k => S[k]) : null, correct: r.c,
        explanation: S[r.e], spr: !Array.isArray(r.o), hint: r.t, question: S[r.q], qtype: r.y || "mcq-single", _topic: r.t, _bank: c.bank, _section: c.id,
      }));
    }
  }
  return { packs, chunks };
}

const norm = s => String(s || "").replace(/[−–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
const maskNum = s => s.replace(/\d+(?:[.,]\d+)*/g, "#");
const maskNames = s => String(s || "").replace(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/g, "N");
const FUNC = new Set(("a an the and or but nor so yet for of in on at to from by with without about as than that then this these those " +
  "it its they them their he she his her we our you your i is are was were be been being has have had do does did will would can could " +
  "should may might must not no which who whom whose what when where why how if because while although though after before since until " +
  "also however therefore moreover furthermore instead meanwhile thus still each every some most many more less few all both either neither " +
  "one first second new other only even just very ______ choice text completes best logical precise word phrase").split(" "));
function frame(s) {
  const toks = maskNum(norm(maskNames(s))).match(/[a-z_#]+|[^\sa-z_#]/g) || [];
  const out = [];
  for (const t of toks) {
    const k = FUNC.has(t) || /^[^a-z]$/.test(t) || t === "#" || t === "n" ? t : "w";
    if (k === "w" && out[out.length - 1] === "w") continue;
    out.push(k);
  }
  return out.join(" ");
}
const choiceKey = o => o ? o.map(norm).sort().join(" | ") : "(typed)";
const itemText = it => [it.passage, it.q, ...(it.options || [])].join(" ¦ ");

function countBy(items, f) { const m = new Map(); for (const it of items) { const k = f(it); m.set(k, (m.get(k) || 0) + 1); } return m; }
function top(m, n) { return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n); }
function clusterStats(m, total) {
  let groups = 0, inGroups = 0, max = 0, ge10 = 0, ge100 = 0;
  for (const v of m.values()) { if (v >= 2) { groups++; inGroups += v; } if (v >= 10) ge10 += v; if (v >= 100) ge100 += v; if (v > max) max = v; }
  return { distinct: m.size, groups, itemsInRepeatedGroups: inGroups, shareRepeated: +(inGroups / Math.max(1, total)).toFixed(3),
    itemsInGroupsGe10: ge10, itemsInGroupsGe100: ge100, largest: max };
}

const ARCHAIC = /\b(betwixt|amongst|whilst|amidst|thee|thou|thy|hath|doth|unto|wherefore|hither|thither|whence|ere)\b/i;
const NONSTANDARD = /\b(gooder|goodest|badder|baddest|funner|more better|most best|more worse|more [a-z]+er|most [a-z]+est|could of|should of|would of|must of|irregardless|alot|theirselves|hisself|ain't|of (?:been|finished|done|gone|went|seen|ran|written|[a-z]+ed))\b/i;
// The F3 distractors of the 2026-11-19 audit, matched exactly (wrong options only):
// archaic or made-up forms and stacked possessives. Target after fix 3: 0.
const F3 = [
  ["betwixt", /\bbetwixt\b/i], ["amongst each", /\bamongst each\b/i], ["gooder", /\bgooder\b/i], ["more good", /\bmore good\b/i],
  ["of finished", /\bof finished\b/i], ["have finish", /\bhave finish\b/i], ["whom's", /\bwhom's\b/i], ["excepted", /\bexcepted\b/i],
  ["X's' (stacked possessive)", /[A-Za-z]'s'(?=\s|$)/], ["-ss' (stacked plural)", /[a-z]ss'(?=\s|$)/], ["witnesse's", /\bwitnesse's\b/i],
  ["its' / its's", /\bits's\b|\bits'(?=\s|$)/i],
];
function f3(items) {
  const by = new Map(), hit = new Set();
  for (const it of items) {
    if (!it.options) continue;
    it.options.forEach((o, i) => {
      if (i === it.correct) return;
      for (const [name, re] of F3) if (re.test(String(o))) { hit.add(it.id); by.set(name, (by.get(name) || 0) + 1); }
    });
  }
  return { items: hit.size, byForm: Object.fromEntries(F3.map(([n]) => [n, by.get(n) || 0])) };
}
let DICT = null;
function dict() {
  if (DICT) return DICT;
  DICT = new Set();
  try { for (const w of fs.readFileSync("/usr/share/dict/words", "utf8").split("\n")) DICT.add(w.toLowerCase()); } catch (_) {}
  return DICT;
}
function inDict(w) {
  const D = dict();
  if (!D.size || D.has(w)) return true;
  const stems = [w.replace(/'s$/, ""), w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/ed$/, ""), w.replace(/ed$/, "e"),
    w.replace(/d$/, ""), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/ly$/, ""), w.replace(/ily$/, "y"), w.replace(/er$/, ""), w.replace(/est$/, ""),
    w.replace(/([a-z])\1(ed|ing|er|est)$/, "$1"), w.replace(/ied$/, "y"), w.replace(/iest$/, "y"), w.replace(/ier$/, "y"), w.replace(/s'$/, "")];
  return stems.some(s => s.length > 1 && D.has(s));
}
function implausible(items) {
  const out = { archaic: new Map(), nonstandard: new Map(), nonword: new Map() };
  const itemsHit = new Set();
  const corpus = new Set();
  for (const it of items) for (const w of (norm(it.passage + " " + it.q).match(/[a-z']+/g) || [])) corpus.add(w);
  for (const it of items) {
    if (!it.options) continue;
    it.options.forEach((o, i) => {
      if (i === it.correct) return;
      const s = String(o);
      let m;
      if ((m = ARCHAIC.exec(s))) { itemsHit.add(it.id); out.archaic.set(m[1].toLowerCase(), (out.archaic.get(m[1].toLowerCase()) || 0) + 1); }
      if ((m = NONSTANDARD.exec(s))) { itemsHit.add(it.id); out.nonstandard.set(m[0].toLowerCase(), (out.nonstandard.get(m[0].toLowerCase()) || 0) + 1); }
      for (const w of (s.match(/\b[a-z][a-z']{2,}\b/g) || [])) {
        const lw = w.toLowerCase();
        if (!inDict(lw) && !corpus.has(lw)) { itemsHit.add(it.id); out.nonword.set(lw, (out.nonword.get(lw) || 0) + 1); }
      }
    });
  }
  const sum = m => [...m.values()].reduce((a, b) => a + b, 0);
  return { itemsWithAnyHit: itemsHit.size, archaicTotal: sum(out.archaic), archaic: top(out.archaic, 20), nonstandardTotal: sum(out.nonstandard),
    nonstandard: top(out.nonstandard, 40), nonwordTotal: sum(out.nonword), nonword: top(out.nonword, 50) };
}

function analyse(name, items) {
  const N = items.length;
  const stems = countBy(items, it => norm(it.q));
  const stemsMasked = countBy(items, it => maskNum(norm(maskNames(it.q))));
  const mc = items.filter(it => it.options);
  const choice = countBy(mc, it => choiceKey(it.options));
  const exact = countBy(items, it => norm(itemText(it)));
  const l1 = countBy(items, it => maskNum(norm(itemText(it))));
  const l2 = countBy(items, it => maskNum(norm(maskNames(itemText(it)))));
  const withP = items.filter(it => it.passage);
  const passExact = countBy(withP, it => norm(it.passage));
  const passL2 = countBy(withP, it => maskNum(norm(maskNames(it.passage))));
  const passFrame = countBy(withP, it => frame(it.passage));
  const fam = countBy(items, it => it.topic + "|" + it.hint);
  const famFrame = countBy(items, it => it.topic + "|" + it.hint + "|" + frame(it.q) + "|" + frame(it.passage));
  return {
    name, items: N, mc: mc.length,
    stems: { distinct: stems.size, top: top(stems, 15).map(([k, v]) => [v, +(v / N).toFixed(3), k.slice(0, 140)]) },
    stemsMasked: { distinct: stemsMasked.size, top: top(stemsMasked, 10).map(([k, v]) => [v, k.slice(0, 140)]) },
    choiceSets: Object.assign(clusterStats(choice, mc.length), { top: top(choice, 25).map(([k, v]) => [v, k.slice(0, 160)]) }),
    nearDupItems: { exact: clusterStats(exact, N), numbersMasked: clusterStats(l1, N), numbersNamesMasked: clusterStats(l2, N),
      topL2: top(l2, 8).filter(x => x[1] > 1).map(([k, v]) => [v, k.slice(0, 220)]) },
    passages: withP.length ? { withPassage: withP.length, exact: clusterStats(passExact, withP.length), numbersNamesMasked: clusterStats(passL2, withP.length),
      frame: clusterStats(passFrame, withP.length), topFrame: top(passFrame, 8).map(([k, v]) => [v, k.slice(0, 160)]) } : null,
    families: { topicHint: fam.size, top: top(fam, 25).map(([k, v]) => [v, +(v / N).toFixed(3), k]),
      frameFamilies: clusterStats(famFrame, N), topFrame: top(famFrame, 15).map(([k, v]) => [v, k.slice(0, 220)]) },
    implausible: implausible(items),
    f3Distractors: f3(items),
  };
}

// ── Selection simulation ──
const MIX = { easy: 0.25, medium: 0.5, hard: 0.25 }; // coach.js "medium" level (the default)
function apportion(want, n) {
  const keys = Object.keys(want), tot = keys.reduce((a, k) => a + want[k], 0) || 1;
  const exact = keys.map(k => want[k] / tot * n), base = exact.map(Math.floor);
  const left = n - base.reduce((a, b) => a + b, 0);
  const order = exact.map((e, i) => [e - base[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < left; i++) base[order[i][1]]++;
  return Object.fromEntries(keys.map((k, i) => [k, base[i]]));
}
function pickRandom(pool, n, seen, ctx, strict) {
  const unseen = pool.filter(q => !seen.has(q.id));
  const draw = (list, k) => (ctx ? V.take(shuffle(list), k, ctx, strict ? 2 : 4) : sampleN(list, k));
  let picked;
  if (unseen.length >= n) picked = draw(unseen, n);
  else { const rest = pool.filter(q => seen.has(q.id)); for (const q of pool) seen.delete(q.id); const first = draw(unseen, unseen.length); picked = shuffle(first.concat(draw(rest, Math.min(n - first.length, rest.length)))); }
  picked.forEach(q => seen.add(q.id));
  return picked;
}
function pickByLevel(pool, n, seen, ctx) {
  const parts = {};
  for (const q of pool) (parts[q.diff] = parts[q.diff] || []).push(q);
  const present = Object.keys(MIX).filter(d => parts[d]);
  const total = present.reduce((a, d) => a + MIX[d], 0);
  const want = {}; for (const d of Object.keys(parts)) want[d] = total ? (MIX[d] || 0) / total : 1;
  const counts = apportion(want, Math.min(n, pool.length));
  let short = 0;
  for (const k of Object.keys(counts)) if (counts[k] > parts[k].length) { short += counts[k] - parts[k].length; counts[k] = parts[k].length; }
  while (short > 0) { const room = Object.keys(counts).filter(k => counts[k] < parts[k].length).sort((a, b) => want[b] - want[a]); if (!room.length) break; counts[room[0]]++; short--; }
  if (!ctx) return shuffle(Object.keys(counts).flatMap(d => counts[d] ? pickRandom(parts[d], counts[d], seen) : []));
  // As script.js pickByLevel since the Math quality fixes: variety first, then the other difficulties, then relax.
  const got = Object.keys(counts).flatMap(d => counts[d] ? pickRandom(parts[d], counts[d], seen, ctx, true) : []);
  const want2 = Math.min(n, pool.length);
  if (got.length < want2) {
    const have = new Set(got.map(q => q.id));
    got.push(...pickRandom(pool.filter(q => !have.has(q.id)), want2 - got.length, seen, ctx, true));
    if (got.length < want2) { const h2 = new Set(got.map(q => q.id)); got.push(...pickRandom(pool.filter(q => !h2.has(q.id)), want2 - got.length, seen, ctx)); }
  }
  return shuffle(got);
}
function practiceSet(pool, n, seen) {
  const ctx = USE_V ? V.newSet(n, pool) : null;
  const spr = pool.filter(q => q.spr), mcPool = pool.filter(q => !q.spr);
  let out;
  if (spr.length && mcPool.length && pool.every(q => q.section === "math")) {
    const mcN = Math.min(mcPool.length, n - Math.round(n * 0.25));
    out = shuffle(pickByLevel(mcPool, mcN, seen, ctx).concat(pickByLevel(spr, n - mcN, seen, ctx)));
  } else out = pickByLevel(pool, n, seen, ctx);
  if (ctx) V.remember(out);
  return out;
}
function packPick(pool, n, seen) {
  const units = shuffle(pool).sort((a, b) => (seen.has(a.id) ? 1 : 0) - (seen.has(b.id) ? 1 : 0));
  const out = USE_V ? V.take(units, n, V.newSet(n, pool)) : units.slice(0, n);
  if (USE_V) V.remember(out);
  out.forEach(q => seen.add(q.id)); return out;
}
const KEYS = {
  choiceSet: q => q.options ? choiceKey(q.options) : null,
  stem: q => norm(q.q),
  family: q => q.topic + "|" + q.hint,
  frameFamily: q => q.topic + "|" + q.hint + "|" + frame(q.q) + "|" + frame(q.passage),
};
for (const k of Object.keys(KEYS)) { const f = KEYS[k], c = new WeakMap(); KEYS[k] = q => { if (!c.has(q)) c.set(q, f(q)); return c.get(q); }; }
function simulateSets(pool, n, trials, picker) {
  const acc = {};
  for (const name of Object.keys(KEYS)) acc[name] = { meanPairs: 0, meanMax: 0, pAnyRepeat: 0, pMaxGe3: 0 };
  for (let t = 0; t < trials; t++) {
    if (USE_V) localStorage._clear();
    const set = (picker || practiceSet)(pool, n, new Set());
    for (const [name, f] of Object.entries(KEYS)) {
      const m = new Map();
      for (const q of set) { const k = f(q); if (k === null) continue; m.set(k, (m.get(k) || 0) + 1); }
      let pairs = 0, max = 0; for (const v of m.values()) { pairs += v * (v - 1) / 2; if (v > max) max = v; }
      acc[name].meanPairs += pairs; acc[name].meanMax += max; acc[name].pAnyRepeat += pairs > 0 ? 1 : 0; acc[name].pMaxGe3 += max >= 3 ? 1 : 0;
    }
  }
  for (const k of Object.keys(acc)) for (const j of Object.keys(acc[k])) acc[k][j] = +(acc[k][j] / trials).toFixed(3);
  return acc;
}
function simulateWeek(pool, lengths, days, trials, picker) {
  const r = { questions: 0, distinctChoiceSets: 0, maxSameChoiceSet: 0, maxSameStem: 0, maxSameFamily: 0, maxSameFrameFamily: 0,
    repeatChoiceSetShare: 0, repeatStemShare: 0, repeatFrameFamilyShare: 0, exactRepeatShare: 0 };
  const topCs = new Map();
  for (let t = 0; t < trials; t++) {
    if (USE_V) localStorage._clear();
    const seen = new Set(), all = [];
    for (let d = 0; d < days; d++) for (const L of lengths) all.push(...(picker || practiceSet)(pool, L, seen));
    const cs = new Map(), st = new Map(), fa = new Map(), ff = new Map(), ids = new Set();
    let repCs = 0, repSt = 0, repFf = 0, repId = 0, mc = 0;
    for (const q of all) {
      if (ids.has(q.id)) repId++; ids.add(q.id);
      const c = KEYS.choiceSet(q); if (c !== null) { mc++; if (cs.has(c)) repCs++; cs.set(c, (cs.get(c) || 0) + 1); }
      const s = KEYS.stem(q); if (st.has(s)) repSt++; st.set(s, (st.get(s) || 0) + 1);
      const f = KEYS.family(q); fa.set(f, (fa.get(f) || 0) + 1);
      const g = KEYS.frameFamily(q); if (ff.has(g)) repFf++; ff.set(g, (ff.get(g) || 0) + 1);
    }
    r.questions += all.length; r.distinctChoiceSets += cs.size;
    r.maxSameChoiceSet += cs.size ? Math.max(...cs.values()) : 0; r.maxSameStem += Math.max(...st.values());
    r.maxSameFamily += Math.max(...fa.values()); r.maxSameFrameFamily += Math.max(...ff.values());
    r.repeatChoiceSetShare += mc ? repCs / mc : 0; r.repeatStemShare += repSt / all.length; r.repeatFrameFamilyShare += repFf / all.length; r.exactRepeatShare += repId / all.length;
    for (const [k, v] of cs) if (v >= 2) topCs.set(k, (topCs.get(k) || 0) + v);
  }
  const o = {};
  for (const k of Object.keys(r)) o[k] = +(r[k] / trials).toFixed(k.endsWith("Share") ? 3 : 1);
  o.topRepeatedChoiceSets = top(topCs, 6).map(([k, v]) => [+(v / trials).toFixed(2), k.slice(0, 100)]);
  return o;
}

function main() {
  const out = { seed: SEED, banks: {}, packs: {}, sim: {}, week: {}, packSim: {} };
  const sat = { reading: loadSat("reading"), writing: loadSat("writing"), math: loadSat("math") };
  for (const s of Object.keys(sat)) out.banks["sat-" + s] = analyse("sat-" + s, sat[s]);
  const { packs, chunks } = loadPacks();
  for (const [id, list] of Object.entries(chunks)) out.banks[id] = analyse(id, list);
  for (const [p, ids] of Object.entries(packs)) out.packs[p] = { chunks: ids, items: ids.reduce((a, c) => a + chunks[c].length, 0), analysis: analyse(p, ids.flatMap(c => chunks[c])) };
  const T = +(process.env.TRIALS || 3000), W = +(process.env.WTRIALS || 200);
  const rw = sat.reading.concat(sat.writing);
  const scen = { "rw auto 10": [rw, 10], "rw auto 20": [rw, 20], "writing auto 10": [sat.writing, 10], "writing auto 20": [sat.writing, 20],
    "reading auto 10": [sat.reading, 10], "math auto 10": [sat.math, 10], "math auto 20": [sat.math, 20] };
  for (const t of ["grammar", "punctuation", "word-choice", "style", "structure", "transitions", "synthesis"]) scen["topic writing:" + t + " 10"] = [sat.writing.filter(q => q.topic === t), 10];
  for (const t of ["tone", "inference", "detail", "evidence-data", "cross-text"]) scen["topic reading:" + t + " 10"] = [sat.reading.filter(q => q.topic === t), 10];
  for (const t of ["arithmetic", "parabola-graphs", "functions", "two-way-tables", "systems", "statistics"]) scen["topic math:" + t + " 10"] = [sat.math.filter(q => q.topic === t), 10];
  for (const [name, [pool, n]] of Object.entries(scen)) out.sim[name] = simulateSets(pool, n, T);
  out.week = {
    "rw: 20/day x7": simulateWeek(rw, [20], 7, W),
    "writing: 20/day x7": simulateWeek(sat.writing, [20], 7, W),
    "math: 20/day x7": simulateWeek(sat.math, [20], 7, W),
    "topic grammar: 10/day x7": simulateWeek(sat.writing.filter(q => q.topic === "grammar"), [10], 7, W),
    "topic punctuation: 20+10/day x7": simulateWeek(sat.writing.filter(q => q.topic === "punctuation"), [20, 10], 7, W),
    "topic word-choice: 10/day x7": simulateWeek(sat.writing.filter(q => q.topic === "word-choice"), [10], 7, W),
    "topic tone: 10/day x7": simulateWeek(sat.reading.filter(q => q.topic === "tone"), [10], 7, W),
  };
  for (const [p, ids] of Object.entries(packs)) {
    const all = ids.flatMap(c => chunks[c]);
    out.packSim[p + " set of 10, all chapters"] = simulateSets(all, 10, T, packPick);
    out.packSim[p + " week 10/day, all chapters"] = simulateWeek(all, [10], 7, W, packPick);
    const big = ids.map(c => [c, chunks[c].length]).sort((a, b) => b[1] - a[1])[0][0];
    out.packSim[p + " week 10/day, chapter " + big + " (" + chunks[big].length + ")"] = simulateWeek(chunks[big], [10], 7, W, packPick);
  }
  const json = JSON.stringify(out, null, 1);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], json); else process.stdout.write(json);
}
main();
