#!/usr/bin/env node
/*
 * Real upgrade 4fe45e4 (desktop redesign, live) -> working tree (Phase 4a), both built
 * with their render.yaml, on one origin with the service worker installed.
 *   node tests/p4a-upgrade-test.js
 *   History in 4fe45e4 (profile on SAT with a target, practice options saved with the
 *   old default "Mixed" and an explicit "Hard", sets, weak spots); deploy; banner; Reload;
 *   every stored key byte-identical on load; same plan and level line; the one-time grade
 *   question shows; legacy Mixed reads Auto, Hard stays Hard; answering the grade keeps
 *   the profile's other fields; a set afterwards records the new level store only.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "4fe45e4";
const PORT = 5741;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p4a-upgrade-"));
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
  const { browser } = await L.launch({ viewport: { width: 1440, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => {
    localStorage.setItem("sat-prep-profile", JSON.stringify({ test: "sat", testDate: "2027-03-01", targetScore: 1200, onboarded: true }));
    localStorage.setItem("sat-prep-practice", JSON.stringify({ rw: { topics: [], difficulty: "mixed", length: 10 }, math: { topics: [], difficulty: "hard", length: 10 } }));
  });
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(page, "rw", 6); await playSet(page, "math", 7);
  const before = await snap(page);
  const read = () => page.evaluate(() => ({ level: document.getElementById("planLevel").textContent, tasks: [...document.querySelectorAll(".plan-task .task-label")].map(e => e.textContent), dots: document.querySelectorAll("#progressSvg circle").length }));
  const old = await read();
  info("4fe45e4 state: " + JSON.stringify(old) + " keys " + Object.keys(before).sort().join(","));

  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden && !document.getElementById("gradePrompt")), "the 4fe45e4 page shows the update banner");
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(2500);
  check(await page.evaluate(() => !!document.getElementById("gradePrompt")), "Reload brings up Phase 4a");
  const after = await snap(page);
  // Data release 4 (2026-10): keys holding question IDs go through the schema-6 migration
  // (renamed IDs mapped, retired ones dropped); everything else is untouched.
  const ID_KEYS = ["sat-prep-schema", "sat-prep-seen", "sat-prep-mistakes", "sat-prep-mistakes-copy", "sat-prep-tests", "sat-prep-fulltest"];
  const changed = Object.keys(before).filter(k => before[k] !== after[k] && !ID_KEYS.includes(k));
  const added = Object.keys(after).filter(k => !(k in before));
  check(changed.length === 0, "every stored key without question IDs is byte-identical after the upgrade", changed.map(k => [k, before[k].slice(0, 120), (after[k] || "").slice(0, 120)]));
  check(after["sat-prep-schema"] === "6", "question-ID keys migrated (schema 6)", after["sat-prep-schema"]);
  check(added.length === 0, "nothing new is stored just by loading", added);
  const now = await read();
  check(JSON.stringify(now) === JSON.stringify(old), "same level line, plan tasks and chart points", { old, now });
  const ui = await page.evaluate(() => ({ prompt: !document.getElementById("gradePrompt").hidden, title: document.title, diffs: ["rw", "math"].map(s => loadPractice(s).difficulty), level: document.getElementById("skillLevel").textContent }));
  check(ui.prompt && ui.title === "SAT Prep", "the one-time grade question shows; title is SAT Prep", ui);
  check(ui.diffs.join() === "auto,hard", "the old default Mixed reads Auto; the explicit Hard stays", ui.diffs);
  check(/Medium/.test(ui.level), "no grade: both levels Medium", ui.level);
  await L.shot(page, "p4a-upgrade-landing-1440", false);
  await page.click('.gp-grade[data-grade="11"]'); await sleep(300);
  check(!(await L.visible(page, "#gradePrompt")), "grade 11 on SAT: nothing to offer, the question closes");
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-profile")));
  check(p.grade === 11 && p.test === "sat" && p.targetScore === 1200 && p.testDate === "2027-03-01" && p.onboarded === true, "answering keeps the profile's test, date and target", p);
  await page.reload({ waitUntil: "networkidle0" });
  check(!(await L.visible(page, "#gradePrompt")), "not asked again");
  await playSet(page, "rw", 8);
  const lv = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-level") || "null"));
  check(lv && lv.rw && lv.rw.sets.length === 1 && !lv.math, "a set afterwards records one R&W level entry", lv);
  check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
  await browser.close();
};

(async () => {
  await startServer();
  console.log("\n=== upgrade ===");
  try { await scen.upgrade(); } catch (e) { check(false, "upgrade crashed", String(e.stack || e).slice(0, 600)); }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})();
