# Compliance review: content-release-1 at 9350b10 (vs production 0ac562f)

**Verdict: GO (CLEAR)** for exact commit 9350b10.

**Scope:** `git diff 0ac562f 9350b10`: new SAT Math (math-new/), Reading (reading-fill/) and Writing (build-writing-*.js) items and data/v4 chunks; retirements, relabels and data/legacy/renames.json; coach.js hints and wrong-choice notes; packs/sat/pack.js topic changes (Linear Functions, "Foundations (warm-up, not scored)"); script.js hidden topics and the "retired" value in satprep:weak-levels; core/variety.js; index.html, admin.html and sw.js version bumps. Item provenance relies on the content reports already filed (reports/content/2026-11-2*); not re-audited here.

**Findings:** no real legal problems.
- Trademarks (https://privacy.collegeboard.org/copyright-trademark/guidelines): no SAT, PSAT, NMSQT, College Board or Bluebook in any data/v4 item text (0 matches), in the new coach.js strings or in the new pack topic names and tips. The only uses are in source comments, which users never see. The pack catalogue description is unchanged.
- Claims (FTC): the new text is maths and grammar hints only, with no score, improvement or "official" claims.
- Privacy (privacy.html:68 at 9350b10): it says satprep:weak-levels stays in the browser only, is never sent and is cleared on sign-out or deletion (account.js:1736/1764/2153). The value "retired" is a status for a question ID, not data about the child, so the notice stays accurate. Optional wording if wanted: "their level, or that the question was retired". Not required.
- External requests: none added. The only new fetch is same-origin `data/legacy/renames.json`. sw.js changes only its version strings.

**External requests found (new):** none.

**Open questions:** none.
