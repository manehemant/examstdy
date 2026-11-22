#!/usr/bin/env node
/* Tester probe (no-easy re-test, c4a33aa): the device-only key satprep:weak-levels.
   - Opening SAT with the 9b31e0e easy weak spots (all due) notes their levels in the key, leaves
     sat-prep-mistakes byte for byte, and stops offering them as due (card and plan).
   - The key never reaches the (mock) server; a new miss carries lv in the weak spot itself.
   - A corrupted key value still loads (SAT and JEE Main) with no page errors.
   - Signing out removes it; deleting the account removes it.
   BASE_URL=http://127.0.0.1:5541/ node tests/no-easy-weak-levels-probe.js */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const old = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-state.json"), "utf8"));
const KEY = "satprep:weak-levels";
const mockDb = (page) => page.evaluate(() => new Promise(r => { const q = indexedDB.open("satprep-mock"); q.onsuccess = () => { try { const g = q.result.transaction("kv").objectStore("kv").get("db"); g.onsuccess = () => r(g.result || null); g.onerror = () => r(null); } catch (e) { r(null); } }; q.onerror = () => r(null); }));
const landing = (page) => L.waitScreen(page, "landing");

(async () => {
  const { browser } = await L.launch({ autologin: "9", hook: { persist: true }, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
    const s0 = await page.evaluate((st) => {
      for (const [k, v] of Object.entries(st)) if (k !== "sat-prep-fulltest" && k !== "sat-prep-plan") localStorage.setItem(k, v);
      const m = JSON.parse(st["sat-prep-mistakes"]); for (const a of Object.values(m)) for (const x of a) x.due = "2026-01-01";
      const s = JSON.stringify(m); localStorage.setItem("sat-prep-mistakes", s); localStorage.setItem("sat-prep-mistakes-copy", s);
      localStorage.removeItem("satprep:weak-levels");
      return s;
    }, old);
    const ids = [].concat(...Object.values(JSON.parse(s0))).map(x => x.id);

    // 1. Open: levels noted, weak spots unchanged, nothing offered as due.
    await page.reload({ waitUntil: "load" }); await landing(page);
    await page.waitForFunction((k) => localStorage.getItem(k) !== null, { timeout: 20000 }, KEY).catch(() => {});
    await sleep(1500);
    const a = await page.evaluate((k) => ({ lv: JSON.parse(localStorage.getItem(k) || "null"), m: localStorage.getItem("sat-prep-mistakes"),
      due: document.getElementById("mbDue").innerText.replace(/\s+/g, " "), plan: document.getElementById("planTasks").innerText.replace(/\s+/g, " "),
      rows: document.querySelectorAll("#mbTopicList .mb-topic").length }), KEY);
    info("after open: " + JSON.stringify({ lvCount: a.lv && Object.keys(a.lv).length, values: a.lv && [...new Set(Object.values(a.lv))], due: a.due, rows: a.rows, plan: a.plan.slice(0, 160) }));
    check(a.lv && ids.every(id => typeof a.lv[id] === "string"), `opening SAT notes the level of all ${ids.length} old weak spots in ${KEY}`, a.lv);
    // (Content release 1 renamed two of the fixture's questions, noted with their new question's level,
    // and retired two, noted "retired": never due, dropped by the next review.)
    check(a.lv && Object.entries(a.lv).filter(([k]) => k !== "_v").every(([, v]) => v === "easy" || v === "retired") && Object.values(a.lv).includes("easy") && typeof a.lv._v === "string",
      "the noted levels are the raw levels (all easy in the fixture; \"retired\" for a question that left the bank)", a.lv);
    check(a.m === s0, "sat-prep-mistakes is unchanged byte for byte by opening the app");
    check(!/due/.test(a.due) && !/review/i.test(a.plan), "only easy weak spots: no 'N due today' and no review task in today's plan", { due: a.due, plan: a.plan });
    await L.shot(page, "no-easy/sat-1280-weak-levels-after-open", false);

    // A reload keeps it quiet (no flash of a due count before the sections load).
    await page.reload({ waitUntil: "load" }); await landing(page); await sleep(300);
    const early = await page.evaluate(() => ({ due: document.getElementById("mbDue").innerText.replace(/\s+/g, " "), plan: document.getElementById("planTasks").innerText.replace(/\s+/g, " "), loaded: Object.keys(sectionData || {}).filter(k => sectionData[k]) }));
    check(!/due/.test(early.due) && !/review/i.test(early.plan), "after a reload (levels known), nothing due is offered even before sections load", early);

    // 2. Never synced; a new miss carries lv.
    await sleep(4000);
    const db = await mockDb(page);
    const uid = db && db.progress ? Object.keys(db.progress)[0] : null;
    const rows = uid ? db.progress[uid] : {};
    info("mock server progress keys: " + JSON.stringify(Object.keys(rows || {})));
    check(!!uid && Object.keys(rows).length > 0, "the mock server holds synced progress for the account (sync ran)", Object.keys(db || {}));
    check(!Object.keys(rows).some(k => /weak-levels/.test(k)) && !JSON.stringify(rows).includes("weak-levels"), `${KEY} is never uploaded`);
    const lvMiss = await page.evaluate(() => new Promise(res => loadSections(["math"]).then(() => {
      const hit = [...sectionData.math.byId.entries()].find(([, x]) => servable(x) && difficultyFor(x) === "hard");
      const [id, q] = hit; const topic = topicFor(q);
      updateReview(id, topic, false);
      const e = (loadMistakes()[topic] || []).find(x => x.id === id);
      res({ id, topic, e });
    })).catch(e => ({ err: String(e) })));
    check(lvMiss.e && lvMiss.e.lv === "hard", "a new miss is saved with its level (lv) in the weak spot", lvMiss);

    // 3. Corrupted values still load.
    for (const bad of ["{not json", "[1,2,3]", JSON.stringify({ [ids[0]]: 5, x: null }), "null"]) {
      await page.evaluate((k, v) => localStorage.setItem(k, v), KEY, bad);
      const before = log.errors.length;
      await page.reload({ waitUntil: "load" }); await landing(page); await sleep(2500);
      const st = await page.evaluate((k) => ({ v: localStorage.getItem(k), due: document.getElementById("mbDue").innerText.replace(/\s+/g, " ") }), KEY);
      check(log.errors.length === before, `SAT loads with ${KEY} = ${bad} (no page errors)`, { errors: log.errors.slice(before), st });
    }
    const jb = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
    const pk = await jb.browser.newPage(); const plog = L.instrument(pk);
    await pk.goto(BASE, { waitUntil: "load" });
    await pk.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 }).catch(() => {});
    await pk.evaluate((k) => { localStorage.setItem(k, "{not json"); localStorage.setItem("xp.phy.mistakes", JSON.stringify({ "phy:zzz": { t: "nope", s: 0, d: "2026-01-01" } })); }, KEY);
    const pick = await pk.$('.exam-option[data-exam="jee-main"]');
    let home = false;
    if (pick) { await pick.click(); home = await pk.waitForFunction(() => window.RUNNER && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 }).then(() => true, () => false); await sleep(2500); }
    check(home && plog.errors.length === 0, `JEE Main home loads with a corrupted ${KEY} (no page errors)`, { home, errors: plog.errors.slice(0, 3) });
    await jb.browser.close();

    // 4. Sign out removes it.
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ x: "easy" })), KEY);
    await page.reload({ waitUntil: "load" }); await landing(page); await sleep(1500);
    await page.evaluateOnNewDocument((k) => { try { window.__wlAtStart = localStorage.getItem(k); window.__keysAtStart = Object.keys(localStorage); } catch (_) {} }, KEY);
    await page.evaluate(() => document.getElementById("acctSignOut").click());
    await page.waitForFunction(() => document.readyState === "complete", { timeout: 30000 }); await sleep(3000);
    const so = await page.evaluate((k) => ({ v: window.__wlAtStart, now: localStorage.getItem(k) && localStorage.getItem(k).slice(0, 40), satKeysAtStart: (window.__keysAtStart || []).filter(x => x.startsWith("sat-prep-")).length, auth: !!document.getElementById("authScreen") && !document.getElementById("authScreen").hidden, anyValue: Object.keys(localStorage).filter(x => (localStorage.getItem(x) || "").includes("weak-levels")) }), KEY);
    check(so.v === null && so.anyValue.length === 0, `signing out removes ${KEY} (and it isn't stashed)`, so);

    // 5. Signed in again: levels re-learned; then delete the account.
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
    await page.evaluate((s) => { localStorage.setItem("sat-prep-mistakes", s); localStorage.setItem("sat-prep-mistakes-copy", s); }, s0);
    await page.reload({ waitUntil: "load" }); await landing(page);
    await page.waitForFunction((k) => localStorage.getItem(k) !== null, { timeout: 20000 }, KEY).catch(() => {});
    const re = await page.evaluate((k) => localStorage.getItem(k), KEY);
    check(re !== null, `signed in again with old weak spots: ${KEY} is noted again`, re && re.slice(0, 80));
    await page.click("#settingsBtn"); await sleep(300);
    await page.evaluate(() => document.getElementById("acctDelete").scrollIntoView());
    await page.click("#acctDelete"); await sleep(300);
    await page.click('label.acct-toggle:has(#deleteSure)');
    await page.click("#deleteConfirm");
    await page.waitForFunction(() => /deleted=1/.test(location.search) || document.querySelector("[data-notice-title]"), { timeout: 30000 }).catch(() => {});
    await sleep(2500);
    const del = await page.evaluate((k) => ({ v: localStorage.getItem(k), sat: Object.keys(localStorage).filter(x => x.startsWith("sat-prep-")), url: location.search }), KEY);
    check(del.v === null, `deleting the account removes ${KEY}`, del);
    check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  } catch (e) { check(false, "ran to the end", e.stack); }
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})();
