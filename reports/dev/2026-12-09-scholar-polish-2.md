# Scholarship polish release 2 (backlog 0c): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-polish-2`, `.claude/worktrees/polish2`, base `origin/deploy-scholar-followup` b205292a (production 5f7a6163 plus the deploy report).
**Not committed.** This agent's `cd` does not persist between Bash calls, and `git -C` / `--git-dir` are refused, so no git command could reach the worktree. As the brief says for that case, everything is left uncommitted for the operator (file list at the end).
**Static only.** No content, migration, edge-function or `brand.js` change, so nothing needs deploying beyond the static site. `bank.js`, `questions.js` and the question data are untouched, so no positional IDs move and saved mistakes are unaffected.

## What changed, by item

### 1. Tester L-a (8792eea4): Trademarks link centred on the sign-in and sign-up screens
- `styles.css`: `.auth-tm { text-align: center }` and `.auth-tm .tm-link { margin-inline: auto }`. `.tm-link` is a `fit-content` flex box, so `text-align` alone would not move it. The auto margins centre it under the centred "Privacy notice" link, and `text-align` keeps a wrapped line centred.
- Measured in Chrome on the sign-up and sign-in panels, Marathi and English, at 1366 and 360: the link's centre is within 2px of the Privacy link's centre, and there is no sideways scroll.

### 2. Tester L-b (8792eea4): "३२" orphaned on the /msse-7/ landing at 360px
- The line is the landing card's source label (`#lpLabel`): "उच्च प्राथमिक इ. ७ वी २०२६ · पेपर १ (प्रथम भाषा व गणित) · प्रश्न ३२". The Marathi comes from the pack's `labelMr` (Devanagari digits), so the page's translator never touches it.
- `core/landing.js`: a new `keepNumbers()`, used only when the card is drawn. In each " · " part it puts a no-break space before a closing number of 1 to 4 Devanagari digits ("प्रश्न ३२"). It is exported as `LANDING.keepNumbers`.
  - `shortLabel()` is unchanged, so its unit checks in landing-v2-test still pass.
  - English labels are unchanged: "Q32" has no space, and the regex only matches Devanagari digits.
  - The screen-reader `aria-label` / `title` still carry the full label with plain spaces.
- Checked on /msse-7/ and /msse-4/, mr and en, at 360 and 390: no rendered line of the label holds a number alone. msse-4 "प्रश्न २७" had no orphan before and still has none. Screenshot `tests/screenshots/scholar-polish2-msse7-mr-360.png`.

### 3. msse-polish-2 (a2deebd8, 279d8b88) ported by hand onto production
Some of it was already on production from 0b, so only the rest was ported. Newer production behaviour is kept: the M2 visitor branch, `site()` / `siteHint()`, `"email"` in WORDS, and the parents' wording.

| msse-polish-2 fix | State on production 5f7a6163 | What this release does |
|---|---|---|
| Sync line redraws on a language switch | Partly there (only `renderSyncStatus` on `I18N.onChange`) | `account.js`: the listener now also calls the new `renderMeta()`, so the account line (country name) follows the switch too. |
| Marathi country name | Missing | `account.js`: `countryLabel()` gives the Marathi name on a Marathi page, using `Intl.DisplayNames(["mr"])` ("युनायटेड स्टेट्स"), as `consent.js countryOptions` does. `renderMeta()` replaces the inline meta line in `renderAccount()`. |
| Add-email label and placeholder | Missing | `core/strings.js`: `acct.contactOne` "Parent or tutor email" → "पालक किंवा शिक्षकांचा ईमेल" and `acct.contactPh` "parent@example.com" → "ईमेल पत्ता". |
| "ExamStdy च का?" menu link | Half there (the `characterData` path already went through `doBrand`) | `core/i18n.js`: the shared `doNode()` is used for an added text node (`walk`) as well as a changed one (`characterData`). The fix is the same as a2deebd8, and the existing characterData code folds into it. |
| Singular "१ प्रश्नाचा संच" | Missing | `core/strings.js`: `plan.set1Medium/Hard/Mixed`. `core/i18n.js`: patterned entries are sorted by the most fixed text, with total length as the tie-break, so "1-question …" matches before "{n}-question …". The suite proves that no other entry's match changes across all 109 patterned entries. |
| Duplicate `"set.medium"` | Still duplicated | Removed the dead first entry. The runtime is unchanged, because the later definition always won. |
| route-server slashes | Already on production | Nothing to do (checked: exam-routing 162/0). |
| qtype-harness msse packs | Already on production | Nothing to do. |
| qtypes-e22 serves its own tree | Missing | `tests/qtypes-e22-test.js`: the browser half serves this tree on `E22_PORT` (default 5754), with `E22_BASE_URL` to override. It does not read BASE_URL. It also stops its own Python server in a `finally`, which the a2deebd8 version left to process exit. The console-error check prints the failed URLs. |

### 4. Settings birth-year Edit removed, together with the privacy birth-year row (compliance N4)
- `index.html`: the whole `#acctBirth` box is removed: the "Birth year:" line, Edit, the year picker, Save/Cancel, "Your country can't be changed", and the error and Saved lines. A stored year still shows read-only in the account line ("born 1996" / "जन्मवर्ष १९९६").
- `account.js`: the control's code is removed, including the client-side under-18 line.
- `styles.css`: the `.acct-birth*` rules are removed. `.ph-birth .link-btn` stays for the parent page.
- `backend.js`: `MINOR_YEAR_TEXT` now reads "To change your birth year, email privacy@examstdy.com." (no age). The page always shows these words, never the server's own. After this release only the parent page can show them.
- `privacy.html` (row 63, "Why" column) now uses 279d8b88's wording: "To correct your birth year, email privacy@examstdy.com (on a parent account you can also change it on the parent page). Your country can't be changed." It replaces the Settings sentence and the "18 or over" / "under 18" correction sentences.
- **PRIVACY_UPDATED was not moved.** Production already has `"2026-12-09"`, which is today, so the date is still true. Moving it to another day would make it false. Because `brand.js` has no change, its `?v=27` stays on every page. `tests/phase4c-unit-test.js` `PRIVACY_PIN.sha256` is recomputed (6f8daa68…), with a comment saying the date was kept the same day. There are no other copies of the date: it appears only in `supabase/functions/_shared/brand.js`, plus test pins in phase4c-unit and scholarship-only.
- No new age or birth-year prompt was added anywhere.

### Versions
- `sw.js` `SHELL_VERSION` 130 → 131.
- `index.html`: strings.js v10, i18n.js v5, styles.css v76, core/landing.js v6, backend.js v54, account.js v51.
- `admin.html`: styles.css v76, backend.js v54, the same convention as polish-2. confirm, checkout, auth/confirm and trademarks keep their older pins, as before.

## Tests

### Added or changed
- **`tests/msse-polish2-test.js`** (brought from `origin/msse-polish-2` and adapted). It now has 57 checks: 19 in the Node half (`node tests/msse-polish2-test.js node`) and the rest in the browser half on `MSSE_POLISH2_PORT` (default 5757), using the route-server build. The adaptations:
  - WORDS now includes `"email"`, with a check that the copy matches core/i18n.js;
  - a check on brand.js PRIVACY_UPDATED;
  - styles.css is included in the no-control check;
  - a qtypes-e22 own-server check;
  - Sign up is clicked on the visible button (the redesigned home has two);
  - new L-a checks (8 panel × language × width cases);
  - new L-b checks (msse-7 and msse-4 × mr/en × 360/390, with English unchanged and the Marathi no-break space).
- `tests/age-unlock-test.js`: section 3 is rewritten as in a2deebd8. It checks that there is no control, picker, "Birth year" or age wording, with and without a stored year; that a stored year shows only as "born <year>"; that the backend refuses in neutral words; that a backend change appears in the data download; and that there is no sideways scroll at 360. It keeps production's `examstdy.lang = en` seeding and the parents'-wording sign-in check.
- `tests/msse-polish-test.js`: the thin-chapter plan check expects "१ प्रश्नाचा संच" when the count is 1.
- `tests/msse-test.js`: the landing-label check accepts the no-break space in "प्रश्न २७".
- `tests/phase4c-unit-test.js`: privacy pin.
- `tests/qtypes-e22-test.js`: own server (see above).

### Results
All runs are from the main checkout against the worktree's files. Each suite's own server was closed by its script.

| Suite | Result | Production 5f7a6163 (0b reports) |
|---|---|---|
| msse-polish2-test (new, full) | **57 / 0** | n/a |
| scholarship-only-test | **523 / 0** | 523 / 0 |
| phase4c-unit-test | **276 / 0** | 276 / 0 |
| age-unlock-test | **20 / 0** | 22 / 0 before; the edit-control checks were retired with the control |
| msse-polish-test | 33 / 0 | 33 / 0 |
| msse-test | 121 / 0 (after the no-break-space update; 120 / 1 before it) | 121 / 0 |
| msse-practice-test | 30 / 0 | |
| i18n-test | 63 / 0 | |
| practice-marathi-test | 151 / 0 | |
| landing-v2-test | 125 / 0 | 125 / 0 |
| landing-fit-test | 983 / 0 | 983 / 0 |
| exam-routing-test | 162 / 0 | |
| qtypes-e22-test (own server :5754) | 64 / 0 | |
| india-signup-test (pins privacy text) | 30 / 0 | |
| adults-first-test (pins privacy text) | 150 / 0 | |
| csp-test | 49 / 0 | |
| pwa-test | 38 / 0 | |
| `node tools/validate-content.js --all` | every bank 0 errors, 0 warnings | |

`node --check` passes on account.js, backend.js, core/i18n.js, core/strings.js, core/landing.js, sw.js and every changed test.

### Not run (environment)
- `landing-g3-test`, `settings-test` and `no-psat89-test` read `BASE_URL`. This shell has it fixed at :5500 (an old tree), and an inline `BASE_URL=` override is refused here. Tester: run them with `BASE_URL=` empty or pointed at this worktree.
  - no-psat89 opens Settings at 360px. Settings lost the birth-year box, so a change there is possible but unlikely. Its known 26/1 (a test select 3px too narrow at Large text) should stay the same.

## Dropped
Nothing was dropped. All four items are done inside the time box.

## Follow-ups (unchanged, for the backlog)
- The server's `update_my_birth_year()` exception text still has the 18 wording (`supabase/migrations/20261202000001_birth_year_edit.sql:64`). The client never shows it. It needs a migration, an owner `db push`, and an update to `tests/birth-year-sql-test.js`.
- `parent.js` keeps its own birth-year Edit and the "13 and 17" checkbox. These are reachable only with minor accounts on.
- `home.pickSub` is still defined twice (info line in the new suite).

## For the tester (Chrome; mr and en; 1366 / 390 / 360)
- **Sign-in and sign-up screens:** "ट्रेडमार्क आणि स्पष्टीकरणे →" / "Trademarks and disclaimers →" sits centred under "Privacy notice".
- **/msse-7/ and /msse-4/ landings at 360:** "प्रश्न ३२" / "प्रश्न २७" stay on one line; the English labels are unchanged.
- **Settings › Account on msse-7 in Marathi:**
  - no "Birth year", Edit or picker;
  - the account line reads "ईमेलने साइन इन · युनायटेड स्टेट्स · जन्मवर्ष १९९६";
  - the placeholder reads "ईमेल पत्ता";
  - switching to English inside Settings changes the sync and account lines at once; switching back makes them Marathi again.
- **Signed-out Marathi home:** the menu's "ExamStdy च का?" stays Marathi.
- **Marathi plan on a thin chapter:** "१ प्रश्नाचा संच".
- **privacy.html birth-year row:** the new sentence; "Last updated: 2026-12-09".
- **Upgrade path:** SHELL 130 → 131.

## Uncommitted files (for the operator to commit on `scholar-polish-2`)
- `account.js`
- `admin.html`
- `backend.js`
- `core/i18n.js`
- `core/landing.js`
- `core/strings.js`
- `index.html`
- `privacy.html`
- `styles.css`
- `sw.js`
- `tests/age-unlock-test.js`
- `tests/msse-polish-test.js`
- `tests/msse-polish2-test.js` (new)
- `tests/msse-test.js`
- `tests/phase4c-unit-test.js`
- `tests/qtypes-e22-test.js`
- `reports/dev/2026-12-09-scholar-polish-2.md` (this file, new)

Screenshots went to `tests/screenshots/`, which git ignores. Scratch probes are in `%LOCALAPPDATA%\Temp\polish2-scratch`, not in the repo. No server is left running.
