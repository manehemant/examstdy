# e25-practice handoff

Status (2026-11-15): resumed and finished; the paused list below is done. See the backlog entry "E2.5 practice engine" and the final report for details and open questions.

- select-sentence: schema, SCHEMA.md, validator tests (content-toolchain-test).
- build-content: approved build ships to content-dist/ and refreshes manifests, pack.js and registry.js; `--include-reviewed` is dev/test only (content-test/, never published); packs draw only on their syllabus banks.
- render.yaml copies content-dist/ and core/runner.js; sw.js caches content-dist chunks on first use (SHELL_VERSION 31).
- core/scoring.js: marks(), maxMarks(), qtype guessFloor in itemParams.
- core/runner.js: the platform practice runner; core/workspace.js opens it for packs with content.
- tests/platform-practice-test.js: every pack against the real approved build.
