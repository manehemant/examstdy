# msse-en fix batch msse-fix-tl-2026: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/tl2026`, branch `msse-fix-tl-2026`, from 5fe0ced4 (release 25 head).
- **Bug:** scholar-r25 tester bug 2 (`reports/test/2026-12-10-scholar-r25-efab9290.md`, in production): the Marathi-medium 2026 PSS Class 8 Paper 2 (msse-7) serves 50 of 75 questions. Dev report `reports/dev/2026-12-10-scholar-r25.md`, "Fix round 1", Bug 2, gives the cause. The 28 msse-en rows of the paper's English section (`provenance.pyq` section `tl`, shift `marathi-medium`) had `syllabus.topic` under `msse-en.fl-*`. That tree is English as first language (subject `en-fl`, Paper 1, English medium). The Marathi medium loads only the `en-tl` chapters, so none of these rows was loaded.
- **Fix:** `syllabus.topic` re-tagged to a `msse-en.tl-*` leaf that the msse-7 tree covers. Each leaf was chosen by what the question tests, and checked against how the 2017-2025 PSS and 2026 UPS Marathi-medium `tl` rows are tagged (2025 is the model).
- **Flag:** the 28 approved rows were flagged with `node tools/review.js flag ... --by examstdy-operator`, run by me on the operator's brief (the log note says so). The dry run showed 28 would move and 0 refused; the real run moved 28 and refused 0.
- **Fields changed on each row:**
  - `syllabus.topic`;
  - `rev` +1;
  - one appended `revisions` entry (old topic, new topic, reason);
  - `review.status` flagged → draft, with one appended `review.log` entry (`flagged → draft`, by xp-content-author). The flag entry from `review.js` comes before it.
- **Not changed:** stems, stimuli, options, keys, `fixedOrder`, figures, hints, explanations, `packs` levels, `difficulty` (label and toughness), `provenance`, `notes`, ids, and `content/_pyq-keys/*`. No row has `content.mr`, so there is no `tr.rev` to move.
- **resetProgress:** not set. SCHEMA.md ("rev and revisions") asks for it only when the key, the option list or `fixedOrder` changes. A topic change changes none of these, and question ids are stable. The validator with `--base origin/production` agrees.
- **Method:** a guarded script (`%TEMP%\tl2026-author\apply.js`, dry run first, then `--write`). Before it touched a row, the row had to:
  - round-trip byte for byte;
  - be `flagged`;
  - match year 2026, Paper 2, section `tl`, shift `marathi-medium` and the expected question number;
  - carry the expected old topic.
  - The new leaf also had to exist in `syllabus.json` with `msse-7` in its `in` list.

## Counts: 28 rows, 25 questions

- **25 questions** (Q1-25: 22 mcq-single and 3 mcq-multi: ckqbznw4q3, v6z1pn3dvh, u2rgm1rhnh) **plus 3 set parents** (dw1j5mlodv for Q1-2, f8sgi4osl1 for Q8-9, nfbnd887w5 for Q10-12).
- Set parents carry a stimulus only, with no key, so they are not counted as questions. 25 questions is the 25 the paper is missing (served 50, card 75).
- No row is other-medium and none was dropped.
- The extra 3 in "28" are the set parents. The dev report's list names all 28.

## Rows

| id | Q | qtype | old topic (msse-en.) | new topic (msse-en.) | rev | reason |
|---|---|---|---|---|---|---|
| dw1j5mlodv | set (Q1-2) | set | fl-reading.news | tl-creative-writing.news | 1→2 | News passage. The tl tree keeps News under creative writing, and the 2023 and 2024 PSS news sets (8zq2c30aha, sn1ue7tz4j) and their questions use it |
| t3j1yfms9d | 1 | mcq-single | fl-reading.news | tl-creative-writing.news | 1→2 | Question on the news passage: same leaf as its set |
| ckqbznw4q3 | 2 | mcq-multi | fl-reading.news | tl-creative-writing.news | 1→2 | Question on the news passage: same leaf as its set |
| rcflushjt8 | 3 | mcq-single | fl-vocabulary.phrasal-verbs | tl-vocabulary.phrases | 1→2 | Meaning of an underlined phrase ("bread and butter"). The 2024 and 2025 underlined-phrase items use Phrases |
| 4a15l3ay0e | 4 | mcq-single | fl-language-study.sentence-kinds | tl-language-study.sentence-types | 2→3 | Names the kind of sentence (interrogative). tl "Types of sentences", as the 2018-2025 sentence-type items |
| 791folkdht | 5 | mcq-single | fl-language-study.modals | tl-language-study.modals | 2→3 | Modal of advice. Same leaf in tl |
| 0if4fzph71 | 6 | mcq-single | fl-grammar.speech | tl-grammar.speech | 1→2 | Direct to indirect speech. The tl leaf is "(statements)", but 2019 PSS (Sunil asked, "What can …") already puts a reported question here, and there is no other speech leaf |
| 3x08ihowd3 | 7 | mcq-single | fl-creative-writing.dialogue | tl-creative-writing.dialogue | 1→2 | Completing a dialogue. Same leaf in tl |
| f8sgi4osl1 | set (Q8-9) | set | fl-reading.prose | tl-reading.prose | 1→2 | G20 prose passage. tl Comprehension, Prose |
| 52tf04ecl8 | 8 | mcq-single | fl-reading.prose | tl-reading.prose | 1→2 | Question on the G20 passage |
| o2zqle1egy | 9 | mcq-single | fl-reading.prose | tl-reading.prose | 1→2 | Question on the G20 passage |
| nfbnd887w5 | set (Q10-12) | set | fl-reading.prose | tl-reading.prose | 1→2 | Chandrayaan-3 prose passage |
| j0s6y387sd | 10 | mcq-single | fl-reading.prose | tl-reading.prose | 1→2 | Question on the Chandrayaan-3 passage |
| xtzsy78lcu | 11 | mcq-single | fl-reading.prose | tl-reading.prose | 1→2 | Question on the Chandrayaan-3 passage |
| yd0uxzqu13 | 12 | mcq-single | fl-reading.prose | tl-reading.prose | 1→2 | Question on the Chandrayaan-3 passage |
| edt8n841th | 13 | mcq-single | fl-grammar.nouns | tl-language-study.parts-of-speech | 2→3 | Choosing a preposition ("above"). The fl tag (nouns) was wrong in its own tree too. The msse-7 tl tree has no prepositions leaf. A preposition is a part of speech, and the tl conjunction and pronoun items sit here |
| 37an265nb4 | 14 | mcq-single | fl-vocabulary.contextual-meaning | tl-vocabulary.clue-words | 2→3 | Naming a profession (chef) from a picture clue. tl "Words from clues and contextual meanings" |
| fni3p2wiau | 15 | mcq-single | fl-word-games.word-web | tl-vocabulary.word-formation | 1→2 | Forming a compound word (back + less) in a web. It tests word formation. The two tl-word-puzzles leaves are crosswords/riddles and grid, and a word web is neither. The 2019 and 2025 word-forming items use Word formation. **This departs from the dev report's chapter mapping** (fl-word-games → tl-word-puzzles), which holds for Q22 |
| v6z1pn3dvh | 16 | mcq-multi | fl-grammar.voice | tl-language-study.sentence-formation | 1→2 | Passive to active voice. The 2025 model (y2qtj4z1qf) and the 2021 and 2024 voice items use Sentence formation |
| v2zr35t1iq | 17 | mcq-single | fl-vocabulary.word-building | tl-vocabulary.one-word | 2→3 | One word for a description (lullaby). tl One-word substitutes |
| dkq98jgdvo | 18 | mcq-single | fl-vocabulary.word-building | tl-vocabulary.one-word | 2→3 | One word for a description (autobiography). tl One-word substitutes |
| 769edv4ed4 | 19 | mcq-single | fl-misc.charts | tl-misc.clock | 1→2 | Clock time (quarter past nine to ten o'clock). tl Miscellaneous, Clock, as the 2021-2025 clock items |
| 1bvwx4p5oa | 20 | mcq-single | fl-creative-writing.slogans | tl-creative-writing.slogans | 1→2 | Completing a slogan. Same leaf in tl |
| u2rgm1rhnh | 21 | mcq-multi | fl-grammar.nouns | tl-language-study.parts-of-speech | 1→2 | Choosing the adjectives that fit a sentence. The fl tag (nouns) was wrong in its own tree too. The tl adjective items (2017, 2022) use Parts of speech |
| hxemkmbxf5 | 22 | mcq-single | fl-word-games.crosswords | tl-word-puzzles.crosswords-riddles | 1→2 | Crossword. tl Word puzzles, Crossword puzzles and riddles |
| pyqz3j45wg | 23 | mcq-single | fl-grammar.wh-questions | tl-language-study.sentence-formation | 2→3 | Word order of a yes-no question. The msse-7 tl tree has no Wh-questions leaf, and the question-framing and sentence-structure items (2018, 2021, 2024) use Sentence formation |
| su10fvwtj1 | 24 | mcq-single | fl-language-study.parts-of-speech-tenses | tl-language-study.tenses | 2→3 | Picks the future perfect sentence. tl "Tenses: simple, progressive, perfect", as the 2025 past perfect item |
| v4y0jaksvf | 25 | mcq-single | fl-grammar.degrees | tl-grammar.degrees | 2→3 | Change of degree of comparison. Same leaf in tl |

**By new chapter (25 questions):**

| Chapter | Questions | Which |
|---|---|---|
| tl-reading | 5 | Q8-12 |
| tl-creative-writing | 4 | Q1, Q2, Q7, Q20 |
| tl-language-study | 7 | Q4, 5, 13, 16, 21, 23, 24 |
| tl-vocabulary | 5 | Q3, 14, 15, 17, 18 |
| tl-grammar | 2 | Q6, 25 |
| tl-word-puzzles | 1 | Q22 |
| tl-misc | 1 | Q19 |

## Other years and papers

I tallied every msse-en row by file, paper, section, shift, topic prefix and status (`%TEMP%\tl2026-author\inspect.js`).
- Every `shift: marathi-medium` row in all 21 files is section `tl` with a `tl-*` topic, **except these 28**.
- Every `english-medium` row is section `fl` with an `fl-*` topic.
- No other mis-tag was found, in either direction.

## 2026 English-medium Paper 1

Untouched. The field diff against HEAD shows:
- one file changed, `content/msse-en/pss-pyq-2026.jsonl`;
- 28 lines changed, all 28 Marathi-medium Paper 2 rows;
- the other 30 lines identical: the 29 English-medium Paper 1 rows plus the final newline.
- On the 28, only `rev`, `review.log`, `review.status`, `revisions` and `syllabus.topic` differ. The log and revisions are append-only.

## Self-check

- `node tools/validate-content.js msse-en --strict --base origin/production` (origin/production = 5358c074): **0 errors, 0 warnings**. Counts: 1179 items, 1129 approved, 28 draft, 10 flagged, 12 retired.
- `node tools/validate-content.js --all`: **0 errors, 1 warning**. The warning is the known `pyq-accept` on msse-intel:pruaz9g6bl, outside this batch and also in production.
- Every new leaf is in `content/msse-en/syllabus.json` with `in` including msse-7, under a chapter whose msse-7 weight is Paper 2 / `en-tl`.

## Follow-ups for the operator and developer (not done here)

1. **Review and promote the 28 rows first.** No stem, option or key changed, so the solve can be light; the review is of the leaf choices. `tools/build-content.js` ships approved items only (header line 8). **A build run while they are draft drops all 28 from `content-dist`:** the Marathi paper would still serve 50, and the rows would also leave the `en-fl` chunks.
2. **Then rebuild `content-dist`.** It is committed, and the rows still sit in `content-dist/msse-en/fl-*` chunks (e.g. `fl-reading.af7c46a0a4b2.en.json`). The fix reaches production only after the build moves them into the tl chunks and refreshes the manifests.
3. **Remove the KNOWN entry** "msse-7 mr MSCE PSS Class 8 2026 Paper 2" in `tests/msse-fullpaper-count-test.js` (line 28). After the rebuild that check must fail until the entry goes, as the dev report says. Expected after the rebuild: 75 of 75.
4. Side effect: before the fix, these rows sat in the English-medium `en-fl` chapters. Wherever the English medium drew on those chapters, it could reach them. After the rebuild they leave `en-fl`. Saved progress is keyed by question id, which does not change, so nothing is lost. msse-7's `reserveRecentYears: 1` probably kept 2026 PSS out of practice anyway; I did not check this in the app. **(Wrong; corrected in Round 2.)**

## Round 2

- **Author:** xp-content-author, 2026-12-10, on branch `msse-fix-tl-2026` @ 58efc390.
- **Input:** review `reports/content/2026-12-10-msse-fix-tl-2026-review.md` (PASS, 27 promotable, ckqbznw4q3 held) and the 3 reviewer lines in `reports/content/feedback/msse-en-fix-tl-2026.jsonl`.
- **Method:** a guarded script (`%TEMP%\tl2026-author\round2.js`, dry run first, then `--write`). Before it touched a row, the row had to round-trip byte for byte, match its id, year, question number and shift, and have the expected status, rev and old value. The new leaf had to exist in `syllabus.json` with msse-7 in its `in` list. A field diff against HEAD (`diff2.js`) then confirmed what changed.

### 1. msse-en:ckqbznw4q3 (2026 PSS P2 Marathi medium, Q2, news): toughness 1

- `difficulty.toughness` 2 → 1. `difficulty.label` stays `medium` and `packs.msse-7.level` stays `medium`. That is the house form for MSCE-easy items, the same as gx1dh0cvhj and the items the 2026-12-07 audits moved to t1.
- `rev` 2 → 3, and one `revisions` entry gives the reason (the stem lifts the passage line word for word; other tl news questions are t1).
- `review.status` stays `draft`, and no log entry was added. Topic stays `msse-en.tl-creative-writing.news`.
- Field diff: only `rev`, `difficulty.toughness` and `revisions` (+1, append-only) differ.
- No `resetProgress`: the key, options and `fixedOrder` are unchanged.
- Practice effect: at t1, `practice.pyq.floor` keeps it out of practice, so it is full-paper only. The full paper is unchanged.

### 2. msse-en:gx1dh0cvhj (2022 PSS P2 Marathi medium, Q18, passive voice): topic

- **Flag:** `node tools/review.js flag msse-en:gx1dh0cvhj --by examstdy-operator --note "..."`, run by me on the operator's brief (the note says so).
  - Dry run: 1 would move, 0 refused.
  - Real run: approved → flagged, 1 moved, 0 refused.
- **Change:**
  - `syllabus.topic` `msse-en.tl-language-study.tenses` → `msse-en.tl-language-study.sentence-formation`, matching the voice items 2018 Q12, 2021 Q20, 2024 Q17, 2025 Q12 and 2026 Q16;
  - `rev` 2 → 3, with one `revisions` entry;
  - `review.status` flagged → draft, with one appended log entry by xp-content-author.
- **Field diff:** only `rev`, `syllabus.topic`, `review.status`, `review.log` (+2, append-only: the flag entry, then flagged → draft) and `revisions` (+1, append-only) differ.
- **Saved progress: no effect.**
  - `resetProgress` is not set. SCHEMA.md asks for it only on a key, option-list or `fixedOrder` change, and the validator with `--base origin/production` agrees.
  - Progress is keyed by question id, which is unchanged. `rr` (the rev of the last reset) is unchanged, so clients keep spaced review and the mistakes list.
  - Both leaves are in the `tl-language-study` chapter, so the row stays in the same content-dist chunk.
  - It is t1, so it stays full-paper only in practice before and after.
- Not changed: stem, options, key, `fixedOrder`, hint, explanation, levels, toughness, provenance, and `notes`. The notes keep "[outside-syllabus msse-7] The passive voice is not listed…", which still holds.

### 3. Correction to follow-up 4 (reviewer, info)

My guess was wrong. `pyq.exams["MSCE PSS Class 8"].reserveRecentYears` is 0, which overrides the pack-level 1 (`core/pyq.js` reserveYears). `reservedYears` pins only MSCE UPS Class 7 2026. So the re-tagged 2026 PSS questions at toughness 2 or more do enter Marathi-medium msse-7 practice after the rebuild. With ckqbznw4q3 now at t1:
- **10 enter practice:** Q3, Q7, Q13 (t2) and Q6, Q15, Q16, Q21, Q22, Q24, Q25 (t3).
- **15 stay full-paper only.**

The reviewer passed the levels of all 10.

### Release order (updates the coordinator line, which stays open)

- **29 rows now wait for approval:** the 28 from round 1 plus gx1dh0cvhj.
- gx1dh0cvhj is now draft. `tools/build-content.js` ships approved items only, so **a build before it is re-approved drops Q18 from the 2022 PSS Marathi-medium Paper 2 full paper** (and from the tl-language-study chunk). Approve all 29 before rebuilding `content-dist`.
- Then remove the KNOWN entry in `tests/msse-fullpaper-count-test.js`, as before.

### Self-check (round 2)

- `node tools/validate-content.js --all`: **0 errors, 1 warning.** The warning is the known `pyq-accept` on msse-intel:pruaz9g6bl. msse-en: 1,179 items (1,128 approved, 29 draft, 10 flagged, 12 retired).
- `node tools/validate-content.js msse-en --strict --base origin/production`: **0 errors, 0 warnings.**
- `git diff --stat`: two content lines changed, `content/msse-en/pss-pyq-2022.jsonl` line 51 and `content/msse-en/pss-pyq-2026.jsonl` line 34, plus this report and the feedback file.

### Feedback

All three reviewer lines (to author) are now `fixed` with `fixedIn` and a note:
- ckqbznw4q3, toughness;
- the batch practice-effect line;
- gx1dh0cvhj, topic.

Two author → reviewer lines were appended for ckqbznw4q3 and gx1dh0cvhj, both asking for a field-diff re-check. The coordinator release-order line stays `open`.
