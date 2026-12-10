#!/usr/bin/env node
/* Tester probe (no-easy re-test, c4a33aa): resuming the 9b31e0e full test (Module 1 drawn with 9 easy).
   The toast, no easy and no duplicate ids, swapped slots unanswered, the swap kept across a reload
   (same ids, no second toast), and the double-click on Resume.
   BASE_URL=http://127.0.0.1:5541/ node tests/no-easy-resume-probe.js */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const old = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-state.json"), "utf8"));
const ROOT = path.join(__dirname, "..");
const satD = {};
for (const f of ["reading", "writing", "math"]) for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4", f + ".json"))).questions) satD[r.id] = r.d;
(async () => {
  const { browser } = await L.launch({ autologin: "9", viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.evaluateOnNewDocument(() => { window.__t = []; const iv = setInterval(() => { if (typeof window.celebrate === "function" && !window.celebrate.__h) { const o = window.celebrate; window.celebrate = function (i, t, x) { window.__t.push(t + ": " + (x || "")); return o.apply(this, arguments); }; window.celebrate.__h = true; } }, 20); });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  await page.evaluate((st) => { for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, old);
  await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(800);
  const ft = JSON.parse(old["sat-prep-fulltest"]); const m0 = ft.modules[0];
  const easyIdx = m0.ids.map((id, i) => satD[id] === "easy" ? i : -1).filter(i => i >= 0);
  const answeredEasy = easyIdx.filter(i => m0.answers[i] !== null).length;
  info(`fixture Module 1: ${m0.ids.length} ids, ${easyIdx.length} easy (${answeredEasy} answered), ${m0.answers.filter(a => a !== null).length} answers`);
  // Double-click Resume.
  await page.evaluate(() => { const b = document.getElementById("ftResumeBtn"); b.click(); b.click(); });
  await sleep(800);
  if (await L.visible(page, "#tiStart")) { await page.click("#tiStart"); await sleep(1500); }
  const st = await page.evaluate(() => ({ quiz: !document.getElementById("quiz").hidden, ids: fullTest.modules[0].ids.slice(), answers: fullTest.modules[0].answers.slice(), toasts: window.__t.slice(), saved: JSON.parse(localStorage.getItem("sat-prep-fulltest")).modules[0].ids }));
  info("toasts: " + JSON.stringify(st.toasts));
  check(st.quiz, "Resume (double-clicked) opens the test", st.quiz);
  check(st.ids.every(id => satD[id] && satD[id] !== "easy"), "no easy question in the resumed Module 1", st.ids.filter(id => satD[id] === "easy"));
  check(new Set(st.ids).size === st.ids.length, "no duplicate question in the resumed Module 1");
  check(easyIdx.every(i => st.answers[i] === null) && m0.answers.every((a, i) => easyIdx.includes(i) || JSON.stringify(st.answers[i]) === JSON.stringify(a)), "swapped slots start unanswered; other answers kept as they were");
  // (A question of the fixture's module that a content release retired gets its own "retired from the
  // question bank" toast; only the easy swap is counted here.)
  const sw = st.toasts.filter(t => /updated/i.test(t) && !/retired from the question bank/.test(t));
  // r21: the toast counts the swapped questions without calling them "easy" (owner rule).
  check(sw.length === 1 && new RegExp("\\b" + easyIdx.length + " questions in this module were replaced").test(sw[0]) && /medium or hard/.test(sw[0]) && !/easy/i.test(sw[0]),
    `one toast saying ${easyIdx.length} questions were replaced with medium or hard ones, with no "easy" label`, st.toasts);
  check(JSON.stringify(st.saved) === JSON.stringify(st.ids), "the swap is saved");
  await L.shot(page, "no-easy/sat-1280-resumed-test-r2", false);
  // Reload mid-test: same ids, no second toast.
  await page.reload({ waitUntil: "load" }); await sleep(2500);
  if (await L.visible(page, "#ftResumeBtn")) { await page.click("#ftResumeBtn"); await sleep(800); }
  if (await L.visible(page, "#tiStart")) { await page.click("#tiStart"); await sleep(1500); }
  const st2 = await page.evaluate(() => ({ ids: fullTest && fullTest.modules[0].ids.slice(), toasts: window.__t.slice() }));
  check(JSON.stringify(st2.ids) === JSON.stringify(st.ids) && !st2.toasts.some(t => /updated/i.test(t)), "after a reload the resumed test keeps the same questions and doesn't toast again", st2.toasts);
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
