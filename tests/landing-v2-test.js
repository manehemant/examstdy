#!/usr/bin/env node
/*
 * The landing release (2026-11-29): the signed-out exam page's "Prelims 5"
 * (core/landing.js), one-step sign-up (account.js) and the returning visitor.
 * On a Render-like build (tests/route-server.js, LANDING_PORT, default 5672)
 * with the in-browser mock backend; nothing but 127.0.0.1 is requested and no
 * real account is made (test emails @example.com only).
 *
 *   unit       LANDING.order (?q= first, no duplicate, five in all), pool and
 *              pick (the spares stand in for what doesn't fit; a ?q= always
 *              first), place (the sign-up buttons' codes), shortLabel, the
 *              marking (UPSC +2/-2/3, MPSC +2/-1/2 from pack.json), score and
 *              pace maths, verified cut-offs only (newest first), the chart
 *              from the manifest (UPSC 0/8/47/18/27/2 from 2023; MPSC none),
 *              every question-link payload: a teaser of at most 140 characters
 *              that is a strict start of a longer explanation, and no
 *              explanation, hint or why field; the pack check
 *   five       /upsc-pre/ at 1280: the five in order, one tap answers (right
 *              and wrong marked, buttons off), the running UPSC score with the
 *              2025 cut-off pace, the blurred teaser, Next, the score card's
 *              maths (one line on the cut-off); no 18+ or downplaying copy; one
 *              "not affiliated" line; no exam pattern, syllabus, chart or
 *              marketing section (one screen, 2026-12-02); Try again; no page
 *              errors
 *   qorder     ?q= of one of the five: it first, the rest after, no duplicate,
 *              "The question from the ad"; ?q= of another pack question: it
 *              first, five in all; an unknown ?q=: the five, no ad pill
 *   nocutoff   with no cut-offs: the score line only, and a score card without
 *              a cut-off (no "Clearing", no "cut-off", no qualifier count)
 *   leak       signed out: only content-dist/q/<id>.json is fetched (no bank
 *              chunk), the page holds no explanation beyond the teaser, and the
 *              teaser is hidden from screen readers
 *   onescreen  at 360x740 and 1280x800: no sticky bar, no page scroll before
 *              and after the answer, no horizontal scroll; the slim bar's Sign
 *              up on screen (tests/landing-fit-test.js covers every viewport)
 *   mpsc       /mpsc-pre/?q=fnetfx8kfr: the MPSC five, numeric option labels,
 *              "Why 1 is right", MPSC's marking (-0.50), the 2026 Open General
 *              cut-off
 *   signup     one step: no birth year, country or grade on the panel; email
 *              and password -> "Check your email" in 3 button taps from the
 *              landing; the confirmation opens the question answered with its
 *              explanation; the account has no birth year, is not_required,
 *              syncs and gets no birth-year prompt (app or Settings)
 *   google     Google from the landing's sign-up: no year asked, the account
 *              opens on the question, keeps its ad tags (acquisition), syncs
 *   inapp      Instagram's Android browser: no Google button, "Open in Chrome"
 *   minor      an account with an under-18 year already stored keeps the minor
 *              rules: held with family accounts off; not synced and counted as
 *              a minor's browser with them on
 *   returning  a browser that remembers a signed-out account: the landing on
 *              /upsc-pre/?q=, "Sign in to see why", the device's progress set
 *              aside (not readable), and back after signing in again; the
 *              sign-in screen's "Create an account" keeps the question
 *              (tester B2) where the landing can't show
 *   node tests/landing-v2-test.js [scenario...]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.LANDING_PORT || 5672);
const BASE = "http://127.0.0.1:" + PORT + "/";
const PASS = "landing-pass-12";
const Y = new Date().getFullYear();
const UPSC5 = ["hs8k43xuyy", "lenw2y9qap", "q3i6t2e4ed", "ep2k77949a", "qkowxhupfd"];
const MPSC5 = ["fnetfx8kfr", "3n59clj0g2", "yw4j5aqht4", "u5xjkd9ehg", "28gry05u8x"];
const PHONE = { width: 360, height: 740 };
const DESK = { width: 1280, height: 900 };
const UA_IG = "Mozilla/5.0 (Linux; Android 13; Redmi Note 12 Build/TKQ1.221114.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36 Instagram 356.0.0.41.101 Android (33/13; 440dpi; 1080x2400; Xiaomi; Redmi Note 12; tapas; qcom; en_IN; 654321)";
const BAD_WORDS = /18\+|\b18 (and|or) (over|older)\b|adults? only|for adults|early practice|so far:? \d+ of|coming soon|more (are )?being added|not covered|limited coverage|\beasy\b|% of (students|aspirants|candidates)/i;

// The bank item behind an ID (for its explanation), straight from content/.
function bankItem(id) {
  for (const bank of fs.readdirSync(path.join(ROOT, "content"))) {
    const dir = path.join(ROOT, "content", bank);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".jsonl"))) {
      const line = fs.readFileSync(path.join(dir, f), "utf8").split("\n").find(l => l.includes('"id":"' + bank + ":" + id + '"'));
      if (line) return JSON.parse(line);
    }
  }
  return null;
}

const waitPanel = (page, n, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, n).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));
const outbox = (page) => page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => []);
const mockDb = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => { const t = r.result.transaction("kv", "readonly").objectStore("kv").get("db"); t.onsuccess = () => res(t.result || {}); t.onerror = () => res({}); };
}));
const mockEdit = (page, code) => page.evaluate((code) => new Promise((res, rej) => {
  const r = indexedDB.open("satprep-mock", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => {
    const st = r.result.transaction("kv", "readwrite").objectStore("kv");
    const g = st.get("db");
    g.onsuccess = () => { const db = g.result || {}; (new Function("db", code))(db); const p = st.put(db, "db"); p.onsuccess = () => res(true); p.onerror = () => rej(p.error); };
  };
}), code);

async function newPage(ctx, { viewport, ua, hook } = {}) {
  const page = await ctx.newPage();
  const log = L.instrument(page);
  log.requests = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    log.requests.push(u.pathname);
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) return r.abort();
    r.continue();
  });
  if (ua) await page.setUserAgent(ua);
  await page.evaluateOnNewDocument((h) => {
    window.SATPREP_TEST_HOOK = Object.assign({ backend: "mock", paused: false, features: { firstVisit: true } }, h || {});
    window.SATPREP_TEST_HOOK.track = { sink: (e) => { (window.__ev = window.__ev || []).push(e); } };
  }, hook || null);
  await page.setViewport(viewport || DESK);
  return { page, log };
}
async function landed(page, link) {
  await page.goto(BASE + link, { waitUntil: "networkidle0" });
  return page.waitForSelector("#lpCard", { timeout: 30000 }).then(() => true).catch(() => false);
}
const lp = (page) => page.evaluate(() => self.LANDING && self.LANDING.state());
// Element clicks: the page scrolls smoothly after each step, and a click by position could land mid-scroll.
const tap = async (page, k) => { await page.$eval(`#lpCard [data-lp-opt="${k}"]`, b => b.click()); await page.waitForSelector("#lpResult", { timeout: 5000 }); };
const next = async (page) => { const i = (await lp(page)).i; await page.$eval("#lpNext", b => b.click()); await page.waitForFunction((i) => LANDING.state().i === i + 1, { timeout: 5000 }, i); };
const visibleText = (page) => page.evaluate(() => document.getElementById("examHome").innerText);

const scenarios = {};

scenarios.unit = async () => {
  global.self = global;
  require(path.join(ROOT, "core/loader.js"));
  require(path.join(ROOT, "core/exam-packs.js"));
  const LANDING = require(path.join(ROOT, "core/landing.js"));
  const packs = {};
  for (const id of ["upsc-pre", "mpsc-pre"]) {
    require(path.join(ROOT, "packs", id, "pack.js"));
    const json = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8"));
    packs[id] = { id, json };
    let ok = true; try { self.EXAM_PACKS.check(json); } catch (e) { ok = String(e.message); }
    check(ok === true, `unit: ${id} pack.json passes EXAM_PACKS.check with its landing block`, ok);
    check(LANDING.has(packs[id]), `unit: ${id} has a landing`);
  }
  check(JSON.stringify(LANDING.order(UPSC5.map(x => "gs:" + x), null)) === JSON.stringify(UPSC5), "unit: order without ?q=: the five as listed");
  check(JSON.stringify(LANDING.order(UPSC5.map(x => "gs:" + x), "ep2k77949a")) === JSON.stringify(["ep2k77949a", "hs8k43xuyy", "lenw2y9qap", "q3i6t2e4ed", "qkowxhupfd"]), "unit: ?q= of one of the five: it first, then the rest, no duplicate");
  check(JSON.stringify(LANDING.order(UPSC5.map(x => "gs:" + x), "goi6eh9d47")) === JSON.stringify(["goi6eh9d47"].concat(UPSC5.slice(0, 4))), "unit: ?q= of another question: it first, five in all");
  // One screen (2026-12-02): every candidate in order, then the five that fit this screen.
  const spareU = packs["upsc-pre"].json.landing.spare, spareM = packs["mpsc-pre"].json.landing.spare;
  check(Array.isArray(spareU) && spareU.length >= 3 && Array.isArray(spareM) && spareM.length >= 3, "unit: both packs list spares (landing.spare)", { spareU, spareM });
  const P = LANDING.pool(UPSC5.map(x => "gs:" + x), ["gs:aaaa1111", "gs:bbbb2222"], "ep2k77949a");
  check(JSON.stringify(P) === JSON.stringify(["ep2k77949a", "hs8k43xuyy", "lenw2y9qap", "q3i6t2e4ed", "qkowxhupfd", "aaaa1111", "bbbb2222"]), "unit: pool: ?q= first, the five without it, then the spares", P);
  const tooLong = new Set(["lenw2y9qap", "ep2k77949a"]);
  const positions = [];
  const picked = LANDING.pick(P, (id, pos) => { positions.push(pos); return !tooLong.has(id); }, "ep2k77949a");
  check(JSON.stringify(picked) === JSON.stringify(["ep2k77949a", "hs8k43xuyy", "q3i6t2e4ed", "qkowxhupfd", "aaaa1111"]), "unit: pick: the ad's question first even if it doesn't fit, then those that fit in order, a spare for the one that doesn't", picked);
  check(positions[0] === 1, "unit: pick asks about each candidate at its position (the first after the ad's is question 2)", positions);
  const none = LANDING.pick(["a1aa", "b2bb", "c3cc", "d4dd", "e5ee", "f6ff"], () => false, null);
  check(JSON.stringify(none) === JSON.stringify(["a1aa", "b2bb", "c3cc", "d4dd", "e5ee"]), "unit: pick: when none fits, the first five in order (never fewer than five)", none);
  check(LANDING.place("header") === 10 && LANDING.place("score") === 20 && LANDING.place("3") === 3 && LANDING.place("1") === 1 && LANDING.place("6") === null && LANDING.place("x") === null,
    "unit: place: the slim bar 10, the score card 20, the lock on question n: n (1-5)");
  check(LANDING.shortLabel("UPSC Prelims 2024, GS Paper I, Q18", "UPSC") === "Prelims 2024 · GS I · Q18" && LANDING.shortLabel("MPSC Prelims 2022, GS Paper I, Q86", "MPSC") === "Prelims 2022 · GS I · Q86",
    "unit: shortLabel: 'Prelims 2024 · GS I · Q18'", LANDING.shortLabel("UPSC Prelims 2024, GS Paper I, Q18", "UPSC"));
  const su = LANDING.schemeOf(packs["upsc-pre"]), sm = LANDING.schemeOf(packs["mpsc-pre"]);
  check(su.right === 2 && Math.abs(su.wrong - 2 / 3) < 1e-12, "unit: UPSC GS marking +2, -2/3 (exactly a third)", su);
  check(sm.right === 2 && sm.wrong === 0.5, "unit: MPSC Paper I marking +2, -0.5 (the current quarter)", sm);
  const item = (y) => ({ pyq: { exam: "MPSC State Services Prelims", paper: "GS Paper I", year: y } });
  const s19 = LANDING.schemeOfItem(packs["mpsc-pre"], item(2019)), s22 = LANDING.schemeOfItem(packs["mpsc-pre"], item(2022));
  check(Math.abs(s19.wrong - 2 / 3) < 1e-12 && s22.wrong === 0.5 && LANDING.schemeOfItem(packs["upsc-pre"], { pyq: { exam: "UPSC CSE Prelims", paper: "gs1", year: 2020 } }).right === 2,
    "unit: a question's own paper's marking: MPSC 2019 -2/3, 2022 -0.5; UPSC GS +2", { s19, s22 });
  check(LANDING.secondsOf(packs["upsc-pre"]) === 72 && LANDING.secondsOf(packs["mpsc-pre"]) === 72, "unit: 72 seconds a question in both (120 minutes, 100 questions)");
  const ans = [3, 0, 1, 3, 2];
  check(Math.abs(LANDING.score([3, 0, 1, 3, 2], ans, su) - 10) < 1e-9 && Math.abs(LANDING.score([3, 1, 1, 0, 0], ans, su) - (4 - 2 * 2 / 3 - 2 / 3)) < 1e-9 && Math.abs(LANDING.score([0, 1, 2, 0, 0], ans, su) + 10 / 3) < 1e-9,
    "unit: score: 5 right = 10, 2 right 3 wrong = 2.00, 5 wrong = -3.33");
  check(Math.abs(LANDING.score([0, 1], ans, sm) + 1) < 1e-9, "unit: MPSC: 2 wrong = -1.00");
  const cu = LANDING.cutoffsOf(packs["upsc-pre"]), cm = LANDING.cutoffsOf(packs["mpsc-pre"]);
  check(cu[0].year === 2025 && cu[0].marks === 92.66 && cu[0].qualified === 14161 && cu[1].year === 2024 && cu[1].marks === 87.98 && cu.every(c => c.verified === true && /^https:\/\/www\.upsc\.gov\.in\//.test(c.url)),
    "unit: UPSC cut-offs: verified, newest first (2025 92.66, 14,161; then 2024 87.98), official source URLs", cu.slice(0, 2));
  check(cm[0].year === 2026 && cm[0].marks === 98 && cm[0].qualified === 4013 && cm[0].category === "Open General", "unit: MPSC cut-offs: 2026 Open General 98.00, 4,013", cm[0]);
  check(Math.abs(LANDING.pace(1, su, cu[0]) - 0.9266) < 1e-9, "unit: pace on one question = 2 x 92.66/200 = 0.93");
  const fake = { id: "x", json: Object.assign({}, packs["upsc-pre"].json, { landing: Object.assign({}, packs["upsc-pre"].json.landing, { cutoffs: [{ year: 2030, category: "General", marks: 99, outOf: 200, source: "x", verified: false }] }) }) };
  check(LANDING.cutoffsOf(fake).length === 0 && LANDING.cutoffsOf(fake, { unverified: true }).length === 1, "unit: an unverified cut-off never shows");
  // The chart, from the manifests the build wrote.
  const pu = LANDING.pattern(packs["upsc-pre"]), pm = LANDING.pattern(packs["mpsc-pre"]);
  check(!!pu && pu.from === 2023 && JSON.stringify(pu.bars.map(b => [b.label, b.per100])) === JSON.stringify([["2016–21", 0], ["2022", 8], ["2023", 47], ["2024", 18], ["2025", 27], ["2026", 2]]),
    "unit: UPSC chart from the papers: 2016–21 0, 2022 8, 2023 47, 2024 18, 2025 27, 2026 2 (changed in 2023)", pu && pu.bars);
  check(pm === null, "unit: MPSC: no chart ('How many' stays at 0-2 per 100: no clear pattern)", pm);
  // Payloads: a teaser, never an explanation.
  const BC = require(path.join(ROOT, "tools/build-content.js"));
  const dir = path.join(ROOT, "content-dist", "q");
  let n = 0, bad = [], withTeaser = 0;
  for (const f of fs.readdirSync(dir)) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); n++;
    for (const k of ["explanation", "hint", "why", "statementsTrue", "match", "key"]) if (k in j) bad.push(f + ": " + k);
    if (j.teaser) { withTeaser++; if (j.teaser.length > BC.TEASER_MAX) bad.push(f + ": teaser " + j.teaser.length); }
  }
  check(n > 2000 && bad.length === 0 && withTeaser > n * 0.95, `unit: ${n} question-link payloads: teasers of at most ${BC.TEASER_MAX} characters, no explanation, hint, why or key field`, { bad: bad.slice(0, 5), withTeaser });
  // The spares too: the bank's toughest grade, official keys, in the pack, with a teaser.
  for (const [pk, list] of [["upsc-pre", spareU], ["mpsc-pre", spareM]]) for (const full of list) {
    const id = full.split(":")[1], j = JSON.parse(fs.readFileSync(path.join(dir, id + ".json"), "utf8")), it = bankItem(id);
    const pq = (it.provenance && it.provenance.pyq) || {};
    if (!(j.packs.includes(pk) && j.keySource === "official" && it.difficulty.toughness === 4 && it.origin === "pyq" && it.review.status === "approved" && !j.fig)) bad.push("spare " + id);
    // No contested key (owner, 2026-12-02): no dispute note, not marked key_disputed.
    if (pq.dispute || pq.key_disputed || it.key_disputed || /disput/i.test(JSON.stringify(it.provenance || {}))) bad.push("spare " + id + " has a dispute note");
  }
  check(bad.length === 0, "unit: every spare is an approved past-paper question of the toughest grade (4) with an official key, in its pack, no figure, and no dispute note", bad);
  for (const id of UPSC5.concat(MPSC5, spareU.concat(spareM).map(x => x.split(":")[1]))) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, id + ".json"), "utf8")), it = bankItem(id);
    const ex = it.content.en.explanation.replace(/\s+/g, " ").trim();
    if (!(ex.startsWith(j.teaser) && j.teaser.length < ex.length * 0.6 && j.teaser.length >= 60)) bad.push(id);
  }
  check(bad.length === 0, "unit: the ten landing questions' and the spares' teasers are the explanation's first words, well under its length", bad);
  check(BC.teaserOf("One two three four five six") === "One two three" && BC.teaserOf("") === "", "unit: a short explanation gives at most half its words");
};

scenarios.five = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  check(await landed(page, "upsc-pre/"), "five: /upsc-pre/ signed out draws the Prelims 5");
  const st = await lp(page);
  check(JSON.stringify(st.ids) === JSON.stringify(UPSC5) && !st.fromAd, "five: the five in pack order, no ad pill without ?q=", st);
  const head = await page.evaluate(() => ({ h1: document.getElementById("lpTitle").textContent, kicker: !!document.querySelector(".lp-kicker, .lp-sub"),
    top: document.getElementById("lpTop").innerText.replace(/\s+/g, " ").trim(), header: getComputedStyle(document.querySelector("#examHome > .app-header")).display,
    hidden: ["ehPattern", "ehSyllabus", "progressChart"].map(id => { const e = document.getElementById(id); return !e || e.getClientRects().length === 0; }), h1s: document.querySelectorAll("#examHome h1").length - [...document.querySelectorAll("#examHome h1")].filter(h => !h.getClientRects().length).length }));
  check(head.h1 === "The UPSC Prelims 5: how many can you get?" && !head.kicker, "five: Q1's one-line hook (landing.hook), no kicker or sub", head);
  check(head.top === "E ExamStdy 1 of 5 मराठी English Sign up" && head.header === "none", "five: the slim bar (logo, 1 of 5, language switch, Sign up) in place of the page's header", head);
  check(head.hidden.every(Boolean) && head.h1s === 1, "five: no exam pattern, syllabus or progress chart for a visitor; one visible h1", head);
  const label = await page.$eval("#lpLabel", e => ({ text: e.textContent, full: e.getAttribute("aria-label") }));
  check(label.text === "Prelims 2023 · GS I · Q45" && label.full === "UPSC Prelims 2023, GS Paper I, Q45", "five: the source line short (Prelims 2023 · GS I · Q45), in full for screen readers", label);
  // Q1: wrong (B); Q2: right (A); Q3 wrong; Q4 right; Q5 wrong.
  const answers = [3, 0, 1, 3, 2], picks = [1, 0, 0, 3, 0];
  await tap(page, picks[0]);
  const a1 = await page.evaluate(() => ({ dis: [...document.querySelectorAll("#lpCard .lp-opt")].every(b => b.disabled), right: [...document.querySelectorAll("#lpCard .lp-opt")].map(b => b.classList.contains("is-right") ? "R" : b.classList.contains("is-wrong") ? "W" : "-").join(""),
    result: document.getElementById("lpResult").textContent, running: document.getElementById("lpRunning").textContent, lock: document.querySelector(".lp-lockmsg").innerText, why: document.querySelector(".lp-why").textContent,
    blur: getComputedStyle(document.querySelector(".lp-why")).filter, next: document.getElementById("lpNext").textContent, dots: document.querySelector(".lp-dots-text").textContent,
    intent: JSON.parse(document.querySelector(".lp-lockmsg [data-guest-act]").dataset.intent) }));
  check(a1.dis && a1.right === "-W-R" && a1.result === "Not quite. It's D.", "five: one tap answers: B wrong, D right, the buttons off, the result line", a1);
  check(a1.running === "UPSC score: −0.67 of 2 · 2025 cut-off pace: 0.93", "five: the running score with UPSC marking and the 2025 cut-off pace, one line", a1.running);
  check(/🔒/.test(a1.lock) && /Why D is right, and why the others are traps/.test(a1.lock) && /Sign up free to see/.test(a1.lock) && /blur/.test(a1.blur) && a1.why.length > 40, "five: blurred teaser and '🔒 Why D is right, and why the others are traps' with Sign up free", a1);
  check(a1.next === "Next question →" && a1.dots === "1 of 5", "five: 'Next question →', dots 1 of 5", a1);
  check(a1.intent.kind === "question" && a1.intent.exam === "upsc-pre" && a1.intent.q === "hs8k43xuyy" && a1.intent.choice === 1, "five: the sign-up button carries the question and their choice as the intent", a1.intent);
  for (let k = 1; k < 5; k++) { await next(page); await tap(page, picks[k]); }
  const last = await page.$eval("#lpNext", e => e.textContent);
  check(last === "See my score →", "five: after the fifth, 'See my score →'", last);
  const run5 = await page.$eval("#lpRunning", e => e.textContent);
  // 2 right, 3 wrong: 4 - 3 x 2/3 = 2.00; pace on 5 = 10 x 92.66/200 = 4.63.
  check(run5 === "UPSC score: +2.00 of 10 · 2025 cut-off pace: 4.63", "five: after five: +2.00 of 10, pace 4.63", run5);
  await next(page);
  const sc = await page.$eval("#lpScore", e => e.innerText);
  check(/You got 2 of 5: \+2\.00 out of 10 with UPSC's marking\./.test(sc) && /Clearing Prelims 2025 \(General\) took 92\.66 of 200 \(46%\): you're 2\.63 short of that pace on these 5\./.test(sc) &&
    /take the full 2025 paper, timed, with the real marking/.test(sc) && /CSAT must also reach 33%/.test(sc) && !/candidates|in 2024 it was/.test(sc),
    "five: the score card (2 of 5, +2.00 of 10, one line on the 2025 cut-off: 92.66 (46%), 2.63 short; the cut-off note)", sc);
  const dots = await page.evaluate(() => [...document.querySelectorAll(".lp-dot")].map(d => d.classList.contains("is-right") ? "R" : d.classList.contains("is-wrong") ? "W" : "-").join(""));
  check(dots === "WRWRW", "five: dots green and red per answer", dots);
  const all = await visibleText(page);
  check(!BAD_WORDS.test(all), "five: no 18+, downplaying, 'easy' or 'X% of students' copy", (all.match(BAD_WORDS) || [])[0]);
  const foot = await page.$eval("#examHome .app-foot", e => e.innerText);
  const fl = await page.evaluate(() => {
    const f = document.querySelector("#examHome .app-foot"), links = [...f.querySelectorAll(".tm-link")];
    const r = links.map(l => l.getBoundingClientRect());
    return { size: parseFloat(getComputedStyle(f.querySelector(".tm-notice")).fontSize), texts: links.map(l => l.textContent), oneLine: r.length === 2 && Math.abs(r[0].top - r[1].top) < 2, h: Math.round(f.getBoundingClientRect().height) };
  });
  check(fl.size >= 12 && fl.oneLine && JSON.stringify(fl.texts) === '["Privacy notice","Trademarks"]' && fl.h < 60, "five: the footer is one small block at the bottom of the screen: the not-affiliated line, then 'Privacy notice · Trademarks' (one screen, 2026-12-02)", fl);
  check((all.match(/not affiliated/gi) || []).length === 1 && /not affiliated with, endorsed by or connected to the Union Public Service Commission \(UPSC\)/.test(foot), "five: one 'not affiliated' line, in the footer", foot);
  const mk = await page.evaluate(() => ({ mk: document.querySelectorAll(".lp-mk, .lp-feat-card, .lp-bar").length, sticky: !!document.getElementById("lpSticky"), scroll: document.scrollingElement.scrollHeight - innerHeight }));
  check(mk.mk === 0 && !mk.sticky && mk.scroll <= 0, "five: no marketing section and no sticky bar; the score card fits the screen", mk);
  await page.click("[data-lp-again]");
  const again = await lp(page);
  check(again.i === 0 && again.picks.length === 0 && await page.$("#lpCard .lp-opt:not([disabled])"), "five: Try again starts over");
  // All five right: above the pace (compliance B1: no claim beyond these questions).
  for (let k = 0; k < 5; k++) { await tap(page, answers[k]); await next(page); }
  const pass = await page.$eval("#lpScore", e => e.innerText);
  check(/You got 5 of 5: \+10\.00 out of 10/.test(pass) && /you're above that pace on these 5\./.test(pass) && !/among the few|get through\./.test(pass),
    "five: all right: 'you're above that pace on these 5.' (no claim beyond these questions)", pass);
  const ev = await page.evaluate(() => (window.__ev || []).filter(e => e.type === "qlink_answered").length);
  check(ev === 1, "five: the first answer counts once (qlink_answered, a bare count)", ev);
  check(errs(log).length === 0, "five: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.qorder = async (browser) => {
  const ctx = await browser.createBrowserContext();
  for (const [q, want, ad] of [["ep2k77949a", ["ep2k77949a", "hs8k43xuyy", "lenw2y9qap", "q3i6t2e4ed", "qkowxhupfd"], true],
    ["goi6eh9d47", ["goi6eh9d47"].concat(UPSC5.slice(0, 4)), true], ["zzzz0000", UPSC5, false]]) {
    const { page, log } = await newPage(ctx);
    check(await landed(page, "upsc-pre/?q=" + q + "&utm_source=fb"), `qorder ?q=${q}: the landing draws`);
    const st = await lp(page);
    const pill = await page.evaluate(() => !!document.querySelector("#lpCard .lp-pill.is-hot"));
    check(JSON.stringify(st.ids) === JSON.stringify(want) && st.fromAd === ad && pill === ad, `qorder ?q=${q}: order ${want.join(",")}${ad ? ", 'The question from the ad' on #1" : ", no ad pill (not a question of this pack)"}`, st);
    check(errs(log).length === 0, `qorder ?q=${q}: no page errors`, errs(log).slice(0, 3));
    await page.close();
  }
  await ctx.close();
};

scenarios.nocutoff = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  check(await landed(page, "upsc-pre/"), "nocutoff: landing");
  await page.evaluate(() => { const p = EXAM_PACKS.get("upsc-pre"); p.json.landing.cutoffs = []; return LANDING.render(p, null); });
  await page.waitForSelector("#lpCard");
  await tap(page, 3);
  const run = await page.$eval("#lpRunning", e => e.textContent);
  check(run === "UPSC score: +2.00 of 2", "nocutoff: the score line only", run);
  for (let k = 1; k < 5; k++) { await next(page); await tap(page, 0); }
  await next(page);
  const sc = await page.$eval("#lpScore", e => e.innerText);
  check(/You got/.test(sc) && /of the marks\./.test(sc) && !/cut-off|Clearing|candidates|Mains/.test(sc) && /take a full Prelims paper/.test(sc), "nocutoff: a score card with no cut-off, count or source", sc);
  check(errs(log).length === 0, "nocutoff: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.leak = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  check(await landed(page, "upsc-pre/?q=hs8k43xuyy"), "leak: landing");
  for (let k = 0; k < 5; k++) { await tap(page, 0); if (k < 4) await next(page); }
  // r21: the pack's list of link IDs (content-dist/links/<pack>.<hash>.json, IDs only) isn't a bank chunk.
  const chunks = log.requests.filter(p => /^\/content-dist\//.test(p) && !/^\/content-dist\/q\/[a-z0-9]+\.json$/.test(p) && !/^\/content-dist\/links\/[a-z0-9-]+\.[0-9a-f]{12}\.json$/.test(p));
  const qs = log.requests.filter(p => /^\/content-dist\/q\//.test(p));
  check(chunks.length === 0 && qs.length >= 5, "leak: signed out, only content-dist/q/<id>.json is fetched (no bank chunk with explanations)", { chunks: chunks.slice(0, 3), qs: qs.length });
  const html = await page.content();
  const leaks = [];
  for (const id of UPSC5) {
    const ex = bankItem(id).content.en.explanation.replace(/\s+/g, " ").trim();
    const tail = ex.slice(Math.floor(ex.length * 0.6), Math.floor(ex.length * 0.6) + 50);
    if (html.includes(tail)) leaks.push(id);
  }
  const why = await page.$eval(".lp-why", e => ({ hidden: e.getAttribute("aria-hidden"), len: e.textContent.length }));
  check(leaks.length === 0, "leak: no explanation beyond the teaser anywhere in the page", leaks);
  check(why.hidden === "true" && why.len <= 141 + 1, "leak: the teaser is at most 140 characters and hidden from screen readers", why);
  await ctx.close();
};

scenarios.onescreen = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: PHONE });
  check(await landed(page, "upsc-pre/?q=lenw2y9qap"), "onescreen (360): landing");
  const look = (stage) => page.evaluate((stage) => {
    const ih = innerHeight, out = [];
    for (const b of document.querySelectorAll("#lpCard .lp-opt, #lpTop [data-lp-cta], #lpNext")) {
      const r = b.getBoundingClientRect();
      if (r.top < 0 || r.bottom > ih) out.push(stage + " " + (b.dataset.lpOpt || b.id || b.textContent.trim()) + " " + Math.round(r.top) + "-" + Math.round(r.bottom));
    }
    return { out, scroll: document.scrollingElement.scrollHeight - ih, wide: document.documentElement.scrollWidth > innerWidth, sticky: !!document.getElementById("lpSticky") };
  }, stage);
  const before = await look("unanswered");
  check(before.out.length === 0 && before.scroll <= 0 && !before.wide && !before.sticky, "onescreen (360): no sticky bar; before the answer the page doesn't scroll and every option and the slim bar's Sign up are on screen", before);
  await tap(page, 0);
  const after = await look("answered");
  check(after.out.length === 0 && after.scroll <= 0 && !after.wide, "onescreen (360): after the answer too, with Next on screen", after);
  await page.setViewport({ width: 1280, height: 800 });
  await sleep(300);
  const desk = await look("desktop");
  check(desk.out.length === 0 && desk.scroll <= 0 && !desk.wide, "onescreen (1280): the same on a desktop", desk);
  check(errs(log).length === 0, "onescreen: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.mpsc = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  check(await landed(page, "mpsc-pre/?q=fnetfx8kfr&utm_source=fb"), "mpsc: landing");
  const st = await lp(page);
  check(JSON.stringify(st.ids) === JSON.stringify(MPSC5) && st.fromAd, "mpsc: the MPSC five, the ad's question first", st);
  const h = await page.evaluate(() => ({ h1: document.getElementById("lpTitle").textContent,
    letters: [...document.querySelectorAll("#lpCard .lp-opt-letter")].map(e => e.textContent), label: document.getElementById("lpLabel").textContent, full: document.getElementById("lpLabel").getAttribute("aria-label"), pill: document.querySelector("#lpCard .lp-pill").textContent }));
  check(h.h1 === "The MPSC Prelims 5: how many can you get?" && h.letters.join("") === "1234" && h.label === "Prelims 2022 · GS I · Q86" && h.full === "MPSC Prelims 2022, GS Paper I, Q86" && h.pill === "Maharashtra history",
    "mpsc: the hook, numeric labels 1-4, the source line, the subject pill", h);
  await tap(page, 1);
  const a = await page.evaluate(() => ({ r: document.getElementById("lpResult").textContent, run: document.getElementById("lpRunning").textContent, lock: document.querySelector(".lp-lock-text").textContent }));
  check(a.r === "Not quite. It's 1." && a.run === "MPSC score: −0.50 of 2 · 2026 cut-off pace: 0.98" && /Why 1 is right$/.test(a.lock.trim()),
    "mpsc: MPSC marking (-0.50), the 2026 Open General cut-off pace, 'Why 1 is right' (no claim about notes on the other options)", a);
  for (let k = 1; k < 5; k++) { await next(page); await tap(page, 0); }
  await next(page);
  const sc = await page.$eval("#lpScore", e => e.innerText);
  // Each question with its own paper's marking (compliance A2): 2022 Q1 wrong -0.50, 2019 Q2 wrong -2/3, 2023 Q3 right +2, 2020 Q4 wrong -2/3, 2022 Q5 right +2 = +2.17.
  check(/You got 2 of 5: \+2\.17 out of 10 with MPSC's marking/.test(sc) && /Clearing Prelims 2026 \(Open General\) took 98\.00 of 200 \(49%\): you're 2\.73 short of that pace on these 5\./.test(sc),
    "mpsc: each question scored with its own paper's marking (+2.17: the 2019 and 2020 wrong answers cost a third), MPSC's 2026 Open General cut-off in one line", sc);
  const all = await visibleText(page);
  check(!BAD_WORDS.test(all) && (all.match(/not affiliated/gi) || []).length === 1, "mpsc: no 18+ or downplaying copy; one 'not affiliated' line", (all.match(BAD_WORDS) || [])[0]);
  check(errs(log).length === 0, "mpsc: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

// From the ad to "Check your email", counting the taps.
async function signUpFromLanding(page, email, choice) {
  let taps = 0;
  check(await landed(page, "upsc-pre/?q=hs8k43xuyy&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties"), email + ": landing");
  await tap(page, choice); taps++;
  await page.click('.lp-lockmsg [data-guest-act="signup"]'); taps++;
  check(await waitPanel(page, "signup"), email + ": Sign up free to see opens the sign-up panel");
  await page.click('[data-panel="signup"] [name="agree"]'); taps++; // the consent box (2026-12-13)
  await fill(page, "signup", { email, password: PASS });
  await page.click('[data-panel="signup"] button[type=submit]'); taps++;
  check(await waitPanel(page, "check-email"), email + ": 'Check your email'");
  let m = null;
  for (let i = 0; i < 40 && !m; i++) { m = (await outbox(page)).find(x => x.to === email && /Confirm your/.test(x.subject)); if (!m) await sleep(150); }
  return { url: m ? m.links[0].url : null, taps };
}
const answeredQ = (page) => page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfFeedback").hidden, { timeout: 30000 }).then(() => true).catch(() => false);
async function noBirthYearPrompt(page, tag) {
  const seen = await page.evaluate(async () => {
    const vis = (el) => !!el && el.getClientRects().length > 0 && !el.closest("[hidden]");
    const main = [...document.querySelectorAll("body *")].filter(e => vis(e) && e.children.length === 0 && /birth year|year you were born|how old/i.test(e.textContent)).map(e => e.textContent.trim().slice(0, 80));
    document.querySelector("[data-open-settings]") && document.querySelector("[data-open-settings]").click();
    await new Promise(r => setTimeout(r, 500));
    const set = [...document.querySelectorAll("dialog[open] *")].filter(e => vis(e) && e.children.length === 0 && /birth year|year you were born/i.test(e.textContent)).map(e => e.textContent.trim().slice(0, 80));
    const inputs = [...document.querySelectorAll("input, select")].filter(e => vis(e) && /birth|year/i.test(e.name + " " + e.id + " " + (e.getAttribute("aria-label") || ""))).map(e => e.name || e.id);
    for (const d of document.querySelectorAll("dialog[open]")) d.close();
    return { main, set, inputs };
  });
  check(seen.main.length === 0 && seen.set.length === 0 && seen.inputs.length === 0, `${tag}: no birth-year prompt in the app or in Settings`, seen);
}

scenarios.signup = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: PHONE });
  await landed(page, "upsc-pre/?q=hs8k43xuyy");
  await tap(page, 2);
  await page.click('.lp-lockmsg [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  const p = await page.evaluate(() => {
    const f = document.querySelector('[data-panel="signup"]');
    const vis = (el) => el.getClientRects().length > 0;
    return { fields: [...f.querySelectorAll("input, select")].filter(vis).map(e => e.name), buttons: [...f.querySelectorAll("button")].filter(vis).map(b => b.textContent.trim()), text: f.innerText, wide: document.documentElement.scrollWidth > innerWidth };
  });
  check(JSON.stringify(p.fields) === '["agree","email","password"]' && p.buttons.includes("Sign up") && !/birth|country|grade|year/i.test(p.text) && !p.wide && !BAD_WORDS.test(p.text),
    "signup: one step: the consent box, email and password only (no birth year, country or grade), one button, no 18+ copy, no horizontal scroll at 360", p);
  await page.close();
  const { page: pg } = await newPage(ctx, { viewport: PHONE });
  const email = "onestep@example.com";
  const { url, taps } = await signUpFromLanding(pg, email, 2);
  check(taps === 4, `signup: from the ad's question to "Check your email" in ${taps} button taps (answer, Sign up free to see, the consent box, Sign up) plus typing the email and password`, taps);
  check(!!url && /[?&]q=hs8k43xuyy/.test(url) && /[?&]qa=2/.test(url), "signup: the confirmation link carries the question and their choice", url);
  await pg.goto(url, { waitUntil: "load" });
  check(await waitPanel(pg, "app", 30000), "signup: confirmed, signed in");
  check(await answeredQ(pg), "signup: the question opens answered with its explanation");
  const fb = await pg.$eval("#pfFeedback", e => e.innerText);
  check(fb.length > 80 && /Not quite/.test(fb), "signup: their C wrong, with the explanation", fb.slice(0, 120));
  const db = await mockDb(pg);
  const uid = Object.keys(db.users).find(k => db.users[k].email === email);
  const prof = db.profiles[uid];
  check(prof.birthYear === null && prof.country === null && prof.consentStatus === "not_required", "signup: the account has no birth year or country and is a normal account (not_required)", prof);
  await pg.evaluate(() => SATPREP_ACCOUNT.engine && SATPREP_ACCOUNT.engine.syncNow());
  await sleep(500);
  const db2 = await mockDb(pg);
  check(Object.keys((db2.progress || {})[uid] || {}).length > 0, "signup: it syncs (its progress reached the server)", Object.keys((db2.progress || {})[uid] || {}));
  const ex = await pg.evaluate(() => SATPREP_ACCOUNT.examRequester());
  check(ex.kind === "adult", "signup: exam requests can email it like any account", ex);
  await noBirthYearPrompt(pg, "signup");
  check(errs(log).length === 0, "signup: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.google = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  check(await landed(page, "upsc-pre/?q=hs8k43xuyy&utm_source=fb&utm_campaign=upsc-pyq&utm_content=dynasties"), "google: landing");
  await tap(page, 3);
  await page.click('.lp-lockmsg [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  await page.click('[data-panel="signup"] [data-act="google"]');
  check(await waitPanel(page, "google-mock"), "google: Google goes straight on (no birth year or country first)");
  await fill(page, "google-mock", { email: "g-onestep@example.com" });
  await page.click('[data-panel="google-mock"] button[type=submit]');
  check(await waitPanel(page, "app", 30000), "google: signed in; no 'Finish setting up'");
  check(await answeredQ(page), "google: the question opens answered (D right) with its explanation");
  await sleep(800);
  const db = await mockDb(page);
  const uid = Object.keys(db.users).find(k => db.users[k].email === "g-onestep@example.com");
  const p = db.profiles[uid];
  check(p.birthYear === null && p.consentStatus === "not_required" && p.acqSource === "facebook" && p.acqCampaign === "upsc-pyq" && p.acqContent === "dynasties", "google: no birth year, not_required, the ad's tags kept (acquisition; fb is saved as facebook)", p);
  await noBirthYearPrompt(page, "google");
  check(errs(log).length === 0, "google: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.inapp = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx, { viewport: PHONE, ua: UA_IG });
  check(await landed(page, "upsc-pre/?q=hs8k43xuyy"), "inapp: landing in Instagram's browser");
  await tap(page, 0);
  await page.click('.lp-lockmsg [data-guest-act="signup"]');
  await waitPanel(page, "signup");
  const s = await page.evaluate(() => {
    const p = document.querySelector('[data-panel="signup"]'), vis = (el) => !!el && !el.closest("[hidden]") && el.getClientRects().length > 0;
    return { google: [...p.querySelectorAll('[data-act="google"], [data-gis]')].some(vis), help: vis(p.querySelector("[data-inapp-help]")) ? p.querySelector("[data-inapp-help]").innerText : "",
      gis: !!document.querySelector('script[src*="accounts.google.com"]'), fields: [...p.querySelectorAll("input, select")].filter(vis).map(e => e.name) };
  });
  check(!s.google && !s.gis && /Open in Chrome to use Google/.test(s.help) && JSON.stringify(s.fields) === '["agree","email","password"]', "inapp: no Google button or script; 'Open in Chrome to use Google'; the consent box, email and password only", s);
  check(errs(log).length === 0, "inapp: no page errors", errs(log).slice(0, 3));
  await ctx.close();
};

scenarios.minor = async (browser) => {
  for (const mode of ["off", "on"]) {
    const ctx = await browser.createBrowserContext();
    const hook = mode === "off" ? { features: { firstVisit: true, minorAccounts: false } } : null;
    const { page, log } = await newPage(ctx, { hook });
    await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
    await page.waitForSelector("#lpCard", { timeout: 30000 });
    // An account made before, with an under-18 year stored.
    await page.evaluate(() => SATPREP_ACCOUNT.backend.signInWithGoogle({ email: "teen-stored@example.com" }));
    await mockEdit(page, `for (const id of Object.keys(db.users)) if (db.users[id].email === "teen-stored@example.com") db.profiles[id].birthYear = new Date().getFullYear() - 15;`);
    await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
    if (mode === "off") {
      check(await waitPanel(page, "hold"), "minor (family accounts off): an account with an under-18 year stored is held (the hold panel), as before");
    } else {
      await waitPanel(page, "app", 30000);
      const r = await page.evaluate(() => ({ minor: SATPREP_ACCOUNT.minorHere(), adult: SATPREP_ACCOUNT.adultHere(), ex: SATPREP_ACCOUNT.examRequester().kind, track: TRACK.blocked() }));
      check(r.minor === true && r.adult === false && r.ex !== "adult" && r.track === "minor", "minor (family accounts on): the under-18 year keeps its rules (a minor's browser: nothing counted, no emails)", r);
    }
    check(errs(log).length === 0, `minor (${mode}): no page errors`, errs(log).slice(0, 3));
    await ctx.close();
  }
};

scenarios.returning = async (browser) => {
  const ctx = await browser.createBrowserContext();
  const { page, log } = await newPage(ctx);
  const email = "returning@example.com";
  // An account that practised on this browser, then its session ended (signed out elsewhere, expired).
  await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
  await page.waitForSelector("#lpCard", { timeout: 30000 });
  await page.evaluate((e) => SATPREP_ACCOUNT.backend.signInWithGoogle({ email: e }), email);
  await page.goto(BASE + "upsc-pre/", { waitUntil: "networkidle0" });
  check(await waitPanel(page, "app", 30000), "returning: the account opens");
  const uid = await page.evaluate(() => SATPREP_ACCOUNT.user().id);
  await page.evaluate(() => { localStorage.setItem("xp.upsc-pre.scores", JSON.stringify({ "2026-11-28": { gs1: 120 } })); });
  const owned = await page.evaluate(() => ({ owner: localStorage.getItem("satprep:owner"), scores: localStorage.getItem("xp.upsc-pre.scores") }));
  await page.evaluate(() => SATPREP_ACCOUNT.backend.signOut());   // the session only: the browser still remembers the account
  // The ad click.
  check(await landed(page, "upsc-pre/?q=hs8k43xuyy&utm_source=fb"), "returning: a remembered, signed-out browser gets the landing (not the sign-in screen)", owned);
  const r = await page.evaluate(() => ({ auth: !document.getElementById("authScreen").hidden, scores: localStorage.getItem("xp.upsc-pre.scores"), owner: localStorage.getItem("satprep:owner"),
    stash: Object.keys(localStorage).filter(k => k.startsWith("satprep:stash:")), top: document.getElementById("lpTop").innerText, account: !!localStorage.getItem("satprep:account") }));
  check(!r.auth && r.scores === null && r.owner === "-" && r.stash.includes("satprep:stash:" + uid) && r.account, "returning: the device's progress is set aside (not readable on the page), the account still remembered", r);
  check(/Sign in/.test(r.top) && !/Sign up/.test(r.top), "returning: the slim bar's one button reads 'Sign in'", r.top);
  await tap(page, 1);
  const lock = await page.$eval(".lp-lockmsg", e => e.innerText);
  check(/Sign in to see why/.test(lock) && /Sign up/.test(lock), "returning: the teaser's CTA reads 'Sign in to see why' (plus Sign up)", lock);
  await page.click('.lp-lockmsg [data-guest-act="signin"]');
  check(await waitPanel(page, "signin"), "returning: Sign in to see why opens sign-in");
  const intent = await page.evaluate(() => EXAMSTDY_INTENT.peek());
  check(intent && intent.kind === "question" && intent.q === "hs8k43xuyy" && intent.choice === 1, "returning: the question and their choice are the intent", intent);
  await page.click('[data-panel="signin"] [data-act="google"]');
  await waitPanel(page, "google-mock");
  await fill(page, "google-mock", { email });
  await page.click('[data-panel="google-mock"] button[type=submit]');
  check(await waitPanel(page, "app", 30000), "returning: signed in again");
  check(await answeredQ(page), "returning: the question opens answered");
  const back = await page.evaluate(() => localStorage.getItem("xp.upsc-pre.scores"));
  check(!!back && /gs1/.test(back), "returning: the set-aside progress is back for its own account", back);
  check(errs(log).length === 0, "returning: no page errors", errs(log).slice(0, 3));
  await ctx.close();
  // B2: where the landing can't show (progress from before accounts: no owner tag), the
  // sign-in screen's "Create an account" keeps the question link's question.
  const c2 = await browser.createBrowserContext();
  const { page: p2, log: l2 } = await newPage(c2);
  await p2.goto(BASE + "privacy.html", { waitUntil: "load" });
  await p2.evaluate(() => { localStorage.setItem("sat-prep-history", JSON.stringify([{ d: 1 }])); localStorage.setItem("satprep:account", JSON.stringify({ id: "mock-old", email: "old@example.com" })); });
  await p2.goto(BASE + "upsc-pre/?q=hs8k43xuyy", { waitUntil: "networkidle0" });
  check(await waitPanel(p2, "signin"), "returning (B2): progress from before accounts keeps the sign-in screen (nobody's data shown)");
  check(await p2.evaluate(() => localStorage.getItem("sat-prep-history") !== null), "returning (B2): and leaves that progress alone");
  await p2.click('[data-panel="signin"] [data-go="signup"]');
  await waitPanel(p2, "signup");
  const i2 = await p2.evaluate(() => EXAMSTDY_INTENT.peek());
  check(i2 && i2.kind === "question" && i2.exam === "upsc-pre" && i2.q === "hs8k43xuyy", "returning (B2): 'Create an account' keeps the question link's question as the intent", i2);
  check(errs(l2).length === 0, "returning (B2): no page errors", errs(l2).slice(0, 3));
  await c2.close();
};

(async () => {
  const want = process.argv.slice(2);
  const run = want.length ? want : Object.keys(scenarios);
  let server = null;
  if (run.some(n => n !== "unit")) { const PUB = RS.build(); ({ server } = await RS.start({ port: PORT, dir: PUB })); }
  try {
    for (const name of run) {
      if (!scenarios[name]) { check(false, "unknown scenario " + name); continue; }
      console.log("\n== " + name);
      if (name === "unit") { try { await scenarios.unit(); } catch (e) { check(false, "unit crashed", String(e && e.stack || e).slice(0, 600)); } continue; }
      const { browser } = await L.launch({ exam: null, autologin: false });
      try { await scenarios[name](browser); } catch (e) { check(false, name + " crashed", String(e && e.stack || e).slice(0, 600)); }
      finally { await browser.close(); }
    }
  } finally { if (server) server.close(); }
  process.exit(L.summary() ? 1 : 0);
})();
