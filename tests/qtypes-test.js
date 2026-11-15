#!/usr/bin/env node
/*
 * Question-type registry (platform plan E1.4): core/qtypes.js with mcq-single
 * and numeric, and script.js drawing, reading and scoring answers through it,
 * gives exactly what script.js did before (git QTYPES_BASE_REF, default
 * 88298ca, the last commit with the answer code written out in script.js).
 *
 *   node tests/qtypes-test.js           Node checks, then old page vs new page
 *   node tests/qtypes-test.js node      Node checks only
 *
 * Node: the registry (of / ofRecord mapping, register refusing a type with a
 * missing method, optionKeys for 4 choices = the old OPTION_KEYS, 5 choices
 * for later packs), the guessing floor of every data/v4 question equal to
 * IRT.itemParams(q).c and SCORING.guessFloor, and scoring of every data/v4
 * question (every choice, and typed responses for every typed item) equal to
 * the old inline rules.
 *
 * Browser: the old tree (git archive of the ref, served on QTYPES_OLD_PORT,
 * default 5651) and the working tree (BASE_URL, default :5500) run the same
 * scripted steps, and every capture must be byte-identical: for every typed
 * (SPR) item and a stratified sample of choice items (section x topic x
 * difficulty, including texts with a blank, figures and wrong-choice notes),
 * the rendered answer area, cross-outs and selections, typing with its live
 * preview, Submit/Next state, the feedback, the answer record, the review
 * item (answered, flagged, unanswered), a re-render of the answered state, the
 * typed box in a full test, and full-test "answered" state; scoring of several
 * typed responses per typed item; and real key presses (letter and number
 * keys, Shift+letter cross-out, Enter to select/submit/next, typing digits
 * into the answer box from anywhere).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info, BASE } = L;

const ROOT = L.ROOT;
const REF = process.env.QTYPES_BASE_REF || "88298ca";
const OLD_PORT = Number(process.env.QTYPES_OLD_PORT || 5651);
const PER_STRATUM = Number(process.env.QTYPES_PER_STRATUM || 8);
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const h01 = (s) => parseInt(crypto.createHash("sha1").update(String(s)).digest("hex").slice(0, 8), 16) / 4294967296;

// The page's script globals in a Node realm: spr.js, core/scoring.js,
// packs/sat/scoring.js, irt.js, core/qtypes.js; and the data through the loader.
function realm() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["spr.js", "core/scoring.js", "packs/sat/scoring.js", "irt.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "packs/sat/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  return ctx;
}
function allQuestions(ctx) {
  const store = ctx.LOADER.forPack("sat");
  const out = [];
  for (const s of ["reading", "writing", "math"]) out.push(...store.expand(s, JSON.parse(read("data/v4/" + s + ".json"))).questions);
  return out;
}

// Typed responses for a typed item: its accepted answers and their typed forms,
// near misses, a mixed number, symbols, garbage, an over-long entry.
function typedResponses(q, SPR) {
  const out = new Set();
  for (const a of q.answers || []) {
    out.add(a);
    for (const f of SPR.typedForms(a)) out.add(f);
    const v = Number(SPR.value(SPR.parse(a) || { sign: 1, num: 0, den: 1 }));
    out.add(String(v + 1));
    out.add(String(-v));
    out.add(String(Math.round(v * 100) / 100));
    out.add(String(v).slice(0, 4));
  }
  for (const s of ["", "-", ".", "3 1/2", "$5", "1/0", "abc", "0", "123456", "-0.5", "−7/4"]) out.add(s);
  return [...out];
}

function nodeChecks() {
  const ctx = realm();
  const Q = ctx.QTYPES, SPR = ctx.SPR, IRT = ctx.IRT, S = ctx.SCORING;
  const mcq = Q.get("mcq-single"), num = Q.get("numeric");

  // ── Registry ──
  check(mcq && num && mcq.name === "mcq-single" && num.name === "numeric" && Q.get("nope") === null && Q.get("toString") === null, "registry: mcq-single and numeric registered; get() of an unknown type is null");
  check(Q.of({ options: [1, 2, 3, 4], correct: 0 }) === mcq && Q.of({ _spr: true }) === num && Q.of(null) === mcq && Q.of(undefined) === mcq,
    "of(): a question without a qtype maps as before (_spr -> numeric, else mcq-single)");
  check(Q.of({ _spr: true, qtype: "mcq-single" }) === mcq && Q.of({ qtype: "numeric" }) === num && Q.of({ qtype: "matrix", _spr: true }) === num && Q.of({ qtype: "matrix" }) === mcq,
    "of(): an explicit registered qtype wins; an unknown one falls back to the old mapping");
  check(Q.ofRecord({ spr: true }) === num && Q.ofRecord({ spr: false }) === mcq && Q.ofRecord({ qtype: "numeric" }) === num, "ofRecord(): spr records are numeric, others mcq-single");
  let refused = false;
  try { Q.register("broken", { render() {} }); } catch (_) { refused = true; }
  check(refused && Q.get("broken") === null, "register(): refuses a type missing methods");
  const OLD_KEYS = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
  check(JSON.stringify(Q.optionKeys(4)) === JSON.stringify(OLD_KEYS), "optionKeys(4) equals the old OPTION_KEYS (values and key order)", Q.optionKeys(4));
  const k5 = Q.optionKeys(5);
  check(k5.e === 4 && k5["5"] === 4 && Object.keys(k5).length === 10 && Q.optionKeys(12)["9"] === 8 && Q.optionKeys(12)["10"] === undefined && Q.optionKeys(12).l === 11,
    "optionKeys(k) does not assume 4 (5 choices: a–e and 1–5; digits stop at 9)");
  check(Q.letter(0) === "A" && Q.letter(4) === "E", "letter(i)");
  const five = { options: ["1", "2", "3", "4", "5"], correct: 2 };
  check(mcq.newStruck(five).length === 5 && mcq.choices(five) === 5 && mcq.score(five, mcq.response({ struck: mcq.newStruck(five) }, 4) || { picked: -1 }) === false &&
    mcq.score(five, mcq.response({ struck: mcq.newStruck(five) }, 2)) === true && mcq.response({ struck: [false, false, true, false, false] }, 2) === null,
    "mcq-single with 5 choices: cross-out state, scoring, a crossed-out choice can't be submitted");

  // ── Guessing floor = core/scoring.js ──
  const P = S.pack("sat").priors;
  const qs = allQuestions(ctx);
  check(qs.length === 44955, "data/v4: 44,955 questions", qs.length);
  let floorBad = [];
  for (const q of qs) {
    const t = Q.of(q);
    const c = t.guessFloor(q, P.cByQtype[t.name], P.cAutoAdjust);
    if (!Object.is(c, IRT.itemParams(q).c)) floorBad.push(q._id);
  }
  check(floorBad.length === 0, "guessFloor of every data/v4 question equals IRT.itemParams(q).c", floorBad.slice(0, 5));
  const g = (t, k, r, a) => Object.is(t.guessFloor({ options: Array(k).fill("x") }, r, a), S.guessFloor(t.name, t === num ? 0 : k, r, a));
  check(g(mcq, 4) && g(mcq, 5) && g(mcq, 5, "auto") && g(mcq, 4, 0.2) && g(num, 0) && g(num, 0, "auto") && g(num, 0, 0.1) && mcq.guessFloor({ options: [1, 2, 3, 4, 5] }) === 0.88 / 5 && num.guessFloor({}) === 0,
    "guessFloor matches SCORING.guessFloor for rules absent, 'auto' and numbers (5 choices: 0.176; numeric: 0)");

  // ── Scoring = the old inline rules (script.js@REF handleSubmit / submitModule) ──
  let n = 0, bad = [];
  for (const q of qs) {
    const t = Q.of(q);
    if (q._spr) {
      for (const r of typedResponses(q, SPR)) {
        // handleSubmit@REF
        const oldValid = SPR.preview(r).valid;
        const oldResp = oldValid ? SPR.sanitize(r).text : null;
        const oldRight = oldValid ? SPR.check(oldResp, q.answers, q.tolerance) : null;
        const resp = t.response({ response: r, struck: [] }, null);
        const right = resp ? t.score(q, resp) : null;
        // submitModule@REF
        const oldSaved = SPR.check(String(r), q.answers, q.tolerance);
        n++;
        if (!!resp !== oldValid || (resp && (resp.response !== oldResp || resp.picked !== null || right !== oldRight)) || t.scoreSaved(q, r) !== oldSaved ||
          t.complete({ response: r }) !== oldValid || t.save({ response: r }) !== (r || null))
          bad.push([q._id, r]);
      }
      for (const a of [5, null, undefined, "7"]) if (t.scoreSaved(q, a) !== SPR.check(String(a), q.answers, q.tolerance)) bad.push([q._id, a]);
    } else {
      for (let p = -1; p <= q.options.length; p++) {
        const st = { struck: q.options.map((_, i) => i === 3 && p === 3), selected: p };
        const pick = p < 0 ? null : p;
        const oldOk = !(pick === null || st.struck[pick]);
        const resp = t.response(st, pick);
        n++;
        if (!!resp !== oldOk || (resp && (resp.picked !== pick || resp.response !== null || t.score(q, resp) !== (pick === q.correct))) ||
          t.scoreSaved(q, pick) !== (pick === q.correct) || t.complete({ selected: pick }) !== (pick !== null) || t.key(q) !== q.correct)
          bad.push([q._id, p]);
      }
      for (const a of ["1", 1.5, null, true]) if (t.scoreSaved(q, a) !== (a === q.correct)) bad.push([q._id, a]);
    }
  }
  check(bad.length === 0, `scoring of every data/v4 question (${n.toLocaleString("en-US")} responses: every choice, typed responses per typed item) equals script.js@${REF}`, bad.slice(0, 5));
  return qs;
}

// ── The scripted steps, run in both pages (stringified) ──
// Returns one JSON string per item; equal strings = identical behaviour.
async function pageRun(items) {
  await loadSections(["reading", "writing", "math"]);
  const out = [];
  const input = () => document.getElementById("sprInput");
  const cap = (tag) => JSON.stringify({
    tag, opts: optionsEl.outerHTML, label: optionsEl.getAttribute("aria-label"),
    sub: [submitBtn.hidden, submitBtn.disabled], next: [nextBtn.hidden, nextBtn.textContent],
    fb: feedback.hidden ? null : [feedback.className, feedbackIcon.textContent, feedbackTitle.innerHTML, feedbackExpl.innerHTML],
    tools: [strikeModeBtn.hidden, optionsEl.className], st: JSON.stringify(qStates[currentIndex]), sel: selectedIdx,
    input: input() ? [input().value, input().disabled] : null,
  });
  const type = (t) => { const el = input(); el.value = t; el.dispatchEvent(new Event("input", { bubbles: true })); };
  for (const it of items) {
    const q = questionById(it.id);
    const caps = [];
    if (!q) { out.push("missing " + it.id); continue; }
    currentSection = q._section;
    currentQuestions = [{ ...q }];
    beginSet("Q");
    caps.push(cap("render"));
    if (!q._spr) {
      toggleStrike(it.s1); caps.push(cap("strike"));
      selectOption(it.s1); caps.push(cap("select struck"));
      toggleStrike(it.s1); caps.push(cap("strike selected"));
      toggleStrike(it.s1); toggleStrike(it.s2); caps.push(cap("swap strike"));
      selectOption(it.pick); caps.push(cap("pick"));
      handleSubmit(); caps.push(cap("answered"));
      selectOption((it.pick + 1) % q.options.length); toggleStrike(0); caps.push(cap("after answer"));
    } else {
      for (const t of it.typing) { type(t); caps.push(cap("type " + t)); }
      handleSubmit(); caps.push(cap("answered"));
      type("9"); caps.push(cap("after answer"));
    }
    const rec = answerHistory[0];
    caps.push(JSON.stringify(rec));
    caps.push(rec ? reviewItemHtml(rec, false) : "-", rec ? reviewItemHtml(rec, true) : "-");
    caps.push(reviewItemHtml(historyRecord(q, 3, null, null, false), false));
    if (!q._spr) caps.push(JSON.stringify(choiceNotes(q.options, q._why, it.pick)), choiceNotesHtml(q.options, q._why, it.pick, q._topic));
    else caps.push(sprAnswerSummary(q.answers), displayNumber("-" + q.answers[0]));
    renderQuestion(); caps.push(cap("re-render answered"));
    // Further typed responses, each on a fresh question state.
    for (const r of it.more || []) {
      qStates[0] = newQState(currentQuestions[0]);
      answerHistory = [];
      renderQuestion();
      type(r);
      handleSubmit();
      caps.push(cap("submit " + r), JSON.stringify(answerHistory[0] || null));
    }
    // Full-test bits: the typed box says "next", and what counts as answered.
    testMode = true;
    const st = newQState(q), st2 = newQState(q);
    if (q._spr) { st.response = it.typing[it.typing.length - 1]; st2.response = "3 1/2"; renderSprEntry(q, st); caps.push(optionsEl.innerHTML); }
    else { st.selected = it.pick; }
    caps.push(JSON.stringify([isAnsweredState(st, q), isAnsweredState(st2, q), isAnsweredState(null, q), isSpr(q)]));
    testMode = false;
    out.push(JSON.stringify(caps));
  }
  showScreen("landing");
  return out;
}

// Real key presses on a few questions.
async function keyRun(page, ids) {
  const caps = [];
  const state = () => page.evaluate(() => JSON.stringify({
    opts: optionsEl.outerHTML, st: qStates.map(s => JSON.stringify(s)), sel: selectedIdx, idx: currentIndex,
    sub: [submitBtn.hidden, submitBtn.disabled], next: [nextBtn.hidden, nextBtn.textContent], fb: feedback.hidden ? null : feedbackExpl.innerHTML,
    input: document.getElementById("sprInput") ? document.getElementById("sprInput").value : null, active: document.activeElement && (document.activeElement.id || document.activeElement.className),
  }));
  await page.evaluate((ids) => {
    currentSection = "math";
    currentQuestions = ids.map(id => ({ ...questionById(id) }));
    beginSet("Keys");
  }, ids);
  const press = async (k, label) => { await page.keyboard.press(k); caps.push(label + " " + await state()); };
  const shift = async (k) => { await page.keyboard.down("Shift"); await page.keyboard.press(k); await page.keyboard.up("Shift"); caps.push("Shift+" + k + " " + await state()); };
  caps.push("start " + await state());
  for (let n = 0; n < ids.length; n++) {
    const spr = await page.evaluate(() => isSpr(currentQuestions[currentIndex]));
    await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.body.focus(); });
    if (!spr) {
      await press("b", "b"); await shift("KeyC"); await press("c", "c (crossed out)"); await shift("KeyB"); await press("3", "3");
      await press("e", "e"); await press("9", "9"); await shift("KeyA"); await shift("KeyA"); await press("d", "d");
      await page.evaluate(() => { const o = optionsEl.querySelectorAll(".option")[1]; o.focus(); });
      await press("Enter", "Enter on focused B"); await press("Enter", "Enter submits");
      await press("a", "a after answer"); await press("Enter", "Enter next");
    } else {
      await press("a", "a on typed"); await press("1", "1 goes to box"); await page.keyboard.type("/4"); caps.push("typed " + await state());
      await press("Backspace", "Backspace"); await page.keyboard.type("x2"); caps.push("x2 " + await state());
      await press("Enter", "Enter submits"); await press("Enter", "Enter next");
    }
  }
  return caps;
}

function firstDiff(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return { at: i, old: a.slice(Math.max(0, i - 120), i + 200), now: b.slice(Math.max(0, i - 120), i + 200) };
}

(async () => {
  const qs = nodeChecks();
  if (process.argv[2] === "node") process.exit(L.summary() ? 1 : 0);

  // ── The sample ──
  const SPR = realm().SPR;
  const strata = {};
  for (const q of qs) {
    if (q._spr) continue;
    const k = [q._section, q._topic, q._difficulty].join("/");
    (strata[k] = strata[k] || []).push(q);
  }
  const items = [];
  for (const k of Object.keys(strata).sort()) {
    const list = strata[k].slice().sort((a, b) => h01(a._id) - h01(b._id));
    // Within a stratum: the hash order, plus one with a blank, a figure and notes when there are any.
    const pick = list.slice(0, PER_STRATUM);
    for (const f of [q => q.passage && q.passage.includes("______"), q => q.fig, q => Array.isArray(q._why) && q._why.some(Boolean)]) {
      const extra = list.find(f);
      if (extra && !pick.includes(extra)) pick.push(extra);
    }
    for (const q of pick) {
      const r = h01(q._id + "#");
      const s1 = Math.floor(h01(q._id + "s1") * 4), s2 = (s1 + 1 + Math.floor(h01(q._id + "s2") * 3)) % 4;
      items.push({ id: q._id, s1, s2, pick: r < 0.5 ? q.correct : (q.correct + 1 + Math.floor(r * 6)) % 4 });
    }
  }
  const nMcq = items.length;
  for (const q of qs) {
    if (!q._spr) continue;
    const resp = typedResponses(q, SPR).filter(r => SPR.preview(r).valid || r === "3 1/2");
    const a = q.answers[0];
    const forms = SPR.typedForms(a);
    const finalRight = h01(q._id) < 0.6;
    const final = finalRight ? (forms[forms.length - 1] || a) : String(Number(SPR.value(SPR.parse(a))) + 1);
    const typing = ["-", "3 1/2", "1/0", "$" + final.slice(0, 2), final];
    const more = resp.filter(r => r !== final).sort((x, y) => h01(q._id + x) - h01(q._id + y)).slice(0, 3);
    items.push({ id: q._id, typing, more });
  }
  info(`sample: ${nMcq} choice items (${Object.keys(strata).length} strata, up to ${PER_STRATUM} each plus blank/figure/notes), ${items.length - nMcq} typed items (all)`);

  // ── The old tree ──
  const oldDir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-qtypes-old-"));
  L.gitArchive(REF, oldDir);
  const server = L.serveStatic(oldDir, OLD_PORT);
  const OLD = `http://127.0.0.1:${OLD_PORT}/`;
  check(await L.waitServer(OLD), "old tree served (" + REF + " on " + OLD_PORT + ")");

  // One browser (own profile) per build, each page in front in its own window.
  const browsers = [];
  try {
    const open = async (url) => {
      const { browser } = await L.launch();
      browsers.push(browser);
      const page = await browser.newPage();
      const log = L.instrument(page);
      await page.goto(url, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => typeof loadSections === "function" && typeof renderQuestion === "function", { timeout: 30000 });
      return { page, log };
    };
    const oldP = await open(OLD), newP = await open(BASE);
    check(await newP.page.evaluate(() => typeof QTYPES === "object" && typeof qtypeOf === "function") && await oldP.page.evaluate(() => typeof QTYPES === "undefined"),
      "the new page has the registry; the old one doesn't (two different builds compared)");
    const order = newP.log.requests.map(u => u.replace(L.SITE, "").replace(/\?.*$/, "")).filter(u => /^(spr|core\/scoring|figures|core\/qtypes|script)\.js$/.test(u));
    check(order.join(" ") === "spr.js core/scoring.js figures.js core/qtypes.js script.js", "page: loads core/qtypes.js after spr.js and core/scoring.js, before script.js", order);

    const run = new Function("items", "return (" + pageRun.toString() + ")(items);");
    const CH = 150;
    let same = 0, diffs = [], t0 = Date.now();
    for (let i = 0; i < items.length; i += CH) {
      const part = items.slice(i, i + CH);
      const [a, b] = await Promise.all([oldP.page.evaluate(run, part), newP.page.evaluate(run, part)]);
      part.forEach((it, j) => { if (a[j] === b[j] && !/^missing/.test(a[j])) same++; else diffs.push({ id: it.id, ...firstDiff(a[j] || "", b[j] || "") }); });
    }
    info(`compared ${items.length} items in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    check(diffs.length === 0, `identical markup, state, feedback, records, review HTML and scoring for all ${items.length} items (${nMcq} choice, ${items.length - nMcq} typed) as script.js@${REF}`, diffs.slice(0, 2));
    check(same === items.length, `${same}/${items.length} items identical`);

    // ── Keyboard ──
    const mc = items.slice(0, nMcq).filter((_, i) => i % 97 === 0).slice(0, 4).map(x => x.id);
    const sp = items.slice(nMcq).filter((_, i) => i % 991 === 0).slice(0, 3).map(x => x.id);
    const kIds = [mc[0], sp[0], mc[1], sp[1], mc[2], sp[2], mc[3]].filter(Boolean);
    const [ka, kb] = [await keyRun(oldP.page, kIds), await keyRun(newP.page, kIds)];
    const kd = ka.findIndex((x, i) => x !== kb[i]);
    check(ka.length === kb.length && kd < 0, `keyboard: letter/number keys, Shift+letter cross-out, Enter select/submit/next and typing into the answer box behave identically (${ka.length} steps over ${kIds.length} questions)`, kd < 0 ? undefined : firstDiff(ka[kd], kb[kd] || ""));
    const sawStrike = ka.some(x => /^Shift\+KeyC .*Undo/.test(x)), sawSubmit = ka.some(x => /^Enter submits .*feedback-explanation/.test(x));
    check(sawStrike && sawSubmit, "keyboard: the run really crossed out and submitted");

    check(newP.log.errors.length === 0 && oldP.log.errors.length === 0, "no page errors (either build)", { now: newP.log.errors, old: oldP.log.errors });
  } finally {
    for (const b of browsers) await b.close();
    await L.stopServer(server);
    fs.rmSync(oldDir, { recursive: true, force: true });
  }
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
