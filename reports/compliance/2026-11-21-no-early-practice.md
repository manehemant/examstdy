# Compliance review: no-early-practice (e056ff0)

Date: 2026-11-21
Reviewer: satprep-compliance-reviewer. These are risk findings, not legal advice.

## Verdict: PASS WITH CHANGES (one text change)

## Scope
- `git diff origin/production...e056ff0`, branch `no-early-practice` (32 files: copy in index.html, core/workspace.js, core/plans.js, core/mock.js, core/runner.js, checkout.js; taglines in packs/*/pack.json, pack.js and packs/registry.js; cache-buster bumps; tests).
- Screenshots: before-/after-picker-{visitor,signedin}-{1440,390}.png.
- Owner decisions of 2026-11-21 applied: removing the coverage caveats and adding aspirational copy are accepted. Neither is raised here.
- No new external requests: the diff adds no scripts, fetches, fonts or CDN calls.

## Findings

### F1. Mock intro now reads as if mocks cover the whole syllabus (fix before deploy)
- Rule: anything now literally false or misleading. Consumer Protection Act 2019 s.2(28) (misleading advertisement) and CCPA Guidelines for Prevention of Misleading Advertisement in the Coaching Sector 2024 (false claims about the course or service).
- Where: core/mock.js:442 (introHtml), shown before every mock, including "Start full-length mock".
- Current text: "The paper follows the exam's sections and question types, with the chapters spread by their share of the syllabus."
- Risk: before this change the sentence came straight after "Based on our question bank so far; coverage n of K chapters." That qualifier is now gone. The code (weightedPick over the bank's units) only draws on chapters the bank has: for example, JEE Main 7 of 65 and NEET 7 of 75. MPSC Paper I draws on questions shared with UPSC. So the sentence now says something false: that the mock's chapters are spread across the syllabus. This is the only remaining sentence I found that claims full syllabus coverage.
- Exact replacement (no coverage numbers needed, which fits the owner's decision):
  > "The paper follows the exam's sections and question types, with questions spread across the chapters in our question bank by their share of the syllabus."
- Severity: fix before deploy. It is a one-line change.

## Checked and passing (no action)
- Coaching-sector guidelines and the Consumer Protection Act: the new headline, subline, step titles and CTA ("Champion your exam.", "Choose the exam you'll conquer", "Train harder every day", "Prove it under exam conditions", "Start your climb") are aspirational puffery. None of them promises selection, a rank, a score or a result. The taglines are fine too: "Crack JEE Main with practice that pushes your limits.", "Train for India's toughest engineering paper.", "Your white coat starts with today's set.", "Think like an officer. Practise like a topper.", "Your road to Maharashtra's top services starts here.", "Sharper every set, stronger on test day." "Topper" is generic and names or pictures no real candidate. The guidelines' rule against using successful candidates' names or photos without written consent is not engaged.
- core/plans.js:300 keeps "It isn't coaching, and it doesn't guarantee any score, rank or result." core/mock.js:92 and core/runner.js:839 keep the rough-estimate wording ("Read it as a trend, not a predicted score"). Both must stay.
- Point of sale: checkout.js:151 and core/plans.js:278 now say "What's included: Practice questions; N mock test papers". This is accurate and does not claim full coverage. The mini-mock notices ("Our bank has n of the m questions this pattern needs") are still true.
- Trademarks: the SAT tagline uses no mark. The card name "PSAT™ and SAT® practice" and the description still use adjectival forms with symbols. The footer with the College Board and National Merit Scholarship Corporation lines is unchanged (from brand.js, not touched) and appears in both after- screenshots. The GRE® card is still "Coming soon" and the ETS line in brand.js is unchanged.
- Other copy: "0 of K chapters" (runner.js:1015, Coming-soon series) and "Coming soon" badges and notes are still accurate. admin.js "Registry:" is internal only.

## Open questions for the owner
- None that block. If a future tagline or ad names a specific topper or rank, or uses a success-rate figure, it needs that person's written consent and evidence under the 2024 coaching guidelines. Send it for review first.
