#!/usr/bin/env node
// Update banner placement: only on menu/results/onboarding; never covers content when scrolled to the bottom.
const L = require("./lib");
const { check, info, sleep, BASE } = L;
(async () => {
  const { browser } = await L.launch();
  for (const [w, h] of [[360, 640], [430, 900], [1280, 800]]) for (const fs of ["s", "m", "l"]) {
    const tag = `${w}x${h}-${fs}`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
    const log = L.instrument(page);
    await page.goto(BASE + "probe", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((fs) => { localStorage.clear(); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: fs })); }, fs);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    const fake = () => page.evaluate(() => showUpdateBanner({ postMessage() {} }));
    const measure = async (screenName) => {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await sleep(700);
      return page.evaluate((screenName) => {
        const b = document.getElementById("updateBanner");
        const shown = !b.hidden;
        const br = b.getBoundingClientRect();
        const scr = document.getElementById(screenName);
        // lowest visible interactive or text element on the screen
        let lowest = null;
        for (const el of scr.querySelectorAll("button, summary, input, p, .section-card, .chart-legend, .mb-topic, .review-details")) {
          if (el.closest("[hidden]")) continue;
          const r = el.getBoundingClientRect(); if (!r.height) continue;
          if (!lowest || r.bottom > lowest.r.bottom) lowest = { r, n: el.tagName + "." + el.className + "#" + el.id };
        }
        return { shown, bannerTop: Math.round(br.top), lowestBottom: lowest && Math.round(lowest.r.bottom), lowest: lowest && lowest.n, covered: shown && lowest && lowest.r.bottom > br.top };
      }, screenName);
    };
    // onboarding
    await fake();
    let m = await measure("onboarding");
    check(m.shown && !m.covered, `${tag} onboarding: banner shown, content clear when scrolled to bottom`, m);
    if (fs === "m" && w === 360) await L.shot(page, `fix-banner-${tag}-onboarding`, false);
    await page.click("#onboardSkip");
    m = await measure("landing");
    check(m.shown && !m.covered, `${tag} landing: banner shown, content clear at bottom`, m);
    if (fs !== "s" && w === 360) await L.shot(page, `fix-banner-${tag}-landing-bottom`, false);
    // quiz: hidden
    await page.click(".section-card[data-section=reading]");
    await L.waitScreen(page, "quiz");
    await L.answer(page, false);
    m = await measure("quiz");
    check(!m.shown, `${tag} quiz: banner hidden`, m);
    if (w === 360 && fs === "m") await L.shot(page, `fix-banner-${tag}-quiz-hidden`, false);
    await L.next(page);
    for (let i = 1; i < 10; i++) { await L.answer(page, true); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.evaluate(() => { document.querySelector(".review-details").open = true; });
    m = await measure("results");
    check(m.shown && !m.covered, `${tag} results: banner shown, content clear at bottom`, m);
    if (w === 360) await L.shot(page, `fix-banner-${tag}-results-bottom`, false);
    // dismiss then navigate: stays dismissed
    await page.click("#updateDismiss");
    await page.click("#menuBtn");
    check(await page.evaluate(() => document.getElementById("updateBanner").hidden && !document.body.classList.contains("has-update-banner")), `${tag} dismissed banner stays hidden and padding removed`);
    check(log.errors.length === 0, `${tag} no page errors`, log.errors);
    await page.close();
  }
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
