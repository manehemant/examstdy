# msse-fix-touchups-1: quality review

- **Reviewer:** xp-quality-reviewer (strict final audit), 2026-12-10.
- **Tree:** `.claude/worktrees/touchups`, branch `msse-fix-touchups-1` @ 8387761f. Base: `origin/deploy-scholar-r24` (production 5358c074).
- **Read:** the author report, the solve report, the feedback file, and the batch 10–12 alt reviews (batch 12 §7 and line 4 are the source of the habjtw237l and "हातो" notes).
- **Scope:** 8 items. Seven were flagged to draft by this batch. bx7q7zmoki stays `flagged` for its import key hold and is **not promotable here**.

## Method

1. **Field-level diff** (a read-only script over `git show` of both revisions, every line of the 4 touched files):
   - Only the 8 batch items changed. No other line in the four files differs.
   - The fields changed are exactly those listed in the author report: the named text, `rev`, `content.mr.tr.rev`, `review.status` and `notes`.
   - `review.log` and `revisions` are **pure appends**: the old arrays are byte-identical prefixes.
   - Stems, options, keys, `fixedOrder`, hints, levels, toughness, provenance, `key_dispute` and `tr.status` are unchanged.
2. **Figures viewed:**
   - `img/pse-2026-p2-both-q74.png`
   - `img/pup-2023-p2-both-q57.png`
   - `img/ups-2026-p2-both-q48.png`
3. **Keys re-solved** from the figures, with no key in view (all are `fixedOrder` PYQ items; order kept).
4. **Stems checked:** all five 2022 stems were grepped for "हातो".
5. **Note form:** compared with g0jjklhk9b (`pup-pyq-2022.jsonl` line 48) and the pss-2022 note.
6. **Cue check:** alt clause lengths were computed by script. Hint fields are unchanged.
7. **Validator:** `node tools/validate-content.js msse-intel --strict --base origin/production` gave **0 errors, 1 warning**. The warning is the known `pyq-accept` on pruaz9g6bl (pss-2018), outside this batch. Counts: 1224 items (1166 approved, 7 draft, 31 flagged, 20 retired).
8. **Generators:** none. These are all PYQ items, so a seed sweep does not apply.

## Per item

### habjtw237l (PSE 2026 Q74, water image, key (1), medium-hard t3): PASS

- **Key:** a water image keeps left and right and swaps top and bottom. Only (1) has the pointed end at the bottom, the black band near the top, and a white strip between the band and the outline. Agrees with key (1).
- **Change true to the figure:**
  - In (2) the ring sits squeezed down against the hatched point, with the knob right above it, so "almost touching both" fits the figure.
  - The two pixel measurements differ slightly (author 2/4 px, solver 4/5 px). Both support the wording.
  - The explanation's other claims about (2) are unchanged and still true. It never says that the ring makes (2) wrong, so nothing new rests on the ring.
- **Cues:**
  - Alt clauses (1)–(4) are 180/184/180/176. The key ties (3), so it is neither longest nor shortest.
  - The odd clause wording now sits on distractor (2), not on the key.
  - No wording fits only the key. The hint ("In water only top and bottom swap") is unchanged and only rules out (3).
- **Marathi proofread:**
  - "लहान वर्तुळ, उंचवटा आणि रेषांनी भरलेला भाग या दोघांनाही जवळजवळ टेकलेले आहे" is natural and correct, and "या दोघांनाही" agrees with the two nouns. It matches the EN "squeezed almost against both".
  - Sentence 2 now reads "लहान वर्तुळ, रेषांनी भरलेला भाग आणि उंचवटा यांच्यामध्ये, उंचवट्याजवळ राहते". The second comma closes the aside, so it reads as subject, then "between X and Y", then the verb. Accepted.
  - `tr.status` "reviewed" may stand.

### 9dx202nfwk (PUP 2023 Q57, odd figure out, key (2), medium-hard t3): PASS

- **Key:** (1), (3) and (4) are one arrangement in quarter turns: (4) is (1) turned clockwise, (3) is (1) turned anticlockwise. (2) is (1) mirrored. Agrees with key (2).
- **Mirror line:** I checked it point by point, and the author's mapping is right: the mirror line is the top-left to bottom-right diagonal.
  - The left and bottom dots go to the top and right.
  - The pointed leaf goes from upper right to lower left, along the slanting line, which maps onto itself.
  - The square stays lower right.
  - The star goes from beside the upright line to beside the level line.
  - Batch 10 line 4 named the other diagonal. No item text names either, so nothing needs to change.
- **Change:** "turns" → "changes" / "फिरते" → "बदलते". The new opening is true of all four figures and gives away nothing, since every option "changes".
- **Marathi:** "फक्त आतली मांडणी बदलते" is natural. `tr.status` is draft.

### m6m0cazra0 (UPS 2026 Q48, figure analogy, key (4), MSCE key, key_disputed, hard t4): PASS

- **Key:**
  - By place: the top-right cell gets the white bar over the black circle, and the bottom-left cell gets the white circle over the black bar. That is (4).
  - By colour (black on top): that gives (3).
  - The dispute is already recorded. The item is served under the key-disputed practice flag and the explanation states both readings.
- **Change true to the figure:** the second figure's top-left and bottom-right cells are empty, so "each filled cell" is exact. It now matches `key_dispute`.
- **Marathi proofread:** "दुसऱ्या आकृतीतील प्रत्येक भरलेल्या कप्प्यात काळा आकार वर आहे" is natural and correct. In this item colour is always called काळा/पांढरा, so "भरलेल्या" cannot be read as "shaded". Accepted.
  - `tr.status` "reviewed" may stand.
- **Cues:** none new. The alt clauses are 82/82/82/82, as before.

### bx7q7zmoki (PUP 2022 Q56, Marathi only, key (2), key_disputed, hard t4): change PASS, item HELD

- **Note:** the misprint note is appended last in `content.en.explanation`, which holds the Marathi text. The stem prints "गट तयार हातो", as the note says. `revisions` gained one appended entry (rev 2), and `review.status` stays `flagged` with no new log entry.
- **Not promotable in this batch:** the import key hold stands.
- **Solver note on the "ा" pattern:**
  - The pattern checks out: बोलभांड, लग्नकार्य, शेतीवाडी and बेलभांडार all have ा on the third akshar, and कामचुकार (चु) does not.
  - So the `key_dispute` sentence "no rule was found that keeps option 3 out" is no longer accurate.
  - **Ruling: required before this item's hold is released, not in this batch.** Record the rule in `key_dispute` as a candidate orthographic rule, unconfirmed by MSCE (feedback line 5).

### t3ch84850f (PUP 2022 Q57, synonyms, key (4), medium t1): PASS

- **Key:** Hard, Challenging, Testing → Difficult; शत्रू → रिपू. Agrees with key (4).
- **Level:** a one-step synonym item. It is labelled medium t1, the house label for MSCE-easy items. `tools/build-content.js` `linkBelowFloor` and the bucket's t1 flag keep it out of practice, so the no-easy rule is met. The solver's level-mismatch is noted and needs no change.
- **Note:** appended last in `content.mr.explanation`. The Marathi stem prints हातो. English is unchanged, correctly, since the English stem has no misprint.

### toh5wmlvx6 (PUP 2022 Q58, key (1), hard t4): PASS

- **Key:** 25, 123, 62 and 6 are each a cube minus 2. 341 = 343 − 2 = 7³ − 2. The other options: 216 = 6³, 218 = 6³ + 2, 511 = 8³ − 1. Agrees with key (1).
- **Note:** as for t3ch84850f. Nothing else changed.

### xft1bewk1z (PUP 2022 Q59, key (3), medium-hard t3): PASS

- **Key:** the digit sums are 18, 9, 6 and 18, so all the given numbers are multiples of 3. Option 243 (digit sum 9) fits; 503, 355 and 781 do not. Agrees with key (3).
- **Note:** as above.

### ann2hodhb4 (PUP 2022 Q60, key (4), medium-hard t3): PASS

- **Key:** in every question figure, all sides but one are lined. Only the octagon (7 of 8 sides lined) fits. Agrees with key (4).
- **Note:** as above. `rev` is 3 → 4 and `tr.rev` is 4, consistent.

## The misprint sentence (all five items)

"छपाईतील चूक: पुस्तिकेतील सूचनेत ‘होतो’ ऐवजी ‘हातो’ असे छापले आहे; प्रश्न छापल्याप्रमाणेच ठेवला आहे."

- **True to the booklet:**
  - The author's text-layer evidence holds: `hmVmo` is ह + ा + त + ो, and the booklet prints हो as `hmo` elsewhere.
  - The extracted font draws "तयार हातो.".
  - All five stems carry the instruction text, so "पुस्तिकेतील सूचनेत" is accurate.
- **Marathi:** natural and correct. Putting a space before ऐवजी after a quoted word is the usual style.
- **Consistent with g0jjklhk9b:** both open with "छपाईतील चूक:" and end with "प्रश्न छापल्याप्रमाणेच ठेवला आहे.".
- **Placement:** the sentence comes last, after the reasoning, in the Marathi explanation only. It gives away nothing about any key.
- **`notes`:** the evidence sentence is appended to each item's `notes` after the existing text, in the "printed so … Kept as printed" form used for ‘पुर्नभरण’ and uhsvgyzhhf.

## Rulings on the solver's optional notes

| Note | Ruling |
|---|---|
| bx7q7zmoki: record the "ा" rule in `key_dispute` | **Required, but before its hold is released, not in this batch.** The present sentence ("no rule was found") is now inaccurate. Feedback line 5. |
| m6m0cazra0: "the usual reading in these papers" / "सहसा जागेनुसारच पाहिले जातात" has no source | **Optional.** It is existing text, approved in batch 11, and it does not change the key or its framing: both readings are stated, and the item is served as key-disputed. A tidy-up could reword it as "MSCE's key follows place" and drop the generalisation. Feedback line 6. |
| 9dx202nfwk: alt star wording singles out (1) | **No action.** The wording is accurate. It draws the eye to a distractor, not the key, so there is no answer cue. |
| सुरूवातीला in the 2022 instruction | **No action.** It is not a one-off misprint: the same spelling is printed in the 2018, 2022 and 2023 instructions (15 stems), and सुरुवातीला in 2017, 2019–2021, 2024 and 2026. It is MSCE's own variant spelling, kept as printed, and a note on five items alone would be inconsistent. |

## Other checks

- **Status flow** on the seven: `approved > flagged` (operator, on the owner's standing approval) then `flagged > draft` (author), appended in that order. Nothing was rewritten in place.
- **`rev` and `tr.rev`** move together on every bilingual item.
- **No new no-solve cues** on any item. These rules apply to a figure or PYQ item: alt length and position, odd-one-out wording, wording that fits only the key, hint overlap. None is hit.
- **Copyright:** the changed text is our explanation wording plus a one-line misprint note, so there is no originality risk. The PIPELINE R3 copyright pass may be a light one, at the operator's call.

## Scorecard

| id | Verdict | Promotable now |
|---|---|---|
| habjtw237l | pass | yes |
| 9dx202nfwk | pass | yes |
| m6m0cazra0 | pass (key_disputed, stays so) | yes |
| t3ch84850f | pass (medium t1, excluded from practice by design) | yes |
| toh5wmlvx6 | pass | yes |
| xft1bewk1z | pass | yes |
| ann2hodhb4 | pass | yes |
| bx7q7zmoki | change pass; item held (import key hold, `flagged`) | **no** |

Per-item lines: `reports/content/2026-12-10-msse-fix-touchups-1-review.scorecards.jsonl`.

## Error rate

- **Changed items:** 0 errors in 8 (0 wrong keys, 0 text errors, 0 new cues). The Wilson 95% interval is 0% to 32.4%.
- **The seven promotable items:** 0 in 7, Wilson 95% interval 0% to 35.4%.
- The interval is wide only because the batch is small. Every change was checked in full against its figure or the booklet evidence.

## Owner spot-check sample (2%, fixed seed)

- **Method:** 2% of 7 rounds up to 1 item. Seed 20261210; index = seed mod 7 = 4 over the sorted promotable IDs (9dx202nfwk, ann2hodhb4, habjtw237l, m6m0cazra0, t3ch84850f, toh5wmlvx6, xft1bewk1z).
- **Sample:** `msse-intel:t3ch84850f`. Check the misprint sentence at the end of its Marathi explanation against the stem's "गट तयार हातो".

## Verdict: PASS

- **May be promoted and approved now (7):**
  - `msse-intel:habjtw237l`
  - `msse-intel:9dx202nfwk`
  - `msse-intel:m6m0cazra0`
  - `msse-intel:t3ch84850f`
  - `msse-intel:toh5wmlvx6`
  - `msse-intel:xft1bewk1z`
  - `msse-intel:ann2hodhb4`
- **Not promotable:** `msse-intel:bx7q7zmoki`. It stays `flagged` for its import key hold. Its change is sound, but feedback line 5 must be done before that hold is released.
- **Spot-check sample for the approval record:** `msse-intel:t3ch84850f`.
- **Nothing blocks:** feedback lines 5 and 6 are open but do not block this batch.
