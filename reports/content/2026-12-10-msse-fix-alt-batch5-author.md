# msse-intel alt-text batch 5: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt5`, branch `msse-fix-alt-batch5` (head 1e3de5fa, uncommitted when written).
- **Fields changed:**
  - **On all ten lines:** `fig.alt`, `rev` +1, `content.mr.tr.rev` (moved with rev), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Levels changed on seven:** 6n1vqysms6, q5pr77v1k0, 1hruo90l0e, znnlnrjvh9, smbxvqcrj6, s7ar926nq0, mm8wysqs29 (`difficulty.label`, `difficulty.toughness` and the pack level, which agree).
  - **Explanations changed on all ten (EN and MR).** Three were false against the print (6n1vqysms6, mm8wysqs29, and q5pr77v1k0's text fitted a distractor too); the rest were thin or used "upside down" / "flipped" without a direction.
  - **Hints changed on nine (EN and MR):** all except 6n1vqysms6, whose hint was already generic. Checked per item in the field diff (below), not from memory.
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note`), `fixedOrder`, `set`, notes and `_pyq-keys`.
- **Revs:** one bump per item. 6n1vqysms6 goes 3 → 4; the other nine go 1 → 2.
- **Method:** zoomed crops (×1.3 to ×6) and side-by-side sheets of the question (as printed, flipped top to bottom, reversed left to right, or turned half a turn) against each answer (`%TEMP%\alt5\crop.js`, `side.js`; a small PNG reader written in node because Python is not available in this session). Each alt was written first, then solved from the alt alone, then compared with the key. Scratch files are in `%TEMP%\alt5\`.
- **Visibility:** every figure, label (1) to (4), letter and digit named in an alt or explanation is fully visible.

## Per item: before → after, key check, explanation

**2021 PUP Q40 6n1vqysms6 (water, key (1)), rev 3 → 4**
- **Before:** "…a rectangle with a small crossed box in one corner, an arrow-like shape, a small triangle and a small circle… Four answer rectangles show the same parts arranged and turned differently."
- **After:** the question figure part by part (left column of two squares, the upper one crossed; a large triangle pointing right; a level line with a small white triangle pointing up above it and a small white circle below). All four answers have the cross in the lower square, so that is stated once. Slots: what is above the level line, what is below it (shape, colour, direction).
- **Answers as checked at ×1.5:** (2) has a black triangle pointing down; (3) has the white triangle pointing up above the line and the circle below; (4) has the circle above and the white triangle below, still pointing up.
- **Key from the alt:** circle above, white triangle pointing down below. Only (1) fits.
- **Explanation fixed (EN and MR):** "figure 3 is not flipped" was false: (3)'s crossed box has moved to the bottom; only the triangle and circle stay. Now "figure 3 moves the crossed box but leaves the triangle at the top and the circle at the bottom" / "आकृती 3 मध्ये फुलीचा चौकोन खाली गेला आहे, पण त्रिकोण वरच व वर्तुळ खालीच राहिले आहे".
- **Hint:** kept ("Compare each answer with the question figure one part at a time."), already generic.

**2024 PSS Q42 q5pr77v1k0 (water, key (4)), rev 1 → 2**
- **Before:** "…a fish shape (with a small circle) at the top right, a heart at the bottom left and a crescent at the bottom right… Four answer figures place these shapes differently."
- **After:** slots are the fish (where; where its nose and eye are), the heart (where; where its point is) and the crescent (where; which way it bulges; which way its hollow side faces).
- **Side-by-side checks:** (2) is the question reversed left to right, exactly. (3) has the fish and heart turned half a turn but the crescent left as printed. (1) and (4) both put the fish at the lower right and the heart at the upper left; they differ only in the crescent: in (4) it bulges to the upper right with its hollow facing the lower left (the flipped question), in (1) it bulges to the lower left with its hollow facing the upper right.
- **Key from the alt:** fish lower right with nose and eye at the bottom-right corner, heart upper left with its point in the top-left corner, crescent upper right bulging to the upper right, hollow to the lower left. Only (4) fits.
- **Explanation fixed (EN and MR):** "the fish, the heart and the crescent move from top to bottom … Option 4 matches" fitted (1) as well. It now says how each shape lies after the flip, then: "Option 1 is the same except that the crescent's hollow side faces the upper right; option 2 is a left-right mirror image (the fish is at the upper left); and option 3 puts the fish at the lower left."
- **Hint:** "Check where the small circle on the fish ends up." pointed at a feature (it removes (2) and (3)) → the generic water hint.

**2024 PUP Q55 1hruo90l0e (water, key (1)), rev 1 → 2**
- **Before:** "…a dolphin leaping up to the right… Four answer figures show the dolphin turned or flipped in different ways." "Leaping up to the right" was wrong: the head is at the upper left and the tail at the lower right.
- **After:** slots are the head (where), the snout (which way), the tail (where). The eye in the head is common to all four, stated once.
- **Side-by-side checks:** (2) is the question reversed left to right; (3) is the question turned half a turn; (4) has the head at the bottom with the snout pointing down.
- **Key from the alt:** head lower left, snout left, tail upper right. Only (1) fits.
- **Explanation fixed (EN and MR):** "flips the figure upside down" → "flips the figure top to bottom", and it now names where the head, snout and tail go and why (2) (left-right mirror), (3) (half turn) and (4) (head pointing down) are out.
- **Hint:** "In a water image, left and right do not change." stated the method → the generic water hint.

**2024 PUP Q56 y0iv15yeud (water, letters, key (4)), rev 1 → 2**
- **Before:** "…the letters PRN above a water line. Four answer figures show the letters PRN upside down or reversed in different ways."
- **After:** every answer keeps the order P, R, N (stated once). Slots: the P (stem side, bowl), the R (stem side, bowl, leg), the N (which way its slanting stroke runs).
- **Answers as checked at ×2 to ×3:** (1) and (2) have the R with its stem on the right, bowl at the bottom left, leg at the top left (the R turned half a turn); (2) also has a normal N; (3) has the P with its stem on the right and bowl at the bottom left.
- **Key from the alt:** P stem left, bowl bottom right; R stem left, bowl bottom right, leg top right; N stroke from top right to bottom left. Only (4) fits.
- **Explanation fixed (EN and MR):** "each letter turns upside down" can be read as a half turn, which gives (1)'s R and (3)'s P. It now says each letter is flipped top to bottom, where each part goes, and why (1), (2) and (3) are out.
- **Hint:** "Keep the order P, R, N from left to right." stated a step → the generic letter hint.

**2024 PUP Q72 znnlnrjvh9 (mirror, key (3)), rev 1 → 2**
- **Before:** "…a wavy-sided strip with a hook and dot at the top right and an arrow pointing up to the left inside… Four answer figures show it flipped or turned in different ways."
- **After:** slots are the hook and dot (corner; which way the hook opens; which side the dot is), the arrow (where it starts and which way it runs), other marks.
- **Side-by-side checks:** (1) is the question turned half a turn; (4) is the question flipped top to bottom; (2) and (3) are both the question reversed left to right, but (2) carries an extra small black arched mark near the bottom, just right of the arrow's foot.
- **Key from the alt:** hook and dot at the top-left corner, hook opening left, dot on its left; arrow from the bottom-left corner up to the right; no other mark. Only (3) fits.
- **Explanation (EN and MR):** the one-line explanation was true but gave no reason against the near-twin. It now says where the hook, dot and arrow go and why (2) (extra mark), (1) (half turn) and (4) (top-to-bottom flip) are out.
- **Hint:** "In a mirror image, top and bottom do not change." stated the method → the generic mirror hint.

**2024 PUP Q73 hfwi98dtsx (mirror, digits, key (4)), rev 1 → 2**
- **Before:** "…the number 769 with a mirror line on the right. Four answer figures show 769 reversed in different ways."
- **After:** the question digits are described part by part; each answer slot (left, middle, right) says where the loop is, which side the stem is on and which way it curls, or which end of the 7's bar its stroke leaves from.
- **Answers as checked at ×3 to ×4:** (1) reads 7, 6, 9 with the 7 and 6 reversed and the 9 normal; (2) has a normal 6 in the middle; (3) has a normal 9 (loop at the top, stem on the right) in the middle, not a 6.
- **Key from the alt:** left: loop at the top, stem on the left; middle: loop at the bottom, stem on the right; right: 7 with its stroke slanting down to the right from the bar's left end. Only (4) fits.
- **Explanation (EN and MR):** true but bare. It now says where each digit's stem goes and why (1), (2) and (3) are out.
- **Hint:** "Both the order of the digits and each digit itself are reversed." stated both steps → "Compare each answer with the question figure one digit at a time." / "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अंक घेऊन ताडून पाहा."

**2025 PSS Q53 smbxvqcrj6 (water, key (3)), rev 1 → 2**
- **Before:** "…a bottle-shaped jar with its neck at the top and a striped fish inside… Four answer figures with the jar and fish flipped in different ways."
- **After:** slots are the neck, which way the fish faces, the upper fin's stripes, the lower fin's stripes, the thick band, the tail's thick black edge, and the white band behind the head. The black head is common to all four.
- **Answers as checked at ×3 to ×6:** (1) and (4) have the fish facing left with the question's stripe layout (upright stripes above); (4) keeps the neck at the top. (2) faces right with its neck at the bottom, but its lower fin has slanting stripes, its tail has no thick edge and its head has no white band behind it.
- **Key from the alt:** neck at the bottom; fish facing right; level stripes above, upright stripes below; thick band just above the lower fin; thick edge on the tail's lower lobe; white band present. Only (3) fits.
- **Explanation fixed (EN and MR):** "its striped half moves from the bottom to the top" was loose (both fins are striped) and "upside down" is now "top and bottom swap". It now says where each part goes and why (1), (2) and (4) are out.
- **Hint:** "In a water image top and bottom swap, left and right do not." stated the method → the generic water hint.

**2025 PUP Q27 g0o6q57gk5 (mirror, digits, key (4)), rev 1 → 2**
- **Before:** "Question figure 295 with a mirror line on its right; four answer figures showing different reversed versions of 295."
- **After:** digit slots (left, middle, right) as for hfwi98dtsx: where the bar, bowl and curve of the 5 and the 2 are, and where the middle digit's loop is and which side its stem is on.
- **Answers as checked at ×3 to ×5:** (1) is 295 turned half a turn (every digit upside down, the 5 first); (2) has a 6 shape in the middle (loop at the bottom, stem on the left); (3) has a normal 9 in the middle (stem on the right).
- **Key from the alt:** left: bar at the top running left, bowl at the bottom bulging left; middle: loop at the top, stem on the left; right: curve at the top bulging left, bar at the bottom. Only (4) fits.
- **Explanation (EN and MR):** "each digit is flipped" did not say which way (a top-to-bottom flip gives none of the options). It now says each digit is reversed left to right, none flipped top to bottom, and why (1), (2) and (3) are out.
- **Hint:** "Read the number from right to left and flip each digit." stated both steps → the generic digit hint.

**2025 PUP Q28 s7ar926nq0 (mirror, letters, key (1)), rev 1 → 2**
- **Before:** "Question figure CRY with a mirror line on its right; four answer figures showing reversed or flipped versions of CRY."
- **After:** slots are the order, the C (which way it opens), the R (stem, bowl, leg), the Y (where its fork is).
- **Answers as checked at ×3:** (2), (3) and (4) all keep the order C, R, Y with the R's bowl at the bottom; (2) has the C opening left and the Y's fork at the bottom; (3) has the Y upright; (4) has the Y's fork at the bottom.
- **Key from the alt:** order Y, R, C; C opening left; R stem on the right, bowl at the top left, leg at the bottom left; Y fork at the top. Only (1) fits.
- **Explanation (EN and MR):** true; one sentence added: "Figures (2), (3) and (4) keep the order C, R, Y and put the R's bowl at the bottom."
- **Hint:** "The last letter comes first; check which way each letter faces." stated the order step → the generic letter hint.

**2025 PUP Q30 mm8wysqs29 (water, digits, key (3)), rev 1 → 2**
- **Before:** "Question figure 671 with a water line underneath; four answer figures with flipped versions of 671."
- **After:** digit slots (left, middle, right): where each loop, bar and flag is and which side each stem is on.
- **Answers as checked at ×2.5:** (1) is 671 turned half a turn (the 1 first, with its flag at the bottom right; the 7's stroke rising from the bar's left end; a 9 shape last); (2) has the 6 reversed left to right (loop at the bottom, stem on the right) but the 7 and 1 flipped as in the key; (4) is 671 unchanged.
- **Key from the alt:** left: loop at the top, stem on the left; middle: bar at the bottom, stroke rising up to the left from the bar's right end; right: flat bar at the top, flag at the bottom left. Only (3) fits.
- **Explanation fixed (EN and MR):** "Figure (1) is the mirror image" (MR "आकृती (1) ही आरशातील प्रतिमा आहे") was false: a left-right mirror keeps every digit upright, and (1) is the number turned half a turn. "Each is upside down" is now "each is flipped top to bottom", and it now says why (2) and (4) are out.
- **Hint:** "The order of the digits does not change in a water image." stated a step → the generic digit hint.

## Levels

Precedents compared before each change: vc4u07rjyz and z6dr8tm66e (medium t2: two distractors at a glance, one trap), n0sknittag and sd9zvawss4 (medium t2, letters), 3vw1xjeimq and xobu8wg5u3 (medium-hard t3: digits, one at a glance and two one-digit traps), vdn8w7dh0p (medium-hard t3: two at a glance and a near-twin needing a part carried through the flip), a6mpw6sf1x (medium t1: all three distractors at a glance).

| Item | Before | After | Why |
|---|---|---|---|
| 6n1vqysms6 | mh t3 | **medium t2** | (2) (black triangle) and (3) (triangle and circle unswapped) fall at a glance; only (4)'s upward triangle is a trap (like z6dr8tm66e) |
| q5pr77v1k0 | hard t4 | **mh t3** | one change; (2) and (3) fall at a glance on the fish; the near-twin (1) needs the tilted crescent carried through the flip (like vdn8w7dh0p) |
| 1hruo90l0e | mh t3 | **medium t2** | (2) and (4) fall at a glance on the head; only the half-turn trap (3) is left, which is the concept tested (like n0sknittag) |
| y0iv15yeud | mh t3 | mh t3 | nothing falls at a glance (all keep P, R, N); three one-letter traps, (1)'s half-turned R the subtle one; harder than sd9zvawss4 and n0sknittag |
| znnlnrjvh9 | mh t3 | **medium t2** | (1) and (4) fall at a glance (hook at the bottom); only (2)'s extra mark is a trap (like vc4u07rjyz) |
| hfwi98dtsx | mh t3 | mh t3 | (1) falls on the order; (2) and (3) each differ in one digit (like 3vw1xjeimq) |
| smbxvqcrj6 | mh t3 | **medium t2** | (1) and (4) fall at a glance (fish facing left); the near-twin (2) differs in three visible details (like vc4u07rjyz) |
| g0o6q57gk5 | mh t3 | mh t3 | (1) falls at a glance (upside down); (2) and (3) each differ in one digit (like 3vw1xjeimq) |
| s7ar926nq0 | mh t3 | **medium t1** | (2), (3) and (4) all keep the order C, R, Y with the R's bowl at the bottom, so all three fall at a glance (like a6mpw6sf1x); practice leaves it out, full papers keep it |
| mm8wysqs29 | mh t3 | **medium t2** | (4) (unchanged) and (1) (1 first) fall at a glance; only (2)'s left-right 6 is a trap (like n0sknittag) |

## Hints

- **Replaced on nine items.** Each old hint stated the method or a step (flip top to bottom, keep the order, read right to left), or on q5pr77v1k0 pointed at a feature. The new ones:
  - mirror (znnlnrjvh9): "Picture the question figure in the mirror and compare each answer with it one part at a time." / "प्रश्नाकृतीची आरशातील प्रतिमा डोळ्यासमोर आणा आणि प्रत्येक उत्तर एकेक भाग घेऊन तपासा."
  - water (q5pr77v1k0, 1hruo90l0e, smbxvqcrj6): "Picture the question figure reflected in the water and compare each answer with it one part at a time." / "प्रश्नाकृतीचे पाण्यातील प्रतिबिंब डोळ्यासमोर आणा आणि प्रत्येक उत्तर एकेक भाग घेऊन तपासा."
  - letters (y0iv15yeud, s7ar926nq0): "Compare each answer with the question figure one letter at a time." / "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अक्षर घेऊन ताडून पाहा."
  - digits (hfwi98dtsx, g0o6q57gk5, mm8wysqs29), new wording on the letter pattern: "Compare each answer with the question figure one digit at a time." / "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अंक घेऊन ताडून पाहा."
- **Kept on one item:** 6n1vqysms6 ("Compare each answer with the question figure one part at a time."), generic and approved before.
- **Checked against the diff:** `diff.js` lists `content.en.hint` and `content.mr.hint` as changed on exactly these nine and not on 6n1vqysms6.
- **Hint-plus-options test:** the options are "Figure (n)". The only word a hint shares with them is "figure". No hint settles an option.

## Clause lengths, the key's rank (rank 1 = longest) and slot agreement

| Item | (1) | (2) | (3) | (4) | Key | Key's rank | Slots in plurality (1/2/3/4) | Closest pair (slots shared) |
|---|---|---|---|---|---|---|---|---|
| 6n1vqysms6 | **102** | 102 | 100 | 100 | 1 | 1–2 | **1**/1/0/1 | 1-2, 1-4, 2-4 (1 of 2) |
| q5pr77v1k0 | 216 | 215 | 216 | **216** | 4 | 1–3 | 2/0/0/**2** | 1-4 (2 of 3) |
| 1hruo90l0e | **71** | 72 | 72 | 66 | 1 | 3 | **0**/1/2/1 | 2-3, 3-4 (1 of 3) |
| y0iv15yeud | 163 | 163 | 164 | **164** | 4 | 1–2 | 3/2/2/**3** | 1-2, 1-4, 3-4 (2 of 3) |
| znnlnrjvh9 | 174 | 241 | **172** | 177 | 3 | 4 | 1/2/**3**/1 | 2-3 (2 of 3) |
| hfwi98dtsx | 259 | 259 | 262 | **259** | 4 | 2–4 | 1/2/2/**3** | 2-3, 2-4, 3-4 (2 of 3) |
| smbxvqcrj6 | 203 | 206 | **206** | 200 | 3 | 1–2 | 7/5/**5**/6 | 1-4 (6 of 7) |
| g0o6q57gk5 | 209 | 222 | 225 | **225** | 4 | 1–2 | 1/3/2/**2** | 2-3, 2-4, 3-4 (2 of 3) |
| s7ar926nq0 | **126** | 130 | 128 | 131 | 1 | 4 | **2**/4/4/4 | 2-4, 3-4 (3 of 4) |
| mm8wysqs29 | 269 | 265 | **268** | 265 | 3 | 2 | 0/2/**2**/0 | 2-3 (2 of 3) |

- **Length:** the key is strictly longest in none. smbxvqcrj6 first drafted with the key 22 characters longest ("thick black edge on the lower lobe" against "plain outline"); the tail and head-band slots were reworded to the same pattern ("thick black edge on neither lobe", "white band behind the head: yes / none"), leaving a tie at 206. znnlnrjvh9's longest clause is the near-twin (2) (its extra mark), not the key.

**Cue rates, expected hits out of 10, ties broken at random (a guess is 2.5):**

| Rule | Batch 5 | vs guess | Pooled batches 3–5 (n = 30) |
|---|---|---|---|
| Longest | 2.33 | −0.17 | |
| Shortest | 2.33 | −0.17 | |
| Per-slot consensus (most plurality slots) | 3.83 | +1.33 | 18.3 (61%) |
| Near-twin (member of the closest pair) | 5.67 | +3.17 | 13.4 (45%) |
| Odd one out (fewest agreements) | 2.50 | 0 | 4.0 (13%) |
| "Never the odd one out" removes the key | 2.50 / 10 | not near zero | 4.0 / 30 |
| Most bigram share with the question text | 2.00 | −0.5 | batches 1–5: 16.25 / 45 (36%) |
| Least bigram share | 1.50 | −1.0 | |
| Most unigram share (stopwords out) | 3.92 | +1.42 | |
| "Never the least unigram share" removes the key | 1.25 / 10 | | 2.75 / 30 (9%) |

- **Consensus** is lower than batches 3 and 4 (75%) because several items here have the key as the odd one out on a slot list where the distractors share a change (1hruo90l0e, s7ar926nq0, mm8wysqs29: the distractors share "head at the top" or "order C, R, Y" or similar).
- **Near-twin (+31.7)** is print-inherent, as the batch 4 review ruled: MSCE built the distractors from the key by changing one or two parts, so most closest pairs contain the key (q5pr77v1k0 (1)/(4), znnlnrjvh9 (2)/(3), mm8wysqs29 (2)/(3)). It is the same information a sighted candidate gets by looking. No edit.
- **Most unigram share (+14)** comes from the same mechanism (the distractors' differing slots carry words the question text lacks, such as "none", "slanting", "arched mark"). Print-inherent.
- **Key positions:** 1, 4, 1, 4, 3, 4, 3, 4, 1, 3, fixed by the print.

## For the reviewer

- **6n1vqysms6 level:** the 2026-12-07 review (msse-pyq-old-2021 feedback line 316) judged it "plays t3" when it lowered t4 → t3. I relabel to medium t2 on the batch 4 precedents (z6dr8tm66e, vc4u07rjyz: two distractors at a glance, one trap). If the reviewer prefers the 2026-12-07 call, nothing else depends on it.
- **s7ar926nq0 → medium t1:** this takes it out of practice (PYQ floor), as a6mpw6sf1x did in batch 3. The only answer with the order Y, R, C is the key, so a pupil who knows a mirror reverses the order needs nothing else.
- **y0iv15yeud kept at medium-hard t3** although it has upright letters: unlike sd9zvawss4 and n0sknittag, no distractor falls on the order, and (1)'s trap is the R turned half a turn, which looks like the flipped R at a glance.
- **hfwi98dtsx (3):** the middle digit is a normal 9, not a 6; the alt and explanation say so ("puts a 9 in the middle instead of a reversed 6").
- **q5pr77v1k0 (3):** only the fish and heart are turned half a turn; the crescent stays as printed. The explanation says only "option 3 puts the fish at the lower left", which is true and enough.
- **Half-turn and flip claims in explanations** (1hruo90l0e (2) mirror and (3) half turn; znnlnrjvh9 (1) half turn and (4) flip; g0o6q57gk5 (1) and mm8wysqs29 (1) half turns; q5pr77v1k0 (2) mirror) were each checked on a side-by-side sheet of the transformed question against the answer.
- **Marathi:** ten changed explanations and nine new hints (the digit hint is a new wording) need the usual proofread. `tr.status` stays draft.
- **Banned-word check:** the alts contain none of reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down or reversed (checked by the edit script). "Mirror line" and "water line" name printed objects.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Edit script safeguards** (dry run first; `%TEMP%\alt5\apply.js`). It aborts unless:
  - each target line round-trips through JSON byte for byte;
  - each item starts flagged, at the expected rev, with `tr.rev` equal to rev and the expected key;
  - each replaced explanation phrase occurs exactly once;
  - the pack level agrees with `difficulty.label` before a relabel;
  - each alt has the four answer clauses and no banned word.
- **Field diff against HEAD** (`%TEMP%\alt5\diff.js`): only the fields listed above changed, on only these 10 lines, and the line counts are unchanged. The old `revisions` and `review.log` arrays are exact prefixes, each followed by one new entry. Hints changed on nine items, levels on seven, explanations on ten, as stated.
- **Solve from the alt alone:** done for all ten before comparing with the key; each alt leaves exactly the stored key.
- **Feedback:**
  - `msse-intel-fix-alt-batch4.jsonl` line 8 (2jxkn65fuz, report accuracy) → `fixed`: per-item hint diff adopted; the 2jxkn65fuz hint swap waits until that approved item is next reopened.
  - Line 9 (print-inherent cues, pooled reporting) → `fixed`: reported above, pooled with batches 3 and 4.
  - Line 10 is addressed to the solver.
  - No open line names any of these ten items. Older open author lines in the batch 2 and batch 3 files name items outside this batch (several were already acted on in those batches' round 2) and are left for the coordinator.

## Round 2

- **Input:** blind solve `reports/content/2026-12-10-msse-fix-alt-batch5-solve.md` (10/10 AGREE, all level calls endorsed) and `reports/content/feedback/msse-intel-fix-alt-batch5.jsonl`.
- **s7ar926nq0, Marathi explanation only.** I checked it against the English explanation and the print. In (1) the C opens to the left, the R has its stem on the right (facing left) and the Y's fork stays at the top.
  - Old: "आरशात CRY चा क्रम उलटून YRC होतो आणि प्रत्येक अक्षर उलटे दिसते (C ची बाजू, R ची दिशा), जसे आकृती (1) मध्ये."
  - New: "आरशात CRY चा क्रम उलटून YRC होतो आणि प्रत्येक अक्षर डावे-उजवे उलटते: C डावीकडे उघडतो, R चे तोंड डावीकडे होते आणि Y तसाच राहतो, जसे आकृती (1) मध्ये."
  - I kept the solver's structure with two changes. "R चे तोंड डावीकडे होते" (faces left) follows the English "faces left" more closely than "वळतो" (turns). "डावे-उजवे उलटते" is the natural agreement. The second sentence (on (2), (3) and (4)) is unchanged. The Marathi now matches the English clause by clause, and nothing in it can be read as upside down.
- **Bookkeeping:** no rev bump; rev and `tr.rev` stay 2. The round 1 `revisions` entry is extended with a Round 2 note. `review.log` is untouched. Stem, options, key, alt, image, hint, level and `_pyq-keys` are unchanged. No other item was edited.
- **Feedback** (`msse-intel-fix-alt-batch5.jsonl`):
  - Line 1 (s7ar926nq0 MR style) → `fixed`.
  - Lines 2 and 3 (level confirmations on s7ar926nq0 and 6n1vqysms6) → `wontfix`: info only, labels kept.
  - Line 4 (print-inherent cue rates) → `wontfix`: info only. The rates come from the printed options; the alts keep parallel slot wording.
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl, outside this batch). 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
