#!/usr/bin/env node
/*
 * Cross-browser smoke test of the desktop layout in Firefox and WebKit (Playwright).
 * Playwright isn't a dependency of tests/ (it's large); point PLAYWRIGHT at an install:
 *   PLAYWRIGHT=/path/to/node_modules/playwright BASE_URL=http://127.0.0.1:5500/ node tests/xbrowser-test.js
 * At 1280x800 (and 1024x768, 800x1000, 390x844): landing dashboard columns, an R&W split
 * question (panes scroll, page doesn't, Submit on screen), answer + feedback in the pane,
 * a math figure, the reference side panel, results, no page errors. Screenshots xb-*.
 */
const path = require("path");
const pw = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const SHOTS = path.join(__dirname, "screenshots");
let pass = 0, fail = 0; const fails = [];
const check = (c, n, d) => { if (c) { pass++; console.log("  PASS " + n); } else { fail++; fails.push(n); console.log("  FAIL " + n + (d !== undefined ? "  " + JSON.stringify(d).slice(0, 600) : "")); } };

async function run(name, vp) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } });
  // Phase 4c: the app needs an account; the mock backend's test hook signs in (see tests/lib.js).
  // SAT as offered and opened at the root (paused since 2026-12-08: tests/lib.js's exam: "sat" and paused: false).
  await ctx.addInitScript(() => { window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", exam: "sat", paused: false }; });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e)));
  page.on("console", m => { if (m.type() === "error" && !/favicon|404|desmos/i.test(m.text())) errors.push("console: " + m.text()); });
  await page.route(/desmos\.com/, r => r.abort());
  await page.goto(BASE + "x").catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200 })); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  const tag = `${name}-${vp.join("x")}`;
  const dash = await page.evaluate(() => { const m = document.querySelector(".dash-main"), s = document.querySelector(".dash-side"); if (!m || !s) return null; const a = m.getBoundingClientRect(), b = s.getBoundingClientRect(); return { sideBySide: b.left >= a.right - 1, scrollX: document.documentElement.scrollWidth > innerWidth }; });
  if (vp[0] >= 1024) check(dash && dash.sideBySide && !dash.scrollX, `${tag}: dashboard in two columns, no horizontal scroll`, dash);
  else check(dash && !dash.scrollX, `${tag}: landing, no horizontal scroll`, dash);
  await page.screenshot({ path: path.join(SHOTS, `xb-${tag}-landing.png`) });
  await page.click(".section-card[data-section=rw]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 });
  await page.evaluate(() => { const qs = sectionData.reading.questions; let q = qs[0]; for (const x of qs) if ((x.passage || "").length > (q.passage || "").length) q = x; q = { ...q, passage: q.passage + "\n\n" + q.passage + "\n\n" + q.passage }; currentQuestions[0] = q; qStates[0] = newQState(q); renderQuestion(); });
  await page.waitForTimeout(300);
  const q = await page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1; };
    const top = (sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(); return r.width ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null; };
    return { pageScroll: document.scrollingElement.scrollHeight > innerHeight + 1, scrollX: document.scrollingElement.scrollWidth > innerWidth, split: getComputedStyle(questionCard).display, stimScroll: stimulusPane.scrollHeight > stimulusPane.clientHeight, submit: vis(submitBtn), back: top("#backBtn"), tools: top(".q-tools"), nav: top("#navToggle"), emptyStim: stimulusPane.getBoundingClientRect().height };
  });
  if (vp[0] >= 768) check(!q.pageScroll && !q.scrollX && q.submit, `${tag}: quiz is a fixed screen (no page scroll), Submit on screen`, q);
  else check(!q.scrollX, `${tag}: phone quiz scrolls as one column, no horizontal scroll`, q);
  if (vp[0] >= 1024) check(q.split === "grid" && q.stimScroll, `${tag}: passage | question split, passage pane scrolls`, q);
  if (vp[0] >= 768) check(q.back && q.back[1] < 60 && q.tools && q.tools[1] < 60 && q.nav && q.nav[1] > vp[1] - 70, `${tag}: Menu and tools in the top bar, navigator in the bottom bar`, q);
  await page.mouse.move(vp[0] * 0.25, vp[1] / 2); await page.mouse.wheel(0, 500); await page.waitForTimeout(400);
  const sc = await page.evaluate(() => ({ stim: stimulusPane.scrollTop, win: scrollY }));
  if (vp[0] >= 1024) check(sc.stim > 0 && sc.win === 0, `${tag}: wheel over the passage scrolls only the passage`, sc);
  await page.screenshot({ path: path.join(SHOTS, `xb-${tag}-rw.png`) });
  if (vp[0] >= 1024) {
    // drag-select in the passage (the click-to-focus must not cancel it), then Space must scroll, not pick a choice
    await page.evaluate(() => { stimulusPane.scrollTop = 0; });
    const b = await page.evaluate(() => { const r = document.getElementById("passageBox").getBoundingClientRect(); return [r.left + 5, r.top + 12, r.right - 20, r.top + 140]; });
    await page.mouse.move(b[0], b[1]); await page.mouse.down(); await page.mouse.move(b[2], b[3], { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(250);
    const sel = await page.evaluate(() => String(getSelection()).length);
    check(sel > 80, `${tag}: drag-select in the passage works`, sel);
    await page.mouse.click(b[0] + 20, b[1] + 40); await page.waitForTimeout(150);
    await page.keyboard.press("Space"); await page.waitForTimeout(300);
    const sp = await page.evaluate(() => ({ stim: stimulusPane.scrollTop, sel: qStates[currentIndex].selected, focus: document.activeElement.id }));
    check(sp.stim > 0 && sp.sel === null, `${tag}: click in the passage, Space scrolls it and picks no choice`, sp);
    await page.evaluate(() => { stimulusPane.scrollTop = 0; getSelection().removeAllRanges(); });
  }
  const c = await page.evaluate(() => currentQuestions[currentIndex].correct);
  await page.locator("#options .option").nth((c + 1) % 4).click();
  await page.click("#submitBtn"); await page.waitForTimeout(400);
  const fb = await page.evaluate(() => { const f = feedback.getBoundingClientRect(); return { shown: !feedback.hidden, inView: f.top < innerHeight - 70 && f.bottom > 60, next: !nextBtn.hidden && nextBtn.getBoundingClientRect().bottom <= innerHeight }; });
  check(fb.shown && fb.inView && fb.next, `${tag}: feedback in view, Next on screen`, fb);
  await page.screenshot({ path: path.join(SHOTS, `xb-${tag}-feedback.png`) });
  // A question without a passage at 768–1023: no empty stimulus pane (uses :has())
  await page.evaluate(() => { const q = sectionData.reading.questions.find(x => !x.passage) || sectionData.writing && sectionData.writing.questions.find(x => !x.passage); if (q) { currentQuestions[1] = { ...q }; qStates[1] = newQState(q); } goToQuestion(1); });
  await page.waitForTimeout(200);
  const np = await page.evaluate(() => ({ passage: !!currentQuestions[currentIndex].passage, stimH: Math.round(stimulusPane.getBoundingClientRect().height), qTop: Math.round(questionText.getBoundingClientRect().top) }));
  if (!np.passage && vp[0] >= 768) check(np.stimH === 0, `${tag}: a question without a passage has no empty passage pane`, np);
  await page.click("#backBtn").catch(() => {});
  page.once("dialog", d => d.accept());
  await page.waitForTimeout(300);
  if (await page.evaluate(() => !document.getElementById("quiz").hidden)) { await page.evaluate(() => showScreen("landing")); }
  await page.click(".section-card[data-section=math]");
  await page.waitForFunction(() => !document.getElementById("quiz").hidden, null, { timeout: 60000 });
  await page.evaluate(() => { const q = sectionData.math.questions.find(x => x.fig && x.fig.type === "xy" && !x._spr); currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); });
  if (vp[0] >= 768) {
    await page.click("#refBtn"); await page.waitForTimeout(400);
    const rp = await page.evaluate(() => { const p = refPanel.getBoundingClientRect(), qc = questionCard.getBoundingClientRect(); return { open: !refPanel.hidden, overlap: qc.right > p.left + 1 && qc.left < p.right - 1, w: Math.round(p.width), qc: Math.round(qc.width) }; });
    check(rp.open && !rp.overlap, `${tag}: reference side panel beside the question`, rp);
    await page.screenshot({ path: path.join(SHOTS, `xb-${tag}-math-ref.png`) });
  }
  check(errors.length === 0, `${tag}: no page errors`, errors);
  await browser.close();
}

(async () => {
  for (const name of ["firefox", "webkit"]) {
    console.log("\n== " + name + " ==");
    for (const vp of [[1280, 800], [1024, 768], [800, 1000], [390, 844]]) {
      try { await run(name, vp); } catch (e) { check(false, `${name} ${vp.join("x")} crashed`, String(e.message || e).slice(0, 400)); }
    }
  }
  console.log(`\n${pass} passed, ${fail} failed`); fails.forEach(f => console.log("  - " + f));
  process.exit(fail ? 1 : 0);
})();
