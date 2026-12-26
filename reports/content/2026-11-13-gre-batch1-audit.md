# Content audit: GRE batch 1 (gre-v, gre-q), after fix round 1 (2026-11-13)

Reviewer: content-reviewer (independent of the author and the blind solver). Scope: every item in the batch, judged as shipped (option order from `node tools/build-content.js --include-drafts` -> `content-preview/`).

## Verdict: PASS (with one blocking item fix)

- Critical faults (wrong key, two defensible answers): **0 of 125 keyed items**. All 125 keys matched two independent blind solves. All 71 quant answers were also recomputed by script.
- Item faults (critical + major): **1 of 128 lines (0.78%, Wilson 95% CI 0.14-4.29%)**, which is under the 1% bar.
- The one major fault is `gre-q:ccuo8xu3t8`. Its hint still uses the rev-1 number of tickets (50; the stem now says 48). That item stays in the queue until the hint is fixed. This is an explanation-only fix (rev 3) with no key change.
- The other 127 lines may move to `reviewed`. Seven of them carry minor, non-blocking notes (fix list items 2-5).

## Scope

- Files: `content/gre-v/rc.jsonl` (2 passage sets + 14 questions), `se.jsonl` (18), `tc.jsonl` (22); `content/gre-q/algebra.jsonl` (30), `arithmetic.jsonl` (41 + 1 data set). Total: 128 lines, 125 keyed items, 3 set stimuli. Every item is `draft` at rev 1-2.
- Method: a full census, so no sampling and no seed. Steps:
  1. Built the shipped order and decoded it with `tests/platform-audit-dump.js` (new, reusable). It writes a keyless dump for blind solving and a keyed dump for comparison.
  2. Solved blind, twice.
  3. Recomputed the quant answers with python3/sympy.
  4. Compared with the stored keys.
  5. Read every explanation, hint and `why`.
  6. Checked the levels against `packs/gre/pack.json` (`levels.ladder`: easy, medium, medium-hard, hard).
  7. Checked each fix-round-1 revision against both solver reports.
- Tool runs: `validate-content.js gre-v --strict` and `gre-q --strict` gave 0 errors and 0 warnings. `content/gre-q/generators/build.js` (check) gave 15 manifest entries and 0 problems. The preview build exited 0.

| Bank | qtype | n | easy | medium | medium-hard | hard |
|---|---|---:|---:|---:|---:|---:|
| gre-v | mcq-single (RC) | 11 | 3 | 5 | 2 | 1 |
| gre-v | mcq-multi (RC, 3 options) | 3 | 0 | 1 | 1 | 1 |
| gre-v | select-two (SE) | 18 | 6 | 8 | 3 | 1 |
| gre-v | multi-blank (TC) | 22 | 5 | 7 | 5 | 5 |
| gre-q | quant-comparison | 24 | 2 | 13 | 7 | 2 |
| gre-q | mcq-single | 18 | 5 | 7 | 6 | 0 |
| gre-q | numeric | 22 | 4 | 11 | 6 | 1 |
| gre-q | mcq-multi | 7 | 0 | 3 | 3 | 1 |

(Stored level totals: gre-v 14 easy / 21 medium / 11 medium-hard / 8 hard; gre-q 11 / 34 / 22 / 4.)

## Scorecards

- File: `reports/content/2026-11-13-gre-batch1-audit.scorecards.jsonl` (128 lines, one per item, including the 3 set stimuli).
- Verdicts: **127 pass, 1 flag, 0 fail**. Minor notes are recorded on 7 passed items.
- Test for every item: GRE General Test (`test: "GRE"`).
- Reviewer toughness distribution (keyed items):

| Bank | t1 | t2 | t3 | t4 | t5 |
|---|---:|---:|---:|---:|---:|
| gre-v (54) | 4 | 12 | 27 | 10 | 1 |
| gre-q (71) | 3 | 15 | 50 | 3 | 0 |

- Stored toughness compared with mine: 106 equal, 17 stored one point higher than mine, 2 stored one point lower. No item differs by two points. Four items fall outside the stored label's band by one step (minor, no change required):
  - `gre-v:hgrxdcxm4c`: easy/t2 vs t3 ("equivocal" is GRE-level vocabulary)
  - `gre-q:qxq5z1sowk`: medium-hard/t3 vs t2
  - `gre-q:p274th3asx`: medium-hard/t3 vs t2 (a plain age problem)
  - `gre-q:cxtgljz228`: hard/t4 vs t3 (a classic sign-case QC)
- Calibration note (set level): labels lean generous at the top. Verbal t5s (`xzgr81s58n`, `f42gxnnvud`, `8pvl22d6he`, `q9xjmp3hav`) play as t4. gre-q has only 4 hard items, and none reaches the top of the GRE Quant scale (165+). Later batches need genuinely hard quant (multi-step DI, number properties with several cases, harder QC traps) before the `hard` practice setting has enough depth.
- No IRT data exists, so there is no IRT comparison.

## Human spot check

- 2% of the 124 passed keyed items = 3 items, drawn with seed **20261113** (a mulberry32 Fisher-Yates shuffle of the passed IDs in file order): `gre-q:nug5rtm1ww`, `gre-q:0g2kdzknlx`, `gre-q:h6tq35xw10`. They are marked `spot_check: true` in the scorecards.
- Miss rate: no earlier spot check has been graded by a human, so there is still no measured miss rate.

## Error rate

Item fault = verdict fail (critical) or flag (major). Wilson 95% intervals.

| Scope | n | Critical | Critical + major | Rate (95% CI) | Items with any fault incl. minor |
|---|---:|---:|---:|---|---|
| All | 128 | 0 | 1 | 0.78% (0.14-4.29%) | 8 (6.25%, 3.2-11.9%) |
| gre-v | 56 | 0 | 0 | 0% (0-6.42%) | 3 |
| gre-q | 72 | 0 | 1 | 1.39% (0.25-7.46%) | 5 |

The n is small, so the upper bounds are wide. PASS rests on zero critical faults among 125 doubly solved and script-recomputed keys, not on the interval.

## Faults

| # | Item(s) | Category | Severity | What is wrong | Fix | Template? |
|---|---|---|---|---|---|---|
| 1 | `gre-q:ccuo8xu3t8` | explanation (hint) | **major** | Fix round 1 rewrote the stem (48 tickets, \$348, \$10/\$6) but left the rev-1 hint unchanged: "write the adult tickets as $50$ minus it". A student who follows it writes 10(50 − c) + 6c = 348 and gets c = 38, which is distractor D as shipped. The wrong hint leads straight to a wrong choice. The key (33), explanation and all four `why` lines are correct for the new numbers. | Hint: "...write the adult tickets as $48$ minus it." Bump the rev, add a revision entry, no resetProgress. | No (regression from a manual edit; 1 item) |
| 2 | `gre-v:f42gxnnvud` | explanation | minor | The explanation names choices by letter ("A: ...", "B: ...", "C is wrong"). It reads correctly as shipped, because the permutation is seeded by item id and leaves this item in written order, but it breaks the SCHEMA option-order rule. The validator misses it: `letterRefs()` in `tools/content-schema.js` matches "(B)", "option C" and "the answer is D", but not "A:" or "C is wrong". | Refer to each statement by content, as the fix-round edit already did for `as2amfn1db`. | 1 item. Validator gap (fix list 6) |
| 3 | `gre-v:0p35h5vop2`, `gre-v:mdqeksmktl` | explanation (hint) | minor | The hints quote where the answer is ("Find the sentence that begins 'In the same decade'"; "Find the clause that begins with 'since' in the third paragraph"). The hint solves the item. | Name the skill instead: "Where does the passage first mention the reedbed, and what else happened then?" / "What does the passage say the two causes have in common?" | 2 items |
| 4 | `gre-q:drj8mii06c`, `tzu939v8ci`, `ynlhvk2b5z`, `kudc81pgof` | skill tag | minor | The Data Interpretation set items have primary topic `gre-q.arithmetic.percent`, with `gre-q.data-analysis.data-displays` only as alsoIn. GRE counts DI under Data Analysis (pack weight 0.25), so topic-weighted forms will under-draw Data Analysis. | Make `gre-q.data-analysis.data-displays` primary and keep `arithmetic.percent` in alsoIn. This needs a `data-analysis.jsonl` chapter file with the set and its children. | 4 items (the whole set) |
| 5 | `gre-q:8ufywoaevq`, `gre-q:0g2kdzknlx` | wording (variety) | minor | Generator `pct-successive` seeds 101 and 102 both drew "bicycle", so two near-identical stems sit side by side. The generator's pick list has 4 contexts. | Reseed one, or make the build reject repeated contexts within a family. | Generator; 2 items |
| 6 | mcq-single, ascending numeric (14 shipped) | choices (set-level cue) | minor | Shipped key ranks: A 3, B 6, C 4, D 1, **E 0**. The key is never the largest value, and the second-smallest rank holds 43%. That is better than the solver's 9/18 but still a weak test-wise cue. It is below the validator thresholds (fewer than 4 keys per position). | In batch 2, put keys at D/E by placing distractors above the key (overshoot errors). | Set-level; not charged to items |

No fault in: figure (the only display is the DI table; totals 1,000 / 1,150 and every derived percent and share were verified), originality (see Not checked), key, or choices at the item level.

### Fix round 1: solver findings rechecked

| Solver finding | Status |
|---|---|
| SE key B+D in 17/18; TC blank-1 middle 13/13; RC key never A, key longest 7/11 | **Resolved.** The build now shuffles options by item id. As shipped: SE A8 B7 C8 D4 E7 F2 (chi-square p ≈ 0.4); TC 3-choice blanks A14 B7 C10 (p ≈ 0.3), 5-choice A4 B1 C1 D2 E1; RC A3 B2 C2 D2 E2. The key is the longest option in 2/11 (keys trimmed on 8lt7t60p28, ew9mgmhy0m, txr6zssgp0, 3dokbzdn6b). Strict validator is clean. |
| `3zxsnl03vp` and `ccug1jr0fz` labels generous | **Resolved** (medium/t3, medium-hard/t3). I agree. |
| `l0yu6kr0lq` 30% distractor had no error path | **Resolved**: replaced with 0.375% (fraction not converted to a percent). |
| `ccuo8xu3t8` guessed 20 and impossible 94 | **Resolved in options, regression in hint** (fault 1). All new distractors (15, 22, 38, 42) were verified against their stated slips. |
| `cvd9f509lh` labelled hard | **Resolved** (medium-hard/t3). |
| mcq-multi "pick three" (6/7 had 3 keys) | **Resolved**: key counts are now 1, 2, 2, 3, 3, 3, 4 (`4fyiy906ua` 1 key, `d2wi616dtw` 2, `nug5rtm1ww` 4). Each re-solved. |
| QC D under-used (2/21) | **Resolved**: A8 B5 C5 D6. The three new D items (`nao26icjdf`, `k8pasom742`, `eiupl3pa6m`) and the reworked `2u8mw1fuyj` (2x+3y=24) are correct and fairly built. |
| mcq-single key usually second-smallest | **Partly resolved** (fault 6). |
| Fraction entry had no `fractionBoxes` flag | **Resolved**: `key.entry: "fraction"` ships as `fe: 1` on all four fraction items. The loader maps it to `numeric.entry = "fraction"`. |
| `decimals: 1` on mixture items with exact answers | Unchanged. Harmless, as the solver said. |
| DI table as KaTeX array (accessibility, no wrap) | Unchanged. This is a platform note, not an item fault. |
| SAT 5/6-character limit and decimal acceptance for GRE fraction boxes (spr.js) | Not re-verified (platform code, outside content scope). |

## Fix list for satprep-developer / content author (ordered)

1. **`gre-q:ccuo8xu3t8`**: change the hint "$50$" to "$48$" (explanation-only fix, rev 3, no resetProgress). This is the only item blocking `reviewed`.
2. Generator `pct-successive` (`content/gre-q/generators/families.js`): avoid repeated contexts across seeds in one bank, and reseed 0g2kdzknlx or 8ufywoaevq (2 items).
3. Move the DI set (`gre-q:jgya9wc7or` + 4 children) to primary topic `gre-q.data-analysis.data-displays` in a new `content/gre-q/data-analysis.jsonl` (4 items + stimulus).
4. `gre-v:f42gxnnvud`: rewrite the explanation by content, not letter.
5. `gre-v:0p35h5vop2`, `gre-v:mdqeksmktl`: rewrite the hints so they do not quote the answer's location.
6. Tooling: extend `letterRefs()` in `tools/content-schema.js` to catch the "X:" list form and "X is wrong/correct/right" (single capital A-F followed by a colon or by "is (in)correct|wrong|right"), so the next batch cannot repeat fault 2. Keep the existing exceptions for multi-blank "(i)/(ii)".
7. Batch 2 authoring: key some ascending-numeric mcq-single items at D/E, and add genuinely hard quant (t5) items.

## Not checked

- **Originality by web search: not done.** No search tool was available in this run, and scripted searches failed a positive control (Bing ignored exact-phrase queries and did not find a Dickens sentence; DuckDuckGo returned a bot challenge). The originality judgement is reviewer judgement only: I compared against my knowledge of ETS's published material (Official Guide, POWERPREP, the ETS Verbal and Quant overview pages). I found no matching passage, sentence or item, and the passages (silk-banner conservation, Kessel Islands reed-finch) are invented settings. Several quant items use generic GRE patterns (2^19 + 2^19, xy < 0 with |x| > |y|, 1/(√2 − 1)). These are standard drills, not copies, but a corpus or search check should run before approval. Recommendation: run the planned originality checker (backlog commit 8cb57ce) when it exists, or have a human with search access spot-check the 2 passages and the 22 TC sentences.
- **Rendering:** the shipped JSON was read, but nothing was rendered in a browser. I did not check KaTeX rendering of the DI table, the fraction-entry boxes, the multi-blank columns or select-two behaviour in the UI.
- **IRT:** there is no response data.
- **spr.js / qtypes numeric checking for GRE fraction entry** (whether 3.111 is rejected for 28/9, and the character limits): this is platform code, outside this content audit.
- Generator families beyond the 15 shipped seeds were not re-sampled. The solver sampled 3 extra seeds per family, and `build.js` check passes.
