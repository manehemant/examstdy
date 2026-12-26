# Compliance review: msse-polish-1, 7e325c02..654bdb64

**Date:** 2026-12-08
**Verdict:** PASS (CLEAR WITH NOTES). Nothing blocks.
**Migration or function deploy needed:** No. Nothing under `supabase/` changed.

## Scope
One commit, 654bdb64, reviewed with `git diff 7e325c02 654bdb64`. Changed files: `account.js`, `admin.html`, `core/report.js`, `core/runner.js`, `core/strings.js`, `core/workspace.js`, `index.html`, `packs/msse-4/pack.json` and `pack.js`, `packs/msse-7/pack.json` and `pack.js`, `packs/registry.js`, `sw.js` (version only), `tests/msse-polish-test.js` and `reports/dev/2026-12-08-msse-polish-1.md`. I also read the unchanged Settings birth-year control in `account.js` (lines 1994-2041) for focus item 3.

## Checks

### 1. Report-a-problem dialog in Marathi (my N1 from 2026-12-08): resolved
- English (`core/report.js` PRIVACY, `core/strings.js` `report.privacy`): "Please don't include personal information, such as your name, email, phone number or school."
- Marathi: "कृपया तुमचे नाव, ईमेल, फोन नंबर किंवा शाळा अशी कोणतीही वैयक्तिक माहिती लिहू नका." This means "Please don't write any personal information such as your name, email, phone number or school." It names the same four examples. "कोणतीही" ("any") makes it slightly broader than the English, which is fine. The meaning and coverage match.
- The line is set on every open (`labels()`), and it is still linked to the textarea through `aria-describedby="reportPrivacy"`. The dialog sets `lang="mr"`. SAT reports stay in English.
- The other `report.*` Marathi strings are faithful. None of them claims anything. `report.msg.consent-required` keeps the parent-consent gate's meaning ("पालकांनी तुमच्या खात्याला संमती दिल्यानंतर…").

### 2. `"proposed": true` removed from the old-format past-paper exams: no untrue claim
- No runtime code reads `proposed` or the exam `note` (I searched `core/`, the root scripts and `tools/`). The only mention is in `packs/msse/facts.md`, which calls it an informational field. Removing it changes nothing a user sees.
- The rewritten `note` is internal. It is not rendered, and it says nothing about official status or coverage.
- The past-paper labels are unchanged. They still give exam, year, paper and question number (`pyq.label`: "{exam} {year}, {paper}, Q{n}"), as the owner's past-paper rule requires. Nothing in the delta adds "official" to a paper. The only "official" in touched code is the existing pattern-card line "Confirm with the official notice before the exam" / "अधिकृत सूचनेशी पडताळून पाहा". It points to the conducting body's notice and does not claim ExamStdy is official.
- `registry.js` changes only the script hashes. `coverage` (42 of 42) and the descriptions are unchanged.

### 3. Settings birth year: does not block this release (see note N1)
- The display line is now "born {n}" / "जन्मवर्ष {n}" ("birth year {n}"). It only shows a year already stored on the account and asks for nothing. That is fine.
- The edit control below it (`account.js:1996-2033`) did not change in this delta. It shows only for a non-child account whose stored year is already 18 or over, and the user has to press Edit before it asks for anything. No child can reach it. It is not a sign-up prompt, and the server enforces the same rule. Ruling: **not blocking**. It is copy that conflicts with the owner's rules, not a legal problem with a clear consequence. A follow-up is recommended (N1).

### 4. Copy rules on every changed string, both languages
- "More questions are on the way" is removed from `core/runner.js:454`. The new `q.usedUpAll` and `q.usedUp` strings, in English and Marathi, say only that questions will repeat and suggest another chapter. That is true and does not downplay.
- No changed string says "coming soon", "early practice", "X of Y so far" or "not covered yet". None promises a score, rank or selection, and none uses "official" about ExamStdy. No owner name appears, and the only contact is privacy@examstdy.com, in unchanged code.
- The date changes (`acct.syncedOn`, `checkedText`) are formatting only.

### 5. Plan tasks show the true served count: truthful
- `taskServes` caps the count at the task length and follows `pickUnits`. After the set starts, `noteServed` stores the count actually served. The line therefore states a real number (for example "1-question …") rather than the promised 10. That fixes what was a literally false line. A true count is not downplaying wording, and no "so far" or "more coming" text is added.
- Not a compliance issue: with n = 1 the Marathi reads "१ प्रश्नांचा संच" (plural ending). This is grammar only, and the developer has already flagged it.

## Findings
| # | Rule | Where | Risk | Suggested fix | Severity |
|---|---|---|---|---|---|
| N1 | Owner rules 2026-11-21: never ask for 18+ wording, and no age or birth-year prompts until May 2027 | `account.js:2020` (error copy "If your birth year is wrong and you're under 18, email privacy@examstdy.com"), the `#acctBirth` edit control (`account.js:1996-2033`) and the server's `minor-year` message | Owner-rule conflict only. It is pre-existing, shown only to adult accounts that already have a stored year, and children can't reach it. I found no legal consequence. | Follow-up release: preferably remove the Edit control (keep the read-only year, or drop it as well, see open question 1). Otherwise reword the error to neutral copy such as "To change your birth year, email privacy@examstdy.com." and give the server's `minor-year` message the same wording. | note |

## External requests found
None new. The only URL in the delta is `http://127.0.0.1` in the test file. `Intl.DateTimeFormat("mr-IN")` runs locally. `sw.js` changes only `SHELL_VERSION`. The inventory from the earlier reviews (latest: `2026-12-08-msse-platform-delta-ffbb8eb7.md`) is unchanged.

## Open questions for the owner or a lawyer
1. Birth years stored on existing accounts: is the year still needed for any purpose now that sign-up no longer asks for it? If not, consider deleting it, along with the Settings display and edit control. DPDP Act 2023 s.8(7) requires erasure once the purpose is no longer served. A lawyer should confirm whether keeping it for age-gating counts as a continuing purpose (source: https://www.meity.gov.in/data-protection-framework).
