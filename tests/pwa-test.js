#!/usr/bin/env node
/*
 * PWA / service worker tests. Works on a scratch COPY of the site (so sw.js can be
 * bumped without touching the repo) and starts/stops its own python servers so
 * "offline" means the server is really gone.
 *   node tests/pwa-test.js [root|subpath|update]
 * "subpath" (platform E1.8): the app served the way render.yaml routes it
 * (tests/route-server.js), at the root (SAT has no path, compliance F1); it
 * used to be the app in a sub-folder, which <base href="/"> no longer
 * supports. A fresh visit to the root may show the exam picker; the flows pick SAT.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-pwa-"));
const SITE = path.join(WORK, "site");
const PARENT = path.join(WORK, "parent");
L.copyTree(ROOT, SITE, ["tests", ".git", ".claude"]);
fs.mkdirSync(PARENT);
// Windows: a directory junction (a directory symlink needs admin rights there).
fs.symlinkSync(SITE, path.join(PARENT, "site"), L.IS_WIN ? "junction" : undefined);

const OLD_SHELL = /const SHELL_VERSION = "([^"]*)";/.exec(fs.readFileSync(path.join(SITE, "sw.js"), "utf8"))[1];
const servers = {};
async function startServer(port, dir) {
  if (dir === "routes") {
    const s = await require("./route-server").start({ port, dir: SITE });
    servers[port] = { routes: s.server };
    return;
  }
  const p = L.serveStatic(dir, port);
  servers[port] = p;
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok || r.status === 404) return; } catch (_) {}
    await sleep(100);
  }
  throw new Error("server " + port + " did not start");
}
async function stopServer(port) {
  const p = servers[port]; if (!p) return;
  if (p.routes) { p.routes.closeAllConnections(); await new Promise(r => p.routes.close(r)); }
  else await L.stopServer(p);
  delete servers[port];
  await sleep(300);
}

async function swState(page) {
  return page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    return {
      controlled: !!navigator.serviceWorker.controller,
      scope: reg && reg.scope,
      active: reg && reg.active && reg.active.state,
      waiting: !!(reg && reg.waiting),
      caches: await Promise.all((await caches.keys()).map(async k => k + " [" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname.split("/").slice(-2).join("/")).join(", ") + "]")),
    };
  });
}

async function waitControlled(page) {
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 20000 });
}

// A fresh profile at the root gets the exam picker (E1.8): pick SAT, then skip its goal screen.
async function enterSat(page) {
  await page.waitForFunction(() => !document.getElementById("examPicker").hidden || !document.getElementById("onboarding").hidden, { timeout: 30000 });
  if (await page.evaluate(() => !document.getElementById("examPicker").hidden)) await page.click('.exam-option[data-exam="sat"]');
  await L.waitScreen(page, "onboarding");
  await page.click("#onboardSkip");
}

async function offlineFlow(base, label, appRoot = base) {
  const port = Number(new URL(base).port);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(base, { waitUntil: "networkidle0" });
  await enterSat(page);
  await waitControlled(page);
  let st = await swState(page);
  info(`[${label}] SW: ${JSON.stringify(st)}`);
  check(st.scope === appRoot, `[${label}] SW scope is the app directory`, st.scope);
  const outside = log.requests.filter(u => !u.startsWith(appRoot) && !u.startsWith("data:"));
  check(outside.length === 0, `[${label}] every request stays under the app path`, outside);
  // open Math → cached
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.answer(page, false); await L.next(page);
  await page.click("#backBtn");
  st = await swState(page);
  check(st.caches.some(c => c.includes("data-") && c.includes("v4/math.json")), `[${label}] math.json cached after first use`, st.caches);
  check(log.failed.length === 0 && log.errors.length === 0, `[${label}] no failed requests / errors online`, log.failed.concat(log.errors));

  // Real offline: kill the server
  await stopServer(port);
  log.failed.length = 0;
  await page.reload({ waitUntil: "networkidle0" });
  check((await L.screen(page)).join() === "landing", `[${label}] app shell loads offline (server stopped)`);
  check(await page.evaluate(() => getComputedStyle(document.body).backgroundColor !== "") && await page.$(".section-card"), `[${label}] styled page offline`);
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz", 10000).catch(() => {});
  check((await L.screen(page)).join() === "quiz", `[${label}] previously opened Math works offline`);
  await L.answer(page, true);
  await page.click("#backBtn");
  // never-opened section (Phase 2B: Reading and Writing is one card)
  await page.click(".section-card[data-section=rw]");
  await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 }).catch(() => {});
  const err = await page.evaluate(() => ({ text: document.getElementById("loadingError").textContent, retry: !document.getElementById("loadingRetry").hidden, spinnerHidden: document.getElementById("loadingSpinner").hidden }));
  check(err.text && err.retry && err.spinnerHidden, `[${label}] never-opened Reading and Writing offline shows error + retry`, err);
  info(`[${label}] offline error text (server down, navigator.onLine=${await page.evaluate(() => navigator.onLine)}): ${err.text}`);
  await L.shot(page, `pwa-${label}-offline-error`);
  // Mixed offline needs all three
  await page.click("#loadingBack");
  await page.click(".section-card[data-section=mixed]");
  await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("loadingError").hidden), `[${label}] Mixed offline (reading/writing uncached) shows error`);
  // Emulated offline flag for the friendlier message
  await page.setOfflineMode(true);
  await page.click("#loadingRetry");
  await sleep(1500);
  info(`[${label}] error text with navigator.onLine=false: ${await page.$eval("#loadingError", e => e.textContent)}`);
  await page.setOfflineMode(false);
  // Back online → retry works
  await startServer(port, port === 5604 ? "routes" : SITE);
  await page.click("#loadingRetry");
  await L.waitScreen(page, "quiz", 30000).catch(() => {});
  check((await L.screen(page)).join() === "quiz", `[${label}] retry after reconnect loads Mixed`);
  const unexpected = log.errors;
  check(unexpected.length === 0, `[${label}] no page errors`, unexpected);
  await browser.close();
}

const scen = {};
scen.root = async () => { await startServer(5603, SITE); await offlineFlow("http://127.0.0.1:5603/", "root"); await stopServer(5603); };
// E1.8 (compliance F1): SAT has no path, so this runs the app at the root of a
// server that applies render.yaml's routes and headers (tests/route-server.js).
scen.subpath = async () => { await startServer(5604, "routes"); await offlineFlow("http://127.0.0.1:5604/", "subpath"); await stopServer(5604); };

scen.update = async () => {
  await startServer(5603, SITE);
  const base = "http://127.0.0.1:5603/";
  const swFile = path.join(SITE, "sw.js");
  const original = fs.readFileSync(swFile, "utf8");
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(base, { waitUntil: "networkidle0" });
  await enterSat(page);
  await waitControlled(page);
  check(await page.evaluate(() => document.getElementById("updateBanner").hidden), "no update banner on first install");
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.answer(page, true); await L.next(page);
  await L.answer(page, false); await L.next(page);
  await L.answer(page, true);
  const before = await page.evaluate(() => ({ ids: currentQuestions.map(q => q._id), answered: answerHistory.length, idx: currentIndex }));

  // Deploy: bump SHELL_VERSION and DATA_VERSION, and change a shell file
  fs.writeFileSync(swFile, original.replace(/const SHELL_VERSION = "[^"]*";/, `const SHELL_VERSION = "${OLD_SHELL}-next";`).replace(/const DATA_VERSION = "[^"]*"/, 'const DATA_VERSION = "testbump0001"'));
  fs.appendFileSync(path.join(SITE, "styles.css"), "\n/* deploy marker v2 */\n");
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  // Wait until the new worker is installed and waiting
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r.waiting; }, { timeout: 20000, polling: 200 }).catch(() => {});
  await sleep(500);
  const mid = await page.evaluate(() => ({ bannerHidden: document.getElementById("updateBanner").hidden, pad: document.body.classList.contains("has-update-banner"), screen: ["landing", "loading", "quiz", "results"].filter(i => !document.getElementById(i).hidden), answered: answerHistory.length, ids: currentQuestions.map(q => q._id) }));
  check(mid.bannerHidden && !mid.pad, "update waiting mid-quiz: banner NOT shown during the quiz", mid);
  check(mid.screen.join() === "quiz" && mid.answered === before.answered && JSON.stringify(mid.ids) === JSON.stringify(before.ids), "set untouched when update arrives mid-quiz");
  await L.shot(page, "pwa-update-midquiz-no-banner", false);
  // Loading screen: still hidden (open never-loaded Reading from... first leave quiz via finishing the set)
  await L.next(page);
  for (let i = 3; i < 10; i++) { await L.answer(page, true); await L.next(page); }
  await L.waitScreen(page, "results");
  const onResults = await page.evaluate(() => ({ shown: !document.getElementById("updateBanner").hidden, pad: document.body.classList.contains("has-update-banner"), padBottom: getComputedStyle(document.body).paddingBottom }));
  check(onResults.shown && onResults.pad, "banner appears on results after finishing the set", onResults);
  info("body padding-bottom with banner: " + onResults.padBottom);
  await page.click("#menuBtn");
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden), "banner shown on menu");
  // Start a never-loaded section: loading screen must not show banner
  await page.setRequestInterception(true);
  let release; const gate = new Promise(r => { release = r; });
  page.on("request", async r => { if (r.url().includes("/data/v4/reading.json")) { await gate; r.continue().catch(() => {}); } else r.continue().catch(() => {}); });
  await page.setBypassServiceWorker(true);
  await page.click(".section-card[data-section=rw]");
  await sleep(500);
  const onLoading = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join(), shown: !document.getElementById("updateBanner").hidden }));
  check(onLoading.screen === "loading" && !onLoading.shown, "banner hidden on loading screen", onLoading);
  release();
  await L.waitScreen(page, "quiz", 30000);
  check(await page.evaluate(() => document.getElementById("updateBanner").hidden), "banner hidden in the new quiz");
  page.removeAllListeners("request");
  await page.setRequestInterception(false);
  await page.setBypassServiceWorker(false);
  page._dialogAction = "accept";
  await page.click("#backBtn");
  await L.waitScreen(page, "landing");
  log.lastDialog = null;
  // The banner should be back on the menu after leaving the quiz (it flaked once here: not clickable).
  const t0 = Date.now();
  const back = await page.waitForFunction(() => { const b = document.getElementById("updateBanner"); return !b.hidden && b.getBoundingClientRect().height > 0; }, { timeout: 5000 }).then(() => true).catch(() => false);
  const bstate = await page.evaluate(() => ({ hidden: document.getElementById("updateBanner").hidden, cls: document.body.className, screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join(), waiting: !!(navigator.serviceWorker && navigator.serviceWorker.controller) }));
  check(back, "banner back on the menu after leaving the quiz", { ms: Date.now() - t0, bstate });
  if (Date.now() - t0 > 300) info("banner took " + (Date.now() - t0) + " ms to reappear: " + JSON.stringify(bstate));
  const nav = page.waitForNavigation({ timeout: 15000 }).catch(() => null);
  await page.click("#updateReload");
  const navd = await nav;
  await sleep(1500);
  check(!!navd, "Reload from the menu reloads the page");
  const st = await swState(page);
  info("after update: " + JSON.stringify(st));
  // Bumped from whatever SHELL_VERSION the repo has (it was "1" -> "2" before; Render stamps a checksum).
  check(st.caches.some(c => c === "satprep-shell-" + OLD_SHELL + "-next [" || c.startsWith("satprep-shell-" + OLD_SHELL + "-next ")) && !st.caches.some(c => c.startsWith("satprep-shell-" + OLD_SHELL + " ")), "old shell cache deleted, new one present", st.caches.map(c => c.split(" ")[0]));
  check(st.caches.some(c => c.startsWith("satprep-data-testbump0001") && c.includes("math.json")), "previously cached section data re-downloaded into new data cache");
  check(!st.caches.some(c => c.startsWith("satprep-data-") && !c.includes("testbump0001")), "old data cache deleted");
  const css = await page.evaluate(async () => (await (await fetch("styles.css")).text()).includes("deploy marker v2"));
  check(css, "new styles.css served after update");
  check(log.errors.length === 0, "no page errors during update", log.errors);

  // Dismiss path: second bump, dismiss banner, check nothing reloads
  fs.writeFileSync(swFile, original.replace('const SHELL_VERSION = "1"', 'const SHELL_VERSION = "3"'));
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 20000 }).catch(() => {});
  await page.click("#updateDismiss");
  check(await page.evaluate(() => document.getElementById("updateBanner").hidden), "banner can be dismissed");
  // Page reload with a waiting worker: banner shown again
  await page.reload({ waitUntil: "networkidle0" });
  await sleep(1000);
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden), "banner re-offered after a reload while update is waiting");

  // shell change WITHOUT SHELL_VERSION bump: is new script picked up?
  await browser.close();
  fs.writeFileSync(swFile, original);
  await stopServer(5603);
};

(async () => {
  const which = process.argv.slice(2);
  const names = which.length ? which : Object.keys(scen);
  for (const n of names) {
    console.log("\n=== pwa " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  for (const p of Object.keys(servers)) await stopServer(p);
  process.exit(L.summary() ? 1 : 0);
})();
