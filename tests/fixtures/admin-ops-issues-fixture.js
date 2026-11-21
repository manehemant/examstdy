/*
 * Made-up deployer issues for the admin dashboard's Deploys tab
 * (tests/admin-dashboard-test.js, the mock's SATPREP_TEST_HOOK.adminOpsIssues),
 * in the shape ops_issue_file() stores them (20261201000001_ops_issues.sql;
 * tests/ops-issues-sql-test.js). Agent text with markup and a long unbroken
 * line, so the page must show it as text and wrap it. Times are relative to
 * now so "decided in 7 days" counts the two decided ones.
 * Works in Node (module.exports) and in a page (ADMIN_OPS_ISSUES global).
 */
(function (root) {
  const ago = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const fn = () => [
    { id: 1, created_at: ago(30), kind: "deploy-blocked", release: "minors-launch", commit: "6dc6c04", title: "Tester FAIL on minors-launch <script>window.__alerted=1</script>",
      body_md: "## What failed\n\n- onboarding: 5 failed\n- <img src=x onerror=\"window.__alerted=1\"> **bold?**\n\nlog: " + "reports/testing/2026-11-19-minors-launch-" + "x".repeat(120) + ".md",
      options: ["Fix B1 and re-run the tester", "Ship with the switch held back <b>off</b>"], recommendation: "Fix B1 and re-run; the switch stays the last commit.", status: "open" },
    { id: 2, created_at: ago(2), kind: "owner-action", release: null, commit: null, title: "Set the OPS_ISSUE_TOKEN function secret",
      body_md: "Run once:\n  supabase secrets set OPS_ISSUE_TOKEN=... --project-ref <prod>", options: [], recommendation: null, status: "open" },
    { id: 3, created_at: ago(80), kind: "info", release: "p2", commit: "1908d9e", title: "Production deployed: p2", body_md: "", options: [], recommendation: null,
      status: "resolved", resolved_at: ago(50), owner_note: "Seen <i>thanks</i>" },
    { id: 4, created_at: ago(70), kind: "owner-action", release: "p5", commit: null, title: "Old question about p5", body_md: "", options: [], recommendation: null,
      status: "dismissed", resolved_at: ago(40), owner_note: null },
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = fn;
  root.ADMIN_OPS_ISSUES = fn;
})(typeof globalThis !== "undefined" ? globalThis : this);
