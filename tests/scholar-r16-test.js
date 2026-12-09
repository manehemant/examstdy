#!/usr/bin/env node
/*
 * Release 16 (scholar-r16), the r15 round 4 tester's bugs:
 *  1. An old Class 8 two-answer item (mcq-multi whose key and accepted sets are pairs,
 *     core/qtypes.js choosesTwo) behaves as select-two: the count reads "of 2"
 *     (q.selectedOf2), a third pick shows q.selectedOver2, and Submit (practice) waits
 *     for exactly two picks. In the timed paper (core/mock.js) one or three picks aren't
 *     complete, so Save & next moves on without saving them (the item stays "not answered"),
 *     as select-two already did; navigation is never blocked. True multi-select items
 *     (a three-answer key, lettered exams) keep "one or more".
 *  2. The paper's "Not saved yet" line (#mkUnsaved, inside .mk-qarea, which core/i18n.js
 *     skips) is drawn through mk.unsaved in the page language, and again on a language
 *     switch; #mkOptions' "Answer choices" label too.
 *  3. Docs: core/strings.js no longer asks for a proofread of the q.select* keys, and
 *     reports/dev/2026-12-09-scholar-r15.md carries a correction note with the shipped strings.
 *
 * Browser: msse-7, mr and en, at 1366 and 390: practice (msse-*:v1mhmazffk) and
 * PSS Class 8 2022 Paper 2, item 4.
 *
 *   node tests/scholar-r16-test.js         Node, then the browser
 *   node tests/scholar-r16-test.js node    without the browser
 *
 * Port: SCHOLAR_R16_UI_PORT (default 5981).
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const PACK = "msse-7";
const OTHER = { mr: "en", en: "mr" };
const PRACTICE_ID = "v1mhmazffk";   // the tester's practice item (msse-mr:v1mhmazffk)
const UNSAVED = { en: "Not saved yet: use Save & next (or Mark for review & next) to keep this answer.", mr: "उत्तर अजून जतन झाले नाही: ठेवायचे असल्यास “जतन करा व पुढे” (किंवा “खूण करा व पुढे”) दाबा." };
const DIG = (n, l) => (l === "mr" ? "०१२३४५६७८९"[n] : String(n));
const of2 = (n, l) => (l === "mr" ? "निवडलेली उत्तरे: २ पैकी " + DIG(n, l) : n + " of 2 selected");
const over2 = (n, l) => (l === "mr" ? DIG(n, l) + " उत्तरे निवडली: फक्त दोनच निवडा" : n + " selected: select exactly two");
const CHOICES = { en: "Answer choices", mr: "उत्तराचे पर्याय" };
const listen = (s) => new Promise(r => s.close(r));
function dropBuild(pub) {
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
}

// ── Node: files ──
function partFiles() {
  const s = fs.readFileSync(path.join(ROOT, "core", "strings.js"), "utf8");
  const block = s.slice(s.indexOf("// Several-answer items"), s.indexOf('"q.selectAll"'));
  check(block.length > 0 && !/proofread/i.test(block), "3: the comment above the q.select* keys no longer asks for a Marathi proofread", block);
  const r15 = fs.readFileSync(path.join(ROOT, "reports", "dev", "2026-12-09-scholar-r15.md"), "utf8");
  const corr = r15.slice(r15.indexOf("### Correction (added in release 16"));
  check(corr.length > 20 && ["सर्व योग्य उत्तरे निवडा.", "निवडलेली उत्तरे: {n}", "निवडलेली उत्तरे: २ पैकी {n}", "{n} उत्तरे निवडली: फक्त दोनच निवडा"].every(x => corr.includes(x)),
    "3: the r15 dev report has a correction note listing the shipped Marathi strings");
  check(r15.includes("| `q.selectedN` | {n} selected | {n} निवडले |"), "3: the r15 report's round 3 table is kept as written (history not rewritten)");
  const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
  check(v(/core\/qtypes\.js\?v=(\d+)/) >= 15 && v(/core\/strings\.js\?v=(\d+)/) >= 24 && v(/core\/runner\.js\?v=(\d+)/) >= 39 && v(/core\/mock\.js\?v=(\d+)/) >= 24 && v(/script\.js\?v=(\d+)/) >= 50 && sw && Number(sw[1]) >= 154,
    "versions: qtypes v15, strings v24, runner v39, mock v24, script v50, SHELL_VERSION 154 (or later)", sw && sw[1]);
}

// ── Browser helpers (as scholar-r15-test) ──
async function openPack(browser, base, lang, vp, errors) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("r16.langSet")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("r16.langSet", "1"); } } catch (_) {} }, lang);
  await page.goto(base + PACK + "/", { waitUntil: "load" });
  await examHome(page);
  return page;
}
async function examHome(page) {
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="mr"]', { timeout: 3000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="mr"]');
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack && RUNNER.pack() && document.querySelector("[data-pf-auto]") && document.querySelector("[data-mk-open]"), { timeout: 30000 });
  await L.sleep(300);
}
async function switchTo(page, lang) {
  await page.evaluate((l) => {
    const all = [...document.querySelectorAll(`.lang-switch [data-lang-set="${l}"]`)].filter(b => b.getClientRects().length && !b.closest("[inert]"));
    if (all.length) all[0].click(); else I18N.set(l);
  }, lang);
  await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 5000 }, lang).catch(() => {});
  await L.sleep(400);
}

// ── 1. Unit, in the page: which items need exactly two ──
async function units(page, lang) {
  const u = await page.evaluate(() => {
    const opts = ["one", "two", "three", "four"];
    const mk = (exam, extra) => Object.assign({ _bank: "msse-en", qtype: "mcq-multi", options: opts.slice(), correct: [0, 2] }, exam ? { _pyq: { exam, year: 2022, paper: "Paper 2", n: 4 } } : {}, extra || {});
    const items = { two: mk("MSCE PSS Class 8"), twoSets: mk("MSCE PSS Class 8", { acceptSets: [[0, 3]] }), sel2: mk(null, { qtype: "select-two" }),
      three: mk("MSCE PSS Class 8", { correct: [0, 1, 2] }), lettered: mk("Some Other Exam"), ours: mk(null) };
    const out = {};
    for (const [k, q] of Object.entries(items)) {
      const t = QTYPES.get(q.qtype), r = {};
      for (const n of [1, 2, 3]) {
        const st = { picks: [0, 1, 2].slice(0, n) };
        const el = document.createElement("div");
        t.render(el, q);
        r[n] = { sync: t.sync(el, q, st, { answered: false, selected: 0 }), complete: t.complete(st, q), resp: !!t.response(st, null, q), count: el.querySelector(".qt-count").textContent };
      }
      out[k] = r;
    }
    return out;
  });
  const exact = (r) => [1, 2, 3].every(n => r[n].sync === (n === 2) && r[n].complete === (n === 2) && r[n].resp === (n === 2));
  const oneUp = (r) => [1, 2, 3].every(n => r[n].sync && r[n].complete && r[n].resp);
  check(exact(u.two) && exact(u.twoSets) && exact(u.sel2), `1 unit (${lang}): an old Class 8 two-answer item (with or without accepted pairs) and select-two are ready only at exactly two picks`, u);
  check(oneUp(u.three) && oneUp(u.lettered) && oneUp(u.ours), `1 unit (${lang}): a three-answer key, a lettered exam's and our own multi-select items stay ready from one pick`, u);
  check([u.two, u.sel2].every(r => r[1].count === of2(1, lang) && r[2].count === of2(2, lang) && r[3].count === over2(3, lang)),
    `1 unit (${lang}): the two-answer counts read "${of2(1, lang)}", "${of2(2, lang)}", "${over2(3, lang)}"`, { two: u.two, sel2: u.sel2 });
  check(u.three[3].count === (lang === "mr" ? "निवडलेली उत्तरे: ३" : "3 selected"), `1 unit (${lang}): a true multi-select count is unchanged ("${u.three[3].count}")`, u.three);
}

// ── 1. Practice: the tester's item ──
async function practice(page, lang, vp) {
  const tag = `(${lang}, ${vp.width})`;
  const item = await page.evaluate(async (want) => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
    const all = await C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)));
    const q = all.find(q => String(q._id).endsWith(":" + want));
    return q ? { id: q._id, qtype: q.qtype, key: q.correct, n: q.options.length, inPractice: PYQ.inPractice(p, q) } : null;
  }, PRACTICE_ID);
  check(!!item && item.qtype === "mcq-multi" && Array.isArray(item.key) && item.key.length === 2, `1 practice ${tag}: the item ${PRACTICE_ID} is an old Class 8 two-answer item`, item);
  if (!item) return;
  await page.evaluate((id) => RUNNER.start({ ids: [id] }), item.id);
  await page.waitForFunction(() => { const r = RUNNER.state(); return r && r.questions && r.questions.length === 1 && document.querySelector("#pfOptions .option"); }, { timeout: 20000 });
  await L.sleep(300);
  const third = [0, 1, 2, 3].find(i => !item.key.includes(i));
  const click = (i) => page.evaluate((i) => document.querySelector(`#pfOptions .option[data-idx="${i}"]`).click(), i);
  const read = () => page.evaluate(() => ({ count: document.querySelector("#pfOptions .qt-count").textContent, submit: document.getElementById("pfSubmit").disabled, picked: document.querySelectorAll("#pfOptions .option.selected").length }));
  await click(item.key[0]);
  const a = await read();
  check(a.count === of2(1, lang) && a.submit && a.picked === 1, `1 practice ${tag}: one pick reads "${of2(1, lang)}" and Check answer stays disabled`, a);
  await click(item.key[1]);
  const b = await read();
  check(b.count === of2(2, lang) && !b.submit, `1 practice ${tag}: two picks read "${of2(2, lang)}" and Check answer is enabled`, b);
  await click(third);
  const c = await read();
  check(c.count === over2(3, lang) && c.submit && c.picked === 3, `1 practice ${tag}: a third pick reads "${over2(3, lang)}" and Check answer is disabled again`, c);
  if (vp.width <= 600) { const o = await L.overflowReport(page); check(o.scrollWidth <= o.vw, `1 practice ${tag}: nothing scrolls sideways with three picks and the warning`, { sw: o.scrollWidth, vw: o.vw }); }
  // Enter with three picks submits nothing.
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await L.sleep(200);
  const notYet = await page.evaluate(() => !RUNNER.state().states[0].answer);
  check(notYet, `1 practice ${tag}: Check answer with three picks records nothing`, notYet);
  await click(third);
  const d = await read();
  check(d.count === of2(2, lang) && !d.submit, `1 practice ${tag}: un-picking the third returns to "${of2(2, lang)}", enabled`, d);
  await page.evaluate(() => document.getElementById("pfSubmit").click());
  await page.waitForSelector("#pfFeedback:not([hidden])", { timeout: 10000 });
  const ok = await page.evaluate(() => { const a = RUNNER.state().states[0].answer; return a && a.isCorrect; });
  check(ok === true, `1 practice ${tag}: the key pair is marked right`, ok);
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

// ── 1 and 2. PSS Class 8 2022 Paper 2, item 4 ──
async function paper(page, lang, vp) {
  const tag = `(${lang}, ${vp.width})`;
  const key = await page.evaluate(() => {
    const s = PYQ.sittings(RUNNER.pack()).find(s => s.exam === "MSCE PSS Class 8" && s.year === 2022 && /Paper 2/.test(s.paper));
    return s ? s.key : null;
  });
  check(!!key, `paper ${tag}: msse-7 lists PSS Class 8 2022 Paper 2`, key);
  if (!key) return;
  await page.evaluate((k) => { const b = document.querySelector(`[data-pyq-start="${k}"]`); if (b) b.click(); else PYQ.startPaper(k); }, key);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  await L.sleep(300);
  // 2: a single-answer item's choices are labelled in the page language.
  const lab0 = await page.evaluate(() => ({ qtype: MOCK.state().questions[MOCK.state().live.cur].qtype || "mcq-single", aria: document.getElementById("mkOptions").getAttribute("aria-label") }));
  check(lab0.aria === CHOICES[lang] || (lab0.qtype === "mcq-multi"), `2 paper ${tag}: #mkOptions' label is "${CHOICES[lang]}" on a single-answer item`, lab0);
  const at = 3;
  const qt = await page.evaluate((i) => { const q = MOCK.state().questions[i]; return q ? { qtype: q.qtype, key: q.correct } : null; }, at);
  check(!!qt && qt.qtype === "mcq-multi" && Array.isArray(qt.key) && qt.key.length === 2, `paper ${tag}: item 4 is a two-answer item`, qt);
  if (!qt || qt.qtype !== "mcq-multi") return;
  const go = (i) => page.evaluate((i) => { const b = document.createElement("button"); b.dataset.mkQ = String(i); document.getElementById("mkTest").appendChild(b); b.click(); b.remove(); }, i)
    .then(() => page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, i)).then(() => L.sleep(200));
  const click = (i) => page.evaluate((i) => document.querySelector(`#mkOptions .option[data-idx="${i}"]`).click(), i);
  const read = () => page.evaluate((at) => {
    const un = document.getElementById("mkUnsaved"), pal = document.querySelector(`.mk-pal[data-mk-q="${at}"]`);
    return { count: (document.querySelector("#mkOptions .qt-count") || {}).textContent, ins: (document.querySelector("#mkOptions .qt-instruction") || {}).textContent,
      unsaved: un.hidden ? null : un.textContent, ans: MOCK.state().live.ans[at] == null ? null : MOCK.state().live.ans[at], picked: document.querySelectorAll("#mkOptions .option.selected").length,
      pal: pal ? pal.className : null, aria: document.getElementById("mkOptions").getAttribute("aria-label") };
  }, at);
  const third = [0, 1, 2, 3].find(i => !qt.key.includes(i));
  await go(at);
  // One pick, then Save & next: not saved, moved on, item 4 "not answered".
  await click(qt.key[0]);
  const a = await read();
  check(a.count === of2(1, lang) && a.unsaved === null, `1 paper ${tag}: one pick reads "${of2(1, lang)}", no "not saved" line (an incomplete answer)`, a);
  await page.click("#mkSaveNext");
  await L.sleep(250);
  const a2 = await page.evaluate(() => MOCK.state().live.cur);
  await go(at);
  const a3 = await read();
  check(a2 === at + 1 && a3.ans === null && /mk-not-answered/.test(a3.pal || ""), `1 paper ${tag}: Save & next with one pick moves on and leaves item 4 unsaved ("not answered"), as select-two`, { cur: a2, after: a3 });
  // Three picks: the warning, and Save & next doesn't save them.
  for (const i of [qt.key[0], qt.key[1], third]) await click(i);
  const b = await read();
  check(b.count === over2(3, lang) && b.unsaved === null && b.picked === 3, `1 paper ${tag}: three picks read "${over2(3, lang)}"`, b);
  if (vp.width <= 600) { const o = await L.overflowReport(page); check(o.scrollWidth <= o.vw, `1 paper ${tag}: nothing scrolls sideways with three picks`, { sw: o.scrollWidth, vw: o.vw }); }
  await page.click("#mkSaveNext");
  await L.sleep(250);
  await go(at);
  const b2 = await read();
  check(b2.ans === null, `1 paper ${tag}: Save & next with three picks doesn't save them`, b2);
  // Two picks: "Not saved yet" in the page language, and again after a switch (picks kept).
  for (const i of qt.key) await click(i);
  const c = await read();
  check(c.count === of2(2, lang) && c.unsaved === UNSAVED[lang], `2 paper ${tag}: two picks show the "not saved" line in ${lang}: "${c.unsaved}"`, c);
  check(c.aria === (lang === "mr" ? "उत्तराचे पर्याय: दोन उत्तरे निवडा" : "Answer choices: select two"), `2 paper ${tag}: #mkOptions' label is in ${lang}`, c.aria);
  const o = OTHER[lang];
  await switchTo(page, o);
  const d = await read();
  check(d.unsaved === UNSAVED[o] && d.count === of2(2, o) && d.picked === 2 && d.ins === (o === "mr" ? "दोन उत्तरे निवडा." : "Select two answers."),
    `2 paper ${tag}: after ${lang} -> ${o} the "not saved" line, instruction and count follow, and both picks stay`, d);
  await switchTo(page, lang);
  const e = await read();
  check(e.unsaved === UNSAVED[lang] && e.picked === 2, `2 paper ${tag}: and back to ${lang}`, e);
  await page.click("#mkSaveNext");
  await L.sleep(250);
  await go(at);
  const f = await read();
  check(JSON.stringify(f.ans) === JSON.stringify(qt.key.slice().sort()) && f.unsaved === null && /mk-answered/.test(f.pal || ""), `1 paper ${tag}: Save & next with exactly two saves the pair`, f);
  // Submit the paper (leaves no live mock behind for the next page).
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 20000 });
  const right = await page.evaluate((at) => { const li = document.querySelector(`#mkReview [data-mk-item="${at}"]`); return li ? li.className : null; }, at);
  info(`paper ${tag}: item 4 review row: ${right}`);
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

async function browserChecks() {
  const port = Number(process.env.SCHOLAR_R16_UI_PORT || 5981);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 900 } });
    try {
      for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
        const page = await openPack(browser, base, lang, vp, errors);
        if (vp.width > 600) await units(page, lang);
        await practice(page, lang, vp);
        await paper(page, lang, vp);
        await page.close();
      }
    } catch (e) { check(false, `browser (${lang}): ran to the end`, e.stack); } finally { await browser.close(); }
  }
  await listen(server);
  dropBuild(pub);
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  partFiles();
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
