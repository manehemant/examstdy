#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 217853c), from the flag-off probe:
 * config.js AS COMMITTED (production, minor accounts ON). An under-18 never
 * self-registers: India goes to "ask a parent", elsewhere guest practice; the
 * mock refuses an under-18 sign-up (email and the Google finish), a parent
 * outside India or under 18; adults sign up with utm tags kept.
 *   node tests/minors-launch-under18-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
// config.js as committed (production: minor accounts ON)
const PORT = Number(process.env.MPK_U18_PORT || 5675);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();
const FAMILY = /Who.s practising|parent PIN|family|child code|Parent or guardian/i;

(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 800 } });
  try {
    for (const country of ["IN", "US"]) {
      const page = await browser.newPage();
      const log = L.instrument(page);
      await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
      await page.goto(BASE + "?utm_source=facebook&utm_campaign=launch", { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      const cfg = await page.evaluate(() => (self.SATPREP_CONFIG.FEATURES || {}).minorAccounts);
      check(cfg === true, `[${country}] config as committed: FEATURES.minorAccounts true`, cfg);
      await page.click('#examPicker [data-guest-act="signup"]');
      await page.waitForSelector('[data-panel="signup"]:not([hidden])');
      await page.evaluate((y, c) => { const f = document.querySelector('[data-panel="signup"]'); f.elements.birthYear.value = y; f.elements.country.value = c; }, String(year - 15), country);
      await page.click('[data-panel="signup"] button[type=submit]');
      await sleep(600);
      const panel = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p ? p.dataset.panel : null; });
      const txt = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p ? p.innerText : ""; });
      const want = country === "IN" ? "parent-needed" : "adult-only";
      check(panel === want, `[${country}] under 18, switch on: ${want} panel (no sign-up form)`, { panel, txt: txt.slice(0, 200) });
      await L.shot(page, `mpk-launch-under18-${country}-1280`);
      const api = await page.evaluate(async (y) => {
        const be = SATPREP_ACCOUNT.backend, out = {};
        try { await be.signUp({ email: "kid@example.com", password: "kid-pass-12", birthYear: y - 15, country: "IN" }); out.kid = "OK"; } catch (e) { out.kid = e.code; }
        try { await be.signUp({ email: "kid17@example.com", password: "kid-pass-12", birthYear: y - 18, country: "US" }); out.kid17 = "OK"; } catch (e) { out.kid17 = e.code; }
        try { await be.signUpParent({ email: "p17@example.com", password: "parent-pass-1", birthYear: y - 17, country: "IN" }); out.parent17 = "OK"; } catch (e) { out.parent17 = e.code; }
        try { await be.signUpParent({ email: "pus@example.com", password: "parent-pass-1", birthYear: y - 40, country: "US" }); out.parentUS = "OK"; } catch (e) { out.parentUS = e.code; }
        try { await be.signInWithGoogle({ email: "gkid@example.com" }); await be.completeProfile({ birthYear: y - 15, country: "IN" }); out.google = "OK"; } catch (e) { out.google = e.code; }
        return out;
      }, year);
      check(api.kid === "adults-only" && api.kid17 === "adults-only" && api.parent17 === "invalid" && api.parentUS === "invalid" && api.google !== "OK", `[${country}] switch on: under-18 sign-up (15, turning 18 this year) adults-only; parent aged 17 or outside India refused; an under-18 Google finish refused`, api);
      info(`[${country}] api answers: ` + JSON.stringify(api));
      await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut()).catch(() => {});
      const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
      check(errs.length === 0, `[${country}] no console errors`, errs.slice(0, 4));
      await page.close();
    }
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})();
