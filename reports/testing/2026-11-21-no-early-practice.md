# Tester: no-early-practice (owner 2026-11-21)

- **Commit under test:** 699ee297ab409d46491273ba872ada725e6178a8 (branch `no-early-practice`). It is e056ff0 plus one sentence in core/mock.js:442 (the mock intro, compliance F1).
- **Verdict:** PASS

## What changed
Diff against origin/production (0ac562f, the merge base): 32 files. The changes remove the "Early practice" and "Practice ready" badges, the "Practice so far covers…" and "more are being added" lines, and the UPSC/MPSC `coverageNote`. The coverage lines are gone from mock tiles, the mock intro, results, history, the practice estimate, the Plans table and the checkout summary. The home page has new copy and there is a `tagline` in each pack.json, carried through tools/build-packs.js into registry.js. Cache-busting versions are bumped (styles v54, registry v8, workspace v23, runner v20, mock v12, plans v8, SHELL_VERSION 92). 699ee29 changes only the mk-note sentence to "...with questions spread across the chapters in our question bank by their share of the syllabus."

## Tested
- `node --check` on every changed .js file: all OK. Every packs/*/pack.json parses.
- Source grep (app code, outside tests/reports/tools) for early practice|practice ready|being added|not covered yet|so far: nothing student-facing remains in the exam platform. The remaining "so far" hits are in the SAT score estimate, coach, badges, the admin page and comments, which are not part of this change.
- Served with tests/route-server.js on 127.0.0.1 only (ports 5711, 5713, and 5762/5786 for suites). Never on localhost or port 5500.

### Suites
| Suite | Result | Commit |
|---|---|---|
| phase4c-unit | 276 / 0 | e056ff0 |
| build-packs-safety | 8 / 0 | e056ff0 |
| exam-routing (ROUTES_PORT=5762; the default 5562 was taken by another agent's server, so the first run hit EADDRINUSE) | 159 / 0 | 699ee29 |
| landing-g3 | 50 / 0 | e056ff0 |
| onboarding | 213 / 0 | e056ff0 |
| payments | 83 / 0 | e056ff0 |
| platform-practice | 183 / 0 | e056ff0 |
| mock-test | 259 / 0 | e056ff0, and rerun on 699ee29 (MOCK_PORT=5786): 259 / 0 |
| csp | 49 / 0 | e056ff0 |
| browser-test (BASE_URL=route-server 5711) | 113 / 0 | e056ff0 |
| golden check (BASE_URL=5711) | 33 / 0, 28 screenshots identical | e056ff0 |
| content-toolchain | 267 / 0 | e056ff0 |

### pack-test and loader-test against production
I ran both on a detached worktree of origin/production (0ac562f, its own route-server on 5712) and on the branch (5711):
- pack-test: production 85/1, branch 85/1. The same single failure on both: "DIFFICULTIES has the same values and key order as script.js@6c0320d" (want includes "easy", got doesn't). This comes from the no-easy change, not this one.
- loader-test: production 57/6, branch 57/6. The failure lists are identical (diff is empty): the render.yaml checksum, the script order, three expand(...) equals expandSection@04e7ca4, and loadChunk equals loadSection@04e7ca4.
- The developer's claim holds: neither failure is caused by this change.

### Chrome probe (new: tests/no-early-practice-probe.js), on 699ee29 at 1440x900 and 390x844, as a visitor and signed in (mock auth): 174 / 0
- Hero: exactly one visible h1, "Champion your exam.", with the sub-line under it. #pickerTitle is an h2, "Which exam are you preparing for?", below the h1. The h1 is the largest heading (60 px desktop visitor, 45 px signed in, 33.6 px phone; the h2 is 24 or 20.8 px).
- Focus: on load, focus is on #pickerTitle (h2) with scrollY 0 and the h1 still in view. Going back to the picker from a workspace also focuses the h2, below the h1.
- List title "Choose the exam you'll conquer". The How it works steps are "Set your goal", "Train harder every day" and "Prove it under exam conditions". The closing button is "Start your climb". Popular exams lists six exams with no stage or chapter count.
- Cards: SAT, JEE Main, JEE Advanced, NEET, UPSC and MPSC each show exactly their pack.json tagline, no badge, and "Start your prep →". GRE shows "Coming soon", no tagline, and "See the pattern and syllabus →". No text overlaps inside any card.
- No banned wording (early practice|so far|being added|not covered yet|aren't covered|practice ready|limited coverage), checked in the visible text and in the hidden home markup. Pages checked: the home page; /jee-main/, /jee-adv/, /neet/, /upsc-pre/ and /mpsc-pre/ as a visitor and signed in (no #pfCoverage, no chapter count in #ehMeta); the UPSC workspace before and after a set; the mock tiles, intro, results and history; the Plans dialog and checkout (plans on via the payments test hook `features: { plans: true, paywall: true }`). Plans and checkout say "What's included", and the GRE Plans row says "Coming soon".
- Mock intro (699ee29) reads "...with questions spread across the chapters in our question bank by their share of the syllabus." The old e056ff0 sentence is gone.
- UPSC regression: I practised a 10-question set (some answers right, some wrong) and it finished with results. I finished a mini mock (answered, then submitted through the dialog): results shown. After a reload, the history lists the mock with no `.mk-hist-cov`.
- No horizontal overflow on any page checked. No console errors or failed requests on any page.

Screenshots (tests/screenshots/): nep-home-{visitor,signed-in}-{desk,phone}.png, nep-{jee-main,upsc-pre}-{visitor,signed-in}-{desk,phone}.png, nep-upsc-pf-results-*.png, nep-upsc-mock-intro-*.png, nep-upsc-mock-results-*.png, nep-upsc-history-*.png, nep-plans-*.png, nep-checkout-*.png. I looked at the home page at 1440 (visitor) and 390 (signed in): the layout is clean. The "Settings" bar halfway down the 390 full-page shot is the fixed bottom nav captured mid-page by the full-page screenshot, not a layout bug.

## Bugs
None found in this change.

## Observations (not blocking, outside this change)
- core/mock.js changed in 699ee29 but stays `core/mock.js?v=12`, and SHELL_VERSION stays 92. If e056ff0 were ever deployed alone, returning browsers could keep the old intro sentence. This doesn't matter if both commits ship together, because production is on v=11 / 91.
- The visitor home still offers "try up to 10 … questions without an account" (in How it works and the picker sub-line). The owner's 2026-11-21 "sign-up first" decision is tracked separately; I mention it only so it isn't mistaken for part of this change.

## Not tested
- Live production deploy (not deployed). Real Supabase auth (mock auth only, as instructed).
- Other phone widths (only 390 is covered here; earlier suites cover 360).
- The suites marked e056ff0 were not rerun on 699ee29. The only difference is one sentence in core/mock.js, which mock-test (rerun) and the probe both cover.
