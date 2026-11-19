/*
 * Replacement questions for the 2026-10 content audit, used by build-bank.js
 * (never by the browser). The audit retired templates that keyed wrong or
 * doubtful answers, wrote nonsense, or invented history about real words,
 * customs and animals (see the 2026-10 notes in build-bank.js and
 * build-phase2c.js). These generators replace them:
 *
 *   Writing (writing.json)
 *     genNegativeWordChoice  negative-connotation words, each in sentences it fits
 *     genAlongWith           subject-verb agreement past "along with …", with nouns
 *                            that belong together (no people on shelves)
 *     genConcise             concise verbs and active voice, grammatical in every choice
 *     genConcession          "Nevertheless / Even so" transitions, filed under transitions
 *     genFictionalAnimal     the animal transitions again, with fictional species
 *     genHardAgreement       agreement across long phrases, inverted order, tense (hard)
 *     genHardWordChoice      precise words from context clues (hard)
 *     genHardRedundancy      redundancy with information given two sentences earlier (hard)
 *   Reading (reading.json)
 *     genStudyPassage        informational passages about fictional studies, each
 *                            question type asked of its own copy of the passage:
 *                            main idea, detail, logical completion (inference),
 *                            sentence function and overall structure (purpose),
 *                            word in context (vocabulary) and attitude (tone)
 *     genWordInContext       words in context: a word used in one of its less
 *                            common senses, with its other senses as wrong choices
 *   Math (math.json)
 *     genHardPercent         successive changes, reverse percent, percent of a percent
 *
 * Every person, place, organism and study is fictional, so no question can
 * teach a false fact. Each question has exactly one keyed choice, built from
 * the slots it was made from; the build validates every one like the others.
 * build-bank.js passes its seeded helpers (h), so this is as deterministic as
 * the rest of the bank.
 */
"use strict";

module.exports = function replacements(h) {
  const { ri, choose, shuf, makeQ, why, dec, NAMES, BLANK, Q_CONVENTIONS, Q_PRECISE, Q_TRANSITION, transitionCode, NEG_WC } = h;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const tag = (q, difficulty, hint) => { q._difficulty = difficulty; if (hint) q._hint = hint; return q; };
  // A choice with a rationale code only where the build knows exactly why it is wrong.
  const fill = (s, slots) => s.replace(/\{(\w+)\}/g, (m, k) => (slots[k] !== undefined ? slots[k] : m));

  // ════════════════════════════════════════════════════════════
  // WRITING
  // ════════════════════════════════════════════════════════════

  // ── Negative word choice, bound to sentences each word fits ──
  // No blank comes right after "a" or "an", which would give the key away.
  // 2026-10 re-audit 3: the wrong choices are one positive word that can't fit
  // the sentence and two negative words that can describe what the sentence is
  // about but miss what it says (pools below, drawn per item). The four frames
  // shared with G.word_choice[1] carry a clue after a colon (NEG_WC in build-bank.js).
  const PROFS = ["engineer", "director", "consultant", "manager", "editor", "supervisor", "architect", "inspector", "coordinator", "analyst"];
  const WORKS = ["novel", "film", "album", "play", "documentary", "podcast", "musical"];
  const FRAME_LECTURE = "The lecture was so ______ that even the most attentive students grew drowsy.", FRAME_CRITICS = "Critics called the {work} ______ and quickly lost interest: {clue}.", FRAME_REVIEW = "Reviewers found the new {work} disappointingly ______: {clue}.", FRAME_MANNER = "The {prof}'s ______ manner made the meeting uncomfortable for everyone: the {prof} {clue}.";
  const NEGATIVE_WORDS = {
    monotonous: { wrongs: ["engaging", "captivating", "vibrant"], frames: [
      FRAME_LECTURE,
      "The narrator read every line in the same flat, ______ voice, and several listeners drifted off.",
      FRAME_CRITICS, FRAME_REVIEW] },
    tedious: { wrongs: ["exciting", "thrilling", "riveting"], frames: [
      FRAME_LECTURE,
      "Copying the old records by hand was ______ work, and {N} had to take frequent breaks to stay focused.",
      FRAME_CRITICS, FRAME_REVIEW] },
    trivial: { wrongs: ["profound", "significant", "important"], frames: [
      "The committee spent an hour on ______ details, such as the color of the folders, and never reached the main issue.",
      FRAME_CRITICS, FRAME_REVIEW] },
    frivolous: { wrongs: ["serious", "substantial", "weighty"], frames: [
      "The judge dismissed the ______ lawsuit, which demanded a million dollars over a slightly cold cup of coffee.",
      FRAME_CRITICS, FRAME_REVIEW] },
    pretentious: { wrongs: ["modest", "humble", "unassuming"], frames: [
      "The menu was full of ______ phrases, such as \"a symphony of seasonal textures,\" that made simple dishes sound grand.",
      FRAME_CRITICS, FRAME_MANNER] },
    superfluous: { wrongs: ["essential", "necessary", "vital"], frames: [
      "The editor cut several ______ paragraphs that only repeated points the article had already made.",
      FRAME_REVIEW] },
    arduous: { wrongs: ["effortless", "easy", "simple"], frames: [
      "The climb to the summit was so ______ that several hikers turned back before reaching the top.",
      "Restoring the damaged mural was ______ work that took {N} nearly two years."] },
    erratic: { wrongs: ["consistent", "steady", "predictable"], frames: [
      "The old printer's ______ behavior, working one minute and jamming the next, frustrated the whole office.",
      FRAME_MANNER] },
    obstinate: { wrongs: ["flexible", "agreeable", "accommodating"], frames: [
      "Even after seeing the new evidence, the ______ committee member refused to change a single vote.",
      FRAME_MANNER] },
    callous: { wrongs: ["compassionate", "sympathetic", "caring"], frames: [
      "{N} was stunned by the manager's ______ response to the injured worker, who was told only to finish the shift.",
      FRAME_MANNER] },
    impulsive: { wrongs: ["deliberate", "cautious", "methodical"], frames: [
      "{N}'s decision to quit the team after one bad game was ______, and {N} regretted it the next morning.",
      FRAME_MANNER] },
    abrasive: { wrongs: ["gentle", "pleasant", "soothing"], frames: [
      "The coach's ______ comments, delivered loudly in front of the whole team, left several players upset.",
      FRAME_MANNER] },
    belligerent: { wrongs: ["peaceful", "friendly", "conciliatory"], frames: [
      "Instead of discussing the problem calmly, the visitor grew ______, shouting and threatening to call a lawyer.",
      FRAME_MANNER] },
    duplicitous: { wrongs: ["honest", "forthright", "sincere"], frames: [
      "The ______ salesperson quoted one price on the phone and then charged a much higher one at the store.",
      FRAME_MANNER] },
    lethargic: { wrongs: ["energetic", "lively", "spirited"], frames: [
      "After staying up most of the night, {N} felt ______ and could barely keep up during the morning practice.",
      "The usually lively puppy seemed ______ all afternoon, so the family called the veterinarian."] },
  };
  // Negative words that can describe what each frame is about (a voice, a
  // lawsuit, a decision) but don't match what the sentence says it did. Words
  // that come close to the key in that sentence are left out (no "arduous"
  // copying that needed breaks, no "superfluous" details on the folders).
  const NEGATIVE_POOLS = {
    "The narrator read every line in the same flat, ______ voice, and several listeners drifted off.": ["abrasive", "belligerent", "pretentious"],
    "Copying the old records by hand was ______ work, and {N} had to take frequent breaks to stay focused.": ["superfluous", "frivolous", "erratic"],
    "The committee spent an hour on ______ details, such as the color of the folders, and never reached the main issue.": ["pretentious", "erratic"],
    "The judge dismissed the ______ lawsuit, which demanded a million dollars over a slightly cold cup of coffee.": ["duplicitous", "belligerent", "arduous"],
    "The menu was full of ______ phrases, such as \"a symphony of seasonal textures,\" that made simple dishes sound grand.": ["monotonous", "abrasive", "tedious"],
    "The editor cut several ______ paragraphs that only repeated points the article had already made.": ["pretentious", "abrasive", "erratic"],
    "The climb to the summit was so ______ that several hikers turned back before reaching the top.": ["monotonous", "trivial"],
    "Restoring the damaged mural was ______ work that took {N} nearly two years.": ["frivolous", "superfluous", "trivial"],
    "The old printer's ______ behavior, working one minute and jamming the next, frustrated the whole office.": ["lethargic", "obstinate", "monotonous"],
    "Even after seeing the new evidence, the ______ committee member refused to change a single vote.": ["callous", "pretentious", "impulsive", "abrasive"],
    "{N} was stunned by the manager's ______ response to the injured worker, who was told only to finish the shift.": ["impulsive", "pretentious", "erratic"],
    "{N}'s decision to quit the team after one bad game was ______, and {N} regretted it the next morning.": ["callous", "pretentious", "obstinate"],
    "The coach's ______ comments, delivered loudly in front of the whole team, left several players upset.": ["pretentious", "monotonous", "superfluous"],
    "Instead of discussing the problem calmly, the visitor grew ______, shouting and threatening to call a lawyer.": ["pretentious", "lethargic", "duplicitous"],
    "The ______ salesperson quoted one price on the phone and then charged a much higher one at the store.": ["abrasive", "pretentious", "lethargic", "obstinate"],
    "After staying up most of the night, {N} felt ______ and could barely keep up during the morning practice.": ["impulsive", "obstinate", "belligerent"],
    "The usually lively puppy seemed ______ all afternoon, so the family called the veterinarian.": ["belligerent", "obstinate"],
  };
  const SHARED_KIND = { [FRAME_LECTURE]: "lecture", [FRAME_CRITICS]: "work", [FRAME_REVIEW]: "work", [FRAME_MANNER]: "manner" };
  // The pool of negative wrong choices and the positive antonyms for a word in a frame.
  function negativeChoices(word, frame) {
    const kind = SHARED_KIND[frame];
    const pool = kind === "lecture" ? NEG_WC.lecture : kind ? NEG_WC[kind][word].pool : NEGATIVE_POOLS[frame];
    const ants = (kind && (NEG_WC.antonym[kind] || {})[word]) || NEGATIVE_WORDS[word].wrongs;
    return { kind, pool, ants };
  }
  for (const [word, W] of Object.entries(NEGATIVE_WORDS)) for (const f of W.frames) {
    const { pool, ants } = negativeChoices(word, f);
    if (!NEG_WC.means[word] || !pool || pool.length < 2 || pool.includes(word) || pool.some(x => !NEG_WC.means[x]) || !ants.length) throw new Error("negative word choice: bad pool for " + word + " in " + f);
    // A word bound to a frame without a clue fits it, so it can't be a wrong choice there.
    if (!SHARED_KIND[f] || SHARED_KIND[f] === "lecture") for (const x of pool) if (NEGATIVE_WORDS[x] && NEGATIVE_WORDS[x].frames.includes(f)) throw new Error("negative word choice: " + x + " fits " + f);
  }
  function genNegativeWordChoice() {
    const word = choose(Object.keys(NEGATIVE_WORDS)), W = NEGATIVE_WORDS[word];
    const frame = choose(W.frames);
    const { kind, pool, ants } = negativeChoices(word, frame);
    const [m1, m2] = shuf(pool).slice(0, 2), ant = choose(ants);
    const work = choose(WORKS), prof = choose(PROFS);
    const clue = kind === "work" || kind === "manner" ? NEG_WC[kind][word].clue : "";
    const passage = fill(frame, { N: choose(NAMES), prof, work, clue });
    const m = (w) => `"${w}" (${NEG_WC.means[w]})`;
    const what = kind === "work" ? "the " + work : kind === "manner" ? "someone's manner" : "it";
    const lead = clue ? `The clue after the colon (${fill(kind === "manner" ? "the {prof} {clue}" : "{clue}", { prof, clue })}) shows exactly what was wrong: ` : "The sentence signals a negative judgment, and its details point to one kind of flaw: ";
    const q = makeQ(Q_PRECISE, word, [ant, m1, m2],
      `${lead}${m(word)}. ${m(m1)} and ${m(m2)} are also negative and could describe ${what}, but they don't match what the sentence says, and "${ant}" is positive.`, "word-choice");
    q.passage = passage;
    return tag(q, "medium", "wc-tone");
  }

  // ── Agreement past "along with …" (replaces the shelf template) ──
  // A thing goes with things, a person with people, and the verb agrees with the
  // first noun. Every wrong choice has the other number, so only the key agrees.
  const ALONG_THINGS = [
    ["box of spare batteries", "extension cords", "boxes of spare batteries", "extension cord", "on the top shelf of the supply closet"],
    ["binder of old receipts", "tax forms", "binders of old receipts", "tax form", "in the bottom drawer of the desk"],
    ["toolbox", "two ladders", "toolboxes", "ladder", "in the garage behind the workshop"],
    ["first-aid kit", "spare blankets", "first-aid kits", "spare blanket", "under the front seat of the van"],
    ["jar of paintbrushes", "tubes of paint", "jars of paintbrushes", "tube of paint", "on the windowsill of the art room"],
    ["map of the trail", "printed schedules", "maps of the trail", "printed schedule", "at the front desk of the visitor center"],
  ];
  const ALONG_PEOPLE = [
    ["coach", "players", "coaches", "team captain", "arrive", "at the field by seven every morning"],
    ["conductor", "musicians", "conductors", "lead violinist", "rehearse", "in the concert hall on Thursday evenings"],
    ["head chef", "kitchen staff", "chefs", "head waiter", "meet", "before the restaurant opens each day"],
    ["principal", "teachers", "teachers' union leaders", "principal", "draft", "the school calendar every spring"],
    ["captain", "crew", "deckhands", "captain", "check", "the lifeboats before every voyage"],
    ["librarian", "volunteers", "volunteers", "librarian", "sort", "the donated books every Saturday"],
  ];
  const third = (v) => (/(s|sh|ch|x)$/.test(v) ? v + "es" : v + "s");
  function genAlongWith() {
    let passage, key, wrongs, expl, plural = ri(0, 1) === 1;
    if (ri(0, 1)) {
      const [one, others, many, other1, where] = choose(ALONG_THINGS);
      passage = plural ? `The ${many}, along with the ${other1}, ${BLANK} ${where}.` : `The ${one}, along with the ${others}, ${BLANK} ${where}.`;
      key = plural ? "are" : "is";
      wrongs = plural ? [why("is", "sv-singular"), why("was", "sv-singular"), why("has been", "sv-singular")] : [why("are", "sv-plural"), why("were", "sv-plural"), why("have been", "sv-plural")];
      expl = `The subject is "the ${plural ? many : one}" (${plural ? "plural" : "singular"}). "Along with the ${plural ? other1 : others}" is a phrase set off by commas and doesn't change the agreement, so the verb is "${key}."`;
    } else {
      const [one, group, many, leader, verb, rest] = choose(ALONG_PEOPLE);
      passage = plural ? `The ${many}, along with the ${leader}, ${BLANK} ${rest}.` : `The ${one}, along with the ${group}, ${BLANK} ${rest}.`;
      key = plural ? verb : third(verb);
      wrongs = plural ? [why(third(verb), "sv-singular"), why("is going to " + verb, "sv-singular"), why("has " + (verb === "meet" ? "met" : verb.replace(/e$/, "") + "ed"), "sv-singular")]
        : [why(verb, "sv-plural"), why("are going to " + verb, "sv-plural"), why("have " + (verb === "meet" ? "met" : verb.replace(/e$/, "") + "ed"), "sv-plural")];
      expl = `The subject is "the ${plural ? many : one}" (${plural ? "plural" : "singular"}). "Along with the ${plural ? leader : group}" is a phrase set off by commas and doesn't change the agreement, so the verb is "${key}."`;
    }
    const q = makeQ(Q_CONVENTIONS, key, wrongs, expl, "grammar");
    q.passage = passage;
    return tag(q, "medium", "sv");
  }

  // ── Concise verbs and active voice (replaces the two concise templates) ──
  const DOCS = ["essay", "report", "proposal", "budget", "brochure", "script", "syllabus", "newsletter"];
  const DATA = ["survey results", "test scores", "traffic counts", "rainfall records", "sales figures"];
  const CONCISE = [
    (n, d, x) => ({ key: `${n} recommended revising the ${d}.`, wrong: [`${n} made a recommendation that the ${d} should be revised.`, `${n} was of the opinion, after some thought, that revising the ${d} would be a good idea.`, `It was ${n} who made the recommendation that the ${d} be revised.`], verb: "recommended", phrase: "made a recommendation that" }),
    (n, d, x) => ({ key: `${n} analyzed the ${x}.`, wrong: [`${n} conducted an analysis of the ${x}.`, `${n} carried out an analysis, and it was of the ${x}.`, `It was ${n} who did the work of analyzing the ${x}.`], verb: "analyzed", phrase: "conducted an analysis of" }),
    (n, d, x) => ({ key: `${n} discovered an error in the ${d}.`, wrong: [`${n} made the discovery that there was an error in the ${d}.`, `${n} made a discovery, which was of an error in the ${d}.`, `It was ${n} who was the one who discovered an error in the ${d}.`], verb: "discovered", phrase: "made the discovery that there was" }),
    (n, d, x) => ({ key: `${n} reviewed the ${x}.`, wrong: [`${n} conducted a review of the ${x}.`, `${n} carried out a review, and it was of the ${x}.`, `It was ${n} who was the person who reviewed the ${x}.`], verb: "reviewed", phrase: "conducted a review of" }),
  ];
  // Active voice with a verb that fits the object (nobody "writes" a costume).
  const MADE = [["designed", "costume"], ["drew", "map"], ["built", "prototype"], ["painted", "mural"], ["sketched", "floor plan"], ["photographed", "harbor"],
    ["wrote", "speech"], ["wrote", "essay"], ["wrote", "report"], ["composed", "melody"], ["planned", "schedule"], ["organized", "fundraiser"]];
  const PASSIVE = { designed: "designed", drew: "drawn", built: "built", painted: "painted", sketched: "sketched", photographed: "photographed", wrote: "written", composed: "composed", planned: "planned", organized: "organized" };
  function genConcise() {
    const n = choose(NAMES);
    if (ri(0, 1)) {
      const c = choose(CONCISE)(n, choose(DOCS), choose(DATA));
      const q = makeQ("Which choice is the most concise?", c.key, c.wrong.map(w => why(w, "wordy")),
        `A single strong verb ("${c.verb}") says what the wordy phrase "${c.phrase}" says in more words.`, "style");
      // One recognition step (2026-10 re-audit 3: easy, was medium).
      return tag(q, "easy", "concise");
    }
    const [verb, thing] = choose(MADE);
    const q = makeQ("Which choice is the most concise?", `${n} ${verb} the ${thing}.`,
      // The "passive" note quotes "was written by", so it only goes on that verb.
      [why(`The ${thing} was ${PASSIVE[verb]} by ${n}.`, verb === "wrote" ? "passive" : "wordy"), why(`The ${thing} was something that ${n} ${verb}.`, "wordy"), why(`It was ${n} who was the person who ${verb} the ${thing}.`, "wordy")],
      `Active voice ("${n} ${verb} the ${thing}") is more direct than the passive ("was ${PASSIVE[verb]} by") or the padded versions.`, "style");
    return tag(q, "easy", "concise");
  }

  // ── Concession transitions (replaces the structure item keyed "In contrast") ──
  // The second sentence happens despite the first. Wrong choices signal a result,
  // an addition, a similarity or an example; none signals time, which could fit.
  const CONCESSION_TEXTS = [
    "{N} studied for hours the night before. ______, {N} felt unprepared when the test began.",
    "{N} had practiced the speech dozens of times. ______, {N}'s hands shook when the microphone was switched on.",
    "The bakery's bread costs twice as much as the bread at the supermarket. ______, customers line up outside the shop every morning.",
    "The museum's new wing opened four months behind schedule. ______, it drew record crowds in its first week.",
    "{N} had never sailed before. ______, {N} volunteered to steer the boat across the bay.",
    "The old bridge still looked as solid as the day it opened. ______, engineers decided that it was no longer safe for trucks.",
    "The forecast promised clear skies all weekend. ______, the hikers packed rain jackets just in case.",
    "The team lost its first five games of the season. ______, the players kept showing up early for practice.",
  ];
  const CONCESSION_KEYS = ["Nevertheless", "Even so", "Still", "However"];
  const NOT_CONCESSION = [["Therefore", "tr-cause"], ["As a result", "tr-cause"], ["Consequently", "tr-cause"], ["Furthermore", "tr-addition"], ["In addition", "tr-addition"],
    ["Similarly", "tr-similarity"], ["Likewise", "tr-similarity"], ["For example", "tr-example"]];
  // 2026-10 re-audit: a team that keeps losing can be read as the reason the
  // players practice harder, so that text offers no result word ("As a result").
  // (The bridge used to have been "repaired several times", which read as the
  // reason it was unsafe; it now looks solid, which can't be.)
  const NO_CAUSE_DISTRACTOR = new Set([7]);
  function genConcession() {
    const t = ri(0, CONCESSION_TEXTS.length - 1);
    const passage = fill(CONCESSION_TEXTS[t], { N: choose(NAMES) });
    const key = choose(CONCESSION_KEYS);
    // One wrong choice from three different relationships.
    const byCode = {};
    for (const [w, c] of shuf(NOT_CONCESSION)) if (!byCode[c] && !(c === "tr-cause" && NO_CAUSE_DISTRACTOR.has(t))) byCode[c] = w;
    // The text already has the comma after the blank.
    const wrongs = shuf(Object.entries(byCode)).slice(0, 3).map(([c, w]) => why(w, c));
    const q = makeQ(Q_TRANSITION, key, wrongs,
      `The second sentence describes something that happens in spite of the first, so a transition that signals concession, "${key}," is logical. The other choices signal ${NO_CAUSE_DISTRACTOR.has(t) ? "an addition, a similarity or an example" : "a result, an addition, a similarity or an example"}.`, "transitions");
    q.passage = passage;
    // One recognition step (2026-10 re-audit: easy, was medium).
    return tag(q, "easy", "transition");
  }

  // ── The animal transitions, with fictional species ──
  // [name, kind, what hunts it, what it eats, where]: 2026-10 re-audit, an owl or
  // a crab no longer "feeds on berries", and hawks don't hunt crabs in a valley.
  const FICTIONAL_ANIMALS = [
    ["the Velden rock skink", "a fictional lizard", "hawks", "beetles", "valley"], ["the Ostrow marsh vole", "a fictional rodent", "owls", "grass seeds", "marsh"],
    ["the copper-banded tree frog", "a fictional frog", "herons", "insects", "forest"], ["the Kessel Hills fox", "a fictional fox", "wolves", "rabbits", "hills"],
    ["the lantern-eyed owl", "a fictional owl", "eagles", "mice", "forest"], ["the Tarne shore crab", "a fictional crab", "gulls", "snails", "shore"],
  ];
  const ANIMAL_TEXTS = {
    contrast: [
      (a, k) => `Scientists long assumed that ${a}, ${k}, hunted only at night. ______, new camera footage shows it hunting at midday.`,
      (a, k) => `Researchers once believed that ${a}, ${k}, found its food mainly by sight. Recent experiments, ______ show that it relies mostly on smell.`,
    ],
    cause: [
      (a, k, pred, food, where) => `The population of ${a}, ${k}, grew quickly once the ${pred} that hunted it left the ${where}. ______, the ${food} it feeds on began to disappear.`,
    ],
  };
  // A belief corrected by new evidence takes "however"; "nevertheless" and
  // "even so" signal a concession, which doesn't fit as well.
  const ANIMAL_WORDS = { contrast: ["However"], cause: ["As a result", "Consequently", "Therefore"] };
  const ANIMAL_MID = { contrast: ["however"], cause: ["as a result", "consequently"] };
  const ANIMAL_WRONG = { contrast: [["Therefore", "tr-cause"], ["For example", "tr-example"], ["Similarly", "tr-similarity"], ["In other words", "tr-restate"]],
    cause: [["However", "tr-contrast"], ["For example", "tr-example"], ["Similarly", "tr-similarity"], ["In other words", "tr-restate"]] };
  function genFictionalAnimal() {
    const rel = choose(["contrast", "contrast", "cause"]);
    const [a, k, pred, food, where] = choose(FICTIONAL_ANIMALS);
    const passage = choose(ANIMAL_TEXTS[rel])(a, k, pred, food, where);
    const mid = !/(^|[.!?]\s+)______/.test(passage);
    // Inside a sentence ("Recent experiments, ______ show") the transition is
    // lowercase and brings its own comma; at the start the text has the comma.
    const key = choose((mid ? ANIMAL_MID : ANIMAL_WORDS)[rel]) + (mid ? "," : "");
    const wrongs = shuf(ANIMAL_WRONG[rel]).slice(0, 3).map(([w, c]) => why(mid ? w.toLowerCase() + "," : w, c));
    const q = makeQ(Q_TRANSITION, key, wrongs,
      rel === "contrast" ? `The new finding goes against what scientists had assumed, so a contrast transition, "${key.replace(/,$/, "")}," is logical.`
        : `The ${food} disappearing is a result of the animal's population growing, so a cause-and-effect transition, "${key}," is logical.`, "transitions");
    q.passage = passage;
    // Two steps at most (2026-10 re-audit: medium, the mid-sentence ones were hard).
    return tag(q, "medium", "transition");
  }

  // ── Hard agreement and tense ──
  // [text, singular verb, plural verb, singular wrongs..., plural wrongs...] are
  // given as two lists: when the subject is singular, every wrong choice is a
  // plural form, and the other way round, so only the key agrees.
  const AGREE = [
    { s: "The collection of hand-drawn maps that the two historians donated last spring ______ several of the region's earliest coastal surveys.",
      p: "The maps in the collection that the historian donated last spring ______ several of the region's earliest coastal surveys.",
      sv: "includes", pv: "include", sw: ["include", "have included", "are including"], pw: ["includes", "has included", "is including"],
      subjS: "collection", subjP: "maps" },
    { s: "The report on the effects of the new bus routes, which were added in three neighborhoods, ______ that ridership rose by a fifth.",
      p: "The reports on the effects of the new bus route, which was added in one neighborhood, ______ that ridership rose by a fifth.",
      sv: "shows", pv: "show", sw: ["show", "have shown", "are showing"], pw: ["shows", "has shown", "is showing"], subjS: "report", subjP: "reports" },
    { s: "A set of letters written by the town's first teachers to their families ______ on display in the museum's east gallery.",
      p: "The letters written by the town's first teacher to her family ______ on display in the museum's east gallery.",
      sv: "is", pv: "are", sw: ["are", "were", "have been"], pw: ["is", "was", "has been"], subjS: "set", subjP: "letters" },
    { s: "The success of the community gardens, which now supply three food banks, ______ on dozens of weekend volunteers.",
      p: "The community gardens, whose success surprised the city council, ______ on dozens of weekend volunteers.",
      sv: "depends", pv: "depend", sw: ["depend", "have depended", "are depending"], pw: ["depends", "has depended", "is depending"], subjS: "success", subjP: "gardens" },
    { s: "Each of the forty students who entered the regional science fair ______ a certificate signed by the judges.",
      p: "All of the forty students who entered the regional science fair ______ a certificate signed by the judges.",
      sv: "receives", pv: "receive", sw: ["receive", "have received", "are receiving"], pw: ["receives", "has received", "is receiving"], subjS: "each", subjP: "all of the students" },
    { s: "The flock of migrating geese that stops at the fictional Ostrow Wetlands each fall ______ to number in the thousands.",
      p: "The migrating geese that stop at the fictional Ostrow Wetlands each fall ______ to number in the thousands.",
      sv: "tends", pv: "tend", sw: ["tend", "have tended", "are tending"], pw: ["tends", "has tended", "is tending"], subjS: "flock", subjP: "geese" },
    { s: "Among the items displayed in the museum's newest gallery ______ a pair of skates that once belonged to the town's first mayor.",
      p: "Among the items displayed in the museum's newest gallery ______ two pairs of skates that once belonged to the town's first mayor.",
      sv: "is", pv: "are", sw: ["are", "were", "have been"], pw: ["is", "was", "has been"], subjS: "a pair of skates", subjP: "two pairs of skates" },
    { s: "Beneath the floorboards of the old schoolhouse ______ a bundle of report cards from the 1920s.",
      p: "Beneath the floorboards of the old schoolhouse ______ dozens of report cards from the 1920s.",
      sv: "lies", pv: "lie", sw: ["lie", "have lain", "are lying"], pw: ["lies", "has lain", "is lying"], subjS: "a bundle", subjP: "dozens of report cards" },
    { s: "The list of volunteers who signed up to clean the riverbanks ______ longer every year.",
      p: "The volunteers on the list for the riverbank cleanup ______ more numerous every year.",
      sv: "grows", pv: "grow", sw: ["grow", "have grown", "are growing"], pw: ["grows", "has grown", "is growing"], subjS: "list", subjP: "volunteers" },
    { s: "The quality of the photographs taken by the island's lighthouse keepers ______ historians who study the coast.",
      p: "The photographs taken by the island's lighthouse keeper ______ historians who study the coast.",
      sv: "impresses", pv: "impress", sw: ["impress", "have impressed", "are impressing"], pw: ["impresses", "has impressed", "is impressing"], subjS: "quality", subjP: "photographs" },
    { s: "The number of students who signed up for the robotics club's summer workshops ______ grown every year since the club began.",
      p: "The students who signed up for the robotics club's summer workshop ______ grown in number every year since the club began.",
      sv: "has", pv: "have", sw: ["have", "were", "are"], pw: ["has", "was", "is"], subjS: "number", subjP: "students" },
    { s: "One of the paintings that the museum bought from private collectors ______ never been shown to the public before.",
      p: "Several of the paintings that the museum bought from a private collector ______ never been shown to the public before.",
      sv: "has", pv: "have", sw: ["have", "were", "are"], pw: ["has", "was", "is"], subjS: "one", subjP: "several" },
    { s: "The sound of the waves breaking against the cliffs ______ the visitors who walk the coastal path at night.",
      p: "The waves breaking against the cliffs below the lighthouse ______ the visitors who walk the coastal path at night.",
      sv: "calms", pv: "calm", sw: ["calm", "have calmed", "are calming"], pw: ["calms", "has calmed", "is calming"], subjS: "sound", subjP: "waves" },
    { s: "The decision to close the two branch libraries on weekends ______ drawn hundreds of complaints from residents.",
      p: "The plans to close the branch library on weekends ______ drawn hundreds of complaints from residents.",
      sv: "has", pv: "have", sw: ["have", "were", "are"], pw: ["has", "was", "is"], subjS: "decision", subjP: "plans" },
    { s: "At the center of the fictional town's oldest gardens ______ a stone fountain carved by local artists in the 1890s.",
      p: "At the center of the fictional town's oldest garden ______ three stone fountains carved by local artists in the 1890s.",
      sv: "stands", pv: "stand", sw: ["stand", "have stood", "are standing"], pw: ["stands", "has stood", "is standing"], subjS: "a stone fountain", subjP: "three stone fountains" },
    { s: "The cost of the repairs to the harbor's three damaged piers ______ expected to exceed the city's original estimate.",
      p: "The repairs to the harbor's damaged pier ______ expected to cost more than the city's original estimate.",
      sv: "is", pv: "are", sw: ["are", "were", "have been"], pw: ["is", "was", "has been"], subjS: "cost", subjP: "repairs" },
    { s: "Every one of the volunteers who cleaned the trails after the storms ______ a free pass to the state parks.",
      p: "Many of the volunteers who cleaned the trail after the storm ______ a free pass to the state parks.",
      sv: "receives", pv: "receive", sw: ["receive", "have received", "are receiving"], pw: ["receives", "has received", "is receiving"], subjS: "every one", subjP: "many" },
    { s: "The diary of the two sisters who ran the fictional Tarne lighthouse ______ how they kept the lamp lit through a week-long storm.",
      p: "The diaries of the keeper who ran the fictional Tarne lighthouse ______ how she kept the lamp lit through a week-long storm.",
      sv: "describes", pv: "describe", sw: ["describe", "have described", "are describing"], pw: ["describes", "has described", "is describing"], subjS: "diary", subjP: "diaries" },
    { s: "Only a handful of the seeds that the botanists planted in the greenhouse trays ______ sprouted so far.",
      p: "Only one of the seeds that the botanists planted in the greenhouse trays ______ sprouted so far.",
      sv: "have", pv: "has", sw: ["has", "was", "is"], pw: ["have", "were", "are"], subjS: "a handful of the seeds (several seeds)", subjP: "one", flip: true },
    { s: "The team of engineers that designed the fictional city's new bridges ______ to finish the last span next spring.",
      p: "The engineers on the team that designed the fictional city's new bridge ______ to finish the last span next spring.",
      sv: "expects", pv: "expect", sw: ["expect", "have expected", "are expecting"], pw: ["expects", "has expected", "is expecting"], subjS: "team", subjP: "engineers" },
  ];
  // Compound subjects and "neither … nor" (medium), and a verb tense fixed by a time word (medium).
  const AGREE_MEDIUM = [
    { t: "The orchestra's conductor and its lead violinist ______ planning a tour of the coast next spring.", key: "are", w: [["is", "sv-singular"], ["was", "sv-singular"], ["has been", "sv-singular"]],
      e: "Two subjects joined by \"and\" (the conductor and the violinist) are plural, so the verb is \"are.\"" },
    { t: "{N} and {M} ______ the food drive at the community center every December.", key: "organize", w: [["organizes", "sv-singular"], ["is organizing", "sv-singular"], ["has organized", "sv-singular"]],
      e: "Two subjects joined by \"and\" ({N} and {M}) are plural, so the verb is \"organize.\"" },
    { t: "Neither the coaches nor the captain ______ ready to announce the starting lineup.", key: "is", w: [["are", "sv-nearer"], ["were", "sv-nearer"], ["have been", "sv-nearer"]],
      e: "With \"neither … nor,\" the verb agrees with the nearer subject, \"the captain\" (singular), so the verb is \"is.\"" },
    { t: "When the storm reached the coast last night, waves ______ over the sea wall for hours.", key: "crashed", w: [["crash", "tense-time"], ["will crash", "tense-time"], ["are crashing", "tense-time"]],
      e: "\"Last night\" and \"reached\" place the event in the past, so the past tense \"crashed\" is needed." },
    { t: "By the time the guests arrived yesterday, {N} ______ the table and lit the candles.", key: "had set", w: [["sets", "tense-time"], ["will set", "tense-time"], ["is setting", "tense-time"]],
      e: "The table was set before the guests arrived, both in the past, so the past perfect \"had set\" is needed." },
    { t: "Next summer, the town ______ its two-hundredth anniversary with a parade along the harbor.", key: "will celebrate", w: [["celebrated", "tense-time"], ["has celebrated", "tense-time"], ["had celebrated", "tense-time"]],
      e: "\"Next summer\" places the event in the future, so \"will celebrate\" is needed." },
  ];
  function genHardAgreement() {
    if (ri(0, 2) === 0) {
      const a = choose(AGREE_MEDIUM);
      const n = choose(NAMES), m = choose(NAMES.filter(x => x !== n));
      const q = makeQ(Q_CONVENTIONS, a.key, a.w.map(([w, c]) => why(w, c)), fill(a.e, { N: n, M: m }), "grammar");
      q.passage = fill(a.t, { N: n, M: m });
      return tag(q, "medium", /neither/i.test(a.t) ? "sv-neither" : a.w[0][1] === "tense-time" ? "tense" : "sv");
    }
    const a = choose(AGREE), second = ri(0, 1) === 1;
    // s is the text with the singular subject and p with the plural one, except
    // for an entry marked flip, whose two texts are the other way round.
    const plural = a.flip ? !second : second;
    const key = second ? a.pv : a.sv;
    const wrongs = (second ? a.pw : a.sw).map(w => why(w, plural ? "sv-singular" : "sv-plural"));
    const subj = second ? a.subjP : a.subjS;
    const q = makeQ(Q_CONVENTIONS, key, wrongs,
      `The verb agrees with its subject, "${subj}," which is ${plural ? "plural" : "singular"}; the nouns in the phrases around it don't change that. ` +
      `So the verb is "${key}." The other choices are ${plural ? "singular" : "plural"}.`, "grammar");
    q.passage = second ? a.p : a.s;
    // Hard only when the subject is hidden: inverted order, or a clause or a long
    // phrase between it and the verb (2026-10 re-audit; the rest are medium).
    const hidden = /^(Beneath|At the center|Among|Only|Every one|Each of|One of)/.test(q.passage) || /, which|, whose| that the | who /.test(q.passage);
    return tag(q, hidden ? "hard" : "medium", "sv");
  }

  // ── Hard word choice: precise words from context clues ──
  // Each wrong choice is the opposite of what the clue requires.
  const PRECISE = [
    ["Although the committee's first report was ______, the revised version addressed every concern in careful detail.", "cursory", ["exhaustive", "meticulous", "comprehensive"], "\"Although\" sets up a contrast with \"careful detail,\" so the first report was hasty and shallow: cursory."],
    ["The scientist's claim was ______: three separate laboratories repeated the experiment and got the same result.", "corroborated", ["refuted", "fabricated", "abandoned"], "Three labs getting the same result confirms the claim: it was corroborated."],
    ["{N}'s apology seemed ______; the very next day, {N} repeated the same rude remark.", "insincere", ["heartfelt", "genuine", "earnest"], "Repeating the remark the next day shows the apology wasn't meant: it was insincere."],
    ["The new library hours are a ______ change: the building now opens just fifteen minutes earlier.", "modest", ["sweeping", "drastic", "radical"], "Fifteen minutes is a small change, so it is modest."],
    ["Far from being ______, the town's founders argued constantly about where to build the first school.", "unified", ["divided", "quarrelsome", "contentious"], "\"Far from being\" means the opposite of what follows: founders who argued constantly were not unified."],
    ["The documentary's narrator remains ______ throughout, presenting both sides of the debate without taking a position.", "impartial", ["biased", "partisan", "opinionated"], "Presenting both sides without taking a position is being impartial."],
    ["Early drafts of the novel were ______, but the final version is tightly organized and easy to follow.", "disjointed", ["coherent", "streamlined", "orderly"], "\"But\" contrasts the drafts with a tightly organized final version, so the drafts were disjointed."],
    ["The coach's praise was ______: she rarely complimented anyone, so the team knew that her words were earned.", "sparing", ["lavish", "constant", "effusive"], "Praise that is rarely given is sparing."],
    ["The engineers' solution was ______, using a single inexpensive part to fix a problem that had stumped the team for months.", "ingenious", ["clumsy", "wasteful", "convoluted"], "A simple, cheap fix for a long-standing problem is clever: ingenious."],
    ["The village's water supply was so ______ that families had to ration every drop during the dry season.", "scarce", ["abundant", "plentiful", "ample"], "Rationing every drop means there was very little water: it was scarce."],
    ["{N} gave a ______ summary of the meeting, covering every main decision in just two sentences.", "concise", ["rambling", "lengthy", "verbose"], "Two sentences for every main decision is brief and clear: concise."],
    ["The inventor's early prototypes were ______; most broke apart after only a few uses.", "flimsy", ["sturdy", "durable", "robust"], "Prototypes that broke after a few uses were weak: flimsy."],
    ["The historian's account is ______: every claim in it is backed by letters, maps, or official records.", "well-documented", ["speculative", "unfounded", "unsubstantiated"], "Claims backed by records are well-documented."],
    ["The new entry system was meant to ______ crowding at the gate, so visitors now arrive in small timed groups.", "alleviate", ["worsen", "intensify", "encourage"], "Timed groups reduce crowding, so the system was meant to alleviate it."],
    ["The fictional town's population has stayed ______ for decades, rising or falling by only a few dozen people each year.", "stable", ["volatile", "erratic", "unpredictable"], "Changing by only a few dozen people a year is staying stable."],
    ["The two teams' findings ______: one reported a sharp rise in the lake's fish population, the other a steep decline.", "diverged", ["converged", "coincided", "agreed"], "A rise and a decline are opposite results, so the findings diverged."],
    ["The storm's damage turned out to be ______, limited to a few broken branches and one overturned bench.", "negligible", ["catastrophic", "extensive", "severe"], "A few branches and a bench is very little damage: negligible."],
    ["The team's victory was ______; it had trailed for the entire game before scoring twice in the final minute.", "improbable", ["inevitable", "certain", "predictable"], "Winning after trailing all game was unlikely: improbable."],
    ["{N}'s explanation was so ______ that even the youngest students understood it on the first try.", "lucid", ["muddled", "confusing", "obscure"], "An explanation understood at once by the youngest students is clear: lucid."],
    ["The committee's vote was ______: all twelve members supported the new budget.", "unanimous", ["divided", "split", "contested"], "All twelve members voting the same way is what makes a vote unanimous."],
    ["The bakery's success was ______; it took nearly ten years of slow growth before the shop made a profit.", "gradual", ["instantaneous", "sudden", "overnight"], "Ten years of slow growth is gradual success."],
    ["The researchers remain ______ about the new treatment, noting that it has been tested on only a few dozen patients.", "cautious", ["certain", "confident", "assured"], "Pointing to how few patients were tested shows caution: they are cautious."],
    ["Though the trail map makes the route look ______, the path actually twists through dozens of switchbacks.", "straightforward", ["labyrinthine", "convoluted", "circuitous"], "\"Though\" contrasts the map with a twisting path, so the map makes the route look straightforward."],
  ];
  function genHardWordChoice() {
    const [text, key, wrongs, e] = choose(PRECISE);
    const n = choose(NAMES);
    const q = makeQ(Q_PRECISE, key, wrongs, e.replace(/\{N\}/g, n) + " Each of the other choices means the opposite of what the text requires.", "word-choice");
    q.passage = text.replace(/\{N\}/g, n);
    // Hard when the clue is a contrast or a reversal to read through; a clue that
    // simply defines the word is medium (2026-10 re-audit).
    const reversal = /Far from|Though|Although|Even after|Instead of|usually|^The \w+'s \w+ was ______:/.test(q.passage);
    return tag(q, reversal ? "hard" : "medium", "wc-precise");
  }

  // ── Hard redundancy: information given two sentences earlier, in other words ──
  const REDUNDANT = [
    { t: ["The fictional Harlow Library opened in 1998 in a former train station.", "Its reading room still has the station's original ticket windows.", "In addition to books, the library ______."],
      key: "lends out telescopes and bird-watching kits", w: ["is housed in what used to be a railway station", "has been open since the late 1990s", "keeps the old ticket windows in its reading room"] },
    { t: ["{N} trains for the city marathon by running five days a week.", "On weekends, {N} also swims laps at the community pool.", "To avoid injury, {N} ______."],
      key: "stretches for ten minutes before every workout", w: ["runs on five days of every week", "is preparing to run in the city's marathon", "swims at the community pool on Saturdays and Sundays"] },
    { t: ["The fictional Ostrow Bridge, completed in 1931, crosses the river at its narrowest point.", "It was the first bridge in the region built entirely of steel.", "Today the bridge ______."],
      key: "carries about twelve thousand cars a day", w: ["spans the river where it is least wide", "has stood since the early 1930s", "is made completely of steel"] },
    { t: ["{N} grows tomatoes, beans, and squash in a small backyard garden.", "Every vegetable in the garden is started from seed indoors in March.", "Each summer, {N} ______."],
      key: "gives the extra harvest to a local food bank", w: ["raises squash, beans, and tomatoes behind the house", "starts the plants from seed inside in early spring", "keeps a small vegetable garden in the backyard"] },
    { t: ["The fictional town of Wexley holds a kite festival on the first Sunday of every May.", "Visitors from across the state bring kites of every shape and size.", "This year, the festival ______."],
      key: "added a contest for kites built by students", w: ["took place on the first Sunday in May", "drew kite flyers from all over the state", "featured kites in many different shapes"] },
    { t: ["The fictional Corran Ridge Museum displays tools made by the region's first farmers.", "Most of the tools were found in fields along the Teller River.", "The museum also ______."],
      key: "offers weekend classes on making pottery", w: ["shows tools that early farmers in the region made", "exhibits objects found near the Teller River", "has farming tools from the region's earliest settlers"] },
    { t: ["{N} volunteers at an animal shelter every Tuesday afternoon.", "Most of the work involves walking dogs that are waiting to be adopted.", "Next month, {N} ______."],
      key: "will begin training to care for injured birds", w: ["will keep volunteering at the shelter on Tuesdays", "will continue walking dogs that need homes", "will spend Tuesday afternoons at the animal shelter"] },
    { t: ["The orchestra of the fictional city of Daventon performs six concerts each winter in its old opera house.", "Every concert features at least one piece by a living composer.", "This season, the orchestra ______."],
      key: "will also play free concerts in three city parks", w: ["will give six winter concerts in the old opera house", "will include music by a living composer at every concert", "will perform in the city's historic opera house"] },
    { t: ["The fictional Kestrel Island ferry makes four round trips a day between the island and the mainland.", "Each crossing takes about forty minutes.", "In summer, the ferry ______."],
      key: "also stops at a small fishing village on the way", w: ["travels back and forth to the mainland four times a day", "needs roughly forty minutes for every crossing", "connects the island with the mainland"] },
    { t: ["{N} restores old wooden boats in a workshop near the harbor.", "Most of the boats were built before 1950.", "Recently, {N} ______."],
      key: "began teaching a weekend class on boat repair", w: ["has been fixing up wooden boats near the harbor", "has been working on boats built before the 1950s", "has spent time restoring old boats in the workshop"] },
    { t: ["The fictional Linden Academy science fair is held every March in the school gym.", "Students in every grade may enter a project.", "This year, the fair ______."],
      key: "will award a prize for the best use of recycled materials", w: ["will take place in the gym in March", "will be open to projects from students of all grades", "will be held at the school, as it is each spring"] },
    { t: ["The fictional Velden Hills trail runs for twelve kilometers along a ridge.", "It is marked with red paint on rocks and trees.", "Near its halfway point, the trail ______."],
      key: "passes a small lake where hikers often stop for lunch", w: ["follows the ridge for twelve kilometers", "has red marks painted on its rocks and trees", "continues along the top of the ridge"] },
    { t: ["{N} writes a weekly column about local history for the town newspaper.", "Each column tells the story of one old building.", "Next week, {N} ______."],
      key: "will interview the family that has owned the bakery since 1920", w: ["will publish another column about the town's past", "will tell the story of one of the town's old buildings", "will write for the town newspaper, as usual"] },
    { t: ["The fictional Ostrow Wetlands are home to more than two hundred species of birds.", "Many of them stop there only during spring and fall migration.", "To protect them, the park ______."],
      key: "closes two of its trails during the nesting season", w: ["is where over two hundred kinds of birds can be found", "is a resting place for birds that migrate in spring and fall", "provides a home to many different bird species"] },
    { t: ["{N} bakes bread for a small café every morning before sunrise.", "The café sells out of bread by noon most days.", "To keep up with demand, {N} ______."],
      key: "has started baking a second batch in the afternoon", w: ["bakes bread for the café early every morning", "makes all of the café's bread before dawn", "sees the café sell out of bread by midday"] },
    { t: ["The fictional Daventon Science Museum has a planetarium that seats eighty people.", "Shows about the night sky run every hour on weekends.", "During the school year, the museum ______."],
      key: "offers free field trips to classes from nearby towns", w: ["has a planetarium with room for eighty visitors", "runs hourly shows about the night sky on weekends", "shows the night sky to visitors on Saturdays and Sundays"] },
    { t: ["The fictional Harlow Bridge opened in 1925 and carries a single lane of traffic.", "It is painted dark green and lit at night by old-fashioned lamps.", "The bridge also ______."],
      key: "has a narrow walkway for people on foot", w: ["dates back to 1925", "has room for just one lane of cars", "is lit after dark by lamps in an old style"] },
    { t: ["{N} plays the cello in the fictional Wexley Youth Orchestra.", "The orchestra rehearses every Thursday evening in the high school auditorium.", "This spring, {N} ______."],
      key: "will perform a solo at the orchestra's final concert", w: ["will keep playing the cello in the youth orchestra", "will rehearse with the orchestra on Thursday evenings", "will attend rehearsals in the school auditorium"] },
    { t: ["The fictional Penhallow Market sells fruit and vegetables grown within fifty kilometers of the city.", "It is open every Saturday from eight in the morning until noon.", "In the winter, the market ______."],
      key: "moves indoors to an old train depot", w: ["sells produce from farms near the city", "opens on Saturday mornings until noon", "offers fruit and vegetables grown nearby"] },
    { t: ["{N} built a small weather station on the roof of the school.", "It records the temperature and wind speed every ten minutes.", "Using the station's data, {N} ______."],
      key: "made a chart showing how quickly the roof warms after sunrise", w: ["measured the wind speed every ten minutes", "kept track of the temperature on the school roof", "recorded weather readings from the roof"] },
    { t: ["The newest exhibit at the fictional Ostrow Zoo houses a family of red pandas.", "The exhibit was designed to look like a misty mountain forest.", "To help visitors spot the animals, the zoo ______."],
      key: "installed a camera that shows the pandas' nest on a screen", w: ["keeps a family of red pandas in its newest exhibit", "built the exhibit to resemble a foggy mountain forest", "made the red panda exhibit its latest addition"] },
    { t: ["The fictional Tarne Island lighthouse was built in 1872 on the island's highest cliff.", "Its light can be seen from thirty kilometers out at sea.", "Today, the lighthouse ______."],
      key: "houses a small museum about the island's shipwrecks", w: ["stands on the island's tallest cliff", "has been in place since the 1870s", "shines far enough to be seen thirty kilometers away"] },
  ];
  function genHardRedundancy() {
    const r = choose(REDUNDANT), n = choose(NAMES);
    const q = makeQ("Which choice completes the text without repeating information already given?", r.key, r.w.map(w => why(w, "repeats-context")),
      `Each of the other choices restates, in different words, something the first two sentences already say. Only "${r.key}" adds new information.`, "style");
    q.passage = r.t.map(s => s.replace(/\{N\}/g, n)).join(" ");
    // Two steps (spot the restatement): medium (2026-10 re-audit; was hard).
    return tag(q, "medium", "redundant-context");
  }

  // ════════════════════════════════════════════════════════════
  // READING
  // ════════════════════════════════════════════════════════════
  // People in the passages: fictional researchers, named in full once ({N})
  // and then by last name ({L}), so no pronoun has to guess anyone's gender.
  const FIRST = ["Mara", "Tobias", "Ines", "Rafael", "Odile", "Kwame", "Liesel", "Arjun", "Noemi", "Corin", "Yara", "Teodor", "Saskia", "Emeka",
    "Fenna", "Matteo", "Aiyana", "Bram", "Selin", "Joaquin", "Hedda", "Ravi", "Ilka", "Desmond", "Priya", "Anouk", "Kenji", "Lucia", "Oren", "Talia"];
  const LAST = ["Okonjo", "Varga", "Lindqvist", "Marchetti", "Adeyemi", "Halvorsen", "Quintero", "Nakashima", "Oyelaran", "Castellan",
    "Rourke", "Szabo", "Delacroix", "Mbeki", "Fairweather", "Takeda", "Petrakis", "Haddad", "Kowalczyk", "Soriano", "Achterberg",
    "Ferreira", "Novak", "Ashworth", "Kamau", "Lindgren", "Belloc", "Otieno", "Rasmussen", "Tamura", "Whitcombe", "Zeller", "Mendoza"];

  // ── Study passages ──
  // Three structures, each sentence with one job (see ROLES):
  //   study:     a question, how it was studied, the result, the conclusion
  //   challenge: a long-held view, a researcher who examined it, new evidence, a revised view
  //   solution:  a problem, a solution that was tried, what happened, what is still unknown
  // Per scenario: main (key first, then a claim that goes too far, a detail too
  // narrow to be the main idea, and one that contradicts the text); det (a
  // detail question, key first); inf (a logical completion: the first three
  // sentences, then lead + blank; key first); voc (optional: a word in sentence
  // i, used in a less common sense, key first). d = the difficulty.
  const STUDIES = [
    { s: "study", t: [
      "Ecologist {N} wanted to know whether the hedgerows that line farm fields in the fictional Asker Plains help the region's birds.",
      "For a full year, {L} counted the bird species living along forty hedgerows and in forty open fields nearby.",
      "The hedgerows held nearly twice as many species as the open fields, and the gap was widest in winter, when food and shelter are hardest to find.",
      "{L} concludes that hedgerows make farmland more hospitable to birds, but notes that every hedgerow in the study was at least ten years old."],
      main: ["Well-established hedgerows seem to make farmland in the Asker Plains a better place for birds to live.", "Hedgerows are the only reason that any birds can survive on farmland in the winter.", "Bird species were counted along forty hedgerows and in forty open fields for one year.", "Open fields in the Asker Plains support more kinds of birds than hedgerows do."],
      det: { q: "According to the text, what did {L} find?", a: ["The hedgerows had close to twice as many bird species as the open fields.", "The open fields had close to twice as many bird species as the hedgerows.", "The hedgerows had the most bird species in summer, when food was plentiful.", "Birds left the hedgerows for the open fields as winter approached."], d: "hard" },
      inf: { lead: "Because every hedgerow in the study was at least ten years old, {L} cautions that the results may not apply to", a: ["hedgerows that were planted only recently", "the open fields that {L} compared the hedgerows with", "the birds that live in the Asker Plains in winter", "the forty hedgerows that {L} studied"] },
      voc: { i: 3, word: "hospitable", a: ["suitable", "courteous", "generous", "sociable"], d: "medium" } },
    { s: "study", t: [
      "Building engineer {N} set out to learn whether painting school roofs white could keep classrooms in the fictional town of Wexley cooler in summer.",
      "{L} painted the roofs of six schools white, left six similar schools unpainted, and recorded classroom temperatures every afternoon from June to August.",
      "On the hottest days, classrooms under the white roofs were about four degrees cooler than those under the dark roofs.",
      "{L} concludes that white roofs can make a real difference during heat waves, but points out that all twelve schools were single-story buildings."],
      main: ["Painting school roofs white appears to keep classrooms in Wexley noticeably cooler on hot days.", "Painting a roof white will lower the temperature of any building by four degrees all year.", "Classroom temperatures were recorded every afternoon for three summer months.", "Classrooms under white roofs grew warmer than classrooms under dark roofs."],
      det: { q: "According to the text, how did {L} compare the two groups of schools?", a: ["by measuring the temperature of their classrooms on summer afternoons", "by asking teachers how comfortable their classrooms felt", "by measuring how much electricity each school used for cooling", "by comparing their winter temperatures with their summer temperatures"], d: "medium" },
      inf: { lead: "Because every school in the study had only one story, it is not yet clear whether white roofs would have the same effect on", a: ["the lower floors of taller school buildings", "the single-story schools that {L} painted", "classrooms on the hottest days of summer", "the six schools whose roofs stayed dark"] } },
    { s: "study", t: [
      "Education researcher {N} wanted to find out whether reading aloud with older students helps younger students read more fluently.",
      "In four schools in the fictional Mirren district, {L} paired each second grader with a fifth grader for twenty minutes of reading aloud twice a week.",
      "After one semester, the second graders in the program read about fifteen more words per minute than second graders at four similar schools without it.",
      "{L} concludes that the program is worth expanding, though the gains might fade once the partners stop meeting."],
      main: ["Reading aloud with older partners seems to help second graders in Mirren read more fluently.", "Every second grader who joins the program will read faster than every fifth grader.", "The second and fifth graders met for twenty minutes twice a week.", "Second graders in the program read more slowly than those at schools without it."],
      det: { q: "According to the text, what did the second graders in the program do?", a: ["They read aloud with a fifth-grade partner twice a week.", "They read aloud to a teacher every morning.", "They read silently for twenty minutes each day.", "They tutored fifth graders who were learning to read."], d: "medium" },
      inf: { lead: "Because the study lasted only one semester, it cannot yet show whether", a: ["the second graders' gains will last after the program ends", "the second graders read faster than students at other schools", "the fifth graders took part in the program", "the partners read aloud together twice a week"] },
      voc: { i: 3, word: "fade", a: ["diminish", "lose color", "wilt", "blur"], d: "medium" } },
    { s: "study", t: [
      "Ecologist {N} wondered whether the bright streetlights along a new road through the fictional Faldren Forest were affecting the moths that pollinate the forest's wildflowers.",
      "{L} counted the moths visiting wildflowers on lit and unlit stretches of the road on twenty summer nights.",
      "Flowers near the lights received less than half as many moth visits as flowers along the dark stretches.",
      "{L} concludes that the lights are drawing moths away from the flowers, though {L} has not yet measured whether the flowers produce fewer seeds as a result."],
      main: ["The streetlights along the new road seem to reduce the number of moths that visit nearby wildflowers.", "Streetlights are the main cause of every change in the forest's wildflowers.", "Moths were counted along the road on twenty summer nights.", "Flowers near the streetlights attract more moths than flowers on the dark stretches."],
      det: { q: "According to the text, what did {L} find?", a: ["Flowers near the lights had fewer than half as many moth visits as flowers in the dark.", "Flowers in the dark had fewer than half as many moth visits as flowers near the lights.", "Flowers near the lights produced fewer than half as many seeds.", "Moths visited the lit flowers only on the warmest nights."], d: "hard" },
      inf: { lead: "Because {L} has not yet compared the flowers' seeds, the study cannot show whether", a: ["the lights are harming the wildflowers' ability to reproduce", "fewer moths visit the flowers near the lights", "moths visit the flowers along the dark stretches", "{L} counted moths on summer nights"] },
      voc: { i: 3, word: "drawing", a: ["luring", "sketching", "concluding", "inhaling"], d: "easy" } },
    { s: "study", t: [
      "Economist {N} studied whether a chalkboard menu on the sidewalk brings more customers into the small bakeries of the fictional town of Port Elsby.",
      "For two months, half of the town's twelve bakeries put a chalkboard outside while the other half did not.",
      "Bakeries with chalkboards served about 30 percent more customers on weekdays, but on weekends both groups were equally busy.",
      "{L} concludes that the chalkboards mostly help bakeries attract people who are passing by on their way to work."],
      main: ["Sidewalk chalkboards seem to bring more weekday customers into Port Elsby's bakeries.", "A chalkboard doubles the number of customers at every shop in Port Elsby.", "Half of the town's bakeries put chalkboards outside for two months.", "Bakeries with chalkboards had fewer weekday customers than bakeries without them."],
      det: { q: "According to the text, how did the two groups of bakeries compare on weekends?", a: ["They were about equally busy.", "The bakeries with chalkboards were about 30 percent busier.", "The bakeries without chalkboards were about 30 percent busier.", "Both groups had more customers than on weekdays."], d: "hard" },
      inf: { lead: "These results suggest that the chalkboards mainly help the bakeries attract", a: ["people walking by on weekdays rather than weekend shoppers", "customers who already visit the bakeries every weekend", "shoppers who would have come in on Saturdays anyway", "the owners of the town's other small shops"] } },
    { s: "study", t: [
      "Linguist {N} wanted to know why some children on the fictional island of Tarne still use many words from the island's old dialect while others use almost none.",
      "{L} recorded the everyday conversations of sixty children and asked their families who lived in each home.",
      "Children whose grandparents lived with them used dialect words about four times as often as children who saw their grandparents only on holidays.",
      "{L} concludes that time spent with grandparents is one of the strongest influences on whether a child keeps the dialect alive."],
      main: ["Children on Tarne who live with their grandparents appear to use the old dialect far more than other children do.", "Every child on Tarne will forget the island's old dialect unless a grandparent lives at home and teaches it.", "{L} recorded the everyday conversations of sixty children on Tarne and asked who lived in each home.", "Children who see their grandparents only on holidays use more of the old dialect than any other children on Tarne."],
      det: { q: "According to the text, which children used dialect words most often?", a: ["those whose grandparents lived with them", "those who saw their grandparents only on holidays", "those whose parents spoke the dialect at work", "those who went to school on the mainland"], d: "medium" },
      inf: { lead: "These findings suggest that if fewer grandparents on Tarne live with their grandchildren in the future,", a: ["the island's children may use the dialect even less", "children on Tarne will use dialect words four times as often", "the island's children will stop seeing their grandparents on holidays", "more children on Tarne will keep the dialect alive"] } },
    { s: "study", t: [
      "Music psychologist {N} wanted to know whether a night's sleep helps students remember a new piano passage.",
      "At the fictional Halvern Music School, {L} taught forty students the same short passage and tested each of them twelve hours later: half after a night's sleep, half later on the same day.",
      "Students who had slept played the passage with about a third fewer mistakes than those who had stayed awake.",
      "{L} concludes that sleep strengthens newly learned musical skills, but notes that the passage was much shorter and simpler than most pieces students learn."],
      main: ["A night's sleep seems to help piano students remember a short new passage more accurately.", "Students who sleep more will always play every piece of music without mistakes.", "Forty students at Halvern learned the same short piano passage.", "Students who stayed awake played the passage more accurately than those who slept."],
      det: { q: "According to the text, how did {L} compare the two groups of students?", a: ["Both groups were tested twelve hours after learning the passage, but only one group had slept.", "One group practiced for twelve hours while the other group did not practice.", "One group learned a short passage while the other group learned a long one.", "Both groups slept, but one was tested in the morning and the other at night."], d: "hard" },
      inf: { lead: "Because the passage in the study was short and simple, it remains uncertain whether sleep would have the same effect on", a: ["students learning a long and complicated piece", "the students who had stayed awake after learning the passage", "the forty students who learned the short passage", "students tested twelve hours after a lesson"] } },
    { s: "study", t: [
      "Archaeologist {N} wanted to know whether the people of the fictional settlement at Corran Ridge made their own pottery or traded for it.",
      "{L} compared the clay in 200 pots found at the settlement with clay from the hills around it and from a distant coastal town.",
      "The clay in nearly every pot matched the clay from the nearby hills, and none matched the clay from the coast.",
      "{L} concludes that the settlement's pottery was made locally, although {L} cannot rule out trade with towns whose clay was not sampled."],
      main: ["The pottery at Corran Ridge appears to have been made from local clay rather than brought in from the coast.", "The people of Corran Ridge never traded with any other town and made every object they owned by themselves.", "The clay in 200 pots from Corran Ridge was compared with clay from the hills and from a coastal town.", "Most of the pots found at Corran Ridge were made from clay that traders brought from the distant coast."],
      det: { q: "According to the text, what did the clay tests show?", a: ["Almost all of the pots were made of clay like that of the nearby hills.", "Almost all of the pots were made of clay like that of the coastal town.", "About half of the pots matched the hills and half matched the coast.", "The pots were made of clay found nowhere near the settlement."], d: "hard" },
      inf: { lead: "Because {L} tested clay from only two places, the results cannot rule out the possibility that", a: ["a few pots came from a town whose clay was not tested", "most of the pots were made of clay from the nearby hills", "the settlement's people made some of their own pottery", "the clay from the coast was tested"] } },
    { s: "study", t: [
      "Urban planner {N} wanted to know whether narrowing the lanes on Millbrook Avenue in the fictional city of Daventon would slow drivers down.",
      "After the city repainted the avenue's lines to make each lane a meter narrower, {L} measured the speed of passing cars for three months and compared it with measurements from the year before.",
      "Average speeds fell from 52 to 44 kilometers per hour, while cars on a nearby street with unchanged lanes kept the same speed.",
      "{L} concludes that narrower lanes encourage drivers to slow down, but notes that the effect might weaken once drivers grow used to the new lines."],
      main: ["Making the lanes on Millbrook Avenue narrower seems to have slowed down the drivers who use it.", "Narrow lanes are the only way to make drivers slow down on every busy street in every city.", "The city repainted the lines on Millbrook Avenue so that each of its lanes became a meter narrower.", "Drivers on Millbrook Avenue began to drive faster than before once the lanes had been narrowed."],
      det: { q: "According to the text, what happened to traffic on the nearby street with unchanged lanes?", a: ["Its average speed stayed about the same.", "Its average speed fell from 52 to 44 kilometers per hour.", "It grew heavier as drivers avoided Millbrook Avenue.", "Its lanes were repainted a year later."], d: "hard" },
      inf: { lead: "Because {L} measured speeds for only three months after the change, it is not yet known whether", a: ["drivers will keep driving more slowly once they are used to the narrower lanes", "average speeds on Millbrook Avenue fell in the months after the lanes were narrowed", "cars on the nearby street with unchanged lanes kept driving at the same speed", "the city repainted the lines on Millbrook Avenue to make each lane narrower"] } },
    { s: "study", t: [
      "Environmental scientist {N} wanted to know whether composting food scraps would reduce the trash thrown away at schools in the fictional town of Ashby.",
      "Every week for a school year, {L} weighed the trash from three schools that composted their food scraps and from three schools that did not.",
      "By spring, the composting schools were throwing away about 40 percent less trash by weight, while the other schools' trash stayed about the same.",
      "{L} concludes that composting can sharply cut school trash, but cautions that the program depended on student volunteers who sorted the scraps each day."],
      main: ["Composting food scraps seems to have greatly reduced the trash thrown away at schools in Ashby.", "Composting would get rid of all of the trash produced at every school.", "The trash from six schools was weighed every week for a school year.", "The schools that composted threw away more trash than the schools that did not."],
      det: { q: "According to the text, who sorted the food scraps at the composting schools?", a: ["student volunteers", "the schools' kitchen staff", "workers from the town's trash service", "a team of scientists working with {L}"], d: "medium" },
      inf: { lead: "Because the program relied on student volunteers, a school without enough volunteers might find that", a: ["composting reduces its trash by much less than 40 percent", "composting reduces its trash by more than 40 percent", "its trash is weighed every week of the school year", "it no longer needs a trash service at all"] } },
    { s: "study", t: [
      "Museum researcher {N} wanted to know whether an audio guide would lead visitors to the fictional Harrowgate Museum to spend more time looking at each painting.",
      "For six weeks, the museum offered a free audio guide on some days and not on others, and {L} timed how long visitors stood in front of each painting.",
      "Visitors with the guide spent an average of 48 seconds at each painting, compared with 19 seconds for visitors without it.",
      "{L} concludes that the guide holds visitors' attention, though looking longer does not necessarily mean that visitors learned more."],
      main: ["The audio guide seems to make visitors to the Harrowgate Museum look much longer at each painting.", "Visitors who use the guide learn everything there is to know about each painting.", "Visitors were timed while they stood in front of each painting.", "Visitors without the guide spent more time at each painting than visitors with it."],
      det: { q: "According to the text, how long did visitors without the guide spend at each painting, on average?", a: ["19 seconds", "48 seconds", "29 seconds", "six weeks"], d: "medium" },
      inf: { lead: "To learn whether the guide actually helps visitors learn more, {L} would most likely need to", a: ["test what visitors remember about the paintings after their visits", "time visitors at each painting for another six weeks of the study", "offer the audio guide to every visitor on every day of the week", "count how many paintings hang in each room of the museum"] },
      voc: { i: 3, word: "holds", a: ["keeps", "contains", "owns", "supports"], d: "medium" } },
    { s: "study", t: [
      "Food scientist {N} wanted to know whether bakers in the fictional city of Daventon could use less yeast without making their bread less airy.",
      "{L} baked 120 loaves, using the usual amount of yeast in half of them and a third less yeast in the other half, which were left to rise for an extra hour.",
      "Tasters who did not know which loaf was which rated the two groups as equally light and airy.",
      "{L} concludes that a longer rise can make up for less yeast, but points out that the extra hour may not suit bakeries that must fill early-morning orders."],
      main: ["Bread made with less yeast can be just as airy if it is given more time to rise.", "Bakers should stop using yeast entirely and let their bread rise for an hour.", "A taste test of 120 loaves of bread was held in Daventon.", "Loaves made with less yeast were rated much heavier than the others, even after a longer rise."],
      det: { q: "According to the text, how did the two groups of loaves differ in the way they were made?", a: ["One group had less yeast and rose for an extra hour.", "One group had more yeast and rose for an extra hour.", "One group had less yeast and baked for an extra hour.", "One group was made by tasters who knew which loaf was which."], d: "hard" },
      inf: { lead: "A bakery that needs its bread ready by dawn might therefore", a: ["prefer to keep using the usual amount of yeast", "rate its loaves as less airy than other bakeries' loaves", "let its bread rise for an hour less than usual", "find that tasters cannot tell its loaves apart"] },
      voc: { i: 3, word: "suit", a: ["work for", "clothe", "sue", "match the color of"], d: "medium" } },

    { s: "challenge", t: [
      "For more than a century, historians have assumed that the first public library in the fictional town of Wexley was founded by a wealthy merchant named Silas Grey.",
      "Historian {N} was not so sure, because Grey's own letters never mention the library.",
      "Searching the town's archive, {L} found a ledger showing that the library's first books were bought with small weekly payments from more than eighty factory workers.",
      "{L} now argues that the library began as a project of the town's workers, and that Grey's name was attached to it only after he paid for a new building years later."],
      main: ["Newly found records suggest that Wexley's first library was started by factory workers, not a merchant.", "Silas Grey had nothing at all to do with the Wexley library at any point in its long history.", "Silas Grey's own letters, which historians have read, never mention the library in Wexley.", "A ledger shows that Silas Grey paid for all of the library's first books with his own money."],
      det: { q: "According to the text, what did the ledger show?", a: ["The library's first books were paid for by many factory workers.", "Silas Grey paid for the library's first books with a single gift.", "More than eighty merchants paid for the library's first building.", "Grey wrote many letters about the founding of the library."], d: "hard" },
      inf: { lead: "If the ledger is accurate, the long-held assumption about how the library was founded most likely", a: ["overlooks the workers who paid for the library's first books", "is confirmed by Grey's own letters about the library", "explains why the workers' payments were recorded in a ledger", "was first made by the factory workers themselves"] },
      voc: { i: 3, word: "attached", a: ["linked", "fastened", "seized", "devoted"], d: "medium" } },
    { s: "challenge", t: [
      "Ornithologists have long described the fictional Kestrel Islands wren as a quiet bird that rarely sings after early spring.",
      "Ornithologist {N} doubted this description, since nearly all of the earlier observations had been made during daytime visits.",
      "When {L} left recording devices on the islands for a full year, they captured wrens singing for hours every night from April through August.",
      "{L} concludes that the wren is not a quiet bird at all but one that does most of its singing after dark."],
      main: ["Recordings suggest that the Kestrel Islands wren sings a great deal, mostly at night.", "Every bird on the Kestrel Islands sings only at night.", "Earlier observations of the wren were made during daytime visits.", "The recordings show that the wren stops singing entirely after early spring."],
      det: { q: "According to the text, why did {L} doubt the earlier description of the wren?", a: ["Most earlier observations had been made during the day.", "Earlier observers had used recording devices that often failed.", "The wren had been seen singing in early spring.", "No one had visited the islands in the summer."], d: "hard" },
      inf: { lead: "The earlier description of the wren was probably mistaken because the observers", a: ["were rarely on the islands at the times of day when the wren sings most", "visited the islands only during the months from April through August", "left their recording devices on the islands for a full year", "did most of their listening to the wrens after dark"] },
      voc: { i: 2, word: "captured", a: ["recorded", "imprisoned", "conquered", "trapped"], d: "medium" } },
    { s: "challenge", t: [
      "Residents of the fictional town of Corvel Bay have long blamed winter storms for the loss of the beach in front of the town.",
      "Coastal geologist {N} questioned that explanation after noticing that beaches a few kilometers away, which face the same storms, had barely changed.",
      "{L} found that the town's beach began shrinking in the 1980s, soon after a stone jetty was built to protect the harbor, and that the jetty blocks sand that currents once carried to the beach.",
      "{L} argues that the jetty, not the storms, is mainly responsible for the beach's loss."],
      main: ["The beach at Corvel Bay seems to be shrinking mainly because a jetty blocks the sand that used to reach it.", "Winter storms have never caused any loss of sand on any beach anywhere along the Corvel coast.", "Beaches a few kilometers away from the town face the same winter storms as the beach at Corvel Bay.", "The town's beach is shrinking mainly because of the strong winter storms that strike the coast each year."],
      det: { q: "According to the text, what led {L} to question the residents' explanation?", a: ["Nearby beaches that face the same storms had barely changed.", "The winter storms had grown weaker since the 1980s.", "The jetty had been damaged by a winter storm.", "Residents had been moving sand onto the beach every spring."], d: "hard" },
      inf: { lead: "If {L} is right, removing or shortening the jetty would most likely", a: ["allow more sand to reach the town's beach again", "make the winter storms at Corvel Bay less severe", "cause the nearby beaches to begin shrinking", "have no effect on the town's beach"] },
      voc: { i: 2, word: "carried", a: ["transported", "won", "stocked", "supported"], d: "easy" } },
    { s: "challenge", t: [
      "Art historians have long described the late landscapes of the fictional painter Agathe Morrow as gloomy, pointing to their dark brown skies.",
      "Conservator {N} wondered whether the skies had always looked that way.",
      "Chemical tests showed that Morrow had used a bright yellow paint that slowly turns brown after many decades of exposure to light.",
      "{L} concludes that the skies were originally golden and that the paintings once looked far brighter than they do today."],
      main: ["Morrow's late landscapes probably looked bright when they were painted, since their brown skies were once golden.", "Every painting made in Morrow's time has slowly changed color over the many years since it was finished.", "The late landscapes of Agathe Morrow, which art historians call gloomy, have dark brown skies.", "Chemical tests show that Morrow chose dark brown paint for her late landscapes to make them look gloomy."],
      det: { q: "According to the text, what did the chemical tests reveal?", a: ["Morrow's yellow paint turns brown after long exposure to light.", "Morrow mixed brown paint into her skies on purpose.", "Morrow's brown paint turns yellow after many decades.", "A later artist painted over Morrow's skies."], d: "hard" },
      inf: { lead: "The findings suggest that the art historians who called the landscapes gloomy were responding to", a: ["changes that light caused long after the paintings were finished", "colors that Morrow chose in order to create a gloomy mood", "the bright golden skies that Morrow originally painted", "the chemical tests that {L} performed"] } },
    { s: "challenge", t: [
      "A common story in the fictional Rennick region holds that its passenger railway closed in 1962 because people had stopped riding the trains.",
      "Economic historian {N} tested that story against the railway's own records.",
      "The records show that ridership was still rising in the late 1950s, but that the railway lost money because it was required to keep its fares at their 1930 level.",
      "{L} argues that the railway closed because its fares were frozen, not because riders had abandoned it."],
      main: ["The Rennick railway seems to have closed because of frozen fares rather than a lack of riders.", "No railway anywhere in the world has ever had to close because it lost too many of its riders.", "{L} studied the records that the Rennick railway kept about its riders and its fares.", "The railway closed in 1962 because the number of people riding its trains fell sharply in the 1950s."],
      det: { q: "According to the text, what do the railway's records show about ridership in the late 1950s?", a: ["It was still rising.", "It had fallen to half its 1930 level.", "It stayed exactly the same each year.", "It was not recorded at all."], d: "medium" },
      inf: { lead: "If {L} is right, the railway might have stayed open if it had been allowed to", a: ["raise its fares", "carry fewer passengers", "keep its 1930 fares", "close in 1962"] },
      voc: { i: 3, word: "frozen", a: ["fixed", "iced over", "chilled", "numb"], d: "easy" } },
    { s: "challenge", t: [
      "Researchers long believed that the people who lived in the fictional Tarne Highlands 3,000 years ago ate mostly grain, since grinding stones are common at their village sites.",
      "Archaeologist {N} looked for a more direct kind of evidence: chemical traces left in the villagers' bones.",
      "The traces showed that fish from the highland lakes made up nearly half of the villagers' diet.",
      "{L} argues that the grinding stones gave a misleading picture, because fishing tools, made of wood and netting, were far less likely to survive."],
      main: ["Evidence from bones suggests that the ancient Tarne Highlanders ate far more fish than researchers had thought.", "The ancient people of the Tarne Highlands never ate any grain at all, only fish from the lakes.", "Grinding stones are common at the sites of the villages where the ancient Tarne Highlanders lived.", "Chemical traces in the villagers' bones confirm that they ate almost nothing but grain."],
      det: { q: "According to the text, why does {L} think the grinding stones gave a misleading picture?", a: ["Fishing tools were made of materials that rarely survive.", "The grinding stones were used to grind fish bones.", "The grinding stones came from a much later period.", "Grain does not leave chemical traces in bones."], d: "hard" },
      inf: { lead: "These findings suggest that the grinding stones found at the village sites", a: ["gave an incomplete record of what the villagers ate", "prove that the villagers ate mostly grain", "were used mainly to prepare fish from the lakes", "show that the villagers never ate any grain"] },
      voc: { i: 3, word: "picture", a: ["impression", "photograph", "painting", "film"], d: "easy" } },
    { s: "challenge", t: [
      "Visitors to the fictional village of Ostrander are often told that the giant oak in the village square is more than 800 years old.",
      "Botanist {N} decided to check that claim by counting the tree's growth rings in a thin core of wood, taken without harming the tree.",
      "The rings showed that the oak is about 350 years old; it grew unusually fast because it stands over an old well that keeps its roots wet.",
      "{L} suggests that the tree's great size, rather than any record, is what led people to believe it was so old."],
      main: ["The famous oak in Ostrander is far younger than visitors are told; it is large because it grew unusually fast.", "None of the trees in the village of Ostrander is more than a hundred years old, including the oak.", "{L} counted the oak's growth rings in a thin core of wood taken without harming the tree.", "The growth rings confirm the story that the giant oak in the village square is more than 800 years old."],
      det: { q: "According to the text, why did the oak grow so fast?", a: ["Its roots stay wet because it stands over an old well.", "Villagers have watered it for 800 years.", "It grows in the sunniest spot in the village.", "Its branches were cut and allowed to regrow."], d: "medium" },
      inf: { lead: "The text suggests that guessing a tree's age from its size alone can be misleading, because", a: ["a tree with plenty of water can grow much larger than others of the same age", "growth rings can be counted in a thin core of wood without harming a tree", "every oak grows at about the same rate no matter where it is planted", "old wells are often found underneath the trees in village squares"] },
      voc: { i: 1, word: "core", a: ["sample", "heart", "main idea", "center of an apple"], d: "hard" } },
    { s: "challenge", t: [
      "A plaque in the fictional town of Halvern credits a clockmaker named Bram Ilves with building the clock in the town hall's tower in 1874.",
      "Historian {N} began to doubt the plaque after finding that Ilves had moved away from Halvern in 1869.",
      "Repair records kept inside the clock's case name a different maker, Ines Brandt, and a ledger shows that the town paid her for the work in 1874.",
      "{L} argues that Brandt built the clock and that Ilves was credited later because he was the town's best-known clockmaker."],
      main: ["Records suggest that Halvern's town hall clock was built by Ines Brandt, not by the clockmaker on the plaque.", "Bram Ilves never built a single clock in all his years as a clockmaker in Halvern.", "Bram Ilves, the clockmaker named on the plaque, moved away from Halvern in 1869.", "A ledger shows that the town of Halvern paid Bram Ilves for building the clock in 1874."],
      det: { q: "According to the text, what first made {L} doubt the plaque?", a: ["Ilves had left Halvern five years before the clock was built.", "The repair records inside the clock's case named Ilves as its builder.", "The town of Halvern had no money to pay for a clock in 1874.", "Brandt's name had been carved into the plaque and then removed."], d: "hard" },
      inf: { lead: "If {L} is correct, a visitor who reads the plaque today would", a: ["learn the wrong name for the clock's builder", "learn the year in which Ilves moved away", "see Ines Brandt credited with building the clock", "find the clock's repair records on the plaque"] },
      voc: { i: 0, word: "credits", a: ["names as responsible", "lends money", "adds to an account", "believes"], d: "medium" } },
    { s: "challenge", t: [
      "Engineering historians have often said that the fictional Penhallow Bridge, finished in 1903, was the first suspension bridge built in its region.",
      "{N}, who studies old bridges, questioned that claim after finding an 1899 newspaper drawing of a suspension footbridge over the nearby Quillon River.",
      "{L} then found the footbridge's original anchor stones still buried in the riverbank, along with a builder's mark dated 1898.",
      "{L} concludes that the Penhallow Bridge was the region's first large suspension bridge, but not its first suspension bridge."],
      main: ["Evidence shows that a small suspension footbridge was built in the region before the Penhallow Bridge.", "The Penhallow Bridge was never really a suspension bridge, despite what historians have said.", "An 1899 newspaper drawing showed a suspension footbridge over the nearby Quillon River.", "The Penhallow Bridge was the first suspension bridge of any kind to be built in its region."],
      det: { q: "According to the text, what did {L} find in the riverbank?", a: ["the footbridge's original anchor stones and a builder's mark dated 1898", "the Penhallow Bridge's anchor stones and a builder's mark dated 1903", "an 1899 newspaper drawing of the footbridge", "the remains of a stone bridge older than the footbridge"], d: "hard" },
      inf: { lead: "If the footbridge was built when its builder's mark says, the claim that the Penhallow Bridge was the region's first suspension bridge is", a: ["mistaken, since a suspension bridge was built there about five years earlier", "correct, since the footbridge was built after the Penhallow Bridge was finished", "supported by the anchor stones that {L} found in the riverbank", "based on the 1899 newspaper drawing of the footbridge"] } },
    { s: "challenge", t: [
      "People in the fictional fishing village of Merrow say that their Lantern Night festival began as a way to guide lost boats home.",
      "Folklorist {N} looked for records of the festival's beginnings in the village's church and harbor archives.",
      "The earliest mention of Lantern Night, from 1846, describes it as a celebration of the year's last harvest and says nothing about boats.",
      "{L} suggests that the story about lost boats was added decades later, after the village came to depend more on fishing than on farming."],
      main: ["Records suggest that Merrow's Lantern Night began as a harvest celebration rather than as a way to guide boats.", "Every festival held in the village of Merrow began long ago as a celebration of the harvest.", "{L} searched the church and harbor archives in Merrow for records of the festival's beginnings.", "The earliest record shows that Lantern Night began as a way to guide lost fishing boats home."],
      det: { q: "According to the text, what does the earliest mention of Lantern Night describe?", a: ["a festival marking the end of the harvest", "a way to guide lost fishing boats home", "a ceremony held when the harbor was built", "a contest among the village's fishing crews"], d: "medium" },
      inf: { lead: "These records suggest that the village's story about how Lantern Night began", a: ["may not describe how the festival actually started", "is confirmed by the church and harbor archives", "was first written down in 1846", "began as a celebration of the year's last harvest"] },
      voc: { i: 3, word: "depend", a: ["rely", "hang down", "be uncertain", "trust"], d: "medium" } },
    { s: "challenge", t: [
      "For decades, scientists who study the fictional Lake Orrin assumed that the lake's ice records from the 1800s were too unreliable to use.",
      "Climate historian {N} took a closer look at the records, which were kept by the lake's ferry captains.",
      "{L} found that the ferry company fined any captain who missed the first day the ice was safe to cross, so the captains noted that date with great care.",
      "{L} argues that the old records are trustworthy and can be compared with modern measurements."],
      main: ["Old ice records from Lake Orrin are probably more reliable than scientists had assumed.", "Every record of any kind kept in the 1800s is reliable enough to be used in modern science.", "The ice records for Lake Orrin in the 1800s were kept by the lake's ferry captains.", "The ferry captains' records of the ice were kept too carelessly to be used by scientists."],
      det: { q: "According to the text, why did the ferry captains record the ice dates carefully?", a: ["The ferry company fined captains who missed the first safe day.", "Scientists paid the captains to keep accurate records of the ice.", "The captains also had to measure how thick the ice was each day.", "The ferry could not begin running until the ice had melted."], d: "hard" },
      inf: { lead: "If {L} is right, scientists studying how Lake Orrin's ice has changed could", a: ["use the old ferry records alongside modern measurements", "rely only on measurements from the last ten years", "ignore the dates that the ferry captains recorded", "stop taking modern measurements of the ice"] },
      voc: { i: 2, word: "noted", a: ["recorded", "made famous", "warned", "sang"], d: "hard" } },
    { s: "challenge", t: [
      "Cooks in the fictional city of Port Elsby have long believed that the city's famous fish stew was invented by sailors who cooked it at sea.",
      "Food historian {N} searched old ships' records and city cookbooks for the stew's earliest recipes.",
      "None of the ships' records mention the stew, but a cookbook from 1821 includes it among recipes from the city's market stalls, where it was sold to dockworkers.",
      "{L} concludes that the stew most likely began on land, in the markets near the docks, and was linked to sailors only later."],
      main: ["Records suggest that Port Elsby's fish stew began in the city's markets, not at sea.", "Sailors in Port Elsby never ate fish stew.", "A cookbook from 1821 includes recipes from Port Elsby's market stalls.", "Ships' records show that sailors invented the stew while at sea."],
      det: { q: "According to the text, where does the 1821 cookbook say the stew was sold?", a: ["at the city's market stalls", "aboard sailing ships", "in the city's finest restaurants", "at fish auctions on the docks"], d: "medium" },
      inf: { lead: "{L}'s findings suggest that the popular story about the stew's origin", a: ["took shape after the stew already existed", "is supported by the city's ships' records", "explains why the stew was sold to dockworkers", "was first written down in the 1821 cookbook"] } },

    { s: "solution", t: [
      "By 2018, a fast-growing weed covered most of the surface of Alder Pond in the fictional Sedge Valley, blocking the sunlight that the pond's other plants need.",
      "Water manager {N} tried a simple fix: volunteers pulled the weed out by hand every two weeks from May to September.",
      "Within two summers, the weed covered less than a tenth of the pond, and native water plants had begun to return.",
      "{L} still does not know whether the pond would stay clear if the volunteers stopped coming."],
      main: ["Regular hand-pulling seems to have cleared most of the weed from Alder Pond, though it may not last.", "Pulling weeds by hand is the only method that can clear an invasive weed from any pond.", "Volunteers pulled the weed out of Alder Pond by hand every two weeks from May to September.", "The weed spread across even more of Alder Pond after the volunteers began pulling it."],
      det: { q: "According to the text, how often did the volunteers pull the weed?", a: ["every other week for five months of the year", "every single day from June through August", "once each spring, before the weed began to grow", "every two weeks for the whole year"], d: "medium" },
      inf: { lead: "To find out whether the pond would stay clear on its own, {L} would most likely need to", a: ["stop the hand-pulling and see whether the weed spreads again", "ask the volunteers to pull the weed every week instead", "count the native plants that have returned to the pond", "measure how much sunlight reaches the pond's surface"] },
      voc: { i: 0, word: "blocking", a: ["shutting out", "stacking", "tackling", "forbidding"], d: "easy" } },
    { s: "solution", t: [
      "Every morning, long lines of cars dropping off students at Fernley School in the fictional town of Wexley backed up onto a busy main road.",
      "Traffic engineer {N} worked with the school to open a second drop-off point behind the building and to stagger the start times of different grades.",
      "The lines no longer reach the main road, and the average wait to drop off a student fell from twelve minutes to four.",
      "{L} is now studying whether the new start times have changed how many students arrive late."],
      main: ["A second drop-off point and staggered start times seem to have shortened Fernley School's morning lines.", "Every school can end all of its morning traffic problems simply by starting classes later.", "Before the changes, the average wait to drop off a student at Fernley School was twelve minutes.", "The morning lines of cars at Fernley School have grown even longer since the changes were made."],
      det: { q: "According to the text, what two changes were made at Fernley School?", a: ["A second drop-off point was opened, and grades were given different start times.", "A new road was built, and every grade started an hour later.", "Students began taking buses, and the main road was widened.", "The drop-off point was moved to the main road, and school started earlier."], d: "medium" },
      inf: { lead: "Because the grades now start at different times, it is still unclear whether the changes have", a: ["affected how punctual the students are", "shortened the wait to drop off a student", "kept the lines of cars off the main road", "added a drop-off point behind the school"] },
      voc: { i: 1, word: "stagger", a: ["spread out", "walk unsteadily", "astonish", "hesitate"], d: "medium" } },
    { s: "solution", t: [
      "Plastic bottle caps were washing up by the hundreds every week on the beaches of the fictional Corvel coast, where seabirds sometimes mistake them for food.",
      "Marine biologist {N} persuaded three nearby towns to offer a small refund for every bottle returned with its cap still attached.",
      "Over the following year, the number of caps found on the beaches dropped by about two-thirds.",
      "{L} has not yet determined how many of the remaining caps come from towns that do not offer the refund."],
      main: ["A refund for returning capped bottles seems to have sharply reduced the caps washing up on the Corvel coast.", "Refunds for returned bottles have ended plastic pollution along every coast in the region.", "Seabirds on the Corvel coast sometimes mistake the plastic caps that wash up for food.", "The number of bottle caps found on the Corvel beaches tripled in the year after the refund began."],
      det: { q: "According to the text, what did the three towns offer?", a: ["a small refund for each bottle returned with its cap", "a reward for each cap collected from the beach", "free trash bags for people visiting the beaches", "a fine for anyone who leaves a bottle on the beach"], d: "hard" },
      inf: { lead: "If many of the remaining caps come from towns without the refund, then offering the refund in those towns would most likely", a: ["reduce the number of caps on the Corvel beaches even further", "increase the number of caps that wash up on the beaches", "have no effect on the caps found on the beaches", "make seabirds stop mistaking caps for food"] } },
    { s: "solution", t: [
      "Late spring frosts were killing the blossoms in apple orchards across the fictional Asker Plains, cutting some harvests in half.",
      "Agricultural scientist {N} tested a method used in other regions: running sprinklers on cold nights so that a thin coat of ice forms over the blossoms.",
      "Because water gives off heat as it freezes, the ice kept the blossoms just above the temperature that kills them, and the sprinkled trees lost far fewer blossoms.",
      "{L} is still trying to learn whether the method uses too much water for orchards in the plains' driest districts."],
      main: ["Sprinkling apple trees on cold nights seems to protect their blossoms, though it may use too much water.", "Sprinklers can protect any crop from any kind of cold weather, in every region and every season.", "Late spring frosts had been killing blossoms and cutting some harvests in the Asker Plains in half.", "The trees that were sprinkled on cold nights lost more blossoms than the trees that were not."],
      det: { q: "According to the text, why did the ice protect the blossoms?", a: ["Water gives off heat as it freezes, which kept the blossoms from getting too cold.", "The ice blocked the cold wind from reaching the blossoms on the coldest nights.", "The ice made the blossoms open later in the spring, after the frosts had ended.", "The sprinklers sprayed warm water that melted the frost before it could form."], d: "hard" },
      inf: { lead: "An orchard owner in one of the plains' driest districts should probably", a: ["find out how much water the method needs before relying on it", "run the sprinklers every night of the year, not just on cold nights", "expect frost to cause no damage at all to the orchard's blossoms", "stop growing apples because the late spring frosts are too severe"] },
      voc: { i: 1, word: "coat", a: ["layer", "jacket", "fur", "paint"], d: "easy" } },
    { s: "solution", t: [
      "Buses on Route 9 in the fictional city of Port Elsby often arrived in clumps of two or three, leaving riders to wait half an hour and then offering several buses at once.",
      "Transit planner {N} had drivers hold their buses at three stops along the route until a set departure time, instead of leaving as soon as riders had boarded.",
      "Waits became more even: the longest wait that riders faced fell from about thirty minutes to about twelve.",
      "{L} has yet to learn whether the short pauses at the three stops have made trips longer for riders already on board."],
      main: ["Holding buses until set times seems to have made waits on Route 9 shorter and more even.", "Holding buses at stops will make every bus route in the world run on time.", "Buses on Route 9 often arrived in groups of two or three.", "After the change, riders on Route 9 had to wait longer than before."],
      det: { q: "According to the text, what did the drivers do differently?", a: ["They waited at three stops until a set time before leaving.", "They left every stop as soon as riders had boarded.", "They skipped three stops to stay on schedule.", "They drove the route in groups of two or three buses."], d: "hard" },
      inf: { lead: "The text suggests that the change may have a cost for riders who", a: ["are already on a bus when it pauses at the three stops", "wait at a stop for the next bus to come along the route", "used to see several buses arrive at the same stop at once", "ride other bus routes in the city of Port Elsby"] },
      voc: { i: 0, word: "clumps", a: ["groups", "lumps of soil", "heavy footsteps", "tufts"], d: "medium" } },
    { s: "solution", t: [
      "Teachers at Clayton School in the fictional Mirren district noticed that most students left the vegetables on their lunch trays untouched.",
      "Nutritionist {N} helped the school start a garden in which each class grows vegetables that are then served in the cafeteria.",
      "During the garden's first year, the share of vegetables left uneaten fell from about 70 percent to about 40 percent.",
      "{L} wonders whether students eat more of the vegetables they grew themselves than of the vegetables bought from suppliers."],
      main: ["Since Clayton School started a class garden, its students seem to be eating more of their vegetables.", "School gardens make every student eat every vegetable.", "Each class at Clayton School grows vegetables for the cafeteria.", "Students at Clayton School have left more vegetables uneaten since the garden began."],
      det: { q: "According to the text, what share of the vegetables was left uneaten during the garden's first year?", a: ["about 40 percent", "about 70 percent", "about 30 percent", "almost none"], d: "medium" },
      inf: { lead: "To answer {L}'s question, the school could compare how much of each kind of vegetable students eat when it comes from", a: ["the school garden and when it comes from suppliers", "the cafeteria and when it comes from students' homes", "the garden's first year and when it comes from its second", "a garden at another school in the district"] } },
    { s: "solution", t: [
      "The fictional Belmont Public Library was losing hundreds of books each year because borrowers never returned them.",
      "Head librarian {N} replaced late fines with friendly text-message reminders sent three days before each book was due.",
      "In the first year of the reminders, the number of books that were never returned fell by more than half.",
      "{L} is still unsure whether ending the fines or adding the reminders made the bigger difference."],
      main: ["Since Belmont's library replaced fines with reminders, far fewer of its books have gone unreturned.", "Every library should stop lending books so that none of its books are ever lost again.", "The library's text-message reminders were sent three days before each book was due back.", "More of the library's books went unreturned after it began sending text-message reminders."],
      det: { q: "According to the text, when were the reminders sent?", a: ["three days ahead of each due date", "three days after each book was due", "on the day each book was borrowed", "once a year to every borrower"], d: "hard" },
      inf: { lead: "Because the library made both changes at the same time, it cannot tell", a: ["which change did more to reduce the number of lost books", "whether fewer of its books went unreturned after the changes", "when its text-message reminders were sent to borrowers", "whether borrowers actually received the text messages"] } },
    { s: "solution", t: [
      "Water in Brannock Creek, in the fictional Faldren Forest, had grown too warm in summer for the trout that live there.",
      "Stream ecologist {N} organized volunteers to plant fast-growing willows along a two-kilometer stretch of the creek to shade the water.",
      "Five years later, the shaded stretch stays about three degrees cooler on summer afternoons than an unshaded stretch upstream.",
      "{L} has not yet learned whether the cooler water has led more trout to return to that part of the creek."],
      main: ["Planting willows along Brannock Creek seems to have kept part of the creek cooler in summer.", "Planting trees along their banks will bring trout back to every stream that has grown warm.", "Volunteers planted fast-growing willows along a two-kilometer stretch of Brannock Creek.", "The shaded stretch of Brannock Creek is now warmer in summer than the unshaded stretch."],
      det: { q: "According to the text, how does the shaded stretch compare with the unshaded stretch upstream?", a: ["It is about three degrees cooler on summer afternoons.", "It is about three degrees warmer on summer afternoons.", "It holds about three times as many trout.", "It is about five kilometers longer."], d: "hard" },
      inf: { lead: "To complete the evaluation of the willow planting, {L} would most likely need to", a: ["count the trout in the shaded and unshaded stretches", "measure the creek's temperature on winter mornings", "plant willows along the unshaded stretch first", "find out how tall the willows have grown"] } },
    { s: "solution", t: [
      "Bicycle thefts at the main train station in the fictional city of Daventon had doubled in two years.",
      "Planner {N} replaced the station's open bike racks with a fenced bike room that riders enter with a card.",
      "In the year after the bike room opened, thefts at the station fell by about 80 percent.",
      "{L} is now checking whether thieves have simply moved to the bike racks on nearby streets."],
      main: ["A fenced bike room seems to have greatly reduced bicycle thefts at Daventon's main station.", "Fenced bike rooms have ended bicycle theft throughout the city of Daventon for good.", "Before the bike room opened, thefts at the station had doubled in just two years.", "Bicycle thefts at the station rose sharply in the year after the fenced bike room opened."],
      det: { q: "According to the text, how do riders get into the bike room?", a: ["by using a card", "with a key from the station office", "by paying a guard", "through an unlocked gate"], d: "easy" },
      inf: { lead: "If thieves have moved to nearby streets, the total number of bikes stolen in the area may", a: ["have fallen by much less than the station's numbers suggest", "have fallen by exactly 80 percent across the whole area", "have doubled again since the station's bike room opened", "have no connection at all to the station's new bike room"] } },
    { s: "solution", t: [
      "Potholes formed every spring on the roads of the fictional Rennick County, as water seeped into small cracks, froze, and pried the pavement apart.",
      "Road engineer {N} began sealing the cracks each autumn, before the first freeze, instead of filling potholes after they appeared.",
      "On the roads that were sealed, the number of new potholes each spring fell by about 60 percent.",
      "{L} has not yet compared the cost of sealing every crack with the cost of the repairs that sealing prevents."],
      main: ["Sealing cracks in autumn seems to prevent many of the potholes that form on Rennick County's roads.", "Sealing cracks each autumn will keep every road in the world completely free of potholes.", "Water that seeps into small cracks in the road can freeze and pry the pavement apart.", "The roads that were sealed in autumn developed even more new potholes the next spring."],
      det: { q: "According to the text, how do the potholes form?", a: ["Water in small cracks freezes and pushes the pavement apart.", "Heavy trucks crush the pavement when it softens in the spring.", "Sealing the cracks traps rainwater underneath the road surface.", "Hot summer sun softens the pavement until it starts to crumble."], d: "medium" },
      inf: { lead: "The county cannot yet be sure that sealing is the better choice because it does not know whether", a: ["sealing costs less than the repairs it prevents", "sealing reduced the number of new potholes", "the cracks were sealed before the first freeze", "water seeps into the cracks"] },
      voc: { i: 0, word: "pried", a: ["forced", "snooped", "asked", "begged"], d: "hard" } },
    { s: "solution", t: [
      "A small dam on the fictional Teller River had kept salmon from reaching the cool upstream pools where they lay their eggs.",
      "Fisheries biologist {N} oversaw the building of a fish ladder, a series of low steps of flowing water that lets fish climb around the dam.",
      "In its first autumn, cameras counted more than 900 salmon passing up the ladder.",
      "{L} plans to learn whether the eggs laid upstream are hatching, which will show whether the ladder is truly helping the salmon population."],
      main: ["A new fish ladder lets salmon get past the Teller River dam, though its effect on their numbers is unknown.", "Fish ladders like the one on the Teller River have saved the salmon in every river where they are built.", "A fish ladder is a series of low steps of flowing water that lets fish climb around a dam.", "No salmon were able to climb the new fish ladder around the dam during its first autumn."],
      det: { q: "According to the text, what is a fish ladder?", a: ["low steps of moving water that fish can climb", "a camera that counts fish passing a dam", "a net that lifts fish over a dam", "a cool pool where salmon lay their eggs"], d: "easy" },
      inf: { lead: "Counting salmon on the ladder cannot by itself show whether their numbers are recovering, because", a: ["the fish that pass the dam must also produce eggs that hatch", "the cameras counted more than 900 salmon passing up the ladder", "the dam on the Teller River is small compared with other dams", "the ladder was built around the side of the dam, not over it"] } },
    { s: "solution", t: [
      "Farms in the fictional Velden Hills were pumping so much groundwater for their crops that wells in nearby villages had begun to run dry.",
      "Soil scientist {N} helped twenty farms switch from sprinklers to drip lines, which deliver water directly to each plant's roots.",
      "The farms using drip lines cut their water use by about a third while harvesting about as much as before.",
      "{L} is waiting to see whether the water saved will be enough to let the village wells recover."],
      main: ["Switching to drip lines let farms in the Velden Hills use much less water without smaller harvests.", "Drip lines double the harvest of every farm that uses them, whatever crops it grows.", "Drip lines deliver water directly to the roots of each plant instead of spraying it.", "The farms that switched to drip lines ended up using more water than they had before."],
      det: { q: "According to the text, what happened to the harvests on farms that switched to drip lines?", a: ["They stayed about the same.", "They fell by about a third.", "They grew by about a third.", "They could no longer be watered."], d: "hard" },
      inf: { lead: "The text suggests that the switch should ultimately be judged by whether", a: ["the village wells begin to fill again", "the farms harvest as much as before", "the drip lines reach each plant's roots", "twenty farms switch to drip lines"] } },
  ];
  // What each sentence does, by structure (the purpose questions).
  const ROLES = {
    study: ["It presents the question that {L} set out to answer.", "It describes how {L} gathered evidence for the study.",
      "It reports the main result of {L}'s study.", "It states the conclusion that {L} draws from the study's result."],
    challenge: ["It presents a long-held view that the rest of the text calls into question.", null, null, "It offers a new explanation based on evidence the text describes."],
    solution: ["It describes a problem that the rest of the text addresses.", "It explains a solution that was tried.",
      "It reports what happened after the solution was put in place.", "It identifies a question that the results have not yet answered."],
  };
  // For "challenge", the middle sentences both introduce the researcher and give
  // evidence, so only the first and last sentences are asked about; their wrong
  // choices are roles no sentence of that text plays.
  const CHALLENGE_DECOYS = ["It describes a problem that the rest of the text addresses.", "It explains a solution that was tried.",
    "It reports the main result of a study designed to test a solution."];
  const STRUCTURE = {
    study: "A researcher poses a question, describes a study designed to answer it, reports the result, and draws a conclusion.",
    challenge: "The text presents a long-held view, introduces a researcher who examined it, describes new evidence, and offers a revised explanation.",
    solution: "The text describes a problem, explains a solution that was tried, reports the outcome, and notes what remains unknown.",
  };
  const STRUCTURE_FALSE = "The text compares two competing studies and explains why one of them is more convincing.";
  const ORDINAL = ["first", "second", "third", "last"];
  for (const sc of STUDIES) {
    if (sc.t.length !== 4 || sc.main.length !== 4 || sc.det.a.length !== 4 || sc.inf.a.length !== 4) throw new Error("study scenario incomplete: " + sc.t[0]);
    if (sc.voc && (sc.t[sc.voc.i].match(new RegExp("\\b" + sc.voc.word + "\\b", "g")) || []).length !== 1) throw new Error("vocabulary word not found once: " + sc.voc.word);
  }

  // A passage with a researcher's name. 2026-10 re-audit: a scenario's questions
  // used to get a name each, so one study came back up to nine times with only
  // the name changed. Now every question of a scenario shares one name, so they
  // share one passage, and a practice test (one question per passage) uses at
  // most one of them besides the logical-completion copy.
  const studyNames = new Map();
  function studyText(sc, sentences) {
    if (!studyNames.has(sc)) {
      // No researcher may share a surname or first name with a person in the text.
      const taken = sc.t.join(" ");
      const L = choose(LAST.filter(x => !taken.includes(x))), F = choose(FIRST.filter(x => !taken.includes(x)));
      studyNames.set(sc, [L, F + " " + L]);
    }
    const [L, N] = studyNames.get(sc);
    const fillN = (s) => s.replace(/\{N\}/g, N).replace(/\{L\}/g, L);
    return { text: sentences.map(s => fillN(s)).join(" "), L, N, f: (s) => s.replace(/\{L\}/g, L).replace(/\{N\}/g, N) };
  }
  // kind: "main" | "detail" | "inference" | "purpose-<k>" | "structure" | "vocabulary"
  function studyQuestion(sc, kind) {
    // A challenge or solution text's main idea weighs two parts (the new view
    // against the old; the result and what is still unknown), so it is hard.
    // 2026-10 re-audit: rated two steps, so medium (they were hard).
    const d = { study: "medium", challenge: "medium", solution: "medium" };
    if (kind === "inference") {
      const P = studyText(sc, sc.t.slice(0, 3).concat([sc.inf.lead + " " + BLANK + "."]));
      const [key, ...wrongs] = sc.inf.a.map(P.f);
      // No per-choice note: a wrong completion may repeat something the text does say.
      // 2026-10 re-audit 3: the explanation names the evidence the completion rests on.
      const evidence = P.f(sc.t[2]).replace(/\.$/, "");
      const q = makeQ("Which choice most logically completes the text?", key, wrongs,
        `The completion has to follow from the text's evidence: "${evidence}." Together with the start of the last sentence, that evidence points to "${key}." The other choices either repeat a detail the text already gives, which completes nothing, or claim more than the evidence supports.`, "inference");
      q.passage = P.text;
      return tag(q, "hard");
    }
    const P = studyText(sc, sc.t);
    if (kind === "main") {
      const [key, over, narrow, contra] = sc.main.map(P.f);
      const q = makeQ("Which choice best states the main idea of the text?", key, [why(over, "rd-unsupported"), narrow, why(contra, "rd-contradicts")],
        `The text as a whole supports this: ${key} One choice goes further than the text, one gives only a single detail, and one contradicts it.`, "main-idea");
      q.passage = P.text;
      return tag(q, d[sc.s]);
    }
    if (kind === "detail") {
      const [key, ...wrongs] = sc.det.a.map(P.f);
      // No per-choice note: a wrong choice may misstate a detail the text does give.
      const q = makeQ(P.f(sc.det.q), key, wrongs,
        `The text states this directly, in other words: ${key}`, "detail");
      q.passage = P.text;
      // A detail stated in the text is one step: easy (2026-10 re-audit; sc.det.d
      // rated most of them hard).
      return tag(q, "easy");
    }
    if (kind === "vocabulary") {
      const v = sc.voc, [key, ...wrongs] = v.a;
      const q = makeQ(`As used in the text, what does the ${/ /.test(v.word) ? "phrase" : "word"} "${v.word}" most nearly mean?`, key, wrongs.map(w => why(w, "rd-context")),
        `In the sentence "${P.f(sc.t[v.i])}", "${v.word}" means "${key}." The other choices are meanings of the word that don't fit this sentence, or don't make sense in it.`, "vocabulary");
      q.passage = P.text;
      return tag(q, v.d);
    }
    if (kind === "structure") {
      const others = Object.keys(STRUCTURE).filter(k => k !== sc.s).map(k => STRUCTURE[k]);
      const q = makeQ("Which choice best describes the overall structure of the text?", STRUCTURE[sc.s], others.concat([STRUCTURE_FALSE]),
        `Taken in order, the sentences do this: ${STRUCTURE[sc.s].charAt(0).toLowerCase() + STRUCTURE[sc.s].slice(1)}`, "purpose");
      q.passage = P.text;
      return tag(q, "medium");
    }
    const k = Number(kind.split("-")[1]);
    const roles = ROLES[sc.s].map(r => r && P.f(r));
    const wrongs = sc.s === "challenge" ? [roles[3 - k]].concat(CHALLENGE_DECOYS.slice(0, 2)) : roles.filter((r, i) => i !== k);
    const q = makeQ(`Which choice best describes the function of the ${ORDINAL[k]} sentence in the overall structure of the text?`, roles[k], wrongs,
      `In this text the ${ORDINAL[k]} sentence does this: ${roles[k].charAt(0).toLowerCase() + roles[k].slice(1)} Each other choice describes a different part of the text, or something the text doesn't do.`, "purpose");
    q.passage = P.text;
    return tag(q, k === 0 ? "easy" : "medium");
  }
  // Every (scenario, question kind) pair once, in a seeded order.
  function studyJobs() {
    const jobs = [];
    STUDIES.forEach((sc, i) => {
      const kinds = ["main", "detail", "inference", "structure"].concat(sc.s === "challenge" ? ["purpose-0", "purpose-3"] : ["purpose-0", "purpose-1", "purpose-2", "purpose-3"]);
      if (sc.voc) kinds.push("vocabulary");
      for (const k of kinds) jobs.push([i, k]);
    });
    return jobs;
  }
  const STUDY_JOBS = studyJobs();
  let studyNext = 0;
  function genStudyPassage() {
    if (studyNext >= STUDY_JOBS.length) return null;
    const [i, k] = STUDY_JOBS[studyNext++];
    return studyQuestion(STUDIES[i], k);
  }

  // ── Words in context ──
  // [word as it appears, text with {N}, key, wrongs, difficulty]. The key is the
  // sense used in the text; the wrong choices are other senses of the word (or
  // close neighbors) that don't fit the sentence.
  const WIC = [
    ["check", "Planting dense grasses along the riverbank helped check the erosion that had been eating away at {N}'s fields. Within two years, the bank had stopped crumbling.", "restrain", ["inspect", "mark", "test"], "medium"],
    ["sound", "The engineers declared the old bridge sound after testing every beam and cable. It reopened to traffic the following week.", "sturdy", ["noisy", "asleep", "musical"], "easy"],
    ["novel", "{N}'s novel approach surprised the judges: no other team had thought of using a kite to lift its weather sensor.", "original", ["fictional", "lengthy", "literary"], "easy"],
    ["yield", "The new variety of wheat can yield nearly twice as much grain per acre as older varieties, even in dry years.", "produce", ["surrender", "slow down", "give way"], "medium"],
    ["account", "Several witnesses gave the same account of the storm: the wind arrived first, and the rain followed an hour later.", "description", ["bank record", "bill", "importance"], "easy"],
    ["address", "The town council met to address the shortage of parking near the new library. By the end of the night, members had approved plans for a second lot.", "deal with", ["give a speech to", "write on an envelope", "send mail to"], "medium"],
    ["figure", "The museum's attendance figure for May was the highest in its history, with more than 40,000 visitors.", "number", ["shape", "person", "drawing"], "easy"],
    ["measure", "As a safety measure, the park closes the canyon trail whenever heavy rain is forecast.", "step", ["amount", "ruler", "rhythm"], "medium"],
    ["draw", "Every summer, the festival's free concerts draw visitors from across the region to the small town.", "attract", ["sketch", "pull out", "tie"], "easy"],
    ["credit", "{N} gives credit to the volunteers for the garden's success, saying that it could never have grown without them.", "recognition", ["loan", "belief", "payment plan"], "medium"],
    ["table", "Because several members were absent, the committee voted to table the proposal until its next meeting.", "postpone", ["furnish", "display", "list"], "hard"],
    ["bore out", "Later surveys bore out {N}'s prediction: as expected, the number of nesting birds rose once the island's rats were removed.", "confirmed", ["carried away", "tolerated", "gave birth to"], "hard"],
    ["steep", "The bakery faced a steep rise in the price of flour, which nearly doubled in a single year.", "sharp", ["slanted", "soaked", "mountainous"], "medium"],
    ["marked", "There was a marked improvement in the team's passing after it began practicing on a smaller field.", "noticeable", ["underlined", "graded", "stained"], "medium"],
    ["modest", "Despite its modest budget, the documentary was filmed in six countries and won several awards.", "small", ["unassuming", "shy", "proper"], "medium"],
    ["fair", "The forecast called for fair weather all weekend, so the race organizers didn't bother setting up tents.", "clear", ["just", "pale", "evenhanded"], "hard"],
    ["rough", "{N} made a rough estimate of the crowd: about five hundred people, give or take a hundred.", "approximate", ["bumpy", "harsh", "turbulent"], "easy"],
    ["run", "{N}'s family has run the hardware store on Main Street for three generations.", "managed", ["sprinted", "flowed", "campaigned"], "easy"],
    ["spell", "After a long dry spell, the first heavy rain sent water rushing down the hillside streams.", "period", ["charm", "word", "trance"], "medium"],
    ["pose", "The rising river could pose a danger to the houses closest to its banks.", "present", ["model", "pretend", "ask"], "medium"],
    ["captures", "The documentary captures the excitement of the town's first street fair through interviews with dozens of residents.", "conveys", ["imprisons", "conquers", "seizes"], "medium"],
    ["track", "Biologists used small radio tags to track the turtles as they moved between ponds.", "follow", ["race", "record", "stain"], "easy"],
    ["issue", "The newest issue of the school newspaper includes a long interview with the retiring principal.", "edition", ["problem", "result", "worry"], "easy"],
    ["stem", "Many of the complaints about the new bus schedule stem from a single change: the last bus now leaves an hour earlier.", "result", ["stop", "branch", "trim"], "medium"],
    ["weather", "The small shop managed to weather the slow winter months by selling its goods online.", "survive", ["forecast", "wear away", "dry out"], "medium"],
    ["temper", "A cool breeze from the lake helped temper the afternoon heat at the outdoor concert.", "moderate", ["anger", "harden", "provoke"], "hard"],
    ["spared", "The new floodgates spared the village from the worst of the storm surge.", "saved", ["lent", "skipped", "shared"], "medium"],
    ["commands", "{N}'s careful research commands respect even from historians who disagree with its conclusions.", "deserves", ["orders", "controls", "leads"], "hard"],
    ["rich", "The region's rich soil allows farmers to grow three crops a year.", "fertile", ["wealthy", "heavy", "expensive"], "easy"],
    ["fine", "The beach is covered in sand so fine that it feels almost like flour.", "powdery", ["excellent", "acceptable", "penalized"], "medium"],
    ["settled", "The two neighbors finally settled their argument about the fence by hiring a surveyor.", "resolved", ["moved into", "sank", "paid"], "easy"],
    ["observes", "The fictional village of Merrow still observes the custom of ringing the harbor bell at noon each day.", "follows", ["watches", "remarks", "studies"], "hard"],
    ["grave", "The engineers warned that the cracks in the dam were a grave concern that needed attention right away.", "serious", ["buried", "carved", "dark-colored"], "medium"],
    ["cast", "The streetlights cast long shadows across the empty square.", "threw", ["chose actors for", "molded", "counted"], "easy"],
    ["dwell", "Rather than dwell on the team's loss, the coach spent the next practice working on new plays.", "fixate", ["live", "reside", "stay"], "medium"],
    ["reservations", "Although {N} had reservations about the plan, {N} agreed to try it for one month.", "doubts", ["bookings", "protected lands", "seats"], "easy"],
    ["appreciate", "The owners were pleased to see the old warehouse appreciate in value after a new park opened next door.", "increase", ["thank", "enjoy", "understand"], "hard"],
    ["arresting", "The museum's most arresting exhibit is a model whale that hangs from the ceiling of the main hall.", "striking", ["stopping", "seizing", "jailing"], "hard"],
    ["banked on", "The farmers banked on an early spring, planting their seeds weeks ahead of schedule.", "counted on", ["deposited", "tilted", "piled up"], "medium"],
    ["conservative", "Even by a conservative estimate, the new trail will draw ten thousand hikers a year.", "cautious", ["traditional", "political", "old-fashioned"], "hard"],
    ["compromise", "Leaving the windows unlocked overnight could compromise the museum's security.", "endanger", ["settle", "agree on", "negotiate"], "hard"],
    ["qualified", "The judges gave the plan qualified praise, calling it promising but too expensive.", "limited", ["trained", "eligible", "licensed"], "hard"],
    ["championed", "{N} has long championed the idea of a free summer program for local students.", "supported", ["defeated", "won", "competed against"], "medium"],
    ["sharp", "There was a sharp drop in the river's level after the dam's gates were opened.", "sudden", ["pointed", "intelligent", "stylish"], "easy"],
    ["exhaustive", "{N}'s exhaustive survey of the town's trees took two summers and covered every street, park, and backyard.", "thorough", ["exhausted", "wasteful", "brief"], "hard"],
    ["discriminating", "The bakery's discriminating customers can tell at once when a loaf has been made with cheaper flour.", "perceptive", ["unfair", "prejudiced", "excluding"], "hard"],
    ["entertained", "The council entertained several proposals for the empty lot before choosing to build a playground.", "considered", ["amused", "hosted", "performed for"], "hard"],
    ["sanction", "The city refused to sanction the street fair until the organizers hired more safety staff.", "approve", ["punish", "penalize", "forbid"], "hard"],
    ["muted", "The reaction to the new design was muted: a few people praised it, but most said nothing at all.", "restrained", ["turned off", "soundless", "colorless"], "hard"],
    ["exacting", "The museum's exacting standards meant that every label was checked by three different experts.", "strict", ["collecting", "forgiving", "extorting"], "hard"],
    ["sustained", "The trail sustained heavy damage during the storm, and parts of it were closed for months.", "suffered", ["supported", "kept going", "nourished"], "hard"],
    ["deliberate", "{N} spoke in a slow, deliberate way, choosing each word with care.", "careful", ["debating", "conferring", "hurried"], "hard"],
  ];
  for (const [w, text] of WIC) if (!new RegExp("\\b" + w + "\\b").test(text)) throw new Error("word in context not in its text: " + w);
  const WIC_NAMED = WIC.filter(x => x[1].includes("{N}"));
  // Each entry once; entries with a name in them once more with another name
  // (the same item reads differently enough to practice twice).
  let wicNext = 0;
  function genWordInContext() {
    const order = WIC.concat(WIC_NAMED);
    if (wicNext >= order.length) return null;
    const [word, text, key, wrongs, d] = order[wicNext++];
    const phrase = /\s/.test(word) ? "phrase" : "word";
    const q = makeQ(`As used in the text, what does the ${phrase} "${word}" most nearly mean?`, key, wrongs.map(w => why(w, "rd-context")),
      `In this sentence "${word}" means "${key}." The other choices are other meanings of the ${phrase} that don't fit how it is used here.`, "vocabulary");
    q.passage = text.replace(/\{N\}/g, choose(NAMES));
    return tag(q, d);
  }

  // ── Tone: a critic's attitude toward a fictional work ──
  // Four attitudes, one per kind of passage, are always the four choices, so
  // the student has to read which way the critic's verdict goes.
  // Strengths and weaknesses are about different features, so a review never
  // praises and faults the same thing.
  const WORK_KINDS = {
    novel: { pos: ["its characters feel completely real", "its final chapter is unforgettable", "its descriptions of the coast are vivid"], neg: ["its middle chapters drag", "its plot is hard to follow", "its first chapters are slow to get going"], verb: "read" },
    film: { pos: ["its photography is stunning", "its lead actor gives a moving performance", "its music fits every scene"], neg: ["it runs nearly an hour too long", "its ending feels rushed", "most of its jokes fall flat"], verb: "see" },
    exhibit: { pos: ["its old maps are beautifully displayed", "its labels explain each object clearly", "its rare photographs are a delight"], neg: ["its rooms are crowded on weekends", "it closes too early in the day", "its audio guide often stops working"], verb: "visit" },
    album: { pos: ["its melodies are memorable", "its singer's voice is warm and clear", "its opening track is a delight"], neg: ["its lyrics are often clumsy", "its running order feels random", "its last few songs feel unfinished"], verb: "hear" },
  };
  const TITLES = ["The Salt Orchard", "Lanterns on Ferris Street", "A Winter at Halvern", "Rain over Tarne", "Seven Bridges", "The Glass Meadow", "Paper Boats",
    "Northbound", "Copper and Ash", "The Quiet Harbor", "Morning in Port Elsby", "Under the Kessel Hills"];
  const ATTITUDES = {
    appreciative: "appreciative, despite some reservations", disappointed: "disappointed, despite some praise",
    admiring: "wholeheartedly admiring", unimpressed: "thoroughly unimpressed",
  };
  function genCriticTone() {
    const kind = choose(Object.keys(WORK_KINDS)), K = WORK_KINDS[kind];
    const title = choose(TITLES), L = choose(LAST), N = choose(FIRST) + " " + L;
    const [p1, p2] = shuf(K.pos), [n1, n2] = shuf(K.neg);
    const att = choose(["appreciative", "appreciative", "disappointed", "disappointed", "admiring", "unimpressed"]);
    const intro = `In a review of ${title}, a fictional ${kind}, critic ${N} writes about its strengths and weaknesses.`;
    const body = {
      appreciative: `${L} admits that ${n1}. Still, ${L} argues, ${p1}, and ${p2}, so the ${kind} is well worth the time it takes to ${K.verb} it.`,
      disappointed: `${L} grants that ${p1}. But ${L} finds that ${n1} and that ${n2}, and doubts that many people will want to ${K.verb} it.`,
      admiring: `${L} praises the ${kind} without reservation: ${p1}, ${p2}, and nothing in it is wasted.`,
      unimpressed: `${L} finds little to recommend: ${n1}, ${n2}, and even its best ${kind === "exhibit" ? "rooms are" : "moments are"} forgettable.`,
    }[att].replace(/\. ([a-z])/g, (m, c) => ". " + c.toUpperCase());
    const q = makeQ(`Which choice best describes ${L}'s overall attitude toward ${title}?`, ATTITUDES[att],
      Object.keys(ATTITUDES).filter(a => a !== att).map(a => ATTITUDES[a]),
      { appreciative: `${L} names a weakness ("${n1}") but praises more and concludes that the ${kind} is worth it: appreciative, despite reservations.`,
        disappointed: `${L} grants one strength ("${p1}") but dwells on weaknesses and doubts that many people will want it: disappointed, despite some praise.`,
        admiring: `${L} praises it "without reservation" and names no weakness: wholeheartedly admiring.`,
        unimpressed: `${L} names only weaknesses and calls even its best ${kind === "exhibit" ? "rooms" : "moments"} forgettable: thoroughly unimpressed.` }[att], "tone");
    q.passage = intro + " " + body.charAt(0).toUpperCase() + body.slice(1);
    // Weighing praise against faults is two steps: medium (2026-10 re-audit; was hard).
    return tag(q, att === "appreciative" || att === "disappointed" ? "medium" : "easy");
  }

  // ── Main idea of one researcher's argument (from the cross-text frames) ──
  // One fictional researcher, one explanation, and two pieces of support: the
  // timing, and a place where the cause was absent and the change didn't happen.
  function genArgumentMainIdea() {
    const f = choose(h.XT_FRAMES);
    const L = choose(LAST), N = choose(FIRST) + " " + L;
    const [c1, c2] = shuf(f.causes).slice(0, 2);
    const passage = `${cap(f.phen)}. ${cap(f.field)} ${N} argues that the main cause is ${c1.np}. ${L} points out that ${f.short} began soon after ${c1.present}. ` +
      `${L} also found that ${f.where} ${c1.absent}, ${f.noPhen}.`;
    // 2026-10 re-audit: a plural cause takes "explain" ("hotter summers … explain").
    // 2026-10 re-audit 3: an appositive cause ("the decline of fishing, the work
    // in which …") needs its closing comma before the verb.
    const explains = (np) => (/, the work /.test(np) ? ", " : " ") + (h.XT_PLURAL && h.XT_PLURAL.has(np) ? "explain" : "explains");
    const q = makeQ("Which choice best states the main idea of the text?",
      `${L} offers two kinds of evidence that ${c1.np}${explains(c1.np)} ${f.short}.`,
      [why(`${L} argues that ${c2.np}, not ${c1.np}, ${explains(c2.np).trim().replace(/^, /, "")} ${f.short}.`, "rd-unsupported"),
        `${cap(f.short)} began soon after ${c1.present}.`,
        why(`${L} concludes that ${f.short} happened just as much where ${c1.absent}.`, "rd-contradicts")],
      `The text names one explanation (${c1.np}) and gives two kinds of support for it: the timing, and the places where it was absent and ${f.noPhen}. That is its main idea; the timing alone is one detail, and the text says nothing about ${c2.np}.`, "main-idea");
    q.passage = passage;
    // One explanation and its support, said plainly: a one-step main idea.
    return tag(q, "easy");
  }

  // ── More main-idea, purpose and vocabulary questions (2026-10 re-audit) ──
  // Those pools were thin (116, 164 and 82 questions). Everything here is
  // fictional: people, places, species and studies. Three streams:
  //   STUDIES_B     new study / challenge / solution scenarios in the format of
  //                 STUDIES, asked only main idea, structure, one sentence's
  //                 function and a word in context, all on one copy of the passage
  //   SHORT_TEXTS   short literary, argumentative and informational texts, each
  //                 asked its main idea and its main purpose (one passage)
  //   WIC_B         more words in context, one question each
  // pk: the sentence whose function is asked (0 or 3 for "challenge", which has no
  // single role for its middle sentences).
  const STUDIES_B = [
    { s: "study", pk: 2, t: [
      "Education researcher {N} wanted to know whether keeping the public library in the fictional town of Brindle Cove open until nine on school nights would help students finish their homework.",
      "{L} tracked how many assignments students at the town's middle school turned in on time during the semester before the change and the semester after it.",
      "After the library began staying open later, the share of assignments turned in on time rose from 78 percent to 86 percent, and the rise was largest among students without a computer at home.",
      "{L} concludes that the later hours helped many students, though {L} notes that the town also hired two homework tutors that same semester."],
      main: ["Later library hours may have helped Brindle Cove students turn in more of their homework on time.", "Later library hours are the only reason that any student in Brindle Cove finishes homework.", "The share of assignments turned in on time rose from 78 percent to 86 percent.", "Students turned in fewer assignments on time after the library began staying open later."],
      voc: { i: 1, word: "tracked", a: ["recorded", "hunted", "left footprints on", "steered"], d: "medium" } },
    { s: "study", pk: 3, t: [
      "Agricultural scientist {N} wanted to find out whether planting clover between rows of corn would reduce the need for fertilizer on farms in the fictional Hollin Valley.",
      "On twelve farms, {L} planted clover between the corn rows in half of each field and left the other half bare, giving both halves the same small amount of fertilizer.",
      "At harvest, the halves with clover produced about as much corn as fully fertilized fields nearby, while the bare halves produced about a fifth less.",
      "{L} concludes that clover can replace much of the fertilizer the farms now use, but cautions that the study covered only a single, unusually wet growing season."],
      main: ["Planting clover between corn rows may let Hollin Valley farms use much less fertilizer.", "Clover makes fertilizer unnecessary on every kind of farm in every kind of weather.", "The study was carried out on twelve farms during one growing season.", "Corn grown with clover between its rows produced far less than corn grown in bare soil."],
      voc: { i: 3, word: "covered", a: ["included", "hid", "protected", "paid for"], d: "easy" } },
    { s: "study", pk: 1, t: [
      "Biologist {N} wondered whether traffic noise changes the songs of the Ashby finch, a fictional songbird that lives in both cities and forests.",
      "{L} recorded the songs of sixty males, thirty living beside busy roads and thirty living deep in a quiet forest, and measured the pitch of each song.",
      "The roadside finches sang at a noticeably higher pitch than the forest finches, and their songs were shorter.",
      "{L} concludes that the finches adjust their songs so that they can be heard over low-pitched traffic noise, though {L} has not yet tested whether the higher songs attract mates as well."],
      main: ["Ashby finches near busy roads seem to change their songs so that they can be heard over traffic.", "Every bird that lives near a road sings at a higher pitch than birds that live elsewhere.", "Sixty male finches were recorded, half beside roads and half in a forest.", "Finches living near busy roads sang at a lower pitch than finches living in the forest."],
      voc: { i: 3, word: "adjust", a: ["modify", "settle", "straighten", "insure"], d: "medium" } },
    { s: "study", pk: 2, t: [
      "Psychologist {N} wanted to know whether students at the fictional Linden Academy remember more of a lecture when they take notes by hand than when they type them.",
      "{L} had two groups of students watch the same twenty-minute lecture, one group writing notes on paper and the other typing on laptops, and quizzed everyone a week later.",
      "The two groups did equally well on questions about facts, but the students who wrote by hand did better on questions that asked them to explain how ideas were connected.",
      "{L} concludes that writing by hand may help students understand ideas rather than simply record them, but notes that the quiz was given only once."],
      main: ["Taking notes by hand seemed to help Linden Academy students understand how a lecture's ideas fit together.", "Students who type their notes forget everything in a lecture within a week.", "Students watched the same twenty-minute lecture and were quizzed a week later.", "Students who typed their notes did better than others at explaining how ideas were connected."],
      voc: { i: 3, word: "record", a: ["copy down", "set a best mark for", "play back", "release as music"], d: "medium" } },
    { s: "study", pk: 1, t: [
      "Economist {N} wanted to know whether making buses free on weekends would bring more shoppers to the small stores in downtown Port Elsby, a fictional city.",
      "For six months, {L} compared weekend sales at forty downtown stores with their sales during the same months of the year before, when riders still paid a fare.",
      "Weekend sales rose by an average of 12 percent, while sales at similar stores in a nearby town without free buses barely changed.",
      "{L} concludes that free weekend buses brought more shoppers downtown, though it is not yet clear whether the extra sales cover what the city spends on the program."],
      main: ["Free weekend buses seem to have brought more shoppers to the small stores of downtown Port Elsby.", "Free buses would double the sales of every store in every city.", "Sales at forty downtown stores were compared with sales from the year before.", "Weekend sales at downtown stores fell after the buses became free."],
      voc: { i: 3, word: "cover", a: ["pay for", "hide", "report on", "spread over"], d: "medium" } },
    { s: "study", pk: 3, t: [
      "Architect {N} wanted to find out whether planting trees in the courtyards of apartment buildings in the fictional city of Daventon would lower residents' summer electricity bills.",
      "{L} compared the July bills of 150 apartments facing courtyards that had been planted with trees five years earlier with those of 150 similar apartments facing bare courtyards.",
      "Apartments facing the planted courtyards used about 15 percent less electricity, most of the difference coming from air conditioners.",
      "{L} concludes that courtyard trees can noticeably cut cooling costs, though the effect may be smaller in buildings whose apartments get little afternoon sun."],
      main: ["Trees in Daventon's apartment courtyards seem to lower residents' summer electricity use.", "Planting a tree anywhere will cut a building's electricity bills in half.", "The July electricity bills of 300 apartments in Daventon were compared.", "Apartments facing bare courtyards used less electricity than apartments facing trees."],
      voc: { i: 3, word: "cut", a: ["reduce", "slice", "edit out", "skip"], d: "easy" } },
    { s: "study", pk: 2, t: [
      "Museum researcher {N} wanted to know whether children remember more about fossils when they are allowed to handle them.",
      "At the fictional Corran Ridge Museum, {L} led two groups of ten-year-olds through the same fossil exhibit, letting one group hold real fossils while the other only looked at them behind glass.",
      "A month later, the children who had held the fossils could name and describe nearly twice as many of them.",
      "{L} concludes that touching objects helps children remember what they learn in museums, although {L} points out that fossils are sturdy and that many objects are too fragile to handle."],
      main: ["Handling fossils seems to help children remember more of what they see in a museum.", "Children can learn about fossils only by touching them.", "One group of ten-year-olds looked at the fossils behind glass.", "Children who held the fossils remembered fewer of them than children who only looked."],
      voc: { i: 1, word: "led", a: ["guided", "commanded", "was winning", "caused"], d: "easy" } },
    { s: "study", pk: 1, t: [
      "Sports scientist {N} wanted to know whether a ten-minute warm-up of jumping and jogging drills would reduce injuries among players in a fictional youth soccer league.",
      "{L} had half of the league's twenty teams use the warm-up before every practice and game for a season, while the other half warmed up as they always had.",
      "Teams that used the new warm-up had about a third fewer ankle and knee injuries.",
      "{L} concludes that the warm-up protects young players, but notes that coaches on those teams may also have been more careful in other ways because they knew about the study."],
      main: ["A short warm-up of jumping and jogging drills seems to have reduced injuries in the youth league.", "The new warm-up prevents every kind of injury in every sport.", "Twenty teams in a fictional league took part in the study for a season.", "Teams that used the new warm-up had more injuries than the teams that did not use it."],
      voc: { i: 0, word: "drills", a: ["exercises", "tools for making holes", "machines for planting seeds", "loud alarms"], d: "easy" } },
    { s: "challenge", pk: 0, t: [
      "For decades, guidebooks have claimed that the stone walls crisscrossing the fictional Harrow Downs were built by medieval monks to mark the boundaries of their land.",
      "Archaeologist {N} doubted that account, because no record from the monastery mentions building walls.",
      "Testing the soil sealed beneath the walls, {L} found that the oldest sections were built about two hundred years after the monastery closed, at a time when local farmers were fencing in sheep.",
      "{L} argues that the walls were built by farmers to hold their flocks, not by monks."],
      main: ["Evidence from the soil suggests that the Harrow Downs walls were built by sheep farmers rather than monks.", "No medieval monks ever lived anywhere near the Harrow Downs.", "Guidebooks have long described the stone walls that crisscross the Harrow Downs.", "The soil tests show that the oldest walls were built while the monastery was still open."],
      voc: { i: 3, word: "hold", a: ["contain", "grasp", "host", "believe"], d: "easy" } },
    { s: "challenge", pk: 3, t: [
      "Many residents of the fictional city of Wexley believe that the city's pigeons nest mainly in old church towers.",
      "Wildlife biologist {N} questioned that belief after noticing how few pigeons gathered near the towers at dusk.",
      "When {L} and a team of volunteers searched the city, they found that four of every five nests were tucked under highway bridges and parking garages.",
      "{L} concludes that Wexley's pigeons rely far more on modern concrete structures than on old buildings."],
      main: ["A citywide search suggests that most of Wexley's pigeons nest under bridges and garages, not in church towers.", "Pigeons in every city avoid old buildings entirely.", "Few pigeons gather near Wexley's church towers at dusk.", "Most of the pigeon nests that the volunteers found in Wexley were in old church towers."],
      voc: { i: 2, word: "tucked", a: ["placed out of sight", "folded into pleats", "eaten heartily", "covered with a blanket"], d: "medium" } },
    { s: "challenge", pk: 0, t: [
      "Historians of the fictional island of Tarne have long assumed that its fishing villages all spoke a single dialect.",
      "Linguist {N} began to doubt this after hearing elderly residents of two neighboring villages use different words for the same kinds of fish.",
      "Studying letters and diaries from the 1800s, {L} found that the villages on the island's north and south coasts used different words for boats, nets, and weather as well.",
      "{L} argues that Tarne once had two distinct dialects, which blended into one only after a road joined the two coasts in the 1920s."],
      main: ["Old letters and diaries suggest that Tarne once had two separate dialects that later merged.", "Every island in the region once had several dialects of its own.", "Elderly residents of two villages use different words for the same fish.", "The letters show that Tarne's villages have always spoken exactly the same dialect."],
      voc: { i: 3, word: "joined", a: ["connected", "became a member of", "took part in", "married"], d: "easy" } },
    { s: "challenge", pk: 3, t: [
      "Farmers in the fictional Asker Plains have long blamed late spring frosts for the region's poor cherry harvests.",
      "Agricultural scientist {N} suspected another cause, since the poor harvests continued even in years without frost.",
      "{L} found that the harvests had fallen steadily as the number of wild bees in the region declined, and that orchards where beekeepers brought in hives produced normal crops.",
      "{L} argues that a shortage of pollinating bees, rather than frost, explains most of the poor harvests."],
      main: ["The poor cherry harvests in the Asker Plains seem to be caused mainly by a shortage of bees, not by frost.", "Frost has never damaged a single cherry crop anywhere in the Asker Plains in any year.", "Some beekeepers in the region brought hives into the orchards.", "The harvests were poor mainly in the years with late spring frosts."],
      voc: { i: 2, word: "steadily", a: ["continuously", "calmly", "firmly", "faithfully"], d: "medium" } },
    { s: "challenge", pk: 0, t: [
      "Readers have long believed that Ilse Varn, a fictional poet, wrote her famous sea poems while living in a lighthouse on the coast.",
      "Literary historian {N} grew skeptical after noticing that the poems never mention the sound of the sea.",
      "Comparing Varn's handwritten drafts with old railway timetables printed on the back of some pages, {L} found that the poems were written while Varn worked as a clerk in an inland city.",
      "{L} argues that Varn wrote the sea poems from memory and imagination, years after leaving the coast."],
      main: ["Clues in Varn's drafts suggest that she wrote her sea poems far from the sea, from memory.", "Varn never saw the sea at any point in her life.", "Some of Varn's drafts were written on the backs of railway timetables.", "The drafts show that Varn wrote the poems while living in a lighthouse."],
      voc: { i: 1, word: "grew", a: ["became", "cultivated", "increased in size", "matured"], d: "easy" } },
    { s: "challenge", pk: 3, t: [
      "Park rangers in the fictional Velden Hills have long believed that hikers who leave the trails are the main cause of the erosion on the hills' steep slopes.",
      "Geologist {N} was not convinced, because the worst erosion was on slopes that few hikers visit.",
      "{L} found that the worst-eroded slopes were those where a fast-spreading weed had crowded out the native grasses, whose roots hold soil in place.",
      "{L} argues that the weed, not foot traffic, is mainly responsible for the erosion."],
      main: ["Erosion in the Velden Hills seems to be caused mainly by a weed that crowds out native grasses, not by hikers.", "Hikers never damage the slopes of any hills.", "Native grasses have roots that hold soil in place.", "The worst erosion in the Velden Hills is found on the slopes that hikers visit most often."],
      voc: { i: 2, word: "crowded out", a: ["took the place of", "filled with crowds", "shouted over", "squeezed into"], d: "medium" } },
    { s: "challenge", pk: 0, t: [
      "A local legend in the fictional town of Calder Falls holds that the town's first electric streetlights were installed in 1902 to celebrate a visit by the governor.",
      "Historian {N} searched for evidence of the visit and found none.",
      "Instead, {L} found council records showing that the lights were paid for by a group of shop owners who wanted customers to feel safe shopping after dark.",
      "{L} argues that the streetlights were a business decision, and that the legend about the governor grew up decades later."],
      main: ["Council records suggest that the first streetlights in Calder Falls were put up by shop owners for business reasons.", "No governor has ever visited the town of Calder Falls.", "Shop owners in Calder Falls wanted customers to feel safe after dark.", "The council records show that the lights were installed to celebrate the governor's visit in 1902."],
      voc: { i: 3, word: "grew up", a: ["developed", "became an adult", "was raised", "got taller"], d: "medium" } },
    { s: "challenge", pk: 3, t: [
      "Fishers in the fictional Corvel Bay have long thought that the bay's crabs move to deeper water every winter to escape the cold.",
      "Marine biologist {N} decided to test that idea by fitting fifty crabs with small tracking tags.",
      "The tags showed that most of the crabs stayed in shallow water all winter, burrowing into the mud on cold nights.",
      "{L} argues that the crabs survive the winter by burrowing, not by moving to deeper water, which would explain why winter traps set in deep water catch so few of them."],
      main: ["Tracking tags suggest that Corvel Bay's crabs spend the winter burrowed in shallow mud rather than in deep water.", "Every kind of crab in every bay burrows into mud during the winter.", "Fifty crabs in Corvel Bay were fitted with small tracking tags.", "The tracking tags showed that most of the crabs moved into deeper water as winter began."],
      voc: { i: 3, word: "set", a: ["placed", "hardened", "scheduled", "assigned"], d: "easy" } },
    { s: "solution", pk: 2, t: [
      "Every spring, melting snow flooded the basement of the old public library in the fictional town of Fennick, damaging hundreds of books.",
      "Building manager {N} had a shallow ditch dug around the building and planted it with grasses that soak up water.",
      "In the two springs since, the basement has stayed dry, even during the heaviest thaw in a decade.",
      "{L} still does not know whether the ditch will keep working as the grasses' roots fill it in over time."],
      main: ["A grass-planted ditch seems to have kept the Fennick library's basement dry, though it may not last.", "Ditches planted with grass can stop flooding in any building anywhere.", "The library's basement used to flood every spring when the winter's snow melted.", "The basement flooded even more often after the ditch was dug."],
      voc: { i: 1, word: "soak up", a: ["absorb", "enjoy", "drench", "learn eagerly"], d: "medium" } },
    { s: "solution", pk: 1, t: [
      "Long lines at the lunch counter of the fictional Ridley Middle School meant that many students had only a few minutes left to eat.",
      "Cafeteria director {N} added a second serving line and let students order their meals in the morning using a paper slip.",
      "The average wait fell from fourteen minutes to five, and the amount of food thrown away each day dropped by nearly a quarter.",
      "{L} is now trying to find out whether the drop in waste came from shorter lines or from students choosing their meals ahead of time."],
      main: ["A second line and morning orders seem to have shortened lunch lines at Ridley Middle School.", "Every school can end food waste by adding a second lunch line.", "Students at Ridley Middle School ordered their meals using a paper slip.", "Students at Ridley waited longer for lunch after the changes were made."],
      voc: { i: 2, word: "dropped", a: ["decreased", "let fall", "left out", "visited briefly"], d: "easy" } },
    { s: "solution", pk: 2, t: [
      "Deer crossing a highway in the fictional Faldren Forest caused dozens of collisions with cars each year.",
      "Wildlife engineer {N} worked with the state to build a wide bridge covered with soil and plants that lets animals cross above the traffic.",
      "Cameras showed deer using the bridge almost every night, and collisions on that stretch of highway fell by more than 80 percent in its first two years.",
      "{L} has not yet learned whether smaller animals, such as turtles and salamanders, use the bridge as well."],
      main: ["A planted wildlife bridge seems to have sharply cut collisions between cars and deer in the Faldren Forest.", "Bridges for animals prevent every kind of road accident.", "The bridge over the highway is covered with soil and plants.", "Collisions between cars and deer on the highway rose after the wildlife bridge was built."],
      voc: { i: 2, word: "stretch", a: ["section", "pull of a muscle", "exaggeration", "final part of a race"], d: "medium" } },
    { s: "solution", pk: 1, t: [
      "Shoppers at the fictional Penhallow Market often complained that they could not find the stalls they were looking for.",
      "Market manager {N} replaced the handwritten signs with a large map at each entrance and numbered every stall.",
      "In a survey a month later, three times as many shoppers said that finding their way around the market was easy.",
      "{L} still wants to know whether the change has led shoppers to visit more stalls or simply to find their usual ones faster."],
      main: ["New maps and numbered stalls seem to have made Penhallow Market easier for shoppers to find their way around.", "Maps solve every problem that shoppers have at every market.", "The market's handwritten signs were replaced with maps at each entrance.", "After the change, fewer shoppers said that finding their way around the market was easy."],
      voc: { i: 1, word: "replaced", a: ["swapped out", "put back", "succeeded in a job", "repaid"], d: "medium" } },
    { s: "solution", pk: 3, t: [
      "Algae blooms turned the water of the fictional Linden Reservoir green every August, giving the town's tap water an earthy taste.",
      "Water engineer {N} installed solar-powered pumps that keep the reservoir's water gently moving, since the algae grow fastest in calm, warm water.",
      "For the past two summers, the water has stayed clear, and complaints about the taste have nearly stopped.",
      "{L} does not yet know whether the pumps will work as well in a summer that is hotter than the last two."],
      main: ["Pumps that keep the water moving seem to have prevented the summer algae blooms in Linden Reservoir.", "Keeping water moving prevents algae blooms in every lake and river in the world.", "The pumps installed in the reservoir run on solar power.", "The algae blooms grew worse after the pumps were installed."],
      voc: { i: 0, word: "blooms", a: ["sudden growths", "flowers", "healthy glows", "periods of greatest beauty"], d: "medium" } },
    { s: "solution", pk: 2, t: [
      "The fictional Ashworth Community Pool was losing money because few people used it on weekday mornings.",
      "Pool director {N} began offering free swimming lessons for older adults on those mornings, paid for by a small grant.",
      "Morning attendance tripled within a year, and many of the new swimmers also bought memberships for the rest of the week.",
      "{L} is not sure whether the pool can keep the new swimmers once the grant runs out and the lessons are no longer free."],
      main: ["Free morning lessons for older adults seem to have brought many new swimmers to the Ashworth pool.", "Free lessons will make every public pool in the country profitable within a year.", "The lessons for older adults were paid for by a small grant.", "Fewer people swam on weekday mornings after the lessons began."],
      voc: { i: 1, word: "offering", a: ["providing", "sacrificing", "proposing to pay", "bidding"], d: "easy" } },
    { s: "solution", pk: 1, t: [
      "Students at the fictional Daventon Science Museum's summer camp kept losing interest during the long morning lectures.",
      "Camp director {N} replaced half of the lecture time with hands-on experiments that students designed in small teams.",
      "End-of-camp surveys showed that four of every five students now rated the mornings as their favorite part of the day, up from one in five.",
      "{L} has not yet measured whether the students learned as much science as campers did in the years with longer lectures."],
      main: ["Swapping some lectures for team experiments seems to have made the camp's mornings much more popular.", "Experiments are always better than lectures for teaching any subject.", "The students designed their experiments in small teams.", "After the change, fewer students rated the mornings as their favorite part of the day."],
      voc: { i: 2, word: "rated", a: ["judged", "scolded", "priced", "deserved"], d: "medium" } },
    { s: "solution", pk: 3, t: [
      "Bicycles stolen from outside the fictional Harlow train station had become so common that many riders stopped cycling there.",
      "Transit planner {N} had a staffed, covered bicycle shelter built next to the station, where riders can park for free.",
      "Reported thefts at the station fell from about ten a month to one, and the number of bicycles parked there each day doubled.",
      "{L} is still trying to learn whether thieves have simply moved on to other stations nearby."],
      main: ["A staffed bicycle shelter seems to have greatly reduced bicycle thefts at the Harlow station.", "Bicycle shelters end bicycle theft in every city.", "Riders can park their bicycles in the shelter for free.", "Bicycle thefts at the Harlow station rose sharply after the staffed shelter opened."],
      voc: { i: 1, word: "covered", a: ["roofed", "reported on", "paid for", "hidden"], d: "easy" } },
  ];
  for (const sc of STUDIES_B) {
    if (sc.t.length !== 4 || sc.main.length !== 4 || !sc.voc || sc.voc.a.length !== 4) throw new Error("study scenario incomplete: " + sc.t[0]);
    if ((sc.t.join(" ").match(new RegExp("\\b" + sc.voc.word + "\\b", "g")) || []).length !== 1) throw new Error("vocabulary word not found once in the text: " + sc.voc.word);
    if (sc.s === "challenge" ? ![0, 3].includes(sc.pk) : !(sc.pk >= 0 && sc.pk <= 3)) throw new Error("bad pk: " + sc.t[0]);
  }
  const STUDY_JOBS_B = [];
  STUDIES_B.forEach((sc) => { for (const k of ["main", "structure", "purpose-" + sc.pk, "vocabulary"]) STUDY_JOBS_B.push([sc, k]); });
  let studyNextB = 0;
  function genStudyPassageB() {
    if (studyNextB >= STUDY_JOBS_B.length) return null;
    const [sc, k] = STUDY_JOBS_B[studyNextB++];
    return studyQuestion(sc, k);
  }

  // Short texts: [text, main idea (key, goes too far, one detail, contradicts),
  // main purpose (key first), difficulty of the main-idea and purpose questions].
  const SHORT_TEXTS = [
    ["When Marisol's grandmother handed her the old sewing box, Marisol expected spools of thread and a few buttons. Instead she found dozens of folded notes, each recording a garment her grandmother had made and the person it was for: a christening gown, a wedding vest, a coat for a neighbor who had lost his job. Marisol read them until the light faded. She had thought of her grandmother's sewing as a hobby; now it looked more like a history of the whole street.",
      ["Marisol discovers that her grandmother's sewing was closely tied to the lives of the people around her.", "Marisol decides to become a professional tailor like her grandmother.", "The sewing box contained a note about a christening gown.", "Marisol finds that the old sewing box holds nothing but spools of thread and buttons."],
      ["To show how a discovery changes a character's view of a family member's work", "To explain how to keep records of sewing projects", "To describe a disagreement between a grandmother and her granddaughter", "To argue that hobbies are less valuable than paid work"], "medium", "medium"],
    ["Members of the fictional Wexley city council have proposed replacing the downtown parking garage with a park. Council member Dana Okafor opposes the plan, but not because she dislikes parks. She points out that the garage is the only place where the city's delivery trucks can unload without blocking traffic, and that no other site has been found for them. Until one is, she argues, tearing down the garage would make downtown streets more crowded, not less.",
      ["Okafor opposes the park plan because the garage serves a need that no other site currently meets.", "Okafor believes that Wexley should never build another park.", "Delivery trucks unload at the downtown parking garage.", "Okafor supports replacing the garage because a park would reduce traffic downtown."],
      ["To explain the reasoning behind a council member's objection to a proposal", "To describe the history of Wexley's downtown parking garage", "To argue that every city should build more parks", "To compare two possible designs for a new park"], "medium", "medium"],
    ["The marsh lantern, a fictional beetle of the Ostrow Wetlands, glows only on nights when the air is still. Researchers long thought that the glow attracted mates, but recordings show that the beetles glow most when bats are hunting nearby. Bats that catch a marsh lantern usually drop it at once, since the beetle tastes bitter. The glow, it now seems, works less like an invitation than a warning.",
      ["The marsh lantern's glow appears to warn bats away rather than to attract mates.", "Every glowing insect uses its light to warn away the animals that hunt it.", "Bats usually drop marsh lanterns because the beetles taste bitter.", "The glow mainly helps the beetles find mates on still nights."],
      ["To present evidence that changed researchers' explanation of a beetle's behavior", "To describe how bats find their prey at night", "To argue that the Ostrow Wetlands should be protected from development", "To explain why the beetles glow only on windy nights"], "medium", "medium"],
    ["Theo had practiced the opening of the sonata so many times that his fingers found the keys without him. At the recital, though, the first notes came out too fast, and for a moment he was sure the whole piece was lost. Then he heard his teacher's advice in his head—listen, don't hurry—and let the next phrase breathe. By the last page, he had stopped thinking about mistakes and was simply playing.",
      ["After a shaky start, Theo recovers and becomes absorbed in his performance.", "Theo decides that he will never perform in public again.", "Theo's teacher had told him to listen and not to hurry.", "Theo's recital goes badly from the first note to the last."],
      ["To describe how a character regains his focus during a performance", "To explain how to practice a difficult sonata", "To compare two students' recitals", "To show a teacher criticizing a student's playing at a recital"], "easy", "medium"],
    ["In 1910, the fictional town of Brindle Cove had no bridge across its river, and residents crossed by ferry. When a flood destroyed the ferry, the town's carpenters spent a summer building a wooden footbridge from boards that families donated. Many of the boards still carry the names that donors carved into them. The bridge has been repaired many times, but the town has kept every carved board it could.",
      ["Brindle Cove's footbridge was built from donated boards, and the town has worked to preserve them.", "Every bridge in the region was built by volunteers from donated wood.", "A flood destroyed the ferry that Brindle Cove's residents used.", "Brindle Cove has replaced all of the bridge's carved boards with new, unmarked ones."],
      ["To describe how a town's bridge was built and why parts of it have been kept", "To argue that ferries are safer than bridges", "To explain how floods damage wooden structures", "To compare the costs of repairing an old bridge and replacing it with a new one"], "easy", "medium"],
    ["Many schools in the fictional Mirren district ban phones during lunch. Columnist Ravi Desai argues that the ban misses the point. In his view, students would talk to one another more if the cafeteria had round tables instead of long rows, and if lunch lasted longer than twenty minutes. The phones, he writes, are a symptom of a lunch period designed for speed rather than conversation.",
      ["Desai argues that the way lunch is set up, not phones, is the main obstacle to conversation.", "Desai believes that students should be allowed to use phones during every class.", "Lunch periods in the Mirren district last twenty minutes.", "Desai argues that banning phones is the best way to get students talking."],
      ["To present a writer's alternative explanation for a problem that a rule tries to solve", "To describe the history of phone bans in schools", "To report the results of a study of how long school lunch periods last", "To explain how cafeteria tables are manufactured"], "medium", "hard"],
    ["For weeks, Anouk had told everyone that she didn't care whether she made the team. When the list went up on the gym door, she walked past it twice before she let herself look. Her name was there, near the bottom. She read it three times, then went outside so no one would see how wide she was smiling.",
      ["Anouk cared much more about making the team than she had let others know.", "Anouk has always wanted to be the captain of the team.", "Anouk's name was near the bottom of the list.", "Anouk is disappointed to learn that she made the team after all."],
      ["To reveal a character's true feelings through her actions", "To explain how teams are chosen at a school", "To describe a conflict between two teammates", "To argue that teams should not post their lists in public"], "medium", "medium"],
    ["The fictional village of Merrow Point has no streetlights, by choice. In 2015, residents voted to remove them so that the night sky would be easier to see, and the village now holds a stargazing festival each fall. Visitors are asked to use only dim red flashlights, which disturb night vision less than white ones. Shop owners, who once worried that dark streets would keep customers away, now count the festival as their busiest week of the year.",
      ["Merrow Point gave up its streetlights to make the night sky easier to see, and the choice has drawn visitors.", "Every town could attract more visitors by removing its streetlights.", "Visitors to the festival are asked to use red flashlights.", "Shop owners in Merrow Point say that the stargazing festival has hurt their business."],
      ["To describe a village's decision about its streetlights and what followed from it", "To argue that streetlights make towns less safe", "To explain how the human eye adjusts to darkness and to red light", "To compare two villages' stargazing festivals"], "easy", "medium"],
    ["Engineers at the water department of the fictional city of Daventon want to replace the city's old cast-iron pipes with plastic ones, which cost less and do not rust. The department's chief engineer, Mara Lindqvist, has urged caution: plastic pipes can soften near the hot-water lines that run beneath the city's oldest neighborhoods. She recommends using plastic everywhere except in those neighborhoods, where she wants a more heat-resistant material.",
      ["Lindqvist supports plastic pipes for most of the city but not where hot-water lines run.", "Lindqvist believes that plastic pipes should never be used in any city.", "Plastic pipes cost less than cast-iron pipes and do not rust.", "Lindqvist wants plastic pipes installed in every part of the city."],
      ["To explain a recommendation that accepts a plan in part and limits it in part", "To describe how cast-iron pipes are made", "To argue that the city should keep all of its old pipes", "To report a dispute between the water departments of two different cities"], "medium", "hard"],
    ["Every Saturday, Grandpa Ike walked Jonah to the bakery on Fern Street and let him choose one pastry. Jonah always chose the same one, a twisted cinnamon roll, and Grandpa Ike always pretended to be surprised. Years later, when the bakery closed, Jonah realized that he had never once asked what Grandpa Ike would have chosen.",
      ["Looking back, Jonah sees that the Saturday ritual was arranged around him by his grandfather.", "Jonah regrets that he never learned how to bake cinnamon rolls.", "The bakery that Jonah and his grandfather visited every Saturday was on Fern Street.", "Grandpa Ike was truly surprised each time by Jonah's choice."],
      ["To show how a childhood memory takes on new meaning for a character", "To describe the history of a neighborhood bakery", "To explain how cinnamon rolls are made", "To argue that small bakeries should not be allowed to close"], "hard", "medium"],
    ["In the fictional mountain town of Calder Falls, winter snow once cut off the school for days at a time. In 1958, a local mechanic named Otto Brandt built a snow-clearing machine from a tractor engine and an old water wheel. The machine was slow and broke down often, but it kept the school road open for nine winters in a row. The town still displays it beside the road it cleared.",
      ["A homemade machine built by a local mechanic kept the Calder Falls school road open for years.", "Otto Brandt invented the first snow-clearing machine ever built anywhere in the world.", "The machine was built from a tractor engine and a water wheel.", "The machine never worked well enough to clear the school road."],
      ["To describe how a resident solved a local problem and how the town remembers it", "To explain how tractor engines work", "To argue that mountain towns should build more roads to their schools", "To compare snowfall in different mountain towns"], "easy", "medium"],
    ["Some teachers at the fictional Linden Academy want to stop grading homework, arguing that grades make students afraid to make mistakes while they are still learning. Others worry that students will skip work that isn't graded. Science teacher Lucia Ferreira offers a middle path: she comments on every homework assignment but records only whether it was completed. In her classes, she reports, completion rates have stayed the same, and students ask more questions.",
      ["Ferreira describes a way of handling homework that addresses concerns on both sides of a debate.", "Ferreira believes that grades should be removed from every subject at every school.", "Some teachers worry that students will skip work that isn't graded.", "Ferreira grades every homework assignment strictly for accuracy."],
      ["To present one teacher's compromise in a disagreement about grading homework", "To argue that homework should be banned", "To explain how Linden Academy calculates each student's final grades", "To describe the history of homework"], "medium", "hard"],
    ["The first time Selin tried to plant a garden, nothing came up but weeds. The second year, she read every seed packet twice and watered at the same hour each evening, and a few thin carrots appeared. This year, standing among tomato vines taller than she was, she found herself giving advice to the neighbor who had once laughed at her weeds.",
      ["Through patience and effort, Selin has become a skilled gardener.", "Selin plans to become a professional farmer.", "Selin watered her garden at the same hour each evening.", "Selin's garden has failed in every year that she has tried."],
      ["To trace a character's growth over several attempts at a task", "To give instructions for growing tomatoes", "To describe a long-running conflict between neighbors", "To compare different kinds of seeds"], "easy", "medium"],
    ["When the fictional city of Port Elsby painted bright crosswalks with wide stripes at twenty busy intersections, officials hoped drivers would slow down. A year later, the share of drivers who stopped for people waiting to cross had risen at most of those intersections. At four of them, however, nothing changed. All four had something in common: the crosswalk sat just beyond a sharp curve, where drivers saw it too late.",
      ["Bright crosswalks seemed to make more drivers stop, except where drivers could not see them in time.", "Bright crosswalks prevent every accident at every intersection.", "Port Elsby painted crosswalks at twenty busy intersections.", "The new crosswalks made drivers less likely to stop at most of the twenty intersections."],
      ["To report the results of a change and point out where it did not work", "To argue that cities should stop painting bright crosswalks", "To explain how curves in a road are designed", "To describe the history of crosswalks"], "medium", "medium"],
    ["Kenji had spent the whole train ride rehearsing what he would say to his cousin, whom he had not seen in six years. But when the doors opened and Hiro waved from the platform, holding up a hand-drawn sign with Kenji's childhood nickname on it, every sentence Kenji had prepared disappeared. He laughed instead, and so did Hiro, and for the rest of the afternoon neither of them needed a script.",
      ["Kenji's worries about the reunion vanish once his cousin welcomes him warmly.", "Kenji and Hiro decide to move to the same city.", "Hiro held up a hand-drawn sign at the station.", "The reunion is tense, and the cousins struggle to talk to each other."],
      ["To show how a character's nervousness gives way to ease", "To describe a long train journey", "To explain how childhood nicknames are usually chosen", "To compare two cousins' childhoods"], "easy", "medium"],
    ["The fictional Corran Ridge Museum keeps most of its collection in storage, where only researchers can see it. Historian Emeka Adeyemi thinks the museum should rotate more objects onto display, even ones that seem ordinary, such as old kitchen tools. Ordinary objects, he argues, tell visitors more about how most people actually lived than the rare treasures that fill the main hall.",
      ["Adeyemi argues that the museum should display more everyday objects because they show how most people lived.", "Adeyemi wants the museum to sell the rare treasures in its main hall to private collectors.", "The museum keeps most of its collection in storage.", "Adeyemi argues that only rare treasures are worth putting on display."],
      ["To present a historian's case for changing what a museum displays", "To describe how museums store fragile objects", "To compare two museums' collections", "To explain how kitchen tools were made in the past"], "medium", "medium"],
    ["The Kessel Hills fox, a fictional fox, hides extra food under the snow in autumn. For years, researchers assumed that the foxes found these stores later by memory. But when researchers moved some of the hidden food a few meters away, the foxes found the moved food just as quickly as the food left in place. The foxes, it seems, rely more on smell than on memory to find their stores.",
      ["An experiment suggests that Kessel Hills foxes find their hidden food mainly by smell.", "No animal can remember where it has hidden its food.", "The foxes hide extra food under the snow in autumn.", "The experiment showed that the foxes rely on memory rather than smell."],
      ["To describe an experiment that challenged an assumption about an animal's behavior", "To explain why foxes hide food in autumn", "To argue that foxes should be protected", "To compare the Kessel Hills fox with other animals that hide food in autumn"], "medium", "medium"],
    ["Ms. Achterberg's classroom had one rule written on the board: Ask the question you think is too simple. At first, Brianna thought it was a trick; no one asked simple questions in eighth grade. Then Carlos asked what a variable actually was, and Ms. Achterberg spent ten minutes on it while half the class took notes. By November, Brianna had asked four simple questions herself.",
      ["A teacher's unusual rule gradually makes students comfortable asking basic questions.", "Brianna becomes the best student in her school.", "Carlos asked what a variable was.", "Brianna never asks a single question in Ms. Achterberg's class all year."],
      ["To show how a classroom rule changes a student's behavior over time", "To explain what a variable is in mathematics", "To describe a disagreement between a student and a teacher", "To argue that eighth graders ask too many questions"], "medium", "medium"],
    ["The fictional Harlow Library lends more than books. Since 2019, residents have been able to borrow tools, from ladders to sewing machines, with their library cards. The program began when a librarian noticed how many visitors were asking where they could rent equipment for a single project. Today the tool shelf is one of the library's busiest sections.",
      ["The Harlow Library's tool-lending program grew out of a need that visitors expressed, and it has become popular.", "Every library in the country should stop lending books and start lending tools instead.", "Residents can borrow ladders and sewing machines.", "The tool-lending program is rarely used."],
      ["To describe a library service and explain how it began", "To argue that tools are too expensive to buy", "To explain how to use a sewing machine", "To compare the Harlow Library with other libraries"], "easy", "easy"],
    ["Plans to widen Route 9 through the fictional town of Ashby have divided residents. Supporters say a wider road would ease the traffic that backs up every evening. Urban planner Tobias Kowalczyk is skeptical. In other towns, he notes, wider roads soon filled with new drivers who had avoided the route before, and traffic returned to where it started within a few years.",
      ["Kowalczyk doubts that widening the road would ease traffic for long, citing what happened in other towns.", "Kowalczyk believes that no road should ever be widened.", "Traffic on Route 9 backs up every evening.", "Kowalczyk expects a wider Route 9 to end the evening traffic problems in Ashby for good."],
      ["To present a planner's reason for doubting a proposed solution", "To describe the history of Route 9", "To explain how roads are widened", "To argue that residents should drive less and walk more often"], "medium", "medium"],
    ["Paulo had always thought of the attic as a place for things nobody wanted. But on the rainy afternoon he finally climbed up to look for his old skates, he found his mother's paintings from art school stacked against the wall, dozens of them, bright with colors he had never seen her use. He sat among them until dinner, wondering why she had stopped.",
      ["Paulo discovers a side of his mother that he had not known about.", "Paulo decides to become a painter like his mother.", "Paulo went to the attic to look for his old skates.", "Paulo finds only old, unwanted objects in the attic."],
      ["To describe a discovery that makes a character see a parent differently", "To explain how to store old paintings", "To describe an argument between a mother and her son about the attic", "To compare two kinds of art"], "medium", "medium"],
    ["During the 1880s, the fictional port of Tarne Harbor used a large ball on a pole to tell ship captains the time. Every day at exactly noon, a worker dropped the ball, and captains in the harbor set their ships' clocks by it. Accurate clocks mattered at sea, because sailors used them to work out how far east or west they had traveled.",
      ["Tarne Harbor's noon time ball helped captains keep accurate clocks, which they needed to navigate.", "Every port in the world dropped a time ball at noon.", "A worker dropped the ball at exactly noon.", "Captains at Tarne Harbor ignored the time ball when they set their ships' clocks."],
      ["To explain how a harbor helped sailors keep accurate time and why that mattered", "To describe a day in the life of the worker who dropped the time ball", "To argue that ships no longer need clocks", "To compare two harbors in the 1880s"], "medium", "medium"],
    ["Some residents of the fictional village of Hollin want to cut down the large oak in the village square, whose roots are cracking the pavement. Arborist Fenna Halvorsen proposes a different fix. The roots, she explains, could be guided downward with a buried barrier, and the cracked stones replaced with a surface that flexes. The tree, she points out, is older than the village itself.",
      ["Halvorsen argues that the oak can be saved by fixing the problem its roots cause rather than by removing it.", "Halvorsen believes that no tree should ever be cut down anywhere.", "The oak's roots are cracking the pavement in the square.", "Halvorsen recommends cutting down the oak to protect the pavement in the village square."],
      ["To present an expert's alternative to a proposal", "To describe how oak trees grow", "To argue that the village square should be closed", "To compare two kinds of pavement"], "easy", "medium"],
    ["The storm knocked out the power just as Maya's family sat down to dinner. Her little brother started to cry, so her father lit candles and announced that dinner would be a picnic on the living room floor. By the time the lights came back on, two hours later, nobody wanted to get up.",
      ["An unexpected power outage turns into an evening the family enjoys.", "Maya's family decides to stop using electricity at home.", "Maya's father lit candles during the power outage.", "The family spends the evening miserable, waiting for the lights."],
      ["To show how a family turns a problem into a pleasant experience", "To explain what causes power outages", "To describe a dangerous storm in detail", "To argue that families should eat dinner on the floor more often"], "easy", "easy"],
    ["Students at the fictional Ridley Middle School voted to start the school day thirty minutes later, at 8:30. In the first year, the number of students who arrived late fell by half, and the school nurse saw fewer students complaining of headaches. Teachers reported that their first-period classes were more awake. The district is now considering the change for its other schools.",
      ["Starting the school day later appears to have had several good effects at Ridley Middle School.", "A later start would solve every problem at every school.", "The school nurse saw fewer students with headaches.", "Students at Ridley arrived late more often after the school's start time changed."],
      ["To report the effects of a change to a school's schedule", "To argue that school should start at 7:30", "To explain why teenagers need more sleep", "To describe a vote by the district's teachers"], "easy", "medium"],
    ["For his first week at the new school, Omar ate lunch alone, reading the same comic book over and over. On Friday, a boy at the next table leaned over and asked whether he had read the sequel. Omar hadn't. The boy said he would bring it on Monday, and Omar spent the whole weekend hoping he would remember.",
      ["A small act of friendliness gives Omar hope after a lonely first week.", "Omar becomes the most popular student at his new school.", "Omar read the same comic book over and over.", "Omar enjoys eating alone and hopes that no one will talk to him."],
      ["To capture the moment a lonely character begins to feel hopeful", "To describe the plot of a comic book", "To explain how schools help new students", "To argue that students should be allowed to read during lunch"], "medium", "medium"],
    ["Several hikers a summer once got lost on the fictional Velden Hills trail after taking a wrong turn at an unmarked fork. Volunteers tried painted arrows, but rain washed them away. Finally they stacked stones into tall piles called cairns at each fork, a method shepherds in the hills had used for centuries. Since the cairns went up, no hiker has been reported lost on the trail.",
      ["Stone cairns, an old shepherds' method, solved the problem of hikers getting lost on the Velden Hills trail.", "Cairns are the only reliable trail markers anywhere in the world.", "Rain washed away the volunteers' painted arrows.", "Hikers have kept getting lost at the trail's forks in the years since the cairns were built."],
      ["To describe a problem on a trail and how an old method solved it", "To explain how shepherds herd sheep", "To argue that hikers should always carry maps and compasses", "To compare different kinds of trail paint"], "easy", "medium"],
    ["The fictional town of Wexley plans to replace the printed newspapers in its library with digital subscriptions to save money. Librarian Odessa Grant objects. Many of the library's regular newspaper readers, she says, are older residents without computers at home, and the reading room is one of the few places where they meet one another. Saving money, she argues, should not mean closing one of the town's few gathering places.",
      ["Grant opposes the plan because the reading room serves residents in ways that a digital subscription can't.", "Grant believes that libraries should never spend any of their money on digital services.", "The library plans to switch to digital subscriptions to save money.", "Grant supports replacing the printed newspapers to save money."],
      ["To present a librarian's objection to a cost-saving plan", "To describe how newspapers are printed", "To compare digital and printed newspapers", "To explain how the library chooses its newspapers"], "medium", "medium"],
    ["Ines had planned the surprise party for weeks: the cake was hidden at a neighbor's, the guests had been sworn to secrecy, and the lights were off. When the front door opened, everyone leaped up and shouted. It was the mail carrier, holding a package and looking more surprised than anyone had ever looked in that house.",
      ["Ines's carefully planned surprise goes comically wrong when the wrong person arrives.", "Ines decides never to plan another party.", "The cake was hidden at a neighbor's house.", "The guest of honor arrives exactly when and how Ines had planned for weeks."],
      ["To tell a brief, humorous story about a plan that goes awry", "To explain how to plan a surprise party", "To describe the job of a mail carrier", "To argue that surprise parties are unkind to their guests of honor"], "easy", "easy"],
    ["Glassmakers in the fictional town of Fennick once added a pinch of copper to their molten glass, which gave their bottles a faint green color. Collectors later prized the green bottles for their beauty, but the glassmakers had a practical reason: the tint blocked some of the sunlight that made the medicines stored inside spoil faster.",
      ["Fennick's glassmakers tinted their bottles green to protect the medicines inside from light.", "All glass bottles everywhere were green until modern times.", "Collectors later prized the green bottles from Fennick.", "The glassmakers added copper only to make their bottles more beautiful."],
      ["To explain the practical reason behind a feature that later became valued for its looks", "To describe how glass is melted and shaped", "To argue that medicines should always be stored in dark, tinted bottles", "To compare the prices of old bottles"], "medium", "hard"],
    ["Every evening, old Mr. Rasmussen fed the pigeons from the bench outside the bakery, and every evening Winnie watched from her window above the shop. When he didn't come for three days, she went downstairs with a bag of bread crumbs. The pigeons gathered around her feet, and she realized she had learned more about the old man's routine than she knew: which bench, which hour, which corner the shy gray one preferred.",
      ["Winnie realizes how closely she has been paying attention to Mr. Rasmussen's routine.", "Winnie becomes close friends with Mr. Rasmussen's family after he stops coming.", "Mr. Rasmussen fed the pigeons outside the bakery.", "Winnie has never noticed Mr. Rasmussen or the pigeons."],
      ["To show a character recognizing how much she has noticed about a neighbor", "To explain how to feed pigeons safely", "To describe a bakery's daily routine", "To argue that people should not feed the pigeons in their neighborhood"], "hard", "medium"],
    ["Supporters of a four-day school week in the fictional Mirren district say it would save money on buses and heating. Economist Saskia Novak agrees that the district would save some money, but she warns that many families would need child care on the fifth day. For many of those families, she calculates, the cost of that care would be larger than anything the district saved.",
      ["Novak argues that a four-day week's savings for the district could be outweighed by new costs for families.", "Novak believes that schools should be open seven days a week.", "A four-day week would save the district money on buses and heating.", "Novak argues that a four-day school week would save most families money on child care."],
      ["To point out a cost that supporters of a plan have overlooked", "To describe how school buses are scheduled", "To argue that teachers should be paid more", "To compare school calendars in different countries"], "medium", "hard"],
    ["Bakers at the fictional Penhallow Market noticed that loaves wrapped in plastic bags developed soggy crusts within a day. A baker named Lior Mendoza began wrapping his loaves in linen instead. The linen let moisture escape slowly, so the crust stayed crisp while the inside stayed soft. Within a year, most of the market's bakers had switched to linen.",
      ["One baker's switch to linen, which kept crusts crisp, spread through Penhallow Market.", "Plastic bags should never be used to store any food.", "Linen lets moisture escape slowly.", "Bread wrapped in linen developed soggy crusts within a day, just as bread in plastic did."],
      ["To describe how one baker's solution to a problem spread through a market", "To explain how bread is baked", "To compare the prices of linen bags and plastic bags for bread", "To argue that markets should sell only bread"], "easy", "medium"],
    ["Grace had been certain that the hardest part of the hike would be the climb. It wasn't. The climb was steep but steady, and her legs knew what to do. The hardest part came at the top, when the fog lifted and the whole valley spread out below her, and she realized she had no words for it, and no one beside her to tell.",
      ["At the top, Grace is overwhelmed by a view that she has no one to share with.", "Grace decides to climb every mountain in the region.", "The climb was steep but steady.", "Grace finds the climb so hard that she turns back before the top."],
      ["To contrast what a character expected to be difficult with what actually affected her", "To give advice on climbing steep trails", "To describe how fog forms in valleys", "To argue that people should always hike in groups rather than alone"], "medium", "hard"],
    ["For her science fair project, eighth grader Priya Nair tested whether the fictional Wexley River was cleaner upstream or downstream of the town. She collected water at six points and counted the tiny insects living in each sample, since many of them can survive only in clean water. The downstream samples had far fewer of these insects. Priya sent her results to the town council, which has since agreed to test the water itself.",
      ["A student's project suggested that the river is less clean downstream of Wexley, and it led the council to act.", "Every river is dirtier downstream of a town than upstream.", "Priya collected water at six points along the river.", "Priya found more of the insects that need clean water downstream than upstream of the town."],
      ["To describe a student's investigation and the effect it had", "To explain how insects breathe underwater", "To argue that science fairs should be required", "To compare two rivers near Wexley"], "medium", "medium"],
    ["Some people say that the fictional town of Brindle Cove should stop holding its summer fair because the fair loses money. Fair committee member Halima Osei disagrees with how the loss is counted. The fair costs the town about $20,000, she notes, but local shops and restaurants take in far more than that during fair week. The town, she argues, should look at what the whole community earns, not just at the fair's own ticket sales.",
      ["Osei argues that the fair should be judged by what it brings the whole town, not only by its own losses.", "Osei believes that every town should hold a fair every month.", "The fair costs the town about $20,000.", "Osei agrees that the fair should end because it loses money for the town every year."],
      ["To challenge the way some residents measure the value of an event", "To describe the history of Brindle Cove's summer fair", "To explain how ticket prices are set", "To compare the fair with other summer events"], "medium", "hard"],
  ];
  for (const [text, main, purpose, dm, dp] of SHORT_TEXTS) {
    if (main.length !== 4 || purpose.length !== 4 || new Set(main).size !== 4 || new Set(purpose).size !== 4 || !dm || !dp) throw new Error("short text incomplete: " + text.slice(0, 60));
  }
  let shortNext = 0;
  function genShortText() {
    if (shortNext >= SHORT_TEXTS.length * 2) return null;
    const [text, main, purpose, dm, dp] = SHORT_TEXTS[shortNext >> 1];
    const asksMain = (shortNext++ & 1) === 0;
    if (asksMain) {
      const [key, over, narrow, contra] = main;
      const q = makeQ("Which choice best states the main idea of the text?", key, [why(over, "rd-unsupported"), narrow, why(contra, "rd-contradicts")],
        `The text as a whole supports this: ${key} One choice goes further than the text, one gives only a single detail, and one contradicts it.`, "main-idea");
      q.passage = text;
      return tag(q, dm);
    }
    const [key, ...wrongs] = purpose;
    const q = makeQ("Which choice best states the main purpose of the text?", key, wrongs,
      `The text as a whole is written ${key.replace(/^To /, "to ")}: that is its main purpose. Each other choice names something the text doesn't do, or does only in passing.`, "purpose");
    q.passage = text;
    return tag(q, dp);
  }

  // More words in context, in the format of WIC. The key is the sense the text
  // uses; the wrong choices are other senses of the word that don't fit it.
  const WIC_B = [
    ["bank", "The children sat on the grassy bank of the stream, dangling their feet above the water.", "sloping edge", ["place that keeps money", "row of switches", "tilt of an airplane"], "easy"],
    ["plain", "From the hilltop, the hikers could see the wide plain stretching to the horizon, flat and treeless for miles.", "level land", ["simple style", "obvious fact", "unattractive look"], "easy"],
    ["hail", "Fans in the fictional town of Wexley hail the new stadium as the finest in the region, and tickets for its first season sold out in a day.", "praise", ["call out to", "come from", "pelt with ice"], "medium"],
    ["story", "The library's new reading room is on the top story, where tall windows look out over the harbor.", "floor", ["tale", "news report", "excuse"], "easy"],
    ["bearing", "The new evidence has no bearing on the case. It concerns a different year entirely.", "relevance", ["posture", "compass direction", "machine part"], "medium"],
    ["coin", "The scientist hoped to coin a word for the newly discovered process, since no existing term described it.", "invent", ["make into money", "flip", "pay for"], "medium"],
    ["lean", "After a lean year in which the orchard produced little fruit, the farmers were relieved to see the trees heavy with apples.", "unproductive", ["thin and muscular", "tilting", "low in fat"], "medium"],
    ["post", "{N} accepted a post at the observatory, where the job includes keeping the telescopes in working order.", "position", ["pole", "mail", "online message"], "easy"],
    ["flat", "The singer's last note was slightly flat, so she sang it again a little higher.", "below the right pitch", ["level", "deflated", "set at a fixed price"], "medium"],
    ["pressing", "The town council put off planning the parade to deal with a more pressing matter: a broken water main.", "urgent", ["squeezing", "ironing", "crowding"], "easy"],
    ["concrete", "The committee asked for concrete examples of how the money would be spent, not just general promises.", "specific", ["made of cement", "hardened", "paved"], "easy"],
    ["relay", "The guide's job was to relay the captain's instructions to the passengers in three languages.", "pass on", ["race in teams", "lay down again", "switch electrically"], "medium"],
    ["cultivate", "During the first weeks at the new school, {N} worked hard to cultivate friendships with the other new students.", "develop", ["plow", "raise as crops", "breed"], "medium"],
    ["uniform", "The researchers made sure the light in every greenhouse was uniform, so that no plant got more of it than any other.", "the same throughout", ["official clothing", "dressed alike", "military"], "medium"],
    ["harbor", "Even after hearing the explanation, {N} continued to harbor doubts about whether the plan would work.", "hold on to", ["shelter ships", "dock", "hide from the police"], "medium"],
    ["gather", "From the worried looks on the coaches' faces, the players could gather that the news was not good.", "conclude", ["collect", "assemble", "pick"], "medium"],
    // 2026-10 re-audit 3: a common second meaning, one step: easy (was hard).
    ["fast", "The two climbers held fast to the rope as the wind grew stronger.", "firmly", ["quickly", "without eating", "ahead of time"], "easy"],
    ["pitch", "The students had five minutes to pitch their idea for a school garden to the principal.", "present persuasively", ["throw", "set up, as a tent", "tilt"], "medium"],
    ["grounds", "The judge found no grounds for the complaint and dismissed it.", "reasons", ["lands", "coffee remains", "sports fields"], "medium"],
    ["charge", "The new park ranger was put in charge of the visitor center and its staff.", "control", ["fee", "attack", "electric energy"], "medium"],
    ["fixed", "The museum's tickets are sold at a fixed price that does not change on weekends.", "set", ["repaired", "attached", "dishonestly arranged"], "easy"],
    ["bright", "Even as a young child, {N} was bright and curious, asking questions that puzzled the adults.", "intelligent", ["shining", "vivid in color", "glaring"], "easy"],
    ["drive", "The team's drive to improve was obvious: players stayed after practice every day to work on their passing.", "determination", ["car trip", "road", "hard hit of a ball"], "easy"],
    ["plant", "The town's new water treatment plant can clean enough water for twenty thousand homes.", "factory", ["flower", "spy", "hiding place"], "easy"],
    ["close", "The detective paid close attention to the muddy footprints near the door.", "careful", ["near", "shut", "stuffy"], "easy"],
    ["realize", "With the new grant, the club was finally able to realize its plan for a rooftop garden.", "achieve", ["understand", "notice", "sell for cash"], "hard"],
    ["abandon", "The dancers moved with joyful abandon, as if no one in the theater were watching.", "freedom", ["desertion", "surrender", "neglect"], "hard"],
    ["subject", "Many of the island's roads are subject to flooding during the spring storms, so drivers check the forecast often.", "likely to be affected by", ["the topic of", "ruled by", "a course of study in"], "medium"],
    ["trying", "Waiting three hours for the delayed train was trying, especially for the families with small children.", "hard to bear", ["attempting", "judging in court", "sampling"], "medium"],
    ["faculty", "{N} has a remarkable faculty for remembering names, even the names of people met only once.", "ability", ["teaching staff", "department", "branch of a university"], "medium"],
    ["keen", "The hikers' keen eyesight let them spot the eagle's nest high on the cliff.", "sharp", ["eager", "loving", "wailing"], "medium"],
    ["upset", "In the biggest upset of the tournament, the youngest team defeated last year's champions.", "surprise win", ["sadness", "stomach trouble", "spill"], "easy"],
    ["telling", "The way the dog hid under the bed whenever thunder rolled was a telling sign of its fear.", "revealing", ["speaking", "counting", "ordering"], "medium"],
    ["stock", "The professor put little stock in the rumor, since it came from a source that had been wrong before.", "trust", ["supplies", "shares in a company", "soup broth"], "medium"],
    ["shed", "The new study may shed light on why some birds migrate at night instead of during the day.", "give off", ["lose", "drop", "store in a hut"], "medium"],
    ["bolted", "When the fire alarm rang, the startled horse bolted from the barn and ran to the far end of the field.", "ran off suddenly", ["locked", "fastened with screws", "swallowed quickly"], "medium"],
    ["volume", "The library's oldest volume is a hand-copied book of songs from the 1700s.", "book", ["loudness", "amount of space", "quantity"], "easy"],
    ["frame", "The committee spent a week trying to frame a question that every resident could answer with yes or no.", "phrase", ["put a border around", "falsely blame", "build the skeleton of"], "medium"],
    ["air", "The town meeting gave residents a chance to air their concerns about the new road.", "express", ["dry in the open", "fill with gas", "fly"], "medium"],
    ["rest", "{N} answered the first two questions and left the rest for the next day.", "remainder", ["sleep", "support", "pause"], "easy"],
    ["spare", "With a little spare time before the bus came, {N} reread the last chapter.", "extra", ["thin", "save from harm", "replacement tire"], "easy"],
    ["deliver", "The new software failed to deliver the faster results that its makers had promised.", "produce", ["carry to a door", "give birth to", "set free"], "medium"],
  ];
  for (const [w, text, key, wrongs] of WIC_B) {
    if ((text.match(new RegExp("\\b" + w + "\\b", "g")) || []).length !== 1) throw new Error("word in context not found once in its text: " + w);
    if (new Set([key].concat(wrongs)).size !== 4 || WIC.some(x => x[0] === w)) throw new Error("word in context: bad entry " + w);
  }
  let wicNextB = 0;
  function genWordInContextB() {
    if (wicNextB >= WIC_B.length) return null;
    const [word, text, key, wrongs, d] = WIC_B[wicNextB++];
    const phrase = /\s/.test(word) ? "phrase" : "word";
    const q = makeQ(`As used in the text, what does the ${phrase} "${word}" most nearly mean?`, key, wrongs.map(w => why(w, "rd-context")),
      `In this sentence "${word}" means "${key}." The other choices are other meanings of the ${phrase} that don't fit how it is used here.`, "vocabulary");
    q.passage = text.replace(/\{N\}/g, choose(NAMES));
    return tag(q, d);
  }


  // ── Hard reading questions (2026-10 re-audit) ──
  // The audit rated nearly every "hard" reading question two steps or easier, so
  // those were re-tagged; these are written to be hard: longer texts, keys that
  // paraphrase, and wrong choices that reuse the text's own details in the wrong
  // relation, mix two attitudes, or support a claim only in part. One question
  // per text. [topic, text, question, choices (key first), explanation].
  const HARD_READING = [
    // detail
    ["detail", "The fictional Hollin Valley Orchestra tried an experiment last season. Instead of printing program notes, it asked each composer whose work was performed to speak to the audience for two minutes before the music began. Ticket sales did not change, but the orchestra's surveys found that audience members who had heard a composer speak were more likely to say they would attend another concert of new music. The orchestra's director, Ines Ferreira, had expected the talks to help most with the hardest pieces; instead, the surveys showed the largest effect for the shortest and simplest ones.",
      "According to the text, what surprised Ferreira about the results of the experiment?",
      ["The talks made the biggest difference for the simplest pieces, not the most difficult ones.", "Ticket sales rose sharply during the season with the talks.", "Audience members preferred printed program notes to the composers' talks.", "The talks helped most with the longest and most difficult pieces."],
      "Ferreira \"had expected the talks to help most with the hardest pieces; instead,\" the largest effect was \"for the shortest and simplest ones.\" Ticket sales \"did not change,\" and nothing compares the talks with printed notes."],
    ["detail", "Volunteers have counted the fictional Asker blue butterfly every summer since 1990, but the counts were long thought to be unreliable because volunteers in different years walked different routes. Ecologist Bram Takeda solved part of the problem by comparing only the twelve sites that volunteers had visited in every year of the count. At those sites, the number of butterflies fell by about half between 1990 and 2010 and has stayed roughly level since. Takeda cautions that all twelve sites are near roads, where the butterflies may fare differently than in open fields.",
      "According to the text, why did Takeda limit the comparison to twelve sites?",
      ["Those were the only sites that volunteers had visited in every year of the count.", "Those were the only sites where the butterfly had been seen since 1990.", "Those sites were near roads, where the butterflies are easiest to count.", "Those sites were in open fields, away from the roads."],
      "Takeda compared \"only the twelve sites that volunteers had visited in every year,\" because changing routes had made the counts unreliable. The text mentions roads only as a caution about the results, not as the reason for choosing the sites."],
    ["detail", "In 1931, the fictional town of Wexley built a public pool, but for its first ten years the pool was open only in July and August. The town's records explain why: the pool was filled with water from a mountain stream that stayed too cold for swimming until midsummer. In 1941, the town installed a heater, paid for by a bake sale that ran for three summers. After that, the pool opened in June, and attendance nearly doubled.",
      "According to the text, what kept the Wexley pool closed in June during its first ten years?",
      ["The water that filled it was too cold for swimming until midsummer.", "The town could not afford to pay lifeguards before July.", "The pool was being repaired each spring after the winter.", "The bake sale that paid for it did not end until July."],
      "The records say the stream water \"stayed too cold for swimming until midsummer.\" The bake sale paid for the later heater; it had nothing to do with the early closings."],
    ["detail", "Linguist Corin Belloc spent a year recording conversations in the fictional mountain village of Ostrow. Belloc expected to find that the village's oldest residents used the most words from the region's traditional dialect. Instead, the heaviest users were teenagers, who had revived many old words as a kind of slang. Their grandparents, who had been discouraged from speaking the dialect at school, used it far less. Belloc now argues that a dialect can be revived by the young even after the old have abandoned it.",
      "According to the text, why did the oldest residents of Ostrow use fewer dialect words than Belloc expected?",
      ["They had been discouraged from speaking the dialect when they were in school.", "They had forgotten most of the words over the years.", "They thought of the dialect words as teenage slang.", "They had moved to Ostrow from other regions after they were grown."],
      "The grandparents \"had been discouraged from speaking the dialect at school.\" The text calls the teenagers' use a kind of slang, but it never says that the grandparents saw it that way."],
    ["detail", "When the fictional city of Daventon replaced its streetlights with brighter lamps, residents of the Larch Hill neighborhood complained that their bedrooms were now too bright at night. The city first tried dimming the lamps, but drivers said the streets felt unsafe. Engineer Talia Rourke suggested a third option: fitting each lamp with a shield that aims its light down at the street instead of sideways into windows. The shields cost less than the dimmers had, and the complaints stopped within a month.",
      "According to the text, why did the city not simply keep the lamps dimmed?",
      ["Drivers said that the dimmer streets felt unsafe.", "The dimmers cost more than the city could afford.", "Residents of Larch Hill still found their bedrooms too bright.", "The dimmed lamps could not be fitted with shields."],
      "The city \"first tried dimming the lamps, but drivers said the streets felt unsafe.\" The text says the shields cost less than the dimmers, not that the dimmers were unaffordable."],
    ["detail", "Each spring, the fictional Kestrel River floods the meadows along its banks. For decades, farmers built earth walls to keep the water out, but the walls often failed, and a flood that broke through a wall did more damage than an ordinary flood spreading over open land. In 2012, the farmers of Merrow Bend tried the opposite approach: they removed their walls and let the river spread across a wide meadow set aside for the purpose. The meadow now absorbs the spring flood, and the farms below it have stayed dry every spring since.",
      "According to the text, what was the problem with the earth walls?",
      ["When a wall failed, the flood did more harm than one spreading over open land would have.", "They kept the river from reaching the meadow that the farmers had set aside.", "They cost more to build than the farmers could earn from their crops.", "They made the spring floods arrive earlier each year."],
      "A flood \"that broke through a wall did more damage than an ordinary flood spreading over open land.\" The meadow was set aside only after the walls were removed."],
    ["detail", "The fictional Tarne Island ferry carries about two hundred passengers a day, but on foggy mornings it used to sit at the dock for hours. In 2019, the ferry company installed a radar system that lets the captain see other boats through the fog. Departures are no longer delayed by fog, but the company has found a new problem: on clear days, captains who have grown used to the radar sometimes watch the screen instead of the water. The company now requires captains to spend part of every crossing looking out the window.",
      "According to the text, what problem did the radar system create?",
      ["Some captains began relying on the screen even when they could see clearly.", "The ferry could no longer leave the dock on foggy mornings.", "The system made it harder to see other boats through the fog.", "Passengers complained that the crossings took longer than before."],
      "\"On clear days, captains who have grown used to the radar sometimes watch the screen instead of the water.\" The radar ended the fog delays rather than causing them."],
    ["detail", "Historian Kwame Lindgren set out to learn why the fictional town of Calder Falls stopped celebrating its founders' day in the 1930s. Town histories said that interest had simply faded, but Lindgren found letters showing that the celebration had been canceled during a drought, when the town could not spare the water for its traditional fountain show. When rain returned two years later, no one revived the celebration, and within a decade most residents had forgotten it.",
      "According to the text, what did Lindgren's letters show?",
      ["The celebration was first canceled because a drought left too little water for the fountain show.", "Residents had lost interest in the celebration long before the drought began.", "The town revived the celebration as soon as the rain returned.", "The fountain show was replaced with a parade during the drought."],
      "The letters showed that the celebration \"had been canceled during a drought, when the town could not spare the water for its traditional fountain show.\" Lost interest is the town histories' account, which the letters contradict."],
    ["detail", "Chef Amara Quist runs a restaurant in the fictional city of Port Elsby that changes its menu every week. Quist says the weekly menu began as a necessity, not a philosophy: when the restaurant opened, it could afford only whatever the local farms had too much of. Over time, regular customers came to value the surprise, and the restaurant kept the practice even after it could afford to buy anything it wanted. Quist admits that the changing menu makes it hard to train new cooks.",
      "According to the text, why did the restaurant first begin changing its menu every week?",
      ["It could afford only the foods that local farms had in surplus.", "Its regular customers asked to be surprised each week.", "Quist believed that a changing menu was the best way to cook.", "It needed a way to train its new cooks."],
      "The menu \"began as a necessity\": the restaurant \"could afford only whatever the local farms had too much of.\" Customers came to value the surprise only later, and Quist says it was \"not a philosophy.\""],
    ["detail", "Biologists studying the fictional Velden newt noticed that newts in the region's warmer ponds were smaller than newts in cooler ponds. One explanation was that warm water speeds up growth, so newts in warm ponds reach adulthood sooner and stop growing at a smaller size. Biologist Liesel Okonjo tested this by raising newts from both kinds of ponds in identical tanks. The newts from warm ponds still grew up smaller, which suggests that the difference is inherited rather than caused by the water around them.",
      "According to the text, what did Okonjo's experiment show?",
      ["Newts from warm ponds stayed smaller even when raised in the same conditions as the others.", "Newts raised in warm tanks grew larger than newts raised in cool tanks.", "Warm water causes newts to reach adulthood sooner.", "Newts from cool ponds stopped growing at a smaller size."],
      "In identical tanks, \"the newts from warm ponds still grew up smaller.\" That warm water speeds growth was the explanation the experiment tested, not its result."],
    ["detail", "Two neighboring libraries in the fictional Mirren district tried different ways to get teenagers to read more over the summer. The Eastgate library gave prizes for the number of books read; the Southgate library let teenagers choose and run their own book clubs. Eastgate's teenagers read more books in total, but Southgate's teenagers were far more likely to keep reading after the summer program ended. Librarians in the district now disagree about which approach to adopt.",
      "According to the text, how did the results at the two libraries differ?",
      ["Eastgate's teenagers read more during the summer, but Southgate's were more likely to keep reading afterward.", "Southgate's teenagers read more books in total and also kept reading afterward.", "Eastgate's teenagers were more likely to keep reading once the program ended.", "The two libraries' teenagers read the same number of books but chose different kinds."],
      "\"Eastgate's teenagers read more books in total, but Southgate's teenagers were far more likely to keep reading after the summer program ended.\" The other choices swap or blur the two results."],
    ["detail", "In the 1880s, the fictional town of Fennick built its school on a hill at the edge of town, far from the river. Residents at the time complained about the long walk, and later histories assumed that the site had been chosen because land there was cheap. But the school board's minutes show a different reason: the river had flooded the old schoolhouse three times in a decade, and the board wanted a site that water could never reach. The land on the hill, the minutes note, actually cost more than a site near the river would have.",
      "According to the text, why did the school board choose the hill?",
      ["It wanted a site that floodwater could not reach.", "The land on the hill was cheaper than land near the river.", "Residents had asked for a school at the edge of town.", "The old schoolhouse on the hill needed to be replaced."],
      "The minutes say the board \"wanted a site that water could never reach.\" Cheap land is what later histories assumed, and the minutes say the hill cost more."],
    ["detail", "When the fictional Corvel Bay aquarium opened a touch pool, staff worried that handling would harm the sea stars in it. To find out, marine biologist Oren Szabo compared the sea stars in the touch pool with sea stars kept in a tank that visitors could see but not touch. After a year, the two groups were equally healthy. Szabo credits the pool's strict rules (two fingers only, no lifting) but notes that the sea stars in the touch pool were also given more rest days than the staff had first planned.",
      "According to the text, what does Szabo point out about the sea stars in the touch pool?",
      ["They were given more days without visitors than the staff had originally intended.", "They were less healthy after a year than the sea stars in the other tank.", "They were lifted out of the water by visitors only on rest days.", "They were moved into the tank that visitors could not touch after a year."],
      "Szabo \"notes that the sea stars in the touch pool were also given more rest days than the staff had first planned.\" The two groups were equally healthy, and lifting was not allowed."],
    ["detail", "Mapmaker Selin Haddad spent three summers walking every street of the fictional city of Ashby to update its official map. She found that the old map was accurate about where streets ran but wrong about what they were called: dozens of streets had been renamed over the years without the map being changed. Haddad also found eleven alleys that appeared on no map at all, though residents had used them for generations.",
      "According to the text, in what way was the old map accurate?",
      ["It showed correctly where the streets ran.", "It used the current names of the streets.", "It included the alleys that residents used.", "It was updated each time a street was renamed."],
      "The old map \"was accurate about where streets ran but wrong about what they were called,\" and it left out eleven alleys."],
    ["detail", "The fictional Penhallow Choir has sung in the same stone church for a century, and its members long believed that the church's echo was the secret of their sound. When the church closed for repairs, the choir moved to a modern hall with almost no echo. To the members' surprise, recordings from the hall were rated as highly by listeners as recordings from the church. Director Matteo Rasmussen concluded that the choir's sound came less from the room than from habits its members had built while singing in it, such as holding notes longer to let them ring.",
      "According to the text, what did Rasmussen conclude?",
      ["The choir's sound depended mainly on singing habits its members had developed, not on the church itself.", "The modern hall was better suited to the choir's sound than the church was.", "Listeners could not tell the choir's recordings apart from other choirs' recordings.", "The church's echo was the secret of the choir's sound."],
      "Rasmussen concluded that the sound \"came less from the room than from habits its members had built.\" Listeners rated the two sets of recordings equally, so the hall wasn't better; the echo was the members' old belief."],
    ["detail", "Most of the fictional Ostrow marsh vole's predators hunt by sight, so researchers were puzzled that the voles are most active at dawn and dusk, when owls and hawks can still see them. Ecologist Arjun Castellan found that at those hours the marsh grasses are wet with dew, which muffles the rustling the voles make as they move. Castellan argues that the voles are avoiding not their predators' eyes but their ears: foxes, the voles' most dangerous predators, hunt mainly by sound.",
      "According to the text, why does Castellan think the voles are active at dawn and dusk?",
      ["Dew on the grass muffles the voles' sounds, which helps them avoid foxes.", "Owls and hawks cannot see the voles in the dim light at dawn and dusk.", "The voles find the most food at those hours.", "Foxes sleep at dawn and at dusk."],
      "At dawn and dusk the dew \"muffles the rustling the voles make,\" and foxes \"hunt mainly by sound.\" The text says owls and hawks can still see the voles then."],
    ["detail", "When the fictional Linden Theater began offering half-price tickets to students, its managers expected the empty seats in the balcony to fill. They didn't. Surveys showed that students were put off not by the price but by the start time: most shows began at 7:00 p.m., when many students had practices or jobs. The theater has since added Saturday matinees, and student attendance at those shows has tripled.",
      "According to the text, what kept students from attending the theater?",
      ["Most shows began at a time when many students were busy.", "Even half-price tickets were too expensive for most students.", "The balcony seats were too far from the stage.", "The theater offered no shows on weekdays."],
      "Students \"were put off not by the price but by the start time,\" when \"many students had practices or jobs.\""],
    ["detail", "Glaciologist Kenji Marchetti has measured the fictional Halvern Glacier every summer for twenty years. The glacier has shrunk overall, but not evenly: its northern edge, shaded by a ridge, has lost little ice, while its sunny southern edge has retreated nearly a kilometer. Marchetti notes that a thick layer of rock and gravel has slid onto the northern edge, which may also protect it, so the shade cannot be the only possible reason it has held.",
      "According to the text, what does Marchetti suggest about the northern edge of the glacier?",
      ["More than one thing, including shade, may explain why it has lost little ice.", "It has retreated nearly a kilometer over the past twenty years.", "It is losing ice faster than the southern edge is.", "Shade from the ridge is the only reason it has held."],
      "The rock and gravel \"may also protect it, so the shade cannot be the only possible reason it has held.\" The kilometer of retreat is the southern edge."],
    ["detail", "The fictional town of Ashby gave every household a free compost bin in 2020, expecting the amount of trash collected to fall. It did fall, but by much less than planners had predicted. A survey found that most households were using their bins, but mainly for yard waste, which the town already collected separately and never counted as trash. Food scraps, which make up much of the town's trash, were still going into garbage cans.",
      "According to the text, why did the amount of trash fall by less than planners predicted?",
      ["Households mostly composted yard waste, which had never been counted as trash.", "Most households never used their compost bins.", "The town stopped collecting yard waste separately from trash.", "Food scraps could not be composted in the bins."],
      "Households used the bins \"mainly for yard waste, which the town already collected separately and never counted as trash,\" while food scraps still went into the trash. The survey found that most households did use their bins."],
    ["detail", "Students at the fictional Brindle Cove High School designed a rooftop garden to grow vegetables for the cafeteria. They expected the biggest challenge to be the wind, so they built low walls around every bed. The walls worked, but the students had not counted on the heat: the dark roof gave off so much warmth that the lettuce wilted by June. In the second year, they painted the roof white and switched to peppers and tomatoes, which thrive in heat.",
      "According to the text, what problem did the students fail to anticipate?",
      ["Heat from the dark roof was too much for the lettuce.", "Strong winds knocked over the low walls around the beds.", "Peppers and tomatoes did not grow well on the roof.", "The cafeteria did not want the vegetables the garden grew."],
      "The students \"had not counted on the heat\": the dark roof made the lettuce wilt. They had expected the wind, and the walls worked."],
    ["detail", "The fictional Ashby Historical Society owns two portraits said to show the town's founder, Silas Crane, but the two faces look nothing alike. Curator Yara Petrakis examined the paintings' canvases and found that one was woven in a style not used until thirty years after Crane's death. She concluded that the later portrait was probably painted from a description, not from life. The society now labels it as an imagined likeness.",
      "According to the text, why does Petrakis think one of the portraits was painted from a description?",
      ["Its canvas was made in a way that was not used until after Crane died.", "Its face does not look like the face in the other portrait.", "The Historical Society labels it as an imagined likeness.", "It was painted by an artist who never visited Ashby."],
      "Petrakis found that the canvas \"was woven in a style not used until thirty years after Crane's death.\" The unlike faces raised the question, and the label followed from her conclusion; neither is her reason."],
    ["detail", "Engineers expected the fictional Quillon Bridge, completed in 1998, to need its first major repairs after about forty years. Instead, cracks appeared in its deck after only fifteen. Inspector Rafael Mbeki traced the problem to the salt that road crews spread every winter, which seeped into the concrete and rusted the steel bars inside it. The bridge's designers had planned for heavy traffic and strong winds but had not expected the town to switch from sand to salt on its roads.",
      "According to the text, what had the bridge's designers failed to plan for?",
      ["The town's switch to spreading salt on its roads in winter.", "The heavy traffic that would cross the bridge.", "The strong winds in the area around the bridge.", "Repairs that would be needed after forty years."],
      "The designers \"had planned for heavy traffic and strong winds but had not expected the town to switch from sand to salt.\""],
    // tone
    ["tone", "The new public library in the fictional city of Daventon is, by every measure, a success: visits have tripled, and its glass reading room is crowded from opening to close. It is also, I suspect, a little too pleased with itself. Its signs announce \"innovation\" at every turn, and the old card catalog, a fixture for a century, now sits in a corner as a decoration, its drawers glued shut. A library can be modern without treating its past as a prop.",
      "Which choice best describes the author's attitude toward the new library?",
      ["Appreciative of its success but critical of how it treats its history", "Entirely enthusiastic about every change it has made", "Hostile to the idea of building a new library in the city at all", "Indifferent to both its successes and its faults"],
      "The author calls the library \"by every measure, a success\" but objects that it treats \"its past as a prop.\" Each other choice keeps only one side of that view, or neither."],
    ["tone", "Critics have called Hedda Lindqvist's novel about the fictional fishing town of Tarne slow, and they are not wrong. Whole chapters pass in which nothing happens but weather and work. Yet by the last page, I understood that the slowness was the point: Lindqvist wanted readers to feel the length of a winter in a place where winter is most of the year. I did not always enjoy the book, but I have not stopped thinking about it.",
      "Which choice best describes the reviewer's overall attitude toward the novel?",
      ["Respectful of what it achieves, despite finding it hard to enjoy at times", "Bored by it and unwilling to recommend it", "Delighted by it from beginning to end", "Confused about what the author was trying to do with the slow chapters"],
      "The reviewer admits not always enjoying it but sees that \"the slowness was the point\" and keeps thinking about it: respect despite some displeasure. The reviewer understands the author's aim, so isn't confused."],
    ["tone", "The company behind the fictional Ostrow Tidal Plant claims that its underwater turbines will supply power to forty thousand homes without harming the bay's fish. The first claim is plausible; the turbines have worked elsewhere. The second deserves more scrutiny than it has received. The company's own study watched the turbines for only three months, all in winter, when few fish are in the bay.",
      "Which choice best describes the author's attitude toward the company's claims?",
      ["Willing to accept one claim but doubtful that the other has been tested well enough", "Convinced that both of the company's claims are false and should be withdrawn", "Fully persuaded by both claims", "Uninterested in whether the claims are true"],
      "The author finds the power claim \"plausible\" but says the fish claim \"deserves more scrutiny,\" since the study ran only in winter."],
    ["tone", "My grandfather's hardware store sold everything in loose pieces: nails by the pound, screws by the handful, rope by the foot. You told him what you were building, and he told you what you actually needed, which was usually less than you had planned to buy. The store closed years ago, and the warehouse that replaced it sells nails in sealed boxes of five hundred. I have a lot of extra nails.",
      "The tone of the text is best described as",
      ["fond and gently humorous", "bitter and accusing", "formal and detached", "anxious and fearful"],
      "The memories of the grandfather are warm, and the last line (\"I have a lot of extra nails\") is a light joke about the change, not an accusation."],
    ["tone", "The fictional town of Wexley's decision to close Main Street to cars on Saturdays has, so far, been a pleasant surprise. Shops report steady business, and the street fills with families who used to stay home. Still, it is early. The program began in May, when the weather is kind, and no one yet knows how many people will come on a cold, wet Saturday in February.",
      "Which choice best describes the author's attitude toward the Saturday closures?",
      ["Pleased with the early results but cautious about drawing conclusions", "Disappointed that the closures have hurt local shops", "Certain that the closures will succeed in every season", "Opposed to closing streets to cars for any reason"],
      "The closures are \"a pleasant surprise,\" but \"it is early\" and winter is untested: pleased but cautious."],
    ["tone", "The committee's new report on the fictional Harlow Park runs to three hundred pages and recommends, after two years of study, that the park's broken benches be repaired. It is hard to argue with the conclusion. It is easier to wonder why reaching it required two years, three hundred pages, and a consultant from out of state, when any visitor who has tried to sit down could have told the committee the same thing in a sentence.",
      "The tone of the text is best described as",
      ["sarcastic", "sorrowful", "admiring", "neutral"],
      "The author pretends to agree (\"hard to argue with the conclusion\") while mocking the time and cost spent reaching an obvious point: sarcasm."],
    ["tone", "When the letter came saying that I had been accepted to the music program in the city, I read it at the kitchen table while my little sister practiced scales on the piano in the next room. I had wanted this for three years. But the program meant leaving in August, and my sister had just begun to play the pieces I had taught her, slowly and with my mistakes still in them. I folded the letter and listened until she finished.",
      "The narrator's feelings in the text are best described as",
      ["glad about the acceptance but saddened by what leaving will mean", "angry that the program begins in August instead of later", "jealous of the sister's musical talent", "relieved to be leaving home at last"],
      "The narrator \"had wanted this for three years,\" yet the details about the sister playing the pieces the narrator taught her show sadness about leaving."],
    ["tone", "Every few years, someone announces that the paper notebook is finished, replaced at last by a tablet or a phone. The notebook, meanwhile, keeps selling. It needs no charger, survives being dropped, and never interrupts its owner with a message. Its obituary has been written so many times that it could probably fill one.",
      "Which choice best describes the author's attitude toward claims that the paper notebook is finished?",
      ["Amused skepticism", "Grudging agreement", "Deep worry", "Neutral curiosity"],
      "The author doubts the claims (the notebook \"keeps selling\") and jokes that its obituaries could fill a notebook: amused skepticism."],
    ["tone", "Historian Desmond Okonjo's new book argues that the fictional town of Corran Ridge was founded by farmers, not miners, and his evidence from tax records is careful and new. I am not yet convinced. The tax records cover only landowners, and most miners in that era rented. Okonjo may be right, but his sources cannot show that he is.",
      "Which choice best describes the author's attitude toward Okonjo's argument?",
      ["Respectful of his research but unconvinced by his conclusion", "Contemptuous of both his methods and his conclusion", "Completely persuaded by his evidence", "Uninterested in the question he raises"],
      "The author praises the evidence as \"careful and new\" but is \"not yet convinced,\" since the records leave out renters."],
    ["tone", "The fictional Velden Hills aquifer, which supplies water to six towns, has dropped by two meters in a decade. Officials describe the decline as \"gradual,\" and in a narrow sense it is. But two meters a decade is twenty meters a century, and the wells of three of those towns reach only fifteen meters below the current level. \"Gradual\" is not the same as \"safe.\"",
      "Which choice best describes the tone of the text?",
      ["concerned and insistent", "relaxed and reassuring", "playful and teasing", "nostalgic and wistful"],
      "The author pushes back on the officials' word, works out the long-term numbers, and ends with a firm warning: concerned and insistent."],
    ["tone", "I went to the fictional Port Elsby Food Festival expecting to dislike it. Festivals like this usually mean long lines, high prices, and food that tastes like the paper it is served on. The lines were long and the prices high. But the fish stew from a stall run by two retired sailors was the best thing I have eaten this year, and I went back for it twice.",
      "Which choice best describes the author's attitude toward the festival?",
      ["Reluctantly impressed, despite some complaints", "Thoroughly disappointed by everything", "Enthusiastic about every part of it", "Indifferent to the food"],
      "The author confirms the lines and prices but was won over by the stew: impressed, though grudgingly and with complaints."],
    ["tone", "The fictional Kessel Hills telescope has watched the sky for a hundred years, longer than anyone who works there has been alive. Its brass fittings have been replaced twice and its dome repainted a dozen times, but the lens is the original, ground by hand by a glassmaker who never saw what it would reveal. When I looked through it, I could not help thinking of every eye that had looked before mine.",
      "The tone of the text is best described as",
      ["reverent", "impatient", "mocking", "indifferent"],
      "The author dwells on the telescope's age and the people connected to it, ending with a sense of awe at \"every eye that had looked before mine.\""],
    ["tone", "The school board's decision to end the fictional Ridley district's summer reading program was, in my view, a mistake. The program reached hundreds of students who have no library nearby. But I understand how the board got there: its budget was cut by a fifth, and every program it kept meant another it could not. The fault lies less with the board than with the budget it was handed.",
      "Which choice best describes the author's attitude toward the school board?",
      ["Disagreeing with its decision while sympathizing with the position it was in", "Furious with the board for ending the program out of carelessness", "Fully supportive of the board's decision", "Uncertain whether the program had any value"],
      "The author calls the decision \"a mistake\" but understands \"how the board got there\" and blames the budget more than the board."],
    ["tone", "The fictional Merrow Point lighthouse was automated in 1990, and its last keeper, Agnes Fairweather, moved to the mainland. She told a reporter that she did not miss the work (the stairs, the storms, the lamp that had to be wound every four hours) but that she sometimes woke at night out of habit, listening for weather that was no longer hers to watch.",
      "The tone of the text is best described as",
      ["wistful", "angry", "triumphant", "humorous"],
      "Fairweather doesn't miss the work, but waking \"out of habit\" to listen for weather \"no longer hers to watch\" conveys a quiet longing for what is gone."],
    ["tone", "Supporters of the fictional Ashby bike-share program point to its fifteen thousand rides last year. Critics point to its cost: about eight dollars for each ride, paid by the town. Both numbers are accurate. Whether the program is worth it depends on what residents think a ride is worth, a question that the numbers alone cannot answer.",
      "Which choice best describes the author's attitude toward the bike-share program?",
      ["Even-handed, presenting both views without taking a side", "Strongly in favor of expanding it", "Strongly opposed to its cost", "Mocking toward both its supporters and its critics"],
      "The author gives each side's number, calls both accurate, and leaves the judgment to residents."],
    ["tone", "Some readers have complained that the poems in Talia Kamau's new collection are too short; several are only three lines. But brevity is not the same as slightness. Kamau's three-line poem about her grandmother's hands says more than many poets manage in thirty, and it says it without a wasted word. The complaint, I think, mistakes length for depth.",
      "Which choice best describes the author's attitude toward the complaint about Kamau's poems?",
      ["Dismissive, because it confuses length with value", "Sympathetic, because many of the poems are too slight", "Uncertain, because the poems are hard to judge", "Grateful, because it drew attention to the collection"],
      "The author rejects the complaint, saying it \"mistakes length for depth.\""],
    ["tone", "The fictional Linden Institute reports that a new crop variety produced a third more grain than older varieties in its field trials. That would matter enormously for farmers in dry regions, if it holds up. The trials ran for only one season, on the institute's own carefully tended plots. Farmers' fields are rarely so well kept. The result is promising; it is not yet a promise.",
      "Which choice best describes the tone of the text?",
      ["hopeful but measured", "dismissive and scornful", "alarmed and urgent", "wholly celebratory"],
      "The result \"would matter enormously\" and is \"promising,\" but the author stresses the limits of one season on tended plots: hope held in check."],
    ["tone", "My uncle Ivo has repaired the same lawn mower every spring for twenty-two years. Each April he takes it apart on the porch, spreads its pieces across an old bedsheet, and announces that this will be its final season. Each May it runs again. I have stopped offering to buy him a new one; I am no longer sure the mower is the point.",
      "The tone of the text is best described as",
      ["affectionately amused", "openly resentful", "coldly analytical", "deeply anxious"],
      "The narrator smiles at the yearly ritual and, in the last line, sees that the repairs matter to the uncle for their own sake."],
    ["tone", "The young engineers who built the fictional Wexley footbridge deserve every bit of praise they have received; the bridge is elegant, cheap, and finished early. What they do not deserve is the way the local paper has covered them, as if their age were the story. They are not good engineers for their age. They are good engineers.",
      "Which choice best describes the author's attitude toward the newspaper's coverage?",
      ["Critical of its focus on the engineers' youth rather than their work", "Grateful that it praised the engineers' youth", "Indifferent to how the newspaper described the young engineers", "Doubtful that the bridge deserves praise"],
      "The author objects that the paper treated \"their age\" as \"the story\" instead of their work."],
    ["tone", "The developers of the fictional Calder Falls resort promise that it will \"blend into the mountain.\" The drawings show a lodge of glass and pale stone, terraced into the slope, with a roof planted in grass. It is a handsome design. It is also four hundred rooms, a parking lot for six hundred cars, and a road widened through the last stand of old pines on the ridge. Blending in, it seems, is mostly a matter of the roof.",
      "Which choice best describes the author's attitude toward the developers' promise?",
      ["Skeptical, suggesting that the design hides how much the resort will change the mountain", "Enthusiastic, praising the design as a model for other mountain resorts to follow", "Neutral, describing the plans without judging them", "Confused, unsure what the developers mean"],
      "The author grants the design is \"handsome\" but lists its size and the lost pines, ending with a dry jab: the promise is doubtful."],
    ["tone", "For years I told students that the best way to learn a language was to memorize lists of words. Then, at fifty, I tried to learn the language of my grandparents' village using my own advice, and failed. What finally worked was listening to my aunt tell the same stories every Sunday until I could tell them back. I still give my students word lists. I also tell them about my aunt.",
      "The tone of the text is best described as",
      ["reflective and self-aware", "defensive and stubborn", "bitter and regretful", "detached and impersonal"],
      "The narrator admits that their own advice failed and quietly adjusts what they teach: reflective and self-aware."],
    ["tone", "The fictional Penhallow Market's new rule limiting each stall to one table has made the aisles wider and the market easier to walk through, and shoppers seem to like it. Some longtime sellers, though, have lost half their display space, and a few have stopped coming. A market can be too crowded, but it can also be too tidy. The rule is a good start; it may need loosening.",
      "Which choice best describes the author's attitude toward the new rule?",
      ["Generally approving but open to changing it", "Completely opposed to it", "Uncritically enthusiastic about it", "Uninterested in its effects"],
      "The rule is \"a good start\" that \"may need loosening.\""],
    // main idea
    ["main-idea", "For most of the twentieth century, the fictional town of Hollin measured its success by its factory, which employed a third of the town's workers. When the factory closed in 1998, many residents expected the town to empty out. It did shrink, but more slowly than predicted, and the people who stayed found other work: a dozen small businesses now fill the factory's old buildings, from a bakery to a bicycle repair shop. Hollin is smaller and less wealthy than it was, but its economy no longer depends on any single employer.",
      "Which choice best states the main idea of the text?",
      ["Although Hollin lost its main employer, the town survived by building a more varied economy.", "Hollin has become wealthier than it was when the factory was open.", "A bakery and a bicycle repair shop now fill the factory's old buildings.", "Hollin emptied out quickly after its factory closed."],
      "The text moves from the factory's closing to how the town adapted: smaller and less wealthy, but no longer dependent on one employer. The text says Hollin is less wealthy, and the shops are one detail."],
    ["main-idea", "Ecologists once thought that the fictional Corvel Bay's seagrass meadows were dying because the water had grown too warm. But meadows in warmer bays nearby were thriving. Marine biologist Lucia Takeda found the difference: Corvel Bay had lost most of its sea otters, which eat the crabs that, in turn, eat the tiny snails that keep seagrass clean. Without the otters, the crabs multiplied, the snails declined, and algae smothered the grass.",
      "Which choice best states the main idea of the text?",
      ["Corvel Bay's seagrass seems to be declining because the loss of sea otters set off a chain of effects.", "Sea otters are the only animals that protect seagrass in any bay.", "Crabs eat the tiny snails that keep the seagrass clean.", "Warm water, not the loss of any animal, is the main reason that Corvel Bay's seagrass is dying."],
      "The text rejects the warm-water explanation and traces the chain from otters to crabs to snails to algae. One choice overgeneralizes, one is a single link in the chain, and one is the rejected explanation."],
    ["main-idea", "Readers often assume that the fictional poet Arlo Brisk wrote his famous poem about a lost dog from experience. Brisk himself encouraged the idea, telling interviewers that he had wandered the city for days looking for his own dog. His letters, published after his death, tell a different story: he never owned a dog, and the poem began as a writing exercise his students had dared him to complete. The poem's grief, it seems, was imagined rather than remembered, which may be why so many readers who have lost a pet recognize themselves in it.",
      "Which choice best states the main idea of the text?",
      ["Brisk's famous poem about a lost dog came from imagination, not experience, yet it still speaks to many readers.", "Brisk invented every story that he ever told about his own life.", "Brisk's letters were published after his death.", "Brisk's letters show that he wrote the poem soon after losing his own dog in the city streets."],
      "The letters overturn the common assumption, and the last sentence ties the imagined grief to the poem's appeal. The text shows one invented story, not every story."],
    ["main-idea", "The fictional city of Daventon spent millions on new bus shelters with heated benches and digital arrival screens, hoping to win back riders. Ridership barely moved. A survey explained why: riders did not mind waiting in the cold nearly as much as they minded not knowing whether the bus would come at all, and the arrival screens were often wrong. When the city fixed the tracking system that fed the screens, ridership rose within months, without any change to the shelters.",
      "Which choice best states the main idea of the text?",
      ["Riders returned once Daventon made its arrival information reliable, not because of better shelters.", "Heated benches drive riders away from buses in every city.", "The new shelters had heated benches and digital arrival screens.", "The new heated shelters alone were enough to win back most of Daventon's bus riders."],
      "Ridership \"barely moved\" with the shelters and rose only after the tracking system was fixed, because riders cared most about knowing when the bus would come."],
    ["main-idea", "When Rafi's family moved to the city, he missed the quiet of the farm so much that he kept his window shut against the noise of the street. Over the winter, though, he began to recognize the sounds: the bakery's delivery van at five, the neighbor's radio at seven, the schoolchildren at eight. By spring he was leaving the window open, and one morning, when the van was late, he found himself waiting for it.",
      "Which choice best states the main idea of the text?",
      ["Rafi gradually comes to find comfort in the city sounds that he once tried to shut out.", "Rafi decides that he prefers the city to the farm in every possible way.", "The bakery's delivery van arrived at five in the morning.", "Rafi grows more and more bothered by the noise of the street."],
      "The text traces Rafi's change from shutting the window to waiting for the van. It never says he prefers the city in every way."],
    ["main-idea", "For a century, scholars dated the fictional Tarne manuscripts by their handwriting, placing them in the 1400s. The method seemed reliable until a conservator noticed that one manuscript's ink contained a pigment not used in the region before 1600. Further tests showed that several \"medieval\" manuscripts were copies made two centuries later by scribes who imitated the older style. The manuscripts remain valuable, but as evidence of how later readers honored the past, not as records of the past itself.",
      "Which choice best states the main idea of the text?",
      ["Tests showed that several Tarne manuscripts are later copies, which changes what they can tell historians.", "Handwriting can never be used to date any manuscript.", "One manuscript's ink contained a pigment not used before 1600.", "The tests confirmed that every one of the Tarne manuscripts was written in the 1400s."],
      "The discovery that some manuscripts are later copies leads to the final point about what they are now evidence of. The pigment is one clue, and the text doesn't reject handwriting in every case."],
    ["main-idea", "Supporters of the fictional Ashby river cleanup argued that it would bring back the trout that once filled the river. Five years later, the trout have not returned, and critics call the project a failure. But the water is now clean enough for the insects that trout feed on, and those insects have returned in large numbers. Biologists say trout usually follow their food within a decade. The cleanup, in other words, may simply be early, not unsuccessful.",
      "Which choice best states the main idea of the text?",
      ["Although the trout have not returned, signs suggest that the Ashby cleanup is slow rather than a failure.", "The trout will certainly return to the river next year.", "The insects that trout feed on have returned to the river.", "The cleanup has failed because the river's water is still too dirty for the insects that trout eat."],
      "The text answers the critics: the trout's food has returned, so the cleanup \"may simply be early, not unsuccessful.\" Nothing promises the trout next year."],
    ["main-idea", "Many cooks believe that searing meat \"seals in\" its juices. Food scientist Petra Haddad tested the idea by weighing steaks before and after cooking, some seared first and some not. The seared steaks lost just as much moisture as the others, and sometimes more. Searing does make meat taste better, Haddad notes, because the browned surface develops rich flavors. It just doesn't do what its name suggests.",
      "Which choice best states the main idea of the text?",
      ["Searing improves meat's flavor but does not keep in its juices, as many cooks believe.", "Searing makes every kind of food taste worse.", "Haddad weighed steaks before and after cooking them.", "Haddad found that seared steaks kept more of their moisture than the others did."],
      "Haddad's test disproves the \"seals in\" belief, while she grants that searing adds flavor. Both halves make up the main idea."],
    ["main-idea", "The fictional Linden Academy once required every student to take Latin. When the requirement was dropped in 1985, enrollment in Latin fell by nine-tenths within five years, and many expected the class to disappear. It didn't. A small group of students kept choosing it, and in recent years the class has grown again, not because it is required but because students who take it tend to recommend it to younger friends.",
      "Which choice best states the main idea of the text?",
      ["Latin at Linden Academy survived the end of its requirement and is growing again through word of mouth.", "Latin is now the most popular subject at Linden Academy.", "Linden Academy dropped its Latin requirement in 1985.", "Latin disappeared from Linden Academy within a few years after the requirement was dropped."],
      "Despite the expected disappearance, the class survived and is growing \"because students who take it tend to recommend it.\" Nothing says it is the most popular subject."],
    ["main-idea", "When the fictional village of Merrow got its first paved road in 1951, residents celebrated: the trip to the market town now took one hour instead of four. Within a decade, though, the village's own shops had closed, because residents now did their shopping in the market town. The road that brought Merrow closer to the outside world also drew away the business that had kept the village center alive.",
      "Which choice best states the main idea of the text?",
      ["Merrow's new road made travel easier but also led to the closing of the village's own shops.", "Paved roads always destroy the villages that they reach.", "The trip from Merrow to the market town took four hours before the road was paved.", "Merrow's shops did more business than ever after the road was paved."],
      "The last sentence states the point: the same road brought convenience and drew business away. One village's story doesn't show what roads \"always\" do."],
    ["main-idea", "As a girl, Fatima spent every summer at her aunt's bakery, kneading dough beside her before dawn. She told herself she was only helping. Years later, studying engineering in the city, she found that the problems she enjoyed most were about timing and temperature: how long something needed, how warm, in what order. One night, waiting for a test to finish in the lab, she realized she was counting the minutes the way her aunt counted rising bread.",
      "Which choice best states the main idea of the text?",
      ["Fatima comes to see that her summers in the bakery shaped the way she thinks as an engineer.", "Fatima decides to leave engineering and open a bakery of her own.", "Fatima kneaded dough before dawn at her aunt's bakery.", "Fatima's work in the bakery had nothing to do with the problems she enjoys."],
      "The ending links the bakery's timing and temperature to the engineering problems Fatima enjoys: her realization is the main idea."],
    ["main-idea", "Researchers asked shoppers at the fictional Port Elsby market to rate two cups of coffee, telling them that one was much more expensive. Most shoppers preferred the \"expensive\" cup, though both cups came from the same pot. When the researchers repeated the test with professional coffee tasters, the tasters rated the two cups the same. The price, it seems, changed what ordinary shoppers tasted but not what trained tasters did.",
      "Which choice best states the main idea of the text?",
      ["Being told that a coffee was expensive changed how ordinary shoppers rated it, but not how trained tasters did.", "People always prefer whatever they believe costs the most.", "Both cups of coffee came from the same pot.", "Trained tasters were fooled by the price of the coffee more than ordinary shoppers were."],
      "The two tests together show the contrast stated in the last sentence. The tasters were the ones the price didn't fool."],
    ["main-idea", "When the fictional Harlow Museum moved its dinosaur skeleton from the main hall to a smaller side room, curators expected visitors to complain. Instead, the side room became the museum's most popular space. Visitors could now walk all the way around the skeleton, which had stood against a wall in the main hall, and see bones that had been hidden for decades. The move that seemed to shrink the exhibit made it, in a sense, larger.",
      "Which choice best states the main idea of the text?",
      ["Moving the skeleton to a smaller room let visitors see more of it and made the exhibit more popular.", "Smaller rooms make every museum exhibit more popular.", "The skeleton had stood against a wall in the main hall.", "Visitors complained that the skeleton was harder to see in the smaller side room."],
      "The smaller room let visitors see hidden bones, so the exhibit became more popular: the paradox the last sentence names."],
    ["main-idea", "For years, the fictional Wexley Orchestra struggled to fill its seats, and its board blamed the music: too old, too long, too serious. A new director tried a different explanation. Concerts began at 8:00 p.m. and ended near eleven, too late for families and for people who worked early. She moved the start to 6:30 and kept the same programs. Attendance rose by a third in the first season.",
      "Which choice best states the main idea of the text?",
      ["The orchestra's attendance problem seems to have come from its concert times rather than its music.", "Classical concerts should always start early in the evening.", "The orchestra's concerts used to end near eleven at night.", "Attendance rose only after the orchestra replaced its old programs with new music."],
      "With the same programs and an earlier start, attendance rose by a third, so the times, not the music, were the problem."],
    ["main-idea", "Most visitors to the fictional Velden Caves come to see the glowworms, whose blue light covers the ceiling of the largest chamber. Fewer know that the light is a trap. Each glowworm hangs sticky threads below it, and small flying insects drawn to the glow become caught. The cave's famous beauty, in other words, is the glowworms' way of hunting.",
      "Which choice best states the main idea of the text?",
      ["The glowing light that draws visitors to the Velden Caves is also how the glowworms catch their food.", "Every glowing creature uses its light to hunt.", "The glowworms' light is blue.", "The glowworms' light keeps flying insects away from the largest chamber of the cave."],
      "The text reveals that the beautiful glow lures insects into sticky threads. The color is one detail, and the text describes only these glowworms."],
    ["main-idea", "In 1920, the fictional town of Brindle Cove built its sea wall a meter higher than any storm on record had reached. Officials called it a wall for a hundred years. It held for seventy. In 1990, a storm larger than any in the records broke through, and the town learned that \"on record\" meant only the fifty years in which anyone had been measuring. The new wall, built in 1993, was designed using evidence of storms from centuries before records began.",
      "Which choice best states the main idea of the text?",
      ["The first sea wall failed because it was built from too short a record of storms, a lesson used for the new wall.", "No sea wall can ever protect a town from storms.", "Brindle Cove's new sea wall was built in 1993.", "Brindle Cove's first sea wall held for a full hundred years, just as the town's officials had promised."],
      "The wall was designed from fifty years of records; a larger storm broke it, and the new wall uses a much longer record. It held for seventy years, not a hundred."],
    ["main-idea", "Some teachers worry that letting students listen to music while they study makes them less focused. Psychologist Ivo Rasmussen found that it depends on the music and the task. Students solving math problems did just as well with instrumental music as in silence, but they did worse with songs that had words. Students reading did worse with any music at all. Rasmussen concludes that the question is not whether music helps, but which music, and for what.",
      "Which choice best states the main idea of the text?",
      ["Rasmussen found that music's effect on studying depends on both the kind of music and the kind of task.", "Students should never listen to music while they study.", "Students solving math problems did well with instrumental music.", "Rasmussen found that any kind of music helps students focus on every kind of task."],
      "The findings vary by music and task, and the conclusion states exactly that. Math students did fine with instrumental music, so \"never\" goes too far."],
    ["main-idea", "Grandmother Halvorsen kept every jar she ever emptied, washed and stacked in the cellar. As a boy, Jonah thought it was a strange habit; there were hundreds of them, more than anyone could use. After she died, the family found that each jar held a seed packet, labeled in her handwriting with the year and the garden it came from. The cellar was not a collection of jars. It was a record of every garden she had ever planted.",
      "Which choice best states the main idea of the text?",
      ["Jonah's family discovers that the grandmother's jars held a careful record of her gardens.", "The grandmother was the most skilled and famous gardener in her whole town.", "There were hundreds of jars stacked in the cellar.", "The jars in the cellar turned out to be empty."],
      "The discovery changes what the jars mean: not a strange habit but \"a record of every garden she had ever planted.\""],
    ["main-idea", "A town council in the fictional Mirren district once debated whether to paint a mural on the side of its library. Opponents worried that the mural would attract graffiti. The council painted it anyway, and the opponents were half right: the wall did attract more attention, but the graffiti that had covered it for years nearly stopped. Neighbors who had ignored the blank wall now reported anyone who marked the mural.",
      "Which choice best states the main idea of the text?",
      ["The mural drew attention to the wall, but because neighbors now protect it, the graffiti nearly stopped.", "Murals stop graffiti on every building in every city where they are painted, without exception.", "Opponents worried that the mural would attract graffiti.", "The mural led to much more graffiti on the library wall."],
      "The opponents were \"half right\": more attention, but less graffiti, because neighbors now protect the wall."],
    ["main-idea", "Coaches in the fictional Ridley youth soccer league long believed that the best players were simply born with more talent. Then the league began recording players' birth months. Players born in the first three months of the year were twice as likely to make the top teams as those born in the last three, because at young ages a few extra months of growth made them bigger and faster than their teammates. Once chosen, they received more coaching, which made the early advantage last.",
      "Which choice best states the main idea of the text?",
      ["In the Ridley league, small differences in age, not just talent, helped decide which players made the top teams.", "Talent has nothing to do with how well anyone plays soccer.", "The league began recording players' birth months.", "Players born in the last few months of the year were more likely to make the top teams."],
      "Birth month, through a few months of extra growth and then more coaching, shaped who made the top teams. The text questions the coaches' belief but doesn't say talent never matters."],
    // purpose
    ["purpose", "The fictional town of Ashby's new recycling program has been praised for doubling the amount of material that residents recycle. That number is real. But much of the newly collected material is plastic film, which the town's sorting plant cannot process and quietly sends to a landfill. A program that doubles collection without changing where the material ends up has succeeded mainly at moving trash from one bin to another.",
      "Which choice best describes the function of the second sentence in the overall structure of the text?",
      ["It grants that a figure cited in the program's favor is accurate before the text questions what the figure shows.", "It states the text's main argument that the recycling program has been a complete success.", "It explains why the sorting plant cannot process plastic film.", "It offers a solution to the problem that the text describes."],
      "\"That number is real\" concedes the praise's figure; the next sentence begins \"But\" and shows why the figure misleads."],
    ["purpose", "Every night for forty years, a keeper climbed the fictional Tarne lighthouse to wind the clockwork that turned its lamp. The work was dull, cold, and lonely. Yet when the lamp was finally automated in 1985, the last keeper asked to stay on, without pay, for one more winter. He said he wanted to see whether the light could manage without him.",
      "Which choice best describes the function of the second sentence in the overall structure of the text?",
      ["It describes the hardships of the job, which make the keeper's later request more striking.", "It explains why the lighthouse was automated in 1985.", "It shows that the keeper was eager to leave his job.", "It introduces a conflict between the keeper and the town over the lighthouse."],
      "The dull, cold, lonely work sets up the \"Yet\": the keeper still asked to stay."],
    ["purpose", "In the fictional city of Port Elsby, the word \"harbor\" once meant only the water where ships docked. As the docks closed and the waterfront filled with apartments and cafés, people began using \"the Harbor\" as the name of the neighborhood itself, even though no ship has tied up there in forty years. The word outlived the thing it named and took on a new life describing what replaced it.",
      "Which choice best states the main purpose of the text?",
      ["To trace how a word's meaning shifted as the place it described changed", "To argue that the waterfront should be returned to shipping", "To describe the cafés and apartments along the waterfront", "To explain why ships stopped docking in Port Elsby"],
      "The text follows \"harbor\" from the water to the neighborhood; the cafés and the closed docks are details in that story."],
    ["purpose", "Most people picture the fictional Kestrel Islands wren as a drab brown bird, and in daylight it is. Under ultraviolet light, which the wrens can see but people cannot, the males' throats glow with bright patterns. Biologists now think that females choose mates by these hidden patterns. What looks to us like a plain bird may, to another wren, be anything but.",
      "Which choice best describes the function of the first sentence in the overall structure of the text?",
      ["It presents a common view of the bird that the rest of the text shows to be incomplete.", "It states the conclusion that biologists have reached about the wrens.", "It describes the research that revealed the wrens' hidden patterns.", "It explains how female wrens choose their mates."],
      "The first sentence gives the usual picture of a drab bird; the rest reveals what people can't see."],
    ["purpose", "Chef Oren Marchetti's restaurant in the fictional town of Hollin serves only dishes made from ingredients grown within thirty kilometers. Customers sometimes ask why there is no lemon for their fish. Marchetti's answer is that the limit is not a sacrifice but a challenge: without lemons, he has learned to brighten dishes with sorrel and green apples, flavors he might never have tried otherwise.",
      "Which choice best describes the function of the second sentence in the overall structure of the text?",
      ["It raises an objection to the restaurant's rule that the chef's answer then addresses.", "It explains why lemons cannot be grown near Hollin.", "It describes a dish that Marchetti is especially proud of.", "It shows that the restaurant's customers are pleased with the chef's rule."],
      "The customers' question points to a cost of the rule; the last sentence gives Marchetti's reply to it."],
    ["purpose", "The fictional Calder Falls Historical Society has a photograph of the town's main street in 1910: a dirt road, a few wooden storefronts, and a single automobile parked outside the bank. For years the photograph hung in the town hall under the caption \"Calder Falls Before the Automobile.\" Then a visitor pointed out the car. The caption has since been changed to \"Calder Falls, 1910.\"",
      "Which choice best states the main purpose of the text?",
      ["To recount, with some humor, how a long-overlooked detail corrected a mistaken caption", "To argue that historical societies are careless with their collections", "To describe how the main street of Calder Falls has changed since 1910", "To explain how automobiles changed small towns in the early 1900s"],
      "The short story builds to the visitor noticing the car and the quietly corrected caption; it doesn't argue a general point."],
    ["purpose", "A good mystery novel, the critic Desmond Ardent once wrote, plays fair: every clue the detective uses must be shown to the reader. By that standard, Hedda Kamau's new mystery cheats only once; the detective recognizes a perfume that the reader has never been told about. It is a small lapse in an otherwise careful book, but in a genre built on fairness, small lapses are noticed.",
      "Which choice best describes the function of the first sentence in the overall structure of the text?",
      ["It sets out a standard that the text then uses to judge a particular book.", "It summarizes the plot of Kamau's new mystery.", "It argues that Kamau is the best mystery writer of her time.", "It describes the perfume that the detective recognizes."],
      "\"By that standard\" shows the first sentence supplies the rule the rest applies to Kamau's book."],
    ["purpose", "When the fictional Linden Reservoir was built in 1958, the village of Old Linden was flooded, and its two hundred residents moved to new homes on the hill above. In dry summers, when the water is low, the tops of the old church and the schoolhouse still rise above the surface. Former residents, now in their eighties, sometimes walk down to the shore on those days. They do not talk much. They just look.",
      "Which choice best describes the function of the final two sentences in the text as a whole?",
      ["They convey, through quiet details, the former residents' lasting attachment to the lost village.", "They explain why the reservoir was built and why the village had to be flooded.", "They argue that the reservoir should be drained.", "They describe how the old church was built."],
      "The silent looking shows, without stating it, what the flooded village still means to its former residents."],
    ["purpose", "Engineers designing the fictional Quillon Bridge expected the biggest danger to be wind. They tested models in wind tunnels for months and added heavy dampers to keep the deck from swaying. The danger that nearly closed the bridge in its first year, however, came from below: ice in the spring melt jammed against the supports and pushed them out of line. The engineers had studied the air above the river more carefully than the river itself.",
      "Which choice best describes the function of the final sentence in the overall structure of the text?",
      ["It sums up the irony of the engineers' preparations in light of what actually happened.", "It describes the wind tunnel tests that the engineers carried out for months.", "It explains how ice forms in the river in spring.", "It praises the engineers for their careful work on the dampers."],
      "The last sentence pulls together the careful wind work and the overlooked river: the irony of where the danger came from."],
    ["purpose", "Some residents of the fictional town of Wexley want the old train station torn down; it has stood empty for twenty years, and its roof leaks. Others want it restored as a library. A third group has proposed something cheaper than either: repairing the roof now and deciding the building's future later, so that the town does not lose the choice while it argues.",
      "Which choice best states the main purpose of the text?",
      ["To lay out competing proposals for a building, ending with one that would put off the final decision", "To argue that the old station should be torn down because it is empty and its roof leaks", "To describe the history of Wexley's train station", "To explain how old roofs are repaired"],
      "The text presents three proposals in turn and takes no side; the last one delays the decision."],
    ["purpose", "The fictional Asker Plains were once covered in tall grass that burned every few years in wildfires set by lightning. When settlers began putting out the fires, they expected the land to flourish. Instead, shrubs crowded out the grasses, and the animals that grazed there moved away. Land managers now set small fires on purpose, imitating the fires the settlers worked so hard to stop.",
      "Which choice best describes the function of the third sentence in the overall structure of the text?",
      ["It reveals the unexpected result of the settlers' efforts.", "It explains why lightning causes wildfires.", "It describes the land managers' current approach.", "It presents the settlers' reasons for stopping the fires."],
      "\"Instead\" marks the third sentence as the outcome the settlers didn't expect."],
    ["purpose", "In her memoir, the fictional mountaineer Ilka Fenwick describes reaching the summit of Mount Halvern after nine failed attempts. Readers expecting triumph will be surprised. Fenwick spends two sentences on the view and twenty pages on the people who carried supplies, cooked meals, and turned back so that she could go on. The summit, in her telling, belonged to all of them.",
      "Which choice best states the main purpose of the text?",
      ["To show how a memoir turns attention from its author to the people who helped her", "To describe in detail the view that Fenwick saw from the summit of Mount Halvern", "To argue that mountaineering is too dangerous", "To explain why Fenwick failed nine times"],
      "The text points out what the memoir dwells on (the helpers, not the view) and what that says about whose summit it was."],
    // evidence (textual): findings that test only part of a claim, or that fit
    // both explanations, are the wrong choices
    ["evidence-text", "Ecologist Mara Delacroix claims that the fictional Ostrow marsh voles have declined because a new species of hawk has moved into the region, not because the marsh is drying out.",
      "Which finding, if true, would most directly weaken Delacroix's claim?",
      ["Voles have declined just as sharply in parts of the marsh that the new hawks never visit.", "The new hawks eat voles more often than any other prey.", "Some parts of the marsh have dried out noticeably over the past decade.", "The number of new hawks in the region has grown each year."],
      "If voles declined just as much where the hawks never go, the hawks can't explain the decline. That parts of the marsh dried out doesn't show that the drying caused the decline."],
    ["evidence-text", "Historian Teodor Novak argues that the fictional town of Hollin's first school was founded by the town's mill owners, who wanted educated workers.",
      "Which finding, if true, would most directly support Novak's argument?",
      ["The school's founding papers were signed by the mill owners and describe training future mill workers.", "Many of Hollin's mill workers could read by the 1880s.", "The school was built on land near the mill.", "The mill owners sent their own children away to private schools in other towns."],
      "Founding papers signed by the mill owners that mention training workers support both parts of the argument: who founded the school and why. A school near the mill shows neither."],
    ["evidence-text", "A nutrition researcher claims that students at the fictional Ridley Middle School eat more vegetables when the vegetables are placed at the start of the lunch line rather than at the end.",
      "Which finding, if true, would most directly support the researcher's claim?",
      ["On days when the vegetables were moved to the start of the line, students took about twice as many servings as on other days.", "Most students at Ridley say that they like vegetables.", "The lunch line at Ridley is longer than the lines at other schools.", "Students at Ridley who bring lunch from home eat more fruit than students who buy lunch at school."],
      "Only this finding compares the two placements."],
    ["evidence-text", "Engineer Kwame Soriano claims that the cracks in the fictional Harlow Bridge were caused by the heavy trucks that began using it in 2015, not by the bridge's age.",
      "Which finding, if true, would most directly weaken Soriano's claim?",
      ["A nearby bridge of the same age, which trucks are not allowed to cross, has developed the same kind of cracks.", "The number of heavy trucks crossing the Harlow Bridge has risen every year since 2015.", "The cracks in the Harlow Bridge first appeared in 2017.", "Trucks are heavier today than they were when the bridge was built."],
      "The same cracks in a bridge of the same age with no trucks point to age, not trucks. The other findings fit Soriano's claim or don't test it."],
    ["evidence-text", "A biologist hypothesizes that the fictional Velden newts lay their eggs in shallow ponds because the water there warms faster, which speeds up the eggs' development.",
      "Which finding, if true, would most directly support the hypothesis?",
      ["In a laboratory, newt eggs kept in warmer water hatched sooner than eggs kept in cooler water.", "Shallow ponds in the region contain more insects for newts to eat than deep ponds do.", "Newts are seen near shallow ponds more often than near deep ones.", "Deep ponds in the region freeze less often than shallow ponds."],
      "The hypothesis gives a reason (warmth speeds development); only the laboratory finding tests that reason. Seeing newts near shallow ponds shows where they are, not why."],
    ["evidence-text", "Economist Saskia Mbeki argues that the fictional city of Daventon's new tram line increased business at the shops along its route.",
      "Which finding, if true, would most directly support Mbeki's argument?",
      ["After the tram opened, sales rose at shops along the route but not at similar shops elsewhere in the city.", "Sales at shops throughout the city rose by the same amount after the tram opened.", "Many of the tram's riders say they use it to get to work.", "Shops along the route were already busier than other shops before the tram opened."],
      "A rise only along the route ties the increase to the tram. A citywide rise would point to some other cause."],
    ["evidence-text", "A literary scholar claims that the fictional poet Marit Solberg's poems became more hopeful after she moved from the city to the countryside in 1950.",
      "Which finding, if true, would most directly weaken the scholar's claim?",
      ["Solberg's most hopeful poems were written in the years just before she left the city.", "Solberg wrote more poems after 1950 than before.", "Solberg's poems written in the countryside often describe farms and fields.", "Critics praised Solberg's poems both before and after 1950."],
      "If her most hopeful poems came before the move, the move can't explain the change. The other findings say nothing about hope."],
    ["evidence-text", "Psychologist Bram Kamau hypothesizes that people remember a list of words better when they read it aloud than when they read it silently, because speaking creates an extra memory of hearing the words.",
      "Which finding, if true, would most directly support the part of Kamau's hypothesis that explains why reading aloud helps?",
      ["People who silently mouthed the words, without making a sound, remembered them no better than silent readers.", "People who read the list aloud remembered more words than silent readers did.", "People remembered short words better than long words, whether they read aloud or silently.", "People who read aloud took longer to finish the list than silent readers did."],
      "If moving the mouth without sound gives no benefit, the benefit must come from hearing the words, which is Kamau's explanation. The second choice supports only that reading aloud helps, not why."],
    ["evidence-text", "Ornithologist Yara Ferreira claims that the fictional Kestrel Islands wrens sing mostly at night to avoid competing with louder daytime birds.",
      "Which finding, if true, would most directly support Ferreira's claim?",
      ["On an island with no loud daytime birds, the wrens sing mainly during the day.", "The wrens' songs are quieter than the songs of most other birds on the islands.", "The wrens begin singing in April and stop in August.", "Recording devices on the islands pick up more birdsong at night than during the day."],
      "If wrens sing by day where there is no daytime competition, the competition explains their night singing elsewhere."],
    ["evidence-text", "Archaeologist Liesel Haddad argues that the fictional settlement at Corran Ridge was abandoned because its spring dried up, not because of war.",
      "Which finding, if true, would most directly support Haddad's argument?",
      ["Layers of dried mud show that the spring dried up just before the settlement was abandoned, and its houses show no signs of attack.", "The settlement had a stone wall around it, like many towns of the period that expected to be attacked.", "The settlement's people made their own pottery from clay found in the nearby hills.", "Other settlements in the region were attacked during wars in the same century."],
      "The key finding supports both parts of the argument: the spring failed at the right time, and there is no sign of war."],
    ["evidence-text", "A city planner claims that adding trees along the sidewalks of the fictional city of Port Elsby made more people walk instead of drive on those streets.",
      "Which finding, if true, would most directly weaken the planner's claim?",
      ["The number of people walking rose just as much on nearby streets where no trees were planted.", "The trees were planted in the spring of 2019.", "People who walk on the tree-lined streets say they enjoy the shade.", "Fewer cars were parked on the tree-lined streets after the trees were planted."],
      "An equal rise on streets without trees suggests something other than the trees caused it."],
    ["evidence-text", "In the fictional novel The Salt Orchard, the character Abel is portrayed as someone who hides his kindness behind a gruff manner.",
      "Which quotation from the novel most effectively illustrates the claim?",
      ["\"'Take the coat, and stop thanking me,' Abel snapped, pushing it into the boy's arms and turning away before the boy could see his face.\"", "\"Abel spoke gently to everyone he met, and the whole village knew him as the kindest and most patient man on the coast.\"", "\"Abel shouted at the boy for losing the coat and made him walk home in the rain.\"", "\"Abel stood at the window, watching the rain fall on the orchard he had planted forty years before.\""],
      "Only this quotation shows both halves: a kind act (giving the coat) done gruffly. One choice shows kindness without gruffness, and one shows gruffness without kindness."],
    ["evidence-text", "In the fictional novel Northbound, the narrator, Wren, is described as someone who is outwardly calm but inwardly anxious.",
      "Which quotation from the novel most effectively illustrates the claim?",
      ["\"'I'm fine,' Wren said evenly, though under the table her fingers had shredded the napkin into a small white pile.\"", "\"Wren paced the platform, checking her watch and asking everyone nearby whether the train was late.\"", "\"Wren leaned back in her seat, smiling, and fell asleep before the train left the station.\"", "\"Wren told the conductor that she had never been so frightened in her life.\""],
      "The calm words and the shredded napkin show both the outward calm and the hidden anxiety. Pacing and telling the conductor show anxiety openly."],
    ["evidence-text", "In the fictional play Seven Bridges, the character Odile is shown to be both proud of her town and frustrated by it.",
      "Which quotation from the play most effectively illustrates the claim?",
      ["\"ODILE: There's no prettier harbor on the whole coast, and no place where it takes longer to get anything done.\"", "\"ODILE: I've lived here all my life, and I can't wait to leave it behind for good.\"", "\"ODILE: This harbor is the most beautiful place I have ever seen, and I would never change a thing about it.\"", "\"ODILE: The ferry leaves at noon, so we should go down to the dock early.\""],
      "Only the first line holds both feelings: pride in the harbor and frustration with how slowly things get done."],
    ["evidence-text", "A scientist claims that the fictional Ashby finch's higher-pitched songs near roads are a learned response to noise, not an inherited trait.",
      "Which finding, if true, would most directly support the scientist's claim?",
      ["Young finches hatched near roads but raised in quiet aviaries sing at the same pitch as forest finches.", "Finches living near busy roads sing at a higher pitch than finches living in forests.", "Traffic noise is lower in pitch than finch songs.", "Finches near roads have shorter songs than forest finches."],
      "If roadside-born finches raised in quiet sing like forest finches, the higher pitch isn't inherited. The second choice only restates the difference the claim explains."],
    ["evidence-text", "A sociologist claims that residents of the fictional village of Merrow attend town meetings more often now than in the past because the meetings are now held in the evening instead of the afternoon.",
      "Which finding, if true, would most directly weaken the sociologist's claim?",
      ["Attendance began rising two years before the meetings were moved to the evening.", "Most residents say that evening meetings are more convenient for them.", "Evening meetings last longer than the afternoon meetings did.", "More residents work during the afternoon than during the evening."],
      "If attendance was already rising before the change, the change can't be what caused the rise."],
    ["evidence-text", "A marine biologist hypothesizes that the fictional Tarne shore crabs hide under rocks during the day mainly to keep from drying out, not to avoid gulls.",
      "Which finding, if true, would most directly support the hypothesis?",
      ["On cloudy, damp days, the crabs stay out in the open even when gulls are overhead.", "Gulls catch more of the crabs on sunny days than on cloudy ones.", "The crabs come out from under the rocks at night.", "Crabs hiding under rocks are rarely caught by gulls."],
      "If the crabs ignore gulls when the air is damp, hiding must be about drying out. Crabs under rocks being safe from gulls fits the gull explanation instead."],
    ["evidence-text", "An education researcher claims that the fictional Linden Academy's new tutoring program, rather than its smaller classes, explains the rise in students' math scores.",
      "Which finding, if true, would most directly support the researcher's claim?",
      ["Scores rose among students who used the tutoring program but not among students in smaller classes who did not use it.", "Class sizes at Linden Academy fell by a third in the same school year that the tutoring began.", "Students in smaller classes say that they get more attention from their teachers.", "Math scores at Linden Academy rose more than reading scores did."],
      "Separating the students shows the rise only where tutoring was used. That both changes began the same year is what makes the question hard to answer."],
    ["evidence-text", "Astronomer Kenji Halvorsen claims that the fictional star Velden-7 dims every 40 days because a planet passes in front of it.",
      "Which finding, if true, would most directly weaken Halvorsen's claim?",
      ["The amount and length of the dimming change from one cycle to the next, unlike the dimming that a planet would cause.", "Velden-7 is one of the brightest stars in its region of the sky.", "Several other stars in the same region also have planets.", "The regular dimming of Velden-7 was first noticed by an amateur astronomer many years ago."],
      "A planet would dim the star the same way every orbit, so dimming that varies each cycle points to another cause."],
    ["evidence-text", "A researcher claims that shoppers at the fictional Penhallow Market buy more fruit when it is displayed in wooden crates rather than in plastic bins, because the crates make the fruit seem fresher.",
      "Which finding, if true, would most directly support the researcher's explanation for the difference in sales?",
      ["Shoppers shown identical fruit in crates and in bins rated the fruit in the crates as fresher.", "Fruit sold in wooden crates costs the same as fruit sold in plastic bins.", "Wooden crates cost more to buy than plastic bins do.", "The market sells more fruit in summer than in winter."],
      "The question asks about the explanation (seeming fresher); only the rating test checks it."],
    ["evidence-text", "A wildlife researcher claims that deer in the fictional Faldren Forest have begun feeding at night mainly to avoid hikers, whose numbers have risen sharply.",
      "Which finding, if true, would most directly weaken the researcher's claim?",
      ["Deer in a part of the forest closed to hikers have shifted to feeding at night just as much.", "The number of hikers in the Faldren Forest has doubled in the past five years.", "Deer that feed at night are seen less often by hikers.", "Hikers in the forest stay mainly on the marked trails."],
      "The same shift where there are no hikers means hikers can't be the main reason."],
    ["evidence-text", "In the fictional novel A Winter at Halvern, the character Ivo is portrayed as someone who notices small details that others miss.",
      "Which quotation from the novel most effectively illustrates the claim?",
      ["\"Ivo was the only one who saw that the clock in the hall had stopped at the exact minute the guest arrived.\"", "\"Ivo talked for an hour about the weather at the dinner, and no one else could get a word in.\"", "\"Ivo hurried through the house, too busy to look at anything.\"", "\"Ivo had lived in Halvern all his life and knew everyone in town by name.\""],
      "Only the first quotation shows Ivo noticing a small detail that others missed."],
  ];
  for (const [topic, text, question, a] of HARD_READING) {
    if (a.length !== 4 || new Set(a).size !== 4 || !text || !question) throw new Error("hard reading item incomplete: " + text.slice(0, 60));
  }
  let hardReadingNext = 0;
  const HARD_READING_WHY = { "main-idea": ["rd-unsupported", "", "rd-contradicts"] };
  function genHardReading() {
    if (hardReadingNext >= HARD_READING.length) return null;
    const [topic, text, question, [key, ...wrongs], e] = HARD_READING[hardReadingNext++];
    const codes = HARD_READING_WHY[topic];
    const q = makeQ(question, key, codes ? wrongs.map((w, i) => (codes[i] ? why(w, codes[i]) : w)) : wrongs, e, topic);
    q.passage = text;
    return tag(q, "hard");
  }

  // ── Hard writing questions (2026-10 re-audit) ──
  // The re-tags left punctuation, structure, style and synthesis with almost no
  // hard questions. These need two steps each: matching the punctuation that
  // opened an interruption, telling an essential title from an aside, checking a
  // modifier or comparison against the subject it must name, reading the next
  // sentence to know what a concise choice may not leave out.
  // [topic, text with BLANK, key, wrongs, explanation, hint].
  const B = BLANK;
  const PAIRED = (open) => `The words between ${open === "—" ? "the dashes" : open === "(" ? "the parentheses" : "the commas"} interrupt the sentence, so they must be closed with the same mark that opened them${open === "(" ? " (a closing parenthesis)" : ""}.`;
  const NO_PUNCT = (what) => `${what}, so no punctuation belongs between them.`;
  const HARD_WRITING_B = [
    // punctuation: close an interruption with the mark that opened it
    ["punctuation", `The fictional Harlow Bridge—completed in 1931 after nearly a decade of ${B} remains the longest steel bridge in the region.`, "delays—", [why("delays,", "appos-mismatch"), "delays;", "delays"], PAIRED("—"), "punct-appos"],
    ["punctuation", `Marine biologist Oren Szabo, who has studied the bay's crabs for twenty ${B} thinks the population will recover within a decade.`, "years,", [why("years—", "appos-mismatch"), "years;", "years"], PAIRED(","), "punct-appos"],
    ["punctuation", `The orchestra's oldest instrument (a cello built in the fictional town of Fennick in ${B} is still played at every concert.`, "1790)", ["1790,", "1790—", "1790"], PAIRED("("), "punct-appos"],
    ["punctuation", `Our guide, a retired ${B} knew the name of every peak we could see from the ridge.`, "geologist,", ["geologist", why("geologist—", "appos-mismatch"), "geologist;"], PAIRED(","), "punct-appos"],
    ["punctuation", `The recipe—handed down from the chef's grandmother and never written ${B} uses only five ingredients.`, "down—", [why("down,", "appos-mismatch"), "down", "down:"], PAIRED("—"), "punct-appos"],
    ["punctuation", `The fictional Linden Library, which opened its doors in ${B} now lends tools as well as books.`, "1904,", ["1904", why("1904—", "appos-mismatch"), "1904;"], PAIRED(","), "punct-appos"],
    ["punctuation", `The team's captain—the youngest player on the ${B} scored the winning goal in the final minute.`, "roster—", [why("roster,", "appos-mismatch"), "roster", "roster;"], PAIRED("—"), "punct-appos"],
    ["punctuation", `Historian Kwame Lindgren, the author of three books about the fictional town of Calder ${B} is now writing a fourth.`, "Falls,", ["Falls", why("Falls—", "appos-mismatch"), "Falls:"], PAIRED(","), "punct-appos"],
    ["punctuation", `The town's oldest building—a stone mill on the bank of the ${B} now houses a small museum.`, "river—", [why("river,", "appos-mismatch"), "river", "river;"], PAIRED("—"), "punct-appos"],
    ["punctuation", `The fictional poet Arlo Brisk, whose best-known poem describes a lost ${B} never owned a pet.`, "dog,", ["dog", why("dog—", "appos-mismatch"), "dog;"], PAIRED(","), "punct-appos"],
    // punctuation: an essential title, or a long subject, takes nothing before its verb or name
    ["punctuation", `In 2018, the ${B} Lena Ortiz designed the new library in the fictional town of Wexley.`, "architect", [why("architect,", "title-name-punct"), "architect:", "architect;"], `"Architect" is a title that tells which Lena Ortiz is meant; it isn't an aside, so no comma separates it from the name, and a single comma would split the subject.`, "punct-subj-verb"],
    ["punctuation", `The ${B} Hiro Takeda narrated the documentary about the fictional Kestrel Islands.`, "actor", [why("actor,", "title-name-punct"), "actor:", "actor;"], `"The actor Hiro Takeda" is one subject: the title identifies him, so no punctuation separates it from the name.`, "punct-subj-verb"],
    ["punctuation", `The ${B} Anja Brekke wrote most of her poems in a small apartment above a bakery.`, "poet", [why("poet,", "title-name-punct"), "poet:", "poet;"], `"The poet Anja Brekke" is one subject: the title identifies her, so no punctuation separates it from the name.`, "punct-subj-verb"],
    ["punctuation", `The volunteers who spent three summers restoring the fictional Velden Hills ${B} were honored at the town's spring festival.`, "trail", [why("trail,", "subj-verb-punct"), "trail;", "trail:"], NO_PUNCT(`"The volunteers who spent three summers restoring the trail" is the whole subject and "were honored" is its verb`), "punct-subj-verb"],
    ["punctuation", `Every student who signed up for the robotics club's summer ${B} received a kit of parts to build at home.`, "workshop", [why("workshop,", "subj-verb-punct"), "workshop—", "workshop;"], NO_PUNCT(`"Every student who signed up for the workshop" is the whole subject and "received" is its verb`), "punct-subj-verb"],
    // punctuation: boundaries
    ["punctuation", `The bakery's bread sold out every morning by ${B} the owners decided to open a second shop across town.`, "nine; as a result,", [why("nine, as a result,", "adverb-comma-splice"), "nine, as a result;", why("nine as a result,", "adverb-run-on")], `Two complete sentences meet here. "As a result" belongs to the second, so the semicolon comes before it and a comma after it.`, "punct-adverb"],
    ["punctuation", `The trail is steep in places. Most hikers, ${B} reach the summit in under three hours.`, "however,", ["however", "however;", "however:"], `"However" interrupts the sentence "Most hikers reach the summit," so it is set off by a pair of commas: one before it and one after it.`, "punct-adverb"],
    ["punctuation", `The first bridge across the river was made of ${B} it washed away in the flood of 1887.`, "wood;", [why("wood,", "splice"), why("wood", "run-on"), "wood, which"], `Each side is a complete sentence, so they are joined with a semicolon. A comma alone makes a comma splice, and "which" leaves "it" with no place in the sentence.`, "punct-semi"],
    ["punctuation", `The museum closes at five on ${B} on Fridays, however, it stays open until nine.`, "weekdays;", [why("weekdays,", "splice"), why("weekdays", "run-on"), "weekdays, which"], `"On Fridays, however, it stays open until nine" is a complete sentence, so a semicolon must separate it from the first one; "however" doesn't join sentences.`, "punct-semi"],
    ["punctuation", `The engineers faced a difficult ${B} repairing the old pipes or replacing the entire system.`, "choice:", ["choice;", "choice, and", "choice. Between"], `A colon can introduce what a complete sentence has just announced ("a difficult choice"). A semicolon needs a complete sentence after it, and "Between repairing … system." isn't one.`, "punct-colon"],
    ["punctuation", `The recipe calls for only three ${B} flour, butter, and a pinch of salt.`, "ingredients:", ["ingredients;", "ingredients, which", "ingredients. Flour"], `A colon introduces the list that "three ingredients" announces. "Flour, butter, and a pinch of salt." can't stand as a sentence.`, "punct-colon"],
    ["punctuation", `The council members agreed on only one ${B} the old library must not be torn down.`, "point:", [why("point,", "splice"), why("point", "run-on"), "point; and"], `The second part explains the "one point," and a colon introduces that explanation. A comma alone would make a comma splice.`, "punct-colon"],
    ["punctuation", `Each of the three ${B} reports was reviewed by the committee before the vote.`, "researchers'", ["researcher's", "researchers", "researchers's"], `The reports belong to three researchers, so the plural possessive is "researchers'" (an apostrophe after the s).`, "punct-apos"],
    ["punctuation", `The fictional Harlow Library celebrated ${B} hundredth birthday with a free concert in the reading room.`, "its", [why("it's", "its"), why("they're", "theyre"), why("their", "their-number")], `The birthday belongs to the library, so the possessive "its" is needed. "It's" means "it is," "they're" means "they are," and "their" doesn't agree with one library.`, "punct-apos"],
    // structure: the modifier must name who or what it describes
    ["structure", `Having spent three summers walking every street of the fictional city of Ashby, ${B}`, "Selin Haddad published a map that includes eleven forgotten alleys.", [why("Selin Haddad's new map includes eleven forgotten alleys.", "dangling-subject"), why("a map that includes eleven forgotten alleys was published by Selin Haddad.", "dangling-subject"), why("eleven forgotten alleys appear on Selin Haddad's new map.", "dangling-subject")], `The person who spent three summers walking must come right after the comma. "Selin Haddad's new map" puts the map there (the name is only a possessive), so the map seems to have done the walking.`, "modifier"],
    ["structure", `Built entirely by volunteers in a single summer, ${B}`, "the footbridge has carried walkers across the river for over a century.", [why("volunteers built the footbridge that has carried walkers across the river for over a century.", "dangling-subject"), why("the town's volunteers built a footbridge over the river.", "dangling-subject"), why("walkers have crossed the river on the footbridge for over a century.", "dangling-subject")], `What was "built entirely by volunteers" is the footbridge, so "the footbridge" must come right after the comma.`, "modifier"],
    ["structure", `After studying the newts for six years, ${B}`, "biologist Liesel Okonjo concluded that their small size is inherited.", [why("biologist Liesel Okonjo's conclusion was that their small size is inherited.", "dangling-subject"), why("the newts' small size was found to be inherited.", "dangling-subject"), why("it was concluded by biologist Liesel Okonjo that their small size is inherited.", "dangling-subject")], `The one who studied the newts is Okonjo, so she must be the subject right after the comma; "Okonjo's conclusion" makes the conclusion do the studying.`, "modifier"],
    ["structure", `Long admired for its stained-glass windows, ${B}`, "the old chapel now hosts concerts every summer.", [why("concerts are now held in the old chapel every summer.", "dangling-subject"), why("visitors now attend concerts in the old chapel every summer.", "dangling-subject"), why("the town now holds concerts in the old chapel every summer.", "dangling-subject")], `What is admired for its windows is the chapel, so "the old chapel" must follow the comma.`, "modifier"],
    ["structure", `Determined to finish the mural before the festival, ${B}`, "the students painted late into the night all week.", [why("the mural was painted late into the night all week.", "dangling-subject"), why("the students' work continued late into the night all week.", "dangling-subject"), why("late nights were spent painting by the students all week.", "dangling-subject")], `The ones who were determined are the students, so "the students" must be the subject after the comma; "the students' work" makes the work determined.`, "modifier"],
    ["structure", `Hidden for decades behind a false wall, ${B}`, "the painting was discovered during the library's renovation.", [why("workers discovered the painting during the library's renovation.", "dangling-subject"), why("the library's renovation revealed the painting.", "dangling-subject"), why("during the library's renovation, workers discovered the painting.", "dangling-subject")], `What was hidden is the painting, so "the painting" must come right after the comma.`, "modifier"],
    ["structure", `Using only a compass and an old map, ${B}`, "the hikers found their way back to the trailhead before dark.", [why("the trailhead was reached before dark.", "dangling-subject"), why("the hikers' route led them back to the trailhead before dark.", "dangling-subject"), why("the way back to the trailhead was found before dark.", "dangling-subject")], `The ones using the compass are the hikers, so "the hikers" must be the subject; "the hikers' route" makes the route use the compass.`, "modifier"],
    ["structure", `Known for its bitter taste, ${B}`, "the marsh lantern beetle is usually dropped by any bat that catches it.", [why("bats usually drop the marsh lantern beetle after catching it.", "dangling-subject"), why("any bat that catches the marsh lantern beetle usually drops it.", "dangling-subject"), why("the marsh lantern beetle's flavor makes bats drop it.", "dangling-subject")], `What is known for its bitter taste is the beetle, so "the marsh lantern beetle" must follow the comma; "the beetle's flavor" makes the flavor known for its taste.`, "modifier"],
    // structure: compare like with like
    ["structure", `The main span of the fictional Quillon Bridge is longer than ${B}`, "that of any other bridge in the region.", [why("any other bridge in the region.", "comp-unlike"), why("any bridge in the region.", "comp-unlike"), why("the bridges in the region.", "comp-unlike")], `A span must be compared with a span: "that of any other bridge" means "the span of any other bridge." The other choices compare the span with whole bridges.`, "faulty-comp"],
    ["structure", `The paintings in the museum's new wing are better lit than ${B}`, "those in the old galleries.", [why("the old galleries.", "comp-unlike"), why("that in the old galleries.", "comp-unlike"), why("the old galleries are.", "comp-unlike")], `Paintings must be compared with paintings: "those in the old galleries." "That" is singular, and the other choices compare paintings with rooms.`, "faulty-comp"],
    ["structure", `Like the poems of her teacher, ${B}`, "Marit Solberg's poems describe the farms of her childhood.", [why("Marit Solberg describes the farms of her childhood.", "comp-unlike"), why("Marit Solberg's teacher described farms in her poems.", "comp-unlike"), why("the farms of her childhood are described by Marit Solberg.", "comp-unlike")], `"Like the poems of her teacher" must be followed by poems: "Marit Solberg's poems." The other choices compare the teacher's poems with a person or with farms.`, "faulty-comp"],
    ["structure", `The buses in the fictional city of Daventon run more often than ${B}`, "those in any other city in the state.", [why("any other city in the state.", "comp-unlike"), why("any city in the state.", "comp-unlike"), why("the other cities in the state do.", "comp-unlike")], `Buses must be compared with buses: "those in any other city." The other choices compare buses with cities.`, "faulty-comp"],
    ["structure", `The population of the fictional town of Hollin is smaller than ${B}`, "that of the neighboring town of Ashby.", [why("the neighboring town of Ashby.", "comp-unlike"), why("Ashby, the neighboring town.", "comp-unlike"), why("those of the neighboring towns.", "comp-unlike")], `A population must be compared with a population: "that of Ashby." "Those" is plural and doesn't match one population.`, "faulty-comp"],
    ["structure", `Compared with the old library's reading room, ${B}`, "the new library's reading room has twice as many seats.", [why("the new library has twice as many seats.", "comp-unlike"), why("twice as many seats are in the new library.", "comp-unlike"), why("visitors find twice as many seats in the new library.", "comp-unlike")], `A reading room must be compared with a reading room, not with a whole library, seats, or visitors.`, "faulty-comp"],
    ["structure", `The songs of the roadside finches are higher pitched than ${B}`, "those of the forest finches.", [why("the forest finches.", "comp-unlike"), why("the forest finches are.", "comp-unlike"), why("that of the forest finches.", "comp-unlike")], `Songs must be compared with songs: "those of the forest finches." "That" is singular and doesn't match "songs."`, "faulty-comp"],
    ["structure", `Unlike most bakeries in the fictional city of Port Elsby, ${B}`, "Lior Mendoza's bakery wraps its bread in linen.", [why("Lior Mendoza wraps his bread in linen.", "comp-unlike"), why("the bread at Lior Mendoza's bakery is wrapped in linen.", "comp-unlike"), why("linen is used to wrap the bread at Lior Mendoza's bakery.", "comp-unlike")], `"Unlike most bakeries" must be followed by a bakery. The other choices compare bakeries with a person, with bread, or with linen.`, "faulty-comp"],
    // structure: parallel parts
    ["structure", `The new bus program aims not only to reduce traffic downtown but also ${B}`, "to improve the city's air quality.", [why("improving the city's air quality.", "parallel-pair"), why("it will improve the city's air quality.", "parallel-pair"), why("the city's air quality will improve.", "parallel-pair")], `"Not only … but also" joins parts of the same form: "to reduce traffic" and "to improve air quality."`, "parallel-form"],
    ["structure", `The volunteers were asked to clear fallen branches, to repaint the trail markers, and ${B}`, "to repair the footbridge.", [why("repairing the footbridge.", "parallel"), why("the footbridge needed repairs.", "parallel"), why("they repaired the footbridge.", "parallel")], `The list goes "to clear … , to repaint … , and" another "to" phrase: "to repair the footbridge."`, "parallel-form"],
    ["structure", `The coach valued players who arrived early, who listened carefully, and ${B}`, "who encouraged their teammates.", [why("encouraging their teammates.", "parallel"), why("to encourage their teammates.", "parallel"), why("their teammates were encouraged.", "parallel")], `Each item in the list is a "who" clause, so the last one must be too.`, "parallel-form"],
    ["structure", `The museum's guide explains both how the fossils were found and ${B}`, "why they matter to scientists.", [why("their importance to scientists.", "parallel-pair"), why("the reason scientists find them important.", "parallel-pair"), why("they matter to scientists.", "parallel-pair")], `"Both how … and" needs a matching question-word clause: "how the fossils were found" and "why they matter."`, "parallel-form"],
    ["structure", `The report recommended that the town repair the old dam, that it plant trees along the riverbank, and ${B}`, "that it build a new flood wall.", [why("building a new flood wall.", "parallel"), why("to build a new flood wall.", "parallel"), why("a new flood wall should be built.", "parallel")], `Each recommendation is a "that it …" clause, so the third must be one too.`, "parallel-form"],
    ["structure", `Ravi would rather spend the afternoon reading in the park than ${B}`, "sit in a crowded theater.", [why("sitting in a crowded theater.", "parallel-pair"), why("to sit in a crowded theater.", "parallel-pair"), why("a crowded theater.", "parallel-pair")], `"Would rather spend … than" takes the same plain verb form on both sides: "spend" and "sit."`, "parallel-form"],
    ["structure", `The farmers' new methods saved water, reduced the use of fertilizer, and ${B}`, "produced larger harvests.", [why("producing larger harvests.", "parallel"), why("the harvests were larger.", "parallel"), why("to produce larger harvests.", "parallel")], `The list's verbs are all in the past tense ("saved," "reduced"), so the last one must be "produced."`, "parallel-form"],
    ["structure", `Learning a new language requires patience as much as it requires ${B}`, "memory.", [why("remembering things.", "parallel-pair"), why("to remember.", "parallel-pair"), why("you must remember.", "parallel-pair")], `"Requires patience" and "requires memory": both objects are nouns.`, "parallel-form"],
    // word choice: the clue needs a second step (a reversal, an inference)
    ["word-choice", `The committee's response to the proposal was ${B}: it neither endorsed the plan nor rejected it, promising only to discuss it again next year.`, "noncommittal", ["dismissive", "enthusiastic", "hostile"], `Neither endorsing nor rejecting the plan is being noncommittal. A dismissive or hostile response would reject it, and an enthusiastic one would endorse it.`, "wc-precise"],
    ["word-choice", `The scientist's early results seemed to ${B} her theory, so she was disappointed when later experiments showed that the pattern had been caused by a faulty sensor.`, "confirm", ["undermine", "ignore", "replace"], `She was disappointed to learn the pattern was an error, so the early results must have seemed to confirm her theory. Had they seemed to undermine it, the news would have been a relief.`, "wc-precise"],
    ["word-choice", `Far from being ${B}, the new museum director spends most days walking the galleries and talking with visitors.`, "aloof", ["inexperienced", "impatient", "careless"], `"Far from being" means the opposite of what follows. Walking the galleries and talking with visitors is the opposite of being aloof (distant and unfriendly); it says nothing about experience, patience, or care.`, "wc-precise"],
    ["word-choice", `The new trail map is ${B}: it marks every fork, water source, and steep section along the route.`, "thorough", ["concise", "decorative", "tentative"], `Marking every fork, water source, and steep section is being thorough. A concise map would leave things out.`, "wc-precise"],
    ["word-choice", `Critics expected the renovation of the fictional Daventon Theater to be ${B}. Instead, the architects kept every original wall and added only a small glass entrance.`, "sweeping", ["faithful", "restrained", "minimal"], `"Instead" means the result was the opposite of the expectation. The result was restrained (every wall kept), so critics expected a sweeping change. The other choices describe what actually happened.`, "wc-precise"],
    ["word-choice", `Because the river's level can change by a meter in a single afternoon, the ferry schedule posted at the dock is only ${B}; captains adjust departure times as conditions require.`, "provisional", ["permanent", "mandatory", "decorative"], `A schedule that captains change as conditions require is provisional (temporary, open to change).`, "wc-precise"],
    ["word-choice", `The historian's account is notably ${B}: it weighs the evidence on both sides of the debate before cautiously favoring one.`, "balanced", ["partisan", "definitive", "sensational"], `Weighing both sides is balanced. Cautiously favoring one side is not partisan or definitive.`, "wc-precise"],
    ["word-choice", `The two scientists' conclusions are ${B}: although they studied different lakes, both found that the fish population fell soon after the water warmed.`, "consistent", ["contradictory", "unrelated", "premature"], `Both studies found the same pattern in different lakes, so the conclusions are consistent.`, "wc-precise"],
    ["word-choice", `The mayor's apology seemed ${B}: she repeated it at every meeting for a month and personally called each family that had been affected.`, "sincere", ["grudging", "perfunctory", "hollow"], `Repeating the apology and calling each family personally shows that it was meant: sincere. A perfunctory apology is made once, as a formality.`, "wc-precise"],
    ["word-choice", `Unlike her predecessor, who announced every decision at a press conference, the new director prefers to work ${B}, informing the public only once a plan is final.`, "discreetly", ["publicly", "hastily", "carelessly"], `"Unlike" sets her against announcing everything publicly; waiting until a plan is final is working discreetly.`, "wc-precise"],
    ["word-choice", `The bridge's design is ${B}: its simple shape hides a system of cables so precisely balanced that the deck barely moves in high winds.`, "understated", ["flimsy", "ornate", "old-fashioned"], `A simple surface that hides a precise system is understated. "Ornate" contradicts "simple," and a deck that barely moves isn't flimsy.`, "wc-precise"],
    ["word-choice", `The study's results were ${B}: the effect appeared in some schools but not in others, and the researchers could not explain the difference.`, "inconsistent", ["conclusive", "uniform", "fabricated"], `An effect that appears in some schools and not others, for no known reason, is inconsistent.`, "wc-precise"],
    ["word-choice", `The architect's plans for the library were ${B}; she revised them more than twenty times as the town's needs changed.`, "fluid", ["fixed", "secret", "lavish"], `Plans revised twenty times as needs changed were fluid (open to change), not fixed.`, "wc-precise"],
    ["word-choice", `Rather than ${B} the old factory, the town turned it into a market hall, keeping its brick walls and iron beams.`, "demolish", ["convert", "preserve", "repurpose"], `"Rather than" names what the town did not do. It did keep and reuse the building, so what it avoided was demolishing it; the other choices describe what it did.`, "wc-precise"],
    ["word-choice", `The scientist was ${B} about the new findings, noting that the sample was small and that the results had not yet been repeated.`, "circumspect", ["elated", "indifferent", "certain"], `Pointing to a small sample and unrepeated results is being circumspect (cautious). It is the opposite of certain or elated, and noting problems isn't indifference.`, "wc-precise"],
    ["word-choice", `The guide's directions were ${B}: "Turn left at the big tree" was no help in a forest full of big trees.`, "vague", ["precise", "lengthy", "rude"], `Directions that could point to any of many trees are vague.`, "wc-precise"],
  ];
  // Style: concise, but the next sentence depends on something the choice must say.
  const Q_STYLE_NEED = "Which choice completes the text most concisely while giving the information that the rest of the text depends on?";
  const STYLE_NEED = [
    [`The fictional Kestrel Island ferry ${B}. Because the island has no hospital, the evening crossing also carries any patients who need care on the mainland.`, "crosses twice a day, in the morning and in the evening", ["makes crossings", "makes two crossings each and every day, one in the morning and another one in the evening", "is a ferry that crosses twice daily, both in the morning and also in the evening"], "\"The evening crossing\" needs an evening crossing to have been mentioned"],
    [`Volunteers planted ${B} along the riverbank last spring. The willows have already grown taller than the volunteers who planted them.`, "willows and alders", ["trees", "a variety of different kinds of trees, including willows and alders,", "willow trees, which are trees, and also alders"], "\"The willows\" needs willows to have been mentioned"],
    [`The museum's new exhibit ${B}. Visitors can hear a recording of each one being played.`, "displays two hundred musical instruments", ["displays objects", "displays two hundred musical instruments, all of them instruments for making music", "puts on display, for visitors to see, two hundred musical instruments"], "\"Each one being played\" needs the objects to be instruments"],
    [`Last year the fictional town of Ashby ${B}. Since then, the number of people walking downtown on weekends has doubled.`, "closed Main Street to cars on weekends", ["made a change", "closed Main Street, its main street, to cars on weekends", "made the decision to close Main Street to cars on weekends, which it then did"], "the next sentence describes the effect of a specific change that must be named"],
    [`Halima ${B} every Sunday. The loaves are usually gone by Monday afternoon.`, "bakes bread", ["makes food", "bakes bread, a baked food,", "spends time engaged in the activity of baking bread"], "\"The loaves\" needs bread to have been mentioned"],
    [`The fictional Linden Reservoir ${B}. On hot days, the town limits how much water each household may use.`, "supplies the town's drinking water", ["is a body of water", "supplies the town's drinking water, which the town drinks,", "is the source from which the town obtains the water that it drinks"], "limits on household water make sense only if the reservoir supplies it"],
    [`In 1931, engineers ${B}. It was the first steel bridge in the region.`, "completed the Harlow Bridge", ["finished a project", "completed and finished the Harlow Bridge", "brought to completion the construction of the Harlow Bridge"], "\"It was the first steel bridge\" needs a bridge to have been mentioned"],
    [`The library's tool shelf ${B}. The most popular item, a ladder, has been borrowed more than three hundred times.`, "lends out about a hundred tools", ["has stuff", "lends out about a hundred tools, which can be borrowed,", "makes available for borrowing a collection of about a hundred different tools"], "\"has been borrowed\" needs the shelf to lend things out"],
    [`Biologist Arjun Castellan ${B}. He found that the voles are most active at dawn and dusk.`, "tracked the movements of fifty marsh voles", ["did research", "tracked the movements of fifty marsh voles, a kind of vole,", "carried out the tracking of the movements of fifty marsh voles"], "\"the voles\" needs voles to have been mentioned"],
    [`The bakery ${B}. By noon, both are usually sold out.`, "sells only two kinds of bread", ["sells bread", "sells only two kinds of bread, no more than two,", "sells bread in only two different varieties, or two kinds"], "\"both\" needs exactly two things to have been mentioned"],
    [`The fictional Merrow Point festival ${B}. Visitors who come for the second night often stay for the third.`, "lasts three nights", ["lasts a while", "lasts three nights, a total of three,", "goes on for a duration of three nights in length"], "\"the second night\" and \"the third\" need the number of nights"],
    [`The two research teams ${B}. The Eastgate team reported a rise in the lake's fish; the Southgate team, a decline.`, "studied the same lake", ["did studies", "studied the same lake, the one lake that they both studied,", "each separately conducted studies of one and the same lake"], "\"the lake's fish\" needs one lake that both teams studied"],
    [`The town council ${B}. Two of its five members voted against the budget.`, "approved the new budget", ["did something", "approved and passed the new budget", "gave its approval to the new budget by voting for it"], "\"voted against the budget\" needs the vote on the budget to have been mentioned"],
    [`Engineer Talia Rourke ${B}. The shields aim the light down at the street instead of into windows.`, "fitted each streetlight with a shield", ["solved the problem", "fitted each streetlight with a shield to shield it", "came up with the idea of fitting each streetlight with a shield of some kind"], "\"The shields\" needs shields to have been mentioned"],
    [`The fictional Ostrow Zoo ${B}. The pandas spend most of the day asleep in the trees.`, "recently added a family of red pandas", ["recently added some animals", "recently added a new family of red pandas that is new to the zoo", "recently made the addition of a family of red pandas to its collection of animals"], "\"The pandas\" needs pandas to have been mentioned"],
    [`Marisol's grandmother ${B}. Each note named a garment and the person it was made for.`, "kept a note about every garment she sewed", ["kept records", "kept a written note, which she wrote down, about every garment she sewed", "was in the habit of keeping a note about each and every garment she sewed"], "\"Each note\" needs notes to have been mentioned"],
    [`The trail ${B}. From the top of the ridge, hikers can see three lakes.`, "climbs a long ridge", ["goes up", "climbs upward up a long ridge", "makes its way in an upward direction along a long ridge"], "\"the top of the ridge\" needs a ridge to have been mentioned"],
    [`The orchestra ${B}. The earlier start time has drawn more families.`, "moved its concerts from 8:00 to 6:30 p.m.", ["changed its schedule", "moved its concerts earlier, from 8:00 to an earlier time of 6:30 p.m.", "made a change so that its concerts would begin at 6:30 p.m. rather than at 8:00"], "\"The earlier start time\" needs the change to an earlier start"],
    [`Ravi ${B}. The ones facing north grew more slowly.`, "planted twenty pine seedlings, half facing north and half facing south", ["planted some trees", "planted twenty pine seedlings, with half of them, or ten, facing north and half facing south", "did the planting of twenty pine seedlings, with half facing north and half facing south"], "\"The ones facing north\" needs the north-facing seedlings to have been mentioned"],
    [`The fictional Quillon Bridge ${B}. The ice that jammed against them in its first spring pushed two of them out of line.`, "rests on four stone supports in the river", ["is held up somehow", "rests on four stone supports, four in total, in the river", "has a total of four stone supports in the river on which it rests"], "\"them\" needs the supports to have been mentioned"],
    [`The school ${B}. Students who ride the early bus no longer wait outside in the dark.`, "moved its start time to 8:30", ["made changes", "moved its start time later, to 8:30, a later time", "made the decision that its start time would be moved to 8:30"], "the next sentence describes the effect of a later start, which must be stated"],
    [`The glassmakers ${B}. The green tint protected the medicines stored inside.`, "tinted their glass green with copper", ["changed their glass", "tinted their glass green, a green color, with copper", "made it their practice to tint their glass green by means of adding copper"], "\"The green tint\" needs a green tint to have been mentioned"],
  ];
  for (const [topic, text, key, wrongs] of HARD_WRITING_B) {
    if (!text.includes(B) || new Set([key].concat(wrongs.map(w => (w && w.__why ? w.v : w)))).size !== 4) throw new Error("hard writing item: bad entry " + text.slice(0, 60));
  }
  for (const [text, key, wrongs] of STYLE_NEED) if (!text.includes(B) || new Set([key].concat(wrongs)).size !== 4) throw new Error("style item: bad entry " + text.slice(0, 60));
  const Q_FOR = { punctuation: Q_CONVENTIONS, structure: Q_CONVENTIONS, "word-choice": Q_PRECISE };
  const HARD_WRITING_EASY = new Set([`The fictional Harlow Library celebrated ${B} hundredth birthday with a free concert in the reading room.`]);
  const HARD_WRITING_BEFORE = new Map([
    [`The fictional Harlow Library celebrated ${B} hundredth birthday with a free concert in the reading room.`, ["it's", "its'", "their"]],
  ]);
  let hardWritingNext = 0;
  function genHardWritingB() {
    if (hardWritingNext < HARD_WRITING_B.length) {
      const [topic, text, key, wrongs, e, hint] = HARD_WRITING_B[hardWritingNext++];
      const q = makeQ(Q_FOR[topic], key, wrongs, e, topic);
      q.passage = text;
      // 2026-11 repetition audit (F3): the wrong choices this question had in the
      // live bank, by position, so the build renames its ID (see makeQ's _before).
      const was = HARD_WRITING_BEFORE.get(text);
      if (was) {
        const now = wrongs.map(w => (w && w.__why ? w.v : w));
        q._before = { options: q.options.map(o => (o === key ? key : was[now.indexOf(o)])) };
      }
      // Review 2026-11-20 (D3): its / it's / their / they're is one recognition step.
      return tag(q, HARD_WRITING_EASY.has(text) ? "easy" : "hard", hint);
    }
    const k = hardWritingNext++ - HARD_WRITING_B.length;
    if (k >= STYLE_NEED.length) return null;
    const [text, key, [vague, ...wordy], need] = STYLE_NEED[k];
    const q = makeQ(Q_STYLE_NEED, key, [why(vague, "missing-info"), ...wordy.map(w => why(w, "wordy"))],
      `This choice is short and still says what the next sentence relies on: ${need}. The shortest choice leaves that out, and the others repeat themselves or pad the sentence.`, "style");
    q.passage = text;
    return tag(q, "hard", "concise");
  }

  // ── Hard synthesis: a goal with two parts ──
  // Notes on two fictional studies of one subject. Each goal asks for two things
  // (a difference and the dates; a finding and its method …); every wrong choice
  // is accurate and does one of them, or the right thing for the other study.
  // sites are whole phrases ("in the fictional Hollin Valley"), so each reads right after "studied …".
  const SYN_SUBJECTS = [
    { subj: "the nesting habits of the Ashby finch, a fictional songbird", sites: ["in the fictional Hollin Valley", "in the fictional Velden Hills"], f: ["the finches nested mainly in hedges", "the finches nested mainly in old stone walls"], m: ["counted nests by hand", "set up motion-triggered cameras"] },
    { subj: "where honeybees forage", sites: ["in the northern part of the fictional Asker Plains", "in the southern part of the fictional Asker Plains"], f: ["the bees visited clover more than any other plant", "the bees visited sunflowers more than any other plant"], m: ["studied the pollen the bees carried home", "filmed the bees at the entrances to their hives"] },
    { subj: "how much sleep teenagers get", sites: ["in the eastern half of the fictional town of Harrowgate", "in the western half of the fictional town of Harrowgate"], f: ["most teenagers slept fewer than eight hours on school nights", "most teenagers slept at least eight hours on school nights"], m: ["asked teenagers to keep sleep diaries", "gave teenagers wrist monitors to wear at night"] },
    { subj: "noise levels", sites: ["in Harbor Park in the fictional city of Port Elsby", "in Fern Hill Park in the fictional city of Port Elsby"], f: ["the park was quietest in the early morning", "the park was quietest in the late evening"], m: ["took readings with a handheld sound meter", "left recording stations in place for a month"] },
    { subj: "what shore crabs eat", sites: ["in the rocky coves of the fictional island of Tarne", "on the sandy beaches of the fictional island of Tarne"], f: ["the crabs ate mostly snails", "the crabs ate mostly seaweed"], m: ["watched the crabs with underwater cameras", "offered the crabs different foods in tanks"] },
    { subj: "how middle school students read", sites: ["at Eastgate School in the fictional Mirren district", "at Southgate School in the fictional Mirren district"], f: ["students read more on paper than on screens", "students read more on screens than on paper"], m: ["surveyed the students", "studied the school library's lending records"] },
    { subj: "the age of the fictional settlement at Corran Ridge", sites: ["in the settlement's eastern houses", "in the settlement's western houses"], f: ["the settlement was founded around the year 900", "the settlement was founded around the year 1100"], m: ["compared the styles of pottery found there", "counted the tree rings in the oldest timbers"] },
    { subj: "rainfall", sites: ["in the upper part of the fictional Hollin Valley", "in the lower part of the fictional Hollin Valley"], f: ["rainfall had fallen over fifty years", "rainfall had stayed about the same over fifty years"], m: ["studied farmers' handwritten records", "studied data from weather stations"] },
  ];
  function genHardSynthesis() {
    const S = choose(SYN_SUBJECTS);
    const [a, b] = shuf([0, 1]);
    const L1 = choose(LAST), L2 = choose(LAST.filter(x => x !== L1));
    const F1 = choose(FIRST), R = [F1 + " " + L1, choose(FIRST.filter(x => x !== F1)) + " " + L2];
    const y1 = ri(1990, 2008), y2 = y1 + ri(4, 12);
    const Y = [y1, y2], site = [S.sites[a], S.sites[b]], f = [S.f[a], S.f[b]], m = [S.m[a], S.m[b]];
    const last = [L1, L2];
    const notes = [
      `In ${Y[0]}, researcher ${R[0]} studied ${S.subj} ${site[0]}.`,
      `${last[0]} ${m[0]}.`,
      `${last[0]} found that ${f[0]}.`,
      `In ${Y[1]}, researcher ${R[1]} studied the same subject ${site[1]}.`,
      `${last[1]} ${m[1]}.`,
      `${last[1]} found that ${f[1]}.`,
    ];
    const goal = choose(["dates", "method", "places", "introduce"]);
    let text, key, wrongs, e;
    if (goal === "dates") {
      text = "emphasize a difference between the two studies' findings and indicate when each study was done";
      key = `In ${Y[0]}, ${last[0]} found that ${f[0]}; in ${Y[1]}, ${last[1]} found that ${f[1]}.`;
      wrongs = [why(`${last[0]} found that ${f[0]}, while ${last[1]} found that ${f[1]}.`, "syn-part"), why(`${last[0]}'s study was done in ${Y[0]}, and ${last[1]}'s was done in ${Y[1]}.`, "syn-part"), why(`In ${Y[0]}, ${last[0]} ${m[0]} and found that ${f[0]}; in ${Y[1]}, ${last[1]} ${m[1]}.`, "syn-part")];
      // 2026-10 re-audit 3: one wrong choice is as long as the key (dates, methods
      // and one finding), so "pick the longest" no longer works.
      e = "The goal has two parts: contrast the findings and give the dates. Only this choice does both; the others give the findings without dates, the dates without findings, or the dates and methods with only one study's finding.";
    } else if (goal === "method") {
      text = `present ${last[1]}'s finding and explain how it was reached`;
      key = `${last[1]} ${m[1]} and found that ${f[1]}.`;
      wrongs = [why(`In ${Y[1]}, ${Y[1] - Y[0]} years after ${last[0]}'s study, ${last[1]} studied ${S.subj} ${site[1]} and found that ${f[1]}.`, "syn-part"), why(`${last[1]} ${m[1]} ${site[1]}.`, "syn-part"), why(`${last[0]} ${m[0]} and found that ${f[0]}.`, "syn-part")];
      e = `The goal asks for ${last[1]}'s finding and method together. One choice gives the finding with the date and place but not how it was reached, one gives only the method, and one describes the other study.`;
    } else if (goal === "places") {
      text = "contrast the two studies' methods while noting where each study was done";
      key = `${last[0]} ${m[0]} ${site[0]}, whereas ${last[1]} ${m[1]} ${site[1]}.`;
      wrongs = [why(`${last[0]} ${m[0]}, whereas ${last[1]} ${m[1]}.`, "syn-part"), why(`${last[0]} worked ${site[0]}, and ${last[1]} worked ${site[1]}.`, "syn-part"), why(`${last[0]} found ${site[0]} that ${f[0]}, whereas ${last[1]} found ${site[1]} that ${f[1]}.`, "syn-part")];
      e = "The goal asks for the methods and the places. Only this choice gives both for each study; one choice contrasts the findings instead of the methods.";
    } else {
      text = `introduce ${last[0]}'s study to an audience unfamiliar with it, including its finding`;
      key = `In a ${Y[0]} study of ${S.subj} ${site[0]}, researcher ${R[0]} found that ${f[0]}.`;
      wrongs = [why(`${last[0]} found that ${f[0]}.`, "syn-part"), why(`In ${Y[0]}, researcher ${R[0]} studied ${S.subj} ${site[0]}.`, "syn-part"), why(`In a ${Y[1]} study of the same subject ${site[1]}, researcher ${R[1]} found that ${f[1]}.`, "syn-part")];
      e = `An unfamiliar audience needs to know what the study was, and the goal also asks for its finding. One choice gives the finding with no introduction, one introduces the study without its finding, and one is about ${last[1]}'s study.`;
    }
    const q = makeQ(`The student wants to ${text}. Which choice most effectively uses relevant information from the notes to accomplish this goal?`, key, wrongs, e, "synthesis");
    q.passage = "While researching a topic, a student has taken the following notes:\n• " + notes.join("\n• ");
    return tag(q, "hard", "synthesis");
  }

  // ════════════════════════════════════════════════════════════
  // MATH
  // ════════════════════════════════════════════════════════════
  // Hard percentages: each answer is computed; each wrong choice is a known slip.
  const money = (x) => "$" + (Number.isInteger(x) ? String(x) : x.toFixed(2));
  function genHardPercent() {
    const kind = ri(0, 3);
    if (kind === 0) {
      // Up a%, then down b%: not the same as a single (a − b)% change.
      const P = choose([40, 50, 60, 80, 100, 120, 150, 200, 250, 400]), a = choose([10, 20, 25, 30, 40, 50]), b = choose([10, 20, 25, 30, 40, 50]);
      const fin = dec(P * (1 + a / 100) * (1 - b / 100));
      if (Math.abs(Math.round(fin * 100) - fin * 100) > 1e-6) return null;
      const naive = dec(P * (1 + (a - b) / 100));
      if (naive === fin) return null;
      const q = makeQ(`The price of a jacket was $${P}. The price was increased by ${a}%, and then the new price was decreased by ${b}%. What is the final price of the jacket?`,
        money(fin), [why(money(naive), "pct-net"), money(dec(P * (1 + a / 100))), money(dec(P * (1 - b / 100)))],
        `After the increase: $${P} × ${dec(1 + a / 100)} = ${money(dec(P * (1 + a / 100)))}. After the decrease: ${money(dec(P * (1 + a / 100)))} × ${dec(1 - b / 100)} = ${money(fin)}. The ${b}% is taken of the new, larger price, so the two changes don't simply ${a === b ? "cancel out" : "combine into a single " + Math.abs(a - b) + "% " + (a > b ? "increase" : "decrease")}.`, "percentages");
      return tag(q, "hard", "pct-change");
    }
    if (kind === 1) {
      // Reverse percent: the price after a discount is given.
      const orig = choose([40, 60, 80, 120, 150, 200, 240, 300]), r = choose([10, 15, 20, 25, 30, 40]);
      const sale = dec(orig * (1 - r / 100));
      if (Math.abs(Math.round(sale * 100) - sale * 100) > 1e-6) return null;
      const q = makeQ(`After a ${r}% discount, a bicycle costs ${money(sale)}. What was the price of the bicycle before the discount?`,
        money(orig), [why(money(dec(sale * (1 + r / 100))), "pct-reverse"), why(money(dec(sale + r)), "pct-add-pct"), money(dec(sale / (r / 100)))],
        `The sale price is ${100 - r}% of the original: ${dec((100 - r) / 100)} × original = ${money(sale)}, so the original = ${money(sale)} ÷ ${dec((100 - r) / 100)} = ${money(orig)}. Adding ${r}% of the sale price instead gives too little, because the discount was ${r}% of the larger, original price.`, "percentages");
      return tag(q, "hard", "pct-whole");
    }
    if (kind === 2) {
      // A percent of a percent.
      const a = choose([20, 30, 40, 50, 60, 80]), b = choose([10, 20, 25, 50]);
      const ans = dec(a * b / 100);
      const club = choose([["students at a school play a sport", "of those students play soccer", "of all the students at the school play soccer"],
        ["members of a library check out books online", "of those members also use the library's music service", "of all the members check out books online and also use the music service"],
        ["visitors to a park come on weekends", "of the weekend visitors bring a bicycle", "of all the visitors are weekend visitors who bring a bicycle"]]);
      const stem = (ask) => `In a fictional town, ${a}% of the ${club[0]}, and ${b}% ${club[1]}. What percent ${ask}?`;
      const q = makeQ(stem(club[2]),
        ans + "%", [why(a + b + "%", "pct-add-shares"), a + "%", b + "%", dec(a * b / 10) + "%"],
        `${b}% of ${a}% is ${dec(b / 100)} × ${a}% = ${ans}%. The percents are multiplied, not added, because the ${b}% is a share of the smaller group.`, "percentages");
      // 2026-10 re-audit 4: "What percent of all the members use the music
      // service?" left out members who don't check out books online, so it had
      // no single answer. The old question is kept so saved progress follows it.
      if (club[0] === "members of a library check out books online") q._before = Object.assign({}, q._before, { question: stem("of all the members use the music service") });
      // One multiplication: medium (2026-10 re-audit; was hard).
      return tag(q, "medium", "pct-of");
    }
    // Down r%, then the percent increase that returns to the start.
    const r = choose([20, 25, 50, 60, 75, 80]);
    const up = dec(100 * r / (100 - r));
    if (!Number.isInteger(up)) return null;
    const q = makeQ(`The number of visitors to a fictional museum fell by ${r}% from one year to the next. By what percent must the number of visitors increase to return to the original number?`,
      up + "%", [why(r + "%", "pct-return"), dec(r / 2) + "%", (100 - r) + "%", 2 * r + "%", r + 10 + "%"],
      `If the original number is 100, it fell to ${100 - r}. Getting back to 100 needs an increase of ${r}, which is ${r} ÷ ${100 - r} = ${up}% of ${100 - r}. The increase is measured from the smaller number, so it is more than ${r}%.`, "percentages");
    return tag(q, "hard", "pct-change");
  }

  return { genNegativeWordChoice, genAlongWith, genConcise, genConcession, genFictionalAnimal, genHardAgreement, genHardWordChoice, genHardRedundancy,
    genStudyPassage, genWordInContext, genCriticTone, genArgumentMainIdea, genHardPercent, STUDY_JOBS, WIC, FIRST, LAST,
    genStudyPassageB, genShortText, genWordInContextB, STUDY_JOBS_B, SHORT_TEXTS, WIC_B,
    genHardReading, genHardWritingB, genHardSynthesis, HARD_READING, HARD_WRITING_B, STYLE_NEED };
};
