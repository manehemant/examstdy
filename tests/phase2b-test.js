#!/usr/bin/env node
/*
 * Phase 2B: typed answers (SPR) — the College Board equivalence rules, the
 * answer box, preview and keyboard; adaptive routing and the score mapping;
 * the full-length timed test (fake clock: time-out auto-submit, 5-minute
 * warning), resume after a reload, the score report and history; the merged
 * Reading and Writing section; the content fixes (math distractors, digital
 * writing, reading difficulty); the 2A bug fixes (Esc, tools row, chips,
 * single-section score, calculator sheet scroll); new screens at 360/1280 in
 * light and dark.
 *   node tests/phase2b-test.js [spr content merged adaptive fulltest fixes layout]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info, sleep, BASE } = L;

const ROOT = path.resolve(__dirname, "..");
const SPR = require(path.join(ROOT, "spr.js"));

// Date.now() + an offset the test can move forward (kept across reloads).
const FAKE_CLOCK = `(() => {
  const real = Date.now.bind(Date);
  window.__offset = Number(sessionStorage.getItem("__offset") || 0);
  Date.now = () => real() + window.__offset;
  window.__advance = (ms) => { window.__offset += ms; sessionStorage.setItem("__offset", String(window.__offset)); };
})();`;

async function fresh(seed = {}, opts = {}) {
  const { browser } = await L.launch(opts.viewport ? { viewport: opts.viewport } : {});
  const page = await browser.newPage();
  if (opts.viewport) await page.setViewport({ ...opts.viewport, isMobile: opts.viewport.width < 800, hasTouch: opts.viewport.width < 800 });
  const log = L.instrument(page);
  if (opts.clock) await page.evaluateOnNewDocument(FAKE_CLOCK);
  if (opts.blockDesmos) {
    await page.setRequestInterception(true);
    page.on("request", r => (r.url().includes("desmos.com") ? r.abort() : r.continue()));
  }
  await page.goto(BASE + "probe-404", { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate((v) => { localStorage.clear(); localStorage.setItem("sat-prep-profile", JSON.stringify({ onboarded: true })); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, x); }, seed);
  log.failed.length = 0; log.console.length = 0; log.requests.length = 0;
  await page.goto(BASE, { waitUntil: "networkidle0" });
  return { browser, page, log };
}
const pageErrors = (log) => log.errors;

const TIER_NAME = (t) => ({ harder: "Harder", easier: "Easier" }[t]);
const scenarios = {};

// ── SPR answer checking: an equivalence table of College Board rules ──
scenarios.spr = async () => {
  const table = [
    // [typed, accepted answers, expected, rule]
    ["7/4", ["7/4"], true, "fraction as given"],
    ["1.75", ["7/4"], true, "exact decimal of a fraction"],
    ["14/8", ["7/4"], true, "unreduced fraction"],
    ["1.750", ["7/4"], true, "trailing zero"],
    ["2/3", ["2/3"], true, "fraction"],
    [".6666", ["2/3"], true, "truncated, fills 5 characters"],
    [".6667", ["2/3"], true, "rounded, fills 5 characters"],
    ["0.666", ["2/3"], true, "leading zero, truncated, 5 characters"],
    ["0.667", ["2/3"], true, "leading zero, rounded, 5 characters"],
    [".66", ["2/3"], false, "too few digits"],
    [".67", ["2/3"], false, "too few digits (rounded)"],
    ["0.67", ["2/3"], false, "4 characters isn't the full box"],
    [".6668", ["2/3"], false, "neither rounded nor truncated"],
    ["-2/3", ["-2/3"], true, "negative fraction"],
    ["-.6666", ["-2/3"], true, "negative: 6 characters, truncated"],
    ["-.6667", ["-2/3"], true, "negative: 6 characters, rounded"],
    ["-0.666", ["-2/3"], true, "negative with leading zero"],
    ["-.667", ["-2/3"], false, "negative needs all 6 characters"],
    ["2.333", ["7/3"], true, "mixed value as decimal, 5 characters"],
    ["2.33", ["7/3"], false, "too short"],
    ["3 1/2", ["7/2"], false, "mixed number not accepted"],
    ["3.5", ["7/2"], true, "decimal for 7/2"],
    ["07", ["7"], true, "leading zero on an integer"],
    ["7.0", ["7"], true, "integer written as decimal"],
    ["$12", ["12"], true, "dollar sign ignored"],
    ["25%", ["25"], true, "percent sign ignored"],
    ["1,250", ["1250"], true, "comma ignored"],
    ["−4", ["-4"], true, "Unicode minus"],
    ["4", ["-4"], false, "sign matters"],
    ["0.125", ["1/8"], true, "terminating decimal"],
    [".13", ["1/8"], false, "rounded terminating decimal that fits exactly isn't accepted"],
    ["5", ["5", "-5"], true, "either of several values"],
    ["-5", ["5", "-5"], true, "either of several values (negative)"],
    ["1/0", ["0"], false, "division by zero"],
    ["", ["0"], false, "empty"],
    ["1.2.3", ["1.2"], false, "malformed"],
  ];
  let bad = 0;
  for (const [typed, acc, want, rule] of table) {
    const got = SPR.check(typed, acc);
    if (got !== want) { bad++; check(false, `SPR ${JSON.stringify(typed)} vs ${acc.join("|")}: ${rule}`, { got, want }); }
  }
  check(bad === 0, `SPR equivalence table: ${table.length} cases follow the College Board rules`);
  const pv = SPR.preview("3 1/2");
  check(!pv.valid && /7\/2/.test(pv.message), "preview explains mixed numbers (suggests 7/2)", pv);
  check(SPR.clean("12345678").text === "12345" && SPR.clean("-1234567").text === "-12345", "box holds 5 characters, 6 for a negative", [SPR.clean("12345678").text, SPR.clean("-1234567").text]);
  check(SPR.clean("$4%").text === "4" && SPR.clean("$4").dropped, "symbols are dropped and flagged", SPR.clean("$4%"));

  // In the browser: a typed-answer question
  const { browser, page, log } = await fresh();
  await page.click(".section-card[data-section=math]");
  await L.waitScreen(page, "quiz");
  await page.evaluate(() => {
    const i = currentQuestions.findIndex(q => q._spr);
    const j = i >= 0 ? i : 0;
    if (i < 0) { currentQuestions[0] = { ...sectionData.math.questions.find(q => q._spr && q.answers.length === 1 && q.answers[0].includes("/")) }; qStates[0] = newQState(currentQuestions[0]); }
    [currentQuestions[0], currentQuestions[j]] = [currentQuestions[j], currentQuestions[0]];
    [qStates[0], qStates[j]] = [qStates[j], qStates[0]];
    currentIndex = 0; renderQuestion(); focusQuestion();
  });
  let st = await page.evaluate(() => ({ input: !!document.getElementById("sprInput"), options: document.querySelectorAll("#options .option").length, strike: document.getElementById("strikeModeBtn").hidden, focus: document.activeElement.id, preview: document.getElementById("sprPreview").textContent, submit: document.getElementById("submitBtn").disabled }));
  check(st.input && st.options === 0 && st.strike && st.focus === "sprInput" && /nothing entered/.test(st.preview) && st.submit, "typed-answer question: answer box instead of choices, focused, cross-out hidden, Submit disabled", st);
  // Letter shortcuts are off; typing from the question card goes into the box
  await page.focus("#questionCard");
  await page.keyboard.press("a");
  await page.keyboard.press("7");
  await page.keyboard.press("/");
  await page.keyboard.press("4");
  st = await page.evaluate(() => ({ value: document.getElementById("sprInput").value, sel: selectedIdx, preview: document.getElementById("sprPreview").innerHTML }));
  check(st.value === "7/4" && st.sel === null, "letters do nothing; digits typed anywhere in the quiz go to the box", st);
  check(/class="frac"/.test(st.preview), "live preview shows the fraction stacked", st.preview);
  await page.click("#sprInput", { clickCount: 3 });
  await page.keyboard.type("3 1/2");
  st = await page.evaluate(() => ({ value: document.getElementById("sprInput").value, preview: document.getElementById("sprPreview").textContent, submit: document.getElementById("submitBtn").disabled }));
  check(/Mixed numbers aren't accepted/.test(st.preview) && st.submit, "mixed number: preview explains, Submit stays disabled", st);
  await page.click("#sprInput", { clickCount: 3 });
  await page.keyboard.type("$1,2a");
  st = await page.evaluate(() => ({ value: document.getElementById("sprInput").value, preview: document.getElementById("sprPreview").textContent }));
  check(st.value === "12" && /Only digits/.test(st.preview), "symbols and letters never enter the box", st);
  // Enter submits the right answer
  const ans = await page.evaluate(() => currentQuestions[0].answers[0]);
  await page.click("#sprInput", { clickCount: 3 });
  await page.keyboard.type(ans);
  await page.keyboard.press("Enter");
  st = await page.evaluate(() => ({ n: answerHistory.length, right: answerHistory[0] && answerHistory[0].isCorrect, fb: !document.getElementById("feedback").hidden, key: (document.querySelector(".feedback-answer") || {}).textContent, box: document.querySelector(".spr").className, disabled: document.getElementById("sprInput").disabled }));
  check(st.n === 1 && st.right && st.fb && /Correct answer/.test(st.key || "") && /correct/.test(st.box) && st.disabled, "Enter in the box submits; graded right; feedback shows the accepted answer", st);
  await page.keyboard.press("Enter"); // next
  // A wrong typed answer goes to the weak spots and the review list shows it
  await page.evaluate(() => {
    const i = currentQuestions.findIndex((q, k) => q._spr && !qStates[k].answer);
    if (i < 0) { const q = sectionData.math.questions.find(x => x._spr && !currentQuestions.some(c => c._id === x._id)); currentQuestions[currentIndex] = { ...q }; qStates[currentIndex] = newQState(q); }
    else { [currentQuestions[currentIndex], currentQuestions[i]] = [currentQuestions[i], currentQuestions[currentIndex]]; [qStates[currentIndex], qStates[i]] = [qStates[i], qStates[currentIndex]]; }
    renderQuestion();
  });
  const wrongId = await page.evaluate(() => currentQuestions[currentIndex]._id);
  await L.answer(page, false);
  await page.click("#navToggle");
  const navAnswered = await page.$$eval("#navGrid .nav-q.answered", b => b.length);
  check(navAnswered === 2, "navigator counts typed answers as answered", navAnswered);
  await page.click("#navToggle");
  for (let i = 0; i < 20; i++) {
    if ((await L.screen(page)).join() !== "quiz") break;
    if (!(await page.$eval("#nextBtn", e => e.hidden))) { await L.next(page); continue; }
    await L.answer(page, true);
  }
  await L.waitScreen(page, "results");
  const rev = await page.evaluate((id) => ({ text: document.getElementById("reviewList").textContent, bank: Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().map(x => x.id).includes(id) }), wrongId);
  check(rev.bank, "missed typed-answer question is in the weak-spot bank", rev.bank);
  check(/Your answer:/.test(rev.text) && /correct answer/.test(rev.text), "review list shows typed answers and the accepted answer");
  // SPR share: a 20-question math set has 5 typed answers
  await page.click("#menuBtn");
  await page.evaluate(() => savePractice("math", { topics: [], difficulty: "mixed", length: 20 }));
  const shares = [];
  for (let i = 0; i < 3; i++) {
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    shares.push(await page.evaluate(() => currentQuestions.filter(q => q._spr).length));
    await page.click("#backBtn");
    await L.waitScreen(page, "landing");
  }
  check(shares.every(n => n === 5), "math sets: 5 of 20 questions are typed answers (25%)", shares);
  // Weak-spot review of a topic with typed answers works
  check(pageErrors(log).length === 0, "no page errors in SPR scenario", pageErrors(log));
  await browser.close();
};

// ── Content: data-level checks of the Phase 2B fixes ──
scenarios.content = async () => {
  const load = (s) => {
    const r = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", s + ".json")));
    return r.questions.map(x => ({ id: x.id, t: x.t, d: x.d, p: x.p !== undefined ? r.passages[x.p] : null, q: r.strings[x.q], o: x.o ? x.o.map(i => r.strings[i]) : null, c: x.c, a: x.a, e: r.strings[x.e] }));
  };
  const math = load("math"), writing = load("writing"), reading = load("reading");
  const mc = math.filter(q => q.o);
  const star = mc.filter(q => q.o.some(o => o.includes("*"))).length;
  const mixed = mc.filter(q => q.o.some(o => /\+ [-−]|[-−] [-−]/.test(o))).length;
  const coef = mc.filter(q => q.o.some(o => /(^|[\s(=+−-])[01][a-z](?![a-z])/.test(o))).length;
  check(star === 0 && mixed === 0 && coef === 0, "no math option has '*' filler, '+ -' / '- -' or a 1x/0x coefficient", { star, mixed, coef });
  const canon = (o) => o.replace(/\s+/g, "").replace(/−/g, "-");
  const fmtDup = mc.filter(q => q.o.some((o, i) => i !== q.c && canon(o) === canon(q.o[q.c]))).length;
  check(fmtDup === 0, "no math option is the key written differently", fmtDup);
  // Typed answers: share, every answer typeable and graded right by spr.js
  const spr = math.filter(q => q.a);
  // 2026-10: removing exact duplicate copies (mostly multiple-choice) raised the
  // bank's typed share to about a third. Tests still use a quarter (irt.js sprPerModule).
  check(spr.length / math.length > 0.2 && spr.length / math.length < 0.36, `typed answers are a quarter to a third of math (${spr.length}/${math.length})`);
  const badSpr = spr.filter(q => !q.a.every(a => SPR.typedForms(a).every(f => SPR.check(f, q.a)) && SPR.typedForms(a).length > 0));
  check(badSpr.length === 0, "every typed-answer question accepts the typed forms of its answers", badSpr.slice(0, 3));
  const multi = spr.filter(q => q.a.length > 1);
  check(multi.every(q => /one possible/i.test(q.q)), "several accepted values only when the question asks for one possible value", multi.length);
  // Digital writing: texts with blanks; the keyed choice fills the blank
  const withBlank = writing.filter(q => q.p && q.p.includes("______"));
  check(withBlank.length > writing.length * 0.6, `most writing questions are a text with a blank (${withBlank.length}/${writing.length})`);
  check(withBlank.every(q => q.p.split("______").length === 2), "exactly one blank per text");
  const eoi = writing.filter(q => q.t === "transitions" || q.t === "synthesis");
  // Phase 3 appended 360 hard transitions questions to the 3000. 2026-10: the ones
  // with invented facts about real animals were retired, and concession and
  // fictional-animal transitions were added (build-replacements.js).
  check(eoi.length >= 3300 && eoi.every(q => q.p && q.o.length === 4), "Expression of Ideas questions (transitions, rhetorical synthesis): texts with four choices", eoi.length);
  // Passages are short, one question each (R&W style), 25–150 words for the new ones
  const words = (t) => (t.match(/\S+/g) || []).length;
  const eoiWords = eoi.map(q => words(q.p));
  check(Math.min(...eoiWords) >= 15 && Math.max(...eoiWords) <= 150, "new texts are short (word counts in range)", [Math.min(...eoiWords), Math.max(...eoiWords)]);
  // Reading: each topic has every difficulty, near thirds
  const byTopic = {};
  for (const q of reading) (byTopic[q.t] = byTopic[q.t] || { easy: 0, medium: 0, hard: 0 })[q.d]++;
  check(Object.values(byTopic).every(c => c.easy > 0 && c.medium > 0 && c.hard > 0), "every reading topic has easy, medium and hard questions", byTopic);
  // Renames: every old ID resolves to a current question
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const ids = new Set([...math, ...writing, ...reading].map(q => q.id));
  check(Object.entries(ren).every(([a, b]) => !ids.has(a) && ids.has(b)), `renames resolve (${Object.keys(ren).length})`);
  // Service worker and Render ship spr.js
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const ry = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  check(/"spr\.js"/.test(sw) && /cp index\.html styles\.css spr\.js (coach\.js )?(irt\.js figures\.js )?script\.js/.test(ry) && /^const SHELL_VERSION = "[^"]*";$/m.test(sw), "spr.js is a shell file (sw.js + render.yaml); SHELL_VERSION on one line");
};

// ── Merged Reading and Writing section ──
scenarios.merged = async () => {
  const seedM = {};
  const { browser, page, log } = await fresh(seedM);
  const cards = await page.$$eval(".section-card", b => b.map(x => x.dataset.section + ":" + x.querySelector(".section-name").textContent));
  check(JSON.stringify(cards) === JSON.stringify(["rw:Reading and Writing", "math:Math", "mixed:Mixed Set"]), "landing: one Reading and Writing card, Math, Mixed", cards);
  // Options: grouped by the four domains; only-reading topics load only reading.json
  await page.click('[data-options-for="rw"]');
  const heads = await page.$$eval(".topic-domain-name", h => h.map(x => x.textContent));
  check(JSON.stringify(heads) === JSON.stringify(["Craft and Structure", "Information and Ideas", "Standard English Conventions", "Expression of Ideas"]), "options dialog groups topics by domain", heads);
  await page.click('#topicList input[value="main-idea"]');
  await page.click('#topicList input[value="inference"]');
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz", 60000);
  const reqs = log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
  info("data requests for reading-only topics: " + reqs.join(", "));
  check(reqs.includes("data/v4/reading.json") && await page.evaluate(() => currentQuestions.every(q => ["main-idea", "inference"].includes(q._topic))), "reading-only topics: set limited to them");
  await page.click("#backBtn");
  await page.click('[data-options-for="rw"]');
  await page.click('#topicList input[value="all"]');
  await page.click("#practiceStart");
  await L.waitScreen(page, "quiz", 60000);
  const order = await page.evaluate(() => currentQuestions.map(q => domainRank(q)));
  check(order.every((d, i) => i === 0 || order[i - 1] <= d), "Reading and Writing set ordered by domain (C&S, I&I, SEC, EoI)", order);
  check(await page.$eval("#sectionLabel", e => e.textContent) === "Reading and Writing", "quiz label");
  for (let i = 0; i < 10; i++) { await L.answer(page, i < 7); await L.next(page); }
  await L.waitScreen(page, "results");
  const ps = await page.evaluate(() => ({ title: document.getElementById("psatTitle").textContent, total: document.getElementById("psatTotal").textContent, range: document.getElementById("psatTotalRange").textContent, breakdown: document.querySelector(".psat-breakdown").hidden, scores: JSON.parse(localStorage.getItem("sat-prep-scores"))[localDateString()] }));
  // Phase 2C: the estimate is IRT (irt.js) on the scale, recorded as its place on the scale (0–1).
  // On the default test, PSAT/NMSQT & PSAT 10 (160–760; PSAT 8/9 left the site, 2026-11-29).
  const expect = Math.round((160 + ps.scores.irt.rw[0] * 600) / 10) * 10;
  check(/Reading and Writing score estimate/.test(ps.title) && ps.range === "/760" && ps.breakdown && Math.abs(+ps.total - expect) <= 10 && +ps.total > 160 && +ps.total < 760, "R&W-only session: section score on the section scale (/760)", ps);
  check(ps.scores.irt.rw.length === 1 && ps.scores.irt.rw[0] > 0 && ps.scores.irt.rw[0] < 1 && ps.scores.irt.math.length === 0 && !(ps.scores.rw || []).length && ps.scores.reading.length === 0 && ps.scores.writing.length === 0, "set recorded once under irt.rw", ps.scores);
  // Quick start with reading-only topics fetches only reading.json (fresh profile)
  {
    const b3 = await fresh({ "sat-prep-practice": JSON.stringify({ rw: { topics: ["main-idea", "tone"], difficulty: "mixed", length: 5 } }) });
    await b3.page.click(".section-card[data-section=rw]");
    await L.waitScreen(b3.page, "quiz", 60000);
    const r3 = b3.log.requests.filter(u => u.includes("/data/")).map(u => u.replace(L.SITE, ""));
    check(JSON.stringify(r3) === JSON.stringify(["data/v4/reading.json"]), "Reading and Writing set with reading-only topics loads only reading.json", r3);
    await b3.browser.close();
  }
  // Old topic keys keep working in the weak-spot bank (names, review)
  await page.click("#menuBtn");
  const bank = await page.$$eval(".mb-topic", b => b.map(x => x.dataset.bankTopic + ":" + x.querySelector(".mb-topic-name").textContent));
  check(bank.length > 0 && bank.every(b => !/undefined/.test(b)), "weak spots named for their topics", bank);
  const first = bank[0].split(":")[0];
  await page.click(`.mb-topic[data-bank-topic="${first}"]`);
  await L.waitScreen(page, "quiz", 60000);
  check(await page.evaluate((t) => currentQuestions.every(q => q._topic === t), first), "weak-spot review works for a reading/writing topic");
  await page.click("#backBtn").catch(() => {});
  check(pageErrors(log).length === 0, "no page errors in merged scenario", pageErrors(log));
  await browser.close();

  // A Phase 2A user (schema 3): writing + math weak spots and seen IDs renamed in 2B migrate
  const ren = JSON.parse(fs.readFileSync(path.join(ROOT, "data/legacy/renames.json"))).ids;
  const prev2A = JSON.parse(require("child_process").execSync(`git -C "${ROOT}" show 0a2c9a7:data/legacy/renames.json`).toString()).ids;
  const wOld = Object.keys(ren).filter(k => k[0] === "w" && !prev2A[k]).slice(0, 3);
  // Math IDs a 2A install can hold that 2B renamed (including 2A's own fixed IDs).
  const mOld = Object.keys(ren).filter(k => k[0] === "m" && !prev2A[k]).slice(0, 2);
  const wr = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/writing.json"))), mt = JSON.parse(fs.readFileSync(path.join(ROOT, "data/v4/math.json")));
  const topicOf = Object.fromEntries(wr.questions.concat(mt.questions).map(r => [r.id, r.t]));
  const mistakes = {};
  for (const id of wOld.concat(mOld)) (mistakes[topicOf[ren[id]]] = mistakes[topicOf[ren[id]]] || []).push({ id, timesMissed: 1, timesFixed: 0 });
  const b2 = await fresh({ "sat-prep-schema": "3", "sat-prep-mistakes": JSON.stringify(mistakes), "sat-prep-seen": JSON.stringify({ writing: wOld, math: mOld }) });
  await sleep(2500);
  const after = await b2.page.evaluate(() => ({ schema: localStorage.getItem("sat-prep-schema"), ids: Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes"))).flat().map(x => x.id), seen: JSON.parse(localStorage.getItem("sat-prep-seen")) }));
  check(after.schema === "6" && wOld.concat(mOld).every(id => after.ids.includes(ren[id])) && after.seen.writing.every((id, i) => id === ren[wOld[i]]), "Phase 2A user: renamed writing/math weak spots and seen lists migrate (schema 3 -> 6 since data release 4)", after);
  await b2.browser.close();
};

// ── Adaptive routing and the score mapping ──
scenarios.adaptive = async () => {
  const { browser, page, log } = await fresh({}, { blockDesmos: true });
  await page.evaluate(() => loadSections(["reading", "writing", "math"]));
  const res = await page.evaluate(() => {
    const out = {};
    // Route Module 2 from a given number right in Module 1 (answers set directly).
    const route = (mod, right) => {
      startFullTest();
      fullTest.mod = mod;
      const m = fullTest.modules[mod];
      const qs = buildModule(m, fullTest.test, new Set(), new Set());
      m.ids = qs.map(q => q._id); m.topics = qs.map(q => q._topic); m.pretest = qs.pretest; m.params = qs.map(compactParams);
      m.answers = qs.map((q, i) => (i < right ? (q._spr ? q.answers[0] : q.correct) : null));
      m.flagged = qs.map(() => false); m.struck = qs.map(() => []);
      submitModule(false);
      return { tier: fullTest.modules[mod + 1].tier, correct: m.correct, n: m.ids.length, theta: m.theta, irt: IRT.route(IRT.eap(moduleResponses(m)).theta, m.section) };
    };
    out.rw18 = route(0, 18); out.rw17 = route(0, 17); out.m15 = route(2, 15); out.m14 = route(2, 14);
    out.rwAll = route(0, 27); out.rwNone = route(0, 3); out.mAll = route(2, 22); out.mNone = route(2, 2);
    // Module 2 difficulty mix by tier, and the module mix (domains, typed answers)
    const mix = (section, n, tier, test) => {
      const qs = buildModule({ section, n, tier }, test || "psat", new Set(), new Set());
      const d = { easy: 0, medium: 0, hard: 0 };
      qs.forEach(q => d[difficultyFor(q)]++);
      const dom = {};
      qs.forEach(q => { const k = TOPIC_DOMAIN[q._topic].key; dom[k] = (dom[k] || 0) + 1; });
      return { n: qs.length, d, dom, spr: qs.filter(q => q._spr).length, passages: new Set(qs.filter(q => q.passage).map(q => q.passage)).size, withPassage: qs.filter(q => q.passage).length, order: qs.map(q => domainRank(q)) };
    };
    out.rwStd = mix("rw", 1, "standard"); out.rwHard = mix("rw", 2, "harder"); out.rwEasy = mix("rw", 2, "easier");
    out.m1 = mix("math", 1, "standard"); out.m2 = mix("math", 2, "harder"); out.mSat = mix("math", 1, "standard", "sat");
    // Score mapping on PSAT 8/9's scale (120–720): kept to draw results taken on it before 2026-11-29.
    const t = testInfo("psat89");
    out.scores = {
      hardTop: testSectionScore(54, 54, "harder", t), easyTop: testSectionScore(54, 54, "easier", t),
      hard70: testSectionScore(38, 54, "harder", t), easyHalf: testSectionScore(27, 54, "easier", t),
      hardMin: testSectionScore(18, 54, "harder", t), zero: testSectionScore(0, 54, "easier", t),
      sat: testSectionScore(44, 44, "harder", TESTS.sat), psat: testSectionScore(22, 44, "easier", TESTS.psat),
    };
    fullTest = null; saveFullTest();
    return out;
  });
  info("routing: " + JSON.stringify({ rw18: res.rw18, rw17: res.rw17, m15: res.m15, m14: res.m14 }));
  // Phase 2C: the route comes from the Module 1 IRT estimate against the cut (irt.js), not a count of 65%.
  check([res.rw18, res.rw17, res.m15, res.m14].every(r => r.tier === r.irt), "Module 2 route = IRT route of the Module 1 estimate", [res.rw18, res.rw17, res.m15, res.m14]);
  check(res.rwAll.tier === "harder" && res.rwNone.tier === "easier" && res.mAll.tier === "harder" && res.mNone.tier === "easier", "all right → harder Module 2, almost none right → easier (both sections)", [res.rwAll, res.rwNone, res.mAll, res.mNone]);
  info("mixes: " + JSON.stringify({ rwStd: res.rwStd.d, rwHard: res.rwHard.d, rwEasy: res.rwEasy.d, m1: res.m1, m2: res.m2.d }));
  // Phase 2C: 25 scored questions per R&W module (7/7/6/5 in Module 1) plus 2 unscored pretest ones in any domain.
  const atLeast = (a, b) => Object.keys(b).every(k => (a[k] || 0) >= b[k]);
  check(res.rwStd.n === 27 && atLeast(res.rwStd.dom, { craft: 7, info: 7, conventions: 6, expression: 5 }) && Object.values(res.rwStd.dom).reduce((x, y) => x + y, 0) === 27 && JSON.stringify(res.rwStd.d) === JSON.stringify({ easy: 0, medium: 18, hard: 9 }), "R&W module: 27 questions (7/7/6/5 scored by domain + 2 pretest), 0/18/9 by difficulty (easy slots are medium: the difficulty floor)", res.rwStd);
  check(res.rwStd.order.every((d, i) => i === 0 || res.rwStd.order[i - 1] <= d), "R&W module ordered by domain");
  check(res.rwStd.passages === res.rwStd.withPassage, "one question per passage in a module", [res.rwStd.passages, res.rwStd.withPassage]);
  check(res.rwHard.d.hard > res.rwStd.d.hard && res.rwEasy.d.medium > res.rwStd.d.medium && res.rwHard.d.hard > res.rwEasy.d.hard && [res.rwStd.d, res.rwHard.d, res.rwEasy.d].every(d => d.easy === 0), "harder Module 2 has more hard questions, the other more medium ones; none has an easy question", [res.rwStd.d, res.rwHard.d, res.rwEasy.d]);
  const same = (a, b) => Object.keys(b).every(k => a[k] === b[k]) && Object.keys(a).length === Object.keys(b).length;
  void same;
  check(res.m1.n === 22 && res.m1.spr === 6 && atLeast(res.m1.dom, { algebra: 7, advanced: 7, psda: 4, geometry: 2 }), "PSAT/NMSQT math module: 22 questions, 6 typed answers, domain mix (7/7/4/2 scored + 2 pretest)", res.m1);
  check(res.m2.spr === 5 && res.mSat.n === 22 && atLeast(res.mSat.dom, { algebra: 7, advanced: 7, psda: 3, geometry: 3 }), "Module 2 has 5 typed answers (11/44 = 25%); the SAT module has its own mix (7/7/3/3 scored)", [res.m2.spr, res.mSat.dom]);
  const s = res.scores;
  info("score mapping: " + JSON.stringify(s));
  check(s.hardTop === 720 && s.easyTop === 570 && s.hard70 > s.easyTop - 10 && s.zero === 120, "mapping: harder route reaches 720; easier capped at 570; 70% on harder ≈ easier's best", s);
  check(s.sat === 800 && s.psat === 390, "mapping follows the chosen scale (SAT 800; PSAT/NMSQT easier half = 390)", s);
  check(pageErrors(log).length === 0, "no page errors (adaptive)", pageErrors(log));
  await browser.close();
};

// ── Full-length test with a fake clock ──
async function testAnswer(page, right) {
  const q = await page.evaluate(() => { const q = currentQuestions[currentIndex]; return { spr: !!q._spr, answers: q.answers, correct: q.correct }; });
  if (q.spr) {
    const text = right ? q.answers[0] : (q.answers[0] === "999" ? "998" : "999");
    await page.click("#sprInput", { clickCount: 3 });
    await page.type("#sprInput", text);
  } else {
    const opts = await page.$$("#options .option");
    await opts[right ? q.correct : (q.correct + 1) % 4].click();
  }
}

scenarios.fulltest = async () => {
  const { browser, page, log } = await fresh({}, { clock: true, blockDesmos: true });
  const ft = () => page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-fulltest")));
  check(await page.$eval("#ftStart", e => !e.hidden) && /PSAT\/NMSQT & PSAT 10 format/.test(await page.$eval("#ftDesc", e => e.textContent)), "landing offers the full practice test for the chosen test (the default, PSAT/NMSQT & PSAT 10)");
  await page.click("#ftStart");
  await L.waitScreen(page, "testIntro");
  check(await page.$eval("#tiTitle", e => e.textContent) === "Reading and Writing · Module 1" && /27 questions · 32 minutes/.test(await page.$eval("#tiFacts", e => e.textContent)), "intro: R&W Module 1, 27 questions, 32 minutes");
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 60000);
  let st = await page.evaluate(() => ({ n: currentQuestions.length, label: document.getElementById("sectionLabel").textContent, timer: document.getElementById("testTimer").textContent, submitHidden: document.getElementById("submitBtn").hidden, back: !document.getElementById("testBackBtn").hidden, next: !document.getElementById("testNextBtn").hidden, setTimer: document.getElementById("setTimer").hidden, calc: document.getElementById("calcBtn").hidden }));
  check(st.n === 27 && st.label === "Reading and Writing · Module 1" && st.timer === "32:00" && st.submitHidden && st.back && st.next && st.setTimer && st.calc, "module on screen: 27 questions, countdown, Back/Next instead of Submit, no calculator in R&W", st);
  // Answer: 18 right (≥65%) → harder Module 2. Q1 wrong then changed; no feedback.
  await testAnswer(page, false);
  check(await page.evaluate(() => document.getElementById("feedback").hidden && answerHistory.length === 0), "no feedback in the test");
  await testAnswer(page, true);
  await page.keyboard.press("f");
  await page.click("#testNextBtn");
  check(await page.$eval("#qNum", e => e.textContent) === "2", "Next moves to question 2");
  await page.click("#testBackBtn");
  st = await page.evaluate(() => ({ sel: selectedIdx, correct: currentQuestions[0].correct, flagged: qStates[0].flagged }));
  check(st.sel === st.correct && st.flagged, "Back restores the changed answer and the mark", st);
  await page.click("#testNextBtn");
  for (let i = 1; i < 18; i++) { await testAnswer(page, true); await page.click("#testNextBtn"); }
  // leave 19–25 unanswered (go via the navigator), answer 26–27 wrong
  await page.click("#navToggle");
  check(await page.$("#navGrid [data-nav-review]") !== null, "navigator offers the review page");
  await page.click('#navGrid [data-nav="25"]');
  await testAnswer(page, false); await page.click("#testNextBtn");
  await testAnswer(page, false);
  // Hide the timer; saved state; 5-minute warning via the fake clock
  await page.click("#timerToggle");
  check(await page.$eval("#testTimer", e => e.hidden) && await page.$eval("#timerToggle", e => e.textContent) === "Show timer", "timer can be hidden");
  await page.evaluate(() => window.__advance(27 * 60 * 1000 + 30 * 1000));
  await sleep(800);
  st = await page.evaluate(() => ({ warn: !document.getElementById("timeWarning").hidden && document.getElementById("timeWarning").textContent, timer: document.getElementById("testTimer").textContent, hidden: document.getElementById("testTimer").hidden, low: document.getElementById("testTimerWrap").classList.contains("low") }));
  check(st.warn && /5 minutes/.test(st.warn) && !st.hidden && st.low && /^4:\d\d$/.test(st.timer), "5-minute warning shows and the timer comes back", st);
  const saved = await ft();
  check(saved.modules[0].remainingMs < 5 * 60 * 1000 && saved.modules[0].answers.filter(a => a !== null).length === 20, "progress and time left saved in localStorage", { rem: saved.modules[0].remainingMs, answered: saved.modules[0].answers.filter(a => a !== null).length });
  // Review page: unanswered + marked
  await page.click("#testNextBtn");
  await L.waitScreen(page, "moduleReview");
  st = await page.evaluate(() => ({ sum: document.getElementById("mrSummary").textContent, open: document.querySelectorAll("#mrGrid .nav-q.open").length, flagged: document.querySelectorAll("#mrGrid .nav-q.flagged").length, timer: document.getElementById("reviewTimer").textContent }));
  check(/20 questions answered · 7 unanswered · 1 marked/.test(st.sum) && st.open === 7 && st.flagged === 1 && /left/.test(st.timer), "review page lists unanswered and marked questions, with the clock", st);
  await page.click('#mrGrid [data-review-q="19"]');
  await L.waitScreen(page, "quiz");
  check(await page.$eval("#qNum", e => e.textContent) === "20", "review page jumps back to a question");
  await page.click("#navToggle"); await page.click("#navGrid [data-nav-review]");
  await L.waitScreen(page, "moduleReview");
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.click("#mrSubmit");
  check(/7 unanswered questions/.test(log.lastDialog || "") && !(await page.$eval("#moduleReview", e => e.hidden)), "submitting with unanswered questions asks first", log.lastDialog);
  page._dialogAction = "accept";
  await page.click("#mrSubmit");
  await L.waitScreen(page, "testIntro");
  st = await page.evaluate(() => ({ title: document.getElementById("tiTitle").textContent, facts: document.getElementById("tiFacts").textContent, saved: JSON.parse(localStorage.getItem("sat-prep-fulltest")) }));
  // Phase 2C: the route is the IRT route of the Module 1 estimate; the intro names it.
  const m1s = st.saved.modules[0], m1route = await page.evaluate((m) => IRT.route(IRT.eap(moduleResponses(m)).theta, "rw"), m1s);
  check(m1s.correct === m1s.results.filter((v, i) => v && !m1s.pretest.includes(i)).length && st.saved.modules[1].tier === m1route && new RegExp(TIER_NAME(m1route) + " module").test(st.facts), "Module 1 (18/27 answered right) → Module 2 by its IRT estimate, announced on the intro", { correct: m1s.correct, theta: m1s.theta, tier: st.saved.modules[1].tier, facts: st.facts });
  // Module 2: answer 3 right, then time runs out
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 30000);
  const used = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem("sat-prep-fulltest")).modules; return a[1].ids.filter(id => a[0].ids.includes(id)).length; });
  check(used === 0, "Module 2 doesn't repeat Module 1 questions");
  for (let i = 0; i < 3; i++) { await testAnswer(page, true); await page.click("#testNextBtn"); }
  await page.evaluate(() => window.__advance(33 * 60 * 1000));
  await L.waitScreen(page, "testBreak", 5000);
  st = await page.evaluate(() => ({ note: document.getElementById("tbNote").textContent, clock: document.getElementById("tbClock").textContent, saved: JSON.parse(localStorage.getItem("sat-prep-fulltest")) }));
  check(/Time ran out/.test(st.note) && st.saved.modules[1].timeUp && st.saved.modules[1].results.filter(Boolean).length === 3 && st.saved.stage === "break", "time running out auto-submits Module 2 and starts the break", { note: st.note, m2: st.saved.modules[1].correct });
  check(/^(10:00|9:5\d)$/.test(st.clock), "10-minute break clock", st.clock);
  await page.click("#tbResume"); // skip the break
  await L.waitScreen(page, "testIntro");
  check(await page.$eval("#tiTitle", e => e.textContent) === "Math · Module 1", "skipping the break goes to Math Module 1");
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 60000);
  st = await page.evaluate(() => ({ n: currentQuestions.length, spr: currentQuestions.filter(q => q._spr).length, calc: !document.getElementById("calcBtn").hidden, ref: !document.getElementById("refBtn").hidden, timer: document.getElementById("testTimer").textContent }));
  check(st.n === 22 && st.spr === 6 && st.calc && st.ref && st.timer === "35:00", "Math Module 1: 22 questions, 6 typed answers, calculator + reference, 35:00", st);
  // 14 right → easier Module 2; reload halfway through
  for (let i = 0; i < 10; i++) { await testAnswer(page, true); await page.click("#testNextBtn"); }
  await page.evaluate(() => window.__advance(5 * 60 * 1000));
  await sleep(700);
  const beforeReload = await ft();
  await page.reload({ waitUntil: "networkidle0" });
  check((await L.screen(page)).join() === "landing", "reload mid-test lands on the menu");
  st = await page.evaluate(() => ({ resume: !document.getElementById("ftResume").hidden, text: document.getElementById("ftResumeText").textContent, start: document.getElementById("ftStart").hidden }));
  check(st.resume && st.start && /Math · Module 1, (29:\d\d|30:00) left/.test(st.text), "landing offers Resume with the module and time left", st);
  await page.click("#ftResumeBtn");
  await L.waitScreen(page, "testIntro");
  check(await page.$eval("#tiStart", e => e.textContent) === "Resume module", "intro offers Resume module");
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 60000);
  st = await page.evaluate(() => ({ idx: currentIndex, answered: answeredCount(), rem: JSON.parse(localStorage.getItem("sat-prep-fulltest")).modules[2].remainingMs }));
  check(st.idx === 10 && st.answered === 10 && Math.abs(st.rem - beforeReload.modules[2].remainingMs) < 3000, "resume restores answers, position and the time left", { st, before: beforeReload.modules[2].remainingMs });
  for (let i = 10; i < 14; i++) { await testAnswer(page, true); await page.click("#testNextBtn"); }
  for (let i = 14; i < 21; i++) { await testAnswer(page, false); await page.click("#testNextBtn"); }
  await testAnswer(page, false);
  // Leaving mid-test asks; Cancel stays
  page._dialogAction = "dismiss"; log.lastDialog = null;
  await page.keyboard.press("Escape");
  await sleep(200);
  check(/Leave the practice test/.test(log.lastDialog || "") && (await L.screen(page)).join() === "quiz", "leaving mid-test asks for confirmation; Cancel stays", log.lastDialog);
  page._dialogAction = "accept";
  await page.click("#testNextBtn");
  await L.waitScreen(page, "moduleReview");
  await page.click("#mrSubmit");
  await L.waitScreen(page, "testIntro");
  { const t = await page.evaluate(() => { const ft = JSON.parse(localStorage.getItem("sat-prep-fulltest")); return { tier: ft.modules[3].tier, irt: IRT.route(IRT.eap(moduleResponses(ft.modules[2])).theta, "math") }; });
    check(t.tier === t.irt, "Math Module 1 (14/22 answered right) → Module 2 by its IRT estimate", t); }
  await page.click("#tiStart");
  await L.waitScreen(page, "quiz", 30000);
  for (let i = 0; i < 22; i++) { await testAnswer(page, true); if (i < 21) await page.click("#testNextBtn"); }
  // Enter on the last question opens the review page
  await page.focus("#questionCard");
  await page.keyboard.press("Enter");
  await L.waitScreen(page, "moduleReview");
  await page.click("#mrSubmit");
  await L.waitScreen(page, "testReport");
  // Report
  const rep = await page.evaluate(() => ({
    title: document.getElementById("trTitle").textContent, total: document.getElementById("trTotal").textContent, range: document.getElementById("trTotalRange").textContent,
    sections: document.getElementById("trSections").textContent.replace(/\s+/g, " "), note: document.getElementById("trNote").textContent,
    doms: [...document.querySelectorAll("#trDomainsRw .insight-item-name, #trDomainsMath .insight-item-name")].map(e => e.textContent),
    times: [...document.querySelectorAll("#trTimes li")].map(e => e.textContent.replace(/\s+/g, " ")),
    missed: document.getElementById("trMissed").textContent, modules: document.querySelectorAll("#trReview details").length,
    hist: JSON.parse(localStorage.getItem("sat-prep-tests")), inProgress: localStorage.getItem("sat-prep-fulltest"),
    bank: Object.values(JSON.parse(localStorage.getItem("sat-prep-mistakes") || "{}")).flat().length,
  }));
  // Phase 2C: expected from the stored IRT estimates on the PSAT/NMSQT & PSAT 10 scale (160 + f × 600, rounded to 10).
  const H = rep.hist[0].sections, sc = (f) => Math.round((160 + f * 600) / 10) * 10, expTotal = String(sc(H.rw.f) + sc(H.math.f));
  check(rep.total === expTotal && rep.range === "/1520" && rep.sections.includes(sc(H.rw.f) + "/760") && rep.sections.includes(sc(H.math.f) + "/760"), `report: total and section scores on the PSAT/NMSQT & PSAT 10 scale (${sc(H.rw.f)} + ${sc(H.math.f)} = ${expTotal})`, rep.sections);
  check(rep.sections.includes(H.rw.correct + " of 50 scored questions correct") && rep.sections.includes(H.math.correct + " of 40 scored questions correct") && /Module 2: (Harder|Easier)/.test(rep.sections), "report shows scored counts and the Module 2 route", rep.sections);
  check(/estimate/.test(rep.note) && /not an official/.test(rep.note), "report is labelled as an estimate", rep.note);
  check(rep.doms.length === 8 && rep.doms.includes("Craft and Structure") && rep.doms.includes("Problem-Solving and Data Analysis"), "per-domain performance for both sections", rep.doms);
  check(rep.times.length === 4 && /time ran out/.test(rep.times[1]) && /of 32:00/.test(rep.times[0]) && /of 35:00/.test(rep.times[2]), "time used per module (and the time-out)", rep.times);
  check(rep.hist.length === 1 && rep.inProgress === null && rep.hist[0].v === 2 && Number.isFinite(H.rw.f) && Number.isFinite(H.math.lo), "completed test stored in its own history (with its IRT estimate); in-progress test cleared", rep.hist[0] && rep.hist[0].sections);
  const missedN = rep.hist[0].modules.reduce((s, m) => s + m.results.filter(v => !v).length, 0);
  check(rep.bank === missedN && new RegExp(missedN + " missed").test(rep.missed), `all ${missedN} missed/unanswered questions went to the weak spots`, { bank: rep.bank, missed: rep.missed });
  // Answer review loads per module
  await page.click("#trReview details:nth-child(3) summary");
  await page.waitForFunction(() => document.querySelector("#trReview details:nth-child(3)").dataset.filled === "1", { timeout: 20000 });
  const items = await page.$$eval("#trReview details:nth-child(3) .review-list > li", l => l.length);
  const sprShown = await page.$eval("#trReview details:nth-child(3)", d => /correct answer/.test(d.textContent));
  check(items === 22 && sprShown, "answer review: 22 Math Module 1 questions with answers and explanations", items);
  await L.shot(page, "p2b-report-1280", true);
  await page.click("#trMenu");
  await L.waitScreen(page, "landing");
  st = await page.evaluate(() => ({ hist: [...document.querySelectorAll("#ftHistory .ft-past")].map(b => b.textContent.replace(/\s+/g, " ")), diamonds: document.querySelectorAll("#progressSvg .chart-test").length, start: !document.getElementById("ftStart").hidden }));
  check(st.hist.length === 1 && st.hist[0].includes(expTotal + "/1520") && st.diamonds === 2 && st.start, "landing lists the test; chart marks it with diamonds", st);
  await page.click("#ftHistory .ft-past");
  await L.waitScreen(page, "testReport");
  check(await page.$eval("#trTotal", e => e.textContent) === expTotal, "a past test's report reopens from the history");
  await page.click("#trMenu");
  // Discard a test in progress
  await page.click("#ftStart");
  await L.waitScreen(page, "testIntro");
  await page.click("#tiBack");
  check(await page.$eval("#ftResume", e => !e.hidden), "a started test shows Resume / Discard");
  await page.click("#ftDiscardBtn");
  check(await page.evaluate(() => localStorage.getItem("sat-prep-fulltest") === null && document.getElementById("ftResume").hidden), "Discard removes the test in progress");
  // Seen tracking: test questions were added to seen lists, nothing was reset
  const seen = await page.evaluate(() => Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem("sat-prep-seen"))).map(([k, v]) => [k, v.length])));
  check(seen.math >= 44 && (seen.reading + seen.writing) >= 54, "full-test questions count as seen", seen);
  check(pageErrors(log).length === 0, "no page errors in the full test", pageErrors(log));
  await browser.close();
};

// ── Fixes from the 2A test report ──
scenarios.fixes = async () => {
  // Esc with the navigator open; Esc inside a widget that swallows keys (like Desmos)
  {
    const { browser, page, log } = await fresh({}, { blockDesmos: true });
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await L.answer(page, true);
    await page.click("#navToggle");
    page._dialogAction = "dismiss"; log.lastDialog = null;
    await page.keyboard.press("Escape");
    await sleep(200);
    let st = { dialog: log.lastDialog, nav: await page.$eval("#navPanel", e => !e.hidden), screen: (await L.screen(page)).join() };
    check(!st.dialog && !st.nav && st.screen === "quiz", "Esc with the navigator open closes it, no leave prompt", st);
    await page.click("#calcBtn");
    await page.evaluate(() => {
      // Stand-in for Desmos: an input inside the panel whose handler swallows every key.
      const box = document.createElement("textarea");
      box.id = "fakeDesmos";
      box.addEventListener("keydown", e => e.stopPropagation());
      document.getElementById("calcContainer").appendChild(box);
      box.focus();
    });
    await page.keyboard.type("2x");
    await page.keyboard.press("Escape");
    await sleep(200);
    st = { dialog: log.lastDialog, open: await page.$eval("#calcPanel", e => !e.hidden), screen: (await L.screen(page)).join(), focus: await page.evaluate(() => document.activeElement.id) };
    check(!st.dialog && !st.open && st.screen === "quiz" && st.focus === "calcBtn", "Esc inside a key-swallowing calculator closes the panel and stays in the set", st);
    page._dialogAction = "accept";
    check(pageErrors(log).length === 0, "no page errors (Esc fixes)", pageErrors(log));
    await browser.close();
  }
  // Tools row on one line and Submit above the fold at 360x640; chips; sheet scroll
  for (const fsz of ["m", "l"]) {
    const { browser, page, log } = await fresh({ "sat-prep-settings": JSON.stringify({ theme: "light", fontSize: fsz }) }, { viewport: { width: 360, height: 640 }, blockDesmos: true });
    await page.click(".section-card[data-section=math]");
    await L.waitScreen(page, "quiz");
    await page.evaluate(() => {
      // A typical short multiple-choice math question
      const q = sectionData.math.questions.find(x => !x._spr && x.question.length < 60 && x.options.every(o => o.length < 12));
      currentQuestions[0] = { ...q }; qStates[0] = newQState(q); currentIndex = 0; renderQuestion(); window.scrollTo(0, 0);
    });
    const row = await page.evaluate(() => {
      const tops = [...document.querySelectorAll(".q-tools .tool-btn")].filter(b => !b.hidden).map(b => Math.round(b.getBoundingClientRect().top));
      const s = document.getElementById("submitBtn").getBoundingClientRect();
      const labels = [...document.querySelectorAll(".q-tools .tool-btn")].filter(b => !b.hidden).map(b => b.getAttribute("aria-label"));
      return { tops, submitBottom: Math.round(s.bottom), vh: innerHeight, labels };
    });
    // Phase 3 added the Hint button (5 tools in practice).
    check(new Set(row.tops).size === 1 && row.tops.length === 5 && row.labels.every(Boolean), `360x640 (${fsz}): math tools fit on one row, each with a label`, row);
    if (fsz === "m") check(row.submitBottom <= row.vh, "360x640 (m): Submit is above the fold on a short math question", row);
    else info(`360x640 large text: Submit bottom ${row.submitBottom} of ${row.vh}`);
    // Calculator sheet keeps the scroll position
    await page.evaluate(() => window.scrollTo(0, 120));
    const y0 = await page.evaluate(() => scrollY);
    await page.tap("#calcBtn");
    await sleep(300);
    await page.tap("#calcClose");
    await sleep(300);
    const y1 = await page.evaluate(() => scrollY);
    check(Math.abs(y1 - y0) <= 1, `phone (${fsz}): closing the calculator sheet restores the scroll position`, { y0, y1 });
    await page.click("#backBtn");
    await L.waitScreen(page, "landing");
    // Practice dialog chips at large text
    await page.click('[data-options-for="math"]');
    const over = await page.$$eval(".topic-chip", c => c.filter(x => x.scrollWidth > x.clientWidth + 1 || [...x.querySelectorAll(".chip-text")].some(t => t.getBoundingClientRect().right > x.getBoundingClientRect().right + 1)).map(x => x.textContent.trim()));
    check(over.length === 0, `360 (${fsz}): topic chip labels stay inside their chips`, over);
    await page.keyboard.press("Escape");
    check(pageErrors(log).length === 0, `no page errors (360 ${fsz})`, pageErrors(log));
    await browser.close();
  }
};

// ── New screens at 360 and 1280, light and dark ──
scenarios.layout = async () => {
  for (const [w, h] of [[360, 640], [1280, 800]]) {
    for (const theme of ["light", "dark"]) {
      const tag = `${theme}-${w}`;
      const { browser, page, log } = await fresh({ "sat-prep-settings": JSON.stringify({ theme, fontSize: "m" }) }, { viewport: { width: w, height: h }, clock: true, blockDesmos: true });
      const audit = async (name) => {
        await sleep(350);
        const o = await L.overflowReport(page);
        await L.shot(page, `p2b-${tag}-${name}`, false);
        if (o.scrollWidth > o.vw || o.offenders.length) check(false, `${tag} ${name}: no horizontal overflow`, o.offenders.slice(0, 5));
        const small = w < 800 ? o.smallTargets.filter(s => !/detail|summary/.test(s)) : [];
        if (small.length) check(false, `${tag} ${name}: tap targets ≥ 44px`, small.slice(0, 5));
        return o;
      };
      await audit("landing");
      await page.click("#ftStart");
      await L.waitScreen(page, "testIntro");
      await audit("test-intro");
      await page.click("#tiStart");
      await L.waitScreen(page, "quiz", 60000);
      await testAnswer(page, true);
      await audit("test-module-rw");
      await page.evaluate(() => { currentIndex = currentQuestions.length - 1; renderQuestion(); });
      await page.click("#testNextBtn");
      await L.waitScreen(page, "moduleReview");
      await audit("module-review");
      // jump to the math module through the state
      await page.evaluate(() => { fullTest.modules[0].submitted = true; fullTest.modules[0].results = fullTest.modules[0].ids.map(() => 0); fullTest.modules[0].correct = 0; fullTest.modules[1].tier = "easier"; fullTest.mod = 1; saveFullTest(); stopTestClock(); testMode = false; });
      await page.evaluate(() => { fullTest.stage = "break"; fullTest.mod = 2; saveFullTest(); showTestBreak(); });
      await audit("break");
      await page.click("#tbResume");
      await L.waitScreen(page, "testIntro");
      await page.click("#tiStart");
      await L.waitScreen(page, "quiz", 60000);
      await page.evaluate(() => { const i = currentQuestions.findIndex(q => q._spr); currentIndex = i; renderQuestion(); });
      await page.type("#sprInput", "7/4");
      await audit("test-module-math-spr");
      // a report from a synthetic finished test
      await page.evaluate(() => {
        fullTest.modules.forEach((m, k) => { if (!m.ids.length) { m.ids = fullTest.modules[k - 1 >= 0 ? (m.section === "math" ? 2 : 0) : 0].ids.slice(); m.topics = fullTest.modules[m.section === "math" ? 2 : 0].topics.slice(); m.answers = m.ids.map(() => null); } m.results = m.ids.map((_, i) => i % 3 ? 1 : 0); m.correct = m.results.reduce((a, b) => a + b, 0); m.tier = m.tier || "harder"; m.flagged = m.ids.map(() => false); });
        stopTestClock(); testMode = false; finishFullTest();
      });
      await L.waitScreen(page, "testReport");
      await page.click("#trReview details summary");
      await page.waitForFunction(() => document.querySelector("#trReview details").dataset.filled === "1", { timeout: 20000 });
      await audit("report");
      await page.click("#trMenu");
      await L.waitScreen(page, "landing");
      await audit("landing-with-test");
      check(pageErrors(log).length === 0, `${tag}: no page errors`, pageErrors(log));
      await browser.close();
    }
  }
};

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
