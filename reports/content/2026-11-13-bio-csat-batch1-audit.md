# Content audit: bio and csat, batch 1 (after fix round 1), 2026-11-13

Independent reviewer audit of every item in the platform banks `bio` (NEET Biology, 60 items) and `csat` (UPSC/MPSC CSAT Paper II, 65 items plus 4 set stimuli), judged as shipped (`node tools/build-content.js --include-drafts` -> `content-preview/`, shuffled order). Fix-round commit audited: 9726bba. No content, code or `data/` files were edited.

## Verdict

| Bank | Verdict | Why |
| --- | --- | --- |
| **bio** | **FAIL** | No wrong keys. But 13 of 60 items (21.7%) have a major fault. Two template faults let a student find the key without knowing the content: all 9 match-list items and both statement-subset items. Two hints give the key away, and one item has two distractors that the stem itself rules out. |
| **csat** | **PASS** | 65 of 65 keys confirmed. No critical or major faults; 14 items have minor faults. The 65 items and 4 stimuli may move to `reviewed` (via `auto-checked` and `solved-agree`, since every item is still `draft` with an empty or draft-ending review log). The MPSC Marathi translation is still needed before mpsc-pre ships (see Not checked). |

## Scope

- Files: `content/bio/{cell,breathing}.jsonl` and `content/csat/{comprehension,data-interpretation,mental-ability,numeracy,reasoning}.jsonl`, at commit 9726bba (working tree unchanged for these files).
- Method: a full census, not a sample, so no sampling seed. The spot-check seed is 20261113 (mulberry32 shuffle of the sorted passed ids).
- Packs and levels: `packs/neet` (ladder easy, medium, medium-hard, hard; default band toughness 1-4) and `packs/upsc-pre` and `packs/mpsc-pre` (same ladder). There is no `packs/*/REVIEW.md` or bank `STYLE.md` yet, so I judged against `content/_templates/REVIEW.md`, `content/SCHEMA.md` and each pack's `facts.md`.

| Bank | Items | easy | medium | medium-hard | hard | qtypes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| bio | 60 | 22 | 32 | 6 | 0 | 29 mcq-single (5 generated), 11 assertion-reason, 11 statement-count, 9 match-list |
| csat | 65 (+4 stimuli) | 22 | 33 | 8 | 2 | 65 mcq-single (20 generated) |

Checks run:
- `validate-content --strict`: 0 errors and 0 warnings for both banks. The same holds with `--base` at the batch commits (c397d50 for bio, 79ff1e2 for csat).
- `respiratory-volumes.js --check`: 5 of 5 items match the generator.
- csat `generators/build.js --check`: up to date.

## How each item was checked

1. **Key, first solve.** I solved every item blind from a keyless dump of the shipped order. 125 of 125 answers matched the stored key.
2. **Key, second check.** This was not a second blind hand-solve (see Not checked). Instead:
   - csat: I recomputed every number by script, including every distractor's slip. I brute-forced the row puzzle (720 orders: only O M J N K L), the circular table (C under both left/right conventions), the ages puzzle (P>Q>R and P>R>Q, so P is oldest either way), the window and box puzzles, and the three syllogisms (by Venn-region model enumeration, with and without existential import).
   - bio: I re-derived each key against the NCERT Reprint 2026-27 text (kebo108, kebo114) saved by the fact-checker.
3. **Rationales.** I read every explanation, hint and why. I recomputed every csat why that names a slip, and checked every match-list why against the swap it describes.
4. **NCERT spot-check.** 31 bio claims checked against the NCERT text, all confirmed. They include:
   - 5th thoracic vertebra; dorso-ventral vs antero-posterior axis; 5 mL O2 and 4 mL CO2.
   - Pneumotaxic centre "reduce the duration of inspiration"; O2 "quite insignificant"; RV "after a forcible expiration"; incomplete cartilaginous rings.
   - Golgi "This explains, why the golgi apparatus remains in close association with the endoplasmic reticulum" (the key for dfpxx39cel rests on this sentence); nine radial spokes; perinuclear space 10-50 nm; 52% protein and 40% lipid.
   - Elaioplasts store oils and fats; pili "do not play a role in motility"; nuclear pores in both directions; chromatin "also RNA"; the tonoplast moves ions against concentration gradients.
   - Virchow 1855, Golgi 1898, Palade 1953, Brown 1831; calcium pectate; algal wall galactans and mannans.
5. **Structural answer cues beyond the validator.** I wrote two scripts for cues the validator does not test: `mlcue.js` (match-list) and `subsetcue.js` (statement-subset). I also swept each generator's key rank over seeds 1-1499 or 1-2999.

## Scorecards

File: `reports/content/2026-11-13-bio-csat-batch1-audit.scorecards.jsonl` (125 lines). The `test` field holds the pack, not an SAT level.

| Bank | pass | of which with a minor note | flag | fail |
| --- | ---: | ---: | ---: | ---: |
| bio (NEET-UG) | 47 | 8 | 13 | 0 |
| csat (UPSC CSE Prelims Paper II and MPSC Prelims Paper II) | 65 | 14 | 0 | 0 |

My toughness ratings:

| Test | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NEET-UG (bio) | 9 | 34 | 17 | 0 | 0 |
| UPSC/MPSC CSAT | 1 | 39 | 24 | 1 | 0 |

My level disagrees with the stored tag on 6 items, each one step too high:
- bio: vq6crbxnwz (medium should be easy); sydt47e7rp, 7ndlnt6s8d and 6ezxw3i17x (medium-hard should be medium).
- csat: hpafh4syuh (medium-hard should be medium); qp9xdgl20n (hard should be medium-hard).

No item is off by two steps. Both banks sit inside their pack bands: NEET toughness 1-3; CSAT 1-4 at Class X numeracy. There is no IRT data yet.

## Human spot check

2% of the 112 passed items, rounded up to 3, drawn with seed 20261113: **bio:tnib4qb6hj, csat:kp9tmaq0gl, bio:dfpxx39cel**. No earlier human checks exist for these banks, so no miss rate can be measured yet.

## Error rate

Faults = items with a critical or major fault. Intervals are 95% Wilson.

| Scope | Faults / items | Rate | 95% interval |
| --- | --- | ---: | --- |
| bio | 13 / 60 | 21.7% | 13.1% to 33.6% |
| csat | 0 / 65 | 0.0% | 0.0% to 5.6% |
| both | 13 / 125 | 10.4% | 6.2% to 17.0% |

There are no critical faults in either bank: every key is correct and no item has two defensible answers.

## Faults

### Template faults

**T1. bio match-list: the key is the "centroid" of the options.** Category: choices. Severity: **major**. Template fault, **9 of 9** bio match-list items.
- Items: xzrp3xan7n, 5wzucjhptx, ysmh3gc3p5, 187yzlwd1c, ewjr9la0de, 63jt2u1174, vq6crbxnwz, x2q16oxk1h, ixrkvgeh6z.
- What is wrong: every distractor is the key with one pair of List II entries swapped. So the key shares 2 pairings with each distractor (6 in total), while any distractor shares at most 4. Picking the option that agrees most with the others, or the most common pairing for each List I entry, gives the key with no biology. Measured: the key scores 6 and the best distractor 4 in all 9 items.
- Fix round 1 changed the matchings so that no two items share a key code. That does not touch this cue.
- Suggested fix: build the distractors so that they agree with one another as much as with the key. For example, two distractors that share a wrong pairing, or a distractor two swaps from the key. Then add a validator cue (for example `cue-match-centroid`: warn when the key is the unique option with the highest pairing agreement).
- Same fault in other banks (out of scope, measured on the same preview): all 3 chem and both phy match-list items.

**T2. bio statement-subset options: the key is the majority set.** Category: choices. Severity: **major**. Template fault, **2 of 2** items (p7mosptuex, 2gihoqsoan).
- What is wrong: in options such as "A, C and D only", the statements that appear in 3 or more of the 4 options are exactly the key's statements.
  - p7mosptuex: A, C and D each appear 3 times, B and E twice.
  - 2gihoqsoan: D appears 4 times, A and B 3 times, C twice, E once.
- Suggested fix: balance how often each statement appears, so that true and false statements appear equally often across the options.

**T3. bio `respiratory-volumes` generator: residual rank pattern.** Category: choices. Severity: minor. Template fault.
- What is wrong: the solver's cue is fixed: the key is no longer always smallest or largest. But over seeds 1-2999:
  - inspiratory-capacity and functional-residual-capacity keys are always rank B or C, never A or D;
  - expiratory-capacity is never D;
  - vital-capacity and total-lung-capacity are never A.
- Items now affected: mkpd4ioxw8 and 0musf8872k (IC and FRC).
- Suggested fix: add slips that fall below the key for VC and TLC and above it for EC, so that every rank is reachable.

**T4. csat `numeracy.js` families with a fixed key rank.** Category: choices. Severity: minor. Template fault.
- Fix round 1 applied `straddle()` to avg-teacher, ci-si-difference and markup-discount, but not to every family. Over seeds 1-1499 the key's rank among the ascending options is:
  - trains-crossing: always C;
  - mixture-replacement: always C;
  - prob-two-draws: always B;
  - lcm-bells: B 95%;
  - ratio-difference and work-leaves: only A or B;
  - avg-teacher: only C or D.
- pct-successive is not affected: its options are text and the build shuffles them.
- Items affected now: sil0psj7lc, s2kekl5fh7, 9cznfzutds and rk2xd8pdz5 (key C); xeq54og3rt and zds29oej0i (key B).
- The validator's `cue-rank` stays silent only because each family has 2 items. It will fire, or should, as soon as a family has 3 or more items.
- Suggested fix: give every family a slip pool on both sides of the key and route all of them through `straddle()`.

**T5. csat data-sufficiency stem wording.** Category: wording. Severity: minor. 4 items (y2ah72qzms, 1rjoh45e8p, imb5rinef6, 2nfdyt523x).
- What is wrong: each stem opens "Each item below has a question and two statements". That is UPSC's block-direction wording, repeated inside a single item.
- Suggested fix: "This item has a question and two statements."

### Single-item faults

| Item | Category | Severity | What is wrong | Suggested fix |
| --- | --- | --- | --- | --- |
| bio:5js714xwbw | explanation (hint) | major | The hint "Two statements reverse what NCERT says" on a 5-statement "how many are correct" item gives 3, which is the key. | "Check what NCERT says the pneumotaxic centre does to inspiration, and how much oxygen matters." |
| bio:2gihoqsoan | explanation (hint) | major (also T2) | The hint names the two false statements (inclusion bodies, pili), which fixes the key. | "Check NCERT on whether inclusion bodies have a membrane and what pili do." Do not say how many are false. |
| bio:alz80emcun | choices | major | The stem says the muscles "increase the volume ... along which axis". Two distractors, "It decreases the volume along the dorso-ventral axis" and "It does not change the thoracic volume; only the diaphragm does", contradict the stem. That leaves a choice between the two bare axis names, which also differ in form from the two sentence options. | Use four parallel options: "Dorso-ventral axis" (key), "Antero-posterior axis", "Lateral axis only", "Vertical axis, by lowering the ribs". Or pair the muscle and the axis in each option. |
| bio:fmslvzfu0u | wording | minor | The assertion "Polar molecules need a carrier protein" over-generalises: water is polar and moves by osmosis, which NCERT's same paragraph and ybp329p5fz statement E both say. The key stays unique because R over-generalises in the same way, and "A false, R true" is then not consistent. | Qualify it: "Polar molecules such as ions and glucose ..." or "According to NCERT, ...". |
| bio:0c0o8xl90n, bio:ui0mg4ipue | explanation (hint) | minor | Each hint settles one statement outright: one radial spoke per doublet; the less permeable membrane. | Point to the topic without giving the fact. |
| bio:vq6crbxnwz | level | minor | The years printed in List II and the hint make it easy, not medium. | Retag as easy, or drop the years. |
| bio:sydt47e7rp, 7ndlnt6s8d, 6ezxw3i17x | level | minor | Tagged medium-hard, but each is one-step NCERT recall with weak distractors. | Retag as medium. |
| csat:tla8h4h3n4 | wording | minor | The why for the ranking-table option calls the unnamed author "he". | Use "the author". |
| csat:hpafh4syuh | level | minor | Tagged medium-hard, but the key restates the last paragraph. | Retag as medium. |
| csat:qp9xdgl20n | level | minor | Tagged hard, but there are six direct constraints and two cases. | Retag as medium-hard. |
| csat:wov07ebmvl | explanation (hint) | minor | The hint "Use the last relation only to find C's gender" nearly solves it. | "Work out who C's mother is first." |

### Batch-level advisories (not counted as item faults)

- **bio statement-count key spread:** keys as shipped are A 2, B 6, C 2, D 1. "Only three" or "Only two" in position B is the key in 6 of 11 items. This is below the validator's `cue-balance` threshold only because n = 11. Rebalance in batch 2.
- **csat comprehension tone cue:** in 4 of 7 items (u0f3v21y9c, tla8h4h3n4, hpafh4syuh, pzhmak7l75), most distractors carry absolute words ("fully", "at once", "always", "most reliable", "all", "only", "required by law") and the key is hedged. Real UPSC distractors do this too, but a testwise student gains from it. Add some moderate-toned wrong options, and some keys with strong wording that the passage supports.
- **Generated pairs** (csat numeracy, 10 families × 2) still read as near-duplicates in a practice set, as the solver noted. This was not addressed and is not a fault.
- **Rendering dependency, all 11 statement-count items:**
  - The explanations and the subset options ("A, C and D only") assume statements are labelled A-E. The schema and pack docs set no label convention, and `core/` has no renderer for `statements`, `listI` or `listII` yet (only `core/loader.js` decodes them).
  - If options are also lettered A-D, a choice reads "A) A, C and D only". NEET's own booklets number the options (1)-(4).
  - The label convention should be written into `content/SCHEMA.md` before these items ship.

## Fix round 1: did it resolve every finding?

| Finding | Source | Status |
| --- | --- | --- |
| g0zttlr0ve hint gave the answer; 20 mL O2 why; 20-25 why | solver, fact-check | **Resolved.** Hint is neutral; both whys stay within NCERT. |
| h28bucw404 (EC always smallest), bk4bllwj2x (TLC always largest) | solver | **Resolved** for the reported cue: keys are now B and C. Residual partial pattern remains (T3, minor). |
| Five match-list items sharing key code A-III, B-IV, C-I, D-II | solver | **Resolved:** 9 distinct matchings. T1 is a different, deeper cue that was not raised before. |
| bio single-answer key skew (D 0 of 24 authored) | solver | **Resolved by build shuffle:** shipped A 8, B 9, C 7, D 9. |
| 35pnk7az5r explanation should lead with NCERT's criterion | solver | **Resolved.** |
| rgparadw50 unsourced basal body and hook whys | fact-check | **Resolved:** NCERT wording only. |
| 63jt2u1174 "meta" etymology | fact-check | **Resolved:** uses NCERT's definition. |
| spxeouorl4 hint presupposes where bicarbonate is made | fact-check | **Resolved.** |
| Generator note "inside NCERT average ranges" for TV | fact-check advisory | **Resolved:** "TV near NCERT's approx. 500 mL". |
| csat:qjisehbpfl relied on existential import | solver | **Resolved:** the stem states that every class has at least one member. Verified by model enumeration: with the assumption only I follows; without it neither does. |
| csat:kd7xot35lm weak "Z" distractor | solver | **Resolved:** S (gaps 3, 5, 7 repeated), X and W are all real slips. |
| csat:m7ogn81bs1 distractor 245 too close to 248 | solver | **Resolved:** the options are now 248, 271, 286 and 323, and every why is recomputed and correct. |
| csat key-position skew and runs inside sets | solver | **Resolved:** the bicycle set's keys are D, D, B, B, A and the fuel set's are B, A, C, B. The fixed-order Only I / II / Both / Neither group is A 2, B 1, C 1, D 1. |
| csat generated templates (validator cue-rank) | validate --strict | **Partly resolved:** straddle() was added to 3 families. 4 families still have a fixed rank (T4, minor). |
| **csat:6wdlu7tty0** (changed content) | caller request | **Solved fresh: Neither, which matches the key.** "All L are R; some R are C." Conclusion I fails (the cycling readers need not be librarians). Conclusion II, "All cyclists are readers", is an illicit conversion of "some". Enumeration confirms that neither follows, with or without existential import. The why texts fit. The "Neither" choice is no longer much longer than the others. |

## Originality

Live web search was not available: DuckDuckGo returned a bot challenge and Bing returned unrelated results. Past-paper matching was therefore done from recall only.
- The csat passages, the table and the pie data are original, and invented data is labelled as such.
- The numeracy and reasoning items use standard textbook templates with fresh numbers. The series 1, 2, 6, 15, 31, 56 is the common "add squares" series, extended by one term. The handshake (66 -> 12) and bells problems are classic forms with no distinctive wording.
- The data-sufficiency choices follow UPSC's standard four-way scheme. That scheme is an instruction format, not test content.
- The bio items test NCERT facts in original wording, as NEET past papers also do.
- I found nothing that looks copied. This needs a real search pass (see Not checked).

## Fix list for satprep-developer (template faults first)

1. **T1:** rewrite the distractors of the 9 bio match-list items so the key is not the pairing-agreement centroid. Do the same later for chem (3) and phy (2). Add a validator cue for it. Checker script: scratchpad `audit/mlcue.js` (logic described above).
2. **T2:** rebalance the statement occurrences in the options of p7mosptuex and 2gihoqsoan. Add a validator cue for subset options (statements in 3+ options = key).
3. **bio hints:** rewrite the hints of 5js714xwbw and 2gihoqsoan so they don't give the count or name the false statements. Optionally soften 0c0o8xl90n and ui0mg4ipue.
4. **bio:alz80emcun:** replace the two distractors that contradict the stem with parallel axis options.
5. **T4:** route trains-crossing, mixture-replacement, prob-two-draws, lcm-bells, ratio-difference, work-leaves and avg-teacher through `straddle()` with slips on both sides. Regenerate the affected items (resetProgress).
6. **T3:** widen the slip pools in `respiratory-volumes.js` so that every template can reach every rank.
7. **T5:** change the data-sufficiency stem opener in the 4 items.
8. Retag levels (bio: vq6crbxnwz, sydt47e7rp, 7ndlnt6s8d, 6ezxw3i17x; csat: hpafh4syuh, qp9xdgl20n). Fix "he" in tla8h4h3n4. Soften the wov07ebmvl hint. Qualify the assertion in fmslvzfu0u.
9. Document the label convention for statements and options in `content/SCHEMA.md` (statements A-E, List I A-D, List II I-IV, options (1)-(4) for NEET) before statement-count and match-list items ship.
10. Batch 2: rebalance statement-count keys (B is 6 of 11 now). Vary the tone of comprehension distractors.

After items 1-4, the 13 flagged bio items need a fresh solve and audit. The other 47 bio items may move on now.

## Not checked

- **Second blind hand-solve:** done for no item. Each item had one blind hand-solve. The second check was independent script recomputation (csat) or a re-derivation against the NCERT text (bio), done in the same session.
- **Originality web search:** not possible (search endpoints blocked or returning junk). Needs a human or a working search tool.
- **Translations:** `bio` (NEET `hi`) and `csat` (MPSC needs reviewed Marathi `mr` for Paper II, per `packs/mpsc-pre/facts.md`) have only `en`. Nothing to review. CSAT items must not ship in mpsc-pre without `mr`.
- **Rendering of statement-count, assertion-reason and match-list parts:** no renderer exists yet, so the labels as students will see them could not be checked.
- **NCERT figures and images:** not re-rendered. I relied on the text layer and on the fact-checker's image checks for Table 14.1 and the size figures. No item in this batch uses µm values.
- **IRT:** no response data.
- **Scripts:** a reusable cue script under `tests/` was not added (the write was refused, and the caller asked for no code edits). The checker scripts are in the session scratchpad only.
