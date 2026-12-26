#!/usr/bin/env node
/* Tester helper (no-easy, 25bbcb7): a pre-floor pack state built on the PRODUCTION
   build (9b31e0e) through its UI, for JEE Main and NEET: a chapter set at Easy (the
   select still has Easy there) answered all wrong (missed easy weak spots), a saved
   practice choice, today's plan. Writes every xp.* / sat-prep-* key to a temp copy
   ($TMPDIR/no-easy-old-pack-state.json, or CAPTURE_OUT), never over the tracked
   tests/fixtures/no-easy-old-pack-state.json: to refresh the fixture, review the copy
   and move it there by hand (tester 2026-11-30).
   BASE_URL=http://127.0.0.1:5542/ node tests/no-easy-capture-pack-state.js */
const fs = require("fs"); const os = require("os"); const path = require("path");
const OUT = process.env.CAPTURE_OUT || path.join(os.tmpdir(), "no-easy-old-pack-state.json");
const L = require("./lib"); const { sleep } = L;
async function answerAllWrong(page) {
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(() => { const s = RUNNER.state(); return s ? { i: s.index, n: s.questions.length } : null; });
    if (!st) break;
    await page.evaluate(() => {
      const s = RUNNER.state(); const q = s.questions[s.index];
      const inp = document.querySelector("#pfOptions input[type=text], #pfOptions input[inputmode], #pfOptions #sprInput");
      if (inp) { inp.value = "98765"; inp.dispatchEvent(new Event("input", { bubbles: true })); return; }
      const opts = [...document.querySelectorAll("#pfOptions .option")];
      const c = Array.isArray(q.correct) ? q.correct[0] : q.correct;
      const pick = opts.findIndex((o, k) => k !== c);
      if (opts[pick]) opts[pick].click();
    });
    await sleep(100);
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); if (b && !b.disabled && b.offsetParent) b.click(); });
    await sleep(150);
    const done = await page.evaluate(() => { const r = document.getElementById("pfResults"); return r && !r.hidden; });
    if (done) break;
    await page.evaluate(() => { const b = document.getElementById("pfNext"); if (b && b.offsetParent) b.click(); });
    await sleep(150);
    if (await page.evaluate(() => { const r = document.getElementById("pfResults"); return r && !r.hidden; })) break;
  }
}
(async () => {
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  const summary = {};
  for (const id of ["jee-main", "neet"]) {
    await page.goto(L.BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 }).catch(async () => { await L.clickVisible(page, "[data-eh-pick], #ehPick"); });
    await page.click(`.exam-option[data-exam="${id}"]`);
    await page.waitForFunction((x) => RUNNER.pack() && RUNNER.pack().id === x && document.querySelector("[data-pf-choose]"), { timeout: 30000 }, id);
    const key = await page.$eval("[data-pf-choose]", b => b.dataset.pfChoose);
    await page.click(`[data-pf-choose="${key}"]`);
    await page.select(`[data-pf-diff="${key}"]`, "easy");
    await page.click(`[data-pf-start="${key}"]`);
    await page.waitForFunction(() => RUNNER.state(), { timeout: 20000 });
    const lv = await page.evaluate((pid) => RUNNER.state().questions.map(q => (q._levels || {})[pid]), id);
    await answerAllWrong(page);
    await page.evaluate(() => { const b = document.getElementById("pfHome"); if (b) b.click(); });
    await sleep(500);
    summary[id] = { series: key, levels: lv };
  }
  const state = await page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(xp\.|sat-prep-)/.test(k)) o[k] = localStorage.getItem(k); } return o; });
  fs.writeFileSync(OUT, JSON.stringify(state, null, 1));
  summary.out = OUT;
  summary.keys = Object.keys(state).filter(k => /^xp\./.test(k));
  summary.mistakes = Object.fromEntries(Object.entries(state).filter(([k]) => /mistakes/.test(k)).map(([k, v]) => [k, Object.values(JSON.parse(v)).flat().length]));
  summary.errors = log.errors;
  console.log(JSON.stringify(summary, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
