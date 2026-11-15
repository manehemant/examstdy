# Blind solve: math-in fix 5 (xb9rputx80), 2026-11-15

**Source.** `content/math-in/` at e5b8ca2 on origin/phase-4c. The checkout matches it, and `run.js --check` passes.

**Method.**
- I worked in a new scratchpad subfolder, `fix5-1794747519`, and wrote nothing to the fix3 or fix4 folders.
- The stripping script removed key, explanation, why, hint, answer, correct, solution, notes, review and provenance at every level, and shuffled the options. I solved from that copy before opening the key.
- I ran the sweep on lim-factor v5, seeds 1-500, plus seed 2111.

## Verdict: key agrees; **hold** (moderate cue, same family as the fix-4 hold)

**Item.** xb9rputx80, lim-factor v5, seed 2111, jee-main easy.

**Solve.** lim as x→7 of (x² − 4x − 21)/(x² + 2x − 63) = lim (x − 7)(x + 3) / ((x − 7)(x + 9)) = 10/16 = **5/8**. The key, 5/8, agrees.

**Item quality.**
- No ambiguity, and easy fits.
- Each distractor is a plausible named slip:
  - 3/16: the other root taken as the sum of the roots.
  - 5/7: the denominator factorised as (x − 7)(x + 7).
  - 7/4: the other root taken as the product of the roots.
- The hint (a factor x − 7) is a method prompt, not a giveaway.

## Cue: unreduced share hub, per-pair scaling

Before reduction the options read 3/16, **10/16**, 10/14, 28/16:

| option | unreduced | which slip |
|---|---|---|
| 3/16 | 3/16 | numerator slip |
| 5/8 (key) | 10/16 | none |
| 5/7 | 10/14 | denominator slip |
| 7/4 | 28/16 | numerator slip |

The key shares its denominator 16 with two options and its numerator 10 with one. This is exactly the hub that decided seed 2101 in fix 4. v5's rule misses it because it scales only the option under test and compares it with the others as printed. Scaled that way, 5/8 → 10/16 matches only 3/16's denominator, so v5 scores the key 1, the same as two other options.

Now allow a link when either option of a pair, scaled by k up to 9, matches the other's numerator or denominator:
- 5/8–3/16 link through 8×2 = 16.
- 5/8–5/7 link through the shared numerator 5.
- 5/8–7/4 link through 4×2 = 8.

With that, the key's degree is 3 and the others' degrees are 2, 1 and 2. **The key is the unique hub.** A student who sees "three options over powers of 2, and the 5 repeated" lands on 5/8.

Across the family this per-pair hub is rare: it fires in 35 of 495 draws and picks the key 64% of the time (unique hub: 24 draws, 71%). That is under the tool's application thresholds. But it decides this item, and it is the cue the round was meant to remove.

**Fix.** In `structure-cue.js`, link two options when either one, scaled by k up to 9, matches the other's numerator or denominator. Avoid that hub in `pickDistractors`, then redraw the seed.

## Every rule on the item (key at index 1 of 3/16, 5/8, 5/7, 7/4)

| rule | on the item | v5 family (495 draws; 6 seeds return null under strict-only builds) |
|---|---|---|
| per-pair scaled share hub (k up to 9) | **unique, the key** | 64% (35), unique 71% (24) |
| v5 scaled share hub (option scaled, others as printed) | ties three, including the key (33%) | 13% (261): inverted, a mild elimination |
| lone numerator (three share one) | no (5 is shared by two) | none fires (v5 rule) |
| numerator shared | the key and 5/7 (50%) | 34.7% (75) |
| only integer | none | none |
| denominator = sum of two other denominators | none | 13% (185) |
| denominator = sum of two numerators | the key (8 = 3 + 5) | 29.6% (194), no lift |
| denominator = n + d of another option | none | 25% |
| residue mod 2-5, reduced numerators | none fires | mod3 15% (65), mod5 (6) |
| residue on the common denominator | mod 2 rules out 3/16 | mod2 7.7% (350); **mod4 2.6% (235, 47% of draws)** |
| rank | 1 | .23/.26/.25/.26 |
| nearest / farthest from mean | 5/7 / 7/4 | 29% / 26% |
| smallest / largest abs value | 3/16 / 7/4 | **14.9%** / 30% |
| smallest / largest numerator | 3/16 / 7/4 | 16.7% / 34% (263) |
| stem-readable option | none | 11.4% (185), so avoiding it gives 33% |
| hub (stem numbers / 1..6) | does not fire | 32% (39) |
| chain x2, x3, x3/2 | does not fire | 50% (9) |
| chain up to x6, unique | does not fire | 65% (49) |
| sign, denominator pairs, grid | all positive; denominators distinct; no grid | n/a or at chance |

**Fallback level.** Seed 2111 was built at level 2. So were 405 of 495 v5 seeds; 90 reached level 3.

**Family-level advisories (not blocking for this item):**
- Using residues on the common denominator, the odd one mod 4 is almost never the key (2.6% when it fires, in 47% of draws). Measured that way, it meets the tool's elimination-fault threshold.
- The smallest option (14.9%) and readable options (11.4%) are mild eliminations.

## Pinned items

**s66156gjd5** and **18fp56702a** are byte-identical to their post-promotion lines at 27f59b8, both still on template v4 and rev 4. Compared with the fix-4 build (90e0b7f), the only change is the `review` block (promotion to reviewed). Every other field is identical.

## Can xb9rputx80 go to reviewed?

**Not yet.** The key is correct and the item is otherwise sound. But the per-pair scaled share hub uniquely picks the key, and that is the same cue that held seed 2101. One more seed, chosen with the wider link rule above, should clear it.

If the coordinator decides to accept a rule that fires in 7% of draws, the item is otherwise ready.
