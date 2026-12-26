**Verdict: FAIL for 9be9b511.** Two suites now fail that pass on production: i18n-test (62/1) and scholar-fixes7 (52/1). In both cases the parent page itself works; an old check hasn't caught up with the change. Both fixes are one line each. In the browser the parent page works in Marathi and English, English is unchanged, and the header wraps cleanly on phones.

(Recorded verbatim by the operator from satprep-tester's returned report; the tester's rules forbid it to write report files.)

# Test report: scholar-parent-mr-9 (release candidate 9be9b511)

- Tester run 2026-12-09. Worktree `.claude/worktrees/pmr-test` (branch `scholar-parent-mr-9-test`, HEAD 9be9b511d137, clean before and after).
- Code delta: e9ccef0a..9be9b511 (14 files: parent.js, core/strings.js, styles.css, sw.js, versions on 7 HTML pages, tests).
- Production for comparison: e9ccef0a, exported with `git archive` to `%TEMP%\pmr-test-scratch\prod`.
- Every suite was run through `%TEMP%\f3-scratch\wrap.js <tree> <suite>`. Logs are in `%TEMP%\pmr-test-scratch\logs-rc\` and `logs-prod\`.

## Suite counts

| Suite | 9be9b511 | e9ccef0a (production) | Note |
|---|---|---|---|
| scholar-parent-mr9-test | 25 / 0 | n/a (new) | |
| i18n-test | **62 / 1** | 63 / 0 | **new failure (F1)** |
| scholar-fixes7-test | **52 / 1** | 53 / 0 | **new failure (F2)** |
| p4c-final-parent-test | 348 / 0 | 348 / 0 (previous release) | Run with `--env CSP_PORT=5532`: port 5530 was held by something outside my runs. |
| phase4c-unit-test | 276 / 0 | | |
| scholar-release8-test | 42 / 0 | | |
| scholar-fixes3-test | 102 / 0 | | |
| onboarding-test | 199 / 0 | | |
| family-pin-reset-test | 48 / 0 | | |
| pwa-test | 38 / 0 | | sw.js SHELL_VERSION 140 |
| scholarship-only-test | 523 / 0 | | covers /msse-4/, /msse-7/, home |
| scholar-lows4-test | 40 / 0 | | |
| msse-test | 121 / 0 | | |
| settings-test | crashes after a few checks | crashes the same way | Already broken on production: it looks for `.mb-topic[data-bank-topic="geometry"]`, a SAT mistake-bank element. Not caused by this release. |

`node --check` passes on parent.js, core/strings.js, sw.js, tests/i18n-test.js and tests/scholar-parent-mr9-test.js.

## Findings

### F1 (major: the suite fails): i18n-test's banned-word check catches the new `ph.err.busy`
- **Steps:** `node %TEMP%/f3-scratch/wrap.js <worktree> i18n-test.js`
- **Actual:** `FAIL no "easy", "adult", "18+" or coverage-downplaying words in any language ["ph.err.busy.en: This child is still being added. Check your children in a moment."]`
- **Why:** The check's pattern `/being added/` is meant to catch "more questions are being added". This sentence is about a child's sign-up still being processed, so it isn't a copy-rule breach. The string only shows in the hidden add-child flow. It never failed before because the English lived only in parent.js; it is now in strings.js, where the check reads.
- **Expected:** the suite passes. Extend the narrow exemption to this key, or reword (the add-child form isn't visible).
- **Production:** 63/0.

### F2 (major: the suite fails): scholar-fixes7 pins the old English literal
- **Actual:** `FAIL task 1: a child card shows its Code and no "Born <year>"`.
- **Why:** The test looks for the exact text `<span class="ph-kid-meta">Code <b class="parent-code">${esc(k.code)}</b></span>` in parent.js. That text is now `${T("ph.code")} <b …>`. The page itself is fine: it still shows "Code …" in English and "कोड …" in Marathi, with no "Born".
- **Expected:** update the test to accept `${T("ph.code")}`.
- **Production:** 53/0.

### F3 (minor): English "PM" in the Marathi lock line
- **Steps:** A child locked after wrong PINs, page in Marathi.
- **Actual:** `खूप वेळा चुकीचा पिन टाकल्यामुळे ०१:२७ PM पर्यंत बंद आहे. …`
- **Why:** Chrome's built-in Marathi time format writes "PM". Node gives the same: `toLocaleTimeString('mr-IN',{hour:'2-digit',minute:'2-digit'})` returns `०१:११ PM`.
- **Expected:** no English other than names, email and brand. A 24-hour clock (`hour12: false`, which gives `१३:११`) would fix it.
- **Evidence:** `%TEMP%\pmr-test-scratch\shots\mr-locked-card-360.png`

### F4 (minor): typed PINs are cleared when the language is switched
- Open Reset PIN (or Change parent PIN), type both PINs, press English or मराठी in the header: the form stays open but every PIN box comes back empty. Text in Rename, ticks in Exams and the confirm boxes in Remove and Delete all survive.
- **Why:** The page deliberately skips password boxes when it restores a form after a redraw (pre-existing rule; the language switch is a new trigger). Doesn't block.
- **Evidence:** `%TEMP%\pmr-test-scratch\shots\mr-to-en-ppin-open-360.png`, `en-to-mr-ppin-open-360.png`

### F5 (low): an error under a form disappears on a language switch
- Enter a wrong current parent PIN; "हा पालक पिन बरोबर नाही." appears. Switch to English: the form is redrawn and the error is gone.

### F6 (low, already like this on production): the read-only view's table on a phone
- At 360px the 7-day table is stacked into rows. Only "Questions:" / "प्रश्न:" has a label; percent, minutes and the ✓ have none. The caption "Chapters, weakest first" is squeezed. Same on production.
- **Evidence:** `shots\mr-view-360.png`, `shots\en-view-360.png`

## Browser checks that passed (Chrome)
- **Header wrap:** Marathi and English, 0 and 2 children, at 360, 390, 430 and 1366. No sideways scroll, nothing overlapping or cut off. At 360 in Marathi with 2 children the header takes three tidy rows.
- **Each action at 360:** View as, Rename, Reset PIN, Exams, Remove, report-email select, Change parent PIN, Download my data and Delete confirmation all fit. In Marathi no English is left except names, email, brand, exam names with no Marathi title, and F3.
- **Marathi content:** Devanagari digits and dates, Marathi day labels, singular/plural forms.
- **Language switch:** Rename, Exams, Remove, Delete keep their values; redrawn page matches a page opened in that language; saved notes switch language; read-only view switches; language survives reload.
- **Edge cases:** double-click "Set PIN" makes one backend call; Download my data leaves the page intact; no console errors, page errors or failed requests.
- **English unchanged:** the dev's 22-step comparison passes; the tester's own comparison on 5 further states (2 children with progress and a locked child; wrong current parent PIN; phone number as name; over-long name; read-only view with chapters) gave byte-identical HTML against e9ccef0a.
- **Other screens:** scholarship-only 523/0, msse 121/0, onboarding 199/0, scholar-fixes3 102/0, pwa 38/0. styles.css v81 on every page.

## Out of scope (none blocks)
- The "Who's practising?" picker screen is still English. Best fixed next release.
- The parent footer is English and still carries the College Board/PSAT notice; the Exams form still lists SAT, so the notice is arguably justified there. Product/compliance look.
- The Exams form lists SAT, JEE and NEET in English (already on production): a parent can assign a non-scholarship exam on a scholarship-only site.
- The `ph.identity` "adult"/"प्रौढ" exemption is not an adults-only claim, in the tester's view.

## Not covered
Firefox and WebKit (beyond p4c-final-parent's own runs); real Supabase or a deployed site; plans switched on; Marathi wording; the full `run-suites.js`.

## Evidence
Screenshots: `C:\Users\anoop\AppData\Local\Temp\pmr-test-scratch\shots\`. Logs: `C:\Users\anoop\AppData\Local\Temp\pmr-test-scratch\logs-rc\` and `logs-prod\`.
