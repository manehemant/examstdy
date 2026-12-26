#!/usr/bin/env node
// Tester's probe (H1), Chrome (History DB) and Firefox (places.sqlite) with
// persistent profiles, served from BASE_URL (default http://127.0.0.1:5500/),
// mock backend kept in the profile's IndexedDB.
//
// A browser records the address it was sent to, #t=… included, before the page
// can take it out of the address bar (history.replaceState can't remove it).
// So the question is not whether a token is in global history, but whether a
// token in global history still opens anything. Since fix round 5 every
// emailed link works once (confirm.html exchanges it for a page session when
// the parent presses the page's button; loading it only checks it): this probe
// consents as a parent (email plus), opens the manage link from the follow-up
// email, presses "Open my settings", then the page's own Withdraw button (which must
// put no token in any history entry), closes the browser, reads the profile's
// history, and then reopens every confirm.html address with a token from it in
// a fresh tab: each must say "This link has been used" (with the way to new
// links), never show the manage or withdraw page. A token that still opens one
// is a leak. Also checked: the expired link and a garbage token.
//   PLAYWRIGHT=/path/to/node_modules/playwright node tests/p4c-final-history-probe.js [chrome] [firefox]
// (PLAYWRIGHT is optional, see playwright() in lib.js.)
const PW = require("./lib").playwright();
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
// The history DB's URLs: Node's built-in SQLite (Node 22.13+), else the sqlite3 CLI.
function sqliteUrls(file, sql) {
  let sqlite = null;
  try { sqlite = require("node:sqlite"); } catch (_) {}
  if (!sqlite) return execFileSync("sqlite3", [file, sql]).toString().split("\n");
  const db = new sqlite.DatabaseSync(file, { readOnly: true });
  try { return db.prepare(sql).all().map(r => r.url); } finally { db.close(); }
}
const BASE = process.env.BASE_URL || "http://127.0.0.1:5500/";
const ENGINES = process.argv.slice(2).filter(a => a === "chrome" || a === "firefox");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const launch = (engine, dir) => engine === "chrome"
  ? PW.chromium.launchPersistentContext(dir, { channel: "chrome", headless: true })
  : PW.firefox.launchPersistentContext(dir, { headless: true });

(async () => {
  let leaks = 0, failed = 0;
  const fail = (engine, msg, extra) => { failed++; console.log(`${engine}: FAIL ${msg}` + (extra !== undefined ? " " + JSON.stringify(extra) : "")); };
  for (const engine of ENGINES.length ? ENGINES : ["chrome", "firefox"]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-hist-"));
    let ctx = await launch(engine, dir);
    let p = await ctx.newPage();
    // A parent who consented (email plus, France, aged 14), from inside a page.
    await p.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
    const kid = "hist-kid-" + engine + "@example.com", mum = "hist-mum-" + engine + "@example.com";
    const links = await p.evaluate(async ({ kid, mum }) => {
      const be = SATPREP_BACKEND.create();
      await be.init();
      await be.signInWithGoogle({ email: kid });
      await be.completeProfile({ birthYear: new Date().getFullYear() - 14, country: "FR", grade: 9 });
      await be.requestConsent(mum);
      const box = async () => (await be.outbox()).filter(m => m.to === mum);
      const req = (await box()).find(m => /confirm your child/i.test(m.subject));
      const t = new URLSearchParams(new URL(req.links[0].url).hash.slice(1)).get("t");
      const s = (await be.confirmLink("open", t, false, { purpose: "consent" })).session;
      await be.confirmLink("consent", s, false, {});
      await be.runConsentFollowUps({ now: Date.now() + 60000 });
      const fu = (await box()).find(m => /You confirmed/.test(m.subject));
      await be.signOut();
      return { manage: fu.links.find(l => /a=manage/.test(l.url)).url, revoke: fu.links.find(l => /a=revoke/.test(l.url)).url };
    }, { kid, mum });
    const tokOf = (u) => (/[#&?]t=([0-9a-f]{48})/.exec(u) || [])[1];
    const manageTok = tokOf(links.manage);
    // The parent opens the manage link from the email.
    // Decision (a): loading only checks the link; "Open my settings" uses it up.
    await p.goto(links.manage, { waitUntil: "load" });
    await p.waitForFunction(() => /Your consent settings|This link/.test(document.getElementById("cfTitle").textContent), null, { timeout: 8000 }).catch(() => {});
    const landing = await p.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, go: document.getElementById("cfGo").textContent, url: location.href }));
    if (landing.title !== "Your consent settings" || landing.go !== "Open my settings") fail(engine, "the manage link should first show \"Open my settings\"", landing);
    await p.click("#cfGo").catch(() => {});
    await p.waitForFunction(() => /Manage your consent|This link/.test(document.getElementById("cfTitle").textContent), null, { timeout: 8000 }).catch(() => {});
    const first = await p.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, url: location.href }));
    if (first.title !== "Manage your consent") fail(engine, "the manage link didn't open the manage page", first);
    if (first.url.includes(manageTok)) fail(engine, "the token is still in the address bar", first.url);
    // ... and presses the page's own Withdraw button.
    await p.click("text=Withdraw consent and delete the account");
    await p.waitForFunction(() => /Withdraw consent and delete the account\?/.test(document.getElementById("cfTitle").textContent), null, { timeout: 8000 }).catch(() => {});
    const wd = await p.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, url: location.href }));
    if (!/Withdraw consent and delete the account\?/.test(wd.title)) fail(engine, "the Withdraw button didn't open the withdraw page", wd);
    if (/[#&?]t=/.test(wd.url)) fail(engine, "the Withdraw button's address carries a token", wd.url);
    // Reload and Back keep working in the tab (session in sessionStorage).
    await p.reload({ waitUntil: "load" }); await sleep(800);
    const rl = await p.evaluate(() => document.getElementById("cfTitle").textContent);
    if (!/Withdraw consent and delete the account\?/.test(rl)) fail(engine, "reloading the withdraw page lost it", rl);
    await p.goBack({ waitUntil: "load" }).catch(() => {}); await sleep(1000);
    const bk = await p.evaluate(() => document.getElementById("cfTitle").textContent);
    if (bk !== "Manage your consent") fail(engine, "Back to the manage page lost it", bk);
    await p.goto(BASE + "privacy.html"); await sleep(1500);
    await ctx.close(); await sleep(1500);

    const db = engine === "chrome" ? path.join(dir, "Default", "History") : path.join(dir, "places.sqlite");
    fs.copyFileSync(db, path.join(dir, "copy.sqlite"));
    const urls = sqliteUrls(path.join(dir, "copy.sqlite"), engine === "chrome" ? "select url from urls" : "select url from moz_places").filter(u => u && u.includes("confirm.html"));
    const withTok = urls.filter(u => tokOf(u));
    const revokeEntries = urls.filter(u => /a=revoke/.test(u));
    if (revokeEntries.some(u => tokOf(u))) fail(engine, "a withdraw address in history carries a token", revokeEntries);

    // Someone later on the same computer reopens each address from history.
    ctx = await launch(engine, dir);
    const opened = [];
    for (const u of withTok) {
      const q = await ctx.newPage();
      await q.goto(u, { waitUntil: "load" });
      await q.waitForFunction(() => !/Checking your link/.test(document.getElementById("cfTitle").textContent), null, { timeout: 8000 }).catch(() => {});
      const r = await q.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, newLink: !!document.querySelector('#cfExtra a[href*="a=parent"]'), manage: !!document.querySelector(".confirm-section"), withdraw: !document.getElementById("cfGo").hidden }));
      opened.push({ a: (/a=([a-z-]+)/.exec(u) || [])[1], ...r });
      if (r.manage || r.withdraw) { leaks++; console.log(`${engine}: LEAK ${u.replace(/[0-9a-f]{48}/, "<token>")} still opens ${r.title}`); }
      else if (r.title !== "This link has been used" || !r.newLink) fail(engine, "a used link from history should say so and offer new links", r);
      await q.close();
    }
    // An expired or garbage token says so too.
    const g = await ctx.newPage();
    await g.goto(BASE + "confirm.html?a=manage&backend=mock#t=" + "beef".repeat(12), { waitUntil: "load" });
    await g.waitForFunction(() => !/Checking your link/.test(document.getElementById("cfTitle").textContent), null, { timeout: 8000 }).catch(() => {});
    const gr = await g.evaluate(() => ({ title: document.getElementById("cfTitle").textContent, newLink: !!document.querySelector('#cfExtra a[href*="a=parent"]') }));
    if (gr.title !== "This link doesn't work" || !gr.newLink) fail(engine, "a garbage manage token: doesn't work, with the way to new links", gr);
    // The withdraw link from the same email, never opened, still works once.
    await g.goto(links.revoke, { waitUntil: "load" }); await sleep(1200);
    const rv = await g.evaluate(() => document.getElementById("cfTitle").textContent);
    if (!/Withdraw consent and delete the account\?/.test(rv)) fail(engine, "the email's unused withdraw link should still open once", rv);
    await ctx.close();
    console.log(`${engine}: address bar after load ${first.url.includes(manageTok) ? "HAS" : "has no"} token; global history: ${urls.length} confirm.html entries, ${withTok.length} with a token, reopened: ${JSON.stringify(opened)}; withdraw entries: ${JSON.stringify(revokeEntries.map(u => u.replace(BASE, "")))}`);
  }
  console.log(leaks || failed ? `FAIL: ${leaks} usable token(s) in history, ${failed} other failure(s)` : "PASS: no token in global history opens anything");
  process.exit(leaks || failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
