# Copyright and originality review, round 2: SAT Math new families (2026-11-20)

- **Reviewer:** xp-copyright-reviewer
- **Content:** branch `math-new-families` at fff5af5. I read it with `git show`, not from the `SATPrep-mnf` checkout. The diff reviewed is 5c2a84a..fff5af5.
- **Scope:**
  - the two round-1 fixes;
  - batch 3 (`math-new/batch3.js`): lin-meet, cond-prob, prob-context, scat-model, rates-hard, pct-hard and 15 typed-* supplements;
  - changed templates in the other generators;
  - `coach.js` and `packs/*`.
- **Items:** 5,535 new-family items are in `reports/content/2026-11-20-math-new-families.ids.json`. 5,428 of them are new or changed. A final seeded shuffle of the choices re-keyed most IDs, so nearly the whole set was compared again.
- **Per-record file:** `reports/content/originality/math-new-families-2026-11-20.jsonl`. This round appended 14 records (lines 43–56).
- **Feedback:** 2 `minor` advisory lines were appended to `reports/content/feedback/math-new-families-2026-11-20.jsonl` (lines 103–104), addressed `to: "generator"`. There are no `match` or `near` lines.

## Verdict: **clear**

There are 0 `match` and 0 `near` items. Both round-1 fixes hold. All of batch 3 is `concept-only` or `none`. No item has to be rewritten. The one open line is a minor advisory and doesn't block the batch.

## 1. Round-1 fixes

| Fix | Now | Check | Class |
|---|---|---|---|
| `mn-fn-notation`, "solve f(a) = value" (12 items, e.g. `m8d1f6b450c`: f(x) = 3x² − 19, f(a) = 128) | The function is f(x) = c·x² − k, with c in {2, 3, 5} and k from 3 to 30. | The old item `m4c223b40d8` is gone. No bank stem has x² + 9 with 25. I searched the rendered (c, k, value) triples, e.g. 3x² − 19 / 128, 2x² − 4 / 124, 3x² − 3 / 144 and 5x² − 30 / 50. Only the same skill with other numbers turned up (Varsity Tutors x² − 5 = 4; MyTutor 2x² + 3 = 53). The equation-string compare against CB SAT Practice Tests 4–10 found 0 hits. | concept-only |
| `mn-disc` `oneB` (12 items) | The equation is non-monic: a·v² + kv + a·m², with a in {2, 3, 5, 6}. Rendered pairs: (2,8), (2,32), (2,72), (3,75), (3,108), (5,20), (5,45), (5,80), (6,54). | All 24 round-1 IDs are gone. The whole bank has 0 monic "exactly one real solution" stems. I ran exact searches for each pair. The only near results use other forms: Byju's has 5x² − 2kx + 20 = 0 (2k, so the answer is 10, not 20), and the NCERT exercises 2x² + kx + 3 and 3x² + 2kx + 27 have different constants. None of the pairs is published with a plain k·x term. | concept-only |

## 2. Batch 3 and other changes

| Family / change | Items | Class | Verdict | Evidence |
|---|---|---|---|---|
| mn-lin-meet | 90 | concept-only | clear | Gym plans, candles and tanks are stock textbook tasks. Each item's start values come from a random meeting point. I checked 35 gym, tank and saver items against the published pairs (45 + 30m = 60 + 20m; 25 + 30m = 35m; 60 + 25m = 30m) and found no repeats. The classic "two equal candles burn out in 4 h and 3 h" puzzle has a different set-up. |
| mn-cond-prob | 120 | concept-only | clear | CB tests this skill with two-way tables. Ours give random counts in prose. No wording or counts match, and CB shingles found 0 hits. |
| mn-prob2 (prob-context) | 100 | concept-only | clear | "How many must be added to reach probability 1/2" exists as an SAT-style debate-club item (10 boys of 25, so 5 join) and as NCERT ball problems ((x + 4)/20). Our 9 "add" items use three kinds and none of those counts. |
| mn-scat-model | 70 | concept-only | clear | Generic interrogatives ("Which equation best models the data?", residual for P) over our own random point sets. |
| rates-hard (hint `mn-rates`) | 26 | concept-only | clear | <ul><li>40:1 sap to syrup is a public fact, not a problem.</li><li>Published "train in 30 seconds" exercises use 120 km/h; ours use 36, 72, 108 and 144.</li><li>Heart-rate pages use 75 bpm, which we don't render.</li><li>The density, printer and irrigation set-ups were not found.</li></ul> |
| pct-hard (hint `mn-pct2`) | 24 | concept-only | clear | Markup-then-discount and successive percent changes are stock drills. 100% markup with 20% off appears only inside a GMAT explanation, and the textbook pair 50%/20% isn't rendered. The contexts and wording are ours. |
| mn-trig additions: "tan Q" and ramp2 | 31 | concept-only | clear | Pythagorean-triple ratio tasks. In CB PTs 4–10, tan A is read from a figure and the RST item uses complementary angles. In NCERT, PQR exercises give side lengths, not a ratio. |
| Other changed templates | — | concept-only | clear | <ul><li>`mn-zeros` count forms and `mn-disc` count spread.</li><li>Wording in `mn-ratio`, `mn-study` and `mn-moe`.</li><li>Box-plot ranges.</li><li>Distractors in abs, radians, spread and trig.</li><li>`mn-nonlin-system` now draws y from 4 to 11 and D from 2 to 7, so the watch-listed xy = 12, x − y = 1 can't occur.</li></ul> |
| typed-* (15 supplements) | in the counts above | concept-only | clear | These are typed-only reruns of templates cleared in round 1, on new seeds. The watch-list grep found 0 hits: kx − 3y = 4 / 4x − 5y = 7; x² + 20x + y² + 16y = −20; sin x° = 4/5; √(2x + 6) + 4 = x + 3; xy = 12 with x − y = 1; the NCERT bowl numbers. |

### Offline compare against College Board

I re-downloaded the digital SAT Practice Tests 4–10 from satsuite.collegeboard.org and converted them to text. I then compared all 5,428 new or changed stems.

- **Equation strings (normalised): 84 hits.** None is an item-level match:
  - 80 are the stock lead-in "The graph of y = f(x) is shown".
  - 3 are "g(x) = f(x − 1)". PT9 Q22 uses it with f = (x + 6)(x + 5)(x + 1) and asks for the sum of the intercepts; ours expand a quadratic.
  - 1 is a partial "26,000" against PT5's 260(1.04)^t.
- **7-word shingles with at least 2 numbers: 9 hits.** None is an item-level match:
  - "passes through the point (0, b)": PT5 and PT7 use other slopes and other questions.
  - "where x ≠ 7": PT10 uses a different expression.

### Advisory (not blocking)

`math:m1a670aea62` and `math:m5e808767dc` are `mn-fn-notation` composites. They pair f(x) = 5x − 1 at 1 and f(x) = 3x − 1 at −1 with g(x) = x² + 9. The student therefore evaluates g(±4) = 25, which is the function and output of CB PT9 M1 Q4. The task is different (forward composition, not solving), so the class is concept-only. Two minor lines ask the generator to exclude g = x² + 9.

## 3. Trademarks, claims and directions

- **Items.** I ran a regex over the stem, choices, explanation and answer of all 5,535 new-family items. It found 0 hits for SAT, PSAT, ETS, College Board, Khan, official, actual exam, previous year, past paper, Bluebook, Desmos, Princeton, Kaplan, Barron, NCERT, JEE, NEET, pyq, student-produced, drawn to scale, grid-in, ® or ™.
- **coach.js.** The diff adds 4 hints (`mn-lin-meet`, `mn-cond-prob`, `mn-prob2`, `mn-scat-model`) and about 56 wrong-choice notes. It also rewords 4 hints. All of it is generic method text, with no marks and no claims.
- **packs.** `packs/registry.js`, `packs/sat/*` and `sw.js` changed only the hash, count and version. The existing "PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT®" notice is unchanged.
- **Past-paper wording and quotes.** The bank has no pyq field and no past-paper wording. Item text quotes no sources.

## Counts per class

Records appended this round:

| Class | Records |
|---|---|
| match | 0 |
| near | 0 |
| concept-only | 13 |
| none | 1 |

Items: all 5,428 new or changed items are concept-only or none.

**Must rewrite:** none.

**Optional advisory:** `m1a670aea62` and `m5e808767dc`.

## Not searched (human spot-check)

- **Online, but not reachable here:**
  - Bluebook practice tests 1–3, which run in the app only.
  - The paper SAT Practice Tests 1–10 (2016–2023).
  - The CB SAT Suite Question Bank and Khan Academy's Official Digital SAT Prep. These aren't full-text indexed, and site-limited searches of the CB question-bank mirror returned nothing.

  The families most worth checking there are `mn-cond-prob`, `mn-prob2` (add-to-target), `mn-lin-meet` and `pct-hard`.
- **Print-only books:**
  - The Official Digital SAT Study Guide;
  - Princeton Review;
  - Kaplan;
  - Barron's;
  - The College Panda;
  - R. S. Aggarwal (profit, loss and discount; speed);
  - RD Sharma (equal roots).

  For R. S. Aggarwal, check the markup/discount pairs 100/20, 50/10, 50/30, 80/30 and 50/25, and the train speeds 36, 72, 108 and 144 km/h over 30 s.
- **Fetch failure:** a Byju's page ("train moving at 36 km/hr, how far…") returned 404, so it was judged from its title only.

## Out of scope: notes for the quality reviewer

- **mn-lin-meet:**
  - "At some moment the two amounts are equal" is generic wording.
  - Some values aren't plausible: candles 195–240 cm tall, a bean plant 379.5 cm tall, gym fees of $2–$15 per month.
- **pct-hard:**
  - 9 of the 14 lamp items use 100%/20% (key 60%), and all 5 clay items use 50%/25% (key 37.5% decrease). That repeats numbers inside the bank.
- **mn-lines:** "passes through the point (0, b) … What is the y-coordinate of the y-intercept?" gives the answer away in the stem (`m64751424b9`, `m8905bc28a5`).
