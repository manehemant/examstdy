#!/usr/bin/env node
/*
 * node dist/src/cli.js <prioritise|build|digest|publish|pyq> [--dry-run]
 *
 *   --dry-run      reads (Supabase or FIXTURE) and works in a local clone, but
 *                  pushes nothing, sends no email and writes nothing to
 *                  Supabase (each write is logged as "would ...")
 *   MOCK_CLAUDE=1  no Anthropic calls (mock-claude.ts)
 *   FIXTURE=<file> a local JSON database instead of Supabase (tests)
 * Exit code: 0 ok or skipped, 2 stopped by the cap, 1 failed.
 */
import fs from "node:fs";
import { loadConfig, JOBS, scriptEnv } from "./config.js";
import { RestDb, FixtureDb, DryRunDb } from "./db.js";
import { SdkClaude } from "./claude.js";
import { MockClaude } from "./mock-claude.js";
import { Git } from "./git.js";
import { RunLog } from "./util.js";
import { prioritise } from "./jobs/prioritise.js";
import { build } from "./jobs/build.js";
import { digest, resendMailer } from "./jobs/digest.js";
import { publish } from "./jobs/publish.js";
import { pyq } from "./jobs/pyq.js";
export function makeDeps(job, dryRun, env = process.env, quiet = false) {
    const cfg = loadConfig(env);
    const log = new RunLog(job, quiet);
    let db;
    if (cfg.fixture)
        db = new FixtureDb(cfg.fixture);
    else {
        if (!cfg.supabaseUrl || !cfg.supabaseKey)
            throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (or FIXTURE for a local database)");
        db = new RestDb(cfg.supabaseUrl, cfg.supabaseKey);
    }
    // Real Claude in a dry run still spends: its reservations go to the real database.
    if (dryRun && !cfg.fixture)
        db = new DryRunDb(db, log, !cfg.mockClaude);
    let claude;
    if (cfg.mockClaude)
        claude = new MockClaude();
    else {
        if ((job === "prioritise" || job === "build" || job === "pyq") && !cfg.anthropicKey)
            throw new Error("ANTHROPIC_API_KEY is required (or MOCK_CLAUDE=1)");
        claude = new SdkClaude({ anthropicKey: cfg.anthropicKey || "", iso: { mode: cfg.isolation, agentUser: cfg.agentUser, solverUser: cfg.solverUser, runnerUser: cfg.runnerUser }, webfetchDomains: cfg.webfetchDomains });
    }
    fs.mkdirSync(cfg.workDir, { recursive: true });
    const env2 = scriptEnv(env);
    // Only publish may write to GitHub; prioritise and build clone read-only; digest needs no repo.
    const token = job === "publish" ? cfg.githubToken : job === "digest" ? null : cfg.githubReadToken;
    return {
        cfg, db, claude, log, dryRun, now: () => new Date(),
        makeGit: (dir) => new Git(dir, cfg.repoUrl, token, dryRun, log, { name: cfg.gitName, email: cfg.gitEmail }, env2, job === "publish"),
        mail: resendMailer(cfg.resendKey),
    };
}
export const JOB_FNS = { prioritise, build, digest, publish, pyq };
async function main() {
    const args = process.argv.slice(2);
    const job = args.find(a => !a.startsWith("-"));
    if (!job || !JOBS.includes(job)) {
        console.error("usage: node dist/src/cli.js <" + JOBS.join("|") + "> [--dry-run]");
        process.exit(64);
    }
    const dryRun = args.includes("--dry-run");
    const deps = makeDeps(job, dryRun);
    const out = await JOB_FNS[job](deps);
    process.exit(out.status === "failed" ? 1 : out.status === "budget" ? 2 : 0);
}
if (process.argv[1] && /cli\.js$/.test(process.argv[1]))
    main().catch(e => { console.error("fatal: " + (e && e.message ? e.message : e)); process.exit(1); });
