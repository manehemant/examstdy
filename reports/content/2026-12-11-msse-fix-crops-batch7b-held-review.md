# MSSE crop batch 7b: change audit of the 2 held items (quality reviewer)

- **Verdict: PASS.** Both held items are fixed as ruled, and nothing else changed.
- **Promotable now:** msse-intel:vcorwvmuc8, msse-math:4n7j87n1st. Both are `draft`. The coordinator promotes them and the owner approves. I did not change any status.
- **Spot-check for the owner:** msse-math:4n7j87n1st. This is 2% of the 2 passed items, rounded up to 1. Seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`.
- **Error rate:** 0 of 2 items defective. The Wilson 95% interval is 0-65.8%, which is wide because n is small. For batch 7b as a whole it is 2 held of 26, now both fixed.
- **Branch:** `msse-fix-crops-batch7b-held-review`, from `origin/msse-fix-crops-batch7b-held` @ 794cd663. The base for the diff is my review head 860b250f.
- **Read:** `2026-12-11-msse-fix-crops-batch7b-review.md` (my Held section), `2026-12-11-msse-fix-crops-batch7b-held-author.md`, feedback lines 41-50, `content/SCHEMA.md`.
- **Scratch:** `%TEMP%\audit7b\` holds `d.js` (a leaf diff of every row in the two files, 860b250f against HEAD) and `append.js` (an append-only feedback write with a prefix check).

## 1. Scope: only the intended fields changed

`git diff --name-only 860b250f HEAD` lists the two content files, the author report and the feedback file. Nothing else changed.

The leaf diff covers all rows: 55 of 55 in `msse-intel/pup-pyq-2023.jsonl` and 51 of 51 in `msse-math/pss-pyq-2025.jsonl`. Only the two target rows differ.

| Item | Leaves changed | Expected? |
|---|---|---|
| msse-intel:vcorwvmuc8 | `rev` 4→5, `content.en.explanation`, `content.en.hint`, `content.mr.explanation`, `content.mr.hint`, `content.mr.tr.rev` 4→5, `math` none→katex, `provenance.pyq.key_disputed` deleted, `provenance.pyq.key_dispute` deleted, `notes`, `revisions[3]` appended | Yes, all as asked on line 41 |
| msse-math:4n7j87n1st | `rev` 2→3, `difficulty.label` hard→medium-hard, `difficulty.toughness` 4→3, `packs.msse-7.level` hard→medium-hard, `content.mr.tr.rev` 2→3, `revisions[1]` appended | Yes, all as asked on line 42 |

- **History:** `review.log` is untouched on both rows, and `revisions` only had entries appended.
- **Unchanged:** key, options, stem, figure, alt, `fixedOrder` and `tr.status`.
- **No `resetProgress`:** none is needed, because neither key changed.

## 2. msse-intel:vcorwvmuc8 (PUP 2023 P2 Q40): pass

**Key.** I read the figure again from `content/msse-intel/img/pup-2023-p2-both-q40.png`. The circles are (top, left, middle, right, bottom):

| Circle | Top, left, middle, right, bottom | top×bottom + left×right | Middle |
|---|---|---|---|
| 1 | 8, 4, 10, 9, 8 | 64 + 36 = 100 | √100 = 10 ✓ |
| 2 | 9, 12, 12, 6, 8 | 72 + 72 = 144 | √144 = 12 ✓ |
| 3 | 3, 4, 8, 10, 8 | 24 + 40 = 64 | √64 = 8 ✓ |
| 4 | 5, 9, ?, 9, 8 | 40 + 81 = 121 | √121 = 11 |

- 11 is option (1), `key.correct [0]`, and it is MSCE's key.
- 13, 7 and 14 would need 169, 49 and 196, so none of them fits.
- The alt matches the figure number for number.

**Explanation (en, mr).**
- It states the rule, the three checks and the fourth circle, and says why 13, 7 and 14 fail.
- It is consistent with the key. All arithmetic is correct.

**Hint (en, mr).** The hint reads: "Pair each outer number with the one opposite it. Combine the two products, then look for a perfect square."
- **Hint-plus-options test:** the hint, read with the options, does not settle the key. Every option (11, 13, 7, 14) is a whole root of some perfect square, so the student still has to work out 5×8 + 9×9 = 121.
- **Word overlap:** it shares no word with any option.
- **Strength:** it is a method hint at the strength I suggested on line 41. It gives the method but not the result.

**Marathi.**
- **Explanation:** "नियम: मधली संख्या = √(वरची × खालची + डावी × उजवी)" is correct, and the feminine forms agree with संख्या. "तिन्ही पूर्ण वर्तुळांवर तपासा", "चौथे वर्तुळ" and "दोन गुणाकारांची बेरीज 169, 49 किंवा 196 असायला हवी, पण ती 121 आहे" are also correct.
- **Hint:** "प्रत्येक बाहेरच्या संख्येची तिच्या समोरच्या संख्येशी जोडी लावा. दोन्ही गुणाकार एकत्र करा आणि पूर्ण वर्ग शोधा." This matches the English. पूर्ण वर्ग is the school term for a perfect square.
- **`tr.status`:** it stays `draft`, as on every row from these booklets, until the human proofread.

**`math: katex`.**
- **Schema:** SCHEMA.md line 61 says `"math": "katex"` is the default. `content-schema.js` accepts only "katex" or "none".
- **Build and loader:** `tools/build-content.js` sets `m = 0` only for "none", and `core/loader.js` maps `m === 0` to `_math = "none"`. So katex is the normal rendering path for every bank, msse-intel included. 40 msse-intel rows already use katex.
- **Devanagari inside `\text{…}`:** this is already used on 6 other msse rows (`msse-math/pse-pyq-2026`, `pss-pyq-2024`).
- **Validator:** under `--strict` it renders every math segment through KaTeX and reports 0 katex errors or warnings for msse-intel.
- **No stray `$`:** with "none" the `$\sqrt{…}$` would have shown as raw text, so the switch was needed. The stem, options and alt contain no `$` that katex could now misread.

**Level.**
- Hard t4 stays, which was my call on line 41.
- To solve it, the student has to find a non-additive rule (two products, a sum and a square root) and confirm it on three circles. That is a long chain for Class 5, and it does not play as medium.

**Cues.**
- **Options:** 11, 13, 7, 14 in fixed printed order. The key's sorted rank is 2 of 4.
- **Closest pair:** the unique closest pair is 13/14, which does not hold the key.
- **Other rules:** there are no doubles or midpoints holding the key, and no option is out of bounds.
- **Not held:** these are printed past-paper options, which are not held on cues (standing rule). They are also unchanged.

**Dispute removal.**
- With `key_disputed` gone, the item enters practice. This is correct: the item has exactly one defensible answer, and it is the official key.
- The notes line now records when and why the dispute was removed.

## 3. msse-math:4n7j87n1st (PSS 2025 P1 Q67): pass

**Key.**
- ∠PQR = 180° − 130° = 50° and ∠PRQ = 180° − 140° = 40°, so ∠P = 90°.
- QR = √(16² + 12²) = √400 = 20 cm. This is option (4), `key.correct [3]`, which matches MSCE.

**Level.**
- `difficulty.label` medium-hard, `toughness` 3 and `packs.msse-7.level` medium-hard, as ruled.
- The pack level now matches the label, as on eb8dms2ikj. The validator accepts medium-hard in msse-7's band.

**Other fields.**
- The revisions entry gives the reason: three standard steps, the same chain length as eb8dms2ikj.
- The explanation, hint and options are unchanged and were already passed in the 7b review.

## 4. Checks

- **`node tools/validate-content.js --all --strict --sweep --base 860b250f`:**
  - **msse banks:** msse-intel has 0 errors and 1 warning, the allowed `msse-intel:pruaz9g6bl` `pyq-accept`. msse-math, msse-en and msse-mr have 0 errors and 0 warnings.
  - **Other banks:** csat (19 errors) and gre-q (2 errors, `cue-rank` on generator `pct-successive/*` seed sweeps) fail in files this branch does not touch. They are not part of this audit. They come from `--sweep` on generators outside msse, and they need their own owner.
- **No generator:** both items are printed PYQ items, so there is no seed sweep and no `--check` for them.
- **Feedback:** I appended lines 51 and 52, closing lines 41 and 42 after verification. The earlier lines are unedited (the append script checks that the old file is an exact prefix of the new one).
- **Still open, not in scope:** lines 44 and 45 (author info: cj8uuz4xje faint tint, thin alts) and lines 47 and 48 (solver checklist) stay open.

## 5. Scorecards

`reports/content/2026-12-11-msse-fix-crops-batch7b-held-review.scorecards.jsonl`: 2 pass, 0 flag, 0 fail.

**PASS.** Promotable now: msse-intel:vcorwvmuc8, msse-math:4n7j87n1st. Spot-check: msse-math:4n7j87n1st.
