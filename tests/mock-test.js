#!/usr/bin/env node
/*
 * Full mock tests (platform P5, core/mock.js) for every non-SAT pack with
 * approved questions, on the real approved build (content-dist/).
 *
 *   node tests/mock-test.js          Node checks, then the browser
 *   node tests/mock-test.js node     Node checks only
 *
 * Node (the modules as the page loads them, the real packs and content):
 *   - papers from pack.json: JEE Main Paper 1, NEET, UPSC and MPSC GS Paper I
 *     and CSAT Paper II (separate sittings), JEE Advanced Paper 1 and 2, GRE's
 *     one sitting timed per section with the essay left out;
 *   - assembly from the real bank, without the questions below the difficulty
 *     floor (core/variety.js, owner 2026-11-20: no easy questions): every
 *     pack is a mini mock of what fits (JEE Main was a full 75 of 75 before
 *     the floor; it has 56 medium/hard questions that fit its pattern),
 *     never more than the pattern asks, no question twice, each question of
 *     its section's subject and type, time scaled to the share of questions;
 *     the workspace tile's count (manifest counts) agrees where there are no sets;
 *   - assembly from a bank big enough for every pattern (stand-ins for every
 *     chapter and type): a full mock for every pack, with the chapters spread
 *     by their syllabus weight;
 *   - marks per scheme (MOCK.score): +4/−1, numeric without negative marks,
 *     JEE Advanced partial marks, UPSC −1/3 and MPSC −1/4, blanks 0; per
 *     section and subject; CSAT's qualifying share reached or not; the chart
 *     fraction per series; the full-paper estimate;
 *   - storage: xp.<pack>.mocks is a known kind, device only (no merger, not in
 *     the server's pattern), listed as holding question IDs.
 * Browser (a Render-like build of this tree served as Render does,
 * tests/route-server.js, port MOCK_PORT, default 5586): one student, every
 * pack from the exam picker: the mock card ("coverage n of K chapters", mini
 * mock labels with the actual count), the start screen, the paper by
 * keyboard (Save & next, Mark for review & next, a choice left unsaved,
 * Clear response) with the palette's five states, the submit confirmation
 * inside the page (focus moves into it and back), marks per the pack's scheme,
 * results (sections, subjects, qualifying for CSAT, practice estimate) and the
 * review, history on the workspace and the chart's mock diamonds; JEE Main's
 * full mock and a JEE Main mini mock; a FULL mock of every paper of every
 * pack from the test-only fixture (tests/fixtures/mock-fixture.js, checked
 * absent from a Render-like build); time-up auto-submit with a fake clock
 * and the 10 / 5 / 1 minute announcements; a reload resumes the mock; the
 * keys a mock writes (xp.<pack>.mocks, the daily goal's counts and study
 * time across all exams, its banks' seen lists and weak spots; nothing
 * else); the study clock pauses on a hidden tab and stops when the paper
 * leaves the screen; the export's key list includes the mocks; 360 and
 * 1280 px with no overflow; dark mode. Screenshots: tests/screenshots/p5-*.png.
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.MOCK_PORT || 5586);
const NODE_ONLY = process.argv[2] === "node";
const PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const BANKS = { "jee-main": ["chem", "math-in", "phy"], "jee-adv": ["chem", "math-in", "phy"], neet: ["bio", "chem", "phy"], "upsc-pre": ["csat", "gs"], "mpsc-pre": ["ca", "csat", "gs", "mh-gs"] };
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const near = (a, b) => Math.abs(a - b) < 1e-6;

// Marks, computed here independently of core/scoring.js (as platform-practice-test.js).
function expectMarks(scheme, outcome) {
  const s = scheme || {};
  const wrong = s.wrong !== undefined ? s.wrong : s.otherwise !== undefined ? s.otherwise : 0;
  if (outcome.blank) return s.blank || 0;
  if (outcome.right) return s.full !== undefined ? s.full : s.correct;
  if (outcome.partial && s.full !== undefined) {
    const { chosenRight, keys } = outcome.partial;
    for (const r of s.partial || []) if (r.chosen === chosenRight && (r.minCorrect === undefined || keys >= r.minCorrect)) return r.marks;
  }
  return wrong;
}

// ── Node ──
function loadModules() {
  global.self = globalThis;
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
  global.addEventListener = () => {};
  const mem = {};
  global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
  global.localDateString = (d) => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  require(path.join(ROOT, "core", "storage-keys.js"));
  require(path.join(ROOT, "core", "scoring.js"));
  global.SPR = require(path.join(ROOT, "spr.js"));
  require(path.join(ROOT, "core", "qtypes.js"));
  require(path.join(ROOT, "core", "exam-packs.js"));
  require(path.join(ROOT, "core", "loader.js"));
  global.VARIETY = require(path.join(ROOT, "core", "variety.js"));
  // script.js dashSeries, as much of it as the runner's ctx reads.
  global.dashSeries = (p) => (p.json.dashboard.series || []).map(x => ({ key: x.key, label: x.key, inTotal: true, weight: 1 }));
  require(path.join(ROOT, "core", "runner.js"));
  require(path.join(ROOT, "core", "mock.js"));
  for (const id of PACKS.concat(["gre"])) require(path.join(ROOT, "packs", id, "pack.js"));
}
function realPool(id) {
  const st = global.LOADER.forPack(id);
  // As the page's pool (core/mock.js loadPool): only questions at or above the difficulty floor.
  return [].concat(...st.manifest.chunks.map(c => st.expand(c.id, readJson(path.join(ROOT, "content-dist", c.file))).questions)).filter(q => q._levels && q._levels[id] && global.VARIETY.servable(q._levels[id]));
}
// A deterministic random for repeatable plans.
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function nodeChecks() {
  loadModules();
  const M = global.MOCK, EP = global.EXAM_PACKS, K = global.STORAGE_KEYS, Q = global.QTYPES;
  // Papers.
  const shape = (id) => M.papers(EP.get(id)).map(p => [p.key, p.minutes, p.sections.filter(s => !s.written).reduce((a, s) => a + s.count, 0), p.sectionTimed]);
  const want = {
    "jee-main": [["paper", 180, 75, false]], neet: [["paper", 180, 180, false]],
    "upsc-pre": [["gs1", 120, 100, false], ["csat", 120, 80, false]], "mpsc-pre": [["gs1", 120, 100, false], ["csat", 120, 80, false]],
    "jee-adv": [["p1", 180, 48, false], ["p2", 180, 54, false]], gre: [["paper", 88, 54, true]],
  };
  for (const [id, w] of Object.entries(want)) check(JSON.stringify(shape(id)) === JSON.stringify(w), `papers: ${id} → ${w.map(x => x[0] + " " + x[2] + "q/" + x[1] + "min" + (x[3] ? " timed per section" : "")).join(", ")}`, shape(id));
  check(M.papers(EP.get("gre"))[0].sections.find(s => s.id === "awa").written, "papers: GRE's essay section is left out of the mock (written answers aren't marked)");
  const fm = (id, k) => M.fullMax(EP.get(id), M.papers(EP.get(id)).find(p => p.key === k));
  check(fm("jee-main", "paper") === 300 && fm("neet", "paper") === 720 && fm("upsc-pre", "gs1") === 200 && fm("upsc-pre", "csat") === 200 && fm("jee-adv", "p1") === 180 && fm("jee-adv", "p2") === 180 && fm("mpsc-pre", "csat") === 200,
    "papers: full marks from the schemes (JEE Main 300, NEET 720, UPSC 200 + 200, JEE Advanced 180 per paper, MPSC 200)");
  check(!!M.qualifyingOf(EP.get("upsc-pre"), M.papers(EP.get("upsc-pre"))[1]) && M.qualifyingOf(EP.get("upsc-pre"), M.papers(EP.get("upsc-pre"))[1]).minPercent === 33 && !M.qualifyingOf(EP.get("upsc-pre"), M.papers(EP.get("upsc-pre"))[0]) &&
    !!M.qualifyingOf(EP.get("mpsc-pre"), M.papers(EP.get("mpsc-pre"))[1]) && !M.qualifyingOf(EP.get("jee-main"), M.papers(EP.get("jee-main"))[0]),
    "papers: CSAT (UPSC, MPSC) is the qualifying paper (33%); GS Paper I and the other packs aren't");

  // Real bank.
  const C = (id) => global.RUNNER.ctxFor(EP.get(id));
  const SINGLE_LIKE = ["assertion-reason", "statement-count", "match-list"];
  for (const id of PACKS) {
    const p = EP.get(id), pool = realPool(id), ctx = C(id);
    for (const paper of M.papers(p)) {
      const pl = M.plan(p, paper, pool, { random: rng(7) });
      const ids = pl.questions.map(q => q._id);
      const fits = pl.sections.every(s => s.qs.every(q => {
        const ch = ctx.chapter[q._section];
        const subjOk = ch && (ch.subject === s.subject || (p.model.sections.find(x => x.id === s.subject) || { subjects: [] }).subjects.includes(ch.subject));
        const typeOk = s.set ? q._set && q.qtype === s.set.childQtype : s.qtype.includes(q.qtype) || (SINGLE_LIKE.includes(q.qtype) && s.qtype.includes("mcq-single"));
        return subjOk && typeOk;
      }));
      const within = pl.sections.every(s => s.qs.length <= s.want);
      const sets = new Map();
      pl.questions.forEach((q, i) => { if (q._set) (sets.get(q._set) || sets.set(q._set, []).get(q._set)).push(i); });
      const setsWhole = [...sets.entries()].every(([sid, at]) => at.every((x, k) => k === 0 || x === at[k - 1] + 1) && at.length === pool.filter(q => q._set === sid).length);
      const label = `${id} ${paper.key}: real bank`;
      check(new Set(ids).size === ids.length && ids.length === pl.n && within && fits && setsWhole, `${label}: ${pl.n} questions, none twice, each of its section's subject and type, within the pattern's counts, sets whole and together`, { n: pl.n, within, fits, setsWhole });
      check(pl.questions.every(q => q._pyq || global.VARIETY.servable(q._levels[id])), `${label}: no question below the difficulty floor (easy), past-paper questions exempt`);
      if (id === "jee-main" && !pl.mini) {
        check(!pl.mini && pl.n === 75 && pl.sections.every(s => s.qs.length === s.count) && pl.minutes === 180, `${label}: a FULL mock (75 of 75, every section at its count, 180 minutes)`, pl.sections.map(s => s.id + ":" + s.qs.length));
        // Chapter spread by weight: in each section, no chapter is more than one question under its weighted share unless it ran out.
        const wt = {};
        for (const sec of EP.syllabus(id)) for (const sub of sec.subjects) for (const c of sub.chapters) wt[c.id] = c.weight;
        const spread = pl.sections.every(s => {
          const avail = {};
          for (const q of pool) if (s.qtype.includes(q.qtype) || (SINGLE_LIKE.includes(q.qtype) && s.qtype.includes("mcq-single"))) { const ch = ctx.chapter[q._section]; if (ch && ch.subject === s.subject) avail[q._section] = (avail[q._section] || 0) + 1; }
          const chs = Object.keys(avail), tot = chs.reduce((a, c) => a + (wt[c] || 0), 0);
          return chs.every(c => { const got = s.qs.filter(q => q._section === c).length; return got >= Math.min(avail[c], Math.floor(s.count * (wt[c] || 0) / tot) - 1); });
        });
        check(spread, `${label}: chapters spread by their syllabus weight in every section`);
      } else if (id === "upsc-pre" || id === "mpsc-pre") {
        // With the approved previous year papers (pyq-release) both papers fill.
        check(!pl.mini && pl.n === pl.want && pl.minutes === paper.minutes, `${label}: a FULL mock (${pl.n} of ${pl.want}, ${pl.minutes} minutes)`, pl.n);
      } else {
        check(pl.mini && pl.n < pl.want && pl.minutes === Math.max(1, Math.ceil(paper.minutes * pl.n / pl.want)), `${label}: a MINI mock of ${pl.n} of ${pl.want} questions, time scaled to ${pl.minutes} of ${paper.minutes} minutes`);
        // Every section takes all that fits (nothing fitting left over while it's short).
        const left = pool.filter(q => !ids.includes(q._id) && !q._set);
        const greedy = pl.sections.every(s => s.qs.length === s.want || !left.some(q => { const ch = ctx.chapter[q._section]; const subjOk = ch && (ch.subject === s.subject || (p.model.sections.find(x => x.id === s.subject) || { subjects: [] }).subjects.includes(ch.subject)); return subjOk && !s.set && s.qtype.includes(q.qtype); }));
        check(greedy, `${label}: a short section has taken every question of its type it could (never padded, nothing left unused)`);
      }
      const pc = M.planFromCounts(p, paper);
      if (!pool.some(q => q._set)) check(pc.n === pl.n && pc.mini === pl.mini, `${label}: the workspace tile's count from the manifest (${pc.n}) is the paper's`);
      const cov = M.coverage(p, paper);
      check(cov.K > 0 && cov.n > 0 && cov.n <= cov.K, `${label}: coverage ${cov.n} of ${cov.K} chapters`);
    }
  }
  // A bank big enough for every pattern: a full mock for every pack, spread by weight.
  for (const id of PACKS) {
    const p = EP.get(id), ctx = C(id);
    for (const paper of M.papers(p)) {
      const pool = [];
      let k = 0;
      for (const s of paper.sections) {
        const subjects = (p.model.sections.find(x => x.id === s.subject) || { subjects: [s.subject] }).subjects;
        const chapters = p.model.subjects.filter(x => subjects.includes(x.id)).flatMap(x => x.topics);
        for (const ch of chapters) for (let i = 0; i < 60; i++) {
          if (s.set) pool.push({ _id: "x:" + k++, _section: ch, qtype: s.set.childQtype, _set: "set-" + ch + "-" + i }, { _id: "x:" + k++, _section: ch, qtype: s.set.childQtype, _set: "set-" + ch + "-" + i });
          else pool.push({ _id: "x:" + k++, _section: ch, qtype: s.qtype.find(t => t !== "set") });
        }
      }
      // The runner's chapters are the ones with real questions: give every syllabus chapter one.
      const saved = ctx.chapter;
      const all = {};
      for (const s of p.model.subjects) for (const t of s.topics) all[t] = { id: t, name: t, subject: s.id, series: (p.model.sections.find(x => x.subjects.includes(s.id)) || {}).id || s.id, count: 1 };
      ctx.chapter = all;
      const ord = ctx.order; ctx.order = Object.keys(all);
      const pl = M.plan(p, paper, pool, { random: rng(3) });
      const wt = {};
      for (const sec of EP.syllabus(id)) for (const sub of sec.subjects) for (const c of sub.chapters) wt[c.id] = c.weight;
      const spread = pl.sections.every(s => {
        const chs = [...new Set(pool.filter(q => s.qs.length && (s.set ? q._set : true) && q.qtype === (s.set ? s.set.childQtype : s.qtype.find(t => t !== "set")) && all[q._section] && (all[q._section].subject === s.subject || all[q._section].series === s.subject)).map(q => q._section))];
        const known = chs.map(c => wt[c]).filter(w => w > 0);
        const fb = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
        const tot = chs.reduce((a, c) => a + (wt[c] > 0 ? wt[c] : fb), 0);
        return chs.every(c => Math.abs(s.qs.filter(q => q._section === c).length - s.count * (wt[c] > 0 ? wt[c] : fb) / tot) <= (s.set ? 2.01 : 1.01));
      });
      ctx.chapter = saved; ctx.order = ord;
      check(!pl.mini && pl.n === pl.want && pl.sections.every(s => s.qs.length === s.want) && pl.minutes === paper.minutes && spread,
        `${id} ${paper.key}: with a big enough bank, a FULL mock (${pl.n} of ${pl.want}, ${pl.minutes} minutes), each chapter within a question of its weighted share`, { n: pl.n, want: pl.want, spread });
    }
  }
  // GRE (held back): one sitting, a clock per section; each section's time scales on its own.
  {
    const p = EP.get("gre"), paper = M.papers(p)[0];
    const pool = [];
    const ok = !!paper;
    check(ok && paper.sectionTimed && paper.sections.filter(s => !s.written).every(s => s.minutes > 0), "GRE (held): its paper is timed per section (18 + 23 + 21 + 26 minutes), ready for when the hold lifts", pool.length);
  }

  // Marks per scheme through MOCK.score.
  const answerFor = (q, how) => {
    const t = Q.of(q);
    if (t.typed) { const v = q.answers && q.answers.length ? String(q.answers[0]) : String((q.numeric.range[0] + q.numeric.range[1]) / 2); return how === "right" ? v : String(Number(v.split("/")[0]) + 1000); }
    if (q.blanks) return q.correct.map((c, b) => (how === "right" || b > 0 ? c : (c + 1) % q.blanks[b].length));
    if (Array.isArray(q.correct)) {
      if (how === "right") return q.correct.slice();
      if (how === "partial") return q.correct.slice(0, q.correct.length - 1);
      const wrongI = [...Array(q.options.length).keys()].find(i => !q.correct.includes(i));
      return [q.correct[0], wrongI].sort((a, b) => a - b);
    }
    return how === "right" ? q.correct : (q.correct + 1) % q.options.length;
  };
  for (const id of PACKS) {
    const p = EP.get(id), pool = realPool(id);
    for (const paper of M.papers(p)) {
      const pl = M.plan(p, paper, pool, { random: rng(11) });
      const secIdx = [];
      pl.sections.forEach((s, si) => s.qs.forEach(() => secIdx.push(si)));
      const plan = pl.questions.map((q, i) => {
        if (i % 5 === 4) return "blank";
        if (Array.isArray(q.correct) && !q.blanks && q.correct.length >= 2 && i % 5 === 3) return "partial";
        return i % 5 === 1 ? "wrong" : "right";
      });
      const live = { id: "t", label: "t", startedAt: Date.now() - 600000, endsAt: Date.now() + 600000, minutes: pl.minutes, mini: pl.mini, want: pl.want, sec: secIdx,
        ans: pl.questions.map((q, i) => (plan[i] === "blank" ? null : answerFor(q, plan[i]))), mark: pl.questions.map(() => 0), qMs: pl.questions.map(() => 1000), secMs: pl.sections.map(() => 5000) };
      const e = M.score(p, paper, live, pl.questions, pl.sections, false);
      const exp = pl.questions.map((q, i) => {
        const sch = p.json.marking[pl.sections[secIdx[i]].marking];
        const outcome = plan[i] === "blank" ? { blank: true } : plan[i] === "right" ? { right: true } : plan[i] === "partial" ? { partial: { chosenRight: q.correct.length - 1, keys: q.correct.length } } : {};
        return expectMarks(sch, outcome);
      });
      const per = e.items.every((it, i) => near(it[3], Math.round(exp[i] * 10000) / 10000));
      const sumExp = Math.round(exp.reduce((a, b) => a + b, 0) * 100) / 100;
      const secSums = e.sections.every(s => Math.abs(s.marks - e.items.filter(it => pl.sections[it[1]].id === s.id).reduce((a, it) => a + it[3], 0)) < 0.006);
      const counts = e.total.att === plan.filter(x => x !== "blank").length && e.total.n - e.total.att === plan.filter(x => x === "blank").length && e.total.cor === plan.filter(x => x === "right").length;
      check(per && Math.abs(e.total.marks - sumExp) < 0.006 && secSums && counts, `${id} ${paper.key}: marks per the scheme for every answer (right, wrong, partial, blank): total ${e.total.marks} of ${e.total.max}; sections add up; attempted ${e.total.att}, correct ${e.total.cor}`,
        e.items.filter((it, i) => !near(it[3], exp[i])).slice(0, 3).map(it => [it[0], it[3]]));
      const negs = e.items.filter(it => it[3] < 0);
      if (id === "upsc-pre") check(negs.length && negs.every(it => near(it[3], paper.key === "gs1" ? -0.6667 : -0.8333)), `${id} ${paper.key}: a wrong answer loses a third of its marks`, negs.slice(0, 2));
      if (id === "mpsc-pre") check(negs.length && negs.every(it => near(it[3], paper.key === "gs1" ? -0.5 : -0.625)), `${id} ${paper.key}: a wrong answer loses a quarter of its marks`, negs.slice(0, 2));
      if (id === "jee-adv") check(e.items.some(it => it[4] === "p" && it[3] > 0) && pl.questions.every((q, i) => !(q.qtype === "numeric" && plan[i] === "wrong") || e.items[i][3] === 0), `${id} ${paper.key}: partial marks for a multi-correct answer, no negative mark for a wrong numerical answer`);
      if (id === "jee-main") check(pl.questions.every((q, i) => !(q.qtype === "numeric" && plan[i] === "wrong") || e.items[i][3] === -1) && e.items.some(it => it[3] === -1), `${id}: a wrong numerical answer is −1 in JEE Main (its scheme), a wrong choice −1`);
      // Series fractions and estimate.
      const seriesOk = Object.entries(e.series).every(([k, v]) => near(v.f, Math.round(Math.max(0, Math.min(1, v.marks / v.max)) * 10000) / 10000));
      check(seriesOk && Object.keys(e.series).length >= 1 && (!e.est || e.est.max === M.fullMax(p, paper)), `${id} ${paper.key}: the chart gets marks of the available marks per series (${Object.keys(e.series).join(", ")}); the estimate is on the full paper's ${M.fullMax(p, paper)}`);
      const cv = M.coverage(p, paper);
      check(e.cov && e.cov.n === cv.n && e.cov.K === cv.K && (pl.mini ? e.est === null : e.est && e.est.max === M.fullMax(p, paper)),
        `${id} ${paper.key}: the stored mock keeps its coverage (${cv.n} of ${cv.K} chapters) and ${pl.mini ? "no full-paper figure (mini mock)" : "the full-length estimate"}`, { cov: e.cov, est: e.est });
      const asFull = M.score(p, paper, Object.assign({}, live, { mini: false }), pl.questions, pl.sections, false);
      check(asFull.est && asFull.est.max === M.fullMax(p, paper) && asFull.est.marks === Math.round(Math.max(0, asFull.total.marks) / asFull.total.max * M.fullMax(p, paper)),
        `${id} ${paper.key}: a full-length mock keeps its estimate on the paper's ${M.fullMax(p, paper)} marks`);
      if (M.qualifyingOf(p, paper)) {
        check(e.qual && near(e.qual.need, Math.round(e.total.max * 0.33 * 100) / 100) && e.qual.ok === (e.total.marks >= e.qual.need - 1e-9) && e.qual.fullNeed === 66 && e.qual.fullMax === 200,
          `${id} csat: qualifying: ${e.total.marks} of ${e.total.max} against 33% (${e.qual && e.qual.need}); the real paper's 66 of 200 named`, e.qual);
        const none = M.score(p, paper, Object.assign({}, live, { ans: live.ans.map(() => null) }), pl.questions, pl.sections, false);
        check(none.qual && none.qual.ok === false && none.total.marks === 0, `${id} csat: an empty paper is below the qualifying mark`);
      } else check(!e.qual, `${id} ${paper.key}: not a qualifying paper`);
    }
  }
  // Storage.
  const d = K.describe("xp.neet.mocks");
  check(d && d.family === "pack" && d.kind === "mocks" && d.sync === false && d.merge === null && d.idKey === true && K.packKey("jee-adv", "mocks") === "xp.jee-adv.mocks" &&
    !K.XP_PACK_PATTERN.includes("mocks") && !K.serverKeyOk("xp.sat.mocks") && !K.serverKeyOk("xp.neet.mocks") && K.strategyFor("xp.neet.mocks") === null,
    "storage: xp.<pack>.mocks is a known pack kind, device only (no merger, not in the server's pattern), holding question IDs", d);
  const priv = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  check(/Mock test results for the exams other than the paused practice for the US college-entrance tests/.test(priv) && /stay on your device and aren't sent to us; they're included when you download your data/.test(priv) && /The device keeps your last 20 finished mocks for each exam; older ones are removed\./.test(priv),
    "privacy: the notice lists mock test results, kept on the device (the last 20 per exam) and in the data export");
  const mockSrc = fs.readFileSync(path.join(ROOT, "core", "mock.js"), "utf8");
  check(/const HISTORY_CAP = 20;/.test(mockSrc), "retention: the device keeps the last 20 finished mocks per pack (HISTORY_CAP), as the privacy notice says");
  // Compliance F1: "full-length", never "full mock", in anything the mock code or its screens say.
  const fullMock = (mockSrc + fs.readFileSync(path.join(ROOT, "index.html"), "utf8")).match(/full mock/gi) || [];
  check(fullMock.length === 0 && /"Start full-length mock"/.test(mockSrc) && />Mock tests<\/h2>/.test(mockSrc) && /with questions from our question bank\./.test(mockSrc) && !/bank so far|covers so far|needs so far|only some chapters|Coverage " \+|coverage \$\{/.test(mockSrc),
    "F1: the card is \"Mock tests\", the button \"Start full-length mock\", the intro says the questions come from our question bank; no \"so far\" or coverage line (owner, 2026-11-21); no \"full mock\" anywhere", fullMock);
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"), ry = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8"), html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  check(/"core\/mock\.js"/.test(sw) && /core\/runner\.js core\/mock\.js/.test(ry) && /public\/core\/mock\.js/.test(ry) && /data-app-src="core\/mock\.js\?v=\d+"/.test(html), "shell: core/mock.js is published (render.yaml), precached (sw.js) and loaded after core/runner.js (index.html)");
}

// ── Browser ──
const sel = (id) => "#" + id;
async function visibleScreen(page, id, timeout = 30000) {
  await page.waitForFunction((x) => { const e = document.getElementById(x); return e && !e.hidden; }, { timeout }, id);
}
async function home(page, id) {
  await page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice"); return h && !h.hidden && p && !p.hidden && RUNNER.pack() && RUNNER.pack().id === x && document.getElementById("mkHome") && document.getElementById("ehPatternBody").children.length > 0 && !document.querySelector("#ehPatternBody [data-eh-retry]"); }, { timeout: 30000 }, id);
  // showScreen scrolls to the top smoothly: a click computed mid-scroll lands
  // in the wrong place, so let it finish (the workspace draws once per open).
  await L.sleep(300);
}
async function openPack(page, id) {
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 15000 });
  await page.click(`.exam-option[data-exam="${id}"]`);
  await home(page, id);
}
async function toPicker(page) {
  await L.clickVisible(page, "[data-eh-pick], #ehPick");
  await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
}
// The question on screen, for answering by keys.
async function qinfo(page) {
  return page.evaluate(() => {
    const r = MOCK.state(), i = r.live.cur, q = r.questions[i], t = QTYPES.of(q);
    const sec = r.sections[r.live.sec[i]];
    return { i, id: q._id, qtype: q.qtype, typed: t.typed, correct: q.correct, n: t.choices(q), answers: q.answers || null, range: (q.numeric && q.numeric.range) || null,
      blanks: q.blanks ? q.blanks.map(b => b.length) : null, fraction: !!(q.numeric && q.numeric.entry === "fraction"), scheme: EXAM_PACKS.get(r.pack).json.marking[sec.marking] };
  });
}
// Chooses an answer by keyboard (no Enter). how: right | wrong | partial.
async function choose(page, how) {
  const q = await qinfo(page);
  const letter = (i) => String.fromCharCode(97 + i);
  let outcome = { right: how === "right" };
  if (q.typed) {
    let v = q.answers && q.answers.length ? String(q.answers[0]) : String((q.range[0] + q.range[1]) / 2);
    if (how !== "right") { const [n, d] = v.split("/"); v = d ? String(Number(n) + Number(d)) + "/" + d : String(Math.round((Number(v) + 7) * 100) / 100); if (q.range) v = String(q.range[1] + 10); }
    if (q.fraction) { const [n, d] = v.split("/"); await page.keyboard.type(n); await page.focus("#mkOptions #sprDen"); await page.keyboard.type(d || "1"); }
    else await page.keyboard.type(v);
  } else if (q.blanks) {
    let start = 0;
    for (let b = 0; b < q.blanks.length; b++) { let c = q.correct[b]; if (how !== "right" && b === 0) c = (c + 1) % q.blanks[b]; await page.keyboard.press(letter(start + c)); start += q.blanks[b]; }
  } else if (Array.isArray(q.correct)) {
    let picks = q.correct.slice();
    if (how === "partial" && q.correct.length >= 2) { picks = q.correct.slice(0, q.correct.length - 1); outcome = { partial: { chosenRight: picks.length, keys: q.correct.length } }; }
    else if (how !== "right") { const w = [...Array(q.n).keys()].find(i => !q.correct.includes(i)); picks = [q.correct[0], w]; outcome = {}; }
    for (const i of picks) await page.keyboard.press(letter(i));
  } else await page.keyboard.press(letter(how === "right" ? q.correct : (q.correct + 1) % q.n));
  return { q, outcome, want: expectMarks(q.scheme, outcome) };
}
// Every question's state (MOCK.states()), checked against the palette buttons on show.
async function palette(page) {
  return page.evaluate(() => {
    const all = MOCK.states();
    const shown = [...document.querySelectorAll("#mkPalette .mk-pal")].map(b => [Number(b.dataset.mkQ), ["not-visited", "not-answered", "answered", "marked", "answered-marked"].find(c => b.classList.contains("mk-" + c))]);
    const out = Object.fromEntries(all.map((x, i) => [i, x]));
    out.shownOk = shown.length > 0 && shown.every(([i, c]) => all[i] === c);
    return out;
  });
}
async function startFromTile(page, key) {
  await page.click(`[data-mk-open="${key}"]`);
  await visibleScreen(page, "mkIntro");
  await page.waitForFunction(() => !document.getElementById("mkIntroStart").disabled, { timeout: 30000 });
}
async function startIntro(page) {
  await page.focus("#mkIntroStart");
  await page.keyboard.press("Enter");
  await visibleScreen(page, "mkTest");
  await page.waitForFunction(() => MOCK.state() && document.activeElement && document.activeElement.id === "mkQCard", { timeout: 10000 });
}
async function submitViaDialog(page) {
  await page.focus("#mkSubmitBtn");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  const focusIn = await page.evaluate(() => document.activeElement && document.activeElement.id);
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement && document.activeElement.id);
  await page.keyboard.press("Enter");   // "Yes, submit"
  await visibleScreen(page, "mkResults");
  return { focusIn, next };
}
const lsSnap = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
const changedKeys = (a, b) => [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k => a[k] !== b[k]).sort();

async function browserChecks() {
  const RS = require("./route-server");
  const { server, dir } = await RS.start({ port: PORT });
  // The fixture never ships: a Render-like build of this tree has no copy of it and no mention.
  {
    const found = [];
    const walk = (d) => { for (const f of fs.readdirSync(d)) { const x = path.join(d, f); const st = fs.statSync(x); if (st.isDirectory()) walk(x); else if (/mock-fixture/.test(f) || (/\.(js|html|json|webmanifest)$/.test(f) && st.size < 5e6 && /MOCK_FIXTURE|mock-fixture/.test(fs.readFileSync(x, "utf8")))) found.push(path.relative(dir, x)); } };
    walk(dir);
    const ry = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
    check(found.length === 0 && !/fixtures|mock-fixture/.test(ry), "fixture: tests/fixtures/mock-fixture.js is test-only: the Render-like build has no copy or mention of it, and render.yaml doesn't name it", found);
  }
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  // puppeteer names console.warn "warn" (lib.js listens for "warning"): the page's caught failures.
  page.on("console", m => { if (m.type() === "warn") log.console.push("warning: " + m.text()); });
  page._dialogAction = "accept";
  const shots = [];
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });

    for (const id of PACKS) {
      await openPack(page, id);
      // The mock card: a tile per paper, mini label; no coverage line (owner, 2026-11-21).
      const tiles = await page.$$eval(".mk-paper", els => els.map(e => ({ key: e.dataset.mkPaper, cover: e.querySelector(".mk-paper-cover") ? "shown" : "", text: e.textContent, mini: (e.querySelector(".mk-paper-mini") || {}).textContent || "", btn: (e.querySelector("[data-mk-open]") || {}).textContent || "", facts: e.querySelector(".mk-paper-facts").textContent })));
      const paperKeys = await page.evaluate((x) => MOCK.papers(EXAM_PACKS.get(x)).map(p => p.key), id);
      check(JSON.stringify(tiles.map(t => t.key)) === JSON.stringify(paperKeys) && tiles.every(t => t.cover === "" && !/so far|coverage/i.test(t.text)),
        `${id}: the workspace offers a mock per paper (${paperKeys.join(", ")}), none with a "so far" or coverage line`, tiles);
      // Since the difficulty floor JEE, NEET and GRE banks don't fill a paper (JEE Main: 56 of 75), so their tiles are mini mocks;
      // UPSC and MPSC fill both papers with the approved previous year papers (exempt from the floor).
      const fullPack = id === "upsc-pre" || id === "mpsc-pre";
      check(fullPack ? tiles.every(t => t.btn === "Start full-length mock" && !t.mini) : tiles.every(t => /A mini mock in this paper's pattern: \d+ questions in/.test(t.mini) && !/ of \d+|enough|yet/.test(t.mini) && t.btn === "Start mini mock"),
        `${id}: ${fullPack ? "full mocks (enough questions)" : "mini mocks labelled with the actual count"}: ${tiles.map(t => t.btn + " · " + t.facts).join(" | ")}`, tiles.map(t => t.mini));
      if (id === "jee-main" || id === "upsc-pre") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-" + id + "-home-1280")));

      const key = paperKeys[id === "upsc-pre" || id === "mpsc-pre" ? 1 : 0];   // CSAT for UPSC/MPSC (qualifying)
      await startFromTile(page, key);
      const intro = await page.evaluate(() => ({ n: MOCK.intro().plan.n, want: MOCK.intro().plan.want, mini: MOCK.intro().plan.mini, minutes: MOCK.intro().plan.minutes, note: (document.getElementById("mkMiniNote") || {}).textContent || "", rules: document.querySelectorAll(".mk-rules li").length, focus: document.activeElement && document.activeElement.id, title: document.getElementById("mkIntroTitle").textContent }));
      check(intro.focus === "mkIntroTitle" && intro.rules >= 5 && (intro.mini ? intro.note.startsWith("Mini mock: " + intro.n + " questions.") && !/ of \d+ questions|enough|yet/.test(intro.note) : !intro.note && intro.n === intro.want),
        `${id} ${key}: the start screen shows the pattern, the rules and ${intro.mini ? "\"Mini mock: " + intro.n + " questions\" (" + intro.minutes + " min)" : "the full " + intro.n + " questions"}; focus on its heading`, intro);
      if (id === "jee-adv" || id === "mpsc-pre") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-" + id + "-intro-1280")));
      const before = await lsSnap(page);
      await startIntro(page);
      const st0 = await page.evaluate(() => ({ n: MOCK.state().questions.length, tabs: document.querySelectorAll("#mkTabs .mk-tab").length, timer: document.getElementById("mkTimer").textContent, left: Math.round((MOCK.state().live.endsAt - Date.now()) / 60000) }));
      check(st0.n === intro.n && st0.left === intro.minutes && /^\d+:\d\d(:\d\d)?$/.test(st0.timer), `${id} ${key}: the paper starts with ${st0.n} questions and a ${intro.minutes}-minute countdown (${st0.timer}), focus on the question`, st0);
      if (id === "jee-main") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-jee-main-test-1280", false)));

      // By keyboard: 0 right + Save & next (Enter); 1 wrong + Enter; 2 Mark for review & next (no answer);
      // 3 answer + Mark for review & next; 4 choose, then Next (unsaved: dropped); 5 answer, save, back, Clear response.
      const exp = {};
      let a = await choose(page, "right"); exp[a.q.i] = a.want; await page.keyboard.press("Enter");
      await page.waitForFunction(() => MOCK.state().live.cur === 1, { timeout: 5000 });
      a = await choose(page, "wrong"); exp[a.q.i] = a.want;
      const unsavedShown = await page.evaluate(() => !document.getElementById("mkUnsaved").hidden);
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => MOCK.state().live.cur === 2, { timeout: 5000 });
      await page.click("#mkMarkNext");
      await page.waitForFunction(() => MOCK.state().live.cur === 3, { timeout: 5000 });
      a = await choose(page, "right"); exp[a.q.i] = a.want;
      await page.click("#mkMarkNext");
      await page.waitForFunction(() => MOCK.state().live.cur === 4, { timeout: 5000 });
      a = await choose(page, "right");
      const warn = await page.evaluate(() => !document.getElementById("mkUnsaved").hidden && document.getElementById("mkUnsaved").textContent);
      await page.click("#mkNext");
      await page.waitForFunction(() => MOCK.state().live.cur === 5, { timeout: 5000 });
      a = await choose(page, "right"); await page.keyboard.press("Enter");
      await page.waitForFunction(() => MOCK.state().live.cur === 6 || MOCK.state().live.ans[5] !== null, { timeout: 5000 });
      if (await page.evaluate(() => MOCK.state().live.cur !== 5)) await page.click("#mkPrev");
      await page.waitForFunction(() => MOCK.state().live.cur === 5, { timeout: 5000 });
      await page.click("#mkClear");
      await page.waitForFunction(() => MOCK.state().live.ans[5] === null, { timeout: 5000 });
      const pal = await palette(page);
      const states = [pal[0], pal[1], pal[2], pal[3], pal[4], pal[5], pal[7]];
      check(pal.shownOk && unsavedShown && !!warn && JSON.stringify(states) === JSON.stringify(["answered", "answered", "marked", "answered-marked", "not-answered", "not-answered", "not-visited"]),
        `${id}: palette states after Save & next, Mark for review & next, an unsaved choice ("${String(warn).slice(0, 30)}…") and Clear response: ${states.join(", ")}`, { pal, unsavedShown, warn });
      const legend = await page.$$eval("#mkLegend .mk-legend-item", els => els.map(e => e.textContent));
      const aria = await page.$eval('[data-mk-q="3"]', b => b.getAttribute("aria-label"));
      check(legend.length === 5 && /answered and marked for review/.test(aria), `${id}: the legend counts all five states; palette buttons say their state (${aria})`, legend);
      // Reload resumes (JEE Advanced): same answers, same question, same deadline.
      if (id === "jee-adv") {
        const was = await page.evaluate(() => ({ ans: JSON.stringify(MOCK.state().live.ans), cur: MOCK.state().live.cur, endsAt: MOCK.state().live.endsAt, mark: JSON.stringify(MOCK.state().live.mark) }));
        await page.reload({ waitUntil: "load" });
        await visibleScreen(page, "mkTest", 30000);
        await page.waitForFunction(() => MOCK.state(), { timeout: 10000 });
        const now = await page.evaluate(() => ({ ans: JSON.stringify(MOCK.state().live.ans), cur: MOCK.state().live.cur, endsAt: MOCK.state().live.endsAt, mark: JSON.stringify(MOCK.state().live.mark) }));
        check(JSON.stringify(was) === JSON.stringify(now), `${id}: a reload resumes the mock where it was (answers, marks, the question on screen) with the same deadline: the timer didn't pause`, { was, now });
        const pal2 = await palette(page);
        check(pal2.shownOk && pal2[3] === "answered-marked" && pal2[2] === "marked", `${id}: the palette after the reload keeps its states`, pal2);
      }
      // Submit through the confirmation in the page.
      await page.focus("#mkSubmitBtn");
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
      const dlg = await page.evaluate(() => ({ focus: document.activeElement && document.activeElement.id, rows: document.querySelectorAll("#mkDlgBody tbody tr").length, text: document.getElementById("mkDlgBody").textContent }));
      if (id === "neet") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-neet-submit-1280", false)));
      await page.keyboard.press("Enter");   // "Back to the test"
      await page.waitForFunction(() => !document.getElementById("mkDialog").open, { timeout: 5000 });
      const back = await page.evaluate(() => document.activeElement && document.activeElement.id);
      check(dlg.focus === "mkDlgBack" && dlg.rows >= 1 && back === "mkSubmitBtn" && !(await page.evaluate(() => document.getElementById("mkResults").hidden === false)),
        `${id}: Submit asks inside the page (answered / not answered / marked / not visited per section); focus starts on "Back to the test" and returns to Submit`, { dlg, back });
      const sub = await submitViaDialog(page);
      check(sub.focusIn === "mkDlgBack" && sub.next === "mkDlgSubmit", `${id}: "Yes, submit" by keyboard`, sub);
      const res = await page.evaluate(() => {
        const e = MOCK.last().entry;
        return { e, focus: document.activeElement && document.activeElement.id, marks: document.querySelector("#mkResMarks dd").textContent, att: document.querySelector("#mkResAtt dd").textContent, acc: document.querySelector("#mkResAcc dd").textContent, time: document.querySelector("#mkResTime dd").textContent,
          secRows: document.querySelectorAll("#mkResSections tbody tr").length, qual: document.getElementById("mkResQual").hidden ? null : document.getElementById("mkResQual").textContent, est: document.getElementById("mkResEstimate").textContent,
          review: document.querySelectorAll("#mkReview .pf-review-item").length, meta: document.getElementById("mkResMeta").textContent };
      });
      const items = res.e.items;
      const marksOk = Object.entries(exp).every(([i, w]) => near(items[i][3], w)) && items.filter((it, i) => !(i in exp)).every(it => it[3] === 0 && it[4] === "b");
      check(marksOk && near(res.e.total.marks, Math.round(Object.values(exp).reduce((x, y) => x + y, 0) * 100) / 100) && res.e.total.att === Object.keys(exp).length,
        `${id}: marks per the scheme: only the saved answers count (${Object.values(exp).map(v => (v > 0 ? "+" : "") + v).join(", ")}); the unsaved and cleared ones are unattempted; total ${res.marks}`, { exp, items: items.slice(0, 7) });
      check(res.focus === "mkResTitle" && /^\d+ of \d+$/.test(res.att) && /%$/.test(res.acc) && / of /.test(res.time) && res.secRows >= 1 && res.review === items.length && !/Coverage/.test(res.meta) && res.e.cov && Number.isFinite(res.e.cov.n) && Number.isFinite(res.e.cov.K) &&
        (intro.mini ? res.meta.includes("Mini mock: " + intro.n + " questions") && res.est === "" && res.e.est === null : res.est.includes(MOCK_ROUGH)),
        `${id}: results: marks ${res.marks}, attempted ${res.att}, accuracy ${res.acc}, time ${res.time}, ${res.secRows} section row(s), a review of all ${res.review}, "${res.meta}"${intro.mini ? ": a mini mock, so only its own marks (no full-paper figure)" : " with the practice estimate"}; focus on the heading`, { meta: res.meta, est: res.est });
      if (key === "csat") check(!!res.qual && /This paper is qualifying/.test(res.qual) && /33%/.test(res.qual) && /66 of 200/.test(res.qual) && /don't count toward the merit list/.test(res.qual) && /Below the qualifying mark|Qualifying mark reached/.test(res.qual),
        `${id}: CSAT shows whether it reached the qualifying mark, as qualifying: "${(res.qual || "").slice(0, 60)}…"`, res.qual);
      else check(res.qual === null, `${id}: no qualifying line for a paper that counts`);
      // Review with explanation.
      await page.click("#mkReview .pf-review-item:nth-child(1) summary");
      const rv = await page.$eval("#mkReview .pf-review-item:nth-child(1) .detail-body", el => ({ expl: !!el.querySelector(".feedback-explanation"), opts: el.querySelectorAll(".detail-option").length, text: el.textContent.length }));
      check(rv.expl && rv.opts >= 1 && rv.text > 40, `${id}: the review shows the question, your answer and the right one, and the explanation`, rv);
      if (id === "upsc-pre" || id === "jee-adv") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-" + id + "-results-1280")));
      // Keys a mock writes: its own xp.<pack>.mocks, the platform-wide daily
      // goal counts and study time (as practice sets do, coordinator P5), and
      // its banks' seen lists and weak spots. Nothing else: no practice keys
      // (scores, level, plan, practice) and no SAT key.
      const after = await lsSnap(page);
      const ch = changedKeys(before, after);
      const mine = new RegExp("^xp\\.(" + BANKS[id].map(b => b.replace(/[-.]/g, "\\$&")).join("|") + ")\\.(seen|mistakes)$");
      const allowed = (k) => k === "xp." + id + ".mocks" || k === "sat-prep-daily" || k === "sat-prep-study-time" || mine.test(k);
      const today = await page.evaluate(() => localDateString());
      const dBefore = (JSON.parse(before["sat-prep-daily"] || "{}")[today]) || { q: 0, c: 0 }, dAfter = JSON.parse(after["sat-prep-daily"] || "{}")[today] || { q: 0, c: 0 };
      const att = res.e.total.att, cor = res.e.total.cor;
      const answeredIds = items.filter(it => it[4] !== "b").map(it => it[0]), wrongIds = items.filter(it => it[4] === "w" || it[4] === "p").map(it => it[0]);
      const seenAll = Object.keys(after).filter(k => /\.seen$/.test(k) && mine.test(k)).flatMap(k => JSON.parse(after[k]));
      const mist = Object.assign({}, ...Object.keys(after).filter(k => /\.mistakes$/.test(k) && mine.test(k)).map(k => JSON.parse(after[k])));
      // (UPSC and MPSC share the csat and gs banks: a weak spot from the other pack's mock may be there already.)
      const mistBefore = Object.assign({}, ...Object.keys(before).filter(k => /\.mistakes$/.test(k) && mine.test(k)).map(k => JSON.parse(before[k])));
      check(ch.every(allowed) && ch.includes("xp." + id + ".mocks") && ch.includes("sat-prep-daily") && dAfter.q - dBefore.q === att && dAfter.c - dBefore.c === cor,
        `${id}: the mock wrote xp.${id}.mocks and the daily goal's counts across all exams (+${att} answered, +${cor} right), plus study time and its banks' seen / weak spots only: no practice or SAT key`, { ch, dBefore, dAfter, att, cor });
      check(answeredIds.every(x => seenAll.includes(x)) && wrongIds.length >= 1 && wrongIds.every(x => mist[x] && mist[x].s === 0) && !items.filter(it => it[4] === "b").some(it => mist[it[0]] && !mistBefore[it[0]]),
        `${id}: answered questions are now seen; the wrong one(s) are weak spots (${wrongIds.length}); unanswered ones aren't`, { wrongIds, inMist: wrongIds.map(x => !!mist[x]) });
      // History and chart diamonds.
      await page.click("#mkResHome");
      await home(page, id);
      const hc = await page.evaluate(() => ({ hist: document.querySelectorAll("#mkHistory .mk-hist-item").length, cov: [...document.querySelectorAll("#mkHistory .mk-hist-cov")].map(e => e.textContent), diamonds: document.querySelectorAll("#progressSvg path.chart-mock").length, legend: [...document.querySelectorAll("#progressChart .legend-item")].map(e => e.textContent.trim()), head: [...document.querySelectorAll("#chartTable thead th")].map(e => e.textContent) }));
      check(hc.hist >= 1 && hc.cov.length === 0 && (intro.mini ? hc.diamonds === 0 && (hc.head.length === 0 || hc.head.includes("Mock test")) : hc.diamonds >= 1 && hc.head.includes("Mock test")) && hc.legend.includes("Mock test"),
        `${id}: the workspace lists the mock in its history${intro.mini ? "; a mini mock stays off the chart (no diamond)" : ", and the chart draws it as a diamond (" + hc.diamonds + ")"}; the chart legend has "Mock test" (and its table a Mock test column once the chart has data)`, hc);
      if (id === "upsc-pre") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-upsc-pre-home-history-1280")));
      // Review from history.
      await page.click("#mkHistory [data-mk-review]");
      await visibleScreen(page, "mkResults");
      const again = await page.evaluate(() => document.querySelectorAll("#mkReview .pf-review-item").length);
      check(again === items.length, `${id}: "Review" in the history reopens that mock's results and review (${again} questions)`);
      await page.click("#mkResHome");
      await home(page, id);
      await toPicker(page);
    }

    // JEE Main: the full mock from its tile, then time-up with a fake clock (announcements at 10, 5, 1 minute).
    // The real bank fills JEE Main only with its easy questions, which the
    // difficulty floor keeps out: the floor is lifted in the page for this one
    // paper's assembly (test only), so the full-length flow is still covered.
    {
      const id = "jee-main";
      await openPack(page, id);
      await page.evaluate(() => { window.__servable = VARIETY.servable; VARIETY.servable = () => true; });
      await startFromTile(page, "paper");
      await startIntro(page);
      await page.evaluate(() => { VARIETY.servable = window.__servable; });
      const s = await page.evaluate(() => ({ n: MOCK.state().questions.length, mini: MOCK.state().live.mini, tabs: [...document.querySelectorAll("#mkTabs .mk-tab-name")].map(e => e.textContent), mins: MOCK.state().live.minutes }));
      check(s.n === 75 && !s.mini && s.tabs.length === 6 && s.mins === 180, `jee-main: the FULL mock from the real bank: 75 questions, 180 minutes, six section tabs (${s.tabs.join(", ")})`, s);
      // Section tabs by keyboard: Physics Section A.
      await page.focus('[data-mk-sec="2"]');
      await page.keyboard.press("Enter");
      const cur = await page.evaluate(() => ({ sec: MOCK.state().live.sec[MOCK.state().live.cur], current: document.querySelector('[data-mk-sec="2"]').getAttribute("aria-current"), palSec: document.getElementById("mkPaletteSec").textContent }));
      check(cur.sec === 2 && cur.current === "true" && cur.palSec === "Physics Section A", "jee-main: a section tab opens that section, marks itself current, and the palette shows its questions", cur);
      const a = await choose(page, "right");
      await page.keyboard.press("Enter");
      const anns = [];
      const shift = (ms) => page.evaluate((x) => { if (!window.__realNow) window.__realNow = Date.now; const base = window.__realNow; Date.now = () => base.call(Date) + x; }, ms);
      const leftNow = await page.evaluate(() => MOCK.state().live.endsAt - Date.now());
      for (const [secsLeft, word] of [[599, "10 minutes left."], [299, "5 minutes left."], [59, "1 minute left."]]) {
        await shift(leftNow - secsLeft * 1000);
        await page.waitForFunction((w) => document.getElementById("mkAnnounce").textContent === w, { timeout: 5000 }, word).catch(() => {});
        anns.push(await page.$eval("#mkAnnounce", e => e.textContent));
      }
      const low = await page.$eval("#mkTimerWrap", e => e.classList.contains("is-low"));
      check(JSON.stringify(anns) === JSON.stringify(["10 minutes left.", "5 minutes left.", "1 minute left."]) && low, "jee-main: the timer is announced (aria-live) once at 10, 5 and 1 minute left, and shows low time", anns);
      await shift(leftNow + 2000);
      await visibleScreen(page, "mkResults", 8000);
      const r = await page.evaluate(() => ({ e: MOCK.last().entry, meta: document.getElementById("mkResMeta").textContent, un: document.querySelector("#mkResUn dd").textContent }));
      check(r.e.auto && /Submitted automatically when time ran out/.test(r.meta) && r.e.total.att === 1 && near(r.e.items[r.e.items.findIndex(it => it[0] === a.q.id)][3], a.want) && r.un === "74",
        "jee-main: at time-up the paper is submitted automatically with the saved answers (fake clock); 74 unattempted", { meta: r.meta, att: r.e.total.att });
      shots.push(await L.sleep(500).then(() => L.shot(page, "p5-jee-main-results-auto-1280")));
      await page.evaluate(() => { if (window.__realNow) Date.now = window.__realNow; });
      await page.click("#mkResHome");
      await home(page, id);
      // A JEE Main mini mock: the same assembly with a smaller bank (only some chapters).
      await page.evaluate(() => {
        const p = EXAM_PACKS.get("jee-main"), C = RUNNER.ctxFor(p), paper = MOCK.papers(p)[0];
        return C.store.ensureChunks(["math-in.quadratic-equations", "phy.kinematics", "chem.chemical-bonding"]).then(list => {
          const pool = [].concat(...list.map(d => d.questions)).filter(q => q._levels && q._levels["jee-main"] && VARIETY.servable(q._levels["jee-main"]));
          MOCK.startPlan(paper, MOCK.plan(p, paper, pool));
        });
      });
      await visibleScreen(page, "mkTest");
      const m = await page.evaluate(() => ({ n: MOCK.state().questions.length, want: MOCK.state().live.want, mini: MOCK.state().live.mini, tag: document.getElementById("mkMiniTag").textContent, title: document.getElementById("mkTitle").textContent, mins: MOCK.state().live.minutes }));
      check(m.mini && m.n < 75 && m.tag === "Mini mock: " + m.n + " questions" && /mini mock$/.test(m.title) && m.mins === Math.ceil(180 * m.n / 75), `jee-main: a MINI mock from a smaller bank is labelled "${m.tag}" with ${m.mins} minutes`, m);
      // A typed (numerical) answer saved with Enter in its box (release test bug 1).
      await page.focus('[data-mk-sec="1"]');
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => MOCK.state().live.sec[MOCK.state().live.cur] === 1, { timeout: 5000 });
      const typed = await choose(page, "right");
      const before = await page.evaluate(() => ({ cur: MOCK.state().live.cur, focus: document.activeElement && document.activeElement.id, typed: QTYPES.of(MOCK.state().questions[MOCK.state().live.cur]).typed }));
      await page.keyboard.press("Enter");
      await page.waitForFunction((c) => MOCK.state().live.cur !== c, { timeout: 5000 }, before.cur).catch(() => {});
      const afterEnter = await page.evaluate((c) => ({ ans: MOCK.state().live.ans[c], cur: MOCK.state().live.cur, state: MOCK.states()[c] }), before.cur);
      check(before.typed && before.focus === "sprInput" && afterEnter.ans !== null && afterEnter.cur === before.cur + 1 && afterEnter.state === "answered",
        `jee-main: a numerical answer typed by keyboard and Enter in the answer box is saved ("${afterEnter.ans}") and the next question opens`, { before, afterEnter, want: typed.q.answers });
      await submitViaDialog(page);
      const mini = await page.evaluate(() => MOCK.last().entry);
      check(near(mini.items.find(it => it[0] === typed.q.id)[3], typed.want), "jee-main: the numerical answer saved with Enter is marked (" + typed.want + ")");
      await page.click("#mkResHome");
      await home(page, id);
      const ct = await page.evaluate(() => ({ chart: MOCK.chartTests(RUNNER.pack()).map(t => t.mini), hist: MOCK.history("jee-main").map(e => e.mini), diamonds: document.querySelectorAll("#progressSvg path.chart-mock").length, titles: [...document.querySelectorAll("#progressSvg path.chart-mock title")].map(t => t.textContent) }));
      check(ct.hist.includes(true) && ct.hist.includes(false) && ct.chart.length === ct.hist.filter(x => !x).length && !ct.chart.includes(true) && ct.diamonds >= 1 && ct.titles.every(t => !/mini mock/.test(t)),
        "chart: the full-length mock is a diamond; the mini mock is in the history only, not on the chart (no scaled full-paper value)", ct);
      await toPicker(page);
    }

    // NEET: leave (the timer keeps running), then time runs out while away: opening the exam submits it.
    {
      const id = "neet";
      await openPack(page, id);
      await startFromTile(page, "paper");
      await startIntro(page);
      const a = await choose(page, "right");
      await page.keyboard.press("Enter");
      await page.click("#mkLeave");
      await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
      await page.click("#mkDlgLeave");
      await home(page, id);
      const tile = await page.evaluate(() => ({ live: (document.querySelector(".mk-live") || {}).textContent || "", resume: !!document.querySelector("[data-mk-resume]") }));
      check(/Mock in progress: .* left\. The timer keeps running\./.test(tile.live) && tile.resume, `${id}: after Leave the workspace shows the mock in progress with the time left, and Resume`, tile);
      await page.evaluate(() => { const k = MOCK.keyOf("neet"); const s = JSON.parse(localStorage.getItem(k)); s.live.endsAt = Date.now() - 1000; localStorage.setItem(k, JSON.stringify(s)); });
      await page.reload({ waitUntil: "load" });
      await visibleScreen(page, "mkResults", 30000);
      const r = await page.evaluate(() => ({ e: MOCK.last().entry, live: JSON.parse(localStorage.getItem(MOCK.keyOf("neet"))).live }));
      check(r.e.auto && r.live === null && near(r.e.items[0][3], a.want) && r.e.total.att === 1, `${id}: a mock whose time ran out while away is submitted with its saved answers when the exam opens`, { auto: r.e.auto, att: r.e.total.att });
      // The export's device keys include the mocks.
      const exp = await page.evaluate(() => SYNC.progressKeys(localStorage, false));
      check(exp.includes("xp.neet.mocks") && exp.includes("xp.jee-main.mocks"), "export: the data export's device keys include xp.<pack>.mocks", exp.filter(k => /mocks/.test(k)));
      await page.click("#mkResHome");
      await home(page, id);
      await toPicker(page);
    }

    // The study clock (the runner's rules): paused while the tab is hidden, and
    // stopped, with the mock left as with Leave, when the paper leaves the screen.
    {
      const id = "upsc-pre";
      await openPack(page, id);
      await startFromTile(page, "gs1");
      await startIntro(page);
      const setHidden = (h) => page.evaluate((x) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => x }); document.dispatchEvent(new Event("visibilitychange")); }, h);
      const running = await page.evaluate(() => MOCK.state().studyAt > 0);
      await setHidden(true);
      const paused = await page.evaluate(() => MOCK.state().studyAt === 0);
      const timerRuns = await page.evaluate(() => MOCK.state().live.endsAt > Date.now());
      await setHidden(false);
      const resumed = await page.evaluate(() => MOCK.state().studyAt > 0);
      check(running && paused && resumed && timerRuns, "study clock: runs while the paper shows, pauses while the tab is hidden (the mock's countdown doesn't), resumes when it shows again", { running, paused, resumed });
      const st0 = await page.evaluate(() => JSON.parse(localStorage.getItem("sat-prep-study-time") || "{}")[localDateString()] || 0);
      await L.sleep(2200);
      await page.evaluate(() => WORKSPACE.showPicker());
      await page.waitForFunction(() => !MOCK.state(), { timeout: 5000 });
      const left = await page.evaluate((x) => ({ live: JSON.parse(localStorage.getItem(MOCK.keyOf(x))).live, study: JSON.parse(localStorage.getItem("sat-prep-study-time") || "{}")[localDateString()] || 0 }), id);
      check(left.live && left.live.left === true && left.study >= st0 + 2, "study clock: the paper hidden by another route (the exam picker) stops the clock (its seconds are counted) and leaves the mock as Leave does, to resume later", { left: left.live && left.live.left, st0, study: left.study });
      await page.click(`.exam-option[data-exam="${id}"]`);
      await home(page, id);
      check(await page.evaluate(() => !!document.querySelector("[data-mk-resume]") && document.getElementById("mkTest").hidden), "the left mock waits on the workspace with Resume (it doesn't reopen by itself)");
      await page.click("[data-mk-resume]");
      await visibleScreen(page, "mkTest");
      await page.waitForFunction(() => MOCK.state(), { timeout: 10000 });
      await submitViaDialog(page);
      await page.click("#mkResHome");
      await home(page, id);
      await toPicker(page);
    }

    // FULL mocks for every pack and paper, from the test-only fixture (tests/fixtures/mock-fixture.js:
    // the real approved questions plus copies of them; never shipped, checked above). Answers here are
    // right only, so no copied question lands in the weak spots of this profile.
    // Evaluated through DevTools (the page's CSP rightly refuses an injected inline script).
    await page.evaluate(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "mock-fixture.js"), "utf8"));
    for (const id of PACKS) {
      await openPack(page, id);
      const keys = await page.evaluate((x) => MOCK.papers(EXAM_PACKS.get(x)).map(p => p.key), id);
      for (const key of keys) {
        await page.evaluate((x, k) => MOCK_FIXTURE.pool(x).then(pool => { const p = EXAM_PACKS.get(x), paper = MOCK.papers(p).find(y => y.key === k); MOCK.startPlan(paper, MOCK.plan(p, paper, pool)); }), id, key);
        await visibleScreen(page, "mkTest");
        await page.waitForFunction(() => MOCK.state() && document.activeElement && document.activeElement.id === "mkQCard", { timeout: 10000 });
        const s = await page.evaluate((x, k) => {
          const r = MOCK.state(), p = EXAM_PACKS.get(x), paper = MOCK.papers(p).find(y => y.key === k);
          const per = paper.sections.filter(z => !z.written).map(z => [z.id, r.live.sec.filter(v => v === paper.sections.indexOf(z)).length, z.count]);
          return { n: r.questions.length, want: r.live.want, mini: r.live.mini, mins: r.live.minutes, paperMins: paper.minutes, per, tag: !document.getElementById("mkMiniTag").hidden, ids: new Set(r.live.ids).size };
        }, id, key);
        check(!s.mini && s.n === s.want && s.ids === s.n && s.per.every(([, got, want]) => got === want) && s.mins === s.paperMins && !s.tag,
          `${id} ${key}: a FULL mock in the browser (fixture): ${s.n} of ${s.want} questions, every section at its count, ${s.mins} minutes, not labelled mini`, s.per.filter(([, g, w]) => g !== w));
        const a = await choose(page, "right");
        await page.keyboard.press("Enter");
        await submitViaDialog(page);
        const r = await page.evaluate(() => ({ e: MOCK.last().entry, meta: document.getElementById("mkResMeta").textContent, est: document.getElementById("mkResEstimate").textContent }));
        check(!r.e.mini && !/Mini mock/.test(r.meta) && !/Coverage/.test(r.meta) && near(r.e.total.marks, a.want) && (r.e.qual ? /^Practice estimate, not a predicted score\./.test(r.est) : r.est.startsWith("For the full paper: about " + Math.round(Math.max(0, r.e.total.marks)) + " of " + r.e.total.max + " marks.")),
          `${id} ${key}: full-mock results: marks ${r.e.total.marks} of ${r.e.total.max}, ${r.e.qual ? "qualifying shown" : "the estimate is the paper's own marks"}`, { meta: r.meta, est: r.est.slice(0, 60) });
        await page.click("#mkResHome");
        await home(page, id);
      }
      await toPicker(page);
    }

    // 360 and 1280: no overflow on the start screen, the paper and the results.
    for (const w of [360, 1280]) {
      await page.setViewport({ width: w, height: w === 360 ? 740 : 900 });
      for (const id of ["jee-adv", "upsc-pre", "neet"]) {
        await openPack(page, id);
        let o = await L.overflowReport(page);
        check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} workspace with the mock card: no horizontal overflow`, o.offenders.slice(0, 4));
        const key = await page.$eval("[data-mk-open]", b => b.dataset.mkOpen);
        await startFromTile(page, key);
        o = await L.overflowReport(page);
        check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} start screen: no horizontal overflow`, o.offenders.slice(0, 4));
        if (w === 360 && id === "jee-adv") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-jee-adv-intro-360")));
        await startIntro(page);
        await choose(page, "right");
        await page.keyboard.press("Enter");
        await page.click("#mkMarkNext");
        o = await L.overflowReport(page);
        const small = o.smallTargets.filter(s => !/sr-only|katex|mk-pal-key/.test(s));
        check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} paper: no horizontal overflow`, o.offenders.slice(0, 4));
        check(small.length === 0, `${w}px ${id} paper: every control is at least 44px`, small.slice(0, 5));
        if (w === 360) shots.push(await L.sleep(500).then(() => L.shot(page, "p5-" + id + "-test-360")));
        await submitViaDialog(page);
        o = await L.overflowReport(page);
        check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} results: no horizontal overflow`, o.offenders.slice(0, 4));
        if (w === 360 && id === "upsc-pre") shots.push(await L.sleep(500).then(() => L.shot(page, "p5-upsc-pre-results-360")));
        await page.click("#mkResHome");
        await home(page, id);
        await toPicker(page);
      }
    }

    // Dark mode on the paper.
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluate(() => localStorage.setItem("sat-prep-settings", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("sat-prep-settings") || "{}"), { theme: "dark" }))));
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); const h = document.getElementById("examHome"); return (p && !p.hidden) || (h && !h.hidden); }, { timeout: 30000 });
    if (await page.evaluate(() => !document.getElementById("examPicker").hidden)) await page.click('.exam-option[data-exam="upsc-pre"]');
    const active = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").activeExam || null; } catch (_) { return null; } });
    await home(page, active || "upsc-pre");
    const k2 = await page.$eval("[data-mk-open]", b => b.dataset.mkOpen);
    await startFromTile(page, k2);
    await startIntro(page);
    await choose(page, "right");
    await page.keyboard.press("Enter");
    await page.click("#mkMarkNext");
    const dark = await page.evaluate(() => {
      const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
      const css = (el, p) => getComputedStyle(el)[p];
      return { theme: document.documentElement.dataset.theme, body: lum(css(document.body, "backgroundColor")), bar: lum(css(document.querySelector(".mk-bar"), "backgroundColor")), text: lum(css(document.getElementById("mkQText"), "color")), timer: lum(css(document.getElementById("mkTimer"), "color")), side: lum(css(document.querySelector(".mk-side"), "backgroundColor")) };
    });
    check(dark.theme === "dark" && dark.body < 0.3 && dark.bar < 0.35 && dark.side < 0.35 && dark.text > 0.6 && dark.timer > 0.6, "dark mode: the paper uses the dark theme (dark bar and palette, light text and timer)", dark);
    shots.push(await L.sleep(500).then(() => L.shot(page, "p5-dark-test-1280", false)));
    await submitViaDialog(page);

    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c) || /didn't load|couldn't load/.test(c)), log.failed);
    check(errs.length === 0, "no page errors, console errors or failed requests", errs.slice(0, 6));
  } finally {
    if (log.errors.length || log.console.length) info("page errors/warnings: " + log.errors.concat(log.console).slice(0, 5).join(" | "));
    info("screenshots: " + shots.join(" "));
    await browser.close();
    server.close();
  }
}
let MOCK_ROUGH = "";

(async () => {
  nodeChecks();
  MOCK_ROUGH = global.MOCK.ROUGH;
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
