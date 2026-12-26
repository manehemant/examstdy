#!/usr/bin/env node
/* Tester probe (no-easy, 25bbcb7): pack weak spots captured on 9b31e0e (18 missed easy JEE Main/NEET
   physics questions), made due today: today's plan, its review task, and a review of retired ids.
   BASE_URL=http://127.0.0.1:5541/ node tests/no-easy-pack-review-probe.js */
const fs = require("fs"); const path = require("path");
const L = require("./lib"); const { check, info, sleep, BASE } = L;
const old = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "no-easy-old-pack-state.json"), "utf8"));
(async () => {
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage(); const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
  await page.evaluate((st) => {
    for (const [k, v] of Object.entries(st)) if (/^xp\./.test(k)) localStorage.setItem(k, v);
    const m = JSON.parse(localStorage.getItem("xp.phy.mistakes")); for (const e of Object.values(m)) e.d = "2026-01-01"; localStorage.setItem("xp.phy.mistakes", JSON.stringify(m));
  }, old);
  await page.click('.exam-option[data-exam="jee-main"]');
  await page.waitForFunction(() => RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 }); await sleep(600);
  const tasks = await page.$$eval("#pfTasks li", ls => ls.map(l => l.innerText.replace(/\s+/g, " ")));
  info("JEE Main plan with 18 easy weak spots due: " + JSON.stringify(tasks));
  const revBtn = await page.evaluateHandle(() => [...document.querySelectorAll("#pfTasks [data-pf-task]")].find(b => /review/i.test(b.closest("li").innerText)) || null);
  let out = null;
  if (revBtn.asElement()) {
    await revBtn.asElement().click(); await sleep(1200);
    out = await page.evaluate(() => ({ run: !!RUNNER.state(), note: (document.getElementById("pfHomeNote") || {}).textContent, tasks: [...document.querySelectorAll("#pfTasks li")].map(l => l.innerText.replace(/\s+/g, " ")) }));
    info("review task click: " + JSON.stringify(out));
  }
  await L.shot(page, "no-easy/jee-main-1280-review-easy-only", false);
  check(!tasks.some(t => /review/i.test(t)) || (out && !out.run && /set aside/.test(out.note)), "JEE Main: a plan review task over only easy weak spots ends in the set-aside note (no set, no error)", { tasks, out });
  check(!tasks.some(t => /review/i.test(t) && /\b18\b/.test(t)), "JEE Main: the plan doesn't offer to review 18 weak spots that are all easy (never served)", tasks);
  // Retired ids (not easy) through the same path.
  const retired = await page.evaluate(async () => { await RUNNER.start({ ids: ["phy:doesnotexist1", "phy:doesnotexist2"], review: true, length: 2 }); await new Promise(r => setTimeout(r, 500)); return (document.getElementById("pfHomeNote") || {}).textContent; });
  info("review of 2 retired (non-existent) ids: " + JSON.stringify(retired));
  check(!/easy/.test(retired), "JEE Main: a review whose ids were retired from the bank doesn't claim they are easy questions", retired);
  check(log.errors.length === 0, "no page errors", log.errors.slice(0, 3));
  await browser.close(); process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
