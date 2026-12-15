#!/usr/bin/env node
/*
 * Phase 4c fix round 6: the parent's link pages (mock backend), Chrome and Firefox.
 *  R5-1  a parent's link loaded but not pressed doesn't stay live:
 *        - loaded in a second tab of the same browser, or reopened after its tab
 *          was closed (as from history): "This link was opened before", no button,
 *          the way to new links; a reload keeps that message
 *        - a mail scanner (its own browser storage) leaves the link working
 *        - an unpressed page older than 30 minutes: "timed out", on load and on press
 *        - every approval (approve link or manage page) emails the parent
 *          "You approved …" with a one-press remove link: Remove, Removed, reload,
 *          the used link in a new tab
 *  bug 3 reloading "Already confirmed" (consent) and "This link has been used"
 *        keeps showing that state
 *  bug 4 Withdraw opened in a new tab: a clear message and the way to new links;
 *        in the same tab it still works
 *  Layout of the new states at 360 and 1280 (no horizontal scroll); no page errors.
 *   node tests/p4c-r6-links-test.js [chrome] [firefox]      (BASE_URL default http://127.0.0.1:5500/)
 */
const path = require("path");
const L = require("./lib");
const PW = L.playwright();
const BASE = L.BASE;
const SHOTS = L.SHOTS;
const YEAR = new Date().getFullYear();
const sleep = L.sleep;
const { check, info } = L;
const ENGINES = process.argv.slice(2).filter(a => ["chrome", "firefox"].includes(a));
if (!ENGINES.length) ENGINES.push("chrome", "firefox");

const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, name, { timeout }).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) if (!(panel === "signup" && ["birthYear", "country", "grade"].includes(name))) await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, String(v));
};
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function mail(page, to, re, tries = 40) {
  for (let i = 0; i < tries; i++) { const m = (await outbox(page)).filter(x => x.to === to && re.test(x.subject)); if (m.length) return m; await sleep(200); }
  return [];
}
const title = (p) => p.$eval("#cfTitle", e => e.textContent).catch(() => "");
const extra = (p) => p.$eval("#cfExtra", e => e.hidden ? "" : e.textContent).catch(() => "");
const goText = (p) => p.$eval("#cfGo", e => e.hidden ? "" : e.textContent).catch(() => "");
const getLinks = (p) => p.$eval("#cfExtra", e => !e.hidden && !!e.querySelector('a[href*="a=parent"]')).catch(() => false);
const waitTitle = (p, re, timeout = 10000) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("cfTitle").textContent), re.source, { timeout }).then(() => true).catch(() => false);
const settle = async (p) => { await p.waitForLoadState("load").catch(() => {}); await sleep(900); };
const state = async (p) => ({ title: await title(p), go: await goText(p), extra: (await extra(p)).slice(0, 160), href: p.url() });
async function layout(p, tag, name) {
  for (const w of [360, 1280]) {
    await p.setViewportSize({ width: w, height: w === 360 ? 640 : 800 }); await sleep(250);
    const o = await p.evaluate(() => ({ vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth }));
    const clip = await p.evaluate(() => [...document.querySelectorAll("#cfTitle, #cfText, #cfGo, #cfExtra a, #cfExtra button")].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.textContent.slice(0, 30)));
    check(o.sw <= o.vw && clip.length === 0, `${tag} ${name} at ${w}px: no horizontal scroll, nothing clipped`, { o, clip });
    await p.screenshot({ path: path.join(SHOTS, `p4c-r6-${tag.replace(/\W+/g, "")}-${name}-${w}.png`), fullPage: true });
  }
  await p.setViewportSize({ width: 1280, height: 800 });
}
// A mail scanner loads the link and runs the page in its own browser: the mock
// server (IndexedDB) is shared here, but what it leaves in localStorage (the
// opened-links record, R5-1) is put back as it was, as if it had its own.
async function scanner(ctx, url) {
  const s = await ctx.newPage();
  await s.goto(BASE + "privacy.html", { waitUntil: "load" });
  const before = await s.evaluate(() => localStorage.getItem("satprep:opened-links"));
  await s.goto(url, { waitUntil: "load" });
  await s.waitForSelector("#cfGo:not([hidden]), #cfExtra:not([hidden])", { timeout: 10000 }).catch(() => {});
  await sleep(400);
  const t = await title(s);
  await s.evaluate((b) => { if (b === null) localStorage.removeItem("satprep:opened-links"); else localStorage.setItem("satprep:opened-links", b); }, before);
  await s.close();
  return t;
}
// Ages every opened-links record of this browser by `min` minutes.
const ageOpened = (p, min) => p.evaluate((m) => {
  const o = JSON.parse(localStorage.getItem("satprep:opened-links") || "{}");
  for (const k of Object.keys(o)) o[k].at -= m * 60000;
  localStorage.setItem("satprep:opened-links", JSON.stringify(o));
}, min);

async function freshLinks(gl, sp, mum) {
  await sp.evaluate(() => SATPREP_ACCOUNT.backend.clearOutbox());
  await gl.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
  await gl.fill("#cfExtra input[type=email]", mum); await gl.click("#cfExtra button[type=submit]");
  await waitTitle(gl, /Check your email/);
  const m = (await mail(sp, mum, /Your links/))[0];
  return { manage: m.links.find(l => /a=manage/.test(l.url)).url, revoke: m.links.find(l => /a=revoke/.test(l.url)).url };
}

async function run(engine) {
  const tag = `[${engine}]`;
  const browser = engine === "chrome" ? await PW.chromium.launch({ channel: "chrome", headless: true }) : await PW.firefox.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await require("./lib").satHook(ctx); // E1.8: SAT at the root
  const errors = [];
  ctx.on("page", (pg) => pg.on("pageerror", (e) => errors.push(String(e && e.message || e))));
  const kid = `r6kid-${engine}@example.com`, mum = `r6mum-${engine}@example.com`, t1 = `r6t1-${engine}@example.com`, t2 = `r6t2-${engine}@example.com`;
  // Student signs up (US, 12) and names the parent.
  const sp = await ctx.newPage();
  await sp.goto(BASE + "?backend=mock", { waitUntil: "load" });
  check(await waitPanel(sp, "signin", 20000), `${tag} sign-in screen`);
  await sp.click('[data-panel="signin"] [data-go="signup"]');
  await fill(sp, "signup", { email: kid, password: "correct-horse-1", grade: "8", birthYear: YEAR - 12, country: "US" });
  await sp.click('[data-panel="signup"] .auth-submit');
  await waitPanel(sp, "check-email");
  const conf = (await mail(sp, kid, /Confirm/))[0];
  await sp.goto(conf.links[0].url, { waitUntil: "load" });
  await waitPanel(sp, "consent", 20000);
  await fill(sp, "consent", { parentEmail: mum });
  await sp.click('[data-panel="consent"] .auth-submit');
  await waitPanel(sp, "consent-sent");
  await sp.click('[data-panel="consent-sent"] [data-act="enter"]');
  check(await waitPanel(sp, "app", 20000), `${tag} student in the app while waiting`);
  if (await sp.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(sp);
  const cLink = (await mail(sp, mum, /confirm your child/i))[0].links[0].url;

  // ── Consent by card, sharing on ──
  const pa = await ctx.newPage();
  await pa.goto(cLink, { waitUntil: "load" }); await pa.waitForSelector("#cfGo:not([hidden])", { timeout: 15000 });
  await pa.click("#cfShareRow");
  await Promise.all([pa.waitForURL(/a=card-checkout/, { timeout: 15000 }), pa.click("#cfGo")]);
  await pa.waitForSelector("#cfGo:not([hidden])");
  await Promise.all([pa.waitForURL(/a=card-return/, { timeout: 15000 }), pa.click("#cfGo")]);
  check(await waitTitle(pa, /Thank you/), `${tag} card consent: Thank you`);
  await pa.close();

  // ── Bug 3: "Already confirmed" survives a reload ──
  const pc = await ctx.newPage();
  await pc.goto(cLink, { waitUntil: "load" });
  check(await waitTitle(pc, /Already confirmed/), `${tag} the consent link after confirming: Already confirmed`, await state(pc));
  for (let i = 0; i < 2; i++) { await pc.reload({ waitUntil: "load" }); await settle(pc); }
  const pcR = await state(pc);
  check(/Already confirmed/.test(pcR.title) && !/doesn't work/.test(pcR.title) && /Get my links/.test(pcR.extra), `${tag} bug 3: "Already confirmed" reloaded twice still says so, with "Get my links"`, pcR);
  await pc.close();

  // ── The student asks for two tutors ──
  await sp.bringToFront();
  await sp.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await sp.waitForFunction(() => document.getElementById("accountBanner").hidden, null, { timeout: 20000 }).catch(() => {});
  // The welcome card can come up again once the account syncs.
  if (await sp.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(sp);
  await sp.click("#settingsBtn"); await sleep(400);
  for (const t of [t1, t2]) { await sp.fill("#acctAddEmail", t); await sp.press("#acctAddEmail", "Enter"); await sleep(1000); }
  await sp.keyboard.press("Escape");
  const aps = await mail(sp, mum, /Approve a tutor/);
  const apFor = (t) => aps.find(m => m.text.includes(t));
  check(apFor(t1) && apFor(t2), `${tag} approval emails for both tutors`, aps.map(m => m.subject));
  const ap1 = apFor(t1).links.find(l => /a=approve/.test(l.url)).url;
  const ap2 = apFor(t2).links.find(l => /a=approve/.test(l.url)).url;

  // ── R5-1: an approve link loaded but not pressed ──
  check(/^Approve /.test(await scanner(ctx, ap1)), `${tag} a mail scanner (own browser storage) sees the approve question`);
  const a1 = await ctx.newPage();
  await a1.goto(ap1, { waitUntil: "load" });
  check(await waitTitle(a1, /^Approve /) && /^Approve$/.test(await goText(a1)), `${tag} after the scanner, the parent's tab shows Approve`, await state(a1));
  const a1b = await ctx.newPage();
  await a1b.goto(ap1, { waitUntil: "load" });
  check(await waitTitle(a1b, /opened before/), `${tag} R5-1: the same approve link in a second tab: "This link was opened before"`, await state(a1b));
  const a1bS = await state(a1b);
  check(!a1bS.go && await getLinks(a1b) && !a1bS.href.includes("#"), `${tag} R5-1: ... with no Approve button, the way to new links, and a clean address`, a1bS);
  await layout(a1b, tag, "opened-before");
  await a1b.reload({ waitUntil: "load" }); await settle(a1b);
  check(/opened before/.test(await title(a1b)) && !(await goText(a1b)), `${tag} R5-1: reloading that tab keeps the message (no button)`, await state(a1b));
  await a1b.close();
  // The first tab still works within its 30 minutes, also after a reload.
  await a1.reload({ waitUntil: "load" }); await settle(a1);
  check(/^Approve$/.test(await goText(a1)), `${tag} R5-1: the tab that first loaded it still shows Approve after a reload`, await state(a1));
  // Closed without pressing, reopened (as from the browser's history).
  await a1.close();
  const a1c = await ctx.newPage();
  await a1c.goto(ap1, { waitUntil: "load" });
  check(await waitTitle(a1c, /opened before/) && !(await goText(a1c)), `${tag} R5-1: the approve link reopened after its tab was closed (history): opened before, nothing to press`, await state(a1c));
  await a1c.close();

  // ── R5-1: an unpressed page older than 30 minutes ──
  const gl = await ctx.newPage();
  let fl = await freshLinks(gl, sp, mum);
  const m0 = await ctx.newPage();
  await m0.goto(fl.manage, { waitUntil: "load" });
  check(await waitTitle(m0, /Your consent settings/), `${tag} a fresh manage link: "Open my settings"`, await state(m0));
  await ageOpened(m0, 29);
  await m0.reload({ waitUntil: "load" }); await settle(m0);
  check(/Your consent settings/.test(await title(m0)), `${tag} R5-1: unpressed for 29 minutes, a reload still shows "Open my settings"`, await state(m0));
  await ageOpened(m0, 2);
  await m0.click("#cfGo");
  check(await waitTitle(m0, /timed out/) && await getLinks(m0), `${tag} R5-1: pressing "Open my settings" after 31 unpressed minutes: timed out, with the way to new links`, await state(m0));
  await m0.reload({ waitUntil: "load" }); await settle(m0);
  check(/timed out/.test(await title(m0)), `${tag} R5-1: ... and a reload keeps saying timed out`, await state(m0));
  const stillUnused = await sp.evaluate((u) => new Promise(r => { const t = new URLSearchParams(new URL(u).hash.slice(1)).get("t"); const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => { const l = g.result.links[t]; r(l ? !l.usedAt : null); }; }; }), fl.manage);
  check(stillUnused === true, `${tag} R5-1: a timed-out unpressed page never reached the server (the link wasn't spent)`, stillUnused);
  await m0.close();
  fl = await freshLinks(gl, sp, mum);
  const m1 = await ctx.newPage();
  await m1.goto(fl.manage, { waitUntil: "load" });
  await waitTitle(m1, /Your consent settings/);
  await ageOpened(m1, 31);
  await m1.reload({ waitUntil: "load" }); await settle(m1);
  check(/timed out/.test(await title(m1)) && !(await goText(m1)), `${tag} R5-1: an unpressed page reloaded after 31 minutes: timed out, no button`, await state(m1));
  await m1.close();

  // ── R5-1: approve on the manage page, then "You approved …" and its remove link ──
  fl = await freshLinks(gl, sp, mum);
  const mp = await ctx.newPage();
  await mp.goto(fl.manage, { waitUntil: "load" });
  await waitTitle(mp, /Your consent settings/); await mp.click("#cfGo");
  check(await waitTitle(mp, /Manage your consent/), `${tag} manage page opens`);
  await mp.click(`button[aria-label="Approve ${t1}"]`); await sleep(800);
  check(/Approved/.test(await mp.$eval("#cfSaved", e => e.textContent)), `${tag} approve ${t1} on the manage page`);
  let ya = await mail(sp, mum, new RegExp("^You approved " + t1.replace(/[.@-]/g, "\\$&")));
  check(ya.length === 1 && /a=remove/.test(ya[0].links[0].url) && /wasn't you/.test(ya[0].text), `${tag} R5-1: the parent gets "You approved ${t1}" with a remove link`, ya.map(m => m.subject));
  // The emailed approve link of t2, pressed: also "You approved".
  const a2 = await ctx.newPage();
  await a2.goto(ap2, { waitUntil: "load" });
  await waitTitle(a2, /^Approve /); await a2.click("#cfGo");
  check(await waitTitle(a2, /Approved/), `${tag} approve ${t2} with the emailed approve link`);
  await a2.close();
  const ya2 = await mail(sp, mum, new RegExp("^You approved " + t2.replace(/[.@-]/g, "\\$&")));
  check(ya2.length === 1, `${tag} R5-1: the approve link also sends "You approved ${t2}"`, ya2.map(m => m.subject));
  // Remove t1 with one press.
  const rmUrl = ya[0].links[0].url;
  check(/^Remove /.test(await scanner(ctx, rmUrl)), `${tag} a scanner on the remove link only sees the question`);
  const rp = await ctx.newPage();
  await rp.goto(rmUrl, { waitUntil: "load" });
  check(await waitTitle(rp, /^Remove /) && /^Remove$/.test(await goText(rp)) && (await title(rp)).includes(t1), `${tag} R5-1: the remove page: "Remove ${t1}?" with one button`, await state(rp));
  check(!(rp.url()).includes("#"), `${tag} remove page: token out of the address bar`, rp.url());
  await layout(rp, tag, "remove");
  await rp.click("#cfGo");
  check(await waitTitle(rp, /^Removed$/), `${tag} R5-1: one press: Removed`, await state(rp));
  const contactsLeft = await sp.evaluate(() => SATPREP_ACCOUNT.backend.currentUser().then(u => u.contacts.map(c => c.email)));
  check(!contactsLeft.includes(t1) && contactsLeft.includes(t2) && contactsLeft.includes(mum), `${tag} R5-1: only ${t1} is gone (the parent and the other tutor stay)`, contactsLeft);
  await rp.reload({ waitUntil: "load" }); await settle(rp);
  check(/Already removed/.test(await title(rp)) && !(await goText(rp)), `${tag} the remove page reloaded: Already removed`, await state(rp));
  const rp2 = await ctx.newPage();
  await rp2.goto(rmUrl, { waitUntil: "load" });
  check(await waitTitle(rp2, /has been used/) && await getLinks(rp2), `${tag} the used remove link in a new tab: used, with the way to new links`, await state(rp2));
  // ── Bug 3: "This link has been used" survives a reload ──
  for (let i = 0; i < 2; i++) { await rp2.reload({ waitUntil: "load" }); await settle(rp2); }
  const rp2R = await state(rp2);
  check(/has been used/.test(rp2R.title) && !/doesn't work/.test(rp2R.title) && await getLinks(rp2), `${tag} bug 3: "This link has been used" reloaded twice still says so`, rp2R);
  await rp2.close(); await rp.close();
  // The manage page sees the removal.
  await mp.reload({ waitUntil: "load" }); await settle(mp);
  check(!(await extra(mp)).includes(t1) && (await extra(mp)).includes(t2), `${tag} the manage page no longer lists ${t1}`);

  // ── Bug 4: Withdraw in a new tab ──
  const href = await mp.$eval('#cfExtra a.btn-danger', a => a.href);
  const wn = await ctx.newPage();
  await wn.goto(href, { waitUntil: "load" }); await settle(wn);
  const wnS = await state(wn);
  check(/from your consent settings/.test(wnS.title) && !/doesn't work/.test(wnS.title) && !wnS.go && await getLinks(wn), `${tag} bug 4: Withdraw opened in a new tab: a clear message, no delete button, the way to new links`, wnS);
  check(await wn.$eval("#cfSureRow", e => e.hidden), `${tag} bug 4: ... and no "I'm the parent" tick`);
  await layout(wn, tag, "withdraw-new-tab");
  await wn.reload({ waitUntil: "load" }); await settle(wn);
  check(/from your consent settings/.test(await title(wn)), `${tag} bug 4: the same after a reload`, await state(wn));
  await wn.close();
  await mp.click("text=Withdraw consent and delete the account");
  await mp.waitForURL(/a=revoke/, { timeout: 10000 }).catch(() => {});
  check(await waitTitle(mp, /Withdraw consent/) && /Withdraw consent and delete/.test(await goText(mp)), `${tag} Withdraw in the same tab still opens the withdraw page`, await state(mp));
  await mp.goBack({ waitUntil: "load" }); await settle(mp);
  check(/Manage your consent/.test(await title(mp)), `${tag} Back from withdraw: manage page`, await state(mp));

  // ── A fresh withdraw link: second tab refused, first tab withdraws ──
  const wa = await ctx.newPage();
  await wa.goto(fl.revoke, { waitUntil: "load" });
  check(await waitTitle(wa, /Withdraw consent/), `${tag} the emailed withdraw link: withdraw page`, await state(wa));
  const wb = await ctx.newPage();
  await wb.goto(fl.revoke, { waitUntil: "load" });
  check(await waitTitle(wb, /opened before/) && !(await goText(wb)) && await wb.$eval("#cfSureRow", e => e.hidden), `${tag} R5-1: the withdraw link in a second tab: opened before, no delete controls`, await state(wb));
  await wb.close();
  await wa.click("#cfSureRow"); await wa.click("#cfGo");
  check(await waitTitle(wa, /Account deleted/), `${tag} the first tab withdraws: Account deleted`);
  check(errors.length === 0, `${tag} no page errors`, errors.slice(0, 5));
  await browser.close();
}

(async () => {
  for (const e of ENGINES) { console.log(`\n=== ${e} ===`); try { await run(e); } catch (err) { check(false, `${e} crashed`, String(err && err.stack || err)); } }
  process.exit(L.summary() ? 1 : 0);
})();
