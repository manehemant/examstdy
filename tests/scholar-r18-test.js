#!/usr/bin/env node
/*
 * Release 18 (scholar-r18):
 *  1. A stale question-link file can't reach the signed-out landing. The host keeps serving
 *     content-dist/q/ files a later build deleted (544 toughness-1 ones after r17), and the landing
 *     refused an item only when its file was missing, so /msse-4/?q=waqjy2wx7p still showed a
 *     toughness-1 question. Each file now carries toughness and levels (tools/build-content.js
 *     linkPayload), and core/qlink.js accept asks core/pyq.js linkable (the practice floor) about
 *     the file itself; a file without toughness (written before r18) counts as stale and never shows.
 *  2. The estimate wording (compliance ruling 2026-12-10, 2cd3938b): "Practice estimate, not a
 *     predicted score." / "सरावाचा अंदाज, प्रत्यक्ष परीक्षेतील गुणांचे भाकीत नव्हे." (round 3,
 *     Marathi proofread); "Practice estimate" without "(rough)"; no "calibrated yet" or "trend"; GRE
 *     keeps "This isn't an ETS score.". Round 2: the mock line drops its easy-questions sentence and
 *     shows in Marathi too (plan.rough alone, mk.res.estimate after the full-paper marks). Round 3:
 *     the score explainers in index.html drop it too, and keep "this isn't an official score".
 *  3. Tester L1 (e85d2c76): a review task whose count drops to 1 gives the singular reason
 *     (plan.spaced1). I2: the home holds a review task back until the due weak spots' questions are
 *     known, so its count never includes ones practice refuses, not even on the first paint.
 *  4. Tester N1 (2cd3938b): a ?q= link whose question can't show says so in one line
 *     (q.linkRefused: "The question in that link isn't part of practice." / "लिंकमधला प्रश्न
 *     सरावात नाही."): the landing's Q1 pill; the home note signed in, and signed out without a landing.
 *  Round 4 (tester on c2931566): B1, signed in with due weak spots the refused line survives the
 *     home's I2 redraw (core/runner.js holdNote) until a button is pressed; B2, the home estimate's
 *     unit shows as "गुण" in Marathi (plan.unitMarks).
 *
 *   node tests/scholar-r18-test.js         Node, then the browser
 *   node tests/scholar-r18-test.js node    without the browser
 *
 * Port: SCHOLAR_R18_UI_PORT (default 5984).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;
const RS = require("./route-server");

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const QDIR = path.join(ROOT, "content-dist", "q");
const STALE_Q = "waqjy2wx7p";       // msse-math, Feb 2026 PUP Class 5, toughness 1 since old5 round 2
const SHOWCASE_Q = "7f0q5zl0je";    // msse-4's landing Q1
const AD_Q = "pr66sh6nad";          // msse-4 landing.linkOnly
const REFUSED = { en: "The question in that link isn't part of practice.", mr: "लिंकमधला प्रश्न सरावात नाही." };
const ESTIMATE = { en: "Practice estimate, not a predicted score.", mr: "सरावाचा अंदाज, प्रत्यक्ष परीक्षेतील गुणांचे भाकीत नव्हे." };
const SPACED1 = { en: "Spaced review: this question you missed is due again today, so it sticks.", mr: "ठरावीक अंतराने उजळणी: चुकलेला हा प्रश्न आज पुन्हा आला आहे, म्हणजे तो पक्का होईल." };
const SPACEDN = "Spaced review: these questions you missed are due again today, so they stick.";
const OTHER = { mr: "en", en: "mr" };
const countOf = (s) => { const m = String(s || "").replace(/[०-९]/g, d => "०१२३४५६७८९".indexOf(d)).match(/\d+/); return m ? Number(m[0]) : null; };

// ── Node ──
let stalePayload = null;
function nodeChecks() {
  // 1. Every link file carries toughness and levels; the build writes them.
  const files = fs.readdirSync(QDIR).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(QDIR, f), "utf8")));
  const bad = files.filter(j => !Number.isInteger(j.toughness) || j.toughness < 1 || j.toughness > 5 || !j.levels ||
    JSON.stringify(Object.keys(j.levels).sort()) !== JSON.stringify(j.packs.slice().sort()) || Object.values(j.levels).some(v => typeof v !== "string"));
  check(files.length > 4000 && bad.length === 0, `1: all ${files.length} content-dist/q files carry toughness (1-5) and a level for each of their packs`, bad.slice(0, 3).map(j => j.id));
  const floorLeak = files.filter(j => j.packs.some(p => /^msse-/.test(p) && (j.toughness === 1 || j.levels[p] === "easy")));
  check(floorLeak.length === 0, "1: no msse link file is under the practice floor (toughness 1 or easy)", floorLeak.slice(0, 3).map(j => j.id));
  check(!fs.existsSync(path.join(QDIR, STALE_Q + ".json")), `1: ${STALE_Q} (toughness 1) has no link file in this build (production still serves the stale one)`);
  const B = require(path.join(ROOT, "tools", "build-content.js"));
  const LF = require(path.join(ROOT, "tools", "landing-five.js"));
  const it = LF.readItems(ROOT, ["msse-math"]).find(x => x.id === "msse-math:" + STALE_Q);
  check(!!it && it.difficulty.toughness === 1 && it.packs["msse-4"] && it.packs["msse-4"].level === "medium", `1: ${STALE_Q} is toughness 1 under a medium label in msse-4`, it && { d: it.difficulty, p: it.packs });
  if (it) {
    const lp = B.linkPayload(it, ["msse-4"]);
    check(!!lp && lp.toughness === 1 && lp.levels && lp.levels["msse-4"] === "medium", "1: linkPayload writes toughness and levels", lp && { toughness: lp.toughness, levels: lp.levels });
    // The file as a pre-r18 build wrote it (what the host still serves): no toughness, no levels.
    if (lp) { stalePayload = Object.assign({}, lp); delete stalePayload.toughness; delete stalePayload.levels; }
  }
  const ql = read("core/qlink.js");
  check(/!Number\.isInteger\(j\.toughness\) \|\| j\.keyDisputed\) return null/.test(ql) && /_toughness: j\.toughness, _levels: levels/.test(ql), "1: QLINK.accept refuses a file without toughness or with a disputed key, and passes toughness and levels to PYQ.linkable");

  // 2. Wording.
  global.self = global;
  require(path.join(ROOT, "core", "strings.js"));
  const S = global.I18N_STRINGS;
  const want = {
    "plan.rough": ESTIMATE, "plan.estimate": { en: "Practice estimate", mr: "सरावाचा अंदाज" },
    "chart.title": { en: "Daily progress · {exam} practice estimate", mr: "रोजची प्रगती · {exam} सरावाचा अंदाज" },
    "r.added": { en: "Added to your progress chart: {list}. " + ESTIMATE.en, mr: "प्रगतीच्या तक्त्यात भर: {list}. " + ESTIMATE.mr },
    "eh.noEstimate": { en: "Finish a set and a practice estimate shows here.", mr: "एक संच पूर्ण केला की सरावाचा अंदाज इथे दिसेल." },
    "q.linkRefused": REFUSED,
    "mk.res.estimate": { en: "For the full paper: about {n} of {m} marks. " + ESTIMATE.en, mr: "पूर्ण पेपरसाठी: {m} पैकी सुमारे {n} गुण. " + ESTIMATE.mr },
  };
  const off = Object.keys(want).filter(k => !S[k] || S[k].en !== want[k].en || S[k].mr !== want[k].mr);
  check(off.length === 0, "2/4: plan.rough, plan.estimate, chart.title, r.added, eh.noEstimate, q.linkRefused and mk.res.estimate read as ruled, in English and Marathi", off.map(k => [k, S[k]]));
  const src = ["core/runner.js", "core/mock.js", "core/workspace.js", "core/strings.js"].map(read).join("\n");
  check(!/\(rough\)|Rough practice|calibrated yet|as a trend|ढोबळ|न पडताळ|कल म्हणून/i.test(src), "2: no \"rough\", \"calibrated yet\" or \"trend\" wording left (en or mr) in runner, mock, workspace or strings");
  const rn = read("core/runner.js"), mk = read("core/mock.js"), ws = read("core/workspace.js");
  check(rn.includes('const ROUGH = "' + ESTIMATE.en + '";') && rn.includes("\" This isn't an ETS score.\""), "2: practice results: \"Practice estimate, not a predicted score.\"; GRE keeps \"This isn't an ETS score.\"");
  // Round 2 (owner's lean rule): the mock line is the same sentence only; the no-easy sentence is gone.
  check(mk.includes('const ROUGH = "' + ESTIMATE.en + '";') && !/leave out easy questions|allows for each question's difficulty/.test(mk + read("core/strings.js")),
    "2: mock results: \"Practice estimate, not a predicted score.\" and nothing after it (no easy-questions sentence)");
  check(mk.includes('"For the full paper: about " + e.est.marks + " of " + e.est.max + " marks. " + ROUGH') && mk.includes("estEl.textContent = ROUGH;"),
    "2: mock results write the line alone (plan.rough) or after the full-paper marks (mk.res.estimate)");
  check(rn.includes("<span>Practice estimate</span> ") && ws.includes('" practice estimate";'), "2: the home estimate and chart title say \"Practice estimate\" with no \"(rough)\"");

  // 3. The singular reason the runner gives is plan.spaced1's English (core/i18n.js shows its Marathi).
  check(S["plan.spaced1"].en === SPACED1.en && S["plan.spaced1"].mr === SPACED1.mr && rn.includes('return "' + SPACED1.en + '";'), "3: taskWhy's singular reason is plan.spaced1's English");
  check(S["plan.spacedN"].en === SPACEDN, "3: plan.spacedN is the plural coach.js writes");

  // Round 3 (owner's lean rule): the two score explainers drop the easy-questions sentence; compliance
  // needs their "isn't an official score" sentence kept.
  const idx = read("index.html");
  const explainers = idx.match(/<details[^>]*class="score-how"[^>]*>[\s\S]*?<\/details>/g) || [];
  check(explainers.length === 2 && !/leave out easy questions|allows for each question's difficulty|may feel harder/.test(idx) &&
    explainers.every(d => d.includes("so this isn't an official score.")),
    "2: round 3: both score explainers (index.html) drop the easy-questions sentence and keep \"this isn't an official score\"", explainers.length);
  // Round 3: the old caveat wording is gone everywhere it was shown.
  check(!/अपेक्षित गुण नव्हे/.test(read("core/strings.js")), "2: round 3: no \"अपेक्षित गुण नव्हे\" left in core/strings.js");

  // Versions.
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(v(/core\/strings\.js\?v=(\d+)/) >= 30 && Number(sw && sw[1]) >= 161, "round 3 versions: strings v30, SHELL_VERSION 161 (or later)", sw && sw[1]);
  // Round 4 (tester B1, B2 on c2931566).
  check(v(/core\/strings\.js\?v=(\d+)/) >= 31 && v(/core\/runner\.js\?v=(\d+)/) >= 43 && v(/core\/qlink\.js\?v=(\d+)/) >= 9 && Number(sw && sw[1]) >= 162,
    "round 4 versions: strings v31, runner v43, qlink v9, SHELL_VERSION 162 (or later)", sw && sw[1]);
  check(S["plan.unitMarks"] && S["plan.unitMarks"].en === "marks" && S["plan.unitMarks"].mr === "गुण" && rn.includes('` <span class="pf-unit">marks</span>`'),
    "B2: the home estimate's unit is its own span, \"marks\", shown as \"गुण\" (plan.unitMarks)", S["plan.unitMarks"]);
  check(/sayRefused\(pack\)/.test(ql) && /RUNNER\.holdNote\(pack\.id, REFUSED\)/.test(ql) && /heldNote \? `<p id="pfHomeNote"/.test(rn),
    "B1: signed in, the refused line is held by the runner and drawn by every renderHome");
  check(v(/core\/strings\.js\?v=(\d+)/) >= 29 && v(/core\/runner\.js\?v=(\d+)/) >= 42 && v(/core\/mock\.js\?v=(\d+)/) >= 27 && v(/core\/pyq\.js\?v=(\d+)/) >= 22 &&
    v(/core\/qlink\.js\?v=(\d+)/) >= 8 && v(/core\/landing\.js\?v=(\d+)/) >= 8 && v(/core\/workspace\.js\?v=(\d+)/) >= 42 && sw && Number(sw[1]) >= 160,
    "versions: strings v29, runner v42, mock v27, pyq v22, qlink v8, landing v8, workspace v42, SHELL_VERSION 160 (or later)", sw && sw[1]);
}

// ── Browser helpers ──
const noise = /favicon|Failed to load resource|net::/;
function watch(page, tag, errors) {
  page.on("pageerror", err => errors.push(tag + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(tag + ": " + m.text()); });
}
async function switchTo(page, lang) {
  await page.evaluate((l) => {
    const all = [...document.querySelectorAll(`.lang-switch [data-lang-set="${l}"]`)].filter(b => b.getClientRects().length && !b.closest("[inert]"));
    if (all.length) all[0].click(); else I18N.set(l);
  }, lang);
  await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 5000 }, lang).catch(() => {});
  await L.sleep(400);
}

// ── 1 and 4: msse-4's landing, signed out ──
async function landingRead(page) {
  await page.waitForFunction(() => window.LANDING && LANDING.state() && document.querySelector("#lpCard"), { timeout: 30000 });
  await L.sleep(300);
  return page.evaluate(() => {
    const st = LANDING.state(), el = document.scrollingElement || document.documentElement, note = document.querySelector("#lpCard .lp-refused");
    return { ids: st.ids, refused: st.refused, fromAd: st.fromAd, note: note ? note.textContent : null, sh: el.scrollHeight, ih: innerHeight, sw: el.scrollWidth, iw: innerWidth };
  });
}
async function landing(browser, base, lang, vp, errors) {
  const tag = `landing (${lang}, ${vp.width})`;
  const page = await browser.newPage();
  await page.setViewport(vp);
  watch(page, tag, errors);
  await page.setBypassServiceWorker(true);
  // The host's stale file, as it serves it: mode "stale" (no toughness, as written before r18),
  // "t1" (toughness 1 under a medium label), "t3" (the same at toughness 3), or none (404).
  let mode = null;
  await page.setRequestInterception(true);
  page.on("request", r => {
    if (mode && r.url().split("?")[0].endsWith("/content-dist/q/" + STALE_Q + ".json")) {
      const body = mode === "stale" ? stalePayload : Object.assign({}, stalePayload, { toughness: mode === "t1" ? 1 : 3, levels: { "msse-4": "medium" } });
      return r.respond({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
    }
    r.continue();
  });
  const open = async (qs, m) => { mode = m || null; await page.goto(base + "msse-4/" + qs + (qs ? "&" : "?") + "lang=" + lang, { waitUntil: "load" }); return landingRead(page); };
  const fits = (r) => r.sh <= r.ih + 1 && r.sw <= r.iw;

  for (const m of ["stale", "t1", null]) {
    const what = m === "stale" ? "a stale file without toughness (as production serves it)" : m === "t1" ? "a file with toughness 1" : "no file (404)";
    const r = await open("?q=" + STALE_Q, m);
    check(!r.ids.includes(STALE_Q) && r.ids[0] === SHOWCASE_Q && r.ids.length === 5 && r.refused && !r.fromAd, `1 ${tag}: ?q=${STALE_Q} with ${what}: not shown; the five as usual, Q27 first`, r);
    check(r.note === REFUSED[lang], `4 ${tag}: ${what}: Q1 says "${REFUSED[lang]}"`, r.note);
    check(fits(r), `4 ${tag}: ${what}: still one screen, nothing sideways`, { sh: r.sh, ih: r.ih, sw: r.sw, iw: r.iw });
  }
  // r21: the same file at toughness 3 is refused too now: this build wrote no file for it, so it isn't
  // on msse-4's link list (core/qlink.js fetchFor). Before r21 it led (only the floor refused).
  const t3 = await open("?q=" + STALE_Q, "t3");
  check(!t3.ids.includes(STALE_Q) && t3.refused && !t3.fromAd && t3.note === REFUSED[lang], `1 ${tag}: the same question's file at toughness 3 is refused as well (r21: not on the build's link list)`, t3);
  // A language switch relabels the line.
  const s = await open("?q=" + STALE_Q, "stale");
  await switchTo(page, OTHER[lang]);
  const s2 = await landingRead(page);
  check(s2.note === REFUSED[OTHER[lang]], `4 ${tag}: after a switch to ${OTHER[lang]} it reads "${REFUSED[OTHER[lang]]}"`, { before: s.note, after: s2.note });
  await switchTo(page, lang);
  // A good link: no line.
  const ok = await open("?q=" + SHOWCASE_Q);
  check(ok.ids[0] === SHOWCASE_Q && ok.fromAd && !ok.refused && ok.note === null, `4 ${tag}: a link that shows (Q27) has no such line`, ok);
  // No ?q= at all: no line either.
  const none = await open("");
  check(!none.refused && none.note === null, `4 ${tag}: /msse-4/ with no ?q= has no such line`, none);
  // QLINK.accept on payloads (page unit): only a file with toughness at or above the floor shows.
  const acc = await page.evaluate((id) => {
    const P = EXAM_PACKS.get("msse-4");
    const mk = (x) => Object.assign({ format: 1, kind: "question-link", id: "msse-math:" + id, packs: ["msse-4"], stem: "s", options: ["a", "b", "c", "d"], answer: 0, pyq: { exam: "MSCE PSE Class 4", year: 2026 } }, x);
    const a = (x) => !!QLINK.accept(P, mk(x), id);
    return { none: a({}), t1: a({ toughness: 1, levels: { "msse-4": "medium" } }), easy: a({ toughness: 3, levels: { "msse-4": "easy" } }), disputed: a({ toughness: 3, keyDisputed: true }),
      t2: a({ toughness: 2, levels: { "msse-4": "medium" } }), t3noLevels: a({ toughness: 3 }) };
  }, AD_Q);
  check(!acc.none && !acc.t1 && !acc.easy && !acc.disputed && acc.t2 && acc.t3noLevels, `1 ${tag}: QLINK.accept refuses no toughness, toughness 1, easy here and a disputed key; takes toughness 2+`, acc);
  await page.close();
}

// ── 4: signed out, a pack without a landing (the plain question-link card's fallback) ──
async function noLanding(browser, base, errors) {
  const page = await browser.newPage();
  watch(page, "no landing", errors);
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { noLanding: true }); });
  await page.goto(base + "msse-4/?q=" + STALE_Q + "&lang=en", { waitUntil: "load" });
  await page.waitForFunction(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden; }, { timeout: 20000 }).catch(() => {});
  const r = await page.evaluate(() => ({ note: (document.getElementById("pfHomeNote") || {}).textContent || null, card: !!document.getElementById("qlCard"), lp: !!document.getElementById("lpFive") }));
  check(r.note === REFUSED.en && !r.card && !r.lp, "4 no landing, signed out: the usual sign-up card with the one line", r);
  await page.close();
}

// ── 3 and 4: signed in, msse-7, English medium ──
const PACK = "msse-7";
const CHAPTERS = ["msse-intel.comprehension", "msse-intel.series"];
async function openHome(browser, base, lang, errors, qs) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  watch(page, "signed in " + lang, errors);
  page._dialogAction = "accept";
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { if (!sessionStorage.getItem("s")) { sessionStorage.setItem("s", "1"); localStorage.setItem("examstdy.lang", lg); } } catch (_) {}
    // Every review task line the home ever draws (tester I2: the first paint too).
    window.__r18Review = [];
    const rec = () => { for (const b of document.querySelectorAll('li [data-pf-task="review"]')) { const t = b.closest("li").querySelector(".pf-task-label"); if (t) window.__r18Review.push(t.textContent.trim()); } };
    new MutationObserver(rec).observe(document, { childList: true, subtree: true, characterData: true });
  }, lang);
  await page.setViewport({ width: 1366, height: 900 });
  await page.goto(base + PACK + "/" + (qs || ""), { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => { const s = document.getElementById("examHome"); return s && !s.hidden; }, { timeout: 30000 });
  if (await page.waitForSelector('#ehMediumCard [data-medium="en"]', { visible: true, timeout: 8000 }).catch(() => null)) await page.click('#ehMediumCard [data-medium="en"]');
  await page.waitForFunction((id) => window.RUNNER && RUNNER.pack() && EXAM_PACKS.activeVariant(id) === "en" && document.querySelector("[data-pyq-topic]"), { timeout: 30000 }, PACK);
  return { ctx, page };
}
// Weak spots due today in the app's format (as tests/pyq-weak-medium-test.js): n Marathi-medium
// ones (refused for an English-medium student) and one shared.
const seed = (page) => page.evaluate(async (chapters) => {
  const p = RUNNER.pack(), C = RUNNER.ctxFor(p);
  const list = await C.store.ensureChunks(chapters);
  const qs = [].concat(...list.map(d => d.questions)).filter(q => q._pyq && q._levels && q._levels[p.id] && q._levels[p.id] !== "easy" && q._toughness !== 1 && !q._pyq.keyDisputed);
  const pick = qs.filter(q => q._pyq.shift === "marathi-medium").slice(0, 3).concat(qs.filter(q => !q._pyq.shift).slice(0, 1));
  const byBank = {};
  for (const q of pick) { const key = STORAGE_KEYS.bankKey(q._bank, "mistakes"); const m = byBank[key] || (byBank[key] = JSON.parse(localStorage.getItem(key) || "{}")); m[q._id] = { t: q._section, s: 0, d: "2026-01-01", lv: { ...q._levels } }; }
  for (const [k, m] of Object.entries(byBank)) localStorage.setItem(k, JSON.stringify(m));
  return { other: pick.filter(q => q._pyq.shift).length, shared: pick.filter(q => !q._pyq.shift).length };
}, CHAPTERS);

async function signedIn(browser, base, lang, errors) {
  const tag = `signed in (${lang}, ${PACK} English medium)`;
  // 4: a link whose question can't show, opened signed in: the exam home with the one line.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors, "?q=zzzzzzzzzz");
    await page.waitForFunction(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden && n.textContent; }, { timeout: 15000 }).catch(() => {});
    const r = await page.evaluate(() => ({ note: (document.getElementById("pfHomeNote") || {}).textContent || null, quiz: !document.getElementById("pfQuiz") || !document.getElementById("pfQuiz").hidden, url: location.search }));
    check(r.note === REFUSED[lang] && !/q=/.test(r.url), `4 ${tag}: /msse-7/?q=zzzzzzzzzz signed in: the exam home says "${REFUSED[lang]}"; ?q= leaves the address`, r);
    await ctx.close();
  }
  // 3: 3 refused + 1 servable due weak spots; the review line never says more than 1.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page);
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && document.querySelector("[data-pyq-topic]"), { timeout: 30000 });
    await page.waitForFunction(() => document.querySelector('li [data-pf-task="review"]'), { timeout: 15000 }).catch(() => {});
    await L.sleep(800);
    const r = await page.evaluate(() => {
      const li = [...document.querySelectorAll('li [data-pf-task="review"]')].map(b => b.closest("li"))[0];
      return { seen: window.__r18Review.slice(), line: li ? li.querySelector(".pf-task-label").textContent.trim() : null, why: li && li.querySelector(".pf-task-why") ? li.querySelector(".pf-task-why").textContent.trim() : null };
    });
    const counts = [...new Set(r.seen.map(countOf))];
    check(s.other === 3 && s.shared === 1 && countOf(r.line) === 1, `3 ${tag}: 3 Marathi-medium + 1 shared due: "${r.line}"`, { s, line: r.line });
    check(r.seen.length > 0 && counts.length === 1 && counts[0] === 1, `3 ${tag}: I2: every review line drawn, the first paint included, says 1 (never 4)`, [...new Set(r.seen)]);
    check(r.why === SPACED1[lang], `3 ${tag}: its reason is the singular one`, r.why);
    // L1: a stored task planned for 4 that now serves 1 (a plan kept from before the weak spots were known).
    const u = await page.evaluate((plural) => {
      const t4 = { id: "review", kind: "review", count: 4, label: "Review 4 due weak spots", why: plural };
      const t1 = { id: "review", kind: "review", count: 1, label: "Review 1 due weak spot", why: "Spaced review: this question you missed is due again today, so it sticks." };
      const why4 = RUNNER.taskWhy(t4);
      return { label4: RUNNER.taskLabel(t4), why4, why1: RUNNER.taskWhy(t1), shown: I18N.translate(why4) || why4 };
    }, SPACEDN);
    check(u.label4 === "Review 1 due weak spot" && u.why4 === SPACED1.en && u.why1 === SPACED1.en, `3 ${tag}: L1: a stored "Review 4" task now serving 1 reads "Review 1 due weak spot" with the singular reason`, u);
    check(u.shown === SPACED1[lang], `3 ${tag}: L1: shown in the page language as "${SPACED1[lang]}"`, u.shown);
    // 2: the estimate line in the page's language.
    const tr = await page.evaluate((en) => ({ rough: I18N.translate(en) || en, added: I18N.translate("Added to your progress chart: Paper 1 about 50 marks. " + en) || "" }), ESTIMATE.en);
    check(tr.rough === ESTIMATE[lang] && tr.added.endsWith(ESTIMATE[lang]), `2 ${tag}: the estimate caveat shows as "${ESTIMATE[lang]}"`, tr);
    // Round 2: the mock results' line, both ways core/mock.js writes it, in the page's language.
    const mk = await page.evaluate(() => {
      const R = window.MOCK && MOCK.ROUGH, full = "For the full paper: about 135 of 200 marks. " + R;
      return { R, alone: I18N.translate(R) || R, full: I18N.translate(full) || full };
    });
    const fullWant = lang === "mr" ? "पूर्ण पेपरसाठी: २०० पैकी सुमारे १३५ गुण. " + ESTIMATE.mr : "For the full paper: about 135 of 200 marks. " + ESTIMATE.en;
    check(mk.R === ESTIMATE.en && mk.alone === ESTIMATE[lang] && mk.full === fullWant, `2 ${tag}: round 2: the mock line is "${ESTIMATE.en}" alone, shown as "${ESTIMATE[lang]}", and "${fullWant}" with the marks`, mk);
    // Round 4, B2: the home estimate's unit as renderHome writes it, in the page's language.
    const unit = await page.evaluate(async () => {
      const p = document.createElement("p");
      p.innerHTML = `<span>Practice estimate</span> <b>96</b> <span class="pf-unit">marks</span>`;
      document.getElementById("ehPractice").appendChild(p);
      await new Promise(r => setTimeout(r, 100));
      const t = p.textContent; p.remove(); return t;
    });
    const unitWant = lang === "mr" ? "सरावाचा अंदाज ९६ गुण" : "Practice estimate 96 marks";
    check(unit === unitWant, `B2 ${tag}: the home estimate reads "${unitWant}"`, unit);
    await ctx.close();
  }
  // Round 4, B1: due weak spots (a review task held, then the home drawn again once they are known,
  // I2) and a refused link: the line survives every redraw, until the user presses a button.
  {
    const { ctx, page } = await openHome(browser, base, lang, errors);
    const s = await seed(page);
    await page.evaluateOnNewDocument(() => {
      window.__r18Note = [];
      new MutationObserver(() => { const n = document.getElementById("pfHomeNote"); if (n) window.__r18Note.push(n.hidden ? null : n.textContent); }).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
    });
    await page.goto(base + PACK + "/?q=zzzzzzzzzz", { waitUntil: "networkidle0", timeout: 90000 });
    await page.waitForFunction(() => document.querySelector('li [data-pf-task="review"]'), { timeout: 15000 }).catch(() => {});
    await L.sleep(1500);
    const note = () => page.evaluate(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden ? n.textContent : null; });
    const r = await page.evaluate(() => ({ review: document.querySelectorAll('li [data-pf-task="review"]').length, url: location.search, seen: window.__r18Note.slice() }));
    const n1 = await note();
    const shownAt = r.seen.indexOf(r.seen.find(x => x === "The question in that link isn't part of practice." || x === "लिंकमधला प्रश्न सरावात नाही."));
    check(s.shared === 1 && r.review === 1 && !/q=/.test(r.url), `B1 ${tag}: due weak spots give a review task; ?q= leaves the address`, { s, r: { review: r.review, url: r.url } });
    check(n1 === REFUSED[lang] && shownAt >= 0 && r.seen.slice(shownAt).every(x => x !== null), `B1 ${tag}: with the review task held then redrawn (I2), "${REFUSED[lang]}" shows and never goes hidden`, { n1, seen: [...new Set(r.seen)] });
    await page.evaluate(() => RUNNER.renderHome(RUNNER.pack()));
    await L.sleep(200);
    check(await note() === REFUSED[lang], `B1 ${tag}: another home redraw keeps the line`);
    await switchTo(page, OTHER[lang]);
    await L.sleep(300);
    await page.evaluate(() => RUNNER.renderHome(RUNNER.pack()));
    await L.sleep(200);
    check(await note() === REFUSED[OTHER[lang]], `B1 ${tag}: after a switch to ${OTHER[lang]} and a redraw it reads "${REFUSED[OTHER[lang]]}"`);
    // A button pressed: the line is the user's to leave; the next redraw drops it.
    await page.evaluate(() => { const b = [...document.querySelectorAll("[data-pf-choose]")].find(x => x.getClientRects().length); if (b) b.click(); });
    await page.evaluate(() => RUNNER.renderHome(RUNNER.pack()));
    await L.sleep(200);
    check(await note() === null && (await page.evaluate(() => RUNNER.heldNote())) === null, `B1 ${tag}: after a button press the next redraw drops the line`);
    await ctx.close();
  }
}

async function browserChecks() {
  if (!stalePayload) { check(false, "browser: no stale payload to serve"); return; }
  const port = Number(process.env.SCHOLAR_R18_UI_PORT || 5984);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  for (const lang of ["mr", "en"]) {
    const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 390, height: 664 } });
    try {
      for (const vp of [{ width: 360, height: 640 }, { width: 1366, height: 768 }]) await landing(browser, base, lang, vp, errors);
      if (lang === "en") await noLanding(browser, base, errors);
      await signedIn(browser, base, lang, errors);
    } catch (e) { check(false, `browser (${lang}): ran to the end`, String(e.stack || e).slice(0, 600)); } finally { await browser.close(); }
  }
  await new Promise(r => server.close(r));
  const d = path.dirname(pub);
  if (path.basename(pub) === "public" && /^satprep-routes-/.test(path.basename(d))) fs.rmSync(d, { recursive: true, force: true });
  check(errors.length === 0, "browser: no console errors or page errors", errors.slice(0, 8));
}

(async () => {
  nodeChecks();
  if (process.argv[2] !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
