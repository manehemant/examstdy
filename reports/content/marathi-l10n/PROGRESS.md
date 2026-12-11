# MSSE Marathi localization: progress

Branch `msse-marathi-l10n`, worktree `.claude/worktrees/msse-mr`, based on `origin/scholar-r39` (98229dd0).
The worktree has `core.autocrlf=false` (per-worktree config), so its files and builds are byte-identical to the Mac builds.

## Scope

MSSE Class 4 (`msse-4`) and Class 7 (`msse-7`): banks `msse-math` and `msse-intel`.

- **In scope:** shared items (no `provenance.pyq.shift`). Their `content.mr` is the official MSCE Marathi booklet text (stem, options, set stimulus) plus authored Marathi explanation, hint and why.
- **Checked separately:** `english-medium` items. They have no Marathi. A translation applies only where the question doesn't depend on the English language.
- **Not applicable:**
  - `marathi-medium` items: their base text is already Marathi.
  - `msse-mr` and `msse-en`: these are the language tests.
- **Shipped before this work:** the 2026 PSE and UPS items (reviewed, owner-authorised, f2621f49).

## Procedure (resume from here)

1. **Review sheets.** Run `node <scratch>/l10n/make-sheets.js <worktree> <scratch>/l10n/sheets`. It writes one sheet per paper file listing every approved item whose Marathi draft isn't shipped. The script's source is copied in `reports/content/marathi-l10n/tools/`.
2. **Bilingual review.** One reviewer agent per two sheets. Each writes `reports/content/marathi-l10n/verdicts/<sheet>.verdict.jsonl`, with one row per item: `{id, verdict: pass|fix|flag, fix: {field: value}, note}`.
3. **Apply.** `apply-verdicts.js` writes the `fix` values into `content.mr`, then sets `tr.status` to `reviewed` at the item's current rev, for `pass` and `fix` items only. `flag` items stay `draft` and are listed for human review.
4. **Check.** Run `validate-content --strict` on the four MSSE banks, then rebuild with `build-content` and `build-packs`. Then run the tests: msse, msse-practice, pyq, i18n, mock, content-toolchain, and the language probes.

## Status

| Step | State |
|---|---|
| Line-ending fix for the `ids.lock` reader, with test | done (checkpoint 1) |
| Language-toggle fixes from the earlier session (practice, mock, hints) | done (checkpoint 1) |
| Review sheets: 37 sheets, 1,751 items, 402 with automatic flags | done |
| Bilingual review | in progress (see the batch table) |
| English-medium-only items | 113 classified: 78 keep English (they test English), 35 translated; independent review in progress |
| English-section topic names in Marathi | not needed: sub-topic names never reach students (only chapter names, all Marathi) |
| Apply verdicts, validate, rebuild, tests | pending |

## Batches

| Batch | Sheets | Items | Pass | Fix | Flag | Applied |
|---|---|---|---|---|---|---|
| B01 | math pss 2017, 2018 | 98 | 89 | 9 | 0 | yes (cp2) |
| B06 | math pup 2018, 2019 | 99 | 97 (incl. 8tmoyg9u58 resolved: content key issue, Marathi faithful) | 2 | 0 | yes (cp2) |
| B11 | intel pss 2019, 2021 | 88 | 83 (11 flags resolved from the booklet text layer) | 5 | 0 | yes (cp2) |
| B16 | intel pup 2020, 2021 | 82 | 78 | 4 | 0 | yes (cp2) |

Notes:
- `verdicts/resolutions.jsonl` overrides a reviewer verdict with evidence. B11's 12 flags were checked against the booklet text layer (`pdftotext`, legacy font decoded) and found to be printed exactly as transcribed. One of them, `5sane7s40r`, takes the reviewer's full explanation as a fix.
- Content defects found along the way (not translation): `msse-math:8tmoyg9u58`. Its explanation says MSCE's final key accepts option 2 or 4, but the item is single-answer.
- Tooling: there is no PDF renderer on this PC, and installing one needs the owner's say. Scanned booklets with no text layer can't be checked, so a suspected typo in one stays flagged.
