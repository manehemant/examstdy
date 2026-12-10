# msse-intel alt-text batch 7: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt7`, `msse-fix-alt-batch7` @ 853de6e7 (working tree clean before this report). Compared with `origin/msse-fix-alt-batch6` (28d2e42d, the merge base) through the flag commit 5e5fde4a, author round 1 (6e91d9d8), the solve (02428941) and author round 2 (853de6e7).
- **Inputs:**
  - the author report `2026-12-10-msse-fix-alt-batch7-author.md` (rounds 1 and 2);
  - the blind solve `2026-12-10-msse-fix-alt-batch7-solve.md` and its per-item lines;
  - `reports/content/feedback/msse-intel-fix-alt-batch7.jsonl` (lines 1 to 3);
  - my batch 6 review, for the standard;
  - the ten PNGs in `content/msse-intel/img/`.
- **Scope (10 items, all `draft`, all `tr.status` draft):**
  - `pss-pyq-2022.jsonl`: meb2pglgi9 (Q27), 1n3siof5t4 (Q52).
  - `pss-pyq-2023.jsonl`: tl0qaqe70y (Q38), fj7ev3iaw4 (Q57), btsjxm7wq9 (Q65).
  - `pss-pyq-2024.jsonl`: gqedg8itwv (Q37), qj4g8fb3ld (Q75).
  - `pss-pyq-2025.jsonl`: pbqxnbp7iq (Q31), ehms5lunh1 (Q62).
  - `pss-pyq-2026.jsonl`: vj69ssbq7b (Q39, 22 February 2026 PSS paper).
- **What I did not do:** change anything in `content/`, change a status, or commit.
- **Scratch files:** `%TEMP%\alt7rev\`:
  - `diff.js`, `show.js` and `fb.js` for bookkeeping;
  - `prec.js` for level precedents;
  - `cue.js` for the cue sweep;
  - `fit.js`, my own hidden-figure fit, written fresh (I did not use the author's `hid.js`);
  - `crop2.js` (my batch 5 `crop.js` plus quarter turns) with `batch.js`/`batch2.js`, the job files and the crops;
  - `newlines.js` for the feedback lines and scorecards.
  - I did not use the author's (`%TEMP%\alt7\`) or the solver's scripts or crops.
- **Zoom:** every deciding detail was checked on my own crops (×1.3 to ×6), including everything the solve left at ×1:
  - all of q57 (×1.6, with scripted quarter turns and mirror);
  - all of q65 (×1.3);
  - all of q31 (×1.3);
  - all of q39 (×1.3 and ×2.5, with a scripted mirror);
  - q27 (1) and (3) (×3);
  - q52 (4) and the third figure (×1.4 and ×2.5, mirrored);
  - the q38 question figure (×2 and ×6, flipped, mirrored and half-turned by script).

## Verdict: FAIL (9 of 10 pass; tl0qaqe70y held)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| meb2pglgi9 (2022 Q27, odd one out) | (3) agree | true | true | mh t3 → medium t2: confirmed | **PASS** |
| 1n3siof5t4 (2022 Q52, analogy) | (3) agree | true | fixed, true | mh t3 kept: confirmed (norm ruling) | **PASS** |
| tl0qaqe70y (2023 Q38, water) | (3) agree | true | **false at the stem's point (EN and MR)** | hard t4 → mh t3: confirmed | **FAIL** |
| fj7ev3iaw4 (2023 Q57, odd one out) | (2) agree | true | true | hard t4 → mh t3: confirmed | **PASS** |
| btsjxm7wq9 (2023 Q65, series) | (1) agree | true | true | hard t4 kept: confirmed, borderline | **PASS** |
| gqedg8itwv (2024 Q37, analogy) | (3) agree | true | round 2 sentence true | hard t4 → mh t3: confirmed (norm ruling) | **PASS** |
| qj4g8fb3ld (2024 Q75, hidden figure) | (2) agree | true (every clause checked at ×3.5) | true | hard t4 kept: confirmed | **PASS** |
| pbqxnbp7iq (2025 Q31, analogy) | (3) agree | true | true | hard t4 → mh t3: confirmed | **PASS** |
| ehms5lunh1 (2025 Q62, mirror, digits) | (1) agree | true | true | mh t3 → **medium t1: confirmed** | **PASS** |
| vj69ssbq7b (2026 Q39, mirror, letters) | (1) agree | true | true | mh t3 → medium t2: confirmed | **PASS** |

I added four feedback lines (4 to 7; section 9). One of them blocks: tl0qaqe70y's explanation. The others are a level-norm ruling, a length anti-cue to fix from batch 8, and a solver checklist line.

## 1. What changed (bookkeeping)

I ran a field-level diff (`diff.js`) of the five content files at all five refs.

- **Line counts:** unchanged (61, 60, 57, 68 and 59 records). No line outside the ten changed.
- **Other paths:** `git diff --stat origin/msse-fix-alt-batch6 HEAD` lists only:
  - the five content files;
  - the author and solve reports;
  - the solver's per-item file;
  - the batch 6 and batch 7 feedback files.
  - Nothing under `content/_pyq-keys/` or `content/msse-intel/img/` changed (checked by path).
- **Flag commit (5e5fde4a):** on all ten, `review.status` (approved → flagged) and one appended `review.log` entry.
- **Author round 1 (6e91d9d8), on all ten:**
  - `rev` +1, with `content.mr.tr.rev` moved with it;
  - `fig.alt`;
  - explanations (EN and MR);
  - `review.status` (flagged → draft);
  - one appended `review.log` entry;
  - one appended `revisions` entry.
- **Round 1 hints (EN and MR):** exactly meb2pglgi9, tl0qaqe70y, fj7ev3iaw4, ehms5lunh1 and vj69ssbq7b, as reported.
- **Round 1 levels:** seven items. On each, `difficulty.label`, `difficulty.toughness` and `packs.msse-7.level` agree.
- **Solve commit (02428941):** no content line changed.
- **Author round 2 (853de6e7):** gqedg8itwv only. The changed fields are the EN and MR hints, the EN and MR explanations, and the last `revisions` entry.
  - There is no rev bump and no `review.log` entry, and `review` is identical to the solve commit.
  - The rev 3 entry keeps its `rev`, `at` and `by`. Its note starts with the round 1 note byte for byte, and then adds " Round 2 correction (2026-12-10, …)". So the history is extended, not rewritten.
- **History:** on all ten, the base `review.log` and `revisions` arrays are exact prefixes of the new ones.
- **Revs now:** tl0qaqe70y and gqedg8itwv are at rev 3, the other eight at rev 2. `tr.rev` equals `rev` on all ten, and `tr.status` is draft on all ten.
- **Unchanged on all ten:**
  - stem, options and `key` (EN and MR);
  - `fixedOrder` (true), `fig.src` and `fig.kind`;
  - `notes`;
  - provenance, including `key_note`, which matches every stored key.
- **Relabels:** 7 level moves on 7 items, all downward. Six move by one notch; ehms5lunh1 goes t3 → t1.
- **Feedback files (`fb.js`):**
  - Batch 6 lines 5 and 6 changed only by adding `status`, `fixedIn` and `note`, and each `issue` and `fix` is byte-identical. I accept both closures: the author reports both bases in the cue table, and no out-of-set field was touched. The `notes` diff above confirms the second.
  - Batch 5 and batch 4 are unchanged.
  - Batch 7 line 1 (`fixed`) and line 2 (`wontfix`, for the record) are correctly closed; see section 4 for gqedg8itwv.
  - Batch 7 line 3 (solver to reviewer) answers my batch 6 line 8. I accept it. I left batch 6 line 8's own status alone, because I append only to the batch 7 file.
- **Generic analogy hint count:** "six approved `msse-intel.analogy.figures` items" is right: e6i0kt06f3, lqq32az8tq, szv45d89ad, sbg32pe5iy, ww01xo5v8q and 69qe132lya. A seventh approved item, vrw2yh7fs7, carries the same hint, but it is in `analogy.alphabet`.
- **Pre-existing, out of scope:** the `notes` of five items read "MSCE MSCE PSS Class 8". Notes are internal and were not touched, so I make no ask.

## 2. Keys: solved from the image before reading the alt

I solved each item from the PNGs and my crops, then compared with the alt and the key. For the mirror, water and odd-one-out items I laid a scripted transform of the figure against the answers: mirror, flip, half turn and quarter turns. All ten agree with the stored key and with MSCE's final key in `key_note`, and in every item exactly one option survives.

- **meb2pglgi9 (×3):**
  - Going clockwise from the arc, (1), (2) and (4) read arc, white, black. (3) reads arc, black, white.
  - The back triangle's doubled side and doubled point are where the alt says in all four: top side and bottom point in (1) and (3), left side and upper-right point in (2), right side and upper-left point in (4).
  - They turn with the star a third of a turn either way.
- **1n3siof5t4:**
  - The scripted mirror of the first figure is the second (apart from the print blemishes the author lists).
  - The scripted mirror of the third figure is (3): band on the tall arm, triangle at the left pointing right, star above and square below the side arm on the right.
  - (2) has the band on the side arm. (1) has the tall arm running down, star below, square above and no band. (4) lies on its side.
- **tl0qaqe70y (×2 and ×6):** (3) is exactly the question flipped top to bottom, the tip of the stem included. The key is unique.
  - (1) keeps the bar at the top. (2) has the arrow down. (4) has the stepped edge on the right.
  - The explanation's claims about (1), (2) and (4) are not exact; see section 4.
- **fj7ev3iaw4 (×1.6, scripted):**
  - (2) is (3) mirrored, exactly.
  - (1) is (3) turned a quarter turn clockwise.
  - (4) is (3) turned about a quarter turn anticlockwise (a few degrees off).
  - The path from the plain end to the curl turns anticlockwise only in (2).
- **btsjxm7wq9 (×1.3):**
  - The arrow goes TR → BR → BL → TL, and the star BL → TL → TR → BR (both clockwise).
  - The circle goes TL → BL → BR → TR (anticlockwise).
  - The half-circle goes bottom, top, bottom, top.
  - Only (1) has all four.
- **gqedg8itwv (×1.5):**
  - Every sign moves one side clockwise, which gives (3). (4) is the anticlockwise move, (1) moves each sign to the opposite side, and (2) only swaps the star and the square.
  - Strip ends (the corners that are slanted), checked corner by corner:

    | Figure | Slanted corners |
    |---|---|
    | First | TL, TR, BL |
    | Second | TL, BL, BR (a quarter turn anticlockwise) |
    | Third | TL, BR |
    | (3) | BL, TR |
    | (1) and (4) | TL, BR |
    | (2) | TR, BL, with the strips still at the top and bottom |

  - The solver's line 1 is right: the ends confirm (3).
- **qj4g8fb3ld (×3.5 and own fit):** see section 3. Only (2) fits.
- **pbqxnbp7iq (×1.3):**
  - The shapes swap places, each the same way up.
  - The outside mark goes from one side of its shape to the other: just above the cloud, then just below it. "It stays at the outer edge" gives the same answer.
  - So the bar goes above the strip, and the cup stands upright below with the diamond inside: (3).
- **ehms5lunh1 (×2.5, and the 7s at ×6):**
  - The scripted mirror of the question is (1), exactly.
  - Every 7 in the answers has its stroke hanging from the left end of the bar. The question's 7 hangs from the right end.
  - The orders are 792 for (1), 297 for (2) and (3), and 729 for (4).
- **vj69ssbq7b (×1.3 and ×2.5):**
  - The scripted mirror of the question is (1), exactly.
  - All four answers carry the mirrored Ʒ and S.
  - (2) has the A point down, (3) keeps the order A, Ʒ, S, and (4) has the corner at the top left.

## 3. Alt text against the print

I checked every clause of every alt against the crops. All ten are true to the print and enough to solve blind. On my read of the alt alone, each leaves exactly the stored key.

- **qj4g8fb3ld (hidden figure; clauses of 399, 469, 344 and 487 characters):**
  - **My own fit (`fit.js`):** it finds the five frames and takes the ink inside each one. Then, for each answer, it searches shifts of ±40 px and scales from 0.90 to 1.10 against a distance transform of the question's ink.

    | Answer | Best fit | Mean | 90th percentile | Max | Ink more than 3 px off |
    |---|---|---|---|---|---|
    | (1) | 1.00, (−1, 0) | 2.31 | 10.0 | 17.6 | 15.9% |
    | **(2)** | **1.00, (0, 0)** | **0.26** | **1.0** | **1.0** | **0.0%** |
    | (3) | 0.96, (0, 3) | 1.15 | 2.0 | 19.0 | 6.2% (10.0% at scale 1, no shift) |
    | (4) | 1.00, (0, 0) | 1.96 | 7.4 | 21.0 | 16.0% |

    This reproduces the author's sliding check (2.10 / 0.23 / 1.08 / 1.99 mean) independently.
  - **Where the off-ink lies:**
    - (1): the drop and step under the right arm, and the arch that runs off to the left.
    - (3): only the level line across the tops of the two right-hand curves.
    - (4): the straight slant from the left arm's foot to the bottom point, the S-curve that ends where the circle stops in a sharp tip, and the sharp corner on the right arm's outer line.
    - These are the lines the explanation names. For (1) the explanation names the drop and step. The arch is off too, but the explanation does not need it.
  - **Clause by clause (×3.5):**
    - The question's arms have end lines and middle lines, and the middle lines end on a level line below the arms' ends.
    - The rounded V sits above the centre, with the upright line running down to the bottom point.
    - Each arm's outer line runs on into an S-shaped wavy line.
    - The circle passes through the bottom point and crosses both arms.
    - The dome's arched top passes just under the V, its sides slant in at the lower corners, and its base is two shallow arcs that meet at the bottom point.
    - In (2), the horn runs from the inner line, along the dome's top to the tip where the dome meets the circle, then back along the circle. The crescent is made of the circle, the dome's short curved side, its slant and its base. Each of these is a line the question figure has.
    - All the distractor clauses are true as written.
  - **Blind solvability:** each distractor's deciding line can be checked against the question's description (the rounded V, the wavy lines, the whole circle, and the only level line, which is high up). This is hard, as the level says.
- **gqedg8itwv:** the alt leaves the strip ends out. It is still true and sufficient, because the signs decide on their own. Now that the ends are known to agree with the key, adding them would be allowed, but it is not needed.
- **tl0qaqe70y:** the alt makes no claim about the stem's point, so it stays true. The fault is in the explanation (section 4).
- **ehms5lunh1 and vj69ssbq7b:** the shape words now carry through the mirror. This applies batch 6 line 7's point.
- **Parallel slots:** `cue.js` finds identical slot labels in the same order for all four answers on all nine slot items. qj4g8fb3ld is prose.
- **Banned or key-cue words:** I searched for: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed and identical. There are 0 hits in the ten alts.
- **Visibility:** every mark, letter, digit and label (1) to (4) named in an alt is visible and unclipped.

## 4. Explanations (EN and MR)

The test is the same as in batches 1 to 6: an explanation fails if it states something the print contradicts, or a rule that, applied as written, leads to a wrong option.

**tl0qaqe70y: FAIL.**
- **The print (×6, against the question turned by script):**
  - The stem's slanting point has its low corner on the left in the question.
  - The true water image therefore has its high corner on the left, and so does (3).
  - **(1)** has its low corner on the left, where the exact left-right mirror has it on the right.
  - **(4)** has its high corner on the left, where the exact half turn has it on the right.
  - **(2)** has its high corner on the right, so it differs from the water image in the point as well as in the arrow.
- **So three clauses are false at the point:**
  - EN: "(a left-right mirror image)", "figure (2) is flipped but leaves the arrow pointing down" and "(it is the question figure turned half a turn)";
  - MR: "(डावी-उजवी आरशातील प्रतिमा)", "उलटलेली आहे पण" and "(प्रश्नाकृती अर्धा फेरा फिरवलेली)".
  - A pupil who lays the half turn against (4), as the explanation invites, finds a mismatch.
- **Related records:** the rev 3 revisions note ("(4) (the half turn; checked on a side-by-side sheet)") and the author report ("(4) is the question turned half a turn, exactly"; "(2) is the flip with the arrow still pointing down") repeat the error.
- **Exact fix** (feedback line 4). Replace the last sentence of the EN explanation with:

  > Figure (1) keeps the bar at the top and moves the stepped edge to the right, figure (2) leaves the arrow pointing down, and figure (4) has the stepped edge on the right.

  Replace the last sentence of the MR explanation with:

  > आकृती (1) मध्ये पट्टी वरच आहे व पायऱ्यांची कड उजवीकडे गेली आहे, आकृती (2) मध्ये बाण खालीच दाखवतो, आणि आकृती (4) मध्ये पायऱ्यांची कड उजवीकडे आहे.

  - Optional, for (2): add "(and the point at the top of its stem slants the other way)" / "(आणि दांड्याच्या वरच्या टोकाचा तिरकेपणा उलट आहे)".
  - Extend the rev 3 revisions note with a correction sentence (no rev bump, no status change), and add a round 3 correction to the author report.
  - Key, alt, hint and level stay as they are.
- **Why this blocks:** it is the same bar I held batch 6 to. There, I recorded that xd02pi7stp (3) was described rather than called the half turn, even though it matches the half turn at ×2. An identity claim must be exact.

**gqedg8itwv, round 2: PASS.**
- **EN sentence:** "The slanted strip ends agree: they turn a quarter turn anticlockwise from the first figure to the second, and that turn takes the third figure's slanted corners (top left, bottom right) to figure (3)'s (bottom left, top right)."
  - It is true corner by corner (section 2).
  - It does not lead to (4): applying the anticlockwise turn to the ends gives BL and TR, and (4) has TL and BR.
  - It is a little subtle that the frame turns against the signs, but the sentence names the corners, so a pupil can check it.
- **MR sentence:** "पट्ट्यांची तिरकी टोकेही हेच सांगतात: पहिल्या आकृतीतून दुसरीत ती घड्याळाच्या उलट दिशेने पाव फेरा फिरतात, आणि तसाच फेरा तिसऱ्या आकृतीतील तिरकी टोके (वर डावीकडे, खाली उजवीकडे) आकृती (3) मधील जागी (खाली डावीकडे, वर उजवीकडे) नेतो."
  - It matches the EN clause for clause.
  - The agreement is right: टोके … ती … फिरतात; फेरा … नेतो.
  - "पाव फेरा" is the shipped wording.
- **Revisions record:** the round 1 sentence ("follow no one turn … matches no answer") is kept, then corrected by the appended "Round 2 correction" sentence, which states the corner mapping and the cause. I accept this as the correct way to fix a record without rewriting history. The author report's round 2 section corrects the item section and the reviewer note in the same way.

**The other eight: PASS.** Every reason given for each distractor is true, and each leads only to the key.
- The exact-transform claims in these were each checked on a scripted transform:
  - meb2pglgi9: "(2) and (4) are (1) turned a third of a turn either way";
  - fj7ev3iaw4: the two quarter turns and the mirror;
  - 1n3siof5t4: "the second figure is the first reversed left to right";
  - ehms5lunh1 and vj69ssbq7b: (1) is the mirror;
  - btsjxm7wq9: "(4) repeats the first figure apart from the half-circle".
- 1n3siof5t4's corrections are confirmed, including (2)'s band on the side arm and (1)'s missing band.
- **Marathi:** all ten MR explanations match their EN clause by clause. tl0qaqe70y's MR has the same fault as its EN. The direction words are the batch 3 to 6 wordings.

## 5. Levels

The pack carries `practice.pyq.floor: true`, so an item rated easy or with toughness 1 stays out of topic, daily and past-paper practice, and full papers show it as printed. No item is labelled easy. One item (ehms5lunh1) is now t1.

Approved figure items in the bank, by topic (`prec.js`):

| Topic | Approved items |
|---|---|
| analogy.figures | 17 hard t4, 6 mh t3, 0 medium |
| series.figures | 18 hard t4, 6 mh t3 |
| classification.figures | 12 hard t4, 9 mh t3, 2 medium t2, 2 medium t1 |
| water-image.figures | 13 mh t3, 5 medium t2, 2 hard t4 |
| mirror-image.numbers | 6 mh t3, 1 medium t2 |
| mirror-image.letters | 4 mh t3, 3 medium t2, 1 medium t1 |
| hidden-figure | 6 hard t4, 2 mh t3, 1 medium t2 |

**Norm ruling (the solver's question): for figure analogy items, "find the relation, then one one-detail trap" is medium-hard (t3).**
- **Why it is not medium t2:**
  - Mirror and water items with one trap are medium t2 (batch 6), because the stem names the operation. An analogy makes the pupil infer the operation from the first pair, which is one more step.
  - The bank's lightest analogy-figure item, jgjkkcfyq4, is mh t3. Its relation is a mirror and all three of its distractors are gross. An item with a relation and a trap cannot sit below it, and no approved analogy-figure item is medium.
- **Result: no level changes.** 1n3siof5t4, gqedg8itwv and pbqxnbp7iq stay at mh t3.
- **gqedg8itwv:** with the new generic hint it is no longer played below its label. The frame turning against the signs is a further, mild trap.

**Per item:**
- **ehms5lunh1 → medium t1: confirmed.**
  - Every answer uses the same mirrored glyphs (checked at ×6), so the pupil never has to tell a mirrored digit from an unmirrored one.
  - The reversed order 7, 9, 2 alone separates all four answers.
  - This is the s7ar926nq0 precedent (medium t1), where the reversed order alone picks the key.
  - The digit-orientation items at mh t3 (hfwi98dtsx and others) have distractors with one digit unmirrored. This item has none.
  - (3), "each part mirrored in place", is the only real trap, and the order removes it at once.
  - Rating it t2 would serve an item that plays easy in practice, against the owner's rule of 2026-11-20. It leaves practice and stays in full papers.
- **meb2pglgi9 → medium t2: confirmed on its image, and my batch 6 citation corrected.**
  - (1) and (3) are drawn at the same tilt, so the swap shows side by side.
  - The deciding check is the clockwise order of three discrete marks, with no free-shape handedness to read.
  - fj7ev3iaw4 and 7s5uyryn6k (both mh t3, both opened) do need that handedness: a curved strip, or an irregular arrow shape.
  - In batch 6 I cited meb2pglgi9 as an mh item "needing a cyclic order traced" without opening its image. That overstated it. The eee37ond38 ruling (medium t2) stands, and it now has a companion of the same shape.
- **vj69ssbq7b → medium t2: confirmed.**
  - (2), with its upside-down A, and (3), with the order kept, fall at a glance.
  - (4)'s black corner is the one trap.
  - This is the d37o85p7qn and znnlnrjvh9 shape.
- **fj7ev3iaw4 → mh t3: confirmed.** The mirror pair (2) and (3) shows at a glance. Then a quarter-turn handedness check of an irregular strip is needed. 7s5uyryn6k (mh t3) is the same task, as the image shows.
- **tl0qaqe70y → mh t3: confirmed, on my basis rather than the solver's.**
  - (1) falls at a glance.
  - (2) is the arrow trap.
  - (4)'s half-turn-like distractor differs from the key only in the side of a part-level feature, the stepped edge, on a nearly symmetric shape. That makes two checks, one of them fine.
  - The solver said the batch 6 water items moved to t2 "had no half-turn distractor". That is wrong for xd02pi7stp, whose (3) is the half turn. There, though, the half turn moves the whole flower to another corner, a gross marker. Feedback line 7.
- **pbqxnbp7iq → mh t3: confirmed** under the norm. (2), with the bar left below, is the trap.
- **btsjxm7wq9, hard t4 kept: confirmed, borderline.**
  - (4) falls on the arrow and (2) on the half-circle. (1) against (3) needs the star or circle cycle traced.
  - The bank tracks this kind of item at hard: aktapadxdm has three parts in mixed directions and is hard t4, and 18 of the 24 series items are hard.
  - It does not play medium against its neighbours.
- **qj4g8fb3ld, hard t4 kept: confirmed.** It is a tangle in which each distractor differs from the question by one or two lines, and those lines have to be traced. The bank has 6 hard hidden-figure items.
- **No medium item plays easy except ehms5lunh1, which is correctly marked t1. No hard item plays medium.**

## 6. Hints

- **Replaced (six items):**
  - meb2pglgi9 and fj7ev3iaw4 carry the odd-one-out hint, "Compare the four figures and find what three of them share."
  - tl0qaqe70y, ehms5lunh1 and vj69ssbq7b carry the part hint.
  - gqedg8itwv (round 2) carries the generic analogy hint.
  - Each is byte-identical, in EN and MR, to wording already shipped.
  - Each old hint named a deciding feature or the operation, and the author's reasons are right.
- **Kept (four items):** each names a method and no deciding feature.
  - 1n3siof5t4: "say in one phrase …, check every small part";
  - pbqxnbp7iq: "track each shape and mark";
  - qj4g8fb3ld: "exact copy, same size, same angle, no flipping";
  - btsjxm7wq9: names all four parts and says "they need not move the same way". That reveals the twist, but it is the wording shipped on aktapadxdm and he0n7atf3l, and it singles out no part. It is a nit, not a giveaway.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". The only shared word is "figure" / "आकृती". No hint, with the options, settles an option or a part. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

This is my own scripted parse (`cue.js`), using the batch 6 stoplist. Ties are broken at random and the figures are expected values; a guess is 25%. qj4g8fb3ld is prose, so it counts at chance on the slot rules and is scored on length and word share. There are two bases:
- **literal:** slot strings compared by position;
- **rotation-aware:** applied to the two odd-one-out items only. For meb2pglgi9 I use the order clockwise from the arc and the doubled parts relative to the arc. For fj7ev3iaw4 I use the strip's turn.

| Item | Lengths (1/2/3/4) | Key | Plurality slots, literal | Closest pair, literal | Rotation-aware (if different) |
|---|---|---|---|---|---|
| meb2pglgi9 | 187/193/**187**/193 | 3 | 3/1/**5**/1 | 1-3 (3 of 5), unique, holds key | closest 1-2, 1-4, 2-4; key alone |
| 1n3siof5t4 | 222/214/**214**/248 | 3 | 2/5/**5**/0 | 2-3 (5 of 6), unique, holds key | |
| tl0qaqe70y | 107/106/**104**/105 | 3 | 2/4/**4**/4 | 2-3, 3-4 | |
| fj7ev3iaw4 | 185/**181**/179/182 | 2 | 0/**0**/0/0 | all six (0 of 2) | closest 1-3, 1-4, 3-4; key alone |
| btsjxm7wq9 | **102**/105/102/101 | 1 | **4**/3/2/1 | 1-2 (3 of 4), unique, holds key | |
| gqedg8itwv | 161/161/**163**/163 | 3 | 2/2/**1**/1 | 1-2 (2 of 3), unique, not key | |
| qj4g8fb3ld | 399/**469**/344/487 | 2 | prose | prose | |
| pbqxnbp7iq | 135/137/**137**/137 | 3 | 3/3/**3**/2 | four pairs tied | |
| ehms5lunh1 | **58**/59/58/58 | 1 | **1**/1/2/1 | four pairs tied | |
| vj69ssbq7b | **81**/84/80/80 | 1 | **3**/2/2/3 | 1-2, 1-4, 3-4 | |

| Rule | Literal | Rotation-aware | Call |
|---|---|---|---|
| Longest | 0.83 (−16.7) | 0.83 | no hit cue; see the anti-cue below |
| **"Never the strictly longest" removes the key** | **0 of 7 items** (0 of 12 pooled with batch 6) | same | **fault (near-zero rules-out); minor, fix from batch 8** |
| Shortest | 2.33 (−1.7) | 2.33 | no cue (the key is strictly shortest in 1 of 6) |
| Per-slot consensus | **4.17 (+16.7)** | 2.92 (+4.2) | over the line on the literal basis only; print-inherent |
| Medoid | **4.83 (+23.3)** | 3.58 (+10.8) | as consensus; print-inherent |
| "Never the odd one out" removes the key | 1.00 / 10 | 2.75 / 10 | literal low; print-inherent (batch 6: 0 / 10) |
| Near-twin pick | 3.46 (+9.6) | 2.71 (+2.1) | under the line |
| Near-twin membership | 8.50 | 6.50 | membership, not a pick |
| Unique closest pairs holding the key | 3 of 4 | 2 of 3 | one-detail print near-twins |
| Most / least unigram share with the question text | 2.67 / 2.50 | same | no cue |
| Most / least bigram share | 1.25 / 2.58 | same | no cue |

- **Reproduction:** the author's figures reproduce exactly: consensus 4.17 and 2.92, near-twin pick 3.46 and 2.71, "never odd" 1.00 and 2.75. The solver's higher literal numbers (consensus 4.92, medoid 5.58) come from its finer fj7ev3iaw4 parse, as it says.
- **Consensus and medoid: print-inherent, not blocking (the batch 3 to 6 ruling).**
  - The literal surplus comes from two sources:
    - MSCE's one-change distractors: 1n3siof5t4 (2) moves only the band; btsjxm7wq9 (2) moves only the half-circle; pbqxnbp7iq (2) moves only the bar.
    - Position slots on meb2pglgi9, where the odd figure looks central. Rotation-aware, it vanishes (+4.2 and +10.8).
  - Every pair-making value is a real print feature, and the slots are parallel and in the same order.
- **The length anti-cue: a fault, minor, fix from batch 8 (feedback line 6).**
  - "Drop the strictly longest clause" removes a distractor on 7 items and the key on none. Pooled with batch 6 it is 0 of 12, and the chance of that with no cue is 0.75^12 = 3.2%.
  - The gain is small: +5.8 points in this batch, +5 pooled.
  - Most of it is direction words ("bottom" and "right" are longer than "top" and "left"). One item was tuned: fj7ev3iaw4's key was strictly longest in the first draft, and the clauses were evened until it was not.
  - Evening out only when the key is longest manufactures exactly this cue.
  - I do not hold items for it, because no single item's clause is false or longer for a reason tied to its key. But the practice must change, and if the pooled count is still 0 by batch 8, I will treat it as blocking for the items concerned.
- **Key positions:** 3, 3, 3, 2, 1, 3, 2, 3, 1, 1, which is (1)×3, (2)×2, (3)×5, (4)×0.
  - The key never takes position (4) in this batch (p = 5.6% for 10 items). The positions are fixed by the print (`fixedOrder`, past paper), and (4) held the key 5 times in batch 6, so this is not a cue.
- **Not applicable:** the other cue families (doubles and factor pairs, midpoints, precision, bounds, statement frequency, match lists, magnitudes and stem-readable options), because the options are figure labels. There is no generator, so the 500-seed sweep and the generator `--check` do not apply.

## 8. Validator

- **Command:** `node tools/validate-content.js msse-intel --strict --sweep`.
- **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Result:** 0 errors and 1 warning: the existing `pyq-accept` on pruaz9g6bl (2018 PSS Q36), which is outside this batch.

## 9. Feedback

I appended four lines (4 to 7) to `msse-intel-fix-alt-batch7.jsonl`. Lines 1 to 3 are unchanged. The per-item scorecards are in `2026-12-10-msse-fix-alt-batch7-review.scorecards.jsonl`.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 4 | tl0qaqe70y | author | **major** | explanation-false | Replace the last sentence of the EN and MR explanation with the exact text in section 4. Extend the rev 3 revisions note, and correct the author report's record in round 3. No other field. **Blocks this item.** |
| 5 | batch | author | info | level-norm | The ruling: analogy "relation + one trap" is mh t3. Confirmations of the tl0qaqe70y, meb2pglgi9 and ehms5lunh1 levels, and my batch 6 meb2pglgi9 citation corrected. No edit. |
| 6 | batch | author | minor | cue-length | "Never the strictly longest" is 0 of 12 pooled. Stop evening only the key; report the rule pooled; blocking if still 0 by batch 8. Consensus and medoid ruled print-inherent. No item edit. |
| 7 | batch | solver | minor | missed-error / checklist | (a) The solve confirmed tl0qaqe70y's "half turn" from the author's constructed transform panel. (b) It cited a false precedent (xd02pi7stp "had no half-turn distractor"). (c) It left the length rules uncomputed. Fix: never confirm an exact-transform claim from an author-built panel, check small ends and tips, and count lengths by hand if needed. |

## 10. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 9 passed items, rounded up to one. A second pick is given because a 1 to 2 item sample was asked for.
- **Pick 1:** the passed ids, in sorted order, are [1n3siof5t4, btsjxm7wq9, ehms5lunh1, fj7ev3iaw4, gqedg8itwv, meb2pglgi9, pbqxnbp7iq, qj4g8fb3ld, vj69ssbq7b]. 20261210 mod 9 = 5, which picks **msse-intel:meb2pglgi9 (2022 PSS Q27)**.
- **Pick 2:** from the remaining eight, floor(20261210 / 9) mod 8 = 5, which picks **msse-intel:pbqxnbp7iq (2025 PSS Q31)**.
- **meb2pglgi9, what to check:** open `content/msse-intel/img/pss-2022-p2-both-q27.png`.
  - Go clockwise round the point-up triangle from the curved double band.
  - (1), (2) and (4) should read band, white triangle, black triangle. (3) should read band, black triangle, white triangle.
  - The level should read medium (toughness 2).
- **pbqxnbp7iq, what to check:** open `content/msse-intel/img/pss-2025-p2-both-q31.png`.
  - From the first figure to the second, the cloud and the crown swap places, each the same way up, and the small black triangle moves from just above the cloud to just below it.
  - In (3), the black bar should be above the wavy strip, and the cup should stand upright below it with the diamond inside.
  - The level should read medium-hard (toughness 3).

## Result

**FAIL** (one item held; the other nine pass).

- **Promotable now (9):** msse-intel:meb2pglgi9, msse-intel:1n3siof5t4, msse-intel:fj7ev3iaw4, msse-intel:btsjxm7wq9, msse-intel:gqedg8itwv, msse-intel:qj4g8fb3ld, msse-intel:pbqxnbp7iq, msse-intel:ehms5lunh1, msse-intel:vj69ssbq7b.
  - All are `draft`. They go to approved through the coordinator, with this report, the solve and the author report as evidence.
  - All keep `tr.status` draft, pending the usual Marathi proofread. That covers nine changed MR explanations, gqedg8itwv's round 2 sentence among them. The changed MR hints are shipped wording.
  - ehms5lunh1 ships at medium t1, so it leaves practice and stays in full papers.
- **Held (1):** msse-intel:tl0qaqe70y.
  - It needs one author fix round: two explanation sentences (EN and MR, exact text in feedback line 4), plus the record.
  - Then the solver and the reviewer check that item only.
  - Its key, alt, hint and level are already confirmed.
- **Error rate in scope:** 1 of 10 items with an open blocking fault (95% Clopper-Pearson 0.3% to 44.5%).
  - **Key errors:** 0 of 10 (0% to 30.8%).
  - **Alt-text errors:** 0 of 10.
  - **Explanation errors:** 1 of 10 open (tl0qaqe70y, EN and MR).
    - Two explanation faults were found by the author and fixed: 1n3siof5t4 and ehms5lunh1.
    - One record error was found by the solver and fixed: gqedg8itwv's strip ends.
    - I confirmed each fix against the print.
  - **Level errors:** 0 of 10 (seven relabels and three kept levels, all confirmed).
  - **Hint giveaways:** 0 of 10 open (gqedg8itwv's was fixed in round 2).
  - **Cue faults:** one batch-level length anti-cue, minor and non-blocking, with a fix due from batch 8.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.

## Re-review (round 3)

(Recorded by the operator from the reviewer's reply; the reviewer's shell append was refused.)

- **Scope:** msse-intel:tl0qaqe70y only, at f9dd8197 (author round 3), diffed against 853de6e7 (the head I reviewed) and against dcddb96e (this review's commit).
- **Fields changed on line 17 of `pss-pyq-2023.jsonl`** (token diff): `content.en.explanation`, `content.mr.explanation`, and the rev 3 `revisions` note. Nothing else.
  - EN: three removals ("(a left-right mirror image)", "is flipped but", "(it is the question figure turned half a turn)"). The last sentence now reads exactly as I gave it in feedback line 4.
  - MR: the matching three removals, plus "मध्ये" added for (2). The last sentence now reads exactly as I gave it.
  - Revisions: the rev 3 entry keeps its `rev`, `at`, `by` and its whole earlier note byte for byte, then adds "Round 3 correction (2026-12-10, reviewer feedback line 4) …". That sentence states the fault at the stem's point correctly.
  - Unchanged: `rev` 3, `tr.rev` 3, `tr.status` draft, `review.status` draft, the review log, key, alt, hint, level, options, stem, notes and provenance.
  - The rest of the round 3 commit: the author report gets an appended "Round 3" section (0 lines removed). Feedback line 4 changes from `open` to `fixed`, adding `fixedIn` and `note`; no other field on it changed.
- **Explanation against the print** (my crops q38a1 to q38a4, plus the tip crops):
  - The first three sentences are unchanged, and I passed them before. (3) has the bar at the bottom, the stem's point at the top, the stepped edge on the left, the arrow pointing up, and the bumps near the top. True.
  - "(1) keeps the bar at the top and moves the stepped edge to the right": true.
  - "(2) leaves the arrow pointing down": true.
  - "(4) has the stepped edge on the right": true.
  - The MR clauses say the same, clause by clause.
  - No clause claims a figure is an exact transform any more, so the slanting point is no longer at issue.
  - Each reason rules out only its own option, and none of them fits (3). Applied as written, the explanation leads only to the key.
- **Validator:** `node tools/validate-content.js msse-intel --strict` gives 0 errors and 1 warning. The warning is the old `pyq-accept` warning on pss-pyq-2018 pruaz9g6bl, which is outside this batch.
- **The other nine:** untouched. Since 853de6e7, the only content change is line 17 of `pss-pyq-2023.jsonl`. No other bank file or line differs, so all nine items are byte for byte what I passed.
- **Process note:** feedback line 4 asked for the solver to re-check this item as well. I have seen no solver note for round 3, so the coordinator should record whether one was done. I checked the item in full myself (print, diff, validator). The fix is my wording, unchanged, and touches no key, alt or hint, so I do not hold the item for it. (Operator: no solver re-run was done for round 3; the change is explanation-only, in the reviewer's own wording.)

**Verdict (round 3): PASS.** tl0qaqe70y passes, and the batch now passes 10 of 10.

- **Final promotable list (10):** msse-intel:meb2pglgi9, msse-intel:1n3siof5t4, msse-intel:tl0qaqe70y, msse-intel:fj7ev3iaw4, msse-intel:btsjxm7wq9, msse-intel:gqedg8itwv, msse-intel:qj4g8fb3ld, msse-intel:pbqxnbp7iq, msse-intel:ehms5lunh1, msse-intel:vj69ssbq7b.
  - All ten are `draft`, and the coordinator promotes them.
  - `tr.status` stays draft on all ten until the Marathi proofread, which now includes tl0qaqe70y's new MR last sentence.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - One explanation fault was found at review and fixed in round 3.
  - Across the whole batch, 1 of 10 items reached review with a blocking fault (0.3% to 44.5%).
- **Feedback:** no new line. Line 4 is correctly `fixed`. The minor lines 6 and 7 stay open, for batch 8 and the solver checklist.
