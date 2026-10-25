#!/usr/bin/env node
/*
 * Content audit, layer 2 output: turns the reviewer's findings for the
 * stratified sample into one scorecard line per item, the human review queue
 * and the 2% spot-check list.
 *
 * Inputs: the sample file (tests/audit-sample.js draw), the two blind-solve
 * gradings (tests/audit-sample.js grade --json), the whole-bank counters
 * (tests/audit-bank.js, tests/audit-templates.js, tests/audit-math-recompute.js).
 * The judgments live in FAULTS (template-level, matched by rule) and ITEM
 * (single-item findings), both written by the reviewer from the item-by-item
 * review; toughness comes from TOUGH (per template family, reviewer's rank).
 *
 *   node tests/audit-scorecards.js --sample S --g1 G1 --g2 G2 --bank B --tpl T --out PREFIX --seed N
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const { recompute } = require("./audit-math-recompute");
const COACH = require("../coach.js");
const a = process.argv.slice(2), opt = (k) => a[a.indexOf("--" + k) + 1];
const sample = JSON.parse(fs.readFileSync(opt("sample"), "utf8"));
const g1 = JSON.parse(fs.readFileSync(opt("g1"), "utf8")), g2 = JSON.parse(fs.readFileSync(opt("g2"), "utf8"));
const bank = JSON.parse(fs.readFileSync(opt("bank"), "utf8")), tpl = JSON.parse(fs.readFileSync(opt("tpl"), "utf8"));
const d = loadAll();
const byId = new Map([...d.reading, ...d.writing, ...d.math].map(q => [q.id, q]));
const inSet = (name, src) => new Set((src.ids[name] || []));
const S = {}; // id sets from the whole-bank scripts
for (const [k] of Object.entries(bank.ids)) S[k] = inSet(k, bank);
for (const [k] of Object.entries(tpl.ids)) S[k] = inSet(k, tpl);
const has = (k, q) => S[k] && S[k].has(q.id);
const P = (q) => q.passage || "";
const KEY = (q) => q.spr ? q.answers.join(" | ") : q.options[q.correct];
const shapeA = (q) => /has undergone a notable change over the past/.test(P(q));
const shapeC = (q) => /began, most historians agree, in /.test(P(q));
const shapeB = (q) => q.section === "reading" && !shapeA(q) && !shapeC(q) && ["tone", "inference", "detail"].includes(q.topic) && (P(q).split(/(?<=[.!?])\s/).length <= 3) && !/[0-9]/.test(P(q));

// ── Fault rules: [id, category, severity, test(q), what, fix] ──
const NEAR_SYN_CRIT = ["diffusion pattern", "adoption curve", "ripple effect", "spillover effect", "slow burn", "quiet revolution"];
const FAULTS = [
  ["WC-NEG-FRAME", "key", "critical", q => has("W-wordchoice-negative-key-does-not-fit-frame", q), "Negative word-choice template pairs a frame with an unrelated word set; the keyed word does not fit the sentence (e.g. a lecture so 'belligerent' that students grew drowsy) and sometimes a distractor fits better.", "Bind each negative word list to the frames it fits; regenerate."],
  ["QUAD-DIFF-SQUARES", "key", "critical", q => has("CRITICAL-key-root-set-equals-another-choice", q), "x² − k = 0: the 'opposite roots' distractor is the same solution set as the key, so two choices are correct; another choice repeats one root.", "Reject p = −q (and p + q = −1) in the factoring generator, or dedupe choices by solution set."],
  ["CONCISE-KEY-UNGRAMMATICAL", "key", "critical", q => has("W-concise-key-ungrammatical-(analyzed|recommended)", q), "Nominalization template keys an ungrammatical sentence ('Carla analyzed the map needed revisions'), so no choice is correct.", "Drop 'analyzed' and 'recommended' or give them a grammatical frame ('recommended revising the map')."],
  ["SHAPE-C-MODERN-DISTRACTOR", "key", "critical", q => has("rdC-modern-invention-distractor-arguably-true", q), "Distractor 'X is a completely modern invention' is arguably true when the passage dates X to the 19th or early 20th century, and the keyed main idea generalizes from one custom to 'many long-running customs'.", "Retire or rewrite Shape C; at least restrict eras to pre-modern and key a claim about the custom itself."],
  ["SHAPE-A-NEAR-SYN", "key", "critical", q => q.topic === "vocabulary" && has("R-shapeA-vocab-near-synonym-distractor", q) && NEAR_SYN_CRIT.includes((/call this a "([^"]+)"/.exec(P(q)) || [])[1]), "A distractor definition is a near-paraphrase of the keyed definition (diffusion pattern / adoption curve, ripple / spillover, slow burn / quiet revolution).", "Never draw these pairs together as key and distractor."],
  ["SHAPE-A-NEAR-SYN-MAJOR", "choices", "major", q => q.topic === "vocabulary" && has("R-shapeA-vocab-near-synonym-distractor", q) && !NEAR_SYN_CRIT.includes((/call this a "([^"]+)"/.exec(P(q)) || [])[1]), "A distractor definition overlaps the keyed one (compounding/momentum, virtuous cycle/feedback loop, cultural/generational shift).", "Exclude overlapping terms from the distractor pool."],
  ["SHAPE-A-MAIN-IDEA", "wording", "major", q => has("rdA-main-idea-key-ungrammatical-splice", q), "Shape A main-idea key is ungrammatical ('producing effects such as <clause> and <clause>'), is always much longer than the other choices, and the distractors are absurd extremes; toughness 1.", "Rewrite the key as a noun phrase summary; use plausible too-narrow / too-broad distractors."],
  ["SHAPE-A-VOCAB-VERBATIM", "level", "major", q => has("rdA-vocab-term-defined-verbatim-in-passage", q), "The passage defines the term in its last clause and the key copies that definition word for word: a matching task, not words in context; toughness 1 whatever the tag.", "Do not define the term in the passage, or ask about a word whose meaning must be inferred."],
  ["SHAPE-A-PURPOSE", "level", "major", q => has("rdA-purpose-same-key-every-item", q), "Every Shape A purpose item has the same key ('name and define the pattern the passage has just described') and the same three distractors; once seen, it is answered by recognition.", "Vary the targeted sentence and the function choices, or retire the item type."],
  ["SHAPE-A-INFERENCE", "level", "major", q => has("rdA-inference-same-key-every-item", q), "Every Shape A inference item has the same key ('is now viewed very differently than it once was') and the same absurd distractors; toughness 1.", "Write inferences tied to the specific details of each passage."],
  ["SHAPE-A-TERM-CONTRADICTS", "wording", "major", q => has("R-shapeA-term-contradicts-described-change-(market correction|long tail)", q), "The term the passage names ('market correction', 'long tail') does not describe the growth story it tells, so the passage is incoherent.", "Choose the term from the events, not at random."],
  ["SHAPE-A-SUBJECT", "wording", "major", q => shapeA(q) && /^(The refrigerator|The smartphone|The printing press|The gray wolf|The telephone|The telescope|The sundial|The magnetic compass|The escalator|Vaccination|The bicycle|The violin|The modern calendar|The handwritten letter|Sign language)/.test(P(q)), "Shape A slots real things into a generic 'once ignored, now booming' story, producing false or nonsensical claims (the printing press 'dismissed by most experts' fifty years ago, the smartphone 'restricted mostly to rural areas', the gray wolf 'ignored by policymakers' with 'schools offering formal instruction in it').", "Use fictional subjects, or restrict each subject to states and events that are true of it."],
  ["SHAPE-A-SIGN-LANGUAGE", "wording", "major", q => has("R-shapeA-sign-language-called-a-hobby", q), "Calls sign language 'a minor hobby' whose 'costs fell as scale increased': inappropriate for Deaf and hard-of-hearing students.", "Remove sign language from the Shape A subject list."],
  ["SHAPE-C-FALSE-HISTORY", "wording", "major", q => has("rdC-invented-history-about-real-custom", q), "Shape C presents invented origins of real words and customs as what 'most historians agree' (the doorbell began as a superstition in 17th-century England; New Year's resolutions began because sailors needed to signal across distance); students learn false facts.", "Use fictional customs and words, or retire Shape C."],
  ["SHAPE-C-SELF-CONTRADICT", "wording", "major", q => has("rdC-passage-self-contradicts-(apparent|enduring)", q), "The vocabulary slot makes the passage contradict itself ('the reasoning behind it slowly became apparent', 'the original purpose had turned enduring', then 'few could explain why').", "Only slot words meaning faded or unclear (obscure, elusive, nebulous, tenuous)."],
  ["SHAPE-C-MAIN-IDEA", "key", "major", q => has("rdC-main-idea-key-overgeneralizes-one-custom", q) && !has("rdC-modern-invention-distractor-arguably-true", q), "Keyed main idea generalizes from one custom to 'many long-running customs'; the passage only discusses one.", "Key a statement about the custom in the passage."],
  ["SHAPE-B-LAUGH", "key", "major", q => has("rdB-embarrassed-inference-unsupported-no-laugh", q), "Key says the character 'is able to laugh at the situation' but the passage has no laughing or joking.", "Pick the inference from the sentences actually drawn, or only use closings that support it."],
  ["W-SHELF", "wording", "major", q => has("W-sv-people-on-the-shelf-nonsense", q), "Subject-verb template puts people on a shelf ('The memo, along with the coaches, is on the shelf').", "Use a predicate that fits both nouns, or inanimate 'other' nouns."],
  ["W-WROTE", "wording", "major", q => has("W-concise-wrote-a-non-written-thing", q), "Passive-to-active template has people 'write' a costume, sketch, prototype or photograph.", "Pair each noun with its own verb (designed, drew, built, took)."],
  ["W-CONTRAST-CONCESSION", "key", "major", q => has("W-transition-contrast-key-for-concession", q), "Keys 'In contrast' / 'On the other hand' for a concession ('studied for hours. ___, she still felt unprepared'); the logical word ('Nevertheless') is not offered.", "Use concession words for concession frames; reserve 'In contrast' for two-subject comparisons."],
  ["W-PARALLEL-HINT", "explanation", "major", q => q.section === "writing" && q.hint === "parallel", "The hint for parallel-structure items is the geometry hint about a line crossing parallel lines (hint-code collision 'parallel').", "Give writing parallelism its own hint code."],
  ["W-UNANIMOUS", "wording", "major", q => has("W-unanimous-criteria-semantically-wrong", q), "'based on unanimous criteria' is not meaningful (criteria cannot be unanimous).", "Pair 'unanimous' with 'decision' or 'vote'."],
  ["XT-ELSEWHERE", "wording", "major", q => has("R-xt-time-scope-with-'elsewhere'", q) || has("R-xt-distractor-time-scope-'anywhere else'", q), "Cross-text 'qualify' passage limits a cause to a time ('during the first half of each year', 'on weekdays') and then says 'elsewhere' / 'anywhere else'.", "Use 'at other times' for time scopes."],
  ["XT-AGREE-CASE", "choices", "major", q => has("R-xt-agree-key-only-lowercase-choice", q), "In 'would most likely agree that' items the key is the only choice that starts in lowercase (it continues the stem); the distractors are capitalized full sentences: a giveaway.", "Format all four choices the same way."],
  ["XT-AGREEMENT", "wording", "minor", q => has("R-xt-subject-verb-agreement-in-passage", q), "Passage or choice has a plural cause with a singular verb ('large dark spots ... explains', 'drier summers is the real cause').", "Inflect the verb from the cause's number."],
  ["ET-RESTATE", "level", "major", q => has("R-evidence-text-hypothesis-key-restates-hypothesis", q), "Support/weaken key restates the hypothesis word for word (or its exact reverse); toughness 1 at any tag.", "Make findings test the hypothesis indirectly, with distractors that share one variable."],
  ["ET-NO-COMPARATIVE", "choices", "minor", q => has("R-evidence-text-distractor-missing-comparative", q), "A distractor is ungrammatical ('practiced in several short sessions than ...'), so it is eliminated on grammar alone.", "Insert the comparative in the third-variable distractor template."],
  ["QE-CATCHING-UP", "key", "major", q => /was catching up to/.test(P(q)) && (() => { const t = q.fig && q.fig.rows; if (!t) return false; const m = /that (.+?) was catching up to (.+?), which had the (higher|lower)/.exec(P(q)); if (!m) return false; const A = t.find(r => r[0] === m[1]); if (!A) return false; const lower = m[3] === "lower"; const a0 = +A[1], a1 = +A[A.length - 1]; return lower ? a1 >= a0 : a1 <= a0; })(), "'Catching up' claim where the catching-up side got worse; the gap closed only because the leader declined.", "Generate catching-up data where the trailing entity improves."],
  ["EXP-EQUAL-CHOICES", "choices", "major", q => ["md687e0eae3", "m31919007d4", "m6cdb468e50"].includes(q.id) || has("root-set-distractors-equal", q), "Two wrong choices are equal in value (4^8 = 2^16; two root sets are the same).", "Dedupe choices by value."],
  ["FRAC-DIV-TEXT", "wording", "major", q => has("math-plain-text-fraction-division", q), "'2/9 ÷ 2/3' is shown as plain text; read left to right it is ((2/9)/2)/3 = 1/27, not the keyed 1/3.", "Render stacked fractions or add parentheses: (2/9) ÷ (2/3)."],
  ["NO-DIFFICULTY", "level", "major", q => q.difficulty === "(none)", "No difficulty tag, so the adaptive level logic cannot place the item.", "Tag it."],
  ["CARET", "wording", "minor", q => q.section === "math" && /\^/.test(q.question + (q.options || []).join(" ")), "Exponents shown as a raw caret ('7^10', '2^-3'), unlike SAT typesetting; other items use superscripts.", "Render ^n as superscript."],
  ["RATIO-NOT-REDUCED", "wording", "minor", q => has("ratio-not-in-lowest-terms", q), "Ratio not in lowest terms ('4 : 2').", "Reduce the ratio or draw coprime parts."],
  ["PLUS-ZERO", "wording", "minor", q => has("lint-plus-zero", q), "'x/7 + 0 = 4'.", "Reject b = 0."],
  ["UNIT-PLURAL", "wording", "minor", q => /by 1 [a-z]+s\.$/.test((q.options || []).join("\n").split("\n").find(o => / by 1 [a-z]+s\.$/.test(o)) || ""), "'increases by 1 centimeters'.", "Singularize units for 1."],
  ["A-AN-YEAR", "wording", "minor", q => /\ba (8\d|18\d\d|11|8)\b/.test(P(q) + " " + q.question), "'a 1888 novel' (should be 'an 1888').", "Choose a/an from the spoken number."],
  ["A-ADOPTION", "wording", "minor", q => has("R-shapeA-article-'a adoption curve'", q), "'a \"adoption curve\"'.", "Choose a/an from the term."],
  ["W-DUPLICATE", "originality", "minor", q => has("dup-exact-writing", q) || has("dup-exact-math", q), "Exact duplicate of another item (same text and choices, only shuffled).", "Deduplicate (see bank-level fault)."],
];
// Single-item findings from the review
const ITEM = {
  m7aaa16cd1c: [["key", "critical", "Both (0, −1) and (1, 2) lie on y = 3x − 1: two correct answers.", "Replace (1, 2) with a point off the line, e.g. (1, 3)."], ["explanation", "minor", "Hint is the generic 'Isolate x' (topic hint).", "Give it a point-on-line hint."]],
  wabdd22777c: [["key", "critical", "Keyed 'are' is wrong; the explanation itself says 'Are' is the incorrect fit. 'is', 'has' and 'was' are all grammatical, so three choices are correct.", "Key a single correct form and make the others plural/ungrammatical (e.g. 'has' vs 'have', 'are', 'were')."]],
  w5bb3a34ae7: [["key", "critical", "'Everyone should bring ___ own lunch': 'his or her' (key) and 'their' are both accepted Standard English today; the explanation admits it. Hint is a subject-verb hint.", "Rewrite with a clearly singular antecedent (e.g. 'Each boy ... his') or drop the item."]],
  w37ebbbe0d8: [["key", "critical", "Key 'methodologically fragile' makes the sentence redundant ('The study's methodology was methodologically fragile'); 'somewhat flimsy' is a defensible formal choice.", "Key a word without the root repetition, e.g. 'unsound'."]],
  w6b63b6d8f6: [["key", "major", "'In contrast' keyed for a concession; no 'Nevertheless'.", "See W-CONTRAST-CONCESSION."]],
  w469b1930d2: [["wording", "major", "Choices are sentence fragments that drop 'the outdoor event until next weekend', and the key changes 'unfavorable' to 'bad', so it does change the meaning the stem says to keep.", "Give complete-sentence choices that keep all content."]],
  w3868a08b6d: [["wording", "major", "Stem says 'conforms to the conventions of Standard English' but the item tests choosing a topic sentence.", "Use the 'most logically completes the text' stem."]],
  r6d896bd67c: [["wording", "major", "'large dark spots ... explains the dimming during the first half of each year, but elsewhere ...': agreement error and a time scope with 'elsewhere'.", "See XT-ELSEWHERE / XT-AGREEMENT."]],
  r0d7c7e8c79: [["wording", "minor", "'drier summers is the real cause' agreement.", "See XT-AGREEMENT."]],
  rcbb09f1ad9: [["choices", "major", "Key is the only lowercase choice.", "See XT-AGREE-CASE."]],
  r369dd556ad: [["choices", "minor", "Distractor 'owned their own pianos practiced in several short sessions than ...' is ungrammatical.", "See ET-NO-COMPARATIVE."]],
  wad65d6ccec: [["wording", "major", "'Kai wrote the costume'.", "See W-WROTE."]],
  w9cf47284a3: [],
};
// Toughness 1-5 by template family (reviewer's rank)
function tough(q) {
  const t = q.topic, Q = q.question;
  if (q.section === "reading") {
    if (shapeA(q)) return 1;
    if (shapeC(q)) return q.topic === "detail" ? 1 : 2;
    if (shapeB(q)) return q.topic === "detail" ? 1 : 2;
    if (t === "cross-text") return /most likely respond|most likely agree/.test(Q) ? 3 : 2;
    if (t === "evidence-data") return /catching up|consistently outperformed/.test(P(q)) ? 3 : 2;
    if (t === "evidence-text") return /hypothes/.test(Q) ? 1 : 2;
    return 3;
  }
  if (q.section === "writing") {
    if (t === "synthesis") return q.difficulty === "hard" ? 2 : 1;
    if (t === "style") return /redundan|most concise|without repeating/.test(Q) && !/Due to the fact that the weather/.test(P(q)) ? 1 : 2;
    if (t === "word-choice") return /conventions/.test(Q) ? 1 : (/register|methodology/.test(P(q) + Q) ? 2 : 1);
    if (t === "transitions") return /, ______ |______ \w/.test(P(q)) && /however|nevertheless/i.test(KEY(q)) && q.difficulty === "hard" ? 2 : 1;
    if (t === "grammar") return /whom|Neither|Each of|Every one|along with|One of/.test(P(q)) ? 2 : 1;
    if (t === "punctuation") return /; .*; and|suggests|curator|carpenter|athletes'/.test(P(q) + KEY(q)) || /quotation/.test(Q) ? 2 : 1;
    if (t === "structure") return /combine|modifier|placed?|Rushing/.test(Q + P(q)) ? 2 : (/transition/.test(Q) ? 1 : 2);
    return 2;
  }
  // math
  const id = q.id;
  if (["m3b4bff0794", "m4e18eca8d5", "m7a7dfe631c", "m0a0b5ef468", "mdff916d61b", "m156fe4668a"].includes(id)) return 3;
  if (/^Evaluate|What is  ?\|/.test(Q) || /^What is the value of  ?\d/.test(Q) && !/−\d²/.test(Q)) return /÷ .* ×/.test(Q) ? 2 : 1;
  if (/−\d² \+/.test(Q)) return 2;
  if (/Simplify|Expand/.test(Q)) return /\)\^\d · /.test(Q) || /scientific/.test(Q) ? 2 : (/Expand/.test(Q) ? 2 : 1);
  if (/scientific notation/.test(Q)) return 2;
  if (/\^\(x [+−-] \d+\) = \d+\^/.test(Q)) return 3;
  if (/remainder when \d+n/.test(Q) || /units digit/.test(Q) || /How many integers/.test(Q)) return 3;
  if (/sum of the roots|product of the solutions|SUM of the x-intercepts|vertex of the parabola  y|coordinates of the vertex of its graph/.test(Q)) return 3;
  if (/similar|regular decagon|trapezoid|sector|minor arc|chord/.test(Q)) return 3;
  if (q.fig && q.fig.type === "geo") return /parallel to line m\. What is the value of x\?/.test(Q) && /segment goes from/.test(q.fig.alt) ? 3 : (/center of the circle/.test(Q) ? 2 : 1);
  if (q.fig && q.fig.type === "xy") return /perpendicular|g\(x\) = f\(x [+−-]|f\(−?\d{2}\)|vertex of the graph of y = g|x \+ y|could define the parabola/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "table") return /missing/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "hist") return /median/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "bar") return /percent/.test(Q) ? 2 : 1;
  if (q.fig && q.fig.type === "scatter") return /predicted|greater/.test(Q) ? 2 : 1;
  if (/without replacement|spinner .* die|survey of \d+ students, \d+ are in grade/.test(Q)) return 3;
  if (/Solve the system|theater sold|x \+ y\?/.test(Q)) return 2;
  if (/mean of five numbers|average \(arithmetic mean\) of 5/.test(Q)) return 2;
  if (/grows by|depreciates|marks up/.test(Q)) return 2;
  if (/ratio .* exceeds|more green marbles/.test(Q)) return 2;
  if (/perpendicular|crosses the x-axis/.test(Q)) return 2;
  if (/f\(g\(/.test(Q) || /linear function h/.test(Q)) return 2;
  if (/Solve for x: +\d+x [+−-] \d+ = \d+x/.test(Q) || /√/.test(Q) || /\|2x/.test(Q)) return 2;
  if (/x² \+|x² −/.test(Q) && /Solve/.test(Q) && !/x² = /.test(Q)) return 2;
  return 1;
}
const BAND = { easy: [1, 2], medium: [2, 3], hard: [3, 5] };
const testFor = (t) => t <= 2 ? "PSAT 8/9" : t === 3 ? "PSAT/NMSQT" : "SAT";
function skill(q) {
  if (q.section === "writing" && q.topic === "structure" && /most logical transition/.test(q.question)) return "transitions";
  if (q.section === "writing" && q.topic === "word-choice" && /conventions of Standard English/.test(q.question)) return "grammar";
  if (q.section === "reading" && q.topic === "vocabulary" && shapeA(q)) return "detail";
  if (q.section === "writing" && q.topic === "structure" && /topic sentence|______\. In winter/.test(P(q))) return "synthesis";
  return "ok";
}

const cards = [], queue = [];
for (const it of sample.items) {
  const q = byId.get(it.id);
  const faults = [];
  for (const [fid, cat, sev, test, what, fix] of FAULTS) { let ok = false; try { ok = test(q); } catch (e) { ok = false; } if (ok) faults.push({ fid, cat, sev, what, fix, template: true }); }
  for (const [cat, sev, what, fix] of (ITEM[q.id] || [])) faults.push({ fid: "ITEM", cat, sev, what, fix, template: false });
  const blind1 = g1[q.id], blind2 = g2[q.id];
  if (blind1 === false || blind2 === false) {
    if (!faults.some(f => f.cat === "key" && f.sev === "critical")) faults.push({ fid: "BLIND", cat: "key", sev: "critical", what: "A blind solve disagreed with the stored key.", fix: "Human check.", template: false });
  }
  const mr = q.section === "math" ? recompute(q) : null;
  if (mr && mr.r === "wrong" && !faults.some(f => f.cat === "key" && f.sev === "critical") && !faults.some(f => f.fid === "FRAC-DIV-TEXT")) faults.push({ fid: "RECOMPUTE", cat: "key", sev: "critical", what: "Script recompute disagrees: " + mr.why, fix: "Human check.", template: false });
  const t = tough(q);
  const band = BAND[q.difficulty];
  if (band) {
    const gap = t < band[0] ? band[0] - t : t > band[1] ? t - band[1] : 0;
    if (gap >= 2) faults.push({ fid: "LEVEL", cat: "level", sev: "major", what: `Tagged ${q.difficulty} but reviewer toughness is ${t} of 5.`, fix: "Re-tag from toughness (or from IRT once live data exist).", template: false });
    else if (gap === 1) faults.push({ fid: "LEVEL", cat: "level", sev: "minor", what: `Tagged ${q.difficulty}; reviewer toughness ${t} is one step outside that band.`, fix: "Re-tag.", template: false });
  }
  const sk = skill(q);
  if (sk !== "ok") faults.push({ fid: "SKILL", cat: "skill", sev: "minor", what: `Tagged ${q.topic}; the item tests ${sk}.`, fix: `Re-tag as ${sk}.`, template: true });
  const worst = (cat) => { const f = faults.filter(x => cat.includes(x.cat)); return f.some(x => x.sev === "critical") ? "fail" : f.some(x => x.sev === "major") ? "flag" : "pass"; };
  const verdict = faults.some(f => f.sev === "critical") ? "fail" : faults.some(f => f.sev === "major") ? "flag" : "pass";
  const card = {
    id: q.id, section: q.section, topic: q.topic, difficulty: q.difficulty,
    key: worst(["key"]), distractors: worst(["choices"]), explanation: worst(["explanation"]), wording: worst(["wording", "originality"]),
    toughness: t, test: testFor(t), skill: sk, verdict,
    blind1: blind1 === undefined ? null : blind1, blind2: blind2 === undefined ? null : blind2, recompute: mr ? mr.r : null,
    note: faults.map(f => `[${f.sev}/${f.cat}${f.template ? "/template " + f.fid : ""}] ${f.what}`).join(" ") || "No fault found.",
  };
  cards.push(card);
  if (verdict !== "pass") queue.push({ card, faults });
}
// 2% spot check of passed items
const passed = cards.filter(c => c.verdict === "pass");
const r = rng(+opt("seed"));
const pool = passed.map(c => c.id);
for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
const spot = pool.slice(0, Math.max(1, Math.ceil(passed.length * 0.02)));
for (const c of cards) c.spot_check = spot.includes(c.id);

const out = opt("out");
fs.writeFileSync(out + ".scorecards.jsonl", cards.map(c => JSON.stringify(c)).join("\n") + "\n");
fs.writeFileSync(out + ".spotcheck.json", JSON.stringify({ seed: +opt("seed"), passed: passed.length, drawn: spot }, null, 1));
fs.writeFileSync(out + ".queue.json", JSON.stringify(queue.map(x => ({ id: x.card.id, verdict: x.card.verdict, faults: x.faults })), null, 1));
// summary
const sum = {};
for (const c of cards) { const k = c.section; sum[k] = sum[k] || { n: 0, pass: 0, flag: 0, fail: 0 }; sum[k].n++; sum[k][c.verdict]++; }
const tt = {}; for (const c of cards) { tt[c.test] = tt[c.test] || {}; tt[c.test][c.toughness] = (tt[c.test][c.toughness] || 0) + 1; }
const fc = {}; for (const x of queue) for (const f of x.faults) { const k = f.fid + " " + f.sev; fc[k] = (fc[k] || 0) + 1; }
console.log(JSON.stringify({ sum, toughnessByTest: tt, spot, faultCounts: fc }, null, 1));
