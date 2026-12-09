Verdict: PASS WITH NOTES

# Compliance review: ExamStdy release 12 (scholar-r12), delta aacc2238..15f86daf

- Date: 2026-12-09. Reviewer: satprep-compliance-reviewer.
- Scope: `git diff aacc2238 15f86daf` (one commit, 15f86daf): checkout.html, checkout.js, confirm.html, core/plans.js, index.html (cache-buster), privacy.html, render.yaml (confirm.html CSP hash), sw.js (SHELL_VERSION), tests, `reports/dev/2026-12-09-scholar-r12.md`. Read against the r10 and r11 reports (`2026-12-09-scholar-r10-delta-f77561ad.md`, `2026-12-09-scholar-r11-delta-aacc2238.md`) and the owner's lean rules of 2026-11-21.
- Not legal advice, and nothing here says the release is legally safe. Open points go to the owner.

## External requests

None added. The only CSP change is confirm.html's inline-script hash (render.yaml:245), and its allowed origins are the same. With Plans off, checkout.js now stops before creating the backend, so in PRODUCTION checkout.html makes no Supabase call and never loads Razorpay's script. That is fewer requests than before.

## Rulings on the five questions

### 1. Privacy wording (privacy.html:70, :71, :78, :123): accurate and complete. PASS

- :70 and :78: "the paused practice for the US college-entrance tests" refers to the same pack as "SAT® Suite" / "PSAT™ and SAT® practice" did, so each row describes the same data and the same exemption. It matches :43, which already says the other exams are paused and their data is kept. No data, purpose or retention claim changed.
- :71: the new example ("the Class 7 scholarship exam or JEE Main") is only an example. Class 7 is a real pack (msse-7, `supabase/migrations/20261211000001_msse_packs.sql:2`), and the row's paused-exam sentence still covers a SAT choice that was saved earlier.
- :123: the new clause matches the code. `parent.js:140-147` hides paused exams from the card and from the exam form, and `parent.js:636-638` keeps a paused exam the child already had. The clause also gives two real ways to remove it: email, or removing the child, which deletes the profile (:124). It doesn't overstate or downplay what's kept.
- The hard-coded `privacy@examstdy.com` is the brand.js address (`supabase/functions/_shared/brand.js:37`), it's already hard-coded at :47, and it keeps the founder anonymous.
- Trademarks: privacy.html now has no ®, ™, SAT, PSAT, NMSQT, "College Board" or "Suite" (checked by grep). Removing the footnote is correct under the owner's rule that the footnote stays only on pages that use a mark.
- Not a fix, just a note: the PSAT/NMSQT is strictly a qualifying test rather than a college-entrance test. In context the phrase still clearly means the one paused US pack, and no reader is misled about their data. No change needed.

### 2. Same-day edit with no date bump: acceptable. PASS

- "Last updated: 9 December 2026" stays true. DPDP Act/Rules, GDPR Art. 12–13 and the UK Code ask for a clear, current notice. They don't ask for version numbers or a change log for clarifications.
- Under the notice's own "Changes" section (privacy.html:188), the duty to tell users in the app applies to a change "that matters". This edit adds no data, purpose, recipient or retention period. It renames an exam and adds a clarification about deletion that helps the user. So it's not a material change, and parents don't need a "changed" notice.
- Consent records store the consent notice version (`consent.js:31`, `CONSENT_NOTICE_VERSION = "2026-12-a"`), not the privacy page's date. consent.js is unchanged, so every consent given today still points to the right text.
- Record: git history (aacc2238 vs 15f86daf) shows both 2026-12-09 texts. That's enough to show which wording was live when. Nothing to add.

### 3. confirm.html conditional footnote: correct. PASS, with one hardening note (N2)

- The only marked text the page can render is `BRAND.testsLine` ("the PSAT/NMSQT®, PSAT™ 10 and SAT®", brand.js:97). Only the `consent` copy's `text` uses it (confirm.html:189), and that goes into `#cfText`.
- `show()` (confirm.html:278) reveals `#cfTmLine` when `#cfText` or the points list contains ® or ™. The consent notice points (consent.js) and every other COPY title, text and `#cfExtra` block have no mark (grep: no SAT, ®, ™ or "College Board" in confirm.html or consent.js). So every rendering that shows a mark also shows the footnote, which includes the PSAT/NMSQT and NMSC sentence via `data-tm-line`. Every other view has none. The developer's test checks both cases.

### 4. Checkout and billing: P7 F5/F7 and r11 N5/N6 are satisfied. PASS

- checkout.js:142: with Plans off (PRODUCTION), every visitor gets "Payments aren't set up yet" before sign-in, any family check or any price. That closes r11 N6.
- checkout.js:154: a child's practice session, or a family state that fails to load, gets "This plan can't be bought here" / "This account can't buy plans." This shows no price, plan offer or "ask your parent" nudge, so P7 F5/F7 and the ASCI ch. III point are met. An under-18 on their own account is refused at :165-166 by `purchaseProblem`, before the summary and price are built at :172-173.
- core/plans.js:356: `loadPayments()` is not called when `minor()` is true (child profile, under-18 or device guest). So a child session never receives the parent's payment rows, amounts or Razorpay references. That closes r11 N5 and tester bug 5.
- core/plans.js:381: for minors, `billingHtml()` returns only the heading and the minor's own plan line: no payments list, amounts, references, cancel buttons or "See plans". That holds whatever the Plans flag says.
- The parent's own billing is unchanged, and the developer's test still lists the payment there.

### 5. The two child-mode Settings strings: yes, put both on the Plans go-live list (N1, N3)

See findings N1 (must be fixed before Plans goes on) and N3 (optional tidy-up). Neither can be seen in PRODUCTION today, because `FEATURES.plans` is false and the billing box and `#deletePlanNote` (`data-plans-only`) stay hidden.

## Findings

**N1. Free-plan line names paused SAT practice with marks and no footnote. Severity: fix before Plans goes live (BLOCK for the Plans go-live release, not for r12).**
- Where: `core/plans.js:377`, `current`: "PSAT™ and SAT® practice is free, with no limit". Shown in Settings to every free-plan user, adults and parents included, not only children, whenever Plans is on.
- Rules:
  - (a) College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines): the footnote must appear wherever a mark appears. Settings is a dialog (`index.html:1266`) that has no footer of its own. It opens over the scholarship home, which has no footnote (r10), so the marks would show without the footnote.
  - (b) Truth in advertising (FTC Act s.5, https://www.ftc.gov/business-guidance/advertising-marketing; in India the Consumer Protection Act 2019 s.2(28), misleading advertisement): SAT practice is paused (privacy.html:43), so telling a buyer at the point of sale that it's "free, with no limit" presents an offering they can't use. This is a sentence that's literally false about the product, not a request to downplay anything.
- Fix: drop the clause, or say only what's true of the exams on sale. For example: "Current plan: Free (N questions a day across your exams, N mock a month per exam)."

**N2. confirm.html footnote check reads only ®/™ in two elements. Severity: note.**
- Where: confirm.html:278.
- Risk: today it's correct (see ruling 3). But if `testsLine` or a COPY title ever named a mark without the symbol (allowed after first use), or put a mark in `#cfTitle` or `#cfExtra`, the footnote would stay hidden.
- Fix (optional, cheap): also test `#cfTitle`, and match `/[®™]|\bP?SAT\b|NMSQT/`. Alternatively, keep a test that fails if any confirm.html string gains a mark.

**N3. Account-deletion note in child-mode Settings. Severity: note (go-live list, optional).**
- Where: `index.html:1429`, `#deletePlanNote` (`data-plans-only`).
- Risk: low. It talks about cancelling and refunds but shows no price or offer, so it isn't a P7 F5 breach. A child can't delete the account anyway, because deletion needs the parent PIN (privacy.html:122).
- Fix: hide it with `minor()` like the billing list, so a child session shows nothing about plans except its own plan line. Do this when Plans goes live. It isn't a legal requirement.

**N4. checkout.html footnote removal and its restore comment. Severity: note, no action.**
- Where: checkout.html:44-48, checkout.js:63-66.
- This is correct now, because `examName()` strips ® and ™ and no mark is shown. The comments tie the footnote's return to any SAT plan sale. Add that to the Plans go-live checklist as well, so it isn't left only in a code comment.

## Plans go-live list (add to the backlog)

1. N1: remove or reword the "PSAT™ and SAT® practice is free" clause (`core/plans.js:377`). Required.
2. N3: hide `#deletePlanNote` for minors. Optional.
3. If a SAT plan is ever sold, restore checkout.html's `data-tm-line` and stop stripping ®/™ in `examName()` (N4).
4. Carried over: the earlier P7 go-live items in the r10 and r11 reports (prices with currency, trial and cancellation terms, refund terms) still apply.

## Open questions for the owner

- None that block r12.
- When Plans goes live: confirm whether any paused exam (SAT, civil services, JEE and others) will still appear in plan copy or the "Every exam on sale" summary (checkout.js:171). Those strings should name only exams that can actually be practised (same reasoning as N1).
