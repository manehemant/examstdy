#!/usr/bin/env node
/*
 * Release 13 (scholar-r13, 2026-12-09):
 *   1. a language switch with a results screen open redraws it (core/i18n.js redraw ->
 *      core/runner.js / core/mock.js redrawResults), so the review's tags (core/qtypes.js
 *      detailOption, written in the page language since r11) and partial-marks lines follow the
 *      switch both ways (tester F1 of r11): practice results, a full paper's results and a saved
 *      paper reopened after a reload; open answers stay open; switching back gives the same review
 *      HTML byte for byte, and English after mr -> en is byte-identical to a fresh English render;
 *   2. the button after a signed-in ?q= question (#pfNext, core/qlink.js open) is all Marathi in
 *      Marathi (core/strings.js q.moreLink, matched by the page's translator) and unchanged in
 *      English, on /msse-7/ and /msse-4/ (tester F2 of r10);
 *   round 3: the whole results screen is compared, not only the review item: a paper's title, its
 *   By section / By subject tables and the review's section headings come from the pack in the
 *   page language (core/mock.js renderResults; tester B1), both mr -> en and en -> mr; and the
 *   review item in view stays in place after the page translates (core/runner.js keepOpen; B2);
 *   versions: core/strings.js v20, core/i18n.js v7, core/runner.js v36, core/mock.js v22, sw.js
 *   SHELL_VERSION 147 or later.
 *
 *   node tests/scholar-r13-test.js          Node checks, then the browser
 *   node tests/scholar-r13-test.js node     Node checks only
 *
 * Browser: a Render-like build (tests/route-server.js), port SCHOLAR_R13_PORT (default 5951),
 * signed in with the mock backend; msse-7 started in mr, then in en. The fixture is the first
 * practice-servable two-answer PSS item of msse-7 (as tests/accept-sets-browser-test.js picks it),
 * answered with one key option and one wrong one, so one choice carries both tags.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.SCHOLAR_R13_PORT || 5951);
const NODE_ONLY = process.argv[2] === "node";
const PACK = "msse-7";
const EXAM = "MSCE PSS Class 8";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const TAGS = { en: { both: " · correct answer · your answer", right: " · correct answer", yours: " · your answer" },
  mr: { both: " · बरोबर उत्तर · तुमचे उत्तर", right: " · बरोबर उत्तर", yours: " · तुमचे उत्तर" } };
const OTHER = { mr: "en", en: "mr" };
// Signed-in question links (content-dist/q/), one per pack.
const LINKS = { "msse-7": "9628kptr47", "msse-4": "7f0q5zl0je" };

function nodeChecks() {
  const S = (() => { const ctx = {}; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(read("core/strings.js"), ctx); return ctx.I18N_STRINGS; })();
  const e = S["q.moreLink"];
  check(!!e && e.en === "Practise more {exam} past papers →" && typeof e.mr === "string" && /\{exam\}/.test(e.mr) && !/[A-Za-z]/.test(e.mr.replace("{exam}", "")) && e.dom !== false,
    "2: core/strings.js q.moreLink: the English the runner writes, a Marathi with {exam} and no Latin letters, matched on the page", e);
  check(/more: "Practise more " \+ \(e \? e\.short : ""\) \+ " past papers"/.test(read("core/qlink.js")) && /run\.spec\.link\.more \+ " →"/.test(read("core/runner.js")),
    "2: English unchanged: core/qlink.js and core/runner.js still write \"Practise more <exam> past papers →\"");
  const i18n = read("core/i18n.js");
  check(/screen === "pfResults" && root\.RUNNER && root\.RUNNER\.redrawResults/.test(i18n) && /screen === "mkResults" && root\.MOCK && root\.MOCK\.redrawResults/.test(i18n),
    "1: core/i18n.js redraw() redraws an open practice or paper results screen");
  check(/redrawResults, keepOpen,/.test(read("core/runner.js")) && /markingText, redrawResults,/.test(read("core/mock.js")), "1: RUNNER.redrawResults / keepOpen and MOCK.redrawResults are exported");
  const idx = read("index.html");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  // Or later: release 14 round 2 bumps all four (tests/scholar-r14-test.js).
  check(v(/core\/strings\.js\?v=(\d+)/) >= 20 && v(/core\/i18n\.js\?v=(\d+)/) >= 7 && v(/core\/runner\.js\?v=(\d+)/) >= 36 && v(/core\/mock\.js\?v=(\d+)/) >= 22,
    "versions: index.html loads core/strings.js v20, core/i18n.js v7, core/runner.js v36, core/mock.js v22 (or later)");
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(sw && Number(sw[1]) >= 147, "versions: sw.js SHELL_VERSION 147 or later", sw && sw[1]);
  const mock = read("core/mock.js");
  check(/\(found \? paperLabel\(p, found\) : e\.label\)/.test(mock) && /esc\(secName\(s\)\)/.test(mock) && /esc\(subName\(s\)\)/.test(mock),
    "1 (round 3): core/mock.js renderResults takes the title, section and subject names from the pack in the page language, the saved names as the fallback");
  // An entry whose paper is no longer in the pack still renders, from its saved names.
  check(/const paper = found \|\| \{ name: e\.label, sections: \[\] \}/.test(mock), "1 (round 3): a saved paper no longer in the pack falls back to its saved label");
}

// The first practice-servable two-answer PSS item of msse-7 (tests/accept-sets-browser-test.js).
function pickFixture() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "core/pyq.js", "packs/" + PACK + "/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const st = ctx.LOADER.forPack(PACK);
  const p = { id: PACK, json: JSON.parse(read("packs/" + PACK + "/pack.json")) };
  const chunks = st.manifest.chunks.slice().sort((x, y) => (x.bank === "msse-intel" ? 0 : 1) - (y.bank === "msse-intel" ? 0 : 1));
  for (const c of chunks) {
    for (const q of st.expand(c.id, JSON.parse(read(st.dir + c.file))).questions) {
      if (q.qtype !== "mcq-multi" || !Array.isArray(q.correct) || q.correct.length !== 2 || q.options.length !== 4) continue;
      if (!q._pyq || q._pyq.exam !== EXAM || !q._levels || !q._levels[PACK] || !ctx.PYQ.inPractice(p, q)) continue;
      const o = [0, 1, 2, 3].find(i => !q.correct.includes(i));
      return { id: q._id, key: q.correct, pick: [q.correct[0], o].sort((a, b) => a - b), year: q._pyq.year, paper: q._pyq.paper };
    }
  }
  return null;
}
// The tags the review shows for the fixture's four choices, in DOM order.
function expectedTags(fx, lang) {
  const T = TAGS[lang], out = [];
  for (let i = 0; i < 4; i++) {
    const k = fx.key.includes(i), c = fx.pick.includes(i);
    if (k && c) out.push(T.both); else if (k) out.push(T.right); else if (c) out.push(T.yours);
  }
  return out;
}

async function openPack(browser, base, lang, id, errors) {
  const page = await browser.newPage();
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("r13.langSet")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("r13.langSet", "1"); } } catch (_) {} }, lang);
  await page.goto(base + id + "/", { waitUntil: "load" });
  await ready(page);
  return page;
}
async function ready(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 5000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]"), { timeout: 30000 });
}
// The page's own switch (any of them; the click handler is on the document).
async function switchTo(page, lang) {
  await page.evaluate((l) => {
    const all = [...document.querySelectorAll(`.lang-switch [data-lang-set="${l}"]`)];
    (all.find(b => b.getClientRects().length) || all[0]).click();
  }, lang);
  await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 5000 }, lang).catch(() => {});
  await L.sleep(400);
}
// The review item's state: its options' HTML, tags, partial-marks line, status, open or not.
const snap = (page, sel) => page.evaluate((sel) => {
  const item = document.querySelector(sel);
  if (!item) return null;
  // The whole results screen (title, tiles, By section / By subject tables, review headings and
  // items), times masked (they differ between runs), open state and history ids left out.
  const scr = item.closest("#pfResults, #mkResults");
  const mask = (h) => h.replace(/\d+:\d\d/g, "T").replace(/[०-९]+:[०-९]{2}/g, "T").replace(/ open=""/g, "").replace(/ data-mk-review="[^"]*"/g, "");
  return { lang: document.documentElement.lang, html: item.querySelector(".detail-options").innerHTML, screen: scr ? mask(scr.innerHTML) : "",
    tags: [...item.querySelectorAll(".detail-tag")].map(t => t.textContent), summary: (item.querySelector(".qt-review-summary") || {}).textContent || "",
    status: (item.querySelector(".pf-review-status") || {}).textContent || "", open: !!(item.querySelector("details") || {}).open,
    openCount: document.querySelectorAll("#pfReview details[open], #mkReview details[open]").length };
}, sel);

function firstDiff(a, b) { if (a === b) return null; let i = 0; while (a[i] === b[i]) i++; return { at: i, a: a.slice(Math.max(0, i - 80), i + 120), b: b.slice(Math.max(0, i - 80), i + 120) }; }
const fresh = {};   // screen -> the whole results screen a fresh render wrote, per language
async function switchBothWays(page, screen, sel, start, fx) {
  await page.evaluate((sel) => { const d = document.querySelector(sel + " details"); if (d) d.open = true; }, sel);
  // A paper's review is long: scroll it into the middle of the screen, for the scroll check below.
  const paperScr = screen !== "practice results";
  if (paperScr) await page.evaluate((sel) => { const d = document.querySelector(sel); d.scrollIntoView(); scrollBy(0, -200); }, sel);
  await L.sleep(150);
  const top = () => page.evaluate((sel) => ({ top: Math.round(document.querySelector(sel).getBoundingClientRect().top), y: Math.round(scrollY) }), sel);
  const t0 = paperScr ? await top() : null;
  const a = await snap(page, sel);
  if (!a) { check(false, `${screen} (${start}): the fixture's review item is on screen`, sel); return; }
  fresh[screen + "|" + start] = a.screen;
  check(JSON.stringify(a.tags) === JSON.stringify(expectedTags(fx, start)) && a.lang === start, `${screen} (${start}): the tags read ${JSON.stringify(a.tags)}`, a.tags);
  const b = OTHER[start];
  await switchTo(page, b);
  const s = await snap(page, sel);
  check(s && JSON.stringify(s.tags) === JSON.stringify(expectedTags(fx, b)) && s.lang === b, `${screen}: ${start} -> ${b} switches the tags (${s && JSON.stringify(s.tags)})`, s && { tags: s.tags, lang: s.lang });
  check(s && (b === "mr" ? !/[A-Za-z]/.test(s.summary + s.status) : /right answer/.test(s.summary) && /^[ -~]+$/.test(s.status)), `${screen}: ${start} -> ${b}: the partial-marks line and status are in ${b} ("${s && s.summary}", "${s && s.status}")`, s && { summary: s.summary, status: s.status });
  check(s && s.open && s.openCount === a.openCount, `${screen}: ${start} -> ${b}: the open answer stays open`, s && { open: s.open, n: s.openCount, before: a.openCount });
  // Round 3 (B2): the item in view stays in place once the page has translated.
  if (paperScr) {
    const t1 = await top();
    check(t0.y > 100 && Math.abs(t1.top - t0.top) <= 4, `${screen}: ${start} -> ${b}: the review item in view stays in place (top ${t0.top} -> ${t1.top}, scrollY ${t0.y} -> ${t1.y})`, { t0, t1 });
  }
  fresh[screen + "|" + b + "-redrawn"] = s && s.screen;
  await switchTo(page, start);
  const c = await snap(page, sel);
  check(c && c.html === a.html && c.open, `${screen}: and back to ${start}, the review is byte-identical to before the switch`, c && { same: c.html === a.html, tags: c.tags });
  check(c && c.screen === a.screen, `${screen}: and back to ${start}, the whole results screen is byte-identical to before the switch`, c && firstDiff(a.screen, c.screen));
}

async function practice(page, lang, fx) {
  await page.evaluate(async (id) => { await RUNNER.start({ ids: [id], label: "r13" }); }, fx.id);
  await page.waitForFunction((id) => { const r = RUNNER.state(); return r && r.questions && r.questions.length === 1 && r.questions[0]._id === id; }, { timeout: 20000 }, fx.id);
  for (const i of fx.pick) { await page.waitForSelector(`#pfOptions .option[data-idx="${i}"]`, { visible: true, timeout: 10000 }); await page.click(`#pfOptions .option[data-idx="${i}"]`); }
  await page.click("#pfSubmit");
  await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
  await page.click("#pfNext");
  await page.waitForFunction(() => { const s = document.getElementById("pfResults"); return s && !s.hidden && document.querySelector("#pfReview .pf-review-item"); }, { timeout: 15000 });
  await L.sleep(300);
  await switchBothWays(page, "practice results", "#pfReview .pf-review-item", lang, fx);
  // The rest of the results follow too (drawn again, then translated as on a fresh render).
  const t = await page.evaluate(() => document.getElementById("pfResults").innerText);
  // (innerText: the tiles' labels are upper-cased by the stylesheet.)
  check(lang === "mr" ? /अचूकता/.test(t) && !/accuracy/i.test(t) : /accuracy/i.test(t) && !/अचूकता/.test(t), `practice results (${lang}): the screen is in ${lang} after the round trip`, t.slice(0, 120));
}

async function paper(page, base, lang, fx) {
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
  await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && document.getElementById("pyqHome") && RUNNER.pack(); }, { timeout: 30000 });
  await L.sleep(400);
  const key = await page.evaluate((fx, exam) => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === exam && x.year === fx.year && x.paper === fx.paper); return s ? s.key : null; }, fx, EXAM);
  check(!!key, `paper (${lang}): the sitting ${fx.year} ${fx.paper} is listed`, key);
  if (!key) return;
  await page.click(`[data-pyq-start="${key}"]`);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  const idx = await page.evaluate((id) => MOCK.state().questions.findIndex(q => q._id === id), fx.id);
  if (idx < 0) { check(false, `paper (${lang}): the fixture is in the paper`); return; }
  await page.evaluate((i) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[i]}"]`); if (s) s.click(); }, idx);
  await L.sleep(200);
  await page.evaluate((i) => { const b = document.querySelector(`#mkPalette [data-mk-q="${i}"]`); if (b) b.click(); }, idx);
  await page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, idx);
  await L.sleep(300);
  for (const i of fx.pick) await page.evaluate((i) => document.querySelectorAll("#mkOptions .option")[i].click(), i);
  await page.click("#mkSaveNext");
  await L.sleep(200);
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(400);
  const sel = `.mk-review-list .pf-review-item[data-mk-item="${idx}"]`;
  await switchBothWays(page, "paper results", sel, lang, fx);
  // The saved paper, reopened after a reload.
  const entryId = await page.evaluate(() => MOCK.last().entry.id);
  await page.reload({ waitUntil: "load" });
  await ready(page);
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
  await L.sleep(800);
  const how = await page.evaluate((id) => {
    let b = document.querySelector(`[data-mk-review="${id}"]`);
    const listed = !!b;
    // The history's Review button, or one like it (the same delegated handler, core/mock.js reviewPast).
    if (!b) { b = document.createElement("button"); b.type = "button"; b.dataset.mkReview = id; b.hidden = true; document.body.appendChild(b); }
    b.click();
    return listed ? "listed" : "synthesised";
  }, entryId);
  info(`saved paper (${lang}): Review button ${how}`);
  await page.waitForFunction((sel) => { const r = document.getElementById("mkResults"); return r && !r.hidden && document.querySelector(sel); }, { timeout: 20000 }, sel);
  await L.sleep(400);
  await switchBothWays(page, "saved paper", sel, lang, fx);
  await page.evaluate((x) => WORKSPACE.openExam(x), PACK);
}

// 2: the button after a signed-in ?q= question.
async function linkButton(browser, base, lang, id, errors) {
  const page = await openPack(browser, base, lang, id, errors);
  await page.goto(base + id + "/?q=" + LINKS[id], { waitUntil: "load" });
  const ok = await page.waitForFunction(() => { const r = window.RUNNER && RUNNER.state(); return r && r.spec && r.spec.link && document.querySelector("#pfOptions .option"); }, { timeout: 30000 }).then(() => true).catch(() => false);
  if (!ok) { check(false, `2 (${id}, ${lang}): the signed-in ?q= link opens its one-question set`); await page.close(); return; }
  const done = await page.evaluate(() => !document.getElementById("pfNext").hidden);
  if (!done) {
    await page.evaluate(() => document.querySelector("#pfOptions .option").click());
    await page.click("#pfSubmit");
  }
  await page.waitForSelector("#pfNext:not([hidden])", { timeout: 10000 });
  await L.sleep(300);
  const r = await page.evaluate(() => ({ text: document.getElementById("pfNext").textContent, lang: document.documentElement.lang,
    short: (() => { const q = RUNNER.state().questions[0]; const c = PYQ.config(RUNNER.pack()); const e = c.exams.find(x => x.exam === q._pyq.exam); return e ? e.short : ""; })() }));
  if (lang === "mr") check(r.lang === "mr" && !/[A-Za-z]/.test(r.text) && r.text === r.short + " च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →", `2 (${id}, mr): the button is all Marathi ("${r.text}")`, r);
  else check(r.lang === "en" && r.text === "Practise more " + r.short + " past papers →" && !/[ऀ-ॿ]/.test(r.text), `2 (${id}, en): the button is unchanged ("${r.text}")`, r);
  await page.setViewport({ width: 360, height: 740 });
  await L.sleep(300);
  const fit = await page.evaluate(() => { const b = document.getElementById("pfNext").getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, right: Math.round(b.right) }; });
  check(fit.over <= 0 && fit.right <= 360, `2 (${id}, ${lang}): at 360 px the button fits and nothing scrolls sideways`, fit);
  await page.close();
}

async function browserChecks() {
  const fx = pickFixture();
  check(!!fx, "fixture: a practice-servable two-answer PSS item of msse-7", fx);
  if (!fx) return;
  info("fixture " + fx.id + " key " + JSON.stringify(fx.key) + " picked " + JSON.stringify(fx.pick));
  const RS = require("./route-server");
  const pub = RS.build();
  const { server } = await RS.start({ port: PORT, dir: pub });
  const base = "http://127.0.0.1:" + PORT + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    // A browser per language: its own saved papers and language choice.
    const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
    try {
      const page = await openPack(browser, base, lang, PACK, errors);
      await practice(page, lang, fx);
      await paper(page, base, lang, fx);
      await page.close();
      for (const id of ["msse-7", "msse-4"]) await linkButton(browser, base, lang, id, errors);
    } catch (e) { check(false, `${lang}: ran to the end`, e.stack); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  // Round 3 (B1): the whole results screen (title, tables, section headings, review), both ways.
  for (const screen of ["practice results", "paper results", "saved paper"]) for (const [from, to] of [["mr", "en"], ["en", "mr"]]) {
    const a = fresh[screen + "|" + to], b = fresh[screen + "|" + to + "-redrawn"];
    check(!!a && !!b && a === b, `1: ${screen}: the whole screen drawn after ${from} -> ${to} is byte-identical to a fresh ${to} render (times masked)`, a && b ? firstDiff(a, b) : { fresh: !!a, redrawn: !!b });
  }
  check(errors.length === 0, "no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
