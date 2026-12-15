#!/usr/bin/env node
/*
 * The scholarship exams (msse-4 Class 4, msse-7 Class 7; 2026-12-06).
 *
 *   node tests/msse-test.js          Node checks, then the browser
 *   node tests/msse-test.js node     Node checks only
 *
 * The content is the test-only fixture (tests/fixtures/msse-content.js),
 * written into a temp copy of this tree and built there by its own tools
 * (build-content, landing-five, build-packs), so the real build, translations
 * and manifests run; nothing is written into the repo.
 *
 * Node:
 *   - packs: registered first in the registry, featured with their two titles;
 *     check() accepts them; variants[].subjects, onboarding.medium and
 *     languages.default are read (and a bad one refused); syllabus(id, variant);
 *     SCOPES, the mock backend and the migration seed the packs and banks;
 *   - variant: the runner's chapters and sections follow the stored medium
 *     (Marathi medium: Marathi first language + English third; English medium
 *     the other way round), stored in xp.pf.enrol with the account's choice;
 *   - marking: Paper 1 = first language 25 + maths 50, Paper 2 = third
 *     language 25 + intelligence 50, 75 questions and 90 minutes each, 150
 *     marks; +2 right, 0 wrong (no negative), 0 blank; a two-answer item
 *     (optionMarks) gives 2 for either keyed option; the 40% eligibility line
 *     per paper (60 of 150); per section and per topic; weak topics;
 *   - past papers: a medium's sitting is its shift plus the shared questions;
 *     April 2026 is reserved for full papers; old Class 5 papers are open to
 *     practice except the easy ones (floor); the full paper keeps easy ones;
 *     a ?q= link to a reserved question only when the landing lists it;
 *   - landing: hidden without content (no landing block in the repo), written
 *     by tools/landing-five.js from approved content with the ads' question first;
 *   - both languages: core/qtypes.js bothHtml shows Marathi then English for
 *     maths with a translation, and one language for a language item.
 * Browser (a Render-like build of the fixture tree, tests/route-server.js,
 * port MSSE_PORT, default 5591): the picker's featured cards, the medium step
 * after picking (signed in), stored and changeable; the variant's syllabus;
 * a maths question in Marathi and English; a full April 2026 paper marked
 * +2/0 with the eligibility line, weak topics and MSCE's published figures;
 * the admin dashboard's launch-day start and Class 4 / Class 7 split;
 * a visitor's /msse-4/ landing with the ads' ?q= question; 1366×768 and
 * 390×664 with no horizontal scroll; no console errors.
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const L = require("./lib");
const { check, info } = L;
const FX = require("./fixtures/msse-content.js");

const ROOT = L.ROOT;
const PORT = Number(process.env.MSSE_PORT || 5599);
const NODE_ONLY = process.argv[2] === "node";
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// ── The fixture site ──
function buildSite() {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-msse-"));
  L.copyTree(ROOT, site, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "ops", "content-test", "content-preview", ".claude"]);
  // The fixture replaces the real scholarship content (checked on its own in realChecks).
  for (const b of ["msse-math", "msse-intel", "msse-mr", "msse-en"]) fs.rmSync(path.join(site, "content", b), { recursive: true, force: true });
  for (const f of fs.readdirSync(path.join(site, "content", "_pyq-keys")).filter(f => /^msce-/.test(f))) fs.rmSync(path.join(site, "content", "_pyq-keys", f));
  const r = FX.write(site);
  const run = (args) => execFileSync(process.execPath, args, { cwd: site, stdio: ["ignore", "pipe", "pipe"] }).toString();
  run([path.join(site, "tools", "build-content.js")]);
  const lf = run([path.join(site, "tools", "landing-five.js"), "msse-4", "msse-7"]);
  run([path.join(site, "tools", "build-packs.js")]);
  info("fixture site " + site + ": " + r.items + " items in " + r.banks.join(", ") + "; " + lf.trim().split("\n").join(" | "));
  return site;
}

function loadModules(root) {
  global.self = globalThis;
  global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
  global.addEventListener = () => {};
  const mem = {};
  global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; }, clear: () => { for (const k of Object.keys(mem)) delete mem[k]; } };
  global.localDateString = (d) => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  for (const f of ["core/storage-keys.js", "core/scoring.js"]) require(path.join(root, f));
  global.SPR = require(path.join(root, "spr.js"));
  require(path.join(root, "core", "qtypes.js"));
  require(path.join(root, "core", "exam-packs.js"));
  require(path.join(root, "core", "loader.js"));
  global.VARIETY = require(path.join(root, "core", "variety.js"));
  global.dashSeries = (p) => (p.json.dashboard.series || []).map(x => ({ key: x.key, label: x.key, inTotal: true, weight: 1 }));
  require(path.join(root, "core", "runner.js"));
  require(path.join(root, "core", "mock.js"));
  require(path.join(root, "core", "pyq.js"));
  for (const id of ["msse-4", "msse-7"]) require(path.join(root, "packs", id, "pack.js"));
  return mem;
}
// Every question of a pack's build, decoded as the page decodes it.
function allQuestions(root, id) {
  const st = global.LOADER.forPack(id);
  return [].concat(...st.manifest.chunks.map(c => st.expand(c.id, readJson(path.join(root, "content-dist", c.file))).questions));
}

function nodeRepoChecks() {
  // The repo as it is (draft or approved content).
  const reg = fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8");
  const cat = JSON.parse(/EXAM_CATALOG = (\[[\s\S]*?\n  \]);/.exec(reg)[1]);
  check(cat[0].id === "msse-4" && cat[1].id === "msse-7" && cat.slice(0, 2).every(e => e.featured === true && e.status === "beta" && e.title && /^(उच्च )?प्राथमिक शिष्यवृत्ती परीक्षा \(इयत्ता [४७]\)$/.test(e.title.mr) && /^(Upper )?Primary Scholarship Examination \(Class [47]\)$/.test(e.title.en)),
    "registry: msse-4 and msse-7 come first, featured, under their official names (प्राथमिक / उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४ / ७), and in English; owner 2026-12-08)", cat.slice(0, 2));
  // Before its practice opens a scholarship exam is offered nowhere: no card, no /msse-4/ page (it falls
  // back to the picker, so nobody meets a "coming soon" page); once ready it is.
  {
    const vm = require("vm");
    const routerWith = (practice) => {
      const h = { console, location: { pathname: "/" }, SATPREP_TEST_HOOK: {} }; h.self = h; vm.createContext(h);
      vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "storage-keys.js"), "utf8"), h);
      vm.runInContext(reg, h);
      for (const e of h.EXAM_CATALOG) if (e.featured) e.practice = practice;
      vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8"), h);
      return h.EXAM_ROUTER;
    };
    const soon = routerWith("soon"), ready = routerWith("ready");
    check(["msse-4", "msse-7"].every(id => soon.entry(id) === null && !soon.catalog().some(e => e.id === id) && soon.parse("/" + id + "/").exam === null) &&
      ["msse-4", "msse-7"].every(id => ready.entry(id) && ready.parse("/" + id + "/").exam === id),
      "router: a scholarship exam before its practice opens has no card and no page (/msse-4/ opens the picker); once ready it routes");
  }
  for (const id of ["msse-4", "msse-7"]) {
    const j = readJson(path.join(ROOT, "packs", id, "pack.json"));
    // The landing exists exactly when approved content does (tools/landing-five.js); msse-4's leads with the ads' question.
    const approved = fs.existsSync(path.join(ROOT, "packs", id, "manifest.json"));
    check(approved ? !!(j.landing && j.landing.five.length === 5 && (id !== "msse-4" || j.landing.five[0] === FX.SHOWCASE)) : j.landing === undefined,
      approved ? `${id}: approved content, so a landing block of five${id === "msse-4" ? " led by the ads' question " + FX.SHOWCASE : ""}` : `${id}: no landing block without approved content, so the landing stays hidden and unlinked`, j.landing && j.landing.five);
    check(j.audience.signUpBy === "parent" && j.languages.default === "mr" && j.onboarding.medium.options.join() === "mr,en", `${id}: parent sign-up, Marathi by default, school medium Marathi or English`);
    const s = JSON.stringify(j);
    check(!/18\+|adults? only|coming soon|early practice|so far|not covered yet/i.test(s), `${id}: pack.json has no 18+, coverage or downplaying wording`);
  }
  const K = require(path.join(ROOT, "core", "storage-keys.js"));
  const sql = fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => /msse/.test(f));
  const text = sql.map(f => fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8")).join("\n");
  check(sql.length === 1 && sql[0] > "20261210000001" && ["msse-4", "msse-7", "msse-math", "msse-intel", "msse-mr", "msse-en"].every(x => K.SCOPES.packs.concat(K.SCOPES.banks).includes(x) && text.includes("'" + x + "'")),
    "storage: SCOPES and one migration (" + sql.join(", ") + ", after 20261210000001) seed the two packs and four banks", sql);
}

function nodeChecks(site) {
  const mem = loadModules(site);
  const EP = global.EXAM_PACKS, K = global.STORAGE_KEYS, M = global.MOCK, PY = global.PYQ, R = global.RUNNER, Q = global.QTYPES;
  const p4 = EP.get("msse-4"), p7 = EP.get("msse-7");
  check(!!p4 && !!p7, "packs: msse-4 and msse-7 register (EXAM_PACKS.check accepts them)");

  // Schema fields.
  check(JSON.stringify(EP.variantSubjects(p4.json, "mr")) === JSON.stringify(["mr-fl", "math", "en-tl", "intel"]) && JSON.stringify(EP.variantSubjects(p4.json, "en")) === JSON.stringify(["en-fl", "math", "mr-tl", "intel"]),
    "variants: Marathi medium = Marathi first language, maths, English third language, intelligence; English medium the other way round");
  check(EP.mediumVariant(p4.json, "mr") === "mr" && EP.mediumVariant(p4.json, "en") === "en" && EP.mediumVariant(p4.json, "hi") === null, "onboarding.medium: mr -> mr, en -> en, anything else -> none");
  const syl = (v) => EP.syllabus("msse-4", v).map(s => s.id + ":" + s.subjects.map(x => x.id).join("+")).join(" ");
  check(syl("en") === "p1:en-fl+math p2:mr-tl+intel" && syl("mr") === "p1:mr-fl+math p2:en-tl+intel", "syllabus(id, variant): only the variant's subjects (" + syl("mr") + " | " + syl("en") + ")");
  const bad = (mut) => { const j = JSON.parse(JSON.stringify(p4.json)); mut(j); j.id = "msse-x"; try { EP.check(j); return false; } catch (_) { return true; } };
  check(bad(j => { j.variants[0].subjects.push("physics"); }) && bad(j => { j.variants[0].subjects = ["math", "intel"]; }) && bad(j => { j.onboarding.medium.variant.en = "hi"; }) && bad(j => { j.languages.default = "hi"; }),
    "check(): refuses an unknown variant subject, a paper section the variant doesn't take, a medium with no variant, a default language outside languages.ui");

  // The variant follows the stored medium.
  check(EP.needsMedium("msse-4") && EP.activeVariant("msse-4") === "mr", "medium: none stored -> the medium step is needed; the default variant (Marathi) meanwhile");
  const subjectsOf = () => [...new Set(Object.values(R.ctxFor(p4).chapter).map(c => c.subject))].sort().join(",");
  const secsOf = () => R.ctxFor(p4).sections.map(s => s.subject).join(",");
  check(subjectsOf() === "en-tl,intel,math,mr-fl" && secsOf() === "mr-fl,math,en-tl,intel", "runner (Marathi medium): chapters of Marathi first language, maths, English third language, intelligence; paper sections likewise", { s: subjectsOf(), secs: secsOf() });
  K.writeVariant(localStorage, "msse-4", "en");
  const enrol = JSON.parse(localStorage.getItem(K.ACTIVE_EXAM.key));
  check(enrol.variants && enrol.variants["msse-4"] === "en" && !EP.needsMedium("msse-4") && EP.activeVariant("msse-4") === "en", "medium: stored in xp.pf.enrol (variants), with the account's exam choice", enrol);
  check(subjectsOf() === "en-fl,intel,math,mr-tl" && secsOf() === "en-fl,math,mr-tl,intel", "runner (English medium): English first language and Marathi third language instead", { s: subjectsOf(), secs: secsOf() });
  check(JSON.stringify(Object.keys(K.readVariants(localStorage))) === '["msse-4"]' && (() => { try { K.writeVariant(localStorage, "msse-4", "Bad Id"); return false; } catch (_) { return true; } })(), "storage: a bad variant id is refused");
  K.writeVariant(localStorage, "msse-4", "mr");

  // Papers and marking.
  const papers = M.papers(p4);
  check(JSON.stringify(papers.map(x => [x.key, x.minutes, x.sections.map(s => s.id + s.count).join("+"), M.fullMax(p4, x)])) === JSON.stringify([["p1", 90, "fl25+math50", 150], ["p2", 90, "tl25+intel50", 150]]),
    "papers: Paper 1 = first language 25 + maths 50, Paper 2 = third language 25 + intelligence 50; 90 minutes and 150 marks each", papers.map(x => x.sections.map(s => s.id + s.count)));
  const q1 = M.qualifyingOf(p4, papers[0]), q2 = M.qualifyingOf(p4, papers[1]);
  check(q1 && q2 && q1.kind === "eligibility" && q1.minPercent === 40 && q1.minMarks === 60 && q2.minMarks === 60, "eligibility: 40% (60 of 150) in each paper");

  // Past papers.
  const all = allQuestions(site, "msse-4");
  const sitMr = PY.sittings(p4).map(s => [s.exam, s.year, s.paper, s.shift, s.n].join("|"));
  check(JSON.stringify(sitMr) === JSON.stringify(["MSCE PSE Class 4|2026|Paper 1|marathi-medium|75", "MSCE PSE Class 4|2026|Paper 2|marathi-medium|75", "MSCE PUP Class 5|2025|Paper 1||10"]),
    "past papers (Marathi medium): one 75-question sitting per paper (its language shift + shared maths/intelligence), plus the old Class 5 paper", sitMr);
  const key1 = PY.sittings(p4)[0].key;
  const pl = PY.planFor(p4, key1, all);
  const shifts = [...new Set(pl.questions.map(q => q._pyq.shift || "shared"))].sort().join(",");
  check(pl.n === 75 && pl.sections.map(s => s.id + s.qs.length).join("+") === "fl25+math50" && shifts === "marathi-medium,shared" && pl.sections[0].name && pl.sections[0].subject === "mr-fl",
    "full paper (Marathi medium, Paper 1): fl 25 Marathi-medium + maths 50 shared, in printed order, sections named from the variant paper", { n: pl.n, shifts, sec: pl.sections.map(s => [s.id, s.name, s.subject]) });
  check(pl.questions.some(q => (q._levels["msse-4"]) === "easy"), "full paper: shows the paper as printed, easy questions included");
  check(M.qualifyingOf(p4, pl.paper) && M.qualifyingOf(p4, pl.paper).kind === "eligibility", "full paper: the eligibility line applies (variantPaper p1)");

  // Score a full paper: Q1-30 right (Q16 by its second keyed option), Q31-45 wrong, the rest blank.
  const live = { id: "mx", paper: key1, label: "P1", mini: false, want: 75, minutes: 90, startedAt: Date.now() - 1000, endsAt: Date.now() + 1e6,
    sec: pl.questions.map(q => pl.sections.findIndex(s => s.qs.includes(q))), ans: [], mark: pl.questions.map(() => 0), qMs: pl.questions.map(() => 1000), secMs: [0, 0] };
  const two = pl.questions.find(q => q._pyq.optionMarks);
  check(!!two && JSON.stringify(two._pyq.optionMarks) === "[2,2,0,0]", "two-answer item: P1 Q16 carries optionMarks [2, 2, 0, 0] (MSCE's \"1 OR 2\")");
  pl.questions.forEach((q, i) => {
    const n = q._pyq.n;
    live.ans[i] = n <= 30 ? (q === two ? 1 : q.correct) : n <= 45 ? (q.correct + 2) % 4 : null;
  });
  let e = M.score(p4, pl.paper, live, pl.questions, pl.sections);
  check(e.total.marks === 60 && e.total.cor === 30 && e.total.wrong === 15 && e.total.max === 150, "marking: 30 right × 2 = 60, 15 wrong × 0 (no negative), 30 blank × 0; of 150", e.total);
  check(e.items[pl.questions.indexOf(two)][3] === 2 && e.items[pl.questions.indexOf(two)][4] === "c", "two-answer item: the second keyed option earns the full 2 marks");
  check(e.qual && e.qual.kind === "eligibility" && e.qual.ok === true && e.qual.need === 60, "eligibility: 60 of 150 is exactly 40%: reached", e.qual);
  const sec = e.sections.map(s => s.id + ":" + s.marks + "/" + s.max).join(" ");
  check(sec === "fl:50/50 math:10/100", "per section: first language 25 right = 50/50; maths Q26-30 right = 10/100", sec);
  // One mark fewer: the second option of Q16 wrong instead.
  live.ans[pl.questions.indexOf(two)] = 2;
  e = M.score(p4, pl.paper, live, pl.questions, pl.sections);
  check(e.total.marks === 58 && e.qual.ok === false, "two-answer item: an unkeyed option earns 0; 58 of 150 is below the eligibility line", { marks: e.total.marks, qual: e.qual });
  const byId = new Map(pl.questions.map(q => [q._id, q]));
  const weak = M.weakTopics(p4, e, byId);
  check(weak.length >= 1 && weak.length <= 3 && weak.every(w => w.marks / w.max < 0.6) && weak.every(w => R.ctxFor(p4).order.includes(w.id)), "weak topics: up to three practicable topics under 60% of their marks, the lowest first", weak);

  // What practice may draw.
  const by = (exam, year, pred) => all.filter(q => q._pyq && q._pyq.exam === exam && q._pyq.year === year && (!pred || pred(q)));
  check(by("MSCE PSE Class 4", 2026).every(q => !PY.inPractice(p4, q)), "practice: April 2026 questions are reserved for the full papers");
  const old = by("MSCE PUP Class 5", 2025);
  check(old.filter(q => q._levels["msse-4"] === "easy").every(q => !PY.inPractice(p4, q)) && old.filter(q => q._levels["msse-4"] !== "easy").every(q => PY.inPractice(p4, q)),
    "practice: old Class 5 questions are open (reserveRecentYears 0 for that exam), except those rated easy (practice.pyq.floor)");
  const med = old.find(q => q._levels["msse-4"] !== "easy");
  check(!!med && !PY.inPractice(p4, Object.assign({}, med, { _toughness: 1 })) && PY.inPractice(p4, Object.assign({}, med, { _toughness: 2 })),
    "practice: an old question that plays easy (toughness 1) under a medium label stays out of practice too (owner's no-easy rule)");
  const own = all.find(q => !q._pyq && PY.inPractice(p4, q));
  check(!!own && !PY.inPractice(p4, Object.assign({}, own, { _toughness: 1 })), "practice: our own question that plays easy (toughness 1) stays out of practice (daily, topic and mini-mock pools all ask PYQ.inPractice)");
  // reservedYears [2026] pins the April 2026 papers: even with no rolling reserve (as when a 2027 paper
  // makes 2026 no longer the newest year) they stay out of practice; without the pin they would open.
  const q26 = by("MSCE PSE Class 4", 2026)[0];
  const withPP = (pp) => Object.assign({}, p4, { json: Object.assign({}, p4.json, { practice: Object.assign({}, p4.json.practice, { pyq: Object.assign({}, p4.json.practice.pyq, pp) }) }) });
  check(p4.json.practice.pyq.reservedYears.some(e => e.exam === "MSCE PSE Class 4" && e.year === 2026) && PY.isReserved(withPP({ reserveRecentYears: 0 }), q26) && !PY.isReserved(withPP({ reserveRecentYears: 0, reservedYears: [] }), q26),
    "practice: April 2026 stays reserved for good (practice.pyq.reservedYears [{ PSE, 2026 }]), not only while it is the newest year");
  // The pin names the new-format exam: a Feb 2026 old-format item (PUP Class 5, PSS Class 8) of the same
  // year is another exam, so it stays in practice (unless it plays easy or its key is disputed).
  for (const [P, oldExam, newExam] of [[p4, "MSCE PUP Class 5", "MSCE PSE Class 4"], [EP.get("msse-7"), "MSCE PSS Class 8", "MSCE UPS Class 7"]]) {
    const base = old.find(q => q._levels["msse-4"] !== "easy" && q._toughness !== 1);
    const lv = { "msse-4": "medium", "msse-7": "medium" };
    const pinOnly = Object.assign({}, P, { json: Object.assign({}, P.json, { practice: Object.assign({}, P.json.practice, { pyq: Object.assign({}, P.json.practice.pyq, { reserveRecentYears: 0 }) }) }) });
    const oldQ = Object.assign({}, base, { _levels: lv, _toughness: 2, _pyq: Object.assign({}, base._pyq, { exam: oldExam, year: 2026, keyDisputed: false }) });
    const newQ = Object.assign({}, oldQ, { _pyq: Object.assign({}, oldQ._pyq, { exam: newExam }) });
    check(PY.inPractice(pinOnly, oldQ) && !PY.inPractice(pinOnly, newQ) && !PY.inPractice(pinOnly, Object.assign({}, oldQ, { _toughness: 1 })) && !PY.inPractice(pinOnly, Object.assign({}, oldQ, { _pyq: Object.assign({}, oldQ._pyq, { keyDisputed: true }) })),
      `${P.id}: a Feb 2026 ${oldExam.split(" ")[1]} question is in practice, an April 2026 ${newExam.split(" ")[1]} one is not (the pin names its exam); toughness 1 or a disputed key still keep the old one out`);
  }
  const show = all.find(q => q._id === FX.SHOWCASE), other = by("MSCE PSE Class 4", 2026, q => q._id !== FX.SHOWCASE && !p4.json.landing.five.concat(p4.json.landing.spare || []).includes(q._id))[0];
  check(show && PY.linkable(p4, show) && other && !PY.linkable(p4, other), "?q= links: a reserved April 2026 question shows only when the landing lists it (the ads' " + FX.SHOWCASE + ")");
  check(p4.json.landing.five[0] === FX.SHOWCASE && p4.json.landing.five.length === 5 && p4.json.landing.five.every(id => { const q = all.find(x => x._id === id); return q && !q._pyq.shift; }),
    "landing: tools/landing-five.js puts the ads' question first, then the hardest shared questions", p4.json.landing.five);
  const LF = require(path.join(site, "tools", "landing-five.js"));
  check(LF.landingFor(p7.json, []) === null, "landing: no approved question -> no landing block (hidden)");

  // Both languages.
  const mq = all.find(q => q._section && q._section.startsWith("msse-math.") && !q._pyq);
  mq.tr = { mr: { question: "प्रश्न", options: ["१", "२", "३", "४"], explanation: "स्पष्टीकरण" } };
  Q.bilingual({ order: ["mr", "en"], test: () => true });
  const html = Q.bothHtml(mq, "question"), oh = Q.bothHtml(mq, "options", 1);
  check(/^<span class="qt-bi" lang="mr">प्रश्न<\/span><span class="qt-bi qt-bi-en" lang="en">/.test(html) && /lang="mr">२</.test(oh), "both languages: Marathi first, then English, each in its lang", html);
  const lq = all.find(q => q._section && q._section.startsWith("msse-mr."));
  check(!/qt-bi/.test(Q.bothHtml(lq, "question")), "both languages: a language-section question (no translation) shows its own language only");
  Q.bilingual(null);
  check(!/qt-bi/.test(Q.bothHtml(mq, "question")), "both languages: off for other packs");
  return mem;
}

// ── The real April 2026 papers (content/msse-*, still drafts): a temp copy where every draft
// is moved to approved (test only), built by its own tools, so the engine is checked on them.
// One shared Paper 1 item stands in for a blind-solve or review failure (flagged): the released
// set is what passes, so it must drop out of every paper and the landing. ──
const BANKS = ["msse-math", "msse-intel", "msse-mr", "msse-en"];
const FAILED = "msse-4 shared Paper 1, first non-showcase maths item";   // picked in promoteDrafts
const TODAY = ((d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"))(new Date());   // after any real log entry (the owner's release)
function promoteDrafts(site) {
  let failed = null;
  const step = (it) => (it.qtype === "set" ? ["auto-checked", "reviewed", "approved"] : ["auto-checked", "solved-agree", "reviewed", "approved"]);
  const items = [];
  for (const b of BANKS) {
    const dir = path.join(site, "content", b);
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".jsonl"))) {
      const lines = fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter(Boolean).map(l => {
        const it = JSON.parse(l);
        const fails = !failed && it.id !== FX.SHOWCASE && it.id.startsWith("msse-math:") && ["draft", "reviewed", "approved"].includes(it.review.status) && it.packs && it.packs["msse-4"] && it.provenance.pyq.paper === "Paper 1" && !it.provenance.pyq.shift;
        if (fails) {
          failed = it.id;
          it.review.log.push({ from: it.review.status, to: "flagged", by: "test", at: TODAY, note: "test only: stands in for a blind-solve failure" });
          it.review.status = "flagged";
        } else if (it.review.status === "draft" || it.review.status === "reviewed") {   // whichever state the owner's release is in
          let from = it.review.status;
          for (const to of step(it).slice(step(it).indexOf(from) + 1)) { it.review.log.push({ from, to, by: "test", at: TODAY, note: "test only: promoted to build the real papers" }); from = to; }
          it.review.status = "approved";
        }
        items.push(it);
        return JSON.stringify(it);
      });
      fs.writeFileSync(path.join(dir, f), lines.join("\n") + "\n");
    }
  }
  return items;
}
// r25 (tester Info 1 of r23): a disputed key's review note in the page's language. English pages
// keep the line as it was (the fixed words, the item's English note, which key marked it); Marathi
// pages say the fixed words in Marathi and leave out the item's note, which exists in English only.
function disputeLanguage(PY, id, kd) {
  if (!global.I18N_STRINGS) require(path.join(ROOT, "core", "strings.js"));
  const had = global.I18N;
  const as = (l, f) => { global.I18N = { lang: () => l }; try { return f(); } finally { if (had) global.I18N = had; else delete global.I18N; } };
  const MR = { off: "येथे गुण परीक्षा परिषदेच्या उत्तरसूचीनुसार दिले आहेत.", prov: "येथे गुण परीक्षा परिषदेच्या तात्पुरत्या उत्तरसूचीनुसार दिले आहेत.", solved: "येथे गुण आम्ही प्रश्न स्वतः सोडवून तयार केलेल्या उत्तरसूचीनुसार दिले आहेत." };
  const en = as("en", () => kd.map(q => PY.disputeHtml(q))), mr = as("mr", () => kd.map(q => PY.disputeHtml(q)));
  const enEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const enOk = kd.every((q, i) => en[i].startsWith('<div class="pyq-dispute"><b>Disputed key.</b> ') && en[i].includes(enEsc(q._pyq.disputeNote)) && /Marked here by (MSCE(&#39;|')s key|MSCE(&#39;|')s provisional key|our solved key)\.<\/div>$/.test(en[i]));
  const want = (q) => '<div class="pyq-dispute"><b>उत्तरसूचीवर शंका.</b> ' + (q._pyq.keySource === "solved" ? MR.solved : q._pyq.keySource === "official-provisional" ? MR.prov : MR.off) + "</div>";
  const mrOk = kd.every((q, i) => mr[i] === want(q) && !/[A-Za-z]{2,}/.test(mr[i].replace(/<[^>]+>/g, "")));
  check(kd.length > 0 && enOk && mrOk,
    `${id}: disputed-key review notes (${kd.length}): English pages keep "Disputed key." + the item's note + which key marked it; Marathi pages say "उत्तरसूचीवर शंका." and which key in Marathi, with no English sentence`,
    { en: en.slice(0, 1), mr: mr.slice(0, 2), bad: kd.filter((q, i) => mr[i] !== want(q)).map(q => q._id).slice(0, 4) });
  // Every key source, in both languages (MSCE's provisional key: the Feb 2020 Class 8 papers).
  const fake = (keySource, exam) => ({ _pyq: { exam, keySource, keyDisputed: true, disputeNote: "Note." } });
  const sources = [["official", "MSCE PSS Class 8"], ["official-provisional", "MSCE PSS Class 8"], ["solved", "MSCE PUP Class 5"], ["official-provisional", "Some Board Exam"]];
  const fe = as("en", () => sources.map(([k, e]) => PY.disputeHtml(fake(k, e)))), fm = as("mr", () => sources.map(([k, e]) => PY.disputeHtml(fake(k, e))));
  check(/<b>Disputed key\.<\/b> Note\. Marked here by (MSCE|PSS)(&#39;|')s key\.<\/div>$/.test(fe[0]) && !/official/i.test(fe[0] + fm[0]) && /<b>Disputed key\.<\/b> Note\. Marked here by (MSCE|PSS)(&#39;|')s provisional key\.<\/div>$/.test(fe[1]) &&
    fe[2].endsWith("Note. Marked here by our solved key.</div>") && /Marked here by Some(&#39;|')s provisional key\.<\/div>$/.test(fe[3]) &&
    fm[0].endsWith("<b>उत्तरसूचीवर शंका.</b> " + MR.off + "</div>") && fm[1].endsWith("<b>उत्तरसूचीवर शंका.</b> " + MR.prov + "</div>") && fm[2].endsWith("<b>उत्तरसूचीवर शंका.</b> " + MR.solved + "</div>") &&
    fm[3].endsWith("येथे गुण Someच्या तात्पुरत्या उत्तरसूचीनुसार दिले आहेत.</div>") && fm.every(h => !h.includes("Note.")),
    `${id}: each key source (official, MSCE's provisional, solved, another examiner's provisional) in English as before and in Marathi`, { fe, fm });
}
function realChecks() {
  if (!BANKS.every(b => fs.existsSync(path.join(ROOT, "content", b)))) { info("no content/msse-* in this tree: real-paper checks skipped"); return; }
  const site = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-msse-real-"));
  L.copyTree(ROOT, site, [".git", "node_modules", "public", "reports", "marketing", "screenshots", "ops", "content-test", "content-preview", ".claude"]);
  const items = promoteDrafts(site);
  const run = (args) => execFileSync(process.execPath, args, { cwd: site, stdio: ["ignore", "pipe", "pipe"] }).toString();
  try { run([path.join(site, "tools", "build-content.js")]); } catch (e) { check(false, "real papers: build-content accepts the promoted content", String(e.stdout || e.message).slice(-1500)); return; }
  info(run([path.join(site, "tools", "landing-five.js"), "msse-4", "msse-7"]).trim().split("\n").join(" | "));
  run([path.join(site, "tools", "build-packs.js")]);
  // Fresh modules for this tree.
  for (const k of Object.keys(require.cache)) if (k.startsWith(site) || /\/core\/|\/packs\//.test(k)) delete require.cache[k];
  for (const g of ["EXAM_PACKS", "LOADER", "RUNNER", "MOCK", "PYQ", "QTYPES", "STORAGE_KEYS", "SCORING"]) delete global[g];
  loadModules(site);
  const EP = global.EXAM_PACKS, K = global.STORAGE_KEYS, PY = global.PYQ, M = global.MOCK;
  const failed = items.find(it => it.review.status === "flagged" && /blind-solve failure/.test(it.review.log.slice(-1)[0].note));
  check(!!failed, "real papers: one item flagged as a stand-in solver failure (" + FAILED + ")");
  const live = items.filter(it => it.review.status === "approved" && it.qtype !== "set");
  const retired = items.filter(it => it.review.status === "retired").map(it => it.id);
  for (const [id, exam] of [["msse-4", "MSCE PSE Class 4"], ["msse-7", "MSCE UPS Class 7"]]) {
    const p = EP.get(id), all = allQuestions(site, id).filter(q => q._levels && q._levels[id]);
    check(JSON.parse(/EXAM_CATALOG = (\[[\s\S]*?\n  \]);/.exec(fs.readFileSync(path.join(site, "packs", "registry.js"), "utf8"))[1]).find(c => c.id === id).practice === "ready", `${id} real papers: with approved content the pack is ready (listed in the picker, practice open)`);
    check(!!failed && !all.some(q => q._id === failed.id) && !((p.json.landing || {}).five || []).includes(failed.id), `${id} real papers: the item that failed review (${failed && failed.id}) is not released (not in any paper, practice or the landing)`);
    check(retired.every(r => !all.some(q => q._id === r)), `${id} real papers: retired questions (${retired.join(", ")}) never ship`);
    for (const [variant, shift] of [["mr", "marathi-medium"], ["en", "english-medium"]]) {
      K.writeVariant(localStorage, id, variant);
      for (const [paper, secs] of [["Paper 1", ["fl", "math"]], ["Paper 2", ["tl", "intel"]]]) {
        // Expected, from the content itself: shared (no shift) + this medium's, of this pack.
        const want = live.filter(it => it.packs && it.packs[id] && it.provenance.pyq.exam === exam && it.provenance.pyq.paper === paper && (!it.provenance.pyq.shift || it.provenance.pyq.shift === shift));
        const sit = PY.sittings(p).find(s => s.exam === exam && s.year === 2026 && s.paper === paper);
        const pl = sit && PY.planFor(p, sit.key, all);
        const got = pl ? pl.questions.map(q => q._id).sort() : [];
        const counts = pl ? pl.sections.map(s => s.id + s.qs.length).join("+") : "";
        check(!!pl && JSON.stringify(got) === JSON.stringify(want.map(it => it.id).sort()) && pl.questions.every(q => !q._pyq.shift || q._pyq.shift === shift) && pl.sections.map(s => s.id).join() === secs.join(),
          `${id} ${variant}-medium ${paper}: the full paper is the shared questions + this medium's (${got.length} = ${counts}; 75 less retired and failed)`, { got: got.length, want: want.length, counts });
        check(!!pl && got.length >= 72 && got.length <= 75 && M.qualifyingOf(p, pl.paper) && M.qualifyingOf(p, pl.paper).kind === "eligibility", `${id} ${variant}-medium ${paper}: 72-75 questions (less retired and failed), the 40% eligibility line applies`);
      }
    }
    // Disputed keys: never in practice, whichever paper (the April papers and the old-format Class 5 /
    // Class 8 ones share the banks); the April ones are in their full paper, scored by MSCE's key.
    const kdAll = all.filter(q => q._levels && q._levels[id] && q._pyq && q._pyq.keyDisputed);   // shared banks: this pack's only
    const kd = kdAll.filter(q => q._pyq.exam === exam);
    check(kdAll.every(q => !PY.inPractice(p, q)), `${id}: disputed-key questions (${kdAll.length}, all papers) never reach practice`);
    if (kd.length) {
      const inPaper = kd.every(q => PY.sittings(p).filter(s => s.exam === exam && s.year === q._pyq.year).some(s => PY.planFor(p, s.key, all).questions.includes(q)));
      check(inPaper, `${id}: April disputed-key questions (${kd.map(q => q._id).join(", ")}) are in the full paper (scored by MSCE's key)`);
    }
    check(all.filter(q => q._pyq && q._pyq.exam === exam && q._pyq.year === 2026).every(q => !PY.inPractice(p, q)), `${id}: every April 2026 ${exam} question is reserved for the full papers`);
    disputeLanguage(PY, id, kdAll);
  }
  // Marathi medium shows Marathi: the reviewed content.mr of the maths and intelligence items ships as mr files.
  for (const id of ["msse-4", "msse-7"]) {
    const man = JSON.parse(fs.readFileSync(path.join(site, "packs", id, "manifest.json"), "utf8"));
    const bi = man.chunks.filter(c => c.bank === "msse-math" || c.bank === "msse-intel");
    check(bi.length > 0 && bi.every(c => c.langs && c.langs.mr), `${id} real papers: every maths and intelligence chunk ships its Marathi (langs.mr) for the bilingual view`, bi.filter(c => !(c.langs && c.langs.mr)).map(c => c.id));
  }
  const p4 = EP.get("msse-4");
  check(p4.json.landing && p4.json.landing.five[0] === FX.SHOWCASE, "msse-4 real papers: the landing leads with the ads' question " + FX.SHOWCASE, p4.json.landing && p4.json.landing.five);
  const show = allQuestions(site, "msse-4").find(q => q._id === FX.SHOWCASE);
  check(!!show && !PY.inPractice(p4, show) && PY.linkable(p4, show), "msse-4 real papers: the ads' question is reserved for full papers, yet its ?q= link shows (landing showcase)");
}

// ── Browser ──
async function browserChecks(site) {
  const RS = require("./route-server");
  const pub = L.renderBuild(site);
  check(["msse-4", "msse-7"].every(d => fs.existsSync(path.join(pub, d, "index.html"))) && !fs.readdirSync(pub).some(f => /fixture/.test(f)), "build: /msse-4/ and /msse-7/ exist (render.yaml); no fixture file is published");
  const { server } = await RS.start({ port: PORT, dir: pub });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  const errors = [];
  const watch = (page, who) => {
    page.on("pageerror", err => errors.push(who + ": " + err.message));
    page.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errors.push(who + ": " + m.text()); });
  };
  const overflow = async (page, label) => {
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    check(r.sw <= r.cw + 1, `layout ${label}: no horizontal scroll (${r.sw} ≤ ${r.cw})`, r);
  };
  const visibleScreen = (page, id) => page.waitForFunction((x) => { const s = document.getElementById(x); return s && !s.hidden; }, { timeout: 30000 }, id);
  try {
    // 1366 in English (the language switch's choice), 390 in Marathi (the scholarship packs' default).
    for (const vp of [{ width: 1366, height: 768, tag: "1366", lang: "en" }, { width: 390, height: 664, tag: "390", lang: "mr" }]) {
      const { browser } = await L.launch({ exam: null, viewport: { width: vp.width, height: vp.height } });
      const page = await browser.newPage();
      const mr = vp.lang === "mr";
      watch(page, "signed-in " + vp.tag);
      await page.goto(BASE, { waitUntil: "load" });
      await visibleScreen(page, "examPicker");
      const cards = await page.$$eval("#examList .exam-option", els => els.slice(0, 3).map(e => ({ id: e.dataset.exam, featured: e.classList.contains("is-featured"), name: (e.querySelector(".exam-option-name") || {}).textContent, lang: (e.querySelector(".exam-option-name") || { getAttribute() {} }).getAttribute("lang"), en: (e.querySelector(".exam-option-title-en") || {}).textContent })));
      check(cards[0].id === "msse-4" && cards[1].id === "msse-7" && cards[0].featured && cards[0].lang === "mr" && cards[0].name === "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४)" && cards[1].name === "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७)" && cards[0].en === "Primary Scholarship Examination (Class 4)" && !cards[2].featured,
        `${vp.tag}: the picker leads with the two classes, in Marathi with the English under it`, cards);
      await overflow(page, vp.tag + " picker");
      if (vp.tag === "1366") await L.shot(page, "msse-picker-1366", false);

      // Pick Class 4: the school medium comes first.
      await page.click('.exam-option[data-exam="msse-4"]');
      await visibleScreen(page, "examHome");
      await page.waitForSelector("#ehMediumCard [data-medium]", { timeout: 15000 });
      const step = await page.evaluate(() => ({ opts: [...document.querySelectorAll("[data-medium]")].map(b => b.dataset.medium + ":" + b.textContent), plan: !!document.getElementById("pfPlan"), path: location.pathname, fs: parseFloat(getComputedStyle(document.body).fontSize), h: parseFloat(getComputedStyle(document.getElementById("ehTitle")).fontSize), h2: parseFloat(getComputedStyle(document.getElementById("ehMediumTitle")).fontSize) }));
      check(step.opts.length === 2 && /^mr:मराठी माध्यम/.test(step.opts[0]) && /^en:इंग्रजी माध्यम|^en:.*English medium/.test(step.opts[1]) && !step.plan, `${vp.tag}: after picking, the medium step (Marathi / English medium) shows before any practice`, step);
      check(step.fs >= 18.5 && step.h >= 28 && step.h <= 40 && step.h2 >= 28 && step.h2 <= 40, `${vp.tag}: large type in the scholarship workspace (body ${step.fs}px, headings ${step.h}px / ${step.h2}px)`, step);
      await overflow(page, vp.tag + " medium step");
      // 1366: English through the signed-in sidebar's language switch (as a parent would), not storage.
      if (vp.lang === "en") {
        const sw0 = await page.evaluate(() => { const b = document.querySelector('#navLang [data-lang-set="en"]'); return { has: !!b, shown: !!(b && b.offsetParent), lang: document.documentElement.lang }; });
        check(sw0.has && sw0.shown && sw0.lang === "mr", "1366: the signed-in sidebar has a language switch; the scholarship page opens in Marathi", sw0);
        await page.click('#navLang [data-lang-set="en"]');
        await page.waitForFunction(() => document.documentElement.lang === "en", { timeout: 10000 });
        const sw1 = await page.evaluate(() => ({ stored: localStorage.getItem("examstdy.lang"), pressed: document.querySelector('#navLang [data-lang-set="en"]').getAttribute("aria-pressed"), title: document.getElementById("ehMediumTitle").textContent }));
        check(sw1.stored === "en" && sw1.pressed === "true" && !/[\u0900-\u097F]/.test(sw1.title), "1366: the sidebar switch turns the page English and remembers it", sw1);
      }
      if (vp.tag === "390") await L.shot(page, "msse-medium-390", false);
      await page.click('[data-medium="en"]');
      await page.waitForFunction(() => !document.getElementById("ehMedium").hidden && document.querySelector("#ehPractice .pf-home, #pfPlan, [data-pf-auto]"), { timeout: 15000 });
      const after = await page.evaluate(() => ({ stored: JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").variants, line: document.getElementById("ehMedium").textContent, syl: document.getElementById("ehSyllabusBody").textContent }));
      const okLine = mr ? /शाळेचे माध्यम:/.test(after.line) && /इंग्रजी माध्यम/.test(after.line) && /बदला/.test(after.line) && !/मराठी \(प्रथम भाषा\)/.test(after.syl) && /इंग्रजी \(प्रथम भाषा\)/.test(after.syl)
        : /English medium/.test(after.line) && /Change/.test(after.line) && !/Marathi \(first language\)/.test(after.syl) && /English \(first language\)/.test(after.syl);
      check(after.stored && after.stored["msse-4"] === "en" && okLine,
        `${vp.tag} (${vp.lang}): English medium is stored with the account's choice; the workspace names it with Change; the syllabus is the English-medium one`, after);
      // Change back to Marathi medium.
      await page.click("[data-medium-change]");
      await page.waitForSelector('#ehMediumCard [data-medium="mr"]');
      await page.click('[data-medium="mr"]');
      await page.waitForFunction(() => (JSON.parse(localStorage.getItem("xp.pf.enrol") || "{}").variants || {})["msse-4"] === "mr", { timeout: 10000 });
      await overflow(page, vp.tag + " workspace");
      if (vp.tag === "1366") await L.shot(page, "msse-workspace-1366", false);

      // A maths set: Marathi and English together.
      const mathCh = await page.evaluate(() => RUNNER.ctxFor(EXAM_PACKS.get("msse-4")).order.find(c => c.startsWith("msse-math.")));
      await page.evaluate((ch) => RUNNER.start({ series: "p1", chapters: [ch], difficulty: "auto", length: 5, label: "fixture" }), mathCh);
      await visibleScreen(page, "pfQuiz");
      // The page's language picks the question language (languages.bilingualToggle): English shows English only.
      if (!mr) {
        await page.waitForFunction(() => document.querySelector("#pfOptions .option-text"), { timeout: 15000 });
        const one = await page.evaluate(() => ({ bi: document.querySelectorAll("#pfQuiz .qt-bi").length, opts: [...document.querySelectorAll("#pfOptions .option-text")].map(e => e.textContent) }));
        check(one.bi === 0 && one.opts.every(o => !/[ऀ-ॿ]/.test(o)), `${vp.tag}: with the page in English, a Marathi-medium maths question shows English only (languages.bilingualToggle)`, one);
        await page.evaluate(() => I18N.set("mr"));
      }
      await page.waitForSelector("#pfQuiz .qt-bi", { timeout: 15000 });
      const bi = await page.evaluate(() => ({ stem: [...document.querySelectorAll("#pfQuiz .question-text .qt-bi, #pfQuiz .qt-bi")].slice(0, 2).map(e => e.getAttribute("lang")), opt: [...document.querySelectorAll("#pfOptions .option-text")][0].querySelectorAll(".qt-bi").length }));
      check(bi.stem.join() === "mr,en" && bi.opt === 2, `${vp.tag}: a Marathi-medium maths question shows Marathi then English (stem and choices; a choice the same in both shows once)`, bi);
      if (!mr) await page.evaluate(() => I18N.set("en"));
      await overflow(page, vp.tag + " question");
      if (vp.tag === "390") await L.shot(page, "msse-question-390", false);

      // A full April 2026 paper (Paper 1), answered and submitted.
      await page.evaluate(() => WORKSPACE.openExam("msse-4"));
      await page.waitForSelector("[data-pyq-start]", { timeout: 15000 });
      const key = await page.$eval("[data-pyq-start]", b => b.dataset.pyqStart);
      await page.evaluate((k) => PYQ.startPaper(k), key);
      await visibleScreen(page, "mkTest");
      await page.waitForFunction(() => MOCK.state() && MOCK.state().questions.length === 75, { timeout: 15000 });
      await page.evaluate(() => {
        const r = MOCK.state();
        r.questions.forEach((q, i) => { if (i < 40) r.live.ans[i] = i < 32 ? q.correct : (q.correct + 1) % 4; });
      });
      await page.click("#mkSubmitBtn");
      await page.waitForSelector("#mkDlgSubmit", { visible: true });
      await page.click("#mkDlgSubmit");
      await visibleScreen(page, "mkResults");
      const res = await page.evaluate(() => ({ marks: document.getElementById("mkResMarks").textContent, qual: document.getElementById("mkResQual").textContent, weak: !!document.getElementById("mkResWeak"), pub: (document.getElementById("mkResPublished") || {}).textContent || "", lost: !!document.getElementById("mkResLost"), est: document.getElementById("mkResEstimate").hidden }));
      const marksOk = mr ? /१५० पैकी ६४/.test(res.marks) && /पात्रतेचे गुण मिळाले/.test(res.qual) && /४०%/.test(res.qual) : /64 of 150/.test(res.marks) && /Eligibility mark reached/.test(res.qual) && /40%/.test(res.qual);
      check(marksOk && !res.lost && res.est, `${vp.tag}: the paper is marked +2/0 (32 right, 8 wrong: 64 of 150), the 40% eligibility line reached, no negative marks`, res);
      const pubOk = mr ? /२६ एप्रिल २०२६/.test(res.pub) && /६,५७,३८२/.test(res.pub) && /२६\.८७%/.test(res.pub) && /परीक्षा परिषदेने जाहीर केलेले निकाल/.test(res.pub)
        : /26 April 2026/.test(res.pub) && /6,57,382/.test(res.pub) && /26\.87%/.test(res.pub);
      check(res.weak && pubOk, `${vp.tag} (${vp.lang}): results list what to practise next and MSCE's published 2026 figures, labelled with the date`, res.pub);
      await overflow(page, vp.tag + " results");
      if (vp.tag === "1366") await L.shot(page, "msse-results-1366", true);
      // 390: Settings has the same choice as radios (the sidebar is desktop only); it switches and back.
      if (vp.tag === "390") {
        await page.evaluate(() => WORKSPACE.openExam("msse-4"));
        await visibleScreen(page, "examHome");
        await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings], [data-open-settings]");
        await page.waitForFunction(() => document.getElementById("settingsDialog").open, { timeout: 10000 });
        const r0 = await page.evaluate(() => ({ mr: document.querySelector('input[name="uiLang"][value="mr"]').checked, legend: document.querySelector("#settingsLang legend").textContent }));
        await page.click('input[name="uiLang"][value="en"]');
        await page.waitForFunction(() => document.documentElement.lang === "en", { timeout: 10000 });
        const r1 = await page.evaluate(() => ({ stored: localStorage.getItem("examstdy.lang"), legend: document.querySelector("#settingsLang legend").textContent }));
        await page.click('input[name="uiLang"][value="mr"]');
        await page.waitForFunction(() => document.documentElement.lang === "mr", { timeout: 10000 });
        check(r0.mr && r0.legend === "भाषा" && r1.stored === "en" && r1.legend === "Language" && (await page.evaluate(() => localStorage.getItem("examstdy.lang"))) === "mr",
          "390: Settings has the language as radios (Marathi checked); choosing English switches the page, Marathi switches it back", { r0, r1 });
        const acct = await page.evaluate(() => [...document.querySelectorAll("#settingsDialog button, #settingsDialog legend, #settingsDialog h4")].filter(e => e.offsetParent && !e.closest("[data-no-i18n]")).map(e => e.textContent.trim()).filter(t => /[A-Za-z]{3,}/.test(t) && !/^(Google|OMR|MSCE)$/.test(t)));
        check(acct.length === 0, "390: no English button or heading left in Marathi Settings", acct);
      }
      await browser.close();
    }

    // The admin dashboard: presets start at the launch day (pinned to 10 days ago here); a custom
    // range still reaches older days; Class 4 and Class 7 side by side, and the exam filter.
    {
      const istToday = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
      const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
      const start = addDays(istToday(), -10);
      const { browser } = await L.launch({ exam: null, viewport: { width: 1366, height: 768 }, hook: { persist: true } });
      const page = await browser.newPage();
      watch(page, "admin");
      const FIXSRC = fs.readFileSync(path.join(__dirname, "fixtures", "admin-stats-fixture.js"), "utf8");
      await page.evaluateOnNewDocument(FIXSRC + `;
        window.__ranges = [];
        window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { dashStart: "${start}", adminStats: (n, a) => {
          if (n === "traffic") window.__ranges.push(a.from + ".." + a.to);
          const d = ADMIN_FIXTURE(n, a);
          if (n === "traffic" && d && d.top) d.top.exam = (d.top.exam || []).concat([{ key: "msse-4", events: 120, sessions: 100, value: 40 }, { key: "msse-7", events: 80, sessions: 70, value: 25 }]);
          if (n === "traffic" && d && d.top) d.top.mock = (d.top.mock || []).concat([{ key: "msse-4", events: 6 }, { key: "msse-7", events: 3 }]);
          if (n === "learning" && d) d.by_exam = (d.by_exam || []).concat([{ exam: "msse-4", learners: 30, sets: 90, sat_full_tests: 0 }, { exam: "msse-7", learners: 20, sets: 50, sat_full_tests: 0 }]);
          return d;
        } });`);
      await page.goto(BASE, { waitUntil: "load" });
      await page.waitForFunction(() => window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.backend, { timeout: 30000 });
      await page.evaluate(() => { localStorage.setItem("examstdy.admin", "1"); return SATPREP_ACCOUNT.backend.mockGrantAdmin(); });
      await page.goto(BASE + "admin.html", { waitUntil: "load" });
      const ready = (n) => page.waitForFunction((k) => Number(document.body.dataset.statsReady || 0) > k, { timeout: 30000 }, n).then(() => page.evaluate(() => Number(document.body.dataset.statsReady)));
      let n = await ready(0);
      await page.click('[data-range="30"]');
      n = await ready(n);
      const r30 = await page.evaluate(() => ({ label: document.getElementById("admRangeLabel").textContent, last: window.__ranges[window.__ranges.length - 2] || "" }));
      check(/since launch/.test(r30.label) && (await page.evaluate((st) => window.__ranges.some(x => x.startsWith(st + "..")), start)),
        "admin: the 30-day preset starts at the launch day (DASH_START), labelled since launch", r30);
      await page.click('[data-range="custom"]');
      await page.evaluate((f, t) => { document.getElementById("admFrom").value = f; document.getElementById("admTo").value = t; }, addDays(istToday(), -60), addDays(istToday(), -40));
      await page.click("#admApply");
      n = await ready(n);
      check(await page.evaluate((f) => window.__ranges.some(x => x.startsWith(f + "..")), addDays(istToday(), -60)), "admin: a custom range before the launch still loads (old data stays reachable)");
      await page.click('[data-range="7"]');
      n = await ready(n);
      await page.click("#tab-practice");
      await page.waitForSelector("#lnMsse .adm-kpi", { timeout: 10000 });
      const split = await page.$$eval("#lnMsse .adm-kpi", els => els.map(e => e.querySelector(".adm-kpi-label").textContent + "=" + e.querySelector(".adm-kpi-value").textContent));
      check(split.join("|") === "Class 4: picked=120|Class 4: sets finished=40|Class 4: students=30|Class 7: picked=80|Class 7: sets finished=25|Class 7: students=20", "admin: Class 4 and Class 7 side by side (picked, sets finished, students)", split);
      await page.select("#lnExamPick", "msse-7");
      const rows = await page.$$eval("#lnExams tbody tr", els => els.map(e => e.dataset.exam));
      check(rows.join() === "msse-7", "admin: the exam filter shows Class 7 only in the exam table", rows);
      await page.select("#lnExamPick", "msse");
      const rows2 = await page.$$eval("#lnExams tbody tr", els => els.map(e => e.dataset.exam).sort());
      check(rows2.join() === "msse-4,msse-7", "admin: the scholarship filter shows both classes", rows2);
      await overflow(page, "1366 admin");
      await browser.close();
    }

    // A visitor: /msse-4/ is the landing (five questions); the ads' ?q= question first.
    {
      const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: 390, height: 664 } });
      const page = await browser.newPage();
      watch(page, "visitor");
      await page.goto(BASE + "msse-4/?q=" + FX.SHOWCASE.split(":")[1], { waitUntil: "load" });
      await page.waitForFunction(() => document.body.classList.contains("lp-on") || document.querySelector("#lpCard, #lp, [data-lp]"), { timeout: 20000 }).catch(() => null);
      const lp = await page.evaluate(() => ({ has: !!(window.LANDING && LANDING.has(EXAM_PACKS.get("msse-4"))), text: (document.querySelector("#ehPractice") || {}).textContent || "", medium: !!document.getElementById("ehMediumCard") }));
      // Q27, or प्रश्न २७ where the page is Marathi (the source line is all Marathi, tester B5 2026-12-08;
      // joined by a no-break space on the card since scholar-polish-2, LANDING.keepNumbers).
      check(lp.has && /Q27|प्रश्न[  ]२७/.test(lp.text) && !lp.medium, "visitor: /msse-4/?q=<the ads' question> shows the landing with that April 2026 question first; no medium step for a visitor", lp.text.slice(0, 200));
      // A ?q= link to any other April 2026 question is refused (QLINK.accept, PYQ.linkable): the reservation holds.
      const acc = await page.evaluate((show) => {
        const P = EXAM_PACKS.get("msse-4"), mk = (id) => ({ format: 1, kind: "question-link", id, packs: ["msse-4"], stem: "s", options: ["a", "b", "c", "d"], answer: 0, toughness: 3, pyq: { exam: "MSCE PSE Class 4", year: 2026 } });
        const sh = show.split(":")[1];
        return { show: !!QLINK.accept(P, mk(show), sh), other: !!QLINK.accept(P, mk("msse-math:zzzzzzzzzz"), "zzzzzzzzzz") };
      }, FX.SHOWCASE);
      check(acc.show && !acc.other, "?q= in the page: the landing's showcase question is accepted, another reserved April 2026 question is refused", acc);
      await overflow(page, "390 landing");
      await L.shot(page, "msse-landing-390", false);
      await browser.close();
    }

    // The landing fits one screen (owner 2026-12-02), in Marathi (the packs' default), for every one of
    // the five questions of each class, unanswered and answered, and the score card after them; the
    // answered card's score line uses the parents' wording and the score card names the stage in Marathi.
    for (const [w, h] of [[1366, 768], [390, 664]]) {
      const { browser } = await L.launch({ exam: null, autologin: false, viewport: { width: w, height: h } });
      try {
        for (const exam of ["msse-4", "msse-7"]) {
          const page = await browser.newPage();
          watch(page, "landing " + exam + " " + w);
          await page.goto(BASE + exam + "/", { waitUntil: "networkidle0" });
          await page.waitForFunction(() => window.LANDING && window.EXAM_PACKS && EXAM_PACKS.get(location.pathname.split("/")[1]), { timeout: 30000 });
          // The fixture gives msse-7 no landing questions (a pack without them shows none: LANDING.has).
          if (!(await page.evaluate((x) => LANDING.has(EXAM_PACKS.get(x)), exam))) { check(exam !== "msse-4", `landing ${exam}: has its five questions`); await page.close(); continue; }
          await page.waitForFunction(() => LANDING.state() && document.getElementById("lpCard"), { timeout: 30000 });
          const imgs = () => page.evaluate(() => Promise.all([...document.querySelectorAll("#lpStage img")].map(i => i.complete ? 0 : new Promise(r => { i.addEventListener("load", r, { once: true }); i.addEventListener("error", r, { once: true }); }))));
          const over = [], seen = [];
          let score = "";
          for (let k = 0; k < 5; k++) {
            await imgs(); await L.sleep(150);
            const a = await page.evaluate(() => { const s = LANDING.state(); return { id: s.ids[s.i], sh: document.scrollingElement.scrollHeight, ih: innerHeight, lang: document.documentElement.lang }; });
            seen.push(a.id);
            if (a.sh > a.ih) over.push(a.id + " " + a.sh + ">" + a.ih);
            await page.evaluate(() => LANDING.choose(0));
            await imgs(); await L.sleep(150);
            const b = await page.evaluate(() => ({ sh: document.scrollingElement.scrollHeight, ih: innerHeight, text: document.getElementById("lpStage").textContent }));
            if (b.sh > b.ih) over.push(a.id + " answered " + b.sh + ">" + b.ih);
            if (!score) score = (/[^.]*गुणदानानुसार गुण[^.]*/.exec(b.text) || [""])[0] || (/Score[^.]*/.exec(b.text) || [""])[0];
            await page.evaluate(() => LANDING.next());
          }
          await L.sleep(200);
          const sc = await page.evaluate(() => ({ sh: document.scrollingElement.scrollHeight, ih: innerHeight, more: (document.querySelector(".lp-score-more") || {}).textContent || "", lang: document.documentElement.lang }));
          if (sc.sh > sc.ih) over.push("score card " + sc.sh + ">" + sc.ih);
          check(new Set(seen).size === 5 && over.length === 0, `landing ${exam} ${w}×${h}: all five questions fit one screen, unanswered and answered, and the score card`, { seen, over });
          check(sc.lang === "mr" && /गुणदानानुसार गुण/.test(score) && !/MSCE score/.test(score) && /शिष्यवृत्ती परीक्षेची/.test(sc.more) && !/[A-Za-z]{3,}/.test(sc.more),
            `landing ${exam} ${w}×${h}: Marathi; the score reads with MSCE's marking (parents' wording); the score card names the scholarship exam in Marathi`, { score, more: sc.more });
          await page.close();
        }
      } finally { await browser.close(); }
    }
  } finally {
    await new Promise(r => server.close(r));
  }
  check(errors.length === 0, "no console errors or page errors", errors);
}

(async () => {
  nodeRepoChecks();
  const site = buildSite();
  nodeChecks(site);
  realChecks();
  if (!NODE_ONLY) await browserChecks(site);
  // Exit with the result (r28, backlog "Test hygiene"): the bare summary left the exit code 0 on a
  // failure, and under a runner that serves from this process (wrap.js --serve) its server kept
  // the suite alive after the summary.
  process.exit(L.summary() ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
