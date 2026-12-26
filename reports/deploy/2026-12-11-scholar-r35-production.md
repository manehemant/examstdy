# Production deploy: release 35 (scholar-r35) at c64a57be

- **Date:** 2026-12-11
- **Deployer:** examstdy-deployer, worktree `.claude/worktrees/agent-a772d61d6e4948534`, branch `deploy-scholar-r35` (from c64a57be).
- **Commit shipped:** c64a57be644d5c78ab77c344cc80ca3ae24dabfc (origin/scholar-r35).
- **Previous production:** d3246e3aae86583619691fcbcc88835b03d7f23e (r32). Rollback target if needed.
- **Staging:** skipped per the owner's 2026-11-19 rule (no staging Render site yet). The tester ran the Render-like build locally on this exact commit (see the tester report).

## Result: DEPLOYED, all live checks pass

## Pre-push checks
- `git fetch -q origin`: origin/production = d3246e3a (unchanged).
- `git merge-base --is-ancestor d3246e3a c64a57be`: yes, so this is a fast-forward and no production hotfix is lost.
- `git diff --stat d3246e3a c64a57be -- supabase render.yaml`: empty. There are no migrations, no Edge Function changes and no Render config change, so no owner action is needed.

## Gates (exact commit)
- **Tester:** PASS on c64a57be. `reports/test/2026-12-11-scholar-r35-c64a57be.md` on origin/scholar-r35-test (10e453f4). Its notes I1-I5 are info only (known or already in production).
- **Compliance:**
  - d3246e3a..4900b1e8: CLEAR. `reports/compliance/2026-12-11-scholar-r33-delta-4900b1e8.md` on origin/scholar-r33-compliance (6344acc8).
  - 4900b1e8..c64a57be: CLEAR WITH NOTES. `reports/compliance/2026-12-11-scholar-r35-delta-c64a57be.md` on origin/scholar-r35-compliance (19fbbeb9).
  - The one note is the existing owner DPDP item `msse-en:5h876q60cu`. The reviewer kept its urgency the same, asked for no change, and does not block.
  - Together the two reviews cover d3246e3a..c64a57be.

## Push
```
$ git push origin c64a57be:refs/heads/production
To github-satprep:adi-roxx11/satprep.git
   d3246e3a..c64a57be  c64a57be -> production
```
No force. Afterwards origin/production = c64a57be. Render had the new build live a few minutes after the push.

## Live checks on https://examstdy.com

| Check | Result |
|---|---|
| `index.html` references `core/qtypes.js?v=25` | PASS (was v=24 before the build went live) |
| live `core/qtypes.js?v=25` has the `passageFig` change | PASS (3 matches) |
| `sw.js` SHELL_VERSION stamp is new | PASS: `1656500157` before, `80477258` after. Render stamps a checksum, so the repo's 178 doesn't appear. |
| `packs/registry.js` pack hashes | PASS: msse-4 `beb81a41`, msse-7 `8ddb0670` |
| `/msse-4/`, `/msse-7/` | 200 |
| PUP 2026 P2 Venn `content-dist/msse-intel/img/pup-2026-p2-both-set-venn.3ad44e48c994.png` (the hash in c64a57be) | 200 image/png |
| r34 crop `content-dist/msse-math/img/pss-2026-p1-both-set-bar.fe19624051c7.png` | 200 image/png |
| `content-dist/q/6e31iieos6.json` | PASS, refused by the link list (details below) |

**Why `content-dist/q/6e31iieos6.json` still answers 200 but is refused:**
- The URL answers 200 with the old r32 payload (Cloudflare HIT, last-modified 2026-12-10). The file is not in c64a57be: 3a00a815 deleted it.
- This is the known host behaviour: Render goes on serving files a later build deleted. `core/qlink.js` (fetchFor, r21) exists to handle exactly this.
- The live msse-4 pack (`pack.js?v=beb81a41`) names `content-dist/links/msse-4.4a23789e1fc9.json`, and the live msse-7 pack (`pack.js?v=8ddb0670`) names `content-dist/links/msse-7.c2b41fd7a772.json`. Neither list contains `6e31iieos6`.
- So `?q=6e31iieos6` is refused, as the brief allows ("404 or refused by the link list").

### Headless Chrome (live site, `tests/lib.js`, signed out, downloads denied to a temp folder)
- **Pages:** `/msse-4/` and `/msse-7/` in Marathi and English, at 1280 and 360 (8 loads).
  - Every load: 200, no console errors, no page errors, no responses of 400 or above, no horizontal scroll.
  - The Marathi loads show the Marathi try-five card (for example "५ पैकी १ ... नोंदणी"). The English loads show "1 of 5 ... Sign up".
- **Timed paper:** not opened live.
  - Production is configured for Supabase, so `backend.js` doesn't allow the mock backend's autologin there.
  - Signed-out visitors get the try-five card, not the paper, and I have no test account on production.
- **What I checked instead:** I loaded the msse-4 pack's chunks on the live `/msse-4/` page (360 px) and drew set `msse-intel:lff9mekwdy` (PUP 2026 P2 Q37-38) with the live `QTYPES.get("set").stimulusHtml`, the same call the paper uses. Result:
  - one `<img>` of `content-dist/msse-intel/img/pup-2026-p2-both-set-venn.3ad44e48c994.png`;
  - loaded at natural width 844, with the set's alt text and the enlarge button;
  - members are Q37 and Q38; no errors.
  - The screenshot shows the instructions and then the Venn.
- The tester covered the full in-paper flow (timed paper, review, enlarge, both mediums, 360/390/1366) on this commit with the Render-like build.

## Follow-ups
- `production` still has to be merged back into `phase-4c` (procedure step 5). This was not part of this run's brief; the coordinator should schedule it.
- No issue was filed; nothing failed.
