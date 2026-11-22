#!/usr/bin/env node
/* Probe (content-release-1, tester's low bug 2): on a slow load the landing page shows before the app
   scripts have run; a tap on the Math card in that gap must not be lost (account.js loadAppScripts keeps
   it and replays it once they have run). A returning student (goal screen done), then a reload with no
   cache and no service worker on a "Fast 3G"-like connection.
   BASE_URL=http://127.0.0.1:5541/ node tests/early-click-probe.js */
const L = require("./lib"); const { check, info, BASE } = L;
(async () => {
  const { browser } = await L.launch({ autologin: "9" });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await L.skipOnboarding(page);
  await L.waitScreen(page, "landing");
  await page.waitForFunction(() => typeof startSection === "function", { timeout: 30000 });

  await page.setBypassServiceWorker(true);
  const cdp = await page.target().createCDPSession();
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
  const T = Date.now();
  await page.reload({ waitUntil: "domcontentloaded" });
  await L.waitScreen(page, "landing", 120000);
  const early = await page.evaluate(() => typeof startSection !== "function");
  info("landing after " + (Date.now() - T) + " ms; app scripts not run yet: " + early);
  await page.click('.section-card[data-section="math"]');
  const t1 = Date.now();
  // Acted on: the loading screen (the Math file downloading) or the set itself.
  const acted = await page.waitForFunction(() => ["loading", "quiz"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 90000 }).then(() => true, () => false);
  info("loading or quiz after the tap: " + (acted ? (Date.now() - t1) + " ms" : "never (90 s)"));
  check(early, "the tap came before the app scripts ran (the case under test)", { early });
  check(acted, "a tap on the Math card while the app scripts load is acted on (loading screen or the set)", { early });
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
