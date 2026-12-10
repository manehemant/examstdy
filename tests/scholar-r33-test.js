#!/usr/bin/env node
/*
 * Release 33 (scholar-r33):
 *   1. A full past paper shows each question's printed number (provenance.pyq, q._pyq.n) in the
 *      header, the palette and the review, not its place (r32 tester note 1: the English-medium
 *      2026 PSS Class 8 Paper 2 has no printed Q12, so from Q12 on the places ran one behind, and
 *      printed Q71 showed as "70" while its stem says "Question No. 67 to 71"). "of" is the printed
 *      paper's count. A paper with no gap (the Marathi-medium one, 75 of 75) reads as before.
 *   2. Marathi mk.rule.end says "उत्तरपत्रिका" (r31 proofread advisory).
 *   3. Marathi for a mini mock's count: "Mini mock: {n} questions" (with and without the start
 *      screen's full stop) and the history's "Mini · {n} questions".
 *   4. On phones a figure's enlarge button taking focus scrolls clear of the paper's sticky bar.
 *
 * Node: the strings, core/mock.js still writes those English texts, printedNums is used for the
 * header, palette and review, the CSS rule, the versions.
 * Browser (real Chrome, a Render-like build, signed in with the mock backend, msse-7):
 *   - English medium, 360x740: the 2026 PSS P2 paper (74 questions, no Q12): palette numbers and
 *     names, the header on printed Q11, Q13 and Q71 (whose stem names Q67 to 71), the enlarge
 *     button focused under the bar ends up below it; then time-up and the review's numbers;
 *   - Marathi medium, 390x844, page in Marathi: the same paper (75, no gap): numbers are places,
 *     the header "प्रश्न ७१ / ७५", the review 1-75; the new Marathi strings through I18N.translate.
 *
 *   node tests/scholar-r33-test.js         Node, then the browser
 *   node tests/scholar-r33-test.js node    without the browser
 *
 * Port: SCHOLAR_R33_PORT (default 5983).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const PACK = "msse-7";
const RULE_END_MR = "वेळ संपल्यावर जतन केलेल्या उत्तरांसह उत्तरपत्रिका जमा होते. त्याआधी जमा करायची असल्यास:";
const MINI = {
  "mk.miniCount": { en: "Mini mock: {n} questions", mr: "छोटी सराव परीक्षा: {n} प्रश्न" },
  "mk.miniCountLead": { en: "Mini mock: {n} questions.", mr: "छोटी सराव परीक्षा: {n} प्रश्न." },
  "mk.miniTag": { en: "Mini · {n} questions", mr: "छोटी सराव परीक्षा · {n} प्रश्न" },
};
const ascii = (s) => String(s).replace(/[०-९]/g, d => String("०१२३४५६७८९".indexOf(d)));

// ── Node ──
function nodeChecks() {
  const S = (require(path.join(ROOT, "core", "strings.js")), globalThis.I18N_STRINGS);
  const re = S["mk.rule.end"];
  check(re && re.mr === RULE_END_MR && re.en === "When time runs out, the paper is submitted with your saved answers. You can submit earlier with",
    "strings: mk.rule.end's Marathi says उत्तरपत्रिका, word for word as the proofread asked; English unchanged", re);
  for (const [k, v] of Object.entries(MINI)) {
    const e = S[k];
    check(e && e.en === v.en && e.mr === v.mr && e.dom !== false, `strings: ${k} is "${v.en}" / "${v.mr}" (matched on the page)`, e);
  }
  const mk = read("core/mock.js");
  check(mk.includes('$("mkMiniTag").textContent = "Mini mock: " + questions.length + " questions";') && mk.includes('bits.push("Mini mock: " + e.n + " questions");') &&
    mk.includes("<b>Mini mock: ${pl.n} questions.</b>") && mk.includes('<span class="mk-tag">Mini · ${e.n} questions</span>'),
    "core/mock.js still writes the English those entries match (paper tag, results meta part, start screen lead, history tag)");
  check(/function printedNums\(isPyq, qs\) \{\s*if \(!isPyq \|\| !qs\.length \|\| !qs\.every\(q => q && q\._pyq && Number\.isInteger\(q\._pyq\.n\) && q\._pyq\.n > 0\)\) return null;\s*const nums = qs\.map\(q => q\._pyq\.n\);\s*return new Set\(nums\)\.size === nums\.length \? nums : null;/.test(mk),
    "printedNums: a past paper's printed numbers when every question has one and none repeats, else null (by place)");
  check(mk.includes('const nums = printedNums(!!paper.pyq, questions);') && mk.includes("nums, of: nums ? Math.max(Number(paper.pyq.count) || 0, ...nums) : questions.length };") &&
    mk.includes('$("mkQNum").textContent = "Question " + numAt(i) + " of " + run.of;') && mk.includes('aria-label="Question ${numAt(i)}, ') && mk.includes('">${numAt(i)}</button></li>`;'),
    "the paper's header, palette buttons and their names use the printed number; \"of\" is the printed count");
  check(mk.includes("const nums = printedNums(!!e.pyq, qs.filter(Boolean)) ? qs.map(q => (q ? q._pyq.n : \"–\")) : null;") &&
    mk.includes("reviewItem(p, byId.get(it[0]), it, i, paper.sections[si], nums ? nums[i] : i + 1)") && (mk.match(/<span class="pf-review-num">\$\{esc\(num\)\}<\/span>/g) || []).length === 2,
    "the review numbers its items as the palette did (a question gone from the bank: a dash)");
  const css = read("styles.css");
  check(/\.mk-test \.qt-fig-zoom \{ scroll-margin-top: 14rem; \}\s*@media \(min-width: 1024px\) \{ \.mk-test \.qt-fig-zoom \{ scroll-margin-top: 5\.5rem; \} \}/.test(css),
    "styles: in the paper, a focused enlarge button keeps 14rem clear of the top (5.5rem from 1024 px)");
  const idx = read("index.html");
  const v = (re2) => Number((re2.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(v(/core\/strings\.js\?v=(\d+)/) >= 38 && v(/core\/mock\.js\?v=(\d+)/) >= 30 && v(/styles\.css\?v=(\d+)/) >= 89 && Number(sw && sw[1]) >= 176,
    "r33 versions: strings v38, mock v30, styles v89, SHELL_VERSION 176 (or later)", sw && sw[1]);
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::|ERR_/;
async function openPaper(browser, base, errors, lang, size) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const tag = `${lang} ${size.width}`;
  page.on("pageerror", e => errors.push(tag + ": " + e.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
  page.on("dialog", d => d.accept().catch(() => {}));
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { localStorage.setItem("examstdy.lang", lg); } catch (_) {}
  }, lang);
  await page.setBypassServiceWorker(true);
  await page.setViewport(size);
  await page.goto(base + PACK + "/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => window.STORAGE_KEYS, { timeout: 30000 });
  await page.evaluate((p, m) => STORAGE_KEYS.writeVariant(localStorage, p, m), PACK, lang);
  await page.reload({ waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && window.PYQ && window.MOCK && document.querySelector("[data-pyq-start]"), { timeout: 30000 });
  const key = await page.evaluate(() => { const s = PYQ.sittings(RUNNER.pack()).find(x => x.exam === "MSCE PSS Class 8" && x.year === 2026 && x.paper === "Paper 2"); return s ? s.key : null; });
  check(!!key, `${tag}: the 2026 PSS Class 8 Paper 2 sitting is listed`, key);
  if (!key) return { ctx, page: null };
  await page.click(`[data-pyq-start="${key}"]`);
  await page.waitForFunction(() => { const t = document.getElementById("mkTest"); return t && !t.hidden && MOCK.state(); }, { timeout: 30000 });
  return { ctx, page };
}
// Opens the paper's question at index i (its section tab, then its palette button).
async function goTo(page, i) {
  await page.evaluate((j) => { const s = document.querySelector(`[data-mk-sec="${MOCK.state().live.sec[j]}"]`); if (s && !s.disabled) s.click(); }, i);
  await L.sleep(150);
  await page.evaluate((j) => { const b = document.querySelector(`#mkPalette [data-mk-q="${j}"]`); if (b) b.click(); }, i);
  return page.waitForFunction((j) => MOCK.state().live.cur === j, { timeout: 8000 }, i).then(() => true).catch(() => false);
}
const shown = (page) => page.evaluate(() => {
  const r = MOCK.state(), cur = r.live.cur, btn = document.querySelector(`#mkPalette [data-mk-q="${cur}"]`);
  return { cur, head: document.getElementById("mkQNum").textContent, pal: btn ? btn.textContent : null, name: btn ? btn.getAttribute("aria-label") : null,
    text: (document.getElementById("mkQArea") || document.body).textContent.replace(/\s+/g, " ") };
});
// Every palette button of every section: [index, shown text, name].
async function palette(page) {
  const out = [];
  const secs = await page.evaluate(() => [...new Set(MOCK.state().live.sec)]);
  for (const si of secs) {
    await page.evaluate((s) => { const b = document.querySelector(`[data-mk-sec="${s}"]`); if (b && !b.disabled) b.click(); }, si);
    await L.sleep(150);
    out.push(...await page.evaluate(() => [...document.querySelectorAll("#mkPalette [data-mk-q]")].map(b => [Number(b.dataset.mkQ), b.textContent, b.getAttribute("aria-label")])));
  }
  return out;
}
async function timeUp(page) {
  await page.evaluate(() => { MOCK.state().live.endsAt = Date.now() - 1; });
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 15000 });
  await L.sleep(300);
  return page.evaluate(() => [...document.querySelectorAll(".mk-review-list .pf-review-item")].map(li => [Number(li.dataset.mkItem), li.querySelector(".pf-review-num").textContent]));
}

async function english(browser, base, errors) {
  const tag = "en 360 (English medium, no printed Q12)";
  const { ctx, page } = await openPaper(browser, base, errors, "en", { width: 360, height: 740 });
  try {
    if (!page) return;
    const st = await page.evaluate(() => { const r = MOCK.state(); return { n: r.questions.length, nums: r.questions.map(q => q._pyq && q._pyq.n), count: r.paper.pyq.count, of: r.of }; });
    check(st.n === 74 && !st.nums.includes(12) && st.nums.includes(11) && st.nums.includes(13) && st.nums.includes(75), `${tag}: 74 questions, printed Q12 not among them`, { n: st.n, count: st.count });
    check(st.of === 75 && st.count === 75, `${tag}: "of" is the printed paper's 75`, { of: st.of, count: st.count });
    const pal = await palette(page);
    const badPal = pal.filter(([i, t, name]) => t !== String(st.nums[i]) || !name.startsWith(`Question ${st.nums[i]}, `));
    check(pal.length === 74 && badPal.length === 0 && !pal.some(([, t]) => t === "12"), `${tag}: all 74 palette buttons show and are named by the printed number (no 12)`, badPal.slice(0, 5));
    for (const n of [11, 13, 71]) {
      const i = st.nums.indexOf(n);
      const ok = await goTo(page, i);
      const s = await shown(page);
      check(ok && s.head === `Question ${n} of 75` && s.pal === String(n) && s.name.startsWith(`Question ${n}, `) && s.name.endsWith(", on screen"),
        `${tag}: printed Q${n} (place ${i + 1}) reads "Question ${n} of 75", its palette button "${n}"`, { ok, head: s.head, pal: s.pal, name: s.name });
      if (n === 71) check(/67\D{1,6}71/.test(s.text), `${tag}: printed Q71's stem names "Question No. 67 to 71", now matching the number shown`, s.text.slice(0, 200));
    }
    // r28 tester info: the enlarge button focused while under the sticky bar scrolls clear of it.
    const figAt = await page.evaluate(() => MOCK.state().questions.findIndex(q => q.fig && q.fig.kind === "img"));
    check(figAt >= 0, `${tag}: the paper has an image figure (place ${figAt + 1})`);
    if (figAt >= 0 && await goTo(page, figAt)) {
      await page.waitForSelector("#mkQArea .qt-fig-zoom", { timeout: 8000 }).catch(() => {});
      await L.sleep(300);
      // off: the rule switched off for this one measurement (the control: the button stays covered).
      const focusUnderBar = (off) => page.evaluate(async (off) => {
        const btn = document.querySelector("#mkQArea .qt-fig-zoom"), bar = document.querySelector(".mk-bar");
        if (!btn || !bar) return null;
        btn.style.scrollMarginTop = off ? "0px" : "";
        const barH = bar.getBoundingClientRect().height;
        // Put the button 20 px under the bar's bottom edge from the top, i.e. covered by the bar.
        const y0 = scrollY + btn.getBoundingClientRect().top - (barH - 30);
        window.scrollTo({ top: Math.max(0, y0), behavior: "instant" });
        await new Promise(r => setTimeout(r, 100));
        const before = { top: btn.getBoundingClientRect().top, barBottom: bar.getBoundingClientRect().bottom };
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        btn.focus();
        await new Promise(r => setTimeout(r, 300));
        const b = btn.getBoundingClientRect(), bb = bar.getBoundingClientRect();
        const out = { barH: Math.round(barH), before, after: { top: Math.round(b.top), bottom: Math.round(b.bottom), barBottom: Math.round(bb.bottom), h: innerHeight }, focused: document.activeElement === btn, sm: parseFloat(getComputedStyle(btn).scrollMarginTop), rem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
        btn.style.scrollMarginTop = "";
        btn.blur();
        return out;
      }, off);
      const c = await focusUnderBar(true);
      check(!!c && c.before.top < c.before.barBottom && c.after.top < c.after.barBottom,
        `${tag}: control, the margin switched off: the focused button stays under the ${c && c.barH} px bar (top ${c && c.after.top}), as the r28 tester saw`, c);
      const f = await focusUnderBar(false);
      check(!!f && f.before.top < f.before.barBottom, `${tag}: setup: the enlarge button is under the sticky bar (${f && f.barH} px tall)`, f);
      check(!!f && f.focused && f.after.top >= f.after.barBottom && f.after.bottom <= f.after.h && f.sm === 14 * f.rem && f.sm >= f.barH,
        `${tag}: once it takes focus it is below the bar and on screen (button top ${f && f.after.top}, bar bottom ${f && f.after.barBottom})`, f);
    }
    const rev = await timeUp(page);
    const badRev = rev.filter(([i, t]) => t !== String(st.nums[i]));
    check(rev.length === 74 && badRev.length === 0 && rev.some(([, t]) => t === "71") && !rev.some(([, t]) => t === "12"),
      `${tag}: the review numbers the 74 items by printed number (71 is there, 12 isn't)`, badRev.slice(0, 5));
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

async function marathi(browser, base, errors) {
  const tag = "mr 390 (Marathi medium, no gap)";
  const { ctx, page } = await openPaper(browser, base, errors, "mr", { width: 390, height: 844 });
  try {
    if (!page) return;
    const st = await page.evaluate(() => { const r = MOCK.state(); return { n: r.questions.length, nums: r.questions.map(q => q._pyq && q._pyq.n), of: r.of }; });
    check(st.n === 75 && st.of === 75 && st.nums.every((n, i) => n === i + 1), `${tag}: 75 questions, printed numbers 1-75 in place order, so nothing changes`, { n: st.n, of: st.of });
    const pal = await palette(page);
    const badPal = pal.filter(([i, t]) => ascii(t) !== String(i + 1));
    check(pal.length === 75 && badPal.length === 0, `${tag}: the palette shows 1-75 (Devanagari digits)`, badPal.slice(0, 5));
    const ok = await goTo(page, 70);
    const s = await shown(page);
    check(ok && s.head === "प्रश्न ७१ / ७५", `${tag}: place 71 reads "प्रश्न ७१ / ७५"`, s.head);
    // The Marathi bar (longer title) at 360 still fits inside the enlarge button's 14rem margin.
    await page.setViewport({ width: 360, height: 740 });
    await L.sleep(300);
    const bar = await page.evaluate(() => ({ h: Math.round(document.querySelector(".mk-bar").getBoundingClientRect().height), rem: parseFloat(getComputedStyle(document.documentElement).fontSize) }));
    check(bar.h <= 14 * bar.rem, `${tag}: at 360 the Marathi paper's sticky bar (${bar.h} px) is within the enlarge button's 14rem (${14 * bar.rem} px) margin`, bar);
    // The new and changed Marathi strings, as the page translates them.
    const tr = await page.evaluate(() => ({
      end: I18N.translate("When time runs out, the paper is submitted with your saved answers. You can submit earlier with"),
      count: I18N.translate("Mini mock: 12 questions"), lead: I18N.translate("Mini mock: 12 questions."), tag: I18N.translate("Mini · 12 questions"),
      meta: I18N.translate("10 Dec 2026 · Mini mock: 12 questions · Submitted automatically when time ran out"),
    }));
    check(tr.end === RULE_END_MR, `${tag}: the paper's rule reads "${RULE_END_MR}"`, tr.end);
    check(tr.count === "छोटी सराव परीक्षा: १२ प्रश्न" && tr.lead === "छोटी सराव परीक्षा: १२ प्रश्न." && tr.tag === "छोटी सराव परीक्षा · १२ प्रश्न",
      `${tag}: a mini mock's count in Marathi: tag, start screen lead, history tag`, tr);
    check(typeof tr.meta === "string" && tr.meta.includes(" · छोटी सराव परीक्षा: १२ प्रश्न · वेळ संपल्यावर उत्तरपत्रिका आपोआप जमा झाली"),
      `${tag}: the results' meta line has the mini mock part in Marathi`, tr.meta);
    const rev = await timeUp(page);
    const badRev = rev.filter(([i, t]) => ascii(t) !== String(i + 1));
    check(rev.length === 75 && badRev.length === 0, `${tag}: the review numbers 1-75`, badRev.slice(0, 5));
  } catch (e) { check(false, `${tag}: ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await ctx.close(); }
}

(async () => {
  nodeChecks();
  if (process.argv[2] === "node") process.exit(L.summary() ? 1 : 0);
  const RS = require("./route-server");
  const port = Number(process.env.SCHOLAR_R33_PORT || 5983);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  const { browser } = await L.launch({ exam: null, autologin: false });
  try {
    await english(browser, base, errors);
    await marathi(browser, base, errors);
  } finally { await browser.close(); }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
