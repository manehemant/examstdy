# Compliance review: question links (`/<exam>/?q=<id>`), branch question-link at aa7a938a

**Verdict: CLEAR (GO for aa7a938a)**
*Not legal advice. This review checks the change against the owner rules of 2026-11-21 and the reviewer brief, and flags only real legal or policy problems.*

## Scope
- `git diff fd2d521 aa7a938a`, three commits on top of production fd2d521, which already had a signup-first GO.
- **Files:** account.js, core/intent.js, core/qlink.js (new), core/qtypes.js, core/runner.js, core/workspace.js, index.html, privacy.html, render.yaml, styles.css, sw.js, tools/build-content.js, tests/.
- **Generated payloads:** content-dist/q/*.json (2,452 files). I sampled four and grepped all of them for key, explanation, hint, why, answer, correct, statementsTrue, match, key_source and optionMarks. None were found.
- **Tests:** `node tests/question-link-test.js` gave 130 passed, 0 failed.

## Findings
No BLOCK or fix-soon findings.

1. **privacy.html, the examstdy.intent row (line 79).** This is accurate and covers the change.
   - Data held: the question and the tapped option (0 to 3) are held in session storage.
   - Email copy: while an email sign-in is pending, the copy kept in local storage now says "opens the same exam or question". That matches core/intent.js, which validates exam, q and choice and has a 2-hour TTL.
   - Child sessions: the intent is not taken for child-mode or child-role sessions (account.js enterApp).
   - Not sent: nothing new goes to the server. track.js reads only the pathname and UTM keys, never `?q=`.
   - The row's "why" column still says "To open the exam you chose". The data column already says the link opens the same exam or question, so the purpose is stated. *Severity: note, no change needed.*
   - **PRIVACY_UPDATED** in supabase/functions/_shared/brand.js:42 is already "2026-11-22", the ship date. No bump is needed.
2. **Card and question-page copy (core/qlink.js cardHtml and choose; core/runner.js link button).**
   - **Text reviewed:**
     - "See the answer"
     - "Create a free account to see the answer and the explanation."
     - the existing under18Line, "Accounts are open to students in India for now. Aged 13 to 17 in India? A parent or guardian adds you to their account."
     - "Your answer: X. Sign up to check it."
     - "Practise more <exam> past papers"
   - **Result:**
     - no 18+ or adult wording;
     - no "not affiliated" line;
     - no downplaying;
     - no easy or beginner claim;
     - no "official" claim.
   - The source label is year, paper and question number (PYQ.labelFor), as the past-paper rule requires.
   - The signed-in reveal uses the standard practice feedback. Link items exclude disputed keys at build time (linkPayload) and at load time (loadLinked). So the "Marked here by the official key" line in core/pyq.js:339, which shows only for disputed questions, never appears on a link question.
   - No new copy claims an official answer key.
   - **SAT/PSAT marks:** link payloads require a pack PYQ config and an origin "pyq" item, so no SAT or PSAT item gets a link. No College Board mark use is added.
3. **No sign-up-first bypass.**
   - **Signed out:** the page fetches only content-dist/q/<id>.json. That payload is built field by field in tools/build-content.js linkPayload: stem, options, statements or lists, image, source. It never contains a key, explanation, hint or why.
   - **Allow-list:** items with graded option marks (which would reveal the best option), validUntil, a dispute or set membership are excluded.
   - **What a tap does:** it only marks the option. There is no next question and no timer.
   - **No new path to bank chunks:**
     - QLINK.accept checks RUNNER.hasContent, which reads only the already-loaded manifest (LOADER.forPack).
     - QLINK.open and the workspace's pendingQuestion run only when signed in (the signedOut() and gated() checks).
     - The chunk files are still public static files, as before. This change does not make the page request them signed out.
   - *Severity: none.*
4. **Under-18s and children's privacy:**
   - no new data collection beyond the disclosed intent;
   - no new event or track call in core/qlink.js;
   - track.js is unchanged and ignores `?q=`;
   - no new external request (see below).
   - After sign-in, an answer to the link question is recorded like any practice answer, which the notice already covers.

## External requests found
None new. core/qlink.js fetches only same-origin `content-dist/q/<id>.json` (credentials same-origin) and same-origin images under `content-dist/<bank>/img/`. sw.js adds a network-first handler for that same-origin path. KaTeX is loaded from the local vendor/ copy through EXAM_ROUTER.loadMath. There are no new scripts, pixels, fonts or CDN requests.

## Open questions for the owner or a lawyer
None that block this release.
