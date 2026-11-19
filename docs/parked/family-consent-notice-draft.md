# Family consent notice: draft for the family picker (not published)

Status: DRAFT for compliance review (owner decisions 2026-11-19). Not shown to
anyone: parent accounts are off (config.js `FEATURES.minorAccounts`,
`app_settings.minor_accounts`). It replaces the sections of
`familyConsentNotice()` in `supabase/functions/_shared/templates.js`, with a new
`CONSENT_NOTICE_VERSION` in `consent.js` and `templates.js`, before parent
accounts are switched on (TODO left in templates.js; the live version stays
2026-11-e for now).

1. **Who this is for.** Students under 18 in India use ExamStdy through a parent
   or guardian's account. You sign up with your own email, set a parent PIN, and
   add each child yourself. We never ask for your child's email address, phone
   number, photo or birth year.
2. **What we collect about your child.** The name or nickname you give, the
   exams they practise, their practice answers and scores, their study time, and
   any problem reports they send about a question (the reason they choose and an
   optional short comment). Their country is yours. They practise with a 4-digit
   PIN you choose; we keep it only in a scrambled (hashed) form that can't be
   turned back into the PIN.
3. **How your child practises.** Only on a device where you are signed in: they
   choose their name under "Who's practising?" and enter their PIN. Their
   practice is saved to their own profile under your account, so they carry on
   where they left off on any device you sign in on. While they practise, your
   parent page, plans and payments, account settings, deletion, sign-out and
   switching to another child need your parent PIN. On that device we don't
   count visits, load Google's sign-in script or read ad links.
4. **Why.** To run their practice, adapt it to their level, and show you their
   progress (and email you a report if you choose). We don't show ads, sell
   data, use trackers, use your child's data for marketing, or use it to plan
   our content.
5. **Plans and limits.** (as 2026-11-e)
6. **Who sees their progress.** You, on your parent page, and your child. Reports
   go only to you. Our hosting and email providers also log IP addresses for
   security.
7. **Your controls.** From your parent page you can rename a child, reset their
   PIN (which also unlocks it), change your parent PIN, choose daily, weekly or
   no report emails, see their progress, download your data, and remove a child,
   which deletes their profile and all their progress. We keep only a minimal
   record that consent was given and when it ended, without names or email
   addresses.
8. **How you consent.** You confirm your email address when you sign up, and you
   tick the consent box each time you add a child. We then email you a
   confirmation with how to remove the child and withdraw. If that wasn't you,
   remove the child or write to us. [Owner: accepted until a stronger method is
   added before DPDP Rule 10 applies (13 May 2027); every existing parent is to
   be re-verified by March 2027 (ops/backlog.md).]
9. **Questions.** Write to privacy@. Our privacy notice: (link)
