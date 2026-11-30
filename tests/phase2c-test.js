#!/usr/bin/env node
/*
 * Phase 2C: realistic test logic, new question types, the floating-button fix.
 *   node tests/phase2c-test.js [irt|routing|blueprint|order|pretest|figures|quant|legacy|practice|float|table]
 *
 * irt       IRT maths (irt.js, no browser): monotonicity, harder questions count
 *           more, the route matters, pretest exclusion, ranges, scale bounds on all
 *           three tests, average near the middle.
 * routing   Module 2 route at the cut, and "60–65% right on a mixed Module 1" near it.
 * blueprint module composition (domain shares, pretest, typed answers) on all three tests.
 * order     R&W by domain, then type, easy→hard within a type; Math easy→hard.
 * pretest   unscored questions: never shown in a module, labelled in the report
 *           review, left out of the score and the domain results, misses still reviewed.
 * figures   every figure type at 360px in light and dark: SVG with role=img and a
 *           description, an equivalent data table for screen readers, real tables, no overflow.
 * quant     quantitative evidence: exactly one choice is true to the data AND does
 *           what the claim needs, and it is the keyed one (read back from the shipped data).
 * legacy    a test saved before Phase 2C keeps its old score, marked as the old method.
 * practice  practice-set estimates use IRT: 10/10 easy is not a top score; ranges.
 * float     the floating Submit/Next never stands in for a tap on a choice.
 * table     example scores (prints the table of 50/70/90/100% on each route for each test).
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const IRT = require("../irt.js");
const ROOT = path.resolve(__dirname, "..");

async function fresh(opts = {}) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport(opts.viewport || { width: 1000, height: 900 });
  const log = L.instrument(page);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((o) => {
    localStorage.clear();
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: o.test || "psat89" }));
    if (o.theme) localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: o.theme, fontSize: o.fontSize || "m" }));
    for (const [k, v] of Object.entries(o.extra || {})) localStorage.setItem(k, v);
  }, opts);
  log.console.length = 0; log.failed.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const realErrors = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/404|favicon/.test(c)));

const scen = {};

// ── IRT maths ──────────────────────────────────────────────
scen.irt = async () => {
  const item = (b, a = 1.1, c = 0.22) => ({ a, b, c });
  // P(correct) rises with θ and falls with b; never below c.
  let mono = true;
  for (let t = -3; t < 3; t += 0.25) if (!(IRT.prob(t + 0.25, item(0)) > IRT.prob(t, item(0)))) mono = false;
  check(mono && IRT.prob(-6, item(0)) >= 0.22 && IRT.prob(0, item(1)) < IRT.prob(0, item(0)), "3PL: P rises with θ, falls with difficulty, never below the guessing floor");
  // Adding a right answer raises θ; adding a wrong one lowers it.
  const base = [item(-1), item(0), item(1), item(0.5), item(-0.5)].map((it, i) => ({ ...it, u: i % 2 }));
  const t0 = IRT.eap(base).theta;
  check(IRT.eap(base.concat([{ ...item(0), u: 1 }])).theta > t0 && IRT.eap(base.concat([{ ...item(0), u: 0 }])).theta < t0, "EAP: one more right answer raises θ, one more wrong answer lowers it");
  // Number right fixed: getting the hard ones right is worth more than getting the easy ones right.
  const mix = [-1.2, -1, -0.8, 0, 0.1, 1, 1.1, 1.2].map(b => item(b));
  const easyRight = IRT.eap(mix.map((it, i) => ({ ...it, u: i < 4 ? 1 : 0 }))).theta;
  const hardRight = IRT.eap(mix.map((it, i) => ({ ...it, u: i >= 4 ? 1 : 0 }))).theta;
  // In 3PL a pattern that misses easy questions but gets hard ones right is partly put down to guessing;
  // the comparison that matters for "hard questions count more" is a right answer to a hard vs an easy question added to the same record.
  // For an average or stronger record a right answer to a hard question raises θ more than one to an easy
  // question. (For a weak record, a hard question right among many misses is partly put down to guessing,
  // c ≈ 0.22, so it counts for less; the in-app explanation says so.)
  for (const [label, rec] of [["average", [-1, -0.5, 0, 0.5, 1, 0, -1, 1].map(b => ({ ...item(b), u: b <= 0 ? 1 : 0 }))], ["strong", [-1, -0.5, 0, 0.5, 1, 0, -1, 1].map((b, i) => ({ ...item(b), u: i === 4 ? 0 : 1 }))]]) {
    const th = IRT.eap(rec).theta;
    const plusHard = IRT.eap(rec.concat([{ ...item(1.2), u: 1 }])).theta, plusEasy = IRT.eap(rec.concat([{ ...item(-1.2), u: 1 }])).theta;
    check(plusHard > plusEasy, `${label} record (θ ${th.toFixed(2)}): a right answer to a hard question raises θ more than one to an easy question`, { plusHard, plusEasy });
  }
  const weakHard = IRT.eap(base.concat([{ ...item(1.2), u: 1 }])).theta, weakEasy = IRT.eap(base.concat([{ ...item(-1.2), u: 1 }])).theta;
  info(`weak record (θ ${t0.toFixed(2)}): +hard right → ${weakHard.toFixed(2)}, +easy right → ${weakEasy.toFixed(2)} (guessing discount); same number right, easy vs hard ones right: ${easyRight.toFixed(2)} vs ${hardRight.toFixed(2)}`);
  const minusHard = IRT.eap(base.concat([{ ...item(1.2), u: 0 }])).theta, minusEasy = IRT.eap(base.concat([{ ...item(-1.2), u: 0 }])).theta;
  check(minusEasy < minusHard, "a wrong answer to an easy question costs more than a wrong answer to a hard one", { minusHard, minusEasy });
  // Ranges: low ≤ score ≤ high; more questions, narrower range.
  const S = IRT.SCALES.sat;
  const ten = IRT.estimate(mix.concat(mix.slice(0, 2)).map(it => ({ ...it, u: 1 })).slice(0, 10).map((r, i) => ({ ...r, u: i % 3 ? 1 : 0 })), S);
  const fifty = IRT.estimate(Array.from({ length: 50 }, (_, i) => ({ ...item([-1, 0, 1][i % 3]), u: i % 3 ? 1 : 0 })), S);
  check(ten.low <= ten.score && ten.score <= ten.high && fifty.low <= fifty.score && fifty.score <= fifty.high, "score range brackets the estimate", { ten, fifty });
  check(ten.high - ten.low > fifty.high - fifty.low, "a 10-question set gives a wider range than a 50-question section", [ten.high - ten.low, fifty.high - fifty.low]);
  // Scale bounds, rounding and the middle on every test.
  for (const [key, sc] of Object.entries(IRT.SCALES)) {
    const vals = [-9, -3, -1, 0, 0.5, 2, 3, 9].map(t => IRT.toScale(IRT.scaleFraction(t), sc));
    check(vals.every(v => v >= sc.min && v <= sc.max && v % 10 === 0) && vals.every((v, i) => i === 0 || v >= vals[i - 1]),
      `${key}: θ → scale is monotonic, within ${sc.min}–${sc.max}, rounded to 10`, vals);
    check(IRT.toScale(IRT.scaleFraction(0), sc) === (sc.min + sc.max) / 2, `${key}: θ = 0 (average) is the middle of the scale`, IRT.toScale(0.5, sc));
  }
  // Pretest exclusion is checked in the browser (moduleResponses), see scen.pretest.
};

// ── Routing ────────────────────────────────────────────────
scen.routing = async () => {
  const { browser, page, log } = await fresh({ test: "sat" });
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const r = await page.evaluate(() => {
    const out = {};
    for (const section of ["rw", "math"]) {
      const cut = IRT.routeCut(section);
      // Just above / below the cut, via submitModule on a real Module 1.
      const route = (wantAbove) => {
        startFullTest();
        fullTest.mod = section === "rw" ? 0 : 2;
        const m = fullTest.modules[fullTest.mod];
        const qs = buildModule(m, fullTest.test, new Set(), new Set());
        m.ids = qs.map(q => q._id); m.topics = qs.map(q => q._topic); m.pretest = qs.pretest; m.params = qs.map(compactParams);
        m.flagged = qs.map(() => false); m.struck = qs.map(() => []);
        // Add right answers (easiest first) until the estimate crosses the cut.
        const order = qs.map((q, i) => i).sort((a, b) => m.params[a][1] - m.params[b][1]);
        let k = 0, theta = -9;
        const setAns = (k) => { m.answers = qs.map(() => null); order.slice(0, k).forEach(i => { m.answers[i] = qs[i]._spr ? qs[i].answers[0] : qs[i].correct; }); m.results = qs.map((q, i) => (m.answers[i] !== null ? 1 : 0)); return IRT.eap(moduleResponses(m)).theta; };
        while (k <= qs.length && (theta = setAns(k)) < cut) k++;
        if (!wantAbove) theta = setAns(k - 1);
        submitModule(false);
        const res = { theta: fullTest.modules[fullTest.mod - 1].theta, tier: fullTest.modules[fullTest.mod].tier, cut };
        fullTest = null; saveFullTest();
        return res;
      };
      out[section] = { above: route(true), below: route(false) };
      // Simulated students (answers drawn from the model) whose ability is near the cut. Before the
      // difficulty floor this was "60–65% right on a mixed Module 1"; Module 1 is medium and hard now
      // (no easy slots), so the same ability gets fewer right and the band is set by ability instead.
      let n = 0, harder = 0, pctSum = 0;
      for (let s = 0; s < 400 && n < 120; s++) {
        const qs = buildModule({ section, n: 1, tier: "standard" }, "sat", new Set(), new Set());
        const th = cut + Math.random() * 0.6 - 0.3;
        const pre = new Set(qs.pretest);
        const resp = qs.map((q, i) => ({ ...IRT.itemParams(q), u: Math.random() < IRT.prob(th, IRT.itemParams(q)) ? 1 : 0, pre: pre.has(i) }));
        const scored = resp.filter(x => !x.pre);
        const pct = scored.filter(x => x.u).length / scored.length;
        if (!(pct >= 0)) continue;
        n++; pctSum += pct;
        if (IRT.route(IRT.eap(scored).theta, section) === "harder") harder++;
      }
      out[section].typical = { n, harder, share: n ? harder / n : null, meanRight: n ? Math.round(100 * pctSum / n) + "%" : null };
    }
    return out;
  });
  for (const s of ["rw", "math"]) {
    info(`${s}: ${JSON.stringify(r[s])}`);
    check(r[s].above.tier === "harder" && r[s].above.theta >= r[s].above.cut, `${s}: Module 1 estimate at/above the cut (${r[s].above.cut}) → harder Module 2`, r[s].above);
    check(r[s].below.tier === "easier" && r[s].below.theta < r[s].below.cut, `${s}: just below the cut → easier Module 2`, r[s].below);
    check(r[s].typical.n >= 40 && r[s].typical.share > 0.2 && r[s].typical.share < 0.8, `${s}: students near the cut (θ within 0.3) on a medium-and-hard Module 1 go both ways`, r[s].typical);
  }
  check(realErrors(log).length === 0, "routing: no page errors", realErrors(log));
  await browser.close();
};

// ── Blueprint ──────────────────────────────────────────────
scen.blueprint = async () => {
  const { browser, page, log } = await fresh({});
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const r = await page.evaluate(() => {
    const out = [];
    for (const test of ["sat", "psat", "psat89"]) for (const section of ["rw", "math"]) for (const [n, tier] of [[1, "standard"], [2, "harder"], [2, "easier"]]) {
      for (let rep = 0; rep < 3; rep++) {
        const qs = buildModule({ section, n, tier }, test, new Set(), new Set());
        const pre = new Set(qs.pretest);
        const dom = {};
        qs.forEach((q, i) => { if (pre.has(i)) return; const k = TOPIC_DOMAIN[q._topic].key; dom[k] = (dom[k] || 0) + 1; });
        const d = { easy: 0, medium: 0, hard: 0 }; qs.forEach(q => d[difficultyFor(q)]++);
        out.push({ test, section, n, tier, count: qs.length, pretest: qs.pretest.length, dom, want: IRT.domainCounts(section, test, n), spr: qs.filter(q => q._spr).length, d,
          passagesUnique: new Set(qs.filter(q => q.passage).map(q => q.passage)).size === qs.filter(q => q.passage).length });
      }
    }
    return out;
  });
  const same = (a, b) => Object.keys(b).every(k => (a[k] || 0) === b[k]) && Object.keys(a).every(k => b[k] !== undefined);
  for (const m of r) {
    const tag = `${m.test} ${m.section} M${m.n} ${m.tier}`;
    if (!check(m.count === (m.section === "rw" ? 27 : 22) && m.pretest === 2 && same(m.dom, m.want), `${tag}: ${m.count} questions, 2 pretest, scored domains ${JSON.stringify(m.want)}`, m)) break;
  }
  const totals = {};
  for (const m of r.filter(x => x.tier !== "easier")) {
    const k = m.test + " " + m.section;
    totals[k] = totals[k] || {};
    for (const [d, c] of Object.entries(m.dom)) totals[k][d] = (totals[k][d] || 0) + c;
  }
  // Three draws of each module were summed: divide by 3 (every draw has exactly the blueprint's counts).
  for (const k of Object.keys(totals)) for (const d of Object.keys(totals[k])) totals[k][d] /= 3;
  info("scored questions per section (Module 1 + harder Module 2): " + JSON.stringify(totals));
  const T = (k) => totals[k];
  check(T("sat math").algebra === 14 && T("sat math").advanced === 14 && T("sat math").psda === 6 && T("sat math").geometry === 6, "SAT Math: 14 / 14 / 6 / 6 of 40 (35 / 35 / 15 / 15%)", T("sat math"));
  check(T("psat math").algebra === 14 && T("psat math").advanced === 13 && T("psat math").psda === 8 && T("psat math").geometry === 5, "PSAT/NMSQT Math: 14 / 13 / 8 / 5 of 40 (35 / 32.5 / 20 / 12.5%)", T("psat math"));
  // PSAT 8/9 left the site (2026-11-29): its key has no blueprint of its own any more and takes PSAT/NMSQT's.
  check(["algebra", "advanced", "psda", "geometry"].every(d => T("psat89 math")[d] === T("psat math")[d]), "the retired PSAT 8/9 key takes PSAT/NMSQT's Math blueprint (14 / 13 / 8 / 5)", T("psat89 math"));
  for (const t of ["sat", "psat", "psat89"]) check(T(t + " rw").craft === 14 && T(t + " rw").info === 13 && T(t + " rw").conventions === 13 && T(t + " rw").expression === 10, `${t} R&W: 14 / 13 / 13 / 10 of 50 (28 / 26 / 26 / 20%)`, T(t + " rw"));
  const math = r.filter(m => m.section === "math");
  check(math.every(m => m.spr === (m.n === 1 ? 6 : 5)), "Math modules: 6 + 5 typed answers (11 of 44, a quarter)", math.map(m => m.spr));
  check(r.every(m => m.passagesUnique), "one question per passage in a module");
  const harder = r.filter(m => m.tier === "harder"), easier = r.filter(m => m.tier === "easier");
  check(harder.every(m => m.d.easy === 0 && m.d.hard >= Math.round(m.count * 0.65)), "harder Module 2: no easy questions, about 70% hard", harder.map(m => m.d));
  check(easier.every(m => m.d.hard <= Math.round(m.count * 0.15)), "easier Module 2: at most about 10% hard", easier.map(m => m.d));
  check(realErrors(log).length === 0, "blueprint: no page errors", realErrors(log));
  await browser.close();
};

// ── Ordering ───────────────────────────────────────────────
scen.order = async () => {
  const { browser, page, log } = await fresh({});
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const r = await page.evaluate(() => {
    const bad = { rwDomain: 0, rwType: 0, rwEasyHard: 0, math: 0 };
    let n = 0;
    for (let k = 0; k < 12; k++) {
      const rw = buildModule({ section: "rw", n: 1 + (k % 2), tier: ["standard", "harder", "easier"][k % 3] }, "sat", new Set(), new Set());
      for (let i = 1; i < rw.length; i++) {
        const a = rw[i - 1], b = rw[i];
        if (domainRank(a) > domainRank(b)) bad.rwDomain++;
        else if (domainRank(a) === domainRank(b) && typeRank(a) > typeRank(b)) bad.rwType++;
        else if (a._topic === b._topic && IRT.itemParams(a).b > IRT.itemParams(b).b) bad.rwEasyHard++;
      }
      const m = buildModule({ section: "math", n: 1 + (k % 2), tier: ["standard", "harder", "easier"][k % 3] }, "psat", new Set(), new Set());
      for (let i = 1; i < m.length; i++) if (IRT.itemParams(m[i - 1]).b > IRT.itemParams(m[i]).b) bad.math++;
      n++;
    }
    // A type that appears twice is contiguous (grouped).
    const rw = buildModule({ section: "rw", n: 1, tier: "standard" }, "sat", new Set(), new Set());
    const seen = new Set(); let split = 0;
    rw.forEach((q, i) => { if (i && rw[i - 1]._topic !== q._topic && seen.has(q._topic)) split++; seen.add(q._topic); });
    return { bad, n, split, sample: rw.map(q => q._topic + ":" + IRT.itemParams(q).b).join(" ") };
  });
  info("R&W module order: " + r.sample);
  check(r.bad.rwDomain === 0 && r.bad.rwType === 0 && r.split === 0, "R&W: content domains in test order, each question type grouped", r);
  check(r.bad.rwEasyHard === 0, "R&W: easiest to hardest within each type", r.bad);
  check(r.bad.math === 0, "Math: easiest to hardest across the module", r.bad);
  check(realErrors(log).length === 0, "order: no page errors", realErrors(log));
  await browser.close();
};

// ── Pretest ────────────────────────────────────────────────
scen.pretest = async () => {
  const { browser, page, log } = await fresh({ test: "psat" });
  await page.click("#ftStart");
  await L.waitScreen(page, "testIntro");
  let shownDuring = 0, excludedOk = true;
  for (let m = 0; m < 4; m++) {
    if (m === 2) await page.evaluate(() => endBreak());
    await page.click("#tiStart");
    await L.waitScreen(page, "quiz", 60000);
    // Nothing in the module marks a question as unscored.
    for (let i = 0; i < 3; i++) {
      shownDuring += await page.evaluate(() => /pretest|unscored/i.test(document.getElementById("quiz").innerText));
      await page.evaluate(() => testStep(1));
    }
    excludedOk = excludedOk && await page.evaluate(() => {
      const mod = fullTest.modules[fullTest.mod];
      const qs = mod.ids.map(questionById);
      // Right on every scored question, wrong on the pretest ones.
      const pre = new Set(mod.pretest);
      qs.forEach((q, i) => { mod.answers[i] = pre.has(i) ? (q._spr ? "9999" : (q.correct + 1) % 4) : (q._spr ? q.answers[0] : q.correct); });
      enterModule();
      submitModule(false);
      const done = fullTest ? fullTest.modules[fullTest.mod - 1] : JSON.parse(localStorage.getItem("sat-prep-tests")).slice(-1)[0].modules[3];
      const scoredRight = done.results.reduce((s, v, i) => s + (done.pretest.includes(i) ? 0 : v), 0);
      const resp = moduleResponses(done);
      return done.pretest.length === 2 && scoredRight === done.ids.length - 2 && resp.length === done.ids.length - 2 && resp.every(r => r.u === 1) && (!fullTest || done.correct === done.ids.length - 2);
    });
    await sleep(200);
  }
  await L.waitScreen(page, "testReport", 30000);
  const rep = await page.evaluate(() => {
    const e = JSON.parse(localStorage.getItem("sat-prep-tests")).slice(-1)[0];
    const doms = [...document.querySelectorAll("#trDomainsRw .insight-item-num, #trDomainsMath .insight-item-num")].map(x => x.textContent);
    const mistakes = JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}");
    const ids = new Set(Object.values(mistakes).flat().map(x => x.id));
    const preIds = e.modules.flatMap(m => m.pretest.map(i => m.ids[i]));
    return { sections: e.sections, doms, preInReview: preIds.every(id => ids.has(id)), nPre: preIds.length, rwText: document.querySelector(".tr-section").textContent };
  });
  info("report: " + JSON.stringify(rep).slice(0, 400));
  check(shownDuring === 0, "no question is marked as unscored during the test", shownDuring);
  check(excludedOk, "pretest questions are left out of the module's score and of the IRT responses");
  check(rep.sections.rw.correct === 50 && rep.sections.rw.total === 50 && rep.sections.math.correct === 40 && rep.sections.math.total === 40, "every scored question right (pretest all wrong) → 50/50 and 40/40 scored", rep.sections);
  check(rep.doms.every(t => /^(\d+)\/\1 · 100%$/.test(t)), "domain results count scored questions only (all 100%)", rep.doms);
  check(rep.nPre === 8 && rep.preInReview, "missed pretest questions still go to spaced review", rep);
  // Review: each module lists 2 questions labelled "Unscored (pretest)".
  const labels = [];
  for (let k = 0; k < 4; k++) {
    await page.evaluate((k) => { document.querySelector(`.tr-module[data-module="${k}"]`).open = true; }, k);
    await page.waitForFunction((k) => !document.querySelector(`.tr-module[data-module="${k}"] .tr-loading`), { timeout: 30000 }, k);
    labels.push(await page.evaluate((k) => document.querySelectorAll(`.tr-module[data-module="${k}"] li.pretest .review-pretest`).length, k));
  }
  check(labels.every(n => n === 2), "review: 2 questions per module labelled \"Unscored (pretest)\"", labels);
  const summary = await page.$$eval(".tr-module > summary", s => s.map(x => x.textContent));
  check(summary.every(t => /2 unscored/.test(t)), "module summaries count scored questions and say 2 are unscored", summary);
  check(realErrors(log).length === 0, "pretest: no page errors", realErrors(log));
  await browser.close();
};

// ── Figures ────────────────────────────────────────────────
scen.figures = async () => {
  for (const theme of ["light", "dark"]) {
    const { browser, page, log } = await fresh({ theme, viewport: { width: 360, height: 800, isMobile: true, hasTouch: true } });
    await page.evaluate(() => loadSections(["reading", "math"]));
    const kinds = await page.evaluate(() => {
      const out = {};
      for (const s of ["reading", "math"]) for (const q of sectionData[s].questions) if (q.fig) { const k = q.fig.type; if (!out[k] || Math.random() < 0.002) out[k] = q._id; }
      return out;
    });
    info(theme + ": figure types " + Object.keys(kinds).join(", "));
    check(["table", "bar", "line", "hist", "scatter", "xy", "geo"].every(k => kinds[k]), `${theme}: every figure type is in the data`, Object.keys(kinds));
    for (const [type, id] of Object.entries(kinds)) {
      await page.evaluate((id) => { const q = questionById(id); currentSection = "x"; currentQuestions = [{ ...q }]; beginSet("Figures"); }, id);
      await sleep(150);
      const r = await page.evaluate(() => {
        const box = document.getElementById("figureBox");
        const fig = box.querySelector("figure");
        const svg = box.querySelector("svg");
        const vw = document.documentElement.clientWidth;
        const card = document.getElementById("questionCard").getBoundingClientRect();
        const fr = (svg || box.querySelector("table")).getBoundingClientRect();
        const sr = box.querySelector(".sr-only table");
        const real = box.querySelector("table.fig-table");
        const texts = svg ? [...svg.querySelectorAll("text")] : [];
        const smallest = texts.reduce((m, t) => Math.min(m, t.getBoundingClientRect().height || 99), 99);
        const color = svg ? getComputedStyle(texts[0] || svg).fill : null;
        const bg = getComputedStyle(document.getElementById("questionCard")).backgroundColor;
        return {
          visible: !box.hidden && !!fig, svg: !!svg, role: svg && svg.getAttribute("role"), label: svg ? (svg.getAttribute("aria-label") || "").length : 0,
          srRows: sr ? sr.querySelectorAll("tbody tr").length : 0, srHidden: sr ? getComputedStyle(sr.parentElement).position === "absolute" && sr.parentElement.getBoundingClientRect().width <= 1 : null,
          realTable: !!real, th: real ? real.querySelectorAll("th[scope]").length : 0, caption: real ? !!real.querySelector("caption") : false,
          fits: fr.left >= card.left - 1 && fr.right <= card.right + 1 && document.documentElement.scrollWidth <= vw, width: Math.round(fr.width),
          smallest: Math.round(smallest), color, bg,
        };
      });
      const graph = type !== "table" && type !== "geo";
      check(r.visible && (type === "table" ? r.realTable && r.th > 2 && r.caption : r.svg && r.role === "img" && r.label > 30), `${theme} ${type}: rendered${type === "table" ? " as a real table with headers and a caption" : " as SVG with role=img and a description"}`, r);
      if (graph) check(r.srRows >= 2 && r.srHidden, `${theme} ${type}: an equivalent data table for screen readers`, r);
      check(r.fits, `${theme} ${type}: fits the 360px column, no horizontal scroll`, r);
      if (r.svg) check(r.smallest >= 9, `${theme} ${type}: labels at least 9px tall at 360px`, r.smallest);
      if (r.svg && theme === "dark") check(!/rgb\(30, 27, 58\)|rgb\(0, 0, 0\)/.test(r.color), `${theme} ${type}: label colour follows dark mode`, r.color);
      await L.shot(page, `p2c-figure-${type}-${theme}`, false);
    }
    check(realErrors(log).length === 0, `${theme} figures: no page errors`, realErrors(log));
    await browser.close();
  }
  // Review lists show the figure too.
  const { browser, page, log } = await fresh({});
  await page.evaluate(() => loadSections(["math"]).then(() => {
    const q = sectionData.math.byTopic["two-way-tables"].find(x => !x._spr);
    currentSection = "math"; currentQuestions = [{ ...q }]; beginSet("Review");
  }));
  await L.answer(page, false);
  await page.click("#nextBtn");
  await L.waitScreen(page, "results");
  // Open "Review answers" first, as a user would (its rows are inside that collapsed section).
  await page.click("#results .review-details > summary");
  await page.click("#reviewList li .review-inline-details summary");
  check(await page.$eval("#reviewList li .detail-body", e => !!e.querySelector("table.fig-table")), "answer review shows the question's figure");
  check(realErrors(log).length === 0, "review figure: no page errors", realErrors(log));
  await browser.close();
};

// ── Quantitative evidence, read back from the shipped data ──
scen.quant = async () => {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", "reading.json"), "utf8"));
  const qs = raw.questions.filter(r => r.t === "evidence-data").map(r => ({ id: r.id, passage: raw.passages[r.p], options: r.o.map(i => raw.strings[i]), correct: r.c, fig: r.fig }));
  let ok = 0; const bad = [];
  for (const q of qs) {
    const f = q.fig;
    const ents = f.type === "table" ? f.rows.map(r => r[0]) : f.type === "bar" ? f.cats : f.series.map(s => s.name);
    const periods = f.type === "table" ? f.cols.slice(1) : f.type === "bar" ? f.series.map(s => s.name) : f.xs;
    const low = (e) => e.replace(/^The /, "the ");
    const val = (e, p) => {
      const E = ents.find(x => low(x) === e || x === e);
      if (f.type === "table") return Number(f.rows.find(r => r[0] === E)[f.cols.indexOf(p)]);
      if (f.type === "bar") return f.series.find(s => s.name === p).vals[f.cats.indexOf(E)];
      return f.series.find(s => s.name === E).vals[f.xs.indexOf(p)];
    };
    const pos = (t, e) => { const m = new RegExp("(^|[^\\w])" + e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w])").exec(t); return m ? m.index + m[1].length : -1; };
    const named = (t) => ents.map(low).filter(e => pos(t, e) >= 0).sort((a, b) => pos(t, a) - pos(t, b));
    // What each choice says and whether it is true.
    const read = (t) => {
      let m; const es = named(t);
      if ((m = / (rose|fell) from (\d+) in (\d{4}) to (\d+) in (\d{4})$/.exec(t))) return { k: "change", dir: m[1], e: es[0], ok: val(es[0], m[3]) === +m[2] && val(es[0], m[5]) === +m[4] && (m[1] === "rose" ? +m[4] > +m[2] : +m[4] < +m[2]) };
      if ((m = / was (\d+) in (\d{4})$/.exec(t))) return { k: "level", e: es[0], ok: val(es[0], m[2]) === +m[1] };
      if ((m = /^in (\d{4}), .* had the (highest|lowest) .*, (\d+)$/.exec(t))) { const v = val(es[0], m[1]); return { k: m[2], e: es[0], p: m[1], ok: v === +m[3] && ents.map(low).every(e => e === es[0] || (m[2] === "highest" ? val(e, m[1]) < v : val(e, m[1]) > v)) }; }
      if ((m = /was (higher|lower) than at .* in (?:both (\d{4}) and (\d{4})|every year shown)$/.exec(t))) { const ps = m[2] ? [m[2], m[3]] : periods; return { k: "above", rel: m[1], e: es[0], e2: es[1], ok: ps.every(p => (m[1] === "higher" ? val(es[0], p) > val(es[1], p) : val(es[0], p) < val(es[1], p))) }; }
      if ((m = /was (\d+) higher than .* in (\d{4}) but only (\d+) higher in (\d{4})$/.exec(t))) return { k: "gap", hi: es[0], lo: es[1], ok: val(es[0], m[2]) - val(es[1], m[2]) === +m[1] && val(es[0], m[4]) - val(es[1], m[4]) === +m[3] && +m[3] < +m[1] };
      if ((m = / (rose|fell) every year from (\d{4}) to (\d{4})$/.exec(t))) { const v = periods.map(p => val(es[0], p)); return { k: "every", dir: m[1], e: es[0], ok: v.every((x, i) => i === 0 || (m[1] === "rose" ? x > v[i - 1] : x < v[i - 1])) }; }
      return null;
    };
    // What the claim in the text needs.
    const P = q.passage;
    // Phase 2C fix: every claim reads in the metric's direction (an independent table of which
    // metrics are better lower), so "outperformed", "stood out" and "catching up" mean better.
    const lowerBetter = /noise complaints|leaf spot|average delay|water use|reported injuries/.test(P + " " + q.options.join(" "));
    let need;
    let m;
    if ((m = /In \d{4}, (.+?) and (.+?) were /.exec(P))) need = (s) => s.k === "change" && s.dir === (lowerBetter ? "fell" : "rose") && [m[1], m[2]].map(low).includes(s.e);
    else if ((m = /in (\d{4}), (.+?) stood out from the others for its (high|low) /.exec(P))) need = (s) => m[3] === (lowerBetter ? "low" : "high") && s.k === (lowerBetter ? "lowest" : "highest") && s.e === low(m[2]) && s.p === m[1];
    else if ((m = /concludes that (.+?) consistently outperformed (.+?), with a (higher|lower) /.exec(P))) need = (s) => m[3] === (lowerBetter ? "lower" : "higher") && s.k === "above" && s.rel === m[3] && s.e === low(m[1]) && s.e2 === low(m[2]);
    else if ((m = /argues that (.+?) was catching up to (.+?), which had the (higher|lower) /.exec(P))) need = (s) => m[3] === (lowerBetter ? "lower" : "higher") && s.k === "gap" &&
      (lowerBetter ? s.lo === low(m[2]) && s.hi === low(m[1]) : s.hi === low(m[2]) && s.lo === low(m[1]));
    else if ((m = /\(see graph\)\. (.+?) was /.exec(P))) need = (s) => s.k === "every" && s.dir === (lowerBetter ? "fell" : "rose") && s.e === low(m[1]);
    const said = q.options.map(read);
    const good = said.map(s => !!s && s.ok && !!need && need(s));
    if (said.every(Boolean) && need && good.filter(Boolean).length === 1 && good[q.correct]) ok++;
    else bad.push({ id: q.id, said, good, correct: q.correct, passage: P.slice(0, 120) });
  }
  info(`quantitative evidence: ${qs.length} questions read back from data/v4/reading.json`);
  check(qs.length >= 1000 && bad.length === 0, "every quantitative-evidence question has exactly one choice that is true to the data and does what the claim needs, and it is keyed", bad.slice(0, 3));
};

// ── Old results keep their scores ──────────────────────────
scen.legacy = async () => {
  const old = { v: 1, id: 111, date: "2026-09-20", completedAt: 1, test: "sat", sections: { rw: { correct: 40, total: 54, route: "harder" }, math: { correct: 20, total: 44, route: "easier" } }, modules: [] };
  const { browser, page, log } = await fresh({ test: "sat", extra: { "sat-prep-tests": JSON.stringify([old]) } });
  // Phase 2B formula: harder: min + 600 × (0.2 + 0.8p); easier: min + 600 × 0.75p, rounded to 10.
  const expRw = Math.round((200 + 600 * (0.2 + 0.8 * 40 / 54)) / 10) * 10, expMath = Math.round((200 + 600 * 0.75 * 20 / 44) / 10) * 10;
  const card = await page.$eval("#ftHistory", e => e.textContent.replace(/\s+/g, " "));
  check(card.includes(String(expRw + expMath)) && /old scoring/.test(card), `past-test list keeps the old score (${expRw + expMath}) and says it was scored the old way`, card);
  await page.click('[data-test-id="111"]');
  await L.waitScreen(page, "testReport");
  const r = await page.evaluate(() => ({ total: trTotal.textContent, range: trRange.hidden, how: trHow.hidden, note: trNote.textContent, sec: [...document.querySelectorAll(".tr-section")].map(e => e.textContent.replace(/\s+/g, " ")) }));
  check(r.total === String(expRw + expMath) && r.sec[0].includes(String(expRw)) && r.sec[1].includes(String(expMath)), "report shows the stored (old-formula) section scores, not a rescore", r);
  check(/old method/i.test(r.note) && r.range && r.sec.every(t => /Old scoring method/.test(t)), "report marks the test as scored with the old method (no IRT range)", r);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-tests"))[0]);
  check(JSON.stringify(stored) === JSON.stringify(old), "the saved result itself is untouched", stored);
  check(realErrors(log).length === 0, "legacy: no page errors", realErrors(log));
  await browser.close();
};

// ── Practice-set estimates ─────────────────────────────────
scen.practice = async () => {
  const { browser, page, log } = await fresh({ test: "sat", extra: { "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "easy", length: 10 } }) } });
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz", 60000);
  for (let i = 0; i < 10; i++) { await L.answer(page, true); await L.next(page); }
  await L.waitScreen(page, "results");
  const r = await page.evaluate(() => ({ score: +document.getElementById("psatTotal").textContent, band: document.getElementById("psatMathRange").textContent, note: document.getElementById("psatRangeNote").textContent, rec: JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()].irt.math }));
  info("10/10 easy math: " + JSON.stringify(r));
  check(r.score < 800 && r.score >= 500, "10/10 on easy questions is a good but not a top score (SAT scale)", r);
  const [lo, hi] = r.band.split("–").map(Number);
  check(lo <= r.score && r.score < hi && hi - lo >= 100, "a short set shows a wide range around the estimate (the estimate may sit at its bottom when capped)", r);
  check(/Likely range/.test(r.note) && /10 answers/.test(r.note), "the range is explained (few answers, wide range)", r.note);
  check(Array.isArray(r.rec) && r.rec[0] > 0.5 && r.rec[0] < 1, "the set is recorded as its estimate's place on the scale, not as 100%", r.rec);
  check(realErrors(log).length === 0, "practice: no page errors", realErrors(log));
  await browser.close();
};

// ── Practice estimates before / after the information cap (printed + checked) ──
scen.practiceTable = async () => {
  const { browser, page, log } = await fresh({ test: "sat" });
  await page.evaluate(() => loadSections(["math", "reading", "writing"]));
  const t = await page.evaluate(() => {
    const out = {};
    const pick = (pred, n) => shuffle(sectionData.math.questions.filter(pred)).slice(0, n);
    const cases = {
      "10/10 easy": () => pick(q => difficultyFor(q) === "easy", 10).map(q => ({ ...IRT.itemParams(q), u: 1 })),
      "10/10 hard": () => pick(q => difficultyFor(q) === "hard", 10).map(q => ({ ...IRT.itemParams(q), u: 1 })),
      "5/10 mixed": () => pick(() => true, 10).map((q, i) => ({ ...IRT.itemParams(q), u: i % 2 })),
      "0/10 easy": () => pick(q => difficultyFor(q) === "easy", 10).map(q => ({ ...IRT.itemParams(q), u: 0 })),
    };
    for (const [k, make] of Object.entries(cases)) {
      const b = [], a = [], al = [], ah = [], bl = [], bh = []; let capped = 0;
      for (let i = 0; i < 60; i++) {
        const r = make();
        const before = IRT.estimate(r, IRT.SCALES.sat), after = IRT.practiceEstimate(r, IRT.SCALES.sat);
        b.push(before.score); bl.push(before.low); bh.push(before.high);
        a.push(after.score); al.push(after.low); ah.push(after.high); if (after.capped) capped++;
      }
      const med = (x) => x.slice().sort((p, q) => p - q)[x.length >> 1];
      out[k] = { before: med(b) + " (" + med(bl) + "–" + med(bh) + ")", after: med(a) + " (" + med(al) + "–" + med(ah) + ")", b: med(b), a: med(a), capped: capped + "/60" };
    }
    return out;
  });
  for (const [k, v] of Object.entries(t)) info(`SAT Math practice, ${k}: before ${v.before} → after ${v.after}, capped in ${v.capped} draws`);
  check(t["10/10 easy"].a < t["10/10 easy"].b && t["10/10 easy"].a <= 600, "10/10 on easy questions is held near the easy questions' level (≤ 600 on SAT)", t["10/10 easy"]);
  check(t["10/10 hard"].a === t["10/10 hard"].b && t["10/10 hard"].a > t["10/10 easy"].a + 100, "10/10 on hard questions isn't capped and scores well above 10/10 easy", t["10/10 hard"]);
  check(Math.abs(t["5/10 mixed"].a - t["5/10 mixed"].b) <= 10 && t["0/10 easy"].a < 400, "a mixed 5/10 is unchanged; 0/10 easy stays low", [t["5/10 mixed"], t["0/10 easy"]]);
  check(realErrors(log).length === 0, "practiceTable: no page errors", realErrors(log));
  await browser.close();
};

// ── Chart: old (fraction right) and new (IRT) points are drawn differently ──
scen.chart = async () => {
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const scores = { [d(-3)]: { reading: [], writing: [], math: [1], rw: [0.9] }, [d(-2)]: { reading: [], writing: [], math: [0.8] }, [d(-1)]: { reading: [], writing: [], math: [0.7], irt: { rw: [0.6], math: [0.62] } }, [d(0)]: { reading: [], writing: [], math: [], irt: { rw: [], math: [0.66] } } };
  const old = { v: 1, id: 7, date: d(-2), completedAt: 1, test: "sat", sections: { rw: { correct: 40, total: 54, route: "harder" }, math: { correct: 30, total: 44, route: "harder" } }, modules: [] };
  const { browser, page, log } = await fresh({ test: "sat", extra: { "sat-prep-scores": JSON.stringify(scores), "sat-prep-tests": JSON.stringify([old]) } });
  const c = await page.evaluate(() => ({
    filled: [...document.querySelectorAll("#progressSvg circle.chart-dot")].map(e => e.getAttribute("fill")),
    hollow: [...document.querySelectorAll("#progressSvg circle.chart-dot-old")].map(e => ({ fill: e.getAttribute("fill"), op: e.getAttribute("fill-opacity"), title: e.textContent })),
    lines: [...document.querySelectorAll("#progressSvg path:not(.chart-test)")].map(p => p.getAttribute("d").split(/[ML]/).filter(Boolean).length),
    oldDiamonds: document.querySelectorAll("#progressSvg .chart-test-old").length,
    legend: !document.getElementById("legendOld").hidden && document.getElementById("legendOld").textContent,
  }));
  info("chart: " + JSON.stringify(c));
  // Math: IRT on days -1 and 0 (filled, joined); old on days -3, -2 (hollow, not joined). R&W: IRT day -1, old day -3.
  check(c.filled.length === 3 && c.hollow.length === 3 && c.hollow.every(h => h.op === "0" && /Old scoring/.test(h.title)), "new (IRT) points are filled; old fraction-right points are hollow and labelled", c);
  check(c.lines.length === 1 && c.lines[0] === 2, "only the IRT points form the trend line (old points stay out of it)", c.lines);
  check(c.oldDiamonds === 2 && /Old scoring/.test(c.legend || ""), "a full test scored the old way is a hollow diamond, and the legend explains old scoring", c);
  // A new set today goes under irt and is drawn filled.
  await page.evaluate(() => savePractice("math", { topics: [], difficulty: "mixed", length: 5 }));
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  for (let i = 0; i < 5; i++) { await L.answer(page, true); await L.next(page); }
  await L.waitScreen(page, "results");
  const rec = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()]);
  check(rec.irt.math.length === 2 && rec.math.length === 0, "a new set is stored under irt, never mixed into the old values", rec);
  check(realErrors(log).length === 0, "chart: no page errors", realErrors(log));
  await browser.close();
};

// ── The floating Submit/Next ───────────────────────────────
scen.float = async () => {
  const { browser, page, log } = await fresh({ theme: "light", fontSize: "l", viewport: { width: 360, height: 640, isMobile: true, hasTouch: true },
    extra: { "sat-prep-practice": JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 5 } }) } });
  await page.click(".section-card[data-section=rw]");
  await L.waitScreen(page, "quiz", 60000);
  let checked = 0, taps = 0; const wrong = [];
  for (let qi = 0; qi < 5; qi++) {
    await page.evaluate((qi) => { goToQuestion(qi); selectOption(0); }, qi);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= max + 1; y += 80) {
      await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(60);
      const r = await page.evaluate(() => {
        const dock = document.getElementById("floatDock");
        const dr = dock.hidden ? null : dock.getBoundingClientRect();
        const out = { n: 0, bad: [], taps: [] };
        document.querySelectorAll("#options .option").forEach((el, i) => {
          const b = el.getBoundingClientRect(), rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
          for (let x = b.left + rad; x <= b.right - rad; x += 3) for (let yy = Math.max(1, b.top + 2); yy <= Math.min(innerHeight - 1, b.bottom - 2); yy += 4) {
            out.n++;
            const hit = document.elementFromPoint(x, yy);
            if (hit && hit.closest(".option") === el) continue;
            if (dr && yy >= dr.top - 1 && hit && hit.closest("#floatDock")) continue;
            out.bad.push({ i, x: Math.round(x), y: Math.round(yy), hit: hit && (hit.id || hit.className) });
          }
          const top = Math.max(1, b.top + 2), bottom = Math.min(dr ? dr.top - 3 : innerHeight - 2, b.bottom - 3);
          if (bottom > top) out.taps.push({ i, x: Math.round(b.right - rad - 2), y: Math.round((top + bottom) / 2) });
        });
        return out;
      });
      checked += r.n; wrong.push(...r.bad.slice(0, 2));
      for (const t of r.taps) {
        await page.touchscreen.tap(t.x, t.y); await sleep(30); taps++;
        const st = await page.evaluate(() => ({ sel: qStates[currentIndex].selected, answered: !!qStates[currentIndex].answer }));
        if (st.answered || st.sel !== t.i) wrong.push({ tap: t, st });
      }
    }
  }
  info(`float: ${checked} choice points, ${taps} taps on the right-hand side of choices`);
  check(wrong.length === 0, "360px: every visible point of a choice is the choice; a tap there selects it and never submits", wrong.slice(0, 4));
  // The bar is in the Tab order and acts like the real button.
  await page.evaluate(() => { goToQuestion(0); selectOption(1); window.scrollTo(0, 0); }); await sleep(300);
  const shown = await page.evaluate(() => !document.getElementById("floatAction").hidden);
  if (shown) {
    await page.focus("#floatAction"); await page.keyboard.press("Enter"); await sleep(200);
    check(await page.evaluate(() => !!qStates[currentIndex].answer), "the bar's button is focusable and submits like the real one");
  } else info("bar hidden at the top of question 1 (its Submit was on screen)");
  check(realErrors(log).length === 0, "float: no page errors", realErrors(log));
  await browser.close();
};

// ── Example scores (printed for the report) ────────────────
scen.table = async () => {
  const { browser, page, log } = await fresh({});
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const t = await page.evaluate(() => {
    const out = {};
    const N = 40;
    for (const test of ["sat", "psat", "psat89"]) {
      const sc = IRT.SCALES[test];
      out[test] = {};
      for (const section of ["rw", "math"]) {
        const row = {};
        for (const route of ["harder", "easier"]) for (const p of [0.5, 0.7, 0.9, 1]) {
          let s = 0, lo = 0, hi = 0;
          for (let k = 0; k < N; k++) {
            const qs = buildModule({ section, n: 1, tier: "standard" }, test, new Set(), new Set());
            const q2 = buildModule({ section, n: 2, tier: route }, test, new Set(qs.map(q => q._id)), new Set());
            const its = qs.filter((q, i) => !qs.pretest.includes(i)).concat(q2.filter((q, i) => !q2.pretest.includes(i))).map(q => IRT.itemParams(q));
            const right = new Set(shuffle(its.map((_, i) => i)).slice(0, Math.round(its.length * p)));
            const e = IRT.estimate(its.map((it, i) => ({ ...it, u: right.has(i) ? 1 : 0 })), sc);
            s += e.score; lo += e.low; hi += e.high;
          }
          row[route + " " + Math.round(p * 100) + "%"] = Math.round(s / N / 10) * 10 + " (" + Math.round(lo / N / 10) * 10 + "–" + Math.round(hi / N / 10) * 10 + ")";
        }
        // The best the easier route allows: Module 1 just under the cut (easiest right first), all of Module 2 right.
        let best = 0;
        for (let k = 0; k < 20; k++) {
          const qs = buildModule({ section, n: 1, tier: "standard" }, test, new Set(), new Set());
          const its = qs.filter((q, i) => !qs.pretest.includes(i)).map(q => IRT.itemParams(q));
          const order = its.map((_, i) => i).sort((a, b) => its[a].b - its[b].b);
          let m1 = null;
          for (let r = its.length; r >= 0; r--) { const right = new Set(order.slice(0, r)); const resp = its.map((it, i) => ({ ...it, u: right.has(i) ? 1 : 0 })); if (IRT.eap(resp).theta < IRT.routeCut(section)) { m1 = resp; break; } }
          const q2 = buildModule({ section, n: 2, tier: "easier" }, test, new Set(qs.map(q => q._id)), new Set());
          const m2 = q2.filter((q, i) => !q2.pretest.includes(i)).map(q => ({ ...IRT.itemParams(q), u: 1 }));
          best = Math.max(best, IRT.estimate(m1.concat(m2), sc).score);
        }
        row["best easier route"] = best;
        out[test][section] = row;
      }
    }
    return out;
  });
  for (const [test, secs] of Object.entries(t)) for (const [section, row] of Object.entries(secs)) info(`${test.padEnd(6)} ${section.padEnd(4)} ` + Object.entries(row).map(([k, v]) => k + ": " + v).join(" | "));
  for (const [test, secs] of Object.entries(t)) {
    const sc = IRT.SCALES[test];
    for (const [section, row] of Object.entries(secs)) {
      const v = (k) => parseInt(row[k], 10);
      check(v("harder 100%") === sc.max, `${test} ${section}: everything right on the harder route reaches the top (${sc.max})`, row);
      check(row["best easier route"] < sc.max - 60, `${test} ${section}: the easier route can't reach the top (best ${row["best easier route"]})`, row);
      check(v("harder 50%") < v("harder 70%") && v("harder 70%") < v("harder 90%") && v("easier 50%") < v("easier 70%") && v("easier 70%") < v("easier 90%"), `${test} ${section}: more right, higher score on each route`, row);
      check(v("harder 70%") > v("easier 70%") && v("harder 90%") > v("easier 90%"), `${test} ${section}: the same share right scores higher on the harder route`, row);
    }
  }
  check(realErrors(log).length === 0, "table: no page errors", realErrors(log));
  await browser.close();
};

(async () => {
  const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scen)) {
    if (only.length && !only.includes(name)) continue;
    console.log("\n== " + name + " ==");
    try { await fn(); } catch (e) { check(false, name + " threw", String(e && e.stack || e).slice(0, 800)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
