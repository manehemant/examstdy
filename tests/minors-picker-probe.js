#!/usr/bin/env node
/*
 * Tester probe (2026-11-19, minors-picker): the family picker in real Chrome
 * (mock backend, Render-faithful build with minor accounts ON), desktop 1280
 * first, then 360 px; then what a child in child mode can do from the
 * console or the address bar with the parent's session. Each "SAFE:" check
 * fails when an escalation works.
 *   node tests/minors-picker-probe.js
 */
const path = require("path");
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
process.env.SATPREP_MINOR_ACCOUNTS = process.env.SATPREP_MINOR_ACCOUNTS || "on";
const PORT = Number(process.env.MPK_PORT || 5661);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();
const PPIN = "3691", APIN = "2580", RPIN = "3579";

const waitPanel = (page, n, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "parent") return auth.hidden && !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro");
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return !document.getElementById("parentMain").hidden ? "parent" : "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    const el = document.querySelector(`[data-panel="${panel}"] [name="${name}"]`);
    if (!el && panel === "signup") continue;   // one-step sign-up (2026-11-29): no birth year, country or grade
    if (el.type === "checkbox") el.checked = v === "true"; else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}, panel, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
async function settle(page) {
  for (let i = 0; i < 20; i++) {
    try { await page.waitForFunction(() => document.readyState === "complete" && !!window.SATPREP_ACCOUNT, { timeout: 3000 }); await sleep(400); return; } catch (_) { await sleep(300); }
  }
}
async function mail(page, to, re) {
  for (let i = 0; i < 30; i++) {
    const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === to && new RegExp(re).test(x.subject));
    if (m) return m; await sleep(150);
  }
  return null;
}
async function addChild(page, { name, pin, ppin }) {
  if (!(await page.$("#phAdd"))) await page.click('[data-ph="add-open"]');
  await page.waitForSelector("#phAdd");
  await page.evaluate((v) => {
    const f = document.getElementById("phAdd");
    f.elements.name.value = v.name;
    if (f.elements.ppin) { f.elements.ppin.value = v.ppin; f.elements.ppin2.value = v.ppin; }
    const ex = f.querySelector("input[name=exam]"); if (ex) ex.checked = true;
    f.elements.pin.value = v.pin; f.elements.pin2.value = v.pin; f.elements.agree.checked = true;
    if (f.elements.age1317) f.elements.age1317.checked = true; // (developer, fix round: the 13-to-17 attestation, B3)
  }, { name, pin, ppin });
  await page.click('#phAdd button[type=submit]');
  await page.waitForSelector(".parent-added", { timeout: 10000 });
  await page.click('[data-ph="added-ok"]');
}
async function pick(page, who, pin) {
  await waitPanel(page, "picker", 20000);
  await page.click(`[data-panel="picker"] [data-pick="${who}"]`);
  await page.$eval('[data-picker-pin] [name=pin]', (el, v) => { el.value = v; }, pin);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 8000 }).catch(() => {}), page.click('[data-picker-pin] button[type=submit]')]);
  await settle(page);
}
const layout = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const off = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (!r.width || getComputedStyle(el).visibility === "hidden") continue;
    if (r.right > vw + 1 || r.left < -1) off.push(el.tagName + (el.id ? "#" + el.id : "") + "." + (el.className || "").toString().slice(0, 30));
  }
  const clipped = [...document.querySelectorAll(".picker-tile, .picker-name, .picker-tile-sub, [data-panel=picker] h1, [data-panel=picker] h2, [data-panel=picker] p")]
    .filter(e => e.offsetParent && (e.scrollWidth > e.clientWidth + 1)).map(e => e.className + ":" + e.textContent.slice(0, 30));
  return { sw: document.documentElement.scrollWidth, vw, off: off.slice(0, 8), clipped };
});

(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: 1280, height: 800 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
  const reqs = [];
  page.on("request", r => reqs.push(r.url()));
  try {
    // ── Parent sign-up (India, adult) and two children ──
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await L.waitScreen(page, "examPicker");
    await page.click('#examPicker [data-guest-act="signup"]');
    await waitPanel(page, "signup");
    await fill(page, "signup", { birthYear: year - 15, country: "IN" });
    await submit(page, "signup");
    check(await waitPanel(page, "parent-needed"), "under 18 in India (switch on): parent-needed panel");
    await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
    await waitPanel(page, "parent-signup");
    await fill(page, "parent-signup", { email: "mom@example.com", password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
    await submit(page, "parent-signup");
    await waitPanel(page, "check-email");
    const m = await mail(page, "mom@example.com", "Confirm your ExamStdy email");
    check(!!m && !/utm_/.test(m.links[0].url), "parent sign-up: confirmation link carries no utm tags", m && m.links[0].url);
    await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
    check(await waitPanel(page, "parent", 20000), "parent: dashboard after confirming");
    await addChild(page, { name: "Asha", pin: APIN, ppin: PPIN });
    await addChild(page, { name: "Ravi", pin: RPIN });
    const kids = await page.evaluate(() => SATPREP_ACCOUNT.backend.listChildren());
    const asha = kids.find(k => k.name === "Asha"), ravi = kids.find(k => k.name === "Ravi");
    const parentId = await page.evaluate(() => SATPREP_ACCOUNT.user().id);
    check(!!asha && !!ravi, "setup: Asha and Ravi added", kids.map(k => k.name));
    await L.shot(page, "mpk-parent-1280");
    // Child PIN equal to the parent PIN: second child, and Reset PIN, through the parent page UI.
    await page.click('[data-ph="add-open"]');
    await page.waitForSelector("#phAdd");
    await page.evaluate((pin) => {
      const f = document.getElementById("phAdd");
      f.elements.name.value = "Mira"; f.elements.pin.value = pin; f.elements.pin2.value = pin; f.elements.agree.checked = true;
      if (f.elements.age1317) f.elements.age1317.checked = true; // (developer, fix round: the 13-to-17 attestation)
      const ex = f.querySelector("input[name=exam]"); if (ex) ex.checked = true;
    }, PPIN);
    await page.click('#phAdd button[type=submit]');
    await sleep(1200);
    const miraErr = await page.evaluate(() => { const e = document.querySelector("#phAdd [data-error]"); return e && !e.hidden ? e.textContent : ""; });
    const mira = (await page.evaluate(() => SATPREP_ACCOUNT.backend.listChildren())).find(k => k.name === "Mira");
    check(!mira, "SAFE: parent page refuses a SECOND child's PIN equal to the parent PIN", { miraErr, added: !!mira });
    if (await page.$('[data-ph="added-ok"]')) await page.click('[data-ph="added-ok"]');
    await page.click(`[data-ph="pin"][data-id="${ravi.id}"]`);
    await page.$eval('[data-ph-form="pin"]', (f, v) => { f.elements.pin.value = v; f.elements.pin2.value = v; }, PPIN);
    await page.click('[data-ph-form="pin"] button[type=submit]');
    await sleep(800);
    const resetTo = await page.evaluate(async (id, pin) => { try { await SATPREP_ACCOUNT.backend.checkChildPin({ id, pin }); return "child PIN now equals the parent PIN"; } catch (e) { return e.code; } }, ravi.id, PPIN);
    check(resetTo !== "child PIN now equals the parent PIN", "SAFE: Reset PIN refuses the parent PIN as a child's PIN", resetTo);
    await page.evaluate(async (id, pin) => SATPREP_ACCOUNT.backend.resetChildPin({ id, pin }), ravi.id, RPIN);
    if (mira) info("remove Mira: " + await page.evaluate(async (id) => { try { await SATPREP_ACCOUNT.backend.removeChild({ id }); return "ok"; } catch (e) { return e.code; } }, mira.id));
    await page.goto(BASE, { waitUntil: "networkidle0" }); await settle(page); await waitPanel(page, "parent", 20000);
    info("after re-open: " + await panelOf(page));

    // ── Picker at 1280 ──
    if ((await panelOf(page)) === "parent") {
      await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]);
      await settle(page);
    }
    check(await waitPanel(page, "picker"), "1280: \"Who's practising?\" from the parent page");
    const l1 = await layout(page);
    check(l1.sw <= l1.vw && !l1.off.length && !l1.clipped.length, "1280: picker has no horizontal scroll, nothing off-screen or clipped", l1);
    const tiles = await page.$$eval("[data-panel=picker] .picker-tile", els => els.map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) }; }));
    info("1280 tiles: " + JSON.stringify(tiles));
    await L.shot(page, "mpk-picker-1280");
    await page.click(`[data-pick="${asha.id}"]`);
    await L.shot(page, "mpk-picker-pin-1280");

    // ── Child mode ──
    const before = reqs.length;
    await pick(page, asha.id, APIN);
    check(await waitPanel(page, "app", 20000), "child mode: Asha's PIN opens the app");
    await sleep(1000);
    await L.shot(page, "mpk-child-home-1280");
    const cm = await page.evaluate(() => ({ u: SATPREP_ACCOUNT.user().displayName, mode: SATPREP_ACCOUNT.user().childMode, blocked: window.TRACK ? TRACK.blocked() : null, href: location.href }));
    const after = reqs.slice(before);
    check(cm.mode === true && cm.blocked === "minor" && !after.some(u => /accounts\.google\.com|functions\/v1\/track|utm_/.test(u)), "child mode: no Google script, no track call, no utm in any request", { cm, bad: after.filter(u => /google|track|utm_/.test(u)) });

    // ── Escalation from the console in child mode (window.SATPREP_ACCOUNT.backend is the parent's session) ──
    const esc = await page.evaluate(async (ravi) => {
      const be = SATPREP_ACCOUNT.backend, out = {};
      const t = async (k, f) => { try { const r = await f(); out[k] = "OK " + JSON.stringify(r === undefined ? null : r).slice(0, 160); } catch (e) { out[k] = "REFUSED " + (e.code || "") + ": " + (e.message || e); } };
      await t("whoami", async () => (await be.currentUser()).email + " role " + (await be.currentUser()).role);
      await t("listChildren", async () => (await be.listChildren()).map(k => k.name + (k.lockedUntil ? " locked" : "")));
      await t("resetChildPin(Ravi)", () => be.resetChildPin({ id: ravi.id, pin: "1470" }));
      await t("checkChildPin(Ravi, new)", () => be.checkChildPin({ id: ravi.id, pin: "1470" }));
      await t("updateChild(Ravi)", () => be.updateChild({ id: ravi.id, name: "Ravi2", report: "off" }));
      await t("childProgress(Ravi)", () => be.childProgress ? be.childProgress({ id: ravi.id }) : "n/a");
      await t("childSaveProgress(Ravi)", () => be.childSaveProgress({ id: ravi.id, key: "sat-prep-daily", value: { x: 1 }, meta: {}, baseRev: 0 }));
      await t("setParentPin(no current)", () => be.setParentPin({ pin: "1357" }));
      await t("exportMyData", async () => Object.keys(await be.exportMyData()));
      await t("createOrder(exam-monthly for Ravi)", () => be.createOrder({ plan: "exam-monthly", pack: "neet", child: ravi.id }));
      await t("updatePassword", () => be.updatePassword("child-chose-this-1"));
      return out;
    }, ravi);
    for (const [k, v] of Object.entries(esc)) info("console in child mode: " + k + " -> " + v);
    check(!/^OK/.test(esc["resetChildPin(Ravi)"]), "SAFE: child mode can't reset a sibling's PIN from the console", esc["resetChildPin(Ravi)"]);
    check(!/^OK/.test(esc["updateChild(Ravi)"]), "SAFE: child mode can't edit a sibling / turn off the parent's reports", esc["updateChild(Ravi)"]);
    check(!/^OK/.test(esc["childSaveProgress(Ravi)"]), "SAFE: child mode can't write a sibling's progress", esc["childSaveProgress(Ravi)"]);
    check(!/^OK/.test(esc["updatePassword"]), "SAFE: child mode can't change the parent's password", esc["updatePassword"]);
    check(!/^OK/.test(esc["setParentPin(no current)"]), "SAFE: child mode can't change the parent PIN without the current one", esc["setParentPin(no current)"]);

    // ── Address bar: checkout.html in child mode ──
    await page.goto(BASE + "checkout.html?plan=exam-monthly&pack=neet&child=" + encodeURIComponent(ravi.id), { waitUntil: "networkidle0" });
    await sleep(1500);
    const co = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 400));
    info("checkout.html in child mode: " + co);
    await L.shot(page, "mpk-child-checkout-1280");
    check(!/parent or guardian, I.m 18 or older/.test(await page.evaluate(() => document.body.innerText)), "SAFE: checkout.html in child mode doesn't offer the parent's purchase form", co.slice(0, 200));

    // ── Storage-only bypass (no API knowledge): drop the active profile, mark the tab unlocked ──
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await settle(page);
    await waitPanel(page, "app", 15000);
    await page.evaluate((pid) => { localStorage.removeItem("satprep:active-profile"); sessionStorage.setItem("satprep:parent-unlocked", pid); }, parentId);
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await settle(page);
    await sleep(800);
    const by = await panelOf(page);
    await L.shot(page, "mpk-bypass-storage-1280");
    check(by !== "parent", "SAFE: two storage writes in the console don't open the parent page without the parent PIN", by);
    // Even without the unlock: dropping the active profile alone leaves child mode (to the picker) without the parent PIN.
    await page.evaluate(() => sessionStorage.clear());
    if (by === "parent") { await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]); await settle(page); }
    // (Developer, fix round: child mode now survives the storage edits, so leave it the real way: Settings, the parent PIN.)
    if (by === "app") {
      await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]").catch(() => {});
      await page.evaluate(() => document.getElementById("acctSignOut").click());
      await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
      await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, PPIN);
      await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#pinDialogForm button[type=submit]")]);
      await settle(page);
    }

    // ── Back into child mode; leave with the child's PIN fails; window.open copies the unlock? ──
    await pick(page, "parent", PPIN);
    check(await waitPanel(page, "parent", 20000), "parent tile + parent PIN opens the parent page");
    const popup = new Promise(res => browser.once("targetcreated", t => res(t.page())));
    await page.evaluate((b) => window.open(b, "_blank"), BASE);
    const p2 = await popup;
    await p2.waitForFunction(() => document.readyState === "complete" && !!window.SATPREP_ACCOUNT, { timeout: 20000 }).catch(() => {});
    await sleep(2500);
    const p2panel = await panelOf(p2).catch(() => "?");
    info("a tab opened with window.open from the unlocked parent tab shows: " + p2panel + " (Chrome copies sessionStorage to it)");
    await p2.close();

    // ── 360 px ──
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 15000 }).catch(() => {}), page.click("#parentPicker")]);
    await settle(page);
    for (const [w, h] of [[360, 640], [430, 900]]) {
      await page.setViewport({ width: w, height: h });
      await page.goto(BASE, { waitUntil: "networkidle0" });
      await settle(page);
      await waitPanel(page, "picker");
      const l = await layout(page);
      check(l.sw <= l.vw && !l.off.length && !l.clipped.length, `${w}px: picker fits (no horizontal scroll, nothing clipped)`, l);
      await L.shot(page, `mpk-picker-${w}`);
    }
    await page.setViewport({ width: 360, height: 640 });
    await pick(page, asha.id, APIN);
    await waitPanel(page, "app", 20000);
    await sleep(800);
    const l3 = await layout(page);
    check(l3.sw <= l3.vw, "360px: child home has no horizontal scroll", l3);
    await L.shot(page, "mpk-child-home-360");
    if (await L.visible(page, "#onboardSkip")) await page.click("#onboardSkip");
    await sleep(800);
    await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
    await page.waitForSelector("#acctSignOut");
    await sleep(400);
    await L.shot(page, "mpk-child-settings-360");
    const st = await page.evaluate(() => ({ del: document.getElementById("acctDelete").hidden, exp: document.getElementById("acctExport").hidden, out: document.getElementById("acctSignOut").textContent, text: document.getElementById("accountSettings") ? document.getElementById("accountSettings").innerText.slice(0, 300) : "" }));
    info("child settings at 360: " + JSON.stringify(st));
    const plansVisible = await page.evaluate(() => [...document.querySelectorAll("button, a")].filter(e => e.offsetParent && /plan|upgrade|buy/i.test(e.textContent)).map(e => e.textContent.trim().slice(0, 40)));
    info("child mode: visible plan/upgrade/buy controls: " + JSON.stringify(plansVisible));
    await page.click("#acctSignOut");
    await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
    await L.shot(page, "mpk-leave-dialog-360");
    await page.setViewport({ width: 1280, height: 800 });
    await sleep(300);
    await L.shot(page, "mpk-leave-dialog-1280");
    await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, APIN);
    await page.click("#pinDialogForm button[type=submit]");
    await sleep(600);
    check(await page.evaluate(() => document.getElementById("pinDialog").open), "leaving with the child's PIN fails");
    await page.click("#pinDialogCancel");

    // ── Last: delete the whole parent account from the console in child mode ──
    const del = await page.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.deleteMyAccount(); return "OK deleted"; } catch (e) { return "REFUSED " + e.code + ": " + e.message; } });
    info("console in child mode: deleteMyAccount -> " + del);
    check(!/^OK/.test(del), "SAFE: child mode can't delete the parent's account (and every child) from the console", del);
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
    info("console errors seen: " + JSON.stringify(errs.slice(0, 6)));
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})();
