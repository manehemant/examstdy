# Production deploy: pyq-release @ c020d16, 2026-11-22

Deployer: examstdy-deployer. Staging was skipped (owner, 2026-11-19); local preflight in `2026-11-22-pyq-release-preflight.md`.

## What shipped
UPSC Prelims 2016–2026 and MPSC Prelims 2017–2026 previous-year papers (4,065 approved items) with a generic "Previous year papers" mode (core/pyq.js v5). Content-dist for gs, csat, mh-gs and ca; rebuilt pack.js (with embedded manifest) for upsc-pre and mpsc-pre; SHELL_VERSION 97 (replaced by Render's checksum).

## Gate
- Tester PASS for exact commit c020d16 (`reports/testing/2026-11-22-pyq-release.md`, delta section a6726ab..c020d16). One low wording note, not blocking ("left out by us: no correct option or a misprint" is not exact for 2021 CSAT Q57 and 2017 CSAT Q68).
- Compliance GO for c020d16 (`reports/compliance/2026-11-22-pyq-release.md`, delta entry; the earlier NO GO for 9d56ad2 was fixed in a6726ab).
- `origin/production` 4b2634d is an ancestor of c020d16.
- Migrations: none. Edge Functions: none.

## Push
`origin/production` went from 4b2634d to **c020d16** (fast-forward, no force) at 05:29:18 UTC. Render was serving `core/pyq.js?v=5` by 05:29:53 UTC.

## Live checks on https://examstdy.com: all passed
- Changed files served: 92/92 byte-identical to the local c020d16 Render-like build: index.html, upsc-pre/ and mpsc-pre/ index.html, sw.js (SHELL_VERSION 3345979392, same as the local build), core/pyq.js, qtypes, loader, exam-packs, mock, runner, scoring, workspace, styles.css, packs/registry.js, packs/upsc-pre/pack.js, packs/mpsc-pre/pack.js, and content-dist gs (14), csat (52), mh-gs (4), ca (6).
- 200: /, /index.html, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, /jee/, /upsc/, /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, /insights/, sw.js, backend.js, config.js, manifest, packs/registry.js, core/loader.js, core/pyq.js.
- Chrome, signed out (18/0), at 1280x800 and 360x740: /, the 5 exam paths, /privacy.html, /admin.html and /insights/ had no console errors, no page errors and no horizontal scroll.
- Previous year papers: no preview token was available, so the card was checked as a signed-out visitor. On /upsc-pre/ and /mpsc-pre/ the sign-in gate shows and the card is not rendered (same gating as production). The live page's `PYQ.sittings(pack)` returns 22 sittings for UPSC (2016–2026) and 20 for MPSC (2017–2026), read from the live pack.js manifest. The other packs return 0.

No rollback was needed.
