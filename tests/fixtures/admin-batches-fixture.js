/*
 * Made-up content batches for the admin dashboard's Approvals tab
 * (tests/admin-dashboard-test.js, the mock's SATPREP_TEST_HOOK.adminBatches),
 * in the shape of admin_list_batches() (20261120000001_content_agents.sql;
 * tests/content-agents-sql-test.js checks the keys). Agent text with markup
 * and maths, so the page must show it as text and draw the maths.
 * Works in Node (module.exports) and in a page (ADMIN_BATCHES global).
 */
(function (root) {
  const sample = (id, stem, options, key, explanation, extra) => Object.assign({ id, qtype: "mcq-single", stem, options, key, explanation }, extra || {});
  const batch = (o) => Object.assign({
    id: "00000000-0000-4000-8000-000000000001", created_at: "2026-11-20T20:40:00Z", kind: "chapter", bank: "phy", chapter: "phy.work-energy-power", pack_id: null,
    branch: "content/2026-11-21-phy-work-energy-power-r12", base_sha: "d5cbcb16" + "0".repeat(32), patch_sha256: "9f2c" + "a".repeat(60), patch_bytes: 48213, status: "pending_approval",
    summary: { items_added: 8, item_ids: [], chapters: ["phy.work-energy-power"], banks: ["phy"], packs: ["jee-main", "neet"], excluded: [{ id: "phy:zzzzzzzzzz", reason: "blind solver: disagree" }], report_items: [], fix_rounds: 1, new_pack: null },
    solver_agreement: 0.875, cost_usd: 6.42, tokens: { input: 812000, output: 64000 }, log_url: "patch:reports/content/agent-runs/2026-11-21-phy-work-energy-power-r12.md",
    decided_at: null, decision_note: null, display_name: null, published_at: null, published_commit: null, phase4c_commit: null, fail_reason: null,
    verdicts: { solver: { verdict: "agree 88%" }, quality: { verdict: "PASS" }, copyright: { verdict: "clear" } },
    samples: [],
  }, o);
  const data = {
    pending: [
      batch({ samples: [
        sample("phy:aaaaaaaaaa", "A block of mass $2\\ \\text{kg}$ slides $3\\ \\text{m}$ <img src=x onerror=\"window.__alerted=1\">. What work does gravity do?", ["$0\\ \\text{J}$", "$60\\ \\text{J}$", "<b>bold</b> $6\\ \\text{J}$", "$-60\\ \\text{J}$"], [0], "Gravity is perpendicular to the motion, so $W = 0$."),
        sample("phy:bbbbbbbbbb", "Which statements are correct?", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], [2], "Both hold.", { statements: ["Power is $dW/dt$.", "Work is a scalar."] }),
      ] }),
      batch({ id: "00000000-0000-4000-8000-000000000002", kind: "new-exam", bank: "gs", chapter: "gs.polity", pack_id: "cuet-ug", branch: "content/2026-11-21-new-cuet-ug",
        summary: { items_added: 5, packs: ["cuet-ug"], excluded: [], fix_rounds: 0, new_pack: "cuet-ug", request_name: "CUET UG <script>x</script>",
          files: [{ path: "packs/cuet-ug/pack.json", status: "A" }, { path: "packs/cuet-ug/facts.md", status: "A" }, { path: "packs/cuet-ug/pack.js", status: "A" }, { path: "packs/registry.js", status: "M" }, { path: "content/gs/polity.jsonl", status: "M" }],
          pack_json: "{\n  \"id\": \"cuet-ug\",\n  \"names\": { \"full\": { \"en\": \"CUET <img src=x onerror=window.__alerted=1> (UG)\" } }\n}" }, solver_agreement: 1, cost_usd: 3.1,
        verdicts: { quality: { verdict: "PASS" }, copyright: { verdict: "clear" }, factcheck: { verdict: "pass" } },
        samples: [sample("gs:cccccccccc", "Which body conducts the exam?", ["NTA", "UPSC", "SSC", "CBSE"], [0], "The National Testing Agency.")] }),
    ],
    history: [
      batch({ id: "00000000-0000-4000-8000-000000000003", status: "published", chapter: "chem.equilibrium", bank: "chem", branch: "content/2026-11-19-chem-equilibrium", decided_at: "2026-11-19T02:00:00Z", published_at: "2026-11-19T02:14:00Z", published_commit: "a".repeat(40), verdicts: {}, samples: [] }),
      batch({ id: "00000000-0000-4000-8000-000000000004", status: "rejected", chapter: "bio.cell", bank: "bio", branch: "content/2026-11-18-bio-cell", decided_at: "2026-11-18T03:00:00Z", decision_note: "Too easy <i>for</i> NEET", verdicts: {}, samples: [] }),
      batch({ id: "00000000-0000-4000-8000-000000000005", status: "failed", chapter: "math-in.limits-continuity", bank: "math-in", branch: "content/2026-11-17-math-in-limits", decided_at: "2026-11-17T03:00:00Z", fail_reason: "merge: merge conflict in packs/registry.js", verdicts: {}, samples: [] }),
    ],
    spend: { today_usd: 6.42, yesterday_usd: 9.81, cap_usd: 10, day: "2026-11-21" },
    runs: [{ job: "build", started_at: "2026-11-20T20:00:00Z", finished_at: "2026-11-20T21:10:00Z", status: "ok", cost_usd: 6.42, summary: "Made 1 batch(es)" }],
  };
  const fn = () => JSON.parse(JSON.stringify(data));
  if (typeof module !== "undefined" && module.exports) module.exports = fn;
  root.ADMIN_BATCHES = fn;
})(typeof globalThis !== "undefined" ? globalThis : this);
