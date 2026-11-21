# Preflight: no-early-practice @ 699ee29, 2026-11-21

Deployer: examstdy-deployer. Staging is skipped on the owner's instruction (2026-11-19), so this local preflight stands in for it. The owner approved this release explicitly on 2026-11-21.

## Commit and ancestry
- Release: branch `no-early-practice`, head **699ee297ab409d46491273ba872ada725e6178a8**. Two commits: e056ff0 (copy and taglines) and 699ee29 (compliance F1).
- `origin/production` 0ac562f is the parent of e056ff0, so no hotfix is lost and production can fast-forward. Rechecked just before the push: production was still at 0ac562f.
- No merge was needed, so there were no conflicts.

## Gate (both passes for this commit)
| | Report | Verdict | Commit |
|---|---|---|---|
| Tester | `reports/testing/2026-11-21-no-early-practice.md` | PASS | 699ee29 |
| Compliance | `reports/compliance/2026-11-21-no-early-practice.md` | PASS WITH CHANGES (one change, F1) | e056ff0 |

`git diff e056ff0 699ee29` changes one line, core/mock.js:442. The new line is word for word the "Exact replacement" text the compliance report gives for F1. With every change applied, that is a pass for 699ee29 under the deployer's authority rule. No other code differs.

## Migrations
None. `git diff 0ac562f 699ee29 -- supabase` is empty. There are no Supabase or Edge Function changes and no owner action.

## Render-like build
tests/route-server.js runs render.yaml's buildCommand on 699ee29 and serves the result with the render.yaml headers and routes on 127.0.0.1:5841.
- 41 top-level entries. The built SHELL_VERSION checksum is **3923415346**; examstdy.com was serving 1253489058 (0ac562f).
- index.html references mock.js?v=12, workspace.js?v=23, registry.js?v=8 and styles.css?v=54. The built core/mock.js has the F1 sentence.

## Local smoke
- Every key and exam path returns 200: /, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, the aliases /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, sw.js and core/mock.js. /jee-main and /neet return 301.
- Live-check script on the local build: plain Chrome, clean profile, visit counting opted out (examstdy.nocount=1), DNT and GPC sent, /, /upsc-pre/ and /jee-main/ at 1440x900 and 390x844. Result: 60 passed, 0 failed.

## Suites at 699ee29 (tooling from the main checkout's tests/node_modules via a symlink)
All passed:
- phase4c-unit 276, build-packs-safety 8, csp 49, exam-routing 159, landing-g3 50, onboarding 213, mock-test 259.
- payments 83 (including payments-edge 99), platform-practice 183, browser-test 113.
- golden check 33.
- no-early-practice-probe 174 (the tester's probe, 1440 and 390, visitor and signed in).

The first attempt failed with "Cannot find module puppeteer-core" because the worktree had no tests/node_modules. After the symlink, everything ran green.

Not run: pack-test and loader-test. The tester showed both fail identically on clean origin/production (85/1 and 57/6), so neither is caused by this change.

**Preflight: PASS.**
