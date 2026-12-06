# Production deploy: practice-tile (6 Dec 2026)

- **Pushed:** origin/production b60874dc → d702646f (fast-forward, not forced). d702646f is practice-tile 90e9b718 plus the tester report, the compliance report and the preflight report. Between 90e9b718 and d702646f only report files changed.
- **Authority:** deployer's standing rule (owner, 2026-11-19). Tester PASS for 90e9b718 (`reports/testing/2026-12-06-practice-tile.md`) and compliance CLEAR / GO for 90e9b718 (`reports/compliance/2026-12-06-practice-tile.md`, no findings).
- **Staging:** skipped per the owner's 2026-11-19 rule. The local preflight is `reports/deploy/2026-12-06-practice-tile-preflight.md` (PASS).
- **Migrations / owner actions:** none.
- **phase-4c:** pushed to d702646f (00c9192d..d702646f) at the same time, so production is already contained in phase-4c. `civil-pause` was not included.

## Live checks
- Render went live about 60 s after the push. https://examstdy.com/admin.html loads `admin.js?v=20`. The live `admin.js` matches the committed file byte for byte (same SHA-1), and admin.html still sends `X-Robots-Tag: noindex, nofollow`.
- HTTP 200: `/`, `/admin.html`, `/privacy.html`, `/checkout.html`, `/confirm.html`, `/sw.js`, `/trademarks/`, every exam path (`/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`) and the aliases `/jee/`, `/upsc/`, `/mpsc/`.
- Browser smoke check in headless Chrome at 1280×800 and 360×640: `/`, `/upsc-pre/`, `/mpsc-pre/`, `/jee-main/`, `/neet/`, `/privacy.html`, `/admin.html`, `/upsc-pre/?q=1lxle8ppvl`. 16/16 PASS: status 200, 0 console errors, no sideways scroll. No account was created and no sign-in was attempted on production.
- No rollback needed.

## Follow-up
- Tester's low finding: the comparison chip on "Practice started" and "Landing → practice" shows growth that isn't real when the period before falls before qlink_answered counting started. It is not a blocker and is tracked as a follow-up for satprep-developer.
- admin-dashboard-test "Traffic filter, a campaign not in the top lists" fails on base and branch alike. It existed before this change.
