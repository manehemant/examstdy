# Compliance review: privacy notice, Facebook and Instagram section (2026-11-18)

- **Verdict:** **PASS WITH CHANGES.** Make changes R1 to R3 before this merges to production or before the first UPSC ad, whichever comes first. R4 and the notes can follow. With R1 to R3 made, F5 from `2026-11-18-now-stage.md` is closed.
- **Not legal advice.** This review finds risks. It does not say the text is legally sufficient.

## Scope

- `origin/privacy-social`, commit **fab5473** (one commit on top of 2006605): `privacy.html` (+15/-2) and the privacy pin in `tests/phase4c-unit-test.js`. I read it from git only, with no checkout.
- Accuracy checked against `marketing/examstdy/now-stage.md` at `origin/phase-4c` **f01deb6**: sections 3A to 3D, paste steps 1 and 2, and the Instant reply text.
- Meta's Page Insights Controller Addendum, fetched on 2026-11-18 (https://www.facebook.com/legal/terms/page_controller_addendum, English text with `?locale=en_GB`). It is effective from 25 April 2023 and its controller is **Meta Platforms Ireland Limited**.
- Notice versions: `consent.js:29` and `supabase/functions/_shared/templates.js:67` both have `CONSENT_NOTICE_VERSION = "2026-11-e"`, and `supabase/functions/_shared/brand.js:42` has `PRIVACY_UPDATED = "2026-11-18"`. These are the same on `origin/production` (2598cf4) and on the branch.

## What matches the playbook (now-stage.md f01deb6)

| Notice says (privacy.html on the branch) | Playbook | Match |
|---|---|---|
| DMs are read in Meta's inbox, used only to reply, not copied elsewhere, not used for ads (l.123) | 3C.1, 3C.6 (no export, no audiences, no AI tools) | Yes |
| Threads are deleted no later than 90 days after the last message; deleting removes our copy only (l.123, l.137) | 3C.6, D5 | Yes |
| Under 18: one general reply with no link, then the thread is deleted (l.101, l.125, l.137 "straight away once answered") | 3C.3. The reply text at f01deb6 has no domain, so "no link" holds | Yes, for DMs (see F2 for comments) |
| Comments with personal details are hidden or deleted (l.124) | 3B row 1 says **Delete** | Yes. The notice promises less than the playbook does, which is acceptable |
| We see the name and profile picture (l.78, l.122) | n/a | Yes |
| Names of people who message, comment or react are not used for ads (l.123) | 3C.6 | Yes |

## Findings

### F1. The joint-controller sentence doesn't match the Addendum on the UK, and doesn't name Meta's entity. Change R1. Severity: fix before merge
- **Rule:** GDPR Art. 26(2) (the essence of the arrangement must be made available) and Art. 13(1)(a) (the identity of the controllers). The Addendum, which is at https://www.facebook.com/legal/terms/page_controller_addendum, says it "applies only to the processing of personal data within the scope of Regulation (EU) 2016/679". It names **Meta Platforms Ireland Limited**, which "assumes the responsibility for compliance with the applicable obligations under the GDPR". CJEU C-210/16 *Wirtschaftsakademie*.
- **Where:** `privacy.html` l.126: "Under EU and UK data protection law, Meta and we are joint controllers for Page Insights; Meta has agreed to take primary responsibility for them (in its Page Insights Controller Addendum)…"
- **Risk:**
  - The Addendum covers the EU GDPR only, so saying Meta has agreed to this under UK law, in that document, is not supported.
  - Joint controllership under UK GDPR probably still follows from the retained case law, but Meta's allocation of responsibility for the UK isn't in this Addendum.
  - "Meta" is not the legal entity.
  - The Addendum's own wording is "assumes the responsibility", not "primary". Meta's Insights information page does use "primary responsibility", so this is minor.
- **Fix (suggested wording):** "Under EU data protection law (the GDPR), Meta Platforms Ireland Limited and we are joint controllers for Page Insights. In its Page Insights Controller Addendum, Meta has agreed to take primary responsibility for them and to answer requests about them, so these are best sent to Meta (link to Meta's Page Insights information page). You can also write to us, and we'll pass your request to Meta within 7 days. For people in the UK, we treat Page Insights the same way." Link the Addendum or the Insights information page.

### F2. The "Under 18" line covers comments as well as messages, but only describes what happens to messages. Change R2. Severity: fix before merge
- **Rule:** accuracy of the notice: DPDP Act s.5, GDPR Art. 12(1) and 13, and FTC Act s.5 (deceptive privacy statements).
- **Where:**
  - l.101: "If you tell us on Facebook or Instagram that you're under 18, we send one general reply, with no link, and delete the thread."
  - l.125 has the same bullet, inside a section that covers both DMs and comments.
- **Risk:** for under-18 **comments**, playbook 3B says to hide the comment (not delete it), with an optional general public reply. For under-13 comments it says hide or delete. There is no "thread" and no deletion. Someone who says they're under 18 in a comment is told their comment is deleted when it is only hidden. On Facebook, a hidden comment stays visible to the writer and their friends.
- **Fix:**
  - Make both bullets say "If you tell us in a **message** that you're under 18…".
  - Add: "If a comment says you're under 18, we hide it and reply, if at all, only with general information." Alternatively, change playbook 3B to delete these comments and say "delete".
  - Add the same in "How long we keep it" (l.137): "Comments from people who say they're under 18: hidden."

### F3. The DPDP basis puts Page Insights under "you send them to us yourself". Change R3. Severity: fix before merge
- **Rule:** DPDP Act s.5 and s.7(a) (legitimate use where the data principal has voluntarily provided the data for a specified purpose and hasn't said they don't consent).
- **Where:** `privacy.html` l.151: "For messages and comments … and Page Insights: under the DPDP Act, you send them to us yourself so we can answer…"
- **Risk:** nobody sends Insights. Meta makes them from data it collects, and we receive totals. The sentence is wrong for Insights. For messages and comments, the basis is s.7(a), and naming it would make that clearer.
- **Fix:** "For messages and comments you send us there: under the DPDP Act, you provide them yourself so we can answer (a legitimate use, section 7(a)). Page Insights reach us only as totals, which don't identify you; Meta makes them under its own policy." Keep the GDPR legitimate-interest wording.

### F4. No "Last updated" bump if this ships after 2026-11-18. R4. Severity: note
- **Where:** `brand.js:42`, `PRIVACY_UPDATED = "2026-11-18"`.
- **Risk:** production is serving the 2026-11-18 text without this section now. If this merges on a later day, the page will carry a date that is earlier than the day the text changed for readers.
- **Fix:** set `PRIVACY_UPDATED` (and the pin) to the deploy day if it ships after 2026-11-18.

### F5. Decision not to bump `CONSENT_NOTICE_VERSION` (stays 2026-11-e): agreed. Severity: note
- **Rule (project):** bump when `consentNotice()`/`familyConsentNotice()` change or the app collects new data (`consent.js:20-28`).
- **Assessment:**
  - Neither consent notice changes.
  - The app collects nothing new: the DMs, comments and Insights are handled in Meta's tools, not in our database.
  - The DPDP basis for this processing is s.7(a) (once F3 is fixed), not the sign-up consent. The `notice_version` recorded with an account's consent therefore doesn't need to cover it.
  - This differs from 2026-11-e (M0), where new data was saved on accounts.
- **Correction:** my F5 in `2026-11-18-now-stage.md` (and its echo in `now-stage.md` section 4) said "Bump the notice version". On the project's own rule that was wrong for this change, and I withdraw it.
- **"Changes" section (l.157):** it promises in-app notice before changes "that matter". This change doesn't touch account holders' app data, so I don't consider an in-app notice needed. See question Q3.

### F6. Information at the point of collection: covered. Severity: note
- The Instant reply and Away message (now-stage paste step 1g) and the IG/FB About lines link `examstdy.com/privacy.html`. That meets Art. 13 for DMs.
- The link has no UTM, so it records nothing extra. An under-18 writer also gets this auto-reply before the one manual reply, and it holds an untagged domain link. That is acceptable: it's untagged, and "no link" in the notice refers to our reply.
- Comments get no point-of-collection notice beyond the profile text. That is acceptable for public comments.

### F7. Small wording points. Severity: note
- l.78: "We don't collect your name … (… we see your name and profile there)". This reads slightly against itself. Consider "We don't ask for your name…" or moving the Meta clause after the sentence. It is optional.
- l.122/126: "our Page and account". Check that Instagram professional-account Insights fall under the same Addendum (Q1). If they don't, say "Facebook Page Insights" and describe Instagram Insights separately.

## External requests found

None. The commit changes static text and a test pin, and adds no scripts, fetches, fonts or pixels. Meta receives DMs, comments and reactions on its own platforms under its own terms, as already noted in `2026-11-18-now-stage.md`.

## Open questions for the owner or a lawyer

- **Q1.** Does Meta's Page Insights Controller Addendum (or another Meta document) cover **Instagram** professional-account insights? Is there a UK equivalent? Check: https://www.facebook.com/legal/terms/page_controller_addendum and Meta's "Information about Page Insights data" page.
- **Q2.** DPDP s.7(a) for **children's** voluntarily sent messages: can a legitimate use apply to a child's data without s.9 verifiable parental consent? The playbook keeps processing to one reply followed by deletion, which keeps exposure low, but the Act and the DPDP Rules 2025 (Fourth Schedule exemptions) don't settle this clearly. A lawyer should confirm. Source: DPDP Act 2023 s.7 and s.9, DPDP Rules 2025.
- **Q3.** Is this change "a way that matters" under the notice's own "Changes" promise (l.157)? My view is no, because no app data changes. The owner should confirm.
- **Q4.** Hidden under-18 comments currently stay hidden indefinitely. Should the playbook delete them after the teen-signal tally is recorded (for example, weekly)? That would allow a firm retention line.
