#!/usr/bin/env node
// How often the floating Submit/Next shows while the real buttons are off-screen,
// and whether it ever overlaps a control. 20 Reading and Writing + 20 math questions per size.
//   node tests/float-usefulness-test.js
const L = require("./lib");
const { check, info, sleep, BASE } = L;
(async () => {
  const totals = {};
  for (const [w, h, fs] of [[360, 640, "m"], [360, 640, "l"], [390, 844, "m"], [430, 900, "m"]]) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
    const log = L.instrument(page);
    await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((fs) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: fs })); localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 20 }, math: { topics: [], difficulty: "mixed", length: 20 } })); }, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    for (const sec of ["rw", "math"]) {
      await page.click(`.section-card[data-section=${sec}]`); await L.waitScreen(page, "quiz", 60000);
      const tag = `${w}x${h}-${fs}-${sec}`;
      const t = totals[tag] = { offscreen: 0, shown: 0, ctrlOverlap: 0, questionsWithAnyFloat: 0, questionsNeedingIt: 0 };
      for (let qi = 0; qi < 20; qi++) {
        await page.evaluate((qi) => { goToQuestion(qi); const q = currentQuestions[qi]; if (q._spr) { const i = document.getElementById("sprInput"); i.value = "5"; i.dispatchEvent(new Event("input")); } else selectOption(0); }, qi);
        const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        let any = false, need = false;
        for (let y = 0; y <= max; y += 50) {
          await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(40);
          const r = await page.evaluate(() => {
            const a = document.querySelector(".quiz-actions").getBoundingClientRect();
            const off = a.top >= innerHeight || a.bottom <= 0;
            const f = document.getElementById("floatAction");
            const shown = !f.hidden;
            let ctrl = false;
            if (shown) {
              const fr = f.getBoundingClientRect();
              for (const el of document.querySelectorAll("#quiz button:not(#floatAction), #quiz input, #quiz summary, #quiz a")) {
                if (el.closest("[hidden]")) continue;
                const r = el.getBoundingClientRect();
                if (r.width && !(r.right <= fr.left || r.left >= fr.right || r.bottom <= fr.top || r.top >= fr.bottom)) { ctrl = true; const ix = Math.min(r.right, fr.right) - Math.max(r.left, fr.left), iy = Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top); const rg = document.createRange(); rg.selectNodeContents(el); const txt = [...rg.getClientRects()].some(tr => Math.min(tr.right, fr.right) - Math.max(tr.left, fr.left) > 1 && Math.min(tr.bottom, fr.bottom) - Math.max(tr.top, fr.top) > 1); window.__ov = window.__ov || {}; const k = (el.id || el.className) + (txt ? " [its text/label covered]" : " [empty area only]"); window.__ov[k] = Math.max(window.__ov[k] || 0, Math.round(ix) + "x" + Math.round(iy)); }
              }
            }
            return { off, shown, ctrl };
          });
          if (r.off) { t.offscreen++; need = true; if (r.shown) { t.shown++; any = true; } }
          if (r.ctrl) t.ctrlOverlap++;
        }
        if (need) t.questionsNeedingIt++;
        if (any) t.questionsWithAnyFloat++;
      }
      info(`${tag} overlapped controls: ` + JSON.stringify(await page.evaluate(() => { const o = window.__ov || {}; window.__ov = {}; return o; })));
      info(`${tag}: real buttons off-screen at ${t.offscreen} scroll positions; floating button shown at ${t.shown} (${t.offscreen ? Math.round(100 * t.shown / t.offscreen) : 0}%); questions needing it ${t.questionsNeedingIt}/20, of which it appears at some point on ${t.questionsWithAnyFloat}; overlaps a control: ${t.ctrlOverlap}`);
      page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
    }
    check(log.errors.length === 0, `${w}x${h}-${fs}: no errors`, log.errors);
    await browser.close();
  }
  check(Object.values(totals).every(t => t.ctrlOverlap === 0), "floating button never overlaps a control", totals);
  process.exit(L.summary() ? 1 : 0);
})();
