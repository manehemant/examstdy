#!/usr/bin/env node
/*
 * Ads gate G3 (marketing/examstdy/ads/2026-11-17-launch-campaign.md section 1;
 * reports/testing/2026-11-18-live-g1-g3.md): what a cold visitor to an ad
 * landing page (/upsc-pre/, /mpsc-pre/) sees without signing in or opening
 * anything:
 *   - no "Early practice" or chapter count under the title (#ehMeta) and no
 *     coverage note in the guest card (#pfCoverage; pack.json has no
 *     practice.coverageNote): the owner removed them on 2026-11-21;
 *   - "No card needed" beside Sign up free, only while FEATURES.plans and
 *     paywall are off;
 *   - the empty chart says the chart starts with a free account (practice is open);
 *   - the footer: the short line and the exam's own notice, no College Board
 *     notice; the picker, SAT's guest offer and SAT's signed-in screens keep it.
 * Since the landing release (2026-11-29) UPSC's and MPSC's signed-out page is
 * the landing (core/landing.js; tests/landing-v2-test.js): no guest card, no
 * chart, no "No card needed" (the mock-up has none), and the footer's ONE
 * "not affiliated" line: "ExamStdy is an independent practice site, not
 * affiliated with, endorsed by or connected to the <body>.".
 *
 *   node tests/landing-g3-test.js
 *
 * Serves a Render-faithful build of this tree (tests/route-server.js) on
 * G3_PORT (default 5651) unless BASE_URL is set; never port 5500.
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.G3_PORT || 5651);
let BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}/`;
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const CB = /College Board/;
// Coverage wording the student mustn't see (owner, 2026-11-21).
const PLAYED_DOWN = /early practice|practice ready|chapters|so far|being added|covered yet|limited coverage/i;

// The landing page as it stands once the guest card has rendered.
async function landing(page) {
  await page.waitForSelector("#lpFive, #pfGuest", { visible: true, timeout: 30000 });
  await sleep(300);
  return page.evaluate(() => {
    const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    const cov = document.getElementById("pfCoverage"), nc = document.querySelector("#pfGuest .pf-guest-nocard");
    const foot = document.querySelector("#examHome [data-tm-line]"), empty = document.getElementById("chartEmpty");
    return {
      path: location.pathname, meta: document.getElementById("ehMeta").textContent, metaShown: vis(document.getElementById("ehMeta")),
      cov: cov ? cov.textContent : null, covShown: vis(cov), nocard: nc ? nc.textContent : null, nocardShown: vis(nc),
      nocardBesideSignup: !!nc && nc.parentElement === (document.querySelector('#pfGuest [data-guest-act="signup"]') || {}).parentElement,
      empty: empty.textContent, emptyShown: vis(empty), foot: foot ? foot.textContent : "", footShown: vis(foot),
      guestText: (document.getElementById("lpFive") || document.getElementById("pfGuest") || {}).textContent || "", landing: !!document.getElementById("lpFive"),
      pfFeet: [...document.querySelectorAll("[data-pf-screen] [data-tm-line]")].map(e => e.textContent),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
}

async function guestChecks(browser) {
  for (const id of ["upsc-pre", "mpsc-pre"]) {
    const J = readJson(path.join(ROOT, "packs", id, "pack.json"));
    const notice = J.trademark.notice.en;
    check(!(J.practice || {}).coverageNote, `${id}: pack.json has no practice.coverageNote`);
    for (const [w, h] of [[1440, 900], [390, 844], [360, 740]]) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      // The paused UPSC and MPSC landings as offered (tests only; the pause: civil-pause-test.js).
      await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false }); });
      await page.setViewport({ width: w, height: h });
      const errs = [];
      page.on("pageerror", e => errs.push(String(e)));
      page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
      await page.goto(BASE + id + "/", { waitUntil: "load" });
      const g = await landing(page);
      const tag = `${id} ${w}px cold visit`;
      check(g.path === "/" + id + "/" && !PLAYED_DOWN.test(g.meta), `${tag}: no "Early practice" or chapter count under the title`, g.meta);
      check(g.cov === null && !PLAYED_DOWN.test(g.guestText), `${tag}: no coverage note in the guest card`, { cov: g.cov, guest: g.guestText.slice(0, 200) });
      check(g.landing && !g.nocardShown && !g.emptyShown, `${tag}: the landing (no guest card, no chart, no "No card needed")`, g);
      const one = "ExamStdy is an independent practice site, " + notice.replace(/^This product is /, "");
      check(g.footShown && !CB.test(g.foot) && g.foot === one && (g.foot.match(/not affiliated/g) || []).length === 1, `${tag}: the footer is ONE line naming the exam's body, no College Board notice`, g.foot);
      check(g.pfFeet.length > 0 && g.pfFeet.every(t => t === g.foot), `${tag}: the practice and mock screens' footers say the same`, g.pfFeet.length);
      check(g.overflow <= 0 && errs.length === 0, `${tag}: no horizontal overflow, no console errors`, { overflow: g.overflow, errs });
      if (w !== 390) await L.shot(page, `g3-${id}-${w}`);
      await ctx.close();
    }
  }

  // FEATURES.plans on: no "No card needed" (campaign rule G13).
  for (const features of [{ plans: true }, { paywall: true }]) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.evaluateOnNewDocument((f) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { features: f, paused: false }); }, features);
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    const g = await landing(page);
    check(g.nocard === null, `upsc-pre with ${JSON.stringify(features)}: no "No card needed"`, g.nocard);
    await ctx.close();
  }

}

// The picker (it lists PSAT™ and SAT® practice) and SAT's guest offer keep the College Board notice.
async function pickerChecks() {
  const { browser } = await L.launch({ autologin: false, exam: null });
  const page = await browser.newPage();
  await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
  await landing(page);
  // The landing has no "Choose another exam" (the mock-up's header is the logo, Sign in, Sign up).
  await page.evaluate(() => WORKSPACE.showPicker());
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 20000 });
  const pk = await page.evaluate(() => ({ picker: document.querySelector("#examPicker [data-tm-line]").textContent, exam: document.querySelector("#examHome [data-tm-line]").textContent }));
  check(CB.test(pk.picker) && CB.test(pk.exam), "back to the picker: its footer has the College Board notice, and the exam screens' footers are reset to it", pk);
  await page.click('.exam-option[data-exam="sat"]');
  await page.waitForSelector("#pfGuest", { visible: true, timeout: 20000 });
  const sat = await page.evaluate(() => ({ title: document.getElementById("ehTitle").textContent, foot: document.querySelector("#examHome [data-tm-line]").textContent, ws: document.body.dataset.workspace }));
  check(sat.ws === "sat-guest" && /SAT®/.test(sat.title) && CB.test(sat.foot) && /PSAT\/NMSQT® is a registered trademark/.test(sat.foot), "SAT's guest offer (shows SAT® marks): the College Board notice in the footer", sat);
  await browser.close();
}

// Signed in: the exam's own line on UPSC; SAT's dashboard keeps the College Board's.
async function accountChecks() {
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    const page = await browser.newPage();
    await page.goto(BASE + "upsc-pre/", { waitUntil: "load" });
    await page.waitForSelector("#pfPracticeCard", { visible: true, timeout: 30000 });
    const u = await page.evaluate(() => ({ meta: document.getElementById("ehMeta").textContent, foot: document.querySelector("#examHome [data-tm-line]").textContent, cov: (document.getElementById("pfCoverage") || {}).textContent }));
    check(!PLAYED_DOWN.test(u.meta) && u.cov === undefined && !CB.test(u.foot) && /Union Public Service Commission/.test(u.foot),
      "signed in, /upsc-pre/: no chapter count or coverage note; the exam's own footer line", u);
    await page.close();
    const sp = await browser.newPage();
    await sp.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { exam: "sat" }); });
    await sp.goto(BASE, { waitUntil: "load" });
    await sp.waitForFunction(() => { const l = document.getElementById("landing"), o = document.getElementById("onboarding"); return (l && !l.hidden) || (o && !o.hidden); }, { timeout: 30000 });
    if (await sp.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(sp);
    await sp.waitForFunction(() => { const l = document.getElementById("landing"); return l && !l.hidden; }, { timeout: 30000 });
    const s = await sp.evaluate(() => ({ landing: document.querySelector("#landing [data-tm-line]").textContent, B: SATPREP_BRAND.trademarkLine }));
    check(s.landing === s.B && CB.test(s.landing), "signed in, SAT dashboard: the footer is brand.js's line with the College Board notice, unchanged", s.landing);
  } finally { await browser.close(); }
}

(async () => {
  let server = null;
  if (!process.env.BASE_URL) ({ server } = await RS.start({ port: PORT, compat: true }));
  info("serving " + BASE);
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    await guestChecks(browser);
  } finally { await browser.close(); }
  await pickerChecks();
  await accountChecks();
  if (server) server.close();
  process.exitCode = summary() ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
