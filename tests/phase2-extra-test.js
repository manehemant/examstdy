#!/usr/bin/env node
/*
 * Independent Phase 2A checks: navigator + marking + skipping + keyboard + cross-out,
 * practice options edge cases + seen tracking, live Desmos (load, state, phone sheet,
 * Esc, offline/blocked/timeout, service worker bypass).
 *   node tests/phase2-extra-test.js [nav|practice|desmos]
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

async function fresh(extra = {}, viewport) {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  if (viewport) await page.setViewport(viewport);
  const log = L.instrument(page);
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, extra);
  log.console.length = 0; log.failed.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const q = (page) => page.evaluate(() => ({
  num: document.getElementById("qNum").textContent, idx: currentIndex, sel: selectedIdx,
  answered: answerHistory.length, next: !document.getElementById("nextBtn").hidden && document.getElementById("nextBtn").textContent,
  submitDisabled: document.getElementById("submitBtn").disabled, submitHidden: document.getElementById("submitBtn").hidden,
  feedback: !document.getElementById("feedback").hidden, screen: ["landing", "quiz", "results"].filter(i => !document.getElementById(i).hidden).join(),
  struck: qStates[currentIndex] && qStates[currentIndex].struck.slice(), flagged: qStates[currentIndex] && qStates[currentIndex].flagged,
  progress: document.getElementById("progressFill").style.width, active: (document.activeElement.id || "") + "." + document.activeElement.className,
}));
const correctKey = (page) => page.evaluate(() => "abcd"[currentQuestions[currentIndex].correct]);
const wrongKey = (page) => page.evaluate(() => "abcd"[(currentQuestions[currentIndex].correct + 1) % 4]);

const scen = {};

scen.nav = async () => {
  const { browser, page, log } = await fresh();
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.noTyped(page); // this scenario drives every question with A–D (Phase 2B sets have typed answers too)
  // Q1 by keyboard
  await page.keyboard.press(await correctKey(page)); await page.keyboard.press("Enter");
  let s = await q(page);
  check(s.answered === 1 && s.feedback && s.progress === "10%", "Q1 answered with keys, instant feedback, progress 10%", s);
  // open navigator with keyboard: focus toggle, Enter
  await page.focus("#navToggle"); await page.keyboard.press("Enter");
  check(await page.$eval("#navPanel", e => !e.hidden), "Enter on 'Question x of N' opens the navigator");
  // Esc while navigator is open
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.keyboard.press("Escape"); await sleep(200);
  const escNav = { dialog: log.lastDialog, navOpen: await page.$eval("#navPanel", e => !e.hidden), screen: (await q(page)).screen };
  info("Esc with navigator open: " + JSON.stringify(escNav));
  check(!escNav.dialog && !escNav.navOpen && escNav.screen === "quiz", "Esc closes the open navigator first (like a tool panel), without the leave prompt", escNav);
  page._dialogAction = "accept";
  if (await page.$eval("#navPanel", e => e.hidden)) await page.click("#navToggle");
  // Tab to nav button 5 and press Enter
  await page.focus('[data-nav="4"]'); await page.keyboard.press("Enter");
  s = await q(page);
  // Phase 4: from 768px the question pane (a focusable scroll region inside the card) takes the focus.
  check(s.num === "5" && /questionCard|itemPane/.test(s.active), "Enter on navigator button 5 jumps there, focus on question", s);
  // skip Q2-4: answer Q5, Next -> Q6
  await page.keyboard.press(await wrongKey(page)); await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  s = await q(page); check(s.num === "6", "Next after Q5 goes to Q6 (next unanswered)", s);
  // jump to Q10, answer, Next -> wraps to Q2
  await page.click("#navToggle"); await page.click('[data-nav="9"]');
  await page.keyboard.press(await correctKey(page)); await page.keyboard.press("Enter");
  s = await q(page); check(s.next === "Next →", "Next label on Q10 while others are unanswered", s.next);
  await page.keyboard.press("Enter");
  s = await q(page); check(s.num === "2", "Next after Q10 wraps to the first unanswered (Q2)", s);
  // Cross-out the selected answer with Shift
  await page.keyboard.press("b");
  await page.keyboard.down("Shift"); await page.keyboard.press("B"); await page.keyboard.up("Shift");
  s = await q(page);
  check(s.sel === null && s.struck[1] && s.submitDisabled, "Shift+B on the selected B crosses it out and deselects; Submit disabled", s);
  await page.keyboard.press("Enter");
  check((await q(page)).answered === 3, "Enter with the struck answer deselected does nothing");
  // cross out everything, then pick a struck one
  for (const k of ["A", "C", "D"]) { await page.keyboard.down("Shift"); await page.keyboard.press(k); await page.keyboard.up("Shift"); }
  s = await q(page); check(s.struck.every(Boolean), "all four can be crossed out", s.struck);
  await page.keyboard.press("c");
  s = await q(page); check(s.sel === 2 && !s.struck[2] && s.struck[0] && s.struck[1] && s.struck[3], "choosing struck C restores and selects it; others stay struck", s);
  // CapsLock-style capital letter without Shift selects
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "D", bubbles: true })));
  s = await q(page); check(s.sel === 3 && !s.struck[3], "capital D without Shift (Caps Lock) selects D and restores it", s);
  // leave Q2 unanswered with strikes + flag; navigate away and back
  await page.keyboard.press("f");
  await page.click("#navToggle"); await page.click('[data-nav="2"]');
  await page.click("#navToggle"); await page.click('[data-nav="1"]');
  s = await q(page); check(s.sel === 3 && s.flagged && s.struck[0] && s.struck[1], "Q2 keeps selection, strikes and mark after navigating away and back", s);
  // reviewed (answered) question: keys and strike buttons inert
  await page.click("#navToggle"); await page.click('[data-nav="0"]');
  await page.keyboard.down("Shift"); await page.keyboard.press("A"); await page.keyboard.up("Shift");
  s = await q(page);
  check(s.feedback && s.struck.every(x => !x) && (await page.$$eval(".strike-btn", b => b.every(x => x.hidden))), "answered Q1 shows feedback, Shift+A ignored, strike buttons hidden", s);
  // Next from a reviewed question goes to next unanswered (Q2)
  await page.keyboard.press("Enter");
  s = await q(page); check(s.num === "2", "Enter (Next) on reviewed Q1 goes to next unanswered Q2", s);
  // Answer everything except Q3, then Next -> Q3, then results
  const order = [];
  while (true) {
    s = await q(page);
    if (s.screen !== "quiz") break;
    if (s.feedback) { await page.keyboard.press("Enter"); continue; }
    order.push(s.num);
    await page.keyboard.press(await correctKey(page)); await page.keyboard.press("Enter");
    if (order.length > 12) break;
  }
  info("answer order: " + order.join(","));
  check(JSON.stringify(order) === JSON.stringify(["2", "3", "4", "6", "7", "8", "9"]), "remaining questions visited in order 2,3,4,6,7,8,9", order);
  s = await q(page);
  check(s.screen === "results", "results after all 10 answered");
  const res = await page.evaluate(() => ({ c: document.getElementById("scoreCorrect").textContent, t: document.getElementById("scoreTotal").textContent, flags: document.querySelectorAll(".review-flag").length, firstQ: document.querySelector("#reviewList li .review-q").textContent.slice(0, 30), q1: currentQuestions[0].question.replace(/\^/g, "").slice(0, 30) })); // the review shows x^2 as a superscript
  check(res.c === "9" && res.t === "10" && res.flags === 1 && res.firstQ.startsWith(res.q1.slice(0, 20)), "score 9/10, 1 marked in review, review in question order", res);
  // Leaving with no answers but strikes/flags: no confirm
  await page.click("#againBtn");
  await L.waitScreen(page, "quiz");
  await L.choiceFirst(page);
  await page.keyboard.press("f"); await page.keyboard.down("Shift"); await page.keyboard.press("A"); await page.keyboard.up("Shift");
  log.lastDialog = null;
  await page.keyboard.press("Escape"); await sleep(200);
  info("Esc with 0 answered but a mark + cross-out: dialog=" + log.lastDialog + " screen=" + (await q(page)).screen);
  // Double-click a navigator button (shouldn't do anything odd)
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await page.click("#navToggle");
  const b = await (await page.$('[data-nav="3"]')).boundingBox();
  await page.mouse.click(b.x + 10, b.y + 10, { clickCount: 1 }); await page.mouse.click(b.x + 10, b.y + 10, { clickCount: 2 });
  await sleep(200);
  s = await q(page); info("double-click nav 4: " + JSON.stringify({ num: s.num, navOpen: await page.$eval("#navPanel", e => !e.hidden) }));
  check(log.errors.length === 0, "no errors in nav scenario", log.errors);
  await browser.close();
};

scen.practice = async () => {
  const { browser, page, log } = await fresh({ "sat-prep-practice": JSON.stringify({ math: { topics: ["bogus", "geometry", "geometry"], difficulty: "insane", length: 7 }, writing: "x", mixed: { topics: ["grammar"], difficulty: "easy", length: 5 } }) });
  const sums = await page.$$eval("[data-setup-for]", e => e.map(x => x.dataset.setupFor + "=" + x.textContent));
  info("card summaries from tampered storage: " + sums.join(" | "));
  // Phase 2B: one Reading and Writing card (old "writing" options are ignored).
  // Phase 4a: an unknown difficulty falls back to Auto (the adaptive level, shown with the current level).
  check(sums.some(x => /^math=10 questions · Geometry · (Mixed difficulty|Auto\b)/.test(x)) && sums.some(x => /^rw=10 questions · All topics · (Mixed difficulty|Auto\b)/.test(x)) && sums.includes("mixed=5 questions · Medium"), "tampered practice options sanitized (a saved easy reads as medium: the difficulty floor)", sums);
  // Mixed "easy" 5 (topics ignored for mixed): medium since the difficulty floor
  await page.click(".section-card[data-section=mixed]");
  await L.waitScreen(page, "quiz", 60000);
  const mx = await page.evaluate(() => currentQuestions.map(q => q._section[0] + ":" + difficultyFor(q)));
  check(mx.length === 5 && mx.every(x => x.endsWith("medium")), "Mixed uses difficulty (easy floored to medium) + length, ignores stored topics", mx);
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // Options -> Start -> keyboard works
  await page.click('[data-options-for="math"]');
  await page.waitForFunction(() => /match/.test(document.getElementById("practiceAvail").textContent));
  await page.evaluate(() => { practiceForm.elements.setLength.value = "5"; practiceForm.dispatchEvent(new Event("change")); });
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz");
  await L.choiceFirst(page);
  let s = await q(page);
  await page.keyboard.press(await correctKey(page)); await page.keyboard.press("Enter");
  s = await q(page);
  check(s.answered === 1 && s.feedback, "after Options → Start, A–D + Enter submit (focus in quiz)", s);
  const set1 = await page.evaluate(() => currentQuestions.map(q => q._id));
  check(set1.length === 5 && (await page.evaluate(() => currentQuestions.every(q => q._topic === "geometry"))), "5 geometry questions");
  page._dialogAction = "accept"; await page.click("#backBtn"); await L.waitScreen(page, "landing");
  // Seen shared across filtered/unfiltered: unfiltered math set avoids set1
  await page.evaluate(() => savePractice("math", { topics: [], difficulty: "mixed", length: 20 }));
  const ok = [];
  for (let i = 0; i < 5; i++) {
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz");
    ok.push(await page.evaluate((s1) => currentQuestions.every(q => !s1.includes(q._id)), set1));
    await page.click("#backBtn"); await L.waitScreen(page, "landing");
  }
  check(ok.every(Boolean), "unfiltered sets avoid questions seen in the filtered set", ok);
  // Zero-match: Start disabled; Enter inside the dialog doesn't start. Phase 2B:
  // Reading has every difficulty in every topic now (Main Idea + Easy used to be
  // empty), so a writing pair with no questions is used instead.
  await page.click('[data-options-for="rw"]');
  await page.waitForFunction(() => /match/.test(document.getElementById("practiceAvail").textContent), { timeout: 30000 });
  const empty = await page.evaluate(() => { for (const t of SECTION_TOPICS.rw) for (const d of ["medium", "hard"]) if (practicePool("rw", { topics: [t], difficulty: d, length: 10 }).length === 0) return { t, d }; return null; });
  info("empty topic + difficulty pair: " + JSON.stringify(empty));
  // Since the 2026-10 rebuild every Reading and Writing topic may have every difficulty: then there is no empty pair to try.
  if (empty) {
    await page.evaluate((e) => { document.querySelectorAll('#topicList input').forEach(i => { i.checked = i.value === e.t; }); practiceForm.elements.difficulty.value = e.d; practiceForm.dispatchEvent(new Event("change")); }, empty);
    const z = await page.evaluate(() => ({ dis: practiceStart.disabled, avail: practiceAvail.textContent }));
    check(z.dis && /No questions match/.test(z.avail), "a topic + difficulty with no questions: zero matches, Start disabled", z);
    await page.focus(`#topicList input[value="${empty.t}"]`);
    await page.keyboard.press("Enter");
    await sleep(300);
    check(await page.evaluate(() => practiceDialog.open && !document.getElementById("landing").hidden), "Enter in the dialog with zero matches does nothing");
  }
  // Reading difficulty is per question (Phase 2B): every reading topic has every level
  const SECTION_TOPICS_COUNT = await page.evaluate(() => SECTION_TOPICS.reading.length);
  const rd = await page.evaluate(() => { const out = {}; for (const d of ["medium", "hard"]) { const topics = new Set(practicePool("reading", { topics: [], difficulty: d, length: 10 }).map(q => q._topic)); out[d] = [...topics]; } return out; });
  info("Reading topics per difficulty: " + JSON.stringify(rd));
  // Phase 2C: 9 reading topics (cross-text, evidence-text and evidence-data were added).
  check(["medium", "hard"].every(d => rd[d].length === SECTION_TOPICS_COUNT), "every reading topic has medium and hard questions (easy aren't served: the difficulty floor)", rd);
  await page.keyboard.press("Escape");
  check(await page.evaluate(() => !practiceDialog.open), "Esc closes practice dialog");
  const rwBefore = sums.find(x => x.startsWith("rw=")).slice(3);
  check(await page.$eval('[data-setup-for="rw"]', e => e.textContent) === rwBefore, "Esc/Cancel doesn't save choices", rwBefore);
  // Options for an unloaded section while offline (no SW bypass needed: fresh profile, block request)
  const b2 = await fresh();
  await b2.page.setBypassServiceWorker(true);
  await b2.page.setRequestInterception(true);
  b2.page.on("request", r => (r.url().includes("/data/v4/writing.json") ? r.abort() : r.continue()));
  await b2.page.click('[data-options-for="rw"]');
  await b2.page.waitForFunction(() => /Couldn't count/.test(document.getElementById("practiceAvail").textContent), { timeout: 10000 }).catch(() => {});
  const off = await b2.page.evaluate(() => ({ avail: practiceAvail.textContent, dis: practiceStart.disabled }));
  check(/Couldn't count/.test(off.avail) && !off.dis, "options for an unreachable section: explains, Start still enabled", off);
  await b2.page.click("#practiceStart");
  await b2.page.waitForFunction(() => !document.getElementById("loadingError").hidden, { timeout: 10000 }).catch(() => {});
  check(await b2.page.evaluate(() => !document.getElementById("loadingError").hidden && !document.getElementById("loadingRetry").hidden), "Start then shows the load error with Try again");
  check(b2.log.errors.length === 0, "no errors offline options", b2.log.errors);
  await b2.browser.close();
  check(log.errors.length === 0, "no errors in practice scenario", log.errors);
  await browser.close();
};

scen.desmos = async () => {
  // 1) Desktop live
  {
    const { browser, page, log } = await fresh();
    await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 20000 });
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    const t0 = Date.now();
    await page.click("#calcBtn");
    const loaded = await page.waitForFunction(() => calculator || document.getElementById("calcStatus").classList.contains("error"), { timeout: 30000 }).then(() => page.evaluate(() => !!calculator)).catch(() => false);
    check(loaded, "live Desmos loads on first open (desktop)");
    info(`Desmos load time ${(Date.now() - t0) / 1000}s`);
    if (loaded) {
      const ov = await page.evaluate(() => {
        const p = document.getElementById("calcPanel").getBoundingClientRect();
        const hits = [...document.querySelectorAll("#quiz .option, #submitBtn, #questionText")].filter(el => { const r = el.getBoundingClientRect(); return r.width && !(r.right <= p.left || r.left >= p.right || r.bottom <= p.top || r.top >= p.bottom); }).map(el => el.id || el.className);
        return { panel: [Math.round(p.left), Math.round(p.width)], hits };
      });
      check(ov.hits.length === 0, "desktop: calculator side panel doesn't cover the question, choices or Submit", ov);
      await L.shot(page, "p2-desmos-desktop", false);
      // SW leaves Desmos alone
      const ds = log.responses.filter(r => r.url.includes("desmos.com"));
      const cached = await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (r.url.includes("desmos")) out.push(r.url); return out; });
      check(ds.length > 0 && ds.every(r => !r.fromSW) && cached.length === 0, "service worker doesn't intercept or cache Desmos", { n: ds.length, viaSW: ds.filter(r => r.fromSW).length, cached });
      // type into Desmos: keys don't leak into the quiz
      await page.evaluate(() => calculator.setExpression({ id: "a", latex: "" }));
      await page.click("#calcContainer .dcg-exppanel, #calcContainer .dcg-expressionlist, #calcContainer").catch(() => {});
      await sleep(300);
      const focusIn = await page.evaluate(() => ({ tag: document.activeElement.tagName, cls: document.activeElement.className.toString().slice(0, 40), inPanel: !!document.activeElement.closest(".tool-panel") }));
      info("focus after clicking into Desmos: " + JSON.stringify(focusIn));
      await page.keyboard.type("abf");
      const leak = await page.evaluate(() => ({ sel: selectedIdx, flagged: qStates[currentIndex].flagged, exprs: calculator.getExpressions().map(e => e.latex) }));
      check(leak.sel === null && !leak.flagged, "typing a, b, f in the calculator doesn't select or mark", leak);
      // Esc inside Desmos input
      page._dialogAction = "dismiss"; log.lastDialog = null;
      await page.keyboard.press("Escape"); await sleep(300);
      const esc1 = await page.evaluate(() => ({ open: !document.getElementById("calcPanel").hidden, screen: ["landing", "quiz"].filter(i => !document.getElementById(i).hidden).join(), active: document.activeElement.id || document.activeElement.tagName }));
      info("Esc with focus inside the Desmos expression: " + JSON.stringify({ ...esc1, dialog: log.lastDialog }));
      check(!esc1.open && esc1.screen === "quiz" && !log.lastDialog, "Esc while typing in Desmos closes the calculator and stays in the set", { ...esc1, dialog: log.lastDialog });
      page._dialogAction = "accept";
      if (esc1.open) { await page.click("#calcClose"); }
      // Esc with focus on panel chrome
      await page.click("#calcBtn"); await sleep(300);
      await page.focus("#calcClose");
      await page.keyboard.press("Escape"); await sleep(200);
      check(await page.evaluate(() => document.getElementById("calcPanel").hidden && !document.getElementById("quiz").hidden && document.activeElement.id === "calcBtn"), "Esc on calculator chrome closes it, focus back on Calculator button");
      // OS dark mode switch mid-set (System theme)
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]); await sleep(300);
      check(await page.evaluate(() => calculator.settings && calculator.settings.invertedColors === true), "calculator follows dark mode live");
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
      // Mixed: panel closes when Next lands on a non-math question
      await page.click("#backBtn"); await L.waitScreen(page, "landing");
      await page.click(".section-card[data-section=mixed]"); await L.waitScreen(page, "quiz", 60000);
      const idx = await page.evaluate(() => { const i = currentQuestions.findIndex((q, k) => q._section === "math" && currentQuestions[k + 1] && currentQuestions[k + 1]._section !== "math"); return i; });
      if (idx >= 0) {
        await page.evaluate((i) => goToQuestion(i), idx);
        await page.click("#calcBtn"); await sleep(500);
        await L.answer(page, true); await L.next(page);
        const st = await page.evaluate(() => ({ sec: currentQuestions[currentIndex]._section, open: !document.getElementById("calcPanel").hidden, btn: !document.getElementById("calcBtn").hidden }));
        check(!st.open && !st.btn, "Mixed: moving to a non-math question hides the calculator and its button", st);
      } else info("no math→non-math pair in this Mixed set; skipped");
    }
    check(log.errors.length === 0, "no page errors (desktop Desmos)", log.errors);
    await browser.close();
  }
  // 2) Phone sheet
  {
    const { browser, page, log } = await fresh({ "sat-prep-settings": JSON.stringify({ theme: "dark", fontSize: "m" }) }, { width: 360, height: 640, isMobile: true, hasTouch: true });
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.tap("#calcBtn");
    const loaded = await page.waitForFunction(() => calculator, { timeout: 30000 }).then(() => true).catch(() => false);
    check(loaded, "Desmos loads on a phone");
    await sleep(800);
    const sheet = await page.evaluate(() => {
      const p = document.getElementById("calcPanel").getBoundingClientRect(); const c = document.getElementById("calcClose").getBoundingClientRect();
      const cont = document.getElementById("calcContainer").getBoundingClientRect();
      const keypad = document.querySelector(".dcg-keypad, .dcg-keys-container, [class*=keypad]");
      return { panel: [p.left, p.top, p.width, p.height].map(Math.round), vw: innerWidth, vh: innerHeight, close: [Math.round(c.top), Math.round(c.width), Math.round(c.height)], container: [Math.round(cont.width), Math.round(cont.height)], keypad: !!keypad, inverted: calculator.settings.invertedColors, bodyOverflow: getComputedStyle(document.body).overflow };
    });
    info("phone sheet: " + JSON.stringify(sheet));
    check(sheet.panel[0] === 0 && sheet.panel[2] === 360 && sheet.panel[3] >= 600 && sheet.close[0] >= 0 && sheet.container[1] > 300, "phone: calculator is a full-screen sheet with a visible close button", sheet);
    check(sheet.inverted === true, "phone: dark theme -> inverted calculator colours");
    await L.shot(page, "p2-desmos-phone-360-dark", false);
    await page.evaluate(() => calculator.setExpression({ id: "k", latex: "y=x^2" }));
    await page.tap("#calcClose"); await sleep(300);
    const back = await page.evaluate(() => ({ hidden: document.getElementById("calcPanel").hidden, scrollY, quiz: !document.getElementById("quiz").hidden }));
    check(back.hidden && back.quiz, "phone: close returns to the question", back);
    info("scroll position after closing sheet: " + back.scrollY + " (was 200)");
    await L.answer(page, true); await L.next(page);
    await page.tap("#calcBtn"); await sleep(500);
    check(await page.evaluate(() => calculator.getExpressions().some(e => e.latex === "y=x^2")), "phone: graph kept on the next question");
    check(log.errors.length === 0, "no page errors (phone Desmos)", log.errors);
    await browser.close();
  }
  // 3) Blocked, then retry; and timeout
  {
    const { browser, page, log } = await fresh();
    await page.setRequestInterception(true);
    let mode = "block"; const hung = [];
    page.on("request", r => {
      if (!r.url().includes("desmos.com")) return r.continue();
      if (mode === "block") return r.abort("internetdisconnected");
      if (mode === "hang") { hung.push(r); return; }
      return r.continue();
    });
    await page.click(".section-card[data-section=math]"); await L.waitScreen(page, "quiz");
    await page.click("#calcBtn");
    await page.waitForFunction(() => document.getElementById("calcStatus").classList.contains("error"), { timeout: 10000 }).catch(() => {});
    const t = await page.evaluate(() => document.getElementById("calcStatus").textContent);
    check(/couldn't load/.test(t) && await page.$("#calcRetry"), "blocked: message + Try again", t);
    mode = "allow";
    await page.click("#calcRetry");
    const ok = await page.waitForFunction(() => calculator, { timeout: 30000 }).then(() => true).catch(() => false);
    check(ok, "Try again after unblocking loads the calculator");
    await browser.close();
    const b2 = await fresh();
    await b2.page.setRequestInterception(true);
    b2.page.on("request", r => { if (r.url().includes("desmos.com")) return; r.continue(); });
    await b2.page.click(".section-card[data-section=math]"); await L.waitScreen(b2.page, "quiz");
    const t0 = Date.now();
    await b2.page.click("#calcBtn");
    await b2.page.waitForFunction(() => document.getElementById("calcStatus").classList.contains("error"), { timeout: 30000 }).catch(() => {});
    const el = (Date.now() - t0) / 1000;
    check(el >= 19 && el <= 24 && await b2.page.$("#calcRetry"), `hanging Desmos request times out with message after ~20 s (${el.toFixed(1)} s)`);
    // keep answering while it loads/fails
    await b2.page.click("#calcClose");
    await L.answer(b2.page, true);
    check(await b2.page.evaluate(() => answerHistory.length) === 1, "quiz usable after calculator timeout");
    check(log.errors.length === 0 && b2.log.errors.length === 0, "no page errors (blocked/timeout)", log.errors.concat(b2.log.errors));
    await b2.browser.close();
  }
};

(async () => {
  const which = process.argv.slice(2);
  for (const n of which.length ? which : Object.keys(scen)) {
    console.log("\n=== " + n + " ===");
    try { await scen[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
  }
  process.exit(L.summary() ? 1 : 0);
})();
