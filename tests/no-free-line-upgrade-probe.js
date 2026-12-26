// Returning visitor: load the previous build (OLD_DIR) with its service worker,
// then serve the new build (NEW_DIR) on the same origin and reload: the new
// shell cache must take over and the home page must show the new copy.
const L = require("./lib");
const RS = require("./route-server");
const PORT = Number(process.env.NFL_PORT || 6796);
const BASE = `http://127.0.0.1:${PORT}/`;
const state = page => page.evaluate(async () => ({
  keys: await caches.keys(), ctl: !!navigator.serviceWorker.controller,
  sub: (document.getElementById("pickerSub") || {}).textContent,
  step1: (document.querySelector(".home-steps .home-step p") || {}).textContent,
  tryUp: /try up to|10 questions/i.test(document.body.innerText),
}));
(async () => {
  const { browser } = await L.launch({ autologin: false, exam: null });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  let { server } = await RS.start({ port: PORT, dir: process.env.OLD_DIR });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "networkidle0" }); await L.sleep(800);
  const before = await state(page);
  L.check(before.ctl && before.tryUp, "old build: SW controls page and old copy shows", before);
  await new Promise(r => { server.close(r); server.closeAllConnections && server.closeAllConnections(); });
  ({ server } = await RS.start({ port: PORT, dir: process.env.NEW_DIR }));
  // Next visit after the deploy: the new worker installs and waits; the update
  // banner offers a reload (script.js showUpdateBanner). Click it.
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => { const b = document.getElementById("updateBanner"); return b && !b.hidden; }, { timeout: 20000 });
  const bannerText = await page.$eval("#updateBanner", b => b.innerText);
  L.check(true, "after deploy: update banner shows", bannerText);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click("#updateReload")]);
  await L.sleep(1500);
  const after = await state(page);
  L.check(after.keys.includes("satprep-shell-" + process.env.NEW_V) && !after.keys.includes("satprep-shell-" + process.env.OLD_V), "after deploy: new shell cache in use, old one deleted", after.keys);
  L.check(!after.tryUp && /sign up free/.test(after.sub) && /sign up free/.test(after.step1), "after deploy: returning visitor sees the new copy", after);
  await browser.close(); server.close();
  L.summary();
})().catch(e => { console.error(e); process.exit(1); });
