# Crop batch 8a: quality review (18 msse-intel items: PSS 2017 P2 ×10, PSS 2026 P2 ×3, PUP 2026 P2 ×5)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Branch:** `msse-fix-crops-batch8a-review`, from `origin/msse-fix-crops-batch8a-r2` (0698f4f6). Round 1 is a5d86e59; the base is `origin/scholar-r38` c3e84105.
- **Input:**
  - author reports `2026-12-11-msse-fix-crops-batch8a-author.md` and `…-batch8a-r2-author.md`;
  - the blind solve `…-batch8a-solve.md`;
  - feedback `feedback/msse-fix-crops-batch8a.jsonl` (lines 1-29);
  - `content/SCHEMA.md`, `content/PYQ.md`, and my batch 6, 7a and 7b reviews for conventions;
  - the c3e84105 images and rows.
- **Scratch:** `%TEMP%\rv8a\`. Python ran with `-I`. Scripts:
  - `diff.js`: leaf-field diff of every row against c3e84105;
  - `imgs.js`: extracts the old images, finds each new image inside its old one, checks ink equality, margins and edge ink;
  - `zoom.js`: nearest-neighbour enlargements;
  - `tri.js`: the Q62 triangle count;
  - `quad.js`: the PUP Q68 triangle and quadrilateral counts;
  - `fit.js`: the Q75 corner fits;
  - `kd.js`: lists the approved "no option correct" `key_disputed` items;
  - `stats.py`: the spot-check draw and the Wilson intervals.
- **Not touched:** `content/`, application code, review logs and item statuses.

## Verdict: FAIL (14 of 18 promotable; 3 held for field fixes; 1 held on its status path)

No stored key is wrong. MSCE's key on y1f76lghd0 is wrong (no option is correct), and that is already declared with `key_disputed`. All 18 crops are pixel-exact, and they remove only booklet text that the rows type. Three items need a field change. Each of the three faults existed before this batch, or came in with round 2.

**Promotable now (14):**
- msse-intel:puii70605k, msse-intel:8gr06dhrqm, msse-intel:6fthxh73hz, msse-intel:ljhv71mwq6;
- msse-intel:ahdd5b5ob6, msse-intel:p9p3gu4wqa, msse-intel:muaj2on6ty, msse-intel:y7jmwzi3sp;
- msse-intel:cl231mnv1s, msse-intel:lypopvnxo7, msse-intel:7s5uyryn6k, msse-intel:agg600i48c;
- msse-intel:izzvybw8t2, msse-intel:mpc3qg06as.

y7jmwzi3sp keeps `key_disputed` (ruling 1). It appears only in the full paper, scored by MSCE's optionMarks [2,0,0,2].

**Held (4):**

| Id | Why held | FIX |
|---|---|---|
| msse-intel:d950yeouzm | **Alt, round 2.** The new alt adds an interpretive sentence after the second figure: "So the capped arms have turned a quarter turn clockwise, while the small circle has moved a quarter turn anticlockwise, from the top to the left." That sentence states the rule the item tests. A screen-reader user is given the first half of the analogy, which a sighted student has to find. The positions listed for each figure are correct and already let a listener find the rule. | Delete that one sentence. Change nothing else in the alt. Same rev (unreleased), with a note in the revisions entry. |
| msse-intel:paj9urlwa4 | **Hint giveaway (pre-existing).** "Multiply numbers that face each other across the centre." (mr: "मध्याच्या दोन्ही बाजूंच्या संख्यांचा गुणाकार करा.") states the rule. With the options, the hint leaves only 36 (144 ÷ 4). This is the same pattern as 1jyqc0zoft in batch 4. | Use a method-only hint in en and mr, for example "Look for one rule that links every outer number with the number in the centre." Then do the Marathi proofread. |
| msse-intel:zv5hr5ufwn | **Hint giveaway (pre-existing).** "Turn each letter upside down without moving it sideways." (mr: "अक्षरे जागा न बदलता उलटी करा.") rules out (2), which leaves N as it is, and (1) and (4), which reverse F. Only (3) is left. Under the batch 5 precedent, a water-image hint that states the method is replaced. | Use the bank's generic water hint: "Picture the question figure reflected in the water and compare each answer with it one part at a time." Use the matching Marathi wording, then do the proofread. |
| msse-intel:y1f76lghd0 | **Content passes (ruling 2), but the status path is missing.** The row is still `flagged`. `tools/review.js promote` refuses flagged items, and review.js has no flagged → draft command. | The author (or the coordinator) appends one flagged → draft log entry that cites this review, as round 1 did for the other 17 rows. The row then takes the normal promote path. No field change is needed. |

None of these fixes changes a key, an option or optionMarks, so none needs `resetProgress`. After the fixes, the three field-fix items need a change audit, not a full re-review.

**Spot-check sample:** 2% of the 14 passed items, rounded up to 1. Seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`. The sample is **msse-intel:ljhv71mwq6**.

**Error rate:**
- **Wrong or indefensible stored keys:** 0 of 18. Wilson 95% interval 0-17.6%.
- **Items held for a field defect:** 3 of 18 (16.7%). Wilson 95% interval 5.8-39.2%.
  - Two of the three are pre-existing hints: paj9urlwa4 and zv5hr5ufwn, unchanged since c3e84105.
  - One came in with round 2: d950yeouzm's alt.

## 1. Rulings asked for

### Ruling 1, y7jmwzi3sp (PSS 2017 Q75): the `key_disputed` proposal STANDS

I traced the figure at 4× and read off the corners (original px). I then fitted each option's four corners to its region with two transforms: scale and shift, and a similarity (scale, shift and rotation).

| Option | Region (the author's trace) | Edge order and curve direction | RMS, scale and shift | RMS with rotation | Worst corner with rotation |
|---|---|---|---|---|---|
| (1) | TL → M → Y → circle (bows in) → E → TL | match | 21.0 px (10.4% of the 201 px side) | 11.3 px, rotated 10.3° | 14.4 px |
| (4) | N → R → Y → circle (bows in) → Z → large arc (bows out) → N | match | 18.2 px | 11.0 px, rotated 11.1° | 14.3 px |
| (2) | TL → M → Y → large arc (bows out) → X → TL | match | 24.0 px | 23.8 px, rotated -1.8° | 36.4 px (the closing corner X) |

My numbers agree with the author's (19, 17 and 23 px).

**What the fits show:**
- (1) and (4) are both drawn with the same tilt of about 10-11°. Allowing for that tilt halves their error.
- (2) gains nothing from a rotation. Its closing corner is 36 px out, 18% of the side.
- (2)'s top angle is about 54°. The region's top angle is about 34°.
- (2)'s curved edge is about half as long as its top edge. In the figure, the arc from Y to X is under a third as long as the edge TL → M.

So (2) fits measurably worse than the accepted pieces. Even so, I keep the dispute:
1. **(2)'s outline is a real region of the figure, with the same edges in the same order.** The difference is only one of shape tolerance.
2. **The accepted pieces are also inexact.** (1)'s own top angle is drawn 11° too wide.
3. **An independent solver chose (2).** The blind solver chose (2) without knowing the author's trace.

A student who answers (2) in practice and is marked wrong would be left with an explanation that can only say "(2) fits less well". `content/PYQ.md` covers this case: "another option is as defensible … even when the key's own answer is also right". A two-to-one difference in fit, on hand-drawn pieces, is not enough for me to rule (2) out with confidence.

**Ruling: keep `key_disputed: true` and the `key_dispute` note.** The item stays out of practice. It appears in the full 2017 paper, scored by MSCE's optionMarks [2,0,0,2].

**The rest of the row passes:**
- **The `key_dispute` text is accurate.** I checked it clause by clause against the figure.
- **The new explanation passes.**
  - The (1) and (4) traces name real points and edges.
  - The (3) paragraph is correct: (3) is the mirror image of the region bounded by M, the bottom-right corner, the circle's touch point, the circle and Y.
  - The (2) paragraph matches my measurements: same edge order, closing corner drawn too far left.
- **The alt is unchanged** and still describes all four pieces with the same facts.
- **Level:** medium-hard t3 is kept.
- **Hint:** "प्रत्येक पर्याय आकार न बदलता प्रश्नाकृतीतील रेषांवर ठेवून पाहा" is a method. It settles nothing.

### Ruling 2, y1f76lghd0 (PSS 2017 Q62): approve in this form; it may not be promoted until the flagged → draft step is done

**Count:** `tri.js` takes the five tips measured on the image and the seven segments, and keeps every triple of segments that meet pairwise, inside the segments, at three distinct non-collinear points. It finds **19** triangles. Its list matches the explanation's 19 named triangles one for one:
- अबक, अबफ, अबग, अबह, अबइ;
- अकफ, अकग, अकड, अकज;
- अफग, बफह, कफड, बगइ, कगज, बकम;
- अहइ, अजड, हमड, इमज.

The check 10 + 5 + 5 − 1 = 19 is also right. No option is correct. MSCE keys 17 (option 4).

**Why approve rather than retire.** `content/PYQ.md` lists "no option is correct" as a `key_disputed` case. The bank already ships 17 approved items of this kind (`kd.js`), including msse-intel:n0zdtdosob from the same 2017 paper and msse-math:d7v6mk6g0d. Retiring this one would take it out of the full paper as well, and the 2017 paper would lose a question. In this form:
- the student sees MSCE's key, scored as MSCE scored it, in the full paper only;
- the review shows the dispute;
- the explanation lists all 19 triangles and says plainly that 19 is not offered.

**Other fields:**
- **The `key_dispute` note is accurate.**
- **The alt passes.** It describes seven segments, which matches the image.
- **Level:** hard t4 is kept.
- **Hint:** "प्रत्येक कोपऱ्याला नाव द्या …" is a method and passes.

**The missing step.** The row has been `flagged` since import (`msse-pyq-import`, 2026-12-07). `content-schema.js` allows flagged → draft, but `tools/review.js` has no command for that move. Round 1 moved the other 17 rows with hand-appended log entries, and y1f76lghd0 deliberately got none. Until someone appends a flagged → draft entry (author or coordinator, citing this review), `review.js promote` will refuse the row. **Held on status only.** No field change is needed. After that entry, the item can be promoted with the next batch without another review.

## 2. Crops against c3e84105

**Method:**
- Extracted each c3e84105 image with `git show`. All 18 "before" and "after" sizes match the author's table.
- Located each new image inside its old one by exhaustive offset search over a sample of ink pixels, allowing up to 20 px of added margin.
- Compared every new ink pixel (grey < 230) with the old pixel at that offset.
- Opened every old and new image side by side, and enlarged the dense ones: q40, q43 and q75 at 2-4×.

**Results:**
- **0 ink mismatches in all 18.**
  - Four images found offsets outside the old frame: q51 at dy −9, q75 by padding, PUP q53 and PUP q56 at dy −1. That is the white margin added where the old image had less than 12 px. No ink falls outside the old frame.
- **Margins:** exactly 12 px on all four sides of every image. No ink in the outer 2 px (darkest edge pixel: grey 251 on q32, a scan blotch; 255 elsewhere). All images are greyscale before and after.
- **Only booklet text was removed, and the row types all of it:**
  - the printed question numbers (all 18);
  - the stem lines: q62, q73, q74, q75, PSS-26 q28 and q46, PUP q40 and q68;
  - the q68 instruction block and its item line "विरामचिन्हे, अपसारणचिन्ह, अर्धविराम";
  - the printed text options: q62 14/13/15/17; q28 F and D …; PUP q40 36/32/35/40; PUP q68 "more by 5" ….
  - I compared each removed line word for word with the typed stem.
    - One spelling differs: p9p3gu4wqa types "पर्यायांतून" where the print has "पर्यायातून". Both are acceptable (info).
- **Kept:** every picture option with its (1)-(4) label, the printed labels प्रश्नाकृती / उत्तराकृत्या and "Question Figure :" / "Answer(s) Figures :" (batch 6 decision), the mirrors and water lines, and the q51 symbol row with its two "?". Labels are whole everywhere.
- **`node tools/figure-crop-check.js`:** "697 figure files, 35 wider than 1500 px, 0 warning(s), 0 skipped" (r37: 53).

## 3. Row changes against c3e84105

`diff.js` compared every leaf field.
- **No other rows changed.** Only the 18 rows in the three files differ.
- **Key, options, optionMarks, stems, `fixedOrder` and hints are unchanged on every row.**
- **`rev`:** +1 on every row.
- **`review.status`:** approved → flagged → draft on 17 rows, by appended log entries; the old log entries are an unchanged prefix. y1f76lghd0 stays flagged.
- **`content.mr.tr.rev`** moved with `rev` on the 8 PSS/PUP-2026 rows. `tr.status` is unchanged.
- **Other changes, all as the author reports:**
  - puii70605k: en explanation, alt;
  - d950yeouzm: en explanation, alt;
  - 6fthxh73hz: alt;
  - y1f76lghd0: en explanation;
  - ljhv71mwq6: `difficulty.label`, `toughness`, `packs.msse-7.level`;
  - muaj2on6ty: en explanation;
  - y7jmwzi3sp: en explanation, `provenance.pyq.key_disputed`, `key_dispute`;
  - lypopvnxo7: alt;
  - agg600i48c: en and mr explanation, alt;
  - izzvybw8t2: alt.
- **`node tools/validate-content.js msse-intel --strict --sweep --base c3e84105`:** 0 errors, 1 warning. The warning is the known msse-intel:pruaz9g6bl `pyq-accept`. Counts: 1224 items (1153 approved, 21 draft, 30 flagged, 20 retired).
- **Feedback:** `msse-intel-fix-alt-2017.jsonl` line 14 (muaj2on6ty) was changed from open to `fixed`, with `fixedIn` and `note`. `content/PIPELINE.md` asks the fixing role to do exactly that. Its other fields are byte-identical.
- **No `resetProgress` is needed.**

## 4. Per-item verdicts

I solved each item from the new figure and the typed stem before looking at its key.

| Id | Q | My answer | Key | Level | Verdict | Notes |
|---|---|---|---|---|---|---|
| puii70605k | PSS17 Q32 | 4 | 4 | mh t3 | pass | (1) is a half turn of (3), (2) a quarter turn anticlockwise. A quarter turn clockwise would put the tag at the top and the ring at the bottom; (4) has them the other way. **Explanation correction confirmed:** (4)'s hook curls up, as a clockwise quarter turn gives, so (4) is not a mirror image; only the ring and the tag have changed ends. The old text was wrong. The new alt is true for all four umbrellas and gives each the same five facts. |
| d950yeouzm | PSS17 Q40 | 3 | 3 | hard t4 | **fail (held)** | Rule checked at 2×: the capped arms turn a quarter turn clockwise, the small mark a quarter turn anticlockwise, and the circle becomes a hexagon. The explanation is correct and names why (1), (2) and (4) fail. The alt's position facts are correct for all eight figures. Held for the interpretive sentence (see the table above). |
| 8gr06dhrqm | PSS17 Q43 | 2 | 2 | hard t4 | pass | Image-only change. The point turns down → left → up → right, and lines and circles go up by one each step. |
| 6fthxh73hz | PSS17 Q51 | 4 | 4 | hard t4 | pass | I checked the new alt symbol by symbol against the print (16 symbols and 8 option symbols); every one is right. It gives each option the same three facts. |
| y1f76lghd0 | PSS17 Q62 | 19 (none) | 17 (MSCE) | hard t4 | **pass (held on status)** | See ruling 2. |
| ljhv71mwq6 | PSS17 Q68 | 4 | 4 | medium t2 | pass | Change to medium t2 agreed. It needs the term अपसारणचिन्ह (dash) and a set relation, and (3) is the overlap trap, so it does not play easy. The instruction block and the item line are typed word for word. **Spot-check id.** |
| ahdd5b5ob6 | PSS17 Q72 | 1 | 1 | mh t3 | pass | Image-only change. |
| p9p3gu4wqa | PSS17 Q73 | 2 | 2 | mh t3 | pass | Image-only change. Spelling note in section 2. |
| muaj2on6ty | PSS17 Q74 | 4 | 4 | hard t4 | pass | **The Marathi rewording is correct cut by cut:** the quarter-round gives two half circles (top and bottom edges), the fold triangle two diamonds, the corner triangle the two side triangles, and the centre square one square. It is also right about why (1) to (3) fail. Pre-existing (info, as the solver noted): the folded quarter's bottom edge is printed dash-dot. Read as a single vertical fold, that gives (3) exactly. The usual quarter-fold reading and MSCE's key give (4). |
| y7jmwzi3sp | PSS17 Q75 | 1 or 4 (2 not excluded) | 1 / 4 | mh t3 | pass | See ruling 1. `key_disputed` stands. |
| cl231mnv1s | PSS26 Q28 | B and D | B and D | hard t4 | pass | A is opposite B, F opposite D and C opposite E. The stem and options are typed word for word (en). Cue note in section 5. |
| lypopvnxo7 | PSS26 Q46 | 3 | 3 | mh t3 | pass | The new alt is true for all five figures, in the same four facts. Hint "Only top and bottom change." leaves (3) and (4), and (4) lacks the circle. Under the 12-10 touchups precedent that is not a giveaway (info: swap in the generic water hint when the item is next opened). |
| 7s5uyryn6k | PSS26 Q56 | 3 | 3 | mh t3 | pass | Image-only change. (2) and (4) are turns of (1), and (3) is its mirror. |
| paj9urlwa4 | PUP26 Q40 | 36 | 36 | mh t3 | **fail (held)** | 16×9 = 24×6 = 8×18 = 144, so ? = 36. The alt order is right. Held for the hint. |
| agg600i48c | PUP26 Q43 | 4 | 4 | mh t3 | pass | Checked at 2×. The bat's spots are (Q) round, diamond, diamond; (1) diamond, diamond, no round spot; (2) as in Q, with the ovals swapped; (3) round spot moved to the bottom, with no bottom arm; (4) as in Q. The alt and the en/mr explanations say exactly this. "Bat" is correct. |
| izzvybw8t2 | PUP26 Q53 | 1 | 1 | mh t3 | pass | The new alt is right for every shaded line and arrow start. (2) shades the upper-left line and (4) runs the arrow through the circle. The en explanation does not say why (2) and (4) fail. It is not wrong (info). The hint leaves (1), (2) and (4). |
| zv5hr5ufwn | PUP26 Q56 | 3 | 3 | mh t3 | **fail (held)** | Water image of NF: И, with F's bars at the bottom. Held for the hint. |
| mpc3qg06as | PUP26 Q68 | more by 4 | more by 4 | hard t5 | pass | `quad.js`: 7 triangles and 11 quadrilaterals. Both lists match the explanation item by item. |

**Hints (hint-plus-options test).** Two giveaways, both pre-existing (paj9urlwa4 and zv5hr5ufwn), are held. Every other hint is a method that leaves at least two options, or none. No hint shares a deciding word with a key.

**Alts.** The six new alts (puii70605k, d950yeouzm, 6fthxh73hz, lypopvnxo7, agg600i48c, izzvybw8t2) are accurate. Each describes every option with the same facts, in the same order and the same words. None singles out the key with an extra adjective or a "turned" or "mirror" word. The one fault is d950yeouzm's interpretive sentence, which sits on the question figure, not on an option.

## 5. No-solve cues

Every option in this batch is a printed past-paper option. By the standing rule of the 12-07, 12-08 and batch 6-7b audits, nothing is held on cues alone, and the firings below are recorded for the owner. There is no generator, so there is no seed sweep and no `--check`.

| Rule | Fires | Points at key | Items / note |
|---|---|---|---|
| Key position (18 items) | n/a | (1) 4, (2) 2, (3) 5, (4) 7 (y7jmwzi3sp counted at its first key) | (4) is 38.9%, 13.9 points above a guess at n = 18. That is under the 15-point threshold and not significant. Every position is keyed. |
| Midpoint / even spacing | 1 | 1 | paj9urlwa4: 36 is the midpoint of 32 and 40, and 32-36-40 are evenly spaced. |
| Near-twin (unique closest pair holds the key) | 1 | 1 | paj9urlwa4: 35 and 36. |
| Odd one out / largest number | 1 | 1 (MSCE's key) | y1f76lghd0: 17 stands apart from 13-15. It is key_disputed, and no option is correct. |
| Per-part consensus (letter frequency) | 1 | 1 | cl231mnv1s: D and B are the only letters that appear twice across the options, and the key is "B and D". |
| Per-part consensus (more/less, 4/5) | 1 | 0 | mpc3qg06as: 2-2 split on both parts, so no consensus. |
| Medoid (identical-figure items) | 2 | 2 | p9p3gu4wqa and agg600i48c: each distractor changes one detail, so the key is the medoid. This is built into the item type. |
| Doubles, factor pairs, absurd magnitudes, bounds, match-list, statement frequency | 0 | | No such options. |

## 6. Checks

- `node tools/validate-content.js msse-intel --strict --sweep --base c3e84105`: 0 errors, 1 known warning (section 3).
- `node tools/figure-crop-check.js`: 0 warnings (section 2).
- Generator `--check`: none, because there is no generator.
- Copyright: only our own alt, explanation and dispute text changed.

## 7. Feedback appended

Appended to `reports/content/feedback/msse-fix-crops-batch8a.jsonl` (append only, lines 30-39). Lines 1-29 are untouched.

| To | Id | Severity | Status | Content |
|---|---|---|---|---|
| author | d950yeouzm | major | open | The alt states the rule. FIX: delete the "So the capped arms have turned …" sentence. |
| author | paj9urlwa4 | major | open | Hint giveaway. FIX: a method-only hint in en and mr. |
| author | zv5hr5ufwn | major | open | Hint giveaway. FIX: the generic water hint in en and mr. |
| author / coordinator | y1f76lghd0 | major | open | Ruling 2: approve in this form; append the flagged → draft log entry, then promote. |
| author | y7jmwzi3sp | info | closed | Ruling 1: `key_disputed` stands; fit numbers recorded. |
| author | batch | info | open | lypopvnxo7 hint (generic water hint when next opened); izzvybw8t2 en explanation lacks the (2)/(4) reasons; p9p3gu4wqa पर्यायांतून/पर्यायातून. |
| author | puii70605k, muaj2on6ty, agg600i48c, ljhv71mwq6 | info | closed | Explanation corrections and the level change confirmed. |
| solver | paj9urlwa4, zv5hr5ufwn | major | open | Checklist: apply the hint-plus-options test to every hint ("hints are generic" missed two giveaways). |
| solver | batch | minor | open | Checklist: run the numeric and letter cue rules on text options (midpoint and near-twin on paj9urlwa4, letter consensus on cl231mnv1s). |
| solver | y7jmwzi3sp | info | closed | The (2) trace was a fair catch. Record corner coordinates when the call is low-confidence. |

## 8. Release

- **Promote:** the 14 ids above, as `reviewed`. The owner then approves.
- **Then:** run `node tools/build-content.js`. `tests/scholar-r19-test.js` already expects no link file for y7jmwzi3sp.
- **Held ids:**
  - d950yeouzm, paj9urlwa4 and zv5hr5ufwn return after their field fixes, through a change audit.
  - y1f76lghd0 needs only its flagged → draft log entry, then the normal promote path.
