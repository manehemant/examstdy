# MSSE old-format 2024 PYQ (PUP Class 5, PSS Class 8, Papers 1-2): final quality audit

Date: 2026-12-07. Reviewer: xp-quality-reviewer. Branch reviewed: `msse-pyq-old-2024` at 38368768 (author fixes c34f04d7; blind solve on msse-pyq-old-solve-2024 at a9cc1bbe).
Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2024.jsonl`: 27 sets and 414 items (392 mcq-single, 22 mcq-multi). 5 are retired by MSCE cancellation, leaving 409 live.
Inputs read: content/PIPELINE.md, content/SCHEMA.md, the solver report (reports/content/solver/msse-pyq-old-2024-2026-12-07.md), the 84 feedback lines (81 fixed, 3 open by coordinator decision), the Feb 2026 audit (method), and origin/msse-platform core/pyq.js and scoring.js (bf618e2a).

## Verdict: FAIL for the batch as a whole; 390 items may be promoted now

The keys are sound:
- 1 official key is logically wrong (0sujskosll, inference B does not follow). It is already key_disputed, so it stays out of practice and is scored by the official key in the full paper.
- No undisputed key is wrong.

19 items are held:
- 7 fail: hint giveaways at toughness 2 or above, plus one two-notch over-label that plays easy.
- 12 are blocking flags: items that play easy at toughness 2 and would be served in practice.

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key (all live) | 1 / 409 | 0.24% | 0.04-1.37% |
| Wrong key among undisputed items | 0 / 395 | 0.0% | 0.00-0.96% |
| Fail (blocking defect) | 7 / 409 | 1.7% | 0.83-3.49% |
| Held (fail or blocking flag) | 19 / 409 | 4.6% | 2.99-7.14% |

Scorecard verdicts across all 414 items: 372 pass (5 of them retired), 35 flag (16 of them held, 19 non-blocking), 7 fail.

Of the 390 promotable items:
- 148 are full paper only: 14 key_disputed and 134 at toughness 1. The platform keeps them out of practice.
- 242 can be served in practice.

## 1. Platform gates

The gates on origin/msse-platform (bf618e2a) work for this batch:
- `pinned()` is now exam-scoped (3f6b2998), so the 2026 pin on "MSCE UPS Class 7" does not catch 2024 PUP/PSS items.
- `belowFloor` drops toughness 1, `isDisputed` drops key_disputed, and `inPractice` combines them.
- optionMarks scoring (pyq.js `schemeFor`, scoring.js) gives full marks to any option at the maximum. The three open key-order swaps (8r59v9lsv8, f4lxzizqe2, ac7vskilgs) therefore score correctly, as the coordinator stated.
- `linkPayload` in build-content.js excludes key_disputed and optionMarks items from ad links.

## 2. Keys (blind, from a keyless copy)

Method:
- I stripped these fields at every level, including content.en and content.mr: key, explanation, why, hint, answer, correct, solution, note(s), key_note, key_dispute, key_disputed, optionMarks, factCheck, review, revisions, provenance, difficulty, packs, tr and irt.
- I solved all 409 live items. Figure items were solved from crops and zoom composites, plus a similarity script for the mirror, water and exact-copy items (I checked these visually, because line thickness misleads pixel scores). Counting and numeric items used scripts. A brute-force rule search covered the code items.

Result: every difference from the official key is accounted for.
- Disputed or import-flagged as the author marked them: tyuu8xucty, k3ja5s9gwx, 6pdp6sp9kf, i2zpkrppdq, xe5mjor8r7, 0sujskosll, trcx11cfzr, oo6f1ubkem, yoof79vxhg, ccxqhk1xr2, nykyn412n6, incxvkr6eq, md3cchnhcs, kvwpy085nt. I agree with each key_dispute text.
  - 0sujskosll: the official key is logically wrong; the correct answer is "A is correct, B is incorrect".
  - trcx11cfzr: figure 4 also fails a whole-figure rotation check, but figure 3 is the only odd one under the outer-sign rule.
- Accepted through optionMarks (MSCE final key): ac7vskilgs, f4lxzizqe2, 8r59v9lsv8, 08u845wz5a, ljbdbhjx8g.
- One slip of my own: xao2ayt1fi. A clause joined by पण takes अर्धविराम, so the official key stands.
- Rules confirmed on harder items:
  - smvqns3sdf: a·c + b·d = 52.
  - lxvyg60te9: sum of squares minus sum = 224.
  - j6d3lj3uzh: 26 triangles.
  - 7fei4g1xsm: 33 quadrilaterals.
  - okn7m7639v: 11 triangles.
  - 5x8n16eq4o: door faces North.
  - zcjwgrcqe8: 35. 42 (digit sum + 1) is a weaker second reading; flagged, not held.

The mcq-multi items (22, all two-key) match exactly. The import-flagged five (k3ja5s9gwx, 6pdp6sp9kf, i2zpkrppdq, xe5mjor8r7, 0sujskosll) are all key_disputed with a key_dispute line. That resolution is adequate, and the coordinator may clear their import flags.

## 3. Level and toughness-1 marking

No item is labelled easy. Labels: 102 hard, 174 medium, 138 medium-hard. Toughness: t1 134, t2 40, t3 138, t4 93, t5 9.

The toughness-1 marking is good but **incomplete**. These items play easy at toughness 2-3, so they would be served in practice. All are held:
- msse-math: yst8iichvq (one 30% step), tmsbrja2uo (one definition, labelled medium-hard t3).
- msse-intel: guorqpc8i2 and rb60t3hxca (read and add labelled Venn regions; sister d96pfejp2z is already t1), ml3tk7s0p7, lydg3f1lqj.
- msse-en: 1qypvq41rh, eh57jk2p1f, sdvjnouk9q, pzwbpgp2qp, fdp8tr9o5m, wgl1j4gdij, b3kh5jnay6, ifir252mer, 7va30z1bib, wl3tgdjuwy, mjrp38lmeh (one-rule item labelled medium-hard t3).

**Decision rule (differs from the Feb 2026 round):**
- Blocking: an item that plays easy at toughness 2 or above, or one labelled two or more notches too high.
- Non-blocking flag: a one-notch over-label within the served band (medium-hard playing medium, hard playing medium-hard). Such an item does not serve an easy question, which is what the owner's 2026-11-20 rule forbids.

The Feb 2026 audit held every level mismatch. This round holds only the ones that would put easy play in front of a student. The 13 one-notch flags go to the author as minor lines:
- msse-math: 4k3kxiyyjb, o8yyrs8fya, kwjmncwlv9, iuyznlwcp4, l8gyvr6o4i, wtzeckd07g, t9e5tahz31, hw4pdft0za;
- msse-en: nsb8f5aaod, 1n9pross4s, tm8952qwg3, yhnea43ye4 (borderline easy at t2);
- msse-mr: 0kexjlpeo2.

Several items are marked toughness 1 when they could be t2, for example the EN passage-lookup items. That over-marking is harmless and not flagged. il70z9v404 (the picture says "Happy Children's Day") is correctly at t1.

## 4. Explanations (EN and MR) and text

All explanations agree with the keys. Numbered statements, pair references, MathJax and units are right. The Marathi-medium-only items that carry Marathi in content.en follow the documented single-language precedent. Minor, non-blocking notes:
- a0y3jwj82v: the EN and MR explanations call ∠OFE = ∠RGC "alternate" (व्युत्क्रम) angles. They are corresponding angles.
- ept4sugn09 (t1): the explanation concedes that later differences break the pattern. That is fine for the full paper.
- rpuse32q31: the EN "difference" wording is loose, but only E - R works.
- 1qypvq41rh: option 1 (no "that") is also grammatical English. The key rests on the textbook convention; the item is held for level anyway.
- Unverified facts that rest on MSCE's key (for the fact-checker): iq3nkckwkj (आनंदाची बाग), r2rstb7o2s (चंदनाच्या संगे), ebg7r1or25 (वि. म. कुलकर्णी). pvxqa96of5 (पाटपाणी as जोडशब्द) is debatable; I accept the official key.
- Key-order swaps left open by coordinator decision: 8r59v9lsv8, f4lxzizqe2, ac7vskilgs. They score through optionMarks and are not blockers.

## 5. Hints (hint-plus-options test, including word overlap)

The 173 rewritten hints are mostly sound: method-first, not answer-naming. These fail:
- 60dyzymece (mr PSS P1 Q22, hard t4): "a single word like ‘न’ can reverse a meaning" points at the only option containing न, which settles one of the two keys. This hint was introduced in the c34f04d7 rewrite.
- ac7vskilgs (hard t4): "Compare each denominator with 1 + 2 + ... up to the numerator" is the odd-one-out rule itself; with the options it leaves only 8/30.
- ml3tk7s0p7: "opposites; the word class must match" settles उष्ण over its near-twin उष्णता.
- ifir252mer: "Find the helping verb" leaves only "aren't".
- mjrp38lmeh: "Say European aloud and listen to the first sound" leaves only "a".
- 1qypvq41rh: see section 6.
- Strong but not alone decisive, held with their level fix: guorqpc8i2 and rb60t3hxca (each hint names the exact Venn regions to add) and eh57jk2p1f (restates the definition).

## 6. The author's three method-as-rule doubts

- **4lotxfby72** (Simple Future, t1): pass. "Simple future = helping verb + base form" does not decide, because "will get" and "is get" both fit that pattern on the surface. The item is at t1, so it is full paper only.
- **1qypvq41rh** (indirect speech, medium t2): hold. "After a past reporting verb, change the tense back" removes both "are" options and leaves only the "that" / no-"that" choice. The item is one rule deep and plays easy; set it to toughness 1.
- **h0qcq7ev6x** (symbol code, hard t4): pass. "Turn every symbol into its number first; the small ▽ written as a power is 2" is method only. Decoding and evaluating the expression is still the whole task, and no option is eliminated by the hint.

## 7. Figure descriptions and Venn regions

- rb60t3hxca (PUP intel Q39): the alt matches the figure (Dance only 17, Music only 14, Drama only 15, D∩M 12, D∩Dr 13, M∩Dr 8, all 26). At least two activities = 12 + 13 + 8 + 26 = 59, which is the key.
- y8ujyv1g97 (PSS intel set stimulus for Q32/Q33): the alt matches the figure (aeroplane only 17, A∩B only 4, all 9, A∩R only 5, R∩B only 11, bus only 27, railway only 21). Q32 = 13 and Q33 = 32 are both confirmed. The image is cropped at the square's top edge. That is a minor flag (re-crop) and does not change any count.
- No alt text leaks an answer: I checked the figure-option items, the counting figures and the cube nets.

## 8. No-solve cues (387 live single-key items, 22 multi)

Key position (single key, no optionMarks): 1: 89, 2: 94, 3: 100, 4: 96. This is balanced.

| Rule | Hits | Hit rate | Accuracy | Guess | Lift |
|---|---|---|---|---|---|
| Longest option | 189 | 48.8% | 28.0% | 25.5% | +2.5 |
| Length outlier (≥1.5×) | 39 | 10.1% | 43.6% | 26.3% | **+17.3** |
| Shortest option | 164 | 42.4% | 21.3% | 25.2% | -3.8 |
| Stem word overlap | 23 | 5.9% | 26.1% | 25.0% | +1.1 |
| Word-consensus medoid | 14 | 3.6% | 35.7% | 25.0% | +10.7 |
| Numeric min | 86 | 22.2% | 17.4% | 27.0% | -9.6 |
| Numeric 2nd | 86 | 22.2% | 34.9% | 27.0% | +7.8 |
| Numeric 3rd | 86 | 22.2% | 32.6% | 27.0% | +5.5 |
| Numeric max | 86 | 22.2% | 23.3% | 27.0% | -3.8 |
| Factor hub (×2, 3, 4, 5, 10) | 13 | 3.4% | 15.4% | 25.0% | -9.6 |
| Midpoint | 29 | 7.5% | 44.8% | 28.4% | **+16.4** |
| Lone multiple of 10 | 25 | 6.5% | 44.0% | 29.0% | **+15.0** |
| Near-twin pair holds key | 86 | 22.2% | 58.1% | 50.0% | +8.1 |

Multi-key sets: {2,3} 5, {2,4} 6, {3,4} 3, {1,4} 4, {1,3} 1, {1,2} 3. Longest-two overlap is 1.0 per item, which is the same as guessing.

Three rules reach the 15-point line: length outlier, midpoint and lone multiple of 10. Each rests on a small sample (25-39 hits, with Wilson lower bounds near 29-31%), and no rule rules an option out at near zero. These are printed past-paper options that cannot be edited, so for pyq items this is a warning, not a fault: no generator or author action is possible. The options are shown exactly as MSCE printed them.

## 9. Validator

`node tools/validate-content.js msse-{mr,en,math,intel} --strict --sweep`: 0 errors in each bank. There are 2 warnings each: packs/msse-4 and msse-7 pack.json are not on this branch (they live on msse-platform), so levels were checked against the default ladder. The sweep found no duplicates or leaks. There is no generator in this batch, so there is no `--check`.

## 10. Held items (19)

| ID | Verdict | Reason |
|---|---|---|
| msse-mr:60dyzymece | fail | hint giveaway (न) |
| msse-intel:ac7vskilgs | fail | hint states the odd-one-out rule |
| msse-intel:ml3tk7s0p7 | fail | hint settles near-twin; plays easy |
| msse-en:1qypvq41rh | fail | hint settles tense; plays easy |
| msse-en:ifir252mer | fail | hint leaves only the key; plays easy |
| msse-en:mjrp38lmeh | fail | hint leaves only the key; two notches over |
| msse-math:tmsbrja2uo | fail | one definition at medium-hard t3 |
| msse-math:yst8iichvq | flag (held) | one step at t2 |
| msse-intel:guorqpc8i2 | flag (held) | Venn read-and-add at t2; region-naming hint |
| msse-intel:rb60t3hxca | flag (held) | Venn read-and-add at t2; region-naming hint |
| msse-intel:lydg3f1lqj | flag (held) | one visible marker at t2 |
| msse-en:eh57jk2p1f | flag (held) | count three obvious imperatives at t2 |
| msse-en:sdvjnouk9q | flag (held) | plays easy at t2 |
| msse-en:pzwbpgp2qp | flag (held) | one addition at t2 |
| msse-en:fdp8tr9o5m | flag (held) | one-word synonyms at t2 |
| msse-en:wgl1j4gdij | flag (held) | one grammatical option at t2 |
| msse-en:b3kh5jnay6 | flag (held) | one marker decides at t2 |
| msse-en:7va30z1bib | flag (held) | one marker at t2 |
| msse-en:wl3tgdjuwy | flag (held) | one easy match row decides at t2 |

The fix for most is a one-field change: toughness 1, or a hint rewrite.

## 11. Promotion

May be promoted now: all 409 non-retired items except the 19 above, which is 390. Of these:
- 148 are full paper only (14 key_disputed, 134 at toughness 1);
- 242 are practice-eligible.

The coordinator may clear the import flag on k3ja5s9gwx, 6pdp6sp9kf, i2zpkrppdq, xe5mjor8r7 and 0sujskosll, since all are key_disputed.

## 12. Owner spot check (2%, seed 20261207)

Pool: 220 items that passed, are not key_disputed and are not at toughness 1. Sample (5):
- msse-intel:5wopedazoj
- msse-intel:96g7hipirw
- msse-intel:chwrvg5gm3
- msse-mr:bg6tkki0kv
- msse-mr:p4yfyc26qj

## 13. Feedback

43 new lines in reports/content/feedback/msse-pyq-old-2024.jsonl:
- 19 major lines to the author, one per held item;
- 22 minor lines to the author: level one-notch, wording, unverified facts and the figure crop;
- 2 lines to the solver: missed hint giveaways (ac7vskilgs, ml3tk7s0p7, ifir252mer, the Venn region hints) and missed easy-playing t2/t3 items.

The three key-order lines stay open as coordinator decisions.

---

## Re-review (round 2): msse-pyq-old-2024 at 2ca02698 (content fixes 78dc2d74)

Scope:
- the 19 held items;
- every item changed since 38368768. A field-level diff of all eight files shows 41 changed items, plus the re-cropped PSS Venn image.

I re-checked the keys of every changed item; no key, stem or option text changed. I re-ran the hint-plus-options test on every new hint. 41 round-2 scorecard lines (`"round": 2`) are appended to the scorecards file.

### Verdict: PASS. Nothing is held; all 409 non-retired items may be promoted

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key (all live) | 1 / 409 | 0.24% | 0.04-1.37% |
| Wrong key among undisputed items | 0 / 394 | 0.0% | 0.00-0.97% |
| Fail (blocking defect) | 0 / 409 | 0.0% | 0.00-0.93% |
| Held | 0 / 409 | 0.0% | 0.00-0.93% |

The one wrong official key is 0sujskosll, which is key_disputed.

Practice gates after this round:
- 166 items are full paper only: 15 key_disputed (now including 1qypvq41rh) and 151 at toughness 1.
- 243 can be served in practice.
- 5 are retired.

### The 19 held items

- **Hint giveaways, now fixed:**
  - 60dyzymece: the new hint asks the student to state each meaning and compare it word for word, so it no longer points at न. It passes at hard t4.
  - ac7vskilgs: the new hint is "look for a link between numerator and denominator", which leaves the rule to be found. It passes. The key-order swap stays open by your decision and scores through optionMarks.
- **Now at toughness 1, with neutral or method-only hints where the hint was the problem.** All are full paper only:
  - ml3tk7s0p7, ifir252mer, mjrp38lmeh (relabelled medium t1), tmsbrja2uo (relabelled medium t1), yst8iichvq;
  - guorqpc8i2 and rb60t3hxca (their hints no longer name the regions);
  - lydg3f1lqj, eh57jk2p1f, sdvjnouk9q, pzwbpgp2qp, fdp8tr9o5m, wgl1j4gdij, b3kh5jnay6, 7va30z1bib, wl3tgdjuwy.
- **1qypvq41rh:** key_disputed, with a key_dispute line naming the two grammatical options, and toughness 1. The explanation states the "that" convention. Full paper only.

### Other changed items

- **The 13 one-notch flags were relabelled as asked.** Each still needs more than one step at its new level, so none now plays easy:
  - math: 4k3kxiyyjb, o8yyrs8fya, kwjmncwlv9, iuyznlwcp4, l8gyvr6o4i, wtzeckd07g;
  - math, hard to medium-hard t3: t9e5tahz31, hw4pdft0za;
  - en: nsb8f5aaod, 1n9pross4s, tm8952qwg3, yhnea43ye4 (now t1);
  - mr: 0kexjlpeo2.
  - packs.msse-4/msse-7 levels follow the new labels.
- **Import flags cleared** on k3ja5s9gwx, 6pdp6sp9kf, i2zpkrppdq, xe5mjor8r7 and 0sujskosll. Each is now draft, key_disputed, with a review.log entry. This is correct.
- **Wording fixes:**
  - a0y3jwj82v: the explanation now says corresponding angles (EN; MR संगत कोन), then vertically opposite. Correct.
  - rpuse32q31: "difference" is now defined as the letters between.
  - pvxqa96of5: the explanation now notes the पाटपाणी reading and keeps the official key.
- **zcjwgrcqe8:** the new note on 42 is muddled ("digit sum + 1 = 4 and 2"). It still concludes 35, and the stated rule is right. This is a cosmetic flag only and does not block.
- **y8ujyv1g97 (PSS Venn set image):** re-cropped. The square's top edge is now visible, and the alt (17, 4, 9, 5, 11, 27, 21) still matches.

### Still open (non-blocking)

- iq3nkckwkj, r2rstb7o2s, ebg7r1or25: these facts rest on MSCE's key. They are with the fact-checker.
- The two solver lines (checklist improvements).
- The three key-order swaps (8r59v9lsv8, f4lxzizqe2, ac7vskilgs): open by coordinator decision.

### Checks

- Validator: `node tools/validate-content.js msse-{mr,en,math,intel} --strict --sweep` at 2ca02698 gives 0 errors in each bank. The only warnings are the usual packs/msse-4 and msse-7 pack.json absence on this branch.
- No-solve cues: unchanged, because no option text changed (see section 8). The table stands as a printed-paper warning.
- Owner spot check: the sample from section 12 stands (seed 20261207). None of its five items changed in this round.

### Promotion

All 409 non-retired items may be promoted:
- 243 practice-eligible;
- 166 full paper only (15 key_disputed, 151 at toughness 1).
