# HELD: "Email me a copy" block and delivery email for the "Is my child on track?" check

> **HELD: needs backend, notice, retention, operator address; do not use.**
>
> - Moved here unchanged on 2026-10-25 from `marketing/2026-10-25-lead-magnet-on-track.md` (former section D), under compliance fix 1 (`reports/compliance/2026-10-25-marketing-lead-magnet.md`, finding F1, severity BLOCK).
> - The text below is word for word what was reviewed, with one exception: the "[Trademark notice, as below]" placeholder at the end has been replaced with the notice itself (recheck note N4, see "Changes after recheck" at the end). Nothing else has been edited, so it still has every problem F1 lists.
> - Before anyone builds or uses this, it needs all of the following (from F1):
>   1. A backend and an email provider set-up. Neither exists.
>   2. A privacy-notice section for the parent mailing list, with a written retention period. `privacy.html` (phase-4c, still DRAFT) covers app accounts only.
>   3. A neutral age screen, or a design that doesn't need one. The "I'm a parent or guardian, aged 18 or over" tick is a yes/no self-attestation, and a child can tick it. See open question 4 (parent-only by design, or keep the tick?) and the DPDP point on Indian under-18s.
>   4. Double opt-in for the tips list.
>   5. Drop the promotional line in the delivery email ("If you'd like to see the practice tool we make...") unless the tips box was ticked. Without consent it counts as direct marketing under PECR and GDPR.
>   6. Real operator name and postal address in the footer (CAN-SPAM). `brand.js` OPERATOR is still a placeholder.
>   7. Its own marked first uses and its own trademark footnote, including the Bluebook™ sentence if the email names Bluebook (compliance fix 2 and F9).
>   8. A new compliance review.
> - While this block is held, the published check stays ungated, so "free, no sign-up" stays true in the guide (claim 25).

---

## D. Optional: "Email me a copy" (do not use until it's built and approved)

**H3: Want a copy in your inbox?**

We'll send this check to you once. That's all we'll send unless you choose to hear more.

- Field: Your email (parent or guardian)
- Checkbox, unticked by default: "I'm a parent or guardian, aged 18 or over."
- Checkbox, unticked by default and optional: "Also send me occasional tips on helping my child prepare (about one email a month, unsubscribe any time)."
- Link: Privacy notice
- Button: Email me the check

We don't ask for your child's name, age, school or scores.

### Delivery email (sent once, only if section D is used)

**Subject:** Your "Is my child on track?" check
**Preheader:** The benchmark table and next steps, in one page.

Hi,

Here's the check you asked for: [link to PDF].

In short:
1. Find one recent score, from school or from a full practice test.
2. Compare each section with the College Board's benchmark for your child's grade.
3. Pick one small next step.

If your child isn't at the benchmark yet, that's a starting point, especially in grade 8 or 9. Small, regular practice is a good next step, and your child's teacher or counsellor is a good person to talk to.

If you'd like to see the practice tool we make, it's here: [link]. No pressure.

Thanks,
The [Brand] team

[Operator name and postal address, from brand.js OPERATOR, still placeholders]
You received this because you asked for the check at [domain]. [Unsubscribe]

SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product. PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product. Bluebook™ is a trademark owned by the College Board, which is not affiliated with, and does not endorse, this product.

---

## Changes after recheck 2026-10-25

Source: `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (CLEAR WITH NOTES).

| Note | What changed |
|---|---|
| N4 | "[Trademark notice, as below]" replaced with the full notice, word for word the same as the lead magnet's (the first two sentences match `brand.js` `trademarkNotice`; the Bluebook™ sentence is the reviewer's fix 2 wording). The email body as drafted names none of these marks; it only says "the College Board's benchmark". When the email is built, keep the notice in step with the marks the final email actually uses (F1 item 7), and settle "this product" vs "this site" with open question 1. |
| Other notes | N1, N2, N3, N6 and N7 don't apply: this block has no timing, feature or skill-area claims, no PDF brief and no C2 content. N5 is owner-side. |
