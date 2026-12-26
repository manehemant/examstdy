#!/usr/bin/env node
/*
 * Content re-audit 4 (2026-10-27): bank-wide template-fault counters.
 * Built from tests/audit-reaudit3-counts.js. Changes in this version:
 *  - counters whose regex no longer matches the redesigned frames are rewritten
 *    to the new frame text (negative clue frames now end in ": <clue>.");
 *  - wc.m1-welcomed-frame now requires the old hostile distractors (the frame was
 *    given a clue and same-sentiment choices, so the old regex was a false positive);
 *  - conv.between-for-six matches spelled-out numbers;
 *  - new counters for faults found in re-audit 4 (marked NEW-4).
 * Read-only over the bank (via audit-lib).
 *
 *   node tests/audit-reaudit3-counts.js [--json OUT]
 *
 * Replaces tests/audit-reaudit-counts.js for the v4 bank. Changes:
 *  - no index slices (R.slice(...) broke when the bank was rebuilt); every
 *    selector is content-based;
 *  - the old M1 counters matched sentence frames only, so they also counted the
 *    redesigned items. They are replaced by a structural sentiment counter
 *    (key polarity differs from all three distractors) plus a separate counter
 *    for the new negative-frame design (two category-mismatch distractors);
 *  - new counters for the faults found in this re-audit.
 * Each counter prints its total and up to 3 example ids; --json writes
 * { counter: { severity, n, note, ids } } for the scorecard builder.
 */
const fs = require("fs");
const { loadAll } = require("./audit-lib");
const argv = process.argv.slice(2);
const outF = argv.includes("--json") ? argv[argv.indexOf("--json") + 1] : null;
const d = loadAll();
const R = d.reading, W = d.writing, M = d.math;
const key = q => (q.options ? q.options[q.correct] : String((q.answers || [])[0]));
const has = (q, w) => (q.options || []).includes(w);
const others = q => (q.options || []).filter((o, i) => i !== q.correct);
const P = q => q.passage || "";
const res = {};
function count(name, severity, list, note) { res[name] = { severity, n: list.length, note, ids: list.map(q => q.id) }; }

// ================= WRITING: word choice =================
const wc = W.filter(q => /logical and precise word/.test(q.question));
const POS = new Set(("cordial eloquent innovative unassuming meticulous prudent candid pragmatic amiable versatile astute gracious profound conscientious diligent judicious resourceful tenacious perceptive steadfast modest engaging exciting essential peaceful honest gentle flexible consistent compassionate deliberate riveting humble important accommodating vibrant necessary substantial caring steady agreeable friendly methodical thrilling captivating predictable weighty cautious vital sympathetic conciliatory forthright significant pleasant soothing effortless lively easy spirited simple energetic sincere serious welcoming").split(" "));
const NEG = new Set("obstinate superfluous arduous impulsive callous pretentious monotonous frivolous trivial tedious duplicitous belligerent erratic abrasive lethargic hostile impatient suspicious".split(" "));
const pol = w => POS.has(w) ? 1 : NEG.has(w) ? -1 : 0;
// Structural M1: every choice is in the lexicon, the three distractors share one polarity and the key has the other.
const oddOne = wc.filter(q => { const k = pol(key(q)), o = others(q).map(pol); return k !== 0 && o.every(x => x === -k); });
count("wc.m1-sentiment-odd-one-out", "major", oddOne,
  "Structural count (replaces the frame-regex counters): all three distractors share one sentiment and the key has the other, so the answer is found by sentiment alone.");
count("wc.m1-welcomed-frame", "major", wc.filter(q => /made everyone in the room feel welcomed/.test(P(q)) && ["suspicious", "impatient", "hostile"].some(w => others(q).includes(w))),
  "Legacy frame 'Her ___ manner made everyone in the room feel welcomed' (cordial against suspicious/impatient/hostile): not redesigned.");
count("wc.m1-clarify-frame", "major", wc.filter(q => key(q) === "clarify" && others(q).every(o => ["obscure", "confuse", "muddle"].includes(o))),
  "Legacy precise-verb frame: 'clarify' against three synonyms of 'make unclear'.");
// New negative-frame design: key negative, one positive antonym, two negative words that cannot describe the noun.
const NEGF = [
  [/manner made the meeting uncomfortable/, ["superfluous", "arduous"]],
  [/and quickly lost interest[.:]/, ["obstinate", "callous"]],
  [/disappointingly ______[.:]/, ["obstinate", "impulsive"]],
  [/grew drowsy\./, ["belligerent", "duplicitous"]],
];
const negCat = wc.filter(q => NEGF.some(([re, mis]) => re.test(P(q)) && mis.every(m => others(q).includes(m))));
count("wc.neg-frame-category-misfits", "major", negCat,
  "Redesigned negative frames: two distractors are fixed words that cannot describe the noun (a manner is not 'superfluous' or 'arduous'; an exhibit is not 'obstinate' or 'callous'), and the third is a positive antonym. The sentiment cue is gone, but the item still reduces to 'the only negative word that can describe this noun'. The same two misfits recur in every item of a frame.");
const mannerDup = wc.filter(q => /manner made the meeting uncomfortable/.test(P(q)) && key(q) === "duplicitous");
count("wc.manner-forthright", "critical", mannerDup.filter(q => others(q).includes("forthright")),
  "Two defensible answers: a forthright (blunt, outspoken) manner can make a meeting uncomfortable just as well as a duplicitous one.");
count("wc.manner-honest", "major", mannerDup.filter(q => others(q).includes("honest")),
  "Arguable second answer: a bluntly honest manner can make a meeting uncomfortable.");
count("wc.disappointingly-modest", "critical", wc.filter(q => /disappointingly ______[.:]/.test(P(q)) && others(q).includes("modest")),
  "Two defensible answers: 'disappointingly modest' is a common collocation ('a disappointingly modest result'), so the positive antonym fits as well as 'pretentious'.");
count("wc.disappointingly-serious", "major", wc.filter(q => /disappointingly ______[.:]/.test(P(q)) && others(q).includes("serious")),
  "Arguable second answer: 'disappointingly serious' fits a play, album or podcast as well as 'disappointingly frivolous'.");
count("wc.critics-modest", "major", wc.filter(q => /and quickly lost interest[.:]/.test(P(q)) && others(q).includes("modest")),
  "Arguable second answer: critics can call a work 'modest' (unambitious) and lose interest.");
const DOCS = "resume memo outline schedule invoice spreadsheet syllabus itinerary questionnaire blueprint costume design invention thesis contract brochure pamphlet map report".split(" ");
count("wc.reviewed-noun-unidiomatic", "minor", wc.filter(q => { const m = P(q).match(/(?:Reviewers found the new|Critics called the) (\w+)/); return m && DOCS.includes(m[1]); }),
  "Reviewers or critics judging a resume, memo, invoice, syllabus or contract 'disappointingly tedious' or 'and quickly lost interest'.");
const CLUE = [/^(His|Her) ______ (handling of|work on) the/, /methods impressed everyone at the/, /^Colleagues praised the ______ attitude that the/];
const TRAIT = ["cordial", "amiable", "gracious", "unassuming"];
count("wc.clue-frame-trait-collocation", "major", wc.filter(q => CLUE.some(re => re.test(P(q))) && /^(His|Her) ______ (handling of|work on)|methods impressed/.test(P(q)) && TRAIT.includes(key(q))),
  "Positive clue frames put a personality word in front of a task ('cordial work on the experiment', 'gracious methods', 'unassuming handling of the costume'): the key sentence is unidiomatic in an item that tests the most precise word.");
count("wc.clue-frame-cordial-eloquent-exposure", "minor", wc.filter(q => CLUE.some(re => re.test(P(q))) && others(q).includes("cordial") && others(q).includes("eloquent")),
  "Exposure cue: 'cordial' and 'eloquent' are distractors in most praise-clue items (1,418 and 1,293 appearances, keyed about 8% of the time).");

// ================= WRITING: conventions, transitions, other =================
const conv = W.filter(q => /conventions of Standard English/.test(q.question));
count("conv.performed-well-vs-best", "critical", conv.filter(q => /performed ______ on the final exam/.test(P(q)) && has(q, "best")), "'performed best' is grammatical.");
count("conv.except-vs-excepting", "major", conv.filter(q => /attended the ceremony ______ one/.test(P(q)) && has(q, "excepting")), "'excepting' means 'except'.");
count("conv.between-for-six", "minor", conv.filter(q => /divided ______ the (\d+|three|four|five|six|seven|eight|nine|ten) /.test(P(q)) && has(q, "between")), "'between' offered as a wrong choice for dividing among three or more; most usage guides accept 'between' when each member is considered individually, so it is a weak distractor (the numeral is now spelled out).");
count("conv.after-finishing-comma-both", "minor", conv.filter(q => /^______ \w+ left the office\.$/.test(P(q)) && has(q, "After finishing the report") && has(q, "After finishing the report,")),
  "'After finishing the report Nia left the office' (no comma) is acceptable after a short introductory phrase; both choices are offered.");
const NOTREAD = "painting sculpture melody costume prototype invention design sketch photograph".split(" ");
count("struct.modifier-written-nonwritten", "minor", W.filter(q => (q.options || []).some(o => new RegExp("^Written entirely in one weekend, the (" + NOTREAD.join("|") + ") surprised everyone who read it").test(o))),
  "'Written entirely in one weekend, the painting/blueprint/portfolio surprised everyone who read it': the noun is not something written or read.");
const tr = W.filter(q => /logical transition/.test(q.question));
const CAUSE = ["Therefore", "As a result", "Consequently", "Thus", "Hence", "For this reason"];
const CONTRAST = ["However", "In contrast", "Nevertheless", "Still", "Even so", "On the other hand"];
count("tr.bridge-cause-distractor", "critical", tr.filter(q => /old bridge had been repaired several times/.test(P(q)) && others(q).some(o => CAUSE.includes(o))), "Old repaired-bridge frame with causal distractor.");
count("tr.team-lost-cause-distractor", "major", tr.filter(q => /team lost its first five games/.test(P(q)) && others(q).some(o => CAUSE.includes(o))), "Causal reading of the team frame.");
count("tr.draft-weekend-contrast-distractor", "critical", tr.filter(q => /first draft of the .* in a single weekend/.test(P(q)) && others(q).some(o => CONTRAST.includes(o))), "Contrast distractor in the draft/revise sequence frame.");
count("tr.tested-X-outdoors", "minor", tr.filter(q => /tested the (bookshelf|birdhouse) in the lab/.test(P(q))), "Bookshelf or birdhouse 'tested outdoors in real weather'.");
count("tr.berries-for-carnivore", "major", tr.filter(q => /the berries it feeds on/.test(P(q)) && /(owl|crab|frog|skink)/.test(P(q))), "Carnivore 'feeds on berries'.");
count("tr.still-still", "minor", tr.filter(q => /still felt/.test(P(q)) && key(q) === "Still"), "'Still, X still felt'.");
const scen = (list, mask) => { const s = {}; for (const q of list) { const k = mask(P(q)); (s[k] = s[k] || []).push(q); } return s; };
const NAME = /\b[A-Z][a-z]+\b/g;
const conc = W.filter(q => /^.{10,200}\. ______, .{10,200}\.$/.test(P(q)) && q.topic === "transitions" && /logical transition/.test(q.question) && /Nevertheless|Still|Even so|However/.test(key(q)));
const concScen = scen(conc, p => p.replace(NAME, "N"));
count("tr.concession-scenario-reuse", "minor", Object.values(concScen).filter(v => v.length >= 10).flat(),
  `Concession transitions: ${Object.values(concScen).filter(v => v.length >= 10).length} name-masked scenarios account for ${Object.values(concScen).filter(v => v.length >= 10).flat().length} of ${conc.length} items (10+ copies each).`);
const fa = tr.filter(q => /a fictional \w+, grew quickly once the \w+ that hunted it left/.test(P(q)));
const faScen = scen(fa, p => p.split(".")[0]);
count("tr.fictional-animal-reuse", "minor", fa, `Predator-removal transitions: ${Object.keys(faScen).length} scenarios for ${fa.length} items.`);

const MALE = "Ben Eli Gabe Jamal Omar Rafi Tomas Vik Zane Aiden Caleb Ethan Hiro Jonah Liam Noah Pablo Reza Theo Amir Felix Hassan Jax Leo Nadir Tariq Boaz Dax Gideon Ivo Kenji Nikolai Paulo Ravi Tobias".split(" ");
const FEMALE = "Ana Carla Farah Hana Iris Lena Maya Nia Priya Uma Yui Brianna Diya Fatima Grace Ines Keiko Mara Olga Sofia Valentina Bianca Elena Ginny Isla Kavya Mina Opal Petra Simone Vera Aisha Camille Esme Freya Halima Jaya Malia Odessa Selin Winnie".split(" ");
count("w.name-pronoun-mismatch", "major", W.filter(q => {
  const t = P(q) + " " + key(q);
  const names = [...new Set(t.match(NAME) || [])].filter(n => MALE.includes(n) || FEMALE.includes(n));
  if (names.length !== 1) return false;
  const she = /\b(she|her|hers|herself)\b/.test(t), he = /\b(he|him|his|himself)\b/.test(t);
  return (MALE.includes(names[0]) && she && !he) || (FEMALE.includes(names[0]) && he && !she);
}), "Name/pronoun mismatch.");
count("w.concession-she-template", "major", W.filter(q => /^\w+ studied for hours\. ______, she still felt unprepared/.test(P(q))), "Old concession 'she' frame.");
count("w.concise-made-distractor", "minor", W.filter(q => (q.options || []).some(o => /, which was \w+, was by /.test(o))), "Ungrammatical concise distractor.");
count("w.an-before-vowel-number", "minor", W.concat(R, M).filter(q => /\bA (18|8|11|80)-year\b/.test(P(q) + " " + q.question)), "'A 18-year study'.");
count("w.synthesis-implausible-place", "minor", W.filter(q => /Lighthouse is a lighthouse in (Utah|Arizona|Nevada|Iowa|Vermont|Montana)/.test(P(q))), "Lighthouse in a landlocked state.");
count("w.synthesis-singular-landmark", "minor", W.filter(q => /are both listed as a historic landmark/.test(P(q) + (q.options || []).join(" "))), "'listed as a historic landmark'.");
const hsyn = W.filter(q => q.topic === "synthesis" && q.difficulty === "hard" && /two studies|study to an audience|finding and explain how/.test(q.question));
count("w.hardSynthesis-key-longest", "minor", hsyn.filter(q => key(q).length > Math.max(...others(q).map(o => o.length))),
  `Hard two-study synthesis: the key is the longest choice in ${hsyn.filter(q => key(q).length > Math.max(...others(q).map(o => o.length))).length} of ${hsyn.length} items (it is the only choice that carries both parts of the goal), so 'pick the longest' scores.`);
const style = W.filter(q => q.topic === "style" && q.difficulty === "hard");
count("w.style-hard-easy-pattern", "minor", style.filter(q => /most concisely while giving the information/.test(q.question)),
  "Hard 'most concisely while giving the information' items: the key is the plain middle-length choice between a vague one and padded ones (reviewer toughness 2).");

// ================= READING =================
const shapeB = R.filter(q => /^According to the passage, [A-Z][a-z]+$/.test(q.question));
const lc = s => s.toLowerCase();
const STOP = new Set("the a an and to of in on at it its their them they themself that this was were be been had has have for with as by from into over out up down after before about than then just only still once more one two".split(" "));
const words = s => lc(s).replace(/[^a-z' ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
const ov = (o, p) => { const pw = new Set(words(p)); const ow = words(o); return ow.filter(w => pw.has(w)).length; };
count("r.shapeB-detail-verbatim-key", "major", shapeB.filter(q => lc(P(q)).includes(lc(key(q))) && !others(q).some(o => lc(P(q)).includes(lc(o)))), "Verbatim key (the round-2 fault).");
count("r.shapeB-key-only-overlap", "minor", shapeB.filter(q => ov(key(q), P(q)) >= 2 && others(q).every(o => ov(o, P(q)) === 0)),
  "Short-passage detail items: the key paraphrases the first sentence and the three distractors share no content word with the passage (they are other passages' first sentences), so the item is recall-level.");
const nearVerb = shapeB.filter(q => { const kw = words(key(q)); const pw = new Set(words(P(q))); return kw.length >= 3 && kw.every(w => pw.has(w)) && others(q).every(o => ov(o, P(q)) === 0); });
count("r.shapeB-near-verbatim-key", "major", nearVerb,
  "Round-2 fault only partly fixed: every content word of the key appears in the passage (e.g. passage 'kept the good news to themself a little longer', key 'kept the good news to themself for a while'), while the distractors share none, so the copy-match still finds the answer.");
count("r.shapeB-hopeful-two-defensible", "critical", shapeB.filter(q => others(q).some(o => /imagine it working out/.test(o)) && /(reckless to hope|picture the outcome they wanted|believe, just for the evening, that it would work out|point somewhere good)/.test(P(q))), "Hopeful two-defensible.");
count("r.shapeB-lightness-relief-ambiguous", "major", R.filter(q => /lightness in the room/.test(P(q)) && others(q).some(o => /weight lift|^relieved$/.test(o))), "Lightness/relief ambiguity.");
const argMI = R.filter(q => q.topic === "main-idea" && /offers two kinds of evidence that/.test((q.options || []).join(" ")));
const PLURAL_CAUSE = /(summers|spots|winters|bumblebees|programs|families|trees|wells|prices|rents|temperatures|springs|cycles|deer|trucks|visitors|snails|cars)\b[^,]*? explains/;
count("r.argMainIdea-plural-explains", "minor", argMI.filter(q => (q.options || []).some(o => PLURAL_CAUSE.test(o))), "Plural cause with 'explains'.");
const ct = R.filter(q => /^Text 1/.test(P(q)));
count("r.crosstext-agreement", "minor", ct.concat(argMI).filter(q => /(Deer browsing on the young trees are|deer browsing on the young trees explain |deer eating the flower buds seem|deer eating the flower buds explain |The blooms has|the work in which many dialect words are used (is|explains|mattered|seems))/.test(P(q) + " " + (q.options || []).join(" "))),
  "Agreement or punctuation errors left by the plural-cause rewrite ('deer browsing ... explain', 'the work in which many dialect words are used explains' with no comma).");
count("r.crosstext-its-no-antecedent", "minor", ct.filter(q => /mattered (in|near|on) its |explain the slowdown in its /.test(P(q))), "'its' has no antecedent in Text 2.");
count("r.crosstext-odd-scope", "minor", ct.filter(q => /(when the dimming is strongest|drier soil mattered in the wettest years|explains the drop in seed production in the wettest years|growing population mattered on weekday evenings|mattered during the summer months)/.test(P(q) + " " + (q.options || []).join(" "))), "Scope that contradicts or restates the cause.");
const hyp = R.filter(q => /hypothes/.test(P(q)) && /Which finding, if true/.test(q.question));
count("r.hyp-study-in-study", "minor", hyp.filter(q => /in a fictional study in the/.test(P(q))), "'a study ... in a fictional study'.");
count("r.hyp-lustrel-repeat", "minor", hyp.filter(q => /batches of a fictional paint called Lustrel that are mixed/.test(P(q))), "Lustrel repeat.");
count("r.hyp-1-meters", "minor", R.filter(q => /\b1 meters\b/.test((q.options || []).join(" "))), "'1 meters per year'.");
count("r.hyp-counterintuitive", "minor", hyp.filter(q => /use screens less in the hour before bed fall asleep more slowly|hear more stories told aloud use shorter sentences|more native plants attract fewer species|more earthworms drain more slowly|grow more kinds of crops go hungry more often|read more product reviews return more|more often develop leaf disease more often|more hours of light produce less fruit|shaded parts of the reef grow faster/.test(P(q))),
  "Hypothesis frames that ask students to support a counterintuitive claim ('teenagers who use screens less ... fall asleep more slowly'). Logically sound, but the polarity flip is the whole difficulty; fine in moderation, here it is about half the frames.");
const FN = "Odile Hedda Desmond Fenna Matteo Priya Saskia Talia Bram Kwame Lucia Ines Noemi Teodor Corin Arjun Kenji Yara Aiyana Liesel Ravi Oren Rafael Selin Emeka Mara Tobias Joaquin Anouk Ilka Silas".split(" ");
const fnRe = new RegExp("\\b(" + FN.join("|") + ") ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\\b", "g");
count("r.study-surname-collision", "major", R.filter(q => { const sur = {}; for (const m of P(q).matchAll(fnRe)) (sur[m[2]] = sur[m[2]] || new Set()).add(m[1]); return Object.values(sur).some(x => x.size > 1); }), "Surname collision.");
count("r.shapeB-worse-outcome", "minor", R.filter(q => /prepared for the worse outcome/.test(P(q))), "'worse outcome'.");
count("r.criticTone-exhibit-forgettable", "minor", R.filter(q => /fictional exhibit/.test(P(q)) && /best moments are forgettable/.test(P(q))), "Exhibit 'best moments'.");
// Study passages (both study generators): fingerprint = first sentence with names masked.
const studyQ = R.filter(q => /^(Which choice best describes the (function|overall structure)|According to the text|Which choice most logically completes|Which choice best states the main idea|As used in the text)/.test(q.question) && P(q).length > 350 && /fictional/.test(P(q)) && !/^Text 1/.test(P(q)));
const fp = p => p.split(/(?<=\.)\s/)[0].replace(fnRe, "N").replace(NAME, "N");
const stScen = scen(studyQ, fp);
const reused = Object.values(stScen).filter(v => v.length >= 6);
count("r.study-passage-reuse", "minor", reused.flat(), `Study-style passages: ${reused.length} scenarios used 6-${Math.max(...reused.map(v => v.length))} times each (researcher's name changes, the text does not).`);
count("r.study-first-sentence-anaphora-cue", "minor", R.filter(q => /function of the first sentence/.test(q.question) && others(q).some(o => /(that question|that result|that solution)\b/.test(o))),
  "'Function of the first sentence' items: distractors such as 'It describes how X gathered evidence to answer that question' point back to something earlier, which a first sentence cannot do.");
count("r.study-inference-dangling-reference", "major", R.filter(q => /most logically completes/.test(q.question) && (/(\w+)'s (explanation|conclusion|argument) (implies|suggests)/.test(P(q)) && !/(argues|concludes|suggests that|explains)/.test(P(q).split(/(?<=\.)\s/).slice(0, -1).join(" ")) || /before Grey paid for the new building/.test(P(q)) && !/new building years later/.test(P(q)))),
  "Inference completions whose lead refers to a sentence the variant removed ('Halvorsen's explanation implies ...' with no explanation in the text; 'the years before Grey paid for the new building' with no building in the text).");
count("r.study-inference-circular-explanation", "minor", R.filter(q => /most logically completes/.test(q.question) && /^The first three sentences lead to this completion/.test(q.explanation || "")),
  "Explanation restates the key ('The first three sentences lead to this completion: X') without saying why it follows or why the others fail.");
const fake = ["rd334ef14f2", "rc4a49bde52", "r3c80e4ef7e"];
count("r.false-or-unverifiable-real-world-claim", "major", R.filter(q => fake.includes(q.id) || /in a way that would be at home in a contemporary cookbook|curator at the Museum of Modern Art/.test(P(q))), "Round-2 false/unverifiable passages.");
count("r.vonNeumann-outside-knowledge", "critical", R.filter(q => /von Neumann/.test(P(q)) && /trains meet/.test(key(q))),
  "Key requires solving the puzzle (outside knowledge); 'von Neumann did not know the elegant shortcut' is the literal reading of his reply.");
count("r.vocab-word-for-phrase", "minor", R.filter(q => /what does the word "[^"]+ [^"]+"/.test(q.question)), "Vocabulary stem says 'the word' for a two-word phrase ('crowded out', 'soak up').");

// ================= MATH =================
count("m.x2-equals-4-equivalent-choices", "critical", M.filter(q => /Solve:\s+x² = 4$/.test(q.question) && has(q, "x = 2") && has(q, "x = 2 only")), "x² = 4 equivalent choices.");
count("m.number-prime-order", "minor", M.filter(q => /rolling a number (prime|even|odd)\?/.test(q.question)), "'a number prime'.");
count("m.survey-in-survey", "minor", M.filter(q => /in a fictional town survey/.test(q.question)), "survey-in-survey.");
count("m.caret-exponent", "minor", M.filter(q => /\^/.test(q.question + " " + (q.options || []).join(" "))), "Raw caret exponent.");
count("m.negative-exponent-unparenthesized", "minor", M.filter(q => /\^-\d/.test(q.question + " " + (q.options || []).join(" "))), "'3^-1'.");
count("m.hist-1-pets", "minor", M.filter(q => /at (least|most) 1 (pets|siblings|days|goals|books)\b/.test(q.question)), "'at least 1 pets'.");
count("m.raw-float-option", "minor", M.filter(q => (q.options || []).some(o => /\d\.\d{5,}/.test(o))), "Unrounded decimal as a choice ('5.833333').");
count("m.sum-roots-degenerate", "minor", M.filter(q => /sum of the roots of\s+\d*x² = 0\?/.test(q.question)), "'sum of the roots of 3x² = 0' (one double root).");
count("m.explanation-omits-key", "minor", M.filter(q => ["m3ff9634331", "maeadae4b79"].includes(q.id)), "Explanation never states the keyed fraction.");
// Scatter association: key is always linear; flag where a quadratic explains much more of the variance.
function fitStats(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const my = mean(ys), sst = ys.reduce((s, y) => s + (y - my) ** 2, 0);
  const mx = mean(xs), sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const b1 = sxy / sxx, b0 = my - b1 * mx; const sse1 = xs.reduce((s, x, i) => s + (ys[i] - b0 - b1 * x) ** 2, 0);
  // quadratic by normal equations
  const S = k => xs.reduce((s, x) => s + x ** k, 0), T = k => xs.reduce((s, x, i) => s + x ** k * ys[i], 0);
  const A = [[n, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], B = [T(0), T(1), T(2)];
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det3(A), c = [0, 1, 2].map(j => det3(A.map((row, i) => row.map((v, k) => k === j ? B[i] : v))) / D);
  const sse2 = xs.reduce((s, x, i) => s + (ys[i] - c[0] - c[1] * x - c[2] * x * x) ** 2, 0);
  return { r2lin: 1 - sse1 / sst, r2quad: 1 - sse2 / sst, gain: (sse1 - sse2) / sst };
}
const assoc = M.filter(q => /best describes the association/.test(q.question) && q.fig && q.fig.type === "scatter");
const amb = assoc.filter(q => fitStats(q.fig.pts).gain >= 0.08);
count("m.scatter-assoc-ambiguous", "critical", amb,
  `Association items (key always 'linear'): in ${amb.length} of ${assoc.length} a quadratic explains 8+ percentage points more of the variance than a line, so 'A curved, nonlinear association' is defensible from the picture. Calibration: both blind passes chose 'curved' on the two sampled items above the cut (gains 0.17 and 0.11) and 'linear' on all 11 sampled items below it (gains 0.04 or less).`);

// ================= NEW-4: re-audit 4 counters =================
// Transitions: contrast frame whose middle sentence explains the outcome.
const planned = tr.filter(q => /They planned every step carefully\. ______, the work was finished in just two days/.test(P(q)));
count("tr.planned-carefully-cause-distractor", "critical", planned.filter(q => others(q).some(o => CAUSE.includes(o))),
  "Two defensible answers: 'expected the project to take at least a week. They planned every step carefully. ______, the work was finished in just two days.' The keyed contrast word answers the expectation, but a cause word ('As a result', 'For this reason', 'Thus') answers the sentence right before the blank: careful planning explains the fast finish.");
count("tr.planned-carefully-concessive-key", "major", planned.filter(q => !others(q).some(o => CAUSE.includes(o)) && ["Still", "Nevertheless", "Even so"].includes(key(q))),
  "Weak key: a concessive word ('Still', 'Nevertheless', 'Even so') right after 'They planned every step carefully' says the fast finish happened despite the planning, which is illogical.");
// Fix check (bank fix round 4): the same frame without the planning sentence
// offers no cause word and keys "However" or "In contrast".
const week = tr.filter(q => /expected the .+ to take at least a week\. ______, the work was finished in just two days/.test(P(q)));
count("tr.expected-week-cause-or-concessive", "major", week.filter(q => others(q).some(o => CAUSE.includes(o)) || !["However", "In contrast"].includes(key(q))),
  `Week-long project frame after the fix (${week.length} items): a cause word among the choices, or a key other than 'However' / 'In contrast'.`);
// Negative clue frames: a pool distractor that also fits the clue (none expected).
const ARG = { tedious: ["monotonous"], monotonous: ["tedious"], trivial: ["superfluous", "frivolous"], superfluous: ["trivial", "tedious"], frivolous: ["trivial"],
  belligerent: ["abrasive", "hostile"], abrasive: ["callous", "belligerent"], callous: ["abrasive"], impulsive: ["erratic"], erratic: ["impulsive"], pretentious: [], obstinate: [], duplicitous: [], arduous: ["tedious"], lethargic: [] };
count("wc.neg-clue-arguable-distractor", "critical", wc.filter(q => NEG.has(key(q)) && others(q).some(o => (ARG[key(q)] || []).includes(o))),
  "A negative distractor that also fits the clue (tedious/monotonous, trivial/superfluous, abrasive/callous, impulsive/erratic).");
// Shape B detail: guessed/heard pair.
const sbq = shapeBq => shapeBq;
count("r.shapeB-guessed-heard-overlap", "major", R.filter(q => /^According to the passage, [A-Z][a-z]+$/.test(q.question) && /had already guessed the answer before it was said aloud/.test(P(q)) && q.options.includes("had heard the same explanation before") && /kind of moment that had happened before|simply repeated themselves/.test(P(q))),
  "Arguable second answer: the passage says the moment 'had happened before' (or 'simply repeated' itself), which partly supports the distractor 'had heard the same explanation before', while the key 'knew what would be said before hearing it' overstates 'had already guessed'.");
count("r.shapeB-laugh-later-contradiction", "minor", R.filter(q => /laugh about later — later, not yet/.test(P(q)) && /laugh along with everyone else|joke at their own expense|laughed it off/.test(P(q))),
  "Shape B embarrassed vignette: the middle line says the character will laugh 'later, not yet', and the opener or closing has the character laughing now.");
count("r.shapeB-photo-book-no-antecedent", "minor", R.filter(q => /kept the photograph out a little longer|closed the book gently/.test(P(q)) && !/found the old photograph tucked inside a book/.test(P(q))),
  "Shape B wistful vignette: the closing mentions 'the photograph' or 'the book' when the opener never introduced one.");
count("r.criticTone-unreserved-vs-strengths-weaknesses", "minor", R.filter(q => /writes about its strengths and weaknesses/.test(P(q)) && /without reservation/.test(P(q))),
  "Critic-tone lead says the review covers 'strengths and weaknesses', then that the critic praises 'without reservation'.");
count("r.crosstext-blooms-it", "minor", R.filter(q => /attributes the blooms mainly to .*noting that it began/.test(P(q)) || (q.options || []).some(o => /the blooms are smaller than .* and needs no explanation|treats the blooms as real, while .* doubts that it happened/.test(o))),
  "Agreement: 'the blooms' referred to as 'it' ('noting that it began', 'needs no explanation', 'doubts that it happened').");
count("w.weather-indoor-activity", "minor", W.filter(q => /the weather rarely cooperated/.test(P(q)) && (q.options || []).some(o => /wanted to (code|study|write|cook|paint|sketch|debate|practice|rehearse|build|perform|compete|volunteer|work) every day/.test(o))),
  "'Although X wanted to code/study/cook every day, the weather rarely cooperated': the activity does not depend on the weather.");
count("w.proposal-frame-exposure", "minor", W.filter(q => /finished the proposal ______ \w+ reviewed it that afternoon/.test(P(q))),
  "One sentence frame ('X finished the proposal ______ Y reviewed it that afternoon') with only the names changed.");
count("tr.noun-mismatch", "minor", tr.filter(q => /began the survey report by sketching a design|began the (website|history exhibit) by sketching a design on paper\. ______, \w+ built a small model out of cardboard|researchers at the center lost power .* postpone the (parade|tournament|field day|festival)/.test(P(q))),
  "Random slot fill: a survey report begun by sketching a design and modelled in cardboard; researchers who postpone a parade or tournament.");
const assocs = M.filter(q => /best describes the association/.test(q.question) && q.fig && q.fig.type === "scatter");
function cubicGain(pts) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const fit = (deg) => { const n = deg + 1; const A = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => xs.reduce((s, x) => s + x ** (i + j), 0))); const B = [...Array(n)].map((_, i) => xs.reduce((s, x, k) => s + x ** i * ys[k], 0)); for (let i = 0; i < n; i++) { let p = i; for (let r2 = i + 1; r2 < n; r2++) if (Math.abs(A[r2][i]) > Math.abs(A[p][i])) p = r2; [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]]; for (let r2 = i + 1; r2 < n; r2++) { const f = A[r2][i] / A[i][i]; for (let c = i; c < n; c++) A[r2][c] -= f * A[i][c]; B[r2] -= f * B[i]; } } const c = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = B[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * c[j]; c[i] = s / A[i][i]; } return xs.reduce((s, x, k) => s + (ys[k] - c.reduce((t, cc, j) => t + cc * x ** j, 0)) ** 2, 0); }; const my = ys.reduce((a, b) => a + b) / ys.length, sst = ys.reduce((s, y) => s + (y - my) ** 2, 0); return (fit(1) - fit(3)) / sst; }
count("m.scatter-assoc-s-shape", "minor", assocs.filter(q => cubicGain(q.fig.pts) >= 0.10),
  "Association items that pass the quadratic test but bend in an S (a cubic fit explains 10+ points more variance than the line). Both blind passes still read them as linear, so not a key fault; watch item.");

// Math: "x% of members do A, and y% of those also do B. What percent of all the members do B?" (B is not limited to the A group).
count("m.percent-subgroup-question-ambiguous", "major", M.filter(q => /of those members also use .*What percent of all the members use the/.test(q.question) || /of those (\w+ )?also .*What percent of all the \w+ (use|do|have|own|take)\b(?! .* who)/.test(q.question)),
  "Ambiguous stem: 'x% check out books online, and y% of those members also use the music service. What percent of all the members use the music service?' Members outside the first group may also use the service, so the asked-for percent is unknown; the key (x*y%) answers 'check out books online and use the music service'.");
// Reading textual evidence: worry claim with the impatient-train quotation as a distractor.
count("r.textev-worry-impatience-near-fit", "minor", R.filter(q => /easily gripped by worry|always anxious|prone to worry/.test(P(q)) && (q.options || []).some(o => /Is the train still not here\?/.test(o))),
  "Near-fit distractor: for 'someone easily gripped by worry', the impatient 'Is the train still not here?' quotation (asked three times, pacing) also reads as anxiety. The key is clearly better, but the distractor is not clearly wrong.");

for (const [k, v] of Object.entries(res)) console.log(String(v.n).padStart(5), v.severity.padEnd(8), k, "e.g.", v.ids.slice(0, 3).join(" "));
if (outF) fs.writeFileSync(outF, JSON.stringify(res, null, 1));
module.exports = { fitStats };
