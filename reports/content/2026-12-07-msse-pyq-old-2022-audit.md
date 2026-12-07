# MSCE 31 July 2022 old-format papers: final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** Class 5 PUP (pack msse-4) and Class 8 PSS (pack msse-7), Papers 1 and 2, Marathi and English media. Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2022.jsonl` on `msse-pyq-old-2022-fix` at 8132849f.
- **Inputs read:**
  - Solver report `reports/content/solver/msse-pyq-old-2022-2026-12-07.md` (blind solve at e07f8df9).
  - Author fix round 02ff805b: 81 of 82 solver lines fixed. 72pcyavnwk is left open (the app scores one pair; MSCE accepts three).
  - Fact-check `reports/content/factcheck/msse-pyq-old-2022-facts.jsonl` (10 claims) and its 3 feedback lines, all fixed in cbd036a0.
- **Method:** the same as the Feb 2023 and Feb 2024 audits.
  - I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en, plus optionMarks, the key_* provenance fields, difficulty and packs. Figures were read from the image files, zoomed where the parts are small. The cube counts were done by script.
  - Decision rule: block an item if it has no single defensible key while undisputed, if its hint passes the hint-plus-options test (word overlap included), if it plays easy at toughness 2 or more, or if it is labelled two or more notches too high. A one-notch over-label is flagged but not held.

**Verdict: FAIL** on all four papers. 47 of the 408 live items are held: 34 fail and 13 are held flags. The other 361 may be promoted now.

| Paper | Live | Held (fail + held flag) | Promotable | Of these: disputed / t1 / practice-eligible |
|---|---|---|---|---|
| PUP Paper 1 | 99 | 10 (6 + 4) | 89 | 0 / 28 / 61 |
| PUP Paper 2 | 102 | 17 (12 + 5) | 85 | 5 / 22 / 58 |
| PSS Paper 1 | 100 | 9 (9 + 0) | 91 | 2 / 21 / 68 |
| PSS Paper 2 | 107 | 11 (7 + 4) | 96 | 8 / 20 / 68 |
| **Total** | **408** | **47 (34 + 13)** | **361** | **15 / 91 / 255** |

## Counts

| | Count |
|---|---|
| Lines | 438: 28 sets, 2 retired (PUP P1 Q40, PSS P2 Q69) and 408 live keyed items |
| Live | 408: 382 mcq-single and 26 mcq-multi |
| key_disputed | 15 (60dzxy6rt4 included). 1 more item (2jg8fydvxy) carries optionMarks with the dispute; 7 undisputed items carry optionMarks |
| Levels | medium t1: 91; medium t2: 108; medium-hard t3: 157; hard t4: 51; hard t5: 1. No item is labelled easy |
| Verdicts | 337 pass, 37 flag (13 held), 34 fail |

## 1. Platform gates

origin/msse-platform at bf618e2a, `core/pyq.js` (unchanged since the 2023 audit):
- `inPractice` = not reserved, not outdated, not disputed, and not below the floor.
- msse-4 and msse-7 set `practice.pyq.floor: true`, so t1 and easy items stay out of practice. `reservedYears` pins only April 2026.
- `validUntil` is null on these items, so `isOutdated` never fires.

The 91 t1 items and the 15 disputed items are never served in practice. None of the 47 held items is t1 or disputed, which is why each would be served if promoted as it stands.

## 2. Keys

- **Rows:** every live key equals row 1 of its `content/_pyq-keys/msce-{pup,pss}-2022-p{1,2}[-medium].json` file (410 rows checked, 0 mismatches; mcq-multi rows "a&b" compared as sets). Stored option order kept (`fixedOrder`).
- **Blind solve:** my answers match the stored key or an MSCE optionMarks answer on all 408 items after re-check. Five first-pass differences were my errors, confirmed on zoom:
  - qsxi3ivhwc (PUP P2 Q62): figure 2's left stroke tip has an extra hook; figure 3 is the mirror.
  - to1yqk2nlt (PSS P2 Q41): figure 3 has lost the band joining body and lower wing.
  - vc4u07rjyz (PSS P2 Q42): figure 2 keeps the double edge on the left arm.
  - 8h8gx56n7o (PSS P2 Q73): the top-right black stroke reaches the border, so the missing quarter needs its small tip (figure 4).
  - bab4q0e614 (PSS P2 Q30): I picked JV; MSCE accepts AU or RX (optionMarks [0,2,2,0]).
- **Wrong keys among undisputed items:** 0 of 393.
- **Checks worth recording:**
  - pn67t73bud (PUP P1 Q12): six people, because Dipti's मामा and मामी are Geeta's बाबा and आई. Good hard item.
  - aelqluehsa: the proverb is उतावळा नवरा गुढग्याला बाशिंग; letters 5 to 7 give नवरा, so नवरी.
  - k1prhq2rsw: इंधनबचत; 6th and 3rd letters give तन.
  - tyecj9xhc8: वंशपरंपरागत; 3rd and 8th give पत (अब्रू) and तप (बारा वर्षांचा काळ), so the two keys.
  - zigi5o4lb1: alternate primes 5, 11, 17, 23, 31, 41, 47, 59, 67, so 59.
  - 0d5qbumoow: 14 cubes with three painted faces (script count from the alt text, bottom painted; with the bottom unpainted the count is 10, which is not an option). qkw2hxm7cw: 216 − 16 − 8 = 192. Both keys confirmed; the solver could not check them at e07f8df9.
  - py3virhil5 / lms4khl3ve: two-team regions 8 + 6 + 7 = 21; one-team 9 + 20 + 9 = 38 (the "2" sits in the Delhi-only region).
  - 543ktnhnz3: the mirror rule across the pyramid's centre line gives 1 F B 2 I; the other three options each break it.
  - xak6wxbmnm: figure 1 is the only clock with the long hand on 2 and the short hand at 5; in figure 3 the hands are swapped.
- **Undisputed items without a single defensible key (3, all fail):**
  - **j2o3307jzg** (PUP P2 Q54, critical): the drawing is two overlapping ovals. Option 1 needs male and female disjoint with doctors overlapping both, so reading the shared middle as Doctors misuses the Venn convention; the other options are nested. Status is flagged, but it is not key_disputed, so promotion would serve it. Set key_disputed.
  - **otidpi375p** (PUP P2 Q5): "as timid as a deer" is as standard a simile as "as timid as a rabbit", and deer is option 3. The explanation already concedes it. Set key_disputed.
  - **2xokj96pxw** (PSS P1 Q8): the letter says that with children Nehru *forgets* he is old; the stem asks when he *felt* terribly old. The explanation calls the key loosely supported. Set key_disputed.
  - The solver raised all three as ambiguous (minor for the last two); the fix round revised explanations but left them undisputed.
- **The 15 disputed items:** I agree with each dispute note. 72pcyavnwk is the accepted platform limitation (MSCE accepts 1&3, 1&4 and 3&4; the app scores one pair). bfyjhmqbc3 has two wrong pairs (the fact-checker confirmed ग्रेस is माणिक सीताराम गोडघाटे).
- **msse-mr:60dzxy6rt4:** now key_disputed but review.status is still draft. My brief says never to change an item's status, so I did not run `review.js flag`. The coordinator should flag it; it stays out of practice either way because the platform reads key_disputed.

## 3. Level

- **No item is labelled easy.** The solver's 48 level lines were applied in 02ff805b.
- **Medium-hard t3 items that play easy, two notches over (fail):**
  - msse-math:20zhnzq0p4: three options (4/6, 2/3, 8/12) are equal, so 1/3 is the "not equivalent" fraction without the figure.
  - msse-intel:h2si98c060: count letters of nine words; the same type as z66z2v1b3i, which went to t1.
- **Medium t2 items that play easy (held flags; fix t1 for each):**
  - en: gncudu9bso ("End" the only bare base word), xzj8061woy (headline names the one event), 0yvdlij65j (one look-up), 9ue7lh7e76 and vqfeb9afk3 ("please" decides), zxyo29r59i (only "second" fits "the ___ month"), alqmk3avfb (near-verbatim retrieval), gx1dh0cvhj (one well-formed passive).
  - intel: 0fe4mal733 (both sentences say Sadu is taller), t3ch84850f (the only synonym), lmnb4uoqda (count three letters from the end).
  - mr: v9219hsrfz (पंखांचा फडफडाट is the stock phrase), 4e4hyn5oe6 (the hint settles जलधारा).
- Also playing easy, but already failing on their hints: 42lw17845h, httqxabii9, lvoko1yoki, xjdj6ic6k9.
- **One notch over (flag, not held):** en: im51ef4xp9, 1t5vi01uuf, 0hku8vxy82, yha2a7iaom; math: gesmvv3xc5, 8ddvs83w8o; intel: b75xyi6saf.
- alh2t0py06 is the batch's one hard t5; it earns it (cubes and squares of four outer numbers).

## 4. Explanations and text

- I read the EN and MR explanations side by side on about 30 items, including every figure item where my first pass differed, the disputed items and the importer-doubt items. All agree with the key. msse-mr items and Marathi-only intel items keep their Marathi text in `content.en`, following the single-language precedent.
- Explanations that admit a weak key are now matched by a dispute (j2o3307jzg, otidpi375p, 2xokj96pxw: see section 2).
- Minor flags, not held:
  - 9ydawsem8m: say that articles are not counted as adjectives (some school grammars count "The", which gives 2).
  - hxn3861mlu: "Royal Maharaja wanted to appoint a physician" also uses all seven words; the explanation handles it.
  - xrzzkweifw: the printed series skips 225; the key holds.
  - g0jjklhk9b: the stem misprint CAT = WYE (should be WYF) is noted in the explanation.
  - 8fodkkko6q: 47 days is 6.7 weeks; "about six weeks" is nearest only because seven is not offered.
  - zw1b9rx1kz: wrestling is usually a ring; Arena is the only fit offered.
- **Fact-check:** f9iz2r8vmo stays as MSCE's key (Gokhale is the only defensible option; the collection title rests on a newspaper list). zmsljcqhlo and bfyjhmqbc3 now cite Balbharati and Sahitya Akademi. No hold.

## 5. Hints (hint-plus-options test, including word overlap)

29 hint giveaways at t≥2, all fails. Except 42lw17845h, every one of these hints is unchanged since e07f8df9, so it was present when the solver ran.

| ID | Paper | Why it gives the answer away |
|---|---|---|
| msse-en:42lw17845h | PUP P1 Q13 | "Expand the short word" reveals the contraction, so Apostrophe (rewritten in 02ff805b, still decisive; czuqixvfm7 precedent) |
| msse-en:bhfhfsuc02 | PUP P1 Q14 | "clues only a computing machine would have": Laptop is the only one |
| msse-en:p5zpzolxmz | PUP P1 Q21 | points to the missing word "cleaning"; only the key says "clean" |
| msse-mr:utx2f8fsqo | PUP P1 Q14 | "अर्धवट उत्तर निवडू नका": three options are parts of the fourth |
| msse-mr:ezn1304ief | PUP P1 Q18 | "noun or describing word?": निर्मळ is the only adjective |
| msse-en:vgt4qx1mfz | PUP P2 Q16 | "can the describing word be said about the thing" is the whole test |
| msse-intel:ann2hodhb4 | PUP P2 Q60 | names both counts of the rule (sides, inner lines) |
| msse-intel:xjdj6ic6k9 | PUP P2 Q67 | "what kind of symbol must the unknown letter get": only one option has a new symbol |
| msse-intel:zigi5o4lb1 | PUP P2 Q55 | "write the primes in order, see which are skipped" is the rule |
| msse-intel:5iltxj0f9x | PUP P2 Q65 | "write the centre number as a square" (7npaex9nna precedent) |
| msse-intel:z6kugd9ddi | PUP P2 Q34 | "compare each difference with the digits of the term before" is the rule |
| msse-intel:xft1bewk1z | PUP P2 Q59 | "add the digits and test the sums" is the rule |
| msse-intel:azedly60be | PUP P2 Q48 | "keep each factor of 13×13 fixed in turn" produces the key pair |
| msse-mr:39hayt0myz | PUP P2 Q21 | "put अनेक before each word: does it change?" is the decision |
| msse-en:yoedmtt8ht | PSS P1 Q7 | sends to "compartment and groups", repeated in the key (word overlap) |
| msse-en:knty8s4dwb | PSS P1 Q19 | "match its words with the options" (word overlap) |
| msse-en:vjkoo5ltpu | PSS P1 Q22 | "the sense of wonder": only enchanting |
| msse-en:httqxabii9 | PSS P1 Q23 | "read the sentence that follows" gives the key verbatim |
| msse-math:4vqfhzlsul | PSS P1 Q40 | "which relations need a shared vertex": only supplementary survives |
| msse-mr:ena5mzmwg7 | PSS P1 Q2 | "check for a reversed order" points at the key |
| msse-mr:xxc56vwr8t | PSS P1 Q4 | "for whom is उदास used" lands on पाचोळा |
| msse-mr:vhrbm3e6l1 | PSS P1 Q7 | "do three words describe a temperament" isolates दुर्दशा |
| msse-en:waivtsq2z8 | PSS P2 Q8 | "cover the first three letters": only distant leaves no word |
| msse-en:ugv349z8oz | PSS P2 Q14 | permission / ability / rule maps onto may / can / must |
| msse-en:lvoko1yoki | PSS P2 Q15 | telling / asking / ordering maps onto the three sentence types |
| msse-en:5pamavdhwg | PSS P2 Q20 | "one-syllable words take endings": tall |
| msse-intel:329lzrtdc7 | PSS P2 Q28 | "compare with the nearest cube" is the rule |
| msse-intel:jr82ssjky4 | PSS P2 Q51 | states the whole add-and-wrap rule |
| msse-intel:lm1ie356no | PSS P2 Q56 | "compare with the cube of its place number" is the rule |

Strong but not decisive (minor flags, not held): jjlsjtrku5, toh5wmlvx6, g0jjklhk9b, x70nn4w2yk, jcwkekmvq2, 7vqi6ys34o, waf4m3rem8.

## 6. Figures

- All figure keys are confirmed (section 2). The cube-stack alt text now describes every column, which makes 0d5qbumoow and qkw2hxm7cw checkable; their import "flagged" status may be cleared by the coordinator.
- j2o3307jzg's alt text is now accurate (two ovals, three parts), and that accuracy is what shows the key has no strict support.
- No alt text states a rule or narrows the answer.

## 7. No-solve cues

These options are printed past-paper options, so the cue rates are a warning about the papers, not an authoring fault. Nothing is held on cues alone (2023 precedent). There is no generator, so there is no seed sweep and no out-of-sample range.

382 mcq-single items. Key position: 0: 114, 1: 92, 2: 88, 3: 88 (option 1 at 29.8%, +4.8). Per paper the largest is PSS P2 option 1 at 32/93 (34%, +9).

| Rule | Eligible | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 354 | 164 | 25.0% (19–32) | +0.0 |
| Shortest option | 354 | 170 | 22.4% (17–29) | −2.6 |
| Length outlier (≥1.5× next) | 354 | 31 | 38.7% (24–56) | +13.7 |
| Word-consensus medoid | 354 | 67 | 35.8% (25–48) | +10.8 |
| Stem overlap | 354 | 119 | 26.1% (19–35) | +1.1 |
| Factor hub (×2, ×3, ×4, ×5, ×10) | 103 | 6 | 33.3% (10–70) | +8.3 (does not rule an option out) |
| Midpoint of two others | 103 | 20 | 25.0% (11–47) | +0.0 |
| Lone whole number | 103 | 1 | 0% | tiny sample |
| Near-twin pair holds key | 103 | 97 | 59.8% (50–69) vs 50% | +9.8 |
| Numeric rank: min / 2nd / 3rd / max | 103 | – | 18.4 / 28.2 / 30.1 / 23.3% | −6.6 / +3.2 / +5.1 / −1.7 |
| Statement frequency (combination options) | 8 items | 7 | 5 of 7 (36–92) | **+46, tiny sample** |

- The key takes every numeric rank, so there is no "never this rank" cue.
- **Statement frequency** is the one rule above the 15-point line. It rests on 7 hits: azedly60be (already failing on its hint), 8x0nr6owbz, ezhfrnzqg7, ustbzldtib and 60dzxy6rt4 (disputed) are picked by it; yha2a7iaom and pu8mswle36 are not. The options are printed and cannot be changed, so I record it and do not hold on it.
- **Bounds and absurd magnitudes (printed):** 3xif5n7bov offers 26 cm for a chord distance in a radius-10 circle; qe05jzk0p5 offers 935550 for a town of 75000; 5b4pacuj3d offers Rs. 3,000 and Rs. 26,412; mvx9pvzjx1 offers स्विकार, which is not in the list. Each rules out one option at most; none decides an item.
- **Odd one out:** 20zhnzq0p4 (three equal fractions) is held under level, section 3.
- **mcq-multi (26):** key sets {0,1}: 4, {0,2}: 6, {0,3}: 3, {1,2}: 4, {1,3}: 7, {2,3}: 2. The two longest options overlap the key by 1.19 options per item, against 1.0 for a guess.

## 8. Validator

`node tools/validate-content.js msse-{mr,en,math,intel} --strict --sweep` reports 0 errors in each bank. Each bank has 2 warnings, because `packs/msse-4` and `packs/msse-7` have no `pack.json` on this branch, so levels were checked against the default ladder. There is no generator, so there is no `--check`.

## 9. Held items (47)

| ID | Paper | Verdict | Reason |
|---|---|---|---|
| msse-intel:j2o3307jzg | PUP P2 Q54 | fail (critical) | no strictly correct option; set key_disputed |
| msse-en:otidpi375p | PUP P2 Q5 | fail (major) | deer is also defensible; set key_disputed |
| msse-en:2xokj96pxw | PSS P1 Q8 | fail (major) | premise reverses the extract; set key_disputed |
| 29 IDs in section 5 | all papers | fail (major) | hint giveaway |
| msse-math:20zhnzq0p4, msse-intel:h2si98c060 | PUP P1 Q38, PUP P2 Q26 | fail (major) | t3 that plays easy (two notches) |
| en: gncudu9bso, xzj8061woy, 0yvdlij65j, 9ue7lh7e76 | PUP P1 | flag, held | plays easy at t2 |
| en: vqfeb9afk3, zxyo29r59i; intel: 0fe4mal733, t3ch84850f; mr: v9219hsrfz | PUP P2 | flag, held | plays easy at t2 |
| en: alqmk3avfb, gx1dh0cvhj; intel: lmnb4uoqda; mr: 4e4hyn5oe6 | PSS P2 | flag, held | plays easy at t2 |

Per paper:
- **PUP P1 (10):** gncudu9bso, 42lw17845h, bhfhfsuc02, xzj8061woy, p5zpzolxmz, 0yvdlij65j, 9ue7lh7e76, 20zhnzq0p4, utx2f8fsqo, ezn1304ief.
- **PUP P2 (17):** otidpi375p, vgt4qx1mfz, vqfeb9afk3, zxyo29r59i, h2si98c060, z6kugd9ddi, 0fe4mal733, azedly60be, j2o3307jzg, zigi5o4lb1, t3ch84850f, xft1bewk1z, ann2hodhb4, 5iltxj0f9x, xjdj6ic6k9, v9219hsrfz, 39hayt0myz.
- **PSS P1 (9):** yoedmtt8ht, 2xokj96pxw, knty8s4dwb, vjkoo5ltpu, httqxabii9, 4vqfhzlsul, ena5mzmwg7, xxc56vwr8t, vhrbm3e6l1.
- **PSS P2 (11):** alqmk3avfb, waivtsq2z8, ugv349z8oz, lvoko1yoki, gx1dh0cvhj, 5pamavdhwg, 329lzrtdc7, jr82ssjky4, lm1ie356no, lmnb4uoqda, 4e4hyn5oe6.

The per-item reasons are in `2026-12-07-msse-pyq-old-2022-audit.scorecards.jsonl`.

## 10. Promotion and error rates

- **Promotable now:** all 408 live items except the 47 held, which is 361 items. Of these, 15 are key_disputed and 91 are t1; the platform keeps both groups out of practice. That leaves 255 practice-eligible items.
- **Still `flagged` in review.status among promotable items:** 76c25gxd8j, bw0ki1718e, e9g9vg3gac, 5pnsi8eddf, 72pcyavnwk, 97twqy3o6q, 4acruhvckw, lbke2qo1hs, 05hrxukrex, bx7q7zmoki, bfyjhmqbc3, w5t77jlqv4 (all disputed), and f9iz2r8vmo, 0d5qbumoow, qkw2hxm7cw (undisputed; keys confirmed). Clearing these is the coordinator's call.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 18/408 (15 disputed + 3 new) | 4.41% | 2.81–6.87% |
| Wrong key among undisputed items | 0/393 | 0.00% | 0.00–0.97% |
| Fail | 34/408 | 8.33% | 6.02–11.42% |
| Held | 47/408 | 11.52% | 8.77–14.98% |

## 11. Human spot check (2%)

- **Pool:** 231 items that passed, are not held, not key_disputed and not t1.
- **Sample:** ceil(2% of 231) = 5 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:0k059dovn4 | PSS Paper 2 | 47 | hard t4 |
| msse-intel:7xuhmsrhgh | PUP Paper 2 | 71 | hard t4 |
| msse-intel:8u7hgqclvr | PSS Paper 2 | 75 | medium t2 |
| msse-mr:bmt4m4kuou | PSS Paper 1 | 22 | medium-hard t3 |
| msse-mr:l09q3d7d6b | PSS Paper 1 | 15 | hard t4 |

## 12. Feedback

112 new lines in `reports/content/feedback/msse-pyq-old-2022.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 69 | 34 fails (1 critical, 33 major), 13 held flags (major), 22 minor |
| solver | 43 | see below |

The 43 solver lines:
- 28 missed hint giveaways. These hints have not changed since e07f8df9, so they were present when the solver ran.
- 15 missed easy-playing levels (the 13 held flags and the 2 level fails). For 9ue7lh7e76, vqfeb9afk3 and zxyo29r59i the solver flagged the hint but not the level.

42lw17845h goes to the author only: the solver flagged its hint, and the 02ff805b rewrite is still a giveaway.

The round is not done until the open critical line (1, author) and major lines (46 to the author, 43 to the solver) are closed, and the changed items have had a change audit.

---

## Re-review, round 2 (64c5f0f9; content fixes in 7e69022f)

**Verdict: FAIL on PUP Paper 1; PASS on PUP Paper 2, PSS Paper 1 and PSS Paper 2.** 2 items are still held; the other 406 live items may be promoted now.

### Scope

- **Items checked:** 68. These are every item changed in 7e69022f, and they include all 47 round-1 holds.
- **Keys, options, stems and figures:** none changed (field diff of every item against 8132849f).
- **What did change:**
  - hints on 32 items;
  - toughness on 26 items: 19 moved to t1 (the 13 held flags, the 2 level fails and 4 more), and 7 lowered one notch;
  - key_disputed set on 3 items;
  - explanation notes on 4 items;
  - review status flagged -> draft on 3 items.
- **Validator:** `--strict --sweep` gives 0 errors in all four banks (the same 2 pack.json warnings as before).
- **Feedback lines from round 1:** all 69 author lines and all 43 solver lines are marked fixed. 72pcyavnwk's solver line stays open, as accepted.

### Round-1 holds (47)

45 holds are cleared. 2 are still held, for a new reason.

| Group | Outcome |
|---|---|
| 3 with no single key (j2o3307jzg, otidpi375p, 2xokj96pxw) | Now key_disputed. Each key_dispute note states the round-1 finding and keeps MSCE's key for the full paper. Cleared. |
| 29 hint giveaways | 4 are now t1 (42lw17845h, xjdj6ic6k9, httqxabii9, lvoko1yoki), so they are out of practice. The other 25 hints are rewritten as method pointers. Each passes the hint-plus-options test, including word overlap: the "partial answer", "reversed order", "उदास", "cover three letters", "permission / ability / rule" and "sense of wonder" cues are gone. 23 cleared; 2 still held (below). |
| 2 level fails (20zhnzq0p4, h2si98c060) | Now medium t1. Cleared. |
| 13 held flags | All now t1. Cleared. |

### Still held (2), both at medium t2, PUP Paper 1

These are my own round-1 misses: in round 1 I judged only their hints.

| ID | Why it plays easy |
|---|---|
| msse-en:p5zpzolxmz (Q21) | Option 3 paraphrases the quoted line ("cleaning up potions"), and the other three contradict it. One reading of the line decides. |
| msse-mr:utx2f8fsqo (Q14) | The key "पुढच्या महिन्यात 5/6 तारखेला" contains the other three options, so a subset cue picks it without reading the dialogue. |

The fix for each is toughness 1. I've added two open author lines (major).

### Hints the author asked about

- **329lzrtdc7 (pass, minor flag):** the new hint is "relate each number to a power of a whole number, and look for one difference that most of them share". It no longer names cubes. All four options lie near cubes, so the student still has to find the cubes and the shared offset (cube − 7, and 126 = 125 + 1). The hint is strong. Dropping the "shared difference" clause would make it a plain method pointer.
- **lm1ie356no (pass, minor flag):** the new hint is "powers close to each term ... how far each term is from its power". It no longer ties the cube to the place number. Every option is near a cube, and the alternating ±5 still has to be found. Strong, not decisive.
- **httqxabii9 (pass):** this item is now t1 and out of practice. Its hint ("number the events in time order") is the method itself, which is acceptable for a t1 retrieval item.

### Other changed items

- **One-notch over-labels:** all 7 are lowered one notch (en: im51ef4xp9, yha2a7iaom, 0hku8vxy82, 1t5vi01uuf; math: gesmvv3xc5, 8ddvs83w8o; intel: b75xyi6saf). Pass.
- **Minor-flag hint rewrites:** jjlsjtrku5, toh5wmlvx6, g0jjklhk9b, x70nn4w2yk, jcwkekmvq2, 7vqi6ys34o and waf4m3rem8 are now method pointers. Pass.
  - toh5wmlvx6 ("a family of well-known numbers that every term lies close to") is not decisive: all four options are near cubes.
- **vgt4qx1mfz:** the hint now passes. The item is one notch over (t3 that plays t2). This is a minor flag and is not held.
- **Explanation notes:** 9ydawsem8m (articles not counted), xak6wxbmnm, 8fodkkko6q and zw1b9rx1kz are added as asked and consistent with the keys. Pass.
- **f9iz2r8vmo, 0d5qbumoow, qkw2hxm7cw:** each was moved from flagged to draft by xp-content-author, with a log entry citing 566f3585. I confirmed the keys in round 1 (Gokhale; 14; 192) and all three are undisputed. Pass. I made no status changes.
- **msse-mr:60dzxy6rt4:** still key_disputed with review.status draft. It stays out of practice. Flagging it is the coordinator's call.

### Promotion and error rates

- **Promotable now:** all 408 live items except msse-en:p5zpzolxmz and msse-mr:utx2f8fsqo, which is 406 items.
  - Of these, 18 are key_disputed and 108 are t1 (110 t1 in all, counting the 2 held); the platform keeps both groups out of practice.
  - That leaves 278 practice-eligible items. The 2 held items will go to t1, so 278 stays the served count.

| Paper | Live | Held | Promotable | Disputed / t1 / practice-eligible | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 99 | 2 | 97 | 0 / 34 / 63 | FAIL |
| PUP Paper 2 | 102 | 0 | 102 | 7 / 29 / 66 | PASS |
| PSS Paper 1 | 100 | 0 | 100 | 3 / 22 / 75 | PASS |
| PSS Paper 2 | 107 | 0 | 107 | 8 / 25 / 74 | PASS |

- **Still `flagged` in review.status:** the 12 disputed items listed in section 10. Clearing these is the coordinator's call.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 18/408 (all now disputed) | 4.41% | 2.81–6.87% |
| Wrong key among undisputed items | 0/390 | 0% | 0–0.98% |
| Held in this round | 2/68 | 2.9% | 0.8–10.1% |
| Held across the batch | 2/408 | 0.49% | 0.13–1.77% |

### Spot check, round 2 (2%)

- **Pool:** the 41 changed items that passed and are not t1 or disputed.
- **Sample:** seed 20261207 gives ceil(2% of 41) = 1 item, msse-en:ugv349z8oz (PSS Paper 2 Q14, medium t2, rewritten hint).
- The round-1 sample still stands: msse-intel:0k059dovn4, msse-intel:7xuhmsrhgh, msse-intel:8u7hgqclvr, msse-mr:bmt4m4kuou and msse-mr:l09q3d7d6b.

The round-2 scorecards are 68 lines appended to the scorecards file, each marked `"round": 2`. The 5 new feedback lines (2 major, 3 minor, all to the author) are appended to `feedback/msse-pyq-old-2022.jsonl` with status `open`.
