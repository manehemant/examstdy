# Compliance recheck: ExamStdy social profiles (M1 to M6 from 2026-11-15)

- **Date:** 2026-11-17
- **Reviewer:** satprep-compliance-reviewer. This report finds risks. It is not legal advice, and it does not declare anything legally safe.
- **Original report:** `reports/compliance/2026-11-15-social-profiles.md` (BLOCK)
- **Overall verdict:** **PASS WITH CHANGES.** All six fixes are correct as drafted. Before the pinned post goes up, the owner must paste the new bios and cover (M1 to M3 are still live on the profiles), confirm the Facebook About notice is in place, and agree to the conditions below.

## Scope

- `marketing/examstdy/live-profiles.md`: the "Replacement bio" line and the "Pinned post: CURRENT draft" caption.
- Images I opened and looked at: `assets/fb-cover-coming-soon-1702x630.png` and `assets/pinned-post-prelaunch-1080x1350.png`. I read `assets/render-prelaunch.js` to get the exact text and sizes.
- I checked the caption notice against the pre-launch notice in `setup-checklist.md` with a script: they match character for character. The bio is 97 characters long.
- I checked the live site read-only today: `/` 200, `/jee` 301 (redirect), `/gre` 404, `privacy.html` 200. The privacy page is still headed "DRAFT for legal review. Not yet in force". "Last updated" has no date, the operator name and privacy email are filled in by script from config that is still empty or placeholder, and there are many `[bracketed]` items for counsel.
- I changed no files apart from this report.

## Verdict per item

| Item | Verdict | Notes |
|---|---|---|
| M1 Facebook bio | **PASS** (text). Still live until the owner pastes it. | `Daily exam practice, coming soon. Follow for a daily question. Not affiliated with any exam body.` (97 characters, within the 101 limit). No marks, no claims that features are live, no parent-monitoring wording. "Coming soon" is conservative but accurate, because nothing is linked and the early practice pages are not public-facing from social. |
| M2 Instagram bio | **PASS** (text). Still live until pasted. | Same text, within the 150 limit. "Adaptive" and the present-tense claims are gone. |
| M3 Facebook cover | **PASS** | It shows the wordmark, "Daily exam practice. Coming soon." and "Follow for a daily question". No exam names, no pills, no marks, no URL. This matches cleared brief 2a. Use the alt text from the original report. |
| M4 Pinned image | **PASS WITH CHANGES** | The GRE® and SAT® pills are gone, and the pills now show only JEE, NEET, UPSC and MPSC. The full pre-launch notice is printed at the foot. See "Notice legibility" below. |
| M5 "No past papers" | **PASS** | Removed from the caption. The workflow rule still doesn't exist (`ops/platform-plan.md:176` still allows "pyq-inspired"; the originality check is still in `ops/backlog.md:51`), so the claim must stay out of every post until the rule is enforced. |
| M6 Caption | **PASS** | The marks are now adjectives with generic terms ("GRE® General Test and SAT® exam practice"), with ® on first use. The footer is the pre-launch notice word for word, and it covers NTA, the Ministry of Education, NMC, the IITs/JAB, UPSC, MPSC, ETS and the College Board. Hashtags are fine. |

### Notice legibility on the pinned image (M4)

- The notice is set at 21 px with line-height 1.45, in #d9d6ee on #1e1b3a. That contrast is roughly 12:1, which is good.
- On a phone the card displays about 375 to 414 CSS px wide, a scale of about 0.35 to 0.38. So the notice renders at about **7.5 to 8 CSS px**. On a high-density screen most people can read it, but only with effort, and it is below common minimum-legibility guidance of about 12 px. ETS asks for "a legible print size".
- **Mitigating factor:** apart from inside the notice itself, the image no longer names GRE or SAT. So the image doesn't rely on its own notice for trademark purposes. The full notice is also in the caption, on the same post.
- Instagram's 3:4 profile-grid crop trims about 34 px from each side of a 4:5 image. The notice has 72 px side margins, so it is not cut off.
- **Recommended change (fix soon, not a block):** raise the notice to **26 to 28 px**. There is about 250 px of empty space between the "Follow" button and the divider rule, enough for the roughly 130 to 190 px of extra height this needs. On a phone that gives about 10 CSS px. Re-render with `render-prelaunch.js`, changing `.n{font-size:...}`.

### Minor note on the caption

- "plus GRE® General Test ... practice" is a forward-looking promise, and `/gre` is now 404 (GRE is held). That is acceptable while it says "coming". If GRE is dropped or delayed indefinitely, edit the pinned caption to remove it. Do the same for SAT if SAT Suite practice won't be offered under ExamStdy.

## Is the no-link rule still in force?

**Yes.** Since the last report, the site has early practice at /jee, /neet and /upsc. But `privacy.html` is still a draft marked "not yet in force", with no date, an operator and privacy email that are not filled in, and open `[Legal review]` items. The link gate in `setup-checklist.md` (privacy notice, support email, past-papers rule) is not met. Keep the URL out of the bios, the cover, the pinned image and caption, and any link sticker or button. Live practice pages don't change this: linking minors to a service with no notice in force is exactly the risk the gate exists to prevent (COPPA notice requirement; DPDP s.5 notice and s.9 parental consent; UK AADC transparency standard).

## Still needed before the owner may post the pinned post

1. **Paste and check the live profile changes:** both bios (M1, M2) and the new cover (M3). Then update the "Live copy" section of `live-profiles.md` so the record matches what is live. The pinned post must not sit under bios or a cover that contradict it.
2. **Confirm the Facebook About section carries the pre-launch notice** (S4 in the original report; still "owner to confirm").
3. **Mark the post "do not boost".** It must never be used in an ad or boosted, because it names GRE® and SAT® (S1). The line for `paid-plan-draft.md` is still to be added by the owner.
4. **DM and comment rule for minors (S2)** in place, with the auto-reply on for both Facebook and Instagram, before the post invites replies with "Follow for a daily question".
5. **The owner's explicit yes** to post.
6. Recommended, not blocking: enlarge the image notice to 26 to 28 px (M4 above).

## External requests found

None. This review covered copy and images only. Meta's platforms receive DMs, comments and follower data under Meta's terms (see S2 in the original report).

## Open questions for the owner or a lawyer

1. Is a notice of about 8 CSS px on a phone (or about 10 px if enlarged) "legible print size" for ETS, given that the caption carries the same notice? (Carried forward from open question 2 in the original report.)
2. The other open questions from 2026-11-15 are carried forward unchanged: marks in bios (now avoided), the DM retention period, Meta Page Insights, the trademark status of JEE, NEET, UPSC and MPSC, and DPDP s.9(3).
