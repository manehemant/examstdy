#!/usr/bin/env node
/*
 * The scholarship packs' practice screen in Marathi, the past-paper hint, and
 * the practice bar at phone widths (tester findings on 36f0d00b, 2026-12-08):
 *
 *   node tests/practice-marathi-test.js          Node checks, then the browser
 *   node tests/practice-marathi-test.js node     Node checks only
 *
 * Node:
 *   - core/strings.js has the new practice-screen entries in both languages;
 *     the reserved-papers hint names papers ({list}), not a bare year;
 *   - PYQ.labelFor (core/pyq.js in a VM, I18N stubbed): an old-format msse-4
 *     question's source line is all Marathi in Marathi (no Latin letters or
 *     digits: "पूर्व उच्च प्राथमिक इ. ५ वी २०२३, पेपर १ (...), प्रश्न १२") and
 *     unchanged in English ("PUP Class 5 2023, Paper 1 (...), Q12"); UPSC's
 *     stays English with Latin digits whatever the page's language.
 * Browser (a Render-like build, tests/route-server.js, port PRACTICE_MR_PORT,
 * default 5698; signed in with the mock backend):
 *   - finding 2: the "Practise by topic" hint names the kept papers by exam
 *     (April 2026 PSE / UPS), never "Questions from 2026", in English and
 *     Marathi; and it is true: a 2026 old-format question may be served in
 *     practice, a 2026 PSE/UPS one may not;
 *   - finding 4: in Marathi, a two-answer item (msse-7) and an accepted-two
 *     item: no "Correct answers", "right answers chosen", "Report a problem",
 *     "Why the other choices", Latin source line, "Press", "Cross out",
 *     "crossed out", "Shared passage" or "at your level" anywhere on the screen
 *     (text, titles, aria-labels, screen-reader text); the Marathi words are
 *     there; in English the same screen keeps its English, and numbered choices
 *     say "Press 1", not "Press 1 or 1";
 *   - finding 3: the practice bar at 360, 375 and 430 px, Marathi and English,
 *     msse-4 and NEET: "ExamStdy" is whole inside its link and the logo is
 *     square (not squeezed); no sideways scroll.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PRACTICE_MR_PORT || 5698);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const DEVA = "०१२३४५६७८९";
const LEFTOVERS = [/Correct answers?/, /right answers? chosen/, /Report a problem/, /Why the other choices/, /\bPress\b/, /Cross out/, /crossed out/, /Shared passage/, /at your level/, /your choice/, /Notes on the choices/];

function nodeChecks() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  const S = ctx.I18N_STRINGS;
  const keys = ["q.press", "q.pressOr", "q.struck", "q.crossChoice", "q.uncrossChoice", "q.correctAnswer", "q.correctAnswers", "q.rightOf", "q.rightOf1", "q.and", "q.whyWrong", "q.yourAnswerTag", "eh.autoIn", "q.report", "common.passage"];
  check(keys.every(k => S[k] && S[k].en && S[k].mr && /[ऀ-ॿ]/.test(S[k].mr)), "strings: the practice screen's entries have English and Marathi", keys.filter(k => !(S[k] && S[k].mr)));
  check(/Questions from the \{list\} papers are kept/.test(S["pyq.hintReserved"].en) && /\{list\}/.test(S["pyq.hintReserved"].mr) && !/\{year\}/.test(S["pyq.hintReserved"].en + S["pyq.hintReserved"].mr),
    "strings: the reserved-papers hint names the papers ({list}), not a bare year", S["pyq.hintReserved"].en.slice(0, 220));

  // PYQ.labelFor in each language (core/exam-packs.js text() reads I18N.lang()).
  let lang = "en";
  ctx.I18N = { lang: () => lang, num: (n) => String(n).replace(/\d/g, d => DEVA[d]), t: (k) => (S[k] ? S[k][lang] : k) };
  for (const f of ["core/exam-packs.js", "core/loader.js", "core/pyq.js", "packs/msse-4/pack.js", "packs/upsc-pre/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const p4 = ctx.EXAM_PACKS.get("msse-4"), pu = ctx.EXAM_PACKS.get("upsc-pre");
  const q = { _pyq: { exam: "MSCE PUP Class 5", year: 2023, paper: "Paper 1", n: 12 } };
  const qu = { _pyq: { exam: "UPSC CSE Prelims", year: 2019, paper: "gs1", n: 34 } };
  const en = ctx.PYQ.labelFor(q, p4), enU = ctx.PYQ.labelFor(qu, pu);
  lang = "mr";
  const mr = ctx.PYQ.labelFor(q, p4), mrU = ctx.PYQ.labelFor(qu, pu);
  info("labels: " + en + " | " + mr + " | " + enU + " | " + mrU);
  check(en === "PUP Class 5 2023, Paper 1 (First language and Mathematics), Q12", "English source line unchanged: " + en);
  check(/[ऀ-ॿ]/.test(mr) && !/[A-Za-z0-9]/.test(mr) && mr.includes("२०२३") && mr.includes("१२"), "Marathi source line has no English words or Latin digits: " + mr);
  check(enU === mrU && /\b2019\b/.test(mrU) && /Q34$/.test(mrU), "UPSC's source line stays as it was in either language: " + mrU);
}

// ── Browser ──
async function openPack(browser, base, id, lang, vp, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { localStorage.setItem("examstdy.lang", lang); } catch (_) {} }, lang);
  await page.setViewport(vp);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 6000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  return page;
}

// Every text, title, aria-label and screen-reader text of the practice screen.
const screenWords = (page) => page.evaluate(() => {
  const root = document.getElementById("pfQuiz");
  const out = [root.innerText, root.textContent];
  for (const el of root.querySelectorAll("[title],[aria-label]")) out.push(el.getAttribute("title") || "", el.getAttribute("aria-label") || "");
  return out.join(" \n ");
});

async function hintChecks(browser, base, errors) {
  for (const [id, kept, old] of [["msse-4", "MSCE PSE Class 4", "MSCE PUP Class 5"], ["msse-7", "MSCE UPS Class 7", "MSCE PSS Class 8"]]) {
    for (const lang of ["en", "mr"]) {
      const page = await openPack(browser, base, id, lang, { width: 1280, height: 900 }, errors);
      await page.waitForSelector("#pyqHome", { timeout: 20000 });
      const r = await page.evaluate((kept, old) => {
        const hint = [...document.querySelectorAll("#pyqHome .hint")].map(h => h.textContent).join(" ");
        const p = RUNNER.pack();
        return { hint, keptServed: PYQ.inPractice(p, { _pyq: { exam: kept, year: 2026, paper: "Paper 1", n: 1 } }), oldServed: PYQ.inPractice(p, { _pyq: { exam: old, year: 2026, paper: "Paper 1", n: 1 } }) };
      }, kept, old);
      const short = id === "msse-4" ? (lang === "mr" ? "२०२६ प्राथमिक इ. ४ थी" : "2026 PSE 4") : (lang === "mr" ? "२०२६ उच्च प्राथमिक इ. ७ वी" : "2026 UPS 7");
      const named = lang === "mr" ? r.hint.includes(short + " च्या प्रश्नपत्रिकांमधील प्रश्न") : r.hint.includes("Questions from the " + short + " papers are kept for the full timed papers.");
      check(named && !/Questions from 2026|२०२६ चे प्रश्न/.test(r.hint), `${id} ${lang}: the past-paper hint names the kept papers by exam (${short}), not the whole year`, r.hint.slice(0, 400));
      check(!r.keptServed && r.oldServed, `${id} ${lang}: and it is true: 2026 old-format questions may be served in practice, the April 2026 ${kept.replace("MSCE ", "")} ones may not`, r);
      await page.close();
    }
  }
}

// A practice set of the given question IDs (the first that are servable), answered: q's second accepted option, or one of two right answers.
async function practiseOne(page, pick) {
  return page.evaluate(async (pick) => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
    const all = await C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)));
    const ok = (q) => q._pyq && q._levels && q._levels[p.id] && PYQ.inPractice(p, q);
    const cands = all.filter(q => ok(q) && (pick === "multi" ? q.qtype === "mcq-multi" && q.correct.length === 2
      : q.qtype !== "mcq-multi" && Array.isArray(q._pyq.optionMarks) && q._pyq.optionMarks.filter(m => m >= Math.max(...q._pyq.optionMarks)).length >= 2));
    for (const q of cands.slice(0, 20)) {
      await RUNNER.start({ ids: [q._id] });
      for (let i = 0; i < 100 && !(RUNNER.state() && RUNNER.state().questions); i++) await new Promise(r => setTimeout(r, 50));
      const r = RUNNER.state();
      if (r && r.questions && r.questions.length === 1) return { id: q._id, key: q.correct, om: q._pyq.optionMarks || null };
    }
    return null;
  }, pick);
}

async function screenChecks(browser, base, errors) {
  for (const lang of ["mr", "en"]) {
    for (const [id, pick] of [["msse-7", "multi"], ["msse-4", "accepted"]]) {
      const page = await openPack(browser, base, id, lang, { width: 1280, height: 900 }, errors);
      const auto = await page.$eval("[data-pf-auto]", b => b.textContent);
      const one = await practiseOne(page, pick);
      check(!!one, `${id} ${lang}: a practice set with a ${pick === "multi" ? "two-answer" : "two-accepted-options"} past question opens`);
      if (!one) { await page.close(); continue; }
      await page.waitForSelector("#pfOptions .option", { visible: true, timeout: 10000 });
      // Cross one out and back (its label switches), then answer.
      const before = await screenWords(page);
      // (The cross-out buttons show only in cross-out mode: clicked from script.)
      const strike = () => page.evaluate(() => { const b = document.querySelector("#pfOptions .strike-btn"); if (b) b.click(); return !!b; });
      const hasStrike = await strike();
      await L.sleep(100);
      const struck = await screenWords(page);
      if (hasStrike) { await strike(); await L.sleep(100); }
      if (pick === "multi") await page.click(`#pfOptions .option[data-idx="${one.key[0]}"]`);
      else { const top = Math.max(...one.om); await page.click(`#pfOptions .option[data-idx="${one.om.findIndex((m, i) => m >= top && i !== one.key)}"]`); }
      await page.click("#pfSubmit");
      await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
      const after = await screenWords(page);
      const all = [before, struck, after, auto].join(" \n ");
      const label = await page.$eval("#pfQuiz .qt-pyq", e => e.textContent).catch(() => "");
      if (lang === "mr") {
        const left = LEFTOVERS.filter(re => re.test(all)).map(String);
        check(left.length === 0, `${id} mr (${pick}): no English left on the practice screen (text, titles, aria-labels, screen-reader text, the Auto set button)`, { left, sample: (all.match(/.{0,40}(Correct answers?|right answers? chosen|Report a problem|Press|Cross out|crossed out|Shared passage|at your level).{0,40}/) || [])[0] });
        check(/[ऀ-ॿ]/.test(label) && !/[A-Za-z0-9]/.test(label), `${id} mr: the source line is all Marathi: ${label}`);
        const want = pick === "multi" ? ["बरोबर उत्तरे", "पैकी", "चूक कळवा", "खोडा"] : ["बरोबर उत्तरे", "चूक कळवा", "खोडा", "दाबा"];
        check(want.every(w => all.includes(w)), `${id} mr: the Marathi words are there (${want.join(", ")})`, want.filter(w => !all.includes(w)));
      } else {
        // (Two-answer items have no cross-out: their choices are toggles.)
        const want = pick === "multi" ? ["Correct answers", "right answer", "Report a problem", "Press A or 1"] : ["Correct answers", "Report a problem", "Cross out choice", "Press 1"];
        check(want.every(w => all.includes(w)) && !/Press (\d) or \1\b/.test(all) && !/[ऀ-ॿ]/.test(label), `${id} en: the screen keeps its English (${want.join(", ")}); numbered choices say "Press 1", not "Press 1 or 1"; the source line is English: ${label}`, want.filter(w => !all.includes(w)));
      }
      await page.close();
    }
  }
}

async function barChecks(browser, base, errors) {
  for (const id of ["msse-4", "neet"]) for (const lang of ["mr", "en"]) for (const w of [360, 375, 430]) {
    const page = await openPack(browser, base, id, lang, { width: w, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, errors);
    await page.click("[data-pf-auto]");
    const shown = await page.waitForFunction(() => { const s = document.getElementById("pfQuiz"); return s && !s.hidden && RUNNER.state() && RUNNER.state().questions; }, { timeout: 30000 }).then(() => true).catch(() => false);
    if (!shown) { check(false, `${id} ${lang} ${w}px: a practice set opens`); await page.close(); continue; }
    await L.sleep(300);
    const r = await page.evaluate(() => {
      const bar = document.querySelector("#pfQuiz .pbar");
      const brand = bar.querySelector(".pbar-brand"), name = brand.querySelector(".brand-name"), mark = brand.querySelector(".brand-mark");
      const b = brand.getBoundingClientRect(), n = name.getBoundingClientRect(), m = mark.getBoundingClientRect();
      const kids = [...bar.children].filter(k => k.getClientRects().length).map(k => k.getBoundingClientRect());
      let overlap = false;
      for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (kids[i].right > kids[j].left + 0.5 && kids[j].right > kids[i].left + 0.5 && kids[i].bottom > kids[j].top && kids[j].bottom > kids[i].top) overlap = true;
      const el = document.scrollingElement || document.documentElement;
      const widths = [...bar.children].filter(k => k.getClientRects().length).map(k => k.className.split(" ").pop() + ":" + Math.round(k.getBoundingClientRect().width));
      return { widths, text: name.textContent, nameRight: Math.round(n.right), brandRight: Math.round(b.right), nameClip: name.scrollWidth > name.clientWidth + 1, markW: Math.round(m.width), markH: Math.round(m.height), overlap, sideways: el.scrollWidth > innerWidth + 0.5, barRight: Math.round(bar.getBoundingClientRect().right), iw: innerWidth };
    });
    check(r.text === "ExamStdy" && r.nameRight <= r.brandRight + 0.5 && !r.nameClip && r.markW >= 24 && Math.abs(r.markW - r.markH) <= 1 && !r.overlap && !r.sideways && r.barRight <= r.iw + 0.5,
      `${id} ${lang} ${w}px: the practice bar shows "ExamStdy" whole inside its link, the logo square (${r.markW}x${r.markH}), nothing overlapping, no sideways scroll`, r);
    await page.close();
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await hintChecks(browser, base, errors);
    await screenChecks(browser, base, errors);
    await barChecks(browser, base, errors);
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
