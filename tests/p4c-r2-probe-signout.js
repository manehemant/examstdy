#!/usr/bin/env node
// Round-2 retest probe: after a synced session, which keys does the sync engine
// still count as pending when the student signs out (and so get stashed)?
const L = require("./lib");
const { BASE, sleep } = L;
const YEAR = new Date().getFullYear();
(async () => {
  const { browser } = await L.launch({ autologin: false });
  const p = await browser.newPage();
  L.instrument(p);
  if (process.env.TRACE) {
    await p.evaluateOnNewDocument(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (v, k) {
        try { if (k === "db" && v && v.progress) { const u = Object.keys(v.progress)[0]; const pr = u && v.progress[u]["sat-prep-profile"]; console.log("IDBPUT profileRev=" + (pr ? pr.rev : "none") + " keys=" + (u ? Object.keys(v.progress[u]).length : 0) + " " + new Error().stack.split("\n").slice(3, 8).map(x => x.trim().replace(/http:\/\/127.0.0.1:5500\//, "")).join(" < ")); } } catch (_) {}
        return put.call(this, v, k);
      };
    });
    p.on("console", (m) => { if (m.text().startsWith("IDBPUT")) console.log(m.text().slice(0, 400)); });
  }
  await p.goto(BASE, { waitUntil: "networkidle0" });
  await p.evaluate(async (by) => { const b = SATPREP_ACCOUNT.backend; await b.signInWithGoogle({ email: "so-a@example.com" }); await b.completeProfile({ birthYear: by, country: "US", grade: 9 }); }, YEAR - 30);
  await p.goto(BASE, { waitUntil: "networkidle0" });
  await p.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", { timeout: 20000 });
  if (await p.evaluate(() => !document.getElementById("onboarding").hidden)) { await p.click("#onboardSkip"); await sleep(300); }
  await p.click(".section-card[data-section=math]"); await L.waitScreen(p, "quiz");
  for (let i = 0; i < 3; i++) { await L.answer(p, i % 2 === 0); await sleep(350); if (i < 2) { await L.next(p); await sleep(120); } }
  await p.click("#backBtn"); await sleep(300); await L.waitScreen(p, "landing", 10000).catch(() => {});
  const withSettings = process.argv[2] !== "nosettings";
  if (withSettings) await p.evaluate(() => localStorage.setItem("sat-prep-settings", JSON.stringify({ theme: "dark", fontSize: "l" })));
  await sleep(4500);
  const r = await p.evaluate(async () => {
    const e = SATPREP_ACCOUNT.engine;
    const res = await e.syncNow();
    const st = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^satprep:sync:[^:]+$/.test(k))));
    const dirty = Object.keys(localStorage).filter(k => k.startsWith("sat-prep-") && SYNC.strategyFor(k)).filter(k => st.base[k] !== localStorage.getItem(k) && st.base[k] !== SYNC.canon(JSON.parse(localStorage.getItem(k))));
    const own = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith("satprep:owner")).map(k => [k, localStorage.getItem(k)]));
    const rows = (await SATPREP_ACCOUNT.backend.loadProgress({ since: null })).rows.filter(r => r.key === "sat-prep-profile"); return { sync: { ok: res.ok, pushed: res.pushed, applied: res.applied }, pending: e.pending(), dirty, own, localProfile: localStorage.getItem("sat-prep-profile"), baseProfile: st.base["sat-prep-profile"], mtime: st.mtime, rmtime: st.rmtime["sat-prep-profile"], stamps: localStorage.getItem(Object.keys(localStorage).find(k => /^satprep:sync:.*:w$/.test(k))), tryRev: await (async () => { const out = []; for (const br of [0, st.rev["sat-prep-profile"] || 0]) { try { out.push([br, JSON.stringify(await SATPREP_ACCOUNT.backend.saveProgress({ key: "sat-prep-profile", value: JSON.parse(localStorage.getItem("sat-prep-profile")), meta: { mtime: Date.now() }, baseRev: br, dry: true }))]); } catch (e) { out.push([br, "ERR " + e.code + " " + e.message]); } } return out; })(), rev: st.rev["sat-prep-profile"], allKeys: (await SATPREP_ACCOUNT.backend.loadProgress({ since: null })).rows.map(r => r.key + "@" + r.rev), server: rows.map(r => [r.rev, JSON.stringify(r.value), JSON.stringify(r.meta)]) };
  });
  console.log(JSON.stringify(r));
  await p.click("#settingsBtn"); await p.click("#acctSignOut");
  await sleep(1500);
  console.log("after sign-out:", JSON.stringify(await p.evaluate(() => Object.keys(localStorage).sort())));
  await browser.close();
})();
