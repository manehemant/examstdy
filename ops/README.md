# SATPrep operations

SATPrep's agent team runs unattended on Dhruv's PC (Windows 11, Tailscale name `dhruvspc`, SSH alias `gpu`, user `anoop`). Every 4 hours a scheduled task runs one work cycle: the `satprep-operator` agent picks the top item in `backlog.md`, delegates it to the developer, tester and reviewer agents, and commits the result.

## Layout on the PC
| Path | What |
|---|---|
| `%USERPROFILE%\Projects\SATPrep` | Clone of the private GitHub repo, on the work branch |
| `%USERPROFILE%\satprep-ops\tools` | Test tooling: puppeteer-core, Playwright 1.63.0 and its browsers, and @electric-sql/pglite 0.5 for the SQL suites (`npm i --prefix %USERPROFILE%\satprep-ops\tools @electric-sql/pglite`) |
| `%USERPROFILE%\satprep-ops\logs` | One log per cycle |
| `%USERPROFILE%\satprep-ops\secrets\claude-token.txt` | Claude Code token from `claude setup-token` (owner supplies) |
| `%USERPROFILE%\.ssh\satprep_deploy` | SSH deploy key for the GitHub repo (owner adds the public half on GitHub) |
| Scheduled task `SATPrep Operator Cycle` | Runs `ops\run-cycle.ps1` every 4 hours |
| pm2 process `satprep-5500` | `python -m http.server 5500 --bind 127.0.0.1`, for the browser tests |

## Branch model
- `master` is production (Render auto-deploys it). The PC never pushes it: a pre-push hook in the PC clone refuses any push to `master`, and the unattended permission settings deny it too.
- The work branch is `phase-4c` (set in `run-cycle.ps1` as `$WorkBranch`). The PC pulls it at the start of a cycle and pushes it at the end.
- While the PC is running cycles, don't commit to the work branch from another machine without pulling first. To make changes yourself, pause the task (below), pull, commit, push, then resume.
- Releasing is the owner's job: review the branch, then merge to `master` yourself.

## Owner controls
- **Steer the work:** edit `ops/backlog.md` (any machine), commit and push. The next cycle picks it up.
- **What happened:** `reports/ops/*-cycle.md` (one per cycle) and `ops/state.json`.
- **Waiting on you:** `reports/ops/needs-owner.md`, plus a Claude push notification when a new item appears.
- **Pause:** on the PC, `Disable-ScheduledTask -TaskName "SATPrep Operator Cycle"`; resume with `Enable-ScheduledTask`. From the Mac: `ssh gpu 'Disable-ScheduledTask -TaskName "SATPrep Operator Cycle"'`.
- **Run a cycle now:** `ssh gpu 'Start-ScheduledTask -TaskName "SATPrep Operator Cycle"'`.
- **Stop for good:** `ssh gpu 'Unregister-ScheduledTask -TaskName "SATPrep Operator Cycle" -Confirm:$false'`.

## Permissions for unattended runs
`ops/ops-settings.json` is passed to Claude Code with `--settings` only by `run-cycle.ps1`, so it doesn't change interactive sessions. It allows editing inside the repo, running node, python, npm/npx and local git commands, and denies pushing (`run-cycle.ps1` does the one allowed push), history rewrites, `gh` writes and network tools other than web search and fetch. Anything not allowed is refused, never prompted, so a cycle can't stall waiting for approval.

## PC quirks
- Windows' built-in `C:\WINDOWS\System32\OpenSSH\ssh.exe` authenticates to GitHub and then never exits. Git's bundled ssh (the default when `core.sshCommand` and `GIT_SSH*` are unset) works, so leave those unset.
- The PC sets `core.autocrlf=true` system-wide; the clone overrides it with `core.autocrlf false` so files keep the LF endings the Mac commits.
- Windows ends every process started inside an SSH session when the session closes, so pm2 or servers started over SSH don't survive. `run-cycle.ps1` starts the 5500 server itself when it is down.
- Don't kill processes by name over SSH: a filter that matches the session's own PowerShell crashes it, and the PC's SSH server then refused logins until `sshd` was restarted at the PC.

## Setup and refresh
Run the `satprep-ops-deployer` agent from the Mac. It is safe to re-run: it checks every step and only fixes what is missing.
