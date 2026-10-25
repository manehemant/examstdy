#!/usr/bin/env node
/*
 * Content re-audit 4 (2026-10-27): scorecards, review-queue section and 2%
 * spot check for the sample drawn by tests/audit-reaudit4-sample.js.
 *
 * Inputs: the sample, the two blind-solve gradings (tests/audit-sample.js grade
 * --json) and the bank-wide template counters (tests/audit-reaudit4-counts.js
 * --json). Template faults come from the counters; single-item findings from
 * the item-by-item review are in ITEM; toughness is the reviewer's rank per
 * template family (tough()).
 *
 *   node tests/audit-reaudit4-scorecards.js --sample S --g1r .. --g1w .. --g1m .. \
 *        --g2r .. --g2w .. --g2m .. --counts C --gens G --out PREFIX --seed N
 * G is the per-item generator tag file (reports/content/2026-10-27-reaudit4.generators.json).
 * Writes PREFIX.scorecards.jsonl, PREFIX.spotcheck.json, PREFIX.queue.json and
 * PREFIX.queue.md (the new section for reports/content/queue.md).
 */
const fs = require("fs");
const { loadAll, rng } = require("./audit-lib");
const a = process.argv.slice(2), opt = (k) => a[a.indexOf("--" + k) + 1];
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const sample = J(opt("sample"));
const g1 = Object.assign({}, J(opt("g1r")), J(opt("g1w")), J(opt("g1m")));
const g2 = Object.assign({}, J(opt("g2r")), J(opt("g2w")), J(opt("g2m")));
const counts = J(opt("counts"));
const d = loadAll();
const byId = new Map([...d.reading, ...d.writing, ...d.math].map(q => [q.id, q]));
const GENS = J(opt("gens")).items;
for (const i of sample.items) i.gen = (GENS[i.id] || {}).g || "legacy";
const genOf = new Map(sample.items.map(i => [i.id, i.gen]));
const P = (q) => q.passage || "";
const KEY = (q) => q.spr ? q.answers.join(" | ") : q.options[q.correct];

// counter -> [category, what, fix]; severity comes from the counter
const RULES = {
  "wc.m1-sentiment-odd-one-out": ["choices", "Giveaway: the three distractors share one sentiment and the key has the other.", "Redesign the frame like the new clue frames: four choices of one sentiment, separated by a clue."],
  "wc.m1-welcomed-frame": ["choices", "Legacy 'made everyone in the room feel welcomed' frame: cordial against three hostile words.", "Retire it or give it a clue and same-sentiment distractors."],
  "wc.m1-clarify-frame": ["choices", "Legacy 'clarify' against three synonyms of 'make unclear'.", "Use distractors that are near misses in precision (summarize, repeat, defend)."],
  "wc.neg-frame-category-misfits": ["choices", "Redesigned negative frame: two distractors are fixed words that cannot describe the noun (a manner is not 'arduous'; an exhibit is not 'callous'), the third is a positive antonym, so the key is the only negative word that fits the noun. The same two misfits recur in every item of the frame.", "Draw the two negative distractors from words that can describe the noun but fail on precision (for a lecture: 'abrasive', 'pretentious' vs. key 'monotonous'), and vary them."],
  "wc.manner-forthright": ["key", "Two defensible answers: a forthright manner can make a meeting uncomfortable.", "Drop 'forthright' as the antonym of 'duplicitous' in this frame (use 'trustworthy' or 'reliable')."],
  "wc.manner-honest": ["key", "Arguable second answer: a bluntly honest manner can make a meeting uncomfortable.", "Use 'trustworthy' or 'reliable' as the antonym."],
  "wc.disappointingly-modest": ["key", "Two defensible answers: 'disappointingly modest' is idiomatic, so the antonym fits as well as 'pretentious'.", "Never use 'modest' as the antonym in the 'disappointingly' frame (use 'unpretentious' only with a clue, or 'down-to-earth')."],
  "wc.disappointingly-serious": ["key", "Arguable second answer: 'disappointingly serious' fits many works as well as 'frivolous'.", "Use 'weighty' or 'substantial' as the antonym, or add a clue."],
  "wc.critics-modest": ["key", "Arguable second answer: critics can call a work modest and lose interest.", "Drop 'modest' from the critics frame."],
  "wc.reviewed-noun-unidiomatic": ["wording", "Reviewers or critics judging a resume, memo, invoice or syllabus.", "Limit the noun to works that are reviewed (play, album, film, exhibit, novel)."],
  "wc.clue-frame-trait-collocation": ["wording", "Personality word in front of a task: 'cordial work on the experiment', 'gracious methods', 'unassuming handling of the costume'. The key sentence is unidiomatic in an item that tests precise wording.", "Use the 'praised the ___ attitude' or a person frame ('the ___ host') for cordial, amiable, gracious and unassuming."],
  "wc.clue-frame-cordial-eloquent-exposure": ["choices", "Exposure cue: 'cordial' and 'eloquent' are distractors in most praise-clue items and are rarely the answer.", "Draw distractors evenly from the whole set."],
  "conv.between-for-six": ["wording", "Numeral in prose ('the 6 plumbers'); 'between' for more than two is accepted by most usage guides.", "Spell out the number; make the second-best choice clearly wrong."],
  "conv.after-finishing-comma-both": ["key", "'After finishing the report Nia left the office' (no comma) is acceptable after a short introductory phrase.", "Lengthen the introductory phrase so the comma is required, or drop the no-comma choice."],
  "struct.modifier-written-nonwritten": ["wording", "'Written entirely in one weekend, the painting/sculpture/invention surprised everyone who read it.'", "Limit the noun to written works."],
  "tr.tested-X-outdoors": ["wording", "A bookshelf or birdhouse 'tested outdoors in real weather'.", "Limit the noun to devices that are tested outdoors."],
  "tr.concession-scenario-reuse": ["originality", "Concession transitions: 12 scenarios make up 245 of 483 items; only the name changes.", "Add scenarios or cap how many of one scenario a student sees."],
  "tr.fictional-animal-reuse": ["originality", "Predator-removal transitions: 6 scenarios for 72 items.", "Add scenarios or cap exposure."],
  "w.hardSynthesis-key-longest": ["choices", "Length cue: the key is the longest choice in most hard two-study synthesis items.", "Balance lengths (pad one partial choice with an irrelevant note detail)."],
  "w.style-hard-easy-pattern": ["level", "Hard 'concisely while giving the information' items follow one easy pattern (vague / plain / padded / padded).", "Tag medium, or make two choices complete and differ in one redundancy."],
  "r.shapeB-near-verbatim-key": ["choices", "Round-2 giveaway only partly fixed: every content word of the key is in the passage, and no distractor shares a word with it.", "Paraphrase the key (synonyms, not reordering), and draw one distractor that reuses passage words but misstates them."],
  "r.shapeB-key-only-overlap": ["choices", "Distractors are other passages' facts with no word in common with this passage: recall-level item.", "Use distractors that reuse passage words but change the detail."],
  "r.argMainIdea-plural-explains": ["wording", "Plural cause with 'explains'.", "Inflect the verb from the cause's number."],
  "r.crosstext-agreement": ["wording", "Agreement or punctuation error from the plural-cause rewrite ('deer browsing on the young trees explain'; appositive not closed by a comma).", "Fix the inflection and close the appositive."],
  "r.crosstext-its-no-antecedent": ["wording", "'its' has no antecedent in Text 2.", "Name the place."],
  "r.crosstext-odd-scope": ["wording", "Scope that contradicts or restates the cause ('when the dimming is strongest').", "Exclude scopes that clash with the cause."],
  "r.hyp-1-meters": ["wording", "'1 meters per year'.", "Singularize the unit for 1."],
  "r.hyp-counterintuitive": ["wording", "Counterintuitive hypothesis frame (sound logic; flag only for balance).", "Keep, but cap at about a quarter of the hypothesis items."],
  "r.study-passage-reuse": ["originality", "Study passage reused 6-9 times with only the researcher's name changed.", "Cap exposure per student or vary the scenario details."],
  "r.study-first-sentence-anaphora-cue": ["choices", "First-sentence function item: distractors say 'that question' / 'that result', which a first sentence cannot refer back to.", "Write distractors that stand alone ('It reports a result of the study')."],
  "r.study-inference-dangling-reference": ["wording", "Lead refers to a sentence the variant removed ('Halvorsen's explanation implies ...', 'before Grey paid for the new building').", "Generate the lead from the sentences actually kept."],
  "r.study-inference-circular-explanation": ["explanation", "Explanation restates the key ('The first three sentences lead to this completion: X').", "Explain the inference step and why the closest distractor fails."],
  "r.vonNeumann-outside-knowledge": ["key", "Two defensible answers: the key ('the intended shortcut is to find how long until the trains meet') needs the solver to work the puzzle; the passage never states the shortcut, while 'von Neumann did not know the elegant shortcut' is the literal reading of 'No, I summed the series'.", "State the shortcut in the passage and ask what the anecdote implies about von Neumann, or re-key."],
  "r.vocab-word-for-phrase": ["wording", "'what does the word \"crowded out\"' for a phrase.", "Say 'phrase'."],
  "m.caret-exponent": ["wording", "Exponent shown as a raw caret ('7^10').", "Render as a superscript."],
  "m.negative-exponent-unparenthesized": ["wording", "'3^-1'.", "Render as a superscript."],
  "m.hist-1-pets": ["wording", "'at least 1 pets'.", "Singularize the noun after 1."],
  "m.raw-float-option": ["choices", "Unrounded decimal choice ('5.833333').", "Round or use a fraction."],
  "m.sum-roots-degenerate": ["wording", "'sum of the roots of 3x² = 0' (a single double root).", "Skip c = 0, b = 0."],
  "m.explanation-omits-key": ["explanation", "Explanation never states the keyed fraction.", "End with the reduced fraction."],
  "m.scatter-assoc-ambiguous": ["key", "Two defensible answers: the plotted points bend visibly, so 'A curved, nonlinear association' is as defensible as the keyed 'linear'.", "In the association generator, reject point sets whose quadratic fit explains more than 5 points more variance than the line (as fitProblem does for drawn lines)."],
  "tr.planned-carefully-cause-distractor": ["key", "Two defensible answers: 'expected the project to take at least a week. They planned every step carefully. ______, the work was finished in just two days.' The keyed contrast word answers the expectation, but the cause distractor ('As a result', 'For this reason', 'Thus') answers the sentence right before the blank: careful planning explains the fast finish.", "Drop the 'They planned every step carefully' sentence (or move it before the expectation), and exclude cause words from this frame's distractors as NO_CAUSE_DISTRACTOR does."],
  "tr.planned-carefully-concessive-key": ["key", "Weak key: 'Still' / 'Nevertheless' / 'Even so' after 'They planned every step carefully' says the fast finish happened despite the planning.", "Same fix: drop the planning sentence; key 'However' or 'In contrast'."],
  "r.shapeB-guessed-heard-overlap": ["choices", "Arguable second answer: the middle line ('the kind of moment that had happened before', 'simply repeated themselves') partly supports the distractor 'had heard the same explanation before'; the key 'knew what would be said before hearing it' overstates 'had already guessed'.", "Exclude 'had heard the same explanation before' as a miss when the middle line is a repetition line, or key 'guessed what would be said'."],
  "r.shapeB-laugh-later-contradiction": ["wording", "Middle line says the character will laugh 'later, not yet', and the opener or closing has them laughing now.", "Exclude that middle line when the opener or closing is a laughing line."],
  "r.shapeB-photo-book-no-antecedent": ["wording", "Closing mentions 'the photograph' or 'the book' when the opener never introduced one.", "Use these closings only with the photograph opener."],
  "r.criticTone-unreserved-vs-strengths-weaknesses": ["wording", "Lead says the review covers 'strengths and weaknesses', then that the critic praises 'without reservation'.", "For the wholehearted variant say 'writes about the exhibit'."],
  "r.crosstext-blooms-it": ["wording", "'the blooms' referred to as 'it' ('noting that it began', 'needs no explanation', 'doubts that it happened').", "Inflect pronoun and verb from the subject's number."],
  "w.weather-indoor-activity": ["wording", "'Although X wanted to code/study/cook every day, the weather rarely cooperated': the activity does not depend on the weather.", "Limit the verb to outdoor activities (run, swim, garden, hike, sketch outdoors)."],
  "w.proposal-frame-exposure": ["originality", "One frame ('X finished the proposal ______ Y reviewed it that afternoon') with only the names changed, now 721 easy items.", "Add sentence frames or cap exposure."],
  "tr.noun-mismatch": ["wording", "Random slot fill: a survey report begun by sketching a design and modelled in cardboard; researchers postponing a festival.", "Pair nouns with fitting actions."],
  "m.scatter-assoc-s-shape": ["choices", "S-shaped association scatter (cubic gain 0.10 or more). Read as linear in both blind passes; watch item.", "Add a cubic-gain cut (for example 0.10) next to the quadratic one."],
  "m.percent-subgroup-question-ambiguous": ["wording", "Ambiguous stem: 'x% of the members check out books online, and y% of those members also use the music service. What percent of all the members use the music service?' Members outside the first group may also use the service, so the asked-for percent is not determined; the key x*y% answers a different question.", "Ask 'What percent of all the members check out books online and also use the music service?' (as the park-bicycle frame does)."],
  "r.textev-worry-impatience-near-fit": ["choices", "For 'easily gripped by worry', the 'Is the train still not here?' (asked three times, pacing) distractor also reads as anxiety.", "Do not pair the impatience quotation with a worry claim."],
};
const SETS = {};
for (const [k, v] of Object.entries(counts)) if (v.n) SETS[k] = new Set(v.ids);

// Single-item findings from the review
const ITEM = {
  r3570c3a7d5: [["choices", "minor", "Key 'held on to the ticket for a long time after the show' paraphrases 'the event' as 'the show'.", "'after the event'."]],
  w2937277018: [["wording", "minor", "'Tariq wrote the spreadsheet': a spreadsheet is not written.", "Limit the noun to written works."]],
  waf14fe40a6: [["wording", "minor", "'the attitude that the composer brought to the algorithm': random person/noun pair.", "Pair person and work."]],
};

// ---------- toughness 1-5 ----------
const shapeA = (q) => /has undergone a notable change over the past/.test(P(q));
const shapeC = (q) => /began, most historians agree, in /.test(P(q));
const shapeB = (q) => q.section === "reading" && !shapeA(q) && !shapeC(q) && ["tone", "inference", "detail"].includes(q.topic) && (P(q).split(/(?<=[.!?])\s/).length <= 3) && !/[0-9]/.test(P(q));
const EASYWORDS = new Set("bank plain fast post fixed rest story issue volume plant drive close grounds charge bright fair spare flat set keen yield measure pitch settled upset sound stretch drills offering covered core blooms marked".split(" "));
function tough(q) {
  const g = genOf.get(q.id), t = q.topic, Q = q.question;
  const study = () => /^According to the text/.test(Q) ? 1 : /most logically completes/.test(Q) ? 3 : 2;
  switch (g) {
    case "genStudyPassage": case "genStudyPassageB": return study();
    case "genWordInContext": return 2;
    case "genWordInContextB": { const m = Q.match(/word "([^"]+)"/); return m && EASYWORDS.has(m[1]) ? 1 : 2; }
    case "genCriticTone": return /wholeheartedly|thoroughly/.test(KEY(q)) ? 1 : 2;
    case "genArgumentMainIdea": return 2;
    case "genShortText": return 2;
    case "genHypothesisData": return 2;
    case "genQuantEvidence": return /catching up/.test(P(q)) ? 3 : 2;
    case "genNegativeWordChoice": return 1;
    case "genAlongWith": return 2;
    case "genConcise": return 1;
    case "genConcession": return 1;
    case "genFictionalAnimal": return 1;
    case "genHardAgreement": return /^(Beneath|At the center|Among|Only|Every one|Each of|One of)/.test(P(q)) || /, which|, whose| that the | who /.test(P(q)) ? 3 : 2;
    case "genHardWordChoice": return /Far from|Though|Although|Even after|Instead of|usually|^The \w+'s \w+ was ______:/.test(P(q)) ? 3 : 2;
    case "genHardRedundancy": return 2;
    case "genHardPercent": return /By what percent must/.test(Q) ? 4 : /increased by .* decreased by|After a \d+% discount/.test(Q) ? 3 : 2;
    case "genHardSynthesis": return 2;
    case "genHardWritingB": return q.topic === "style" ? 2 : 3;
    case "genHardReading":
      if (/part of .* hypothesis that explains/.test(Q)) return 4;
      if (/quotation from/.test(Q)) return 2;
      if (t === "main-idea") return /\b(but|yet|instead|in other words|not because|rather than|less .* than)\b/.test(P(q)) ? 3 : 2;
      return 3;
  }
  if (q.section === "reading") {
    if (shapeA(q)) return 1;
    if (shapeC(q)) return t === "detail" ? 1 : 2;
    if (shapeB(q)) return t === "detail" ? 1 : 2;
    if (/^Which choice best describes the (function|overall structure)|^According to the text|most logically completes/.test(Q) && /fictional/.test(P(q)) && P(q).length > 350) return /^According to the text/.test(Q) ? 1 : /most logically completes/.test(Q) ? 3 : 2;
    if (t === "cross-text") return /most likely respond/.test(Q) ? 3 : 2;
    if (t === "evidence-data") return /catching up|consistently outperformed/.test(P(q)) ? 3 : 2;
    if (t === "evidence-text") return 2;
    if (t === "vocabulary") return P(q).split(/(?<=[.!?])\s/).length <= 2 ? 1 : 2;
    return 3;
  }
  if (q.section === "writing") {
    if (t === "synthesis") return /specify where|introduce/.test(Q) ? 1 : 2;
    if (t === "style") return 1;
    if (t === "word-choice") return /register/.test(Q) ? 2 : /: /.test(P(q)) && /(judicious|conscientious|perceptive|pragmatic|duplicitous|astute|tenacious|steadfast|meticulous|prudent|unassuming|circumspect|noncommittal|corroborated|provisional|understated|eloquent|resourceful|profound|superfluous|frivolous|belligerent|callous|obstinate|pretentious|erratic)/.test(KEY(q)) ? 2 : 1;
    if (t === "transitions") return /, ______ |______ the work was both|Recent experiments, ______/.test(P(q)) ? 2 : 1;
    if (t === "structure") return /combine|modifier|Rushing/.test(Q + P(q)) ? 2 : 1;
    if (t === "grammar") return /Neither|Each of|Every one|along with|One of|whom/.test(P(q)) ? 2 : 1;
    if (t === "punctuation") return /; .*; and|quotation|tour, the/.test(P(q) + Q) ? 2 : 1;
    return 2;
  }
  if (/x² \+ y² = |\|\dx [+−-] \d\| =/.test(Q)) return 3;
  if (/√\(x [+−-] \d+\) =/.test(Q)) return 2;
  if (/a² − b²|\^\(\d+\/\d+\)|inscribed in a square|2\^\(x/.test(Q)) return 3;
  if (/÷/.test(Q) && /\(\d+\/\d+\)/.test(Q)) return 2;
  if (/cylinder|blink together|dice are rolled|all angles are right angles/.test(Q)) return 2;
  if (/^Evaluate|What is  ?\|/.test(Q) || (/^What is the value of  ?\d/.test(Q) && !/−\d²/.test(Q))) return /÷ .* ×/.test(Q) ? 2 : 1;
  if (/−\d² \+/.test(Q)) return 2;
  if (/scientific notation/.test(Q)) return 2;
  if (/Simplify|Expand/.test(Q)) return /\)\^\d · /.test(Q) || /Expand/.test(Q) ? 2 : 1;
  if (/\^\(x [+−-] \d+\) = \d+\^/.test(Q)) return 3;
  if (/remainder when \d+n/.test(Q) || /units digit/.test(Q) || /How many integers/.test(Q)) return 3;
  if (/sum of the roots|product of the solutions|SUM of the x-intercepts|vertex of the parabola  y/.test(Q)) return 3;
  if (/similar|trapezoid|sector|minor arc|chord|nonagon|arc intercepted/.test(Q)) return 3;
  if (q.fig && q.fig.type === "geo") return /parallel to line m/.test(Q) && /segment goes from/.test(q.fig.alt || "") ? 3 : (/center of the circle/.test(Q) ? 2 : 1);
  if (q.fig && q.fig.type === "xy") return /perpendicular|g\(x\) = f\(x [+−-]|f\(−?\d{2}\)|vertex of the graph of y = g|could define the parabola/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "table") return /missing/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "hist") return /median/.test(Q) ? 3 : 2;
  if (q.fig && q.fig.type === "bar") return /percent/.test(Q) ? 2 : 1;
  if (q.fig && q.fig.type === "scatter") return /predicted|greater|less is/.test(Q) ? 2 : 1;
  if (/without replacement|spinner .* die|survey of \d+ students, \d+ are in grade/.test(Q)) return 3;
  if (/Solve the system|theater sold|x \+ y\?|solution to the system/.test(Q)) return 2;
  if (/mean of five numbers|average \(arithmetic mean\) of 5/.test(Q)) return 2;
  if (/grows by|investment/.test(Q)) return 2;
  if (/ratio .* exceeds/.test(Q)) return 2;
  if (/crosses the x-axis|perpendicular|x-coordinate of its vertex/.test(Q)) return 2;
  if (/f\(g\(/.test(Q) || /linear function h/.test(Q)) return 2;
  if (/x² [+−] .* = 0/.test(Q)) return 2;
  return 1;
}
const BAND = { easy: [1, 2], medium: [2, 3], hard: [3, 5] };
const testFor = (t) => t <= 2 ? "PSAT 8/9" : t === 3 ? "PSAT/NMSQT" : "SAT";

const cards = [], queue = [];
for (const it of sample.items) {
  const q = byId.get(it.id);
  const faults = [];
  for (const [name, set] of Object.entries(SETS)) {
    if (!set.has(q.id)) continue;
    const r = RULES[name]; if (!r) continue;
    faults.push({ fid: name, cat: r[0], sev: counts[name].severity, what: r[1], fix: r[2], template: true });
  }
  for (const [cat, sev, what, fix] of (ITEM[q.id] || [])) faults.push({ fid: "ITEM", cat, sev, what, fix, template: false });
  const b1 = g1[q.id], b2 = g2[q.id];
  if ((b1 === false || b2 === false) && !faults.some(f => f.cat === "key" && f.sev === "critical"))
    faults.push({ fid: "BLIND", cat: "key", sev: "critical", what: "A blind solve disagreed with the stored key.", fix: "Human check.", template: false });
  const t = tough(q);
  const band = BAND[q.difficulty];
  if (band) {
    const gap = t < band[0] ? band[0] - t : t > band[1] ? t - band[1] : 0;
    if (gap >= 2) faults.push({ fid: "LEVEL", cat: "level", sev: "major", what: `Tagged ${q.difficulty} but reviewer toughness is ${t} of 5.`, fix: "Re-tag from toughness (or IRT once live data exist).", template: false });
    else if (gap === 1) faults.push({ fid: "LEVEL", cat: "level", sev: "minor", what: `Tagged ${q.difficulty}; reviewer toughness ${t} is one step outside that band.`, fix: "Re-tag.", template: false });
  } else faults.push({ fid: "LEVEL", cat: "level", sev: "major", what: "No difficulty tag.", fix: "Tag it.", template: false });
  const worst = (cats) => { const f = faults.filter(x => cats.includes(x.cat)); return f.some(x => x.sev === "critical") ? "fail" : f.some(x => x.sev === "major") ? "flag" : "pass"; };
  const verdict = faults.some(f => f.sev === "critical") ? "fail" : faults.some(f => f.sev === "major") ? "flag" : "pass";
  const card = {
    id: q.id, section: q.section, topic: q.topic, difficulty: q.difficulty, gen: it.gen, part: it.part,
    key: worst(["key"]), distractors: worst(["choices"]), explanation: worst(["explanation"]), wording: worst(["wording", "originality"]),
    toughness: t, test: testFor(t), skill: "ok", verdict,
    blind1: b1 === undefined ? null : b1, blind2: b2 === undefined ? null : b2,
    note: faults.map(f => `[${f.sev}/${f.cat}${f.template ? "/template " + f.fid : ""}] ${f.what}`).join(" ") || "No fault found.",
  };
  cards.push(card);
  if (verdict !== "pass") queue.push({ card, faults });
}
// 2% spot check of passed items
const passed = cards.filter(c => c.verdict === "pass");
const r = rng(+opt("seed"));
const pool = passed.map(c => c.id).sort();
for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
const spot = pool.slice(0, Math.max(1, Math.ceil(passed.length * 0.02)));
for (const c of cards) c.spot_check = spot.includes(c.id);

const out = opt("out");
fs.writeFileSync(out + ".scorecards.jsonl", cards.map(c => JSON.stringify(c)).join("\n") + "\n");
fs.writeFileSync(out + ".spotcheck.json", JSON.stringify({ seed: +opt("seed"), passed: passed.length, drawn: spot }, null, 1));
fs.writeFileSync(out + ".queue.json", JSON.stringify(queue.map(x => ({ id: x.card.id, section: x.card.section, topic: x.card.topic, difficulty: x.card.difficulty, verdict: x.card.verdict, faults: x.faults })), null, 1));
// queue.md section
const esc = s => s.replace(/\|/g, "\\|");
const row = x => `| ${x.card.id} | ${x.card.section}/${x.card.topic}/${x.card.difficulty} | ${esc(x.faults.filter(f => f.sev !== "minor" || x.faults.every(g => g.sev === "minor")).map(f => `[${f.fid === "ITEM" || f.fid === "BLIND" || f.fid === "LEVEL" ? f.fid.toLowerCase() : f.fid}] ${f.what}`).join(" "))} | ${esc([...new Set(x.faults.filter(f => f.sev !== "minor").map(f => f.fix))].join(" "))} |`;
const fails = queue.filter(x => x.card.verdict === "fail"), flags = queue.filter(x => x.card.verdict === "flag");
const grp = {}; for (const x of flags) { const k = x.faults.filter(f => f.sev === "major").map(f => f.fid).sort().join(" + "); (grp[k] = grp[k] || []).push(x); }
let md = `## 2026-10-27 re-audit 4\n\nSource: reports/content/2026-10-27-reaudit4.md. Sample seed ${opt("seed")}, ${cards.length} items reviewed. Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-27-reaudit4.template-counts.json.\n\n### Failed (critical): ${fails.length} items\n\n| id | section/topic/tag | reason | suggested fix |\n|---|---|---|---|\n${fails.map(row).join("\n")}\n\n### Flagged (major): ${flags.length} items, grouped by fault\n\n`;
for (const [k, xs] of Object.entries(grp).sort((p, q) => q[1].length - p[1].length)) {
  const f0 = xs[0].faults.filter(f => f.sev === "major");
  md += `#### ${k} (${xs.length})\n\n${f0.map(f => `- ${f.what} Fix: ${f.fix}`).join("\n")}\n\nIds: ${xs.map(x => x.card.id).join(", ")}\n\n`;
}
md += `### Human spot check (2% of passed, seed ${opt("seed")}): ${spot.length} items\n\n${spot.join(", ")}\n\n`;
fs.writeFileSync(out + ".queue.md", md);
const sum = {};
for (const c of cards) { const k = c.section; sum[k] = sum[k] || { n: 0, pass: 0, flag: 0, fail: 0 }; sum[k].n++; sum[k][c.verdict]++; }
const tt = {}; for (const c of cards) { tt[c.test] = tt[c.test] || {}; tt[c.test][c.toughness] = (tt[c.test][c.toughness] || 0) + 1; }
const tagT = {}; for (const c of cards) { const k = c.section + ":" + c.difficulty; tagT[k] = tagT[k] || {}; tagT[k][c.toughness] = (tagT[k][c.toughness] || 0) + 1; }
const byGen = {}; for (const c of cards) { const k = c.gen; byGen[k] = byGen[k] || { n: 0, pass: 0, flag: 0, fail: 0, tough: {} }; byGen[k].n++; byGen[k][c.verdict]++; byGen[k].tough[c.difficulty + ":" + c.toughness] = (byGen[k].tough[c.difficulty + ":" + c.toughness] || 0) + 1; }
const fc = {}; for (const x of queue) for (const f of x.faults) { const k = f.fid + " " + f.sev; fc[k] = (fc[k] || 0) + 1; }
const allF = {}; for (const c of cards) for (const m of c.note.matchAll(/\[(\w+)\/(\w+)(?:\/template ([\w.-]+))?\]/g)) { const k = (m[3] || m[2]) + " " + m[1]; allF[k] = (allF[k] || 0) + 1; }
console.log(JSON.stringify({ sum, toughnessByTest: tt, toughnessByTag: tagT, byGen, spot: spot.length, faultCountsInQueue: fc, allFaultsInSample: allF }, null, 1));
module.exports = { tough };
