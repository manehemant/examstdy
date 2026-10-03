/*
 * Test model: how a full practice test is put together (the blueprint) and how
 * answers become a score estimate (item response theory). Shared by the page
 * (script.js), the build (build-bank.js reports the item parameters it implies)
 * and the tests, so all three agree.
 *
 * Everything in CONFIG below is an APPROXIMATION of the College Board's Digital
 * SAT Suite from public descriptions of it. The real item parameters, routing
 * cut-offs and score conversions are not public, so nothing here is official
 * and the page never presents it as official.
 *
 * Model: three-parameter logistic (3PL)
 *   P(correct | θ) = c + (1 − c) / (1 + exp(−1.7 · a · (θ − b)))
 *   θ  the student's ability on this app's question bank (mean 0, SD 1 assumed)
 *   b  difficulty: the θ at which the student is halfway between c and certain
 *   a  discrimination: how sharply the question separates weaker from stronger students
 *   c  guessing floor: the chance of a right answer with no idea (4 choices)
 *
 * Estimate: EAP (expected a posteriori) with a standard normal prior, over all
 * scored answers of a section (both modules), on a fixed grid of θ values.
 * The standard error is the posterior standard deviation.
 */
(function (root) {
  "use strict";

  const CONFIG = {
    // ── Test blueprint (every test: SAT, PSAT/NMSQT & PSAT 10, PSAT 8/9) ──
    // Reading and Writing: 2 modules × 27 questions, 32 minutes each.
    // Math: 2 modules × 22 questions, 35 minutes each.
    // Each module includes PRETEST unscored questions (2 here, 4 per section in
    // all, as publicly described), so 25 + 25 R&W and 20 + 20 Math are scored.
    module: { rw: { count: 27, minutes: 32 }, math: { count: 22, minutes: 35 } },
    pretestPerModule: 2,
    // Operational (scored) questions per content domain, [Module 1, Module 2].
    // Reading and Writing, the same on every test: 14 / 13 / 13 / 10 of 50
    // (≈ 28% / 26% / 26% / 20%; published ranges 13–15 / 12–14 / 11–15 / 8–12).
    rwDomains: { craft: [7, 7], info: [7, 6], conventions: [6, 7], expression: [5, 5] },
    // Math by test, of 40 scored questions:
    //   SAT                    14 / 14 / 6 / 6   (≈ 35% / 35% / 15% / 15%)
    //   PSAT/NMSQT & PSAT 10   14 / 13 / 8 / 5   (≈ 35% / 32.5% / 20% / 12.5%)
    //   PSAT 8/9               17 /  8 / 10 / 5  (≈ 42.5% / 20% / 25% / 12.5%)
    // (Algebra / Advanced Math / Problem-Solving and Data Analysis / Geometry and Trigonometry)
    mathDomains: {
      sat:    { algebra: [7, 7], advanced: [7, 7], psda: [3, 3], geometry: [3, 3] },
      psat:   { algebra: [7, 7], advanced: [7, 6], psda: [4, 4], geometry: [2, 3] },
      psat89: { algebra: [9, 8], advanced: [4, 4], psda: [5, 5], geometry: [2, 3] },
    },
    // Typed answers (student-produced responses) per Math module, pretest
    // included: 6 + 5 = 11 of 44, about a quarter, as on the test.
    sprPerModule: [6, 5],
    // Difficulty mix of each kind of module (shares of easy / medium / hard).
    // Module 1 is a broad mix; Module 2 is easier or harder by routing. The
    // harder Module 2 has no easy questions, so it is genuinely hard.
    tierMix: {
      standard: { easy: 1 / 3, medium: 1 / 3, hard: 1 / 3 },
      harder:   { easy: 0, medium: 0.3, hard: 0.7 },
      easier:   { easy: 0.5, medium: 0.4, hard: 0.1 },
    },

    // ── Item parameters (derived from each question; see itemParams) ──
    // b: from the question's difficulty label, then nudged by design signals.
    bByDifficulty: { easy: -1.0, medium: 0.0, hard: 1.0 },
    // Design signals, each small; their sum is kept within ±bSignalCap:
    //   typed answer: no choices to check against and nothing to guess from;
    //   reading length: every 50 words of passage beyond 80 adds 0.1 (≤ 0.2);
    //   math stem length: every 10 words beyond 25 adds 0.05 (≤ 0.15), for
    //     multi-step word problems;
    //   a spread of ±bJitter from the question's ID, standing in for the
    //     item-to-item variation that real pretesting would measure.
    bTyped: 0.3,
    bSignalCap: 0.4,
    bJitter: 0.15,
    // a: by question type. Rule-based questions (conventions, most math)
    // separate students most sharply; interpretive reading less so.
    aByTopic: {
      // Reading and Writing: Craft and Structure
      "vocabulary": 1.0, "word-choice": 1.0, "purpose": 0.85, "tone": 0.85, "cross-text": 0.85,
      // Information and Ideas
      "main-idea": 0.95, "detail": 0.95, "inference": 0.85, "evidence-text": 0.95, "evidence-data": 1.0,
      // Standard English Conventions
      "grammar": 1.15, "punctuation": 1.15, "structure": 1.1,
      // Expression of Ideas
      "transitions": 1.0, "synthesis": 1.0, "style": 1.0,
    },
    aMathChoice: 1.1,
    aMathTyped: 1.3,
    aDefault: 1.0,
    // c: 4-choice questions sit a little under 1/4 because some wrong choices
    // are attractive; typed answers can't be guessed.
    cChoice: 0.22,
    cTyped: 0,

    // ── Estimation ──
    grid: { min: -4, max: 4, step: 0.05 },
    // Routing: Module 2 is the harder one when the Module 1 estimate of θ is at
    // least the section's cut. Calibrated by simulating students (responses
    // drawn from the model on modules built like the app's) so that, of those
    // who answer 60–65% of a mixed Module 1 right, about half go each way: the
    // median estimate of that group is about −0.08 in Reading and Writing and
    // 0.15 in Math. (R&W questions have a guessing floor throughout and
    // somewhat flatter curves, so the same share right means a lower θ.)
    routeCut: { rw: -0.1, math: 0.15 },

    // ── Scale ──
    // θ maps linearly onto each test's section scale, centred on its middle:
    //   score = min + (max − min) · clamp(0.5 + θ / (2 · thetaSpan), 0, 1)
    // rounded to 10. θ = 0 (an average performance on this bank) is the middle
    // of the scale (SAT 500, PSAT/NMSQT 460, PSAT 8/9 420); θ = ±thetaSpan are
    // the ends. thetaSpan is set so that every question right on the harder
    // route reaches the top while every question right on the easier route
    // can't: the easier questions carry little information about high θ, so
    // the estimate stops rising (see tests/phase2c-test.js for the table).
    // Simulated on this bank: every question right on the harder route gives
    // θ ≥ 2.45 (the top); the best the easier route allows (Module 1 just under
    // the cut, then all of Module 2 right) gives θ ≈ 0.6–0.85, about two thirds
    // of the way up the scale (SAT ≈ 590–610).
    thetaSpan: 2.2,

    // ── Practice sets ──
    // A short set says little about ability far above (or below) the questions
    // in it: a question answered right tells us most about θ near its b, and by
    // θ = b + 1 its information has fallen to about half its peak (3PL, a 1.1,
    // c 0.22). So the estimate shown after practice is kept within practiceReach
    // of the hardest question answered right (and of the easiest one missed);
    // the likely range still shows how far it could go. 10/10 on easy questions
    // then reads "at least this, possibly much more" instead of a confident top
    // score. Full tests (mixed, 90 questions) are never capped.
    practiceReach: 1.0,
  };

  // Section scales (min, max) of each test.
  const SCALES = {
    psat89: { min: 120, max: 720 },
    psat: { min: 160, max: 760 },
    sat: { min: 200, max: 800 },
  };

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

  // Item parameters of a question as the page holds it ({ _id, _topic,
  // _difficulty, _spr, _section, passage, question }). Deterministic: the same
  // question always gets the same parameters, here and in the build.
  function itemParams(q) {
    const C = CONFIG;
    const typed = !!(q && q._spr);
    const section = q && q._section;
    const topic = q && q._topic;
    const diff = q && C.bByDifficulty[q._difficulty] !== undefined ? q._difficulty : "medium";
    let signal = 0;
    if (typed) signal += C.bTyped;
    if (q && q.passage && section !== "math") signal += clamp((words(q.passage) - 80) / 50 * 0.1, -0.1, 0.2);
    if (section === "math") signal += clamp((words(q.question) - 25) / 10 * 0.05, 0, 0.15);
    signal = clamp(signal, -C.bSignalCap, C.bSignalCap);
    const jitter = (hash01((q && q._id) || (q && q.question) || "") * 2 - 1) * C.bJitter;
    const b = round2(C.bByDifficulty[diff] + signal + jitter);
    const a = section === "math" ? (typed ? C.aMathTyped : C.aMathChoice) : (C.aByTopic[topic] || C.aDefault);
    const c = typed ? C.cTyped : C.cChoice;
    return { a, b, c };
  }

  function prob(theta, it) {
    return it.c + (1 - it.c) / (1 + Math.exp(-1.7 * it.a * (theta - it.b)));
  }

  const GRID = (() => {
    const g = [];
    for (let t = CONFIG.grid.min; t <= CONFIG.grid.max + 1e-9; t += CONFIG.grid.step) g.push(Math.round(t * 1000) / 1000);
    return g;
  })();

  // EAP estimate from responses [{ a, b, c, u }] (u: 1 right, 0 wrong or
  // omitted). No responses: the prior (θ 0, SE 1).
  function eap(responses) {
    const logPost = GRID.map(t => -t * t / 2);
    for (const r of responses || []) {
      if (!r) continue;
      for (let k = 0; k < GRID.length; k++) {
        const p = Math.min(1 - 1e-9, Math.max(1e-9, prob(GRID[k], r)));
        logPost[k] += r.u ? Math.log(p) : Math.log(1 - p);
      }
    }
    const top = Math.max(...logPost);
    let w = 0, m = 0, m2 = 0;
    for (let k = 0; k < GRID.length; k++) {
      const p = Math.exp(logPost[k] - top);
      w += p; m += p * GRID[k]; m2 += p * GRID[k] * GRID[k];
    }
    const theta = m / w;
    return { theta, se: Math.sqrt(Math.max(0, m2 / w - theta * theta)) };
  }

  // Position of θ on a section scale, 0 (bottom) to 1 (top).
  function scaleFraction(theta) {
    return clamp(0.5 + theta / (2 * CONFIG.thetaSpan), 0, 1);
  }
  // A position (0–1) on a test's scale, rounded to 10 like real section scores.
  function toScale(f, scale) {
    return Math.round((scale.min + clamp(f, 0, 1) * (scale.max - scale.min)) / 10) * 10;
  }

  // Everything the page shows for one section: θ, SE, the score and a ±1 SE
  // range on the scale (fractions f / lo / hi are kept so a stored result can
  // be shown on any test's scale).
  function estimate(responses, scale) {
    const { theta, se } = eap(responses);
    const f = scaleFraction(theta), lo = scaleFraction(theta - se), hi = scaleFraction(theta + se);
    const out = { theta: round3(theta), se: round3(se), f: round4(f), lo: round4(lo), hi: round4(hi), n: (responses || []).length };
    if (scale) { out.score = toScale(f, scale); out.low = toScale(lo, scale); out.high = toScale(hi, scale); }
    return out;
  }
  function round3(x) { return Math.round(x * 1000) / 1000; }

  // The practice-set estimate: estimate() with θ kept within practiceReach of
  // the questions that gave the evidence (see CONFIG.practiceReach). capped
  // says which way it was held back ("high": only easier questions were right).
  function practiceEstimate(responses, scale) {
    const base = estimate(responses);
    const right = (responses || []).filter(r => r.u), wrong = (responses || []).filter(r => !r.u);
    const hiCap = right.length ? Math.max(...right.map(r => r.b)) + CONFIG.practiceReach : null;
    const loCap = wrong.length ? Math.min(...wrong.map(r => r.b)) - CONFIG.practiceReach : null;
    let theta = base.theta, capped = null;
    if (hiCap !== null && theta > hiCap) { theta = hiCap; capped = "high"; }
    if (loCap !== null && theta < loCap) { theta = loCap; capped = "low"; }
    const f = scaleFraction(theta);
    const lo = Math.min(f, scaleFraction(base.theta - base.se)), hi = Math.max(f, scaleFraction(base.theta + base.se));
    const out = { theta: round3(theta), rawTheta: base.theta, se: base.se, f: round4(f), lo: round4(lo), hi: round4(hi), n: base.n, capped };
    if (scale) { out.score = toScale(f, scale); out.low = toScale(lo, scale); out.high = toScale(hi, scale); }
    return out;
  }
  function round4(x) { return Math.round(x * 10000) / 10000; }

  // Module 2 route ("harder" / "easier") from the Module 1 estimate of a section ("rw" / "math").
  function routeCut(section) { return CONFIG.routeCut[section === "math" ? "math" : "rw"]; }
  function route(theta, section) { return theta >= routeCut(section) ? "harder" : "easier"; }

  // Operational questions per domain in a module (n = 1 or 2) of a test.
  function domainCounts(section, testKey, n) {
    const table = section === "math" ? (CONFIG.mathDomains[testKey] || CONFIG.mathDomains.psat89) : CONFIG.rwDomains;
    const out = {};
    for (const [k, v] of Object.entries(table)) out[k] = v[n - 1];
    return out;
  }

  const IRT = { CONFIG, SCALES, itemParams, prob, eap, scaleFraction, toScale, estimate, practiceEstimate, route, routeCut, domainCounts, hash01, GRID };
  root.IRT = IRT;
  if (typeof module !== "undefined" && module.exports) module.exports = IRT;
})(typeof self !== "undefined" ? self : globalThis);
