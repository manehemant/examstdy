#!/usr/bin/env node
/*
 * Several accepted answer sets (key.acceptSets) in the page: practice and a full
 * past paper, in Marathi and in English (unit checks: tests/accept-sets-test.js).
 *
 * No real item carries acceptSets yet (adding them is a key change for the
 * content pipeline), so the fixture is added in flight: a shipped old Class 8
 * (PSS) two-answer item of msse-7 that practice may serve, keyed [a, b], gets
 * "ac": [[a, o], [b, o]] in its chunk row as the page fetches it (o: another
 * option; like MSCE's "1&3 | 1&4 | 3&4"). So the loader's decoding is part of
 * the check.
 *
 *   node tests/accept-sets-browser-test.js
 *
 * A Render-like build (tests/route-server.js), port ACCEPT_SETS_PORT (default
 * 5713), signed in with the mock backend; msse-7, lang mr then en:
 *   - practice (RUNNER.start({ ids })): the item arrives with q.acceptSets; the
 *     accepted pair [b, o] (not the primary key) is chosen: "correct" with +2,
 *     both chosen options marked correct and none wrong, the feedback names
 *     every accepted pair ("MSCE accepted any of these answers: ..." /
 *     "परीक्षा परिषदेने ..."), no "official"; results 100%, the review lists it
 *     right with the note; not put in the weak spots;
 *   - the full timed paper of that sitting: the other accepted pair [a, o]
 *     chosen, nothing else answered, submitted: the review item is correct, +2,
 *     with the note, and the paper's marks are 2; at 360 px the open review
 *     item shows the note and nothing scrolls sideways (screenshot
 *     tests/screenshots/accept-sets-review-<lang>-360.png);
 *   - no console errors or page errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.ACCEPT_SETS_PORT || 5713);
const PACK = "msse-7";
const EXAM = "MSCE PSS Class 8";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const NOTE = { en: /MSCE accepted any of these answers: .+; .+\./, mr: /परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: .+; .+\./ };
const OFFICIAL = /official|अधिकृत/i;

// The fixture: the first practice-servable two-answer PSS item of msse-7 in the shipped content.
function pickFixture() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", "packs/" + PACK + "/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const st = ctx.LOADER.forPack(PACK);
  const p = { id: PACK, json: JSON.parse(read("packs/" + PACK + "/pack.json")) };
  // Intelligence test first (the real multi-pair items are there, printed alike in both media).
  const chunks = st.manifest.chunks.slice().sort((x, y) => (x.bank === "msse-intel" ? 0 : 1) - (y.bank === "msse-intel" ? 0 : 1));
  for (const c of chunks) {
    for (const q of st.expand(c.id, JSON.parse(read(st.dir + c.file))).questions) {
      if (q.qtype !== "mcq-multi" || !Array.isArray(q.correct) || q.correct.length !== 2 || q.options.length !== 4) continue;
      if (!q._pyq || q._pyq.exam !== EXAM || !q._levels || !q._levels[PACK] || !ctx.PYQ.inPractice(p, q)) continue;
      const [a, b] = q.correct;
      const o = [0, 1, 2, 3].find(i => !q.correct.includes(i));
      const sort = (s) => s.slice().sort((x, y) => x - y);
      return { id: q._id, bank: q._bank, key: q.correct, sets: [sort([a, o]), sort([b, o])], year: q._pyq.year, paper: q._pyq.paper, n: q._pyq.n, options: q.options };
    }
  }
  return null;
}

async function openPack(browser, base, lang, fx, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang, fx) => {
    try { localStorage.setItem("examstdy.lang", lang); } catch (_) {}
    // The fixture: "ac" on the item's row in its chunk, as the page fetches it.
    const orig = window.fetch;
    window.fetch = function (input) {
      const url = String((input && input.url) || input);
      const got = orig.apply(this, arguments);
      if (!/content-dist\/[^?]+\.en\.json/.test(url)) return got;
      return got.then(res => (!res.ok ? res : res.clone().json().then(j => {
        const row = j && Array.isArray(j.questions) ? j.questions.find(r => r.id === fx.id) : null;
        if (!row) return res;
        row.ac = fx.sets;
        window.__acceptFixture = (window.__acceptFixture || 0) + 1;
        return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } });
      }).catch(() => res)));
    };
  }, lang, fx);
  await page.goto(base + PACK + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  return page;
}

async function practice(page, lang, fx) {
  await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "Accepted sets" }); }, fx.id);
  const started = await page.waitForFunction((id) => { const r = RUNNER.state(); return r && r.questions && r.questions.length === 1 && r.questions[0]._id === id; }, { timeout: 20000 }, fx.id).then(() => true).catch(() => false);
  if (!started) {
    check(false, `${lang} practice: RUNNER.start serves the fixture item`, await page.evaluate(() => { const r = RUNNER.state(); return r ? { n: r.questions && r.questions.length, ids: (r.questions || []).map(q => q._id).slice(0, 3) } : null; }));
    return;
  }
  const loaded = await page.evaluate(() => ({ sets: RUNNER.state().questions[0].acceptSets || null, hooked: window.__acceptFixture || 0 }));
  check(JSON.stringify(loaded.sets) === JSON.stringify(fx.sets), `${lang} practice: the item arrives with acceptSets ${JSON.stringify(fx.sets)} (decoded from the chunk's ac)`, loaded);
  const pick = fx.sets[1];
  for (const i of pick) {
    await page.waitForSelector(`#pfOptions .option[data-idx="${i}"]`, { visible: true, timeout: 10000 });
    await page.click(`#pfOptions .option[data-idx="${i}"]`);
  }
  await page.click("#pfSubmit");
  await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
  const fb = await page.evaluate(() => {
    const f = document.getElementById("pfFeedback");
    const opts = [...document.querySelectorAll("#pfOptions .option")];
    const a = RUNNER.state().states[0].answer;
    return { cls: f.className, title: document.getElementById("pfFeedbackTitle").textContent, text: f.innerText,
      note: (f.querySelector(".qt-accept-sets") || {}).textContent || "",
      correct: opts.map((b, i) => (b.classList.contains("correct") ? i : -1)).filter(i => i >= 0), wrong: opts.filter(b => b.classList.contains("wrong")).length,
      answer: { isCorrect: a.isCorrect, marks: a.marks, kind: a.kind } };
  });
  const titleOk = lang === "mr" ? /^बरोबर!/.test(fb.title) : /^Correct!/.test(fb.title);
  check(/\bcorrect\b/.test(fb.cls) && titleOk && fb.answer.isCorrect && fb.answer.marks === 2 && fb.answer.kind === "correct",
    `${lang} practice: the accepted pair ${pick.map(i => i + 1).join("&")} (key ${fx.key.map(i => i + 1).join("&")}) says correct with +2 marks`, fb);
  check(JSON.stringify(fb.correct) === JSON.stringify(pick) && fb.wrong === 0, `${lang} practice: both chosen options marked correct, none wrong`, fb);
  check(NOTE[lang].test(fb.note) && fx.sets.concat([fx.key]).every(s => s.every(i => fb.note.includes(String(fx.options[i])))) && !OFFICIAL.test(fb.text),
    `${lang} practice: the feedback names every accepted pair, no "official" (${fb.note})`, fb.note);
  await page.click("#pfNext");
  await page.waitForFunction(() => { const s = document.getElementById("pfResults"); return s && !s.hidden && document.getElementById("pfResAcc"); }, { timeout: 15000 });
  const res = await page.evaluate((qid) => {
    const item = document.querySelector("#pfReview .pf-review-item");
    const weak = Object.keys(localStorage).filter(k => /mistakes/.test(k)).some(k => { try { return Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem(k)) || {}, qid); } catch (_) { return false; } });
    return { acc: document.querySelector("#pfResAcc dd").textContent.trim(), cls: item ? item.className : "", note: item ? (item.querySelector(".qt-accept-sets") || {}).textContent || "" : "",
      tagged: item ? item.querySelectorAll(".detail-option.correct").length : 0, wrongTag: item ? item.querySelectorAll(".detail-option.wrong").length : 0, weak,
      tags: item ? [...item.querySelectorAll(".detail-option.correct .detail-tag")].map(t => t.textContent) : [] };
  }, fx.id);
  check(/^(100|१००)%$/.test(res.acc) && /pf-correct/.test(res.cls) && res.tagged === 2 && res.wrongTag === 0 && NOTE[lang].test(res.note),
    `${lang} practice results: accuracy ${res.acc}, the review lists it right, the chosen pair tagged correct, with the note`, res);
  // scholar-r11: both tags of a chosen right choice in the page language (Marathi was "बरोबर उत्तर · your answer").
  const both = lang === "mr" ? " · बरोबर उत्तर · तुमचे उत्तर" : " · correct answer · your answer";
  check(res.tags.length === 2 && res.tags.every(t => t === both), `${lang} practice review: each chosen right choice is tagged "${both.trim()}"`, res.tags);
  check(!res.weak, `${lang} practice: it isn't put in the weak spots`, res);
}

async function paper(page, lang, fx) {
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
  await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome") && RUNNER.pack(); }, { timeout: 30000 });
  await L.sleep(400);
  const key = await page.evaluate((fx, exam) => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === exam && x.year === fx.year && x.paper === fx.paper); return s ? s.key : null; }, fx, EXAM);
  check(!!key, `${lang} paper: the sitting ${fx.year} ${fx.paper} is listed`, key);
  if (!key) return;
  await page.click(`[data-pyq-start="${key}"]`);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  const idx = await page.evaluate((id) => MOCK.state().questions.findIndex(q => q._id === id), fx.id);
  const sets = await page.evaluate((i) => (MOCK.state().questions[i] || {}).acceptSets || null, idx);
  check(idx >= 0 && JSON.stringify(sets) === JSON.stringify(fx.sets), `${lang} paper: the item is question ${idx + 1} of the paper, with its acceptSets`, { idx, sets });
  if (idx < 0) return;
  // The palette shows one section at a time: open the item's section, then the item.
  await page.evaluate((i) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[i]}"]`); if (s) s.click(); }, idx);
  await L.sleep(200);
  await page.evaluate((i) => { const b = document.querySelector(`#mkPalette [data-mk-q="${i}"]`); if (b) b.click(); }, idx);
  const moved = await page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, idx).then(() => true).catch(() => false);
  if (!moved) {
    check(false, `${lang} paper: the palette opens question ${idx + 1}`, await page.evaluate((i) => ({ cur: MOCK.state().live.cur, ids: MOCK.state().live.ids.length, qs: MOCK.state().questions.length,
      liveIdx: MOCK.state().live.ids.indexOf(MOCK.state().questions[i]._id), btns: document.querySelectorAll("#mkPalette [data-mk-q]").length, test: !document.getElementById("mkTest").hidden }), idx));
    return;
  }
  await L.sleep(300);
  const pick = fx.sets[0];
  for (const i of pick) await page.evaluate((i) => document.querySelectorAll("#mkOptions .option")[i].click(), i);
  await page.click("#mkSaveNext");
  await L.sleep(200);
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(400);
  const res = await page.evaluate((i) => {
    const item = document.querySelector(`.mk-review-list .pf-review-item[data-mk-item="${i}"]`);
    return { marks: (document.querySelector("#mkResMarks dd") || {}).textContent || "", cls: item ? item.className : "", qmarks: item ? (item.querySelector(".pf-review-marks") || {}).textContent : "",
      note: item ? (item.querySelector(".qt-accept-sets") || {}).textContent || "" : "", tagged: item ? item.querySelectorAll(".detail-option.correct").length : 0,
      wrongTag: item ? item.querySelectorAll(".detail-option.wrong").length : 0, text: document.getElementById("mkResults").innerText };
  }, idx);
  check(/pf-correct/.test(res.cls) && /^\+?(2|२)$/.test(String(res.qmarks).trim()) && res.tagged === 2 && res.wrongTag === 0,
    `${lang} paper: the other accepted pair ${pick.map(i => i + 1).join("&")} is reviewed correct, +2, the chosen pair tagged correct`, res);
  check(NOTE[lang].test(res.note), `${lang} paper review: the accepted-answers note (${res.note})`, res.note);
  // "2 of 138" / "१३८ पैकी २"
  check(lang === "mr" ? /पैकी २$/.test(res.marks.trim()) : /^2 of /.test(res.marks.trim()),`${lang} paper: the paper's marks are 2 (${res.marks.trim()})`, res.marks);
  check(!OFFICIAL.test(res.note), `${lang} paper review: the note says nothing "official"`);
  // On a phone (360 px): the review item open, the note wraps, nothing scrolls sideways.
  await page.setViewport({ width: 360, height: 800 });
  await L.sleep(300);
  const phone = await page.evaluate((i) => {
    const item = document.querySelector(`.mk-review-list .pf-review-item[data-mk-item="${i}"]`);
    const d = item && item.querySelector("details");
    if (d) d.open = true;
    if (item) item.scrollIntoView({ block: "start" });
    const note = item && item.querySelector(".qt-accept-sets");
    const r = note ? note.getBoundingClientRect() : null;
    return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, visible: !!(r && r.width > 0 && r.height > 0), right: r ? Math.round(r.right) : null };
  }, idx);
  check(phone.visible && phone.over <= 0 && phone.right <= 360, `${lang} paper review at 360 px: the note is shown and nothing scrolls sideways`, phone);
  const el = await page.$(`.mk-review-list .pf-review-item[data-mk-item="${idx}"]`);
  if (el) await el.screenshot({ path: path.join(L.SHOTS, "accept-sets-review-" + lang + "-360.png") }).catch(() => {});
  await page.setViewport({ width: 1280, height: 900 });
}

(async () => {
  const fx = pickFixture();
  check(!!fx, "fixture: a practice-servable two-answer PSS item of msse-7 in the shipped content", fx);
  if (!fx) process.exit(L.summary() ? 1 : 0);
  info("fixture " + fx.id + " (" + fx.year + " " + fx.paper + " Q" + fx.n + "), key " + JSON.stringify(fx.key) + ", acceptSets " + JSON.stringify(fx.sets));
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    for (const lang of ["mr", "en"]) {
      const page = await openPack(browser, base, lang, fx, errors);
      await practice(page, lang, fx);
      await paper(page, lang, fx);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
