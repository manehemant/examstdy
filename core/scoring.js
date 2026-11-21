/*
 * Scoring engine (platform plan, section 2): how answers become a score
 * estimate with item response theory, for any exam pack. The exam's numbers
 * (blueprint, priors, cut-offs, scales) live in its pack's scoring file
 * (packs/<id>/scoring.js), which registers them here; irt.js builds the
 * page's long-standing IRT global from the SAT pack.
 *
 * Model: three-parameter logistic (3PL)
 *   P(correct | θ) = c + (1 − c) / (1 + exp(−1.7 · a · (θ − b)))
 *   θ  the student's ability on the pack's question bank (mean 0, SD 1 assumed)
 *   b  difficulty: the θ at which the student is halfway between c and certain
 *   a  discrimination: how sharply the question separates weaker from stronger students
 *   c  guessing floor: the chance of a right answer with no idea
 *
 * Estimate: EAP (expected a posteriori) with a standard normal prior, on a
 * fixed grid of θ values. The standard error is the posterior standard deviation.
 *
 *   SCORING.register(id, pack) / pack(id)   a pack's scoring settings (packs/<id>/scoring.js)
 *   SCORING.prob(θ, item)                   3PL probability of a right answer
 *   SCORING.itemParams(q, priors)           { a, b, c } of a question (calibrated when present)
 *   SCORING.guessFloor(qtype, k, rule)      c of a question type (see below)
 *   SCORING.model(settings)                 eap / estimate / practiceEstimate / scaleFraction
 *                                           on a grid, reading settings at call time
 *   SCORING.route(θ, section, adaptivity)   Module 2 route from a pack's paper.adaptivity
 *   SCORING.expectedMarks(θ, items, scheme) raw-marks scoring: expected marks via the
 *                                           test characteristic curve (core/runner.js: a
 *                                           series' chart value on its paper sections)
 *   SCORING.marks(result, scheme)           one answer's marks under a pack.json marking
 *                                           scheme (+4/−1, numeric, partial marks; E2.3)
 *   SCORING.maxMarks(scheme)                the most one question can earn
 * itemParams uses each question type's own guessFloor (core/qtypes.js) when
 * QTYPES is loaded: the same value for SAT's choice and typed questions.
 *
 * Classic script, no build step: sets the SCORING global (and module.exports
 * under Node). Load it before any packs/<id>/scoring.js.
 */
(function (root) {
  "use strict";

  const packs = {};
  function register(id, pack) { packs[id] = pack; return pack; }
  function pack(id) { return packs[id] || null; }

  // FNV-1a hash of a string to [0, 1).
  function hash01(str) {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  }
  function words(s) { return (String(s || "").match(/[A-Za-z0-9']+/g) || []).length; }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function round2(x) { return Math.round(x * 100) / 100; }
  function round3(x) { return Math.round(x * 1000) / 1000; }
  function round4(x) { return Math.round(x * 10000) / 10000; }
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

  function prob(theta, it) {
    return it.c + (1 - it.c) / (1 + Math.exp(-1.7 * it.a * (theta - it.b)));
  }

  // ── Item parameters ──
  // Guessing floor of a question type. rule (a pack's cByQtype entry):
  //   a number   used as it is (SAT: 0.22 for its 4-choice questions);
  //   "auto"     k-option choice: 1/k lowered by autoAdjust (some wrong
  //              choices attract), so 4 choices give 0.22 and 5 give 0.176;
  //   absent     "auto" for choice questions, 0 for typed (numeric) answers,
  //              which can't be guessed.
  const AUTO_ADJUST = 0.88;
  function guessFloor(qtype, k, rule, autoAdjust) {
    if (typeof rule === "number") return rule;
    if (rule === undefined && qtype === "numeric") return 0;
    const n = k > 1 ? k : 4;
    return (autoAdjust === undefined ? AUTO_ADJUST : autoAdjust) / n;
  }

  // The question type the engine scores by: the question's own qtype when it
  // names one; else, when the qtype registry is loaded (core/qtypes.js), the
  // type QTYPES.of gives it (typed answers, SAT's student-produced responses,
  // are "numeric"); else "numeric" for typed answers and single-answer
  // multiple choice for the rest. Read at call time: QTYPES loads after this.
  function qtypeOf(q) {
    if (q && q.qtype) return q.qtype;
    if (root.QTYPES && root.QTYPES.of) return root.QTYPES.of(q).name;
    return q && q._spr ? "numeric" : "mcq-single";
  }

  // Calibrated parameters carried by a question (platform plan, item model:
  // difficulty.irt with source "calibrated"), or null.
  function calibrated(q) {
    const irt = q && ((q.difficulty && q.difficulty.irt) || q.irt);
    if (!irt || irt.source !== "calibrated") return null;
    if (![irt.a, irt.b, irt.c].every(v => typeof v === "number" && isFinite(v))) return null;
    return { a: irt.a, b: irt.b, c: irt.c };
  }

  // Item parameters of a question from a pack's priors. Deterministic: the same
  // question always gets the same parameters. priors (read at call time):
  //   qtypeOf(q)                   optional; else qtypeOf above
  //   bByDifficulty { label: b }   b from the difficulty label ("medium" when unknown)
  //   bSignal(q, qtype)            optional design-signal nudge to b
  //   bJitter                      spread of ±bJitter from the question's ID
  //   a(q, qtype)                  optional; else aByTopic[topic], aByQtype[qtype], aDefault, 1
  //   cByQtype { qtype: rule }     see guessFloor; cAutoAdjust optional
  function itemParams(q, priors) {
    const cal = calibrated(q);
    if (cal) return cal;
    const P = priors;
    const qtype = P.qtypeOf ? P.qtypeOf(q) : qtypeOf(q);
    const diff = q && P.bByDifficulty[q._difficulty] !== undefined ? q._difficulty : "medium";
    const signal = P.bSignal ? P.bSignal(q, qtype) : 0;
    const jitter = (hash01((q && q._id) || (q && q.question) || "") * 2 - 1) * (P.bJitter || 0);
    const b = round2(P.bByDifficulty[diff] + signal + jitter);
    let a;
    if (P.a) a = P.a(q, qtype);
    else a = (P.aByTopic && P.aByTopic[q && q._topic]) || (P.aByQtype && P.aByQtype[qtype]) || P.aDefault || 1;
    const k = q && Array.isArray(q.options) ? q.options.length : 4;
    const rule = P.cByQtype ? P.cByQtype[qtype] : undefined;
    // The question type's own guessing floor (core/qtypes.js guessFloor, E2.3):
    // select-two, multi-blank and mcq-multi aren't 1/k. For SAT's mcq-single
    // and numeric it is exactly guessFloor(qtype, k, rule) below.
    const T = root.QTYPES && root.QTYPES.of ? root.QTYPES.of(q) : null;
    const c = T && T.name === qtype && typeof T.guessFloor === "function" ? T.guessFloor(q, rule, P.cAutoAdjust) : guessFloor(qtype, k, rule, P.cAutoAdjust);
    return { a, b, c };
  }

  // ── Estimation ──
  function makeGrid(spec) {
    const g = [];
    for (let t = spec.min; t <= spec.max + 1e-9; t += spec.step) g.push(Math.round(t * 1000) / 1000);
    return g;
  }

  // EAP estimate on a grid from responses [{ a, b, c, u }] (u: 1 right, 0
  // wrong or omitted). No responses: the prior (θ 0, SE 1).
  function eapOn(grid, responses) {
    const logPost = grid.map(t => -t * t / 2);
    for (const r of responses || []) {
      if (!r) continue;
      for (let k = 0; k < grid.length; k++) {
        const p = Math.min(1 - 1e-9, Math.max(1e-9, prob(grid[k], r)));
        logPost[k] += r.u ? Math.log(p) : Math.log(1 - p);
      }
    }
    const top = Math.max(...logPost);
    let w = 0, m = 0, m2 = 0;
    for (let k = 0; k < grid.length; k++) {
      const p = Math.exp(logPost[k] - top);
      w += p; m += p * grid[k]; m2 += p * grid[k] * grid[k];
    }
    const theta = m / w;
    return { theta, se: Math.sqrt(Math.max(0, m2 / w - theta * theta)) };
  }

  // A position (0–1) on a scale { min, max }, rounded to 10 like SAT section scores.
  function toScale(f, scale) {
    return Math.round((scale.min + clamp(f, 0, 1) * (scale.max - scale.min)) / 10) * 10;
  }

  // An estimator over settings { grid: { min, max, step }, thetaSpan,
  // practiceReach }. The grid is built once; thetaSpan and practiceReach are
  // read on every call, so a pack (or a test) can change them.
  function model(settings) {
    const GRID = makeGrid(settings.grid);

    function eap(responses) { return eapOn(GRID, responses); }

    // Position of θ on a scale, 0 (bottom) to 1 (top): linear, centred on the
    // middle, ±thetaSpan at the ends.
    function scaleFraction(theta) {
      return clamp(0.5 + theta / (2 * settings.thetaSpan), 0, 1);
    }

    // θ, SE, the score and a ±1 SE range on the scale (fractions f / lo / hi
    // are kept so a stored result can be shown on any scale of the pack).
    function estimate(responses, scale) {
      const { theta, se } = eap(responses);
      const f = scaleFraction(theta), lo = scaleFraction(theta - se), hi = scaleFraction(theta + se);
      const out = { theta: round3(theta), se: round3(se), f: round4(f), lo: round4(lo), hi: round4(hi), n: (responses || []).length };
      if (scale) { out.score = toScale(f, scale); out.low = toScale(lo, scale); out.high = toScale(hi, scale); }
      return out;
    }

    // The practice-set estimate: estimate() with θ kept within practiceReach of
    // the questions that gave the evidence. capped says which way it was held
    // back ("high": only easier questions were right).
    function practiceEstimate(responses, scale) {
      const base = estimate(responses);
      const right = (responses || []).filter(r => r.u), wrong = (responses || []).filter(r => !r.u);
      const hiCap = right.length ? Math.max(...right.map(r => r.b)) + settings.practiceReach : null;
      const loCap = wrong.length ? Math.min(...wrong.map(r => r.b)) - settings.practiceReach : null;
      let theta = base.theta, capped = null;
      if (hiCap !== null && theta > hiCap) { theta = hiCap; capped = "high"; }
      if (loCap !== null && theta < loCap) { theta = loCap; capped = "low"; }
      const f = scaleFraction(theta);
      const lo = Math.min(f, scaleFraction(base.theta - base.se)), hi = Math.max(f, scaleFraction(base.theta + base.se));
      const out = { theta: round3(theta), rawTheta: base.theta, se: base.se, f: round4(f), lo: round4(lo), hi: round4(hi), n: base.n, capped };
      if (scale) { out.score = toScale(f, scale); out.low = toScale(lo, scale); out.high = toScale(hi, scale); }
      return out;
    }

    return { GRID, eap, scaleFraction, toScale, estimate, practiceEstimate };
  }

  // ── Routing (a pack's paper.adaptivity) ──
  //   { kind: "none" }                                   fixed paper: no route
  //   { kind: "module", cut: { section: θ }, fallback }  Module 2 is "harder" when the
  //                                                      Module 1 θ reaches the section's
  //                                                      cut (other sections use fallback's)
  // ("section" adaptivity, for a later pack, routes the same way per section.)
  function routeCut(section, adaptivity) {
    const A = adaptivity || {};
    if (!A.cut) return null;
    return own(A.cut, section) ? A.cut[section] : A.cut[A.fallback];
  }
  function route(theta, section, adaptivity) {
    const A = adaptivity || {};
    if (!A.kind || A.kind === "none") return null;
    return theta >= routeCut(section, A) ? "harder" : "easier";
  }

  // ── Raw-marks scoring (platform plan, section 2; for marks-based packs) ──
  // Expected marks at θ under a marking scheme, by the test characteristic
  // curve: Σ over items of P(right)·correct + P(wrong)·wrong for attempted
  // items, blank for the rest. items [{ a, b, c, marking? }]; scheme
  // { correct, wrong, blank } (per-item marking overrides it). policy:
  //   "all"              every item is attempted (default)
  //   { minP: x }        an item is attempted only when P(right) ≥ x (a careful
  //                      student skips questions where a wrong answer costs more
  //                      than a guess is worth)
  // Returns { marks, attempted, max, min } (max/min: every item right / wrong).
  function expectedMarks(theta, items, scheme, policy) {
    let marks = 0, attempted = 0, max = 0, min = 0;
    for (const it of items || []) {
      const s = it.marking || scheme;
      const right = s.correct, wrong = s.wrong || 0, blank = s.blank || 0;
      max += right; min += Math.min(wrong, blank);
      const p = prob(theta, it);
      const go = !policy || policy === "all" || (typeof policy.minP === "number" && p >= policy.minP);
      if (go) { marks += p * right + (1 - p) * wrong; attempted++; }
      else marks += blank;
    }
    return { marks, attempted, max, min };
  }
  // The θ whose expected marks first reach a target (bisection on the curve,
  // which rises with θ when every item gives more for right than for wrong).
  function thetaForMarks(target, items, scheme, policy, range) {
    let lo = (range && range.min) !== undefined ? range.min : -4, hi = (range && range.max) !== undefined ? range.max : 4;
    if (expectedMarks(lo, items, scheme, policy).marks >= target) return lo;
    if (expectedMarks(hi, items, scheme, policy).marks < target) return hi;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (expectedMarks(mid, items, scheme, policy).marks >= target) hi = mid; else lo = mid;
    }
    return hi;
  }

  // ── Marks for one answer under a pack's marking scheme (E2.3) ──
  // result: core/qtypes.js result() { correct, partial, chosen } (partial
  // { right, wrong, missed, of } for multi-select and blanks), or null when the
  // question was left blank. scheme: pack.json marking entry:
  //   { correct, wrong, blank }                 fixed marks (+4/−1; numeric
  //                                             with no negative: wrong 0, or
  //                                             otherwise 0)
  //   { full, partial, otherwise | anyWrong, blank }   multi-correct (JEE
  //                                             Advanced): full for the exact
  //                                             set; partial rules apply only
  //                                             when every chosen option is
  //                                             right: [chosen, marks] pairs or
  //                                             { chosen, minCorrect, marks }
  //                                             (minCorrect: the question has
  //                                             at least that many right options)
  // Returns { marks, kind: "correct" | "partial" | "wrong" | "blank" }.
  function marks(result, scheme) {
    const s = scheme || {};
    const num = (v, d) => (typeof v === "number" && isFinite(v) ? v : d);
    const chosen = result && result.chosen;
    const blank = !result || chosen === null || chosen === undefined || chosen === "" || (Array.isArray(chosen) && chosen.length === 0);
    if (blank) return { marks: num(s.blank, 0), kind: "blank" };
    // Graded options (a past paper's decision-making question, core/pyq.js schemeFor): each option its own marks.
    if (Array.isArray(s.optionMarks) && Number.isInteger(chosen) && chosen >= 0 && chosen < s.optionMarks.length) {
      const m = num(s.optionMarks[chosen], 0);
      // Every top-marks option counts as right (a key that accepts two options, e.g. UPSC's "C or D").
      return { marks: m, kind: result.correct || m >= Math.max(...s.optionMarks) ? "correct" : m > 0 ? "partial" : "wrong" };
    }
    const wrongMarks = num(s.wrong, num(s.otherwise, num(s.anyWrong, 0)));
    if (typeof s.full === "number") {
      if (result.correct) return { marks: s.full, kind: "correct" };
      const p = result.partial;
      if (p && Array.isArray(s.partial) && p.wrong === 0 && p.right > 0) {
        for (const r of s.partial) {
          const rule = Array.isArray(r) ? { chosen: r[0], marks: r[1] } : r;
          if (rule.chosen === p.right && (rule.minCorrect === undefined || p.of >= rule.minCorrect)) return { marks: rule.marks, kind: "partial" };
        }
      }
      return { marks: wrongMarks, kind: "wrong" };
    }
    return result.correct ? { marks: num(s.correct, 1), kind: "correct" } : { marks: wrongMarks, kind: "wrong" };
  }
  // The most one question can earn under a scheme.
  function maxMarks(scheme) {
    const s = scheme || {};
    return typeof s.full === "number" ? s.full : typeof s.correct === "number" ? s.correct : 1;
  }

  const SCORING = {
    register, pack,
    marks, maxMarks,
    hash01, words, clamp, round2, round3, round4,
    prob, guessFloor, qtypeOf, calibrated, itemParams,
    makeGrid, eapOn, toScale, model,
    routeCut, route,
    expectedMarks, thetaForMarks,
  };
  root.SCORING = SCORING;
  if (typeof module !== "undefined" && module.exports) module.exports = SCORING;
})(typeof self !== "undefined" ? self : globalThis);
