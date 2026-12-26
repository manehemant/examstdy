#!/usr/bin/env node
/*
 * Platform E1.5: the IRT facade (irt.js on core/scoring.js + packs/sat/scoring.js)
 * gives exactly the numbers of the irt.js it replaced (git 04e7ca4, before the
 * split), run side by side:
 *   - CONFIG, SCALES, GRID and the API's key list;
 *   - itemParams of every question in data/v4 and of synthetic questions over
 *     every topic, difficulty (and missing/unknown ones), section, typed or
 *     choice, passage and stem length, and null/empty questions;
 *   - eap, estimate and practiceEstimate (each scale and none) over thousands of
 *     random response vectors on real and random item parameters;
 *   - route and routeCut over a θ grid and odd section names; scaleFraction,
 *     toScale, domainCounts, hash01; and the same after changing CONFIG
 *     (practiceReach, thetaSpan, routeCut) the way tests do.
 * Equality is exact (Object.is on every number, same keys in the same order).
 *
 *   node tests/scoring-identity-test.js           Node only
 *   node tests/scoring-identity-test.js browser   also the page's IRT (BASE_URL, default :5500)
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "04e7ca4";

let passCount = 0, failCount = 0;
function check(cond, name, detail) {
  if (cond) { passCount++; console.log("  PASS " + name); }
  else { failCount++; console.log("  FAIL " + name + (detail !== undefined ? "  " + JSON.stringify(detail).slice(0, 600) : "")); }
  return cond;
}

// Two changes on purpose, given to the old file too: the route cuts were re-simulated for the difficulty floor (owner,
// 2026-11-20; packs/sat/scoring.js routeCut): the old file gets the same cuts,
// so everything else is still compared with it exactly.
const OLD_SRC = execFileSync("git", ["show", OLD_REF + ":irt.js"], { cwd: ROOT, encoding: "utf8" })
  .replace("routeCut: { rw: -0.1, math: 0.15 },", "routeCut: { rw: -0.13, math: 0.13 },")
  // PSAT 8/9 left the site on purpose (owner, 2026-11-29): no PSAT 8/9 math blueprint, and a
  // test without one takes PSAT/NMSQT & PSAT 10's (its scale stays, for past results).
  .replace("      psat89: { algebra: [9, 8], advanced: [4, 4], psda: [5, 5], geometry: [2, 3] },\n", "")
  .replace("CONFIG.mathDomains[testKey] || CONFIG.mathDomains.psat89", "CONFIG.mathDomains[testKey] || CONFIG.mathDomains.psat");
// The old file's IIFE binds its root to `self`: hand it a private object.
function loadOld() { const r = {}; new Function("self", "module", OLD_SRC)(r, undefined); return r.IRT; }
const OLD = loadOld();
const NEW = require(path.join(ROOT, "irt.js"));

// Exact structural equality; returns the first difference's path or null.
function diff(a, b, at) {
  at = at || "$";
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) {
    if (typeof a === "function" && typeof b === "function") return null;
    return Object.is(a, b) ? null : at + ": " + String(a) + " vs " + String(b);
  }
  if (Array.isArray(a) !== Array.isArray(b)) return at + ": array vs object";
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.join("|") !== kb.join("|")) return at + ": keys " + ka.join(",") + " vs " + kb.join(",");
  for (const k of ka) { const d = diff(a[k], b[k], at + "." + k); if (d) return d; }
  return null;
}
// Runs fn on both; a throw counts as a result ("throws <name>").
function both(fn) {
  const run = (I) => { try { return fn(I); } catch (e) { return "throws " + e.name; } };
  return diff(run(OLD), run(NEW));
}
function sweep(name, cases, fn) {
  let first = null, n = 0;
  for (const c of cases) { n++; const d = both(I => fn(I, c)); if (d && !first) first = { case: c, d }; }
  check(!first, name + " (" + n + " cases)", first);
}

let seed = 20261113;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (a) => a[Math.floor(rnd() * a.length)];

// ── Static parts ──
console.log("Static");
check(Object.keys(OLD).join(",") === Object.keys(NEW).join(","), "IRT has the same keys in the same order", Object.keys(NEW));
check(!diff(OLD.CONFIG, NEW.CONFIG), "CONFIG identical", diff(OLD.CONFIG, NEW.CONFIG));
check(!diff(OLD.SCALES, NEW.SCALES), "SCALES identical", diff(OLD.SCALES, NEW.SCALES));
check(!diff(OLD.GRID, NEW.GRID), "GRID identical (" + NEW.GRID.length + " points)", diff(OLD.GRID, NEW.GRID));

// ── Item parameters ──
console.log("Item parameters");
const bank = [];
for (const section of ["reading", "writing", "math"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", section + ".json"), "utf8"));
  const S = raw.strings;
  for (const r of raw.questions) {
    // The fields script.js's expandSection gives a question.
    const q = { question: S[r.q], explanation: S[r.e], _topic: r.t || null, _section: section, _id: r.id };
    if (Array.isArray(r.a)) { q._spr = true; q.answers = r.a; } else { q.options = r.o.map(i => S[i]); q.correct = r.c; }
    if (r.p !== undefined) q.passage = raw.passages[r.p];
    if (r.d) q._difficulty = r.d;
    bank.push(q);
  }
}
sweep("itemParams: every question in data/v4", bank, (I, q) => I.itemParams(q));

const PACK = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "sat", "pack.json"), "utf8"));
const topics = [].concat(...PACK.syllabus.subjects.map(s => s.topics), [null, undefined, "unknown-topic"]);
const text = (n) => Array.from({ length: n }, (_, i) => "word" + i).join(" ");
const synth = [null, undefined, {}, { _id: "" }, { question: "" }];
for (const topic of topics) for (const d of ["easy", "medium", "hard", undefined, "bogus", "medium-hard"])
  for (const section of ["reading", "writing", "math", undefined, "rw"]) for (const spr of [false, true]) {
    const passage = pick([undefined, "", text(30), text(80), text(130), text(180), text(400)]);
    synth.push({ _id: "x" + synth.length, _topic: topic, _difficulty: d, _section: section, _spr: spr, passage, question: text(Math.floor(rnd() * 90)), options: spr ? undefined : ["a", "b", "c", "d"] });
    synth.push({ _topic: topic, _difficulty: d, _section: section, _spr: spr ? 1 : 0, question: "no id " + synth.length });
  }
sweep("itemParams: synthetic questions (every topic, difficulty, section, typed or not, lengths)", synth, (I, q) => I.itemParams(q));

// ── Estimates on random response vectors ──
console.log("Estimates");
const bankParams = bank.filter((_, i) => i % 7 === 0).map(q => NEW.itemParams(q));
const randItem = () => (rnd() < 0.7 ? { ...pick(bankParams) }
  : { a: 0.3 + rnd() * 2, b: -3.5 + rnd() * 7, c: pick([0, 0, 0.22, rnd() * 0.3]) });
const vectors = [[], null, undefined];
for (let i = 0; i < 4000; i++) {
  const n = pick([1, 2, 3, 5, 10, 20, 25, 27, 44, 50, 54, 98]);
  const lean = rnd();
  vectors.push(Array.from({ length: n }, () => ({ ...randItem(), u: rnd() < lean ? 1 : 0 })));
}
// all right / all wrong on easy and hard banks (the capped practice cases)
for (const u of [0, 1]) for (const d of [-1, 0, 1]) vectors.push(Array.from({ length: 10 }, () => ({ a: 1.1, b: d + (rnd() - 0.5) * 0.3, c: 0.22, u })));
const scales = [undefined].concat(Object.values(NEW.SCALES));
sweep("eap", vectors, (I, v) => I.eap(v));
sweep("estimate (no scale and each test's scale)", vectors, (I, v) => scales.map(s => I.estimate(v, s)));
sweep("practiceEstimate (no scale and each test's scale)", vectors, (I, v) => scales.map(s => I.practiceEstimate(v, s)));
sweep("eap / estimate with null entries (skipped by eap)", vectors.slice(3, 400).map(v => v.concat([null])), (I, v) => [I.eap(v), I.estimate(v, NEW.SCALES.sat)]);
sweep("practiceEstimate with a null entry (both throw)", [[null], [{ a: 1, b: 0, c: 0.2, u: 1 }, null]], (I, v) => I.practiceEstimate(v));
sweep("prob", Array.from({ length: 2000 }, () => [(rnd() - 0.5) * 10, randItem()]), (I, [t, it]) => I.prob(t, it));

// ── Routing, scale, counts, hash ──
console.log("Routing, scale, domain counts, hash");
const thetas = [-Infinity, -5, -0.1300001, -0.13, -0.1299999, -0.1, 0, 0.1299999, 0.13, 0.1300001, 0.15, 5, Infinity, NaN, undefined, null, "0.2"];
for (let i = 0; i < 400; i++) thetas.push(Math.round((-4 + rnd() * 8) * 1000) / 1000);
const sections = ["rw", "math", "reading", "writing", undefined, null, "", "MATH", "toString", "__proto__", "hasOwnProperty"];
const routeCases = [];
for (const t of thetas) for (const s of sections) routeCases.push([t, s]);
sweep("route", routeCases, (I, [t, s]) => I.route(t, s));
sweep("routeCut", sections, (I, s) => I.routeCut(s));
sweep("scaleFraction and toScale on every scale", thetas, (I, t) => [I.scaleFraction(t)].concat(Object.values(NEW.SCALES).map(s => I.toScale(I.scaleFraction(t), s))));
sweep("toScale on raw fractions", [-1, -0.0001, 0, 0.123456, 0.5, 0.99999, 1, 2, NaN].map(f => f), (I, f) => Object.values(NEW.SCALES).map(s => I.toScale(f, s)));
const dcCases = [];
for (const s of ["rw", "math", "reading", undefined]) for (const t of ["sat", "psat", "psat89", undefined, "nope"]) for (const n of [1, 2]) dcCases.push([s, t, n]);
sweep("domainCounts", dcCases, (I, [s, t, n]) => I.domainCounts(s, t, n));
sweep("hash01", bank.slice(0, 3000).map(q => q._id).concat(["", "a", "é😀", 12345, null]), (I, s) => I.hash01(s));

// ── After changing CONFIG (tests set practiceReach, for instance) ──
console.log("CONFIG changes are read at call time");
const sample = vectors.slice(3, 600);
const mutations = [
  ["practiceReach 0.5", (C) => { C.practiceReach = 0.5; }],
  ["thetaSpan 3", (C) => { C.thetaSpan = 3; }],
  ["routeCut.rw 0.4", (C) => { C.routeCut.rw = 0.4; }],
  ["routeCut replaced", (C) => { C.routeCut = { rw: 1, math: -1 }; }],
  ["bJitter 0 and cChoice 0.2", (C) => { C.bJitter = 0; C.cChoice = 0.2; }],
  ["aByTopic.grammar 2, aMathTyped 0.7", (C) => { C.aByTopic.grammar = 2; C.aMathTyped = 0.7; }],
];
for (const [label, mutate] of mutations) {
  const savedOld = JSON.parse(JSON.stringify(OLD.CONFIG)), savedNew = JSON.parse(JSON.stringify(NEW.CONFIG));
  mutate(OLD.CONFIG); mutate(NEW.CONFIG);
  sweep("after " + label + ": practiceEstimate, estimate, route, itemParams", sample, (I, v) =>
    [I.practiceEstimate(v, NEW.SCALES.sat), I.estimate(v, NEW.SCALES.psat89), I.route(0.3, "rw"), I.route(-0.5, "math"),
      I.itemParams(bank[v.length * 37 % bank.length]), I.itemParams(bank[(v.length * 911 + 5) % bank.length])]);
  for (const k of Object.keys(savedOld)) OLD.CONFIG[k] = savedOld[k];
  for (const k of Object.keys(savedNew)) NEW.CONFIG[k] = savedNew[k];
}
check(!diff(loadOld().CONFIG, NEW.CONFIG), "CONFIG restored after the changes");

(async () => {
  if (process.argv[2] === "browser") {
    console.log("Page");
    const L = require("./lib");
    const { browser } = await L.launch();
    try {
      const page = await browser.newPage();
      const log = L.instrument(page);
      await page.goto(L.BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
      await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); });
      await page.goto(L.BASE, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof loadSections === "function", { timeout: 20000 });
      await page.evaluate(() => loadSections(["reading", "writing", "math"]));
      const r = await page.evaluate((src) => {
        const box = {}; new Function("self", "module", src)(box, undefined);
        const O = box.IRT;
        const qs = [].concat(...["reading", "writing", "math"].map(s => sectionData[s].questions));
        let bad = 0, firstBad = null;
        for (const q of qs) {
          const a = O.itemParams(q), b = IRT.itemParams(q);
          if (!Object.is(a.a, b.a) || !Object.is(a.b, b.b) || !Object.is(a.c, b.c)) { bad++; if (!firstBad) firstBad = q._id; }
        }
        const resp = qs.filter((_, i) => i % 500 === 0).map((q, i) => ({ ...IRT.itemParams(q), u: i % 3 ? 1 : 0 }));
        const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
        return { n: qs.length, bad, firstBad, scoring: typeof SCORING === "object" && !!SCORING.pack("sat"),
          est: same(O.estimate(resp, O.SCALES.sat), IRT.estimate(resp, IRT.SCALES.sat)) && same(O.practiceEstimate(resp.slice(0, 10), O.SCALES.psat89), IRT.practiceEstimate(resp.slice(0, 10), IRT.SCALES.psat89)),
          route: same([O.route(0, "rw"), O.route(0, "math"), O.routeCut("rw")], [IRT.route(0, "rw"), IRT.route(0, "math"), IRT.routeCut("rw")]) };
      }, OLD_SRC);
      check(r.scoring, "page: SCORING global with the sat pack registered");
      check(r.n > 40000 && r.bad === 0, "page: itemParams of every loaded question (" + r.n + ") equal the old irt.js's", r);
      check(r.est && r.route, "page: estimate, practiceEstimate and route equal the old irt.js's", r);
      const order = log.requests.map(u => u.replace(L.BASE, "").replace(/\?.*$/, "")).filter(u => /^(core\/scoring|packs\/sat\/scoring|irt)\.js$/.test(u));
      check(order.join(" ") === "core/scoring.js packs/sat/scoring.js irt.js", "page: loads core/scoring.js, packs/sat/scoring.js, then irt.js", order);
      check(log.errors.length === 0, "page: no errors", log.errors);
    } finally {
      await browser.close();
    }
  }
  console.log(`\n${passCount} passed, ${failCount} failed`);
  process.exit(failCount ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
