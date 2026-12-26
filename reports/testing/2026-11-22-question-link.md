# Question links: tester report (aa7a938a)

**Verdict: PASS** (satprep-tester, 2026-11-22). Recorded by the coordinator from the tester's hand-back; the tester's rules bar it from committing.

## Suites (rerun by tester on free ports)
question-link 130/0, phase4c-unit 276/0, exam-routing 157/0, csp 49/0, signup-first 110/0, india-signup 42/0, intent 56/0, pyq 39/0, content-toolchain 267/0, platform-practice 182/0, build-packs-safety 8/0. `build-content.js --check` up to date; two builds give byte-identical q/ files.

## Payload audit (tests/qlink-payload-audit.js)
2452 files (1822 mcq-single, 486 statement-count, 144 match-list; UPSC 1432, MPSC 1020). All are approved, shipped past-paper items, not dropped, disputed, outdated, graded or in a set. Allow-listed fields only, matching source and chunk order. No key, explanation, hint or why field or text.

## Chrome (tests/qlink-tester-probe.js, Render-like build, mock backend, no real accounts)
- Signed out at 1280x800, 360x740, 360x640, 390x844, 430x900: label, stem, 4 options and sign-up card show. Tapping shows "Your answer: C. Sign up to check it." with no verdict and no key in the DOM. No scroll, no console errors. Card fonts 28–34px headings, 19px body.
- Network: the only content request is /content-dist/q/goi6eh9d47.json, including under the service worker. No chunk, ids file or manifest; no key or explanation text in any response.
- Header Sign in with choice C: opens answered (C wrong, B right, marks, explanation, per-option notes), "Practise more" button, ?q= removed.
- Sign-up with choice B, confirmed in a new tab at 360: B marked correct.
- Statement-count and match-list links render and reveal correctly.
- Bad ids (unknown, malformed, retired, disputed, outdated, original, flagged, set, wrong exam, graded, JEE/NEET/home) fall back to the normal page. Tampered intents open nothing.
- Signed in, direct link: unanswered question; answer recorded exactly once.
- Plain /upsc-pre/ and home unchanged: sign-up wall, no question.

## Bugs
- **B1 (low, new):** a bad link id logs a console 404 for /content-dist/q/<id>.json. The fallback is correct. Accepted for release; fix later with an id index.
- **B2 (low, existing gate):** a signed-out browser holding earlier local progress gets the sign-in screen (deviceIsFresh) and loses the question intent on "Create an account". Follow-up.
- **B3 (existing, on production):** the UPSC pack page shows "not affiliated" lines (pack.js/pack.json and footer). Owner decision needed on site footers.
- **B4 (existing):** exam page headings and body text are below the owner's large-font rule outside the new card. Follow-up.

Screenshots: tests/screenshots/qlink-*.png
