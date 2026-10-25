#!/usr/bin/env node
// Retest 1 probe: does a tab that gets locked in the middle of a practice set hang?
// Tab 1 answers questions (via JS, with a timeout per step) while tab 2 switches
// the device to another account.
const L = require("./lib");
const { check, info, sleep, BASE } = L;
const YEAR = new Date().getFullYear();
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("TIMEOUT " + what)), ms))]);
(async () => {
  const { browser } = await L.launch({ autologin: false });
  browser.on("disconnected", () => info("browser disconnected"));
  const p1 = await browser.newPage();
  const log1 = L.instrument(p1);
  await p1.goto(BASE, { waitUntil: "networkidle0" });
  for (const e of ["hp-a@example.com", "hp-b@example.com"]) {
    await p1.evaluate(async (em, y) => { const b = SATPREP_ACCOUNT.backend; await b.signOut().catch(() => {}); await b.signInWithGoogle({ email: em }); await b.completeProfile({ birthYear: y, country: "US", grade: 9 }); }, e, YEAR - 30);
  }
  // A in tab 1 (the device's last sign-in was B: sign A in again).
  await p1.evaluate(async () => { const b = SATPREP_ACCOUNT.backend; await b.signOut().catch(() => {}); await b.signInWithGoogle({ email: "hp-a@example.com" }); });
  await p1.goto(BASE, { waitUntil: "networkidle0" });
  await p1.waitForFunction(() => document.getElementById("authScreen").hidden && typeof showScreen === "function", { timeout: 20000 });
  if (await p1.evaluate(() => !document.getElementById("onboarding").hidden)) await p1.click("#onboardSkip");
  await p1.click(".section-card[data-section=math]");
  await L.waitScreen(p1, "quiz");
  const p2 = await browser.newPage();
  L.instrument(p2);
  await p2.goto(BASE, { waitUntil: "networkidle0" });
  // Answer one question in tab 1 by JS (no CDP input), then switch tab 2 to B.
  const answerJs = () => p1.evaluate(() => {
    const t0 = performance.now();
    const q = currentQuestions[currentIndex];
    if (q._spr) { const i = document.getElementById("sprInput"); i.value = q.answers[0]; i.dispatchEvent(new Event("input", { bubbles: true })); }
    else document.querySelectorAll("#options .option")[q.correct].click();
    document.getElementById("submitBtn").click();
    return Math.round(performance.now() - t0);
  });
  info("answer 1 took ms: " + await withTimeout(answerJs(), 10000, "answer1"));
  await p2.evaluate(async () => { const b = SATPREP_ACCOUNT.backend; await b.signOut().catch(() => {}); await b.signInWithGoogle({ email: "hp-b@example.com" }); });
  await p2.goto(BASE, { waitUntil: "networkidle0" });
  info("tab 2 now: " + await p2.evaluate(() => localStorage.getItem("satprep:owner")));
  // Tab 1 is in the background; answer more by JS without bringing it to front.
  for (let i = 0; i < 4; i++) {
    const t0 = Date.now();
    try {
      const r = await withTimeout(p1.evaluate(() => {
        const nb = document.getElementById("nextBtn"); if (nb && !nb.hidden) nb.click();
        const q = currentQuestions[currentIndex];
        if (!q._spr) document.querySelectorAll("#options .option")[q.correct].click();
        else { const inp = document.getElementById("sprInput"); inp.value = q.answers[0]; inp.dispatchEvent(new Event("input", { bubbles: true })); }
        document.getElementById("submitBtn").click();
        return { locked: document.body.dataset.locked === "1", idx: currentIndex };
      }), 15000, "answer" + (i + 2));
      info(`answer ${i + 2}: ${Date.now() - t0} ms ${JSON.stringify(r)}`);
    } catch (e) { info(`answer ${i + 2}: ${e.message} after ${Date.now() - t0} ms`); }
  }
  const alive = await withTimeout(p1.evaluate(() => 1 + 1), 10000, "alive").catch(e => e.message);
  check(alive === 2, "tab 1 still responsive after being locked mid-set", alive);
  const st = await withTimeout(p1.evaluate(() => ({ locked: document.body.dataset.locked, owner: localStorage.getItem("satprep:owner") })), 10000, "state").catch(e => e.message);
  info("tab 1 state: " + JSON.stringify(st));
  info("tab 1 errors: " + JSON.stringify(log1.errors.slice(0, 5)) + " dialogs: " + log1.lastDialog);
  await browser.close();
  process.exit(L.summary() ? 1 : 0);
})();
