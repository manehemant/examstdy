# MSCE February 2018 old-format papers (PUP Class 5 and PSS Class 8): final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** PUP Class 5 (pack msse-4) and PSS Class 8 (pack msse-7), Papers 1 and 2, Marathi and English media.
  - Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2018.jsonl` on `msse-pyq-old-2018-fix` at 382fe268 (content commit 18ef0217, 177 items changed in the fix round).
- **Inputs read:**
  - solver report `reports/content/solver/msse-pyq-old-2018-2026-12-07.md`;
  - feedback `reports/content/feedback/msse-pyq-old-2018.jsonl` (67 lines) and `-facts.jsonl` (3 lines), all marked fixed;
  - fact-check `reports/content/factcheck/msse-pyq-old-2018-facts.jsonl`.
- **Method:** the same as the 2019, 2020 and 2021 audits.
  - **Keyless copy.** I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en, plus optionMarks, the key_* fields, review, revisions and difficulty.
  - **Figures.** I read every figure that decides a key from the booklet scans, zooming where needed. Triangle and face counts were done by script and by eye: PUP P2 Q70 (13 triangles), Q72 (11 faces) and Q74 (6 quadrilaterals).
  - **Set stimuli.** I compared every set stimulus I relied on with the scan, including headings, and read the figure alt text for anything that states an answer.
  - **Level before hint.** I judged every item's level before reading its hint.
  - **Decision rule (2021 standard).** An item is blocked if any of these holds:
    - it has no single defensible key, or no single defensible scoring, and is not disputed;
    - its hint passes the hint-plus-options test;
    - it plays easy at toughness 2 or above (a fail at t3 and above, a held flag at t2);
    - it is labelled two or more notches too high.
  - A one-notch over-label is flagged but not held.
- **Known exception (coordinator):** pruaz9g6bl (PSS P2 Q36, English medium). Its key departs from the MSCE row-1 rule, and agents cannot edit `_pyq-keys`. It is counted as held by the coordinator and does not fail the paper.

**Verdict: FAIL on all four papers (PUP P1, PUP P2, PSS P1, PSS P2).** 19 items are held: 10 fails, 8 held level flags and pruaz9g6bl (held by the coordinator). The other 385 live items may be promoted now, and practice will serve 302 of them.

| Paper | Live | Held | Promotable | Disputed / t1 / practice-eligible | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 97 | 3 (1 fail, 2 held flags) | 94 | 1 / 21 / 72 | FAIL |
| PUP Paper 2 | 104 | 7 (2 fails, 5 held flags) | 97 | 7 / 21 / 69 | FAIL |
| PSS Paper 1 | 101 | 3 (3 fails) | 98 | 6 / 10 / 82 | FAIL |
| PSS Paper 2 | 102 | 6 (4 fails, 1 held flag, 1 coordinator) | 96 | 4 / 13 / 79 | FAIL |
| **Total** | **404** | **19** | **385** | **18 / 65 / 302** | |

## Counts

| | Count |
|---|---|
| Live items | 404: PUP P1 97, PUP P2 104, PSS P1 101, PSS P2 102 (set stimuli not counted) |
| Retired | 9 (MSCE cancelled rows): en wqkqt6my8d, yagkpa4rhe, mhzh6jii6u, 8ztwwkxk9g; intel ff9cobk5ho, i74fkg24wb, 4ry30rd90l, neo7lbt0ni; mr ptu97woxqs |
| key_disputed | 19: 2s046ci4sd, 36h45jksk2, 3lijm5bz3d, 4432a37jbh, 62ds3y38ey, 6gf5cw3v88, 9xi6j7lpe5, af0gy5sulv, i2e2vj4x45, lb00gw04gf, luf3d81i4r, o4kft8t0jz, piqm5jjrdk, pkzezko9wd, pq0wk52rp6, pruaz9g6bl, rnfl5ip2ph, scivcyuoc5, sxn4jm8of1. Fourteen have review.status flagged (all but 2s046ci4sd, 62ds3y38ey, 9xi6j7lpe5, o4kft8t0jz and scivcyuoc5) |
| optionMarks on undisputed items | 7: 0uxba8x7j3, 9fge2mw1t0, nhcn120utj, wzq9guak31, jzekgpgh9s, jq4o1oll8x, opw40z1o6h |
| Levels | medium t1: 65; medium t2: 94; medium-hard t3: 155; medium-hard t4: 3 (inconsistent); hard t4: 85; hard t5: 2. No item is labelled easy |
| Verdicts | 367 pass, 27 flag (8 held, 1 held by the coordinator, 18 minor), 10 fail |

## 1. Platform gates

The gates are unchanged from the 2019 to 2021 audits:
- `inPractice` = not reserved, not outdated, not disputed, and not below the floor.
- msse-4 and msse-7 set the floor, so t1 items stay out of practice.
- optionMarks are scored in practice.

## 2. Keys

- **Rows:** every live key equals row 1 of `content/_pyq-keys/msce-{pup,pss}-2018-p{1,2}[-medium].json`: 404 checked, 0 mismatches. pruaz9g6bl matches its key file too; the coordinator's exception is that this key-file row departs from the MSCE row-1 rule, which agents cannot correct.
- **Blind solve:** on every undisputed item, my answer matches the stored key, falls within MSCE's optionMarks, or was confirmed on the figure. Wrong keys among undisputed items: 0 of 385.
  - Mismatches I resolved in the key's favour: a3lh03oxdv ("Winners", the quotation's wording); r1di0csi8f (बापरे needs "!", so option 2); u3p5q3j9e9 (अर्धविराम before पण); kvd1ayl6b5 (दप्तरी दाखल होणे).
  - Confirmed on the figure: PUP P1 Q48 and Q61; PUP P2 Q30, Q36, Q38, Q46, Q49, Q50, Q59, Q70, Q72 and Q74; PSS P2 Q38, Q44, Q45, Q52, Q57, Q58, Q59, Q71 and Q73.
  - Accepted on the official key (figure inconclusive by eye, consistent with the solver's re-read): PUP P2 Q39, Q60, Q63 and Q65; PSS P2 Q72, Q74 and Q75.
- **Fail: jzekgpgh9s (PSS P2 Q69, t3). The stored scoring is not defensible.**
  - optionMarks [2,2,0,0] give full marks for 48 as well as 50.
  - The rule centre = (left + right) − (bottom − top) gives 36, 42 and then 50. No rule gives 48. The solver says so itself ("no natural rule gives 48"), and the explanation gives only the rule for 50.
  - The precedent is x9z39tib2g: an undisputed item whose optionMarks accept an option no rule supports. Fix: set `provenance.pyq.key_disputed`.
- **Fail: three items ask about an underlined word, but the stored stem marks none, and the word is ambiguous without the mark.** The underline is recorded only in the hidden note. The bank's convention is a "(अधोरेखित शब्द: …)" line in the stem, as on 72vy9oeu4r.
  - **j7udnvuz4l (PSS P2 Q17, English medium, t4).** The booklet underlines ‘बघता बघता’. The sentence's other words (सातीजणी, दिसल्या) belong to other word classes, and those classes are among the options.
  - **igoflxfhc2 (PUP P1 Q25, Marathi medium, t2).** The sentence has ‘भावाला’ and ‘भाव’, so भाऊ and दर are both defensible. The booklet underlines the second ‘भाव’.
  - **bmb0f6y4c2 (PUP P2 Q15, English medium, t3).** ‘डाव’ appears twice, so कारस्थान and सामना are both defensible. The booklet underlines the first ‘डाव’ (डाव रचून).
- **Underline gaps that are minor:** the stem names an underlined word but marks none, yet only one word can be meant, so the key holds. These are cemvmaigjx ('HAND' is quoted, and the booklet underlines nothing), s0qosfjv5h, pur2m1f2xr, e95is5iqlx, 8vihopw4y9 and wxsckr3a4b. Add the note for consistency.
- **The disputed items are sound disputes.** Each dispute note gives the official key, the alternative and the reason.
- **Fixer's question 1: the 9xi6j7lpe5 speaker list (PSS P1 Q4, Marathi medium) is coherent. Keeping it disputed is acceptable.**
  - Line 6 (‘अगं आई, आहेत माझ्याकडं’) belongs to शांता, and line 10 to तात्या. Neither adds a new speaker.
  - That makes five speakers (तात्या, अण्णा, शांता, आई, जावईबापू) if धोंडूनाना is तात्या, and six if he is a separate person. MSCE keys five, and the dispute states both counts correctly.
  - I checked the dialogue against the scan (pss-p1-mr page 3), and it matches line for line.
- **optionMarks items that pass** (every accepted option is defensible):
  - opw40z1o6h: both points at the given distance from P.
  - 0uxba8x7j3: less / lesser.
  - jq4o1oll8x and 9fge2mw1t0 (AU / EP): two readings, each with a rule.
  - nhcn120utj and wzq9guak31: 56 and 68 both have a rule.
- **Other checks that pass:**
  - ugeua9k0m2: तळे राखील तो पाणी चाखील, seventh letter पा.
  - auoe5fkldi: कानामागून आली अन् तिखट झाली, sixth letter आ.
  - hgy90eiwwu: pyramid explanation.
  - wyc4o0hjtw: (L+R)² + (T+B)² = 244.
  - 1yeiyrgmes: 53.
  - fp2l3ttn6l: 96 is the intended answer, and the explanation notes the printed figure's inconsistency.
  - ymm2o2odka: अंबारखाना, by the school-list convention.
  - n4ctip8yd9: गाथण, per MSCE.

## 3. Level

- **No item is labelled easy.**
- **Fails: t3 items that play easy.** In five of them the answer is read straight off the stimulus or settled by one obvious marker. In c2w3gtectq the stored figure text makes it so. Fix: set toughness 1.
  - **c2w3gtectq (PSS P1 Q22, English medium).** The stored set stimulus 5h876q60cu tags every attachment row "(attachment)". The figure alt text says "Six rows carry a paper-clip icon", which is the key. In the booklet (page 13) the icons are small and fuzzy and had to be counted, but in the stored version the item is a read-off. Also remove the count from the alt text.
  - **rxgryzyajs (PSS P1 Q20, English medium).** The menu bar is printed on one line, and "Other details" is the only option missing from it. This is the same direct look-up as its t1 sibling y9aklf70m3.
  - **qnejhn3x70 (PSS P1 Q8, English medium, two keys).** The stem copies the passage's last sentence, and both keys are read off verbatim ("for the sake of friend or even for the sake of a stranger").
  - **xft82hf2nw (PSS P2 Q17, Marathi medium).** 8 of the 16 inbox rows read "Wed".
  - **xh0ghot789 (PSS P2 Q18, Marathi medium).** "Verify" in the stem matches "Online Verification" on the e MARKSHEET button. The hint ("Read the small text under each button") also points to that deciding line, so replace it.
  - **3d89z5tda8 (PUP P2 Q15, Marathi medium).** The picture shows a delighted woman receiving a gift, and "What a surprise?" is the only option that is not sad.
- **Held flags: t2 items that play easy.** Fix: set toughness 1 (out of practice).
  - PUP P1 Marathi medium:
    - 42fetbp8yt (Q16): ‘निसर्गाच्या कृपेने’ leaves only the one happy verb सुखावला.
    - 3y3t1m0j5b (Q17): न्यूजपेपर is the only non-computer word.
  - PUP P2 English section, Marathi medium:
    - c38sstpp73 (Q5): a library picture, and only option 1 mentions books.
    - hk34zap0mm (Q8): "regularly" is the only sensible habit word.
    - 94slxejmpx (Q19): a needle web, and stitch is the only sewing word.
    - d63cpemypf (Q21): a hand behind the ear, and only option 3 is about hearing.
  - PUP P2 Marathi section, English medium:
    - rdpo9pjenq (Q20): मालक-नोकर is visibly not a masculine-feminine pair.
  - PSS P2 Marathi medium:
    - 6hx8x3dfhq (Q23): slicing, salads and sifting point straight to chef.
- **Label inconsistencies (minor):** medium-hard is t3 on the ladder, but three items are medium-hard with toughness 4: w2dvr58e6f (PUP P1 Q61), ugeua9k0m2 (PUP P1 Q13, Marathi) and 949g48wrdv (PUP P1 Q22, Marathi). Set t3.
- **One notch over (t3 plays t2; minor, not held):**
  - xombtcbp86 (PUP P1 Q69): 12 edges against 8 + 6.
  - 5jagdmqk7t (PUP P2 Q3, Marathi medium): all three uses are named in one sentence. The double negative "not used for nothing" keeps it above easy.
  - owvh7grcyc (PUP P1 Q12, English medium): one look-up, with the New Delhi trap.
  - y31i8ct6bg (PSS P2 Q20, Marathi medium).
  - kehrm86l1d (PSS P1 Q18, English medium): code-mixing.
  - g5382wrjea (PSS P1 Q1, English medium).
  - jym3t5oe5r (PUP P2 Q35).
- **Closest calls that pass:**
  - br2dluqlhq (PUP P1 Q10, t3): September to April is counted inclusively, so 8. The "Seven" trap is printed.
  - 2dugfbx106 (PUP P2 Q75, t2): "inform the class teacher" is a defensible trap.
  - c769kudzty (PSS P2 Q1, t2): the idiom's meaning has to be known.
  - tn72gdb65z (PUP P1 Q18): each option has to be checked letter by letter.
- **Hard items** (piqm5jjrdk and pnoboe6rtv at t5; the figure t4 items in both P2s; the PSS Marathi grammar t4 items) play hard or medium-hard.

## 4. Explanations and text

- Every explanation agrees with its key, and every disputed explanation names both the official key and the alternative.
- jzekgpgh9s gives only the rule for 50, which is why its optionMarks fail (section 2).
- Printed translation slips, recorded only:
  - 1g6i9eqo3c (PUP P1 Q35): English "Jackfruit", Marathi पळस. The numbers decide, so the key holds.
  - na3ps3koie (PUP P1 Q40): option 2 is 21,000 in English and 21,600 in Marathi. It is a distractor in both, and the key 12,000 holds.

## 5. Hints (hint-plus-options test, including word overlap)

- **Fixer's question 2: the jym3t5oe5r hint passes.** "Picture each option in the mirror, letter by letter" restates the stem's mirror task and adds only a method. It names no symmetry rule, and with the options it does not leave only the key.
- **xh0ghot789:** the hint points to the deciding line (part of its fail in section 3). Use "Ask what each link on the page is for."
- **Minor (with the options, more than the key still survives):**
  - o2cakhmfbt (PSS P2 Q8, English medium). "‘अनुयायी’ कोणाच्या मागे जातो ते ठरवा" all but defines the antonym, though मालक still survives with the options. Prefer "प्रत्येक पर्यायाचा अर्थ सांगा आणि ‘अनुयायी’ च्या उलट अर्थाशी ताडा."
  - 6n5rxmb0h7 (PSS P2 Q10, Marathi medium). The hint names three of the four option dimensions (weight, size, height). Prefer "Compare the two objects in the picture for each quality in the options."
- Every other hint is a method pointer, or restates what the stem already names. I checked against the stem each hint that names something, including these:
  - cemvmaigjx: "sign-off" restates "at the end of the message";
  - tophobb2ge: पाऊल is in the stem;
  - pihypih2iz: "urge someone" is in the stem;
  - pur2m1f2xr: शाखामृग;
  - 85pt9bxfci: आधुनिक वाल्मिकी;
  - g5hodwrbne: antonym of बक्षीस;
  - 5jagdmqk7t: the stem asks what is not named;
  - c2w3gtectq and xft82hf2nw: method only.

## 6. Typing check against the booklet scans

I read the page images from `/private/tmp/pyq2018/work/pg/`.

| Booklet | Pages / questions checked |
|---|---|
| PUP P1 English | pages 2–4 (letter, Q1–Q2, flow chart, Q3–Q4) and page 6 (poem ‘CHILDREN’) |
| PUP P1 Marathi | page 2 (passage, Q1–Q3) |
| PUP P2 Marathi | page 2 (horse passage, Q1–Q5) |
| PSS P1 English | page 2 (Yoga news), page 5 (trees passage, Q6–Q7), pages 10, 12 and 13 (Q16–Q17, NTS Q19–Q21, inbox Q22–Q23) |
| PSS P1 Marathi | page 3 (dialogue, Q3–Q5) |

- Stems, options, option order and set stimuli match the print, with these exceptions:
  - The three missing underline marks above (fail, section 2).
  - c2w3gtectq / 5h876q60cu: the transcription and alt text state the attachment count (fail, section 3).
- The booklet's own slips are kept as printed, which is correct:
  - "tittle" (PUP P1 Q4);
  - two options numbered (3) in PSS P1 Q23;
  - "illeterate" (PSS P1 Q16).

## 7. No-solve cues

The options are printed past-paper options, so nothing is held on cues alone. There is no generator.

There are 365 undisputed single-key items. Key positions 1 to 4 are 89, 97, 93 and 86 (24 / 27 / 25 / 24%). The largest share in any paper is PSS P1 option 3, at 26 of 86 (30%, +5).

| Rule | Fires | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 162 | 49 | 30% (24–38) | +5 |
| Shortest option | 160 | 33 | 21% (15–28) | −4 |
| Length outlier | 11 | 3 | 27% (10–57) | +2 |
| Bigram medoid | 145 | 48 | 33% (26–41) | +8 |
| Stem overlap | 19 | 9 | 47% (27–68) | **+22**, n = 19 |
| Factor hub | 18 | 6 | 33% (16–56) | +8 |
| Midpoint of two others | 27 | 7 | 26% (13–45) | +1 |
| Lone round number (×10) | 27 | 4 | 15% (6–32) | −10 |
| Magnitude outlier high / low | 3 / 3 | 0 / 1 | 0% / 33% | small n |
| Near-twin pair holds key | 77 | 52 | 68% (56–77) vs 50% | **+18** |
| Numeric rank min / 2nd / 3rd / max | 119 | 33 / 31 / 40 / 15 | 28 / 26 / 34 / 13% | +3 / +1 / +9 / −12 |

- **Two rules pass the 15-point line: stem overlap (+22, n = 19) and near-twin (+18).** Both are on official printed options, so they are recorded and not held.
  - The stem-overlap hits include the verbatim look-ups that fail on level (qnejhn3x70, xh0ghot789). Those are fixed through toughness, not through the options.
- No rule rules an option out. The key takes every numeric rank; the largest value is rarest, at 13%.
- **Statement-frequency and match-list voting:** no items of those types in this batch.
- **Bounds:** no printed option is impossible on physical grounds, apart from those in the disputed items.

## 8. Validator

`node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors in each bank.
- Each bank has 2 warnings, because there is no packs/msse-4 or packs/msse-7 `pack.json` on this branch.
- There is no generator, so there is no `--check`.

## 9. Held items (19)

| ID | Paper | Verdict | Reason and fix |
|---|---|---|---|
| msse-intel:jzekgpgh9s | PSS P2 Q69 | fail (major) | optionMarks accept 48, which no rule gives. Set key_disputed. |
| msse-mr:j7udnvuz4l | PSS P2 Q17 (English medium) | fail (major) | Underline not shown, so there is no single key. Add "(अधोरेखित शब्द: बघता बघता)". |
| msse-mr:igoflxfhc2 | PUP P1 Q25 (Marathi medium) | fail (major) | Underline not shown, so भाऊ and दर are both defensible. Add the note (second ‘भाव’). |
| msse-mr:bmb0f6y4c2 | PUP P2 Q15 (English medium) | fail (major) | Underline not shown, so कारस्थान and सामना are both defensible. Add the note (first ‘डाव’). |
| msse-en:c2w3gtectq | PSS P1 Q22 (English medium) | fail (major) | t3 plays easy, and the alt text states the count. Remove the count and set t1. |
| msse-en:rxgryzyajs | PSS P1 Q20 (English medium) | fail (major) | t3 plays easy (direct look-up). Set t1. |
| msse-en:qnejhn3x70 | PSS P1 Q8 (English medium) | fail (major) | t3 plays easy (verbatim look-up). Set t1. |
| msse-en:xft82hf2nw | PSS P2 Q17 (Marathi medium) | fail (major) | t3 plays easy (8 of 16 rows "Wed"). Set t1. |
| msse-en:xh0ghot789 | PSS P2 Q18 (Marathi medium) | fail (major) | t3 plays easy (verify / Verification), and the hint points to the deciding line. Set t1 and replace the hint. |
| msse-en:3d89z5tda8 | PUP P2 Q15 (Marathi medium) | fail (major) | t3 plays easy (only non-sad option). Set t1. |
| msse-mr:42fetbp8yt | PUP P1 Q16 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-mr:3y3t1m0j5b | PUP P1 Q17 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:c38sstpp73 | PUP P2 Q5 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:hk34zap0mm | PUP P2 Q8 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:94slxejmpx | PUP P2 Q19 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:d63cpemypf | PUP P2 Q21 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-mr:rdpo9pjenq | PUP P2 Q20 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:6hx8x3dfhq | PSS P2 Q23 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:pruaz9g6bl | PSS P2 Q36 (English medium) | held by coordinator | Key departs from the MSCE row-1 rule, and `_pyq-keys` cannot be edited by agents. Excluded from the owner's approval and not a paper fail. It is also key_disputed. |

## 10. Promotion and error rates

- **Promotable now:** all 404 live items except the 19 above, which is 385 items (`held: false` in the scorecards).
  - Of these, 18 are key_disputed and 65 are t1. The platform keeps both groups out of practice.
  - That leaves 302 practice-eligible items.
- **After the proposed fixes:** the three underline items return to practice at their levels (t2, t3 and t4). The other 16 held items become t1, become disputed, or are excluded. The final served count would be 305.
- **Still `flagged` in review.status:** the 14 flagged disputed items listed in Counts. All stay out of practice, and clearing them is the coordinator's call. I made no status changes.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong key among undisputed items | 0/385 | 0% | 0–0.99% |
| Undisputed key or scoring not defensible as stored | 4/385 (jzekgpgh9s and the three underline items) | 1.04% | 0.40–2.64% |
| Official key with no single defensible answer (disputed) | 18/404 (19 with pruaz9g6bl) | 4.46% | 2.84–6.93% |
| Fail | 10/404 | 2.48% | 1.35–4.50% |
| Held | 19/404 | 4.70% | 3.03–7.23% |

## 11. Human spot check (2%)

- **Pool:** the 284 items that passed, are not held, are not key_disputed and are not t1.
- **Sample:** ceil(2% of 284) = 6 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:imnun8qud1 | PUP Paper 2 | 60 | hard t4 |
| msse-intel:6js9ddqm91 | PSS Paper 2 | 60 | medium-hard t3 |
| msse-intel:gvfa0oiava | PSS Paper 2 | 61 | medium t2 |
| msse-intel:gb6t98c0h0 | PUP Paper 2 | 49 | medium t2 |
| msse-math:fp2l3ttn6l | PSS Paper 1 | 50 | hard t4 |
| msse-math:cu5rfqlc2l | PSS Paper 1 | 31 | medium t2 |

## 12. Feedback

54 new lines in `reports/content/feedback/msse-pyq-old-2018.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 36 | 18 major: the 10 fails and the 8 held t2 items. 18 minor: 3 medium-hard/t4 labels, 6 underline-note gaps, 7 one-notch levels, 2 hints |
| solver | 18 | 10 major: jzekgpgh9s was noted but not raised; the three underline gaps were missed; the alt-text leak on c2w3gtectq was missed; five t3 easy-playing items were missed. 8 minor: easy-playing t2 items not reported. Checklist additions: confirm every "underlined" stem names its word; read alt text and transcriptions for stated answers; treat optionMarks with no rule as a key fault |

The round is not done until the 18 major author lines are closed and the changed items have had a change audit.

## Round 2: re-review after fix round 2 (2026-12-07)

- **Scope:** `origin/msse-pyq-old-2018-fix2`, head 565b1328, content commit 2f27cc22. It changes 37 entries: 36 items and the set stimulus 5h876q60cu.
- **Method:** a field-level diff of every changed entry from 61fb51ec to 2f27cc22. It covers text, levels, pack levels, hints, notes, the dispute fields and the alt text. I re-checked all 18 held items and every change, and checked the new underline note on s0qosfjv5h against the scan (pss-p2-mr page 4).
  - Keys and optionMarks are unchanged on all 36 items.
  - Every live key still equals row 1 of `content/_pyq-keys`: 404 checked, 0 mismatches.

**Verdict: PASS on all four papers (PUP P1, PUP P2, PSS P1, PSS P2).** No item is held by this review. pruaz9g6bl stays held by the coordinator. 403 live items may be promoted, and practice will serve 305.

| Item | Round-1 finding | Round-2 check | Verdict |
|---|---|---|---|
| jzekgpgh9s (PSS P2 Q69) | optionMarks accept 48, which no rule gives | `key_disputed: true`, and the key_dispute says MSCE accepts 48 with no supporting rule while the rule gives 50. The en and mr explanations say the same. Out of practice | pass |
| j7udnvuz4l, igoflxfhc2, bmb0f6y4c2 | underline not shown | each stem now ends with the bank's "(अधोरेखित शब्द: …)" line: बघता बघता, दुसरा ‘भाव’ and पहिला ‘डाव’. Each now has a single key (क्रियाविशेषण अव्यय, दर, कारस्थान), and the levels are unchanged (t4, t2, t3) | pass |
| 5h876q60cu (set alt text) | alt text stated "Six rows carry a paper-clip icon" | it now reads "some rows carry a paper-clip icon for an attachment", with no count. The "(attachment)" row tags remain as a faithful transcription of the icons, and the item they serve (c2w3gtectq) is now t1 | pass |
| c2w3gtectq, rxgryzyajs, qnejhn3x70, xft82hf2nw, xh0ghot789, 3d89z5tda8 | t3 plays easy | each is now medium t1, with the MSCE-easy note and a matching pack level. xh0ghot789's hint is now "Ask what each link on the page is for.", which is method only and does not point at the Verification text | pass |
| 42fetbp8yt, 3y3t1m0j5b, c38sstpp73, hk34zap0mm, 94slxejmpx, d63cpemypf, rdpo9pjenq, 6hx8x3dfhq | t2 plays easy | each is now t1, with the MSCE-easy note. hk34zap0mm's hint is now the method-only "Try each option in the blank and read the whole sentence for sense." | pass |
| cemvmaigjx (PSS P1 Q24) | stem says "underlined" but nothing is marked | the stem now adds "(Nothing is underlined in the booklet; the word meant is ‘HAND’.)" **This wording is acceptable.** It keeps the printed stem, tells the student honestly why nothing is marked, and names only the word the stem already quotes. It gives no meaning, so the hint-plus-options test is unaffected | pass |
| s0qosfjv5h, pur2m1f2xr, e95is5iqlx, 8vihopw4y9, wxsckr3a4b | underline note missing (minor) | notes added. The s0qosfjv5h note "It is not desirable for them" matches the underline in the booklet (pss-p2-mr page 4). The others name the only candidate word | pass |
| w2dvr58e6f, ugeua9k0m2, 949g48wrdv | medium-hard with t4 | medium-hard t3. No medium-hard t4 is left in the batch | pass |
| xombtcbp86, 5jagdmqk7t, owvh7grcyc, y31i8ct6bg, kehrm86l1d, g5382wrjea, jym3t5oe5r | t3 plays t2 | each is medium t2, with label, toughness and pack level consistent. None plays easy, because each still needs a step, an elimination or the concept | pass |
| o2cakhmfbt, 6n5rxmb0h7 | hint all but defines the answer, or names three of four dimensions | both now use the method-only hints proposed in round 1 | pass |

- **Validator:** `node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors and 2 pack.json warnings in each bank.
- **Final counts:**

| Paper | Live | Held | Promotable | Disputed / t1 / served | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 97 | 0 | 97 | 1 / 23 / 73 | PASS |
| PUP Paper 2 | 104 | 0 | 104 | 7 / 27 / 70 | PASS |
| PSS Paper 1 | 101 | 0 | 101 | 6 / 13 / 82 | PASS |
| PSS Paper 2 | 102 | 1 (pruaz9g6bl, held by the coordinator) | 101 | 5 / 16 / 80 | PASS |
| **Total** | **404** | **1** | **403** | **19 / 79 / 305** | |

- **Levels now:** medium t1: 79; medium t2: 93; medium-hard t3: 145; hard t4: 85; hard t5: 2. None is labelled easy, no labels are inconsistent, and every pack level matches its label.
- **Error rates (Wilson 95%), after round 2:**

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Fail | 0/404 | 0% | 0–0.94% |
| Held by this review | 0/404 | 0% | 0–0.94% |
| Official key with no single defensible answer or scoring (all disputed, out of practice) | 19/404 (plus pruaz9g6bl) | 4.70% | 3.03–7.23% |

- **Scorecards:** updated in place for the 36 changed items. 403 now read pass with `held: false`. pruaz9g6bl stays `held: true` (coordinator).
- **Spot check:** the round-1 sample of 6 items stands, because none of them changed.
- **Feedback:** no new lines. The 54 round-1 lines are marked fixed at 565b1328, and I agree with every one.
- **Status:** I made no status changes. The 14 flagged disputed items are unchanged, and promotion is the coordinator's call.
