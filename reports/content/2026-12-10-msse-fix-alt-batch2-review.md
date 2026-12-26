# msse-intel alt-text batch 2: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt2`, `msse-fix-alt-batch2` @ d47b618d (working tree clean before this report). Compared with `origin/production` (3b50cba6).
- **Inputs:** the author report `2026-12-10-msse-fix-alt-batch2-author.md` (rounds 1 and 2); the blind solve `2026-12-10-msse-fix-alt-batch2-solve.md`; the feedback file `reports/content/feedback/msse-intel-fix-alt-batch2.jsonl` (lines 1 to 8); the batch 1 reviews for the standard; the ten PNGs in `content/msse-intel/img/`.
- **Scope:** 10 items. `pup-pyq-2017.jsonl`: sma7n00jph, 132wf7ptnk, b0hu1jz5dy, 8a36xzh9t7. `pss-pyq-2018.jsonl`: xobu8wg5u3, tdv1fh081w. `pup-pyq-2018.jsonl`: 5eml1yr506. `pss-pyq-2019.jsonl`: 5sane7s40r, ikgy0o7ijv, ja5e6eanno.
- **What I did not do:** change anything in `content/`, change a status, or commit. Scratch files are in `%TEMP%\alt2rev\`: `diff.js`, `prefix.js`, `cue.js`, `cue2.js`, `conv2.js`, `crop.py`, `rot.py`, `q58sheet.py` and the crops.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| sma7n00jph (2017 PUP Q47) | (4) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| 132wf7ptnk (2017 PUP Q48) | (3) agree | true (one loose word) | unchanged, correct | medium-hard t3 | **PASS** |
| b0hu1jz5dy (2017 PUP Q49) | (3) agree | true | new wording correct | medium-hard t3 | **PASS** |
| 8a36xzh9t7 (2017 PUP Q57) | (2) agree | true | corrected, true | medium t1 | **PASS** |
| xobu8wg5u3 (2018 PSS Q57) | (2) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| tdv1fh081w (2018 PSS Q58) | (4) agree | true | corrected, true | medium-hard t3 | **PASS** |
| 5eml1yr506 (2018 PUP Q38) | (1) agree | true | corrected EN, MR true | medium-hard t3 | **PASS** |
| 5sane7s40r (2019 PSS Q53) | (2) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| ikgy0o7ijv (2019 PSS Q54) | (1) agree | true | unchanged, correct | medium-hard t3 | **PASS** |
| ja5e6eanno (2019 PSS Q55) | (3) agree | true | corrected, true | hard t4 | **PASS** |

There are four minor, non-blocking notes in feedback (section 8). None of them touches a key, a cue, or a statement that leads to a wrong option.

## 1. What changed against production

I ran a field-level diff (`diff.js`) of every item against `git show origin/production:`.

- **Line counts:** unchanged (55, 58, 56 and 59 records). No other line in the four files changed.
- **The six round-1-only items** (132wf7ptnk, xobu8wg5u3, tdv1fh081w, 5eml1yr506, 5sane7s40r, ikgy0o7ijv): only `rev` (2 → 3), `content.mr.tr.rev` (2 → 3), `fig.alt`, `review.status` (approved → draft), `review.log` and `revisions` changed. The explanations also changed on tdv1fh081w (EN and MR) and 5eml1yr506 (EN only).
- **The four round-2 items** (sma7n00jph, b0hu1jz5dy, 8a36xzh9t7, ja5e6eanno): the same fields, at rev 2 → 4. Some also changed `difficulty.label`, `difficulty.toughness` and `packs.<pack>.level`: on sma7n00jph, b0hu1jz5dy and 8a36xzh9t7. The explanations changed on b0hu1jz5dy, 8a36xzh9t7 and ja5e6eanno.
- **Unchanged on all ten:** stem, options and `key`, in EN and MR. So are the hint, `fixedOrder` (true), `fig.src`, `fig.kind`, provenance and notes.
- **History** (`prefix.js`): the production `revisions` and `review.log` arrays are byte-identical prefixes of the new ones. `tr.rev` equals `rev` on all ten.
- **Allowed set:** every changed field is in the allowed set (fig.alt, explanations, levels, rev, revisions, plus the status, log and `tr.rev` that follow from the flag cycle).

**Rev housekeeping (minor, not blocking):** round 2 bumped four items to rev 4, although rev 3 was never released. The batch 1 re-review's standing rule is to extend the current revisions entry inside one unreleased cycle. It is harmless: production holds rev 2, and the skipped number changes nothing. I filed a batch note for later batches and ask for no change now.

## 2. Keys: solved from the image before reading the alt

I solved each item from zoomed crops (×2 to ×4) before comparing with the alt and the key. Q58's Ms I checked rotated upright. All ten agree with the stored key and with MSCE's final key in `provenance.pyq.key_note`. In every item exactly one option survives.

- **Q47:** a mirror on the right gives E left and D right, both reversed. The pentagon line runs from the left-hand corner to the bottom-right corner, the triangle points down and the half circle's flat side stays at the top. That is (4). (3) has the triangle and half circle flipped, (2) has the letters unreversed, and (1) has the letters unswapped.
- **Q48:** the water image puts the oval on top and turns the triangle up, with its curved edge at the bottom. The upside-down T's stem runs from the tip, crossbar at about 65% down. That is (3); (4) carries the line on through to the lower edge (a cross).
- **Q49:** a top-to-bottom flip gives a rounded top and an inward-curved bottom, the long line from the top point to the bottom-right corner, and the box in the upper left. That is (3). (2) is a half turn, and (4) closes off no box: at ×2.5 its slant ends short of the left side.
- **Q57:** (2) matches on dot, short line and slanting line. I placed the dots with the diagonal equations: (1) is in the bottom triangle, (3) and (4) in the left triangle.
- **2018 Q57:** the mirror gives 5, 8, 7 with each digit reversed, which is (2).
- **2018 Q58:** I rotated the question 45° clockwise. Both Ms stand with their feet on the diamond's edge, tops outward. A top-to-bottom flip keeps that, moves the Ms to the top-right and bottom-left, and turns Я into a letter with its stem on the right and its bowl at the bottom. The answers rotated 45° anticlockwise show feet on the edge in (1) and (4), and tops on the edge in (2) and (3). The letter is upright in (1) and (2), and flipped in (3) and (4). That leaves (4).
- **2018 PUP Q38:** each digit is flipped in place, which is (1).
- **2019 Q53:** order kept and each digit flipped, which is (2).
- **2019 Q54:** order R Z J with every letter reversed, which is (1).
- **2019 Q55:** at ×4, two black stripes appear in the question, (1), (2) and (3). (4) has one black stripe beside an outlined band, and that is the only difference between (3) and (4). (1) is a top-to-bottom flip, and (2) has a horizontal line. That leaves (3).

## 3. Alt text against the print

I checked every clause of every alt against the crops. All are true to the print; the details I checked beyond the author's report follow.

- **Q47:** the letters, pentagon lines, triangles and half circles in all five faces match the alt clause for clause. Leaving out (1)'s heavier half-circle edge is right: it is print weight.
- **Q48:** I measured the crossbar heights myself. The question's is at about 37%, (2)'s at 35%, (1)'s at 61%, (3)'s at 58% and (4)'s at 66%. "About a third" and "a little more than halfway" hold.
  - **Loose word (minor):** "a circle standing on a hatched water line". The circle sits just above the line, with a gap of about 13 px. It does not affect the solve. A note is filed; do not edit now.
- **Q49:** the steps and bends fall at 41% to 48% of the height ("not quite halfway"). (4)'s slant visibly stops short of the left side.
- **Q57:** all twelve answer slots are true, and so is the question's "top triangle, close to the top-right corner".
- **2018 Q57:** every 5 and 7 orientation is as stated. The 8 is the same glyph in all four answers, so "drawn identically in all four" is true.
- **2018 Q58:** all M facings and letter shapes are as stated. "No water line is drawn" is true.
- **2018 PUP Q38, 2019 Q53:** all digit shapes are as stated. The "second hatched line above the answer figures" in Q53 is there.
- **2019 Q54:** all R, Z and J orientations are as stated. No mirror line is printed, and the alt says so.
- **2019 Q55:** the dividing lines, fish positions and facings, stripes and hatched corners are all as stated. In the question the top-right corner has two short lines and the bottom-left a larger hatched triangle. Option (1) has only the top-left corner hatched, and (2) only the bottom-left. Round 2's "on the right" for (2) is correct.

**Visibility:** every number, letter and label named in the alts and explanations is visible in the images: the digits, R, M, D, E, T, H, J, Z, the labels (1) to (4), and "38." in 2018 PUP Q38. Nothing is clipped.

**Banned or key-cue words:** none. My regex looked for "reflect", "mirror image", "water image", "correct", "same as" and "matches"; there were no hits in any alt. "Mirror line" and "water line" name printed objects. No clause states a rule, and none is padded.

### Ruling: shared features stated once, before the clauses, is acceptable

The author named features common to all four answers once, in the lead-in, and repeated only the varying slots in each clause. Examples are the diamonds and H in Q48, the 8 in 2018 Q57 and Q38, and the letter order R, Z, J in Q54. **Accepted**, on three conditions, all of which hold in this batch:

1. **True of all four:** the lead-in states the feature for all four answers ("each a box holding …", "drawn identically in all four"), and it is true of all four. I checked every one.
2. **Same slots everywhere:** every clause then gives the same slots, in the same order. This holds on all ten items (`cue.js` parses four clauses with matching slot labels).
3. **Does not decide the item:** the shared feature does not decide the item, so leaving it out of the clauses cannot hide a difference. Repeating it four times adds length without adding information.

This is the "same feature list in the same order" rule applied to what varies. A feature that differs in even one answer must be a slot in every clause.

## 4. Explanations (EN and MR)

The test, as in batch 1: an explanation fails if it states something the print contradicts, or a rule that, applied as written, leads to a wrong option.

- **8a36xzh9t7 (corrected):** I checked "in each of the others the dot and the lines sit in other places" against the print. (1), (3) and (4) each differ in the dot, the short line and the slanting line. The old "turned or reflected" was false, because no distractor is a single turn or reflection; the new text drops it. The MR "इतर आकृत्यांमध्ये ठिपका आणि रेघा वेगळ्या जागी आहेत" matches. **Pass.**
- **tdv1fh081w (corrected):** the Ms' feet are on the square's edge before and after the flip, (3) has the letter right and both Ms turned with their tops against the square, and (1) and (2) keep the letter upright. All of this is true to the print, and the rule leads to (4) only. The MR uses "पाय" and "टोक" for the M's feet and top consistently, and "आकृती (1) व (2) मध्ये R सरळ आहे" is true. **Pass.**
- **5eml1yr506 (corrected EN):** "In (2) the last digit has its loop at the bottom but its stem on the left, and in (3) and (4) the 5 is reversed left to right instead of flipped" is true for all three. It leaves out that (4)'s 9 is also reversed, which is incomplete but not false. The MR stops after naming (1) and makes no claim about the others. **Pass.**
- **ja5e6eanno (corrected):** the dolphin-like fish has the two black stripes, and the broad fish moves to the left half and faces right. The corners go small to the top left and large to the bottom right, and (4) has one stripe. All true, and the rule now excludes (4).
  - **MR:** matches the EN.
  - **Proofread note (minor):** in "लहान व मोठा रेषांकित कोपरा … जातात", a singular noun takes a plural verb. That is acceptable as a compound subject, but "लहान व मोठे रेषांकित कोपरे" is cleaner. It goes with the usual proofread (`tr.status` stays draft).
  - **Pass.**
- **b0hu1jz5dy (round 2):** "the inward-curved edge moves to the bottom" is correct, and it removes the ambiguity, since both ends are curved. The MR "आत वळलेली वक्र कड खाली जाते" is natural Marathi: it agrees with feminine कड, it is clear for a Class 4 reader, and it matches the alt's "curving inwards". **Pass.**
  - **Loose wording (minor, older text):** "the small square" / "लहान चौकोन" is a tall box in the print (about 45 × 65 px), and the alt calls it "a box". Loose, not false, and the explanation still picks out (3) only. Do not edit now.
- **Unchanged explanations** (sma7n00jph, 132wf7ptnk, xobu8wg5u3, 5sane7s40r, ikgy0o7ijv): all are consistent with the print and the alt.
  - **sma7n00jph's MR** names only the letters, which (3) shares. But its rule "प्रत्येक भाग त्याच उंचीवर राहतो" excludes (3), so the rule as written leads to (4) alone.
  - **5sane7s40r's** "flip some digits the wrong way" is loose for (1)'s half-turned first digit, but not wrong.

## 5. Levels

The owner's rule: no easy questions in practice, with levels from medium to hard. The MSCE packs carry `practice.pyq.floor: true` (`packs/msse-4/pack.json`, `packs/msse-7/pack.json`). In `core/pyq.js`, `belowFloor` keeps any item with toughness 1, or labelled easy, out of practice.

- **8a36xzh9t7, medium, toughness 1:** correct. An identical copy is among the options, so it plays easy. Toughness 1 keeps it out of practice, and it stays in the 2017 full paper as printed. This is the established convention: 110 approved msse-intel PYQ items are medium/t1, including z5ltjiy8qu, 6jplszvxbv, utxjy8hxr3 and mv8zuv4jrm in the same file. `packs.msse-4.level` is medium, which matches. **Accepted.**
- **sma7n00jph, medium-hard, toughness 3:** fits. Every distractor fails on one visible feature, but the student still has to model both the swap and the reversal across five parts.
- **b0hu1jz5dy, medium-hard, toughness 3:** fits. Two options fall quickly, and the half turn versus flip trap remains, which is the concept being tested.
- **The rest:**
  - **Medium-hard (t3):** 132wf7ptnk, xobu8wg5u3, tdv1fh081w, 5eml1yr506, 5sane7s40r and ikgy0o7ijv each need the flip applied to two or three independent parts. None is decided by one obvious marker.
  - **ja5e6eanno (hard, t4):** defensible. It needs the mirror rule and the near-twin stripe.
- **No item is labelled easy.**

## 6. Hints

All ten hints are generic and method-only. In EN they read "Picture the question figure in the mirror/water and check each answer one part at a time" or "Compare each answer … one part at a time", and the MR matches. The options are "Figure (n)", so the hint-plus-options test, word overlap included, settles nothing. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

The clause lengths come from my own parse (`cue.js`), and they match the author's table, except that ja5e6eanno's (2) is now 269 characters (round 2 wording). Rank 1 is the longest.

| Item | (1) | (2) | (3) | (4) | Key | Key's length rank |
|---|---|---|---|---|---|---|
| sma7n00jph | 228 | 218 | 231 | **230** | 4 | 2 |
| 132wf7ptnk | 256 | 223 | **229** | 246 | 3 | 3 |
| b0hu1jz5dy | 230 | 236 | **235** | 260 | 3 | 3 |
| 8a36xzh9t7 | 237 | **231** | 233 | 233 | 2 | 4 |
| xobu8wg5u3 | 214 | **214** | 202 | 213 | 2 | 1–2 |
| tdv1fh081w | 224 | 234 | 237 | **227** | 4 | 3 |
| 5eml1yr506 | **173** | 173 | 171 | 174 | 1 | 2–3 |
| 5sane7s40r | 271 | **271** | 269 | 271 | 2 | 1–3 |
| ikgy0o7ijv | **133** | 133 | 133 | 132 | 1 | 1–3 |
| ja5e6eanno | 254 | 269 | **279** | 312 | 3 | 2 |

**Rule accuracy, with ties broken at random** (`cue2.js`; a guess is 25%):

| Rule | Expected hits | Rate | vs guess |
|---|---|---|---|
| Longest | 3.83 / 10 | 38% | +13 (strictly longest: 0/10; all hits come from 0–2 character ties) |
| Shortest | 2.00 | 20% | −5 |
| Second longest | 1.67 | 17% | −8 |
| Third longest | 1.00 | 10% | −15 |
| Length medoid | 1.33 | 13% | −12 |
| Closest length pair (near-twin by length) | 3.08 | 31% | +6 |
| Most word overlap with the question description | 1.75 | 18% | −7 |
| Least word overlap with the question description | 3.00 | 30% | +5 |

- **Under the threshold:** no rule reaches 15 points above a guess.
- **The +13 on "longest":** it rests entirely on the three-way and two-way ties in 5sane7s40r, ikgy0o7ijv and xobu8wg5u3, where the clauses differ by 0 to 2 characters. No listener can rank those. No key is strictly the longest.
- **"Never the longest":** it removes the key 3.83 times in 10 (expected), so it is not a near-zero "rules an option out".
- **Echo:** in reflection items, the clauses that echo the question's wording are the distractors (the unflipped copies (1) in Q49 and Q47's pentagon line). Echo therefore does not point to the key. In exact-match Q57, (2)'s echo is the content itself, and the item is outside practice.
- **Key positions:** 4, 3, 3, 2, 2, 4, 1, 2, 1, 3 (that is, (1)×2, (2)×3, (3)×3, (4)×2). They are fixed by the print (`fixedOrder`, PYQ), so they are not a cue.
- **Other cue families** (doubles, midpoints, precision, bounds, statement frequency, match lists): not applicable. The options are figure labels, and there is no generator.

## 8. Validator and feedback

- **Validator:** `node tools/validate-content.js msse-intel --strict --sweep` and `--strict --base origin/production` give the same result.
  - **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
  - **Result:** 0 errors, 1 warning.
  - **The warning:** the existing `pyq-accept` warning on pruaz9g6bl (2018 PSS Q36), which is out of scope.
- **Generator `--check`:** none applies (PYQ items, no generator).
- **Feedback:** I appended four lines (9 to 12) to `reports/content/feedback/msse-intel-fix-alt-batch2.jsonl`. Lines 1 to 8 are unchanged.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 9 | b0hu1jz5dy | author | minor | explanation-loose | "small square" → "small box" when next opened; do not edit now |
| 10 | 132wf7ptnk | author | minor | alt-loose | "standing on" → "just above" when next opened; do not edit now |
| 11 | ja5e6eanno | author | minor | tr-proofread | MR "कोपरा … जातात" in the usual proofread |
| 12 | batch | author | minor | rev-housekeeping | extend, don't bump, inside one unreleased cycle |

- **Solver lines:** none. The blind solve found the three level faults and both style points, and it missed nothing I found that it should have caught. Its keyless copy stripped key, explanation, hint, review, revisions and `key_note`.
- **Solver lines 1 to 4:** correctly closed by author lines 5 to 8. I verified each fix in the item.

## 9. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 10 passed items, rounded up to one.
- **Pick:** the sorted passed ids are [132wf7ptnk, 5eml1yr506, 5sane7s40r, 8a36xzh9t7, b0hu1jz5dy, ikgy0o7ijv, ja5e6eanno, sma7n00jph, tdv1fh081w, xobu8wg5u3], and 20261210 mod 10 = 0, which picks **msse-intel:132wf7ptnk (2017 PUP Q48)**.
- **What to check:** open `content/msse-intel/img/pup-2017-p2-both-q48.png`.
  - (3) and (4) should have the oval on top and an upward triangle.
  - (3) should hold an upside-down T, its stem starting at the tip.
  - (4) should have a line running through to the lower edge (a cross).
  - (1) should have an upside-down T inside a downward triangle.
  - (2) should be the question figure unchanged.

## Result

**PASS.**

- **Promotable now (10):** msse-intel:sma7n00jph, msse-intel:132wf7ptnk, msse-intel:b0hu1jz5dy, msse-intel:8a36xzh9t7, msse-intel:xobu8wg5u3, msse-intel:tdv1fh081w, msse-intel:5eml1yr506, msse-intel:5sane7s40r, msse-intel:ikgy0o7ijv, msse-intel:ja5e6eanno. All are `draft` and go to approved through the coordinator, with this report, the solve and the author report as evidence. `tr.status` stays draft pending the usual Marathi proofread.
- **Held:** none.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - **Key errors:** 0 of 10 (0% to 30.8%).
  - **Alt-text errors:** 0 of 10 (0% to 30.8%).
  - **Four minor notes:** none blocks.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
