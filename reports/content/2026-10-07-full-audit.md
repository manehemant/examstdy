# SATPrep question bank: full content audit, 2026-10-07

Rollout item "Question quality audit" (scheduled Oct 12 to Nov 30, 2026). Reviewer: satprep-content-reviewer. Scope: the whole bank, `data/v3/reading.json`, `writing.json` and `math.json` (75,528 items), release currently on the `phase-4c` working tree. No application code or data was changed.

## Verdict: FAIL

The bank is not fit for paid users as it stands.

- **Critical faults, measured in the sample:** 2.4% (15 of 620 items; 95% Wilson interval 1.5% to 4.0%). Weighted to the bank: 4.0% (1.8% to 6.2%). The target is under 1%.
- **Critical faults, counted by script over the whole bank:** at least 2,445 items (3.2%). These are wrong keys, two defensible answers, or no correct answer. Writing has 1,712 (5.9%), reading 723 (2.5%) and math 10 (0.06%).
- **Reading content:** 61% of reading items (17,557 of 28,729) come from two templates. Those templates invent false history about real words and customs, or produce incoherent passages, ungrammatical keys and give-away answers.
- **Difficulty:** No item is above PSAT/NMSQT level. A third of "hard" items (58 of 169 in the sample) are one-step recognition tasks.
- **Math is close to ready.** In the sample, 1 of 292 items had a critical fault. The independent recompute checked 12,633 math keys and found 9 real key faults (two correct answers). Most math flags are difficulty tags or untagged items, not wrong content.

Nearly all faults are template faults, so the fix is in the generators, not item by item. Fix the 16 template faults in the fix list, regenerate, re-run the audit scripts, and then review the launch subset.

---

## Scope

**Files:** `data/v3/reading.json` (28,729 items), `data/v3/writing.json` (29,054) and `data/v3/math.json` (17,745). I read the generators where a fault looked systematic: `build-bank.js` (reading shapes A, B and C; writing templates; math templates), `build-phase2c.js` (cross-text) and `coach.js` (hints and rationales).

**Layer 1: whole-bank automated checks** covered all 75,528 items:
- `node tests/validate-bank.js`: ALL CHECKS PASSED. It found 0 structural failures, 2,763 math items recomputed across 30 templates with 0 wrong, and 5,207 figure answers recomputed with 0 wrong.
- New scripts, all read-only:
  - `tests/audit-math-recompute.js` recomputes math keys from the stem text alone, with 88 solvers and an independent expression parser. It recomputed 12,633 of 17,745 math items (71%).
  - `tests/audit-bank.js` checks duplicates, difficulty mix, key position, equivalent choices, giveaway cues, hint leaks, rationales on the keyed choice, explanation-states-key, text lint and the reading-shape faults.
  - `tests/audit-templates.js` and `tests/audit-wordchoice.js` count the template faults found in the human review.
  - `tests/audit-clean-pool.js` sizes the pool with no detected fault.
- The existing checks `tests/qe-direction-check.js` and `tests/equiv-choices-check.js` were re-run.

**Layer 2: human-style review of a stratified random sample.**
- **Method:**
  - Strata are section × topic × difficulty: 120 cells, including the untagged "(none)" cells.
  - Each cell gets min(4, cell size) items, and the rest is shared in proportion to cell size.
  - Draw: mulberry32 with **seed 20261007**, Fisher-Yates over the sorted ids. The sampler is `tests/audit-sample.js draw`.
  - Five cells hold fewer than 4 items, and all of their items were taken.
  - The largest cells got 12 to 15 items.
- **Sample size:** 620 items.

| Section | easy | medium | hard | (none) | Total |
|---|---|---|---|---|---|
| Reading | 57 | 59 | 57 | – | 173 |
| Writing | 25 | 79 | 31 | 20 | 155 |
| Math | 80 | 86 | 81 | 45 | 292 |
| **Total** | 162 | 224 | 169 | 65 | **620** |

**Review of each sampled item:**
- **Two blind solves**, with no key shown and the choices in a different shuffled order each time. Pass 2 also visited the items in a different random order.
  - Pass 1 agreed with the stored key on 615 of 620 items, and pass 2 on 614 of 620.
  - Every disagreement was a faulty item, not a solving slip.
- **Math:** each item was also recomputed by script.
- **Then a full review** of the choices, rationales, explanation, hint, wording, figure, skill tag, toughness 1 to 5 and test level.

Limitations are listed under "Not checked".

**Also reviewed in full:** all 109 untagged "(none)" items (34 writing, 75 math), because the sample showed the only wrong key in this group.

---

## Scorecards

**File:** `reports/content/2026-10-07-full-audit.scorecards.jsonl` (620 lines). Generator: `tests/audit-scorecards.js`. Each line has `id`, `key`, `distractors`, `explanation`, `wording`, `toughness`, `test`, `skill`, `verdict` and `note`, plus `blind1`, `blind2`, `recompute` and `spot_check`.

| Section | Pass | Flag | Fail | Total |
|---|---|---|---|---|
| Reading | 66 | 102 | 5 | 173 |
| Writing | 107 | 39 | 9 | 155 |
| Math | 245 | 46 | 1 | 292 |
| **Total** | **418** | **187** | **15** | 620 |

Verdict rule: **fail** means at least one critical fault. **Flag** means at least one major fault, including a difficulty tag two or more steps away from the reviewer's toughness. **Pass** means minor faults at most.

**Toughness (1 to 5) and test level.** The rubric is 1 = one-step recall, 2 = routine two-step, 3 = multi-step (PSAT/NMSQT medium-hard), 4 = SAT hard, 5 = SAT hardest.

| Test | Toughness 1 | 2 | 3 | 4 | 5 | Pass | Flag | Fail |
|---|---|---|---|---|---|---|---|---|
| PSAT 8/9 | 378 | 176 | – | – | – | 360 | 179 | 15 |
| PSAT/NMSQT | – | – | 66 | – | – | 58 | 8 | 0 |
| SAT | – | – | – | 0 | 0 | – | – | – |

Mean reviewer toughness by stored tag:

| Section | easy | medium | hard | (none) |
|---|---|---|---|---|
| Math | 1.15 | 1.37 | 2.43 | 1.38 |
| Reading | 1.74 | 1.46 | **1.39** | – |
| Writing | 1.00 | 1.22 | 1.52 | 1.35 |

- Reading "hard" items are on average *easier* than reading "easy" ones. Reading tags are thirds of a surface score (passage length, choice length, word overlap; `readingDifficultyScore` in `build-bank.js`), not difficulty.
- Of the hard-tagged sample items, 126 of 169 (75%) are toughness 1 or 2.
- **No live response data exists yet**, so there is no IRT difficulty to compare with. Once there is, report the gap between IRT b and these ranks per template.

---

## Human spot check

Seed 20261007, applied to the 418 passed items in sample order. That gives 9 items (2%):

`md512c401ea`, `me675c7d1a1`, `m4c89515788`, `mc7cb583953`, `w75e3cf97db`, `me76800777d`, `mefcfccb05a`, `mad5c6f2da2`, `w8cde8747d7`

They are also listed in `reports/content/queue.md` and `reports/content/2026-10-07-full-audit.spotcheck.json`.

**Measured miss rate from earlier human checks: none exists.** This is the first audit. The 9 items above start the measurement. Because 7 of the 9 are math, also spot-check about 10 reading and writing passes by hand. Reading and writing is where judgment matters most.

---

## Error rates

**Sample rates.** Weighted figures are weighted to the bank by cell size, with a stratified normal-approximation 95% interval. That approximation understates the interval when a cell has no faults, which is why math shows 0.0% weighted.

| Rate | All | Reading | Writing | Math |
|---|---|---|---|---|
| **Critical** (wrong key, two defensible answers or no correct answer) | **15/620 = 2.4%** (Wilson 1.5–4.0%); weighted 4.0% (1.8–6.2%) | 5/173 = 2.9% (1.2–6.6%) | 9/155 = 5.8% (3.1–10.7%) | 1/292 = 0.3% (0.1–1.9%) |
| **Content fault** (critical, or major in key, choices, wording or explanation; excludes difficulty tags) | 90/620 = 14.5% (12.0–17.5%); weighted 23.5% (20.1–27.0%) | 71/173 = 41.0% (34.0–48.5%) | 18/155 = 11.6% (7.5–17.6%) | 1/292 = 0.3% (0.1–1.9%) |
| **Any fault** (flag or fail) | 202/620 = 32.6% (29.0–36.4%); weighted 32.2% (29.2–35.3%) | 61.8% | 31.0% | 16.1% (all but 1 are tags or untagged items) |

**Whole-bank critical counts (measured by script, a lower bound):**

| Fault | Items |
|---|---|
| Negative word-choice key does not fit its sentence | 1,336 |
| Shape C "completely modern invention" distractor arguably true | 541 |
| Concise-verb template key ungrammatical | 373 |
| Shape A vocabulary distractor is a paraphrase of the key | 182 |
| x² − k = 0 with two correct choices | 9 |
| Single items | 4 |
| **Total** | **2,445 (3.2%)** |

The critical rates are writing 5.9%, reading 2.5% and math 0.06%. They agree with the sample rates. The word-choice count uses my judgment table in `tests/audit-wordchoice.js`. A more lenient reading of five borderline pairs gives about 1,208 items.

---

## Faults

Severity: **critical** = wrong key, two defensible answers, or no correct answer. **Major** = visible to a student or parent, or a difficulty tag two or more steps wrong. **Minor** = polish. Whole-bank id lists are in `reports/content/2026-10-07-template-counts.json` and `reports/content/2026-10-07-bank-checks.json`.

### Critical

1. **Negative word-choice frames paired with unrelated word sets.**
   - Template fault: 1,336 of 2,161 items in that template.
   - Generator: `build-bank.js` `G.word_choice[1]`. Four frames are drawn independently of 15 word sets.
   - Examples:
     - w5bc584d178: "The lecture was so ___ that even the most attentive students grew drowsy" is keyed **belligerent**.
     - w9bbe6a5534: "Critics called the melody ___ and quickly lost interest" is keyed **arduous**, while "simple" fits better.
     - w3174cbfcee: "disappointingly ___" is keyed belligerent.
     - wd5d5ce92fd: drowsy lecture keyed **frivolous**.
   - Both blind solves disagreed with these keys. The explanation ("signals a negative judgment; only X fits that tone") is wrong for these items.
   - **Fix:** attach each word list to the frames it fits. Only monotonous and tedious fit the drowsy frame. Belligerent, abrasive, callous and obstinate fit only the "manner made the meeting uncomfortable" frame. Then regenerate.

2. **Shape C main idea (reading).**
   - Template fault: 541 items critical, plus 1,067 more Shape C main-idea items that are major.
   - The distractor "X is a completely modern invention" is arguably true when the passage dates X to "the early twentieth century", "the years following the Industrial Revolution", the 19th century, or the early telegraph or postal era.
   - The keyed main idea, "the original reason behind many long-running customs is often forgotten", generalizes from one custom.
   - Examples: r56635706cf ("disaster" … early twentieth century), r2b18ef87e8, r61232ee417.
   - **Fix:** retire Shape C. See major fault 2.

3. **Concise nominalization template keys an ungrammatical sentence.**
   - Template fault: 373 items. Generator: `build-bank.js` around line 1975.
   - "Carla **analyzed** the map needed revisions" (wf95e6acfd0) and "Jaya **recommended** the algorithm needed revisions" (w236e735284). No choice is correct.
   - 194 more items have ungrammatical distractors ("made a discovery about that …").
   - **Fix:** remove "analyzed" and "recommended", or give each verb its own frame. Make the wordy distractors grammatical.

4. **Shape A vocabulary: distractor paraphrases the key.**
   - Template fault: 182 items critical (diffusion pattern vs adoption curve, ripple effect vs spillover effect, slow burn vs quiet revolution), plus 163 major with overlapping definitions.
   - Example: r34b2239056, where "diffusion pattern" is keyed and "the pattern by which a new practice spreads through a population over time" is a distractor.
   - **Fix:** never draw these pairs together. See major fault 1.

5. **x² − k = 0: two correct choices.**
   - Template fault: 9 items. Generator: `build-bank.js` `G.quadratics[0]`.
   - When q = −p, the "opposite roots" distractor `x = 1 or x = -1` is the same set as the key `x = -1 or x = 1`. Another choice repeats a root ("x = -1 or x = -1").
   - Ids: m4cd8cf1f8b, m5fcd7aebab, mf3fa7a31c3, mafbc8cb113, mfd864abaad, m7a4b6f094b, m7fba311190, m964503e2d5, m9f374a2550.
   - A related major fault: 5 more items have two equal *wrong* root sets (mf6a2d3bbb3, m3ea7aa0727, m33e8c4ef32, m05d3ec9578, mf295da4149).
   - **Fix:** reject p + q = 0 and p + q = −1, or dedupe choices by solution set.

6. **Single items:**
   - **wabdd22777c:** "Each of the students, along with their teacher, ___ prepared." The key **"are" is wrong**, and its own explanation says so. "is", "has" and "was" are all grammatical. Rewrite with exactly one correct form.
   - **m7aaa16cd1c:** both (0, −1) and (1, 2) lie on y = 3x − 1, so two answers are correct. Change (1, 2) to (1, 3).
   - **w5bb3a34ae7:** "Everyone should bring ___ own lunch." "his or her" (key) and "their" are both accepted Standard English, as the explanation concedes. The hint is a subject-verb hint. Rewrite or drop.
   - **w37ebbbe0d8:** the key "methodologically fragile" makes "The study's methodology was methodologically fragile" redundant, and "somewhat flimsy" is defensible. Re-key with a different word, for example "unsound".

### Major

1. **Shape A reading passages ("X, once …, has undergone a notable change").**
   - Template fault: 13,073 items, 45% of reading. Generator: `build-bank.js` `genShapeA`. Each fault below is counted separately.
   - Main idea, 3,385 items:
     - The key is ungrammatical: "…producing effects such as *it started to influence fields* and *media coverage expanded*…".
     - The key is the longest choice by more than 30% in 99.9% of main-idea items.
     - The distractors are absurd ("is no longer discussed or used by anyone").
     - Toughness 1, but about a third are tagged hard.
   - Vocabulary, 3,386 items: the passage defines the term in its last clause and the key copies it word for word. This is matching, not words in context. The skill tag should be detail, and toughness is 1.
   - Purpose, 3,747 items: one fixed key, "name and define the pattern the passage has just described", with the same three distractors in every item.
   - Inference, 2,555 items: one fixed key, "is now viewed very differently than it once was".
   - 1,321 passages name a term that contradicts the story they tell, such as a growth story labelled a "market correction" or a "long tail".
   - Real subjects get false or nonsensical histories:
     - "The printing press, once dismissed by most experts, has undergone a notable change over the past fifty years"
     - "The smartphone, once restricted mostly to rural areas"
     - "The gray wolf … schools began offering formal instruction in it"
   - 226 items call **sign language "a minor hobby"** whose "costs continued to fall as scale increased". This is an inclusion problem for Deaf and hard-of-hearing students.
   - 631 items say 'a "adoption curve"' (minor).
   - **Fix:** retire Shape A, or rebuild it with fictional subjects, terms chosen from the events, varied question targets and definitions not stated in the passage.

2. **Shape C passages ("X began, most historians agree, in …").**
   - Template fault: 4,484 items, 16% of reading. Generator: `genShapeC`.
   - The template presents **invented origins of real words and customs as historical consensus**. Examples:
     - "The doorbell began … in seventeenth-century England, it started out as a superstition"
     - "The tradition of New Year's resolutions began … in ancient Rome, sailors needed a reliable way to communicate across distance"
     - "The word 'salary' began … in the nineteenth century, it started as a joke"
   - Students will learn false facts from a paid product.
   - In 918 items the vocabulary slot makes the passage contradict itself: "The reasoning behind it slowly became **apparent**, though the habit remained", and "the original purpose had turned **enduring**", followed by "few could explain why".
   - All 1,608 main-idea items over-generalize. See critical fault 2.
   - **Fix:** retire Shape C, or use fictional customs and only "faded" words (obscure, elusive, nebulous, tenuous).

3. **Exact duplicate items.**
   - Writing: 9,502 redundant copies (29,054 items, only 19,552 distinct). Math: 4,018 copies (13,727 distinct). Reading: none. Groups run up to 24 items (writing) and 29 items (math). These are the same passage, stem and choices with only the order shuffled.
   - Examples:
     - grammar/hard is **24 items with one prompt** ("To ___ should the letter be sent?").
     - word-choice/hard is 144 items with 6 distinct contents.
     - style/easy is 120 items with 19.
     - grammar/easy is 1,074 items with 139 distinct.
     - punctuation/easy is 632 items with 86 distinct.
   - This confirms and measures the backlog item "Writing has few distinct Easy/Hard prompts". Writing has 2,579 easy items but only 952 distinct contents, and the older easy templates (grammar, punctuation, style) have 244 distinct contents across 1,826 items.
   - **Fix:** dedupe by passage, stem and option set. Then generate new easy and hard writing content (Phase 4b).

4. **Difficulty tags.**
   - Reading tags are thirds of a surface heuristic, not difficulty (see Scorecards).
   - Writing is 82% medium (23,705 of 29,054). Structure and word-choice have no easy items, and grammar has 24 hard items, all one prompt.
   - 109 items have no tag (34 writing, 75 math). These include the wrong-key item wabdd22777c.
   - In the sample, 58 of 169 hard items (34%) are toughness 1.
   - **Fix:** re-tag from the toughness rubric now and from IRT once data exists. Tag or remove the 109.

5. **Writing parallel-structure hint shows a geometry hint.**
   - Template fault: 613 items. The hint code `parallel` is shared, so students see "Where a line crosses parallel lines, the acute angles are all equal…" (for example w7c5fb8841e).
   - **Fix:** add a separate writing hint code.

6. **Writing nonsense from slot-filling:**
   - 579 items put people on a shelf: "The memo, along with the coaches, ___ on the shelf".
   - 282 items have people "write" a costume, sketch, prototype or photograph ("Kai wrote the costume").
   - 24 items say "based on unanimous criteria".
   - **Fix:** bind the nouns to the frames they fit.

7. **Concession keyed with "In contrast" or "On the other hand".**
   - Template fault: 260 items. Example: w6b63b6d8f6, "Gideon studied for hours. ___, she still felt unprepared". "Nevertheless" is not offered.
   - **Fix:** use concession words in concession frames.

8. **Cross-text (phase 2C):**
   - 99 passages and 68 distractors use a time scope with "elsewhere" or "anywhere else" ("explains the dimming during the first half of each year, but elsewhere…").
   - 70 "would most likely agree that" items have a key that is the only lowercase choice. That is a give-away.
   - 77 have agreement errors, such as "large dark spots … explains" and "drier summers is the real cause" (minor).
   - **Fix:** in `build-phase2c.js` `genCrossText`, use "at other times" for time scopes, give all choices the same casing, and inflect the verb.

9. **Evidence-text hypothesis items.**
   - Template fault: 880 items. The support or weaken key restates the hypothesis, or its mirror, word for word. Toughness is 1 even when tagged hard.
   - 109 distractors are also ungrammatical ("…practiced in several short sessions than…", minor).
   - **Fix:** make findings test the hypothesis indirectly, and add the missing comparative.

10. **Shape B "embarrassed" inference.**
    - Template fault: 106 items. The key "is able to laugh at the situation" has no support in a passage without laughing or joking (for example rde41e5890a).
    - **Fix:** draw the inference from the sentences actually used.

11. **Quantitative evidence "catching up".**
    - Backlog item: **78 confirmed** by `tests/qe-direction-check.js`. The entity said to be catching up got worse, and the gap closed because the leader declined. Examples: rd5407ac86e and ra53d7b1757 (in the sample).
    - **Fix:** generate data where the trailing entity improves.

12. **Exponent equal wrong choices.**
    - Backlog item: **3 confirmed** (md687e0eae3, m31919007d4, m6cdb468e50). 4^8 = 2^16 and 4^9 = 2^18. This happens whenever (m − 2)(n − 2) = 4 with base 2. No other bank items have this, per two independent equivalence checks.
    - **Fix:** dedupe choices by value.

13. **Plain-text fraction division.**
    - Template fault: 34 items. "2/9 ÷ 2/3" is shown as plain text and, read left to right, gives 1/27, not the keyed 1/3 (for example me19a521131). The question text is not typeset; only typed answers get stacked fractions.
    - **Fix:** render stacked fractions or add parentheses.

14. **Single items:**
    - w469b1930d2: the choices are fragments, and the key drops content and changes "unfavorable" to "bad".
    - w3868a08b6d: a "conventions of Standard English" stem on a topic-sentence item.
    - Untagged items use topic-level hints that do not match the item (for example the "Distribute first" hint on √(x + 4) = 6).

### Minor

- 1,201 math items show exponents as a raw caret ("7^10", and 250 with "2^-3"). Others use superscripts. Render the caret as a superscript.
- 114 ratios are not in lowest terms ("4 : 2").
- 9 stems contain "x/7 + 0".
- 6 choices say "increases by 1 centimeters".
- 24 items say "a 1888 novel" instead of "an 1888".
- 631 items say 'a "adoption curve"'.
- Some items mix a name with "she" or "they" across templates ("Tomas … she").

### Skill tags

| Items | Stored tag | Correct tag |
|---|---|---|
| 1,294 transition items | writing/structure | transitions (Expression of Ideas) |
| 145 adjective-form items ("based on ___ criteria") | word-choice | grammar (Form, Structure, and Sense) |
| 3,386 Shape A "vocabulary" items | vocabulary | detail (definition stated in the passage) |
| w3868a08b6d | structure | synthesis / logical completion |

### Checks that found nothing

- Rationale attached to the keyed choice: 0.
- Hint containing the key: 0.
- Duplicate choice text: 0.
- xy-plane figures not readable from their own grid (fewer than two lattice points, or a non-lattice vertex): 0 of 2,000.
- Figure answers (validator plus my own recompute of 1,813 xy figures): 0 wrong.
- Key position balance (A/B/C/D, %): reading 24.6/24.8/25.1/25.4; writing 25.2/24.8/25.4/24.6; math 25.6/24.9/24.6/25.0.

### Originality

I saw no sampled item that reproduces or closely paraphrases an official College Board question. Items are template-generated with fictional names, places, novels and data. The roughly 165 hand-written items (109 untagged plus about 55 reading items outside the templates) are generic textbook exercises. This is a reading judgment only. I made no comparison against an official corpus (see Not checked).

---

## Fix list for satprep-developer

Template faults come first, ordered by severity and then by count. After each fix, re-run `node tests/validate-bank.js`, `node tests/audit-bank.js`, `node tests/audit-templates.js`, `node tests/audit-wordchoice.js` and `node tests/audit-math-recompute.js`. The counts named below should drop to 0.

1. **Word-choice negative frames** (`build-bank.js` `G.word_choice[1]`): bind word sets to frames. Removes 1,336 critical items.
2. **Retire or rewrite Shape C** (`genShapeC`): removes 541 critical items and 4,484 items carrying invented history about real customs (918 also self-contradictory).
3. **Concise nominalization** (`build-bank.js` around line 1975): fix the "analyzed" and "recommended" frames and the ungrammatical distractors. Removes 373 critical and 194 major items.
4. **Retire or rebuild Shape A** (`genShapeA`): removes 182 critical items and 13,073 flawed items. The faults are an ungrammatical main-idea key, verbatim vocabulary, fixed purpose and inference keys, 1,321 contradictory terms, false claims about real subjects, sign language called a hobby (226) and the article error (631).
5. **Quadratic factoring and choice dedupe** (`G.quadratics[0]` plus a value or solution-set dedupe in `makeQ`): fixes 9 critical items, 5 equal-distractor items and the 3 exponent backlog items.
6. **Single critical items:** wabdd22777c (wrong key), m7aaa16cd1c (two correct points), w5bb3a34ae7 ("his or her" vs "their") and w37ebbbe0d8 (redundant key).
7. **Deduplicate the bank:** 9,502 writing and 4,018 math exact copies. Then plan new distinct easy and hard writing content (Phase 4b).
8. **Hint code collision `parallel`:** 613 writing items show a geometry hint.
9. **Writing slot nonsense:** people on the shelf (579), people "writing" costumes (282), concession keyed "In contrast" (260), "unanimous criteria" (24).
10. **Cross-text** (`build-phase2c.js` `genCrossText`): time scope with "elsewhere" (99 passages, 68 distractors), the lowercase-key give-away (70), verb agreement (77).
11. **Evidence-text hypotheses:** restated-hypothesis keys (880) and missing comparatives (109).
12. **Quantitative evidence "catching up" data** (78) and the Shape B "embarrassed" inference (106).
13. **Difficulty:**
    - Replace the reading thirds heuristic.
    - Tag the 109 untagged items.
    - Rebalance writing, which is 82% medium.
    - Re-tag hard items that are toughness 1.
    - Re-tag skills: 1,294 transitions under structure, 145 adjective-form items, Shape A vocabulary.
14. **Math display:** stack or parenthesize fraction division (34), render carets as superscripts (1,201) and parenthesize negative exponents (250).
15. **Single major items:** w469b1930d2 and w3868a08b6d. Give the untagged items specific hints.
16. **Minor:** reduce ratios (114), remove "+ 0" (9), "1 centimeter" (6), "an 1888" (24), and make name/pronoun use consistent.

---

## Cost of an item-by-item AI review of the whole bank

**Size:** 75,528 items, or about 62,000 after exact dedupe (19,552 writing, 13,727 math, 28,729 reading). If items 2 and 4 of the fix list retire Shapes A and C, about 17,500 reading items fall away, leaving about 44,500.

**Per-item work** follows this audit's protocol:
- Two blind solves in separate calls, about 500 input and 150 output tokens each.
- One review call with key, explanation, hints and rationales, and the rubric cached: about 1,200 input and 300 output tokens.
- Total: about 2,200 input and 600 output tokens per item.

**Token totals:**

| Scope | Input tokens | Output tokens |
|---|---|---|
| 62,000 items | 136M | 37M |
| 44,500 items | 98M | 27M |

**Cost** at assumed list prices (check current pricing before budgeting):

| Model tier | Assumed price (input / output per M) | 62,000 items | With batch discount (assumed 50%) |
|---|---|---|---|
| Mid-tier | $3 / $15 | about $960 | about $480 |
| Top-tier | $15 / $75 | about $4,800 | about $2,400 |

**Time:** a few batch submissions, each turned around within a day. The model spend is small next to the human work.

**Human cost** dominates:
- Every flagged or failed item needs a person.
- At today's 33% flag rate that is about 20,000 items. At 2 minutes each, that is about 650 hours.
- After the template fixes, a 3% to 5% flag rate is a reasonable target: 1,300 to 3,100 items, or 45 to 100 hours.
- The 2% spot check of passed items adds about 1,000 items, or about 35 hours.

**So: fix templates first, regenerate, rerun the scripts, then AI-review.** Reviewing the current bank item by item would mostly re-find these 16 template faults thousands of times.

**Limitation:** an AI's two blind solves are correlated (same model, same blind spots). The human spot check is what measures the real miss rate. Keep it at 2% or more until the measured miss rate is known.

## Recommended first subset: 5,000 launch items

- **Draw from the clean pool:** items with no fault detected by the audit scripts, after dedupe and with untagged items removed.
  - `tests/audit-clean-pool.js` sizes the pool at 40,303 items: math 13,605, writing 16,742 and reading 9,956.
  - Reading easy 4,480, medium 3,859, hard 1,617.
- **Stratify to the test blueprint:** about 55% Reading and Writing, 45% Math.
  - **Math, about 2,250 items:** all 19 topics, with typed-answer and figure items in blueprint proportion. Math is the cleanest section, with 0.06% critical faults bank-wide.
  - **Reading, about 1,350 items:**
    - all 1,200 cross-text items minus the 270 with time-scope, lowercase-key or agreement faults;
    - all 1,200 evidence-data items minus the 78 catching-up items;
    - the 420 evidence-text quotation items;
    - Shape B tone and detail as easy fill.
    - No Shape A or Shape C items.
  - **Writing, about 1,400 items:**
    - punctuation, grammar (minus the shelf items), the transitions appendix (minus concession), synthesis, style-hard and the fixed word-choice items;
    - one copy per duplicate group.
- **Review protocol:** AI-review all 5,000 with the protocol above, put every flag in front of a human, and human spot-check 2% of passes (100 items). Expected cost: about $50 to $250 in model spend and about 10 to 20 hours of human time.
- **Gap:** reading hard has only 1,617 clean items and nothing above toughness 3 in the sample. Grade 11 and 12 students on the SAT scale will see no SAT-hard content until Phase 4b.

---

## Not checked

- **True independence of the two blind solves.** Both passes were by the same reviewer in one session. I reduced anchoring by reshuffling the choices and the item order, but the passes are not independent people. Math keys also had an independent script recompute (12,633 items).
- **IRT difficulty:** no live response data exists yet.
- **Figures as rendered in the browser:** I checked the figure data, the answers recomputed from it and grid readability for xy-plane graphs. Geometry figures were judged from their stored geometry and alt text, not from pixels. I did not check accessibility beyond the alt text.
- **Originality against official items:** there is no official corpus to compare with, and College Board content must not go through generative AI, so the judgment rests on reading the items.
- **Bank-wide counts for some sample observations:** Shape B inference support for emotions other than "embarrassed"; semantic fit of the positive word-choice frames ("cordial methods impressed everyone at the warehouse"); name and pronoun mismatches.
- **Whether the app keeps exact duplicates or same-passage items out of one session.** That is an app question, outside data.
- **Rationale accuracy across the whole bank:** checked in the sample and by the automated rule that no rationale sits on the keyed choice. It was not checked item by item for all 139,924 rationales.
- **Math keys the scripts did not recompute:** 5,112 math items (29%), mostly geometry figures and some word problems. Those were covered only by the validator's own recompute (where applicable) and by the sample.

## Files

- Report: `reports/content/2026-10-07-full-audit.md` (this file)
- Scorecards: `reports/content/2026-10-07-full-audit.scorecards.jsonl`
- Human review queue: `reports/content/queue.md`. A machine-readable copy is `reports/content/2026-10-07-full-audit.queue.json`.
- Spot-check draw: `reports/content/2026-10-07-full-audit.spotcheck.json`
- Sample (seed, cells, ids): `reports/content/2026-10-07-full-audit.sample.json`
- Whole-bank results: `reports/content/2026-10-07-bank-checks.json` (and `.txt`), `reports/content/2026-10-07-template-counts.json`, `reports/content/2026-10-07-math-recompute.json`
- Audit scripts (new, read-only, all under `tests/`): `audit-lib.js`, `audit-bank.js`, `audit-math-recompute.js`, `audit-templates.js`, `audit-wordchoice.js`, `audit-sample.js`, `audit-scorecards.js`, `audit-rates.js`, `audit-clean-pool.js`
