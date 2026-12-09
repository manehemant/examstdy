# MSCE February 2019 old-format papers (PUP Class 5 and PSS Class 8): final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** PUP Class 5 (pack msse-4) and PSS Class 8 (pack msse-7), Papers 1 and 2, Marathi and English media.
  - Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2019.jsonl` on `msse-pyq-old-2019-fix` at 78868cfb (content commit 4cb33748).
- **Inputs read:**
  - solver report `reports/content/solver/msse-pyq-old-2019-2026-12-07.md`;
  - feedback `reports/content/feedback/msse-pyq-old-2019.jsonl` and `-facts.jsonl`, all lines marked fixed;
  - fact-check `reports/content/factcheck/msse-pyq-old-2019-facts.jsonl`.
- **Method:** the same as the 2020 and 2021 audits.
  - **Keyless copy.** I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en, plus optionMarks, the key_* fields, review, revisions and difficulty.
  - **Figures.** I read every figure that decides a key from the booklet scans, zooming where needed. Examples: PUP P2 Q30 (mirror swastika), Q56, Q61 (M→W, L→⅃), Q66 (face 3), and the Q71–75 symbol table; PSS P2 Q71–74. PSS P2 Q48 and Q71 were inconclusive by eye and rest on the official key plus the solver's re-read.
  - **Level before hint.** I judged every item's level before reading its hint.
  - **Decision rule (2021 standard).** An item is blocked if any of these holds:
    - it has no single defensible key, or no single defensible scoring, and is not disputed;
    - its hint passes the hint-plus-options test;
    - it plays easy at toughness 2 or above;
    - it is labelled two or more notches too high.
  - A one-notch over-label is flagged but not held.

**Verdict: FAIL on PUP Paper 1 and PUP Paper 2; PASS on PSS Paper 1 and PSS Paper 2.** Five items are held: two fails and three held level flags. The other 401 live items may be promoted now, and practice will serve 289 of them.

| Paper | Live | Held | Promotable | Disputed / t1 / practice-eligible | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 100 | 4 (1 fail, 3 held flags) | 96 | 2 / 35 / 59 | FAIL |
| PUP Paper 2 | 106 | 1 (fail) | 105 | 3 / 28 / 74 | FAIL |
| PSS Paper 1 | 100 | 0 | 100 | 4 / 15 / 81 | PASS |
| PSS Paper 2 | 100 | 0 | 100 | 9 / 16 / 75 | PASS |
| **Total** | **406** | **5** | **401** | **18 / 94 / 289** | |

## Counts

| | Count |
|---|---|
| Live items | 406: PUP P1 100, PUP P2 106, PSS P1 100, PSS P2 100 (set stimuli not counted) |
| Retired | 16 (MSCE cancelled rows): intel u34z9tpxkv, ryd86dziew, n4qympqdv2, zorsq7sra1, 8fhjwymaaf, zmjivsjn3z, h3378uhybc, otrwx87l8x, g5o1b83zk4, 1kuo6fvmwm; en zni6plk3ab, s77i5kesex; math sdrlcf80dc, hmkmy6tsux, 2magru20ya, lrp0u8v5ly |
| key_disputed | 18: 0idijz0yza, 2bju1pj75y, 5ccheijwrr, 8s06i18tez, br34477ayr, c34fmalrzb, eami6ss0lo, fgc8hqty0j, j0ezx55f6u, j4wfrtoe66, kpgxq796xt, nsow9f12c5, q7466hfir5, xl48uq64rp, y6m8nnwtkx, ycjdluiws8, zepge8li2x, zxta3k152v. Six of them (8s06i18tez, 5ccheijwrr, br34477ayr, eami6ss0lo, kpgxq796xt, j4wfrtoe66) have review.status flagged |
| optionMarks on undisputed items | 12: 5kobtgz66t, 7oomyovjft, k0b1oswlqd, 3fubrytd57, xfvpz4mdjj, itj3b46v6t, wwum4d8bq1, 10ualzbrag, 8tmoyg9u58, ern0xibbo9, m3m44zjinl, wbavm2nyaf |
| Levels | medium t1: 96; medium t2: 90; medium-hard t3: 143; medium-hard t4: 2 (inconsistent); hard t4: 73; hard t5: 2. No item is labelled easy |
| Verdicts | 386 pass, 18 flag (3 held, 15 minor), 2 fail |

## 1. Platform gates

The gates are unchanged from the 2020 and 2021 audits:
- `inPractice` = not reserved, not outdated, not disputed, and not below the floor.
- msse-4 and msse-7 set the floor, so t1 items stay out of practice.
- optionMarks are scored in practice.

## 2. Keys

- **Rows:** every live key equals row 1 of `content/_pyq-keys/msce-{pup,pss}-2019-p{1,2}[-medium].json`: 406 checked, 0 mismatches.
- **Blind solve:** on every undisputed item, my answer matches the stored key or an MSCE optionMarks answer. Wrong keys among undisputed items: 0 of 388.
- **One key is indefensible as stored: f1gx55wp47 (PUP P1 Q19, English medium, t3). Fail.**
  - The booklet card (pup-p1-en page 7) is headed "PRIZE DISTRIBUTION PROGRAMME".
  - The stored set stimulus msse-en:os2772kl16 drops that heading. Without it, "Annual Day Programme" fits the card as well as the key, so the item has no single defensible answer.
  - Fix: restore the heading exactly as printed. The item then becomes a direct look-up, so also set toughness 1.
- **The 18 disputed items are sound disputes.** Each dispute note states the official key, the alternative and the reason. Examples:
  - br34477ayr: East follows from the stem, and MSCE keys West;
  - j0ezx55f6u: the scan count is 18 (17 without the base face), and MSCE keys 16;
  - kpgxq796xt: the feminine तिचा/तिच्या agrees with अंधश्रद्धा, not with the key व्यसन;
  - c34fmalrzb: the sentence is simple, and MSCE accepts complex;
  - fgc8hqty0j: the English stem has no whole-number solution, and 15 answers the Marathi;
  - zepge8li2x, 2bju1pj75y, 5ccheijwrr: MSCE accepts answers no rule or packing supports;
  - q7466hfir5, y6m8nnwtkx: no option is "definitely plural";
  - 8s06i18tez: the Marathi booklet prints 3:4 twice.
- **Fixer's questions:**
  - **0idijz0yza (PSS P2 Q35, attribution unverified): acceptable.** The dispute says plainly that the pairing ‘Chaitrapadva’ – Mangala Gokhale is attested only in secondary sources, that no source names another poet, and that the item stays out of practice until a textbook source is found. Clear key_disputed if one turns up.
  - **nsow9f12c5 (PUP P2 Q20, ‘नुर्तकी’ misprint): acceptable.** Read through the misprint, option 2 is नर्तकी, as valid a feminine of नर्तक as the key नर्तिका. Printed options cannot be edited, so disputing is the only honest treatment, and the explanation agrees.
  - **qpt3c34xfh, 54qs90omb3, aih8fbd0se (hint-language mismatch): false positives.** These are shared items. content.en carries an English hint and content.mr a Marathi hint, which is correct, and each hint is method only ("compare … letter by letter / term by term").
    - I confirmed the keys by the mirror-place rule: Q60 vkhmc (3), Q61 p-r-t-15-10 (2), Q62 d-n-p-13-r (1).
    - Separate minor on aih8fbd0se: the Marathi option 2 reads "d-h-p-12-r" where the English reads "d-n-p-12-r". It is a distractor, but check it against the scan.
- **optionMarks items that pass:** in each of these, every accepted option is defensible.
  - k0b1oswlqd: welcome and felicitation can come in either order.
  - 8tmoyg9u58: two printed brackets contain 0.561.
  - ern0xibbo9: the 36 spoiled sheets can be inside or outside the 5 quires.
  - wbavm2nyaf: both pairs 1 and 2 are wrong.
  - wwum4d8bq1 and 10ualzbrag: two forms of the same length.
  - xfvpz4mdjj: the English stem does not say solid.
  - itj3b46v6t: both factorisations are correct.
  - 5kobtgz66t: lean on / lean against.
  - 7oomyovjft: obligation / compulsion.
  - 3fubrytd57 and m3m44zjinl have a rule for the second option (the solver gives it), but the explanation does not. Minor flag.
- **Attributions** confirmed by the fact check: ufkfs8mf7d (अनंत काणेकर, explanation corrected), zgl0t287qf (निलम माणगावे, Sulabhbharati Std 5) and o3isy4deyk. All pass.

## 3. Level

- **No item is labelled easy.**
- **Held flags: t2 items that play easy.** Fix: set toughness 1 (out of practice).
  - i4avo1mmjh (PUP P1 Q47): the 4th term equals the first term, which is printed as option 1.
  - fojbaas7g8 (PUP P1 Q61): rough estimation leaves only the 25-crore option.
  - ggo6fl3lvs (PUP P1 Q3, Marathi medium): only option 2 mentions देश, the one-word cue to the poem's line. The hint fix was right, but the item itself still plays easy.
- **Label inconsistencies (minor):** medium-hard is t3 on the ladder, but two items are medium-hard with toughness 4. Set t3.
  - swqcunjl0x (PUP P1 Q36 cube).
  - ern0xibbo9 (PUP P1 Q57, Marathi). The solver logged this one and the fix round did not apply it.
- **One notch over (minor, not held):**
  - t3 plays t2: nj58zi3ou9 (PUP P1 Q34), wgux8d0ux5 (Q58), 22lxhe1foy (Q60), zlg80uuzr4 (Q65), oi805mwr0q (Q5 en), qgmsspp73m (Q2 en), rpy2xcwf1t (Q6 en), m724g8myrt (PSS P2 Q7 Marathi medium, eye compounds).
  - t4 plays t3: ndzim24fbg (PUP P1 Q63).
- **Closest calls that pass:**
  - aifvxfzavv (PSS P1 Q31, t2): two facts, but the trap value 1 is printed.
  - mqw8168k08 (PSS P2 en Q4, t2): the showed/told distinction decides.
- **Hard items** (hwhipz9run and r4uew9827x at t5; the figure t4 items in both P2s; the PSS P1 Marathi grammar t4 items) play hard or medium-hard.

## 4. Explanations and text

- Every explanation agrees with its key, and every disputed explanation names both the official key and the alternative.
- Numbered statements and pairs are referenced correctly. For example, c10vhw3p4c and j10a1w7dgc map line numbers to option positions.
- Two minor gaps (section 2): 3fubrytd57 and m3m44zjinl do not give the rule for MSCE's second accepted option.

## 5. Hints (hint-plus-options test, including word overlap)

- **Fail: h0gf7llvyb (PUP P2 Q15, English section of the Marathi-medium paper, t1).**
  - The fix-round rewrite "Recall the library motto." adds the context word "library", which the stem ("Complete the motto. ___ are our friends.") does not give.
  - With the options Library, Books, Teacher and School, the hint leaves only Books. It replaced a hint the solver had already flagged as a giveaway ("agrees with the plural verb are").
  - Fix: "Try each option in the blank and read the whole sentence for sense."
- Every other hint is a method pointer, or restates what the stem already names. I checked against the stem each hint that names something, including these:
  - fxpav86z5k and 0f3kcz3iq3 (म्हण is in the stem);
  - qcz7861sr2 and mudyhdmqsj (the word-building step is in the stem);
  - rcobtkrjcq (equal distance from both ends);
  - 6o7t09m02h (maximum number of times);
  - 2g5zbv672m (ऱ्हस्व);
  - c03wibaqg4 (grains);
  - m724g8myrt (eye web);
  - 7toav451xx (opposites).
- No other hint names a rule, a split, a count, a trap or a deciding line, and none leaves only the key with the options.

## 6. Typing check against the booklet scans

I read the booklets from `/private/tmp/pyq2019/work/pdf/2019/` at page resolution, zooming where needed.

| Booklet | Pages / questions checked |
|---|---|
| PUP P1 English | pages 5 and 7 (event card, Q16–Q20) |
| PUP P1 Marathi | pages 2–3 |
| PUP P2 Marathi | page 2 (Poseidon passage) and page 30 (Q71–Q75 symbol table) |
| PSS P1 English | pages 3, 7, 8 and 9 |
| PSS P2 English | pages 2–3 (Marathi poem ‘सुंदर किती पहाट’ and the dialogue) |
| PSS P2 Marathi | pages 2–3 (fingerprint and Carver passages) |

- Stems, options, option order and stimuli match the print, except for these:
  - **f1gx55wp47 / os2772kl16:** the card heading "PRIZE DISTRIBUTION PROGRAMME" is missing (fail, section 2).
  - **kw7986xe4d (PUP P2 Q73, Marathi):** the figure crop carries a stray "य" (from "या चिन्हांनी") after the symbols. Minor: recrop.
- The earlier typing fixes on aba0uano2y, 22lxhe1foy, rdchmycr8n and the underline note on 54ppax9sry are verified on the scans.

## 7. No-solve cues

The options are printed past-paper options. Nothing is held on cues alone. There is no generator.

There are 366 undisputed single-key items. Key positions 1 to 4 are 84, 103, 96 and 83 (23 / 28 / 26 / 23%). The largest share in any paper is PSS P1 option 2, at 31 of 85 (36%, +11).

| Rule | Fires | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 167 | 48 | 29% (22–36) | +4 |
| Shortest option | 150 | 33 | 22% (16–29) | −3 |
| Length outlier | 19 | 5 | 26% (12–49) | +1 |
| Bigram medoid | 142 | 48 | 34% (27–42) | +9 |
| Stem overlap | 14 | 1 | 7% (1–31) | −18, n = 14 |
| Factor hub | 13 | 1 | 8% (1–33) | −17, n = 13 |
| Midpoint of two others | 24 | 8 | 33% (18–53) | +8 |
| Lone round number (×10) | 13 | 3 | 23% (8–50) | −2 |
| Lone whole number | 1 | 0 | 0% | n = 1 |
| Magnitude outlier high / low | 3 / 4 | 0 / 1 | 0% / 25% | small n |
| Near-twin pair holds key | 57 | 33 | 58% (45–70) vs 50% | +8 |
| Numeric rank min / 2nd / 3rd / max | 98 | 13 / 26 / 37 / 22 | 13 / 27 / 38 / 22% | −12 / +2 / +13 / −3 |

- **No rule reaches the 15-point line.** The nearest is numeric 3rd-rank at +13 (n = 98).
- **Rules that come close to ruling an option out:**
  - factor hub, 1 of 13;
  - stem overlap, 1 of 14.
  - Both are small samples on printed options, and neither rules an option out.
- The key takes every numeric rank.
- **Statement-frequency and match-list voting:** no items of those types in this batch.
- **Bounds:** j0ezx55f6u and fgc8hqty0j (English) have no correct printed option; both are disputed. No other printed option is impossible on physical grounds.

## 8. Validator

`node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors in each bank.
- Each bank has 2 warnings, because there is no packs/msse-4 or packs/msse-7 `pack.json` on this branch.
- There is no generator, so there is no `--check`.

## 9. Held items (5)

| ID | Paper | Verdict | Reason |
|---|---|---|---|
| msse-en:f1gx55wp47 | PUP P1 Q19 (English medium) | fail (major) | Set stimulus os2772kl16 drops the printed heading "PRIZE DISTRIBUTION PROGRAMME", so the key has no single defensible answer. Restore the heading and set t1. |
| msse-en:h0gf7llvyb | PUP P2 Q15 (Marathi medium) | fail (major) | Fix-round hint "Recall the library motto." with the options leaves only Books. Use a method-only hint. |
| msse-math:i4avo1mmjh | PUP P1 Q47 | held flag | t2 plays easy: the 4th term repeats the first, printed as option 1. Set t1. |
| msse-math:fojbaas7g8 | PUP P1 Q61 | held flag | t2 plays easy: estimation leaves only the 25-crore option. Set t1. |
| msse-mr:ggo6fl3lvs | PUP P1 Q3 (Marathi medium) | held flag | t2 plays easy: only option 2 mentions देश. Set t1. |

## 10. Promotion and error rates

- **Promotable now:** all 406 live items except the 5 above, which is 401 items (`held: false` in the scorecards).
  - Of these, 18 are key_disputed and 94 are t1. The platform keeps both groups out of practice.
  - That leaves 289 practice-eligible items.
  - When the five held items are fixed as proposed, all five become t1 or stay t1, so 289 is also the final served count.
- **Still `flagged` in review.status:** the 6 flagged disputed items listed in Counts. All six stay out of practice. Clearing them is the coordinator's call. I made no status changes.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer or scoring | 19/406 (18 disputed + f1gx55wp47) | 4.68% | 3.02–7.19% |
| Wrong or indefensible key among undisputed items | 1/388 (f1gx55wp47, a typing loss) | 0.26% | 0.05–1.45% |
| Fail | 2/406 | 0.49% | 0.14–1.78% |
| Held | 5/406 | 1.23% | 0.53–2.85% |

## 11. Human spot check (2%)

- **Pool:** the 274 items that passed, are not held, are not key_disputed and are not t1.
- **Sample:** ceil(2% of 274) = 6 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:fjjw9yttwm | PSS Paper 2 | 42 | medium-hard t3 |
| msse-intel:6o7t09m02h | PSS Paper 2 | 69 | medium-hard t3 |
| msse-intel:dtjy4ytg4e | PSS Paper 2 | 68 | hard t4 |
| msse-intel:dposifpmhn | PUP Paper 2 | 33 (Marathi medium) | medium-hard t3 |
| msse-math:jwv332v5fq | PUP Paper 1 | 38 | medium t2 |
| msse-math:gb7mfbz7ao | PUP Paper 1 | 37 | medium t2 |

## 12. Feedback

24 new lines in `reports/content/feedback/msse-pyq-old-2019.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 20 | 5 major (f1gx55wp47 restore heading and t1; h0gf7llvyb hint; i4avo1mmjh, fojbaas7g8 and ggo6fl3lvs set t1); 15 minor (2 medium-hard/t4 labels, 9 one-notch levels, kw7986xe4d crop, aih8fbd0se Marathi option, 3fubrytd57 and m3m44zjinl explanations) |
| solver | 4 | 1 major: the typing check covered stems and options only, so it missed the set-stimulus heading on f1gx55wp47. Add to the checklist: compare every set stimulus (headings, titles, card and notice text) with the scan. 3 minor: easy-playing t2 items not reported (i4avo1mmjh, fojbaas7g8, ggo6fl3lvs) |

The round is not done until the five major author lines are closed and the five items have had a change audit.

## Round 2: re-review after fix round 2 (2026-12-07)

- **Scope:** `origin/msse-pyq-old-2019-fix2`, head edb6bca4, content commit 2e79e768 (21 items, including set stimulus os2772kl16 and the kw7986xe4d figure).
- **Method:** a field-level diff of every changed item from 1d100c55 to 2e79e768. It checks text, levels, hints, notes and the figure. I re-checked the 5 held items and every change.
  - Keys and optionMarks are unchanged on all 21 items.

**Verdict: PASS on all four papers (PUP P1, PUP P2, PSS P1, PSS P2).** No items are held. All 406 live items may be promoted, and practice will serve 289.

| Item | Round-1 finding | Round-2 check | Verdict |
|---|---|---|---|
| f1gx55wp47 (PUP P1 Q19 en) | set stimulus lost the heading | os2772kl16 now carries "PRIZE DISTRIBUTION PROGRAMME" between the intro line and "2016-2017", as printed (booklet pup-p1-en page 7). The key "Prize Distribution Programme" is now the only answer. Set medium t1, with the MSCE-easy note. The sibling k0b1oswlqd (Q20, order) is not decided by the heading and stays t3 | pass |
| h0gf7llvyb (PUP P2 Q15) | hint giveaway | hint is now "Try each option in the blank and read the whole sentence for sense." It is method only, with no context word, and t1 | pass |
| i4avo1mmjh, fojbaas7g8, ggo6fl3lvs | t2 plays easy | each is t1, with the MSCE-easy note | pass |
| swqcunjl0x, ern0xibbo9 | medium-hard/t4 | medium-hard t3; no medium-hard t4 is left in the batch | pass |
| kw7986xe4d (PUP P2 Q73 mr) | stray य in crop | the new crop shows only △· = ⊡ × ॥ and matches the alt text; the note records the recrop | pass |
| nj58zi3ou9, wgux8d0ux5, 22lxhe1foy, zlg80uuzr4, oi805mwr0q, qgmsspp73m, rpy2xcwf1t, m724g8myrt | t3 plays t2 | medium t2, with label, toughness and pack level consistent. None plays easy, since each still needs a step or an elimination | pass |
| ndzim24fbg | t4 plays t3 | medium-hard t3 | pass |
| 3fubrytd57 | no FH rule | en and mr explanations both give the multiple-of-place rule, and it checks: 15 = 3 × 5, 24 = 2 × 12, 12 = 4 × 3, and 8 is not a multiple of 6 | pass |
| m3m44zjinl | no reason for युवा - युवती | explanation now says the masculine of युवती is युवक, consistent with the key and optionMarks | pass |
| aih8fbd0se | Marathi option 2 differs | the note now records that the Marathi booklet prints ‘d-h-p-12-r’ (checked against the scan), kept as printed. It is a distractor in either reading | pass |

- **Validator:** `node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors and 2 pack.json warnings in each bank.
- **Final counts:**

| Paper | Live | Held | Promotable | Disputed / t1 / served | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 100 | 0 | 100 | 2 / 39 / 59 | PASS |
| PUP Paper 2 | 106 | 0 | 106 | 3 / 29 / 74 | PASS |
| PSS Paper 1 | 100 | 0 | 100 | 4 / 15 / 81 | PASS |
| PSS Paper 2 | 100 | 0 | 100 | 9 / 16 / 75 | PASS |
| **Total** | **406** | **0** | **406** | **18 / 99 / 289** | |

- **Levels now:** medium t1: 100; medium t2: 95; medium-hard t3: 137; hard t4: 72; hard t5: 2. None is labelled easy, and no labels are inconsistent.
- **Error rates (Wilson 95%), after round 2:**

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Fail | 0/406 | 0% | 0–0.94% |
| Held | 0/406 | 0% | 0–0.94% |
| Official key with no single defensible answer (all disputed, out of practice) | 18/406 | 4.43% | 2.82–6.90% |

- **Scorecards:** updated in place for the 21 items. All 406 now read pass, `held: false`, with the round-2 reason on the changed items.
- **Spot check:** the round-1 sample of 6 items stands, because none of them changed.
- **Feedback:** no new lines. The 24 round-1 lines are marked fixed at edb6bca4, and I agree with every one.
- **Status:** the 6 flagged disputed items are unchanged. I made no status changes; promotion is the coordinator's call.
