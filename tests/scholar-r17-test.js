#!/usr/bin/env node
/*
 * Release 17 (scholar-r17), the r16 tester's lows:
 *  1. A timed paper keeps a saved two-answer pair while the screen shows one or three picks
 *     (only a complete pair is saved, r16). That is now said under the choices (#mkUnsaved,
 *     data-kind "kept", q.keptPair: "Your saved answer (1 and 3) is kept until you pick two…",
 *     option numbers ASCII in Marathi too), in the page language and again on a switch; Clear
 *     response drops the pair, and also clears one or three picks when nothing is saved.
 *     The scoring rule is unchanged: Save & next with one pick keeps the saved pair.
 *  2. The submit dialog says "…are counted as answers." (mk.submitNote; Marathi "मोजली जातात").
 *  3. Phones: the count / "select exactly two" line sits between the instruction and the
 *     choices (styles.css order), so it is seen while picking; on desktop it stays below.
 *
 * Round 2 (the ad campaign's landing):
 *  4. /msse-4/?q=pr66sh6nad (April 2026 Class 4 Paper 1 Q31, Marathi medium, campaign v2's
 *     reserve ad) opens that question first. It is in landing.linkOnly (landingFrom.linkOnly,
 *     tools/landing-five.js), which core/pyq.js linkable honours, never in the five or the
 *     spares: the default landing is unchanged (Q27 first, the same five).
 *  5. The ?q= pill says "The question from the ad" / "जाहिरातीतला प्रश्न" only for a paid ad's
 *     utm_medium (paid, paid_social); organic or no utm_medium reads "The question from the
 *     link" / "लिंकमधला प्रश्न" (lp.fromLink), also after a language switch.
 *
 * Browser: msse-7, mr and en, at 1366 and 390: practice (msse-*:v1mhmazffk) and
 * PSS Class 8 2022 Paper 2, item 4. msse-4's landing, mr and en, at 1366 and 390 (signed out).
 *
 *   node tests/scholar-r17-test.js           Node, then the browser
 *   node tests/scholar-r17-test.js node      without the browser
 *   node tests/scholar-r17-test.js landing   Node, then only the landing's browser checks
 *
 * Port: SCHOLAR_R17_UI_PORT (default 5982).
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const PACK = "msse-7";
const OTHER = { mr: "en", en: "mr" };
const PRACTICE_ID = "v1mhmazffk";
const KEPT = {
  en: (a, b) => `Your saved answer (${a} and ${b}) is kept until you pick two. To remove it, use Clear response.`,
  mr: (a, b) => `तुमचे जतन केलेले उत्तर (${a} आणि ${b}) तुम्ही दोन उत्तरे निवडेपर्यंत तसेच राहील. ते काढायचे असल्यास “उत्तर पुसा” दाबा.`,
};
const NOTE = {
  en: "Answered questions marked for review are counted as answers. After you submit, you can't change anything.",
  mr: "खूण केलेल्या सोडवलेल्या प्रश्नांची उत्तरे मोजली जातात. जमा केल्यानंतर काहीही बदलता येत नाही.",
};
// Round 2: the landing.
const AD_Q = "pr66sh6nad", SHOWCASE_Q = "7f0q5zl0je";
// msse-4's five before round 2, as the combined release has it: msse-fix-old5-2026 moved adp79gp1vv to
// spare 1 (content review 2026-12-09) and landing-five.js filled the five with a086zmmszv; r17 moves neither.
const FIVE4 = ["7f0q5zl0je", "jqf27tslxs", "k9nmw8a8se", "0cam59uov6", "a086zmmszv"];
const PILL = { ad: { en: "The question from the ad", mr: "जाहिरातीतला प्रश्न" }, link: { en: "The question from the link", mr: "लिंकमधला प्रश्न" } };
const DIG = (n, l) => (l === "mr" ? "०१२३४५६७८९"[n] : String(n));
const of2 = (n, l) => (l === "mr" ? "निवडलेली उत्तरे: २ पैकी " + DIG(n, l) : n + " of 2 selected");
const listen = (s) => new Promise(r => s.close(r));
function dropBuild(pub) {
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
}

// ── Node: files ──
function partFiles() {
  global.self = global;
  require(path.join(ROOT, "core", "strings.js"));
  const S = global.I18N_STRINGS;
  const k = S["q.keptPair"];
  check(!!k && k.en === "Your saved answer ({list}) is kept until you pick two. To remove it, use Clear response." &&k.dom === false && /\{list\}/.test(k.mr) && /“उत्तर पुसा”/.test(k.mr),
    "1: q.keptPair has English and Marathi with {list}, code only (dom: false), and names “उत्तर पुसा” (mk.clear)", k);
  check(S["mk.clear"] && S["mk.clear"].mr === "उत्तर पुसा" && S["mk.clear"].en === "Clear response", "1: the line's button names match mk.clear in both languages", S["mk.clear"]);
  check(S["mk.submitNote"].en === NOTE.en && S["mk.submitNote"].mr === NOTE.mr, "2: mk.submitNote reads \"…are counted as answers.\" (Marathi unchanged: मोजली जातात)", S["mk.submitNote"]);
  const mock = fs.readFileSync(path.join(ROOT, "core", "mock.js"), "utf8");
  check(mock.includes("are counted as answers.") && !mock.includes("are marked as answers."), "2: core/mock.js writes the new English (it is what core/i18n.js matches for Marathi)");
  const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
  check(/@media \(max-width: 767px\) \{\s*\.options > \.qt-instruction \{ order: -2; \}\s*\.options > \.qt-count \{ order: -1;/.test(css), "3: styles.css moves the count above the choices on phones");
  const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
  check(v(/core\/qtypes\.js\?v=(\d+)/) >= 16 && v(/core\/strings\.js\?v=(\d+)/) >= 25 && v(/core\/mock\.js\?v=(\d+)/) >= 25 && v(/styles\.css\?v=(\d+)/) >= 83 && sw && Number(sw[1]) >= 155,
    "versions: qtypes v16, strings v25, mock v25, styles v83, SHELL_VERSION 155 (or later)", sw && sw[1]);
}

// ── Node: round 2 files ──
function partLanding() {
  const S = global.I18N_STRINGS;
  check(S["lp.fromLink"] && S["lp.fromLink"].en === PILL.link.en && S["lp.fromLink"].mr === PILL.link.mr, "5: lp.fromLink in English and Marathi", S["lp.fromLink"]);
  check(S["lp.fromAd"] && S["lp.fromAd"].en === PILL.ad.en && S["lp.fromAd"].mr === PILL.ad.mr, "5: lp.fromAd unchanged", S["lp.fromAd"]);
  const LP = require(path.join(ROOT, "core", "landing.js"));
  const pv = (s) => LP.paidVisit(s);
  const paid = ["?utm_source=facebook&utm_medium=paid_social&utm_campaign=scholarship-v2", "?q=x&utm_medium=paid", "?utm_medium=PAID_SOCIAL"].map(pv);
  const not = ["?utm_source=facebook&utm_medium=organic&utm_campaign=bio", "?q=pr66sh6nad", "", "?utm_medium=", "?utm_medium=paid_socialx", "?utm_source=paid_social"].map(pv);
  check(paid.every(Boolean) && !not.some(Boolean), "5: paidVisit: paid_social (campaign v2 ads.json) and paid (the starter ads) are ad visits; organic, none, empty or other values are not", { paid, not });
  // The campaign's own UTM, when its folder is in this tree (it lives on the campaign branch).
  const ads = path.join(ROOT, "marketing", "examstdy", "campaign-v2", "ads", "ads.json");
  if (fs.existsSync(ads)) {
    const m = JSON.parse(fs.readFileSync(ads, "utf8")).utm.medium;
    check(pv("?utm_medium=" + m), `5: campaign v2's utm.medium (${m}) reads as an ad visit`);
  } else info("5: campaign-v2/ads/ads.json not in this tree; its utm.medium is paid_social (checked above)");
  const src = fs.readFileSync(path.join(ROOT, "core", "landing.js"), "utf8");
  const at = src.indexOf("function paidVisit"), body = src.slice(at, src.indexOf("\n  }\n", at));
  check(at > 0 && /location\.search/.test(body) && !/localStorage|sessionStorage|TRACK|fetch|sendBeacon|cookie/.test(body), "5: paidVisit only reads the address (nothing stored or sent)", body);

  const p4 = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "msse-4", "pack.json"), "utf8"));
  const short = (id) => String(id).slice(String(id).indexOf(":") + 1);
  const Lb = p4.landing || {};
  check(JSON.stringify((Lb.five || []).map(short)) === JSON.stringify(FIVE4), "4: msse-4's five unchanged (Q27 first)", Lb.five);
  check(JSON.stringify(Lb.linkOnly || []) === JSON.stringify(["msse-math:" + AD_Q]) && !(Lb.spare || []).map(short).includes(AD_Q) && !(Lb.five || []).map(short).includes(AD_Q),
    "4: pr66sh6nad is in landing.linkOnly only (not the five or the spares)", { linkOnly: Lb.linkOnly, spare: Lb.spare });
  check((p4.landingFrom.linkOnly || []).includes("msse-math:" + AD_Q), "4: landingFrom.linkOnly names it (tools/landing-five.js writes landing.linkOnly from it)");
  const LF = require(path.join(ROOT, "tools", "landing-five.js"));
  const items = LF.readItems(ROOT, ["msse-math"]);
  const it = items.find(x => x.id === "msse-math:" + AD_Q);
  check(!!it && it.provenance.pyq.shift === "marathi-medium" && it.provenance.pyq.question_number === 31 && it.provenance.pyq.year === 2026 && it.review.status === "approved",
    "4: the item is April 2026 Paper 1 Q31, Marathi medium, approved", it && it.provenance.pyq);
  const again = LF.landingFor(p4, items);
  check(again && JSON.stringify(again.five) === JSON.stringify(Lb.five) && JSON.stringify(again.spare) === JSON.stringify(Lb.spare) && JSON.stringify(again.linkOnly) === JSON.stringify(Lb.linkOnly),
    "4: pack.json's landing is what tools/landing-five.js writes (up to date)");
  const none = LF.landingFor(Object.assign({}, p4, { landingFrom: Object.assign({}, p4.landingFrom, { linkOnly: undefined }) }), items);
  check(none && !("linkOnly" in none) && JSON.stringify(none.five) === JSON.stringify(Lb.five) && JSON.stringify(none.spare) === JSON.stringify(Lb.spare),
    "4: without landingFrom.linkOnly the landing is the same, minus linkOnly (the five and spares don't move)");
  const bogus = LF.landingFor(Object.assign({}, p4, { landingFrom: Object.assign({}, p4.landingFrom, { linkOnly: ["msse-math:zzzzzzzzzz"] }) }), items);
  check(bogus && !("linkOnly" in bogus), "4: a linkOnly ID that isn't an approved question of the paper is dropped");
  const pjs = fs.readFileSync(path.join(ROOT, "packs", "msse-4", "pack.js"), "utf8");
  check(pjs.includes('"linkOnly": [') && pjs.includes('"msse-math:' + AD_Q + '"'), "4: packs/msse-4/pack.js carries landing.linkOnly (tools/build-packs.js)");
  check(fs.existsSync(path.join(ROOT, "content-dist", "q", AD_Q + ".json")), "4: its link payload exists (content-dist/q/" + AD_Q + ".json)");
  const pyq = fs.readFileSync(path.join(ROOT, "core", "pyq.js"), "utf8");
  check(/L\.five \|\| \[\], L\.spare \|\| \[\], L\.linkOnly \|\| \[\]/.test(pyq), "4: core/pyq.js linkable lets landing.linkOnly through");
  const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"));
  check(v(/core\/strings\.js\?v=(\d+)/) >= 26 && v(/core\/pyq\.js\?v=(\d+)/) >= 20 && v(/core\/landing\.js\?v=(\d+)/) >= 7 && sw && Number(sw[1]) >= 156,
    "round 2 versions: strings v26, pyq v20, landing v7, SHELL_VERSION 156 (or later)", sw && sw[1]);
}

// ── Browser helpers (as scholar-r16-test) ──
async function openPack(browser, base, lang, vp, errors) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lang) => { try { if (!sessionStorage.getItem("r17.langSet")) { localStorage.setItem("examstdy.lang", lang); sessionStorage.setItem("r17.langSet", "1"); } } catch (_) {} }, lang);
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
// Where the count line sits against the instruction and the first choice (3: above the choices on phones).
const placeOf = (sel) => (page) => page.evaluate((sel) => {
  const box = document.querySelector(sel), top = (el) => (el ? el.getBoundingClientRect().top : null);
  return { ins: top(box.querySelector(".qt-instruction")), count: top(box.querySelector(".qt-count")), first: top(box.querySelector(".qt-multi .option")), vh: innerHeight };
}, sel);
function checkPlace(p, vp, tag) {
  if (vp.width <= 600) check(p.ins < p.count && p.count < p.first, `3 ${tag}: on a phone the count sits between the instruction and the choices`, p);
  else check(p.count > p.first, `3 ${tag}: on desktop the count stays below the choices`, p);
}

// ── 1. Unit, in the page: keptNote ──
async function units(page, lang) {
  const u = await page.evaluate(() => {
    const opts = ["one", "two", "three", "four"];
    const mk = (exam, extra) => Object.assign({ _bank: "msse-en", qtype: "mcq-multi", options: opts.slice(), correct: [0, 2] }, exam ? { _pyq: { exam, year: 2022, paper: "Paper 2", n: 4 } } : {}, extra || {});
    const two = mk("MSCE PSS Class 8"), sel2 = mk(null, { qtype: "select-two" }), three = mk("MSCE PSS Class 8", { correct: [0, 1, 2] });
    const note = (q, saved, picks) => QTYPES.get(q.qtype).keptNote(q, saved, { picks });
    return {
      one: note(two, [0, 2], [0]), none: note(two, [0, 2], []), over: note(two, [1, 3], [0, 1, 3]),
      same: note(two, [0, 2], [0, 2]), full: note(two, [0, 2], [1, 3]), nothing: note(two, null, [0]),
      sel2: note(sel2, [0, 2], [2]), three: note(three, [0, 1, 2], [0]), single: typeof QTYPES.get("mcq-single").keptNote,
    };
  });
  check(u.one === KEPT[lang]("1", "3") && u.none === KEPT[lang]("1", "3") && u.over === KEPT[lang]("2", "4"),
    `1 unit (${lang}): a saved pair with one, none or three picks on screen gives "${KEPT[lang]("1", "3")}" (ASCII option numbers)`, u);
  check(u.same === "" && u.full === "" && u.nothing === "", `1 unit (${lang}): no line when the picks are the saved pair, another full pair (that is "not saved yet"), or nothing is saved`, u);
  check(u.sel2 === KEPT[lang]("A", "C") && u.three === "" && u.single === "undefined", `1 unit (${lang}): select-two names its letters; a three-answer key and single-answer items have no line`, u);
}

// ── 3. Practice at 390 and 1366: where the count sits ──
async function practice(page, lang, vp) {
  const tag = `practice (${lang}, ${vp.width})`;
  const id = await page.evaluate(async (want) => {
    const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
    const all = await C.store.ensureChunks(C.order.slice()).then(list => [].concat(...list.map(d => d.questions)));
    const q = all.find(q => String(q._id).endsWith(":" + want));
    return q ? q._id : null;
  }, PRACTICE_ID);
  check(!!id, `${tag}: the item ${PRACTICE_ID} is in the pack`, id);
  if (!id) return;
  await page.evaluate((id) => RUNNER.start({ ids: [id] }), id);
  await page.waitForFunction(() => document.querySelector("#pfOptions .option"), { timeout: 20000 });
  await L.sleep(300);
  for (const i of [0, 1, 2]) await page.evaluate((i) => document.querySelector(`#pfOptions .option[data-idx="${i}"]`).click(), i);
  checkPlace(await placeOf("#pfOptions")(page), vp, tag);
  if (vp.width <= 600) { const o = await L.overflowReport(page); check(o.scrollWidth <= o.vw, `3 ${tag}: nothing scrolls sideways`, { sw: o.scrollWidth, vw: o.vw }); }
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

// ── 1, 2 and 3. PSS Class 8 2022 Paper 2, item 4 ──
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
  const at = 3;
  const qt = await page.evaluate((i) => { const q = MOCK.state().questions[i]; return q ? { qtype: q.qtype, key: q.correct } : null; }, at);
  check(!!qt && qt.qtype === "mcq-multi" && Array.isArray(qt.key) && qt.key.length === 2, `paper ${tag}: item 4 is a two-answer item`, qt);
  if (!qt || qt.qtype !== "mcq-multi") return;
  const pair = qt.key.slice().sort((a, b) => a - b), labs = pair.map(i => String(i + 1));
  const third = [0, 1, 2, 3].find(i => !pair.includes(i));
  const go = (i) => page.evaluate((i) => { const b = document.createElement("button"); b.dataset.mkQ = String(i); document.getElementById("mkTest").appendChild(b); b.click(); b.remove(); }, i)
    .then(() => page.waitForFunction((i) => MOCK.state().live.cur === i, { timeout: 5000 }, i)).then(() => L.sleep(200));
  const click = (i) => page.evaluate((i) => document.querySelector(`#mkOptions .option[data-idx="${i}"]`).click(), i);
  const read = () => page.evaluate((at) => {
    const un = document.getElementById("mkUnsaved"), pal = document.querySelector(`.mk-pal[data-mk-q="${at}"]`);
    return { count: (document.querySelector("#mkOptions .qt-count") || {}).textContent, line: un.hidden ? null : un.textContent, kind: un.dataset.kind || "",
      ans: MOCK.state().live.ans[at] == null ? null : MOCK.state().live.ans[at], picked: document.querySelectorAll("#mkOptions .option.selected").length,
      clear: document.getElementById("mkClear").disabled, pal: pal ? pal.className : null };
  }, at);
  await go(at);
  // Nothing saved, nothing picked: Clear has nothing to do.
  const z = await read();
  check(z.clear && z.line === null, `1 paper ${tag}: with nothing saved or picked, Clear response is disabled and there is no line`, z);
  // One pick, nothing saved: Clear can drop it (it was disabled in r16).
  await click(pair[0]);
  const y = await read();
  check(!y.clear && y.line === null && y.ans === null, `1 paper ${tag}: one pick with nothing saved: no line, Clear response is enabled`, y);
  await page.click("#mkClear");
  await L.sleep(200);
  const y2 = await read();
  check(y2.picked === 0 && y2.ans === null && y2.clear && y2.count === of2(0, lang), `1 paper ${tag}: Clear response drops the one pick`, y2);
  // Save the key pair, come back: no line.
  for (const i of pair) await click(i);
  await page.click("#mkSaveNext");
  await L.sleep(250);
  await go(at);
  const a = await read();
  check(JSON.stringify(a.ans) === JSON.stringify(pair) && a.line === null && a.picked === 2 && !a.clear, `1 paper ${tag}: the saved pair shows with no line, Clear response enabled`, a);
  // Un-pick one: the kept line, in the page language, with ASCII option numbers.
  await click(pair[1]);
  const b = await read();
  check(b.line === KEPT[lang](...labs) && b.kind === "kept" && b.count === of2(1, lang) && !b.clear && JSON.stringify(b.ans) === JSON.stringify(pair),
    `1 paper ${tag}: one pick against the saved pair shows "${KEPT[lang](...labs)}", Clear enabled`, b);
  checkPlace(await placeOf("#mkOptions")(page), vp, `paper ${tag}`);
  if (vp.width <= 600) { const o = await L.overflowReport(page); check(o.scrollWidth <= o.vw, `1 paper ${tag}: nothing scrolls sideways with the line`, { sw: o.scrollWidth, vw: o.vw }); }
  // A language switch redraws the line, keeping the pick; and back.
  const o = OTHER[lang];
  await switchTo(page, o);
  const c = await read();
  check(c.line === KEPT[o](...labs) && c.picked === 1 && c.count === of2(1, o), `1 paper ${tag}: after ${lang} -> ${o} the line reads "${c.line}", the pick stays`, c);
  await switchTo(page, lang);
  const c2 = await read();
  check(c2.line === KEPT[lang](...labs) && c2.picked === 1, `1 paper ${tag}: and back to ${lang}`, c2);
  // Three picks: the line too (the saved pair still counts).
  await click(pair[1]); await click(third);
  const d = await read();
  check(d.picked === 3 && d.line === KEPT[lang](...labs), `1 paper ${tag}: three picks against the saved pair show the line too`, d);
  // Scoring rule unchanged: Save & next with one pick keeps the saved pair.
  await click(third); await click(pair[1]);
  const d2 = await read();
  check(d2.picked === 1 && d2.line === KEPT[lang](...labs), `1 paper ${tag}: back to one pick`, d2);
  await page.click("#mkSaveNext");
  await L.sleep(250);
  await go(at);
  const e = await read();
  check(JSON.stringify(e.ans) === JSON.stringify(pair) && /mk-answered/.test(e.pal || "") && e.picked === 2 && e.line === null,
    `1 paper ${tag}: Save & next with one pick keeps the saved pair (only a complete pair is saved), shown again on return`, e);
  // Clear response drops the saved pair.
  await click(pair[0]);
  const f = await read();
  check(f.kind === "kept" && !f.clear, `1 paper ${tag}: one pick again shows the line`, f);
  await page.click("#mkClear");
  await L.sleep(250);
  const g = await read();
  check(g.ans === null && g.line === null && g.picked === 0 && g.clear && /mk-not-answered/.test(g.pal || ""), `1 paper ${tag}: Clear response drops the saved pair: no line, "not answered"`, g);
  // 2: the submit dialog's note.
  await page.click("#mkSubmitBtn");
  await page.waitForFunction(() => document.getElementById("mkDialog").open, { timeout: 5000 });
  await L.sleep(300);
  const note = await page.evaluate(() => { const n = document.querySelector("#mkDialog .mk-note"); return n ? n.textContent.trim() : null; });
  check(note === NOTE[lang], `2 paper ${tag}: the submit dialog says "${NOTE[lang]}"`, note);
  await page.click("#mkDlgSubmit");
  await page.waitForFunction(() => { const r = document.getElementById("mkResults"); return r && !r.hidden; }, { timeout: 20000 });
  info(`paper ${tag}: submitted`);
  await page.evaluate(() => WORKSPACE.openExam("msse-7"));
  await examHome(page);
}

// ── 4 and 5. msse-4's landing, signed out ──
async function landingRead(page) {
  await page.waitForFunction(() => window.LANDING && LANDING.state() && document.querySelector("#lpCard"), { timeout: 30000 });
  await L.sleep(300);
  return page.evaluate(() => {
    const st = LANDING.state(), el = document.scrollingElement || document.documentElement, hot = document.querySelector("#lpCard .lp-pill.is-hot");
    return { ids: st.ids, i: st.i, fromAd: st.fromAd, paid: st.paid, pill: hot ? hot.textContent : null, label: (document.getElementById("lpLabel") || {}).textContent || "",
      lang: document.documentElement.lang, sh: el.scrollHeight, ih: innerHeight, sw: el.scrollWidth, iw: innerWidth, url: location.pathname + location.search };
  });
}
async function landing(browser, base, lang, vp, errors) {
  const tag = `landing (${lang}, ${vp.width})`;
  const page = await browser.newPage();
  await page.setViewport(vp);
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource|net::/.test(m.text())) errors.push(tag + ": " + m.text()); });
  const open = async (qs) => { await page.goto(base + "msse-4/" + qs + (qs ? "&" : "?") + "lang=" + lang, { waitUntil: "load" }); return landingRead(page); };
  const q31 = lang === "mr" ? /प्रश्न[\s ]३१/ : /Q31/;
  const fits = (r) => r.sh <= r.ih + 1 && r.sw <= r.iw;

  // 4 + 5: the campaign's paid link (ads.json utm) opens Q31 first, with the ad's pill.
  const a = await open("?q=" + AD_Q + "&utm_source=facebook&utm_medium=paid_social&utm_campaign=scholarship-v2&utm_content=s4-mr-q31");
  check(a.ids[0] === AD_Q && a.fromAd && a.paid && a.pill === PILL.ad[lang] && q31.test(a.label) && a.lang === lang,
    `4/5 ${tag}: ?q=${AD_Q}&utm_medium=paid_social opens Q31 first with "${PILL.ad[lang]}"`, a);
  check(a.ids.length === 5 && new Set(a.ids).size === 5 && a.ids.slice(1).every(id => id !== AD_Q), `4 ${tag}: then four others, five different`, a.ids);
  check(fits(a), `4 ${tag}: Q31 fits one screen, nothing sideways`, { sh: a.sh, ih: a.ih, sw: a.sw, iw: a.iw });
  check(/utm_medium=paid_social/.test(a.url) && /utm_content=s4-mr-q31/.test(a.url) && !/[?&]lang=/.test(a.url), `5 ${tag}: the utm tags stay in the address as they were (only ?lang= leaves it, as before)`, a.url);
  // Answer it: the key (option 2, index 1: 1 appears 21 times, 2 appears 20) is marked right.
  await page.$eval('#lpCard [data-lp-opt="1"]', b => b.click());
  await page.waitForSelector("#lpResult", { timeout: 5000 });
  const ar = await page.evaluate(() => ({ right: document.getElementById("lpResult").classList.contains("is-right"), key: (document.querySelector("#lpCard .lp-opt.is-right") || { getAttribute: () => null }).getAttribute("data-lp-opt") }));
  check(ar.right && ar.key === "1", `4 ${tag}: answering option 2 is marked right (MSCE Marathi-medium key)`, ar);
  const aa = await landingRead(page);
  check(fits(aa), `4 ${tag}: answered, still one screen`, { sh: aa.sh, ih: aa.ih });

  // 5: organic (and a switch of language keeps the truthful label).
  const b = await open("?q=" + AD_Q + "&utm_source=facebook&utm_medium=organic&utm_campaign=bio");
  check(b.ids[0] === AD_Q && b.fromAd && !b.paid && b.pill === PILL.link[lang], `5 ${tag}: utm_medium=organic: Q31 first with "${PILL.link[lang]}", not the ad's pill`, b);
  const o = OTHER[lang];
  await switchTo(page, o);
  const b2 = await landingRead(page);
  check(b2.pill === PILL.link[o] && b2.ids[0] === AD_Q, `5 ${tag}: after a switch to ${o} it reads "${PILL.link[o]}"`, b2);
  await switchTo(page, lang);
  // No utm at all (a shared link): the link label too.
  const c = await open("?q=" + AD_Q);
  check(c.ids[0] === AD_Q && !c.paid && c.pill === PILL.link[lang], `5 ${tag}: no utm_medium: "${PILL.link[lang]}"`, c);
  // The starter ads' utm_medium=paid with the showcase question: the ad's pill.
  const d = await open("?q=" + SHOWCASE_Q + "&utm_medium=paid&utm_campaign=x");
  check(d.ids[0] === SHOWCASE_Q && d.paid && d.pill === PILL.ad[lang], `5 ${tag}: utm_medium=paid: "${PILL.ad[lang]}"`, d);

  // 4: the default landing is unchanged: Q27 first, Q31 nowhere, no pill.
  await page.goto(base + "msse-4/?lang=" + lang, { waitUntil: "load" });
  const e = await landingRead(page);
  check(e.ids[0] === SHOWCASE_Q && !e.ids.includes(AD_Q) && !e.fromAd && e.pill === null,`4 ${tag}: /msse-4/ shows Q27 first, never Q31, no pill`, e);
  if (vp.width > 600) check(JSON.stringify(e.ids) === JSON.stringify(FIVE4), `4 ${tag}: the same five as before`, e.ids);
  // The reservation holds for any other April 2026 question (QLINK.accept, PYQ.linkable).
  const acc = await page.evaluate((ok) => {
    const P = EXAM_PACKS.get("msse-4"), mk = (id) => ({ format: 1, kind: "question-link", id: "msse-math:" + id, packs: ["msse-4"], stem: "s", options: ["a", "b", "c", "d"], answer: 0, toughness: 3, pyq: { exam: "MSCE PSE Class 4", year: 2026 } });
    return { linked: !!QLINK.accept(P, mk(ok), ok), other: !!QLINK.accept(P, mk("zzzzzzzzzz"), "zzzzzzzzzz") };
  }, AD_Q);
  check(acc.linked && !acc.other, `4 ${tag}: QLINK.accept takes ${AD_Q}, refuses another reserved April 2026 question`, acc);
  if (vp.width <= 600 && lang === "mr") await L.shot(page, "r17-landing-default-390", false);
  await page.close();
}

async function browserChecks(only) {
  const port = Number(process.env.SCHOLAR_R17_UI_PORT || 5982);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  // Round 2: the landing, signed out (a browser of its own per language).
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 390, height: 664 } });
    try {
      for (const vp of [{ width: 390, height: 664 }, { width: 1366, height: 768 }]) await landing(browser, base, lang, vp, errors);
    } catch (e) { check(false, `landing (${lang}): ran to the end`, e.stack); } finally { await browser.close(); }
  }
  for (const lang of only === "landing" ? [] : ["mr", "en"]) {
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
  partLanding();
  if (process.argv[2] !== "node") await browserChecks(process.argv[2]);
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
