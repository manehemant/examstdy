/*
 * Test model: how a full practice test is put together (the blueprint) and how
 * answers become a score estimate (item response theory). Shared by the page
 * (script.js), the build (build-bank.js reports the item parameters it implies)
 * and the tests, so all three agree.
 *
 * Since platform E1.5 this file is a facade: the engine is core/scoring.js
 * (3PL, EAP, scale positions, routing by a pack's adaptivity) and the SAT's
 * numbers are packs/sat/scoring.js (CONFIG and SCALES, verbatim from here).
 * The IRT global keeps its API and its numbers exactly (tests/scoring-identity-test.js
 * compares it with the irt.js of 04e7ca4). Load order: core/scoring.js,
 * packs/sat/scoring.js, irt.js; under Node, require("./irt.js") loads both.
 *
 * Everything in CONFIG is an APPROXIMATION of the College Board's Digital SAT
 * Suite from public descriptions of it; nothing here is official and the page
 * never presents it as official.
 */
(function (root) {
  "use strict";

  const node = typeof module !== "undefined" && module.exports && typeof require === "function";
  const S = root.SCORING || (node ? require("./core/scoring.js") : null);
  const SAT = S.pack("sat") || (node ? require("./packs/sat/scoring.js") : null);
  const { CONFIG, SCALES } = SAT;
  const M = S.model(SAT.settings);

  // Item parameters of a question as the page holds it ({ _id, _topic,
  // _difficulty, _spr, _section, passage, question }). Deterministic: the same
  // question always gets the same parameters, here and in the build.
  function itemParams(q) { return S.itemParams(q, SAT.priors); }

  // Module 2 route ("harder" / "easier") from the Module 1 estimate of a section ("rw" / "math").
  function routeCut(section) { return S.routeCut(section, SAT.paper.adaptivity); }
  function route(theta, section) { return S.route(theta, section, SAT.paper.adaptivity); }

  const IRT = {
    CONFIG, SCALES, itemParams, prob: S.prob, eap: M.eap, scaleFraction: M.scaleFraction, toScale: S.toScale,
    estimate: M.estimate, practiceEstimate: M.practiceEstimate, route, routeCut, domainCounts: SAT.domainCounts,
    hash01: S.hash01, GRID: M.GRID,
  };
  root.IRT = IRT;
  if (typeof module !== "undefined" && module.exports) module.exports = IRT;
})(typeof self !== "undefined" ? self : globalThis);
