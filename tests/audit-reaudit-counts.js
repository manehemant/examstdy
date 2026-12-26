#!/usr/bin/env node
/*
 * Content re-audit (2026-10-25): bank-wide counts for every template fault
 * found while reviewing the sample. Read-only over the bank (via audit-lib).
 *
 *   node tests/audit-reaudit-counts.js [--json OUT]
 *
 * Each counter prints its total and up to 3 example ids; --json writes
 * { counter: { severity, n, ids: [...] } } for the scorecard builder.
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
const res = {};
function count(name, severity, list, note) {
  res[name] = { severity, n: list.length, note, ids: list.map(q => q.id) };
}

// ---------- WRITING ----------
const wc = W.filter(q => /logical and precise word/.test(q.question));
const NEG_FRAMES = [/disappointingly ______\./, /and quickly lost interest\./, /manner made the meeting uncomfortable/, /grew drowsy\./];
const POS_FRAMES = [/set a new standard/, /methods impressed everyone at/, /praised the .* for a ______ attitude/, /approach to .* writing earned/, /made everyone in the room feel welcomed/];
count("wc.pragmatic-vs-idealistic", "critical", wc.filter(q => key(q) === "pragmatic" && has(q, "idealistic")),
  "Praise frame with no context clue: an idealistic attitude can also be praised.");
count("wc.innovative-vs-conventional", "critical", wc.filter(q => key(q) === "innovative" && has(q, "conventional") && !/set a new standard/.test(q.passage || "")),
  "Praise frame with no context clue: conventional methods can also impress or earn respect (the 'set a new standard' frame is excluded: it rules conventional out).");
const negFrame = wc.filter(q => NEG_FRAMES.some(r => r.test(q.passage || "")));
const posFrame = wc.filter(q => POS_FRAMES.some(r => r.test(q.passage || "")));
count("wc.odd-one-out.negative-frames", "major", negFrame,
  "Bare negative frame: the three distractors are near-synonyms of one another, so the answer is the only word of opposite sentiment.");
count("wc.odd-one-out.positive-frames", "major", posFrame,
  "Bare praise frame: same odd-one-out cue, mirrored.");
count("wc.approach-to-X-writing", "minor", wc.filter(q => /approach to (sketch|recipe|map|blueprint|sculpture|painting|prototype|invention|schedule|spreadsheet|algorithm|itinerary|portfolio|design|experiment|melody) writing/.test(q.passage || "")),
  "'approach to <noun> writing' where the noun is not something one writes.");
count("wc.attitude-toward-every-new-X", "minor", wc.filter(q => /attitude toward every new/.test(q.passage || "")),
  "'praised ... for a ___ attitude toward every new <document>' is unidiomatic for most nouns used.");

const conv = W.filter(q => /conventions of Standard English/.test(q.question));
count("conv.performed-well-vs-best", "critical", conv.filter(q => /performed ______ on the final exam/.test(q.passage || "") && has(q, "best")),
  "'X performed best on the final exam' is grammatical; two defensible answers.");
count("conv.except-vs-excepting", "major", conv.filter(q => /attended the ceremony ______ one/.test(q.passage || "") && has(q, "excepting")),
  "'excepting' is a dictionary preposition meaning 'except'; borderline second answer.");
count("conv.between-for-six", "minor", conv.filter(q => /divided ______ the \d+ /.test(q.passage || "") && has(q, "between")),
  "Numeral in prose ('the 6 plumbers'); 'between' for more than two is accepted by most usage guides.");

const tr = W.filter(q => /logical transition/.test(q.question));
const CAUSE = ["Therefore", "As a result", "Consequently", "Thus", "Hence", "For this reason"];
count("tr.bridge-cause-distractor", "critical", tr.filter(q => /old bridge had been repaired several times/.test(q.passage || "") && others(q).some(o => CAUSE.includes(o))),
  "Repeated repairs can be read as the reason the bridge is unsafe; the causal distractor is defensible.");
count("tr.team-lost-cause-distractor", "major", tr.filter(q => /team lost its first five games/.test(q.passage || "") && others(q).some(o => CAUSE.includes(o))),
  "Players showing up early because they lost is a possible causal reading.");
const CONTRAST = ["However", "In contrast", "Nevertheless", "Still", "Even so", "On the other hand"];
count("tr.draft-weekend-contrast-distractor", "critical", tr.filter(q => /first draft of the .* in a single weekend/.test(q.passage || "") && others(q).some(o => CONTRAST.includes(o))),
  "A one-weekend draft versus two weeks of revising supports a contrast transition as well as the sequence key.");
count("tr.tested-X-outdoors", "minor", tr.filter(q => /tested the (bookshelf|kite|solar oven|birdhouse|model rocket|weather station) in the lab/.test(q.passage || "") && /bookshelf|birdhouse/.test(q.passage || "")),
  "Testing a bookshelf or birdhouse 'outdoors in real weather' after the lab is odd.");
count("tr.berries-for-carnivore", "major", tr.filter(q => /the berries it feeds on/.test(q.passage || "") && /(owl|crab|frog|skink)/.test(q.passage || "")),
  "A fictional owl, crab, frog or lizard 'feeds on berries'; also hawks hunting crabs in a valley.");
count("tr.still-still", "minor", tr.filter(q => /still felt/.test(q.passage || "") && key(q) === "Still"),
  "Key 'Still' fills a sentence that already says 'still felt': 'Still, X still felt'.");

// name/pronoun mismatch (writing, all topics)
const MALE = "Ben Eli Gabe Jamal Omar Rafi Tomas Vik Zane Aiden Caleb Ethan Hiro Jonah Liam Noah Pablo Reza Theo Amir Felix Hassan Jax Leo Nadir Tariq Boaz Dax Gideon Ivo Kenji Nikolai Paulo Ravi Tobias".split(" ");
const FEMALE = "Ana Carla Farah Hana Iris Lena Maya Nia Priya Uma Yui Brianna Diya Fatima Grace Ines Keiko Mara Olga Sofia Valentina Bianca Elena Ginny Isla Kavya Mina Opal Petra Simone Vera Aisha Camille Esme Freya Halima Jaya Malia Odessa Selin Winnie".split(" ");
const pron = W.filter(q => {
  const t = (q.passage || "") + " " + key(q);
  const names = [...new Set(t.match(/\b[A-Z][a-z]+\b/g) || [])].filter(n => MALE.includes(n) || FEMALE.includes(n));
  if (names.length !== 1) return false;
  const she = /\b(she|her|hers|herself)\b/.test(t), he = /\b(he|him|his|himself)\b/.test(t);
  return (MALE.includes(names[0]) && she && !he) || (FEMALE.includes(names[0]) && he && !she);
});
count("w.name-pronoun-mismatch", "major", pron, "A male-coded name with 'she/her' (or the reverse) in the same item; reads as an error to students.");
count("w.concession-she-template", "major", W.filter(q => /^\w+ studied for hours\. ______, she still felt unprepared/.test(q.passage || "")),
  "Old concession frame with a fixed 'she'; filed under structure; duplicates the new concession frame.");
count("w.concise-made-distractor", "minor", W.filter(q => (q.options || []).some(o => /, which was \w+, was by /.test(o))),
  "Distractor 'The X, which was designed, was by Y.' is not English; too easy to eliminate.");
count("w.an-before-18", "minor", W.concat(R, M).filter(q => /\bA (18|8|11|80)-year\b/.test((q.passage || "") + " " + q.question)),
  "'A 18-year study' (should be 'An').");
count("w.synthesis-implausible-place", "minor", W.filter(q => /Lighthouse is a lighthouse in (Utah|Arizona|Nevada|Iowa|Vermont|Montana)/.test(q.passage || "")),
  "Lighthouses placed in landlocked states.");
count("w.synthesis-singular-landmark", "minor", W.filter(q => /are both listed as a historic landmark/.test((q.passage || "") + (q.options || []).join(" "))),
  "'Both ... are listed as a historic landmark' (number agreement).");

// ---------- READING ----------
const shapeB = R.filter(q => /^According to the passage, [A-Z][a-z]+$/.test(q.question));
const verbatim = shapeB.filter(q => {
  const p = (q.passage || "").toLowerCase();
  return p.includes(key(q).toLowerCase()) && !others(q).some(o => p.includes(o.toLowerCase()));
});
count("r.shapeB-detail-verbatim-key", "major", verbatim, "Short-passage detail item: the key is the only choice copied from the passage.");
count("r.shapeB-hopeful-two-defensible", "critical", shapeB.filter(q => others(q).some(o => /imagine it working out/.test(o)) && /(reckless to hope|picture the outcome they wanted|believe, just for the evening, that it would work out|point somewhere good)/.test(q.passage || "")),
  "Hopeful detail item: the passage's hope language supports the distractor 'allowed themself to imagine it working out'.");
count("r.shapeB-lightness-relief-ambiguous", "major", R.filter(q => /^(The passage most strongly suggests that [A-Z][a-z]+|The tone of the passage is best described as)$/.test(q.question) && /lightness in the room/.test(q.passage || "") && others(q).some(o => /weight lift|^relieved$/.test(o))),
  "Hopeful passage whose middle line ('a lightness in the room that hadn't been there before') reads as relief; the relief distractor is arguable.");
const arg = R.slice(10741, 10805);
const PLURAL_CAUSE = /(summers|spots|winters|bumblebees|programs|families|trees|wells|prices|rents|temperatures|springs|cycles|deer|trucks|visitors|snails|cars)\b[^,]*? explains/;
count("r.argMainIdea-plural-explains", "minor", arg.filter(q => (q.options || []).some(o => PLURAL_CAUSE.test(o))),
  "Key or distractor pairs a plural cause with 'explains' (e.g. 'hotter summers ... explains').");
const ctAll = R.filter(q => /^Text 1/.test(q.passage || ""));
count("r.crosstext-agreement", "minor", ctAll.concat(arg).filter(q => /(Deer browsing on the young trees are|deer eating the flower buds seem|The blooms has|the work in which many dialect words are used (is|explains|mattered))/.test((q.passage || "") + " " + (q.options || []).join(" "))),
  "Agreement or punctuation errors left by the plural-cause rewrite.");
count("r.crosstext-its-no-antecedent", "minor", ctAll.filter(q => /mattered (in|near|on) its /.test(q.passage || "")),
  "'mattered in its oldest stands' / 'near its streams': 'its' has no antecedent in Text 2.");
count("r.crosstext-odd-scope", "minor", ctAll.filter(q => /(when the dimming is strongest|drier soil mattered in the wettest years|explains the drop in seed production in the wettest years|growing population mattered on weekday evenings)/.test(q.passage || "")),
  "Scope that contradicts or restates the cause.");
const hyp = R.slice(10805, 11685);
count("r.hyp-study-in-study", "minor", hyp.filter(q => /in a fictional study in the/.test(q.passage || "")), "'In a study of children in a fictional study in the village of Tarne'.");
count("r.hyp-lustrel-repeat", "minor", hyp.filter(q => /batches of a fictional paint called Lustrel that are mixed/.test(q.passage || "")), "'batches of a fictional paint called Lustrel' repeated in every clause and choice.");
count("r.hyp-1-meters", "minor", R.filter(q => /\b1 meters\b/.test((q.options || []).join(" "))), "'1 meters per year'.");
const study = R.slice(10214, 10549);
const FN = "Odile Hedda Desmond Fenna Matteo Priya Saskia Talia Bram Kwame Lucia Ines Noemi Teodor Corin Arjun Kenji Yara Aiyana Liesel Ravi Oren Rafael Selin Emeka Mara Tobias Joaquin Anouk Ilka Silas".split(" ");
const fnRe = new RegExp("\\b(" + FN.join("|") + ") ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\\b", "g");
count("r.study-surname-collision", "major", R.filter(q => {
  if (!q.passage) return false;
  const sur = {};
  for (const m of q.passage.matchAll(fnRe)) (sur[m[2]] = sur[m[2]] || new Set()).add(m[1]);
  return Object.values(sur).some(x => x.size > 1);
}), "Two different people in one passage share a surname, so 'Varga concludes' is ambiguous.");
const fake = ["rd334ef14f2", "rc4a49bde52", "r3c80e4ef7e"];
count("r.false-or-unverifiable-real-world-claim", "major", R.filter(q => fake.includes(q.id) || (q.passage && R.find(x => fake.includes(x.id) && x.passage === q.passage))),
  "Hand-written passages that state false or unverifiable facts about real history or a real institution (all items sharing those passages).");

count("r.shapeB-worse-outcome", "minor", R.filter(q => /prepared for the worse outcome/.test(q.passage || "")), "'prepared for the worse outcome' (should be 'worst').");
count("r.criticTone-exhibit-forgettable", "minor", R.slice(10549, 10741).filter(q => /fictional exhibit/.test(q.passage || "") && /best moments are forgettable/.test(q.passage || "")), "An exhibit's 'best moments are forgettable' (film/album wording reused for exhibits).");
const scen = {};
for (const q of study) {
  let p = q.passage || "";
  const m = fnRe.exec(p); fnRe.lastIndex = 0;
  if (m) p = p.split(m[0]).join("N").split(m[2]).join("N");
  p = p.replace(/(If N is right|Because|The text suggests|To find out|The findings suggest|These results|If N is correct|N's (conclusion|explanation|findings|argument))[\s\S]*$/, "").split(". ").slice(0, 3).join(". ");
  (scen[p] = scen[p] || []).push(q);
}
const reused = Object.values(scen).filter(v => v.length > 1);
count("r.study-passage-reuse", "minor", reused.flat(), `Study passages: ${reused.length} scenarios reused ${Math.min(...reused.map(v => v.length))}-${Math.max(...reused.map(v => v.length))} times each, only the researcher's name changed.`);
// ---------- MATH ----------
count("m.x2-equals-4-equivalent-choices", "critical", M.filter(q => /Solve:\s+x² = 4$/.test(q.question) && (q.options || []).includes("x = 2") && (q.options || []).includes("x = 2 only")),
  "'x = 2' and 'x = 2 only' are equivalent wrong choices; 'x = 2' is also arguably half-right.");
count("m.number-prime-order", "minor", M.filter(q => /rolling a number (prime|even|odd)\?/.test(q.question)), "'rolling a number prime' (should be 'a prime number').");
count("m.survey-in-survey", "minor", M.filter(q => /in a fictional town survey/.test(q.question)), "'a survey of 164 voters in a fictional town survey'.");

count("m.caret-exponent", "minor", M.filter(q => /\^/.test(q.question + " " + (q.options || []).join(" "))), "Exponent shown as a raw caret ('7^10'), not a superscript.");
count("m.negative-exponent-unparenthesized", "minor", M.filter(q => /\^-\d/.test(q.question + " " + (q.options || []).join(" "))), "'3^-1' style negative exponent without parentheses or a superscript.");
// ---------- print ----------
for (const [k, v] of Object.entries(res)) console.log(String(v.n).padStart(5), v.severity.padEnd(8), k, "e.g.", v.ids.slice(0, 3).join(" "));
if (outF) fs.writeFileSync(outF, JSON.stringify(res, null, 1));
