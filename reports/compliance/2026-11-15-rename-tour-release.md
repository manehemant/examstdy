# Compliance review: ExamStdy rename and first-time tour (e47624b)

- **Date:** 2026-11-15
- **Reviewer:** satprep-compliance-reviewer. This report finds risks. It is not legal advice and does not declare anything legally safe.
- **Verdict:** **BLOCK as committed.** The block is on wording only. Three public text changes make claims or statements the deployed site can't back: F1 (the meta description, manifest and tagline advertise JEE, NEET, UPSC, MPSC and GRE practice that the deploy doesn't contain), F2 (the notice says JEE is conducted by NTA, which is wrong for JEE Advanced, and leaves out ETS's own non-endorsement sentence) and F3 (GRE® and SAT® used as bare nouns, and GRE in a meta tag). After the exact fixes below, the release becomes **PASS WITH CONDITIONS**. The conditions are F4 and F5: the privacy-notice placeholders must be filled before the site is promoted or linked from social profiles. The tour, the data-file name and external requests raise no blocking issue.

## Scope

- `git diff origin/master e47624b` (origin/master = 361e6b5, the current demo deploy). Read in full: `supabase/functions/_shared/brand.js`, `index.html`, `manifest.webmanifest`, `privacy.html`, `confirm.html`, `account.js` (data download), `core/tour.js`, the tour code in `script.js` (5440-5491), `sw.js`, `render.yaml`, `config.js`.
- The non-affiliation lines in `packs/{gre,jee-main,jee-adv,neet,upsc-pre,mpsc-pre}/facts.md`.
- The B6, C1 and C2 checks in `tests/phase4c-unit-test.js:605-626`. I ran `node tests/phase4c-unit-test.js`: 260 passed, 0 failed. All B6, C1 and C2 checks pass.
- An external-request scan of every shipped file (the `render.yaml` build list).
- Prior context: `reports/compliance/2026-11-15-examstdy-social-kit.md` and `-recheck.md`, which raised the same points for the social profiles.
- Sources re-checked today: the ETS trademark guidelines (https://www.ets.org/legal/trademarks.html, read 2026-11-15).
- No code was edited and no git operations were run.

What visitors actually get: `render.yaml` publishes only `packs/sat/`. In demo mode (`backend.js:134-143`), visitors skip sign-in and get a browser-only guest account with SAT Suite practice (PSAT™ 8/9, PSAT/NMSQT®/PSAT™ 10, SAT®) and nothing else.

---

## Findings

### F1. The site-level copy advertises practice for exams the site doesn't offer. BLOCK
- **Rule:** FTC truth in advertising (https://www.ftc.gov/business-guidance/advertising-marketing). India: Consumer Protection Act 2019 and the CCPA guidelines on misleading advertisements, including the 2024 coaching-sector guidelines (re-check: https://consumeraffairs.nic.in/). ASCI Code Chapter I (https://www.ascionline.in/the-asci-code/). This is the same issue as social-kit findings 1 and R1.
- **Where:**
  - `supabase/functions/_shared/brand.js:54` `description`, repeated in `index.html:9` (meta description) and `manifest.webmanifest:4`: "Practice for competitive exams: JEE, NEET, UPSC, MPSC, GRE and more…"
  - `brand.js:57` `tagline`, rendered at `index.html:37` (sign-in screen): "Practice that adapts to you, for competitive exams: JEE, NEET, UPSC, MPSC, GRE® and SAT®."
- **Risk:** The meta description is what search engines show, and the manifest description is what install prompts show. Both name five exams that a visitor can't practise on the deployed site, and neither names the SAT Suite practice the site does offer. The tagline is mostly hidden in demo, because demo skips sign-in, but it is in the public page and shows after sign-out. Visitors reaching the site in India (JEE, NEET, UPSC, MPSC) would be offered something that doesn't exist. The social-kit recheck already ruled that even GRE and CSAT aren't live yet.
- **Fix (exact):**
  - `brand.js` `description`: replace it with wording that names no exam until a pack ships. This also keeps C2 and the ETS rule satisfied:
    `"Adaptive exam practice with instant feedback and timed practice tests."`
    Copy it word for word into `manifest.webmanifest` `description` and `index.html:9`. The C2 test requires all three to match.
  - `brand.js` `tagline`: say what is live, and label the rest as coming:
    `"Practice that adapts to you, for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests. JEE, NEET, UPSC, MPSC and GRE® General Test practice is coming soon."`
    (PSAT/NMSQT® is covered by the C1 sentence in the notice on the same screen, `index.html:175`.) Use "coming soon" only if those packs really are planned. If no date is certain, drop the second sentence.
  - When each pack goes live on the deployed site, add its exam to the description and move it from "coming soon" to the live list in the tagline. Re-review at that point.
  - Suggested test (owner's choice): a check in `tests/phase4c-unit-test.js` that every exam named in `BRAND.description` or `BRAND.tagline` has a pack directory copied by `render.yaml`.

### F2. The trademark notice gets the JEE fact wrong and leaves out ETS's own wording. BLOCK
- **Rule:** College Board guidelines, no implied endorsement (https://privacy.collegeboard.org/copyright-trademark/guidelines). ETS trademark guidelines (https://www.ets.org/legal/trademarks.html): "the following notice should appear … at the bottom of each web page: '[mark] is a registered trademark of ETS. This product is not endorsed or approved by ETS.'" The packs' own notices: `packs/gre/facts.md:3`, `packs/jee-main/facts.md:5`, `packs/jee-adv/facts.md:5`, `packs/neet/facts.md:5`, `packs/upsc-pre/facts.md:3`, `packs/mpsc-pre/facts.md:3`.
- **Where:** `brand.js:69-71`. The notice prints on every page (`index.html:175, 246, 425, 613, 641, 742`; `confirm.html:51`; `privacy.html:126`) and in every email.
- **What's fine:** The two College Board sentences are unchanged, character for character. That includes the C1 PSAT/NMSQT® sentence with the NMSC disclaimer, and the C1 test passes. The UPSC and MPSC sentence is accurate.
- **Risk:**
  1. "JEE and NEET are conducted by the National Testing Agency (NTA)" is false for JEE Advanced, which the IITs run under the Joint Admission Board (`packs/jee-adv/facts.md:5`). The repo has a `jee-adv` pack, and social-kit finding 6 already corrected this.
  2. The ETS sentence "This product is not endorsed or approved by ETS." is missing. The combined sentence says "not affiliated with or endorsed by", which leaves out "approved", and ETS asks for its wording on each web page.
  3. The notice is thinner than the packs' notices: it leaves out NMC for NEET and the IITs/JAB for JEE Advanced.
- **Fix (exact):** Replace the tail of `trademarkNotice`, from "GRE®" to the end, so the whole notice reads:
  > SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product. PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product. GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS. JEE (Main) and NEET (UG) are conducted by the National Testing Agency (NTA), and JEE (Advanced) by the Indian Institutes of Technology under the Joint Admission Board; UPSC and MPSC are the Union and Maharashtra Public Service Commissions. ExamStdy is not affiliated with, endorsed by or approved by any of these bodies, or by the National Medical Commission; their names are used only to describe the exams the practice is for.

  Keep `NAME +` for "ExamStdy", as the code already does. Suggested test: assert that the notice includes "GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS." and does not match `/JEE and NEET are conducted by the National Testing Agency/`.
- **Lawyer:** The owner's lawyer should confirm the final wording (`brand.js` already says so).

### F3. Exam marks used as nouns, and GRE in a meta tag. BLOCK (fixed by F1's text)
- **Rule:** College Board guidelines: marks used only as adjectives, never alone (https://privacy.collegeboard.org/copyright-trademark/guidelines). ETS: "should never be displayed alone… used as a proper adjective… followed by the appropriate registry symbol and generic term", and not as an "advertising keyword" (https://www.ets.org/legal/trademarks.html). C2 bars College Board marks in meta tags.
- **Where:**
  - `brand.js:57` tagline: "…GRE® and SAT®." Both marks end the sentence with no generic term.
  - `index.html:9`, `manifest.webmanifest:4`, `brand.js:54`: "GRE and more". This is a bare noun in a meta tag, without ®. The C2 regex (`tests/phase4c-unit-test.js:620`, `/\bP?SAT\b|NMSQT|[®™]/`) forbids ®, so GRE can only appear there unmarked. ETS's rule against search-keyword use points the same way as C2.
- **Fix:** F1's replacement description (no exam names) and tagline ("…SAT® tests", "GRE® General Test practice") fix both. Also extend the C2 regex to cover ETS marks, `/\bP?SAT\b|NMSQT|\bGRE\b|[®™]/`, so GRE can't come back into a meta tag.

### F4. Privacy notice: placeholders and "Last updated: [date]" on a public demo. Fix before the site is promoted (condition)
- **Rule:** COPPA amended rule, privacy notice (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule). UK/EU GDPR Art. 13 (the controller's identity and contact). India DPDP Act s.5 (notice) (https://www.meity.gov.in/data-protection-framework).
- **Where:** `privacy.html:41` (DRAFT banner), `:43` ("Last updated: [date]"), `:46` (operator name, address, phone and privacy email all come from the `brand.js:25-30` placeholders, "[legal name of the owner or company]" and so on), plus `:91-92, 97-98, 110-111, 118` (legal-review brackets).
- **Assessment for this deploy:** In demo mode nothing is sent to us. There are no accounts on a server, no emails, no age gate run against a backend, and progress stays in browser storage (`backend.js:134-143`, banner "Demo: progress stays in this browser only."). The only processing of personal data is Render's hosting logs (IP address, URLs) and, if the calculator is opened, Desmos (IP address, browser). That residual processing still has no identified operator or contact. A notice marked "Not yet in force" means the public site has no notice in force at all. I treat this as acceptable risk only while the demo is unpromoted. It isn't acceptable once the social profiles link to examstdy.com.
- **Fix (condition, before any link or promotion):**
  1. Fill in at least `OPERATOR.name` and `OPERATOR.privacyEmail` in `brand.js`, and set a real date at `privacy.html:43`.
  2. Add a short demo paragraph under "The short version", for example: "This site is currently a demo: there are no accounts on our servers, and your practice is stored only in this browser. Our host (Render) keeps standard server logs, including IP addresses; the calculator loads from desmos.com when you open it." Remove it when real accounts launch.
  3. Before real accounts launch: resolve every bracket and get the lawyer's sign-off. This was already a launch blocker.

### F5. The privacy notice's "practice app for" line is accurate now, but out of step with the site-level copy. Note (resolved by F1)
- **Where:** `privacy.html:43`: "a practice app for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests" (`testsLine`).
- **Assessment:** This line correctly describes what is deployed. Keep it. Once F1 is fixed, the tagline and the notice agree. When new packs go live, update `testsLine` (or add a separate notice line), and check the ETS and other notices for each mark it adds.

### F6. Tour: `tourSeen` flag. No issue; one transparency note
- **Rule:** COPPA data minimisation and no tracking. UK AADC standards 8 (data minimisation) and 14 (nudges).
- **Where:** `core/tour.js` (no network code: no `fetch`, beacon, URL or third-party library), `script.js:5457-5491` (writes `tourSeen: <version number>` into the existing profile key), `script.js:4413` (the profile sanitiser keeps only a positive integer).
- **Assessment:** The flag is a single integer, only to avoid showing the tour twice. It isn't analytics: no step, timing or click data is recorded. In demo it stays in the browser. With real accounts it syncs inside the profile, which the notice already covers as "app settings" (`privacy.html:62`). The data download includes it. Skip and Esc are always available, so the tour isn't a dark pattern.
- **Optional:** When the notice is next revised, write "app settings (such as theme, text size and whether you've seen the tour)" so readers know what "app settings" means.

### F7. Tour wording: "the real {exam} pattern". Fix soon
- **Rule:** College Board guidelines, no implied endorsement or official status (https://privacy.collegeboard.org/copyright-trademark/guidelines). FTC truth in advertising.
- **Where:** `core/tour.js:38` `"tour.mock": "Timed papers in the real {exam} pattern."`, filled with `currentTest().name` ("SAT", "PSAT 8/9", "PSAT/NMSQT & PSAT 10"). `core/tour.js:40` "Switch exams…".
- **Risk:** "real" can read as official or authentic College Board material, and the same string will later fill with JEE, NEET and so on, where the packs' notices forbid "official". The plain (unmarked) name follows the app's existing first-use convention: the dashboard badge carries the mark (`script.js:1745-1752`), and the page footer carries the notice. So the mark use itself is acceptable.
- **Fix:** `"tour.mock": "Timed practice tests that follow the {exam} format."` "Switch exams" is acceptable today, because the demo offers PSAT 8/9, PSAT/NMSQT and PSAT 10, and SAT practice.

### F8. Data download file name. No issue
- **Where:** `account.js:940`. The file is now `examstdy-my-data-<day>.json`, derived from `BRAND.name`. It contains no mark and no personal data in the name.

### F9. Deploy hygiene that affects compliance. Note
1. **DEMO_MODE:** `config.js` on e47624b has `DEMO_MODE: false`, while origin/master (demo commit be8d11f) has `true`. Earlier merges kept master's value. Check that the merge into master keeps `true`. Otherwise the site shows the "not set up" screen. That is not a privacy problem, but it isn't the reviewed demo either.
2. **"satprep" host name:** `render.yaml:33` service `satprep`, and `supabase/README.md:112-130, 159-160, 215` still use `https://satprep-hd7s.onrender.com`, including as the privacy-notice URL for the Google OAuth consent screen. The College Board guidelines bar SAT in a domain. If the onrender.com address keeps serving the site next to examstdy.com, redirect it to examstdy.com or turn it off, and point the README and the OAuth set-up at `https://examstdy.com/privacy.html` before Google sign-in is configured. (This was a pre-existing issue; the rename makes it fixable now.)
3. **Indexing:** `index.html` has no `robots` meta. If the owner wants the demo kept out of search until launch, adding `<meta name="robots" content="noindex" />` lowers the exposure from F1 and F4. This is an owner's choice, not a requirement.

### F10. B6, C1 and C2 rules in tests/phase4c-unit-test.js. Pass, with two gaps
- B6 (`:605-615`): the manifest name matches `BRAND.name`, the name appears only in brand.js and the manifest, test names get their marks, and the notice names the marks. **PASS.**
- C1 (`:616-617`): the PSAT/NMSQT® and NMSC sentence is present word for word. **PASS.**
- C2 (`:619-626`): no College Board mark or symbol in meta tags or the manifest description, and the three descriptions match. **PASS.**
- **Gaps:** C2 doesn't cover ETS marks (fix in F3). Nothing tests the non-College Board part of the notice (fix in F2). Neither gap makes the current run wrong, but neither would catch the F2 or F3 problems coming back.

---

## External requests found

No new external requests in this commit. `core/tour.js` makes no requests. `BRAND.url` (`brand.js:49`) is informational and is never fetched.

| Domain | Purpose | What it could receive | Where |
|---|---|---|---|
| examstdy.com (Render) | Hosting: pages, scripts, question data, service worker | IP address, user agent, requested URLs (host logs) | `render.yaml`, `sw.js` |
| www.desmos.com | Graphing calculator, only when a student opens it | IP address, user agent, referrer origin (the CSP sets `no-referrer` only on confirm.html) | `script.js` (`https://www.desmos.com/api/v1.11/calculator.js`); CSP `render.yaml:92` |
| *.supabase.co | Backend (database, auth, functions). **Not contacted in demo**, because `SUPABASE_URL` is empty | (When configured: account and progress data, as the privacy notice describes) | `backend.js:408`; CSP |
| supabase-js | Served from our own `vendor/`, not a CDN | none external | `backend.js:226` |

No ad, analytics, pixel, font-CDN or beacon code was found (`sendBeacon`, `new Image(`, `importScripts`, iframes, Google Fonts: none).

## Open questions for the owner or a lawyer

1. **Notice wording:** Should the final non-affiliation text (F2) be lawyer-approved before deploy, or is the corrected text acceptable for the demo while approval is pending?
2. **Indian exam names:** Are "JEE", "NEET", "UPSC" or "MPSC" registered trademarks or otherwise protected names (for example under the Emblems and Names (Prevention of Improper Use) Act 1950 for government bodies)? Do they need more than descriptive use and a non-affiliation line? Check with an Indian IP lawyer.
3. **India coaching-ad guidelines:** Do the CCPA's 2024 guidelines for the coaching sector apply to a self-study app's site and tagline? If they do, what disclosures do they require (re-check https://consumeraffairs.nic.in/)?
4. **Operator identity on a public demo:** Is a demo with no accounts, but with host logs and Desmos, acceptable for a short time without a named operator and contact (GDPR Art. 13, EU e-Commerce Directive Art. 5, a German-style Impressum if EU visitors are expected)? Or must F4 be done before any public URL is live?
5. **Old host name:** Can Render's `satprep-hd7s.onrender.com` address be turned off or redirected once examstdy.com is attached (F9.2)?
6. **"Coming soon":** Is there a committed plan for each exam named in the suggested tagline? If not, drop the "coming soon" sentence (F1).
