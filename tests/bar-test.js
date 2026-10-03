#!/usr/bin/env node
/*
 * Phase 2C floating Submit/Next bar on phones.
 *   node tests/bar-test.js
 * - every visible point of a choice (above the bar) belongs to the choice
 * - at the end of scrolling, feedback / explanation / typed-answer preview end above the bar
 * - the gutter equals the bar's real height (incl. large text)
 * - keyboard: Tab reaches the bar, Enter works; a focused choice scrolls clear of the bar
 * - update banner: bar steps aside; a full-test module too
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

(async () => {
  for (const [w, h, fs, theme] of [[360, 640, "m", "light"], [360, 640, "l", "dark"], [320, 568, "l", "light"], [430, 900, "m", "dark"]]) {
    const tag = `${w}x${h}-${fs}`;
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
    const log = L.instrument(page);
    await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((fs, theme) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize: fs })); localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 20 }, math: { topics: [], difficulty: "mixed", length: 20 } })); }, fs, theme);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    let tapBad = 0, tapPts = 0, endHidden = [], shownAt = 0, gutterBad = [];
    for (const sec of ["rw", "math"]) {
      await page.click(`.section-card[data-section=${sec}]`); await L.waitScreen(page, "quiz", 60000);
      for (let qi = 0; qi < 8; qi++) {
        await page.evaluate((qi) => { goToQuestion(qi); const q = currentQuestions[qi]; if (q._spr) { const i = document.getElementById("sprInput"); i.value = "3 1/2"; i.dispatchEvent(new Event("input")); } else selectOption(0); }, qi);
        // scan scroll positions before submitting
        const scan = async () => {
          const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
          for (let y = 0; y <= max + 40; y += 45) {
            await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(30);
            const r = await page.evaluate(() => {
              const dock = document.getElementById("floatDock");
              const shown = !dock.hidden;
              const top = shown ? dock.getBoundingClientRect().top : innerHeight;
              let bad = 0, pts = 0;
              for (const el of document.querySelectorAll("#options .option")) {
                const b = el.getBoundingClientRect();
                for (let x = b.left + 3; x < b.right - 2; x += 14) for (let yy = Math.max(b.top + 2, 0); yy < Math.min(b.bottom - 1, top - 1); yy += 10) {
                  pts++; const hit = document.elementFromPoint(x, yy); if (hit && hit.closest("#floatDock")) bad++; // a tap on a choice's visible part must never reach the bar (rounded corners land on the row wrapper, which is harmless)
                }
              }
              return { shown, bad, pts, dockH: shown ? dock.getBoundingClientRect().height : 0, gutter: parseFloat(getComputedStyle(document.getElementById("quiz")).paddingBottom) };
            });
            if (r.shown) { shownAt++; if (r.dockH > r.gutter + 1) gutterBad.push({ dockH: r.dockH, gutter: r.gutter }); }
            tapBad += r.bad; tapPts += r.pts;
          }
        };
        await scan();
        // end of scrolling before submit: preview/spr help visible above the bar?
        const endCheck = async (what) => {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(150);
          return page.evaluate((what) => {
            const dock = document.getElementById("floatDock");
            const top = !dock.hidden ? dock.getBoundingClientRect().top : innerHeight;
            const els = what === "pre" ? ["#sprPreview", "#options .option:last-of-type", ".spr-help summary"] : ["#feedback", ".feedback-explanation", ".feedback-why", "#feedback .feedback-tip"];
            return els.map(s => document.querySelector(s)).filter(e => e && !e.closest("[hidden]") && e.getBoundingClientRect().height).map(e => ({ s: e.id || e.className, bottom: Math.round(e.getBoundingClientRect().bottom), top: Math.round(top), hidden: e.getBoundingClientRect().bottom > top + 1 })).filter(x => x.hidden);
          }, what);
        };
        endHidden.push(...(await endCheck("pre")).map(x => ({ ...x, when: "before submit", sec, qi })));
        await page.evaluate(() => { const q = currentQuestions[currentIndex]; if (q._spr) { const i = document.getElementById("sprInput"); i.value = q.answers[0]; i.dispatchEvent(new Event("input")); } });
        await page.evaluate(() => document.getElementById("submitBtn").click()); await sleep(100);
        await scan();
        endHidden.push(...(await endCheck("post")).map(x => ({ ...x, when: "after submit", sec, qi })));
      }
      // keyboard: Tab to the bar, Enter
      await page.evaluate(() => { const j = currentQuestions.findIndex((q, i) => !qStates[i].answer && !q._spr); goToQuestion(j); selectOption(1); window.scrollTo(0, 0); }); await sleep(200);
      const bar = await page.evaluate(() => !document.getElementById("floatDock").hidden);
      if (bar) {
        await page.focus("#floatAction"); await page.keyboard.press("Enter"); await sleep(150);
        check(await page.evaluate(() => !!qStates[currentIndex].answer), `${tag} ${sec}: bar submits from the keyboard`);
      }
      const tabOrder = await page.evaluate(() => { const b = document.getElementById("floatAction"); return b.tabIndex; });
      check(tabOrder === 0, `${tag} ${sec}: bar button is in the Tab order`, tabOrder);
      // focused choice scrolls clear of the bar
      await page.evaluate(() => { const j = currentQuestions.findIndex((q, i) => !qStates[i].answer && !q._spr); if (j >= 0) goToQuestion(j); window.scrollTo(0, 0); }); await sleep(150);
      const clear = await page.evaluate(async () => {
        const opts = [...document.querySelectorAll("#options .option")]; const last = opts[opts.length - 1]; if (!last) return null;
        last.focus(); await new Promise(r => setTimeout(r, 300));
        const dock = document.getElementById("floatDock"); const top = !dock.hidden ? dock.getBoundingClientRect().top : innerHeight;
        return { bottom: Math.round(last.getBoundingClientRect().bottom), top: Math.round(top) };
      });
      if (clear) check(clear.bottom <= clear.top + 1, `${tag} ${sec}: a focused last choice is scrolled clear of the bar`, clear);
      page._dialogAction = "accept"; await page.click("#backBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
    }
    info(`${tag}: bar shown at ${shownAt} scroll positions; ${tapPts} tap points on visible parts of choices, ${tapBad} not the choice`);
    check(tapBad === 0, `${tag}: no visible point of a choice reaches the bar`, tapBad);
    check(endHidden.length === 0, `${tag}: at the end of scrolling, feedback / explanation / typed-answer preview end above the bar`, endHidden.slice(0, 4));
    check(gutterBad.length === 0, `${tag}: bottom gutter ≥ bar height`, gutterBad.slice(0, 2));
    // update banner: forced on the quiz screen
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz");
    await page.evaluate(() => { selectOption(0); window.scrollTo(0, 0); document.body.classList.add("has-update-banner"); syncFloatAction(); });
    check(await page.evaluate(() => document.getElementById("floatDock").hidden || getComputedStyle(document.getElementById("floatDock")).display === "none"), `${tag}: bar steps aside for the update banner`);
    await page.evaluate(() => { document.body.classList.remove("has-update-banner"); syncFloatAction(); });
    await L.shot(page, `p2c-bar-${tag}`, false);
    check(log.errors.length === 0, `${tag}: no page errors`, log.errors);
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
