#!/usr/bin/env node
/*
 * Previous year papers (core/pyq.js, content/PYQ.md) on the UPSC pack.
 *
 *   node tests/pyq-test.js          Node checks, then the browser
 *   node tests/pyq-test.js node     Node checks only
 *
 * The UPSC CS(P) 2016–2026 items are drafts (they ship once approved), so this
 * suite copies the tree to a temp folder, marks every pyq item approved there
 * (a test-only fixture: nothing is written to the repository), builds it as an
 * approved build and as Render does, and checks:
 *
 * Node (the modules as the page loads them, the built pack and content):
 *   - the manifest's pyq index: 22 papers (2016–2026, GS I and CSAT), each
 *     with its scored count (dropped questions retired and left out);
 *   - reserved years (practice.pyq.reserveRecentYears 3 from the newest paper:
 *     2024–2026) and "As of" questions (provenance.asOf) are never drawn by
 *     PYQ.topicIds (mixed or past only, any year range), by the runner's
 *     chapter loader (RUNNER.start's pool: daily plan, auto sets, chapter sets,
 *     review of weak spots) or by the mock assembly (MOCK.plan over the pool
 *     core/mock.js loads); but they are in their year's full paper;
 *   - PYQ.planFor: a year's paper in printed order with UPSC's minutes and
 *     marking, e.g. 2023 GS I = 99 questions (Q34 dropped), 120 minutes, +2/−2/3;
 *   - labels: "UPSC Prelims 2019, GS Paper I, Q34"; "As of <year>" on outdated items.
 * Browser (route-server on a Render-like build, port PYQ_PORT, default 5591):
 *   the "Previous year papers" card (11 years × 2 papers, topic filters
 *   offering only 2016–2023), a timed 2023 GS Paper I (99 questions, labels,
 *   UPSC marking, results with marks lost to wrong answers, time per
 *   question, by topic, review with explanations), a "past papers only" topic
 *   set and Auto sets that never show a reserved or outdated question.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PYQ_PORT || 5591);
const NODE_ONLY = process.argv[2] === "node";
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// ── A temp tree with every pyq item approved (test-only fixture) ──
function fixtureTree() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-pyq-"));
  L.copyTree(ROOT, dir, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "ops", "content-preview", "content-test"]);
  const steps = [["draft", "auto-checked"], ["auto-checked", "solved-agree"], ["solved-agree", "reviewed"], ["reviewed", "approved"]];
  for (const bank of ["gs", "csat"]) {
    const bd = path.join(dir, "content", bank);
    for (const f of fs.readdirSync(bd).filter(f => /^pyq-.*\.jsonl$/.test(f))) {
      const out = fs.readFileSync(path.join(bd, f), "utf8").split("\n").filter(Boolean).map(line => {
        const it = JSON.parse(line);
        if (it.review.status === "draft") {
          const set = it.qtype === "set";
          it.review = { status: "approved", log: steps.filter(s => !(set && s[1] === "solved-agree")).map(([a, b]) => ({ from: set && b === "reviewed" ? "auto-checked" : a, to: b, by: "pyq-test fixture", at: "2026-11-21", note: "test-only approval" })) };
        }
        return JSON.stringify(it);
      });
      fs.writeFileSync(path.join(bd, f), out.join("\n") + "\n");
    }
  }
  execFileSync(process.execPath, [path.join(dir, "tools", "build-content.js")], { cwd: dir, stdio: "pipe" });
  return dir;
}

// ── Node ──
function loadModules(dir) {
  global.self = globalThis;
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
  global.addEventListener = () => {};
  const mem = {};
  global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
  global.localDateString = (d) => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  for (const f of ["core/storage-keys.js", "core/scoring.js"]) require(path.join(dir, f));
  global.SPR = require(path.join(dir, "spr.js"));
  for (const f of ["core/qtypes.js", "core/exam-packs.js", "core/loader.js"]) require(path.join(dir, f));
  global.dashSeries = (p) => (p.json.dashboard.series || []).map(x => ({ key: x.key, label: x.key, inTotal: true, weight: 1 }));
  for (const f of ["core/runner.js", "core/mock.js", "core/pyq.js"]) require(path.join(dir, f));
  require(path.join(dir, "packs", "upsc-pre", "pack.js"));
  require(path.join(dir, "packs", "mpsc-pre", "pack.js"));
}
function pool(dir, id) {
  const st = global.LOADER.forPack(id);
  return [].concat(...st.manifest.chunks.map(c => st.expand(c.id, readJson(path.join(dir, "content-dist", c.file))).questions)).filter(q => q._levels && q._levels[id]);
}

function nodeChecks(dir) {
  loadModules(dir);
  const EP = global.EXAM_PACKS, PY = global.PYQ, M = global.MOCK;
  const p = EP.get("upsc-pre");
  const man = global.LOADER.forPack("upsc-pre").manifest;
  const papers = (man.pyq && man.pyq.papers) || [];
  check(papers.length === 22 && [...new Set(papers.map(x => x.year))].length === 11 && papers.every(x => x.exam === "UPSC CSE Prelims"),
    "manifest: 22 UPSC papers indexed (2016–2026, GS I and CSAT)", papers.map(x => x.year + x.paper + ":" + x.n).join(" "));
  const n = (y, pp) => (papers.find(x => x.year === y && x.paper === pp) || {}).n;
  check(n(2023, "gs1") === 99 && n(2020, "gs1") === 98 && n(2024, "gs1") === 97 && n(2019, "gs1") === 100 && n(2022, "csat") === 79 && n(2019, "csat") === 80,
    "manifest: scored counts leave out the questions UPSC dropped (2020 GS 98, 2022 CSAT 79, 2023 GS 99, 2024 GS 97)");
  const all = pool(dir, "upsc-pre");
  const pyq = all.filter(q => q._pyq);
  const reserved = pyq.filter(q => PY.isReserved(p, q)), outdated = pyq.filter(q => PY.isOutdated(q));
  check(PY.reserveYears(p) === 3 && PY.newestYear(p, "UPSC CSE Prelims") === 2026 && reserved.length > 0 && reserved.every(q => q._pyq.year >= 2024) && pyq.filter(q => q._pyq.year >= 2024).every(q => PY.isReserved(p, q)),
    `reserve: the newest 3 years (2024–2026; ${reserved.length} questions) are reserved for the full papers`);
  check(outdated.length > 50 && outdated.every(q => q._pyq.asOf === q._pyq.year), `outdated: ${outdated.length} questions carry "As of <year>"`);
  const unsafe = (q) => PY.isReserved(p, q) || PY.isOutdated(q);
  // Topic sets: every chapter, mixed and past-only, every year range, many seeds.
  const C = global.RUNNER.ctxFor(p);
  let bad = 0, drawn = 0, pastOnlyMix = 0;
  let s = 3; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const ch of C.order) {
    const qs = all.filter(q => q._section === ch);
    for (const source of ["mixed", "past"]) for (const [from, to] of [[2016, 2026], [2016, 2023], [2020, 2025], [2024, 2026]]) for (let k = 0; k < 4; k++) {
      const ids = PY.topicIds(p, qs, { source, from, to, length: 20, random: rnd });
      const got = ids.map(id => all.find(q => q._id === id));
      drawn += got.length;
      bad += got.filter(q => q && (unsafe(q) || (q._pyq && (q._pyq.year < from || q._pyq.year > to)))).length;
      if (source === "past") pastOnlyMix += got.filter(q => !q._pyq).length;
    }
  }
  check(drawn > 1000 && bad === 0 && pastOnlyMix === 0, `topic sets: ${drawn} questions drawn over every chapter, source and year range: none reserved, outdated or outside the range; "past papers only" has only past questions`, { drawn, bad, pastOnlyMix });
  // The runner's pool (daily plan, auto and chapter sets, weak-spot review all load through it).
  const src = fs.readFileSync(path.join(dir, "core", "runner.js"), "utf8");
  check(/function loadChapters[\s\S]{0,400}root\.PYQ\.inPractice\(pack, q\)/.test(src), "runner: loadChapters (every practice set's pool) keeps only PYQ.inPractice questions");
  check(all.filter(q => PY.inPractice(p, q)).every(q => !unsafe(q)) && all.some(q => q._pyq && PY.inPractice(p, q)) && all.some(q => !q._pyq && PY.inPractice(p, q)),
    "practice pool: older past questions and our own questions are in; reserved and outdated ones are out");
  // Mocks: the pool core/mock.js loads is filtered the same way; plans from it never hold them.
  const msrc = fs.readFileSync(path.join(dir, "core", "mock.js"), "utf8");
  check(/function loadPool[\s\S]{0,400}root\.PYQ\.inPractice\(p, q\)/.test(msrc), "mock: loadPool keeps only PYQ.inPractice questions");
  const safePool = all.filter(q => PY.inPractice(p, q));
  let mockBad = 0;
  for (const paper of M.papers(p)) for (let k = 1; k <= 5; k++) { let t = k; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; mockBad += M.plan(p, paper, safePool, { random: r }).questions.filter(unsafe).length; }
  check(mockBad === 0, "mock: 10 assembled mocks from the practice pool hold no reserved or outdated question");
  // Full papers hold everything of their year, in printed order.
  const key23 = PY.sittings(p).find(x => x.year === 2023 && x.paper === "gs1").key;
  const pl = PY.planFor(p, key23, all);
  const nums = pl.questions.map(q => q._pyq.n);
  check(pl.n === 99 && !nums.includes(34) && nums.every((x, i) => i === 0 || x > nums[i - 1]) && pl.minutes === 120 && pl.dropped === 1 && pl.paper.sections[0].marking === "upsc-gs1",
    "full paper: 2023 GS Paper I = 99 questions in printed order (Q34 dropped), 120 minutes, UPSC GS marking", { n: pl.n, minutes: pl.minutes });
  const key25 = PY.sittings(p).find(x => x.year === 2025 && x.paper === "csat").key;
  const pl25 = PY.planFor(p, key25, all);
  check(pl25.n === 80 && pl25.paper.sections[0].marking === "upsc-csat" && pl25.questions.some(q => PY.isReserved(p, q)) && M.qualifyingOf(p, pl25.paper),
    "full paper: 2025 CSAT (a reserved year) = 80 questions, CSAT marking, qualifying 33%");
  check(pl.questions.some(q => PY.isOutdated(q)), "full paper: outdated questions stay in their year's paper");
  // Marking: +2 / −2/3 (GS), +2.5 / −5/6 (CSAT).
  const gs = p.json.marking["upsc-gs1"], cs = p.json.marking["upsc-csat"];
  check(gs.correct === 2 && Math.abs(gs.wrong + 0.6667) < 1e-3 && cs.correct === 2.5 && Math.abs(cs.wrong + 0.8333) < 1e-3, "marking: GS +2 / −0.67, CSAT +2.5 / −0.83");
  // Labels.
  const q19 = all.find(q => q._pyq && q._pyq.year === 2019 && q._pyq.paper === "gs1" && q._pyq.n === 34);
  check(PY.labelFor(q19, p) === "UPSC Prelims 2019, GS Paper I, Q34", "label: " + PY.labelFor(q19, p));
  const qc = all.find(q => q._pyq && q._pyq.paper === "csat");
  check(/^UPSC Prelims \d{4}, CSAT Paper II, Q\d+$/.test(PY.labelFor(qc, p)), "label (CSAT): " + PY.labelFor(qc, p));
  check(/^As of \d{4}: the answer may have changed since$/.test(PY.asOfText(outdated[0])) && /qt-pyq[\s\S]*qt-asof/.test(global.QTYPES.stemHtml(outdated[0])), "label: outdated questions show \"As of <year>\" under the source line");
  // MPSC: shares the banks, reserves the same newest years with its own config, lists only its own exams' papers.
  const mp = EP.get("mpsc-pre");
  check(PY.reserveYears(mp) === 3 && pool(dir, "mpsc-pre").filter(q => q._pyq && q._pyq.year >= 2024).every(q => PY.isReserved(mp, q)) && PY.sittings(mp).length === 0,
    "MPSC: UPSC questions in the shared banks are reserved the same way (reserveRecentYears 3); MPSC lists no papers until its own pyq config names an exam");
}

// ── Browser ──
async function browserChecks(dir) {
  const RS = require("./route-server");
  const pub = L.renderBuild(dir);
  const { server } = await RS.start({ port: PORT, dir: pub });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    await page.click('.exam-option[data-exam="upsc-pre"]');
    await page.waitForFunction(() => document.getElementById("pyqHome"), { timeout: 30000 });
    await L.sleep(400);
    const card = await page.evaluate(() => ({
      rows: document.querySelectorAll("#pyqTable tbody tr").length, buttons: document.querySelectorAll("[data-pyq-start]").length,
      from: [...document.querySelectorAll("#pyqFrom option")].map(o => o.value), source: [...document.querySelectorAll("#pyqSource option")].map(o => o.textContent),
      head: [...document.querySelectorAll("#pyqTable thead th")].map(t => t.textContent),
    }));
    check(card.rows === 11 && card.buttons === 22 && card.from.join(",") === "2016,2017,2018,2019,2020,2021,2022,2023" && card.source.join("|") === "Ours and past papers|Past papers only",
      "card: 11 years × 2 papers to take timed; topic practice offers 2016–2023 (2024–2026 kept for the papers), mixed or past only", card);
    await L.shot(page, "pyq-home-1280");
    // A timed paper: 2023 GS Paper I.
    const key = await page.evaluate(() => PYQ.sittings(RUNNER.pack()).find(x => x.year === 2023 && x.paper === "gs1").key);
    await page.click(`[data-pyq-start="${key}"]`);
    await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
    const st = await page.evaluate(() => ({ n: MOCK.state().questions.length, title: document.getElementById("mkTitle").textContent, left: Math.round((MOCK.state().live.endsAt - Date.now()) / 60000), label: (document.querySelector("#mkQText .qt-pyq") || {}).textContent }));
    check(st.n === 99 && st.left === 120 && st.title === "UPSC Prelims 2023 · GS Paper I" && st.label === "UPSC Prelims 2023, GS Paper I, Q1", "paper: 2023 GS Paper I starts with 99 questions, 120 minutes, labelled Q1", st);
    await L.shot(page, "pyq-paper-1280", false);
    // Q1 right, Q2 wrong, the rest blank; submit.
    const pick = (right) => page.evaluate((r) => { const q = MOCK.state().questions[MOCK.state().live.cur]; const n = QTYPES.of(q).choices(q); const i = r ? q.correct : (q.correct + 1) % n; document.querySelectorAll("#mkOptions .option")[i].click(); }, right);
    await pick(true); await page.click("#mkSaveNext");
    await page.waitForFunction(() => MOCK.state().live.cur === 1, { timeout: 5000 });
    await pick(false); await page.click("#mkSaveNext");
    await page.waitForFunction(() => MOCK.state().live.cur === 2, { timeout: 5000 });
    await page.focus("#mkSubmitBtn"); await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
    await page.click("#mkDlgSubmit");
    await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
    const res = await page.evaluate(() => ({
      title: document.getElementById("mkResTitle").textContent, marks: document.querySelector("#mkResMarks dd").textContent,
      lost: (document.querySelector("#mkResLost dd") || {}).textContent, perQ: !!document.getElementById("mkResPerQ"),
      topics: document.querySelectorAll("#mkResTopics tbody tr").length, review: document.querySelectorAll(".mk-review-list .pf-review-item").length,
      expl: !!document.querySelector(".mk-review-list .feedback-explanation"), est: document.getElementById("mkResEstimate").hidden,
      chartPyq: MOCK.chartTests(RUNNER.pack()).length, hist: MOCK.history("upsc-pre").slice(-1)[0].pyq,
    }));
    check(res.title === "UPSC Prelims 2023 · GS Paper I · results" && res.marks === "1.33 of 198" && res.lost === "−0.67" && res.perQ && res.topics >= 2 && res.review === 99 && res.expl && res.est && res.chartPyq === 0 && res.hist && res.hist.year === 2023,
      "results: +2 −0.67 = 1.33 of 198 (99 × 2), marks lost to wrong answers, time per question, by topic, a review of all 99 with explanations; no rough estimate; in the history, off the chart", res);
    await L.shot(page, "pyq-results-1280");
    // Back home: past-papers-only topic set over a chapter; and Auto sets.
    await page.click("#mkResHome");
    await page.evaluate(() => WORKSPACE.openExam("upsc-pre")); await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome"); }, { timeout: 15000 }); await L.sleep(300);
    await page.waitForFunction(() => document.getElementById("pyqHome"), { timeout: 15000 });
    const drawn = [];
    for (const [ch, source] of [["gs.polity", "past"], ["gs.economy", "past"], ["gs.history", "mixed"], ["csat.numeracy", "past"]]) {
      await page.evaluate(() => WORKSPACE.openExam("upsc-pre")); await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome"); }, { timeout: 15000 }); await L.sleep(300);
      await page.waitForFunction(() => document.getElementById("pyqChapter"), { timeout: 15000 });
      await page.select("#pyqChapter", ch); await page.select("#pyqSource", source);
      await page.click("[data-pyq-topic]");
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 20000 });
      drawn.push(await page.evaluate((s) => RUNNER.state().questions.map(q => ({ id: q._id, y: q._pyq && q._pyq.year, a: !!(q._pyq && q._pyq.asOf), past: !!q._pyq, src: s, label: !!document.querySelector("#pfQText .qt-pyq") })), source));
      if (ch === "gs.polity") await L.shot(page, "pyq-topic-1280", false);
    }
    for (let k = 0; k < 4; k++) {
      await page.evaluate(() => WORKSPACE.openExam("upsc-pre")); await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome"); }, { timeout: 15000 }); await L.sleep(300);
      await page.waitForFunction(() => document.querySelector("[data-pf-auto]"), { timeout: 15000 });
      await page.evaluate((i) => document.querySelectorAll("[data-pf-auto]")[i % 2].click(), k);
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 20000 });
      drawn.push(await page.evaluate(() => RUNNER.state().questions.map(q => ({ id: q._id, y: q._pyq && q._pyq.year, a: !!(q._pyq && q._pyq.asOf), past: !!q._pyq, src: "auto" }))));
    }
    const flat = [].concat(...drawn);
    const leaks = flat.filter(x => x.past && (x.y >= 2024 || x.a));
    const pastOnlyOurs = flat.filter(x => x.src === "past" && !x.past);
    check(flat.length >= 40 && leaks.length === 0 && pastOnlyOurs.length === 0 && flat.some(x => x.past),
      `browser sets: ${flat.length} questions over topic sets (past only, mixed) and Auto sets: no reserved-year (2024–2026) or "As of" question; past-only sets only past questions`, { n: flat.length, leaks, pastOnlyOurs: pastOnlyOurs.length });
    const errs = log.errors.concat(log.console.filter(c => /^error/i.test(c)), log.failed);
    check(errs.length === 0, "no page errors, console errors or failed requests", errs.slice(0, 5));
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  const dir = fixtureTree();
  info("fixture tree (pyq items approved, test-only): " + dir);
  try {
    nodeChecks(dir);
    if (!NODE_ONLY) await browserChecks(dir);
  } catch (e) {
    check(false, "suite crashed", String(e && e.stack || e));
  }
  fs.rmSync(dir, { recursive: true, force: true });
  L.summary();
})();
