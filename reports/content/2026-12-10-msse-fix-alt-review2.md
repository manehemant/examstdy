# 2017 PSS Paper 2 alt-text fix, round 2: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017`, head d052fcb4 (working tree clean, same as HEAD), compared with `origin/production` (fetched) and with my round-1 commit 4b313f9d
- **Inputs:** round 1 `reports/content/2026-12-10-msse-fix-alt-review.md`; author "Round 2" in `reports/content/2026-12-10-msse-fix-alt-author.md`; feedback responses in `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`; images `content/msse-intel/img/pss-2017-p2-mr-q{56,57,58,69,71}.png`
- **Scope:** `fig.alt` on zikcve4gms (Q56, rev 4), drqhiawoco (Q57, rev 3), bslrvka2td (Q58, rev 3) and 0clu08tjc1 (Q71, rev 4), plus the check that dsyczf4p5s (Q69) is unchanged. I changed nothing in `content/` and made no status changes.

## Verdict: FAIL (one item held; four may be promoted)

| Item | Verdict | Reason |
|---|---|---|
| msse-intel:zikcve4gms (Q56) | **PASS** | The round-1 phrase is fixed and matches the figure. The keyed clause is longest by 1 character, which is not a cue (ruling in section 4). |
| msse-intel:drqhiawoco (Q57) | **FAIL (alt text, one phrase)** | The alt says the card has "inward-curved sides". The printed card is round, and its sides bulge **outwards**. The key is unaffected, and everything else in the alt matches. |
| msse-intel:bslrvka2td (Q58) | **PASS** | Every label shape and digit state matches the image (checked on rotated crops). |
| msse-intel:0clu08tjc1 (Q71) | **PASS** | The author's dispute is upheld: my round-1 description was wrong. The new alt matches the figure. |
| msse-intel:dsyczf4p5s (Q69) | **PASS (unchanged)** | Byte-identical to the line I passed in round 1. |

## 1. What changed

I ran a scratch field-level diff (`%TEMP%\altrev2\diff.js`, `r1diff.js`).

- **Against origin/production:** only the five items in scope differ. On each of them, only `fig.alt`, `rev`, `revisions` and `review` differ.
  - `revisions`: the earlier entries are byte-identical, and the new entries are appended.
  - `review`: status approved → flagged, with one appended examstdy-operator flag line (f92b911e, 642d707c). The earlier log is byte-identical.
  - Nothing else changed: no change to stem, options, explanation, hint, `key.correct`, `fixedOrder`, `fig.src`, difficulty, packs or provenance.
- **Against round 1 (4b313f9d):** exactly four lines changed (zikcve4gms, drqhiawoco, bslrvka2td, 0clu08tjc1). **The dsyczf4p5s line is byte-identical.**
- **Q56's only alt change** since round 1: "flowering plant with a black dot just above the top flower, two pairs of small leaves" → "plant with one flower at the top of its stem and a black dot just above the flower, one pair of small leaves on the stem". This is my wording from round 1.
- **Validator:** `node tools/validate-content.js msse-intel --strict --base origin/production` gives 1224 items (1166 approved, 38 flagged, 20 retired), **0 errors, 4 warnings**. The warnings are the existing `pyq-accept` ones on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk and sgt2yjdm38, outside scope. No generator is involved, so there is no sweep.

## 2. Per item: alt against the image

For each item, I made enlarged scratch crops (×2 to ×5) in `%TEMP%\altrev2\`. For Q58, I also made 90° rotations so each digit could be read upright. I then solved each item from the alt alone, before comparing with the key.

### zikcve4gms (Q56): PASS
- **At ×4:** one two-petalled flower, a solid dot above it, one pair of small leaves, and the wide two-lobed leaf with an open-ring knob at its right tip. The new phrase is exact.
- **The rest of the alt** is unchanged from round 1, where I checked it clause by clause.
- **Solve from the alt alone:** a water image flips top and bottom. That gives TL/BR corners, the plant upside down, the knob still on the right and the dot at the bottom. Only (3) fits, matching key [2] (MSCE 3).

### drqhiawoco (Q57): FAIL, one phrase
- **What matches the image:**
  - Letter positions in the question and in all four answers.
  - Mirror-reversal: (1) N, S and R reversed; (4) R and N reversed, S normal; (3) all normal; (2) T, N and R upside down.
  - The T lean: question left, (1) right, (3) left, (4) right.
  - The dividers: (3) has one vertical and one horizontal line, point to point; (2) has corner-to-corner lines with the card's points at the corners.
  - The vertical mirror line to the right.
- **The fault:** "a card with four points … and **inward-curved sides** between them". At ×5, the side between each pair of points is an **outward** arc, with only a short concave flare where it meets each small point. That outline is the same in the question and in all four answers. A screen-reader student is told to picture a concave four-pointed star; a sighted student sees a round card with four small tips.
- **Effect:** the key is unaffected, because the shape is the same in every option. But this round's standard is "exactly what is printed". I held Q56 in round 1 for a misdescription of the same weight, and I hold this one for the same reason.
- **Solve from the alt alone:** a vertical mirror keeps N at the top and T at the bottom, swaps S and R, and reverses every letter. Only (1) fits, matching key [0] (MSCE 1).
- **Fix (one phrase):** replace "a card with four points (at the top, bottom, left and right) and inward-curved sides between them" with "a round card with four small pointed tips (at the top, bottom, left and right); its sides bulge outwards between the tips". Add rev 4 and a revisions entry. The answer clauses are untouched, so the length balance is unchanged.

### bslrvka2td (Q58): PASS
- **Question figure:** the label has a concave top edge and a rounded bottom. 425 reads upwards with the digit tops to the left, all normal. That matches.
- **Answers:** on the rotated crops, each answer reads 5, 2, 4 with the digit tops to the right.
  - (1): the label is turned over (rounded end at the top), and all three digits are reversed.
  - (2): concave edge at the top, and all three digits are reversed.
  - (3): the 5 and the 2 are reversed. The 4 is normal: its slanted stroke is left of the upright.
  - (4): the 2 and the 4 are reversed. The 5 is flipped top to bottom: bowl above, flat bar below, with the joining stroke on the left. That makes it a vertical flip, not a 180° turn, as the alt says.
  - All of this is exact.
- **Solve from the alt alone:** a vertical mirror keeps the label shape and the top-to-bottom order, turns the digit tops to the right, and reverses every digit. Only (2) fits, matching key [1] (MSCE 2).

### 0clu08tjc1 (Q71): PASS. The dispute is settled in the author's favour.
- **The dispute:** at ×4, each top quarter has **one full diagonal**, from the middle of the big square's top edge down to that quarter's outer bottom corner. Together the two diagonals make an upside-down V. Each quarter also has **a short line** from the outer top corner that stops where it meets the diagonal, a little below the diagonal's midpoint. Neither quarter has two crossing diagonals. My round-1 wording ("both top quarters have crossing diagonals") was wrong, and the author's correction is right. "Near its middle" is a fair description of where the short line meets the diagonal.
- **The rest of the question figure** matches:
  - The bow-like two-lobed shape sits on the middle line, with one lobe in each top quarter.
  - The bottom-left diagonal runs from that quarter's corner to the centre. Its notched arrowhead tip reaches the horizontal line just left of the centre, which "ending there" covers.
  - The heart has its lobes up, its point down, and a rounded flap on each side.
  - The bottom-right quarter is blank.
- **Answers (×3):**
  - (1): line from corner to corner, arrowhead at the top-left, heart upside down.
  - (2): the same line and arrowhead, heart upright.
  - (3): the line starts on the top edge about a third of the way in. The arrowhead sits in the top-left corner, off the line, and the heart is upright.
  - (4): line from corner to corner, heart on its side, lobes left, point right.
  - All of this is exact.
- **Solve from the alt alone:** the top quarters mirror each other, so the blank quarter mirrors the bottom-left one. That gives a line from the bottom-right corner to the centre, the arrowhead at the centre (top-left of the quarter), and the heart upright. Only (2) fits, matching key [1] (MSCE 2).
- **Cue check:** (3)'s "not at the corner" and "not on it" contrast with the shared preamble ("a line running down to its bottom-right corner, a notched arrowhead near the top-left corner"). They state what is drawn. A sighted student sees the same oddity, and still needs the mirror rule to know that the corner start is the required one. No leak.

### dsyczf4p5s (Q69): PASS, unchanged
The line is byte-identical to 4b313f9d, so my round-1 verdict stands.

## 3. Giveaway check (all four)
- **Evaluative words:** none. No answer clause says "reflection", "mirror image of", "correct", "same as the question" or similar.
- **Answer descriptions:** each answer is described with the same features, in the same order, as printed. The reader still has to apply the water, mirror or completion rule.
- **Hints:** unchanged and generic ("imagine the reflection and check each part" and similar). With the options, the hint settles nothing.

## 4. Length cue, and the ruling on Q56

These are the answer-clause lengths (characters, without the trailing separator):

| Item | (1) | (2) | (3) | (4) | Key | Key's rank by length | Gap to nearest neighbour |
|---|---|---|---|---|---|---|---|
| Q56 | 133 | 117 | **138** | 137 | (3) | longest | +1 |
| Q57 | **208** | 218 | 191 | 185 | (1) | 2nd longest | −10 / +17 |
| Q58 | 140 | **146** | 121 | 184 | (2) | 2nd longest | +6 / −38 |
| Q71 | 186 | **207** | 226 | 193 | (2) | 2nd longest | +14 / −19 |

- **Rule hit rates (n = 4):**
  - "Pick the longest": 1 of 4 (25%, a guess).
  - "Pick the shortest": 0 of 4. As a "rules an option out" rule, it removes a non-key every time, but only one option, which is also true of any wrong option.
  - "Pick the second longest": 3 of 4.
  - "Skip the two shortest": keeps the key 4 of 4 (50% guess; Clopper-Pearson 39.8% to 100%).
- **Ruling on Q56:** no trim. The key leads (4) by 1 character and (1) by 5. The three clauses that describe cut corners plus a changed plant are within 4% of each other, and no listener can hear that. Trimming would only push the key to some other arbitrary rank.
- **Batch ruling:** no single item carries a usable cue. Every gap is 1 to 17 characters (under 10%), and four items are too few for a reader to learn a pattern from. So I do not fail anything on length.
- **The risk for later batches:** the author's method (lengthen the key until it is neither shortest nor longest) leaves it in the top half every time. Repeated over the 106-item template batch, that would become a real "skip the two shortest" rule. I sent a feedback note asking for a different method there: pad every clause to the same feature list, and report the key-rank spread.

## 5. Feedback
Two lines were appended to `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`. The earlier 8 lines are unchanged.
- drqhiawoco, `to: author`, major `alt-mismatch`: the "inward-curved sides" phrase, with the exact replacement.
- zikcve4gms, `to: author`, minor `length-cue`: the batch note above. It asks for no change to this item.

There was no solver and no generator in this round, so there are no solver or generator lines.

Scorecards: `reports/content/2026-12-10-msse-fix-alt-review2.scorecards.jsonl` (5 lines).

## 6. Spot-check sample (for the owner)
- **Seed and method:** seed 20261210. The sample is 2% of the items newly passed this round, rounded up to one. Sort the ids and take the seed mod 3: [0clu08tjc1, bslrvka2td, zikcve4gms], 20261210 mod 3 = 2, which picks **msse-intel:zikcve4gms (Q56)**. dsyczf4p5s was the round-1 sample.
- **What to check:** open `content/msse-intel/img/pss-2017-p2-mr-q56.png`. Confirm that the question plant has one flower with a solid dot above it and one pair of small leaves, and that (3) is upside down with TL/BR corners cut, the knob on the right and the dot at the bottom.
- **Optional, outside the sample:** the top half of `pss-2017-p2-mr-q71.png`, to see the upside-down V and the two short corner lines that this round settled.

## Result

**FAIL** (one of four changed items held).
- **May be promoted now:** msse-intel:zikcve4gms, msse-intel:bslrvka2td, msse-intel:0clu08tjc1 and msse-intel:dsyczf4p5s. All four are flagged, so each returns to approved through the coordinator's re-approve, with this report (and round 1 for dsyczf4p5s) as evidence.
- **Hold:** msse-intel:drqhiawoco, for the one-phrase fix in section 2, then a re-review of that phrase only.
- **Error rate in scope:** 1 of 4 changed items (25%; 95% Clopper-Pearson 0.6% to 80.6%). Key errors: 0 of 4 (0% to 60.2%). All items were checked in full, so the interval only reflects the small n.
- **Reviewer's own error:** my round-1 description of the Q71 top quarters was wrong. It caused no content change beyond the author's correct rewrite.
- **Built output:** `content-dist/` is not rebuilt on this branch. The alts ship with the next release build.
