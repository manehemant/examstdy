#!/usr/bin/env node
/*
 * Tester, phase 4c round 5 recheck: an installed copy of HEAD (SHELL_VERSION 15)
 * picks up the working tree's fix-round files (SHELL_VERSION 16, styles.css?v=19,
 * confirm.html "gone" copy, .confirm-card a.btn-primary rule) after an update.
 *   A  raw tree HEAD -> HEAD + working-tree app files
 *   B  render.yaml build of both
 *   node tests/r5-recheck-sw16-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
const FILES = ["confirm.html", "index.html", "privacy.html", "render.yaml", "styles.css", "sw.js"];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-sw16-"));
const oldDir = path.join(tmp, "old"), newDir = path.join(tmp, "new");
L.gitArchive("HEAD", oldDir);
L.copyTree(oldDir, newDir);
for (const f of FILES) fs.copyFileSync(path.join(ROOT, f), path.join(newDir, f));
const oldBuild = path.join(tmp, "oldb"), newBuild = path.join(tmp, "newb");
L.copyTree(oldDir, oldBuild); L.copyTree(newDir, newBuild);
const oldPub = L.renderBuild(oldBuild), newPub = L.renderBuild(newBuild);
const sv = (d) => /SHELL_VERSION = "([^"]+)"/.exec(fs.readFileSync(path.join(d, "sw.js"), "utf8"))[1];

async function marks(page, base) {
  return page.evaluate(async (b) => {
    const t = async (u) => (await fetch(b + u)).text();
    const conf = await t("confirm.html"), idx = await t("index.html"), css = await t("styles.css?v=19");
    return { confirmGone: conf.includes("or removed"), confirmV19: conf.includes("styles.css?v=19"), indexV19: idx.includes("styles.css?v=19"), cssRule: css.includes(".confirm-card a.btn-primary"), controlled: !!navigator.serviceWorker.controller };
  }, base);
}

async function scenario(name, from, to, port) {
  console.log(`\n== ${name}: SHELL ${sv(from)} -> ${sv(to)} ==`);
  const site = path.join(tmp, "site-" + port);
  L.mirror(from, site);
  const srv = L.serveStatic(site, port);
  const base = `http://127.0.0.1:${port}/`;
  await L.waitServer(base);
  const { browser } = await L.launch({});
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base, { waitUntil: "load" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "load" });
  await sleep(1500);
  const before = await marks(page, base);
  info(`${name} old copy: ${JSON.stringify(before)}`);
  check(before.controlled && !before.confirmGone && !before.indexV19, `${name}: old copy installed and controlling`, before);
  L.mirror(to, site);
  const upd = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update().catch(() => {});
    for (let i = 0; i < 100 && !reg.waiting && !reg.installing; i++) await new Promise(r => setTimeout(r, 100));
    if (reg.installing) await new Promise(r => { const w = reg.installing; w.addEventListener("statechange", () => { if (w.state === "installed" || w.state === "redundant") r(); }); });
    return { waiting: !!reg.waiting };
  });
  info(`${name} update check: ${JSON.stringify(upd)}`);
  check(upd.waiting, `${name}: new worker found and waiting`, upd);
  if (upd.waiting) {
    await sleep(500);
    const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("[role=status], .update-banner, #updateBanner, .toast")].find(e => !e.hidden && /new version|Reload/i.test(e.textContent)); return b ? b.textContent.trim().replace(/\s+/g, " ").slice(0, 80) : null; });
    info(`${name} update banner: ${banner}`);
    check(!!banner, `${name}: update banner shown`, banner);
    await page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); const c = new Promise(r => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true })); reg.waiting.postMessage("skipWaiting"); await c; });
    await page.reload({ waitUntil: "load" });
    await sleep(1500);
  }
  const after = await marks(page, base);
  info(`${name} after Reload: ${JSON.stringify(after)}`);
  check(after.controlled && after.confirmGone && after.confirmV19 && after.indexV19 && after.cssRule, `${name}: updated copy serves the new confirm.html, index.html and styles.css`, after);
  // confirm.html navigation through the new worker: the link-button colour rule applies
  const p2 = await browser.newPage();
  await p2.goto(base + "confirm.html?a=manage&backend=mock#t=" + "ab".repeat(24), { waitUntil: "load" });
  await sleep(800);
  const col = await p2.evaluate(() => { const a = document.querySelector("#cfExtra a.btn-primary"); return a ? { color: getComputedStyle(a).color, bg: getComputedStyle(a).backgroundColor, sw: !!navigator.serviceWorker.controller } : null; });
  info(`${name} confirm.html "Get new links" via SW: ${JSON.stringify(col)}`);
  check(col && col.sw && col.color === "rgb(255, 255, 255)", `${name}: confirm.html link button uses the button ink after the update`, col);
  check(errors.length === 0, `${name}: no page errors`, errors);
  await browser.close();
  await L.stopServer(srv);
}

(async () => {
  await scenario("A raw tree", oldDir, newDir, 5781);
  await scenario("B render build", oldPub, newPub, 5782);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
