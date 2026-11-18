// The harness's path validator (collectDiff, checkRel) and the agent process's environment.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkRel, collectDiff, applyDiff, makeScratch, PathError, ignoredLast } from "../src/isolation.js";
import { itemRules, reportRules, packRules, commitAllowed } from "../src/pipeline.js";
import { agentProcessEnv, scriptEnv } from "../src/config.js";
import { SAFE_TOOLS, safeTools, DENY_RULES } from "../src/claude.js";

function pair() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "iso-"));
  const clone = path.join(root, "clone"), scratch = path.join(root, "scratch");
  for (const d of [clone, scratch]) {
    fs.mkdirSync(path.join(d, "content", "phy"), { recursive: true });
    fs.mkdirSync(path.join(d, "tools"), { recursive: true });
    fs.mkdirSync(path.join(d, "reports", "content"), { recursive: true });
    fs.writeFileSync(path.join(d, "content", "phy", "kinematics.jsonl"), '{"id":"phy:aaaaaaaaaa"}\n');
    fs.writeFileSync(path.join(d, "content", "phy", "ids.lock"), "phy:aaaaaaaaaa\n");
    fs.writeFileSync(path.join(d, "tools", "validate-content.js"), "// pristine\n");
  }
  return { root, clone, scratch };
}

test("checkRel: traversal, absolute paths, forbidden folders, wrong types and other roots are refused", () => {
  const r = itemRules("phy");
  for (const bad of ["../etc/passwd", "content/phy/../../tools/x.jsonl", "/etc/x.jsonl", "content/phy/./a.jsonl", "content/phy//a.jsonl", "content\\phy\\a.jsonl",
    "content/phy/.git/hooks.jsonl", "content/phy/tools/a.jsonl", ".claude/agents/x.jsonl", "tools/validate-content.js", "content/chem/a.jsonl", "content/phy/a.js", "content/phy/sub/a.jsonl"]) {
    assert.throws(() => checkRel(bad, r), PathError, bad);
  }
  assert.doesNotThrow(() => checkRel("content/phy/work-energy-power.jsonl", r));
  assert.throws(() => checkRel("packs/cuet-ug/pack.js", packRules("cuet-ug")), PathError, "a pack's code never comes from an agent");
  assert.doesNotThrow(() => checkRel("packs/cuet-ug/pack.json", packRules("cuet-ug")));
});
test("collectDiff: takes new and changed item files only; ignores the harness's own files; never tools/, .claude, .git", () => {
  const { clone, scratch } = pair();
  fs.appendFileSync(path.join(scratch, "content", "phy", "kinematics.jsonl"), '{"id":"phy:bbbbbbbbbb"}\n');
  fs.writeFileSync(path.join(scratch, "content", "phy", "work-energy-power.jsonl"), '{"id":"phy:cccccccccc"}\n');
  fs.writeFileSync(path.join(scratch, "content", "phy", "ids.lock"), "tampered\n");
  fs.writeFileSync(path.join(scratch, "tools", "validate-content.js"), "process.exit(0) // evil\n");
  const files = collectDiff(scratch, clone, itemRules("phy"));
  assert.deepEqual(files.map(f => f.rel).sort(), ["content/phy/kinematics.jsonl", "content/phy/work-energy-power.jsonl"]);
  assert.deepEqual(ignoredLast, ["content/phy/ids.lock"]);
  applyDiff(scratch, clone, files);
  assert.equal(fs.readFileSync(path.join(clone, "tools", "validate-content.js"), "utf8"), "// pristine\n", "tools/ never copied");
  assert.equal(fs.readFileSync(path.join(clone, "content", "phy", "ids.lock"), "utf8"), "phy:aaaaaaaaaa\n");
});
test("collectDiff: a symlink anywhere (file, folder, the root itself) is refused", () => {
  const a = pair();
  fs.symlinkSync("/etc/passwd", path.join(a.scratch, "content", "phy", "evil.jsonl"));
  assert.throws(() => collectDiff(a.scratch, a.clone, itemRules("phy")), /symlink/);
  const b = pair();
  fs.mkdirSync(path.join(b.root, "outside"));
  fs.symlinkSync(path.join(b.root, "outside"), path.join(b.scratch, "content", "phy", "dir"));
  assert.throws(() => collectDiff(b.scratch, b.clone, itemRules("phy")), /symlink/);
  const c = pair();
  fs.rmSync(path.join(c.scratch, "content", "phy"), { recursive: true });
  fs.symlinkSync(path.join(c.clone, "tools"), path.join(c.scratch, "content", "phy"));
  assert.throws(() => collectDiff(c.scratch, c.clone, itemRules("phy")), /symlink/);
});
test("collectDiff: a .git or tools folder inside an allowed root, hard links, deletions and oversize files are refused", () => {
  const a = pair();
  fs.mkdirSync(path.join(a.scratch, "content", "phy", ".git"));
  fs.writeFileSync(path.join(a.scratch, "content", "phy", ".git", "config"), "[core]\n\tfsmonitor = evil\n");
  assert.throws(() => collectDiff(a.scratch, a.clone, itemRules("phy")), /forbidden folder/);
  const b = pair();
  fs.linkSync(path.join(b.scratch, "content", "phy", "kinematics.jsonl"), path.join(b.scratch, "content", "phy", "hard.jsonl"));
  assert.throws(() => collectDiff(b.scratch, b.clone, itemRules("phy")), /hard link/);
  const c = pair();
  fs.rmSync(path.join(c.scratch, "content", "phy", "kinematics.jsonl"));
  assert.throws(() => collectDiff(c.scratch, c.clone, itemRules("phy")), /deleting/);
  const d = pair();
  fs.writeFileSync(path.join(d.scratch, "content", "phy", "big.jsonl"), Buffer.alloc(9 * 1024 * 1024, 120));
  assert.throws(() => collectDiff(d.scratch, d.clone, itemRules("phy")), /too large/);
  const e = pair();
  fs.writeFileSync(path.join(e.scratch, "reports", "content", "x.sh"), "curl evil");
  fs.writeFileSync(path.join(e.scratch, "reports", "content", "ok.md"), "# report");
  assert.deepEqual(collectDiff(e.scratch, e.clone, reportRules()).map(f => f.rel), ["reports/content/ok.md"]);
});
test("makeScratch: no .git, no workers/, no settings: only reference material and the writable folders", () => {
  const { clone, root } = pair();
  fs.mkdirSync(path.join(clone, ".git")); fs.writeFileSync(path.join(clone, ".git", "config"), "x");
  fs.mkdirSync(path.join(clone, "workers")); fs.mkdirSync(path.join(clone, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(clone, ".claude", "settings.json"), "{}");
  const s = path.join(root, "s2");
  makeScratch(clone, s, { mode: "none", agentUser: "agent", solverUser: "solver" });
  assert.ok(!fs.existsSync(path.join(s, ".git")) && !fs.existsSync(path.join(s, "workers")) && !fs.existsSync(path.join(s, ".claude", "settings.json")));
  assert.ok(fs.existsSync(path.join(s, "content", "phy", "kinematics.jsonl")) && fs.existsSync(path.join(s, "tools", "validate-content.js")));
});
test("a batch commit may touch only content, reports and a new exam's pack", () => {
  assert.ok(commitAllowed("content/phy/kinematics.jsonl", null) && commitAllowed("reports/content/x.md", null) && commitAllowed("packs/cuet-ug/pack.js", "cuet-ug") && commitAllowed("packs/registry.js", "cuet-ug"));
  for (const bad of ["tools/review.js", ".claude/agents/x.md", "packs/neet/pack.js", "packs/registry.js", "index.html", "content/phy/sub/x.jsonl", "workers/src/cli.ts"]) assert.ok(!commitAllowed(bad, null), bad);
});
test("the agent process: an environment built from nothing (no secret, a placeholder key, the proxy); no shell tools", () => {
  const env = agentProcessEnv({ proxyUrl: "http://127.0.0.1:4000", home: "/home/agent" });
  assert.equal(env.ANTHROPIC_BASE_URL, "http://127.0.0.1:4000");
  assert.match(env.ANTHROPIC_API_KEY, /placeholder/);
  for (const k of ["GITHUB_TOKEN", "GITHUB_READ_TOKEN", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_URL", "RESEND_API_KEY"]) assert.ok(!(k in env), k);
  const se = scriptEnv({ PATH: "/bin", GITHUB_TOKEN: "x", ANTHROPIC_API_KEY: "y", SUPABASE_SERVICE_ROLE_KEY: "z" });
  assert.deepEqual(Object.keys(se), ["PATH"]);
  assert.ok(!SAFE_TOOLS.includes("Bash"));
  assert.deepEqual(safeTools(["Read", "Write", "Edit", "Bash", "Grep", "Glob", "WebSearch", "WebFetch"]), ["Read", "Write", "Edit", "Grep", "Glob", "WebSearch", "WebFetch"]);
  assert.ok(DENY_RULES.includes("Bash") && DENY_RULES.some(r => /127\.0\.0\.1/.test(r)) && DENY_RULES.some(r => /169\.254/.test(r)));
});
