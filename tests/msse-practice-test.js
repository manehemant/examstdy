#!/usr/bin/env node
/*
 * Scholarship practice from the old-format papers (msse-4, msse-7; 2026-12-07).
 *
 *   node tests/msse-practice-test.js
 *
 * Practice for the scholarship packs comes from MSCE's old-format past papers
 * (PUP Class 5 for msse-4, PSS Class 8 for msse-7, 2017 to Feb 2026); the
 * April 2026 PSE/UPS papers are kept for the full timed papers
 * (pack.json practice.pyq.reservedYears). Two temp copies of this tree, each
 * built the way Render builds it (tests/route-server.js) and opened signed in:
 *
 *   - without the old-format papers (retired in the copy, test only: the
 *     state before the owner's approval, 2026-12-07): nothing can be served, so
 *     the workspace advertises nothing: no daily plan, no Auto set or Choose
 *     chapter, no mini mock, no stats strip, no progress chart and no zero
 *     counts; every timed April paper (both media, both papers) still opens;
 *   - as committed, with the old-format items approved (the owner's
 *     approve-old.sh; any still awaiting it are approved in the copy by the same
 *     rules: not retired, not flagged, with a test-only review log): the daily
 *     set, a chapter set, an Auto set and the mock all serve questions, some of
 *     them old-format, and none is an April 2026 PSE/UPS question, plays easy
 *     (toughness 1 or the pack's level "easy") or has a disputed key.
 *
 * Ports MSSE_PRACTICE_PORT (default 5594) and the next one.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.MSSE_PRACTICE_PORT || 5594);
const BANKS = ["msse-mr", "msse-en", "msse-math", "msse-intel"];
// Every old-format paper file in a bank, whatever its year: a fixed year list went stale when
// 2017-2021 were approved (2026-12-08) and left those papers live in the before-approval copy.
const oldFiles = (site, b) => {
  const d = path.join(site, "content", b);
  return fs.existsSync(d) ? fs.readdirSync(d).filter(f => /^(pup|pss)-pyq-\d{4}\.jsonl$/.test(f)).sort().map(f => path.join(d, f)) : [];
};
const TODAY = new Date().toISOString().slice(0, 10);
const RESERVED = { "msse-4": "MSCE PSE Class 4", "msse-7": "MSCE UPS Class 7" };
const OLD = { "msse-4": "MSCE PUP Class 5", "msse-7": "MSCE PSS Class 8" };
const EXCLUDE = [".git", "node_modules", "public", "reports", "marketing", "screenshots", "ops", "content-test", "content-preview", ".claude"];

function copySite(tag) {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-msse-practice-" + tag + "-"));
  L.copyTree(ROOT, site, EXCLUDE);
  return site;
}

const build = (site) => {
  const run = (args) => execFileSync(process.execPath, args, { cwd: site, stdio: ["ignore", "pipe", "pipe"] }).toString();
  run([path.join(site, "tools", "build-content.js")]);
  run([path.join(site, "tools", "landing-five.js"), "msse-4", "msse-7"]);
  run([path.join(site, "tools", "build-packs.js")]);
};
// The practice state before the owner's approval: nothing old-format ships. The copy retires those
// items (test only; IDs are never deleted, tools/validate-content.js). Returns how many.
function withoutOld(site) {
  let n = 0;
  for (const b of BANKS) for (const f of oldFiles(site, b)) {
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => {
      const it = JSON.parse(l);
      if (it.review.status !== "retired") {
        // Never before the item's last log date: TODAY is UTC, and an approval dated today in India
        // (before 05:30 IST) would otherwise read as going back in time (r18 round 2).
        const last = (it.review.log[it.review.log.length - 1] || {}).at || TODAY, at = last > TODAY ? last : TODAY;
        it.review.log.push({ from: it.review.status, to: "retired", by: "test", at, note: "test only: the state before the owner's approval" });
        it.review.status = "retired";
        it.retired = { at, reason: "test only: the state before the owner's approval" };
        n++;
      }
      return JSON.stringify(it);
    }).join("\n") + "\n");
  }
  build(site);
  return n;
}
// The owner's approval (approve-old.sh) in the copy: any releasable old-format item not yet approved,
// through the review steps an item of that kind takes. Returns { moved, approved } (approved: in all).
function approveOld(site) {
  const steps = (it) => (it.qtype === "set" ? ["auto-checked", "reviewed", "approved"] : ["auto-checked", "solved-agree", "reviewed", "approved"]);
  let n = 0, all = 0;
  for (const b of BANKS) for (const f of oldFiles(site, b)) {
    const out = fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => {
      const it = JSON.parse(l), s = it.review.status;
      if (s === "approved") all++;
      if (s !== "retired" && s !== "flagged" && s !== "approved") {
        all++;
        const chain = steps(it);
        let from = s;
        const last = (it.review.log[it.review.log.length - 1] || {}).at || TODAY, at = last > TODAY ? last : TODAY; // as in withoutOld
        for (const to of chain.slice(chain.indexOf(from) + 1)) { it.review.log.push({ from, to, by: "test", at, note: "test only: the owner's approval of the old-format papers" }); from = to; }
        it.review.status = "approved";
        n++;
      }
      return JSON.stringify(it);
    });
    fs.writeFileSync(f, out.join("\n") + "\n");
  }
  if (n) build(site);
  return { moved: n, approved: all };
}

async function serve(site, port, fn) {
  const RS = require("./route-server");
  const pub = L.renderBuild(site);
  const { server } = await RS.start({ port, dir: pub });
  try { await fn("http://127.0.0.1:" + port + "/"); } finally { await new Promise(r => server.close(r)); }
}

// Signed in, the pack's page with Marathi medium chosen; returns the page.
async function openPack(browser, base, id, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(id + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errors.push(id + ": " + m.text()); });
  await page.goto(base + id + "/", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => !document.getElementById("ehMedium").hidden && document.querySelector("#ehPractice") && document.querySelector("[data-pyq-start]"), { timeout: 20000 });
  return page;
}
const home = (page) => page.evaluate(() => ({
  tasks: document.querySelectorAll("[data-pf-task]").length,
  auto: document.querySelectorAll("[data-pf-auto]").length,
  choose: document.querySelectorAll("[data-pf-choose]").length,
  mock: document.querySelectorAll("[data-mk-open]").length,
  papers: document.querySelectorAll("[data-pyq-start]").length,
  stats: !!document.getElementById("pfStats"),
  chart: (() => { const c = document.getElementById("ehChartSlot"); return !!c && !c.hidden && !!c.offsetParent; })(),
  zero: /(^|\D)0 (questions|प्रश्न)|Mini mock: 0|मिनी सराव परीक्षा: ०|(^|[^०-९])० प्रश्न/.test(document.getElementById("ehPractice").textContent),
}));

// The set now open (practice or mock), as rule-relevant fields.
async function served(page, kind, id) {
  const ok = await page.waitForFunction((k) => { const r = k === "mock" ? window.MOCK && MOCK.state() : window.RUNNER && RUNNER.state(); return r && r.questions && r.questions.length > 0; }, { timeout: 20000 }, kind).then(() => true).catch(() => false);
  if (!ok) return [];
  return page.evaluate((k, pid) => (k === "mock" ? MOCK.state() : RUNNER.state()).questions.map(q => ({
    id: q._id, exam: q._pyq ? q._pyq.exam : null, year: q._pyq ? q._pyq.year : null, kd: !!(q._pyq && q._pyq.keyDisputed), t: q._toughness, lv: q._levels ? q._levels[pid] : null,
  })), kind, id);
}
function rules(id, label, qs) {
  const bad = qs.filter(q => (q.exam === RESERVED[id] && q.year === 2026) || q.t === 1 || q.kd || q.lv === "easy");
  const old = qs.filter(q => q.exam === OLD[id]).length;
  check(qs.length > 0 && bad.length === 0 && old > 0,
    `${id} ${label}: serves ${qs.length} question(s), ${old} from the old-format ${OLD[id].replace("MSCE ", "")} papers; none April 2026 ${RESERVED[id].replace("MSCE ", "")}, none easy (toughness 1 / level easy), none with a disputed key`, { n: qs.length, old, bad });
}

async function draftChecks(base) {
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 768 } });
  try {
    for (const id of ["msse-4", "msse-7"]) {
      const page = await openPack(browser, base, id, errors);
      await L.sleep(800);
      const h = await home(page);
      check(h.tasks === 0 && h.auto === 0 && h.choose === 0 && h.mock === 0 && !h.chart && !h.stats && !h.zero && h.papers > 0,
        `${id} (no old-format papers: before approval): no daily plan, practice buttons, mini mock, stats strip, chart or zero counts; the timed April papers are there`, h);
      // Every timed April paper still opens with nothing in practice (tester N1, 2026-12-07: the
      // papers loaded from the practice chapters only, so none opened): both media, both papers.
      for (const medium of ["mr", "en"]) {
        if (medium === "en") {
          await page.click("[data-medium-change]");
          await page.waitForSelector('#ehMediumCard [data-medium="en"]', { timeout: 10000 });
          await page.click('#ehMediumCard [data-medium="en"]');
          await page.waitForFunction(() => (JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").variants || {})[location.pathname.split("/")[1]] === "en", { timeout: 10000 });
        }
        await page.waitForSelector("[data-pyq-start]", { timeout: 20000 });
        const keys = await page.$$eval("[data-pyq-start]", bs => [...new Set(bs.map(b => b.dataset.pyqStart))]);
        for (const key of keys) {
          await page.click(`[data-pyq-start="${key}"]`);
          const qs = await served(page, "mock", id);
          const note = await page.evaluate(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden ? n.textContent : ""; });
          check(qs.length >= 70 && qs.length <= 75 && qs.every(q => q.exam === RESERVED[id] && q.year === 2026) && !/couldn't load|उघडता आली नाही/.test(note),
            `${id} ${medium}-medium ${key}: the timed April 2026 paper opens with nothing in practice (${qs.length} questions)`, { n: qs.length, note, other: qs.filter(q => q.exam !== RESERVED[id]).length });
          await page.evaluate((x) => WORKSPACE.openExam(x), id);
          await page.waitForSelector("[data-pyq-start]", { timeout: 20000 });
        }
        check(keys.length === 2, `${id} ${medium}-medium: two timed April papers offered`, keys);
      }
      await page.close();
    }
  } finally { await browser.close(); }
  check(errors.length === 0, "before approval: no console errors or page errors", errors);
}

async function approvedChecks(base) {
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 768 } });
  try {
    for (const id of ["msse-4", "msse-7"]) {
      const page = await openPack(browser, base, id, errors);
      await L.sleep(800);
      const h = await home(page);
      check(h.tasks > 0 && h.auto > 0 && h.choose > 0 && h.mock > 0 && h.chart && h.stats && !h.zero && h.papers > 0,
        `${id} (old-format papers approved): the daily plan, Auto set, Choose chapter, the mock and the chart all show`, h);
      // The 2017-2021 old-format papers (owner approval e37ee908) are listed with the 2022-2026 ones.
      const years = await page.$$eval("[data-pyq-start]", (bs, exam) => [...new Set(bs.map(b => b.dataset.pyqStart).filter(k => k.includes(exam + "|")).map(k => Number(k.split("|")[1])))].sort(), OLD[id]);
      check([2017, 2018, 2019, 2021, 2022, 2026].every(y => years.includes(y)) && years.includes(2020) === (id === "msse-4"),
        `${id}: the ${OLD[id].replace("MSCE ", "")} papers list 2017-2026 (2020 for Class 5 only: no Class 8 paper of 2020 ships)`, years);
      const back = async () => { await page.evaluate((x) => WORKSPACE.openExam(x), id); await page.waitForSelector("[data-pf-auto]", { timeout: 20000 }); };

      // Today's plan: its first task.
      await page.click("[data-pf-task]");
      rules(id, "daily set", await served(page, "practice", id));
      // A chapter set: the first subject's first chapter.
      await back();
      await page.click("[data-pf-choose]");
      const sel = await page.$eval("[data-pf-chapter]", s => { const o = [...s.options].find(x => x.value); s.value = o ? o.value : ""; s.dispatchEvent(new Event("change", { bubbles: true })); return s.value; });
      await page.click("[data-pf-start]");
      rules(id, "chapter set (" + sel + ")", await served(page, "practice", id));
      // Auto set.
      await back();
      await page.click("[data-pf-auto]");
      rules(id, "Auto set", await served(page, "practice", id));
      // The mock (full-length when the practice pool fills the paper, else a mini mock).
      await back();
      await page.waitForSelector("[data-mk-open]", { timeout: 20000 });
      await page.click("[data-mk-open]");
      // The start button is enabled once the paper is assembled (and only when it has questions).
      const built = await page.waitForFunction(() => { const b = document.getElementById("mkIntroStart"); return b && b.offsetParent && !b.disabled; }, { timeout: 20000 }).then(() => true).catch(() => false);
      check(built, `${id}: the mock's start screen assembles a paper (its start button enabled)`);
      await page.click("#mkIntroStart");
      rules(id, "mock (full-length or mini, as the pool allows)", await served(page, "mock", id));
      await page.close();
    }
  } finally { await browser.close(); }
  check(errors.length === 0, "approved: no console errors or page errors", errors);
}

(async () => {
  const draft = copySite("draft");
  const appr = copySite("approved");
  try {
    const r = approveOld(appr);
    info(r.approved + " old-format item(s) approved (" + r.moved + " of them in the copy " + appr + ")");
    check(r.approved > 0, "old-format items are approved (content/msse-*/{pup,pss}-pyq-<year>.jsonl)", r);
    const gone = withoutOld(draft);
    check(gone > 0, "the before-approval copy ships no old-format question (" + gone + " retired in the copy)");
    await serve(draft, PORT, draftChecks);
    await serve(appr, PORT + 1, approvedChecks);
  } finally {
    for (const d of [draft, appr]) fs.rmSync(d, { recursive: true, force: true });
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
