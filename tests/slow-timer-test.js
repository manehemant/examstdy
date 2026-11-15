#!/usr/bin/env node
/*
 * Slow network loading state + study timer / local-midnight behaviour.
 *   node tests/slow-timer-test.js [slow|timer]
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const scen = {};

scen.slow = async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true });
  const log = L.instrument(page);
  await page.setBypassServiceWorker(true); // page-level throttling doesn't apply to SW fetches
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  const cdp = await page.createCDPSession();
  // ~"Fast 3G": 1.6 Mbps down, 150 ms RTT
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200 * 1024, uploadThroughput: 90 * 1024 });
  const t0 = Date.now();
  await page.click(".section-card[data-section=math]");
  await sleep(400);
  const ls = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden)[0], text: document.getElementById("loadingText").textContent, spinner: !document.getElementById("loadingSpinner").hidden, back: !document.getElementById("loadingBack").hidden }));
  check(ls.screen === "loading" && /Loading Math questions/.test(ls.text) && ls.spinner && ls.back, "loading screen shows text, spinner and Back", ls);
  await L.shot(page, "slow-loading-360", false);
  await L.waitScreen(page, "quiz", 120000);
  info(`math.json (1.3 MB uncompressed) on 200 KB/s took ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await page.click("#backBtn");
  // Back during load, then start again (Phase 2B: one Reading and Writing card;
  // Mixed is the other section that still needs loading)
  await page.click(".section-card[data-section=rw]");
  await sleep(1500);
  await page.click("#loadingBack");
  check((await L.screen(page)).join() === "landing", "Back cancels loading to menu");
  await sleep(500);
  await page.click(".section-card[data-section=mixed]");
  await sleep(300);
  check(/Loading Reading and Writing/.test(await page.$eval("#loadingText", e => e.textContent)), "a different section can be started after cancelling");
  await page.keyboard.press("Escape");
  await sleep(200);
  check((await L.screen(page)).join() === "landing", "Esc cancels loading");
  // Mixed: label lists the missing sections
  await page.click(".section-card[data-section=mixed]");
  await sleep(300);
  info("mixed loading text: " + await page.$eval("#loadingText", e => e.textContent));
  const t1 = Date.now();
  await L.waitScreen(page, "quiz", 300000).catch(() => {});
  info(`Mixed (reading 5.9 MB + writing 5.1 MB uncompressed) took ${((Date.now() - t1) / 1000).toFixed(1)} s on 200 KB/s; screen=${(await L.screen(page)).join()}`);
  info("NOTE: python http.server sends no gzip; Render/GitHub Pages compress (gzip sizes: reading 0.67 MB, writing 0.71 MB, math 0.24 MB)");
  // Requests: cancelled loads keep running in background (were bytes wasted / reused?)
  const dataReqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
  info("data requests in slow test: " + dataReqs.join(", "));
  check(log.errors.length === 0, "no page errors on slow network", log.errors);
  await browser.close();
};

// Fake clock: shifts Date to a chosen local time without touching timers.
function fakeClockScript(targetLocalIso) {
  return `(() => {
    const RealDate = Date;
    let offset = Number(sessionStorage.getItem("__fakeOffset"));
    if (!sessionStorage.getItem("__fakeOffset")) {
      offset = new RealDate(${JSON.stringify(targetLocalIso)}).getTime() - RealDate.now();
      sessionStorage.setItem("__fakeOffset", String(offset));
    }
    class FakeDate extends RealDate {
      constructor(...a) { if (a.length === 0) super(RealDate.now() + offset); else super(...a); }
      static now() { return RealDate.now() + offset; }
    }
    window.Date = FakeDate;
  })();`;
}

scen.timer = async () => {
  for (const tz of ["America/Los_Angeles", "Asia/Kolkata", "Pacific/Auckland"]) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.emulateTimezone(tz);
    await page.evaluateOnNewDocument(fakeClockScript("2026-10-02T23:59:45")); // local time in tz
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.click("#onboardSkip");
    const s0 = await page.evaluate(() => ({ store: localStorage.getItem("sat-prep-study-time"), shown: document.getElementById("studyTimerValue").textContent, now: new Date().toString() }));
    info(`[${tz}] at ${s0.now}: stored ${s0.store}, shown ${s0.shown}`);
    check(!((JSON.parse(s0.store || "{}")["2026-10-02"] || 0) > 60), `[${tz}] no study time is invented on first load`, s0.store);
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await sleep(25000); // crosses local midnight
    await L.answer(page, true); await L.next(page);
    for (let i = 1; i < 10; i++) { await L.answer(page, i % 2 === 0); await L.next(page); }
    await L.waitScreen(page, "results");
    await page.click("#menuBtn");
    await sleep(1200);
    const s1 = await page.evaluate(() => ({ store: localStorage.getItem("sat-prep-study-time"), shown: document.getElementById("studyTimerValue").textContent, hist: Object.keys(JSON.parse(localStorage.getItem("sat-prep-scores") || "{}")), now: new Date().toString() }));
    info(`[${tz}] after midnight (${s1.now}): stored ${s1.store}, shown "${s1.shown}", history keys ${s1.hist}`);
    check(s1.hist.includes("2026-10-03"), `[${tz}] set finished after local midnight recorded under local date 2026-10-03`, s1.hist);
    await page.reload({ waitUntil: "networkidle0" });
    const s2 = await page.evaluate(() => ({ store: localStorage.getItem("sat-prep-study-time"), shown: document.getElementById("studyTimerValue").textContent }));
    info(`[${tz}] after reload: stored ${s2.store}, shown "${s2.shown}"`);
    check(s1.shown === s2.shown || false, `[${tz}] study display consistent before/after reload on the new day`, { beforeReload: s1.shown, afterReload: s2.shown });
    check(log.errors.length === 0, `[${tz}] no errors`, log.errors);
    await browser.close();
  }

  // Countdown across midnight while the page stays open on the landing screen
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(fakeClockScript("2026-10-02T23:59:55"));
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.setItem("sat-prep-profile", JSON.stringify({ testDate: "2026-10-03", targetScore: 1000, onboarded: true })); });
  await page.reload({ waitUntil: "networkidle0" });
  const c0 = await page.$eval("#goalCountdown", e => e.textContent);
  await sleep(8000);
  const c1 = await page.$eval("#goalCountdown", e => e.textContent);
  const st1 = await page.$eval("#studyTimerValue", e => e.textContent);
  info(`countdown left open across midnight: before "${c0}", after "${c1}" (not re-rendered until navigation); study shown "${st1}"`);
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
