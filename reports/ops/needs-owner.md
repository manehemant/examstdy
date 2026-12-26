# Waiting on the owner

These items can only move when you, or an outside party, supply something. They were raised in your own Mac session before the PC took over, so I didn't send a notification for them. Newer items go at the top.

## Open

1. **New product name and domain without "SAT".**
   - **Why:** College Board trademark; every provider registration below uses the name.
   - **How:** commit the name to `supabase/functions/_shared/brand.js:41` and `manifest.webmanifest`, or write it in `ops/backlog.md`.
   - **Unblocks:** Google OAuth app, Resend sender, Stripe statement descriptor, social handles, marketing (gate G1 in `marketing/2026-10-26-february-push-plan.md`).
2. **Operator identity.**
   - **What:** legal name, postal address, phone, privacy email, and where the operator is established.
   - **How:** put them in `brand.js:23-28` or in the backlog.
   - **Unblocks:** the privacy notice, and the COPPA scope decision.
3. **Lawyer review.**
   - **Scope:** the privacy and consent notices (version `2026-10-c`), consent ages (including the Gulf and East Asia countries), trademark footnote, EU/UK lawful basis, Stripe's role, DPDP, retention periods.
   - **Questions:** the lists in `reports/compliance/2026-10-26-phase-4c-round5.md` and `reports/compliance/2026-10-26-marketing-february-plan-recheck.md`.
   - **Unblocks:** launch.
4. **Written documents.** A security programme, a retention policy, a DPIA, and DPAs with Supabase, Resend, Stripe, Render and Desmos. **Unblocks:** launch.
5. **Keys and secrets.**
   - **What:** Supabase project and keys, Resend key and verified domain, Google OAuth client, Stripe keys and webhook, `TOKEN_SECRET`, `OPS_ALERT_EMAIL`, Desmos production key and terms.
   - **How:** set them in the hosting dashboards, never in the repo; follow `supabase/README.md`.
   - **Unblocks:** staging checks and launch.
6. **Human spot check of questions.**
   - **What:** check the ids in `reports/content/queue.md`. Re-audit 5 added 55 spot-check ids and 16 major items to look at.
   - **How:** mark each one right or wrong in `queue.md` and commit.
   - **Unblocks:** a measured miss rate for the content audits.

## Coming up, not blocking yet

- **February plan decisions** (`marketing/2026-10-26-february-push-plan.md`, section 6): approvals A0 to A14, whether the free tier is a time-limited trial or permanent, and the annual price (59 vs 39). These are needed before the go/no-go on Jan 15, 2027.

## 2026-10-26 09:30 (run-cycle.ps1)
Push of 'phase-4c' failed; work is committed on the PC only. Check the deploy key.


## 2026-10-26 10:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-26 14:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-26 18:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-27 07:10 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-27 18:30 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-27 18:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-28 11:52 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-28 14:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-10-28 18:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-11-28 09:47 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.


## 2026-11-28 10:49 (run-cycle.ps1)
Couldn't rebase the PC's 'phase-4c' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run.

