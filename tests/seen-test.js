#!/usr/bin/env node
// Seen-question persistence: cap of 3000 per section, reset on exhaustion, Mixed fetches all three.
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, BASE } = L;
const math = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "v4", "math.json"))).questions.map(q => q.id);
(async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  await page.click(".section-card[data-section=mixed]");
  await L.waitScreen(page, "quiz");
  const fetched = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, "")).sort();
  check(JSON.stringify(fetched) === JSON.stringify(["data/v4/math.json", "data/v4/reading.json", "data/v4/writing.json"]), "fresh Mixed fetches all three sections", fetched);
  await page.click("#backBtn");
  // cap: seed 3500 seen math IDs, spread over the bank (since the 2026-10 rebuild the
  // first 3500 IDs cover whole small pools, e.g. every easy functions question, and an
  // exhausted pool rightly starts over, which this check isn't about)
  const seed = math.filter((_, i) => i % 4 === 0).slice(0, 3500);
  await page.evaluate((ids) => localStorage.setItem("sat-prep-seen", JSON.stringify({ math: ids })), seed);
  await page.reload({ waitUntil: "networkidle0" });
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  const r1 = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("sat-prep-seen")).math; return { len: s.length, picked: currentQuestions.map(q => q._id) }; });
  check(r1.len === 3000, "seen list capped at 3000", r1.len);
  // saveSeen() trims to the newest 3000 after each pool a set draws from, so the oldest
  // 500 seeded IDs may be forgotten (on purpose) before the later draws.
  const kept = seed.slice(-3000);
  check(r1.picked.every(id => !kept.includes(id)), "picked questions avoid the newest 3000 seeded seen IDs", r1.picked.filter(id => kept.includes(id)));
  // exhaustion: everything but 5 seen (cap means only 3000 can be stored -> exhaustion can't be reached for math)
  await page.click("#backBtn");
  await page.evaluate((ids) => localStorage.setItem("sat-prep-seen", JSON.stringify({ math: ids })), math.slice(5));
  await page.reload({ waitUntil: "networkidle0" });
  const loaded = await page.evaluate(() => seenIds.math.size);
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  const r2 = await page.evaluate(() => ({ n: currentQuestions.length, saved: JSON.parse(localStorage.getItem("sat-prep-seen")).math.length }));
  info(`seeded ${math.length - 5} seen (loaded ${loaded}); after one set: ${r2.n} questions, saved seen ${r2.saved}`);
  check(r2.n === 10, "set still has 10 questions when section nearly exhausted");
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
