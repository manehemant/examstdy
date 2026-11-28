# Production deploy: question-link @ 94182f8, 2026-11-22

Deployer: examstdy-deployer, on the owner's "Yes, build it and deploy" (2026-11-22, relayed by the coordinator). Staging was skipped (owner, 2026-11-19); local preflight in `2026-11-22-question-link-preflight.md`.

## What shipped
Question links: `/<exam>/?q=<id>` opens signed-out visitors on that past-paper question (label, stem, options and a sign-up card). Tapping an option shows "Your answer: X. Sign up to check it." with no verdict. The page loads only a stripped payload from `content-dist/q/<id>.json` (2,452 files, no key, explanation, hint or why), never a bank chunk. The privacy notice's intent row now names the question and the tapped option. Plain signed-out pages still show the sign-up wall.

## Gate
- Tester PASS for aa7a938a (`reports/testing/2026-11-22-question-link.md`). B1 (a console 404 on a bad id; the fallback works) was accepted as low.
- Compliance GO for aa7a938a (`reports/compliance/2026-11-22-question-link.md`), no conditions.
- 94182f8 differs from aa7a938a only in those two reports and two tester probes.

## Push
`origin/production` went from fd2d521 to **94182f8** (fast-forward, no force) at 18:07:03 UTC. Render was serving the new sw.js by 18:07:53 UTC.

## Live checks on https://examstdy.com: all passed
- sw.js SHELL_VERSION **3682612959** (was 1539483069), the same as the local build.
- Byte-identical to the local 94182f8 build (19/19): index.html, the 5 exam-path index.html files, sw.js, account.js, core/qlink.js, core/intent.js, core/qtypes.js, core/runner.js, core/workspace.js, privacy.html, styles.css, script.js, consent.js, backend.js, content-dist/q/goi6eh9d47.json.
- 200 (30/30): /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, /insights/, sw.js, backend.js, config.js, manifest, packs/registry.js, core/loader.js, core/qlink.js, core/intent.js, core/pyq.js, consent.js, account.js, brand.js, content-dist/q/goi6eh9d47.json.
- `content-dist/q/goi6eh9d47.json` live: no correct, explanation, hint, why, answer or key field at any depth. 4 options. pyq is UPSC CSE Prelims 2024, gs1, Q6.
- privacy.html: identical to the build. "22 November 2026" is unchanged, brand.js?v=17.
- Chrome, signed out, real backend, no accounts created, at 1280x800 and 360x740, on the pinned-post link `/upsc-pre/?q=goi6eh9d47&utm_source=facebook&utm_medium=organic&utm_campaign=pinned&utm_content=fb-pinned-v4` (32/32 checks passed):
  - the label "UPSC Prelims 2024, GS Paper I, Q6", the stem, 4 options and the sign-up card show;
  - tapping option B shows "Your answer: B. Sign up to check it." with no verdict;
  - the only content-dist request is content-dist/q/goi6eh9d47.json (no bank chunk);
  - no console errors or failed requests, and no horizontal scroll.
  - Plain `/upsc-pre/` shows the sign-up wall and `/` shows the exam picker with Sign up. No question card and no runner on either.
- Page-health sweep in Chrome at 1280 and 360 (26/26 passed): /, the 5 exam paths, /jee/ /upsc/ /mpsc/ (they land on /jee-main/, /upsc-pre/, /mpsc-pre/), /privacy.html, /admin.html, /insights/, /trademarks/. All 200, no console or page errors, no failed requests, no horizontal scroll, and no question rendered.

No rollback was needed. No migration or function change, so the owner has nothing to run.
