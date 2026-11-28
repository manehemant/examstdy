#!/usr/bin/env node
/*
 * Tester's Phase 4c retest after fix round 1 (Chrome, mock backend unless noted):
 *   withdraw   parent withdraws consent from a daily report in the mock inbox:
 *              the "I'm the parent or guardian" tick is required; the report's
 *              unsubscribe token, a tutor's token and a forged button press can't delete.
 *              Fix round 2: the US parent consents by the (fake) card check with
 *              sharing on, approves the tutor before the tutor is emailed, and
 *              after the withdrawal the student's reload clears the device
 *              ("This account was deleted", no sat-prep-* keys, no stash); the
 *              consenting parent has no Remove button in Settings
 *   lan        the app served on the machine's LAN IP with the empty config.js:
 *              "isn't set up yet", ?backend=mock&autologin=9 and the test hook do nothing
 *              (needs LAN_URL, e.g. http://192.168.1.5:5520/, served from the repo)
 *   shared2    shared computer, both accounts with their own display settings:
 *              B never uploads A's settings and gets B's own back, and vice versa
 *   guard      single tab, persistent account (real owner tag in localStorage):
 *              practice in every section, settings through the UI, test mode,
 *              a reload, an old-schema migration: no write refused, no lock
 *   race3      three tabs, rapid account switching between A, B and C
 *   signout    sign-out while a sync is in flight (slow server)
 *   closetab   a tab closed in the middle of writing / syncing
 *   node tests/p4c-retest1-test.js [scenario ...]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const YEAR = new Date().getFullYear();

async function openProfile(viewport, extra = {}) {
  const { browser } = await L.launch({ autologin: false, viewport, ...extra });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const panelOf = (page) => page.evaluate(() => {
  if (document.getElementById("authScreen").hidden) return "app";
  const p = [...document.querySelectorAll("#authScreen [data-panel]")].find(x => !x.hidden);
  return p ? p.dataset.panel : null;
});
const waitPanel = (page, name, timeout = 15000) => page.waitForFunction((n) => {
  if (n === "app") return document.getElementById("authScreen").hidden && !document.getElementById("appMain").hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !document.getElementById("authScreen").hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
async function mkUser(page, email, birthYear, country, parentEmail) {
  await page.evaluate(async (e, by, c, pe) => {
    const b = SATPREP_ACCOUNT.backend;
    await b.signInWithGoogle({ email: e });
    await b.completeProfile({ birthYear: by, country: c, grade: 9, parentEmail: pe || null });
  }, email, birthYear, country, parentEmail || null);
}
async function enter(page) {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  const ok = await waitPanel(page, "app", 20000);
  if (ok && await page.evaluate(() => !document.getElementById("onboarding").hidden || !document.getElementById("examPicker").hidden)) { await L.skipOnboarding(page); await sleep(300); }
  return ok;
}
const isLocked = (page) => page.evaluate(() => document.body.dataset.locked === "1").catch(() => null);
const waitLock = (page, timeout = 10000) => page.waitForFunction(() => document.body.dataset.locked === "1", { timeout }).then(() => true).catch(() => false);
const lockTitle = (page) => page.evaluate(() => { const p = document.querySelector('#authScreen [data-panel="notice"]'); return p && !p.hidden ? p.querySelector("[data-notice-title]").textContent : null; });
async function playSet(page, section, n, rightEvery = 2) {
  await page.click(`.section-card[data-section=${section}]`);
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < n; i++) {
    await L.answer(page, i % rightEvery === 0);
    await sleep(300);
    if (i < n - 1) { await L.next(page); await sleep(100); }
  }
  await page.click("#backBtn");
  await sleep(300);
  await L.waitScreen(page, "landing", 10000).catch(() => {});
}
const getDb = (page) => page.evaluate(() => new Promise((res, rej) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const db = r.result; const q = db.transaction("kv").objectStore("kv").get("db"); q.onsuccess = () => { res(q.result || null); db.close(); }; q.onerror = () => rej(q.error); };
  r.onerror = () => rej(r.error);
}));
const userId = (db, email) => { const u = Object.values(db.users).find(x => x.email === email); return u ? u.id : null; };
const sval = (db, email, key) => { const id = userId(db, email); const r = id && db.progress[id]; return r && r[key] ? r[key].value : null; };
const local = (page, k) => page.evaluate((key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return "unparseable"; } }, k);
const syncNow = (page) => page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(r => ({ ok: r.ok, pushed: r.pushed })));
async function signOutUI(page) {
  await page.click("#settingsBtn");
  await page.click("#acctSignOut");
  return waitPanel(page, "signin", 20000);
}
const seenAll = (s) => Object.values(s || {}).flat();
// The parent's consent from the emailed link (new tab): card check (US) or
// email plus, with the sharing opt-in ticked when share is true.
async function parentConsent(browser, url, { share = false } = {}) {
  const cp = await browser.newPage();
  await cp.goto(url, { waitUntil: "networkidle0" });
  await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  if (share) await cp.click("#cfShareRow");
  const card = /card check/i.test(await cp.$eval("#cfGo", el => el.textContent));
  if (card) {
    await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfGo")]);
    await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 }); // the fake checkout: pay
    await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfGo")]);
  } else {
    await cp.click("#cfGo");
  }
  await cp.waitForFunction(() => /Thank you/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 });
  await cp.close();
  return card;
}
// The consenting parent approves a tutor from the approval email.
async function parentApproves(browser, page, parent, tutor) {
  const ap = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === parent && /Approve a tutor/.test(m.subject) && m.text.includes(tutor));
  if (!ap) return false;
  const tp = await browser.newPage();
  await tp.goto(ap.links.find(l => /a=approve/.test(l.url)).url, { waitUntil: "networkidle0" });
  await tp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  await tp.click("#cfGo");
  await tp.waitForFunction(() => /Approved/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
  await tp.close();
  return true;
}

const scenarios = {};

// ── Withdraw consent from a report in the mock inbox ──
scenarios.withdraw = async () => {
  const T = await openProfile();
  const p = T.page;
  const kid = "wd-kid@example.com", mum = "wd-mum@example.com", tutor = "wd-tutor@example.com";
  await mkUser(p, kid, YEAR - 12, "US", mum);
  await p.goto(BASE, { waitUntil: "networkidle0" });
  check(await waitPanel(p, "consent-sent", 15000), "[withdraw] under-13: consent requested", await panelOf(p));
  const out = await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
  const req = out.find(m => m.to === mum && /confirm your child/i.test(m.subject));
  check(await parentConsent(T.browser, req.links[0].url, { share: true }), "[withdraw] US under 13: the parent consents by the card check");
  check(await enter(p), "[withdraw] student in the app after the parent confirmed");
  await p.evaluate(async (m, t) => { await SATPREP_ACCOUNT.backend.setParentContacts([m, t]); }, mum, tutor).catch(() => {});
  check(!(await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).some(m => m.to === tutor), "[withdraw] nothing to the tutor before the parent approves");
  check(await parentApproves(T.browser, p, mum, tutor), "[withdraw] the parent approves the tutor");
  const inv = (await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === tutor);
  if (inv) { const tp = await T.browser.newPage(); await tp.goto(inv.links[0].url, { waitUntil: "networkidle0" }); await tp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 }).catch(() => {}); await tp.click("#cfGo").catch(() => {}); await sleep(800); await tp.close(); }
  await playSet(p, "math", 3);
  await syncNow(p);
  // Through the UI: Settings -> Account -> Mock inbox -> Run daily report now.
  await p.click("#settingsBtn");
  await sleep(300);
  await p.click("#mockInboxSettingsBtn");
  await p.waitForSelector("#mockInbox:not([hidden])", { timeout: 5000 });
  await p.click('#mockInbox [data-mi="report"]');
  await p.waitForFunction(() => /report email/.test(document.querySelector("#mockInbox .mi-status").textContent), { timeout: 15000 }).catch(() => {});
  info("[withdraw] inbox status (today's practice; the report covers yesterday): " + await p.$eval("#mockInbox .mi-status", el => el.textContent));
  // The report covers the previous day: run it as of tomorrow.
  const sentTomorrow = await p.evaluate(async () => (await SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) })).sent);
  info("[withdraw] reports sent as of tomorrow: " + sentTomorrow);
  await sleep(500);
  const mails = await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
  // outbox() is newest first; since fix round 2 the parent also gets "Approve a tutor" mail.
  const rep = mails.filter(m => m.to === mum && /daily report/i.test(m.subject))[0];
  const repT = mails.filter(m => m.to === tutor && /daily report/i.test(m.subject))[0];
  check(!!rep, "[withdraw] parent got a daily report", mails.map(m => m.to + ": " + m.subject));
  if (!rep) { await T.browser.close(); return; }
  info("[withdraw] parent report links: " + JSON.stringify(rep.links.map(l => l.label + " " + l.url.replace(/^.*confirm\.html/, "confirm.html"))));
  const tok = (u) => { const x = new URL(u); return new URLSearchParams(x.hash.slice(1)).get("t") || x.searchParams.get("t"); };
  const unsub = rep.links.find(l => /a=unsubscribe/.test(l.url));
  const revoke = rep.links.find(l => /a=revoke/.test(l.url));
  check(!!unsub && !!revoke && tok(unsub.url) !== tok(revoke.url), "[withdraw] report: unsubscribe and withdraw links have different tokens");
  if (repT) check(!repT.links.some(l => /a=revoke/.test(l.url)), "[withdraw] tutor's report has no withdraw link", repT.links.map(l => l.url));
  else info("[withdraw] no tutor report found: " + JSON.stringify(mails.filter(m => m.to === tutor).map(m => m.subject)));
  const exists = async () => !!userId(await getDb(p), kid);
  // 1. The unsubscribe token used as a withdraw link.
  const fake = await T.browser.newPage();
  const flog = L.instrument(fake);
  await fake.goto(BASE + "confirm.html?a=revoke&t=" + tok(unsub.url), { waitUntil: "networkidle0" });
  await sleep(800);
  const fState = await fake.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, go: !document.getElementById("cfGo").hidden }));
  info("[withdraw] revoke with the unsubscribe token: " + JSON.stringify(fState));
  check(!fState.go, "[withdraw] the unsubscribe token on a withdraw page offers no delete button", fState);
  const direct = await fake.evaluate(async (t) => { try { return await SATPREP_BACKEND.create().confirmLink("revoke", t, false); } catch (e) { return { err: e.code }; } }, tok(unsub.url));
  check(await exists(), "[withdraw] the unsubscribe token can't delete the account (direct call too)", direct);
  if (repT) {
    const tt = repT.links.find(l => /a=unsubscribe/.test(l.url));
    if (tt) { const d2 = await fake.evaluate(async (t) => { try { return await SATPREP_BACKEND.create().confirmLink("revoke", t, false); } catch (e) { return { err: e.code }; } }, tok(tt.url)); check(await exists(), "[withdraw] the tutor's token can't delete the account", d2); }
  }
  // 2. Unsubscribing only unsubscribes.
  await fake.goto(unsub.url, { waitUntil: "networkidle0" });
  await fake.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  check(await fake.evaluate(() => document.getElementById("cfSureRow").hidden), "[withdraw] unsubscribe page: no tick, not a delete");
  await fake.click("#cfGo");
  await fake.waitForFunction(() => /Done/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
  check(await exists(), "[withdraw] unsubscribing doesn't delete the account");
  await fake.close();
  // 3. The real withdraw link, opened from the inbox (new tab, like a parent).
  await p.evaluate(() => SATPREP_ACCOUNT.openInbox());
  await sleep(500);
  const newTab = new Promise(r => T.browser.once("targetcreated", t => r(t.page())));
  const clicked = await p.evaluate(() => { const a = [...document.querySelectorAll("#mockInbox .mi-link")].reverse().find(x => /a=revoke/.test(x.href)); if (!a) return false; a.click(); return true; });
  check(clicked, "[withdraw] the withdraw link is in the mock inbox");
  const wp = await newTab;
  const wlog = L.instrument(wp);
  await wp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  const st0 = await wp.evaluate(() => ({ disabled: document.getElementById("cfGo").disabled, tick: !document.getElementById("cfSureRow").hidden, checked: document.getElementById("cfSure").checked, title: document.getElementById("cfTitle").textContent }));
  check(st0.disabled && st0.tick && !st0.checked, "[withdraw] delete button disabled until the parent ticks the box", st0);
  await L.shot(wp, "p4c-r1-withdraw-1280");
  await wp.setViewport({ width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await sleep(300);
  const rep360 = await L.overflowReport(wp);
  check(rep360.scrollWidth <= rep360.vw + 1, "[withdraw] withdraw page at 360x640: no horizontal scroll", { sw: rep360.scrollWidth, off: rep360.offenders.slice(0, 3) });
  const tickBox = await wp.evaluate(() => { const r = document.getElementById("cfSureRow").getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width) }; });
  info("[withdraw] tick row at 360: " + JSON.stringify(tickBox));
  await L.shot(wp, "p4c-r1-withdraw-360");
  await wp.setViewport({ width: 1280, height: 800 });
  // Press the disabled button, then force it enabled and press without the tick.
  await wp.click("#cfGo").catch(() => {});
  await wp.evaluate(() => { document.getElementById("cfGo").disabled = false; document.getElementById("cfGo").click(); });
  await sleep(800);
  check(await exists(), "[withdraw] without the tick nothing is deleted (also with the button forced enabled)");
  // Tick, untick: disabled again.
  await wp.click("#cfSureRow");
  const afterTick = await wp.evaluate(() => ({ checked: document.getElementById("cfSure").checked, disabled: document.getElementById("cfGo").disabled }));
  check(afterTick.checked && !afterTick.disabled, "[withdraw] ticking (clicking the row) enables the button", afterTick);
  await wp.click("#cfSureRow");
  check(await wp.evaluate(() => document.getElementById("cfGo").disabled), "[withdraw] unticking disables it again");
  await wp.click("#cfSureRow");
  await wp.click("#cfGo");
  await wp.waitForFunction(() => /deleted/i.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
  check(/deleted/i.test(await wp.$eval("#cfTitle", el => el.textContent)), "[withdraw] with the tick: account deleted", await wp.$eval("#cfTitle", el => el.textContent));
  check(!(await exists()), "[withdraw] the account is gone from the (mock) server");
  await wp.reload({ waitUntil: "networkidle0" });
  await sleep(600);
  info("[withdraw] withdraw link opened again: " + await wp.$eval("#cfTitle", el => el.textContent));
  check(wlog.errors.length === 0 && flog.errors.length === 0, "[withdraw] no page errors on confirm.html", wlog.errors.concat(flog.errors));
  // The student's open tab: on reload the device forgets the deleted account.
  await p.bringToFront();
  const kidId = await p.evaluate(() => localStorage.getItem("satprep:owner"));
  await p.reload({ waitUntil: "networkidle0" });
  await sleep(1500);
  const after = await p.evaluate((id) => ({
    keys: Object.keys(localStorage).filter(k => k.startsWith("sat-prep-")),
    owner: localStorage.getItem("satprep:owner"),
    stash: localStorage.getItem("satprep:stash:" + id),
    sync: Object.keys(localStorage).filter(k => k.startsWith("satprep:sync:" + id)),
    account: localStorage.getItem("satprep:account"),
    title: (() => { const n = document.querySelector('#authScreen [data-panel="notice"]'); return n && !n.hidden ? n.querySelector("[data-notice-title]").textContent : null; })(),
  }), kidId);
  info("[withdraw] student's tab after the account was deleted and reloaded: panel " + await panelOf(p) + "; " + JSON.stringify(after));
  check(after.title === "This account was deleted", "[withdraw] the student's next load says the account was deleted", after.title);
  check(after.keys.length === 0 && after.owner === "-" && after.stash === null && after.sync.length === 0 && after.account === null,
    "[withdraw] the deleted account's progress, sync state and owner tag are cleared, not stashed under a dead id", after);
  await T.browser.close();

  // The student removes the consenting parent in Settings -> Account. What happens
  // to the parent's withdraw link from an earlier report?
  const U = await openProfile();
  const q = U.page;
  const kid2 = "wd2-kid@example.com", mum2 = "wd2-mum@example.com";
  await mkUser(q, kid2, YEAR - 12, "US", mum2);
  await q.goto(BASE, { waitUntil: "networkidle0" });
  await waitPanel(q, "consent-sent", 15000);
  const req2 = (await q.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => m.to === mum2 && /confirm your child/i.test(m.subject));
  await parentConsent(U.browser, req2.links[0].url);
  await enter(q);
  await playSet(q, "math", 2);
  await syncNow(q);
  await q.evaluate(async () => SATPREP_ACCOUNT.backend.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) }));
  const rep2 = (await q.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).filter(m => m.to === mum2 && /daily report/i.test(m.subject)).pop();
  const wl = rep2 && rep2.links.find(l => /a=revoke/.test(l.url));
  check(!!wl, "[withdraw-removed] parent's report has a withdraw link");
  await q.click("#settingsBtn");
  await sleep(400);
  const removable = await q.evaluate(() => { const li = [...document.querySelectorAll("#acctContacts li")].find(x => /\(parent\)/.test(x.textContent)); const b = li && li.querySelector("[data-remove]"); return b ? { disabled: b.disabled, text: li.textContent.trim() } : null; });
  info("[withdraw-removed] parent row in Settings: " + JSON.stringify(removable));
  const lockText = await q.evaluate(() => { const li = [...document.querySelectorAll("#acctContacts li")].find(x => /\(parent\)/.test(x.textContent)); return li ? li.textContent : null; });
  check(!removable && /Consenting parent; can be changed only by the parent/.test(lockText || ""), "[withdraw-removed] no Remove button for the consenting parent; the lock text instead", lockText);
  // The server refuses too, whatever list the student sends.
  const srv = await q.evaluate(async () => (await SATPREP_ACCOUNT.backend.setParentContacts([])).map(c => c.kind));
  check(srv.includes("parent"), "[withdraw-removed] set-contacts with an empty list keeps the parent", srv);
  if (removable && !removable.disabled) {
    await q.evaluate(() => { const li = [...document.querySelectorAll("#acctContacts li")].find(x => /\(parent\)/.test(x.textContent)); li.querySelector("[data-remove]").click(); });
    await sleep(1500);
  }
  const contactsNow = await q.evaluate(async () => (await SATPREP_ACCOUNT.backend.currentUser()).contacts.map(c => c.email + ":" + c.kind));
  info("[withdraw-removed] contacts after pressing Remove on the parent: " + JSON.stringify(contactsNow));
  check(contactsNow.some(c => c.startsWith(mum2)), "[withdraw-removed] an under-13 student can't remove the parent who gave consent", contactsNow);
  if (wl) {
    const w2 = await U.browser.newPage();
    await w2.goto(wl.url, { waitUntil: "networkidle0" });
    await sleep(800);
    const s2 = await w2.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, text: document.getElementById("cfText").textContent, go: !document.getElementById("cfGo").hidden }));
    info("[withdraw-removed] parent opens the earlier withdraw link: " + JSON.stringify(s2));
    const exists2 = !!userId(await getDb(w2), kid2);
    check(s2.go || !exists2, "[withdraw-removed] the parent's earlier withdraw link still withdraws (or tells the truth)", { page: s2, accountStillExists: exists2 });
    await L.shot(w2, "p4c-r1-withdraw-after-parent-removed");
  }
  await U.browser.close();
};

// ── LAN IP with the empty config.js ──
scenarios.lan = async () => {
  const LAN = process.env.LAN_URL;
  if (!LAN) { check(false, "[lan] LAN_URL not set"); return; }
  for (const [suffix, hook] of [["", false], ["?backend=mock&autologin=9", false], ["?backend=mock&autologin=9&persist=1", false], ["", true]]) {
    const { browser } = await L.launch({ autologin: hook ? true : false, viewport: { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
    const p = await browser.newPage();
    const log = L.instrument(p);
    await p.goto(LAN + suffix, { waitUntil: "networkidle0" });
    await sleep(800);
    const st = await p.evaluate(() => {
      const n = document.querySelector('#authScreen [data-panel="notice"]');
      return { kind: window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.backend && SATPREP_ACCOUNT.backend.kind, title: n && !n.hidden ? n.querySelector("[data-notice-title]").textContent : null,
        appHidden: document.getElementById("appMain").hidden, mockBtn: !!document.getElementById("mockInboxBtn"), session: localStorage.getItem("satprep:mock-session"),
        keys: Object.keys(localStorage), idb: null };
    });
    const tag = `[lan ${suffix || "plain"}${hook ? " +test hook" : ""}]`;
    check(st.kind === "unconfigured" && /isn't set up yet/.test(st.title || "") && st.appHidden, `${tag} "ExamStdy isn't set up yet", no app`, st);
    check(!st.mockBtn && !st.session, `${tag} no mock inbox, no mock session`, st);
    const rep = await L.overflowReport(p);
    check(rep.scrollWidth <= rep.vw + 1, `${tag} 360x640: no horizontal scroll`);
    const dbs = await p.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map(d => d.name) : []));
    check(!dbs.includes("satprep-mock"), `${tag} no mock database created`, dbs);
    check(log.errors.length === 0, `${tag} no page errors`, log.errors);
    if (!suffix && !hook) await L.shot(p, "p4c-r1-lan-not-set-up-360");
    await browser.close();
  }
  // confirm.html on the LAN copy.
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  const log = L.instrument(p);
  await p.goto(LAN + "confirm.html?a=revoke&t=" + "a".repeat(48), { waitUntil: "networkidle0" });
  await sleep(800);
  const t = await p.$eval("#cfTitle", el => el.textContent);
  check(/isn't set up/.test(t) && await p.evaluate(() => document.getElementById("cfGo").hidden), "[lan] confirm.html: \"isn't set up here\", no button", t);
  await p.goto(LAN + "confirm.html?a=consent&t=x&backend=mock", { waitUntil: "networkidle0" });
  await sleep(500);
  info("[lan] confirm.html?backend=mock: " + await p.$eval("#cfTitle", el => el.textContent));
  check(log.errors.length === 0, "[lan] confirm.html: no page errors", log.errors);
  await browser.close();
};

// ── Shared computer, both accounts with their own settings ──
async function setTheme(page, theme, size) {
  await page.click("#settingsBtn");
  await sleep(300);
  await page.click(`#settingsForm label:has(input[name=theme][value=${theme}])`);
  await sleep(150);
  await page.click(`#settingsForm label:has(input[name=fontSize][value=${size}])`);
  await sleep(150);
  await page.click("#settingsClose");
  await sleep(200);
}
const shown = (page) => page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), size: document.documentElement.getAttribute("data-font-size") }));
scenarios.shared2 = async () => {
  const T = await openProfile();
  const p = T.page;
  const A = "sh2-a@example.com", Bm = "sh2-b@example.com";
  // B first, with light / small.
  await mkUser(p, Bm, YEAR - 30, "US");
  check(await enter(p), "[shared2] B in");
  await setTheme(p, "light", "s");
  await playSet(p, "math", 2);
  await syncNow(p);
  check(JSON.stringify(sval(await getDb(p), Bm, "sat-prep-settings")) === JSON.stringify({ theme: "light", fontSize: "s" }), "[shared2] B's settings (light, small) on B's account", sval(await getDb(p), Bm, "sat-prep-settings"));
  check(await signOutUI(p), "[shared2] B signed out");
  // A with dark / large.
  await mkUser(p, A, YEAR - 30, "US");
  check(await enter(p), "[shared2] A in");
  const aFirst = await local(p, "sat-prep-settings");
  info("[shared2] A's first view: device settings " + JSON.stringify(aFirst) + ", shown " + JSON.stringify(await shown(p)));
  await sleep(3000);
  await syncNow(p);
  const aSrv0 = sval(await getDb(p), A, "sat-prep-settings");
  check(JSON.stringify(aSrv0) !== JSON.stringify({ theme: "light", fontSize: "s" }), "[shared2] B's settings left on the device aren't uploaded into A's new account", aSrv0);
  await setTheme(p, "dark", "l");
  await syncNow(p);
  check(JSON.stringify(sval(await getDb(p), A, "sat-prep-settings")) === JSON.stringify({ theme: "dark", fontSize: "l" }), "[shared2] A's own change uploads to A", sval(await getDb(p), A, "sat-prep-settings"));
  check(await signOutUI(p), "[shared2] A signed out");
  // B again: B's settings come back, A's aren't uploaded into B.
  await p.evaluate(async (e) => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: e }); }, Bm);
  check(await enter(p), "[shared2] B in again");
  await sleep(2500);
  await syncNow(p);
  await sleep(500);
  const bLocal = await local(p, "sat-prep-settings");
  const bSrv = sval(await getDb(p), Bm, "sat-prep-settings");
  check(JSON.stringify(bSrv) === JSON.stringify({ theme: "light", fontSize: "s" }), "[shared2] B's account still has B's settings (A's not uploaded)", bSrv);
  check(JSON.stringify(bLocal) === JSON.stringify({ theme: "light", fontSize: "s" }), "[shared2] B gets B's own settings on the device", bLocal);
  await p.reload({ waitUntil: "networkidle0" });
  await waitPanel(p, "app");
  check(JSON.stringify(await shown(p)) === JSON.stringify({ theme: "light", size: "s" }), "[shared2] B's settings are what's shown", await shown(p));
  await L.shot(p, "p4c-r1-shared2-B");
  check(await signOutUI(p), "[shared2] B signed out again");
  await p.evaluate(async (e) => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: e }); }, A);
  check(await enter(p), "[shared2] A in again");
  await sleep(2500);
  check(JSON.stringify(await local(p, "sat-prep-settings")) === JSON.stringify({ theme: "dark", fontSize: "l" }), "[shared2] A gets A's settings back", await local(p, "sat-prep-settings"));
  check(JSON.stringify(sval(await getDb(p), A, "sat-prep-settings")) === JSON.stringify({ theme: "dark", fontSize: "l" }), "[shared2] A's account unchanged", sval(await getDb(p), A, "sat-prep-settings"));
  check(T.log.errors.length === 0, "[shared2] no page errors", T.log.errors);
  await T.browser.close();
};

// ── Single tab, persistent account: the write guard must never refuse ──
scenarios.guard = async () => {
  const T = await openProfile();
  const p = T.page;
  // An old (pre-accounts) device: schema 1 data, then the first sign-in.
  const READING = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data/v4/reading.json"), "utf8")).questions;
  await p.evaluate((ids) => {
    localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 5, correct: 3 }));
    localStorage.setItem("sat-prep-seen", JSON.stringify({ reading: ids, writing: [], math: [] }));
    // Phase 1 index IDs ("math-5"): the schema 1 -> 6 migration maps them.
    localStorage.setItem("sat-prep-mistakes", JSON.stringify({ "linear-equations": [{ id: "math-5", timesMissed: 2, timesFixed: 0 }] }));
  }, READING.slice(0, 3).map(q => q.id));
  await mkUser(p, "guard@example.com", YEAR - 30, "US");
  check(await enter(p), "[guard] signed in on a device with old progress");
  await sleep(4000);
  const schema = await p.evaluate(() => localStorage.getItem("sat-prep-schema"));
  const mig = await local(p, "sat-prep-mistakes");
  info("[guard] mistakes after migration: " + JSON.stringify(mig));
  check(schema === "6" && !JSON.stringify(mig).includes('"math-5"') && Object.values(mig || {}).flat().length === 1, "[guard] old-ID migration ran and saved (schema 6, the weak spot mapped to its new ID)", { schema, mig });
  check(!(await isLocked(p)), "[guard] migration: not locked");
  info("[guard] schema after migrations: " + schema + "; stats " + JSON.stringify(await local(p, "sat-prep-stats")));
  check((await local(p, "sat-prep-stats") || {}).total >= 5, "[guard] old progress kept through the migration");
  const owner = await p.evaluate(() => localStorage.getItem("satprep:owner"));
  check(owner && owner !== "-", "[guard] owner tag set (persistent account)", owner);
  for (const s of ["rw", "math"]) await playSet(p, s, 4);
  check(!(await isLocked(p)), "[guard] practice: not locked");
  const st1 = await local(p, "sat-prep-stats");
  check(st1.total >= 13, "[guard] practice answers saved", st1);
  await setTheme(p, "dark", "l");
  check(JSON.stringify(await local(p, "sat-prep-settings")) === JSON.stringify({ theme: "dark", fontSize: "l" }), "[guard] settings saved through the UI");
  // Goal, plan: written by the app.
  await p.evaluate(() => { localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: 20 })); });
  check(/20/.test(await p.evaluate(() => localStorage.getItem("sat-prep-goal"))), "[guard] goal saved");
  // Test mode: start a practice test, answer a few, leave.
  const tbtn = await p.$("#ftStart");
  if (tbtn) {
    await tbtn.click();
    await sleep(800);
    await p.waitForSelector("#tiStart", { visible: true, timeout: 10000 }).then(() => p.click("#tiStart")).catch(() => info("[guard] no #tiStart"));
    await sleep(1500);
    info("[guard] test mode screen: " + JSON.stringify(await L.screen(p)));
    const before = await p.evaluate(() => Object.keys(localStorage).filter(k => /test/i.test(k)).join(","));
    for (let i = 0; i < 3; i++) {
      const ok = await p.evaluate(() => { const o = document.querySelectorAll("#options .option"); if (!o.length) return false; o[0].click(); return true; });
      if (!ok) break;
      await sleep(150);
      await p.evaluate(() => { const n = document.getElementById("nextBtn"); if (n && !n.hidden && !n.disabled) n.click(); else { const s = document.getElementById("submitBtn"); if (s && !s.disabled) s.click(); } });
      await sleep(250);
    }
    info("[guard] test keys: before " + before + "; after " + (await p.evaluate(() => Object.keys(localStorage).filter(k => /test/i.test(k)).join(","))));
    const ft = await p.evaluate(() => localStorage.getItem("sat-prep-fulltest") || "");
    check(ft.length > 10, "[guard] test mode: the test in progress is saved", ft.slice(0, 80));
    await p.click("#backBtn").catch(() => {});
    await sleep(800);
  } else info("[guard] no test-mode start button found by selector");
  check(!(await isLocked(p)), "[guard] test mode: not locked");
  await p.reload({ waitUntil: "networkidle0" });
  check(await waitPanel(p, "app", 20000), "[guard] reload opens the app");
  check((await local(p, "sat-prep-stats")).total >= st1.total && JSON.stringify(await local(p, "sat-prep-settings")) === JSON.stringify({ theme: "dark", fontSize: "l" }), "[guard] reload keeps progress and settings");
  await p.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(500);
  await syncNow(p);
  check(!(await isLocked(p)), "[guard] after reload, focus and sync: not locked");
  check(T.log.errors.length === 0, "[guard] no page errors", T.log.errors);
  await T.browser.close();
};

// ── Three tabs, rapid account switching ──
scenarios.race3 = async () => {
  const T = await openProfile();
  const p1 = T.page;
  const emails = ["r3-a@example.com", "r3-b@example.com", "r3-c@example.com"];
  // Each account with distinct progress on the server.
  const marks = {};
  for (const e of emails) {
    await mkUser(p1, e, YEAR - 30, "US");
    check(await enter(p1), `[race3] ${e} set up`);
    await playSet(p1, e.includes("-a@") ? "math" : "rw", 3);
    await syncNow(p1);
    marks[e] = seenAll(await local(p1, "sat-prep-seen"));
    check(await signOutUI(p1), `[race3] ${e} signed out`);
  }
  // A in all three tabs.
  await p1.evaluate(async (e) => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: e }); }, emails[0]);
  check(await enter(p1), "[race3] A in tab 1");
  const tabs = [p1];
  for (let i = 0; i < 2; i++) { const pg = await T.browser.newPage(); L.instrument(pg); check(await enter(pg), `[race3] tab ${i + 2} opens as A`); tabs.push(pg); }
  // Tab 1 keeps practising while tabs 2 and 3 switch accounts quickly.
  // Tab 1 is a background tab now: CDP mouse clicks wait for rendering that a
  // hidden tab doesn't do, so its answers are given by in-page JS (with timeouts).
  await p1.bringToFront();
  await p1.click(".section-card[data-section=math]");
  await L.waitScreen(p1, "quiz");
  await tabs[1].bringToFront();
  const practising = (async () => {
    const times = [];
    for (let i = 0; i < 8; i++) {
      const t0 = Date.now();
      const r = await Promise.race([p1.evaluate(() => {
        const nb = document.getElementById("nextBtn"); if (nb && !nb.hidden) nb.click();
        const q = currentQuestions[currentIndex];
        if (!q._spr) document.querySelectorAll("#options .option")[(q.correct + 1) % q.options.length].click();
        else { const inp = document.getElementById("sprInput"); inp.value = "999"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
        document.getElementById("submitBtn").click();
        return document.body.dataset.locked === "1" ? "locked" : "ok";
      }).catch(e => "err " + e.message.slice(0, 40)), new Promise(r => setTimeout(() => r("TIMEOUT"), 15000))]);
      times.push(r + "/" + (Date.now() - t0) + "ms");
      await sleep(250);
    }
    return times.join(" ");
  })();
  const switchTo = async (pg, e) => {
    await pg.evaluate(async (em) => { const b = SATPREP_ACCOUNT.backend; await b.signOut().catch(() => {}); await b.signInWithGoogle({ email: em }); }, e).catch(() => {});
    await pg.goto(BASE, { waitUntil: "domcontentloaded" }).catch(() => {});
  };
  await Promise.all([switchTo(tabs[1], emails[1]), switchTo(tabs[2], emails[2])]);
  await sleep(300);
  await Promise.all([switchTo(tabs[2], emails[0]), switchTo(tabs[1], emails[2])]);
  await sleep(300);
  await switchTo(tabs[1], emails[1]);
  const perr = await practising;
  info("[race3] tab 1 answering (wrong) during the switches: " + perr);
  check(!/TIMEOUT/.test(perr), "[race3] tab 1 stays responsive through the switches", perr);
  await sleep(6000);
  const states = [];
  for (const [i, pg] of tabs.entries()) states.push({ tab: i + 1, locked: await isLocked(pg), title: await lockTitle(pg), panel: await panelOf(pg).catch(() => null), email: await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem("satprep:account")).email; } catch (_) { return null; } }) });
  info("[race3] tabs: " + JSON.stringify(states));
  const owner = await p1.evaluate(() => localStorage.getItem("satprep:owner"));
  const db = await getDb(p1);
  const idOf = (e) => userId(db, e);
  const ownerEmail = emails.find(e => idOf(e) === owner) || owner;
  info("[race3] device owner tag now: " + ownerEmail);
  // At most one account is "open" (not locked, in the app) and it is the owner.
  const open = states.filter(s => s.panel === "app" && !s.locked);
  check(open.every(s => s.email === ownerEmail), "[race3] every unlocked tab in the app belongs to the device's owner", { open, ownerEmail });
  // Make every unlocked tab sync, then check no account received another's seen questions.
  for (const pg of tabs) { if (!(await isLocked(pg)) && await panelOf(pg) === "app") await syncNow(pg).catch(() => {}); }
  await sleep(1500);
  const db2 = await getDb(p1);
  for (const e of emails) {
    const seen = seenAll(sval(db2, e, "sat-prep-seen"));
    const foreign = emails.filter(o => o !== e).flatMap(o => marks[o].filter(id => !marks[e].includes(id) && seen.includes(id)));
    check(foreign.length === 0, `[race3] ${e}: no other account's seen questions on the server`, { foreign: foreign.length });
    const lost = marks[e].filter(id => !seen.includes(id));
    check(lost.length === 0, `[race3] ${e}: own progress intact`, { lost: lost.length });
  }
  // Reload every tab: each opens as the owner, unlocked.
  for (const pg of tabs) await pg.goto(BASE, { waitUntil: "networkidle0" });
  await sleep(1500);
  const after = [];
  for (const pg of tabs) after.push({ locked: await isLocked(pg), panel: await panelOf(pg), email: await pg.evaluate(() => document.getElementById("acctEmail") && document.getElementById("acctEmail").textContent) });
  info("[race3] after reloading all: " + JSON.stringify(after));
  check(after.every(s => !s.locked) && new Set(after.map(s => s.email)).size === 1, "[race3] after reloading, all three tabs agree on one account, none locked", after);
  await T.browser.close();
};

// ── Sign-out while a sync is in flight ──
scenarios.signout = async () => {
  const T = await openProfile();
  const p = T.page;
  await mkUser(p, "so-a@example.com", YEAR - 30, "US");
  check(await enter(p), "[signout] A in");
  await playSet(p, "math", 2);
  await syncNow(p);
  // Every saveProgress now takes 3 s.
  await p.evaluate(() => { const b = SATPREP_ACCOUNT.backend; const s = b.saveProgress.bind(b); b.saveProgress = async (...a) => { await new Promise(r => setTimeout(r, 3000)); return s(...a); }; });
  await playSet(p, "rw", 3);
  const sync = p.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(r => ({ ok: r.ok }), e => ({ err: String(e) }))).catch(e => ({ navigated: String(e.message).slice(0, 60) }));
  await sleep(500);
  const st = await p.evaluate(() => SATPREP_ACCOUNT.engine.status().state);
  info("[signout] engine state when signing out: " + st);
  await p.click("#settingsBtn"); await p.click("#acctSignOut");
  check(await waitPanel(p, "signin", 30000), "[signout] sign-out completes during an in-flight sync");
  await sync.catch(() => {});
  const left = await p.evaluate(() => ({ keys: Object.keys(localStorage).filter(k => k.startsWith("sat-prep-") || k.startsWith("satprep:stash:")), owner: localStorage.getItem("satprep:owner") }));
  info("[signout] device after: " + JSON.stringify(left));
  const db = await getDb(p);
  const srv = sval(db, "so-a@example.com", "sat-prep-stats");
  const stash = left.keys.find(k => k.startsWith("satprep:stash:"));
  check((srv && srv.total === 5) || !!stash, "[signout] the 3 answers before sign-out are on the server or set aside for A", { server: srv && srv.total, stash });
  // B signs in right away: nothing of A's.
  await mkUser(p, "so-b@example.com", YEAR - 30, "US");
  check(await enter(p), "[signout] B in");
  await sleep(4000);
  await syncNow(p);
  const bStats = sval(await getDb(p), "so-b@example.com", "sat-prep-stats");
  check(!bStats || !bStats.total, "[signout] B's account has none of A's answers", bStats);
  check(!(await local(p, "sat-prep-stats")) || !(await local(p, "sat-prep-stats")).total, "[signout] B's device starts clean");
  // A again: everything back.
  await signOutUI(p);
  await p.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "so-a@example.com" }); });
  check(await enter(p), "[signout] A in again");
  await sleep(2000);
  check((await local(p, "sat-prep-stats")).total === 5, "[signout] A has all 5 answers back", await local(p, "sat-prep-stats"));
  check(T.log.errors.length === 0, "[signout] no page errors", T.log.errors);
  await T.browser.close();
};

// ── A tab closed in the middle of writing / syncing ──
scenarios.closetab = async () => {
  const T = await openProfile();
  const p1 = T.page;
  await mkUser(p1, "ct@example.com", YEAR - 30, "US");
  check(await enter(p1), "[closetab] signed in");
  await playSet(p1, "math", 2);
  await syncNow(p1);
  const p2 = await T.browser.newPage();
  L.instrument(p2);
  check(await enter(p2), "[closetab] tab 2 opens");
  // Slow server in tab 2, practise, start a sync, close the tab mid-sync.
  await p2.evaluate(() => { const b = SATPREP_ACCOUNT.backend; const s = b.saveProgress.bind(b); b.saveProgress = async (...a) => { await new Promise(r => setTimeout(r, 2000)); return s(...a); }; });
  await p2.click(".section-card[data-section=rw]");
  await L.waitScreen(p2, "quiz");
  await L.answer(p2, true);
  await sleep(200);
  p2.evaluate(() => SATPREP_ACCOUNT.engine.syncNow()).catch(() => {});
  await sleep(300);
  await p2.close({ runBeforeUnload: true });
  await sleep(500);
  // Tab 1 carries on.
  await p1.bringToFront();
  await p1.evaluate(() => { window.dispatchEvent(new Event("focus")); });
  await sleep(500);
  check(!(await isLocked(p1)), "[closetab] tab 1 isn't locked by tab 2 closing");
  const st = await local(p1, "sat-prep-stats");
  check(st && st.total === 3, "[closetab] tab 2's answer is in the device's progress", st);
  await syncNow(p1);
  await sleep(800);
  const srv = sval(await getDb(p1), "ct@example.com", "sat-prep-stats");
  check(srv && srv.total === 3, "[closetab] tab 1's sync uploads it", srv);
  // Close a tab during a burst of writes (the hook writes many keys at once).
  const p3 = await T.browser.newPage();
  L.instrument(p3);
  await enter(p3);
  p3.evaluate(() => { for (let i = 0; i < 400; i++) localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: i })); }).catch(() => {});
  await p3.close();
  await p1.reload({ waitUntil: "networkidle0" });
  check(await waitPanel(p1, "app", 20000), "[closetab] after a tab closed mid-write, the app reopens");
  const goal = await p1.evaluate(() => localStorage.getItem("sat-prep-goal"));
  check(goal === null || !!JSON.parse(goal), "[closetab] the half-written key is valid JSON", goal);
  check(!(await isLocked(p1)), "[closetab] not locked");
  check(T.log.errors.length === 0, "[closetab] no page errors", T.log.errors);
  await T.browser.close();
};

(async () => {
  const want = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    console.log("\n== " + name + " ==");
    try { await fn(); } catch (e) { check(false, name + " crashed", String(e && e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
