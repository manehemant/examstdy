# Compliance review: scholar-tables-5 (backlog 0f) round 2, delta c0a7654b..6a107554

**Verdict: PASS** for exactly c0a7654b..6a107554 (branch `scholar-tables-5`). On the reviewer's own scale this is CLEAR. There are no findings and nothing needs changing.

- **Reviewer:** satprep-compliance-reviewer (static review only)
- **Date:** 2026-12-09
- **Previous pass:** 0b3831e3..c0a7654b, in `reports/compliance/2026-12-09-scholar-tables-5-delta-c0a7654b.md` (on `origin/scholar-tables-5-compliance`)
- **Rules applied:** the ExamStdy owner rules of 2026-11-21, plus the College Board, ETS and GRE mark rules.

This review points out compliance risks. It is not legal advice.

## Scope
There is one commit, 6a107554, and its parent is c0a7654b. It changes six files (+48/-4):

| File | Change | Shipped? |
|---|---|---|
| `styles.css:5101-5102` | `.pyq-cell { vertical-align: top; position: relative; }` plus a one-line comment | yes |
| `index.html:40` | `styles.css?v=78` → `?v=79` | yes |
| `admin.html:25` | `styles.css?v=78` → `?v=79` | yes |
| `sw.js:32` | `SHELL_VERSION` "134" → "135" (the Render build overwrites it with a checksum anyway, `render.yaml:113-114`) | yes |
| `tests/scholar-tables5-test.js` | 1 Node check, plus a 1024x800 page-overflow check on msse-4/msse-7 in mr/en | no |
| `reports/dev/2026-12-09-scholar-tables-5.md` | "Round 2" section (+28 lines) | no |

## Confirmations
1. **No public wording changed.** The only shipped change is one layout property and some version strings. It adds and removes no visible text, `aria`/screen-reader text, labels or meta tags. The CSS comment can be seen in the served stylesheet. It's neutral and technical.
2. **No privacy or children's-data change.** No change to `account.js`, `consent.js`, `privacy.html`, `track.js`, `sync.js`, storage keys, sign-up, consent or parent flows. No new data is collected or stored.
3. **No trademark change.** No SAT, PSAT, PSAT/NMSQT, College Board, ETS or GRE mark was added or changed. There is no "official", no score, rank or selection promise, no downplaying wording, no age prompt and no disclaimer change. A grep of the new dev-report section for these terms, for "MSSE", for personal names and for URLs found nothing.
4. **No new external requests.** The delta adds no origin, script, font, stylesheet, `url()`, pixel, beacon or `fetch`. The version bumps are same-origin query strings. The new test opens pages only on the local route-server and isn't shipped.
5. **The whole range is cleared.** This pass plus the earlier pass of 0b3831e3..c0a7654b means the whole range **0b3831e3..6a107554** is cleared, with no BLOCK or fix-soon items. The earlier notes N1 to N3 are informational only, and N3 is answered below.

## Earlier N3: are `reports/` served? Answered, they aren't
`render.yaml:98-115` (at 6a107554) starts the build with `rm -rf public && mkdir public` and then copies only named files and folders into `public/` (`staticPublishPath: public`). It copies the root app files, `icons`, `vendor`, a named list of `core/*.js`, `packs/*/pack.js` and the SAT pack files, `data/legacy` and the current `data/vN`, `content-dist` (if it exists), seven named `supabase/functions/_shared` files, the per-exam `index.html` copies, `redirects/.`, `admin.html`/`admin.js`, `auth/confirm`, `auth-confirm.js` and `trademarks/index.html`. `reports/` isn't copied, and no `cp` uses the repo root as a source (`cp -R .` or a wildcard). I also checked that none of the copied folders (`redirects`, `icons`, `vendor`, `content-dist`, `data`) contains a `reports/` folder. `redirects/` holds no `.md` files.

So based on the build config, the deploy and dev reports, including the "Dhruv's PC" mentions, aren't published on examstdy.com. N3 is closed. A live request to a report path would confirm this at runtime, but it isn't needed for this verdict.

## Findings
None.

## External requests found
None new. The inventory is the same as in earlier reviews: Supabase (Mumbai) for auth, sync and first-party counts, and Desmos for the paused SAT/JEE practice only.

## Open questions for the owner
None from this delta. The optional N2 from the previous pass (English exam tags "UPS 7"/"PSE 4" against "PSS Class 8"/"PUP Class 5") is still a wording choice. It isn't a compliance issue.
