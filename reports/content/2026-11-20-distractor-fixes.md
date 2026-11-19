# Content change audit: F3 distractor replacements (2026-11-20)

Scope: branch `distractor-fixes`, commit 3aec34e, worktree /Users/anuppatil/Projects/SATPrep-distractor (read only). I compared it with the parent commit 4f1b1a7.

## Verdict: PASS

- Critical faults: none.
- Keys: all 1,191 changed items have the right key. Every key is still in the same position, and no level or topic tag changed.
- Major faults: 1 in the 151-item sample (0.66%). It is a difficulty tag that predates this change.
- Minor faults: several template faults in distractor quality and wording, listed below. They should be fixed before this content is promoted. None of them makes a key wrong or gives an item two answers.

## Scope

- **Files:** `data/v4/writing.json` (decoded with the `loadSection` logic in `tests/validate-bank.js`), `data/legacy/renames.json`, `build-bank.js`, `build-replacements.js`, `coach.js` and `questions.js`. Reading and Math did not change.
- **How the changed set was found:** I took the rename entries that are new or changed between 4f1b1a7 and 3aec34e. I paired each old live item with its new item, which gave 1,191 pairs. The other 16,387 Writing IDs are unchanged.
- **Families** (all 1,191 are SAT Writing):

  | Family | Items | Tag |
  |---|---|---|
  | singular possessive, plain names | 629 | easy |
  | singular possessive, names ending in s/x/z | 59 | easy |
  | between/among | 223 | easy |
  | good/well, rewritten to "as ___ as" | 85 | easy |
  | could have | 84 | easy |
  | whose | 50 | easy |
  | except/expect | 50 | easy |
  | its, including the bridge item | 6 | 5 easy, 1 hard |
  | plural possessive | 5 | medium |

  The commit message says "its'/its's (7)". I could pair only 6 changed its items. The "7" is the commit's own count; I could not match a seventh.
- **Sample:** stratified and seeded (seed 20261120, an LCG shuffle). I took 20 items from each family, or every item where a family has fewer than 20, which gives 151 items. The breakdown is between 20, could have 20, except 20, good/well 20, whose 20, plain singular possessive 20, s/x/z singular possessive 20, its 6 and plural possessive 5. The plural possessive and its families have fewer than 15 items, so I reviewed every item in them.
- **Two solves per sampled item:**
  1. I solved each item blind by reading it.
  2. I ran an independent rule solver over **all 1,191** items: among, could have, except, well, whose, its, `Ns' testimony`, and `Name's noun` with no rival owner form. It found 0 mismatches with the stored key.
- **Checks run on the whole population (1,191 items):**
  - The keyed sentence (passage with the key filled in) is identical before and after in 1,105 items. It was rewritten on purpose in 86 (85 good/well and the bridge).
  - Keys stayed in the same position.
  - No `d` or `t` tag changed.
  - Every item has 4 distinct choices.
  - There are no exact duplicates across Writing (passage, stem and choice set), before or after.
  - The singular-possessive grid matches the template in 688 of 688 items.
  - Group sizes in the between items are 3 to 7 (three 43, four 44, five 44, six 47, seven 45). No item has two people.
- **Tooling:**
  - `node tests/validate-bank.js` reports ALL CHECKS PASSED, and all 22,674 renames resolve.
  - `node tests/rationale-check.js` reports 17,194 notes checked mechanically and 0 wrong.
  - `node tests/audit-repetition.js <worktree>` gives f3Distractors = 0.

## Scorecards

File: /Users/anuppatil/Projects/SATPrep/reports/content/2026-11-20-distractor-fixes.scorecards.jsonl (151 lines)

| | Pass | Flag | Fail |
|---|---|---|---|
| Items | 120 | 31 (1 major, 30 minor) | 0 |

- **Toughness:** 86 items rank 1 and 65 rank 2. All of them are at PSAT 8/9 level, and nothing ranks 3 or above. The stored tags agree (easy, and medium for plural possessive), except for w2c09f45f38: it is tagged hard and I rank it 1.
- **Skill:** between/among, good/well, accept/except and could of are word-usage points. The digital SAT's Standard English Conventions domain does not test them directly. This predates the change and is outside its scope; it is noted for the content plan.

## Human spot check

- **Drawn ids:** 2% of passes, rounded up, with seed 202611201: w17101c81b3 (whose), w3f02cfb6ad (good/well), w29e3a51096 (Tomas's, s-name possessive).
- **Earlier miss rate:** the owner spot check of 2026-11-15 found 18 of 18 OK, so the measured miss rate is 0/18. Its 95% upper bound is about 18%.

## Error rate

| Scope | Critical + major | Rate | 95% Wilson interval |
|---|---|---|---|
| Sample, SAT Writing (the only section changed) | 1 / 151 | 0.66% | 0.12% to 3.66% |
| Key faults, all 1,191 items (rule solver) | 0 / 1,191 | 0% | 0% to 0.32% |
| All faults including minor, sample | 31 / 151 | 20.5% | 14.9% to 27.7% |

## Faults

**D1. could have: two of the new distractors are not real student errors.**
- Category: choices and explanation. Severity: minor. Template fault: all 84 items. In the sample: w4ab7d6bf1b, w52cf2df448 and 18 more.
- Problem with the choices: "Nia could has finished" and "Nia could finished" are clearly wrong, but native-speaking students don't write them. The error students really make, "could of", was removed. My 2026-11-19 audit wrongly listed "of finished" as implausible, so the fault starts in that audit's fix table.
- Problem with the explanation: it says "After 'could,' the helping verb is always 'have,'" which is false in general ("could be finished").
- Fix:
  - Swap "could has" for "could of", keeping the existing `could-of` rationale. That gives could have / could of / could had / could.
  - Change the explanation to: "Here, for a past action that didn't happen, 'could' takes 'have' plus the past participle ... 'could of' is a mishearing of 'could've,' 'could had' uses the wrong helping verb, and 'could finished' leaves the helping verb out."

**D2. its, animal items: two choices fail on number alone.**
- Category: choices. Severity: minor. Template fault: 4 items (wbe5bb9c799 bird, w2b2e9807d2 cat, wc5856cc517 hamster, w10a3cf3017 dog).
- Problem: the choices are they're / theirs / its / it's. Both plural forms (one of them the "they're" double error) can be dropped on number alone, so this is really a two-way its/it's item.
- Fix: replace "theirs" with "their" (rationale `their-number`). That gives the standard it's / its / their / they're grid already used by the bridge and Harlow items. In a full 2x2 grid, the double-error cell ("they're") is acceptable.

**D3. Harlow Library item tagged hard.**
- Category: level. Severity: major (two steps off). Single item: w2c09f45f38. This predates the change, but the commit edited the item.
- Problem: its / it's / their / they're is an easy item.
- Fix: retag it easy, or replace it in the hard hand-written list (HARD_WRITING_B) with a genuinely hard apostrophe item. The second option is better because the hard Writing cells are thin.

**D4. Bridge item w0c4e741822.**
- Category: explanation and skill. Severity: minor. Single item.
- Problems:
  - It has no wrong-answer rationale codes (its kit holds only the hint), while the generated its items have codes for every choice.
  - It is tagged punctuation, but the generated its items are tagged grammar.
- Fix:
  - In `questions.js`, add rationales for its three wrong choices: `its`, `their-number` and `theyre`.
  - Tag it grammar to match.
  - Optional: the `questions.js` stem "Which sentence uses the apostrophe correctly?" is a poor fit now that "their" is a choice. In the bank it shows the standard conventions stem, so this is cosmetic.

**D5. whose: odd contexts.**
- Category: wording. Severity: minor. Template fault: 10 of 50 items. This predates the change.
- Problem: these items describe "an author whose spreadsheet / outline / questionnaire / syllabus / resume / invoice / memo / itinerary / budget / schedule won the award".
- Affected items: wbfbddb4641, wb3ac74c8ee, w7188c83d5b, w36561f3288, w5c1ab5dc09, w47fee3244c, w0bd3381b4a, w6f08944c08, w75e00c728c, wbc33fe259d.
- Fix: limit this template's NOUNS_S draw to things that can win awards (novel, essay, poem, screenplay, photograph and so on).

**D6. between/among: rationale and usage notes.**
- Category: explanation. Severity: minor. Template: 223 items. Nothing to fix in the key.
- Checked: the plain "between" distractor is clearly wrong for 3 to 7 people under the rule the explanation gives. Money shared by a team is a collective relationship, so "among" is the standard choice (Chicago 5.250).
- Problem: "between each of" carries two errors. That is fine as the corner of a 2x2 grid (between/among by each-of), but its `between` rationale names only the first error.
- Fix: give it a code such as `between-each`: "'Between' is for two, and 'each of' turns the group into one person at a time."

**D7. except: coaching text.**
- Category: explanation. Severity: minor. Template: 50 items.
- Problems:
  - The new `expect` rationale defines "expect" as "to look forward to", which is loose.
  - "accepting" still has no rationale. This predates the change.
- Fix:
  - Reword to "'Expect' means to think something will happen."
  - Give "accepting" the `accept` code.

**D8. good/well: weak "better".**
- Category: choices. Severity: minor, and no fix is needed. Template: 85 items.
- Note: the "as ___ as" frame removes "better" easily. "best" works because "as best as" is a real error. The new frame is grammatical and has exactly one correct answer, "as well ... as".

### Checked and clean

- Singular possessive, plain names (629 items): the 2x2-style grid (Name's / Names' / Names / Name noun's) is clean. Each distractor carries one error and has the right rationale code.
- Singular possessive, s/x/z names (59 items):
  - The grid is apostrophe on the owner (yes or no) by apostrophe on the thing (yes or no), and it is clean.
  - For s-names, the explanation notes that "Ines'" is an accepted style but not a choice, so there is no second defensible answer.
- Plural possessive (5 items): "witness's / witnesses / witnesses testimony's" are single errors, clearly wrong with "All three", and the explanations are accurate.
- Hints:
  - None of the hints gives the answer away, and the new "modal" hint no longer names "have".
  - The rationales that name the key (for example `modal-past`) are shown only after answering, through `core/qtypes.js` notes.
- Repetition: no near-twins or new exact duplicates were created, and no answer-length or wording cue was introduced.

## Fix list for satprep-developer

Template faults are listed first.

1. **D1 could have (84 items):** in `build-bank.js` reviseChoices, map "have finish" to "could of" with `could-of`, not to "could has". Reword the explanation as in D1.
2. **D2 its animals (4 items):** in the `its` generator, swap "theirs" for "their" with `their-number`, and update the explanation's "theirs" clause.
3. **D5 whose (10 items):** limit the nouns to things that can win awards.
4. **D6 between (223 items):** add a `between-each` rationale for "between each of".
5. **D7 except (50 items):** reword the `expect` rationale, and give "accepting" the `accept` code.
6. **D3 w2c09f45f38:** retag it easy, or replace it with a genuinely hard item.
7. **D4 w0c4e741822:** add rationale codes and tag it grammar.

After these fixes, the renamed IDs need a fresh renames entry, as in this commit.

## Not checked

- **Build reproducibility:** I did not rerun `build-bank.js`, because the worktree is read only and the build writes `data/`. So I did not confirm that the committed `data/v4/writing.json` is what the generator produces.
- **ID stability check:** `tests/id-stability-check.js` crashes because it reads `master:data/v3/reading.json`, which no longer exists. It is a stale test path, not a content fault. I checked the renames by hand instead: all 1,191 old IDs map to live items, and the validator resolves all 22,674 renames.
- **Live rendering:** I did not check the app UI with `coach.js?v=12` in a browser.
- **IRT difficulty:** no live response data exists for these items yet.
- **Originality:** I did no outside search, because these are generic usage templates (its/it's, whose, could have) written by the generator and not taken from College Board items.
