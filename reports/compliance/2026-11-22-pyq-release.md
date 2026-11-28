# Compliance review: pyq-release 9d56ad2 (vs origin/production 4b2634d)

**Verdict: NO GO (BLOCK) for 9d56ad2.** One line to fix. Re-review should take a few minutes.

**Scope:** `git diff 4b2634d 9d56ad2`: core/pyq.js (new), core/qtypes.js, mock.js, runner.js, loader.js, exam-packs.js, scoring.js, workspace.js, index.html, sw.js, render.yaml, styles.css, packs/upsc-pre and packs/mpsc-pre (pack.json pyq blocks), 4,073 live PYQ items in content/, and 58 new figure PNGs. Reproducing the papers is approved by the owner, so this review does not revisit it.

## Finding 1: disputed-key note says "official key" when no official key exists (BLOCK)
- **Rule:** the owner's hard limit on "official", and the brief's check "disputed-key notes don't misstate what the official key was". A literally false statement that credits our own answer to the exam body.
- **Where:** core/pyq.js:328 `disputeHtml` always adds " Marked here by the official key." This happens for 27 disputed items whose key is our own solution (`key_source: "solved"`, MPSC Prelims 2017 and 2018: 14 + 13), e.g. gs:4cvt6p66ue, csat:azf53uyn4t, ca:8fdwche1q4. The shipped note reads: "Our solved key: option 4 ... (no MPSC final key). ... Marked here by the official key." It contradicts itself and tells students MPSC issued a key that it did not.
- **Minor, same line:** UPSC 2026 gs:2ni1v97mwi uses the provisional key. Its note already says so, but the added sentence then calls it "the official key".
- **Fix:** base the sentence on `q._pyq.keySource`: `solved` gives "Marked here by our solved key."; `official-provisional` gives "Marked here by UPSC's provisional key."; otherwise keep the current sentence. Also fix the comment at core/pyq.js:322.

## Checks that passed
- **Affiliation and "official":** no claim of affiliation or endorsement, and no "official ExamStdy" wording, in code, pack copy or item text. In explanations, "official key/answer" always means the exam body's key and appears only in officially keyed years. No item marked `solved` uses it.
- **Emblems:** the figures are local question diagrams (content-dist/*/img). No emblem or logo was added.
- **Source labels:** every PYQ stem shows "{exam} {year}, {paper}, Q{n}" (core/qtypes.js pyqHtml and core/pyq.js labelFor), e.g. "UPSC Prelims 2019, GS Paper I, Q34". Years keyed with our own solutions are labelled as such in yearNotes (UPSC 2016, MPSC 2017 and 2018).
- **Weights:** core/exam-packs.js labels them "our count of the past papers on this site", never "official".
- **New copy:** pack intros, notes, the hint line, "dropped by the examiner" and "As of {year}: the answer may have changed since". Nothing is false, and there are no score, rank or selection claims.
- **Privacy:** privacy.html is unchanged. PYQ history is stored like a mock's (local or sync). No new data fields.
- **External requests:** none added. The figures load from the same origin, and no new script, fetch or CDN appears in core, index.html or sw.js. `source_url` (mpsc.gov.in, upsc.gov.in) stays in provenance and is never shipped to the client.

## Open questions
None.

## Re-review: a6726ab (one commit on 9d56ad2), 2026-11-22
**GO for a6726ab.** The diff is only core/pyq.js `markedBy`/`disputeHtml` (sentence now follows `q._pyq.keySource`: "our solved key" / "<examiner>'s provisional key" / "the official key"; comment fixed), the pyq-test check, pyq.js?v=4 and SHELL_VERSION 96; Finding 1 is resolved and no new copy, claim or external request was added.

## Delta: c020d16 (one commit on a6726ab), 2026-11-22
**GO for c020d16.** Copy-only: card counts now split "dropped by MPSC/UPSC" from "left out by us", the MPSC note explains both, and the intros say which years use our own solutions (UPSC 2016, MPSC 2017–2018) and that UPSC 2026 uses the provisional key; this is accurate and makes the source clearer, with no "official", guarantee or new external request (the code changes are only tests, core/pyq.js v5 and SHELL_VERSION 97).
