# msse-fix-crops-batch1: quality review, round 1

> Recorded verbatim by the operator from xp-quality-reviewer's returned text (Bash was refused and report files are barred in its session). Tree `.claude/worktrees/crops-b1`, branch `msse-fix-crops-batch1` @ d00810de, 2026-12-10. Scorecards: `2026-12-10-msse-fix-crops-batch1-review.scorecards.jsonl` (written by the reviewer).

**Result: FAIL (round 1)**
- **May be promoted now (11):**
  - msse-en: klao4wnqfg, nat2pxw02b, pw0y638mv9, r2w2cfc6oj, vwsla6xeqe
  - msse-intel: 08cpmyb19f, 1bfot1qlsz, aui2lmzf17, btsjxm7wq9, fj7ev3iaw4, is34mpwipm
  - Condition: your validator runs at d00810de (0 errors, plus the known pruaz9g6bl warning) are the git-level proof that `_pyq-keys` and other rows are untouched. I could only confirm the content agrees.
- **Held (1):** msse-intel:c55s8dhgu5. Change the level to medium-hard / 3 (`packs.msse-7.level`, `difficulty.label`, `difficulty.toughness`). Fold it into the existing rev-2 revisions entry: no rev bump, no `resetProgress`. Then a change audit of line 31.
  - If the branch merges before that fix, the 2023 PSS P2 full paper loses Q49. Either wait for the fix or merge with line 31 at its base state.
- **Spot-check sample for the owner:** 2% of 11, rounded up to 1. Seed 20261210 mod 11 = 2. Index 2 of the sorted passed ids is **msse-en:pw0y638mv9** (PUP P2 Q15, a masked crop).
- **Error rates (12 items, 95% Wilson):**
  - Key errors: 0 of 12 (0–24.3%).
  - Crop errors: 0 of 12 (0–24.3%).
  - Items held: 1 of 12 = 8.3% (1.5–35.4%).
- **Release step:** run `node tools/build-content.js` (images ship under hashed names).

**Crops (old against new, both opened)**
- All 12 are whole, and every (1)–(4) label is kept.
- The headings "Question Figure:" / "Answer Figures:" are kept on Q34, Q49, Q60 and Q67. Q26, Q57 and Q65 had no printed headings.
- No number, stem, border or rule is left in any image.
- The four whitened strips took no figure ink:
  - PSS P1 Q15: the heading is whole, ascenders included.
  - PUP P1 Q15: the top border of the "l" cell is intact.
  - PUP P2 Q5: the top edge of the frame is intact.
  - PUP P2 Q15: the right edge of the frame is intact and the blank line is gone.

**Keys:** I re-solved all 12 from the stem, options and figure only. All agree with the stored key and with `_pyq-keys`:
- msse-intel P2: Q26 4, Q34 3, Q49 3, Q57 2, Q60 2, Q65 1, Q67 4
- msse-en: PSS P1 Q15 3, PUP P1 Q15 3, PUP P2 Q5 1, Q6 3, Q15 4

**Rulings asked for**
- **is34mpwipm (Q34): pass.**
  - The English instruction matches the printed line in the old crop word for word.
  - I can't check the Marathi line against the booklet from here. Its wording matches the 2024 and 2019 PSS rows, and it sits in the draft Marathi translation queued for proofreading.
  - The alt ("oval, three of its quarters drawn"; the option summary is true of all four) and both explanations match the picture. Figure 1's curve meets the top edge short of the upright line; figure 2 has a level line; figure 4 has no upright line.
- **08cpmyb19f (Q67): pass. The deciding line is visible on tap-to-enlarge, and the explanation is enough.**
  - `core/qtypes.js:284` sizes the dialog image to at least its natural 1237 px width, so the student sees native pixels and can still pinch-zoom.
  - At close to native size I can see figure 1's dip running down to the outline. Figure 2's curved base and figure 3's bulge are also as the explanation says.
  - No `key_disputed`, re-crop or split is needed: the crop is already native, and finding one small detail is the task. Hard / 4 stands.
  - The blind solver's miss came from viewing at the inline size.
- **aui2lmzf17 (Q26): medium-hard / 3 upheld.** Q27 and Q28 are the same task under the same printed directions and carry that level. The hint names the method only.
- **c55s8dhgu5 (Q49): the author's dispute is not upheld. It moves to medium-hard / 3, the author's own fallback.**
  - The question figure already shows each cut's shape. So (1) (triangles on the slanted edges) and (2) (circles) fall on shape match alone.
  - Only (3) against (4), square against diamond, needs a thought about the folds.
  - The key is also the majority choice on every part: square centre 2 of 4, half-circle on the slanted edges 3 of 4, triangle top and bottom 3 of 4.
  - That is more than medium, as the solver had it, but less than hard.

**Records:** For all 12:
- Status is draft.
- rev was bumped once: msse-en 2→3; msse-intel 1→2, except fj7ev3iaw4 and btsjxm7wq9, 2→3.
- There is one batch revisions entry, with round 2 folded in.
- The log tail is approved → flagged → draft.
- `content.mr.tr.rev` equals rev on all 7 msse-intel rows.
- No key change and no `resetProgress`.
- The base rows' hints are unchanged (checked against the main checkout, read only).

**Hint-plus-options:** all 12 pass. No hint shares a word with its key, and none settles an option without the figure.

**Level band:** no item is labelled easy.
- The four MSCE-easy items (vwsla6xeqe, nat2pxw02b, klao4wnqfg, pw0y638mv9) are medium / 1, which keeps them out of practice (`practice.pyq.floor`). That matches the precedent.
- klao4wnqfg can be answered from the stem by world knowledge. The floor already handles that.

**No-solve cues:** 12 printed items with no generator, so no seed sweep or `--check` applies. As in the precedent, cues on MSCE's printed options are recorded for information, not as faults.

| Rule | How many it applies to | How often it picks the key | Note |
|---|---|---|---|
| Key position | 12 | indices 0:2, 1:2, 2:5, 3:3 | Index 2 is 17 points above a guess, but n=12 and the order is MSCE's printed order (P≈0.16) |
| Unique longest option | 2 | 0 of 2 | |
| Majority on every part / closest to all other options | 3 (c55s8dhgu5, btsjxm7wq9, 08cpmyb19f) | 3 of 3 | MSCE's figure items have distractors that are one feature off. Used as evidence in the c55s8dhgu5 ruling. btsjxm7wq9 stays hard, because solving it honestly means tracking four sequences |
| Option readable from the stem | 5 msse-en | klao4wnqfg; vwsla6xeqe (by design) | Both are MSCE-easy at the floor |
| Alt or hint leaks the key | 12 | 0 | |
| Numeric, statement, match-list rules | 0 | — | |

**Minor, not blocking:** the boilerplate stem line "Question Figures and Answer Figures" on fj7ev3iaw4 (Q57) is slightly off, because the item has answer figures only. It was already live.

## Feedback appended (rows 28–33)
Rows 28 (c55s8dhgu5 level, open), 29–32 (is34mpwipm, 1bfot1qlsz, 08cpmyb19f, aui2lmzf17 closed) and 33 (solver checklist, open). Rows 14 and 27 (the Marathi proofread) stay open for the operator.

## Round 2 change audit (2026-12-10): msse-intel:c55s8dhgu5, line 31

> Recorded verbatim by the operator. Tree `.claude/worktrees/crops-b1`, branch `msse-fix-crops-batch1` @ 21ffb467, against round 1 at 921295e7. Bash was refused in the reviewer's session, so there was no `git diff` and no validator run. I compared by reading line 31 at the head against the round-1 record of the row: this report, scorecard 8 and feedback rows 9, 26, 28 and 34. The git-level proof that nothing else changed is the operator's `validate-content.js msse-intel --strict --sweep --base 59e7f8c4` at 21ffb467 (0 errors, the known pruaz9g6bl warning), plus the diff summary of one content line plus reports.

**Result: PASS**

- **Level (row 28):** the change is in.
  - `packs.msse-7.level` is `medium-hard`, `difficulty.label` is `medium-hard` and `difficulty.toughness` is 3.
  - That is the same field pattern as the medium-hard / 3 siblings Q27 and Q28 (lines 5 and 6) and aui2lmzf17 (line 4).
  - It is within the msse-7 band and is not easy. The honest solve still needs a fold step: square against diamond, and the half-circle copied to all four slanted edges. That is more than medium, as ruled.
- **Records:**
  - rev is 2 and `content.mr.tr.rev` is 2. There is no `resetProgress`.
  - There is still one revisions entry (rev 2). Its note ends with a Round 3 sentence that cites this report and row 28, and says why the level dropped.
  - Status is draft. The review log is unchanged; its tail is approved → flagged → draft.
- **Nothing else moved** (checked by reading):
  - The key is `[2]` (option 3) and `fixedOrder` is true. The options are four "Figure (n)" labels in en and mr.
  - The stem, the explanation (en and mr) and the hint (en and mr) are unchanged.
  - The alt reads as corrected in round 1. It describes all four answer figures alike and names none.
  - The fig src is `img/pss-2023-p2-both-q49.png`, and the provenance, pyq block and notes are unchanged.
  - I opened the image again. It is the round-1 crop: both headings, the question hexagon, and the four answer hexagons with their (1)–(4) labels. There is no number, stem or rule in it.
- **Key, solved again without looking at the stored key:**
  - The hexagon is folded into quarters.
  - The centre-corner square opens into a big centre square, the half-circle on the slanted edge appears on all four slanted edges, and the triangle on the top fold opens into full triangles at the top and bottom.
  - That is figure 3. It matches the stored key and `_pyq-keys` 49:3.
- **Explanation and hint:** the explanation still agrees with the key, and the hint still names only a method. Neither shares a word with the key that would settle an option without the figure.
- **No-solve cues:** no change from round 1. As MSCE's printed options, the key is still the majority choice on every part (recorded as information). That was weighed in the level ruling.

**Final promotable ids for the batch (12 of 12):**
- msse-en: klao4wnqfg, nat2pxw02b, pw0y638mv9, r2w2cfc6oj, vwsla6xeqe
- msse-intel: 08cpmyb19f, 1bfot1qlsz, aui2lmzf17, btsjxm7wq9, c55s8dhgu5, fj7ev3iaw4, is34mpwipm
- Condition (as in round 1): the operator's validator runs at 21ffb467 are the git-level proof that `_pyq-keys` and every other row are untouched.

**Spot-check sample for the owner:** 2% of 12, rounded up, is 1. Seed 20261210 mod 12 = 2. Index 2 of the sorted passed ids is still **msse-en:pw0y638mv9** (PUP P2 Q15, a masked crop). Adding c55s8dhgu5 sorts after index 2, so the sample is the same.

**Error rates (12 items, 95% Wilson):**
- Key errors: 0 of 12 (0–24.3%).
- Crop errors: 0 of 12 (0–24.3%).
- Items held at the end: 0 of 12 (0–24.3%).
- Items that needed a level change after review: 1 of 12 = 8.3% (1.5–35.4%).

**Release step:** after promotion, run `node tools/build-content.js`. The images ship under hashed names.

**Still open, not blocking:**
- Rows 14 and 27: the Marathi proofread, for the operator.
- Row 33: the solver's checklist.

## Feedback appended (row 35)
Row 35 closes row 28 (and the author's row 34) for c55s8dhgu5.
