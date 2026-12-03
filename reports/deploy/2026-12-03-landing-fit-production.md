# Production deploy: landing-fit (3 Dec 2026)

- **Pushed:** origin/production 873d3b58 → b60874dc (fast-forward). It holds the same code as landing-fit 237637e1 plus the two report files.
- **Authority:** the owner said "Deploy it now" directly in the coordinator session. That overrides the wait for the tester's round-2 pass. The deployer held at the gate (issue #10) because the instruction reached it relayed, so the coordinator pushed.
- **Gates at push time:**
  - compliance GO at 237637e1;
  - the developer's full suite showed no new failures against base 30832708;
  - the deployer's preflight on b60874dc passed 4 suites and 4/4 smoke checks;
  - the tester's round 2 was still running.
- **Live in about 50s:** examstdy.com serves landing.js?v=3 and styles.css?v=66.
- **Live smoke check** (smoke.js), 4/4 PASS on /upsc-pre/?q=1lxle8ppvl and /mpsc-pre/?q=yw4j5aqht4 at 390×664 and 1366×768. Each returned 200, the page height matched the window exactly with no sideways scroll, the ad question showed first with 4 options, there was no sticky bar or marketing section, and the console showed 0 errors.
- **Pending:** the owner needs to run migration 20261210000001_landing_funnel.sql (`supabase db push --remote=oegcdncigoicbfofmocl`). Until then, the new funnel events are refused without errors.
