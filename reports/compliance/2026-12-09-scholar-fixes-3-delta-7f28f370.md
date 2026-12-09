# Compliance review: scholar-fixes-3 (backlog 0d), delta cb44f9f8..7f28f370

**Verdict: PASS** for the exact delta cb44f9f8..7f28f370 (branch `scholar-fixes-3`). Nothing blocks. Six notes, and none of them needs a code change before release. On the reviewer's own scale this is CLEAR WITH NOTES.

- **Reviewer:** satprep-compliance-reviewer
- **Date:** 2026-12-09
- **Base:** production cb44f9f8 (scholar-polish-2, passed in `reports/compliance/2026-12-09-scholar-polish-2-delta-a7e0ad68.md`)
- **Rules applied:** the ExamStdy owner rules of 2026-11-21: lean compliance, no disclaimers, no downplaying, never "official" about ExamStdy, no promises of scores, ranks or selection (CCPA coaching-ad guidelines 2024), no age prompts, founder anonymous. Also DPDP notice accuracy and the College Board, ETS and GRE mark rules.

This review points out compliance risks. It is not legal advice.

## Scope
- I read `git diff cb44f9f8 7f28f370` for the shipped files: `core/runner.js`, `core/report.js`, `core/strings.js`, `core/workspace.js`, `parent.js`, `index.html`, `admin.html` and `sw.js`. I read the tests (`tests/scholar-fixes3-test.js`, `msse-polish-test.js`, `msse-polish2-test.js`) and the reports (`reports/dev/2026-12-09-scholar-fixes-3.md` rounds 1 to 3, and the scholar-polish-2 production report) only to understand intent.
- To check the remaining claims, I also read these files at 7f28f370: `core/workspace.js` `weightKind`/`weightText`/`weightNotes` (lines 976-1019) and the pattern source line (lines 948-960), `core/report.js` `open()`/`labels()` (lines 235-269), `privacy.html:119`, `packs/msse/facts.md` (sources and syllabus weightage) and the `estimated: false` chapters in the msse-4, msse-7, gre, upsc-pre and mpsc-pre pack.json files.
- The delta does not change `privacy.html`, `consent.js`, `brand.js`, `supabase/`, `config.js`, the pack data or the question data.

## Focus checks

### 1. Removed lines: no legal need to keep either one
- **"Confirm with the official notice before the exam." / "परीक्षेपूर्वी अधिकृत सूचनेशी पडताळून पाहा."** (`core/workspace.js:960`, `core/strings.js` `pt.checked`). This was a precaution. No law, platform policy or trademark owner's rule requires it. The CCPA coaching guidelines ban false or misleading claims; they don't require a "verify elsewhere" line. Without it, the pattern line still says who runs the exam ("by <body>"), links its source and gives the date it was checked. That is the factual basis a reader needs. The real duty is that the pattern stays true (see N2).
- **"“Official” shares are as the conducting body describes them."** (`weightNotes`, `pt.officialNote`). This was explanatory only. The label it explained is accurate on its own terms (next point), so removing the footnote creates no false statement. No replacement is needed.
- **"(official)" share labels** (`weightText`, `pt.aboutOfficial`, "about N% (official)" / "सुमारे N% (अधिकृत)"). They appear only when a chapter has `estimated: false` and no past-paper count method:
  - msse-4 and msse-7: MSCE publishes the unit weightage (भारांश) in its 2025-11-04 syllabus PDFs (`packs/msse/facts.md:10, 138-140`, source `msce-syllabus-2025-11`). The claim is accurate.
  - GRE Reading Comprehension: the ETS statement that it is about half of Verbal (`gre-v-ets-half`). The claim is accurate.
  - On each page the label describes the chapter's weight, and the conducting body is named right above it with its source link. Nothing says or implies that ExamStdy is official. The label falls within the owner rule (no "official" about ExamStdy).

### 2. parent.js identity note: accurate and adequate
- New text (`parent.js:221`): "Indian law will ask us to confirm that a child's parent or guardian is an identifiable adult. Before May 2027 we'll ask you to confirm your identity and age (for example with DigiLocker); without it your children's profiles are paused and later deleted."
- The verbs are still future ("will ask", "we'll ask"), so dropping "Coming soon:" doesn't make the note claim that a check happens today. It matches `privacy.html:119` (DPDP Rules from 13 May 2027; pause by 31 March 2027; delete after 30 April 2027 with at least 14 days' email notice) and the sign-up line at `index.html:163`.
- This note is a reminder on the parent page. It is not the DPDP notice itself. The notice is `privacy.html` together with the parental consent notice (version `2026-12-a`), and this delta changes neither, so no re-consent is triggered.
- **privacy.html "Identity check coming." row:** I recommend leaving it unchanged. It is a true statement about a future step, and it is not the downplaying the owner rule bans (it describes a legal step, not product coverage). Editing it would only be for consistency, and it would mean a `PRIVACY_UPDATED` bump in the same release. That cost isn't worth it. If the owner wants the two to match anyway, use the heading "Identity check" and bump `PRIVACY_UPDATED` to the go-live date.

### 3. Practice level labels: no misleading claims
- `servedDiff`/`taskDiff` make the plan line, the plan set title and the Choose chapter set title name the level actually served. The picker hides and disables levels a chapter lacks. This removes a small inaccuracy that production has (a "medium" set serving hard). Easy is never offered or served on these packs.
- The level names are ExamStdy's own difficulty buckets. They make no claim about MSCE's difficulty mix and promise no score, rank or selection.
- One gap remains from before (see N4).

### 4. Report dialog: hiding the privacy line after sending is acceptable
- The privacy line ("Please don't include personal information…") tells the user what not to type in the comment box. It shows for as long as the box can be typed in. After a successful (or rate-limited) send, the box is disabled and hidden, Send is gone, and nothing more is collected, so the line has no further job. It is not a notice the law requires to stay on screen. `open()` brings both back on the next open (`core/report.js:267-268`).
- In a child's practice both were already hidden (reason only, no free text), and that is unchanged.

### 5. General owner rules: met
- The diff adds no "official" claim about ExamStdy; the only additions with that word are code comments.
- No score, rank or selection promise.
- No downplaying wording: "Coming soon" is removed and nothing like it is added.
- No age or birth-year prompt is added. The `acct.born` change only adds a no-break space to a read-only display of a year already stored.
- No personal or founder name.
- The Marathi leave confirm uses existing `q.leave`/`q.leaveDone` strings. They are neutral wording.

### 6. Trademarks: none in changed copy
- No added line uses a SAT, PSAT, College Board, ETS or GRE mark. The GRE weight label shows the same "(official)" text as before, and that page's footnote is not touched.

## Findings

Nothing blocks.

- **N1 (note): "(official)" now explains itself through the data alone.** With the footnote gone, the label is right only if `estimated: false` is kept for weights the conducting body publishes. Today that holds for msse-4/7 (MSCE भारांश) and GRE RC (ETS). If a pack author ever sets `estimated: false` on a weight ExamStdy worked out itself, the page would wrongly call it official. Fix if wanted: a validator check that every `estimated: false` chapter has a method tied to a conducting-body source. Not needed for this release. Source: CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024 (https://consumeraffairs.nic.in).
- **N2 (note): the pattern line has to stay true without the "confirm" line.** "checked <date>" is now the only signal of how current the line is. If MSCE (or another body) changes the pattern, the pack has to be updated and `verifiedOn` moved. Otherwise the line is literally false, and that is the case the lean rule still flags. No action now.
- **N3 (note): parent note and privacy.html.** Both are accurate and consistent. My recommendation is not to change `privacy.html:119` (see focus check 2). If the DPDP Rules date or the 31 March and 30 April 2027 steps change, change `parent.js:221`, `index.html:163` and `privacy.html:119` together in the same release.
- **N4 (note, carried over from the developer, outside this delta): passage-based sets.** On chapters that have both levels (for example FL Comprehension), a "Medium" set can include a hard question from the same passage, and a "Hard" set a medium one, because `pickUnits` buckets a passage by its first question. This is an in-app label, not an advertising claim, it never serves easy, and it is not a legal problem. It's a product-accuracy follow-up for the owner if they want it.
- **N5 (note): the report dialog's privacy line.** Hiding it after a send is acceptable (focus check 4). No action.
- **N6 (note): earlier conditions.** N1 of the a7e0ad68 review (the `PRIVACY_UPDATED` 2026-12-09 date) is closed, because scholar-polish-2 went live on 2026-12-09 and this delta does not touch `privacy.html`. N5 of that review ("Coming soon" on the parent page) is overtaken by the parent.js change and closed.

## External requests found
None new. The delta adds no external origin, script, font, pixel, beacon or `fetch`. Every `<script>` change is a same-origin `?v=` bump: strings.js v11, workspace.js v40, runner.js v33, report.js v7 (index and admin), parent.js v16. `sw.js` SHELL_VERSION is now 132. `scrollIntoView` and `window.confirm` run locally. The inventory is the same as in the 2026-12-08 report: Supabase (Mumbai) for auth, sync and first-party counts, and Desmos for the paused SAT/JEE practice only.

## Open questions for the owner
None blocking.
1. Optional: should `privacy.html:119` lose "coming" to match the parent page? I recommend not, because it would need a `PRIVACY_UPDATED` bump.
2. Optional: should passage sets be bucketed by all their questions (N4)?
