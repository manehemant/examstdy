# Teen self-sign-up: rules spec (branch signup-first, after 92e95aa)

- **Date:** 2026-11-21
- **Owner decision (2026-11-21):** "A, let 13–17 sign up themselves". Outside India, students aged 13 to 17 may create their own account with no parent step.
- **Builds on:** reports/compliance/2026-11-21-signup-first.md (F1 to F9; this spec replaces the age wording in F1 lines 50, 53 and 101, and the F8 DM text), 2026-11-19-parent-accounts-requirements.md, 2026-11-19-minors-*.md.
- **Verdict for the change as specified:** CLEAR WITH NOTES, but only if the blockers in section 4 ship in the same deploy.

This is not legal advice, and it does not declare the design legally safe. The owner has decided to launch without a lawyer's review, so the questions in section 5 stay open.

---

## 1. Age rules by country

### 1.1 The rule the code applies

- **Under 13: no account, in every country.** COPPA needs verifiable parental consent under 13 (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule), and the owner can't stay anonymous under that route (312.4(d)). No under-13 route exists anywhere, India included.
- **India (IN), 13 to 17: parent route only (existing family accounts). They can never sign up on their own.** See 1.3.
- **Everywhere else:** a person can sign up on their own if they have reached `SELF_SIGNUP_AGES[country]`. **Countries not listed: 18.**
- **Use the birth-year rule, as for 18 today** (consent.js `needsConsent`/`isUnder18`): self-sign-up is allowed only when `thisYear - birthYear > minAge`. So where the minimum is 13, a student can sign up from 1 January of the year they turn 14. We collect no birth month, and this keeps that true. Do **not** ask for a month to let 13-year-olds in earlier.
- **Keep `is_minor_year()` / `isUnder18()` as they are (under 18).** All the under-18 protections in section 2 key off them, and the existing exclusions (acquisition, admin_learning_stats, track.js) already use them. The new gate is a **separate** function.

### 1.2 Table (`consent.js`, new `SELF_SIGNUP_AGES`, `SELF_SIGNUP_DEFAULT = 18`)

The EEA and UK figures repeat `CONSENT_AGES` in consent.js (GDPR Art. 8: https://gdpr-info.eu/art-8-gdpr/; UK GDPR Art. 8 / DPA 2018 s.9: https://www.legislation.gov.uk/ukpga/2018/12/section/9). The others are conservative readings of national guidance. Rows marked *verify* rest on guidance, not a fixed statutory age.

| Min age | Countries (ISO) | Basis |
|---|---|---|
| 13 | US + PR, GU, VI, AS, MP, UM | COPPA covers under 13 only. US state minors' laws apply to 13–17 (section 2 meets their common duties; Q3) |
| 13 | GB | UK GDPR Art. 8 / DPA 2018 s.9; ICO Children's Code applies to all under-18s |
| 13 | BE, DK, EE, FI, LV, MT, PT, SE, IS, NO | GDPR Art. 8 national ages |
| 13 | SG | PDPC advisory guidelines (13+ can generally consent) *verify* |
| 14 | AT, BG, CY, IT, LT, ES | GDPR Art. 8 |
| 14 | CA | Quebec Law 25 s.4.1 (under 14 needs a parent); we can't tell the province, so 14 nationwide *verify* |
| 14 | KR | PIPA s.22-2 (under 14 needs a parent) |
| 15 | CZ, FR, GR, SI | GDPR Art. 8 |
| 15 | AU | OAIC APP guidelines B.57–58 (15+ presumed to have capacity) *verify* |
| 16 | HR, DE, HU, IE, LU, NL, PL, RO, SK, LI | GDPR Art. 8 |
| 16 | CH | revFADP: no fixed age, capacity of judgement *verify* |
| 16 | JP | APPI guidelines Q&A (around 12–15 needs a guardian) *verify* |
| 18 (parent route 13–17) | IN | DPDP Act 2023 s.2(f), s.9 |
| 18 (no route under 18) | **every other country (default)** | Many of these set 18 or require a guardian for minors (e.g. ID, MY, LK, NG, KE, ZA, EG, TR), or the position is unclear (e.g. AE, SA, QA, BR under ECA Digital, CN, NZ). Add a country only after a compliance check. |

```js
const SELF_SIGNUP_DEFAULT = 18;
const SELF_SIGNUP_AGES = { /* table above; IN: 18 */ };
function selfSignupAge(c) { return SELF_SIGNUP_AGES[c] ?? SELF_SIGNUP_DEFAULT; }
// true when born in birthYear is old enough for an own account in country c
function canSelfSignup(birthYear, c, year) { const now = year || new Date().getFullYear(); return now - birthYear > selfSignupAge(c); }
```
Each row's `basis` string should stay in the code, as `CONSENT_AGES` does.

### 1.3 Routing on the age step

| Entered | Route |
|---|---|
| `canSelfSignup` true | Sign-up (under 18 → teen account, section 2) |
| IN, 13–17 (`thisYear - by >= 13`) | Existing parent route ("parent-needed"), unchanged |
| Under 13 (any country, IN included) | Kind block: message M1 |
| 13+ but below the country's minimum (not IN) | Kind block: message M2. No parent route outside India (the parked email-plus / card consent flows stay off) |

Keep the 92e95aa behaviour in both block cases: set `satprep:minor-seen`, don't keep the birth year or country, and delete any Google or email-link sign-in that was started.

### 1.4 Why India 13–17 stays on the parent route

India's DPDP Act defines a "child" as anyone under 18 (s.2(f)). It requires **verifiable consent of the parent or guardian before processing any personal data of a child** (s.9(1)), and it bans tracking, behavioural monitoring and targeted ads directed at children (s.9(3)). The obligations take effect with the DPDP Rules (privacy.html already says 13 May 2027; Rule 10 on verifiable consent). If India 13–17 self-registered now, every one of those accounts would have to be moved under a verified parent or deleted by May 2027. That conflicts with the family-account design that is already live (0989c34) and with the published notice. So India 13–17 stay with a parent, and Indian under-13s stay blocked. (Source: https://www.meity.gov.in/data-protection-framework. Re-check the Gazette for the commencement date.)

**Country-switch risk:** country is self-declared and can't be changed later. A 15-year-old in India could pick another country. Fix soon (not a blocker): if the browser's time zone guesses IN (consent.js `byTz`), the person is 13–17 and picks a country other than IN, ask once without blocking: "Do you live in India? Students in India under 18 join through a parent or guardian's account." Offer "Yes, I live in India" (parent route) and "No".

---

## 2. A self-registered 13–17 account

### 2.1 Collect and do (implementation rules)

| Area | Rule for a self-registered student who is under 18 (`isUnder18`, role student) |
|---|---|
| Sign-up data | Same as an adult: email, password (or email link), birth year, country, optional grade, time zone. Nothing more. Never phone, name, school or photo |
| Google sign-in | Not offered after an under-18 birth year (minor-seen already stops the script loading). Sign-up is by email only |
| Consent status | `not_required` (they meet their country's age). Server-side gate, section 4 B1 |
| Practice, sync, mocks, plan, chart, download, delete | As for an adult. The account must sync (today `canSync`/`account_held` refuse under-18s: change this to "under-18 and not `canSelfSignup` → held") |
| Visit counting | **Yes, the rule stays: nothing is counted from an under-18's browser.** That includes a teen's own signed-in account and the browser after it (track.js `minor()` via `minorHere()`, minor-seen). No change needed: verify with a test |
| Ad links (acq tags) | Never saved for under-18s (backend.js:753, :2029 already). Keep |
| Content planning, admin learning stats, agent priority signals, acquisition stats | Exclude under-18s (already by `is_minor_year()`; the tester checks `agent_priority_signals` too) |
| Marketing | **No marketing or promotional email, push or in-app promotion to under-18 accounts, not even with a tick box. Don't offer the box.** Service emails they ask for are fine: sign-in, the exam-ready email they ticked, deletion confirmations |
| Plans and prices | Never shown to an under-18 account (as for child profiles, core/plans.js:430). At a free limit, show "You've finished today's free practice. More tomorrow." with no upsell. Plans can be bought only by an account holder aged 18 or over |
| Progress reports to a parent or tutor | Allowed, **off by default**. The teen adds the email; the recipient must confirm (existing flow). Up to 3. No marketing in reports |
| "Report a problem" | As for adults (comment up to 500 characters, "don't put personal information" hint) |
| Nudges | No streak-loss emails or pushes, and no countdown or guilt wording, for under-18s (AADC standard 13). The streak display itself is fine |
| Birth-year edit | Allowed to any year that still passes `canSelfSignup` for their country. Otherwise refuse with: "If your birth year is wrong and you're younger than that, email privacy@examstdy.com." |
| Turning 18 | No action. Protections lift automatically when `is_minor_year` turns false (stated in privacy.html) |
| Accounts held earlier (under-18, pre-2026-11-18) | On the next sign-in, if `canSelfSignup` is now true and country ≠ IN, release the hold and show M5 once. Otherwise they stay held. If this isn't built, use privacy wording variant B |

### 2.2 Messages shown to minors (exact text; `{brand}` = BRAND.name)

- **M1, under 13 (all countries; replaces YOUNG_SUB).** "Thanks for wanting to practise with us. {brand} is for students aged 13 and over, so we can't set up an account for you yet. We haven't kept your birth year." For IN only, add: "From 13, a parent or guardian in India can add you to their own account."
- **M2, below the country's minimum (replaces ADULT_ONLY_SUB and index.html:130).** "Thanks for wanting to practise with us. In {countryName}, students can have an account of their own from age {minAge}, so we can't set one up for you yet. You can sign up from 1 January {birthYear + minAge + 1}. We haven't kept your birth year."
  - For default-18 countries, use: "Thanks for wanting to practise with us. We can't open accounts for students under 18 in {countryName} yet. You can sign up from 1 January {birthYear + 19}. We haven't kept your birth year."
  - If a sign-in had been started, keep the existing "started" line.
- **M3, India 13–17:** unchanged (account.js `showUnderage` "parent-needed" text).
- **M4, teen notice on the sign-up form** (shown when the age step is under 18; AADC transparency): "Because you're under 18, your account has extra privacy: we don't count your visits, never use your data for ads or marketing, and don't show you plans or prices. Your progress is private to you unless you choose to send reports to a parent or tutor. It's a good idea to tell a parent or guardian you're using {brand}."
- **M5, released held account:** "Good news: students your age in {countryName} can now have their own {brand} account, so your account is open again, with the extra privacy for under-18s."
- **Replacements for the old 18+ lines:**
  - runner.js:1157–1158 `under18Line` → "Students aged 13 and over can sign up. In India, under-18s join through a parent or guardian's account."
  - index.html:450 `homeCtaNote` → "Practice starts with a free account, so your progress is saved from the first question."
  - workspace.js:134 fallback → same as under18Line.
  - account.js:466 / backend.js:278 (`adults-only` error) → "You're not old enough yet to have an account of your own in your country."
  - account.js:1117 (held) → "This account is on hold because of your age and country, and nothing new is saved to it. You can download your data or delete the account."
  - index.html:1326 → delete the first sentence ("Accounts are for students aged 18 and over.").
  - Code comments that say "18 and over" (account.js:50, 65, 70; config.js:89; consent.js:25, 34): update them so they don't mislead the next reviewer.

### 2.3 privacy.html (exact replacements; line numbers at 92e95aa)

F1 of 2026-11-21-signup-first.md still applies to lines 55, 68, 79, 80, 87 and 93. **This section replaces F1's text for lines 50, 53 and 101**, and adds the rest. After the edit, no sentence may say accounts are "for adults" or "adults only". Set `PRIVACY_UPDATED` to the deploy date and update the hash test. `CONSENT_NOTICE_VERSION` stays as it is (the family consent notice doesn't change).

**Line 50:**
> Students aged 13 and over can have an account. Most can sign up themselves; in some countries the minimum age is higher (see "Under 18"). In India, students under 18 join through a parent or guardian, who adds them to their own account. <span data-brand></span> isn't for children under 13.

**Line 53:**
> If you're under 18, your account has extra protection from the start: we don't count your visits, never save ad links on your account, never use your data for marketing, advertising, profiling or planning our content, and don't show you plans or prices (see "Under 18").

**Line 63, "Why" cell**, up to "If your birth year is wrong…" (the rest is unchanged):
> To check you're old enough for an account of your own where you live (see "Under 18"), to give under-18s the extra protection described there, and, for a parent account, that you live in India. We don't ask for your full date of birth. You can correct your birth year in Settings (or on the parent page) to another year that still meets the minimum age for your country (for a parent account, 18 or over); your country can't be changed. If your birth year is wrong and you're younger than that, email privacy@examstdy.com.

**Line 75:** "Only if you're signed in with an adult account and tick" → "Only if you're signed in to your own account (not a child profile) and tick".

**Line 76:** "Plans are bought only with an account, so only by adults." → "Plans can be bought only by an account holder aged 18 or over (for a child profile, by the parent). Under-18s aren't shown prices or plan offers."

**Line 78:** "they're saved on your account only if you create an account (adults only)." → "they're saved on your account only if you create an account and are 18 or over."

**Lines 98–104** (the "Under 18" paragraph and the list up to the held-accounts item; line 105 is below):
> <p>Students aged 13 and over can use <span data-brand></span>. Because we ask only for your birth year, we count you as one year younger than the age you reach this year (you may not have had your birthday yet). So where the minimum age is 13, you can sign up from 1 January of the year you turn 14.</p>
> <ul>
> <li><b>In India, under 18:</b> Indian law treats everyone under 18 as a child and asks for a parent's consent, so we don't open accounts of their own for under-18s in India. From 13, a parent or guardian signs up with their own email and adds you to their account (see "Parents and child profiles").</li>
> <li><b>Elsewhere, from your country's minimum age:</b> you can sign up yourself. The minimum is 13 in the United States, the United Kingdom, Belgium, Denmark, Estonia, Finland, Iceland, Latvia, Malta, Norway, Portugal, Singapore and Sweden; 14 in Austria, Bulgaria, Canada, Cyprus, Italy, Lithuania, South Korea and Spain; 15 in Australia, Czechia, France, Greece and Slovenia; 16 in Croatia, Germany, Hungary, Ireland, Japan, Liechtenstein, Luxembourg, the Netherlands, Poland, Romania, Slovakia and Switzerland. In other countries, accounts of your own start at 18 for now, while we check the local rules.</li>
> <li><b>Extra protection for under-18 accounts:</b> nothing is counted from your browser (see "Visit counts"); we never save ad links on your account; your data is never used for marketing, advertising, profiling or planning our content; we don't send you marketing; you aren't shown plans or prices; and Google's sign-in isn't offered. Progress reports go to a parent or tutor only if you add them and they agree. When you turn 18, by the birth-year rule above, your account carries on and is treated like any other.</li>
> <li><b>Under 13, or under your country's minimum age:</b> we don't create an account, don't ask for your email and don't keep your birth year. If the sign-up was started with Google or an email link, that sign-in is deleted straight away; if that fails (for example, the connection drops), our server deletes it after a day.</li>
> <li>The birth year and country are asked each time someone signs up on a device. If a birth year under 18 is entered, the browser keeps only a note that it happened (satprep:minor-seen: no birth year, no country, nothing sent to us), so that from then on nothing is counted from that browser and Google's sign-in button isn't loaded there. The note is removed when an account of someone 18 or over signs in on that browser.</li>
> <li><i>Variant A (release built):</i> An account made for someone under 18 before 18 November 2026 and put on hold opens again at its next sign-in if it meets these rules; otherwise it stays on hold: nothing new is saved to it, and you can download its data or delete it. <i>Variant B (not built):</i> An account made for someone under 18 before 18 November 2026 is on hold: nothing new is saved to it, and after signing in you can download its data or delete it.</li>
> </ul>

(If F1's line 101 sentence about pre-21-November device practice is published, keep it as its own item after "Under 13…".)

**Lines 105 and 142** (under 18 on Facebook and Instagram):
> If you tell us in a message on Facebook or Instagram that you're under 18, we answer with general information only, never ask for personal details, and delete the thread within 7 days of our reply. If a comment says you're under 18, we hide it and reply, if at all, only with general information.

**Line 116:** "(our content planning uses adults' practice only)" → "(our content planning uses only the practice of account holders aged 18 or over)".

**Line 122:** "For an adult's account:" → "For your own account (not a child profile):".

### 2.4 Social rules (now-stage.md section 3, the C2 table, brand-voice.md:50)

- **Under-18 DM template (now-stage.md:269; replaces the F8 text). Exact text, no link:**
  > `Thanks for writing. Students aged 13 and over can use ExamStdy. In India, students under 18 join through a parent or guardian, who adds them to their own account. In some other countries the minimum age is higher, and the sign-up page explains. Please don't send us personal details here.`
  
  Then delete the thread within 7 days. The other rules stay: never start a DM, never ask age, school or contact, and no follow-up. Under 13: send the same reply, collect nothing and delete the thread.
- **Comment rule (now-stage.md:256):** replace "say 'Accounts are for students aged 18 and over'" with "say 'Students aged 13 and over can use ExamStdy; in India, under-18s join through a parent or guardian's account.'" "Never DM a minor" and "Never invite them to sign up" stay.
- **brand-voice.md:50, notes column:** "Accounts are for 18 and over (in India, 13 to 17 through a parent)" → "Accounts from 13 (higher in some countries; in India, under-18s through a parent). Ads target adults only."

---

## 3. Marketing

- **Removing "For students 18 and over" / "For students 18+" from ads, artwork and the footer is fine** once this release is live (render-ads.js:42 footer → `examstdy.com`; re-render the artwork, which sends it back to Meta review). Until the deploy, the 18+ line is still accurate, so remove it at the same time as or after the deploy, not before.
- **Targeting stays adult in Ads Manager:** `age_min` ≥ 18 on every ad set (UPSC stays 21–35). Meta allows teen ad targeting only by age and location (https://transparency.meta.com/policies/ad-standards/), and from May 2027 DPDP s.9(3) bans ads targeted at children in India. The rule stays: ads target parents and adults, never teens. The teen-signal pause rule in now-stage.md stays.
- **Ad copy must never tell an Indian under-18 to sign up themselves.** For JEE and NEET ads, which reach a 16 to 18 audience, any age line must be "In India, students under 18 join through a parent or guardian."
- **in-starter-upsc-2612-fb.json and -ig.json (also launch-campaign.md:232). Exact replacement:**
  - `primary_text`:
    > One short practice set a day for UPSC Prelims, with a hint and an explanation for every question, a study plan and a progress chart. Practice is with a free account, no card needed. Early practice: so far on modern Indian history, polity and CSAT. Geography, economy, environment, science and current affairs aren't covered yet. Independent practice, not affiliated with or endorsed by UPSC.
  - `description`: `Free account, no card needed`
  - Removing the question count is fine, because "Early practice" and the list of what isn't covered still disclose the limits. One condition stays open from F6: "one short practice set a day" must hold for the 13-day flight with the medium/hard bank after the no-easy floor. Content must confirm this before the ads resume.
  - Apply the same pattern to launch-campaign.md:248 (MPSC), :263 (JEE Main) and :276 (NEET-UG): drop "For students 18 and over:" and "With an account you also get", merge the plan and chart into the first sentence, drop the count, and add the India line above to JEE and NEET.

---

## 4. Release gate

### Must ship in the same deploy (BLOCK otherwise)

- **B1. The server enforces the gate, not just the browser.** The DB trigger `profiles_adults_only()` (20261118000001), `handle_new_user()`, `account_held()`, the birth-year edit function (20261202000001, `minor_year`), and backend.js `refusedYear`/`adultsOnly`/:2259/:2325/:1640–1655 must all use the same `self_signup_age(country)` table, with default 18 and IN = parent route only. Add an SQL twin of the table, plus a test that the JS and SQL tables match. A direct API sign-up with a 15-year-old's year and country DE must be refused; with GB it must be accepted.
- **B2. India 13–17 never get a self-account (server-checked), and under-13s get nothing anywhere.**
- **B3. Section 2.1 protections are live and tested for a self-registered teen:** zero visit-count beacons, no acq tags saved, no Google script, no plans or prices, excluded from admin stats and agent signals, no marketing opt-in shown.
- **B4. privacy.html as in 2.3 (and F1), with `PRIVACY_UPDATED` updated, in the same deploy.**
- **B5. Messages M1 to M4 and the 2.2 replacements**, so the UI doesn't say "18 and over" in one place while letting a 14-year-old sign up in another.

### Follow soon (not blocking)

- The country-switch prompt (1.4), and the light re-check of a changed birth year on a browser with minor-seen (signup-first F2a).
- Release of held accounts (M5, variant A).
- The DM, comment and brand-voice rules (2.4) before the next reply to a minor; the ad text (section 3) before the ads resume.
- **DPIA / risk record for under-18 accounts**, before any UK- or EU-targeted promotion: ICO Children's Code standard 2 (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/) and GDPR Art. 35.
- A child-friendly one-screen summary of the privacy notice for 13–17 (AADC standard 4); M4 covers the minimum.

---

## 5. Open questions for a lawyer (listed only; the owner has waived review before launch)

1. **GDPR legal basis:** the practice service runs on contract (Art. 6(1)(b)), so Art. 8 may not strictly apply. Is using the Art. 8 ages as the self-sign-up floor right, and does national contract-capacity law raise any of them?
2. **Art. 27 representatives:** with no UK or EU establishment, and now knowingly holding teens' data, do we need a UK and an EU representative? Is the "occasional, low-risk" exemption still arguable?
3. **US state laws for 13–17:** do any apply at our size (Connecticut CTDPA minors' provisions, Colorado's amendments, the New York Child Data Protection Act, Maryland Kids Code, Nebraska and Vermont design codes, California AADC status)? Does section 2.1 meet their duties (no targeted ads, no sale, minimisation, DPIA)?
4. **The *verify* rows** (SG 13, CA 14, AU 15, CH 16, JP 16): are these ages right, or should those countries go to the default of 18?
5. **Default-18 countries with many Indian-diaspora students** (AE, SA, QA, KW, OM, NP): can 13–17 sign up themselves, or should the parent route open there?
6. **India before 13 May 2027:** is keeping 13–17 on the parent route (and blocking self-sign-up) the right reading of DPDP s.9 and the Rules' commencement? Does the self-declared-country risk (1.4) need stronger age or residence assurance?
7. **Reports from a teen to a tutor:** under the UK and EU regimes, is a teen's own choice to send reports to a tutor an acceptable disclosure?
8. **Releasing held accounts (M5):** is a notice on sign-in enough, or do these users need an email first?
