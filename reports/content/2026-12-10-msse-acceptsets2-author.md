# Author: acceptSets for msse-intel:sgt2yjdm38 and msse-en:k7wqddgubq (MSCE PSS 2023)

- Date: 2026-12-10. Author: xp-content-author. Worktree `.claude/worktrees/acceptsets`, branch `msse-acceptsets-content`. Nothing committed. `content/_pyq-keys/*` not touched. No review.js promote or approve run.
- Inputs: the solver's report `reports/content/2026-12-10-msse-acceptsets2-solve.md` (section 4 wording), the two feedback lines (`reports/content/feedback/msse-pyq-old-2023.jsonl`, lines 214 and 215), review `reports/content/2026-12-09-msse-acceptsets-review.md` section 6, and round 2 of 72pcyavnwk as the model for neutral wording.
- Method: `%TEMP%\acceptsets2-author\apply2.js`, derived from the prepared `%TEMP%\accept-content\scripts\apply-acceptsets.js`. It keeps the same keys, acceptSets and guards (status flagged, key equals `{correct}`, old notes sentences present) and adds a guard that the old explanation text is present. Dispute, explanation, notes, revision and log wording are replaced with the solver's section 4 wording. The dry run and the real run both reported rev 2 -> 3 and flagged -> draft for both items. `git diff --stat` shows one changed line in each content file.

## 1. msse-intel:sgt2yjdm38 (`content/msse-intel/pss-pyq-2023.jsonl`, P2 Q44, `DH : N : : BF : ?`, options I, R, W, J)

| Field | Before (rev 2) | After (rev 3) |
| --- | --- | --- |
| `rev` | 2 | 3 |
| `key` | `{"correct":[0,1]}` | `{"correct":[0,1],"acceptSets":[[0,3],[1,3]]}` (I&R, I&J, R&J = MSCE `1&2\|1&4\|2&4`) |
| `provenance.pyq.key_disputed` | true | true (unchanged) |
| `provenance.pyq.key_dispute` | "MSCE's final key accepts any of these pairs: 1 and 2, 1 and 4, 2 and 4, so options 1, 2, 4 all count as correct and the question no longer has one exact set. It is kept in the full past paper as printed but left out of practice." | "Two rules fit DH : N. D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J. The three positions add to 26 (4 + 8 + 14), so 2 + 6 + 18 = 26 = R. No simple rule was found that gives I, yet MSCE's final key accepts it, so three options count for a choose-two question. Full papers give full marks for any of the three pairs MSCE accepted (I and R, I and J, R and J); the question is left out of practice." |
| `content.en.explanation` | "MSCE's final key accepts any two of I, R and J (pairs 1 & 2, 1 & 4 or 2 & 4). One rule: D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J. No single rule found gives I and R as well." | "MSCE's final key accepts any two of I, R and J. Two rules fit: D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J; and the three positions add to 26 (4 + 8 + 14 = 26), so 2 + 6 + 18 = 26 = R (R is the 9th letter from Z, just as N is the 13th from Z and 4 + 8 + 1 = 13). No simple rule was found that gives I." |
| `content.mr.explanation` | "MSCE च्या अंतिम उत्तरसूचीनुसार I, R व J पैकी कोणतेही दोन ग्राह्य. एक नियम: D (4) + H (8) + 2 = 14 = N, म्हणून B (2) + F (6) + 2 = 10 = J. I व R देणारा नियम सापडला नाही." | "MSCE च्या अंतिम उत्तरसूचीनुसार I, R व J पैकी कोणतेही दोन ग्राह्य. दोन नियम लागू होतात: D (4) + H (8) + 2 = 14 = N, म्हणून B (2) + F (6) + 2 = 10 = J; आणि तिन्ही अक्षरांच्या क्रमांकांची बेरीज 26 होते (4 + 8 + 14 = 26), म्हणून 2 + 6 + 18 = 26 = R (Z पासून उलट मोजल्यास R हे 9 वे अक्षर आहे, जसे N हे 13 वे आहे आणि 4 + 8 + 1 = 13). I देणारा सोपा नियम सापडला नाही." (the false line "I व R देणारा नियम सापडला नाही" is gone) |
| `content.mr.tr` | `{"status":"draft","rev":2}` | `{"status":"draft","rev":3}`: set on purpose, since the Marathi explanation was rewritten. It stays draft for a human proofread. |
| `notes`, sentence 1 | "MSCE's final key accepts several pairs (1 & 2 or 1 & 4 or 2 & 4); the item is keyed with the first listed pair (1 & 2) so that the official key-row check passes, carries key_disputed, and is flagged." | "MSCE's final key accepts several pairs (1 & 2 or 1 & 4 or 2 & 4; key files' printed["44"] "1&2\|1&4\|2&4"): key.correct is the first listed pair (1 & 2, checked against the key row) and key.acceptSets lists 1 & 4 and 2 & 4, so full papers score all three (rev 3). key_disputed is kept because three options are accepted for a choose-two question and no simple rule was found for I, so the item stays out of practice." |
| `notes`, last sentence | "Explanation doubt: no single rule found for I and R." | "Rules found for J (sum + 2) and R (positions add to 26); none for I." |
| `revisions` (appended) | rev 2 entry only | + `{rev: 3, at: 2026-12-10, by: xp-content-author, resetProgress: true, note: "MSCE's final key (Marathi and English medium, set A) accepts three pairs (1 & 2, 1 & 4, 2 & 4): key.acceptSets [[0,3],[1,3]] added so full papers score all three; key_disputed kept (three options are accepted for a choose-two question and no simple rule was found for I), so the item stays out of practice. key_dispute, explanations (en, mr) and notes reworded to give the rules for J (D + H + 2) and R (positions add to 26)."}` |
| `review.status` / `review.log` (appended) | flagged | draft; + `{from: flagged, to: draft, by: xp-content-author, at: 2026-12-10, note: "acceptSets added (rev 3, resetProgress) after the coordinator's flag: key.acceptSets now scores the three pairs MSCE's final key accepts; key_disputed kept (full papers only, out of practice); key_dispute and explanations give the J and R rules. Back to draft for promotion; reports/content/2026-12-10-msse-acceptsets2-author.md."}` |

Unchanged: stem, options (en and mr, as printed), `fixedOrder: true`, hint (en and mr), level (hard, t4), sources. Earlier review-log lines are untouched. The 2026-12-07 import line ("keyed with the first pair only") is history.

Arithmetic, rechecked: D = 4, H = 8, N = 14, B = 2, F = 6, J = 10, R = 18. 4 + 8 + 2 = 14 and 2 + 6 + 2 = 10. 4 + 8 + 14 = 26 and 2 + 6 + 18 = 26. Counted from Z, N is 27 − 14 = 13 = 4 + 8 + 1, and R is 27 − 18 = 9 = 2 + 6 + 1.

## 2. msse-en:k7wqddgubq (`content/msse-en/pss-pyq-2023.jsonl`, P1 Q10, Sneh's letter)

| Field | Before (rev 2) | After (rev 3) |
| --- | --- | --- |
| `rev` | 2 | 3 |
| `key` | `{"correct":[0,1]}` | `{"correct":[0,1],"acceptSets":[[0,2],[0,3],[1,2],[1,3],[2,3]]}` (all six pairs = MSCE `1&2\|2&3\|3&4\|1&3\|1&4\|2&4`) |
| `provenance.pyq.key_disputed` | true | true (unchanged) |
| `provenance.pyq.key_dispute` | "MSCE's final key accepts any of these pairs: 1 and 2, 2 and 3, 3 and 4, 1 and 3, 1 and 4, 2 and 4, so options 1, 2, 3, 4 all count as correct and the question no longer has one exact set. It is kept in the full past paper as printed but left out of practice." | "The printed question says only 'Choose two correct alternatives', without saying what to choose. It can be read as the parts the letter has (heading and body), the parts it lacks (salutation and subscription), or simply as parts of a letter (any two). MSCE's final key accepts every pair, and full papers do the same; the question is left out of practice." |
| `content.en.explanation` | "All four options name real parts of a letter (heading with date, salutation, body and subscription), so any two are correct. MSCE's final key accepts every pair of options." | "The question does not say what to choose. Sneh's letter has a heading (address and date) and a body, but no salutation (such as 'Dear …') and no subscription (such as 'Yours lovingly,'). All four options name parts of a letter, and MSCE's final key gave marks for every pair." |
| `notes`, sentence 1 | "MSCE's final key accepts several pairs (1 & 2 or 2 & 3 or 3 & 4 or 1 & 3 or 1 & 4 or 2 & 4); the item is keyed with the first listed pair (1 & 2) so that the official key-row check passes, carries key_disputed, and is flagged." | "MSCE's final key accepts every pair (1 & 2 or 2 & 3 or 3 & 4 or 1 & 3 or 1 & 4 or 2 & 4; key file's printed["10"] "1&2\|2&3\|3&4\|1&3\|1&4\|2&4"): key.correct is the first listed pair (1 & 2, checked against the key row) and key.acceptSets lists the other five, so full papers score any pair (rev 3). key_disputed is kept because the printed question gives no instruction, so every pair is defensible, and the item stays out of practice." |
| `notes`, last sentence | "Two correct options; MSCE's final key accepts any pair (all four options name parts of a letter)." | "The printed Q10 says only "Choose two correct alternatives.": it can be read as parts the letter has (1 & 3), parts it lacks (2 & 4) or any parts of a letter (any pair)." |
| `revisions` (appended) | rev 2 entry only | + `{rev: 3, at: 2026-12-10, by: xp-content-author, resetProgress: true, note: "MSCE's final key (English medium, set A) accepts all six pairs: key.acceptSets added so full papers score every pair; key_disputed kept (the printed question gives no instruction, so every pair is defensible), so the item stays out of practice. key_dispute and explanation reworded (missing instruction; what the letter has and lacks)."}` |
| `review.status` / `review.log` (appended) | flagged | draft; + `{from: flagged, to: draft, by: xp-content-author, at: 2026-12-10, note: "acceptSets added (rev 3, resetProgress) after the coordinator's flag: key.acceptSets now scores all six pairs MSCE's final key accepts; key_disputed kept (full papers only, out of practice); key_dispute names the missing instruction. Back to draft for promotion (or retirement, the reviewer's call); reports/content/2026-12-10-msse-acceptsets2-author.md."}` |

Unchanged: stem ("Choose two correct alternatives."), options as printed (including "The heading consist of date."), `fixedOrder: true`, hint, level (hard, t4), set `msse-en:h6v2hidpqb`. The item has no `content.mr`. I checked the letter text in the parent set: it has address, date, body and the name "Sneh.", with no "Dear …" and no closing phrase.

## 3. Checks

- **Key check** (`%TEMP%\acceptsets2-author\check.js`). key.correct plus acceptSets, written 1-based, equal `printed[q]` in the key files, and `rows[q]` equals key.correct:
  - sgt2yjdm38 against `msce-pss-2023-p2-english-medium.json` and `-marathi-medium.json`: `1&2|1&4|2&4`, row `1&2`, MATCH (both).
  - k7wqddgubq against `msce-pss-2023-p1-english-medium.json`: all six pairs, row `1&2`, MATCH.
  - No editable field of either item still contains "no single rule", "no rule gives I" or "I व R देणारा".
- **Validator, as instructed:** `node tools/validate-content.js msse-intel --strict --base origin/production` gives **519 errors, all `id-vanished`**. `msse-en` gives **504 errors, all `id-vanished`**. These errors are not caused by this edit. `origin/production` (715d4878) has gained the MSCE 2017 to 2021 papers since this branch forked (merge base 5ae62080). That is `pss-pyq-2017/2018/2019/2021.jsonl` and `pup-pyq-2017..2021.jsonl`, with their images and ids.lock lines, in both banks. The error counts equal the ids.lock lines production added (519 and 504). Grouping by code found no other error code and no warning.
- **Validator against the branch's own production base:** `node tools/validate-content.js msse-intel --strict --base 5ae62080`: 705 items (693 approved, 1 draft, 8 flagged, 3 retired), **0 errors, 0 warnings**. `msse-en`: 675 items (667 approved, 1 draft, 2 flagged, 5 retired), **0 errors, 0 warnings**. The earlier `pyq-accept` warning on sgt2yjdm38 is gone. No rev, revisions or review-transition error was reported against either base.
- **To get the requested 0 errors against origin/production,** the operator must merge or rebase `origin/production` into `msse-acceptsets-content` before committing or releasing. The two 2023 files differ from production only by the two edited lines, so no content conflict is expected (I could not run a dry merge here). Then re-run both commands.
- `node tests/accept-sets-test.js`: 37 passed, 0 failed.
- Feedback file parses as JSONL after the append.

## 4. Feedback

Following the convention in the 2022 file (line 200 open, line 202 the fixed copy), I appended a fixed copy of each solver line to `reports/content/feedback/msse-pyq-old-2023.jsonl` with `status: fixed`, `fixedIn: "rev 3 (uncommitted on msse-acceptsets-content)"`, `fixedAt` and a note. Lines 214 and 215 are unchanged.
- `msse-intel:sgt2yjdm38` factual-error (major): fixed.
- `msse-en:k7wqddgubq` ambiguous (minor): fixed.

## 5. For the reviewer

- **Marathi explanation of sgt2yjdm38:** the author wrote it, not MSCE, and it needs a proofread (tr.status draft). The phrase "Z पासून उलट मोजल्यास" means "counting backwards from Z".
- **k7wqddgubq level:** still labelled hard t4, although the item does not discriminate. This is moot while key_disputed keeps it out of practice, but if it ever enters practice, retire it or relabel the level. Review section 6 recommends keeping it.
- **Duplicate open lines:** lines 211 to 213 in the 2023 feedback file repeat lines 208 to 210 (already fixed) with `status: open`. They are outside this task and I left them alone.

## Round 2 (after the fact-check)

- Input: `reports/content/2026-12-10-msse-acceptsets2-facts.md` (sgt2yjdm38 FIX, wording only; k7wqddgubq PASS) and `reports/content/factcheck/msse-acceptsets2-2026-12-10.jsonl`. The branch now includes origin/production (merge e19d3345). Edits were made with the Edit tool on line 24 of `content/msse-intel/pss-pyq-2023.jsonl` only. Nothing committed; `content/_pyq-keys/*` untouched; no promote or approve run.
- **k7wqddgubq:** no change.

### sgt2yjdm38 changes (still rev 3, draft)

| Field | Change |
| --- | --- |
| `provenance.pyq.key_dispute` | Replaced with the fact-checker's fix 1 text, with one change: the opening is "Two **natural** rules fit DH : N." It now reads: "Two natural rules fit DH : N. D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J. The three positions add to 26 (4 + 8 + 14), so 2 + 6 + 18 = 26 = R. I fits only a less natural rule (D + H + half of D: 4 + 8 + 2 = 14, so 2 + 6 + 1 = 9 = I). MSCE's final key accepts any two of I, R and J, so three options count for a choose-two question. Full papers give full marks for any of the three pairs MSCE accepted (I and R, I and J, R and J); the question is left out of practice." The "yet MSCE's final key accepts it" phrase is gone. The dispute reason is now "three options accepted for a choose-two question", not "no rule for I". |
| `content.en.explanation` | The last sentence is now fix 2: "I fits only a less natural rule: D + H + half of D (4 + 8 + 2 = 14), so 2 + 6 + 1 = 9 = I." "Two rules fit:" became "Two natural rules fit:". |
| `content.mr.explanation` | The last sentence is now fix 3: "I फक्त कमी स्वाभाविक नियमाने येतो: D + H + D च्या निम्मे (4 + 8 + 2 = 14), म्हणून 2 + 6 + 1 = 9 = I." "दोन नियम लागू होतात" became "दोन स्वाभाविक नियम लागू होतात". `tr` stays `{status: draft, rev: 3}` for a human proofread. |
| `notes` | Both fix 4 changes, word for word: "…and I fits only a weighted rule (D + H + half of D)…" and "…I only by a weighted rule (D + H + D/2)." |
| `provenance.sources` | Added a fourth entry (fix 6): MSCE final answer key, Paper 2, English medium, set A, Q44 "1 & 2 or 1 & 4 or 2 & 4", `…/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_2.pdf`. The fact-checker confirmed row 44, set A, in this file. |

- **Why "natural" was added (the one departure from the exact text):** the fact-checker's text opens "Two rules fit DH : N" and then gives a third rule, for I. That contradicts itself. "Two natural rules" fits the following "less natural rule" and keeps the meaning. The same word went into en and mr, so all three texts agree.
- **Left as history (fix 5):** the rev 3 `revisions` note still says "no simple rule was found for I", and the round-1 review-log entry is unchanged. I added no review-log line and no new revision. The item never left draft between rounds, and `rev` stays 3 because there is no key change. The validator accepts this: there is no rev or revision error against origin/production. I did not rewrite the rev 3 note, since the fact-checker asked for history to be kept. If the reviewer wants it corrected, it is on a branch only and has never reached production.
- Arithmetic, rechecked: D = 4, H = 8, N = 14, B = 2, F = 6, I = 9. D/2 = 2, so 4 + 8 + 2 = 14. B/2 = 1, so 2 + 6 + 1 = 9.

### Checks
- `node tools/validate-content.js msse-intel --strict --base origin/production`: 1224 items (1171 approved, 1 draft, 32 flagged, 20 retired), **0 errors**, 2 warnings. The warnings are `pyq-accept` on `pss-pyq-2018.jsonl` (pruaz9g6bl, Q36 "2&4|1&3") and `pss-pyq-2021.jsonl` (zo6u4p27s8, Q38 "2&3|2&4|3&4"). Both came in with production's 2017 to 2021 import and are outside this task. They are candidates for the same acceptSets treatment, which is the coordinator's call.
- `node tests/accept-sets-test.js`: 37 passed, 0 failed.
- I grepped line 24 for "no simple rule", "सोपा नियम", "none for I" and "yet MSCE". The only hit is the rev 3 revision note (history, see above).
- I could not run `git diff --stat`, because the shell allow-list denied it.
