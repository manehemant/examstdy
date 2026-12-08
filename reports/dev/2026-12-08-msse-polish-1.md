# msse-polish-1: scholarship packs polish release (developer handover)

**Date:** 2026-12-08
**Branch / worktree:** `msse-polish-1`, `.claude/worktrees/msse-polish`, base 7e325c02. Nothing is committed: the operator commits.
**Not touched:** `content/`, `content/_pyq-keys/`, `ops/approvals/`, `supabase/migrations/`. No DB or function change.

## Per fix

### 1. Report-a-problem dialog in Marathi: done
- `core/report.js`: every word of the dialog now comes from `say(key, english)`, which uses `I18N.t` (the same route the link already took through `q.report`) when the page is Marathi and the question isn't SAT's. That covers the title, the Close button's name, the question, the five reasons, "Anything to add? (optional)", the character count, the privacy line, Cancel, Send, Close after sending, and all ten result messages. `send()` still returns the English message and code (admin and tests use them), and the dialog maps the code to the Marathi. The words are set again on each open, so a language switch is picked up. The dialog has `data-no-i18n`, so the page's translator never half-translates it. A SAT report stays English even on a Marathi page.
- `core/strings.js`: 22 `report.*` entries (`dom: false`). Their English is exactly report.js's, and the test checks that. Privacy line: "कृपया तुमचे नाव, ईमेल, फोन नंबर किंवा शाळा अशी कोणतीही वैयक्तिक माहिती लिहू नका." In English: "Please don't write any personal information, such as your name, email, phone number or school." The meaning is the same as the English line.

### 2. `pyq.exams[1].proposed`: done (both packs)
- `proposed` is never read by code. The only reader is the build that copies it into the published pack.js. `packs/msse/facts.md` describes it as an informational schema field, and `core/pyq.js` ignores it.
- msse-4's equivalent (PUP Class 5) also said `"proposed": true`.
- Both old-format exams are live. Their papers are in each pack's content manifest (`pyq.papers`: PSS Class 8 for msse-7, PUP Class 5 for msse-4), and practice and the full papers serve them (`tests/msse-practice-test.js` asserts that old-format questions are served). So "proposed" was wrong in both packs. I removed it and rewrote the stale "owner decision" note without naming years, because the manifest is the source for which years are listed. Then I ran `node tools/build-packs.js`, which rewrote only `packs/msse-4/pack.js`, `packs/msse-7/pack.js` and `packs/registry.js` (new hashes in the msse script URLs). No other pack.json field changed.

### 3. Settings "born …" line: done (translated). Read the note below.
- The line is `acct.meta`: "Signed in with email · India · born 1990" (account.js renderAccount). It displays a birth year already stored on the account. It doesn't prompt for anything. New entry `acct.born` "born {n}" → "जन्मवर्ष {n}". The page's translator handles the " · " parts.
- **For the owner:** the box just below it in Settings (`#acctBirth`: "Birth year: 1990 [Edit]", a year picker, and the error "If your birth year is wrong and you're under 18, email privacy@…") is a birth-year edit control with 18+ wording. It shows only for adult accounts that already have a stored birth year. I didn't translate it or change it. It may conflict with the "no age prompts / no 18+ wording until May 2027" rule. The parked parent sign-up panel (`index.html` parent-signup: "Your birth year", "I'm 18 or older") can't be reached while minor accounts are off. Both are product decisions.

### 4. Marathi month names: done
- This PC's node (v24.15.0, ICU 78.2) formats mr-IN correctly: जानेवारी … डिसेंबर, and "६ डिसेंबर, २०२६" with Devanagari digits. So I used `Intl.DateTimeFormat("mr-IN")`, as `core/mock.js` dayText already does.
- `core/workspace.js` checkedText: the exam pattern's "checked 2026-12-06" now shows "तपासले: ६ डिसेंबर, २०२६" in Marathi. English is unchanged.
- `account.js` syncedText: "Progress synced <date>." after a day or more now shows "प्रगती ७ डिसेंबर, २०२६ रोजी सिंक झाली." in Marathi. It used to fall back to the browser's numeric date inside an English sentence. New entry `acct.syncedOn` (`dom: false`). English is unchanged.
- Already correct, not changed: mock history dates (mock.js) and chart dates (`dashboard.locale` "mr-IN"). The chart uses mr-IN on **English** pages too, so a tester will see Marathi dates in the English chart. That was true before this release.

### 5. Plan set task promising 10: done
- `core/runner.js`: a pack's chapters now also count servable questions per set difficulty (`by`). `taskServes(C, t)` copies startTask/pickUnits: one difficulty takes only that difficulty's questions when there are any, otherwise any of them, and never more than the length. `taskLabel` rewrites coach.js's "<length>-question …" with the true count. After the set starts, `noteServed` stores the count actually served on today's plan, so the line stays true, including when a passage set runs one over. The Marathi follows through `plan.setMedium/Hard/Mixed` ("{label}: N प्रश्नांचा संच, …"). No new wording.
- Real case from the test: msse-4 "Numerical information" (Paper 2) has 2 servable questions, 1 medium and 1 hard. A medium task on it serves 1, and the line now says "1-question …" / "१ प्रश्नांचा संच".
- Also in runner.js: the used-up chapter note said "More questions are on the way", which breaks the owner copy rules. I removed it and added Marathi for both used-up notes (`q.usedUpAll`, `q.usedUp`).

### Versions
`SHELL_VERSION` 127 → 128. `index.html`: strings.js v7, registry.js v19, workspace.js v37, runner.js v32, report.js v6, account.js v48. `admin.html`: registry.js v19, report.js v6.

## Tests added
`tests/msse-polish-test.js` (33 checks. Node half: `node tests/msse-polish-test.js node`. Browser: route-server build on port MSSE_POLISH_PORT, default 5702). It covers all five fixes plus the used-up note: the report dialog in mr and en, sending, a SAT report staying English, fitting at 360 px, the pattern date in mr and en, and a thin-chapter plan task's line and served count in en and mr. Screenshots: `tests/screenshots/msse-polish-report-{mr-360,mr-1280,en-1280}.png` (not committed).

## Suites run (worktree)
| Suite | Result |
|---|---|
| msse-polish-test (new) | 33 passed, 0 failed |
| i18n-test | 63 passed, 0 failed |
| practice-marathi-test | 151 passed, 0 failed |
| msse-test | 121 passed, 0 failed |
| msse-practice-test | 30 passed, 0 failed |
| age-unlock-test (own server :5711) | 22 passed, 0 failed |
| pwa-test (own server :5711) | 38 passed, 0 failed |
| ops-test | 12 passed, 1 failed: `redirects/insights/index.html` links admin.html. Same failure on the main checkout; the file isn't touched here. |
| exam-routing-test | 151 passed, 11 failed: the known PC backslash-path failures |
| pack-test / loader-test / dashboard-pack-test | 33 / 7 / 3 failed. The same failures appear on the main checkout (comparisons against old git refs on this PC); none involve the files changed here |
| settings-test (own server :5711) | stops at `.mb-topic[data-bank-topic="geometry"]` (SAT mistake bank). Same on :5500; unrelated |

`node --check` passes on every changed script. `node tools/build-packs.js --check` reports everything up to date.

## Changed files
- `core/report.js`, `core/strings.js`, `core/runner.js`, `core/workspace.js`, `account.js`
- `packs/msse-4/pack.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.json`, `packs/msse-7/pack.js`, `packs/registry.js` (the .js files rebuilt by tools/build-packs.js)
- `index.html`, `admin.html`, `sw.js`
- `tests/msse-polish-test.js` (new), `reports/dev/2026-12-08-msse-polish-1.md` (this file)

## For the tester (Chrome, Marathi and English, 360 and 1280 px)
- Report dialog on msse-4 and msse-7 practice and mock review, in both languages. In Marathi, check the send confirmation, the rate-limit message after 3 reports on one question, and the Close label. Check that the dialog follows a language switch made between two opens.
- The exam page's pattern card source line: the Marathi date.
- Today's plan on a thin chapter: the count in the line, before and after starting the set. Known wording gap: with exactly one question, the Marathi reads "१ प्रश्नांचा संच" (plural ending). The fix needs a change to the existing plan.set* Marathi, which I left alone.
- Settings › Account in Marathi with an account that has a stored birth year: "जन्मवर्ष …". See the note under fix 3 about the Birth year box.
- Unrelated, found while reading: `core/strings.js` defines `"set.medium"` twice (lines for "{label} · Medium" and Settings' "Medium"). The second wins. Set titles still translate through the " · " fallback, but the first entry does nothing.
