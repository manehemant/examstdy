#!/usr/bin/env node
/*
 * Tester probe (no-easy, 25bbcb7): independent UI-driven check of the owner's
 * "no easy question is ever served" rule. Every question shown is looked up in
 * the RAW bank files (data/v4/*.json "d", content-dist chunk "lv"[pack]), not
 * through the app's own difficultyFor/servable.
 *
 *   BASE_URL=http://127.0.0.1:5541/ node tests/no-easy-ui-probe.js
 *
 * Needs tests/fixtures/no-easy-old-state.json and no-easy-old-pack-state.json
 * (pre-floor state captured on 9b31e0e by no-easy-capture-*.js).
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const ROOT = path.resolve(__dirname, "..");
const SHOTS = path.join(__dirname, "screenshots", "no-easy");
fs.mkdirSync(SHOTS, { recursive: true });

// ── Oracle from the raw files ──
const satD = {};
for (const s of ["reading", "writing", "math"]) for (const q of JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4", s + ".json"), "utf8")).questions) satD[q.id] = q.d;
const PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const packLv = {};
for (const p of PACKS) {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", p, "manifest.json"), "utf8"));
  packLv[p] = {};
  for (const c of m.chunks) for (const q of JSON.parse(fs.readFileSync(path.join(ROOT, m.dir || "content-dist/", c.file), "utf8")).questions) packLv[p][q.id] = (q.lv && q.lv[p]) || q.d;
}
const served = { sat: { total: 0, by: {}, bad: [], unknown: [] } };
function noteSat(label, ids) {
  const S = served.sat;
  for (const id of ids) {
    const d = satD[id];
    if (d === undefined) { S.unknown.push(label + ":" + id); continue; }
    S.total++; S.by[d] = (S.by[d] || 0) + 1;
    if (d === "easy") S.bad.push(label + ":" + id);
  }
}
function notePack(p, label, ids) {
  const S = served[p] = served[p] || { total: 0, by: {}, bad: [], unknown: [] };
  for (const id of ids) {
    const d = packLv[p][id];
    if (d === undefined) { S.unknown.push(label + ":" + id); continue; }
    S.total++; S.by[d] = (S.by[d] || 0) + 1;
    if (d === "easy") S.bad.push(label + ":" + id);
  }
}

const oldSat = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-state.json"), "utf8"));
const oldPack = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-pack-state.json"), "utf8"));

const onScreen = (page, id) => page.evaluate((x) => { const e = document.getElementById(x); return !!e && !e.hidden; }, id);
const toastText = (page) => page.evaluate(() => (window.__toasts || []).splice(0).join(" | "));
const hookToasts = (page) => page.evaluate(() => { if (window.__hooked) return; window.__hooked = true; window.__toasts = []; const orig = window.celebrate; window.celebrate = function (i, t, x) { window.__toasts.push(t + ": " + (x || "")); return orig.apply(this, arguments); }; });
async function backToMenu(page) {
  if (await onScreen(page, "quiz")) { await page.click("#backBtn"); await sleep(400); }
  if (await onScreen(page, "results")) { await page.click("#menuBtn"); await sleep(400); }
  await page.waitForFunction(() => !document.getElementById("landing").hidden, { timeout: 10000 });
  await page.evaluate(() => { document.querySelectorAll(".celebrate button, #celebrate button").forEach(b => { if (b.offsetParent) b.click(); }); });
}
const curIds = (page) => page.evaluate(() => currentQuestions.map(q => q._id));

async function satPart(browser) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => ["onboarding", "landing", "examPicker"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  await page.evaluate((st) => { for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, oldSat);
  await page.reload({ waitUntil: "load" });
  await L.waitScreen(page, "landing");
  await sleep(1200);
  await hookToasts(page);
  const land = await page.evaluate(() => ({
    plan: document.getElementById("planTasks").innerText, planLevel: (document.getElementById("planLevel") || {}).innerText,
    skill: (document.getElementById("skillLevel") || {}).innerText, resume: !document.getElementById("ftResume").hidden,
    setup: [...document.querySelectorAll(".section-setup")].map(e => e.innerText),
    store: JSON.parse(localStorage.getItem("sat-prep-plan") || "null"),
  }));
  info("SAT landing with pre-floor state: plan=" + JSON.stringify(land.plan) + " skill=" + JSON.stringify(land.skill) + " setup=" + JSON.stringify(land.setup));
  check(!/\beasy\b/i.test(land.plan + " " + land.skill + " " + land.setup.join(" ")), "SAT landing (old state): no 'easy' in plan, level line or section setups", land);
  check(land.resume, "SAT landing (old state): the in-progress full test offers Resume");
  await L.shot(page, "sat-1280-landing-oldstate");

  // Practice dialog: radios and the saved choice.
  const dlg = {};
  for (const sec of ["rw", "math", "mixed"]) {
    await page.click(`[data-options-for="${sec}"]`);
    await page.waitForSelector("#practiceDialog[open]");
    dlg[sec] = await page.evaluate(() => ({ radios: [...document.querySelectorAll('#practiceForm input[name="difficulty"]')].map(i => i.value + (i.checked ? "*" : "")), note: document.getElementById("practiceLevelNote").textContent }));
    if (sec === "math") await L.shot(page, "sat-1280-practice-dialog", false);
    await page.click("#practiceCancel"); await sleep(200);
  }
  info("practice dialog: " + JSON.stringify(dlg));
  check(Object.values(dlg).every(d => d.radios.length === 4 && !d.radios.some(r => /easy/.test(r))), "SAT practice dialog: Auto, Mixed, Medium, Hard only", dlg);
  check(dlg.math.radios.includes("medium*"), "SAT: the saved Math 'easy' choice (captured on 9b31e0e) shows as Medium", dlg.math.radios);

  // Plan tasks through the UI. The 9b31e0e plan was regenerated (its sig had lv:easy); put its easy
  // tasks back under today's sig, as a plan saved earlier today on 9b31e0e at a medium level would be.
  await page.evaluate((old) => { const st = planState(); const ps = JSON.parse(old); ps.day = st.today; ps.sig = planSig(st); ps.done = []; localStorage.setItem("sat-prep-plan", JSON.stringify(ps)); renderLanding(); }, oldSat["sat-prep-plan"]);
  await sleep(500);
  info("plan after injecting the 9b31e0e easy tasks: " + JSON.stringify(await page.$eval("#planTasks", e => e.innerText)));
  const planTaskIds = await page.$$eval("#planTasks [data-task], #planTasks button", bs => bs.map(b => b.dataset.task || b.getAttribute("data-plan-task") || b.textContent.trim()));
  let planLabels = [];
  const nTasks = (await page.$$("#planTasks button")).length;
  for (let k = 0; k < nTasks; k++) {
    const btns = await page.$$("#planTasks button");
    if (!btns[k]) break;
    const txt = await page.evaluate(b => b.closest("li") ? b.closest("li").innerText : b.innerText, btns[k]);
    if (!/set/i.test(txt)) continue;
    await btns[k].click(); await sleep(900);
    if (await onScreen(page, "quiz")) {
      planLabels.push(await page.$eval("#sectionLabel", e => e.textContent).catch(() => "?"));
      noteSat("plan task " + k, await curIds(page));
    } else planLabels.push("no quiz: " + await toastText(page));
    await backToMenu(page);
  }
  info("plan task quiz labels: " + JSON.stringify(planLabels) + " (task buttons " + JSON.stringify(planTaskIds) + ")");
  check(planLabels.length > 0 && planLabels.every(l => !/easy/i.test(l)), "SAT: today's plan saved with easy sets (9b31e0e) runs from the UI without Easy", planLabels);

  // Mistake bank: missed easy items from 9b31e0e.
  const mb1 = await page.evaluate(() => ({ rows: [...document.querySelectorAll("#mbTopicList > *")].map(e => e.innerText.replace(/\s+/g, " ")), due: document.getElementById("mbDue").innerText, title: document.getElementById("mbTitle").innerText, note: document.getElementById("mbNote").innerText }));
  info("weak spots on load: " + JSON.stringify(mb1));
  const reviewBtn = await page.$("#mbTopicList button");
  if (reviewBtn) {
    await reviewBtn.click(); await sleep(3000);
    const msg = await toastText(page);
    const inQuiz = await onScreen(page, "quiz");
    if (inQuiz) noteSat("bank review", await curIds(page));
    info("review of an easy-only weak-spot topic: quiz=" + inQuiz + " msg=" + JSON.stringify(msg));
    check(!inQuiz ? /set aside/i.test(msg) : true, "SAT: reviewing a topic of only missed easy questions says they're set aside (no error)", msg);
    await L.shot(page, "sat-1280-weakspot-setaside", false);
    if (inQuiz) await backToMenu(page);
    else await page.evaluate(() => { document.querySelectorAll(".celebrate button, #celebrate button, dialog[open] button").forEach(b => { if (b.offsetParent) b.click(); }); });
  } else info("no weak-spot row to click (all hidden)");

  // Practice sets via the dialog: each section x difficulty x 3, 20 questions.
  for (const sec of ["rw", "math", "mixed"]) for (const d of ["auto", "mixed", "medium", "hard"]) for (let k = 0; k < 3; k++) {
    await page.click(`[data-options-for="${sec}"]`);
    await page.waitForSelector("#practiceDialog[open]");
    await page.click(`#practiceForm input[name="difficulty"][value="${d}"] + span`);
    await page.click('#practiceForm input[name="setLength"][value="20"] + span');
    await page.click("#practiceStart");
    await L.waitScreen(page, "quiz");
    noteSat(`dialog ${sec} ${d}`, await curIds(page));
    await backToMenu(page);
  }
  // One-tap section cards (saved options), 4 each.
  for (const sec of ["rw", "math", "mixed"]) for (let k = 0; k < 4; k++) {
    await page.click(`.section-card[data-section="${sec}"]`);
    await L.waitScreen(page, "quiz");
    noteSat("one-tap " + sec, await curIds(page));
    await backToMenu(page);
  }
  // Thin topic: Reading Supporting Details (23 servable), Hard/Medium/Auto, 20 and 10.
  const thin = [];
  for (const [d, n] of [["hard", 20], ["hard", 20], ["medium", 10], ["auto", 10], ["auto", 20], ["mixed", 20]]) {
    await page.click('[data-options-for="rw"]');
    await page.waitForSelector("#practiceDialog[open]");
    await page.evaluate(() => { document.querySelectorAll("#topicList input[type=checkbox]").forEach(i => { if (i.checked) i.click(); }); const i = document.querySelector('#topicList input[value="detail"]'); if (i) i.click(); });
    await page.click(`#practiceForm input[name="difficulty"][value="${d}"] + span`);
    await page.click(`#practiceForm input[name="setLength"][value="${n}"] + span`);
    const avail = await page.$eval("#practiceAvail", e => e.textContent);
    await page.click("#practiceStart"); await sleep(800);
    if (await onScreen(page, "quiz")) {
      const ids = await curIds(page);
      const topics = await page.evaluate(() => [...new Set(currentQuestions.map(q => q._topic))]);
      noteSat("thin detail " + d, ids);
      thin.push({ d, n, got: ids.length, uniq: new Set(ids).size, topics, avail });
      await backToMenu(page);
    } else { thin.push({ d, n, got: 0, avail, msg: await toastText(page) }); await page.evaluate(() => { const d = document.getElementById("practiceDialog"); if (d.open) d.close(); }); }
  }
  // Restore all-topics so later sets aren't confined.
  await page.click('[data-options-for="rw"]'); await page.waitForSelector("#practiceDialog[open]");
  await page.evaluate(() => { document.querySelectorAll("#topicList input[type=checkbox]").forEach(i => { if (i.checked) i.click(); }); });
  await page.click('#practiceForm input[name="difficulty"][value="auto"] + span');
  await page.click('#practiceForm input[name="setLength"][value="10"] + span');
  await page.click("#practiceCancel").catch(() => {});
  info("thin topic (Supporting Details): " + JSON.stringify(thin));
  check(thin.every(t => t.got > 0 && t.topics && t.topics.every(x => x === "detail")), "SAT: Supporting Details alone still produces sets at Hard, Medium, Auto and Mixed", thin);

  // A real 10-question Math Medium set, half right, through the UI.
  await page.click('[data-options-for="math"]'); await page.waitForSelector("#practiceDialog[open]");
  await page.click('#practiceForm input[name="difficulty"][value="medium"] + span');
  await page.click('#practiceForm input[name="setLength"][value="10"] + span');
  await page.click("#practiceStart"); await L.waitScreen(page, "quiz");
  noteSat("answered set", await curIds(page));
  // Double-click submit on the first question.
  let fb = null;
  for (let i = 0; i < 10; i++) {
    const right = i % 2 === 0;
    await L.answer(page, right);
    if (i === 0) { await page.evaluate(() => { const b = document.getElementById("submitBtn"); if (b) { b.click(); b.click(); } }); }
    await sleep(150);
    if (i === 1) fb = await page.evaluate(() => ({ fb: !document.getElementById("feedback").hidden, text: document.getElementById("feedback").innerText.slice(0, 80) }));
    const last = await page.evaluate(() => currentIndex === currentQuestions.length - 1);
    await page.click("#nextBtn"); await sleep(250);
    if (last) break;
  }
  await L.waitScreen(page, "results");
  const res = await page.evaluate(() => ({ c: document.getElementById("scoreCorrect").textContent, t: document.getElementById("scoreTotal").textContent, stats: { ...stats } }));
  check(res.c === "5" && res.t === "10", "SAT: Math Medium set answered 5 right / 5 wrong (double submit on Q1) scores 5 of 10", { res, fb });
  await backToMenu(page);
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(1000);
  const mb2 = await page.evaluate(() => ({ rows: [...document.querySelectorAll("#mbTopicList > *")].map(e => e.innerText.replace(/\s+/g, " ")) }));
  info("weak spots after 5 new medium misses + reload: " + JSON.stringify(mb2));
  check(mb2.rows.length > 0, "SAT: new medium misses appear in the weak spots after reload", mb2);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}"));
  const oldStored = JSON.parse(oldSat["sat-prep-mistakes"]);
  // (A content release may rename a weak spot's question, which moves it to the new ID, or retire it,
  // which drops it: data/legacy/renames.json and retired-repetition.json.)
  const REN = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "legacy", "renames.json"), "utf8")).ids;
  const RET = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "legacy", "retired-repetition.json"), "utf8")).ids);
  check(Object.entries(oldStored).every(([t, arr]) => arr.every(x => RET.has(x.id) || (stored[t] || []).some(y => y.id === x.id || y.id === REN[x.id]))), "SAT: the 9b31e0e easy weak spots are kept in storage (not deleted; renamed or retired ones followed)",
    Object.entries(oldStored).flatMap(([t, arr]) => arr.filter(x => !RET.has(x.id) && !(stored[t] || []).some(y => y.id === x.id || y.id === REN[x.id])).map(x => x.id)));

  // Only the 9b31e0e easy weak spots, all due: fresh page load (sections not loaded yet).
  const saveM = JSON.stringify(stored);
  await page.evaluate((old) => { const m = JSON.parse(old); for (const arr of Object.values(m)) for (const x of arr) x.due = "2026-01-01"; localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); localStorage.setItem("sat-prep-mistakes-copy", JSON.stringify(m)); }, oldSat["sat-prep-mistakes"]);
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(1000); await hookToasts(page);
  const mb3 = await page.evaluate(() => ({ rows: [...document.querySelectorAll("#mbTopicList .mb-topic")].map(e => e.innerText.replace(/\s+/g, " ")), due: document.getElementById("mbDue").innerText.replace(/\s+/g, " "), loaded: Object.keys(sectionData || {}).filter(k => sectionData[k]) }));
  info("fresh load, only easy weak spots (all due): " + JSON.stringify(mb3));
  served.mbFresh = mb3;
  await L.shot(page, "sat-1280-weakspots-easy-only-fresh", false);
  let dueMsg = null, dueQuiz = null;
  if (await page.$("#mbReviewDue")) {
    await page.click("#mbReviewDue"); await sleep(3500);
    dueQuiz = await onScreen(page, "quiz"); dueMsg = await toastText(page);
    if (dueQuiz) { noteSat("due review easy-only", await curIds(page)); await backToMenu(page); }
  }
  const mb4 = await page.evaluate(() => ({ rows: [...document.querySelectorAll("#mbTopicList .mb-topic")].map(e => e.innerText.replace(/\s+/g, " ")), due: document.getElementById("mbDue").innerText.replace(/\s+/g, " ") }));
  info(`due review of only easy weak spots: quiz=${dueQuiz} toast=${JSON.stringify(dueMsg)}; list after: ${JSON.stringify(mb4)}`);
  // Developer fix (tester bug 2): the due count leaves out weak spots below the floor once their level is known, so
  // with only easy ones nothing is offered as due at all; if it still is, clicking must say they're set aside.
  const noneOffered = dueQuiz === null && !/due/.test(mb3.due + mb4.due);
  check(noneOffered || (dueQuiz === false && /set aside/.test(dueMsg || "")), "SAT: only easy weak spots due: nothing offered as due (or 'Review due' says they're set aside)", { dueQuiz, dueMsg, mb3: mb3.due, mb4: mb4.due });
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(1000); await hookToasts(page);
  const row = await page.$("#mbTopicList .mb-topic");
  if (row) {
    await row.click(); await sleep(3500);
    const q = await onScreen(page, "quiz"); const msg = await toastText(page);
    let fresh = [];
    if (q) { fresh = await page.evaluate(() => currentQuestions.map(x => ({ id: x._id, bank: !!x._fromBank }))); noteSat("topic review easy-only", fresh.map(x => x.id)); await backToMenu(page); }
    info(`topic review (row) of only easy weak spots: quiz=${q} (${fresh.length} q, fromBank ${fresh.filter(x => x.bank).length}) toast=${JSON.stringify(msg)}`);
    check(q === false && /set aside/.test(msg), "SAT: a weak-spot topic of only easy misses says they're set aside (no set, no error)", { q, msg, fresh: fresh.length });
  } else info("no weak-spot rows on fresh load");
  await page.evaluate((m) => { localStorage.setItem("sat-prep-mistakes", m); localStorage.setItem("sat-prep-mistakes-copy", m); }, saveM);

  // Full test resume (in progress since 9b31e0e, Module 1 drawn with easy items).
  const oldFt = JSON.parse(oldSat["sat-prep-fulltest"]);
  const oldEasy = oldFt.modules[0].ids.filter(id => satD[id] === "easy").length;
  await page.click("#ftResumeBtn"); await sleep(800);
  if (await L.visible(page, "#tiStart")) { await page.click("#tiStart"); await sleep(1200); }
  const resumed = await onScreen(page, "quiz");
  let resumeIds = [];
  if (resumed) {
    resumeIds = await curIds(page);
    const ans = await page.evaluate(() => fullTest.modules[0].answers.filter(a => a !== null).length);
    const easyNow = resumeIds.filter(id => satD[id] === "easy").length;
    info(`resumed 9b31e0e full test: Module 1 has ${resumeIds.length} questions, ${easyNow} easy (was ${oldEasy} easy when drawn), ${ans} answers kept`);
    served.resumeEasy = easyNow;
    // Developer fix (tester bug 1): easy questions in the module on screen are swapped on resume; answers to the others are kept.
    const keptWant = oldFt.modules[0].answers.filter((x, i) => x !== null && satD[oldFt.modules[0].ids[i]] !== "easy").length;
    check(easyNow === 0 && ans === keptWant, "SAT: the full test in progress from 9b31e0e resumes with no easy questions (swapped) and its answers to the others", { easyNow, ans, keptWant });
    await L.shot(page, "sat-1280-resumed-test", false);
  } else check(false, "SAT: the full test in progress from 9b31e0e resumes", await toastText(page));

  // Discard it and start a new one; route Module 1 near the cut for both sections.
  await page.evaluate(() => { fullTest = null; saveFullTest(); showScreen("landing"); renderLanding && renderLanding(); });
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(800);
  await page.click("#ftStart"); await sleep(600);
  if (await L.visible(page, "#tiStart")) await page.click("#tiStart");
  await L.waitScreen(page, "quiz"); await sleep(500);
  const routeLog = [];
  // Per module: answer to land theta just above (rw) / just below (math) the cut.
  for (let m = 0; m < 4; m++) {
    const info1 = await page.evaluate(() => { const mod = fullTest.modules[fullTest.mod]; return { mod: fullTest.mod, section: mod.section, n: mod.n, tier: mod.tier, ids: mod.ids.slice(), label: document.getElementById("sectionLabel").textContent }; });
    noteSat(`test ${info1.section} M${info1.n} ${info1.tier || ""}`, info1.ids);
    const r = await page.evaluate((target) => {
      const mod = fullTest.modules[fullTest.mod];
      const cut = IRT.routeCut(mod.section);
      // Order questions by b, answer the easiest k right; pick the k whose theta is closest to the target side of the cut.
      const qs = mod.ids.map(questionById);
      const order = qs.map((q, i) => [i, compactParams(q)[1]]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      const thetaFor = (k) => { const res = mod.ids.map(() => 0); for (const i of order.slice(0, k)) res[i] = 1; return IRT.eap(moduleResponses({ ...mod, results: res, params: qs.map(compactParams) })).theta; };
      let best = null;
      for (let k = 0; k <= qs.length; k++) { const th = thetaFor(k); const ok = target === "above" ? th >= cut : th < cut; if (ok && (best === null || Math.abs(th - cut) < Math.abs(best.th - cut))) best = { k, th }; }
      const right = new Set(order.slice(0, best.k));
      qs.forEach((q, i) => {
        const a = q._spr ? (right.has(i) ? q.answers[0] : "99999") : (right.has(i) ? q.correct : (q.correct + 1) % q.options.length);
        qtypeOf(q).restore(qStates[i], a, mod.struck[i]);
      });
      return { cut, k: best.k, th: Math.round(best.th * 1000) / 1000, count: qs.length };
    }, info1.n === 1 ? (info1.section === "rw" ? "above" : "below") : "above");
    await page.evaluate(() => { submitModule(false); });
    await sleep(800);
    const after = await page.evaluate(() => ({ mods: fullTest ? fullTest.modules.map(x => ({ section: x.section, n: x.n, tier: x.tier, theta: x.theta })) : null, screens: ["quiz", "testBreak", "testIntro", "testReport", "landing", "moduleReview"].filter(id => { const e = document.getElementById(id); return e && !e.hidden; }) }));
    const facts = await page.evaluate(() => { const e = document.getElementById("tiFacts"); return e && e.offsetParent ? e.textContent : ""; });
    const appTheta = await page.evaluate((m) => fullTest ? fullTest.modules[m].theta : null, info1.mod);
    routeLog.push({ ...info1, ids: undefined, ...r, appTheta, nextFacts: facts, after: after.screens, tiers: after.mods && after.mods.map(x => x.tier) });
    // Move on through break / intro to the next module.
    for (let t = 0; t < 6 && !(await onScreen(page, "quiz")) && !(await onScreen(page, "testReport")); t++) {
      await page.evaluate(() => { const b = [...document.querySelectorAll("#testBreak button, #testIntro button, #moduleReview button")].find(x => x.offsetParent && /continue|start|next|resume|skip/i.test(x.textContent)); if (b) b.click(); });
      await sleep(700);
    }
    if (await onScreen(page, "testReport")) break;
  }
  info("full test routing near the cuts: " + JSON.stringify(routeLog));
  const rwM2 = routeLog.find(x => x.section === "rw" && x.n === 2), mM2 = routeLog.find(x => x.section === "math" && x.n === 2);
  const rwM1 = routeLog.find(x => x.section === "rw" && x.n === 1), mM1 = routeLog.find(x => x.section === "math" && x.n === 1);
  check(rwM1 && rwM1.cut === -0.13 && mM1 && mM1.cut === 0.13, "SAT: route cuts in the page are R&W -0.13, Math 0.13", { rw: rwM1 && rwM1.cut, math: mM1 && mM1.cut });
  check(rwM1 && rwM1.th >= -0.13 && rwM2 && rwM2.tier === "harder" && /Harder module/.test(rwM1.nextFacts), "SAT: R&W Module 1 theta just at/above -0.13 routes to the harder Module 2 (label says Harder)", { rwM1, rwM2 });
  check(mM1 && mM1.th < 0.13 && mM2 && mM2.tier === "easier" && /Medium module/.test(mM1.nextFacts), "SAT: Math Module 1 theta just below 0.13 routes to the other Module 2 (label 'Medium module')", { mM1, mM2 });
  await L.waitScreen(page, "testReport", 20000).catch(() => {});
  const report = await page.evaluate(() => ({ shown: !document.getElementById("testReport").hidden, sections: document.getElementById("trSections").innerText, how: document.getElementById("trHow").textContent.replace(/\s+/g, " ") }));
  info("score report sections: " + JSON.stringify(report.sections));
  check(report.shown && /Module 2: Harder/.test(report.sections) && /Module 2: Medium/.test(report.sections) && !/Easier/i.test(report.sections), "SAT score report: R&W 'Module 2: Harder', Math 'Module 2: Medium', no 'Easier'", report.sections);
  check(/Module 1 mixes medium and hard/.test(report.how) && !/an easy one|missing an easy/.test(report.how), "SAT score report 'How scoring works': new wording, no easy-question wording", report.how.slice(0, 300));
  await L.shot(page, "sat-1280-score-report");

  // Independent route simulation on real built Module 1s (2/3 medium, 1/3 hard).
  const sim = await page.evaluate(() => {
    const out = {};
    let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (const section of ["rw", "math"]) {
      const mods = [];
      for (let k = 0; k < 12; k++) { const qs = buildModule({ section, n: 1, tier: "standard" }, "sat", new Set(), new Set()); mods.push(qs.map(compactParams)); }
      const grid = []; for (let t = -0.6; t <= 0.8001; t += 0.05) grid.push(Math.round(t * 100) / 100);
      const fracNew = [], fracOld = [], pctRight = [];
      const oldCut = section === "rw" ? -0.1 : 0.15, newCut = IRT.routeCut(section);
      for (const th of grid) {
        let hNew = 0, hOld = 0, n = 0, right = 0, tot = 0;
        for (let s = 0; s < 300; s++) {
          const ps = mods[s % mods.length];
          const resp = ps.map(p => { const u = rnd() < IRT.prob(th, { a: p[0], b: p[1], c: p[2] }) ? 1 : 0; right += u; tot++; return { a: p[0], b: p[1], c: p[2], u }; });
          const e = IRT.eap(resp).theta;
          if (e >= newCut) hNew++; if (e >= oldCut) hOld++; n++;
        }
        fracNew.push(hNew / n); fracOld.push(hOld / n); pctRight.push(right / tot);
      }
      const t50 = (fr) => { for (let i = 1; i < grid.length; i++) if (fr[i - 1] < 0.5 && fr[i] >= 0.5) return Math.round((grid[i - 1] + (0.5 - fr[i - 1]) / (fr[i] - fr[i - 1]) * 0.05) * 1000) / 1000; return null; };
      const iCut = grid.findIndex(g => Math.abs(g - newCut) < 0.026);
      out[section] = { newCut, oldCut, theta50New: t50(fracNew), theta50Old: t50(fracOld), pctRightAtCut: Math.round(pctRight[iCut] * 100) };
    }
    return out;
  }).catch(e => ({ error: String(e) }));
  info("route simulation (12 real Module 1s x 300 students per theta): " + JSON.stringify(sim));
  if (sim.rw) check(Math.abs(sim.rw.theta50New - -0.11) < 0.06 && Math.abs(sim.math.theta50New - 0.16) < 0.06, "SAT: with the new cuts, the 50% routing theta is near the pre-floor -0.11 (R&W) / 0.16 (Math)", sim);

  check(log.errors.length === 0, "SAT: no page errors", log.errors.slice(0, 5));
  check(log.failed.filter(f => !/desmos|google|gsi|favicon/i.test(f)).length === 0, "SAT: no failed requests", log.failed.slice(0, 5));
  await page.close();
}

async function answerPackSet(page, rightEvery) {
  for (let i = 0; i < 40; i++) {
    const has = await page.evaluate(() => !!RUNNER.state());
    if (!has) break;
    await page.evaluate((re) => {
      const s = RUNNER.state(); const q = s.questions[s.index];
      const right = re > 0 && s.index % re === 0;
      const inp = document.querySelector("#pfOptions input");
      if (inp && inp.type !== "checkbox" && inp.type !== "radio") { inp.value = right && q.answers ? String(q.answers[0]) : "98765"; inp.dispatchEvent(new Event("input", { bubbles: true })); return; }
      const opts = [...document.querySelectorAll("#pfOptions .option")];
      const c = Array.isArray(q.correct) ? q.correct[0] : q.correct;
      const k = right ? c : opts.findIndex((o, j) => j !== c);
      if (opts[k]) opts[k].click();
      if (Array.isArray(q.correct) && right) for (const j of q.correct.slice(1)) if (opts[j]) opts[j].click();
    }, rightEvery);
    await sleep(80);
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); if (b && !b.disabled && b.offsetParent) b.click(); });
    await sleep(120);
    if (await onScreen(page, "pfResults")) return true;
    await page.evaluate(() => { const b = document.getElementById("pfNext"); if (b && b.offsetParent) b.click(); });
    await sleep(120);
    if (await onScreen(page, "pfResults")) return true;
  }
  return onScreen(page, "pfResults");
}

async function packPart(browser) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
  await page.evaluate((st) => { for (const [k, v] of Object.entries(st)) if (/^xp\./.test(k)) localStorage.setItem(k, v); }, oldPack);
  const mocks = {};
  for (const id of PACKS) {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 }).catch(async () => { await L.clickVisible(page, "[data-eh-pick], #ehPick"); });
    await page.click(`.exam-option[data-exam="${id}"]`);
    await page.waitForFunction((x) => RUNNER.pack() && RUNNER.pack().id === x && document.querySelector("[data-pf-auto]") && document.getElementById("mkHome"), { timeout: 30000 }, id);
    await sleep(500);
    const home = await page.evaluate(() => ({ text: document.getElementById("ehPractice").innerText, series: [...document.querySelectorAll("[data-pf-auto]")].map(b => b.dataset.pfAuto) }));
    check(!/\beasy\b/i.test(home.text.replace(/easy weak spots|easy questions/gi, "")), `${id}: practice home has no 'easy' wording`, (home.text.match(/.{0,60}\beasy\b.{0,40}/i) || [])[0]);
    // Auto per series x3 via the button; chapter row: each difficulty in the select x2; every chapter at medium.
    const selects = {};
    for (const s of home.series) {
      for (let k = 0; k < 3; k++) {
        await page.click(`[data-pf-auto="${s}"]`);
        await page.waitForFunction(() => RUNNER.state(), { timeout: 20000 });
        notePack(id, `${s} auto`, await page.evaluate(() => RUNNER.state().questions.map(q => q._id)));
        await page.click("#pfBack"); await sleep(300);
        await page.waitForFunction(() => !RUNNER.state() && document.querySelector("[data-pf-auto]"), { timeout: 10000 }).catch(() => {});
      }
      await page.click(`[data-pf-choose="${s}"]`);
      selects[s] = await page.$$eval(`[data-pf-diff="${s}"] option`, os => os.map(o => o.value + (o.selected ? "*" : "")));
      const chapters = await page.$$eval(`[data-pf-chapter="${s}"] option`, os => os.map(o => o.value));
      for (const d of selects[s].map(x => x.replace("*", ""))) for (const ch of chapters) {
        await page.evaluate((s) => { const r = document.getElementById("pf-" + s + "-row"); if (r && r.hidden) document.querySelector(`[data-pf-choose="${s}"]`).click(); }, s);
        await page.select(`[data-pf-chapter="${s}"]`, ch);
        await page.select(`[data-pf-diff="${s}"]`, d);
        await page.click(`[data-pf-start="${s}"]`); await sleep(400);
        const st = await page.evaluate(() => RUNNER.state() ? RUNNER.state().questions.map(q => q._id) : null);
        if (st) { notePack(id, `${s} ${ch || "all"} ${d}`, st); await page.click("#pfBack"); await sleep(250); }
        else { const note = await page.evaluate(() => (document.getElementById("pfHomeNote") || {}).textContent || ""); if (note) info(`${id} ${s} ${ch} ${d}: no set: ${note}`); }
        await page.waitForFunction(() => !RUNNER.state() && document.querySelector("[data-pf-auto]"), { timeout: 10000 }).catch(() => {});
      }
    }
    info(`${id}: difficulty selects ${JSON.stringify(selects)}`);
    check(Object.values(selects).every(o => !o.some(x => /easy/.test(x)) && o.some(x => /medium/.test(x))), `${id}: chapter difficulty select has no Easy`, selects);
    // Today's practice (plan), answered, then weak-spot review from the seeded 9b31e0e misses.
    const todays = await page.$("[data-pf-task]");
    if (todays) {
      const label = await page.evaluate(b => b.closest("li") ? b.closest("li").innerText : b.innerText, todays);
      await todays.click(); await sleep(600);
      const st = await page.evaluate(() => RUNNER.state() ? { ids: RUNNER.state().questions.map(q => q._id), title: document.getElementById("pfQuizTitle").textContent } : null);
      if (st) {
        notePack(id, "plan task", st.ids);
        check(!/easy/i.test(st.title + label), `${id}: plan task label/title has no Easy`, { label, title: st.title });
        const ok = await answerPackSet(page, 2);
        check(ok, `${id}: a plan set answered through the UI reaches the results`);
        await page.evaluate(() => { const b = document.getElementById("pfHome"); if (b) b.click(); }); await sleep(400);
      } else info(`${id}: plan task gave no set: ` + await page.evaluate(() => (document.getElementById("pfHomeNote") || {}).textContent));
    }
    // Weak-spot review by ids (runner start with the seeded easy misses + any new ones).
    const rev = await page.evaluate(async (pid) => {
      const C = RUNNER.ctxFor(RUNNER.pack());
      const keys = Object.keys(localStorage).filter(k => /^xp\..*\.mistakes$/.test(k));
      const ids = [];
      for (const k of keys) { const m = JSON.parse(localStorage.getItem(k) || "{}"); for (const arr of Object.values(m)) for (const x of (Array.isArray(arr) ? arr : [])) ids.push(x.id); }
      await RUNNER.start({ ids, review: true, length: ids.length || 1, label: "Review weak spots" });
      await new Promise(r => setTimeout(r, 300));
      const s = RUNNER.state();
      return { asked: ids.length, got: s ? s.questions.map(q => q._id) : [], note: (document.getElementById("pfHomeNote") || {}).textContent || "" };
    }, id);
    notePack(id, "weak-spot review", rev.got);
    info(`${id}: weak-spot review of ${rev.asked} saved ids -> ${rev.got.length} served; note ${JSON.stringify(rev.note)}`);
    if (rev.got.length) { await page.click("#pfBack"); await sleep(300); }
    // Mocks: the intro tiles and the assembled questions.
    for (const btn of await page.$$("[data-mk-open]")) {
      const key = await page.evaluate(b => b.dataset.mkOpen, btn);
      const card = await page.evaluate(b => (b.closest("li, .mk-paper, article, section") || b.parentElement).innerText.replace(/\s+/g, " "), btn);
      await page.evaluate((k) => document.querySelector(`[data-mk-open="${k}"]`).click(), key);
      await page.waitForFunction(() => MOCK.intro && MOCK.intro(), { timeout: 20000 }).catch(() => {});
      const it = await page.evaluate(() => { const i = MOCK.intro(); return i ? { n: i.plan.n, want: i.plan.want, mini: i.plan.mini, ids: i.plan.questions.map(q => q._id), note: (document.getElementById("mkMiniNote") || {}).textContent || "" } : null; });
      if (it) notePack(id, "mock " + key, it.ids);
      mocks[id + ":" + key] = it ? { n: it.n, want: it.want, mini: it.mini, card: card.slice(0, 200), note: it.note.slice(0, 120) } : null;
      if (id === "jee-main") await L.shot(page, "jee-main-1280-mock-intro", false);
      await page.evaluate(() => { const b = document.getElementById("mkIntroBack"); if (b && b.offsetParent) b.click(); }); await sleep(300);
    }
    if (id === "jee-main") await L.shot(page, "jee-main-1280-home");
  }
  info("mocks: " + JSON.stringify(mocks));
  const jm = mocks["jee-main:paper"] || Object.entries(mocks).find(([k]) => k.startsWith("jee-main"))?.[1];
  check(jm && jm.mini && jm.n === 56 && jm.want === 75 && /56 of 75/.test(jm.card + jm.note), "JEE Main mock: labelled mini mock, 56 of 75", jm);
  // Guest trial on a fresh signed-out profile.
  check(log.errors.length === 0, "packs: no page errors", log.errors.slice(0, 5));
  await page.close();
}

async function guestPart() {
  const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  const out = {};
  for (const id of PACKS) for (let rep = 0; rep < 5; rep++) {
    await page.goto(BASE, { waitUntil: "load" });
    await L.waitScreen(page, "examPicker");
    await page.click(`.exam-option[data-exam="${id}"]`);
    const btn = await page.waitForSelector("[data-pf-guest-try]", { timeout: 20000 }).catch(() => null);
    if (!btn) { out[id] = "no guest button"; continue; }
    await btn.click(); await page.waitForFunction(() => RUNNER.state(), { timeout: 20000 }).catch(() => {});
    const ids = await page.evaluate(() => RUNNER.state() ? RUNNER.state().questions.map(q => q._id) : []);
    notePack(id, "guest trial", ids);
    out[id] = (out[id] || []).concat(ids.length);
    await page.evaluate(() => localStorage.clear());
  }
  info("guest trial sizes: " + JSON.stringify(out));
  check(Object.values(out).every(a => Array.isArray(a) && a.every(n => n === 10)), "guest 10-question trial (5 samples per pack) starts for every pack (signed out)", out);
  check(log.errors.length === 0, "guest: no page errors", log.errors.slice(0, 5));
  await browser.close();
}

async function layoutPart() {
  const widths = [[360, 640], [390, 844], [430, 900], [1280, 800]];
  for (const [w, h] of widths) {
    const { browser } = await L.launch({ autologin: "8", viewport: { width: w, height: h } });
    const page = await browser.newPage(); const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await L.skipOnboarding(page); await L.waitScreen(page, "landing"); await sleep(600);
    const land = await L.overflowReport(page);
    await L.shot(page, `sat-${w}-landing`);
    await page.click('[data-options-for="math"]'); await page.waitForSelector("#practiceDialog[open]"); await sleep(300);
    const row = await page.evaluate(() => {
      const ls = [...document.querySelectorAll("#practiceForm .seg-wrap label")];
      const rs = ls.map(l => l.getBoundingClientRect());
      const spans = ls.map(l => { const s = l.querySelector("span"); return { t: s.textContent, sw: s.scrollWidth, cw: s.clientWidth }; });
      return { n: ls.length, tops: [...new Set(rs.map(r => Math.round(r.top)))], widths: rs.map(r => Math.round(r.width)), clipped: spans.filter(s => s.sw > s.cw + 1), docW: document.documentElement.scrollWidth, vw: innerWidth };
    });
    await L.shot(page, `sat-${w}-practice-dialog`, false);
    check(row.n === 4 && row.tops.length === 1 && row.clipped.length === 0, `${w}px: difficulty row Auto/Mixed/Medium/Hard on one line, no clipped label`, row);
    // Larger text setting: does it still fit (or wrap cleanly)?
    await page.evaluate(() => document.documentElement.setAttribute("data-font-size", "l")); await sleep(200);
    const rowL = await page.evaluate(() => { const ls = [...document.querySelectorAll("#practiceForm .seg-wrap label")]; return { tops: [...new Set(ls.map(l => Math.round(l.getBoundingClientRect().top)))], clipped: ls.map(l => l.querySelector("span")).filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.textContent), docW: document.documentElement.scrollWidth }; });
    info(`${w}px large text: difficulty rows ${rowL.tops.length}, clipped ${JSON.stringify(rowL.clipped)}`);
    check(rowL.clipped.length === 0 && rowL.docW <= w, `${w}px large text: difficulty labels not clipped, no horizontal scroll`, rowL);
    await page.evaluate(() => document.documentElement.setAttribute("data-font-size", "m"));
    await page.click("#practiceStart"); await L.waitScreen(page, "quiz"); await sleep(400);
    const quiz = await L.overflowReport(page);
    await L.shot(page, `sat-${w}-quiz`, false);
    check(land.scrollWidth <= w && land.offenders.length === 0 && quiz.scrollWidth <= w && quiz.offenders.length === 0, `${w}px: SAT landing and quiz have no horizontal overflow`, { land: land.offenders.slice(0, 3), quiz: quiz.offenders.slice(0, 3), lw: land.scrollWidth, qw: quiz.scrollWidth });
    // Pack home with the chapter row open.
    await page.goto(BASE + "jee-main/", { waitUntil: "load" });
    await page.waitForSelector("[data-pf-choose]", { timeout: 30000 });
    await page.click("[data-pf-choose]"); await sleep(300);
    const pk = await L.overflowReport(page);
    await L.shot(page, `jee-main-${w}-home`);
    check(pk.scrollWidth <= w && pk.offenders.length === 0, `${w}px: JEE Main home (chapter row open) has no horizontal overflow`, { off: pk.offenders.slice(0, 3), sw: pk.scrollWidth });
    check(log.errors.length === 0, `${w}px: no page errors`, log.errors.slice(0, 3));
    await browser.close();
  }
}

(async () => {
  if (!(await L.waitServer(BASE, 3000))) { check(false, "site reachable at " + BASE); process.exit(1); }
  const only = process.argv[2];
  if (!only || only === "sat" || only === "packs") {
    const { browser } = await L.launch({ autologin: "8", viewport: { width: 1280, height: 900 }, exam: only === "packs" ? null : undefined });
    try {
      if (!only || only === "sat") await satPart(browser);
    } finally { await browser.close(); }
    if (!only || only === "packs") {
      const b2 = (await L.launch({ exam: null, viewport: { width: 1280, height: 900 } })).browser;
      try { await packPart(b2); } finally { await b2.close(); }
    }
  }
  if (!only || only === "guest") await guestPart();
  if (!only || only === "layout") await layoutPart();
  for (const [k, S] of Object.entries(served)) {
    if (!S || !S.bad) continue;
    info(`${k}: ${S.total} served by raw-file level ${JSON.stringify(S.by)}; unknown ids ${S.unknown.length}`);
    check(S.bad.length === 0, `${k}: no easy question served (raw-file oracle), ${S.total} checked`, S.bad.slice(0, 8));
    check(S.unknown.length === 0, `${k}: every served id is in the raw bank`, S.unknown.slice(0, 5));
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
