# Compliance review: admin-no-mfa-banner (2026-11-20)

- **Verdict:** CLEAR WITH NOTES (GO for exact commit 9784931)
- **Scope:** branch `admin-no-mfa-banner`, diff `cb222c2..9784931` (admin.html, admin.js, sw.js). Cross-checked privacy.html, every report under reports/compliance/ that mentions MFA, two-step, 2FA or aal2, and ops/backlog.md.

This is not legal advice.

## What changed
- `admin.js:245-251`: `renderMfa()` always sets `#admMfa` hidden. The enrolment card stays in `admin.html:272-285`; its handlers stay wired, but there is no route to reach it.
- `admin.html:560`: `admin.js?v=12`. `sw.js:29`: `SHELL_VERSION = "86"`. These are cache bumps only.
- Server side is unchanged: `admin_require()` / `admin_aal_ok()` still require aal2 once a factor is verified. The sign-in code-entry path (`admin.js:179-241`) still works.

## Findings

### N1. No conflict with the published privacy notice. Severity: none
- **Rule:** Rule 1 (COPPA, as amended, 16 CFR 312.4 notice and 312.8 security; https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule); FTC Act s.5 truth in claims.
- **Where:** `privacy.html:176-177` (Security section).
- **Assessment:** the notice claims HTTPS, row-level security, PIN-gated parent sessions, hashed PINs and provider-managed passwords. It makes no claim about two-step sign-in for staff or admins. Hiding the reminder makes none of these statements untrue.

### N2. A prior report overstates the admin gate. Severity: note (fix soon if that text is reused publicly)
- **Where:** `reports/compliance/2026-11-20-release.md:101`, "Only staff can read, with a two-step session." The accurate wording is in `2026-11-20-dashboard-v2.md:18` ("plus a two-step session when one is set up") and `2026-11-18-m0-acquisition.md:163,224` (the residual risk: an admin with no verified factor passes).
- **Risk:** this commit doesn't cause it, but with MFA declined the release-report line is not true today. If it is copied into a DPIA, a security programme or a school privacy agreement, it would be an inaccurate security representation.
- **Fix:** reuse the "when one is set up" wording in internal documents, and don't describe admin access as two-step protected until a factor is enrolled.

### N3. Admin access is single-factor, and the in-app enrolment path is now hidden. Severity: note, carried forward (already raised as fix soon)
- **Rule:** DPDP Act s.8(5) (reasonable security safeguards); the COPPA amended Rule's written security programme (312.8); UK/EU GDPR Art. 32.
- **Where:** prior findings `2026-11-18-m0-acquisition.md:163` ("Enrol TOTP on the admin account before M0 data accumulates"), `2026-11-18-now-stage.md` F6 (2FA on the Meta Page), and `2026-11-19-parent-accounts-requirements.md:193` (the security programme should include "access control and 2FA for admins"). The open backlog item is `ops/backlog.md:130`, the written security programme.
- **Risk:** the owner already declined MFA on 2026-11-18, so this commit doesn't change the risk. It removes a prompt, and the owner can no longer enrol from the dashboard without a code change. A password compromise of the single admin account would expose every admin RPC: aggregate stats, content reports, ops issues and anything added later.
- **Fix (owner's choice):** record the decision and its review date in the security programme draft. Enrol TOTP before learner-level data or under-18 parent-account data becomes readable through admin RPCs, and before any school agreement. Re-enable by restoring the one-line condition in `renderMfa()`.

## External requests found
None new. The diff adds no scripts, fetches, beacons, fonts or CDN requests.

## Open questions for the owner or a lawyer
1. Does the owner accept single-factor admin access until a stated date or trigger (for example, the first parent-account launch in India, or the first school contract)? Write it down in the security programme.
2. Before the security programme, DPIA or any school DPA is finalised, should a lawyer confirm whether "reasonable security safeguards" under DPDP s.8(5), and 312.8 once children's data is in scope, are expected to include MFA for admin access to personal data?

## Owner risk note (one line)
Hiding the reminder is fine, but your admin account is still protected only by its password, so turn on two-step sign-in before the dashboard can show any child's or parent's personal data.
