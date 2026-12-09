#!/usr/bin/env node
/*
 * Practice serves a past question printed for one medium only to that medium's
 * students (tester B1, ea50bca5: English-medium msse-7 students got the
 * Marathi-only PSS 2017 Paper 2 intelligence questions, in Marathi).
 *
 *   node tests/pyq-medium-test.js [node]
 *
 * Node (the shipped chunks, decoded as core/loader.js does, and the real
 * core/pyq.js), msse-4 and msse-7, Marathi and English medium:
 *   - PYQ.topicIds over every chapter (past papers only, and mixed, 2017-2026)
 *     never picks the other medium's question; every practice pool
 *     (PYQ.inPractice: sets, plan tasks, Auto, mocks) holds none; each medium
 *     still gets its own medium's questions and the shared ones;
 *   - a full paper still holds its medium's questions (planFor), unchanged.
 * Browser (a Render-like build, tests/route-server.js, signed in with the mock
 * backend; port PYQ_MEDIUM_PORT, default 5733), both packs, both media:
 *   - every chapter's count (RUNNER.ctxFor, from the manifest's practice
 *     buckets, which carry the medium) equals what its practice pool serves for
 *     that medium, so set sizes, plan tasks and level offers stay true;
 *   - the tester's repro: msse-7, English medium, Practise by topic,
 *     Intelligence "comprehension", past papers only, 2017 to 2017: no
 *     Marathi-medium question (English medium has no 2017 Paper 2, so no set
 *     starts); 2017 to 2019 serves questions, none Marathi-medium; Marathi
 *     medium 2017 to 2017 still serves its own;
 *   - no console errors or page errors.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PYQ_MEDIUM_PORT || 5733);
const NODE_ONLY = process.argv[2] === "node";
const PACKS = ["msse-4", "msse-7"];
const MEDIA = ["mr", "en"];
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

function nodeChecks() {
  for (const id of PACKS) {
    const ctx = { console };
    ctx.self = ctx;
    vm.createContext(ctx);
    for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", "packs/" + id + "/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
    const st = ctx.LOADER.forPack(id);
    const p = { id, json: JSON.parse(read("packs/" + id + "/pack.json")) };
    const media = p.json.pyq.media;
    const byChapter = new Map();
    for (const c of st.manifest.chunks) byChapter.set(c.id, st.expand(c.id, JSON.parse(read(st.dir + c.file))).questions.filter(q => q._levels && q._levels[id]));
    const all = [].concat(...byChapter.values());
    for (const medium of MEDIA) {
      // The student's medium, as EXAM_PACKS.activeVariant reads it from xp.pf.enrol.
      ctx.EXAM_PACKS.activeVariant = () => medium;
      const mine = media[medium];
      check(ctx.PYQ.mediumShift(p, ctx.PYQ.config(p)) === mine, `${id} ${medium}: PYQ.mediumShift is ${mine}`);
      const other = (q) => !!(q && q._pyq && q._pyq.shift && q._pyq.shift !== mine);
      const byId = new Map(all.map(q => [q._id, q]));
      let picked = 0, bad = [], own = 0, shared = 0;
      for (const [c, qs] of byChapter) {
        for (const source of ["past", "mixed"]) {
          const ids = ctx.PYQ.topicIds(p, qs, { source, from: 2017, to: 2026, length: 1e9, random: () => 0.5 });
          for (const qid of ids) {
            const q = byId.get(qid);
            picked++;
            if (other(q)) bad.push(c + " " + qid + " " + q._pyq.shift);
            else if (source === "past" && q._pyq && q._pyq.shift) own++;
            else if (source === "past" && q._pyq) shared++;
          }
        }
      }
      check(picked > 0 && bad.length === 0, `${id} ${medium}: PYQ.topicIds over all ${byChapter.size} chapters (past only and mixed, 2017-2026) picks no ${Object.values(media).find(s => s !== mine)} question (${picked} picks)`, bad.slice(0, 5));
      check(own > 0 && shared > 0, `${id} ${medium}: past-paper topic sets still hold this medium's own questions (${own}) and the shared ones (${shared})`);
      const pool = all.filter(q => ctx.PYQ.inPractice(p, q));
      const leak = pool.filter(other);
      check(leak.length === 0, `${id} ${medium}: no other-medium past question in the practice pool (PYQ.inPractice: sets, plan, Auto, mocks; ${pool.length} questions)`, leak.slice(0, 5).map(q => q._id));
      // A full paper keeps its medium's questions (planFor ignores practice rules).
      const planned = [];
      for (const s of ctx.PYQ.sittings(p)) {
        const pl = ctx.PYQ.planFor(p, s.key, all);
        if (pl) planned.push(...pl.questions);
      }
      check(planned.length > 0 && !planned.some(other) && planned.some(q => q._pyq.shift === mine),
        `${id} ${medium}: the full papers hold this medium's printed questions (and no other medium's), as before (${planned.length} questions)`);
    }
  }
}

async function openPack(browser, base, id, medium, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + " " + medium + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(id + " " + medium + ": " + m.text()); });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem("examstdy.lang", "en"); } catch (_) {} });
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  // A first visit asks for the medium; a later one (the same browser profile) has one stored: change it.
  if (await page.waitForSelector(`#ehMediumCard [data-medium="${medium}"]`, { timeout: 8000 }).catch(() => null)) await page.click(`#ehMediumCard [data-medium="${medium}"]`);
  else if (await page.evaluate((m) => EXAM_PACKS.activeVariant(location.pathname.split("/")[1]) !== m, medium)) {
    await page.click("[data-medium-change]");
    await page.waitForSelector(`#ehMediumCard [data-medium="${medium}"]`, { timeout: 10000 });
    await page.click(`#ehMediumCard [data-medium="${medium}"]`);
  }
  await page.waitForFunction((m) => window.RUNNER && RUNNER.pack && RUNNER.pack() && EXAM_PACKS.activeVariant(RUNNER.pack().id) === m && document.querySelector("[data-pyq-topic]"), { timeout: 30000 }, medium);
  return page;
}

// Each chapter's offered count against what its practice pool really serves for this medium.
const countsMatch = (page) => page.evaluate(async () => {
  const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
  const servable = (q) => !!q._pyq || (window.VARIETY ? VARIETY.servable((q._levels && q._levels[C.id]) || q._difficulty || "medium") : true);
  const list = await C.store.ensureChunks(C.all.slice());
  const qs = [].concat(...list.map(d => d.questions)).filter(q => q._levels && q._levels[C.id] && C.chapter[q._section] && servable(q) && PYQ.inPractice(p, q));
  const mine = p.json.pyq.media[EXAM_PACKS.activeVariant(p.id)];
  const off = [];
  for (const c of C.all) {
    const n = qs.filter(q => q._section === c).length;
    if (n !== C.chapter[c].count) off.push(c + ": offered " + C.chapter[c].count + ", serves " + n);
  }
  return { chapters: C.all.length, off, other: qs.filter(q => q._pyq && q._pyq.shift && q._pyq.shift !== mine).length, served: qs.length };
});

// Practise by topic from the card: the chapter, "Past papers only", the years; the served set (or the note).
async function topicSet(page, id, chapter, from, to) {
  await page.evaluate((x) => WORKSPACE.openExam(x), id);
  await page.waitForSelector("[data-pyq-topic]", { timeout: 20000 });
  await page.evaluate((c, f, t) => {
    const set = (sel, v) => { const s = document.getElementById(sel); s.value = String(v); s.dispatchEvent(new Event("change", { bubbles: true })); };
    set("pyqChapter", c); set("pyqSource", "past"); set("pyqFrom", f); set("pyqTo", t);
    const n = document.getElementById("pfHomeNote"); if (n) { n.hidden = true; n.textContent = ""; }
  }, chapter, from, to);
  await page.click("[data-pyq-topic]");
  await page.waitForFunction(() => { const r = RUNNER.state(); const n = document.getElementById("pfHomeNote");
    return (r && r.questions && r.questions.length > 0 && !document.getElementById("pfQuiz").hidden) || (n && !n.hidden && !/Loading/.test(n.textContent)); }, { timeout: 30000 });
  return page.evaluate(() => {
    const r = RUNNER.state(), quiz = !document.getElementById("pfQuiz").hidden;
    const n = document.getElementById("pfHomeNote");
    return { note: n && !n.hidden ? n.textContent : "", qs: quiz && r ? r.questions.map(q => ({ id: q._id, year: q._pyq ? q._pyq.year : null, shift: q._pyq ? q._pyq.shift || null : null,
      deva: /[ऀ-ॿ]/.test(String(q.question || "")) })) : [] };
  });
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 900 } });
  try {
    for (const id of PACKS) for (const medium of MEDIA) {
      const page = await openPack(browser, base, id, medium, errors);
      const r = await countsMatch(page);
      check(r.chapters > 0 && r.off.length === 0, `${id} ${medium}: every chapter's offered count (${r.chapters} chapters, from the manifest's practice buckets) equals what practice serves for this medium (${r.served} questions)`, r.off.slice(0, 6));
      check(r.other === 0, `${id} ${medium}: the loaded practice pools hold no other-medium past question`, r.other);
      if (id === "msse-7") {
        const chapter = "msse-intel.comprehension";
        const one = await topicSet(page, id, chapter, 2017, 2017);
        if (medium === "en") {
          // The repro: English medium has no 2017 Paper 2 (the intelligence test), so nothing to serve.
          check(one.qs.length === 0 && /no questions for that choice/.test(one.note),
            `msse-7 en: Intelligence comprehension, past papers 2017-2017 serves no Marathi-medium question (none exists for English medium: "${one.note}")`, one);
          const three = await topicSet(page, id, chapter, 2017, 2019);
          check(three.qs.length > 0 && three.qs.every(q => q.shift !== "marathi-medium" && q.year >= 2017 && q.year <= 2019),
            `msse-7 en: Intelligence comprehension, past papers 2017-2019 serves ${three.qs.length} question(s), none Marathi-medium`, three.qs);
          const shot = path.join(L.SHOTS, "pyq-medium-msse-7-en-2017-2019.png");
          await page.screenshot({ path: shot }).catch(() => {});
        } else {
          check(one.qs.length > 0 && one.qs.every(q => q.year === 2017 && q.shift !== "english-medium"),
            `msse-7 mr: Intelligence comprehension, past papers 2017-2017 still serves Marathi medium's own questions (${one.qs.length})`, one.qs);
        }
      }
      await page.close();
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
  else info("node checks only");
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
