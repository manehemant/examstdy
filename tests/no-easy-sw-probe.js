#!/usr/bin/env node
/* Tester probe (no-easy, 25bbcb7; versions since the fix commit): the service worker update from production 9b31e0e (SHELL 87)
   to no-easy (SHELL 89): script.js?v=35 -> 37, core/variety.js?v=1 -> 2 (MIN_DIFFICULTY), runner 17 -> 19,
   and SAT practice after the update offers no Easy.
   node tests/no-easy-sw-probe.js <base public dir> <head public dir> */
const L = require("./lib"); const RS = require("./route-server"); const { check, sleep } = L;
(async () => {
  const [A, B] = process.argv.slice(2); const PORT = 5598, BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null });
  const page = await browser.newPage(); const log = L.instrument(page);
  let { server } = await RS.start({ port: PORT, dir: A });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(2000);
  const appInfo = () => page.evaluate(async () => {
    const src = (re) => [...document.scripts].map(s => s.getAttribute("src") || s.getAttribute("data-app-src")).filter(s => re.test(s || "")).join();
    const v = src(/^core\/variety\.js/);
    return { script: src(/^script\.js/), variety: v, runner: src(/^core\/runner\.js/), varietyFloor: v ? /MIN_DIFFICULTY/.test(await (await fetch(v)).text()) : null,
      css: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute("href")).filter(h => /^styles/.test(h)).join() };
  });
  const before = await page.evaluate(async () => ({ caches: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller }));
  const appBase = await appInfo();
  server.closeAllConnections(); server.close(); await sleep(300);
  ({ server } = await RS.start({ port: PORT, dir: B }));
  await page.reload({ waitUntil: "load" }); await sleep(1500);
  const midApp = await appInfo();
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r.waiting; }, { timeout: 60000 }).catch(() => {});
  const banner = await page.evaluate(() => { const b = document.querySelector("#updateBanner, .update-banner"); return b ? { hidden: b.hidden, text: b.textContent.trim().slice(0, 120) } : null; });
  const mid = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { waiting: !!r.waiting, caches: (await caches.keys()).filter(k => /shell/.test(k)) }; });
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r.waiting) r.waiting.postMessage("skipWaiting"); });
  await page.waitForFunction(async () => (await caches.keys()).filter(k => /shell/.test(k)).length === 1, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(2500);
  const after = await page.evaluate(async () => ({ shell: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller,
    sw: await (await fetch("sw.js", { cache: "no-store" })).text().then(t => (t.match(/SHELL_VERSION = "(\d+)"/) || [])[1]) }));
  const appAfter = await appInfo();
  // SAT after the update: the practice dialog has no Easy.
  await page.evaluate(() => { const o = document.querySelector('.exam-option[data-exam="sat"]'); if (o) o.click(); });
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 }).catch(() => {});
  const radios = await page.evaluate(() => [...document.querySelectorAll('#practiceForm input[name="difficulty"]')].map(i => i.value));
  console.log(JSON.stringify({ before, appBase, midApp, banner, mid, after, appAfter, radios }, null, 1));
  check(before.ctl && before.caches.length === 1 && /v=35/.test(appBase.script) && /v=1$/.test(appBase.variety) && appBase.varietyFloor === false, "base 9b31e0e: worker in control, script.js?v=35, variety.js?v=1 (no floor)", appBase);
  check(mid.waiting || mid.caches.length === 2, "25bbcb7 deployed: new worker installs and waits", mid);
  check(after.ctl && after.shell.length === 1 && after.shell[0] !== before.caches[0] && after.sw && "satprep-shell-" + after.sw === after.shell[0], "after skipWaiting: one new shell cache (the build stamps SHELL_VERSION as a hash; source 88)", after);
  check(/v=37/.test(appAfter.script) && /v=2$/.test(appAfter.variety) && /v=19/.test(appAfter.runner) && appAfter.varietyFloor === true && /v=53/.test(appAfter.css), "after the update: script.js?v=36, variety.js?v=2 with MIN_DIFFICULTY, runner v18, styles v53", appAfter);
  check(radios.length === 4 && !radios.includes("easy"), "after the update: SAT practice dialog has no Easy (" + radios.join(",") + ")", radios);
  const errs = log.errors.concat(log.console.filter(m => /^error/.test(m)));
  check(errs.length === 0, "no page errors during the update", errs.slice(0, 5));
  await browser.close(); server.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
