Verdict: PASS WITH NOTES

# Compliance review: release 10, delta bac38b62..f77561ad (2026-12-09)

Nothing blocks the deploy, and none of the notes below is a condition for deploying. This is a compliance review, not legal advice. Nothing here declares the product legally safe.

## Scope
- `git diff bac38b62 f77561ad` (36 files), read on branch scholar-r10-compliance at f77561ad. Code and markup: `index.html`, `parent.js`, `account.js`, `core/i18n.js`, `core/strings.js` (18 `pick.*` entries), `core/workspace.js` (comment only), `core/plans.js`, `checkout.html`, `admin.html`, `confirm.html`, `privacy.html`, `auth/confirm/index.html`, `trademarks/index.html` (`styles.css?v=` only), `styles.css`, `sw.js`, `packs/registry.js`, the msse-4 and msse-7 pack and manifest files, two content items (`msse-math:9628kptr47`, `msse-math:gxrhc76yjm`) with their content-dist files, and the tests.
- Reports read: `reports/dev/2026-12-09-scholar-r10.md`, `reports/content/2026-12-09-scholar-r10-marathi-proofread.md`, `reports/content/2026-12-09-msse-fix-9628-author.md`, `reports/content/2026-12-09-msse-fix-9628-review.md`, and my earlier ruling `reports/compliance/2026-12-09-scholar-parent-mr-9-delta-f9623178.md`.
- Context read outside the delta: `privacy.html` (the whole notice), `supabase/functions/_shared/brand.js` (CB_NOTICE, FOOT_LINE, MARKS, apply), `backend.js:223, 339-361, 804, 812`, `checkout.js:61`.
- Rules applied: the owner rules (lean compliance; no "official"; no promises of scores, ranks or selection; no downplaying; no age or birth-year prompts and no 18+ wording; children only through parent accounts; the founder anonymous), the DPDP Act 2023 and the College Board trademark guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines, re-checked today).

## Findings

### Blocking
None.

### Non-blocking

**1. Question 1: the College Board/NMSC footnote. The parent page is right to drop it; privacy.html must keep it; confirm.html and checkout.html may drop it (note).**
- **Rule.** The College Board guidelines (re-checked 2026-12-09) say the disclaimer must be "at the bottom of each respective page" that includes a College Board mark, and that a Terms or Legal Notice page does not count. The PSAT/NMSQT® sentence is required word for word wherever that mark is used. The owner rule matches this: the footnote stays only on pages that use SAT/PSAT marks.
- **Parent page (`index.html:1250`): correct.** The page no longer offers or shows a paused exam (`parent.js:140-145` `pausedExam`/`shownExams`, used at `:345` for the card and `:485` for the read-only view; the form's `catalog()` excludes paused exams). With SAT gone, no College Board mark shows, so no footnote is needed. The Trademarks link remains and is labelled in Marathi (`parent.js:110`). The carried note 5 from 9be9b511 (footer and Exams list in the same release) is now closed.
- **privacy.html: keep it.** The notice itself uses the marks: "SAT® Suite" at `privacy.html:70` and `:71`, and "PSAT™ and SAT®" at `:78`. The footnote at `privacy.html:190` is therefore still required on that page, and /trademarks/ can't stand in for it (a legal page doesn't count). The only way to drop it is to remove the marks from the notice's text; see open question 1.
- **confirm.html (`confirm.html:51`): not required.** The page shows no College Board mark: its markup and inline script name no exam and don't read the registry. Under the owner rule the footnote should go. Cost: removing one `<span data-tm-line></span>` and updating any test that expects it. This is not urgent, because showing a correct disclaimer where none is needed has no legal consequence.
- **checkout.html (`checkout.html:44`): not required today.** Plans are off. `sellable()` leaves paused packs out, and the page shows no mark: `checkout.js:61` strips ® and ™ from exam names. The owner may drop it on the same terms as confirm.html. **If a SAT plan is ever sold again,** the footnote has to come back, and `checkout.js:61` would then need to stop stripping the symbols (the first-use ® rule). Record this with the "before plans are turned on" checklist.
- **trademarks/index.html:** the full notice is unchanged. That is correct.
- **index.html elsewhere:** the screens that still carry the line (`index.html:476, 514, 600, 618, 691, 734, 913, 1102, 1130, 1232`) are SAT's own, or the generic picker footer filled only when SAT is on offer, as the developer reports. That is consistent with the rule.

**2. Question 2: `?lang=` needs no privacy-notice change (note, no action).**
- **Code:** `core/i18n.js:441-455` writes the same `examstdy.lang` value the header switch writes, on the device, then removes `lang` from the address with `history.replaceState`. Nothing is fetched or sent.
- **The notice already covers it.** `privacy.html:80` lists "The language you chose for the site (Marathi or English), on this device (examstdy.lang, in local storage) and on your account". The "on your account" part is the page language that sign-up saves to the account's metadata (`backend.js:223`, `:804`, `:812`). A `?lang=` link can now set that value too, but the data item, its purpose (show the site and write emails in that language) and its storage are the same. "The language you chose" still fairly describes a language picked by tapping a link labelled for it.
- **The ad tags and counts are unaffected.** `lang` is removed before `acqFromUrl` (`backend.js:339-345`) reads the address, and that function reads only the named campaign parameters anyway. The anonymous counts keep the page address "without anything after '?' except our campaign tags" (`privacy.html:89`). So no language is recorded in a count, and "There is no ... language" in that paragraph stays true.

**3. Question 3: keeping a child's paused exam (hidden) when the parent saves is acceptable. One sentence of the notice is now slightly inaccurate (note, fix at the next privacy.html edit).**
- **Why it's acceptable.** `parent.js:638` adds back only exam ids the child's profile already holds. Nothing new is collected. The pause is temporary (the owner's "archive, delete nothing"), so the purpose for which the choice was given hasn't ended. That is the condition for erasure under DPDP s.8(7). This matches my rulings on `keepPaused` (2026-12-06 civil-pause) and on paused-exam data (2026-12-08 scholarship-only, open question 2). The notice already says that data for paused exams is kept and can be downloaded or deleted (`privacy.html:43`), and it lists "the exams they practise" as a child-profile item (`:66`). The parent's data download includes each child's profile (`:123`), which covers access.
- **The inaccurate sentence.** `privacy.html:123` says the parent "sees each child's exams" and "can change their exams". For a child who had SAT, the parent no longer sees it, and saving the form can't remove it. That is now literally untrue for those children, which is the owner's test for a sentence to flag.
- **Fix:** add one clause to `:123`, for example: "(an exam whose practice is paused isn't shown or offered, but stays saved with the child's profile and in the data download; to have it removed, email privacy@examstdy.com or remove the child)". Cost: the text edit, `PRIVACY_UPDATED` in brand.js, and the pinned-hash test. Do this at the next privacy.html edit; it doesn't hold this release.
- **Erasure.** The parent can no longer untick a paused exam themselves. DPDP s.12 erasure is still available, through the published contact (`privacy.html:47`) or by removing the child (`:124`). That is enough. A self-serve control is not required.
- The lawyer question on how long paused-exam data may be kept stays open (carried below).

**4. Question 4: the explanation-only edit to two approved items. Nothing legal for the owner, and two small process points (note).**
- **What changed** (`content/msse-math/ups-pyq-2026.jsonl`, `content/msse-math/pss-pyq-2025.jsonl`, one line each): our own explanation and hint text. These corrected a false maths statement ("no common factor", when 1 divides both). The stem, options, key, provenance and year/paper labels are unchanged (field diff in the review report, section 1). So the past-paper rule (labelled with year and paper) and content provenance are unaffected, and a corrected explanation reduces a misleading-content risk. Keeping `approved` without a new transition is a content-process choice, and no law or platform rule turns on it.
- **For the owner (not legal):**
  - The review report asks for the owner's spot-check of both items (about 30 seconds each). That is the owner's own quality gate.
  - The new Marathi explanation of 9628kptr47 ships under its existing `reviewed` status. The Marathi proofreader has now passed it (r10 proofread report, "9628kptr47 (rev 2): PASS"), so this gap is closed.
  - The proofreader found the error in an organic post built from 9628kptr47. No marketing draft in the repo contains the old wording (I searched). If that post exists outside the repo, use the corrected sentence before it is published.

**5. The rest of the delta: no finding (note).**
- **The `pick.*` strings** (`core/strings.js:907-933`): no "official"/अधिकृत, no promise of a score, rank or selection, no downplaying, no age or birth-year prompt, and no 18+ wording. "Parent or guardian" / "पालक किंवा संरक्षक" keeps the parent-account model.
- **`account.js:1443-1448`:** `data-no-i18n` on a child's name and the parent's email stops them being translated. It changes no data.
- **Script versions** (`checkout.html`, `admin.html`, `parent.js:51`, `core/plans.js:69`) and `sw.js` SHELL 143 are local cache keys only.
- **The phone labels** (`parent.js:481-494`, `styles.css`) are presentation only.
- **The 7-day totals** still include paused-exam practice (developer report, item 1). These are counts with no mark or exam name, so there is no trademark issue.

## External requests found (delta)
None added. Every changed `<script>`/`<link>` is a local version bump. The `?lang=` handler makes no request. The existing set is unchanged: Supabase (Mumbai), Render, Resend, Google sign-in (sign-in and sign-up screens only), Desmos (only when the calculator opens) and Razorpay (checkout only, with plans off).

## Conditions
None for this deploy. Follow-ups:
1. At the next privacy.html edit, the `:123` clause (finding 3).
2. Owner's choice, low priority: drop the footnote from `confirm.html:51` and `checkout.html:44` (finding 1).
3. Add to the "before plans are turned on" checklist: a SAT plan would need the footnote on checkout.html back, and `checkout.js:61` to keep the ®/™ (finding 1).

## Open questions for the owner or a lawyer
1. **The College Board "home page" wording** (https://privacy.collegeboard.org/copyright-trademark/guidelines): the disclaimer "must appear on the web site home page and on all internal web pages that include College Board marks". The home page has been mark-free and line-free since the owner's 2026-12-08 decision, while privacy.html, /trademarks/ and the paused SAT screens still use marks. This is not new in this delta. The low-cost way to settle it would be to reword `privacy.html:70, 71, 78` to refer to "the exams whose practice is paused" without the marks. That would also retire the "SAT® Suite" wording, which echoes the College Board's programme name (compliance F10). Only /trademarks/ and the SAT screens themselves would then carry a mark. Owner decision. A lawyer only if the owner wants certainty on the home-page clause.
2. **Carried, still open:**
   - production `child_profiles.birth_year` non-null rows;
   - legacy parents who picked msse-4/msse-7 after 29 November with a likely-false `13-17` consent record;
   - for a lawyer, before 13 May 2027: is the parent's own account on the scholarship path enough as verifiable parental consent (DPDP Rules, Rule 10);
   - for a lawyer: how long paused-exam data may be kept under s.8(7) if the user does nothing.
