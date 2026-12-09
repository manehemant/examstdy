# Compliance delta review: ExamStdy release 13, round 3 (dd07511f..2e43b1c4)

**Verdict: CLEAR**

**Combined chain 15f86daf..2e43b1c4:** clear to deploy from a compliance point of view. Round 1 (15f86daf..373f610a) was PASS WITH NOTES, round 2 (373f610a..dd07511f) was CLEAR, and this round adds no findings. The round 1 notes still apply as written in that report. Nothing in them blocks.

This is not legal advice. It records the compliance risks I found against the owner rules (2026-11-21) and the reviewer brief.

## Scope

- `git diff dd07511f 2e43b1c4` on branch `scholar-r13`, reviewed in worktree `.claude/worktrees/r13-comp2` (branch `scholar-r13-compliance2` at 2e43b1c4).
- Files: `core/mock.js` (`renderResults`), `core/runner.js` (`keepOpen`), `index.html` (script versions only: runner.js v35 to v36, mock.js v21 to v22), `sw.js` (`SHELL_VERSION` 146 to 147), `tests/scholar-r13-test.js`, `reports/dev/2026-12-09-scholar-r13.md`.
- Context I read to judge data scope: `core/storage-keys.js` (key families, sync and sign-out rules) and `core/mock.js` storage (`keyOf`, `readStore`) and `paperLabel` / `examName`.
- I also ran `git diff --stat 15f86daf 2e43b1c4` to confirm the shape of the whole chain.

## What changed

1. **Results title, tables and review headings (core/mock.js:975-1038).** The paper title now comes from `paperLabel(p, paperOf(p, e.paper))`. That is the same function that produced the saved `e.label` when the paper started. The By section rows look up the section with the same id in the current pack, the By subject rows use `ctx(p).subjectName[id]`, and the review headings use `paper.sections[si].name`. When there is no match, each falls back to the entry's own saved text (`e.label`, `s.name`), or to "Section n" for headings. The saved entry is only read and never rewritten.
2. **Review scroll anchor (core/runner.js:1009-1033).** `keepOpen` records the review item in view and its offset from the top of the viewport. After the redraw it scrolls that item back to the same offset three times: right away, in a microtask and in a requestAnimationFrame. This is layout only and adds no text.

## Checks

| Check | Result |
|---|---|
| User-visible wording | No new strings. The names shown are the same pack strings as before, now in the current page language rather than the language at save time. Fallback text is the entry's own saved names or the existing "Section n". The " · results" / " · mock results" suffixes are unchanged. |
| "Official", guarantees of selection, rank or score (CCPA 2024) | None added. The `ROUGH` estimate wording at core/mock.js:121 is untouched. |
| Downplaying, 18+ or age wording (owner rules) | None added. |
| College Board / ETS marks | No new mark use. The title still goes through `examName()`, which strips ®/™ for in-app labels, exactly as the saved `e.label` did before (core/mock.js:386-387, 515). Section and subject names come from the same pack data as before. No footnote change is needed. |
| Saved-text fallback: could it show another profile's or account's data? | No. The fallback reads only fields of the entry `e` being rendered. That entry comes from `history(pack.id)`, the same `xp.<pack>.mocks` (or `sat-prep-mocks`) key as before. The delta adds no new storage read. This key kind has no merger (`PACK_KINDS.mocks: null`), so it stays on the device, is never synced, and a parent's read-only view never receives it. As a managed key (`isManaged`) it is wiped at sign-out. The new lookups (`paperOf`, `ctx(p).subjectName`) read pack content, not user data. |
| DPDP / children's data | No new collection, field, key, sync or transmission. Saved progress is unchanged (read only). No new tracking or analytics. |
| External requests | None added. The delta has no `fetch`, script, pixel, beacon, font or CDN reference. Per the sw.js header, cross-origin requests (Supabase, Desmos) still go to the network, unchanged. |
| Migration / edge function | None. Neither the delta nor the full chain 15f86daf..2e43b1c4 touches `supabase/` (no migrations, no functions). Static release only: JS, HTML version strings, service worker version, tests, reports. |

## Findings

None.

## External requests found (delta)

None new. Not applicable for this round.

## Open questions for the owner or a lawyer

None arising from this round. The open items in the round 1 report (2026-12-09-scholar-r13-delta-373f610a.md) carry forward unchanged.
