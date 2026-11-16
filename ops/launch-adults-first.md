# Launch plan: adults first (owner decision, 2026-11-16)

Real accounts go live on examstdy.com for **students aged 18 and over only**. Under-18s keep **guest mode**: they practise every exam, and their progress stays on their own device and is never stored on our servers. Payments stay off.

**Why:** DPDP requires "verifiable" parental consent for anyone under 18. Our current method (the parent's confirmed email plus a tick box) may not meet that standard, and there is no lawyer to confirm it. Adults consent for themselves, so the question doesn't arise. Parent and child accounts come back later, with stronger parent verification (e.g. DigiLocker age verification) or a lawyer's sign-off.

## L1. Code: an adults-only switch (developer)

- **Flag:** `FEATURES.minorAccounts` (default `false` in PRODUCTION).
- **When the flag is off:**
  - **Sign-up:** a birth year under 18 never creates an account. The student is offered guest mode, with a short, neutral explanation: "Accounts are for students aged 18 and over. You can keep practising here; your progress stays on this device." There's no "ask your parent" flow and no email.
  - **Parent flows are hidden:** the parent sign-up, the parent page, add-child, and child code + PIN sign-in. The server refuses them too: `family` returns `feature-off` and the RPCs are guarded by a setting.
  - **Under-18 accounts that already exist** (there shouldn't be any on production) are held read-only, with an export and a delete option.
- **Age on the server:** the age check runs on the server at sign-up and at every profile change of birth year. `consent_status_for` treats under-18s as `not_allowed` while the flag is off.
- **Guest mode:** the 10 free questions before sign-up keep working as today, with no cap for guests who are under 18.
- **Privacy notice and consent text:** accounts are for adults only; under-18s use the site without an account. Remove or park the parent/child sections; keep them in git for the return. Bump `CONSENT_NOTICE_VERSION`.
- **Tests:** a 17-year-old can't create an account (UI and API), a guest's progress stays on the device, an 18+ account works end to end, and the parent flows are off on both client and server.

## L2. Production backend (coordinator, with the owner's OK)

1. **Create the project:** `examstdy-prod` in ap-south-1 (Mumbai). The DB password is generated straight into the owner's Keychain.
2. **Owner: upgrade it to Pro** (about US$25/month) in the dashboard. That gives daily backups, no pausing, and higher auth limits.
3. **Database and functions:** push the migrations and deploy the functions. Payments are not deployed until P7 go-live.
4. **Auth:**
   - Site URL `https://examstdy.com/`; redirects `https://examstdy.com/**`.
   - Confirm email on; minimum password 8.
   - Custom SMTP through Resend.
5. **Secrets:** generated ones go in the Keychain; `SITE_URL` and `SITE_ORIGINS` are set to examstdy.com only.
6. **`config.js` PRODUCTION profile:** the prod URL and anon key, `DEMO_MODE: false`, `FEATURES.minorAccounts: false`, `plans: false`.

## L3. Owner, third party

- **Resend** (required: sign-up needs a confirmation email):
  1. Create the account.
  2. Add the domain `mail.examstdy.com` (or `examstdy.com`) and add Resend's DNS records in Hostinger. The coordinator can list them.
  3. Create an API key and put it in the Keychain, never in chat. The coordinator sets it as the `RESEND_API_KEY` secret and as the Auth SMTP password.
- **Google sign-in** (optional at launch): an OAuth app in Google Cloud with the `openid email` scopes; the client ID and secret go into Supabase.
- **Privacy basics with no lawyer:** a contact for privacy requests (admin@examstdy.com, already done) and a postal address for the operator line. The address can stay empty for an individual, but it's better to have one.

## L4. Release

- **Tests:** tester and compliance review, then a live E2E against prod using test accounts that are deleted afterwards.
- **Switch:** change PRODUCTION from `DEMO_MODE: true` to `false` and deploy. Then check on the live site that sign-up, the confirmation email, sign-in, sync, export and delete all work.
- **Rollback:** set `DEMO_MODE: true` again and redeploy. Accounts stay in the database.

## Later

- Parent and child accounts, once parent verification is settled.
- Payments: P7 go-live list in ops/backlog.md.
