# Sign up first: marketing copy changes (draft, 2026-11-21)

> **Nothing here is applied yet.** No file below has been edited, and nothing has been published or changed on Meta. Prepared by the social marketer for the coordinator. All new lines go to **satprep-compliance-reviewer** (via the coordinator) before any is used. **Compliance r2 (2026-11-21): GO** for the v2 ad specs, the pinned post folder and the FB cover; M1 edits (age and parent-route wording, C1 superseded) applied below on 2026-11-21.

**Why.** Owner decision 2026-11-21: no practice questions without an account ("force the user to sign up first. Just like Khan Academy"; branch `signup-first`, commit 92e95aa). Every "try 10 questions free", "no account needed" or "without an account" line becomes false the day that release ships. The same pass applies the other standing rules:
- **No easy questions** (owner 2026-11-20): practice starts at medium and moves up to hard. Never "beginner", "from the basics" or "any level".
- **UPSC has about 75 practice questions** after no-easy. Don't write "about 90". Safer still, give no question counts at all; chapter coverage carries the size of the offer.
- **Global, multi-exam framing:** one place to find any exam and practise. Not UPSC-only.
- **No 18+ or adults-only wording anywhere** (owner, 2026-11-21): not on the cover, pinned post, About, ads, the landing page or DM replies. Sign-ups are **India only for now**, and the India 13–17 parent route is **live** (`minorAccounts` on in production; compliance r2, `reports/compliance/2026-11-21-signup-first-r2.md`). Say "Accounts are open to students in India for now." Ad audiences still use Meta's adult age settings; that is targeting, not copy.
- **No trademarks:** no GRE, SAT, PSAT, ETS or College Board names.

**When.** Apply on the day `signup-first` reaches production, not before. Neither `signup-first` nor `no-easy` is in `origin/production` as of 2026-11-21 (production is 9b31e0e). Until then the old lines are still true and the new ones are not.

**What the site says on that branch (match it):** the button reads "Sign up free". Home step 1: "Search for it to see its pattern and syllabus, then sign up free to start practising." Closing note: "Practice starts with a free account, so your progress is saved from the first question." "Free to start: No card needed."

---

## A. Same day as the release (live surfaces)

| # | Surface | Action |
|---|---|---|
| A1 | Pinned post, FB 1534352046421182_122108243547544918 and IG 17976524706184143 | Replace it with `posts/2026-11-22-pinned-signup/`. The steps are in its `post.json`: publish, pin the new post, unpin the old one, then archive the old one |
| A2 | Facebook cover (live: `assets/fb-cover-now-1702x630.png`, which says "Try 10 questions free") | Upload `assets/fb-cover-signup-1702x630.png` (rendered by `assets/render-signup.js`) and paste the A2 alt text below. The owner does this by hand. New creative, so it needs the compliance pass |
| A3 | Facebook About (now-stage step 5) | Only if the About box exists in the new Page layout. `live-profiles.md` says it doesn't, so check first |
| A4 | Instagram links | Optional (owner): put "All exams" first, so "link in bio" in the new caption opens the global page |
| A5 | Instant reply and FB action button | **No change.** The instant reply makes no practice claim, and "Sign up" → `/upsc-pre/` is now exactly right |
| A6 | Bios (FB and IG) | **No change.** "Practice for competitive exams. Now: ..." makes no no-account claim |

**A2 cover alt text** (replaces now-stage line 88):
```
ExamStdy cover: One place to find your exam and practise. Early practice now: UPSC Prelims, MPSC Prelims, JEE Main, NEET-UG. Free account to start. Not affiliated with any exam body. examstdy.com
```

**A3 About, paragraph 1** (replaces now-stage line 69; paragraphs 2 and 3 stay as they are):
```
ExamStdy is an independent exam-practice platform: one place to find your exam and practise for it. Early practice is open now for UPSC Civil Services Prelims and MPSC Prelims (modern Indian history, polity and CSAT so far; the MPSC practice uses questions shared with UPSC), JEE Main and NEET-UG, with more chapters being added. Practice starts with a free account, at medium difficulty, and moves up to hard. Accounts are open to students in India for now. Practice questions are written for ExamStdy and reviewed before they are published.
```

---

## B. `marketing/examstdy/now-stage.md`

| Line | Current | Replacement |
|---|---|---|
| 69 | "... with more chapters being added. Try 10 questions free without an account. Accounts are for students aged 18 and over. ..." | Use paragraph A3 above |
| 86 | Step 8 image `fb-cover-now-1702x630.png` | `fb-cover-signup-1702x630.png` |
| 88 | Cover alt text "... Try 10 questions free. ..." | Use the A2 alt text above |
| 91 | Step 9 image `pinned-post-now-1080x1350.png` | `pinned-post-signup-1080x1350.png` (or point to `posts/2026-11-22-pinned-signup/image.png`) |
| 93 | Pinned alt text "... Try 10 questions free, no account needed. ..." | The text of `posts/2026-11-22-pinned-signup/alt-text.txt` |
| 97–109 | Instagram pinned caption, with line 101 "... Try 10 questions free without an account." | The whole of `posts/2026-11-22-pinned-signup/caption-instagram.txt` (the paragraphs change too, for the global framing and no-easy) |
| 113–125 | Facebook pinned caption, with line 117 as above | The whole of `posts/2026-11-22-pinned-signup/caption-facebook.txt` (new `utm_content` values `fb-pinned-v2-all` and `fb-pinned-v2`) |
| 146 | Gate 4: "... serve a guest set of 10. Repo manifests: UPSC 99, MPSC 99 ..." | "... return 200 and are 'Early practice'. Since sign up first (2026-11-21), a signed-out visitor sees the pattern, syllabus and a 'Sign up free' card, never a question. Bank sizes change with each release (UPSC about 75 after no-easy), so the copy gives chapter coverage, not question counts." |
| 173 | "`/upsc-pre/` shows UPSC only: the coverage note, "Try 10 free questions", "Accounts are for students aged 18 and over", "No card needed", ..." | "`/upsc-pre/` shows UPSC only: the coverage note, a 'Sign up free' card where practice used to be (no question without an account), 'No card needed', and a UPSC-only footer. After confirming their email, new users return to `/upsc-pre/` and start practising." |
| 194 | "... the 18+ line moved off the Instagram bio but stays on the About text, cover, pinned post, landing page and every ad ..." | "... there is no 18+ line on any surface (owner, 2026-11-21): not the bios, cover, pinned post, About, landing page, DM replies or ads. Sign-ups are open to students in India for now; in India, 13 to 17 join through a parent or guardian's account." |
| 204–205 | Image table: `fb-cover-now-…`, `pinned-post-now-…` | `fb-cover-signup-1702x630.png`, `pinned-post-signup-1080x1350.png`; sizes from the files |
| 209 | "Rendered with `render-now.js` ..." | "Rendered with `marketing/examstdy/assets/render-signup.js` (same method and guards; `render-now.js` kept for the old images). To re-render: `INTER_CSS=<inter-embed.css> node marketing/examstdy/assets/render-signup.js`. Without `INTER_CSS` it falls back to the system font and says so." |
| 213 | Cover headline "Daily exam practice, one short set at a time" | "One place to find your exam and practise" (also settles compliance N1 on "Daily", line 217) |
| 215 | ""Try 10 questions free · Not affiliated with any exam body" (lavender, 25 px) ..." | ""Free account to start · Not affiliated with any exam body" (lavender, 25 px), then an outlined "examstdy.com"." |
| 221 | Pinned headline "Exam practice is open." (92 px) | "Find your exam. / Start practising." (84 px, two lines) |
| 223 | ""Try 10 questions free, no account needed." (40 px), outlined "examstdy.com"." | ""Create a free account to start." (40 px), then "Practice starts at medium and moves up to hard." (lavender, 32 px), outlined "examstdy.com"." |
| 225 | N3: "hard-coded from `packs/registry.js` on 2026-11-18" | "... on 2026-11-21" |
| 229 | "Instagram 921 characters, Facebook 1,138 characters ..." | "Instagram 1,064 characters, Facebook 1,304 characters (the 'link in bio' line replaced by two tagged links, root first)." |
| 256 | Under-18 public reply: say "Accounts are for students aged 18 and over" | `Accounts are open to students in India for now. If you're 13 to 17, a parent or guardian can add you to their account.` (compliance r2 M1) |
| 269 | DM to an under-18: `Thanks. Accounts are for students aged 18 and over; you can still try practice questions on our website without an account.` | `Thanks for writing. ExamStdy accounts are open to students in India for now. If you're 13 to 17, a parent or guardian can sign up at examstdy.com and add you to their account.` (compliance r2 M1; the parent route is live, `minorAccounts` on in production). **Owner to confirm use:** the marketer's standing rule 7 says never DM a minor, so the marketer will not send this as a DM; it is a reply template for the owner, or for the public-reply case only, until the owner decides |
| 300 | D4 "Sign up → `/upsc-pre/`" | No change |

---

## C. Ads: `marketing/examstdy/ads/specs/in-starter-upsc-2612-fb.json` and `-ig.json`, and `ads/2026-11-17-launch-campaign.md`

Both campaigns are **paused** (owner, 2026-11-21). These changes are for the restart, which the owner tied to the new landing workflow and more UPSC coverage. Changed ad copy is new copy, so it needs compliance before any `draft`/`add-ad`.

**C1. SUPERSEDED, do not use** (compliance r2 M1, 2026-11-21). Use the v2 specs instead: `ads/specs/in-starter-upsc-2612-{fb,ig}.v2.json` and `ads/specs/in-starter-mpsc-2612-{fb,ig}.v2.json` (no age line, pitch in the first 125 characters, compliance GO). The old text is kept below only as a record.

~~C1. Specs, `primary_text` (both files, same text).~~ The current text is false in two places. "about 90 questions" is wrong (about 75 now). "With an account you also get a study plan and a progress chart" implies you can practise without one. Replacement:
```
For students 18 and over: one short practice set a day for UPSC Prelims, with a hint and an explanation for every question. Create a free account to start: practice begins at medium and moves up to hard, and your account keeps a study plan and a progress chart. Early practice so far covers modern Indian history, polity and CSAT. Geography, economy, environment, science and current affairs aren't covered yet. Free account, no card needed. Independent practice, not affiliated with or endorsed by UPSC.
```
(Superseded: the v2 specs have a new headline, Description and an explicit `SIGN_UP` CTA.)

**C2. `launch-campaign.md`**

| Line | Current | Replacement |
|---|---|---|
| 21 | Bank sizes "UPSC 99 and MPSC 99 ..., JEE Main 172, NEET 140" | Add: "(2026-11-18. After no-easy, 2026-11-20, UPSC is about 75; re-count JEE Main and NEET from the manifests before any copy uses a number.)" |
| 27 | "Copy must size the offer: about 90 questions for UPSC and MPSC, about 10 days of sets." | "Copy sizes the offer by coverage (named topics or 'N of M chapters'), not question counts, which change with every release. UPSC/MPSC are about 75 after no-easy." |
| 37 | G3 "... (the copy says they come with a free account; 2026-11-18 live test: guests do not get them)" | "... (the copy says they come with a free account). Since sign up first there are no guests in practice: G3 also checks that a signed-out cold visit shows the 'Sign up free' card and no question, and that sign-up returns to the exam path with the UTM tags." |
| 52 | "Any page can be opened by a teen, and guest mode is built for under-18s." | "Any page can be opened by a teen." (Guest practice is gone. Signed-out guest mode now shows only the exam search, pattern and syllabus) |
| 232 | A primary text | The v2 UPSC text (`in-starter-upsc-2612-fb.v2.json`), not C1. Also lines 233–235: headline, Description and footer as in the v2 specs and `render-ads-v2.js` |
| 248 | B (MPSC) primary text, "about 90 multiple-choice questions so far, shared with our UPSC ..." and "With an account you also get ..." | The v2 MPSC text (`in-starter-mpsc-2612-fb.v2.json`); lines 249–252 (headline, Description, footer) as in the v2 specs and artwork |
| 263 | C (JEE) "... With an account you also get ... about 170 questions so far, from 7 of 65 ..." | "Preparing for JEE Main again? Short practice sets in the exam's pattern, with a hint and an explanation for every question. Create a free account to start: practice begins at medium and moves up to hard. Early practice: 7 of 65 Physics, Chemistry and Mathematics chapters so far. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by NTA or the Ministry of Education." |
| 276 | D (NEET) as above, "about 140 questions so far, from 7 of 75 ..." | The same pattern: "... Early practice: 7 of 75 Physics, Chemistry and Biology chapters so far. ... not affiliated with or endorsed by NTA or NMC." |
| 240 | V3 Reel: "a screen recording of `/upsc-pre/`" | "a screen recording of `/upsc-pre/` **signed in with a test account** (signed out, it shows no question). Don't show the account's email or name on screen." The same note applies to the B/C/D V3 lines 256, 269, 282 |
| 299 | T4 "CTA: 'Sign up' vs 'Learn more'" | Keep, but add: "'Learn more' lands on the same sign-up-first page, so judge only on cost per activated sign-up." |
| 196 | Shared rule "Age line: For students 18 and over in the primary text ... on every image footer strip ... and in the Description" | Delete the rule (owner, 2026-11-21: no 18+ line in ads). Add: "Ages are set in targeting only; the copy never says 18+ or adults only." Same for the per-set footers (lines 236, 252, and C/D) and V4's translated age line |
| 335 | Lawyer question 2 on guest mode "built for under-18s" | Add: "(Since 2026-11-21 there is no practice in guest mode, which weakens the 'directed at children' argument. The question still stands for the signed-out exam pages.)" |

Not affected: the targeting age ranges, the non-affiliation lines, UTM rules and the caps. ("For students 18 and over" is no longer used anywhere: owner, 2026-11-21.)

---

## D. `marketing/examstdy/brand-voice.md`

**Line 50, proposed revised rule** (needs a compliance and owner yes, because this file is the standing rule):

| Do say | Don't say | Why |
|---|---|---|
| "Sign up free", "Create a free account to start practising", "Find your exam at examstdy.com", "Follow for a daily question" | "Join now", "Enroll", "Limited seats", "Hurry", "Buy", "Unlock", any price, "no account needed" | Since 2026-11-21 practice needs a free account (sign up first), so a sign-up CTA is the honest way in. "Free" only while no paid tier is switched on (re-check against `core/plans.js` and the published terms). No urgency or purchase wording |

Until the rule is changed, the new pinned post uses the neutral "Create a free account to start" (it describes the step and isn't a bare "Sign up" command). Once the revised rule is in, "Sign up free" may be used to match the site's button.

**Also in brand-voice.md:**
- Line 61, "Name only what is live ... Practice now: GRE®, SAT®, UPSC and MPSC CSAT ..." is out of date (pre-Now stage). Replace with: "Name only what is live. Profiles and product claims say 'Now: UPSC & MPSC Prelims, JEE Main, NEET-UG. More exams coming.' until another pack is live; never name an exam whose pack isn't live."
- New rule after line 67: "Difficulty: practice starts at medium and moves up to hard (owner, 2026-11-20). Never 'beginner', 'from the basics', 'any level', 'easy questions' or 'start from zero'."
- New rule: "Don't state question counts. Banks change with every release; give coverage ('modern Indian history, polity and CSAT so far', '7 of 65 chapters')."

---

## E. `marketing/examstdy/posts-week1.md` (GRE/SAT-era drafts; none can be posted as written)

These posts already name GRE® and SAT®, which breaks today's trademark rule. Each needs a rewrite before use. The wording changes for sign up first and no-easy:

| Line | Current | Replacement |
|---|---|---|
| 33 | "A short set each day that adapts to your level, ..." | "A short set each day, starting at medium and moving up to hard, ..." (no-easy; compliance F2 said "adapts" may stay but must not promise a beginner start) |
| 37 | "Try a free practice set at examstdy.com (link in bio). Accounts and parent reports are on the way." | "Find your exam and create a free account to start practising: link in bio." (Drop "parent reports are on the way": parent accounts are a separate, unreviewed workstream) |
| 44 | FB "... Parent progress reports are coming with accounts. Try a free practice set: [link]" | "... Create a free account to start practising: [link]" |
| 52 | "... their CTA becomes "Try a free practice set". When accounts and reports go live, ..." | "... their CTA becomes "Create a free account to start practising". Accounts are live; when parent reports go live, ..." |
| 215 | Day 4 item gre-v:hgrxdcxm4c (**easy**, and GRE) | Swap for an audited medium or hard CSAT item (rule 5 and the trademark rule). The pick needs satprep-content-reviewer's audited list; not chosen here |
| 234 | "Written for ExamStdy and reviewed; not ETS material. Try a free practice set at examstdy.com." | "Written for ExamStdy and reviewed. Practise more at examstdy.com with a free account." (Drop the ETS mention with the GRE post itself) |
| 417 | WhatsApp: "Try a free practice set: examstdy.com/?utm_source=whatsapp&..." | "Practise more with a free account: examstdy.com/?utm_source=whatsapp&utm_medium=organic&utm_campaign=launch30&utm_content=d07-digest1" |
| 435 | "No price, sign-up call, ... CTAs are "Try a free practice set" (live exams only) or "Follow"" | "No price, result, rank or testimonial. CTAs are "Create a free account to start practising" or "Sign up free" (live exams only, once brand-voice.md line 50 is revised) or "Follow"" |
| 445 | ""Try a free practice set" and "free demo sets" are true today (no paid tier). ..." | ""Free account" is true while no paid tier is switched on. "Free practice set" without an account is no longer offered (sign up first, 2026-11-21): don't use it. Re-check every "free" line when paid plans launch" |

---

## F. Other files with the same problem

| File | Line(s) | Change |
|---|---|---|
| `marketing/examstdy/calendar-30d.md` | 16 rows with the CTA "Try a free practice set" (lines 103–148) and line 173 (R5 note) | CTA → "Create a free account to start practising" (or "Follow" for exams not live). Line 173: as E-445. The calendar also schedules GRE® and SAT® posts and GRE items, which need replacing anyway (trademark rule) |
| `marketing/examstdy/setup-checklist.md` | 109 "**Sign up** only when accounts are live" | "Accounts are live: **Sign up** → exam path (done, now-stage step 7)". Lines 163 and 189 are pre-launch GRE/SAT text and already superseded |
| `marketing/examstdy/paid-plan-draft.md` | 120, test 4 landing "Straight into a free practice set, with sign-up at the end" | Retire that arm: there is no practice before sign-up now. Replace it with "Exam page vs home search page (both sign-up first)" |
| `marketing/examstdy/live-profiles.md` | Publish day | Record the new pinned post IDs, the old post unpinned and archived, the new cover, and the IG link order. The "Daily adaptive practice" name (line 36, compliance F2) may stay, but don't add "any level" |
| `marketing/examstdy/assets/render-now.js` | 20, 38 | Leave as it is (it reproduces the old images). `render-signup.js` is its replacement for new renders |

## G. Checks before any of this is applied

1. `signup-first` (which carries `no-easy`) is live in production. Signed out, no exam page shows a question. A new account (India) practises at medium or hard, and the India parent route is live.
2. Coverage is unchanged in `packs/registry.js` and the UPSC/MPSC `coverageNote`. If not, re-render with `render-signup.js` and fix the captions.
3. No paid tier or free-tier daily limit is switched on (the "free account" claim).
4. Compliance passes this file, the pinned post folder and the cover (r2 GO 2026-11-21 for the pinned post, cover and v2 ads; this file after the M1 edits). The brand-voice line 50 change also needs the owner's yes.
