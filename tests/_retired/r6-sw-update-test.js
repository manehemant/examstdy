#!/usr/bin/env node
/*
 * App fix round 6: an installed copy of HEAD (SHELL_VERSION 16) picks up the
 * working tree's round-6 files (SHELL_VERSION 17, backend.js?v=9, the new
 * confirm.html, privacy.html and the shared email templates), as a raw tree
 * and as a render.yaml build. Same method as r5-recheck-sw16-test.js: install
 * the old copy, swap the files under the running server, update the worker,
 * check the banner, Reload, then check what the worker serves.
 *   node tests/r6-sw-update-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
const FILES = ["confirm.html", "index.html", "privacy.html", "render.yaml", "sw.js", "backend.js",
  "supabase/functions/_shared/templates.js", "supabase/functions/_shared/contacts-core.js"];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-sw17-"));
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
    const conf = await t("confirm.html"), idx = await t("index.html"), be = await t("backend.js?v=9"), priv = await t("privacy.html");
    return { confirmEnded: conf.includes("satprep:ended:"), confirmV9: conf.includes("backend.js?v=9"), indexV9: idx.includes("backend.js?v=9"),
      backendNotice: be.includes("approvalNotice"), privacyN52: priv.includes("clearing this site's data"), controlled: !!navigator.serviceWorker.controller };
  }, base);
}

async function scenario(name, from, to, port) {
  console.log(`\n== ${name}: SHELL ${sv(from)} -> ${sv(to)} ==`);
  check(sv(from) !== sv(to),`${name}: SHELL_VERSION changed (${sv(from)} -> ${sv(to)})`);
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
  check(before.controlled && !before.confirmEnded && !before.indexV9, `${name}: old copy installed and controlling`, before);
  L.mirror(to, site);
  const upd = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update().catch(() => {});
    for (let i = 0; i < 100 && !reg.waiting && !reg.installing; i++) await new Promise(r => setTimeout(r, 100));
    if (reg.installing) await new Promise(r => { const w = reg.installing; w.addEventListener("statechange", () => { if (w.state === "installed" || w.state === "redundant") r(); }); });
    return { waiting: !!reg.waiting };
  });
  check(upd.waiting, `${name}: new worker found and waiting`, upd);
  if (upd.waiting) {
    await sleep(500);
    const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("[role=status], .update-banner, #updateBanner, .toast")].find(e => !e.hidden && /new version|Reload/i.test(e.textContent)); return b ? b.textContent.trim().replace(/\s+/g, " ").slice(0, 80) : null; });
    check(!!banner, `${name}: update banner shown`, banner);
    await page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); const c = new Promise(r => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true })); reg.waiting.postMessage("skipWaiting"); await c; });
    await page.reload({ waitUntil: "load" });
    await sleep(1500);
  }
  const after = await marks(page, base);
  info(`${name} after Reload: ${JSON.stringify(after)}`);
  check(after.controlled && after.confirmEnded && after.confirmV9 && after.indexV9 && after.backendNotice && after.privacyN52, `${name}: updated copy serves the new confirm.html, index.html, backend.js and privacy.html`, after);
  // confirm.html through the new worker: the withdraw page with no session (bug 4) says how to open it.
  const p2 = await browser.newPage();
  p2.on("pageerror", (e) => errors.push(String(e)));
  await p2.goto(base + "confirm.html?a=revoke&backend=mock", { waitUntil: "load" });
  await sleep(800);
  const st = await p2.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, sw: !!navigator.serviceWorker.controller }));
  check(st.sw && /Open this page from your email or your settings/.test(st.title), `${name}: the new confirm.html runs through the worker (withdraw page without a session)`, st);
  check(errors.length === 0, `${name}: no page errors`, errors);
  await browser.close();
  await L.stopServer(srv);
}

(async () => {
  await scenario("A raw tree", oldDir, newDir, 5783);
  await scenario("B render build", oldPub, newPub, 5784);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
