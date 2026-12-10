# msse-intel alt-text batch 2: author

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/alt2`, `msse-fix-alt-batch2` (origin/msse-fix-alt-batch1 plus the operator's flag commit 58c86e2b). Not committed.
- **Items (10):** 2017 PUP Paper 2 Q47 sma7n00jph, Q48 132wf7ptnk, Q49 b0hu1jz5dy, Q57 8a36xzh9t7; 2018 PSS Paper 2 Q57 xobu8wg5u3, Q58 tdv1fh081w; 2018 PUP Paper 2 Q38 5eml1yr506; 2019 PSS Paper 2 Q53 5sane7s40r, Q54 ikgy0o7ijv, Q55 ja5e6eanno. All ten were on the "core template" list in `2026-12-10-msse-fix-alt-author.md` Round 2.
- **Rules followed:** the batch-0 method and the Round 3 advice, and batch 1's lesson about checking explanations.
  - Each question figure and each answer figure is described as printed.
  - Every answer clause gives the same features, in the same order, for the key and the distractors alike, as "feature: value" slots. I padded no clause; the key's length rank falls where the content puts it.
  - No alt says "reflection", "mirror image", "water image", "correct" or "same as the question". The edit script refuses an alt that contains any of these.
- **Changed files:** `content/msse-intel/pup-pyq-2017.jsonl` (4 lines), `pss-pyq-2018.jsonl` (2), `pup-pyq-2018.jsonl` (1), `pss-pyq-2019.jsonl` (3), plus this report.
  - **Fields changed on each line:** `fig.alt`, `rev` (2 → 3), `content.mr.tr.rev` (2 → 3, see below), one appended `revisions` entry, `review.status` (flagged → draft) and one appended `review.log` entry.
  - **Explanations:** changed on four items only (8a36xzh9t7, tdv1fh081w, 5eml1yr506, ja5e6eanno).
  - **Untouched:** stem, options, key, hint, image, packs, difficulty and provenance. The earlier revisions and log entries are byte-identical, and so is every other line in the four files.
  - **How I checked:** a node field diff against `git show HEAD:` (`%TEMP%\alt2\diff.js`). Its output lists exactly these fields on exactly these 10 lines, and the line counts are unchanged.
- **Not touched:** `content/_pyq-keys/*`, the images, every other item. I ran no promote, approve or commit.

## Method

- **Crops:** I opened each PNG in `content/msse-intel/img/` and made enlarged crops (×2.5 to ×8). Scratch: `%TEMP%\alt2\` (`crop.py`, `sheet.py`, `rot.py`, `glyph.py`, `apply.js`, `diff.js`); none is committed.
- **Tilted letters:** where a letter is written at an angle (the Ms in 2018 Q58), I rotated the crop until the letter stood upright, then read it.
- **Glyph scores:** where a printed (typeset) glyph's orientation decides the item (the 5, 7 and 8 in 2018 Q57, and the R in 2018 Q58), I scored each answer glyph against the question glyph in four orientations: same, reversed left to right, flipped top to bottom, and turned half a turn. I used mean pixel difference after cropping to the glyph's box and resizing.
  - **2018 Q57:** every 5, 7 and 8 matched one orientation at a difference of 0.0 to 0.1, against 33 or more for the other three.
  - **2018 Q58 letters:** the R scores were less clean, because the boxes caught bits of the diamond. So I confirmed them side by side against the question's letter flipped top to bottom.
- **Order of work:** after writing each alt, I solved the item from the alt alone, then compared the result with the stored key.

**`tr.rev`:** all ten items have a Marathi block (`content.mr`, `tr.status: draft`). The schema warns when `tr.rev` < `rev`, and all 921 bilingual msse-intel items keep `tr.rev` equal to `rev`. Alt text is not part of the translation, and the Marathi stem, options and hint did not change. So I moved `tr.rev` with `rev`; without that, the validator would show 10 new stale-translation warnings.
- Where I changed a Marathi explanation (three items), it changed together with the English.
- On 5eml1yr506, the Marathi explanation makes no claim about the other options, so it stays as it was.
- `tr.status` stays `draft`. The changed Marathi sentences need the usual proofread.

**Visibility:** in all ten images, every question figure, every answer figure and all four labels (1) to (4) are fully inside the crop. Only 2018 PUP Q38 prints the question number in the image ("38."), and it is visible. Nothing named in any alt or explanation is clipped. Two figures have no mirror or water line, which is not clipping; they are listed under "Things for the reviewer".

## Per item

### 2017 PUP Q47, msse-intel:sma7n00jph (mirror, key (4)), rev 2 → 3

**Before:**
> Question figure: a face in a circle with a pentagon at the top, D in a small circle on the left and E on the right, an oval with a small triangle, and a half circle below; a mirror line on its right. Answer figures (1)-(4): four such faces with the letters and shapes reversed or swapped in different ways.

**After:**
> A question figure: a face in a large circle. At the top, a pentagon with one point upwards and a straight line inside it from its bottom-left corner to its right-hand corner; on the left, a small circle holding a D that reads normally; on the right, a small circle holding an E that reads normally; in the middle, a wide oval with a triangle pointing down, its top on the oval's upper edge; at the bottom, a half circle with its flat side at the top. A vertical mirror line stands to the right of the circle. Answer figures (1) to (4), each the face in a circle with the pentagon, two small lettered circles, the oval with a triangle and the half circle: (1) left circle: a D reversed left to right; right circle: an E reversed left to right; line in the pentagon: from its bottom-left corner to its right-hand corner; triangle in the oval: pointing up; half circle: flat side at the top; (2) left circle: an E reading normally; right circle: a D reading normally; line in the pentagon: from its left-hand corner to its bottom-right corner; triangle in the oval: pointing down; half circle: flat side at the top; (3) left circle: an E reversed left to right; right circle: a D reversed left to right; line in the pentagon: from its bottom-left corner to its right-hand corner; triangle in the oval: pointing up; half circle: flat side at the bottom; (4) left circle: an E reversed left to right; right circle: a D reversed left to right; line in the pentagon: from its left-hand corner to its bottom-right corner; triangle in the oval: pointing down; half circle: flat side at the top.

- **The old alt was vague and also incomplete:** it never mentioned the line inside the pentagon, which is one of the parts that separate (3) from (4).
- **Features per answer, in order:** left circle; right circle; line in the pentagon; triangle in the oval; half circle.
- **Checked at ×2.5 to ×4:**
  - **Letters:** (1) has D left and E right, both reversed. (2) has E left and D right, both reading normally. (3) and (4) have E left and D right, both reversed.
  - **Pentagon line:** in (1) and (3) it runs from the bottom-left corner to the right-hand corner, as in the question. In (2) and (4) it runs from the left-hand corner to the bottom-right corner.
  - **Triangle:** it points up in (1) and (3).
  - **Half circle:** it is upside down (flat side at the bottom) in (3) only.
  - **Not described:** (1)'s half circle has a thicker top edge. I took this as print weight and left it out, because the key does not depend on it.
- **Key check from the alt:** a vertical mirror on the right swaps D and E and reverses both. It moves the pentagon's line to run from the bottom-right corner to the left-hand corner, and keeps the triangle pointing down and the half circle's flat side at the top. Only (4) fits, which is key [3] (MSCE 4).
- **Explanation:** right as it stands. "Every shape keeps its height" rules out (3), and the letter description rules out (1) and (2). No change.

### 2017 PUP Q48, msse-intel:132wf7ptnk (water, key (3)), rev 2 → 3

**Before:**
> Question figure: a circle on a water line containing a downward triangle with T, a diamond on each side and an oval with H below. Answer figures (1)-(4): circles with these parts turned or flipped in different ways.

**After:**
> A question figure: a circle standing on a hatched water line. In the top part, a triangle pointing down, its upper edge curving inwards; inside it, an upright T whose crossbar is about a third of the way down and whose stem runs down to the triangle's tip. A small diamond on each side of the triangle. In the bottom part, a wide oval with an H in its middle. Answer figures (1) to (4), each a circle holding a triangle, an oval with an H, and a small diamond on each side: (1) top part: the triangle, pointing down with its upper edge curving inwards; bottom part: the oval with the H; inside the triangle: an upside-down T, its stem hanging from near the upper edge and its crossbar a little more than halfway down, short of the tip; (2) top part: the triangle, pointing down with its upper edge curving inwards; bottom part: the oval with the H; inside the triangle: an upright T, its crossbar about a third of the way down and its stem running down to the tip; (3) top part: the oval with the H; bottom part: the triangle, pointing up with its lower edge curving inwards; inside the triangle: an upside-down T, its stem running down from the tip and its crossbar a little more than halfway down; (4) top part: the oval with the H; bottom part: the triangle, pointing up with its lower edge curving inwards; inside the triangle: a line running from the tip all the way down to the lower edge, crossed by a short bar a little more than halfway down.

- **Features per answer, in order:** top part; bottom part; the mark inside the triangle. The diamonds are the same in all four answers, so they are stated once, before the clauses.
- **Checked at ×3.5 to ×4:**
  - **Question:** the T's crossbar is about a third of the way down from the triangle's upper edge (measured at about 35%), and its stem reaches the tip.
  - **Answer (2):** drawn the same way (34%).
  - **Answer (1):** an upside-down T hanging inside a downward triangle. Its stem starts near the upper edge, and its crossbar is at about 57%, short of the tip.
  - **Answer (3):** an upward triangle holding an upside-down T. The stem starts at the tip, and the crossbar is at about 60% of the way down.
  - **Answer (4):** an upward triangle holding a line from the tip right down to the lower edge, crossed by a short bar at about 63%. It is a cross, not a T.
  - **Wording of positions:** I describe 57% to 63% as "a little more than halfway down" in all three clauses. The H is the same shape either way up, so it does not help to separate the options.
- **Key check from the alt:** a water image swaps top and bottom. The oval with the H goes to the top, and the triangle points up with its curved edge at the bottom. The T turns upside down, with its stem running from the tip. Only (3) fits ((4)'s mark is a cross, (1) and (2) are not flipped), which is key [2] (MSCE 3).
- **Explanation:** right as it stands. No change.

### 2017 PUP Q49, msse-intel:b0hu1jz5dy (water, key (3)), rev 2 → 3

**Before:**
> Question figure: an upright shape with a curved top and rounded bottom on a water line, a small square in its lower left and a slanting line from the bottom middle to the top right. Answer figures (1)-(4): the same shape flipped or turned in different ways.

**After:**
> A question figure: a tall shape with straight sides, its top edge curving inwards and its bottom rounded, standing on a hatched water line. A long straight line runs from the lowest point of the rounded bottom up to the top-right corner. A second line rises from that same point straight up to not quite halfway, then turns left and runs level to the left side, closing off a box in the lower left. Answer figures (1) to (4), each the tall shape with two lines from one point: (1) edges: top curving inwards, bottom rounded; long line: from the lowest point of the bottom up to the top-right corner; second line: straight up to not quite halfway, then level to the left side, closing off a box in the lower left; (2) edges: top rounded, bottom curving inwards; long line: from the highest point of the top down to the bottom-left corner; second line: straight down to not quite halfway, then level to the right side, closing off a box in the upper right; (3) edges: top rounded, bottom curving inwards; long line: from the highest point of the top down to the bottom-right corner; second line: straight down to not quite halfway, then level to the left side, closing off a box in the upper left; (4) edges: top rounded, bottom curving inwards; long line: from the highest point of the top down to the bottom-right corner; second line: straight down to not quite halfway, then slanting down to the left, ending just short of the left side and closing off no box.

- **Features per answer, in order:** edges; long line; second line.
- **Checked at ×3 to ×6:**
  - **Answer (1):** drawn the same way as the question.
  - **Answer (2):** the question turned half a turn. The long line runs to the bottom-left corner, and the box is in the upper right.
  - **Answer (4):** the second line bends at about 43% of the way down and slants to the left. It ends just short of the left side (visible at ×6), so it closes off no box.
  - **Where the step or bend falls:** between 43% and 48% of the height in every drawing, so all are "not quite halfway".
- **Key check from the alt:** a water image swaps top and bottom only. The top becomes rounded and the bottom curves inwards. The long line runs from the top point to the bottom-right corner, and the box moves to the upper left. Only (3) fits, which is key [2] (MSCE 3).
- **Explanation:** "the curved edge moves to the bottom" is loose, because both of the question's ends are curved (the top curves inwards and the bottom is rounded). It still reads correctly as the inward-curved edge, and the rest of the explanation picks out (3) only. Not wrong, so no change. It is a candidate wording tidy if the item is opened again.

### 2017 PUP Q57, msse-intel:8a36xzh9t7 (exact match, key (2)), rev 2 → 3

**Before:**
> Question figure: a square with both diagonals, a dot near the top right corner, a short line from the centre to the right side and a line from the top left corner to a point on the lower left diagonal. Answer figures (1)-(4): squares with the same parts turned or reflected.

**After:**
> A question figure: a square with both diagonals, which divide it into top, right, bottom and left triangles. A black dot sits in the top triangle, close to the top-right corner. A short straight line runs from the centre to the middle of the right side. Another straight line runs from the top-left corner to a point partway along the half-diagonal from the centre towards the bottom-left corner. Answer figures (1) to (4), each a square with both diagonals, a black dot, a short line from the centre and one extra slanting line: (1) dot: in the bottom triangle, close to the bottom-left corner; short line: from the centre to the middle of the left side; slanting line: from the top-right corner to a point partway along the half-diagonal towards the bottom-right corner; (2) dot: in the top triangle, close to the top-right corner; short line: from the centre to the middle of the right side; slanting line: from the top-left corner to a point partway along the half-diagonal towards the bottom-left corner; (3) dot: in the left triangle, close to the top-left corner; short line: from the centre to the middle of the top side; slanting line: from the bottom-right corner to a point partway along the half-diagonal towards the bottom-left corner; (4) dot: in the left triangle, close to the bottom-left corner; short line: from the centre to the middle of the bottom side; slanting line: from the top-right corner to a point partway along the half-diagonal towards the top-left corner.

**Explanation (en) before:**
> The question figure is a square with both diagonals, a dot in the top right corner, a short horizontal line from the centre to the right edge and a line from the top left corner to a point on the lower diagonal. Answer figure (2) matches exactly; the others are turned or reflected, so the dot and lines sit in other corners.

**Explanation (en) after:**
> The question figure is a square with both diagonals, a dot in the top right corner, a short horizontal line from the centre to the right edge and a line from the top left corner to a point on the lower diagonal. Answer figure (2) matches exactly; in each of the others the dot and the lines sit in other places.

**Explanation (mr) before:**
> प्रश्नाकृती: दोन्ही कर्ण असलेला चौरस, वरच्या उजव्या कोपऱ्यात ठिपका, केंद्रापासून उजव्या बाजूपर्यंत आडवी रेघ आणि वरच्या डाव्या कोपऱ्यापासून खालच्या कर्णावरील बिंदूपर्यंत रेघ. उत्तर-आकृती (2) तंतोतंत जुळते; इतर फिरवलेल्या किंवा उलट्या आहेत.

**Explanation (mr) after:**
> प्रश्नाकृती: दोन्ही कर्ण असलेला चौरस, वरच्या उजव्या कोपऱ्यात ठिपका, केंद्रापासून उजव्या बाजूपर्यंत आडवी रेघ आणि वरच्या डाव्या कोपऱ्यापासून खालच्या कर्णावरील बिंदूपर्यंत रेघ. उत्तर-आकृती (2) तंतोतंत जुळते; इतर आकृत्यांमध्ये ठिपका आणि रेघा वेगळ्या जागी आहेत.

- **Features per answer, in order:** dot; short line; slanting line.
- **Checked (vector-clean image):**
  - **Question:** the dot lies in the top triangle, near the top-right corner. Each slanting line ends about 40% of the way along its half-diagonal, measured from the centre (so "partway along").
  - **(2):** matches the question in every part.
- **Explanation fix:** the old text said "the others are turned or reflected, so the dot and lines sit in other corners". I tested each distractor against the four turns and the four reflections of the square.
  - **(1):** its dot and short line fit a half turn, but its slanting line does not. The line runs from the top-right corner, where a half turn would start it at the bottom-right.
  - **(3):** its dot and short line fit a quarter turn anticlockwise. Its slanting line runs the opposite way round.
  - **(4):** its dot and short line fit a reflection in the top-left to bottom-right diagonal, but its slanting line does not.
  - **Result:** no distractor is a single turn or reflection of the question figure. A student who tries to "undo the turn" would get stuck, and the claim contradicts the print. The new wording only says where things differ: en "in each of the others the dot and the lines sit in other places"; mr "इतर आकृत्यांमध्ये ठिपका आणि रेघा वेगळ्या जागी आहेत".
- **Key check from the alt:** only (2) matches the question on all three parts, which is key [1] (MSCE 2).

### 2018 PSS Q57, msse-intel:xobu8wg5u3 (mirror, key (2)), rev 2 → 3

**Before:**
> Question figure: the number 785 in a box with a mirror line on its right. Answers: four boxes showing 785 reversed or flipped in different ways.

**After:**
> A question figure: the number 785 in a square box, each digit upright and reading normally. A vertical mirror line stands to the right of the box. Answer figures (1) to (4), each a box holding three digits with an 8 in the middle, drawn identically in all four: (1) left to right 5, 8, 7; the 5 is flipped top to bottom, its bowl at the top bulging right and its flat bar at the bottom; the 7 is reversed left to right, its bar at the top and its stroke slanting down to the right; (2) left to right 5, 8, 7; the 5 is reversed left to right, its flat bar at the top and its bowl at the bottom bulging left; the 7 is reversed left to right, its bar at the top and its stroke slanting down to the right; (3) left to right 5, 8, 7; the 5 is reversed left to right, its flat bar at the top and its bowl at the bottom bulging left; the 7 reads normally, its bar at the top and its stroke slanting down to the left; (4) left to right 7, 8, 5; the 7 is flipped top to bottom, its bar at the bottom and its stroke slanting up to the left; the 5 is flipped top to bottom, its bowl at the top bulging right and its flat bar at the bottom.

- **Glyph scores** (difference against the question's glyph turned as stated; 0 = identical):
  - **The 5:** (1) flipped top to bottom; (2) reversed left to right; (3) reversed left to right; (4) flipped top to bottom.
  - **The 7:** (1) reversed; (2) reversed; (3) normal; (4) flipped top to bottom.
  - **The 8:** in all four answers it is the same glyph, the question's 8 reversed left to right (0.1). That includes (4), whose other digits are flipped top to bottom.
  - **Every winning score** was 0.0 to 0.1, against 33 or more for the other orientations.
- **How the alt treats the 8:** the 8 does not separate the options, so the alt says it is "drawn identically in all four" and does not describe its slant. A listener can't use a serif detail. Saying "reversed" in every clause would be true but adds nothing.
- **Features per answer, in order:** digit order; the left-hand one of 5 and 7 (orientation, then shape); the right-hand one (orientation, then shape).
- **Key check from the alt:** a vertical mirror on the right reverses the order to 5, 8, 7 and reverses each digit left to right. Only (2) fits, which is key [1] (MSCE 2).
- **Explanation:** right as it stands. No change.

### 2018 PSS Q58, msse-intel:tdv1fh081w (water, key (4)), rev 2 → 3

**Before:**
> Question figure: a square tilted on its corner holding a reversed R, with a small M at its top-left and bottom-right corners. Answers: four boxes with the R and the two Ms turned or flipped in different ways.

**After:**
> A question figure in a square box: a smaller square turned onto its corner (a diamond) in the middle, holding the letter R reversed left to right: its stem on the right, its bowl at the top bulging left and its leg at the bottom left. Outside the diamond, in the box's top-left and bottom-right corners, is a capital M, each written along the diamond's edge with its feet on that edge and its top pointing outwards to the corner. No water line is drawn in the figure. Answer figures (1) to (4), each the diamond in a box with a letter inside and an M in the box's top-right and bottom-left corners, written along the diamond's edges: (1) letter: an upright R, stem on the left, bowl at the top bulging right, leg at the bottom right; top-right M: feet on the diamond's edge, top pointing outwards; bottom-left M: feet on the diamond's edge, top pointing outwards; (2) letter: an upright R, stem on the left, bowl at the top bulging right, leg at the bottom right; top-right M: top against the diamond's edge, feet pointing outwards; bottom-left M: top against the diamond's edge, feet pointing outwards; (3) letter: an upside-down R, stem on the right, bowl at the bottom bulging left, leg at the top left; top-right M: top against the diamond's edge, feet pointing outwards; bottom-left M: top against the diamond's edge, feet pointing outwards; (4) letter: an upside-down R, stem on the right, bowl at the bottom bulging left, leg at the top left; top-right M: feet on the diamond's edge, top pointing outwards; bottom-left M: feet on the diamond's edge, top pointing outwards.

**Explanation (en) before:**
> A water image flips top and bottom but keeps left and right. The question figure has a reversed R (Я) inside a tilted square, with an M at the top-left and bottom-right corners. Flipping top to bottom turns the letter upside down and moves the Ms to the bottom-left and top-right: figure (4). Figure (3) has the Ms right but the letter facing the wrong way, and (1) and (2) keep the letter upright.

**Explanation (en) after:**
> A water image flips top and bottom but keeps left and right. The question figure has a reversed R (Я) inside a tilted square, with an M at the top-left and bottom-right corners, each with its feet on the square's edge and its top pointing outwards. Flipping top to bottom turns the letter upside down and moves the Ms to the bottom-left and top-right, still with their feet on the square's edge: figure (4). Figure (3) has the letter right but both Ms turned with their tops against the square, and (1) and (2) keep the letter upright.

**Explanation (mr) before:**
> पाण्यातील प्रतिबिंबात वर-खाली उलटते पण डावे-उजवे तसेच राहते. प्रश्नाकृतीत तिरप्या चौरसात उलटा R (Я) आणि वर-डावीकडे व खाली-उजवीकडे M आहेत. वर-खाली उलटल्यावर अक्षर उलटे होते आणि M खाली-डावीकडे व वर-उजवीकडे जातात: आकृती (4). आकृती (3) मध्ये M बरोबर आहेत पण अक्षराची दिशा चुकीची आहे.

**Explanation (mr) after:**
> पाण्यातील प्रतिबिंबात वर-खाली उलटते पण डावे-उजवे तसेच राहते. प्रश्नाकृतीत तिरप्या चौरसात उलटा R (Я) आणि वर-डावीकडे व खाली-उजवीकडे M आहेत; दोन्ही M चे पाय चौरसाच्या कडेवर आणि टोक बाहेरच्या दिशेला आहे. वर-खाली उलटल्यावर अक्षर उलटे होते आणि M खाली-डावीकडे व वर-उजवीकडे जातात, त्यांचे पाय चौरसाच्या कडेवरच राहतात: आकृती (4). आकृती (3) मध्ये अक्षर बरोबर आहे पण दोन्ही M चे टोक चौरसाच्या कडेकडे आहे; आकृती (1) व (2) मध्ये R सरळ आहे.

- **The old alt** called the two Ms "turned or flipped in different ways" without saying how.
  - **All four answers** put the Ms in the same two corners, top-right and bottom-left, so the Ms' facing and the letter decide the item.
- **Checked at ×5 to ×6, Ms rotated upright:**
  - **Question:** both Ms stand with their feet on the diamond's edge and their tops pointing outwards.
  - **Answers (1) and (4):** both Ms are the same way.
  - **Answers (2) and (3):** both Ms have their tops against the diamond's edge.
  - **Letters:** (1) and (2) have an upright, normally reading R. (3) and (4) have the same letter: the question's Я flipped top to bottom (stem on the right, bowl at the bottom, leg at the top left), which is an R turned half a turn. I checked this side by side at ×6.
- **Explanation fix:** the old explanation said "Figure (3) has the Ms right but the letter facing the wrong way". The print is the other way round. (3)'s letter is drawn exactly like (4)'s, and its Ms are the ones that differ. Both languages now say where the Ms' feet are, before and after the flip, and that (3) differs in its Ms. "(1) and (2) keep the letter upright" stays.
- **No water line:** the image shows no water line, although the stem says "water image". The alt says "No water line is drawn in the figure", so a listener knows the stem carries the rule. See "Things for the reviewer".
- **Key check from the alt:** a water image flips top and bottom. The letter becomes stem right, bowl at the bottom bulging left, leg top left, so (3) or (4). The Ms move to the bottom-left and top-right, still with their feet on the diamond's edge (a flip keeps each M's relation to the edge), so (4). Only (4) fits, which is key [3] (MSCE 4).

### 2018 PUP Q38, msse-intel:5eml1yr506 (water, key (1)), rev 2 → 3

**Before:**
> Question figure: the number 589 above a water line. Four answer figures (1)-(4) with the digits flipped in different ways.

**After:**
> A question figure: the number 589 in a square box above a hatched water line, each digit upright and reading normally: the 5 has its flat bar at the top running right and its bowl at the bottom bulging right; the 8 is in the middle; the 9 has its loop at the top and its stem down the right side, curling round to the left at the bottom. Answer figures (1) to (4), each a box holding three hand-drawn digits with an 8 in the middle: (1) first digit: bowl at the top bulging right, flat bar at the bottom running right; last digit: loop at the bottom, stem up the right side, curling over to the left at the top; (2) first digit: bowl at the top bulging right, flat bar at the bottom running right; last digit: loop at the bottom, stem up the left side, curling over to the right at the top; (3) first digit: flat bar at the top running left, bowl at the bottom bulging left; last digit: loop at the bottom, stem up the right side, curling over to the left at the top; (4) first digit: flat bar at the top running left, bowl at the bottom bulging left; last digit: loop at the top, stem down the left side, curling round to the right at the bottom.

**Explanation (en) before:**
> A water image turns the figure upside down but keeps left and right. Each digit of 589 is flipped top to bottom in place: the 5 becomes a shape with its flag at the bottom, the 8 stays 8, and the 9 has its loop at the bottom. Figure (1) shows this; (2) and (4) turn or swap digits, and (3) reverses left and right as well.

**Explanation (en) after:**
> A water image turns the figure upside down but keeps left and right. Each digit of 589 is flipped top to bottom in place: the 5 becomes a shape with its flag at the bottom, the 8 stays 8, and the 9 has its loop at the bottom. Figure (1) shows this. In (2) the last digit has its loop at the bottom but its stem on the left, and in (3) and (4) the 5 is reversed left to right instead of flipped.

- **Features per answer, in order:** first digit; last digit. The 8 is described once, before the clauses. The digits are hand-drawn, so the alt gives their shapes rather than glyph names.
- **Checked at ×4 to ×5:**
  - **Answer (1):** flipped 5, flipped 9.
  - **Answer (2):** flipped 5, and a 6-shaped last digit (loop at the bottom, stem on the left).
  - **Answer (3):** 5 reversed left to right, flipped 9.
  - **Answer (4):** 5 reversed left to right, 9 reversed left to right.
  - **Digit order:** no answer changes it.
- **English explanation fix:** the old tail "(2) and (4) turn or swap digits, and (3) reverses left and right as well" is wrong on two counts.
  - No answer swaps digits.
  - (3) is not reversed as a whole: its 9 is flipped, and only its 5 is reversed left to right instead of flipped.
  - The new tail says what each one does. The Marathi explanation ends at "आकृती (1) मध्ये असे आहे" and makes no claim about the other options, so it is unchanged.
- **Key check from the alt:** a water image flips each digit top to bottom in place. The 5 then has its bowl at the top and its bar at the bottom running right, and the 9 its loop at the bottom and its stem up the right. Only (1) fits, which is key [0] (MSCE 1).

### 2019 PSS Q53, msse-intel:5sane7s40r (water, key (2)), rev 2 → 3

**Before:**
> Question figure: 956 in a box, with a water line below. Answer figures: four boxes with the digits 9, 5, 6 flipped in different ways; the fourth reads 659.

**After:**
> A question figure: the number 956 in a square box above a hatched water line, each digit upright and reading normally: the 9 has its loop at the top and its stem down the right side, curling round to the left at the bottom; the 5 has its flat bar at the top running right and its bowl at the bottom bulging right; the 6 has its loop at the bottom and its stem up the left side, curling over to the right at the top. A second hatched line is printed above the answer figures. Answer figures (1) to (4), each a box holding three hand-drawn digits: (1) first digit: loop at the bottom, stem up the left side, curling over to the right at the top; middle digit: bowl at the top bulging right, flat bar at the bottom running right; last digit: loop at the top, stem down the left side, curling round to the right at the bottom; (2) first digit: loop at the bottom, stem up the right side, curling over to the left at the top; middle digit: bowl at the top bulging right, flat bar at the bottom running right; last digit: loop at the top, stem down the left side, curling round to the right at the bottom; (3) first digit: loop at the bottom, stem up the right side, curling over to the left at the top; middle digit: flat bar at the top running left, bowl at the bottom bulging left; last digit: loop at the top, stem down the left side, curling round to the right at the bottom; (4) first digit: loop at the bottom, stem up the left side, curling over to the right at the top; middle digit: flat bar at the top running right, bowl at the bottom bulging right; last digit: loop at the top, stem down the right side, curling round to the left at the bottom.

- **Features per answer, in order:** first digit; middle digit; last digit.
- **Checked at ×3:**
  - **Answer (1):** the first digit is turned half a turn (a 6 shape) instead of flipped. Its middle and last digits are flipped.
  - **Answer (2):** all three digits are flipped top to bottom.
  - **Answer (3):** its middle 5 is reversed left to right.
  - **Answer (4):** upright 6, 5, 9 reading normally.
- **Second hatched line:** the image also prints a hatched line above the answer figures, and the alt mentions it.
- **Key check from the alt:** a water image keeps the order 9, 5, 6 and flips each digit top to bottom. Only (2) fits, which is key [1] (MSCE 2).
- **Explanation:** right as it stands. No change.

### 2019 PSS Q54, msse-intel:ikgy0o7ijv (mirror, key (1)), rev 2 → 3

**Before:**
> Question figure: the letters JZR in a box. Four answer boxes show the letters reversed and reordered in different ways.

**After:**
> A question figure: the letters J, Z, R in a square box, upright and reading normally: the J's bottom hook curls to the left; the Z's slanting stroke runs from top right to bottom left; the R has its stem on the left and its bowl and leg on the right. No mirror line is drawn in the figure. Answer figures (1) to (4), each a box holding three upright letters, from left to right an R, a Z and a J: (1) R: stem on the right, bowl and leg on the left; Z: slanting stroke from top left to bottom right; J: bottom hook curling to the right; (2) R: stem on the right, bowl and leg on the left; Z: slanting stroke from top right to bottom left; J: bottom hook curling to the right; (3) R: stem on the left, bowl and leg on the right; Z: slanting stroke from top left to bottom right; J: bottom hook curling to the right; (4) R: stem on the right, bowl and leg on the left; Z: slanting stroke from top left to bottom right; J: bottom hook curling to the left.

- **Features per answer, in order:** R; Z; J. Every answer has the letters in the order R, Z, J, so the order is stated once.
- **Checked at ×3:**
  - **Answer (1):** R reversed, Z reversed, J reversed.
  - **Answer (2):** its Z is normal.
  - **Answer (3):** its R is normal.
  - **Answer (4):** its J is normal (hook to the left).
- **No mirror line:** none is drawn. The stem says "mirror image", and a mirror on either side gives the same picture, so nothing is missing for the solve. The alt says the line is not drawn.
- **Key check from the alt:** a mirror beside the figure reverses the order to R, Z, J and reverses each letter. The R gets its stem on the right, the Z's stroke runs from top left to bottom right, and the J's hook curls right. Only (1) fits, which is key [0] (MSCE 1).
- **Explanation:** right as it stands. No change.

### 2019 PSS Q55, msse-intel:ja5e6eanno (mirror, key (3)), rev 2 → 3

**Before:**
> Question figure: a square split into halves with a dolphin-like fish at the top, a striped fish at the bottom and hatched corners, with a mirror line on the right. Four answer squares show the fish and corners moved and turned in different ways.

**After:**
> A question figure: a square inside a wider square frame, divided into left and right halves by a vertical line. Across the top runs a dolphin-like fish: its head, with an eye, in the right half facing right, its body slanting up to the left across the line to a black tail near the top-left corner, with two black stripes on the body just left of the line. In the bottom right half is a broad, fan-shaped fish facing left, its black pointed mouth at the dividing line and its black tail on the right. The top-right corner is cut off by two short parallel lines, and the bottom-left corner holds a larger hatched triangle of several parallel lines. A vertical mirror line stands to the right. Answer figures (1) to (4), each the two fish in a framed square: (1) dividing line: vertical; dolphin-like fish: across the bottom, head on the right facing right, tail at the lower left, two black stripes; broad fish: top right, facing left, tail on the right; hatched corners: only the top-left, a larger hatched triangle; (2) dividing line: horizontal; dolphin-like fish: in the right half, head at the top facing up, tail at the lower right, two black stripes; broad fish: top left, mouth pointing down onto the line, tail at the top; hatched corners: only the bottom-left, a larger hatched triangle; (3) dividing line: vertical; dolphin-like fish: across the top, head on the left facing left, tail near the top-right corner, two black stripes; broad fish: bottom left, facing right, tail on the left; hatched corners: a small one at the top left and a larger one at the bottom right; (4) dividing line: vertical; dolphin-like fish: across the top, head on the left facing left, tail near the top-right corner, one black stripe beside an outlined, unfilled band; broad fish: bottom left, facing right, tail on the left; hatched corners: a small one at the top left and a larger one at the bottom right.

**Explanation (en) before:**
> With the mirror on the right, every part swaps left and right but stays at the same height: the fish at the top turns to face the other way, the striped fish at the bottom does the same, and the hatched corners move to the other side. Figure (3) shows this.

**Explanation (en) after:**
> With the mirror on the right, every part swaps left and right but stays at the same height: the dolphin-like fish at the top turns to face left and keeps its two black stripes, the broad fish at the bottom moves to the left half and faces right, and the small and large hatched corners move to the top left and bottom right. Figure (3) shows this; figure (4) has the same layout, but its dolphin-like fish has only one black stripe.

**Explanation (mr) before:**
> उजवीकडे आरसा असल्याने प्रत्येक भाग त्याच उंचीवर राहून डावी-उजवी बाजू बदलतो: वरचा मासा उलट्या दिशेला तोंड करतो, खालचा पट्टेरी मासाही, आणि रेषांकित कोपरे दुसऱ्या बाजूला जातात. आकृती (3).

**Explanation (mr) after:**
> उजवीकडे आरसा असल्याने प्रत्येक भाग त्याच उंचीवर राहून डावी-उजवी बाजू बदलतो: वरचा डॉल्फिनसारखा मासा डावीकडे तोंड करतो आणि त्याचे दोन काळे पट्टे तसेच राहतात, खालचा रुंद मासा डाव्या भागात जाऊन उजवीकडे तोंड करतो, आणि लहान व मोठा रेषांकित कोपरा वर-डावीकडे व खाली-उजवीकडे जातात. आकृती (3). आकृती (4) मध्ये मांडणी तशीच आहे, पण त्यातील डॉल्फिनसारख्या माशावर एकच काळा पट्टा आहे.

- **The old alt was wrong as well as vague:** "a square split into halves with a dolphin-like fish at the top, a striped fish at the bottom". The square is split by a vertical line into left and right halves; the fish are not in separate halves. And the black stripes are on the dolphin-like fish, not on the broad fish.
- **Features per answer, in order:** dividing line; dolphin-like fish (where it is, where its head and tail are, its stripes); broad fish (where it is, which way it faces, its tail); hatched corners.
- **Checked at ×3 to ×8:**
  - **Question:** the dolphin-like fish has two black stripes. So do the dolphin-like fish in (1), (2) and (3).
  - **Answer (4):** its dolphin-like fish has one black stripe, with an outlined, unfilled band where the second should be (checked at ×8). That is the only difference between (3) and (4).
  - **Corners in (1) and (2):** each has only one hatched corner, a larger one: top-left in (1), bottom-left in (2). I checked all four corners of each at ×5.
  - **Answer (2):** its dividing line is horizontal.
- **Explanation fix:** two faults. Its "the striped fish at the bottom" names the wrong fish (the stripes are on the dolphin-like fish at the top). And its rule as written fits (4) exactly as well as (3), so a student who checks (4) against it would not know why (4) is wrong.
  - **Which test applies:** this is the batch 1 test: the rule, applied as written, does not lead to the key alone.
  - **The new text (both languages):** it names the two black stripes and the corners' new places, and adds that (4) has the same layout but one black stripe.
- **Key check from the alt:** a mirror on the right swaps left and right and keeps heights. The dolphin-like fish stays at the top, faces left, has its tail at the top right and keeps two black stripes. The broad fish goes to the bottom left, facing right. The small hatched corner goes to the top left and the larger one to the bottom right. Only (3) fits ((4) has one stripe), which is key [2] (MSCE 3).

## Key's clause-length rank

Characters per answer clause (without the "(n) " label and separator); rank 1 = longest. For ties, the key's rank is given as a range.

| Item | (1) | (2) | (3) | (4) | Key | Key's rank |
|---|---|---|---|---|---|---|
| 2017 Q47 sma7n00jph | 228 | 218 | 231 | **230** | (4) | 2 of 4 |
| 2017 Q48 132wf7ptnk | 256 | 223 | **229** | 246 | (3) | 3 of 4 |
| 2017 Q49 b0hu1jz5dy | 230 | 236 | **235** | 260 | (3) | 3 of 4 |
| 2017 Q57 8a36xzh9t7 | 237 | **231** | 233 | 233 | (2) | 4 of 4 (shortest) |
| 2018 PSS Q57 xobu8wg5u3 | 214 | **214** | 202 | 213 | (2) | 1 to 2 (tied with (1)) |
| 2018 PSS Q58 tdv1fh081w | 224 | 234 | 237 | **227** | (4) | 3 of 4 |
| 2018 PUP Q38 5eml1yr506 | **173** | 173 | 171 | 174 | (1) | 2 to 3 (tied with (2)) |
| 2019 Q53 5sane7s40r | 271 | **271** | 269 | 271 | (2) | 1 to 3 (three-way tie) |
| 2019 Q54 ikgy0o7ijv | **133** | 133 | 133 | 132 | (1) | 1 to 3 (three-way tie) |
| 2019 Q55 ja5e6eanno | 254 | 274 | **279** | 312 | (3) | 2 of 4 |

- **Spread:** the untied ranks are 2, 3, 3, 4, 3 and 2, and the four tied items sit at 1–2, 2–3, 1–3 and 1–3.
- **No length rule finds the key:**
  - **"Pick the longest":** 0 of 10 outright. With ties, it picks the key in at most 3 of 10, and only inside a two- or three-way tie.
  - **"Pick the shortest":** 1 of 10 (2017 Q57, where the key is 2 characters shorter than the next).
  - **"Skip the two shortest":** keeps the key in 6 of 10 if every tie is read the kindest way; the coin-flip rate is 50%.
- **Gaps:** in 7 of the 10 items, all four clauses are within 6% of each other; in 2018 Q38, 2019 Q53 and 2019 Q54 they are within 3 characters. The widest gaps are content-driven and land on distractors:
  - (4) in 2019 Q55 is the longest (312), because it needs "one black stripe beside an outlined, unfilled band".
  - (1) in 2017 Q48 (256) needs "short of the tip".
  - (4) in 2017 Q49 (260) needs "closing off no box".
- **Why the clauses are so even:** the uniform "slot: value" form keeps them within a few characters. This is the template the batch 1 review suggested.

## Explanation changes (summary)

| Item | Language | Change | Why |
|---|---|---|---|
| 8a36xzh9t7 (2017 Q57) | en, mr | "the others are turned or reflected" → "the dot and the lines sit in other places" | No distractor is a single turn or reflection |
| tdv1fh081w (2018 Q58) | en, mr | (3) has the letter right and the Ms wrong, not the reverse; Ms' feet described | The old text contradicted the print |
| 5eml1yr506 (2018 Q38) | en | Tail rewritten: (2)'s last digit has its stem on the left; (3) and (4) reverse the 5 | No answer swaps digits, and (3) is not reversed as a whole |
| ja5e6eanno (2019 Q55) | en, mr | Names the dolphin's two stripes and the corners' places; says why (4) is out | "Striped fish" named the wrong fish, and the rule fitted (4) too |

The other six explanations agree with the print and pick out the key alone. I left them unchanged.

## Things for the reviewer

- **No mirror or water line in two figures.**
  - **2018 PSS Q58** (water image) and **2019 PSS Q54** (mirror image) print no line in the image.
  - **What the alt says:** it states this plainly, and the stem carries the rule.
  - **Not checked:** I did not compare against the booklet page, so I can't say whether the booklet prints a line that the crop left out.
  - **Effect on the solve:** neither line matters. Q54's answer is the same with a mirror on either side, and Q58's stem says "water".
  - **If the booklet shows a line:** it is a re-crop question for a later round. I did not re-crop.
- **2018 PSS Q57's 8:**
  - **What the print shows:** all four answers use the question's 8 reversed left to right, even (4), whose 5 and 7 are flipped top to bottom.
  - **What the alt says:** "drawn identically in all four", without saying which way. Tell me if you want it described.
- **2017 Q48 crossbar heights:** "a little more than halfway down" covers 57%, 60% and 63% in (1), (3) and (4). The key does not depend on it.
- **Marathi:** I read the three changed Marathi explanations through by hand (पाय / टोक for the M's feet and top; डॉल्फिनसारखा मासा; रुंद मासा). They still need the usual proofread, and `tr.status` stays draft.
- **Template rule:** I gave the shared features once, before the clauses, and gave only the varying features in each clause. Examples of shared features: the diamonds in Q48, the 8s in Q38 and 2018 Q57, and the letter order in Q54. This is "same feature list in the same order" applied to what varies; tell me if you would rather have the shared features repeated in every clause.

## Self-check

- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 1 warning.**
  - **The warning:** the existing `pyq-accept` warning on pruaz9g6bl (2018 PSS Q36), outside scope.
  - **Counts:** 1224 items, 1163 approved, 10 draft (these ten), 31 flagged, 20 retired.
  - **No stale-translation warnings,** because `tr.rev` moved with `rev`.
- **Edit script safeguards** (`%TEMP%\alt2\apply.js`). It aborts unless all of these hold:
  - each target line round-trips through `JSON.parse`/`JSON.stringify` byte for byte;
  - each item starts at rev 2, `flagged`, with `tr.rev` equal to `rev`;
  - each replaced explanation sentence occurs exactly once;
  - no alt contains a banned word;
  - exactly the expected number of lines changes in each file.
- **Field diff against HEAD:** only the fields listed at the top changed, on only the 10 lines. Line counts are unchanged: 56, 59, 57 and 60.
- **`git diff --stat`:** I couldn't run `git -C` in this session (it is refused). Expected: the 4 jsonl files with 10 insertions and 10 deletions, plus this report.
- **Feedback:** there is no open feedback line on any of these ten items.
  - **The only line naming one:** `reports/content/feedback/msse-pyq-old-2019.jsonl` line 157 (5sane7s40r, level), already `fixed` in 4cb33748.
  - **Open batch notes, followed here:** line 10 (zikcve4gms) and line 15 (p9p3gu4wqa) in `msse-intel-fix-alt-2017.jsonl`. This batch used the same feature list in every clause, padded no key, and reports the rank spread above. Both notes are about the remaining template batches, so they stay open.
- Not committed; no promote or approve run.

## Round 2

- **Author:** xp-content-author, 2026-12-10, on `msse-fix-alt-batch2` @ 62184e64.
- **Input:** the blind solve (`2026-12-10-msse-fix-alt-batch2-solve.md`, 10/10 AGREE) and lines 1 to 4 of `reports/content/feedback/msse-intel-fix-alt-batch2.jsonl`.

### Changes

Four items move to rev 4. `content.mr.tr.rev` moves with `rev` on all four, as in round 1. All four stay `draft`, and the keys are unchanged.

| Item | Feedback line | Change |
|---|---|---|
| 8a36xzh9t7 (2017 PUP Q57) | 1 | medium-hard, toughness 3 → **medium, toughness 1** (`difficulty.label`, `difficulty.toughness`, `packs.msse-4.level`) |
| sma7n00jph (2017 PUP Q47) | 2 | hard, toughness 4 → **medium-hard, toughness 3** |
| b0hu1jz5dy (2017 PUP Q49) | 3 | hard, toughness 4 → **medium-hard, toughness 3**; explanation wording fixed in EN and MR |
| ja5e6eanno (2019 PSS Q55) | 4 | alt option (2): "in the right half" → "on the right" |

- **8a36xzh9t7:** this follows the convention for easy MSCE past-paper items. Other examples in the same file are z5ltjiy8qu, 6jplszvxbv, utxjy8hxr3 and mv8zuv4jrm, which are all `medium` with toughness 1.
  - **Practice:** the practice floor in `core/pyq.js` (toughness 1) leaves the item out of practice.
  - **Full papers:** the item stays in the 2017 paper.
  - `content/PYQ.md` only says "medium, medium-hard or hard". The toughness-1 floor is in `core/pyq.js`, not in that doc.
- **sma7n00jph:** I looked at the figure and agree with the relabel. Each wrong option fails on one visible feature: (1) the letters are not swapped, (2) the letters are not reversed, and (3) the triangle and half circle are flipped.
- **b0hu1jz5dy:** I looked at the figure and agree with the relabel. (1) is the question figure unchanged and (4) closes off no box, so only the (2) versus (3) half-turn trap is left.
  - **English explanation:** "the curved edge moves to the bottom" now reads "the inward-curved edge moves to the bottom".
  - **Marathi explanation:** "वक्र कड खाली" now reads "आत वळलेली वक्र कड खाली".
- **ja5e6eanno:** the level stays hard. The solver called it defensible, because the near-twin (4) decides it.

### Self-check

- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 1 warning.**
  - **The warning:** the same `pyq-accept` warning on pruaz9g6bl (2018 PSS Q36), outside scope.
  - **Counts:** 1224 items, 1163 approved, 10 draft, 31 flagged, 20 retired.
- **Edit script** (`%TEMP%\alt2\r2.js`, dry run first). It aborts unless all of these hold:
  - each target line round-trips through JSON byte for byte;
  - each item is in `draft`;
  - each replaced phrase occurs exactly once.
- **`git diff --stat`:** `pup-pyq-2017.jsonl` 3 lines and `pss-pyq-2019.jsonl` 1 line, 4 insertions and 4 deletions.
- **Feedback:** I appended four author lines (status `fixed`, with `re` set to lines 1 to 4). The existing lines are untouched.
- Not committed; no promote or approve run.
