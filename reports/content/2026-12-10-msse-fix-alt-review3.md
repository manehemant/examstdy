# 2017 PSS Paper 2 alt-text fix, round 3: review (Q57 phrase only)

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017`, head eaec46cc. The working tree is clean, and the question file is byte-identical to HEAD.
- **Compared with:** d052fcb4 (the commit round 2 reviewed) and `origin/production`.
- **Inputs:** round 2 `reports/content/2026-12-10-msse-fix-alt-review2.md`; author "Round 3" in `reports/content/2026-12-10-msse-fix-alt-author.md`; feedback line 11 in `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`; image `content/msse-intel/img/pss-2017-p2-mr-q57.png`.
- **Scope:** the `fig.alt` opening phrase of msse-intel:drqhiawoco (Q57, rev 4). I changed nothing in `content/` and made no status changes. I did not commit or push.

## Verdict: PASS

| Item | Verdict | Reason |
|---|---|---|
| msse-intel:drqhiawoco (Q57) | **PASS** | The new phrase matches the printed card. Nothing else changed. |

## 1. What changed since round 2

- **`git log` on `content/msse-intel/pss-pyq-2017.jsonl`:** one new commit since d052fcb4: eaec46cc ("alt-text round 3, drqhiawoco (Q57) card outline bulges outwards").
- **Field-level diff, d052fcb4 to HEAD** (scratch node script, `%TEMP%\altrev3\diff.js`):
  - **The file:** 51 lines in both, and only the drqhiawoco line differs.
  - **Fields changed on that line:** `rev` (3 to 4), `fig` and `revisions`.
  - **`fig`:** only `alt` changed. `fig.src` is still `img/pss-2017-p2-mr-q57.png`.
  - **The alt:** the new alt equals the rev 3 alt with exactly one substitution. "a card with four points (at the top, bottom, left and right) and inward-curved sides between them" became "a round card with four small pointed tips (at the top, bottom, left and right); its sides bulge outwards between the tips". The script checked this programmatically (string replace gives a true match). It is my round-2 wording, word for word.
  - **`revisions`:** the earlier entries are byte-identical, and one rev 4 entry is appended (2026-12-10, xp-content-author).
  - **Unchanged:** stem, options, explanation, hint, `key.correct` [0], `fixedOrder` true, difficulty, packs, provenance and the review log. The status is still `flagged`.
- **Against origin/production:** the same five items as in round 2 differ, and nothing else does. On each, only `fig.alt`, `rev`, `revisions` and `review` (the operator's flag) differ, and each earlier revisions prefix is intact.
- **Other files in eaec46cc:** the author report (Round 3 section) and one appended response line in the feedback file. The earlier feedback lines are unchanged.

## 2. The phrase against the image

- **Question figure:** the card's outline is a circle. Each arc between two tips bulges outwards and flares briefly inwards into a small pointed tip at the top, bottom, left and right. "A round card with four small pointed tips … its sides bulge outwards between the tips" is exact.
- **Answers (1), (3), (4):** the same outline, with the tips at the top, bottom, left and right. That fits "the same card, points at the top, bottom, left and right" in (1), and "the same card" in (3) and (4).
- **Answer (2):** the same outline, turned so that the tips sit at the corners of the square. That fits the unchanged clause "the card turned so that its four points are at the corners".
- **"Points" in the answer clauses** now refers back to the "tips" of the opening sentence. For a listener the reference is clear, and no wording change is needed.
- **The rest of the alt** is unchanged since round 2, where I checked it clause by clause: letter positions, mirror-reversal, the T lean, (3)'s vertical and horizontal dividers, and the mirror line on the right. A fresh look at the image agrees.

## 3. Key and cue check
- **Solve from the alt alone:** a vertical mirror keeps N at the top and T at the bottom, swaps S and R, and reverses every letter. Only (1) fits, matching key [0] (MSCE 1).
- **Cues:** the change touches only the shared preamble, which every option relies on equally. The answer clauses are byte-identical, so the round-2 lengths (208, 218, 191, 185; key second longest) and my round-2 length ruling stand. No evaluative words were added, and the hint is unchanged.

## 4. Validator
`node tools/validate-content.js msse-intel --strict --base origin/production` gives:
- **Items:** 1224 (1166 approved, 38 flagged, 20 retired).
- **Result:** 0 errors, 4 warnings.
- **Warnings:** the existing `pyq-accept` ones on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk and sgt2yjdm38, which are outside scope.

No generator is involved, so there is no sweep.

## 5. Feedback
- I added no new lines.
- **The round-2 alt-mismatch note on drqhiawoco is resolved** by the author's `status: fixed` response.
  - **Housekeeping only:** that response says "uncommitted", but the fix is now committed in eaec46cc.
- **The length-cue batch note** on zikcve4gms stays open for the 106-item template batch, as intended.

## 6. Spot-check (for the owner)
- **Sample:** seed 20261210, 2% of the items newly passed this round, rounded up to one. Only one item passed, so the sample is **msse-intel:drqhiawoco (Q57)**.
- **What to check:** open `content/msse-intel/img/pss-2017-p2-mr-q57.png`.
  - The question card should be round, with outward-bulging sides and four small tips (top, bottom, left, right).
  - Answer (1) should have S on the left and R on the right, with N, S and R mirror-reversed.

## Result

**PASS.**
- **Promotable from this branch now (final list):** msse-intel:zikcve4gms, msse-intel:drqhiawoco, msse-intel:bslrvka2td, msse-intel:0clu08tjc1 and msse-intel:dsyczf4p5s.
  - All five are `flagged`, so each returns to approved through the coordinator's re-approve.
  - **Evidence:** this report for drqhiawoco, round 2 for the other three changed items, and round 1 for dsyczf4p5s.
- **Error rate in this round's scope:** 0 of 1 item, so the 95% Clopper-Pearson interval is 0% to 97.5%. All items were checked in full, so the interval only reflects n = 1.
- **Across the branch (5 items, final state):** 0 of 5 open faults (0% to 52.2%), and 0 of 5 key errors.
- **Built output:** `content-dist/` is not rebuilt on this branch. The alts ship with the next release build.
