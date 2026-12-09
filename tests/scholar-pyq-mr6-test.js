#!/usr/bin/env node
/*
 * Scholarship past-papers meta line in Marathi (backlog 0g, 2026-12-09).
 *
 *   node tests/scholar-pyq-mr6-test.js          Node checks, then the browser
 *   node tests/scholar-pyq-mr6-test.js node     Node checks only
 *
 * On msse-7 2022 Paper 2 in Marathi the cell read "६९ प्रश्न (१ PSS, 5 left out by us: no correct
 * option or a misprint ने रद्द केले)": the page matcher took "PSS, 5 left out by us…" for the
 * examiner. core/pyq.js metaText now builds the line in the page's language.
 *
 * Node: every variant (none, only dropped, only ours, both; 1 and more) in en and mr, the English
 * exactly as before; Marathi for every flagged paper in the msse-4, msse-7 and mpsc-pre manifests.
 * Browser (tests/route-server.js build, port SCHOLAR_PYQ_MR6_PORT, default 5916; mock backend):
 * msse-7, Marathi medium, Marathi page, 360x640: the 2022 PSS Paper 2 line, and no Latin in any line.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_PYQ_MR6_PORT || 5916);
const NODE_ONLY = process.argv[2] === "node";
const PHONE = { width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
// "left out by us: no correct option or a misprint" was untrue for most flagged items (tester B2, ea50bca5).
const OURS_EN1 = "left out by us: disputed key";
const OURS_EN = "left out by us: disputed keys";
const OURS_MR = "उत्तरसूचीवर शंका";
const BUG_LINE = "६९ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ५ प्रश्न आम्ही वगळले: " + OURS_MR + ")";
// The shipped 2022 PSS Paper 2 (Marathi medium): 70 since r18 round 2, when msse-intel:72pcyavnwk
// (Q50, acceptSets) was approved into the paper; it was BUG_LINE's 69 with 5 left out.
const PAPER_LINE = "७० प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ४ प्रश्न आम्ही वगळले: " + OURS_MR + ")";

function nodeChecks() {
  require(path.join(ROOT, "core", "strings.js"));
  const PYQ = require(path.join(ROOT, "core", "pyq.js"));
  const M = PYQ.metaText;
  check(typeof M === "function", "PYQ.metaText is exported");
  // [lang, n, dropped, ours, examiner, expected]
  const cases = [
    ["en", 69, 0, 0, "PSS", "69 questions"],
    ["en", 69, 1, 0, "PSS", "69 questions (1 dropped by PSS)"],
    ["en", 94, 6, 0, "MPSC", "94 questions (6 dropped by MPSC)"],
    ["en", 47, 0, 1, "PUP", `47 questions (1 ${OURS_EN1})`],
    ["en", 77, 0, 3, "MPSC", `77 questions (3 ${OURS_EN})`],
    ["en", 69, 1, 5, "PSS", `69 questions (1 dropped by PSS, 5 ${OURS_EN})`],
    ["en", 78, 1, 1, "MPSC", `78 questions (1 dropped by MPSC, 1 ${OURS_EN1})`],
    ["en", 76, 3, 2, "MPSC", `76 questions (3 dropped by MPSC, 2 ${OURS_EN})`],
    ["en", 70, 3, 1, "PSE", `70 questions (3 dropped by PSE, 1 ${OURS_EN1})`],
    ["mr", 69, 0, 0, "PSS", "६९ प्रश्न"],
    ["mr", 25, 1, 0, "PSE", "२५ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला)"],
    ["mr", 25, 2, 0, "PUP", "२५ प्रश्न (२ प्रश्न परीक्षा परिषदेने रद्द केले)"],
    ["mr", 25, 1, 0, "UPS", "२५ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला)"],
    ["mr", 47, 0, 1, "PUP", `४७ प्रश्न (१ प्रश्न आम्ही वगळला: ${OURS_MR})`],
    ["mr", 25, 0, 2, "PUP", `२५ प्रश्न (२ प्रश्न आम्ही वगळले: ${OURS_MR})`],
    ["mr", 69, 1, 5, "PSS", BUG_LINE],
    ["mr", 78, 1, 1, "MPSC", `७८ प्रश्न (१ प्रश्न आयोगाने रद्द केला; १ प्रश्न आम्ही वगळला: ${OURS_MR})`],
    ["mr", 76, 3, 2, "UPSC", `७६ प्रश्न (३ प्रश्न आयोगाने रद्द केले; २ प्रश्न आम्ही वगळले: ${OURS_MR})`],
    ["mr", 70, 3, 1, "PSE", `७० प्रश्न (३ प्रश्न परीक्षा परिषदेने रद्द केले; १ प्रश्न आम्ही वगळला: ${OURS_MR})`],
    ["mr", 90, 10, 0, "XYZ", "९० प्रश्न (१० प्रश्न XYZने रद्द केले)"],
  ];
  for (const [l, n, d, o, ex, want] of cases) {
    const got = M(l, n, d, o, ex);
    check(got === want, `${l} ${n}/${d} dropped/${o} ours (${ex}): "${want}"`, got);
  }
  // Every flagged paper in the scholarship manifests reads as Marathi only; the examiner the
  // config derives (pyq.exams[].short) is the one the card passes.
  for (const id of ["msse-4", "msse-7", "mpsc-pre"]) {
    const cfg = PYQ.config({ json: JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8")) });
    const papers = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "manifest.json"), "utf8")).pyq.papers.filter(p => p.dropped || p.leftOut);
    const bad = [];
    for (const p of papers) {
      const ex = (cfg.exams.find(e => e.exam === p.exam) || {}).examiner;
      const mr = M("mr", p.n, p.dropped || 0, p.leftOut || 0, ex), en = M("en", p.n, p.dropped || 0, p.leftOut || 0, ex);
      if (/[A-Za-z0-9]/.test(mr) || !/^[०-९]+ प्रश्न \(/.test(mr)) bad.push(mr);
      if (!/^\d+ questions \(\d+ (dropped by [A-Z]+|left out by us)/.test(en)) bad.push(en);
    }
    info(`${id}: ${papers.length} flagged papers, e.g. ` + JSON.stringify(papers.slice(0, 1).map(p => M("mr", p.n, p.dropped || 0, p.leftOut || 0, (cfg.exams.find(e => e.exam === p.exam) || {}).examiner))));
    check(papers.length > 0 && bad.length === 0, `${id}: every flagged paper's line is all Marathi in mr and as before in en (${papers.length})`, bad.slice(0, 3));
  }
}

async function browserChecks() {
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const { browser } = await L.launch({ exam: null, viewport: PHONE });
  try {
    const page = await browser.newPage();
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(m.text()); });
    await page.evaluateOnNewDocument(() => { try { localStorage.setItem("examstdy.lang", "mr"); } catch (_) {} });
    await page.setViewport(PHONE);
    await page.goto(base + "msse-7/", { waitUntil: "load" });
    await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
    if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 4000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
    await page.waitForFunction(() => document.querySelector("#pyqTable .pyq-meta"), { timeout: 30000 });
    await L.sleep(300);
    const s = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("[data-pyq-start]")].find(b => /PSS Class 8\|2022\|Paper 2\|/.test(b.dataset.pyqStart));
      const meta = btn && btn.closest(".pyq-sitting").querySelector(".pyq-meta");
      return { lang: document.documentElement.lang, line: meta ? meta.textContent : null, visible: !!(meta && meta.getClientRects().length),
        all: [...document.querySelectorAll("#pyqTable .pyq-meta")].map(e => e.textContent), sw: document.documentElement.scrollWidth - innerWidth };
    });
    info("msse-7 mr 360 2022 PSS Paper 2: " + JSON.stringify(s.line));
    check(s.lang === "mr" && s.line === PAPER_LINE && s.visible, `msse-7 mr 360: 2022 PSS Paper 2 reads "${PAPER_LINE}"`, s.line);
    const latin = s.all.filter(t => /[A-Za-z0-9]/.test(t));
    check(s.all.length > 0 && latin.length === 0, `msse-7 mr 360: none of the ${s.all.length} meta lines has Latin letters or ASCII digits`, latin.slice(0, 3));
    check(s.sw <= 0, "msse-7 mr 360: no sideways scroll", s.sw);
    await page.close();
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
