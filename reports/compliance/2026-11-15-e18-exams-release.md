# Compliance review: e18-exams release (928fb3a, re-checked at 2475a7a)

- **Date:** 2026-11-15
- **Reviewer:** satprep-compliance-reviewer. This report finds risks. It is not legal advice and does not say anything is legally safe.
- **Final verdict (re-check at 2475a7a, 2026-11-16): PASS WITH CONDITIONS.** See "Re-check at 2475a7a" at the end of this report.
- **Original status: PARTIAL: paused** (coordinator pause, 2026-11-15). Every check in the brief was finished before the pause, so the findings below are complete for that scope. Not done: (a) re-reading the ETS trademark page, which failed to load (header overflow), so the ETS points rely on the earlier reading the same day; (b) checking each pattern number in `packs/*/facts.md` against the official PDFs (I checked the headline totals only); (c) a browser run of the new pages (text was rendered in Node instead).
- **Verdict:** **BLOCK as committed.** Three findings block, and each has a small text or data fix:
  - **F1:** `/sat/` (and `/gre/`) as website addresses.
  - **F2:** the "Most weight" syllabus shares, which aren't exam weightage.
  - **F3:** the JEE (Advanced) and UPSC patterns are shown without their year, and the JEE (Advanced) pattern cites a source that doesn't contain it.

  With those three fixed, the release becomes **PASS WITH CONDITIONS**. The conditions are F4 to F9, which must be fixed before the site is promoted or linked from the social profiles. The privacy side (`activeExam`, no consent bump, DPDP s.9) and external requests raise no blocking issue.

## Scope

- `git diff origin/master 928fb3a` (origin/master = 361e6b5, the current demo deploy; 928fb3a = origin/e18-exams). I read it from a `git archive` copy in the scratchpad. No code was edited and no git operations were run in any checkout.
- Read in full: `core/workspace.js`, `core/exam-router.js`, `core/storage-keys.js` (diff), `packs/registry.js`, `packs/*/pack.json` (the fields shown on screen), the relevant parts of `packs/*/facts.md`, `supabase/functions/_shared/brand.js`, `index.html`, `privacy.html`, `manifest.webmanifest` (diffs), `render.yaml`, `sw.js` (diff), `config.js`, `consent.js` (notice version), the `consentNotice()` function in `templates.js`, `account.js` (export), `core/math-render.js`, `vendor/README.md`, and the demo chart code in `script.js` (2568-2730).
- I rendered the exact pattern and syllabus text of all six coming-soon workspaces by running `core/workspace.js`'s `patternHtml`/`syllabusHtml` against each `pack.js` in Node (output quoted below).
- I ran `node tests/phase4c-unit-test.js` on the snapshot: **261 passed, 0 failed**. B6, C1, C2 and the new "Rename F2" check all pass.
- External-request scan of every file `render.yaml` publishes, including `vendor/katex-0.19.1/`.
- Sources re-checked today: the College Board trademark guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines, read 2026-11-15). The ETS trademark page (https://www.ets.org/legal/trademarks.html) failed to load today (header overflow). For ETS I rely on the 2026-11-15 reading quoted in `reports/compliance/2026-11-15-rename-tour-release.md`.
- Prior findings: the rename review's F1, F2 and F3 are fixed in this branch (`brand.js` description, tagline and notice; the extended C2 regex).

What visitors get: demo mode (no accounts; progress stays in the browser), SAT Suite practice, and the six new exams as pattern-and-syllabus pages only. No question content for the new packs ships. `packs/<id>/pack.js` holds `pack.json` plus chapter names only, and `data/` holds only SAT data.

---

## Findings

### F1. "SAT" (and "GRE") in website addresses: `/sat/`, `/gre/`. BLOCK for `/sat/`; fix soon for `/gre/`
- **Rule:** College Board guidelines, Improper Use item 3: "Do not use or register, in whole or in part, any College Board trademark … as part of … Internet domain names, web site addresses, or meta tags" (https://privacy.collegeboard.org/copyright-trademark/guidelines, re-read 2026-11-15). ETS: marks are to be used only as adjectives followed by the generic term, and not as advertising keywords (https://www.ets.org/legal/trademarks.html, reading of 2026-11-15).
- **Where:** `render.yaml:84-89` (the `/sat` redirect and the `/sat/*` rewrite), the `/sat/*` header rules (around `render.yaml:150-155`) and the `/gre`, `/gre/*` routes and headers. `sw.js` `EXAM_PATH` (includes `sat|…|gre`). `core/exam-router.js:67` `pathFor()`, which builds `/sat/` and `/gre/` from the pack ids. `core/workspace.js:116` pushes that path when a student picks an exam on an exam path.
- **Risk:** `https://examstdy.com/sat/` puts a College Board mark "in part" into a web site address, which the guidelines name explicitly. `/gre/` uses GRE alone as a noun in an address. These URLs will be shared and indexed, and `/sat` answers as a redirect, so the address still responds even with a different landing.
- **Fix (exact):**
  1. Give the SAT pack a public path that holds no mark, kept separate from its internal id `sat`, which stays in storage keys. In `core/exam-router.js`, add `const PATHS = Object.freeze({ sat: "", gre: "" });`. Make `pathFor(id, lang)` return `(lang ? "/" + lang : "") + "/"` when `PATHS[id] === ""`, so the SAT and GRE workspaces live at the root, chosen by `activeExam`. That is how SAT worked before E1.8. Alternatively, map each to a neutral slug the owner picks and compliance clears, for example `/gmat-alt/`-style words with no mark. Do **not** use "college-board" either, because "College Board" is itself a mark.
  2. Make `parse()` stop treating `sat`/`gre` as path segments (keep `entry()` for the ids).
  3. `render.yaml`: delete the `/sat`, `/sat/*`, `/gre` and `/gre/*` routes and their `Cache-Control` and CSP header blocks. Do not add redirects from `/sat` or `/gre`.
  4. `sw.js` `EXAM_PATH`: remove `sat|` and `|gre`.
  5. Update `tests/exam-routing-test.js`, and add a check to `tests/phase4c-unit-test.js` that no `render.yaml` route source, header path, or `EXAM_ROUTER.pathFor()` result matches `/\b(p?sat|nmsqt|gre)\b/i`.
- **Lawyer:** see open question 1. If counsel clears descriptive URL paths, this can be reconsidered, but the College Board text is explicit.

### F2. Syllabus "Most weight" percentages aren't exam weightage. BLOCK (wording)
- **Rule:** FTC truth in advertising (https://www.ftc.gov/business-guidance/advertising-marketing). India: Consumer Protection Act 2019 s.2(28) (misleading advertisement), and the CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector 2024 (re-check https://consumeraffairs.nic.in/). Our own data contradicts the label: `packs/jee-main/facts.md:65` says the weights are "a starting point for practice mixes, not a prediction of the paper".
- **Where:** `core/workspace.js:312-313` ("Most weight: …") and `:316` (a % on every chapter). `core/workspace.js:163` (the note "· chapter shares are our estimates"). The data: `syllabus.weighting.method` in each `pack.json`: "Estimated as the chapter's share of this pack's in-syllabus topics within its subject…". UPSC and MPSC use a "deliberately neutral" 1/7 split (`packs/upsc-pre/facts.md:65`). GRE uses even splits (`packs/gre/facts.md:105-106`).
- **What students see (rendered):** "Mathematics · 22 chapters · Most weight: Sets, Relations and Functions 9%, Matrices and Determinants 9%, Applications of Derivatives 7%" (JEE Main). "General Studies Paper I · Most weight: History … 14%, Indian and World Geography 14%, Indian Polity and Governance 14%" (UPSC). "Quantitative Reasoning · Most weight: Arithmetic 25%, Algebra 25%, Geometry 25%" (GRE).
- **Risk:** "Weightage" is how Indian students and coaching institutes describe how many questions a chapter gets. "Most weight … 9%" plus "our estimates" reads as our estimate of the paper's question share, but it is a count of syllabus clauses. Students (mostly minors, 15-17) may plan study time on it. "Chapter shares are our estimates" isn't enough, because it says the number is an estimate without saying what it estimates.
- **Fix (exact):**
  - `core/workspace.js:313`: replace `Most weight: ${top}` with `Largest share of the syllabus: ${top}`.
  - `core/workspace.js:163`: replace `"· chapter shares are our estimates"` with `"· % = the chapter's share of the official syllabus topics (our count), not how many questions it gets in the paper"`.
  - GRE only: either show no per-chapter % where the share is an even split (Text Completion, Sentence Equivalence, all four Quant areas), or label them "even split (our assumption)". Reading Comprehension can say "about half of Verbal (ETS)".
  - When past-paper question counts replace these (the open questions in each `facts.md`), the label can become "Estimated share of questions (from <years> papers, our count)".

### F3. Patterns shown without their year; the JEE (Advanced) source doesn't contain the pattern. BLOCK (data and wording)
- **Rule:** FTC truth in advertising; Consumer Protection Act 2019 (as F2). Content accuracy.
- **Where:**
  - `core/workspace.js:265-298`, `patternHtml()`. It takes the default variant's numbers but never shows the variant's name or year.
  - JEE (Advanced): `packs/jee-adv/pack.json` default variant "JEE Advanced 2026 pattern" (102 questions, 360 marks; the 2025 paper had 96). `paper.source` = `["ja26-ib","ja26-p1","ja26-p2"]`, so the page cites "JEE (Advanced) 2026 Information Brochure". Yet `exam.markingDisclosure` (`pack.json:151`) says "The brochure does not publish the pattern; details are given in the instructions at the time of examination."
  - UPSC: the default variant is `2027`, but `packs/upsc-pre/facts.md:7` says "The CSE 2027 notice is due on 13 January 2027 … The pattern below is carried over from the 2026 notice and must be re-verified".
- **Risk:** JEE (Advanced) changes its pattern every year and announces it only in the paper. Showing the 2026 numbers as "the" pattern, credited to a document that doesn't contain them, misstates both the fact and its source. "Confirm with the official notice before the exam" helps but doesn't correct a wrong citation.
- **Fix (exact):**
  - `packs/jee-adv/pack.json` `paper.source`: reorder to `["ja26-p1","ja26-p2","ja26-ib"]` (then run `node tools/build-packs.js`).
  - `core/workspace.js` `patternHtml()`: when the default variant has a `name`, start the source line with it. For example, change line 298's sentence to `${variantName ? esc(variantName) + " · " : ""}${bits.join(" · ")}. Confirm with the official notice before the exam.`
  - JEE (Advanced) only: add a pack field, for example `paper.patternNote: { en: "The pattern changes every year and is announced only in the paper's instructions; this is the 2026 paper." }`, and render it under the tiles.
  - UPSC: rename the default variant to "2026 pattern (the 2027 notice is due 13 January 2027)", or add the same kind of `patternNote`.

### F4. Exam names that aren't current, and a missing "qualifying" label. Condition (before promotion)
- **Rule:** accuracy (FTC; Consumer Protection Act 2019).
- **Where and fix:**
  1. **MPSC name.** `packs/mpsc-pre/pack.json:6` "MPSC State Services Preliminary Examination". MPSC's own current scheme and Advt. 132/2025 call the prelims the "Maharashtra Civil Services Gazetted Group-A and Group-B Combined Preliminary Examination" (`packs/mpsc-pre/facts.md:19, 36`). **Fix:** set `names.en` to `"MPSC Gazetted Civil Services Combined Preliminary Examination"` and `names.long.en` to the full official name. Keep "State Services" only in text that says the State Services Main follows it. Update the `description` to match.
  2. **UPSC and MPSC "Marks 400".** For both, Paper II (CSAT) is qualifying, so only Paper I's 200 marks count for merit (`packs/upsc-pre/pack.json:754-856`, "CSAT qualifying (33%)"). The tile says "Marks 400", and the UPSC table row says only "General Studies Paper II (CSAT)". **Fix:** name the UPSC section `"General Studies Paper II (CSAT, qualifying)"`, as MPSC already does. Make the Marks tile read `"200 counted + 200 qualifying"` when a section has `qualifying`. One way is a `paper.marksTile` override in `pack.json` that `patternHtml()` prefers.
  3. **MPSC negative marks "−0.62".** The scheme is a quarter of 2.5 = 0.625. JS `Math.round` rounds −62.5 up to −62, while +0.625 would round to 0.63. **Fix:** show 3 decimals when the value isn't a 2-decimal number, or show "−¼ of the question's marks".
  4. **GRE marking "+1 correct".** ETS reports scaled scores (130-170) that depend on section difficulty, not +1 per question. **Fix:** set the marking text for GRE sections to "scaled score (130-170 per measure); no negative marking".
  5. **NEET mode.** The page says "Pen and paper (OMR answer sheet)". The pack itself records the announcement that NEET (UG) 2027 moves to computer-based testing (`exam.mode2027`, secondary source, no NTA notice yet). **Fix:** render `exam.mode2027` as a line: "2027: computer-based test announced (not yet in an NTA notice)."

### F5. Two packs show no source and no conducting body. Condition
- **Where:** rendered output. MPSC shows "Pen and paper (OMR answer sheet) · checked 2026-11-13." and GRE shows "Computer-based test · checked 2026-11-13.", both with no link. UPSC, MPSC and GRE have no "by <body>" because `exam.conductingBody` is absent. Cause: `sourceRef()` (`core/workspace.js:234-238`) looks up ids in `J.sources` and `J.facts.sources`, but MPSC and GRE have no top-level `paper.source`, and `facts.sources` there is a keyed object rather than an id list.
- **Risk:** the brief says each workspace shows "the source link and verified date". That holds for four packs but not two. A date with no source tells the reader nothing.
- **Fix:** in `packs/mpsc-pre/pack.json` add `"paper": { "source": ["mpsc-scheme-2025-12"], … }`. In `packs/gre/pack.json` add `"source": ["ets-structure"]`. Add `exam.conductingBody` to UPSC ("Union Public Service Commission (UPSC)"), MPSC ("Maharashtra Public Service Commission (MPSC)") and GRE ("ETS"). Add a test that `patternHtml()` output for every pack contains an `https://` link, `rel="noopener noreferrer"` and "checked".

### F6. Demo sample chart on exams that have no practice. Condition
- **Rule:** FTC truth in advertising (made-up results); UK AADC standard 4 (transparency).
- **Where:** `script.js:2578-2596` draws a week of made-up, rising scores for any pack in demo mode. `core/workspace.js:179` titles it "Daily progress · JEE Main estimate". `script.js:2713` labels it "Sample data: finish a set to see yours". The screen-reader description (`script.js:2726`) and the hidden table don't say "sample".
- **Risk:** on a coming-soon workspace nobody can finish a set, so the label is wrong. A rising "JEE Main estimate" line next to "coming soon" suggests results the product can't produce yet. Screen-reader users get made-up numbers presented as real.
- **Fix (exact):** In `renderProgressChart`, skip the sample when the pack has no runnable practice. Change the condition at `script.js:2583` to `if (dates.length === 0 && pack.id === "sat" && self.SATPREP_BACKEND && …)`, or test `EXAM_ROUTER.entry(pack.id).practice === "ready"`, so the coming-soon workspace shows its existing empty text ("Your JEE Main scores will show here once its practice opens."). Separately, for SAT, start `desc` with `"Sample data, not your scores. "` when `sample` is true.

### F7. Privacy row uses "SAT" as a bare noun. Condition (one-line fix)
- **Rule:** College Board: marks only as adjectives, with ® at least on first use (https://privacy.collegeboard.org/copyright-trademark/guidelines).
- **Where:** `privacy.html:63`: "(for example SAT or JEE Main)".
- **Fix:** `(for example the SAT® Suite or JEE Main)`. Also set a real date at `privacy.html:43` ("Last updated: [date]"), since the notice changed. That was already condition F4 in the rename review.

### F8. The `activeExam` field and the consent-notice version. No bump needed for this release; conditions for later
- **Rule:** COPPA §312.4 notice and §312.5 consent for material changes (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule). UK/EU GDPR Art. 13. DPDP Act s.5 (notice) and s.9(3) (no tracking, behavioural monitoring or targeted ads aimed at children) (https://www.meity.gov.in/data-protection-framework). UK AADC standards 7 (defaults) and 8 (data minimisation).
- **Where:** `core/storage-keys.js` (`ACTIVE_EXAM`, `readActiveExam`, `writeActiveExam`), `core/exam-router.js:76-80`, `core/workspace.js:111-120` (written only in `choose()`), `privacy.html:63`. The export goes through `progressSnapshot()` (`account.js:651`), and the server's `progress` table is in `exportMyData()`.
- **Assessment:**
  - **Minimisation and defaults:** one exam id, written only when the student actively picks an exam. Visiting a path writes nothing (`exam-router.js:25-26`; verified in `resolve()`). The value is checked against `SCOPE_RE` and the catalogue on read. It is needed for the feature (open the right workspace on any device). It is in the export, and the `xp.*` keys are removed at sign-out and deletion. **No issue.**
  - **Consent version:** I agree with the developer. `CONSENT_NOTICE_VERSION` (`consent.js:25`, `templates.js:48`) versions the wording of `consentNotice()`, and that wording is unchanged. It describes the data as "their practice answers and scores; and their study time" and the purpose as "to run their account … to adapt practice to them". It doesn't itemise settings (theme, goals, `tourSeen` aren't listed either). The exam choice is a functional setting under that same purpose: no new recipient, no new purpose, no sharing. The itemised list lives in `privacy.html`, which was updated. In demo mode no consent is collected at all, so a bump would record nothing. **No bump is required for this release.**
  - **DPDP s.9(3):** the exam choice isn't sent to any third party, and nothing uses it to profile or advertise. No ad, analytics or tracking code exists (see External requests). **No issue today.**
- **Conditions (later, before accounts or the matching change):**
  1. Bump the consent-notice version when non-SAT practice opens. At that point `testsLine` (shown in the consent email, `brand.js` and `privacy.html:43`) changes and the product's audience changes to include Indian minors under 18, so the parent is consenting to a different service.
  2. Add a sentence to the privacy row: "We don't use the exam you chose for advertising or to market other products to you." Never use `activeExam` (or the pack keys) to target emails, offers or ads at students. For under-18s in India that would be targeted advertising under s.9(3).
  3. Pre-existing and unchanged: India needs verifiable parental consent for everyone under 18. `consent.js:46-49` notes that the Indian method (the DPDP Rules' identity and age check of the parent) isn't implemented. The release now explicitly targets Indian exams whose candidates are mostly 16-17, so this is a hard launch blocker for accounts in India (not for this demo).
  4. Backlog item (`ops/backlog.md:18`), "should keys for hidden packs sync": acceptable as long as the app writes no pack-scoped `xp` keys for packs without practice (true today) and the 200-key cap stays.

### F9. Showing "hidden"-status packs as "Coming soon". Condition
- **Where:** `packs/*/pack.json` `"status": "hidden"`. `tools/build-packs.js:178` defaults to "hidden". The picker (`core/workspace.js:98-106`) lists every catalogue entry regardless of `status`, and `ops/platform-plan.md:27` defines status as `beta|live|hidden`.
- **Assessment:**
  - **Showing these six today:** acceptable, because each was reviewed here, ships no questions, and carries a "Coming soon" badge plus "Practice questions are still being written and reviewed." The badge sits next to the present-tense description ("… practice for JEE (Main) Paper 1"), so the description doesn't over-claim.
  - **The control:** "hidden" no longer hides anything, so any future `pack.json`, including an unverified draft, would appear on the public picker automatically.
  - **Is "coming soon" backed?** Item banks exist for physics, chemistry, maths, biology, GS, CSAT, GRE Verbal and GRE Quant (54-78 items each, 0 approved). `content/mh-gs/` (MPSC's Maharashtra GS) and `content/ca/` (current affairs, used by UPSC and MPSC) have a syllabus only and no items. So "still being written" is true for MPSC only in part.
- **Fix:**
  1. Add a status `"soon"` (or `"preview"`) to the plan schema. Set these six packs to it. Make `renderPicker()` and `syncSwitcher()` list only `live`, `beta` and `soon` packs, and make `parse()` ignore `hidden` packs (an unknown path). Default new packs to `hidden`.
  2. Add a test that the catalogue never renders a `hidden` pack.
  3. The owner should confirm in writing (for example in `ops/backlog.md`) that each of the six has planned practice. If any doesn't, set it back to `hidden`. This is open question 3.

### F10. Trademark notices on the new pages. Pass, with notes
- **College Board:** the picker and workspace footers carry `BRAND.trademarkNotice` (`index.html`, the new `#examPicker` and `#examHome` sections). It has both College Board sentences, the C1 PSAT/NMSQT® and NMSC sentence word for word, and the ETS sentence. The SAT description uses "PSAT/NMSQT®" in full. **Pass.**
- **ETS:** "GRE® General Test" appears on the picker, the workspace title and the switcher (the mark as an adjective with the generic term). The footer has "GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS." **Pass.**
  - **Note:** the pack's own notice (`packs/gre/pack.json` `trademark.notice.en`, shown at `#ehNotice`) reads "GRE is a registered trademark…" without ®. Change it to "GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS." so both notices match.
- **NTA, the IITs/JAB, UPSC, MPSC and NMC:** each pack's own non-affiliation line shows on its workspace, and the footer names NTA, the IITs under the Joint Admission Board, UPSC, MPSC and NMC. No logos or emblems ship (`icons/` holds only our own icons; the `marketing/examstdy/assets` images aren't published by `render.yaml`). **Pass.**
  - **Note:** the JEE Main notice adds the "Ministry of Education, Government of India", which the footer doesn't name. Harmless.
- **"SAT® Suite" as the pack heading** (`brand.js` `MARKS["SAT Suite"]`, `packs/registry.js`). This is close to the College Board's own programme name ("SAT Suite of Assessments") and could suggest the section comes from them. **Note:** prefer `"PSAT™ and SAT® practice"` or `"Digital SAT® Suite practice"` as the picker heading.
- **Title and meta tags:** `<title>` is empty and `brand.js` `apply()` sets it to "ExamStdy". No code sets `document.title` per exam. The meta description is "Adaptive exam practice with instant feedback and timed practice tests." **No exam name in the title or meta tags. Pass.**
  - **Gap:** C2's regex covers College Board marks and GRE, not the Indian exam names. Extend it to `/\bP?SAT\b|NMSQT|\bGRE\b|\b(JEE|NEET|UPSC|MPSC)\b|[®™]/` so a future per-exam title or meta can't slip in.

### F11. B6, C1 and C2 in `tests/phase4c-unit-test.js`. Pass, with gaps
- B6 (`:605-615`, `:667-669`), C1 (`:616-617`), the new "Rename F2" check (`:618-619`) and C2 (`:621-628`): **all pass** (261 passed, 0 failed).
- **Gaps:**
  1. Nothing tests the URL paths (F1).
  2. Nothing tests the Indian exam names in meta tags (F10).
  3. Nothing tests that every workspace shows a source link and its pack notice (F5).
  4. Nothing tests that `hidden` packs stay off the picker (F9).

  The suggested checks are in those findings.

### F12. Internal notes published in `pack.js`. Note
- **Where:** every `packs/<id>/pack.js` is published (`render.yaml:57`) and embeds all of `pack.json`. That includes internal fields such as `trademark.rules` ("…past papers only as metadata until counsel signs off (ops/platform-plan.md section 8 item 3)"), `trademark.source` (".claude/agents/xp-exam-pattern-analyst.md"), and secondary press sources (`indiatodayne.in`).
- **Risk:** low. It publishes internal legal-process notes and file paths. **Fix (optional):** have `tools/build-packs.js` strip `trademark.rules`, `trademark.source` and any `*Note`/`rules` fields not used on screen from the embedded copy.

### F13. Deploy hygiene. Note
- `config.js` on 928fb3a has `DEMO_MODE: false`, while master's demo commit has `true`. As in the rename review, check that the merge keeps `true`. Otherwise the deploy shows "not set up" rather than the reviewed demo.
- The `render.yaml` service is still named `satprep` (rename review F9.2). The `satprep-hd7s.onrender.com` address should redirect to examstdy.com or be turned off. This is pre-existing.

---

## External requests found

No new external origins. KaTeX and mhchem are served from our own origin, with SRI hashes (`core/math-render.js` `VENDOR`) and all 20 `.woff2` fonts in `vendor/katex-0.19.1/fonts/`. `katex.min.css` uses only relative `url(fonts/…)`. The only absolute URLs in the KaTeX files are the w3.org XML namespaces, which are never fetched. `renderToString` runs without `trust`, so `\href`/`\includegraphics` can't create requests. Licences: KaTeX is MIT and mhchem is Apache-2.0, and both licence files are published with `vendor/`.

| Domain | Purpose | What it could receive | Where |
|---|---|---|---|
| examstdy.com (Render) | Hosting: pages, scripts, `packs/*/pack.js`, KaTeX, question data | IP address, user agent, requested URLs, including which exam path was opened (host logs) | `render.yaml`, `sw.js` |
| www.desmos.com | Graphing calculator, SAT workspace only, when opened | IP address, user agent, referrer origin | `script.js`; CSP |
| *.supabase.co | Backend. **Not contacted in demo** (`SUPABASE_URL` empty) | When configured: account and progress data, including `activeExam` in `xp.pf.enrol` | `backend.js:414`; CSP |
| cdnbbsr.s3waas.gov.in (NTA documents), jeeadv.ac.in, www.upsc.gov.in, mpsc.gov.in, www.ets.org | Links to official sources. **Navigation only, when the student clicks**; `target="_blank" rel="noopener noreferrer"` | IP address and user agent, sent to that site on click; no referrer | `core/workspace.js:295` |

No ad, analytics, pixel, beacon, font-CDN, iframe or `importScripts` code was found in any published file. `fetch` is used only in `sw.js` (same origin; cross-origin requests pass through), `core/loader.js` (same-origin data) and `backend.js` (Supabase, when configured).

## Open questions for the owner or a lawyer

1. **URL paths with marks (F1):** does counsel read the College Board's "web site addresses" as covering a path such as `/sat/`, and ETS's rules as covering `/gre/`? Until they answer, this review treats `/sat/` as barred.
2. **Indian exam names:** are "JEE", "NEET", "UPSC" or "MPSC" protected names (trade marks, or the Emblems and Names (Prevention of Improper Use) Act 1950 for government bodies)? Is descriptive use in URL paths (`/jee-main/`, `/upsc-pre/`) and headings, plus a non-affiliation line, enough? This was carried over from the rename review and now matters more, because each has its own path.
3. **"Coming soon" (F9):** is there a committed plan and rough timing for practice in each of the six exams, especially MPSC (no Maharashtra GS or current-affairs items yet) and JEE (Advanced)? If any isn't planned, keep it `hidden`.
4. **India coaching-ad guidelines:** do the CCPA's 2024 coaching-sector guidelines apply to these pattern and syllabus pages (they are informational, but sit on a commercial site)? If they do, do they require specific disclosures beyond "Confirm with the official notice"?
5. **DPDP verifiable consent (F8.3):** which verification method will satisfy the DPDP Rules for parents of Indian under-18s (for example DigiLocker or a virtual token)? It must exist before accounts open in India.
6. **Future use of the exam choice:** will the owner commit, in the privacy notice, never to use `activeExam` for marketing to students (F8.2)?

---

## Re-check at 2475a7a (2026-11-16)

- **Scope:** `git diff 928fb3a 2475a7a` (origin/e18-exams), read from a `git archive` copy in the scratchpad. No code was edited and no git operations were run in any checkout.
  - I rendered the pattern and syllabus text of all six workspaces again in Node from `core/workspace.js` and each `pack.js`.
  - `node tests/phase4c-unit-test.js`: **263 passed, 0 failed**. `node tests/exam-routing-test.js node`: **46 passed, 0 failed**. I did not run the browser half.
- **Content:** this range approves 522 items in `content/*` (`6cb33be`), but nothing new ships. Every new pack is still `practice: "soon"`, `data/v4/` holds only SAT files, and `pack.js` holds no items. Content provenance (rule 4) has to be reviewed in the release that first ships these items.

### Status of each finding

| # | Finding | Status | Evidence |
|---|---|---|---|
| F1 | SAT and GRE in web addresses | **Fixed** | `render.yaml`: the `/sat`, `/sat/*`, `/gre` and `/gre/*` routes and headers are gone. `sw.js:86` `EXAM_PATH` has no `sat` or `gre`. `core/exam-router.js` uses `NO_PATH = ["sat","gre"]`, and `pathFor()` returns `/` for them. Unit-test F1 and routing-test F1 checks pass. |
| F2 | "Most weight" percentages | **Fixed, with one residue (R1)** | The label is "Largest share of the syllabus". The note matches word for word. The UPSC CSAT row says "Most questions in the 2026 paper" with "later papers differ". GRE shows chapter names only, plus an "even split" note. MPSC Paper II is mislabelled: see R1. |
| F3 | Pattern years and the JEE (Advanced) source | **Fixed** | Rendered: "JEE Advanced 2026 pattern · … Source: JEE (Advanced) 2026 Paper 1 (English), instructions per section", plus "The pattern changes every year and is announced only in the instructions of the papers themselves; these are the 2026 papers." UPSC: "2026 pattern (the 2027 notice is due 13 January 2027)". JEE Main: "2027 pattern". NEET: "2026 pattern". |
| F4 | Names, qualifying papers, marks | **Fixed** | MPSC is "MPSC Gazetted Civil Services Combined Preliminary Examination". UPSC and MPSC: "Marks: 200 counted + 200 qualifying", and the UPSC row says "(CSAT, qualifying)". MPSC shows −0.625. GRE shows "Scaled 130–170 per measure" and "scaled score … no negative marking". NEET: "2027: computer-based test announced (not yet in an official notice)." |
| F5 | Sources and conducting bodies | **Fixed** | All six workspaces show an `https://` source link (`rel="noopener noreferrer"`), "by <body>" and "checked 2026-11-13". MPSC's link goes to the mpsc.gov.in listing page, because the site serves its PDFs through blob URLs. That is acceptable. |
| F6 | Demo sample chart | **Fixed** | `script.js:2585`: the sample is drawn only when `practice === "ready"`. `desc` and the table caption start with "Sample data, not your scores". |
| F7 | Bare "SAT" in the privacy notice; the date | **Fixed** | `privacy.html:63` says "the SAT® Suite". "Last updated" comes from `brand.js` `PRIVACY_UPDATED` ("2026-11-15"), and a unit test pins it to the notice text. |
| F8 | `activeExam`, the consent version, DPDP | **Unchanged and acceptable for this deploy** | No consent bump is needed (see F8). F8.2 (no marketing use) waits on the owner and is a condition before accounts open. F8.3 (DPDP verifiable consent) is still a launch blocker for accounts in India. |
| F9 | Hidden packs shown as "Coming soon" | **Fixed** | All six are `status: "soon"`. `catalog()` lists only `live`, `beta` and `soon`. A hidden pack has no picker entry, switcher entry or path, and a stored choice of it is ignored (routing-test F9 passes). Open question 3, the owner's plan for each exam, is still open. |
| F10 | Trademark notes | **Fixed** | `packs/gre` notice: "GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS." The picker heading is "PSAT™ and SAT® practice" (`brand.js` `MARKS`). The C2 test now covers JEE, NEET, UPSC, MPSC, the `<title>` and the manifest name. |
| F11 | Test gaps | **Fixed** | Tests now cover paths (F1), meta tags and the title (C2), sources (F5) and hidden packs (F9). |
| F12 | Internal notes in `pack.js` | **Fixed** | `tools/build-packs.js` strips `trademark.rules` and `trademark.source`. `grep` finds no "rules", ".claude" or "counsel" in any `packs/*/pack.js`. Secondary press URLs are still in the published `facts.sources`. That is harmless. |
| F13 | DEMO_MODE | **Unchanged (expected)** | `config.js:30` is `DEMO_MODE: false` on the branch by design. The merge into master must keep the demo commit's `true` (condition C3). |

### New and residual findings

**R1. MPSC Paper II percentages are labelled as syllabus shares, but they are UPSC paper counts. Condition (before promotion)**
- **Rule:** as F2 (FTC truth in advertising; Consumer Protection Act 2019).
- **Where:** `packs/mpsc-pre/pack.json`, Paper II chapters with method `mpsc-csat-syllabus-share`. `packs/mpsc-pre/facts.md:93` says this is "the UPSC 2026 count for items 1–6 scaled to 6/7, plus 1/7 (0.143) for `csat.language`". `core/workspace.js` `weightKind()` classifies the method as "syllabus", because the name has no `qp<year>`.
- **Rendered:** "Paper II (CSAT, qualifying) · Largest share of the syllabus: Basic Numeracy 27%, Comprehension 25%, Marathi and English Language Comprehension (MPSC only) 14%", under the note "% = the chapter's share of the official syllabus topics (our count)…".
- **Risk:** the note misstates what these numbers are. They are borrowed from another commission's paper, which is the kind of mislabel F2 was about. The impact is smaller (one qualifying paper of one pack), so this is a condition, not a block.
- **Fix (either):**
  - (a) Clear `weight` for the MPSC Paper II chapters, so the row lists "Chapters: …" as GRE does, until MPSC's own 2023-2026 booklets are counted (`facts.md` open question 1).
  - (b) Rename the method to `mpsc-csat-upsc-qp2026-scaled`. Then teach `weightNotes()` a kind for it, with the note: "Paper II % = UPSC's 2026 CSAT question shares (our count), scaled to MPSC's syllabus, plus one-seventh for Marathi and English comprehension; MPSC's own papers aren't counted yet." Use the row label "Estimated from UPSC's 2026 paper: ".
  - Add a routing-test check that no chapter whose `method` mentions UPSC data is shown under the "syllabus" note in a non-UPSC pack.

**R2. The operator is named only by the trade name "ExamStdy". Condition (before promotion; required before accounts)**
- **Rule:** UK/EU GDPR Art. 13(1)(a) (the controller's identity and contact details). DPDP Act s.5 and the DPDP Rules (contact details of a person who can answer questions). COPPA §312.4(d)(1) (operator name, address, phone and email) (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule).
- **Where:** `supabase/functions/_shared/brand.js` `OPERATOR` (`name: "ExamStdy"`, `address: ""`, `phone: ""`, `privacyEmail: "admin@examstdy.com"`). `privacy.html:46` now reads "This service is run by ExamStdy. You can reach us at admin@examstdy.com."
- **Assessment:** the owner-supplied email is an improvement on the placeholder and is enough for an unpromoted demo with no accounts. A trade name isn't a legal identity, though, and COPPA's notice needs an address and a phone number.
- **Fix:**
  - Before the site is linked from social profiles: confirm that admin@examstdy.com is a monitored mailbox, and add the demo paragraph from rename-review F4.2 if it isn't already in "The short version".
  - Before any account launches: set `OPERATOR.name` to the legal person or company ("ExamStdy is run by <legal name>"), and add a postal address and a phone number.

### Answers to the developer's open questions

1. **Do asset paths such as `/packs/sat/pack.js`, `/packs/sat/scoring.js` and `/packs/gre/pack.js` fall under F1?** My reading is no, and it is not a block.
   - The College Board text ("Internet domain names, web site addresses, or meta tags") is about addresses that identify the site or its pages to the public: what a visitor types, sees in the address bar, shares, or finds in search results.
   - Script and data URLs are fetched by the page. They are never shown, linked or advertised. `/packs/sat/` has been live since E1.2 without being a page.
   - Optional hardening:
     - (a) Add a `render.yaml` header `X-Robots-Tag: noindex` for `/packs/*` and `/data/*`, so these files can't show up as search results.
     - (b) Never link to them from pages, posts or ads.
   - If counsel wants no exposure at all, the directories can be renamed to neutral ids, separately from the pack ids. Added as open question 7.
2. **F8.2 waiting on the owner:** acceptable for this deploy. Demo mode stores the exam choice only in the browser and sends nothing to us, so no marketing use is possible. The owner's commitment (and the privacy-notice sentence) is a condition before accounts open, not before this deploy.

### Final verdict: PASS WITH CONDITIONS

The three blocks (F1, F2, F3) are fixed, and so are F4 to F7 and F9 to F12. Nothing blocks deploying 2475a7a to examstdy.com in demo mode.

Conditions:
- **C1 (before promotion or social links):** fix R1 (the MPSC Paper II label).
- **C2 (before promotion):** confirm the admin@examstdy.com mailbox is monitored (R2, first half).
- **C3 (at merge):** the master deploy keeps `DEMO_MODE: true` (F13). Check that `config.js` on master after the merge still has the demo commit's value.
- **C4 (before accounts):** these were already launch blockers:
  - the operator's legal name, address and phone (R2);
  - the owner's commitment on the exam choice, plus the privacy-notice sentence (F8.2);
  - a consent-notice version bump when non-SAT practice opens (F8.1);
  - DPDP verifiable parental consent for Indian under-18s (F8.3).
- **C5 (the release that ships non-SAT practice):** a content-provenance review of the approved items, and a re-review of the "coming soon" and description copy as each pack goes live.

### Open questions (added)

7. **Asset paths:** does counsel agree that script and data URLs such as `/packs/sat/…` and `/packs/gre/…` aren't "web site addresses" under the College Board guidelines and ETS's rules? Or should those directories also get neutral names?
8. **Operator identity:** under what legal name (individual or company) will ExamStdy be run, and what postal address and phone number go in the notice before accounts open? COPPA §312.4(d) asks for all of them.

Open questions 1 to 6 above are still open. Question 1 is now relevant only to asset paths (question 7), because page addresses no longer hold the marks.
