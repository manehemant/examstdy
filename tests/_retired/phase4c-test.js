#!/usr/bin/env node
/*
 * Phase 4c end to end, in Chrome, against the mock backend (no autologin):
 * sign-up and email confirmation, first-sign-in upload of progress that was
 * already on the device, practice and sync, offline then online, parent/tutor
 * emails and the daily report, export, sign-out and sign-in again, the
 * under-consent-age student with parental confirmation, password reset, email
 * link and Google (mock) sign-ins, account deletion, and layout at desktop
 * 1280x800 and phone 390x844 (plus 360px).
 * Serve the repo first:  python3 -m http.server 5500 --bind 127.0.0.1
 *   node tests/phase4c-test.js [desktop|phone|consent|recovery]
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const YEAR = new Date().getFullYear();
const VIEWPORTS = { desktop: { width: 1280, height: 800 }, phone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };

async function open(viewport) {
  const { browser } = await L.launch({ autologin: false, viewport });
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
  if (n === "app") return (document.getElementById("authScreen") || {}).hidden && !(document.getElementById("appMain") || { hidden: true }).hidden && typeof showScreen === "function";
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !(document.getElementById("authScreen") || {}).hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    // One-step sign-up (landing release, 2026-11-29): the sign-up panel has no birth year, country or grade.
    if (panel === "signup" && ["birthYear", "country", "grade"].includes(name)) continue;
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] .auth-submit`);
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
async function mailLink(page, to, subjectRe) {
  for (let i = 0; i < 20; i++) {
    const mails = await outbox(page);
    const m = mails.find(x => x.to === to && new RegExp(subjectRe).test(x.subject));
    if (m) return m.links[0].url;
    await sleep(150);
  }
  return null;
}
const serverKeys = (page) => page.evaluate(async () => (await SATPREP_ACCOUNT.backend.loadProgress({})).rows.map(r => r.key).sort());
const serverRow = (page, key) => page.evaluate(async (k) => { const r = (await SATPREP_ACCOUNT.backend.loadProgress({})).rows.find(x => x.key === k); return r ? r.value : null; }, key);
const syncNow = (page) => page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(r => ({ ok: r.ok, pushed: r.pushed, applied: r.applied })));
const syncStatus = (page) => page.evaluate(() => SATPREP_ACCOUNT.engine.status());

async function playSet(page, section, n) {
  await page.click(`.section-card[data-section=${section}]`);
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < n; i++) {
    await L.answer(page, i % 2 === 0);
    await sleep(450);
    if (i < n - 1) { await L.next(page); await sleep(150); }
  }
}

// Fix round 3 (F2, neutral age screen): the sign-up form has no parent field;
// a student who needs consent is asked for the parent's email on the
// "consent" panel once the account (and its birth year) exists (askParent).
async function signUp(page, { email, password = "correct-horse-1", birthYear, country, grade = "9" }) {
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  await fill(page, "signup", { email, password, grade, birthYear, country });
  await submit(page, "signup");
  return waitPanel(page, "check-email");
}
async function askParent(page, parentEmail) {
  if (!(await waitPanel(page, "consent"))) return false;
  await fill(page, "consent", { parentEmail });
  await submit(page, "consent");
  return waitPanel(page, "consent-sent");
}
async function confirmEmail(page, email) {
  const link = await mailLink(page, email, "Confirm your ExamStdy email");
  if (!link) return false;
  await page.goto(link, { waitUntil: "networkidle0" });
  return true;
}

function layoutChecks(tag, rep) {
  check(rep.scrollWidth <= rep.vw + 1, `${tag}: no horizontal scroll`, { vw: rep.vw, sw: rep.scrollWidth, offenders: rep.offenders.slice(0, 5) });
  check(rep.offenders.length === 0, `${tag}: nothing wider than the screen`, rep.offenders.slice(0, 5));
  if (rep.vw < 768) check(rep.smallTargets.length === 0, `${tag}: tap targets at least 44px`, rep.smallTargets.slice(0, 6));
}

const scenarios = {};

// ── Adult: sign-up, first-sign-in upload, sync, offline, settings, export, sign-out ──
scenarios.desktop = async (vpName = "desktop") => {
  const tag = "[" + vpName + "]";
  const { browser, page, log } = await open(VIEWPORTS[vpName]);
  check(await panelOf(page) === "signin", `${tag} signed out: sign-in screen, app hidden`, await panelOf(page));
  check(await page.evaluate(() => typeof showScreen === "undefined" && document.getElementById("appMain").hidden), `${tag} app scripts not loaded before sign-in`);
  check(await page.evaluate(() => !document.getElementById("authDemo").hidden && !!document.getElementById("mockInboxBtn")), `${tag} demo-mode note and mock inbox shown`);
  await L.shot(page, `p4c-${vpName}-signin`);
  layoutChecks(`${tag} sign-in`, await L.overflowReport(page));

  // Progress from before accounts existed, on this device.
  const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });
  await page.evaluate((day) => {
    localStorage.setItem("sat-prep-profile", JSON.stringify({ test: "psat89", onboarded: true }));
    localStorage.setItem("sat-prep-scores", JSON.stringify({ [day]: { reading: [], writing: [], math: [], irt: { rw: [0.5], math: [0.6] } } }));
    localStorage.setItem("sat-prep-mistakes", JSON.stringify({ geometry: [{ id: "m0123456789", timesMissed: 1, timesFixed: 0, due: day }] }));
    localStorage.setItem("sat-prep-schema", "6");
  }, today);

  // Validation. F2: the form is the same whatever the birth year (a neutral
  // age screen); the consent age is never shown before the year is submitted.
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  const formState = () => page.evaluate(() => { const f = document.querySelector('[data-panel="signup"]'); return { parent: !!f.querySelector("[name=parentEmail], [data-parent]"), text: f.innerText }; });
  await fill(page, "signup", { birthYear: YEAR - 30, country: "US" });
  const adultForm = await formState();
  await fill(page, "signup", { birthYear: YEAR - 14, country: "DE" });
  const kidForm = await formState();
  check(!adultForm.parent && !kidForm.parent && adultForm.text === kidForm.text && !/under \d+|need a parent/i.test(kidForm.text), `${tag} F2: no parent field and no age hint on the sign-up form, whatever the birth year`, { adultForm: adultForm.parent, kid: kidForm.parent, same: adultForm.text === kidForm.text });
  await fill(page, "signup", { email: "bad", password: "x" });
  await submit(page, "signup");
  check(await page.$eval('[data-panel="signup"] [data-error]', el => !el.hidden && /valid email/.test(el.textContent)), `${tag} sign-up rejects a bad email`);
  await L.shot(page, `p4c-${vpName}-signup-parent`);
  layoutChecks(`${tag} sign-up`, await L.overflowReport(page));
  await page.click('[data-panel="signup"] [data-go="signin"]');

  const email = `adult-${vpName}@example.com`;
  check(await signUp(page, { email, birthYear: YEAR - 30, country: "US", grade: "9" }), `${tag} adult sign-up -> check your email`);
  await page.click('[data-panel="check-email"] [data-go="signin"]');
  await fill(page, "signin", { email, password: "correct-horse-1" });
  await submit(page, "signin");
  check(await waitPanel(page, "check-email"), `${tag} signing in before confirming asks to confirm first`);
  check(await confirmEmail(page, email), `${tag} confirmation email in the mock inbox`);
  check(await waitPanel(page, "app"), `${tag} confirm link signs in and opens the app`);
  check((await L.screen(page)).join() === "landing", `${tag} device's earlier progress: straight to the dashboard`, await L.screen(page));
  check(await page.evaluate(() => loadMistakes().geometry && loadMistakes().geometry.length === 1 && loadProfile().grade === 9), `${tag} earlier weak spot kept; sign-up grade in the profile`);
  await sleep(500);
  const keys = await serverKeys(page);
  check(["sat-prep-mistakes", "sat-prep-profile", "sat-prep-scores"].every(k => keys.includes(k)), `${tag} first sign-in uploaded the device's progress`, keys);
  check(!keys.includes("sat-prep-schema") && !keys.includes("sat-prep-mistakes-copy"), `${tag} device-only keys not uploaded`);

  // Practice, then sync: totals, per-section activity and the report digest go up.
  await playSet(page, "math", 5);
  await sleep(500);
  await syncNow(page);
  const stats = await serverRow(page, "sat-prep-stats");
  const act = await serverRow(page, "sat-prep-activity");
  const dig = await serverRow(page, "_digest");
  check(stats && stats.total === 5, `${tag} answers synced (stats.total 5)`, stats && stats.total);
  check(act && act[today] && act[today].math[0] === 5 && act[today].math[1] === 3, `${tag} per-section activity recorded and synced`, act);
  check(dig && dig.days[today] && dig.days[today].q === 5 && dig.days[today].math[0] === 5, `${tag} report digest synced`, dig && dig.days[today]);

  // Offline: keep practising, nothing lost, flushed when back online.
  await page.setOfflineMode(true);
  for (let i = 0; i < 3; i++) { await L.next(page); await sleep(150); await L.answer(page, true); await sleep(450); }
  await syncNow(page);
  const offSt = await syncStatus(page);
  check(offSt.state === "offline" && offSt.pending > 0, `${tag} offline: status offline with changes waiting`, offSt);
  check(await page.evaluate(() => loadStats().total) === 8, `${tag} offline answers kept on the device`);
  await page.setOfflineMode(false);
  await page.waitForFunction(() => SATPREP_ACCOUNT.engine.status().state === "synced" && SATPREP_ACCOUNT.engine.status().pending === 0, { timeout: 15000 }).catch(() => {});
  check((await serverRow(page, "sat-prep-stats")).total === 8, `${tag} back online: the offline answers synced by themselves`, await syncStatus(page));
  await page.evaluate(() => showScreen("landing"));
  await sleep(300);

  // Settings: account, contacts, report, export.
  await page.click("#settingsBtn");
  await sleep(300);
  const acct = await page.evaluate(() => ({ email: document.getElementById("acctEmail").textContent, sync: document.getElementById("acctSync").textContent, add: !document.getElementById("acctAddForm").hidden }));
  check(acct.email === email && /synced/i.test(acct.sync) && acct.add, `${tag} Settings shows the account and sync status`, acct);
  await page.evaluate(() => document.getElementById("accountSettings").scrollIntoView());
  for (const e of ["mum@example.com", "tutor@example.com"]) {
    await page.$eval("#acctAddEmail", (el, v) => { el.value = v; }, e);
    await page.click("#acctAddForm button[type=submit]");
    await sleep(300);
  }
  await page.$eval("#acctAddEmail", (el) => { el.value = "adult-" + "x@" ; });
  await page.click("#acctAddForm button[type=submit]");
  check(await page.$eval("#acctContactsError", el => !el.hidden), `${tag} contact email validated`);
  await page.$eval("#acctAddEmail", (el, v) => { el.value = v; }, email);
  await page.click("#acctAddForm button[type=submit]");
  check(await page.$eval("#acctContactsError", el => /own/.test(el.textContent)), `${tag} can't add your own email`);
  const contacts = await page.$$eval("#acctContacts li", els => els.map(e => e.textContent));
  check(contacts.length === 2 && contacts.every(t => /Waiting for them to confirm/.test(t)), `${tag} two contacts, waiting for confirmation`, contacts);
  await L.shot(page, `p4c-${vpName}-settings-account`, false);
  if (vpName === "phone") {
    const rep = await L.overflowReport(page);
    layoutChecks(`${tag} settings`, rep);
  }
  const invite = await mailLink(page, "mum@example.com", "Confirm to get"); // fix round 2: neutral subject (F12)
  check(!!invite && /confirm\.html/.test(invite), `${tag} contact got a confirmation email (no reports before confirming)`);
  const before = (await outbox(page)).length;
  await page.evaluate(() => SATPREP_ACCOUNT.backend.runDailyReport({ force: true }));
  check((await outbox(page)).length === before, `${tag} no report to unconfirmed contacts`);
  // The contact confirms in their own tab.
  const p2 = await browser.newPage();
  await p2.goto(invite, { waitUntil: "networkidle0" });
  await p2.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  const cfText = await p2.$eval("#cfText", el => el.textContent);
  check(cfText.includes(email), `${tag} confirm page names the student`, cfText);
  await p2.click("#cfGo");
  await p2.waitForFunction(() => /all set/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
  check(/all set/.test(await p2.$eval("#cfTitle", el => el.textContent)), `${tag} contact confirmed`);
  if (vpName === "desktop") await L.shot(p2, "p4c-desktop-confirm-page", false);
  await p2.close();
  // Yesterday's report: shift the digest's day back one so "yesterday" has the practice.
  await page.evaluate(async () => {
    const be = SATPREP_ACCOUNT.backend;
    const row = (await be.loadProgress({})).rows.find(r => r.key === "_digest");
    const d = new Date(); d.setDate(d.getDate() - 1);
    const y = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const t = Object.keys(row.value.days).sort().pop();
    row.value.days[y] = row.value.days[t];
    await be.saveProgress({ key: "_digest", value: row.value, meta: {}, baseRev: row.rev });
  });
  await page.evaluate(() => SATPREP_ACCOUNT.backend.runDailyReport({ force: true }));
  const reports = (await outbox(page)).filter(m => /daily report/.test(m.subject));
  check(reports.length === 1 && reports[0].to === "mum@example.com", `${tag} daily report sent to the confirmed contact only`, reports.map(r => r.to));
  check(reports[0] && /Questions answered \(all exams\): 8 \(\d+% correct\)/.test(reports[0].text) && /Math: 8 answered/.test(reports[0].text) && /Stop these emails/.test(reports[0].text), `${tag} report has answers, accuracy by section and unsubscribe`, reports[0] && reports[0].text);
  await page.evaluate(() => SATPREP_ACCOUNT.backend.runDailyReport({ force: true }));
  check((await outbox(page)).filter(m => /daily report/.test(m.subject)).length === 1, `${tag} a second run the same day sends nothing new`);
  await page.click("#acctReport");
  await sleep(300);
  check(await page.evaluate(async () => !(await SATPREP_ACCOUNT.backend.currentUser()).profile.reportEnabled), `${tag} report switch turns reports off on the account`);
  await page.click("#acctReport");
  await sleep(300);

  await page.evaluate(() => { window.__exports = 0; const o = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__exports++; return; } return o.call(this); }; });
  await page.click("#acctExport");
  await page.waitForFunction(() => window.__exports === 1, { timeout: 5000 }).catch(() => {});
  const ex = await page.evaluate(() => SATPREP_ACCOUNT.lastExport);
  check(ex && ex.server && ex.server.account.email === email && ex.server.server_progress.length > 3 && ex.server.parent_contacts.length === 2 && ex.device["sat-prep-stats"].total === 8,
    `${tag} download my data: server and device data in one JSON file`, ex && Object.keys(ex));
  check(ex && !JSON.stringify(ex).includes("token") && !JSON.stringify(ex).includes("password"), `${tag} export holds no tokens or password hashes`);

  // Sign out: progress leaves the device; signing in brings it back.
  await page.click("#acctSignOut");
  await waitPanel(page, "signin");
  const left = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("sat-prep-")).sort());
  check(left.every(k => k === "sat-prep-settings" || k === "sat-prep-layout"), `${tag} sign-out removes progress from the device (keeps theme/layout)`, left);
  check(await page.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith("satprep:stash:"))), `${tag} fully synced: nothing set aside`);
  await fill(page, "signin", { email, password: "wrong-password" });
  await submit(page, "signin");
  await sleep(300);
  check(await page.$eval('[data-panel="signin"] [data-error]', el => !el.hidden && /don't match/.test(el.textContent)), `${tag} wrong password message`);
  await fill(page, "signin", { email, password: "correct-horse-1" });
  await submit(page, "signin");
  check(await waitPanel(page, "app"), `${tag} sign in again`);
  check(await page.evaluate(() => loadStats().total === 8 && loadMistakes().geometry.length >= 1 && (L => L)(1)) && (await L.screen(page)).join() === "landing", `${tag} progress back from the account after signing in`);

  // Delete the account.
  await page.click("#settingsBtn");
  await sleep(200);
  await page.evaluate(() => document.getElementById("acctDelete").scrollIntoView());
  await page.click("#acctDelete");
  check(await page.$eval("#deleteConfirm", el => el.disabled), `${tag} delete needs the confirmation tick`);
  await page.click('label.acct-toggle:has(#deleteSure)');
  await page.click("#deleteConfirm");
  await waitPanel(page, "notice");
  check(/deleted/.test(await page.$eval('[data-notice-title]', el => el.textContent)), `${tag} deleted notice`);
  const after = await page.evaluate(async () => ({ keys: Object.keys(localStorage), users: (await new Promise(r => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => r(Object.values(g.result.users).map(u => u.email)); }; })) }));
  check(!after.users.includes(email) && !after.keys.some(k => k.startsWith("sat-prep-")), `${tag} account gone from the server and the device`, after);

  check(log.errors.length === 0, `${tag} no page errors`, log.errors);
  check(log.console.length === 0, `${tag} no console errors/warnings`, log.console);
  check(log.failed.filter(f => !/net::ERR_INTERNET_DISCONNECTED/.test(f)).length === 0, `${tag} no failed requests`, log.failed);
  await browser.close();
};

scenarios.phone = () => scenarios.desktop("phone");

// ── Student under the consent age: pending, device only, parent confirms ──
scenarios.consent = async () => {
  for (const vpName of ["desktop", "phone"]) {
    const tag = "[consent " + vpName + "]";
    const { browser, page, log } = await open(VIEWPORTS[vpName]);
    const email = `kid-${vpName}@example.com`, parent = `parent-${vpName}@example.com`;
    await page.click('[data-panel="signin"] [data-go="signup"]');
    await waitPanel(page, "signup");
    await fill(page, "signup", { email, password: "kid-password-1", grade: "8", birthYear: YEAR - 14, country: "IN" });
    await submit(page, "signup");
    check(await waitPanel(page, "check-email"), `${tag} sign-up -> confirm your email (no parent asked yet: F2)`);
    await confirmEmail(page, email);
    check(await waitPanel(page, "consent"), `${tag} after confirming: asked for a parent's email`, await panelOf(page));
    check(/under 18/.test(await page.$eval("[data-consent-why]", el => el.textContent)), `${tag} only now (birth year saved) does it say the age (under 18 in India)`);
    await submit(page, "consent");
    await sleep(200);
    check(await page.$eval('[data-panel="consent"] [data-error]', el => !el.hidden && /parent/.test(el.textContent)), `${tag} parent email required when under the age`);
    await fill(page, "consent", { parentEmail: email });
    await submit(page, "consent");
    await sleep(200);
    check(await page.$eval('[data-panel="consent"] [data-error]', el => /not your own/.test(el.textContent)), `${tag} parent email can't be the student's own`);
    await fill(page, "consent", { parentEmail: parent });
    await submit(page, "consent");
    check(await waitPanel(page, "consent-sent"), `${tag} "we've emailed your parent"`, await panelOf(page));
    check(/pa•••@example\.com/.test(await page.$eval("[data-consent-sent]", el => el.textContent)), `${tag} parent email shown masked`);
    await L.shot(page, `p4c-${vpName}-consent-sent`);
    layoutChecks(`${tag} consent-sent`, await L.overflowReport(page));
    const link = await mailLink(page, parent, "confirm your child");
    check(!!link, `${tag} consent request email to the parent`);
    const mails = await outbox(page);
    check(mails.filter(m => m.to !== email).every(m => m.to === parent), `${tag} nobody but the parent is emailed`);
    await page.click('[data-panel="consent-sent"] [data-act="enter"]');
    check(await waitPanel(page, "app"), `${tag} can practise while waiting`);
    await L.skipOnboarding(page).catch(() => {});
    await L.waitScreen(page, "landing");
    check(await page.$eval("#accountBanner", el => !el.hidden && /Waiting for a parent/.test(el.textContent)), `${tag} dashboard banner: waiting for a parent`);
    await L.shot(page, `p4c-${vpName}-pending-dashboard`, false);
    if (vpName === "phone") layoutChecks(`${tag} dashboard`, await L.overflowReport(page));
    await playSet(page, "rw", 3);
    await sleep(400);
    await syncNow(page);
    check((await serverKeys(page)).length === 0, `${tag} pending: nothing uploaded`);
    check((await syncStatus(page)).state === "local", `${tag} pending: sync status "local"`);
    check(await page.evaluate(() => loadStats().total === 3), `${tag} pending: progress saved on the device`);
    await page.evaluate(() => SATPREP_ACCOUNT.backend.runDailyReport({ force: true }));
    check(!(await outbox(page)).some(m => /daily report/.test(m.subject)), `${tag} pending: no reports`);
    await page.evaluate(() => showScreen("landing"));
    await page.click("#settingsBtn");
    await sleep(200);
    check(await page.evaluate(() => document.getElementById("acctAddForm").hidden && /parent confirms/.test(document.getElementById("acctContactsNote").textContent)), `${tag} pending: contacts locked in Settings`);
    await page.keyboard.press("Escape");

    // The parent opens the link (in another tab) and confirms.
    const p2 = await browser.newPage();
    await p2.goto(link, { waitUntil: "networkidle0" });
    await p2.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    const cfText = await p2.$eval("#cfText", el => el.textContent);
    check(cfText.includes(email.slice(0, 2) + "•••" + email.slice(email.indexOf("@"))) && !cfText.includes(email), `${tag} consent page names the student, masked (R8)`, cfText);
    const preview = await p2.evaluate(async () => (await new Promise(r => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => r(Object.values(g.result.profiles).map(p => p.consentStatus)); }; })));
    check(preview.includes("pending") && !preview.includes("confirmed"), `${tag} opening the link alone confirms nothing (scanner-safe)`);
    await L.shot(p2, `p4c-${vpName}-consent-page`);
    layoutChecks(`${tag} consent page`, await L.overflowReport(p2));
    await p2.click("#cfGo");
    await p2.waitForFunction(() => /Thank you/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
    check(/Thank you/.test(await p2.$eval("#cfTitle", el => el.textContent)), `${tag} parent confirmed`);
    await p2.goto(link, { waitUntil: "networkidle0" });
    await p2.waitForFunction(() => /Already/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
    check(/Already confirmed/.test(await p2.$eval("#cfTitle", el => el.textContent)), `${tag} link used twice: already confirmed`);
    await p2.close();

    // Back in the student's tab: consent noticed (the check runs when the tab is shown again).
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction(() => document.getElementById("accountBanner").hidden, { timeout: 10000 }).catch(() => {});
    check(await page.$eval("#accountBanner", el => el.hidden), `${tag} banner gone once the parent confirmed`);
    await page.waitForFunction(() => SATPREP_ACCOUNT.engine.status().state === "synced", { timeout: 10000 }).catch(() => {});
    const keys = await serverKeys(page);
    check(keys.includes("sat-prep-stats") && (await serverRow(page, "sat-prep-stats")).total === 3, `${tag} device-only progress uploaded after consent`, keys);
    await page.click("#settingsBtn");
    await sleep(300);
    const c = await page.$$eval("#acctContacts li", els => els.map(e => e.textContent));
    check(c.length === 1 && c[0].includes(parent) && /Gets reports/.test(c[0]), `${tag} the confirming parent gets reports`, c);
    await page.keyboard.press("Escape");
    check(log.errors.length === 0, `${tag} no page errors`, log.errors);
    check(log.console.length === 0, `${tag} no console errors/warnings`, log.console);
    await browser.close();
  }

  // Signing out before consent sets the device-only progress aside for that account.
  const { browser, page } = await open(VIEWPORTS.desktop);
  await signUp(page, { email: "kid2@example.com", password: "kid-password-1", birthYear: YEAR - 12, country: "US" });
  await confirmEmail(page, "kid2@example.com");
  await askParent(page, "p2@example.com");
  await page.click('[data-panel="consent-sent"] [data-act="enter"]');
  await waitPanel(page, "app");
  await L.skipOnboarding(page);
  await playSet(page, "math", 2);
  await sleep(300);
  await page.evaluate(() => showScreen("landing"));
  await page.click("#settingsBtn");
  await page.click("#acctSignOut");
  await waitPanel(page, "signin");
  const stash = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")).length);
  const progressLeft = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("sat-prep-") && k !== "sat-prep-settings" && k !== "sat-prep-layout"));
  check(stash === 1 && progressLeft.length === 0, "[consent] sign-out while pending: progress set aside for this account, not left for the next person", { stash, progressLeft });
  // The device keeps no birth-year entry any more (owner, 2026-11-19; it replaced F2 of fix round 5): an older
  // birth year on the same device goes ahead, and nothing about the earlier entry is in the browser.
  await page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(page, "signup");
  await fill(page, "signup", { email: "older@example.com", password: "correct-horse-1", grade: "9", birthYear: YEAR - 40, country: "GB" });
  await submit(page, "signup");
  check(await waitPanel(page, "check-email") && await page.evaluate(() => localStorage.getItem("satprep:age-entry")) === null, "[consent] no device lock: an older birth year on the same device goes ahead; no age entry is kept");
  await page.evaluate(() => { const b = document.querySelector('[data-panel="check-email"] [data-go="signin"]'); if (b) b.click(); });
  await waitPanel(page, "signin");
  // Someone else signs in on the same device (here: another browser profile, so without the flag): they don't see it.
  await signUp(page, { email: "other@example.com", birthYear: YEAR - 40, country: "GB" });
  await confirmEmail(page, "other@example.com");
  await waitPanel(page, "app");
  check(await page.evaluate(() => loadStats().total === 0), "[consent] another account on the device starts clean");
  await L.skipOnboarding(page).catch(() => {});
  await page.click("#settingsBtn");
  await page.click("#acctSignOut");
  await waitPanel(page, "signin");
  await fill(page, "signin", { email: "kid2@example.com", password: "kid-password-1" });
  await submit(page, "signin");
  await waitPanel(page, "app");
  check(await page.evaluate(() => loadStats().total === 2), "[consent] the student signs in again: their device-only progress is back");
  await browser.close();
};

// ── Password reset, email link, Google (mock), offline start ──
scenarios.recovery = async () => {
  const { browser, page, log } = await open(VIEWPORTS.desktop);
  await signUp(page, { email: "forgetful@example.com", birthYear: YEAR - 25, country: "FR" });
  await confirmEmail(page, "forgetful@example.com");
  await waitPanel(page, "app");
  await L.skipOnboarding(page);
  await page.click("#settingsBtn");
  await page.click("#acctSignOut");
  await waitPanel(page, "signin");
  await page.click('[data-panel="signin"] [data-go="forgot"]');
  await fill(page, "forgot", { email: "forgetful@example.com" });
  await submit(page, "forgot");
  await sleep(300);
  check(await page.$eval('[data-panel="forgot"] [data-saved]', el => !el.hidden), "reset: 'link on its way' (same text whether or not the account exists)");
  const reset = await mailLink(page, "forgetful@example.com", "Reset your ExamStdy password");
  await page.goto(reset, { waitUntil: "networkidle0" });
  check(await waitPanel(page, "reset"), "reset link -> choose a new password");
  await fill(page, "reset", { password: "new-password-9", password2: "different-1" });
  await submit(page, "reset");
  check(await page.$eval('[data-panel="reset"] [data-error]', el => /match/.test(el.textContent)), "reset: passwords must match");
  await fill(page, "reset", { password: "new-password-9", password2: "new-password-9" });
  await submit(page, "reset");
  check(await waitPanel(page, "app"), "reset: new password saved, signed in");
  await page.goto(reset, { waitUntil: "networkidle0" });
  check(await waitPanel(page, "notice") && /expired/.test(await page.$eval("[data-notice-title]", el => el.textContent)), "a used link says it has expired");
  await page.click("[data-notice-primary]");
  await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await fill(page, "signin", { email: "forgetful@example.com", password: "new-password-9" });
  await submit(page, "signin");
  check(await waitPanel(page, "app"), "sign in with the new password");
  await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());

  // Email link for a new address: then "finish setting up".
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await fill(page, "signin", { email: "linky@example.com" });
  await page.click('[data-panel="signin"] [data-act="magic"]');
  check(await waitPanel(page, "check-email"), "email link requested");
  await page.goto(await mailLink(page, "linky@example.com", "sign-in link"), { waitUntil: "networkidle0" });
  check(await waitPanel(page, "complete"), "new account by email link -> finish setting up");
  await fill(page, "complete", { grade: "10", birthYear: YEAR - 15, country: "ES" });
  check(await page.$eval('[data-panel="complete"]', f => !f.querySelector("[name=parentEmail], [data-parent]")), "finish setting up: no parent field (F2)");
  await submit(page, "complete");
  check(await waitPanel(page, "app"), "finish setting up -> app");
  await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());

  // Google (mock): new account, under-age in the UK.
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click('[data-panel="signin"] [data-act="google"]');
  check(await waitPanel(page, "google-mock"), "Google (mock) chooser");
  await fill(page, "google-mock", { email: "gkid@example.com" });
  await submit(page, "google-mock");
  check(await waitPanel(page, "complete"), "Google sign-up -> finish setting up");
  await fill(page, "complete", { grade: "8", birthYear: YEAR - 12, country: "GB" });
  await submit(page, "complete");
  check(await askParent(page, "gparent@example.com"), "Google, 12 in the UK: asked for the parent after finishing, consent requested");
  check(!!(await mailLink(page, "gparent@example.com", "confirm your child")), "consent email sent to the parent given at finish-setting-up");
  await page.click('[data-panel="consent-sent"] [data-act="enter"]');
  await waitPanel(page, "app");

  // Offline start: the remembered account opens the app without the server.
  await page.reload({ waitUntil: "networkidle0" }); // the service worker now controls the page
  await waitPanel(page, "app");
  await sleep(1500);
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  check(await waitPanel(page, "app", 15000), "offline reload: app starts with the remembered account",
    await page.evaluate(() => ({ panel: [...document.querySelectorAll("[data-panel]")].filter(p => !p.hidden).map(p => p.dataset.panel), title: document.querySelector("[data-notice-title]").textContent, sw: !!navigator.serviceWorker.controller, auth: document.getElementById("authScreen").hidden, main: document.getElementById("appMain").hidden, ss: typeof showScreen, scripts: [...document.scripts].map(s => s.src.split("/").pop()).filter(Boolean) })).catch(e => e.message));
  await page.setOfflineMode(false);
  check(log.errors.length === 0, "no page errors", log.errors);
  await browser.close();

  // 360px: the sign-up form still fits.
  const small = await open({ width: 360, height: 740, isMobile: true, hasTouch: true });
  await small.page.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(small.page, "signup");
  await fill(small.page, "signup", { birthYear: YEAR - 14, country: "IN" });
  layoutChecks("[360px sign-up]", await L.overflowReport(small.page));
  await L.shot(small.page, "p4c-360-signup");
  await small.browser.close();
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
