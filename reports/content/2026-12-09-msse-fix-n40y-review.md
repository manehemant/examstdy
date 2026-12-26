# Change audit: msse-intel:n40yyisu9j alt text (rev 5) and msse-mr:2t7cuc76rz note

- **Date:** 2026-12-09
- **Reviewer:** xp-quality-reviewer (strict final audit)
- **Branch:** `msse-fix-n40y` (worktree `.claude/worktrees/n40y`), `git diff 115f4a14 HEAD`.
- **Inputs:** author report `reports/content/2026-12-09-msse-fix-n40y-author.md`; finding `reports/content/2026-12-09-msse-pyq-old-2017-spotchecks.md` section 1 (and section 2 for the note).
- **Scope:** alt text only. I changed nothing in `content/` and made no status changes.

**Verdict: PASS.** msse-intel:n40yyisu9j stays approved and promotable; msse-mr:2t7cuc76rz unaffected.

## 1. What changed (field-level diff, scratch script over both revisions)

| Item | Field | Change |
|---|---|---|
| msse-intel:n40yyisu9j | `rev` | 4 to 5 |
| | `fig.alt` | the trapezium/triangle clause replaced (below) |
| | `content.mr.tr.rev` | 4 to 5 (status stays `draft`; Marathi text unchanged) |
| | `revisions` | rev 5 entry appended |
| msse-mr:2t7cuc76rz | `notes` | hedge replaced by the scan citation |

No other field differs. In particular these are byte-identical to 115f4a14: `content.en` and `content.mr` stem, options, explanation and hint; `key.correct` ([2], ‘4’); `fixedOrder` (true); `fig.src`; `difficulty`; `provenance`; `review` (status `approved`, log unchanged).

## 2. Alt text against the figure

I read `content/msse-intel/img/pup-2017-p2-both-q64.png` directly and compared it clause by clause (with the pixel measurements in the spot-check report).

| Alt text clause (new) | Figure | OK |
|---|---|---|
| trapezium ‘whose top edge crosses the left side of the circle’ | top edge at y ≈ 103 runs from x ≈ 128 to 356 and cuts the circle's left arc near x ≈ 220 | yes |
| right side ‘a vertical line down the middle of the circle … starts inside the circle, a little above its centre, and runs down through the bottom of the circle and on below it’ | x ≈ 355 (the circle's centre line), from y ≈ 103 (centre y ≈ 159) down to y ≈ 410, below the circle's bottom (y ≈ 300) | yes |
| triangle's vertical side ‘starts just at the circle's left edge (touching it) and runs down to the base’ | apex at x ≈ 212, y ≈ 145, against the circle's leftmost point; runs to the base at y ≈ 437 | yes |
| base along the bottom; slanting side from the top of the vertical side across the circle to the far bottom right | as drawn | yes |
| number sentence (unchanged) | all seven positions right | yes |

- The text is the reviewer's correction word for word. The author kept the stored full stop before the number sentence; that is correct (my report's quote ended ‘;’ in error).
- Both errors from section 1 are gone: the trapezium's top-right corner is now inside the circle above its centre, and the triangle's side no longer starts inside the circle.
- **Key re-check from the corrected alt text alone:** with the trapezium's right side on the circle's centre line from above the centre, a reader can place 2 and 4 left of it (inside the trapezium) and 6 right of it, which is now consistent with the explanation (‘6 is outside the quadrilateral’). One answer, ‘4’, unchanged.

## 3. Answer cues

- The new clause describes outlines only. It names no region and does not say which shapes contain any number. Membership must still be worked out by combining the outline geometry with the number positions, as a sighted student does from the picture.
- It adds no wording that overlaps the key or an option (‘4’, ‘2’, ‘5’, ‘6’ appear only in the unchanged number sentence).
- The hint (‘Look at each region of the diagram …’) is unchanged and still method-only.
- No cue. Level (medium, toughness 2) unchanged and still fits: three-way membership over seven regions.

## 4. Marathi translation

- `content.mr` has no figure or alt of its own; the single top-level `fig` serves both languages. Marathi stem, options, explanation and hint are unchanged.
- The `tr.rev` bump to 5 only keeps the translation from showing as stale against the new item rev; `tr.status` stays `draft`. Harmless and needed.

## 5. msse-mr:2t7cuc76rz note

- `notes` is internal and never shipped. The new text (‘checked against the 0502-A scan, printed page 2, on 2026-12-09; …spotchecks.md section 2’) matches what I found on the scan.
- The approval log's ‘booklet 0502-A page 1’ refers to the first question page; the spot-check report explains this, so the two are consistent.
- No rev bump needed; nothing that ships changed.

## 6. Validator

`node tools/validate-content.js msse-intel msse-mr --strict --base 115f4a14`: msse-intel 0 errors, 4 warnings (the existing `pyq-accept` warnings on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk, sgt2yjdm38, unrelated); msse-mr 0 errors, 0 warnings. The `--base` check accepts `approved` with no new transition, because `fig` is outside the question and key parts.

No generator is involved, so no sweep is needed. There is one item in scope, so the 2% spot-check sample is this item, which I have checked in full above.

## 7. Status

- **msse-intel:n40yyisu9j:** PASS. It may stay `approved`. This is the change audit the author asked for.
- **Process note for the coordinator:** PIPELINE.md line 15 says an approved item is first moved back with `review.js flag`, with the owner's go-ahead. The owner asked for this check, and the change is a correction to accessibility text with no effect on the key, options, explanation or progress. That matches the msse-fix-9628 precedent (edit left `approved`). If the coordinator reads line 15 strictly, a flag and re-approve with this report as evidence is enough; no further review is needed.
- **msse-mr:2t7cuc76rz:** stays `approved`. The coordinator can close the open fact-checker line ‘Confirm 1962 on the scan’.
- **Built output:** `content-dist/` is not rebuilt on this branch; the new alt text ships with the next release build.

## Feedback

No new feedback lines. The author applied the fix exactly; nothing here was missed by the solver.

## Result

**PASS.** Promotable / keep approved: msse-intel:n40yyisu9j, msse-mr:2t7cuc76rz. Errors in scope: 0 of 1 changed item (95% Clopper-Pearson interval 0 to 97.5%; one item, so the interval says little; the item was checked in full).
