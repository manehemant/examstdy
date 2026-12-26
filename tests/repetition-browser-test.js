#!/usr/bin/env node
/*
 * The repetition fixes in the SAT app (Chrome, mock backend signed in,
 * Render-like build on REPBR_PORT, default 5749; never 5500):
 *   - fix 1: Writing Auto 20 and a one-topic Grammar set have no template and
 *     no choice set twice; the next set avoids the last set's templates; a
 *     full test's Reading and Writing module has no template twice;
 *   - fix 7: the practice dialog greys out a topic × difficulty with fewer
 *     than 60 new questions (Grammar / Hard) and moves a saved thin choice to
 *     Auto, saying so; a planned set at a thin difficulty widens and says so;
 *   - at 1280 and 360 px, no console errors.
 *   node tests/repetition-browser-test.js
 */
const L = require("./lib");
const { check, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.REPBR_PORT || 5749);
const BASE = `http://127.0.0.1:${PORT}/`;

(async () => {
  const { server } = await RS.start({ port: PORT });
  const { browser } = await L.launch({});
  const page = await browser.newPage();
  const log = L.instrument(page);
  try {
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => typeof pickPracticeSet === "function" && typeof ensureSections === "function", { timeout: 30000 });
    await page.evaluate(() => ensureSections(["reading", "writing", "math"]));
    await page.waitForFunction(() => sectionData.writing && sectionData.math && sectionData.reading, { timeout: 30000 });
    const r = await page.evaluate(() => {
      const fam = (q) => VARIETY.familyOf(q), ch = (q) => VARIETY.choiceKey(q);
      const dup = (arr, f) => arr.length - new Set(arr.map(f).filter(Boolean)).size - arr.filter(q => !f(q)).length + (arr.some(q => !f(q)) ? 0 : 0);
      const out = {};
      const w = sectionData.writing.questions;
      const s1 = pickPracticeSet(w, 20, "writing", true);
      const s2 = pickPracticeSet(w, 20, "writing", true);
      out.auto20 = { n: s1.length, tfDup: s1.length - new Set(s1.map(fam)).size, chDup: s1.length - new Set(s1.map(ch)).size, overlap: s2.filter(q => s1.some(p => fam(p) === fam(q))).length, tf: s1.every(q => Number.isInteger(q._tf)) };
      const g = sectionData.writing.byTopic.grammar;
      const s3 = pickPracticeSet(g, 10, "writing", true);
      out.grammar10 = { n: s3.length, chMax: Math.max(...Object.values(s3.reduce((m, q) => (m[ch(q)] = (m[ch(q)] || 0) + 1, m), {}))) };
      const used = new Set(), passages = new Set();
      const mod = buildModule({ section: "rw", n: 1, tier: "standard", minutes: 32 }, "sat", used, passages);
      out.module = { n: mod.length, tfDup: mod.length - new Set(mod.map(fam)).size };
      out.stored = JSON.parse(localStorage.getItem("satprep:variety") || "{}");
      return out;
    });
    check(r.auto20.n === 20 && r.auto20.tf && r.auto20.tfDup === 0 && r.auto20.chDup === 0, "Writing Auto 20: no template and no choice set twice", r.auto20);
    check(r.auto20.overlap === 0, "the next Writing set avoids the last set's templates", r.auto20.overlap);
    check(r.grammar10.n === 10 && r.grammar10.chMax === 1, "a Grammar set of 10: no choice set twice", r.grammar10);
    check(r.module.n > 20 && r.module.tfDup === 0, "a full test's Reading and Writing module: no template twice", r.module);
    check(Array.isArray(r.stored.writing) && r.stored.writing.length > 0 && r.stored.writing.every(k => /^[tc]:/.test(k)), "the across-sets window is kept on the device (template and choice-set keys only)");

    // Math quality (2026-11-20): Foundations unscored; Auto Math keeps one per template even with a small hard pool.
    const mq = await page.evaluate(() => {
      const pool = practicePool("math", { topics: [], difficulty: "auto", length: 20 });
      const set = pickPracticeSet(pool, 20, "math", true);
      const mod = buildModule({ section: "math", n: 1, tier: "standard", minutes: 35 }, "sat", new Set(), new Set());
      return { inAuto: pool.filter(q => ["arithmetic", "numbers"].includes(q._topic)).length, group: scoreGroupOf(activePack(), "arithmetic", "math"), groupLinear: scoreGroupOf(activePack(), "linear-functions", "math"),
        chosen: practicePool("math", { topics: ["arithmetic"], difficulty: "auto", length: 10 }).length,
        chosenServable: servableOf(sectionData.math.byTopic.arithmetic || []).length, foundations: MATH_DOMAINS.filter(d => d.unscored).map(d => d.key),
        hidden: [...HIDDEN_TOPICS].sort(), inMathTopics: SECTION_TOPICS.math.filter(t => ["arithmetic", "numbers"].includes(t)),
        tfDup: set.length - new Set(set.map(q => VARIETY.familyOf(q))).size, modFound: mod.filter(q => ["arithmetic", "numbers"].includes(q._topic)).length, modN: mod.length };
    });
    // (With the difficulty floor a topic with nothing servable is hidden (script.js HIDDEN_TOPICS): since the
    // math-quality retag Foundations has no medium or hard items, so its topics and domain are hidden;
    // once it has some, it shows, unscored, and serves them when chosen.)
    const fHidden = mq.chosenServable === 0;
    check(mq.inAuto === 0 && mq.chosen === mq.chosenServable && mq.group === null && mq.groupLinear === "math" && mq.modFound === 0 && mq.modN > 15 &&
      (fHidden ? mq.hidden.join() === "arithmetic,numbers" && mq.inMathTopics.length === 0 && mq.foundations.length === 0 : mq.foundations.join() === "foundations" && mq.chosen > 0),
      "Foundations (arithmetic, numbers): not in Auto Math or full tests, not scored; hidden while it has no medium/hard items, else served when chosen", mq);
    check(mq.tfDup === 0, "Math Auto 20 after the retag: no template twice (variety first across difficulties)", mq.tfDup);

    // Full tests and hard Math: the Harder module has its 22 questions with no template twice; where hard runs
    // out it falls back to the nearest difficulty and records the shortfall (the report says so). Since the
    // 2026-11-21 new families, the hard pool fills the module, so either is accepted.
    const ft = await page.evaluate(() => {
      const out = {};
      for (const test of ["psat89", "psat", "sat"]) {
        const m = buildModule({ section: "math", n: 2, tier: "harder", minutes: 35 }, test, new Set(), new Set());
        out[test] = { n: m.length, easy: m.filter(q => difficultyFor(q) === "easy").length, hard: m.filter(q => difficultyFor(q) === "hard").length, short: m.mixShort || null, tfDup: m.length - new Set(m.map(q => VARIETY.familyOf(q))).size };
      }
      return out;
    });
    check(["psat89", "psat", "sat"].every(t => ft[t].n === 22 && ft[t].easy <= 4 && ft[t].tfDup === 0 && (ft[t].short ? ft[t].short.hard && ft[t].short.hard[1] > 0 : ft[t].hard >= 15)),
      "full tests (PSAT 8/9, NMSQT, SAT): the Harder Math module has 22 questions, no template twice, and its hard quota or a recorded shortfall", ft);
    const note = await page.evaluate(() => {
      const ids = sectionData.math.questions.slice(0, 22).map(q => q._id);
      const mod = (n, tier, extra) => Object.assign({ section: "math", n, tier, ids, topics: ids.map(id => questionById(id)._topic), answers: ids.map(() => 0), flagged: ids.map(() => false), results: ids.map(() => true), usedMs: 1000, limitMs: 2100000, timeUp: false, pretest: [], params: [] }, extra);
      showTestReport({ v: 1, id: 1, date: "2026-11-20", completedAt: Date.now(), test: "sat", sections: { rw: { scaled: 500 }, math: { scaled: 500 } },
        modules: [mod(1, "standard"), mod(2, "harder", { mixShort: { hard: [15, 11] } })] });
      return document.getElementById("trNote").textContent;
    });
    check(/Math Module 2 \(Harder\) had 11 of its 15 hard questions replaced by easier ones/.test(note), "the test report says when a module had hard questions replaced", note.slice(-220));

    // Fix 7: the practice dialog (Punctuation / Hard: still under 60 hard questions after the
    // 2026-11-21 Writing refill, which took Grammar / Hard past 60)
    for (const [w, h] of [[1280, 800], [360, 740]]) {
      await page.setViewport({ width: w, height: h });
      await page.evaluate(() => { localStorage.setItem("sat-prep-practice", JSON.stringify({ writing: { topics: ["punctuation"], difficulty: "hard", length: 10, v: 2 } })); openPractice("writing"); });
      await page.waitForFunction(() => /match/.test(document.getElementById("practiceAvail").textContent), { timeout: 20000 }).catch(() => {});
      const d = await page.evaluate(() => {
        const f = document.getElementById("practiceForm") || document.querySelector("form");
        const val = (v) => document.querySelector('input[name="difficulty"][value="' + v + '"]');
        return { hard: val("hard").disabled, hardThin: val("hard").closest("label").classList.contains("is-thin"), easy: !val("easy"), medium: val("medium").disabled, chosen: document.querySelector('input[name="difficulty"]:checked').value,
          note: document.getElementById("practiceAvail").textContent, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      check(d.hard && d.hardThin && d.easy && !d.medium && d.chosen === "auto" && /Few new hard questions/.test(d.note) && d.over <= 0,
        `${w}px: Punctuation / Hard (under 60 new) is greyed out (Medium offered, no Easy: the difficulty floor); the saved Hard moves to Auto and the dialog says so`, d);
      await L.shot(page, `repetition-thin-${w}`);
      await page.evaluate(() => closePractice());
    }
    // A planned set at a thin difficulty widens
    const plan = await page.evaluate(() => new Promise((res) => {
      startSection("writing", { opts: { topics: ["punctuation"], difficulty: "hard", length: 5 }, label: "5-question Writing set: Punctuation, hard" });
      const t = setInterval(() => { if (currentQuestions && currentQuestions.length && !document.getElementById("quiz").hidden) { clearInterval(t); res({ label: document.getElementById("sectionLabel") ? document.getElementById("sectionLabel").textContent : sectionLabel.textContent, n: currentQuestions.length }); } }, 100);
      setTimeout(() => { clearInterval(t); res(null); }, 15000);
    }));
    check(plan && plan.n === 5 && /Punctuation, medium \(few new hard questions left\)/.test(plan.label), "a planned Punctuation / Hard set moves to Medium and says so", plan);
    // Compliance V1: signing out removes the across-sets window.
    const before = await page.evaluate(() => localStorage.getItem("satprep:variety") !== null);
    await page.evaluate(() => { document.getElementById("acctSignOut").click(); });
    await page.waitForFunction(() => document.readyState === "complete" && !!document.getElementById("authScreen"), { timeout: 30000 }).catch(() => {});
    await sleep(1500);
    const after = await page.evaluate(() => localStorage.getItem("satprep:variety"));
    check(before && after === null, "signing out removes satprep:variety (compliance V1)", { before, after });
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|desmos/i.test(c)));
    check(errs.length === 0, "no console errors", errs);
  } catch (e) { check(false, "ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
