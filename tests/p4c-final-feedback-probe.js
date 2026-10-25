#!/usr/bin/env node
// Tester's probe: after Submit on a phone, where is the feedback? Real reading
// questions (no fixture), touch emulation, at 360/390/430 wide; compares two
// builds (OLD_URL, NEW_URL). Prints, per build and width, how many of N
// questions show the feedback's heading on screen after Submit (no scrolling).
//   OLD_URL=http://127.0.0.1:5730/ NEW_URL=http://127.0.0.1:5600/ node tests/p4c-final-feedback-probe.js
const L = require("./lib");
const { info, sleep } = L;
const URLS = { old: process.env.OLD_URL || "http://127.0.0.1:5730/", new: process.env.NEW_URL || "http://127.0.0.1:5600/" };
const N = Number(process.env.N || 10);
(async () => {
  for (const [label, base] of Object.entries(URLS)) {
    for (const [w, h] of [[360, 640], [390, 844], [430, 900]]) {
      const { browser } = await L.launch();
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      await page.goto(base + "x").catch(() => {});
      await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); });
      await page.goto(base, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof showScreen === "function", { timeout: 30000 });
      await page.tap(".section-card[data-section=rw]");
      await L.waitScreen(page, "quiz", 60000);
      const res = [];
      for (let i = 0; i < N; i++) {
        const c = await page.evaluate(() => currentQuestions[currentIndex].correct);
        const opt = (await page.$$("#options .option"))[(c + 1) % 4];
        await opt.tap(); await sleep(150);
        // the student taps the visible Submit (floating bar or the real one)
        const target = await page.evaluate(() => { const vis = (e) => e && !e.hidden && e.getClientRects().length && e.getBoundingClientRect().bottom <= innerHeight && e.getBoundingClientRect().top >= 0; const f = document.getElementById("floatAction"); return vis(submitBtn) ? "#submitBtn" : (f && vis(f) ? "#" + f.id : "#submitBtn"); });
        await page.tap(target); await sleep(500);
        const fb = await page.evaluate(() => { const f = feedback.getBoundingClientRect(); const head = feedback.firstElementChild ? feedback.firstElementChild.getBoundingClientRect() : f; const bar = [...document.querySelectorAll("#floatDock")].find(e => !e.hidden && e.getClientRects().length); const barTop = bar ? bar.getBoundingClientRect().top : innerHeight; return { top: Math.round(f.top), headBottom: Math.round(head.bottom), barTop: Math.round(barTop), visibleHead: head.bottom <= barTop && head.top >= 0, explVisible: f.top < barTop - 80, passage: (currentQuestions[currentIndex].passage || "").length }; });
        res.push({ ...fb, target });
        await page.tap("#nextBtn").catch(async () => { await page.evaluate(() => nextBtn.click()); });
        await sleep(300);
        if (await page.evaluate(() => !document.getElementById("results").hidden)) break;
      }
      const seen = res.filter(r => r.visibleHead).length, expl = res.filter(r => r.explVisible).length;
      info(`${label} ${w}x${h}: feedback heading on screen after Submit in ${seen}/${res.length}; at least 80px of feedback visible in ${expl}/${res.length}; ${JSON.stringify(res.map(r => [r.top, r.barTop, r.target.replace("#", "")]))}`);
      await page.screenshot({ path: `${L.SHOTS}/p4c-final-feedback-${label}-${w}.png` });
      await browser.close();
    }
  }
})();
