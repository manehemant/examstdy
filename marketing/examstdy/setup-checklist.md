# ExamStdy: social account setup checklist (owner)

Status: DRAFT, revised 2026-11-15 after the compliance re-check `reports/compliance/2026-11-15-examstdy-social-kit-recheck.md` (PASS WITH CONDITIONS; R1 to R5 fixed). Nothing here is created, published or scheduled by an agent. The owner creates every account.

## Owner summary: what to type today (Pre-launch stage)

Create the accounts in this order. Type exactly this. English only. Leave every link and website field **empty**, and put no URL or "examstdy.com" anywhere.

| # | App | Name / handle | Bio or description (paste as is) | Other fields |
|---|---|---|---|---|
| 1 | **Meta Business Suite** | Portfolio "ExamStdy" | n/a | 2FA required for everyone; add a second admin; no ad account, no Pixel |
| 2 | **Facebook Page** | "ExamStdy", `@examstdy`; category Education Website | `Daily exam practice is coming: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS.` | Website: empty. Action button: none. About: the **pre-launch notice** below. Cover: the "coming soon" cover. Reviews off |
| 3 | **Instagram** (Professional > Business, linked to the Page in Accounts Centre) | `@examstdy`; name `ExamStdy · Daily Exam Practice`; category Education Website | `Exam practice coming soon: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS. Follow for a daily question. Not affiliated with any exam body.` | Links: none. Pinned post and "Start here" highlight: the pre-launch notice card. 2FA on |
| 4 | **YouTube** (Brand Account) | "ExamStdy", `@examstdy` | The **pre-launch YouTube description** in section 4 | Links: none. Audience: "No, it's not made for kids" (your own confirmation). 2-Step Verification; add a Manager |
| 5 | **Telegram channel** (public) | "ExamStdy", `t.me/examstdy` | `ExamStdy daily exam practice is coming soon. Here now: one practice question every morning (UPSC and MPSC CSAT, GRE®), answer and explanation the next day. JEE and NEET later. Independent: not affiliated with NTA, UPSC, MPSC, ETS or the College Board.` | Pin the pre-launch notice (no link). No discussion group. Two-step verification; phone number visible to Nobody |
| 6 | **WhatsApp channel** (WhatsApp Business app, dedicated number) | "ExamStdy" | `Weekly: a practice question, a study tip, exam-pattern updates. ExamStdy practice is coming soon. Not affiliated with any exam body.` | Two-step PIN; add a second admin. No trademarks in the description |

Then send the campaign manager the handles you got (or the fallbacks: `examstdy.app`, then `examstdyhq`; on Telegram `examstdy_app` or `examstdyhq`) and the WhatsApp invite link. **Don't switch to the "Now" stage until every gate box below is ticked.**

## Before any link goes out (gate)

No bio link, website field, post, Story link sticker, Telegram or WhatsApp message may point to examstdy.com, and no profile may move from **Pre-launch** to **Now**, until **every** box is ticked:

- [ ] **The rename is deployed:** the site shows "ExamStdy", not "SAT Prep" (brand.js, manifest, titles), with the multi-exam notice below in the footer.
- [ ] **`privacy.html` "Last updated" is filled in** (it still reads "[date]").
- [ ] **The support email is set** (brand.js `privacyEmail` and the contact buttons below).
- [ ] **Each exam the copy names as available is live** and practisable on the site. Today only SAT is. GRE® and UPSC/MPSC CSAT must be live before the "Now" bios. JEE, NEET and GS stay "coming soon" until their banks are `reviewed` and live.
- [ ] **The "no past papers" rule is in the content workflow** (no item with `provenance.pyq` set, or of kind `pyq-inspired`, ships) before the full notice with its last sentence goes live.
- [ ] Native Hindi and Marathi review is recorded for any text that uses those languages (otherwise English only).
- [ ] satprep-compliance-reviewer has re-checked the batch, and the owner has said yes to it.

**Create the accounts now with the Pre-launch stage** (the summary above and the "Pre-launch (use now)" rows below): coming-soon wording only, no links or URLs, English only. Switch each profile to the **Now** stage only once every box above is ticked.

## Why the gate exists

1. **The site still says "SAT Prep" and only offers SAT practice** (checked 2026-11-15: `https://examstdy.com` loads `brand.js` with `name: "SAT Prep"` and only `packs/sat`; `/jee`, `/neet`, `/gre`, `/upsc`, `/mpsc` return 404). "SAT" in the name a visitor sees is the College Board trademark problem the rename fixes. And a follower who taps a link for an exam that isn't live lands on SAT practice, which is misleading.
2. The site footer needs the multi-exam notice below. Today `supabase/functions/_shared/brand.js` holds only the College Board notice.
3. Every post batch goes to satprep-compliance-reviewer, and its verdict is shown to the owner before anything is posted.

## Trademark notices

Combined from `supabase/functions/_shared/brand.js` (College Board) and the notices in `packs/*/facts.md`.

**Pre-launch notice** (use now: Facebook About, YouTube About, the pinned Telegram message, the Instagram "Start here" highlight and pinned post). No "Practice now" lines, no link:

> ExamStdy is an independent exam-practice platform, coming soon. It is not affiliated with, endorsed by or approved by the National Testing Agency (NTA), the Ministry of Education, the National Medical Commission, the IITs or the Joint Admission Board, the Union Public Service Commission (UPSC) or the Maharashtra Public Service Commission (MPSC). GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS. SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.

**Full notice** (Now stage and the site footer): the pre-launch notice with "coming soon" removed, plus this last sentence, once the past-papers workflow rule is in place: "All practice questions are written for ExamStdy; none are taken from past papers."

**Short notice** (caption footer on any post naming GRE or SAT):

> GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS. / SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.

Use only the sentence for the mark the post names.

**One-liners** (caption footers):
- JEE Main, NEET, UPSC or MPSC posts: "Independent practice. Not affiliated with NTA, UPSC or MPSC." (NEET posts add "or NMC".)
- **JEE Advanced posts:** "Independent practice. Not affiliated with the IITs or the Joint Admission Board (JAB)."
- MPSC posts, Marathi line (full form, `packs/mpsc-pre/facts.md` line 3): "हे उत्पादन महाराष्ट्र लोकसेवा आयोगाशी (MPSC) संलग्न नाही किंवा आयोगाने त्यास मान्यता दिलेली नाही." (needs native review)

**WhatsApp:** channel pinning is unverified, so the description names no GRE® or SAT® mark. Each digest that names one carries the short notice in the message itself.

The GRE sentence is ETS's required wording (packs/gre/facts.md, "Trademark"). The SAT sentence is adapted from brand.js. If PSAT is ever named, use the full two-sentence brand.js notice, including the National Merit sentence. A lawyer should confirm the wording (brand.js already says so).

## Handle availability (checked 2026-11-15, public pages only)

| Platform | `examstdy` | Notes |
|---|---|---|
| YouTube | Probably free (`youtube.com/@examstdy` returns 404) | Claim it first |
| X (not in plan) | Probably free (profile not found) | Consider reserving it to block impersonation |
| Instagram, Facebook, Threads | Unknown (pages sit behind a login wall) | Try it while creating the account |
| Telegram | Unknown (the page could not be fetched) | Try `t.me/examstdy` in the app |
| WhatsApp channel | No @handles; the channel gets an invite link | Use the name "ExamStdy" |

Fallback order: `examstdy.app`, then `examstdyhq` (Telegram usernames allow only letters, digits and underscores, so use `examstdy_app` or `examstdyhq` there). Use the same fallback on every platform.

## Order of work (about 2 hours)

1. Prepare one shared email for the accounts (not a personal inbox), a dedicated phone number for WhatsApp and Telegram, and an authenticator app or two hardware keys.
2. Create the Meta Business Portfolio, then the Facebook Page, then the Instagram account, and link them.
3. YouTube (Brand Account).
4. Telegram channel.
5. WhatsApp channel.
6. Upload the pre-launch visual assets (`visual-assets-brief.md`) and pin the pre-launch notice.
7. Record every login, 2FA backup code and admin in a password manager. **Never put a token or password in this repository.**

---

## 1. Meta Business Portfolio (Business Suite)

- Name: **ExamStdy**. Business email: the shared social email.
- Settings to turn on:
  - [ ] Two-factor authentication **required for everyone** (Business settings > Security Centre).
  - [ ] A second admin with full control (a trusted person, using their own Facebook account), so a lost login doesn't lock the business out.
  - [ ] Domain verification for `examstdy.com` (Business settings > Brand safety > Domains, by a DNS TXT record). This isn't public, and the ads tools need it later.
  - [ ] Add the Page and the Instagram account to the portfolio as assets.
- Leave alone: the ad account, payment method, Pixel and Conversions API (`paid-plan-draft.md`; owner approval needed; no browser Pixel ever).

## 2. Facebook Page (Meta backbone, parents)

| Field | Pre-launch (use now) | Now (only after every gate box is ticked) |
|---|---|---|
| Page name | **ExamStdy** (no exam names) | same |
| Username | `@examstdy` (fallback `examstdy.app`, then `examstdyhq`) | same |
| Category | **Education Website**; optionally **Education** | same |
| Bio (101 max) | `Daily exam practice is coming: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS.` (86) | `Practice now: GRE®, SAT®, UPSC & MPSC CSAT. Coming soon: JEE, NEET, GS, parent progress reports.` (96) |
| Hindi bio | Not used until native review | `अभी: GRE®, SAT®, UPSC व MPSC CSAT प्रैक्टिस। जल्द: JEE, NEET, GS, माता-पिता के लिए रिपोर्ट।` (91; needs native review) |
| Website | **Empty** | `https://examstdy.com/?utm_source=facebook&utm_medium=organic&utm_campaign=profile` |
| Action button | **None** | **Learn more** to the website; **Sign up** only when accounts are live |
| Contact | Email only once the support address exists; no phone | Support email |
| About / Details | The **pre-launch notice** | The **full notice**, plus "Practice questions are written for ExamStdy and reviewed before publishing." |
| Cover | "Coming soon" cover (`visual-assets-brief.md` 2a: no pills, no URL) | "Now" cover (2b) |
| Pinned post | The pre-launch notice card (no "Practice now", no link) | The full notice plus what's live and what's coming |

Settings:
- [ ] 2FA on each admin's personal Facebook account (Settings > Accounts Centre > Password and security).
- [ ] A second person with **Full control** of the Page (Page settings > Page access).
- [ ] Messaging: an automatic reply ("Thanks for writing. We reply within 1 working day. Please don't share a student's personal details here.").
- [ ] Moderation: the profanity filter on (strong), and block words such as "paper leak", "leaked paper", "guaranteed seat" and phone-number patterns.
- [ ] Reviews off until there are real users (testimonials aren't allowed yet).

## 3. Instagram (main student channel)

| Field | Pre-launch (use now) | Now (only after every gate box is ticked) |
|---|---|---|
| Username | `@examstdy` (30 max; fallback `examstdy.app`, then `examstdyhq`) | same |
| Name field (64 max) | `ExamStdy · Daily Exam Practice` | same |
| Account type | **Professional, Business** | same |
| Category | **Education Website** | same |
| Bio (150 max) | `Exam practice coming soon: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS. Follow for a daily question. Not affiliated with any exam body.` (146) | `Practice now: GRE®, SAT®, UPSC & MPSC CSAT. Coming soon: JEE, NEET, GS. A question a day, explained. Independent: not affiliated with any exam body.` (148) |
| Hindi bio | Not used until native review | `अभी प्रैक्टिस करें: GRE®, SAT®, UPSC व MPSC CSAT। जल्द: JEE, NEET, GS। रोज़ एक सवाल, हल के साथ। स्वतंत्र मंच, किसी परीक्षा संस्था से संबद्ध नहीं।` (145; needs native review) |
| Links (up to 5) | **None** | 1) `https://examstdy.com/?utm_source=instagram&utm_medium=organic&utm_campaign=bio`; 2) Telegram; 3) YouTube; exam paths when they exist |
| Trademark notice | **"Start here" highlight** (last card) **and a pinned first post**: the pre-launch notice, with no "Practice now" and no link | Both updated to the full notice plus "Practice now / Coming soon" |
| Contact buttons | Email only once the support address exists | **Email** (support address). No call button |
| Highlights | "Start here" only (what's coming, how the daily question works, the notice) | Add "UPSC", "MPSC", "GRE", "Tips"; add "JEE" and "NEET" when those banks are live |

Settings:
- [ ] Switch to Professional > Business (Settings > Account type and tools).
- [ ] **Link to the Facebook Page in Accounts Centre** (Settings > Accounts Centre > Add accounts), then confirm the account appears under Business Suite > Settings > Business assets.
- [ ] 2FA with an authenticator app (Accounts Centre > Password and security > Two-factor authentication). Save the backup codes.
- [ ] A second admin through Business Suite (full control). Instagram itself has no co-owner login.
- [ ] Hidden words on, with the custom list above. Filter DM requests.
- [ ] Allow sharing to Stories and Reels remixing.
- [ ] Use royalty-free audio, not Instagram's music library, on posts that might be boosted later.

## 4. YouTube (Shorts and explainers)

| Field | Pre-launch (use now) | Now (only after every gate box is ticked) |
|---|---|---|
| Channel name | **ExamStdy** | same |
| Handle | `@examstdy` (3 to 30 characters; letters, digits, `_`, `-`, `.`; fallback `@examstdy.app`, then `@examstdyhq`) | same |
| Account | **Brand Account** owned by the shared Google account | same |
| Description (1,000 max) | Pre-launch description below (English only) | Now description below (Hindi after native review) |
| Links | **None** | examstdy.com (`utm_source=youtube&utm_medium=organic&utm_campaign=channel`), Instagram, Telegram |
| Contact | Business email only once the support address exists | Business email |

**Pre-launch description (use now):**
> ExamStdy is an exam-practice platform, coming soon: GRE®, SAT®, and UPSC and MPSC Prelims CSAT first, then JEE Main and Advanced, NEET-UG, and UPSC and MPSC General Studies. Short videos explain each exam's pattern straight from the official notices, walk through one practice question at a time, and share study-plan tips that fit a school or college day. Every question is written for ExamStdy and reviewed before it is published. Subscribe for a daily question.
>
> [pre-launch notice]

**Now description (after the gate):**
> ExamStdy is a practice platform for competitive exams. Practice now: GRE®, SAT®, and UPSC and MPSC Prelims CSAT. Coming soon: JEE Main and Advanced, NEET-UG, and UPSC and MPSC General Studies. Short videos explain each exam's pattern straight from the official notices, walk through one practice question at a time, and share study-plan tips that fit a school or college day. Every question is written for ExamStdy and reviewed before it is published; none are past-paper questions. Try a free practice set at examstdy.com.
>
> [full notice]

**Now description, Hindi (needs native review; not before the gate):**
> ExamStdy प्रतियोगी परीक्षाओं की प्रैक्टिस का मंच है। अभी प्रैक्टिस करें: GRE®, SAT®, और UPSC व MPSC Prelims CSAT। जल्द: JEE Main व Advanced, NEET-UG, और UPSC व MPSC सामान्य अध्ययन (GS)। छोटे वीडियो में हर परीक्षा का पैटर्न आधिकारिक सूचनाओं के आधार पर, एक-एक अभ्यास प्रश्न का हल, और पढ़ाई की योजना के आसान टिप्स। हर प्रश्न ExamStdy के लिए लिखा और जाँचा गया है; कोई भी पिछले वर्षों का प्रश्न नहीं है। मुफ़्त प्रैक्टिस सेट: examstdy.com
>
> ExamStdy एक स्वतंत्र मंच है; NTA, UPSC, MPSC, IIT या College Board से संबद्ध नहीं। GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS. SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.

(The ETS and College Board sentences stay in English: they are the required wording.)

Settings:
- [ ] 2-Step Verification on the owning Google account (a passkey or security key preferred).
- [ ] A second person as **Manager** (Settings > Permissions); the Owner role stays with the shared account.
- [ ] Audience: **"No, it's not made for kids"** at channel level, and on each video. This is a legal declaration under US COPPA rules, which **the owner must confirm personally**.
- [ ] Comments: "Hold potentially inappropriate comments for review", with the blocked words above.
- [ ] Verify the channel (phone) to unlock custom thumbnails.
- [ ] Default upload settings: category Education; language English; the short notice in the default description.

## 5. Telegram channel (daily question)

| Field | Pre-launch (use now) | Now (only after every gate box is ticked) |
|---|---|---|
| Type | **Channel** (broadcast), public | same |
| Name | **ExamStdy** | same |
| Public link | `t.me/examstdy` (5 to 32 characters; fallback `examstdyhq`) | same |
| Description (255 max) | `ExamStdy daily exam practice is coming soon. Here now: one practice question every morning (UPSC and MPSC CSAT, GRE®), answer and explanation the next day. JEE and NEET later. Independent: not affiliated with NTA, UPSC, MPSC, ETS or the College Board.` (251) | `One practice question every morning for UPSC and MPSC CSAT and GRE®, with the answer and explanation the next day. JEE and NEET questions join soon. Independent: not affiliated with NTA, UPSC, MPSC, ETS or the College Board. Try a free set: examstdy.com` (253) |
| Hindi description | Not used until native review | `हर सुबह एक अभ्यास प्रश्न (UPSC व MPSC CSAT, GRE®), अगले दिन उत्तर और हल के साथ। JEE और NEET के प्रश्न जल्द। स्वतंत्र मंच: NTA, UPSC, MPSC, ETS या College Board से संबद्ध नहीं। मुफ़्त सेट: examstdy.com` (200; needs native review) |
| Pinned message | The pre-launch notice, **no link** | The full notice plus `https://examstdy.com/?utm_source=telegram&utm_medium=organic&utm_campaign=channel` |
| Daily posts | The **pre-gate template** (no link line) in `calendar-30d.md` | The standard template with the link |

Settings:
- [ ] Two-step verification (cloud password) on the owner's account, with a recovery email.
- [ ] Phone number visibility: **Nobody**.
- [ ] A second admin with limited rights (post and edit; no "add admins").
- [ ] "Sign messages" off; "Restrict saving content" off.
- [ ] **No linked discussion group at launch.** Use reactions and anonymous polls.
- [ ] Post each question as an anonymous Quiz poll (one correct option, with the explanation) or as text plus a normal anonymous poll (see the calendar).

If the description limit in the app is shorter than 255, keep the first two sentences and the non-affiliation sentence.

## 6. WhatsApp channel (weekly)

| Field | Pre-launch (use now) | Now (only after every gate box is ticked) |
|---|---|---|
| Owner number | **WhatsApp Business** app on a dedicated number | same |
| Channel name | **ExamStdy** | same |
| Description | `Weekly: a practice question, a study tip, exam-pattern updates. ExamStdy practice is coming soon. Not affiliated with any exam body.` (132) | `Weekly: a practice question, a study tip, exam updates. Practice now: UPSC & MPSC CSAT and more. Coming soon: JEE, NEET, GS. examstdy.com` (137) |
| Hindi description | Not used until native review | `हर हफ़्ते: एक अभ्यास प्रश्न, एक पढ़ाई टिप, पैटर्न अपडेट। अभी: UPSC व MPSC CSAT और अन्य। जल्द: JEE, NEET, GS। examstdy.com` (121; needs native review) |
| Trademark notice | **Pinning is unverified.** The description names no mark. Digests that name GRE® or SAT® carry the short notice in the message | same; if the app supports pinning, also pin the full notice |
| Invite link placement | Nowhere outside WhatsApp yet (no links in other bios before the gate) | Instagram bio links, site footer, Facebook Page |

Settings:
- [ ] Two-step verification PIN plus a recovery email.
- [ ] Add a second **admin** (Channel info > Invite admins).
- [ ] Reactions limited to the default set.
- [ ] Don't import contact lists or message people one-to-one from this number.

The WhatsApp channel description limit wasn't confirmed from an official source, so the drafts stay under 139 characters.

## Profile stages (swap as banks go live)

Move a profile to the next stage only when the condition is met, and tell the campaign manager so the captions and calendar change too. Character counts checked on 2026-11-15.

| Stage | When | Instagram (150) | Facebook (101) | WhatsApp | Links |
|---|---|---|---|---|---|
| **Pre-launch** (use now) | From account creation until every gate box is ticked | `Exam practice coming soon: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS. Follow for a daily question. Not affiliated with any exam body.` (146) | `Daily exam practice is coming: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS.` (86) | Pre-launch (132) | **None anywhere** |
| **Now** | Every gate box ticked (rename, privacy date, support email, GRE® and CSAT live, past-papers rule, review) | Now (148) | Now (96) | Now (137) | Yes, with UTMs |
| **JEE and NEET live** | Those banks `reviewed` and live | `Practice now: JEE, NEET, GRE®, SAT®, UPSC & MPSC CSAT. Coming soon: GS. A question a day, explained. Independent: not affiliated with any exam body.` (148) | `Practice now: JEE, NEET, GRE®, SAT®, UPSC & MPSC CSAT. Coming soon: GS, parent progress reports.` (96) | `Weekly: a practice question, a study tip, exam updates. Practice now: JEE, NEET, UPSC & MPSC CSAT and more. Coming soon: GS. examstdy.com` (137) | Yes |
| **All banks and accounts live** | All banks live; parent reports live | `Practice for JEE, NEET, UPSC & MPSC Prelims, GRE® & SAT®. A question a day, explained. Independent: not affiliated with any exam body.` (134) | Add "parent progress reports" only once reports are live | Drop "Coming soon" | Yes |

Telegram and YouTube follow the same stages. Hindi versions of any stage are used only after native review.

**"Free" wording (R5):** "free practice set" and "free demo sets" are true today, because the demo has no paid tier. When accounts or paid plans launch, re-check every organic "free" line (bios, captions, calendar CTAs, Telegram, WhatsApp) against the published free-tier terms, and change or remove any line that no longer matches.

## After setup: send to the campaign manager

- The final handles (or fallbacks used), channel links and WhatsApp invite link.
- Who the second admin is on each platform (name only).
- Whether you confirmed the YouTube "not made for kids" setting yourself.
