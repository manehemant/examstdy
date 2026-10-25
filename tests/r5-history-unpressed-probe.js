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
//   node tests/r5-history-unpressed-probe.js [chrome] [firefox]
const PW = require("./lib").playwright();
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
    for (const u of urls) {
      const q = await ctx.newPage();
      await q.goto(u, { waitUntil: "load" }); await sleep(1200);
      const r = { a: /a=(\w+)/.exec(u)[1], title: await title(q), go: await q.evaluate(() => document.getElementById("cfGo").hidden ? "" : document.getElementById("cfGo").textContent) };
      if (r.a === "consent" && /agree/.test(r.go)) {
        await q.click("#cfGo"); await sleep(1200);
        r.afterPress = await title(q);
      }
      if ((r.a === "manage" && /Open my settings/.test(r.go)) || (r.a === "approve" && /^Approve$/.test(r.go))) {
        await q.click("#cfGo"); await sleep(1200);
        r.afterPress = await title(q);
      }
      console.log(`${engine}: reopened from history by someone else: ${JSON.stringify(r)}`);
      await q.close();
    }
    await ctx.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
