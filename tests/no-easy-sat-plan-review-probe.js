#!/usr/bin/env node
/* Tester probe (no-easy, 25bbcb7): SAT with only the 9b31e0e easy weak spots, all due today:
   what today's plan and the weak-spot card offer on a fresh load, what clicking them does, and
   whether the offer comes back after a reload.
   BASE_URL=http://127.0.0.1:5541/ node tests/no-easy-sat-plan-review-probe.js */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const old = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-state.json"), "utf8"));
(async () => {
  const { browser } = await L.launch({ autologin: "8", viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => { const e = document.getElementById(id); return e && !e.hidden; }), { timeout: 30000 });
  await page.evaluate((st) => {
    for (const [k, v] of Object.entries(st)) if (k !== "sat-prep-fulltest" && k !== "sat-prep-plan") localStorage.setItem(k, v);
    const m = JSON.parse(st["sat-prep-mistakes"]); for (const a of Object.values(m)) for (const x of a) x.due = "2026-01-01";
    localStorage.setItem("sat-prep-mistakes", JSON.stringify(m)); localStorage.setItem("sat-prep-mistakes-copy", JSON.stringify(m));
  }, old);
  const look = () => page.evaluate(() => ({ plan: document.getElementById("planTasks").innerText.replace(/\s+/g, " "), due: document.getElementById("mbDue").innerText.replace(/\s+/g, " "), rows: document.querySelectorAll("#mbTopicList .mb-topic").length }));
  const runs = [];
  for (let r = 0; r < 2; r++) {
    await page.reload({ waitUntil: "load" }); await L.waitScreen(page, "landing"); await sleep(1200);
    await page.evaluate(() => { window.__t = []; const o = window.celebrate; window.celebrate = function (i, t, x) { window.__t.push(t + ": " + (x || "")); return o.apply(this, arguments); }; });
    const before = await look();
    const btn = await page.evaluateHandle(() => [...document.querySelectorAll("#planTasks button")].find(b => /review/i.test((b.closest("li") || b).innerText)) || null);
    let click = null;
    if (btn.asElement()) {
      await btn.asElement().click(); await sleep(3500);
      click = await page.evaluate(() => ({ quiz: !document.getElementById("quiz").hidden, toasts: window.__t.slice() }));
    }
    const after = await look();
    runs.push({ before, click, after });
    if (r === 0) await L.shot(page, "no-easy/sat-1280-plan-easy-only-due", false);
  }
  info(JSON.stringify(runs, null, 1));
  check(!/review/i.test(runs[0].before.plan) || (runs[0].click && !runs[0].click.quiz && /set aside/.test(runs[0].click.toasts.join())), "SAT: a plan 'review' task over only easy due weak spots ends in the set-aside message (no error)", runs[0]);
  check(!/review/i.test(runs[1].before.plan) && !/due/.test(runs[1].before.due), "SAT: after that, a reload doesn't offer the same unservable review again (plan task and 'N due today')", runs[1].before);
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
