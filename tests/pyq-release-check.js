#!/usr/bin/env node
/*
 * Independent data checks of the shipped past papers (committed content-dist
 * and packs, no fixture): node tests/pyq-release-check.js [root]
 *  - per pack: papers, counts per exam/year/paper, total pyq items
 *  - MPSC items never in the UPSC pack
 *  - every pyq item: options distinct/non-empty, key in range, no
 *    undefined/NaN/[object Object], level never easy, figures exist
 *  - reserved / outdated / disputed never PYQ.inPractice; full papers include them
 *  - per-year marking from PYQ.planFor (UPSC +2/-0.6667, +2.5/-0.8333;
 *    MPSC 2017-2020 one third, 2021-2026 one quarter; decision-making no negative)
 *  - labels ("UPSC Prelims 2019, GS Paper I, Q34"), MPSC numeric option labels
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let pass = 0, fail = 0;
const check = (c, name, d) => { if (c) { pass++; console.log("  PASS " + name); } else { fail++; console.log("  FAIL " + name + (d !== undefined ? "  " + JSON.stringify(d).slice(0, 1500) : "")); } return c; };
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

global.self = globalThis;
global.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } };
global.addEventListener = () => {};
const mem = {};
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: (i) => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
global.localDateString = (d) => { d = d || new Date(); return d.toISOString().slice(0, 10); };
for (const f of ["core/storage-keys.js", "core/scoring.js"]) require(path.join(ROOT, f));
global.SPR = require(path.join(ROOT, "spr.js"));
for (const f of ["core/qtypes.js", "core/exam-packs.js", "core/loader.js"]) require(path.join(ROOT, f));
global.dashSeries = (p) => (p.json.dashboard.series || []).map(x => ({ key: x.key, label: x.key, inTotal: true, weight: 1 }));
for (const f of ["core/runner.js", "core/mock.js", "core/pyq.js"]) require(path.join(ROOT, f));
for (const id of ["upsc-pre", "mpsc-pre"]) require(path.join(ROOT, "packs", id, "pack.js"));
const EP = global.EXAM_PACKS, PY = global.PYQ;

function pool(id) {
  const st = global.LOADER.forPack(id);
  return [].concat(...st.manifest.chunks.map(c => st.expand(c.id, readJson(path.join(ROOT, "content-dist", c.file))).questions)).filter(q => q._levels && q._levels[id]);
}
const BAD = /\bundefined\b|\bNaN\b|\[object Object\]/;
const optText = (o) => (o && typeof o === "object") ? (o.text != null ? o.text : JSON.stringify(o)) : o;

const pools = {};
for (const id of ["upsc-pre", "mpsc-pre"]) {
  console.log("\n== " + id);
  const p = EP.get(id);
  const all = pool(id); pools[id] = all;
  const pyq = all.filter(q => q._pyq);
  const by = {};
  for (const q of pyq) { const k = q._pyq.exam.split(" ")[0] + " " + q._pyq.year + " " + q._pyq.paper; by[k] = (by[k] || 0) + 1; }
  console.log("  info pyq items " + pyq.length + " of " + all.length);
  console.log("  info " + Object.entries(by).sort().map(([k, v]) => k + ":" + v).join(", "));
  // Item sanity
  const probs = [];
  for (const q of pyq) {
    const where = q._id + " (" + q._pyq.year + " " + q._pyq.paper + " Q" + q._pyq.n + ")";
    const opts = q.options || q.choices;
    if (Array.isArray(opts)) {
      const t = opts.map(o => String(optText(o) == null ? "" : optText(o)).trim());
      if (t.length !== 4) probs.push(where + " options " + t.length);
      if (t.some(x => !x)) probs.push(where + " empty option");
      if (new Set(t).size !== t.length) probs.push(where + " duplicate options " + JSON.stringify(t));
      if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < t.length) && !Array.isArray(q.correct)) probs.push(where + " key " + q.correct);
    }
    const text = [q.question, q.stem, q.explanation, q.passage].concat(Array.isArray(opts) ? opts.map(optText) : []).filter(x => x != null).map(String).join(" | ");
    if (BAD.test(text)) probs.push(where + " bad text " + (text.match(BAD) || [])[0]);
    if (!String(q.explanation || "").trim()) probs.push(where + " no explanation");
    const lv = q._levels[id];
    if (lv === "easy" || q.level === "easy" || q.difficulty === "easy") probs.push(where + " level easy");
    if (q.fig && q.fig.kind === "img") {
      const src = q.fig.src;
      const f = [path.join(ROOT, "content-dist", q._bank || "", src), path.join(ROOT, src), path.join(ROOT, "content-dist", src)].find(x => fs.existsSync(x));
      if (!f) probs.push(where + " missing image " + src);
      if (!q.fig.alt) probs.push(where + " image without alt");
    }
  }
  check(probs.length === 0, id + ": every past-paper item has 4 distinct options, a valid key, an explanation, no bad text, no easy level, figures present", probs.slice(0, 30));
  const qtypes = {}; for (const q of pyq) qtypes[q.qtype || "mcq"] = (qtypes[q.qtype || "mcq"] || 0) + 1;
  console.log("  info qtypes " + JSON.stringify(qtypes));
  const levels = {}; for (const q of pyq) levels[q._levels[id]] = (levels[q._levels[id]] || 0) + 1;
  console.log("  info levels " + JSON.stringify(levels));
  if (id === "upsc-pre") check(pyq.every(q => q._pyq.exam === "UPSC CSE Prelims"), "upsc-pre: no MPSC item in the UPSC pack", pyq.filter(q => q._pyq.exam !== "UPSC CSE Prelims").map(q => q._id).slice(0, 5));
  if (id === "upsc-pre") check(all.every(q => !/mpsc/i.test(q._id + " " + (q._bank || ""))) && all.every(q => q._bank !== "mh-gs"), "upsc-pre: no mpsc ids / mh-gs bank items", all.filter(q => /mpsc/i.test(q._id)).slice(0, 3).map(q => q._id));
  // practice safety
  const unsafe = pyq.filter(q => PY.isReserved(p, q) || PY.isOutdated(q) || PY.isDisputed(q));
  check(unsafe.every(q => !PY.inPractice(p, q)) && pyq.filter(q => PY.inPractice(p, q)).every(q => !PY.isReserved(p, q)), id + ": reserved/outdated/disputed never inPractice (" + unsafe.length + " held back)");
  const res = pyq.filter(q => PY.isReserved(p, q));
  const resYears = [...new Set(res.map(q => q._pyq.exam.split(" ")[0] + q._pyq.year))].sort();
  console.log("  info reserved " + res.length + " " + resYears.join(","));
  console.log("  info outdated " + pyq.filter(q => PY.isOutdated(q)).length + ", disputed " + pyq.filter(q => PY.isDisputed(q)).length);
  // labels
  const ex = pyq.find(q => q._pyq.year === 2019 && q._pyq.paper === "gs1" && q._pyq.n === 34);
  if (ex) check(PY.labelFor(ex, p) === "UPSC Prelims 2019, GS Paper I, Q34", id + ": label " + PY.labelFor(ex, p));
  // papers
  const sits = PY.sittings(p);
  console.log("  info sittings " + sits.length + ": " + sits.map(s => s.year + "/" + s.paper + "/" + s.n).join(" "));
  const issues = [];
  for (const s of sits) {
    const pl = PY.planFor(p, s.key, pyq);
    if (!pl || pl.n !== s.n) { issues.push(s.key + " plan n " + (pl && pl.n) + " vs " + s.n); continue; }
    const ns = pl.questions.map(q => q._pyq.n);
    if (ns.some((n, i) => i && n <= ns[i - 1])) issues.push(s.key + " not printed order");
    if (new Set(ns).size !== ns.length) issues.push(s.key + " duplicate numbers");
    const m = p.json.marking[pl.paper.sections[0].marking];
    if (!m) { issues.push(s.key + " no marking " + pl.paper.sections[0].marking); continue; }
    let exp;
    if (s.exam.startsWith("UPSC")) exp = s.paper === "gs1" ? [2, -0.6667] : [2.5, -0.8333];
    else { const c = /GS/.test(s.paper) ? 2 : 2.5; exp = [c, s.year <= 2020 ? -c / 3 : -c / 4]; }
    if (m.correct !== exp[0] || Math.abs(m.wrong - exp[1]) > 0.001) issues.push(s.key + " marking " + m.correct + "/" + m.wrong + " expected " + exp.map(x => x.toFixed(4)));
    if (pl.minutes !== 120) issues.push(s.key + " minutes " + pl.minutes);
    if (pl.n + pl.dropped !== s.count) issues.push(s.key + " n+dropped " + (pl.n + pl.dropped) + " != " + s.count);
    // decision-making: no negative
    for (const q of pl.questions) {
      const sc = PY.schemeFor(q, m);
      if (/decision-making/.test(q._section + " " + (q._topic || "")) && s.exam.startsWith("MPSC") && sc.wrong !== 0) issues.push(q._id + " decision-making has negative " + sc.wrong);
      if (q._pyq.optionMarks && q._pyq.optionMarks.some(x => x < 0) && s.exam.startsWith("MPSC")) issues.push(q._id + " MPSC optionMarks negative");
    }
  }
  check(issues.length === 0, id + ": every listed paper plans in printed order, 120 min, n+dropped=count, marking as the year's rule", issues.slice(0, 20));
  if (id === "mpsc-pre") {
    check(sits.every(s => s.exam.startsWith("MPSC")), "mpsc-pre: lists MPSC papers only (UPSC labelled, not listed)");
    const mq = pyq.find(q => q._pyq.exam.startsWith("MPSC"));
    global.RUNNER.pack = () => p;
    check(PY.optionStyle(mq) === "numeric", "mpsc-pre: MPSC options numbered (optionStyle numeric)", PY.optionStyle(mq));
    console.log("  info label MPSC " + PY.labelFor(mq, p));
    const dm = pyq.filter(q => q._pyq.exam.startsWith("MPSC") && /decision/.test(q._section + (q._topic || "")));
    console.log("  info MPSC decision-making items " + dm.length + ", noNegative " + dm.filter(q => q._pyq.noNegative || q._pyq.optionMarks).length);
  }
  if (id === "upsc-pre") {
    const q39 = pyq.find(q => q._pyq.year === 2021 && q._pyq.paper === "csat" && q._pyq.n === 39);
    const s39 = PY.schemeFor(q39, p.json.marking["upsc-csat"]);
    const m39 = [0, 1, 2, 3].map(i => global.SCORING.marks({ chosen: i, correct: i === q39.correct }, s39).marks);
    check(m39[2] === 2.5 && m39[3] === 2.5 && m39[0] < 0 && m39[1] < 0, "2021 CSAT Q39 C and D +2.5, A/B negative", m39);
  }
}
// MPSC pack contains UPSC questions labelled UPSC
const mp = pools["mpsc-pre"].filter(q => q._pyq && q._pyq.exam.startsWith("UPSC"));
console.log("\n  info UPSC items in MPSC pack: " + mp.length + "; example label " + (mp[0] ? PY.labelFor(mp[0], EP.get("mpsc-pre")) : "-"));
const total = new Set([].concat(...Object.values(pools)).filter(q => q._pyq).map(q => q._id)).size;
console.log("  info distinct pyq items across both packs: " + total);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
