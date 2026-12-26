#!/usr/bin/env node
/*
 * Tester's Phase 4c browser checks (Chrome, mock backend unless noted):
 *   devices   two browser profiles = two devices; the mock's IndexedDB "server"
 *             is handed from one to the other between syncs (the device that
 *             doesn't hold it is offline), incl. use on both between syncs and
 *             a device that already had progress before its first sign-in
 *   tabs      two tabs of one profile: the other tab signs out and a second
 *             student signs in while the first tab is still open; the old tab
 *             must lock (fix round 1: no syncing, no writes, "Reload")
 *   tabs2     the same, then the second student reloads the old tab (it opens
 *             as them); later the first student signs in on a third tab
 *   shared    shared computer: A signs out, B signs in, B signs out, A again
 *   consent   under-age per country by birth year (US 12/13, India 17,
 *             Germany 16): pending, nothing uploaded, parent confirms, upload.
 *             Fix round 2: the consent page shows the full notice and an
 *             unticked sharing opt-in; US = card check on the mock's fake
 *             checkout (decline, then pay), Brazil = email plus (follow-up email
 *             after the mock's 30 s); contact requests wait for the parent's
 *             approval (US, sharing on) or are refused (Brazil, sharing off);
 *             the parent row in Settings has no Remove button
 *   slow      every server call takes 6 s during the first sign-in sync
 *   layout    sign-up at 360px, 390x844, 1280x800; the mock inbox button
 *   supabase  the real supabase-js (from jsDelivr) against a fake project:
 *             offline start with an expired token, revoked session
 *   sbreal    real supabase-js, password sign-in against a fake GoTrue/PostgREST
 *             (interceptor): saved session has user.id, two tabs stay unlocked
 *             through token refreshes, sign-out in one tab locks the other
 *   sbmagic   the same for a link sign-in (session from the URL hash)
 * Serve the repo first:  python3 -m http.server 5500 --bind 127.0.0.1
 *   node tests/p4c-tester-browser-test.js [scenario ...]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const YEAR = new Date().getFullYear();
const ROOT = path.resolve(__dirname, "..");
const READING = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/reading.json"), "utf8")).questions;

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
// A confirmed account with birth year and country (mock Google + finish setting up).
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
  if (ok && await page.evaluate(() => !document.getElementById("onboarding").hidden)) { await L.skipOnboarding(page); await sleep(300); }
  return ok;
}
// The lock a tab shows once another tab signed out or signed someone else in.
const lockOf = (page) => page.evaluate(() => {
  const p = document.querySelector('#authScreen [data-panel="notice"]');
  return {
    locked: document.body.dataset.locked === "1",
    shown: !document.getElementById("authScreen").hidden && !!p && !p.hidden,
    title: p ? p.querySelector("[data-notice-title]").textContent : null,
  };
});
const waitLock = (page, timeout = 10000) => page.waitForFunction(() => document.body.dataset.locked === "1", { timeout }).then(() => true).catch(() => false);
async function playSet(page, section, n, rightEvery = 2) {
  await page.click(`.section-card[data-section=${section}]`);
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < n; i++) {
    await L.answer(page, i % rightEvery === 0);
    await sleep(350);
    if (i < n - 1) { await L.next(page); await sleep(120); }
  }
  await page.click("#backBtn");
  await sleep(300);
  // A "leave the set?" confirm may appear; the instrumented dialog handler accepts it.
  await L.waitScreen(page, "landing", 10000).catch(() => {});
}
const getDb = (page) => page.evaluate(() => new Promise((res, rej) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const db = r.result; const q = db.transaction("kv").objectStore("kv").get("db"); q.onsuccess = () => { res(q.result || null); db.close(); }; q.onerror = () => rej(q.error); };
  r.onerror = () => rej(r.error);
}));
const setDb = (page, value) => page.evaluate((v) => new Promise((res, rej) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const db = r.result; const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, "db"); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error); };
  r.onerror = () => rej(r.error);
}), value);
const serverRows = (db, email) => {
  const u = Object.values(db.users).find(x => x.email === email);
  return u ? db.progress[u.id] || {} : null;
};
const sval = (db, email, key) => { const r = serverRows(db, email); return r && r[key] ? r[key].value : null; };
const offline = (page, on) => page.evaluate((o) => SATPREP_ACCOUNT.backend.setSimulatedOffline(o), on);
const syncNow = (page) => page.evaluate(() => SATPREP_ACCOUNT.engine.syncNow().then(r => ({ ok: r.ok, pushed: r.pushed, applied: r.applied })));
const local = (page, k) => page.evaluate((key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return "unparseable"; } }, k);
const ids = (m) => Object.values(m || {}).flat().map(x => x.id).sort();
const seenAll = (s) => Object.values(s || {}).flat();

const scenarios = {};

// ── Two devices (two Chrome profiles) sharing the mock server by hand-over ──
scenarios.devices = async () => {
  const A = await openProfile();
  const B = await openProfile();
  const email = "twin@example.com";
  await mkUser(A.page, email, YEAR - 30, "IN");
  check(await enter(A.page), "[devices] A: signed in, app open");
  await playSet(A.page, "math", 4);
  await syncNow(A.page);
  const aStats1 = await local(A.page, "sat-prep-stats");
  const aMist1 = await local(A.page, "sat-prep-mistakes");
  info("A after 4 math answers: total " + aStats1.total + ", weak spots " + ids(aMist1).length);

  // B had been used before accounts existed: its own progress, already migrated.
  // It's on the device before the app loads (written from privacy.html, which
  // has no app scripts): a page already open on a fresh device is in guest mode
  // (first-visit flow), whose write guard drops progress writes.
  const own = READING.slice(0, 4).map(q => q.id);
  await B.page.goto(BASE + "privacy.html", { waitUntil: "load" });
  await B.page.evaluate((o, t) => {
    localStorage.setItem("sat-prep-schema", "6");
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 8 }));
    localStorage.setItem("sat-prep-stats", JSON.stringify({ v: 1, total: 6, correct: 3, sets: 1, since: "2026-09-01", topics: {} }));
    localStorage.setItem("sat-prep-seen", JSON.stringify({ reading: o, writing: [], math: [] }));
    const m = { [t]: [{ id: o[0], timesMissed: 1, timesFixed: 0, due: "2026-10-01" }] };
    localStorage.setItem("sat-prep-mistakes", JSON.stringify(m));
    localStorage.setItem("sat-prep-mistakes-copy", JSON.stringify(m));
  }, own, READING[0].t);
  await setDb(B.page, await getDb(A.page));
  // A device whose only progress is SAT's from before accounts, at the root: the home page as a
  // visitor (owner, 2026-12-08: the root opens the scholarship platform even with old SAT history;
  // account.js onlyOldSatProgress). Visitor mode writes nothing, so the progress is still all there
  // for the first sign-in below, which merges it as before.
  const bBefore = await B.page.evaluate(() => JSON.stringify(["sat-prep-stats", "sat-prep-seen", "sat-prep-mistakes"].map(k => localStorage.getItem(k))));
  await B.page.goto(BASE, { waitUntil: "networkidle0" });
  // (Which page a visitor gets at the root is the router's: here the suite's SAT hook, with SAT brought
  // back by tests/lib.js; on the live site the scholarship home, tests/scholarship-only-test.js.)
  await B.page.waitForFunction(() => !document.getElementById("examPicker").hidden || !document.getElementById("examHome").hidden, { timeout: 20000 }).catch(() => {});
  const bAt = await B.page.evaluate((b) => ({ guest: document.body.dataset.guest || "", home: !document.getElementById("examPicker").hidden || !document.getElementById("examHome").hidden,
    auth: document.getElementById("authScreen").hidden ? "" : [...document.querySelectorAll("#authScreen [data-panel]")].filter(p => !p.hidden).map(p => p.dataset.panel).join(),
    kept: JSON.stringify(["sat-prep-stats", "sat-prep-seen", "sat-prep-mistakes"].map(k => localStorage.getItem(k))) === b }), bBefore);
  check(bAt.guest === "1" && bAt.home && !bAt.auth && bAt.kept, "[devices] B (only SAT progress from before accounts): visitor mode at the root, not the sign-in screen; its progress untouched", bAt);
  await B.page.evaluate(async (e) => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: e }); }, email);
  check(await enter(B.page), "[devices] B: same account signs in on a device that already had progress");
  await sleep(1000);
  const bStats = await local(B.page, "sat-prep-stats");
  const bMist = await local(B.page, "sat-prep-mistakes");
  const bSeen = await local(B.page, "sat-prep-seen");
  check(bStats.total === Math.max(6, aStats1.total), "[devices] B first sign-in: stats merged by max", { b: bStats.total, a: aStats1.total, device: 6 });
  check(ids(bMist).includes(own[0]) && ids(aMist1).every(i => ids(bMist).includes(i)), "[devices] B first sign-in: weak spots from both", { b: ids(bMist), a: ids(aMist1) });
  check(own.every(i => seenAll(bSeen).includes(i)), "[devices] B first sign-in: B's seen questions kept");
  const bProfile = await local(B.page, "sat-prep-profile");
  info("B profile after first sign-in (lww, device's age unknown => account wins): " + JSON.stringify(bProfile));

  // Hand the server back to A; A syncs and gets B's data.
  await setDb(A.page, await getDb(B.page));
  await syncNow(A.page);
  await sleep(500);
  check(ids(await local(A.page, "sat-prep-mistakes")).includes(own[0]), "[devices] A pulls B's device-only weak spot");
  check(await A.page.evaluate((o) => o.every(i => seenIds.reading.has(i)), own), "[devices] A's open page learns B's seen questions (in memory, not only in storage)");

  // Concurrent use: both offline, both practise, then sync one after the other.
  await offline(A.page, true); await offline(B.page, true);
  const before = (await local(A.page, "sat-prep-stats")).total;
  await playSet(A.page, "rw", 3, 1); // all wrong except the first? rightEvery=1 -> all right
  await playSet(B.page, "math", 5, 3);
  const aLocal = await local(A.page, "sat-prep-stats"), bLocal = await local(B.page, "sat-prep-stats");
  const aSeen = seenAll(await local(A.page, "sat-prep-seen")), bSeen2 = seenAll(await local(B.page, "sat-prep-seen"));
  const aM = ids(await local(A.page, "sat-prep-mistakes")), bM = ids(await local(B.page, "sat-prep-mistakes"));
  await offline(A.page, false);
  await syncNow(A.page);
  await setDb(B.page, await getDb(A.page));
  await offline(B.page, false);
  await syncNow(B.page);
  await setDb(A.page, await getDb(B.page));
  await syncNow(A.page);
  const db = await getDb(A.page);
  const fin = sval(db, email, "sat-prep-stats");
  const finSeen = seenAll(sval(db, email, "sat-prep-seen"));
  const finM = ids(sval(db, email, "sat-prep-mistakes"));
  const added = (aLocal.total - before) + (bLocal.total - before);
  check(fin.total >= Math.max(aLocal.total, bLocal.total) && fin.total <= before + added, "[devices] concurrent use: total between max and true sum (not double counted)", { fin: fin.total, a: aLocal.total, b: bLocal.total, trueSum: before + added });
  info(`concurrent use: server total ${fin.total}, true ${before + added} (undercount ${before + added - fin.total}, by design)`);
  check(aSeen.concat(bSeen2).every(i => finSeen.includes(i)), "[devices] concurrent use: every seen question from both devices kept");
  check(aM.concat(bM).every(i => finM.includes(i)), "[devices] concurrent use: every weak spot from both devices kept", { aM, bM, finM });
  const aEnd = await local(A.page, "sat-prep-stats"), bEnd = await local(B.page, "sat-prep-stats");
  check(aEnd.total === fin.total && JSON.stringify(ids(await local(A.page, "sat-prep-mistakes"))) === JSON.stringify(finM), "[devices] A converged with the server");
  check(bEnd.total === fin.total, "[devices] B converged with the server", { b: bEnd.total, fin: fin.total });
  await L.shot(A.page, "p4c-t-devices-A");
  check(A.log.errors.length === 0 && B.log.errors.length === 0, "[devices] no page errors", A.log.errors.concat(B.log.errors));
  await A.browser.close(); await B.browser.close();
};

// ── Two tabs, one profile: another student signs in from the other tab ──
async function twoTabs() {
  const T = await openProfile();
  const p1 = T.page;
  // B exists with progress on the server.
  await mkUser(p1, "sib-b@example.com", YEAR - 30, "IN");
  check(await enter(p1), "[tabs] B set up");
  await playSet(p1, "math", 3);
  await syncNow(p1);
  await p1.click("#settingsBtn"); await p1.click("#acctSignOut");
  await waitPanel(p1, "signin");
  // A signs in in tab 1 and practises.
  await mkUser(p1, "sib-a@example.com", YEAR - 30, "IN");
  check(await enter(p1), "[tabs] A signed in in tab 1");
  await p1.evaluate(() => { localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "minutes", amount: 45 })); });
  await playSet(p1, "rw", 3);
  await syncNow(p1);
  const db0 = await getDb(p1);
  const aBefore = Object.keys(serverRows(db0, "sib-a@example.com")).sort();
  const bBefore = JSON.parse(JSON.stringify(serverRows(db0, "sib-b@example.com")));
  const aSeen = seenAll(sval(db0, "sib-a@example.com", "sat-prep-seen"));
  const bSeen = seenAll(sval(db0, "sib-b@example.com", "sat-prep-seen"));
  info("A server keys: " + aBefore.join(","));
  // Tab 2: the app opens as A; A's sibling signs out and signs in as B.
  const p2 = await T.browser.newPage();
  const log2 = L.instrument(p2);
  check(await enter(p2), "[tabs] tab 2 opens as A");
  await p2.click("#settingsBtn"); await p2.click("#acctSignOut");
  await waitPanel(p2, "signin");
  await p2.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "sib-b@example.com" }); });
  check(await enter(p2), "[tabs] tab 2: B signed in");
  return { T, p1, p2, log2, aBefore, bBefore, aSeen, bSeen };
}

scenarios.tabs = async () => {
  const { T, p1, p2, aSeen, bSeen, bBefore } = await twoTabs();
  // Tab 1 is still open with A's page. Since fix round 1 it locks as soon as
  // the other tab signs out (or signs B in), and stops syncing and writing.
  check(await waitLock(p1), "[tabs] tab 1 locks once the other tab signs out / signs B in");
  const lock = await lockOf(p1);
  check(lock.locked && lock.shown && /another tab/.test(lock.title || ""), "[tabs] tab 1 shows the lock screen (\"... in another tab\", Reload)", lock);
  // Someone uses tab 1 anyway: script.js's writes are refused (as if answering).
  await p1.bringToFront();
  const wrote = await p1.evaluate(() => {
    localStorage.setItem("sat-prep-goal", JSON.stringify({ type: "questions", amount: 99 }));
    localStorage.setItem("sat-prep-seen", JSON.stringify({ math: ["stale-tab-id"] }));
    try { window.dispatchEvent(new Event("beforeunload")); } catch (_) {}
    return [localStorage.getItem("sat-prep-goal"), localStorage.getItem("sat-prep-seen")];
  });
  check(!String(wrote[0]).includes("99") && !String(wrote[1]).includes("stale-tab-id"), "[tabs] the locked tab's writes don't reach localStorage", wrote);
  const st1engine = await p1.evaluate(() => SATPREP_ACCOUNT.engine && SATPREP_ACCOUNT.engine.status().state);
  info("tab 1 engine state: " + st1engine);
  await sleep(6000);
  await syncNow(p2);
  const db = await getDb(p2);
  const bSeenNow = seenAll(sval(db, "sib-b@example.com", "sat-prep-seen"));
  const aInB = aSeen.filter(i => bSeenNow.includes(i));
  const bLost = bSeen.filter(i => !bSeenNow.includes(i));
  check(aInB.length === 0, "[tabs] A's progress (from the old tab) doesn't end up in B's account", { aSeenInB: aInB.length, of: aSeen.length });
  check(bLost.length === 0, "[tabs] B's seen questions aren't lost", { lost: bLost.length, of: bSeen.length });
  info("B's stats before/after: " + JSON.stringify(bBefore["sat-prep-stats"].value.total) + " -> " + JSON.stringify(sval(db, "sib-b@example.com", "sat-prep-stats").total));
  info("B's profile row now: " + JSON.stringify(sval(db, "sib-b@example.com", "sat-prep-profile")) + "; goal row: " + JSON.stringify(sval(db, "sib-b@example.com", "sat-prep-goal")));
  const st1 = await p1.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("satprep:sync:")).map(k => [k, JSON.parse(localStorage.getItem(k)).initialized]));
  info("sync states on the device: " + JSON.stringify(st1));
  await L.shot(p1, "p4c-t-tabs-tab1");
  // Reload: tab 1 opens as B, the account signed in on this browser now.
  await p1.click('[data-panel="notice"] [data-notice-primary]');
  check(await waitPanel(p1, "app", 20000), "[tabs] Reload opens tab 1 again");
  const t1Email = await p1.evaluate(() => document.getElementById("acctEmail").textContent);
  check(/sib-b@example.com/.test(t1Email), "[tabs] after Reload tab 1 is B's", t1Email);

  // Later: B signs out (tab 2), A signs in again. A's server data must be intact.
  const aRowsBefore = JSON.parse(JSON.stringify(serverRows(db, "sib-a@example.com")));
  await p1.close();
  await p2.click("#settingsBtn"); await p2.click("#acctSignOut");
  await waitPanel(p2, "signin");
  await p2.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "sib-a@example.com" }); });
  check(await enter(p2), "[tabs] A signs in again in tab 2");
  await sleep(1500);
  await syncNow(p2);
  const db2 = await getDb(p2);
  const aRows = serverRows(db2, "sib-a@example.com");
  const nulled = Object.keys(aRowsBefore).filter(k => aRowsBefore[k].value !== null && (!aRows[k] || aRows[k].value === null));
  check(nulled.length === 0, "[tabs] A's server progress intact after signing in again", { deletedOnServer: nulled });
  check(JSON.stringify(await local(p2, "sat-prep-goal")) === JSON.stringify({ type: "minutes", amount: 45 }), "[tabs] A's goal back on the device", await local(p2, "sat-prep-goal"));
  await T.browser.close();
};

scenarios.tabs2 = async () => {
  const { T, p1, p2, bBefore } = await twoTabs();
  // Since fix round 1 tab 1 locks (instead of showing sign-in on supabase-js's
  // cross-tab SIGNED_OUT); B, sitting at tab 1 now, presses Reload.
  check(await waitLock(p1), "[tabs2] tab 1 locks after the other tab signed out and B signed in");
  // supabase-js's cross-tab SIGNED_OUT / SIGNED_IN events reaching the locked tab change nothing.
  await p1.evaluate(() => { try { window.dispatchEvent(new StorageEvent("storage", { key: "satprep:mock-session" })); } catch (_) {} });
  check((await lockOf(p1)).shown, "[tabs2] tab 1 stays on the lock screen");
  await p1.bringToFront();
  await p1.click('[data-panel="notice"] [data-notice-primary]');
  check(await waitPanel(p1, "app", 20000), "[tabs2] Reload: tab 1 opens as B");
  await sleep(8000);
  await syncNow(p2).catch(() => null);
  await sleep(1000);
  const db = await getDb(p2);
  const bNow = serverRows(db, "sib-b@example.com");
  const lost = Object.keys(bBefore).filter(k => bBefore[k].value !== null && (!bNow[k] || bNow[k].value === null));
  check(lost.length === 0, "[tabs2] B's server progress survives B signing in over A's old tab", { deletedOnServer: lost });
  const stashes = await p2.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")).map(k => ({ k, keys: Object.keys(JSON.parse(localStorage.getItem(k)).keys) })));
  info("stashes: " + JSON.stringify(stashes));
  const aId = Object.values(db.users).find(u => u.email === "sib-a@example.com").id;
  const bSeen = seenAll(bBefore["sat-prep-seen"].value);
  const stashSeen = await p2.evaluate((id) => { const s = JSON.parse(localStorage.getItem("satprep:stash:" + id) || "null"); return s && s.keys["sat-prep-seen"] ? JSON.parse(s.keys["sat-prep-seen"]) : null; }, aId);
  const leak = seenAll(stashSeen).filter(i => bSeen.includes(i));
  check(leak.length === 0, "[tabs2] A's set-aside progress holds only A's data (not B's)", { bSeenInAsStash: leak.length, of: bSeen.length });
  // A signs in later: does B's progress end up in A's account?
  const p3 = await T.browser.newPage();
  await p3.goto(BASE, { waitUntil: "networkidle0" });
  await waitPanel(p3, "app", 10000);
  await p3.evaluate(() => SATPREP_ACCOUNT.backend.signOut());
  await p3.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "sib-a@example.com" }); });
  await enter(p3);
  await sleep(1500);
  await syncNow(p3);
  const db3 = await getDb(p3);
  const aSeenNow = seenAll(sval(db3, "sib-a@example.com", "sat-prep-seen"));
  const inA = bSeen.filter(i => aSeenNow.includes(i));
  check(inA.length === 0, "[tabs2] B's progress doesn't end up in A's account when A signs in later", { bSeenInA: inA.length, of: bSeen.length });
  await T.browser.close();
};

// ── Shared computer: A out, B in, B out, A in ──
scenarios.shared = async () => {
  const T = await openProfile();
  const p = T.page;
  await mkUser(p, "share-a@example.com", YEAR - 30, "IN");
  await enter(p);
  await playSet(p, "math", 3);
  await syncNow(p);
  const aStats = await local(p, "sat-prep-stats");
  await p.evaluate(() => localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "dark", fontSize: "l" })));
  await sleep(4500);
  await p.click("#settingsBtn"); await p.click("#acctSignOut");
  await waitPanel(p, "signin");
  const left = await p.evaluate(() => Object.keys(localStorage).sort());
  info("after A signs out: " + left.join(","));
  check(!left.some(k => k.startsWith("satprep:stash:")), "[shared] clean sign-out: nothing stashed");
  await mkUser(p, "share-b@example.com", YEAR - 30, "IN");
  await enter(p);
  check((await local(p, "sat-prep-stats") || { total: 0 }).total === 0 || (await local(p, "sat-prep-stats")) === null, "[shared] B starts clean (no A stats)", await local(p, "sat-prep-stats"));
  check(await p.evaluate(() => seenIds.math.size === 0), "[shared] B: no A seen questions in memory");
  const bSettings = await local(p, "sat-prep-settings");
  info("B inherits the device's display settings: " + JSON.stringify(bSettings));
  await sleep(5000);
  const db = await getDb(p);
  const bSet = sval(db, "share-b@example.com", "sat-prep-settings");
  info("B's account now holds settings: " + JSON.stringify(bSet));
  check(JSON.stringify(bSet) !== JSON.stringify({ theme: "dark", fontSize: "l" }), "[shared] A's display settings left on the device aren't uploaded into B's account", bSet);
  await playSet(p, "rw", 2);
  // B signs out while offline: progress is set aside for B.
  await offline(p, true);
  await playSet(p, "math", 1);
  await p.click("#settingsBtn"); await p.click("#acctSignOut");
  await waitPanel(p, "signin");
  await offline(p, false);
  const stash = await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")));
  check(stash.length === 1, "[shared] offline sign-out: B's unsynced progress set aside", stash);
  await p.evaluate(async () => { await SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "share-a@example.com" }); });
  await enter(p);
  await sleep(1000);
  check((await local(p, "sat-prep-stats")).total === aStats.total, "[shared] A signs in again: A's stats back, none of B's", { got: (await local(p, "sat-prep-stats")).total, want: aStats.total });
  check(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")).length === 1), "[shared] B's stash still kept for B");
  await T.browser.close();
};

// ── Under-age per country ──
scenarios.consent = async () => {
  const cases = [
    { tag: "US 12-13 (born " + (YEAR - 13) + ")", by: YEAR - 13, c: "US", pending: true },
    { tag: "US 13-14 (born " + (YEAR - 14) + ")", by: YEAR - 14, c: "US", pending: false },
    { tag: "India 17 (born " + (YEAR - 17) + ")", by: YEAR - 17, c: "IN", pending: true },
    { tag: "India 18-19 (born " + (YEAR - 19) + ")", by: YEAR - 19, c: "IN", pending: false },
    { tag: "Germany 16 (born " + (YEAR - 16) + ")", by: YEAR - 16, c: "DE", pending: true },
    { tag: "Germany 17 (born " + (YEAR - 17) + ")", by: YEAR - 17, c: "DE", pending: false },
    { tag: "Brazil (default 16), born " + (YEAR - 16), by: YEAR - 16, c: "BR", pending: true },
  ];
  for (const k of cases) {
    const T = await openProfile();
    const p = T.page;
    // The sign-up form. Fix round 3 (F2): it never asks for a parent (a neutral
    // age screen); a student who needs one is asked once the birth year is saved.
    await p.click('[data-panel="signin"] [data-go="signup"]');
    await waitPanel(p, "signup");
    const email = "kid-" + k.c.toLowerCase() + "-" + k.by + "@example.com";
    await fill(p, "signup", { email, password: "correct-horse-1", grade: "9", birthYear: k.by, country: k.c });
    const parentField = await p.$eval('[data-panel="signup"]', f => !!f.querySelector("[name=parentEmail], [data-parent]"));
    check(!parentField, `[consent] ${k.tag}: no parent field on the sign-up form (F2)`, parentField);
    await p.click('[data-panel="signup"] .auth-submit');
    await waitPanel(p, "check-email");
    const mails = await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
    const verify = mails.find(m => m.to === email && /Confirm your ExamStdy email/.test(m.subject));
    await p.goto(verify.links[0].url, { waitUntil: "networkidle0" });
    if (!k.pending) {
      check(await waitPanel(p, "app"), `[consent] ${k.tag}: straight into the app`);
      await T.browser.close();
      continue;
    }
    check(await waitPanel(p, "consent"), `[consent] ${k.tag}: asked for a parent once the account exists`, await panelOf(p));
    await fill(p, "consent", { parentEmail: "mum-" + k.c.toLowerCase() + "@example.com" });
    await p.click('[data-panel="consent"] .auth-submit');
    check(await waitPanel(p, "consent-sent"), `[consent] ${k.tag}: consent requested`, await panelOf(p));
    const req = (await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => /confirm your child/i.test(m.subject));
    check(!!req && req.to === "mum-" + k.c.toLowerCase() + "@example.com", `[consent] ${k.tag}: email to the parent`);
    await p.click('[data-panel="consent-sent"] [data-act="enter"]');
    await waitPanel(p, "app");
    if (await p.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(p);
    // Count saveProgress calls.
    await p.evaluate(() => { const b = SATPREP_ACCOUNT.backend; const s = b.saveProgress.bind(b); window.__saves = 0; b.saveProgress = (...a) => { window.__saves++; return s(...a); }; });
    await playSet(p, "math", 3);
    await p.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
    await sleep(5000);
    const db = await getDb(p);
    check(Object.keys(serverRows(db, email)).length === 0 && await p.evaluate(() => window.__saves) === 0, `[consent] ${k.tag}: nothing uploaded while pending`, { rows: Object.keys(serverRows(db, email)), saves: await p.evaluate(() => window.__saves) });
    check(await p.evaluate(() => !document.getElementById("accountBanner").hidden), `[consent] ${k.tag}: waiting-for-parent banner shown`);
    // Contacts can't be added while pending.
    const cErr = await p.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.setParentContacts(["tutor@example.com"]); return null; } catch (e) { return e.code; } });
    check(cErr === "consent-required", `[consent] ${k.tag}: no report contacts while pending`, cErr);
    if (k.c !== "US" && k.c !== "BR") { await T.browser.close(); continue; }
    // The parent opens the link (new tab): the full notice and the sharing choice first.
    const card = k.c === "US";
    const cp = await T.browser.newPage();
    const cpLog = L.instrument(cp);
    await cp.goto(req.links[0].url, { waitUntil: "networkidle0" });
    await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
    const preview = await getDb(cp);
    check(preview.profiles[Object.values(preview.users).find(u => u.email === email).id].consentStatus === "pending", `[consent] ${k.tag}: opening the link alone doesn't confirm (mail scanners)`);
    const page0 = await cp.evaluate(() => ({
      notice: document.getElementById("cfPoints").textContent,
      share: !document.getElementById("cfShareRow").hidden, shareOn: document.getElementById("cfShare").checked,
      go: document.getElementById("cfGo").textContent,
    }));
    // Fix round 3: time zone and the parent's email in "What we collect"; sharing only with the card check (R1).
    const needs = ["What we collect", "birth year, country, grade and time zone", "practice answers and scores", "study time", "Why",
      ...(card ? ["only the tutors or teachers you approve", "without allowing any sharing"] : ["Only you", "can't share their progress with anyone else"]),
      "review, download or delete", "withdraw your consent", "privacy@examstdy.com"];
    check(needs.every(x => page0.notice.includes(x)), `[consent] ${k.tag}: consent page shows the full notice (B3)`, needs.filter(x => !page0.notice.includes(x)));
    check(card ? page0.share && !page0.shareOn : !page0.share, `[consent] ${k.tag}: ${card ? "sharing opt-in shown and unticked by default" : "no sharing opt-in (email plus can't allow sharing)"}`, page0);
    check(card ? /card check/i.test(page0.go) : /I agree/.test(page0.go), `[consent] ${k.tag}: ${card ? "card check" : "email plus"} button`, page0.go);
    await L.shot(cp, "p4c-t-consent-notice-" + k.c);
    // US: allow sharing; Brazil: leave it off.
    if (card) await cp.click("#cfShareRow");
    if (card) {
      // The card is declined first: still pending, the page says so.
      await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfGo")]);
      check(/a=card-checkout/.test(cp.url()), `[consent] ${k.tag}: goes to the (fake) card checkout`, cp.url());
      await cp.waitForSelector("#cfAlt:not([hidden])", { timeout: 10000 });
      await L.shot(cp, "p4c-t-consent-checkout");
      await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfAlt")]);
      await cp.waitForFunction(() => !document.getElementById("cfError").hidden, { timeout: 10000 }).catch(() => {});
      const declined = await cp.evaluate(() => document.getElementById("cfError").textContent);
      check(/declined/i.test(declined), `[consent] ${k.tag}: a declined card says so and confirms nothing`, declined);
      const dbD = await getDb(cp);
      check(dbD.profiles[Object.values(dbD.users).find(u => u.email === email).id].consentStatus === "pending", `[consent] ${k.tag}: still pending after a declined card`);
      // Then paid.
      await cp.click("#cfShareRow");
      await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfGo")]);
      await cp.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
      await Promise.all([cp.waitForNavigation({ waitUntil: "networkidle0" }), cp.click("#cfGo")]);
    } else {
      await cp.click("#cfGo");
    }
    await cp.waitForFunction(() => /Thank you/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 });
    const doneText = await cp.$eval("#cfText", el => el.textContent);
    check(card ? /refunded/.test(doneText) && /allowed sharing/.test(doneText) : /email you once more/.test(doneText) && /Only you get reports/.test(doneText), `[consent] ${k.tag}: confirmation text matches the method and the sharing choice`, doneText);
    await L.shot(cp, "p4c-t-consent-confirmed-" + k.c);
    check(cpLog.errors.length === 0, `[consent] ${k.tag}: no errors on confirm.html`, cpLog.errors);
    await cp.close();
    // Back in the student's tab: the poll runs every 60 s or on visibility; reload is quickest.
    await p.bringToFront();
    await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await sleep(3000);
    let rows = Object.keys(serverRows(await getDb(p), email));
    if (!rows.length) { info(`${k.tag}: not uploaded 3 s after the parent confirmed (poll is 60 s); reloading`); await enter(p); await sleep(3000); rows = Object.keys(serverRows(await getDb(p), email)); }
    check(rows.includes("sat-prep-stats") && rows.includes("sat-prep-seen"), `[consent] ${k.tag}: after the parent confirms, progress uploads`, rows);
    const me = await p.evaluate(async () => { const u = await SATPREP_ACCOUNT.backend.currentUser(); return { contacts: u.contacts, profile: u.profile }; });
    check(me.contacts.length === 1 && me.contacts[0].kind === "parent" && me.contacts[0].status === "active", `[consent] ${k.tag}: the parent is the first report contact`, me.contacts);
    check(me.profile.consentMethod === (card ? "card" : "email_plus") && me.profile.shareAllowed === card, `[consent] ${k.tag}: method and sharing choice recorded`, me.profile);
    // Email plus: the confirmatory email after the delay (30 s in the mock).
    if (!card) {
      const fu = await p.evaluate(async () => (await SATPREP_ACCOUNT.backend.runConsentFollowUps({ now: Date.now() + 31000 })).sent);
      const fuMail = (await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).find(m => /You confirmed/.test(m.subject));
      check(fu === 1 && fuMail && fuMail.links.some(l => /a=revoke/.test(l.url)), `[consent] ${k.tag}: email-plus follow-up with a withdraw link`, { fu, subject: fuMail && fuMail.subject });
    }
    // Settings: the parent row can't be removed; a tutor request waits for the parent (or is refused).
    await p.click("#settingsBtn");
    await sleep(400);
    const prow = await p.evaluate(() => { const li = [...document.querySelectorAll("#acctContacts li")].find(x => /\(parent\)/.test(x.textContent)); return li ? { remove: !!li.querySelector("[data-remove]"), text: li.textContent } : null; });
    check(prow && !prow.remove && /Consenting parent; can be changed only by the parent/.test(prow.text), `[consent] ${k.tag}: no Remove for the consenting parent`, prow);
    const addShown = await p.evaluate(() => !document.getElementById("acctAddForm").hidden);
    check(addShown === card, `[consent] ${k.tag}: the add-contact form is ${card ? "shown (sharing allowed)" : "hidden (sharing off)"}`, addShown);
    if (card) {
      await p.type("#acctAddEmail", "tutor-us@example.com");
      await p.click("#acctAddForm button[type=submit]");
      await sleep(1500);
      const st = await p.evaluate(() => [...document.querySelectorAll("#acctContacts li")].map(li => li.textContent));
      check(st.some(t => /tutor-us@example.com/.test(t) && /Waiting for your parent to approve/.test(t)), `[consent] ${k.tag}: the tutor request waits for the parent`, st);
      const out = await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
      check(!out.some(m => m.to === "tutor-us@example.com"), `[consent] ${k.tag}: nothing sent to the tutor before approval`);
      const ap = out.find(m => m.to === "mum-us@example.com" && /Approve a tutor/.test(m.subject));
      check(!!ap, `[consent] ${k.tag}: the parent gets the approval email`);
      if (ap) {
        const apPage = await T.browser.newPage();
        await apPage.goto(ap.links.find(l => /a=approve/.test(l.url)).url, { waitUntil: "networkidle0" });
        await apPage.waitForSelector("#cfGo:not([hidden])", { timeout: 10000 });
        await apPage.click("#cfGo");
        await apPage.waitForFunction(() => /Approved/.test(document.getElementById("cfTitle").textContent), { timeout: 10000 }).catch(() => {});
        await apPage.close();
        const out2 = await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox());
        check(out2.some(m => m.to === "tutor-us@example.com" && /Confirm to get/.test(m.subject)), `[consent] ${k.tag}: after approval the tutor gets the confirm invite`);
      }
    } else {
      const sErr = await p.evaluate(async () => { try { await SATPREP_ACCOUNT.backend.setParentContacts(["tutor-br@example.com"]); return null; } catch (e) { return e.code; } });
      check(sErr === "sharing-off", `[consent] ${k.tag}: without the sharing opt-in, contact requests are refused`, sErr);
    }
    check(T.log.errors.length === 0, `[consent] ${k.tag}: no page errors`, T.log.errors);
    await T.browser.close();
  }
};

// ── Slow server during the first sync ──
scenarios.slow = async () => {
  const T = await openProfile();
  const p = T.page;
  await mkUser(p, "slow@example.com", YEAR - 30, "IN");
  await enter(p);
  await playSet(p, "math", 4);
  await syncNow(p);
  const want = await local(p, "sat-prep-stats");
  // Same account on a "new device": clear the device, keep the server and the session.
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("sat-prep-") || k.startsWith("satprep:sync") || k === "satprep:account") localStorage.removeItem(k); });
  // Every server call now takes 6 s.
  await p.evaluateOnNewDocument((ms) => {
    window.__slowMs = ms;
    let v;
    Object.defineProperty(window, "SATPREP_BACKEND", {
      configurable: true,
      get: () => v,
      set: (x) => {
        const create = x.create;
        v = { ...x, create: () => {
          const b = create();
          for (const m of ["loadProgress", "saveProgress", "currentUser"]) {
            const f = b[m].bind(b);
            b[m] = async (...a) => { await new Promise(r => setTimeout(r, window.__slow === false ? 0 : (window.__slowMs || 6000))); return f(...a); };
          }
          return b;
        } };
      },
    });
  }, parseInt(process.env.SLOW_MS || "6000", 10));
  const t0 = Date.now();
  await p.goto(BASE, { waitUntil: "domcontentloaded" });
  const sawLoading = await waitPanel(p, "loading", 9000);
  const opened = await waitPanel(p, "app", 40000);
  const secs = (Date.now() - t0) / 1000;
  check(sawLoading, "[slow] a loading panel shows during the slow first sync");
  check(opened, `[slow] app opens (after ${secs.toFixed(1)} s)`);
  // Answer while the (timed-out) first sync is still running.
  if (await p.evaluate(() => !document.getElementById("onboarding").hidden)) { info("[slow] onboarding shown because the first sync timed out before the account's progress arrived"); await L.shot(p, "p4c-t-slow-onboarding"); await L.skipOnboarding(p); }
  await playSet(p, "rw", 2);
  await sleep(parseInt(process.env.SLOW_MS || "6000", 10) * 5);
  await p.evaluate(() => { window.__slow = false; });
  await syncNow(p);
  await sleep(1000);
  const got = await local(p, "sat-prep-stats");
  check(got.total >= want.total, "[slow] the account's earlier progress arrived", { got: got.total, want: want.total });
  const db = await getDb(p);
  check(sval(db, "slow@example.com", "sat-prep-stats").total === got.total, "[slow] device and server agree");
  const profile = await local(p, "sat-prep-profile");
  info("[slow] profile after: " + JSON.stringify(profile));
  check(T.log.errors.length === 0, "[slow] no page errors", T.log.errors);
  await T.browser.close();
};

// ── Layout ──
scenarios.layout = async () => {
  for (const [w, h, tag] of [[360, 740, "360"], [390, 844, "390x844"], [430, 900, "430x900"], [1280, 800, "1280x800"]]) {
    const vp = { width: w, height: h, ...(w < 800 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) };
    const T = await openProfile(vp);
    const p = T.page;
    for (const panelName of ["signin", "signup"]) {
      if (panelName === "signup") {
        await p.click('[data-panel="signin"] [data-go="signup"]');
        await waitPanel(p, "signup");
        await fill(p, "signup", { birthYear: YEAR - 14, country: "IN" });
      }
      const rep = await L.overflowReport(p);
      check(rep.scrollWidth <= rep.vw + 1 && rep.offenders.length === 0, `[layout ${tag} ${panelName}] no horizontal scroll`, { sw: rep.scrollWidth, vw: rep.vw, off: rep.offenders.slice(0, 4) });
      if (w < 768) check(rep.smallTargets.length === 0, `[layout ${tag} ${panelName}] tap targets >= 44px`, rep.smallTargets.slice(0, 6));
      // Mock inbox button (fix round 1): in the page flow, inside the demo
      // note, so it can't cover anything; check it overlaps nothing else.
      const inbox = await p.evaluate(() => {
        const b = document.getElementById("mockInboxBtn");
        if (!b) return null;
        let floating = false;
        for (let el = b; el && el.id !== "authScreen"; el = el.parentElement) if (["fixed", "absolute", "sticky"].includes(getComputedStyle(el).position)) floating = true;
        const r = b.getBoundingClientRect();
        const hits = [];
        for (const el of document.querySelectorAll("#authScreen button, #authScreen input, #authScreen select, #authScreen a, #authScreen label, #authScreen p")) {
          if (el === b || el.contains(b) || b.contains(el)) continue;
          if (!el.getClientRects().length || el.closest("[hidden]")) continue;
          const q = el.getBoundingClientRect();
          if (q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom) hits.push((el.name || el.id || el.className || el.tagName) + ":" + (el.textContent || "").trim().slice(0, 30));
        }
        return { floating, inDemoNote: !!b.closest("#authDemo"), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hits };
      });
      check(inbox && !inbox.floating && inbox.inDemoNote && inbox.hits.length === 0, `[layout ${tag} ${panelName}] mock inbox button sits in the demo note, in the page flow, covering nothing`, inbox);
      await L.shot(p, `p4c-t-${tag}-${panelName}`);
    }
    // In the app, with the mock inbox button: does it cover the dashboard / quiz controls?
    await mkUser(p, "layout" + w + "@example.com", YEAR - 30, "IN");
    await enter(p);
    const appRep = await L.overflowReport(p);
    check(appRep.scrollWidth <= appRep.vw + 1, `[layout ${tag} app] no horizontal scroll`, { sw: appRep.scrollWidth, vw: appRep.vw });
    await p.click("#settingsBtn");
    await sleep(300);
    const inSettings = await p.evaluate(() => { const b = document.getElementById("mockInboxSettingsBtn"); return !!b && b.getClientRects().length > 0 && !!b.closest("#accountSettings"); });
    check(inSettings, `[layout ${tag} app] mock inbox button in Settings → Account`);
    await p.keyboard.press("Escape");
    await sleep(300);
    await p.click(".section-card[data-section=math]");
    await L.waitScreen(p, "quiz");
    // Nothing of the mock inbox floats over the quiz; its app entry is in Settings → Account.
    const quizHits = await p.evaluate(() => [...document.querySelectorAll("#mockInboxBtn, #mockInboxSettingsBtn, #mockInbox")].filter(el => el.getClientRects().length > 0).map(el => el.id));
    check(quizHits.length === 0, `[layout ${tag} quiz] no mock inbox control shown over the quiz`, quizHits);
    await L.shot(p, `p4c-t-${tag}-quiz`, false);
    await T.browser.close();
  }
};

// ── Corrupted account/sync values in localStorage ──
scenarios.corrupt = async () => {
  const T = await openProfile();
  const p = T.page;
  await mkUser(p, "corrupt@example.com", YEAR - 30, "IN");
  await enter(p);
  await playSet(p, "math", 2);
  await syncNow(p);
  const uid = await p.evaluate(() => JSON.parse(localStorage.getItem("satprep:account")).id);
  await p.evaluate((id) => {
    localStorage.setItem("satprep:account", "{bad json");
    localStorage.setItem("satprep:sync:" + id, "{also bad");
    localStorage.setItem("sat-prep-mistakes", "not json at all");
    localStorage.setItem("satprep:stash:" + id, "[1,2");
  }, uid);
  T.log.errors.length = 0;
  check(await enter(p), "[corrupt] app still loads with corrupted account, sync state, stash and weak spots");
  await sleep(1500);
  const r = await syncNow(p);
  check(r.ok, "[corrupt] sync still works", r);
  const st = await local(p, "sat-prep-stats");
  check(st && st.total >= 2, "[corrupt] progress intact", st);
  check(T.log.errors.length === 0, "[corrupt] no page errors", T.log.errors);
  // Double-click "Create account".
  await p.click("#settingsBtn"); await p.click("#acctSignOut");
  // Signed out on a device with nobody's progress left: with the first-visit
  // flow on (production) the exam search, where Sign up asks the age first;
  // with it off, the sign-in screen and its "Create an account".
  await p.waitForFunction(() => window.SATPREP_GUEST || (!document.getElementById("authScreen").hidden && !document.querySelector('#authScreen [data-panel="signin"]').hidden), { timeout: 20000 });
  if (await p.evaluate(() => !!window.SATPREP_GUEST)) {
    await p.evaluate(() => SATPREP_GUEST.signUp());
    await waitPanel(p, "signup");
    await fill(p, "signup", { birthYear: YEAR - 30, country: "IN" });
    await p.click('[data-panel="signup"] button[type=submit]');
  } else {
    await p.click('[data-panel="signin"] [data-go="signup"]');
  }
  check(await waitPanel(p, "signup"), "[corrupt] signed out: the sign-up form opens");
  await fill(p, "signup", { email: "dbl@example.com", password: "correct-horse-1", birthYear: YEAR - 30, country: "IN" });
  await p.click('[data-panel="signup"] .auth-submit', { clickCount: 2 });
  await waitPanel(p, "check-email");
  await sleep(800);
  const n = (await p.evaluate(() => SATPREP_ACCOUNT.backend.outbox())).filter(m => m.to === "dbl@example.com").length;
  check(n === 1, "[corrupt] double-click on Create account sends one email", n);
  await T.browser.close();
};

// ── Real supabase-js against a fake project (requests intercepted) ──
// Needs a copy of the app whose config.js points at https://fakeproj.supabase.co,
// served at SB_BASE_URL (default http://127.0.0.1:5510/), so the service worker
// caches that config too.
scenarios.supabase = async () => {
  const SB = process.env.SB_BASE_URL || "http://127.0.0.1:5510/";
  const FAKE = "https://fakeproj.supabase.co";
  const uid = "11111111-2222-3333-4444-555555555555";
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  const log = L.instrument(p);
  let mode = "unreachable";
  const seen = [];
  await p.setRequestInterception(true);
  p.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith(FAKE)) return r.continue();
    seen.push(mode + " " + r.method() + " " + u.replace(FAKE, ""));
    if (mode === "unreachable") return r.abort("internetdisconnected");
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    if (r.method() === "OPTIONS") return r.respond({ status: 204, headers: cors });
    if (u.includes("/auth/v1/token")) return r.respond({ status: 400, contentType: "application/json", headers: cors, body: JSON.stringify({ code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token: Refresh Token Not Found" }) });
    return r.respond({ status: 401, contentType: "application/json", headers: cors, body: "{}" });
  });
  await p.goto(SB, { waitUntil: "networkidle0" });
  check(await p.evaluate(() => SATPREP_ACCOUNT.backend.kind === "supabase"), "[supabase] supabase backend in use (config filled)");
  const first = await panelOf(p);
  check(first === "signin", "[supabase] no session: sign-in", first);
  await p.reload({ waitUntil: "networkidle0" }); // the service worker now controls the page and has cached supabase-js
  const past = Math.floor(Date.now() / 1000) - 7200;
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = b64({ alg: "HS256", typ: "JWT" }) + "." + b64({ sub: uid, exp: past, iat: past - 3600, role: "authenticated", aud: "authenticated", email: "sb@example.com", session_id: "s1" }) + ".c2ln";
  const seed = () => p.evaluate((id, exp, token) => {
    localStorage.setItem("satprep:sb-auth", JSON.stringify({ access_token: token, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "r1", user: { id, aud: "authenticated", role: "authenticated", email: "sb@example.com", app_metadata: { provider: "email" }, user_metadata: {} } }));
    localStorage.setItem("satprep:account", JSON.stringify({ id, email: "sb@example.com", provider: "email", profile: { birthYear: 1990, country: "US", grade: 9, consentStatus: "not_required", reportEnabled: true, timezone: "UTC" }, consent: null, contacts: [] }));
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89" }));
    localStorage.setItem("sat-prep-stats", JSON.stringify({ v: 1, total: 7, correct: 4 }));
  }, uid, past, jwt);
  await seed();
  // 1. Server unreachable (DNS/connection fails), expired access token.
  let t0 = Date.now();
  await p.reload({ waitUntil: "domcontentloaded" });
  // Fix round 1: the start waits about 3 s for the auth server, then opens from the cached session.
  // Retest 1 (tester): measured 3.1 s; 5 s leaves room for a slow machine but
  // still catches the wait growing (it was ~26 s before the fix).
  const ok = await waitPanel(p, "app", 5000);
  info(`[supabase] unreachable + expired: app opened after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!ok) { const late = await waitPanel(p, "app", 100000); info(`[supabase] unreachable + expired: app opened after ${((Date.now() - t0) / 1000).toFixed(1)} s: ${late}; ${seen.filter(x => x.startsWith("unreachable")).length} refresh attempts`); }
  check(ok, "[supabase] server unreachable + expired token: the app opens with the remembered account within 5 s", { panel: await panelOf(p), requests: seen.slice(-4) });
  if (ok) {
    info("[supabase] sync line: " + await p.evaluate(() => document.getElementById("acctSync").textContent));
    check(await p.evaluate(() => loadStats().total) === 7, "[supabase] offline start: device progress there");
  }
  check(await p.evaluate(() => !!localStorage.getItem("satprep:sb-auth")), "[supabase] the saved session survives the failed refresh");
  // 2. The browser itself offline: shell, config and supabase-js from the service worker.
  await seed();
  await p.setOfflineMode(true);
  t0 = Date.now();
  await p.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  const ok2 = await waitPanel(p, "app", 5000);
  info(`[supabase] browser offline + expired: app opened after ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!ok2) { const late = await waitPanel(p, "app", 100000); info(`[supabase] browser offline + expired: app opened after ${((Date.now() - t0) / 1000).toFixed(1)} s: ${late}`); await L.shot(p, "p4c-t-supabase-offline-late"); }
  check(ok2, "[supabase] browser offline + expired token: app opens from the service worker cache within 5 s", await panelOf(p));
  await p.setOfflineMode(false);
  // 3. Online, but the refresh token was revoked: sign-in, device progress kept for the account.
  mode = "revoked";
  await seed();
  await p.reload({ waitUntil: "domcontentloaded" });
  await sleep(5000);
  const pnl = await panelOf(p);
  check(pnl === "signin", "[supabase] revoked session: back to sign-in", { pnl, requests: seen.slice(-4) });
  info("[supabase] device after revoked session: " + (await p.evaluate(() => Object.keys(localStorage).sort())).join(","));
  await L.shot(p, "p4c-t-supabase-revoked");
  check(log.errors.length === 0, "[supabase] no page errors", log.errors);
  await browser.close();
};

// ── Real supabase-js, signed in for real against a fake Supabase (retest 1) ──
// A fake project in the request interceptor: GoTrue password and refresh-token
// grants (refresh tokens single use, 10 s reuse window like GoTrue), PostgREST
// selects, save_progress with revs. Checks that the session supabase-js saves
// carries user.id (account.js's storedUserId), so signed-in tabs don't lock
// themselves: across focus, visibility, a second tab and token refreshes.
function fakeSupabase() {
  const FAKE = "https://fakeproj.supabase.co";
  const srv = { users: {}, rows: {}, log: [], refresh: {}, expiresIn: 3600, clock: Date.now(), tokens: 0 };
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const mkUserRec = (email, pw, id) => { srv.users[email] = { id, email, pw }; srv.rows[id] = {}; return srv.users[email]; };
  const userObj = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" });
  const session = (u) => {
    const now = Math.floor(Date.now() / 1000);
    const rt = "rt" + (++srv.tokens) + "-" + u.id.slice(0, 4);
    srv.refresh[rt] = { uid: u.id, usedAt: null };
    return { access_token: b64({ alg: "HS256", typ: "JWT" }) + "." + b64({ sub: u.id, exp: now + srv.expiresIn, iat: now, role: "authenticated", aud: "authenticated", email: u.email, session_id: "s-" + u.id }) + ".c2ln",
      token_type: "bearer", expires_in: srv.expiresIn, expires_at: now + srv.expiresIn, refresh_token: rt, user: userObj(u) };
  };
  const byToken = (auth) => {
    try { const sub = JSON.parse(Buffer.from((auth || "").replace(/^Bearer /i, "").split(".")[1], "base64url").toString()).sub; return Object.values(srv.users).find(u => u.id === sub) || null; } catch (_) { return null; }
  };
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*" };
  const json = (r, status, body) => r.respond({ status, contentType: "application/json", headers: cors, body: body === undefined ? "" : JSON.stringify(body) });
  async function attach(page) {
    await page.setRequestInterception(true);
    page.on("request", (r) => {
      const u = r.url();
      if (!u.startsWith(FAKE)) return r.continue();
      const url = new URL(u);
      const m = r.method();
      if (m === "OPTIONS") return r.respond({ status: 204, headers: cors });
      let body = null; try { body = JSON.parse(r.postData() || "null"); } catch (_) {}
      const who = byToken(r.headers().authorization);
      srv.log.push(m + " " + url.pathname + (url.searchParams.get("grant_type") ? "?" + url.searchParams.get("grant_type") : "") + " " + (who ? who.email : "-"));
      if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "password") {
        const usr = srv.users[(body.email || "").toLowerCase()];
        if (!usr || usr.pw !== body.password) return json(r, 400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
        return json(r, 200, session(usr));
      }
      if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "refresh_token") {
        const t = srv.refresh[body.refresh_token];
        if (!t) return json(r, 400, { code: 400, error_code: "refresh_token_not_found", msg: "Invalid Refresh Token: Refresh Token Not Found" });
        if (t.usedAt && Date.now() - t.usedAt > 10000) { srv.reuse = (srv.reuse || 0) + 1; return json(r, 400, { code: 400, error_code: "refresh_token_already_used", msg: "Invalid Refresh Token: Already Used" }); }
        t.usedAt = t.usedAt || Date.now();
        const usr = Object.values(srv.users).find(x => x.id === t.uid);
        srv.refreshes = (srv.refreshes || 0) + 1;
        return json(r, 200, session(usr));
      }
      if (url.pathname === "/auth/v1/user") return who ? json(r, 200, userObj(who)) : json(r, 401, { msg: "invalid JWT" });
      if (url.pathname === "/auth/v1/logout") return r.respond({ status: 204, headers: cors });
      if (!who) return json(r, 401, { message: "JWT expired" });
      if (url.pathname === "/rest/v1/profiles") {
        if (m !== "GET") return r.respond({ status: 204, headers: cors });
        const prof = { birth_year: 1990, country: "US", grade: 9, consent_status: "not_required", report_enabled: true, timezone: "Asia/Kolkata" };
        return json(r, 200, /vnd\.pgrst\.object/.test(r.headers().accept || "") ? prof : [prof]);
      }
      if (url.pathname === "/rest/v1/parent_contacts" || url.pathname === "/rest/v1/consents" || url.pathname === "/rest/v1/report_log") return json(r, 200, []);
      if (url.pathname === "/rest/v1/progress") {
        const gt = (url.searchParams.get("updated_at") || "").replace(/^gt\./, "");
        const rows = Object.entries(srv.rows[who.id]).filter(([, x]) => !gt || Date.parse(x.updated_at) > Date.parse(gt)).map(([key, x]) => ({ key, ...x }));
        return json(r, 200, rows);
      }
      if (url.pathname === "/rest/v1/rpc/save_progress") {
        const rows = srv.rows[who.id];
        const cur = rows[body.p_key];
        if ((cur ? cur.rev : 0) !== (body.p_base_rev || 0)) return json(r, 200, { ok: false, row: cur ? { key: body.p_key, ...cur } : null });
        srv.clock += 5;
        rows[body.p_key] = { value: body.p_value, meta: body.p_meta || {}, rev: (cur ? cur.rev : 0) + 1, updated_at: new Date(srv.clock).toISOString() };
        return json(r, 200, { ok: true, row: { key: body.p_key, ...rows[body.p_key] } });
      }
      if (url.pathname.startsWith("/functions/v1/")) return json(r, 200, {});
      return json(r, 404, { message: "not faked: " + url.pathname });
    });
  }
  return { srv, attach, mkUserRec };
}

scenarios.sbreal = async () => {
  const SB = process.env.SB_BASE_URL || "http://127.0.0.1:5510/";
  const F = fakeSupabase();
  const uid = "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa";
  const uid2 = "bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb";
  F.mkUserRec("real@example.com", "correct-horse-1", uid);
  F.mkUserRec("other@example.com", "correct-horse-2", uid2);
  // Short-lived access tokens: supabase-js refreshes at once and every 30 s tick.
  F.srv.expiresIn = Number(process.env.SB_EXPIRES || 60);
  const { browser } = await L.launch({ autologin: false });
  const open = async () => { const pg = await browser.newPage(); const lg = L.instrument(pg); await F.attach(pg); return { pg, lg }; };
  const { pg: p1, lg: log1 } = await open();
  await p1.goto(SB, { waitUntil: "networkidle0" });
  check(await waitPanel(p1, "signin"), "[sbreal] sign-in shown");
  await fill(p1, "signin", { email: "real@example.com", password: "correct-horse-1" });
  await p1.click('[data-panel="signin"] .auth-submit');
  check(await waitPanel(p1, "app", 20000), "[sbreal] real supabase-js password sign-in opens the app", { panel: await panelOf(p1), log: F.srv.log.slice(-6) });
  if (await p1.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(p1);
  const saved = await p1.evaluate(() => { try { return JSON.parse(localStorage.getItem("satprep:sb-auth")); } catch (_) { return "unparseable"; } });
  info("[sbreal] saved session keys: " + (saved && typeof saved === "object" ? Object.keys(saved).join(",") : String(saved)) + "; other sb keys: " + (await p1.evaluate(() => Object.keys(localStorage).filter(k => /sb-auth|supabase/.test(k)).join(","))));
  check(saved && saved.user && saved.user.id === uid, "[sbreal] supabase-js's saved session includes user.id", saved && saved.user);
  check(await p1.evaluate(() => SATPREP_ACCOUNT.backend.storedUserId()) === uid, "[sbreal] storedUserId() reads the account's id");
  check(await p1.evaluate(() => localStorage.getItem("satprep:owner")) === uid, "[sbreal] owner tag is the account");
  await playSet(p1, "math", 4);
  check(!(await lockOf(p1)).locked, "[sbreal] single tab: not locked after a practice set");
  check((await local(p1, "sat-prep-stats")).total === 4, "[sbreal] single tab: the set's answers are saved", await local(p1, "sat-prep-stats"));
  await p1.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(500);
  check(!(await lockOf(p1)).locked, "[sbreal] focus / visibility: not locked");
  await p1.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
  await sleep(1500);
  check(F.srv.rows[uid]["sat-prep-stats"] && F.srv.rows[uid]["sat-prep-stats"].value.total === 4, "[sbreal] synced to the (fake) server", F.srv.rows[uid]["sat-prep-stats"]);
  // A second tab of the same account.
  const { pg: p2, lg: log2 } = await open();
  await p2.goto(SB, { waitUntil: "networkidle0" });
  check(await waitPanel(p2, "app", 20000), "[sbreal] tab 2 opens as the same account", await panelOf(p2));
  if (await p2.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(p2);
  await p1.bringToFront();
  await p1.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
  // Token refreshes in both tabs (expires_in 60 s: every 30 s tick refreshes).
  const r0 = F.srv.refreshes || 0;
  await sleep(Number(process.env.SB_WAIT || 75000));
  info(`[sbreal] token refreshes during the wait: ${(F.srv.refreshes || 0) - r0}; refresh-token reuse refusals: ${F.srv.reuse || 0}`);
  check((F.srv.refreshes || 0) - r0 >= 2, "[sbreal] supabase-js refreshed the token while the tabs were open");
  const l1 = await lockOf(p1), l2 = await lockOf(p2);
  check(!l1.locked && !l2.locked, "[sbreal] two tabs of one account, through token refreshes: neither locks", { l1, l2 });
  check((await p1.evaluate(() => SATPREP_ACCOUNT.backend.storedUserId())) === uid, "[sbreal] after refreshes the saved session still has user.id");
  await p1.bringToFront();
  await playSet(p1, "rw", 2);
  await p1.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
  await sleep(1500);
  check((await local(p1, "sat-prep-stats")).total === 6 && F.srv.rows[uid]["sat-prep-stats"].value.total === 6, "[sbreal] after refreshes: answers saved and synced", { local: (await local(p1, "sat-prep-stats")).total, server: F.srv.rows[uid]["sat-prep-stats"].value.total });
  check(!(await lockOf(p1)).locked && !(await lockOf(p2)).locked, "[sbreal] still unlocked after practising in tab 1");
  // Tab 2 signs out: tab 1 locks ("Signed out in another tab").
  await p2.bringToFront();
  await p2.click("#settingsBtn"); await p2.click("#acctSignOut");
  check(await waitPanel(p2, "signin", 15000), "[sbreal] tab 2 signed out");
  check(await waitLock(p1, 10000), "[sbreal] tab 1 locks after the sign-out in tab 2");
  info("[sbreal] tab 1 lock: " + JSON.stringify(await lockOf(p1)));
  // Another account signs in in tab 2; tab 1's writes are refused, the other account's data is clean.
  await fill(p2, "signin", { email: "other@example.com", password: "correct-horse-2" });
  await p2.click('[data-panel="signin"] .auth-submit');
  check(await waitPanel(p2, "app", 20000), "[sbreal] other account signs in in tab 2");
  if (await p2.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(p2);
  check(await p2.evaluate(() => { const s = JSON.parse(localStorage.getItem("sat-prep-stats") || "null"); return !s || !s.total; }), "[sbreal] other account starts without the first account's stats", await local(p2, "sat-prep-stats"));
  await p2.evaluate(() => SATPREP_ACCOUNT.engine.syncNow());
  await sleep(2000);
  const leaked = Object.keys(F.srv.rows[uid2]).filter(k => k === "sat-prep-stats" && F.srv.rows[uid2][k].value && F.srv.rows[uid2][k].value.total);
  check(leaked.length === 0, "[sbreal] nothing of the first account uploaded to the other", F.srv.rows[uid2]["sat-prep-stats"]);
  check(log1.errors.length === 0 && log2.errors.length === 0, "[sbreal] no page errors", log1.errors.concat(log2.errors));
  info("[sbreal] console: " + JSON.stringify(log1.console.concat(log2.console).slice(0, 6)));
  await p1.bringToFront(); // a background tab's screenshot never returns (seen on Windows)
  await L.shot(p1, "p4c-t-sbreal-tab1-locked");
  await browser.close();
};

// Google / magic-link sign-in: supabase-js takes the session from the URL hash
// (implicit flow) and saves it; it must carry user.id too, and the tab must not lock.
scenarios.sbmagic = async () => {
  const SB = process.env.SB_BASE_URL || "http://127.0.0.1:5510/";
  const F = fakeSupabase();
  const uid = "cccccccc-3333-4333-8333-cccccccccccc";
  F.mkUserRec("magic@example.com", "x-unused-pw", uid);
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  const log = L.instrument(p);
  await F.attach(p);
  await p.goto(SB, { waitUntil: "networkidle0" });
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const at = b64({ alg: "HS256", typ: "JWT" }) + "." + b64({ sub: uid, exp: now + 3600, iat: now, role: "authenticated", aud: "authenticated", email: "magic@example.com" }) + ".c2ln";
  F.srv.refresh["rt-magic"] = { uid, usedAt: null };
  await p.goto("about:blank");
  await p.goto(SB + "#access_token=" + at + "&expires_at=" + (now + 3600) + "&expires_in=3600&refresh_token=rt-magic&token_type=bearer&type=magiclink", { waitUntil: "networkidle0" });
  check(await waitPanel(p, "app", 20000), "[sbmagic] link sign-in (session in the URL hash) opens the app", { panel: await panelOf(p), log: F.srv.log.slice(-5) });
  const saved = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("satprep:sb-auth")); } catch (_) { return null; } });
  check(saved && saved.user && saved.user.id === uid, "[sbmagic] saved session includes user.id", saved && Object.keys(saved));
  check(await p.evaluate(() => !location.hash), "[sbmagic] tokens removed from the address bar");
  if (await p.evaluate(() => !document.getElementById("onboarding").hidden)) await L.skipOnboarding(p);
  await playSet(p, "math", 2);
  await p.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(500);
  check(!(await lockOf(p)).locked && (await local(p, "sat-prep-stats")).total === 2, "[sbmagic] not locked, answers saved");
  check(log.errors.length === 0, "[sbmagic] no page errors", log.errors);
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
