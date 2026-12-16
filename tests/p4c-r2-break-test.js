#!/usr/bin/env node
/*
 * Tester's Phase 4c fix round 2 attack checks (Chrome, mock backend):
 * tries to break the parental consent rules.
 *   card      US under 13: a student (holding the consent token) tries to
 *             confirm with a plain button, a fake / unpaid / declined / other
 *             student's checkout session; cancel and decline on confirm.html;
 *             replays after the real payment (no second consent record)
 *   plus      email plus: token replay, follow-up fires once (repeat runs,
 *             the inbox, two tabs at the same time), not before it's due
 *   contacts  sharing on: request waits, leaked link can't confirm, no report
 *             to the adult before approval and confirmation, decline, replay;
 *             the parent can't be removed or edited through setParentContacts;
 *             sharing off: refused; old enough: direct invite
 *   withdraw  the parent withdraws: everything for the student is gone except
 *             the pseudonymised consent record; the student's device then
 *             shows "This account was deleted" and clears its data
 *   signout   a clean sign-out leaves no sync or settings-owner leftovers
 * Serve the repo first:  python3 -m http.server 5500 --bind 127.0.0.1
 *   node tests/p4c-r2-break-test.js [scenario ...]
 */
// Written for the student-consent path (under-18 and non-India accounts of their own): the mock's rules from before the family picker.
process.env.SATPREP_LEGACY_MINOR_RULES = "1";
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const YEAR = new Date().getFullYear();

// A page on the site with a mock backend instance (no app UI in the way).
async function apiPage(browser) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE + "privacy.html?backend=mock", { waitUntil: "load" });
  await page.evaluate(async () => {
    for (const s of ["config.js", "consent.js", "backend.js"]) {
      await new Promise((res, rej) => { const el = document.createElement("script"); el.src = s; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
    }
    window.B = SATPREP_BACKEND.create();
    await B.init();
  });
  return { page, log };
}
const call = (page, fn, ...args) => page.evaluate(new Function("args", `return (async () => { try { return { ok: true, v: await (${fn})(...args) }; } catch (e) { return { ok: false, code: e && e.code, msg: String(e && e.message || e) }; } })()`), args);
const outbox = (page) => page.evaluate(() => B.outbox());
const getDb = (page) => page.evaluate(() => new Promise((res, rej) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const db = r.result; const q = db.transaction("kv").objectStore("kv").get("db"); q.onsuccess = () => { res(q.result || null); db.close(); }; q.onerror = () => rej(q.error); };
  r.onerror = () => rej(r.error);
}));
// A link's token: after the # in confirm.html links (#t=…), in the query otherwise.
const tokenOf = (url, k = "t") => { const u = new URL(url); return new URLSearchParams(u.hash.slice(1)).get(k) || u.searchParams.get(k); };

// H1 (fix round 5): an emailed link works once; confirm.html exchanges it for a
// page session ("open"), and every action then uses the session.
const openLink = async (page, url) => (await call(page, (t, a) => B.confirmLink("open", t, false, { purpose: a }), tokenOf(url), new URL(url).searchParams.get("a"))).v;
const sessionOf = async (page, url) => (await openLink(page, url)).session;
// The newest email to `to` (whose subject matches `re`) with a link for action `a`.
const linkIn = async (page, to, re, a) => { const m = (await outbox(page)).find(x => x.to === to && re.test(x.subject + " " + x.text) && x.links.some(l => new URL(l.url).searchParams.get("a") === a)); return m && m.links.find(l => new URL(l.url).searchParams.get("a") === a).url; };
// A confirm.html tab holding a page session for an action, as after opening the link there.
const seedTab = async (tab, a, session) => { await tab.goto(BASE + "confirm.html?backend=mock&a=parent", { waitUntil: "load" }); await tab.evaluate((a, s) => sessionStorage.setItem("satprep:link:" + a, s), a, session); };

// Sign up and verify a student; returns { uid, consentToken? } (consentToken: the page session).
async function student(page, email, by, country, parentEmail) {
  const r = await call(page, (e, by, c, pe) => B.signUp({ email: e, password: "correct-horse-1", birthYear: by, country: c, grade: 8, parentEmail: pe }), email, by, country, parentEmail || null);
  if (!r.ok) throw new Error("signUp " + JSON.stringify(r));
  const v = (await outbox(page)).find(m => m.to === email && /Confirm your ExamStdy email/.test(m.subject));
  await call(page, (t) => B.handleAuthLink("verify", t), tokenOf(v.links[0].url, "token"));
  const u = (await call(page, () => B.currentUser())).v;
  let consentToken = null;
  if (parentEmail) {
    const rc = await call(page, (pe) => B.requestConsent(pe), parentEmail);
    if (!rc.ok) throw new Error("requestConsent " + JSON.stringify(rc));
    const m = (await outbox(page)).find(x => x.to === parentEmail && /confirm your child/i.test(x.subject));
    consentToken = await sessionOf(page, m.links[0].url);
  }
  return { uid: u.id, user: u, consentToken };
}
const statusOf = async (page, uid) => { const db = await getDb(page); return db.profiles[uid] ? db.profiles[uid].consentStatus : "(gone)"; };
const recordsOf = (page) => page.evaluate(() => B.consentRecords());

const scenarios = {};

scenarios.card = async () => {
  const { browser } = await L.launch({ autologin: false });
  const { page, log } = await apiPage(browser);
  const kid = await student(page, "kid-card@example.com", YEAR - 12, "US", "mum-card@example.com");
  const tok = kid.consentToken;
  check(await statusOf(page, kid.uid) === "pending", "[card] US 12-year-old starts pending");
  // 1. Plain button confirm (what the student would do with the link).
  let r = await call(page, (t) => B.confirmLink("consent", t, false, { share: true }), tok);
  check(r.ok && r.v.state === "card-required" && await statusOf(page, kid.uid) === "pending", "[card] plain confirm refused: card-required, still pending", r);
  // 2. Made-up session ids.
  for (const s of ["", "cs_fake", "cs_mock_0000000000000000", "../../x"]) {
    r = await call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, s);
    check(r.ok && r.v.state === "card-failed", `[card] verify with session "${s}" fails`, r);
  }
  // 3. Started but never paid.
  r = await call(page, (t) => B.confirmLink("consent-card", t, false, { share: true }), tok);
  const s1 = new URL(r.v.url).searchParams.get("session");
  r = await call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, s1);
  check(r.v.state === "card-failed" && await statusOf(page, kid.uid) === "pending", "[card] open (unpaid) session doesn't confirm", r);
  // 4. Declined.
  await call(page, (s) => B.mockPay(s, false), s1);
  r = await call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, s1);
  check(r.v.state === "card-failed" && await statusOf(page, kid.uid) === "pending", "[card] declined session doesn't confirm", r);
  r = await call(page, (s) => B.mockPay(s, true), s1);
  check(!r.ok, "[card] a declined session can't be paid afterwards", r);
  // 5. Another student's paid session.
  await call(page, () => B.signOut());
  const other = await student(page, "kid-other@example.com", YEAR - 11, "US", "dad-other@example.com");
  r = await call(page, (t) => B.confirmLink("consent-card", t, false, {}), other.consentToken);
  const sOther = new URL(r.v.url).searchParams.get("session");
  await call(page, (s) => B.mockPay(s, true), sOther);
  r = await call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, sOther);
  check(r.v.state === "card-failed" && await statusOf(page, kid.uid) === "pending", "[card] another student's paid session can't confirm this one", r);
  check(await statusOf(page, other.uid) === "pending", "[card] paying doesn't confirm by itself (verify/webhook needed)");
  // 6. confirm.html: cancel and decline pages.
  const cp = await browser.newPage();
  const cpLog = L.instrument(cp);
  await seedTab(cp, "consent", tok);
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await cp.setViewport(size);
    await cp.goto(BASE + `confirm.html?backend=mock&a=consent&card=cancel`, { waitUntil: "load" });
    await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    const t = await cp.evaluate(() => ({ err: document.getElementById("cfError").textContent, url: location.search, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    check(/cancelled/.test(t.err) && !/card=/.test(t.url) && t.sw <= t.cw, `[card] cancel at ${size.width}: says cancelled, URL cleaned, no horizontal scroll`, t);
    await L.shot(cp, `p4c-r2-consent-cancel-${size.width}`);
    // The checkout page itself.
    r = await call(page, (t) => B.confirmLink("consent-card", t, false, {}), tok);
    await cp.goto(r.v.url, { waitUntil: "load" });
    await cp.waitForSelector("#cfAlt:not([hidden])", { timeout: 10000 });
    const lay = await cp.evaluate(() => {
      const els = [...document.querySelectorAll("#cfGo, #cfAlt, #cfTitle, #cfText, #cfPoints li")].filter(e => e.getClientRects().length);
      const rs = els.map(e => e.getBoundingClientRect());
      let overlap = false;
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i], b = rs[j];
        if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap = true;
      }
      const clipped = els.some(e => e.scrollWidth > e.clientWidth + 1);
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, overlap, clipped };
    });
    check(lay.sw <= lay.cw && !lay.overlap && !lay.clipped, `[card] fake checkout at ${size.width}: no scroll, overlap or clipping`, lay);
    await L.shot(cp, `p4c-r2-checkout-${size.width}`);
  }
  // Consent page (long notice) layout.
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await cp.setViewport(size);
    await cp.goto(BASE + `confirm.html?backend=mock&a=consent`, { waitUntil: "load" });
    await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    const lay = await cp.evaluate(() => {
      const els = [...document.querySelectorAll("#cfPoints li, #cfShareRow, #cfShareNote, #cfGo, #cfTitle, #cfText")].filter(e => e.getClientRects().length);
      const clipped = els.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.tagName);
      const go = document.getElementById("cfGo").getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, clipped, goW: go.width, goRight: go.right, items: document.querySelectorAll("#cfPoints li").length };
    });
    check(lay.sw <= lay.cw && !lay.clipped.length && lay.goRight <= lay.cw, `[card] consent page at ${size.width}: no scroll or clipping (${lay.items} notice items)`, lay);
    await L.shot(cp, `p4c-r2-consent-page-${size.width}`);
  }
  // 7. A real payment, then replays.
  r = await call(page, (t) => B.confirmLink("consent-card", t, false, { share: false }), tok);
  const s2 = new URL(r.v.url).searchParams.get("session");
  await call(page, (s) => B.mockPay(s, true), s2);
  // Double return from checkout (two tabs / reload).
  const [a, b] = await Promise.all([
    call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, s2),
    call(page, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), tok, s2),
  ]);
  check(await statusOf(page, kid.uid) === "confirmed", "[card] paid session confirms", { a, b });
  let recs = (await recordsOf(page)).length;
  const db = await getDb(page);
  const recsKid = db.consentRecords.length;
  info("[card] consent records after two simultaneous verifies: " + recsKid);
  check(recsKid === 1, "[card] two simultaneous verifies make one consent record", db.consentRecords);
  check(db.cardSessions[s2].refunded === true, "[card] payment refunded");
  const pContacts = (db.contacts[kid.uid] || []).filter(c => c.kind === "parent");
  check(pContacts.length === 1, "[card] one parent contact", db.contacts[kid.uid]);
  for (const [act, extra] of [["consent", {}], ["consent-card", {}], ["consent-card-verify", { session: s2 }]]) {
    r = await call(page, (a, t, x) => B.confirmLink(a, t, false, x), act, tok, extra);
    check(r.v.state === "done", `[card] replay ${act} after confirmation: done`, r);
  }
  check((await getDb(page)).consentRecords.length === 1, "[card] replays add no consent record");
  await call(page, () => B.signOut());
  await call(page, () => B.signInWithPassword({ email: "kid-card@example.com", password: "correct-horse-1" }));
  r = await call(page, () => B.requestConsent("someone-else@example.com"));
  check(!r.ok, "[card] a confirmed student can't send a new consent request (to swap parents)", r);
  check(log.errors.length === 0 && cpLog.errors.length === 0, "[card] no page errors", [log.errors, cpLog.errors]);
  await browser.close();
};

scenarios.plus = async () => {
  // GB age is 13; use FR (15).
  const T = await L.launch({ autologin: false });
  const { page: p, log } = await apiPage(T.browser);
  const k = await student(p, "kid-fr@example.com", YEAR - 14, "FR", "mere@example.com");
  check(await statusOf(p, k.uid) === "pending", "[plus] FR 14: pending");
  // Card actions on an email-plus consent.
  let r = await call(p, (t) => B.confirmLink("consent-card", t, false, {}), k.consentToken);
  check(r.v.state === "invalid", "[plus] card actions refused for an email-plus consent", r);
  const [a, b] = await Promise.all([
    call(p, (t) => B.confirmLink("consent", t, false, { share: false }), k.consentToken),
    call(p, (t) => B.confirmLink("consent", t, false, { share: true }), k.consentToken),
  ]);
  const db = await getDb(p);
  info("[plus] two simultaneous confirms: " + JSON.stringify([a.v && a.v.state, b.v && b.v.state]) + "; share=" + db.profiles[k.uid].shareAllowed);
  check(db.consentRecords.length === 1, "[plus] two simultaneous confirms make one consent record", db.consentRecords);
  r = await call(p, (t) => B.confirmLink("consent", t, false, { share: true }), k.consentToken);
  check(r.v.state === "done" && (await getDb(p)).consentRecords.length === 1, "[plus] replaying the confirm token: done, nothing new", r);
  const fuCount = async () => (await outbox(p)).filter(m => /You confirmed/.test(m.subject)).length;
  // Not before it's due.
  r = await call(p, () => B.runConsentFollowUps({ now: Date.now() }));
  check(r.v.sent === 0 && await fuCount() === 0, "[plus] no follow-up before it's due", r);
  // Two tabs run it at once once it's due.
  const p2 = (await apiPage(T.browser)).page;
  const later = Date.now() + 31000;
  const [x, y] = await Promise.all([call(p, (n) => B.runConsentFollowUps({ now: n }), later), call(p2, (n) => B.runConsentFollowUps({ now: n }), later)]);
  const n1 = await fuCount();
  check(n1 === 1, "[plus] two tabs running the follow-up at the same time send it once", { x: x.v, y: y.v, mails: n1 });
  await call(p, (n) => B.runConsentFollowUps({ now: n }), later + 3600e3);
  await sleep(31000);
  await outbox(p); await outbox(p2);
  check(await fuCount() === n1, "[plus] later runs and opening the inbox don't send it again", await fuCount());
  const fu = (await outbox(p)).find(m => /You confirmed/.test(m.subject));
  check(fu && fu.to === "mere@example.com" && /withdraw/i.test(fu.text) && fu.links.some(l => /a=revoke/.test(l.url)), "[plus] follow-up goes to the parent with the withdraw link and wording", fu && { to: fu.to, subject: fu.subject });
  check(log.errors.length === 0, "[plus] no page errors", log.errors);
  await T.browser.close();
};

scenarios.contacts = async () => {
  const { browser } = await L.launch({ autologin: false });
  const { page: p, log } = await apiPage(browser);
  // US kid, parent pays with sharing on.
  const k = await student(p, "kid-share@example.com", YEAR - 12, "US", "mum-share@example.com");
  let r = await call(p, (t) => B.confirmLink("consent-card", t, false, { share: true }), k.consentToken);
  const s = new URL(r.v.url).searchParams.get("session");
  await call(p, (s) => B.mockPay(s, true), s);
  await call(p, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), k.consentToken, s);
  const me = async () => (await call(p, () => B.currentUser())).v;
  check((await me()).profile.shareAllowed === true, "[contacts] sharing allowed by the parent");
  await call(p, () => B.clearOutbox());
  r = await call(p, (e) => B.setParentContacts(e), ["Tutor@Example.com "]);
  check(r.ok && r.v.some(c => c.email === "tutor@example.com" && c.status === "awaiting-parent"), "[contacts] request stored as awaiting-parent", r);
  let ob = await outbox(p);
  check(!ob.some(m => m.to === "tutor@example.com"), "[contacts] nothing sent to the tutor", ob.map(m => m.to + ": " + m.subject));
  const ap = ob.find(m => m.to === "mum-share@example.com" && /Approve/.test(m.subject));
  check(!!ap && !/kid-share/.test(ap.subject), "[contacts] the parent gets approve/decline", ap && ap.subject);
  // The approval link opened as another page, or its page session used for other actions, does nothing.
  let db = await getDb(p);
  const apUrl = ap.links.find(l => /a=approve/.test(l.url)).url;
  for (const a of ["contact", "manage", "revoke", "unsubscribe", "consent"]) {
    r = await call(p, (t, a) => B.confirmLink("open", t, false, { purpose: a }), tokenOf(apUrl), a);
    check(!r.v.ok, `[contacts] the approval link opened as "${a}" does nothing`, r);
  }
  const req = { approvalToken: await sessionOf(p, apUrl) };
  for (const act of ["contact", "unsubscribe", "revoke", "consent", "manage"]) {
    r = await call(p, (a, t) => B.confirmLink(a, t, false), act, req.approvalToken);
    check(!r.v.ok || r.v.state === "done", `[contacts] the approval page's session as "${act}" does nothing`, r);
  }
  check((await getDb(p)).contacts[k.uid].find(c => c.email === "tutor@example.com").approval === "requested", "[contacts] still requested");
  // Daily report: only the parent.
  await call(p, () => B.clearOutbox());
  r = await call(p, () => { const days = {}; for (let i = -3; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2] }; return B.saveProgress({ key: "_digest", value: { days }, meta: {}, baseRev: 0 }); });
  check(r.ok && r.v.ok, "[contacts] digest saved for the report", r);
  await call(p, () => B.runDailyReport({ force: true }));
  ob = await outbox(p);
  info("[contacts] report recipients before approval: " + JSON.stringify(ob.map(m => m.to)));
  check(ob.some(m => m.to === "mum-share@example.com") && !ob.some(m => m.to === "tutor@example.com"), "[contacts] report goes to the parent, not to the tutor before approval", ob.map(m => m.to));
  // Approve, but tutor hasn't confirmed: still nothing.
  r = await call(p, (t) => B.confirmLink("approve", t, false), req.approvalToken);
  check(r.v.state === "confirmed", "[contacts] parent approves", r);
  r = await call(p, (t) => B.confirmLink("decline", t, false), req.approvalToken);
  check(r.v.state === "done" && (await getDb(p)).contacts[k.uid].some(c => c.email === "tutor@example.com"), "[contacts] decline after approve does nothing", r);
  ob = await outbox(p);
  check(ob.filter(m => m.to === "tutor@example.com" && /Confirm/.test(m.subject)).length === 1, "[contacts] tutor gets exactly one invite after approval");
  const tutorInvite = await linkIn(p, "tutor@example.com", /Confirm/, "contact");
  r = await call(p, (t) => B.confirmLink("approve", t, false), req.approvalToken);
  check(r.v.state === "done" && (await outbox(p)).filter(m => m.to === "tutor@example.com").length === 1, "[contacts] approve replay sends nothing new", r);
  await call(p, () => B.clearOutbox());
  await call(p, () => B.runDailyReport({ force: true }));
  ob = await outbox(p);
  info("[contacts] report recipients after approval, before confirm: " + JSON.stringify(ob.map(m => m.to)));
  check(!ob.some(m => m.to === "tutor@example.com"), "[contacts] no report before the tutor confirms");
  await call(p, (t) => B.confirmLink("contact", t, false), await sessionOf(p, tutorInvite));
  await call(p, () => B.clearOutbox());
  await call(p, () => B.runDailyReport({ force: true }));
  ob = await outbox(p);
  check(ob.some(m => m.to === "tutor@example.com"), "[contacts] report after approval and confirmation", ob.map(m => m.to));
  const tutorMail = ob.find(m => m.to === "tutor@example.com");
  check(tutorMail && !tutorMail.links.some(l => /a=revoke/.test(l.url)), "[contacts] tutor's report has no withdraw link");
  // Decline path.
  r = await call(p, (e) => B.setParentContacts(e), ["tutor@example.com", "teacher2@example.com"]);
  const t2 = { approvalToken: await sessionOf(p, await linkIn(p, "mum-share@example.com", /teacher2@example\.com/, "decline")) };
  await call(p, (t) => B.confirmLink("decline", t, false), t2.approvalToken);
  db = await getDb(p);
  check(!db.contacts[k.uid].some(c => c.email === "teacher2@example.com") && !(await outbox(p)).some(m => m.to === "teacher2@example.com"), "[contacts] declined: removed, never emailed");
  r = await call(p, (t) => B.confirmLink("approve", t, false), t2.approvalToken);
  check(!r.v.ok, "[contacts] approving after a decline does nothing", r);
  // Parent removal/edit attempts.
  const parentOf = async () => (await getDb(p)).contacts[k.uid].filter(c => c.kind === "parent");
  const attempts = [[], ["tutor@example.com"], ["MUM-SHARE@example.com"], ["mum-share@example.com", "a@x.com", "b@x.com"], ["a@x.com", "b@x.com", "c@x.com"], "mum-share@example.com", null, [{ email: "x@y.com" }], ["kid-share@example.com"]];
  for (const w of attempts) {
    r = await call(p, (e) => B.setParentContacts(e), w);
    const pr = await parentOf();
    check(pr.length === 1 && pr[0].email === "mum-share@example.com" && pr[0].confirmedAt && !pr[0].unsubscribedAt, `[contacts] setParentContacts(${JSON.stringify(w)}) keeps the parent (${r.ok ? "ok" : r.code})`, pr);
  }
  r = await call(p, (e) => B.setParentContacts(e), ["a@x.com", "b@x.com"]);
  check(r.ok && r.v.length === 3, "[contacts] parent + 2 requests allowed", r);
  r = await call(p, (e) => B.setParentContacts(e), ["a@x.com", "b@x.com", "c@x.com"]);
  check(!r.ok, "[contacts] fourth email refused (limit counts the parent)", r);
  // Sharing off.
  await call(p, () => B.signOut());
  const k2 = await student(p, "kid-noshare@example.com", YEAR - 14, "FR", "mere2@example.com");
  await call(p, (t) => B.confirmLink("consent", t, false, { share: false }), k2.consentToken);
  await call(p, () => B.clearOutbox());
  r = await call(p, (e) => B.setParentContacts(e), ["tutor-x@example.com"]);
  check(!r.ok && r.code === "sharing-off" && !(await outbox(p)).length && !(await getDb(p)).contacts[k2.uid].some(c => c.email === "tutor-x@example.com"), "[contacts] sharing off: refused, nothing stored or sent", r);
  r = await call(p, (e) => B.setParentContacts(e), []);
  check((await getDb(p)).contacts[k2.uid].filter(c => c.kind === "parent").length === 1, "[contacts] sharing off: empty list keeps the parent", r);
  // Old enough: direct invite.
  await call(p, () => B.signOut());
  const k3 = await student(p, "teen@example.com", YEAR - 17, "US", null);
  await call(p, () => B.clearOutbox());
  r = await call(p, (e) => B.setParentContacts(e), ["coach@example.com"]);
  check(r.ok && r.v[0].status === "invited" && (await outbox(p)).some(m => m.to === "coach@example.com"), "[contacts] old-enough student: direct invite as before", r);
  check(log.errors.length === 0, "[contacts] no page errors", log.errors);
  // Settings UI in the app for the US kid (parent row, awaiting label).
  await call(p, () => B.signOut());
  const ap2 = await browser.newPage();
  const alog = L.instrument(ap2);
  await ap2.goto(BASE + "?backend=mock", { waitUntil: "load" });
  await ap2.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithPassword({ email: "kid-share@example.com", password: "correct-horse-1" }); });
  await ap2.goto(BASE + "?backend=mock", { waitUntil: "load" });
  await ap2.waitForFunction(() => document.getElementById("authScreen").hidden, { timeout: 15000 }).catch(() => {});
  if (await ap2.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(ap2);
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await ap2.setViewport(size);
    await ap2.click("#settingsBtn").catch(() => {});
    await sleep(500);
    await ap2.evaluate(() => document.getElementById("acctContacts").scrollIntoView());
    const lay = await ap2.evaluate(() => {
      const lis = [...document.querySelectorAll("#acctContacts li")];
      const parts = lis.flatMap(li => [...li.children]).filter(e => e.getClientRects().length);
      const clipped = parts.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
      const out = parts.filter(e => { const r = e.getBoundingClientRect(); const l = e.closest("li").getBoundingClientRect(); return r.right > l.right + 1 || r.left < l.left - 1; }).map(e => e.textContent);
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, rows: lis.map(l => l.textContent), clipped, out, form: !document.getElementById("acctAddForm").hidden };
    });
    check(lay.sw <= lay.cw && !lay.clipped.length && !lay.out.length, `[contacts] Settings contacts at ${size.width}: no scroll, clipping or overflow`, lay);
    if (size.width === 1280) info("[contacts] rows: " + JSON.stringify(lay.rows) + " form shown: " + lay.form);
    await L.shot(ap2, `p4c-r2-settings-contacts-${size.width}`, false);
    await ap2.keyboard.press("Escape");
    await sleep(200);
  }
  check(alog.errors.length === 0, "[contacts] no page errors in the app", alog.errors);
  await browser.close();
};

scenarios.withdraw = async () => {
  const { browser } = await L.launch({ autologin: false });
  // The student's device: sign up through the app, practise, parent confirms.
  const app = await browser.newPage();
  const alog = L.instrument(app);
  await app.goto(BASE + "?backend=mock", { waitUntil: "load" });
  const { page: p } = await apiPage(browser);
  // Fix round 3 (R1): only a card-check consent can allow sharing, so a US parent here.
  const k = await student(p, "kid-wd@example.com", YEAR - 12, "US", "mere-wd@example.com");
  let rc = await call(p, (t) => B.confirmLink("consent-card", t, false, { share: true }), k.consentToken);
  const sWd = new URL(rc.v.url).searchParams.get("session");
  await call(p, (s) => B.mockPay(s, true), sWd);
  await call(p, (s) => B.confirmLink("card-return", "", false, { session: s }), sWd);
  // A tutor request and an approved+confirmed tutor, progress and a report.
  await call(p, (e) => B.setParentContacts(e), ["tutor-wd@example.com"]);
  let db = await getDb(p);
  await call(p, (t) => B.confirmLink("approve", t, false), await sessionOf(p, await linkIn(p, "mere-wd@example.com", /tutor-wd/, "approve")));
  const tutorWdSession = await sessionOf(p, await linkIn(p, "tutor-wd@example.com", /Confirm/, "contact"));
  await call(p, (t) => B.confirmLink("contact", t, false), tutorWdSession);
  await app.reload({ waitUntil: "load" });
  // Fix round 3: wait for the app itself (authScreen starts hidden in the HTML), in
  // the foreground (a click in a background tab never completes in headless Chrome).
  await app.bringToFront();
  await app.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", { timeout: 15000 }).catch(() => {});
  if (await app.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(app);
  await app.evaluate(() => { localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 7, correct: 4 })); });
  await app.evaluate(() => SATPREP_ACCOUNT.engine && SATPREP_ACCOUNT.engine.syncNow());
  await sleep(2000);
  await call(p, () => B.runDailyReport({ force: true }));
  db = await getDb(p);
  info("[withdraw] before: progress keys " + Object.keys(db.progress[k.uid] || {}).length + ", contacts " + db.contacts[k.uid].length + ", reportLog " + db.reportLog.filter(x => x.uid === k.uid).length + ", owner " + await app.evaluate(() => localStorage.getItem("satprep:owner")));
  const before = { owner: await app.evaluate(() => localStorage.getItem("satprep:owner")) };
  // Withdraw through confirm.html (the follow-up's link).
  await call(p, (e) => B.confirmLink("parent-access", "", false, { email: e }), "mere-wd@example.com");
  const parentRevoke = await linkIn(p, "mere-wd@example.com", /Your links/, "revoke");
  const tutorLink = await linkIn(p, "tutor-wd@example.com", /Confirm/, "contact");
  const r2 = await call(p, (t) => B.confirmLink("open", t, false, { purpose: "revoke" }), tokenOf(tutorLink));
  let r = await call(p, (t) => B.confirmLink("revoke", t, false), tutorWdSession);
  check(!r.v.ok && !r2.v.ok && (await getDb(p)).users[k.uid], "[withdraw] a tutor's link and page can't delete the account", [r, r2]);
  const cp = await browser.newPage();
  await cp.goto(parentRevoke, { waitUntil: "load" });
  await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
  check(await cp.$eval("#cfGo", b => b.disabled), "[withdraw] withdraw button disabled until the tick");
  await cp.click("#cfSure");
  await cp.click("#cfGo");
  await cp.waitForFunction(() => /withdrawn|deleted/i.test(document.getElementById("cfTitle").textContent + document.getElementById("cfText").textContent), { timeout: 10000 }).catch(() => {});
  await L.shot(cp, "p4c-r2-withdrawn");
  db = await getDb(p);
  const uid = k.uid;
  const leftovers = {
    user: !!db.users[uid], profile: !!db.profiles[uid], progress: !!db.progress[uid], contacts: !!db.contacts[uid],
    consents: db.consents.filter(x => x.uid === uid).length, reportLog: db.reportLog.filter(x => x.uid === uid).length,
    tokens: Object.values(db.tokens).filter(v => v.uid === uid).length,
    cardSessions: Object.values(db.cardSessions || {}).filter(s => !db.consents.some(c => c.id === s.consentId)).length,
  };
  check(!leftovers.user && !leftovers.profile && !leftovers.progress && !leftovers.contacts && !leftovers.consents && !leftovers.reportLog && !leftovers.tokens, "[withdraw] the student's data is gone from the server", leftovers);
  const recs = db.consentRecords;
  const recJson = JSON.stringify(recs);
  check(recs.length === 1 && recs[0].withdrawnAt && recs[0].deletedAt && !/@|kid-wd|mere-wd/.test(recJson) && !recJson.includes(uid), "[withdraw] one pseudonymised consent record stays, withdrawn and deleted, no email or user id", recs);
  info("[withdraw] record: " + recJson);
  r = await call(p, (t) => B.confirmLink("open", t, false, { purpose: "revoke" }), tokenOf(parentRevoke));
  const unused = await linkIn(p, "mere-wd@example.com", /Your consent is recorded|You confirmed/, "revoke");
  const r3 = await call(p, (t) => B.confirmLink("open", t, false, { purpose: "revoke" }), tokenOf(unused));
  check(r.v.state === "used" && r3.v.state === "gone", "[withdraw] replaying the revoke link: used; another unused one: the account is gone", [r, r3]);
  // The student's device: next load.
  await app.reload({ waitUntil: "load" });
  await app.waitForFunction(() => /This account was deleted/.test(document.body.innerText), { timeout: 15000 }).catch(() => {});
  const dev = await app.evaluate(() => ({
    text: /This account was deleted/.test(document.body.innerText),
    owner: localStorage.getItem("satprep:owner"),
    keys: Object.keys(localStorage).sort(),
  }));
  const leftKeys = dev.keys.filter(x => /^sat-prep-|^satprep:(opened-links|sat-default-checked)/.test(x) || x.includes(before.owner || "@@"));
  check(dev.text && dev.owner === "-" && !leftKeys.length, "[withdraw] student's device: notice shown, owner '-', no progress or per-account keys left", dev);
  await L.shot(app, "p4c-r2-account-deleted");
  check(alog.errors.length === 0, "[withdraw] no page errors", alog.errors);
  await browser.close();
};

scenarios.signout = async () => {
  const { browser } = await L.launch({ autologin: false });
  const app = await browser.newPage();
  const log = L.instrument(app);
  await app.goto(BASE + "?backend=mock", { waitUntil: "load" });
  const { page: p } = await apiPage(browser);
  const k = await student(p, "adult-so@example.com", YEAR - 20, "US", null);
  await app.reload({ waitUntil: "load" });
  // Fix round 3: wait for the app itself (authScreen starts hidden in the HTML), in
  // the foreground (a click in a background tab never completes in headless Chrome).
  await app.bringToFront();
  await app.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", { timeout: 15000 }).catch(() => {});
  if (await app.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(app);
  await app.evaluate(() => { localStorage.setItem("satprep:opened-links", "{}"); localStorage.setItem("sat-prep-stats", JSON.stringify({ total: 3, correct: 2 })); localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "dark" })); });
  await app.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
  await sleep(1500);
  const mid = await app.evaluate(() => Object.keys(localStorage).sort());
  info("[signout] keys while signed in: " + JSON.stringify(mid));
  await Promise.all([app.waitForNavigation({ waitUntil: "load" }).catch(() => {}), app.evaluate(() => SATPREP_ACCOUNT.signout ? SATPREP_ACCOUNT.signout() : document.getElementById("acctSignOut").click())]);
  await sleep(1000);
  const after = await app.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k).slice(0, 80)])));
  // sat-prep-settings / -layout stay on purpose (sync.js KEEP_ON_SIGN_OUT: device preferences).
  const left = Object.keys(after).filter(x => x.includes(k.uid) || /owner:sat-prep-settings|^satprep:(opened-links|sat-default-checked)|^sat-prep-(?!settings$|layout$)/.test(x));
  check(!left.length && after["satprep:owner"] === "-", "[signout] clean sign-out: no sync, settings-owner or progress leftovers", after);
  check(log.errors.length === 0, "[signout] no page errors", log.errors);
  await browser.close();
};

// US card consent: where does the parent find the withdraw link? The notice
// says "in every report and in the confirmation email we send you".
scenarios.cardlink = async () => {
  const { browser } = await L.launch({ autologin: false });
  const { page: p, log } = await apiPage(browser);
  const k = await student(p, "kid-cl@example.com", YEAR - 12, "US", "mum-cl@example.com");
  let r = await call(p, (t) => B.confirmLink("consent", t, true), k.consentToken);
  const notice = JSON.stringify(r.v.notice);
  info("[cardlink] notice promises: " + (notice.match(/withdraw your consent[^"]*|link in every report[^"]*/i) || [""])[0].slice(0, 200));
  await call(p, () => B.clearOutbox());
  r = await call(p, (t) => B.confirmLink("consent-card", t, false, {}), k.consentToken);
  const s = new URL(r.v.url).searchParams.get("session");
  await call(p, (s) => B.mockPay(s, true), s);
  await call(p, (t, s) => B.confirmLink("consent-card-verify", t, false, { session: s }), k.consentToken, s);
  await call(p, (n) => B.runConsentFollowUps({ now: n }), Date.now() + 2 * 86400000);
  let ob = await outbox(p);
  info("[cardlink] mails to the parent after the card consent (+2 days of follow-ups): " + JSON.stringify(ob.filter(m => m.to === "mum-cl@example.com").map(m => m.subject)));
  check(ob.some(m => m.to === "mum-cl@example.com" && m.links.some(l => /a=revoke/.test(l.url))), "[cardlink] card-consent parent gets a confirmation email with the withdraw link (as the notice says)");
  // The student turns daily reports off.
  r = await call(p, () => B.setReportEnabled(false));
  check(r.ok, "[cardlink] the student can turn daily reports off", r);
  await call(p, () => { const days = {}; for (let i = -3; i <= 1; i++) days[new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600 }; return B.saveProgress({ key: "_digest", value: { days }, meta: {}, baseRev: 0 }); });
  await call(p, () => B.clearOutbox());
  await call(p, () => B.runDailyReport({ force: true }));
  ob = await outbox(p);
  check(ob.some(m => m.to === "mum-cl@example.com"), "[cardlink] the consenting parent still gets reports (and the withdraw link) after the student turns reports off", ob.map(m => m.to));
  // Control: with reports on again, the same setup does reach the parent.
  await call(p, () => B.setReportEnabled(true));
  await call(p, () => B.runDailyReport({ force: true }));
  ob = await outbox(p);
  check(ob.some(m => m.to === "mum-cl@example.com" && m.links.some(l => /a=revoke/.test(l.url))), "[cardlink] control: reports on again, the parent gets one with the withdraw link", ob.map(m => m.to));
  check(log.errors.length === 0, "[cardlink] no page errors", log.errors);
  await browser.close();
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
