# Requirements brief: parent accounts for under-18 students (ExamStdy)

- **Date:** 2026-11-19
- **Reviewer:** satprep-compliance-reviewer. This brief finds risks and sets out requirements. It is not legal advice, and it does not say that any design is legally safe. Every "lawyer" item below needs a qualified Indian data-protection lawyer, and a US/UK/EU one too if those markets open to minors.
- **Type:** requirements brief, not a code review. No code was changed. Not committed.
- **Verdict (on the idea, for planning):** **CLEAR WITH CONDITIONS** for building a first release that is **India only, ages 13 to 17, parent-created child profiles, behind `FEATURES.minorAccounts`**, provided the conditions in section 6 are met before the flag goes on in production. **BLOCK** on switching minor accounts on with today's `email_plus` method alone (section 4), and **BLOCK** on minors outside India in the first release (section 2).

## Scope

- Owner's goal: let under-18s (for example 16 to 17-year-old JEE and NEET aspirants, maybe younger) use accounts with a parent's consent. Production today is adults-only (`config.js` `minorAccounts: false`, `ops/launch-adults-first.md`).
- Parked system read: `consent.js` (age table, `consentMethod`, `sharingAllowedFor`, TODO for India), `supabase/functions/family/index.ts` (add-child, child-signin, remove-child; `feature-off` guard), `supabase/migrations/20261116000001_family.sql`, `20261116000003_family_compliance.sql`, `20261117000002_family_requests.sql`, `20261118000001_adults_first.sql` (via earlier review), `parent.js` (parent dashboard), `track.js` (visit counts), `20261123000001_acquisition.sql` (M0, via earlier review), `20261118000004_exam_builder.sql`, `20261122000001_team_accounts.sql` (`agent_priority_signals`), `privacy.html` "Under 18", `marketing/examstdy/now-stage.md`.
- Earlier reviews this builds on: `2026-10-07-phase-4c.md` (B1 to B5, F1 to F9, N1), `2026-10-26-phase-4c-final.md`, `2026-11-17-l1-adults-first.md`, `2026-11-17-launch-campaign.md` (C3, C7, C8), `2026-11-18-m0-acquisition.md` (finding 9), `2026-11-18-now-stage.md` (F5 to F8, N7), `2026-11-18-privacy-social.md` (Q2, Q4).

### Sources opened today (2026-11-19)

| Source | Status |
|---|---|
| DPDP Rules 2025, Gazette of India Extraordinary No. 760, G.S.R. 846(E), 13 Nov 2025, English text (MeitY PDF `https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf`) | Read: Rules 1, 2, 3, 6, 7, 8, 9, 10, 12, Fourth Schedule. Quoted below. |
| DPDP Act 2023 (MeitY PDF `https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf`) | Read: s.2(f), s.9, the Schedule (penalties). |
| PIB release 2190014, 14 Nov 2025 (`https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014`) | Read. |
| DLA Piper Data Protection Laws of the World, India (`https://www.dlapiperdataprotection.com/index.html?t=law&c=IN`) | Read (secondary source) for the **Act's** commencement dates. I could not open the Act commencement notification itself. |
| eCFR 16 CFR 312.5 (amended COPPA Rule) | Read: 312.5(a), (b)(2)(i) to (ix), (c). |
| GDPR Art. 8 (`https://gdpr-info.eu/art-8-gdpr/`) | Read (unofficial mirror; official text at `https://eur-lex.europa.eu/eli/reg/2016/679/oj`). |
| Meta Advertising Standards (`https://transparency.meta.com/policies/ad-standards/`) | Read; it does not state the teen-targeting limits. |
| **Not reachable today:** ICO Children's Code (403), FTC COPPA FAQ (404 at the old URL), Meta "About advertising to teens" (`https://www.facebook.com/business/help/229435355723442`, page renders by script only), DigiLocker partner pages (`https://www.digilocker.gov.in/web/partners/introductions`, script only). | Statements about these below come from my 2026-10-07 review or from memory and are marked **verify**. |

---

## 1. India: DPDP Act 2023 s.9 and the DPDP Rules 2025

### 1.1 What the law says (quoted)

- **Who is a child:** Act s.2(f): "'child' means an individual who has not completed the age of eighteen years". There is no lower tier: a 17-year-old and a 9-year-old get the same treatment.
- **s.9(1):** before processing any personal data of a child, the Data Fiduciary must "obtain verifiable consent of the parent of such child ... in such manner as may be prescribed".
- **s.9(2):** no processing "that is likely to cause any detrimental effect on the well-being of a child".
- **s.9(3):** "A Data Fiduciary shall not undertake tracking or behavioural monitoring of children or targeted advertising directed at children."
- **s.9(4)/(5):** exemptions may be prescribed (Rule 12 and the Fourth Schedule), and the Government may notify a lower age for a Data Fiduciary whose processing is "verifiably safe". Nothing has been notified for anyone that I know of (**verify**).
- **Penalty:** the Act's Schedule, item 3: breach of "additional obligations in relation to children under section 9": "May extend to two hundred crore rupees."

### 1.2 Rule 10: what "verifiable consent" of a parent requires

Rule 10(1), verbatim: "A Data Fiduciary shall adopt appropriate technical and organisational measures to ensure that verifiable consent of the parent is obtained before the processing of any personal data of a child and shall observe due diligence, for checking that the individual identifying herself as the parent is an adult who is identifiable if required in connection with compliance with any law for the time being in force in India, by reference to—
(a) reliable details of identity and age of the individual available with the Data Fiduciary; or
(b) details of identity and age, voluntarily provided— (i) by the individual; or (ii) through a virtual token mapped to such details, which is issued by an authorised entity."

Rule 10(2): "adult" means 18 or over. "Authorised entity" means an entity entrusted by law or by the Central or a State Government with issuing identity and age details or a virtual token, or a person it appoints, "and also includes details of identity and age or token made available and verified by a Digital Locker Service Provider".

The Illustration's four cases matter for design:
- **Cases 1 and 3** (the parent is already a registered user who has given identity and age details): check that you hold "reliable identity and age details" and that the parent is an identifiable adult.
- **Cases 2 and 4** (the parent is new to the platform): check "by reference to identity and age details issued by an entity entrusted by law or the Government ... or to a virtual token mapped to the identity and age". The parent "may voluntarily make such details available using the services of a Digital Locker service provider".
- **Case 3/4 is our model.** The parent opens the account for the child. That is what `family/index.ts` add-child already does.

What this means in practice, and what it leaves open:
1. **Two things must be checked: that the person is an adult and that they are identifiable.** A confirmed email and a tick box (today's `email_plus`, `consent.js:57`, `family/index.ts` header) prove neither. My 2026-10-07 F1 and the 2026-11-17 L1 decision already said so. That still holds now that I have read the text.
2. **The illustrations for a new parent point to government-issued details or a virtual token (DigiLocker).** Clause (b)(i), "voluntarily provided by the individual", reads as if self-declared identity and age details might be enough, with "due diligence". Commentators disagree on whether (b)(i) on its own satisfies the rule, given Cases 2 and 4. **This is the most important lawyer question** (Q1), because it decides whether a cheap method is acceptable.
3. The words "identifiable if required in connection with compliance with any law" are ambiguous. They could limit when identifiability is needed. Do not rely on that reading without advice (Q2).
4. **Parenthood itself is not verified.** The rule checks adulthood and identity, not the relationship. A record of the parent's declaration ("I am the parent or lawful guardian of ...") is still needed.
5. **Burden of proof:** Act s.6(10) puts the burden of proving notice and consent on the Data Fiduciary. Keep a consent record that does not cascade on deletion (the 2026-10-07 F4 design; `consent_records`, `consent_records_on_delete()`).

### 1.3 Tracking, behavioural monitoring and targeted advertising (s.9(3))

- **Banned for children** unless an exemption applies. None of the three terms is defined in the Act or the Rules.
- **Already compliant in the parked design:** no third-party trackers or pixels anywhere. `track.js` sends nothing from a browser known to be an under-18's (device-guest, an under-18 birth year entered, `minorHere()`, child accounts). M0 attribution is refused in the database for minors (`save_acquisition` requires `not is_minor_year`, `role = 'student'`, `consent_status = 'not_required'`). Meta ads are adults-only.
- **Grey areas that a minors release brings in** (Q3):
  - **Adaptive practice, spaced review, the study plan and weak-spot detection** (`coach.js`) work from the child's answers. Is that "behavioural monitoring"? My view is that personalising learning content from performance is not monitoring of behaviour in the sense intended (which reads like profiling and surveillance), but the Act gives no definition and the "educational institution" exemption (below) suggests the drafters thought of educational tracking as monitoring. Lawyer.
  - **Daily or weekly progress reports to the parent** (parent-report templates, `parent.js` "reports"). They are done at the parent's request, for the parent, but a regulator could call them monitoring by the Data Fiduciary. Lawyer.
  - **Engagement mechanics:** streaks, badges, heartbeats in `track.js` (full events never fire for children today; keep it that way), and reminder emails. Keep these out of child accounts or keep them minimal. s.9(2) "detrimental effect on the well-being" is also relevant to nudges that push long sessions late at night.
  - **Aggregate content analytics:** `agent_priority_signals()` (`20261122000001_team_accounts.sql:246`) reads every account's `xp.<pack>.practice` rows and passes chapter-level "struggle" aggregates (k of 5 or more learners) to the nightly content agents. With minors on, children's rows would be counted. Aggregate, de-identified product improvement is probably not "tracking ... of children", but decide explicitly: either exclude `role = 'child'` and minor years, or name it in the parent notice.

### 1.4 Exemptions (Rule 12, Fourth Schedule)

Rule 12 lifts **s.9(1) and s.9(3)** (not s.9(2)) for the classes in Part A and the purposes in Part B, "subject to such conditions".

| Exemption | Text | Does ExamStdy fit? |
|---|---|---|
| Part A item 3: "A Data Fiduciary who is an educational institution". Condition: "Processing is restricted to tracking and behavioural monitoring— (a) for the educational activities of such institution; or (b) in the interests of safety of children enrolled with such institution." Note (c): "'educational institution' shall mean and include an institution of learning that imparts education, including vocational education". | **Unlikely, so don't rely on it.** ExamStdy is a self-serve online practice website with no enrolment, teachers, recognition or affiliation. Whether "institution of learning that imparts education" covers an ed-tech or coaching business is untested. The PIB summary ("limited exemptions for essential purposes such as ... education") is not law. Even if it applied, the condition limits the exemption to tracking and monitoring for educational activities. Whether it also removes the s.9(1) consent duty for everything else is unclear. Lawyer (Q4). |
| Part A item 5 / Part B items 1, 2, 4 (school transport, legal duties, state benefits, real-time location) | Not relevant. |
| Part B item 3: "For the creation of a user account for communicating by email". Condition: "the use of which is limited to communication by email". | **No.** A practice account isn't limited to email communication. |
| Part B item 5: keeping detrimental information or ads from the child | Marginal (content filtering only). |
| **Part B item 6:** "For confirmation by the Data Fiduciary that the Data Principal is not a child and such observance of due diligence under rule 10". Condition: "restricted to the extent necessary for such confirmation or observance". | **Yes, and useful.** It covers the age question at sign-up and the processing needed to verify the parent (for example a DigiLocker age token). That processing doesn't itself need prior parental consent, as long as it stays limited to that purpose. |

**Conclusion:** plan as if **no exemption applies** to the child's practice account. Verifiable parental consent is needed before any child data is stored on the server, and s.9(3) applies in full.

### 1.5 Commencement: what applies when

| Date | What comes into force | Source |
|---|---|---|
| 13 Nov 2025 | Rules 1, 2, 17 to 21 (the Data Protection Board). Act provisions on setting up the Board. | Rules r.1(2) (read); DLA Piper for the Act |
| **13 Nov 2026 (in force since last week)** | Rule 4 and the Act provisions on Consent Managers | Rules r.1(3) ("one year after"); DLA Piper |
| **13 May 2027** | Rules 3 (notice), 5 to 16 (security r.6, breach r.7, retention and one-year logs r.8, contact r.9, **verifiable consent r.10**, r.11, **child exemptions r.12**, SDF r.13, rights r.14, transfers r.15, research r.16), 22 and 23. "All other substantive provisions" of the Act, which on that reading includes **s.9** and the general consent and notice duties (ss.4 to 8). | Rules r.1(4) ("eighteen months after"); DLA Piper for the Act |

Notes:
- **Today, s.9 is very likely not yet in force.** A minors release in (say) Q1 2027 would run for a few months before 13 May 2027. **Build to the May 2027 standard from day one.** Changing the consent method after children's data is already held would mean re-verifying every parent, and accounts made under a weaker method would stay exposed.
- Check for any later notification that changes these dates (Q5). I can't open the MeitY site's notification list from here, and I have seen industry reports of proposals to shorten the timeline (**verify**).
- **Territorial scope:** Act s.3(a) covers processing of digital personal data "within the territory of India". Our database is in Mumbai (Supabase `ap-south-1`). On a plain reading, a 15-year-old in the UK whose data we store in Mumbai is also a "child" under DPDP. **So the under-18 verifiable-consent rule is likely a global floor for us**, with local laws on top (Q6).

---

## 2. Other markets (high level) and first-release scope

| Market | Rule | What it would take to allow minors there | Recommendation for release 1 |
|---|---|---|---|
| **United States** | COPPA, 16 CFR 312 (amended; effective 23 June 2025, compliance 22 April 2026). Under 13: verifiable parental consent by a 312.5(b)(2) method. **Email plus and text plus are available only to an operator that does not "disclose" children's data** (312.5(b)(2)(viii), (ix), read today). Also: a direct notice (312.4(c)), an online notice that names the operator with **name, address, telephone and email** (312.4(d)(1)), a written security programme (312.8), and a written retention policy (312.10). 13 to 17: no federal rule, but state laws (New York Child Data Protection Act; Maryland Kids Code; California AADC, partly enjoined: **verify** status). | The card method is already built (`consent.js` `card`, Stripe), but the owner wants to stay anonymous, and 312.4(d)(1) needs the operator's identity and phone. US exams (SAT) aren't the current focus. | **Exclude.** No accounts for anyone under 18 with country US or a US territory. Never allow under-13 anywhere. |
| **United Kingdom** | UK GDPR Art. 8 (ISS consent age 13); ICO Age Appropriate Design Code (15 standards, under-18s, services "likely to be accessed" by children): DPIA, best interests, age-appropriate application, transparency, detrimental use, high privacy by default, data minimisation, no profiling by default, parental controls with a sign to the child, nudge techniques (**verify** against the ICO page, 403 today). The Data (Use and Access) Act 2025 adds a duty to consider "children's higher protection matters" for ISS (**verify**). | DPIA, a child-facing notice for ages 13 to 17, an Art. 27 UK representative (we have no UK establishment), transfer terms to India. | **Exclude** in release 1 (guest mode only, as today). Note that the AADC can apply to guest mode today if UK children are likely to visit; low risk at current traffic. |
| **EU/EEA** | GDPR Art. 8 (read today): consent is lawful from 16; member states can lower it to no less than 13; "reasonable efforts to verify" parental consent. France: joint consent of the minor and the parent under 15 (**verify**). An Art. 27 EU representative is needed. Transfers to India need SCCs. | A per-country age table (exists: `consent.js`), joint consent for France, representative, DPIA. | **Exclude.** |
| **Other countries** | Many define a child as under 18 (South Africa, Indonesia, Nigeria, Kenya, Egypt, Sri Lanka; see the 2026-10-07 N1). | Country-by-country advice. | **Exclude.** |

### Recommended first-release scope

1. **India only.** Child profiles only where the parent's country is IN **and** at least one corroborating signal holds (browser time zone `Asia/Kolkata`, and/or the parent's verified mobile is +91 or their DigiLocker check succeeded). Anyone else under 18 keeps today's device-only guest mode.
2. **Ages 13 to 17.** Under 13 stays guest-only everywhere. That avoids COPPA exposure from a mis-declared US child and keeps the product to secondary-school ages (class 8 to 12). DPDP's duties are the same at 13 and at 17, so a higher floor (for example 15 to 17, class 10 to 12, which covers the JEE and NEET target) shrinks the population without reducing the legal work. It's an owner choice. **A 16 to 17 pilot is the most conservative option** if the owner prefers it.
3. **Parent-created child profiles only (Rule 10 Case 4)**, as the parked design already does: the parent signs up as an adult, is verified (section 4), consents per child, and creates the child's profile. **No child email, phone, Google sign-in or photo.** The child signs in with a code and PIN (`family` `child-signin`). No self-sign-up by a child that then waits for a parent, because that path stores the child's data before consent.
4. **No disclosure to third parties.** No tutor or teacher sharing for child profiles in release 1 (keep `sharingAllowedFor` false for every India method). Reports go only to the verified parent.
5. **No payments by children.** If plans are on, the parent is the buyer (Indian Contract Act s.11: a minor can't contract; `parent.js` P7 already has the parent pay).
6. **Behind `FEATURES.minorAccounts` and the server setting**, switched on only after the lawyer's sign-off on Q1, Q3 and Q4.

---

## 3. What must change across the product if minors are allowed

Each item gives a requirement, where it lives today, and its status.

### 3.1 Visit counting (`track.js`, `20261119000001_site_stats.sql`)
- **Keep:** nothing sent from a child session (`minorHere()` covers child accounts), from device-guest mode, or after an under-18 birth year is entered. Tests must cover a **child signed in on a family computer**, a **parent's "View as <child>"** read-only view (treat it as a minor context and send nothing there), and a parent signed in after a child on the same browser (failing safe by sending nothing is acceptable).
- **Parent sessions** are adults. Full events are allowed there, but **the events must not carry anything about the child** (no child id, exam enrolment or pack derived from the child). The simplest rule: bare counts only on the parent dashboard.
- **No counter for "under-18 refusal" or "child added"** in site stats. Count families only as an aggregate from the database (number of child profiles), never as an event from the browser (2026-11-17 C8).

### 3.2 M0 ad attribution (`backend.js` `acqFromUrl`/`recordAcquisition`, `account` function `acquisition`, `20261123000001_acquisition.sql`)
- **Must never tag a minor.** The database guards (`not is_minor_year`, `role = 'student'`, `consent_status = 'not_required'`) already exclude child and parent roles. Keep a test that fails if a `role = 'child'` or minor-year profile gets an `acq_*` value.
- **Parent accounts: don't attribute them in release 1.** A parent's ad click tied to the creation of a child profile is, in substance, a measure of which ad produced a child's account. That's arguable under s.9(3), and the gain is small. If the owner wants parent attribution later, store it on the parent profile only, never joined to child rows, and get a lawyer's view first.
- `add-child` must not read `location.search` or any UTM.
- **M1 (Conversions API) stays BLOCKED** (2026-11-17), and doubly so once children exist. Nothing about parents of minors goes to Meta.

### 3.3 Meta ads, landing pages and profiles
- **Targeting:** stay adults-only. Ads for parent accounts should target parents (for example 30 to 55, India), with creative written to parents ("Your child's JEE practice, with you in control"). **Never** target 13 to 17-year-olds, even with Meta's age-and-location-only teen targeting (my understanding is that Meta limits teen targeting to age and location; **verify** at `https://www.facebook.com/business/help/229435355723442`). An ad shown to a 16-year-old to get them to join is "targeted advertising directed at children" (s.9(3)). Keep JEE and NEET minimum ages at 19 or more for student-facing ads (2026-11-17 C7). No lookalikes or custom audiences built from parents' emails.
- **"18+" wording must be replaced everywhere at once** when the flag goes on, or it becomes false:
  - `privacy.html:50, 53, 62, 94 to 100` ("Accounts are for students aged 18 and over").
  - `core/runner.js:1022`, `core/workspace.js:272, 350, 505 to 511` (the guest notes; the minorAccounts variants already exist).
  - Ad image footers and end cards "For students 18+" (`marketing/examstdy/ads/2026-11-17-launch-campaign.md`), the profile cover "Accounts 18+", the About text, the pinned post and the IG bio (`marketing/examstdy/now-stage.md:88, 101, 117, 215, 223`).
  - The DM reply to under-18s (`now-stage.md:269`).
  - New wording, for example "Students under 18 in India: a parent signs up and adds you." It must stay **neutral on the age screen**: don't show the threshold before the birth year is entered (2026-10-07 F2; 2026-11-17 F4). Running ads stay adults-only even after the copy changes.
- **Live ads and the switch:** pause or update every ad set whose creative says "18+" **before** flipping the flag, and keep evidence (screenshots) of the audience panels.

### 3.4 Social DMs and comments (`now-stage.md` section 3; `privacy.html:101, 125, 139`)
- **Keep:** one general reply to anyone who says they are under 18, no UTM link, then delete the thread; hide under-18 comments. A child's data in a DM is still a child's data, and getting a parent's consent inside Meta's inbox isn't possible.
- **Allowed change:** the reply may say "Ask a parent to sign up at examstdy.com" (plain domain, no UTM, no follow-up). Never ask the child for the parent's contact details in a DM.
- A DM from a **parent** about their child is fine: reply, keep it 90 days, and never copy the child's details out of Meta.
- 2026-11-18 privacy-social Q2 (can s.7 "legitimate uses" cover a child's voluntary message without s.9 consent?) and Q4 (retention of hidden comments) are still open.

### 3.5 Emails and reports to parents (`_shared/templates.js` parent-report, `daily-report`, `family-mail.ts`)
- **Recipient:** only the verified parent's email, never a contact the child adds. The child can't add contacts (enforce on the server).
- **Default:** weekly, chosen by the parent at add-child, with **off** available. Not daily by default (ICO Standard 7 high privacy by default as a benchmark; also s.9(3) caution).
- **Sign to the child:** a visible "Your parent gets a weekly summary" line on the child's dashboard (ICO Standard 11 as good practice). Tell the child what the parent sees.
- **Content:** questions answered, minutes, accuracy by topic, estimated scores labelled as estimates. No session times of day, no "your child was online at 1 a.m." style monitoring, no free text the child wrote.
- **Each email:** the withdraw-and-delete link, the privacy contact, a link to the notice, and how to complain to the Data Protection Board (Rule 3(c)). No marketing in report emails; marketing to parents only with separate opt-in.
- **Held accounts:** `daily-report` must skip held, unverified or withdrawn profiles (2026-11-17 F5; check `20261118000002_reports_skip_held.sql` covers child profiles).
- **The exam builder "email me when ready"** stays adults-only (`exam_build_adult`, `20261118000004_exam_builder.sql:138 to 146`). Good: keep it that way, and let a parent request on the child's behalf instead.

### 3.6 Data minimisation (DPDP s.6(1) "limited to such personal data as is necessary"; COPPA 312.7 as benchmark)
- **Child profile:** nickname (not the full name; say so in the form), birth year (not the date), exams, PIN hash, progress keys already whitelisted by `progress_key_ok()`. No email, phone, school, city, photo or gender.
- **Parent:** email, verified-adult result (yes/no, method, date, provider transaction reference), and a mobile number only if OTP is the chosen method. **Never store an Aadhaar number, a document image or the full DigiLocker document.** Store the minimum result.
- **No free-text fields that sync from a child:** check notes, content reports (`content_reports`: limit child accounts to fixed reasons, or block free text), and exam requests (the server already refuses names that look like contact details; the waiters list stays adults-only).
- **Google sign-in** is never offered to a child profile. The parent may use it (the name and picture are stripped: `strip_auth_profile`).
- **Logs:** Supabase Auth audit logs and Render request logs will hold child IPs. State this in the notice.

### 3.7 Retention (DPDP s.8(7) erase when the purpose is served or consent is withdrawn; Rule 8; Rule 6(1)(e))
- **Child data:** deleted on the parent's removal (`remove-child`: exists), on parent account deletion (exists), on withdrawal of consent, and after a set period of inactivity. Suggest **12 months** for children (shorter than the 24 months for adults), with a notice to the parent **at least 48 hours before** (Rule 8(2) applies by law only to Third Schedule classes, but it's a cheap good practice).
- **Unverified parents:** a pending parent who never completes verification within 7 days is deleted. No child profile may exist before verification (the order of steps in `add-child` must enforce this on the server).
- **Consent records:** keep minimal, non-cascading records (method, notice version, timestamps, withdrawal) for a period the lawyer sets.
- **Rule 8(3) and Rule 6(1)(e) (from 13 May 2027):** a **minimum of one year** of "personal data, associated traffic data and other logs of the processing". This **conflicts on its face** with "delete everything at once" for a child. Lawyer (Q7): does it require keeping the child's practice data for a year after a parent deletes it, or only processing logs? Suggest keeping only the logs and consent record, not the progress.
- Backups and point-in-time recovery: state the period (the 2026-11-17 F3(d) placeholder is still open).

### 3.8 Privacy notice and consent notice versions
- **A new, standalone parental consent notice** (Rule 3, from 13 May 2027, but write it now): "presented and understandable independently", with an **itemised description** of the child's data, the specific purposes, the link to withdraw "with the ease of doing so being comparable to that with which such consent was given", rights, and how to complain to the Board. Offer it in **English and Hindi** at least (Act s.5(3): English or any Eighth Schedule language on request; Marathi is sensible for the MPSC audience).
- **A child-facing summary** written for a 13-year-old (what's saved, who sees it, how to ask a parent to delete).
- **`privacy.html`:** rewrite "Under 18" (lines 93 to 101), the Data table (child rows, parent verification rows), Processors (any SMS gateway, DigiLocker or aggregator, Razorpay if used for the check), Retention (section 3.7), and the Rule 9 contact. The owner stays anonymous (memory rule), so the contact is a role (privacy@). Whether a role-based contact satisfies Rule 9's "business contact information of ... a person who is able to answer" is a lawyer question (Q8).
- **Versions:** bump `CONSENT_NOTICE_VERSION` in `consent.js:29` **and** `_shared/templates.js` (the unit test checks they match), and `PRIVACY_UPDATED` in `_shared/brand.js`. Store the parental notice version per child (`consent_records.notice_version`). Notify existing adults in the app of the change. **Re-consent every parent** whenever the parental notice changes materially.
- Ship the notice **before** the code that collects the new data, as with M0.

### 3.9 Account deletion and rights by the parent
- **Exists:** remove a child (`parent.js:309 to 314`, `family` `remove-child`, with any plan cancelled first), delete the parent account and every child, and download the parent's data.
- **Needed:**
  - **Confirm the export includes each child's data** (2026-11-17 F4: `exportMyData` vs `listChildren`; not verified).
  - **A per-child download** ("Download Aarav's data").
  - **Correction** (rename and birth-year fix by the parent; the birth year is locked on the server today, so add an admin or parent path).
  - **Withdrawal of consent** that stops processing at once and deletes the profile. Removal already does this. Make sure withdrawal by email link works without signing in.
  - **A documented answer time** of at most 90 days by law (PIB; Rule 14). Promise 30.
  - **Nomination** (Act s.14). It applies to the parent's own data. Low priority.
  - **Deletion reaches the processors:** Resend email logs, Razorpay customer records (keep what tax law requires), and the DigiLocker or aggregator transaction (keep only the reference).
- **When the child turns 18:** decide what happens. Suggest: the child is invited to take over the profile with their own email and consent. Until they do, the parent stays in control. Don't change it automatically.

### 3.10 Other items that come with minors
- **Security programme** (Rule 6, from May 2027; COPPA 312.8 as a model): written, with access control and 2FA for admins (the Meta Page too: 2026-11-18 F6), logs kept one year, a breach plan with **72-hour Board notice** (Rule 7(2)(b)), and DPAs with every processor (Rule 6(1)(f)).
- **DPIA:** write one before launch (it's an ICO expectation, and it's good evidence of due diligence under DPDP).
- **Payments:** prices in INR with GST, the parent pays, easy cancellation (exists in `parent.js`), and RBI e-mandate rules for auto-renewing plans (**verify** with Razorpay).
- **Advertising to parents (India):** the CCPA "Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024" (**verify** they apply to online test-prep) restrict rank, selection and success claims. Keep the current "no rank or selection claims" rule.
- **No school contracts** in release 1. A school deal would change who the Data Fiduciary is and could bring in the educational-institution exemption. It needs its own review.
- **College Board marks:** irrelevant to an India-only JEE/NEET release, but the SAT tagline and footer issues (2026-11-17 F1) still apply to any page that shows them.

---

## 4. Parent verification options for India, ranked

"Strength" means how well it shows the parent is an **identifiable adult** under Rule 10. It isn't a legal opinion. Costs are rough orders of magnitude and should be **verified** with providers.

| Rank (by strength) | Method | Rule 10 hook | Strength | Friction for the parent | Cost | Third party? | Notes |
|---|---|---|---|---|---|---|---|
| 1 | **DigiLocker identity and age check** (the parent signs in to DigiLocker and shares the minimum: name plus date of birth or an "over 18" result) | (b)(ii) "virtual token ... verified by a Digital Locker Service Provider"; named in Cases 2 and 4 | **Highest.** The rule names it. | Medium: needs a DigiLocker account with an Aadhaar-linked mobile. Most Indian adults can do it in about 2 minutes, but it drops some users. | Direct onboarding as a DigiLocker Requester through NeGD/MeitY may be free but involves an application, agreements and a security review (**verify**: `https://www.digilocker.gov.in/web/partners/introductions`). Aggregators (for example IDfy, Signzy, Digio, Setu: **verify**) offer it as an API, often for a few rupees to tens of rupees per check. | **Yes** (DigiLocker/NeGD, or an aggregator acting as a processor) | Request the smallest scope. Never store the Aadhaar number or document. Keep result, date and transaction id. Make sure the aggregator deletes on its side. This is the method the parked code's `verified_adult` slot was planned for. |
| 2 | **Video call or manual ID check** by trained staff | (b)(i) with due diligence | High | High (booking a call) | High (staff time) | No (if done in-house) | Doesn't scale. The owner's anonymity makes it awkward. Not recommended. |
| 3 | **Small card or UPI charge** (for example ₹1 to ₹2 through Razorpay, refunded at once), or **the parent's first real purchase** | (b)(i) plus due diligence; later (a) "reliable details ... available with the Data Fiduciary" | Medium. Indian banks issue debit cards and UPI to minors (junior accounts, delegated UPI), so a payment proves less than in the US. The payer's name from the bank is a useful identity signal. | Low to medium | Gateway fee of about 2% plus refund handling, close to nothing per check. Needs Razorpay live (P7 is still off). | **Yes** (Razorpay, already a processor) | Fits well if paid plans exist: the parent is the buyer anyway. On its own, probably not enough for Rule 10 (lawyer). Good as a second factor. |
| 4 | **OTP to the parent's mobile** (+91) | (b)(i) plus due diligence | Medium-low. Indian SIMs need KYC to an adult, often the parent, but the child often holds that phone. It proves control of a number, not adulthood. | Low | About ₹0.1 to ₹0.3 per SMS, plus **TRAI DLT registration** (entity, sender header, template), which takes days to weeks (**verify**). WhatsApp OTP is an alternative. | **Yes** (SMS gateway, for example MSG91 or Twilio) | Also a strong India signal (+91) for the release-1 geo-gate. A good second factor. Adds a new data item (mobile). |
| 5 | **Self-declared identity and age details** (the parent's full name, date of birth, and a declaration of being the parent or guardian), with a confirmed email | (b)(i) "voluntarily provided ... by the individual" | Low, unless backed by due diligence. Whether it's enough on its own is the core of Q1. | Low | Nil | No | The cheapest option the rule's wording might allow. Plan it as a layer, not the whole method. |
| 6 | **Email plus** (today's `email_plus`: confirmed email, a tick per child, a confirmation email) | none directly | **Lowest.** Shows neither adulthood nor identity (2026-10-07 F1; 2026-11-17 L1). | Lowest | Nil (Resend) | Resend (already) | **Not acceptable on its own** for India once Rule 10 applies, and I advise against launching with it even before May 2027. |
| — | Aadhaar offline e-KYC (XML or secure QR uploaded by the parent) | (b)(ii)? | High technically | Medium-high | Nil | No (UIDAI) | Handling Aadhaar data brings Aadhaar Act s.29 and regulation limits, and a breach would be serious. **Not recommended.** Prefer DigiLocker's minimal-scope share. |
| — | Registered Consent Manager (Rule 4, in force since 13 Nov 2026) | consent via a Consent Manager | Unknown | Unknown | Unknown | Yes | None registered that offer parental consent that I know of (**verify** on the Board's site). Watch for later. |

**Recommended method for release 1:** **DigiLocker age/identity check (rank 1) as the main route**, with **mobile OTP (rank 4) plus self-declared name and date of birth (rank 5)** recorded as supporting signals and as the geo-gate. If the lawyer confirms that (b)(i) with due diligence is enough (Q1), a **card/UPI ₹1 check plus mobile OTP plus declaration** could be the cheaper route, with DigiLocker offered as the alternative. Keep `email_plus` only as the email-confirmation step inside these, never as the method.

Implementation notes for the developer (requirements, not code review):
- Add `verified_adult` (or `digilocker`, `otp_card`) to `CONSENT_METHODS` and the database's `consent_method_for()`. Return it for `IN`. Leave `email_plus` unavailable for `IN`.
- **Verify first, then allow add-child.** The `family` `add-child` action must refuse unless the parent's verification is recorded on the server (not a flag the browser can set).
- Store on the parent: `verified_method`, `verified_at`, `provider_ref`, and `verified_adult = true`. Never store raw identity documents.
- Re-verify when the parent changes email or phone? A lawyer decision. At minimum, re-verify if the account is recovered through support.

---

## 5. Open questions for a lawyer (India first)

1. **Rule 10(1)(b)(i):** for a parent who is new to the platform (Cases 2 and 4), are identity and age details "voluntarily provided by the individual" (self-declared name and date of birth), plus due diligence such as a ₹1 card/UPI check and a +91 OTP, enough? Or does the Illustration require government-issued details or a DigiLocker token? Source: Rules 2025, r.10 and the Illustration.
2. What does "an adult who is identifiable **if required in connection with compliance with any law** for the time being in force in India" mean? Does it narrow when identifiability is needed?
3. **s.9(3):** are (a) adaptive practice and a study plan built from a child's answers, (b) weekly progress emails to the parent at the parent's request, and (c) aggregate, k≥5 chapter statistics used to plan content, "tracking or behavioural monitoring of children"?
4. **Fourth Schedule Part A item 3:** can an online exam-practice platform be an "educational institution" ("an institution of learning that imparts education, including vocational education")? If so, does the exemption remove the s.9(1) consent duty for the account itself, or only allow educational tracking?
5. **Commencement:** confirm that s.9 and Rules 3, 5 to 16 commence on 13 May 2027, and that no later notification has changed this. Is there any risk in holding children's data before then under a method that won't meet Rule 10?
6. **Territorial scope:** with all data processed in Mumbai, does DPDP's under-18 rule apply to foreign students (s.3(a))? Would that make "India only" a choice of convenience rather than a legal boundary?
7. **Rule 8(3) and Rule 6(1)(e):** after a parent deletes a child's profile, must we keep the child's personal data for one year, or only logs of the processing and the consent record?
8. **Rule 9 and anonymity:** is a role-based contact (privacy@examstdy.com) with no named person enough as "business contact information of ... a person who is able to answer"? Does the operator need to be a registered entity (company or LLP) before handling children's data?
9. **DigiLocker:** may a private ed-tech business onboard as a Requester for parental age verification, and what scope is the minimum? If we use an aggregator, is it our Data Processor, and what must the contract say?
10. **Parenthood:** is a declaration by the verified adult that they are the parent or lawful guardian enough, or is more due diligence expected?
11. **DMs and comments from children on Facebook and Instagram** (carried forward): can s.7 legitimate uses cover a single reply to a child's unsolicited message without s.9 consent?
12. **Parent attribution:** would tagging a parent's account with the ad that brought them, when that parent then adds a child, count as targeted advertising directed at children?
13. **Contract law and payments:** with the parent as buyer and the child as user, what terms should the parent accept for the child (Indian Contract Act s.11)? Do the auto-renewal rules (RBI e-mandate) need anything special?
14. **Coaching advertising guidelines (CCPA 2024):** do they apply to ExamStdy's ads to parents and students, and what claims do they restrict?
15. **UK and EU (later releases):** the Art. 27 representatives, the AADC's reach to today's guest mode, and which legal basis to use (contract or consent) so that Art. 8 does or doesn't apply.
16. **US (later releases):** whether to open to US teens (13 to 17) under the state laws, given that under-13s stay excluded.

---

## 6. Conditions before `minorAccounts` goes on in production (checklist)

1. A lawyer's written view on Q1, Q3, Q4 and Q7 at minimum.
2. A Rule 10 method implemented on the server (section 4), with `email_plus` unavailable for `IN`, and add-child refused until verification is recorded.
3. A geo-gate: IN plus a corroborating signal. Everyone else under 18 stays in guest mode. Under-13 stays guest-only everywhere.
4. No tutor or third-party sharing for child profiles. Reports go only to the verified parent, weekly by default, with a visible sign to the child.
5. `track.js`, M0 and `agent_priority_signals` behaviour as set out in sections 3.1, 3.2 and 1.3, with tests for each.
6. A new parental consent notice (English and Hindi), a child summary, a rewritten `privacy.html`, version bumps, published **before** the code.
7. Retention rules (section 3.7) in `run_retention` and the notice. Export that includes each child's data (confirmed by test).
8. Written security programme, DPIA, breach plan, and DPAs with every processor (Supabase, Resend, Render, Razorpay, DigiLocker or aggregator, any SMS gateway).
9. All "18+" copy updated in the same release (section 3.3). Ads that say "18+" paused or replaced first. Ad targeting stays adults-only.
10. Tester PASS and compliance PASS on the release, then a live end-to-end test with test parents and children that are deleted afterwards.

## External requests

None reviewed in code for this brief. A minors release would add, depending on the method chosen: **DigiLocker / NeGD or an identity aggregator** (receives the parent's DigiLocker sign-in and the shared identity or age fields), **an SMS gateway** (receives the parent's mobile number and OTP text), and **Razorpay** for the card/UPI check (receives the payer's card or UPI details and contact). Each must be listed in the notice and covered by a DPA. Nothing may be loaded on a child's screens beyond what loads today (`*.supabase.co`, `www.desmos.com` for the calculator).
