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
const CUE = require("./cue-lib.js");
const crypto = require("crypto");
// Families in the 2026-11-21 release (generator names; typed-<name> supplements follow their base).
// Every other family is withheld: its stream is untouched, but none of its items enter the bank.
// Re-release a family by adding its name here (tests/math-new-release-check.js pins the result).
const RELEASED_FAMILIES = [
  // Tier 1 (final audit 2026-11-21)
  "abs-context", "circle-eq", "complete-square", "disc-param", "equiv-rational", "fn-notation", "ineq-compare", "ineq-context",
  "ineq-system", "lin-count", "lin-meet", "lin-model", "lin-table", "lin-vs-exp", "nonlin-system", "pct-reverse", "pct-hard",
  "prob-context", "quad-model", "unit-rates", "rates-hard", "ratio-context", "special-right", "sys-context", "trig-ratios", "poly-zeros",
  // Tier 2 shipped after the r5 solve and the release fixes
  "exp-model", "lines-xy", "moe", "radians", "study-design", "transform", "volume", "box-dot", "similar-fig", "cond-prob",
];
// Item-level release overrides from the Tier-1 final audit (fault IDs at 797de4b), applied by ID.
const OVR = require("./release-overrides.json");
const OVR_RELABEL = new Set(OVR.relabelMedium), OVR_AN8 = new Set(OVR.rewordAn8), OVR_TOTAL = new Set(OVR.rewordTotal), OVR_ABS = new Set(OVR.retagAbs);
// The bank's ID (build-bank.js questionId) for the item as generated, so overrides match the audited IDs.
function bankId(q) {
  let key = q._spr
    ? ["math", q._topic || "", q.passage || "", q.question, "spr", q.answers.join("\u0002"), q.tolerance || ""].join("\u0001")
    : ["math", q._topic || "", q.passage || "", q.question, q.options.join("\u0002"), q.correct].join("\u0001");
  if (q.fig !== undefined) key += "\u0001fig\u0001" + JSON.stringify(q.fig);
  return "m" + crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
}
// Convergence (medoid) cue: the key shares the most parts (numbers, signs, letters) with the other choices.
function medoidKey(q) {
  // Expression choices only (the audited pattern); sentence choices share words by nature.
  if (q._spr || q.options.some(o => /[A-Za-z]{3,}/.test(o))) return false;
  const parts = (o) => String(o).replace(/\s+/g, "").match(/−?\d+(?:\.\d+)?|[a-zA-Zπ√]+|[<>≤≥=+−/()²³^|]/g) || [];
  const P = q.options.map(parts);
  const share = (a, b) => { const m = new Map(); for (const t of a) m.set(t, (m.get(t) || 0) + 1); let n = 0; for (const t of b) if (m.get(t) > 0) { n++; m.set(t, m.get(t) - 1); } return n; };
  const score = P.map((a, i) => P.reduce((s, b, j) => s + (i === j ? 0 : share(a, b)), 0));
  const top = Math.max(...score);
  return score[q.correct] === top && score.filter(x => x === top).length === 1;
}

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
    // Answer-cue post-pass (2026-11-20 round 4), per template and difficulty:
    //  - numeric choices: the key's rank among the four (smallest = 0) may not exceed about a third of
    //    the template's items, so no rank can be picked without solving;
    //  - text choices: the key may be the unique longest choice in at most about a third;
    //  - typed answers that are small whole numbers (0 to 4): one value at most 45%.
    // Then the key is put in the least-used stored position for its family (choices are not shuffled
    // at display), and no stem is used twice across the new families.
    const rankCount = new Map(), longCount = new Map(), sprCount = new Map(), posCount = new Map();
    const stems = new Set(), twins = new Set();
    const held = [], relabelled = [], medoidCount = new Map();
    const STRICT_COPY = new Set(["exp-model", "lines-xy", "moe", "radians", "study-design", "transform", "volume", "box-dot", "similar-fig", "cond-prob"]);
    const dataSig = (q) => {
      const nums = (t) => (String(t).match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, ""));
      const figNums = q.fig ? nums(JSON.stringify(q.fig.alt || q.fig.rows || q.fig.pts || q.fig.curves || "")) : [];
      return nums(q.question).concat(["|"], figNums).sort().join(",");
    };
    const over = (counts, i, frac) => { const tot = counts.reduce((x, y) => x + y, 0); return tot >= 3 && counts[i] + 1 > frac * (tot + 1) + 1; };
    const out = [];
    const report = [];
    const seenSeeds = new Set();
    for (const f of fams) {
      if (seenSeeds.has(f.seed)) throw new Error("math-new: seed " + f.seed + " used twice");
      seenSeeds.add(f.seed);
      // Release switch (2026-11-21): a family not in RELEASED_FAMILIES is withheld; none of its
      // items enter the bank until the switch is flipped back. Its stream is untouched, so the same
      // items come back when it is re-enabled.
      if (!RELEASED_FAMILIES.includes(f.name.replace(/^typed-/, ""))) { report.push({ name: f.name, domain: f.domain, targets: {}, withheld: true, heldTargets: f.targets, got: {} }); continue; }
      H.useStream(f.seed);
      const seen = new Set();
      const got = {};
      const rejN = {}; const rej = (why) => { rejN[why] = (rejN[why] || 0) + 1; };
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
          if (!q) { rej("null"); continue; }
          if (q._difficulty !== d) throw new Error("math-new " + f.name + ": asked for " + d + ", got " + q._difficulty);
          // "1 hours" -> "1 hour" (slot-filled counts).
          const SING = { hours: "hour", minutes: "minute", seconds: "second", days: "day", weeks: "week", months: "month", years: "year", units: "unit", miles: "mile", gigabytes: "gigabyte", meters: "meter", feet: "foot", inches: "inch", centimeters: "centimeter", kilometers: "kilometer", liters: "liter", grams: "gram", kilograms: "kilogram", pounds: "pound", pages: "page", guests: "guest", posters: "poster" };
          const one = (t) => String(t).replace(new RegExp("(^|[^\\d.,$])1 (" + Object.keys(SING).join("|") + ")\\b", "g"), (m0, pre, u) => pre + "1 " + SING[u]);
          q.question = one(q.question); q.explanation = one(q.explanation); if (q.options) q.options = q.options.map(one);
          const ctx = q._ctx || "";
          delete q._ctx;
          if (ctx && (ctxCount.get(ctx) || 0) >= ctxCap) { rej("ctx"); continue; }
          const key = q.question + "\u0001" + (q._spr ? q.answers.join("|") : q.options.slice().sort().join("|")) + "\u0001" + JSON.stringify(q.fig || null);
          if (seen.has(key)) continue;
          const tk = REP.familyKey({ topic: q._topic, hint: q._hint || "", question: q.question }) + "\u0001" + d;
          if ((tmplCount.get(tk) || 0) >= capFor(q._topic, d)) { rej("tmpl"); continue; }
          const stemKey = q.question + "\u0001" + JSON.stringify(q.fig || null);
          if (stems.has(stemKey)) { rej("stem"); continue; }
          // Near-twins (round 5): no two items of a family may share the same data (the multiset of
          // numbers in the stem and figure) and the same answer: a reworded stem or renamed groups over
          // the same data set or the same drawn figure count as twins.
          const twinKey = f.name.replace(/^typed-/, "") + "\u0001" + dataSig(q) + "\u0001" + String(q._spr ? q.answers[0] : q.options[q.correct]).replace(/[−-]/g, "");
          if (twins.has(twinKey)) { rej("twin"); continue; }
          // Release families (2026-11-21): no numeric key, typed or multiple choice, may equal a number in the stem.
          if (STRICT_COPY.has(f.name.replace(/^typed-/, ""))) {
            const stemNums0 = new Set((q.question.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, "")));
            const kt0 = String(q._spr ? q.answers[0] : q.options[q.correct]).replace(/[$,%°]/g, "").replace(/[−-]/g, "").trim();
            if (/^\d+(\.\d+)?$/.test(kt0) && stemNums0.has(kt0)) { rej("stem-number"); continue; }
          }
          // Round 6: a numeric key that copies a number from the stem (when no wrong choice does) rewards copying.
          if (!q._spr) {
            const stemNums = new Set((q.question.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, "")));
            const asNum = (o) => { const t = String(o).replace(/[$,%°]/g, "").replace(/−/g, "-").trim(); return /^-?\d+(\.\d+)?$/.test(t) ? t.replace("-", "") : null; };
            const kn = asNum(q.options[q.correct]);
            if (kn && stemNums.has(kn) && !q.options.some((o, i) => i !== q.correct && stemNums.has(asNum(o)))) { rej("stem-number"); continue; }
          }
          let cue = null;
          // Caps also apply per item kind (the stem's last sentence with numbers masked), so a kind
          // whose key always holds one rank is caught even inside a mixed template (round 5).
          const kk = "kind\u0001" + CUE.kindOf(q._hint || "", q.question) + "\u0001" + d;
          if (!q._spr) {
            const vals = q.options.map(U.numOf);
            if (vals.every(v => v !== null)) {
              const rank = vals.slice().sort((x, y) => x - y).indexOf(vals[q.correct]);
              const rc = rankCount.get(tk) || [0, 0, 0, 0], fk = f.name + "|" + d, frc = rankCount.get(fk) || [0, 0, 0, 0], krc = rankCount.get(kk) || [0, 0, 0, 0];
              if (over(rc, rank, 0.4) || over(frc, rank, 0.31) || over(krc, rank, 0.4)) { rej(over(krc, rank, 0.4) ? "rank-kind" : "rank"); continue; }
              cue = () => { rc[rank]++; rankCount.set(tk, rc); frc[rank]++; rankCount.set(fk, frc); krc[rank]++; rankCount.set(kk, krc); };
            } else {
              const L = q.options.map(o => o.length), kl = L[q.correct];
              const longest = L.filter(x => x >= kl).length === 1 ? 1 : 0;
              const shortest = L.filter(x => x <= kl).length === 1 ? 1 : 0;
              const lc = longCount.get(tk) || [0, 0], flk = f.name + "|" + d, flc = longCount.get(flk) || [0, 0], klc = longCount.get(kk) || [0, 0];
              const ksc = longCount.get("short" + kk) || [0, 0];
              if (longest && (over([lc[0], lc[1] - lc[0]], 0, 0.34) || over([flc[0], flc[1] - flc[0]], 0, 0.3) || over([klc[0], klc[1] - klc[0]], 0, 0.34))) continue;
              if (shortest && over([ksc[0], ksc[1] - ksc[0]], 0, 0.4)) continue;
              cue = () => { lc[0] += longest; lc[1]++; longCount.set(tk, lc); flc[0] += longest; flc[1]++; longCount.set(flk, flc); klc[0] += longest; klc[1]++; longCount.set(kk, klc); ksc[0] += shortest; ksc[1]++; longCount.set("short" + kk, ksc); };
            }
          } else if (/^[0-4]$/.test(q.answers[0])) {
            const v = +q.answers[0], sc = sprCount.get(tk) || [0, 0, 0, 0, 0], fsk = f.name + "|" + d, fsc = sprCount.get(fsk) || [0, 0, 0, 0, 0];
            if (over(sc, v, 0.45) || over(fsc, v, 0.4)) continue;
            cue = () => { sc[v]++; sprCount.set(tk, sc); fsc[v]++; sprCount.set(fsk, fsc); };
          }
          if (cue) cue();
          stems.add(stemKey);
          twins.add(twinKey);
          if (!q._spr) {
            // Least-used stored position for this family (ties broken by the stream).
            const pc = posCount.get(f.name) || [0, 0, 0, 0];
            const minN = Math.min(...pc), slots = H.shuf([0, 1, 2, 3]).filter(i => pc[i] === minN);
            const target = slots[0];
            if (target !== q.correct) {
              const swap = (arr) => { const t0 = arr[target]; arr[target] = arr[q.correct]; arr[q.correct] = t0; };
              swap(q.options); if (q._why) swap(q._why);
              q.correct = target;
            }
            pc[target]++; posCount.set(f.name, pc);
          }
          seen.add(key);
          tmplCount.set(tk, (tmplCount.get(tk) || 0) + 1);
          if (ctx) ctxCount.set(ctx, (ctxCount.get(ctx) || 0) + 1);
          q._repl = "math-new " + f.name;
          got[d].n++;
          if (q._spr) got[d].typed++;
          // Release pass (2026-11-21). The item has been accepted (every counter above is updated), so a
          // withheld item doesn't pull a replacement out of the stream and the other IDs stay the same.
          const oid = bankId(q);
          if (OVR.withhold[oid]) { held.push([oid, OVR.withhold[oid]]); continue; }
          // Convergence cue cap per kind (about 40%, like the rank cap); over the cap the item is withheld.
          { const mk = "medoid\u0001" + kk, mc0 = medoidCount.get(mk) || [0, 0], isM = medoidKey(q) ? 1 : 0;
            if (isM && mc0[1] >= 3 && mc0[0] + 1 > 0.4 * (mc0[1] + 1) + 1) { held.push([oid, "convergence cue cap"]); continue; }
            mc0[0] += isM; mc0[1]++; medoidCount.set(mk, mc0); }
          if (OVR_RELABEL.has(oid) && q._difficulty === "hard") { q._difficulty = "medium"; relabelled.push(oid); }
          if (OVR_AN8.has(oid)) q.question = q.question.replace(/\ba 8-/g, "an 8-");
          if (OVR_TOTAL.has(oid) || f.name === "sys-context") q.question = q.question.replace(/(sold|bought|ordered|planted|rented out) ([\d,]+) (.+?) and (.+?) for a total of /, "$1 a total of $2 $3 and $4 for ");
          if (OVR_ABS.has(oid)) q._topic = "algebra";
          out.push(q);
        }
      }
      report.push({ name: f.name, domain: f.domain, targets: f.targets, got });
      if (process.env.MN_DEBUG) console.error("math-new rejections", f.name, JSON.stringify(rejN));
    }
    return { questions: out, report, held, relabelled };
  }

  return { FAMILIES, build, TEMPLATE_CAP, RELEASED_FAMILIES };
};
