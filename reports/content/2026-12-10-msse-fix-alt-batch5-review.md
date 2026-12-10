# msse-intel alt-text batch 5: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt5`, `msse-fix-alt-batch5` @ 45dcc26d (working tree clean before this report). Compared with `origin/msse-fix-alt-batch4` (8d94d788) through the flag commit 1e3de5fa, author round 1 (6dc47ca4), the solve (d7f2ed64) and author round 2 (45dcc26d).
- **Inputs:**
  - the author report `2026-12-10-msse-fix-alt-batch5-author.md` (rounds 1 and 2);
  - the blind solve `2026-12-10-msse-fix-alt-batch5-solve.md`;
  - the feedback file `reports/content/feedback/msse-intel-fix-alt-batch5.jsonl` (lines 1 to 4);
  - my batch 4 review, for the standard;
  - the ten PNGs in `content/msse-intel/img/`.
- **Scope (10 items):**
  - `pup-pyq-2021.jsonl`: 6n1vqysms6 (Q40).
  - `pss-pyq-2024.jsonl`: q5pr77v1k0 (Q42).
  - `pup-pyq-2024.jsonl`: 1hruo90l0e (Q55), y0iv15yeud (Q56), znnlnrjvh9 (Q72), hfwi98dtsx (Q73).
  - `pss-pyq-2025.jsonl`: smbxvqcrj6 (Q53).
  - `pup-pyq-2025.jsonl`: g0o6q57gk5 (Q27), s7ar926nq0 (Q28), mm8wysqs29 (Q30).
- **What I did not do:** change anything in `content/`, change a status, or commit.
- **Scratch files:** `%TEMP%\alt5rev\`: `diff.js`, `show.js`, `crop.js` (my own zlib PNG crop with flip, mirror and half-turn transforms; I did not reuse the author's tools), `cue.js`, `fb.js`, `revext.js` and the crops.
- **Why the zoom matters this round:** the solver had no Bash and checked every image at ×1 only. I checked every deciding detail on zoomed crops (×1.1 to ×4). I also checked every "half turn", "mirror" and "flip" claim in the ten explanations against a transformed copy of the question figure, pixel for pixel.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| 6n1vqysms6 (2021 PUP Q40) | (1) agree | true | corrected, true | mh t3 → medium t2 | **PASS** |
| q5pr77v1k0 (2024 PSS Q42) | (4) agree | true | corrected, true | hard t4 → mh t3 | **PASS** |
| 1hruo90l0e (2024 PUP Q55) | (1) agree | true (old alt was wrong) | rewritten, true | mh t3 → medium t2 | **PASS** |
| y0iv15yeud (2024 PUP Q56) | (4) agree | true | rewritten, true | mh t3 (unchanged) | **PASS** |
| znnlnrjvh9 (2024 PUP Q72) | (3) agree | true | rewritten, true | mh t3 → medium t2 | **PASS** |
| hfwi98dtsx (2024 PUP Q73) | (4) agree | true | rewritten, true | mh t3 (unchanged) | **PASS** |
| smbxvqcrj6 (2025 PSS Q53) | (3) agree | true | rewritten, true | mh t3 → medium t2 | **PASS** |
| g0o6q57gk5 (2025 PUP Q27) | (4) agree | true | rewritten, true | mh t3 (unchanged) | **PASS** |
| s7ar926nq0 (2025 PUP Q28) | (1) agree | true | one sentence added; MR reworded in round 2, true | mh t3 → medium t1 (out of practice) | **PASS** |
| mm8wysqs29 (2025 PUP Q30) | (3) agree | true | corrected, true | mh t3 → medium t2 | **PASS** |

There are three new non-blocking feedback lines (section 8):
- one author style line on mm8wysqs29;
- one batch note on the scripted cue rates;
- one solver checklist line.

None of them touches a key, introduces a cue through the alt, or flags a statement that leads to a wrong option.

## 1. What changed (bookkeeping)

I ran a field-level diff (`diff.js`) of every line in the five files across the four commits, using `git show <ref>:`.

- **Line counts:** unchanged (54, 57, 56, 68 and 60 records). No line outside the ten changed.
- **Other paths:** `git diff --stat origin/msse-fix-alt-batch4 HEAD` lists only the five content files, the author and solve reports and the two feedback files. Nothing under `content/_pyq-keys/` or `content/msse-intel/img/`.
- **Flag commit (1e3de5fa):** `review.status` (approved → flagged) and one appended `review.log` entry, on all ten.
- **Author round 1 (6dc47ca4), on all ten:**
  - `rev` +1, with `content.mr.tr.rev` moved with it;
  - `fig.alt`;
  - explanations (EN and MR);
  - `review.status` (flagged → draft);
  - one appended `review.log` entry;
  - one appended `revisions` entry.
- **Round 1 hints (EN and MR):** nine items, all except 6n1vqysms6. That matches the author report this time (batch 4 line 8 is answered).
- **Round 1 levels:** 6n1vqysms6, q5pr77v1k0, 1hruo90l0e, znnlnrjvh9, smbxvqcrj6, s7ar926nq0 and mm8wysqs29. On each, `difficulty.label`, `difficulty.toughness` and the pack level agree.
- **Solve commit (d7f2ed64):** no content line changed.
- **Author round 2 (45dcc26d):** s7ar926nq0 only, `content.mr.explanation` and the last `revisions` entry. No rev bump and no `review.log` entry.
- **Revisions extended, not re-bumped (`revext.js`):** the s7ar926nq0 entry keeps its `rev`, `at` and `by`. Its note starts with the round 1 note byte for byte, followed by " Round 2 (solver, …)". The earlier entries and `review.log` are identical to the solve commit.
- **History:** on all ten, the base `review.log` and `revisions` arrays are exact prefixes of the new ones.
- **Revs now:** 6n1vqysms6 rev 4 (`tr.rev` 4); the other nine rev 2 (`tr.rev` 2). That is one bump per item. `tr.status` is draft on all ten.
- **Unchanged on all ten, in EN and MR:**
  - stem, options and `key`;
  - `fixedOrder` (true), `fig.src` and `fig.kind`;
  - provenance, including `key_note`, which matches every stored key;
  - notes.
- **Feedback files (`fb.js`):**
  - batch 5 lines 1 to 4 changed only by adding `status`, `fixedIn` and `note`;
  - batch 4 lines 8 and 9 likewise; line 11 (the solver's reply to my line 10) is appended. Each `issue` and `fix` is byte-identical.
- **Allowed set:** every changed field is in the allowed set.

## 2. Keys: solved from the image before reading the alt

I solved each item from the PNGs and zoomed crops before comparing with the alt and the key. For every reflection item I also made a top-to-bottom flip, a left-right mirror and a half turn of the question figure and laid it against the answers. All ten agree with the stored key and with MSCE's final key in `key_note`. In every item exactly one option survives.

- **2021 PUP Q40 (water):**
  - The flipped question figure is exactly (1): the cross is in the lower square, the circle is above the level line, and the white triangle is below it, pointing down.
  - (2) has a black triangle. (3) has the cross moved down but the triangle and circle where they were. (4) has the circle above and the white triangle below, still pointing up.
- **2024 PSS Q42 (water):**
  - The flipped question figure is exactly (4). The mirrored question figure is exactly (2).
  - (3) has the fish and heart in their half-turn places (fish lower left, heart upper right), but the crescent is unchanged at the lower right.
  - At ×2, (1) and (4) have the same fish and heart. In (1) the crescent's tips are at the top and the right, it bulges to the lower left, and its hollow faces the upper right. In (4) it bulges to the upper right and its hollow faces the lower left.
- **2024 PUP Q55 (water):** the flip is exactly (1), the mirror exactly (2), and the half turn exactly (3). In (4) the head is at the bottom, with the snout pointing down.
- **2024 PUP Q56 (water, letters):**
  - The flipped question figure is exactly (4): ЬʁИ, with the P and R stems on the left, the bowls at the bottom right and the N reading as И.
  - At ×2.2, (1) and (2) have a half-turned R (stem on the right, bowl at the bottom left, leg at the top left). (2) also has a normal N. (3) has a half-turned P (stem on the right).
- **2024 PUP Q72 (mirror):**
  - The mirrored question figure is exactly (3).
  - (2) is the same plus a small black arched mark just right of the arrow's foot.
  - The half turn is exactly (1) and the flip exactly (4).
- **2024 PUP Q73 (mirror, digits):**
  - At ×2.5, (4) reads as a reversed 9, a reversed 6 and a reversed 7.
  - (1) reads as a reversed 7, a reversed 6 and a normal 9, in the question's order.
  - (2) has a normal 6 in the middle. (3) has a normal 9 in the middle.
- **2025 PSS Q53 (water):**
  - At ×4 the flipped question fish is exactly (3)'s fish: facing right, level stripes on the upper fin, upright stripes on the lower fin, the thick band just above the lower fin, the thick edge on the lower tail lobe, and the white band behind the head.
  - (1) and (4) face left, with the question's fin layout and no tail edge. (4) keeps the neck at the top.
  - (2) faces right, but its lower fin has slanting stripes, its tail has no thick edge and it has no white band.
- **2025 PUP Q27 (mirror, digits):**
  - (4) reads as a reversed 5, a reversed 9 (stem on the left) and a reversed 2.
  - The half turn of the question figure is exactly (1).
  - (2) has a 6 in the middle and (3) a normal 9.
- **2025 PUP Q28 (mirror, letters):**
  - At ×2, (1) reads Y, Я, Ɔ: the C opens left, the R's stem is on the right with its bowl at the top left, and the Y is upright.
  - (2), (3) and (4) all keep C, R, Y with a top-to-bottom-flipped R.
  - (2) has the C opening left and the Y's fork at the bottom. (3) has the Y upright. (4) has the Y's fork at the bottom. (4) is in fact the water image, a trap for a pupil who mixes up the two reflections.
- **2025 PUP Q30 (water, digits):**
  - The flipped question figure is exactly (3). The half turn is exactly (1). (4) is the question figure unchanged.
  - (2) has a left-right reversed 6 (∂), with the same 7 and 1 as (3).
  - At ×2.7 the flipped 7's stroke leaves the bar's right end, as the alt says.

## 3. Alt text against the print

I checked every clause of every alt against the crops. All are true to the print and enough to solve blind. The old 1hruo90l0e alt ("leaping up to the right") was wrong, as the author said, and is gone.

- **Q40:** the left column, the large triangle, the level line, and the triangle's colour and direction in all four answers are true. The lead-in "every one with the cross in the lower square" is true of all four, so it does not separate them.
- **Q42:** the fish, heart and crescent slots are true for the question figure and all four answers. The crescent clause ("bulging to the lower left, hollow side facing the upper right" against "bulging to the upper right, hollow side facing the lower left") carries the only difference between (1) and (4).
- **Q55:** the head, snout and tail are as stated for all four answers. The eye is common to all four and stated once.
- **Q56:** the P, R and N clauses are true for all four answers. "In that order" is true of all four.
- **Q72:** the hook, dot, arrow and "other marks" slots are true. (2)'s arched mark is placed correctly.
- **Q73:** the loop, stem, curl and 7-stroke clauses are true digit by digit in all four answers.
- **Q53:** all seven slots are true at ×4 in all four answers, including the two small ones (the tail's thick edge and the white band). The fin stripes alone decide (2) against (3), so no answer depends on the smallest detail.
- **Q27:** every digit clause is true. (1)'s "bowl at the top bulging left, flat bar at the bottom" is what the half-turned 5 shows.
- **Q28:** the order, C, R and Y slots are true for all four answers.
- **Q30:** every digit clause is true, including the two serif details (the flag's side and the 7's join end).
- **Same slots everywhere:** `cue.js` parses identical slot labels in the same order for the four answers on all ten items.
- **Visibility:** every digit, letter and label named is visible and unclipped: 7, 6, 9, 2, 5, 1, P, R, N, C, Y and (1) to (4).
- **Banned or key-cue words:**
  - Searched for: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed.
  - There are no hits in any of the ten alts.
  - "Mirror line" and "water line" name printed objects. No clause states a rule.

## 4. Explanations (EN and MR)

The test, as in batches 1 to 4: an explanation fails if it states something the print contradicts, or if it states a rule that, applied as written, leads to a wrong option.

**Transform claims (each checked against a transformed copy of the question figure):**

| Item | Claim | Check |
|---|---|---|
| 1hruo90l0e | (2) left-right mirror; (3) half turn | exact match, both |
| znnlnrjvh9 | (1) half turn; (4) flipped top to bottom | exact match, both |
| g0o6q57gk5 | (1) half turn | exact match |
| mm8wysqs29 | (1) half turn | exact match |
| q5pr77v1k0 | (2) left-right mirror | exact match |
| 6n1vqysms6 | (1) the flip; (3) cross moved, triangle and circle not | true |

**The author's four corrections:**
- **mm8wysqs29:** the old "Figure (1) is the mirror image" was false. A mirror keeps every digit upright, and (1) is the half turn. The fix is right.
- **6n1vqysms6:** the old "figure 3 is not flipped" was false, because (3)'s cross has moved down. The fix is right.
- **q5pr77v1k0:** the old text fitted (1) as well as (4). The new crescent sentence separates them, and is true.
- **1hruo90l0e:** the old alt was wrong. The new alt is true.

**Per item:**
- **6n1vqysms6, q5pr77v1k0, 1hruo90l0e, znnlnrjvh9, smbxvqcrj6:** every reason given for each distractor is true. Each leads only to the key. **Pass.**
- **y0iv15yeud:** "each letter is flipped top to bottom" can no longer be read as a half turn. "Option 1 puts the R's stem on the right" and "option 3 puts the P's stem on the right" are true. **Pass.**
- **hfwi98dtsx:**
  - "Option 1 keeps the order 7, 6, 9 and leaves the 9 unreversed" is true. At ×2.5 its 7 and 6 are reversed and its 9 is normal.
  - "Option 3 puts a 9 in the middle instead of a reversed 6" is true.
  - **Pass.**
- **g0o6q57gk5:** "each digit is reversed left to right, but no digit is flipped top to bottom" leads only to (4). The reasons for (1), (2) and (3) are true. **Pass.**
- **s7ar926nq0:** the EN is unchanged except for one added sentence, which is true. The round 2 MR, "प्रत्येक अक्षर डावे-उजवे उलटते: C डावीकडे उघडतो, R चे तोंड डावीकडे होते आणि Y तसाच राहतो", follows the EN clause by clause and cannot be read as upside down. **Pass.**
- **mm8wysqs29:**
  - The content is true.
  - **Style (not a fault):** the first EN sentence carries two colons ("…top to bottom only: the digits stay … and each is flipped top to bottom: the 6's loop …"). It reads heavily. Fix it when the item is next opened (feedback line 5).
  - The MR uses a semicolon and a colon, and is fine.
  - **Pass.**
- **Marathi:** all ten MR explanations match their EN clause by clause. The direction words (वर-खाली, डावी-उजवी, अर्धा फेरा) are the batch 3 and 4 wordings.
- **Style (not a fault):** the PSS 2024 and PUP 2024 items say "Option n", and the rest say "figure (n)". As in batch 4, this is not worth reopening.
- **Pre-existing, out of scope:** several notes read "MSCE MSCE …". Notes are not shown to students.

## 5. Levels

Both packs carry `practice.pyq.floor: true` (`packs/msse-4/pack.json`, and msse-7 likewise). In `core/pyq.js`, `belowFloor` keeps out of practice any past question rated easy or with toughness 1, and `inPractice` applies it. No item in this batch is labelled easy.

- **s7ar926nq0, mh t3 → medium t1: confirmed correct.**
  - (1) is the only option with the order reversed. (2), (3) and (4) all keep C, R, Y with a flipped R.
  - A pupil who knows only that a mirror reverses the order finds the key in one step. That is "decided by one obvious marker", so it plays easy.
  - Under the owner's no-easy rule (2026-11-20) it must not be served in practice. Toughness 1 does that through `belowFloor`.
  - It still appears in the 2025 PUP full paper as printed, which is right: a full paper must be complete.
  - The label stays medium, as on the 15 approved MSCE items that already use medium with toughness 1 (a6mpw6sf1x and others in 2021 and 2025 PUP). Medium t1 is the house way to keep a printed easy question in its paper and out of practice. It is not a mislabel.
- **6n1vqysms6, mh t3 → medium t2: agreed, and this reverses the 2026-12-07 "plays t3" call.**
  - (2) falls on its black fill and (3) on the unswapped pair. Only (4) is a trap: its triangle has to turn as well as move.
  - The left column is the same in all four answers, so it adds nothing.
  - This is the batch 4 medium shape (z6dr8tm66e, vc4u07rjyz).
  - The 2026-12-07 call was a one-notch cut from t4, made while the hint still named the flip. Under the batch 4 standard t2 is the consistent label.
  - It does not play easy, because (4) needs the triangle's direction carried through the flip.
- **q5pr77v1k0, hard t4 → mh t3: agreed.**
  - There is one change.
  - (2) and (3) fall on where the fish is.
  - The near-twin (1) needs the tilted crescent carried through the flip. That is the vdn8w7dh0p shape (mh t3).
  - It is not hard: once the fish is placed, nothing else is left to work out.
- **1hruo90l0e, mh t3 → medium t2: agreed, at the lower edge.**
  - (2) and (4) fall on the head.
  - The half-turn trap (3) against (1) is exactly the water rule (left and right stay).
  - It is not easy, because a pupil who confuses a water image with a half turn picks (3).
- **znnlnrjvh9, mh t3 → medium t2: agreed.** (1) and (4) fall on the hook. The near-twin (2) needs a careful look for the extra mark, which is the vc4u07rjyz shape.
- **smbxvqcrj6, mh t3 → medium t2: agreed.** (1) and (4) fall on the fish facing left. (2) against (3) needs the fins' stripes carried through the flip.
- **mm8wysqs29, mh t3 → medium t2: agreed.**
  - (4), unchanged, and (1), with the 1 first, fall at a glance.
  - (2)'s left-right 6 (∂ against ϱ) is the one trap.
  - That is easier than hfwi98dtsx and g0o6q57gk5, which keep two one-digit traps each.
- **y0iv15yeud, hfwi98dtsx, g0o6q57gk5, mh t3 (unchanged): agreed.**
  - In y0iv15yeud no option falls on the order, and (1)'s half-turned R looks like the flipped R at a glance.
  - hfwi98dtsx and g0o6q57gk5 each have one option that falls at a glance and two one-digit traps (the 3vw1xjeimq shape).
- **No hard item plays medium, and no medium item other than s7ar926nq0 plays easy.** s7ar926nq0 is correctly taken out of practice.

## 6. Hints

- **New (nine items):**
  - the generic water hint: q5pr77v1k0, 1hruo90l0e, smbxvqcrj6;
  - the generic mirror hint: znnlnrjvh9;
  - the letter hint: y0iv15yeud, s7ar926nq0;
  - **the new digit hint:** hfwi98dtsx, g0o6q57gk5, mm8wysqs29. EN "Compare each answer with the question figure one digit at a time." MR "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अंक घेऊन ताडून पाहा."
- **Old hints:** each one stated the method or a step: keep the order, read right to left, flip each digit, top and bottom swap. On q5pr77v1k0 the old hint pointed at the fish's eye, which removes (2) and (3).
- **Digit hint:** it names no direction, no order and no feature. It says nothing about the order or about which way to reverse. It is the letter hint with one word changed, and the Marathi is natural. **Passes.**
- **Kept:** 6n1vqysms6 ("Compare each answer with the question figure one part at a time."), generic and byte-identical to the base.
- **Hint-plus-options test:** the options are "Figure (n)". The only word shared with any hint is "figure". No hint, with the options, settles an option. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

This is my own scripted parse (`cue.js`) of the alt slots. Rank 1 is the longest. A guess is 25%. Ties are broken at random, as expected values.

| Item | (1) | (2) | (3) | (4) | Key | Slots in plurality (1/2/3/4) | Closest pair(s) (slots shared) |
|---|---|---|---|---|---|---|---|
| 6n1vqysms6 | **102** | 102 | 100 | 100 | 1 | **1**/1/0/1 | 1-2, 1-4, 2-4 (1 of 2) |
| q5pr77v1k0 | 216 | 215 | 216 | **216** | 4 | 2/0/0/**2** | 1-4 (2 of 3), unique, holds key |
| 1hruo90l0e | **71** | 72 | 72 | 66 | 1 | **0**/1/2/1 | 2-3, 3-4 (1 of 3) |
| y0iv15yeud | 163 | 163 | 164 | **164** | 4 | 3/2/2/**3** | 1-2, 1-4, 3-4 (2 of 3) |
| znnlnrjvh9 | 174 | 241 | **172** | 177 | 3 | 1/2/**3**/1 | 2-3 (2 of 3), unique, holds key |
| hfwi98dtsx | 259 | 259 | 262 | **259** | 4 | 1/2/2/**3** | 2-3, 2-4, 3-4 (2 of 3) |
| smbxvqcrj6 | 203 | 206 | **206** | 200 | 3 | 7/5/**5**/6 | 1-4 (6 of 7), unique, no key |
| g0o6q57gk5 | 209 | 222 | 225 | **225** | 4 | 1/3/2/**2** | 2-3, 2-4, 3-4 (2 of 3) |
| s7ar926nq0 | **126** | 130 | 128 | 131 | 1 | **2**/4/4/4 | 2-4, 3-4 (3 of 4) |
| mm8wysqs29 | 269 | 265 | **268** | 265 | 3 | 0/2/**2**/0 | 2-3 (2 of 3), unique, holds key |

My clause lengths, plurality counts and closest pairs reproduce the author's table exactly.

| Rule | Expected hits / 10 | Rate | vs guess | Call |
|---|---|---|---|---|
| Longest | 2.33 | 23% | −1.7 | no cue |
| Shortest | 2.33 | 23% | −1.7 | no cue |
| "Never the longest" removes the key | 2.33 | 23% | not near zero | no cue |
| Per-slot consensus | 3.83 | 38% | +13.3 | under threshold; print-inherent |
| Medoid (most slot agreements) | 3.83 | 38% | +13.3 | under threshold; print-inherent |
| Odd one out | 2.50 | 25% | 0 | no cue |
| "Never the odd one out" removes the key | 2.50 | 25% | not near zero | no cue (batch 4: 0%) |
| Near-twin, pick a member of a closest pair | 2.83 | 28% | +3.3 | no cue |
| Near-twin, key in a closest pair (author's form) | 5.67 | 57% | — | membership, not a pick; see below |
| Unique closest pair holds the key | 3 of 4 unique pairs | | | print-inherent |
| Most unigram share with the question text | 2.58 | 26% | +0.8 | no cue |
| "Never the least unigram share" removes the key | 1.58 | 16% | −9 | not near zero |
| Most bigram share | 2.00 | 20% | −5 | no cue |
| Least bigram share | 1.50 | 15% | −10 | no cue |

- **Nothing reaches the 15-point line.** No elimination rule is near zero.
- **Consensus and medoid fall from +50 (batch 4) to +13.3:**
  - In this batch MSCE built more distractors as whole transforms (a mirror, a half turn, an unchanged figure), so the key is less often the centre.
  - On 1hruo90l0e and s7ar926nq0 the key is the odd one out.
  - The pooled figure for batches 3 to 5 is 18.3 of 30 (61%). It comes from the print and is not an alt artefact (batch 3 line 12, batch 4 line 9).
- **Near-twin:**
  - Picking a member of a closest pair is near a guess (+3.3).
  - The author's 5.67 counts whether the key is in the closest pair. That is a membership rate, not a selection rule: a pupil still has to choose between two options.
  - Three of the four unique closest pairs hold the key (q5pr77v1k0, znnlnrjvh9, mm8wysqs29). Each is a one-detail near-twin in the print (the crescent, the extra mark, and the ∂ against ϱ).
  - **Ruling: print-inherent, not blocking.**
- **Disagreements between the reports:**
  - The author's "most unigram share" of 3.92 (+14) does not reproduce: I get 2.58 with my stopword list. The figure depends on the stopword list, and both are under the line.
  - The solver's hand-scored consensus of 4.0 and near-twin of 2.67 are within tie-breaking of mine.
- **Length:** the key is strictly longest in none. The one long clause, znnlnrjvh9 (2) at 241, belongs to a distractor and describes the print's real extra mark.
- **Key positions:** 1, 4, 1, 4, 3, 4, 3, 4, 1, 3. That is (1)×3, (2)×0, (3)×3, (4)×4. The key never takes position 2 in this batch. The positions are fixed by the print (`fixedOrder`, PYQ), so this is not a cue.
- **Other cue families:** not applicable. These include doubles and factor pairs, midpoints, precision, bounds, statement frequency, match lists and magnitudes. The options are figure labels and there is no generator, so the 500-seed sweep and generator `--check` do not apply.

## 8. Validator and feedback

- **Validator:** `node tools/validate-content.js msse-intel --strict --sweep`.
  - **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
  - **Result:** 0 errors, 1 warning: the existing `pyq-accept` on pruaz9g6bl (2018 PSS Q36), outside scope.
- **Batch 5 lines 1 to 4:**
  - Line 1 (s7ar926nq0 MR) is correctly closed as fixed. I checked the new MR against the EN and the print.
  - Lines 2 to 4 (two level confirmations and the cue note) are correctly `wontfix`, as information only.
- **Batch 4 lines:**
  - Line 8: the hints this round were diffed per item, and the counts match the report.
  - Line 9: the author pooled the cue rates.
  - Line 10 (reviewer to solver) is answered by the solver's appended line 11. The solver measured near-twin and the "never X" forms. I accept that answer. Line 10's own status stays as written, because the log is append-only.
- **Feedback:** I appended three lines (5 to 7) to `msse-intel-fix-alt-batch5.jsonl`. Lines 1 to 4 are unchanged.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 5 | mm8wysqs29 | author | info | style | the EN explanation's first sentence has two colons; split it when the item is next opened; no edit now |
| 6 | batch | author | info | cue-print-inherent | scripted rates: consensus/medoid +13.3, near-twin pick +3.3, no near-zero elimination; author's "most unigram 3.92" not reproduced (2.58, stopword-dependent); report the near-twin as a pick rate alongside membership |
| 7 | batch | solver | minor | cue-checklist / method | when Bash is refused, list each deciding detail that could not be zoomed (here smbxvqcrj6's tail edge and white band, mm8wysqs29's 7 join end, q5pr77v1k0's crescent) instead of stating "no key depends on a detail too small to see at ×1"; define the near-twin metric used |

## 9. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 10 passed items, rounded up to one. A second pick is given because a 1 to 2 item sample was asked for.
- **Pick 1:** the sorted passed ids are [1hruo90l0e, 6n1vqysms6, g0o6q57gk5, hfwi98dtsx, mm8wysqs29, q5pr77v1k0, s7ar926nq0, smbxvqcrj6, y0iv15yeud, znnlnrjvh9]. 20261210 mod 10 = 0, which picks **msse-intel:1hruo90l0e (2024 PUP Q55)**.
- **Pick 2:** from the remaining nine, floor(20261210 / 10) mod 9 = 5, which picks **msse-intel:s7ar926nq0 (2025 PUP Q28)**. That conveniently covers the medium t1 call.
- **1hruo90l0e, what to check:** open `content/msse-intel/img/pup-2024-p2-both-q55.png`.
  - The question dolphin should have its head at the upper left with the snout pointing left, and its tail at the lower right.
  - (1) should have the head at the lower left, the snout still pointing left and the tail at the upper right.
  - (2) should face right with the head at the top, (3) should have the head at the lower right with the snout pointing right, and (4) should have the head at the bottom with the snout pointing down.
  - The level should read medium (toughness 2). The alt should no longer say "leaping up to the right".
- **s7ar926nq0, what to check:** open `content/msse-intel/img/pup-2025-p2-both-q28.png`.
  - (1) should read Y, R, C, with the C opening to the left and the R facing left.
  - (2), (3) and (4) should all read C, R, Y with the R's bowl at the bottom.
  - The level should read medium (toughness 1). The question should not appear in msse-4 practice, but it should appear in the 2025 PUP full paper.

## Result

**PASS.**

- **Promotable now (10):** msse-intel:6n1vqysms6, msse-intel:q5pr77v1k0, msse-intel:1hruo90l0e, msse-intel:y0iv15yeud, msse-intel:znnlnrjvh9, msse-intel:hfwi98dtsx, msse-intel:smbxvqcrj6, msse-intel:g0o6q57gk5, msse-intel:s7ar926nq0, msse-intel:mm8wysqs29.
  - All are `draft` and go to approved through the coordinator, with this report, the solve and the author report as evidence.
  - s7ar926nq0 is promotable at medium t1. It stays out of practice through the PYQ floor and appears in the 2025 PUP full paper.
  - `tr.status` stays draft pending the usual Marathi proofread: ten changed MR explanations (s7ar926nq0 revised again in round 2) and nine new MR hints, including the new digit hint wording.
- **Held:** none.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - **Key errors:** 0 of 10 (0% to 30.8%).
  - **Alt-text errors:** 0 of 10 (0% to 30.8%).
  - **Explanation errors:** 0 of 10 open. Three false explanations and one wrong alt were found and fixed by the author, and each fix is confirmed against the print.
  - **Notes:** one info-level style line, one info-level batch cue note and one minor solver method line. None blocks.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
