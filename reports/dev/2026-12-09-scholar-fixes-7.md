# Scholarship fixes 7 (developer, 2026-12-09)

Branch `scholar-fixes-7` (worktree `.claude/worktrees/fixes7`), based on `origin/deploy-scholar-pyq-mr-6` @ 8dc68cb4. Static only: no SQL, no edge-function or template changes. Nothing is committed.

## What changed

### Task 1: no-age rule in parent.js (partly done; one part stopped, see below)
- **Removed: the parent's own birth-year row and Edit.** `parent.js` `birthHtml()` is deleted (it was at :359-371), along with its call in `accountHtml()`, the `birth-open` click handler (:456), the `birth` submit branch (:564-571) and the `minor-year` line in `errText` (:180), which only that form could raise. In its place is a comment above `accountHtml()` (now :358-360). This mirrors a7e0ad68: there is no control, and a stored year is changed through privacy@. The stored year isn't shown on the parent page at all, because the parent page has no account line like Settings' "born 1990". `backend.updateMyBirthYear` and the RPC are unchanged.
- **Removed: "Born YYYY · " on a child card.** `parent.js:263` now renders `Code <b class="parent-code">…</b>` only.
- **Not removed: the "My child is between 13 and 17 years old." box** (`parent.js:352`, its check at :497, and "For your children aged 13 to 17" at :344). I stopped here, as the brief allows. The reasons:
  - `add_family_child` requires `p_age_band = '13-17'` (`supabase/migrations/20261126000001_family_lock.sql:295`). It stores that value with `age_source = 'parent-attested'` on `child_profiles` and in `consent_records` (:314-323). The family function passes `age_band` through only when it is `"13-17"` (`supabase/functions/family/index.ts:198`). The page already sends `ageBand: "13-17"` unconditionally, so the RPC would still accept a child without the box.
  - But the stored record would then say "parent-attested" with no attestation behind it.
  - The versioned consent notice shown right above the box (`supabase/functions/_shared/templates.js:161-162`, notice 2026-12-a) says the parent is "confirming each time that the child is between 13 and 17". It also lists "that you confirmed they're 13 to 17" among the data collected.
  - privacy.html's child-profile and consent-record rows say the same.
  - Removing the box would make all three untrue. Fixing that needs a new notice version in the shared templates (an edge-function file) and either an SQL change to `age_source` or a decision that a different attestation counts. Both are out of scope here.
  - **Owner and compliance decision needed.** Option A: keep the box until May 2027, as an eligibility attestation rather than an age prompt. Option B: fold it into the consent sentence (still age wording). Option C: drop it, with a new notice version, new privacy wording and an `age_source` change (SQL plus templates).
- **The rest of the parent page:** no other age or birth-year prompt or display remains. Two things are left on purpose:
  - The identity note (`parent.js:221`, "confirm your identity and age (for example with DigiLocker)") is pinned verbatim by `tests/scholar-fixes3-test.js` as approved legal wording. The same sentence appears in `index.html:163` and the consent notice.
  - Stale comments in `account.js:2012` and `backend.js:1214-1216` still say the RPC "stays for the parent page". I left them so this release doesn't bump `account.js` and `backend.js` for a comment change. Worth a one-line follow-up.
- **privacy.html:63:** the birth-year row said "(on a parent account you can also change it on the parent page)". That was untrue after this change, so I removed it. It now reads "To correct your birth year, email privacy@examstdy.com. Your country can't be changed." Nothing else in privacy.html describes the removed controls. The "if you change your birth year, a record of each change" clause stays true for changes already recorded. Following a7e0ad68's precedent, I kept PRIVACY_UPDATED at 2026-12-09 (same day) and updated the pin in `tests/phase4c-unit-test.js`.

### Task 2: the past-papers table fits its wrapper (styles.css:5097-5102; the rules are at :5101-5102)
- `.pyq-table th[scope="col"]` now has `white-space: normal`. It is more specific than `.eh-table thead th`'s `nowrap`, and `overflow-wrap` stays normal, so words aren't split. `.pyq-col-sub` also gets `white-space: normal`.
- The subheader alone wasn't enough. After wrapping it, English at 1024 still overflowed by 150px because the nowrap paper name "PAPER 2 (THIRD LANGUAGE AND INTELLIGENCE TEST)" was 385px wide. Both now wrap.
- Measured, table width against wrapper width, for msse-4 and msse-7 in en and mr alike:

  | Width | Table / wrapper | Scroll inside wrapper | Page sideways scroll |
  |---|---|---|---|
  | 1024 | 637 / 637 | 0 | none |
  | 1280 | 893 / 893 | 0 | none |
  | 1366 | 979 / 979 | 0 | none |
  | 1440 | 1053 / 1053 | 0 | none |
  | 768 (info only) | 667 / 667 | 0 | none |

- The phone layout (≤600px) is unchanged: thead hidden, and each cell is labelled with its paper name.

### Task 3: stylesheet version (decided: bump them all)
- The five pages on `styles.css?v=60` weren't intentionally pinned. They simply weren't bumped after 2026-11-28.
- The service worker matches shell files with `ignoreSearch`, so SW users always get the cached current copy. A browser without the SW, though (a first visit straight to /privacy.html, or the emailed /auth/confirm/ link), can reuse an HTTP-cached `styles.css?v=60`. render.yaml sets no Cache-Control for styles.css, so heuristic caching applies. That copy predates the Marathi font, the language switch and later rules.
- Since this release changes styles.css anyway, every page now loads `styles.css?v=80`: index, admin, auth/confirm, checkout, confirm, privacy and trademarks. One URL also means one cached copy across the site. `sw.js` SHELL_VERSION goes from 136 to 137.

### Task 4: `home.pickSub` defined once (core/strings.js:178 removed)
- In an object literal the later key wins, so line 178 ("…You can change it later." / "परीक्षा निवडा, तिचे पान उघडेल. नंतर बदलता येईल.") was dead.
- The surviving entry is "Pick one to open its workspace." / "परीक्षा निवडा आणि तिचे पान उघडा.". That's what `core/workspace.js:296` shows today, and the test confirms the Marathi still resolves.
- `index.html:387` still has the old English as placeholder text. renderPicker always replaces it before the picker shows, so I left it alone.
- strings.js has 619 entries (i18n-test).

### Task 5: passage sets mixing levels (skipped; design below)
I skipped this. A correct fix is more than about 20 minutes, because the counts the titles use and the units the picker serves would disagree:
- `pickUnits` (`core/runner.js:328`) buckets a passage by its first question.
- The fix itself is one line: `bucketOf = u => u.some(q => BUCKET[levelOf(C, q)] === "hard") ? "hard" : (BUCKET[levelOf(C, u[0])] || "medium")`. A passage with any hard question counts as Hard, so a Medium set never holds a hard question. A Hard set can still hold a medium question from a hard passage, and it is never easy.
- But `servedDiff` / `taskServes` / the Difficulty list use `C.chapter[c].by`, which is built from the manifest's per-question counts (`core/runner.js:169-170`).
- Take a chapter whose only medium questions sit in passages that also have a hard question. With the one-line fix, `by.medium > 0` still offers and titles "Medium". pickUnits then finds no medium unit and falls back to hard: a new dishonest title.
- The honest version adds per-unit bucket counts to the manifest (`tools/build-content.js`: a `units` count per topic and level, using the same any-hard rule) and makes `servedDiff` / `taskServes` read them. That means a content rebuild of msse-4 and msse-7. It also needs tests that start a Medium and a Hard set on a mixed-passage chapter and assert no hard question in Medium, no easy anywhere, and titles matching levels.

## Tests

New: `tests/scholar-fixes7-test.js`, 53 checks.
- Node (11 checks):
  - parent.js has no birth-year row or Edit, and no "Born".
  - The 13-17 box and `ageBand` are still there (pinned on purpose).
  - privacy wording.
  - The `.pyq-table` header and subheader wrap.
  - Every page loads the same `styles.css?v=`.
  - SHELL_VERSION ≥ 137.
  - `home.pickSub` once, with its en and mr.
- Browser (42 checks): its own route-server build with family accounts on, port 5917.
  - msse-4 and msse-7 in en and mr at 1024, 1280, 1366 and 1440: the table fits its wrapper and the page doesn't scroll sideways. At 360 the table still stacks with its labels.
  - The parent page:
    - Your account has no birth-year row, Edit or picker, and doesn't show the stored year.
    - A child is still added.
    - A child with a stored code and birth year shows "Code K7M2-P9Q4" and no "Born".
    - No sideways scroll at 360.
  - No console errors.

Updated:
- `tests/age-unlock-test.js` section 4: the parent page now asserts there is no birth-year control and no age wording. The backend still refuses an under-18 year.
- `tests/phase4c-unit-test.js`: new PRIVACY_PIN sha256 `b9a4b5ae…`, date kept.

Results, on worktree files. Every suite ran through `%TEMP%\f3-scratch\wrap.js`, so BASE_URL was cleared and each suite built and served the worktree itself.

| Suite | Result |
|---|---|
| scholar-fixes7 (new) | **53 / 0** |
| age-unlock | 19 / 0 |
| phase4c-unit | 276 / 0 |
| scholarship-only | 523 / 0 |
| scholar-tables5 | 55 / 0 |
| scholar-pyq-mr6 | 28 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| family-pin-reset | 48 / 0 |
| p4c-final-parent | 6 / 6, **stale, not caused by this release** (see below) |

`node --check` passes on parent.js, core/strings.js, sw.js and the new test.

About p4c-final-parent: it fails in all three browsers at `tests/p4c-final-parent-test.js:501`, waiting for `[data-panel="parent-needed"] [data-go="parent-signup"]`. That is the old "a 15-year-old in India is sent to a parent" age-routing panel, which went away with one-step sign-up (2026-11-29). The test was last changed in 7ce221a9 on 2026-11-29. It fails before reaching any code this release touches, but I didn't run it on the base tree to confirm.

## For the tester
- **Parent page** (mock, family accounts on), 1280 and 360:
  - Your account has no "Birth year" line.
  - A child card made before the picker shows only "Code XXXX-XXXX".
  - Adding a child still works. The 13-17 box is still there, on purpose.
- **Past-papers table:** msse-4 and msse-7, English and Marathi, at 1024, 1280, 1366 and 1440. Nothing should scroll inside the table, and the column headers wrap onto two or three lines. Also check 360 (stacked) and the 1024 page-level sideways scroll from 6a107554 (it stays fixed).
- **privacy.html** loads `styles.css?v=80`, as do confirm, auth/confirm, checkout and trademarks. Check privacy.html line 63's wording.
- The SHELL 136 → 137 update prompt.

## Changed files (uncommitted)
- `parent.js`
- `privacy.html`
- `styles.css`
- `core/strings.js`
- `index.html` (styles v80, core/strings.js v14, parent.js v17)
- `admin.html`, `auth/confirm/index.html`, `checkout.html`, `confirm.html`, `trademarks/index.html` (styles v80)
- `sw.js` (SHELL_VERSION 137)
- `tests/scholar-fixes7-test.js` (new)
- `tests/age-unlock-test.js`
- `tests/phase4c-unit-test.js`
- `reports/dev/2026-12-09-scholar-fixes-7.md` (this file, new)

The i18n suite refreshed its screenshots in `tests/screenshots/`, which is gitignored. My one scratch probe is in `%TEMP%\fx7\`, outside the repo.
