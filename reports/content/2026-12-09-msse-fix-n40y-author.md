# msse-intel fix round: n40yyisu9j figure alt text (author, 2026-12-09)

- **Branch:** `msse-fix-n40y`, worktree `.claude/worktrees/n40y`, from `msse-pyq-1721-release` 115f4a14. Not committed.
- **Finding:** `reports/content/2026-12-09-msse-pyq-old-2017-spotchecks.md` section 1 (FIX, alt text only).
- **Optional tidy-up:** section 2 of the same report (msse-mr:2t7cuc76rz notes hedge). Done.

## msse-intel:n40yyisu9j (`content/msse-intel/pup-pyq-2017.jsonl` line 42), rev 4 to rev 5

### fig.alt

**Before:**

> Three outlines drawn over one another: a circle in the upper middle; a trapezium (quadrilateral) on the left whose right side is a vertical line passing through the lower part of the circle; and a long right triangle whose vertical side starts inside the circle, whose base runs along the bottom, and whose slanting side runs from the top of the vertical side, across the circle, down to the far bottom right. The numbers 1 to 7 are written in different spaces: 1 at the upper right; 2 near the top of the triangle's vertical side; 4 just below 2; 3 at the far left; 5 low down, below 4; 6 to the right of 4 and a little lower; 7 at the lower right.

**After:**

> Three outlines drawn over one another: a circle in the upper middle; a trapezium (quadrilateral) on the left whose top edge crosses the left side of the circle and whose right side is a vertical line down the middle of the circle: it starts inside the circle, a little above its centre, and runs down through the bottom of the circle and on below it; and a long right triangle whose vertical side starts just at the circle's left edge (touching it) and runs down to the base, whose base runs along the bottom, and whose slanting side runs from the top of the vertical side, across the circle, down to the far bottom right. The numbers 1 to 7 are written in different spaces: 1 at the upper right; 2 near the top of the triangle's vertical side; 4 just below 2; 3 at the far left; 5 low down, below 4; 6 to the right of 4 and a little lower; 7 at the lower right.

- The replaced clause is the reviewer's exact wording. The report quoted the old clause as ending in "bottom right;", but the stored text ends "bottom right." (a full stop, before the number sentence). I kept the full stop, so the number-position sentence follows unchanged.
- The new wording still says nothing about which shapes hold which number.

### Other fields

| Field | Before | After |
|---|---|---|
| rev | 4 | 5 |
| revisions | ends at rev 4 | adds `{rev: 5, at: 2026-12-09, by: xp-content-author, note: "Alt text fix (owner spot check, …spotchecks.md section 1): …Key, options, stem and explanations unchanged."}` (no `resetProgress`, because key and options are unchanged) |
| content.mr.tr | {status: draft, rev: 4} | {status: draft, rev: 5}. The Marathi text is unchanged. Without this bump the validator flags the translation as stale. |

- **Unchanged:** stem, options, key (index 2, '4'), fixedOrder, en/mr explanations and hints, provenance, the review log, `content/_pyq-keys/*`.
- **Marathi/English:** the alt text exists once, in the top-level `fig` (English). `content.mr` has no figure or alt of its own, so there was nothing to change there.

### Status: stays `approved`

- I did not run `review.js flag`, `promote` or `approve`, and I did not add to the review log.
- `fig` sits at the top level of the item, outside `content.en`. So the validator's `--base` check does not count this as a question or key change (`questionPart` / `keyPart` in `tools/validate-content.js`), and the approved status passes with no new transition.
- This follows the msse-fix-9628 precedent (an explanation-only edit left `approved`).
- **For the coordinator:** `content/PIPELINE.md` line 15 says that changing an approved item first moves it back with `review.js flag`, with the owner's go-ahead. This edit changes text that screen-reader users get. If you read line 15 as covering it, run `review.js flag` with the owner's go-ahead, then send the item through a change audit. The scope is alt text only.

## msse-mr:2t7cuc76rz (`content/msse-mr/pup-pyq-2017.jsonl` line 29): notes only

- `notes` is top-level free text. It is never shipped, and the `--base` rule doesn't look at it.
- Before: "‘1962’ is printed so in the passage (as typed from the booklet page image; not re-read against the scan in this round); …"
- After: "‘1962’ is printed so in the passage (checked against the 0502-A scan, printed page 2, on 2026-12-09; reports/content/2026-12-09-msse-pyq-old-2017-spotchecks.md section 2); …"
- I left rev 2 as it was, because nothing that ships changed. Status stays `approved`. The open fact-checker feedback line ("Confirm 1962 on the scan") is the coordinator's to close.

## Validator

`node tools/validate-content.js msse-intel msse-mr --strict --base origin/msse-pyq-1721-release` (run from the n40y tools directory, so the n40y root):

```
content/msse-intel: 21 file(s), 1224 item(s) (1171 approved, 33 flagged, 20 retired)
  pss-pyq-2018.jsonl  warn line 14 msse-intel:pruaz9g6bl [pyq-accept] ...
  pss-pyq-2021.jsonl  warn line 21 msse-intel:zo6u4p27s8 [pyq-accept] ...
  pss-pyq-2022.jsonl  warn line 34 msse-intel:72pcyavnwk [pyq-accept] ...
  pss-pyq-2023.jsonl  warn line 24 msse-intel:sgt2yjdm38 [pyq-accept] ...
  0 error(s), 4 warning(s)
content/msse-mr: 21 file(s), 1117 item(s) (1097 approved, 15 flagged, 5 retired)
  0 error(s), 0 warning(s)
```

The four `pyq-accept` warnings are on other items that already carried them, and none of them comes from this edit.

## Built output

I did not rebuild `content-dist/`. `node tools/build-content.js --check` already reports most msse chunks, images and `content-dist/q/*` as OUT OF DATE on this branch. The release's built output has not been committed, so the change is not mine. The new alt text will go out with the release build.
