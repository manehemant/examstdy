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
  // Phase 2C: the floating control is an opaque bar across the bottom edge. It
  // overlaps controls only in the sense that the page scrolls under it, like
  // under a browser toolbar, so the old "never overlaps a control" count (which
  // measured the bar's rectangle against whatever is scrolled beneath it) is
  // reported above for information only. What must hold is checked below.
  info("overlap counts (information only, the bar is opaque): " + JSON.stringify(Object.fromEntries(Object.entries(totals).map(([k, t]) => [k, t.ctrlOverlap]))));
  check(Object.values(totals).every(t => t.questionsNeedingIt === 0 || t.questionsWithAnyFloat === t.questionsNeedingIt), "the bar appears on every question whose real buttons can scroll off-screen", totals);

  // A tap at every point of every visible answer choice selects that choice.
  // At each scroll position, every on-screen point of every choice (2-px grid
  // on the right-hand third, where the old floating button sat; 8-px grid
  // elsewhere) must hit the choice itself; the only other possibility is the
  // opaque bar (full width, nothing showing beside or through it). Real touch
  // taps are then made on the right-hand edge of every visible choice.
  for (const [w, h, fs, theme] of [[360, 640, "l", "light"], [360, 640, "m", "dark"], [320, 568, "l", "dark"], [390, 844, "l", "light"]]) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
    const log = L.instrument(page);
    await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((fs, theme) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme, fontSize: fs })); localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 10 }, math: { topics: [], difficulty: "mixed", length: 10 } })); }, fs, theme);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const tag = `${w}x${h}-${fs}-${theme}`;
    let pointsChecked = 0, wrongHits = [], tapsMade = 0, tapsWrong = [], dockBad = [];
    for (const sec of ["rw", "math"]) {
      await page.click(`.section-card[data-section=${sec}]`); await L.waitScreen(page, "quiz", 60000);
      for (let qi = 0; qi < 10; qi++) {
        const isChoice = await page.evaluate((qi) => { goToQuestion(qi); const q = currentQuestions[qi]; if (q._spr) return false; selectOption(0); return true; }, qi);
        if (!isChoice) continue;
        const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        for (let y = 0; y <= max + 1; y += 60) {
          await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(50);
          const r = await page.evaluate(() => {
            const dock = document.getElementById("floatDock");
            const dr = dock.hidden ? null : dock.getBoundingClientRect();
            const out = { checked: 0, wrong: [], dock: null, tapPoints: [] };
            if (dr) {
              const bg = getComputedStyle(dock).backgroundColor;
              const opaque = !/rgba\(.*,\s*0(\.\d+)?\)$/.test(bg) && bg !== "transparent";
              out.dock = { left: Math.round(dr.left), right: Math.round(dr.right), bottom: Math.round(dr.bottom), vw: document.documentElement.clientWidth, vh: innerHeight, opaque, bg };
            }
            document.querySelectorAll("#options .option").forEach((el, i) => {
              const r = el.getBoundingClientRect();
              // Points outside the rounded corners aren't part of the choice's shape.
              const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
              const inShape = (x, y) => {
                const cx = x < r.left + rad ? r.left + rad : x > r.right - rad ? r.right - rad : x;
                const cy = y < r.top + rad ? r.top + rad : y > r.bottom - rad ? r.bottom - rad : y;
                return (x - cx) ** 2 + (y - cy) ** 2 <= (rad - 1) ** 2 || (cx === x || cy === y);
              };
              const top = Math.max(0, r.top + 1), bottom = Math.min(innerHeight - 1, r.bottom - 1);
              if (bottom <= top) return;
              const xs = [];
              for (let x = r.left + 1; x < r.right - 1; x += (x > r.left + r.width * 2 / 3 ? 2 : 8)) xs.push(x);
              xs.push(r.right - 2);
              for (const x of xs) for (let yy = top; yy <= bottom; yy += 4) {
                if (!inShape(x, yy)) continue;
                const hit = document.elementFromPoint(x, yy);
                out.checked++;
                if (hit && hit.closest(".option") === el) continue;
                if (dr && hit && hit.closest("#floatDock") && yy >= dr.top - 1) continue;
                out.wrong.push({ i, x: Math.round(x), y: Math.round(yy), hit: hit ? (hit.id || hit.className || hit.tagName) : null });
              }
              // a real tap on the right-hand edge, where the old button could sit
              const ty = dr ? Math.min(bottom, dr.top - 2) : bottom;
              if (ty > top) out.tapPoints.push({ i, x: Math.round(r.right - 6), y: Math.round((top + ty) / 2) });
              if (ty - 3 > top) out.tapPoints.push({ i, x: Math.round(r.right - rad - 2), y: Math.round(ty - 3) });
            });
            return out;
          });
          pointsChecked += r.checked;
          wrongHits.push(...r.wrong.slice(0, 3).map(x => ({ tag, sec, qi, scroll: y, ...x })));
          if (r.dock && !(r.dock.left <= 0 && r.dock.right >= r.dock.vw && r.dock.bottom >= r.dock.vh - 1 && r.dock.opaque)) dockBad.push({ tag, sec, qi, ...r.dock });
          for (const p of r.tapPoints) {
            if (p.y < 0 || p.y >= h) continue;
            await page.touchscreen.tap(p.x, p.y); await sleep(30);
            tapsMade++;
            const st = await page.evaluate(() => ({ sel: qStates[currentIndex].selected, answered: !!qStates[currentIndex].answer }));
            if (st.answered || st.sel !== p.i) { tapsWrong.push({ tag, sec, qi, scroll: y, ...p, ...st }); if (st.answered) break; }
          }
        }
      }
      page._dialogAction = "accept"; await page.evaluate(() => window.scrollTo(0, 0)); await page.click("#backBtn"); await L.waitScreen(page, "landing");
    }
    info(`${tag}: ${pointsChecked} on-screen choice points checked, ${tapsMade} real taps on choices' right-hand edges`);
    check(wrongHits.length === 0, `${tag}: every on-screen point of every choice is the choice (or the opaque bar)`, wrongHits.slice(0, 5));
    check(tapsWrong.length === 0, `${tag}: a tap on a choice always selects that choice and never submits`, tapsWrong.slice(0, 5));
    check(dockBad.length === 0, `${tag}: the bar is opaque and spans the full width at the bottom`, dockBad.slice(0, 3));
    check(log.errors.length === 0, `${tag}: no errors`, log.errors);
    await browser.close();
  }

  // The gutter: at the bottom of the page, after submitting, the end of the
  // feedback scrolls fully above the bar.
  {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true });
    await page.goto(BASE + "x", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: "l" })); });
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
    await page.evaluate(() => { selectOption(0); handleSubmit(); window.scrollTo(0, document.documentElement.scrollHeight); }); await sleep(300);
    const g = await page.evaluate(() => {
      const dock = document.getElementById("floatDock");
      const fb = document.getElementById("feedback").getBoundingClientRect();
      return { dockShown: !dock.hidden, dockTop: dock.hidden ? innerHeight : dock.getBoundingClientRect().top, feedbackBottom: fb.bottom };
    });
    check(g.feedbackBottom <= g.dockTop + 1, "360px: at the bottom of the page the feedback ends above the bar (gutter)", g);
    // keyboard: Tab reaches the bar's button, and Enter on it acts like the real button
    await page.evaluate(() => { nextQuestion(); selectOption(1); window.scrollTo(0, 0); }); await sleep(300);
    const shown = await page.evaluate(() => !document.getElementById("floatAction").hidden);
    if (shown) {
      await page.focus("#floatAction"); await page.keyboard.press("Enter"); await sleep(200);
      check(await page.evaluate(() => !!qStates[currentIndex].answer), "360px: the bar's button is focusable and Enter submits");
    } else info("bar not shown at the top of this question (its Submit was on screen)");
    await browser.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
