#!/usr/bin/env node
/*
 * Scholarship passage sets 8 (2026-12-09): a passage's questions stay together, and a set
 * named Medium never holds a hard question.
 *
 *   node tests/scholar-passage8-test.js          Node checks, then the browser
 *   node tests/scholar-passage8-test.js node     Node checks only
 *
 * Node:
 *   - packs/msse-4 and msse-7 manifest.json "units" (tools/build-content.js mixedUnits) list
 *     exactly the passages whose questions mix set difficulties, per chunk, with each question's
 *     practice key in shipped order, recomputed here from the content-dist chunks; pack.js
 *     carries the same; apart from "units" the manifest is the one in git HEAD (no item change);
 *   - core/runner.js: pickUnits buckets a unit by unitBucket (any hard question makes it Hard),
 *     and servedDiff / taskServes read unitBy, the counts by the same rule.
 * Browser (a Render-like build, tests/route-server.js, port SCHOLAR_PASSAGE8_PORT, default 5921;
 * mock backend), msse-4 and msse-7, Marathi and English medium:
 *   - every chapter's counts: by (per set difficulty) is perQ with each mixed passage's questions
 *     moved to the passage's level; how many chapters' offers change is printed;
 *   - every chapter with a passage that mixes medium and hard (after practice's own filter):
 *     Choose chapter offers exactly the levels its counts have, never Easy; a Medium set and a
 *     Hard set started there through Start set have the title of the level asked, no hard
 *     question in Medium, no easy or toughness-1 question anywhere; drawn whole (a long set),
 *     each serves exactly by[level] questions, so the counts and the plan's lines are true;
 *   - the edge chapter (medium questions only inside mixed passages: medium per question, none
 *     per set): Medium isn't offered, a medium plan task and a Medium set asked anyway both say
 *     and serve Hard. On every real one (2026-12-09: msse-4 msse-intel.like-terms, msse-7 English
 *     medium msse-mr.tl-comprehension), and on a fixture that stays when content changes (one
 *     chapter's manifest "units" rewritten before the page reads it, so all its medium questions
 *     sit in hard passages);
 *   - a series' All chapters (passages split over chapters are one unit there) offers what it serves;
 *   - no console errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_PASSAGE8_PORT || 5921);
const NODE_ONLY = process.argv[2] === "node";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PACKS = ["msse-4", "msse-7"];
const BUCKET = { easy: "easy", medium: "medium", "medium-hard": "hard", hard: "hard" };

// The practice key tools/build-content.js practiceBucket writes, from a format 4 chunk row.
function rowKey(q, p) {
  const py = q.py, flags = (q.tg === 1 ? 1 : 0) | (py && py.kd ? 2 : 0) | (py && py.a ? 4 : 0);
  // "||shift" for a past question printed for one medium (build-content.js practiceBucket, ea50bca5).
  return [q.lv[p], py ? py.e : "", py ? py.y : 0, flags].join("|") + (py && py.s ? "||" + py.s : "");
}

function nodeChecks() {
  for (const p of PACKS) {
    const M = JSON.parse(read(`packs/${p}/manifest.json`));
    // Recompute from the chunks: set id -> { levels, parts: chunk -> [keys] }.
    const sets = new Map();
    for (const c of M.chunks) {
      const d = JSON.parse(read("content-dist/" + c.file));
      for (const q of d.questions) {
        if (q.p === undefined || !q.lv[p]) continue;
        const sid = d.sets[q.p].id;
        if (!sets.has(sid)) sets.set(sid, { levels: [], parts: new Map() });
        const s = sets.get(sid);
        s.levels.push(q.lv[p]);
        if (!s.parts.has(c.id)) s.parts.set(c.id, []);
        s.parts.get(c.id).push(rowKey(q, p));
      }
    }
    const want = {};
    let mixed = 0;
    for (const [sid, s] of sets) {
      if (new Set(s.levels.map(l => BUCKET[l] || "medium")).size < 2) continue;
      mixed++;
      for (const [c, keys] of s.parts) (want[c] = want[c] || []).push(sid + "=" + keys.join(","));
    }
    for (const c of Object.keys(want)) want[c] = want[c].join(";");
    const got = M.units || {};
    const same = JSON.stringify(Object.keys(got).sort()) === JSON.stringify(Object.keys(want).sort()) && Object.keys(want).every(c => got[c] === want[c]);
    check(mixed > 0 && same, `${p}: manifest "units" lists exactly the ${mixed} passages (of ${sets.size}) that mix set difficulties, per chunk, in shipped order`,
      Object.keys(want).filter(c => got[c] !== want[c]).slice(0, 3));
    const packJs = read(`packs/${p}/pack.js`);
    check(Object.values(got).every(u => packJs.includes(JSON.stringify(u))), `${p}: pack.js carries the same "units"`);
    // No item change: without "units" the manifest is git HEAD's (after this release is committed, trivially).
    let head = null;
    try { head = JSON.parse(execFileSync("git", ["show", `HEAD:packs/${p}/manifest.json`], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] })); } catch (_) { head = null; }
    if (!head) info(`${p}: git HEAD manifest unavailable, diff check skipped`);
    else {
      const strip = (m) => { const o = Object.assign({}, m); delete o.units; return JSON.stringify(o); };
      check(strip(head) === strip(M), `${p}: apart from "units" the manifest is unchanged from git HEAD (same chunks, hashes, counts, practice buckets)`);
    }
  }
  const runner = read("core/runner.js");
  check(/const unitBucket = \(levels\) => levels\.some\(l => BUCKET\[l\] === "hard"\) \? "hard" : \(BUCKET\[levels\[0\]\] \|\| "medium"\);/.test(runner) &&
    /const bucketOf = \(u\) => unitBucket\(u\.map\(q => levelOf\(C, q\)\)\);/.test(runner),
    "core/runner.js: pickUnits buckets a passage by unitBucket (Hard when any of its questions is)");
  check(/const by = unitBy\(C, chapters\), n = \(d\) => by\[d\] \|\| 0;/.test(runner) && /const one = diff === "mixed" \? 0 : unitBy\(C, chapters\)\[diff\]/.test(runner),
    "core/runner.js: servedDiff and taskServes read unitBy (the counts per set difficulty)");
}

// ── Browser ──
async function openPack(browser, base, id, variant, errors, fixture) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + variant + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + variant + ": " + m.text()); });
  await page.evaluateOnNewDocument((id, variant) => {
    try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {}
    // The school medium, as the medium card stores it (STORAGE_KEYS.writeVariant), once the page has it.
    const t = setInterval(() => { if (window.STORAGE_KEYS && window.localStorage) { try { STORAGE_KEYS.writeVariant(localStorage, id, variant); } catch (_) {} clearInterval(t); } }, 5);
  }, id, variant);
  if (fixture) await page.evaluateOnNewDocument(fixture.fn, ...fixture.args);
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  const card = await page.waitForSelector(`#ehMediumCard [data-medium="${variant}"]`, { timeout: 3000 }).catch(() => null);
  if (card) await card.click();
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
  const v = await page.evaluate(() => EXAM_PACKS.activeVariant(RUNNER.pack().id));
  check(v === variant, `${id}: the page practises the ${variant} medium`, v);
  return page;
}

// Every chapter's counts in this variant, and what its offers were and are.
function survey(page) {
  return page.evaluate(() => {
    const C = RUNNER.ctxFor(RUNNER.pack());
    const offers = (by) => ["medium", "hard"].filter(d => (by[d] || 0) > 0 || !((by[d === "medium" ? "hard" : "medium"] || 0) > 0));
    return C.order.map(ch => {
      const c = C.chapter[ch];
      const realMixed = (c.parts || []).filter(([, lv]) => new Set(lv.map(l => l === "medium-hard" ? "hard" : l)).size > 1).length;
      return { ch, series: c.series, perQ: c.perQ, by: c.by, parts: (c.parts || []).length, realMixed, before: offers(c.perQ), after: offers(c.by), count: c.count };
    });
  });
}

// Choose chapter › chapter › Difficulty › Start set, as a student does; then the same chapter
// drawn whole (start with a long length) to count what it serves at that level.
async function startSet(page, c, ask) {
  return page.evaluate(async (c, ask) => {
    const p = RUNNER.pack();
    const lv = (q) => (q._levels && q._levels[p.id]) || q._difficulty;
    const wait = async (ok) => { for (let i = 0; i < 300 && !ok(); i++) await new Promise(r => setTimeout(r, 50)); };
    const leave = async () => { window.confirm = () => true; const b = document.getElementById("pfBack"); if (b) b.click(); await wait(() => document.getElementById("pfQuiz").hidden && document.querySelector("[data-pf-start]")); };
    const chSel = document.querySelector(`[data-pf-chapter="${c.series}"]`), dfSel = document.querySelector(`[data-pf-diff="${c.series}"]`);
    chSel.value = c.ch; chSel.dispatchEvent(new Event("change", { bubbles: true }));
    const offered = [...dfSel.options].filter(o => !o.disabled && !o.hidden).map(o => o.value).filter(v => v !== "mixed");
    dfSel.value = ask;   // a level not offered can still be set from script (an old page)
    let prev = RUNNER.state();
    document.querySelector(`[data-pf-start="${c.series}"]`).click();
    await wait(() => RUNNER.state() && RUNNER.state() !== prev && RUNNER.state().spec.chapters[0] === c.ch);
    const st = RUNNER.state();
    const qs = st ? st.questions : [];
    const r = { offered, spec: st && st.spec.difficulty, title: document.getElementById("pfQuizTitle").textContent, levels: qs.map(lv), tough1: qs.filter(q => q._toughness === 1).length };
    await leave();
    // Drawn whole: every unit at the level served.
    prev = RUNNER.state();
    await RUNNER.start({ series: c.series, chapters: [c.ch], difficulty: r.spec, length: 2000, label: "all" });
    await wait(() => RUNNER.state() && RUNNER.state() !== prev);
    const all = RUNNER.state() ? RUNNER.state().questions : [];
    r.allLevels = all.map(lv); r.allTough1 = all.filter(q => q._toughness === 1).length;
    // Passages stay whole: every passage in the draw has all of its served questions.
    const bySet = {};
    for (const q of all) if (q._set) bySet[q._set] = (bySet[q._set] || 0) + 1;
    r.sets = Object.keys(bySet).length;
    await leave();
    return r;
  }, c, ask);
}

const isHard = (l) => BUCKET[l] === "hard";
function setChecks(tag, c, ask, r) {
  const want = ask;   // only levels on offer are asked here
  const titleWord = want === "hard" ? "Hard" : "Medium";
  check(r.spec === want && new RegExp("· " + titleWord + "$").test(r.title), `${tag}: ${c.ch} ${ask}: the set and its title say ${titleWord}`, { spec: r.spec, title: r.title });
  check(r.levels.length > 0 && !r.levels.includes("easy") && r.tough1 === 0 && !r.allLevels.includes("easy") && r.allTough1 === 0,
    `${tag}: ${c.ch} ${ask}: no easy or toughness-1 question (${r.levels.length} in the set, ${r.allLevels.length} drawn whole)`, r);
  if (want === "medium") check(!r.levels.some(isHard) && !r.allLevels.some(isHard), `${tag}: ${c.ch} Medium: no hard question, in the set or drawn whole`, r.allLevels);
  else check(r.levels.some(isHard), `${tag}: ${c.ch} Hard: hard questions served`, r.levels);
  check(r.allLevels.length === (c.by[want] || 0), `${tag}: ${c.ch} ${ask}: drawn whole it serves exactly the ${c.by[want] || 0} questions its counts say`, { served: r.allLevels.length, by: c.by, perQ: c.perQ });
}

async function packChecks(browser, base, errors, totals) {
  for (const id of PACKS) {
    for (const variant of ["mr", "en"]) {
      const tag = `${id} ${variant}`;
      const page = await openPack(browser, base, id, variant, errors);
      const rows = await survey(page);
      // by = perQ with mixed passages moved; the total never changes.
      const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
      const badSum = rows.filter(x => sum(x.by) !== sum(x.perQ));
      check(rows.length > 0 && badSum.length === 0, `${tag}: every chapter's per-set counts add up to its question counts (${rows.length} chapters)`, badSum.slice(0, 3));
      const moved = rows.filter(x => JSON.stringify(x.by) !== JSON.stringify(x.perQ));
      const changed = rows.filter(x => x.before.join() !== x.after.join());
      totals.push({ tag, chapters: rows.length, countsMove: moved.map(x => x.ch + " " + JSON.stringify(x.perQ) + "->" + JSON.stringify(x.by)), offersChange: changed.map(x => x.ch + " " + x.before.join("+") + "->" + x.after.join("+")) });
      info(`${tag}: ${moved.length} chapter(s) whose per-set counts differ from per-question; ${changed.length} whose offers change`);
      check(rows.every(x => !x.after.includes("easy")), `${tag}: no chapter offers easy`);

      // Every chapter with a passage mixing medium and hard: Medium and Hard sets.
      const mixedRows = rows.filter(x => x.realMixed > 0);
      check(mixedRows.length > 0, `${tag}: has chapters with passages that mix medium and hard (${mixedRows.length})`, mixedRows.map(x => x.ch));
      for (const c of mixedRows) {
        for (const ask of c.after) {
          const r = await startSet(page, c, ask);
          check(r.offered.join() === c.after.join() && !r.offered.includes("easy"), `${tag}: ${c.ch}: the Difficulty list offers ${c.after.join(" and ")} (its per-set counts), never Easy`, { offered: r.offered, by: c.by });
          setChecks(tag, c, ask, r);
        }
      }

      // The edge chapter in real data: medium per question, none per set.
      for (const c of rows.filter(x => (x.perQ.medium || 0) > 0 && !((x.by.medium || 0) > 0))) await edgeChecks(page, tag, c);

      // A series' All chapters: passages split over chapters are one unit; the list offers what it serves.
      const series = await page.evaluate(() => {
        const C = RUNNER.ctxFor(RUNNER.pack());
        return C.series.filter(s => s.chapters.length).map(s => {
          const by = RUNNER.unitBy(s.chapters);
          const sel = document.querySelector(`[data-pf-chapter="${s.key}"]`);
          if (sel) { sel.value = ""; sel.dispatchEvent(new Event("change", { bubbles: true })); }
          const df = document.querySelector(`[data-pf-diff="${s.key}"]`);
          return { key: s.key, by, offered: df ? [...df.options].filter(o => !o.disabled && !o.hidden).map(o => o.value) : null };
        });
      });
      const badSeries = series.filter(s => s.offered && ["medium", "hard"].some(d => s.offered.includes(d) !== ((s.by[d] || 0) > 0 || !((s.by[d === "medium" ? "hard" : "medium"] || 0) > 0))));
      check(series.length > 0 && badSeries.length === 0, `${tag}: every series' All chapters offers the levels it serves`, badSeries);
      await page.close();
    }
  }
}

// Medium isn't offered; a medium plan task and a Medium set asked anyway say and serve Hard.
async function edgeChecks(page, tag, c) {
  info(`${tag}: edge chapter ${c.ch}: perQ ${JSON.stringify(c.perQ)}, by ${JSON.stringify(c.by)}`);
  check(!c.after.includes("medium") && c.after.includes("hard"), `${tag}: edge ${c.ch}: offers Hard, not Medium`, c.after);
  const r = await startSet(page, c, "medium");
  check(!r.offered.includes("medium") && r.offered.includes("hard"), `${tag}: edge ${c.ch}: the Difficulty list leaves Medium out`, r.offered);
  setChecks(tag + " edge (asked medium)", c, "hard", r);
  const t = await page.evaluate((c) => {
    const C = RUNNER.ctxFor(RUNNER.pack()), s = C.series.find(x => x.key === c.series);
    const task = { id: "x", kind: "set", section: s.key, topics: [c.ch], difficulty: "medium", length: 10, label: "10-question " + s.label + " set: " + C.chapter[c.ch].name + ", medium" };
    return { diff: RUNNER.taskDiff(task), label: RUNNER.taskLabel(task), n: RUNNER.taskServes(task) };
  }, c);
  check(t.diff === "hard" && /, hard$/.test(t.label) && t.n === Math.min(10, c.by.hard || 0), `${tag}: edge ${c.ch}: a medium plan task says hard and its true count (${t.n})`, t);
}

// The fixture: when no pack has a real edge chapter, rewrite one chapter's manifest "units" before
// the runner reads it so that every medium question of the chapter sits in a passage with a hard
// one (each medium key paired with the chapter's first hard key, under made-up set ids). The
// questions served don't change, so this checks the counts and offers; the live serving rule is
// checked on the real mixed chapters above.
async function fixtureChecks(browser, base, errors) {
  const id = "msse-7", variant = "mr";
  const page0 = await openPack(browser, base, id, variant, errors);
  const pick = await page0.evaluate(() => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p), M = LOADER.forPack(p.id).manifest;
    // A chapter with medium and hard questions and no passages: its practice buckets give the keys.
    const ch = C.order.find(c => C.chapter[c].series && (C.chapter[c].perQ.medium || 0) > 0 && (C.chapter[c].perQ.hard || 0) > 0 && !(M.units || {})[c]);
    if (!ch) return null;
    // Whether practice serves a key: one question of it, counted as the runner counts (servedIn).
    const served = (key) => { M.practice.__probe = key + "|1"; const n = RUNNER.servedIn(p, "__probe"); delete M.practice.__probe; return n === 1; };
    const keys = [];
    for (const tp of M.chunks.find(c => c.id === ch).topics) for (const b of (M.practice[tp] || "").split(";").filter(Boolean)) { const f = b.split("|"); for (let i = 0; i < Number(f[4]); i++) keys.push(f.slice(0, 4).join("|")); }
    const hard = keys.find(k => /^(hard|medium-hard)\|/.test(k) && served(k)), med = keys.filter(k => /^medium\|/.test(k) && served(k));
    return hard && med.length ? { ch, units: med.map((k, i) => "fixture:" + i + "=" + k + "," + hard).join(";") } : null;
  });
  await page0.close();
  check(!!pick, "fixture: a chapter with medium and hard questions to rewrite", pick);
  if (!pick) return;
  const pickCh = pick.ch;
  // The pack's manifest as registered (pack.js calls LOADER.register), with the chapter's units set.
  const fn = (id, ch, units) => {
    Object.defineProperty(window, "LOADER", { configurable: true, get: () => undefined, set: (v) => {
      const reg = v.register;
      v.register = (m) => { if (m && m.pack === id) { m.units = Object.assign({}, m.units || {}, { [ch]: units }); window.__fixtureUnits = units; } return reg.call(v, m); };
      Object.defineProperty(window, "LOADER", { configurable: true, writable: true, value: v });
    } });
  };
  const page = await openPack(browser, base, id, variant, errors, { fn, args: [id, pickCh, pick.units] });
  const fx = await page.evaluate(() => !!window.__fixtureUnits);
  check(fx, `fixture: ${id} ${pickCh}: manifest units rewritten before the runner read them`);
  const rows = await survey(page);
  const c = rows.find(x => x.ch === pickCh);
  info(`fixture ${pickCh}: perQ ${JSON.stringify(c && c.perQ)}, by ${JSON.stringify(c && c.by)}`);
  check(c && (c.perQ.medium || 0) > 0 && !((c.by.medium || 0) > 0), `fixture: ${pickCh} is an edge chapter: medium per question, none per set`, c);
  if (c && !((c.by.medium || 0) > 0)) {
    check(!c.after.includes("medium") && c.after.includes("hard"), `fixture: ${pickCh}: offers Hard, not Medium (before this release it offered ${c.before.join(" and ")})`, c);
    const r = await page.evaluate(async (c) => {
      const chSel = document.querySelector(`[data-pf-chapter="${c.series}"]`), dfSel = document.querySelector(`[data-pf-diff="${c.series}"]`);
      chSel.value = c.ch; chSel.dispatchEvent(new Event("change", { bubbles: true }));
      const offered = [...dfSel.options].filter(o => !o.disabled && !o.hidden).map(o => o.value).filter(v => v !== "mixed");
      dfSel.value = "medium";
      const prev = RUNNER.state();
      document.querySelector(`[data-pf-start="${c.series}"]`).click();
      for (let i = 0; i < 300 && !(RUNNER.state() && RUNNER.state() !== prev); i++) await new Promise(r => setTimeout(r, 50));
      const C = RUNNER.ctxFor(RUNNER.pack()), s = C.series.find(x => x.key === c.series);
      const task = { id: "x", kind: "set", section: s.key, topics: [c.ch], difficulty: "medium", length: 10, label: "10-question " + s.label + " set: " + C.chapter[c.ch].name + ", medium" };
      return { offered, spec: RUNNER.state() && RUNNER.state().spec.difficulty, title: document.getElementById("pfQuizTitle").textContent, diff: RUNNER.taskDiff(task), label: RUNNER.taskLabel(task), n: RUNNER.taskServes(task) };
    }, c);
    check(!r.offered.includes("medium") && r.offered.includes("hard"), `fixture: ${pickCh}: the Difficulty list leaves Medium out`, r.offered);
    check(r.spec === "hard" && /· Hard$/.test(r.title), `fixture: ${pickCh}: a Medium set asked anyway is a Hard set, titled Hard`, r);
    check(r.diff === "hard" && /, hard$/.test(r.label) && r.n === Math.min(10, c.by.hard), `fixture: ${pickCh}: a medium plan task says hard, with its true count (${r.n})`, r);
  }
  await page.close();
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [], totals = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  try {
    await packChecks(browser, base, errors, totals);
    for (const t of totals) info(`${t.tag} (${t.chapters} chapters): counts move in ${t.countsMove.length}: ${JSON.stringify(t.countsMove)}; offers change in ${t.offersChange.length}: ${JSON.stringify(t.offersChange)}`);
    const realEdge = totals.some(t => t.offersChange.some(s => /medium\+hard->hard$/.test(s)));
    if (realEdge) info("a real edge chapter exists; the fixture runs too");
    await fixtureChecks(browser, base, errors);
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
