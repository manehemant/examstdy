#!/usr/bin/env node
/*
 * Platform question types (E2.2): core/qtypes.js mcq-multi, select-two,
 * multi-blank, quant-comparison, assertion-reason, statement-count,
 * match-list, set, select-sentence and numeric's platform policy, on every
 * reviewed (or approved) item of every bank, from the built chunks.
 *
 *   node tests/qtypes-e22-test.js          Node checks, then the browser
 *   node tests/qtypes-e22-test.js node     Node checks only
 *
 * Needs the preview build (`node tools/build-content.js --include-drafts`,
 * content-preview/, git-ignored); this suite runs it when it is missing or out
 * of date. Browser parts serve this tree themselves on E22_PORT (default
 * 5754); E22_BASE_URL points them at another server instead.
 *
 * Node, every item: QTYPES.of gives its own type; the key scores right and
 * every other answer wrong; result() is structured (correct, partial for
 * multi-select and blanks, chosen, hinted); a hinted response says so; save /
 * restore / fromSaved / scoreSaved agree; the guessing floor is sane; numeric
 * items accept their answers (and equivalent forms: 7/2 for 3.5, an
 * equivalent fraction, a value inside range / tolerance / rounding) and
 * refuse near misses and, for whole-number items, decimals; the answer record
 * carries the type and parts; SAT questions are untouched (same type, no
 * record fields, text through the page's mathHtml).
 *
 * Browser, tests/qtype-harness.html (the runner steps script.js uses):
 * every item renders at 360 and 1280 wide with no horizontal overflow, its
 * choices in stored (shipped) order and its parts numbered (statements 1, 2…;
 * List I A, B…, List II I, II… or 1, 2…; pairs 1, 2…; blanks (i), (ii)…;
 * choices A, B…). Then, for one item of each type in each bank: keyboard-only
 * answering, right and wrong (letter / number keys, Enter; typing into the
 * numeric box, Tab to the denominator), feedback and the review view,
 * the hint flow (hinted recorded), focus visible on a choice, labelled groups,
 * 44px targets at 360, dark mode colours, and screenshots (tests/screenshots/
 * e22/). Then the app itself (index.html): platform items put into script.js's
 * runner (currentQuestions) answer with the keys through the real hooks
 * (selectOption -> choose, stemHtml, recordExtra, review).
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
// The browser half serves this tree itself (ownSite), like the suites on tests/route-server.js,
// so it never tests whatever another checkout serves on :5500. Not BASE_URL: PC shells set it
// to :5500 for every suite. E22_BASE_URL names another server on purpose.
const OWN_PORT = Number(process.env.E22_PORT || 5754);
let BASE = process.env.E22_BASE_URL || "";
let own = null;
async function ownSite() {
  if (BASE) { info("site: E22_BASE_URL " + BASE); return; }
  own = L.serveStatic(ROOT, OWN_PORT);
  BASE = `http://127.0.0.1:${OWN_PORT}/`;
  check(await L.waitServer(BASE), "this tree served on " + OWN_PORT + " (E22_PORT; E22_BASE_URL for another server)");
}
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const SHOTS = path.join(L.SHOTS, "e22");
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = ["mcq-single", "numeric", "mcq-multi", "select-two", "multi-blank", "quant-comparison", "assertion-reason", "statement-count", "match-list"];

function realm() {
  const ctx = { console };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["core/math-render.js", "spr.js", "core/scoring.js", "packs/sat/scoring.js", "irt.js", "core/qtypes.js", "core/exam-packs.js", "core/loader.js", "packs/sat/pack.js"]) vm.runInContext(read(f), ctx, { filename: f });
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  ctx.QTYPES.ui({ mathHtml: (s) => "M:" + esc(s), escapeHtml: esc, BLANK: "______", rationaleText: () => "", guideFor: () => "", testMode: () => false });
  return ctx;
}

// The preview build, current; then every reviewed or approved question of every bank.
function platformItems(ctx) {
  const B = require("../tools/build-content.js");
  const r = B.build({ includeDrafts: true, check: true });
  if (r.failed.length || r.outOfDate.length) {
    info("preview build out of date: running node tools/build-content.js --include-drafts");
    execFileSync(process.execPath, [path.join(ROOT, "tools/build-content.js"), "--include-drafts"], { cwd: ROOT, stdio: "ignore" });
  }
  const status = new Map(), authored = new Map();
  for (const bank of fs.readdirSync(path.join(ROOT, "content"))) {
    const dir = path.join(ROOT, "content", bank);
    if (bank.startsWith("_") || !fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".jsonl"))) {
      for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) {
        if (!line.trim()) continue;
        const it = JSON.parse(line);
        status.set(it.id, it.review.status);
        authored.set(it.id, it);
      }
    }
  }
  const dist = path.join(ROOT, "content-preview", "content-dist");
  const out = [];
  const store = { expand: null };
  for (const bank of fs.readdirSync(dist)) {
    for (const f of fs.readdirSync(path.join(dist, bank)).filter(f => f.endsWith(".en.json"))) {
      const raw = JSON.parse(fs.readFileSync(path.join(dist, bank, f), "utf8"));
      ctx.LOADER.register({ format: 1, pack: "t-" + bank + f, dataFormat: 4, release: 1, dir: "x/", banks: { [bank]: { idPrefix: bank + ":" } },
        chunks: [{ id: raw.chunk, bank, idPrefix: bank + ":", file: f, topics: [] }] });
      store.expand = ctx.LOADER.forPack("t-" + bank + f).expand;
      for (const q of store.expand(raw.chunk, raw).questions) {
        const s = status.get(q._id);
        // Past papers: the harness lists a fixed sample (every 25th question of each paper), as here.
        if ((s === "reviewed" || s === "approved") && !(q._pyq && q._pyq.n % 25 !== 1)) out.push(q);
      }
    }
  }
  return { items: out, authored };
}

function nodeChecks(ctx, items, authored) {
  const Q = ctx.QTYPES;
  const byType = {};
  for (const q of items) (byType[q.qtype] = byType[q.qtype] || []).push(q);
  info("reviewed items by type: " + Object.entries(byType).map(([t, l]) => t + " " + l.length).join(", "));
  for (const t of TYPES) check((byType[t] || []).length > 0, "items exist for " + t);
  const sets = new Set(items.filter(q => q._set).map(q => q._set));
  check(sets.size > 0, "set children exist (" + sets.size + " sets)");

  // ── Registry ──
  for (const t of [...TYPES, "set", "select-sentence"]) {
    const impl = Q.get(t);
    check(impl && Q.METHODS.every(m => typeof impl[m] === "function"), "registered with every method: " + t);
  }
  const gen = Q.get("numeric").general;
  check(gen && Q.METHODS.every(m => typeof gen[m] === "function") && gen.name === "numeric", "numeric platform policy has every method");

  const fresh = (q) => ({ selected: null, response: "", struck: Q.of(q).newStruck(q), flagged: false, answer: null, hinted: false });
  const bad = {};
  const fail = (k, id) => { (bad[k] = bad[k] || []).push(id); };

  for (const q of items) {
    const t = Q.of(q);
    if (t.name !== q.qtype) fail("of", q._id);
    const rec = Q.recordExtra(q);
    if (!rec || rec.qtype !== q.qtype || rec.bank !== q._bank) fail("record", q._id);
    const floorC = t.guessFloor(q);
    if (!(floorC >= 0 && floorC < 1) || (t.name !== "numeric" && !(floorC > 0))) fail("floor", q._id);

    if (t.name === "numeric") {
      const n = q.numeric || {};
      for (const a of q.answers || []) {
        const st = fresh(q); st._num = gen.numPolicy(q); st.response = a; st.hinted = true;
        const resp = t.response(st);
        if (!resp || !t.score(q, resp) || !t.result(q, resp).correct || resp.hinted !== true || t.result(q, resp).hinted !== true) fail("numeric-key", q._id);
        if (!t.scoreSaved(q, t.save(st))) fail("numeric-saved", q._id);
        const v = gen.numParse(a).value;
        // a near miss outside every acceptance band
        const off = String(Math.round((v + Math.max(1, Math.abs(v) * 0.1) + (n.range ? n.range[1] - n.range[0] : 0)) * 1000) / 1000);
        if (t.score(q, { response: off })) fail("numeric-off", q._id + " " + off);
        if (n.integer && t.score(q, { response: String(v + 0.5) })) fail("numeric-integer", q._id);
        if (n.entry === "fraction") {
          const [p, d] = String(a).split("/").map(Number);
          if (d && !t.score(q, { response: (2 * p) + "/" + (2 * d) })) fail("numeric-equivalent-fraction", q._id);
        } else if (!n.integer && Number.isInteger(v * 2) && !Number.isInteger(v) && !t.score(q, { response: (v * 2) + "/2" })) fail("numeric-fraction-form", q._id);
        if (n.decimals > 0 && typeof q.tolerance !== "number" && !n.range) {
          const h = 0.4 * Math.pow(10, -n.decimals);
          const far = Math.max(...q.answers.map(x => gen.numParse(x).value)) + 2.4 * h;   // past every accepted answer
          if (!t.score(q, { response: (v + h).toFixed(n.decimals + 1) }) || t.score(q, { response: far.toFixed(n.decimals + 1) })) fail("numeric-rounding", q._id);
        }
      }
      if (n.range && (!t.score(q, { response: String(n.range[0]) }) || !t.score(q, { response: String(n.range[1]) }))) fail("numeric-range", q._id);
      continue;
    }

    if (t.name === "mcq-multi" || t.name === "select-two") {
      const key = q.correct;
      const st = fresh(q);
      for (const i of key) t.choose(st, i, q);
      st.hinted = true;
      const resp = t.response(st, st.selected);
      const r = resp && t.result(q, resp);
      if (!r || !r.correct || r.partial.right !== key.length || r.partial.wrong || r.partial.missed || !r.hinted || !t.score(q, resp)) fail("multi-key", q._id);
      if (!t.scoreSaved(q, t.save(st))) fail("multi-saved", q._id);
      const st2 = fresh(q); t.restore(st2, t.save(st));
      if (JSON.stringify(t.save(st2)) !== JSON.stringify(key) || JSON.stringify(t.fromSaved(t.save(st)).picked) !== JSON.stringify(key)) fail("multi-restore", q._id);
      const wrongOne = q.options.findIndex((_, i) => !key.includes(i));
      if (t.name === "mcq-multi") {
        // one right answer short, and one wrong choice added
        if (key.length > 1) {
          const r2 = t.result(q, { picked: key.slice(1) });
          if (r2.correct || r2.partial.missed !== 1 || r2.partial.right !== key.length - 1) fail("multi-partial-missed", q._id);
        }
        if (wrongOne >= 0) {
          const r3 = t.result(q, { picked: [...key, wrongOne].sort() });
          if (r3.correct || r3.partial.wrong !== 1 || t.score(q, { picked: [...key, wrongOne] })) fail("multi-partial-wrong", q._id);
        }
        // toggling off
        const st3 = fresh(q); t.choose(st3, 0, q); t.choose(st3, 0, q);
        if (t.complete(st3) || t.response(st3) !== null) fail("multi-toggle", q._id);
      } else {
        const st3 = fresh(q); t.choose(st3, key[0], q);
        if (t.complete(st3) || t.response(st3) !== null) fail("two-needs-two", q._id);
        t.choose(st3, wrongOne, q);
        if (!t.complete(st3) || t.score(q, t.response(st3)) || t.result(q, t.response(st3)).partial.right !== 1) fail("two-one-right", q._id);
        t.choose(st3, key[1], q);
        if (t.complete(st3)) fail("two-three-not-ready", q._id);
      }
      continue;
    }

    if (t.name === "multi-blank") {
      const st = fresh(q);
      const starts = []; let n = 0;
      for (const b of q.blanks) { starts.push(n); n += b.length; }
      if (t.choices(q) !== n) fail("blank-choices", q._id);
      q.correct.forEach((k, b) => t.choose(st, starts[b] + k, q));
      st.hinted = true;
      const resp = t.response(st);
      const r = resp && t.result(q, resp);
      if (!r || !r.correct || r.partial.right !== q.blanks.length || !r.hinted || !t.scoreSaved(q, t.save(st))) fail("blank-key", q._id);
      for (let b = 0; b < q.blanks.length; b++) {
        const picks = q.correct.slice();
        picks[b] = (picks[b] + 1) % q.blanks[b].length;
        const rw = t.result(q, { picked: picks });
        if (rw.correct || rw.partial.right !== q.blanks.length - 1 || t.score(q, { picked: picks })) fail("blank-wrong", q._id);
      }
      if (q.blanks.length > 1) {
        const st2 = fresh(q); t.choose(st2, starts[0] + q.correct[0], q);
        if (t.complete(st2)) fail("blank-incomplete", q._id);
      }
      continue;
    }

    // Single answer (mcq-single and the structured ones).
    const k = t.choices(q);
    if (t.name === "quant-comparison" && (k !== 4 || q.options !== undefined)) fail("qc-four", q._id);
    if (t.name !== "quant-comparison" && k !== q.options.length) fail("choices", q._id);
    // Right: the key, or any choice a past paper's key accepts for the same full marks (pyq
    // optionMarks, e.g. [2, 0, 0, 2]: core/qtypes.js accepted, tester 2026-12-08).
    const om = q._pyq && Array.isArray(q._pyq.optionMarks) ? q._pyq.optionMarks : null;
    const right = (i) => i === q.correct || (!!om && Math.max(...om) > 0 && om[i] >= Math.max(...om));
    for (let i = 0; i < k; i++) {
      const st = fresh(q);
      st.hinted = i === q.correct;
      const resp = t.response(st, i);
      if (!resp || t.score(q, resp) !== right(i) || Q.result(q, resp).correct !== right(i)) fail("single-score", q._id + "#" + i);
      if (i === q.correct && (resp.hinted !== true || Q.result(q, resp).hinted !== true)) fail("single-hinted", q._id);
      if (t.scoreSaved(q, i) !== right(i)) fail("single-saved", q._id);
    }
    const struck = fresh(q); struck.struck[q.correct] = true;
    if (t.response(struck, q.correct) !== null) fail("single-struck", q._id);
    // Stored order: statement-count and assertion-reason ship as written.
    if (t.name === "statement-count" || t.name === "assertion-reason") {
      const a = authored.get(q._id);
      if (a && JSON.stringify(a.content.en.options) !== JSON.stringify(q.options) && a.fixedOrder !== false) fail("order-as-written", q._id);
    }
  }
  for (const [k, ids] of Object.entries(bad)) check(false, "node: " + k, ids.slice(0, 6));
  check(Object.keys(bad).length === 0, "node: every reviewed item scores, saves and records as its type (" + items.length + " items)");

  // "How many pairs" match-lists: shown in stored order; is the stored order natural?
  const pairs = items.filter(q => q.qtype === "match-list" && /\bpairs?\b/i.test(q.question) && !/^\s*[A-Z]\s*-/.test(q.options[0]));
  const shuffled = pairs.filter(q => JSON.stringify(q.options) !== JSON.stringify(authored.get(q._id).content.en.options));
  info(`"how many pairs" match-lists: ${pairs.length}; shipped in a different order from the one written: ${shuffled.map(q => q._id).join(", ") || "none"} (the build shuffles them; the page keeps whatever order ships)`);

  // ── Numeric policy details ──
  const nq = (numeric, answers, extra) => Object.assign({ _bank: "t", qtype: "numeric", numeric, answers }, extra || {});
  check(gen.numCheck(nq({ integer: true }, ["48"]), "48") && !gen.numCheck(nq({ integer: true }, ["48"]), "48.5") && gen.numCheck(nq({ integer: true }, ["48"]), "48.0"),
    "numeric: integer items take 48 (and 48.0), not 48.5");
  check(gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7.04") && gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7.044") && gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7.035") &&
    !gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7.045") && !gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7.05") && !gen.numCheck(nq({ decimals: 2 }, ["7.04"]), "7"),
    "numeric: decimals 2 takes what rounds (half up) to 7.04: 7.035 to 7.0449…");
  check(gen.numCheck(nq({ range: [70.89, 70.91], decimals: 2 }, ["70.90"]), "70.89") && gen.numCheck(nq({ range: [70.89, 70.91] }, ["70.90"]), "70.91") && !gen.numCheck(nq({ range: [70.89, 70.91] }, ["70.90"]), "70.92"),
    "numeric: range [lo, hi] inclusive");
  check(gen.numCheck(nq({}, ["3.5"]), "7/2") && gen.numCheck(nq({}, ["3.5"]), "3.50") && !gen.numCheck(nq({}, ["3.5"]), "3.51") && gen.numCheck(nq({}, ["-3"]), "-3") && !gen.numCheck(nq({}, ["-3"]), "3"),
    "numeric: equivalent forms of an exact answer; sign matters");
  check(gen.numCheck(nq({}, ["10"], { tolerance: 0.5 }), "10.5") && !gen.numCheck(nq({}, ["10"], { tolerance: 0.5 }), "10.6"), "numeric: absolute tolerance");
  check(gen.numCheck(nq({ entry: "fraction" }, ["11/18"]), "22/36") && !gen.numCheck(nq({ entry: "fraction" }, ["11/18"]), "11/19") && gen.numParse("1/0") === null,
    "numeric: fraction entry takes equivalent fractions; a zero denominator is not a number");
  const fst = { response: "", _num: gen.numPolicy(nq({ entry: "fraction" }, ["11/18"])) };
  fst.response = "11";
  check(!gen.complete(fst) && gen.response(fst) === null, "numeric: fraction entry needs a denominator before it can be submitted");
  check(gen.unitText("m s^-2") === "m s⁻²" && gen.numAnswerText(nq({ unit: "%" }, ["15"])) === "15%" && gen.numAnswerText(nq({ unit: "m" }, ["-7.04"])) === "−7.04 m",
    "numeric: units as text (m s⁻², 15%, −7.04 m)");

  // The harness never ships: render.yaml copies named files only, none under tests/.
  const yaml = read("render.yaml");
  check(!/qtype-harness/.test(yaml) && !/\btests\//.test(yaml.split("buildCommand")[1].split("staticPublishPath")[0]), "render.yaml: tests/qtype-harness.html is not published");

  // ── SAT untouched ──
  const satStore = ctx.LOADER.forPack("sat");
  const sat = ["reading", "writing", "math"].flatMap(s => satStore.expand(s, JSON.parse(read("data/v4/" + s + ".json"))).questions.slice(0, 400));
  check(sat.every(q => Q.of(q) === (q._spr ? Q.get("numeric") : Q.get("mcq-single")) && Q.recordExtra(q) === null && !Q.platform(q)),
    "SAT questions: same type as before, no record fields, not platform");
  check(sat.slice(0, 50).every(q => Q.textHtml(q, q.question) === "M:" + q.question.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]) && Q.stemHtml(q) === Q.textHtml(q, q.question)),
    "SAT questions: text and stem go through the page's mathHtml");
  const satQ = sat.find(q => !q._spr);
  const r0 = Q.get("mcq-single").response({ struck: [false, false, false, false] }, satQ.correct);
  check(JSON.stringify(r0) === JSON.stringify({ picked: satQ.correct, response: null }), "SAT mcq-single response unchanged when no hint was used", r0);
}

// ── Browser: the harness ──
async function harness(items) {
  const { browser } = await L.launch({ autologin: false, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE + "tests/qtype-harness.html", { waitUntil: "load" });
  await page.waitForFunction(() => window.H && document.getElementById("hStatus").textContent !== "Loading…", { timeout: 60000 });
  await page.evaluate(() => H.ready);
  const counts = await page.evaluate(() => Object.fromEntries(Object.entries(H.items).map(([t, l]) => [t, l.length])));
  info("harness lists: " + JSON.stringify(counts));
  const want = {};
  for (const q of items) want[q.qtype] = (want[q.qtype] || 0) + 1;
  check(TYPES.every(t => counts[t] === want[t]), "harness lists exactly the reviewed items of each type", { counts, want });
  check(counts.set > 0 && counts["select-sentence"] === 1, "harness lists the sets and the select-sentence demo");

  // Every item at 360 and 1280: overflow, numbering, order.
  for (const width of [360, 1280]) {
    await page.setViewport({ width, height: 900 });
    const res = await page.evaluate(() => {
      const out = { n: 0, overflow: [], order: [], numbering: [], group: [], targets: [] };
      const types = Object.keys(H.items).filter(t => t !== "set");
      const allSetKids = H.items.set.flatMap(s => s._setKids);
      for (const t of types) {
        H.items[t].forEach((item, i) => {
          H.pick(t, i);
          out.n++;
          const q = H.q, el = document.getElementById("options");
          const doc = document.documentElement;
          if (doc.scrollWidth > doc.clientWidth) out.overflow.push(q._id + " " + doc.scrollWidth);
          // (parts clipped by a box of their own, such as KaTeX's stretchy SVGs, don't overflow)
          const clipped = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/hidden|auto|scroll|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
          const wide = [...document.querySelectorAll(".question-card *")].filter(e => e.getBoundingClientRect().right > doc.clientWidth + 1 && !clipped(e));
          if (wide.length) out.overflow.push(q._id + " " + wide[0].className);
          // stored order: rendered choices are the item's choices, in order
          const shown = [...el.querySelectorAll(".option .option-text")].map(e => e.innerHTML.replace(/<span class="qt-mark"><\/span>$/, ""));
          const opts = t === "quant-comparison" ? QTYPES.QC_OPTIONS : t === "multi-blank" ? q.blanks.flat() : t === "numeric" ? [] : q.options;
          const norm = (h) => { const d = document.createElement("div"); d.innerHTML = h; return d.innerHTML; };
          const expect = opts.map(o => norm(QTYPES.textHtml(q, o)));
          if (JSON.stringify(shown) !== JSON.stringify(expect)) out.order.push(q._id);
          // letters A, B, C… on choices
          const letters = [...el.querySelectorAll(".option .option-letter")].map(e => e.textContent);
          if (letters.some((L, k) => L !== QTYPES.letter(k))) out.numbering.push(q._id + " letters");
          const nums = (sel) => [...el.querySelectorAll(sel)].map(e => e.textContent.trim());
          if (t === "statement-count") {
            const n = nums(".qt-statements .qt-num");
            if (n.length !== q.statements.length || n.some((x, k) => x !== (k + 1) + ".")) out.numbering.push(q._id + " statements " + n.join(","));
            if (!el.querySelector('.qt-statements[aria-label="Statements"]')) out.group.push(q._id);
            if (/\n/.test(q.question) && !el.querySelector(".qt-ask")) out.numbering.push(q._id + " ask line");
          }
          if (t === "match-list") {
            if (el.querySelector(".qt-pairs")) {
              const n = nums(".qt-pairs tbody th.qt-num");
              if (n.some((x, k) => x !== String(k + 1)) || n.length !== q.listI.length) out.numbering.push(q._id + " pairs " + n.join(","));
            } else {
              const lists = [...el.querySelectorAll(".qt-list")];
              const I = [...lists[0].querySelectorAll(".qt-num")].map(e => e.textContent);
              const II = [...lists[1].querySelectorAll(".qt-num")].map(e => e.textContent);
              const digits = q.options.every(o => /^\s*[A-Z]\s*-\s*\d/.test(o));
              if (I.some((x, k) => x !== QTYPES.letter(k)) || II.some((x, k) => x !== (digits ? String(k + 1) : QTYPES.roman(k + 1)))) out.numbering.push(q._id + " lists " + I.join("") + "/" + II.join(","));
              if (!lists.every(l => l.getAttribute("role") === "group" && l.getAttribute("aria-label"))) out.group.push(q._id);
            }
          }
          if (t === "multi-blank") {
            const legends = [...el.querySelectorAll("fieldset.qt-blank-group > legend")].map(e => e.textContent);
            const want = q.blanks.length > 1 ? q.blanks.map((_, b) => "Blank (" + QTYPES.roman(b + 1).toLowerCase() + ")") : ["Blank"];
            if (JSON.stringify(legends) !== JSON.stringify(want)) out.numbering.push(q._id + " blanks " + legends.join(","));
            if (document.querySelectorAll("#questionText .qt-blank-mark").length !== q.blanks.length) out.numbering.push(q._id + " blank marks");
          }
          if (t === "assertion-reason" && nums(".qt-ar dt").join("|") !== "Assertion (A)|Reason (R)") out.numbering.push(q._id + " A/R");
          if (t === "quant-comparison" && nums(".qt-qc-title").join("|") !== "Quantity A|Quantity B") out.numbering.push(q._id + " QC");
          if (!el.getAttribute("role") || !el.getAttribute("aria-label")) out.group.push(q._id + " options");
          // the choices' own labelled group (mcq-single: the answer area itself)
          if (t !== "numeric" && !(t === "mcq-single" ? el.matches('[role="group"][aria-label]') : el.querySelector('[role="group"][aria-label], fieldset > legend'))) out.group.push(q._id + " choices");
          if (innerWidth <= 400) for (const b of el.querySelectorAll(".option, input")) {
            const r = b.getBoundingClientRect();
            if (r.height < 44 && r.width > 0) out.targets.push(q._id + " " + Math.round(r.height));
          }
        });
      }
      // Set children with their stimulus.
      H.pick("set", 0);
      out.setKids = allSetKids.length;
      return out;
    });
    check(res.n === items.length + 1, `${width}px: every item rendered (${res.n})`);
    check(res.overflow.length === 0, `${width}px: no horizontal overflow on any item`, res.overflow.slice(0, 5));
    check(res.order.length === 0, `${width}px: every item's choices shown in stored order`, res.order.slice(0, 5));
    check(res.numbering.length === 0, `${width}px: numbering present (choices A…, statements 1…, List I A… / List II I… or 1…, pairs 1…, blanks (i)…, A/R, QC)`, res.numbering.slice(0, 5));
    check(res.group.length === 0, `${width}px: labelled groups (options, choices, statements, lists, blanks)`, res.group.slice(0, 5));
    if (width === 360) check(res.targets.length === 0, "360px: every choice and input is at least 44px tall", res.targets.slice(0, 5));
  }

  // One item of each type in each bank, by keyboard: right, then wrong.
  const plan = await page.evaluate(() => {
    const out = [];
    for (const t of Object.keys(H.items)) {
      if (t === "set") continue;
      const seen = new Set();
      H.items[t].forEach((q, i) => { if (!seen.has(q._bank)) { seen.add(q._bank); out.push({ t, i, bank: q._bank, id: q._id }); } });
    }
    // and a multi-blank with 3 blanks, a fraction-entry numeric, a "how many pairs" match-list
    const extra = (t, f) => { const i = H.items[t].findIndex(f); if (i >= 0 && !out.some(p => p.t === t && p.i === i)) out.push({ t, i, bank: H.items[t][i]._bank, id: H.items[t][i]._id }); };
    extra("multi-blank", q => q.blanks.length === 3);
    extra("multi-blank", q => q.blanks.length === 2);
    extra("numeric", q => q.numeric && q.numeric.entry === "fraction");
    extra("numeric", q => q.numeric && q.numeric.range);
    extra("match-list", q => /pair/.test(q.question) && !/^[A-Z]-/.test(q.options[0]));
    extra("match-list", q => /^[A-Z]-\d/.test(q.options[0]));
    return out;
  });
  info("keyboard runs: " + plan.length);
  const shotsByType = {};
  const kb = { right: [], wrong: [], review: [], hint: [], focus: [], dark: [], after: [] };
  for (const width of [1280, 360]) {
    await page.setViewport({ width, height: 900 });
    for (const p of plan) {
      if (width === 360 && plan.findIndex(x => x.t === p.t) !== plan.indexOf(p)) continue; // phones: first of each type
      for (const right of [true, false]) {
        const keys = await page.evaluate((p, right) => {
          H.pick(p.t, p.i);
          document.getElementById("questionCard").focus();
          const q = H.q, t = QTYPES.of(q);
          const L = (i) => QTYPES.letter(i).toLowerCase();
          if (t.name === "numeric") {
            let a = (q.answers && q.answers[0]) || String(q.numeric.range[0]);
            if (!right) {
              const [n, d] = a.split("/");
              a = d ? String(Number(n) + Number(d)) + "/" + d : String(Math.round((Number(a) + 3.7) * 100) / 100);
              if (q.numeric && q.numeric.integer) a = String(Math.round(Number(a)));
            }
            return { typed: a, fraction: !!(q.numeric && q.numeric.entry === "fraction") };
          }
          if (t.name === "mcq-multi" || t.name === "select-two") {
            const key = q.correct;
            if (right) return { keys: key.map(L) };
            const other = q.options.map((_, i) => i).filter(i => !key.includes(i));
            return { keys: t.name === "select-two" ? [L(key[0]), L(other[0])] : key.slice(1).concat(other.slice(0, 1)).map(L).concat(key.length === 1 ? [] : []) };
          }
          if (t.name === "multi-blank") {
            let n = 0; const starts = q.blanks.map(b => { const s = n; n += b.length; return s; });
            return { keys: q.correct.map((k, b) => L(starts[b] + (right ? k : (k + 1) % q.blanks[b].length))) };
          }
          const k = t.choices(q);
          const pick = right ? q.correct : (q.correct + 1) % k;
          return { keys: [right ? L(pick) : String(pick + 1)] };
        }, p, right);
        if (right && await page.evaluate(() => !!H.q.hint)) await page.keyboard.press("h");
        if (keys.typed !== undefined) {
          if (keys.fraction) {
            const [n, d] = keys.typed.split("/");
            await page.keyboard.type(n);
            await page.keyboard.press("Tab");
            await page.keyboard.type(d);
          } else await page.keyboard.type(keys.typed);
        } else for (const k of keys.keys) await page.keyboard.press(k);
        await page.keyboard.press("Enter");
        const got = await page.evaluate(() => ({
          fb: document.getElementById("feedback").hidden ? null : document.getElementById("feedback").className,
          rec: H.record, res: H.result, resp: H.resp,
          hintShown: !document.getElementById("hintBox").hidden,
          review: document.getElementById("hReview").innerHTML,
          lead: document.getElementById("feedbackExpl").innerHTML,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          // statements and list entries in the review are not counted as review items
          badges: [...document.querySelectorAll("#hReview .qt-review-parts li")].filter(li => getComputedStyle(li, "::before").content !== "none").length,
        }));
        const tag = `${p.t} ${p.id} ${width}px ${right ? "right" : "wrong"}`;
        if (got.badges) kb.review.push(tag + " review numbers its statements/list entries as review items");
        if (!got.fb || !got.rec || got.fb.includes(right ? "wrong" : "correct") || got.rec.isCorrect !== right || got.res.correct !== right) (right ? kb.right : kb.wrong).push(tag + " " + JSON.stringify({ fb: got.fb, res: got.res, typed: keys }));
        if (!/review-a/.test(got.review) || !/detail-explanation/.test(got.review) || (got.rec && got.rec.qtype !== p.t)) kb.review.push(tag);
        if (p.t === "statement-count" && !/class="qt-num"[^>]*>1\.</.test(got.review)) kb.review.push(tag + " statements unnumbered in review");
        if (p.t === "match-list" && !/qt-num/.test(got.review)) kb.review.push(tag + " lists unnumbered in review");
        if ((p.t === "mcq-multi" || p.t === "select-two") && !/qt-review-summary/.test(got.review)) kb.review.push(tag + " no partial summary");
        if (right && got.hintShown && !(got.resp.hinted === true && got.res.hinted === true && got.rec.hinted === true && /Hint used/.test(got.review))) kb.hint.push(tag);
        if (got.overflow) kb.after.push(tag);
        if (right && !shotsByType[p.t + width]) {
          shotsByType[p.t + width] = true;
          const f = path.join(SHOTS, `${p.t}-${width}-answered.png`);
          await page.screenshot({ path: f, fullPage: true });
        }
      }
      // Focus is visible on a choice reached with Tab.
      if (width === 1280 && p.t !== "numeric") {
        const focus = await page.evaluate((p) => { H.pick(p.t, p.i); document.getElementById("questionCard").focus(); return true; }, p);
        let ok = false;
        for (let k = 0; k < 30 && focus; k++) {
          await page.keyboard.press("Tab");
          const f = await page.evaluate(() => {
            const a = document.activeElement;
            if (!a || !a.classList.contains("option")) return null;
            const cs = getComputedStyle(a);
            return { fv: a.matches(":focus-visible"), outline: cs.outlineStyle, width: cs.outlineWidth };
          });
          if (f) { ok = f.fv && f.outline !== "none" && f.width !== "0px"; break; }
        }
        if (!ok) kb.focus.push(p.t + " " + p.id);
      }
    }
  }
  check(kb.right.length === 0, "keyboard only: the key is marked right (every type, one item per bank, 1280 and 360)", kb.right.slice(0, 4));
  check(kb.wrong.length === 0, "keyboard only: another answer is marked wrong", kb.wrong.slice(0, 4));
  check(kb.review.length === 0, "review view: answer line, options, explanation, numbering, partial summary", kb.review.slice(0, 4));
  check(kb.hint.length === 0, "hint flow: a hinted answer is recorded hinted (response, result, record, review)", kb.hint.slice(0, 4));
  check(kb.focus.length === 0, "focus is visible on a choice reached with Tab", kb.focus.slice(0, 4));
  check(kb.after.length === 0, "no horizontal overflow after answering (feedback and review)", kb.after.slice(0, 4));

  // Set: the stimulus (the set type's renderer) and each child answerable.
  await page.setViewport({ width: 1280, height: 900 });
  const setRes = await page.evaluate(() => {
    const out = [];
    H.items.set.forEach((s, i) => {
      H.pick("set", i);
      const box = document.createElement("div");
      QTYPES.get("set").render(box, { _bank: s._bank, stimulus: s.passage });
      const paras = box.querySelectorAll(".qt-para").length;
      const shown = document.getElementById("passageBox");
      if (!paras || shown.hidden || shown.querySelectorAll(".qt-para").length !== paras) out.push(s._setId + " stimulus");
      s._setKids.forEach((id, k) => {
        H.setKid(k);
        if (H.q._id !== id || document.getElementById("passageBox").hidden) out.push(s._setId + " child " + k);
      });
      const set = QTYPES.get("set");
      if (set.response({}) !== null || set.complete({}) || set.score() !== false) out.push(s._setId + " answerable");
    });
    return { bad: out, n: H.items.set.length };
  });
  check(setRes.bad.length === 0, `set: ${setRes.n} sets draw their stimulus (paragraphs) and every child shows under it; a set itself takes no answer`, setRes.bad.slice(0, 4));
  await page.evaluate(() => H.pick("set", 0));
  await page.screenshot({ path: path.join(SHOTS, "set-1280.png"), fullPage: true });

  // Dark mode: the theme tokens apply to the new parts.
  const dark = await page.evaluate(() => {
    const still = document.createElement("style");
    still.textContent = "*, *::before, *::after { transition: none !important; }";   // read colours after the switch, not mid-transition
    document.head.appendChild(still);
    const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
    const out = [];
    for (const [t, sel] of [["statement-count", ".qt-statement"], ["match-list", ".qt-list"], ["assertion-reason", ".qt-ar-row"], ["quant-comparison", ".qt-qc-col"], ["multi-blank", ".qt-blank-group"], ["mcq-multi", ".qt-multi .option"], ["select-sentence", ".qt-sentence"], ["numeric", ".spr"]]) {
      H.pick(t, 0);
      H.setDark(false);
      const el = document.querySelector("#options " + sel);
      const light = { bg: getComputedStyle(el).backgroundColor, ink: getComputedStyle(el).color };
      H.setDark(true);
      const d = { bg: getComputedStyle(el).backgroundColor, ink: getComputedStyle(el).color };
      const card = getComputedStyle(document.getElementById("questionCard")).backgroundColor;
      if (lum(d.ink) < 0.6 || lum(card) > 0.2 || light.ink === d.ink) out.push(t + " " + JSON.stringify({ light, d, card }));
    }
    still.remove();
    return out;
  });
  check(dark.length === 0, "dark mode: light text on dark surfaces for every new part", dark);
  for (const t of ["statement-count", "match-list", "multi-blank", "numeric", "select-two", "quant-comparison"]) {
    await page.setViewport({ width: 360, height: 900 });
    await page.evaluate((t) => { H.setDark(true); H.pick(t, 0); }, t);
    await page.screenshot({ path: path.join(SHOTS, `${t}-360-dark.png`), fullPage: true });
  }
  await page.evaluate(() => H.setDark(false));

  // Cross-out still works on the single-answer types with structured stems.
  const strike = await page.evaluate(() => {
    H.pick("statement-count", 0);
    const q = H.q;
    document.getElementById("options").classList.add("strike-mode");
    const btns = document.querySelectorAll("#options .strike-btn");
    btns[q.correct].click();
    const struck = document.querySelectorAll("#options .option")[q.correct].classList.contains("struck");
    document.querySelectorAll("#options .option")[q.correct].click();
    const restored = !document.querySelectorAll("#options .option")[q.correct].classList.contains("struck") && H.selectedIdx === q.correct;
    return { n: btns.length, struck, restored };
  });
  check(strike.n > 0 && strike.struck && strike.restored, "statement-count: cross-out and choosing a crossed-out answer restores it, as mcq-single", strike);

  const errs = log.errors.concat(log.console.filter(c => !/favicon/.test(c)));
  // (with the failed requests' URLs: a console line says only "Failed to load resource")
  check(errs.length === 0, "harness: no console errors", { errs: errs.slice(0, 5), failed: log.failed.filter(f => !/favicon/.test(f)).slice(0, 5) });
  await browser.close();
}

// ── Browser: script.js's runner with platform items ──
async function appRunner() {
  const { browser } = await L.launch({ viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => typeof currentQuestions !== "undefined" && typeof beginSet === "function" && !document.getElementById("landing").hidden || !document.getElementById("onboarding").hidden, { timeout: 60000 });
  const picked = await page.evaluate(async () => {
    const m = await LOADER.fetchJson("content-preview/packs/gre/manifest.json");
    LOADER.register({ ...m, pack: "e22-gre" });
    const st = LOADER.forPack("e22-gre");
    const qs = (await st.loadChunks(st.chunkIds())).flatMap(d => d.questions);
    const m2 = await LOADER.fetchJson("content-preview/packs/upsc-pre/manifest.json");
    LOADER.register({ ...m2, pack: "e22-upsc" });
    const st2 = LOADER.forPack("e22-upsc");
    const qs2 = (await st2.loadChunks(st2.chunkIds())).flatMap(d => d.questions);
    const find = (list, f) => ({ ...list.find(f) });
    const set = [
      find(qs, q => q.qtype === "mcq-multi" && !q._set),
      find(qs, q => q.qtype === "multi-blank" && q.blanks.length === 2),
      find(qs, q => q.qtype === "numeric" && q.numeric && q.numeric.entry !== "fraction"),
      find(qs2, q => q.qtype === "match-list"),
      find(qs2, q => q.qtype === "statement-count"),
      find(qs, q => q.qtype === "quant-comparison"),
    ];
    currentQuestions = set;
    beginSet("Platform types");
    return set.map(q => q.qtype + " " + q._id);
  });
  info("app runner items: " + picked.join(", "));
  const results = [];
  for (let i = 0; i < picked.length; i++) {
    const plan = await page.evaluate(() => {
      const q = currentQuestions[currentIndex];
      const L = (i) => QTYPES.letter(i).toLowerCase();
      if (q.qtype === "numeric") return { typed: q.answers[0] };
      if (q.qtype === "mcq-multi") return { keys: q.correct.map(L) };
      if (q.qtype === "multi-blank") { let n = 0; const s = q.blanks.map(b => { const x = n; n += b.length; return x; }); return { keys: q.correct.map((k, b) => L(s[b] + k)) }; }
      return { keys: [L(q.correct)] };
    });
    if (plan.typed !== undefined) await page.keyboard.type(plan.typed);
    else for (const k of plan.keys) await page.keyboard.press(k);
    await page.keyboard.press("Enter");
    const r = await page.evaluate(() => {
      const q = currentQuestions[currentIndex];
      const rec = answerHistory[answerHistory.length - 1];
      return { q: q.qtype, correct: !feedback.hidden && feedback.classList.contains("correct"), rec: rec && { qtype: rec.qtype, bank: rec.bank, isCorrect: rec.isCorrect },
        stem: document.getElementById("questionText").innerHTML.slice(0, 80), review: rec ? reviewItemHtml(rec) : "" };
    });
    results.push(r);
    await page.keyboard.press("Enter"); // Next
  }
  check(results.length === picked.length && results.every(r => r.correct && r.rec && r.rec.qtype === r.q && r.rec.bank && r.rec.isCorrect),
    "app (script.js runner): platform items answer by keyboard through the real hooks (choose, typed input, records with qtype and bank)", results.map(r => ({ q: r.q, correct: r.correct, rec: r.rec })));
  check(results.every(r => /review-a/.test(r.review) && /detail-options/.test(r.review)), "app: reviewItemHtml draws each platform record");
  check(!/\{\{1\}\}/.test(results[1].stem) && results.find(r => r.q === "statement-count") && true, "app: multi-blank stem shows blanks, not {{1}}", results[1].stem);
  const onResults = await page.evaluate(() => !document.getElementById("results").hidden);
  info("app: results screen after the set: " + onResults);
  const errs = log.errors;
  check(errs.length === 0, "app: no page errors", errs.slice(0, 5));
  await browser.close();
}

(async () => {
  const ctx = realm();
  const { items, authored } = platformItems(ctx);
  check(items.length > 400, "reviewed items loaded from the built chunks (" + items.length + ")");
  nodeChecks(ctx, items, authored);
  if (process.argv[2] !== "node") {
    await ownSite();
    try {
      await harness(items);
      await appRunner();
    } finally { await L.stopServer(own); }
  }
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); L.summary(); process.exit(1); });
