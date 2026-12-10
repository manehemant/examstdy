#!/usr/bin/env node
/*
 * Release 20 (scholar-r20): no student-facing "easy" label (owner copy rules; tester low 2 on
 * 7aa18ac0: core/runner.js said "These weak spots are easy questions. Practice now starts at medium,
 * so they're set aside.").
 *  1. Source: the runner's line for a weak-spot review whose questions are all under the practice
 *     floor is now "These weak spots aren't part of practice any more, so they're set aside.", with
 *     its Marathi in core/strings.js (q.weakSetAside). No string literal in core/*.js that reads as
 *     words (has a space) says "easy" or "सोप…"; no core/strings.js wording does; index.html says
 *     neither anywhere. Code identifiers, keys and comments are left alone (single-word literals
 *     such as the level name "easy" are keys, not labels).
 *  2. Browser: such a review (RUNNER.start with review IDs all rated easy in a pack whose banks
 *     keep easy items, JEE Main) serves nothing and shows the new line in English and in Marathi.
 *
 *   node tests/scholar-r20-test.js         Node, then the browser
 *   node tests/scholar-r20-test.js node    without the browser
 *
 * Port: SCHOLAR_R20_UI_PORT (default 5987).
 */
"use strict";
const fs = require("fs");
const path = require("path");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const LINE = { en: "These weak spots aren't part of practice any more, so they're set aside.", mr: "हे कच्चे प्रश्न आता सरावात नाहीत, म्हणून ते बाजूला ठेवले आहेत." };
const EASY = /\beasy\b|सोप/i;

// The string literals of a JS source (quotes and template parts), comments and regex literals
// skipped. A small lexer is enough for this repo's style; a regex is told from a division by the
// last significant character before the slash.
function literals(src) {
  const out = [];
  let i = 0, last = "";
  const regexBefore = (c, word) => !c || /[(,=:[!&|?{};+\-*%<>~^]/.test(c) || /^(return|typeof|case|in|of|void|delete|throw)$/.test(word);
  let word = "";
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && n === "*") { i = src.indexOf("*/", i + 2); i = i < 0 ? src.length : i + 2; continue; }
    if (c === "'" || c === '"' || c === "`") {
      let j = i + 1, s = "", depth = 0;
      while (j < src.length) {
        const d = src[j];
        if (d === "\\") { s += src.slice(j, j + 2); j += 2; continue; }
        if (c === "`" && d === "$" && src[j + 1] === "{") { depth++; s += " "; j += 2; continue; }
        if (c === "`" && depth && d === "}") { depth--; j++; continue; }
        if (!depth && d === c) break;
        if (!depth) s += d;
        j++;
      }
      out.push(s); i = j + 1; last = c; word = ""; continue;
    }
    if (c === "/" && regexBefore(last, word)) {
      let j = i + 1, cls = false;
      while (j < src.length && src[j] !== "\n") { const d = src[j]; if (d === "\\") { j += 2; continue; } if (d === "[") cls = true; else if (d === "]") cls = false; else if (d === "/" && !cls) break; j++; }
      i = j + 1; while (/[a-z]/i.test(src[i] || "")) i++; last = "/"; word = ""; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) { word = /[\w$]/.test(last) ? word + c : c; } else word = "";
    last = c; i++;
  }
  return out;
}

// ── Node ──
function nodeChecks() {
  // The lexer itself: a literal is found, a comment and a regex are not.
  const probe = literals('const a = "x easy y"; // "an easy one"\nconst r = /, easy$/; const b = `t ${a} easy go`;');
  check(probe.length === 2 && EASY.test(probe[0]) && EASY.test(probe[1]), "lexer: finds string and template literals, skips comments and regexes", probe);

  const rn = read("core/runner.js");
  check(rn.includes('backHome("' + LINE.en + '")') && !/weak spots are easy|easy questions\. Practice/.test(rn), "1: core/runner.js has the new set-aside line, not the old one");

  const S = (require(path.join(ROOT, "core", "strings.js")), globalThis.I18N_STRINGS);
  const e = S && S["q.weakSetAside"];
  check(!!e && e.en === LINE.en && e.mr === LINE.mr && e.dom !== false, "1: core/strings.js q.weakSetAside has the runner's English and its Marathi (matched on the page)", e);
  const words = [];
  for (const [k, v] of Object.entries(S || {})) for (const t of [v.en, v.mr, v.parent && v.parent.en, v.parent && v.parent.mr]) if (typeof t === "string" && EASY.test(t)) words.push(k + ": " + t);
  check(words.length === 0, "1: no core/strings.js wording (English, Marathi or parents') says easy or सोप…", words);

  const core = fs.readdirSync(path.join(ROOT, "core")).filter(f => f.endsWith(".js"));
  const hits = [];
  for (const f of core) for (const s of literals(read("core/" + f))) if (/\s/.test(s.trim()) && EASY.test(s)) hits.push(f + ": " + s.slice(0, 120));
  check(core.length > 10 && hits.length === 0, `1: no worded string literal in core/*.js (${core.length} files) says easy or सोप…`, hits);

  const idx = read("index.html");
  check(!EASY.test(idx), "1: index.html says neither easy nor सोप… anywhere", (idx.match(/.{0,60}(\beasy\b|सोप).{0,40}/i) || [])[0]);

  // Versions.
  const v = (re) => Number((re.exec(idx) || [])[1]);
  const sw = /const SHELL_VERSION = "(\d+)"/.exec(read("sw.js"));
  check(v(/core\/strings\.js\?v=(\d+)/) >= 32 && v(/core\/runner\.js\?v=(\d+)/) >= 45 && Number(sw && sw[1]) >= 164,
    "versions: strings v32, runner v45, SHELL_VERSION 164 (or later)", sw && sw[1]);
}

// ── Browser ──
const noise = /favicon|Failed to load resource|net::/;

async function review(browser, base, errors, lang) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on("pageerror", err => errors.push(lang + ": " + err.message));
  page.on("console", m => { if (m.type() === "error" && !noise.test(m.text())) errors.push(lang + ": " + m.text()); });
  await page.evaluateOnNewDocument((lg) => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false, backend: "mock", autologin: "9" });
    try { localStorage.setItem("examstdy.lang", lg); } catch (_) {}
  }, lang);
  await page.setViewport({ width: 360, height: 740 });
  await page.goto(base + "jee-main/", { waitUntil: "networkidle0", timeout: 90000 });
  await page.waitForFunction(() => window.RUNNER && RUNNER.pack() && RUNNER.pack().id === "jee-main" && window.I18N, { timeout: 30000 });
  const r = await page.evaluate(async () => {
    const pid = RUNNER.pack().id, C = RUNNER.ctxFor(RUNNER.pack());
    const all = [].concat(...(await C.store.ensureChunks(C.order.slice())).map(d => d.questions));
    const ids = all.filter(q => !q._pyq && q._levels && q._levels[pid] && !VARIETY.servable(q._levels[pid])).map(q => q._id).slice(0, 5);
    if (ids.length) await RUNNER.start({ ids, review: true, length: ids.length });
    return { ids: ids.length, lang: I18N.lang() };
  });
  // The line appears (backHome sets it after the home opens).
  r.note = await page.waitForFunction(() => { const n = document.getElementById("pfHomeNote"); return n && !n.hidden && n.textContent && !/…$/.test(n.textContent) ? n.textContent : false; }, { timeout: 15000 })
    .then(h => h.jsonValue()).catch(() => null);
  Object.assign(r, await page.evaluate(() => {
    const quiz = document.getElementById("pfQuiz");
    return { quiz: !!(quiz && !quiz.hidden && quiz.getClientRects().length), state: !!RUNNER.state() };
  }));
  await ctx.close();
  return r;
}

async function browserChecks() {
  const RS = require("./route-server");
  const port = Number(process.env.SCHOLAR_R20_UI_PORT || 5987);
  const pub = RS.build();
  const { server } = await RS.start({ port, dir: pub });
  const base = "http://127.0.0.1:" + port + "/";
  info("serving " + base);
  const errors = [];
  const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 360, height: 740 } });
  try {
    for (const lang of ["en", "mr"]) {
      const r = await review(browser, base, errors, lang);
      check(r.ids > 0, `2 (${lang}): JEE Main has questions under the floor to review (${r.ids})`, r);
      check(r.lang === lang && r.note === LINE[lang] && !r.quiz && !r.state, `2 (${lang}): a review of only floored weak spots serves nothing and says "${LINE[lang]}"`, r);
      check(!EASY.test(r.note || ""), `2 (${lang}): the line doesn't say easy`, r.note);
    }
  } catch (e) { check(false, "browser: ran to the end", String(e.stack || e).slice(0, 600)); } finally { await browser.close(); }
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
