# Content audit: phy, batch 1 (after fix rounds 1 and 2), 2026-11-13

This is an independent reviewer audit of every record in the platform bank `phy`: 72 records, which are 71 keyed items plus the truck set stimulus `fyueemz5u6`. The bank serves three packs: jee-main, neet and jee-adv.

Items were judged as shipped. I ran `node tools/build-content.js --include-drafts`, then `node tests/platform-audit-dump.js phy` (keyless) and `--keys`. The structured parts (assertion, reason, List I and List II) are not printed by the dump, so I read them from `content/phy/*.jsonl`.

- The audited commit is 3f8f515 (fix round 2). The working tree for `content/phy` is unchanged from it.
- I did not edit any content, code or `data/` files.

## Verdict: FAIL

- **No critical faults.** All 71 keys were confirmed:
  - a blind hand solve from the keyless dump in shipped order;
  - a second, independent recompute of every numeric key and computed option in Python (sympy/numpy). The wedge was solved from the full ground-frame equations, and the river and least-force optimisations were solved numerically.
- **5 items (7.0%) have a major fault.** All 5 come from generator key-rank template faults. With the options sorted ascending, the key's rank is fixed or confined by construction (M1 below).
  - The validator's per-batch `cue-rank` check cannot see this, because the batch has only 1 or 2 items per template.
  - The new `--sweep` option sees part of it. It reports river-drift, rain, atwood and lift, but it misses the flight variants, because it pools the variants of each template.
- **Every finding from the blind solve, fix round 1 and the fix-1 re-solve is resolved** (see the table below).
- **What can move now:** the other 66 keyed items and the set stimulus may move to `reviewed`, via `auto-checked` and `solved-agree` (every item is still `draft`). Neither child of the set is flagged. The 5 flagged items must wait for the generator fix and regeneration.

## Scope

- **Files:**
  - `content/phy/kinematics.jsonl`: 40 records (39 items plus the set)
  - `content/phy/laws-of-motion.jsonl`: 31
  - `content/phy/units-measurements.jsonl`: 1
- **Generators:** `content/phy/generators/{kin-projectile,kin-relvel,lom-dynamics}.js` (20 batch items).
- **Method:** a full census, so there is no sampling seed. The spot-check seed is 20261113 (mulberry32 shuffle of the sorted passed ids).
- **References:**
  - `content/SCHEMA.md` and `content/_templates/REVIEW.md`.
  - `packs/{jee-main,neet,jee-adv}/{pack.json,facts.md}`. All three packs use the ladder easy, medium, medium-hard, hard. The toughness bands are jee-main 1-4, neet 1-4 and jee-adv 3-5.
  - There is no pack `REVIEW.md` and no phy `STYLE.md` yet.
- **Question types:** 40 mcq-single, 23 numeric, 5 mcq-multi, 2 match-list, 1 assertion-reason, 1 set.
- **Items per pack** (an item can serve more than one pack): jee-main 56, neet 41, jee-adv 13.

| Pack | easy | medium | medium-hard | hard |
| --- | ---: | ---: | ---: | ---: |
| jee-main | 35 | 15 | 5 | 1 |
| neet | 21 | 12 | 3 | 5 |
| jee-adv | 0 | 4 | 9 | 0 |

### Checks run

- `node tools/validate-content.js phy --strict`: 0 errors, 0 warnings. The same result with `--base 627f245`, so rev, revisions and the review logs are consistent across both fix rounds.
- `node tools/validate-content.js phy --sweep` (500 seeds): 4 cue-rank warnings. These are river-drift, rain, atwood and lift.
- `node content/phy/generators/emit.js --check`: 20 of 20 generated items match the generator.
- **Key-rank sweep, seeds 1-300, for every MCQ template, split by question variant.** The script is in my session scratchpad (`rank-sweep.js`).
  - The variant is read from the stem: range, height or time; acceleration or tension; and so on.
  - The rank is taken over the ascending numeric options, which is the order the build ships.
- **Independent key recompute for all 12 templates × 300 seeds** (3,600 draws), by parsing each stem and solving it from scratch (`recompute.js`). Result: 0 mismatches. The same run counted how many distinct items each template produces.

## Scorecards

- **File:** `reports/content/2026-11-13-phy-batch1-audit.scorecards.jsonl`. It has 72 lines, and the fields follow the chem audit's.
- **Verdicts:** 67 pass (66 keyed items plus the set stimulus), 5 flag, 0 fail.
- **My toughness ratings agree with the stored ones on every item.** The level notes below concern pack labels, not toughness.

| Pack | t1 | t2 | t3 | t4 | t5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JEE Main | 7 | 24 | 21 | 4 | 0 |
| NEET-UG | 7 | 17 | 14 | 3 | 0 |
| JEE Advanced | 0 | 0 | 1 | 11 | 0 |

- Every jee-adv item is inside the 3-5 band. Every jee-main and neet item is inside 1-4.
- The jee-adv pack has no toughness-5 item yet. That is acceptable for a first batch, but worth adding.

## Human spot check

- **Drawn (2% of 67 passed records, seed 20261113):** `phy:l9j4dw0eva`, `phy:q9978iqf5n`.
- **Miss rate:** no earlier human check of a phy batch exists, so there is no measured miss rate yet.

## Error rate

Items with a major or critical fault, divided by keyed items. The intervals are 95% Wilson intervals.

| Scope | Faults / items | Rate | 95% CI |
| --- | ---: | ---: | --- |
| All | 5 / 71 | 7.0% | 3.0% - 15.4% |
| kinematics | 4 / 39 | 10.3% | 4.1% - 23.6% |
| laws-of-motion | 1 / 31 | 3.2% | 0.6% - 16.2% |
| units-measurements | 0 / 1 | 0% | 0% - 79.3% |
| Critical only | 0 / 71 | 0% | 0% - 5.1% |

## Faults

### M1 (major, choices: answer cue; template fault): generator key rank is fixed or confined

The build sorts numeric options ascending. In these templates most of the misconception distractors sit on one side of the key, so the key's rank is predictable. Under +4/-1 marking, that gives a guessing edge.

Rank counts below are over seeds 1-300, split by variant. A = smallest option, D = largest.

| Template (variant) | Draws | A | B | C | D | Fault | Batch item(s) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| kin-relvel/river-drift | 300 | 0 | 300 | 0 | 0 | constant rank. Of the five slips in the pool, the "resultant speed" ones fail the 2-dp `nice` filter for every BOATS pair, so the pool is always {0 m (below), inverted ratio (above), shortest-path time (above)}, and "0 m" is always option A. | **3wd2tlueij** |
| lom-dynamics/atwood (acceleration) | 133 | 0 | 133 | 0 | 0 | constant rank. 3 of the 4 slips are larger than the key. | **e3bh1wqqlb** |
| kin-projectile/flight (height) | 99 | 72 | 27 | 0 | 0 | never 3rd or 4th; smallest 73% of the time | **prvs26ywan** (key A) |
| kin-projectile/flight (range) | 104 | 0 | 0 | 72 | 32 | never in the bottom two. The key, 2sc, is beaten only by the 45° maximum range. | **2hcxgymj7z** (key D) |
| kin-relvel/rain (speed) | 146 | 0 | 0 | 109 | 37 | never in the bottom two. 3 of the 4 slips are smaller. | **vx7sboby3a** (key D) |
| kin-projectile/flight (time) | 97 | 0 | 23 | 63 | 11 | minor: never smallest | byx8gblnyc |
| lom-dynamics/atwood (tension) | 167 | 0 | 56 | 96 | 15 | minor: never smallest. The (m1+m2)g/2 and m1g slips are always above the key; only two slips can be above it. | y6bq6vf836 |
| lom-dynamics/lift | 300 | 0 | 140 | 0 | 160 | minor: ma and mg are always ranks 1 and 3, so the key is 2nd or 4th | ji1190x67m |
| kin-relvel/rain (angle) | 154 | text | | | | minor: the key is always "top tilted towards the east", because the rider always rides east | xd9f1w3re3 |

- **Severity:** major for the first five rows. This follows the chem audit's M2 standard: the key is never in the bottom two, or never in the top two, or has a constant rank. The last four rows are minor, because the key still takes 2 or 3 ranks, or because the skew comes only from options that the physics itself eliminates.
- **What the validator misses:**
  - The batch-level `cue-rank` check cannot fire with 1-2 items per template.
  - `--sweep` pools the variants of a template. It reports flight as fine overall (A 72, B 50, C 135, D 43), but a student sees which variant is asked, and per variant the rank is confined.
  - The sweep likewise reports atwood as "never smallest" but does not show that the acceleration variant is a constant B.
- **Fix:**
  - For each template and variant, build pools with slips on both sides of the key. Then choose a target rank uniformly and pick distractors to fit it.
  - Make the sweep group draws by variant: either a `variant` field returned by `sample()`, or the stem's question sentence.
  - Regenerate the five items. A key or option change needs rev + 1 and `resetProgress`, which is moot while the items are draft at rev 1.
- **Count affected:** 5 batch items major and 4 minor, plus every future draw from these templates.

### Minor faults (do not block)

- **Level.**
  - e799zsbk7v is jee-main medium-hard on a toughness-3, label-medium item; suggest medium.
  - fc19m0xndn is labelled medium at toughness 2 (a one-step scalar projection); suggest label easy and neet easy.
  - 1r6n1303r0 is jee-main hard, which is high for a standard movable-pulley constraint; suggest medium-hard. NEET hard is fine.
- **Wording.** In 49odbdm9m4, the why text for "Both A and R are true, but R is not the correct explanation" says "neither part of this option holds", but R is true. Suggest "A is false, so this option does not hold".
- **Display.** c3vwk73dv8's degree options ship shuffled (90°, 180°, 120°, 60°) instead of ascending, because `optionOrder` does not read `$x^\circ$` as a number. This is a toolchain nit (`tools/content-schema.js`), not an item fault.
- **Generator diversity.** Over 300 seeds, banked gives 7 distinct items, incline-down 9, incline-up 13, river-drift 32 and atwood 61. Future batches will run into duplicate stems quickly. The validator catches exact duplicates, but near-duplicates will pile up. Widen the parameter tables.
- **Originality notes (low risk, not faults):** these use common textbook set-ups with new numbers and multi-statement builds:
  - the pendulum in a car accelerating at g/√3 (v8jswoocti)
  - the closest approach of two boats (rme4n7bf5v)
  - stacked blocks (q9978iqf5n)
  - a bullet into a block of 2.49 kg (j4citd0f7x)

  I found no verbatim or near-verbatim reproduction of a JEE or NEET past-paper item or of an NCERT exercise, judging from knowledge. I could not web-search the fix-round-2 numbers: lkviet2bcw (potter's wheel at 90 rpm against a rotor with T = 2.5 s) and c3vwk73dv8 (16 N, 21 N, resultant 19 N, 120°). I know of no stock match for either.

## Earlier findings: all resolved

| Finding (source) | Status as shipped |
| --- | --- |
| 8twkkkxhkk match-list consensus cue, weak entry IV (blind solve) | Resolved. Every List I entry splits 2-2 across the four shipped options. Each option shares exactly 4 pairs with the other three, so neither a vote nor a "compromise" option points to the key. Each distractor differs from the key in 2 or 3 pairs. Entry 5 (II) is the ignore-the-lift slip, and 2, 10, 7.5 and 6 recompute. |
| ukde0faawt match-list consensus cue (blind solve) | Resolved. Only D-IV is modal. Vote scores are 8 for the key against 9, 8 and 7, so the key is not top. The option with the most overlap is a distractor. Each distractor differs in at least 2 pairs. The dimensions are verified. |
| ef043r8683 NEET fit (blind solve) | Resolved: neet dropped; jee-main easy only. |
| e3bh1wqqlb seed 205 vs 316 (blind solve) | Resolved: the record now says 316, and `emit.js --check` passes. (This item is now flagged for M1, a separate fault.) |
| cwgvwipra0 "are" vs "is (are)" (blind solve) | Resolved; recast with one true statement. |
| cqe2ns9h92, r7b2md3zbw, fyueemz5u6 / qecxtyidxq / pr76y7iic5 originality (blind solve) | Resolved: new inverse average-speed problem, new vectors (\|AC×BD\| = 12, triangle area 3), and a new truck set (7.04 m; 8.4758, so 8.48 and 8.47 are accepted). |
| lkviet2bcw stock hour-hand question (fix-1 re-solve) | Resolved in fix round 2: a new potter's wheel and turbine item; blind 15:4 agrees. |
| c3vwk73dv8 5-8-7 number set (fix-1 re-solve) | Resolved in fix round 2: 16, 21, 19 N, so cos θ = -1/2 and θ = 120°; blind agrees, and the why values recompute. |
| 49f5830oql stale hint (fix-1 re-solve) | Resolved: the hint now names energy for the impact speed and vertical motion for the height and time, which matches the statements. The keys {30 m, 30 m/s} are complete (t = 1+√6 s, range 59.7 m). |

### Other checks with no fault

- **mcq-multi key counts:** 1 key once, 2 keys twice, 3 keys twice. No count cue.
- **Shipped multi-answer positions:** A 3, B 2, C 2, D 4.
- **Numeric MCQ key positions:** A 6, B 9, C 8, D 6.
- **Text MCQ key positions:** A 5, B 2, C 3, D 3.
- **Longest-option cue:** the key is the longest option in 0 of 14 items.
- **Statement-subset majority:** none. There are no statement-count items. In the 3-key mcq-multi items, the single false statement is a real slip (37° against 53°; B's normal force from B's weight alone).
- **Syllabus:**
  - The vectors topic is neet-only, and its 3 items are neet-only.
  - The non-inertial-frames topic is jee-adv-only, and its items (v8jswoocti, pr76y7iic5's alsoIn, 8twkkkxhkk's alsoIn) are jee-adv-only.
  - The SHM statement in v8jswoocti is inside the JEE Advanced syllabus.
  - The calculus items (l9j4dw0eva, s6qcymlxzm, 2014vs8m0t) fit NEET's "elementary differentiation and integration for describing motion".
- **Explanations:** all agree with their keys, and every `why` matches the slip of its own option. I recomputed each slip value: for example 150 and 160 for river-drift, 75 and 80 for closest approach, 62.5 for the wrong-angle least force, and 12 N for force-on-the-top-block.
- **Hints:** none gives the answer away.

## Fix list for satprep-developer

1. **M1 (template, major):**
   - Rework the distractor pools in `kin-relvel.js` (riverDrift, rain speed), `lom-dynamics.js` (atwood acceleration) and `kin-projectile.js` (flight height and range) so that the key's rank is uniform per variant. Pick the target rank first.
   - Regenerate 3wd2tlueij, e3bh1wqqlb, prvs26ywan, 2hcxgymj7z and vx7sboby3a, and re-run the solver on them.
   - While in these files, also balance flight time, atwood tension and lift, and randomise the rider's direction in rain angle (all minor).
2. **Tooling:** make `tools/generator-sweep.js` group draws by variant, using a `variant` field from `sample()` or the stem's question sentence. Then the sweep would have caught the flight and atwood-acceleration faults by itself. Keep `--sweep` in the pre-approval command.
3. **Generator diversity:** widen the parameter tables for banked, incline-down, incline-up and river-drift.
4. **Minor level retags:** e799zsbk7v (jee-main medium), fc19m0xndn (label easy, neet easy), 1r6n1303r0 (jee-main medium-hard).
5. **Minor wording:** the why text for the "both true" option in 49odbdm9m4.
6. **Toolchain nit:** have `optionOrder` read `$n^\circ$` as a number, so degree options ship ascending (c3vwk73dv8).

## Not checked

- **Web originality search:** not run, because no web tool was available. Originality was judged from knowledge only, including the two fix-round-2 rewrites.
- **NCERT text:** I did not re-read the NCERT PDFs. I relied on the fix-1 solver's check of the ch. 3 and ch. 6 sections for ef043r8683.
- **Hindi content:** none exists yet.
- **Human spot check:** no earlier phy human spot-check results exist, so the miss rate is unmeasured.
- **Second solve:** the second check of each key was an independent script recompute, plus a re-derivation of the conceptual items. It was not a second fully separate blind hand solve.
