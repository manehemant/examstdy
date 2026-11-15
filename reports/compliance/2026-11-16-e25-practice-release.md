# Compliance review: E2.5 practice engine release (origin/phase-4c dad037c)

- **Date:** 2026-11-16
- **Reviewer:** satprep-compliance-reviewer. This report finds risks. It is not legal advice and does not say anything is legally safe.
- **Verdict:** **BLOCK as committed.** Three findings block, and each has a small fix:
  - **F1:** GRE items have had no originality check against ETS material, and 18 of them use ETS's own published Sentence Equivalence directions word for word.
  - **F4:** the picker says "Practice ready" for exams where about one chapter in ten has questions.
  - **F5:** a few questions from a few chapters are presented as "an estimate for the whole paper section".

  With those fixed, the release becomes **PASS WITH CONDITIONS** (F2, F3, F6 to F10). The provenance data is clean: `pyq` is null on all 522 items, and there is no exam-claim wording in any item. Privacy and external requests raise no blocking issue. **No consent-version bump is needed for this demo deploy.**

## Scope

- `git diff 2475a7a dad037c` (the e18-exams re-check head to origin/phase-4c head), read from a `git archive` copy in the scratchpad. No code was edited and no git operations were run in any checkout.
- Read: `core/runner.js` (all of its user-facing strings, results, estimates, home tiles, storage), `core/workspace.js`, `core/exam-router.js`, `core/storage-keys.js`, `core/scoring.js` (diffs), `index.html` (the new `#pfQuiz` and `#pfResults` screens), `render.yaml`, `sw.js`, `packs/*/manifest.json`, `packs/registry.js`, `supabase/functions/_shared/brand.js`, and `privacy.html`.
- **Content:**
  - A script over every approved item in `content/{phy,chem,bio,math-in,gs,csat,gre-q,gre-v}/*.jsonl` (522 items), covering origin, `provenance.pyq`, source kinds and domains, and question types per pack.
  - A scan for exam-claim wording (official question, actual or real exam, previous year, PYQ, asked in, exam names, ETS, POWERPREP, year-plus-paper).
  - A sample of 2 authored stems per file (36 stems), read by hand.
  - The originality sections of every content audit, and the owner's spot-check README.
- **Tests run (Node parts only):** `tests/platform-practice-test.js node`: 46 passed, 0 failed. `tests/phase4c-unit-test.js`: 263 passed, 0 failed. `tests/exam-routing-test.js node`: 47 passed, 0 failed.
- **Web search: not possible in this run.** DuckDuckGo returned a bot challenge, and Bing ignored the exact-phrase query and returned unrelated results. Every content audit reports the same limit (for example `reports/content/2026-11-13-gre-batch1-audit.md` "Not checked", `2026-11-13-phy-batch1-audit.md:176`, `2026-11-13-bio-csat-batch1-audit.md:196`, `2026-11-15-gs-batch1-final-audit.md:246`). So no web-search originality check has been run on any of these 522 items, by anyone. F1 and F2 follow from that.

What ships:
- 522 approved items, written to `content-dist/` and copied whole by `render.yaml`.
- Each pack's embedded manifest. Items tagged per pack: JEE Main 172, JEE Advanced 38, NEET 140, UPSC 119, MPSC 119, GRE 125 keyed items plus 3 set passages.
- The practice runner, in demo mode (browser only).

## Content provenance: what checks out

| Check | Result |
|---|---|
| Past-paper items | `provenance.pyq` is null on 522 of 522. `origin` is `authored` (423) or `generated` (99). Nothing is `pyq-inspired`. |
| Sources used for facts only | Sources are `ncert` (ncert.nic.in, 238 citations, plus 49 phy NCERT refs without URLs), `primary` (the Constitution on India Code / S3WaaS, Supreme Court, PubChem, NIST, BIPM, DOI), `govt` (NIOS, PIB, PMIndia) and `original` (the item's own writing). Every GS quote I sampled is a short statutory or textbook quote supporting an explanation, not reused question text. |
| Exam-claim wording in items | None. "Official" appears only as "the official text [of the Constitution]", "official figures" in a CSAT passage, and "official reason/motive" for the partition of Bengal. No exam names, no "actual/real exam", no "previous year", no "asked in". |
| Exam-claim wording in the UI | None in `core/runner.js`. Marks are "the exam's marking scheme", and estimates are called estimates (but see F5). |
| Unapproved content | Tests confirm `content-test/` and `content-preview/` are never built into `public/`, and every shipped question is `approved`. |

---

## Findings

### F1. GRE items: no ETS originality check, and ETS's directions copied verbatim. BLOCK (GRE practice only)
- **Rule:** content provenance, no copied or closely paraphrased official questions (rule 4). ETS trademark and copyright guidelines (https://www.ets.org/legal/trademarks.html; ETS owns the GRE test content, the Official Guide and POWERPREP). `packs/gre/pack.json` `trademark.rules`: "never reuse ETS questions, POWERPREP material or the ETS logo".
- **Where:**
  - `content/gre-v/se.jsonl`: all 18 Sentence Equivalence stems include "Select the two answer choices that, when used to complete the sentence, fit the meaning of the sentence as a whole and produce completed sentences that are alike in meaning." That is ETS's published Sentence Equivalence direction, word for word.
  - `content/gre-v/*.jsonl` and `content/gre-q/*.jsonl` (125 items). `reports/content/2026-11-13-gre-batch1-audit.md`, "Not checked": "Originality by web search: not done … a corpus or search check should run before approval." It names the 2 passages and 22 Text Completion sentences for a human check. Approval went ahead (`6cb33be`) with no such check recorded. The owner's spot check (`reports/content/spotcheck-2026-11-15/`) covered 3 gre-q items and no gre-v item.
- **Risk:** ETS enforces its rights over test material, and AI-written GRE-style verbal items are the category most likely to echo memorised Official Guide or POWERPREP sentences. The directions sentence is ETS's copyrighted wording. It's short and functional, but it is copied.
- **Fix (exact):**
  1. Reword the SE direction in all 18 items (bump `rev`; the key doesn't change), for example: `Choose the two words that each complete the sentence so that the two sentences mean the same thing.` Keep the TC wording "For each blank, choose the best entry from the corresponding column." It is already our own.
  2. Until a check with real search is recorded, don't ship GRE practice. Either take `gre-q` and `gre-v` out of the `tools/build-content.js` build, so `packs/gre/pack.js` has no manifest and the workspace shows "coming soon" again, or set those items back to `reviewed`. The check: a human, or satprep-content-reviewer with a working search tool, runs exact-phrase searches on both RC passages, all 22 TC sentences, all 18 SE sentences and a sample of 15 quant stems, and writes the results to `reports/content/`. Then rebuild.
  3. Coordinate with satprep-content-reviewer on step 2. I saw no copied item; the block is that nobody has checked.

### F2. Other banks: no web originality check; three stock aptitude items. Condition (before promotion)
- **Rule:** rule 4; copyright in coaching and textbook material (Indian Copyright Act 1957; aptitude books such as R. S. Aggarwal and Arihant are widely copied by apps).
- **Where:**
  - All banks, as above: originality was judged from the reviewers' own knowledge, with no search.
  - Specific items to rewrite (stock problems; I couldn't verify by search):
    - `csat:uwz23z734l` "What is the units digit of 7^95 × 3^58?". It uses the same numbers as a widely reprinted aptitude-book question (the unit's digit of 7^95 − 3^58).
    - `csat:szd2fq67i3` "1, 2, 6, 15, 31, 56, ?". This is a very common textbook series (1 plus the running sum of squares).
    - `csat:dx094t2t10`, the boat upstream/downstream problem with 24 km and 36 km. This is a stock set-up; the numbers differ, so the risk is low.
    - `math-in:tgali01ssa` (x² − 2ax + a + 6, roots greater than 1). This is a classic location-of-roots family; check it against the Cengage and Arihant collections.
  - UPSC-style frames ("Consider the following statements … Which of the statements given above is/are correct?") are the conducting body's standard format, not protectable expression. **No issue.**
- **Fix:**
  1. Change the numbers or structure of the first two items, for example `8^47 × 3^61` and a new series rule (bump `rev` with `resetProgress: true`, then solve again blind).
  2. Before the site is promoted, run the search spot check (2 distinctive stems per file, plus every passage) and record it under `reports/content/`. Add "originality search done: yes/no and by whom" to the approval checklist in `content/SCHEMA.md`, so approval can't happen without it again.

### F3. Sources and NCERT use. Pass, with one note
- NCERT is cited for facts (definitions, values, lists). I found no NCERT exercise question reproduced; the NCERT-based items are restatements with their own option sets.
- **Note:** quoting NCERT sentences inside explanations, as some bio, chem and gs items do, is a short quotation for explanation. Keep each quote short, and name NCERT and the class in `provenance.sources`, as they already are. No change needed now. NCERT's own terms (re-check https://ncert.nic.in/) should be read once by the owner before any paid launch (open question 3).

### F4. "Practice ready" overstates coverage; the status should be "beta". BLOCK (wording)
- **Rule:** FTC truth in advertising (https://www.ftc.gov/business-guidance/advertising-marketing). Consumer Protection Act 2019 s.2(28), and the CCPA coaching-sector guidelines 2024 (re-check https://consumeraffairs.nic.in/).
- **Where:**
  - `core/workspace.js:111` shows the badge "Practice ready" for every pack with `practice: "ready"`.
  - `packs/registry.js`: all six new packs have `status: "soon"` and `practice: "ready"`.
  - The descriptions stay "Physics, Chemistry and Mathematics practice for JEE (Main) Paper 1".
  - Home tiles (`core/runner.js:727`) say "N questions · k chapters", counting only the chapters that have questions.
- **Coverage shipped (chapters with questions / chapters in the syllabus):**
  - JEE Main: 7 / 65 (Mathematics 2/22, Physics 3/23, Chemistry 2/20).
  - JEE Advanced: 6 / 74, and only 38 items tagged for the pack.
  - NEET: 7 / 75 (Biology 2/32).
  - UPSC: GS I 2/10, CSAT 5/7.
  - MPSC: Paper I 2/14, Paper II 5/8.
  - GRE: Verbal 3/3, Quantitative 3/4 (no geometry), and no Analytical Writing.
- **Risk:** "Practice ready" next to a full-paper description tells a JEE or NEET candidate the exam is covered, when about 10% of chapters are. "k chapters" without "of K" hides the gap.
- **Fix (exact):**
  1. Set `"status": "beta"` in `packs/{jee-main,jee-adv,neet,upsc-pre,mpsc-pre}/pack.json` (and in `gre` once F1 clears), then run `node tools/build-packs.js`. "soon" should mean no practice at all.
  2. `core/workspace.js:111`: for `status === "beta"`, show `<span class="exam-badge exam-badge-beta">Early practice</span>`, and replace the note at `:113` with `Practice so far covers ${n} of ${K} chapters; more are being added. The full exam pattern and syllabus are here.`, with `n` and `K` from the pack's manifest and syllabus. Keep "Practice ready" for `live` only.
  3. `core/runner.js:727`: change `${s.chapters.length} chapter(s)` to `${s.chapters.length} of ${totalChaptersInSeries} chapters`.
  4. Add a test: no pack shows "Practice ready" unless `status === "live"`.

### F5. Estimates from a few chapters presented as whole-section marks. BLOCK (wording)
- **Rule:** rule 5 (score figures labelled as estimates, not official scores, with no unsupported claims). FTC truth in advertising. UK AADC standard 4 (transparency for children).
- **Where:**
  - `core/runner.js:575` (results): "Added to your progress chart: Physics about 42 marks (an estimate for the whole paper section, from this set's questions)."
  - `core/runner.js:739` (home): "Estimated Physics **42** marks".
  - `core/workspace.js:179` (chart title): "Daily progress · JEE Main estimate".
  - GRE: "an estimate on the 130–170 scale" and "The chart shows a scaled estimate" (`:564`).
- **Risk:** the figure is a model projection from 5 to 20 questions. All of them come from the handful of chapters in F4, and the item parameters are priors (`difficulty.irt.source: "prior"`, n = 0), not calibrated. "For the whole paper section" invites a JEE or NEET candidate (mostly minors) to read it as a predicted exam mark. For GRE, a 130–170 figure reads as a predicted GRE score.
- **Fix (exact):**
  - `:575`, non-GRE: replace the bracket with `" (a rough practice estimate from this set's questions, which cover only some chapters so far; our questions aren't calibrated against the real paper, so treat it as a trend, not a predicted score)."`
  - `:575`, GRE: replace it with `" (a rough practice estimate on the 130–170 scale; it isn't an ETS score and our questions aren't calibrated against the test)."`
  - `:739`: change `"Estimated "` to `"Practice estimate (rough) "`, and add a `title`/`aria-describedby` pointing to the same sentence.
  - `core/workspace.js:179`: change it to `"Daily progress · " + name + " practice estimate (rough)"`.
  - Add a unit test that every estimate string contains "rough" and "not a predicted score" (or, for GRE, "isn't an ETS score").

### F6. MPSC workspace: honest about the shared banks? Not yet. Condition (part of the F4 fix)
- **Where:** MPSC practice draws only on `gs.history`, `gs.polity` and five `csat` chapters, the same 119 items as UPSC. It has no `mh-gs` (Maharashtra history, geography or polity), no `ca` (current affairs) and no `csat.language` (Marathi and English comprehension). The home tiles name only the covered chapters, and nothing says the questions are UPSC-shared or what's missing.
- **Fix (exact):** on the MPSC home (`core/runner.js` `renderHome`, when `pack.id === "mpsc-pre"`, or better from a pack field `practice.coverageNote`), show: `Practice so far uses questions shared with UPSC Prelims: Indian history and polity for Paper I, and CSAT for Paper II. Maharashtra-specific topics, current affairs and Marathi and English comprehension aren't covered yet.` Do the same for UPSC, naming geography, economy, environment, science and current affairs as not covered yet.

### F7. Trademark notices on the practice screens. Pass, with two fixes
- **Pass:**
  - `#pfResults` has the full footer notice (`index.html:303`): College Board, the PSAT/NMSQT® sentence, ETS, and NTA/JAB/UPSC/MPSC/NMC.
  - The workspace (`#examHome`) shows each pack's own notice.
  - No item text uses an exam name or mark.
  - `#pfQuiz` shows no mark (its title is the set label), so it needs no notice. Its `aria-label` "Back to GRE General Test" has no visible mark. Acceptable.
- **Fix:**
  - `core/runner.js:564` "GRE practice is unscored here" uses GRE as a bare noun, without ®. Change it to `"Practice for the GRE® General Test is unscored here: your raw score is the number right, with nothing taken off for a wrong answer."`
  - The F5 GRE wording adds "isn't an ETS score".

### F8. Site copy now out of date. Condition (before promotion)
- **Where:** `brand.js:67` tagline: "… JEE, NEET, UPSC, MPSC and GRE® General Test practice is coming soon." `brand.js:69` `testsLine` (shown in `privacy.html:43`, "a practice app for the PSAT™ 8/9, … SAT® tests").
- **Fix:**
  - Tagline: `"Practice that adapts to you, for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests, with early practice for JEE (Main), JEE (Advanced), NEET (UG), and the UPSC and MPSC Prelims."` (add "and the GRE® General Test" once F1 clears).
  - `privacy.html:43`: replace `is a practice app for <span data-tests-line></span> tests.` with `is a practice app for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT® tests and for Indian entrance and civil-services exams.` Then update `PRIVACY_UPDATED` and the pinned hash.
  - Keep `testsLine` (used in the consent email) unchanged until accounts launch (see F9).

### F9. Privacy: runner storage, the consent version, DPDP. Pass for this deploy; conditions for accounts
- **Rule:** COPPA §312.4 and §312.5 (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule). GDPR Art. 13. DPDP Act s.5 and s.9(3) (https://www.meity.gov.in/data-protection-framework). UK AADC standards 7 and 8.
- **Verified:**
  - `STORAGE_KEYS.SCOPES` is `{"packs":["sat"],"banks":["sat-r","sat-w","sat-m"]}`. `describe()` gives `sync: false` for `xp.neet.scores`, `xp.phy.seen`, `xp.gre.practice` and the like. `xp.pf.enrol` (`activeExam`) is the only synced platform key, as before.
  - The runner writes only `xp.<pack>.(scores|level|plan|practice)` and `xp.<bank>.(seen|mistakes)`, plus the existing daily totals, stats and study time.
  - A guest run writes nothing (`core/runner.js:431`).
  - The data export includes the `xp` keys (`progressSnapshot`). The `xp` keys are cleared at sign-out.
- **"Practice progress" row** (`privacy.html:62`): "answers to questions, scores and score estimates, weak spots, questions seen, practice tests, study time, streaks, goals and app settings … keep it in step across your devices". **It covers the data.** The cross-device purpose is not yet true for non-SAT progress. When accounts launch, add: `Practice for exams other than the SAT® Suite is kept on this device only for now.` That holds until compliance adds those scopes to sync.
- **Consent version:** not needed for this deploy. Demo mode sends no consent emails and records no consents. My earlier condition C4 ("bump when non-SAT practice opens") applies to the **account** launch. Bump `CONSENT_NOTICE_VERSION` (`consent.js:25`, `templates.js:48`) in the same change that:
  - updates `testsLine` and the consent notice's "What we collect" and "Why" to cover exam practice for Indian exams;
  - adds the `xp` scopes to sync, if that is done.
- **DPDP s.9(3), tracking:** the runner makes no network request except same-origin `content-dist/` chunk fetches (cached by `sw.js` `CONTENT_CACHE`). It has no third-party code and no analytics. The levels and plan are computed on the device. **No issue.**
  - The verifiable-consent mechanism for Indian under-18s is still a hard blocker before accounts open in India (e18 F8.3).

### F10. Deploy and indexing. Note
- `render.yaml` sets `X-Robots-Tag: noindex` on `/data/*` and `/packs/*`, but not on `/content-dist/*`, which now holds every platform question as public JSON. Add:
  ```
  - path: /content-dist/*
    name: X-Robots-Tag
    value: noindex
  ```
  This keeps the question bank out of search results (and makes it slightly harder to scrape).
- `config.js` `DEMO_MODE` must stay `true` in the master deploy commit (e18 C3).
- The exam paths are now real directories (`public/<id>/index.html`), and the aliases are meta-refresh pages under `redirects/`. Nothing names sat, gre or nmsqt (unit and routing F1 checks pass). **No issue.**

---

## External requests found

No new origins.

| Domain | Purpose | What it could receive | Where |
|---|---|---|---|
| examstdy.com (Render) | Hosting, including the new `content-dist/*.json` chunks and `core/runner.js` | IP address, user agent, requested URLs (which exam's chunks were fetched) | `render.yaml`, `sw.js` |
| www.desmos.com | SAT calculator only, when opened | IP address, user agent, referrer origin | `script.js`; CSP |
| *.supabase.co | Not contacted in demo | When configured: account data and `xp.pf.enrol` (not the new `xp` pack or bank keys) | `backend.js`; CSP |
| Official-source sites | Links on the pattern pages, on click only, with `noreferrer` | IP address and user agent | `core/workspace.js` |

## Open questions for the owner or a lawyer

1. **GRE content (F1):** who will run the search originality check on the GRE passages and sentences, and is ETS's directions text acceptable even reworded, or should GRE practice use our own format descriptions throughout?
2. **Coaching-book overlap (F2):** for short maths and aptitude problems, which are thin on copyright, how close is too close? Is "same numbers, different operator" acceptable to counsel, or should every stock problem get new numbers?
3. **NCERT terms (F3):** do NCERT's terms of use allow short quotations of its textbooks in a commercial app's explanations, with attribution? Check https://ncert.nic.in/.
4. **Beta labelling (F4):** does the owner agree that "Early practice" with chapter coverage is the right public label until each pack reaches an agreed coverage, for example every chapter with at least 10 items, before moving to `live`?
5. **Estimates (F5):** when will the item parameters be calibrated (response data), and what wording should replace "rough" once they are?
