#!/usr/bin/env node
/*
 * Content re-audit 6 (2026-10-26): scorecards, review-queue section and 2% spot
 * check for the change-audit sample drawn by tests/audit-reaudit6-sample.js.
 * Derived from tests/audit-reaudit5-scorecards.js; differences: generator tags
 * are resolved through a chain of change maps (--changes may list several files,
 * comma-separated, newest first), NEW-6 counter rules, and a quantitative-
 * evidence toughness override so one family is ranked by one rule.
 *
 *   node tests/audit-reaudit6-scorecards.js --sample S --answers DIR --counts C \
 *        --gens G --changes CH6,CH5 --out PREFIX --seed N
 *
 * DIR holds the blind answer files p1-*.txt (pass 1) and p2-*.txt (pass 2) in the
 * "id answer" format of tests/audit-sample.js; they are graded here with the same
 * option order. Blind disagreements re-checked by hand and found to be reviewer
 * slips (key right) are listed in SLIPS with the reason. C is the merged
 * template-count file (tests/audit-reaudit5-counts.js --json). G is the re-audit 4
 * generator tag file; items changed this round inherit the tag of the HEAD item
 * they replace (CH = the change map). Toughness rules are the re-audit 4 rules
 * (tough()) with the overrides listed below. Read-only over the bank.
 */
const fs = require("fs");
const path = require("path");
const { loadAll, rng } = require("./audit-lib");
const { valueOf } = require("./audit-math-recompute");
const a = process.argv.slice(2), opt = (k) => a[a.indexOf("--" + k) + 1];
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const sample = J(opt("sample"));
const counts = J(opt("counts"));
const d = loadAll();
const byId = new Map([...d.reading, ...d.writing, ...d.math].map(q => [q.id, q]));
const GENS = J(opt("gens")).items, CHS = opt("changes").split(",").map(f => J(f).items), CH = CHS[0];
const resolveGen = (id) => { let x = id; for (let s = 0; s < 6 && x && !GENS[x]; s++) { const c = CHS.find(m => m[x] && m[x].from); x = c ? c[x].from : null; } return (x && GENS[x] ? GENS[x].g : "legacy"); };
for (const i of sample.items) { i.gen = resolveGen(i.id); const c = CH[i.id] || {}; i.st = c.st; i.fam = c.fam; }
const genOf = new Map(sample.items.map(i => [i.id, i.gen]));
const P = (q) => q.passage || "";
const KEY = (q) => q.spr ? q.answers.join(" | ") : q.options[q.correct];

// ---------- blind grading (same option order as tests/audit-sample.js) ----------
function shuffleWith(seed, arr) { const r = rng(seed), x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function order(q, pass) { return shuffleWith(hashStr(q.id) ^ (pass * 2654435761), [0, 1, 2, 3].slice(0, q.options.length)); }
function grade(pass) {
  const dir = opt("answers"), out = {}, raw = {};
  for (const f of fs.readdirSync(dir).filter(f => f.startsWith("p" + pass + "-") && f.endsWith(".txt")).sort()) {
    for (const l of fs.readFileSync(path.join(dir, f), "utf8").split("\n").map(s => s.trim()).filter(Boolean)) {
      const [id, ans] = l.split(/\s+/); const q = byId.get(id); if (!q) continue;
      const ok = q.spr ? q.answers.some(k => Math.abs(valueOf(k) - valueOf(ans)) < 1e-6) : order(q, pass)["ABCD".indexOf(ans.toUpperCase())] === q.correct;
      out[id] = ok; raw[id] = ans;
    }
  }
  return { out, raw };
}
const G1 = grade(1), G2 = grade(2);
// Blind disagreements re-checked against the item: reviewer slips, key confirmed.
const SLIPS = {};

// counter -> [category, what, fix]; severity comes from the counter
const RULES = {
  "wc.clue-frame-cordial-eloquent-exposure": ["choices", "Exposure cue: 'cordial' and 'eloquent' are distractors in most praise-clue items and are rarely the answer.", "Draw distractors evenly from the whole set."],
  "conv.between-for-six": ["wording", "'divided between the three/six ...': 'between' for more than two is accepted by most usage guides, so the second-best choice is not clearly wrong.", "Make the second-best choice clearly wrong or use two people."],
  "tr.concession-scenario-reuse": ["originality", "Concession transitions: 12 scenarios make up 245 of 483 items; only the name changes.", "Add scenarios or cap how many of one scenario a student sees."],
  "tr.fictional-animal-reuse": ["originality", "Predator-removal transitions: 6 scenarios for 72 items.", "Add scenarios or cap exposure."],
  "w.hardSynthesis-key-longest": ["choices", "Length cue: the key is the longest choice in most hard two-study synthesis items.", "Balance lengths."],
  "w.style-hard-easy-pattern": ["level", "Hard 'concisely while giving the information' items follow one easy pattern.", "Tag medium, or make two choices complete."],
  "r.argMainIdea-plural-explains": ["wording", "Plural cause with 'explains'.", "Inflect the verb from the cause's number."],
  "r.crosstext-agreement": ["wording", "Agreement or punctuation error from the plural-cause rewrite.", "Fix the inflection and close the appositive."],
  "r.hyp-1-meters": ["wording", "'1 meters per year'.", "Singularize the unit for 1."],
  "r.hyp-counterintuitive": ["wording", "Counterintuitive hypothesis frame (sound logic; flag only for balance).", "Cap at about a quarter of the hypothesis items."],
  "r.study-passage-reuse": ["originality", "Study passage reused 6-9 times with only the researcher's name changed.", "Cap exposure per student or vary the scenario details."],
  "m.caret-exponent": ["wording", "Exponent shown as a raw caret ('7^10').", "Render as a superscript."],
  "m.negative-exponent-unparenthesized": ["wording", "'3^-1'.", "Render as a superscript."],
  "m.sum-roots-degenerate": ["wording", "'sum of the roots of 3x² = 0' (a single double root).", "Skip c = 0, b = 0."],
  "m.explanation-omits-key": ["explanation", "Explanation never states the keyed fraction.", "End with the reduced fraction."],
  "r.criticTone-unreserved-vs-strengths-weaknesses": ["wording", "Lead says the review covers 'strengths and weaknesses', then that the critic praises 'without reservation'.", "For the wholehearted variant say 'writes about the exhibit'."],
  "w.proposal-frame-exposure": ["originality", "One frame ('X finished the proposal ______ Y reviewed it that afternoon'), 721 easy items.", "Add sentence frames or cap exposure."],
  "tr.noun-mismatch": ["wording", "Random slot fill (a survey report begun by sketching a design).", "Pair nouns with fitting actions."],
  "r.textev-worry-impatience-near-fit": ["choices", "Impatience quotation paired with a worry claim.", "Do not pair them."],
  // NEW-5
  "r.shapeB-blush-laugh-sibling-supported": ["choices", "Arguable second answer: the passage says the character's face went warm and that they laughed along (or joked at their own expense), so the distractor 'laughed it off while their ears were still red' is supported as well as the key 'blushed as soon as they saw the error'. The key is the closer paraphrase of the opener, which is why this is major, not critical.", "Exclude 'laughed it off while their ears were still red' as a miss when the opener is the blush line and the closing is a laughing line (and the mirror case)."],
  "r.shapeB-blush-laugh-mirror-halftrue": ["choices", "Half-true distractor: 'felt their face go warm after noticing the mistake' when the passage says 'laughed it off, though their ears were still red' (blushing is stated; noticing a mistake is not).", "Do not draw the blush sibling as a miss for the ears-red opener."],
  "r.shapeB-embarrassed-halftrue-distractor": ["choices", "Half-true sibling distractor: one half of the miss is in the passage (a laughing closing without the blushing opener, or 'noticing the mistake' with the fix-the-error opener).", "Draw misses that share no half with the passage's opener or closing."],
  "r.shapeB-guessed-nod-halftrue": ["choices", "Half-true distractor: 'didn't argue and only nodded' when the closing says the character said nothing more or let it go.", "Do not draw the nod fact as a miss with those closings."],
  "r.crosstext-limits-where-time-scope": ["wording", "Key says Text 2 'limits where' the explanation applies, but Text 2 limits it by time or condition.", "Say 'limits when it applies' / 'limits the conditions under which it applies' for those scopes."],
  "w.its-his-animal": ["choices", "Arguable second answer: 'The dog wagged ______ tail happily' with 'his' as a distractor and no rationale for it; 'his' is common usage for a pet.", "Drop 'his' and 'her' from the animal frame's distractors; use the apostrophe forms and 'their' instead."],
  "w.wagged-tail-implausible": ["wording", "A cat, hamster or bird 'wagged its tail happily'.", "Use the dog only, or verbs that fit the animal."],
  "r.shapeB-slow-breath-resigned-near-fit": ["choices", "Near-fit distractor: 'let out a slow breath and went on with the day' + 'the weight of time passing' leans toward 'quiet and resigned' / 'relieved' / 'has accepted something'.", "Do not pair the slow-breath closing with the weight-of-time middle line, or exclude those distractors."],
  "w.weather-sculpt-indoor": ["wording", "'wanted to sculpt every day, the weather rarely cooperated': sculpting does not depend on the weather.", "Use 'sculpt outdoors'."],
  "tr.week-frame-in-contrast-key": ["wording", "'In contrast' is a weaker idiom than 'However' for expectation vs. outcome.", "Key 'However' (or 'Instead') in this frame."],
  "wc.rather-than-restore-near-fit": ["choices", "Arguable second answer: 'Rather than restore the old factory, the town turned it into a market hall' reads logically; only the 'keeping its brick walls' clause makes 'demolish' the better choice.", "Replace 'restore' with a clearly wrong distractor (for example 'admire')."],
  "m.scatter-extrapolation-over-100-score": ["wording", "Extrapolated test score above 100.", "Keep predictions inside the plausible range (score ≤ 100)."],
  "m.scatter-extrapolation-off-axis": ["wording", "Extrapolated value lies outside the plotted y-axis range (extrapolation stems only).", "Pick x so the prediction stays on the plotted scale, or say 'if the trend continues' (already said) and extend the axis."],
  "m.percent-zero-distractor": ["choices", "Implausible '0' / '0%' distractor in a percent item.", "Draw a computational-error distractor instead."],
  "r.evidence-score-100-of-100": ["wording", "An average reading score of 100 out of 100.", "Cap averages below 100."],
  "wc.role-setting-random-pair": ["wording", "Random person/setting pair ('the surgeon ... at the observatory', 'the accountant brought to the screenplay').", "Draw the setting or work from a list that fits the person."],
  "w.trip-involved-odd-activity": ["wording", "'The trip involved coding/juggling'.", "Use trip activities."],
  // NEW-6
  "r.shapeB-facewarm-small-mistake-halftrue": ["choices", "Half-true distractor: 'felt their face go warm after noticing the mistake' next to the middle line 'It was a small mistake, but it felt enormous in the moment' (the mistake half is in the passage; the blush half is not).", "Add 'It was a small mistake' to the lines that put SHAPE_B_FACE_WARM in the supported set."],
  "r.shapeB-guessed-notsurprising-near-fit": ["choices", "Near-fit distractor: 'had already guessed the answer beforehand' next to 'Nothing about the news was truly surprising' (inferable, not stated; the key is the direct paraphrase).", "Pass over the guessed fact when the middle line is 'Nothing about the news was truly surprising'."],
  "r.shapeB-heard-repetition-near-fit": ["choices", "Near-fit distractor: 'had heard the same explanation before' next to a line saying this has happened before ('had happened before and would happen again', 'simply repeated themselves', 'not for the first time', 'the way they always did', 'familiar disappointment').", "Pass over the heard-before fact with those lines."],
  "w.trip-mostly-indoor": ["wording", "Two or three of the trip's three activities are desk or studio activities (reading, writing, cooking, singing, dancing, sketching, painting).", "Draw at least two of the three from outdoor trip activities."],
  "r.evidence-score-title-split": ["wording", "Same metric with two titles: 'Average reading score' where a value is 100, 'Average reading score (out of 100)' elsewhere; the perfect average of 100 is still plotted at the top of a 0-100 axis.", "Cap the drawn averages at 90-95 so every figure can keep '(out of 100)'."],
  "r.evidence-score-distractor-over-scale": ["choices", "An inaccurate-data distractor quotes a score of 110, above the axis maximum, so it can be rejected without reading the figure.", "Keep inaccurate values inside the plotted scale."],
  "m.scatter-lemonade-implausible-temp": ["wording", "Lemonade extrapolation at a high temperature of 45 °C or 50 °C (implausible weather).", "Cap the lemonade x at 40 °C."],
};
const SETS = {};
for (const [k, v] of Object.entries(counts)) if (v.n && RULES[k]) SETS[k] = new Set(v.ids);
const unknownCritMajor = Object.entries(counts).filter(([k, v]) => v.n && !RULES[k] && v.severity !== "minor").map(([k]) => k);
if (unknownCritMajor.length) { console.error("counter without a rule:", unknownCritMajor); process.exit(1); }

// Single-item findings from the review
const ITEM = {
  wd6b03d8ab2: [["choices", "minor", "Odd-one-out cue: three choices (repurpose, preserve, convert) are near-synonyms of what the town did and only the key is an antonym; still one defensible answer.", "Give one distractor a different sense (for example 'admire' or 'advertise')."]],
  wf1297fd6b2: [["wording", "minor", "'In 2007, young actor Theo published a detailed history of the town's harbor': role and work do not fit.", "Pair the role with the work (historian, writer)."]],
  m99988d0bfe: [["choices", "minor", "Watch item: cubic gain 0.0997, just under the 0.10 S-curve cut; both blind passes read it as linear.", "Tighten the cut to 0.08 or regenerate."]],
};

// ---------- toughness 1-5 (re-audit 4 rules + overrides) ----------
const shapeA = (q) => /has undergone a notable change over the past/.test(P(q));
const shapeC = (q) => /began, most historians agree, in /.test(P(q));
const shapeB = (q) => q.section === "reading" && !shapeA(q) && !shapeC(q) && ["tone", "inference", "detail"].includes(q.topic) && (P(q).split(/(?<=[.!?])\s/).length <= 3) && !/[0-9]/.test(P(q));
const EASYWORDS = new Set("bank plain fast post fixed rest story issue volume plant drive close grounds charge bright fair spare flat set keen yield measure pitch settled upset sound stretch drills offering covered core blooms marked".split(" "));
function tough(q) {
  const g = genOf.get(q.id), t = q.topic, Q = q.question;
  if (/Susan B\. Anthony/.test(P(q))) return 2; // override: one-step inference from a stated quotation
  if (q.section === "reading" && q.topic === "evidence-data" && /stood out from the others|consistently outperformed|catching up|claims that .*, pointing out that|steady trend/.test(P(q)))
    return /catching up/.test(P(q)) ? 3 : /stood out from the others/.test(P(q)) ? 1 : 2; // re-audit 6: one rule for the quantitative-evidence family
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
  if (/members of a library check out books online/.test(Q)) return 2;
  return 1;
}
const BAND = { easy: [1, 2], medium: [2, 3], hard: [3, 5] };
const testFor = (t) => t <= 2 ? "PSAT 8/9" : t === 3 ? "PSAT/NMSQT" : "SAT";

const cards = [], queue = [], slipsUsed = [], disagree = [];
for (const it of sample.items) {
  const q = byId.get(it.id);
  const faults = [];
  for (const [name, set] of Object.entries(SETS)) {
    if (!set.has(q.id)) continue;
    const r = RULES[name];
    faults.push({ fid: name, cat: r[0], sev: counts[name].severity, what: r[1], fix: r[2], template: true });
  }
  for (const [cat, sev, what, fix] of (ITEM[q.id] || [])) faults.push({ fid: "ITEM", cat, sev, what, fix, template: false });
  const b = [G1.out[q.id], G2.out[q.id]];
  b.forEach((ok, k) => {
    if (ok !== false) return;
    const s = SLIPS[(k + 1) + ":" + q.id];
    if (s) { slipsUsed.push({ id: q.id, pass: k + 1, answered: [G1, G2][k].raw[q.id], note: s }); return; }
    disagree.push({ id: q.id, pass: k + 1, answered: [G1, G2][k].raw[q.id] });
    faults.push({ fid: "BLIND", cat: "key", sev: "critical", what: `Blind pass ${k + 1} disagreed with the stored key.`, fix: "Human check.", template: false });
  });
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
    id: q.id, section: q.section, topic: q.topic, difficulty: q.difficulty, gen: it.gen, part: it.part, change: it.st + (it.fam ? ":" + it.fam : ""),
    key: worst(["key"]), distractors: worst(["choices"]), explanation: worst(["explanation"]), wording: worst(["wording", "originality"]),
    toughness: t, test: testFor(t), skill: "ok", verdict,
    blind1: b[0] === undefined ? null : b[0], blind2: b[1] === undefined ? null : b[1],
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
fs.writeFileSync(out + ".blind.json", JSON.stringify({ pass1: { graded: Object.keys(G1.out).length, agree: Object.values(G1.out).filter(Boolean).length }, pass2: { graded: Object.keys(G2.out).length, agree: Object.values(G2.out).filter(Boolean).length }, slips: slipsUsed, unresolved: disagree }, null, 1));
// queue.md section
const esc = s => s.replace(/\|/g, "\\|");
const row = x => `| ${x.card.id} | ${x.card.section}/${x.card.topic}/${x.card.difficulty} | ${esc(x.faults.filter(f => f.sev !== "minor").map(f => `[${f.fid === "ITEM" || f.fid === "BLIND" || f.fid === "LEVEL" ? f.fid.toLowerCase() : f.fid}] ${f.what}`).join(" "))} | ${esc([...new Set(x.faults.filter(f => f.sev !== "minor").map(f => f.fix))].join(" "))} |`;
const fails = queue.filter(x => x.card.verdict === "fail"), flags = queue.filter(x => x.card.verdict === "flag");
const grp = {}; for (const x of flags) { const k = x.faults.filter(f => f.sev === "major").map(f => f.fid).sort().join(" + "); (grp[k] = grp[k] || []).push(x); }
let md = `## 2026-10-26 re-audit 6\n\nSource: reports/content/2026-10-26-reaudit6.md. Sample seed ${opt("seed")}, ${cards.length} items reviewed (two blind solves each). Failed and flagged sampled items are listed with their reason. Template faults reach beyond the sample; bank-wide counts and ids are in reports/content/2026-10-26-reaudit6.template-counts.json.\n\n### Failed (critical): ${fails.length} items\n\n`;
md += fails.length ? `| id | section/topic/tag | reason | suggested fix |\n|---|---|---|---|\n${fails.map(row).join("\n")}\n\n` : "None.\n\n";
md += `### Flagged (major): ${flags.length} items, grouped by fault\n\n`;
for (const [k, xs] of Object.entries(grp).sort((p, q) => q[1].length - p[1].length)) {
  const f0 = xs[0].faults.filter(f => f.sev === "major");
  md += `#### ${k} (${xs.length})\n\n${f0.map(f => `- ${f.what} Fix: ${f.fix}`).join("\n")}\n\nIds: ${xs.map(x => x.card.id).join(", ")}\n\n`;
}
md += `### Bank-wide template faults, critical and major (not limited to the sample)\n\n`;
const bw = Object.entries(counts).filter(([k, v]) => v.n && v.severity !== "minor");
md += bw.length ? bw.map(([k, v]) => `#### ${k}: ${v.n} item${v.n === 1 ? "" : "s"}, ${v.severity}\n\n${RULES[k] ? RULES[k][1] : v.note}\n\nIds: ${v.ids.join(", ")}\n`).join("\n") + "\n" : "None.\n\n";
md += `### Human spot check (2% of passed, seed ${opt("seed")}): ${spot.length} items\n\n${spot.join(", ")}\n\n`;
fs.writeFileSync(out + ".queue.md", md);
const sum = {};
for (const c of cards) for (const k of [c.section, "all", c.part]) { sum[k] = sum[k] || { n: 0, pass: 0, flag: 0, fail: 0 }; sum[k].n++; sum[k][c.verdict]++; }
const tt = {}; for (const c of cards) { tt[c.test] = tt[c.test] || {}; tt[c.test][c.toughness] = (tt[c.test][c.toughness] || 0) + 1; }
const tagT = {}; for (const c of cards) { const k = c.section + ":" + c.difficulty; tagT[k] = tagT[k] || {}; tagT[k][c.toughness] = (tagT[k][c.toughness] || 0) + 1; }
const byChange = {}; for (const c of cards) { const k = c.change; byChange[k] = byChange[k] || { n: 0, pass: 0, flag: 0, fail: 0, tough: {} }; byChange[k].n++; byChange[k][c.verdict]++; byChange[k].tough[c.difficulty + ":" + c.toughness] = (byChange[k].tough[c.difficulty + ":" + c.toughness] || 0) + 1; }
const cells = {}; for (const c of cards) { const k = c.section + ":" + c.difficulty + ":" + c.part; cells[k] = (cells[k] || 0) + 1; }
const allF = {}; for (const c of cards) for (const m of c.note.matchAll(/\[(\w+)\/(\w+)(?:\/template ([\w.-]+))?\]/g)) { const k = (m[3] || m[2]) + " " + m[1]; allF[k] = (allF[k] || 0) + 1; }
console.log(JSON.stringify({ blind: J(out + ".blind.json"), sum, cells, toughnessByTest: tt, toughnessByTag: tagT, byChange, spot: spot.length, allFaultsInSample: allF }, null, 1));
