# MSCE 12 Feb 2023 old-format papers: final audit

- **Date:** 2026-12-07. **Reviewer:** xp-quality-reviewer.
- **Batch:** Class 5 PUP and Class 8 PSS, Papers 1 and 2. Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2023.jsonl` on `msse-pyq-old-2023` at 9d0ad928.
- **Inputs read:**
  - Solver report `reports/content/solver/msse-pyq-old-2023-2026-12-07.md` (blind solve at d1c652af).
  - Author fix round 82de8a55: 106 of 107 feedback lines fixed. v43aloh2sp is still open with the fact-checker.
  - There is no separate fact-check report for 2023.
- **Method:** the same as the Feb 2024 audit (`2026-12-07-msse-pyq-old-2024-audit.md`).
  - I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes and note at every level, including content.en.
  - Decision rule: block an item only if it plays easy at toughness 2 or more, or is labelled two or more notches too high. A one-notch over-label is flagged but not held.

**Verdict: FAIL.** 32 of the 410 live items are held: 21 fail and 11 are held flags. The other 378 may be promoted now.

## Counts

| | Count |
|---|---|
| Lines | 440: 29 sets and 411 keyed items |
| Retired | 1 (msse-en:qyj199xl8g, a question MSCE cancelled) |
| Live | 410: 385 mcq-single and 25 mcq-multi |
| key_disputed | 18: the author's 16, plus k7wqddgubq and sgt2yjdm38. 6 of them carry optionMarks |
| Levels | medium t1: 97; medium t2: 49; medium-hard t3: 157; hard t4: 108. No item is labelled easy |
| Verdicts (live) | 348 pass, 41 flag (11 held), 21 fail |

## 1. Platform gates

origin/msse-platform at bf618e2a, `core/pyq.js`:
- `inPractice` = not reserved, not outdated, not disputed, and not below the floor.
- msse-4 and msse-7 set `practice.pyq.floor: true`, so t1 and easy items stay out of practice. `reservedYears` pins only April 2026.
- `validUntil` is null on these items, so `isOutdated` never fires.

The 97 t1 items and the 18 disputed items are therefore never served in practice. None of the 32 held items is t1 or disputed, which is why each of them would be served if promoted as it stands.

## 2. Keys

- **Blind solve:** my answers match the stored key on 395 of 410 items. Fourteen of the 15 differences are key_disputed items. The fifteenth, 6v6j7m99bg, was my error: the proverb is "कुडास कान ठेवी ध्यान", so key 0 is right.
- **Wrong keys among undisputed items:** 0 of 392.
- **Official keys that are wrong or have no correct option (3):** all three are already key_disputed and so out of practice.
  - m1zi8izwgr: four words are misspelt, not three.
  - r59qzizzqo: no option matches.
  - uge49dzgmd: no single letter completes all three words.
  - The other 15 disputed items are ambiguous or the key cannot be derived from the item. I agree with each dispute note.
- **Checks worth recording:**
  - Number rules:
    - 3ln5ilh4eh: a×b + (a−b) = 33.
    - eyct8rz438: each term adds the product of its digits.
    - 1rwwgpqvxq: groups of five, cyclic.
    - db183oqyh3: two readings give {243621, 292332}. Disputed.
    - 6zwoxgn8dq: the digital-root rule fits every term.
  - Figure counts: h6m7p058qv has 12 quadrilaterals, thjpylr0b7 has 16 faces, xm1668crgu has 55 squares.
  - Figure keys, checked by zoom and composites: xoccvcwln8 3, is34mpwipm 3, 08cpmyb19f 4, 6acz624aa8 2, fj7ev3iaw4 2 (chirality), he0n7atf3l 1, btsjxm7wq9 1.
  - oo7jho4gh1: a ream is 480 sheets in the convention the paper uses.
- **e0xvki94ns has no single answer.** The question asks for the odd pair out. Cow-Bull is the only pair with the female first, and "hen" can also be read as the female of any bird. This leaves two defensible keys, yet the item is undisputed and would be served. **Fail; set key_disputed.**

## 3. Level

- **No item is labelled easy.** The t1 marking (medium t1, out of practice) is complete for what plays easy, apart from the 15 items held below.
- **Medium-hard t3 items that play easy, two notches over (fail):**
  - msse-en:f6tcr1kbyq: can/may, decided by one word. The hint also settles it.
  - msse-en:kdr3dvxbyv: one-sentence retrieval.
  - msse-en:a4okqbqqic: the key is a near-verbatim option, and the hint points at the sentence.
  - msse-en:gz9ve7ofdk: a retrieval match-list where any one row decides.
- **Items at t2 or t3 that play easy (held flags):**
  - msse-en: vwsla6xeqe, 6bsdsp9cux, 5o5jhs6uwg, q28wd3pape, 83yyar0uje, 0nh3mfpww2, wehucg1ws8.
  - msse-math:5lb5aamuet: one multiplication, with distractors off by orders of magnitude.
  - msse-mr: sgc9lnd6pw (three synonyms and one odd word); f62cl4hp4d (the "का" marker decides).
  - msse-intel:7s84f303cq: read a Venn diagram and add, with a hint that names the regions.
  - Fix for each: set t1, or rewrite the hint where the hint is the cause.
- **One notch over (flag, not held):**
  - en: ih25tw9jpy, uh9kie8ep2, 3fn6ax9za5, 7wpw6aeg46, 6uql69g8p0, h9gpuhbf8z, nwlbhe6g6s, k5arvljes8, qysv4do99a, corws8m7v3, mw002wgr15, v7y0ayvmzj (also has a strong hint), mbx60c9dwr (hard that plays medium-hard).
  - math: gztkalgq9g, 7th010bzoy, 5gr27hro1x, b4yaheo2dy, f3e9rhae54, drdvl0e22i, 3u95ph1cck.

## 4. Explanations

- The EN and MR explanations agree with the key on every item. The MR versions are shorter but consistent; I read i9iq0rrpoo, 7npaex9nna, eyct8rz438, pk0t1i9qth, 9kw3ywn4mj, 1ji4yjvqrg and jxsebagg8n side by side.
- msse-mr items and Marathi-only intel items keep their Marathi text in `content.en`, following the single-language precedent.
- Minor flags:
  - nz8f326bk8: the explanation should say that the grid also holds SEW and CUT.
  - jqbsoilog4: the explanation places ॲ before ए, but the notes place it before ओ. See section 6.

## 5. Hints (hint-plus-options test, including word overlap)

16 hint giveaways at t≥2, all fails:

| ID | Why it gives the answer away |
|---|---|
| msse-en:7uni9qv03d | glosses "in its place" as "instead of" (rewritten in 82de8a55) |
| msse-en:66obwy0zcc | first-sound a/an hint (same pattern as mjrp38lmeh, 2024) |
| msse-en:m1ekxhylhw | first-sound a/an hint |
| msse-en:e1fllhd4w3 | lists the three spots where the errors sit |
| msse-en:czuqixvfm7 | "expand each short word" points at Its |
| msse-en:tlultfr9ft | quotes the lead-in to the answer sentence |
| msse-intel:3ln5ilh4eh | names both operations of the rule |
| msse-intel:7npaex9nna | names the squaring |
| msse-intel:mwvf81nlyc | "who builds each home" is the relation |
| msse-intel:4aevz69jpj | states the word-formation rule (rewritten in 82de8a55 and still decisive) |
| msse-math:m1vmigdszo | says the legs are the altitudes |
| msse-math:f9k4jv6ozo | translates "quarter to nine" |
| msse-math:kufpk79s03 | "still a cuboid" |
| msse-mr:ok9dnlbwwz | gives both steps |
| msse-mr:4ytaym7l6b | word overlap: भरून in the hint, भरीव in the key |
| msse-mr:acndi0fqjh | "which emotion" presupposes the exclamation mark |

Also, as noted in section 3, the hints on f6tcr1kbyq, a4okqbqqic, 83yyar0uje, f62cl4hp4d, wehucg1ws8 and 7s84f303cq push those already easy-playing items further.

Minor flags, not held:
- xcf9l67of4 and 6srs47d1xj: strong hints, but not decisive with the options.
- vsdcald0vw: the hint misleads, since सरदार splits as सर + दार.

## 6. Author's open points

- **e0xvki94ns:** yes, it should be key_disputed (section 2). Held.
- **jqbsoilog4:** pass with a minor flag. The key holds whether ॲ sits after ए or after ओ; it fails only if ॲ is put at the end. Align the explanation with the notes. A fact-checker line asks for the 2009 Marathi varnamala GR citation. It should not be key_disputed.
- **hwc4kxn2o0 and 0a46tr462w:** pass. Each key rests on two sources: the MSCE final key and the solver's check of the Balbharati contents. The coordinator may clear the import "flagged" status. A fact-checker line asks for confirmation of the distractor author facts.
- **v43aloh2sp:** stays with the fact-checker. It is undisputed and passes my blind solve; I am not holding it.
- **6zwoxgn8dq:** its note ("rule not established") is stale, because the digital-root rule fits. Minor; the import flag may be cleared.

## 7. Figures

- The figure keys are confirmed (section 2).
- Alt-text leaks:
  - 9ntu9839dv: the alt text states the analogy rule.
  - tl0qaqe70y: the alt text narrows the answer to 3 or 4.
  - Both are minor flags. Screen-reader users would get a cue, but sighted play is unaffected.
- The t1 alt texts that imply the answer (klao4wnqfg, pw0y638mv9, 8fqto0473k) do no harm, because those items stay out of practice.

## 8. No-solve cues

These options are printed past-paper options, so the cue rates are a warning about the papers, not an authoring fault. Nothing is held on cues alone.

385 mcq-single items. Key position: 0: 82, 1: 101, 2: 98, 3: 98, close to balanced.

| Rule | Hits | Accuracy | vs guess |
|---|---|---|---|
| Longest option | – | – | +0.4 |
| Shortest option | – | – | −8.1 |
| Length outlier | – | – | +1.5 |
| Word-consensus medoid | 41 | 43.9% (CI 30–59) | **+18.9** |
| Factor hub (×2, ×3, ×4, ×5, ×10) | 16 | 6.2% | **−18.8** (nearly always rules an option out) |
| Midpoint / even spacing | 20 | – | +10.0 |
| Lone whole number | 2 | 100% | tiny sample |
| Lone multiple of 10 | – | – | −8.3 |
| Near-twin pair holds key | – | 58.7% vs 50% | +8.7 |
| Numeric rank: min / 2nd / 3rd / max | – | – | −7.5 / +9.0 / +9.0 / −10.6 |
| Stem overlap | – | – | −1.9 |

25 mcq-multi items. Key sets: {0,1}: 8, {0,2}: 4, {0,3}: 4, {1,2}: 4, {1,3}: 4, {2,3}: 1. The two longest options overlap the key by 1.2 options per item, against 1.0 for a guess.

The medoid and factor-hub rates pass the 15-point line. They come from the printed MSCE options, which cannot be changed in a previous-year bank. The 41 medoid hits are spread across banks and papers, and no single item is decided by a cue alone once the stem is read.

## 9. Validator

`node tools/validate-content.js msse-{mr,en,math,intel} --strict --sweep` reports 0 errors in each bank. Each bank has 2 warnings, because `packs/msse-4` and `packs/msse-7` have no `pack.json` on this branch, so levels were checked against the default ladder. There is no generator, so there is no `--check`.

## 10. Held items (32)

| ID | Verdict | Reason |
|---|---|---|
| msse-intel:e0xvki94ns | fail (critical) | two defensible keys; set key_disputed |
| 16 hint IDs in section 5 | fail (major) | hint giveaway |
| msse-en: f6tcr1kbyq, kdr3dvxbyv, a4okqbqqic, gz9ve7ofdk | fail (major) | t3 that plays easy (two notches) |
| msse-en: vwsla6xeqe, 6bsdsp9cux, 5o5jhs6uwg, q28wd3pape, 83yyar0uje, 0nh3mfpww2, wehucg1ws8 | flag, held | plays easy at t≥2 |
| msse-math:5lb5aamuet; msse-mr: sgc9lnd6pw, f62cl4hp4d; msse-intel:7s84f303cq | flag, held | plays easy at t≥2 |

The per-item reasons are in `2026-12-07-msse-pyq-old-2023-audit.scorecards.jsonl`.

## 11. Promotion and error rates

- **Promotable now:** all 410 non-retired items except the 32 held, which is 378 items. Of these, 18 are key_disputed and 97 are t1; the platform keeps both groups out of practice. That leaves 263 practice-eligible items.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong official key | 3/410 | 0.73% | 0.25–2.13% |
| Wrong key among undisputed items | 0/392 | 0.00% | 0.00–0.97% |
| Fail | 21/410 | 5.12% | 3.37–7.70% |
| Held | 32/410 | 7.80% | 5.58–10.81% |

## 12. Human spot check (2%)

- **Pool:** 233 items that passed, are not held, not key_disputed and not t1.
- **Sample:** ceil(2% of 233) = 5 items, drawn with seed 20261207 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-intel:9dx202nfwk | Paper 2 | 57 | hard t4 |
| msse-intel:cgqtc2qf2k | Paper 2 | 31 | medium-hard t3 |
| msse-intel:edzot0m7un | Paper 2 | 63 | medium-hard t3 |
| msse-mr:71wz7pazwh | Paper 2 | 24 | medium-hard t3 |
| msse-mr:gg7w5c3k0s | Paper 1 | 3 | medium-hard t3 |

## 13. Feedback

97 new lines in `reports/content/feedback/msse-pyq-old-2023.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 60 | 21 fails (1 critical, 20 major), 11 held flags (major), 28 minor |
| fact-checker | 3 | jqbsoilog4 citation; hwc4kxn2o0 and 0a46tr462w distractor facts |
| solver | 34 | see below |

The 34 solver lines:
- 21 missed hint giveaways. These hints have not changed since d32f2e69, so they were present when the solver ran.
- 13 missed easy-playing levels.

Three hint problems were introduced by the 82de8a55 rewrite, so they go to the author only, not the solver: 7uni9qv03d, 4aevz69jpj and wehucg1ws8.

The round is not done until the open critical line (1, author) and major lines (31 to the author, 34 to the solver) are closed, and the changed items have had a change audit.

---

## Re-review, round 2 (4c64d87a; content fixes in d75461c6)

**Verdict: FAIL.** 3 items are still held; the other 407 live items may be promoted now.

### Scope

- **Items checked:** 63. These are every item changed since 9d0ad928, and they include all 32 round-1 holds.
- **Keys, options and stems:** none changed.
- **What did change:** the fixes were limited to hints, levels, notes, one explanation, two alt texts, one dispute flag and two review-status clears.
- **Validator:** `--strict --sweep` gives 0 errors in all four banks (the same 2 pack.json warnings as before).
- **Feedback lines from round 1:** all 60 author lines are marked fixed. The 34 solver lines stay open for the solver's checklist.

### Round-1 holds (32)

29 holds are cleared. 3 are still held, for a new reason.

| Group | Outcome |
|---|---|
| e0xvki94ns | Now key_disputed, with a dispute note and an explanation that gives both readings. Cleared. |
| 4 t3 items that played easy (f6tcr1kbyq, kdr3dvxbyv, a4okqbqqic, gz9ve7ofdk) | Now medium t1. Hints rewritten. Cleared. |
| 11 held flags | All now t1, with hints rewritten where they were the cause. Cleared. |
| 16 hint giveaways | All 16 hints are rewritten as method pointers, and each passes the hint-plus-options test, including word overlap (भरून is gone from 4ytaym7l6b). 13 cleared; 3 still held (below). |

### Still held (3), all at medium t2

These are my own round-1 misses: in round 1 I judged only their hints.

| ID | Why it plays easy |
|---|---|
| msse-en:7uni9qv03d | Two options are the same phrase, "inspite of" (the second is labelled "repeated as printed"), so neither can be the single key. That leaves "at" against "instead of": one obvious choice. |
| msse-en:66obwy0zcc | Choosing "an" before "ardent" is a one-word decision. |
| msse-en:m1ekxhylhw | Choosing "a" for "one rupee note" is a one-word a/an decision. The 2024 precedent, mjrp38lmeh ("a European"), is at t1. |

The fix for each is toughness 1. I've added three open author lines (major).

### Other changed items

- **One-notch over-labels:** all 20 have been lowered one notch.
  - en: ih25tw9jpy, uh9kie8ep2, 3fn6ax9za5, 7wpw6aeg46, 6uql69g8p0, h9gpuhbf8z, nwlbhe6g6s, k5arvljes8, qysv4do99a, corws8m7v3, mw002wgr15, v7y0ayvmzj (hint also rewritten).
  - mbx60c9dwr is now medium-hard t3.
  - math: gztkalgq9g, 7th010bzoy, 5gr27hro1x, b4yaheo2dy, f3e9rhae54, drdvl0e22i, 3u95ph1cck.
  - Pass.
- **Hints:**
  - xcf9l67of4 and 6srs47d1xj: now method pointers. Pass.
  - vsdcald0vw: no longer suggests a split. Pass.
  - 4elojvoyw2: Marathi hint reworded only. Pass.
- **Explanation:** nz8f326bk8 now explains why SEW and CUT do not count. Pass.
- **Alt text:**
  - 9ntu9839dv now describes the quarters without stating the rule.
  - tl0qaqe70y now says only "four orientations".
  - Pass.
- **jqbsoilog4:** the explanation and notes now agree (ॲ after ऋ and before ए and ओ). The notes say the 2009 GR could not be found online. The key holds; the fact-checker line stays open and does not block. Pass.
- **6zwoxgn8dq:** the note now records the digital-root rule. Pass. Its review status is still `flagged`; clearing it is for the coordinator.
- **hwc4kxn2o0 and 0a46tr462w:** the import flag is cleared (now draft). Pass.

### Promotion and error rates

- **Promotable now:** all 410 non-retired items except msse-en:7uni9qv03d, msse-en:66obwy0zcc and msse-en:m1ekxhylhw, which is 407 items.
  - Of these, 19 are key_disputed and 112 are t1; the platform keeps both groups out of practice.
  - That leaves 276 practice-eligible items (279 once the 3 held items are set to t1).
- **Still `flagged` in review.status:** v43aloh2sp (fact-checker), m1zi8izwgr, wbm8q4h3j9, vcorwvmuc8, sgt2yjdm38, 6zwoxgn8dq, k7wqddgubq, uge49dzgmd and a5hmu47n0d. Clearing these is the coordinator's call. All are undisputed-key passes or disputed items.
- **Error rates** (Wilson 95%):

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong official key | 3/410 (unchanged, all disputed) | 0.73% | 0.25–2.13% |
| Wrong key among undisputed items | 0/391 | 0% | 0–0.98% |
| Held in this round | 3/63 | 4.8% | 1.6–13.1% |
| Held across the batch | 3/410 | 0.73% | 0.25–2.13% |

### Spot check, round 2 (2%)

- **Pool:** the 44 changed items that passed and are not t1 or disputed.
- **Sample:** seed 20261207 gives ceil(2% of 44) = 1 item, msse-en:mbx60c9dwr, now medium-hard t3.
- The round-1 sample still stands: msse-intel:9dx202nfwk, msse-intel:cgqtc2qf2k, msse-intel:edzot0m7un, msse-mr:71wz7pazwh and msse-mr:gg7w5c3k0s.

The round-2 scorecards are 63 lines appended to the scorecards file, each marked `"round": 2`.
