#!/usr/bin/env node
/*
 * "Forgot PIN?" for the parent PIN in Chrome (mock backend, a Render-faithful
 * build with minor accounts on), at 1280 and at 360 px:
 *   - the link shows wherever the parent PIN is asked: the picker's parent tile,
 *     leaving a child's practice, the picker's Sign out, Change parent PIN;
 *   - route (a): the account password again (a wrong one is refused), a new PIN
 *     that isn't a child's; the session opens the parent page; the parent is emailed;
 *   - route (b) from a child's practice: an emailed one-time link; opened, it sets
 *     a new PIN, ends the child's practice and opens the parent page; used once;
 *   - from child mode the console can't change the parent's password or add
 *     report contacts (compliance r2 R1, R3);
 *   - the panels fit (no horizontal scroll), no console errors.
 *   node tests/family-pin-reset-test.js     (PIN_RESET_PORT, default 5671; never 5500)
 */
const L = require("./lib");
const { check, summary, sleep } = L;
const RS = require("./route-server");
process.env.SATPREP_MINOR_ACCOUNTS = process.env.SATPREP_MINOR_ACCOUNTS || "on";
const PORT = Number(process.env.PIN_RESET_PORT || 5671);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();

const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return !document.getElementById("parentMain").hidden ? "parent" : "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const waitPanel = (page, n, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "parent") return auth.hidden && !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro");
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  const f = document.querySelector(`[data-panel="${panel}"]`);
  for (const [k, v] of Object.entries(values)) { const el = f.elements[k]; if (el.type === "checkbox") el.checked = v === "true"; else el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); }
}, panel, values);
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const err = (page, panel) => page.$eval(`[data-panel="${panel}"] [data-error]`, e => (e.hidden ? "" : e.textContent));
async function settle(page) {
  for (let i = 0; i < 20; i++) {
    try { await page.waitForFunction(() => document.readyState === "complete" && !!window.SATPREP_ACCOUNT, { timeout: 3000 }); await sleep(400); return; } catch (_) { await sleep(300); }
  }
}
const nav = (page, fn) => Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), fn()]).then(() => settle(page));
// The mock's outbox, oldest first (it answers newest first).
const outbox = (page) => page.evaluate(async () => (await SATPREP_ACCOUNT.backend.outbox()).slice().reverse());
const fits = async (page, tag, what) => { const r = await L.overflowReport(page); check(r.scrollWidth <= r.vw + 1 && r.offenders.length === 0, `${tag} ${what} fits (no horizontal scroll)`, r.offenders.slice(0, 5)); };

async function run(w, h) {
  const tag = `${w}px:`;
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: w, height: h } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((hk) => { window.SATPREP_TEST_HOOK = hk; }, HOOK);
  const email = `pinreset-${w}@example.com`;
  try {
    // A parent in India and one child.
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(page, "examPicker");
    await page.click('#examPicker [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    await fill(page, "signup", { birthYear: String(year - 14), country: "IN" });
    await submit(page, "signup");
    await waitPanel(page, "parent-needed");
    await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    await waitPanel(page, "parent-signup");
    await fill(page, "parent-signup", { email, password: "parent-pass-1", birthYear: String(year - 40), country: "IN", agree: "true" });
    await submit(page, "parent-signup");
    await waitPanel(page, "check-email");
    const conf = (await outbox(page)).find(m => m.to === email && /Confirm/.test(m.subject));
    await nav(page, () => page.goto(conf.links[0].url, { waitUntil: "networkidle0" }));
    check(await waitPanel(page, "parent", 20000), `${tag} parent page`);
    await page.evaluate(() => {
      const f = document.getElementById("phAdd");
      f.elements.ppin.value = "3691"; f.elements.ppin2.value = "3691"; f.elements.name.value = "Asha";
      for (const c of f.querySelectorAll("input[name=exam]")) c.checked = c.value === "neet";
      f.elements.pin.value = "2580"; f.elements.pin2.value = "2580"; f.elements.age1317.checked = true; f.elements.agree.checked = true;
    });
    await page.click("#phAdd button[type=submit]");
    await page.waitForSelector(".parent-added", { timeout: 15000 });
    const asha = (await page.evaluate(() => SATPREP_ACCOUNT.backend.listChildren()))[0];
    // Change parent PIN has the link too.
    await page.click('[data-ph="added-ok"]');
    await page.click('[data-ph="ppin-open"]');
    check(await L.visible(page, '[data-ph="ppin-forgot"]'), `${tag} Change parent PIN offers "Forgot PIN?"`);

    // ── Route (a) from the picker's parent tile ──
    await nav(page, () => page.click("#parentPicker"));
    await waitPanel(page, "picker", 20000);
    await page.click('[data-panel="picker"] [data-pick]:not([data-pick="parent"])');
    check(!(await L.visible(page, '[data-picker-forgot] [data-act="pin-forgot"]')), `${tag} a child's tile has no "Forgot PIN?" (it's for the parent PIN)`);
    await page.click('[data-panel="picker"] [data-pick="parent"]');
    check(await L.visible(page, '[data-picker-forgot] [data-act="pin-forgot"]'), `${tag} the parent tile offers "Forgot PIN?"`);
    await page.click('[data-picker-forgot] [data-act="pin-forgot"]');
    check(await waitPanel(page, "pin-reset"), `${tag} "Forgot PIN?" opens "Set a new parent PIN"`);
    await fits(page, tag, "the PIN reset panel");
    await L.shot(page, `pin-reset-${w}`);
    await fill(page, "pin-reset", { password: "not-it-1", pin: "1357", pin2: "1357" });
    await submit(page, "pin-reset");
    await sleep(500);
    check(/password isn't right/.test(await err(page, "pin-reset")), `${tag} route (a): a wrong password is refused`);
    await fill(page, "pin-reset", { password: "parent-pass-1", pin: "2580", pin2: "2580" });
    await submit(page, "pin-reset");
    await sleep(500);
    check(/children's PINs/.test(await err(page, "pin-reset")), `${tag} the new parent PIN can't be a child's PIN`);
    const m0 = (await outbox(page)).length;
    await fill(page, "pin-reset", { password: "parent-pass-1", pin: "1357", pin2: "1357" });
    await nav(page, () => submit(page, "pin-reset"));
    check(await waitPanel(page, "parent", 20000), `${tag} route (a): the right password and a new PIN open the parent page`);
    const ok = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.checkParentPin("1357"); return "ok"; } catch (e) { return e.code; } });
    check(ok === "ok" && (await outbox(page)).slice(m0).some(m => m.to === email && /parent PIN was changed/.test(m.subject)), `${tag} route (a): the new PIN works, and the parent is emailed`, ok);

    // ── Child mode: the console can't change the password or add contacts ──
    await nav(page, () => page.click("#parentPicker"));
    await waitPanel(page, "picker", 20000);
    await page.click(`[data-panel="picker"] [data-pick="${asha.id}"]`);
    await page.$eval('[data-picker-pin] [name=pin]', el => { el.value = "2580"; });
    await nav(page, () => page.click('[data-picker-pin] button[type=submit]'));
    check(await waitPanel(page, "app", 20000), `${tag} Asha's practice`);
    const esc = await page.evaluate(async () => {
      const be = SATPREP_ACCOUNT.backend, out = {};
      for (const [k, f] of [["updatePassword", () => be.updatePassword("child-chose-1", { current: "guess" })], ["setParentContacts", () => be.setParentContacts(["friend@example.com"])],
        ["pinResetWithPassword", () => be.parentPinResetWithPassword({ password: "guess", pin: "4826" })]]) {
        try { await f(); out[k] = "OK"; } catch (e) { out[k] = e.code; }
      }
      return out;
    });
    check(esc.updatePassword === "parent-locked" && esc.setParentContacts === "invalid" && esc.pinResetWithPassword === "invalid-credentials",
      `${tag} child mode: the console can't change the parent's password, add a report contact, or reset the PIN without the password`, esc);

    // ── Route (b) from leaving the child's practice ──
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForSelector("#acctSignOut");
    await page.click("#acctSignOut");
    await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
    check(await L.visible(page, "#pinDialogForgot"), `${tag} leaving the child's practice offers "Forgot PIN?"`);
    await page.click("#pinDialogForgot");
    check(await waitPanel(page, "pin-reset"), `${tag} it opens "Set a new parent PIN" over the child's practice`);
    const m1 = (await outbox(page)).length;
    await page.click('[data-panel="pin-reset"] [data-act="pin-reset-email"]');
    await page.waitForFunction(() => { const p = document.querySelector('[data-panel="pin-reset"]'); return !p.querySelector("[data-saved]").hidden || !p.querySelector("[data-error]").hidden; }, { timeout: 8000 }).catch(() => {});
    const saved = await page.$eval('[data-panel="pin-reset"] [data-saved]', e => (e.hidden ? "" : e.textContent)) || ("error: " + await err(page, "pin-reset"));
    const link = (await outbox(page)).slice(m1).find(m => m.to === email && /new parent PIN/.test(m.subject));
    check(/We sent a link to pi•••@example.com/.test(saved) && !!link, `${tag} route (b): "Email me a link instead" sends a one-time link (masked address shown)`, saved);
    check((await page.evaluate(() => SATPREP_ACCOUNT.user().childMode)) === true, `${tag} route (b): the child's practice stays on until the link is used`);
    const url = link.links[0].url;
    await nav(page, () => page.goto(url, { waitUntil: "networkidle0" }));
    check(await waitPanel(page, "pin-reset-link"), `${tag} the emailed link opens "Set a new parent PIN"`);
    check(!/pinreset/.test(await page.evaluate(() => location.href)), `${tag} the link's token leaves the address bar at once`);
    await fits(page, tag, "the link's panel");
    await L.shot(page, `pin-reset-link-${w}`);
    await fill(page, "pin-reset-link", { pin: "9753", pin2: "9753" });
    await nav(page, () => submit(page, "pin-reset-link"));
    check(await waitPanel(page, "parent", 20000), `${tag} route (b): the new PIN ends the child's practice and opens the parent page`);
    const st = await page.evaluate(async () => SATPREP_ACCOUNT.backend.familySessionState());
    check(st.unlocked === true && st.child === null, `${tag} route (b): the server has the session unlocked, no child's practice`, st);
    await nav(page, () => page.goto(url, { waitUntil: "networkidle0" }));
    await waitPanel(page, "pin-reset-link");
    await fill(page, "pin-reset-link", { pin: "8642", pin2: "8642" });
    await submit(page, "pin-reset-link");
    await sleep(500);
    check(/expired or was already used/.test(await err(page, "pin-reset-link")), `${tag} route (b): the link works once`);

    // ── The picker's Sign out ──
    await nav(page, () => page.goto(BASE, { waitUntil: "networkidle0" }));
    if ((await panelOf(page)) === "parent") await nav(page, () => page.click("#parentPicker"));
    await waitPanel(page, "picker", 20000);
    await page.click('[data-panel="picker"] [data-act="signout"]');
    await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
    check(await page.evaluate(() => document.getElementById("pinDialog").open && /Signing out/.test(document.getElementById("pinDialogText").textContent)) && await L.visible(page, "#pinDialogForgot"),
      `${tag} the picker's Sign out asks for the parent PIN, with "Forgot PIN?"`);
    await page.click("#pinDialogCancel");
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
    check(errs.length === 0, `${tag} no console errors`, errs.slice(0, 5));
  } catch (e) { check(false, `${tag} ran to the end`, e.stack); }
  await browser.close();
}

(async () => {
  const { server } = await RS.start({ port: PORT });
  try { await run(1280, 800); await run(360, 740); } finally { server.close(); }
  process.exit(summary() ? 1 : 0);
})();
