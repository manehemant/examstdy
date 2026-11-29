#!/usr/bin/env node
/*
 * Tester probe for the launch release (2026-11-19, minors-launch 217853c), from
 * minors-picker-r3-probe.js: config.js as committed (production ON), width MPK_W.
 * (r3 header follows.) "Forgot PIN?" in
 * real Chrome (mock backend, minor accounts on). Not covered by the developer's
 * tests/family-pin-reset-test.js: an emailed link opened while signed out (sets
 * the PIN, unlocks nothing), the old PIN after a reset, a link past 30 minutes,
 * a newer link cancelling the older, a Google-only parent seeing only route
 * (b), the link in all four places (never on a child tile), and screenshots of
 * both reset panels at 1280 and 360.
 *   node tests/minors-picker-r3-probe.js
 */
const L = require("./lib");
const { check, info, summary, sleep } = L;
const RS = require("./route-server");
process.env.SATPREP_MINOR_ACCOUNTS = process.env.SATPREP_MINOR_ACCOUNTS || "as-committed"; // (launch test: config.js as committed)
const PORT = Number(process.env.MPK_R3_PORT || 5669);
const BASE = `http://127.0.0.1:${PORT}/`;
const HOOK = { backend: "mock", features: { firstVisit: true, examSwitcher: true } };
const year = new Date().getFullYear();
const PPIN = "3691", APIN = "2580"; const W = Number(process.env.MPK_W || 1280), H = Number(process.env.MPK_H || 800);

const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return !document.getElementById("parentMain").hidden ? "parent" : "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
}).catch(() => "?");
const waitPanel = (page, n, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "parent") return auth.hidden && !document.getElementById("parentMain").hidden && !!document.querySelector("#parentHome .parent-intro");
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = (page, panel, values) => page.evaluate((panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    const el = document.querySelector(`[data-panel="${panel}"] [name="${name}"]`);
    if (!el && panel === "signup") continue;   // one-step sign-up (2026-11-29): no birth year, country or grade
    if (el.type === "checkbox") el.checked = v === "true"; else el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}, panel, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])));
const errOf = (page, panel) => page.$eval(`[data-panel="${panel}"] [data-error]`, el => (el.hidden ? "" : el.textContent)).catch(() => "");
const vis = (page, sel) => L.visible(page, sel).catch(() => false);
async function settle(page) {
  for (let i = 0; i < 20; i++) {
    try { await page.waitForFunction(() => document.readyState === "complete" && !!window.SATPREP_ACCOUNT, { timeout: 3000 }); await sleep(400); return; } catch (_) { await sleep(300); }
  }
}
const nav = (page, fn) => Promise.all([page.waitForNavigation({ waitUntil: "networkidle0", timeout: 8000 }).catch(() => {}), fn()]).then(() => settle(page));
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
const resetMails = async (page, to) => (await outbox(page)).filter(x => x.to === to && /new parent PIN/.test(x.subject));
const seenLinks = new Set();
const linkOf = (m) => { const l = (m.links || []).map(x => x.url).concat([m.text]).join(" "); const mm = /(https?:\/\/\S*#pinreset=[0-9a-f]{96})/.exec(l); return mm ? mm[1] : null; };
// The newest reset link not seen before (the outbox order doesn't matter).
async function lastLink(page, to) {
  for (let i = 0; i < 40; i++) {
    const fresh = (await resetMails(page, to)).map(linkOf).filter(x => x && !seenLinks.has(x));
    if (fresh.length === 1) { seenLinks.add(fresh[0]); return fresh[0]; }
    await sleep(150);
  }
  return null;
}
const overflow = (page) => page.evaluate(() => {
  const vw = document.documentElement.clientWidth; const off = [];
  for (const el of document.querySelectorAll("#authScreen *")) { const r = el.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1)) off.push(el.tagName + "." + String(el.className).slice(0, 30)); }
  return { sw: document.documentElement.scrollWidth, vw, off: off.slice(0, 6) };
});
async function shots(page, name) {
  for (const [w, h] of [[1280, 800], [360, 640]]) {
    await page.setViewport({ width: w, height: h });
    await sleep(300);
    const o = await overflow(page);
    check(o.sw <= o.vw && !o.off.length, `${name} at ${w}px: no horizontal scroll, nothing off-screen`, o);
    await L.shot(page, `mpk-launch-${W}-${name}-${w}`);
  }
  await page.setViewport({ width: W, height: H });
}
async function signUpParent(page, email) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await L.waitScreen(page, "examPicker");
  await page.click('#examPicker [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  await fill(page, "signup", { birthYear: year - 14, country: "IN" });
  await page.click('[data-panel="signup"] button[type=submit]');
  await waitPanel(page, "parent-needed");
  await page.click('[data-panel="parent-needed"] [data-go="parent-signup"]');
  await waitPanel(page, "parent-signup");
  await fill(page, "parent-signup", { email, password: "parent-pass-1", birthYear: year - 40, country: "IN", agree: "true" });
  await page.click('[data-panel="parent-signup"] button[type=submit]');
  await waitPanel(page, "check-email");
  let m = null;
  for (let i = 0; i < 30 && !m; i++) { m = (await outbox(page)).find(x => x.to === email && /Confirm your ExamStdy email/.test(x.subject)); if (!m) await sleep(150); }
  await page.goto(m.links[0].url, { waitUntil: "networkidle0" });
  await waitPanel(page, "parent", 20000);
  await page.click('[data-ph="add-open"]').catch(() => {});
  await page.waitForSelector("#phAdd");
  await page.evaluate((v) => {
    const f = document.getElementById("phAdd");
    f.elements.name.value = "Asha"; f.elements.ppin.value = v.pp; f.elements.ppin2.value = v.pp;
    const ex = f.querySelector("input[name=exam]"); if (ex) ex.checked = true;
    f.elements.pin.value = v.a; f.elements.pin2.value = v.a; f.elements.agree.checked = true; f.elements.age1317.checked = true;
  }, { pp: PPIN, a: APIN });
  await page.click('#phAdd button[type=submit]');
  await page.waitForSelector(".parent-added", { timeout: 10000 });
  await page.click('[data-ph="added-ok"]');
  return (await page.evaluate(() => SATPREP_ACCOUNT.backend.listChildren()))[0];
}
async function toPicker(page) {
  if ((await panelOf(page)) === "parent") await nav(page, () => page.click("#parentPicker"));
  return waitPanel(page, "picker");
}
async function leave(page) {
  // Settings > "Leave …'s practice" when the button is on screen, else the same handler (SATPREP_ACCOUNT.leaveChild).
  try { await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]"); await page.waitForSelector("#acctSignOut", { visible: true, timeout: 3000 }); await page.click("#acctSignOut"); }
  catch (_) { page.evaluate(() => SATPREP_ACCOUNT.leaveChild()); }
  await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 5000 }).catch(() => {});
}
async function tile(page, who) {
  await page.click(`[data-panel="picker"] [data-pick="${who}"]`);
  await sleep(250);
}

(async () => {
  const { server } = await RS.start({ port: PORT, compat: true });
  const { browser } = await L.launch({ autologin: false, exam: null, viewport: { width: W, height: H } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; }, HOOK);
  try {
    const asha = await signUpParent(page, "mom@example.com");
    check(!!asha, "setup: parent and Asha");
    const cfg = await page.evaluate(() => ({ on: self.SATPREP_CONFIG.FEATURES.minorAccounts, mock: SATPREP_ACCOUNT.backend.kind || null, w: innerWidth }));
    check(cfg.on === true, "config.js as committed (PRODUCTION profile on 127.0.0.1): FEATURES.minorAccounts true", cfg);
    // Change parent PIN offers it
    await page.click('[data-ph="ppin-open"]');
    check(await vis(page, '[data-ph="ppin-forgot"]'), "link 4/4: Change parent PIN offers \"Forgot PIN?\"");
    await toPicker(page);
    await tile(page, asha.id);
    const onChild = await vis(page, '[data-picker-forgot] [data-act="pin-forgot"]');
    const anyForgotText = await page.evaluate(() => [...document.querySelectorAll('[data-panel="picker"] *')].filter(e => e.offsetParent && /forgot/i.test(e.textContent) && !e.children.length).map(e => e.textContent.trim()));
    check(!onChild && anyForgotText.length === 0, "a child's tile shows no \"Forgot PIN?\" anywhere", anyForgotText);
    await tile(page, "parent");
    check(await vis(page, '[data-picker-forgot] [data-act="pin-forgot"]'), "link 1/4: the parent tile offers \"Forgot PIN?\"");
    await page.click('[data-picker-forgot] [data-act="pin-forgot"]');
    check(await waitPanel(page, "pin-reset"), "Forgot PIN? opens the reset panel");
    const pr = await page.evaluate(() => ({ pw: !document.querySelector("[data-pin-reset-password]").hidden, text: document.querySelector('[data-panel="pin-reset"]').innerText.slice(0, 300) }));
    check(pr.pw, "email/password parent: route (a) (password) offered", pr);
    await shots(page, "pin-reset");
    // Picker Sign out also offers the link
    await page.goto(BASE, { waitUntil: "networkidle0" }); await settle(page); await waitPanel(page, "picker");
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-panel="picker"] button, [data-panel="picker"] a')].find(e => /sign out/i.test(e.textContent)); b.click(); });
    await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 4000 }).catch(() => {});
    check(await vis(page, "#pinDialogForgot"), "link 3/4: picker Sign out's PIN dialog offers \"Forgot PIN?\"");
    await page.click("#pinDialogCancel");

    // ── Route (b) from child mode; then a newer link cancels the older; then the link opened signed out ──
    await tile(page, asha.id);
    await page.$eval('[data-picker-pin] [name=pin]', (el, v) => { el.value = v; }, APIN);
    await nav(page, () => page.click('[data-picker-pin] button[type=submit]'));
    check(await waitPanel(page, "app", 20000), "Asha in child mode");
    if (await vis(page, "#onboardSkip")) await page.click("#onboardSkip");
    await sleep(500);
    await leave(page);
    check(await vis(page, "#pinDialogForgot"), "link 2/4: leaving child mode's PIN dialog offers \"Forgot PIN?\"");
    // Google-only branch, in child mode: the device's cached account says google
    const acct = await page.evaluate(() => localStorage.getItem("satprep:account"));
    await page.evaluate(() => { const a = JSON.parse(localStorage.getItem("satprep:account")); a.provider = "google"; localStorage.setItem("satprep:account", JSON.stringify(a)); });
    await page.click("#pinDialogForgot");
    await waitPanel(page, "pin-reset");
    const g = await page.evaluate(() => ({ pw: !document.querySelector("[data-pin-reset-password]").hidden, sub: document.querySelector("[data-pin-reset-sub]").textContent, text: document.querySelector('[data-panel="pin-reset"]').innerText.slice(0, 300) }));
    check(!g.pw, "Google-only parent (provider google): only route (b), no password field", g);
    await L.shot(page, `mpk-launch-${W}-pin-reset-google`);
    await page.evaluate((a) => localStorage.setItem("satprep:account", a), acct);
    // Email me a link, twice
    const emailBtn = async () => { await page.evaluate(() => { const b = [...document.querySelectorAll('[data-panel="pin-reset"] button, [data-panel="pin-reset"] a')].find(e => /email me/i.test(e.textContent)); b.click(); }); await sleep(800); };
    const n0 = (await resetMails(page, "mom@example.com")).length;
    await emailBtn();
    const link1 = await lastLink(page, "mom@example.com");
    await page.goto(BASE, { waitUntil: "networkidle0" }); await settle(page);
    check((await panelOf(page)) === "app", "after asking for a link the child's practice is still on (reload)");
    await leave(page);
    await page.click("#pinDialogForgot");
    await waitPanel(page, "pin-reset");
    const n1 = (await resetMails(page, "mom@example.com")).length;
    await emailBtn();
    const link2 = await lastLink(page, "mom@example.com");
    info("reset emails: " + n0 + " -> " + n1 + " -> " + (await resetMails(page, "mom@example.com")).length);
    check(link1 && link2 && link1 !== link2, "two links were emailed", { link1: !!link1, link2: !!link2 });
    await page.goto(link1, { waitUntil: "networkidle0" }); await settle(page);
    await waitPanel(page, "pin-reset-link");
    check(!/pinreset/.test(await page.evaluate(() => location.href)), "the link's token leaves the address bar");
    await fill(page, "pin-reset-link", { pin: "1357", pin2: "1357" }).catch(() => {});
    await page.click('[data-panel="pin-reset-link"] button[type=submit]').catch(() => {});
    await sleep(800);
    check(/expired or was already used/.test(await errOf(page, "pin-reset-link")), "the older link stopped working once a newer one was sent", await errOf(page, "pin-reset-link"));
    await shots(page, "pin-reset-link-error");

    // ── 30-minute expiry: open link2 in a page whose clock is 31 minutes ahead ──
    const late = await browser.newPage();
    await late.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = h; const real = Date.now.bind(Date); Date.now = () => real() + 31 * 60000; }, HOOK);
    await late.goto(link2, { waitUntil: "networkidle0" }); await settle(late);
    await waitPanel(late, "pin-reset-link");
    await fill(late, "pin-reset-link", { pin: "1357", pin2: "1357" }).catch(() => {});
    await late.click('[data-panel="pin-reset-link"] button[type=submit]').catch(() => {});
    await sleep(800);
    check(/expired or was already used/.test(await errOf(late, "pin-reset-link")), "a link opened after 30 minutes doesn't work", await errOf(late, "pin-reset-link"));
    await late.close();

    // ── link2 within time, opened SIGNED OUT: sets the PIN, unlocks nothing ──
    // Leave child mode with the parent PIN, then sign out (picker Sign out with the parent PIN).
    await page.goto(BASE, { waitUntil: "networkidle0" }); await settle(page);
    await leave(page);
    await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, PPIN);
    await nav(page, () => page.click("#pinDialogForm button[type=submit]"));
    await waitPanel(page, "picker");
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-panel="picker"] button, [data-panel="picker"] a')].find(e => /sign out/i.test(e.textContent)); b.click(); });
    await page.waitForFunction(() => document.getElementById("pinDialog").open, { timeout: 4000 }).catch(() => {});
    await page.$eval("#pinDialogInput", (el, v) => { el.value = v; }, PPIN);
    await nav(page, () => page.click("#pinDialogForm button[type=submit]"));
    check((await page.evaluate(() => SATPREP_ACCOUNT.backend.storedUserId())) === null, "signed out");
    const changedCount = async () => (await outbox(page)).filter(x => x.to === "mom@example.com" && /parent PIN was changed/.test(x.subject)).length;
    const c0 = await changedCount();
    await page.goto(link2, { waitUntil: "networkidle0" }); await settle(page);
    check(await waitPanel(page, "pin-reset-link"), "signed out: the link opens \"Set a new parent PIN\"");
    await shots(page, "pin-reset-link");
    await fill(page, "pin-reset-link", { pin: "1357", pin2: "1357" });
    await page.click('[data-panel="pin-reset-link"] button[type=submit]');
    await sleep(1200);
    const after = await page.evaluate(() => document.querySelector("#authScreen").innerText.slice(0, 300));
    info("signed out, after setting the PIN: " + after.replace(/\s+/g, " ").slice(0, 200));
    check((await page.evaluate(() => SATPREP_ACCOUNT.backend.storedUserId())) === null && (await panelOf(page)) !== "parent", "signed out: the PIN is set, nobody is signed in and no parent page opens", await panelOf(page));
    const c1 = await changedCount();
    check(c1 === c0 + 1, "the parent gets a \"parent PIN was changed\" email (outbox count +1)", { c0, c1 });
    // Sign in again: the picker (locked); old PIN fails, new PIN works
    await page.goto(BASE, { waitUntil: "networkidle0" }); await settle(page);
    if (!(await waitPanel(page, "signin", 3000))) await page.evaluate(() => window.SATPREP_GUEST && SATPREP_GUEST.signIn());
    await waitPanel(page, "signin");
    await fill(page, "signin", { email: "mom@example.com", password: "parent-pass-1" });
    await nav(page, () => page.click('[data-panel="signin"] button[type=submit]'));
    check(await waitPanel(page, "picker", 20000), "signed in again: \"Who's practising?\" (the link unlocked nothing)");
    await tile(page, "parent");
    await page.$eval('[data-picker-pin] [name=pin]', (el, v) => { el.value = v; }, PPIN);
    await page.click('[data-picker-pin] button[type=submit]');
    await sleep(800);
    check(/isn't right/.test(await errOf(page, "picker")), "the old parent PIN fails after the reset", await errOf(page, "picker"));
    await page.$eval('[data-picker-pin] [name=pin]', (el) => { el.value = "1357"; });
    await nav(page, () => page.click('[data-picker-pin] button[type=submit]'));
    check(await waitPanel(page, "parent", 20000), "the new parent PIN opens the parent page");
    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));
    check(errs.length === 0, "no console errors", errs.slice(0, 5));
  } catch (e) { check(false, "probe ran to the end", e.stack); }
  await browser.close();
  server.close();
  process.exit(summary() ? 1 : 0);
})();
