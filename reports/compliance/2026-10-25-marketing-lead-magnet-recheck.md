# Compliance re-check: "Is my child on track?" lead magnet, guide page and held email block

Reviewer: satprep-compliance-reviewer. Date: 2026-10-25.

This report points out compliance risks. It is not legal advice, and nothing in it means the drafts are "legally safe".

## Verdict: CLEAR WITH NOTES (as drafts)

All 12 fixes from `reports/compliance/2026-10-25-marketing-lead-magnet.md` are applied, or correctly marked as held or pending. Section D is out of the publishable file. Bluebook™ is marked and footnoted. The guide H1 has no mark. Non-affiliation lines are near the top. The PSAT 8/9 digital/adaptive line uses the wording I suggested, and the unsourced statements are softened.

I found two new accuracy problems, both text edits (N1, N2), to fix before the owner treats the drafts as final. The rest are notes. Fix 10 can't be closed as written: the feature claim and its fallback are both inaccurate for the full test (N2).

**Publishing is still blocked by the live app, not by the drafts.** Conditions P1 to P4 (below) are unchanged and owner-side.

## Scope

- `marketing/2026-10-25-lead-magnet-on-track.md` (revised, 225 lines)
- `marketing/2026-10-25-guide-is-my-child-on-track.md` (revised, 170 lines)
- `marketing/2026-10-25-lead-magnet-email-HELD.md` (new, 59 lines)
- Compared with:
  - the fix list in `reports/compliance/2026-10-25-marketing-lead-magnet.md`
  - `supabase/functions/_shared/brand.js:54-57` (`trademarkNotice`)
  - `privacy.html:67,77` (phase-4c working tree)
  - master `53e0cc3` (`index.html:219-234`, `index.html:460`, `script.js:1865, 1932-1938`)
  - working-tree `index.html:641` and `script.js:2004`
- Sources not re-fetched. The College Board pages were opened earlier today for the first review, and no new source claims were added. Nothing was run. One read-only `git show` command was refused by the permission system, so the master bank's explanation coverage (fix 10) was not checked by me. `tests/` was not touched.

## Fix-by-fix check

| Fix | Status | Evidence |
|---|---|---|
| 1. Remove section D | **Applied** | Gone from the lead magnet. The held file is clearly headed "HELD ... do not use" and lists all F1 needs (8 items). Guide claim 25 is kept and tied to the held file. See N4. |
| 2. Bluebook™ | **Applied** | Lead magnet:84 and guide:108 now read "in the Bluebook™ testing app" (adjective, marked). The Bluebook™ sentence is in both footnotes (lead magnet:189, guide:137), in my wording. |
| 3. Guide H1 | **Applied** | Guide:1 and :55 have no mark. The first marked use is "the PSAT™ 8/9 test" (guide:59). The H2 at :63 uses the mark as an adjective. Title tags, meta descriptions and slugs have no mark. Never-buy-search-ads rule is in both headers. |
| 4. Non-affiliation up front | **Applied** | "Made by [Brand]. Not from, or endorsed by, the College Board." at lead magnet:56 and :77 (top of the PDF), and guide:57. Lead magnet footer:149 reads "This check, made by [Brand], uses...". Designer brief at lead magnet:73 and guide:51. |
| 5. Digital and adaptive | **Applied** (option b) | Guide:66 matches my suggested wording, including "for these tests". Timing is its own bullet (:67). The writer's search for a College Board page naming the PSAT 8/9 test as digital found nothing, the same as mine. Acceptable. |
| 6. "On a path" sentence | **Applied** | Guide:82 uses my wording. Lead magnet:122 adds "roughly". Leaving out the 75% sentence was right: the figure is tied to specific course areas, and a one-line version would overstate it. |
| 7. Unsourced statements | **Applied** | Item 1: "We suggest..." (lead magnet:124, :128, :132; guide:100). Item 2: "close to the benchmark" (lead magnet:126; guide:98). Item 3: "10 to 20 points under" is only in the guide. I re-checked it against all four grade 8 and 9 rows, and it's correct. Item 4: lead magnet:115. Item 5: lead magnet:83, guide:90. Item 6: guide:94. Item 7: lead magnet:83, guide:69. |
| 8. Estimate vs benchmark | **Applied** | Lead magnet:167 and :172; guide:109. |
| 9. C2 | **Applied, held** | Card check (lead magnet:180) matches `privacy.html:67,77` ("USD 0.50 ... refunded straight away", US and territories, under 13). Reads "where your child lives". The DPDP note links to open question 5. See N3. |
| 10. "Explanation after every question" | **Marked [CONFIRM], but the wording needs a change regardless (N2)** | Lead magnet:165; guide:121. |
| 11. Footnote | **Applied** | The first two sentences match `brand.js:54-57` word for word in both drafts. The Bluebook™ sentence isn't in `brand.js` (see N5). |
| 12. Before-publication checklist | **Applied** | Lead magnet:12-16; guide:11-15. Some strip items are missing (N3). |

## New findings

### N1. "A quiet hour" understates the full-length test. Severity: fix before final

- **Rule:** FTC truth in advertising; SATPrep rule 5 (accuracy). https://www.ftc.gov/business-guidance/advertising-marketing
- **Where:**
  - Guide:111: "A full-length test gives a closer estimate than a short practice set. One quiet hour at home is enough to start, and then you have a baseline."
  - Lead magnet:85: "A first practice test in a quiet hour at home is a good place to start."
- **Risk:** the guide says, 44 lines earlier (guide:67, sourced), that the PSAT 8/9 test is 2 hours and 14 minutes of testing. Telling a parent that one hour gives a full-test baseline contradicts the page's own sourced figure. A parent who plans for an hour finds a test more than twice as long.
- **Fix:**
  - Guide:111: "A full-length test gives a closer estimate than a short practice set. Set aside a quiet afternoon at home: the PSAT™ 8/9 test is 2 hours 14 minutes of testing, plus breaks."
  - Lead magnet:85: "A first full-length practice test, on a quiet afternoon at home, is a good place to start."
  - Don't give a break length unless it's sourced.

### N2. "After every question" and its fallback are both untrue for the full test. Severity: fix before final (affects fix 10)

- **Rule:** FTC truth in advertising (net impression); SATPrep rule 5.
- **Where:**
  - Lead magnet:165, a standalone feature bullet "An explanation after every question", with the fallback "Feedback after each answer".
  - Guide:121 is already scoped to practice sets ("short practice sets ... with an explanation after every question"), which is fine.
- **Finding:** in the full-length test the app says "There's no feedback until the end" (master `index.html:460`, working tree `index.html:641`). Explanations appear after each question in practice sets (master `script.js:1865`), and in the "Review answers" / "Show detailed explanation" panel afterwards (master `script.js:1932-1938`). The lead magnet's bullet sits next to the full-test bullet and doesn't limit itself to practice sets. Its fallback, "Feedback after each answer", has the same problem.
- **Fix:** scope both versions to practice sets.
  - Confirmed: "**In practice sets, an explanation after each question**, so a wrong answer becomes something to learn from."
  - Fallback: "**In practice sets, feedback after each answer**..."
  - Only add "and in the full test, explanations in the review at the end" if the tester confirms the full-test results show them.
  - The [CONFIRM] condition (the tester checks explanation coverage on master's 75,528-question bank) still applies to the "explanation" version.

### N3. Strip lists leave out the held C2 block and the designer briefs. Severity: fix before final

- **Rule:** my report's condition P3, and F1's principle (remove held material, don't just hold it in place).
- **Where:**
  - Lead magnet:14. The strip list doesn't name Variant C2 (lines 176-183), the designer brief (:73) or the footnote note (:191).
  - Guide:13. It doesn't name the designer brief (:51).
- **Risk:** C2 is labelled "HELD" in its heading, but it sits inside the file the owner will publish from. If the page is copied whole, it advertises accounts, parental consent and daily parent emails that aren't live, plus the India DPDP question that's still open.
- **Fix:**
  - Add "Variant C2 (all of it), the designer brief and the note under the trademark notice" to the lead magnet's strip list.
  - Add "the designer brief" to the guide's strip list.
  - Better: move C2 to its own held file, as was done for section D.

### N4. Held file refers to a trademark notice "below" that isn't there. Severity: note

- **Where:** `marketing/2026-10-25-lead-magnet-email-HELD.md:58`, "[Trademark notice, as below]". Nothing follows.
- **Fix:** none needed while it's held (its item 7 already asks for its own footnote). When it's built, put the full text in.
- I couldn't check the "moved unchanged" claim word for word, because `marketing/` is untracked and has no history. The fields, the 18+ tick, the line-50 promotion and the placeholder footer match what F1 described.

### N5. Bluebook™ sentence and `brand.js`. Severity: note (owner action)

- **Where:** lead magnet:189 and :191; guide:137.
- **Finding:** keeping `brand.js` as the single source for the first two sentences, with the Bluebook™ sentence only on these surfaces, is acceptable for drafts.
- **Owner action:** before publishing, add a variant to `brand.js` (for example `trademarkNoticeMarketing`) so the wording has one source. Settle "this product" vs "this site" at the same time (open question 1). I didn't change `brand.js`.

### N6. On the PDF, SAT appears only inside a quotation. Severity: note

- **Where:** the designer brief (lead magnet:73) lists SAT® among the PDF's marked first uses. In section B, the only "SAT" is inside the College Board quotation (:91).
- **Fix:** don't add ® inside the quotation, because that changes a quote. The footnote covers the mark. Either remove SAT® from the brief's list, or note that it appears only in the quotation.

### N7. Score reports "by skill area". Severity: note

- **Where:**
  - Lead magnet:127: "The score report and most practice tools break scores down by skill area."
  - Guide:98: "which skill areas on the score report were weakest".
- **Finding:** neither claims table lists these. "Most practice tools" is a generalisation.
- **Fix:** add a College Board source showing the PSAT 8/9 score report gives skill-area performance, or reword: "Your child's score report may show results by skill area. Many practice tools do too."

## Publication preconditions (owner-side, unchanged)

- **P1.** Don't publish, and don't link to the app, until the renamed phase-4c build is live with:
  - a name and domain without a College Board mark. Master `53e0cc3` is still "SAT Prep", with marks in its `<title>` and meta description (`index.html:7`).
  - the non-affiliation footnote
  - a published privacy notice
  - a production Desmos key and commercial terms. Until then, the C1 calculator bullet stays held.
- **P2.** Replace "[Brand]" with the final name, and check that the name, handles and domain have no mark.
- **P3.** Strip all internal material, including the N3 additions.
- **P4.** Any paid promotion needs its own review: no marks in ad text or keywords, target parents and adults only, no search ads on mark phrases.
- **Hosting (F10, unchanged):**
  - no analytics, pixels, tag managers, external fonts, embeds or social widgets
  - the PDF on the same origin, with no identifying UTM parameters
  - a privacy-notice link in the site footer
  - `rel="noopener noreferrer"` on College Board links
  - the check stays ungated

## External requests found

None new. The drafts are text, and as designed they add no scripts, pixels, fonts or embeds.

| Domain | Purpose | What it could receive |
|---|---|---|
| The marketing site's own host (not chosen) | Landing page, guide, PDF | IP address, user agent, referrer, paths (server logs) |
| `satsuite.collegeboard.org` (outbound links when clicked) | Sources | Referrer and IP address. Use `noreferrer`. |
| The app host (after P1, the new domain) | "See how [Brand] works" | IP address, user agent, referrer; then whatever the app collects (phase-4c reports) |
| `www.desmos.com` (indirect, via the app's calculator) | Calculator | IP address, user agent, origin (phase-4c R-A) |
| Email provider (held block only; not built) | Delivery email, tips | Parent email, consent ticks |

## Open questions for the owner or a lawyer

1. Unchanged from the first review, questions 1 to 5. The drafts repeat them correctly in their headers:
   - footnote scope (College Board®, Bluebook™, ™ for PSAT 10 and PSAT 8/9, "this product" vs "this site")
   - organic SEO on mark phrases
   - re-adding the app's "PSAT 8/9-level questions" disclosure
   - the age-screen design for the mailing list under DPDP
   - DPDP "behavioural monitoring" and the daily parent email

   Source for the trademark questions: https://privacy.collegeboard.org/copyright-trademark/guidelines and its list of marks.
2. Tester: is there a non-empty explanation for every question in master's live bank (fix 10)? Does the full-test results screen show explanations (N2)?
3. Owner: should Variant C2 move to its own held file, as section D did (N3)?

## Final check 2026-10-25

**Verdict: CLEAR WITH NOTES (as drafts).** N1 to N4, N6 and N7 are closed. I found no new issues. Publishing is still blocked by P1 to P4 (owner-side), and the [CONFIRM] and [HOLD] markers are still open.

Scope: the four `marketing/2026-10-25-*` files, all read in full, including each one's "Changes after recheck" table. I also grepped working-tree `index.html` for the "no feedback" line. Nothing was run, no sources were re-fetched, and `tests/` wasn't touched. Bash was refused, so I wrote this section by rewriting the file with the Write tool. The sections above are unchanged.

| Note | Status | Evidence |
|---|---|---|
| N1 | Closed | Lead magnet:106 uses the suggested wording. Guide:129 states the sourced 2 hours 14 minutes and leaves out "plus breaks" because the structure page doesn't mention a break. That is accurate and better than my suggested text. |
| N2 | Closed | Lead magnet:186 and guide:139 are limited to practice sets, and so are both fallbacks. "No feedback until the end" was added to the full-test descriptions (lead magnet:187, guide:139). It matches working-tree `index.html:641`. No claim about full-test explanations was added. [CONFIRM] stays until the tester checks explanation coverage. |
| N3 | Closed | C2 is now in `marketing/2026-10-25-lead-magnet-C2-HELD.md`, with the card-check and "where your child lives" wording as rechecked, its own strip list, and claims 22 to 25. The lead magnet's strip list (:14-21) and the guide's (:13-18) now name the designer briefs, the footnote note, the notice placeholder and the page-settings labels. |
| N4 | Closed | Email-HELD:58 has the full notice, identical to the lead magnet's. It names marks the email body doesn't use, and Changes N4 records that this must be brought in line with the final email when it's built (F1 item 7). |
| N6 | Closed | The brief (lead magnet:94) no longer lists SAT® and says not to mark the quotation. The quotation itself is unchanged. |
| N7 | Closed | Lead magnet:148 and guide:116 use the softened wording. Claims row 27 in both files explains why no source is cited. |
| N5 | Open (owner) | `brand.js` variant and "this product" vs "this site" (open question 1). |

Nothing new found:
- First marked uses are still in place: guide:77 PSAT™ 8/9 and :84 SAT®; lead magnet:104-105 and C1:182 SAT® Suite.
- C2 adds no marks.
- The lead magnet's open question 5 now points to the C2 file.

The open questions above are unchanged, except question 3: the operator moved C2 out. Tester question 2 is still open.
