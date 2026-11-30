#!/usr/bin/env node
/*
 * SATPrep browser tests (real Chrome via puppeteer-core).
 * Serve the repo first:  python3 -m http.server 5500 --bind 127.0.0.1   (from repo root)
 *   node tests/browser-test.js [scenario ...]
 * Scenarios: fresh onboarding flows keyboard bank corrupt migration settings mobile slow timer
 */
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const scenarios = {};

// ── Fresh profile: landing weight, no data requests, onboarding ──
scenarios.fresh = async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  const cdp = await page.createCDPSession();
  await cdp.send("Network.enable");
  let bytes = 0; const sizes = {};
  cdp.on("Network.loadingFinished", e => { bytes += e.encodedDataLength; });
  cdp.on("Network.responseReceived", e => { sizes[e.requestId] = e.response.url; });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await sleep(2500); // migration timer fires at 1.5 s
  check((await L.screen(page)).join() === "onboarding", "fresh profile shows onboarding", await L.screen(page));
  const dataReqs = log.requests.filter(u => u.includes("/data/"));
  check(dataReqs.length === 0, "no data/ requests on landing", dataReqs);
  info("landing transfer bytes (uncompressed local server): " + bytes + " across " + log.requests.length + " requests");
  info("requests: " + [...new Set(log.requests.map(u => u.replace(L.SITE, "/")))].join(" "));
  check(log.errors.length === 0, "no page errors", log.errors);
  check(log.console.length === 0, "no console errors/warnings", log.console);
  check(log.failed.length === 0, "no failed requests", log.failed);
  const study = await page.evaluate(() => localStorage.getItem("sat-prep-study-time"));
  info("sat-prep-study-time after first visit (before any study): " + study);
  info("schema after first visit: " + await page.evaluate(() => localStorage.getItem("sat-prep-schema")));
  await L.shot(page, "desktop-onboarding");

  // Onboarding validation
  const tryGoal = async (date, target) => {
    await page.$eval("#onboardDate", (el, v) => { el.value = v; }, date);
    await page.$eval("#onboardTarget", el => { el.value = ""; });
    if (target !== "") await page.type("#onboardTarget", String(target));
    await page.click("#onboardForm button[type=submit]");
    await sleep(150);
    return page.evaluate(() => ({ err: document.getElementById("onboardError").hidden ? null : document.getElementById("onboardError").textContent, screen: ["onboarding", "landing"].filter(i => !document.getElementById(i).hidden)[0] }));
  };
  // The default scale is PSAT/NMSQT & PSAT 10, 320-1520 (PSAT 8/9's 240-1440 left the site, owner 2026-11-29).
  for (const t of [319, 325, 1521, 1530, 100, -10, 0, "12.5", "1240.5"]) {
    const r = await tryGoal("", t);
    check(r.screen === "onboarding" && r.err, `onboarding rejects target ${t}`, r);
  }
  // Leaving the page now (without saving or skipping) and coming back:
  await page.reload({ waitUntil: "networkidle0" });
  const afterReload = (await L.screen(page)).join();
  check(afterReload === "onboarding", "onboarding still shown after reload when user neither saved nor skipped", afterReload);
  if (afterReload !== "onboarding") {
    info("localStorage keys after reload: " + await page.evaluate(() => Object.keys(localStorage).join(",")));
  }
  await browser.close();

  // Valid save path in a fresh profile
  const b2 = (await L.launch()).browser;
  const p2 = await b2.newPage();
  const log2 = L.instrument(p2);
  await p2.goto(BASE, { waitUntil: "networkidle0" });
  const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const in30 = new Date(); in30.setDate(in30.getDate() + 30);
  await p2.$eval("#onboardDate", (el, v) => { el.value = v; }, ymd(in30));
  await p2.type("#onboardTarget", "1240");
  await p2.click("#onboardForm button[type=submit]");
  await L.waitScreen(p2, "landing");
  const cd = await p2.$eval("#goalCountdown", el => el.textContent);
  check(/30\s*days to your test/.test(cd), "countdown 30 days", cd);
  check((await p2.$eval("#goalTarget", el => el.textContent)).includes("1240"), "target 1240 shown");
  await L.shot(p2, "desktop-landing-fresh-goal");
  // today / tomorrow / past via settings
  for (const [offset, expect] of [[0, /Test day/], [1, /1\s*day to your test/], [-1, /passed/], [365, /365\s*days/]]) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    await p2.click("#goalEditBtn");
    await p2.$eval("#settingsDate", (el, v) => { el.value = v; }, ymd(d));
    await p2.click("#settingsForm button[type=submit]");
    await sleep(100);
    await p2.click("#settingsClose");
    const t = await p2.$eval("#goalCountdown", el => el.textContent);
    check(expect.test(t), `countdown offset ${offset}`, t);
  }
  // clearing the goal in settings
  await p2.click("#goalEditBtn");
  await p2.$eval("#settingsDate", el => { el.value = ""; });
  await p2.$eval("#settingsTarget", el => { el.value = ""; });
  await p2.click("#settingsForm button[type=submit]");
  await p2.click("#settingsClose");
  info("after clearing goal: " + await p2.$eval("#goalCountdown", el => el.textContent) + " / button " + await p2.$eval("#goalEditBtn", el => el.textContent));
  check(log2.errors.length === 0 && log2.console.length === 0, "no errors in onboarding/goal flow", log2.errors.concat(log2.console));
  await b2.close();

  // Skip path
  const b3 = (await L.launch()).browser;
  const p3 = await b3.newPage();
  await p3.goto(BASE, { waitUntil: "networkidle0" });
  await p3.click("#onboardSkip");
  await L.waitScreen(p3, "landing");
  await p3.reload({ waitUntil: "networkidle0" });
  check((await L.screen(p3)).join() === "landing", "skip persists across reload");
  check((await p3.$eval("#goalCountdown", el => el.textContent)).includes("Add your test date"), "goal card invites setting goal after skip");
  await b3.close();
};

// ── Quiz flows: each section, results, again, menu, double clicks ──
async function playSet(page, pattern, label) {
  // pattern: array of booleans (right/wrong) for 10 questions
  let correct = 0;
  for (let i = 0; i < pattern.length; i++) {
    await L.waitScreen(page, "quiz");
    const qn = await page.$eval("#qNum", el => el.textContent);
    if (qn !== String(i + 1)) check(false, `${label} question number ${i + 1}`, qn);
    await L.answer(page, pattern[i]);
    const fb = await page.evaluate(() => ({
      hidden: document.getElementById("feedback").hidden,
      title: document.getElementById("feedbackTitle").textContent,
      expl: document.querySelector(".feedback-explanation") && document.querySelector(".feedback-explanation").textContent,
      correctMarked: document.querySelectorAll("#options .option.correct").length,
      wrongMarked: document.querySelectorAll("#options .option.wrong").length,
      // Phase 2B typed answers: the answer box is marked, the accepted answer is in the feedback.
      spr: !!document.querySelector("#options .spr"),
      sprRight: !!document.querySelector("#options .spr.correct"),
      sprWrong: !!document.querySelector("#options .spr.wrong"),
      sprKey: !!document.querySelector(".feedback-answer"),
    }));
    const ok = !fb.hidden && fb.expl && fb.expl.trim().length > 0 && (fb.spr
      ? fb.sprKey && (pattern[i] ? fb.title.startsWith("Correct") && fb.sprRight : fb.title.startsWith("Not quite") && fb.sprWrong)
      : fb.correctMarked === 1 &&
        (pattern[i] ? fb.title.startsWith("Correct") && fb.wrongMarked === 0 : fb.title.startsWith("Not quite") && fb.wrongMarked === 1));
    if (!ok) check(false, `${label} feedback q${i + 1}`, fb);
    if (pattern[i]) correct++;
    await L.next(page);
  }
  await L.waitScreen(page, "results");
  const res = await page.evaluate(() => ({ c: document.getElementById("scoreCorrect").textContent, t: document.getElementById("scoreTotal").textContent, pct: document.getElementById("scorePct").textContent, reviewItems: document.querySelectorAll("#reviewList > li").length }));
  check(res.c === String(correct) && res.t === "10" && res.pct === correct * 10 + "%" && res.reviewItems === 10, `${label} results ${correct}/10`, res);
  return res;
}

scenarios.flows = async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  const pattern = [true, false, true, false, true, false, true, false, true, true]; // 6/10
  // Phase 2B: one Reading and Writing card (reading + writing data) and Math.
  for (const section of ["rw", "math"]) {
    const before = log.requests.length;
    await page.click(`.section-card[data-section=${section}]`);
    await L.waitScreen(page, "quiz");
    const fetched = log.requests.slice(before).filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, "")).sort();
    const files = section === "rw" ? ["data/v4/reading.json", "data/v4/writing.json"] : ["data/v4/math.json"];
    check(JSON.stringify(fetched) === JSON.stringify(files), `${section}: only its JSON fetched`, fetched);
    const secs = await page.evaluate(() => [...new Set(currentQuestions.map(q => q._section))]);
    check(secs.every(s => (section === "rw" ? ["reading", "writing"] : [section]).includes(s)), `${section}: set is all ${section}`, secs);
    const ids = await page.evaluate(() => currentQuestions.map(q => q._id));
    check(new Set(ids).size === 10, `${section}: 10 distinct questions`);
    if (section === "rw") await L.shot(page, "desktop-quiz-reading");
    await playSet(page, pattern, section);
    if (section === "math") {
      await page.click(".review-details summary");
      await page.click("#reviewList li .review-inline-details summary");
      await L.shot(page, "desktop-results-review-math");
    }
    // Score sanity: PSAT block
    const ps = await page.evaluate(() => ({ total: document.getElementById("psatTotal").textContent, ebrw: document.getElementById("psatEbrw").textContent, math: document.getElementById("psatMath").textContent }));
    info(`${section} PSAT block after set: ${JSON.stringify(ps)}`);
    await page.click("#menuBtn");
    await L.waitScreen(page, "landing");
  }
  // Mixed: nothing new should be fetched now; in a fresh profile all three would be
  const before = log.requests.length;
  await page.click(".section-card[data-section=mixed]");
  await L.waitScreen(page, "quiz");
  check(log.requests.slice(before).filter(u => u.includes("/data/")).length === 0, "mixed reuses loaded sections (no refetch)");
  info("mixed set sections: " + JSON.stringify(await page.evaluate(() => currentQuestions.map(q => q._section[0]).join(""))));
  check((await page.$eval("#sectionLabel", el => el.textContent)) === "Mixed", "mixed label");
  await playSet(page, pattern, "mixed");
  // New random set
  const prevIds = await page.evaluate(() => currentQuestions.map(q => q._id));
  await page.click("#againBtn");
  await L.waitScreen(page, "quiz");
  const newIds = await page.evaluate(() => currentQuestions.map(q => q._id));
  check(newIds.every(id => !prevIds.includes(id)), "New random set gives different questions");
  check((await page.$eval("#qNum", el => el.textContent)) === "1", "New random set starts at question 1");
  // ← Menu mid-set (no confirmation exists for the button)
  await L.answer(page, true);
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.click("#backBtn");
  await sleep(200);
  check(log.lastDialog && (await L.screen(page)).join() === "quiz", "← Menu mid-set asks to confirm; Cancel stays in quiz", { dialog: log.lastDialog, screen: await L.screen(page) });
  page._dialogAction = "accept"; log.lastDialog = null;
  await page.click("#backBtn");
  await L.waitScreen(page, "landing", 5000).catch(() => {});
  check(log.lastDialog && (await L.screen(page)).join() === "landing", "← Menu mid-set + OK returns to menu");
  // ← Menu before any answer: no confirm
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  log.lastDialog = null;
  await page.click("#backBtn");
  await sleep(200);
  check(!log.lastDialog && (await L.screen(page)).join() === "landing", "← Menu with nothing answered leaves without confirm");
  // Landing state: mistake bank, chart, study timer
  const land = await page.evaluate(() => ({
    bankTopics: [...document.querySelectorAll(".mb-topic")].map(b => b.querySelector(".mb-topic-name").textContent + ":" + b.querySelector(".mb-topic-count").textContent),
    chartDots: document.querySelectorAll("#progressSvg circle").length,
    chartEmptyHidden: document.getElementById("chartEmpty").hidden,
    study: document.getElementById("studyTimerValue").textContent,
    mistakes: JSON.parse(localStorage.getItem("sat-prep-mistakes")),
    history: JSON.parse(localStorage.getItem("sat-prep-scores")),
    seen: Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem("sat-prep-seen"))).map(([k, v]) => [k, v.length])),
  }));
  const missedCount = Object.values(land.mistakes).reduce((n, a) => n + a.length, 0);
  check(missedCount === 12, "mistake bank has 12 entries (4 wrong × 3 sets)", missedCount);
  check(land.chartDots === 2 && land.chartEmptyHidden, "progress chart shows 2 dots (Reading and Writing, Math today)", land.chartDots);
  info("history: " + JSON.stringify(land.history));
  info("seen sizes: " + JSON.stringify(land.seen) + "  study: " + land.study);
  info("bank topics: " + land.bankTopics.join(" | "));
  await L.shot(page, "desktop-landing-with-progress");
  // Reload keeps progress
  await page.reload({ waitUntil: "networkidle0" });
  const after = await page.evaluate(() => ({ topics: document.querySelectorAll(".mb-topic").length, dots: document.querySelectorAll("#progressSvg circle").length, study: document.getElementById("studyTimerValue").textContent, screen: ["onboarding", "landing"].filter(i => !document.getElementById(i).hidden)[0] }));
  check(after.screen === "landing" && after.topics === land.bankTopics.length && after.dots === 2, "reload keeps progress", after);
  info("study time after reload: " + after.study);

  // Double-click Submit
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.choiceFirst(page);
  const { correct } = await page.evaluate(() => ({ correct: currentQuestions[currentIndex].correct }));
  await (await page.$$("#options .option"))[correct].click();
  const sub = await page.$("#submitBtn");
  // A tall question (figure, long passage) can put Submit below the fold; a user scrolls to it
  // (or uses the floating bar, tested in bar-test.js). Clicking at off-screen coordinates hits nothing.
  await page.$eval("#submitBtn", el => el.scrollIntoView({ block: "center" }));
  await sleep(150);
  const box = await sub.boundingBox();
  const nb0 = await page.evaluate(() => answerHistory.length);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { clickCount: 1 });
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { clickCount: 2 });
  await sleep(200);
  const dbl = await page.evaluate(() => ({ answered: answerHistory.length, qNum: document.getElementById("qNum").textContent, feedbackVisible: !document.getElementById("feedback").hidden }));
  check(dbl.answered === nb0 + 1 && dbl.qNum === "1" && dbl.feedbackVisible, "double-click Submit records one answer and stays on feedback", dbl);
  // Finish set but double-click "See results"
  const st = await page.evaluate(() => currentIndex);
  if (dbl.qNum === "1") await L.next(page);
  for (let i = await page.evaluate(() => currentIndex); i < 9; i++) { await L.answer(page, true); await L.next(page); }
  await L.answer(page, true);
  const nbtn = await (await page.$("#nextBtn")).boundingBox();
  await page.mouse.click(nbtn.x + nbtn.width / 2, nbtn.y + nbtn.height / 2, { clickCount: 1 });
  await page.mouse.click(nbtn.x + nbtn.width / 2, nbtn.y + nbtn.height / 2, { clickCount: 2 });
  await sleep(400);
  info("after double-click 'See results': screen=" + (await L.screen(page)).join() + " qNum=" + await page.$eval("#qNum", el => el.textContent));

  // Double-click a section card
  await page.click("#menuBtn").catch(() => {});
  await L.waitScreen(page, "landing");
  const seenBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-seen")).math.length);
  const card = await (await page.$(".section-card[data-section=math]")).boundingBox();
  await page.mouse.click(card.x + 20, card.y + 20, { clickCount: 1 });
  await page.mouse.click(card.x + 20, card.y + 20, { clickCount: 2 });
  await sleep(300);
  const seenAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-seen")).math.length);
  info(`double-click Math card: seen grew by ${seenAfter - seenBefore} (10 expected for one set)`);

  // Esc after answering the last question but before "See results"
  await page.keyboard.press("Escape");
  await L.waitScreen(page, "landing");
  await page.click(".section-card[data-section=rw]");
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < 9; i++) { await L.answer(page, true); await L.next(page); }
  await L.answer(page, false);
  const histBefore = await page.evaluate(() => localStorage.getItem("sat-prep-scores"));
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.keyboard.press("Escape");
  await sleep(200);
  check(log.lastDialog && (await L.screen(page)).join() === "quiz", "Esc after Q10 (before See results) asks to confirm; Cancel stays", { dialog: log.lastDialog });
  info("Esc-after-Q10 dialog text: " + log.lastDialog);
  page._dialogAction = "accept";
  await page.keyboard.press("Enter"); // focus is on "See results"
  await L.waitScreen(page, "results", 5000).catch(() => {});
  const histAfter = await page.evaluate(() => localStorage.getItem("sat-prep-scores"));
  check((await L.screen(page)).join() === "results" && histBefore !== histAfter, "after cancelling, Enter shows results and the set is recorded");

  check(log.errors.length === 0, "no page errors in flows", log.errors);
  check(log.console.length === 0, "no console errors in flows", log.console);
  check(log.failed.length === 0, "no failed requests in flows", log.failed);
  await browser.close();
};

// ── Keyboard shortcuts ──
scenarios.keyboard = async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.choiceFirst(page);
  const sel = () => page.evaluate(() => selectedIdx);
  await page.keyboard.press("b"); check(await sel() === 1, "b selects option B");
  await page.keyboard.press("D"); check(await sel() === 3, "Shift+D (capital) selects option D");
  await page.keyboard.press("3"); check(await sel() === 2, "3 selects option C");
  await page.keyboard.press("1"); check(await sel() === 0, "1 selects option A");
  await page.keyboard.down("Control"); await page.keyboard.press("c"); await page.keyboard.up("Control");
  check(await sel() === 0, "Ctrl+C does not select");
  await page.keyboard.down("Meta"); await page.keyboard.press("b"); await page.keyboard.up("Meta");
  check(await sel() === 0, "Cmd+B does not select");
  await page.keyboard.down("Alt"); await page.keyboard.press("2"); await page.keyboard.up("Alt");
  check(await sel() === 0, "Alt+2 does not select");
  await page.keyboard.press("e"); check(await sel() === 0, "E ignored");
  await page.keyboard.press("Enter");
  check(await page.evaluate(() => answerHistory.length === 1 && !document.getElementById("feedback").hidden), "Enter submits");
  await page.keyboard.press("b");
  check(await page.evaluate(() => answerHistory[0].picked) === 0, "keys after submit do not change answer");
  await page.keyboard.press("Enter");
  check(await page.$eval("#qNum", el => el.textContent) === "2", "Enter advances to next question");
  await L.choiceFirst(page);
  await page.keyboard.press("Enter");
  check(await page.evaluate(() => answerHistory.length) === 1, "Enter with nothing selected does nothing");
  // holding Enter (auto-repeat) should not skip through
  await page.keyboard.press("a");
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.down("Enter"); await page.keyboard.up("Enter");
  const rep = await page.evaluate(() => ({ n: answerHistory.length, q: document.getElementById("qNum").textContent }));
  check(rep.n === 2 && rep.q === "2", "held Enter (repeat) submits once and doesn't advance", rep);
  await page.keyboard.press("Enter");
  // Tab to option then Enter
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement.className + " " + document.activeElement.id);
  info("after Tab from question card, focus is on: " + focused);
  // Esc mid-set: dismiss → stays; accept → landing
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.keyboard.press("Escape");
  await sleep(150);
  check(log.lastDialog && (await L.screen(page)).join() === "quiz", "Esc mid-set asks to confirm; Cancel stays", { dialog: log.lastDialog, screen: await L.screen(page) });
  page._dialogAction = "accept";
  await page.keyboard.press("Escape");
  await sleep(150);
  check((await L.screen(page)).join() === "landing", "Esc mid-set + OK returns to menu");
  // Esc at question 1 with nothing answered: no confirm expected
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  log.lastDialog = null;
  await page.keyboard.press("Escape");
  await sleep(150);
  check(!log.lastDialog && (await L.screen(page)).join() === "landing", "Esc before any answer leaves without confirm");
  // keys on landing do nothing; typing in settings inputs not hijacked
  await page.keyboard.press("a");
  check((await L.screen(page)).join() === "landing", "A on landing does nothing");
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await L.choiceFirst(page);
  await page.evaluate(() => openSettings()); // settings is only reachable from landing in the UI; force to test guard
  await page.keyboard.press("b");
  check(await page.evaluate(() => selectedIdx) === null, "keys ignored while settings dialog open");
  await page.keyboard.press("Escape");
  await sleep(150);
  info("Esc with dialog open over quiz: dialog open=" + await page.evaluate(() => settingsDialog.open) + " screen=" + (await L.screen(page)).join());
  // Enter on focused "← Menu" keeps native behaviour
  await page.focus("#backBtn");
  await page.keyboard.press("Enter");
  await sleep(150);
  check((await L.screen(page)).join() === "landing", "Enter on focused ← Menu activates it");
  // Esc on results
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  for (let i = 0; i < 10; i++) {
    const before = await page.evaluate(() => ({ n: answerHistory.length, ae: (document.activeElement.id || "") + "." + document.activeElement.className + "<" + document.activeElement.tagName }));
    await L.answer(page, true, "keys");
    const mid = await page.evaluate(() => ({ n: answerHistory.length, sel: selectedIdx, q: document.getElementById("qNum").textContent }));
    if (mid.n !== before.n + 1) { check(false, "keyboard-only set: Enter did not submit at question " + (i + 1), { before, mid }); break; }
    await page.keyboard.press("Enter");
  }
  check(!(await L.screen(page)).includes("quiz") || await page.evaluate(() => answerHistory.length) === 10, "full set via keyboard only reaches results");
  await L.waitScreen(page, "results", 3000).catch(() => {});
  check(await page.$eval("#scoreCorrect", el => el.textContent) === "10", "keyboard set scored 10/10");
  await page.keyboard.press("Escape");
  await sleep(150);
  check((await L.screen(page)).join() === "landing", "Esc on results goes to menu");
  // Bug 2 regression: start a set with Tab+Enter / click when data is already loaded, then A + Enter must submit
  const kbStart = async (label, startFn) => {
    await startFn();
    await L.waitScreen(page, "quiz");
    const ids = await page.evaluate(() => currentQuestions.map(q => q._id).join());
    const ae = await page.evaluate(() => (document.activeElement.id || "") + "." + document.activeElement.className);
    // Typed-answer questions focus the answer box instead; L.answer types into it.
    await L.answer(page, true, "keys");
    await sleep(150);
    const st = await page.evaluate((ids) => ({ answered: answerHistory.length, same: currentQuestions.map(q => q._id).join() === ids, feedback: !document.getElementById("feedback").hidden }), ids);
    check(st.answered === 1 && st.same && st.feedback, `${label}: focus on question card (${ae}); A+Enter submits same set`, st);
    await page.keyboard.press("Enter"); // next
    check(await page.$eval("#qNum", e => e.textContent) === "2", `${label}: Enter advances`);
  };
  const tabTo = async (sel) => { for (let i = 0; i < 40; i++) { await page.keyboard.press("Tab"); if (await page.evaluate((s) => document.activeElement && document.activeElement.matches(s), sel)) return true; } return false; };
  await kbStart("Tab+Enter on Math card (data loaded)", async () => { await page.evaluate(() => document.body.focus()); await tabTo(".section-card[data-section=math]"); await page.keyboard.press("Enter"); });
  await page.keyboard.press("Escape"); await L.waitScreen(page, "landing");
  await kbStart("mouse click on Math card (data loaded)", async () => { await page.click(".section-card[data-section=math]"); });
  await page.keyboard.press("Escape"); await L.waitScreen(page, "landing");
  await kbStart("Space on Reading and Writing card", async () => { await page.evaluate(() => document.body.focus()); await tabTo(".section-card[data-section=rw]"); await page.keyboard.press("Space"); });
  // finish this set, then "New random set" via keyboard
  for (let i = 1; i < 10; i++) { await L.answer(page, false, "keys"); await page.keyboard.press("Enter"); }
  await L.waitScreen(page, "results");
  await kbStart("Enter on 'New random set'", async () => { await page.focus("#againBtn"); await page.keyboard.press("Enter"); });
  await page.keyboard.press("Escape"); await L.waitScreen(page, "landing");
  if (await page.$(".mb-topic")) {
    await kbStart("Enter on a weak-spot topic", async () => { await page.focus(".mb-topic"); await page.keyboard.press("Enter"); });
    await page.keyboard.press("Escape"); await L.waitScreen(page, "landing");
  }
  check(log.errors.length === 0 && log.console.length === 0, "no errors in keyboard scenario", log.errors.concat(log.console));
  await browser.close();
};

// ── Weak-spot bank: fills, reviews, clears after two correct reviews ──
scenarios.bank = async () => {
  const { browser } = await L.launch();
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#onboardSkip");
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  // all wrong
  const missed = await page.evaluate(() => currentQuestions.map(q => ({ id: q._id, topic: q._topic })));
  for (let i = 0; i < 10; i++) { await L.answer(page, false); await L.next(page); }
  await L.waitScreen(page, "results");
  check(await page.$eval("#scoreCorrect", el => el.textContent) === "0", "0/10 scored");
  await page.click("#menuBtn");
  const m = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
  const stored = Object.values(m).flat().map(x => x.id).sort();
  check(JSON.stringify(stored) === JSON.stringify(missed.map(x => x.id).sort()), "all 10 missed IDs stored", { stored, missed });
  // pick the topic with the most entries
  const topic = Object.entries(m).sort((a, b) => b[1].length - a[1].length)[0][0];
  const topicIds = m[topic].map(x => x.id);
  info(`review topic ${topic} with ${topicIds.length} missed`);
  for (let round = 1; round <= 2; round++) {
    await page.click(`.mb-topic[data-bank-topic="${topic}"]`);
    await L.waitScreen(page, "quiz");
    const set = await page.evaluate(() => currentQuestions.map(q => ({ id: q._id, bank: q._fromBank, topic: q._topic })));
    check(topicIds.every(id => set.some(q => q.id === id && q.bank)), `round ${round}: all missed questions included`, set);
    check(set.every(q => q.topic === topic), `round ${round}: all same topic`);
    check(set.length === 10, `round ${round}: set of 10`, set.length);
    info("label: " + await page.$eval("#sectionLabel", el => el.textContent));
    if (round === 1) await L.shot(page, "desktop-bank-review");
    for (let i = 0; i < set.length; i++) { await L.answer(page, true); await L.next(page); }
    await L.waitScreen(page, "results");
    const left = await page.evaluate((t) => (JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t] || []).map(x => x.timesFixed), topic);
    info(`after round ${round}: remaining in ${topic}: ${JSON.stringify(left)}`);
    if (round === 1) {
      // Phase 3: spaced review. Right answers before the due date (tomorrow) don't move a weak spot.
      check(left.length === topicIds.length && left.every(x => x === 0), "after 1 correct review before it's due: still in bank, unchanged (spaced review)");
      // Make them due at their last (30-day) step: one more correct review clears them.
      await page.evaluate((t) => {
        const m = JSON.parse(localStorage.getItem("sat-prep-mistakes"));
        m[t] = m[t].map(x => ({ ...x, timesFixed: 4, due: localDateString() }));
        localStorage.setItem("sat-prep-mistakes", JSON.stringify(m));
      }, topic);
      // New random set button from bank results should start another bank review
      await page.click("#againBtn");
      await L.waitScreen(page, "quiz");
      check((await page.$eval("#sectionLabel", el => el.textContent)).startsWith("Weak spot"), "'New random set' from bank results starts another weak-spot review");
      // play it to count as round 2
      const set2 = await page.evaluate(() => currentQuestions.length);
      for (let i = 0; i < set2; i++) { await L.answer(page, true); await L.next(page); }
      await L.waitScreen(page, "results");
      const left2 = await page.evaluate((t) => JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t], topic);
      check(left2 === undefined, "correct answer to the due 30-day review clears the topic from the bank", left2);
      await page.click("#menuBtn");
      const btn = await page.$(`.mb-topic[data-bank-topic="${topic}"]`);
      check(!btn, "topic button gone from landing");
      break;
    }
  }
  // Wrong after one fix resets
  const others = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-mistakes")));
  const t2 = Object.keys(others)[0];
  if (t2) {
    await page.click(`.mb-topic[data-bank-topic="${t2}"]`);
    await L.waitScreen(page, "quiz");
    const n = await page.evaluate(() => currentQuestions.length);
    for (let i = 0; i < n; i++) {
      const fromBank = await page.evaluate(() => currentQuestions[currentIndex]._fromBank);
      await L.answer(page, !fromBank); await L.next(page);
    }
    const st = await page.evaluate((t) => JSON.parse(localStorage.getItem("sat-prep-mistakes"))[t], t2);
    check(st.every(x => x.timesFixed === 0 && x.timesMissed === 2), "wrong on review resets fix count and bumps timesMissed", st);
  }
  check(log.errors.length === 0 && log.console.length === 0, "no errors in bank scenario", log.errors.concat(log.console));
  await browser.close();
};

// ── Corrupted / odd localStorage values ──
scenarios.corrupt = async () => {
  const cases = {
    "garbage JSON everywhere": { "sat-prep-history": "{bad", "sat-prep-mistakes": "{bad", "sat-prep-study-time": "{bad", "sat-prep-seen": "{bad", "sat-prep-settings": "{bad", "sat-prep-profile": "{bad", "sat-prep-schema": "abc" },
    "null literals": { "sat-prep-history": "null", "sat-prep-mistakes": "null", "sat-prep-study-time": "null", "sat-prep-seen": "null", "sat-prep-settings": "null", "sat-prep-profile": "null" },
    "arrays/numbers": { "sat-prep-history": "[1,2]", "sat-prep-mistakes": "42", "sat-prep-study-time": "\"x\"", "sat-prep-seen": "[]", "sat-prep-settings": "[]", "sat-prep-profile": "7" },
    "wrong inner shapes": { "sat-prep-history": JSON.stringify({ "2026-10-01": null, "2026-10-02": { reading: "x", math: [700] } }), "sat-prep-mistakes": JSON.stringify({ grammar: "x", geometry: [null, 5, { id: 3 }] }), "sat-prep-study-time": JSON.stringify({ [new Date().toISOString().slice(0, 10)]: "abc" }), "sat-prep-seen": JSON.stringify({ math: "x", reading: [1, null] }), "sat-prep-settings": JSON.stringify({ theme: "neon", fontSize: "xxl" }), "sat-prep-profile": JSON.stringify({ testDate: "2026-02-31", targetScore: 1234 }) },
    "bank entries with null after migration": { "sat-prep-schema": "2", "sat-prep-mistakes": JSON.stringify({ geometry: [null, { id: "mdeadbeef00" }] }) },
  };
  for (const [name, values] of Object.entries(cases)) {
    const { browser } = await L.launch();
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE + "favicon-probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
    await page.evaluate((v) => { localStorage.clear(); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, values);
    log.failed.length = 0;
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await sleep(2000);
    const s = (await L.screen(page)).join();
    check(s === "landing" || s === "onboarding", `[${name}] page loads (${s})`);
    check(log.errors.length === 0, `[${name}] no page errors`, log.errors);
    if (log.console.length) info(`[${name}] console: ${log.console.join(" | ")}`);
    if (s === "landing") {
      const studyTxt = await page.$eval("#studyTimerValue", el => el.textContent);
      check(!/NaN|undefined/.test(studyTxt), `[${name}] study display is a number`, studyTxt);
      info(`[${name}] study=${studyTxt} bankButtons=${await page.$$eval(".mb-topic", b => b.length)}`);
      // try a section and a bank review
      await page.click(".section-card[data-section=math]");
      await L.waitScreen(page, "quiz").catch(() => {});
      await L.answer(page, false); await L.next(page);
      await page.click("#backBtn");
      await L.waitScreen(page, "landing");
      const btns = await page.$$(".mb-topic");
      if (btns.length) {
        await btns[btns.length - 1].click();
        await sleep(1500);
        info(`[${name}] bank review → screen ${(await L.screen(page)).join()} ${await page.evaluate(() => document.getElementById("loadingError").hidden ? "" : "error: " + document.getElementById("loadingError").textContent)}`);
        await L.shot(page, "corrupt-" + name.replace(/\W+/g, "-"));
      }
      check(log.errors.length === 0, `[${name}] no page errors after playing`, log.errors);
    }
    await browser.close();
  }
};

module.exports = { scenarios, playSet };

if (require.main === module) {
  (async () => {
    const wanted = process.argv.slice(2);
    const names = wanted.length ? wanted : Object.keys(scenarios);
    for (const n of names) {
      if (!scenarios[n]) { console.log("unknown scenario " + n); continue; }
      console.log("\n=== " + n + " ===");
      try { await scenarios[n](); } catch (e) { check(false, n + " crashed", String(e.stack || e)); }
    }
    process.exit(L.summary() ? 1 : 0);
  })();
}
