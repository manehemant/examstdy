#!/usr/bin/env node
/* Tester probe (content-release-1, 9350b10): a returning student's weak spots after the update.
   Two paths, each with the same weak spots (ids picked from production 0ac562f data vs head):
     A same id, medium on production, easy now        G same, but saved with lv "medium" (a production miss)
     B renamed to a medium question                   C renamed to an easy question
     D Writing question retired                       E same id, still medium/hard (control)
     F arithmetic (hidden topic), easy now            H renamed functions -> linear-functions, easy now
   P1: state straight from before no-easy (no levels noted) -> head (1f2b0a5's path).
   P2: the same state first opened on production 0ac562f (which notes every level) -> head.
   Plus a saved practice choice with Arithmetic and a planned Arithmetic set.
   PROD_URL=http://127.0.0.1:5562/ BASE_URL=http://127.0.0.1:5561/ node tests/cr1-returning-probe.js <pick.json> */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const PROD = process.env.PROD_URL || "http://127.0.0.1:5562/";
const pick = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const yday = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
function mistakes(withLvG) {
  const m = {};
  for (const [k, [id, topic]] of Object.entries(pick)) {
    const e = { id, timesMissed: 1, timesFixed: 0, due: yday, rel: 4 };
    if (k === "G" && withLvG) e.lv = "medium";
    (m[topic] = m[topic] || []).push(e);
  }
  return JSON.stringify(m);
}
async function open(url, viewport) {
  const { browser } = await L.launch({ autologin: "8", viewport: viewport || { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(url, { waitUntil: "load" });
  await L.skipOnboarding(page).catch(() => {});
  await L.waitScreen(page, "landing");
  return { browser, page, log };
}
const dump = (page) => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^sat-prep-|^satprep:/.test(k)) o[k] = localStorage.getItem(k); } return o; });
async function seed(page, st) {
  await page.evaluate((st) => { for (const k of Object.keys(localStorage)) if (/^sat-prep-|^satprep:/.test(k)) localStorage.removeItem(k); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, st);
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing");
}
async function headCheck(tag, st, viewport) {
  const { browser, page, log } = await open(BASE, viewport);
  await seed(page, st);
  await sleep(6000);   // sections load quietly, renames.json, levels noted
  const s = await page.evaluate((pick) => {
    const lv = JSON.parse(localStorage.getItem("satprep:weak-levels") || "{}");
    const due = dueItems().map(x => x.id);
    const byKey = {}; for (const [k, [id]] of Object.entries(pick)) byKey[k] = { lv: lv[id] || null, due: due.includes(id), q: questionById(id) ? difficultyFor(questionById(id)) : null };
    const dueTxt = (document.getElementById("mbDue") || {}).textContent || "";
    const topics = [...document.querySelectorAll("[data-bank-topic]")].map(b => b.getAttribute("data-bank-topic"));
    const plan = JSON.parse(localStorage.getItem("sat-prep-plan") || "{}");
    const { store } = currentPlan();
    return { byKey, dueN: due.length, dueTxt: dueTxt.trim(), topics, mistakes: localStorage.getItem("sat-prep-mistakes"),
      practice: localStorage.getItem("sat-prep-practice"), planTasks: (store.tasks || []).map(t => t.kind + ":" + (t.topics || []).join("+")), hidden: [...HIDDEN_TOPICS] };
  }, pick);
  info(tag + " " + JSON.stringify(s.byKey));
  info(tag + " due " + s.dueN + " '" + s.dueTxt + "' bank topics " + s.topics.join(",") + " plan " + s.planTasks.join(" | "));
  check(s.mistakes === st["sat-prep-mistakes"], tag + ": saved weak spots byte for byte unchanged after open");
  const shouldNotBeDue = ["A", "C", "D", "F", "G", "H"];
  const wrongDue = shouldNotBeDue.filter(k => s.byKey[k].due);
  check(wrongDue.length === 0, tag + ": weak spots on easy-now or retired questions are not due", wrongDue.map(k => k + "=" + pick[k][0] + " lv " + s.byKey[k].lv));
  check(s.byKey.E.due && s.byKey.B.due, tag + ": still-served (E) and renamed-to-medium (B) weak spots are due", { E: s.byKey.E, B: s.byKey.B });
  check(!s.topics.includes("arithmetic"), tag + ": Arithmetic not offered as a weak-spot review", s.topics);
  check(!s.planTasks.some(t => /arithmetic|numbers/.test(t)), tag + ": the planned Arithmetic set is gone from today's plan", s.planTasks);
  // Due review: what is served?
  await page.evaluate(() => startDueReview());
  await sleep(4000);
  const dr = await page.evaluate(() => ({ scr: [...document.querySelectorAll("section, .screen")].filter(e => !e.hidden && e.id).map(e => e.id).slice(0, 5), sec: currentSection,
    qs: (currentQuestions || []).map(q => q._id + ":" + difficultyFor(q)), toast: [...document.querySelectorAll(".celebrate, .toast, #celebrate")].filter(e => !e.hidden).map(e => e.textContent.trim().slice(0, 200)) }));
  info(tag + " due review: " + JSON.stringify(dr));
  check(!dr.qs.some(x => /:easy$/.test(x)), tag + ": due review serves no easy question", dr.qs);
  check(!dr.toast.some(t => /newer version/.test(t)), tag + ": no misleading 'from a newer version' message", dr.toast);
  // Topic review of A's topic.
  await page.evaluate(() => showScreen("landing")); await sleep(500);
  const tr = {};
  for (const k of ["A", "G", "F"]) {
    await page.evaluate((t) => { showScreen("landing"); startBankReview(t); }, pick[k][1]);
    await sleep(4000);
    tr[k] = await page.evaluate(() => ({ sec: currentSection, qs: (currentQuestions || []).filter(q => q._fromBank).map(q => q._id + ":" + difficultyFor(q)), all: (currentQuestions || []).length,
      toast: [...document.querySelectorAll(".celebrate, .toast, #celebrate")].filter(e => !e.hidden).map(e => e.textContent.trim().slice(0, 160)) }));
  }
  info(tag + " topic reviews: " + JSON.stringify(tr));
  for (const k of ["A", "G", "F"]) check(!tr[k].qs.some(x => /:easy$/.test(x)), tag + ": topic review of " + pick[k][1] + " serves no easy missed question", tr[k]);
  check(log.errors.length === 0, tag + ": no page errors", log.errors.slice(0, 5));
  await browser.close();
  return s;
}
(async () => {
  // Base state: weak spots + a saved Arithmetic choice + a plan with an Arithmetic set (production format).
  const { browser, page, log } = await open(PROD);
  const p1 = { "sat-prep-mistakes": mistakes(false), "sat-prep-schema": await page.evaluate(() => localStorage.getItem("sat-prep-schema")) || "6",
    "sat-prep-practice": JSON.stringify({ math: { topics: ["arithmetic", "geometry"], difficulty: "medium", length: 10, v: 2 } }) };
  await seed(page, p1);
  await page.evaluate(() => { const { store } = currentPlan(); store.tasks.push({ id: "probe-arith", kind: "set", section: "math", topics: ["arithmetic"], difficulty: "medium", length: 10, label: "10-question Math set: Arithmetic, medium" }); localStorage.setItem("sat-prep-plan", JSON.stringify(store)); });
  const p1full = await dump(page);
  // P2: production opens it, notes the levels, and a miss there saves lv (G).
  await seed(page, Object.assign({}, p1full, { "sat-prep-mistakes": mistakes(true) }));
  await sleep(6000);
  const p2full = await dump(page);
  info("production noted: " + p2full["satprep:weak-levels"]);
  check(log.errors.length === 0, "production: no page errors", log.errors.slice(0, 3));
  await browser.close();
  fs.writeFileSync(path.join(__dirname, "fixtures", "cr1-returning-p2.json"), JSON.stringify(p2full, null, 1));
  const p1clean = Object.assign({}, p1full); delete p1clean["satprep:weak-levels"];
  await headCheck("P1 (pre-no-easy state)", p1clean);
  await headCheck("P2 (opened on production 0ac562f first)", p2full);
  await headCheck("P2 at 360", p2full, { width: 360, height: 740 });
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
