# Compliance review: release 20 (scholar-r20), delta 7aa18ac0..74e35aa1

- **Reviewer:** satprep-compliance-reviewer, 2026-12-10. Recorded by the operator from the reviewer's reply (the reviewer's session couldn't write report files).
- **Verdict:** CLEAR
- **Scope** (as in `reports/dev/2026-12-10-scholar-r20.md`):
  - `core/runner.js:496-497`
  - `core/strings.js:347` (`q.weakSetAside`)
  - version bumps: `index.html:19`, `index.html:1638`, `sw.js:32`
  - 10 msse-intel MSCE past-paper items, with `reports/content/2026-12-10-msse-fix-alt-batch3-review.md`
  - the content-dist and packs rebuild (spot-read `content-dist/q/vrw2yh7fs7.json`; confirmed `a6mpw6sf1x.json` is gone)
  - tests and reports
  - No Supabase change.
- **Method limit:** the reviewer's session had no Bash, so it read the changed lines and files directly with Read and Grep instead of diffing.
- **Operator confirmation (added):**
  - `git diff --stat 7aa18ac0 74e35aa1` outside `reports/` lists 31 files, which are exactly the scope above:
    - core/runner.js, core/strings.js, index.html, sw.js;
    - packs/msse-4 and msse-7 manifest.json and pack.js, packs/registry.js;
    - three msse-intel content files;
    - three rehashed msse-intel chunks, nine rewritten q files and a6mpw6sf1x.json removed;
    - tests/no-easy-test.js, tests/scholar-r19-test.js and tests/scholar-r20-test.js.
  - A scan of the code delta (outside content, content-dist, tests and reports) for added `http(s)://`, `fetch(`, localStorage or sessionStorage lines found none.

## Findings
None that need action.

1. **New student-facing line** (`core/runner.js:497`, `core/strings.js:347`):
   - EN: "These weak spots aren't part of practice any more, so they're set aside."
   - MR: "हे कच्चे प्रश्न आता सरावात नाहीत, म्हणून ते बाजूला ठेवले आहेत."

   It is literally true: these are below-floor items that `belowFloor` keeps out of practice. It has no "official", no promised score or rank, no age wording, no founder mention and no downplaying, and it removes an "easy" label. The Marathi says the same and uses the existing term "कच्चे प्रश्न".
2. **MSCE past-paper labelling and provenance:** unchanged.
   - The batch 3 review confirms that stem, options, key, `fig.src` and provenance (including `key_note`) are byte-identical to production on all 10 items. Only alt text, explanations, hints and levels changed.
   - `content-dist/q/vrw2yh7fs7.json` still carries `pyq: {exam: "MSCE PUP Class 5", year: 2019, paper: "Paper 2", n: 61}`.
   - `keySource: "official"` is an internal data field. `core/landing.js:342` and `core/qlink.js:221` show a key line only when the source is *not* official, so this is not a "no official" breach.
3. **Removed link file `a6mpw6sf1x.json`:** a content and ops matter, not a compliance one. The remaining references are content-dist chunks and indexes plus an old ops script. Render will keep serving the stale file (the known gap, as with 8a36xzh9t7). No legal consequence.

## Data and children's privacy
- No new data collection, storage keys, network calls or Supabase changes.
- `index.html` has no `http(s)://` references.
- The version bumps only change cache-busting query strings and `SHELL_VERSION`.

## Open questions for the owner
None.
