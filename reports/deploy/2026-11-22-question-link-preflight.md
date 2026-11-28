# Preflight: question-link @ 94182f8, 2026-11-22

Deployer: examstdy-deployer. Staging skipped (owner, 2026-11-19; there is no staging site yet), so this local preflight ran instead.

- `git diff --stat aa7a938a 94182f8`: only reports/testing/2026-11-22-question-link.md, reports/compliance/2026-11-22-question-link.md, tests/qlink-payload-audit.js and tests/qlink-tester-probe.js. No app change after aa7a938a.
- `origin/production` fd2d521 is an ancestor of 94182f8 (checked after fetching and again right before the push).
- Render-like build of 94182f8 from render.yaml's buildCommand, in a detached worktree: OK (public/ 43 MB, 2452 files in content-dist/q/). SHELL_VERSION stamped **3682612959** by the build (production had 1539483069).
- `content-dist/q/goi6eh9d47.json` in the build: keys format, kind, id, bank, rev, packs, qtype, stem, options, math, pyq. No answer, explanation, hint or why field.
- Suites, mock backend, free ports: question-link 130/0, phase4c-unit 276/0, exam-routing 157/0, csp 49/0, signup-first 110/0, intent 56/0, pyq 39/0, platform-practice 182/0. `node tools/build-content.js --check`: up to date.
- Migrations: none. Edge Functions: none changed. No owner action.
