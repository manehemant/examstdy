# Compliance review: civil-pause (UPSC and MPSC paused on the public site)

Date: 2026-12-06
Reviewer: satprep-compliance-reviewer (agent). This is a risk review, not legal advice.

## Verdict: CLEAR WITH NOTES (GO for d460adb3)

## Scope

- Branch `civil-pause` at `d460adb3c3f745a5f6257d18a70c340246aeeb52`, diffed against its merge base with origin/phase-4c (`00c9192d`). Commits `cc62d53d` and `d460adb3`, 32 files.
- Read in full: `index.html`, `track.js`, `core/workspace.js`, `core/plans.js`, `core/exam-router.js` (diff), `packs/registry.js`, `packs/{upsc-pre,mpsc-pre}/pack.json`, `tools/build-packs.js`, `workers/src/content.ts`, `workers/src/scoring.ts`, `sw.js`, `styles.css` (diff).
- Left unchanged at d460adb3 and checked on request: `privacy.html`, `/trademarks/` (its text comes from `supabase/functions/_shared/brand.js` trademarkNotice), `supabase/functions/_shared/plans.json`, `redirects/{upsc,mpsc}/index.html`.
- Owner rules applied: lean compliance, no downplaying, no disclaimers in ads (2026-11-21).

## Findings

No BLOCK and no fix-soon findings. The points you asked about:

### 1. The paused message is accurate (no finding)
- `index.html` `#examPaused` and `core/workspace.js` showPaused: "This exam is paused." Visitors see "Practice for this exam is paused. See the other exams on the home page." Signed-in users see "... Your account and progress are saved. Choose another exam to keep practising."
- Each sentence is true. Nothing stored is changed or deleted (router resolve() returns `{ exam: null, paused }` and leaves storage alone, and pack.json keeps the content). The message makes no promise to bring the exams back, gives no date and makes no coverage claim, so there is nothing to check against the FTC or CCPA (Consumer Protection Act) coaching-ad rules. It also doesn't play anything down.
- Plans are off in production and `core/plans.js` sellable() now leaves paused packs out, so nobody has paid for a UPSC or MPSC plan and nothing is owed. There is no refund or consumer-protection exposure.

### 2. No new data collection. The privacy notice is still accurate (no finding)
- `track.js` currentExam() now also returns the exam id on a paused address (`p.exam || p.paused`). Before this change, the same `/upsc-pre/` and `/mpsc-pre/` addresses already logged `upsc-pre` / `mpsc-pre` as the exam, so the fields and their values are the same as before.
- privacy.html "Visit counts" (line 87) already lists "the exam" among the fields counted. The under-18, Do Not Track, Global Privacy Control and "Don't count my visits" suppression in track.js is untouched.
- No new external request: every line added in the diff that loads something is a same-origin cache-version bump (styles.css, registry.js, exam-router.js, workspace.js, plans.js, track.js, sw.js SHELL_VERSION).

### 3. Wording left unchanged: not a legal problem now, can wait for the msse-platform privacy rewrite (note)
- **privacy.html:42, "for Indian entrance and civil-services exams".** This line describes the product. The notice's legal job (DPDP Act s.5 notice; GDPR Art. 13) is to describe the data processed, why, how long it's kept and users' rights, and those parts are still correct. UPSC and MPSC accounts and their progress are still stored, so the wording also still matches data the service holds. Rewrite it with the parent-account privacy rewrite. Severity: note.
- **privacy.html:78, example tag "in-launch-upsc-2612".** It is labelled as an example of a tag format. Real tags of that form may still be on accounts until their 90-day clear, so the example still matches data you hold. Severity: note.
- **/trademarks/ notice (brand.js:105), "UPSC and MPSC are the Union and Maharashtra Public Service Commissions".** A non-affiliation notice that names more bodies than the site now uses creates no liability. The pause doesn't touch any College Board, ETS or "official" rule. Severity: note. It can be trimmed whenever brand.js is next edited.
- **plans.json mockPapers for upsc-pre and mpsc-pre.** Plans are off in production (FEATURES.plans false), and sellable() leaves paused packs out, so no price or mock count is shown for a paused exam. No finding. Before plans are switched on, re-check that no plan text lists UPSC or MPSC mock counts. Showing something for sale that can't be practised would be a real consumer-protection problem at that point.

### 4. Other checks (no finding)
- `index.html` sign-up points now say "For JEE Main, JEE Advanced and NEET-UG". All three are practice "ready" in the registry, so the claim is true.
- The `/upsc` and `/mpsc` redirect pages are `noindex` and land on the paused message, so old ad and search links get an honest answer.
- Content agents (`workers/src/content.ts` and `scoring.ts` SKIPPED) only skip paused packs. Nothing is deleted, which matches the owner's "archive, delete nothing".

## External requests found

None added by this release. The client already loads these, unchanged here: the project's Supabase (Mumbai), Google Identity sign-in (accounts.google.com, on the sign-in and sign-up screens only), Razorpay checkout (plans off), Desmos (SAT calculator). The other gov.in, ets.org and ncert.nic.in addresses in pack data are source citations shown as links, not loaded resources.

## Open questions for the owner

1. The privacy rewrite planned for msse-platform should replace the civil-services wording at the same time. No action is needed before then.
2. Before plans are turned on in production, confirm that plans.json and the plan dialog show nothing for paused exams.

## Delta review: d460adb3 to 7bddf52c (after tester fixes)

**Verdict: CLEAR WITH NOTES (GO for 7bddf52c).** No new findings. The notes above still apply.

Scope: `git diff d460adb3 7bddf52c`, one commit (7bddf52c). Changed files: `core/workspace.js`, `index.html` and `sw.js` (cache-version bumps only), `workers/src/scoring.ts`, and tests.

- **Paused exams kept in "My exams" and as the chosen exam** (`core/workspace.js` keepPaused). This keeps ids the browser and account already hold; it doesn't collect anything new. It matches the owner's "archive, delete nothing" and the paused message's "Your account and progress are saved". The privacy notice already covers the exam list as part of progress. No finding.
- **Searching a paused exam's name shows "No exam matches your search."** with no builder card and no Request button. This is plain search-results text, not an advertising claim about coverage, so it is not a false claim under the owner's rule. No finding.
- **Build requests for paused exams refused in the browser** (sendBuild and the saved-intent path return early). Less data goes to the server, not more. No email or notification is promised, so nothing that was promised goes unsent. No finding.
- **Content agents skip "building" requests that were triaged to a paused pack** (`workers/src/scoring.ts`). This is internal prioritisation only. No finding.
- **External requests:** none added. The only changes in `index.html` and `sw.js` are same-origin version bumps (workspace.js v32, SHELL_VERSION 118).
