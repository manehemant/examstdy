# Crop batch 7a, held items: change audit (5 msse-intel items)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Branch:** `msse-fix-crops-batch7a-held-review`, from `origin/msse-fix-crops-batch7a-held` (681d133c), which is the author's fix round on top of eab148da.
- **Input:** my batch-7 review (`2026-12-11-msse-fix-crops-batch7-review.md`, section 1 and the held rows), the author's report (`2026-12-11-msse-fix-crops-batch7a-held-author.md`), `feedback/msse-fix-crops-batch7.jsonl`, `content/SCHEMA.md`, `content/PYQ.md`, `content/PIPELINE.md`, the five rows and their images.
- **Scratch:** `%TEMP%\b7aheld\` (`rows.js` leaf diff against eab148da, `fbdiff.js` feedback diff, `zoom.py` nearest-neighbour crops). Python ran with `-I`.
- **Not touched:** `content/`, application code, review logs, item statuses.

## Verdict: PASS (5 of 5 promotable)

Every fix matches the figure. No answer cue or giveaway was introduced. Only the intended fields changed, and the review logs were appended to, not rewritten. Keys and options are unchanged, so no new blind solve is needed. Nothing I saw gave a reason for one.

**Promotable now (5):** msse-intel:piqm5jjrdk, msse-intel:rtb5620njz, msse-intel:e60md0yaqq, msse-intel:nk7yu0zyvf, msse-intel:a3t77nuij7.

**Held:** none.

**Spot-check sample:** 2% of the 5 passed items, rounded up to 1. Seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`. The sample is **msse-intel:piqm5jjrdk**. It is also the item whose alt matters most.

**Error rate in this audit:** 0 of 5 items failed, Wilson 95% interval 0-43.4%. Wrong keys: 0 of 5, with the same interval. Across batch 7a (28 items), keys are still 0 of 28 wrong (0-12.1%).

## 1. What changed (against eab148da)

`rows.js` compares every leaf field. Exactly one line changed per row, and no other row in the three files changed.

| Id | rev | Fields changed (besides `rev`, `content.mr.tr.rev` and one new `revisions` entry) |
|---|---|---|
| piqm5jjrdk | 2 → 3 | `provenance.pyq.key_disputed` and `key_dispute` deleted; `fig.alt`; `review.status` flagged → draft with one appended log entry (the existing entry is unchanged) |
| rtb5620njz | 3 → 4 | `provenance.pyq.key_disputed` and `key_dispute` deleted |
| e60md0yaqq | 3 → 4 | `fig.alt` (part 4 only) |
| nk7yu0zyvf | 2 → 3 | `content.en.explanation`, `content.mr.explanation` |
| a3t77nuij7 | 2 → 3 | `content.en/mr.explanation`, `content.en/mr.hint` |

- **Unchanged in all five:** keys, options, stems, `fixedOrder`, levels, toughness, images, `tr.status`. The review-log prefix is identical in all five.
- **No `resetProgress`:** correct, because no key or option changed.
- **Unflagging piqm5jjrdk:** flagged → draft by the author is an allowed move (`SCHEMA.md` transitions; `_templates/REVIEW.md`: "the author fixes it and moves the item back to draft").
- **Feedback file:** `fbdiff.js` shows lines 43-48 gained only `status: fixed`, `fixedIn` and `note`. Nothing was deleted, and the other 48 lines are byte-identical. That is the fixing role's step in `PIPELINE.md`.

## 2. Per item

### piqm5jjrdk (PUP 2018 Q31): pass

- **Dispute fields:** both are gone, not rewritten, as asked. Nothing else in the row still argues the 2-2 reading. The first log entry (the import flag) is history and is kept.
- **Cross shape re-checked** at 8× on each sign: (1) left, (2) bottom and (3) right are slanted ×, and (4) top is an upright +. This agrees with the ink measure in the batch-7 review. At 1× the signs are easy to misread, so the zoom is the evidence.
- **New alt, checked sign by sign against the image** (positions taken relative to the dot):

| Figure | above | right | below | left | arrow | cross |
|---|---|---|---|---|---|---|
| (1) | triangle | circle | dash | cross | down-left | slanted × |
| (2) | circle | dash | cross | triangle | up-left | slanted × |
| (3) | dash | cross | triangle | circle | up-right | slanted × |
| (4) | cross | triangle | circle | dash | down-right | upright + |

  All 16 positions, the 4 arrow directions and the 4 cross shapes match. All triangles point right.
- **Giveaway test:**
  - The alt gives every figure the same five facts in the same order. The order is fixed by position, so (4) lists its cross first only because its cross is above.
  - From the alt, a reader meets the same trap as a sighted student. The arrow sits between the dash and the cross in (1) and (3), and between the triangle and the circle in (2) and (4). (1)/(3) and (2)/(4) are each a half turn apart by placement. The reader still has to see that placement decides nothing and that the cross shape does.
  - "Upright +" appears once because it is the figure's real content. Any accurate full description has to say it. This is the full-description standard (batch-6 bslrvka2td), not the old alt, which stated only the deciding difference.
  - **Pass.**
- **Hint** ("Compare the shape of each small sign, not only where it sits") is unchanged and is a method. With the options it settles nothing.
- **Level** hard t5 is kept.

### rtb5620njz (PUP 2025 Q48): pass

- The fix is a deletion only, as ruled. The explanation, alt and hint already carry the verified sides + 2 rule.
- The item now enters practice (`PYQ.inPractice`) at hard t4, as agreed.

### e60md0yaqq (PUP 2025 Q63): pass

- **(4) traced again:** five outline corners (top left, top right, lower right, bottom, lower left). Two lines run from the top-right corner, to the lower-left and bottom corners, and make three triangles. The new wording is exact.
- **(1)-(3) of the alt also match.**
- **No new cue.** The alt now names two lines for (1), (3) and (4) and three radii for (2), which is what a sighted student sees. The explanation already answers the line-count reading (batch-7 review, section 1).

### nk7yu0zyvf (PSS 2025 Q58): pass

- **Re-read each frame clockwise from the triangle:**
  - (1), (2) and (4) give triangle, square, asterisk, black dot, arrow, star, swastika, circle;
  - (3) gives triangle, circle, swastika, star, arrow, black dot, asterisk, square.
- The English states exactly this, and "mirror image … no turn can produce that" is correct.
- **Marathi:** it follows the English clause by clause: the clockwise order for (1), (2) and (4), the reverse order for (3), "घड्याळाच्या उलट दिशेने", "आरशातील प्रतिमा" and "फिरवून मिळत नाही". The gloss "तारका (✱)" keeps the asterisk apart from "चांदणी" (star). Its grammar is sound.
- **Hint:** unchanged.

### a3t77nuij7 (PUP 2025 Q37): pass

- **Each option checked at 3× against the question figure:**
  - (1) has an extra small round bulge on the right of the five-sided shape;
  - (2) has no line crossing the small drop (the large outline's top edge stops at the drop's sides);
  - (3) has an extra small triangle inside the wavy shape;
  - (4) matches in every part.
- The explanation now states each of these.
- **Marathi:** it follows the English: "पंचकोनी आकार", "लहान गोल फुगवटा जास्त", "वरच्या लहान थेंबाला छेदणारी रेषा नाही", "लहान त्रिकोण जास्त".
- **Hint-plus-options test on the new hint** ("Check each part of the figure in turn, from the top down to the centre"):
  - It names no figure and no deciding feature, and shares no word with the key ("Figure (4)").
  - The three differences sit at the top (2), on the side (1) and in the centre (3). The hint covers all three, so it favours no option and rules none out.
  - **Pass.** It also fixes the old hint's tilt towards the centre.
- **Level** medium-hard t3 is kept.

## 3. No-solve cues

Options are the printed "Figure (1)-(4)" with `fixedOrder`, so there are no text-option cues. Keys are (4), (2), (3), (3), (4).

The only cue surface the fixes touched is the alts and one hint, and they are covered above:
- the piqm5jjrdk alt is a full, uniform description;
- the e60md0yaqq alt matches the image;
- the a3t77nuij7 hint is neutral.

There is no generator, so there is no seed sweep and no `--check`.

## 4. Checks

- **`node tools/validate-content.js msse-intel --strict --sweep --base eab148da`:** 0 errors, 1 warning. The warning is the known msse-intel:pruaz9g6bl `pyq-accept`. Counts: 1224 items (1139 approved, 36 draft, 29 flagged, 20 retired). This run includes the rev, review-log and no-deletion checks against the base.
- **Images:** none changed.
- **Copyright step:** only our own alt, explanation and hint text changed.

## 5. Feedback

Feedback lines 43-48 (fixed by the author) are verified.

Appended to `reports/content/feedback/msse-fix-crops-batch7.jsonl` (append only, lines 55-58):

| Line | To | Id | Severity | Status | Content |
|---|---|---|---|---|---|
| 55 | author | piqm5jjrdk | major | closed | Answers line 34. Key (4) ruled; dispute fields deleted and flag cleared. **Line 34 closed.** |
| 56 | author | rtb5620njz | minor | closed | Answers line 38. Sides + 2 verified; dispute fields deleted. **Line 38 closed.** |
| 57 | author | batch7a-held | minor | closed | Fixes on lines 43-48 verified. All five promotable. |
| 58 | author | 786cn27t1v | info | open | Ruling on line 49 (below). |

**Line 49 (786cn27t1v, Marathi lacks the "(4) keeps the dark half at the bottom and (2) changes the arcs" clause): no flag round.**
- The Marathi omits one clause and says nothing false.
- `content.mr.tr.status` is still `draft`, so the human proofread of the Marathi is still pending.
- Flagging an approved item needs the owner's go-ahead, and it pulls the item from the next build. A missing clause in an explanation does not justify that.
- Add the clause when the row is next opened for any reason, or at the Marathi proofread. Line 49 stays open until then.

Nothing went to the solver or the generator. The solver did not re-solve in this round, and there is no template.

## 6. Release

- **Promote:** msse-intel:piqm5jjrdk, msse-intel:rtb5620njz, msse-intel:e60md0yaqq, msse-intel:nk7yu0zyvf, msse-intel:a3t77nuij7, as `reviewed`. The operator promotes and the owner approves. I did not change any status.
- **Then:** run `node tools/build-content.js`.
- **After approval:** rtb5620njz and piqm5jjrdk enter practice, because neither is `key_disputed` any more.
