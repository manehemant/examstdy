# Crop batch 7a: fixes for the 5 held msse-intel items

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch7a-held`, from `origin/msse-fix-crops-batch7-approve` (eab148da)
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch7-review.md` (section 1, per-item table, feedback lines 43-48 in `reports/content/feedback/msse-fix-crops-batch7.jsonl`).
- **Not touched:** keys, options, `optionMarks`, stems, levels, toughness, images, `content/_pyq-keys/*`, earlier review-log entries, every other row.
- **Scratch:** `%TEMP%\batch7a-held\` (`zoom.py`, `crosses.py`, `edit.py`, `fb.py`). Python ran with `-I`.

## Conventions kept

- **rev +1 on each of the five rows**, as the feedback lines ask, with one new `revisions` entry each. `content.mr.tr.rev` moved with rev; `tr.status` stays `draft`. No `resetProgress` (no key or option change).
- **Review log append-only.** Only piqm5jjrdk got a new entry (flagged -> draft, by xp-content-author). The other four were already draft.
- **Row style.** piqm5jjrdk stays in Python `json.dumps` style, the others compact. `edit.py` asserted a byte-for-byte round trip of each row before editing, and after editing asserted that key, options, stems, packs, difficulty, `optionMarks`, `fig.src`, `tr.status` and the existing log prefix were unchanged. `git diff --stat`: one changed line per row.

## Per item

### msse-intel:piqm5jjrdk (PUP 2018 Q31), `pup-pyq-2018.jsonl` L9

| Field | Before | After |
|---|---|---|
| `provenance.pyq.key_disputed` | `true` | deleted |
| `provenance.pyq.key_dispute` | "Figure (2) is as odd as the key: (1) and (3) are the same figure turned half a turn …" | deleted |
| `fig.alt` | Shared parts only, then "The cross is drawn as a slanted × in (1), (2) and (3) and as an upright + in (4)." | "Four tilted ellipses, (1) to (4), each divided by two long parallel lines and two short cross lines into a centre square with a dot and four arms: above, right of, below and left of the centre. Each figure has a triangle pointing right, a small circle, a short slanting dash and a cross in the arms, and a small arrow beside the dot. (1): triangle above, circle right, dash below, cross on the left drawn as a slanted ×; arrow pointing down-left. (2): circle above, dash right, cross below drawn as a slanted ×, triangle left; arrow pointing up-left. (3): dash above, cross on the right drawn as a slanted ×, triangle below, circle left; arrow pointing up-right. (4): cross above drawn as an upright +, triangle right, circle below, dash left; arrow pointing down-right." |
| `rev` / `tr.rev` | 2 / 2 | 3 / 3 |
| `review.status` | flagged | draft (log entry appended: flagged -> draft, citing the reviewer's ruling) |

**Checked on the figure.** This item has no separate question figure. The image shows the four answer ellipses only.
- **Crosses at 8x:** (1), (2) and (3) are slanted ×, and (4) is an upright +. A rough ink check (`crosses.py`, cruder than the reviewer's) points the same way: the share of ink along the diagonals is 0.95, 0.61 and 0.61 in (1)-(3) and 0.50 in (4). Its axes share did not separate them (0.36-0.42), so the zoom is the evidence here, and it agrees with the reviewer's measure.
- **Triangles at 8x:** all four point right.
- **Sign positions:** read off the image relative to the dot. The four figures share one clockwise ring (triangle, circle, dash, cross), only turned.
- **Arrow:** it sits between the dash and the cross in (1) and (3), and between the triangle and the circle in (2) and (4).

So the new alt carries the 2-2 placement split that sighted students see, as well as the cross shape. It names no figure as different. Each figure gets the same five facts in the same order.

### msse-intel:rtb5620njz (PUP 2025 Q48), `pup-pyq-2025.jsonl` L29

| Field | Before | After |
|---|---|---|
| `provenance.pyq.key_disputed` | `true` | deleted |
| `provenance.pyq.key_dispute` | "MSCE keys figure (2). Figures (3) and (4) are also straight-sided … no property we found separates (2) …" | deleted |
| `rev` / `tr.rev` | 3 / 3 | 4 / 4 |

The explanation, alt and hint already state the sides + 2 rule, which the reviewer verified independently. No other field changed. Without `key_disputed` the item can enter practice at hard t4, as agreed.

### msse-intel:e60md0yaqq (PUP 2025 Q63), `pup-pyq-2025.jsonl` L42

| Field | Before | After |
|---|---|---|
| `fig.alt`, part (4) | "(4) a four-sided shape cut into three triangles from one corner." | "(4) a five-sided shape cut into three triangles by two lines from one corner." |
| `rev` / `tr.rev` | 3 / 3 | 4 / 4 |

**Checked on the figure at 4x.** The outline of (4) has five corners: top left, top right, lower right, bottom and lower left. Two lines run from the top-right corner, to the lower-left corner and to the bottom corner, and make three triangles.

The rest of the alt matches the image and is unchanged: (1) a rectangle with two vertical lines, (2) a circle cut into three sectors from the centre, (3) a pointed oval with two vertical lines. The explanation's "three pieces cut from a corner as in (4), need only two lines" also agrees with the figure.

### msse-intel:nk7yu0zyvf (PSS 2025 Q58), `pss-pyq-2025.jsonl` L40

| Field | Before | After |
|---|---|---|
| `content.en.explanation` | "In figures (1), (2) and (4) the eight signs go round the frame in the same order, only turned. In figure (3) two signs have changed places, so it is the odd one." | "Read clockwise from the triangle, figures (1), (2) and (4) give the same order: triangle, square, asterisk, black dot, arrow, star, swastika, circle. They are one arrangement turned to different positions. Figure (3) has the same eight signs in reverse order: read clockwise from the triangle, it gives triangle, circle, swastika, star, arrow, black dot, asterisk, square. Its ring runs anticlockwise, like a mirror image of the others, and no turn can produce that, so figure (3) is the odd one." |
| `content.mr.explanation` | "… आकृती (3) मध्ये दोन चिन्हांची जागा बदललेली." | The same content in Marathi: the order for (1), (2) and (4), the reversed order for (3), "घड्याळाच्या उलट दिशेने … जणू इतर आकृत्यांची आरशातील प्रतिमा; असा क्रम फिरवून मिळत नाही". |
| `rev` / `tr.rev` | 2 / 2 | 3 / 3 |

**Checked on the figure.** I read each frame's eight positions (top-left, top, top-right, right, bottom-right, bottom, bottom-left, left) and went clockwise from the triangle:
- (1): triangle at top → square, asterisk, black dot, arrow, star, swastika, circle.
- (2): triangle at bottom-left → square (left), asterisk (top-left), black dot, arrow, star, swastika, circle.
- (4): triangle at top-left → square, asterisk, black dot, arrow, star, swastika, circle.
- (3): triangle at right → circle (bottom-right), swastika, star, arrow (left), black dot (top-left), asterisk, square.

This matches the reviewer's reading exactly. The hint ("Pick one sign and read the others clockwise from it") is a method and is unchanged.

### msse-intel:a3t77nuij7 (PUP 2025 Q37), `pup-pyq-2025.jsonl` L19

| Field | Before | After |
|---|---|---|
| `content.en.explanation` | "Match the hexagon, the drop at the top and the wavy shape inside: only figure (4) is exactly the same. The others change the inner wavy shape or add a small mark." | "Compare every part with the question figure: the hexagon, the small drop at the top with the line crossing it, the large rounded outline, the five-sided shape and the wavy shape inside it. Only figure (4) matches in every detail. Figure (1) adds a small round bulge on the right side of the five-sided shape, figure (2) leaves out the line crossing the small drop at the top, and figure (3) adds a small triangle inside the wavy shape." |
| `content.mr.explanation` | "षटकोन, वरचा थेंब आणि आतील नागमोडी आकार जुळवा: फक्त आकृती (4) तंतोतंत जुळते." | The same content in Marathi, naming each option's change ("लहान गोल फुगवटा", "वरच्या लहान थेंबाला छेदणारी रेषा नाही", "लहान त्रिकोण"). |
| `content.en.hint` | "Look closely at the small shape in the centre." | "Check each part of the figure in turn, from the top down to the centre." |
| `content.mr.hint` | "मध्यभागी असलेला लहान आकार नीट पाहा." | "आकृतीचा प्रत्येक भाग, वरपासून मध्यापर्यंत, एकेक करून तपासा." |
| `rev` / `tr.rev` | 2 / 2 | 3 / 3 |

**Checked on the figure at 3x:**
- (1) has a small round loop on the right side of the five-sided shape.
- (2) has no line inside the small drop, where the large outline's top edge crosses it in the question figure.
- (3) has a small triangle inside the wavy shape.
- (4) matches the question figure in every part.

**Hint.** The new hint covers the whole figure, top to centre, so it no longer steers away from (2)'s difference at the top. It names no figure and no deciding feature, and every option differs somewhere in that range, so it settles nothing. The alt ("Four similar answer figures") is neutral and is unchanged.

## Checks

- `node tools/validate-content.js --all`: 0 errors in every bank. The only warning is the allowed msse-intel:pruaz9g6bl `pyq-accept`.
- `node tools/validate-content.js msse-intel --strict --base origin/msse-fix-crops-batch7-approve`: 0 errors, the same single warning. This run includes the rev, review-log and no-deletion checks.

## Feedback

In `reports/content/feedback/msse-fix-crops-batch7.jsonl`, lines 43-48 (reviewer → author) are set to `status: fixed`, `fixedIn: msse-fix-crops-batch7a-held`, each with a note.

Left open:
- **Line 49** (786cn27t1v: the mr text lacks the (4)/(2) clause, info). That row is now approved, and the reviewer says to add the clause "when the row is next opened". It needs a flag with the owner's go-ahead, so it is not done here.
- **Lines 34 and 38** (the author's proposals to the reviewer). The reviewer's lines 43 and 45 answer them, and they are the reviewer's to close.

## For the change audit

- All five rows are draft at their new rev, and each needs a change audit only: no key or option changed.
- **piqm5jjrdk:** the alt is the main thing to check. It should describe each figure equally and not decide the item on its own.
- **a3t77nuij7:** check the widened hint against the hint-plus-options test.
