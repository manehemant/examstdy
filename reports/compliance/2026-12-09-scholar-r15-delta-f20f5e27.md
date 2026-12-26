# Compliance: scholar-r15 delta 47553691..f20f5e27 (round 4, Marathi proofread)

**Verdict:** CLEAR

**Chain 14f824f4..f20f5e27:** clear to deploy. 14f824f4..47553691 was cleared earlier (2026-12-09 report on `scholar-r15-compliance2`); this delta adds nothing that changes that.

## Scope
`git diff 47553691 f20f5e27`, four files:
- `core/strings.js` lines 404-410: Marathi (`mr`) values only for `q.selectAll`, `q.selectAllLabel`, `q.selectedN`, `q.selectedOf2`, `q.selectedOver2`. English values unchanged.
- `index.html` line 19: `core/strings.js?v=22` to `?v=23`.
- `sw.js` line 32: `SHELL_VERSION` "152" to "153".
- `tests/scholar-r15-test.js` lines 288 and 293: expectations updated to the new Marathi.

## Findings
None.

Wording checks on the five new Marathi strings ("सर्व योग्य उत्तरे निवडा" = select all the correct answers; "निवडलेली उत्तरे: {n}" = answers selected: {n}; "२ पैकी {n}" = {n} of 2; "फक्त दोनच निवडा" = select only two):
- No "official" (अधिकृत) about ExamStdy: none.
- No guarantee of selection, rank or score: none.
- No downplaying or coverage caveats: none.
- No 18+ or age wording: none.
- No SAT/PSAT/College Board marks introduced; the SAT items stay English (test line 292, unchanged).

## External requests found
None new. The delta is static only: string values, two cache-busting version bumps and test expectations. No new script, `fetch`, beacon, pixel, font or CDN request; no change to the `sw.js` fetch logic, to data collection, consent or payments.

## Open questions for the owner or a lawyer
None.
