#!/usr/bin/env node
/*
 * Tester's final check: exponents (x^2 -> superscript via mathHtml) on phones and
 * desktop. Every math question whose stem, choices or explanation has a caret is
 * rendered at 360x640, 390x844 and 1280x800 (touch emulation on phones): no raw
 * "^" in the stem, the choices, the feedback, the results review; superscripts
 * present; no choice wider than its column; no horizontal page scroll.
 * Screenshots of the longest ones: tests/screenshots/p4c-final-exp-<w>-<n>.png
 *   node tests/p4c-final-exponent-test.js      (BASE_URL, default 127.0.0.1:5500)
 */
const L = require("./lib");
const { check, info, sleep } = L;
(async () => {
  const sizes = [[360, 640, true], [390, 844, true], [1280, 800, false]];
  for (const [w, h, touch] of sizes) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: touch, hasTouch: touch });
    const log = L.instrument(page);
    await page.goto(L.BASE + "x").catch(() => {});
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); });
    await page.goto(L.BASE, { waitUntil: "networkidle0" });
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz", 60000);
    const total = await page.evaluate(() => sectionData.math.questions.filter(q => [q.question, q.explanation].concat(q.options || []).some(t => t && t.includes("^"))).length);
    // all caret questions, in chunks of 10 per "set"
    const bad = [], overflow = [], noSup = [];
    let shots = 0;
    const N = Number(process.env.N || (w === 390 ? 100000 : 400));
    for (let start = 0; start < Math.min(total, N); start += 10) {
      const res = await page.evaluate((start) => {
        const list = sectionData.math.questions.filter(q => [q.question, q.explanation].concat(q.options || []).some(t => t && t.includes("^")));
        // longest-first so the screenshots get the hardest cases
        list.sort((a, b) => (b.question.length + (b.options || []).join("").length) - (a.question.length + (a.options || []).join("").length));
        const chunk = list.slice(start, start + 10);
        currentQuestions = chunk.map(q => ({ ...q }));
        qStates = currentQuestions.map(newQState); currentIndex = -1;
        const out = [];
        chunk.forEach((q, i) => {
          goToQuestion(i);
          const vis = (sel) => { const e = document.querySelector(sel); return e ? e.innerText : ""; };
          const stem = vis("#questionText"), opts = vis("#options");
          // answer (wrong) to show feedback
          if (q._spr) { const inp = document.getElementById("sprInput"); inp.value = "99999"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
          else selectOption((q.correct + 1) % 4);
          handleSubmit();
          const fb = vis("#feedback");
          const vw = document.documentElement.clientWidth;
          const wide = [...document.querySelectorAll("#options .option, #questionText, #feedback")].filter(e => e.getBoundingClientRect().right > vw + 1 || e.scrollWidth > e.clientWidth + 2).map(e => e.className || e.id);
          const sups = document.querySelectorAll("#questionText sup.exp, #options sup.exp, #feedback sup.exp").length;
          out.push({ id: q._id, caret: /\^/.test(stem + opts + fb), wide, sups, scrollX: document.documentElement.scrollWidth > vw, sample: (stem + " | " + opts).replace(/\s+/g, " ").slice(0, 160) });
        });
        return out;
      }, start).catch(async (e) => {
        // submitAnswer may not exist: fall back to clicking
        return [{ id: "err", caret: false, wide: [], sups: 1, err: String(e) }];
      });
      for (const r of res) {
        if (r.err) { bad.push(r); continue; }
        if (r.caret) bad.push(r);
        if (r.wide.length || r.scrollX) overflow.push(r);
        if (!r.sups) noSup.push(r);
      }
      if (start < 30) { await page.evaluate(() => goToQuestion(0)); await sleep(200); await L.shot(page, `p4c-final-exp-${w}-${shots++}`, false); }
    }
    info(`${w}x${h}: ${Math.min(total, N)} of ${total} caret questions rendered`);
    check(bad.length === 0, `${w}px: no raw caret in stem, choices or feedback`, bad.slice(0, 5));
    check(overflow.length === 0, `${w}px: nothing wider than the screen / its box`, overflow.slice(0, 5));
    check(noSup.length === 0, `${w}px: every caret question shows superscripts`, noSup.slice(0, 5));
    // results review of a normal set with exponents
    await page.evaluate(() => {
      const list = sectionData.math.questions.filter(q => !q._spr && [q.question].concat(q.options).some(t => t.includes("^"))).slice(0, 10);
      currentQuestions = list.map(q => ({ ...q })); qStates = currentQuestions.map(newQState); currentIndex = -1; goToQuestion(0);
    });
    for (let i = 0; i < 10; i++) { await L.answer(page, i % 2 === 0); await sleep(150); await page.evaluate(() => document.getElementById("nextBtn").click()); await sleep(150); }
    await L.waitScreen(page, "results").catch(() => {});
    await page.evaluate(() => document.querySelectorAll("#results details").forEach(d => d.open = true));
    await sleep(500);
    const rv = await page.evaluate(() => ({ caret: (document.getElementById("results").innerText.match(/.{0,15}\^.{0,15}/g) || []).slice(0, 5), sups: document.querySelectorAll("#results sup.exp").length, scrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth }));
    check(rv.caret.length === 0 && rv.sups > 0 && !rv.scrollX, `${w}px: results review shows superscripts, no raw caret, no horizontal scroll`, rv);
    await L.shot(page, `p4c-final-exp-${w}-results`, false);
    check(log.errors.length === 0, `${w}px: no page errors`, log.errors.slice(0, 3));
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
