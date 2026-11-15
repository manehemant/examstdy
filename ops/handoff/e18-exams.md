# e18-exams (exam paths, picker, switcher): paused for the account switch, 2026-11-15

Branch: origin/e18-exams at 928fb3a. It is not merged to phase-4c and not deployed.

## Status
- **Built:** exam paths, the picker, the Settings switcher (FEATURES.examSwitcher, on in demo), compact coming-soon workspaces, lazy KaTeX, activeExam in xp.pf.enrol. The routing test passes 106/106 and the golden master passes 33/33 at /sat/.
- **Compliance:** BLOCK. Report: reports/compliance/2026-11-15-e18-exams-release.md. No consent-version bump is needed.
- **Tester:** paused. The partial report is at reports/testing/2026-11-15-e18-exams-release.md if it was written.

## Do next, in this order
0. **Check for possible data loss first** (tester bug 2, reports/testing/2026-11-15-e18-exams-release.md). Loading / with a full SAT profile removed sat-prep-history, emptied sat-prep-mistakes and padded score days. It may be caused by the tester's made-up data shapes. Confirm with a real captured profile on 928fb3a versus phase-4c, and block the release if the branch causes it. Also fix tester bug 1: openExam() leaves focus on body. Resume the remaining checks with tests/e18-exams-release-probe.js.
1. **F1:** no public URL path containing sat, gre or nmsqt (College Board and ETS bar marks in web addresses). The SAT and GRE workspaces open at the root through activeExam. Add no /sat or /gre redirects. Add a test that no route contains those strings.
2. **F2:** change the syllabus "Most weight" label to "Largest share of the syllabus", with the note "% = the chapter's share of the official syllabus topics (our count), not how many questions it gets in the paper". Drop or label GRE's even splits.
3. **F3:** JEE Advanced's pattern needs its year (put the ja26-p1/p2 sources first and show the variant name, with a "changes every year" note). Label UPSC's default variant "2026 pattern".
4. **Before the site is promoted:**
   - **F4:** the MPSC exam's official name; UPSC/MPSC "200 counted + 200 qualifying"; MPSC negative mark −0.625; GRE "scaled 130-170"; NEET's 2027 CBT note.
   - **F5:** source links and conducting body for MPSC, UPSC and GRE.
   - **F6:** no sample chart on packs without practice, and the screen-reader text says "sample" for SAT.
   - **F7:** the privacy.html row says "the SAT® Suite", and fill in the date.
   - **F9:** add a "soon" status; "hidden" packs stay off the picker; test it.
   - **F10:** the GRE pack notice gets ®; prefer "PSAT™ and SAT® practice" as the heading; extend C2 to JEE, NEET, UPSC and MPSC; add tests for path names, source links and hidden packs.
   - **F12:** strip internal fields (counsel notes, .claude paths) from the published pack.js.
   - **F13:** keep DEMO_MODE true when merging to production.
5. Re-test (tester), re-check (compliance), merge to phase-4c, deploy.

## Owner questions (from compliance)
- Do the College Board and ETS rules cover /sat/ and /gre/ in URL paths? Fix 1 avoids the question.
- Is practice planned for every "coming soon" exam? MPSC has no Maharashtra GS or current-affairs bank yet.
- Will the owner commit never to use the exam choice for marketing?
- Which DPDP verifiable-parental-consent method will be used for Indian under-18s? This must be settled before accounts open in India.

Then continue with e25-practice (ops/handoff/e25-practice.md), rebased on the fixed e18-exams.
