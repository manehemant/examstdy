Verdict: CLEAR

# Compliance delta: scholar-r13 round 2 (373f610a..dd07511f)

- **Date:** 2026-12-09
- **Scope:** the Marathi `q.moreLink` string (`core/strings.js:335`), the matching test (`tests/scholar-r13-test.js:221`), the dev report (`reports/dev/2026-12-09-scholar-r13.md`) and the proofread report (`reports/content/2026-12-09-scholar-r13-marathi-proofread.md`).
- **Method:** Bash was not available in this session, so I could not run `git diff 373f610a dd07511f`. Instead I checked the current file contents at the worktree HEAD (which contains dd07511f) against the change described in the brief and the proofread report. The old string no longer appears anywhere in code or tests.

## Ruling against the owner rules

| Rule | Result |
|---|---|
| No "official" | Pass. The new string "{exam} च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →" ("practise more of the {exam} past papers") has no word for official (अधिकृत/शासकीय). |
| No guaranteed selection, rank or score | Pass. No promise or outcome claim. |
| No downplaying | Pass. "आणखी" (more) modifies "सराव" (practice). It is not "more being added" or partial-coverage wording. |
| No age or disclaimer wording | Pass. None added. |
| Past papers labelled | Unchanged from round 1. The button links to past papers, and year and paper labels stay where they were. |
| College Board/ETS marks | Not touched. No SAT/PSAT marks in this delta. |

The English string is unchanged. The Marathi now matches it more closely and removes the reading "papers from even further back", which the old wording allowed.

## Findings

1. **Note: stale string in the dev report.** `reports/dev/2026-12-09-scholar-r13.md:21` still quotes the old Marathi wording. This is internal only and not user-facing, so it is not a compliance issue. The developer can refresh the line when convenient.

## External requests

None added. This delta only changes a string, a test and two reports.

## Open questions

None.
