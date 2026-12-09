# MSCE February 2020 PUP Class 5 old-format papers: final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** Class 5 PUP (pack msse-4), Papers 1 and 2, Marathi and English media. PSS 2020 is not in this batch, because only an interim key exists for it.
  - Files: `content/msse-{mr,en,math,intel}/pup-pyq-2020.jsonl` on `msse-pyq-old-2020-fix` at 8f467339.
- **Inputs read:**
  - Solver report `reports/content/solver/msse-pyq-old-2020-2026-12-07.md` (8472f979, 1593be71).
  - Author fix round 8a8913e8: all 70 solver lines are marked fixed.
- **Method:** the same as the 2021 audit.
  - **Keyless copy.** I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en. It also strips optionMarks, the key_* fields, review, revisions, difficulty and packs.
  - **Figures.** I read every figure that decides a key from the image files (P1 Q42, Q45–46, Q48, Q66, Q72, Q73 and mr Q18; P2 Q34, Q36, Q44, Q47, Q48, Q52, Q57, Q64/69, Q65/70 and Q68). Q44 is a by-hand count of 14 triangles: 7 above the crossbar, 2 ears, 2 thin lower triangles, 2 ear-plus-lower triangles and the whole figure.
  - **Level before hint.** I judged every item's level before its hint.
  - **Decision rule (2021 standard).** An item is blocked if any of these holds:
    - it has no single defensible key, or no single defensible scoring, and is not disputed;
    - its hint passes the hint-plus-options test;
    - it plays easy at toughness 2 or above;
    - it is labelled two or more notches too high.
  - A one-notch over-label is flagged but not held.

**Verdict: FAIL on Paper 2; PASS on Paper 1.** One item is held (x9z39tib2g, PUP Paper 2 Q35). The other 204 live items may be promoted now, and practice will serve 115 of them.

| Paper | Live | Held | Promotable | Disputed / t1 / practice-eligible | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 95 | 0 | 95 | 3 / 45 / 47 | PASS |
| PUP Paper 2 | 110 | 1 (fail) | 109 | 7 / 34 / 68 | FAIL |
| **Total** | **205** | **1** | **204** | **10 / 79 / 115** | |

## Counts

| | Count |
|---|---|
| Live items | 205: PUP P1 95, PUP P2 110 |
| Retired | 11 (MSCE cancelled rows `#`): P1 en Q43, Q51, Q57, Q60, Q67; P1 mr Q6, Q24, Q32; P2 en Q21, Q43, Q73 |
| key_disputed | 10: 8 flagged (1iuae7cxu0, 3mfj2nrszq, 5durl2rqwf, b4be8t0dgz, ct6ymemas8, ec6f075a3k, finp6e0sni, he7rd03ovy) and 2 draft (1ton8nhtye, pelevqhrtk) |
| optionMarks on undisputed items | g5pg4eylkg, bfuzxsx1i6, jmhfndzpw5, x9z39tib2g, 4t3izz4qyq |
| Levels | medium t1: 79; medium t2: 32; medium-hard t3: 75; hard t4: 18; hard t5: 1. No item is labelled easy |
| Verdicts | 182 pass, 22 flag (all minor, none held), 1 fail |

## 1. Platform gates

The gates are unchanged from the 2021 audit:
- `inPractice` = not reserved, not outdated, not disputed, and not below the floor.
- msse-4 sets the floor, so t1 items stay out of practice.
- optionMarks are scored in practice.

## 2. Keys

- **Rows:** every live key equals row 1 of `content/_pyq-keys/msce-pup-2020-p{1,2}[-medium].json`: 205 checked, 0 mismatches.
- **Blind solve:** my answers match the stored key, or an MSCE optionMarks answer, on every undisputed item. Wrong keys among undisputed items: 0 of 195.
- **The 10 disputed items are all sound disputes:**
  - ct6ymemas8: doubling takes 25 years, which is not an option.
  - finp6e0sni: 333 × 333 and 111 × 999 both give 110889.
  - 5durl2rqwf: the figure has 5 triangles and 0 squares, which is not an option.
  - 3mfj2nrszq, ec6f075a3k, b4be8t0dgz, he7rd03ovy and 1iuae7cxu0: judgement calls in the printed paper.
  - 1ton8nhtye and pelevqhrtk: see below.
- **1ton8nhtye (judgement call):** the dispute naming नाण्यांचा-छनछनाट is right. The usual pair is नाण्यांचा खणखणाट, and छनछन is the sound of anklets. Clouds also take गडगडाट, so MSCE's ढगांचा-कडकडाट and the coin pair are both arguably wrong. The dispute is accepted.
- **pelevqhrtk (judgement call):** MSCE accepts 15 (3 × (n − 1)) and 21 ((n − 3)(n + 1)). The rule 1 + 2 + … + n − 3 also turns 5 into 12 and gives 18 for 6, a reading as simple as either of MSCE's. One pair cannot fix the rule, so the dispute naming 18 is right. Accepted.
- **New fail, x9z39tib2g (P2 Q35):** the key is 46. The series interleaves 3, 7, 15, 31 (×2 + 1) and 4, 10, 22 (×2 + 2), so the next term is 22 × 2 + 2 = 46. MSCE also accepted 40, and optionMarks store both.
  - No rule gives 40. The explanation offers only "31 + 9", and the differences 1, 3, 3, 5, 7, 9 follow no pattern.
  - Practice scores optionMarks, so a student who picks 40 would be marked right.
  - Fix: set key_disputed. The official key and marks are kept for the full paper.
  - The solver agreed with the key without checking that 40 is defensible.
- **optionMarks items that pass:** in each of these, every accepted option is defensible.
  - g5pg4eylkg: two sentences are wrongly punctuated. The item is t1.
  - bfuzxsx1i6: options 2 and 4 say the same thing.
  - jmhfndzpw5: the booklet prints 56 772 twice.
  - 4t3izz4qyq: both readings are sound, and MSCE accepts both for the Marathi medium. The English twin 1iuae7cxu0 is disputed because MSCE's English key accepts only 1.

## 3. Level

- **No fails or held flags.** The solver's level lines were all applied in 8a8913e8. I found no t2 or higher item that plays easy.
  - jfszweu32p (P1 mr Q5, t2) was the closest call. The keyed line is in the advertisement, but the "सर्व वस्तू विद्यार्थ्यांनी बनवल्या" trap needs the reader to notice "ठरावीक", so it plays medium.
- **One notch over (minor, not held):**
  - P1: zo2n1xft6e, 0wspkff5e8, 1sczm1tj3e, kfs5694xmm, lk63mdevoq, m7zjop9s6j, ztmz9ojcrl, ibdyg9xm4l, oto6ldp0sr.
  - P2: 5uveavdwrc, sbg32pe5iy, 6squd2u6a4, gfivb2yf8f, r3d33y705p, ilnqqovp78, dr5fr8m4yt.
  - The Venn twins ilnqqovp78 and dr5fr8m4yt read one region. Unlike the plain Venn in 2021's 7m2555v1tv (which failed), the triangle's slanted side makes the regions irregular, so they play t2, not easy.
- **Hard items** (P2 Q44 t5; Q37, Q52, Q54, Q74; mr Q13, Q17, Q43, Q73; P1 mr Q11 and Q12) play hard or medium-hard.

## 4. Explanations and text

Every explanation agrees with its key.
- r3d33y705p: MSCE's "bears : snore" is best of four. Bears growl, but the other three sounds belong to other animals. Minor flag.
- **Underline notes:** five stems name an underlined word without the bank's "(Underlined: …)" note. Only one word can be meant in each, so none is ambiguous. Minor flag: add the note for consistency.
  - Items: qt19msm7xp (शाळा), jz26fmfc2d (चपला), 05eqlgyugr (वृद्ध), fpa6ghqbcl (once in a blue moon), lazr6wi3cx (Ph.D.).
  - I confirmed the underlines on the scans for qt19msm7xp and jz26fmfc2d.

## 5. Hints (hint-plus-options test, including word overlap)

Every hint on a t2-or-above item is a method pointer. Typical examples: "compare part by part", "look for one rule and test it on every term", "label every corner", and Marathi hints that only restate what the stem asks.
- None names a rule, a split, a count, a category the stem does not already name, a deciding line or a trap.
- None leaves only the key with the options.
- The "read the question again" hints (jacpb3bhjy, lk63mdevoq, kyabkst3rz) nudge toward care without naming the trap. They pass.

## 6. Typing check against the booklet scans, and the fidelity edits

**My sample covers the parts the solver did not.** I downloaded the four booklets from the provenance URLs and read them at 70–500 dpi. Pages checked:

| Booklet | Questions checked |
|---|---|
| English P1 | Q1–Q9 |
| Marathi P1 | Q10–Q12, Q13–Q25, maths Q58–Q62 (both language columns) |
| English P2 (Marathi section) | Q11–Q17 |
| Marathi P2 (English section) | Q1–Q16 |

- Stems, options, option order and grids match the print.
- No new typing errors were found.

**The 3 fidelity edits:**
- **425948j92e** (P1 en Q5): the booklet underlines "a grand feast". The added "(Underlined: a grand feast)" is correct and makes the key What the only answer. Pass.
- **zgkd0h9t9o** (P2 Marathi Q15): the booklet underlines the second तीर (in "तीर सोडला"). The added note is correct, and the key शर is the only answer. Pass.
- **7yrjzq1e2x** (P1 mr Q12): option 1 was changed from असतं to असते.
  - At 500 dpi the mark over त is a slanted stroke of the same shape as the e-matra in मध्ये on the same line, not a round anusvara dot. So the booklet reads "असते", and the edit is right. The mark is faint, which explains the import slip.
  - The grid (ने णी भं ग र टी / त ही ना पा / दु ल्या / का मा) is as printed, including टी for ठी.
  - Pass.

**finp6e0sni (review log):** rewording the import note in place is not acceptable.
- The original note was wrong: it had MSCE's key and the alternative swapped. But `review.log` is the audit trail, and the import entry should still show what the importer wrote.
- The `revisions` entry ("import review note corrected") records that a change was made, but not what the note said.
- Fix: restore the original wording, then append a new log entry by xp-content-author with the corrected statement, dated, citing 1593be71.
- This is a minor author line. It does not hold the item, which is key_disputed and out of practice in any case.

## 7. No-solve cues

The options are printed past-paper options. Nothing is held on cues alone. There is no generator.

There are 195 undisputed single-key items. Key positions 1 to 4 are 47, 49, 49 and 50. Per paper, the largest share is P2 option 3, at 31 of 103 (30%, +5).

| Rule | Fires | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 89 | 30 | 34% (25–44) | +9 |
| Shortest option | 84 | 15 | 18% (11–27) | −7 |
| Length outlier | 9 | 5 | 56% (27–81) | +31, n = 9 |
| Bigram medoid | 71 | 27 | 38% (28–50) | +13 |
| Stem overlap | 15 | 3 | 20% (7–45) | −5 |
| Factor hub | 7 | 3 | 43% (16–75) | +18, n = 7 |
| Midpoint of two others | 8 | 0 | 0% (0–32) | rules the midpoint out, n = 8 |
| Lone round number | 11 | 3 | 27% (10–57) | +2 |
| Near-twin pair holds key | 32 | 23 | 72% (55–84) vs 50% | **+22** |
| Numeric rank min / 2nd / 3rd / max | 61 | 9 / 14 / 16 / 22 | 15 / 23 / 26 / 36% | −10 / −2 / +1 / +11 |

- **Above the 15-point line:**
  - near-twin (+22, n = 32);
  - length outlier (+31) and factor hub (+18), both on samples under 10.
- **Rules that come close to ruling an option out:** the midpoint is never the key (0 of 8).
- All of these come from printed options. They are recorded and not held. Authors should note that a hint must never point at the closest pair.
- The key takes every numeric rank.
- **Bounds:** 5durl2rqwf and ct6ymemas8 have no correct option (both disputed). No other printed option is impossible on physical grounds.

## 8. Validator

`node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors in each bank.
- Each bank has 2 warnings, because there is no packs/msse-4 or packs/msse-7 `pack.json` on this branch.
- There is no generator, so there is no `--check`.

## 9. Held items (1)

| ID | Paper | Verdict | Reason |
|---|---|---|---|
| msse-intel:x9z39tib2g | PUP P2 Q35 | fail (major) | Undisputed, but MSCE's optionMarks accept 40, which no rule supports, so practice would mark a wrong answer correct. Set key_disputed. |

## 10. Promotion and error rates

- **Promotable now:** all 205 live items except msse-intel:x9z39tib2g, which is 204 items (`held: false` in the scorecards).
  - Of these, 10 are key_disputed and 79 are t1. The platform keeps both groups out of practice.
  - That leaves 115 practice-eligible items.
  - When x9z39tib2g is disputed it stays out of practice, so 115 is also the final served count.
- **Still `flagged` in review.status:** the 8 flagged disputed items listed in Counts. 1ton8nhtye and pelevqhrtk are disputed in draft; both stay out of practice. Clearing these is the coordinator's call. I made no status changes.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer or scoring | 11/205 (10 disputed + 1 new) | 5.37% | 3.02–9.35% |
| Wrong key among undisputed items | 0/195 | 0% | 0–1.93% |
| Fail | 1/205 | 0.49% | 0.09–2.71% |
| Held | 1/205 | 0.49% | 0.09–2.71% |

## 11. Human spot check (2%)

- **Pool:** the 97 items that passed, are not held, are not key_disputed and are not t1.
- **Sample:** ceil(2% of 97) = 2 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:5znq1i54wb | PUP Paper 2 | 68 (Marathi medium) | medium-hard t3 |
| msse-intel:1ub1pde83k | PUP Paper 2 | 74 | hard t4 |

## 12. Feedback

24 new lines in `reports/content/feedback/msse-pyq-old-2020.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 23 | 1 major (x9z39tib2g: set key_disputed); 22 minor (16 one-notch levels, finp6e0sni log, 5 underline notes) |
| solver | 1 | major: x9z39tib2g. Add to the checklist: for every optionMarks multi-accept, confirm that each accepted option is defensible. |

The round is not done until the one major author line is closed and x9z39tib2g has had a change audit.

## Re-review, round 2 (bf9b8704; content fixes in f0e77763)

### Scope

- All 23 items changed in f0e77763. Each was diffed field by field against round 1 (c88566b6's base), and each was re-solved from a keyless copy where the key or explanation moved.
- Also re-checked: the fixer's question on the hint 'प्रत्येक शब्दाचे लिंग ठरवा' on msse-mr:8wc85vcngu and msse-mr:9oabr7bgug. Neither item was changed.
- Validator: `node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` gives 0 errors and 2 warnings on each bank. The warnings are the usual pack.json ones.

### Round-1 fail cleared

- **msse-intel:x9z39tib2g** (PUP Paper 2, Q35): now `key_disputed`. The explanation and `key_dispute` both say that no consistent rule gives the official 40. The platform gate keeps it out of practice. Cleared.

### finp6e0sni review log

- The original log entry is restored byte-identical to round 1.
- The correction is appended as two entries: flagged→draft, then draft→flagged, with the correction recorded in the note. The validator rejects a flagged→flagged entry, so this pair is the only append-only way to record it.
- **Accepted.** The log stays append-only and no history is lost. The item stays `key_disputed` and `flagged`, and is out of practice.

### One-notch lowerings (16)

- The 16 items are exactly the round-1 list of one-notch over-labels:
  - msse-math: zo2n1xft6e, 0wspkff5e8, 1sczm1tj3e, kfs5694xmm, lk63mdevoq, m7zjop9s6j, ibdyg9xm4l, ztmz9ojcrl
  - msse-intel: 5uveavdwrc, sbg32pe5iy, 6squd2u6a4, ilnqqovp78, dr5fr8m4yt
  - msse-mr: oto6ldp0sr, gfivb2yf8f
  - msse-en: r3d33y705p
- Each new label matches the work the item needs. `packs.msse-4.level` mirrors `difficulty` on every item.
- Key, text and hint are unchanged on all 16.

### Underline notes (5)

| ID | Underlined word | Check |
|---|---|---|
| msse-mr:qt19msm7xp | शाळा | confirmed on the booklet scan |
| msse-mr:jz26fmfc2d | चपला | confirmed on the booklet scan |
| msse-mr:05eqlgyugr | वृद्ध | matches the stem's demand |
| msse-en:fpa6ghqbcl | "once in a blue moon" | matches the stem's demand |
| msse-en:lazr6wi3cx | "Ph.D." | matches the stem's demand |

- The notes restore what the booklet's underline carried. They name the target and do not narrow the options. All five pass.

### Hint question: 8wc85vcngu and 9oabr7bgug

- **8wc85vcngu** (t2): the stem asks which nouns are neuter.
- **9oabr7bgug** (t3): the stem asks which word is not neuter.
- On both, 'प्रत्येक शब्दाचे लिंग ठरवा' restates the category the stem already names. It adds no rule, split, count or deciding line. With the options, it leaves all four open.
- **Acceptable at the current levels. Neither item is held.**
- Contrast 2021's msse-mr:rbbs9ug2yd: there the stem asked only for the odd word out, so a gender hint named the hidden category and failed.

### Promotion and error rates

- **Verdict:** PASS, Paper 1 and Paper 2.
- **Promotable now:** all 205 live items in `content/msse-{mr,en,math,intel}/pup-pyq-2020.jsonl`.
  - 11 are key_disputed: the 10 from round 1, plus x9z39tib2g.
  - 79 are undisputed t1.
  - The platform keeps both groups out of practice, so practice serves 115 items.

| Paper | Promotable | Disputed | t1 | Served |
|---|---|---|---|---|
| PUP Paper 1 | 95 | 3 | 45 | 47 |
| PUP Paper 2 | 110 | 8 | 34 | 68 |
| Total | 205 | 11 | 79 | 115 |

- **Levels now:** medium t1: 79; medium t2: 45; medium-hard t3: 65; hard t4: 15; hard t5: 1. No item is labelled easy.
- **Still `flagged` in review.status:** finp6e0sni and the other disputed items listed in round 1. Clearing them is the coordinator's call. I made no status changes.
- **No-solve cues:** the options are unchanged, so the round-1 cue section stands.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 11/205 (all now disputed) | 5.37% | 3.02–9.35% |
| Wrong key among undisputed items | 0/194 | 0% | 0–1.94% |
| Held in this round | 0/25 | 0% | 0–13.32% |
| Held across the batch | 0/205 | 0% | 0–1.84% |

### Spot check, round 2 (2%)

- **Pool:** the 20 re-checked items that pass and are neither t1 nor disputed.
- **Sample:** seed 20261207 gives ceil(2% of 20) = 1 item: **msse-intel:dr5fr8m4yt** (PUP Paper 2, Q69, Marathi medium, medium t2, lowered from t3).
- **Check:** in the figure, 7 is the only region inside the triangle alone. Key (A) 7 is correct. The explanation matches and the hint is generic.
- The round-1 sample still stands.

The round-2 scorecards are 25 lines appended to the scorecards file, each marked `"round": 2`: the 23 changed items plus the 2 hint re-checks. No new feedback lines.
