# Question bank fix round 4 (2026-10-26)

Source: reports/content/2026-10-27-reaudit4.md ("Fix list for satprep-developer") and 2026-10-27-reaudit4.queue.md. Branch phase-4c, nothing committed.

**Result:** every re-audit 4 critical and major counter now reads 0, so the bank has no known critical faults. The bank still has 44,955 items (reading 12,071, writing 17,578, math 15,306). The data files are the same size within 0.01 MB (writing.json 5.22 to 5.23 MB).

## Changes

Files touched: build-bank.js, build-phase2c.js, build-replacements.js, tests/audit-reaudit4-counts.js. The build regenerated data/v4/*.json, data/legacy/renames.json and sw.js (DATA_VERSION 305a8cad884a). `node tools/build-retired.js origin/master` regenerated data/legacy/retired-v4.json.

Every fix keeps the random draws unchanged. Where the text changed, the old text goes into `_before`, so the release-3 IDs get renames. No ID is reused.

1. **Planned-carefully transition frame** (build-bank.js `genTransition`, `TRANSITION_TEXTS.contrast[0]`; 49 live items).
   - The sentence "They planned every step carefully." is removed. The frame now reads "X's team expected the Y to take at least a week. ______, the work was finished in just two days."
   - A drawn "Still", "Nevertheless" or "Even so" key becomes "However". Keys are now However 36 and In contrast 13.
   - A cause distractor is replaced by a word from the leftover relationship (example, similarity or addition). The word is picked by index, with no random draw. 0 cause words remain among the choices.
   - Counter: I added `tr.expected-week-cause-or-concessive` (a cause word in the choices, or a key other than However or In contrast) to tests/audit-reaudit4-counts.js. It reads 0 of 49.
2. **Library music-service frame** (build-replacements.js `genHardPercent`, kind 2; 14 items). The stem now ends "What percent of all the members check out books online and also use the music service?". The explanation ("b% of a% is …, multiplied because the b% is a share of the smaller group") matches the new question. The old stem is kept in `_before`, so all 14 are renames.
3. **Shape B guessed/heard pair** (build-bank.js `genShapeB`; 62 detail items).
   - With the "had already guessed the answer" opener, the fact "had heard the same explanation before" is never offered as a choice. The third drawn opener is used instead.
   - I applied this with every middle line, not only the two repetition lines. The closings "had learned not to expect anything different" and "not for the first time" lean the same way.
   - The key is now "guessed what the answer would be before hearing it" (was "knew what would be said before hearing it").
4. **Re-tag w448b4f4999 and similar items** (build-bank.js `HARD_WRITING.transitions`).
   - In the hard transition set, a result transition whose blank starts the sentence is now easy. That is 6 items, all copies of the sensor frame: w448b4f4999, w750a81289b, w6f0cbf36a9, w3185a3e471, w0edeac8b1f, w15648dc9cc.
   - Example and contrast items with the blank at the start of the sentence are now medium: wd3978e0c85, w154ea271cc, w03eac64573.
   - Blanks inside a sentence and restatements stay hard. Hard transitions go from 218 to 209.
   - Difficulty is not hashed, so no ID changes.
5. **Susan B. Anthony passage** (rab2abb89b3 and r24ed46599a, which was r7b7feafd1f in release 3). The passage now says "…suffrage leader Susan B. Anthony said that bicycling had done "more to emancipate women than anything else in the world."" Both items are renamed.
6. **Minor polish** (all five items requested):
   - **photo/book antecedent (299):** wistful closings that mention "the photograph" or "the book" now appear only with the photograph-in-a-book opener. With other openers they become new lines: "stood still a little longer before moving on" and "let out a slow breath and went on with the day".
   - **weather/indoor verbs (388):** in the "Although X wanted to ___ every day, the weather rarely cooperated" item, indoor verbs map one-to-one onto outdoor forms (`OUTDOOR_FOR`, for example code → hike, study → study outside, cook → cook outdoors). None of the new forms is already in VERBS_PL, so no two items merge.
   - **laugh-later (116):** the middle line "they'd laugh about later — later, not yet" is replaced by "For a moment, it felt as if everyone was looking at them." when the opener or closing has the character laughing or joking now. The inference key is unchanged, because the passage still has the laugh.
   - **blooms/it (45):** in build-phase2c.js `genCrossText`, "the blooms" now takes "they began", "need no explanation", "doubts that they happened" and "attributes them". The "attributes it" in the key had the same fault, so it is fixed too.
   - **scatter cubic-gain cut at 0.10 (21):** `sCurveGain` and `S_CURVE_GAIN_MAX` are new in build-phase2c.js.
     - Legacy association draws at or above 0.10 are retired as "scatter-s-curved": 18 items, all in release 3.
     - The replacement stream (genScatterAssoc) skips S-shaped draws. Its target went from 30 to 48, so the scatterplot count is unchanged. 3 of the stream's earlier items (never shipped) dropped out, and 21 new items were added.
     - validateQuestion now rejects an S-shaped scatterplot keyed "linear".

## Counts against the HEAD bank

| Section | Content changed | Renamed (old ID → new ID in renames.json) | Retired | New | Re-tagged |
|---|---|---|---|---|---|
| Reading | 524 (Shape B photo/book and laugh-later 415, guessed key 62, blooms 45, Anthony 2) | 524 | 0 | 0 | 0 |
| Writing | 437 (weather 388, planned frame 49) | 437 | 0 | 0 | 9 |
| Math | 35 | 14 (library) | 18 (S-curve, added to retired-v4.json) + 3 never shipped | 21 scatter | 0 |

- renames.json: 20,434 → 21,181 entries.
- retired-v4.json: 43,803 → 43,821 IDs. Exactly the 18 S-curve IDs were added and none were removed: m082e19b4e9 m128403a1b5 m13d55cbd92 m3d3332f20d m469297406a m53111a35d6 m719b3a39f9 m7d4af6104a m83bfc8cdad m8fa252ae45 mace10a7954 mbf0735669f mdbdc1073e2 me322951901 me9959c3eba mf20b3cc282 mf539903da0 mfd5fece411.

## Suite results (final build)

| Suite | Result |
|---|---|
| validate-bank | ALL CHECKS PASSED (renames: 21,181, all resolve; math spot-check 0 wrong; Phase 2C 5,207 recomputed, 0 wrong) |
| id-stability-check | passes: every baseline ID is unchanged, renamed or removed for a known reason |
| audit-reaudit4-counts | planned-carefully cause 0, concessive key 0, expected-week (new) 0, percent-subgroup 0, guessed-heard 0; laugh-later 0, photo-book 0, blooms-it 0, weather-indoor 0, scatter S-shape 0; no critical or major counter above 0 |
| equiv-choices | 0 equivalent pairs |
| fig-content | 10,571 checks, 0 failed |
| fig-notes | 3,953 checked, 0 wrong |
| qe-direction | all 1,200 pass |
| rationale-check | 17,283 checked, 0 wrong |
| spr-test | 14 passed |
| coach-test | 45 passed |
| second build-bank run | byte-identical (md5 of data/v4/*, data/legacy/*, sw.js unchanged) |
| browser: browser-test.js bank, migration-test.js | 11 passed; 53 passed (renamed IDs mapped, retired left out) |

## Skipped

- proposal-frame exposure (721)
- critic lead "strengths and weaknesses … without reservation" (24)
- transition noun mismatches (22)
- r.textev-worry-impatience-near-fit (1)
- all carried-over minors (between-for-six, cordial/eloquent exposure, concession and fictional-animal reuse, caret exponents and the rest)
- single-item minors r3570c3a7d5, w2937277018, waf14fe40a6
- the medium word-choice easy/medium split
- Phase 4b hard-pool items

## Notes for the tester

- **id-stability check is too loose for the S-curve items.** The check has no removal class for S-shaped scatterplots, so it files the 18 retired S-curve items under "fixed into a copy of a question still in the bank (same stem and key)". Association items share stems and keys, so that class is loose. The items really are retired and are listed in retired-v4.json. Adding an explicit S-curve class (cubic gain ≥ 0.10) to tests/id-stability-check.js would make the check exact. I did not edit that file because it is outside my ownership this round.
- **Saved progress.**
  - Every content change is a rename from its release-3 ID, so weak spots and seen lists follow the item.
  - Release-3 users with progress on the 18 S-curve items lose it through the schema-6 migration, as with any retired item.
  - Release 4 has not shipped (master still serves data/v3), so regenerating retired-v4.json is allowed by its own rule.
- **Wording to read in a few items:** the new wistful closings, the outdoor verb forms ("wanted to play tennis every day", "wanted to cook outdoors every day"), and the "In contrast" keys in the week-long project frame.
