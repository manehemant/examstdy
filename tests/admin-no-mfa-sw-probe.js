#!/usr/bin/env node
/* Tester probe: the service worker update from the base build (cb222c2, SHELL 85) to
   9784931 (SHELL 86), and what admin.html gets while the OLD worker still controls it.
   node tests/admin-no-mfa-sw-probe.js <base public dir> <head public dir> */
const L = require("./lib"); const RS = require("./route-server"); const { check, sleep } = L;
(async () => {
  const [A, B] = process.argv.slice(2); const PORT = 5599, BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null });
  const page = await browser.newPage(); const log = L.instrument(page);
  let { server } = await RS.start({ port: PORT, dir: A });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(1500);
  const before = await page.evaluate(async () => ({ caches: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller }));
  // admin.html under the base worker on the base build.
  const adm = await browser.newPage(); const alog = L.instrument(adm);
  await adm.goto(BASE + "admin.html", { waitUntil: "load" }); await sleep(1500);
  const admBase = await adm.evaluate(() => ({ ctl: !!navigator.serviceWorker.controller, src: [...document.scripts].map(s => s.getAttribute("src")).filter(s => /^admin\.js/.test(s || "")) }));
  server.closeAllConnections(); server.close(); await sleep(300);
  ({ server } = await RS.start({ port: PORT, dir: B }));
  // Before the new worker takes over: admin.html is not a cached shell page, so it comes from the network.
  await adm.reload({ waitUntil: "load" }); await sleep(1500);
  const admMid = await adm.evaluate(async () => ({ ctl: !!navigator.serviceWorker.controller, src: [...document.scripts].map(s => s.getAttribute("src")).filter(s => /^admin\.js/.test(s || "")),
    hidesCard: /\$\("admMfa"\)\.hidden = true;/.test(await (await fetch("admin.js?v=12")).text()) }));
  await page.reload({ waitUntil: "load" });
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r.waiting; }, { timeout: 60000 }).catch(() => {});
  const mid = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { waiting: !!r.waiting, installing: !!r.installing, caches: (await caches.keys()).filter(k => /shell/.test(k)) }; });
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r.waiting) r.waiting.postMessage("skipWaiting"); });
  await page.waitForFunction(async () => (await caches.keys()).filter(k => /shell/.test(k)).length === 1, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: "load" }); await sleep(2000);
  const after = await page.evaluate(async () => ({ shell: (await caches.keys()).filter(k => /shell/.test(k)), ctl: !!navigator.serviceWorker.controller,
    swText: await (await fetch("sw.js", { cache: "no-store" })).text().then(t => (t.match(/SHELL_VERSION = "(\d+)"/) || [])[1]) }));
  await adm.reload({ waitUntil: "load" }); await sleep(1500);
  const admAfter = await adm.evaluate(() => ({ ctl: !!navigator.serviceWorker.controller, src: [...document.scripts].map(s => s.getAttribute("src")).filter(s => /^admin\.js/.test(s || "")) }));
  check(before.caches.length === 1 && before.ctl && admBase.src.join() === "admin.js?v=11", "base build: SW controls the app, one shell cache, admin.html loads admin.js?v=11", { before, admBase });
  check(admMid.ctl && admMid.src.join() === "admin.js?v=12" && admMid.hidesCard, "head deployed, OLD worker still in control: admin.html already gets admin.js?v=12 (the new renderMfa) from the network", admMid);
  check(mid.waiting || mid.caches.length === 2, "head build: the new SW installs (new shell cache, waiting)", mid);
  check(after.shell.length === 1 && after.shell[0] !== before.caches[0] && after.ctl, "after skipWaiting: only the new shell cache kept, page controlled", { after, old: before.caches });
  check(admAfter.ctl && admAfter.src.join() === "admin.js?v=12", "admin.html under the new worker: admin.js?v=12", admAfter);
  const errs = log.errors.concat(alog.errors, log.console.filter(m => /^error/.test(m)), alog.console.filter(m => /^error/.test(m)));
  check(errs.length === 0, "no page errors during the update", errs.slice(0, 5));
  await browser.close(); server.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
