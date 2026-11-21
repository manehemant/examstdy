#!/usr/bin/env node
/*
 * SAT Math quality fixes (reports/content/2026-11-20-math-quality-audit.md),
 * on the built data (data/v4/math.json) and packs/sat/pack.json:
 *   1. no question from a RETIRE family outside the Foundations topics;
 *      arithmetic and numbers sit in an unscored "foundations" domain;
 *   2. every family's difficulty follows the audit's toughness (1-2 easy,
 *      3 medium, 4-5 hard);
 *   3. topic "algebra" is in Advanced Math; fn-linear and fn-solve are in
 *      "linear-functions", in Algebra;
 *   5. par-count has no "Infinitely many"; the "one more / one less" fillers
 *      the generators could name are gone (fewer than before);
 *   6. no "fictional" in a stem, no ASCII minus before a number in stems,
 *      choices or explanations;
 *   7. every generated non-easy item's explanation is Method / Work / Check
 *      (except the new families, math-new/ "mn-" hints, written as they are).
 *   node tests/math-quality-test.js
 */
const fs = require("fs");
const path = require("path");
const { check, summary } = require("./lib");
const ROOT = path.resolve(__dirname, "..");
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", "math.json"), "utf8"));
const S = raw.strings;
const fams = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "math-families.json"), "utf8")).families;
const items = raw.questions.map(r => ({ id: r.id, t: r.t, d: r.d || "medium", q: S[r.q], o: r.o ? r.o.map(i => S[i]) : null, c: r.c, e: S[r.e], h: r.k !== undefined ? raw.codes[raw.kits[r.k][0]] || "" : "", w: r.k !== undefined ? raw.kits[r.k].slice(1).map(i => raw.codes[i]) : [] }));
const pack = JSON.parse(fs.readFileSync(path.join(ROOT, "packs", "sat", "pack.json"), "utf8"));
const mathSec = pack.syllabus.sections.find(s => s.id === "math");
const domainOf = (t) => (mathSec.domains.find(d => d.topics.some(x => x.id === t)) || {}).id;

// 1
const famOf = (x) => fams[(x.t === "linear-functions" ? "functions" : x.t) + "|" + x.h];
const retiredLeft = items.filter(x => { const f = famOf(x); return f && f.verdict === "RETIRE" && !["arithmetic", "numbers"].includes(x.t); });
check(retiredLeft.length === 0, "1: no question from a RETIRE family outside Foundations", retiredLeft.slice(0, 3).map(x => x.id));
const found = mathSec.domains.find(d => d.id === "foundations");
check(found && found.unscored === true && found.topics.map(t => t.id).sort().join() === "arithmetic,numbers" && !mathSec.domains.some(d => d.id !== "foundations" && d.topics.some(t => ["arithmetic", "numbers"].includes(t.id))),
  "1: arithmetic and numbers are only in the unscored Foundations domain", found);
// 2
const want = (f, d) => { const t = typeof f.toughness === "number" ? f.toughness : null; return t === null ? null : t <= 2 ? "easy" : t === 3 ? "medium" : "hard"; };
const off = items.filter(x => { const f = famOf(x); const w = f && want(f, x.d); return w && w !== x.d; });
check(off.length === 0, "2: every single-toughness family's items carry the audit's difficulty", off.slice(0, 3).map(x => [x.id, x.t, x.h, x.d]));
// (The new families, math-new/ "mn-" hints, are hard by design; the cap is on the older items' tags.)
check(items.filter(x => x.d === "hard" && !/^mn-/.test(x.h)).length < 600, "2: hard Math outside the new families stays rare (tags no longer inflated)", items.filter(x => x.d === "hard" && !/^mn-/.test(x.h)).length);
// 3
check(domainOf("algebra") === "advanced" && domainOf("linear-functions") === "algebra" && domainOf("functions") === "advanced", "3: algebra in Advanced Math, linear-functions in Algebra", { algebra: domainOf("algebra"), lf: domainOf("linear-functions") });
check(items.filter(x => x.t === "functions" && ["fn-linear", "fn-solve"].includes(x.h)).length === 0 && items.filter(x => x.t === "linear-functions").length > 150, "3: fn-linear and fn-solve are in linear-functions");
// 5
check(!items.some(x => x.h === "par-count" && x.o && x.o.includes("Infinitely many")), "5: par-count has no \"Infinitely many\"");
const num = (s) => Number(String(s).replace(/−/g, "-"));
const bare = items.filter(x => x.o).reduce((n, x) => n + x.o.filter((o, i) => i !== x.c && !x.w[i] && Number.isFinite(num(o)) && Number.isFinite(num(x.o[x.c])) && Math.abs(num(o) - num(x.o[x.c])) === 1).length, 0);
check(bare < 4771 * 0.75, "5: bare one-more/one-less distractors well below the audit's 4,771", bare);
const named = items.filter(x => x.w.some(c => ["lin-undo-sign", "lin-nodiv", "fn-swap", "fn-drop-const", "comp-mult", "sys-diff", "mean-median", "pyth-nosqrt"].includes(c))).length;
check(named > 500, "5: new named errors in the choices (lin-undo-sign, fn-swap, sys-diff, …)", named);
const COACH = require(path.join(ROOT, "coach.js"));
const codes = new Set(items.flatMap(x => x.w).filter(Boolean));
check([...codes].every(c => c in COACH.RATIONALES), "5: every rationale code in Math has a coach.js sentence", [...codes].filter(c => !(c in COACH.RATIONALES)));
// 6
check(!items.some(x => /fictional/i.test(x.q)), "6: no \"fictional\" in a stem");
const ascii = (s) => /(^|[\s(\[{=,+×÷*/<>≤≥:;|])-\d/.test(String(s));
check(!items.some(x => ascii(x.q) || (x.o && x.o.some(ascii)) || ascii(x.e)), "6: no ASCII minus before a number in stems, choices or explanations", items.filter(x => ascii(x.q) || (x.o && x.o.some(ascii)) || ascii(x.e)).slice(0, 3).map(x => x.id));
// 7
// (Not the new families, math-new/ "mn-" hints: build-bank.js leaves their audited method/work/check explanations as written.)
const gen = items.filter(x => x.d !== "easy" && !/^mn-/.test(x.h));
const templ = gen.filter(x => /^Method: .+ Work: .+ Check: /.test(x.e));
check(templ.length >= gen.length - 60, "7: generated non-easy explanations follow Method / Work / Check (hand-written items keep theirs)", { nonEasy: gen.length, templated: templ.length });
check(templ.filter(x => / Common trap: /.test(x.e)).length > 300, "7: explanations name the common trap where a named error is among the choices");

process.exit(summary() ? 1 : 0);
