# Content audit: bio (NEET Biology), batch 1 final audit (after fix rounds 1-3), 2026-11-15

This is an independent reviewer audit of every item in the platform bank `bio`: 60 items, judged as students see them. That means shipped option order from `tools/content-schema.js` `shuffleItem`, with assertion-reason and statement-count lists kept in their fixed order and numeric generator options sorted ascending. The method follows `2026-11-13-phy-batch1-audit.md`.

- **Audited tree:** `content/bio/` in the main checkout at HEAD aa0ff64 (= origin/phase-4c). The last commit touching `content/bio` is f2facbd (fix round 3), and the working tree for `content/bio` is unchanged from it.
- **Edits:** I did not edit content, code or `data/`, and I ran no git write operations.

## Verdict: FAIL

- **No critical faults.** All 60 keys were confirmed by two blind solves (see "How each item was checked"). No item has two defensible answers.
- **2 items (3.3%) have a major fault:** bio:2gihoqsoan and bio:p7mosptuex. This is the residual of template fault T2 from the first audit.
  - Fix round 2 stopped the majority statements from being *exactly* the key.
  - But the statements that appear in 3 of the 4 options are still always true, so they are a *subset* of the key.
  - A frequency vote therefore ties the key with one distractor and removes the other two options with no biology.
  - This is the same cue the fix-2 solver flagged in match-lists 5wzucjhptx and ixrkvgeh6z (one row's key pairing in 3 of 4 options), and round 3 fixed it there. Here it removes two options, not one.
  - The validator's `cue-subset` only tests majority == key, so it stays silent.
- **One generator template fault with no batch item affected (G1).** In 134 of 500 seeds the expiratory-capacity template's three distractors are all values printed in the stem, which leaves the key as the only sum. Fix it before more expiratory-capacity items are drawn.
- **Every earlier failure is resolved except T2,** which is partly resolved (see the table below).
- **What can move now:** the other 58 items may move to `reviewed`, via `auto-checked` and `solved-agree` (every item is still `draft`). bio:2gihoqsoan and bio:p7mosptuex must wait for new option sets and a fresh solve.

## Scope

- **Files:**
  - `content/bio/cell.jsonl`: 30 items
  - `content/bio/breathing.jsonl`: 30 items, 5 of them from `generators/respiratory-volumes.js`
- **Method:** a full census, so there is no sampling seed. The spot-check seed is 20261115.
- **References:**
  - `content/SCHEMA.md` and `content/_templates/REVIEW.md`.
  - `packs/neet/pack.json`: the ladder is easy, medium, medium-hard, hard, and both chapters have band [1, 4].
  - `packs/neet/facts.md`.
  - The NCERT Class 11 Biology Reprint 2026-27 quotes recorded in the items and in the fix-2 and fix-3 fact-check reports.
- **Question types:** 29 mcq-single (5 generated), 11 assertion-reason, 11 statement-count (9 count-style, 2 subset-style), 9 match-list.

| File | easy | medium | medium-hard | Total |
| --- | ---: | ---: | ---: | ---: |
| cell | 10 | 18 | 2 | 30 |
| breathing | 12 | 17 | 1 | 30 |
| **Total** | 22 | 35 | 3 | 60 |

### Checks run

| Check | Result |
| --- | --- |
| `node tools/validate-content.js bio --strict --sweep` | 0 errors, 0 warnings. Sweep, seeds 1-500, key rank by sorted position A/B/C/D: VC 107/124/124/145, IC 115/125/117/143, EC 117/136/116/131, FRC 117/136/116/131, TLC 110/117/127/146. No skipped draws. |
| The same with `--base 9726bba` and `--base 77ba0eb` | 0 errors, 0 warnings. rev, resetProgress and the review logs are consistent across fix rounds 2 and 3. |
| `node content/bio/generators/respiratory-volumes.js --check` | 5 of 5 generated items match the generator. |
| My generator sweep, seeds 1-500 × 5 templates (`rvsweep.js`, scratchpad) | The key was recomputed from the parsed stem, independently of the generator's code: 0 mismatches in 2,500 draws. There were no throws and no duplicate option values. The order shipped by `shuffleItem` equals the generator's ascending order in 2,500 of 2,500 draws. Each template gives 155 distinct stems. The stem-value cue is G1 below. |
| Answer-cue script (`cues.js`, scratchpad) | Covers match-list votes, row majorities, decisive rows and Hamming distance; statement frequencies in subset options; absolute-word tone; the longest option; asOf/validUntil; and sources without quotes. |

### Cues measured as shipped

- **Single-answer position:** A 8, B 9, C 7, D 9.
- **Assertion-reason keys:** A 4, B 2, C 3, D 2.
- **Statement-count keys:** A 3, B 3, C 3, D 2. In the first audit B held 6 of 11 keys.
- **Generated numeric keys:** A 2, B 1, C 1, D 1.
- **Longest option:** the key is the longest in 7 of 55 single-answer items (13%). The two hand-written items where it is longest are tnib4qb6hj and spxeouorl4.
- **Letter references:** none (`cue-letter` is clean). Statements are numbered 1-5 in every item, and no explanation names a statement by a bare letter.
  - Doc nit: `content/SCHEMA.md` (Statement labels) still lists the bio items as "to convert". That list is stale.

## How each item was checked

1. **Key, first blind solve.**
   - I read a keyless dump in shipped order (`dump.js`, no keys, explanations or whys), wrote down all 60 answers, and only then compared them with the keys.
   - Result: 60 of 60 agree.
   - For the generated items, the arithmetic was redone by hand: 4200, 3400, 1500, 2100, 5600.
2. **Key, second solve.**
   - I made a fresh copy with a different item order and, for mcq-single and match-list, a different option order (mulberry32 seed 777, `reshuffle.js`).
   - I recorded each answer by option text, not position, then matched the text against the key.
   - Result: 60 of 60 agree.
   - **Limit:** this was the same reviewer in the same session, so it is not fully independent. For the generator, the script recompute above is the independent check.
3. **Rationales.** I read every explanation, hint and why against its option in shipped order.
   - Each why in a match-list item names the swap its own option makes.
   - Each why in a generated item recomputes for the item's values (for example 6150 = IC + EC + RV and 6700 = VC + FRC in bk4bllwj2x).
4. **NCERT.** Every key rests on a quoted NCERT sentence in `provenance.sources`. The fact-checker confirmed 36 of 39 claims in round 2 and 19 of 19 in round 3. I re-read the quotes that the keys depend on:
   - 5th thoracic vertebra; nine radial spokes; "relatively less permeable"; "both directions"; "quite insignificant"; "reduce the duration of inspiration"; "proliferation of fibrous tissues"; the Golgi "This explains, why..." sentence; Table 14.1 values 159/104/40/45; and the volume ranges.

## Scorecards

- **File:** `reports/content/2026-11-15-bio-batch1-final-audit.scorecards.jsonl`. It has 60 lines, with the fields of the phy audit plus asOf, validUntil and rev.
- **Verdicts:**
  - 58 pass, 9 of them with a minor note: kb2qd2pcsq, fqb9eizcee, uvrrivn4d0, ybp329p5fz, spxeouorl4, k20uxn1orh, g7yj978hel and h28bucw404 have minor notes, and vq6crbxnwz has a pass note on its hint re-check.
  - 2 flag (major).
  - 0 fail.

| Test | t1 | t2 | t3 | t4 | t5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NEET-UG | 7 | 33 | 20 | 0 | 0 |

- **Levels:**
  - My toughness equals the stored value on 59 items. qb68m9kf15 is the exception: I rate it 2 against the stored 1, but the label easy is still right.
  - No label is out of step.
  - All 60 items are inside the neet band [1, 4].
  - The three medium-hard items (35pnk7az5r, 2gihoqsoan, 5js714xwbw) are 5-statement or "true but not the reason" AR judgements, and t3 fits them.
  - The first audit's retags (sydt47e7rp, 7ndlnt6s8d and 6ezxw3i17x to medium) are in place.
  - vq6crbxnwz stays medium at t2 now that the years are gone. Row B alone decides it, so it is borderline easy, but that is not a fault.
- **IRT:** there is no response data yet.

## Human spot check

- **Drawn:** 2% of 58 passed items, rounded up to 2, with seed 20261115 (mulberry32 Fisher-Yates over the sorted passed ids): **bio:ui0mg4ipue, bio:rfkw0dc9z2**.
- **Miss rate:** the 2026-11-13 bio spot check (bio:tnib4qb6hj, bio:dfpxx39cel) has no recorded human result, so no miss rate can be measured yet.

## Error rate

Items with a critical or major fault, divided by items reviewed. The intervals are 95% Wilson.

| Scope | Faults / items | Rate | 95% CI |
| --- | ---: | ---: | --- |
| All | 2 / 60 | 3.3% | 0.9% - 11.4% |
| cell | 1 / 30 | 3.3% | 0.6% - 16.7% |
| breathing | 1 / 30 | 3.3% | 0.6% - 16.7% |
| Critical only | 0 / 60 | 0% | 0% - 6.0% |

## Faults

### M1 (major, choices: answer cue; template fault, 2 of 2 subset items): the frequency vote picks the key or one distractor

| Item | Options as shipped (key in bold) | Statement frequency | True statements | Vote (sum of frequencies) |
| --- | --- | --- | --- | --- |
| bio:2gihoqsoan | 1,3,4 / 2,4,5 / 1,3,5 / **1,2,4** | 1:3, 2:2, 3:2, 4:3, 5:2 | 1, 2, 4 | 8 / 7 / 7 / **8** |
| bio:p7mosptuex | **1,3,4** / 1,2,3 / 3,4,5 / 2,4,5 | 1:2, 2:2, 3:3, 4:3, 5:2 | 1, 3, 4 | **8** / 7 / 8 / 7 |

- **What is wrong:** in both items the distractors were made by swapping one or two key statements for false ones. So:
  - every statement that appears in 3 options is true (4 of 4 such statements);
  - the two options containing both of them are the key and one distractor;
  - a student with no biology can therefore halve the field. Under +4/-1 the expected score of a guess between the two top-vote options is +1.5, against +0.25 for a blind guess.
- **Why the validator misses it:** `cue-subset` warns only when the majority set *equals* the key, which was the fix-1 state. Here it is a proper subset.
- **Suggested fix:** use a flat design. One statement goes in all four options; it must be true, it is then not tested, and that is normal in NEET. The other four statements each go in exactly two options, which gives every option a vote of 8.
  - Example for p7mosptuex (key 1, 3, 4): options "1, 3 and 4 only", "2, 3 and 5 only", "1, 3 and 5 only", "2, 3 and 4 only". Frequencies are 1:2, 2:2, 3:4, 4:2, 5:2, and every vote is 8.
  - Rewrite the whys to fit the new options. The key and the explanation do not change, but the options change, so the revision needs rev + 1 and `resetProgress: true`.
  - Also extend `cue-subset` to warn when every statement named by more than half the options is in the key, or when the key ties for the top vote with at most one other option.
- **Count affected:** 2 of 2 subset-style items in the bank.

### G1 (generator template fault, major for affected draws, 0 batch items): expiratory-capacity distractors can all be stem values

- **What is wrong:** in `respiratory-volumes.js` every slip below the key for expiratory-capacity is a single printed volume (ERV alone, RV alone, TV alone).
  - When `chooseWrong` picks all three slips from below the key (k = 3, about 25% of seeds), all three distractors are numbers printed in the stem. The key is then the largest option and the only sum.
  - NCERT says capacities are found by adding volumes. A student who knows only that, and not what expiratory capacity is, gets the item right.
  - **Measured over seeds 1-500:** all three distractors are stem values in 134 draws (26.8%), and the key is the only option that is a sum of two or more distinct given volumes in 131 draws.
  - The other templates are clear: FRC reaches 3 stem-value distractors in 2 of 500 draws (value coincidences), IC has at most 1, and VC and TLC have 0 to 1.
- **Batch item:** h28bucw404 (seed 2012) has two stem-value distractors (500 = TV, 1200 = RV), so it is not affected. It is easy-labelled and passes with a minor note.
- **Suggested fix:**
  - Allow at most one single-volume distractor per draw.
  - For EC, find below-key options that are not printed values, so that rank D stays reachable. For example, give the stem a capacity plus volumes (VC and IRV, so that EC = VC - IRV) and use subtraction slips, which fall on both sides of the key.
  - Re-sweep with a stem-value check added to `tools/generator-sweep.js`.
- **Count affected:** 0 of 5 batch items, 26.8% of future EC draws.

### Minor faults (do not block)

- **Generator hint, vital-capacity (kb2qd2pcsq and every VC draw):**
  - The hint is "Vital capacity is everything you can move in one breath after the deepest possible breath out; air that never leaves the lungs is not part of it". In effect it says "add all but the residual volume".
  - This is a stronger nudge than the reworked FRC and TLC hints. The fix-2 solver passed it, and it does not name a volume, so I keep it minor.
  - Suggest the IC/EC pattern: "Start from the deepest possible breath in and count only what can then be breathed out."
- **Statement-count hints that point only at the false statements:**
  - fqb9eizcee (statement 5), uvrrivn4d0 (statements 3 and 4) and ybp329p5fz (statement 3).
  - None of them says the statements are false or gives the count. Across the 11 statement items the hints are mixed: fvx6ko1x3f's hint points only at true statements, so "hinted = false" is not a reliable rule.
  - Suggest adding one pointer to a true statement in each.
- **Tone and form cues:**
  - spxeouorl4: all three distractors are absolute ("Only ...", "Only ...", "equal"), and the hedged key is the longest option.
  - k20uxn1orh: "alone" and "mainly" appear in the distractors.
  - g7yj978hel: the key "Mycoplasma" is the only bare genus name among three "A ... bacterium" options.
- **Provenance metadata:**
  - All 60 items have `asOf: null` and `validUntil: null`. The schema requires them only for `ca`, so this is not an error.
  - The gs items that cite NCERT carry 2026-06-12 / 2027-06-30, and the bio fact-checker set "re-check by 2027-06-30 against the 2027-28 reprint". That date exists only in the reports.
  - Suggest `validUntil: 2027-06-30` on the bio items so the re-check is machine-visible.
  - 15 items have a source entry with no quote (all 5 generated items, plus g7yj978hel, mauwxx6qlf, rgparadw50, 7ndlnt6s8d, aln437uu67, 35pnk7az5r, yacl0wdsgm, rz8rl442ma, 6ezxw3i17x and a8wdto5m9m). In each case the key-bearing source does have a quote, or for the generator the reference is to the section.

### Hint for vq6crbxnwz (asked for specifically): pass

The round-3 hint is "Recall the scientists NCERT names in the history of the cell and in its sections on the organelles."

- It names no discovery, date or instrument, and it settles no pairing.
- At most it suggests grouping Leeuwenhoek and Brown, as named in the history section, against Palade and Golgi, as named in organelle sections. Only two options fit that grouping: the key (A-II, B-IV, C-I, D-III) and A-IV, B-II, C-III, D-I. Choosing between them still needs a fact, such as Leeuwenhoek and the live cell, or Brown and the nucleus.
- The cue analysis is flat: every option has a vote of 6, no key pairing is a row majority, and rows B and D each decide alone, which is normal for NEET.
- The whys match their options, the four source quotes are verbatim (as confirmed in fix-3 fact-check), and the explanation is correct.

### Originality

- I found no verbatim or near-verbatim reproduction of a NEET past-paper item, judging from recall.
- Three items test themes NEET has asked about, but they use their own wording, entry order and option sets: 63jt2u1174 (centromere positions), 187yzlwd1c (volume values) and p7mosptuex (capacity formulas).
- All 60 items have `pyq: null`.
- I had no web-search tool in this session, so a search pass is still needed (see Not checked).

## Earlier findings: status

| Finding (source) | Status as shipped |
| --- | --- |
| T1: match-list key is the centroid (9 items, first audit) | **Resolved.** Seven items have flat votes of 6/6/6/6; ixrkvgeh6z and 5wzucjhptx have 8/8/8/8 (2×2 near-miss swaps). No key pairing is in more than 2 of 4 options, `cue-consensus` is clean, and each distractor differs from the key in 2-4 pairs. |
| T2: subset majority = key (p7mosptuex, 2gihoqsoan) | **Partly resolved.** The majority is no longer equal to the key, but it is still a subset of it (M1 above). Still flagged. |
| T3: respiratory-volumes residual rank pattern | **Resolved.** Every template has 3 slips on each side and picks its target rank first. Seeds 1-500 give a minimum rank share of 21.4% (VC rank A, 107 of 500). |
| 5js714xwbw hint gave the count | **Resolved:** "Recall which brain region houses each centre, and what NCERT says each centre and each chemical does." |
| 2gihoqsoan hint named the false statements | **Resolved:** the hint is neutral. The item is still flagged for M1. |
| alz80emcun: two distractors contradicted the stem | **Resolved.** There are four parallel "action + axis" options, and every why is NCERT-exact (fix-3 fact-check). |
| fmslvzfu0u: over-general assertion and a non-sequitur in the explanation | **Resolved:** "Many polar molecules ..." and the "which is why" clause is deleted. |
| 0c0o8xl90n, ui0mg4ipue: hints settled a statement | **Resolved:** both hints point to topics only. |
| vq6crbxnwz: years made it easy; hint gave A-II and C-I | **Resolved:** the years are removed and the hint is neutral (see above). The label stays medium, which is acceptable. |
| sydt47e7rp, 7ndlnt6s8d, 6ezxw3i17x: medium-hard should be medium | **Resolved.** |
| Statement-count key spread (B 6 of 11) | **Resolved:** A 3, B 3, C 3, D 2. |
| Statement labels (letters) | **Resolved:** numbers throughout. |
| 5wzucjhptx, ixrkvgeh6z: row-majority cue (fix-2 solve) | **Resolved** (fix-3 solve; re-measured here). |
| 63jt2u1174: hint read straight across List I (fix-2 solve) | **Resolved:** List I is reordered. |
| 0musf8872k, bk4bllwj2x: hints gave the formula (fix-2 solve) | **Resolved:** concept-only hints. bk4bllwj2x is still a strong nudge but acceptable. |
| alz80emcun, fmslvzfu0u, xzrp3xan7n: unsourced or disputed whys (fix-2 fact-check) | **Resolved** (fix-3 fact-check, 19 of 19 confirmed). |

## Fix list for satprep-developer (template faults first)

1. **M1:** rebuild the option sets of bio:p7mosptuex and bio:2gihoqsoan to the flat design (one universal true statement, the other four each in exactly two options). Rewrite their whys, bump rev with `resetProgress: true`, and send both for a fresh blind solve.
2. **Validator:** extend `cue-subset` in `tools/content-schema.js`. It should warn when every statement named by more than half the options is in the key (a subset, not only equality), or when the key ties for the top frequency vote with at most one other option.
3. **G1:** in `respiratory-volumes.js`, allow at most one distractor that is a value printed in the stem. Rework the expiratory-capacity slips (or the stem) so that rank D stays reachable. Add a stem-value check to `tools/generator-sweep.js`. No batch item needs regenerating.
4. **Minor:** reword the vital-capacity generator hint (this changes kb2qd2pcsq's hint: rev + 1, no reset). Add a true-statement pointer to the hints of fqb9eizcee, uvrrivn4d0 and ybp329p5fz. Soften one distractor in spxeouorl4.
5. **Metadata:** set `validUntil: "2027-06-30"` (and an asOf) on the bio items for the NCERT 2027-28 re-check. Clear the stale "to convert" list in `content/SCHEMA.md` (Statement labels).

After step 1, only the two M1 items need a re-solve and a re-audit. The other 58 items may move on now.

## Not checked

- **A fully independent second solver.** Both blind solves were mine, in one session. The second used a re-ordered copy and answers recorded by text. The generator keys were also recomputed by script from the parsed stems (2,500 draws).
- **An originality web search:** no search tool was available. Matching against NEET past papers was from recall only. A human or a search-enabled pass should check 63jt2u1174, 187yzlwd1c and p7mosptuex in particular.
- **The NCERT PDFs themselves:** I did not re-download them. I relied on the verbatim quotes stored in the items, checked by the fact-checker against Reprint 2026-27 on 2026-11-15.
- **The Hindi translation** (NEET `hi`): none exists yet.
- **Rendering:** I did not check statement-count, assertion-reason and match-list parts in a renderer.
- **IRT:** there is no response data.
- **Scripts:** the audit scripts (`dump.js`, `reshuffle.js`, `compare.js`, `cues.js`, `rvsweep.js`, `scorecards.js`) are in the session scratchpad only. None was added under `tests/`.
