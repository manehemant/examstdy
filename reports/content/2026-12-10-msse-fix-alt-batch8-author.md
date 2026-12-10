# msse-intel alt-text batch 8: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt8`, branch `msse-fix-alt-batch8` (head 711fd8e9, uncommitted when written).
- **Scope (10 items, flagged "Alt-text batch 8: generic answer-figure alt text"):** all are MSCE PUP Class 5 old-format Paper 2 items, served in pack msse-4 only.
  - `pup-pyq-2017.jsonl`: kkzkmd02r9 (Q46, mirror), fo8y8eao3p (Q56, exact copy), gfvgothel6 (Q68, group).
  - `pup-pyq-2018.jsonl`: z8blkxn0n5 (Q36, mirror), imnun8qud1 (Q60, group).
  - `pup-pyq-2019.jsonl`: vbd5b8381f (Q30, odd one out), 3fiqf2pngx (Q58, series), cyeewog8vy (Q72 English, coding), 2itdfpf0l6 (Q72 Marathi, coding).
  - `pup-pyq-2020.jsonl`: inc0ud9rbu (Q36, series).
- **`tr.status`:**
  - It is "draft" on the eight items that have a Marathi block.
  - cyeewog8vy (English booklet only) and 2itdfpf0l6 (Marathi booklet only, Marathi text held in `content.en`) have no `content.mr`, so they have no `tr` to move.
  - No item carries reviewed Marathi, so there are no reviewed-Marathi strings to quote.
- **Fields changed:**
  - **On all ten:** `fig.alt`, the explanation(s), `rev` +1, one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **MR explanation and `tr.rev`:** on the eight items with a Marathi block.
  - **Levels changed on five:** kkzkmd02r9, fo8y8eao3p, gfvgothel6, z8blkxn0n5 and cyeewog8vy. On each, `difficulty.label`, `difficulty.toughness` and `packs.msse-4.level` agree.
  - **Hints:** none changed (see Hints).
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note`), `fixedOrder`, `set`, `notes`, `tr.status` and `content/_pyq-keys/*`.
- **Revs:**
  - gfvgothel6 goes 3 → 4.
  - cyeewog8vy goes 1 → 2. Its `revisions` array was empty and now has one entry.
  - The other eight go 2 → 3.
- **Method:**
  - Side-by-side sheets at ×1.5 to ×4 of each question as printed, laid against each answer. Where a transform is named or ruled out, the sheet also has the scripted transform: mirror for 2018 Q36, half turn and mirror for 2017 Q68.
  - The sheets use batch 6's `side.js` and batch 5's PNG decoder.
  - Each alt was written first, then solved from the alt alone (`apply.js --solve`), then compared with the key.
  - Scratch files are in `%TEMP%\alt8\`: `show.js`, `brief.js`, `prec.js`, `apply.js` (edits, `--cues`, `--solve`), `diff.js`, and the sheets (`q36a`–`q36e`, `q56a`, `q60a`–`q60c`, `q68a`, `q30a`, `q58a`, `q72en`, `q36_20a`).
- **Visibility:** every figure, label (1) to (4), letter, symbol and mark named in an alt or explanation is fully visible in the print.

## Per item: before → after, key check, explanation

**2017 PUP Q46 kkzkmd02r9 (mirror, key (3)), rev 2 → 3**
- **Before:** "…Answer figures (1)-(4): hexagons with N or a reversed N and M or W in different parts."
- **After:** the hexagon, the mirror line, and which letter is in which of the four parts. The N is described as "written the usual way" or "a backward N (И)". Answer slots: top left, top right, bottom left, bottom right.
- **Check (×1):**
  - (3) has И at the top left and M at the bottom right.
  - (1) keeps the N the usual way.
  - (2) has a W at the bottom right.
  - (4) has И at the top right and M at the bottom left (both letters left in their old parts).
  - The printed M is a plain sans-serif M, the same either way round.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** the old text was true but gave no distractor reasons. It now gives one for each.

**2017 PUP Q56 fo8y8eao3p (exact copy, key (3)), rev 2 → 3**
- **Before:** "…Answer figures (1)-(4): the same parts in different positions."
- **After:** the question figure line by line: the arrow; the plain line from the centre with the dash under it on its left; the line across the lower-left quarter; the tick hanging from the right half of the level diameter. Answer slots: arrow, plain line, dash, line across, tick.
- **Side-by-side at ×1.5 (q56a):**
  - (3) has every part where the question figure has it.
  - (1): arrow to the lower right with the dash above it, plain line to the lower left, line across the upper-right quarter, tick standing up on the left half.
  - (2): arrow to the lower left, line across the lower-right quarter, tick standing up on the right half.
  - (4): arrow to the upper left; the plain line and the dash are on the upper right.
- **Explanation fixed (EN and MR):** "the others are turned or mirrored" was false. No distractor is a single turn or mirror of the question figure:
  - (1) is close to a half turn, but the arrowhead is on the other lower line;
  - (4) changes only the upper half;
  - (2) moves some parts and keeps others.
  - The explanation now names what is out of place in each.
- **Key from the alt:** (3).

**2017 PUP Q68 gfvgothel6 (group of three, key (4)), rev 3 → 4**
- **Before:** "…Answer figures (1)-(4): four more bent lines in different positions, some of them mirror images."
- **After:** each figure gets slots for the corner, the long arm's direction, the short arm's direction, and the tick (which arm's end it is on, and its slant). This applies to the three given figures and the four answers.
- **Check (×1.5, with the scripted half turn and mirror of the first figure, q68a):**
  - The three given figures turn anticlockwise at the corner (going along the long arm, then the short arm).
  - (4) turns anticlockwise too, with the tick on the short arm. It lies close to the scripted half turn of the first figure, but the explanation does not rely on that.
  - (2) and (3) turn clockwise. (2) lies close to the scripted mirror of the first figure.
  - **(1) has its tick on the long arm** (its top end), not on the short arm.
- **Explanation fixed (EN and MR):**
  - "the others are mirror images, with the tick on the wrong side" was false for (1).
  - (4) is no longer called "the same line turned half a turn".
  - The new text gives the corner-turn test and why each of (1), (2) and (3) is out.
  - Late wording fix, before handover (EN and MR): "one bent line in three positions" became "the same kind of bent line in three positions", because I compared the stroke pattern, not every pixel.
- **Key from the alt:** (4).

**2018 PUP Q36 z8blkxn0n5 (mirror, key (4)), rev 2 → 3**
- **Before:** "…a band across with a dark striped patch on the left… Four answer figures (1)-(4) show versions with the dark patch in different places."
- **After:** the face, the two arcs, the band and wings, the three-section strip (top black, two white below), and the band's sharp raised corner at the right end. Answer slots: strip side, sections from the top, raised-corner end.
- **Check (×2 to ×4, scripted mirror beside the answers, q36a–q36e):**
  - (4): strip on the right with sections black, white, white, and the raised corner at the left end. This is the scripted mirror in every part checked.
  - (2) and (3): sections white, black, white. They agree with each other on every slot. In the print the two are near-copies, differing only in small drawing wobbles.
  - (1): strip on the left with three white sections, and the raised corner at the right end.
- **Explanation fixed (EN and MR):**
  - "the larger arc is to the left … with the arcs swapped" was false: the two arcs meet at both ends and look alike on both sides (q36d, ×2.5).
  - "(1) does not swap it" left out that (1) has no black section.
  - The MR gave no distractor reasons.
- **Key from the alt:** (4).

**2018 PUP Q60 imnun8qud1 (group of three, key (1)), rev 2 → 3**
- **Before:** "Three group figures: a triangle with inner lines and small circles and rectangles on its sides, shown in three different turns. Four upright answer triangles (1)-(4) with different inner lines and marks."
- **After:** every figure gets its point direction, inner lines, where each circle and rectangle sits, and the totals. Answer slots: inner lines, circles, rectangles.
- **Counts (×2.5, and the answers' bases at ×4, q60a–q60c):**

| Figure | Inner lines | Rectangles | Circles (all) | Corner without a circle |
|---|---|---|---|---|
| Group 1 (point up) | 1 | 1 | 3 | top |
| Group 2 (point right) | 3 | 3 | 5 | upper left |
| Group 3 (point down) | 2 | 2 | 4 | bottom |
| **(1)** | **2** | **2** | **4** | none |
| (2) | 2 | 3 | 5 | none |
| (3) | 1 | 2 | 4 | none |
| (4) | 2 | 3 | 2 | top |

- **What the counts give:** rectangles equal the inner lines, and the circles are two more. Only (1) fits.
- **Explanation fixed (EN and MR):** "one design drawn in different positions" and "figure (1) is the same design upright" were false. The group figures have 1, 3 and 2 inner lines. The explanation now gives the counts and why each distractor fails. It also says that (4) shares the group's free corner but fails the counts.
- **Key from the alt:** (1).
- **For the reviewer:** see "Unsettled" for the competing corner-pattern reading.

**2019 PUP Q30 vbd5b8381f (odd one out, key (4)), rev 2 → 3**
- **Before:** "Four swastika-like figures made of two crossing lines with bent arms, each with a black dot near one arm, drawn at different angles."
- **After:** each figure is described arm by arm, going clockwise from the arm that holds the dot. Each arm gets the way it points and the way its end bends, or, for the one arm whose end folds back at a sharp angle, the way it folds. No transform is named.
- **Check (×2, q30a):**
  - Counted clockwise from the dotted arm, (1), (2) and (3) read:
    - dotted arm bent clockwise, with the dot inside the bend;
    - next arm bent clockwise;
    - next arm folding back on its clockwise side;
    - last arm bent anticlockwise.
  - (4) reads: dotted arm bent anticlockwise; next arm clockwise; fold on its anticlockwise side; last arm anticlockwise.
- **Explanation (EN and MR):**
  - The old "the arms are bent the other way round" was loose: two of (4)'s arms bend as the group's do.
  - It now names the two that differ.
  - Late wording fix, before handover: "one figure at three tilts" became "share one pattern of bends, at three tilts". Two figures sit at a slant, and I did not script a 45° turn.
- **Key from the alt:** (4).

**2019 PUP Q58 3fiqf2pngx (series, key (3)), rev 2 → 3**
- **Before:** "…Four answer figures: upright lines with a pair of strokes at the bottom or single strokes in different places."
- **After:** the question figures height by height. Answer slots: middle, low down, and the line below the lowest strokes (none, or runs on a little).
- **Check (×2, q58a):**
  - (3) has only the bottom pair, with the line running on below it, as on every question figure.
  - (1) has the pair at the very foot, with no line below.
  - (2) has right strokes at the middle and low down.
  - (4) has a right stroke at the middle and a left stroke low down.
- **Explanation (EN and MR):** the old text was true. It now adds the left-before-right order and the distractor reasons.
- **Key from the alt:** (3).

**2019 PUP Q72 cyeewog8vy (coding, English, key (1)), rev 1 → 2**
- **Before:** "Four groups of five symbols each made from the table's symbols in different orders."
- **After:** each answer lists its five symbols in order, using the words of the code-table alt on set p2qrx0n023.
- **Check (×1.6, q72en):**
  - (1) MAYOR, (2) EMAOY, (3) MAORY, (4) TSEOR.
- **Explanation:** the old text was true. It now says what each distractor spells.
- **Key from the alt plus the table alt:** (1).

**2019 PUP Q72 2itdfpf0l6 (coding, Marathi, key (1)), rev 2 → 3**
- **Before:** the same generic sentence as cyeewog8vy.
- **After:** each answer's five symbols in order, using the words of the table alt on set w0p6iu4kwv. The alt is in English, like that set's alt.
- **Check (×1):**
  - चेहरा = च + े (मात्रा) + ह + र + ा (काना) = star, ||, circle with a cross, circle with a dot, = → (1).
  - (2) swaps काना and मात्रा.
  - (3) ends with मात्रा again.
  - (4) swaps ह and र.
- **Explanation (Marathi, in `content.en`):** the old text was true. The distractor reasons are added.
- **Key from the alt plus the table alt:** (1).

**2020 PUP Q36 inc0ud9rbu (series, key (4)), rev 2 → 3**
- **Before:** "…each with a small triangle, a bow-shaped piece with pointed ends and a curved band in different positions…"
- **After:** each circle gets slots for where the triangle is and which way it points, which way the arrow points, and where the band is.
- **Check (×1.6, q36_20a):**
  - The triangle goes top, right, bottom, left, always pointing outwards.
  - The arrow goes left, up, right, down.
  - The band is always opposite the triangle.
  - (4) has the first figure's arrangement.
  - (1) has the triangle pointing inwards.
  - (3) has the arrow pointing right.
  - **(2) has the arrow pointing down,** with the triangle at the right and the band at the left.
- **Explanation fixed (EN and MR):**
  - "figure 2 is the second figure again" was false: the second figure's arrow points up.
  - "each figure is the one before it turned a quarter turn clockwise" now says only how each part moves. That avoids an exact-transform claim I did not script.
- **Key from the alt:** (4).

## Levels

Precedents were pulled with `prec.js` by syllabus topic.

| Item | Before | After | Why |
|---|---|---|---|
| kkzkmd02r9 | mh t3 | **medium t2** | All three distractors fall at a glance, each on a different feature: the N's facing in (1), the W in (2), the old parts in (4). No one feature separates all four, so it is t2, not t1. This is the umpu4gwwcj and znnlnrjvh9 mirror shape (medium t2). |
| fo8y8eao3p | mh t3 | **medium t1** | The arrow points a different way in each answer, and only (3) has it to the upper right. One feature alone separates all four (batch 7 norm). Precedent: 8a36xzh9t7 (same topic, medium t1). It leaves practice and stays in full papers. |
| gfvgothel6 | hard t4 | **mh t3** | (1) falls on the tick's arm. (2) and (3) each need one handedness check (the turn at the corner) of a plain three-stroke line, all drawn upright or level. This is the fj7ev3iaw4 task (mh t3). It is lighter than vbd5b8381f, which is kept hard. |
| z8blkxn0n5 | mh t3 | **medium t1** | The black section is at the top of the strip in (4) only: (1) has none, and (2) and (3) have it in the middle. One look leaves only the key, and no distractor tests a wrong transform (a top-to-bottom flip would put black at the bottom, and no answer has that). Precedents: ehms5lunh1 and s7ar926nq0 (medium t1). It leaves practice. |
| imnun8qud1 | hard t4 | hard t4 (kept) | Three quantities counted in seven figures. The relation has to be found, and (4) carries a corner-pattern trap. |
| vbd5b8381f | hard t4 | hard t4 (kept) | An irregular four-armed shape at three tilts, two of them diagonal, with no same-tilt pair. tl79qxvh2l (hard t4) is the no-pair precedent. fj7ev3iaw4 went to mh only because of its side-by-side mirror pair. |
| 3fiqf2pngx | mh t3 | mh t3 (kept) | The order has to be found first. (2) and (4) fall at a glance, and (1) (pair at the very foot) is the one trap. This is the relation-plus-one-trap norm (batch 7 line 5), applied to a series. |
| cyeewog8vy | mh t3 | **medium t2** | One pass through the table with English letters. (2) and (4) fall on the first symbol and (3) on the third. Coding precedents at mh t3 (kw7986xe4d, zoxvjhbz1q, and the Marathi twin) need a decode or a Devanagari split. |
| 2itdfpf0l6 | mh t3 | mh t3 (kept) | The word has to be split into letters and vowel signs first, and each distractor is one slip in that split (काना/मात्रा swapped, मात्रा repeated) or in the order (ह/र swapped). Feedback msse-pyq-old-2019 line 79 set it to t3 by pairing it with the English twin at t3. With the twin now at t2, the Marathi item keeps t3 on its own basis, the split. |
| inc0ud9rbu | mh t3 | mh t3 (kept) | The movement has to be found first. (2) and (3) fall at a glance, and (1) (triangle pointing inwards) is the one trap. |

- **All moves are downward.** There are five relabels: three by one notch, and fo8y8eao3p and z8blkxn0n5 by two (t3 → t1).
- **The two t1 calls** are the ones most open to dispute. If either is judged t2, nothing else depends on it.

## Hints

- **None changed.** `diff.js` lists no `content.en.hint` or `content.mr.hint` change on any of the ten.
- **Each kept hint names a method and no deciding feature:**
  - kkzkmd02r9 and z8blkxn0n5: "Picture the question figure in the mirror and check each answer one part at a time."
  - fo8y8eao3p: the part hint.
  - gfvgothel6: "Find what the three given figures share, then test each answer figure."
  - imnun8qud1: "Look for a feature the three given figures share, then test each answer."
  - vbd5b8381f: the odd-one-out hint.
  - 3fiqf2pngx and inc0ud9rbu: "Compare the figures of the series one after another and note what changes each time."
  - cyeewog8vy: "Write the symbol for each letter in order and compare the groups."
  - 2itdfpf0l6: "शब्द अक्षरे आणि चिन्हे (काना, मात्रा) यांत फोडा आणि प्रत्येकाचे चिन्ह लिहा."
- **2itdfpf0l6's hint** names काना and मात्रा, which are the parts two distractors get wrong. Both appear in the printed table, though, and the hint gives no order and no symbol, so it settles no option. I kept it; the reviewer may want it checked.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". No hint, read with the options, settles an option.

## Cue rates (scripted: `%TEMP%\alt8\apply.js --cues`, reading the alts from the script)

- **Expected hits out of 10, ties broken at random (a guess is 2.5).**
- **Stoplist and word pattern:** batch 7's.
- **Slot granularity per item (batch 7 line 2):**
  - **Labelled slots** (split at "; ", label removed):
    - kkzkmd02r9: 4 slots (the four parts);
    - fo8y8eao3p: 5;
    - gfvgothel6: 4;
    - z8blkxn0n5: 3;
    - imnun8qud1: 3;
    - vbd5b8381f: 4 (one per arm);
    - 3fiqf2pngx: 3;
    - inc0ud9rbu: 3.
  - **Symbol rows** (split at ", "): cyeewog8vy and 2itdfpf0l6, 5 slots each.
  - **No prose items.**
- **Bases:**
  - **Literal:** slot values compared by position.
  - **Rotation-aware:** differs on two items only.
    - vbd5b8381f (odd one out): the bend sense of each arm counted from the dot.
    - gfvgothel6 (group): the turn at the corner and the tick's arm.
- **The word-share columns are 0 for the two coding items,** because their alts have no question text: the table is on the set record.

| Item | Lengths (1/2/3/4) | Key | Key's rank | Plurality, literal | Medoid (total shared slots), literal | Closest pair, literal | Rotation-aware (if different) |
|---|---|---|---|---|---|---|---|
| kkzkmd02r9 | 88/81/**81**/81 | 3 | 2–4 | 3/3/**4**/0 | 5/5/**6**/0 | 1-3, 2-3 | |
| fo8y8eao3p | 160/173/**174**/175 | 3 | 2 | 0/2/**4**/2 | 0/2/**4**/2 | 2-3, 3-4 | |
| gfvgothel6 | 137/134/135/**135** | 4 | 2–3 | 3/3/0/**1** | 4/4/0/**2** | 1-2 (unique, not key) | plurality 1/2/2/**1**; closest 2-3 (unique, not key) |
| z8blkxn0n5 | 95/95/95/**95** | 4 | 1–4 | 0/3/3/**2** | 0/5/5/**4** | 2-3 (unique, not key) | |
| imnun8qud1 | **160**/188/161/169 | 1 | 4 | **1**/1/0/1 | **2**/2/0/2 | 1-2, 1-4, 2-4 | |
| vbd5b8381f | 199/300/206/**291** | 4 | 2 | 0/0/0/**0** | all 0 | all six tied | plurality 4/4/4/**2**; key alone |
| 3fiqf2pngx | 68/103/**80**/102 | 3 | 3 | 2/2/**3**/2 | 2/3/**4**/3 | 1-3, 2-4 | |
| cyeewog8vy | **100**/105/100/84 | 1 | 2–3 | **4**/2/3/2 | **5**/3/3/3 | 1-3, 1-4 | |
| 2itdfpf0l6 | **98**/98/90/98 | 1 | 1–3 | **5**/4/5/3 | **10**/8/10/6 | 1-3, 2-3 | |
| inc0ud9rbu | 78/79/77/**76** | 4 | 4 | 2/0/2/**3** | 3/0/3/**4** | 1-4, 3-4 | |

| Rule | Literal | Rotation-aware | Call |
|---|---|---|---|
| Longest picks the key | 0.58 | 0.58 | no hit cue; see the anti-cue below |
| **Key strictly longest** | **0 of 10** (0 of the 8 items with a unique longest clause) | same | **anti-cue: pooled with batches 6 and 7, 0 of 20 (0.75^20 = 0.3%)** |
| Shortest picks the key | 2.58 (+0.8) | 2.58 | no cue |
| Key strictly shortest | 2 of 10 (imnun8qud1 by 1 character, inc0ud9rbu by 1) | same | batch 7: 1 of 10 |
| Per-slot consensus | **6.08 (+35.8)** | 5.83 (+33.3) | over the line; print-inherent (see below) |
| Medoid | **6.08 (+35.8)** | 5.83 | as consensus |
| "Never the odd one out" removes the key | 0.25 / 10 | 1.50 / 10 | low; print-inherent |
| Near-twin pick (random closest pair, random member) | 3.08 (+5.8) | 2.83 (+3.3) | under the line |
| Near-twin membership | 6.17 | 5.67 | membership, not a pick |
| Unique closest pairs holding the key | 0 of 2 | 0 of 2 | no cue (gfvgothel6 1-2 and z8blkxn0n5 2-3, neither holds the key) |
| Most / least bigram share with the question text | 2.25 / 1.08 | same | no cue |
| Most / least unigram share | 2.08 / 2.25 | same | no cue |

- **Length, strictly longest (batch 7 line 6): still 0.**
  - **No length was tuned for where the key falls.** The one length edit was on 3fiqf2pngx: all four clauses were given the same three slots. (1) had carried an unslotted phrase ("a pair at the very foot of the line, with no line below it"); it now reads "low down: pair; line below the lowest strokes: none".
  - That edit moved the key from strictly shortest (65 against 85 and 86) to rank 3, and the shortest rule from 3.58 to 2.58.
  - **The mechanism this batch:** MSCE's keys are mostly the plain arrangement: "pair", "nothing", "pointing up", "left", "M". Each distractor clause names its altered part ("right stroke only", "a backward N", "W", "(five in all)"). That tends to take more words or longer direction words.
  - **Where the key is close to longest:**
    - gfvgothel6 (135 against 137);
    - fo8y8eao3p (174 against 175);
    - cyeewog8vy (100 against 105);
    - 2itdfpf0l6 and z8blkxn0n5 (tied longest).
  - **Ruling:** under batch 7 line 6 this is now blocking. I made no wording change to break it, because the remaining routes are padding the keys or forcing all four clauses within 2 characters. The second is open if the reviewer rules it in; the five items above would need the least change.
- **Consensus and medoid (+35.8):**
  - **Sources:** they come from MSCE's one-change distractors around the key:
    - kkzkmd02r9: each distractor changes one part;
    - fo8y8eao3p: the question figure is the key, and each distractor moves some parts;
    - 3fiqf2pngx;
    - inc0ud9rbu: (1) and (3) change one part each;
    - cyeewog8vy and 2itdfpf0l6: each distractor is one swap.
  - **Print-inherent:** every slot is a real print feature, and the slots are parallel and in the same order.
  - **On the rotation-aware basis** it barely moves, because the two odd items are not the source.
  - This is higher than batch 7 (+16.7), because six of the ten are exact-copy, mirror, coding or series items whose keys sit between one-change distractors by design. The batch 3 to 7 ruling (print-inherent) applies.
- **Key positions:** 3, 3, 4, 4, 1, 4, 3, 1, 1, 4, which is (1)×3, (2)×0, (3)×3, (4)×4. These are fixed by the print (`fixedOrder`, past paper).
- **Banned-word check:** `apply.js` checks every alt for the batch 7 list (reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed, identical). There are no hits. "Mirror line" names a printed object, and "backward N" replaces "reversed N".

## Unsettled (for the solver and reviewer)

1. **imnun8qud1, two readings.**
   - The group figures each leave one corner without a circle. Their side circles equal their inner lines (1, 3, 2).
   - (4) shares the free corner but fails every count.
   - No answer satisfies "side circles = inner lines", because (1) has 1 side circle for 2 inner lines.
   - MSCE's key (1) follows from the totals: rectangles = inner lines, circles = inner lines + 2.
   - The explanation states the totals reading and names (4)'s free corner as the trap.
   - The item's `notes` already say "the answer figures differ in small marks; the key is MSCE's". I did not change the key.
2. **The two t1 relabels** (fo8y8eao3p, z8blkxn0n5): see Levels.
3. **The length anti-cue:** see Cue rates. It is now 0 of 20 pooled.
4. **z8blkxn0n5 (2) and (3)** get identical slot values, because the print draws them alike in every described part. A blind solver loses nothing, since both are out on the black section.
5. **Late wording fixes:** gfvgothel6 and vbd5b8381f each got one explanation sentence reworded (EN and MR) after `apply.js` wrote the items, using Edit on the line. `diff.js` and the validator were re-run afterwards. The revisions notes do not mention that wording, because it is part of the same rev.
6. **Marathi:** eight changed MR explanations and the Marathi explanation of 2itdfpf0l6 need the usual proofread. `tr.status` stays draft.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing `pyq-accept` on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired). The 10 drafts are exactly this batch.
- **Edit script safeguards** (`%TEMP%\alt8\apply.js`, dry run first). It aborts unless:
  - each line round-trips through JSON;
  - each item starts flagged, at the expected rev, with the expected key;
  - `tr.rev` equals rev and `tr.status` is draft (or, on the two single-language items, there is no Marathi block);
  - each old explanation contains an expected phrase;
  - the pack level agrees with `difficulty.label`;
  - each alt has the four answer clauses and no banned word.
- **Field diff against HEAD** (`%TEMP%\alt8\diff.js`): only the allowed fields changed, on only these ten lines, and line counts are unchanged.
  - The old `revisions` and `review.log` arrays are exact prefixes, each followed by one new entry.
  - Rev is +1, with `tr.rev` equal on the eight Marathi items, and status went flagged → draft.
  - Alts and EN explanations changed on 10, MR explanations on 8, levels on 5, hints on 0.
  - `git status` shows the four content files and the batch 7 feedback file. This report was written after that check.
- **Solve from the alt alone:** done for all ten before comparing with the key (`apply.js --solve`). For the two coding items it was done with the set's table alt. Each alt leaves exactly the stored key: (3), (3), (4), (4), (1), (4), (3), (1), (1), (4).
- **Feedback** (`msse-intel-fix-alt-batch7.jsonl`):
  - **Line 5 (level norm, to author) → `fixed`:** applied to the two series items, and to the mirror and exact-copy relabels.
  - **Line 6 (length cue, to author) → `fixed` on asks (1) and (2):** no key-only tuning, and the counts are reported pooled. Ask (3), blocking at 0, is the reviewer's call; the count is 0 of 20 pooled.
  - **Line 7** is addressed to the solver.
  - **Older lines:** msse-pyq-old-2017 line 87 (gfvgothel6) and msse-pyq-old-2019 line 79 (2itdfpf0l6) are already `fixed`. No open author line names these ten items.

## Round 2 (2026-12-10)

Input: solve report `reports/content/2026-12-10-msse-fix-alt-batch8-solve.md` (10/10 agree, imnun8qud1 ambiguous minor) and `reports/content/feedback/msse-intel-fix-alt-batch8.jsonl`. Three items were touched. There was no rev bump: each item's round 1 `revisions` entry was extended with a "Round 2 (2026-12-10, solve report ...)" note. No stem, option, key, image, level, hint, `notes` or `_pyq-keys` changed.

1. **imnun8qud1 (feedback line 1, ambiguous) → `fixed`.** The key stays MSCE's (1) at hard t4, and there is no `key_disputed`. The existing clause about (4) was kept. One sentence was added after it.
   - EN: "No answer keeps both the free corner and the counts, so the counts decide: they hold in two separate ways in every group figure (as many rectangles as inner lines, and two more circles), and only figure (1) fits them."
   - MR has the matching sentence (needs the usual Marathi proofread).
   - Holding the item out of practice is left to the reviewer.
2. **Length cue (feedback line 2, addressed to the reviewer, handled here at the operator's request) → `fixed`.** This was parallel wording in alt answer clauses only. Nothing was added to any key clause.
   - **gfvgothel6:** in clause (1), "tick: at the top end of the long arm" became "tick: at the top of the long arm". It is the same fact, since that long arm goes up. Lengths went from 137/134/135/135 to **133/134/135/135**: key (4) now ties (3) for longest.
   - **fo8y8eao3p:** clauses (2), (3) and (4) drop ", on its left" / ", on its right" after "dash: under the plain line". The plain line is a slanting radius, so "under" already fixes the side, and nothing is lost. The question-figure sentence keeps "on its left side". Lengths went from 160/173/174/175 to **160/160/161/161**: key (3) ties (4) for longest, and no clause is uniquely shortest.
   - **Explanations:** both still read true. They describe the question figure's dash and say that (4)'s line and dash "moved to the upper right".
   - **New counts** (script count, same clause basis as the solver):
     - Key strictly longest: 0 of 10 items, or 0 of 6 with a unique longest clause. Pooled on the unique-longest basis that is **0 of 18** (batch 6 0/5, batch 7 0/7, batch 8 0/6). Chance is 0.75^18 = 0.56%.
     - Key strictly shortest: 2 of 7 unique (imnun8qud1, inc0ud9rbu). Pooled that is 5 of 23 (21.7% against 25% chance), so no cue.
     - Gain from "drop the strictly longest": it removes a distractor on 6 items, so the expected score is 3.0/10 against 2.5 (**+5.0 points**, down from +6.7).
   - **Left alone:** cyeewog8vy (100 against 105). A tie there would need the coding clauses reworded. The remaining unique-longest distractors (kkzkmd02r9, imnun8qud1, vbd5b8381f, 3fiqf2pngx, cyeewog8vy, inc0ud9rbu) are long because they carry the altered print part. Whether this blocks is still the reviewer's call.
3. **Feedback statuses:** lines 1 and 2 were set to `fixed` in place, with `fixedIn` and a note. Lines 3 and 4 were already `fixed` (solver to reviewer).

**Self-check**
- **Edit script:** `%TEMP%\alt8\r2.js` (dry run first). It aborts unless:
  - each replaced phrase occurs exactly once;
  - the item is draft, with the last revision at the current rev dated 2026-12-10;
  - the key, the EN/MR stems and options, `fig.src`, `notes`, `packs` and `difficulty` are unchanged.
- **Diff:** `git diff --stat` shows 3 changed lines in `pup-pyq-2017.jsonl` (2) and `pup-pyq-2018.jsonl` (1), plus the feedback file.
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors**, 1 warning (the existing `pyq-accept` on pruaz9g6bl). Counts are 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Alt-alone solve:** the two changed alts still leave exactly the key. On gfvgothel6, (1) still has its tick on the long arm. On fo8y8eao3p, only (3) has the arrow to the upper right.

## Round 3 (2026-12-10)

Input: review report `reports/content/2026-12-10-msse-fix-alt-batch8-review.md` and feedback line 5 (kkzkmd02r9, wording-caused length cue, major). One item was touched, and only its `fig.alt` and its rev 3 `revisions` note changed. There was no rev bump and no status change.

1. **kkzkmd02r9 (feedback line 5) → `fixed`.** In answer clause (1), "top left: N written the usual way" became "top left: N facing forward".
   - **True to the print:** answer figure (1) has the normal, unreversed N in the top-left part, as round 1 recorded. "Facing forward" says the same thing and pairs with the other clauses' "a backward N (И)". The question-figure sentence keeps "The letter N, written the usual way, ...".
   - **Lengths:** "N facing forward" and "a backward N (И)" are both 16 characters, so the answer clauses are now **81/81/81/81** on the reviewer's basis (was 88/81/81/81). That is an exact tie, so "drop the strictly longest" no longer removes anything on this item. These were hand-counted, then confirmed by a node one-liner that reads the alt from the file.
   - **Alt-alone solve:** still exactly (3). (1) has the N facing forward, (2) has W, and (4) has the letters in their old parts.
   - **Explanation:** unchanged and still true. It says "(1) leaves the N facing the usual way", which matches the new alt.
2. **Revisions:** a "Round 3" sentence was appended to the rev 3 note.
3. **Feedback:** line 5 was set to `fixed` in place, with `fixedIn` and a note. Lines 6 to 8 were left as they are (line 6 asks for no edit beyond line 5, line 7 is for the coordinator, and line 8 is for the solver).

**Self-check**
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors**, 1 warning (the existing `pyq-accept` on pruaz9g6bl). Counts are 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Unchanged:** stems, options, key, explanations (EN/MR), hint, level, `notes` and `_pyq-keys`.
