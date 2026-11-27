# ExamStdy house rules (every session and every agent)

## Where files go
- **Never create folders next to this repo** (no `~/Projects/SATPrep-*`). Any extra checkout is a git worktree under `.claude/worktrees/<short-name>/`, and nowhere else.
- **Remove your worktree when your work is merged or abandoned**: `git worktree remove .claude/worktrees/<name>`, then `git worktree prune`. Tester and deploy checkouts are removed as soon as the report or deploy is done. Before removing, commit anything worth keeping (reports go in `reports/`).
- **Scratch files** (probes, one-off scripts, screenshots, exports) go in the session's scratchpad directory or `/tmp`. Never in `~/Downloads`, `~/Desktop`, your home folder, or the repo root.
- **One-off test probes are not committed** unless they become a real test in `tests/` with a clear name.
- **Browser tests never save into the owner's Downloads.** Puppeteer/Chrome must set the download folder to a temp directory (`Browser.setDownloadBehavior` in `tests/lib.js`).

## Code
- Work on a branch in a worktree, never in the shared main checkout (other sessions use it). Never force-push.
- Every change ships with tests, and the whole suite passes before handover: developer → satprep-tester → satprep-compliance-reviewer → examstdy-deployer.
- Keep changes small and named for what they do. Follow the existing style of the file you're editing, and comment the why, not the what.
- Secrets live only in the Keychain, `.env` files and Render env. Never in the repo, chat or reports.
