// @ts-check
/*
 * Daily progress report: the numbers for one student and one local day.
 *
 * Plain JavaScript (an ES module with JSDoc types) so the same code runs in the
 * Deno Edge Function (daily-report), in the browser's mock backend (backend.js)
 * and in the Node tests. Pure: no I/O, no clock unless one is passed in.
 *
 * Input is the digest the app saves next to the student's progress (progress
 * row "_digest", written by sync.js from data already on the device):
 *   { v: 1, test: { key, name, min, max }, tz, updated,
 *     days: { "YYYY-MM-DD": { q, c, rw: [n, c], math: [n, c], secs, sets,
 *                             est: { rw: scaled | null, math: scaled | null } } },
 *     streak: { current, best, asOf } }
 * Days are the student's local calendar days. The report covers the day
 * before the one on which it is sent ("yesterday" where the student lives).
 */

/** @typedef {{ answered: number, correct: number, accuracy: number | null }} SectionLine */

/**
 * "YYYY-MM-DD" plus n calendar days.
 * @param {string} day
 * @param {number} n
 */
export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/**
 * The local calendar day and hour at `date` in an IANA time zone (UTC when the
 * zone is missing or unknown).
 * @param {Date} date
 * @param {string | null | undefined} timeZone
 * @returns {{ day: string, hour: number, timeZone: string }}
 */
export function localParts(date, timeZone) {
  let zone = typeof timeZone === "string" && timeZone ? timeZone : "UTC";
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  } catch (_) {
    zone = "UTC";
    fmt = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  }
  /** @type {Record<string, string>} */
  const p = {};
  for (const part of fmt.formatToParts(date)) p[part.type] = part.value;
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, timeZone: zone };
}

const num = (/** @type {unknown} */ v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
const pct = (/** @type {number} */ n, /** @type {number} */ c) => (n > 0 ? Math.round((100 * Math.min(c, n)) / n) : null);
const round10 = (/** @type {number} */ v) => Math.round(v / 10) * 10;

/**
 * @param {any} digest  the "_digest" progress value (may be null or malformed)
 * @param {string} day  the local day to report on
 */
export function buildSummary(digest, day) {
  const days = digest && typeof digest.days === "object" && digest.days ? digest.days : {};
  const rec = days[day] && typeof days[day] === "object" ? days[day] : null;
  /** @param {"rw" | "math"} k @returns {SectionLine} */
  const section = (k) => {
    const v = rec && Array.isArray(rec[k]) ? rec[k] : [0, 0];
    const answered = num(v[0]), correct = Math.min(num(v[1]), num(v[0]));
    return { answered, correct, accuracy: pct(answered, correct) };
  };
  const answered = rec ? num(rec.q) : 0;
  const correct = rec ? Math.min(num(rec.c), answered) : 0;
  const minutes = rec ? Math.round(num(rec.secs) / 60) : 0;
  /** @param {string} d @param {"rw" | "math"} k */
  const est = (d, k) => {
    const e = days[d] && days[d].est;
    return e && typeof e[k] === "number" && Number.isFinite(e[k]) ? e[k] : null;
  };

  // Latest estimate up to the reported day (so a day off still shows where they are),
  // and the change against the average of the 7 days before the reported day.
  const estimate = { rw: /** @type {number|null} */ (null), math: /** @type {number|null} */ (null), total: /** @type {number|null} */ (null), asOf: /** @type {string|null} */ (null), trend: { rw: /** @type {number|null} */ (null), math: /** @type {number|null} */ (null), total: /** @type {number|null} */ (null) } };
  for (let i = 0; i < 30; i++) {
    const d = addDays(day, -i);
    if (est(d, "rw") !== null || est(d, "math") !== null) {
      estimate.rw = est(d, "rw");
      estimate.math = est(d, "math");
      estimate.asOf = d;
      break;
    }
  }
  if (estimate.rw !== null && estimate.math !== null) estimate.total = estimate.rw + estimate.math;
  for (const k of /** @type {const} */ (["rw", "math"])) {
    const today = est(day, k);
    const prior = [];
    for (let i = 1; i <= 7; i++) { const v = est(addDays(day, -i), k); if (v !== null) prior.push(v); }
    if (today !== null && prior.length) estimate.trend[k] = round10(today - prior.reduce((a, b) => a + b, 0) / prior.length);
  }
  if (estimate.trend.rw !== null && estimate.trend.math !== null) estimate.trend.total = estimate.trend.rw + estimate.trend.math;

  let activeDays = 0;
  for (let i = 0; i < 7; i++) {
    const r = days[addDays(day, -i)];
    if (r && (num(r.q) > 0 || num(r.secs) >= 60)) activeDays++;
  }
  let test = digest && digest.test && typeof digest.test.name === "string" ? digest.test : { key: "psat", name: "PSAT/NMSQT & PSAT 10", min: 160, max: 760 };
  // A digest synced before PSAT 8/9 left the site (2026-11-29) keeps its 120-720 numbers under a
  // generic name: the College Board notice no longer names that mark (compliance N1). The report's
  // rows drop the test name for it ("Reading and Writing", "Estimated score (120–720 scale)").
  if (test.key === "psat89") test = Object.assign({}, test, { name: "practice (120–720 scale)", legacyScale: "120–720" });
  const s = digest && digest.streak && typeof digest.streak === "object" ? digest.streak : null;
  return {
    day,
    answered,
    correct,
    accuracy: pct(answered, correct),
    sections: { rw: section("rw"), math: section("math") },
    minutes,
    sets: rec ? num(rec.sets) : 0,
    estimate,
    test,
    streak: s ? { current: num(s.current), best: num(s.best), asOf: typeof s.asOf === "string" ? s.asOf : null } : null,
    active: answered > 0 || minutes > 0,
    activeDays,
    // Reports stop after a week without practice and start again when it resumes.
    shouldSend: activeDays > 0,
  };
}

/**
 * The weekly report of a child profile (platform P4: a parent may choose
 * weekly instead of daily): the 7 local days ending on `day`, from the same
 * digest. Same estimate and streak as buildSummary() on the last day.
 * @param {any} digest
 * @param {string} day  the last day of the week reported on
 */
export function buildWeekSummary(digest, day) {
  const last = buildSummary(digest, day);
  const days = digest && typeof digest.days === "object" && digest.days ? digest.days : {};
  let answered = 0, correct = 0, secs = 0, sets = 0;
  /** @type {{ day: string, answered: number, minutes: number }[]} */
  const perDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(day, -i);
    const r = days[d] && typeof days[d] === "object" ? days[d] : null;
    const q = r ? num(r.q) : 0, c = r ? Math.min(num(r.c), q) : 0, s = r ? num(r.secs) : 0;
    answered += q; correct += c; secs += s; sets += r ? num(r.sets) : 0;
    perDay.push({ day: d, answered: q, minutes: Math.round(s / 60) });
  }
  return {
    from: addDays(day, -6), day, answered, correct, accuracy: pct(answered, correct), minutes: Math.round(secs / 60), sets,
    perDay, activeDays: last.activeDays, estimate: last.estimate, test: last.test, streak: last.streak,
    active: answered > 0 || secs >= 60, shouldSend: last.activeDays > 0,
  };
}
