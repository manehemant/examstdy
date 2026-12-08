# Compliance review: scholarship-only build, b8985db1..69a6c1b6

**Date:** 2026-12-09
**Verdict:** PASS (CLEAR WITH NOTES). Nothing blocks.
**Migration or function deploy needed:** No. In `supabase/`, only `_shared/brand.js` changed (`description` and `PRIVACY_UPDATED`). The edge functions read neither one, and the pages load brand.js as a static file.

## Scope
- I read the full delta: `git diff b8985db1 69a6c1b6` (commits d6e1cd43, 5b4853ba and 69a6c1b6, 49 files).
- Every user-facing file in full: `index.html`, `core/strings.js`, `core/i18n.js`, `core/workspace.js`, `core/exam-router.js`, `account.js`, `script.js`, `privacy.html`, `trademarks/index.html`, `manifest.webmanifest`, `sw.js`, `supabase/functions/_shared/brand.js`, `packs/registry.js`, `packs/*/pack.json` and `pack.js`, `tools/build-packs.js` and `styles.css`.
- The developer's report: `reports/dev/2026-12-08-scholarship-only.md`.
- Unchanged code I read for context: `track.js` (under-18 and opt-out gates), the privacy notice as a whole, brand.js trademark lines, the Settings goal form, and the birth-year control.
- Owner rules applied: lean compliance (2026-12-08), never "official", no promises, India-only parent accounts, no 18+ or age prompts, an anonymous founder, no downplaying, and SAT/College Board marks only where needed.

## Checks
1. **Pausing the exams.** `paused: true` is set on sat, jee-main, jee-adv, neet and gre (`packs/registry.js:15-18,21`). Nothing is deleted, and stored progress and the activeExam choice stay as they are. No data is collected, sent or deleted differently.
2. **External requests.** None are new. The only URL added in the delta is `http://127.0.0.1` in tests. `sw.js` changes only `SHELL_VERSION` (128 to 129). The external-request list from earlier reviews still applies.
3. **New funnel counts.** The scholarship home counts top-bar and footer Sign up / Sign in presses as `lp_signup_click` 30/31 (`core/workspace.js:1272`), and a card click as `exam_picked`. They use existing event types and go through `track.js`, which still blocks under-18 devices (`track.js:126-128`), Do Not Track / Global Privacy Control, opt-out and preview. They are bare counts with nothing about the visitor.
4. **Visitor mode for an SAT-only device** (`account.js:1086`). This browser is now shown the visitor home instead of the sign-in screen. It writes nothing and uploads nothing, and the same tracking gates apply as for any visitor. No new collection.
5. **Copy, in English and Marathi** (`core/strings.js` sch.*, auth.point.examsNow, home.*; `index.html:227,238,256,280-286`; manifest; brand.js description):
   - No "official" or "अधिकृत".
   - No score, rank or selection promise.
   - No "coming soon", "so far" or "early practice".
   - No 18+ wording and no age prompt.
   - The founder is not named; the only contact is privacy@examstdy.com (`index.html:286`).
   - "Real scholarship exam questions" / "खरे प्रश्न" and "Try 5 questions from the 2026 paper" are true: the developer verified each landing question id against `pyq.year`.
   - "Timed practice papers" and "Marathi and English" are true of the live packs.
   - The removed line "with timed practice tests once its practice is open" was downplaying wording, and it is gone.
6. **SAT / College Board marks.** The scholarship home, its footer, the sign-in bullets, the meta tags, the title and the manifest show no SAT, PSAT or GRE mark, so no College Board footnote is needed on them.
   - Where marks still appear, the footnote is still there. `privacy.html` uses SAT® (rows 69-70) and keeps the full College Board/NMSC footer (`privacy.html:189`, brand.js `trademarkLine`). The paused SAT screens keep their own footers.
   - Settings' SAT goal form (PSAT/NMSQT® options) is hidden on the home page, because `data-workspace="picker"` is set (`core/workspace.js:87`, `styles.css:4182`).
   - SAT and GRE have no paused page (404), so no page shows a mark without its footnote.
7. **MSCE disclaimer removed** (`core/workspace.js:109`, `index.html:285-287`). See ruling Q0 below: I found no law that requires it.

## Rulings on the questions asked

**Q0. Does removing the MSCE line create a real legal problem?** No. I found no Indian law or platform rule that requires a statement that a private practice site is not affiliated with an exam's conducting body.
- The Consumer Protection Act 2019, s.2(47)(a)(iv) (unfair trade practice: representing that services have a "sponsorship" or "approval" they don't have) and s.2(28) (misleading advertisement) are breached by an affirmative or implied claim of approval. They are not breached by the absence of a disclaimer.
- The CCPA coaching-advertisement guidelines (2024) ban false claims about courses, rankings and success rates. They do not require non-affiliation lines.
- The State Emblem of India (Prohibition of Improper Use) Act 2005 and the Emblems and Names (Prevention of Improper Use) Act 1950 are breached by using an emblem or the Government's name to suggest patronage. The delta uses no emblem, seal or MSCE logo, and nowhere says "Government of Maharashtra".
- What matters is what the pages claim, and they claim nothing official. The ExamStdy name stays in the top bar and the tab title, the copy says "practice" (सराव), and the conducting body is named only as a fact on the exam pattern card.
- The unused `trademark.notice` text left in `packs/msse-4/pack.json:50-51` and `packs/msse-7/pack.json:50-51` is harmless data.

**Q1. The sign-in screen line "ExamStdy is an independent practice site, not affiliated with any exam body."** (`index.html:294` `[data-tm-plain]`, text in `brand.js:63`). **It is not a legal requirement. It can go.**
- The sign-in screen no longer shows any SAT, PSAT or GRE mark: the bullet now reads "For Maharashtra's scholarship exams", and the tagline is neutral. So the College Board footnote rule doesn't apply there, and no law requires a generic non-affiliation line (see Q0).
- My recommendation: remove it in this release or the next, for consistency with the owner's lean rule. Keep the "Trademarks and disclaimers" link.
- This needs a matching change to `tests/phase4c-unit-test.js`.
- If SAT is ever un-paused and the sign-in screen shows marks again, it would then need the full College Board notice (brand.js `trademarkLine`), not this short line.
- Not blocking.

**Q2. Does the privacy notice match the app?** Yes, closely enough. Nothing blocks.
- The new opening line (`privacy.html:42`) is accurate. The other exams are paused, their practice data is kept (nothing is deleted), and download and delete still work. It is a factual statement about data, not coverage downplaying.
- `PRIVACY_UPDATED` is now 2026-12-08, so "Last updated" stays true.
- **Birth-year wording is accurate for this build.**
  - Row 63 says "You can correct your birth year in Settings". The Settings control is still present (`index.html:1369-1376`, `account.js:2008`), because the msse-polish-2 removal was not folded in.
  - No new birth-year or age prompt was added.
  - Rows 89, 94 and 102-103 describe older accounts and browsers, and they are unchanged and true.
  - When the polish-2 removal ships, row 63 must be rewritten in the same release, or it becomes literally false.
- Two small gaps, both non-blocking (N2, N3 below).

**Q3. The official exam names प्राथमिक शिष्यवृत्ती परीक्षा and उच्च प्राथमिक शिष्यवृत्ती परीक्षा as card titles** (`packs/msse-4/pack.json` and `packs/msse-7/pack.json` picker.title, `packs/registry.js:13-14`). **No real issue.**
- These are the names of public examinations, used to say what the practice is for. That is descriptive use, which the Trade Marks Act 1999 s.30(2)(a) permits ("intended purpose").
- I know of no registered mark for these names, but I have not searched the register (open question 1).
- The cards claim no affiliation or approval, carry no emblem or logo, and sit under the ExamStdy brand.
- The past-paper labels (exam, year, paper, Q no.) follow the owner's past-paper rule.
- The risk would come only if the names were used as a brand or account name, for example a social handle or page named "Prathmik Shishyavrutti Pariksha", or with "official"/"अधिकृत". Neither happens here.

## Findings
| # | Rule | Where | Risk | Suggested fix | Severity |
|---|---|---|---|---|---|
| N1 | Owner lean rule (no precautionary disclaimers) | `index.html:294`, `supabase/functions/_shared/brand.js:63` | None legal. The generic "not affiliated with any exam body" line on the sign-in screen is precautionary. | Optional: remove it (empty `[data-tm-plain]` or drop the span) and update `tests/phase4c-unit-test.js`. Keep the Trademarks link. | Non-blocking (note) |
| N2 | DPDP Act 2023 s.5 (notice of purpose); accuracy of the privacy notice | `privacy.html:70`: the stored exam choice is kept "To open that exam's workspace when you come back" | A stored choice of a paused exam is now passed over at the root (`core/exam-router.js` resolve). For paused exams that purpose is suspended, though the opening line (`privacy.html:42`) already says the data is kept. A slight mismatch, not a false statement about collection. | At the next privacy edit, add "(a paused exam's choice is kept but not opened)" or similar. | Non-blocking (note) |
| N3 | Accuracy of the privacy notice (visit counts) | `privacy.html:87` lists sign-up and sign-in presses only on the five-question exam page; the home page now also counts them (`core/workspace.js:1272`, values 30/31) | None legal. These are anonymous counts with no personal data, so DPDP does not apply. Pressing Sign up also leads to "opens the sign-up form", which the notice already lists. | At the next privacy edit, add "or on the home page" to that sentence. | Non-blocking (note) |
| N4 | Privacy accuracy, in a future release | `privacy.html:63` | It becomes false when the Settings birth-year Edit control is removed (msse-polish-2, not in this build). | Ship the privacy rewrite (279d8b88) in the same release as the control's removal. | Non-blocking (future) |

No blocking findings.

## External requests found
None new in this delta. The only URL added is `http://127.0.0.1` in `tests/`. The inventory from earlier reviews (Supabase Mumbai, `accounts.google.com` sign-in on the sign-in screen only for browsers not known to be under 18, Desmos on SAT math screens, now paused) is unchanged.

## Open questions for the owner or a lawyer
1. **Trade Marks Registry search** for "Primary Scholarship Examination", "प्राथमिक शिष्यवृत्ती परीक्षा" and "उच्च प्राथमिक शिष्यवृत्ती परीक्षा" (https://ipindiaonline.gov.in/eregister/). I expect nothing, because they are exam names set by a Government Resolution. The search matters only if the names are ever used in ad account names, page names or handles.
2. **Stored data for paused exams and DPDP s.8(7)** (https://www.meity.gov.in/data-protection-framework). If an exam stays paused for a long time, does keeping its practice data and stored choice still serve a purpose? Users can download or delete it now. A lawyer should say whether, and after how long, paused-exam data must be erased if the user does nothing. Not urgent; this sits alongside the existing birth-year question.
