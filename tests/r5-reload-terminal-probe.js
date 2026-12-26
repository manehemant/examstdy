#!/usr/bin/env node
// Tester's probe, fix round 5: reloading confirm.html after it showed a final
// state for an emailed link ("Already confirmed", "This link has been used",
// "This link has expired"). Mock backend on R5_BASE_URL (default 127.0.0.1:5520).
//   node tests/r5-reload-terminal-probe.js
const L = require("./lib");
const BASE = process.env.R5_BASE_URL || "http://127.0.0.1:5520/";
const title = (p) => p.$eval("#cfTitle", e => e.textContent);
(async () => {
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  await p.goto(BASE + "confirm.html?a=parent&backend=mock", { waitUntil: "load" });
  const links = await p.evaluate(async () => {
    const be = SATPREP_BACKEND.create(); await be.init();
    await be.signInWithGoogle({ email: "rl-kid@example.com" });
    await be.completeProfile({ birthYear: new Date().getFullYear() - 14, country: "FR", grade: 9 });
    await be.requestConsent("rl-mum@example.com");
    const req = (await be.outbox()).find(m => m.to === "rl-mum@example.com");
    const t = new URLSearchParams(new URL(req.links[0].url).hash.slice(1)).get("t");
    const s = (await be.confirmLink("open", t, false, { purpose: "consent" })).session;
    await be.confirmLink("consent", s, false, {});
    await be.runConsentFollowUps({ now: Date.now() + 60000 });
    const fu = (await be.outbox()).find(m => m.to === "rl-mum@example.com" && /You confirmed/.test(m.subject));
    const manage = fu.links.find(l => /a=manage/.test(l.url)).url;
    await be.confirmLink("open", new URLSearchParams(new URL(manage).hash.slice(1)).get("t"), false, { purpose: "manage" });
    await be.signOut();
    return { consent: req.links[0].url, manageUsed: manage };
  });
  const rows = [];
  for (const [name, u] of Object.entries(links)) {
    const q = await browser.newPage();
    await q.goto(u, { waitUntil: "load" }); await L.sleep(1000);
    const first = await title(q);
    await q.reload({ waitUntil: "load" }); await L.sleep(1000);
    const again = await title(q);
    const extra = await q.$eval("#cfExtra", e => e.hidden ? "" : e.textContent);
    rows.push({ name, first, afterReload: again, extra });
    await L.shot(q, "r5-reload-terminal-" + name, false);
    L.check(first === again, `${name}: reloading the page keeps "${first}"`, { afterReload: again, extra });
    await q.close();
  }
  console.log(JSON.stringify(rows, null, 1));
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
