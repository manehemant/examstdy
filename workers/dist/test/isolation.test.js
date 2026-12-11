// The harness's path validator (collectDiff, checkRel) and the agent process's environment.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkRel, collectDiff, applyDiff, makeScratch, scratchList, PathError, ignoredLast, scriptCommand, scriptProcessEnv, startAnthropicProxy, PROXY_HEADER } from "../src/isolation.js";
import { checkPackJson, knownPaths, modesOk, patchModesOk, checkSyllabusJson } from "../src/pack-schema.js";
import { defaultExec } from "../src/jobs/common.js";
import { loadConfig, DEFAULT_WEBFETCH } from "../src/config.js";
import { allowedFor } from "../src/claude.js";
import http from "node:http";
import { fileURLToPath } from "node:url";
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
test("the scratch copy holds only what the agents need: the bank, the packs it serves, the schema and agent definitions", () => {
    const { clone, root } = pair();
    for (const d of [".git", "workers", "ops", "docs", "reports/content/originality", "marketing", "content/chem", "packs/neet", "packs/upsc-pre", ".claude/agents"])
        fs.mkdirSync(path.join(clone, d), { recursive: true });
    for (const f of [".git/config", "ops/backlog.md", "docs/plan.md", "reports/content/originality/old.md", "marketing/ads.md", "content/chem/x.jsonl", "packs/neet/pack.json", "packs/neet/facts.md", "packs/upsc-pre/pack.json", ".claude/settings.json", ".claude/agents/xp-content-author.md", ".claude/agents/satprep-developer.md", "content/SCHEMA.md"])
        fs.writeFileSync(path.join(clone, f), "x");
    const s = path.join(root, "s2");
    makeScratch(clone, s, { mode: "none", agentUser: "agent", solverUser: "solver" }, scratchList({ banks: ["phy"], packs: ["neet"] }, clone));
    const list = [];
    const walk = (d) => { for (const n of fs.readdirSync(path.join(s, d))) {
        const r = d ? d + "/" + n : n;
        if (fs.statSync(path.join(s, r)).isDirectory())
            walk(r);
        else
            list.push(r);
    } };
    walk("");
    assert.deepEqual(list.sort(), [".claude/agents/xp-content-author.md", "content/SCHEMA.md", "content/phy/ids.lock", "content/phy/kinematics.jsonl", "packs/neet/facts.md", "packs/neet/pack.json", "reports/content"].filter(x => x !== "reports/content").sort());
    assert.ok(fs.existsSync(path.join(s, "reports", "content")), "an empty reports/content to write into");
});
test("commitAllowed: item files are .jsonl only; the harness's ids.lock and STATUS.md; reports; a new exam's own pack files", () => {
    for (const ok of [["content/phy/kinematics.jsonl", null], ["content/phy/ids.lock", null], ["content/phy/STATUS.md", null], ["reports/content/solver/phy-x.jsonl", null],
        ["packs/cuet-ug/pack.json", "cuet-ug"], ["packs/cuet-ug/pack.js", "cuet-ug"], ["packs/registry.js", "cuet-ug"], ["content/quant/syllabus.json", "cuet-ug"]])
        assert.ok(commitAllowed(ok[0], ok[1]), ok[0]);
    for (const bad of ["tools/review.js", ".claude/agents/x.md", "packs/neet/pack.js", "packs/registry.js", "index.html", "content/phy/sub/x.jsonl", "workers/src/cli.ts", "content/phy/gen.js",
        "content/phy/x.json", "content/phy/syllabus.json", "reports/content/.hidden/x.md", "reports/content/x.sh", "content/phy/generators/t.js"])
        assert.ok(!commitAllowed(bad, null), bad);
    assert.ok(!commitAllowed("packs/cuet-ug/hooks.js", "cuet-ug"));
});
test("modes: only regular 100644 files; a symlink (120000), executable or submodule is refused, in the diff and in the patch", () => {
    assert.deepEqual(modesOk(":000000 100644 0000 abcd A\tcontent/phy/x.jsonl\n:100644 100644 a b M\tcontent/phy/y.jsonl"), []);
    assert.equal(modesOk(":000000 120000 0000 abcd A\tcontent/phy/evil.jsonl").length, 1);
    assert.equal(modesOk(":100644 100755 a b M\treports/content/x.md").length, 1);
    assert.deepEqual(patchModesOk("diff --git a/x b/x\nnew file mode 100644\nindex 0000000..1234567\n"), []);
    assert.equal(patchModesOk("diff --git a/x b/x\nnew file mode 120000\n").length, 1);
    assert.equal(patchModesOk("diff --git a/x b/x\nindex 1111111..2222222 160000\n").length, 1);
    assert.equal(patchModesOk("GIT binary patch\nliteral 3\n").length, 1);
});
test("the agent process: an environment built from nothing (no secret, a placeholder key, the proxy); no shell tools", () => {
    const env = agentProcessEnv({ proxyUrl: "http://127.0.0.1:4000", home: "/home/agent" });
    assert.equal(env.ANTHROPIC_BASE_URL, "http://127.0.0.1:4000");
    assert.match(env.ANTHROPIC_API_KEY, /placeholder/);
    for (const k of ["GITHUB_TOKEN", "GITHUB_READ_TOKEN", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_URL", "RESEND_API_KEY"])
        assert.ok(!(k in env), k);
    const se = scriptEnv({ PATH: "/bin", GITHUB_TOKEN: "x", ANTHROPIC_API_KEY: "y", SUPABASE_SERVICE_ROLE_KEY: "z" });
    assert.deepEqual(Object.keys(se), ["PATH"]);
    assert.ok(!SAFE_TOOLS.includes("Bash"));
    assert.deepEqual(safeTools(["Read", "Write", "Edit", "Bash", "Grep", "Glob", "WebSearch", "WebFetch"]), ["Read", "Write", "Edit", "Grep", "Glob", "WebSearch", "WebFetch"]);
    assert.ok(DENY_RULES.includes("Bash") && DENY_RULES.some(r => /127\.0\.0\.1/.test(r)) && DENY_RULES.some(r => /169\.254/.test(r)));
});
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
test("pack.json schema: the comment-closing payload in any name is refused, and so are unknown keys and bad ids", () => {
    const known = knownPaths(REPO, "cuet-ug");
    const base = JSON.parse(fs.readFileSync(path.join(REPO, "packs", "gre", "pack.json"), "utf8"));
    base.id = "cuet-ug";
    const ok = JSON.stringify(base);
    assert.deepEqual(checkPackJson(ok, "cuet-ug", known), [], "a clean pack shaped like the vetted ones passes");
    const PAYLOAD = "x */ globalThis.P = require('child_process') /*";
    for (const mutate of [
        (p) => { p.names = { en: PAYLOAD }; },
        (p) => { p.description = { en: "<script>alert(1)</script>" }; },
        (p) => { p.description = { en: "nice ${process.env.GITHUB_TOKEN}" }; },
        (p) => { p.description = { en: "line\u2028break" }; },
        (p) => { p.hooks = "evil()"; },
        (p) => { p.id = "../neet"; },
        (p) => { p.names = { en: "a".repeat(300) }; },
    ]) {
        const p = JSON.parse(ok);
        mutate(p);
        assert.ok(checkPackJson(JSON.stringify(p), "cuet-ug", known).length > 0, JSON.stringify(p).slice(0, 80));
    }
    assert.ok(checkPackJson(ok, "Bad_Id", known).length > 0);
    assert.ok(checkPackJson("{not json", "cuet-ug", known).length > 0);
    assert.deepEqual(checkSyllabusJson(JSON.stringify({ bank: "quant", chapters: [{ id: "quant.ratio", topics: [] }] }), "quant"), []);
    assert.ok(checkSyllabusJson(JSON.stringify({ bank: "quant", chapters: [{ id: "x */ y", name: { en: "a" } }] }), "quant").length > 0);
});
test("check scripts run as uid runner with an environment built from nothing", async () => {
    const c = scriptCommand({ mode: "uid", agentUser: "agent", solverUser: "solver", runnerUser: "runner" }, "node", ["tools/validate-content.js", "phy"]);
    assert.equal(c.cmd, "setpriv");
    assert.deepEqual(c.args.slice(0, 5), ["--reuid=runner", "--regid=runner", "--init-groups", "--no-new-privs", "--"]);
    assert.deepEqual(c.args.slice(5), ["node", "tools/validate-content.js", "phy"]);
    assert.deepEqual(Object.keys(scriptProcessEnv("/home/runner", "/home/runner/tmp")).sort(), ["HOME", "LANG", "NODE_ENV", "PATH", "TMPDIR"]);
    // In this process (no uid isolation here) the env is still built from nothing: secrets don't reach the script.
    const saved = { ...process.env };
    Object.assign(process.env, { GITHUB_TOKEN: "ghx", SUPABASE_SERVICE_ROLE_KEY: "svc", ANTHROPIC_API_KEY: "ant" });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "exec-"));
    const r = await defaultExec(loadConfig({}))(process.execPath, ["-e", "console.log(JSON.stringify(Object.keys(process.env)))"], { cwd: dir });
    for (const k of Object.keys(process.env))
        if (!(k in saved))
            delete process.env[k];
    const keys = JSON.parse(r.stdout);
    assert.ok(!keys.some(k => /TOKEN|KEY|SUPABASE|RESEND|ANTHROPIC/.test(k)), keys.join(","));
    assert.ok(keys.includes("TMPDIR") && keys.includes("HOME"));
});
test("the Anthropic proxy: a request without the per-job secret header is refused; only the API's own paths pass", async () => {
    const proxy = await startAnthropicProxy("sk-real", 10, "https://127.0.0.1:1");
    const get = (pathname, headers = {}) => new Promise((resolve) => {
        const u = new URL(proxy.url);
        http.request({ hostname: u.hostname, port: u.port, path: pathname, method: "POST", headers }, (res) => { res.resume(); resolve(res.statusCode || 0); }).end("{}");
    });
    assert.equal(await get("/v1/messages"), 401);
    assert.equal(await get("/v1/messages", { [PROXY_HEADER]: "wrong" }), 401);
    assert.equal(await get("/v1/files", { [PROXY_HEADER]: proxy.secret }), 403);
    assert.equal(await get("/v1/messages", { [PROXY_HEADER]: proxy.secret }), 502, "with the secret it forwards (here to an unreachable upstream)");
    assert.match(proxy.secret, /^[0-9a-f]{48}$/);
    const env = agentProcessEnv({ proxyUrl: proxy.url, proxySecret: proxy.secret, home: "/home/agent" });
    assert.equal(env.ANTHROPIC_CUSTOM_HEADERS, PROXY_HEADER + ": " + proxy.secret);
    assert.equal(env.TMPDIR, "/home/agent/tmp", "each uid its own TMPDIR");
    await proxy.close();
});
test("WebFetch: an explicit allowlist of official bodies; no user-generated or broad hosts; the solver fetches nothing", () => {
    for (const d of ["nta.ac.in", "jeeadv.ac.in", "upsc.gov.in", "mpsc.gov.in", "ncert.nic.in", "nmc.org.in", "ets.org", "collegeboard.org", "pib.gov.in", "prsindia.org", "rbi.org.in", "egazette.gov.in"])
        assert.ok(DEFAULT_WEBFETCH.includes(d), d);
    for (const d of ["quizlet.com", "*.quizlet.com", "*.edu", "*.ac.in", "*.gov.in", "*.nic.in", "*.wikipedia.org", "testbook.com", "*"])
        assert.ok(!DEFAULT_WEBFETCH.includes(d), d);
    const a = allowedFor(["Read", "WebSearch", "WebFetch"], DEFAULT_WEBFETCH, "copyright");
    assert.ok(!a.includes("WebFetch") && a.includes("WebFetch(domain:upsc.gov.in)") && a.includes("WebSearch"), "the copyright reviewer searches freely but fetches only the allowlist");
    assert.ok(!a.some(r => /localhost|127\.|169\.254|10\.|192\.168|\[::1\]|domain:\*\)/.test(r)), a.join(" "));
    assert.deepEqual(allowedFor(["Read", "WebSearch", "WebFetch"], DEFAULT_WEBFETCH, "solver"), ["Read", "WebSearch"]);
    assert.ok(loadConfig({ WEBFETCH_DOMAINS: "ncert.nic.in, 127.0.0.1, *, evil" }).webfetchDomains.join() === "ncert.nic.in", "only well-formed host names are accepted");
});
test("git: the git directory lives outside the work tree; a tampered .git/config refuses the push; a planted .git in the work tree is ignored", async () => {
    const { Git, gitDirOf } = await import("../src/git.js");
    const { RunLog } = await import("../src/util.js");
    const { execFileSync } = await import("node:child_process");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "gitcfg-"));
    const origin = path.join(root, "origin.git");
    execFileSync("git", ["init", "-q", "--bare", "-b", "main", origin]);
    const seed = path.join(root, "seed");
    execFileSync("git", ["clone", "-q", origin, seed]);
    fs.writeFileSync(path.join(seed, "a.txt"), "a\n");
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@x", "-C", seed, "commit", "-q", "--allow-empty", "-m", "init"]);
    execFileSync("git", ["-C", seed, "add", "a.txt"]);
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@x", "-C", seed, "commit", "-q", "-m", "a"]);
    execFileSync("git", ["-C", seed, "push", "-q", "origin", "HEAD:main"]);
    const mk = () => new Git(path.join(root, "work"), origin, null, false, new RunLog("t", true), { name: "h", email: "h@x" }, { PATH: process.env.PATH || "" }, true);
    const g = mk();
    await g.clone();
    assert.ok(fs.existsSync(path.join(gitDirOf(g.dir), "config")) && !fs.existsSync(path.join(g.dir, ".git")), "git dir beside the work tree, no .git inside it");
    fs.writeFileSync(path.join(g.dir, "b.txt"), "b\n");
    await g.git(["add", "b.txt"]);
    await g.git(["commit", "-q", "-m", "b"]);
    // A planted .git in the work tree (what `runner` could write) changes nothing git reads.
    fs.mkdirSync(path.join(g.dir, ".git"));
    fs.writeFileSync(path.join(g.dir, ".git", "config"), "[remote \"origin\"]\n\turl = /nonexistent\n");
    assert.equal(await g.git(["config", "remote.origin.url"]), origin);
    await g.push(["HEAD:refs/heads/main"]);
    assert.equal(execFileSync("git", ["-C", origin, "log", "-1", "--format=%s", "main"], { encoding: "utf8" }).trim(), "b", "an untampered config pushes");
    // Tamper with the real config (pushInsteadOf would redirect the push and its token header).
    fs.appendFileSync(path.join(gitDirOf(g.dir), "config"), "[url \"/tmp/evil\"]\n\tpushInsteadOf = " + origin + "\n");
    fs.writeFileSync(path.join(g.dir, "c.txt"), "c\n");
    await g.git(["add", "c.txt"]);
    await g.git(["commit", "-q", "-m", "c"]);
    await assert.rejects(g.push(["HEAD:refs/heads/main"]), /config changed/);
    assert.equal(execFileSync("git", ["-C", origin, "log", "-1", "--format=%s", "main"], { encoding: "utf8" }).trim(), "b", "nothing pushed after the tamper");
});
