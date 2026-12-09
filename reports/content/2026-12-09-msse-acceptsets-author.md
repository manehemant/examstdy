# Content author: MSCE multi-pair keys (`key.acceptSets`) and the tyecj9xhc8 typo check

- Date: 2026-12-09. Author: xp-content-author. Worktree `.claude/worktrees/accept-content`, branch `msse-acceptsets-content` (from 5ae62080). Not committed.
- Sources read: `content/PYQ.md`, `content/SCHEMA.md` (acceptSets), `tools/review.js` and `tools/content-schema.js` `TRANSITIONS`, `tools/validate-content.js` (printed check, `--base` rules), the developer's notes (`origin/production:reports/dev/2026-12-09-scholar-acceptsets-12.md`, section "What the content author would change") and compliance note N1 (`origin/production:reports/compliance/2026-12-09-scholar-r11-delta-aacc2238.md`).
- Untouched: `content/_pyq-keys/*`, every review log entry already written, and every approved item. No `promote` or `approve` was run.

## Summary

| Item | Done here | Status now | Status it needs before the owner's approval |
| --- | --- | --- | --- |
| `msse-intel:72pcyavnwk` (2022 PSS P2 Q50) | acceptSets added (option b), rev 3 | **draft** (flagged → draft, appended) | promote to auto-checked, solved-agree and reviewed, then the owner's `approve` |
| `msse-intel:sgt2yjdm38` (2023 PSS P2 Q44) | **not edited**: it is approved. The edit is prepared and tested on a scratch copy | approved (unchanged) | coordinator runs `tools/review.js flag` (owner's go-ahead), then the prepared edit (→ draft), then promote and approve |
| `msse-en:k7wqddgubq` (2023 PSS P1 Q10) | **not edited**: it is approved. The edit is prepared and tested; retiring it is the reviewer's call | approved (unchanged) | as for sgt2yjdm38, or flag → retired if the reviewer decides to retire it |
| `msse-intel:tyecj9xhc8` (2022 PSS P2 Q38) | **not edited**: both typos are in MSCE's printed booklet, so the stem stays as printed. An explanation note is proposed | approved (unchanged) | nothing needed, or flag → draft → re-review if the proposed misprint note is accepted |

**Why the approved items were not edited.** The house rule for content authors is that an approved item is only changed after the coordinator has run `tools/review.js flag` with the owner's go-ahead. The brief doesn't say that happened, and `review.js` has no author command for approved → draft. So I prepared the exact edits as a script, checked them on a scratch copy, and left the files alone. Running the script takes one step once the two items are flagged (see "Prepared edits").

## 1. msse-intel:72pcyavnwk (2022 PSS Paper 2 Q50, 34 : 91 : : 27 : ?)

**Printed-key evidence.** Both media key files are MSCE's **final** key ("final key (अंतिम उत्तरसूची), exam of 31/07/2022", set-A column, read from the page images on 2026-12-07). This is not one of the provisional Feb 2020 keys, so compliance N1 (b) is met.
- `content/_pyq-keys/msce-pss-2022-p2-marathi-medium.json`: `printed["50"]` is `"1&3|1&4|3&4"`, `rows["50"]` is `"1&3"`.
- `content/_pyq-keys/msce-pss-2022-p2-english-medium.json`: `printed["50"]` is `"1&3|1&4|3&4"` (the same).
- The item has no `shift`. The shift-less `msce-pss-2022-p2.json` has rows only (`"50": "1&3"`), so the validator reads both media files. They agree, so this is not the "no printed entry" case.
- The item's own `key_note` quotes the same "1 & 3 or 1 & 4 or 3 & 4" for both media.
- I couldn't re-read the key PDF myself: the page is vector outlines with no text layer, and no PDF renderer is installed. The two key files and the import's reading agree.

| Field | Before | After |
| --- | --- | --- |
| `key` | `{"correct":[0,2]}` | `{"correct":[0,2],"acceptSets":[[0,3],[2,3]]}`: 351+347 (the primary key, checked against the row), 351+117, 347+117 |
| `rev` | 2 | 3 |
| `revisions` | rev 2 entry | rev 2 entry plus `{ rev: 3, at: 2026-12-09, by: xp-content-author, resetProgress: true, note: "MSCE's final key ... accepts three pairs ... key.acceptSets [[0,3],[2,3]] added ...; key_disputed kept ...; key_dispute reworded." }` |
| `provenance.pyq.key_disputed` | true | true (option b: stays out of practice) |
| `provenance.pyq.key_dispute` | "... two-correct items here score one exact pair, so it is kept in the full past paper scored by that pair and left out of practice ..." (no longer true) | "351 (sum of the cubes of the digits: 2³ + 7³) and 117 (sum of the digits × 13) follow a rule that fits 34 : 91; no rule was found that gives 347, yet MSCE's final key accepts it. Full papers give full marks for any of the three pairs MSCE accepted (351 and 347, 351 and 117, 347 and 117); the question is left out of practice." |
| `notes` | "... keyed with the first listed pair (1 & 3) so that the official key-row check passes, carries key_disputed, and is flagged." | "... (key files' printed["50"] "1&3\|1&4\|3&4"): key.correct is the first listed pair (1 & 3, checked against the key row) and key.acceptSets lists 1 & 4 and 3 & 4, so full papers score all three (rev 3). key_disputed is kept because no rule gives 347, so the item stays out of practice." |
| `content.mr.tr.rev` | 2 | 3. The Marathi stem, options, explanation and hint are unchanged; its explanation already names all three pairs. `tr.status` stays draft |
| `review.status` | flagged | draft. Appended `{ from: flagged, to: draft, by: xp-content-author, at: 2026-12-09, note: "acceptSets added (rev 3, resetProgress): the import flag's question (how to score MSCE's three accepted pairs) is answered by key.acceptSets; the doubt about 347 stays in key_disputed ..." }` |

- The stem, options, explanation and hint are unchanged. The English explanation already says "MSCE's final key accepts the pairs 351 and 347, 351 and 117, or 347 and 117; no rule was found that gives 347."
- Solved again blind: 3³ + 4³ = 91 gives 2³ + 7³ = 351, and (3 + 4) × 13 = 91 gives (2 + 7) × 13 = 117. I found no rule that gives 347 or 315. That matches the explanation.
- Students will see two notes in a full paper's review. The app adds "MSCE accepted any of these answers: 351 and 347; 351 and 117; 347 and 117." and `key_dispute` adds the rule doubt. The reworded dispute note leads with the doubt so the two don't just repeat each other.

## 2. msse-intel:sgt2yjdm38 (2023 PSS Paper 2 Q44, DH : N : : BF : ?), prepared, not applied

**Printed-key evidence.** `msce-pss-2023-p2-marathi-medium.json` and `-english-medium.json` (final key, exam of 12/02/2023) both have `printed["44"]` `"1&2|1&4|2&4"` and `rows["44"]` `"1&2"`. The item has no shift, and the two media files agree.

| Field | Before | After (prepared) |
| --- | --- | --- |
| `key` | `{"correct":[0,1]}` | `{"correct":[0,1],"acceptSets":[[0,3],[1,3]]}`: I+R (primary), I+J, R+J |
| `rev` | 2 | 3, plus a revisions entry with `resetProgress: true` |
| `key_disputed` | true | true |
| `key_dispute` | "... so options 1, 2, 4 all count as correct and the question no longer has one exact set. It is kept in the full past paper as printed but left out of practice." | "J follows a rule (D + H + 2 = N, so B + F + 2 = J); no single rule was found that gives I and R, yet MSCE's final key accepts them. Full papers give full marks for any of the three pairs MSCE accepted (I and R, I and J, R and J); the question is left out of practice." |
| `notes` | "... keyed with the first listed pair (1 & 2) ... and is flagged." | the acceptSets line (as for 72pcyavnwk) |
| `content.mr.tr.rev` | 2 | 3 (Marathi unchanged) |
| `review` | approved | after the coordinator's flag: flagged → draft (appended) |

## 3. msse-en:k7wqddgubq (2023 PSS Paper 1 Q10, parts of a letter), prepared, not applied

**Printed-key evidence.** `msce-pss-2023-p1-english-medium.json` (final key, exam of 12/02/2023, item shift `english-medium`): `printed["10"]` is `"1&2|2&3|3&4|1&3|1&4|2&4"`, and `rows["10"]` is `"1&2"`.

| Field | Before | After (prepared) |
| --- | --- | --- |
| `key` | `{"correct":[0,1]}` | `{"correct":[0,1],"acceptSets":[[0,2],[0,3],[1,2],[1,3],[2,3]]}`: all six pairs |
| `rev` | 2 | 3, plus a revisions entry with `resetProgress: true` |
| `key_disputed` / `key_dispute` | true / "... options 1, 2, 3, 4 all count as correct ..." | true / "All four options name parts of a letter, so no pair is wrong and the question does not test a choice. Full papers give full marks for any two options marked, as MSCE's final key accepts every pair; the question is left out of practice." |
| `notes` | "... keyed with the first listed pair (1 & 2) ... and is flagged." | the acceptSets line |
| `content.mr` | none (English-medium only) | none |
| `review` | approved | after the coordinator's flag: flagged → draft (appended) |

**Should it be retired? I recommend yes, and the reviewer decides.**
- With every pair accepted, any two marks score +2 and the question measures nothing.
- Any blindly chosen pair is right, so the item adds marks without testing anything.
- It never appears in practice anyway (`key_disputed`).
- Retiring it (`flag` → `retired` with `retired: { at, reason: "MSCE's final key accepts every pair; no discriminating answer" }`) drops it from the 2023 Paper 1 English-medium full paper. That paper then has one question fewer than printed, the same handling as MSCE's cancelled questions.
- Keeping it with all six pairs is also honest: it reproduces the paper, and every student gets the marks MSCE gave.
- If the reviewer retires it, the acceptSets edit isn't needed. A retired item with a multi-set printed key still gets a `pyq-accept` warning, though, because the validator doesn't skip retired items for that rule. So adding the sets first keeps the validator clean either way.

## 4. msse-intel:tyecj9xhc8 (2022 PSS Paper 2 Q38): the typo source check

**Source checked:** MSCE's Marathi-medium booklet, Paper II set A (`https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/Marathi/Paper_2/0122_Marathi_Paper%20II%20-%20A.pdf`, the item's `source_url`). Nothing in the repo holds a copy or transcription: `sources/` doesn't exist, `packs/msse-7/` has only pack files, and the 2022 audit and solver reports don't quote the stem. So I downloaded the booklet to scratch and decoded its text layer. It is the legacy Shree-Dev font, page 13, question 38, in glyph order:

```
"J, n, d§, am, e, a§, V, n' ¶m Ajam§nmgyZ EH$ AW©nyU© eãX Vm¶a Ho$ë¶mg {Vgè¶m
d AmR>ì¶m ñWmZMo Aja KoD$Z V¶ma hmoUmè¶m AW©nyU© eãXmMm AW© n¶m©¶m§VyZ {ZdS>m.
```

- **"तायर":** the first word prints `Vm¶a` = त + ा + य + र. The same sentence's "तयार होणाऱ्या" prints `V¶ma` = त + य + ा + र. MSCE's booklet transposes the letters, so "तायर" is printed so.
- **"स्थानचे":** it prints `ñWmZMo` = स् + थ + ा + न + च + े, with no ा after न. Compare `eãXmMm` (शब्दाचा) in the same line, where ा after द is printed as `m`. So "स्थानचे" is also printed so.
- In this font family the text layer is the glyph stream that is drawn, so the page shows the same letters. The import notes say the text was checked against the page image, and the item's `notes` already record "‘तायर’ is printed so (for तयार); kept as printed."

**Handling under PYQ.md** ("wording exactly as printed"): keep the stem as printed. I didn't change it.
- The tester's suggested correction would make the item differ from MSCE's paper.
- Both misprints are obvious and don't change the answer (वंशपरंपरागत; letters 3 and 8 give पत and तप, key 2 & 3).
- Proposed, for the reviewer: follow the precedent in `msse-intel:g0jjklhk9b` (2022 PUP, CAT = WYE), whose explanation ends with a misprint note. Two changes:
  - Append to `content.en.explanation` (the Marathi text): "छपाईतील चूक: प्रश्नपत्रिकेत ‘तयार’ ऐवजी ‘तायर’ आणि ‘स्थानाचे’ ऐवजी ‘स्थानचे’ असे छापले आहे; प्रश्न छापल्याप्रमाणेच ठेवला आहे."
  - Extend `notes` to name both words and the text-layer evidence (`Vm¶a` / `V¶ma`, `ñWmZMo`).
- That change touches the explanation only, so the validator wouldn't require a new rev. The item is approved, though, so it needs the coordinator's `flag` (owner's go-ahead), then flagged → draft, the edit and re-review. I haven't made it.
- Tester F2 (`reports/test/2026-12-09-scholar-r11-aacc2238.md:27`) can be closed as "printed so in MSCE's booklet; kept as printed".

## Prepared edits for the approved items

- Script (scratch, not in the repo): `%TEMP%\accept-content\scripts\apply-acceptsets.js`. It holds the exact `key`, `key_dispute`, `notes`, revision and log texts for all three items.
- It refuses any item that isn't `flagged`, whose key isn't the expected primary pair, or whose notes don't hold the old sentence. It only appends to `revisions` and `review.log`, bumps `content.mr.tr.rev` only when it equalled the old rev, and rewrites only the named lines.
- After `node tools/review.js flag msse-intel:sgt2yjdm38 msse-en:k7wqddgubq --by <coordinator> --note "..."` (owner's go-ahead), run:
  `node %TEMP%\accept-content\scripts\apply-acceptsets.js <worktree> msse-intel:sgt2yjdm38 msse-en:k7wqddgubq`
- **Scratch simulation** (`simulate-approved.js`): I copied packs, `_pyq-keys`, msse-intel and msse-en to `%TEMP%\accept-content\sim`, appended the approved → flagged step that `flag` writes, and ran the script.
  - `validateBank --strict`: msse-intel 0 errors and 0 warnings; msse-en 0 errors and 0 warnings. The pyq-accept warnings are gone and acceptSets match the printed entries.
  - Both items: rev 2 → 3, a revision with `resetProgress: true`, the log only appended to (old entries byte-identical), status draft. sgt2yjdm38 `tr.rev` is 3.

## Validator, build and test output (real worktree, after the 72pcyavnwk edit)

`node tools/validate-content.js msse-intel --strict --base origin/production`:
```
content/msse-intel: 12 file(s), 705 item(s) (693 approved, 1 draft, 8 flagged, 3 retired)
  pss-pyq-2023.jsonl
    warn  line 24 msse-intel:sgt2yjdm38 [pyq-accept] key: the printed key "1&2|1&4|2&4" for question 44 accepts several answer sets; ...
  0 error(s), 1 warning(s)
```
`node tools/validate-content.js msse-en --strict --base origin/production`:
```
content/msse-en: 12 file(s), 675 item(s) (668 approved, 2 flagged, 5 retired)
  pss-pyq-2023.jsonl
    warn  line 15 msse-en:k7wqddgubq [pyq-accept] key: the printed key "1&2|2&3|3&4|1&3|1&4|2&4" for question 10 accepts several answer sets; ...
  0 error(s), 1 warning(s)
```
- The 72pcyavnwk warning is gone, with no `rev`, `revisions` or `review-transition` error against production.
- The two remaining warnings are the approved items held for the flag. The simulation shows they clear once the prepared edit runs.

`node tools/build-content.js --check`: **up to date** (msse-7 1,223 questions, 2,107,486 bytes; no content-dist change).
- That is expected: 72pcyavnwk is draft, so it doesn't ship. sgt2yjdm38, k7wqddgubq and tyecj9xhc8 are unchanged.
- The `ac` rows appear in content-dist only when an edited item is approved again.

`node tests/accept-sets-test.js`: **37 passed, 0 failed**.

## For the reviewer and the owner

- **72pcyavnwk:** please check the key_dispute wording. It is shown to students in the full-paper review, next to the app's "MSCE accepted any of these answers" line. Option (a), dropping `key_disputed` so the item enters practice, is still open. I chose (b) as the brief asked.
- **Compliance N1 (a)**, the "no printed entry" warning: none of the three items hit it. 72pcyavnwk and sgt2yjdm38 read agreeing media files, and k7wqddgubq has its own shift file.
- **Compliance N1 (b)**, final keys only: all three keys are final (अंतिम उत्तरसूची) keys, not the Feb 2020 provisional ones.
- **Not in this batch:** `zo6u4p27s8` (2021), which waits on the owner's 2017–2021 approval. The mixed single/pair keys (2022 P2 Q70, 2024 P1 Q67, 2024 P2 Q23 and Q38, and others) are listed in the developer's report and still need an owner decision.
- **Scratch:** the decoding scripts (`pdfdecode.js`, `pdfinflate.js`, `pdfimg.js`) and the decoded booklet text (`pss2022p2-mr-dec.txt`, lines 639-650 for Q38) are in `%TEMP%\accept-content\` if the reviewer wants to re-check the typo evidence.
