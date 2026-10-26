#!/usr/bin/env node
// Tester's probe, fix round 5 (decisions (a) and (b)), Chrome and Firefox with
// persistent profiles (real global history), mock backend on R5_BASE_URL
// (default http://127.0.0.1:5520/).
// A parent on a shared computer (1) opens the consent request (email plus,
// France, aged 14) and leaves without agreeing, (2) for a second, consented
// child, opens the manage link and leaves without pressing "Open my settings".
// The browser is closed. Someone else then reopens every confirm.html address
// with a token from the profile's global history. Records what is still live
// and, for the consent link, whether pressing "I agree" confirms the account.
// Fix round 6 (compliance R5-1), expected and checked:
//  - consent (R5-2, accepted by compliance) and manage (protective direction,
//    7 days kept for the right to revoke) still open from history;
//  - the approve link still works within its (now 2-day) life, and its page
//    offers Approve and Decline; but pressing Approve emails the consenting
//    parent at once ("You approved …") with a fresh manage link that removes
//    the adult, so an approval by someone else can't go unnoticed;
//  - nothing was recorded by page loads (check stays read-only).
//   node tests/r5-history-unpressed-probe.js [chrome] [firefox]
const L = require("./lib");
const PW = L.playwright();
const fs = require("fs"), os = require("os"), path = require("path");
function sqliteUrls(file, sql) {
  const sqlite = require("node:sqlite");
  const db = new sqlite.DatabaseSync(file, { readOnly: true });
  try { return db.prepare(sql).all().map(r => r.url); } finally { db.close(); }
}
const BASE = process.env.R5_BASE_URL || "http://127.0.0.1:5520/";
const ENGINES = process.argv.slice(2).filter(a => a === "chrome" || a === "firefox");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const launch = (engine, dir) => engine === "chrome"
  ? PW.chromium.launchPersistentContext(dir, { channel: "chrome", headless: true })
  : PW.firefox.launchPersistentContext(dir, { headless: true });
const title = (p) => p.evaluate(() => document.getElementById("cfTitle").textContent);

(async () => {
  for (const engine of ENGINES.length ? ENGINES : ["chrome", "firefox"]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-hist5-"));
    let ctx = await launch(engine, dir);
    let p = await ctx.newPage();
    await p.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
    const links = await p.evaluate(async (engine) => {
      const be = SATPREP_BACKEND.create();
      await be.init();
      const out = {};
      // (1) consent requested, not given
      await be.signInWithGoogle({ email: "h5-kida-" + engine + "@example.com" });
      await be.completeProfile({ birthYear: new Date().getFullYear() - 14, country: "FR", grade: 9 });
      await be.requestConsent("h5-muma-" + engine + "@example.com");
      out.consent = (await be.outbox()).find(m => m.to === "h5-muma-" + engine + "@example.com").links[0].url;
      await be.signOut();
      // (2) consented, manage link from the follow-up
      await be.signInWithGoogle({ email: "h5-kidb-" + engine + "@example.com" });
      await be.completeProfile({ birthYear: new Date().getFullYear() - 14, country: "FR", grade: 9 });
      await be.requestConsent("h5-mumb-" + engine + "@example.com");
      const req = (await be.outbox()).find(m => m.to === "h5-mumb-" + engine + "@example.com");
      const t = new URLSearchParams(new URL(req.links[0].url).hash.slice(1)).get("t");
      const s = (await be.confirmLink("open", t, false, { purpose: "consent" })).session;
      await be.confirmLink("consent", s, false, {});
      await be.runConsentFollowUps({ now: Date.now() + 60000 });
      const fu = (await be.outbox()).find(m => m.to === "h5-mumb-" + engine + "@example.com" && /You confirmed/.test(m.subject));
      out.manage = fu.links.find(l => /a=manage/.test(l.url)).url;
      await be.signOut();
      // (3) US kid, card consent with sharing on, asks for a tutor: the approve link (compliance R5-1)
      const mumC = "h5-mumc-" + engine + "@example.com";
      await be.signInWithGoogle({ email: "h5-kidc-" + engine + "@example.com" });
      await be.completeProfile({ birthYear: new Date().getFullYear() - 12, country: "US", grade: 7 });
      await be.requestConsent(mumC);
      const reqC = (await be.outbox()).find(m => m.to === mumC);
      const tc = new URLSearchParams(new URL(reqC.links[0].url).hash.slice(1)).get("t");
      const sc = (await be.confirmLink("open", tc, false, { purpose: "consent" })).session;
      const red = await be.confirmLink("consent-card", sc, false, { share: true });
      const cs = new URL(red.url).searchParams.get("session");
      const paid = await be.mockPay(cs, true);
      await be.confirmLink("card-return", "", false, { session: new URL(paid.url).searchParams.get("session") || cs });
      await be.init();
      await be.setParentContacts(["h5-tutor-" + engine + "@example.com"]);
      const ap = (await be.outbox()).find(m => m.to === mumC && /Approve a tutor/.test(m.subject));
      out.approve = ap ? ap.links.find(l => /a=approve/.test(l.url)).url : null;
      await be.signOut();
      return out;
    }, engine);
    const mumC = "h5-mumc-" + engine + "@example.com", tutorC = "h5-tutor-" + engine + "@example.com";
    // The mock server's link rows (IndexedDB "satprep-mock").
    const linkRow = (pg, url) => pg.evaluate((t) => new Promise((res) => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => { const l = g.result.links[t]; q.result.close(); res(l ? { exp: l.exp, usedAt: l.usedAt } : null); }; }; }),
      new URLSearchParams(new URL(url).hash.slice(1)).get("t"));
    if (links.approve) {
      const row = await linkRow(p, links.approve);
      const days = row && (row.exp - Date.now()) / 86400000;
      L.check(!!row && days > 1.9 && days <= 2, `${engine}: R5-1: the approve link expires 2 days after it is sent`, { days });
    }
    if (!links.approve) console.log(`${engine}: could not set up the approve link`);
    // The parent opens them and leaves without pressing anything.
    for (const u of [links.consent, links.manage, links.approve].filter(Boolean)) { await p.goto(u, { waitUntil: "load" }); await sleep(1200); console.log(`${engine}: parent opened ${/a=(\w+)/.exec(u)[1]}: "${await title(p)}", left without pressing`); }
    await p.goto(BASE + "privacy.html"); await sleep(800);
    await ctx.close(); await sleep(1500);
    const db = engine === "chrome" ? path.join(dir, "Default", "History") : path.join(dir, "places.sqlite");
    fs.copyFileSync(db, path.join(dir, "copy.sqlite"));
    const urls = sqliteUrls(path.join(dir, "copy.sqlite"), engine === "chrome" ? "select url from urls" : "select url from moz_places").filter(u => u && /confirm\.html.*[#&?]t=[0-9a-f]{48}/.test(u));
    console.log(`${engine}: global history has ${urls.length} confirm.html address(es) with a token: ${urls.map(u => /a=(\w+)/.exec(u)[1]).join(", ")}`);
    ctx = await launch(engine, dir);
    if (links.approve) {
      // Page loads alone (the parent's, and the history reopen below) record nothing on the link.
      const q0 = await ctx.newPage(); await q0.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
      const row = await linkRow(q0, links.approve);
      L.check(!!row && !row.usedAt, `${engine}: loading the approve link without a press recorded nothing (check is read-only)`, row);
      await q0.close();
    }
    const seen = {};
    for (const u of urls) {
      const q = await ctx.newPage();
      await q.goto(u, { waitUntil: "load" }); await sleep(1200);
      const r = { a: /a=(\w+)/.exec(u)[1], title: await title(q), go: await q.evaluate(() => document.getElementById("cfGo").hidden ? "" : document.getElementById("cfGo").textContent),
        alt: await q.evaluate(() => document.getElementById("cfAlt").hidden ? "" : document.getElementById("cfAlt").textContent) };
      if (r.a === "consent" && /agree/.test(r.go)) {
        await q.click("#cfGo"); await sleep(1200);
        r.afterPress = await title(q);
      }
      if ((r.a === "manage" && /Open my settings/.test(r.go)) || (r.a === "approve" && /^Approve$/.test(r.go))) {
        await q.click("#cfGo"); await sleep(1200);
        r.afterPress = await title(q);
      }
      if (r.a === "approve") {
        r.notice = await q.evaluate(async (to) => {
          const be = SATPREP_BACKEND.create(); await be.init();
          for (let i = 0; i < 20; i++) { const m = (await be.outbox()).filter(x => x.to === to && /You approved/.test(x.subject)); if (m.length) return { n: m.length, subject: m[0].subject, manage: m[0].links.some(l => /a=manage/.test(l.url)), text: m[0].text }; await new Promise(res => setTimeout(res, 200)); }
          return { n: 0 };
        }, mumC);
      }
      console.log(`${engine}: reopened from history by someone else: ${JSON.stringify({ ...r, notice: r.notice && { n: r.notice.n, subject: r.notice.subject, manage: r.notice.manage } })}`);
      seen[r.a] = r;
      await q.close();
    }
    // Expectations of the round-6 design.
    L.check(seen.consent && /Thank you/.test(seen.consent.afterPress || ""), `${engine}: consent link (unconfirmed) still usable from history, as accepted (R5-2)`, seen.consent);
    L.check(seen.manage && /Manage your consent/.test(seen.manage.afterPress || ""), `${engine}: unpressed manage link still opens from history (7 days kept: the right to revoke)`, seen.manage);
    if (links.approve) {
      const a = seen.approve;
      L.check(a && a.go === "Approve" && a.alt === "Decline", `${engine}: R5-1: the approve page offers Approve and Decline together`, a);
      L.check(a && /^Approved$/.test(a.afterPress || ""), `${engine}: the unpressed approve link still works from history within its 2 days (the residual)`, a);
      L.check(a && a.notice && a.notice.n === 1 && a.notice.subject.includes(tutorC) && a.notice.manage && /If this wasn't you/.test(a.notice.text),
        `${engine}: R5-1: ... and the consenting parent is emailed at once ("You approved ${tutorC}") with a manage link to remove them`, a && a.notice && { n: a.notice.n, subject: a.notice.subject });
    } else L.check(false, `${engine}: approve link set up`);
    await ctx.close();
  }
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
