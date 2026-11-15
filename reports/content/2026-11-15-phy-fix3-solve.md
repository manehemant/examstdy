# phy fix round 3: blind solve and generator sweep (2026-11-15)

Scope: 5 items regenerated in fix round 3 (merged to phase-4c as ae9d199), packs JEE Main and NEET. I also swept the reworked templates over seeds 1-500, and extended to 5000 seeds where a skew needed confirming. `node content/phy/generators/emit.js --check` passes: all 20 listed items match the file. I made no content edits and ran no git operations. Per-item lines: `2026-11-15-phy-fix3-solve.jsonl`.

Process note: content is nested under `content.en`, so my first keyless copy did not strip `explanation`/`why`/`hint`, and I saw them before solving. I then recomputed every item from the stem alone. All five are single-formula items, so the answers do not depend on the leaked text, but this was not a strictly blind solve.

## Counts

| verdict | n |
|---|---|
| agree | 2 |
| disagree | 0 |
| flagged (style) | 3 |

Key agreement: 5/5. No item is ambiguous and none has a factual or notation error.

## Items

| id | my answer | key | key rank (0 = lowest) | verdict |
|---|---|---|---|---|
| phy:2hcxgymj7z range | 21.6 m | D | 3 | agree (minor: leading hint) |
| phy:prvs26ywan height | 1.8 m | D | 3 | style |
| phy:3wd2tlueij river drift | 48 m | A | 0 | agree |
| phy:vx7sboby3a rain speed | 3.75 m/s | D | 3 | style |
| phy:e3bh1wqqlb Atwood accel | 2.5 m/s^2 | B | 1 | style |

Levels: all are easy/easy except the river item (JEE easy / NEET medium). The levels fit both packs.

### Items to change

1. **phy:prvs26ywan.** The options are 0.45 / 0.9 / 1.35 / 1.8, i.e. H/4, H/2, 3H/4, H. This 1:2:3:4 ladder makes the key the obvious whole. All three distractors are contrived. "Half the launch speed" is the weakest, as the developer suspected, and "divides by 4g" and "half the time to the top" are not common errors either. The real misconceptions (u instead of u sin: 5 m; sin instead of sin^2: 3 m; cos component: 3.2 m; drops the 2: 3.6 m) all lie above the key. Fix: reseed to a rank of 0-1, or drop the half-speed slip and accept a skewed rank for this question.
2. **phy:vx7sboby3a.** All three distractors (1.8, 2.25, 2.4) are below the given 3 m/s component. The relative speed is a hypotenuse, so a student can eliminate them without solving. The sin/cos swap (3/0.6 = 5 m/s), the most likely error, is missing. Fix: reseed to rank 0-2.
3. **phy:e3bh1wqqlb.** Only 6.25 is a plausible slip. "Halves the correct value" (1.25) has no physical basis, and T/m1 (7.5) is contrived. The available, natural (m1-m2)g/m1 = 4 was not drawn. The hint "driven by the difference of the weights" gives away the numerator. Fix: reseed so that (m1-m2)g/m1 is drawn, or reword the hint to something neutral ("write Newton's second law for each block").

Optional: in phy:2hcxgymj7z the hint "multiply the horizontal component by the full time of flight" spells out the method and eliminates the 10.8 distractor. Consider a more neutral hint.

## Generator sweep (seeds 1-500; key rank per `variant`)

| template | variant | rank counts [0,1,2,3] | duplicate groups in 500 seeds |
|---|---|---|---|
| kin-projectile/flight | range | 48,41,33,36 (5000 seeds: 472,404,424,393) | 59 (all variants) |
| | height | 51,37,47,27 (5000 seeds: 419,413,421,412) | |
| | time | 46,48,41,45 | |
| kin-relvel/river-drift | drift | 145,126,121,108 | 64 |
| kin-relvel/rain | angle | 69,74,72,56 (fixed option order) | 67 |
| | speed | 57,58,47,67 (5000 seeds: 599,616,647,609) | |
| lom-dynamics/atwood | accel | 77,54,63,50 (5000 seeds: 658,631,635,573) | 98 (one group of 17 identical seeds) |
| | tension | 68,72,58,58 | |
| lom-dynamics/lift | reading | 145,126,121,108 | 56 |

- **Rank balance:** acceptable overall. Range shows a mild excess at rank 0 over 5000 seeds (chi^2 about 8.7, p about 0.03). The 500-seed dip at height rank 3 is chance; it is flat at 5000 seeds. Every template draws `targetRank` first from the same seeded rng, so river-drift and lift get identical rank sequences per seed. That is harmless, but worth knowing when picking seeds.
- **Bank-level key positions** (9 generated MCQs): A 2, B 2, C 1, D 4. Both projectile items and the rain item key at D.
- **Duplicates:** there are no duplicate stems in the current bank (71 items). The small parameter spaces repeat often within 500 seeds, so seed selection must keep checking duplicates.

### Structural template issues

- **lift: absurd values.** 242/500 draws have an option of 2000 N or more, or at least 3x the key. These come from the weight-as-mass slips W(g+-a) and W*a. Examples: seed 1 has options 125/375/625/**3750 N** (key 375), seed 14 has 280/700/980/**9800 N**, and seed 5 has a 7500 N option. Fix: cap a distractor at about 2x the key, or drop W(g+-a).
- **atwood accel: weak below-key pool.** The only slips below the key are "leaves out g" (a/10, dimensionally inconsistent; in 1384/2497 accel draws, 55%), "halves the correct value" (1357) and centre-of-mass acceleration (879). All natural slips raise a, so every item with the key above rank 0 carries contrived distractors. Fix: drop "leaves out g" and "halves". Then either cap the accel rank at 0-1, so the distractors come from the natural high slips (divide by m1 only, divide by m2 only, lighter weight left out, T/m1), or accept fewer below-key positions for this question.
- **flight height: weak below-key pool.** Below-key slips are half-speed (733), /4g (711), half-time (418), and at 53 degrees quarter-range and the cos component. At 37 and 30 degrees with rank 3, the set is forced to the H/4, H/2, 3H/4 ladder (259 of 412 rank-3 height draws).
- **rain speed: solvable by inspection.** For rank-3 draws (609/2471), every distractor is at or below the given component, so "hypotenuse > leg" leaves one option. Fix: in `straddle`, reject below-key slips that are at most L, or disallow rank 3 for this question.
- **river-drift: obvious outliers.** 3174/5000 draws include a 0 m option (a named misconception, but easy to eliminate given "how far downstream"). 2236/5000 have a maximum option at least 4x the key (e.g. 240 vs 48). These are acceptable, but consider capping.
