// Golden master: the scripted sessions.
//
// Each session is one student on one browser profile, driven through the real
// UI (clicks on the app's own buttons, typing, letter keys), on the virtual
// clock of env.js. The student's right/wrong answers come from a seeded
// generator and the question's difficulty, so a run is the same every time.
// Steps record what the app did: the questions it picked, how it scored each
// answer, IRT estimates, scaled scores, the plan, skill levels, the dashboard
// (chart SVG, estimate card and plan text) and localStorage (capture.js).
const { Session, rng, hash } = require("./env");
const { pageCapture, pageQuestion } = require("./capture");

const MIN = 60000;

class Driver {
  constructor(name, opts = {}) {
    this.s = new Session(name, opts);
    this.rand = rng(hash(name + ":student"));
    this.ability = opts.ability || { easy: 0.85, medium: 0.65, hard: 0.4 };
    this.steps = [];
    this.answers = [];   // answer log since the last step
  }
  get page() { return this.s.page; }
  async start() {
    await this.s.open();
    await this.s.load();
    await this.waitApp();
  }
  async waitApp() {
    await this.page.waitForFunction(() => typeof showScreen === "function" && [...document.querySelectorAll("main .screen")].some(s => !s.hidden && s.id !== "loading"), { timeout: 60000 });
  }
  async waitScreen(name, timeout = 60000) {
    await this.page.waitForFunction((n) => { const el = document.getElementById(n); return el && !el.hidden; }, { timeout }, name);
  }
  async click(sel) {
    const ok = await this.page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      el.click();
      return true;
    }, sel);
    if (!ok) throw new Error("no element " + sel);
  }
  async step(name, extra = {}) {
    const cap = await this.page.evaluate(pageCapture);
    const st = { step: name, ...extra };
    if (this.answers.length) { st.answers = this.answers; this.answers = []; }
    Object.assign(st, cap);
    this.steps.push(st);
    return st;
  }
  advance(ms) { return this.s.advance(ms); }

  // ── Onboarding ──
  async onboard({ grade, test, date, target, targetFirst = false, skip = false }) {
    await this.waitScreen("onboarding");
    await this.step("onboarding");
    const p = this.page;
    if (grade) await p.select("#onboardGrade", String(grade));
    const typeTarget = async () => { if (target) { await p.click("#onboardTarget", { clickCount: 3 }); await p.type("#onboardTarget", String(target)); } };
    if (targetFirst) await typeTarget();
    if (test) await p.select("#onboardTest", test);
    if (date) await p.evaluate((d) => { const el = document.getElementById("onboardDate"); el.value = d; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, date);
    if (!targetFirst) await typeTarget();
    await this.step("onboarding filled", { form: await p.evaluate(() => ({ grade: onboardGrade.value, test: onboardTest.value, date: document.getElementById("onboardDate").value, target: document.getElementById("onboardTarget").value, notes: [...document.querySelectorAll("#onboardForm [data-target-note], #onboardForm [data-grade-note]")].map(n => n.hidden ? null : n.textContent) })) });
    await this.advance(MIN);
    if (skip) await this.click("#onboardSkip");
    else await this.click("#onboardForm button[type=submit]");
    await this.waitScreen("landing");
    await this.step("dashboard after onboarding");
  }

  // ── Practice ──
  // Opens Options for a section, sets difficulty / length / topics, starts.
  async practice(section, { difficulty = "auto", length = 5, topics = null } = {}) {
    await this.click(`[data-options-for="${section}"]`);
    await this.page.waitForFunction(() => document.getElementById("practiceDialog").open && !/Counting/.test(document.getElementById("practiceAvail").textContent), { timeout: 60000 });
    await this.page.evaluate((difficulty, length, topics) => {
      const f = document.getElementById("practiceForm");
      const pick = (sel) => { const i = f.querySelector(sel); if (!i.checked) i.click(); };
      pick(`input[name="difficulty"][value="${difficulty}"]`);
      pick(`input[name="setLength"][value="${length}"]`);
      if (topics) {
        f.querySelector('input[name="topic"][value="all"]').checked || f.querySelector('input[name="topic"][value="all"]').click();
        for (const t of topics) f.querySelector(`input[name="topic"][value="${t}"]`).click();
      }
    }, difficulty, length, topics);
    await this.page.waitForFunction(() => !/Counting/.test(document.getElementById("practiceAvail").textContent), { timeout: 60000 });
    await this.step(`practice options ${section} ${difficulty} ${length}${topics ? " " + topics.join("+") : ""}`);
    await this.click("#practiceStart");
    await this.waitScreen("quiz");
  }
  // The section card: one tap, saved options.
  async card(section) {
    await this.click(`.section-card[data-section="${section}"]`);
    await this.waitScreen("quiz");
  }

  decide(q) { return this.rand() < (this.ability[q.diff] || 0.6); }
  // A typed answer that the question doesn't accept.
  async wrongSpr() {
    return this.page.evaluate(() => {
      const q = currentQuestions[currentIndex];
      for (const c of ["0", "1", "2", "-1", "7", "13", "99"]) if (!SPR.check(c, q.answers, q.tolerance)) return c;
      return "12345";
    });
  }
  async typeSpr(text) {
    await this.page.evaluate(() => { const i = document.getElementById("sprInput"); i.focus(); i.select(); });
    await this.page.keyboard.type(text);
  }

  // Plays the practice set on screen to its results. tools: per question index,
  // which tools to use first ({ hint, strike, flag, keys }).
  async playSet(name, tools = {}) {
    const set = await this.page.evaluate(() => ({ label: sectionLabel.textContent, ids: currentQuestions.map(q => q._id), section: currentSection }));
    await this.step(name + ": first question", { set });
    for (let guard = 0; guard < 60; guard++) {
      const q = await this.page.evaluate(pageQuestion);
      const t = tools[q.i] || {};
      const used = {};
      if (t.hint && await this.page.evaluate(() => !hintBtn.hidden)) { await this.click("#hintBtn"); used.hint = await this.page.evaluate(() => hintBox.innerText); }
      if (t.flag) { await this.click("#flagBtn"); used.flag = true; }
      if (t.strike && !q.spr) {
        // Cross out two wrong choices with the eliminator, then turn it off.
        await this.click("#strikeModeBtn");
        const wrong = [0, 1, 2, 3].filter(i => i !== q.correct).slice(0, 2);
        for (const i of wrong) await this.click(`#options .strike-btn[data-idx="${i}"]`);
        used.struck = await this.page.evaluate(() => qStates[currentIndex].struck.slice());
        await this.click("#strikeModeBtn");
      }
      if (t.navigator) {
        await this.click("#navToggle");
        used.navigator = await this.page.evaluate(() => document.getElementById("navGrid").innerText.replace(/\s+/g, " ").trim());
        await this.click("#navToggle");
      }
      await this.advance(40000 + Math.floor(this.rand() * 40) * 1000);
      const right = this.decide(q);
      let given;
      if (q.spr) {
        given = right ? q.answers[0] : await this.wrongSpr();
        await this.typeSpr(given);
        if (t.keys) await this.page.keyboard.press("Enter"); else await this.click("#submitBtn");
      } else {
        let pick = right ? q.correct : (q.correct + 1 + Math.floor(this.rand() * (q.n - 1))) % q.n;
        // A crossed-out choice can't be submitted: pick another wrong one.
        if (!right && used.struck && used.struck[pick]) pick = [0, 1, 2, 3].find(i => i !== q.correct && !used.struck[i]);
        given = pick;
        if (t.keys) { await this.page.keyboard.press("abcd"[pick]); await this.page.keyboard.press("Enter"); }
        else { await this.click(`#options .option[data-idx="${pick}"]`); await this.click("#submitBtn"); }
      }
      const fb = await this.page.evaluate(() => ({ cls: feedback.className, title: document.getElementById("feedbackTitle").innerText, expl: document.getElementById("feedbackExpl").innerText.replace(/\s+/g, " ").trim(), answered: !!qStates[currentIndex].answer, isCorrect: qStates[currentIndex].answer && qStates[currentIndex].answer.isCorrect }));
      this.answers.push({ ...q, given, intendedRight: right, ...used, feedback: fb });
      await this.advance(15000);
      const after = await this.page.evaluate(() => (nextBtn.hidden ? "no-next" : "next"));
      if (after !== "next") throw new Error("Next not shown after answering " + q.id + " " + JSON.stringify(fb));
      if (t.keys) await this.page.keyboard.press("Enter"); else await this.click("#nextBtn");
      if (await this.page.evaluate(() => !document.getElementById("results").hidden)) break;
    }
    await this.waitScreen("results");
    return this.step(name + ": results");
  }
  async toDashboard(name) {
    await this.click("#menuBtn");
    await this.waitScreen("landing");
    return this.step(name);
  }

  // ── Full test ──
  // Starts (or resumes) the test and plays every module through the UI.
  // timeUpModule: module (0-3) left to run out of time half way through;
  // leaveAndResumeIn: module (0-3) left for the dashboard and resumed.
  async playTest(name, { timeUpModule = -1, leaveAndResumeIn = -1, onModule = null, onReport = null } = {}) {
    for (let m = 0; m < 8; m++) {
      const screen = await this.page.evaluate(() => ["testIntro", "testBreak", "testReport"].find(id => !document.getElementById(id).hidden) || null);
      if (screen === "testReport") break;
      if (screen === "testBreak") {
        await this.step(name + ": break");
        await this.advance(3 * MIN);
        await this.step(name + ": break after 3 minutes");
        await this.click("#tbResume");
        await this.waitScreen("testIntro");
        continue;
      }
      await this.step(name + ": intro");
      await this.click("#tiStart");
      await this.waitScreen("quiz");
      const mod = await this.page.evaluate(() => ({ k: fullTest.mod, section: fullTest.modules[fullTest.mod].section, n: fullTest.modules[fullTest.mod].n, tier: fullTest.modules[fullTest.mod].tier, ids: fullTest.modules[fullTest.mod].ids, limitMs: fullTest.modules[fullTest.mod].limitMs, count: currentQuestions.length }));
      await this.step(name + `: module ${mod.k + 1} first question`, { module: mod });
      if (onModule) await onModule(mod);
      const per = Math.floor(mod.limitMs * 0.7 / mod.count / 1000) * 1000;
      for (let i = 0; i < mod.count; i++) {
        const q = await this.page.evaluate(pageQuestion);
        const right = this.decide(q);
        const rec = { ...q, intendedRight: right };
        if (i % 9 === 4) { await this.click("#flagBtn"); rec.flag = true; }
        if (q.spr) {
          rec.given = right ? q.answers[0] : await this.wrongSpr();
          await this.typeSpr(rec.given);
        } else {
          if (i % 11 === 6) {
            await this.click("#strikeModeBtn");
            await this.click(`#options .strike-btn[data-idx="${(q.correct + 2) % 4}"]`);
            await this.click("#strikeModeBtn");
            rec.struck = (q.correct + 2) % 4;
          }
          let pick = right ? q.correct : (q.correct + 1) % q.n;
          rec.given = pick;
          if (i % 7 === 3) await this.page.keyboard.press("abcd"[pick]); else await this.click(`#options .option[data-idx="${pick}"]`);
        }
        // Skip a question now and then (left unanswered).
        if (i === mod.count - 2 && mod.k === 1) { rec.skipped = true; rec.given = null; await this.page.evaluate((spr) => { if (spr) { const el = document.getElementById("sprInput"); el.value = ""; el.dispatchEvent(new Event("input", { bubbles: true })); } else { qStates[currentIndex].selected = null; selectedIdx = null; syncOptions(); saveTestProgress(); } }, q.spr); }
        if (mod.k === timeUpModule && i === Math.floor(mod.count / 2)) {
          this.answers.push(rec);
          await this.step(name + `: module ${mod.k + 1} half way`);
          await this.advance(mod.limitMs);   // the clock runs out: submitted automatically
          break;
        }
        if (mod.k === leaveAndResumeIn && i === 5) {
          this.answers.push(rec);
          await this.advance(per);
          // Back to the dashboard mid-module (saved), then resume.
          await this.click("#backBtn");
          await this.waitScreen("landing");
          await this.step(name + `: left module ${mod.k + 1} mid-way`);
          await this.advance(20 * MIN);
          await this.click("#ftResumeBtn");
          await this.waitScreen("testIntro");
          await this.step(name + `: resume intro`);
          await this.click("#tiStart");
          await this.waitScreen("quiz");
          await this.click("#testNextBtn");
          continue;
        }
        this.answers.push(rec);
        await this.advance(per);
        await this.click("#testNextBtn");
      }
      const where = await this.page.evaluate(() => ["moduleReview", "testIntro", "testBreak", "testReport"].find(id => !document.getElementById(id).hidden));
      if (where === "moduleReview") {
        await this.step(name + `: module ${mod.k + 1} review page`);
        await this.click("#mrSubmit");
      }
      await this.page.waitForFunction(() => ["testIntro", "testBreak", "testReport"].some(id => !document.getElementById(id).hidden), { timeout: 60000 });
    }
    await this.waitScreen("testReport");
    if (onReport) await onReport();
    // Open every module's question review.
    await this.page.evaluate(() => document.querySelectorAll(".tr-module").forEach(d => { d.open = true; }));
    await this.page.waitForFunction(() => !document.querySelector(".tr-module .tr-loading"), { timeout: 60000 });
    await this.step(name + ": score report");
    await this.click("#trMenu");
    await this.waitScreen("landing");
    return this.step(name + ": dashboard after test");
  }

  // ── Dialogs ──
  async settings(name, { theme, fontSize, grade, test, target, date } = {}) {
    await this.click("#settingsBtn");
    await this.page.waitForFunction(() => document.getElementById("settingsDialog").open);
    await this.step(name + ": settings open");
    const p = this.page;
    if (theme) await this.click(`#settingsForm input[name="theme"][value="${theme}"]`);
    if (fontSize) await this.click(`#settingsForm input[name="fontSize"][value="${fontSize}"]`);
    if (grade) await p.select("#settingsGrade", String(grade));
    if (test) await p.select("#settingsTest", test);
    if (date) await p.evaluate((d) => { const el = document.getElementById("settingsDate"); el.value = d; el.dispatchEvent(new Event("change", { bubbles: true })); }, date);
    if (target) { await p.click("#settingsTarget", { clickCount: 3 }); await p.type("#settingsTarget", String(target)); }
    if (grade || test || target || date) await this.click("#settingsForm button[type=submit]");
    await this.step(name + ": settings changed");
    await this.click("#settingsClose");
    return this.step(name + ": dashboard after settings");
  }
  async goal(name, { type, amount, days }) {
    await this.click("#goalEditPlan");
    await this.page.waitForFunction(() => document.getElementById("goalDialog").open);
    await this.page.evaluate((type, amount, days) => {
      const f = document.getElementById("goalForm");
      const r = f.querySelector(`input[name="goalType"][value="${type}"]`);
      if (!r.checked) r.click();
      if (amount) { goalAmount.value = String(amount); }
      if (days) f.querySelectorAll('input[name="studyDay"]').forEach(i => { if (i.checked !== days.includes(Number(i.value))) i.click(); });
    }, type, amount, days);
    await this.step(name + ": goal dialog");
    await this.click("#goalForm button[type=submit]");
    return this.step(name + ": dashboard after goal");
  }
  async badges(name) {
    await this.click("#badgesBtn");
    await this.step(name + ": badges");
    await this.click("#badgesClose");
  }
  async planTask(name, tools) {
    const id = await this.page.evaluate(() => { const b = document.querySelector("#planTasks .plan-task:not(.done) [data-plan-task]"); return b ? b.dataset.planTask : null; });
    if (!id) return this.step(name + ": no open plan task");
    await this.click(`[data-plan-task="${id}"]`);
    await this.page.waitForFunction(() => ["quiz", "testIntro"].some(n => !document.getElementById(n).hidden), { timeout: 60000 });
    if (await this.page.evaluate(() => !document.getElementById("testIntro").hidden)) return this.playTest(name + " (plan test)");
    await this.playSet(name + ` (${id})`, tools);
    return this.toDashboard(name + ": dashboard");
  }
  async dueReview(name) {
    if (await this.page.evaluate(() => !document.getElementById("mbReviewDue"))) return this.step(name + ": nothing due");
    await this.click("#mbReviewDue");
    await this.waitScreen("quiz");
    await this.playSet(name);
    return this.toDashboard(name + ": dashboard");
  }
  async topicReview(name) {
    await this.click("#mbTopicList .mb-topic");
    await this.waitScreen("quiz");
    await this.playSet(name);
    return this.toDashboard(name + ": dashboard");
  }
  async nextDay(name, n = 1) {
    await this.s.nextDay(n);
    await this.waitApp();
    return this.step(name);
  }
  async finish() {
    const errors = this.s.errors.slice(), external = this.s.external.slice();
    await this.s.close();
    return { steps: this.steps, errors, external };
  }
}

// Ready-made tool patterns for a practice set.
const TOOLS = {
  plain: {},
  all: { 0: { hint: true }, 1: { strike: true }, 2: { flag: true, navigator: true }, 3: { keys: true }, 4: { hint: true, strike: true } },
  keys: { 0: { keys: true }, 1: { keys: true }, 2: { keys: true }, 3: { keys: true }, 4: { keys: true } },
};

// ── The sessions ──
const SESSIONS = {
  // Grade 8, PSAT 8/9 (from the grade), date and target. Every section and
  // difficulty, typed answers, tools, mixed set, plan task, spaced review over
  // four days, goal change, badges, settings.
  async "g8-psat89"() {
    const d = new Driver("g8-psat89", { ability: { easy: 0.8, medium: 0.6, hard: 0.35 } });
    await d.start();
    await d.onboard({ grade: 8, date: "2026-05-20", target: 1000 });
    const diffs = ["auto", "mixed", "medium", "hard"];   // no "easy" since the difficulty floor (owner, 2026-11-20)
    for (const [k, diff] of diffs.entries()) {
      await d.practice("rw", { difficulty: diff, length: 5 });
      await d.playSet(`rw ${diff}`, k === 0 ? TOOLS.all : k === 1 ? TOOLS.keys : TOOLS.plain);
      await d.toDashboard(`dashboard after rw ${diff}`);
    }
    for (const [k, diff] of diffs.entries()) {
      await d.practice("math", { difficulty: diff, length: k === 0 ? 10 : 5 });
      await d.playSet(`math ${diff}`, k === 0 ? TOOLS.all : TOOLS.plain);
      await d.toDashboard(`dashboard after math ${diff}`);
    }
    await d.practice("mixed", { difficulty: "auto", length: 10 });
    await d.playSet("mixed auto");
    await d.toDashboard("dashboard after mixed");
    await d.practice("rw", { difficulty: "auto", length: 5, topics: ["vocabulary", "transitions"] });
    await d.playSet("rw topics");
    await d.toDashboard("dashboard after rw topics");
    await d.badges("day 1");
    await d.nextDay("day 2 open");
    await d.dueReview("day 2 spaced review");
    await d.planTask("day 2 plan", TOOLS.plain);
    await d.planTask("day 2 plan 2", TOOLS.plain);
    await d.goal("day 2", { type: "minutes", amount: 20, days: [1, 2, 3, 4, 5, 6] });
    await d.nextDay("day 3 open");
    await d.card("math");
    await d.playSet("day 3 math card");
    await d.toDashboard("day 3 dashboard");
    await d.topicReview("day 3 topic review");
    await d.nextDay("day 6 open (missed days)", 3);
    await d.dueReview("day 6 spaced review");
    await d.badges("day 6");
    await d.settings("day 6", { theme: "dark", fontSize: "l" });
    await d.settings("day 6 goal", { target: 1100, date: "2026-04-25" });
    return d.finish();
  },

  // Grade 10, PSAT/NMSQT (from the grade). A full adaptive test (both
  // modules of both sections, break, review pages, leaving and resuming), the
  // score report, then practice and the plan the next day.
  async "g10-psat-test"() {
    const d = new Driver("g10-psat-test", { ability: { easy: 0.9, medium: 0.75, hard: 0.55 } });
    await d.start();
    await d.onboard({ grade: 10, date: "2026-10-14", target: 1200 });
    await d.card("rw");
    await d.playSet("rw card", TOOLS.all);
    await d.toDashboard("dashboard after rw card");
    await d.click("#ftStart");
    await d.waitScreen("testIntro");
    await d.playTest("full test", { leaveAndResumeIn: 0 });
    await d.badges("after test");
    await d.nextDay("day 2 open");
    await d.dueReview("day 2 spaced review");
    await d.planTask("day 2 plan", TOOLS.plain);
    await d.card("math");
    await d.playSet("day 2 math card", TOOLS.all);
    await d.toDashboard("day 2 dashboard");
    return d.finish();
  },

  // Grade 12: target typed first, then the SAT chosen by hand (the target is
  // converted). A weaker student: Module 2 routes easier; Math Module 2 runs
  // out of time. Several days of practice for the chart and the streak.
  async "g12-sat-weak"() {
    const d = new Driver("g12-sat-weak", { ability: { easy: 0.55, medium: 0.35, hard: 0.2 } });
    await d.start();
    await d.onboard({ grade: 12, test: "sat", target: 1000, targetFirst: true, date: "2026-03-28" });
    for (let day = 1; day <= 4; day++) {
      if (day > 1) await d.nextDay(`day ${day} open`);
      await d.card(day % 2 ? "rw" : "math");
      await d.playSet(`day ${day} card`, day === 1 ? TOOLS.all : TOOLS.plain);
      await d.toDashboard(`day ${day} dashboard`);
      await d.card("mixed");
      await d.playSet(`day ${day} mixed`);
      await d.toDashboard(`day ${day} dashboard 2`);
    }
    await d.click("#ftStart");
    await d.waitScreen("testIntro");
    await d.playTest("full test", { timeUpModule: 3 });
    await d.settings("after test", { test: "psat" });
    await d.nextDay("day 5 open");
    await d.dueReview("day 5 spaced review");
    return d.finish();
  },

  // Grade 11 skips onboarding without a grade: the dashboard asks for it, and
  // offers the SAT for grade 11. A plan task and a goal in questions.
  async "g11-skip"() {
    const d = new Driver("g11-skip", { autologin: "11" });
    await d.start();
    await d.onboard({ skip: true });
    await d.click('.gp-grade[data-grade="11"]');
    await d.step("grade prompt answered");
    await d.click("#gradeOfferSwitch");
    await d.step("switched to the SAT");
    await d.planTask("plan", TOOLS.all);
    await d.goal("goal", { type: "questions", amount: 40 });
    await d.practice("math", { difficulty: "hard", length: 20 });
    await d.playSet("math hard 20");
    await d.toDashboard("dashboard after math hard 20");
    return d.finish();
  },
};

module.exports = { Driver, SESSIONS, TOOLS };
