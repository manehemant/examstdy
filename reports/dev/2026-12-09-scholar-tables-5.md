# Scholarship tables 5 (backlog 0f): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-tables-5`, `.claude/worktrees/tables5`, base `origin/deploy-scholar-lows-4` 7a9bf578 (production 0b3831e3 plus a deploy report).
**Not committed.** As briefed. The file list is at the end.
**Static only.** No content, pack, registry, `bank.js` or `questions.js` change. No question IDs move, and saved progress, plans and mistakes need no migration.

## What changed
Owner rule: never claim what isn't true. At 600px and below every `.eh-table` stacks, and its first cell got "Questions: " / "प्रश्न: " (lows-4, a CSS variable). That was true only on the pattern table.

### 1. Results "By subject" / "By chapter" (`.pf-table`, core/runner.js)
File: `styles.css`
- The first stacked cell is the "Right" column ("4 / 10"). It now reads **"Right: 4 / 10"** / **"बरोबर: ४ / १०"**.
- `.eh-table.pf-table td:nth-of-type(1)::before { content: var(--eh-right-label); }`, with `:root { --eh-right-label: "Right: "; }` and `:root[lang="mr"] { --eh-right-label: "\092C\0930\094B\092C\0930: "; }` ("बरोबर: ", the same word as the existing `r.right` entry and the column header).
- The approach matches lows-4's variable, so a live language switch on the results screen updates it too. That matters because i18n's redraw doesn't redraw the results screen.
- The new `:root` lines are separate from the `--eh-q-label` lines. That way scholar-lows4's source check still matches.

### 2. Past-papers year table (`.pyq-table`, core/pyq.js), msse-4 and msse-7
Files: `styles.css`, `core/pyq.js`
- The stray "Questions:" / "प्रश्न:" label above the first "Take timed paper" is gone. At ≤600px, `.eh-table.pyq-table td[data-label]::before { content: attr(data-label); display: block; font-weight: 700; … }` replaces it, which is more specific than the generic rule.
- Every year cell's `data-label` is now its column header's paper name (`nameOf(id)`, the same name the `<th>` shows). Before, a cell used its first sitting's name, and an empty cell used the raw paper id. The name is already in the page's language (`T(s.name)`), and the exam page redraws on a language switch:
  - mr: "पेपर १ (प्रथम भाषा व गणित)" and "पेपर २ (तृतीय भाषा व बुद्धिमत्ता चाचणी)";
  - en: "Paper 1 (First language and Mathematics)" and "Paper 2 (Third language and Intelligence test)".
- **One addition beyond the brief, needed to make the four buttons distinguishable.** Each cell holds two sittings: the new exam and the old-format exam of the same year. On msse-7 that's UPS 7 and PSS Class 8; on msse-4 it's PSE 4 and PUP Class 5. Their two "Take timed paper" buttons looked identical, on desktop too. When a cell holds more than one exam's paper, each sitting now shows the exam's short name in the existing `.pyq-shift` tag ("UPS 7" / "उच्च प्राथमिक इ. ७ वी", "PSS Class 8" / "पूर्व माध्यमिक इ. ८ वी"). It's joined with a shift name if one is ever present. The names come from the pack's `pyq.exams[].short`, which is already bilingual. Packs with one exam per cell (UPSC, MPSC) are unchanged.

### 3. Pattern table (core/workspace.js `sectionRows`)
- Checked: its first `<td>` is the section's question count (`F(s.count)`, e.g. "25"), so "Questions: 25" / "प्रश्न: २५" is true. It keeps the generic label, with no change.

`.mk-table` and `.pl-table` are untouched. Their rules still win as before.

### Versions (over production: styles v77, pyq v14, SHELL 133)
- `index.html`: `styles.css` v77 → v78, `core/pyq.js` v14 → v15.
- `admin.html`: `styles.css` v77 → v78.
- `sw.js`: `SHELL_VERSION` 133 → 134.
- strings, report, workspace and runner are untouched (v12, v8, v40, v33).

## Tests

### Added
`tests/scholar-tables5-test.js`: **50 checks**. 3 run in Node (`node tests/scholar-tables5-test.js node`); the browser part runs on the route-server build at `SCHOLAR_TABLES5_PORT`, default 5915, and closes its own server.
- Node: the two scoped CSS rules and the Marathi escape, and pyq.js labelling every cell (empty ones too) with `nameOf(id)`.
- Browser, msse-4 and msse-7 × mr and en at 360x640:
  - **Pattern:** the first cell reads `"प्रश्न: "` / `"Questions: "`.
  - **Past papers:**
    - every cell's computed `::before` equals its column header text and is `display: block`;
    - no cell has a "Questions" / "प्रश्न:" label;
    - the column names differ and are in the page's language;
    - in each two-sitting cell, both sittings show different, visible exam names.
  - **Results:** an Auto set answered to the end. The first cell of both `#pfResSubjects` and `#pfResChapters` reads `"बरोबर: "` / `"Right: "` before "N / M", and there's no sideways scroll.
- Browser, msse-7 × mr and en at 1366x900: no `::before` label on the past-papers, pattern or results tables.
- No console or page errors.

### Results (worktree files; each suite on its own default port; every suite closed its own server)
| Suite | Result |
|---|---|
| scholar-tables5 (new) | **50 / 0** |
| scholar-lows4 | 40 / 0 |
| scholar-fixes3 | 102 / 0 |
| scholarship-only | 523 / 0 |
| msse-polish2 | 57 / 0 |
| phase4c-unit | 276 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| `node tools/validate-content.js --all` | 14 banks, each 0 errors and 0 warnings |

`node --check` passes on core/pyq.js, sw.js and tests/scholar-tables5-test.js. I didn't run the onboarding suite. It honours the stale BASE_URL (see the lows-4 report).

## Not done / notes for the tester
- Out of scope, and still untrue at ≤600px: in admin.html, the first stacked cell of the banks table is "Chapters", yet it reads "Questions: 12". The parent page's chapters table's first cell is "Answered", which is close but not exact. Neither is a scholarship-pack screen. A follow-up could give those tables `data-label`s like `.mk-table`.
- The results tables' Accuracy and Marks cells stay unlabelled when stacked. That's not untrue, but a follow-up could label them.
- Focus areas:
  - msse-7 and msse-4 at 360 in mr and en: the past-papers table (paper name above each cell, exam name on each sitting) and the results tables after a set;
  - a live language switch on the results screen ("बरोबर:" ↔ "Right:");
  - the past-papers table at desktop width, which now shows the exam tag on each sitting;
  - the SHELL 133 → 134 upgrade banner.

## Uncommitted files (for the operator to commit on `scholar-tables-5`)
- `styles.css`
- `core/pyq.js`
- `index.html`
- `admin.html`
- `sw.js`
- `tests/scholar-tables5-test.js` (new)
- `reports/dev/2026-12-09-scholar-tables-5.md` (this file, new)

I started no server by hand. Every test server was closed by its own script. No probes or scratch files were written.

## Round 2 (tester L1 on c0a7654b)

**Bug:** at 1024x800 the page scrolled sideways on the past-papers table: msse-4 en 121px, msse-4 mr 70px, msse-7 en 118px. Each "Take timed paper" button's `.sr-only` title is `position: absolute`. It had no positioned ancestor inside the table's `overflow-x: auto` wrapper, so it escaped the wrapper and widened the page. The new exam tag pushed it further right.

**Fix (`styles.css`):** `.pyq-cell { vertical-align: top; position: relative; }`, with a one-line comment giving the reason. Nothing else changed. The table can still scroll inside its own wrapper, as it did before this release.

**Versions:** `styles.css` v78 → v79 in `index.html` and `admin.html`. `sw.js` `SHELL_VERSION` 134 → 135.

**Test (`tests/scholar-tables5-test.js`, now 55 checks):**
- New Node check: `.pyq-cell` has `position: relative`.
- New browser checks: on msse-4 and msse-7, in mr and en, at 1024x800 on the exam page with the past-papers table present, `scrollWidth === clientWidth`. All four measured 1024 / 1024.

**Results** (worktree files; each suite built and closed its own route-server; BASE_URL wasn't used):
| Suite | Result |
|---|---|
| scholar-tables5 | **55 / 0** (was 50; +1 Node, +4 browser) |
| scholar-lows4 | 40 / 0 |
| scholarship-only | 523 / 0 |
| phase4c-unit | 276 / 0 |
| pwa | 38 / 0 |

- pwa's first run went 36/1 while it ran alongside lows4 and phase4c. Its "update" scenario has a banner wait that swallows its own timeout. The `#updateDismiss` click then hit a hidden banner. Run alone, it gives 38/0. Afterwards I checked that the worktree's `sw.js` still reads "135".
- `node --check` passes on `sw.js` and the test.

**Not done:** 1280, 1366 and 1440 weren't measured separately. The tester saw no page overflow there on c0a7654b, and this rule can only reduce overflow. A run against c0a7654b's CSS, to watch the new checks fail without the fix, wasn't done either; the tester's numbers are the "before".

**Round 2 files (uncommitted):** `styles.css`, `index.html`, `admin.html`, `sw.js`, `tests/scholar-tables5-test.js`, `reports/dev/2026-12-09-scholar-tables-5.md`.
