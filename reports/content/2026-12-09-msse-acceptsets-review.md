# Quality review: msse-intel:72pcyavnwk acceptSets (2022 PSS Paper 2 Q50)

- Date: 2026-12-09. Reviewer: xp-quality-reviewer (strict exam setter).
- Worktree `.claude/worktrees/accept-content`, branch `msse-acceptsets-content` @ 08edd447. Base 5ae62080 (production).
- Diff reviewed: `git diff 5ae62080 08edd447`. Content: one line (`content/msse-intel/pss-pyq-2022.jsonl` line 34). Reports: the author's (rounds 1 and 2), solver's and fact-checker's reports, plus the feedback and solver files.
- Read: `content/PYQ.md` (the `key_disputed` definition, MSCE old format, acceptSets paragraph), `packs/msse-7/pack.json` (levels), the three `_pyq-keys/msce-pss-2022-p2*.json` files.
- Nothing in `content/` or the app was edited, no status was changed, and nothing was committed. My only writes are this report, the scorecards file and appended feedback lines.

## Verdict: PASS

**May be promoted now:** `msse-intel:72pcyavnwk` (draft → auto-checked → solved-agree → reviewed). The owner then approves. `key_disputed` stays, so the item stays out of practice. `content.mr.tr.status` stays draft until a human proofreads the Marathi.

**Error rate:** 0 wrong keys and 0 failed text checks in 1 item. With n = 1 the 95% Wilson interval is 0 to 79%, so this batch alone says nothing statistically. The confidence comes from three independent agreeing key readings (import, fact-checker's rasterised page, key files) plus my own solve.

## 1. Key plus acceptSets equals MSCE's printed set (both languages): YES

- The key files `msce-pss-2022-p2-marathi-medium.json` and `-english-medium.json` both give `printed["50"]` = `"1&3|1&4|3&4"` and `rows["50"]` = `"1&3"`. The shift-less `msce-pss-2022-p2.json` gives row `"1&3"`, with no printed entry. I read these myself.
- The fact-checker read row 50, set A, from rasterised images of both final-key PDFs (अंतिम उत्तरसूची, 31 July 2022 exam, PDF created 16 Sep 2022). Both read "1&3, 1&4, 3&4".
- The item has `key.correct` [0,2] (351, 347 = 1&3) and `acceptSets` [[0,3],[2,3]] (351+117 = 1&4, 347+117 = 3&4). The union is exactly the printed set, with nothing extra or missing.
- en and mr options are identical and in the same order (351, 315, 347, 117), and `fixedOrder: true` keeps that order when served. So the indices mean the same thing in both languages.
- Provenance now cites both media's key PDFs separately, as the fact-checker suggested.
- **My keyless solve** (scratch `%TEMP%\accept-review\solve.js`): I searched X^Y ± Z^W, X·Y + Z·W and k·X + c (|k| ≤ 40, |c| ≤ 100) over the digits and their combinations, keeping rules with f(3,4) = 91.
  - 351 comes from a³ + b³.
  - 347 comes from aᵃ + b³.
  - 117 comes from 13(a + b), or the same value from 13ab − 65.
  - **315: no rule.** It is an anagram of 351, a careless-digit distractor.
- The defensible pairs are any two of {351, 347, 117}: 1&3, 1&4, 3&4. That is exactly MSCE's set.

## 2. Explanations, hint, key_dispute, notes: true, clear, consistent

| Field | Finding |
| --- | --- |
| en explanation | Correct. The three rules are stated with arithmetic I checked (27 + 64 = 91; 8 + 343 = 351; 7 × 13 = 91, 9 × 13 = 117; 4 + 343 = 347). "315 fits none of these rules" is properly limited to the named rules. It ends with the three pairs, in the same order as the app's note. |
| mr explanation | Says the same as en, sentence by sentence. (क) "पहिल्या अंकाचा त्याच अंकाइतका घात अधिक दुसऱ्या अंकाचा घन" correctly renders aᵃ + b³. Latin digits match the stem. The proofread is still pending (`tr.status` draft). |
| hint (en, mr) | Hint-plus-options test passes. "Split the first number into its digits and try a few ways of combining them to reach 91" names no rule and no operation, shares no word with any option and rules none out. |
| `key_dispute` | True. It names all three rules with their arithmetic, says "no single correct pair", and correctly describes the scoring in full papers and the exclusion from practice. It doesn't call MSCE wrong or ExamStdy official. |
| `notes` | True. The first listed pair is checked against the row, acceptSets lists 1&4 and 3&4, and the `key_disputed` reason is now "three options fit, the question asks for two". The false "no rule gives 347" is gone from every editable field. |
| `revisions[rev 3].note` | Edited in place in round 2. That is acceptable because rev 3 was never approved, and the validator shows no rev or revisions error against production. |
| `review.log` | Only appended to. The import note "no rule found for 347" is history, and leaving it is correct. |

- **Minor (not blocking):** the full-paper review shows the three pairs three times: the app's "MSCE accepted any of these answers" line, the explanation's last sentence and `key_dispute`'s last sentence. Feedback to the author (minor, optional) suggests trimming the `key_dispute` tail.
- **Minor, stale wording:** feedback lines 201 and 202 say "round 2, uncommitted". It is now committed as 08edd447. This has no effect on the item.

## 3. Option (a) or (b): keep `key_disputed` (option b)

I uphold option (b). The item stays out of practice. My reasons:

1. **There is no defensible single answer.** The product rule for practice is one defensible answer, or the exact multi-key set. A "select two" question with three equally supported answers has no exact set. Each accepted pair is defensible only because the question is broken. Practice would teach a student that "34 : 91" has three answers. In this item, that is a fact about a flawed paper, not number-analogy skill.
2. **The guess rate fails the cue standard.** With any of three pairs accepted, a random choice of two from four options scores full marks 3 times in 6 (50%). The exact-pair baseline is 1 in 6 (17%). That is 33 points above a guess, more than twice the 15-point fault line. Removing the one rule-less option (315, the anagram of 351) then guarantees full marks. As a practice item it would play easy, and the owner's rule (2026-11-20) serves no easy questions.
3. **The rules are fitted, not taught.** Two of the three rules use a fitted constant (×13) or a coincidence (aᵃ = a³ only when a = 3). The item tests rule-guessing, not a skill the pack teaches.
4. **Full papers are not harmed.** acceptSets reproduces MSCE's marking exactly, so the full paper stays faithful.

**A wording gap in PYQ.md, not in the item:** the `key_disputed` row reads "we believe the official key is wrong, or no option is correct". Here MSCE's key is right; the question has more valid answers than it asks for. The MSCE paragraph already names this item as carrying `key_disputed` for that reason, so the use is sanctioned. Even so, the field definition should say "or the question has more valid answers than it asks for", so that a later reviewer doesn't drop the flag by reading the definition literally. This is a doc change for the coordinator or owner, not this batch. It is logged as a minor feedback line.

## 4. Level fit and answer cues

- **Level:** `msse-7` level hard, toughness 4. The pack's levels are medium, medium-hard and hard, so hard is in band. For a full paper, as printed, finding even one rule needs a search over digit operations (cubes, sums with a constant). That doesn't play medium. Nothing is labelled easy.
- **Cues (item level; no generator, so no seed sweep):**

| Rule | Result |
| --- | --- |
| Sorted rank, position | Keys at positions 1, 3, 4 (all pairs of them). Position 2 is never keyed, and it is the rule-less 315. In practice this would be the guess problem in section 3. In full papers it is MSCE's own layout. |
| Longest / odd-one-out | All options are three digits. 315 is odd only by having no rule. |
| Doubles, factor pairs | None. 351/117 = 3. That is a ×3 pair between two accepted answers (both keyed in the 1&4 set), so it would point to a keyed pair. In a full paper it changes nothing, because every pair holding 351 or 117 is accepted. |
| Midpoints, even spacing | None (117, 315, 347, 351). |
| Round or lone whole numbers | All are integers, none round. |
| Bounds | Nothing is impossible. |
| Near-twins | 351/315 (an anagram) and 347/351 (Δ4). The closest pair is 347/351, which is the primary key 1&3. It is a cue toward the primary pair, but every accepted pair already scores, so it decides nothing. |
| Stem-readable | No. |
| Hint giveaway | No (section 2). |

- No cue matters in a full paper, because MSCE's marking is reproduced exactly. In practice the 50% guess rate would be a fault, which is one more reason to keep it out.

## 5. Validator and tests

- `node tools/validate-content.js msse-intel --strict --base origin/production`: 705 items, **0 errors**, 1 warning. The warning is `pyq-accept` on `msse-intel:sgt2yjdm38`, an approved item outside this batch. The 72pcyavnwk warning is gone, with no rev, revisions or review-transition error.
- `node tools/validate-content.js msse-intel --strict --sweep`: the same, 0 errors and the same 1 warning.
- `node tests/accept-sets-test.js`: **37 passed, 0 failed**. The tests include an exhaustive subset scoring for this item's options: +2 for exactly 351+347, 351+117 and 347+117, and 0 for everything else. They also cover the en and mr review notes.
- Generator `--check`: not applicable (a past-paper item, no generator).

## 6. Side opinion: `msse-en:k7wqddgubq` (MSCE accepts every pair) and a live scoring gap

**Recommendation: don't retire it. Apply the prepared six-pair acceptSets edit, keep `key_disputed` and keep it out of practice.**
- Full papers are meant to reproduce the sitting. MSCE didn't cancel Q10; it gave the marks to any two options marked. If we retire it, our 2023 Paper 1 (English medium) total and every student's score fall 2 marks short of what MSCE awarded, which distorts comparison with real results. MSCE-cancelled questions are a different case, where nobody got the marks.
- "It measures nothing" is true, but practice already excludes it through `key_disputed`. In a full paper it does what the real paper did.
- If the owner prefers retiring, the author's note stands: add the sets first, because the `pyq-accept` warning doesn't skip retired items.

**Priority note for the coordinator:** `sgt2yjdm38` and `k7wqddgubq` ship today in `content-dist` (msse-intel analogy and msse-en fl-creative-writing chunks) with no `ac` row. So in production full papers, a student who marks an MSCE-accepted pair other than the first is marked wrong right now. The flag → prepared edit → re-review path for both should go ahead soon (the owner's go-ahead is needed to flag approved items).
- Before the sgt2yjdm38 edit runs, its prepared `key_dispute` says "no single rule was found that gives I and R". That is the same kind of claim that turned out false here. A blind solver should search for I/R rules first, and the wording should follow round 2's neutral style (the author already noted this).

## 7. Feedback (appended to `reports/content/feedback/msse-pyq-old-2022.jsonl`)

1. `to: author`, minor, `review-redundancy`: the three pairs appear three times in the full-paper review. Trim `key_dispute`'s last-sentence pair list. Optional.
2. `to: author`, minor, `doc-definition`: the PYQ.md `key_disputed` definition doesn't literally cover "more valid answers than asked". This is a doc fix for the coordinator or owner.
3. `to: solver`, minor, `leaked-field`: the blind-strip checklist should drop free-text key quotes in `provenance.sources[].ref`, `provenance.pyq.key_note` and `key_url`/`ref` strings for past-paper items. The solver disclosed this leak, but it is not yet in the strip rules.

## 8. Owner spot-check sample (2%, fixed seed 20261209)

- Passed items: 1. 2% of 1 rounds up to the minimum of 1 item: **`msse-intel:72pcyavnwk`**.
- Owner checks:
  - (a) Row 50, set A, of the MSCE final-key PDF reads "1&3, 1&4, 3&4".
  - (b) The full-paper review shows the accepted-answers line and `key_dispute` in a form you are happy for students to see.
  - (c) Option (b), out of practice, is your choice.

## Scorecards

`reports/content/2026-12-09-msse-acceptsets-review.scorecards.jsonl`: 1 line, `msse-intel:72pcyavnwk` pass.
