# msse-en fix batch msse-fix-tl-2026: review

The reviewer returned this report as text, and the operator recorded it verbatim.

**Verdict: PASS, with one item held.** The re-tag is correct on all 28 rows. 27 ids may be promoted and approved now. `msse-en:ckqbznw4q3` is held until its toughness is set to 1, because the fix puts it into practice for the first time and it plays easy.

## Reviewer, scope, method
- **Reviewer:** xp-quality-reviewer, 2026-12-10.
- **Tree:** `.claude/worktrees/tl2026`, branch `msse-fix-tl-2026` @ b09c99de, base 5fe0ced4.
- **Read:** the author report, the batch feedback, dev report Bug 2, `packs/msse-7/pack.json` (practice.pyq, pyq.exams, pyq.media), `core/pyq.js` (reserveYears, reservedYears, belowFloor, otherMedium, inPractice) and `content/msse-en/syllabus.json`.
- **Scripts** (scratch, in `%TEMP%\tl2026-review`, not committed):
  - a field diff of the old file (`git show 5fe0ced4`) against the new one;
  - a check that each new leaf exists in the msse-7 tree;
  - a tally of all 1,179 msse-en rows by exam, paper, section, shift and topic prefix;
  - a cross-year leaf and keyword comparison;
  - a fixed-seed spot pick.

## Blind solve
I agree it can be skipped. I removed rev, review, revisions and syllabus.topic from each of the 28 rows and compared old with new: they are byte-identical. So stem, stimulus, options, key, fixedOrder, figure, hints, explanations, levels, toughness, provenance and notes are exactly the rev that passed the 2026-12-07 blind solve and audit. Nothing new was written for a solver to check.

The one new risk is items entering practice (check 2). That is a level judgement, which I did myself below.

## Check 1: are the leaves right?
All 28 new leaves exist in `syllabus.json` with `msse-7` in their `in` list. Notes on the choices the author flagged:

| Q | id | New leaf | Judgement |
|---|---|---|---|
| 15 | fni3p2wiau | tl-vocabulary.word-formation | **Author upheld over the dev report** (tl-word-puzzles). 2019 PSS Q7 is the exact precedent: an "eye" web of compound words (eyelash, eyelid, eyebrow, eyeball), tagged word-formation. The two tl-word-puzzles leaves are crosswords-riddles and grid; a word web is neither. |
| 13 | edt8n841th | tl-language-study.parts-of-speech | Right. tl-grammar.prepositions is msse-4 only. The two earlier PSS preposition items, 2017 Q20 (behind) and 2019 Q14 (beneath), already use this leaf. Those are closer precedents than the conjunction and pronoun items the author cited. |
| 21 | u2rgm1rhnh | tl-language-study.parts-of-speech | Right. The adjective items 2017 Q18 and 2022 Q17 use it (UPS 2026 Q25 does too). tl-grammar.nouns is msse-4 only. |
| 23 | pyqz3j45wg | tl-language-study.sentence-formation | Right. 2021 Q16 ("Do she recognize…?") and 2024 Q19 ("frame a meaningful question") use it, and msse-7 has no wh-questions leaf. |
| 14 | 37an265nb4 | tl-vocabulary.clue-words | Right. tl-vocabulary.picture-words is msse-4 only and covers action and describing words, not a profession. |
| 1, 2, set | dw1j5mlodv, t3j1yfms9d, ckqbznw4q3 | tl-creative-writing.news | Right. 2022 Q25, the 2023 set (8zq2c30aha) and the 2024 set (sn1ue7tz4j) use it. |
| 16 | v6z1pn3dvh | tl-language-study.sentence-formation | Right. Matches the voice items 2018 Q12, 2021 Q20, 2024 Q17 and 2025 Q12. |
| 3, 6, 19, 22, 24 and the rest | | | Each matches the peer items from 2019–2025 (table in the scorecards). |

One older item breaks the voice convention: 2022 Q18 gx1dh0cvhj is tagged tl-language-study.tenses. It is outside this batch and filed as minor.

## Check 2: effect on practice
- **2026 PSS is not reserved.** The pack-level `reserveRecentYears` is 1, but `pyq.exams["MSCE PSS Class 8"].reserveRecentYears` is 0, and that per-exam value wins (`core/pyq.js` reserveYears). `reservedYears` pins only UPS Class 7 2026. The author's guess that the year was "probably kept out" is wrong (feedback filed).
- **Before the fix these rows were in no practice at all.** Marathi medium didn't load the en-fl chapters, and `otherMedium` (pyq.media en → english-medium) kept them out of English medium.
- **After the rebuild:**
  - The 14 questions at t1 (Q1, 4, 5, 8–12, 14, 17–20, 23) stay full-paper only, because `practice.pyq.floor` is true.
  - **11 newly enter Marathi-medium msse-7 practice:**
    - medium t2: Q2, Q3, Q7, Q13
    - medium-hard t3: Q6, Q15, Q16, Q21, Q22, Q24, Q25
- **No easy labels.** The 2026 tl spread is medium/t1 14, medium/t2 4, medium-hard/t3 7, in line with 2017–2025.
- **Level verdicts for the 11:**
  - **Q2 ckqbznw4q3: FLAG, level mismatch.** The stem "issued a list of ____ ____" lifts the passage line "issued a list of DO's and DON'Ts" word for word, and the item's own explanation quotes it. Every other tl news question is t1. The 2026-12-07 audit set toughness 1 on its other verbatim-line items. Fix: set toughness to 1. The practice floor then keeps it out, and the full paper is unchanged.
  - **Q7 3x08ihowd3: pass, borderline.** You have to infer the refusal from "Sir please, let me go", and "Solve the exercise" is a plausible deflection. The dialogue peers are t1 ×2 and t2 ×3.
  - **Q13: pass.** Consistent with the preposition peers (t2).
  - **Q3: pass.** The literal-food distractors are a real trap.
  - **Q15: pass, with a note.** t3 is generous next to 2019 Q7 at t2, because only one option forms a word. Both levels are above the floor and in practice, so no fault.
  - **Q6, Q16, Q21, Q22, Q24, Q25: pass.** They match peers at t3.

## Check 3: integrity
- Only `content/msse-en/pss-pyq-2026.jsonl` changed in content: lines 30–57, exactly the 28 Marathi-medium Paper 2 rows. The other 30 lines are identical.
- On every row: rev +1; review.log keeps the old entries in order plus two appended (approved → flagged by examstdy-operator, flagged → draft by xp-content-author); revisions keeps the old entries plus one appended; status approved → draft.
- Info only: the log shows the flag entry as by examstdy-operator, though the author ran it on the operator's brief. The note says so.
- `node tools/validate-content.js --all`: 0 errors, 1 warning. The warning is the known `msse-intel:pruaz9g6bl` `pyq-accept`.
- `node tools/validate-content.js msse-en --strict`: 0 errors, 0 warnings. 1,179 items: 1,129 approved, 28 draft, 10 flagged, 12 retired.

## Check 4: "no other year has this mis-tag"
Confirmed by a full scan of all 21 msse-en files rather than a spot-check. Every row satisfies shift marathi-medium ⇔ section tl ⇔ topic tl-*, and english-medium ⇔ fl ⇔ fl-*. That covers PSE 4, PUP 5, PSS 8 and UPS 7 (PSS 8: 268 fl and 249 tl rows). There are zero mismatches.

## Error rate
- **The batch's change (topic re-tag):** 0 errors in 28 rows. 95% Wilson upper bound 12.1%.
- **Item level, counting the pre-existing level flag:** 1 in 25 questions = 4%. 95% Wilson interval 0.7%–19.5%.

## Spot-check
2% of the 24 passed questions with fixed seed 20261210 (mulberry32) gives one item: **msse-en:u2rgm1rhnh** (Q21, adjectives that cannot fit; key Stale, Hard).

## May be promoted and approved now (27)
dw1j5mlodv, f8sgi4osl1, nfbnd887w5, t3j1yfms9d, rcflushjt8, 4a15l3ay0e, 791folkdht, 0if4fzph71, 3x08ihowd3, 52tf04ecl8, o2zqle1egy, j0s6y387sd, xtzsy78lcu, yd0uxzqu13, edt8n841th, 37an265nb4, fni3p2wiau, v6z1pn3dvh, v2zr35t1iq, dkq98jgdvo, 769edv4ed4, 1bvwx4p5oa, u2rgm1rhnh, hxemkmbxf5, pyqz3j45wg, su10fvwtj1, v4y0jaksvf (all `msse-en:`).

**Held: msse-en:ckqbznw4q3.**
- Set its `difficulty.toughness` to 1 on this branch, with rev +1 and one revisions entry.
- I'll re-check it (a field diff only), then it can be promoted.
- **Don't rebuild `content-dist` or remove the KNOWN entry in `tests/msse-fullpaper-count-test.js` until all 28 are approved.** A build with only 27 would serve the Marathi paper at 74 of 75.

## Files
- **Scorecards:** `reports/content/2026-12-10-msse-fix-tl-2026-review.scorecards.jsonl`
- **Feedback (3 lines appended):** `reports/content/feedback/msse-en-fix-tl-2026.jsonl`
  - ckqbznw4q3: set toughness 1 (minor, to author).
  - The wrong guess about the reserved year and what actually enters practice (info, to author).
  - gx1dh0cvhj: voice item tagged tenses, out of batch (minor, to author).
  - No solver feedback, because no solver ran on this batch.
