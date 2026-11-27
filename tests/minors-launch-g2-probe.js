#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 71ff29e): the G2 under-18 line
 * (core/workspace.js exam picker and guest card, core/runner.js guest prompt)
 * with config.js as committed (ON), and what the age step does for an
 * under-13 and a 13-17 in India and elsewhere.
 *   node tests/minors-launch-g2-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.MPK_G2_PORT || 5681);
const BASE = `http://127.0.0.1:${PORT}/`;
const LINE = "Under 18? In India, students aged 13 to 17 can be added by a parent or guardian; elsewhere, keep practising on this device without an account.";
const year = new Date().getFullYear();
const shownPanel = (page) => page.evaluate(() => { const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden); return p ? { panel: p.dataset.panel, text: p.innerText.replace(/\s+/g, " ").slice(0, 400) } : null; });
(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  try {
    for (const w of [1280, 360]) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: w === 360 ? 640 : 800 });
      await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } }; });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      const pick = await page.evaluate(() => document.getElementById("examPicker").innerText);
      check(pick.includes(LINE), `${w}px exam picker shows the G2 line`, pick.slice(0, 300));
      await page.click('.exam-option[data-exam="neet"]');
      await page.waitForSelector("#pfGuest", { timeout: 20000 });
      const card = await page.evaluate(() => document.getElementById("pfGuest").innerText);
      check(card.includes(LINE), `${w}px guest card (NEET) shows the G2 line`, card.slice(0, 300));
      await L.shot(page, `mpk-launch-g2-guestcard-${w}`);
      await page.close();
    }
    const rsrc = require("fs").readFileSync(require("path").join(__dirname, "..", "core", "runner.js"), "utf8");
    check(rsrc.includes(LINE), "core/runner.js guest prompt (under18Line) has the same line when minor accounts are on");
    // The age step: under-13 and 13-17, India and elsewhere
    for (const [age, c] of [[11, "IN"], [12, "IN"], [14, "IN"], [17, "IN"], [11, "GB"], [15, "US"]]) {
      // A fresh browser context per case: the device remembers an under-18 birth year (an older one is then refused).
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } }; });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await L.waitScreen(page, "examPicker");
      await page.click('#examPicker [data-guest-act="signup"]');
      await page.waitForSelector('[data-panel="signup"]:not([hidden])');
      await page.evaluate((y, c) => { const f = document.querySelector('[data-panel="signup"]'); f.elements.birthYear.value = y; f.elements.country.value = c; }, String(year - age - 1), c);
      await page.click('[data-panel="signup"] button[type=submit]');
      await sleep(700);
      const p = await shownPanel(page);
      info(`born ${year - age - 1} (${age} or ${age + 1} this year), ${c}: ${p && p.panel} :: ${p && p.text.slice(0, 220)}`);
      if (age < 12 && c === "IN") {
        check(p && p.panel !== "parent-needed", `under 13 (${age}) in India: not sent to a parent sign-up for a 13-17-only product`, p);
        await L.shot(page, `mpk-launch-under13-IN`);
      }
      if (age >= 13 && c === "IN") check(p && p.panel === "parent-needed", `${age} in India: "ask a parent"`, p && p.panel);
      if (c !== "IN") check(p && p.panel === "adult-only", `${age} in ${c}: practise without an account`, p && p.panel);
      await ctx.close();
    }
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
