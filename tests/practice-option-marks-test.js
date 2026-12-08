#!/usr/bin/env node
/*
 * Past-paper questions whose key accepts more than one option (pyq
 * optionMarks, e.g. MSCE's "2 OR 3" as [0, 2, 2, 0], UPSC's "C or D"):
 * practice calls every full-marks option right (tester, 2026-12-08: picking the
 * second accepted option said "Not quite. +2 marks", results said Right 0 /
 * Accuracy 0% and the question went to the weak spots, because right/wrong
 * came from picked === q.correct while the marks came from optionMarks).
 *
 *   node tests/practice-option-marks-test.js          Node checks, then the browser
 *   node tests/practice-option-marks-test.js node     Node checks only
 *
 * Node (core/qtypes.js, core/scoring.js, core/pyq.js in a VM, every shipped
 * chunk of msse-4, msse-7, mpsc-pre and upsc-pre):
 *   - for every optionMarks item and every option: QTYPES.result, the type's
 *     score and scoreSaved say "right" exactly when SCORING.marks says
 *     "correct" (full marks); a graded option below the top (MPSC's 1.5 of
 *     2.5) stays partly right, not right;
 *   - the review options tag every full-marks option "correct answer" and the
 *     picked one isn't marked wrong; rightAnswer names them all;
 *   - two-answer items (old Class 8, mcq-multi) keep their marking: both right
 *     +2, only one of them 0 and not right;
 *   - an ordinary item (no optionMarks) is right only for its key.
 * Browser (a Render-like build, tests/route-server.js, port OPTION_MARKS_PORT,
 * default 5697; signed in with the mock backend): msse-4 and msse-7, in
 * Marathi and in English, a practice set of one such question
 * (RUNNER.start({ ids })), the second accepted option picked: the feedback is
 * "correct" with +2 marks, both accepted options show as correct and none as
 * wrong, the results count it right (accuracy 100%), the review lists it as
 * right with both options tagged, and it isn't put in the weak spots.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.OPTION_MARKS_PORT || 5697);
const NODE_ONLY = process.argv[2] === "node";
const PACKS = ["msse-4", "msse-7", "mpsc-pre", "upsc-pre"];
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

function realm() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", ...PACKS.map(id => "packs/" + id + "/pack.js")]) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  ctx.QTYPES.ui({ mathHtml: (s) => String(s), escapeHtml: (s) => String(s), rationaleText: () => "", guideFor: () => "", testMode: () => false, BLANK: "_____" });
  return ctx;
}
function questionsOf(ctx, id) {
  const st = ctx.LOADER.forPack(id);
  const out = [];
  for (const c of st.manifest.chunks) out.push(...st.expand(c.id, JSON.parse(read(st.dir + c.file))).questions);
  return out;
}
const packJson = (id) => JSON.parse(read("packs/" + id + "/pack.json"));
// The section's base scheme for a question: the pack's single-answer marking (as core/runner.js
// sectionFor picks it for these items), or its multi-correct one for mcq-multi.
function baseScheme(pj, q) {
  const m = pj.marking || {};
  const multi = Object.keys(m).find(k => typeof m[k].full === "number");
  const single = Object.keys(m).find(k => typeof m[k].correct === "number");
  return (q.qtype === "mcq-multi" && multi ? m[multi] : m[single]) || { correct: 1, wrong: 0, blank: 0 };
}

function nodeChecks() {
  const ctx = realm();
  const Q = ctx.QTYPES, S = ctx.SCORING, P = ctx.PYQ;
  const bad = [], badReview = [], badPlain = [];
  let items = 0, multiAccept = 0, graded = 0, plain = 0;
  const twoAccepted = {};
  for (const id of PACKS) {
    const pj = packJson(id);
    const qs = questionsOf(ctx, id);
    twoAccepted[id] = 0;
    for (const q of qs) {
      const t = Q.of(q);
      if (q.qtype === "mcq-multi" || !Array.isArray(q.options)) continue;
      const scheme = P.schemeFor(q, baseScheme(pj, q));
      const om = q._pyq && q._pyq.optionMarks;
      if (!om) {
        // Ordinary items (a sample): right only for the key.
        if (plain++ % 25) continue;
        for (let i = 0; i < q.options.length; i++) {
          const r = Q.result(q, { picked: i });
          if (r.correct !== (i === q.correct) || t.scoreSaved(q, i) !== (i === q.correct)) badPlain.push(q._id + " option " + i);
        }
        continue;
      }
      items++;
      const top = Math.max(...om);
      const full = om.map((m, i) => (m >= top || i === q.correct ? i : -1)).filter(i => i >= 0);
      if (full.length > 1) { multiAccept++; twoAccepted[id]++; }
      if (om.some(m => m > 0 && m < top)) graded++;
      for (let i = 0; i < q.options.length; i++) {
        const r = Q.result(q, { picked: i });
        const m = S.marks(r, scheme);
        const right = m.kind === "correct";
        if (r.correct !== right || t.score(q, { picked: i }) !== right || t.scoreSaved(q, i) !== right || right !== full.includes(i)) {
          bad.push({ id: q._id, om, key: q.correct, option: i, result: r.correct, score: t.score(q, { picked: i }), saved: t.scoreSaved(q, i), kind: m.kind, marks: m.marks });
        }
      }
      // The review of the second accepted option (or the key's own when only one is accepted).
      const picked = full.find(i => i !== q.correct);
      if (picked !== undefined) {
        const rec = Object.assign({}, q, Q.recordExtra(q) || {}, { picked, response: null, isCorrect: true });
        const html = t.reviewOptionsHtml(rec);
        const tagged = (html.match(/class="detail-option correct"/g) || []).length;
        const right = String(t.rightAnswer(rec));
        if (tagged !== full.length || /detail-option[^"]*wrong/.test(html) || !full.every(i => right.includes(String(q.options[i])))) {
          badReview.push({ id: q._id, full, tagged, right: right.slice(0, 80) });
        }
      }
    }
  }
  info(items + " optionMarks item(s) shipped; " + multiAccept + " with more than one full-marks option (" + Object.entries(twoAccepted).map(([k, v]) => k + " " + v).join(", ") + "), " + graded + " with graded options");
  check(items > 0 && multiAccept > 0, "content: there are optionMarks items with more than one full-marks option to test", { items, multiAccept });
  check(bad.length === 0, "every option of every optionMarks item: result, score and scoreSaved say right exactly when SCORING.marks gives full marks (graded options below the top stay not right)", bad.slice(0, 6));
  check(badReview.length === 0, "review options: every full-marks option is tagged correct, the picked accepted one isn't marked wrong, rightAnswer names them all", badReview.slice(0, 6));
  check(plain > 0 && badPlain.length === 0, "ordinary items (no optionMarks): right only for the key", badPlain.slice(0, 6));

  // Two-answer items (old Class 8, mcq-multi, msse-pss-two-correct): unchanged.
  const pj7 = packJson("msse-7");
  const multis = questionsOf(ctx, "msse-7").filter(q => q.qtype === "mcq-multi" && Array.isArray(q.correct) && q.correct.length === 2);
  const badMulti = [];
  for (const q of multis) {
    const scheme = P.schemeFor(q, baseScheme(pj7, q));
    const both = Q.result(q, { picked: q.correct.slice() }), one = Q.result(q, { picked: [q.correct[0]] });
    const mb = S.marks(both, scheme), mo = S.marks(one, scheme);
    if (!both.correct || mb.marks !== 2 || mb.kind !== "correct" || one.correct || mo.marks !== 0 || mo.kind === "correct") badMulti.push({ id: q._id, both: mb, one: mo });
  }
  check(multis.length > 0 && badMulti.length === 0, `two-answer items (${multis.length}): both right +2 and right; only one of them 0 and not right (unchanged)`, badMulti.slice(0, 4));
}

// ── Browser ──
async function openPack(browser, base, id, lang, errors) {
  // browser.newPage (not a new context): tests/lib.js puts the mock sign-in on its pages.
  const page = await browser.newPage();
  const ctx = { close: () => page.close() };
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  return { ctx, page };
}
// Practice-servable items of this pack with two or more full-marks options, by trying them in a set.
async function startOne(page, id) {
  return page.evaluate(async (pid) => {
    const p = RUNNER.pack();
    const C = RUNNER.ctxFor(p);
    const all = await C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)));
    const cands = all.filter(q => q._pyq && Array.isArray(q._pyq.optionMarks) && q.qtype !== "mcq-multi" && q._levels && q._levels[pid] &&
      q._pyq.optionMarks.filter(m => m >= Math.max(...q._pyq.optionMarks)).length >= 2 && PYQ.inPractice(p, q)).map(q => q._id);
    for (const qid of cands) {
      await RUNNER.start({ ids: [qid], label: "Option marks" });
      for (let i = 0; i < 100 && !(RUNNER.state() && RUNNER.state().questions); i++) await new Promise(r => setTimeout(r, 50));
      const r = RUNNER.state();
      if (r && r.questions && r.questions.length === 1 && r.questions[0]._id === qid) {
        const q = r.questions[0], om = q._pyq.optionMarks, top = Math.max(...om);
        const full = om.map((m, i) => (m >= top ? i : -1)).filter(i => i >= 0);
        return { id: qid, key: q.correct, full, bank: q._bank, candidates: cands.length };
      }
    }
    return { id: null, candidates: cands.length };
  }, id);
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    for (const id of ["msse-4", "msse-7"]) for (const lang of ["mr", "en"]) {
      const { ctx, page } = await openPack(browser, base, id, lang, errors);
      const one = await startOne(page, id);
      check(!!one.id, `${id} ${lang}: a practice set serves an item whose key accepts two options (${one.candidates} servable)`, one);
      if (!one.id) { await ctx.close(); continue; }
      const second = one.full.find(i => i !== one.key);
      await page.waitForSelector(`#pfOptions .option[data-idx="${second}"]`, { visible: true, timeout: 10000 });
      await page.click(`#pfOptions .option[data-idx="${second}"]`);
      await page.click("#pfSubmit");
      await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
      const fb = await page.evaluate((full) => {
        const f = document.getElementById("pfFeedback");
        const opts = [...document.querySelectorAll("#pfOptions .option")];
        return {
          cls: f.className, title: document.getElementById("pfFeedbackTitle").textContent,
          marks: (document.querySelector("#pfFeedbackTitle .pf-marks") || {}).className || "",
          correct: opts.map((b, i) => (b.classList.contains("correct") ? i : -1)).filter(i => i >= 0),
          wrong: opts.filter(b => b.classList.contains("wrong")).length,
          answer: (() => { const a = RUNNER.state().states[0].answer; return { isCorrect: a.isCorrect, marks: a.marks, kind: a.kind }; })(),
          full,
        };
      }, one.full);
      const titleOk = lang === "mr" ? /^बरोबर!/.test(fb.title) : /^Correct!/.test(fb.title);
      check(/\bcorrect\b/.test(fb.cls) && titleOk && /pf-marks-correct/.test(fb.marks) && fb.answer.isCorrect && fb.answer.marks === 2 && fb.answer.kind === "correct",
        `${id} ${lang}: picking the second accepted option (${second + 1} of ${one.full.map(i => i + 1).join("/")}) says correct with +2 marks`, fb);
      check(JSON.stringify(fb.correct) === JSON.stringify(one.full) && fb.wrong === 0, `${id} ${lang}: both accepted options show as correct, none as wrong`, fb);
      await page.click("#pfNext");
      await page.waitForFunction(() => { const s = document.getElementById("pfResults"); return s && !s.hidden && document.getElementById("pfResAcc"); }, { timeout: 15000 });
      const res = await page.evaluate((qid, bank) => {
        const acc = document.querySelector("#pfResAcc dd").textContent;
        const item = document.querySelector("#pfReview .pf-review-item");
        const weak = Object.keys(localStorage).filter(k => /mistakes/.test(k)).some(k => { try { return Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem(k)) || {}, qid); } catch (_) { return false; } });
        return { acc, cls: item ? item.className : "", tagged: item ? item.querySelectorAll(".detail-option.correct").length : 0, wrongTag: item ? item.querySelectorAll(".detail-option.wrong").length : 0, weak };
      }, one.id, one.bank);
      check(/^(100|१००)%$/.test(res.acc.trim()), `${id} ${lang}: results count it right (accuracy ${res.acc})`, res);
      check(/pf-correct/.test(res.cls) && res.tagged === one.full.length && res.wrongTag === 0, `${id} ${lang}: the review lists it as right, every accepted option tagged correct`, res);
      check(!res.weak, `${id} ${lang}: it isn't put in the weak spots`, res);
      await ctx.close();
    }
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
