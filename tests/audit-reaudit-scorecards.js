#!/usr/bin/env node
/*
 * Content re-audit (2026-10-25): scorecards, review queue and 2% spot check
 * for the re-audit sample (tests/audit-reaudit-sample.js).
 *
 * Inputs: the sample, the two blind-solve gradings (tests/audit-sample.js
 * grade --json), and the whole-bank template counters
 * (tests/audit-reaudit-counts.js --json). Template faults come from those
 * counters; single-item findings from the item-by-item review are in ITEM;
 * toughness is the reviewer's rank per template family (tough()).
 *
 *   node tests/audit-reaudit-scorecards.js --sample S --g1r .. --g1w .. --g1m .. \
 *        --g2r .. --g2w .. --g2m .. --counts C --out PREFIX --seed N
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
const genOf = new Map(sample.items.map(i => [i.id, i.gen]));
const P = (q) => q.passage || "";
const KEY = (q) => q.spr ? q.answers.join(" | ") : q.options[q.correct];

// Counter -> scorecard category, short label and fix (severity comes from the counter)
const RULES = {
  "wc.pragmatic-vs-idealistic": ["key", "Two defensible answers: an 'idealistic' attitude can also be praised; the frame has no clue that rules it out.", "Drop 'idealistic' from the pragmatic distractor set, or add a clue ('praised ... for a ___ attitude: she always asked what a plan would cost')."],
  "wc.innovative-vs-conventional": ["key", "Two defensible answers: 'conventional' methods can also impress or earn respect.", "Drop 'conventional' from the innovative set outside the 'set a new standard' frame, or add a clue that requires novelty."],
  "wc.odd-one-out.negative-frames": ["choices", "Giveaway: the three distractors are near-synonyms of one another, so the key is the only word of opposite sentiment.", "Use distractors of the same sentiment as the key that fail on precision (e.g. for 'tedious': 'lengthy', 'serious', 'quiet')."],
  "wc.odd-one-out.positive-frames": ["choices", "Giveaway: the three distractors are synonyms of one another (all negative), so the key is the only positive word.", "Mix sentiment and precision distractors."],
  "wc.approach-to-X-writing": ["wording", "'approach to <noun> writing' with a noun that is not written (sketch, recipe, map ...).", "Restrict the noun to written forms or drop 'writing'."],
  "wc.attitude-toward-every-new-X": ["wording", "'a ___ attitude toward every new anthology/letter/algorithm' is unidiomatic.", "Use 'every new assignment/project' or a noun that fits the profession."],
  "conv.performed-well-vs-best": ["key", "Two defensible answers: 'X performed best on the final exam' is grammatical.", "Replace 'best' with a clearly wrong form ('goodly', 'more good') or add a comparison that rules it out."],
  "conv.except-vs-excepting": ["key", "'excepting' is a standard preposition meaning 'except'; borderline second answer.", "Replace 'excepting' with 'excepted'."],
  "conv.between-for-six": ["wording", "Numeral in prose ('the 6 plumbers'); 'between' for more than two is accepted by most usage guides.", "Spell out the number; keep 'among' but make the second-best choice clearly wrong."],
  "tr.bridge-cause-distractor": ["key", "Two defensible answers: repeated repairs can be the reason the bridge is unsafe, so 'Therefore / As a result / Consequently' also works.", "Rewrite the premise so it argues for safety ('had just been fully rebuilt'), or drop causal distractors."],
  "tr.team-lost-cause-distractor": ["key", "Borderline causal reading: players come early because they keep losing.", "Drop causal distractors from this frame."],
  "tr.draft-weekend-contrast-distractor": ["key", "Two defensible answers: a one-weekend draft versus two weeks of revising supports 'However / Still / Nevertheless' as well as the sequence key.", "Remove contrast words from the distractors of sequence frames."],
  "tr.tested-X-outdoors": ["wording", "A bookshelf or birdhouse tested 'outdoors in real weather' after the lab is odd.", "Limit the noun to devices that are tested outdoors."],
  "tr.berries-for-carnivore": ["wording", "Implausible biology: a fictional owl, crab, frog or lizard 'feeds on berries'; hawks hunting crabs in a valley.", "Give each animal a food it plausibly eats (insects, fish, mice) or use only herbivores."],
  "tr.still-still": ["wording", "'Still, X still felt unprepared'.", "Drop 'still' from the sentence when the key is 'Still'."],
  "w.name-pronoun-mismatch": ["wording", "Name and pronoun disagree (a male-coded name with 'she/her', or the reverse).", "Use 'they' or draw the pronoun from the name list."],
  "w.concession-she-template": ["wording", "Old concession frame with a fixed 'she' for any name, filed under structure, duplicating the new transitions frame.", "Retire it (the new concession generator covers the skill) or fix the pronoun and re-tag as transitions."],
  "w.concise-made-distractor": ["choices", "Distractor 'The X, which was designed, was by Y.' is not English and is eliminated at a glance.", "Replace with a grammatical wordy version."],
  "w.an-before-18": ["wording", "'A 18-year study' (should be 'An').", "Choose the article from the spoken number."],
  "w.synthesis-implausible-place": ["wording", "Lighthouses placed in landlocked states.", "Limit lighthouses to coastal or Great Lakes states."],
  "w.synthesis-singular-landmark": ["wording", "'Both ... are listed as a historic landmark'.", "'listed as historic landmarks'."],
  "r.shapeB-detail-verbatim-key": ["choices", "Giveaway: the key is the only choice copied from the passage.", "Paraphrase the key, or copy distractor wording from the passage too."],
  "r.shapeB-hopeful-two-defensible": ["key", "Two defensible answers: the passage's hope language ('picture the outcome they wanted', 'reckless to hope') supports the distractor 'allowed themself to imagine it working out'.", "Never draw that fact as a distractor when the passage has a hope line."],
  "r.shapeB-lightness-relief-ambiguous": ["choices", "Ambiguous: 'a lightness in the room that hadn't been there before' reads as relief, so the relief choice is arguable.", "Move that line to the relief emotion or drop it from hopeful."],
  "r.argMainIdea-plural-explains": ["wording", "Plural cause with 'explains' in a choice.", "Inflect the verb from the cause's number."],
  "r.crosstext-agreement": ["wording", "Agreement or punctuation error left by the plural-cause rewrite.", "Fix the inflection and close the appositive with a comma."],
  "r.crosstext-its-no-antecedent": ["wording", "'its' has no antecedent in Text 2.", "Name the place ('the forest's oldest stands')."],
  "r.crosstext-odd-scope": ["wording", "Scope that contradicts or restates the cause.", "Exclude scopes that clash with the cause."],
  "r.hyp-study-in-study": ["wording", "'In a study of children in a fictional study in the village of Tarne'.", "Use the place, not 'a fictional study', in the location slot."],
  "r.hyp-lustrel-repeat": ["wording", "'batches of a fictional paint called Lustrel' repeated in every clause and choice.", "Introduce the paint once, then say 'batches'."],
  "r.hyp-1-meters": ["wording", "'1 meters per year'.", "Singularize the unit for 1."],
  "r.study-surname-collision": ["wording", "The conservator and the painter share a surname, so 'Varga concludes' is ambiguous.", "Exclude the subject's surname from the researcher name draw."],
  "r.false-or-unverifiable-real-world-claim": ["wording", "Passage states a false or unverifiable fact about real history or a real institution.", "Rewrite to match the record or make the subject fictional."],
  "r.shapeB-worse-outcome": ["wording", "'prepared for the worse outcome'.", "'the worst outcome'."],
  "r.criticTone-exhibit-forgettable": ["wording", "An exhibit's 'best moments are forgettable'.", "Use an exhibit-appropriate weakness."],
  "r.study-passage-reuse": ["originality", "Same study scenario reused for 6-9 items with only the researcher's name changed.", "Make sure a student never sees two of these in one session, or vary the scenario details."],
  "m.x2-equals-4-equivalent-choices": ["choices", "'x = 2' and 'x = 2 only' are equivalent wrong choices.", "Skip the k/2 distractor when k = 4."],
  "m.number-prime-order": ["wording", "'rolling a number prime'.", "'rolling a prime number'."],
  "m.survey-in-survey": ["wording", "'a survey of 164 voters in a fictional town survey'.", "Use the table title without 'survey'."],
  "m.caret-exponent": ["wording", "Exponent shown as a raw caret ('7^10').", "Render ^n as a superscript."],
  "m.negative-exponent-unparenthesized": ["wording", "Negative exponent shown as '3^-1'.", "Render as a superscript."],
};
const SETS = {};
for (const [k, v] of Object.entries(counts)) SETS[k] = new Set(v.ids);

// Single-item findings from the review
const ITEM = {
  rd334ef14f2: [["wording", "major", "False fact: Mesopotamian recipe tablets (c. 1750 BCE) are terse lists; they do not give quantities and methods 'in a way that would be at home in a contemporary cookbook'. The key rests on this claim.", "Rewrite to match the record (ingredients listed, few quantities, steps assumed) and re-key."]],
  rc4a49bde52: [["wording", "major", "False history: map interiors went from speculative features (16th-17th c.) to honest blanks (18th c., d'Anville), not 'for centuries blank, later filled with guesses'.", "Reverse the chronology or make the mapmakers fictional."]],
  r3c80e4ef7e: [["wording", "major", "Unverifiable quotation attributed to an unnamed Museum of Modern Art curator 'in the archives' about Dorothea Lange.", "Drop the attribution or use a verifiable, cited source."]],
  r60b49ea451: [["wording", "major", "Same Lange passage: unverifiable MoMA attribution.", "As above."]],
  r56e6d54975: [["wording", "minor", "Yellowstone trophic-cascade claims (elk leaving valleys, stream shape changing) are contested in the literature but stated as fact.", "Hedge ('some ecologists argue')."]],
  r301077a986: [["wording", "minor", "Same Yellowstone passage: contested claims stated as fact.", "Hedge."]],
  r9957e969cb: [["choices", "major", "'Grey's name was attached to it': 'assigned' is arguable next to the key 'linked'.", "Replace 'assigned' with a clearly wrong sense ('fastened' is already there; use 'devoted' only)."]],
  r54e4e2c5d7: [["skill", "minor", "'the path snaked upward is an example of' tests figurative language, not vocabulary.", "Re-tag as craft/figurative language."]],
  r934dc3fd39: [["wording", "minor", "Inference copy omits the conclusion sentence its lead refers to ('Haddad's conclusion suggests').", "Restore the conclusion sentence."]],
  rc28fdce87c: [["wording", "minor", "'in neighborhoods where the data center's lines didn't reach, electricity use stayed flat' is illogical support for a town-wide rise caused by one data center.", "Use a support that fits a single large consumer (e.g. the rise matches the center's metered load)."]],
  re200863f9d: [["choices", "minor", "Distractor 'laughed it off while their ears were still red' is partly supported by 'made a small joke at their own expense'.", "Avoid drawing the laughed-it-off fact with the joke closing."]],
  rb2fdde3783: [["key", "minor", "'It had taken longer than expected, and it showed' gives weak support for satisfaction.", "Pair with a clearer middle line."]],
  r95bbe123a8: [["wording", "minor", "'stood out for its high ridership' with 900 against 800: weak claim.", "Generate a wider gap for 'stood out'."]],
  w3cd5217596: [["key", "minor", "'After finishing the report Nia left the office' (no comma) is acceptable in short introductory phrases.", "Lengthen the introductory phrase so the comma is required."]],
  wbdbea7c16d: [["key", "minor", "Same frame: the no-comma choice is acceptable.", "As above."]],
  wabc5cffd91: [["key", "minor", "Same frame: the no-comma choice is acceptable.", "As above."]],
  m3ff9634331: [["explanation", "minor", "Explanation '26 red cards out of 52.' never states the keyed 1/2.", "End with '26/52 = 1/2'."]],
  maeadae4b79: [["explanation", "minor", "Explanation '13 hearts out of 52.' never states the keyed 1/4.", "End with '13/52 = 1/4'."]],
};
// Reviewer slips in pass 1 (checked: items correct)
const SLIP = new Set(["w60ec78c012", "wa7f9aac549", "w22f3ad6a9a", "wbac7a6b0b2"]);

// ── Toughness 1-5 (reviewer's rank per template family) ──
const shapeA = (q) => /has undergone a notable change over the past/.test(P(q));
const shapeC = (q) => /began, most historians agree, in /.test(P(q));
const shapeB = (q) => q.section === "reading" && !shapeA(q) && !shapeC(q) && ["tone", "inference", "detail"].includes(q.topic) && (P(q).split(/(?<=[.!?])\s/).length <= 3) && !/[0-9]/.test(P(q));
function tough(q) {
  const g = genOf.get(q.id), t = q.topic, Q = q.question;
  switch (g) {
    case "studyPassage":
      if (/^According to the text/.test(Q)) return 1;
      if (/most logically completes/.test(Q)) return 3;
      if (/overall structure/.test(Q)) return 2;
      return 2;
    case "wordInContext": return 2;
    case "criticTone": return /wholeheartedly|thoroughly/.test(KEY(q)) ? 1 : 2;
    case "argumentMainIdea": return 2;
    case "hypothesisData": return 2;
    case "quantEvidence": return /catching up/.test(P(q)) ? 3 : 2;
    case "negativeWordChoice": return 1;
    case "alongWith": return 2;
    case "concise": return 1;
    case "concession": return 1;
    case "fictionalAnimal": return 2;
    case "hardAgreement": return /^(Beneath|At the center|Among|Only|Every one|Each of|One of)/.test(P(q)) || /, which|, whose| that the | who /.test(P(q)) ? 3 : 2;
    case "hardWordChoice": return /Far from|Though|Although|Even after|Instead of|usually|^The \w+'s \w+ was ______:/.test(P(q)) ? 3 : 2;
    case "hardRedundancy": return 2;
    case "hardPercent": return /By what percent must/.test(Q) ? 4 : /increased by .* decreased by|After a \d+% discount/.test(Q) ? 3 : 2;
  }
  if (q.section === "reading") {
    if (shapeA(q)) return 1;
    if (shapeC(q)) return t === "detail" ? 1 : 2;
    if (shapeB(q)) return t === "detail" ? 1 : 2;
    if (t === "cross-text") return /most likely respond/.test(Q) ? 3 : 2;
    if (t === "evidence-data") return /catching up|consistently outperformed/.test(P(q)) ? 3 : 2;
    if (t === "evidence-text") return /illustrates the claim/.test(Q) ? 2 : 2;
    if (t === "vocabulary") return P(q).split(/(?<=[.!?])\s/).length <= 2 ? 1 : 2;
    return 3;
  }
  if (q.section === "writing") {
    if (t === "synthesis") return /specify where|introduce/.test(Q) ? 1 : 2;
    if (t === "style") return 1;
    if (t === "word-choice") return /register/.test(Q) ? 2 : 1;
    if (t === "transitions") return /, ______ |______ the work was both|Recent experiments, ______/.test(P(q)) ? 2 : 1;
    if (t === "structure") return /combine|modifier|Rushing/.test(Q + P(q)) ? 2 : 1;
    if (t === "grammar") return /Neither|Each of|Every one|along with|One of|whom/.test(P(q)) ? 2 : 1;
    if (t === "punctuation") return /; .*; and|quotation|tour, the/.test(P(q) + Q) ? 2 : 1;
    return 2;
  }
  // math (legacy)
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
function skill(q) {
  if (SETS["w.concession-she-template"].has(q.id) && q.topic === "structure") return "transitions";
  if (q.id === "r54e4e2c5d7") return "craft (figurative language)";
  return "ok";
}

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
  const blindMiss = (b1 === false && !SLIP.has(q.id)) || b2 === false;
  if (blindMiss && !faults.some(f => f.cat === "key" && f.sev === "critical"))
    faults.push({ fid: "BLIND", cat: "key", sev: "critical", what: "A blind solve disagreed with the stored key.", fix: "Human check.", template: false });
  const t = tough(q);
  const band = BAND[q.difficulty];
  if (band) {
    const gap = t < band[0] ? band[0] - t : t > band[1] ? t - band[1] : 0;
    if (gap >= 2) faults.push({ fid: "LEVEL", cat: "level", sev: "major", what: `Tagged ${q.difficulty} but reviewer toughness is ${t} of 5.`, fix: "Re-tag from toughness (or IRT once live data exist).", template: false });
    else if (gap === 1) faults.push({ fid: "LEVEL", cat: "level", sev: "minor", what: `Tagged ${q.difficulty}; reviewer toughness ${t} is one step outside that band.`, fix: "Re-tag.", template: false });
  } else faults.push({ fid: "LEVEL", cat: "level", sev: "major", what: "No difficulty tag.", fix: "Tag it.", template: false });
  const sk = skill(q);
  if (sk !== "ok" && !faults.some(f => f.cat === "skill")) faults.push({ fid: "SKILL", cat: "skill", sev: "minor", what: `Tagged ${q.topic}; the item tests ${sk}.`, fix: `Re-tag as ${sk}.`, template: true });
  const worst = (cats) => { const f = faults.filter(x => cats.includes(x.cat)); return f.some(x => x.sev === "critical") ? "fail" : f.some(x => x.sev === "major") ? "flag" : "pass"; };
  const verdict = faults.some(f => f.sev === "critical") ? "fail" : faults.some(f => f.sev === "major") ? "flag" : "pass";
  const card = {
    id: q.id, section: q.section, topic: q.topic, difficulty: q.difficulty, gen: it.gen,
    key: worst(["key"]), distractors: worst(["choices"]), explanation: worst(["explanation"]), wording: worst(["wording", "originality"]),
    toughness: t, test: testFor(t), skill: sk, verdict,
    blind1: b1 === undefined ? null : (SLIP.has(q.id) ? "reviewer-slip" : b1), blind2: b2 === undefined ? null : b2,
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
const sum = {};
for (const c of cards) { const k = c.section; sum[k] = sum[k] || { n: 0, pass: 0, flag: 0, fail: 0 }; sum[k].n++; sum[k][c.verdict]++; }
const tt = {}; for (const c of cards) { tt[c.test] = tt[c.test] || {}; tt[c.test][c.toughness] = (tt[c.test][c.toughness] || 0) + 1; }
const byGen = {}; for (const c of cards) { const k = c.gen; byGen[k] = byGen[k] || { n: 0, pass: 0, flag: 0, fail: 0, tough: {} }; byGen[k].n++; byGen[k][c.verdict]++; byGen[k].tough[c.difficulty + ":" + c.toughness] = (byGen[k].tough[c.difficulty + ":" + c.toughness] || 0) + 1; }
const fc = {}; for (const x of queue) for (const f of x.faults) { const k = f.fid + " " + f.sev; fc[k] = (fc[k] || 0) + 1; }
console.log(JSON.stringify({ sum, toughnessByTest: tt, byGen, spot, faultCounts: fc }, null, 1));
