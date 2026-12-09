#!/usr/bin/env node
/*
 * Independent browser checks of the shipped past papers (no fixture: the
 * committed content-dist, built as Render does). Port PYQ_REL_PORT (5779).
 *   UPSC 2017 GS Paper I and MPSC 2019 CSAT Paper II taken timed (answers
 *   chosen right / wrong, results recomputed here), cards at 1280 and 360,
 *   reserved years absent from topic and auto sets, filters, MPSC numeric
 *   options and figures, guest gating, preview mode, throttled load time.
 */
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const PORT = Number(process.env.PYQ_REL_PORT || 5779);
const BASE = "http://127.0.0.1:" + PORT + "/";
const FORBID = /early practice|so far|being added|not covered|limited coverage|coming soon|\beasy\b|18\+|adults? only|full syllabus|\bofficial\b/i;

async function openExam(page, id) {
  await page.evaluate((x) => WORKSPACE.openExam(x), id);
  await page.waitForFunction((x) => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome") && RUNNER.pack() && RUNNER.pack().id === x; }, { timeout: 30000 }, id);
  await L.sleep(400);
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function takePaper(page, packId, year, paperId, plan, shotName) {
  const key = await page.evaluate((y, pp) => PYQ.sittings(RUNNER.pack()).find(x => x.year === y && x.paper === pp).key, year, paperId);
  await page.click(`[data-pyq-start="${key}"]`);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  const st = await page.evaluate(() => ({ n: MOCK.state().questions.length, title: document.getElementById("mkTitle").textContent,
    left: Math.round((MOCK.state().live.endsAt - Date.now()) / 60000), timer: document.getElementById("mkTimer").textContent,
    nums: MOCK.state().questions.map(q => q._pyq.n), label: (document.querySelector("#mkQText .qt-pyq") || {}).textContent,
    letters: [...document.querySelectorAll("#mkOptions .option-letter")].map(e => e.textContent), marks: document.getElementById("mkQMarks").textContent }));
  // plan: [{ n, how: "right"|"wrong"|index }]; returns per-question expectation computed here.
  const exp = [];
  for (const step of plan) {
    const idx = st.nums.indexOf(step.n);
    await page.click(`#mkPalette [data-mk-q="${idx}"]`).catch(async () => { await page.evaluate((i) => { const b = document.querySelector(`#mkPalette [data-mk-q="${i}"]`); if (b) b.click(); }, idx); });
    await page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, idx);
    await L.sleep(1100);
    const q = await page.evaluate((how) => {
      const q = MOCK.state().questions[MOCK.state().live.cur];
      const i = how === "right" ? q.correct : how === "wrong" ? (q.correct + 1) % 4 : how;
      document.querySelectorAll("#mkOptions .option")[i].click();
      const img = document.querySelector("#mkQText img, #mkQCard img, #mkStimulus img");
      return { i, correct: q.correct, om: q._pyq.optionMarks, nn: q._pyq.noNegative, sec: q._section, label: (document.querySelector("#mkQText .qt-pyq") || {}).textContent,
        asof: (document.querySelector("#mkQText .qt-asof") || {}).textContent || "", img: img ? { w: img.naturalWidth, src: img.getAttribute("src"), alt: img.alt, cw: img.getBoundingClientRect().width } : null,
        marksLine: document.getElementById("mkQMarks").textContent };
    }, step.how);
    await page.click("#mkSaveNext");
    await L.sleep(150);
    exp.push(Object.assign({ n: step.n }, q));
  }
  if (shotName) await L.shot(page, shotName, false);
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  // double-click submit in the dialog
  await page.click("#mkDlgSubmit", { clickCount: 2 }).catch(() => {});
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(500);
  const res = await page.evaluate((pk) => {
    const tile = (id) => (document.querySelector("#" + id + " dd") || {}).textContent || null;
    const items = [...document.querySelectorAll(".mk-review-list .pf-review-item")];
    return { title: document.getElementById("mkResTitle").textContent, meta: document.getElementById("mkResMeta").textContent, marks: tile("mkResMarks"), lost: tile("mkResLost"), perQ: tile("mkResPerQ"),
      wrong: tile("mkResWrong"), cor: tile("mkResCor"), topics: document.querySelectorAll("#mkResTopics tbody tr").length, review: items.length,
      expl: items.filter(li => li.querySelector(".feedback-explanation")).length, disputes: [...document.querySelectorAll(".mk-review-list .pyq-dispute")].map(d => d.textContent),
      asof: document.querySelectorAll(".mk-review-list .qt-asof").length, hist: MOCK.history(pk).filter(e => e.pyq).length, note: document.getElementById("mkResNote").textContent,
      text: document.getElementById("mkResults").innerText };
  }, packId);
  return { st, exp, res };
}

(async () => {
  const pub = L.renderBuild(L.ROOT);
  const RS = require("./route-server");
  const { server } = await RS.start({ port: PORT, dir: pub });
  info("render build served at " + BASE + " from " + pub);
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 800 } });
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    await page.click('.exam-option[data-exam="upsc-pre"]');
    await page.waitForFunction(() => document.getElementById("pyqHome"), { timeout: 30000 });
    await L.sleep(500);
    // ── UPSC card ──
    const ucard = await page.evaluate(() => ({ rows: document.querySelectorAll("#pyqTable tbody tr").length, btn: document.querySelectorAll("[data-pyq-start]").length,
      from: [...document.querySelectorAll("#pyqFrom option")].map(o => o.value), text: document.getElementById("pyqHome").innerText,
      metas: [...document.querySelectorAll(".pyq-meta")].map(e => e.textContent) }));
    check(ucard.rows === 11 && ucard.btn === 22 && ucard.from.join() === "2016,2017,2018,2019,2020,2021,2022,2023", "UPSC card: 11 years x 2 papers; topic years 2016-2023", { rows: ucard.rows, btn: ucard.btn, from: ucard.from });
    check(!FORBID.test(ucard.text), "UPSC card copy: no forbidden wording", (ucard.text.match(FORBID) || [])[0]);
    info("UPSC metas: " + ucard.metas.join(" | "));
    check(await overflow(page) <= 0, "UPSC card 1280: no horizontal scroll");
    await L.shot(page, "pyqrel-upsc-card-1280");
    // ── Topic filters (past only, year range) and auto sets: no reserved/outdated/disputed ──
    const drawn = [];
    for (const [ch, src, from, to] of [["gs.polity", "past", "2016", "2016"], ["gs.history", "past", "2020", "2023"], ["gs.environment", "mixed", "2016", "2023"], ["csat.comprehension", "past", "2016", "2023"]]) {
      await openExam(page, "upsc-pre");
      await page.select("#pyqChapter", ch); await page.select("#pyqSource", src); await page.select("#pyqFrom", from); await page.select("#pyqTo", to);
      await page.click("[data-pyq-topic]");
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 20000 }).catch(() => {});
      const got = await page.evaluate(() => RUNNER.state() ? RUNNER.state().questions.map(q => ({ id: q._id, y: q._pyq && q._pyq.year, ex: q._pyq && q._pyq.exam, a: !!(q._pyq && q._pyq.asOf), kd: !!(q._pyq && q._pyq.keyDisputed), past: !!q._pyq, lvl: q._levels && q._levels[RUNNER.pack().id] })) : [], src);
      drawn.push({ ch, src, from: +from, to: +to, got });
      if (ch === "gs.polity") await L.shot(page, "pyqrel-upsc-topic-1280", false);
    }
    for (let k = 0; k < 4; k++) {
      await openExam(page, "upsc-pre");
      await page.evaluate((i) => document.querySelectorAll("[data-pf-auto]")[i % 2].click(), k);
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 20000 });
      drawn.push({ src: "auto", from: 0, to: 9999, got: await page.evaluate(() => RUNNER.state().questions.map(q => ({ id: q._id, y: q._pyq && q._pyq.year, ex: q._pyq && q._pyq.exam, a: !!(q._pyq && q._pyq.asOf), kd: !!(q._pyq && q._pyq.keyDisputed), past: !!q._pyq, lvl: q._levels && q._levels[RUNNER.pack().id] }))) });
    }
    const flat = [].concat(...drawn.map(d => d.got.map(g => Object.assign({ src: d.src, from: d.from, to: d.to }, g))));
    const bad = flat.filter(x => x.past && (x.y >= 2024 || x.a || x.kd || x.y < x.from || x.y > x.to || x.ex !== "UPSC CSE Prelims"));
    check(flat.length >= 40 && bad.length === 0 && !flat.some(x => x.src === "past" && !x.past) && !flat.some(x => !x.past && x.lvl === "easy"),
      `UPSC sets (${flat.length} q): no reserved/As-of/disputed, year filter honoured, past-only past, no easy among ours`, { bad: bad.slice(0, 5), counts: drawn.map(d => (d.ch || "auto") + ":" + d.got.length) });
    // ── UPSC 2017 GS Paper I timed ──
    await openExam(page, "upsc-pre");
    const U = await takePaper(page, "upsc-pre", 2017, "gs1", [{ n: 1, how: "right" }, { n: 2, how: "wrong" }, { n: 41, how: "right" }, { n: 86, how: "wrong" }, { n: 50, how: "right" }], "pyqrel-upsc-paper-1280");
    info("UPSC paper start: " + JSON.stringify({ n: U.st.n, title: U.st.title, left: U.st.left, timer: U.st.timer, label: U.st.label, letters: U.st.letters.join(""), marks: U.st.marks }));
    check(U.st.n === 100 && U.st.left === 120 && U.st.title === "UPSC Prelims 2017 · GS Paper I" && U.st.label === "UPSC Prelims 2017, GS Paper I, Q1" && U.st.letters.join("") === "ABCD" && U.st.nums.every((n, i) => n === i + 1),
      "UPSC 2017 GS I: 100 q in printed order, 120 min, title and Q1 label, options A-D");
    const uexp = U.exp.reduce((a, e) => a + (e.i === e.correct ? 2 : -0.6667), 0);
    const uMarks = Math.round(uexp * 100) / 100;
    info("UPSC results: " + JSON.stringify({ marks: U.res.marks, lost: U.res.lost, perQ: U.res.perQ, topics: U.res.topics, review: U.res.review, expl: U.res.expl, disputes: U.res.disputes, asof: U.res.asof, title: U.res.title }));
    check(U.res.marks === uMarks.toFixed(2).replace(/\.00$/, "") + " of 200" || U.res.marks === String(uMarks) + " of 200", `UPSC results marks = ${uMarks} of 200 (3 right x2, 2 wrong x -0.67)`, U.res.marks);
    check(U.res.lost === "−1.33" && !!U.res.perQ && U.res.topics >= 2 && U.res.review === 100 && U.res.expl === 100, "UPSC results: marks lost −1.33, time per question, topic table, 100 reviewed with explanations", { lost: U.res.lost, perQ: U.res.perQ });
    check(U.res.disputes.length === 2 && U.res.disputes.every(d => /Disputed key\. UPSC's key: option/.test(d)), "UPSC review: disputed-key note on 2017 GS Q41 and Q86", U.res.disputes);
    check(U.res.asof > 0, "UPSC review: 'As of' labels shown on outdated questions (" + U.res.asof + ")");
    check(!FORBID.test(U.res.text.replace(/the official key|official key/gi, "")), "UPSC results copy: no forbidden wording", (U.res.text.match(FORBID) || [])[0]);
    check(await overflow(page) <= 0, "UPSC results 1280: no horizontal scroll");
    await L.shot(page, "pyqrel-upsc-results-1280");
    // ── MPSC ──
    await page.click("#mkResHome").catch(() => {});
    await openExam(page, "mpsc-pre");
    const mcard = await page.evaluate(() => ({ rows: document.querySelectorAll("#pyqTable tbody tr").length, btn: document.querySelectorAll("[data-pyq-start]").length,
      from: [...document.querySelectorAll("#pyqFrom option")].map(o => o.value), text: document.getElementById("pyqHome").innerText, metas: [...document.querySelectorAll(".pyq-meta")].map(e => e.textContent) }));
    check(mcard.rows === 10 && mcard.btn === 20 && mcard.from.join() === "2017,2018,2019,2020,2021,2022,2023", "MPSC card: 10 years x 2 papers; topic years 2017-2023", { rows: mcard.rows, from: mcard.from });
    check(!FORBID.test(mcard.text), "MPSC card copy: no forbidden wording", (mcard.text.match(FORBID) || [])[0]);
    info("MPSC metas: " + mcard.metas.join(" | "));
    await L.shot(page, "pyqrel-mpsc-card-1280");
    // MPSC topic sets: never reserved MPSC 2024-26 or UPSC 2024-26
    const mdrawn = [];
    for (const [ch, src] of [["csat.decision-making", "past"], ["gs.history", "mixed"], ["mh-gs.history", "past"]]) {
      await openExam(page, "mpsc-pre");
      const has = await page.evaluate((c) => [...document.querySelectorAll("#pyqChapter option")].some(o => o.value === c), ch);
      if (!has) { info("MPSC chapter not offered: " + ch); continue; }
      await page.select("#pyqChapter", ch); await page.select("#pyqSource", src);
      await page.click("[data-pyq-topic]");
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 20000 }).catch(() => {});
      mdrawn.push(...await page.evaluate(() => RUNNER.state() ? RUNNER.state().questions.map(q => ({ id: q._id, y: q._pyq && q._pyq.year, a: !!(q._pyq && q._pyq.asOf), kd: !!(q._pyq && q._pyq.keyDisputed), past: !!q._pyq, letters: [...document.querySelectorAll("#pfOptions .option-letter, .option-letter")].slice(0, 4).map(e => e.textContent).join("") })) : []));
    }
    const mbad = mdrawn.filter(x => x.past && (x.y >= 2024 || x.a || x.kd));
    check(mdrawn.length >= 15 && mbad.length === 0, `MPSC topic sets (${mdrawn.length} q): no reserved/As-of/disputed`, mbad.slice(0, 5));
    await openExam(page, "mpsc-pre");
    // 2019 CSAT: Q1 right, Q2 wrong, Q54 (figure) right, a decision-making question wrong, Q55 (figure) wrong
    const dmN = await page.evaluate(() => {
      const st = RUNNER.ctxFor(RUNNER.pack());
      return null;
    });
    const M = await takePaper(page, "mpsc-pre", 2019, "CSAT Paper II", [{ n: 1, how: "right" }, { n: 2, how: "wrong" }, { n: 54, how: "right" }, { n: 55, how: "wrong" }, { n: 76, how: "wrong" }, { n: 77, how: "wrong" }], "pyqrel-mpsc-paper-1280");
    info("MPSC paper start: " + JSON.stringify({ n: M.st.n, title: M.st.title, left: M.st.left, label: M.st.label, letters: M.st.letters.join(""), marks: M.st.marks }));
    check(M.st.n === 76 && M.st.left === 120 && M.st.title === "MPSC Prelims 2019 · CSAT Paper II" && M.st.label === "MPSC Prelims 2019, CSAT Paper II, Q1" && M.st.letters.join("") === "1234"
      && M.st.nums.every((n, i) => i === 0 || n > M.st.nums[i - 1]), "MPSC 2019 CSAT: 76 q printed order, 120 min, title/label, options 1-4");
    check(/−0\.833 wrong/.test(M.st.marks), "MPSC 2019 CSAT marking line one third (−0.83)", M.st.marks);
    info("MPSC steps: " + JSON.stringify(M.exp.map(e => ({ n: e.n, i: e.i, c: e.correct, om: e.om, nn: e.nn, sec: e.sec, img: e.img, marks: e.marksLine }))));
    const figs = M.exp.filter(e => e.n === 54 || e.n === 55);
    check(figs.every(e => e.img && e.img.w > 0 && e.img.alt && e.img.cw > 50), "MPSC figures Q54/Q55 render (image loaded, alt text)", figs.map(e => e.img));
    const mexp = M.exp.reduce((a, e) => a + (e.om ? e.om[e.i] : e.i === e.correct ? 2.5 : e.nn ? 0 : -2.5 / 3), 0);
    const mlost = M.exp.reduce((a, e) => a + (!e.om && e.i !== e.correct && !e.nn ? 2.5 / 3 : 0), 0);
    info("MPSC results: " + JSON.stringify({ marks: M.res.marks, lost: M.res.lost, perQ: M.res.perQ, topics: M.res.topics, review: M.res.review, expl: M.res.expl, disputes: M.res.disputes, asof: M.res.asof, meta: M.res.meta, note: M.res.note }));
    check(M.res.marks === (Math.round(mexp * 100) / 100) + " of 190", `MPSC results marks = ${Math.round(mexp * 100) / 100} of 190 (76 x 2.5), lost ${Math.round(mlost * 100) / 100}`, M.res.marks);
    check(M.res.lost === "−" + Math.round(mlost * 100) / 100 && M.res.review === 76 && M.res.expl === 76 && M.res.topics >= 2 && !!M.res.perQ, "MPSC results: marks lost, review of 76 with explanations, topics, time per question", { lost: M.res.lost });
    await L.shot(page, "pyqrel-mpsc-results-1280");
    // Disputed-key review sentence by key source (a6726ab): MPSC 2017 (our solved key), UPSC 2026 (provisional), UPSC 2017 (official)
    await page.click("#mkResHome").catch(() => {});
    await openExam(page, "mpsc-pre");
    const M17 = await takePaper(page, "mpsc-pre", 2017, "CSAT Paper II", [{ n: 6, how: "right" }], null);
    info("MPSC 2017 CSAT disputes: " + JSON.stringify(M17.res.disputes.map(d => d.slice(0, 60))) + " | ends: " + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(".pyq-dispute")].map(d => d.textContent.slice(-40)))));
    const m17 = await page.evaluate(() => [...document.querySelectorAll(".pyq-dispute")].map(d => d.textContent));
    check(m17.length > 0 && m17.every(t => /^Disputed key\. Our solved key: .*Marked here by our solved key\.$/.test(t)), "MPSC 2017 review: disputed notes end 'Marked here by our solved key.'", m17.map(t => t.slice(-50)));
    await L.shot(page, "pyqrel-mpsc2017-results-1280");
    await page.click("#mkResHome").catch(() => {});
    await openExam(page, "upsc-pre");
    await takePaper(page, "upsc-pre", 2026, "gs1", [{ n: 82, how: "right" }], null);
    const u26 = await page.evaluate(() => [...document.querySelectorAll(".pyq-dispute")].map(d => d.textContent));
    check(u26.length === 1 && /^Disputed key\. UPSC's provisional key: option \(a\).*Marked here by UPSC's provisional key\.$/.test(u26[0]), "UPSC 2026 GS review: Q82 note ends 'Marked here by UPSC's provisional key.'", u26.map(t => t.slice(-60)));
    check(U.res.disputes.length === 2, "UPSC 2017 (official key) disputes present");
    const u17end = U.res.disputes.filter(d => /Marked here by the official key\.$/.test(d));
    check(u17end.length === 2, "UPSC 2017 review: 'Marked here by the official key.' twice", u17end.length);
    await L.shot(page, "pyqrel-upsc2026-results-1280");
    await page.click("#mkResHome").catch(() => {});
    // ── 360 wide ──
    for (const [w, h] of [[360, 640], [430, 900]]) {
      await page.setViewport({ width: w, height: h });
      await openExam(page, "upsc-pre");
      const o1 = await overflow(page);
      await L.shot(page, `pyqrel-upsc-card-${w}`);
      await openExam(page, "mpsc-pre");
      const o2 = await overflow(page);
      await L.shot(page, `pyqrel-mpsc-card-${w}`);
      const key = await page.evaluate(() => PYQ.sittings(RUNNER.pack()).find(x => x.year === 2023 && x.paper === "CSAT Paper II").key);
      await page.click(`[data-pyq-start="${key}"]`);
      await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
      // jump to a figure question
      const fi = await page.evaluate(() => MOCK.state().questions.findIndex(q => q.fig && q.fig.kind === "img"));
      await page.evaluate((i) => document.querySelector(`#mkPalette [data-mk-q="${i}"]`).click(), fi);
      await L.sleep(800);
      await page.evaluate(() => { const i = document.querySelector("#mkQText img, #mkQCard img"); if (i) i.scrollIntoView(); });
      await page.waitForFunction(() => { const i = document.querySelector("#mkQText img, #mkQCard img"); return i && i.complete && i.naturalWidth > 0; }, { timeout: 15000 }).catch(() => {});
      const o3 = await overflow(page);
      const imgw = await page.evaluate(() => { const i = document.querySelector("#mkQText img, #mkQCard img"); return i ? [i.naturalWidth, Math.round(i.getBoundingClientRect().right), innerWidth] : null; });
      await L.shot(page, `pyqrel-mpsc-paper-fig-${w}`, false);
      check(o1 <= 0 && o2 <= 0 && o3 <= 0 && imgw && imgw[0] > 0 && imgw[1] <= imgw[2], `${w}x${h}: no horizontal scroll on UPSC/MPSC cards and a figure question; image fits`, { o1, o2, o3, imgw });
      await page.evaluate(() => { const b = document.getElementById("mkLeave"); if (b) b.click(); });
      await L.sleep(300);
      await page.evaluate(() => { const d = document.getElementById("mkDialog"); const btns = d && d.open ? [...d.querySelectorAll("button")] : []; const b = btns.find(x => /leave|save|exit/i.test(x.textContent)); if (b) b.click(); });
      await L.sleep(300);
    }
    await page.setViewport({ width: 1280, height: 800 });
    const errs = log.errors.concat(log.console.filter(c => /^error/i.test(c)), log.failed);
    check(errs.length === 0, "signed-in run: no page errors, console errors or failed requests", errs.slice(0, 8));
    await page.close();

    // ── Guest gating (mock backend, not signed in) ──
    const gb = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 800 } });
    try {
      const gp = await gb.browser.newPage();
      // Merged into lib.js's hook (paused: false, exam), not replacing it: a fresh hook dropped
      // paused: false, so /upsc/ showed the paused page and this check failed (tester B5, ea50bca5).
      await gp.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { backend: "mock" }); });
      const glog = L.instrument(gp);
      await gp.goto(BASE + "upsc/", { waitUntil: "load" });
      await L.sleep(4000);
      const g = await gp.evaluate(() => ({ guest: !!window.SATPREP_GUEST, pyq: !!document.getElementById("pyqHome"), btn: document.querySelectorAll("[data-pyq-start]").length,
        visible: [...document.querySelectorAll("section,div")].filter(e => !e.closest("[hidden]") && e.offsetParent && /sign up|sign in|create account/i.test(e.textContent)).length > 0, url: location.pathname }));
      info("guest /upsc/: " + JSON.stringify(g));
      let started = false;
      if (g.btn) { await gp.click("[data-pyq-start]").catch(() => {}); await L.sleep(1500); started = await gp.evaluate(() => !!(window.MOCK && MOCK.state())); }
      check(g.guest && !started, "guest: a visitor who isn't signed in can't start a timed past paper (sign-in gate)", g);
      await L.shot(gp, "pyqrel-guest-upsc-1280");
      // Preview mode: localStorage flag
      await gp.evaluate(() => localStorage.setItem("examstdy.preview", "1"));
      await gp.goto(BASE + "upsc/", { waitUntil: "load" });
      await gp.waitForFunction(() => document.getElementById("pyqHome"), { timeout: 30000 }).catch(() => {});
      await L.sleep(800);
      const pv = await gp.evaluate(() => ({ preview: !!(window.EXAMSTDY_PREVIEW && EXAMSTDY_PREVIEW()), pyq: !!document.getElementById("pyqHome"), guest: !!window.SATPREP_GUEST }));
      let pvStarted = false;
      if (pv.pyq) {
        const k = await gp.evaluate(() => PYQ.sittings(RUNNER.pack())[0].key);
        await gp.click(`[data-pyq-start="${k}"]`);
        await gp.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 }).catch(() => {});
        pvStarted = await gp.evaluate(() => !!(window.MOCK && MOCK.state()));
      }
      check(pv.preview && pv.pyq && pvStarted, "preview mode: UPSC Previous year papers card shows and a timed paper starts", Object.assign(pv, { pvStarted }));
      await L.shot(gp, "pyqrel-preview-paper-1280", false);
      const gerr = glog.errors.concat(glog.failed);
      info("guest/preview errors: " + JSON.stringify(gerr.slice(0, 5)));
    } finally { await gb.browser.close(); }

    // ── Throttled load (Fast 3G-ish: 1.6 Mbps, 150 ms RTT), fresh profile ──
    for (const id of ["upsc-pre", "mpsc-pre"]) {
      const tb = await L.launch({ exam: id, viewport: { width: 1280, height: 800 } });
      try {
        const tp = await tb.browser.newPage();
        const cdp = await tp.target().createCDPSession();
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
        let bytes = 0; tp.on("response", async (r) => { try { const l = Number(r.headers()["content-length"]); if (l) bytes += l; } catch (_) {} });
        const t0 = Date.now();
        await tp.goto(BASE + (id === "upsc-pre" ? "upsc/" : "mpsc/"), { waitUntil: "load", timeout: 120000 });
        const tLoad = Date.now() - t0;
        await tp.waitForFunction(() => document.getElementById("pyqHome"), { timeout: 120000 });
        const tCard = Date.now() - t0;
        const k = await tp.evaluate(() => PYQ.sittings(RUNNER.pack()).find(s => !/2026/.test(s.key)).key);
        const t1 = Date.now();
        await tp.click(`[data-pyq-start="${k}"]`);
        await tp.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 180000 });
        const tPaper = Date.now() - t1;
        const packKB = await tp.evaluate((pid) => { const e = performance.getEntriesByType("resource").find(r => r.name.includes("packs/" + pid + "/pack.js")); return e ? Math.round((e.encodedBodySize || e.transferSize) / 1024) : null; }, id);
        info(`${id} throttled (1.6 Mbps, 150 ms): load ${tLoad} ms, workspace card ${tCard} ms, paper start ${tPaper} ms, pack.js ${packKB} KB, ~${Math.round(bytes / 1024)} KB with content-length`);
        check(tCard < 15000, `${id}: workspace usable within 15 s on a throttled connection (${tCard} ms)`);
      } finally { await tb.browser.close(); }
    }
  } catch (e) {
    check(false, "suite crashed", String(e && e.stack || e));
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(L.summary() ? 1 : 0);
})();
