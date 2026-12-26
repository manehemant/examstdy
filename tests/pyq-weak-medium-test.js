#!/usr/bin/env node
/*
 * The plan's review task counts only weak spots practice will serve (tester B6,
 * 2cd3938b: an English-medium msse-7 student with Marathi-medium weak spots got
 * "Review 3 due weak spots" that served none and never checked off).
 *
 *   node tests/pyq-weak-medium-test.js
 *
 * Browser (a Render-like build, tests/route-server.js, signed in with the mock
 * backend; port PYQ_WEAK_PORT, default 5736), msse-7, page in English and in
 * Marathi, weak spots seeded due in the app's own format ({ t, s, d, lv }):
 *   - only other-medium weak spots due: no review task;
 *   - 3 other-medium + 2 shared: the task says 2 and its set serves those 2;
 *     a review set that loads empty checks its task off (it can't stick);
 *   - a toughness-1 or disputed-key weak spot alone: no review task;
 *   - switching to Marathi medium brings the 3 back (review of 5), and the
 *     saved weak spots are never deleted;
 *   - no console errors or page errors.
 */
"use strict";
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const PORT = Number(process.env.PYQ_WEAK_PORT || 5736);
const ID = "msse-7";
const CHAPTERS = ["msse-intel.comprehension", "msse-intel.series"];

async function openHome(browser, base, lang, errors) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  page._dialogAction = "accept";
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
  }, lang);
  await page.setViewport({ width: 1366, height: 900 });
  await page.goto(base + ID + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="en"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="en"]');
  await page.waitForFunction((id) => window.RUNNER && RUNNER.pack() && EXAM_PACKS.activeVariant(id) === "en" && document.querySelector("[data-pyq-topic]"), { timeout: 30000 }, ID);
  return { ctx, page };
}

// Weak spots due today, saved as recordBanks saves them; which ones by kind.
const seed = (page, kinds) => page.evaluate(async (chapters, kinds) => {
  const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
  const list = await C.store.ensureChunks(chapters);
  const qs = [].concat(...list.map(d => d.questions)).filter(q => q._pyq && q._levels && q._levels[p.id] && q._levels[p.id] !== "easy");
  const ok = (q) => q._toughness !== 1 && !q._pyq.keyDisputed;
  const pick = {
    other: qs.filter(q => ok(q) && q._pyq.shift === "marathi-medium").slice(0, 3),
    // English medium's own or shared past questions (one of each when there are).
    shared: qs.filter(q => ok(q) && !q._pyq.shift).slice(0, 1).concat(qs.filter(q => ok(q) && q._pyq.shift === "english-medium").slice(0, 1)),
    refused: qs.filter(q => q._pyq.shift !== "marathi-medium" && (q._toughness === 1 || q._pyq.keyDisputed)).slice(0, 2),
  };
  if (pick.shared.length < 2) pick.shared = pick.shared.concat(qs.filter(q => ok(q) && q._pyq.shift !== "marathi-medium" && !pick.shared.includes(q)).slice(0, 2 - pick.shared.length));
  const out = { unshifted: pick.shared.filter(q => !q._pyq.shift).length }, byBank = {};
  for (const k of kinds) {
    out[k] = pick[k].map(q => q._id);
    for (const q of pick[k]) { const key = STORAGE_KEYS.bankKey(q._bank, "mistakes"); const m = byBank[key] || (byBank[key] = JSON.parse(localStorage.getItem(key) || "{}")); m[q._id] = { t: q._section, s: 0, d: "2026-01-01", lv: { ...q._levels } }; }
  }
  for (const [k, m] of Object.entries(byBank)) localStorage.setItem(k, JSON.stringify(m));
  out.keys = Object.keys(byBank);
  return out;
}, CHAPTERS, kinds);

async function reloadHome(page) {
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && document.querySelector("[data-pyq-topic]"), { timeout: 30000 });
  await L.sleep(1200);   // the due weak spots' chapters load, then the plan redraws (noteLevels)
}
const reviewLine = (page) => page.evaluate(() => {
  const li = [...document.querySelectorAll('li [data-pf-task="review"]')].map(b => b.closest("li")).find(x => x && x.getClientRects().length);
  return li ? li.querySelector(".pf-task-label").textContent.trim() : null;
});
// The count in a review line, English or Marathi digits.
const countOf = (s) => { const m = String(s || "").replace(/[०-९]/g, d => "०१२३४५६७८९".indexOf(d)).match(/\d+/); return m ? Number(m[0]) : null; };
const storedIds = (page, keys) => page.evaluate((keys) => [].concat(...keys.map(k => Object.keys(JSON.parse(localStorage.getItem(k) || "{}")))), keys);

async function switchMedium(page, medium) {
  await page.click("[data-medium-change]");
  await page.waitForSelector(`#ehMediumCard [data-medium="${medium}"]`, { visible: true, timeout: 10000 });
  await page.click(`#ehMediumCard [data-medium="${medium}"]`);
  await page.waitForFunction((id, m) => EXAM_PACKS.activeVariant(id) === m && document.querySelector("[data-pyq-topic]"), { timeout: 30000 }, ID, medium);
  await L.sleep(1500);
}

async function scenarios(browser, base, lang, errors) {
  const tag = `${ID} ${lang} page, English medium`;
  // 1. Only other-medium weak spots due.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page, ["other"]);
    await reloadHome(page);
    const line = await reviewLine(page);
    check(s.other.length === 3 && line === null, `${tag}: only Marathi-medium weak spots due (${s.other.length}): no review task`, line);
    await ctx.close();
  }
  // 2. 3 other-medium + 2 shared; then a review set that loads empty.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page, ["other", "shared"]);
    info(`${tag}: seeded Marathi-medium ${s.other.join(", ")}; English medium's ${s.shared.join(", ")}`);
    await reloadHome(page);
    const line = await reviewLine(page);
    check(countOf(line) === 2, `${tag}: 3 Marathi-medium + 2 English medium's (shared or its own) weak spots: the task says 2 ("${line}")`, line);
    if (line) {
      await page.evaluate(() => [...document.querySelectorAll('li [data-pf-task="review"]')].find(b => b.getClientRects().length).click());
      await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions.length && !document.getElementById("pfQuiz").hidden; }, { timeout: 30000 }).catch(() => {});
      const served = await page.evaluate(() => { const r = RUNNER.state(); return r && !document.getElementById("pfQuiz").hidden ? r.questions.map(q => q._id) : []; });
      check(served.length === 2 && served.every(id => s.shared.includes(id)), `${tag}: the review set serves those 2, no Marathi-medium one`, served);
      await page.evaluate(() => WORKSPACE.openExam(RUNNER.pack().id));
      await page.waitForSelector("[data-pyq-topic]", { timeout: 20000 });
      // A review task whose set loads empty (as a plan kept from before could ask): checked off.
      await page.evaluate((ids) => RUNNER.start({ ids, review: true, label: "Review weak spots", task: "review", length: ids.length }), s.other);
      await page.waitForFunction(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden && !/Loading|लोड/.test(n.textContent); }, { timeout: 30000 }).catch(() => {});
      const done = await page.evaluate((id) => { const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.packKey(id, "plan")) || "{}"); return (s.done || []).includes("review"); }, ID);
      check(done, `${tag}: a review set that loads empty checks its task off`);
    }
    const kept = await storedIds(page, s.keys);
    check(s.other.every(id => kept.includes(id)), `${tag}: the Marathi-medium weak spots are still saved`);
    await ctx.close();
  }
  // 3. A toughness-1 or disputed-key weak spot alone.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page, ["refused"]);
    await reloadHome(page);
    const line = await reviewLine(page);
    check(s.refused.length > 0 && line === null, `${tag}: toughness-1 / disputed-key weak spots only (${s.refused.join(", ")}): no review task`, line);
    await ctx.close();
  }
  // 4. Switching to Marathi medium brings the Marathi-medium ones back.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page, ["other", "shared"]);
    await reloadHome(page);
    const before = await reviewLine(page);
    await switchMedium(page, "mr");
    const after = await reviewLine(page);
    // Marathi medium: the 3 Marathi-medium ones and the shared ones (an English-medium one is refused there).
    check(countOf(before) === 2 && countOf(after) === 3 + s.unshifted,`${ID} ${lang} page: switching to Marathi medium brings the Marathi-medium weak spots back ("${before}" -> "${after}")`, { before, after });
    await switchMedium(page, "en");
    const back = await reviewLine(page);
    check(countOf(back) === 2, `${ID} ${lang} page: and back to English medium, 2 again ("${back}")`, back);
    const kept = await storedIds(page, s.keys);
    check(s.other.concat(s.shared).every(id => kept.includes(id)), `${ID} ${lang} page: no saved weak spot deleted by the switches`);
    await ctx.close();
  }
}

(async () => {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    for (const lang of ["en", "mr"]) await scenarios(browser, base, lang, errors);
  } catch (e) {
    check(false, "crashed", String(e.stack || e).slice(0, 600));
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
  info("done");
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
