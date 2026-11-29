#!/usr/bin/env node
/*
 * Developer's companion to the tester's minors-launch-nopin-probe.js (B1,
 * 20261129000002), the mock in Chrome with config.js as committed (ON): a
 * parent with no parent PIN and no child exports their data, changes the
 * password and cancels nothing-to-cancel without the lock; once they set a
 * parent PIN and the page locks the session ("Who's practising?"), the same
 * calls are refused (parent-locked), and the parent PIN unlocks them again.
 *   node tests/parent-nopin-mock-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
const PORT = Number(process.env.NOPIN_MOCK_PORT || 5746);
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
    await fill(page, "parent-signup", { email: "nopin2@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
    await page.click('[data-panel="parent-signup"] button[type=submit]');
    await shown(page, "check-email");
    const mail = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === "nopin2@example.com");
    await page.goto(mail.links[0].url, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro"), { timeout: 20000 });
    check(!(await page.evaluate(() => SATPREP_ACCOUNT.backend.parentPinSet())), "setup: a new parent, no child, no parent PIN");
    const r = await page.evaluate(async () => {
      const be = SATPREP_ACCOUNT.backend, out = {};
      const t = async (k, f) => { try { await f(); out[k] = "OK"; } catch (e) { out[k] = e.code; } };
      await t("export0", () => be.exportMyData());
      await t("pw0", () => be.updatePassword("parent-pass-2", { current: "parent-pass-1" }));
      await t("cancel0", () => be.cancelSubscription("sub_none"));
      await t("setpin", () => be.setParentPin({ pin: "5931" }));
      await t("lock", () => be.lockFamilySession());
      await t("export1", () => be.exportMyData());
      await t("pw1", () => be.updatePassword("parent-pass-3", { current: "parent-pass-2" }));
      await t("cancel1", () => be.cancelSubscription("sub_none"));
      await t("delete1", () => be.deleteMyAccount());
      out.still1 = !!be.storedUserId();
      await t("unlock", () => be.checkParentPin("5931"));
      await t("export2", () => be.exportMyData());
      return out;
    });
    info(JSON.stringify(r));
    check(r.export0 === "OK" && r.pw0 === "OK" && r.cancel0 !== "parent-locked", "no PIN, no child: export, change password and cancel pass the lock", r);
    check(r.setpin === "OK" && r.lock === "OK", "the parent sets a PIN; the page locks the session", r);
    check(["export1", "pw1", "cancel1", "delete1"].every(k => r[k] === "parent-locked") && r.still1, "PIN set, locked: export, change password, cancel and delete are refused (parent-locked); still signed in", r);
    check(r.unlock === "OK" && r.export2 === "OK", "the parent PIN unlocks them again", r);
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close(); server.close();
  process.exit(summary() ? 1 : 0);
})();
