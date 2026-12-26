# Compliance delta: combined release round 3, 2cd3938b..e85d2c76

- **Verdict:** CLEAR WITH NOTES
- **Scope:** `git diff 2cd3938b e85d2c76` on `msse-pyq-1721-release`: `core/runner.js`, `index.html` (runner.js?v=41), `sw.js` (SHELL_VERSION 158), `tests/pyq-weak-medium-test.js` (new), reports (dev, test, compliance, Marathi proofread). Earlier delta cleared in `2026-12-10-combined-r17-pyq-delta-2cd3938b.md`.
- **Reviewer:** satprep-compliance-reviewer. Not legal advice.

## Checks

| Check | Result |
|---|---|
| Data collection / new fields | None. No new personal data is collected. |
| Storage | No new localStorage keys. The existing `WEAK_LEVELS_KEY` write now also covers due weak spots whose levels weren't known yet (question difficulty levels only, on this device). `weakQs` and `levelsAsked` are page memory only. |
| Network | No new endpoints. `C.store.locate` / `ensureChunks` (core/loader.js) load the site's own ID indexes and question chunks under `data/v4/`, which the existing review set already uses. |
| Tracking / third parties | None added. The new test only talks to `http://127.0.0.1:<PORT>/`. |
| Sign-up, age, consent, payment, privacy notice | Not touched. |
| Marks (SAT/College Board/ETS), "official", guarantees | None in the delta. |

## Wording

1. **Plan set task titles (level served):** `servedDiff` now switches between medium and hard only (runner.js:1252-1256). It never returns easy, and `TASK_DIFF` still maps easy to medium. The task line (`taskLabel`, runner.js:1272-1278) and the set started (`startTask`, runner.js:1223-1226) both use `taskDiff` with the task's length, so the level a title names is the level the set serves. True as written.
2. **New user-facing string (note):** `"Review " + n + " due weak spot" + (s)` (runner.js:1267). This is the review task's line when fewer weak spots are due than the plan said. It is a factual count with no claim risk, and no change is needed for compliance. Two notes for the owner, neither a legal issue:
   - The string is hardcoded in English, while `taskLabel` otherwise gives the page's language. On a Marathi page the line will be in English. Send it to the Marathi proofreader if a translation is wanted.
   - Before `noteLevels` resolves, the count can briefly include weak spots practice will refuse. The started set always uses the count after `noteLevels`, so nothing is served short of a promise. Cosmetic only.
3. Reused messages ("These weak spots are easy questions...", "There are no questions for that choice.") are unchanged and were already cleared.

## Findings

- **Note:** the new English-only review-task line (above). Severity: note. Not a compliance blocker.

No BLOCK or fix-soon findings.

## External requests found

None new. The data requests are same-origin (`data/v4/` ID indexes and chunks), as in 2cd3938b.

## Open questions for the owner

- None on compliance. Optional: should "Review N due weak spots" be localized for Marathi pages?
