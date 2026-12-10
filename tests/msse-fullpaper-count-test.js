#!/usr/bin/env node
/*
 * Every full past paper of the scholarship packs (msse-4, msse-7), in both media, serves as many
 * questions as its card says (r25 fix round 1, tester Medium 2 of r25: the Marathi-medium
 * 2026 PSS Class 8 Paper 2 card said 75 and the timed paper gave 50, its English third-language
 * section empty).
 *
 * Real content (a Render-like build of this tree, tests/route-server.js), signed in with the mock
 * backend, page language = medium. For each sitting PYQ.sittings lists, the real start path runs
 * (PYQ.startPaper: every chapter loaded, PYQ.planFor) with MOCK.startPlan caught, so no paper is
 * started or recorded; the plan's question count must equal the card's (sitting n), and every
 * section the paper names must have questions.
 *
 * KNOWN: a shortfall whose cause is in the content, waiting on the content pipeline. Each entry
 * must still fail exactly as written (served / card); once the content is fixed the entry fails
 * and must be removed.
 *
 *   node tests/msse-fullpaper-count-test.js
 *
 * Port: MSSE_COUNT_PORT (default 5994).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const KNOWN = {
  // msse-en items of this paper's tl section (shift marathi-medium) carry syllabus.topic
  // msse-en.fl-* (the English-medium first-language chapters, subject en-fl) instead of
  // msse-en.tl-*; the Marathi variant has en-tl, not en-fl, so PYQ's loadAll leaves them out.
  "msse-7 mr MSCE PSS Class 8 2026 Paper 2": { served: 50, card: 75 },
};

async function medium(browser, base, pack, lang, errors) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const tag0 = `${pack} ${lang}`;
  page.on("pageerror", e => errors.push(tag0 + ": " + e.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(tag0 + ": " + m.text()); });
  try {
    await page.evaluateOnNewDocument((lg) => {
      window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
      try { localStorage.setItem("examstdy.lang", lg); } catch (_) {}
    }, lang);
    await page.setBypassServiceWorker(true);
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(base + pack + "/", { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForFunction(() => window.STORAGE_KEYS, { timeout: 30000 });
    await page.evaluate((p, m) => STORAGE_KEYS.writeVariant(localStorage, p, m), pack, lang);
    await page.reload({ waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && window.PYQ && window.MOCK && document.querySelector("[data-pyq-start]"), { timeout: 30000 });
    const sittings = await page.evaluate(() => PYQ.sittings(RUNNER.pack()).map(s => ({ key: s.key, exam: s.exam, year: s.year, paper: s.paper, n: s.n, sections: (s.sections || []).map(x => x.id) })));
    check(sittings.length > 10, `${tag0}: the past papers are listed (${sittings.length})`);
    // The real start path, stopped where the mock screen would begin.
    await page.evaluate(() => { window.__plans = {}; MOCK.startPlan = (paper, pl) => { window.__plans[paper.key] = pl; }; });
    let total = 0;
    for (const s of sittings) {
      const name = `${pack} ${lang} ${s.exam} ${s.year} ${s.paper}`;
      const got = await page.evaluate(async (key) => {
        PYQ.startPaper(key, true);
        for (let i = 0; i < 200 && !window.__plans[key]; i++) await new Promise(r => setTimeout(r, 50));
        const pl = window.__plans[key];
        return pl ? { n: pl.questions.length, secs: pl.sections.map(x => ({ id: x.id, n: x.qs.length })) } : null;
      }, s.key);
      if (!got) { check(false, `${name}: the paper's plan was built`); continue; }
      total += got.n;
      const empty = s.sections.length > 1 ? got.secs.filter(x => !x.n).map(x => x.id) : [];
      const k = KNOWN[name];
      if (k) {
        check(got.n === k.served && s.n === k.card,
          `${name}: still the known content shortfall (${got.n} served of the card's ${s.n}; KNOWN says ${k.served} of ${k.card}); remove the KNOWN entry once the content is fixed`, got.secs);
        info(`${name}: known content shortfall, ${got.n} served of ${s.n} (empty: ${empty.join(", ") || "none"})`);
        continue;
      }
      check(got.n === s.n && empty.length === 0, `${name}: serves ${got.n} questions, as the card says (${s.n}); every section has questions`, { secs: got.secs, empty });
    }
    info(`${tag0}: ${sittings.length} papers, ${total} questions served`);
  } catch (e) { check(false, `${tag0}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

(async () => {
  const RS = require("./route-server");
  const port = Number(process.env.MSSE_COUNT_PORT || 5994);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    for (const pack of ["msse-4", "msse-7"]) for (const lang of ["mr", "en"]) await medium(browser, base, pack, lang, errors);
  } finally { await browser.close(); }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
