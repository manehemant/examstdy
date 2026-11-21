#!/usr/bin/env node
/* Tester probe: the service worker updates from the base build (SHELL 84) to this build (85).
   node tests/dashboard-v2-sw-probe.js <base public dir> <head public dir> */
const L = require("./lib"); const RS = require("./route-server"); const { check, sleep } = L;
(async () => {
  const [A, B] = process.argv.slice(2); const PORT = 5598, BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null });
  const page = await browser.newPage(); const log = L.instrument(page);
  let { server } = await RS.start({ port: PORT, dir: A });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(1500);
  const before = await page.evaluate(async () => ({ caches: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller }));
  server.close(); await sleep(300);
  ({ server } = await RS.start({ port: PORT, dir: B }));
  await page.reload({ waitUntil: "load" });
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await sleep(5000);
  const mid = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { waiting: !!r.waiting, installing: !!r.installing, caches: (await caches.keys()).filter(k => /shell/.test(k)) }; });
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r.waiting) r.waiting.postMessage("skipWaiting"); });
  await sleep(3000);
  await page.reload({ waitUntil: "load" }); await sleep(2000);
  const after = await page.evaluate(async () => {
    const shell = (await caches.keys()).filter(k => /shell/.test(k));
    const keys = [];
    const be = await (await fetch("backend.js?v=45")).text();
    return { shell, keys, ctl: !!navigator.serviceWorker.controller, hasDays: /admin_traffic_days/.test(be), scripts: [...document.scripts].map(s => s.getAttribute("src")).filter(s => /backend/.test(s || "")) };
  });
  check(before.caches.length === 1 && before.ctl, "base build: SW controls the page (one shell cache; the build stamps a checksum version)", before);
  check(mid.waiting || mid.caches.length === 2, "head build: the new SW installs (shell-85 cached, waiting)", mid);
  check(after.shell.length === 1 && after.shell[0] !== before.caches[0] && after.ctl && after.hasDays && after.scripts.join() === "backend.js?v=45", "after the update: only the new shell cache kept (old deleted), page controlled, served backend.js?v=45 is the new one (admin_traffic_days)", after);
  const errs = log.errors.concat(log.console.filter(m => /^error/.test(m)));
  check(errs.length === 0, "no page errors during the update", errs.slice(0, 5));
  await browser.close(); server.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
