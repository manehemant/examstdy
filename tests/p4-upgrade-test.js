#!/usr/bin/env node
/*
 * Real upgrade d99ff18 (Phase 2C, live) -> working tree (desktop redesign), both built
 * with their render.yaml, on one origin with the service worker installed.
 *   node tests/p4-upgrade-test.js [upgrade|stale]
 *   upgrade: history in 2C (sets, a full test, a half-done test, weak spots) at 1280x800;
 *            deploy; banner; Reload; every stored key byte-identical; the half-done test
 *            resumes in the new layout; finished test report keeps its scores; chart points.
 *   stale:   a 2C tab left open after another tab took the update keeps working with the
 *            same data, deletes nothing, and offers the update.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "d99ff18";
const PORT = 5740;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p4-upgrade-"));
const SITE = path.join(WORK, "site");
function renderBuild(dir) {
  const y = fs.readFileSync(path.join(dir, "render.yaml"), "utf8");
  execSync(/buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(y)[1].split("\n").map(s => s.trim()).join(" "), { cwd: dir, shell: "/bin/bash" });
  return path.join(dir, "public");
}
fs.mkdirSync(path.join(WORK, "old")); fs.mkdirSync(path.join(WORK, "new")); fs.mkdirSync(SITE);
execSync(`git -C "${ROOT}" archive ${OLD_REF} | tar -x -C "${WORK}/old"`);
execSync(`rsync -a --exclude tests --exclude .git --exclude .claude --exclude public "${ROOT}/" "${WORK}/new/"`);
const OLD_PUB = renderBuild(path.join(WORK, "old"));
const NEW_PUB = renderBuild(path.join(WORK, "new"));
const deploy = (pub) => execSync(`rsync -a --checksum --delete "${pub}/" "${SITE}/" && find "${SITE}" -type f -exec touch {} +`);
let server;
async function startServer() { server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: SITE, stdio: "ignore" }); for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } } }
async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
  const n = await page.evaluate(() => currentQuestions.length);
  for (let i = 0; i < n; i++) { await L.answer(page, i < right); await L.next(page); }
  await L.waitScreen(page, "results"); await page.click("#menuBtn"); await L.waitScreen(page, "landing");
}
const answerAll = (page, right) => page.evaluate((right) => { currentQuestions.forEach((q, i) => { goToQuestion(i); if (q._spr) { const input = document.getElementById("sprInput"); input.value = i < right ? q.answers[0] : "99999"; input.dispatchEvent(new Event("input", { bubbles: true })); } else selectOption(i < right ? q.correct : (q.correct + 1) % 4); }); }, right);
const snap = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
const scen = {};

scen.upgrade = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch({ viewport: { width: 1280, height: 800 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200, testDate: "2027-03-01" })));
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(page, "rw", 6); await playSet(page, "math", 7);
  // a finished full test
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  for (let m = 0; m < 4; m++) {
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await answerAll(page, [20, 18, 15, 14][m]); await page.evaluate(() => showModuleReview()); await page.click("#mrSubmit"); await sleep(400);
    if (m === 1) { await L.waitScreen(page, "testBreak"); await page.click("#tbResume"); }
    if (m < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 30000); await page.click("#trMenu"); await L.waitScreen(page, "landing");
  // a half-done one: 9 answers, question 4 marked
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro"); await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  await page.evaluate(() => { for (let i = 0; i < 9; i++) { goToQuestion(i); selectOption(currentQuestions[i]._spr ? 0 : currentQuestions[i].correct); } goToQuestion(3); toggleFlag(); });
  await page.click("#backBtn"); await L.waitScreen(page, "landing");
  const before = await snap(page);
  const old = await page.evaluate(() => ({ level: document.getElementById("planLevel").textContent, tests: loadTestHistory().map(e => [testSectionScaled(e, "rw"), testSectionScaled(e, "math")]), dots: document.querySelectorAll("#progressSvg circle").length, diamonds: document.querySelectorAll("#progressSvg path.chart-test").length }));
  info("2C state: " + JSON.stringify(old) + " keys " + Object.keys(before).sort().join(","));

  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const banner = await page.evaluate(() => ({ shown: !document.getElementById("updateBanner").hidden, text: document.getElementById("updateBanner").textContent.replace(/\s+/g, " ").trim(), newLayout: !!document.getElementById("paneDivider") }));
  check(banner.shown && !banner.newLayout, "the 2C page shows the update banner", banner);
  await L.shot(page, "p4-upgrade-banner-1280", false);
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(2500);
  check(await page.evaluate(() => !!document.getElementById("paneDivider")), "Reload brings up the redesign");
  const after = await snap(page);
  const changed = Object.keys(before).filter(k => before[k] !== after[k]);
  const added = Object.keys(after).filter(k => !(k in before));
  check(changed.length === 0, "every stored key is byte-identical after the upgrade", changed.map(k => [k, before[k].slice(0, 80), (after[k] || "").slice(0, 80)]));
  info("keys added by the new version: " + JSON.stringify(added));
  const now = await page.evaluate(() => ({ level: document.getElementById("planLevel").textContent, tests: loadTestHistory().map(e => [testSectionScaled(e, "rw"), testSectionScaled(e, "math")]), dots: document.querySelectorAll("#progressSvg circle").length, diamonds: document.querySelectorAll("#progressSvg path.chart-test").length, rows: document.querySelectorAll("#chartTable tbody tr").length }));
  check(now.level === old.level && JSON.stringify(now.tests) === JSON.stringify(old.tests) && now.dots === old.dots && now.diamonds === old.diamonds, "same level line, test scores and chart points after the upgrade", { old, now });
  await L.shot(page, "p4-upgrade-landing-1280", false);
  // resume the half-done test in the new layout
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro"); await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  const res = await page.evaluate(() => ({ answered: qStates.filter(s => s.selected !== null || (s.response && s.response.length)).length, flag: qStates[3].flagged, idx: currentIndex, bars: getComputedStyle(document.getElementById("quiz")).position, split: getComputedStyle(questionCard).display }));
  check(res.answered === 9 && res.flag && res.bars === "fixed", "the half-done test resumes in the new layout with its 9 answers and mark", res);
  await L.shot(page, "p4-upgrade-resumed-module-1280", false);
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // old report
  await page.evaluate(() => showTestReport(loadTestHistory()[0])); await L.waitScreen(page, "testReport");
  const rep = await page.evaluate(() => ({ total: document.getElementById("trTotal").textContent }));
  check(+rep.total === old.tests[0][0] + old.tests[0][1], "the finished test's report shows the same total", rep);
  await page.click('#testReport .review-filter input[value="wrong"]').catch(() => {}); await sleep(1500);
  await page.$$eval("#trReview .review-inline-details", ds => ds.slice(0, 2).forEach(d => { d.open = true; }));
  await sleep(300);
  check(log.errors.length === 0, "no page errors through the upgrade (including opening explanations in the report)", log.errors);
  await browser.close();
};

scen.stale = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch({ viewport: { width: 1280, height: 800 } });
  const t1 = await browser.newPage();
  const log = L.instrument(t1);
  t1._dialogAction = "accept";
  await t1.goto(BASE, { waitUntil: "networkidle0" });
  await t1.evaluate(() => localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })));
  await t1.reload({ waitUntil: "networkidle0" });
  await t1.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(t1, "rw", 4);
  const before = await snap(t1);
  deploy(NEW_PUB);
  const t2 = await browser.newPage();
  await t2.goto(BASE, { waitUntil: "networkidle0" });
  await t2.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const nav = t2.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await t2.click("#updateReload").catch(() => {}); await nav; await sleep(2500);
  check(await t2.evaluate(() => !!document.getElementById("paneDivider")), "tab 2 runs the redesign");
  await t1.bringToFront();
  // The stale 2C tab: data unchanged (same DATA_VERSION), so it keeps working.
  await t1.click(".section-card[data-section=math]");
  await t1.waitForFunction(() => !document.getElementById("loadingError").hidden || !document.getElementById("quiz").hidden, { timeout: 30000 }).catch(() => {});
  const st = await t1.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join(), err: document.getElementById("loadingError").hidden ? null : document.getElementById("loadingError").textContent }));
  check(st.screen === "quiz" && !st.err, "the stale 2C tab still opens a Math set (same data)", st);
  for (let i = 0; i < 10; i++) { await L.answer(t1, i % 2 === 0); await L.next(t1); }
  await L.waitScreen(t1, "results");
  const banner = await t1.evaluate(() => !document.getElementById("updateBanner").hidden);
  check(banner, "the stale tab offers the update on the results screen", banner);
  const aft = await snap(t1);
  const lost = Object.keys(before).filter(k => !(k in aft));
  const bankBefore = Object.values(JSON.parse(before["sat-prep-mistakes"] || "{}")).flat().length, bankAfter = Object.values(JSON.parse(aft["sat-prep-mistakes"] || "{}")).flat().length;
  check(lost.length === 0 && bankAfter >= bankBefore, "nothing deleted by the stale tab", { lost, bankBefore, bankAfter });
  // tab 2 sees the stale tab's new set
  await t2.reload({ waitUntil: "networkidle0" });
  const seen = await t2.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}")).flat().length);
  check(seen === bankAfter, "the redesign tab reads what the stale tab saved", { seen, bankAfter });
  check(log.errors.length === 0, "no page errors in the stale tab", log.errors);
  await browser.close();
};

(async () => {
  await startServer();
  for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scen)) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e).slice(0, 600)); }
  }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})();
