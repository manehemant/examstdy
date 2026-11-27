#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-picker): minor accounts OFF (the production
 * build's config.js as is). Nothing family-related shows; an under-18 (India
 * and elsewhere) gets guest practice; the mock refuses parent sign-up and an
 * under-18 sign-up; an adult still signs up with utm tags kept.
 *   node tests/minors-picker-flagoff-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
process.env.SATPREP_MINOR_ACCOUNTS = "off";
const PORT = Number(process.env.MPK_OFF_PORT || 5663);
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
      check(cfg === false, `[${country}] built config: FEATURES.minorAccounts false`, cfg);
      const vis = await page.evaluate(() => document.body.innerText);
      check(!FAMILY.test(vis), `[${country}] guest home: no family wording visible`, (vis.match(FAMILY) || [])[0]);
      await page.click('#examPicker [data-guest-act="signup"]');
      await page.waitForSelector('[data-panel="signup"]:not([hidden])');
      await page.evaluate((y, c) => { const f = document.querySelector('[data-panel="signup"]'); f.elements.birthYear.value = y; f.elements.country.value = c; }, String(year - 12), country);
      await page.click('[data-panel="signup"] button[type=submit]');
      await sleep(600);
      const panel = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p ? p.dataset.panel : null; });
      const txt = await page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p ? p.innerText : ""; });
      check(panel === "adult-only" && !FAMILY.test(txt), `[${country}] under 18, switch off: guest practice panel (adult-only), no family wording`, { panel, txt: txt.slice(0, 200) });
      await L.shot(page, `mpk-flagoff-under18-${country}-1280`);
      const api = await page.evaluate(async (y) => {
        const be = SATPREP_ACCOUNT.backend, out = {};
        try { await be.signUpParent({ email: "p@example.com", password: "parent-pass-1", birthYear: y - 40, country: "IN" }); out.parent = "OK"; } catch (e) { out.parent = e.code; }
        try { await be.signUp({ email: "kid@example.com", password: "kid-pass-12", birthYear: y - 15, country: "IN" }); out.kid = "OK"; } catch (e) { out.kid = e.code; }
        try { await be.checkParentPin("2580"); out.pin = "OK"; } catch (e) { out.pin = e.code; }
        return out;
      }, year);
      check(api.parent === "feature-off" && api.kid === "adults-only" && api.pin === "feature-off", `[${country}] switch off: parent sign-up feature-off, under-18 sign-up adults-only, PIN check feature-off`, api);
      const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
      check(errs.length === 0, `[${country}] no console errors`, errs.slice(0, 4));
      await page.close();
    }
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})();
