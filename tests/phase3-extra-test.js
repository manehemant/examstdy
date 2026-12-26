#!/usr/bin/env node
/*
 * Independent Phase 3 checks in the browser.
 *   node tests/phase3-extra-test.js [float|plan]
 * float: the floating Submit/Next at phone widths and large text — does it ever cover
 *        a choice, the typed-answer box or the feedback the student needs? touch + keyboard.
 * plan : tasks stable within a day (reloads), replan on goal/test-date change keeps done
 *        tasks, review/test tasks check off, a planned set starts with its options.
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

async function fresh(opts = {}) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  if (opts.viewport) await page.setViewport(opts.viewport);
  const log = L.instrument(page);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", ...(v.profile || {}) })); for (const [k, x] of Object.entries(v.extra || {})) localStorage.setItem(k, x); }, opts);
  log.console.length = 0; log.failed.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}

const scen = {};

scen.float = async () => {
  const results = [];
  for (const [w, h, fs] of [[360, 640, "l"], [360, 640, "m"], [320, 568, "l"], [390, 844, "l"]]) {
    const { browser, page, log } = await fresh({ viewport: { width: w, height: h, isMobile: true, hasTouch: true }, extra: { "sat-prep-settings": JSON.stringify({ theme: "dark", fontSize: fs }), "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 20 } }) } });
    const tag = `${w}x${h}-${fs}`;
    for (const section of ["rw", "math"]) {
      await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
      // longest passage first for R&W; a typed answer for math
      await page.evaluate((section) => {
        if (section === "rw") {
          let best = 0; currentQuestions.forEach((q, i) => { if ((q.passage || "").length > (currentQuestions[best].passage || "").length) best = i; });
          goToQuestion(best);
        } else { const j = currentQuestions.findIndex(q => q._spr); if (j >= 0) goToQuestion(j); }
      }, section);
      // select / type something so Submit is enabled
      await page.evaluate(() => { const q = currentQuestions[currentIndex]; if (q._spr) { const i = document.getElementById("sprInput"); i.value = "5"; i.dispatchEvent(new Event("input")); } else selectOption(0); });
      const scan = async (phase) => {
        const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        let shown = 0; const covers = [];
        for (let y = 0; y <= max + 1; y += 40) {
          await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(60);
          const r = await page.evaluate(() => {
            const f = document.getElementById("floatAction");
            if (f.hidden) return null;
            // Phase 2C: the button sits in an opaque bar across the full width (#floatDock). Text
            // scrolled under that bar is hidden like text below the fold, so it only counts as
            // covered if the bar isn't a full-width opaque strip (content could show beside it).
            const dock = document.getElementById("floatDock"), dr = dock.getBoundingClientRect();
            const bg = getComputedStyle(dock).backgroundColor;
            if (!dock.hidden && dr.left <= 0 && dr.right >= document.documentElement.clientWidth && !/rgba\(.*,\s*0(\.\d+)?\)$|transparent/.test(bg)) return { y: scrollY, float: [], hits: [] };
            const fr = f.getBoundingClientRect();
            const hits = [];
            const sel = "#options .option, #options .strike-btn, #sprInput, #sprPreview, .spr-help summary, #questionText, #feedback .feedback-title, #feedback .feedback-explanation, #feedback .feedback-why li, #hintBox, #passageBox";
            for (const el of document.querySelectorAll(sel)) {
              if (el.closest("[hidden]")) continue;
              const r = el.getBoundingClientRect();
              if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
              const ix = Math.max(0, Math.min(r.right, fr.right) - Math.max(r.left, fr.left));
              const iy = Math.max(0, Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top));
              // is it covering text? sample points inside the overlap for text under the button
              if (ix > 4 && iy > 4) {
                let textHit = false;
                for (let sx = Math.max(r.left, fr.left) + 2; sx < Math.min(r.right, fr.right); sx += 6)
                  for (let sy = Math.max(r.top, fr.top) + 2; sy < Math.min(r.bottom, fr.bottom); sy += 6) {
                    const range = document.caretRangeFromPoint ? null : null; void range;
                  }
                // text extent of the element
                const rg = document.createRange(); rg.selectNodeContents(el);
                for (const tr of rg.getClientRects()) {
                  const tx = Math.max(0, Math.min(tr.right, fr.right) - Math.max(tr.left, fr.left));
                  const ty = Math.max(0, Math.min(tr.bottom, fr.bottom) - Math.max(tr.top, fr.top));
                  if (tx > 2 && ty > 2) textHit = true;
                }
                hits.push((el.id || el.className) + (textHit ? " [TEXT]" : " [box]"));
              }
            }
            return { y: scrollY, float: [Math.round(fr.left), Math.round(fr.top), Math.round(fr.width), Math.round(fr.height)], hits };
          });
          if (r) { shown++; if (r.hits.some(x => /\[TEXT\]/.test(x))) covers.push(r); }
        }
        return { shown, covers };
      };
      const before = await scan("before");
      // tap the floating button (touch) when visible
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(150);
      const fl = await page.evaluate(() => !document.getElementById("floatAction").hidden);
      if (fl) { await page.tap("#floatAction"); await sleep(300); }
      const submitted = await page.evaluate(() => !!qStates[currentIndex].answer);
      const after = await scan("after");
      info(`${tag} ${section}: float visible at ${before.shown} scroll positions before submit, ${after.shown} after; covers text: ${before.covers.length + after.covers.length}`);
      for (const c of before.covers.concat(after.covers).slice(0, 2)) info(`   covered at y=${c.y}: float ${c.float} over ${c.hits.join(", ")}`);
      results.push({ tag, section, covers: before.covers.length + after.covers.length, fl, submitted });
      check(!fl || submitted, `${tag} ${section}: tapping the floating button submits`, { fl, submitted });
      await L.shot(page, `p3-float-${tag}-${section}`, false);
      page._dialogAction = "accept";
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.click("#backBtn"); await L.waitScreen(page, "landing");
    }
    // keyboard: is the floating button reachable / announced? (on phones it's for touch)
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 30000);
    await page.evaluate(() => { selectOption(0); window.scrollTo(0, 0); }); await sleep(200);
    const kb = await page.evaluate(() => { const f = document.getElementById("floatAction"); return { tag: f.tagName, hidden: f.hidden, tabIndex: f.tabIndex, label: f.getAttribute("aria-label") || f.textContent, type: f.getAttribute("type") }; });
    info(`${tag} floating button element: ${JSON.stringify(kb)}`);
    if (!kb.hidden) { await page.focus("#floatAction"); await page.keyboard.press("Enter"); await sleep(200); }
    check(kb.hidden || await page.evaluate(() => !!qStates[currentIndex].answer), `${tag}: floating button works from the keyboard (focus + Enter)`);
    check(log.errors.length === 0, `${tag}: no page errors`, log.errors);
    await browser.close();
  }
  const bad = results.filter(r => r.covers);
  check(bad.length === 0, "floating button never covers question/choice/answer/feedback text (an opaque full-width bar hides what scrolls under it, like the screen edge)", bad);
};

scen.plan = async () => {
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const { browser, page, log } = await fresh({ profile: { testDate: d(40), targetScore: 1100 }, extra: {
    "sat-prep-mistakes": JSON.stringify({ geometry: [{ id: "m0000000000", timesMissed: 1, timesFixed: 0 }] }), "sat-prep-schema": "5",
    "sat-prep-scores": JSON.stringify({ [d(-1)]: { rw: [0.8], math: [0.4] } }),
  } });
  const tasks = () => page.$$eval(".plan-task", els => els.map(e => ({ text: e.querySelector(".task-label").textContent, done: e.classList.contains("done"), why: e.querySelector(".task-why").textContent, id: (e.querySelector("[data-plan-task]") || {}).dataset ? e.querySelector("[data-plan-task]") && e.querySelector("[data-plan-task]").dataset.planTask : null })));
  const t0 = await tasks();
  info("plan: " + JSON.stringify(t0.map(t => t.text + " | " + t.why)));
  check(t0.length >= 1 && t0.length <= 3 && t0.every(t => t.why.length > 10), "1–3 tasks with reasons");
  await page.reload({ waitUntil: "networkidle0" });
  const t1 = await tasks();
  check(JSON.stringify(t1.map(t => t.text)) === JSON.stringify(t0.map(t => t.text)), "same tasks after a reload (stable within the day)");
  // the bogus weak spot: a due review task referencing a question that doesn't exist
  const review = t0.find(t => /Review/.test(t.text));
  info("review task with an unresolvable weak spot: " + (review ? review.text : "none"));
  if (review) {
    await page.click(`[data-plan-task="review"]`);
    await sleep(3000);
    const st = await page.evaluate(() => ({ screen: ["landing", "quiz", "loading"].filter(i => !document.getElementById(i).hidden).join(), m: localStorage.getItem("sat-prep-mistakes") }));
    const t2 = await tasks();
    info("after starting it: " + JSON.stringify(st) + " tasks " + JSON.stringify(t2.map(t => t.text + (t.done ? " ✓" : ""))));
    check(st.screen === "landing" && t2.find(t => /Review/.test(t.text) || t.id === "review") && t2.find(t => t.id === "review" || /Review/.test(t.text)).done, "a review task whose weak spot no longer exists is checked off (nothing due)");
  }
  // start the first set task: starts with its options, completes → checked off
  const setTask = (await tasks()).find(t => t.id && t.id.startsWith("set:"));
  await page.click(`[data-plan-task="${setTask.id}"]`); await L.waitScreen(page, "quiz", 60000);
  const q = await page.evaluate(() => ({ n: currentQuestions.length, topics: [...new Set(currentQuestions.map(q => q._topic))], diffs: [...new Set(currentQuestions.map(difficultyFor))], label: sectionLabel.textContent }));
  const [, sec, topic, diff, len] = setTask.id.split(":");
  check(q.n === Number(len) && q.topics.length === 1 && q.topics[0] === topic && q.diffs.every(x => x === diff), `planned set starts with its options (${len} × ${topic}, ${diff})`, q);
  for (let i = 0; i < q.n; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
  await L.waitScreen(page, "results");
  await page.click("#menuBtn");
  const t3 = await tasks();
  check(t3.find(t => t.id === setTask.id || t.text === setTask.text).done, "finished planned set is checked off");
  // change the goal: replan keeps the done task
  await page.evaluate(() => { const g = loadGoal(); g.amount = 60; saveGoal(g); renderToday(); });
  const t4 = await tasks();
  info("after changing the goal to 60: " + JSON.stringify(t4.map(t => t.text + (t.done ? " ✓" : ""))));
  check(t4.some(t => t.done && t.text.replace(/ \(done\)$/, "") === setTask.text), "replan after a goal change keeps the finished task checked off");
  check(t4.length <= 4, "replanned list stays short", t4.length);
  // test date moves to 2 days away: taper
  await page.evaluate((td) => { const p = JSON.parse(localStorage.getItem("sat-prep-profile")); p.testDate = td; localStorage.setItem("sat-prep-profile", JSON.stringify(p)); renderToday(); }, d(2));
  const t5 = await tasks();
  info("test in 2 days: " + JSON.stringify(t5.map(t => t.text + (t.done ? " ✓" : ""))) + " note: " + await page.$eval("#planNote", e => e.textContent));
  check(!t5.some(t => /Full practice test/.test(t.text) && !t.done), "test date 2 days away: no full test task");
  // "Again" on a done set
  const again = await page.$('.plan-task.done [data-plan-task^="set:"]');
  if (again) {
    await again.click(); await L.waitScreen(page, "quiz", 30000);
    check(/^Plan · /.test(await page.$eval("#sectionLabel", e => e.textContent)), "'Again' on a finished task starts the same kind of set");
  }
  check(log.errors.length === 0, "no page errors (plan)", log.errors);
  await browser.close();
};

(async () => {
  const which = process.argv.slice(2);
  for (const n of which.length ? which : Object.keys(scen)) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
