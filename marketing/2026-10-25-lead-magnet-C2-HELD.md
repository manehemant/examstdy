# HELD: Variant C2 (parent features) for the "Is my child on track?" landing page

> **HELD: do not use until phase-4c (accounts, parent consent and daily parent emails) is merged and live.**
>
> - Moved here unchanged on 2026-10-25 from `marketing/2026-10-25-lead-magnet-on-track.md` (section C, Variant C2), after the operator's decision on recheck note N3 (`reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md`). The reason: held material shouldn't sit inside the file the owner will publish from.
> - The text of Variant C2 and its reviewer note below are word for word as they were in the lead magnet at the re-check. Only this header was added. Claims rows 22 to 25 moved with it, unchanged.
> - Before anyone uses it, it needs all of the following:
>   1. phase-4c merged and live, with the renamed build (P1 in the recheck).
>   2. The card-check wording re-checked against the live `privacy.html`.
>   3. An answer to open question 5 (DPDP "behavioural monitoring" and the daily parent email) before it's shown to Indian parents.
>   4. It's placed after C1, which has the marked first use (SAT® Suite), on a page with the full trademark notice. C2 itself uses no College Board marks.
>   5. A new compliance review.
> - "Everything in C1" means C1 as it stands in the lead magnet at that time, including the [CONFIRM] and [HOLD] conditions there.
> - Strip before publication: this header block, the reviewer note and the claims table.

---

### Variant C2: HELD. Do not use until phase-4c (accounts and parent consent) is merged and live

Everything in C1, plus:
- **Progress saved across devices**, once your child has an account.
- **You stay in control.** If your child is under the age at which the law where your child lives lets them agree on their own, [Brand] asks for a parent's email and saves nothing online until you confirm. Until then, practice stays on their device only. In the US, for children under 13, you confirm with a small card check (USD 0.50, refunded straight away).
- **An optional daily progress email for you:** what your child practised the day before, how many questions they answered and how many they got right, minutes spent, and their latest estimated score. You can stop it at any time, and your child can't turn it off for you.

> Note for the reviewer: C2 describes the student's sign-up because that's how the app works (the parent confirms through an emailed link; there's no separate parent sign-up). It doesn't ask the child to sign up. The call to action stays addressed to the parent: "See how [Brand] works". Before C2 is used in India, open question 5 (DPDP "behavioural monitoring" and the daily parent email) needs an answer. Re-check the card-check wording against the live `privacy.html` when phase-4c ships.

---

## Claims for the compliance reviewer (moved from the lead magnet, same numbers)

| # | Claim in the draft | Source |
|---|---|---|
| 22 | (C2, HELD) progress synced across devices with an account | phase-4c; `reports/testing/2026-10-26-final.md` "Upgrade from master" |
| 23 | (C2, HELD) under the consent age, a parent must confirm; nothing is saved online until then; practice stays on the device | phase-4c `account.js:400` |
| 24 | (C2, HELD) US under-13s: parent confirms with a USD 0.50 card check, refunded straight away | phase-4c `privacy.html:67,77` (cited by the reviewer, F8). Re-check when phase-4c ships. |
| 25 | (C2, HELD) optional daily parent email: yesterday's questions answered and correct, minutes, latest estimated score; the parent can stop it; the student can't stop the parent's | phase-4c `supabase/functions/_shared/report-core.js:61-122`; `account.js:15-19, 819`; `reports/testing/2026-10-26-final.md` section 2 |
