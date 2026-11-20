/*
 * SAT Math new families (2026-11-20 quality audit, "Brief for xp-content-author").
 * Template author: xp-content-author, 2026-11-20. All templates are original:
 * written from the skill statements in the brief, not from any College Board,
 * Khan Academy or other test-maker item.
 *
 * build-bank.js calls build() after every other stream (so no earlier question
 * moves or changes ID) and appends the result to the math replacements.
 *
 * Each family is { name, seed, topic(s), domain, targets: { easy, medium, hard },
 * typedShare, gen(d, wantTyped) }. One seeded stream per family (its own seed,
 * so adding or changing a family never moves another). Inside a stream:
 *  - exact copies are skipped (stem + choices or answers + figure);
 *  - a template (tools/repetition-lib.js familyKey: topic | hint | stem frame)
 *    takes at most TEMPLATE_CAP items per difficulty;
 *  - one context takes at most CONTEXT_SHARE of a family's items per difficulty;
 *  - typed answers fill typedShare of each family × difficulty where the
 *    family's answer is a number.
 */
"use strict";
const REP = require("../tools/repetition-lib.js");

// 30, below the build guard's 40, so that no stem frame repeats more than 30
// times in a difficulty (the guard's 15%-of-a-cell rule holds for every cell of
// at least 200 items; the brief keeps every cell at 300 or more).
const TEMPLATE_CAP = 30;
const CONTEXT_SHARE = 0.15;
const DIFFS = ["easy", "medium", "hard"];

module.exports = function (H) {
  const U = require("./util.js")(H);
  const EARLY = [].concat(
    require("./algebra.js")(U).fams,
    require("./algebra2.js")(U).fams,
    require("./algebra3.js")(U).fams,
    require("./advanced.js")(U).fams,
    require("./advanced2.js")(U).fams,
    require("./psda.js")(U).fams,
    require("./geometry.js")(U).fams,
  );
  // Batch 3 (medium and hard only) reuses earlier families for typed-answer supplements.
  const FAMILIES = EARLY.concat(require("./batch3.js")(U, EARLY).fams);

  function build(opts) {
    opts = opts || {};
    const only = opts.only ? new Set(opts.only) : null;
    const fams = FAMILIES.filter(f => !only || only.has(f.name));
    // New items planned per topic × difficulty (a family may spread over topics: f.topics).
    const planned = new Map();
    for (const f of fams) for (const d of DIFFS) {
      const n = (f.targets[d] || 0);
      if (!n) continue;
      const tops = f.topics || [f.topic];
      for (const t of tops) planned.set(t + "|" + d, (planned.get(t + "|" + d) || 0) + n / tops.length);
    }
    // A template may also take at most 14% of its topic × difficulty cell (the build
    // guard's limit is 15%), counting the items already in the cell (opts.cells,
    // after copies are removed) and the new items planned for it.
    const cells = opts.cells || new Map();
    const capFor = (topic, d) => Math.min(TEMPLATE_CAP, Math.max(4, Math.floor(0.14 * ((cells.get(topic + "|" + d) || 0) + (planned.get(topic + "|" + d) || 0)))));
    const tmplCount = new Map();
    const out = [];
    const report = [];
    const seenSeeds = new Set();
    for (const f of fams) {
      if (seenSeeds.has(f.seed)) throw new Error("math-new: seed " + f.seed + " used twice");
      seenSeeds.add(f.seed);
      H.useStream(f.seed);
      const seen = new Set();
      const got = {};
      for (const d of DIFFS) {
        const target = f.targets[d] || 0;
        got[d] = { n: 0, typed: 0 };
        if (!target) continue;
        const typedTarget = Math.round(target * (f.typedShare || 0));
        const ctxCap = Math.max(4, Math.ceil(target * CONTEXT_SHARE));
        const ctxCount = new Map();
        let attempts = 0;
        while (got[d].n < target && attempts < target * 400) {
          attempts++;
          // Typed answers spread through the stream: ask for one while the typed share is behind.
          const wantTyped = got[d].typed < typedTarget && got[d].typed <= (f.typedShare || 0) * got[d].n;
          let q;
          try { q = f.gen(d, wantTyped); } catch (e) { if (/^makeQ:/.test(e.message)) continue; throw new Error("math-new " + f.name + " failed: " + e.stack); }
          if (!q) continue;
          if (q._difficulty !== d) throw new Error("math-new " + f.name + ": asked for " + d + ", got " + q._difficulty);
          // "1 hours" -> "1 hour" (slot-filled counts).
          const SING = { hours: "hour", minutes: "minute", seconds: "second", days: "day", weeks: "week", months: "month", years: "year", units: "unit", miles: "mile", gigabytes: "gigabyte", meters: "meter", feet: "foot", inches: "inch", centimeters: "centimeter", kilometers: "kilometer", liters: "liter", grams: "gram", kilograms: "kilogram", pounds: "pound", pages: "page", guests: "guest", posters: "poster" };
          const one = (t) => String(t).replace(new RegExp("(^|[^\\d.,$])1 (" + Object.keys(SING).join("|") + ")\\b", "g"), (m0, pre, u) => pre + "1 " + SING[u]);
          q.question = one(q.question); q.explanation = one(q.explanation); if (q.options) q.options = q.options.map(one);
          const ctx = q._ctx || "";
          delete q._ctx;
          if (ctx && (ctxCount.get(ctx) || 0) >= ctxCap) continue;
          const key = q.question + "\u0001" + (q._spr ? q.answers.join("|") : q.options.slice().sort().join("|")) + "\u0001" + JSON.stringify(q.fig || null);
          if (seen.has(key)) continue;
          const tk = REP.familyKey({ topic: q._topic, hint: q._hint || "", question: q.question }) + "\u0001" + d;
          if ((tmplCount.get(tk) || 0) >= capFor(q._topic, d)) continue;
          seen.add(key);
          tmplCount.set(tk, (tmplCount.get(tk) || 0) + 1);
          if (ctx) ctxCount.set(ctx, (ctxCount.get(ctx) || 0) + 1);
          q._repl = "math-new " + f.name;
          out.push(q);
          got[d].n++;
          if (q._spr) got[d].typed++;
        }
      }
      report.push({ name: f.name, domain: f.domain, targets: f.targets, got });
    }
    return { questions: out, report };
  }

  return { FAMILIES, build, TEMPLATE_CAP };
};
