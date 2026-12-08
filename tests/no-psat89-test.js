#!/usr/bin/env node
/*
 * PSAT 8/9 is off the site (owner, 2026-11-29: US children's privacy law,
 * with sign-up open worldwide and no age asked). PSAT/NMSQT, PSAT 10 and SAT
 * stay. No served page or pack offers PSAT 8/9:
 *
 *   static   packs/sat/pack.json has no psat89 variant, no grade 8 or 9, and
 *            PSAT/NMSQT & PSAT 10 is the default; the registry and pack
 *            descriptions don't name it; the scoring blueprint has no PSAT 8/9
 *            math; brand.js's College Board notice and tests line don't name it
 *            (the notice stays, with SAT® and PSAT™ 10 and the PSAT/NMSQT®
 *            sentence); no served HTML page (index, privacy, trademarks,
 *            confirm, checkout, the email-link page) has "8/9", a psat89
 *            option or a Grade 8 / Grade 9 choice in its text
 *   browser  on a Render-like build (tests/route-server.js, NOPSAT89_PORT,
 *            default 5673) with the mock: the visitor's home and SAT offer, the
 *            privacy and trademarks pages, and the signed-in SAT app (every
 *            screen's text, every select and grade button) show no PSAT 8/9 or
 *            grade 8/9; a stored PSAT 8/9 profile opens on PSAT/NMSQT &
 *            PSAT 10 with its target moved by position (1000 of 240-1440 ->
 *            1080 of 320-1520); the SAT footer keeps the College Board notice
 *   fit      the test selects (goal screen and Settings) show every test name
 *            in full, "PSAT/NMSQT® & PSAT™ 10" being the longest, at 1280x800,
 *            1440x900, 768x1024 and 360x740 with Settings > Text size at Medium
 *            and at Large, and from 768 wide with a 19px root too (tester
 *            2026-11-30: it was cut off at 1280)
 *   node tests/no-psat89-test.js [static] [browser] [fit]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.NOPSAT89_PORT || 5673);
const BASE = "http://127.0.0.1:" + PORT + "/";
const parts = process.argv.slice(2);
const want = (p) => parts.length === 0 || parts.includes(p);
const BAD = /8\/9|psat89|Grade 8\b|Grade 9\b/;
// Visible text of an HTML file: no comments, scripts or tags.
const textOf = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

function statics() {
  const J = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/sat/pack.json"), "utf8"));
  const ids = J.variants.map(v => v.id);
  check(!ids.includes("psat89") && J.variants.find(v => v.default).id === "psat" && JSON.stringify(ids) === '["psat","sat"]', "pack.json: no psat89 variant; PSAT/NMSQT & PSAT 10 is the default", ids);
  const g = J.onboarding.grade;
  check(JSON.stringify(g.options) === "[10,11,12]" && !("8" in g.test) && !("9" in g.test) && !("8" in g.levelPrior) && !("9" in g.levelPrior) && !Object.values(g.test).includes("psat89"), "pack.json: grades 10-12 only, none placed on PSAT 8/9", g);
  check(!BAD.test(JSON.stringify(J.description) + JSON.stringify(J.names)), "pack.json: the name and description don't name PSAT 8/9", J.description);
  const reg = fs.readFileSync(path.join(ROOT, "packs/registry.js"), "utf8");
  check(!/8\/9|psat89/.test(reg), "packs/registry.js: no PSAT 8/9");
  const packJs = fs.readFileSync(path.join(ROOT, "packs/sat/pack.js"), "utf8").split("// BEGIN pack.json")[1] || "";
  check(!/psat89|"PSAT 8\/9"|8\/9, PSAT/.test(packJs), "packs/sat/pack.js: its pack.json block has no PSAT 8/9");
  global.self = global;
  const SC = require(path.join(ROOT, "packs/sat/scoring.js"));
  const md = SC ? SC.CONFIG.mathDomains : null;
  check(!!md && !("psat89" in md) && !!md.psat && !!md.sat, "scoring: no PSAT 8/9 math blueprint (its scale stays only to draw past results)", md && Object.keys(md));
  require(path.join(ROOT, "supabase/functions/_shared/brand.js"));
  const B = global.SATPREP_BRAND;
  const notice = B.trademarkLine || "";
  check(!/8\/9/.test(notice) && /SAT® and PSAT™ 10 are trademarks registered or owned by the College Board/.test(notice) && /PSAT\/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation/.test(notice) && !/8\/9/.test(B.testsLine || ""),
    "brand.js: the College Board notice stays (SAT® and PSAT™ 10, and the PSAT/NMSQT® sentence) without PSAT™ 8/9; the tests line drops it", { notice, testsLine: B.testsLine });
  const pages = ["index.html", "privacy.html", "trademarks/index.html", "confirm.html", "checkout.html", "auth/confirm/index.html"];
  const hits = [];
  for (const f of pages) {
    const html = fs.readFileSync(path.join(ROOT, f), "utf8");
    const t = textOf(html);
    const m = t.match(new RegExp(".{0,40}(?:" + BAD.source + ").{0,30}", "g"));
    if (m) hits.push(f + ": " + m[0].trim());
    if (/value="psat89"|data-grade="[89]"|<option value="[89]">/.test(html)) hits.push(f + ": a PSAT 8/9 or grade 8/9 choice");
  }
  check(hits.length === 0, "no served page names PSAT 8/9 or offers it, or grade 8 or 9, in its text or choices", hits);
}

async function browser() {
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  try {
    // A visitor: the home page, SAT's offer, privacy and trademarks.
    {
      const { browser } = await L.launch({ autologin: false, exam: null });
      try {
        const page = await browser.newPage();
        // SAT as offered (paused since 2026-12-08; tests/lib.js's paused: false, kept in this hook).
        await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true }, paused: false }; });
        await page.goto(BASE, { waitUntil: "networkidle0" });
        await page.waitForSelector(".exam-option", { timeout: 30000 });
        const home = await page.evaluate(() => document.body.innerText);
        check(!BAD.test(home), "visitor: the home page doesn't offer PSAT 8/9", (home.match(BAD) || [])[0]);
        await page.click('.exam-option[data-exam="sat"]');
        await page.waitForSelector("#pfGuest", { timeout: 20000 });
        const sat = await page.evaluate(() => ({ text: document.getElementById("examHome").innerText, foot: document.querySelector("#examHome [data-tm-line]").textContent }));
        check(!BAD.test(sat.text) && /PSAT\/NMSQT® is a registered trademark/.test(sat.foot) && !/8\/9/.test(sat.foot), "visitor: SAT's offer names no PSAT 8/9; its footer keeps the College Board notice", sat);
        for (const p of ["privacy.html", "trademarks/"]) {
          await page.goto(BASE + p, { waitUntil: "networkidle0" });
          const t = await page.evaluate(() => document.body.innerText);
          check(!/8\/9/.test(t), `visitor: /${p} doesn't name PSAT 8/9`, (t.match(/.{0,40}8\/9.{0,20}/) || [])[0]);
        }
      } finally { await browser.close(); }
    }
    // Signed in, SAT: every screen's text and choices, and a stored PSAT 8/9 profile.
    {
      const { browser } = await L.launch({ autologin: "10", exam: "sat" });
      try {
        const page = await browser.newPage();
        await page.goto(BASE, { waitUntil: "load" });
        await page.waitForFunction(() => { const l = document.getElementById("landing"), o = document.getElementById("onboarding"); return typeof loadProfile === "function" && ((l && !l.hidden) || (o && !o.hidden)); }, { timeout: 40000 });
        const all = await page.evaluate(() => ({
          options: [...document.querySelectorAll("select option")].map(o => o.value + "|" + o.textContent),
          grades: [...document.querySelectorAll("[data-grade]")].map(b => b.dataset.grade),
          text: [...document.querySelectorAll("#appMain section.screen")].map(s => s.textContent).join(" "),
        }));
        const bad = all.options.filter(o => /psat89|8\/9|^[89]\|/.test(o)).concat(all.grades.filter(g => g === "8" || g === "9"));
        check(bad.length === 0, "signed in: no select offers PSAT 8/9 or grade 8/9, and no grade 8/9 button", bad);
        check(!/8\/9/.test(all.text), "signed in: no SAT screen's text names PSAT 8/9", (all.text.match(/.{0,40}8\/9.{0,20}/) || [])[0]);
        const p = await page.evaluate(() => {
          localStorage.setItem("sat-prep-profile", JSON.stringify({ test: "psat89", targetScore: 1000, onboarded: true, grade: 9 }));
          const r = loadProfile();
          const legacy = testInfo("psat89");
          localStorage.setItem("sat-prep-fulltest", JSON.stringify({ v: 1, test: "psat89", mod: 0, modules: [{}, {}, {}, {}] }));
          const ft = loadFullTest();
          // A past PSAT 8/9 result's report: the title reads once (tester 2026-11-30).
          let report = null;
          try {
            showTestReport({ id: "old-1", test: "psat89", date: "2026-11-01", sections: { rw: { correct: 30, total: 54, route: "harder", f: 0.6, lo: 0.52, hi: 0.68 }, math: { correct: 28, total: 44, route: "harder", f: 0.62, lo: 0.54, hi: 0.7 } }, modules: [], questions: [] });
            report = document.getElementById("trTitle").textContent;
          } catch (e) { report = "error: " + e.message; }
          return { test: r.test, target: r.targetScore, grade: r.grade, name: testInfo(r.test).name, legacy: legacy.max, legacyName: legacy.name, ft, ftKept: localStorage.getItem("sat-prep-fulltest"),
            titles: [testTitle(legacy), testTitle(testInfo("psat")), testTitle(testInfo("sat"))], report };
        });
        check(p.test === "psat" && p.target === 1080 && p.name === "PSAT/NMSQT & PSAT 10" && p.grade === null && p.legacy === 720 && p.legacyName === "Earlier practice test (120–720 scale)" && p.ft === null && p.ftKept === null,
          "a stored PSAT 8/9 profile opens on PSAT/NMSQT & PSAT 10, its target moved by position (1000 -> 1080), grade 9 no longer a choice; a past PSAT 8/9 result draws on its own scale under a generic name; a PSAT 8/9 test left in progress is discarded", p);
        check(JSON.stringify(p.titles) === JSON.stringify(["Earlier practice test (120–720 scale)", "PSAT/NMSQT® & PSAT™ 10 practice test", "SAT® practice test"]) && p.report === "Earlier practice test (120–720 scale)",
          "a past PSAT 8/9 result's report title reads 'Earlier practice test (120–720 scale)' once (not '... practice test practice test'); live tests keep '<test> practice test'", { titles: p.titles, report: p.report });
      } finally { await browser.close(); }
    }
  } finally { server.close(); }
}

// Each option of each visible test select, against a copy of the select sized to its content
// (width auto draws the native arrow too); the real one must be at least that wide.
const selectFit = () => [...document.querySelectorAll("select[data-test-select]")].filter(s => s.offsetParent).flatMap(s => [...s.options].map(o => {
  const c = s.cloneNode(false); c.removeAttribute("id"); c.appendChild(o.cloneNode(true));
  c.style.cssText = "width:auto;min-width:0;max-width:none;position:absolute;visibility:hidden"; s.parentElement.appendChild(c);
  const need = c.getBoundingClientRect().width; c.remove();
  return { id: s.id, text: o.textContent, have: Math.round(s.getBoundingClientRect().width), need: Math.round(need) };
}));

async function fit() {
  const PUB = RS.build();
  const { server } = await RS.start({ port: PORT, dir: PUB });
  const { browser } = await L.launch({ autologin: "10", exam: "sat" });
  try {
    const page = await browser.newPage();
    for (const [w, h] of [[1280, 800], [1440, 900], [768, 1024], [360, 740]]) {
      for (const size of w < 768 ? ["m", "l"] : ["m", "l", "19px"]) {
        await page.setViewport({ width: w, height: h });
        await page.goto(BASE, { waitUntil: "load" });
        await page.waitForFunction(() => typeof showScreen === "function" && typeof openSettings === "function", { timeout: 40000 });
        const rows = await page.evaluate(async (size, fitSrc) => {
          const fitNow = new Function("return (" + fitSrc + ")()");
          // Text size as Settings sets it (applySettings: data-font-size), or a 19px root.
          if (/px$/.test(size)) document.documentElement.style.fontSize = size;
          else localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "light", fontSize: size })), applySettings(loadSettings());
          showScreen("onboarding"); await new Promise(r => setTimeout(r, 300));
          const goal = fitNow();
          openSettings(); await new Promise(r => setTimeout(r, 300));
          const set = fitNow();
          return goal.concat(set);
        }, size, selectFit.toString());
        const ids = [...new Set(rows.map(x => x.id))].sort().join(",");
        const cut = rows.filter(x => x.have < x.need);
        check(ids === "onboardTest,settingsTest" && cut.length === 0, `${w}x${h}, ${{ m: "text size Medium", l: "text size Large" }[size] || "root " + size}: the goal screen's and Settings' test selects show every test name in full`, { ids, cut, psat: rows.filter(x => /NMSQT/.test(x.text)) });
      }
    }
  } finally { await browser.close(); server.close(); }
}

(async () => {
  if (want("static")) statics();
  if (want("browser")) await browser();
  if (want("fit")) await fit();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
