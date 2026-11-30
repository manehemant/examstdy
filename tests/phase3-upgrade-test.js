#!/usr/bin/env node
/*
 * Real upgrade 9664e89 (2B, live) -> working tree (Phase 3), both built with their
 * render.yaml, one origin, service worker installed.
 *   node tests/phase3-upgrade-test.js [upgrade|stale|odds]
 * upgrade: a 2B user with practice over several (fake-clock) days, a finished and a
 *          half-done full test, weak spots incl. the 11 renamed probability questions
 *          and renamed style / parallel-structure questions; then deploy Phase 3.
 * stale  : 2B tabs left open across the deploy: (A) old data in memory meets IDs a
 *          Phase 3 tab already migrated; (B) the 2B tab loads Phase 3 data while
 *          storage still has old IDs. Counts weak spots lost for good.
 * odds   : how often a 2B in-progress test module contains a renamed question.
 *
 * Since data release 4 (2026-10 content audit) the working tree also removes
 * questions: the upgrade now lands on schema 6, and weak spots and seen entries
 * on removed (retired) questions are dropped, a removed question in the
 * half-done module is replaced (everything else resumes by position) and the
 * finished test's removed questions are listed as retired.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, renderBuild } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "9664e89";
const PORT = 5670;
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p3-upgrade-"));
const SITE = path.join(WORK, "site");
fs.mkdirSync(path.join(WORK, "old")); fs.mkdirSync(path.join(WORK, "new")); fs.mkdirSync(SITE);
L.gitArchive(OLD_REF, path.join(WORK, "old"));
L.copyTree(ROOT, path.join(WORK, "new"), ["tests", ".git", ".claude"]);
const OLD_PUB = renderBuild(path.join(WORK, "old"));
const NEW_PUB = renderBuild(path.join(WORK, "new"));
const deploy = (pub) => L.mirror(pub, SITE);
const renames = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/renames.json"))).ids;
const oldRen = JSON.parse(fs.readFileSync(path.join(OLD_PUB, "data/legacy/renames.json"))).ids;
const retired = new Set(JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/retired-v4.json"))).ids);
const current = (id) => renames[id] || id;
const oldData = {};
for (const s of ["writing", "math"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(OLD_PUB, "data", s + ".json")));
  oldData[s] = new Map(raw.questions.map(r => [r.id, r.t]));
}
// Renames since 2B of IDs live in 2B data (Phase 3's and the 2026-10 rebuild's).
const newlyRenamed = Object.keys(renames).filter(k => !(k in oldRen) && (oldData.writing.has(k) || oldData.math.has(k)));
const probIds = newlyRenamed.filter(id => id[0] === "m" && oldData.math.get(id) === "probability");
const styleIds = newlyRenamed.filter(id => id[0] === "w" && oldData.writing.get(id) === "style");
const structIds = newlyRenamed.filter(id => id[0] === "w" && oldData.writing.get(id) === "structure");
info(`renames since 2B of IDs live in 2B: ${newlyRenamed.length} (probability ${probIds.length}, style ${styleIds.length}, structure ${structIds.length}); retired IDs ${retired.size}`);

let server;
async function startServer() {
  server = L.serveStatic(SITE, PORT);
  for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } }
}
const DAY = 86400000;
const FAKE_CLOCK = `(() => {
  const RealDate = Date;
  const get = () => Number(sessionStorage.getItem("__off") || 0);
  window.__setOffset = (ms) => sessionStorage.setItem("__off", String(ms));
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(RealDate.now() + get()); else super(...a); }
    static now() { return RealDate.now() + get(); }
  }
  window.Date = FakeDate;
})();`;

// 2B app helpers (run in the page)
async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`);
  await L.waitScreen(page, "quiz", 60000);
  const n = await page.evaluate(() => currentQuestions.length);
  for (let i = 0; i < n; i++) { await L.answer(page, i < right); await L.next(page); }
  await L.waitScreen(page, "results");
  await page.click("#menuBtn");
}
async function forcedWrong(page, section, ids) {
  await page.click(`.section-card[data-section=${section}]`);
  await L.waitScreen(page, "quiz", 60000);
  const used = await page.evaluate((ids) => {
    const qs = ids.map(id => (sectionData.math && sectionData.math.byId.get(id)) || (sectionData.writing && sectionData.writing.byId.get(id))).filter(Boolean);
    currentQuestions = qs.map(q => ({ ...q }));
    qStates = currentQuestions.map(newQState);
    qs.forEach(q => seenIds[q._section].add(q._id)); saveSeen();
    currentIndex = 0; renderQuestion();
    return qs.map(q => ({ id: q._id, topic: q._topic }));
  }, ids);
  for (let i = 0; i < used.length; i++) { await L.answer(page, false); await L.next(page); }
  await L.waitScreen(page, "results");
  await page.click("#menuBtn");
  return used;
}
async function answerModule(page, right, upto) {
  await page.evaluate((right, upto) => {
    const n = upto || currentQuestions.length;
    for (let i = 0; i < n; i++) {
      goToQuestion(i);
      const q = currentQuestions[i];
      if (q._spr) { const input = document.getElementById("sprInput"); input.value = i < right ? q.answers[0] : "99999"; input.dispatchEvent(new Event("input", { bubbles: true })); }
      else selectOption(i < right ? q.correct : (q.correct + 1) % 4);
    }
  }, right, upto);
}
async function submitModule(page) {
  page._dialogAction = "accept";
  await page.evaluate(() => showModuleReview());
  await page.click("#mrSubmit"); await sleep(400);
}
async function fullTest(page) {
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  for (let m = 0; m < 4; m++) {
    await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
    await answerModule(page, m % 2 ? 15 : 19);
    await submitModule(page);
    if (m === 1) { await L.waitScreen(page, "testBreak"); await page.click("#tbResume"); }
    if (m < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 30000);
  await page.click("#trMenu");
}
async function snapshot(page) {
  return page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
}
// The old build's default test is PSAT 8/9, which left the site on 2026-11-29: a PSAT 8/9 test left
// in progress is discarded on upgrade (script.js loadFullTest). The resume checks run on the same
// half-done test marked PSAT/NMSQT & PSAT 10 (its modules don't depend on the scale).
const asPsatInProgress = (page) => page.evaluate(() => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); t.test = "psat"; localStorage.setItem("sat-prep-fulltest", JSON.stringify(t)); });
async function gotoDay(page, d) { await page.evaluate((ms) => window.__setOffset(ms), d * DAY); await page.reload({ waitUntil: "networkidle0" }); }

const scen = {};

scen.upgrade = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(FAKE_CLOCK);
  const log = L.instrument(page);
  await page.goto(BASE + "probe", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((ms) => sessionStorage.setItem("__off", String(ms)), -6 * DAY);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.skipOnboarding(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  // 2B usage over a week: days -6, -5, -3 (full test), -2, -1, 0
  await playSet(page, "rw", 6); await playSet(page, "math", 7);
  await gotoDay(page, -5); await playSet(page, "rw", 8);
  await gotoDay(page, -3); await fullTest(page);
  await gotoDay(page, -2); await playSet(page, "rw", 5);
  await gotoDay(page, -1); await playSet(page, "math", 9);
  await gotoDay(page, 0);
  const forced = [].concat(await forcedWrong(page, "math", probIds), await forcedWrong(page, "rw", styleIds.slice(0, 5).concat(structIds.slice(0, 5))));
  // a full test left half-done today
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  await answerModule(page, 8, 10);
  await page.evaluate(() => { goToQuestion(1); toggleFlag(); goToQuestion(12); toggleStrike(0); toggleStrike(2); toggleFlag(); goToQuestion(4); });
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  const psat89InProgress = JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-fulltest")));
  await asPsatInProgress(page);
  const before = await snapshot(page);
  const ft = JSON.parse(before["sat-prep-fulltest"]);
  const inProgIds = ft.modules[ft.mod].ids;
  const inProgRenamed = inProgIds.filter(id => renames[id] && !(id in oldRen));
  info(`2B state: schema ${before["sat-prep-schema"]}, scores days ${Object.keys(JSON.parse(before["sat-prep-scores"])).join(",")}, tests ${JSON.parse(before["sat-prep-tests"]).length}, weak spots ${Object.values(JSON.parse(before["sat-prep-mistakes"])).flat().length}, in-progress module has ${inProgRenamed.length} renamed question(s)`);
  check(forced.length === probIds.length + 10, `2B stored the ${probIds.length} renamed probability + 5 style + 5 structure weak spots`, forced.length);

  // ── deploy Phase 3 ──
  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden && typeof COACH === "undefined"), "2B page shows the update banner");
  log.requests.length = 0;
  const dialogs = [];
  page.on("dialog", d => dialogs.push(d.message()));
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(3500);
  const after = await snapshot(page);
  check(await page.evaluate(() => typeof COACH === "object"), "Reload brings up Phase 3");
  check(after["sat-prep-schema"] === "6", "schema 4 -> 6", after["sat-prep-schema"]);
  const reqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
  check(reqs.filter(u => u.includes("renames")).length === 1 && reqs.filter(u => u.includes("retired-v4")).length === 1, "renames.json and retired-v4.json fetched once", reqs);
  const mb = JSON.parse(before["sat-prep-mistakes"]), ma = JSON.parse(after["sat-prep-mistakes"]);
  const idsB = Object.values(mb).flat().map(x => x.id), itemsA = Object.values(ma).flat();
  const today = await page.evaluate(() => localDateString());
  const keptIds = idsB.map(current).filter(id => !retired.has(id));
  info(`weak spots: ${idsB.length} before, ${keptIds.length} expected after (${idsB.length - keptIds.length} on retired questions)`);
  check(JSON.stringify(itemsA.map(x => x.id).sort()) === JSON.stringify(keptIds.sort()), "every weak spot on a live question kept (renamed ones mapped), the ones on retired questions dropped", { before: idsB.length, after: itemsA.length, expected: keptIds.length });
  check(itemsA.filter(x => renames[idsB.find(id => current(id) === x.id)]).every(x => x.rel === 4), "renamed weak spots are stamped with release 4", itemsA.filter(x => x.rel !== 4).slice(0, 3));
  check(itemsA.every(x => x.due === today), "all weak spots due today after the upgrade", itemsA.filter(x => x.due !== today).slice(0, 3));
  check(await page.$eval("#mbDue", e => e.textContent).then(t => new RegExp(itemsA.length + " due today").test(t)), "menu shows all of them due today");
  const seenB = JSON.parse(before["sat-prep-seen"]), seenA = JSON.parse(after["sat-prep-seen"]);
  check(["reading", "writing", "math"].every(s => JSON.stringify(seenA[s]) === JSON.stringify(seenB[s].map(current).filter(id => !retired.has(id)))), "seen lists mapped in place, retired IDs left out");
  // streak / totals / badges honesty
  const daily = JSON.parse(after["sat-prep-daily"] || "{}"), stats = JSON.parse(after["sat-prep-stats"] || "{}"), badges = JSON.parse(after["sat-prep-badges"] || "{}");
  const streak = await page.$eval("#streakText", e => e.textContent);
  info("daily after migration: " + JSON.stringify(daily));
  info(`stats: total ${stats.total}, sets ${stats.sets}, tests ${stats.tests}, bestStreak ${stats.bestStreak}; badges ${Object.keys(badges).join(",")}; streak text "${streak}"`);
  const testAnswered = JSON.parse(before["sat-prep-tests"])[0].modules.reduce((n, m) => n + m.answers.filter(a => a !== null && a !== "").length, 0);
  check(stats.total === testAnswered, `totals = the finished test's ${testAnswered} answered questions (practice-set answers weren't stored before)`, stats.total);
  check(!Object.keys(badges).includes("q-100"), "no question-count badge inflation");
  // Honest backfill (changed on purpose): only day -3 shows the 20-question goal met (the
  // full test's stored answers); days -2 and -1 had 10-question sets, below the goal.
  const metDays = Object.keys(daily).filter(d => daily[d].met).sort();
  check(metDays.length === 1 && daily[metDays[0]].q >= 20 && /No streak yet/.test(streak), "streak backfill only where the data shows the goal met (the full-test day)", { metDays, streak });
  const goal20 = Object.entries(JSON.parse(before["sat-prep-scores"])).filter(([d]) => d !== today).map(([d, r]) => d + ":" + ["rw", "reading", "writing", "math"].reduce((n, k) => n + (r[k] || []).length, 0) * 10 + "q");
  info("questions per migrated day (10-question sets; the default goal is 20): " + goal20.join(" ") + " → below the goal, so not backfilled");
  // resume the half-done test
  await page.click("#ftResumeBtn").catch(() => {});
  await L.waitScreen(page, "testIntro", 5000).catch(() => {});
  await page.click("#tiStart").catch(() => {});
  await sleep(4000);
  const res = await page.evaluate(() => ({ screen: ["landing", "quiz", "testIntro", "loading"].filter(i => !document.getElementById(i).hidden).join(), test: localStorage.getItem("sat-prep-fulltest") !== null, answered: typeof qStates === "object" ? qStates.filter(s => s.selected !== null || (s.response && s.response.length)).length : null,
    sel: qStates.map(s => (s.selected !== null ? s.selected : s.response || null)), flags: qStates.map(s => s.flagged), struck: qStates.map(s => s.struck.join("")), idx: currentIndex, rem: fullTest && fullTest.modules[fullTest.mod].remainingMs }));
  const savedMod = ft.modules[ft.mod];
  // Positions whose question was removed get a replacement: unanswered, unmarked, nothing crossed out.
  const replacedAt = savedMod.ids.map((id, i) => (retired.has(current(id)) ? i : -1)).filter(i => i >= 0);
  const rep = new Set(replacedAt);
  const sameAnswers = JSON.stringify(res.sel) === JSON.stringify(savedMod.answers.map((a, i) => (rep.has(i) || a === undefined ? null : a)));
  const sameFlags = JSON.stringify(res.flags) === JSON.stringify(savedMod.flagged.map((f, i) => !rep.has(i) && Boolean(f)));
  const sameStruck = JSON.stringify(res.struck) === JSON.stringify(savedMod.struck.map((x, i) => (rep.has(i) ? [false, false, false, false] : (x || []).map(Boolean)).join("")));
  info(`half-done module: ${savedMod.ids.length} questions, ${replacedAt.length} retired (positions ${replacedAt.join(",")}), ${savedMod.answers.filter(a => a !== null).length} answered before`);
  check(res.screen === "quiz" && sameAnswers && sameFlags && sameStruck && res.idx === savedMod.index, "half-done test resumes with every answer, mark and cross-out by position, on the same question (replaced questions start blank)", { res: { screen: res.screen, idx: res.idx }, sameAnswers, sameFlags, sameStruck });
  const swapped = await page.evaluate((pos) => { const m = fullTest.modules[fullTest.mod]; return { ids: pos.map(i => m.ids[i]), topics: pos.map(i => m.topics[i]), live: pos.every(i => !!questionById(m.ids[i])), unique: new Set(fullTest.modules.flatMap(x => x.ids)).size === fullTest.modules.flatMap(x => x.ids).length, params: !Array.isArray(m.params) || pos.every(i => Array.isArray(m.params[i])), toast: document.getElementById("toast").textContent + " " + JSON.stringify(toastQueue) }; }, replacedAt);
  if (replacedAt.length) {
    check(swapped.live && swapped.unique && swapped.params, "each retired question was replaced by a live, unused question with its own item parameters", swapped);
    check(swapped.topics.every((t, k) => t === ft.modules[ft.mod].topics[replacedAt[k]]), "replacements are of the same question type", { was: replacedAt.map(i => ft.modules[ft.mod].topics[i]), now: swapped.topics });
    check(/replaced/.test(swapped.toast), "the student is told which questions were replaced", swapped.toast);
  }
  check(savedMod.remainingMs - res.rem >= 0 && savedMod.remainingMs - res.rem < 7000, "half-done test resumes with its time left (minus the ~4 s on screen after resuming)", { before: savedMod.remainingMs, after: res.rem });
  info("resume after upgrade: " + JSON.stringify(res) + " dialogs: " + JSON.stringify(dialogs));
  if (inProgRenamed.length) check(res.screen === "quiz", `in-progress test whose module has ${inProgRenamed.length} renamed question(s) can be resumed after the upgrade`, { res, dialogs });
  const answeredKept = savedMod.answers.filter((a, i) => a !== null && !rep.has(i)).length;
  check(res.screen === "quiz" && res.answered === answeredKept && !dialogs.some(d => /discarded/.test(d)), `in-progress test resumes with its ${answeredKept} answers on live questions, not discarded`, { res: { screen: res.screen, answered: res.answered }, dialogs });
  // reload: no second migration
  page._dialogAction = "accept";
  if (res.screen === "quiz") { await page.click("#backBtn"); await L.waitScreen(page, "landing"); }
  log.requests.length = 0;
  await page.reload({ waitUntil: "networkidle0" }); await sleep(2500);
  check(log.requests.filter(u => u.includes("renames")).length === 0, "renames not fetched again");
  // completed test report review: questions still found?
  await page.evaluate(() => { const e = loadTestHistory()[0]; showTestReport(e); });
  await page.evaluate(() => document.querySelectorAll("#trReview details").forEach(d => { d.open = true; }));
  await sleep(2500);
  const gone = await page.$$eval("#trReview .review-q", els => els.filter(e => /no longer in the question bank/.test(e.textContent)).length);
  const finished = JSON.parse(before["sat-prep-tests"])[0];
  const retiredInTest = finished.modules.reduce((n, m) => n + m.ids.filter(id => retired.has(current(id))).length, 0);
  const rows = await page.evaluate(() => ({ retired: document.querySelectorAll("#trReview li.retired").length, all: document.querySelectorAll("#trReview .review-list > li:not(.tr-loading)").length, text: (document.querySelector("#trReview li.retired") || { textContent: "" }).textContent.replace(/\s+/g, " ").trim(), score: document.getElementById("trTotal").textContent }));
  info(`finished 2B test report: ${rows.all} rows, ${rows.retired} retired (expected ${retiredInTest}); e.g. "${rows.text}"`);
  check(gone === 0 && rows.retired === retiredInTest && rows.all === finished.modules.reduce((n, m) => n + m.ids.length, 0), "finished test report lists every question; the retired ones say so (no error rows)", { gone, rows, retiredInTest });
  if (retiredInTest) check(/retired in a question-bank update/.test(rows.text) && /Answered|No answer/.test(rows.text), "a retired row says what happened and how it was answered", rows.text);
  // The old build's own PSAT 8/9 test left in progress: discarded cleanly (removed, no Resume).
  await page.evaluate((t) => localStorage.setItem("sat-prep-fulltest", JSON.stringify(t)), psat89InProgress);
  await page.reload({ waitUntil: "networkidle0" }); await sleep(1500);
  const disc = await page.evaluate(() => ({ kept: localStorage.getItem("sat-prep-fulltest"), resume: !document.getElementById("ftResume").hidden }));
  check(psat89InProgress.test === "psat89" && disc.kept === null && !disc.resume, "a PSAT 8/9 test left in progress (the old build's default) is discarded on upgrade: removed, no Resume", { was: psat89InProgress.test, disc });
  check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
  await L.shot(page, "p3-upgrade-report");
  await browser.close();
};

// Forces an in-progress 2B test whose current module includes renamed questions.
scen.resume = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const rlog = L.instrument(page); // accepts dialogs and records the last one
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.skipOnboarding(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000);
  await answerModule(page, 8, 10);
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // put two renamed structure questions into the saved module (as buildModule could have)
  await page.evaluate((ids) => { const t = JSON.parse(localStorage.getItem("sat-prep-fulltest")); t.modules[0].ids[20] = ids[0]; t.modules[0].ids[21] = ids[1]; localStorage.setItem("sat-prep-fulltest", JSON.stringify(t)); }, structIds);
  await asPsatInProgress(page);
  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(3000);
  rlog.lastDialog = null;
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro");
  await page.click("#tiStart"); await sleep(4000);
  const st = await page.evaluate(() => ({ screen: ["landing", "quiz"].filter(i => !document.getElementById(i).hidden).join(), test: localStorage.getItem("sat-prep-fulltest") !== null }));
  info("resume with 2 renamed questions in the module: " + JSON.stringify(st) + " dialog: " + rlog.lastDialog);
  check(st.screen === "quiz" && st.test, "a 2B test in progress with renamed questions survives the upgrade", { st, dialog: rlog.lastDialog });
  await browser.close();
};

scen.stale = async () => {
  // (A) Phase 3 tab migrates; a 2B tab with old data in memory then opens the weak-spot topic
  for (const variant of ["A-old-data-in-memory", "B-2B-tab-loads-new-data"]) {
    deploy(OLD_PUB);
    const { browser } = await L.launch();
    const t1 = await browser.newPage();
    const log1 = L.instrument(t1);
    await t1.goto(BASE, { waitUntil: "networkidle0" });
    await L.skipOnboarding(t1);
    await t1.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
    let topic, ids;
    if (variant.startsWith("A")) {
      const used = await forcedWrong(t1, "rw", styleIds.slice(0, 6));
      topic = used[0].topic; ids = used.map(u => u.id);
    } else {
      // weak spots on the renamed probability questions, saved earlier (math never opened in this tab)
      ids = probIds.slice();
      topic = "probability";
      await t1.evaluate((ids) => { const m = {}; m.probability = ids.map(id => ({ id, timesMissed: 1, timesFixed: 0 })); localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); localStorage.setItem("sat-prep-schema", "4"); }, ids);
      await t1.reload({ waitUntil: "networkidle0" });
    }
    const n0 = await t1.evaluate((t) => (JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t] || []).length, topic);
    deploy(NEW_PUB);
    if (variant.startsWith("A")) {
      // another tab takes the update and migrates
      const t2 = await browser.newPage();
      await t2.goto(BASE, { waitUntil: "networkidle0" });
      await t2.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
      const nav = t2.waitForNavigation({ timeout: 20000 }).catch(() => null);
      await t2.click("#updateReload"); await nav; await sleep(3500);
      info("[A] tab 2 on Phase 3: schema " + await t2.evaluate(() => localStorage.getItem("sat-prep-schema")));
      await t1.bringToFront();
    } else {
      // the 2B tab checks for updates (new worker waits) but keeps running; math isn't cached in the old data cache
      await t1.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
      await sleep(3000);
    }
    info(`[${variant}] data/math.json as the 2B tab sees it: ` + await t1.evaluate(async () => { const res = await fetch("data/math.json"); if (!res.ok) return "HTTP " + res.status + " (Phase 3 serves its data under data/v3/)"; const j = await res.json(); return j.kits ? "Phase 3 file" : "2B file"; }) + "; controller script " + await t1.evaluate(() => navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL));
    info(`[${variant}] in the 2B tab: sectionData.math loaded before click = ` + await t1.evaluate(() => !!sectionData.math) + "; after loading, saved IDs missing from its data: " + await t1.evaluate(async (ids) => { let d; try { d = await loadSection(ids[0][0] === "m" ? "math" : "writing"); } catch (e) { return "load failed (" + e.message + "), so nothing can be deleted"; } return ids.filter(id => !d.byId.has(id)).length + "/" + ids.length + (d.questions.length ? " (" + d.questions.length + " questions)" : ""); }, ids));
    await t1.click(`.mb-topic[data-bank-topic="${topic}"]`);
    await sleep(4000);
    const shown = await t1.evaluate(() => ({ screen: ["landing", "quiz", "loading"].filter(i => !document.getElementById(i).hidden).join(), label: document.getElementById("sectionLabel").textContent, err: document.getElementById("loadingError").hidden ? null : document.getElementById("loadingError").textContent }));
    const n1 = await t1.evaluate((t) => (JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t] || []).length, topic);
    info(`[${variant}] 2B tab opened ${topic} weak spots: ${JSON.stringify(shown)}; stored ${n0} -> ${n1}`);
    // now the 2B tab reloads into Phase 3: is anything recovered?
    if (variant.startsWith("B")) {
      await t1.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 5000 }).catch(() => {});
      const nav = t1.waitForNavigation({ timeout: 20000 }).catch(() => null);
      await t1.evaluate(() => { const b = document.getElementById("updateReload"); if (b && !document.getElementById("updateBanner").hidden) b.click(); else location.reload(); });
      await nav;
    } else {
      await t1.reload({ waitUntil: "networkidle0" });
    }
    await sleep(3500);
    const fin = await t1.evaluate((t) => ({ app: typeof COACH === "object" ? "Phase 3" : "2B", schema: localStorage.getItem("sat-prep-schema"), n: (JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t] || []).length }), topic);
    info(`[${variant}] after the stale tab reloads into ${fin.app}: ${topic} weak spots ${fin.n} of the original ${n0}`);
    check(fin.n === n0, `[${variant}] no weak spots lost when a stale 2B tab opens a review across the deploy`, { before: n0, afterStaleReview: n1, afterReload: fin.n });
    check(log1.errors.length === 0, `[${variant}] no page errors`, log1.errors);
    await browser.close();
  }
};

// The backup copy (sat-prep-mistakes-copy): restores what an older tab deleted, but
// must not bring back what Phase 3 cleared itself (spaced review done, confirmed gone).
scen.copy = async () => {
  deploy(NEW_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.skipOnboarding(page);
  await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz", 60000);
  const today = await page.evaluate(() => localDateString());
  const q = await page.evaluate(() => currentQuestions.filter(x => !x._spr).slice(0, 3).map(x => ({ id: x._id, topic: x._topic })));
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // three weak spots: A at its last step and due (one right answer clears it), B fresh, C a confirmed-gone ID
  await page.evaluate((q, today) => {
    const m = {};
    const add = (t, it) => (m[t] = m[t] || []).push(it);
    add(q[0].topic, { id: q[0].id, timesMissed: 1, timesFixed: 4, due: today, rel: 3 });
    add(q[1].topic, { id: q[1].id, timesMissed: 1, timesFixed: 0, due: today, rel: 3 });
    add("geometry", { id: "m0123456789", timesMissed: 1, timesFixed: 0, due: today, rel: 3 });
    saveMistakes(m);
  }, q, today);
  await page.reload({ waitUntil: "networkidle0" });
  // clear A through spaced review: the due review question A answered right
  await page.click("#mbReviewDue"); await L.waitScreen(page, "quiz", 30000);
  const n = await page.evaluate(() => currentQuestions.length);
  for (let i = 0; i < n; i++) { const id = await page.evaluate(() => currentQuestions[currentIndex]._id); await L.answer(page, id === q[0].id); await L.next(page); }
  await L.waitScreen(page, "results").catch(() => {});
  await page.click("#menuBtn").catch(() => {});
  await page.reload({ waitUntil: "networkidle0" }); await sleep(1500);
  const ids = await page.evaluate(() => Object.values(loadMistakes()).flat().map(x => x.id));
  info("after clearing A by review and the due session (C confirmed gone): " + JSON.stringify(ids));
  check(!ids.includes(q[0].id), "an item cleared by spaced review stays cleared after reloads (copy doesn't resurrect it)", ids);
  check(!ids.includes("m0123456789"), "an item pruned as confirmed gone stays gone (copy doesn't resurrect it)", ids);
  check(ids.includes(q[1].id), "the other weak spot is kept");
  // an older tab clears B legitimately (2B rule: two right answers) — simulated by writing only the main key
  await page.evaluate((id) => { const m = JSON.parse(localStorage.getItem("sat-prep-mistakes")); for (const t of Object.keys(m)) { m[t] = m[t].filter(x => x.id !== id); if (!m[t].length) delete m[t]; } localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); }, q[1].id);
  await page.reload({ waitUntil: "networkidle0" }); await sleep(1000);
  const back = await page.evaluate((id) => Object.values(loadMistakes()).flat().find(x => x.id === id) || null, q[1].id);
  info("an item an older tab removed (legitimately or not) after Phase 3 saved it: restored = " + !!back + (back ? " " + JSON.stringify(back) : ""));
  check(log.errors.length === 0, "no page errors (copy)", log.errors);
  await browser.close();
};

// A 2B user with sections cached upgrades, then goes offline.
scen.offline = async () => {
  const files = L.listFiles(NEW_PUB, "data");
  info("public/data: " + files.join(" "));
  check(files.some(f => f.startsWith("data/v4/")) && files.some(f => f.startsWith("data/legacy/")) && !files.some(f => /^data\/([a-z]+\.json|v3\/)/.test(f)), "public/ has data/v4/ and data/legacy/, no stale data/*.json or data/v3/");
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.skipOnboarding(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  await playSet(page, "rw", 4); await playSet(page, "math", 5); // caches both sections, leaves weak spots
  const cachesBefore = await page.evaluate(async () => Promise.all((await caches.keys()).map(async k => k + "[" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname).join(",") + "]")));
  info("2B caches: " + cachesBefore.join(" "));
  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload"); await nav; await sleep(3500);
  const cachesAfter = await page.evaluate(async () => Promise.all((await caches.keys()).map(async k => k + "[" + (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname).join(",") + "]")));
  info("Phase 3 caches: " + cachesAfter.join(" "));
  check(cachesAfter.filter(c => !/satprep-lib-/.test(c)).length === 2 && cachesAfter.some(c => /shell-/.test(c) && /coach\.js/.test(c)) && cachesAfter.some(c => /data\/v4\/math\.json/.test(c) && /data\/v4\/reading\.json/.test(c) && /data\/v4\/writing\.json/.test(c)), "previously cached sections re-fetched from data/v4/; old caches deleted", cachesAfter);
  check(!cachesAfter.some(c => /\/data\/(math|reading|writing)\.json/.test(c)), "no old data/*.json entries left in any cache");
  // offline: stop the server
  await L.stopServer(server); await sleep(500);
  log.failed.length = 0;
  await page.reload({ waitUntil: "networkidle0" });
  check(await page.evaluate(() => typeof COACH === "object" && !document.getElementById("landing").hidden), "offline: Phase 3 shell loads");
  for (const sec of ["rw", "math"]) {
    await page.click(`.section-card[data-section=${sec}]`);
    await L.waitScreen(page, "quiz", 15000).catch(() => {});
    check((await L.screen(page)).join() === "quiz", `offline: ${sec} (cached before the upgrade) opens`);
    page._dialogAction = "accept"; await page.click("#backBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
  }
  const due = await page.$("#mbReviewDue");
  if (due) {
    await due.click(); await L.waitScreen(page, "quiz", 15000).catch(() => {});
    check((await L.screen(page)).join() === "quiz", "offline: due review opens");
    await page.click("#backBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
  }
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro").catch(() => {});
  await page.click("#tiStart"); await L.waitScreen(page, "quiz", 15000).catch(() => {});
  check((await L.screen(page)).join() === "quiz", "offline: a full test can start (sections cached)");
  check(log.errors.length === 0, "no page errors offline", log.errors);
  await browser.close();
  await startServer();
};

scen.odds = async () => {
  deploy(OLD_PUB);
  const { browser } = await L.launch();
  const page = await browser.newPage();
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.skipOnboarding(page);
  await page.click(".section-card[data-section=rw]"); await L.waitScreen(page, "quiz", 60000);
  await page.click(".section-card[data-section=math]").catch(() => {});
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const r = await page.evaluate((renamed) => {
    const R = new Set(renamed);
    const out = {};
    for (const [label, mod] of [["R&W M1", { section: "rw", n: 1, tier: "standard" }], ["R&W M2 harder", { section: "rw", n: 2, tier: "harder" }], ["Math M1", { section: "math", n: 1, tier: "standard" }]]) {
      let hit = 0, total = 0;
      for (let i = 0; i < 400; i++) {
        const qs = buildModule(mod, "sat", new Set(), new Set());
        total += qs.filter(q => R.has(q._id)).length;
        if (qs.some(q => R.has(q._id))) hit++;
      }
      out[label] = { modulesWithRenamed: (hit / 4).toFixed(1) + "%", avgRenamedPerModule: (total / 400).toFixed(2) };
    }
    return out;
  }, newlyRenamed);
  info("2B modules containing a Phase-3-renamed question (400 draws each, seen lists empty): " + JSON.stringify(r));
  await browser.close();
};

(async () => {
  await startServer();
  const which = process.argv.slice(2);
  for (const n of which.length ? which : ["upgrade", "resume", "stale", "copy", "odds"]) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})();
