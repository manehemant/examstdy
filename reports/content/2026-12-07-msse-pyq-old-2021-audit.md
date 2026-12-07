# MSCE 2021 old-format papers: final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** Class 5 PUP (pack msse-4) and Class 8 PSS (pack msse-7), Papers 1 and 2, Marathi and English media.
  - Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2021.jsonl` on `msse-pyq-old-2021-fix` at 32e4ad0b.
- **Inputs read:**
  - Solver report `reports/content/solver/msse-pyq-old-2021-2026-12-07.md` (blind solve at 26f3a645).
  - Author fix rounds:
    - 19b8f2e5: 115 of 116 solver lines and all 10 fact-check lines fixed.
    - b746ed4f: 51mf724uk6 options restored to the booklet text.
  - Fact-check `reports/content/factcheck/msse-pyq-old-2021-facts.jsonl`: 42 claims; its 10 feedback lines are fixed.
- **Method:** the same as the 2022 audit.
  - I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en. It also strips optionMarks, the key_* provenance fields, review, revisions, difficulty and packs.
  - Figures were read from the image files and zoomed where needed. The triangle counts were done by script (PUP P2 Q60: 14; PSS P2 Q59: 16).
  - **Decision rule.** An item is blocked if any of these holds:
    - it has no single defensible key and is not disputed;
    - its hint passes the hint-plus-options test (including word overlap), or names the rule, the deciding sentence or line, the structure or the trap;
    - it plays easy at toughness 2 or more (owner rule, 2026-11-20).
  - A t3 or higher that plays easy (two notches over its label) is a fail. A medium t2 that plays easy is a held flag, fixed by setting toughness 1. A one-notch over-label is a minor flag and is not held.
  - I judged every item's level first, before its text and hint, because in 2022 round 1 missed easy-playing t2 items.

**Verdict: FAIL on all four papers.** 74 of the 410 live items are held: 47 fail and 27 are held flags. The other 336 may be promoted now; practice will serve 225 of them.

| Paper | Live | Held (fail + held flag) | Promotable | Of these: disputed / t1 / practice-eligible |
|---|---|---|---|---|
| PUP Paper 1 | 100 | 15 (7 + 8) | 85 | 2 / 37 / 46 |
| PUP Paper 2 | 103 | 30 (20 + 10) | 73 | 3 / 23 / 47 |
| PSS Paper 1 | 101 | 14 (10 + 4) | 87 | 1 / 14 / 72 |
| PSS Paper 2 | 106 | 15 (10 + 5) | 91 | 10 / 21 / 60 |
| **Total** | **410** | **74 (47 + 27)** | **336** | **16 / 95 / 225** |

The disputed column counts f2415bi3i0 (disputed and t1) as disputed only.

## Counts

| | Count |
|---|---|
| Live items | 410, in 30 sets; 1 retired item (fwm4gnwwd4) |
| key_disputed | 16, all accepted (see section 2) |
| optionMarks on undisputed items | qg02qernel, nm26sfgo37, t7o7dume05, ky8eooz3y3, 52x6a4b2ww, 33lfe2ea6r |
| Levels | medium t1: 96; medium t2: 97; medium-hard t3: 155; hard t4: 60; hard t5: 2. No item is labelled easy |
| Verdicts | 282 pass; 81 flag (27 held, 54 minor); 47 fail |

## 1. Platform gates

From origin/msse-platform `core/pyq.js`:
- `inPractice` means the item is not reserved, not outdated, not disputed (`_pyq.keyDisputed`), and not below the floor.
- msse-4 and msse-7 set the floor, so t1 and easy items stay out of practice. optionMarks are scored in practice too.

The 95 t1 items and the 16 disputed items are never served in practice. Every held item is undisputed and at t2 or above, so each would be served if promoted as it stands.

## 2. Keys

- **Rows:** every live key equals row 1 of its `content/_pyq-keys/msce-{pup,pss}-2021-p{1,2}[-medium].json` file. I checked 410 items and found 0 mismatches; mcq-multi rows "a&b" were compared as sets. The stored option order is kept (`fixedOrder`).
- **Blind solve:** my answers match the stored key, or an MSCE optionMarks answer, on every undisputed item.
  - Some keys rest on recall that I confirmed against the fact-check rather than proved: PSS P1 Q5 and Q15, PUP P1 Q17, Q18 and Q24, and PUP P2 Q25.
  - 0u0dbhbxeg (Namdev) and nfk66zn0qg are confirmed. cjxj0o89lf is unsourced and stays disputed.
- **Wrong keys among undisputed items:** 0 of 394.
- **New: no single defensible key (2 fails, set key_disputed):**
  - **ky8eooz3y3** (PSS P1 Q47, English): the stem omits "equal", and MSCE's English key accepts 5 : 4 or 4 : 5 (optionMarks [2,2,0,0]). As it stands, practice marks the reverse ratio correct. The Marathi twin 5s94q9hcrk says "equal" and is sound.
  - **yy2k5oq6at** (PUP P2 Q47, English): the key is 80 only, but MSCE accepted 52, 80 and 64 for the identical Marathi twin iatmgsyy3b, which is already disputed. The solver missed this.
- **The two "best of four" items** asked about by the coordinator. Neither needs key_disputed:
  - **mupdmtvxro:** writing lower case after an interjection's "!" is the Wren & Martin convention, and option 3 ends a question with a full stop. Minor flag: the explanation should cite the convention rather than concede "strictly W should be capital".
  - **k2765bcjqs:** option 1 has no comma after the vocative, which breaks a taught rule. The full stop outside the quotes in option 3 is a printing convention that option 2 shares. Minor flag for its three-checkpoint hint.
- **Other key notes:**
  - cqpjrzaro1 (2&4): MSCE accepted. गतवैभव follows the textbook pattern of गतप्राण, and गैरहजर is listed as नञ् तत्पुरुष.
  - 7umilcyaf7: कटक can also mean a royal city or camp (option 3, शहर). सैन्य is the school synonym, so I flag it for fact-check rather than dispute it.
  - 2h8dbn79z2: the keyed option says वासरांना (calves) where the passage says पाडसांना (fawns). It is best of four, and the item fails on level anyway.
- **Accepted disputed items (16):**
  - 13 have review.status flagged: 127v88xobl, 49oo8rftc5, ka7nxk5izl, 5uirg511za, zo6u4p27s8, a4jvuavg1j, oyt013fzgy, iatmgsyy3b, 8qkrtxxykx, m4ngukkc6i, gjjh6mw150, prms2m8ci6 and cjxj0o89lf.
  - 3 are draft: f63dylqedj, f2415bi3i0 and 850z9fat7m.
  - The brief named ka7nxk5izl and a4jvuavg1j as draft, but on this branch both are flagged. 850z9fat7m is a draft disputed item that the brief did not name. The 37-is-also-prime dispute is sound, and the item stays out of practice either way.
  - zo6u4p27s8 remains the accepted platform limitation.

## 3. Level

- **Level fails (11): a t3 that plays easy, two notches over its label:**
  - PUP P1: 7hpg6exdum, p0rbsde542, mv2p5ipwrc, jp9770oopn, e624rj4tue.
  - PUP P2: 7m2555v1tv, 9s45mgfpgn, 2h8dbn79z2, qo7z1b6qm1.
  - PSS P1: qg02qernel.
  - PSS P2: kzojrunwal.
  - Several of these also have a hint problem; see the scorecards.
- **Held flags (27): a medium t2 that plays easy; fix toughness 1:**
  - PUP P1: 48obcxj3u1, qhy56nz93p, cwz152qrzb, fppjohpte8, u7e7evl3z9, q0wae6ekih, br4r7dhhvk, q1pupen7jb.
  - PUP P2: k05wz88x6s, p6uj88zgrx, 0g4pibv86m, 5els1b9uzp, zh12jbwlkx, n16mgkhd6u, jzh5xw8sfb, xwqp4uuovj, r6pdbk8wfk, g1l1i8ntik.
  - PSS P1: k0cz86k1p4, 4p7paheads, 1sm24hzdl3, v8th7uhrhu.
  - PSS P2: r7kuzfbvi8, cleeul8p6e, uz18ehpkyf, cywiayg6lz, 2b39vfoc26.
- **One notch over (minor, not held):**
  - PUP P1: k1qo7ptu9g, lwotykz6gu, linhn26eu2, mmplu4x2sq, 9ykcadb8pj, wlxruhwhwz.
  - PUP P2: 4qhamgcdhh, fqc6wlcfaj, 0650qxkufg, 8gqfi7mplv, d0ysj2gtsr, 8gvx50du18, vlq91a8yv5, dj0bj9xro6, mupdmtvxro.
  - PSS P1: qslq201z6n, hzinsycvmb, jmn9wsgws1, pwz0x29dc1, gvhokqn812, ib6xydhgla, wjiwtqr0ul.
  - PSS P2: yvjxpqsu1a, da0z3te32t, avazdusjj9, x4n0xfg0ee, hj2tip9fim, 5obwsre4wm.
- **Hard items:** the hard t4 and t5 items in the figure, pyramid, paper-folding, calendar and counting groups play hard. No hard item plays medium except those listed above.

## 4. Explanations and text

Every explanation agrees with its key. There are no why fields. Notes worth recording:
- ghr1jd5tu8: the stem's premise is false (15 June 2011 was a Wednesday), and only the explanation says so. Minor flag: add a stem note, as 1fgfydxrd6 has.
- dj0bj9xro6: read literally, the stem gives 0, which the explanation notes. Minor flag.
- mcj2jrah0w: the BODMAS reading of the printed expression is ambiguous. The key stands on the standard reading. Minor flag.
- q3st6q1ucm: the Marathi option काष्ठवलय is not a translation of "light year". This is minor, and the item fails on its hint.
- gvhokqn812: the printed proverb (मानेवर गळू नि पायाला अळू) is kept and noted. The answer does not depend on it.

## 5. Hints (hint-plus-options test, including word overlap)

34 items fail on the hint alone.

| ID | Paper | Why it is a giveaway |
|---|---|---|
| 34velfxdpn | PUP P1 Q33 | gives the complement method and the special case of 1 |
| gvg140bg1t | PUP P1 Q14 | "split the short forms" reveals the trap (42lw17845h precedent) |
| q3st6q1ucm | PUP P2 Q30 | "what each word measures" names the deciding category (fix-round rewrite) |
| mw1wwode94 | PUP P2 Q31 | points at the centre heart |
| 27v84aakjm | PUP P2 Q35 | names "neither", the trap about 1 |
| 6n1vqysms6 | PUP P2 Q40 | gives the flip rule and the deciding triangle |
| ww01xo5v8q | PUP P2 Q44 | names both changes of the rule |
| 69qe132lya | PUP P2 Q45 | names the rule's components |
| fzdp029xtz | PUP P2 Q50 | gives the trick |
| l851q2ptqh | PUP P2 Q52 | points at the eye shading, the one difference |
| zbjna2kybe | PUP P2 Q57 | names the three counts |
| 5qo2ecga4t | PUP P2 Q58 | names the two distinguishing features |
| 6hlsrr44ow | PUP P2 Q59 | gives the split structure |
| 9pktfqrt7a | PUP P2 Q70 | gives the "as squares" half of the rule (5iltxj0f9x precedent) |
| zbokwz5qx2 | PUP P2 Q72 | "three products" |
| s5qw19kn3y | PUP P2 Q11 | reveals the keys/forts pun (fix-round rewrite) |
| 0me85plksq | PUP P2 Q32 mr | states the tested rule (ृ and anusvara are not conjuncts) |
| efw1ot6gsc | PSS P1 Q3 | "near-matches with changed words do not count" names the trap |
| nm26sfgo37 | PSS P1 Q22 | points at the crowd sentence, which decides |
| bt2fhfhzh2 | PSS P1 Q24 | time phrase plus order of actions settles blank 1 |
| q2q4amdvea | PSS P1 Q3 mr | lists the verbs घेते/होते/जाते, the deciding contrast |
| 52x6a4b2ww | PSS P1 Q13 mr | states the tested rule (ृ and visarga make no conjunct) |
| rbbs9ug2yd | PSS P1 Q16 mr | gives the तो/ती/ते gender test, the deciding category |
| s7b7i29a0q | PSS P1 Q21 mr | "count kinds, not number" names the trap (fix-round rewrite) |
| nvgppnjogq | PSS P1 Q23 mr | the letter count from the gaṇas leaves only option 1 (14 letters) |
| 3xs8s89a3g | PSS P2 Q42 | names the three counts |
| h6cxsa86y1 | PSS P2 Q44 | gives the split into two series |
| zo934fxh9h | PSS P2 Q45 | gives the split into three series |
| 3rhyw5sfe3 | PSS P2 Q46 | names the rule's components |
| 5r50ryvq5i | PSS P2 Q58 | "multiply the three outside numbers" is most of the rule |
| dgne0bqzrp | PSS P2 Q69 | gives groups of five and the a b c d e base |
| pe9sryte9b | PSS P2 Q70 | gives groups of five |
| 5v8e21nbx8 | PSS P2 Q4 mr | points at the deciding sentence |
| 6ex0rfu4j7 | PSS P2 Q21 en | "whether the tense must change here" names the universal-truth exception (fix-round rewrite) |

Two of the level fails also have a location hint: qg02qernel ("the line just below the title") and kzojrunwal (the line with प्रकाश).

Strong hints that are not giveaways (minor flags):
- They leave more than one option open, or the trap they name is not among the options.
- Items: p7b7dv14ww, ruo41ktlr4, imeg7sjiib (misleading), ylsgbx9uid, 4k0hi0v7y4, tddw7u61kk, jrmiqgsr71, o3esaynuy9, ic0xd8mbhz, hzinsycvmb, vose5nrtlu, gvhokqn812, ib6xydhgla, rgi6nhj08d, lvxmvfr1il, lncwpo9prk, kzhk6ybyp2, pk8cirhu5c, 18vm8qozqo, wg6x9ozjps, etuszta3zu, bmtgnvlc56, mh6iazz5tj, k2765bcjqs.

## 6. Figures

All figure items were solved from the images, and every key was confirmed. Alt texts describe the parts without giving the answer.

## 7. No-solve cues

These options are printed past-paper options, so the cue rates are a warning about the papers, not an authoring fault. Nothing is held on cues alone (2022 precedent). There is no generator, so there is no seed sweep and no out-of-sample range.

There are 375 undisputed mcq-single items. Key positions 1 to 4 are 86, 98, 100 and 91 (23 to 27%). Per paper, the largest share is PSS P2 option 3, at 28 of 87 (32%, 7 points above a guess).

| Rule | Fires | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 163 | 45 | 28% (21–35) | +3 |
| Shortest option | 166 | 42 | 25% (19–32) | 0 |
| Length outlier (≥1.5× next, ≥5 chars) | 19 | 6 | 32% (15–54) | +7 |
| Bigram medoid | 143 | 49 | 34% (27–42) | +9 |
| Stem overlap (unique max) | 24 | 8 | 33% (18–53) | +8 |
| Factor hub (×2, ×3, ×4, ×5, ×10) | 14 | 1 | 7% (1–31) | −18 (the hub is rarely the key; weak "rule out", n = 14) |
| Midpoint of two others | 23 | 4 | 17% (7–37) | −8 |
| Lone round number (multiple of 10) | 20 | 6 | 30% (15–52) | +5 |
| Lone whole number | 1 | 0 | – | tiny sample |
| Near-twin pair holds key | 58 | 38 | 66% (53–76) vs 50% | **+16** |
| Numeric rank min / 2nd / 3rd / max | 98 | 18 / 22 / 37 / 21 | 18 / 22 / 38 / 21% | −7 / −3 / +13 / −4 |
| Magnitude outlier (×10 from the rest) | 5 | 0 | 0% | rules the outlier out, n = 5 |
| Statement frequency (letter-combination options, English) | 4 items | 0 fire | – | tiny sample |
| Match-list voting | 1 item | 1 fire, 0 hits | – | tiny sample |

- **Near-twin** (+16) is the one rule above the 15-point line. The **factor hub** (7%) and the **magnitude outlier** (0 of 5) each come close to ruling an option out.
  - All three come from printed options that cannot be changed, so I record them and do not hold on them.
  - For the author's hints, the near-twin result means a hint must never point at the closest pair.
- The key takes every numeric rank, so there is no "never this rank" cue.
- **Bounds:** tddw7u61kk's options make a bounds check possible: only 10,00,000 is near 857375 ÷ 0.86. This is recorded as a minor flag. No other bounds or absurd-magnitude cue decides an item.
- **mcq-multi (19 undisputed):** the key sets are 1&2: 4, 1&3: 6, 1&4: 3, 2&3: 1, 2&4: 3, 3&4: 2. No dominant pair.

## 8. Validator

`node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors in each bank.
- Each bank has 2 warnings: `packs/msse-4` and `packs/msse-7` have no `pack.json` on this branch, so levels were checked against the default ladder.
- There is no generator, so there is no `--check`.

## 9. Held items (74)

| Group | IDs | Verdict |
|---|---|---|
| No single defensible key | ky8eooz3y3, yy2k5oq6at | fail (major): set key_disputed |
| Hint giveaway | the 34 IDs in section 5 | fail (major) |
| t3 plays easy | the 11 IDs in section 3 | fail (major) |
| t2 plays easy | the 27 IDs in section 3 | flag, held |

Per paper:
- **PUP P1 (15):** 34velfxdpn, 7hpg6exdum, p0rbsde542, mv2p5ipwrc, jp9770oopn, gvg140bg1t, e624rj4tue; held flags 48obcxj3u1, qhy56nz93p, cwz152qrzb, fppjohpte8, u7e7evl3z9, q0wae6ekih, br4r7dhhvk, q1pupen7jb.
- **PUP P2 (30):** q3st6q1ucm, mw1wwode94, 27v84aakjm, 6n1vqysms6, ww01xo5v8q, 69qe132lya, fzdp029xtz, l851q2ptqh, zbjna2kybe, 5qo2ecga4t, 6hlsrr44ow, 9pktfqrt7a, zbokwz5qx2, 7m2555v1tv, s5qw19kn3y, 9s45mgfpgn, 2h8dbn79z2, qo7z1b6qm1, 0me85plksq, yy2k5oq6at; held flags k05wz88x6s, p6uj88zgrx, 0g4pibv86m, 5els1b9uzp, zh12jbwlkx, n16mgkhd6u, jzh5xw8sfb, xwqp4uuovj, r6pdbk8wfk, g1l1i8ntik.
- **PSS P1 (14):** efw1ot6gsc, qg02qernel, nm26sfgo37, bt2fhfhzh2, ky8eooz3y3, q2q4amdvea, 52x6a4b2ww, rbbs9ug2yd, s7b7i29a0q, nvgppnjogq; held flags k0cz86k1p4, 4p7paheads, 1sm24hzdl3, v8th7uhrhu.
- **PSS P2 (15):** 3xs8s89a3g, h6cxsa86y1, zo934fxh9h, 3rhyw5sfe3, 5r50ryvq5i, dgne0bqzrp, pe9sryte9b, 5v8e21nbx8, kzojrunwal, 6ex0rfu4j7; held flags r7kuzfbvi8, cleeul8p6e, uz18ehpkyf, cywiayg6lz, 2b39vfoc26.

The per-item reasons are in `2026-12-07-msse-pyq-old-2021-audit.scorecards.jsonl`.

## 10. Promotion and error rates

- **Promotable now:** all 410 live items except the 74 held, which is 336 items (`held: false` in the scorecards).
  - Of these, 16 are key_disputed and 95 are undisputed t1. The platform keeps both groups out of practice.
  - That leaves 225 items that practice will serve.
- **Promotable items still `flagged` in review.status:** the 13 disputed items listed in section 2. Clearing them is the coordinator's call.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 18/410 (16 disputed + 2 new) | 4.39% | 2.79–6.83% |
| Wrong key among undisputed items | 0/394 | 0.00% | 0.00–0.97% |
| Fail | 47/410 | 11.46% | 8.73–14.91% |
| Held | 74/410 | 18.05% | 14.63–22.06% |

## 11. Human spot check (2%)

- **Pool:** the 171 items that passed, are not held, are not key_disputed and are not t1.
- **Sample:** ceil(2% of 171) = 4 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:o40zp9dcrx | PSS Paper 2 | 67 | hard t4 |
| msse-intel:b5i84ez56v | PSS Paper 2 | 57 | medium-hard t3 |
| msse-intel:mocz1pmq25 | PSS Paper 2 | 49 | hard t4 |
| msse-intel:mjvy2q2aw0 | PUP Paper 2 | 56 | medium-hard t3 |

## 12. Feedback

198 new lines in `reports/content/feedback/msse-pyq-old-2021.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 128 | 47 fails and 27 held flags (major); 54 minor flags |
| solver | 70 | 43 major, 27 minor; see below |

The 70 solver lines:
- **2 missed key issues:**
  - yy2k5oq6at was not reported.
  - ky8eooz3y3 was logged as a notation error only, with no key_disputed fix.
- **30 missed hint giveaways:** these hints were present unchanged at 26f3a645.
  - Four fail hints were rewritten in the fix round and are routed to the author only: q3st6q1ucm, s5qw19kn3y, s7b7i29a0q and 6ex0rfu4j7.
  - The solver had flagged the earlier hint of 6ex0rfu4j7; the rewrite still gives it away.
- **38 missed easy levels:**
  - 11 t3s that play easy (major).
  - 27 t2s that play easy (minor).
  - The solver's checklist marked easy-playing t2s, but it missed these. It did not judge t3 items for two-notch over-labels.

The round is not done until two things happen:
- all 74 major author lines and 43 major solver lines are closed;
- the changed items have had a change audit.

---

## Re-review, round 2 (5ba690e7; content fixes in e1d109e3)

**Verdict: PASS on all four papers.** No item is held. All 410 live items may be promoted now, and practice will serve 253 of them.

### Scope

- **Items checked:** 164. These are every item changed in e1d109e3, and they include all 74 round-1 holds.
- **Keys, options, stems and figures:** none changed. I diffed every field of every item against 32e4ad0b. Besides hints, levels, disputes and explanations, the only other changes are translation rev bumps, `notes`, the mirrored `packs.*.level`, and one `provenance.sources` entry (7umilcyaf7).
- **Keys:** all 410 still equal MSCE row 1.
- **What did change:**
  - Hints on about 100 items.
  - Toughness on 71 items:
    - 43 moved to t1: the 27 held flags, the 11 level fails, and 5 hint fails at t2 (mw1wwode94, fzdp029xtz, rbbs9ug2yd, nm26sfgo37, 5v8e21nbx8).
    - 28 lowered one notch: exactly the round-1 one-notch flags.
  - key_disputed set on 3 items: ky8eooz3y3, yy2k5oq6at and 7umilcyaf7.
  - Explanation notes on 4 items: cqpjrzaro1, 7umilcyaf7, 2h8dbn79z2 and mupdmtvxro.
- **Validator:** `--strict --sweep` gives 0 errors in all four banks, with the same 2 pack.json warnings as before.
- **Round-1 feedback:** 197 of 198 lines are marked fixed. The ghr1jd5tu8 stem-note line stays as decided by the coordinator: the weekday note in the explanation is enough, because the stem stays exactly as MSCE printed it. It is not held.
- **Level judged first:** I re-judged the level of all 164 changed items before their hints. This includes the 38 round-1 passes whose hints were rewritten. None of them plays easy at t2 or above, and none of the 28 lowered items is now under-labelled.

### Round-1 holds (74): all cleared

| Group | Outcome |
|---|---|
| 2 with no single key (ky8eooz3y3, yy2k5oq6at) | Now key_disputed. Each key_dispute note states the round-1 finding, and the full paper keeps MSCE's key. Cleared. |
| 34 hint giveaways | 5 are now t1, so out of practice. The other 29 hints are rewritten as method pointers ("compare part by part", "look for one rule that fits the complete rows", "try each option in the blanks", "write each letter's position number"). Each passes the hint-plus-options test, word overlap included. The named traps, categories, splits, counts and deciding lines are gone. Cleared. |
| 11 level fails (t3 playing easy) | All now medium t1. Cleared. |
| 27 held flags (t2 playing easy) | All now medium t1. Cleared. |

### New dispute and explanations

- **7umilcyaf7:** now key_disputed. The note cites Date and Karve's Maharashtra Shabdakosh (कटक = राजधानी, राजाचे ठाणे) against Molesworth, which I accept.
  - Minor flag: the explanation still says "तुकडा, तांबे आणि शहर ... बसत नाहीत" and then says शहर is defensible. Drop "आणि शहर" from the first sentence.
- **mupdmtvxro:** the explanation now cites the Wren and Martin convention, and the item is now t3. Pass.
- **cqpjrzaro1:** the explanation now cites the गतप्राण pattern and गैरहजर as नञ् तत्पुरुष. Pass.
- **2h8dbn79z2:** the note explains that वासरांना is a misprint for पाडसांना. The item is now t1. Pass.
- **New disputed items in draft:** ky8eooz3y3, yy2k5oq6at and 7umilcyaf7 are draft, which the coordinator accepted. All three are out of practice.

### Other notes (minor, not held)

- **6n1vqysms6:** with the method hint, the item plays t3 at t4 (one notch over).
- **rbbs9ug2yd:** now t1. Its hint "प्रत्येक शब्दाचे लिंग ठरवा" still names the deciding category, which is acceptable for a t1 item kept out of practice.
- **wsxedhekdh:** "write each area as a product of two of l, b, h" is a strong method pointer, but it is not decisive.
- **Stem-restating hints pass:** 8tjoaoekkp and 5np1asr3i0 ("decide each word's gender / recall the number rules") only restate what their stems already ask for.
- **Round-1 minor flags left unchanged** stay minor and are not held.

### Promotion and error rates

| Paper | Live | Held | Promotable | Disputed / t1 / practice-eligible | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 100 | 0 | 100 | 2 / 50 / 48 | PASS |
| PUP Paper 2 | 103 | 0 | 103 | 4 / 39 / 60 | PASS |
| PSS Paper 1 | 101 | 0 | 101 | 2 / 21 / 78 | PASS |
| PSS Paper 2 | 106 | 0 | 106 | 11 / 28 / 67 | PASS |
| **Total** | **410** | **0** | **410** | **19 / 138 / 253** | **PASS** |

- **Promotable now:** all 410 live items, every `msse-*:` item in `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2021.jsonl` except the retired fwm4gnwwd4.
  - 19 are key_disputed: the 16 accepted in round 1, plus ky8eooz3y3, yy2k5oq6at and 7umilcyaf7.
  - 138 are undisputed t1. f2415bi3i0 is both disputed and t1 and is counted as disputed.
  - The platform keeps both groups out of practice, so practice serves 253 items.
- **Still `flagged` in review.status:** the 13 disputed items listed in section 2. Clearing them is the coordinator's call. I made no status changes.
- **Levels now:** medium t1: 139; medium t2: 81; medium-hard t3: 140; hard t4: 48; hard t5: 2. No item is labelled easy.
- **No-solve cues:** the options are unchanged, so section 7 stands.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 19/410 (all now disputed) | 4.63% | 2.99–7.12% |
| Wrong key among undisputed items | 0/391 | 0% | 0–0.97% |
| Held in this round | 0/164 | 0% | 0–2.29% |
| Held across the batch | 0/410 | 0% | 0–0.93% |

### Spot check, round 2 (2%)

- **Pool:** the 108 changed items that passed in this round and are not t1 or disputed.
- **Sample:** seed 20261207 gives ceil(2% of 108) = 3 items:

| ID | Paper | Q | Level | Change |
|---|---|---|---|---|
| msse-intel:3rhyw5sfe3 | PSS Paper 2 | 46 | hard t4 | hint rewritten (round-1 fail) |
| msse-mr:q2q4amdvea | PSS Paper 1 | 3 (Marathi medium) | medium t2 | hint rewritten (round-1 fail) |
| msse-en:vlq91a8yv5 | PUP Paper 2 | 23 (Marathi medium) | medium t2 | lowered from t3 |

- The round-1 sample still stands: msse-intel:o40zp9dcrx, msse-intel:b5i84ez56v, msse-intel:mocz1pmq25 and msse-intel:mjvy2q2aw0.

The round-2 scorecards are 164 lines appended to the scorecards file, each marked `"round": 2`. The 4 new feedback lines are all minor and all to the author. They are appended to `feedback/msse-pyq-old-2021.jsonl` with status `open`, and none of them blocks promotion.

## Re-review, round 3 (6ef8e39c; content fixes in 6d325088)

### Scope

- The 4 items changed in 6d325088, which answer the 4 minor round-2 feedback lines.
- Validator: `node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` gives 0 errors and 2 warnings on each bank. The warnings are the usual pack.json ones.

### Changed items

| ID | Round-2 flag | Fix | Verdict |
|---|---|---|---|
| msse-math:wsxedhekdh | hint too pointed | hint is now a generic method pointer; passes the hint-plus-options test | pass |
| msse-intel:6n1vqysms6 | one notch over label | relabelled t4→t3, medium-hard; still served | pass |
| msse-intel:7umilcyaf7 | explanation contradicted itself | contradiction removed; consistent with the key; stays disputed | pass |
| msse-mr:rbbs9ug2yd | hint named the category the stem hides | hint is now generic | pass |

### Promotion and error rates

- **Verdict:** PASS on all four papers.
- **Promotable now:** all 410 live items (unchanged from round 2).
  - 19 are key_disputed.
  - 138 are undisputed t1.
  - Practice serves 253.

| Paper | Promotable | Disputed | t1 | Served |
|---|---|---|---|---|
| PSS Paper 1 | 101 | 2 | 21 | 78 |
| PSS Paper 2 | 106 | 11 | 28 | 67 |
| PUP Paper 1 | 100 | 2 | 50 | 48 |
| PUP Paper 2 | 103 | 4 | 39 | 60 |
| Total | 410 | 19 | 138 | 253 |

- **Levels now:** medium t1: 139; medium t2: 81; medium-hard t3: 141; hard t4: 47; hard t5: 2. No item is labelled easy.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Official key with no single defensible answer | 19/410 (all disputed) | 4.63% | 2.99–7.12% |
| Wrong key among undisputed items | 0/391 | 0% | 0–0.97% |
| Held in this round | 0/4 | 0% | 0–48.99% |
| Held across the batch | 0/410 | 0% | 0–0.93% |

### Spot check, round 3

- **Pool:** the 2 changed items that are neither t1 nor disputed.
- **Sample:** seed 20261207 gives 1 item: **msse-intel:6n1vqysms6** (PSS Paper 2, Q40).
- **Check:** in the water reflection the crossed box moves to the lower left, the circle goes to the top, and the triangle goes to the bottom pointing down. That is figure (1), so key (A) is correct. The explanation matches.

The round-3 scorecards are 4 lines, each marked `"round": 3`. The 4 round-2 feedback lines are answered. No new feedback lines.
