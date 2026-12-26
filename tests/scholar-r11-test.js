#!/usr/bin/env node
/*
 * Release 11 (scholar-r11, 2026-12-09), Node only:
 *   a. the review tags of several-answer items (core/qtypes.js detailOption: mcq-multi, select-two,
 *      the blanks types) are in the page language: Marathi shows "· बरोबर उत्तर · तुमचे उत्तर", not
 *      "बरोबर उत्तर · your answer" (the page's translator matched only the first of two tags). English,
 *      and SAT-style records with no bank in either language, are byte-identical to the released
 *      core/qtypes.js (BASE_REF, git show);
 *   b. ph.err.locked1 (the singular) says "minute" in English; the plural is unchanged;
 *   c. plans.json mockPapers says 2 for UPSC and MPSC (GS I and CSAT), as core/mock.js papers() builds;
 *   versions: core/strings.js v19, core/qtypes.js v11, backend.js v55 on every page, its plans.json
 *   ?v=4, sw.js SHELL_VERSION 144 or later.
 *
 *   node tests/scholar-r11-test.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
// The merge before this change (r10 + scholar-tests-11 + scholar-acceptsets-12): its core/qtypes.js
// is the English this tree must still write.
const BASE_REF = "0961d177";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

// The page's scripts in a sandbox, with the real core/strings.js and core/i18n.js. qtypesSrc: the
// core/qtypes.js to run (this tree's, or the released one).
function realm(lang, qtypesSrc) {
  const store = { "examstdy.lang": lang };
  const ctx = { console, localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    sessionStorage: { getItem: () => null, setItem: () => {} }, location: { pathname: "/msse-7/", search: "", hash: "" }, history: { state: null, replaceState() {} } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("core/strings.js"), ctx, { filename: "core/strings.js" });
  vm.runInContext(read("core/i18n.js"), ctx, { filename: "core/i18n.js" });
  ctx.I18N.set(lang);
  for (const f of ["spr.js", "core/scoring.js"]) vm.runInContext(read(f), ctx, { filename: f });
  vm.runInContext(qtypesSrc, ctx, { filename: "core/qtypes.js" });
  for (const f of ["core/exam-packs.js", "core/pyq.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  ctx.QTYPES.ui({ mathHtml: (s) => esc(s), escapeHtml: esc, rationaleText: () => "", guideFor: () => "", testMode: () => false, BLANK: "_____" });
  return ctx;
}

// Review HTML for a two-answer item picked [0, 1] against the key [0, 2]: choice A carries both
// tags, B "your answer" (wrong), C "correct answer" (missed), D none. bank: false for a record with
// no bank (SAT-style; stays English).
function reviews(ctx, bank) {
  const Q = ctx.QTYPES;
  const q = { qtype: "mcq-multi", question: "Pick the two primes.", explanation: "2 and 5 are prime.", options: ["2", "4", "5", "9"], correct: [0, 2], _math: "none" };
  if (bank) Object.assign(q, { _bank: "msse-intel", _id: "msse-intel:fixtureR11" });
  const rec = Object.assign({}, q, Q.recordExtra(q) || {}, { picked: [0, 1], response: null, isCorrect: false });
  const two = { qtype: "select-two", question: "Pick two.", explanation: "", options: ["calm", "placid", "loud", "serene", "harsh", "brash"], correct: [0, 3] };
  if (bank) Object.assign(two, { _bank: "gre-v", _id: "gre-v:fixtureR11" });
  const rec2 = Object.assign({}, two, Q.recordExtra(two) || {}, { picked: [0, 1], response: null, isCorrect: false });
  return [Q.of(rec).reviewOptionsHtml(rec, false), Q.of(rec2).reviewOptionsHtml(rec2, false)];
}
const tags = (html) => [...html.matchAll(/<span class="detail-tag">([^<]*)<\/span>/g)].map(m => m[1]);

// ── a ──
{
  let old = null;
  try { old = execFileSync("git", ["show", BASE_REF + ":core/qtypes.js"], { cwd: ROOT, encoding: "utf8" }); } catch (e) { info("git show " + BASE_REF + ":core/qtypes.js failed: " + e.message); }
  check(!!old && /tags\.push\("your answer"\)/.test(old), `the released core/qtypes.js (${BASE_REF}) is readable for the English comparison`);
  const now = read("core/qtypes.js");

  const enNow = reviews(realm("en", now), true);
  const enTags = tags(enNow[0]);
  check(JSON.stringify(enTags) === JSON.stringify([" · correct answer · your answer", " · your answer", " · correct answer"]), "English: the tags read \" · correct answer · your answer\", \" · your answer\", \" · correct answer\"", enTags);
  if (old) {
    const same = [["en", true], ["en", false], ["mr", false]].filter(([lang, bank]) => {
      const a = reviews(realm(lang, now), bank), b = reviews(realm(lang, old), bank);
      return a.join("\n") !== b.join("\n");
    });
    check(same.length === 0, "English (platform items) and SAT-style records with no bank (English and Marathi page): review HTML byte-identical to the released core/qtypes.js (mcq-multi and select-two)", same);
  }

  const mr = reviews(realm("mr", now), true);
  const mrTags = mr.flatMap(tags);
  check(JSON.stringify(tags(mr[0])) === JSON.stringify([" · बरोबर उत्तर · तुमचे उत्तर", " · तुमचे उत्तर", " · बरोबर उत्तर"]), "Marathi: mcq-multi's tags are \" · बरोबर उत्तर · तुमचे उत्तर\", \" · तुमचे उत्तर\", \" · बरोबर उत्तर\"", tags(mr[0]));
  check(mrTags.length >= 6 && mrTags.every(t => !/[A-Za-z]/.test(t)), "Marathi: no Latin letters in any review tag (mcq-multi and select-two)", mrTags);
  if (old) {
    const oldMr = reviews(realm("mr", old), true).flatMap(tags);
    check(oldMr.some(t => /your answer/.test(t)), "and the released file did write \"your answer\" on a Marathi page (so the check above is real)", oldMr);
  }
  check(!/tags\.push\("(correct|your) answer"\)/.test(now), "core/qtypes.js detailOption has no English tag literal left");
}

// ── b ──
{
  const ctx = realm("en", read("core/qtypes.js"));
  const I = ctx.I18N, S = ctx.I18N_STRINGS;
  I.set("en");
  const one = I.t("ph.err.locked1", { n: 1 }), many = I.t("ph.err.locked", { n: 15 });
  check(one === "Too many wrong PINs, so the parent PIN is locked for 1 minute." && many === "Too many wrong PINs, so the parent PIN is locked for 15 minutes.", "ph.err.locked1 says \"1 minute\" in English; ph.err.locked still says \"15 minutes\"", [one, many]);
  I.set("mr");
  check(/१ मिनिटासाठी/.test(I.t("ph.err.locked1", { n: 1 })) && S["ph.err.locked1"].mr === "खूप वेळा चुकीचा पिन टाकला गेला, म्हणून पालक पिन {n} मिनिटासाठी बंद केला आहे.", "ph.err.locked1's Marathi is unchanged (मिनिटासाठी)");
  check(/T1\("ph\.err\.locked", e\.minutes \|\| 15\)/.test(read("parent.js")), "parent.js picks the singular through T1 (n === 1)");
}

// ── c ──
{
  const PLANS = JSON.parse(read("supabase/functions/_shared/plans.json"));
  global.addEventListener = global.addEventListener || (() => {});
  global.document = global.document || { addEventListener() {}, getElementById() { return null; } };
  require(path.join(ROOT, "core", "exam-packs.js"));
  const M = require(path.join(ROOT, "core", "mock.js"));
  const got = {};
  for (const id of ["upsc-pre", "mpsc-pre"]) got[id] = M.papers({ id, json: JSON.parse(read("packs/" + id + "/pack.json")) }).map(p => p.title || p.id);
  check(PLANS.mockPapers["upsc-pre"] === 2 && PLANS.mockPapers["mpsc-pre"] === 2 && got["upsc-pre"].length === 2 && got["mpsc-pre"].length === 2,
    "plans.json mockPapers: 2 for UPSC and MPSC, as core/mock.js papers() builds (GS I and CSAT)", { plans: PLANS.mockPapers, got });
}

// ── Versions ──
{
  const idx = read("index.html");
  const v = (re, s = idx) => Number((re.exec(s) || [])[1]);
  // At least (r13 moved core/strings.js on to v20; a later release may move the others).
  check(v(/core\/strings\.js\?v=(\d+)/) >= 19 && v(/core\/qtypes\.js\?v=(\d+)/) >= 11 && v(/backend\.js\?v=(\d+)/) >= 55, "versions: index.html loads core/strings.js v19+, core/qtypes.js v11+, backend.js v55+");
  const pages = ["admin.html", "checkout.html", "confirm.html", "auth/confirm/index.html"];
  // The same version as index.html (v57 by 2026-12-15; the test first pinned 55): one backend.js URL for every page, or a page could keep an older cached copy.
  const off = pages.filter(f => v(/backend\.js\?v=(\d+)/, read(f)) !== v(/backend\.js\?v=(\d+)/));
  check(off.length === 0, "versions: every other page loads the same backend.js version as index.html", off);
  check(/plans\.json\?v=4"/.test(read("backend.js")), "versions: backend.js fetches plans.json?v=4 (mockPapers changed)");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 144, "versions: sw.js SHELL_VERSION 144 or later", sw && sw[1]);
}

process.exit(L.summary() ? 1 : 0);
