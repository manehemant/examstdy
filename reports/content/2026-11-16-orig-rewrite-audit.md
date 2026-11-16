# Change audit: originality rewrites (batch orig-rewrite-2026-11-16), 2026-11-16

Scope: the 13 rewritten draft items at origin/phase-4c head 4bf23bd (the main checkout matches it; no local changes under content/, tools/ or packs/), and the `csat-numeracy/markup-discount` v1 template.

- gre-q: p274th3asx, be7m9fetia, eiupl3pa6m, l0yu6kr0lq, 67dxsq5s1y, ctautt4p0f, rqbkle1psz, 4s1bmxoz4r, ukmig0n3qs
- csat: o7zq8of35x (generated, seed 6)
- chem: 3kvljmdvpm
- bio: 7vcs30exzs, 6ezxw3i17x

Inputs: `reports/content/2026-11-16-originality-rewrite-solve.md` (first 6), `reports/content/solver/gre-q-orig-rewrite-2026-11-16.md` (7 gre-q), the copyright reviewer's open lines in `reports/content/feedback/`, and `packs/{gre,neet,jee-main,upsc-pre,mpsc-pre}/pack.json`. I edited no content or code and changed no status.

## Verdict: FAIL

- **Keys: 13 of 13 correct.** I solved every item from a keyless copy (key, explanation, why, hint, answer, correct, solution, notes, note, review, revisions stripped at every level), then recomputed every numeric key by script. Every item has exactly one defensible answer.
- **4 items have a major no-solve cue:** csat:o7zq8of35x (fail), gre-q:be7m9fetia, gre-q:l0yu6kr0lq and gre-q:rqbkle1psz (flag).
- **9 items pass.** 3 of them carry minor, non-blocking notes (p274th3asx level, chem toughness, bio axis wording).
- **No other item changed.** Against cf7cabf (the commit before the rewrites), the gre-q, csat, chem and bio banks have the same 264 records. Only the 13 batch items changed, plus csat:szd2fq67i3 and csat:uwz23z734l. In those two, only `review.status` and one appended log entry changed (reviewed to approved, by the owner in chat, 2026-11-16). No item that was approved at cf7cabf changed outside this batch. `validate-content --base cf7cabf` gives 0 errors and 0 warnings for all four banks, so rev, resetProgress and the review logs are consistent.

## Per-item results

| Item | Blind answer = key | Verdict | Reason |
|---|---|---|---|
| gre-q:p274th3asx | 31 | pass (minor) | Kofi 31, niece 11; this is the only solution. Level reads medium, not medium-hard (two linear equations, no trap); both solvers agree. |
| gre-q:be7m9fetia | 26 | **flag, major** | **Near-twin:** 25 and 26 are the only close pair (gap 1; the next gap is 3), and the key is the upper end. **Chain:** 38 − 12 = 26 is on the page. Counting the 38 multiples of 8 (the hint's first step) and spotting 12 gives the key without the lcm step, which is the skill being tested. The medoid is also the key. Key is value 3 of 5. Medium-hard is defensible (the lcm-versus-product trap). |
| gre-q:eiupl3pa6m | D | pass | Break-even at s = 2.5r, inside r < s ≤ 3r. Both worked cases check. |
| gre-q:l0yu6kr0lq | 60% | **flag, major** | **Bounds:** 150% and 250% cannot answer "by what percent is it less", which leaves 3 live options. **Complement:** 40 and 60 are the only pair summing to 100, and the key is in it (50% for a test-wise guess, against 20%). The medoid is the key. Key is value 3 of 5. The copyright reviewer also has an open major line here (published 150%/60% item), so this item is rewritten anyway. |
| gre-q:67dxsq5s1y | (x−12)(x+9) | pass | The per-part consensus and the medoid both give (x−12)(x−9), not the key. The sign rules are still needed. |
| gre-q:ctautt4p0f | −3/2 | pass | No consensus or medoid cue (signs 2/3, magnitudes 2/2). |
| gre-q:rqbkle1psz | 17√3 | **flag, major** | **Per-part consensus:** 17 is the only repeated coefficient and √3 is in 3 of the 4 surd options. The only option with both is the key, so no root has to be simplified. |
| gre-q:4s1bmxoz4r | 27/110 | pass | 990N = 243. Fraction entry accepts equivalent fractions (core/qtypes.js). |
| gre-q:ukmig0n3qs | A | pass | (4+1)(1+1) = 10 > 9. The usual slips (8, 5, 4) all lead to B. |
| csat:o7zq8of35x | 56% | **fail, major** | Template cue (below): the key is the largest option under 100%, and 156% is key + 100. The closest pair (52.5, 56) also holds it. The validator gives a `--strict --sweep` cue-rank ERROR for this question form. |
| chem:3kvljmdvpm | A false, R true | pass (minor) | Both NCERT quotes support the key (4.9, 4.9.1). The whys fit their options, and the stored A/R order is kept. Toughness 2 may fit better than 3. |
| bio:7vcs30exzs | protein synthesis | pass | NCERT 8.5.10. The SER citation is now 8.5.3.1, p.95, and the hint is neutral. Options are 50 to 52 characters long. |
| bio:6ezxw3i17x | A true, R false | pass (minor) | NCERT 14.2. The key holds under NCERT's axis names and under human anatomy, but the explanation could say it uses NCERT's names. |

All the whys and explanations recompute: each distractor's stated slip gives that option's value. Units and notation are correct. No item refers to an option by letter.

## The earlier solver notes, weighed

1. **The two gre-q levels look medium.**
   - p274th3asx: agreed (minor, retag).
   - be7m9fetia: medium-hard can stay. The lcm-versus-product trap is real, and the bank already rates comparable ratio and mixture items medium-hard at toughness 3.
2. **The A/R items have no "both false" option.** This is NEET's own 4-option format. Spotting the false half still needs the fact, so it is not a no-solve cue. A/R key balance per file: chem chemical-bonding A1 B1 C1 D1; bio breathing A2 B1 C1 D1. Not a fault.
3. **rqbkle1psz: 17 and √3 meet only in the key.** Upheld as a major fault (per-part consensus). The solver saw it and did not file it, so a feedback line goes to the solver.
4. **Arithmetic mcq-single keys bunch at the third position.** Upheld at bank level. These are shipped positions for gre-q 5-option numeric mcq-single:

   | Scope | A | B | C | D | E |
   |---|---|---|---|---|---|
   | All gre-q | 3 | 4 | 8 | 1 | 2 |
   | arithmetic.jsonl | 1 | 3 | 5 | 1 | 0 |

   Overall, C is 44%, against a 20% guess. be7m9fetia and l0yu6kr0lq both add a C key. The validator's chi-square cannot see this at n = 10 to 18, so I filed it as an author line.

## Cue checks on the items (no-solve rules)

Rules applied to each mcq item, scored on whether they pick the key:
- sorted rank, longest and shortest option;
- lone whole number and fewest decimals;
- factor pairs (×1.5, ×2, ×3, ×4, ×5, ×10);
- +100 pair, difference of two options, arithmetic and geometric midpoint;
- closest pair (relative and absolute), log-medoid, largest gap;
- stem-readable option, lone option over 100%;
- per-part consensus (factors, surds, signs).

These rules pick the key:

| Item | Rules that pick the key |
|---|---|
| be7m9fetia | closest pair upper, medoid, 38 − 12 chain |
| l0yu6kr0lq | medoid, ×1.5 pair upper (40/60), complement pair after the bounds rule |
| rqbkle1psz | per-part consensus, absolute closest pair upper |
| ctautt4p0f | smallest only (a single rank, balanced bank-wide) |
| 67dxsq5s1y | none |
| o7zq8of35x | largest under 100%, +100 pair smaller end, closest pair upper, largest gap lower, smallest whole number |

**Hint-plus-options test.** Every hint names a method or a source. None, read with the options, leaves only the key or settles A or R. Word overlap with the key: none, except the bio 7vcs30exzs hint, which shares "nucleoli" with a distractor, not the key. The be7m9fetia hint's first step is exactly what turns the 38/12/26 chain into a shortcut; that fault is counted under the item's options, not the hint.

## markup-discount template re-sweep

The template draws `csat:o7zq8of35x` (seed 6) and `csat:jfzsb5glgx` (seed 7, approved). The 30/20 exclusion moves the PRNG stream for seeds that drew it, so I swept again.

- **Ranges:** seeds 1-500 and seeds 5001-7000 (out of sample), with 0 throws. Script: `dump.js` and `rules.py` in my scratchpad.
- **Reachable parameters:**
  - markup form: 17 distinct (d, p) pairs;
  - profit form: 14 distinct (m, d) pairs.

| Rule | Markup form, 1-500 (287) | Markup form, 5001-7000 (1095) | Profit form, 1-500 (213) | Profit form, 5001-7000 (905) |
|---|---|---|---|---|
| Key rank, smallest to largest | 0 / 0 / 139 / 148 | 0 / 0 / 553 / 542 | 170 / 43 / 0 / 0 | 733 / 172 / 0 / 0 |
| **Largest option under 100%** | **287/287 (100%)** | **1095/1095 (100%)** | n/a | n/a |
| +100 pair, smaller end | 139/139 | 553/553 | n/a | n/a |
| Largest option | 52% | 50% | 0% (rules out) | 0% (rules out) |
| Smallest option | 0% (rules out) | 0% (rules out) | 80% | 81% |
| Closest pair, upper end | 82% | 87% | 5% | 6% |
| Smallest whole number | 9% | 9% | 97% | 95% |
| Stem-readable option (p+d, m−d, ...) | 0% of 85% (rules out) | 0% of 83% | 0% of 85% | 0% of 87% |
| Midpoint | 0/6 | 0/35 | 0/172 (rules out) | 10/769 (rules out) |
| ×3 / ×5 pair, smaller end | 18/21 | 69/89 | 20/20, 20/20 | 59/59, 59/59 |
| Longest option | 10% | 15% | 0/50 | 0/204 |

**Cause:** in the markup form, p+d, p+d+pd/100 and (p+d)(100+d)/100 are always below m = 100(p+d)/(100−d). The only slip above m is 100+m. So `straddle()` can only put the key at value 3 or 4, and whenever an option sits above the key it is the key + 100.

**Validator:**
- `validate-content csat --strict --sweep` reports cue-rank ERROR for both markup-discount question forms. The same errors, and 16 others on other csat templates, were already present at cf7cabf. So the csat bank has not passed `--strict --sweep` while its items were being approved.
- gre-q reports 2 cue-rank errors (pct-successive templates). They are not in this batch and were also present at cf7cabf.
- chem and bio give 0 errors and 0 warnings.

**Generator checks:**
- csat `build.js --check`: up to date.
- chem `mole-concept.js --check`: 18/18.
- bio `respiratory-volumes.js --check`: 5/5.
- gre-q `build.js`: 0 problems. None of the gre-q rewrites is generated.

**Tool gap:** `tools/review.js promote csat:o7zq8of35x --dry-run` would not refuse the item. Promote's strict check does not run the template sweep, so this audit is the only gate for this fault.

## Feedback filed (status open)

| File | Line | To | Severity |
|---|---|---|---|
| `reports/content/feedback/gre-q-orig-rewrite-2026-11-16.jsonl` | be7m9fetia | author | major |
| | l0yu6kr0lq | author | major |
| | rqbkle1psz | author | major |
| | arithmetic C bunching (bank) | author | major |
| | p274th3asx level | author | minor |
| | rqbkle1psz | solver | major |
| | be7m9fetia | solver | major |
| | l0yu6kr0lq | solver | minor |
| | unshuffled keyless copy | solver | minor |
| `reports/content/feedback/csat-orig-rewrite-2026-11-16.jsonl` | markup-discount template | generator | major |
| | o7zq8of35x | author | major |
| | jfzsb5glgx (approved sibling; flagging it needs the owner's go-ahead) | author | major |
| | o7zq8of35x | solver | major |
| `reports/content/feedback/chem-orig-rewrite-2026-11-16.jsonl` | toughness | author | minor |
| `reports/content/feedback/bio-orig-rewrite-2026-11-16.jsonl` | 6ezxw3i17x axis names | author | minor |

The copyright reviewer's open lines (l0yu6kr0lq near copy; markup-discount stock pairs) are theirs and still open. Neither affects the 9 items that pass here.

## Error rate

| Measure | Count | Rate | 95% Clopper-Pearson interval |
|---|---|---|---|
| Key errors | 0 of 13 | 0% | 0% to 24.7% |
| Items with a major or critical fault | 4 of 13 | 30.8% | 9.1% to 61.4% |

## Human spot check (for the owner)

- **Sample:** 2% of the 9 passed items, rounded up to 1 item, drawn with `random.Random(20261116)` from the sorted list: **gre-q:4s1bmxoz4r**.
- **Miss rate:** no earlier human miss rate is recorded for these banks.

## Ready to promote to reviewed (9)

gre-q:p274th3asx, gre-q:eiupl3pa6m, gre-q:67dxsq5s1y, gre-q:ctautt4p0f, gre-q:4s1bmxoz4r, gre-q:ukmig0n3qs, chem:3kvljmdvpm, bio:7vcs30exzs, bio:6ezxw3i17x

- **Caveat:** each also needs the copyright reviewer's pass (step 4).
- **Minor notes:** the minor lines can be fixed with the promotion or later; they do not block.

**Not ready:** csat:o7zq8of35x (template fix, then regenerate), gre-q:be7m9fetia, gre-q:rqbkle1psz, gre-q:l0yu6kr0lq (also the copyright rewrite). After the fixes, each goes back through the blind solve and this audit.

## Files

- Scorecards: `reports/content/2026-11-16-orig-rewrite-audit.scorecards.jsonl` (13 lines).
- Feedback: the four files above (lines appended; no line removed).
- Not covered here: originality, which belongs to the copyright reviewer.
