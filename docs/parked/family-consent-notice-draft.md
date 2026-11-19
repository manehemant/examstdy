# Family consent notice: draft for the family picker (not published)

Status: DRAFT for compliance review (owner decisions 2026-11-19; compliance
review 2026-11-19, B4). Not shown to anyone: parent accounts are off
(config.js `FEATURES.minorAccounts`, `app_settings.minor_accounts`).

The text below is also in code, ready but not live:
`familyConsentNoticeNext()` in `supabase/functions/_shared/templates.js`, with
`FAMILY_NOTICE_NEXT_VERSION = "2026-12-a"` in `templates.js` and `consent.js`.
To publish (after review, in the same release as the switch): set
`CONSENT_NOTICE_VERSION` to `FAMILY_NOTICE_NEXT_VERSION` in both files and make
`familyConsentNotice()` return this text. The live version stays 2026-11-e
until then. A Hindi version is to follow, written by a person (not
machine-translated).

1. **Who this is for.** Children aged 13 to 17 in India use ExamStdy through a
   parent or guardian's account. You sign up with your own email, set a parent
   PIN, and add each child yourself, confirming each time that the child is
   between 13 and 17. We never ask for your child's email address, phone
   number, photo or birth year.
2. **What we collect about your child.** The name or nickname you give, that you
   confirmed they're 13 to 17, the exams they practise, their practice answers
   and scores, their study time, and the reason they choose if they report a
   problem with a question (children can't add a comment). Their country is
   yours. They practise with a 4-digit PIN you choose; we keep it only in a
   scrambled (hashed) form that can't be turned back into the PIN.
3. **How your child practises.** Only on a device where you are signed in: they
   choose their name under "Who's practising?" and enter their PIN. Their
   practice is saved to their own profile under your account, so they carry on
   where they left off on any device you sign in on. While they practise, your
   parent page, plans and payments, account settings, data download,
   deletion, sign-out and switching to another child need your parent PIN, and
   our server refuses them without it. From the first time a child practises on
   a device, and from then on, we don't count visits on that device, load
   Google's sign-in script or read ad links there.
4. **Why.** To run their practice, adapt it to their level, and show you their
   progress (and email you a report if you choose). We don't show ads, sell
   data, use trackers, use your child's data for marketing, or use it to plan
   our content.
5. **Plans and limits.** Free practice in some exams has daily and monthly
   limits once plans are available (PSAT™ and SAT® practice has none). If you
   buy a plan for your child, we keep on their profile which plan it is, for
   which exam, until when, whether it renews and its subscription reference,
   and the payment record on your account. Only you can buy, from your parent
   page with your parent PIN; your child can't buy and is never shown prices or
   plan offers, only that a limit was reached. Payments are handled by
   Razorpay, our payment processor, with your details; nothing about your child
   goes to Razorpay.
6. **Who sees their progress, and who processes it.** You, on your parent page,
   and your child. Reports go only to you. Our providers process it for us:
   Supabase (our database and sign-in, in Mumbai, India), Render (website
   hosting), Resend (emails to you) and, only when your child opens the
   calculator, Desmos (which sees the device's IP address). Our providers log IP
   addresses for security.
7. **Your controls and rights.** From your parent page you can rename a child,
   reset their PIN (which also unlocks it), change your parent PIN, choose
   daily, weekly or no report emails, see their progress, download your data
   (each child's profile and progress included), and remove a child, which
   withdraws your consent and deletes their profile and all their progress.
   You can also ask us to access, correct or delete your child's data by
   writing to privacy@examstdy.com; we reply within 30 days. If you're not
   satisfied, you can complain to the Data Protection Board of India. We keep
   only a minimal record that consent was given and when it ended, without
   names or email addresses.
8. **How you consent, and an identity check to come.** You confirm your email
   address when you sign up, and you tick the consent box each time you add a
   child. We then email you a confirmation with how to remove the child and
   withdraw. If you forget your parent PIN, choose "Forgot PIN?": enter your
   account password again, or use a one-time link we email you; we email you
   after any change. Before May 2027 we'll ask you to confirm your identity and age
   (for example with DigiLocker). If you don't by 31 March 2027, your
   children's profiles are paused; if it still isn't done, we email you and
   then delete them after 30 April 2027, and at least 14 days after we email you. If adding a child wasn't you, remove
   the child or write to us.
9. **Questions.** ExamStdy is run from India by its founder. Write to
   privacy@examstdy.com. Our privacy notice: (link)
