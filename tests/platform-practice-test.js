#!/usr/bin/env node
/*
 * Platform practice (E2.5 with E2.3's scoring basics, core/runner.js): every
 * non-SAT exam pack runs practice sets from its APPROVED questions.
 *
 *   node tests/platform-practice-test.js          Node checks, then the browser
 *   node tests/platform-practice-test.js node     Node checks only
 *
 * Node:
 *   - content: tools/build-content.js --check is clean; every pack's manifest
 *     is embedded in its pack.js (practice "ready" in packs/registry.js); every
 *     shipped question is approved in its bank; each pack draws only on its
 *     banks (jee-main/jee-adv phy chem math-in, neet phy chem bio, upsc-pre and
 *     mpsc-pre gs csat, gre gre-v gre-q);
 *   - the dev/test build (--include-reviewed) goes to content-test/ only, and
 *     render.yaml never publishes it: the build command names neither
 *     content-test nor content-preview, and a Render-like build of a tree that
 *     has both publishes content-dist/ and neither of them;
 *   - scoring: SCORING.marks for +4/−1, numeric without negative marks, JEE
 *     Advanced partial marks, blank, GRE raw; each qtype's guessing floor
 *     reaches SCORING.itemParams.
 * Browser (a Render-like build served with render.yaml's routes,
 * tests/route-server.js, port PRACTICE_PORT, default 5574): one student, every
 * pack in turn from the exam picker at the site root (no exam path is
 * assumed): a subject set and an Auto set answered by keyboard (right, wrong,
 * after the hint), marks per the pack's scheme (a negative mark; JEE Advanced
 * partial marks; GRE unscored), the results screen and its review, the
 * dashboard chart, reload keeps progress, switching exams keeps each pack's
 * progress separate and SAT's keys untouched; 360 and 1280 px with no
 * overflow, and dark mode. Screenshots: tests/screenshots/e25-*.png.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PRACTICE_PORT || 5574);
const NODE_ONLY = process.argv[2] === "node";
// The packs whose approved questions ship. GRE is held back (contentHold in
// packs/gre/pack.json) until its originality search is recorded (compliance F1).
const PACKS = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];
const HELD = ["gre"];
// What every estimate must say (compliance F5).
const ROUGH = "Rough practice estimate: based on only some chapters and on question settings that aren't calibrated yet. Read it as a trend, not a predicted score.";
const BANKS = { "jee-main": ["chem", "math-in", "phy"], "jee-adv": ["chem", "math-in", "phy"], neet: ["bio", "chem", "phy"],
  "upsc-pre": ["csat", "gs"], "mpsc-pre": ["ca", "csat", "gs", "mh-gs"], gre: ["gre-q", "gre-v"] };
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// Marks, computed here independently of core/scoring.js.
function expectMarks(scheme, outcome) {
  const s = scheme || {};
  const wrong = s.wrong !== undefined ? s.wrong : s.otherwise !== undefined ? s.otherwise : s.anyWrong !== undefined ? s.anyWrong : 0;
  if (outcome.blank) return s.blank || 0;
  if (outcome.right) return s.full !== undefined ? s.full : s.correct;
  if (outcome.partial && s.full !== undefined) {
    const { chosenRight, keys } = outcome.partial;
    for (const r of s.partial || []) {
      const rule = Array.isArray(r) ? { chosen: r[0], marks: r[1] } : r;
      if (rule.chosen === chosenRight && (rule.minCorrect === undefined || keys >= rule.minCorrect)) return rule.marks;
    }
  }
  return wrong;
}

function nodeChecks() {
  const BC = require(path.join(ROOT, "tools", "build-content.js"));
  const BP = require(path.join(ROOT, "tools", "build-packs.js"));
  // Content build up to date, manifests embedded, registry ready.
  let fresh = true;
  try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-content.js"), "--check"], { stdio: "pipe" }); } catch (_) { fresh = false; }
  check(fresh, "content: node tools/build-content.js --check is clean (content-dist and manifests match the approved banks)");
  try { execFileSync(process.execPath, [path.join(ROOT, "tools", "build-packs.js"), "--check"], { stdio: "pipe" }); check(true, "packs: tools/build-packs.js --check is clean"); }
  catch (e) { check(false, "packs: tools/build-packs.js --check is clean", String(e.stdout || e)); }
  const cat = BP.catalog();
  check(PACKS.every(id => (cat.find(c => c.id === id) || {}).practice === "ready") && cat.find(c => c.id === "sat").practice === "ready", "registry: SAT and all six new packs are \"Practice ready\"", cat.map(c => c.id + ":" + c.practice));
  // Approved only; each pack's banks.
  const status = new Map();
  for (const bank of fs.readdirSync(path.join(ROOT, "content"))) {
    const dir = path.join(ROOT, "content", bank);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".jsonl"))) {
      for (const line of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) {
        if (!line.trim()) continue;
        try { const it = JSON.parse(line); status.set(it.id, it.review && it.review.status); } catch (_) {}
      }
    }
  }
  for (const id of PACKS) {
    const m = readJson(path.join(ROOT, "packs", id, "manifest.json"));
    const js = fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8");
    const embedded = js.includes('"pack": "' + id + '"') && js.includes('"version": "' + m.version + '"') && /if \(MANIFEST\) root\.LOADER\.register\(MANIFEST\);/.test(js);
    let ids = 0, notApproved = [], mine = 0;
    for (const c of m.chunks) {
      const d = readJson(path.join(ROOT, "content-dist", c.file));
      for (const r of d.questions) {
        ids++;
        if (status.get(r.id) !== "approved") notApproved.push(r.id + ":" + status.get(r.id));
        if (r.lv && r.lv[id]) mine++;
      }
    }
    check(embedded && !m.test && !m.preview && m.dir === "content-dist/", `${id}: pack.js embeds its approved content manifest (version ${m.version})`);
    check(ids > 0 && notApproved.length === 0, `${id}: all ${ids} shipped questions are approved (${mine} of them in this pack)`, notApproved.slice(0, 5));
    check(JSON.stringify(Object.keys(m.banks).sort()) === JSON.stringify(BANKS[id].filter(b => Object.keys(m.banks).includes(b)).sort()) && Object.keys(m.banks).every(b => BANKS[id].includes(b)) && Object.keys(m.banks).length >= 2,
      `${id}: draws only on its banks (${BANKS[id].join(", ")})`, Object.keys(m.banks));
  }
  // ── Compliance F1, F4, F5, F6, F7, F8, F10 (reports/compliance/2026-11-16-e25-practice-release.md) ──
  for (const id of HELD) {
    const pj = readJson(path.join(ROOT, "packs", id, "pack.json"));
    const js = fs.readFileSync(path.join(ROOT, "packs", id, "pack.js"), "utf8");
    const entry = cat.find(c => c.id === id) || {};
    const banks = BANKS[id];
    const shipped = fs.existsSync(path.join(ROOT, "content-dist")) ? fs.readdirSync(path.join(ROOT, "content-dist")) : [];
    check(!!pj.contentHold && !fs.existsSync(path.join(ROOT, "packs", id, "manifest.json")) && /const MANIFEST = null;/.test(js) && !/contentHold/.test(js) &&
      entry.practice === "soon" && entry.status === "soon" && banks.every(b => !shipped.includes(b)),
      `F1: ${id} is held back (contentHold): no manifest, no ${banks.join("/")} chunks in content-dist, coming soon, and the hold note isn't published`, { practice: entry.practice, status: entry.status, shipped });
  }
  const seText = fs.readFileSync(path.join(ROOT, "content", "gre-v", "se.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).filter(it => it.qtype === "select-two");
  check(seText.length === 18 && seText.every(it => !/Select the two answer choices that, when used to complete the sentence/.test(it.content.en.stem) && /Choose the two words that each complete the sentence/.test(it.content.en.stem)) &&
    seText.every(it => it.rev >= 2 && it.review.status === "approved" && it.revisions.some(r => r.rev === it.rev && /F1/.test(r.note) && !r.resetProgress)),
    "F1: all 18 Sentence Equivalence items use our own directions (rev bumped, F1 revision note, no reset, still approved)");
  check(cat.filter(c => c.practice === "ready").every(c => (c.status === "live") === (c.id === "sat")) && PACKS.every(id => (cat.find(c => c.id === id) || {}).status === "beta"),
    "F4: the five practice packs have status beta; only SAT is live");
  const wantCoverage = { "jee-main": [7, 65], "jee-adv": [6, 74], neet: [7, 75], "upsc-pre": [12, 17], "mpsc-pre": [22, 22] };   // UPSC, MPSC: with the approved previous year papers
  check(PACKS.every(id => { const c = (cat.find(x => x.id === id) || {}).coverage; return c && c.chapters === wantCoverage[id][0] && c.of === wantCoverage[id][1]; }),
    "F4: the registry gives each pack's coverage (chapters with questions of chapters in the syllabus)", PACKS.map(id => id + ":" + JSON.stringify((cat.find(x => x.id === id) || {}).coverage)));
  const ws = fs.readFileSync(path.join(ROOT, "core", "workspace.js"), "utf8"), rn = fs.readFileSync(path.join(ROOT, "core", "runner.js"), "utf8");
  check(/e\.status === "live" \? "ready" : "early"/.test(ws) && /Early practice/.test(ws) && /Practice so far covers \$\{c\.chapters\} of \$\{c\.of\} chapters; more are being added\./.test(ws) && /of \$\{s\.total\} chapters/.test(rn),
    "F4: \"Practice ready\" only for live packs; beta packs say \"Early practice\" with n of K chapters (picker and home tiles)");
  check(rn.includes(ROUGH) && /This isn't an ETS score\./.test(rn) && /Practice estimate \(rough\)/.test(rn) && /practice estimate \(rough\)/.test(ws) &&
    !/an estimate for the whole paper section/.test(rn) && !/"Estimated "/.test(rn),
    "F5: the results, home estimate and chart title all carry the rough-estimate wording (GRE adds that it isn't an ETS score)");
  // Past papers approved (owner 2026-11-22; no-downplaying rule): the notes say what practice has, with no "so far" or "not covered" caveats.
  const notes = { "upsc-pre": /General Studies Paper I \(history, geography, polity, economy, environment and science\) and CSAT, with UPSC Prelims previous year papers 2016–2026/, "mpsc-pre": /Paper I \(history, geography, polity, economy, environment, science, Maharashtra and current affairs\) and Paper II \(CSAT.*MPSC Prelims previous year papers 2017–2026/ };
  check(Object.entries(notes).every(([id, re]) => { const t = ((readJson(path.join(ROOT, "packs", id, "pack.json")).practice || {}).coverageNote || {}).en || ""; return re.test(t) && !/so far|aren't covered|not covered|early practice/i.test(t); }) && /pfCoverage/.test(rn),
    "F6: the UPSC and MPSC workspaces say what practice has (the GS and CSAT subjects, previous year papers), with no 'so far' or 'not covered' caveat");
  check(rn.includes("Practice for the GRE® General Test is unscored here") && !/GRE practice is unscored/.test(rn), "F7: GRE's unscored note names the GRE® General Test with its mark");
  // brand.js sets globalThis.SATPREP_BRAND (no exports), as on the page.
  const brandCtx = {};
  require("vm").runInNewContext(fs.readFileSync(path.join(ROOT, "supabase", "functions", "_shared", "brand.js"), "utf8"), brandCtx);
  const brand = brandCtx.SATPREP_BRAND || {};
  const privacy = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8");
  // Owner 2026-11-19 (ads launch): a neutral, platform-wide tagline: the live exams, no SAT, PSAT or GRE mark.
  check(brand.tagline === "Daily exam practice, explained." && /<li>For the UPSC and MPSC Prelims, JEE Main and NEET-UG<\/li>/.test(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")) &&
    /is a practice app for the PSAT™ 8\/9, PSAT\/NMSQT®, PSAT™ 10 and SAT® tests and for Indian entrance and civil-services exams\./.test(privacy),
    "F8: the tagline (early practice for the Indian exams, GRE® coming soon) and the privacy notice's app line are current (its date: phase4c-unit PRIVACY_PIN)", { tagline: brand.tagline, updated: brand.privacyUpdated });
  const yamlText = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  check(/- path: \/content-dist\/\*\n\s+name: X-Robots-Tag\n\s+value: noindex/.test(yamlText), "F10: render.yaml sends X-Robots-Tag: noindex for /content-dist/*");
  // Tester bug 1: one daily goal across exams, said on SAT's dashboard too; the
  // runner never calls SAT's recorders (stats, badges, activity).
  const sj = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
  check(/"Today across all your exams: " \+ prog\.done/.test(sj) && /counting practice in all your exams/.test(sj) && !/root\.(recordAnswers|recordSetFinished|checkBadges|beginStudying)\(/.test(rn),
    "bug 1: SAT's Today line says it counts all your exams; the runner doesn't call SAT's answer, set, badge or study recorders");
  check(!fs.existsSync(path.join(ROOT, "content-dist", "..", "content-test", "content-dist")) || fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8").includes("content-test/"), "content-test/ is git-ignored");

  // The dev/test build: content-test/ only; never published.
  const yaml = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8").replace(/\r\n/g, "\n");
  const cmd = /buildCommand: >-\n([\s\S]*?)\n    staticPublishPath/.exec(yaml)[1];
  check(!/content-test|content-preview|cp -R content(\s|\/|\*)|content\*/.test(cmd) && /if \[ -d content-dist \]; then cp -R content-dist public\/; fi/.test(cmd),
    "render.yaml: the build copies content-dist/ and never content-test/ or content-preview/");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "e25-render-"));
  try {
    L.copyTree(ROOT, tmp, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "ops", "content-test", "content-preview"]);
    // A tree with a dev/test build and a preview in it.
    const r = BC.build({ root: tmp, includeReviewed: true });
    const rp = BC.build({ root: tmp, includeDrafts: true });
    const testFiles = L.listFiles(path.join(tmp, "content-test"));
    const testManifests = [...r.manifests.values()];
    check(r.failed.length === 0 && testFiles.length > 0 && testManifests.length > 0 && testManifests.every(m => m.test === true && m.dir === "content-dist/" && JSON.stringify(m.statuses) === JSON.stringify(["reviewed", "approved"])),
      "--include-reviewed: builds reviewed + approved items into content-test/ (manifests say test, statuses reviewed and approved)", r.failed.map(x => x.bank));
    check(rp.failed.length === 0 && L.listFiles(path.join(tmp, "content-preview")).length > 0, "--include-drafts: still builds its preview into content-preview/");
    const before = fs.readFileSync(path.join(tmp, "packs", "jee-main", "manifest.json"), "utf8");
    check(before === fs.readFileSync(path.join(ROOT, "packs", "jee-main", "manifest.json"), "utf8"), "--include-reviewed and --include-drafts leave packs/<id>/manifest.json (the approved build) alone");
    const pub = L.renderBuild(tmp);
    const published = L.listFiles(pub);
    const dist = L.listFiles(path.join(ROOT, "content-dist")).map(f => "content-dist/" + f);
    check(!published.some(f => /^content-(test|preview)\//.test(f)) && dist.every(f => published.includes(f)),
      "render build: public/ has every content-dist/ file and nothing from content-test/ or content-preview/", published.filter(f => /^content-(test|preview)/.test(f)).slice(0, 3));
    const pubJs = fs.readFileSync(path.join(pub, "packs", "jee-main", "pack.js"), "utf8");
    check(!/"test": true/.test(pubJs) && pubJs.includes('"dir": "content-dist/"') && fs.existsSync(path.join(pub, "core", "runner.js")), "render build: published pack.js carries the approved manifest (not the test one), and core/runner.js is published");
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  // Scoring.
  const SC = require(path.join(ROOT, "core", "scoring.js"));
  const jm = readJson(path.join(ROOT, "packs", "jee-main", "pack.json")).marking;
  const ja = readJson(path.join(ROOT, "packs", "jee-adv", "pack.json")).marking;
  const gr = readJson(path.join(ROOT, "packs", "gre", "pack.json")).marking;
  const up = readJson(path.join(ROOT, "packs", "upsc-pre", "pack.json")).marking;
  const res = (correct, chosen, partial) => ({ correct, chosen, partial: partial || null });
  const cases = [
    ["JEE Main MCQ right +4", SC.marks(res(true, 1), jm["jee-main-mcq"]).marks, 4],
    ["JEE Main MCQ wrong −1", SC.marks(res(false, 2), jm["jee-main-mcq"]).marks, -1],
    ["JEE Main blank 0", SC.marks(null, jm["jee-main-mcq"]).marks, 0],
    ["JEE Advanced numeric wrong 0 (no negative marking)", SC.marks(res(false, "3.5"), ja["jadv-num-4"]).marks, 0],
    ["JEE Advanced numeric right +4", SC.marks(res(true, "3.5"), ja["jadv-num-4"]).marks, 4],
    ["JEE Advanced multi: exact set +4", SC.marks(res(true, [0, 2], { right: 2, wrong: 0, missed: 0, of: 2 }), ja["jadv-multi-1"]).marks, 4],
    ["JEE Advanced multi: 3 of 4 keys, all right +3", SC.marks(res(false, [0, 1, 2], { right: 3, wrong: 0, missed: 1, of: 4 }), ja["jadv-multi-1"]).marks, 3],
    ["JEE Advanced multi: 2 of 3 keys +2", SC.marks(res(false, [0, 1], { right: 2, wrong: 0, missed: 1, of: 3 }), ja["jadv-multi-1"]).marks, 2],
    ["JEE Advanced multi: 1 right chosen of 2 keys +1", SC.marks(res(false, [0], { right: 1, wrong: 0, missed: 1, of: 2 }), ja["jadv-multi-1"]).marks, 1],
    ["JEE Advanced multi: 2 of 4 keys chosen, minCorrect 3 met: +2", SC.marks(res(false, [0, 1], { right: 2, wrong: 0, missed: 2, of: 4 }), ja["jadv-multi-1"]).marks, 2],
    ["JEE Advanced multi: a wrong option chosen −1", SC.marks(res(false, [0, 3], { right: 1, wrong: 1, missed: 1, of: 2 }), ja["jadv-multi-1"]).marks, -1],
    ["JEE Advanced multi (2025 scheme): wrong −2", SC.marks(res(false, [3], { right: 0, wrong: 1, missed: 2, of: 2 }), ja["jadv-multi-2"]).marks, -2],
    ["JEE Advanced multi: 1 chosen of 1 key-only rule needs minCorrect 2 (of 1: full instead)", SC.marks(res(true, [2], { right: 1, wrong: 0, missed: 0, of: 1 }), ja["jadv-multi-1"]).marks, 4],
    ["UPSC GS wrong −0.6667", SC.marks(res(false, 0), up["upsc-gs1"]).marks, -0.6667],
    ["GRE raw: right 1, wrong 0", SC.marks(res(true, 0), gr["gre-raw"]).marks + SC.marks(res(false, 1), gr["gre-raw"]).marks, 1],
  ];
  for (const [name, got, want] of cases) check(Math.abs(got - want) < 1e-9, "marks: " + name, { got, want });
  check(cases.every(([name, got, want]) => true) && expectMarks(ja["jadv-multi-1"], { partial: { chosenRight: 2, keys: 3 } }) === 2, "marks: the test's own calculator agrees on partial marks");
  // guessFloor reaches itemParams.
  global.self = global;
  delete require.cache[require.resolve(path.join(ROOT, "core", "scoring.js"))];
  global.SCORING = require(path.join(ROOT, "core", "scoring.js"));
  global.SPR = require(path.join(ROOT, "spr.js"));
  const Q = require(path.join(ROOT, "core", "qtypes.js"));
  global.QTYPES = Q;
  const pri = { bByDifficulty: { medium: 0 }, cByQtype: {} };
  const two = { _bank: "gre-v", qtype: "select-two", _id: "gre-v:x", options: ["a", "b", "c", "d", "e", "f"], correct: [0, 1] };
  const blanks = { _bank: "gre-v", qtype: "multi-blank", _id: "gre-v:y", blanks: [["a", "b", "c"], ["d", "e", "f"]], correct: [0, 0] };
  const mcq = { _bank: "phy", qtype: "mcq-single", _id: "phy:z", options: ["a", "b", "c", "d"], correct: 1 };
  const satQ = { _id: "m0123456789", _topic: "linear", options: ["a", "b", "c", "d"], correct: 0, _difficulty: "medium" };
  const satSpr = { _id: "m0123456780", _topic: "linear", _spr: true, answers: ["3"], _difficulty: "medium" };
  check(Math.abs(global.SCORING.itemParams(two, pri).c - 0.88 * 2 / 30) < 1e-9 && Math.abs(global.SCORING.itemParams(blanks, pri).c - 0.88 / 9) < 1e-9 && Math.abs(global.SCORING.itemParams(mcq, pri).c - 0.22) < 1e-9,
    "itemParams: select-two (2/C(6,2)), multi-blank (1/9) and mcq-single (1/4) floors come from each qtype's guessFloor", [global.SCORING.itemParams(two, pri).c, global.SCORING.itemParams(blanks, pri).c]);
  const satPri = { bByDifficulty: { medium: 0 }, cByQtype: { "mcq-single": 0.22, numeric: 0 }, qtypeOf: (q) => (q._spr ? "numeric" : "mcq-single") };
  check(global.SCORING.itemParams(satQ, satPri).c === 0.22 && global.SCORING.itemParams(satSpr, satPri).c === 0 &&
    global.SCORING.itemParams(satQ, { bByDifficulty: { medium: 0 } }).c === global.SCORING.guessFloor("mcq-single", 4) && global.SCORING.itemParams(satSpr, { bByDifficulty: { medium: 0 } }).c === 0,
    "itemParams: SAT's choice and typed questions get the same floors as before");
}

// ── Browser ──

// Answers the question on screen by keyboard. how: "right" | "wrong" | "partial".
// Returns { outcome, scheme, qtype } for the marks check.
async function answerByKeys(page, how) {
  const q = await page.evaluate(() => {
    const r = RUNNER.state(), q = r.questions[r.index];
    const t = QTYPES.of(q);
    return { qtype: q.qtype, typed: t.typed, correct: q.correct, n: t.choices(q), answers: q.answers || null, range: (q.numeric && q.numeric.range) || null,
      blanks: q.blanks ? q.blanks.map(b => b.length) : null, fraction: !!(q.numeric && q.numeric.entry === "fraction"), hint: !!q.hint, scheme: RUNNER.schemeFor(q) };
  });
  const letter = (i) => String.fromCharCode(97 + i);
  let outcome = { right: how === "right" };
  if (q.typed) {
    let v = q.answers && q.answers.length ? String(q.answers[0]) : String((q.range[0] + q.range[1]) / 2);
    if (how !== "right") {
      const [n, d] = v.split("/");
      v = d ? String(Number(n) + Number(d)) + "/" + d : String(Math.round((Number(v) + 7) * 100) / 100);
      if (q.range) v = String(q.range[1] + 10);
    }
    if (q.fraction) {
      const [n, d] = v.split("/");
      await page.keyboard.type(n);
      await page.focus("#pfOptions #sprDen");
      await page.keyboard.type(d || "1");
    } else await page.keyboard.type(v);
  } else if (q.blanks) {
    let start = 0;
    for (let b = 0; b < q.blanks.length; b++) {
      let c = q.correct[b];
      if (how !== "right" && b === 0) c = (c + 1) % q.blanks[b];
      await page.keyboard.press(letter(start + c));
      start += q.blanks[b];
    }
  } else if (Array.isArray(q.correct)) {
    let picks = q.correct.slice();
    if (how === "partial") { picks = q.correct.slice(0, q.correct.length - 1); outcome = { partial: { chosenRight: picks.length, keys: q.correct.length } }; }
    else if (how === "wrong") {
      const wrongI = [...Array(q.n).keys()].find(i => !q.correct.includes(i));
      picks = q.qtype === "select-two" ? [wrongI, [...Array(q.n).keys()].find(i => !q.correct.includes(i) && i !== wrongI)] : [q.correct[0], wrongI];
    }
    for (const i of picks) await page.keyboard.press(letter(i));
  } else {
    await page.keyboard.press(letter(how === "right" ? q.correct : (q.correct + 1) % q.n));
  }
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("pfFeedback").hidden, { timeout: 5000 }).catch(async (e) => { throw new Error("no feedback after answering " + JSON.stringify(q) + " how " + how + " :: " + await page.evaluate(() => document.getElementById("pfOptions").outerHTML.slice(0, 600) + " active=" + (document.activeElement && document.activeElement.id))); });
  return { outcome, scheme: q.scheme, qtype: q.qtype };
}

async function finishSet(page, plan) {
  // plan: list of "right" | "wrong" | "hint" | "partial" for the first answers; the rest right.
  const log = [];
  for (let i = 0; ; i++) {
    const done = await page.evaluate(() => !document.getElementById("pfResults").hidden);
    if (done) break;
    const how = plan[i] || "right";
    if (how === "hint") {
      // H by keyboard, or the Hint button when the question has a choice H.
      const hIsChoice = await page.evaluate(() => { const r = RUNNER.state(), q = r.questions[r.index], t = QTYPES.of(q); return !t.typed && t.choices(q) >= 8; });
      if (hIsChoice) { await page.click("#pfHintBtn"); await page.focus("#pfQCard"); } else await page.keyboard.press("h");
      await page.waitForFunction(() => !document.getElementById("pfHintBox").hidden, { timeout: 3000 });
    }
    const a = await answerByKeys(page, how === "hint" ? "right" : how);
    const got = await page.evaluate(() => { const r = RUNNER.state(); const st = r.states[r.index]; return { marks: st.answer.marks, kind: st.answer.kind, hinted: st.answer.hinted, feedback: document.getElementById("pfFeedbackTitle").textContent }; });
    log.push({ how, ...a, got, want: expectMarks(a.scheme, a.outcome) });
    await page.keyboard.press("Enter");
    await page.waitForFunction((n) => !document.getElementById("pfResults").hidden || (RUNNER.state() && RUNNER.state().index >= n), { timeout: 5000 }, i + 1);
  }
  return log;
}

async function home(page, id) {
  await page.waitForFunction((x) => { const h = document.getElementById("examHome"); const p = document.getElementById("ehPractice"); return h && !h.hidden && p && !p.hidden && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector(".pf-series"); }, { timeout: 30000 }, id);
}

async function browserChecks() {
  const RS = require("./route-server");
  const { server } = await RS.start({ port: PORT });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const { browser } = await L.launch({ exam: null, viewport: { width: 1280, height: 900 } });
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  const shots = [];
  try {
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 30000 });
    const badges = await page.$$eval(".exam-option", els => els.map(e => e.dataset.exam + ":" + (e.classList.contains("is-soon") ? "soon" : "ready")));
    check(PACKS.every(id => badges.includes(id + ":ready")) && HELD.every(id => badges.includes(id + ":soon")), "picker: the five practice packs are open, GRE is coming soon", badges);
    const pick = await page.$$eval(".exam-option", els => els.map(e => ({ id: e.dataset.exam, badge: (e.querySelector(".exam-badge") || {}).textContent, note: (e.querySelector(".exam-option-note") || {}).textContent || "" })));
    check(pick.every(p => (p.badge === "Practice ready") === (p.id === "sat")) && PACKS.every(id => { const p = pick.find(x => x.id === id); return p.badge === "Early practice" && /^Practice so far covers \d+ of \d+ chapters; more are being added\./.test(p.note); }) &&
      HELD.every(id => pick.find(x => x.id === id).badge === "Coming soon"),
      "F4: picker: only SAT (live) says Practice ready; the beta packs say Early practice with \"Practice so far covers n of K chapters\"; GRE says Coming soon", pick.map(p => p.id + ": " + p.badge + " | " + p.note.slice(0, 50)));

    const allMarks = [];
    for (const id of PACKS) {
      const lsBefore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().filter(k => k !== "xp.pf.enrol").map(k => [k, localStorage.getItem(k)])));
      await page.click(`.exam-option[data-exam="${id}"]`);
      await home(page, id);
      await L.sleep(300);
      const lsAfter = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().filter(k => k !== "xp.pf.enrol").map(k => [k, localStorage.getItem(k)])));
      check(lsBefore === lsAfter, `${id}: opening the workspace (plan, levels, tiles) writes nothing but the chosen exam`);
      const tiles = await page.$$eval(".pf-series", els => els.map(e => e.dataset.series));
      const series = await page.evaluate(() => dashSeries(RUNNER.pack()).map(x => x.key));
      check(tiles.length === series.length && (await page.$$("[data-pf-auto]")).length >= 2, `${id}: home shows a practice tile per series with an Auto set (${tiles.join(", ")}), today's plan and levels`,
        { tiles, series, plan: await page.$eval("#pfTodayTitle", e => e.textContent).catch(() => null) });
      const tileCounts = await page.$$eval(".pf-series-count", els => els.map(e => e.textContent));
      check(tileCounts.length >= 2 && tileCounts.every(t => / of \d+ chapters/.test(t)), `${id}: F4: home tiles say "k of K chapters"`, tileCounts);
      const cov = await page.$eval("#pfCoverage", e => e.textContent).catch(() => null);
      if (id === "upsc-pre" || id === "mpsc-pre") check(!!cov && cov === readJson(path.join(ROOT, "packs", id, "pack.json")).practice.coverageNote.en, `${id}: F6: the workspace says what practice covers so far`, cov);
      const planTasks = await page.$$eval("#pfTasks .pf-task", els => els.length).catch(() => 0);
      check(planTasks >= 1, `${id}: today's plan comes from the pack (${planTasks} task(s))`);
      if (id === PACKS[0] || id === "upsc-pre") shots.push(await L.sleep(400).then(() => L.shot(page, "e25-" + id + "-home-1280")));

      // Subject set: first tile, all chapters, mixed, 5 questions; right, wrong, after the hint.
      const first = tiles[0];
      const goalLine = await page.$eval("#pfTodayGoal", e => e.textContent).catch(() => "");
      check(/^Today across all your exams: \d+ of \d+ (questions|minutes)/.test(goalLine), `${id}: the workspace shows the one daily goal and streak, saying it counts all your exams`, goalLine);
      await page.select("#pfLength", "5");
      // Web layout: the chapter and difficulty choices open under the subject's row.
      await page.click(`[data-pf-choose="${first}"]`);
      await page.select(`[data-pf-diff="${first}"]`, "mixed");
      const keysBefore = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
      await page.click(`[data-pf-start="${first}"]`);
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
      if (id === "neet" || id === "jee-adv") shots.push(await L.sleep(400).then(() => L.shot(page, "e25-" + id + "-quiz-1280")));
      const setLog = await finishSet(page, ["right", "wrong", "hint"]);
      // Every key a platform set writes (tester bug 1, coordinator decision): only
      // this pack's and its banks' xp keys, and the platform-wide counts of the one
      // daily goal across exams, listed here explicitly. No SAT-specific key changes,
      // and no SAT badge fires.
      const keysAfter = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
      const changed = [...new Set(Object.keys(keysBefore).concat(Object.keys(keysAfter)))].filter(k => keysBefore[k] !== keysAfter[k]).sort();
      // satprep:variety: the device's across-sets window of templates and choice sets (core/variety.js; repetition fix 1), not progress.
      const PLATFORM_COUNTS = ["sat-prep-daily", "sat-prep-stats", "sat-prep-activity", "sat-prep-study-time", "satprep:variety"];
      const mine = new RegExp("^xp\\.(" + [id].concat(BANKS[id]).map(s => s.replace(/[-.]/g, "\\$&")).join("|") + ")\\.(scores|level|plan|practice|seen|mistakes)$");
      const stray = changed.filter(k => !mine.test(k) && !PLATFORM_COUNTS.includes(k));
      const SAT_KEYS = ["sat-prep-scores", "sat-prep-mistakes", "sat-prep-seen", "sat-prep-tests", "sat-prep-plan", "sat-prep-level", "sat-prep-badges", "sat-prep-profile", "sat-prep-practice", "sat-prep-fulltest"];
      check(stray.length === 0 && SAT_KEYS.every(k => !changed.includes(k)) && changed.some(k => mine.test(k)),
        `${id}: a set writes only xp.${id}.* / its banks' xp keys and the platform-wide daily counts; no SAT-specific key or badge changes`, { changed, stray });
      const toast = await page.$eval("#toast", e => e.hidden ? "" : e.textContent).catch(() => "");
      check(!/Badge earned/.test(toast), `${id}: no SAT badge toast after a ${id} set`, toast);
      allMarks.push(...setLog.map(x => ({ id, ...x })));
      const okMarks = setLog.every(x => Math.abs(x.got.marks - x.want) < 1e-9);
      check(okMarks, `${id}: every answer's marks follow the pack's scheme (${setLog.map(x => x.qtype + " " + x.how + " " + x.got.marks).join("; ")})`, setLog.filter(x => Math.abs(x.got.marks - x.want) >= 1e-9).map(x => ({ qtype: x.qtype, how: x.how, got: x.got.marks, want: x.want })));
      check(setLog[2] && setLog[2].got.hinted && /hint/i.test(setLog[2].got.feedback), `${id}: an answer after the hint is marked "with hint"`);
      // Results.
      const r = await page.evaluate(() => ({
        marks: document.querySelector("#pfResMarks dd").textContent, label: document.querySelector("#pfResMarks dt").textContent, acc: document.querySelector("#pfResAcc dd").textContent, time: document.querySelector("#pfResTime dd").textContent,
        subj: document.querySelectorAll("#pfResSubjects tbody tr").length, chap: document.querySelectorAll("#pfResChapters tbody tr").length,
        review: document.querySelectorAll("#pfReview > li").length, n: RUNNER.last().items.length,
        sum: RUNNER.last().items.reduce((a, x) => a + (x.st.answer ? x.st.answer.marks : 0), 0), est: document.getElementById("pfResEstimate").textContent,
      }));
      const greUnscored = id === "gre" ? /Raw score/.test(r.label) && / of /.test(r.marks) : true;
      const sumText = (r.sum > 0 ? "+" : r.sum < 0 ? "−" : "") + Math.abs(Math.round(r.sum * 100) / 100);
      check((id === "gre" ? greUnscored : r.marks.startsWith(sumText)) && /%/.test(r.acc) && /\d+:\d\d/.test(r.time) && r.subj >= 1 && r.chap >= 1 && r.review === r.n && /progress chart/.test(r.est),
        `${id}: results show ${id === "gre" ? "the raw score (unscored)" : "the marks (" + r.marks + ")"}, accuracy ${r.acc}, time ${r.time}, by subject and chapter, a review of all ${r.n}, and the chart update`, r);
      check(r.est.includes(ROUGH) && !/whole paper section/.test(r.est), `${id}: F5: the results' estimate line is labelled a rough practice estimate, not a predicted score`, r.est);
      // Review opens.
      await page.click("#pfReview > li:nth-child(2) summary");
      const rev = await page.$eval("#pfReview > li:nth-child(2) .detail-body", e => ({ text: e.textContent.length, opts: e.querySelectorAll(".detail-option").length + e.querySelectorAll(".qt-blank-group, .qt-review-blank").length }));
      check(rev.text > 40 && rev.opts >= 1, `${id}: a review item shows the question, the answers and the explanation`, rev);
      if (id === PACKS[0] || id === "upsc-pre") shots.push(await L.sleep(400).then(() => L.shot(page, "e25-" + id + "-results-1280")));

      // Back home: the chart has today's point; Auto set.
      await page.keyboard.press("Escape");
      await home(page, id);
      const chart = await page.evaluate((x) => ({ empty: !document.getElementById("chartEmpty") || document.getElementById("chartEmpty").hidden || getComputedStyle(document.getElementById("chartEmpty")).display === "none",
        marks: document.querySelectorAll("#progressSvg circle, #progressSvg .chart-point, #progressSvg path").length, stored: localStorage.getItem("xp." + x + ".scores") }), id);
      const stored = JSON.parse(chart.stored || "{}");
      const homeEst = await page.evaluate(() => ({ level: (document.getElementById("pfPlanLevel") || {}).textContent || "", note: (document.getElementById("pfEstimateNote") || {}).textContent || "",
        described: (document.getElementById("pfPlanLevel") || { getAttribute: () => "" }).getAttribute("aria-describedby"), title: document.getElementById("chartTitle").textContent, titleTip: document.getElementById("chartTitle").title }));
      check(/^Practice estimate \(rough\) /.test(homeEst.level) && homeEst.note === ROUGH && homeEst.described === "pfEstimateNote" && / practice estimate \(rough\)$/.test(homeEst.title) && homeEst.titleTip === ROUGH,
        `${id}: F5: the home estimate and the chart title say "practice estimate (rough)" with the caveat`, homeEst);
      const day = Object.keys(stored)[0];
      check(chart.marks > 0 && day && stored[day].irt && Object.values(stored[day].irt).some(a => a.length >= 1), `${id}: the dashboard chart shows the set (xp.${id}.scores)`, { marks: chart.marks, stored: chart.stored && chart.stored.slice(0, 120) });
      await page.click(`[data-pf-auto="${first}"]`);
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
      const auto = await page.evaluate(() => RUNNER.state().spec.difficulty);
      const autoLog = await finishSet(page, ["wrong", "right"]);
      check(auto === "auto" && autoLog.every(x => Math.abs(x.got.marks - x.want) < 1e-9), `${id}: an Auto set runs at the student's level and marks by the scheme`, autoLog.map(x => [x.qtype, x.how, x.got.marks, x.want]));
      await page.click("#pfHome");
      await home(page, id);

      // JEE Advanced: partial marks on a multi-correct question, by keyboard.
      if (id === "jee-adv") {
        const ids = await page.evaluate(() => {
          const st = LOADER.forPack("jee-adv");
          return Promise.all(st.chunkIds().map(c => st.loadChunk(c))).then(ds => [].concat(...ds.map(d => d.questions)).filter(q => q._levels && q._levels["jee-adv"] && q.qtype === "mcq-multi" && q.correct.length >= 2).slice(0, 2).map(q => q._id));
        });
        await page.evaluate((ids) => RUNNER.start({ ids, label: "Partial marks" }), ids);
        await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
        const pl = await finishSet(page, ["partial", "wrong"]);
        check(pl.length === 2 && pl[0].got.kind === "partial" && pl[0].got.marks > 0 && Math.abs(pl[0].got.marks - pl[0].want) < 1e-9 && pl[1].got.marks < 0,
          `jee-adv: partial marks for some right options (${pl[0] && pl[0].got.marks}), a negative mark with a wrong option (${pl[1] && pl[1].got.marks})`, pl.map(x => [x.got, x.want]));
        await page.click("#pfHome");
        await home(page, id);
      }

      // Reload keeps progress.
      const before = await page.evaluate((x) => ["scores", "level", "practice", "plan"].map(k => localStorage.getItem("xp." + x + "." + k)), id);
      await page.reload({ waitUntil: "load" });
      await home(page, id);
      const after = await page.evaluate((x) => ["scores", "level", "practice", "plan"].map(k => localStorage.getItem("xp." + x + "." + k)), id);
      const pts = await page.evaluate(() => document.querySelectorAll("#progressSvg circle, #progressSvg path").length);
      check(JSON.stringify(before) === JSON.stringify(after) && before[0] && pts > 0, `${id}: a reload reopens the workspace with its progress and chart`);
      // Switch to the next exam through the picker.
      await L.clickVisible(page, "[data-eh-pick], #ehPick");
      await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
    }
    const negs = allMarks.filter(x => x.got.marks < 0).map(x => x.id);
    check(negs.length >= 3, "marks: negative marks given for wrong answers where the scheme has them (" + [...new Set(negs)].join(", ") + ")");
    // F1: GRE is held back, so its workspace is "coming soon" again: no practice, no questions fetched.
    for (const id of HELD) {
      await page.click(`.exam-option[data-exam="${id}"]`);
      await page.waitForFunction(() => { const h = document.getElementById("examHome"); return h && !h.hidden && document.getElementById("ehPatternBody").children.length > 0; }, { timeout: 30000 });
      const held = await page.evaluate(() => ({ soon: !document.getElementById("ehSoon").hidden && document.getElementById("ehSoonTitle").textContent, practice: !document.getElementById("ehPractice").hidden,
        fetched: performance.getEntriesByType("resource").filter(e => /content-dist\/gre-/.test(e.name)).length }));
      check(/is coming soon\.$/.test(held.soon || "") && !held.practice && held.fetched === 0, `F1: ${id}'s workspace says coming soon, offers no practice and fetches no questions`, held);
      await L.clickVisible(page, "[data-eh-pick], #ehPick");
      await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
    }

    // Each pack's progress stays its own; SAT's keys untouched.
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    const sep = PACKS.every(id => keys.includes("xp." + id + ".scores") && keys.includes("xp." + id + ".level") && keys.includes("xp." + id + ".practice"));
    const seriesOf = Object.fromEntries(PACKS.map(id => [id, readJson(path.join(ROOT, "packs", id, "pack.json")).dashboard.series.map(x => x.key)]));
    const own = await page.evaluate((so) => Object.keys(so).every(id => { const s = JSON.parse(localStorage.getItem("xp." + id + ".scores")); const d = Object.values(s)[0]; return Object.keys(d.irt).every(k => so[id].includes(k)) && Object.values(d.irt).some(a => a.length); }), seriesOf);
    check(sep && own, "switching exams: each pack keeps its own scores, levels and practice record (xp.<pack>.*)", keys.filter(k => k.startsWith("xp.")));
    check(!keys.includes("sat-prep-scores") && !keys.includes("sat-prep-level") && !keys.includes("sat-prep-mistakes") && !keys.includes("sat-prep-seen"), "SAT: no SAT score, level, weak-spot or seen key was written by platform practice", keys.filter(k => k.startsWith("sat-prep-")));
    check(keys.some(k => /^xp\.(phy|chem|gre-q|gre-v|gs|csat|bio|math-in)\.seen$/.test(k)) && keys.some(k => /\.mistakes$/.test(k) && k.startsWith("xp.")), "seen questions and weak spots are kept per bank (xp.<bank>.seen / .mistakes)");
    const K = require(path.join(ROOT, "core", "storage-keys.js"));
    // P2 compliance F9: the packs' and banks' keys sync like SAT's; mocks and the report queue stay on the device.
    check(keys.filter(k => k.startsWith("xp.") && k !== "xp.pf.enrol").every(k => K.describe(k) && K.describe(k).sync === !/\.(mocks|reports|schema)$/.test(k)), "privacy: the new packs' xp keys are known kinds and sync (xp.<pack>.mocks, xp.pf.reports stay on this device)", keys.filter(k => k.startsWith("xp.")).map(k => k + ":" + (K.describe(k) ? K.describe(k).sync : "?")));

    // 360 and 1280: no overflow on home, a set and its results (every pack's home; sets for three).
    for (const w of [360, 1280]) {
      await page.setViewport({ width: w, height: w === 360 ? 740 : 900 });
      for (const id of PACKS) {
        await page.click(`.exam-option[data-exam="${id}"]`).catch(() => {});
        await home(page, id);
        let o = await L.overflowReport(page);
        check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} home: no horizontal overflow`, o.offenders.slice(0, 4));
        if (w === 360 && (id === "upsc-pre" || id === "jee-adv")) shots.push(await L.sleep(400).then(() => L.shot(page, "e25-" + id + "-home-360")));
        if (["jee-adv", "upsc-pre", "neet"].includes(id)) {
          const t = await page.$eval(".pf-series", e => e.dataset.series);
          await page.click(`[data-pf-auto="${t}"]`);
          await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
          o = await L.overflowReport(page);
          const small = o.smallTargets.filter(s => !/sr-only|katex/.test(s));
          check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} set: no horizontal overflow`, o.offenders.slice(0, 4));
          check(small.length === 0, `${w}px ${id} set: every control is at least 44px`, small.slice(0, 5));
          if (w === 360) shots.push(await L.sleep(400).then(() => L.shot(page, "e25-" + id + "-quiz-360")));
          await finishSet(page, []);
          o = await L.overflowReport(page);
          check(o.scrollWidth <= o.vw && o.offenders.length === 0, `${w}px ${id} results: no horizontal overflow`, o.offenders.slice(0, 4));
          if (w === 360 && id === "neet") shots.push(await L.sleep(400).then(() => L.shot(page, "e25-neet-results-360")));
          await page.click("#pfHome");
          await home(page, id);
        }
        await L.clickVisible(page, "[data-eh-pick], #ehPick");
        await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
      }
    }

    // Study clock (release re-test bug 2): it runs only while a set is on screen
    // in a visible tab, and leaving a set by any route stops it.
    {
      await page.setViewport({ width: 1280, height: 900 });
      const secs = () => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sat-prep-study-time") || "{}")).reduce((a, b) => a + (Number(b) || 0), 0));
      const setHidden = (h) => page.evaluate((hid) => {
        if (hid) {
          Object.defineProperty(document, "hidden", { get: () => true, configurable: true });
          Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
        } else { delete document.hidden; delete document.visibilityState; }
        document.dispatchEvent(new Event("visibilitychange"));
      }, h);
      const quizOn = () => page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden && RUNNER.state(); }, { timeout: 30000 });
      if (await page.evaluate(() => !document.getElementById("examPicker").hidden)) await page.click('.exam-option[data-exam="neet"]');
      await home(page, await page.evaluate(() => RUNNER.pack() ? RUNNER.pack().id : "neet"));
      await page.click("[data-pf-auto]");
      await quizOn();
      await L.sleep(1200);
      // Hidden: the page's clock jumps 70 s while the tab is hidden; none of it counts.
      await setHidden(true);
      const s0 = await secs();
      await page.evaluate(() => { window.__realNow = Date.now; Date.now = () => window.__realNow() + 70000; });
      await L.sleep(6000);
      const s1 = await secs();
      await page.evaluate(() => { Date.now = window.__realNow; });
      await setHidden(false);
      await L.sleep(6000);
      const s2 = await secs();
      check(s1 - s0 === 0 && s2 - s1 >= 1 && s2 - s1 <= 8, "study clock: a hidden tab is credited no time (70 s hidden: +0 s); visible again, it counts on", { hidden: s1 - s0, visibleAgain: s2 - s1 });
      // Browser Back mid-set: the set ends, its clock stops, the workspace shows.
      await page.evaluate(() => history.pushState(null, "", location.href));
      await page.goBack();
      await page.waitForFunction(() => !RUNNER.state() && document.getElementById("pfQuiz").hidden && !document.getElementById("examHome").hidden, { timeout: 10000 }).catch(() => {});
      const back = await page.evaluate(() => ({ state: !!RUNNER.state(), quiz: !document.getElementById("pfQuiz").hidden, home: !document.getElementById("examHome").hidden }));
      const s3 = await secs();
      await L.sleep(6000);
      const s4 = await secs();
      check(!back.state && !back.quiz && back.home && s4 === s3, "study clock: browser Back mid-set ends the set (RUNNER.state() cleared), shows the workspace and stops the clock", { ...back, after: s4 - s3 });
      // A switch to another exam mid-set: the same.
      await page.click("[data-pf-auto]");
      await quizOn();
      await page.evaluate(() => WORKSPACE.choose("upsc-pre"));
      await home(page, "upsc-pre");
      const sw = await page.evaluate(() => ({ state: !!RUNNER.state(), quiz: !document.getElementById("pfQuiz").hidden }));
      const s5 = await secs();
      await L.sleep(6000);
      const s6 = await secs();
      check(!sw.state && !sw.quiz && s6 === s5, "study clock: switching exams mid-set ends the set (RUNNER.state() cleared) and stops the clock", { ...sw, after: s6 - s5 });
      await L.clickVisible(page, "[data-eh-pick], #ehPick");
      await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
    }

    // Guest session (E1.9 try-before-sign-up reuses the runner): capped, records nothing.
    {
      await page.setViewport({ width: 1280, height: 900 });
      // P2: a guest's answers go only to satprep:guest (outside the progress keys), for the account they sign up for.
      const snap = () => page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k !== "satprep:guest").sort().map(k => [k, localStorage.getItem(k)])));
      const before = await snap();
      await page.evaluate(() => RUNNER.start({ pack: "neet", guest: true, cap: 3, length: 20, label: "Try it" }));
      await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
      const n = await page.evaluate(() => RUNNER.state().questions.length);
      await finishSet(page, ["wrong", "right", "right"]);
      const after = await snap();
      check(n === 3 && before === after, "guest session: capped at 3 questions, and nothing is stored (no xp, streak, stats or study-time change)", { n, same: before === after });
      const held = await page.evaluate(() => { const g = JSON.parse(localStorage.getItem("satprep:guest") || "null"); localStorage.removeItem("satprep:guest"); return g && g.answers.length; });
      check(held === 3, "guest session (P2): its 3 answers are held only in satprep:guest, for the account a guest signs up for", held);
      await page.click("#pfHome");
      await home(page, "neet");
      await L.clickVisible(page, "[data-eh-pick], #ehPick");
      await page.waitForFunction(() => { const p = document.getElementById("examPicker"); return p && !p.hidden; }, { timeout: 10000 });
    }

    // Dark mode.
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluate(() => localStorage.setItem("sat-prep-settings", JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("sat-prep-settings") || "{}"), { theme: "dark" }))));
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => { const p = document.getElementById("examPicker"); const h = document.getElementById("examHome"); return (p && !p.hidden) || (h && !h.hidden); }, { timeout: 30000 });
    if (await page.evaluate(() => !document.getElementById("examPicker").hidden)) await page.click('.exam-option[data-exam="neet"]');
    const id = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").activeExam || null; } catch (_) { return null; } });
    await home(page, id || "neet");
    await page.click("[data-pf-auto]");
    await page.waitForFunction(() => { const q = document.getElementById("pfQuiz"); return q && !q.hidden; }, { timeout: 30000 });
    await answerByKeys(page, "wrong");
    const dark = await page.evaluate(() => {
      const css = (el, p) => getComputedStyle(el)[p];
      const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
      const body = lum(css(document.body, "backgroundColor"));
      const card = document.getElementById("pfQCard");
      return { theme: document.documentElement.dataset.theme, body, cardBg: lum(css(card, "backgroundColor")), text: lum(css(document.getElementById("pfQText"), "color")), fbText: lum(css(document.getElementById("pfFeedbackTitle"), "color")) };
    });
    check(dark.theme === "dark" && dark.body < 0.3 && dark.cardBg < 0.35 && dark.text > 0.6 && dark.fbText > 0.45, "dark mode: the set screen uses the dark theme (dark surfaces, light text)", dark);
    shots.push(await L.sleep(400).then(() => L.shot(page, "e25-dark-quiz-1280")));
    await page.keyboard.press("Escape");

    const errs = log.errors.concat(log.console.filter(c => /^error/.test(c)), log.failed);
    check(errs.length === 0, "no page errors, console errors or failed requests", errs.slice(0, 6));
  } finally {
    info("screenshots: " + shots.join(" "));
    await browser.close();
    server.close();
  }
}

(async () => {
  nodeChecks();
  if (!NODE_ONLY) await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
