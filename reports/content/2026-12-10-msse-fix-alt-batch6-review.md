# msse-intel alt-text batch 6: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt6`, `msse-fix-alt-batch6` @ 7aa30655 (working tree clean before this report). Compared with `origin/msse-fix-alt-batch5` (387964bb) through the flag commit e4228880, author round 1 (e3d7fea3), the solve (471b8931) and author round 2 (7aa30655).
- **Inputs:**
  - the author report `2026-12-10-msse-fix-alt-batch6-author.md` (rounds 1 and 2);
  - the blind solve `2026-12-10-msse-fix-alt-batch6-solve.md`;
  - `reports/content/feedback/msse-intel-fix-alt-batch6.jsonl` (lines 1 to 4);
  - my batch 4 and 5 reviews, for the standard;
  - the ten PNGs in `content/msse-intel/img/`.
- **Scope (10 items):**
  - `pss-pyq-2018.jsonl`: umpu4gwwcj (Q59), 8swy6i26fs (Q75).
  - `pss-pyq-2019.jsonl`: 36r9ohm0r3 (Q28), eee37ond38 (Q29).
  - `pss-pyq-2021.jsonl`: 7kv2d7vuvf (Q48), mocz1pmq25 (Q49), du0mv4l6fu (Q63), pk8cirhu5c (Q64), xd02pi7stp (Q65).
  - `ups-pyq-2026.jsonl`: d37o85p7qn (Q45, April 2026 paper, reserved for full papers).
- **What I did not do:** change anything in `content/`, change a status, or commit.
- **Scratch files:** `%TEMP%\alt6rev\`: `diff.js`, `show.js`, `batch.js` (drives my batch 5 `crop.js` with flip, mirror and half-turn transforms), `cue.js`, `prec.js`, `prec2.js`, `fb.js`, `notes.js`, `append.js` and the crops. I did not use the author's (`%TEMP%\alt6\`) or the solver's (`%TEMP%\alt6-solve\`) scripts.
- **Zoom:** I checked every deciding detail on zoomed crops (×1.3 to ×5), including the ones the solve left at ×1: all of Q75 (×2.2), all of Q64 (×1.3), Q59 (3), Q63 (1), Q65 (3) and (4), and Q45 (1) and (2).

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| umpu4gwwcj (2018 PSS Q59, mirror) | (1) agree | true | corrected, true | mh t3 → medium t2 | **PASS** |
| 8swy6i26fs (2018 PSS Q75, hidden figure) | (3) agree | true | rewritten, true | hard t4 → medium t2 | **PASS** |
| 36r9ohm0r3 (2019 PSS Q28, odd one out) | (4) agree | true (old alt missed a mark) | rewritten, true | hard t4 (kept) | **PASS** |
| eee37ond38 (2019 PSS Q29, odd one out) | (4) agree | true | corrected, true | hard t4 → medium t2 | **PASS** |
| 7kv2d7vuvf (2021 PSS Q48, identical figure) | (4) agree | true (round 2 base wording) | rewritten, true | hard t4 → medium t2 | **PASS** |
| mocz1pmq25 (2021 PSS Q49, complete the figure) | (1) agree | true | rewritten, true | hard t4 → mh t3 | **PASS** |
| du0mv4l6fu (2021 PSS Q63, mirror, Devanagari) | (4) agree | true | corrected, true | mh t3 → medium t2 | **PASS** |
| pk8cirhu5c (2021 PSS Q64, water, letters) | (2) agree | true | corrected, true | hard t4 → medium t2 | **PASS** |
| xd02pi7stp (2021 PSS Q65, water) | (1) agree | true | rewritten, true | mh t3 → medium t2 | **PASS** |
| d37o85p7qn (2026 UPS Q45, mirror, digits) | (4) agree | true | corrected, true; **MR proofread: passes** | mh t3 → medium t2 | **PASS** |

I added four new non-blocking feedback lines (section 9):
- a batch cue ruling and scoring-basis note, to the author;
- a bookkeeping note on 8swy6i26fs's `notes`, to the author;
- an optional alt wording note on d37o85p7qn, to the author;
- a method line, to the solver.

None of them touches a key, introduces a cue through the alt, or flags a statement that leads to a wrong option.

## 1. What changed (bookkeeping)

I ran a field-level diff (`diff.js`) of every line in the four files at all five refs, using `git show <ref>:`.

- **Line counts:** unchanged (58, 59, 61 and 57 records). No line outside the ten changed.
- **Other paths:** `git diff --stat origin/msse-fix-alt-batch5 HEAD` lists only:
  - the four content files;
  - the author and solve reports;
  - the batch 5 and batch 6 feedback files.
  - Nothing under `content/_pyq-keys/` or `content/msse-intel/img/` changed (checked by path).
- **Flag commit (e4228880):** on all ten, `review.status` (approved → flagged) and one appended `review.log` entry.
- **Author round 1 (e3d7fea3), on all ten:**
  - `rev` +1, with `content.mr.tr.rev` moved with it;
  - `fig.alt`;
  - explanations (EN and MR);
  - `review.status` (flagged → draft);
  - one appended `review.log` entry;
  - one appended `revisions` entry.
- **Round 1 hints (EN and MR):** exactly 7kv2d7vuvf and d37o85p7qn, as the report says.
- **Round 1 levels:** nine items, all except 36r9ohm0r3. On each, `difficulty.label`, `difficulty.toughness` and `packs.msse-7.level` agree.
- **Solve commit (471b8931):** no content line changed.
- **Author round 2 (7aa30655):**
  - 8swy6i26fs: level fields, the last `revisions` entry and `notes`;
  - eee37ond38: level fields, `fig.alt` and the last `revisions` entry;
  - 7kv2d7vuvf: `fig.alt`, EN and MR explanations, and the last `revisions` entry.
  - No rev bump and no `review.log` entry.
- **Revisions extended, not re-bumped:** on all three, the round 2 entry keeps its `rev`, `at` and `by`. Its note starts with the round 1 note byte for byte, followed by " Round 2 (2026-12-10, …)". `review` is identical to the solve commit.
- **History:** on all ten, the base `review.log` and `revisions` arrays are exact prefixes of the new ones.
- **Revs now:** one bump per item.
  - 8swy6i26fs, 7kv2d7vuvf, mocz1pmq25 and d37o85p7qn are at rev 2.
  - The other six are at rev 3.
  - `tr.rev` equals `rev` on all ten.
  - `tr.status` is draft on nine, and "reviewed" on d37o85p7qn (unchanged; see section 4).
- **Unchanged on all ten, in EN and MR:**
  - stem, options and `key`;
  - `fixedOrder` (true), `fig.src` and `fig.kind`;
  - provenance, including `key_note`, which matches every stored key.
- **Relabel count:** "11 relabels" is 11 level moves on 9 items: 9 in round 1, plus 8swy6i26fs and eee37ond38 again in round 2. Every move is downward.
- **One exception to the allowed set: the 8swy6i26fs `notes` append in round 2.**
  - The author's own round 1 report (line 46) says `notes` is outside the allowed field set, and round 1 left it alone for that reason. Round 2 then appended to it at the solver's suggestion, without saying why the field was now allowed.
  - The append is safe: the old text is kept byte for byte (`notes` starts with the round 1 value), and the new sentence is true. I checked all six triangles at ×2.2.
  - It is internal: notes are not shown to students.
  - **I accept it.** It is append-only and corrects a stale statement. I record the exception (feedback line 6) so that the next one is cleared with the coordinator first.
- **Feedback files (`fb.js`):**
  - batch 6 lines 1 to 3 changed only by adding `status`, `fixedIn` and `note`;
  - batch 5 line 6 likewise;
  - batch 4 is unchanged;
  - each `issue` and `fix` is byte-identical.

## 2. Keys: solved from the image before reading the alt

I solved each item from the PNGs and zoomed crops before comparing them with the alt and the key. For each mirror and water item I laid a mirrored, flipped or half-turned copy of the question figure against the answers. All ten agree with the stored key and with MSCE's final key in `key_note`, and in every item exactly one option survives.

- **Q59 umpu4gwwcj (mirror):**
  - The mirrored question figure is (1): black cap at the top, hatched cap at the bottom, loop on the left, circle on its stem on the right, and the left half of the middle circle black.
  - (2) is the question figure unchanged.
  - (3) lies on its side, with the lower half of the middle circle black (×2).
  - (4) has the caps swapped and the right half still black (×3).
- **Q75 8swy6i26fs (hidden figure):**
  - At ×2.2 all six triangles fit the alt: going clockwise round the hexagon, each has its circle at the first outer corner and its star at the second, and its cross beside the centre arc.
  - Three triangles stand point-up: upper-left, upper-right and bottom.
    - Only the upper-left one has its centre corner at the lower right. It has the star at the top, the circle at the lower left and the cross by the arc, which is (3).
    - The upper-right triangle has its arc at the lower left, and the bottom one has its arc at the top. Neither matches any option.
  - The answer is unique even if the triangles could be turned: (1) and (2) separate the cross from the arc, and (4) has no arc.
- **Q28 36r9ohm0r3 (stars):**
  - At ×1.4 and ×3, the clockwise order from the dot is dot, asterisk, crossed tip, black tip, triangle in (1), (2) and (3).
  - In (4) it is dot, triangle, asterisk, black tip, crossed tip. That is neither a turn nor a mirror of the other three.
- **Q29 eee37ond38 (coins):**
  - At ×2, (3) is (1) turned half a turn, cell for cell and rim included. (2) is (1) tilted.
  - In (4) the hatched rim is on the side away from the bar, and the strip-side cells hold a striped square and a plain circle.
- **Q48 7kv2d7vuvf (identical figure):**
  - At ×2.2, (4) matches the question figure line for line.
  - In (1) and (2) the stick stops at the cup's dip and the base has a long neck. In (2) the loops also rise into the cup.
  - In (3) the cup's top edges slope up to their ends, and the cup sits lower in the hexagon.
- **Q49 mocz1pmq25 (complete the figure):**
  - At ×5, the question figure's upper-left quarter has a tall block beside the upright line, a notch curving down, and a low step beside the level line. In the lower quarters the notch curves up.
  - Mirrored into the top-right quarter, that is exactly (1)'s corner.
  - (3)'s notch curves towards the left edge. (2)'s hexagon line has no level part. (4)'s line from the corner is steep.
- **Q63 du0mv4l6fu (mirror, साक्षर):** I checked the क्ष of every figure at ×5.
  - In the question figure the loop is on the left and the dotted stroke slants up to the right.
  - The mirrored copy is exactly (4): loop on the right, stroke up to the left.
  - (2)'s stroke slants down to the left.
  - (1) is the half turn: स at the top and the stroke down to the left.
  - (3) has the mirrored letters, but its band still bulges to the left.
- **Q64 pk8cirhu5c (water, letters):**
  - At ×1.3, (2) is the flip: a reversed Z and a W in the top row, И and Ƨ in the bottom row.
  - (1) has a normal N, (3) a normal M, and (4) keeps N and S in the top row.
- **Q65 xd02pi7stp (water):**
  - At ×2, the flipped question figure is exactly (1), and the mirrored question figure is exactly (4).
  - (2) is (1) plus a thin curved line across the lower-left lobe.
  - (3) matches the half-turned copy part for part: the flower at the lower right, the band from the top-left corner, the same doubled lobes and the same inner lines.
- **Q45 d37o85p7qn (mirror, digits):**
  - At ×2, the mirrored question figure is exactly (4).
  - (1)'s arrow is unmoved, at the bottom left pointing up to the right.
  - (2) has each digit mirrored but in the order २, ३, ६.
  - (3) has two corner lines (×4).

## 3. Alt text against the print

I checked every clause of every alt against the crops. All are true to the print and enough to solve blind. On my read of the alt alone, each leaves exactly the stored key.

- **36r9ohm0r3:** the old alt listed four marks; there are five (the crossed tip). The new alt is right.
- **eee37ond38 (2), round 2:** "the lower-left half" is right. On the print the hatching runs from about 10:30 round to about 5 o'clock, which centres it on the lower left, beside the bar on the lower-left side. The old "left half" was looser. **The wording is right** (cue effect in section 7).
- **7kv2d7vuvf, round 2 base wording:**
  - The new alt for the question figure says the stick widens into the base, and the base's shoulders sit just under the inner loop, behind the outer loop.
  - At ×2.2 that is what the print shows. The stick lines flare out at about the level of the inner loop's bottom, inside the outer loop, and the outer loop's bottom crosses the top of the base. (3) and (4) are the same.
  - In (1) and (2) the flare is well below the loops, with a long neck showing.
  - "Straight-sided block" undersold the print, and it is gone from the alt and from both explanations.
- **d37o85p7qn digit shapes:** the alt describes shapes, not digit names, and every shape clause is true. One wording point is not a fault:
  - The question figure's ६ is "curves bulging left". The mirrored ६ in the answers is "two bowls bulging right", the words used for the question's ३.
  - That is true to the print, where a mirrored ६ looks exactly like the ३. But the shape words do not carry through the mirror, and a blind solver has to match on the bulge and blob slots.
  - Those slots leave only (4), and no reading of the shape words points to another option. Optional wording is in feedback line 7.
- **Parallel slots:** `cue.js` finds identical slot labels in the same order for all four answers on nine items. 36r9ohm0r3 is the exception: its slots are point positions, which is unavoidable at four tilts.
- **Visibility:** every mark, letter, digit and label (1) to (4) named in an alt is visible and unclipped.
- **Banned or key-cue words:**
  - I searched for: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed and identical.
  - There are no hits in any of the ten alts.
  - "Mirror line" and "water line" name printed objects.

## 4. Explanations (EN and MR), and the d37o85p7qn Marathi proofread

The test is the same as in batches 1 to 5: an explanation fails if it states something the print contradicts, or a rule that, applied as written, leads to a wrong option.

**The author's corrections (each confirmed against the print):**
- **umpu4gwwcj:** "the dotted bottom mark" was false, because the cap is hatched.
- **eee37ond38:** "not in the same order" did not say what differs. The new text names both differences.
- **du0mv4l6fu:** "flip it upside down or leave letters unturned" fitted none of the options. The new text gives each fault, and (1) as the half turn is exact.
- **pk8cirhu5c:** "upside down" could be read as a half turn, which leaves N and S unchanged and points to (1). It now says "top to bottom".
- **d37o85p7qn:** "(2) does not show the digits correctly reversed" was false. Each digit in (2) is mirrored, and only the order is kept.

**Per item:**
- **8swy6i26fs, 36r9ohm0r3, 7kv2d7vuvf (round 2 text), mocz1pmq25 and xd02pi7stp:** every reason given for each distractor is true, and each leads only to the key.
- **xd02pi7stp (3):** described, not called the half turn. It does match the half-turned copy at ×2, but describing it is the safer choice.
- **Marathi:** all ten MR explanations match their EN clause by clause. The direction words are the batch 3 to 5 wordings.
- **7kv2d7vuvf round 2 MR:** "तळाचे खांदे (जिथे दांडी रुंद होऊन तळ बनते) आतल्या फासाच्या लगेच खाली, बाहेरच्या फासामागे" follows the EN. No "ठोकळा" or "बाटली" is left.
- **Style (not a fault):** du0mv4l6fu, pk8cirhu5c and xd02pi7stp write "Figure 4", while the others write "Figure (4)". The solver noted this too. It is not worth a rev.

**d37o85p7qn Marathi proofread (ships at `tr.status` "reviewed"):**
- **`content.mr.explanation`:** "उजवीकडील आरशात डावी-उजवी बाजू बदलते: अंकांचा क्रम डावीकडून ६, ३, २ होतो आणि प्रत्येक अंक उलट दिशेला तोंड करतो, कोपऱ्यातील रेघा वर-डावीकडच्या कोपऱ्यात जातात आणि तीनच राहतात, आणि बाण खाली-उजवीकडच्या कोपऱ्यात जाऊन वर-डावीकडे दाखवतो. आकृती (4) मध्ये सर्व भाग असेच आहेत. आकृती (1) मध्ये बाण खाली-डावीकडेच राहून वर-उजवीकडे दाखवतो, आकृती (2) मध्ये प्रत्येक अंक उलट दिशेला आहे पण क्रम २, ३, ६ तसाच आहे, आणि आकृती (3) मध्ये कोपऱ्यात तीनऐवजी दोनच रेघा आहेत."
  - **Correct:** every clause matches the print (section 2).
  - **Matches the EN clause for clause:**
    - the order ६, ३, २ from the left;
    - each digit facing the other way;
    - the lines moving to the top left and staying three;
    - the arrow at the bottom right, pointing up to the left;
    - (4) shows every part this way ("सर्व भाग असेच आहेत");
    - the reasons for (1), (2) and (3).
  - **Natural:**
    - The spelling, the agreement (रेघा … जातात … राहतात, बाण … दाखवतो, अंक … करतो) and the case endings (डावीकडच्या कोपऱ्यात, तीनऐवजी) are right.
    - "तीनच राहतात" reads as "stay three". It sets up the contrast with (3)'s "दोनच".
    - "वर-डावीकडे दाखवतो" for "points up to the left" is the wording of the old explanation, which was read at import. It is idiomatic enough, so I make no change.
  - The digits are Devanagari, and the option numbers are written as "आकृती (n)", as in MSCE's printed options.
- **`content.mr.hint`:** "प्रत्येक उत्तराकृती प्रश्नाकृतीशी एकेक भाग घेऊन तुलना करा."
  - It is correct and natural, and matches the EN ("Compare each answer with the question figure one part at a time.").
  - It is byte-identical to the hint already shipped on du0mv4l6fu, pk8cirhu5c and xd02pi7stp.
- **Result: no fix needed. d37o85p7qn passes.**
  - Its notes record "reviewed" on 2026-12-06 on the basis "read by the solver and quality reviewer". This proofread meets that basis for the two new strings.
  - I did not change `tr.status`.
  - Pre-existing and out of scope: the notes carry both "tr.status draft until a human proofreads it" and the later "tr.status reviewed on 2026-12-06". Notes are not shown to students.

## 5. Levels

Both packs carry `practice.pyq.floor: true`, so an item rated easy or with toughness 1 stays out of practice. No item here is easy or t1, so all ten are served.

To compare with same-shape approved items, `prec.js` and `prec2.js` tally the approved figure items in the bank by type:

| Type | Approved items with a figure |
|---|---|
| Odd one out | 23: 11 hard t4, 9 mh t3, 1 medium t2, 2 medium t1 |
| Hidden figure | 8: 7 hard t4, 1 mh t3 |
| Identical figure | 24: 16 mh t3, 4 medium t2, 3 hard t4, 1 medium t1 |
| Complete the figure | 10: 5 mh t3, 5 hard t4 |
| Water | 20: 16 mh t3, 3 medium t2, 1 hard t4 |
| Mirror | 28: 20 mh t3, 7 medium t2, 1 hard t4 |

- **umpu4gwwcj, du0mv4l6fu, xd02pi7stp and d37o85p7qn, → medium t2: agreed.**
  - In each, two options fall at a glance and one one-detail trap is left: (4)'s swapped caps, (2)'s dotted stroke, (2)'s thin line and (3)'s two corner lines.
  - That is the znnlnrjvh9 and 1hruo90l0e shape from batch 5. None plays easy, because the trap has to be checked part by part.
- **7kv2d7vuvf, hard t4 → medium t2 (two notches): agreed.**
  - Two gross markers decide it: the stick's height removes (1) and (2), and the cup's shape removes (3).
  - That is the q953e39x8c and 8u7hgqclvr shape (medium t2).
  - It is not easy, because it takes two separate checks, and not mh, because neither difference is fine.
- **pk8cirhu5c, hard t4 → medium t2 (two notches): agreed.**
  - (4) falls on the rows. (1) and (3) each show one plainly normal letter among reversed ones.
  - That is the sd9zvawss4 shape (water letters, medium t2). Hard was far too high.
- **mocz1pmq25, hard t4 → mh t3: agreed.** (2) and (4) fall on a line. The near-twin (3) needs the notch carried over from the other quarters, and the bank has five complete-the-figure items at mh t3.
- **8swy6i26fs, → medium t2: agreed, with a note that it is the first medium hidden-figure item.**
  - The other eight hidden-figure items are tangles, where lines have to be traced through a crowded figure. That is why they are hard or mh.
  - This one is a lookup instead:
    - the answer triangle already stands in the hexagon as the answers do;
    - one pairing (the cross beside the arc), visible in all six triangles, removes all three distractors.
  - So mh t3 would overstate it.
  - It is not easy, because the pairing has to be read off the hexagon, not off the options.
- **eee37ond38, → medium t2: agreed, at the lower edge.**
  - One per-coin relation decides it: is the hatched rim on the bar's side? The same-tilt pair (1) and (4) shows the relation side by side.
  - It is not easy. To say which of (1) and (4) is the odd one, the pupil has to check (2) and (3) at their tilts, and (3) is a half turn.
  - The bank already has one medium t2 odd-one-out item (5x5p43gx6p, faces), so medium is not new for the type. meb2pglgi9 and 7s5uyryn6k (mh t3), the author's precedents, need a cyclic order or a mirror traced, which this item does not.
- **36r9ohm0r3, hard t4 (kept): agreed, at the lower edge.**
  - Five marks on stars at four tilts; the odd one shows only when the cyclic order is traced.
  - The approved cyclic-mark odd-one-out items with three or four marks are hard t4: eqd9nmeuc1, e0hqktzvzj, trcx11cfzr and e15hmopxqr.
  - The solver's shortcut (check the dot's neighbours) exists in those items too, and a pupil has to find it.
  - It does not play medium against its bank neighbours, so I do not cut it.
- **No hard item plays medium, and no medium item plays easy.**

## 6. Hints

- **Replaced (two items):**
  - 7kv2d7vuvf's old hint, "Compare the top, the middle and the base…", listed exactly the parts where the differences lie.
  - d37o85p7qn's old hint, "Check the corner marks first…", pointed at the detail that decides (3) against (4).
  - Both now carry the generic part hint, in the EN and MR wording already shipped on the 2021 items. **Pass.**
- **Kept (eight items):** each names a method and no deciding feature:
  - picture it in the mirror, one part at a time;
  - compare with the six triangles one at a time;
  - find what three share;
  - note where each line reaches the missing quarter;
  - the generic part hint.
- **mocz1pmq25's hint:** it names lines, not the notch. With the options it does not settle (1) against (3).
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". The only word a hint shares with them is "figure" / "आकृती". No hint, with the options, settles an option. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

This is my own scripted parse (`cue.js`), with the author's stoplist and ties broken at random, as expected values. A guess is 25%. I score in two ways:
- **literal:** slot strings compared by position, which is what a blind cue-hunter reading the text sees;
- **rotation-aware:** for the two odd-one-out items only, each figure is compared relative to its own parts (36r9ohm0r3's marks clockwise from the dot; eee37ond38's rim side against the bar, and its cells).

| Item | Lengths (1/2/3/4) | Key | Plurality slots, literal | Closest pair, literal | Closest pair, rotation-aware |
|---|---|---|---|---|---|
| umpu4gwwcj | **109**/110/110/110 | 1 | **4**/3/0/3 | 1-2, 1-4 (2 of 5) | same |
| 8swy6i26fs | 108/108/**108**/87 | 3 | 2/2/**4**/3 | 3-4 (3 of 4), unique, holds key | same |
| 36r9ohm0r3 | 145/153/148/**149** | 4 | 1/2/0/**3** | 2-4 (2 of 5), unique, holds key | 1-2, 1-3, 2-3 (5 of 5); key alone |
| eee37ond38 | 245/275/247/**246** | 4 | 2/0/1/**3** | 1-4 (2 of 4), unique, holds key | 1-2, 1-3, 2-3 (4 of 4); key alone |
| 7kv2d7vuvf | 197/198/238/**212** | 4 | 3/3/3/**4** | 1-2, 3-4 (3 of 4) | same |
| mocz1pmq25 | **288**/283/305/268 | 1 | **3**/2/2/2 | 1-2, 1-3, 1-4 (2 of 3) | same |
| du0mv4l6fu | 148/148/145/**146** | 4 | 2/3/2/**3** | 1-2, 2-4, 3-4 (2 of 3) | same |
| pk8cirhu5c | 212/**212**/209/212 | 2 | 3/**4**/3/0 | 1-2, 2-3 (3 of 4) | same |
| xd02pi7stp | **215**/256/216/216 | 1 | **5**/4/1/2 | 1-2 (4 of 5), unique, holds key | same |
| d37o85p7qn | 244/244/242/**244** | 4 | 4/3/4/**5** | 1-4, 3-4 (4 of 5) | same |

| Rule | Literal | Rotation-aware | Author (mixed) | Call |
|---|---|---|---|---|
| Longest | 1.00 (−15) | 1.00 | 1.00 | no cue |
| Shortest | 2.00 (−5) | 2.00 | 2.00 | no cue |
| "Never the shortest" removes the key | 20% | 20% | | no cue |
| Per-slot consensus | **9.50 (+70)** | **7.50 (+50)** | 8.50 (+60) | above the line; print-inherent (ruled since batch 3) |
| Medoid | 9.50 (+70) | 7.50 (+50) | | as consensus |
| "Never the odd one out" removes the key | **0 / 10** | 2 / 10 | 1.00 / 10 | near zero literal; print-inherent (as batch 4, 0%) |
| Near-twin pick (random closest pair, random member) | **4.58 (+20.8)** | **3.58 (+10.8)** | 4.08 (+15.8) | above the line literal; print-inherent, see the ruling |
| Near-twin membership (key in a closest pair) | 10 / 10 | 8 / 10 | 8.17 | membership, not a pick |
| Unique closest pairs holding the key | 4 of 4 | 2 of 2 | 3 of 3 | print-inherent |
| Most unigram share with the question text | 3.50 (+10) | 3.50 | 3.08 | under the line |
| "Never the least unigram share" removes the key | 1.00 / 10 (10%) | 1.00 | 1.75 | low but not near zero; batches 5 and 6 pooled 2.58 / 20 (13%) |
| Most bigram share | 2.33 (−1.7) | 2.33 | 2.17 | no cue |
| Least bigram share | 2.50 (0) | 2.50 | 2.50 | no cue |

- **Reproduction:** my figures reproduce the solver's literal 4.58 near-twin exactly, and its 9.0 consensus plus the 0.5 from the round 2 nit.
- **The author's 4.08 and 8.5 mix the two bases without saying so.**
  - The author scores 36r9ohm0r3 rotation-aware, which removes its near-twin and consensus points.
  - The author scores eee37ond38 literally.
  - Applied consistently, the near-twin is 4.58 literal or 3.58 rotation-aware, and consensus 9.5 or 7.5. This is a reporting point only (feedback line 5).

**Ruling on the near-twin: print-inherent, not blocking.**
- **It is above the 15-point line on the literal basis (+20.8), and the bar for an alt artefact is high.** I rule it is not an alt artefact, for five reasons:
  1. **Every pair-making slot value is a real print feature,** checked on zoom: 8swy6i26fs (4)'s missing arc, xd02pi7stp (2)'s thin line, eee37ond38's same-tilt (1) and (4), and 36r9ohm0r3's triangle on the upper point in both (2) and (4).
  2. **The alts add no difference the print lacks.** The slots are parallel and in the same order for all four options on nine items. 36r9ohm0r3's position slots are forced by the tilts.
  3. **The mechanism is the print's.** MSCE built each distractor as the key with one part changed, so the key is the centre of the cluster, and a sighted pupil can apply the same strategy by looking. This is the same mechanism as consensus (+50 to +70), ruled print-inherent in batches 3, 4 and 5.
  4. **The literal surplus over the rotation-aware score is 36r9ohm0r3 and eee37ond38 alone.** On 36r9ohm0r3 the literal 2-4 pair is a coincidence of positions. On a relative-to-parts reading, the key on both items is the odd one out by design, which is the task itself.
  5. **No alt edit could remove it without making an alt false or insufficient.** These are past-paper items reproduced as printed (owner policy 2026-11-21).
- **The fault, to the extent there is one, sits in MSCE's item design.** We do not edit that.

**Ruling on the eee37ond38 round 2 wording: right.**
- "The lower-left half" is truer to the print than "the left half". It also agrees with the explanation's relation (the rim on the bar's side).
- It costs half a point of literal consensus (9.0 to 9.5 literal; 8.0 to 8.5 on the author's basis) and changes nothing on the rotation-aware basis. On that basis, (1), (2) and (3) are one coin both before and after the change.
- A true alt is not traded for a half point on a rate that is print-inherent.

**Other checks:**
- **"Never the odd one out" at 0 of 10 literal:** the same one-change design gives this. On the two odd-one-out items the key is the outlier by design, rotation-aware (2 of 10). This is print-inherent, as in batch 4.
- **Length:** the key is strictly longest in none. The two long distractor clauses describe real print content: eee37ond38 (2)'s tilt, and xd02pi7stp (2)'s extra line.
- **Key positions:** 1, 3, 4, 4, 4, 1, 4, 2, 1, 4, which is (1)×3, (2)×1, (3)×1, (4)×5. Every position is taken. The positions are fixed by the print (`fixedOrder`, past paper), so this is not a cue.
- **Other cue families:** not applicable. These include doubles and factor pairs, midpoints, precision, bounds, statement frequency, match lists and magnitudes, because the options are figure labels. There is no generator, so the 500-seed sweep and generator `--check` do not apply.

## 8. Validator

- **Command:** `node tools/validate-content.js msse-intel --strict --sweep`.
- **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Result:** 0 errors, 1 warning: the existing `pyq-accept` on pruaz9g6bl (2018 PSS Q36), which is outside this batch.

## 9. Feedback

**Earlier lines:**
- **Batch 6 lines 1 to 3** are correctly closed as fixed. I checked each fix on the print:
  - 8swy6i26fs and eee37ond38: relabelled;
  - eee37ond38: the alt nit taken;
  - 7kv2d7vuvf: the base wording.
- **Batch 6 line 4** (solver to reviewer) answers batch 5 line 7 and batch 4 line 10.
  - The solve lists what was left at ×1 and names its near-twin metric. I accept it.
  - I zoomed every detail it left at ×1, and all of them hold.
- **Batch 5 line 6** is correctly closed. The author now reports the pick rate beside membership, the unique pairs and the stoplist.
- **Batch 5 line 5** (mm8wysqs29 style) stays open. That item is not in this batch.

**New lines:** I appended four lines (5 to 8) to `msse-intel-fix-alt-batch6.jsonl`. Lines 1 to 4 are unchanged.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 5 | batch | author | info | cue-print-inherent | rulings: near-twin pick +20.8 literal / +10.8 rotation-aware, consensus +70 / +50 and "never odd one out" 0 / 10 literal, all print-inherent. The author's 4.08 and 8.5 mix rotation-aware scoring (36r9ohm0r3) with literal scoring (eee37ond38). State the basis per item, or report both columns. No item edit |
| 6 | 8swy6i26fs | author | info | bookkeeping / allowed-set | the round 2 `notes` append is outside the allowed set your round 1 report states. Accepted (append-only, true, internal). Next time, clear any out-of-set field with the coordinator and say so in the report |
| 7 | d37o85p7qn | author | info | alt-wording | optional, when next opened: the shape words don't carry through the mirror (the question's ६ is "curves bulging left", the mirrored ६ "two bowls bulging right"). Describe the question's ६ as "two bowls bulging left, blob at its lower right", and each mirrored ३ as "two bowls bulging left", so that shape, bulge and blob all mirror cleanly. No edit now (reserved item; true and solvable as is) |
| 8 | batch | solver | info | cue-checklist / method | line 1's fix asked for a `notes` edit, which is outside the batch's allowed field set, without flagging it. Check proposed fixes against the allowed set, and mark out-of-set ones for the coordinator. Otherwise the solve was thorough, and every detail it left at ×1 holds at zoom |

## 10. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 10 passed items, rounded up to one. A second pick is given because a 1 to 2 item sample was asked for.
- **Pick 1:** the passed ids, in sorted order, are [36r9ohm0r3, 7kv2d7vuvf, 8swy6i26fs, d37o85p7qn, du0mv4l6fu, eee37ond38, mocz1pmq25, pk8cirhu5c, umpu4gwwcj, xd02pi7stp]. 20261210 mod 10 = 0, which picks **msse-intel:36r9ohm0r3 (2019 PSS Q28)**.
- **Pick 2:** from the remaining nine, floor(20261210 / 10) mod 9 = 5, which picks **msse-intel:mocz1pmq25 (2021 PSS Q49)**.
- **36r9ohm0r3, what to check:** open `content/msse-intel/img/pss-2019-p2-both-q28.png`.
  - Go clockwise round each star from the black dot.
  - (1), (2) and (3) should read dot, asterisk, tip crossed by two lines, black tip, white triangle. (4) should read dot, white triangle, asterisk, black tip, crossed tip.
  - The level should read hard (toughness 4).
- **mocz1pmq25, what to check:** open `content/msse-intel/img/pss-2021-p2-both-q49.png`.
  - In the question figure's upper-left quarter, the small rounded notch between the tall block and the low step should curve down, towards the level line.
  - In (1) the notch should also curve down. In (3) it should curve sideways, towards the left edge.
  - (2) should have one straight slant, with no level part, and (4)'s line from the corner should be steep.
  - The level should read medium-hard (toughness 3).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:umpu4gwwcj, msse-intel:8swy6i26fs, msse-intel:36r9ohm0r3, msse-intel:eee37ond38, msse-intel:7kv2d7vuvf, msse-intel:mocz1pmq25, msse-intel:du0mv4l6fu, msse-intel:pk8cirhu5c, msse-intel:xd02pi7stp, msse-intel:d37o85p7qn.
  - All are `draft`. They go to approved through the coordinator, with this report, the solve and the author report as evidence.
  - d37o85p7qn can ship with `tr.status` "reviewed": its two new Marathi strings are proofread here and need no fix.
  - The other nine keep `tr.status` draft, pending the usual Marathi proofread. That covers nine changed MR explanations (7kv2d7vuvf revised again in round 2) and one new MR hint (7kv2d7vuvf, the wording already shipped on the other 2021 items).
- **Held:** none.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - **Key errors:** 0 of 10 (0% to 30.8%).
  - **Alt-text errors:** 0 of 10 open. The old 36r9ohm0r3 alt missed a mark, and the old 7kv2d7vuvf round 1 base wording undersold the print. Both are fixed and confirmed.
  - **Explanation errors:** 0 of 10 open. Five false or non-separating explanations were found and fixed by the author (umpu4gwwcj, eee37ond38, du0mv4l6fu, pk8cirhu5c, d37o85p7qn), and each fix is confirmed against the print.
  - **Marathi (d37o85p7qn):** 0 faults in the two strings.
  - **Notes:** four info-level lines. None blocks.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
