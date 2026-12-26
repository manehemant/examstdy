#!/usr/bin/env node
/*
 * Phase 3: study plan, daily goal and streaks, badges, spaced review, hints and
 * wrong-answer notes, and the stale-tab data mismatch handling.
 *   node tests/phase3-test.js [unit plan streak badges srs migration resume2b keepspots hints stale staleSW oldclient fulltest layout]
 *
 * "unit" checks coach.js directly in Node (plan scheduling over many days,
 * streak/freeze/rest-day rules, DST and midnight day keys in several time
 * zones, spaced-review steps, badge rules, every rationale code in the data).
 * The browser scenarios run the app with a fake clock (Date and Date.now
 * shifted, kept across reloads) in America/New_York, so day changes, a DST
 * change and midnight can be crossed on purpose.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execSync, execFileSync } = require("child_process");
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const ROOT = path.resolve(__dirname, "..");
const COACH = require(path.join(ROOT, "coach.js"));
const TZ = "America/New_York";

// Replaces Date so that new Date() and Date.now() follow a settable clock.
// window.__setNow(ms) jumps to an absolute time; it survives reloads.
const FAKE_CLOCK = `(() => {
  const Real = Date;
  let offset = Number(sessionStorage.getItem("__offset") || 0);
  class FakeDate extends Real {
    constructor(...a) { if (a.length === 0) super(Real.now() + offset); else super(...a); }
    static now() { return Real.now() + offset; }
  }
  window.Date = FakeDate;
  window.__setNow = (ms) => { offset = ms - Real.now(); sessionStorage.setItem("__offset", String(offset)); };
})();`;

// Absolute ms for a wall-clock time in New York (EDT before Nov 1 2026, EST after).
function nyTime(y, m, d, hh = 12, mm = 0, ss = 0) {
  for (const off of [4, 5]) {
    const t = Date.UTC(y, m - 1, d, hh + off, mm, ss);
    const s = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(t));
    const want = `${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}/${y}, ${String(hh % 24).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    if (s === want) return t;
  }
  throw new Error("no such New York time " + [y, m, d, hh, mm]);
}

async function fresh(seed = {}, opts = {}) {
  const vp = opts.viewport || { width: 1280, height: 900 };
  const { browser } = await L.launch({ viewport: vp });
  const page = await browser.newPage();
  await page.setViewport({ ...vp, isMobile: vp.width < 800, hasTouch: vp.width < 800 });
  await page.emulateTimezone(TZ);
  if (opts.reducedMotion) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  if (opts.dark) await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  const log = L.instrument(page);
  // Request interception doesn't see fetches made by the service worker.
  if (opts.noSW) await page.setBypassServiceWorker(true);
  await page.evaluateOnNewDocument(FAKE_CLOCK);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v, now) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true }));
    for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x);
    if (now) window.__setNow(now);
  }, seed, opts.now || null);
  log.failed.length = 0; log.console.length = 0; log.requests.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const realErrors = (log) => log.errors.concat(log.console.filter(c => !/Failed to load resource: the server responded with a status of 404/.test(c)));
async function setNow(page, ms) {
  await page.evaluate((t) => window.__setNow(t), ms);
  await page.reload({ waitUntil: "networkidle0" });
}
// Plays the set on screen to its results (right: boolean or (index) => boolean).
async function playSet(page, right = true) {
  await L.waitScreen(page, "quiz", 60000);
  for (let i = 0; i < 80; i++) {
    if (!(await page.$eval("#results", e => e.hidden))) return;
    if (!(await page.$eval("#nextBtn", e => e.hidden))) { await L.next(page); continue; }
    const idx = await page.evaluate(() => currentIndex);
    await L.answer(page, typeof right === "function" ? right(idx) : right);
  }
  throw new Error("set didn't finish");
}
const store = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), key);

const scenarios = {};

// ── Unit: coach.js ──
scenarios.unit = async () => {
  // Spaced review: 1, 3, 7, 14, 30 days; early answers change nothing; a miss resets.
  let it = COACH.srsMiss(null, "2026-10-01");
  check(it.due === "2026-10-02" && it.timesFixed === 0 && it.timesMissed === 1, "miss: due the next day", it);
  check(COACH.srsCorrect(it, "2026-10-01") === it, "correct before it's due: no change");
  const steps = [];
  let day = "2026-10-02";
  for (let k = 0; k < 5; k++) {
    it = COACH.srsCorrect(it, day);
    steps.push(it ? COACH.dayDiff(day, it.due) : "cleared");
    if (it) day = it.due;
  }
  check(JSON.stringify(steps) === JSON.stringify([3, 7, 14, 30, "cleared"]), "correct reviews: 3, 7, 14, 30 days, then cleared", steps);
  let it2 = COACH.srsCorrect(COACH.srsCorrect(COACH.srsMiss(null, "2026-10-01"), "2026-10-02"), "2026-10-05");
  it2 = COACH.srsMiss(it2, "2026-10-12");
  check(it2.timesFixed === 0 && it2.due === "2026-10-13" && it2.timesMissed === 2, "wrong review resets to 1 day", it2);
  check(COACH.srsCorrect({ id: "x", timesMissed: 1, timesFixed: 0, due: "2026-09-01" }, "2026-10-01").due === "2026-10-04", "overdue item answered right moves on from today");
  const leg = COACH.srsFromLegacy({ id: "m1", timesMissed: 3, timesFixed: 1 }, "2026-10-03");
  check(leg.due === "2026-10-03" && leg.timesFixed === 1 && leg.timesMissed === 3 && COACH.isDue(leg, "2026-10-03"), "legacy weak spot: due now, keeps its counters", leg);

  // Calendar arithmetic across DST changes, in several time zones.
  check(COACH.addDays("2026-03-07", 1) === "2026-03-08" && COACH.addDays("2026-03-08", 1) === "2026-03-09" && COACH.addDays("2026-11-01", 1) === "2026-11-02" && COACH.addDays("2026-12-31", 1) === "2027-01-01", "addDays steps calendar days across DST and year end");
  check(COACH.dayDiff("2026-03-01", "2026-04-01") === 31 && COACH.dayDiff("2026-10-25", "2026-11-08") === 14, "dayDiff counts calendar days across DST");
  for (const tz of ["America/New_York", "Europe/London", "Australia/Sydney", "America/Santiago", "Asia/Kolkata"]) {
    const out = execFileSync(process.execPath, ["-e", `
      const C = require(${JSON.stringify(path.join(ROOT, "coach.js"))});
      const r = [];
      // Local midnight edges on and around DST days (Date(y, m, d, h, min, s) is local time).
      for (const [y, m, d] of [[2026, 2, 8], [2026, 10, 1], [2026, 2, 29], [2026, 9, 4], [2026, 3, 5], [2026, 8, 6]]) {
        r.push(C.dayKey(new Date(y, m, d, 0, 0, 1)), C.dayKey(new Date(y, m, d, 23, 59, 59)), C.dayKey(new Date(new Date(y, m, d, 23, 59, 59).getTime() + 2000)));
      }
      console.log(JSON.stringify(r));`], { env: { ...process.env, TZ: tz } }).toString().trim();
    const r = JSON.parse(out);
    const expect = [["2026-03-08", "2026-03-09"], ["2026-11-01", "2026-11-02"], ["2026-03-29", "2026-03-30"], ["2026-10-04", "2026-10-05"], ["2026-04-05", "2026-04-06"], ["2026-09-06", "2026-09-07"]];
    const ok = expect.every(([d, next], i) => r[3 * i] === d && r[3 * i + 1] === d && r[3 * i + 2] === next);
    check(ok, `dayKey: 00:00:01 and 23:59:59 are the same day, 2 s later the next (${tz}, DST days included)`, r);
  }

  // Streak: met days count; today counts once met; rest days don't break it.
  const log = (days) => Object.fromEntries(days.map(d => [d, { q: 20, c: 15, met: true }]));
  let s = COACH.streakInfo(log(["2026-10-01", "2026-10-02", "2026-10-03"]), [], "2026-10-04");
  check(s.current === 3 && !s.todayMet, "3 met days in a row, today not yet met: streak 3", s);
  s = COACH.streakInfo(log(["2026-10-01", "2026-10-02"]), [], "2026-10-04");
  check(s.current === 0 && s.best === 2, "a missed study day (no freeze) ends the streak", s);
  // Sundays (0) are rest days from Sep 1: Oct 4 2026 is a Sunday.
  const sched = [{ from: "2026-09-01", days: [1, 2, 3, 4, 5, 6] }];
  s = COACH.streakInfo(log(["2026-10-02", "2026-10-03", "2026-10-05"]), sched, "2026-10-06");
  check(s.current === 3, "a planned rest day (Sunday) doesn't break the streak", s);
  s = COACH.streakInfo(log(["2026-10-02", "2026-10-03", "2026-10-05"]), [{ from: "2026-10-05", days: [1, 2, 3, 4, 5, 6] }], "2026-10-06");
  check(s.current === 1, "rest days only count from when they were chosen (no retroactive rest day)", s);
  // Freezes: one per 7 days in a row, at most 2, used automatically.
  const seven = Array.from({ length: 7 }, (_, i) => COACH.addDays("2026-09-01", i));
  s = COACH.streakInfo(log(seven.concat(["2026-09-09"])), [], "2026-09-10");
  check(s.current === 8 && s.freezes === 0 && s.frozen.join() === "2026-09-08", "7-day streak earns a freeze, a missed day uses it", s);
  s = COACH.streakInfo(log(seven.concat(["2026-09-10"])), [], "2026-09-11");
  check(s.current === 1 && s.best === 7 && s.frozen.length === 1, "two missed days with one freeze end the streak (a new one starts)", s);
  const thirty = Array.from({ length: 30 }, (_, i) => COACH.addDays("2026-08-01", i));
  s = COACH.streakInfo(log(thirty), [], "2026-08-31");
  check(s.freezes === 2 && s.current === 30 && s.best === 30, "freezes cap at 2 (30-day streak holds 2)", s);
  s = COACH.streakInfo(log(thirty), [], "2026-09-03");
  check(s.current === 0 && s.frozen.length === 2, "three missed days use both freezes, then the streak ends", s);
  s = COACH.streakInfo(log(["2026-03-07", "2026-03-08", "2026-03-09", "2026-10-31", "2026-11-01", "2026-11-02"]), [], "2026-11-02");
  check(s.current === 3 && s.todayMet && s.best === 3, "streak across the November DST change", s);
  const g = COACH.goalProgress({ type: "minutes", amount: 30 }, { q: 3 }, 1799);
  check(g.done === 29 && !g.met && COACH.goalProgress({ type: "minutes", amount: 30 }, {}, 1800).met && COACH.goalProgress({ type: "questions", amount: 20 }, { q: 20 }, 0).met, "goal progress in minutes and questions");

  // Badges
  const facts = { sets: 1, tests: 1, total: 520, bestStreak: 7, targetReached: true, mastered: ["quadratics"] };
  check(JSON.stringify(COACH.earnedBadges(facts)) === JSON.stringify(["first-set", "first-test", "streak-3", "streak-7", "q-100", "q-500", "target", "mastered:quadratics"]), "badge rules", COACH.earnedBadges(facts));
  check(COACH.earnedBadges({ sets: 0, tests: 0, total: 99, bestStreak: 2, targetReached: false, mastered: [] }).length === 0, "no badges below the thresholds");
  const m = COACH.masteredTopics({ a: { r: "1".repeat(16) + "0000" }, b: { r: "1".repeat(15) + "00000" }, c: { r: "1".repeat(19) }, d: { r: "0000" + "1".repeat(20) } });
  check(JSON.stringify(m) === JSON.stringify(["a", "d"]), "mastery: ≥ 80% of the last 20 (not of fewer than 20)", m);

  // Plan over many days: test cadence, taper, no test in the last 2 days, test day.
  const topics = Object.fromEntries(["quadratics", "geometry", "vocabulary"].map((t, i) => [t, { n: 10, c: [3, 9, 6][i] }]));
  const base = {
    testDate: null, daysLeft: null, targetScore: 1100, schedule: [], goal: { type: "questions", amount: 20 }, due: 0,
    lastTestDate: null, testInProgress: false, setsTotal: 5, topics, gapSection: "math", gapWhy: "Math is furthest below your target.",
    sectionTopics: { rw: ["vocabulary", "detail", "grammar"], math: ["quadratics", "geometry", "algebra"] },
    sectionNames: { rw: "Reading and Writing", math: "Math" }, topicNames: { quadratics: "Quadratics", geometry: "Geometry", vocabulary: "Vocabulary", detail: "Details", grammar: "Grammar", algebra: "Algebra" },
  };
  const testDate = "2026-12-05"; // a Saturday
  let last = null;
  const testDays = [];
  for (let d = "2026-09-07"; COACH.dayDiff(d, testDate) >= 0; d = COACH.addDays(d, 1)) {
    const left = COACH.dayDiff(d, testDate);
    const plan = COACH.buildPlan({ ...base, today: d, testDate, daysLeft: left, lastTestDate: last });
    if (plan.tasks.some(t => t.kind === "test")) { testDays.push(d); last = d; }
    if (left === 0) check(plan.kind === "testday" && plan.tasks.length === 0, "test day: no tasks, a good-luck note", plan);
    if (left === 1 || left === 2) check(plan.kind === "taper" && !plan.tasks.some(t => t.kind === "test") && plan.tasks.every(t => t.kind !== "set" || t.length <= 5), `${left} day(s) left: light taper tasks, no full test`, plan.tasks);
    if (left > 2) check(plan.tasks.length >= 1 && plan.tasks.length <= 3 && plan.tasks.every(t => t.why && t.label), `${d}: 1–3 tasks, each with a reason`, plan.tasks.length);
  }
  const gaps = testDays.slice(1).map((d, i) => COACH.dayDiff(testDays[i], d));
  info("full tests planned on " + testDays.join(", ") + " (gaps " + gaps.join(", ") + ")");
  check(testDays.length >= 5 && testDays.every(d => COACH.dayDiff(d, testDate) >= 3), "full tests scheduled periodically, none in the last 2 days", testDays);
  check(gaps.length > 2 && gaps[gaps.length - 1] < gaps[0], "full tests come more often as the test nears", gaps);
  check(testDays.filter(d => [0, 6].includes(COACH.weekday(d))).length >= testDays.length - 1, "full tests prefer a weekend day", testDays.map(COACH.weekday));
  // The next test is announced the same on the day a test is taken and on every day after.
  const ann = [];
  for (let i = 0; i < 8; i++) ann.push(COACH.nextFullTestDay({ ...base, today: COACH.addDays("2026-10-10", i), testDate, daysLeft: COACH.dayDiff(COACH.addDays("2026-10-10", i), testDate), lastTestDate: "2026-10-10" }));
  check(new Set(ann).size === 1, "next full test date is the same from the test day onward", ann);

  // Weakest topic first, with its reason and a difficulty that suits the accuracy.
  const p1 = COACH.buildPlan({ ...base, today: "2026-10-06", daysLeft: 60, testDate: "2026-12-05", lastTestDate: "2026-10-04" });
  const firstSet = p1.tasks.find(t => t.kind === "set");
  check(firstSet && firstSet.section === "math" && firstSet.topics[0] === "quadratics" && firstSet.difficulty === "medium" && /weakest/.test(firstSet.why), "plan: weakest topic of the weaker section first, medium at 30% (never easy: the difficulty floor)", firstSet);
  check(p1.tasks.filter(t => t.kind === "set").reduce((a, t) => a + t.length, 0) === 20, "plan sets add up to the daily goal (20 questions)", p1.tasks.map(t => t.length));
  const p2 = COACH.buildPlan({ ...base, today: "2026-10-06", due: 6, lastTestDate: "2026-10-04" });
  check(p2.tasks[0].kind === "review" && p2.tasks[0].label === "Review 6 due weak spots" && p2.tasks.length <= 3, "due weak spots become a review task first", p2.tasks.map(t => t.label));
  const p3 = COACH.buildPlan({ ...base, today: "2026-10-06", goal: { type: "minutes", amount: 15 }, lastTestDate: "2026-10-04" });
  check(p3.tasks.length === 1 && p3.tasks[0].length === 10, "a 15-minute goal plans one 10-question set", p3.tasks);
  // No test date: a sensible default (study sets; a full test every 2 weeks).
  const p4 = COACH.buildPlan({ ...base, today: "2026-10-06", lastTestDate: "2026-09-20" });
  check(p4.kind === "study" && COACH.nextFullTestDay({ ...base, today: "2026-10-06", lastTestDate: "2026-09-20" }) === "2026-10-10", "no test date: practice sets, next full test 14 days after the last (on Saturday)", p4);
  const rest = COACH.buildPlan({ ...base, today: "2026-10-04", schedule: [{ from: "2026-09-01", days: [1, 2, 3, 4, 5, 6] }], due: 2 });
  check(rest.kind === "rest" && rest.tasks.length === 0 && /2 weak spots/.test(rest.note), "rest day: no tasks, optional review mentioned", rest);
  const wk = COACH.weekView({ ...base, today: "2026-10-07", testDate: "2026-10-19", daysLeft: 12, schedule: [{ from: "2026-09-01", days: [1, 2, 3, 4, 5, 6] }] },
    { "2026-10-05": { met: true } }, { "2026-10-05": [2, 2], "2026-10-06": [2, 1] });
  check(wk.length === 7 && wk[0].day === "2026-10-05" && wk[0].met && wk[1].tasks.done === 1 && wk[2].today && wk[6].planned === "rest",
    "week view: Monday to Sunday, planned vs done, rest days", wk.map(d => d.planned + (d.met ? "✓" : "")));
  check(wk.filter(d => d.planned === "test").length === 1 && COACH.weekday(wk.find(d => d.planned === "test").day) === 6, "week view marks the planned full test (Saturday)", wk.map(d => d.planned));

  // Hints and rationales: every code in the data has a template, keyed answers have none.
  let rows = 0, notes = 0, keyed = 0, unknown = 0;
  for (const s of ["reading", "writing", "math"]) {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", s + ".json")));
    for (const r of d.questions) {
      if (r.k === undefined) continue;
      const kit = d.kits[r.k];
      if (kit[0] && !COACH.HINTS[d.codes[kit[0]]]) unknown++;
      if (kit.length > 1) {
        rows++;
        kit.slice(1).forEach((c, i) => {
          if (!c) return;
          notes++;
          if (i === r.c) keyed++;
          if (!COACH.rationaleText(d.codes[c], d.strings[r.o[i]])) unknown++;
        });
      }
    }
  }
  // No hint names the keyed answer (whole word or phrase; single characters aside).
  let leaks = 0;
  const whole = (h, n) => { h = h.toLowerCase(); n = n.toLowerCase(); for (let at = h.indexOf(n); at >= 0; at = h.indexOf(n, at + 1)) if (!/[a-z0-9]/.test(h.charAt(at - 1)) && !/[a-z0-9]/.test(h.charAt(at + n.length))) return true; return false; };
  for (const s of ["reading", "writing", "math"]) {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", s + ".json")));
    for (const r of d.questions) {
      const hint = COACH.hintText(r.k !== undefined ? d.codes[d.kits[r.k][0]] : null, r.t);
      const keys = r.a || [d.strings[r.o[r.c]]];
      if (keys.some(k => String(k).trim().length > 1 && whole(hint, String(k)))) leaks++;
    }
  }
  check(leaks === 0, "no hint contains the keyed answer", leaks);
  // 2026-10: retired templates and duplicate copies took about 15,000 questions with notes out of the bank.
  check(rows > 20000 && unknown === 0 && keyed === 0, `${rows} questions with ${notes} wrong-answer notes; all codes have text; none on a keyed answer`, { unknown, keyed });
  check(COACH.rationaleText("composite", "51") === "51 = 3 × 17, so it isn't prime." && COACH.rationaleText("composite", "13") === "", "computed note: factors a composite, says nothing for a prime");
  check(COACH.rationaleText("tr-cause", "Therefore") === "\"Therefore\" signals a result, which isn't how these sentences are related.", "note templates fill in the choice");
  check(COACH.hintText(null, "inference") === COACH.TOPIC_HINTS.inference && COACH.hintText("slope", "geometry") === COACH.HINTS.slope, "hint: question code first, topic fallback");
};

// ── Plan across several days (fake clock) ──
scenarios.plan = async () => {
  const mon = nyTime(2026, 10, 5, 9);
  const { browser, page, log } = await fresh({
    "sat-prep-profile": JSON.stringify({ onboarded: true, test: "psat89", testDate: "2026-10-15", targetScore: 1000 }),
    "sat-prep-goal": JSON.stringify({ type: "questions", amount: 10, schedule: [] }),
  }, { now: mon });
  const read = () => page.evaluate(() => ({
    tasks: [...document.querySelectorAll(".plan-task")].map(li => ({ text: li.querySelector(".task-label").textContent, why: li.querySelector(".task-why").textContent, done: li.classList.contains("done") })),
    note: document.getElementById("planNote").textContent, level: document.getElementById("planLevel").textContent,
    week: [...document.querySelectorAll(".wk-day")].map(li => li.className.replace("wk-day ", "") + ":" + li.querySelector(".wk-mark").textContent + ":" + li.querySelector(".wk-tasks").textContent),
    goal: document.getElementById("goalText").textContent,
  }));
  let st = await read();
  info("Mon: " + JSON.stringify(st.tasks.map(t => t.text)) + " note: " + st.note);
  check(st.tasks.length >= 1 && st.tasks.length <= 3 && st.tasks.every(t => /^Why:/.test(t.why) && t.why.length > 10), "Mon (10 days left): 1–3 tasks, each says why", st.tasks);
  check(/Saturday, Oct 10/.test(st.note) || st.tasks.some(t => /Full practice test/.test(t.text)), "Mon: the first full test is planned (Saturday)", st.note);
  check(st.week.length === 7 && /today/.test(st.week[0]) && /wk-test/.test(st.week[5]), "week view: Monday is today, Saturday shows the full test", st.week);
  // One tap starts the task; finishing it checks it off.
  await page.click(".plan-task [data-plan-task]");
  await L.waitScreen(page, "quiz", 60000);
  const label = await page.evaluate(() => document.getElementById("sectionLabel").textContent);
  check(/^Plan · /.test(label), "a plan task starts with one tap", label);
  await playSet(page, (i) => i % 2 === 0);
  await page.click("#menuBtn");
  st = await read();
  // The goal line reads "Today across all your exams: 10 of 10 questions" since goals count every exam.
  check(st.tasks[0].done && /10 of 10 questions/.test(st.goal), "finished task is checked off; goal 10 of 10", st);
  check(/met/.test(st.week[0]), "today's goal met shows in the week view", st.week[0]);
  // Tuesday: a new plan; Monday shows 1 of its tasks done.
  await setNow(page, nyTime(2026, 10, 6, 8));
  st = await read();
  check(/past/.test(st.week[0]) && /✓/.test(st.week[0]) && /1\/\d/.test(st.week[0]) && /today/.test(st.week[1]), "Tue: Monday shows goal met and tasks done/planned", st.week);
  check(st.tasks.every(t => !t.done), "Tue: a fresh plan", st.tasks);
  // The plan adapts: Monday's results feed Tuesday's topic choice.
  const why = st.tasks.map(t => t.why).join(" ");
  info("Tue tasks: " + JSON.stringify(st.tasks.map(t => t.text)) + " | " + why);
  // Saturday: the full test is a task (and doesn't change while the day goes on).
  await setNow(page, nyTime(2026, 10, 10, 10));
  st = await read();
  check(st.tasks.some(t => /Full practice test/.test(t.text)) && /It's been|first full test/.test(st.tasks.find(t => /Full practice test/.test(t.text)).why), "Sat (5 days left): full practice test task with a reason", st.tasks);
  // Tuesday 13th: 2 days left → taper, no full test.
  await setNow(page, nyTime(2026, 10, 13, 10));
  st = await read();
  check(!st.tasks.some(t => /Full practice test/.test(t.text)) && st.tasks.some(t => /light warm-up/.test(t.text)) && /Keep it light/.test(st.note), "2 days left: light taper plan, no full test", st);
  await setNow(page, nyTime(2026, 10, 15, 7));
  st = await read();
  check(st.tasks.length === 0 && /Test day/.test(st.note), "test day: no tasks, good-luck note", st);
  // Changing the daily goal re-plans the day.
  await setNow(page, nyTime(2026, 10, 16, 9));
  await page.click("#goalEditPlan");
  await page.click('input[name="goalType"][value="minutes"]');
  await page.select("#goalAmount", "45");
  await page.click('#goalForm button[type="submit"]');
  st = await read();
  check(/0 of 45 minutes/.test(st.goal), "daily goal can be set in minutes", st.goal);
  check(st.tasks.length >= 1, "after the test date: a default plan", st.tasks);
  check(realErrors(log).length === 0, "no errors in plan scenario", realErrors(log));
  await L.shot(page, "p3-plan-1280");
  await browser.close();
};

// ── Streak: midnight, DST, rest days and freezes (fake clock, New York) ──
scenarios.streak = async () => {
  const practice = JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 5 } });
  const { browser, page, log } = await fresh({
    "sat-prep-goal": JSON.stringify({ type: "questions", amount: 5, schedule: [] }),
    "sat-prep-practice": practice,
  }, { now: nyTime(2026, 10, 31, 23, 57) });
  const streakText = () => page.$eval("#streakText", e => e.textContent);
  // 23:57 on Oct 31: a 5-question set meets the goal for Oct 31.
  await page.click('.section-card[data-section="math"]');
  await playSet(page, true);
  let daily = await store(page, "sat-prep-daily");
  check(daily["2026-10-31"] && daily["2026-10-31"].met && daily["2026-10-31"].q === 5, "goal met at 23:57 counts for Oct 31", daily);
  await page.click("#menuBtn");
  check(/1-day streak/.test(await streakText()), "streak 1 after the first day", await streakText());
  // 00:00:30 Nov 1 (the DST day): yesterday's streak still shows; today not met yet.
  await setNow(page, nyTime(2026, 11, 1, 0, 0, 30));
  check(/1-day streak/.test(await streakText()) && /0 of 5/.test(await page.$eval("#goalText", e => e.textContent)), "just after midnight: new day, streak kept until the day ends", await streakText());
  await page.click('.section-card[data-section="math"]');
  await playSet(page, true);
  await page.click("#menuBtn");
  // 24 hours after Nov 1 12:00 EDT is Nov 2 11:00 EST: still the next calendar day.
  await setNow(page, nyTime(2026, 11, 1, 12) + 24 * 3600 * 1000);
  check(await page.evaluate(() => localDateString()) === "2026-11-02", "24 h across the DST change lands on the next calendar day");
  await page.click('.section-card[data-section="math"]');
  await playSet(page, true);
  await page.click("#menuBtn");
  check(/3-day streak/.test(await streakText()), "3-day streak across the DST change", await streakText());
  check(!!(await store(page, "sat-prep-badges"))["streak-3"], "3-day streak badge earned");
  // Rest days: make Tuesdays rest days (from today), skip Tuesday Nov 3.
  await page.click("#goalEditPlan");
  await page.click('input[name="studyDay"][value="2"]');
  await page.click('#goalForm button[type="submit"]');
  await setNow(page, nyTime(2026, 11, 3, 10));
  check(/Rest day/.test(await streakText()), "Tuesday shows as a rest day", await streakText());
  check((await page.$$(".plan-task")).length === 0 && /Rest day/.test(await page.$eval("#planNote", e => e.textContent)), "rest day: no tasks planned");
  await setNow(page, nyTime(2026, 11, 4, 18));
  check(/3-day streak/.test(await streakText()), "skipping a rest day keeps the streak", await streakText());
  // Freezes: seed a 7-day streak, miss a study day: the freeze covers it.
  const days = {};
  for (let i = 0; i < 7; i++) days[COACH.addDays("2026-11-04", i)] = { q: 5, c: 5, met: true };
  await page.evaluate((d) => localStorage.setItem("sat-prep-daily", JSON.stringify(d)), days);
  await page.evaluate(() => localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: 5, schedule: [] })));
  await setNow(page, nyTime(2026, 11, 10, 20));
  check(/7-day streak/.test(await streakText()) && /1 freeze/.test(await streakText()), "7 days in a row: 1 streak freeze held", await streakText());
  await setNow(page, nyTime(2026, 11, 12, 9)); // Nov 11 missed
  const s12 = await streakText();
  check(/7-day streak/.test(s12) && !/freeze/.test(s12), "a missed day uses the freeze; streak kept", s12);
  await setNow(page, nyTime(2026, 11, 14, 9)); // Nov 12 and 13 missed, no freeze
  check(/No streak yet/.test(await streakText()), "missed again with no freeze: streak ends", await streakText());
  check(realErrors(log).length === 0, "no errors in streak scenario", realErrors(log));
  await browser.close();
};

// ── Badges and the celebration ──
scenarios.badges = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 5 } }) }, { reducedMotion: true, now: nyTime(2026, 10, 7, 15) });
  await page.click('.section-card[data-section="math"]');
  await playSet(page, true);
  const toast = await page.evaluate(() => ({ shown: !document.getElementById("toast").hidden, text: document.getElementById("toast").textContent, anim: getComputedStyle(document.getElementById("toast")).animationName, role: document.getElementById("toast").getAttribute("role") }));
  check(toast.shown && /Badge earned: First set/.test(toast.text) && toast.role === "status", "first set: a small badge toast", toast);
  check(toast.anim === "none", "prefers-reduced-motion: no toast animation", toast.anim);
  await page.click("#menuBtn");
  check(await page.$eval("#badgesCount", e => e.textContent) === "1", "badge count on the landing page");
  // 100 questions, mastery, target, first test: from saved progress.
  await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem("sat-prep-stats"));
    st.total = 99; st.topics.quadratics = { n: 19, c: 16, r: "1111011111111110111" };
    localStorage.setItem("sat-prep-stats", JSON.stringify(st));
  });
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => { recordAnswers([{ topic: "quadratics", isCorrect: true, hinted: false }]); });
  const b = await store(page, "sat-prep-badges");
  check(b["q-100"] && b["mastered:quadratics"], "100th answer and 80% of the last 20 quadratics → badges", b);
  check(!b["mastered:geometry"], "no mastery badge without 20 answers in a topic");
  await page.click("#badgesBtn");
  const view = await page.evaluate(() => ({ open: document.getElementById("badgesDialog").open, earned: document.querySelectorAll(".badge.earned").length, all: document.querySelectorAll(".badge").length, text: document.getElementById("badgesList").textContent, summary: document.getElementById("badgesSummary").textContent }));
  check(view.open && view.earned === 3 && view.all === 10 && /Quadratics/.test(view.text), "badges view: earned and locked badges, mastered topic named", view);
  await L.shot(page, "p3-badges-1280");
  await page.keyboard.press("Escape");
  check(realErrors(log).length === 0, "no errors in badges scenario", realErrors(log));
  await browser.close();
};

// ── Spaced review in the app ──
scenarios.srs = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-practice": JSON.stringify({ math: { topics: [], difficulty: "mixed", length: 5 } }) }, { now: nyTime(2026, 10, 7, 15) });
  await page.click('.section-card[data-section="math"]');
  await playSet(page, false);
  await page.click("#menuBtn");
  let m = Object.values(await store(page, "sat-prep-mistakes")).flat();
  check(m.length === 5 && m.every(x => x.due === "2026-10-08" && x.timesFixed === 0), "5 misses: due tomorrow", m);
  check(await page.$eval("#mbDue", e => e.hidden) && /tomorrow/.test(await page.$eval(".mb-topic-due", e => e.textContent)), "nothing due today; topics say when the next review is");
  await setNow(page, nyTime(2026, 10, 8, 16));
  check(/5 due today/.test(await page.$eval("#mbDue", e => e.textContent)), "next day: '5 due today'", await page.$eval("#mbDue", e => e.textContent));
  check(/Review 5 due weak spots/.test(await page.$eval("#planTasks", e => e.textContent)), "the plan offers the due review");
  await page.click("#mbReviewDue");
  await L.waitScreen(page, "quiz");
  const set = await page.evaluate(() => ({ label: document.getElementById("sectionLabel").textContent, ids: currentQuestions.map(q => q._id), bank: currentQuestions.every(q => q._fromBank) }));
  check(set.ids.length === 5 && set.bank && /Spaced review/.test(set.label) && set.ids.every(id => m.some(x => x.id === id)), "due review draws the due questions", set);
  await playSet(page, (i) => i !== 0);
  await page.click("#menuBtn");
  m = Object.values(await store(page, "sat-prep-mistakes")).flat();
  const first = m.find(x => x.id === set.ids[0]);
  check(first.timesFixed === 0 && first.due === "2026-10-09" && first.timesMissed === 2, "a wrong review resets to 1 day", first);
  check(m.filter(x => x.id !== set.ids[0]).every(x => x.timesFixed === 1 && x.due === "2026-10-11"), "correct reviews: next due in 3 days", m);
  check(await page.$eval("#mbDue", e => e.hidden), "nothing due after the review");
  // Weak-spot topic reviews put due ones first.
  await setNow(page, nyTime(2026, 10, 9, 16));
  const topic = Object.keys(await store(page, "sat-prep-mistakes"))[0];
  await page.click(`.mb-topic[data-bank-topic="${topic}"]`);
  await L.waitScreen(page, "quiz");
  check(/due/.test(await page.$eval("#sectionLabel", e => e.textContent)), "topic review label counts due questions", await page.$eval("#sectionLabel", e => e.textContent));
  await page.click("#backBtn");
  // Full-test misses feed the same queue.
  await page.evaluate(() => {
    fullTest = { v: 1, test: "psat89", startedAt: Date.now(), stage: "module", mod: 3, note: "", breakRemainingMs: 0, timerHidden: false,
      modules: TEST_MODULES.map(newModuleState) };
    const q = sectionData.math.questions.find(x => !x._spr);
    for (const mm of fullTest.modules) { mm.ids = [q._id]; mm.topics = [q._topic]; mm.answers = [(q.correct + 1) % 4]; mm.results = [0]; mm.correct = 0; mm.tier = mm.tier || "easier"; }
    finishFullTest();
    window.__testQ = q._id;
  });
  const testQ = await page.evaluate(() => window.__testQ);
  const fromTest = Object.values(await store(page, "sat-prep-mistakes")).flat().find(x => x.id === testQ);
  check(fromTest && fromTest.due === "2026-10-10", "a missed full-test question joins spaced review (due tomorrow)", fromTest);
  check(realErrors(log).length === 0, "no errors in srs scenario", realErrors(log));
  await browser.close();
};

// ── Migration of saved progress (schema 4 → 5) ──
scenarios.migration = async () => {
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const math = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json")));
  const prev = execSync(`git -C "${ROOT}" show 9664e89:data/legacy/renames.json`).toString();
  const prevIds = JSON.parse(prev).ids;
  // Medium or harder questions only: easy weak spots aren't counted as due since the difficulty floor.
  const mathD = new Map(math.questions.map(r => [r.id, r.d]));
  const newRenames = Object.keys(ren).filter(k => k.startsWith("m") && !prevIds[k] && mathD.get(ren[k]) && mathD.get(ren[k]) !== "easy");
  const oldId = newRenames[0], newId = ren[oldId];
  const keep = math.questions.find(r => r.t === "geometry" && r.o && r.d !== "easy");
  const mistakes = { probability: [{ id: oldId, timesMissed: 2, timesFixed: 1 }], geometry: [{ id: keep.id, timesMissed: 1, timesFixed: 0 }] };
  const scores = { "2026-10-01": { rw: [0.7], math: [0.6] }, "2026-10-02": { math: [0.8] }, "2026-10-05": { rw: [0.5] } };
  const tests = [{ v: 1, id: 1, date: "2026-10-04", test: "psat89", sections: { rw: { correct: 40, total: 54, route: "harder" }, math: { correct: 30, total: 44, route: "harder" } },
    modules: [{ section: "math", n: 1, ids: ["m0000000001", "m0000000002", "m0000000003"], topics: ["geometry", "geometry", "algebra"], answers: [1, null, 2], results: [1, 0, 0] }] }];
  const { browser, page, log } = await fresh({
    "sat-prep-schema": "4", "sat-prep-mistakes": JSON.stringify(mistakes), "sat-prep-scores": JSON.stringify(scores), "sat-prep-tests": JSON.stringify(tests),
    "sat-prep-profile": JSON.stringify({ onboarded: true, test: "psat89", targetScore: 900 }),
  }, { now: nyTime(2026, 10, 6, 10) });
  await sleep(2500);
  const st = await page.evaluate(() => ({ schema: localStorage.getItem("sat-prep-schema"), m: JSON.parse(localStorage.getItem("sat-prep-mistakes")), stats: JSON.parse(localStorage.getItem("sat-prep-stats")), daily: JSON.parse(localStorage.getItem("sat-prep-daily")), badges: JSON.parse(localStorage.getItem("sat-prep-badges")), streak: document.getElementById("streakText").textContent, due: document.getElementById("mbDue").textContent }));
  check(st.schema === "6", "schema 6 after migration", st.schema);
  const moved = st.m.probability && st.m.probability.find(x => x.id === newId);
  check(!!moved && moved.timesMissed === 2 && moved.timesFixed === 1 && moved.due === "2026-10-06", "renamed probability question: new ID, counters kept, due today", st.m);
  check(st.m.geometry[0].due === "2026-10-06" && st.m.geometry[0].timesFixed === 0, "existing weak spots scheduled as due now", st.m.geometry);
  check(/2 due today/.test(st.due), "both show as due today", st.due);
  check(st.stats.sets === 4 && st.stats.tests === 1 && st.stats.total === 2 && st.stats.correct === 1 && st.stats.topics.geometry.r === "1", "totals from saved sets and the test's answered questions", st.stats);
  // Honest backfill: practice sets don't show how many questions were answered, and the
  // saved test day had 2 answered (goal 20), so no past day counts as goal met.
  check(Object.values(st.daily).every(d => !d.met) && st.daily["2026-10-04"].q === 2, "no streak days backfilled where the data doesn't show the goal met", st.daily);
  check(/No streak yet/.test(st.streak), "no streak from migrated days", st.streak);
  check(st.badges["first-set"] && st.badges["first-test"] && st.badges["target"] && !st.badges["streak-3"], "badges from past progress (target reached on the saved test)", st.badges);
  await page.reload({ waitUntil: "networkidle0" });
  await sleep(1800);
  check(JSON.stringify(await store(page, "sat-prep-stats")) === JSON.stringify(st.stats), "migration runs once");
  check(realErrors(log).length === 0, "no errors in migration scenario", realErrors(log));
  await browser.close();
};

// ── A 2B user's tests across the upgrade (schema 4 → 5) ──
// A half-done full test and a finished one, both holding questions that Phase 3
// renamed: the test resumes with every answer, mark and cross-out in place, and
// the finished test's review finds every question.
scenarios.resume2b = async () => {
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const prevIds = JSON.parse(execSync(`git -C "${ROOT}" show 9664e89:data/legacy/renames.json`).toString()).ids;
  const wr = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/writing.json")));
  const mt = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json")));
  const topicOf = new Map(wr.questions.concat(mt.questions).map(r => [r.id, r.t]));
  // Medium or harder questions in the test in progress: easy ones are swapped on resume since the difficulty floor.
  const dOf = new Map(wr.questions.concat(mt.questions).map(r => [r.id, r.d]));
  const renamedW = Object.keys(ren).filter(k => k.startsWith("w") && !prevIds[k] && dOf.get(ren[k]) && dOf.get(ren[k]) !== "easy");
  const renamedM = Object.keys(ren).filter(k => k.startsWith("m") && !prevIds[k]);
  const plainW = wr.questions.filter(r => r.o && r.d !== "easy" && !Object.values(ren).includes(r.id)).slice(0, 25).map(r => r.id);
  const mod = (section, n, ids, extra) => ({ section, n, tier: n === 1 ? "standard" : "harder", ids, topics: ids.map(id => topicOf.get(ren[id] || id)),
    answers: ids.map(() => null), flagged: ids.map(() => false), struck: ids.map(() => [false, false, false, false]), index: 0,
    limitMs: 1920000, remainingMs: 1500000, usedMs: 420000, warned: false, submitted: false, timeUp: false, results: null, correct: null, ...extra });
  const m0ids = plainW.slice(0, 20).concat([renamedW[0]], plainW.slice(20), [renamedW[1]]);
  const m0 = mod("rw", 1, m0ids);
  m0.answers = m0ids.map((_, i) => (i < 22 ? i % 4 : null));
  m0.flagged[20] = true; m0.struck[20] = [true, false, false, false]; m0.index = 20;
  // On PSAT/NMSQT & PSAT 10: a PSAT 8/9 test left in progress is discarded since 2026-11-29 (no-psat89-test).
  const inProgress = { v: 1, test: "psat", startedAt: 1, stage: "intro", mod: 0, note: "", breakRemainingMs: 600000, timerHidden: false,
    modules: [m0, mod("rw", 2, []), mod("math", 1, []), mod("math", 2, [])] };
  const doneIds = renamedM.slice(0, 3);
  const finished = [{ v: 1, id: 7, date: "2026-10-01", completedAt: 1, test: "psat89", missed: 1,
    sections: { rw: { correct: 30, total: 54, route: "harder" }, math: { correct: 2, total: 3, route: "easier" } },
    modules: [mod("math", 1, doneIds, { answers: [0, 1, 2], results: [1, 1, 0], submitted: true })] }];
  const { browser, page, log } = await fresh({
    "sat-prep-schema": "4", "sat-prep-fulltest": JSON.stringify(inProgress), "sat-prep-tests": JSON.stringify(finished),
    "sat-prep-seen": JSON.stringify({ writing: m0ids.slice(0, 22) }),
  });
  await page.click("#ftResumeBtn");
  await L.waitScreen(page, "testIntro");
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 60000);
  const st = await page.evaluate(() => ({ ids: currentQuestions.map(q => q._id), sel: qStates.map(s => s.selected), flag: qStates[20].flagged, struck: qStates[20].struck, index: currentIndex,
    saved: JSON.parse(localStorage.getItem("sat-prep-fulltest")).modules[0].ids, schema: localStorage.getItem("sat-prep-schema") }));
  check(st.schema === "6" && st.ids.length === 27 && st.ids[20] === ren[renamedW[0]] && st.ids[26] === ren[renamedW[1]], "a half-done 2B test resumes after the upgrade, renamed questions under their new IDs", st.ids.slice(19));
  check(JSON.stringify(st.sel) === JSON.stringify(m0.answers), "every answer kept, in place", st.sel);
  check(st.flag && st.struck[0] && st.index === 20 && JSON.stringify(st.saved) === JSON.stringify(st.ids), "marks, cross-outs and position kept; the saved test is mapped too", st);
  page._dialogAction = "accept";
  await page.click("#backBtn");
  await L.waitScreen(page, "landing");
  await page.evaluate(() => { showTestReport(loadTestHistory()[0]); document.querySelectorAll("#trReview details").forEach(d => { d.open = true; }); });
  await sleep(2000);
  const gone = await page.$$eval("#trReview .review-q", els => ({ n: els.length, gone: els.filter(e => /no longer in the question bank/.test(e.textContent)).length }));
  check(gone.n === 3 && gone.gone === 0, "a finished 2B test's review finds its renamed questions", gone);
  const hist = await store(page, "sat-prep-tests");
  check(JSON.stringify(hist[0].modules[0].ids) === JSON.stringify(doneIds.map(id => ren[id])), "finished test history mapped to the new IDs");
  check(realErrors(log).length === 0, "no errors in resume2b scenario", realErrors(log));
  await browser.close();
};

// ── Weak spots are never lost to missing IDs ──
// Unknown IDs: renamed ones are followed, confirmed-gone ones dropped, ones saved
// by a newer release kept; and what an older tab removed is restored.
scenarios.keepspots = async () => {
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const prevIds = JSON.parse(execSync(`git -C "${ROOT}" show 9664e89:data/legacy/renames.json`).toString()).ids;
  // Weak spots on easy questions aren't served (the difficulty floor), so the ones reviewed here are medium or hard.
  const mathRows = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json"))).questions;
  const diffOf = new Map(mathRows.map(r => [r.id, r.d]));
  const oldProb = Object.keys(ren).filter(k => k.startsWith("m") && !prevIds[k] && diffOf.get(ren[k]) !== "easy").slice(0, 2);
  const real = mathRows.find(r => r.t === "probability" && r.o && r.d !== "easy").id;
  const m = { probability: [
    { id: real, timesMissed: 1, timesFixed: 0, due: "2026-10-01", rel: 3 },
    { id: oldProb[0], timesMissed: 2, timesFixed: 0, due: "2026-10-01" },         // renamed: followed
    { id: "m0000000001", timesMissed: 1, timesFixed: 0, due: "2026-10-01", rel: 3 }, // gone in this release: dropped
    { id: "m0000000002", timesMissed: 1, timesFixed: 0, due: "2026-10-01", rel: 5 }, // saved by a newer release (this is 4): kept
  ] };
  const { browser, page, log } = await fresh({ "sat-prep-schema": "5", "sat-prep-mistakes": JSON.stringify(m) }, { now: nyTime(2026, 10, 7, 12) });
  await page.click('.mb-topic[data-bank-topic="probability"]');
  await L.waitScreen(page, "quiz", 20000).catch(async () => info("screen: " + JSON.stringify(await L.screen(page)) + " " + await page.$eval("#loadingError", e => e.textContent) + " " + JSON.stringify(realErrors(log))));
  const ids = await page.evaluate(() => currentQuestions.filter(q => q._fromBank).map(q => q._id));
  const saved = (await store(page, "sat-prep-mistakes")).probability.map(x => x.id);
  check(ids.length === 2 && ids.includes(real) && ids.includes(ren[oldProb[0]]), "review has the known and the renamed weak spot", ids);
  check(saved.includes(ren[oldProb[0]]) && !saved.includes(oldProb[0]) && !saved.includes("m0000000001") && saved.includes("m0000000002"), "renamed one stored under its new ID, confirmed-gone one dropped, newer-release one kept", saved);
  page._dialogAction = "accept";
  await page.click("#backBtn");
  // An older tab removes entries from the main key: the next load restores them.
  await page.evaluate(() => localStorage.setItem("sat-prep-mistakes", JSON.stringify({})));
  await page.reload({ waitUntil: "networkidle0" });
  const back = (await store(page, "sat-prep-mistakes")).probability.map(x => x.id).sort();
  check(JSON.stringify(back) === JSON.stringify(saved.slice().sort()), "weak spots removed by another (older) page come back", back);
  check(realErrors(log).length === 0, "no errors in keepspots scenario", realErrors(log));
  await browser.close();
};

// ── Hints and wrong-answer notes ──
scenarios.hints = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-practice": JSON.stringify({ rw: { topics: ["transitions"], difficulty: "mixed", length: 5 } }) }, { now: nyTime(2026, 10, 7, 15) });
  await page.click('.section-card[data-section="rw"]');
  await L.waitScreen(page, "quiz");
  check(await L.visible(page, "#hintBtn") && await page.$eval("#hintBox", e => e.hidden), "practice: Hint button, hint hidden until asked");
  await page.keyboard.press("h");
  const hint = await page.evaluate(() => ({ text: document.getElementById("hintBox").textContent, want: COACH.hintText(currentQuestions[currentIndex]._hint, currentQuestions[currentIndex]._topic), key: currentQuestions[currentIndex].options[currentQuestions[currentIndex].correct] }));
  check(/Hint/.test(hint.text) && hint.text.includes(hint.want) && !hint.text.includes(hint.key), "H shows the question's hint, which doesn't contain the answer", hint);
  // Answer wrong with a choice that has a note: that note is shown first, marked as yours.
  const pick = await page.evaluate(() => { const q = currentQuestions[currentIndex]; return q._why.findIndex((c, i) => c && i !== q.correct); });
  await (await page.$$("#options .option"))[pick].click();
  await page.click("#submitBtn");
  const fb = await page.evaluate((p) => {
    const q = currentQuestions[currentIndex];
    return { first: document.querySelector(".why-list li").textContent, want: COACH.rationaleText(q._why[p], q.options[p]), n: document.querySelectorAll(".why-list li").length,
      coded: q._why.filter(Boolean).length, filled: (document.querySelector(".feedback-filled") || {}).textContent, hintVisible: !document.getElementById("hintBox").hidden, hintBtn: !document.getElementById("hintBtn").hidden };
  }, pick);
  check(fb.first.includes(fb.want) && /your answer/.test(fb.first) && fb.n === fb.coded, "feedback: your wrong choice's note first, one note per coded choice", fb);
  check(/Completed text/.test(fb.filled || ""), "blank question: completed text shown", fb.filled);
  check(fb.hintVisible && !fb.hintBtn, "after answering: hint stays, button goes", fb);
  const rec = await page.evaluate(() => answerHistory[0].hinted);
  check(rec === true, "hint use recorded with the answer");
  await playSet(page, true);
  check(await page.evaluate(() => stats.correct) === 4, "hint doesn't change scoring (4 of 5)");
  check((await store(page, "sat-prep-stats")).hints === 1, "hint use counted in stats");
  await page.click("#reviewList li:first-child summary").catch(() => {});
  await page.evaluate(() => { document.querySelector(".review-details").open = true; document.querySelector("#reviewList .review-inline-details").open = true; });
  const rv = await page.evaluate(() => ({ hint: document.querySelector("#reviewList li").textContent.includes("Hint used"), why: document.querySelectorAll("#reviewList .detail-why").length }));
  check(rv.hint && rv.why > 0, "results review shows hint use and the notes", rv);
  // Doubled punctuation: the hand-written "___. In winter…" question.
  await page.click("#menuBtn");
  const seasons = await page.evaluate(() => {
    const q = sectionData.writing.questions.find(x => x.passage && x.passage.startsWith("______. In winter"));
    currentSection = "writing"; currentQuestions = [{ ...q }]; beginSet("check");
    selectOption(q.correct); handleSubmit();
    return { filled: document.querySelector(".feedback-filled").textContent, direct: fillBlank(q.passage, q.options[q.correct]) };
  });
  check(/seasons\. In winter/.test(seasons.filled) && !/\.\./.test(seasons.filled) && !/\.\./.test(seasons.direct), "no doubled period when a choice that ends in '.' fills '______.'", seasons);
  check(await page.evaluate(() => fillBlank("A ______, B", "x,") === "A x, B" && fillBlank("A ______ B", "x;") === "A x; B" && fillBlank("A ______.", "end") === "A end."), "fillBlank keeps one mark and leaves others alone");
  // Typed answers get hints; full tests never show the hint.
  const spr = await page.evaluate(() => loadSections(["math"]).then(() => {
    const q = sectionData.math.questions.find(x => x._spr && x._hint);
    currentSection = "math"; currentQuestions = [{ ...q }]; beginSet("spr");
    return { btn: !document.getElementById("hintBtn").hidden, hint: hintFor(q) };
  }));
  check(spr.btn && spr.hint.length > 10, "typed-answer questions have hints too", spr);
  await page.click("#backBtn");
  await page.click("#ftStart");
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 60000);
  check(!(await L.visible(page, "#hintBtn")), "full test: no Hint button");
  await page.keyboard.press("h");
  check(await page.$eval("#hintBox", e => e.hidden), "full test: H does nothing");
  check(realErrors(log).length === 0, "no errors in hints scenario", realErrors(log));
  await browser.close();
};

// ── Stale tab: data version mismatch vs network error ──
scenarios.stale = async () => {
  for (const kind of ["format", "404", "network"]) {
    const { browser, page, log } = await fresh({}, { noSW: true });
    await page.setRequestInterception(true);
    page.on("request", r => {
      if (!r.url().includes("/data/v4/math.json")) return r.continue();
      if (kind === "format") return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify({ format: 3, section: "math", rows: [] }) });
      if (kind === "404") return r.respond({ status: 404, body: "not found" });
      return r.abort("internetdisconnected");
    });
    await page.click('.section-card[data-section="math"]');
    await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 });
    const st = await page.evaluate(() => ({ err: document.getElementById("loadingError").textContent, btn: document.getElementById("loadingRetry").textContent }));
    if (kind === "network") {
      check(/Check your connection/.test(st.err) && st.btn === "Try again", "network failure: connection message with Try again", st);
    } else {
      check(/has been updated/.test(st.err) && /Reload/.test(st.err) && st.btn === "Reload", `${kind}: tells the user to reload for the update (not a connection problem)`, st);
      if (kind === "format") {
        await L.shot(page, "p3-stale-update-1280");
        const nav = page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 15000 }).then(() => true).catch(() => false);
        await page.click("#loadingRetry");
        check(await nav, "Reload reloads the app");
      }
    }
    await browser.close();
    void log;
  }
};

// ── Stale installed app: the service worker controls the page, then a deploy
// changes the data format. Reload must activate the new worker and reload. ──
scenarios.staleSW = async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-stalesw-"));
  // Phase 4c added the account files and pages to the shell (sw.js SHELL_FILES).
  for (const f of ["index.html", "styles.css", "spr.js", "coach.js", "irt.js", "figures.js", "script.js", "sw.js", "manifest.webmanifest",
    "config.js", "consent.js", "backend.js", "sync.js", "account.js", "confirm.html", "privacy.html"]) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  fs.cpSync(path.join(ROOT, "icons"), path.join(dir, "icons"), { recursive: true });
  fs.cpSync(path.join(ROOT, "data"), path.join(dir, "data"), { recursive: true });
  // Platform E1.2/E1.3: the exam-pack registry, the content loader and the SAT pack are shell files too.
  // Platform E1.5: the scoring engine and the SAT scoring file too. E1.4: the question-type registry. E1.7: the storage keys.
  for (const f of ["core/exam-packs.js", "core/loader.js", "packs/sat/pack.js", "core/scoring.js", "packs/sat/scoring.js", "core/qtypes.js", "core/storage-keys.js"]) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); }
  // Phase 4c fix round 3: the product name file is a shell file too.
  fs.mkdirSync(path.join(dir, "supabase", "functions", "_shared"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "supabase", "functions", "_shared", "brand.js"), path.join(dir, "supabase", "functions", "_shared", "brand.js"));
  // Every other file sw.js precaches (core/tour.js, platform E1.8's router,
  // workspace, registry, math-render and KaTeX): a missing one fails the install.
  const shell = /const SHELL_FILES = \[([\s\S]*?)\];/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"))[1].match(/"([^"]+)"/g).map(x => x.slice(1, -1)).filter(f => f !== "./");
  for (const f of shell) { if (fs.existsSync(path.join(dir, f))) continue; fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); }
  const PORT = 5643;
  const server = L.serveStatic(dir, PORT);
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch (_) { await sleep(100); } }
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    const url = `http://127.0.0.1:${PORT}/`;
    await page.goto(url, { waitUntil: "networkidle0" });
    await page.evaluate(() => localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })));
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
    // Deploy: a data format this page can't read, and a new service worker.
    fs.writeFileSync(path.join(dir, "data", "v4", "math.json"), JSON.stringify({ format: 3, section: "math", items: [] }));
    fs.writeFileSync(path.join(dir, "sw.js"), fs.readFileSync(path.join(dir, "sw.js"), "utf8").replace(/const SHELL_VERSION = "[^"]*";/, 'const SHELL_VERSION = "stale-test";'));
    L.touchTree(dir);
    await sleep(1100);
    await page.click('.section-card[data-section="math"]');
    await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 20000 });
    const st = await page.evaluate(() => ({ err: document.getElementById("loadingError").textContent, btn: document.getElementById("loadingRetry").textContent }));
    check(/has been updated/.test(st.err) && st.btn === "Reload", "installed app: format mismatch asks to reload", st);
    const nav = page.waitForNavigation({ waitUntil: "networkidle0", timeout: 25000 }).then(() => true).catch(() => false);
    await page.click("#loadingRetry");
    check(await nav, "Reload activates the new version and reloads");
    const ver = await page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith("satprep-shell-")));
    check(ver.length === 1 && ver[0] === "satprep-shell-stale-test", "the new service worker is in control after the reload", ver);
    check(log.errors.length === 0, "no page errors (stale installed app)", log.errors);
    await browser.close();
  } finally {
    server.kill();
  }
};

// ── The live release (9664e89) left open while this release is deployed ──
// The data moved to data/v3/ (data/v4/ since release 4), so the old page can't load the new files (it gets
// a 404) and therefore can't delete saved weak spots it doesn't recognise.
scenarios.oldclient = async () => {
  const OLD = process.env.OLD_REF || "9664e89";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-oldclient-"));
  L.gitArchive(OLD, dir);
  fs.rmSync(path.join(dir, "data"), { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, "data"), path.join(dir, "data"), { recursive: true });
  fs.rmSync(path.join(dir, "sw.js"));
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const prevIds = JSON.parse(L.gitShow(OLD, "data/legacy/renames.json")).ids;
  const oldProb = Object.keys(ren).filter(k => k.startsWith("m") && !prevIds[k]);
  const PORT = 5642;
  const server = L.serveStatic(dir, PORT);
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch (_) { await sleep(100); } }
    check(!fs.existsSync(path.join(dir, "data", "math.json")) && fs.existsSync(path.join(dir, "data", "v4", "math.json")), "new data only under data/v4/ (old paths gone)");
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle0" });
    const saved = { probability: oldProb.map(id => ({ id, timesMissed: 1, timesFixed: 0 })) };
    await page.evaluate((m) => { localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); localStorage.setItem("sat-prep-schema", "4"); localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); }, saved);
    await page.reload({ waitUntil: "networkidle0" });
    await page.click('.mb-topic[data-bank-topic="probability"]');
    await page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 15000 });
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
    check((after.probability || []).length === oldProb.length, `${OLD} page can't load the moved data, so it keeps all ${oldProb.length} renamed weak spots`, after);
    check(log.errors.length === 0, `no page errors in the ${OLD} page`, log.errors);
    await browser.close();
  } finally {
    server.kill();
  }
};

// ── Full test: the harder Module 2 really is harder ──
scenarios.fulltest = async () => {
  const { browser, page, log } = await fresh({});
  const r = await page.evaluate(() => loadSections(["reading", "writing", "math"]).then(() => {
    const out = {};
    for (const [key, section] of [["rw", "rw"], ["math", "math"]]) {
      for (const tier of ["harder", "easier"]) {
        let hard = 0, easy = 0, n = 0;
        for (let k = 0; k < 6; k++) {
          const qs = buildModule({ section, n: 2, tier }, "psat89", new Set(), new Set());
          n += qs.length;
          hard += qs.filter(q => difficultyFor(q) === "hard").length;
          easy += qs.filter(q => difficultyFor(q) === "easy").length;
        }
        out[key + "-" + tier] = { hard: hard / n, easy: easy / n };
      }
    }
    return out;
  }));
  info(JSON.stringify(r));
  check(r["rw-harder"].hard >= 0.55 && r["math-harder"].hard >= 0.55, "harder Module 2: at least 55% hard questions in both sections", r);
  check(r["rw-easier"].hard <= 0.15 && r["math-easier"].hard <= 0.15 && r["math-harder"].easy === 0 && r["rw-easier"].easy === 0 && r["math-easier"].easy === 0, "the other Module 2 mostly medium; no module has an easy question (difficulty floor)", r);
  check(realErrors(log).length === 0, "no errors in fulltest scenario", realErrors(log));
  await browser.close();
};

// ── Layout: new UI at 360 and 1280, light and dark ──
scenarios.layout = async () => {
  const seed = {
    "sat-prep-profile": JSON.stringify({ onboarded: true, test: "psat89", testDate: "2026-11-20", targetScore: 1100 }),
    "sat-prep-mistakes": JSON.stringify({ geometry: [{ id: "m0000000000", timesMissed: 1, timesFixed: 0, due: "2026-10-01" }] }),
    "sat-prep-schema": "5",
    "sat-prep-settings": JSON.stringify({ fontSize: "l" }),
  };
  for (const [w, h] of [[360, 640], [1280, 900]]) {
    for (const theme of ["light", "dark"]) {
      const { browser, page, log } = await fresh({ ...seed, "sat-prep-settings": JSON.stringify({ fontSize: w === 360 ? "l" : "m", theme }) }, { viewport: { width: w, height: h }, now: nyTime(2026, 10, 7, 15) });
      const ov = await L.overflowReport(page);
      check(ov.offenders.length === 0 && ov.scrollWidth <= w, `${w}px ${theme}: landing has no horizontal overflow`, ov.offenders);
      const small = ov.smallTargets.filter(s => /task-start|badgesBtn|goalEditPlan|mbReviewDue|link-btn/.test(s));
      check(small.length === 0, `${w}px ${theme}: new buttons are at least 44px`, small);
      await page.$eval("#todayCard", e => e.scrollIntoView());
      await L.shot(page, `p3-landing-${w}-${theme}`);
      await page.click("#goalEditPlan");
      await L.shot(page, `p3-goal-dialog-${w}-${theme}`, false);
      const dov = await L.overflowReport(page);
      check(dov.offenders.length === 0, `${w}px ${theme}: daily goal dialog fits`, dov.offenders);
      await page.keyboard.press("Escape");
      // A long math question with large text: Submit stays on screen.
      await page.evaluate(() => loadSections(["math"]).then(() => {
        const q = sectionData.math.questions.filter(x => !x._spr && x._why && x._hint).sort((a, b) => b.question.length - a.question.length)[0];
        currentSection = "math"; currentQuestions = [{ ...q }]; beginSet("Math · layout");
      }));
      await page.click("#hintBtn");
      await (await page.$$("#options .option"))[0].click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await sleep(300);
      // Submit is in reach without scrolling: the real button, or (phones) its copy in the bottom bar.
      // Phase 2C: the bar is opaque and full width, so it is always shown when the real button is off-screen.
      const sub = await page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); return !e.hidden && r.top >= 0 && r.bottom <= innerHeight && r.height >= 44; };
        const f = document.getElementById("floatAction"), dock = document.getElementById("floatDock");
        const dr = dock.getBoundingClientRect();
        return { real: vis(submitBtn), float: vis(f), floatText: f.textContent, fullWidth: dock.hidden || (dr.left <= 0 && dr.right >= document.documentElement.clientWidth) };
      });
      check(sub.real || (sub.float && sub.floatText === "Submit answer"), `${w}px ${theme}: Submit is reachable without scrolling`, sub);
      check(sub.fullWidth, `${w}px ${theme}: the floating button sits in a full-width bar (nothing shows beside it)`, sub);
      await L.shot(page, `p3-quiz-hint-${w}-${theme}`, false);
      if (sub.real) await page.click("#submitBtn"); else if (sub.float) await page.click("#floatAction"); else await page.evaluate(() => handleSubmit());
      check(await page.evaluate(() => !!qStates[0].answer), `${w}px ${theme}: the reachable Submit submits`);
      await page.evaluate(() => document.querySelector(".quiz-actions").scrollIntoView({ block: "center" }));
      await sleep(400);
      const fbVis = await page.evaluate(() => ({ float: !document.getElementById("floatAction").hidden }));
      check(!fbVis.float, `${w}px ${theme}: no floating button once the real buttons are on screen`, fbVis);
      await L.shot(page, `p3-quiz-feedback-${w}-${theme}`);
      const qov = await L.overflowReport(page);
      check(qov.offenders.length === 0, `${w}px ${theme}: quiz feedback has no overflow`, qov.offenders);
      check(realErrors(log).length === 0, `${w}px ${theme}: no errors`, realErrors(log));
      await browser.close();
    }
  }
};

(async () => {
  const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (only.length && !only.includes(name)) continue;
    console.log("\n== " + name + " ==");
    try { await fn(); } catch (e) { check(false, name + " threw", String(e && e.stack || e).slice(0, 600)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
