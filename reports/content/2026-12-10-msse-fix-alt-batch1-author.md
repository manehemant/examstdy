# 2017 PSS Paper 2 alt-text batch 1: author

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/alt1`, `msse-fix-alt-batch1` (from 11942af7, the operator's flag commit on top of production 3b50cba6). Not committed.
- **Trigger:** the five 2017 items on the "short generic answer summary" list in `reports/content/2026-12-10-msse-fix-alt-author.md` (Round 2), flagged by the operator in 11942af7.
- **Rules followed:** `reports/content/2026-12-10-msse-fix-alt-review2.md`, sections 3 and 4, and the batch note in Round 3 of the author report. Every question figure and every answer figure (1) to (4) is described as printed. Every answer clause gives the same features in the same order, distractors included. No clause says which one is correct, and no clause uses "reflection", "same as the question" or similar. The key's length rank falls where the content puts it; I padded no clause.
- **Changed file:** `content/msse-intel/pss-pyq-2017.jsonl`, 5 lines. On each item, only `fig.alt`, `rev` (+1), one appended `revisions` entry, `review.status` (flagged → draft) and one appended `review.log` entry changed. The stem, options, key, explanation, hint, image, packs, difficulty and provenance are untouched, and the earlier revisions and log entries are byte-identical. Every other line in the file is byte-identical: the script checked that each target line round-trips through `JSON.parse`/`JSON.stringify` before editing.
- **Untouched:** `content/_pyq-keys/*`, the images, every other item. I ran no promote or approve.

## Method

I opened each PNG in `content/msse-intel/img/` and made enlarged scratch crops (×2 to ×8) of the question figure, each answer figure and the small details (line counts on the Q43 stars, the Q73 eyes, neck lines and body patch, the Q74 side triangles, every edge of the Q75 pieces). The scratch files are `%TEMP%\alt1b-*.png`, with the crop script `%TEMP%\alt1b-crop.py` and the edit script `%TEMP%\alt1b-apply.js`; none is committed. The crops are sharp enough, so I did not need the booklet render.

**Visibility check:** in all five images, the question number, every question figure, the "?" box (Q43) and all four answer labels (1) to (4) are fully inside the crop. Nothing named in an alt is clipped.

After writing each alt, I solved the item from the alt alone, before checking it against the key.

## Per item

### msse-intel:8gr06dhrqm (Q43, series), rev 2 → 3

**Before:**
> Question figures: a five-pointed star with a fold line and small circles, turned a quarter turn each time, with one more small circle and one more line each time; the fourth box is '?'. Answer figures (1) to (4): stars with four small circles or three, and parallel lines drawn across them at different angles.

**After:**
> Question figures, four boxes in a row: (first) a five-pointed star with one point straight down, one straight line running from that point up to the notch opposite it, and one small circle outside the star on its left; (second) the star with a point to the left, two parallel lines running from that point across to the notch on the right, and two small circles, one above the star and one at the right-hand notch; (third) the star with a point straight up, three parallel lines running from that point down to the notch at the bottom, and three small circles, on the left, on the right and at the bottom notch; (fourth) an empty box with a question mark. Answer figures (1) to (4), each a five-pointed star in a box: (1) the star tilted, with a point to the upper left; three parallel lines running diagonally from that point down to the notch at the lower right; four small circles, at the upper left, upper right, left and bottom; (2) the star with a point to the right; four parallel horizontal lines running from that point across to the notch on the left; four small circles, at the upper left, upper right, left and bottom; (3) the star with a point straight up; four parallel lines slanting from the right-hand point down to the left side of the star; four small circles, at the upper left, left, right and bottom; (4) the star with a point straight up; four parallel lines slanting from the upper right down to the notch on the left; three small circles, at the upper right, left and right.

- **Features per answer, in order:** which way the star points; how many lines, and from where to where; how many small circles, and where.
- **What I checked at ×5 to ×6:** the line counts are (1) 3, (2) 4, (3) 4, (4) 4. In (1), the top line starts on the star's top edge just right of the point, and the other two start at the point. The circles are 4, 4, 4 and 3.
- **The old alt said "turned a quarter turn each time".** That states the rule. The new alt gives each figure's direction instead (down, left, up), which is what a sighted student sees.
- **Solve from the alt alone:** the point turns down → left → up, so next it points right. The lines go 1, 2, 3, so next there are 4, running from the point to the opposite notch. The circles go 1, 2, 3, so next there are 4. Only (2) fits, matching key [1] (MSCE 2).

### msse-intel:ahdd5b5ob6 (Q72, figure completion), rev 3 → 4

**Before:**
> A circle divided into four quarters with curved shapes, two dots, a small circle and a small triangle; one quarter is missing. Answer figures (1) to (4): quarter pieces with a small circle, a dot or a triangle.

**After:**
> A question figure: a circle divided into four quarters by a vertical and a horizontal line through its centre. Across the top of the two upper quarters, straddling the vertical line, is a piece with a flat top edge and two curved sides that both bow to the left. Its right side ends on the horizontal line; its left side carries on below the horizontal line as an S-shaped curve through the bottom-left quarter, ending in a short flat foot on the vertical line near the bottom of the circle. Top-left quarter: a black dot near the circle's edge and, below it, the narrow flat top of a trapezoid whose outer side slants outwards going down; the trapezoid continues into the bottom-left quarter, wider, with the S-shaped curve as its inner side, and holds a small open circle there. Top-right quarter: a black dot near the circle's edge and, below it, a short strip with a flat top and a slanting outer side, standing on the horizontal line against the curved piece. The bottom-right quarter is blank. Answer figures (1) to (4), each a quarter-circle piece with its square corner at the top left and its arc at the lower right; inside, along the top edge, there is a box against the left edge, then a curved line, then a section closed by a slanting line, with the empty lower part of the piece below them: (1) the box holds a small open circle; the curved line bulges to the right; the section beyond it is a narrow empty strip; (2) the box holds a solid black dot; the curved line bulges to the right; the section beyond it is a narrow empty strip; (3) the box is empty; the curved line bulges to the left; the section beyond it is wider and holds a solid black dot; (4) the box holds a small open triangle; the curved line bulges to the right; the section beyond it is a narrow empty strip.

- **The old alt was wrong as well as vague:** it put "a small triangle" in the question figure. There is none; the only triangle is in answer (4).
- **Features per answer, in order:** what the box holds; which way the curved line bulges; what the section beyond it is and holds.
- **What I checked at ×3 to ×6:** the top piece straddles the vertical line, and both of its curved sides bow left. The left side runs on as the S-curve to a flat foot on the vertical line. In (3), the curve is "(" (bulging left), the left box is empty, and the dot sits in the middle section. In (1), (2) and (4), the curve is ")" and the symbol is in the box.
- **Solve from the alt alone:** the two black dots pair up across the vertical line (top-left with top-right), so the blank bottom-right quarter takes the bottom-left's small open circle. The piece's curve and strip follow the top-right quarter's curved side and strip. Only (1) has the open circle, matching key [0] (MSCE 1).

### msse-intel:p9p3gu4wqa (Q73, exact match), rev 2 → 3

**Before:**
> A question figure: a bird-like shape with an eye, a small flag at the beak and a pattern inside. Answer figures (1) to (4): the same shape with small changes in the eye, flag and pattern.

**After:**
> A question figure in a square: a plump bird-like shape facing right, its body curving round to a pointed tail at the bottom. The head, at the upper right, has a small pointed tuft on top and an eye drawn as a ring with a black centre. Three parallel lines cross the neck. On the body at the left is a five-sided patch with a thick black band along its top edge and a curved line across its lower part. Two parallel lines cross the lower body above the tail; the tail section below them is empty. Just in front of the head is a black mark like a bent stick: a short thick bar with a long thin stroke slanting down to the right. Answer figures (1) to (4), each the same bird-like shape in a square: (1) eye: a plain black dot, no ring; three lines across the neck; the patch has a black band along its top and a curved line across its lower part; two lines above the tail, and a ring with a black dot in the tail section; the black mark is below the tail tip, at the lower right; (2) eye: a ring with a black centre; three lines across the neck; the patch has a black band along its top and a curved line across its lower part; two lines above the tail, and the tail section is empty; the black mark is in front of the head; (3) eye: a ring with a black centre; three lines across the neck; the patch is outlined in thick black along its top, left and bottom edges, with no curved line inside; two lines above the tail, and the tail section is empty; the black mark is in front of the head; (4) eye: a small black dash, no ring; three lines across the neck; the patch has a black band along its top and a curved line across its lower part; two lines above the tail, and a ring with a black dot in the tail section; the black mark is in front of the head.

- **Features per answer, in order:** eye; neck lines; body patch; lines above the tail and the tail section; where the black mark is.
- **What I checked at ×4 to ×8:**
  - **Neck lines:** three in the question and in every answer. The spacing varies a little (in (2) and (4) the second and third lines are closer together), but that is hand-drawing variation and the question's own spacing sits in between. So I did not describe spacing.
  - **Eyes:** the question, (2) and (3) each show an outer ring around a black centre. The sizes of the black centres differ slightly between drawings. That is within the scan's hand-drawn variation, so all three are described the same way. (1) has a plain dot, and (4) a small dash.
  - **Patch:** (3)'s is black along the top, the left and the bottom, with no curved line. The question, (1), (2) and (4) have the top band and the curved line.
  - **Tail:** (1) and (4) have a ring with a dot in the tail section; the others are empty.
  - **Mark:** in (1) it is below the tail tip; elsewhere it is in front of the head.
- **Solve from the alt alone:** only (2) matches the question on all five features, matching key [1] (MSCE 2).

### msse-intel:muaj2on6ty (Q74, paper folding and cutting), rev 1 → 2

**Before:**
> A question figure: a square sheet folded into a quarter (dotted fold lines), with cuts along the fold edges: half circles, triangles and a small square. Answer figures (1) to (4): unfolded sheets with circles, diamonds, triangles and squares along the fold lines.

**After:**
> A question figure: a square sheet drawn with dash-dot lines and divided into four quarters by a dash-dot vertical line and a dash-dot horizontal line. The top-left quarter is drawn with solid lines on its top edge, its left edge and its right edge (the upper half of the vertical line). Black cut-outs in that quarter: a quarter-round piece in its top-right corner, a small triangle pointing left in the middle of its right edge, a small square in its bottom-right corner (at the centre of the sheet), and a small triangle in its bottom-left corner, against the left edge and the horizontal line. Answer figures (1) to (4), each an unfolded square sheet with black cut-outs, a dash-dot horizontal line across the middle and a dash-dot vertical line down the middle: (1) at the top edge, a half circle; between the top edge and the centre, a diamond; at the centre, a round circle; between the centre and the bottom edge, a diamond; at the bottom edge, a half circle; at each side edge, a triangle pointing inwards on the horizontal line; (2) at the top edge, a square; between the top edge and the centre, a diamond; at the centre, a round circle; between the centre and the bottom edge, a diamond; at the bottom edge, a square; at each side edge, a triangle pointing inwards on the horizontal line; (3) at the top edge, a half circle; between the top edge and the centre, a diamond; at the centre, a wide rectangle just above the horizontal line; between the centre and the bottom edge, nothing; at the bottom edge, nothing; at each side edge, a small triangle resting on the horizontal line; (4) at the top edge, a half circle; between the top edge and the centre, a diamond; at the centre, a square; between the centre and the bottom edge, a diamond; at the bottom edge, a half circle; at each side edge, a triangle pointing inwards on the horizontal line.

- **Features per answer, in order:** top edge; between the top and the centre; the centre; between the centre and the bottom; bottom edge; side edges. (3)'s empty positions are stated as "nothing", so it keeps the same list.
- **The old alt said "half circles" in the folded quarter.** The top-corner cut is a quarter-round piece, not half circles.
- **What I checked at ×3:** in (3), the side triangles sit only above the horizontal line, and the lower half has no cut-outs. In (1), (2) and (4), the side triangles straddle the line.
- **Solve from the alt alone:** the paper is folded along both lines. Unfolded, the corner quarter-round on the vertical fold becomes half circles at the top and bottom edges. The triangle on the vertical fold becomes diamonds above and below the centre. The square at the centre stays a square. The corner triangle on the horizontal fold becomes triangles at both side edges. Only (4) fits, matching key [3] (MSCE 4).

### msse-intel:y7jmwzi3sp (Q75, hidden figure), rev 1 → 2

**Before:**
> A question figure: a square with both diagonals, extra slanting lines and a circle. Answer figures (1) to (4): pieces with straight sides and a curved side.

**After:**
> A question figure: a square with these lines drawn in it. A straight line runs from the top-left corner to a point about halfway down the right side. A second straight line runs from the top-left corner down to a point near the centre of the circle described below, and a third runs from the bottom-left corner up to the same point. A fourth straight line runs from the middle of the top edge down to the bottom-right corner. A fifth runs from the top-right corner down to the left until it meets the circle on its lower right. A sixth runs from the point halfway down the right side, down to the left, to the low point where the circle and the large arc cross. A circle sits in the bottom-left part of the square, touching the left side and the bottom side; its top is about a third of the way down the square. A large arc runs from the middle of the top edge, bowing out to the left and passing through the meeting point of the second and third lines, down to the bottom-right corner. Answer figures (1) to (4), each a single outlined piece, its edges listed clockwise from its top corner: (1) a long straight edge sloping gently down to the right; a straight edge running down to the left; a curved edge that bows into the piece; a short straight edge back up to the top corner; three straight edges and one curved; (2) a long straight edge sloping down to the right; a straight edge running down to the left; a curved edge that bows out, away from the piece; a long, nearly upright straight edge back up to the top corner; three straight edges and one curved; (3) a straight edge slanting down to the right for about two thirds of its length, then, after a tiny step, a curved edge that bows into the piece, ending at a sharp tip; a straight, level bottom edge; a straight, upright edge back up to the top corner; three straight edges and one curved; (4) a straight edge sloping down to the right; a straight edge running down to the left; a curved edge that bows into the piece; a curved edge that bows out, away from the piece, back up to the top corner; two straight edges and two curved.

- **The old alt was wrong as well as vague:** "both diagonals". The figure has no line between opposite corners. Its lines go from the corners to edge midpoints or interior points (traced at ×3.5 and ×5).
- **Features per answer, in order:** the edges listed clockwise from the top corner, each straight or curved, with the way each curve bows; then the count of straight and curved edges.
- **Hidden-figure caveat:** a hidden-figure item asks the student to find a piece's outline among the lines. No alt can reproduce exact proportions. This one gives every line's end points, the circle's size and position, and the arc's path, so a listener can rebuild the figure on paper, which is what a sighted student does by eye.
- **Solve from the alt alone:** (1)'s long top edge plus its bowed-in curve fits the strip under the top-left-to-right-side line. Its short left edge lies on the second line, its right edge on the sixth line, and its curve on the circle. (4)'s outward curve fits the large arc, and its bowed-in curve fits the circle. The item is keyed [0] (MSCE 1), and MSCE's final key also accepts 4 (`optionMarks`). I did not change the key.

## Key's clause-length rank

Characters per answer clause (without the trailing separator); rank 1 = longest.

| Item | (1) | (2) | (3) | (4) | Key | Key's rank | Gap to nearest neighbour |
|---|---|---|---|---|---|---|---|
| Q43 8gr06dhrqm | 210 | **191** | 186 | 171 | (2) | 2 of 4 | +5 / −19 |
| Q72 ahdd5b5ob6 | **117** | 115 | 112 | 119 | (1) | 2 of 4 | +2 / −2 |
| Q73 p9p3gu4wqa | 275 | **239** | 260 | 258 | (2) | 4 of 4 (shortest) | −19 |
| Q74 muaj2on6ty | 266 | 256 | 288 | **260** | (4) | 3 of 4 | +4 / −6 |
| Q75 y7jmwzi3sp | **221** | 239 | 285 | 235 | (1) (MSCE also accepts (4), 235, rank 3) | 4 of 4 (shortest) | −14 |

- **Spread:** ranks 2, 2, 4, 3, 4. The key is in the top half twice and in the bottom half three times.
  - "Pick the longest": 0 of 5.
  - "Pick the shortest": 2 of 5.
  - "Skip the two shortest": keeps the key 2 of 5.
- **The two shortest keys are content-driven.** In Q73 the key is the one clause with no changed feature, so each slot gets the shortest wording ("the tail section is empty", "in front of the head"). In Q75, the keyed piece's edges are simply short to describe. Following the batch note, I did not pad them; every gap is under 8% of the clause.
- **For the reviewer:** if "pick the shortest" at 2 of 5 counts as a cue across the 106-item set, the cure would be a uniform clause template (say a fixed "eye / neck / patch / tail / mark" slot wording, the same length whatever the content), not padding the key. I did not apply one here.

## Things I'm unsure of, or found outside scope (nothing edited)

- **Q75 explanation (content.en.explanation) is inaccurate.** It says both (1) and (4) "have one curved side and two straight sides". In the print, (1) has three straight edges and one curved edge, and (4) has two straight and two curved. The key, the `optionMarks` and the alt are unaffected. This is a candidate one-line explanation fix in a later flagged round; I left it alone because this round's scope is the alt text.
- **Q72 explanation** says the figure is symmetric about both axes. Only loosely true: the top half mirrors across the vertical line, but the bottom-left quarter does not mirror the top-left. The keyed answer still follows from the dot pairing. It's minor, so I am noting it without proposing a change.
- **Q73 eye drawings:** I treated the small differences in the black centres of the question's, (2)'s and (3)'s eyes as drawing variation (see the item). If the reviewer reads (3)'s eye as decisively different, the (3) clause would need one more phrase. The key does not depend on it, because (3) is out on its patch.

## Self-check

- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 1 warning**. The warning is the existing `pyq-accept` one on pruaz9g6bl (2018 Q36), outside scope. Counts: 1224 items, 1168 approved, 5 draft (these five), 31 flagged, 20 retired.
- `git diff --stat`: `content/msse-intel/pss-pyq-2017.jsonl`, 5 insertions and 5 deletions, plus this report.
- The edit script checked each item's starting rev and `flagged` status, and that each line round-trips byte-for-byte, before it wrote anything. It aborts unless exactly 5 lines change.
- **Feedback:** there is no open feedback line for these five items. The only line naming any of them is in `reports/content/feedback/msse-pyq-old-2017.jsonl` (ahdd5b5ob6, hint, already `fixed`), and `msse-intel-fix-alt-2017.jsonl` has none. The batch-method note on zikcve4gms (line 10) is followed here: same feature list, no key-only padding, and the rank spread is reported. That note stays open for the remaining template-phrase batches.

## Round 2: explanation fixes on Q72 and Q75

- **Trigger:** `reports/content/2026-12-10-msse-fix-alt-batch1-review.md` (FAIL on the Q72 and Q75 explanations only) and feedback lines 12 and 13 in `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`.
- **Changed:** `content/msse-intel/pss-pyq-2017.jsonl`, the two lines for msse-intel:ahdd5b5ob6 and msse-intel:y7jmwzi3sp. On each, only `content.en.explanation` and the note on the current (unreleased) `revisions` entry changed. The alt, key, `optionMarks`, hint, stem, options, review log and status (draft) are untouched. Every other item in the file is untouched (`git diff --stat`: 2 insertions, 2 deletions). I edited with exact string replacement, so no other byte on those lines moved.
- **Locales:** neither item has a separate `mr` block; `content.en` holds the Marathi (single-language PYQ precedent), so the one explanation per item is the Marathi one. There is no translation to keep in draft.
- **Rev:** left at 4 (Q72) and 2 (Q75). Both revs are unreleased and already above `origin/production` (3 and 1), so the validator's rule (a changed question needs a rev above the base) is met without a bump, and the brief says to bump only if required. I extended the current revisions note ("Same rev, before release …") instead of adding rev 5 / rev 3, which the reviewer's fix line had suggested. If the reviewer wants the extra rev anyway, that's a one-field change.

### Q72 (msse-intel:ahdd5b5ob6)
- **Before:** "वर्तुळाचे चार भाग आहेत आणि आकृती दोन्ही अक्षांभोवती सममित आहे: एका भागात लहान वर्तुळ असेल तर समोरच्या भागात तसेच. रिकाम्या भागात लहान वर्तुळ आणि पट्टी असलेली आकृती पहिली."
- **After:** "वरच्या दोन भागांत उभ्या रेषेच्या दोन्ही बाजूंना एकेक काळा ठिपका आहे: डाव्या आणि उजव्या भागांतील खुणा उभ्या रेषेच्या दोन्ही बाजूंना जोडीने येतात. त्याच नियमाने खालच्या डाव्या भागातील लहान पोकळ वर्तुळ रिकाम्या खालच्या उजव्या भागात येते. पर्यायांपैकी फक्त पहिल्या आकृतीत लहान पोकळ वर्तुळ आहे."
- **Change from the reviewer's text:** "डावा आणि उजवा भाग जोडीने जुळतात" became "डाव्या आणि उजव्या भागांतील खुणा उभ्या रेषेच्या दोन्ही बाजूंना जोडीने येतात". The pairing is of the marks across the vertical line, not a mirror of the shapes (the curved piece bows left on both sides), so the explanation now says so.
- **Against the alt:** top-left and top-right each hold a black dot; bottom-left holds the small open circle; bottom-right is blank; only (1)'s box holds a small open circle ((2) a dot, (3) a dot in the wider section, (4) a triangle). Applied as written, the rule picks (1) only, key [0].

### Q75 (msse-intel:y7jmwzi3sp)
- **Before:** "प्रश्नाकृतीत चौरसात कर्ण, तिरप्या रेषा आणि वर्तुळ आहेत. MSCE च्या अंतिम उत्तरसूचीनुसार पहिली आणि चौथी दोन्ही आकृत्या त्यात लपलेल्या आहेत: दोन्हींना एक वक्र बाजू आणि दोन सरळ बाजू आहेत आणि त्या वर्तुळ व तिरप्या रेषांनी बनलेल्या भागांशी जुळतात."
- **After:** "प्रश्नाकृतीत चौरसात कोपऱ्यांतून आणि बाजूंच्या मध्यांतून जाणाऱ्या तिरप्या रेषा, एक वर्तुळ आणि एक मोठा कंस आहेत. MSCE च्या अंतिम उत्तरसूचीनुसार पहिली आणि चौथी दोन्ही आकृत्या त्यात लपलेल्या आहेत, म्हणून दोन्ही उत्तरांना पूर्ण गुण मिळतात: पहिलीला तीन सरळ बाजू आणि एक वक्र बाजू आहे, चौथीला दोन सरळ आणि दोन वक्र बाजू आहेत; त्या वर्तुळ, मोठा कंस आणि तिरप्या रेषांनी बनलेल्या भागांशी जुळतात."
- **Change from the reviewer's text:** one added clause, "म्हणून दोन्ही उत्तरांना पूर्ण गुण मिळतात". I checked the scoring first: `key.correct` is [0], there is no `acceptSets`, `optionMarks` is [2,0,0,2] and `key_note` is "1 OR 4", so both (1) and (4) earn full marks and the clause matches what practice does.
- **Against the alt:** no diagonals named; every line in the alt has an end at a corner or an edge midpoint (or the right-side point "about halfway"); the edge counts match the alt's own counts for (1) and (4).

### Self-check (round 2)
- I re-solved both items from the alt plus the new explanation: Q72 leads only to (1); Q75 leads to (1) or (4), as MSCE's key accepts.
- Marathi: spelling and agreement read through by hand (भागांत/भागांतील, आकृत्या … लपलेल्या आहेत, पहिलीला … आहे / चौथीला … आहेत). It still needs the usual proofread.
- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl, 2018 Q36, out of scope). Counts: 1224 items, 1171 approved, 2 draft (these two), 31 flagged, 20 retired.
- **Feedback:** lines 12 (y7jmwzi3sp) and 13 (ahdd5b5ob6) set to `fixed`, with `fixedIn` and a note. Lines 14 (muaj2on6ty, explanation-loose) and 15 (p9p3gu4wqa, length-cue batch note) stay `open` on purpose: line 14 says not to edit that item now (it was approved in b814b66b, and editing it needs a flag), and line 15 is a note for the template batch, with no change to the item.
- Not committed; no promote or approve run.
