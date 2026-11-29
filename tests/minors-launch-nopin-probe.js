#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-launch 71ff29e): a parent who has signed up
 * but not added a child (so no parent PIN yet) uses "Download my data" and
 * "Delete my account" on the parent page (config.js as committed, ON).
 *   node tests/minors-launch-nopin-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.MPK_NP_PORT || 5679);
const BASE = `http://127.0.0.1:${PORT}/`;
const year = new Date().getFullYear();
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    const el = document.querySelector(`[data-panel="${panel}"] [name="${name}"]`);
    if (!el && panel === "signup") continue;   // one-step sign-up (2026-11-29): no birth year, country or grade
    if (el.type === "checkbox") el.checked = v === "true"; else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}, panel, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
const shown = (page, n, t = 15000) => page.waitForFunction((n) => { const p = document.querySelector(`#authScreen [data-panel="${n}"]`); return p && !p.hidden && !document.getElementById("authScreen").hidden; }, { timeout: t }, n).then(() => true).catch(() => false);
(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null });
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } }; });
  const dialogs = [];
  page.on("dialog", async d => { dialogs.push(d.type() + ": " + d.message()); await d.dismiss().catch(() => {}); });
  try {
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.waitForSelector('[data-guest-act="signup"]', { timeout: 30000 });
    await L.clickVisible(page, '#examPicker [data-guest-act="signup"]');
    await shown(page, "signup");
    await fill(page, "signup", { birthYear: year - 15, country: "IN" });
    await page.click('[data-panel="signup"] button[type=submit]');
    await shown(page, "parent-needed");
    await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    await shown(page, "parent-signup");
    await fill(page, "parent-signup", { email: "nopin@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
    await page.click('[data-panel="parent-signup"] button[type=submit]');
    await shown(page, "check-email");
    const mail = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === "nopin@example.com");
    await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro"), { timeout: 20000 });
    check(!(await page.evaluate(() => SATPREP_ACCOUNT.backend.parentPinSet())), "setup: a new parent, no child, no parent PIN");
    // What the parent page's two buttons call (parent.js: ctx.backend.exportMyData / deleteMyAccount)
    const api = await page.evaluate(async () => {
      const be = SATPREP_ACCOUNT.backend, out = {};
      try { await be.exportMyData(); out.export = "OK"; } catch (e) { out.export = e.code + ": " + e.message; }
      return out;
    });
    info("exportMyData -> " + api.export);
    // Delete through the page: open the form, tick (a real click, so the page enables the button), submit (all in the page, no element handles across re-renders)
    await page.evaluate(() => document.querySelector('[data-ph="delete-open"]').click());
    await page.waitForSelector('[data-ph-form="delete"]');
    await page.evaluate(() => { const f = document.querySelector('[data-ph-form="delete"]'); f.elements.sure.click(); f.querySelector("button[type=submit]").click(); });
    await page.waitForFunction(() => { const f = document.querySelector('[data-ph-form="delete"]'); const e = f && f.querySelector("[data-error]"); return !f || (e && !e.hidden) || /deleted=1/.test(location.href); }, { timeout: 20000 }).catch(() => {});
    await sleep(500);
    const after = await page.evaluate(() => { const f = document.querySelector('[data-ph-form="delete"]'); const e = f && f.querySelector("[data-error]"); return { err: e && !e.hidden ? e.textContent : "", url: location.href }; }).catch(e => ({ err: "eval: " + e.message }));
    const still = await page.evaluate(() => SATPREP_ACCOUNT.backend.storedUserId()).catch(() => null);
    info("Delete my account (page) -> " + JSON.stringify(after) + "; still signed in: " + !!still);
    await L.shot(page, "mpk-launch-nopin-delete-1280");
    check(api.export === "OK", "a parent with no parent PIN can download their data", api.export);
    check(!still && !after.err, "a parent with no parent PIN can delete their account from the parent page", { after, still: !!still });
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
