# Handoff for Hemant: email sending (Resend) and Google sign-in

ExamStdy needs both of these before real accounts open. Resend is **required**: without it, sign-up confirmations, password resets, magic links and the daily reports never arrive. Google sign-in is **optional**: it adds a "Sign in with Google" button.

**Ground rules**
- Never send a key or secret through chat, email, WhatsApp, a commit, or a screenshot. "Handing over secrets" at the end explains how to hand them over.
- Test emails go only to addresses you own, or to `@example.com`. Never send them to students or anyone outside the team.
- Use these accounts:
  - **Resend:** create it with `admin@examstdy.com`, the company Google Workspace mailbox. Don't use a personal email. the owner can add you as a team member.
  - **Google Cloud:** create the project while signed in as `admin@examstdy.com`.

---

## 1. Resend (required)

1. Sign up at https://resend.com with `admin@examstdy.com`.
2. **Add the domain:** go to Domains → Add domain, enter `examstdy.com`, and pick region **Tokyo (ap-northeast-1)**, the closest to India. Resend then shows 3–4 DNS records:
   - a DKIM `TXT` record at `resend._domainkey`;
   - an `MX` record at `send`, pointing to `feedback-smtp.ap-northeast-1.amazonses.com` (priority 10);
   - a `TXT` record at `send` with value `v=spf1 include:amazonses.com ~all`;
   - possibly a DMARC record (see the warning below).
3. **Send the record list to the owner.** Copy the exact names and values from Resend. These are public values, not secrets, so chat is fine for them.
   - The owner adds them in Hostinger: DNS / Nameservers → Manage DNS records → Add record.
   - Hostinger signs in through the owner's social login, so only the owner can do this.
   - Claude then checks the records with `dig`.

   Don't touch the existing records:
   - **Website:** `A @ 216.24.57.1` and `CNAME www`.
   - **Google mail:** `MX @ smtp.google.com`, `google._domainkey`, and the root SPF `v=spf1 include:_spf.google.com ~all`.
   - **Don't add a second SPF at the root (`@`).** Resend's SPF belongs on the `send` subdomain only.
   - **`_dmarc` already exists** (`p=none`). Don't add another.
4. Once Resend shows the domain as **Verified**, go to API Keys → Create API key:
   - name: `examstdy-supabase`;
   - permission: **Sending access**;
   - domain: `examstdy.com`.

   Copy the key once (it starts with `re_`) and hand it over as described at the end. Don't paste it anywhere else.

Claude will then:
- set `RESEND_API_KEY` as a function secret on both Supabase projects;
- set Auth SMTP on both: host `smtp.resend.com`, port 465, user `resend`, the key as the password, sender `ExamStdy <no-reply@examstdy.com>`;
- set reply-to `admin@examstdy.com`;
- send test emails to `@example.com` and inbox-check them.

The projects are `examstdy-prod` (ref `oegcdncigoicbfofmocl`) and `examstdy-dev` (ref `gdxzhhdagixpdydhqqtz`), both in Mumbai.

---

## 2. Google sign-in (optional)

1. Go to https://console.cloud.google.com as `admin@examstdy.com` and create the project **ExamStdy**.
2. **Set up the OAuth consent screen** (APIs & Services → OAuth consent screen, or "Google Auth Platform"):

   | Setting | Value |
   |---|---|
   | User type | **External** |
   | App name | `ExamStdy` |
   | Support email | `admin@examstdy.com` |
   | App home page | `https://examstdy.com/` |
   | Privacy policy | `https://examstdy.com/privacy.html` |
   | Authorized domain | `examstdy.com` |
   | Developer contact | `admin@examstdy.com` |
   | Scopes | only `openid`, `email` and `profile` |
   | Logo | none; adding one triggers Google's brand review |

   Then set **Publishing status** to **In production**. With only the basic scopes, Google doesn't require verification.
3. **Create the OAuth client:** Credentials → Create credentials → OAuth client ID → **Web application**, named `ExamStdy Supabase`.

   Authorized JavaScript origins:
   - `https://examstdy.com`
   - `http://localhost:5500`

   Authorized redirect URIs (exactly these two):
   - `https://oegcdncigoicbfofmocl.supabase.co/auth/v1/callback`
   - `https://gdxzhhdagixpdydhqqtz.supabase.co/auth/v1/callback`
4. Hand over the **Client ID**, which is public, and the **Client secret**, which is a secret.

Claude will then:
- turn on the Google provider in Supabase Auth for both projects;
- switch the Google button on in the app;
- test it on dev, then on prod.

---

## Handing over secrets (Resend key, Google client secret)

Choose one of these:
- **A one-time secret link:** for example Bitwarden Send or 1Password's "Share item", set to expire after 1 view or 1 day. Send the owner the link. the owner opens it on the MacBook, and Claude stores the secret in the macOS Keychain without printing it.
- **Share it in person** with the owner at the MacBook.

Don't use email, chat, a Google Doc, or anything in the repo.

## Also, before you start

Pull `merge-supabase-connect`, or better, the latest `phase-4c`, and re-link your CLI. Your local copy still points at the old Singapore project, which has been deleted. See `ops/handoff/supabase-mumbai-2026-11-16.md`.
