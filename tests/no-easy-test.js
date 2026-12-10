#!/usr/bin/env node
/*
 * The difficulty floor (owner, 2026-11-20: "There should not be any easy
 * questions. The level should start from Medium and progress to Hard."):
 * core/variety.js MIN_DIFFICULTY / servable / floor / floorMix / choices, and
 * no easy question served in any mode of any exam. The banks keep their easy
 * items; they are left out at selection time.
 *
 *   node tests/no-easy-test.js          Node checks, then the browser
 *   node tests/no-easy-test.js node     Node checks only
 *
 * Node: the rule itself; coach.js (no easy level, no easy share in a mix, no
 * easy plan set for any accuracy, medium the bottom, every pack's level prior
 * starts at medium or above, a stored easy tier reads as medium); SAT's
 * full-test module mixes with the floor (no easy slot); the per-exam counts of
 * what is still served (info lines).
 * Browser (the site at BASE_URL, default http://127.0.0.1:5500/):
 *   SAT: the practice dialog offers no Easy; a saved "easy" choice reads as
 *   medium; practice sets in every section and difficulty (also via
 *   startSection, the one-tap path), a plan task asking for easy, weak-spot
 *   review by topic (missed easy questions set aside, fresh fill-ins medium or
 *   hard), spaced review of due weak spots, full-test modules of every tier
 *   (Module 1, harder and other Module 2) and the replacement draw; a stored
 *   "easy" level reads as medium.
 *   Packs (JEE Main, JEE Advanced, NEET, UPSC, MPSC): Auto, Mixed, Medium,
 *   Hard and a saved "easy" choice per series, a plan task asking for easy,
 *   a review by IDs that include easy ones, the guest sample, and every mock
 *   paper's assembly; the difficulty select offers no Easy.
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, BASE } = L;

const ROOT = path.resolve(__dirname, "..");
const NODE_ONLY = process.argv[2] === "node";
const PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];

function nodeChecks() {
  const mem = {};
  global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const V = require(path.join(ROOT, "core", "variety.js"));
  check(V.MIN_DIFFICULTY === "medium", "the floor is medium (core/variety.js MIN_DIFFICULTY)");
  check(!V.servable("easy") && ["medium", "medium-hard", "hard", undefined, null, "unknown"].every(d => V.servable(d)), "servable: easy no; medium, medium-hard, hard and unknown (read as medium) yes");
  check(V.floor("easy") === "medium" && ["auto", "mixed", "medium", "hard"].every(d => V.floor(d) === d), "floor: easy → medium; auto, mixed, medium, hard unchanged");
  const fm = V.floorMix({ easy: 0.5, medium: 0.4, hard: 0.1 });
  check(!("easy" in fm) && Math.abs(fm.medium - 0.9) < 1e-9 && fm.hard === 0.1, "floorMix: the easy share moves to medium", fm);
  check(JSON.stringify(V.choices(["auto", "mixed", "easy", "medium", "hard"])) === JSON.stringify(["auto", "mixed", "medium", "hard"]), "choices: Easy is dropped from a pack's difficulty list");

  const C = require(path.join(ROOT, "coach.js"));
  check(C.LEVELS.every(l => l.id !== "easy" && !l.mix.easy && Object.values(l.plan).every(d => V.servable(d))), "coach: no easy level, no easy share in any mix, no easy plan difficulty", C.LEVELS.map(l => l.id));
  check(C.LEVELS[0].id === "medium" && C.LEVELS[0].down === null, "coach: medium is the bottom level (no move down from it)");
  let planOk = true;
  for (const l of C.LEVELS) for (const [acc, n] of [[null, 0], [0, 10], [0.2, 10], [0.49, 10], [0.5, 10], [0.79, 10], [0.8, 10], [1, 20]]) if (!V.servable(C.planDifficulty(l, acc, n))) planOk = false;
  check(planOk, "coach: no plan set is easy at any level and any accuracy");
  // A weak student at the bottom stays at medium.
  let rec;
  for (let i = 0; i < 8; i++) rec = C.recordLevelSet(rec, 8, { n: 10, c: 0, th: -3 }, "2026-11-20").rec;
  check(C.levelState(rec, 8, "2026-11-20").id === "medium", "coach: all wrong for 8 sets keeps the level at medium (never below)", rec);
  check(C.levelState({ tier: "easy" }, null, "2026-11-20").id === "medium", "coach: a stored easy tier reads as medium");
  // Every pack's onboarding prior.
  const bad = [];
  for (const id of PACKS.concat(["sat", "gre"])) {
    const ob = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8")).onboarding || {};
    for (const src of [ob.stage, ob.grade]) {
      if (!src || !src.levelPrior) continue;
      const prior = { options: src.options || Object.keys(src.levelPrior), levels: src.levelPrior };
      for (const o of prior.options) { const lv = C.gradeLevel(o, prior); if (!V.servable(lv)) bad.push(id + ":" + o + "=" + lv); }
    }
  }
  check(bad.length === 0, "every pack's onboarding prior (grade or stage) starts at medium or above", bad);

  // SAT full test: the module mixes after the floor.
  const IRT = require(path.join(ROOT, "irt.js"));
  const mixes = Object.fromEntries(Object.entries(IRT.CONFIG.tierMix).map(([k, m]) => [k, V.floorMix(m)]));
  check(Object.values(mixes).every(m => !m.easy && Math.abs(m.medium + m.hard - 1) < 1e-9), "SAT full test: no module has an easy slot after the floor", mixes);
  info("SAT full-test mixes with the floor: " + JSON.stringify(mixes));

  // What is still served, per exam (info).
  for (const id of PACKS) {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "manifest.json"), "utf8"));
    let easy = 0, served = 0;
    for (const t of Object.values(m.counts || {})) for (const [lv, o] of Object.entries(t)) { const n = Object.values(o).reduce((a, b) => a + b, 0); if (V.servable(lv)) served += n; else easy += n; }
    info(`${id}: ${served} questions served, ${easy} easy held back`);
  }
}

async function browserChecks() {
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    // ── Packs ──
    for (const id of PACKS) {
      await page.click(`.exam-option[data-exam="${id}"]`);
      await page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice"); return h && !h.hidden && p && !p.hidden && RUNNER.pack() && RUNNER.pack().id === x && document.getElementById("mkHome"); }, { timeout: 30000 }, id);
      const r = await page.evaluate(async (pid) => {
        const out = { served: 0, bad: [], runs: 0, empty: [], selects: [], mocks: [] };
        const C = RUNNER.ctxFor(RUNNER.pack());
        const lv = (q) => (q._levels && q._levels[pid]) || q._difficulty || "medium";
        const note = (label, qs) => { out.runs++; if (!qs.length) out.empty.push(label); for (const q of qs) { out.served++; if (!VARIETY.servable(lv(q))) out.bad.push(label + ":" + q._id + "=" + lv(q)); } };
        const run = async (label, spec) => { await RUNNER.start(Object.assign({ length: 10 }, spec)); const s = RUNNER.state(); note(label, s ? s.questions : []); };
        out.selects = [...document.querySelectorAll("[data-pf-diff] option")].map(o => o.value);
        // A saved "easy" practice choice and plan task (from before the floor).
        for (const s of C.series) {
          for (const d of ["auto", "mixed", "medium", "hard", "easy"]) for (let k = 0; k < 3; k++) await run(s.key + " " + d, { series: s.key, difficulty: d, length: 20 });
          for (const ch of s.chapters) await run(s.key + " " + ch + " easy", { series: s.key, chapters: [ch], difficulty: "easy" });
        }
        // A review by IDs: every ID of the pack, easy ones included.
        const all = [].concat(...(await C.store.ensureChunks(C.order.slice())).map(d => d.questions)).filter(q => q._levels && q._levels[pid]);
        const easyIds = all.filter(q => !VARIETY.servable(lv(q))).map(q => q._id);
        await run("review ids", { ids: all.map(q => q._id), review: true, length: all.length });
        if (easyIds.length) {
          await RUNNER.start({ ids: easyIds.slice(0, 5), review: true, length: 5 });
          await new Promise(res => setTimeout(res, 100));
          out.easyOnlyReview = document.getElementById("pfHomeNote") ? document.getElementById("pfHomeNote").textContent : "";
        }
        out.easyHeld = easyIds.length;
        // Guest sample (records nothing).
        localStorage.removeItem(RUNNER.GUEST_KEY);
        await run("guest", { guest: true, difficulty: "mixed", cap: 10, length: 10 });
        localStorage.removeItem(RUNNER.GUEST_KEY);
        // Mocks: every paper's assembly through the page (MOCK.open builds it from the pool).
        for (const paper of MOCK.papers(RUNNER.pack())) {
          MOCK.open(paper.key);
          for (let t = 0; t < 200 && !MOCK.intro(); t++) await new Promise(res => setTimeout(res, 50));
          const it = MOCK.intro();
          const qs = it ? it.plan.questions : [];
          note("mock " + paper.key, qs);
          const tile = MOCK.planFromCounts ? MOCK.planFromCounts(RUNNER.pack(), paper) : null;
          out.mocks.push({ key: paper.key, n: it ? it.plan.n : null, want: it ? it.plan.want : null, mini: it ? it.plan.mini : null, tile: tile ? tile.n : null });
        }
        return out;
      }, id);
      check(r.bad.length === 0 && r.served > 0, `${id}: no easy question in ${r.runs} sets (Auto, Mixed, Medium, Hard and a saved easy per series, easy per chapter, a review by IDs, the guest sample, every mock paper): ${r.served} questions served`, r.bad.slice(0, 5));
      check(!r.selects.includes("easy") && r.selects.includes("medium") && r.selects.includes("hard"), `${id}: the difficulty select offers no Easy (${r.selects.join(", ")})`);
      // r20: the line no longer calls them easy (owner copy rules; tester low 2 on 7aa18ac0).
      if (r.easyHeld) check(/aren't part of practice any more, so they're set aside/.test(r.easyOnlyReview || "") && !/\beasy\b/i.test(r.easyOnlyReview || ""), `${id}: a review of only easy weak spots serves nothing and says they're set aside (not "easy")`, r.easyOnlyReview);
      info(`${id}: ${r.easyHeld} easy questions held back; mocks ${r.mocks.map(m => m.key + " " + m.n + " of " + m.want + (m.mini ? " (mini)" : " (full)") + (m.tile !== null ? ", tile " + m.tile : "")).join("; ")}`);
      if (r.empty.length) info(`${id}: sets with nothing to serve: ${r.empty.join(", ")}`);
      await page.evaluate(() => { const s = document.getElementById("mkIntroBack") || document.querySelector("[data-mk-back]"); if (s) s.click(); });
      await page.goto(BASE, { waitUntil: "load" });
      await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 }).catch(async () => {
        await L.clickVisible(page, "[data-eh-pick], #ehPick");
        await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
      });
    }

    // ── SAT ──
    await page.evaluate(() => {
      localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [], difficulty: "easy", length: 10 }, math: { topics: [], difficulty: "easy", length: 10, v: 2 } }));
      localStorage.setItem("sat-prep-level", JSON.stringify({ rw: { tier: "easy", sets: [] }, math: { tier: "easy", sets: [] } }));
    });
    await page.click('.exam-option[data-exam="sat"]');
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
    if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
    await page.waitForFunction(() => !document.getElementById("landing").hidden, { timeout: 30000 });
    const ui = await page.evaluate(() => ({
      radios: [...document.querySelectorAll('#practiceForm input[name="difficulty"]')].map(i => i.value),
      saved: [loadPractice("rw").difficulty, loadPractice("math").difficulty],
      levels: [skillLevels().rw.id, skillLevels().math.id],
      choices: DIFFICULTIES.slice(),
    }));
    check(!ui.radios.includes("easy") && !ui.choices.includes("easy"), `SAT: the practice dialog offers no Easy (${ui.radios.join(", ")})`, ui);
    check(ui.saved.every(d => d === "medium"), "SAT: a saved \"easy\" practice choice reads as medium", ui.saved);
    check(ui.levels.every(d => d === "medium"), "SAT: a stored easy level reads as medium", ui.levels);

    const sat = await page.evaluate(async () => {
      const out = { served: 0, bad: [], counts: {}, empty: [] };
      const note = (label, qs) => { if (!qs.length) out.empty.push(label); for (const q of qs) { out.served++; const d = difficultyFor(q); out.counts[d] = (out.counts[d] || 0) + 1; if (!servable(q)) out.bad.push(label + ":" + q._id + "=" + d); } };
      await ensureSections(["reading", "writing", "math"]);
      // Practice sets, every section and difficulty (a saved "easy" included).
      for (const section of ["rw", "math", "mixed"]) {
        for (const d of ["auto", "mixed", "medium", "hard", "easy"]) {
          const opts = { topics: [], difficulty: DIFF_FLOOR.floor(d), length: 20 };
          for (let k = 0; k < 4; k++) note("practice " + section + " " + d, pickPracticeSet(practicePool(section, opts), 20, section, opts.difficulty === "auto"));
        }
      }
      // Topics that are mostly easy in the bank.
      for (const t of ["detail", "style", "exponents", "statistics", "arithmetic", "numbers", "data-displays"]) {
        const section = TOPIC_SECTION[t] === "math" ? "math" : "rw";
        for (const d of ["auto", "mixed", "medium", "easy"]) note("practice " + t + " " + d, pickPracticeSet(practicePool(section, { topics: [t], difficulty: DIFF_FLOOR.floor(d), length: 10 }), 10, section, d === "auto"));
      }
      // The one-tap path and a plan task asking for easy.
      const settle = () => new Promise(res => setTimeout(res, 400));
      startSection("rw", { allowShort: true }); await settle(); note("startSection rw (saved easy)", currentQuestions);
      // Today's plan as saved before the floor, with an easy set: it reads (and runs) as medium.
      const st = planState(), ps = loadPlanStore(), tid = "set:math:exponents:easy:10";
      Object.assign(ps, { day: st.today, sig: planSig(st), done: [], tasks: [{ id: tid, kind: "set", section: "math", topics: ["exponents"], difficulty: "easy", length: 10, label: "10-question Math set: Exponents & Powers, easy", why: "" }] });
      savePlanStore(ps);
      startPlanTask(tid); await settle();
      note("plan task easy", currentQuestions);
      out.planLabel = document.getElementById("sectionLabel") ? document.getElementById("sectionLabel").textContent : "";
      out.planTask = (loadPlanStore().tasks || []).find(t => t.id === tid) || null;
      showScreen("landing");
      // Weak spots: easy and medium/hard missed questions in two topics, all due.
      const pickIds = (t, f, n) => (sectionData[TOPIC_SECTION[t]].byTopic[t] || []).filter(f).slice(0, n).map(q => q._id);
      const easyD = pickIds("detail", q => !servable(q), 6), okD = pickIds("detail", q => servable(q), 2);
      const easyE = pickIds("exponents", q => !servable(q), 4), okE = pickIds("exponents", q => servable(q), 3);
      const easyS = pickIds("style", q => !servable(q), 3);
      const item = (id) => ({ id, timesMissed: 1, timesFixed: 0, due: "2026-01-01", rel: DATA_RELEASE });
      const m = { detail: easyD.concat(okD).map(item), exponents: easyE.concat(okE).map(item), style: easyS.map(item) };
      localStorage.setItem("sat-prep-mistakes", JSON.stringify(m));
      localStorage.setItem("sat-prep-mistakes-copy", JSON.stringify(m));
      startBankReview("detail"); await settle(); note("weak spots detail", currentQuestions);
      out.bankDetail = currentQuestions.filter(q => q._fromBank).map(q => q._id).sort().join() === okD.slice().sort().join();
      showScreen("landing");
      startBankReview("style"); await settle();
      out.styleScreen = ["quiz", "landing"].find(id => !document.getElementById(id).hidden);
      out.styleToast = (document.querySelector(".toast:not([hidden])") || document.getElementById("celebrate") || {}).textContent || "";
      showScreen("landing");
      out.dueCount = dueItems().length;
      startDueReview(); await settle(); note("due review", currentQuestions);
      out.dueIds = currentQuestions.map(q => q._id).sort().join() === okD.concat(okE).sort().join();
      showScreen("landing");
      renderMistakeBank();
      out.bankRows = [...document.querySelectorAll("#mbTopicList [data-bank-topic]")].map(b => b.dataset.bankTopic);
      // Full-test modules of every tier, and the replacement draw asking for easy.
      const tiers = {};
      for (const section of ["rw", "math"]) for (const [n, tier] of [[1, "standard"], [2, "harder"], [2, "easier"]]) {
        for (let k = 0; k < 3; k++) {
          const qs = buildModule({ section, n, tier }, "psat89", new Set(), new Set());
          note("test " + section + " " + tier, qs);
          const c = tiers[section + ":" + tier] = tiers[section + ":" + tier] || {};
          for (const q of qs) c[difficultyFor(q)] = (c[difficultyFor(q)] || 0) + 1;
        }
      }
      out.tiers = tiers;
      for (let k = 0; k < 40; k++) { const q = drawQuestion(["detail", "style", "exponents"], "easy", null, new Set(), new Set()); note("drawQuestion easy", q ? [q] : []); }
      return out;
    });
    check(sat.bad.length === 0 && sat.served > 1000, `SAT: no easy question in practice (every section and difficulty, mostly-easy topics), the one-tap path, a plan task, weak-spot and spaced review, full-test modules of every tier and the replacement draw: ${sat.served} questions served`, sat.bad.slice(0, 5));
    info("SAT served by difficulty: " + JSON.stringify(sat.counts));
    info("SAT full-test modules (3 each) by difficulty: " + JSON.stringify(sat.tiers));
    check(/· Medium$/.test(sat.planLabel) && sat.planTask && sat.planTask.difficulty === "medium" && /, medium$/.test(sat.planTask.label), "SAT: today's plan saved with an easy set reads and runs as medium (same task id)", { label: sat.planLabel, task: sat.planTask });
    check(sat.bankDetail, "SAT: weak-spot review serves only the medium/hard missed questions of the topic (the easy ones are set aside)");
    check(sat.styleScreen === "landing", "SAT: a topic whose weak spots are all easy serves nothing", sat);
    check(sat.dueIds && sat.dueCount === 5, "SAT: spaced review serves the due medium/hard weak spots only, and the due count leaves the easy ones out", { dueIds: sat.dueIds, dueCount: sat.dueCount });
    check(!sat.bankRows.includes("style") && sat.bankRows.includes("detail"), "SAT: the weak-spot list leaves out a topic whose weak spots are all easy", sat.bankRows);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
    check(stored.detail.length === 8 && stored.style.length === 3, "SAT: easy weak spots stay saved (nothing deleted)", { detail: stored.detail.length, style: stored.style.length });
    check(log.errors.length === 0, "no page errors", log.errors);
  } finally {
    await browser.close();
  }
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) {
    if (!(await L.waitServer(BASE, 3000))) { check(false, "site reachable at " + BASE + " (python3 -m http.server 5500 --bind 127.0.0.1)"); }
    else await browserChecks();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
