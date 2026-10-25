#!/usr/bin/env node
/*
 * Real upgrade 97b9038 (Phase 3, live) -> working tree (Phase 2C), both built with
 * their render.yaml on one origin with the service worker installed.
 *   node tests/phase2c-upgrade-test.js [upgrade|stale]
 * Since data release 4 (2026-10 content audit) the working tree has removed and
 * renamed questions, so the upgrade runs the schema-6 migration: question IDs in
 * weak spots, seen lists and tests are renamed, retired ones dropped (weak
 * spots, seen) or replaced when the half-done module opens; everything else is
 * unchanged.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "97b9038";
const PORT = 5700;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-2c-upgrade-"));
const SITE = path.join(WORK, "site");
function renderBuild(dir) {
  const y = fs.readFileSync(path.join(dir, "render.yaml"), "utf8");
  execSync(/buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(y)[1].split("\n").map(s => s.trim()).join(" "), { cwd: dir, shell: "/bin/bash" });
  return path.join(dir, "public");
}
fs.mkdirSync(path.join(WORK, "old")); fs.mkdirSync(path.join(WORK, "new")); fs.mkdirSync(SITE);
execSync(`git -C "${ROOT}" archive ${OLD_REF} | tar -x -C "${WORK}/old"`);
execSync(`rsync -a --exclude tests --exclude .git --exclude .claude "${ROOT}/" "${WORK}/new/"`);
const OLD_PUB = renderBuild(path.join(WORK, "old"));
const NEW_PUB = renderBuild(path.join(WORK, "new"));
const deploy = (pub) => execSync(`rsync -a --checksum --delete "${pub}/" "${SITE}/" && find "${SITE}" -type f -exec touch {} +`);
// Data release 4: renamed IDs and the IDs of removed (retired) questions.
const newRen = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/renames.json"))).ids;
const retired = new Set(JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/retired-v4.json"))).ids);
const cur = (id) => newRen[id] || id;
let server;
async function startServer() { server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: SITE, stdio: "ignore" }); for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } } }
const DAY = 86400000;
const FAKE_CLOCK = `(() => { const RealDate = Date; const get = () => Number(sessionStorage.getItem("__off") || 0);
  window.__setOffset = (ms) => sessionStorage.setItem("__off", String(ms));
  class FakeDate extends RealDate { constructor(...a) { if (a.length === 0) super(RealDate.now() + get()); else super(...a); } static now() { return RealDate.now() + get(); } }
  window.Date = FakeDate; })();`;
async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
  const n = await page.evaluate(() => currentQuestions.length);
  for (let i = 0; i < n; i++) { await L.answer(page, i < right); await L.next(page); }
  await L.waitScreen(page, "results"); await page.click("#menuBtn");
}
async function answerModule(page, right, upto) {
  await page.evaluate((right, upto) => { const n = upto || currentQuestions.length; for (let i = 0; i < n; i++) { goToQuestion(i); const q = currentQuestions[i];
    if (q._spr) { const input = document.getElementById("sprInput"); input.value = i < right ? q.answers[0] : "99999"; input.dispatchEvent(new Event("input", { bubbles: true })); }
    else selectOption(i < right ? q.correct : (q.correct + 1) % 4); } }, right, upto);
}
async function submitModule(page) { page._dialogAction = "accept"; await page.evaluate(() => showModuleReview()); await page.click("#mrSubmit"); await sleep(500); }
async function fullTest(page, rights) {
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  for (let m = 0; m < 4; m++) {
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await answerModule(page, rights[m]); await submitModule(page);
    if (m === 1) { await L.waitScreen(page, "testBreak"); await page.click("#tbResume"); }
    if (m < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 30000); await page.click("#trMenu");
}
const snap = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
const gotoDay = async (page, d) => { await page.evaluate((ms) => window.__setOffset(ms), d * DAY); await page.reload({ waitUntil: "networkidle0" }); };

const scen = {};
scen.upgrade = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(FAKE_CLOCK);
  const log = L.instrument(page);
  await page.goto(BASE + "probe", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((ms) => sessionStorage.setItem("__off", String(ms)), -4 * DAY);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "sat", targetScore: 1200 })); });
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(page, "rw", 8); await playSet(page, "math", 9);
  await gotoDay(page, -3); await playSet(page, "math", 4); await playSet(page, "rw", 10);
  await gotoDay(page, -2); await fullTest(page, [22, 20, 18, 16]);
  await gotoDay(page, -1); await playSet(page, "math", 10);
  await gotoDay(page, 0);
  // half-done test: 10 answers in R&W Module 1, one marked
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  await answerModule(page, 7, 10);
  await page.evaluate(() => { goToQuestion(3); toggleFlag(); goToQuestion(5); });
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  const before = await snap(page);
  const oldReport = await page.evaluate(() => { const e = loadTestHistory()[0]; return { rw: testSectionScaled(e, "rw"), math: testSectionScaled(e, "math") }; });
  const oldChart = await page.evaluate(() => [...document.querySelectorAll("#progressSvg circle, #progressSvg path.chart-test")].map(c => c.getAttribute("cy") || c.getAttribute("d").slice(0, 20)));
  info(`Phase 3 state: weak spots ${Object.values(JSON.parse(before["sat-prep-mistakes"] || "{}")).flat().length}, badges ${Object.keys(JSON.parse(before["sat-prep-badges"] || "{}")).join(",")}, scores ${before["sat-prep-scores"]}, old test score R&W ${oldReport.rw} Math ${oldReport.math}`);

  deploy(NEW_PUB);
  const servedFmt = {}; for (const f of ["reading", "writing", "math"]) servedFmt[f] = JSON.parse(fs.readFileSync(path.join(SITE, "data/v4", f + ".json"), "utf8")).format;
  check(Object.values(servedFmt).every(v => v === 3), "after deploy the server holds format-3 files", servedFmt);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden && typeof IRT === "undefined"), "Phase 3 page shows the update banner");
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(3000);
  check(await page.evaluate(() => typeof IRT === "object" && typeof FIGURES === "object"), "Reload brings up 2C (irt.js, figures.js loaded)");
  await page.waitForFunction(() => localStorage.getItem("sat-prep-schema") === "6", { timeout: 15000 }).catch(() => {});
  const after = await snap(page);
  for (const k of ["sat-prep-scores", "sat-prep-badges", "sat-prep-stats", "sat-prep-daily", "sat-prep-profile"]) {
    check(after[k] === before[k], `${k} unchanged by the upgrade`, { before: (before[k] || "").slice(0, 120), after: (after[k] || "").slice(0, 120) });
  }
  // Question IDs: renamed through renames.json; retired ones dropped from weak spots and seen lists.
  check(after["sat-prep-schema"] === "6", "schema 5 -> 6", after["sat-prep-schema"]);
  const mB = JSON.parse(before["sat-prep-mistakes"]), mA = JSON.parse(after["sat-prep-mistakes"]);
  const expM = {};
  for (const [t, arr] of Object.entries(mB)) { const kept = arr.filter(x => !retired.has(cur(x.id))).map(x => [cur(x.id), x.timesMissed, x.timesFixed, x.due].join("|")); if (kept.length) expM[t] = kept.sort(); }
  const gotM = {}; for (const [t, arr] of Object.entries(mA)) gotM[t] = arr.map(x => [x.id, x.timesMissed, x.timesFixed, x.due].join("|")).sort();
  info(`weak spots: ${Object.values(mB).flat().length} before, ${Object.values(mA).flat().length} after (${Object.values(mB).flat().filter(x => retired.has(cur(x.id))).length} on retired questions)`);
  check(JSON.stringify(gotM) === JSON.stringify(expM), "weak spots: renamed IDs mapped, retired ones dropped, counters and due dates unchanged", { before: Object.values(mB).flat().length, after: Object.values(mA).flat().length });
  const sB = JSON.parse(before["sat-prep-seen"]), sA = JSON.parse(after["sat-prep-seen"]);
  check(["reading", "writing", "math"].every(s => JSON.stringify(sA[s]) === JSON.stringify((sB[s] || []).map(cur).filter(id => !retired.has(id)))), "seen lists: renamed in place, retired left out");
  const tB = JSON.parse(before["sat-prep-tests"]), tA = JSON.parse(after["sat-prep-tests"]);
  check(JSON.stringify(tA.map(e => e.modules.map(m => m.ids))) === JSON.stringify(tB.map(e => e.modules.map(m => m.ids.map(cur)))) &&
    JSON.stringify(tA.map(e => e.sections)) === JSON.stringify(tB.map(e => e.sections)), "finished tests: IDs renamed, retired ones kept (their results still score), scores unchanged");
  const fB = JSON.parse(before["sat-prep-fulltest"]), fA = JSON.parse(after["sat-prep-fulltest"]);
  const goneB = fB.modules[0].ids.map((id, i) => (retired.has(cur(id)) ? i : -1)).filter(i => i >= 0);
  info(`half-done module: ${goneB.length} of its ${fB.modules[0].ids.length} questions retired (positions ${goneB.join(",")})`);
  check(JSON.stringify(fA.modules[0].ids) === JSON.stringify(fB.modules[0].ids.map(cur)) && JSON.stringify(fA.modules[0].answers) === JSON.stringify(fB.modules[0].answers) &&
    JSON.stringify(fA.modules[0].gone || []) === JSON.stringify(goneB), "test in progress: IDs renamed, answers untouched, retired positions noted", { gone: fA.modules[0].gone, goneB });
  // weak spots open
  const ms = JSON.parse(after["sat-prep-mistakes"]);
  const topic = Object.keys(ms)[0];
  await page.click(`.mb-topic[data-bank-topic="${topic}"]`); await sleep(4000);
  const wsr = await page.evaluate(() => ({ screen: ["landing", "loading", "quiz", "testIntro"].filter(i => !document.getElementById(i).hidden).join(), err: document.getElementById("loadingError").hidden ? null : document.getElementById("loadingError").textContent, text: document.getElementById("loadingText").textContent }));
  info(`weak-spot topic ${topic}: ${JSON.stringify(wsr)} failed: ${log.failed.slice(-4).join(" | ")}`);
  info("cached formats: " + JSON.stringify(await page.evaluate(async () => { const out = {}; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (/v4\/\w+\.json/.test(r.url)) { const j = await (await c.match(r)).json(); out[k + " " + new URL(r.url).pathname] = j.format; } } return out; })));
  info("network format of writing.json: " + await page.evaluate(async () => (await (await fetch("data/v4/writing.json?x=" + Math.random(), { cache: "no-store" })).json()).format));
  info("served files: " + execSync(`cd "${SITE}" && find data -type f | sort | tr "\\n" " "`).toString());
  info("caches: " + JSON.stringify(await page.evaluate(async () => Promise.all((await caches.keys()).map(async k => k + "[" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname).join(",") + "]")))));
  check(wsr.screen === "quiz", "a weak-spot review opens", wsr);
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // old finished test: old-method score and label
  const rep = await page.evaluate(() => { const e = loadTestHistory()[0]; showTestReport(e); return { rw: testSectionScaled(e, "rw"), math: testSectionScaled(e, "math"), irt: isIrtScored(e), note: document.getElementById("trNote").textContent, band: [...document.querySelectorAll(".tr-section-band")].map(x => x.textContent), list: document.getElementById("ftHistory").textContent }; });
  check(rep.rw === oldReport.rw && rep.math === oldReport.math && !rep.irt, "old finished test keeps its old scores", { rep, oldReport });
  check(/old method/i.test(rep.note) && rep.band.every(b => /Old scoring/.test(b)), "old test labelled 'Scored with the old method'", rep);
  await L.shot(page, "p2c-upgrade-old-report");
  await page.click("#trMenu");
  check(/old scoring/.test(await page.$eval("#ftHistory", e => e.textContent)), "past-tests list marks it 'old scoring'");
  // chart: old values vs new
  const chartDots = await page.evaluate(() => [...document.querySelectorAll("#progressSvg circle")].map(c => ({ cy: +c.getAttribute("cy"), fill: c.getAttribute("fill") })));
  info("chart points after upgrade: " + JSON.stringify(chartDots));
  // Fix round: every pre-upgrade practice point is hollow ("old scoring"), none is filled,
  // there is no trend line through them, the old full test is a hollow diamond, the legend says so.
  const c1 = await page.evaluate(() => ({ filled: document.querySelectorAll("#progressSvg circle.chart-dot").length, hollow: [...document.querySelectorAll("#progressSvg circle.chart-dot-old")].map(c => c.querySelector("title") && c.querySelector("title").textContent),
    lines: document.querySelectorAll("#progressSvg path:not(.chart-test)").length, oldDiamonds: document.querySelectorAll("#progressSvg path.chart-test-old").length, legend: !document.getElementById("legendOld").hidden }));
  info("chart after upgrade: " + JSON.stringify(c1));
  check(c1.filled === 0 && c1.hollow.length === chartDots.length && c1.hollow.every(t => /Old scoring/.test(t || "")) && c1.lines === 0, "after the upgrade every old practice point is hollow and labelled, with no trend line through them", c1);
  check(c1.oldDiamonds === 2 && c1.legend, "the old full test is drawn as hollow diamonds and the legend explains old scoring", c1);
  await L.shot(page, "p2c-upgrade-chart-hollow", false);
  // a new practice set today: compare its point with the old fraction-correct points
  await playSet(page, "math", 10);
  const sc = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-scores")));
  info("scores after a new 10/10 math set: " + JSON.stringify(sc));
  const oldSc = JSON.parse(before["sat-prep-scores"]);
  const untouched = Object.entries(oldSc).every(([d, rec]) => ["reading", "writing", "math", "rw"].every(k => JSON.stringify(rec[k] || []) === JSON.stringify((sc[d] || {})[k] || [])));
  const todayD = await page.evaluate(() => localDateString());
  check(untouched && sc[todayD] && sc[todayD].irt && sc[todayD].irt.math.length === 1, "a new set adds under today's irt; every old stored value is unchanged", { today: sc[todayD] });
  const c2 = await page.evaluate(() => ({ filled: document.querySelectorAll("#progressSvg circle.chart-dot").length, hollow: document.querySelectorAll("#progressSvg circle.chart-dot-old").length }));
  check(c2.filled === 1 && c2.hollow === chartDots.length, "the new set is a filled point; the old points stay hollow", c2);
  // resume the half-done test
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  const res = await page.evaluate(() => ({ answered: qStates.filter(s => s.selected !== null || (s.response && s.response.length)).length, flag: qStates[3].flagged, n: currentQuestions.length, live: currentQuestions.every(q => !!questionById(q._id)) }));
  const keptAnswers = fB.modules[0].answers.filter((a, i) => a !== null && !goneB.includes(i)).length;
  check(res.answered === keptAnswers && res.flag === !goneB.includes(3) && res.n === 27 && res.live, `half-done Phase 3 test resumes with its ${keptAnswers} answers on live questions and its mark (${goneB.length} retired question(s) replaced, unanswered)`, res);
  // finish it: route + scoring with old-format module (no pretest/params)
  await answerModule(page, 18); await submitModule(page);
  const m1 = await page.evaluate(() => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); return { theta: t.modules[0].theta, tier: t.modules[1].tier, pretest: t.modules[0].pretest, params: (t.modules[0].params || []).length, correct: t.modules[0].correct }; });
  info("old-format Module 1 after submit: " + JSON.stringify(m1));
  check(typeof m1.theta === "number" && ["harder", "easier"].includes(m1.tier) && m1.params === 27 && m1.correct === 18, "old-format module is routed by θ, all 27 counted (no pretest), parameters filled in", m1);
  for (let m = 1; m < 4; m++) {
    await L.waitScreen(page, m === 2 ? "testBreak" : "testIntro", 30000).catch(() => {});
    if (m === 2) { await page.click("#tbResume"); await L.waitScreen(page, "testIntro"); }
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await answerModule(page, 15); await submitModule(page);
  }
  await L.waitScreen(page, "testReport", 30000);
  const r2 = await page.evaluate(() => { const e = loadTestHistory().slice(-1)[0]; return { irt: isIrtScored(e), rw: testSectionScaled(e, "rw"), math: testSectionScaled(e, "math"), range: [testSectionRange(e, "rw"), testSectionRange(e, "math")], totals: [e.sections.rw.total, e.sections.math.total], note: document.getElementById("trNote").textContent }; });
  info("finished resumed test: " + JSON.stringify(r2));
  check(r2.irt && r2.range[0] && r2.totals[0] === 52 && r2.totals[1] === 40, "resumed test is IRT-scored: R&W 27 + 25 scored, Math 20 + 20", r2);
  await L.shot(page, "p2c-upgrade-new-report");
  await page.click("#trMenu");
  const chart2 = await page.evaluate(() => ({ dots: [...document.querySelectorAll("#progressSvg circle")].length, diamonds: document.querySelectorAll("#progressSvg path.chart-test").length }));
  info("chart after: " + JSON.stringify(chart2));
  await L.shot(page, "p2c-upgrade-chart");
  check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
  await browser.close();
};

scen.stale = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const t1 = await browser.newPage();
  const log = L.instrument(t1);
  await t1.goto(BASE, { waitUntil: "networkidle0" });
  await t1.evaluate(() => localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })));
  await t1.reload({ waitUntil: "networkidle0" });
  await t1.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(t1, "rw", 3); // writing/reading cached, weak spots saved
  const n0 = await t1.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().length);
  const ids0 = await t1.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().map(x => x.id));
  // seed a math weak spot (math never opened in this tab)
  const mid = JSON.parse(fs.readFileSync(path.join(OLD_PUB, "data/v3/math.json"))).questions[5];
  await t1.evaluate((id, t) => { const m = JSON.parse(localStorage.getItem("sat-prep-mistakes")); (m[t] = m[t] || []).push({ id, timesMissed: 1, timesFixed: 0, due: "2000-01-01", rel: 3 }); saveMistakes(m); }, mid.id, mid.t);
  deploy(NEW_PUB);
  // another tab takes the update
  const t2 = await browser.newPage();
  await t2.goto(BASE, { waitUntil: "networkidle0" });
  await t2.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const nav = t2.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await t2.click("#updateReload").catch(() => {}); await nav; await sleep(2500);
  info("tab 2 on 2C: " + await t2.evaluate(() => typeof IRT === "object"));
  await t1.bringToFront();
  // stale Phase 3 tab opens Math (not in memory) -> format 3 data
  await t1.click(".section-card[data-section=math]");
  await t1.waitForFunction(() => !document.getElementById("loadingError").hidden || !document.getElementById("quiz").hidden, { timeout: 15000 }).catch(() => {});
  const st = await t1.evaluate(() => ({ screen: ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join(), err: document.getElementById("loadingError").textContent, btn: document.getElementById("loadingRetry").textContent }));
  info("stale Phase 3 tab opening Math: " + JSON.stringify(st));
  check(st.screen === "loading" && /has been updated/.test(st.err) && st.btn === "Reload", "stale Phase 3 tab: format-3 data → 'SAT Prep has been updated… Reload'", st);
  await L.shot(t1, "p2c-stale-phase3", false);
  // due review in the stale tab (math weak spot): nothing deleted
  await t1.click("#loadingBack").catch(() => {});
  const due = await t1.$("#mbReviewDue");
  if (due) { await due.click(); await sleep(3000); info("stale tab due review: " + await t1.evaluate(() => (document.getElementById("loadingError").hidden ? "" : document.getElementById("loadingError").textContent) + " screen " + ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join())); }
  const n1 = await t1.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().length);
  // Tab 2's migration (schema 6) dropped the weak spots on retired questions; the stale tab must delete nothing more.
  const live0 = ids0.concat([mid.id]).filter(id => !retired.has(cur(id))).length;
  info(`weak spots: ${n0 + 1} before the deploy, ${live0} on live questions`);
  check(n1 === live0, "stale tab deleted no weak spots (only tab 2's migration dropped the retired ones)", { before: n0 + 1, live: live0, after: n1 });
  // Reload button activates 2C
  await t1.click("#loadingBack").catch(() => {}); await sleep(300);
  await t1.click(".section-card[data-section=math]"); await sleep(1500);
  const nav2 = t1.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await t1.click("#loadingRetry").catch(() => {}); const navd = await nav2; await sleep(2500);
  check(!!navd && await t1.evaluate(() => typeof IRT === "object"), "Reload in the stale tab brings up 2C");
  const n2 = await t1.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().length);
  check(n2 === live0, "weak spots intact after reloading into 2C", { n2, live0 });
  check(log.errors.length === 0, "no page errors in the stale tab", log.errors);
  await browser.close();
};

(async () => {
  await startServer();
  for (const n of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scen)) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})();
