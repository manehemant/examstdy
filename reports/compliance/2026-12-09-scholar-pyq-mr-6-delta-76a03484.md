# Compliance review: scholar-pyq-mr-6, delta d7b9212a..76a03484 (backlog 0g)

**Date:** 2026-12-09
**Verdict:** PASS
**Scope:** Static review of `core/pyq.js` (`metaText`, card meta line), `core/strings.js` (`pyq.meta*`, `pyq.dropped*`, `pyq.leftOut*`, `pyq.by*`), the version bumps in `index.html` (strings v13, pyq v16) and `sw.js` (SHELL 136), and `reports/dev/2026-12-09-scholar-pyq-mr-6.md`. Bash was denied in this session, so `git diff` was not run. I read the files at 76a03484 directly and used the developer report's file list as the changed-file list.

Applied: ExamStdy owner rules (2026-11-21), lean compliance.

## Wording check
- "{m} प्रश्न परीक्षा परिषदेने रद्द केला/केले" means "{m} question(s) cancelled by the Examination Council". MSCE is the Maharashtra State Council of Examination, so this is accurate for the UPS, PSS, PSE and PUP scholarship exams, and it matches the existing `msse.pub.*` naming.
- "आयोगाने रद्द केला/केले" for UPSC and MPSC means "cancelled by the commission". Both are commissions, so this is accurate.
- "{m} प्रश्न आम्ही वगळला/वगळले: एकही पर्याय बरोबर नाही किंवा छपाईतील चूक" means "{m} question(s) left out by us: no option correct or a misprint". This matches the English and keeps the two causes separate: the board's drops are not presented as ours, and ours are not presented as the board's.
- The English output is unchanged.
- No "official" or "अधिकृत" claim about ExamStdy. The existing "official key" text in `pyq.js` (lines 378, 451) refers to the examiner's answer key. It is unchanged and accurate.
- No implied affiliation: naming the conducting body as the one that dropped a question is factual attribution, not endorsement.
- No downplaying and no promises of score, rank or selection.
- Past-paper labelling (year and paper) is unchanged.

## Findings
None at BLOCK or fix-soon level.

- **Note (pre-existing, not in this delta):** `core/pyq.js:241-243` counts any shortfall that isn't an examiner drop as "ours", and the line then gives the reason "no correct option or a misprint". If a paper is ever short for some other reason (for example a question not yet entered), that reason would be literally false. The developer's test checks every flagged paper in msse-4, msse-7 and mpsc-pre, which suggests the reason is true today. No action is needed for this release.

## Trademarks
No GRE, SAT, College Board or ETS marks in the changed strings. UPSC, MPSC and MSCE are named only as the conducting bodies.

## External requests found
None added. `core/pyq.js`, `core/strings.js` and `sw.js` contain no URLs, and `pyq.js` has no `fetch`, beacon or pixel calls. According to the developer report, `index.html` changed only in its cache-busting version strings.

## Open questions for the owner
None.
