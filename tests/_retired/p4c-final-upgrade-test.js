#!/usr/bin/env node
/*
 * Tester's final Phase 4c check: a real upgrade from master (the live app, no
 * accounts, data release 3) to the working tree (accounts, data release 4),
 * both built with their own render.yaml and served on one origin with the
 * service worker installed.
 *   node tests/p4c-final-upgrade-test.js [rw|math]
 *     rw    the half-done test is in Reading and Writing Module 1
 *     math  the half-done test is in Math Module 1 (R&W modules finished)
 * History on master over four (fake-clock) days: practice sets with misses, one
 * finished full test, then a half-done test. Into that saved progress the test
 * plants questions that data release 4 retires or renames (master's own
 * questions): weak spots, a finished test's module, and answered and unanswered
 * slots of the module in progress (choice and typed-answer slots in math).
 * Then the new build is deployed; the master tab shows the update banner;
 * Reload; the student signs up (mock backend), confirms the email, and the app
 * opens with the device's progress. Checks: schema 6, renamed IDs mapped,
 * retired weak spots dropped with the notice, seen lists, finished tests'
 * scores unchanged and their retired rows in the review, the half-done test
 * resumes with replacements of the same topic / difficulty / answer type,
 * finishing it saves no weak spot on a retired question, the progress reaches
 * the (mock) server already migrated, and no page errors.
 * OLD_REF (default master) picks the old build.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, renderBuild } = L;

const ROOT = path.resolve(__dirname, "..");
const OLD_REF = process.env.OLD_REF || "master";
const PORT = Number(process.env.PORT || 5760);
const BASE = `http://127.0.0.1:${PORT}/`;
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-final-upgrade-"));
const SITE = path.join(WORK, "site");
fs.mkdirSync(path.join(WORK, "old")); fs.mkdirSync(path.join(WORK, "new")); fs.mkdirSync(SITE);
L.gitArchive(OLD_REF, path.join(WORK, "old"));
L.copyTree(ROOT, path.join(WORK, "new"), ["tests", ".git", ".claude", "public", "reports"]);
const OLD_PUB = renderBuild(path.join(WORK, "old"));
const NEW_PUB = renderBuild(path.join(WORK, "new"));
const deploy = (pub) => L.mirror(pub, SITE);
const ren = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/renames.json"))).ids;
const retiredAll = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/legacy/retired-v4.json"))).ids;
const retired = new Set(retiredAll);
// Mode "scurve" (fix round 5): math mode, but every planted retired question is
// one of the 18 S-shaped scatterplots retired in bank fix round 4.
const SCURVE = "m082e19b4e9 m128403a1b5 m13d55cbd92 m3d3332f20d m469297406a m53111a35d6 m719b3a39f9 m7d4af6104a m83bfc8cdad m8fa252ae45 mace10a7954 mbf0735669f mdbdc1073e2 me322951901 me9959c3eba mf20b3cc282 mf539903da0 mfd5fece411".split(" ");
let retiredList = retiredAll;
const cur = (id) => ren[id] || id;
// New bank: id -> { t, d, spr }
const NEWQ = {};
for (const s of ["reading", "writing", "math"]) {
  const d = JSON.parse(fs.readFileSync(path.join(NEW_PUB, "data/v4", s + ".json"), "utf8"));
  for (const r of d.questions) NEWQ[r.id] = { s, t: r.t, d: r.d, spr: Array.isArray(r.a) };
}
let renamedList = Object.keys(ren);
const renamedAll = renamedList;
// Mode "r6" (tester, fix round 6): rw mode, but every planted renamed question
// is a master question whose current ID is new in bank fix round 6 (the 504
// changed items; IDs absent at R6_PREV, default 6657bc6), and all of them are
// also added to the weak spots and seen lists.
function r6Renamed() {
  const { execFileSync } = require("child_process");
  const prev = new Set();
  for (const s of ["reading", "writing", "math"]) for (const q of JSON.parse(execFileSync("git", ["-C", ROOT, "show", (process.env.R6_PREV || "6657bc6") + ":data/v4/" + s + ".json"], { encoding: "utf8", maxBuffer: 1 << 30 })).questions) prev.add(q.id);
  const added = new Set(Object.keys(NEWQ).filter(id => !prev.has(id)));
  return Object.keys(ren).filter(k => added.has(ren[k]));
}

let server;
async function startServer() { server = L.serveStatic(SITE, PORT); for (let i = 0; i < 50; i++) { try { await fetch(BASE); return; } catch (_) { await sleep(100); } } }
const DAY = 86400000;
const FAKE_CLOCK = `(() => { const RealDate = Date; const get = () => Number(sessionStorage.getItem("__off") || 0);
  window.__setOffset = (ms) => sessionStorage.setItem("__off", String(ms));
  class FakeDate extends RealDate { constructor(...a) { if (a.length === 0) super(RealDate.now() + get()); else super(...a); } static now() { return RealDate.now() + get(); } }
  window.Date = FakeDate; })();`;
const TOASTS = `(() => { window.__toasts = []; const watch = () => { const t = document.getElementById("toast"); if (!t) return setTimeout(watch, 50);
  new MutationObserver(() => { if (!t.hidden && t.textContent) { const s = t.textContent.trim(); if (window.__toasts[window.__toasts.length - 1] !== s) window.__toasts.push(s); } }).observe(t, { childList: true, subtree: true, attributes: true }); };
  document.addEventListener("DOMContentLoaded", watch);
  window.__writes = JSON.parse(sessionStorage.getItem("__writes") || "[]");
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (this === window.localStorage && (k === "sat-prep-schema" || k === "sat-prep-mistakes")) { window.__writes.push([performance.timeOrigin + performance.now() | 0, location.pathname + location.search.slice(0, 20), k, k === "sat-prep-schema" ? v : JSON.stringify(Object.values(JSON.parse(v)).flat().length), (new Error().stack || "").split(String.fromCharCode(10)).slice(2, 6).map(x => x.trim().split(location.origin).join("")).join(" < ")]); try { sessionStorage.setItem("__writes", JSON.stringify(window.__writes.slice(-80))); } catch (_) {} } return set.call(this, k, v); };
  const origCel = () => { if (typeof celebrate !== "function") return setTimeout(origCel, 30); const c = window.celebrate; window.celebrate = function (i, t, x) { window.__writes.push([Date.now(), "toast", t, x]); try { sessionStorage.setItem("__writes", JSON.stringify(window.__writes.slice(-80))); } catch (_) {} return c.apply(this, arguments); }; }; origCel();
  })();`;
async function playSet(page, section, right) {
  await page.click(`.section-card[data-section=${section}]`); await L.waitScreen(page, "quiz", 60000);
  const n = await page.evaluate(() => currentQuestions.length);
  for (let i = 0; i < n; i++) { await L.answer(page, i < right); await L.next(page); }
  await L.waitScreen(page, "results"); await page.click("#menuBtn"); await L.waitScreen(page, "landing");
}
async function answerModule(page, right, upto) {
  await page.evaluate((right, upto) => { const n = upto || currentQuestions.length; for (let i = 0; i < n; i++) { goToQuestion(i); const q = currentQuestions[i];
    if (q._spr) { const input = document.getElementById("sprInput"); input.value = i < right ? q.answers[0] : "99999"; input.dispatchEvent(new Event("input", { bubbles: true })); }
    else selectOption(i < right ? q.correct : (q.correct + 1) % 4); } }, right, upto);
}
async function submitModule(page) { page._dialogAction = "accept"; await page.evaluate(() => showModuleReview()); await page.click("#mrSubmit"); await sleep(600); }
async function startModule(page) { await page.click("#tiStart"); await L.waitScreen(page, "quiz", 60000); }
const snap = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
const gotoDay = async (page, d) => { await page.evaluate((ms) => window.__setOffset(ms), d * DAY); await page.reload({ waitUntil: "networkidle0" }); };
const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  if (n === "app") return document.getElementById("authScreen").hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !document.getElementById("authScreen").hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
    if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
  }
};

async function plantInModule(page, where, slots, kind) {
  // where: "fulltest" (module index in the test in progress) or "history" (first finished test, module index)
  return page.evaluate((where, slots, kind, ret, renamed) => {
    const pool = new Set(kind === "retired" ? ret : renamed);
    const t = where.kind === "fulltest" ? JSON.parse(localStorage.getItem("sat-prep-fulltest")) : JSON.parse(localStorage.getItem("sat-prep-tests"))[0];
    const mod = t.modules[where.mod];
    const used = new Set(t.modules.flatMap(m => m.ids || []));
    const done = [];
    for (const i of slots) {
      const old = questionById(mod.ids[i]);
      if (!old) { done.push({ i, err: "slot question not loaded" }); continue; }
      const sec = old._section;
      const base = sectionData[sec].questions.filter(q => pool.has(q._id) && !used.has(q._id) && isSpr(q) === isSpr(old) && (!q.passage || !t.modules.some(m => (m.ids || []).some(id => { const z = questionById(id); return z && z.passage === q.passage; }))));
      let cand = base.filter(q => q._topic === old._topic && difficultyFor(q) === difficultyFor(old));
      if (!cand.length) cand = base.filter(q => q._topic === old._topic);
      if (!cand.length && sec === "math") cand = base;
      if (!cand.length) { done.push({ i, err: "no candidate", topic: old._topic, d: difficultyFor(old), spr: isSpr(old) }); continue; }
      const q = cand[Math.floor(Math.random() * cand.length)];
      used.add(q._id);
      mod.ids[i] = q._id;
      if (Array.isArray(mod.topics)) mod.topics[i] = q._topic;
      if (Array.isArray(mod.params)) mod.params[i] = compactParams(q);
      done.push({ i, id: q._id, topic: q._topic, d: difficultyFor(q), spr: isSpr(q), answered: mod.answers ? mod.answers[i] : undefined });
    }
    if (where.kind === "fulltest") localStorage.setItem("sat-prep-fulltest", JSON.stringify(t));
    else { const list = JSON.parse(localStorage.getItem("sat-prep-tests")); list[0] = t; localStorage.setItem("sat-prep-tests", JSON.stringify(list)); }
    return done;
  }, where, slots, kind, retiredList, renamedList);
}

async function run(mode) {
  deploy(OLD_PUB);
  const { browser } = await L.launch({ autologin: false });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(FAKE_CLOCK);
  await page.evaluateOnNewDocument(TOASTS);
  const log = L.instrument(page);
  await page.goto(BASE + "probe", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((ms) => sessionStorage.setItem("__off", String(ms)), -4 * DAY);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", targetScore: 1100, grade: 9 })); });
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
  const oldVer = await page.evaluate(() => ({ hasAccount: typeof SATPREP_ACCOUNT !== "undefined", schema: localStorage.getItem("sat-prep-schema") }));
  info(`old build (${OLD_REF}): ${JSON.stringify(oldVer)}`);
  await playSet(page, "rw", 6); await playSet(page, "math", 7);
  await gotoDay(page, -3); await playSet(page, "math", 4); await playSet(page, "rw", 8);
  // finished full test
  await gotoDay(page, -2);
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  for (let m = 0; m < 4; m++) {
    await startModule(page); await answerModule(page, [20, 18, 15, 14][m]); await submitModule(page);
    if (m === 1) { await L.waitScreen(page, "testBreak"); await page.click("#tbResume"); }
    if (m < 3) await L.waitScreen(page, "testIntro");
  }
  await L.waitScreen(page, "testReport", 30000); await page.click("#trMenu"); await L.waitScreen(page, "landing");
  await gotoDay(page, -1); await playSet(page, "math", 5);
  await gotoDay(page, 0);
  // half-done test
  await page.click("#ftStart"); await L.waitScreen(page, "testIntro");
  if (mode === "math") {
    for (let m = 0; m < 2; m++) {
      await startModule(page); await answerModule(page, 19); await submitModule(page);
      if (m === 1) { await L.waitScreen(page, "testBreak"); await page.click("#tbResume"); }
      await L.waitScreen(page, "testIntro");
    }
  }
  await startModule(page);
  await answerModule(page, 7, 12);
  await page.evaluate(() => { goToQuestion(3); toggleFlag(); goToQuestion(15); toggleFlag(); goToQuestion(5); });
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");

  // Plant retired / renamed master questions.
  const ftMod = mode === "math" ? 2 : 0;
  const ft0 = JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-fulltest")));
  // math: find a typed-answer slot answered and one unanswered
  let slotsRet = [2, 3, 15, 20];
  if (mode === "math") {
    const m = ft0.modules[ftMod];
    const sprSlots = m.struck.map((s, i) => (Array.isArray(s) && s.length === 0 ? i : -1)).filter(i => i >= 0);
    const ans = sprSlots.filter(i => i < 12), un = sprSlots.filter(i => i >= 12);
    slotsRet = [2, 3, 15, ans[0], un[0]].filter(i => i !== undefined);
    info(`math module SPR slots: ${sprSlots.join(",")}; planted retired at ${slotsRet.join(",")}`);
  }
  const plantedRet = await plantInModule(page, { kind: "fulltest", mod: ftMod }, slotsRet, "retired");
  const plantedRen = await plantInModule(page, { kind: "fulltest", mod: ftMod }, [6, 16], "renamed");
  info("planted in the module in progress: retired " + JSON.stringify(plantedRet) + " renamed " + JSON.stringify(plantedRen));
  check(plantedRet.filter(p => p.id).length >= 2 && plantedRen.filter(p => p.id).length >= 1, "planting in the half-done module worked (at least 2 retired, 1 renamed)", { plantedRet, plantedRen });
  const plantedHistRet = await plantInModule(page, { kind: "history", mod: retiredList !== retiredAll ? 2 : 0 }, [1, 4], "retired");
  const plantedHistRen = await plantInModule(page, { kind: "history", mod: 2 }, [3], "renamed");
  info("planted in the finished test: retired " + JSON.stringify(plantedHistRet) + " renamed " + JSON.stringify(plantedHistRen));
  // weak spots on retired and renamed master questions
  const plantedMis = await page.evaluate((ret, renamed) => {
    const R = new Set(ret), N = new Set(renamed);
    const m = JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}");
    const out = { ret: [], ren: [] };
    for (const s of ["reading", "writing", "math"]) {
      if (!sectionData[s]) continue;
      const r = sectionData[s].questions.filter(q => R.has(q._id)).slice(0, 3);
      const n = sectionData[s].questions.filter(q => N.has(q._id)).slice(0, 3);
      for (const q of r) { (m[q._topic] = m[q._topic] || []).push({ id: q._id, timesMissed: 2, timesFixed: 1, due: "2000-01-01", step: 1 }); out.ret.push(q._id); }
      for (const q of n) { (m[q._topic] = m[q._topic] || []).push({ id: q._id, timesMissed: 1, timesFixed: 0, due: "2000-01-01", step: 0 }); out.ren.push(q._id); }
    }
    // a topic whose only weak spots are retired
    const vq = sectionData.reading && sectionData.reading.questions.filter(q => R.has(q._id) && q._topic === "main-idea").slice(0, 2);
    if (vq && vq.length) { m["main-idea"] = vq.map(q => ({ id: q._id, timesMissed: 1, timesFixed: 0, due: "2000-01-01", step: 0 })); out.onlyRetiredTopic = "main-idea"; out.ret.push(...vq.map(q => q._id)); }
    localStorage.setItem("sat-prep-mistakes", JSON.stringify(m));
    return out;
  }, retiredList, renamedList);
  info("planted weak spots: " + JSON.stringify(plantedMis));
  if (renamedList !== renamedAll) {
    // r6: every round-6 renamed master question as a weak spot and in the seen lists
    const r6 = await page.evaluate((ids) => {
      const N = new Set(ids), m = JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}"), seen = JSON.parse(localStorage.getItem("sat-prep-seen") || "{}");
      let nm = 0, ns = 0, inMaster = 0;
      for (const s of ["reading", "writing", "math"]) {
        if (!sectionData[s]) continue;
        for (const q of sectionData[s].questions) {
          if (!N.has(q._id)) continue;
          inMaster++;
          const arr = (m[q._topic] = m[q._topic] || []);
          if (!arr.some(x => x.id === q._id)) { arr.push({ id: q._id, timesMissed: 1, timesFixed: 0, due: "2000-01-01", step: 0 }); nm++; }
          const sl = (seen[s] = seen[s] || []);
          if (!sl.includes(q._id)) { sl.push(q._id); ns++; }
        }
      }
      localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); localStorage.setItem("sat-prep-seen", JSON.stringify(seen));
      return { inMaster, nm, ns };
    }, renamedList);
    info(`r6: ${renamedList.length} round-6 renamed master IDs; ${r6.inMaster} found in the loaded master bank; added ${r6.nm} weak spots, ${r6.ns} seen entries`);
    check(r6.inMaster > 0 && r6.nm > 0, "r6: round-6 renamed master questions planted as weak spots and seen", r6);
  }
  if (retiredList !== retiredAll) {
    // scurve: the S-curve items in the math seen list too
    const nSeen = await page.evaluate((ids) => { const s = JSON.parse(localStorage.getItem("sat-prep-seen") || "{}"); s.math = (s.math || []).concat(ids.filter(id => !(s.math || []).includes(id))); localStorage.setItem("sat-prep-seen", JSON.stringify(s)); return s.math.length; }, retiredList);
    info(`scurve: ${retiredList.length} S-curve IDs added to the math seen list (${nSeen} entries)`);
    const inMaster = await page.evaluate((ids) => ids.filter(id => sectionData.math && sectionData.math.questions.some(q => q._id === id)).length, retiredList);
    check(inMaster === retiredList.length, `scurve: all ${retiredList.length} S-curve IDs are questions of the old (master) bank`, inMaster);
  }
  await page.reload({ waitUntil: "networkidle0" });
  const before = await snap(page);
  const oldScores = await page.evaluate(() => loadTestHistory().map(e => [testSectionScaled(e, "rw"), testSectionScaled(e, "math")]));
  const mB = JSON.parse(before["sat-prep-mistakes"]);
  info(`master state: weak spots ${Object.values(mB).flat().length} (${Object.values(mB).flat().filter(x => retired.has(cur(x.id))).length} retired), tests ${JSON.parse(before["sat-prep-tests"]).length}, scores ${JSON.stringify(oldScores)}`);
  await L.shot(page, `p4c-final-upgrade-${mode}-master-landing`);

  // ── Deploy the new build ──
  deploy(NEW_PUB);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => !document.getElementById("updateBanner").hidden, { timeout: 30000 }).catch(() => {});
  check(await page.evaluate(() => !document.getElementById("updateBanner").hidden && typeof SATPREP_ACCOUNT === "undefined"), "master page shows the update banner");
  const nav = page.waitForNavigation({ timeout: 20000 }).catch(() => null);
  await page.click("#updateReload").catch(() => {}); await nav; await sleep(2500);
  const gate = await waitPanel(page, "signin", 20000);
  check(gate, "after Reload the new build asks to sign in");
  const mid = await snap(page);
  check(Object.keys(before).filter(k => k.startsWith("sat-prep-")).every(k => mid[k] !== undefined), "the sign-in gate keeps every saved key on the device", Object.keys(before).filter(k => mid[k] === undefined));
  await L.shot(page, `p4c-final-upgrade-${mode}-signin`, false);
  // sign up (adult) and confirm
  const email = `upg-${mode}-${Date.now()}@example.com`;
  await page.click('[data-panel="signin"] [data-go="signup"]'); await waitPanel(page, "signup");
  await fill(page, "signup", { email, password: "correct-horse-1", grade: "9", birthYear: "1990", country: "US" });
  await page.click('[data-panel="signup"] .auth-submit');
  check(await waitPanel(page, "check-email"), "sign-up shows 'check your email'");
  let link = null;
  for (let i = 0; i < 30 && !link; i++) { const mails = await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()); const m = mails.find(x => x.to === email && /Confirm/.test(x.subject)); if (m) link = m.links[0].url; else await sleep(200); }
  check(!!link, "confirmation email in the mock inbox");
  await page.goto(link, { waitUntil: "networkidle0" });
  const opened = await waitPanel(page, "app", 30000);
  check(opened, "the app opens after the email is confirmed");
  await page.waitForFunction(() => localStorage.getItem("sat-prep-schema") === "6", { timeout: 20000 }).catch(() => {});
  await sleep(1500);
  const after = await snap(page);
  check(after["sat-prep-schema"] === "6", "schema -> 6", after["sat-prep-schema"]);
  for (const k of ["sat-prep-scores", "sat-prep-badges", "sat-prep-stats", "sat-prep-daily", "sat-prep-study-time", "sat-prep-level"]) {
    if (before[k] === undefined) continue;
    check(after[k] === before[k], `${k} unchanged by the upgrade and sign-up`, { before: (before[k] || "").slice(0, 100), after: (after[k] || "").slice(0, 100) });
  }
  const pB = JSON.parse(before["sat-prep-profile"]), pA = JSON.parse(after["sat-prep-profile"] || "{}");
  check(pA.test === pB.test && pA.targetScore === pB.targetScore && pA.onboarded, "profile kept (test, target)", { pB, pA });
  // weak spots
  const mA = JSON.parse(after["sat-prep-mistakes"] || "{}");
  const expM = {};
  for (const [t, arr] of Object.entries(mB)) { const kept = arr.filter(x => !retired.has(cur(x.id))).map(x => cur(x.id)); if (kept.length) expM[t] = kept.sort(); }
  const gotM = {}; for (const [t, arr] of Object.entries(mA)) gotM[t] = arr.map(x => x.id).sort();
  check(JSON.stringify(gotM) === JSON.stringify(expM), "weak spots: renamed mapped, retired dropped", { exp: Object.values(expM).flat().length, got: Object.values(gotM).flat().length });
  check(Object.values(mA).flat().every(x => NEWQ[x.id]), "every weak spot points at a live question");
  check(plantedMis.ren.filter(id => Object.values(mB).flat().some(x => x.id === id)).every(id => Object.values(mA).flat().some(x => x.id === ren[id] && x.rel === 4)), "renamed weak spots carry rel 4", plantedMis.ren.map(id => [id, ren[id], Object.values(mA).flat().find(x => x.id === ren[id])]));
  if (plantedMis.onlyRetiredTopic) check(!mA[plantedMis.onlyRetiredTopic], "a topic with only retired weak spots is gone", mA[plantedMis.onlyRetiredTopic]);
  const toasts = await page.evaluate(() => window.__toasts || []);
  const droppedN = Object.values(mB).flat().filter(x => retired.has(cur(x.id))).length;
  check(toasts.some(t => /question bank was updated/i.test(t) && t.includes(String(droppedN))), `the 'question bank was updated' notice names ${droppedN} retired weak spots`, toasts);
  // seen
  const sB = JSON.parse(before["sat-prep-seen"]), sA = JSON.parse(after["sat-prep-seen"]);
  check(["reading", "writing", "math"].every(s => JSON.stringify(sA[s]) === JSON.stringify((sB[s] || []).map(cur).filter(id => !retired.has(id)))), "seen lists renamed in place, retired left out");
  // finished tests
  const tB = JSON.parse(before["sat-prep-tests"]), tA = JSON.parse(after["sat-prep-tests"]);
  check(JSON.stringify(tA.map(e => e.modules.map(m => m.ids))) === JSON.stringify(tB.map(e => e.modules.map(m => m.ids.map(cur)))), "finished tests: IDs renamed, retired kept");
  const newScores = await page.evaluate(() => loadTestHistory().map(e => [testSectionScaled(e, "rw"), testSectionScaled(e, "math")]));
  check(JSON.stringify(newScores) === JSON.stringify(oldScores), "finished test scores unchanged", { oldScores, newScores });
  // the finished test's review: retired rows
  const rev = await page.evaluate(() => { const e = loadTestHistory()[0]; showTestReport(e); return new Promise(r => setTimeout(() => r({
    retiredRows: document.querySelectorAll("#testReport li.retired, li.retired").length,
    text: [...document.querySelectorAll("li.retired")].map(x => x.textContent.replace(/\s+/g, " ").trim().slice(0, 160)),
    undef: /undefined|NaN|\[object Object\]/.test(document.getElementById("testReport").textContent) }), 1500)); });
  info("finished-test review: " + JSON.stringify(rev).slice(0, 600));
  // expand review lists if collapsed
  await L.shot(page, `p4c-final-upgrade-${mode}-old-report`);
  check(!rev.undef, "finished-test report has no undefined/NaN");
  const reviewRetired = await page.evaluate(async () => {
    // open every module review on the report
    for (const d of document.querySelectorAll("#trReview details.tr-module")) d.open = true;
    for (let i = 0; i < 50 && document.querySelector("#trReview .tr-loading"); i++) await new Promise(r => setTimeout(r, 200));
    return { rows: document.querySelectorAll("li.retired").length, text: [...document.querySelectorAll("li.retired")].map(x => x.textContent.replace(/\s+/g, " ").trim().slice(0, 140)) };
  });
  info("after opening the reviews: " + JSON.stringify(reviewRetired).slice(0, 500));
  check(reviewRetired.rows >= plantedHistRet.filter(p => p.id).length, `the finished test's review shows its ${plantedHistRet.length} retired questions as 'Retired' rows`, reviewRetired);
  await L.shot(page, `p4c-final-upgrade-${mode}-old-report-review`);
  await page.click("#trMenu").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
  // the test in progress
  const fB = JSON.parse(before["sat-prep-fulltest"]), fA = JSON.parse(after["sat-prep-fulltest"]);
  const goneB = fB.modules[ftMod].ids.map((id, i) => (retired.has(cur(id)) ? i : -1)).filter(i => i >= 0);
  check(JSON.stringify(fA.modules[ftMod].ids) === JSON.stringify(fB.modules[ftMod].ids.map(cur)) && JSON.stringify(fA.modules[ftMod].gone || []) === JSON.stringify(goneB), "test in progress: IDs renamed, retired positions noted", { gone: fA.modules[ftMod].gone, goneB });
  await page.click("#ftResumeBtn"); await L.waitScreen(page, "testIntro");
  await page.evaluate(() => { window.__toasts = []; });
  await startModule(page); await sleep(800);
  const res = await page.evaluate((goneB) => ({
    n: currentQuestions.length, ids: currentQuestions.map(q => q._id),
    answered: qStates.map(s => s.selected !== null && s.selected !== undefined || !!(s.response && s.response.length)),
    flags: qStates.map(s => !!s.flagged),
    live: currentQuestions.every(q => !!questionById(q._id)),
    repl: goneB.map(i => ({ i, id: currentQuestions[i]._id, t: currentQuestions[i]._topic, d: difficultyFor(currentQuestions[i]), spr: isSpr(currentQuestions[i]) })),
    toasts: window.__toasts,
  }), goneB);
  info("resumed module: " + JSON.stringify({ n: res.n, repl: res.repl, toasts: res.toasts }));
  check(res.live, "every question in the resumed module is live");
  check(new Set(res.ids).size === res.ids.length, "no duplicate in the resumed module");
  const fBm = fB.modules[ftMod];
  for (const p of plantedRet.filter(x => x.id)) {
    const r = res.repl.find(x => x.i === p.i);
    const nq = r && NEWQ[r.id];
    check(!!r && !!nq && nq.t === p.topic && (nq.d || "medium") === p.d && nq.spr === p.spr, `slot ${p.i}: retired ${p.topic}/${p.d}${p.spr ? "/typed" : ""} replaced with the same topic, difficulty and answer type`, { planted: p, got: r, nq });
    check(r && !res.answered[p.i] && !res.flags[p.i], `slot ${p.i}: the replacement starts unanswered and unmarked`, { answered: res.answered[p.i], flag: res.flags[p.i] });
  }
  const keptAns = fBm.answers.map((a, i) => (a !== null && !goneB.includes(i) ? i : -1)).filter(i => i >= 0);
  check(keptAns.every(i => res.answered[i]), `the other ${keptAns.length} answers are kept`, { keptAns, answered: res.answered });
  check(!goneB.includes(3) ? res.flags[3] : true, "the mark on question 4 is kept");
  for (const p of plantedRen.filter(x => x.id)) check(res.ids[p.i] === ren[p.id] && (p.answered === null || res.answered[p.i]), `slot ${p.i}: renamed question shows under its new ID with its answer`, { exp: ren[p.id], got: res.ids[p.i] });
  await sleep(6000);
  const toasts2 = await page.evaluate(() => window.__toasts);
  check(toasts2.some(t => /test was updated/i.test(t)), "the 'Your test was updated' notice shows", toasts2);
  info("storage/toast log: " + JSON.stringify(await page.evaluate(() => window.__writes.filter(w => w[1] === "toast" || w[2] === "sat-prep-schema"))));
  await L.shot(page, `p4c-final-upgrade-${mode}-resumed`, false);
  // finish the test
  await answerModule(page, 18); await submitModule(page);
  for (let guard = 0; guard < 6; guard++) {
    const scr = await page.evaluate(() => ["testIntro", "testBreak", "testReport", "quiz"].find(id => !document.getElementById(id).hidden));
    if (scr === "testReport") break;
    if (scr === "testBreak") { await page.click("#tbResume"); await L.waitScreen(page, "testIntro"); continue; }
    if (scr === "testIntro") { await startModule(page); await answerModule(page, 15); await submitModule(page); continue; }
    await sleep(800);
  }
  await L.waitScreen(page, "testReport", 30000).catch(() => {});
  const fin = await page.evaluate(() => { const h = loadTestHistory(); const e = h[h.length - 1]; return { n: h.length, rw: testSectionScaled(e, "rw"), math: testSectionScaled(e, "math"), irt: isIrtScored(e), mods: e.modules.map(m => m.ids.length), text: document.getElementById("testReport").textContent }; });
  check(fin.n === tB.length + 1 && fin.irt && Number.isFinite(fin.rw) && Number.isFinite(fin.math), "the resumed test finishes and is scored", { n: fin.n, rw: fin.rw, math: fin.math });
  check(!/undefined|NaN|\[object Object\]/.test(fin.text), "new report text clean");
  const mFin = JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-mistakes") || "{}"));
  check(Object.values(mFin).flat().every(x => NEWQ[x.id] && !retired.has(x.id)), "no weak spot on a retired question after finishing", Object.values(mFin).flat().filter(x => !NEWQ[x.id]).slice(0, 3));
  await L.shot(page, `p4c-final-upgrade-${mode}-new-report`);
  await page.click("#trMenu").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
  // a weak-spot review opens
  const topic = Object.keys(mFin)[0];
  if (topic) {
    await page.click(`.mb-topic[data-bank-topic="${topic}"]`).catch(() => {}); await sleep(3000);
    const scr = await page.evaluate(() => ["landing", "loading", "quiz"].filter(i => !document.getElementById(i).hidden).join());
    check(scr === "quiz", `a weak-spot review (${topic}) opens`, scr);
    page._dialogAction = "accept"; await page.click("#backBtn").catch(() => {}); await L.waitScreen(page, "landing").catch(() => {});
  }
  // the server holds migrated progress
  const sync = await page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(r => ({ ok: r.ok })));
  const srv = await page.evaluate(async () => { const rows = (await SATPREP_ACCOUNT.backend.loadProgress({})).rows; const o = {}; for (const r of rows) o[r.key] = r.value; return o; });
  const keys = Object.keys(srv).sort();
  info("server keys: " + keys.join(","));
  const srvIds = [].concat(Object.values(srv["sat-prep-mistakes"] || {}).flat().map(x => x.id), ...(["reading", "writing", "math"].map(s => ((srv["sat-prep-seen"] || {})[s] || []))));
  check(sync.ok && keys.includes("sat-prep-mistakes") && keys.includes("sat-prep-tests") && keys.includes("sat-prep-seen"), "progress synced to the (mock) server", { sync, keys });
  check(srvIds.length > 0 && srvIds.every(id => NEWQ[id]), "the server copy holds only current question IDs (migrated before upload)", srvIds.filter(id => !NEWQ[id]).slice(0, 5));
  check(JSON.stringify((srv["sat-prep-tests"] || []).map(e => e.modules.map(m => m.ids))) === JSON.stringify(JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-tests"))).map(e => e.modules.map(m => m.ids))), "server test history equals the device's");
  // a second device signs in: same progress, no second migration notice
  const { browser: b2 } = await L.launch({ autologin: false });
  const p2 = await b2.newPage(); await p2.evaluateOnNewDocument(TOASTS); const log2 = L.instrument(p2);
  await p2.goto(BASE, { waitUntil: "networkidle0" });
  // hand over the mock server (IndexedDB) from device 1
  const dump = await page.evaluate(() => new Promise((res) => { const r = indexedDB.open("satprep-mock", 1); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("db"); q.onsuccess = () => res(q.result); }; }));
  await p2.evaluate((db) => new Promise((res) => { const r = indexedDB.open("satprep-mock", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const t = r.result.transaction("kv", "readwrite"); t.objectStore("kv").put(db, "db"); t.oncomplete = () => res(); }; }), dump);
  await p2.reload({ waitUntil: "networkidle0" });
  await waitPanel(p2, "signin");
  await fill(p2, "signin", { email, password: "correct-horse-1" });
  await p2.click('[data-panel="signin"] .auth-submit');
  const op2 = await waitPanel(p2, "app", 30000);
  await sleep(2000);
  const d2 = await snap(p2);
  check(op2 && d2["sat-prep-mistakes"] === JSON.stringify(srv["sat-prep-mistakes"]) || (op2 && JSON.stringify(JSON.parse(d2["sat-prep-mistakes"] || "{}")) === JSON.stringify(JSON.parse(await page.evaluate(() => localStorage.getItem("sat-prep-mistakes"))))), "a second device gets the same weak spots", { op2 });
  check(!(await p2.evaluate(() => window.__toasts || [])).some(t => /question bank was updated/i.test(t)), "the second device shows no migration notice");
  check(log2.errors.length === 0, "no page errors on the second device", log2.errors);
  await b2.close();
  check(log.errors.length === 0, "no page errors through the upgrade", log.errors);
  const bad = log.failed.filter(f => !/probe|desmos|favicon/i.test(f));
  info("failed requests: " + JSON.stringify(bad.slice(0, 8)));
  await browser.close();
}

(async () => {
  await startServer();
  for (const n of process.argv.slice(2).length ? process.argv.slice(2) : ["rw", "math"]) {
    console.log("\n=== " + n + " ===");
    retiredList = n === "scurve" ? SCURVE.filter(id => retired.has(id)) : retiredAll;
    renamedList = n === "r6" ? r6Renamed() : renamedAll;
    if (n === "scurve") info(`scurve: ${retiredList.length} of the 18 S-curve IDs are in retired-v4.json; planting only those`);
    try { await run(n === "scurve" ? "math" : n === "r6" ? "rw" : n); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  server.kill();
  process.exit(L.summary() ? 1 : 0);
})();
