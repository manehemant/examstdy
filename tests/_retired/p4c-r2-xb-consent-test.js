#!/usr/bin/env node
/*
 * Tester's Phase 4c fix round 2, Firefox + WebKit (Playwright, mock backend):
 * the US under-13 card check end to end (decline, cancel, then pay), the
 * consent page and the fake checkout at 360, 390 and 1280 wide, and the
 * student's Settings afterwards (parent row, no Remove).
 * Independent of p4c-xbrowser-test.js, whose adult sign-in-again step can
 * stop a run before it reaches the consent part.
 *   PLAYWRIGHT=/path/to/node_modules/playwright node tests/p4c-r2-xb-consent-test.js
 */
const path = require("path");
const pw = require("./lib").playwright(); // PLAYWRIGHT, else tests/ or SATPREP_TOOLS
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const SHOTS = path.join(__dirname, "screenshots");
const YEAR = new Date().getFullYear();
let pass = 0, fail = 0; const fails = [];
const check = (c, n, d) => { if (c) { pass++; console.log("  PASS " + n); } else { fail++; fails.push(n); console.log("  FAIL " + n + (d !== undefined ? "  " + JSON.stringify(d).slice(0, 600) : "")); } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  if (n === "app") return document.getElementById("authScreen").hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !document.getElementById("authScreen").hidden && p && !p.hidden;
}, name, { timeout }).then(() => true).catch(() => false);
const mail = async (page, to, re) => {
  for (let i = 0; i < 30; i++) {
    const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(x => x.to === to && new RegExp(re, "i").test(x.subject));
    if (m) return m.links[0].url;
    await sleep(200);
  }
  return null;
};
const layout = (page) => page.evaluate(() => {
  const els = [...document.querySelectorAll("#cfTitle, #cfText, #cfPoints li, #cfShareRow, #cfShareNote, #cfGo, #cfAlt, #cfError")].filter(e => e.getClientRects().length);
  return {
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    clipped: els.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.tagName),
    outside: els.filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).map(e => e.id || e.tagName),
  };
});
const layoutOk = (l) => l.sw <= l.cw + 1 && !l.clipped.length && !l.outside.length;
const status = (page, email) => page.evaluate((e) => new Promise((res) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get("db"); q.onsuccess = () => { const db = q.result; const u = Object.values(db.users).find(x => x.email === e); res(u && db.profiles[u.id] ? db.profiles[u.id].consentStatus : null); r.result.close(); }; };
}), email);

async function run(name) {
  const t = `[${name}]`;
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  await ctx.route(/desmos\.com/, r => r.abort());
  const errors = [];
  const watch = (p) => { p.on("pageerror", e => errors.push(String(e.message || e))); p.on("dialog", d => d.accept()); };
  const page = await ctx.newPage(); watch(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  // Under 13 in the US.
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  const kid = name + "-r2kid@example.com", mum = "mum-r2-" + name + "@example.com";
  await page.fill('[data-panel="signup"] [name=email]', kid);
  await page.fill('[data-panel="signup"] [name=password]', "correct-horse-1");
  await page.selectOption('[data-panel="signup"] [name=birthYear]', String(YEAR - 12));
  await page.selectOption('[data-panel="signup"] [name=country]', "US");
  await page.click('[data-panel="signup"] .auth-submit');
  await waitPanel(page, "check-email");
  await page.goto(await mail(page, kid, "Confirm your ExamStdy email"), { waitUntil: "networkidle" });
  // Fix round 3 (F2): the parent's email is asked once the account exists.
  check(await waitPanel(page, "consent"), `${t} asked for a parent`, await panelOf(page));
  await page.fill('[data-panel="consent"] [name=parentEmail]', mum);
  await page.click('[data-panel="consent"] .auth-submit');
  check(await waitPanel(page, "consent-sent"), `${t} consent requested`, await panelOf(page));
  const consentUrl = await mail(page, mum, "confirm your child");
  // The consent page at three widths.
  const pp = await ctx.newPage(); watch(pp);
  // Opened once: opening the same link again in the tab reloads it through
  // hashchange (the token is after the #), which would race the layout read.
  await pp.goto(consentUrl, { waitUntil: "networkidle" });
  for (const w of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await pp.setViewportSize(w);
    await sleep(200);
    await pp.waitForSelector("#cfGo", { state: "visible" });
    const l = await layout(pp);
    check(layoutOk(l), `${t} consent page at ${w.width}: no scroll, clipping or overflow`, l);
    await pp.screenshot({ path: path.join(SHOTS, `p4c-r2-xb-${name}-consent-${w.width}.png`), fullPage: true });
  }
  const p0 = await pp.evaluate(() => ({ share: !document.getElementById("cfShareRow").hidden, on: document.getElementById("cfShare").checked, go: document.getElementById("cfGo").textContent, items: document.querySelectorAll("#cfPoints li").length }));
  check(p0.share && !p0.on && /card check/i.test(p0.go) && p0.items >= 8, `${t} notice, unticked sharing opt-in, card-check button`, p0);
  // Decline.
  await pp.click("#cfGo");
  await pp.waitForURL(/a=card-checkout/);
  await pp.waitForSelector("#cfAlt", { state: "visible" });
  for (const w of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await pp.setViewportSize(w);
    await sleep(200);
    const l = await layout(pp);
    check(layoutOk(l), `${t} fake checkout at ${w.width}: no scroll, clipping or overflow`, l);
    await pp.screenshot({ path: path.join(SHOTS, `p4c-r2-xb-${name}-checkout-${w.width}.png`), fullPage: true });
  }
  await Promise.all([pp.waitForNavigation({ waitUntil: "networkidle" }), pp.click("#cfAlt")]);
  await pp.waitForSelector("#cfError", { state: "visible", timeout: 10000 }).catch(() => {});
  const declined = await pp.evaluate(() => document.getElementById("cfError").textContent);
  check(/declined/i.test(declined) && await status(pp, kid) === "pending", `${t} declined card: says so, still pending`, declined);
  // Cancel (Stripe's back link).
  // The token is after the # in email links, so the query part goes before it.
  await pp.goto(consentUrl.replace("#", "&card=cancel#"), { waitUntil: "networkidle" });
  await pp.waitForSelector("#cfGo", { state: "visible" });
  check(/cancelled/i.test(await pp.evaluate(() => document.getElementById("cfError").textContent)) && await status(pp, kid) === "pending", `${t} cancelled checkout: says so, still pending`);
  // Pay, sharing on.
  await pp.click("#cfShareRow");
  await pp.click("#cfGo");
  await pp.waitForURL(/a=card-checkout/);
  await pp.waitForSelector("#cfGo", { state: "visible" });
  await Promise.all([pp.waitForNavigation({ waitUntil: "networkidle" }), pp.click("#cfGo")]);
  const ok = await pp.waitForFunction(() => /Thank you/.test(document.getElementById("cfTitle").textContent), null, { timeout: 15000 }).then(() => true).catch(() => false);
  const doneText = await pp.evaluate(() => document.getElementById("cfText").textContent);
  check(ok && /refunded/.test(doneText) && /allowed sharing/.test(doneText) && await status(pp, kid) === "confirmed", `${t} paid: confirmed, refunded, sharing on`, doneText);
  await pp.screenshot({ path: path.join(SHOTS, `p4c-r2-xb-${name}-consent-done.png`), fullPage: true });
  // The student's Settings.
  await page.click('[data-panel="consent-sent"] [data-act="enter"]');
  check(await waitPanel(page, "app"), `${t} student enters the app`);
  if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await require("./lib").skipOnboarding(page);
  await page.evaluate(() => SATPREP_ACCOUNT.engine && SATPREP_ACCOUNT.engine.syncNow()).catch(() => {});
  await page.reload({ waitUntil: "networkidle" });
  await waitPanel(page, "app");
  await page.click("#settingsBtn");
  await sleep(500);
  const rows = await page.$$eval("#acctContacts li", els => els.map(e => ({ text: e.textContent, remove: !!e.querySelector("[data-remove]") })));
  check(rows.length === 1 && /\(parent\)/.test(rows[0].text) && !rows[0].remove && /Consenting parent/.test(rows[0].text), `${t} Settings: parent row, no Remove`, rows);
  check(await page.evaluate(() => !document.getElementById("acctAddForm").hidden), `${t} Settings: add form shown (sharing allowed)`);
  await page.fill("#acctAddEmail", "tutor-r2-" + name + "@example.com");
  await page.press("#acctAddEmail", "Enter");
  const waiting = await page.waitForFunction(() => [...document.querySelectorAll("#acctContacts li")].some(li => /Waiting for your parent to approve/.test(li.textContent)), null, { timeout: 8000 }).then(() => true).catch(() => false);
  check(waiting, `${t} tutor request: "Waiting for your parent to approve"`);
  check(!(await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).some(m => m.to === "tutor-r2-" + name + "@example.com"), `${t} nothing sent to the tutor`);
  await page.screenshot({ path: path.join(SHOTS, `p4c-r2-xb-${name}-settings.png`) });
  check(errors.length === 0, `${t} no page errors`, errors);
  await browser.close();
}

(async () => {
  for (const name of ["firefox", "webkit"]) {
    console.log("\n== " + name + " ==");
    try { await run(name); } catch (e) { check(false, name + " crashed", String(e && e.stack || e)); }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  fails.forEach(f => console.log("  - " + f));
  process.exit(fail ? 1 : 0);
})();
