#!/usr/bin/env node
// Round-2 retest probe: a device that has pre-account progress (no owner tag)
// and the first sign-in of an account that already has server progress.
// Prints the device's owner tag and the merged stats at each step.
const L = require("./lib");
const { BASE, sleep } = L;
const YEAR = new Date().getFullYear();
(async () => {
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  const log = L.instrument(p);
  await p.goto(BASE, { waitUntil: "networkidle0" });
  const keys = () => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => /satprep:|sat-prep-stats|seen/.test(k) && !/mock-db|inbox/.test(k)).map(k => [k, localStorage.getItem(k).slice(0, 80)])));
  console.log("fresh load:", JSON.stringify(await keys()));
  const preServer = process.argv[2] === "server";
  if (preServer) {
    // The account has progress on the server already (made through the backend API directly).
    await p.evaluate(async (by) => { const b = SATPREP_ACCOUNT.backend; await b.signInWithGoogle({ email: "probe@example.com" }); await b.completeProfile({ birthYear: by, country: "US", grade: 9 });
      await b.saveProgress({ key: "sat-prep-stats", value: { v: 1, total: 4, correct: 2, sets: 1, since: "2026-10-01", topics: {} }, meta: {}, baseRev: 0 });
      await b.signOut(); }, YEAR - 30);
    console.log("after server-only setup:", JSON.stringify(await keys()));
  }
  await p.evaluate(() => {
    localStorage.setItem("sat-prep-schema", "6");
    localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true, test: "psat89", grade: 8 }));
    localStorage.setItem("sat-prep-stats", JSON.stringify({ v: 1, total: 6, correct: 3, sets: 1, since: "2026-09-01", topics: {} }));
    localStorage.setItem("sat-prep-seen", JSON.stringify({ reading: ["r-probe-1"], writing: [], math: [] }));
  });
  console.log("pre-account data set:", JSON.stringify(await keys()));
  await p.evaluate(async (by, s) => { const b = SATPREP_ACCOUNT.backend; await b.signInWithGoogle({ email: "probe@example.com" }); if (!s) await b.completeProfile({ birthYear: by, country: "US", grade: 9 }); }, YEAR - 30, preServer);
  await sleep(Number(process.env.WAIT_MS || 0));
  console.log("after sign-in, before reload:", JSON.stringify(await keys()));
  const srv = await p.evaluate(async () => (await SATPREP_ACCOUNT.backend.loadProgress({ since: null })).rows.filter(r => r.key === "sat-prep-stats").map(r => [r.rev, JSON.stringify(r.value)]));
  console.log("server stats row:", JSON.stringify(srv));
  if (process.env.TRACE) await p.evaluateOnNewDocument(() => {
    const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (k === "sat-prep-stats" || /^satprep:sync:[^:]+$/.test(k)) console.log("TRACE set " + k + " " + String(v).slice(0, 120) + "\n" + new Error().stack.split("\n").slice(2, 6).join(" | ")); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (k === "sat-prep-stats") console.log("TRACE rm " + k + new Error().stack.split("\n").slice(2, 5).join(" | ")); return rm.call(this, k); };
  });
  if (process.env.TRACE) p.on("console", (m) => { if (m.text().startsWith("TRACE")) console.log(m.text()); });
  await p.goto(BASE, { waitUntil: "networkidle0" });
  await sleep(2500);
  console.log("after sign-in + reload:", JSON.stringify(await keys()));
  console.log("server stats row after:", JSON.stringify(await p.evaluate(async () => (await SATPREP_ACCOUNT.backend.loadProgress({ since: null })).rows.filter(r => r.key === "sat-prep-stats").map(r => [r.rev, JSON.stringify(r.value)]))));
  console.log("sync state:", await p.evaluate(() => { const k = Object.keys(localStorage).find(x => /^satprep:sync:[^:]+$/.test(x)); if (!k) return "none"; const st = JSON.parse(localStorage.getItem(k)); return JSON.stringify({ init: st.initialized, statsBase: st.base["sat-prep-stats"], rev: st.rev["sat-prep-stats"], mtime: st.mtime, since: st.since }); }));
  console.log("errors:", JSON.stringify(log.errors));
  await browser.close();
})();
