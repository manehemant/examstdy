#!/usr/bin/env node
/*
 * Tester, fix round 5 (generalised in round 6): does an installed copy
 * (service worker active, shell precached) pick up the new backend.js /
 * confirm.html / index.html after a deploy?
 * Round 6: the markers are no longer round-5 strings (FRESH_KEY, backend.js?v=8):
 * each file served through the service worker is compared byte for byte with
 * the file of the tree that should be served (old before, new after).
 * OLD_REF default: the parent of the last commit that changed sw.js, so the
 * shell really changes (HEAD~1 may be a reports-only commit).
 *   A  raw tree OLD_REF -> HEAD                           (sw.js changed)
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
const { execFileSync } = require("child_process");
const OLD = process.argv[2] || (execFileSync("git", ["-C", L.ROOT, "log", "-1", "--format=%H", "HEAD", "--", "sw.js"], { encoding: "utf8" }).trim() + "~1");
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

const FILES = ["confirm.html", "backend.js", "index.html"];
const read = (d, f) => { try { return fs.readFileSync(path.join(d, f), "utf8"); } catch (_) { return null; } };
// Which of FILES the copy serves (through its service worker) as in dir.
async function marks(page, base, dir) {
  const got = await page.evaluate(async ({ b, files }) => {
    const out = {};
    for (const f of files) { const r = await fetch(b + f); out[f] = r.ok ? await r.text() : null; }
    return { out, controlled: !!navigator.serviceWorker.controller };
  }, { b: base, files: FILES });
  const m = { controlled: got.controlled };
  for (const f of FILES) m[f] = got.out[f] !== null && got.out[f] === read(dir, f);
  m.all = FILES.every(f => m[f]);
  return m;
}
async function navMark(browser, base, dir) {
  const p = await browser.newPage();
  await p.goto(base + "confirm.html?a=manage&backend=mock#t=" + "ab".repeat(24), { waitUntil: "load" });
  await sleep(600);
  const want = read(dir, "confirm.html") || "";
  const r = await p.evaluate(() => ({ html: document.documentElement.outerHTML, fromSW: !!navigator.serviceWorker.controller }));
  await p.close();
  // outerHTML is the parsed document: compare the inline script, which the browser keeps verbatim.
  const script = (h) => (/<script>([\s\S]*?)<\/script>/.exec(h) || [])[1] || "";
  return { html: script(r.html) === script(want) && script(want) !== "", fromSW: r.fromSW };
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
  const before = await marks(page, base, from);
  info(`${name} installed old copy: ${JSON.stringify(before)}`);
  check(before.controlled && before["confirm.html"] && before["index.html"], `${name}: old copy installed and controlling (serves the old confirm.html and index.html)`, before);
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
    const mid = await marks(page, base, to);
    info(`${name} new worker waiting, old one still active, files it serves: ${JSON.stringify(mid)}`);
    const banner = await page.evaluate(() => { const b = [...document.querySelectorAll("[role=status], .update-banner, #updateBanner, .toast")].find(e => !e.hidden && /updated|new version|Reload/i.test(e.textContent)); return b ? b.textContent.trim().slice(0, 80) : null; });
    info(`${name} update banner: ${banner}`);
    await page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); const c = new Promise(r => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true })); reg.waiting.postMessage("skipWaiting"); await c; });
    await page.reload({ waitUntil: "load" });
    await sleep(1500);
  }
  const after = await marks(page, base, to);
  const nav = await navMark(browser, base, to);
  info(`${name} after Reload: ${JSON.stringify(after)}; confirm.html navigation: ${JSON.stringify(nav)}`);
  const ok = after.all && nav.html;
  await browser.close();
  await L.stopServer(srv);
  return { upd: upd.waiting, ok, after, nav };
}

(async () => {
  const a = await scenario("A raw tree", oldDir, newDir, 5771);
  check(a.upd && a.ok, "A: installed raw-tree copy picks up the new confirm.html, backend.js and index.html (sw.js changed)", a);
  const b = await scenario("B render build", oldPub, newPub, 5772);
  check(b.upd && b.ok, "B: installed production-style build picks up the new files (SHELL_VERSION stamped)", b);
  const c = await scenario("C sw.js unchanged", oldDir, cDir, 5773);
  info(`C (hypothetical: shell files changed, sw.js byte-identical): update found ${c.upd}, new files served ${c.ok}`);
  check(!c.upd && !c.ok, "C: as expected, without any sw.js change an installed copy keeps the old shell (why SHELL_VERSION must change with shell-only edits)", c);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
