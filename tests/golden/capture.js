// Golden master: what a step records, read from the page.
//
// Everything here only reads (no app function that writes is called), except
// that a capture first lets the sync engine finish a sync (engine.syncNow, as
// the app itself does after every change), so the localStorage snapshot and
// the server's sync digest are never caught half way through a sync.

// In the page. Returns { ls, digest, view, model }.
async function pageCapture() {
  const txt = (sel) => {
    const el = document.querySelector(sel);
    if (!el || el.closest("[hidden]")) return null;
    return (el.innerText || "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  };
  const html = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    return el.outerHTML.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
  };
  const safe = (f) => { try { const v = f(); return v === undefined ? null : v; } catch (e) { return "<error: " + e.message + ">"; } };

  // Let any sync in flight finish (and run one), then read the server's digest.
  let digest = null, serverKeys = null;
  const acct = self.SATPREP_ACCOUNT;
  if (acct && acct.engine) {
    try { await acct.engine.syncNow(); } catch (_) {}
    try {
      const rows = await acct.backend.loadProgress();
      const list = Array.isArray(rows) ? rows : (rows && rows.rows) || [];
      serverKeys = list.map(r => r.key).sort();
      const d = list.find(r => r.key === "_digest");
      digest = d ? d.value : null;
    } catch (e) { digest = "<error: " + e.message + ">"; }
  }

  const ls = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    const v = localStorage.getItem(k);
    try { ls[k] = JSON.parse(v); } catch (_) { ls[k] = v; }
  }

  const screens = [...document.querySelectorAll("main .screen")].filter(s => !s.hidden).map(s => s.id);
  const dialogs = [...document.querySelectorAll("dialog[open]")].map(d => d.id);
  const on = (id) => screens.includes(id);
  const view = { screens, dialogs, theme: document.documentElement.dataset.theme, fontSize: document.documentElement.dataset.fontSize };
  if (on("landing")) {
    Object.assign(view, {
      goal: txt("#goalCard"), today: txt("#todayCard"), skillLevel: txt("#skillLevel"),
      gradePrompt: txt("#gradePrompt"), fullTest: txt("#fullTest"), mistakeBank: txt("#mistakeBank"), status: txt("#statusTitle"),
      streak: txt("#streakText"), goalText: txt("#goalText"), studyTimer: txt("#studyTimerValue"),
      chartSvg: html("#progressSvg"), chartTable: txt("#chartTable"), chartDesc: txt("#chartDesc"), chartEmpty: txt("#chartEmpty"),
      setup: [...document.querySelectorAll(".section-card")].map(c => (c.innerText || "").replace(/\s+/g, " ").trim()),
    });
  }
  if (on("results")) Object.assign(view, { result: txt("#results .result-summary"), score: txt("#scoreCorrect") + "/" + txt("#scoreTotal") + " " + txt("#scorePct"), estimate: txt("#psatBlock"), session: txt("#sessionBlock"), insights: txt("#insightsBlock"), review: (document.getElementById("reviewList").textContent || "").replace(/\s+/g, " ").trim() });
  if (on("testReport")) Object.assign(view, { report: txt("#testReport") });
  if (on("testIntro")) Object.assign(view, { intro: txt("#testIntro") });
  if (on("testBreak")) Object.assign(view, { break: txt("#testBreak") });
  if (on("moduleReview")) Object.assign(view, { moduleReview: txt("#moduleReview") });
  if (on("quiz")) Object.assign(view, { quizHead: txt("#sectionLabel"), question: txt("#questionCard"), feedback: txt("#feedback") });
  for (const d of dialogs) view["dialog:" + d] = txt("#" + d);

  const model = {
    skillLevels: safe(() => skillLevels()),
    levelEstimate: safe(() => levelEstimate()),
    planState: safe(() => { const s = planState(); delete s.sectionTopics; delete s.sectionNames; delete s.topicNames; return s; }),
    // The test in progress is in localStorage (sat-prep-fulltest); here only where it is.
    test: safe(() => (fullTest ? { stage: fullTest.stage, mod: fullTest.mod, note: fullTest.note, tiers: fullTest.modules.map(m => m.tier) } : null)),
    session: safe(() => {
      const r = sessionStats.responses, t = currentTest();
      const est = (list) => (list.length ? IRT.practiceEstimate(list, t) : null);
      return { answered: sessionStats.totalAnswered, correct: sessionStats.totalCorrect, rw: est(r.rw), math: est(r.math) };
    }),
    set: safe(() => (currentQuestions.length ? { section: currentSection, ids: currentQuestions.map(q => q._id), index: currentIndex } : null)),
  };
  return { ls, digest, serverKeys, view, model };
}

// A question on screen, for the answer log.
async function pageQuestion() {
  const q = currentQuestions[currentIndex];
  return { i: currentIndex, id: q._id, topic: q._topic, diff: q._difficulty, spr: !!q._spr, n: q._spr ? 0 : q.options.length,
    correct: q._spr ? null : q.correct, answers: q._spr ? q.answers : null, params: (() => { try { return IRT.itemParams(q); } catch (_) { return null; } })() };
}

module.exports = { pageCapture, pageQuestion };
