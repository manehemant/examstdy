# msse-intel alt-text batch 3: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt3`, `msse-fix-alt-batch3` @ a4a0bf8a (working tree clean before this report). Compared with `origin/production` (7aa18ac0).
- **Inputs:** the author report `2026-12-10-msse-fix-alt-batch3-author.md` (rounds 1 and 2); the blind solve `2026-12-10-msse-fix-alt-batch3-solve.md`; the feedback file `reports/content/feedback/msse-intel-fix-alt-batch3.jsonl` (lines 1 to 10); the batch 2 review for the standard; the ten PNGs in `content/msse-intel/img/`.
- **Scope:** 10 items. `pup-pyq-2019.jsonl`: i23w0y83d2 (Q41), om3e5b4vgi (Q55), 7raa4akeve (Q56), vrw2yh7fs7 (Q61). `pup-pyq-2021.jsonl`: 0qz3mwfv7l (Q37), a6mpw6sf1x (Q39). `pup-pyq-2022.jsonl`: 0f9c5rey3f (Q47), 3vw1xjeimq (Q61), lm9wh4ujla (Q63), n0sknittag (Q64).
- **What I did not do:** change anything in `content/`, change a status, or commit. Scratch files are in `%TEMP%\alt3rev\`: `diff.js`, `show.js`, `cue.js`, `cue2.js`, `bigram.js`, `pool.js`, `words.js`, `fbcheck.js`, `crop.py` and the crops.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| i23w0y83d2 (2019 Q41) | (2) agree | true | round 2 addition true; MR fix right | hard t4 → medium-hard t3 | **PASS** |
| om3e5b4vgi (2019 Q55) | (3) agree | true (one loose word) | unchanged, correct | medium-hard t3 | **PASS** |
| 7raa4akeve (2019 Q56) | (4) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| vrw2yh7fs7 (2019 Q61) | (4) agree | true | corrected, true | hard t4 | **PASS** |
| 0qz3mwfv7l (2021 Q37) | (4) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| a6mpw6sf1x (2021 Q39) | (4) agree | true | unchanged, correct | medium t2 → medium t1 | **PASS** |
| 0f9c5rey3f (2022 Q47) | (4) agree | true | unchanged, correct | hard t4 → medium-hard t3 | **PASS** |
| 3vw1xjeimq (2022 Q61) | (3) agree | true | corrected, true | medium t2 → medium-hard t3 | **PASS** |
| lm9wh4ujla (2022 Q63) | (2) agree | true | corrected (two rounds), true | medium-hard t3 | **PASS** |
| n0sknittag (2022 Q64) | (1) agree | true | unchanged, correct | medium-hard t3 → medium t2 | **PASS** |

There are three new non-blocking feedback lines (section 8): one loose alt word, one batch-level note on print-inherent cues, and one solver checklist line. None touches a key, a cue the alt introduced, or a statement that leads to a wrong option.

## 1. What changed against production

Field-level diff (`diff.js`) of every item against `git show origin/production:`.

- **Line counts:** unchanged (62, 54 and 53 records). No other line in the three files changed.
- **On all ten:** `rev` (+1), `content.mr.tr.rev`, `fig.alt`, `review.status` (approved → draft), `review.log` (4 → 6: the operator's flag and the author's entry) and `revisions` (+1).
- **Explanations:** EN and MR on i23w0y83d2 (MR in round 1, EN and MR sentence on (4) in round 2), vrw2yh7fs7, 3vw1xjeimq and lm9wh4ujla. This matches the author report.
- **Hints:** EN and MR on 3vw1xjeimq, lm9wh4ujla and n0sknittag only (round 2). The other seven hints are byte-identical to production.
- **Levels:** `difficulty.label`, `difficulty.toughness` and `packs.msse-4.level` on i23w0y83d2, 0f9c5rey3f, 3vw1xjeimq and n0sknittag; toughness only on a6mpw6sf1x (label and pack level stay medium). Label and pack level agree on all ten.
- **Unchanged on all ten:** stem, options and `key` in EN and MR; `fixedOrder` (true), `fig.src`, `fig.kind`, provenance (including `key_note`, which matches every stored key) and notes.
- **History:** the production `revisions` and `review.log` arrays are byte-identical prefixes of the new ones. `tr.rev` equals `rev` on all ten (3 on the 2019 items and a6mpw6sf1x, 2 on the rest).
- **Rev housekeeping:** one bump per item, and round 2 extended the same revision entry. Batch 2 feedback line 12 was followed.
- **Allowed set:** every changed field is in the allowed set.

## 2. Keys: solved from the image before reading the alt

I solved each item from the PNGs and zoomed crops (×1.3 to ×4) before comparing with the alt and key. All ten agree with the stored key and with MSCE's final key in `key_note`. Exactly one option survives in each.

- **2019 Q41:** a top-to-bottom flip puts the all-black triangle at the bottom left (top edge on the level line), the part-black triangle at the top left (black along its top edge), the triangle on the upright line pointing down (left half black), the right-hand triangle with its upper half black, the circle lower right, the arrow upper right, and the loose triangle in the bottom-right corner with its black half along its upright edge. That is (2). (4) differs only in the loose triangle (black along its level edge), (1) is the left-right copy, (3) has no all-black triangle and a cross-bar.
- **2019 Q55:** D and E reversed and swapped; below, V, reversed P, reversed R, A. That is (3); (1) has a normal D, (4) swaps R and P, (2) swaps the halves.
- **2019 Q56:** order reversed, the loop moves to the U's left arm, the E shape opens left. That is (4); (2) keeps the U, (3) keeps the E shape, (1) keeps the order.
- **2019 Q61:** M → W is a top-to-bottom flip or a half turn; L → ⅃ can only be a left-right reversal. Applied to S and J: a flipped S (reads reversed) and a reversed J (bar at the top, hook curling right). That is (4). A half-turned S with a reversed J (normal S) is not offered, so (4) is unique; (2) flips the J top to bottom, (1) half-turns both, (3) is unchanged.
- **2021 Q37:** hook left, flag right, leaf right, circle lower right, short foot stroke on the left. That is (4).
- **2021 Q39:** order 2, 4, 5 kept and every digit flipped top to bottom (at ×3: 2 with its flat bar on top, 4 with its crossbar high, 5 with its bowl on top). That is (4).
- **2022 Q47:** positions (1, 2, 3, 4) → (2, 4, 3, 1), each shape keeping its way up: circle, pentagon point up, triangle point down, square. That is (4).
- **2022 Q61:** order 2, 5, 7, each digit reversed, nothing upside down. That is (3); (4)'s 5 is half-turned (bowl at the top), (1)'s 7 is unreversed, (2) is the water image.
- **2022 Q63:** diagonal bottom left to top right; bent line from the top-left corner to halfway, then a steep stroke a little to the right; arc round the left and over the top. That is (2). (1)'s last stroke is about 45° (measured on the crop), (3) is a half turn, (4) keeps the top-left to bottom-right diagonal.
- **2022 Q64:** M N Z in order, each flipped top to bottom (W shape, И, reversed Z). That is (1); (2) keeps the N, (3) and (4) reverse the order.

## 3. Alt text against the print

I checked every clause of every alt against the crops. All are true to the print.

- **2019 Q41 (seven slots × four answers):** every triangle position and its black part, the triangles on the upright and level lines, the circle and arrow directions, the loose triangle and its black half are as stated. The question's bottom-left triangle is "black only in its lower part, along its bottom edge": true (a small white triangle sits at its top). "No water line is drawn": true.
- **2019 Q55:** the four-part lower half (the old miscount is gone), every letter and facing, (2)'s upside-down A, flipped R and P and unflipped V. **Loose word (minor):** "Every letter is upright" and "an upright A": the lower letters are tilted to fit their wedges; "upright" here means "not upside down". It does not affect the solve. Note filed; do not edit now.
- **2019 Q56:** at ×4 the U's loop is on its right arm, curling left, in the question; on the left arm in (1), (3), (4); on the right in (2). The E shape opens right only in (3). "The crossed shape looks nearly the same either way round" is true and fair (it cannot decide the item).
- **2019 Q61:** the second box's L is ⅃ (upright on the right, foot running left); the old "upside-down L" was false and is gone. All four S and J slots are true at ×1.8.
- **2021 Q37:** flags, hooks, leaves, circles and feet in all five figures as stated; (2)'s equal feet and (3)'s two flags are there.
- **2021 Q39:** all twelve digit slots are true at ×3. "Every 4 with its upright stroke on the right" is true of all four.
- **2022 Q47:** the hexagons have level top and bottom edges (points left and right), and the third figure's pentagon points up. Every answer's second, third and innermost shape is as stated, including (3)'s slight tilts.
- **2022 Q61:** all digit orientations are true at ×1.7, including (2)'s 7 "bar at the bottom, stroke slanting up to the left".
- **2022 Q63:** the question's arc runs from the upper-left half-diagonal round the left and below to the lower-right half-diagonal. All bent-line starts, stops and last strokes are as stated, and the arcs in (3) and (4) wrap round the right and above.
- **2022 Q64:** at ×3, every M, N and Z stroke direction in all four answers is as stated.
- **Same slots everywhere:** `cue.js` parses four clauses per item with identical slot labels in the same order on all ten. The shared-features-once ruling from batch 2 holds: each lead-in states only features true of all four answers.
- **Visibility:** every number, letter and label named in the alts and explanations is visible: 245, 752, M, N, Z, E, D, A, R, P, V, M, L, W, S, J, and (1) to (4). Nothing is clipped.
- **Banned or key-cue words:** none. The regex (`words.js`) looked for "reflect", "mirror image", "water image", "correct", "same as", "match", "rule", "turned", "rotat", "half a turn" and "image": no hits in any alt. "Mirror line" and "water line" name printed objects. No clause states a rule.

## 4. Explanations (EN and MR)

The test, as in batches 1 and 2: an explanation fails if it states something the print contradicts, or a rule that, applied as written, leads to a wrong option.

- **i23w0y83d2:** the new sentence on (4) is true (its loose triangle is black along the level edge). MR "छायांकित" (shaded) is right for the black fill, and the matching MR sentence is natural. **Pass.**
- **vrw2yh7fs7:** the old "each letter is turned upside down" led to (2); the new text (M flipped top to bottom, L reversed left to right, applied to S and J) leads to (4) only, and its account of (1), (2), (3) is true. MR matches ("अर्धा फेरा फिरली आहेत", "खालचे वळण उजवीकडे जाते"). **Pass.**
- **3vw1xjeimq:** "figure 4 turns the 5 half a turn (its bowl is at the top)" is true; the old "leaves the 5 unreversed" was false. MR matches. **Pass.**
- **lm9wh4ujla:** "(3) is the question figure turned half a turn" is true (the old "left-right mirror image" was false); "(4) keeps the complete diagonal from top left to bottom right and puts the dot low, below the centre" is true (the dot sits about at the centre line, well below the centre). The round 2 clause "bends round the left of the centre and over the top" matches the alt for (2). MR matches. **Pass.**
- **Unchanged explanations** (om3e5b4vgi, 7raa4akeve, 0qz3mwfv7l, a6mpw6sf1x, 0f9c5rey3f, n0sknittag): all consistent with the print and the alt. 0qz3mwfv7l's "figure 2 keeps the circle on the left" leaves out (2)'s equal feet; that is incomplete, not false. a6mpw6sf1x's "each digit is turned upside down" follows "top and bottom swap, but left and right do not", so it cannot be read as a half turn.
- **Style (not a fault):** the 2019 items write "figure (2)", the 2021/2022 items "figure 4". Pre-existing; not in scope.

## 5. Levels

The MSCE packs carry `practice.pyq.floor: true`; `core/pyq.js` `belowFloor` keeps any item with toughness 1, or labelled easy, out of practice. No item is labelled easy.

- **a6mpw6sf1x, medium t2 → medium t1:** correct. (1) is the question unchanged and (2), (3) reverse the order, so every distractor falls at a glance: it plays easy. t1 keeps it out of practice and it stays in the 2021 full paper as printed. Same convention as 8a36xzh9t7 in batch 2. **Accepted.**
- **i23w0y83d2, hard t4 → medium-hard t3:** correct. (1) and (3) fall on sight; (2) against (4) needs the loose triangle's shading carried through the flip. Same shape as b0hu1jz5dy (mh t3).
- **0f9c5rey3f, hard t4 → medium-hard t3:** accepted, at the lower edge. The options reduce the item to "each shape keeps its way up" (pentagon and triangle direction), and (3) falls on its tilts; but the student must first establish that from the first pair, and the permutation is the intended work. Not hard; not a one-marker medium.
- **3vw1xjeimq, medium t2 → medium-hard t3:** correct. (1) and (4) each differ from the key in one digit, and (4)'s half-turned 5 looks like a reversed 5 at a glance: a real trap. Same shape as xobu8wg5u3 (mh t3).
- **n0sknittag, medium-hard t3 → medium t2:** correct. The order rules out (3) and (4) at once; (2) against (1) needs the N's flip, which is the concept. Not one obvious marker, so not t1.
- **Unchanged:** om3e5b4vgi, 7raa4akeve, 0qz3mwfv7l, lm9wh4ujla (mh t3) each need the change applied to two or more independent parts with a real trap. vrw2yh7fs7 (hard t4) needs two different changes, and the natural single rule leads to (2).

## 6. Hints

- **New (round 2):** 3vw1xjeimq "Picture the number in the mirror and check every digit one at a time."; lm9wh4ujla "Picture the question figure reflected in the water and compare each answer with it one line at a time."; n0sknittag "Compare each answer with the question figure one letter at a time." None names a method step (no swap, keep, flip or order instruction), and the lm9wh4ujla hint rightly does not name the bent line, the one feature separating (1) from (2).
- **Marathi:** "संख्येची आरशातील प्रतिमा डोळ्यासमोर आणा आणि प्रत्येक अंक एकेक करून तपासा", "प्रश्नाकृतीचे पाण्यातील प्रतिबिंब डोळ्यासमोर आणा आणि प्रत्येक उत्तर एकेक रेषा घेऊन तपासा" and "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अक्षर घेऊन ताडून पाहा" are natural, plain Class 4 Marathi and match the EN.
- **Unchanged (seven):** generic, or (0qz3mwfv7l, 0f9c5rey3f) a list of parts or a listing method, approved before; neither reveals a direction or the orientation rule.
- **Hint-plus-options test:** the options are "Figure (n)"; the only shared word is "figure" (`words.js`). Nothing is settled. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

Clause lengths from my own parse (`cue.js`) match the author's table exactly. Rank 1 is the longest.

| Item | (1) | (2) | (3) | (4) | Key | Key's length rank |
|---|---|---|---|---|---|---|
| i23w0y83d2 | 394 | **402** | 427 | 400 | 2 | 2 |
| om3e5b4vgi | 224 | 264 | **216** | 216 | 3 | 3–4 |
| 7raa4akeve | 184 | 184 | 184 | **184** | 4 | 1–4 |
| vrw2yh7fs7 | 72 | 77 | 71 | **78** | 4 | 1 |
| 0qz3mwfv7l | 151 | 138 | 147 | **150** | 4 | 2 |
| a6mpw6sf1x | 180 | 180 | 181 | **181** | 4 | 1–2 |
| 0f9c5rey3f | 123 | 118 | 146 | **120** | 4 | 3 |
| 3vw1xjeimq | 192 | 195 | **193** | 193 | 3 | 2–3 |
| lm9wh4ujla | 231 | **229** | 229 | 235 | 2 | 3–4 |
| n0sknittag | **152** | 152 | 155 | 155 | 1 | 3–4 |

**Rule accuracy, ties broken at random** (`cue2.js`, `bigram.js`; a guess is 25%):

| Rule | Expected hits | Rate | vs guess |
|---|---|---|---|
| Longest | 1.75 / 10 | 17.5% | −7.5 |
| Second longest | 3.25 | 32.5% | +7.5 |
| Third longest | 3.25 | 32.5% | +7.5 |
| Shortest | 1.75 | 17.5% | −7.5 |
| Most unigram overlap with the question description | 2.75 | 27.5% | +2.5 |
| Least unigram overlap | 1.25 | 12.5% | −12.5 |
| **Most bigram overlap (author's measure: share of the clause's bigrams found in the question)** | 4.00 | 40.0% | **+15.0** |
| Most bigram overlap, raw count / Jaccard / stopwords out | 4.83 / 4.50 / 4.00 | 48% / 45% / 40% | +23 / +20 / +15 |
| Most trigram overlap (share / raw) | 3.00 / 4.00 | 30% / 40% | +5 / +15 |
| Least bigram overlap | 2.00 | 20% | −5 |
| Near-twin (members of the closest slot pair) | 3.00 | 30% | +5 |
| **Per-slot consensus (most plurality slots) = slot medoid** | 7.00 | 70% | **+45** |
| Odd one out (fewest agreements) | 1.50 | 15% | −10 |

- **Length rules:** under the threshold. The key is strictly longest only in vrw2yh7fs7 (78 against 77). "Never the longest" removes the key 1.75 times in 10, so it is not a near-zero rule.
- **Near-twin:** the unique closest pair holds the key in i23w0y83d2 ((2)/(4)) and 0qz3mwfv7l ((1)/(4)); elsewhere several pairs tie at one slot. 30% overall, under the threshold.
- **Bigram overlap (re-run as asked):** I reproduce the author's 40%: strict hits in i23w0y83d2 (0.431 against 0.397), lm9wh4ujla (0.459 against 0.417) and n0sknittag (0.542 against 0.500), plus ties in 0f9c5rey3f and 3vw1xjeimq. Other reasonable definitions give 40% to 48%, and pooled over alt batches 1 to 3 (`pool.js`) it is 11.5 of 25 (46%). So it is at or over the line, and stable across batches, not noise.
  - **Mechanism:** a true reflection keeps the question's invariant descriptors, and a faithful alt has to say so: "rising steeply, a little to the right" (lm9wh4ujla, against (1)'s "gentle slant"), "black half along its upright edge" (i23w0y83d2, against (4)'s "level edge"). The distractors that score lower carry features the question lacks (a cross-bar, a second flag, tilted shapes, equal feet). In n0sknittag the margin is a set-deduplication artefact ((2) repeats one phrase).
  - **Ruling: print-inherent, not an alt fault.** It is the information a sighted candidate gets by looking. No true alt can remove it, and differing vocabulary between question and answers would break the "same feature list in the same order" rule. Margins of 0.03 to 0.04 cannot be heard. Not blocking.
- **Per-slot consensus / medoid (+45):** the key holds the plurality value in the most slots in 7 of 10 (all but a6mpw6sf1x, where the key is the odd one out, and the 2-way ties in vrw2yh7fs7 and lm9wh4ujla). This is how MSCE built the distractors: each is the key with one or two parts changed. It is in the printed paper, the order and options are fixed (`fixedOrder`, PYQ), and the alt only transcribes it. **Ruling: print-inherent, not an alt fault; not blocking.** The batch 2 review did not measure it; I filed a batch note so the owner sees the level, and a solver line so it is measured from now on.
- **Key positions:** 2, 3, 4, 4, 4, 4, 4, 3, 2, 1 (that is, (1)×1, (2)×2, (3)×2, (4)×5). Fixed by the print, so not a cue.
- **Other cue families** (doubles, midpoints, precision, bounds, statement frequency, match lists, magnitudes): not applicable. The options are figure labels, and there is no generator.

## 8. Validator and feedback

- **Validator:** `node tools/validate-content.js msse-intel --strict --sweep` and `--strict --base origin/production` give the same result.
  - **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
  - **Result:** 0 errors, 1 warning: the existing `pyq-accept` on pruaz9g6bl (2018 PSS Q36), outside scope.
- **Generator `--check`:** none applies (PYQ items, no generator).
- **Solver lines 1 to 5:** correctly closed by author lines 6 to 10. I checked each fix in the item.
- **Feedback:** I appended three lines (11 to 13). Lines 1 to 10 are byte-identical to HEAD (`fbcheck.js`).

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 11 | om3e5b4vgi | author | minor | alt-loose | "upright" → "the right way up (tilted to fit their parts)" when next opened; do not edit now |
| 12 | batch | author | info | cue-print-inherent | consensus +45 and bigram +15 to +23 are print-inherent; no edit; keep reporting both, pooled |
| 13 | batch | solver | minor | cue-checklist | measure per-slot consensus/medoid and n-gram echo in figure batches, with a print-inherent call |

## 9. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 10 passed items, rounded up to one.
- **Pick:** the sorted passed ids are [0f9c5rey3f, 0qz3mwfv7l, 3vw1xjeimq, 7raa4akeve, a6mpw6sf1x, i23w0y83d2, lm9wh4ujla, n0sknittag, om3e5b4vgi, vrw2yh7fs7], and 20261210 mod 10 = 0, which picks **msse-intel:0f9c5rey3f (2022 PUP Q47)**.
- **What to check:** open `content/msse-intel/img/pup-2022-p2-both-q47.png`.
  - The first figure, outside to inside, should be a hexagon (points left and right), square, circle, upward triangle; the second a square, upward triangle, circle, small hexagon; the third a square, circle, downward triangle, small pentagon point up.
  - Every answer should have an outer circle. (4) should hold a pentagon point up, a downward triangle and a small square.
  - (1) should have the pentagon point down, (2) an upward triangle, (3) a tilted pentagon and tilted square with an upward triangle innermost.
  - The level should read medium-hard (toughness 3).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:i23w0y83d2, msse-intel:om3e5b4vgi, msse-intel:7raa4akeve, msse-intel:vrw2yh7fs7, msse-intel:0qz3mwfv7l, msse-intel:a6mpw6sf1x, msse-intel:0f9c5rey3f, msse-intel:3vw1xjeimq, msse-intel:lm9wh4ujla, msse-intel:n0sknittag. All are `draft` and go to approved through the coordinator, with this report, the solve and the author report as evidence. `tr.status` stays draft pending the usual Marathi proofread (four changed MR explanations, three new MR hints).
- **Held:** none.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - **Key errors:** 0 of 10 (0% to 30.8%).
  - **Alt-text errors:** 0 of 10 (0% to 30.8%).
  - **Notes:** one minor alt wording, one info-level batch cue note, one solver checklist line; none blocks.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
