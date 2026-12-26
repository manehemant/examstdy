# Retired suites (2026-12-15, r44 hygiene)

Each of these failed the same way on the live commit 0b779884 and on its parent, after the harness causes were fixed
(`tests/run-all.js` serves this tree; no python needed). What they check is the SAT workspace (paused since 2026-12-08, no address
serves it), a comparison with an old build or an old git ref, or a sign-in, consent or mistake-bank screen that has since been
replaced. None covers MSSE, MSSE practice, i18n, past papers or the funnel. `tests/run-all.js` does not look in this folder.

To revive one: `git mv tests/_retired/<name>-test.js tests/` (it requires `./lib`), and fix what the line below says.

| Suite | Why it is dead |
| --- | --- |
| banner-layout-test | SAT goal, landing and results screens (`#onboarding`, `.section-card`); the update banner covers SAT's last line. The update flow itself: `pwa-test`, `r5-sw-update-test`. |
| dashboard-pack-test | SAT dashboard "identical to 6d06eb5" (an old script.js); the SAT chart no longer is. |
| loader-test | `core/loader.js` equals `script.js@04e7ca4` on the SAT bank (`data/v4`); the reference and the data have moved on. |
| migration-test | The SAT mistake-bank id migration, read through the SAT mistake-bank screen (`.mb-topic`), which is gone. |
| settings-test | Same `.mb-topic` SAT mistake-bank screen. |
| r6-sw-update-test | Looks for marker strings of the r6 consent-page release (`confirmV9`, `privacyN52`) that this tree never had. The live update check is `r5-sw-update-test`. |
| p4-upgrade-test, p4a-upgrade-test, p4c-final-upgrade-test, phase2b-upgrade-test, phase2c-upgrade-test, phase3-upgrade-test, upgrade-test | Old SAT build to new build: saved SAT progress, plans and mistake bank (`sat-prep-*` keys, SAT-only question ids and the `.mb-topic` screen). |
| p4a-test, p4a-explore-test | Phase 4a SAT dashboard layout (hero height, status labels, "grade 8: all cards Auto · Easy": no easy is served now). |
| p4c-final-newq-test | Reads `data/v3/*` from `origin/master`; the file is not in that ref. |
| p4c-retest1-test, p4c-tester-browser-test, phase4c-test | Phase 4c sign-in, consent and sync flows driven through SAT's goal screen and section cards, and the sign-in panel's "sign up" link that one-screen sign-up replaced. |
| p4c-r2-xb-consent-test, p4c-xbrowser-test, r5-links-browser-test | The same sign-in to sign-up link in Firefox and WebKit. Cross-browser on the live pages: `xbrowser-test`, `xbrowser-keys-test`. |
| r5-real-client-test | The consent manage page: expects the Withdraw control to be a button ("fix round 6, bug 4"), the page in this tree has a link (`confirm.html`). The consent path is for accounts made before the family picker only. |
| pack-test, qtypes-test | SAT "identical to `script.js@6c0320d` / `@88298ca`"; and `data/v4` is no longer 44,955 questions. |
| phase2-test | SAT practice filters and the SAT shortcut hint wording. |
| phase2c-test | SAT full-test logic (pretest items, figure tables in dark mode, a minutes-long score simulation); 198 checks pass, the 2 that don't (`pretest`, `dark table`) are SAT screens. |
| p4c-r6-links-test | Chrome and Firefox through the sign-in panel's "sign up" link that one-screen sign-up replaced (same as `r5-links-browser-test`). |
