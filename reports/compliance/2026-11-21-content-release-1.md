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

---

# Delta review: 9350b10 to 939138c (2026-11-22)

**Verdict: GO (CLEAR)** for exact commit 939138c.

**Scope:** `git diff 9350b10 939138c`, excluding tests. Release-only commits ce91e54, faf1981 and 939138c (script.js weak-spot levels, account.js early-tap replay, version bumps in index.html, admin.html, checkout.html, parent.js and core/plans.js). The merges of production e0a8c4c and 4b2634d are already live; after them, the only non-content files that differ from origin/production are index.html, script.js, sw.js, parent.js, packs/registry.js and packs/sat/*, all covered above or in the 9350b10 review.

**Findings:** no real legal problems.
- Privacy (privacy.html:68, unchanged): satprep:weak-levels is still written only to localStorage and never sent (no new fetch, beacon or upload touches it), and it is still cleared on sign-out and deletion. The new `_v` field is the content data hash (sw.js DATA_VERSION, for example "fb6a01019947"), the same for every user, so it says nothing about the student. The notice's phrase "holding only those questions' IDs and their level" leaves out this hash and the "retired" status, but neither is personal data, so the notice stays materially accurate. Optional wording if wanted: "...their level (or that the question was retired) and the content version". Not required.
- account.js early-tap replay: it holds a click on a practice card while scripts load and replays it. Nothing is stored or sent.
- Trademarks and claims: one new user-facing string ("Couldn't open these weak spots / Check your connection and try again; they're kept until then."). It contains no marks and no claims.

**External requests found (new):** none.

**Open questions:** none.

# Delta review: 939138c to 39e19c9 (2026-11-22)

**Verdict: GO (CLEAR)** for exact commit 39e19c9. Checked with `git diff 939138c..39e19c9` and `git show --remerge-diff 39e19c9`. It is a merge of 939138c and origin/production c020d16 (the past papers, already approved and live). The conflict resolution touches only cache-buster numbers (index.html, admin.html, checkout.html, parent.js, core/plans.js, sw.js SHELL_VERSION 98). The only lines that differ from both parents are the generated pack hashes in packs/registry.js and this branch's already-reviewed `unscored` line in core/exam-packs.js. There are no new external requests, no new user-facing copy and no new marks or claims.
