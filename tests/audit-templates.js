#!/usr/bin/env node
/*
 * Content audit: counts of template faults found in the 2026-10 human-style
 * review, measured over the whole bank. Each counter is a regular expression
 * or lookup over the decoded item text (no generator code is run).
 *
 *   node tests/audit-templates.js [--json FILE]
 */
const fs = require("fs");
const { loadAll } = require("./audit-lib");
const d = loadAll();
const out = {}, ids = {};
function hit(k, q) { out[k] = (out[k] || 0) + 1; (ids[k] = ids[k] || []).push(q.id); }
const P = (q) => q.passage || "";

// Writing
const NON_WRITABLE = ["diagram", "blueprint", "sketch", "portfolio", "painting", "photograph", "map", "sculpture", "costume", "design", "invention", "prototype", "experiment"];
const DROWSY_OK = { "drowsy-lecture": ["monotonous", "tedious"], "critics": ["monotonous", "tedious", "trivial", "frivolous", "pretentious"], "manner": ["belligerent", "abrasive", "callous", "obstinate", "pretentious", "erratic", "impulsive", "duplicitous"], "disappointingly": ["monotonous", "tedious", "trivial", "superfluous", "pretentious", "frivolous"] };
for (const q of d.writing) {
  const key = q.options ? q.options[q.correct] : "";
  if (/signals a negative judgment/.test(q.explanation)) {
    const f = /grew drowsy/.test(P(q)) ? "drowsy-lecture" : /quickly lost interest/.test(P(q)) ? "critics" : /made the meeting uncomfortable/.test(P(q)) ? "manner" : /disappointingly/.test(P(q)) ? "disappointingly" : null;
    if (f && !DROWSY_OK[f].includes(key)) hit("W-wordchoice-negative-key-does-not-fit-frame", q);
  }
  if (/along with the \w+, ______ on the shelf/.test(P(q))) hit("W-sv-people-on-the-shelf-nonsense", q);
  const m = /^(\w+) wrote the (\w+)\.$/.exec(key);
  if (m && /most concise/.test(q.question) && NON_WRITABLE.includes(m[2])) hit("W-concise-wrote-a-non-written-thing", q);
  if (/^\w+ (analyzed|recommended) the \w+ needed revisions\.$/.test(key)) hit("W-concise-key-ungrammatical-(analyzed|recommended)", q);
  if (/^\w+ (made a discovery about|conducted an analysis of) that/.test((q.options || []).join("\n").split("\n").find(o => /that the/.test(o)) || "")) hit("W-concise-distractors-ungrammatical", q);
  if (key === "unanimous" && /criteria/.test(P(q))) hit("W-unanimous-criteria-semantically-wrong", q);
  if (/^(In contrast|On the other hand)$/.test(key) && /still/.test(P(q))) hit("W-transition-contrast-key-for-concession", q);
  if (q.difficulty === "(none)") hit("W-no-difficulty-tag", q);
}

// Reading
const PLURAL_NP = ["new wells drilled by nearby farms", "trees planted on the slopes above the spring", "milder winters that let more caterpillars survive", "rising rents in the town center", "drier summers", "hotter summers", "large dark spots on the star's surface", "radio and television programs in the national language", "hotter summers that increase air conditioning use", "warmer summer water temperatures", "fewer bumblebees visiting the flowers"];
const TIME_CONDS = ["during the hottest weeks of summer", "when the star is viewed in red light", "during the first half of each year", "when the dimming is strongest", "in years with little rain", "in the wettest years", "on weekdays", "during the summer months", "on weekday evenings", "during the evening rush hour", "on weekends"];
const SYN = [["diffusion pattern", "adoption curve"], ["slow burn", "quiet revolution"], ["compounding effect", "momentum effect"], ["virtuous cycle", "feedback loop"], ["ripple effect", "spillover effect"], ["cultural shift", "generational shift"]];
const TERMS = { "the way a practice or idea gradually spreads outward from its origin": "diffusion pattern", "the pattern by which a new practice spreads through a population over time": "adoption curve", "a process that builds gradually rather than happening all at once": "slow burn", "a major change that happens gradually and without dramatic announcement": "quiet revolution", "a change whose impact grows larger over time as it builds on itself": "compounding effect", "a tendency for a trend already underway to keep accelerating": "momentum effect", "a self-reinforcing loop in which one improvement causes another": "virtuous cycle", "a cycle in which the results of a process influence the process itself": "feedback loop", "a chain of indirect consequences spreading outward from an initial change": "ripple effect", "an impact that spreads into an area beyond where a change originally occurred": "spillover effect", "a broad change in shared attitudes or habits across a community": "cultural shift", "a change in habits or attitudes driven by a younger group replacing an older one": "generational shift" };
for (const q of d.reading) {
  const key = q.options ? q.options[q.correct] : "";
  if (q.topic === "cross-text") {
    if (PLURAL_NP.some(n => P(q).includes(n + " explains") || P(q).includes("that " + n + " is the real cause"))) hit("R-xt-subject-verb-agreement-in-passage", q);
    if (TIME_CONDS.some(c => P(q).includes(c + ", but elsewhere") || P(q).includes("mattered " + c + ". Everywhere else"))) hit("R-xt-time-scope-with-'elsewhere'", q);
    if (TIME_CONDS.some(c => (q.options || []).some(o => o.includes("holds " + c + " but doubting that it holds anywhere else")))) hit("R-xt-distractor-time-scope-'anywhere else'", q);
    if (/agree that$/.test(q.question) && /^[a-z]/.test(key) && q.options.filter((o, i) => i !== q.correct && /^[A-Z]/.test(o)).length >= 2) hit("R-xt-agree-key-only-lowercase-choice", q);
  }
  if (q.topic === "evidence-text" && (q.options || []).some(o => / than /.test(o) && !/\b(more|less|fewer|faster|slower|higher|lower|larger|smaller|longer|shorter|stronger|weaker|better|worse|greater|earlier|later|older|younger|taller|heavier|lighter|warmer|cooler|bigger|sooner)\b[^.]* than /.test(o) && !/\w+er than /.test(o))) hit("R-evidence-text-distractor-missing-comparative", q);
  if (q.topic === "evidence-text" && /hypothes/.test(q.question)) hit("R-evidence-text-hypothesis-key-restates-hypothesis", q);
  if (/a "adoption curve"/.test(P(q))) hit("R-shapeA-article-'a adoption curve'", q);
  if (/has undergone a notable change/.test(P(q)) && q.topic === "vocabulary") {
    const kt = TERMS[key];
    const grp = SYN.find(g => g.includes(kt));
    if (grp && q.options.some((o, i) => i !== q.correct && grp.includes(TERMS[o]))) hit("R-shapeA-vocab-near-synonym-distractor", q);
  }
  if (/has undergone a notable change/.test(P(q)) && /"(market correction|long tail)"/.test(P(q))) hit("R-shapeA-term-contradicts-described-change-(market correction|long tail)", q);
  if (/^Sign language, once/.test(P(q))) hit("R-shapeA-sign-language-called-a-hobby", q);
}

// Math
for (const q of d.math) {
  const opts = q.options || [];
  if (/^For each additional .+ by 1 [a-z]+s\.$/.test(opts.join("\n").split("\n").find(o => / by 1 [a-z]+s\.$/.test(o)) || "") ) hit("M-scatter-'1 centimeters'-unit-plural", q);
  if (q.difficulty === "(none)") hit("M-no-difficulty-tag", q);
  if (/\bratio (\d+) : \1\b/.test(q.question)) hit("M-ratio-equal-parts", q);
}

console.log(JSON.stringify(out, null, 1));
if (process.argv[2] === "--json") fs.writeFileSync(process.argv[3], JSON.stringify({ counts: out, ids }, null, 1));
