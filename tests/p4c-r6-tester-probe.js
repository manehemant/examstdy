#!/usr/bin/env node
/*
 * Tester, Phase 4c fix round 6: the opened-links check (R5-1) in real browser
 * profiles, and attempts to get round it. Mock backend on R6_BASE_URL (default
 * http://127.0.0.1:5520/, the repo as is).
 *   node tests/p4c-r6-tester-probe.js [chrome] [firefox] [webkit]
 * Per engine, in a persistent profile:
 *  1. Setup through the mock API: US child (12), card consent with sharing,
 *     tutors requested (approve and decline links), one tutor approved through
 *     its approve link (-> "You approved …" with a remove link), the parent's
 *     manage and withdraw links (parent-access).
 *  2. The parent loads approve, decline, remove, manage and withdraw links and
 *     leaves each unpressed; the browser closes.
 *  3. Real global history (Chrome History, Firefox places.sqlite; WebKit keeps
 *     none in Playwright, so the known addresses are used): someone else
 *     reopens every confirm.html address with a token. Expected: "This link
 *     was opened before", no action button.
 *  Break attempts (documented as "bypass" when the page offers its button):
 *   a. private window / other browser profile: a fresh context with a copy of
 *      the mock server (IndexedDB) but its own empty localStorage
 *   b. the site's storage cleared (localStorage only; history kept)
 *   c. the clock moved forward 8 days (records purged on the client clock)
 *   d. session restore (Chrome, restore_on_startup): the closed tab restored
 *      with its sessionStorage
 *   e. the 29 / 30 / 31 minute edges with a fake clock (Playwright clock)
 *   f. corrupted satprep:opened-links values
 *   g. two tabs loading the same / two different links at the same moment
 *   h. localStorage throwing (blocked storage)
 */
const fs = require("fs"), os = require("os"), path = require("path");
const L = require("./lib");
const PW = L.playwright();
const { check, info, sleep } = L;
const BASE = process.env.R6_BASE_URL || "http://127.0.0.1:5520/";
const ENGINES = process.argv.slice(2).filter(a => ["chrome", "firefox", "webkit"].includes(a));
if (!ENGINES.length) ENGINES.push("chrome", "firefox", "webkit");
const YEAR = new Date().getFullYear();
const KEY = "satprep:opened-links";

const launchP = (engine, dir, extra = {}) => engine === "chrome" ? PW.chromium.launchPersistentContext(dir, { channel: "chrome", headless: true, ...extra })
  : engine === "firefox" ? PW.firefox.launchPersistentContext(dir, { headless: true, ...extra }) : PW.webkit.launchPersistentContext(dir, { headless: true, ...extra });
const launchB = (engine) => engine === "chrome" ? PW.chromium.launch({ channel: "chrome", headless: true }) : engine === "firefox" ? PW.firefox.launch({ headless: true }) : PW.webkit.launch({ headless: true });
const st = (p) => p.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, go: document.getElementById("cfGo").hidden ? "" : document.getElementById("cfGo").textContent, links: !document.getElementById("cfExtra").hidden && !!document.querySelector('#cfExtra a[href*="a=parent"]'), sure: !document.getElementById("cfSureRow").hidden })).catch(e => ({ title: "ERR " + e.message }));
async function load(p, url) {
  await p.goto(url, { waitUntil: "load" });
  await p.waitForFunction(() => { const t = document.getElementById("cfTitle"); return t && t.textContent && !/^Checking|^Loading/.test(t.textContent) && (!document.getElementById("cfGo").hidden || !document.getElementById("cfExtra").hidden || /opened before|timed out|used|wrong|work/i.test(t.textContent)); }, null, { timeout: 15000 }).catch(() => {});
  await sleep(300);
  return st(p);
}
const act = (u) => /a=(\w+)/.exec(u)[1];
const tok = (u) => new URLSearchParams(new URL(u).hash.slice(1)).get("t");
// A device-only check can't see another browser's storage: these are expected
// limits, reported (LIMIT live / LIMIT refused) but not counted as failures.
const limit = (msg, s) => console.log(`  LIMIT ${live(s) ? "live   " : "refused"} ${msg} :: ${JSON.stringify(s)}`);
const live = (s) => !!s.go && !/opened before|timed out/.test(s.title);

// In-page helpers (mock API): every op through SATPREP_BACKEND.
const SETUP = async ({ engine, year }) => {
  const be = SATPREP_BACKEND.create();
  await be.init();
  const idb = (fn) => new Promise((res, rej) => { const r = indexedDB.open("satprep-mock", 1); r.onsuccess = () => { const d = r.result; const tx = d.transaction("kv", "readwrite"); const s = tx.objectStore("kv"); const g = s.get("db"); g.onsuccess = () => { const v = g.result; fn(v); s.put(v, "db"); }; tx.oncomplete = () => { d.close(); res(); }; tx.onerror = () => rej(tx.error); }; r.onerror = () => rej(r.error); });
  const ob = async () => be.outbox();
  const mum = `r6t-mum-${engine}@example.com`, kid = `r6t-kid-${engine}@example.com`;
  const tutors = [1, 2].map(i => `r6t-tutor${i}-${engine}@example.com`);
  await be.signInWithGoogle({ email: kid });
  await be.completeProfile({ birthYear: year - 12, country: "US", grade: 7 });
  await be.requestConsent(mum);
  const req = (await ob()).find(m => m.to === mum);
  const tc = new URLSearchParams(new URL(req.links[0].url).hash.slice(1)).get("t");
  const sc = (await be.confirmLink("open", tc, false, { purpose: "consent" })).session;
  const red = await be.confirmLink("consent-card", sc, false, { share: true });
  const cs = new URL(red.url).searchParams.get("session");
  const paid = await be.mockPay(cs, true);
  await be.confirmLink("card-return", "", false, { session: new URL(paid.url).searchParams.get("session") || cs });
  await be.init();
  await be.setParentContacts(tutors);
  const aps = (await ob()).filter(m => m.to === mum && /Approve a tutor/.test(m.subject));
  const linkFor = (t, re) => { const m = aps.find(x => x.text.includes(t)); return m && m.links.find(l => re.test(l.url)).url; };
  const out = { approve: linkFor(tutors[0], /a=approve/), decline: linkFor(tutors[0], /a=decline/), approveCount: aps.length };
  // tutor 2 approved with its emailed link (pressed): "You approved …"
  const a3 = linkFor(tutors[1], /a=approve/);
  const s3 = (await be.confirmLink("open", new URLSearchParams(new URL(a3).hash.slice(1)).get("t"), false, { purpose: "approve" })).session;
  out.approve3 = await be.confirmLink("approve", s3, false);
  const ya = (await ob()).filter(m => m.to === mum && /^You approved/.test(m.subject));
  out.youApproved = ya.map(m => ({ subject: m.subject, text: m.text, html: m.html, links: m.links }));
  out.remove = ya[0] && ya[0].links.find(l => /a=remove/.test(l.url)).url;
  // the parent's manage/withdraw links, several sets
  out.manage = []; out.revoke = [];
  for (let i = 0; i < 12; i++) {
    await idb((d) => { d.linkRequests = []; });
    await be.clearOutbox();
    await be.confirmLink("parent-access", "", false, { email: mum });
    const m = (await ob()).find(x => x.to === mum && /links/i.test(x.subject));
    if (!m) { out.err = "no parent-access email"; break; }
    out.manage.push(m.links.find(l => /a=manage/.test(l.url)).url);
    out.revoke.push(m.links.find(l => /a=revoke/.test(l.url)).url);
  }
  out.tutors = tutors; out.mum = mum;
  await be.signOut();
  return out;
};
const DUMP_DB = () => new Promise((res) => { const r = indexedDB.open("satprep-mock", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => res(JSON.stringify(g.result)); }; });
const LOAD_DB = (json) => new Promise((res) => { const r = indexedDB.open("satprep-mock", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => { const tx = r.result.transaction("kv", "readwrite"); tx.objectStore("kv").put(JSON.parse(json), "db"); tx.oncomplete = () => res(true); }; });
const linkUsed = (p, t) => p.evaluate((t) => new Promise(r => { const q = indexedDB.open("satprep-mock", 1); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => { const l = g.result.links[t]; r(l ? !!l.usedAt : null); }; }; }), t);

function historyUrls(engine, dir) {
  const db = engine === "chrome" ? path.join(dir, "Default", "History") : path.join(dir, "places.sqlite");
  if (!fs.existsSync(db)) return null;
  const copy = path.join(dir, "hist-copy.sqlite");
  fs.copyFileSync(db, copy);
  for (const ext of ["-wal", "-shm"]) if (fs.existsSync(db + ext)) fs.copyFileSync(db + ext, copy + ext);
  const sqlite = require("node:sqlite");
  const d = new sqlite.DatabaseSync(copy, { readOnly: true });
  try { return d.prepare(engine === "chrome" ? "select url from urls" : "select url from moz_places").all().map(r => r.url); } finally { d.close(); }
}

async function run(engine) {
  const tag = `[${engine}]`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-r6probe-"));
  let ctx = await launchP(engine, dir);
  const errors = [];
  const watch = (c) => c.on("page", (pg) => pg.on("pageerror", (e) => errors.push(String(e && e.message || e))));
  watch(ctx);
  let p = ctx.pages()[0] || await ctx.newPage();
  await p.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
  const S = await p.evaluate(SETUP, { engine, year: YEAR });
  check(!S.err && S.approve && S.decline && S.remove && S.manage.length === 12, `${tag} setup: approve, decline, remove and 12 manage/withdraw link sets`, { err: S.err, approves: S.approveCount, remove: !!S.remove, manage: S.manage.length });
  check(S.approve3 && S.approve3.ok && S.youApproved.length === 1, `${tag} pressing an emailed approve link sends exactly one "You approved" email`, { approve3: S.approve3, n: S.youApproved.length });
  if (engine === "chrome" && S.youApproved[0]) fs.writeFileSync(path.join(L.SHOTS, "p4c-r6t-you-approved.json"), JSON.stringify(S.youApproved[0], null, 1));

  // ── 2. the parent loads each link and leaves it unpressed ──
  const parentSet = { approve: S.approve, decline: S.decline, remove: S.remove, manage: S.manage[0], revoke: S.revoke[0] };
  for (const [a, u] of Object.entries(parentSet)) {
    const s = await load(p, u);
    check(live(s), `${tag} the parent loads the ${a} link: its page with "${s.go}", left unpressed`, s);
  }
  await p.goto(BASE + "privacy.html", { waitUntil: "load" });
  const recs = await p.evaluate((k) => Object.keys(JSON.parse(localStorage.getItem(k) || "{}")).length, KEY);
  check(recs === 5, `${tag} ${KEY} holds 5 records (fingerprints, not tokens)`, recs);
  const raw = await p.evaluate((k) => localStorage.getItem(k), KEY);
  check(!Object.values(parentSet).some(u => raw.includes(tok(u))), `${tag} no token in ${KEY}`);
  await ctx.close(); await sleep(1500);

  // ── 3. reopened from real global history after the browser was closed ──
  let urls = historyUrls(engine, dir);
  if (urls === null) { info(`${tag} no history database (WebKit): reopening the known addresses instead`); urls = Object.values(parentSet); }
  const tokUrls = urls.filter(u => u && /confirm\.html/.test(u) && /[#&?]t=[0-9a-f]{20,}/.test(u));
  info(`${tag} history: ${urls.length} entries, confirm.html with a token: ${tokUrls.length} (${[...new Set(tokUrls.map(act))].join(", ")})`);
  const histHas = Object.fromEntries(Object.entries(parentSet).map(([a, u]) => [a, tokUrls.some(h => h.includes(tok(u)))]));
  info(`${tag} which parent links are in history: ${JSON.stringify(histHas)}`);
  ctx = await launchP(engine, dir); watch(ctx);
  for (const [a, u] of Object.entries(parentSet)) {
    const h = tokUrls.find(x => x.includes(tok(u))) || u;
    const q = await ctx.newPage();
    const s = await load(q, h);
    check(/opened before/.test(s.title) && !s.go && !s.sure && s.links, `${tag} R5-1 reopened from ${tokUrls.includes(h) ? "global history" : "its address"}: ${a}: "This link was opened before", no button, Get a new link`, s);
    await q.close();
  }
  const pg = await ctx.newPage();
  await pg.goto(BASE + "privacy.html", { waitUntil: "load" });
  const dbJson = await pg.evaluate(DUMP_DB);

  // ── a. private window / another profile: own empty storage, same server ──
  for (const kind of ["private window", "second profile"]) {
    let b2 = null, c2;
    if (kind === "private window") { b2 = await launchB(engine); c2 = await b2.newContext(); }
    else c2 = await launchP(engine, fs.mkdtempSync(path.join(os.tmpdir(), "satprep-r6probe2-")));
    const q = await c2.newPage();
    await q.goto(BASE + "privacy.html", { waitUntil: "load" });
    await q.evaluate(LOAD_DB, dbJson);
    const target = kind === "private window" ? parentSet.manage : parentSet.approve;
    const s = await load(q, target);
    info(`${tag} bypass a (${kind}): reopened ${act(target)} link: ${JSON.stringify(s)}`);
    if (live(s)) {
      await q.click("#cfGo"); await sleep(1500);
      const s2 = await st(q);
      info(`${tag} bypass a (${kind}): pressed "${s.go}" -> "${s2.title}"`);
      limit(`${tag} BYPASS a: an unpressed ${act(target)} link copied from history into a ${kind} (own storage) is live, and pressing it works ("${s2.title}")`, s);
    } else check(true, `${tag} ${kind}: the ${act(target)} link is refused`, s);
    if (b2) await b2.close(); else await c2.close();
  }

  // ── b. site storage cleared (history kept) ──
  await pg.evaluate((k) => localStorage.removeItem(k), KEY);
  { const q = await ctx.newPage(); const s = await load(q, parentSet.decline);
    limit(`${tag} BYPASS b: after clearing the site's localStorage the unpressed decline link reopens live`, s); await q.close(); }

  // ── c. clock forward 8 days (client only; the server's 7 days are real time) ──
  { const q = await ctx.newPage(); await load(q, parentSet.revoke); // re-recorded by b's clearing? record it from this tab now
    await q.close();
    await pg.evaluate((k) => { const o = JSON.parse(localStorage.getItem(k) || "{}"); for (const x of Object.values(o)) x.at -= 8 * 86400000 + 60000; localStorage.setItem(k, JSON.stringify(o)); }, KEY);
    const q2 = await ctx.newPage(); const s = await load(q2, parentSet.revoke);
    limit(`${tag} BYPASS c: with the device clock 8 days ahead (records purged) an unpressed withdraw link reopens live`, s); await q2.close(); }

  // ── e. 29 / 30 / 31 minutes with a fake clock (same tab) ──
  for (const [min, m] of [[29, 1], [30, 2], [31, 3]]) {
    const c3 = ctx; const q = await c3.newPage();
    await q.clock.install();
    const s0 = await load(q, S.manage[m]);
    await q.clock.fastForward(min * 60000 + (min === 30 ? 0 : 5000));
    await q.click("#cfGo"); await sleep(1200);
    const s = await st(q);
    if (min === 30) { info(`${tag} fake clock: pressing at exactly 30:00 (+ the ms the press takes) -> "${s.title}"`); await q.close(); continue; }
    const ok = min < 30 ? /Manage your consent/.test(s.title) : /timed out/.test(s.title);
    check(/Your consent settings/.test(s0.title) && ok, `${tag} fake clock: pressing "Open my settings" ${min} min after loading -> "${s.title}"`, s);
    await q.close();
  }
  // reload edge (same tab, fake clock): 29:55 still here, 30:05 timed out
  { const q = await ctx.newPage(); await q.clock.install(); await load(q, S.manage[4]);
    await q.clock.fastForward(29 * 60000 + 55000); await q.reload({ waitUntil: "load" }); await sleep(1200);
    const a = await st(q);
    await q.clock.fastForward(10000); await q.reload({ waitUntil: "load" }); await sleep(1200);
    const b = await st(q);
    check(/Your consent settings/.test(a.title) && /timed out/.test(b.title) && !b.go, `${tag} fake clock reload: 29:55 still "Open my settings", 30:05 "timed out" with no button`, { a, b }); await q.close(); }

  // ── f. corrupted opened-links values ──
  let i = 5;
  for (const bad of ["5", "\"x\"", "true", "{bad json", "[1,2]", "null", "{\"k\":5}", "{\"k\":null}"]) {
    await pg.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, bad]);
    const q = await ctx.newPage(); const s = await load(q, S.manage[i++ % 12]);
    check(/Your consent settings/.test(s.title) || /opened before/.test(s.title), `${tag} corrupted ${KEY} = ${bad}: a manage link still loads ("${s.title}")`, s);
    await q.close();
  }
  await pg.evaluate((k) => localStorage.removeItem(k), KEY);

  // ── g. simultaneous loads ──
  { const q1 = await ctx.newPage(), q2 = await ctx.newPage();
    const [s1, s2] = await Promise.all([load(q1, S.revoke[1]), load(q2, S.revoke[1])]);
    info(`${tag} race, same link in two tabs at once: ${JSON.stringify([s1.title, s2.title])}`);
    // localStorage read-modify-write isn't atomic across tabs: Firefox (separate
    // content processes) let both tabs through in 2 of 8 trials on the Mac, so
    // this is a reported limit, not a pass/fail check (it would be flaky).
    if ([s1, s2].filter(live).length > 1) limit(`${tag} RACE: the same unpressed link loaded in two tabs at the same moment is live in both`, s2);
    else check(true, `${tag} race: the same link loaded in two tabs at once is live in at most one`, [s1, s2]);
    await q1.close(); await q2.close();
    const r1 = await ctx.newPage(), r2 = await ctx.newPage();
    await Promise.all([load(r1, S.revoke[2]), load(r2, S.revoke[3])]);
    await r1.close(); await r2.close();
    const r3 = await ctx.newPage(), r4 = await ctx.newPage();
    const [x3, x4] = [await load(r3, S.revoke[2]), await load(r4, S.revoke[3])];
    // Same non-atomic read-modify-write: in Firefox one of the two records can be
    // lost (last writer wins), and that link then reopens live. Reported as a limit.
    if (live(x3) || live(x4)) limit(`${tag} RACE: two different links loaded at the same moment in two tabs; one record was lost and that link reopens live`, live(x3) ? x3 : x4);
    else check(true, `${tag} race: two different links loaded at the same moment in two tabs are both recorded (both refused when reopened)`, [x3.title, x4.title]);
    await r3.close(); await r4.close(); }

  // ── h. localStorage throwing ──
  { const q = await ctx.newPage();
    await q.addInitScript(() => { const thrower = () => { throw new DOMException("blocked", "SecurityError"); }; Object.defineProperty(window, "localStorage", { get: thrower, configurable: true }); });
    const s = await load(q, S.revoke[4]);
    check(live(s), `${tag} localStorage blocked: the withdraw page still works ("${s.title}")`, s); await q.close(); }
  await ctx.close();

  // ── d. session restore (Chrome) ──
  if (engine === "chrome") {
    const d2 = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-r6restore-"));
    fs.mkdirSync(path.join(d2, "Default"), { recursive: true });
    fs.writeFileSync(path.join(d2, "Default", "Preferences"), JSON.stringify({ session: { restore_on_startup: 1 } }));
    let c4 = await launchP("chrome", d2, { headless: true });
    let q = c4.pages()[0] || await c4.newPage();
    await q.goto(BASE + "privacy.html", { waitUntil: "load" });
    await q.evaluate(LOAD_DB, dbJson);
    const s0 = await load(q, S.manage[11]);
    info(`${tag} session restore: tab loaded the manage link: ${s0.title}`);
    await sleep(2500);
    await c4.close(); await sleep(1500);
    c4 = await launchPersistentRestore(d2);
    await sleep(3000);
    const restored = c4.pages().map(x => x.url());
    info(`${tag} session restore: pages after relaunch: ${JSON.stringify(restored)}`);
    const rp = c4.pages().find(x => /confirm\.html\?.*a=manage/.test(x.url()));
    if (rp) {
      const s = await st(rp);
      info(`${tag} session restore: restored tab shows ${JSON.stringify(s)}`);
      limit(`${tag} BYPASS d: Chrome session restore brings back the closed unpressed manage tab live (sessionStorage restored)`, s);
    } else info(`${tag} session restore: no tab restored in headless Chrome (not testable this way)`);
    await c4.close();
  }
  check(errors.length === 0, `${tag} no page errors`, errors.slice(0, 5));
}
function launchPersistentRestore(d) { return PW.chromium.launchPersistentContext(d, { channel: "chrome", headless: true, args: ["--restore-last-session"] }); }

module.exports = { SETUP, load, st, live, BASE, YEAR, KEY };
if (require.main === module) (async () => {
  for (const e of ENGINES) { console.log(`\n=== ${e} ===`); try { await run(e); } catch (err) { check(false, `${e} crashed`, String(err && err.stack || err)); } }
  process.exit(L.summary() ? 1 : 0);
})();
