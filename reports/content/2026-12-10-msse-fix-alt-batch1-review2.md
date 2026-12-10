# 2017 PSS Paper 2 alt-text batch 1: re-review of the Q72 and Q75 explanations

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit, re-review)
- **Worktree / branch:** `.claude/worktrees/alt1`, `msse-fix-alt-batch1`, head 34e5e915. Compared with b814b66b (the state after my batch 1 review and the operator's approval of the other three) and with `origin/production`.
- **Inputs:** my review `2026-12-10-msse-fix-alt-batch1-review.md`; the author's Round 2 in `2026-12-10-msse-fix-alt-batch1-author.md`; feedback lines 12 and 13 in `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`; images `content/msse-intel/img/pss-2017-p2-mr-q{72,75}.png`.
- **Scope:** only what changed since my review, on msse-intel:ahdd5b5ob6 (Q72) and msse-intel:y7jmwzi3sp (Q75). I changed nothing in `content/`, made no status changes, and did not commit or push. Scratch: `%TEMP%\altb1r2\diff.js` (field-level diff between two git revs).

## Verdict: PASS

| Item | Explanation | Item verdict |
|---|---|---|
| ahdd5b5ob6 (Q72) | matches print, alt and key | **PASS** |
| y7jmwzi3sp (Q75) | matches print, alt, key and scoring | **PASS** |

## 1. What changed (b814b66b → 34e5e915)

- **The file:** 52 lines in both. Only lines 48 (Q72) and 51 (Q75) differ.
- **On each line, exactly two fields changed:** `content.en.explanation`, and the note on the current revisions entry (extended with a "Same rev, before release …" sentence). Nothing else moved: rev, key, `optionMarks`, `key_note`, alt, hint, stem, options, `fixedOrder`, difficulty, packs, provenance, review log and status (`draft`) are identical.
- **Against my replacement text:**
  - Q72: one clause differs. "डावा आणि उजवा भाग जोडीने जुळतात" became "डाव्या आणि उजव्या भागांतील खुणा उभ्या रेषेच्या दोन्ही बाजूंना जोडीने येतात". **Accepted.** It is better than mine: it pairs the marks, not the shapes, so it cannot be read as a mirror claim again (the curved piece bows left on both sides).
  - Q75: one clause added, "म्हणून दोन्ही उत्तरांना पूर्ण गुण मिळतात". **Accepted.** It is true to the scoring (section 2).

## 2. Explanations against the print, the alt and the scoring

### Q72 (ahdd5b5ob6), key [0]
- **Print:** black dots in the top-left and top-right quarters, an open circle in the bottom-left, and a blank bottom-right. Only answer (1)'s box holds an open circle; (2) and (3) hold a black dot, and (4) an open triangle.
- **New text:** the top quarters each have one black dot, so the marks pair across the vertical line. By the same rule, the bottom-left open circle goes to the blank bottom-right. Only (1) has an open circle.
- **Rule as written:** it leads to (1) only. It no longer makes the false symmetry claim, and the ambiguous "समोरच्या भागात" is gone. Every statement agrees with the alt passed in my review.
- **Style (not blocking):** "उभ्या रेषेच्या दोन्ही बाजूंना" appears twice in the first sentence. This is redundant but not wrong.

### Q75 (y7jmwzi3sp), key [0], `optionMarks` [2,0,0,2]
- **Print:** the lines run from corners to edge midpoints, to the right-side point or to interior points. There is a circle and a large arc. No line joins opposite corners. (1) has 3 straight edges and 1 curved; (4) has 2 straight and 2 curved.
- **New text:**
  - It describes slanting lines through the corners and the side midpoints, a circle and a large arc. No diagonals are named.
  - It says MSCE's final key accepts (1) and (4), so both earn full marks.
  - Its edge counts are (1) 3 + 1 and (4) 2 + 2, the same as the alt's own counts.
- **Scoring:** `key.correct` is [0], `optionMarks` is [2,0,0,2], and `key_note` is "… set A: 1 OR 4". There is no `acceptSets`. So "both answers get full marks" is exactly how practice scores the item.
- **"Through the corners and the side midpoints":** loose, because lines 2, 3, 5 and 6 each have one end inside the square. It is not false, though: every line starts at a corner or a side point. Nothing in it points to a wrong option.

- **Marathi:** I read both texts through. Spelling and agreement are acceptable. "पहिलीला तीन सरळ बाजू आणि एक वक्र बाजू आहे" agrees with the nearer noun, which is usual. Nothing blocks.
- **Hints:** unchanged and method-only. My batch 1 hint-plus-options result stands.
- **Leaks:** neither explanation is shown before answering, and neither changes a cue.

## 3. Ruling: no rev bump needed

**Accepted as done.** Both items stay at rev 4 (Q72) and rev 2 (Q75), with the existing revisions note extended.

- **Production:** `origin/production` has Q72 at rev 3 and Q75 at rev 1, both approved. Neither rev 4 nor rev 2 has been released. Both stayed `draft` through b814b66b, so no student has seen either text at that rev.
- **What rev is for:** it marks a change against what was released, for progress resets, caches and the `--base` check. All the changes since production fall in one unreleased draft cycle, so one bump covers them.
- **Audit trail:** the revisions note now records both edits, the alt and the explanation, with the feedback line numbers.
- **My earlier wording:** the fix lines asked for "rev 3" / "rev 5 + revisions entry". That was more than needed, and I withdraw it.
- **Standing rule:** inside one unreleased cycle, extend the current entry rather than bump. Bump again only if the item has been released, or approved and built, at the current rev.

## 4. Validator

`node tools/validate-content.js msse-intel --strict --base origin/production` gives:
- **Items:** 1224 (1171 approved, 2 draft, 31 flagged, 20 retired).
- **Result:** 0 errors, 1 warning.
- **The warning:** the existing `pyq-accept` warning on pruaz9g6bl (2018 Q36), which is out of scope.

No generator is involved, so there is no seed sweep.

## 5. Housekeeping (not blocking)

- **Stale "uncommitted":** feedback lines 12 and 13 say `fixedIn` "… uncommitted", and the author report says "Not committed". The change is committed in 34e5e915. The coordinator may correct this when closing the lines.
- **Feedback status:** lines 12 and 13 are correctly `fixed`. Lines 14 (muaj2on6ty, do not edit now) and 15 (template batch note) stay open, as intended.
- **New feedback lines:** none. Scorecards: `2026-12-10-msse-fix-alt-batch1-review2.scorecards.jsonl` (2 lines).

## 6. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the items passed this round, rounded up to one. The sorted passed ids are [ahdd5b5ob6, y7jmwzi3sp], and 20261210 mod 2 = 0, which picks **msse-intel:ahdd5b5ob6 (Q72)**.
- **What to check:** open `content/msse-intel/img/pss-2017-p2-mr-q72.png`.
  - There should be a black dot in each top quarter, an open circle in the bottom-left and a blank bottom-right.
  - Only answer (1) should hold an open circle.
  - The explanation should claim no symmetry.

## Result

**PASS.**
- **May be promoted now:** msse-intel:ahdd5b5ob6 and msse-intel:y7jmwzi3sp. Both are `draft` at rev 4 and rev 2, and go to approved through the coordinator with this report and the batch 1 review as evidence. Together with 8gr06dhrqm, p9p3gu4wqa and muaj2on6ty (approved in b814b66b), all five batch 1 items are now cleared.
- **Error rate:**
  - **This round:** 0 of 2 open faults (95% Clopper-Pearson 0% to 84.2%).
  - **Batch 1:** 0 of 5 open faults (0% to 52.2%).
  - Every changed field was checked in full, so the intervals only reflect the small n.
