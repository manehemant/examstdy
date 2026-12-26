#!/usr/bin/env node
/*
 * Tester's final check: adaptive harder modules with data release 4 (writing has
 * only 381 hard items). Builds back-to-back full tests with the app's own
 * buildModule() (Module 1 standard, Module 2 harder), seen lists carried over
 * as in the app, for each test scale; then the same after heavy hard practice.
 * Checks: every harder module has its difficulty mix (70% hard, 30% medium of
 * all its questions) filled with real hard items, no repeats inside a test,
 * and no repeat across the first few tests.
 *   node tests/p4c-final-harder-test.js        (BASE_URL, default 127.0.0.1:5500)
 */
const L = require("./lib");
const { check, info } = L;
const TESTS = Number(process.env.TESTS || 6);
(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(L.BASE + "x").catch(() => {});
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 9 })); });
  await page.goto(L.BASE, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => typeof buildModule === "function", { timeout: 30000 });
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  for (const [scale, practiceFirst] of [["psat89", 0], ["sat", 0], ["psat89", 12]]) {
    const r = await page.evaluate((scale, TESTS, practiceFirst) => {
      for (const s of SECTIONS) seenIds[s] = new Set();
      // heavy hard practice first: practiceFirst sets of 10 hard writing + 10 hard reading + 10 hard math
      for (let k = 0; k < practiceFirst; k++) for (const s of SECTIONS) {
        const pool = sectionData[s].questions.filter(q => difficultyFor(q) === "hard" && !seenIds[s].has(q._id));
        pool.slice(0, 10).forEach(q => seenIds[s].add(q._id));
      }
      const out = [];
      const everRW = new Set(), everM = new Set();
      for (let t = 0; t < TESTS; t++) {
        const rec = { t };
        for (const sec of ["rw", "math"]) {
          const used = new Set(), passages = new Set();
          const m1 = buildModule({ section: sec, n: 1, tier: "standard" }, scale, used, passages);
          const m2 = buildModule({ section: sec, n: 2, tier: "harder" }, scale, used, passages);
          const all = m1.concat(m2);
          const ever = sec === "rw" ? everRW : everM;
          const d = (qs) => qs.reduce((a, q) => (a[difficultyFor(q)] = (a[difficultyFor(q)] || 0) + 1, a), {});
          const want = apportion(IRT.CONFIG.tierMix.harder, m2.length);
          rec[sec] = {
            n: [m1.length, m2.length], d1: d(m1), d2: d(m2), want2: want,
            dupInTest: all.length - new Set(all.map(q => q._id)).size,
            dupPassageInTest: all.filter(q => q.passage).length - new Set(all.filter(q => q.passage).map(q => q.passage)).size,
            repeatsFromEarlier: all.filter(q => ever.has(q._id)).length,
            repeatsHard: m2.filter(q => ever.has(q._id) && difficultyFor(q) === "hard").length,
            writingHard2: m2.filter(q => q._section === "writing" && difficultyFor(q) === "hard").length,
            writing2: m2.filter(q => q._section === "writing").length,
          };
          all.forEach(q => ever.add(q._id));
        }
        out.push(rec);
      }
      const unseenHardW = sectionData.writing.questions.filter(q => difficultyFor(q) === "hard" && !seenIds.writing.has(q._id)).length;
      return { out, unseenHardW };
    }, scale, TESTS, practiceFirst);
    info(`${scale}${practiceFirst ? " after " + practiceFirst + " rounds of hard practice" : ""}: unseen hard writing left ${r.unseenHardW}`);
    for (const rec of r.out) info(`  test ${rec.t + 1}: RW M2 ${JSON.stringify(rec.rw.d2)} (want ${JSON.stringify(rec.rw.want2)}; writing ${rec.rw.writing2}, ${rec.rw.writingHard2} hard) repeats ${rec.rw.repeatsFromEarlier}/${rec.rw.n[0] + rec.rw.n[1]} | Math M2 ${JSON.stringify(rec.math.d2)} repeats ${rec.math.repeatsFromEarlier}`);
    const tag = `${scale}${practiceFirst ? " +practice" : ""}`;
    check(r.out.every(x => x.rw.d2.hard === x.rw.want2.hard && (x.rw.d2.medium || 0) === x.rw.want2.medium && !x.rw.d2.easy), `${tag}: every RW harder module has its full mix (${r.out[0].rw.want2.hard} hard, ${r.out[0].rw.want2.medium} medium) over ${TESTS} tests`, r.out.map(x => x.rw.d2));
    check(r.out.every(x => x.math.d2.hard === x.math.want2.hard && (x.math.d2.medium || 0) === x.math.want2.medium), `${tag}: every Math harder module has its full mix`, r.out.map(x => x.math.d2));
    check(r.out.every(x => x.rw.dupInTest === 0 && x.math.dupInTest === 0 && x.rw.dupPassageInTest === 0), `${tag}: no repeated question or passage inside a test`);
    const first = practiceFirst ? 3 : 4;
    check(r.out.slice(0, first).every(x => x.rw.repeatsFromEarlier === 0 && x.math.repeatsFromEarlier === 0), `${tag}: no repeats across the first ${first} tests`, r.out.map(x => [x.rw.repeatsFromEarlier, x.math.repeatsFromEarlier]));
  }
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
