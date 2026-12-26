#!/usr/bin/env node
/*
 * coach.js logic, independently: spaced review, streaks (midnight, DST, rest days,
 * freezes), the study plan over simulated weeks (full-test spacing, taper, test day,
 * no test date, rest days), task stability.   node tests/coach-test.js
 */
const path = require("path");
const C = require(path.join(__dirname, "..", "coach.js"));
const { check, info, summary } = require("./lib");

const D0 = "2026-10-05"; // a Monday
const add = C.addDays;

// ── Spaced review ──
{
  let it = C.srsMiss({ id: "x", timesMissed: 0 }, D0);
  check(it.due === add(D0, 1) && it.timesFixed === 0 && it.timesMissed === 1, "miss → due tomorrow", it);
  check(C.srsCorrect(it, D0) === it, "correct before due → unchanged (same object)");
  const days = [];
  let day = D0;
  for (let k = 0; k < 6 && it; k++) {
    day = it.due;
    const next = C.srsCorrect(it, day);
    days.push(day);
    it = next;
  }
  const gaps = days.slice(1).map((d, i) => C.dayDiff(days[i], d));
  check(JSON.stringify(gaps) === "[3,7,14,30]" && it === null && days.length === 5, "correct on each due day: next reviews after 3, 7, 14, 30 days, then cleared (5 reviews over 55 days)", { days, gaps });
  let late = C.srsMiss({ id: "y" }, D0);
  late = C.srsCorrect(late, add(D0, 10));
  check(late.due === add(D0, 13) && late.timesFixed === 1, "overdue review: next interval counted from the day it was done", late);
  const wrong = C.srsMiss(late, add(D0, 11));
  check(wrong.due === add(D0, 12) && wrong.timesFixed === 0 && wrong.timesMissed === 2, "wrong at any time → back to 1 day", wrong);
  const leg = C.srsFromLegacy({ id: "z", timesMissed: 3, timesFixed: 1 }, D0);
  check(leg.due === D0 && C.isDue(leg, D0) && C.srsStep(leg) === 1, "legacy weak spot → due today at step 1", leg);
  check(C.srsCorrect(leg, D0).due === add(D0, 7), "legacy step-1 item answered right today → next in 7 days");
  check(C.srsFromLegacy({ id: "z" }, D0).timesMissed === 1, "legacy item without counts gets timesMissed 1");
}

// ── Streaks ──
const log = (days, from = D0) => Object.fromEntries(days.split("").map((m, i) => [add(from, i), m === "x" ? { met: true } : m === "o" ? { q: 3 } : null]).filter(([, v]) => v));
{
  let s = C.streakInfo(log("xxx"), [], add(D0, 2));
  check(s.current === 3 && s.todayMet, "3 met days → 3", s);
  s = C.streakInfo(log("xxx"), [], add(D0, 3));
  check(s.current === 3 && !s.todayMet, "today not met yet: streak still shows yesterday's 3", s);
  s = C.streakInfo(log("xxx"), [], add(D0, 4));
  check(s.current === 0, "a whole missed day (no freeze) ends the streak", s);
  s = C.streakInfo(log("xxxxxxx"), [], add(D0, 6));
  check(s.current === 7 && s.freezes === 1, "7 days → 1 freeze", s);
  s = C.streakInfo(log("xxxxxxx.x"), [], add(D0, 8));
  check(s.current === 8 && s.freezes === 0 && s.frozen.length === 1, "missed day 8 uses the freeze; day 9 → 8", s);
  s = C.streakInfo(log("xxxxxxx..x"), [], add(D0, 9));
  check(s.current === 1, "two missed days with one freeze: streak restarts", s);
  s = C.streakInfo(log("x".repeat(28)), [], add(D0, 27));
  check(s.freezes === 2 && s.current === 28, "freezes capped at 2 (after 28 days)", s);
  s = C.streakInfo(log("x".repeat(14) + "..." + "x"), [], add(D0, 17));
  check(s.current === 1, "3 missed days with 2 freezes: restarts", s);
  s = C.streakInfo(log("x".repeat(14) + ".." + "x"), [], add(D0, 16));
  check(s.current === 15 && s.freezes === 0, "2 missed days covered by 2 freezes → 15", s);
  // rest days: Mon–Fri study only
  const wk = [{ from: D0, days: [1, 2, 3, 4, 5] }];
  s = C.streakInfo(log("xxxxx..x"), wk, add(D0, 7));
  check(s.current === 6, "weekend rest days don't break the streak (Mon–Fri goal, next Monday → 6)", s);
  s = C.streakInfo(log("xxxxxxx"), wk, add(D0, 6));
  check(s.current === 7 && s.restToday, "goal met on rest days still counts", s);
  // schedule changes apply from their day on
  const sched = [{ from: add(D0, 3), days: [1, 2, 3, 4, 5] }];
  check(!C.isRestDay(sched, add(D0, -2)) && C.isRestDay(sched, add(D0, 5)), "schedule only applies from its start day");
  // DST: US 2026-03-08 and 2026-11-01; EU 2026-03-29 and 2026-10-25
  for (const dst of ["2026-03-08", "2026-11-01", "2026-03-29", "2026-10-25"]) {
    const L = log("xxxxx", add(dst, -2));
    s = C.streakInfo(L, [], add(dst, 2));
    check(s.current === 5 && C.addDays(dst, 1) !== dst && C.dayDiff(add(dst, -2), add(dst, 2)) === 4, `DST ${dst}: 5 consecutive days counted, no day skipped or repeated`, s);
  }
  // year boundary and leap day
  check(add("2026-12-31", 1) === "2027-01-01" && add("2028-02-28", 1) === "2028-02-29" && C.dayDiff("2028-02-28", "2028-03-01") === 2, "year end and leap day");
}

// ── Plan over simulated weeks ──
const SECTION_TOPICS = { rw: ["main-idea", "vocabulary", "detail", "inference", "purpose", "tone", "grammar", "punctuation", "word-choice", "structure", "style", "transitions", "synthesis"],
  math: ["linear-equations", "geometry", "percentages", "functions", "ratios", "algebra", "statistics", "exponents", "arithmetic", "numbers", "systems", "quadratics", "probability"] };
const names = Object.fromEntries([...SECTION_TOPICS.rw, ...SECTION_TOPICS.math].map(t => [t, t]));
function state(today, o = {}) {
  const testDate = o.testDate === undefined ? null : o.testDate;
  let daysLeft = testDate ? C.dayDiff(today, testDate) : null;
  if (daysLeft !== null && daysLeft < 0) daysLeft = null;
  return { today, testDate, daysLeft, targetScore: 1200, schedule: o.schedule || [], goal: o.goal || { type: "questions", amount: 20 }, due: o.due || 0,
    lastTestDate: o.lastTestDate || null, testInProgress: !!o.inProgress, setsTotal: o.sets === undefined ? 10 : o.sets,
    topics: o.topics || { geometry: { n: 20, c: 8 }, grammar: { n: 20, c: 18 } }, sectionTopics: SECTION_TOPICS, sectionNames: { rw: "Reading and Writing", math: "Math", mixed: "Mixed" },
    topicNames: names, gapSection: o.gap || null, gapWhy: o.gap ? "gap reason" : "", level: { rw: 500, math: 450, total: 950 } };
}
function simulate(start, days, opts) {
  let last = opts.lastTestDate || null;
  const tests = [], kinds = {}, bad = [];
  for (let i = 0; i < days; i++) {
    const today = add(start, i);
    const p = C.buildPlan(state(today, { ...opts, lastTestDate: last }));
    kinds[p.kind] = (kinds[p.kind] || 0) + 1;
    if (p.tasks.length > 3) bad.push(today + ": " + p.tasks.length + " tasks");
    for (const t of p.tasks) if (!t.why || !t.label) bad.push(today + ": task without reason");
    if (p.kind === "study" && p.tasks.length === 0) bad.push(today + ": study day without tasks");
    if (p.tasks.some(t => t.kind === "test")) { tests.push(today); last = today; }
  }
  return { tests, kinds, bad, gaps: tests.slice(1).map((d, i) => C.dayDiff(tests[i], d)) };
}
{
  // 120 days to the test, every day a study day
  const testDate = add(D0, 120);
  const r = simulate(D0, 121, { testDate });
  const left = r.tests.map(d => C.dayDiff(d, testDate));
  info("full tests (days before the test): " + left.join(", ") + " | gaps " + r.gaps.join(","));
  info("plan kinds over 121 days: " + JSON.stringify(r.kinds));
  check(r.bad.length === 0, "every day: 1–3 tasks, each with a reason", r.bad.slice(0, 5));
  check(left.every(l => l >= 3), "no full test in the last 2 days", left);
  check(r.tests.every(d => [0, 6].includes(C.weekday(d))), "full tests land on weekends when every day is a study day", r.tests.map(C.weekday));
  const early = r.gaps.filter((g, i) => left[i] > 56), late = r.gaps.filter((g, i) => left[i + 1] <= 28 && left[i + 1] >= 3);
  check(early.every(g => g >= 13 && g <= 20) && late.every(g => g <= 10), "tests more often as the date nears (gaps ~14 early, ≤10 in the last 4 weeks)", { early, late });
  const day = (n) => C.buildPlan(state(add(testDate, -n), { testDate, lastTestDate: add(testDate, -8), due: 9 }));
  const t2 = day(2), t1 = day(1), t0 = day(0);
  check(t2.kind === "taper" && t1.kind === "taper" && !t2.tasks.concat(t1.tasks).some(t => t.kind === "test"), "last 2 days: taper, no full test", [t2.kind, t1.kind]);
  check(t1.tasks.find(t => t.kind === "review").count === 5, "taper: review capped at 5", t1.tasks);
  check(t0.kind === "testday" && t0.tasks.length === 0, "test day: no tasks, a good-luck note", t0);
  const after = C.buildPlan(state(add(testDate, 3), { testDate: null }));
  check(after.kind !== "taper" && after.kind !== "testday", "after the test date (passed → treated as none): normal plan", after.kind);
  // no test date at all
  const n = simulate(D0, 70, { testDate: null });
  info("no test date: tests on " + n.tests.join(", ") + " gaps " + n.gaps.join(","));
  check(!n.kinds.taper && !n.kinds.testday && n.gaps.every(g => g >= 13 && g <= 20), "no test date: a full test about every 2 weeks, never a taper", n);
  // rest days Sat/Sun: tests on study days only
  const wk = [{ from: D0, days: [1, 2, 3, 4, 5] }];
  const w = simulate(D0, 60, { testDate: add(D0, 60), schedule: wk });
  check(w.tests.every(d => ![0, 6].includes(C.weekday(d))) && w.kinds.rest > 0, "with weekend rest days, tests fall on study days; rest days have no tasks", { tests: w.tests.map(C.weekday), kinds: w.kinds });
  // test day falls on a rest day
  check(C.buildPlan(state(add(D0, 5), { testDate: add(D0, 5), schedule: wk })).kind === "testday", "test day wins over a rest day");
  // first test: new user with no sets waits a week; a user with 3+ sets or a near date gets it today
  const sun = add(D0, 6);
  check(C.nextFullTestDay(state(sun, { sets: 0 })) !== sun && C.nextFullTestDay(state(sun, { sets: 3 })) === sun && C.nextFullTestDay(state(D0, { sets: 0, testDate: add(D0, 10) })) !== null, "first full test: after some practice, or soon when the test is near");
  // in progress
  const ip = C.buildPlan(state(D0, { inProgress: true, testDate: add(D0, 40) }));
  check(ip.tasks[0].kind === "test" && /Resume/.test(ip.tasks[0].label), "a test in progress is today's first task", ip.tasks);
  // test finished today: when is the next one?
  const fin = C.buildPlan(state(sun, { lastTestDate: sun, testDate: add(sun, 60) }));
  const nxt = C.nextFullTestDay(state(sun, { lastTestDate: sun, testDate: add(sun, 60) }));
  info(`test finished today (${sun}): plan note "${fin.note}", nextFullTestDay → ${nxt}`);
  check(nxt === null || C.dayDiff(sun, nxt) >= 5, "after finishing a full test today, the next one isn't announced within a few days", { next: nxt, note: fin.note });
  // stability: same state → same plan
  const a = JSON.stringify(C.buildPlan(state(D0, { testDate: add(D0, 40), due: 3 })));
  const b = JSON.stringify(C.buildPlan(state(D0, { testDate: add(D0, 40), due: 3 })));
  check(a === b, "same inputs → identical plan (stable within a day)");
  // goal size drives set lengths
  for (const [goal, want] of [[{ type: "questions", amount: 10 }, 10], [{ type: "questions", amount: 60 }, 30], [{ type: "minutes", amount: 15 }, 10], [{ type: "minutes", amount: 60 }, 30]]) {
    const p = C.buildPlan(state(add(D0, 1), { goal, testDate: add(D0, 90), lastTestDate: D0 }));
    const qs = p.tasks.filter(t => t.kind === "set").reduce((s, t) => s + t.length, 0);
    info(`goal ${goal.amount} ${goal.type}: sets ${p.tasks.map(t => t.length || t.kind).join("+")} = ${qs}`);
    check(qs === want, `goal ${goal.amount} ${goal.type} → ${want} planned questions`, qs);
  }
  // weakest topic chosen with a matching reason
  const p = C.buildPlan(state(add(D0, 1), { testDate: add(D0, 90), lastTestDate: D0, gap: "math" }));
  const set = p.tasks.find(t => t.kind === "set");
  check(set.section === "math" && set.topics[0] === "geometry" && set.difficulty === "medium" && /40%/.test(set.why), "weakest topic (geometry 8/20) first, at medium difficulty (the floor: never easy), with its accuracy in the reason", set);
}

process.exit(summary() ? 1 : 0);
