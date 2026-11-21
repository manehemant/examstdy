/*
 * SAT scoring configuration (PSAT 8/9, PSAT/NMSQT & PSAT 10, SAT): the numbers
 * core/scoring.js scores the SAT pack with. CONFIG and SCALES are irt.js's, moved
 * here verbatim (platform E1.5); irt.js keeps the IRT global the page and the
 * tests use, built from this file and the engine.
 *
 * Everything in CONFIG below is an APPROXIMATION of the College Board's Digital
 * SAT Suite from public descriptions of it. The real item parameters, routing
 * cut-offs and score conversions are not public, so nothing here is official
 * and the page never presents it as official.
 *
 * Registers as SCORING.pack("sat"): { CONFIG, SCALES, priors, paper, settings,
 * domainCounts }. Load after core/scoring.js (under Node it requires it).
 */
(function (root) {
  "use strict";

  const S = root.SCORING || (typeof require === "function" ? require("../../core/scoring.js") : null);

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
    // Re-simulated for the difficulty floor (owner, 2026-11-20: no easy
    // questions, so Module 1 is 2/3 medium and 1/3 hard): routing is kept the
    // same by ability. With the old cuts the θ at which half of students go to
    // the harder Module 2 moved from −0.11 to −0.085 (R&W) and from 0.161 to
    // 0.175 (Math); −0.13 and 0.13 put it back (−0.115, 0.16; 2,500 simulated
    // students per θ step). A student at the cut now gets about 50–54% of
    // Module 1 right instead of 60–65%, because the questions are harder; a
    // cut set to keep 60–65% right would sit near θ 0.25 (R&W) and 0.52
    // (Math) and send fewer students of the same ability to the harder module.
    // The scale ends hold: all right on the harder route still reaches the top,
    // and the best the other route allows is SAT ≈ 570–610 (560–600 before).
    routeCut: { rw: -0.13, math: 0.13 },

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

  // Item-parameter priors for SCORING.itemParams (read from CONFIG on every
  // call). b: the difficulty label, then the design signals, their sum kept
  // within ±bSignalCap:
  //   typed answer: no choices to check against and nothing to guess from;
  //   reading length: every 50 words of passage beyond 80 adds 0.1 (≤ 0.2);
  //   math stem length: every 10 words beyond 25 adds 0.05 (≤ 0.15);
  // then ±bJitter from the question's ID. a: by section and type for Math, by
  // topic for Reading and Writing. c: cChoice for choices, cTyped for typed.
  const priors = {
    qtypeOf: (q) => (q && q._spr ? "numeric" : "mcq-single"),
    get bByDifficulty() { return CONFIG.bByDifficulty; },
    get bJitter() { return CONFIG.bJitter; },
    bSignal(q) {
      const C = CONFIG;
      const typed = !!(q && q._spr);
      const section = q && q._section;
      let signal = 0;
      if (typed) signal += C.bTyped;
      if (q && q.passage && section !== "math") signal += S.clamp((S.words(q.passage) - 80) / 50 * 0.1, -0.1, 0.2);
      if (section === "math") signal += S.clamp((S.words(q.question) - 25) / 10 * 0.05, 0, 0.15);
      return S.clamp(signal, -C.bSignalCap, C.bSignalCap);
    },
    a(q) {
      const C = CONFIG;
      const typed = !!(q && q._spr);
      return (q && q._section) === "math" ? (typed ? C.aMathTyped : C.aMathChoice) : (C.aByTopic[q && q._topic] || C.aDefault);
    },
    get cByQtype() { return { "mcq-single": CONFIG.cChoice, numeric: CONFIG.cTyped }; },
  };

  // The paper's adaptivity (platform plan, pack.json paper.adaptivity): Module 2
  // of each section is routed by the Module 1 estimate of θ against the
  // section's cut (CONFIG.routeCut); any section other than Math uses the
  // Reading and Writing cut.
  const paper = {
    adaptivity: { kind: "module", get cut() { return CONFIG.routeCut; }, fallback: "rw" },
  };

  // Estimation settings for SCORING.model (read from CONFIG on every call).
  const settings = {
    get grid() { return CONFIG.grid; },
    get thetaSpan() { return CONFIG.thetaSpan; },
    get practiceReach() { return CONFIG.practiceReach; },
  };

  // Operational questions per domain in a module (n = 1 or 2) of a test.
  function domainCounts(section, testKey, n) {
    const table = section === "math" ? (CONFIG.mathDomains[testKey] || CONFIG.mathDomains.psat89) : CONFIG.rwDomains;
    const out = {};
    for (const [k, v] of Object.entries(table)) out[k] = v[n - 1];
    return out;
  }

  const SAT_SCORING = { id: "sat", CONFIG, SCALES, priors, paper, settings, domainCounts };
  S.register("sat", SAT_SCORING);
  if (typeof module !== "undefined" && module.exports) module.exports = SAT_SCORING;
})(typeof self !== "undefined" ? self : globalThis);
