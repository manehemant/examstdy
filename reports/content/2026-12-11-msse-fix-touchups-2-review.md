# msse-fix-touchups-2 (round 2): quality review

- **Reviewer:** xp-quality-reviewer (strict final audit), 2026-12-11.
- **Tree:** detached at `origin/msse-fix-touchups-2` d35938f1. Base `origin/scholar-r33` 4900b1e8.
- **Read:**
  - `reports/content/2026-12-11-msse-fix-touchups-2-author.md` (round 1 and round 2);
  - `reports/content/2026-12-11-msse-fix-touchups-2-solve.md`;
  - `reports/content/feedback/msse-fix-touchups-2.jsonl` rows 1–11;
  - `content/SCHEMA.md` (difficulty), `packs/msse-7/pack.json` and `packs/msse-4/pack.json` (levels ladder, `pyq.floor`);
  - my touchups-2 review of 2026-12-10, for format.
- **Scope:** four MSCE past-paper items with text-only changes:
  - `msse-intel:dlz59ja4ee` (PSS 2026 P2 Q50, msse-7);
  - `msse-intel:nqgohhjsku` (PUP 2023 P2 Q58, msse-4, `key_disputed`);
  - `msse-en:3dsv8t5yf2` (PUP 2026 P1 Q17, msse-4);
  - `msse-intel:1jyqc0zoft` (PUP 2026 P2 Q36, msse-4).

## Method

1. **Field-level diff.** I parsed every line of the four changed files at 4900b1e8 and at HEAD and compared all fields (my own script, not the author's). Only these changed, apart from appended `revisions` (+1 each) and `review.log` (+2 each: approved → flagged → draft):

   | id | Changed fields |
   |---|---|
   | dlz59ja4ee | rev, en.explanation, mr.explanation, mr.tr.rev, fig.alt, review.status |
   | nqgohhjsku | rev, en.explanation, mr.explanation, mr.tr.rev, review.status |
   | 3dsv8t5yf2 | rev, en.stem, notes, review.status |
   | 1jyqc0zoft | rev, mr.hint, mr.tr.rev, review.status |

   Key, options, `optionMarks`, `fixedOrder`, packs, difficulty, syllabus, fig src, hints (except 1jyqc0zoft MR) and provenance (including nqgohhjsku `key_disputed` / `key_dispute`) are byte-identical. No other item in the four files changed. No `resetProgress` was needed, and none was added.
2. **Keys re-solved** from the figures and the keyless stem and options, in stored order. All four `fixedOrder: true`.
3. **Figures** viewed at native size and enlarged: the q50 fold crop, the q58 shaded shapes, the q17 tree, the q36 Venn diagrams, and the pre-crop booklet render of q17 (from an earlier deploy scratch tree, the same 1580×414 full-question render the author cites at def67d89).
4. **Validator:**
   - `node tools/validate-content.js msse-intel --strict --sweep --base 4900b1e8`: 1224 items, 0 errors, 1 warning. The warning is the known `pyq-accept` on `pruaz9g6bl`, outside this batch.
   - The same on msse-en: 1179 items, 0 errors, 0 warnings.
   - `--all`: 0 errors, the same 1 known warning.
5. **Generators:** none. All four are PYQ items (`generator: null`), so no seed sweep or `--check` applies.
6. **Cue rules:** the options are "Figure (1)…(4)" on three items, so the text cue rules (length, rank, factor pairs, precision, near-twins, voting) cannot fire. On 3dsv8t5yf2 the options are MSCE's printed words (Overtook, Overbook, Over, None of these), unchanged this round. Nothing changed in any stem or option that could add a cue. The only stem change removes words.

## Items

### 1. msse-intel:dlz59ja4ee: key (1), paper folding

- **Key, my solve.** The quarter-stage cut is a wedge at the centre corner, pointing up and left. Opening the upright fold mirrors it left/right. Opening the level fold then mirrors the result up/down. That gives a four-pointed star with its points on the diagonals, symmetric about both fold lines. The half-ovals on the level fold become full ovals at its left and right ends. Figure 1. Figure 2's star is turned (not symmetric about the lines), figure 3 has a diamond, and figure 4 has the ovals top and bottom. **Agree, one defensible answer.**
- **Explanation, EN.** "…opening the half fold then mirrors the cut and the ovals across the level line" is now right: the dot is not mirrored, and the later clause ("the dot, cut before any folding, stays as a single dot at the top left") no longer contradicts it.
- **Explanation, MR.** "मग अर्धी घडी उघडल्यावर कापलेला भाग आणि अर्ध-अंडाकृती आडव्या रेषेच्या पलीकडे आरशाप्रमाणे येतात" is correct and natural, with a plural subject and plural verb (येतात). It matches the English clause for clause.
- **Alt.** "a circle with a black dot near the top left" matches the crop: the dot sits against the rim, up and left of centre. **No leak.** All four answer circles have the single dot at the top left, so the position decides nothing. The rest of the alt ("dots, ovals and a central star or diamond") names the features without saying which figure has which.
- **Hint.** "Unfold in reverse order: quarter → half → full." This is method only, with no word overlap with any option. With the options it rules nothing out by itself.
- **Level ruling (feedback rows 8 and 10).** See "Level ruling" below. **Required author fix: toughness 5 → 4, label hard kept.**

### 2. msse-intel:nqgohhjsku: MSCE key (4), key_disputed

- **Figure, enlarged.**
  - Figure 1: 8 squares, 4 shaded.
  - Figure 2: a triangle cut into 8 triangles, 3 shaded. I checked the areas: 2 pieces above the cross line and 6 in the bottom row, each about 1/8 of the area (4610–4670 px² against 4622).
  - Figure 3: a square cut into 8 triangles, 4 shaded.
  - Figure 4: an octagon cut into 8 triangles, 5 shaded (top, top right, right, bottom and left).
  - The alt and the explanation's counts are right.
- **Key.** No single answer is forced:
  - "more than half shaded" and "shaded = sides" (4, 3, 4 against the octagon's 5 of 8) give (4), MSCE's key;
  - "less than half shaded" gives (2);
  - "only figure cut into squares" gives (1);
  - "different fraction" gives (2) and (4).
  - My blind reading went to (4) by the sides rule, and the solver's went to (1). **The key is defensible, the item is ambiguous, and `key_disputed: true` is right.**
- **Is the dispute explanation fair?** Yes.
  - It gives MSCE's key its two best rules first, and calls them rules that give the key, without saying it is the only answer.
  - It then states the mirror rule, the shape rule and the fraction reading, each with a true supporting fact.
  - It ends "more than one defensible answer", which is now accurate (three figures are defensible). The old "two" undercounted.
  - It does not call MSCE wrong.
- **Is it consistent with `key_disputed` and `key_dispute`?** Yes.
  - `key_dispute` cites the fraction reading ((2) and (4) both differ), which the explanation repeats word for word.
  - `key_dispute` does not say "two answers", so it does not contradict "more than one".
  - The item stays full papers only and out of practice.
- **MR.** I read both new sentences:
  - "याउलट ‘अर्ध्यापेक्षा कमी भाग रेखांकित’ हा नियम तितक्याच सहजपणे आकृती 2 कडे नेतो…"
  - "भागांच्या आकाराचा नियम आणखी वेगळी आकृती निवडतो: फक्त आकृती 1 चे भाग चौरस आहेत, तर आकृती 2, 3 व 4 चे सर्व भाग त्रिकोण आहेत."
  - The closing "एकापेक्षा जास्त समर्थनीय उत्तरे" is grammatical and matches the English.
- **Hint.** Unchanged ("Count the equal parts…"). It leads to the counts, not to one figure.
- **Info, non-blocking.** `notes` still says "the rule used is 'shaded part not more than half'". It is internal and stripped from serving, and it describes the key's reading, so it is accurate as a note on MSCE's rule. No change required.

### 3. msse-en:3dsv8t5yf2: key [0] Overtook, Overbook also accepted (optionMarks [2,2,0,0])

- **As printed.** The pre-crop booklet render shows "17. Complete the following tree diagram by adding the correct word from the options.", with Over, the arrows, Overlook, Overcook, Overall and the boxed "?" drawn as tree labels below it. The shortened stem is MSCE's wording exactly, and the removed words were text-layer pickup. Confirmed.
- **Reads complete next to the figure on a phone.**
  - The renderer puts the stem and then the figure (`core/qtypes.js` line 147: `stemHtml` + `figHtml`).
  - "the following tree diagram" points straight at the figure under it.
  - The crop is 748×178. At 390 px, msse cards draw it at about 306 px wide (scale 0.41), so the labels, about 24 px tall in the crop, come out at about 10 px in CSS (roughly a 13–14 px font). That is legible, and the "Enlarge figure" button (`qt-fig-zoom`) opens it full size.
  - For screen-reader users, `fig.alt` names every word in the tree and the question-mark box.
  - Nothing a student needs is lost.
- **Key.** Overlook, overcook and overall are words formed with over-, and so are overtook and overbook. "Over" is the root itself, and "None of these" fails. MSCE's final key accepts (1) or (2), and `optionMarks` does too. **Agree.**
- **Explanation and hint** are unchanged and still consistent ("each word in the tree" now refers to the figure, which is where the words are).
- **Level (pre-existing, not changed this round).** medium / t1, recorded in `notes` as MSCE-easy at the lowest served level. msse-4 `pyq.floor: true` keeps toughness-1 items out of topic, daily and past-paper practice, so it appears only in the full paper as printed. That is the owner's floor rule working as designed. No flag.

### 4. msse-intel:1jyqc0zoft: key (4), Venn

- **Key.** Even numbers and primes both lie inside numbers, and they overlap partly (2 is both). That is two overlapping circles inside a big one: figure 4. Figure 1 has them disjoint, figure 2 has one partly outside, and figure 3 has no containment. **Agree.**
- **MR hint.** "त्यांचे फक्त काही सदस्य समान आहेत का" is correct, and it removes the "any at all" reading of काहीच. It matches the English "share only some members".
- **Hint-plus-options.** The hint lists all three relations neutrally, and each option draws some combination of them. It does not settle the item or any pair by wording, and it shares no word with the key's description.

## Level ruling: dlz59ja4ee

- **Inputs:**
  - Solver (row 8): plays medium-hard against hard/5, because the symmetry check rules out (2), (3) and (4).
  - Author (row 10): keep hard; t5 looks one step high and 4 fits better.
- **Band.** msse-7 has no toughness band in `pack.json` (full 1–5). The ladder is easy < medium < medium-hard < hard.
- **Work needed.** Track three stages (pre-fold dot, half-stage ovals, quarter-stage cut) and do two mirror steps in reverse order. Then reject:
  - (2) by symmetry about the fold lines;
  - (3) by the shape (star, not diamond);
  - (4) by where the ovals sit.
  
  That is real multi-step spatial work for Class 7, so it does not play medium. But once the symmetry rule is known, each distractor falls to one check, and nothing is harder than a standard quarter-fold item.
- **Bank calibration.** Every other paper-folding item in msse-7 is hard/4 or medium-hard/3:
  - cj8uuz4xje, 1yskrw9sgr, 5fk08io75f, kfi0hutb5k, ym70eb6qup, 8tantsbjyq, lvmclrtd8g and 88ztqsrug2 are hard/4;
  - tf80f7cqdw, c55s8dhgu5 and rkze7t8u3t are medium-hard/3.
  
  Only 22 of 556 msse-7 intel items are at t5. kfi0hutb5k and 88ztqsrug2 are the same kind of task: a quarter fold, several cuts, each mirrored across both lines. dlz59ja4ee is not harder than them.
- **Ruling:** **label hard stays; toughness 5 → 4.** Neither the solver nor the author argues for medium-hard, and I agree. The label matches the work; the toughness does not.
- **Required author fix** (feedback row 12):
  - set `difficulty.toughness` to 4 on `msse-intel:dlz59ja4ee`, with the `revisions` entry SCHEMA requires;
  - no key, option or order change, so no `resetProgress`.
  
  The item is **held** until that one field changes. Acceptance condition: a field diff showing only `difficulty.toughness` 5 → 4 plus the revisions entry. The coordinator may verify that diff without another full review.

## Marathi (rows 6 and 11)

I read all three changed Marathi strings (above) and found no error. `tr.status` stays draft on all three, as it should. Human proofreading is the operator's queue (rows 6 and 11 stay open), and it does not block promotion, matching the bank's practice for draft-translation items.

## Solver report

- The solver caught the shape rule (row 7), which was the substantive defect, and correctly marked nqgohhjsku ambiguous.
- It did not confirm the octagon count at enlargement, and said so. The author then did (row 9), and I confirmed it.
- No leaked field and no missed giveaway, so there is no solver feedback row.

## Scorecard

| id | Verdict | Promotable now |
|---|---|---|
| msse-intel:dlz59ja4ee | flag: key (1) agree, text and alt right, no leak; level-mismatch on toughness (hard/5 → hard/4 required) | **no**, held for the one-field fix |
| msse-intel:nqgohhjsku | pass: MSCE key (4) kept, `key_disputed` stays true; dispute explanation true, fair and consistent; MR OK | **yes** (full papers only, out of practice) |
| msse-en:3dsv8t5yf2 | pass: stem as printed, complete next to the figure on a phone; key [0] plus [1] accepted | **yes** |
| msse-intel:1jyqc0zoft | pass: key (4); MR hint fixed; hint not a giveaway | **yes** |

Per-item lines: `reports/content/2026-12-11-msse-fix-touchups-2-review.scorecards.jsonl`.

## Error rate

- **Key or text errors:** 0 in 4 changed items. Wilson 95%: 0% to 49.0%.
- **All defects, counting the toughness flag:** 1 in 4. Wilson 95%: 4.6% to 69.9%.
- The intervals are wide only because n = 4. Every changed field on every item was checked in full.

## Owner spot-check sample (2%, fixed seed)

- **Method:** 2% of the 3 passed items rounds up to 1. Passed ids sorted: msse-en:3dsv8t5yf2, msse-intel:1jyqc0zoft, msse-intel:nqgohhjsku. Seed 20261211; index = 20261211 mod 3 = 0.
- **Sample:** `msse-en:3dsv8t5yf2`. Please open it on a phone and check that the one-line stem plus the tree reads as a complete question, as in the booklet, and that "Enlarge figure" shows the labels clearly.

## Feedback

Appended to `reports/content/feedback/msse-fix-touchups-2.jsonl`:

- **Row 12** (to author, open): dlz59ja4ee toughness 5 → 4, required. It closes rows 8 and 10 by ruling.
- **Row 13** (to coordinator, fixed): closes rows 1–5, 7 and 9 as verified. Rows 6 and 11 (Marathi proofread) stay open with the operator.

## Verdict: PASS (3 of 4 promotable; 1 held for a required author fix)

- **Promotable now:** `msse-intel:nqgohhjsku` (ships `key_disputed`: full papers only), `msse-en:3dsv8t5yf2`, `msse-intel:1jyqc0zoft`.
- **Held:** `msse-intel:dlz59ja4ee`. The text and alt changes pass. Promote once `difficulty.toughness` is 4 (label hard unchanged).
- **Spot-check id:** `msse-en:3dsv8t5yf2`.
