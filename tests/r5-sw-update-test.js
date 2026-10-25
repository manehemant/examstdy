#!/usr/bin/env node
/*
 * Tester, fix round 5: does an installed copy (service worker active, shell
 * precached) pick up the new backend.js / confirm.html when SHELL_VERSION in
 * sw.js stays "15"?
 *   A  raw tree OLD_REF (default HEAD~1) -> HEAD          (this release: DATA_VERSION changed)
 *   B  render.yaml build of OLD_REF -> build of HEAD      (production: SHELL_VERSION stamped)
 *   C  raw HEAD with OLD_REF's sw.js -> HEAD's other files but sw.js unchanged
 *      (a hypothetical shell-only change with no sw.js change: shows why the rule exists)
 * For each: markers of the new code, read through the service worker, before
 * and after the update (and in the window where the new worker is waiting).
 *   node tests/r5-sw-update-test.js [oldRef]
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const OLD = process.argv[2] || "HEAD~1";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-swup-"));
const oldDir = path.join(tmp, "old"), newDir = path.join(tmp, "new");
L.gitArchive(OLD, oldDir);
L.gitArchive("HEAD", newDir);
const oldBuild = path.join(tmp, "oldb"), newBuild = path.join(tmp, "newb");
L.copyTree(oldDir, oldBuild); L.copyTree(newDir, newBuild);
const oldPub = L.renderBuild(oldBuild), newPub = L.renderBuild(newBuild);
// C: the new files with the old sw.js (no sw.js change at all).
const cDir = path.join(tmp, "c-new");
L.copyTree(newDir, cDir);
fs.copyFileSync(path.join(oldDir, "sw.js"), path.join(cDir, "sw.js"));
const sv = (d) => /SHELL_VERSION = "([^"]+)"/.exec(fs.readFileSync(path.join(d, "sw.js"), "utf8"))[1];
const dv = (d) => /DATA_VERSION = "([^"]+)"/.exec(fs.readFileSync(path.join(d, "sw.js"), "utf8"))[1];

async function marks(page, base) {
  return page.evaluate(async (b) => {
    const t = async (u) => (await fetch(b + u)).text();
    const conf = await t("confirm.html"), be = await t("backend.js"), idx = await t("index.html");
    return { confirmNew: conf.includes("FRESH_KEY"), confirmV8: conf.includes("backend.js?v=8"), backendPurpose: be.includes("purpose: o.purpose"), indexV8: idx.includes("backend.js?v=8"), controlled: !!navigator.serviceWorker.controller };
  }, base);
}
async function navMark(browser, base) {
  const p = await browser.newPage();
  await p.goto(base + "confirm.html?a=manage&backend=mock#t=" + "ab".repeat(24), { waitUntil: "load" });
  await sleep(600);
  const r = await p.evaluate(() => ({ html: document.documentElement.outerHTML.includes("FRESH_KEY"), fromSW: !!navigator.serviceWorker.controller }));
  await p.close();
  return r;
}

async function scenario(name, from, to, port) {
  console.log(`\n== ${name}: ${from} -> ${to} (SHELL ${sv(from)} -> ${sv(to)}, DATA ${dv(from)} -> ${dv(to)}) ==`);
  const site = path.join(tmp, "site-" + port);
  L.mirror(from, site);
  const srv = L.serveStatic(site, port);
  const base = `http://127.0.0.1:${port}/`;
  await L.waitServer(base);
  const { browser } = await L.launch({});
  const page = await browser.newPage();
  await page.goto(base, { waitUntil: "load" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "load" });
  await sleep(1500);
  const before = await marks(page, base);
  info(`${name} installed old copy: ${JSON.stringify(before)}`);
  check(before.controlled && !before.confirmNew && !before.backendPurpose, `${name}: old copy installed and controlling (old confirm.html/backend.js)`, before);
  L.mirror(to, site);
  const upd = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update().catch(() => {});
    for (let i = 0; i < 100 && !reg.waiting && !reg.installing; i++) await new Promise(r => setTimeout(r, 100));
    if (reg.installing) await new Promise(r => { const w = reg.installing; w.addEventListener("statechange", () => { if (w.state === "installed" || w.state === "redundant") r(); }); });
    return { waiting: !!reg.waiting };
  });
  info(`${name} after deploy, update check: ${JSON.stringify(upd)}`);
  if (upd.waiting) {
    const mid = await marks(page, base);
    info(`${name} new worker waiting, old one still active, files it serves: ${JSON.stringify(mid)}`);
    const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("[role=status], .update-banner, #updateBanner, .toast")].find(e => !e.hidden && /updated|new version|Reload/i.test(e.textContent)); return b ? b.textContent.trim().slice(0, 80) : null; });
    info(`${name} update banner: ${banner}`);
    await page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); const c = new Promise(r => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true })); reg.waiting.postMessage("skipWaiting"); await c; });
    await page.reload({ waitUntil: "load" });
    await sleep(1500);
  }
  const after = await marks(page, base);
  const nav = await navMark(browser, base);
  info(`${name} after Reload: ${JSON.stringify(after)}; confirm.html navigation: ${JSON.stringify(nav)}`);
  const ok = after.confirmNew && after.backendPurpose && after.indexV8 && nav.html;
  await browser.close();
  await L.stopServer(srv);
  return { upd: upd.waiting, ok, after, nav };
}

(async () => {
  const a = await scenario("A raw tree", oldDir, newDir, 5771);
  check(a.upd && a.ok, "A: installed raw-tree copy picks up the new confirm.html, backend.js and index.html (sw.js changed via DATA_VERSION)", a);
  const b = await scenario("B render build", oldPub, newPub, 5772);
  check(b.upd && b.ok, "B: installed production-style build picks up the new files (SHELL_VERSION stamped)", b);
  const c = await scenario("C sw.js unchanged", oldDir, cDir, 5773);
  info(`C (hypothetical: shell files changed, sw.js byte-identical): update found ${c.upd}, new files served ${c.ok}`);
  check(!c.upd && !c.ok, "C: as expected, without any sw.js change an installed copy keeps the old shell (why SHELL_VERSION must change with shell-only edits)", c);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
