#!/usr/bin/env node
/*
 * Question links (core/qlink.js, owner 2026-11-22: "Yes, build it and
 * deploy"): /<exam>/?q=<id> opens on that past-paper question. On a
 * Render-like build (tests/route-server.js, QLINK_PORT, default 5641) with the
 * in-browser mock; nothing but 127.0.0.1 is requested.
 *
 *   unit       tools/build-content.js linkPayload's allow-list (pyq only; not
 *              dropped, disputed, outdated, graded, in a set; four options; a
 *              single-option key, carried as "answer" since 2026-11-27; never
 *              an explanation, hint, why or other key field) and every built
 *              content-dist/q/ file; gs:goi6eh9d47's payload in the chunk's
 *              shipped option order; QLINK.param; core/intent.js's
 *              { kind: "question" } (strict q and choice, TTL, the email copy)
 *   guest      signed out on /upsc-pre/?q=goi6eh9d47 (1280 and 360 wide): the
 *              label "UPSC Prelims 2024, GS Paper I, Q6", the stem and four
 *              options, large; a tap marks the option and reveals nothing; the
 *              sign-up card with the intent; the question FIRST on the page,
 *              then the sign-up card, the exam's heading, pattern and syllabus;
 *              a tap ANSWERS it once (their option right or wrong, the key
 *              marked, a result line; release 2026-11-27); no other question,
 *              no timer; no explanation, hint or notes in the DOM or in any
 *              response the page received, and no question chunk fetched
 *   fallback   unknown, malformed, retired, disputed, outdated, original
 *              (non-past-paper), in-a-set IDs, and an exam the item isn't in:
 *              the usual exam page and its sign-up card, no question
 *   email      tap A, Sign up, confirm in a NEW TAB (the forEmail copy): UPSC
 *              opens with the question answered: A wrong, B (the key) right,
 *              the explanation and per-option notes; "Practise more UPSC
 *              Prelims past papers" leads to the past-paper card; the answer is
 *              recorded (seen, weak spots, daily count), the intent used once,
 *              ?q= gone from the address
 *   signin     no tap, the header's Sign in, password sign-in: revealed
 *              (the key and explanation, no verdict, nothing recorded)
 *   visit      signed in, the link itself: the question to answer, then marked
 * (With SATPREP_TEST_HOOK.noLanding: the card a pack without a landing gets;
 * UPSC's signed-out page is the landing, tests/landing-v2-test.js.)
 *   node tests/question-link-test.js [scenario...]
 */
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const RS = require("./route-server");
const { check, info, sleep } = L;
const PORT = Number(process.env.QLINK_PORT || 5641);
const BASE = "http://127.0.0.1:" + PORT + "/";
const Y = new Date().getFullYear();
const PASS = "qlink-pass-1";
const ID = "goi6eh9d47", FULL = "gs:" + ID, LINK = "upsc-pre/?q=" + ID;
const LABEL = "UPSC Prelims 2024, GS Paper I, Q6";
// From the item's explanation, hint and why (content/gs/pyq-upsc-2024.jsonl): none may reach a signed-out page.
// Words of the explanation (past its teaser), the hint and the notes. The payload's teaser (landing release,
// 2026-11-29: the explanation's first 140 characters, shown blurred) holds "Kaithi", so that word isn't one.
const SECRETS = ["Kursela", "Locate each confluence town", "plains-fed", "Hajipur"];
// keySource (official, provisional or solved: whose key, compliance F3) is allowed since 2026-11-27; the raw key_source is not.
const KEY_FIELDS = /"(correct|key|explanation|hint|why|statementsTrue|match|answers|key_source|key_disputed)"\s*:/;

const waitPanel = (page, name, timeout = 20000) => page.waitForFunction((n) => {
  const auth = document.getElementById("authScreen");
  if (!auth) return false;
  if (n === "app") return auth.hidden && !document.getElementById("appMain").hidden && !!self.WORKSPACE;
  const p = document.querySelector(`#authScreen [data-panel="${n}"]`);
  return !auth.hidden && p && !p.hidden;
}, { timeout }, name).then(() => true).catch(() => false);
const fill = async (page, panel, values) => {
  for (const [name, v] of Object.entries(values)) {
    await page.$eval(`[data-panel="${panel}"] [name="${name}"]`, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(v));
  }
};
const submit = (page, panel) => page.click(`[data-panel="${panel}"] button[type=submit]`);
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email|ERR_FAILED|net::|404/.test(c)));

async function newPage(browser, viewport) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  log.blocked = []; log.bodies = [];
  await page.setRequestInterception(true);
  page.on("request", r => {
    const u = new URL(r.url());
    if (u.hostname !== "127.0.0.1" && !/^(data|blob):/.test(u.protocol)) { log.blocked.push(r.url()); return r.abort(); }
    r.continue();
  });
  // Every response body the page receives (text only), to look for the key in any of them.
  page.on("response", async (res) => {
    const u = res.url();
    if (!u.startsWith(BASE)) return;
    const type = (res.headers()["content-type"] || "");
    if (!/json|javascript|html|text/.test(type)) return;
    try { log.bodies.push({ url: u, body: await res.text() }); } catch (_) {}
  });
  page._dialogAction = "accept";
  // noLanding: the plain question-link card a pack without a landing gets (UPSC and MPSC have one,
  // core/landing.js, tests/landing-v2-test.js), so this suite still covers core/qlink.js's card.
  await page.evaluateOnNewDocument((h) => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, h); }, { backend: "mock", paused: false, features: { firstVisit: true }, noLanding: true });
  await page.setViewport(viewport || { width: 1280, height: 900 });
  return { page, log };
}
async function fresh() {
  const { browser } = await L.launch({ exam: null, autologin: false });
  return browser;
}
const guestCard = (page) => page.waitForFunction(() => document.getElementById("qlCard") || document.getElementById("pfGuest"), { timeout: 30000 }).then(() => true).catch(() => false);
async function signUp(browser, page, email, { newTab = false } = {}) {
  // One step (landing release, 2026-11-29): email and password.
  check(await waitPanel(page, "signup"), `${email}: the sign-up form`);
  await fill(page, "signup", { email, password: PASS });
  await submit(page, "signup");
  check(await waitPanel(page, "check-email"), `${email}: "check your email"`);
  let url = null;
  for (let i = 0; i < 40 && !url; i++) {
    const m = (await page.evaluate(() => SATPREP_ACCOUNT.backend.outbox()).catch(() => [])).find(x => x.to === email && /Confirm your/.test(x.subject));
    if (m) url = m.links[0].url; else await sleep(150);
  }
  check(!!url, `${email}: the confirmation email`);
  let p = page, log = null;
  if (newTab) { const n = await newPage(browser); p = n.page; log = n.log; }
  await p.goto(url, { waitUntil: "load" });
  check(await waitPanel(p, "app", 30000), `${email}: signed in${newTab ? " (confirmed in a new tab)" : ""}`);
  return { page: p, log };
}
// The one-question set on show, as the student sees it.
const quiz = (page) => page.evaluate(() => {
  const s = window.RUNNER && RUNNER.state();
  const opts = [...document.querySelectorAll("#pfOptions .option")].map(b => ({ correct: b.classList.contains("correct"), wrong: b.classList.contains("wrong"), disabled: b.disabled }));
  const fb = document.getElementById("pfFeedback");
  return { on: !document.getElementById("pfQuiz").hidden, link: !!(s && s.spec.link), ids: s ? s.questions.map(q => q._id) : [], opts,
    feedback: fb && !fb.hidden ? fb.innerText : "", title: (document.getElementById("pfFeedbackTitle") || {}).textContent || "",
    next: (document.getElementById("pfNext") || {}).textContent || "", nextShown: !document.getElementById("pfNext").hidden,
    submitShown: !document.getElementById("pfSubmit").hidden, stem: (document.getElementById("pfQText") || {}).innerText || "", path: location.pathname + location.search };
});

const scenarios = {};
const SRV = { requests: [], dir: "" };   // the server's request log and its public/ folder

scenarios.unit = async () => {
  const BC = require("../tools/build-content.js");
  const base = () => ({ id: "gs:abcdefghij", rev: 2, origin: "pyq", qtype: "mcq-single", set: null, fig: null, math: "none",
    content: { en: { stem: "Which one?", options: ["w", "x", "y", "z"], explanation: "Because SECRET-E.", hint: "SECRET-H", why: ["SECRET-W", "", "", ""] } },
    key: { correct: [1] }, provenance: { pyq: { exam: "UPSC CSE Prelims", year: 2024, paper: "gs1", question_number: 6, key_source: "official" }, validUntil: null } });
  const ok = BC.linkPayload(base(), ["upsc-pre"]);
  check(!!ok && ok.id === "gs:abcdefghij" && ok.stem === "Which one?" && ok.options.length === 4 && ok.pyq.n === 6 && ok.packs[0] === "upsc-pre",
    "unit: a past-paper item gets a payload (stem, options, source, packs)", ok);
  check(!!ok && !KEY_FIELDS.test(JSON.stringify(ok)) && !/SECRET/.test(JSON.stringify(ok)), "unit: the payload has no explanation, hint, why or key field other than answer", ok);
  check(!!ok && ok.answer === 1, "unit: the payload carries the answer (key.correct[0], shipped order)", ok && ok.answer);
  // Whose key (compliance F3): official and official-copy -> official, official-provisional -> provisional, solved -> solved.
  const ksOf = (k) => { const b = base(); b.provenance.pyq.key_source = k; return (BC.linkPayload(b, ["upsc-pre"]) || {}).keySource; };
  check(ok.keySource === "official" && ksOf("official-copy") === "official" && ksOf("official-provisional") === "provisional" && ksOf("solved") === "solved",
    "unit: the payload says whose key it is (official, provisional or solved)", [ok.keySource, ksOf("official-copy"), ksOf("official-provisional"), ksOf("solved")]);
  for (const [why, key] of [["a two-option key", { correct: [0, 2] }], ["no key", null], ["a key out of range", { correct: [4] }], ["a non-integer key", { correct: ["1"] }]]) {
    const b = base(); b.key = key;
    check(BC.linkPayload(b, ["upsc-pre"]) === null, `unit: no payload with ${why}`);
  }
  const st = Object.assign(base(), { qtype: "statement-count" });
  st.content.en.statements = ["s1", "s2"]; st.key = { correct: [0], statementsTrue: [1] };
  const sp = BC.linkPayload(st, ["upsc-pre"]);
  check(!!sp && Array.isArray(sp.statements) && !("statementsTrue" in sp) && !KEY_FIELDS.test(JSON.stringify(sp)), "unit: statement-count keeps its statements, never which hold", sp);
  const no = {
    "original (not a past paper)": Object.assign(base(), { origin: "original" }),
    "dropped": (() => { const b = base(); b.provenance.pyq.dropped = true; return b; })(),
    "key disputed": (() => { const b = base(); b.provenance.pyq.key_disputed = true; return b; })(),
    "outdated (validUntil)": (() => { const b = base(); b.provenance.validUntil = "2025-01-01"; return b; })(),
    "graded option marks": (() => { const b = base(); b.provenance.pyq.optionMarks = [2.5, 1.5, 0, 0]; return b; })(),
    "in a set": Object.assign(base(), { set: "csat:passage1" }),
    "numeric": Object.assign(base(), { qtype: "numeric" }),
    "three options": (() => { const b = base(); b.content.en.options = ["a", "b", "c"]; return b; })(),
    "no pack takes it": "nopack",
  };
  for (const [why, it] of Object.entries(no)) check((it === "nopack" ? BC.linkPayload(base(), []) : BC.linkPayload(it, ["upsc-pre"])) === null, `unit: no payload when ${why}`);

  // The built files.
  const dir = path.join(L.ROOT, "content-dist", "q");
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".json"));
  let leaks = [], shape = [];
  for (const f of files) {
    const text = fs.readFileSync(path.join(dir, f), "utf8"), j = JSON.parse(text);
    if (KEY_FIELDS.test(text)) leaks.push(f);
    if (j.kind !== "question-link" || j.id.slice(j.id.indexOf(":") + 1) + ".json" !== f || j.options.length !== 4 || !j.pyq || !j.packs.length) shape.push(f);
  }
  check(files.length > 1000 && !leaks.length && !shape.length, `unit: ${files.length} built question-link files, none with a key field, each named by its ID`, { leaks: leaks.slice(0, 5), shape: shape.slice(0, 5) });
  for (const [id, why] of [["mjumm403cy", "retired"], ["m6s1onwbo1", "disputed"], ["jib073w8dg", "outdated"], ["038lzlqhd0", "original"], ["j53w3frekj", "in a set"]]) {
    check(!fs.existsSync(path.join(dir, id + ".json")), `unit: no file for a ${why} item (${id})`);
  }
  // gs:goi6eh9d47 in the shipped chunk's order (the choice index the intent carries is the chunk's).
  const p = JSON.parse(fs.readFileSync(path.join(dir, ID + ".json"), "utf8"));
  const m = JSON.parse(fs.readFileSync(path.join(L.ROOT, "packs", "upsc-pre", "manifest.json"), "utf8"));
  const idx = JSON.parse(fs.readFileSync(path.join(L.ROOT, "content-dist", m.banks.gs.ids.file), "utf8"));
  const chapter = Object.keys(idx.chunks).find(c => idx.chunks[c].includes(ID));
  const chunk = JSON.parse(fs.readFileSync(path.join(L.ROOT, "content-dist", m.chunks.find(c => c.id === chapter).file), "utf8"));
  const row = chunk.questions.find(r => r.id === FULL);
  check(!!row && JSON.stringify(row.o.map(i => chunk.strings[i])) === JSON.stringify(p.options) && row.q !== undefined && chunk.strings[row.q] === p.stem,
    "unit: gs:goi6eh9d47's payload has the chunk's stem and options in shipped order", { payload: p.options, chunk: row && row.o.map(i => chunk.strings[i]) });
  check(row && row.c === 1 && p.options[1] === "Gomati – Ghaghara – Gandak – Kosi" && p.answer === 1, "unit: its answer (option B, Gomati – Ghaghara – Gandak – Kosi) is the chunk's key", { chunk: row && row.c, payload: p.answer });
  // Every built payload's answer is its chunk's key, in the shipped order.
  {
    const rows = new Map();
    for (const pk of ["upsc-pre", "mpsc-pre", "msse-4", "msse-7"]) {
      const mf = JSON.parse(fs.readFileSync(path.join(L.ROOT, "packs", pk, "manifest.json"), "utf8"));
      for (const c of mf.chunks) { const ch = JSON.parse(fs.readFileSync(path.join(L.ROOT, "content-dist", c.file), "utf8")); for (const r of ch.questions) rows.set(r.id, { c: r.c, o: (r.o || []).map(i => ch.strings[i]) }); }
    }
    const bad = files.filter(f => { const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); const r = rows.get(j.id); return !r || r.c !== j.answer || JSON.stringify(r.o) !== JSON.stringify(j.options); });
    check(!bad.length, `unit: all ${files.length} payloads' answers are their chunk's key, options in the same order`, bad.slice(0, 5));
    for (const [id, ans] of [["hs8k43xuyy", 3], ["fnetfx8kfr", 0]]) {
      const j = JSON.parse(fs.readFileSync(path.join(dir, id + ".json"), "utf8"));
      check(j.answer === ans, `unit: the ad's question ${j.id} carries answer ${"ABCD"[ans]} (${j.options[ans]})`, j.answer);
    }
  }
  check(p.packs.includes("upsc-pre") && p.pyq.exam === "UPSC CSE Prelims" && p.pyq.year === 2024 && p.pyq.paper === "gs1" && p.pyq.n === 6, "unit: its source is UPSC CSE Prelims 2024, gs1, Q6", p.pyq);

  // QLINK.param (node: no document).
  const Q = require("../core/qlink.js");
  check(Q.param("?q=" + ID) === ID && Q.param("?utm_source=fb&q=" + ID) === ID, "unit: ?q= is read (with other parameters too)");
  check([Q.param(""), Q.param("?q="), Q.param("?q=../x"), Q.param("?q=GOI6EH9D47"), Q.param("?q=gs:" + ID), Q.param("?q=" + "a".repeat(30)), Q.param("?q=a<b")].every(x => x === null), "unit: a malformed ?q= is ignored");

  // core/intent.js in a page.
  const browser = await fresh();
  try {
    const { page } = await newPage(browser);
    await page.goto(BASE + "privacy.html", { waitUntil: "load" });
    await page.addScriptTag({ url: BASE + "core/intent.js" });
    const r = await page.evaluate((id) => {
      const I = EXAMSTDY_INTENT, out = {};
      I.clear();
      out.bad = [{ kind: "question", exam: "upsc-pre", q: "../x" }, { kind: "question", exam: "UPSC", q: id }, { kind: "question", exam: "upsc-pre", q: id, choice: 4 },
        { kind: "question", exam: "upsc-pre", q: id, choice: "1" }, { kind: "question", exam: "upsc-pre", q: id, choice: 1.5 }, { kind: "question", exam: "upsc-pre" }].map(x => I.save(x));
      out.none = I.save({ kind: "question", exam: "upsc-pre", q: id });
      out.saved = I.save({ kind: "question", exam: "upsc-pre", q: id, choice: 2, extra: "x" });
      out.peek = I.peek();
      I.forEmail("Q@Example.com");
      sessionStorage.removeItem(I.KEY);
      out.other = I.take("someone@example.com");
      I.save({ kind: "question", exam: "upsc-pre", q: id, choice: 0 }); I.forEmail("q@example.com"); sessionStorage.removeItem(I.KEY);
      out.mine = I.take("q@example.com");
      out.once = I.take("q@example.com");
      sessionStorage.setItem(I.KEY, JSON.stringify({ kind: "question", exam: "upsc-pre", q: id, choice: 1, at: Date.now() - I.TTL_MS - 1000 }));
      out.old = I.take("q@example.com");
      return out;
    }, ID);
    check(r.bad.every(x => x === null), "unit: malformed question intents aren't saved (q, exam, choice 4, \"1\", 1.5, no q)", r.bad);
    check(r.none && r.none.choice === null && r.saved && r.saved.choice === 2 && !("extra" in r.saved) && r.peek && r.peek.kind === "question" && r.peek.q === ID,
      "unit: a question intent with choice 0-3 or null, nothing else kept", r);
    check(r.other === null && r.mine && r.mine.kind === "question" && r.mine.choice === 0 && r.once === null && r.old === null,
      "unit: the email-tied copy goes only to that email, once; an expired one is dropped", r);
  } finally { await browser.close(); }
};

// Looks at a signed-out page: the card, what it reveals, what was fetched.
async function guestLook(page) {
  return page.evaluate((secrets) => {
    const card = document.getElementById("qlCard"), su = document.getElementById("qlSignup");
    const vis = (el) => !!el && el.getClientRects().length > 0;
    const fs = (sel) => { const e = document.querySelector(sel); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; };
    const html = document.documentElement.outerHTML;
    return {
      label: card ? card.querySelector("#qlLabel").textContent : null,
      stem: card ? card.querySelector(".ql-stem").innerText : "",
      opts: card ? [...card.querySelectorAll("[data-ql-opt]")].map(b => ({ text: b.querySelector(".ql-opt-text").textContent, pressed: b.getAttribute("aria-pressed"), cls: b.className })) : [],
      signup: su ? { text: su.innerText, up: su.querySelector('[data-guest-act="signup"]') && su.querySelector('[data-guest-act="signup"]').dataset.intent, in: su.querySelector('[data-guest-act="signin"]') && su.querySelector('[data-guest-act="signin"]').dataset.intent } : null,
      picked: (document.getElementById("qlPicked") || {}).textContent || "",
      pattern: vis(document.getElementById("ehPattern")), syllabus: vis(document.getElementById("ehSyllabus")),
      order: card && su ? card.getBoundingClientRect().top < su.getBoundingClientRect().top && su.getBoundingClientRect().top < document.getElementById("ehPattern").getBoundingClientRect().top : false,
      first: card ? [document.getElementById("ehTitle"), document.getElementById("ehChartSlot"), document.getElementById("ehPattern"), document.getElementById("ehSyllabus")]
        .every(el => !vis(el) || card.getBoundingClientRect().top < el.getBoundingClientRect().top) && su.getBoundingClientRect().top < document.getElementById("ehTitle").getBoundingClientRect().top : false,
      right: card ? [...card.querySelectorAll(".ql-opt.is-right")].map(b => Number(b.dataset.qlOpt)) : [],
      wrong: card ? [...card.querySelectorAll(".ql-opt.is-wrong")].map(b => Number(b.dataset.qlOpt)) : [],
      result: (document.getElementById("qlPicked") || {}).className || "",
      size: { label: fs("#qlLabel"), stem: fs(".ql-stem"), opt: fs(".ql-opt"), signup: fs("#qlSignupTitle") },
      leaks: secrets.filter(s => html.includes(s)),
      verdict: [...document.querySelectorAll("#qlCard .correct, #qlCard .wrong, #ehPractice .feedback")].length,
      words: /official answer key|\beasy\b|beginner|free questions?|18\+|adults? only|not affiliated|early practice/i.exec(document.getElementById("ehPractice").innerText),
      quiz: !document.getElementById("pfQuiz").hidden || !!(window.RUNNER && RUNNER.state()), timer: vis(document.getElementById("pfTimer")) && !document.getElementById("pfQuiz").hidden,
      others: document.querySelectorAll("#ehPractice .option, #ehPractice [data-pf-auto], #ehPractice [data-pf-start]").length,
      scroll: document.documentElement.scrollWidth <= innerWidth,
      guest: document.body.dataset.guest || null,
    };
  }, SECRETS);
}

scenarios.guest = async () => {
  const browser = await fresh();
  try {
    for (const vp of [{ width: 1280, height: 900 }, { width: 360, height: 780 }]) {
      const tag = vp.width + "px";
      // A fresh profile each time (no service worker from the last visit): what a first visit fetches.
      const ctx = await browser.createBrowserContext();
      const { page, log } = await newPage(ctx, vp);
      SRV.requests.length = 0;
      await page.goto(BASE + LINK, { waitUntil: "networkidle0" });
      check(await guestCard(page), `guest ${tag}: the page draws`);
      await page.waitForSelector("#qlCard", { timeout: 20000 }).catch(() => {});
      const a = await guestLook(page);
      check(a.guest === "1" && a.label === LABEL, `guest ${tag}: signed out, the label "${LABEL}"`, a.label);
      check(/Himalayan rivers joining the Ganga downstream of Prayagraj/.test(a.stem) && a.opts.length === 4 && a.opts[1].text === "Gomati – Ghaghara – Gandak – Kosi", `guest ${tag}: the stem and the four options`, a.opts.map(o => o.text));
      check(a.size.label >= 28 && a.size.label <= 40 && a.size.stem >= 18.5 && a.size.opt >= 18.5 && a.size.signup >= 28, `guest ${tag}: large text (label 28-40px, stem and options about 19px)`, a.size);
      check(a.signup && /Sign up free to see why/.test(a.signup.text) && /practise more UPSC Prelims past papers like this/.test(a.signup.text) && !/India|13 to 17|18/.test(a.signup.text), `guest ${tag}: the sign-up card (see why, practise more; nothing about age or country: one-step sign-up)`, a.signup && a.signup.text);
      check(a.first, `guest ${tag}: the question comes first on the page, then the sign-up card, above the exam's heading, chart, pattern and syllabus`, a);
      const want0 = JSON.stringify({ kind: "question", exam: "upsc-pre", q: ID, choice: null });
      check(a.signup && a.signup.up === want0 && a.signup.in === want0, `guest ${tag}: Sign up and Sign in carry the question intent (no choice yet)`, a.signup);
      check(a.pattern && a.syllabus && a.order, `guest ${tag}: the question, then the sign-up card, then pattern and syllabus`, a);
      check(!a.quiz && !a.timer && a.others === 0, `guest ${tag}: no other question, no practice buttons, no timer`, a);
      check(!a.words, `guest ${tag}: no "official answer key", easy, free-questions, 18+, not-affiliated or downplaying wording`, a.words && a.words[0]);
      check(a.scroll, `guest ${tag}: no horizontal scroll`);
      // A tap answers it, once: A (wrong) and B (the key) marked; a second tap changes nothing.
      await page.click('#qlCard [data-ql-opt="0"]');
      await page.click('#qlCard [data-ql-opt="2"]');
      const b = await guestLook(page);
      check(b.opts[0].pressed === "true" && /is-picked/.test(b.opts[0].cls) && b.opts.slice(1).every(o => o.pressed === "false" && !/is-picked/.test(o.cls)), `guest ${tag}: a tap answers with that option (a second tap doesn't change it)`, b.opts);
      check(JSON.stringify(b.wrong) === "[0]" && JSON.stringify(b.right) === "[1]" && /is-wrong/.test(b.result) && /^Not quite\. You chose A; the answer is B\.$/.test(b.picked),
        `guest ${tag}: their answer A marked wrong, B (the key) marked right, and the result line`, { picked: b.picked, right: b.right, wrong: b.wrong });
      check(!/official answer key/i.test(b.picked), `guest ${tag}: no "official answer key" wording`);
      const want = JSON.stringify({ kind: "question", exam: "upsc-pre", q: ID, choice: 0 });
      check(b.signup.up === want && b.signup.in === want, `guest ${tag}: the buttons' intent now carries choice 0`, b.signup);
      check(b.leaks.length === 0, `guest ${tag}: no explanation, hint or note text anywhere in the page (only the answer)`, b.leaks);
      // Everything this visit fetched from the server (the page and its service worker alike): the
      // key and explanation are in no file served; no question chunk; one question-link file.
      const served = SRV.requests.filter(r => r.file).map(r => r.file);
      const holding = [...new Set(served)].filter(f => { const t = fs.readFileSync(path.join(SRV.dir, f), "utf8"); return SECRETS.some(x => t.includes(x)); });
      // r21: the pack's list of link IDs (content-dist/links/<pack>.<hash>.json, IDs only) isn't question data.
      const chunks = served.filter(f => /^content-dist\/(?!q\/|links\/[a-z0-9-]+\.[0-9a-f]{12}\.json$)/.test(f));
      const qfiles = [...new Set(served.filter(f => /^content-dist\/q\//.test(f)))];
      check(served.length > 10 && holding.length === 0, `guest ${tag}: no file served to this visit (${served.length}) holds the explanation, hint or notes`, holding);
      check(chunks.length === 0 && qfiles.length === 1 && qfiles[0] === "content-dist/q/" + ID + ".json", `guest ${tag}: the only question data fetched is content-dist/q/${ID}.json`, { chunks, qfiles });
      check(!log.bodies.some(r => SECRETS.some(x => r.body.includes(x))), `guest ${tag}: nor any response the page itself received`, log.bodies.filter(r => SECRETS.some(x => r.body.includes(x))).map(r => r.url));
      check(qfiles.length === 1 && !KEY_FIELDS.test(fs.readFileSync(path.join(SRV.dir, qfiles[0]), "utf8")) && JSON.parse(fs.readFileSync(path.join(SRV.dir, qfiles[0]), "utf8")).answer === 1, `guest ${tag}: that payload has the answer and no other key field`);
      // The app's own entry points, called directly, still show no answer.
      await page.evaluate(async (full) => { try { await RUNNER.start({ pack: "upsc-pre", ids: [full], length: 1, link: { reveal: true, choice: 0, more: "x" } }); } catch (_) {} }, FULL);
      await sleep(1500);
      const c = await guestLook(page);
      check(!c.quiz && c.leaks.length === 0, `guest ${tag}: RUNNER.start with the link spec, signed out, shows no question or answer`, c);
      check(log.blocked.length === 0, `guest ${tag}: nothing requested outside 127.0.0.1`, log.blocked.slice(0, 3));
      check(errs(log).length === 0, `guest ${tag}: no page errors`, errs(log).slice(0, 3));
      await ctx.close();
    }
    // A statement-count past paper: its statements show, never which hold.
    const { page, log } = await newPage(browser);
    await page.goto(BASE + "upsc-pre/?q=iieesp4p5l", { waitUntil: "networkidle0" });
    await page.waitForSelector("#qlCard", { timeout: 20000 }).catch(() => {});
    const s = await page.evaluate(() => ({ card: !!document.getElementById("qlCard"), statements: document.querySelectorAll("#qlCard .qt-statement").length, holds: document.querySelectorAll("#qlCard .holds, #qlCard .qt-tag").length, label: (document.getElementById("qlLabel") || {}).textContent }));
    check(s.card && s.statements >= 2 && s.holds === 0 && /^UPSC Prelims \d{4}, GS Paper I, Q\d+$/.test(s.label || ""), "guest: a statements question shows its statements, none marked as holding", s);
    check(errs(log).length === 0, "guest (statements): no page errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.fallback = async () => {
  const browser = await fresh();
  try {
    const cases = [["upsc-pre/?q=zzzzzzzzzz", "unknown"], ["upsc-pre/?q=..%2Fx", "malformed"], ["upsc-pre/?q=mjumm403cy", "retired"], ["upsc-pre/?q=m6s1onwbo1", "disputed key"],
      ["upsc-pre/?q=jib073w8dg", "outdated"], ["upsc-pre/?q=038lzlqhd0", "original practice item"], ["upsc-pre/?q=j53w3frekj", "in a set"], ["neet/?q=" + ID, "another exam's path"],
      ["?q=" + ID, "the home page"]];
    for (const [r, why] of cases) {
      const { page, log } = await newPage(browser);
      await page.goto(BASE + r, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => ["examPicker", "examHome"].some(id => !document.getElementById(id).hidden), { timeout: 30000 });
      if (r.startsWith("?")) {
        await sleep(800);
        const w = await page.evaluate(() => ({ picker: !document.getElementById("examPicker").hidden, card: !!document.getElementById("qlCard") }));
        check(w.picker && !w.card, `fallback (${why}): the picker, no question`, w);
      } else {
        await page.waitForSelector("#pfGuest", { timeout: 20000 }).catch(() => {});
        const w = await page.evaluate(() => ({ guest: !!document.getElementById("pfGuest"), card: !!document.getElementById("qlCard"), pattern: !document.getElementById("ehPattern").hidden,
          choices: document.querySelectorAll("#ehPractice [data-ql-opt], #ehPractice .option").length }));
        check(w.guest && !w.card && w.choices === 0 && w.pattern, `fallback (${why}): the usual exam page and sign-up card, no question`, w);
      }
      check(errs(log).length === 0, `fallback (${why}): no page errors`, errs(log).slice(0, 3));
      await page.close();
    }
  } finally { await browser.close(); }
};

// After sign-in: the past-paper card, and what was recorded.
async function practiseMore(page, tag) {
  const q = await quiz(page);
  check(q.nextShown && /^Practise more UPSC Prelims past papers/.test(q.next), `${tag}: the button "Practise more UPSC Prelims past papers"`, q.next);
  await page.click("#pfNext");
  await page.waitForFunction(() => !document.getElementById("examHome").hidden && document.getElementById("pyqHome"), { timeout: 20000 }).catch(() => {});
  await sleep(600);
  return page.evaluate(() => ({ home: !document.getElementById("examHome").hidden, pyq: !!document.getElementById("pyqHome"), run: !!RUNNER.state(),
    top: document.getElementById("pyqHome") ? Math.round(document.getElementById("pyqHome").getBoundingClientRect().top) : null, ws: WORKSPACE.current(), path: location.pathname + location.search }));
}
const stored = (page) => page.evaluate((full) => {
  const j = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; } };
  const day = Object.keys(j("sat-prep-daily") || {}).sort().pop();
  return { seen: (j("xp.gs.seen") || []).includes(full), mistake: !!(j("xp.gs.mistakes") || {})[full], daily: day ? (j("sat-prep-daily") || {})[day].q : 0,
    intent: !!(localStorage.getItem("examstdy.intent") || sessionStorage.getItem("examstdy.intent")), active: (j("xp.pf.enrol") || {}).activeExam,
    practiceLength: (j("xp.upsc-pre.practice") || {}).length };
}, FULL);

scenarios.email = async () => {
  const browser = await fresh();
  try {
    const { page } = await newPage(browser);
    await page.goto(BASE + LINK, { waitUntil: "networkidle0" });
    await page.waitForSelector("#qlCard", { timeout: 30000 });
    await page.click('#qlCard [data-ql-opt="0"]');
    await page.click('#qlSignup [data-guest-act="signup"]');
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.kind === "question" && saved.exam === "upsc-pre" && saved.q === ID && saved.choice === 0, "email: Sign up saves the question intent with choice 0", saved);
    const { page: p, log } = await signUp(browser, page, "qlink-email@example.com", { newTab: true });
    await p.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfFeedback").hidden, { timeout: 30000 }).catch(() => {});
    const q = await quiz(p);
    check(q.on && q.link && q.ids.length === 1 && q.ids[0] === FULL && q.stem.includes(LABEL), `email: after confirming in a new tab, UPSC opens on ${FULL} with its label`, q);
    check(q.opts.length === 4 && q.opts[0].wrong && q.opts[1].correct && q.opts.filter(o => o.correct).length === 1 && q.opts.every(o => o.disabled), "email: their choice A marked wrong, B (the key) marked right", q.opts);
    check(/Not quite/.test(q.title) && /Kaithi/.test(q.feedback) && /Why the other choices are wrong/i.test(q.feedback) && /your answer/i.test(q.feedback), "email: the verdict, the explanation and the per-option notes (their answer first)", q.feedback.slice(0, 300));
    check(!/official answer key/i.test(q.feedback), "email: no \"official answer key\" wording added");
    check(!/[?&]q=/.test(q.path) && q.path.startsWith("/upsc-pre/"), "email: ?q= isn't in the address", q.path);
    const s1 = await stored(p);
    check(!s1.intent && s1.active === "upsc-pre", "email: the intent is used once (gone from both stores); UPSC is the active exam", s1);
    const m = await practiseMore(p, "email");
    check(m.home && m.pyq && !m.run && m.ws === "upsc-pre" && m.top !== null && m.top < 400, "email: \"Practise more\" opens UPSC's workspace at its past-paper card", m);
    const s2 = await stored(p);
    check(s2.seen && s2.mistake && s2.daily >= 1 && s2.practiceLength !== 1, "email: the answer is recorded (seen, weak spots, today's count; set length untouched)", s2);
    check(errs(log).length === 0, "email: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.signin = async () => {
  const browser = await fresh();
  try {
    const { page, log } = await newPage(browser);
    // An account, made and signed out first.
    await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
    await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
    await page.click('#pfGuest [data-guest-act="signup"]');
    await signUp(browser, page, "qlink-signin@example.com");
    await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 30000 }), page.evaluate(() => document.getElementById("acctSignOut").click())]);
    await sleep(800);
    // The link, no tap, the header's Sign in.
    await page.goto(BASE + LINK, { waitUntil: "networkidle0" });
    await page.waitForSelector("#qlCard", { timeout: 30000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('#examHome .guest-head [data-guest-act="signin"]')].find(x => x.getClientRects().length); b.click(); });
    const saved = await page.evaluate(() => EXAMSTDY_INTENT.peek());
    check(saved && saved.kind === "question" && saved.q === ID && saved.choice === null, "signin: the header's Sign in also saves the question intent (no choice)", saved);
    check(await waitPanel(page, "signin"), "signin: the sign-in panel");
    await fill(page, "signin", { email: "qlink-signin@example.com", password: PASS });
    await submit(page, "signin");
    check(await waitPanel(page, "app", 30000), "signin: signed in");
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link && !document.getElementById("pfFeedback").hidden, { timeout: 30000 }).catch(() => {});
    const q = await quiz(page);
    check(q.on && q.ids[0] === FULL && q.opts[1].correct && !q.opts.some(o => o.wrong) && /The answer/.test(q.title) && !/mark/.test(q.title), "signin: no choice: the key shown (B), no verdict, no marks", q);
    check(/Kaithi/.test(q.feedback) && /Why the other choices are wrong/i.test(q.feedback) && !/your answer/i.test(q.feedback), "signin: the explanation and the per-option notes", q.feedback.slice(0, 200));
    const m = await practiseMore(page, "signin");
    check(m.pyq && !m.run, "signin: \"Practise more\" to the past-paper card", m);
    const s = await stored(page);
    check(!s.seen && !s.mistake, "signin: a reveal without an answer records nothing", s);
    check(errs(log).length === 0, "signin: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

scenarios.visit = async () => {
  const browser = await fresh();
  try {
    const { page, log } = await newPage(browser, { width: 360, height: 780 });
    await page.goto(BASE + "neet/", { waitUntil: "networkidle0" });
    await page.waitForSelector('#pfGuest [data-guest-act="signup"]', { timeout: 30000 });
    await page.click('#pfGuest [data-guest-act="signup"]');
    await signUp(browser, page, "qlink-visit@example.com");
    await page.goto(BASE + LINK, { waitUntil: "load" });
    await waitPanel(page, "app", 30000);
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && RUNNER.state().spec.link, { timeout: 30000 }).catch(() => {});
    let q = await quiz(page);
    check(q.on && q.ids[0] === FULL && q.submitShown && !q.nextShown && !q.opts.some(o => o.correct || o.wrong) && !q.feedback, "visit: signed in, the link opens the question to answer (nothing revealed yet)", q);
    check(!/[?&]q=/.test(q.path), "visit: ?q= leaves the address", q.path);
    await page.click("#pfOptions .option-row:nth-child(2) .option");
    await page.click("#pfSubmit");
    await sleep(500);
    q = await quiz(page);
    check(q.opts[1].correct && /Correct/.test(q.title) && /Kaithi/.test(q.feedback), "visit: answered B: correct, with the explanation", q.title);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "visit: 360 wide, no horizontal scroll");
    const m = await practiseMore(page, "visit");
    const s = await stored(page);
    check(m.pyq && s.seen && !s.mistake, "visit: recorded as seen (right: no weak spot), then the past-paper card", { m, s });
    check(errs(log).length === 0, "visit: no console errors", errs(log).slice(0, 3));
  } finally { await browser.close(); }
};

(async () => {
  const PUB = RS.build();
  info("build: " + PUB);
  const { server, requests, dir } = await RS.start({ port: PORT, dir: PUB });
  SRV.requests = requests; SRV.dir = dir;
  const want = process.argv.slice(2);
  for (const [name, fn] of Object.entries(scenarios)) {
    if (want.length && !want.includes(name)) continue;
    console.log("== " + name);
    try { await fn(); } catch (e) { check(false, name + " scenario ran to the end", String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
  }
  server.close();
  process.exit(L.summary() ? 1 : 0);
})();
