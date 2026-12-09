# Review: acceptSets round for msse-intel:sgt2yjdm38 and msse-en:k7wqddgubq (MSCE PSS 2023)

- Date: 2026-12-10. Reviewer: xp-quality-reviewer. Worktree `.claude/worktrees/acceptsets`, branch `msse-acceptsets-content` at 65b785cb (pushed; includes origin/production 715d4878 through merge e19d3345). The branch's delta from production is the three content lines (2022 `72pcyavnwk`, 2023 `sgt2yjdm38`, 2023 `k7wqddgubq`) plus reports.
- Read: `CLAUDE.md`, `content/PYQ.md`, both items and the parent set `msse-en:h6v2hidpqb`, the `_pyq-keys/msce-pss-2023-*` rows, the solve, author (rounds 1 and 2) and fact-check reports, my 2026-12-09 review, and `core/pyq.js` (`inPractice`, `planFor`, `disputeHtml`), `core/loader.js`, `tools/build-content.js`.
- Nothing in `content/` was edited. No status was changed. Nothing was committed. Scratch: `%TEMP%\acceptsets-review\` (`e2e.js`, `rules.js`, `sample.js`, `append.js`).

## Verdict: FAIL (0 of 2 promotable now)

Both keys and both scoring sets are right, and both items correctly stay out of practice. What blocks each item is a small text or label fix, not the key:

| Item | Result | Blocking reason | Fix size |
| --- | --- | --- | --- |
| `msse-intel:sgt2yjdm38` | **flag** | Notation. Three places (`key_dispute`, en explanation, mr explanation) write "so 2 + 6 + 18 = 26 = R". That equates 26 with R, yet R is the 18th letter, and in the J clause next to it "= 10 = J" is the letter's position. This is student-facing, in a question about letter positions. | One phrase, three fields |
| `msse-en:k7wqddgubq` | **flag** | Level mismatch. It is labelled hard, toughness 4. The printed work (read a short letter, name the parts it has or lacks) plays medium, and every pair scores. | Relabel medium, toughness 2 |

**May be promoted now:** none. Once both fixes are made, I re-check the text only: no new blind solve, and no fact-check beyond the Marathi phrase. Both items can then go draft → auto-checked → solved-agree → reviewed, and the owner approves. `key_disputed` stays on both. `content.mr.tr.status` stays draft.

**Error rate (this round, n = 2):**
- Key errors: 0/2, 95% Wilson interval 0% to 65.8%.
- Items with any blocking defect: 2/2, interval 34.2% to 100%.
- Both defects are minor, and neither affects scoring.

## 1. Keys and acceptSets against MSCE's final key

| Item | Stored | Key-file `printed` / `rows` | Fact-checker (PDF image) | Match |
| --- | --- | --- | --- | --- |
| sgt2yjdm38 (P2 Q44) | `correct [0,1]`, `acceptSets [[0,3],[1,3]]`, i.e. 1&2, 1&4, 2&4 | `msce-pss-2023-p2-marathi-medium.json` and `-english-medium.json`: printed `"1&2\|1&4\|2&4"`, row `"1&2"` | Row 44, set A, "1&2 / 1&4 / 2&4" in both media | Yes |
| k7wqddgubq (P1 Q10) | `correct [0,1]`, `acceptSets [[0,2],[0,3],[1,2],[1,3],[2,3]]`, all six pairs | `msce-pss-2023-p1-english-medium.json`: printed `"1&2\|2&3\|3&4\|1&3\|1&4\|2&4"`, row `"1&2"` | Row 10, set A, all six pairs (English medium; the Marathi-medium row 10 is a different question) | Yes |

- **My keyless solve of sgt2yjdm38.** I worked from the stem and options only, with key, explanation, hint, notes, dispute and `key_note` stripped. Positions are D 4, H 8, N 14, B 2, F 6. The options are I 9, R 18, W 23, J 10.
  - The J rule: D + H + 2.
  - The R rule: the three positions add to 26, or, counting from Z, D + H + 1.
  - The I rule: D + H + D/2.
  - `rules.js` searched p·a + q·b + c with p and q in halves from −3 to 3 and |c| ≤ 30. It read the answer forwards, from Z, and as 26 minus the position. Integer-coefficient rules hit **only J and R** (13 and 14 rules). I appears only with half weights (simplest 1.5·D + H), and W only with half weights. This agrees with the solver and the fact-checker, so the item's wording ("two natural rules … I fits only a less natural rule") is accurate.
  - My pick is J and R (2&4), which is one of MSCE's accepted pairs.
- **My keyless reading of k7wqddgubq.** The printed question is only "Choose two correct alternatives." The letter (set `h6v2hidpqb`) has a heading (address and date), two body paragraphs and the name "Sneh.". It has no salutation and no leave-taking. So the item reads three ways:
  - parts it has: 1&3;
  - parts it lacks: 2&4;
  - parts of a letter in general: any pair.

  All six is the only fair scoring, and it is what MSCE did.
- **Option order.** `fixedOrder: true` on both. The en and mr options of sgt2yjdm38 are identical ([I, R, W, J]), so the indices hold in both languages. In my probe, `shuffleItem` left both orders unchanged.

## 2. Single-defensible-answer handling: out of practice, all pairs in full papers

`e2e.js` ran each real item through the worktree's own `S.shuffleItem` → `B.questionRow` → a loader-shaped question → `QTYPES.result` / `SCORING.marks` with the pack's `msse-pss-two-correct` scheme → `PYQ.inPractice`. It covered all 15 subsets of the four options.

| Item | Shipped row | Subsets scoring +2 (all others 0) | `inPractice` |
| --- | --- | --- | --- |
| sgt2yjdm38 | `c [0,1]`, `ac [[0,3],[1,3]]`, `py.kd 1`, `py.dn` set | 1&2, 1&4, 2&4 | false |
| k7wqddgubq | `c [0,1]`, `ac` the five other pairs, `py.kd 1`, `py.dn` set | all six pairs | false |

- **Full papers keep the items.** `PYQ.planFor` filters only by exam, year, paper and shift, never by dispute, so a full paper includes both. k7wqddgubq has `shift: english-medium`, so it is in the English-medium Paper 1 sitting.
- **Practice leaves them out.** Every practice pool (runner `loadChapters` / `practiceTakes`, mock `loadPool`, `topicIds`) goes through `inPractice`, and `isDisputed` excludes both items.
- **Review feedback.** On 1&2 it reads "MSCE accepted any of these answers: I and R; I and J; R and J." (sgt2yjdm38) and lists all six pairs for k7wqddgubq. Picking three options scores 0, which is right for a choose-two question.
- **Tests.** `tests/accept-sets-test.js` 37/37 (scoring, the `ac` row, en and mr review notes), `tests/pyq-test.js` 39/39 ("disputed keys … out of practice", runner and mock pools keep only `inPractice` items, full papers in printed order), `tests/pyq-key-multi-test.js` 4/4.
- **Validator.**
  - `node tools/validate-content.js msse-intel --strict --base origin/production`: 1224 items, **0 errors**, 2 warnings.
  - `msse-en`: 1179 items, **0 errors, 0 warnings**.
  - `--strict --sweep` on both banks gives the same results. Generator `--check` doesn't apply: these are past-paper items with no generator.
  - The 2 warnings are `pyq-accept` on `msse-intel:pruaz9g6bl` (2018 Q36, `"2&4|1&3"`) and `zo6u4p27s8` (2021 Q38, `"2&3|2&4|3&4"`). Both came in with production's 2017 to 2021 import and are outside this round. **Coordinator:** if they are approved, production full papers mark MSCE's other accepted pairs wrong today (the same gap section 6 of my 12-09 review raised for these two items), so queue them for the same acceptSets treatment.

## 3. Text: explanations, dispute notes, hints and whys

### sgt2yjdm38
- **Correct and consistent across `key_dispute`, en, mr and `notes`:** the J rule (4 + 8 + 2 = 14; 2 + 6 + 2 = 10 = J), the R rule (4 + 8 + 14 = 26; R = 18; from Z 27 − 14 = 13 = 4 + 8 + 1 and 27 − 18 = 9 = 2 + 6 + 1), and the weaker I rule (D + H + D/2: 4 + 8 + 2 = 14, 2 + 6 + 1 = 9). The false "no rule gives I and R" is gone from every shipped field. "Two natural rules … less natural rule" now reads consistently (the author's round-2 change was right).
- **Blocking (notation):** "so 2 + 6 + 18 = 26 = R" appears in all three student-facing texts, and the mr text also has "म्हणून 2 + 6 + 18 = 26 = R". Replace it with "the missing letter is 26 − (2 + 6) = 18 = R" (feedback line 218). The solver introduced the phrase in its proposed wording, and two later stages copied it through, so there is also a solver checklist line (221).
- **Minor, optional:**
  - The en parenthetical gives N's from-Z count (4 + 8 + 1 = 13) but not R's (2 + 6 + 1 = 9).
  - `notes` keeps a redundant import-era sentence (line 220). Notes are not shipped.
- **Marathi (tr draft): fine for a later human proofread.** The meaning matches the en text. Small points for the proofreader:
  - The first sentence has no verb ("… पैकी कोणतेही दोन ग्राह्य" → "ग्राह्य धरले आहेत").
  - "D च्या निम्मे" → "D चे निम्मे".
  - "स्वाभाविक" is acceptable; "सहज" would read more naturally to a Class 7 student.
  - "Z पासून उलट मोजल्यास … 9 वे" is correct.
- **Hint** ("Write each letter's position in the alphabet."; mr is the same). Hint-plus-options test: it names a method and leaves I, R and J all open. It shares no word with any option. Pass.
- **Whys:** the item has none.

### k7wqddgubq
- **Explanation:** "The question does not say what to choose…". `key_dispute` names the missing instruction and the three readings. Both match the booklet (fact-checker p.4 and p.5) and the stimulus: there is no "Dear …", no leave-taking, and "Sneh." is a signature, not a subscription. `notes` gives 1&3 and 2&4 correctly. Pass. There is no `content.mr`, because the question is in the English-medium booklet only.
- **Hint:** with every pair scored, no hint can give a pair away. Pass (low value, but harmless).
- **Whys:** the item has none.
- **Level (blocking):** see section 4.

## 4. Level and the no-easy rule

- **sgt2yjdm38:** hard, toughness 4, in the msse-7 band. One rule (J) is quick, but a pick-two answer needs a second, less obvious rule (sum to 26, or counting from Z). It does not play medium. Pass.
- **k7wqddgubq:** hard, toughness 4. As printed, the work is to read a six-line letter and name the standard parts it shows or lacks. That is a medium Class 8 task, and no answer can lose. A hard item that plays medium is a level mismatch, so this is a **flag**.
  - Fix: medium, toughness 2. Not toughness 1: the student still has to know the letter parts, and toughness 1 would stack the floor rule on top of `key_disputed`.
  - No key change and no rev bump.

## 5. No-solve cues

These are past-paper items, so MSCE's own layout is exempt from the cue checks. I still checked what a student could exploit, because that decides whether practice is safe.

| Rule | sgt2yjdm38 | k7wqddgubq |
| --- | --- | --- |
| Guess rate of a random pair | 3/6 = 50% vs 17% exact-pair baseline (+33 points, over the 15-point line) | 6/6 = 100% (+83 points) |
| Position / rank never keyed | Position 3 (W) is never in an accepted pair | None |
| Odd one out / longest | W is the only option with no integer rule; option lengths are equal | Option lengths 28 to 43 characters; nothing singles out a pair |
| Near-twins / mirror | I and R are mirror letters (9th from A and from Z); both are accepted, so no pair is decided | n/a |
| Stem-readable, hint giveaway | No | No |

- **Full papers:** no cue matters, because MSCE's marking is reproduced exactly.
- **Practice:** both guess rates are faults, which is one more reason `key_disputed` must stay.

## 6. Revision and review log

- **Append-only.** Each content file differs from production by its one item line. On both items, the review logs keep every earlier entry unchanged and add `approved → flagged` (operator, 12-10) and `flagged → draft` (author, 12-10). `revisions` adds rev 3 with `resetProgress: true` (a key change, as the validator requires). `--base origin/production` reports no rev, revision or transition error.
- **sgt2yjdm38's rev 3 note** still says "no simple rule was found for I". Round 2 changed only text, so it correctly added no new rev or log line. The note was committed and pushed in 094dcdde, so it stays as history. The promotion log note should mention round 2 (65b785cb), so the record is complete.
- `mr.tr.rev` is 3, set deliberately because the Marathi explanation was rewritten. That is right.

## 7. Policy ruling: `key_disputed`, and keep or retire k7wqddgubq

- **Keeping `key_disputed` on both items is right.** The flag's job in the product is "keep it in the full paper, keep it out of practice, show the note in the review". Neither item has a single defensible answer, and both would play easy in practice (section 5). Retiring is the only other tool, and it removes the item from the full paper too.
- **The PYQ.md definition is incomplete, not the use.** The MSCE paragraph of PYQ.md already sanctions `key_disputed` for multi-set items, and the owner approved 72pcyavnwk on that basis. Proposed row text (feedback line 222, for the coordinator or owner):

  > `true`: we believe the official key is wrong, no option is correct, or the question is defective as printed (it accepts more answers than it asks for, or gives no clear instruction), so it has no single defensible answer. Full papers still score it by the official key (with `key.acceptSets` when the key accepts several sets); topic and daily practice and mocks leave it out (`PYQ.inPractice`).

- **Product follow-up, not blocking** (line 223, to developer). `PYQ.disputeHtml` heads these notes "Disputed key." and ends them with "Marked here by the official key." For all three multi-set items, nobody disputes MSCE's key. The note text explains this, but the heading misleads. One option: a per-item heading ("Disputed question.").
- **k7wqddgubq: keep, don't retire.** MSCE did not cancel Q10; it gave 2 marks to any pair. Retiring it would make our English-medium 2023 Paper 1 count one question short. Every student's total would then fall 2 marks below what MSCE awarded, and `planFor` would report it as "dropped", which MSCE never did. PYQ.md keeps `retired` / `dropped: true` for questions the examiner dropped.

## 8. Feedback routed (appended to `reports/content/feedback/msse-pyq-old-2023.jsonl`, lines 218 to 223)

| Line | To | Item | Severity | Rule |
| --- | --- | --- | --- | --- |
| 218 | author | sgt2yjdm38 | minor (blocking) | notation: "= 26 = R" in `key_dispute`, en and mr |
| 219 | author | k7wqddgubq | minor (blocking) | level-mismatch: relabel medium, toughness 2 |
| 220 | author | sgt2yjdm38 | minor (optional) | notes-redundant |
| 221 | solver | sgt2yjdm38 | minor | proposed-wording-notation (check every "=" chain in proposed text) |
| 222 | author (coordinator or owner, docs) | k7wqddgubq | minor | doc-definition: the PYQ.md `key_disputed` row |
| 223 | developer | k7wqddgubq | minor (optional) | review-label: "Disputed key." heading |

Open lines 211 to 213 (duplicates of fixed lines 208 to 210, which the author noted) are outside this round and are left for the coordinator.

## 9. Owner spot-check sample (2%, fixed seed 20261210)

- Passed items this round: 0, so there is nothing to sample now.
- **Drawn in advance for the re-check:** mulberry32, seed 20261210, from the sorted pool of both items. ceil(2% of 2), with a minimum of 1, gives 1 item: **`msse-intel:sgt2yjdm38`**.
- Owner checks once it passes:
  - (a) Row 44, set A, of the MSCE final key reads "1&2 / 1&4 / 2&4".
  - (b) The full-paper review's `key_dispute` and explanation read correctly, including the fixed R sentence.
  - (c) You are content that it stays out of practice.

## Scorecards

`reports/content/2026-12-10-msse-acceptsets2-review.scorecards.jsonl`: 2 lines, both **flag** (sgt2yjdm38 notation; k7wqddgubq level), keys pass on both.
