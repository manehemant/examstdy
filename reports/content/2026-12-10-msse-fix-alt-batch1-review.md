# 2017 PSS Paper 2 alt-text batch 1: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt1`, `msse-fix-alt-batch1`, head 9065e3ee (working tree clean before this report). Compared with `origin/production`.
- **Inputs:** author report `reports/content/2026-12-10-msse-fix-alt-batch1-author.md`; my rules from rounds 1 to 3 (`2026-12-10-msse-fix-alt-review{,2,3}.md`); images `content/msse-intel/img/pss-2017-p2-mr-q{43,72,73,74,75}.png`; feedback file `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`.
- **Scope:** `fig.alt` on 8gr06dhrqm (Q43), ahdd5b5ob6 (Q72), p9p3gu4wqa (Q73), muaj2on6ty (Q74) and y7jmwzi3sp (Q75), plus the two rulings asked for: the key-shortest length rank on Q73 and Q75, and the Q72 and Q75 explanations. I changed nothing in `content/`, made no status changes, and did not commit or push. Scratch: `%TEMP%\altb1\` (diff script, crop script, crops).

## Verdict: FAIL (two items held for their explanations; three may be promoted)

| Item | Alt text | Item verdict | Reason |
|---|---|---|---|
| 8gr06dhrqm (Q43) | pass | **PASS** | Every star, line count and circle matches the print. |
| ahdd5b5ob6 (Q72) | pass | **FAIL (explanation)** | The alt is exact. The explanation's "symmetric about both axes" is false and, read across the horizontal axis, points to (2). |
| p9p3gu4wqa (Q73) | pass | **PASS** | All five features in all five drawings match. The key being the shortest clause is not a cue to fix (section 4). |
| muaj2on6ty (Q74) | pass | **PASS** | Every cut-out and position matches. A minor, non-blocking explanation note is filed. |
| y7jmwzi3sp (Q75) | pass | **FAIL (explanation)** | The alt is exact. The explanation says the square has diagonals (it has none) and gets the side counts of (1) and (4) wrong. |

**All five alts pass.** The two holds are for faults that were already in the explanations; this round's edit did not introduce them. They are cheap to fix now, because the items are draft.

## 1. What changed

I compared the fields with `%TEMP%\altb1\diff.js`, which reads `git show origin/production:` and parses both versions.

- **The file:** 51 lines in both. Only the five target lines differ.
- **On each target line:** only `rev`, `fig`, `revisions` and `review` changed.
  - `fig`: only `alt` changed.
  - `rev`: +1 on each (Q43 2→3, Q72 3→4, Q73 2→3, Q74 1→2, Q75 1→2).
  - `revisions`: the earlier entries are byte-identical, and one 2026-12-10 entry is appended.
  - `review.log`: the four earlier entries are byte-identical. Two entries are appended: the operator's approved→flagged flag (11942af7, standing approval) and the author's flagged→draft. The status is now `draft`.
- **Unchanged:** stem, options, explanation, hint, `key`, `fixedOrder`, `fig.src`, difficulty, packs and provenance (including Q75's `optionMarks` [2,0,0,2]).
- **Housekeeping:** the author report says "Not committed", but the change is committed in 9065e3ee. This does not affect the review.

## 2. Alt against the print

I made enlarged crops (×2 to ×5) of every question figure and answer figure. I solved each item from the alt alone before checking the key.

### Q43 (8gr06dhrqm): PASS
- **Question figures:** the point turns down, left, up. There are 1, 2 and 3 lines, each running from the point to the opposite notch. The circles are left (1); above and at the right notch (2); left, right and at the bottom notch (3). All exact.
- **Answers at ×3:**
  - (1): tilted, point at the upper left, 3 lines to the lower-right notch. 4 circles: upper (left of centre), upper right, left, bottom.
  - (2): point right, 4 horizontal lines to the left side, circles upper left, upper right, left, bottom.
  - (3): point up, 4 lines slanting from the right-hand point and the right edge to the left side, circles upper left, left, right, bottom.
  - (4): point up, 4 lines from the upper right to the left notch, 3 circles: upper right, left, right.
- **Verdict:** exact. The "turned a quarter turn" rule statement is gone.
- **Solve from the alt:** down → left → up → right; 4 lines; 4 circles. Only (2), key [1].

### Q72 (ahdd5b5ob6): alt passes; the item is held (section 3)
- **Question figure at ×4:**
  - The top piece straddles the vertical line, and both of its sides bow left.
  - The left side runs on as an S-curve to a flat foot on the vertical line.
  - The trapezoid has a narrow flat top in the top-left quarter. It widens into the bottom-left quarter, with the S-curve as its inner side, and holds the open circle there.
  - The top-right quarter has a dot and a strip with a slanting outer side, standing on the horizontal line.
  - The bottom-right quarter is blank.
  - There is no triangle in the question figure; the old alt was wrong to name one.
- **Answers at ×2:**
  - (1), (2), (4): the curve bulges right, with a narrow empty strip beyond it. The box holds an open circle, a solid dot and an open triangle respectively.
  - (3): the box is empty, the curve bulges left, and the dot is in the wider middle section.
- **Verdict:** all exact.
- **Solve from the alt:** the dots pair across the vertical line, so the blank quarter takes the bottom-left's open circle. Only (1), key [0].

### Q73 (p9p3gu4wqa): PASS
- **Checked at ×5** (question) and ×3 (answers):
  - **Eye:** a ring with a black centre in the question, (2) and (3); a plain dot in (1); a small dash in (4).
  - **Neck lines:** three in every drawing.
  - **Patch:** a black band along the top and a curved line across the lower part, except in (3), which is outlined in black along the top, left and bottom with no curved line.
  - **Tail:** two lines above the tail in every drawing; a ring with a dot in the tail section in (1) and (4) only.
  - **Black mark:** below the tail tip in (1); in front of the head in all the others.
- **The author's eye call:** the black centres of the question's, (2)'s and (3)'s eyes differ only within the variation of the hand drawing, so the author was right to describe them the same way.
- **Solve from the alt:** only (2) matches on all five features. Key [1].

### Q74 (muaj2on6ty): PASS
- **Question figure at ×3:**
  - The top-left quarter has solid top, left and right edges.
  - The quarter-round piece sits in its top-right corner, with straight sides on the top edge and the fold.
  - A triangle pointing left sits in the middle of the vertical fold.
  - A square sits at the centre.
  - A triangle sits in the bottom-left corner, against the left edge and the horizontal line.
  - The old alt's "half circles" were wrong; the corner cut is a quarter-round piece.
- **Answers:**
  - (1): half circles at top and bottom, a round centre.
  - (2): squares at top and bottom, a round centre.
  - (3) at ×3: a half circle and a diamond above; a wide rectangle just above the line; nothing below; side triangles above the line only.
  - (4): half circles, diamonds, a square centre, side triangles straddling the line.
- **Verdict:** all exact.
- **Solve from the alt:** only (4), key [3].

### Q75 (y7jmwzi3sp): alt passes; the item is held (section 3)
- **Question figure at ×4:**
  - **Line 1:** from the top-left corner to 46% of the way down the right side ("about halfway").
  - **Lines 2 and 3:** from the top-left and bottom-left corners to one point, about 40 px (of 900) from the circle's centre ("near the centre").
  - **Line 4:** from the middle of the top edge to the bottom-right corner.
  - **Line 5:** from the top-right corner to the circle's right side, just below its centre level.
  - **Line 6:** from the right-side point to the crossing of the circle and the arc.
  - **Circle:** touches the left and bottom sides; its top is 33% of the way down.
  - **Arc:** from the top-middle, through the line 2/3 meeting point, to the bottom-right corner.
  - **Diagonals:** none. The old alt's "both diagonals" was wrong.
- **Answers at ×2:** checked clockwise from each top corner.
  - (1): 3 straight edges and 1 curved; the curve bows in.
  - (2): 3 straight and 1 curved; the curve bows out; the long edge is nearly upright.
  - (3): a slanted edge, a tiny step, then a curve bowing in to a sharp tip; a level bottom; an upright side.
  - (4): 2 straight edges; one curve bows in and the other bows out.
- **Verdict:** every edge is exact.
- **Proportions check on (1):** the top edge is 2.7 times its short left edge, and line 1 is 2.7 times the corner-to-circle part of line 2.
- **Solve from the alt:** (1) fits under line 1, between line 2, line 6 and the circle. (4) also fits, which matches MSCE's 1-or-4 final key. Key [0], with `optionMarks` [2,0,0,2].
- **Hidden-figure limit:** no alt can carry exact proportions. This one gives every end point, which is the most a listener can use.

## 3. Ruling on the explanations: fix Q72 and Q75 in this round

**The test:** an explanation fails if it states something about the figure that the print contradicts, or a rule that, applied as written, leads to a wrong option. It is shown on the same screen as the alt, so a contradiction with the alt also confuses a screen-reader student. These items are draft now, so a one-line fix costs no extra flag cycle. If the fix is deferred, the items are approved with known errors and need a flag later.

- **Q75: FAIL.** "प्रश्नाकृतीत चौरसात कर्ण …" names diagonals, and the square has none. "दोन्हींना एक वक्र बाजू आणि दोन सरळ बाजू" is also wrong: (1) has 3 straight edges and 1 curved, and (4) has 2 and 2. Both statements contradict the new alt directly. Replacement text is in feedback.
- **Q72: FAIL.** "आकृती दोन्ही अक्षांभोवती सममित आहे" is false: the curved piece's two sides both bow left, and the bottom-left quarter does not mirror the top-left. Applied across the horizontal axis, the stated rule puts the top-right's black dot in the blank quarter, which is option (2). "समोरच्या भागात" is also ambiguous, because the diagonally opposite quarter holds a dot. The author called this "loosely" overstated. I rule it a real fault, because the rule as written can lead to a wrong option. Replacement text is in feedback.
- **Q74: pass, with a minor note.** "प्रत्येक काप … चार ठिकाणी दिसतो" does not hold for this item, where every cut lies on a fold. The next sentence covers fold cuts, and nothing points to a wrong option. **Do not edit it now:** any edit sends the item back for re-review. Fix it the next time the item is opened.
- **Q43 and Q73:** the explanations are consistent with the print and the key. Q73's "जागा किंवा दिशा बदलली" is loose, because some changes are of form, but it is not wrong.
- **For the fix:** change only `content.en.explanation`, add rev +1 and a revisions entry, and keep `review.status` at draft. I will then re-review the explanation line only. Run the Marathi through the usual proofread.

## 4. Cue check and the length-rank ruling

These are the answer-clause lengths in characters (my parse matches the author's table):

| Item | (1) | (2) | (3) | (4) | Key | Key's rank (1 = longest) | Gap |
|---|---|---|---|---|---|---|---|
| Q43 | 210 | **191** | 186 | 171 | (2) | 2 | +5 / −19 |
| Q72 | **117** | 115 | 112 | 119 | (1) | 2 | ±2 (all four within 6%) |
| Q73 | 275 | **239** | 260 | 258 | (2) | 4 | −19 (7%) |
| Q74 | 266 | 256 | 288 | **260** | (4) | 3 | +4 / −6 |
| Q75 | **221** | 239 | 285 | 235 | (1); (4) also accepted | 4; (4) is 3 | −14 (6%) |

### Rule hit rates
"Guess" is the rate for picking one of four options at random (25%), or keeping two of four (50%).

| Rule | This batch (n = 5) | Pooled with the round 2/3 items (n = 9) |
|---|---|---|
| Pick the longest | 0/5 | 1/9 |
| Pick the shortest | 2/5 (40%; 95% CI 5.3% to 85.3%) | 2/9 (22%), below a guess |
| Pick the second longest | 2/5 (40%) | 5/9 (56%) |
| Skip the two shortest (keeps the key) | 2/5 (40%), below the 50% guess | 6/9 (67%) |

**Rules out an option:** "never the longest" removes a non-key 5 of 5 times. It removes only one option, though, as any wrong option would.

### Ruling on Q73 and Q75 (key is the shortest clause): no change to either item
- **Q73:** the key is the only clause with nothing changed. The distractors' extra length is extra printed ink: the ring in the tail in (1) and (4), and the mark in a second place in (1). A sighted student also sees those figures as "busier". The gap is 7%, which no listener can hear. The only ways to remove it are to pad the key, which the batch note forbids, or to shorten true descriptions of the distractors.
- **Q75:** the key's edges are simply short to describe. The also-accepted (4) is 3rd longest, and the gap is 6%.
- **Second longest at 40%:** this is on the 15-point line, but it rests on n = 5 and gaps of 2 to 5 characters (Q72's four clauses are within 6% of each other). Nobody can rank those by ear. The pooled 56% for "second longest" and 67% for "skip the two shortest" come from round 2's padded keys, which are already covered by open note line 10. This batch pulls both rates down.
- **Result:** no item-level fault. I filed one batch note (p9p3gu4wqa, minor): in exact-match items the key tends to be the shortest clause, so the template batch should track the key's rank separately for identical-figure items and state every slot positively.

### Other no-solve checks
- **Options:** all are "आकृती (n)", so nothing in the option text can be read from the stem.
- **Key positions:** (1)×2, (2)×2, (4)×1. These are fixed by the print (`fixedOrder`, PYQ), so they are not a cue.
- **Evaluative words:** none. No clause says "reflection", "same as", "correct" or similar, and no rule is stated (Q43's "quarter turn" is gone).
- **Echoed words:** each clause gives the same features in the same order. Where an answer clause echoes the question's words (Q72's "small open circle", Q74's "square at the centre"), it names the same printed mark a sighted student sees.
- **Hints:** unchanged and method-only. With the options, none of them settles anything.
- **Levels:** hard, medium-hard, medium-hard, hard, medium-hard. All are within the PYQ band (`content/PYQ.md`: never easy), and all are unchanged.

## 5. Validator
- `node tools/validate-content.js msse-intel --strict --sweep` and `--strict --base origin/production` give the same result:
  - **Items:** 1224 (1168 approved, 5 draft, 31 flagged, 20 retired).
  - **Result:** 0 errors, 1 warning.
  - **The warning:** the existing `pyq-accept` warning on pruaz9g6bl (2018 Q36), which is outside scope.
- No generator is involved, so there is no seed sweep.

## 6. Feedback
I appended four lines to `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`, which now has 15 lines. The earlier 11 lines are unchanged.

| Item | To | Severity | Rule | Note |
|---|---|---|---|---|
| y7jmwzi3sp | author | major | `explanation-wrong` | Replacement text included. |
| ahdd5b5ob6 | author | major | `explanation-wrong` | Replacement text included. |
| muaj2on6ty | author | minor | `explanation-loose` | Non-blocking; do not edit now. |
| p9p3gu4wqa | author | minor | `length-cue` | Batch note for the identical-figure template; no change to this item. |

- **Solver and generator lines:** none. There was no solver in this round and no generator.
- **Earlier open lines:** none of them name these five items. The zikcve4gms batch note (line 10) stays open, and this batch followed it: no padding, rank spread reported.
- **Scorecards:** `reports/content/2026-12-10-msse-fix-alt-batch1-review.scorecards.jsonl` (5 lines).

## 7. Spot-check (for the owner)
- **Sample:** seed 20261210, 2% of the items passed this round, rounded up to one. The sorted passed ids are [8gr06dhrqm, muaj2on6ty, p9p3gu4wqa], and 20261210 mod 3 = 2, which picks **msse-intel:p9p3gu4wqa (Q73)**.
- **What to check:** open `content/msse-intel/img/pss-2017-p2-mr-q73.png`.
  - (1) should have a plain-dot eye, a ring in the tail section and the black mark below the tail.
  - (3) should have the body patch outlined in black with no curved line inside.
  - (4) should have a dash eye and a ring in the tail section.
  - (2) should match the question on all five features.

## Result

**FAIL** (two of five held, for their explanations only; all five alts pass).
- **May be promoted now:** msse-intel:8gr06dhrqm, msse-intel:p9p3gu4wqa and msse-intel:muaj2on6ty. They are `draft`, and return to approved through the coordinator with this report as evidence.
- **Held:**
  - msse-intel:ahdd5b5ob6 and msse-intel:y7jmwzi3sp, for the one-line explanation fixes in feedback. After that, I re-review the explanation line only; their alts are passed here and need no re-check unless they change.
- **Error rate in scope:**
  - **Items with an open fault:** 2 of 5 (40%; 95% Clopper-Pearson 5.3% to 85.3%). Both faults are older explanation errors, not introduced in this round.
  - **Alt-text errors:** 0 of 5 (0% to 52.2%).
  - **Key errors:** 0 of 5 (0% to 52.2%).
  - Every item was checked in full, so the intervals only reflect the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
