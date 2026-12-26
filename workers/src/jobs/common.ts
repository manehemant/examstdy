// What every job shares: its agent_runs row, the cap, agent steps, the cost ledger.
import type { Config, Job } from "../config.js";
import { scriptEnv } from "../config.js";
import type { Db, RunStatus } from "../db.js";
import type { ClaudeRunner, Step, StepResult } from "../claude.js";
import { BudgetGuard } from "../budget.js";
import type { GitApi } from "../git.js";
import { istDay, RunLog, run, type ExecResult } from "../util.js";
import { giveToRunner, scriptCommand, scriptProcessEnv, userTmp, type Isolation } from "../isolation.js";
import path from "node:path";
import os from "node:os";

export interface Mailer { send(m: { to: string; from: string; subject: string; text: string; html: string }): Promise<{ id?: string; skipped?: boolean }> }

export interface Deps {
  cfg: Config;
  db: Db;
  claude: ClaudeRunner;
  log: RunLog;
  dryRun: boolean;
  now: () => Date;
  makeGit: (dir: string) => GitApi;
  mail: Mailer;
  exec?: (cmd: string, args: string[], o: { cwd: string; timeoutMs?: number }) => Promise<ExecResult>;
  chmod?: (dir: string, mode: number) => void;
}
export interface Ctx extends Deps {
  job: Job;
  runId: number;
  budget: BudgetGuard;
  exec: (cmd: string, args: string[], o: { cwd: string; timeoutMs?: number }) => Promise<ExecResult>;
}
export interface Outcome { status: RunStatus; summary: string; data?: Record<string, unknown> }

// Thrown when the cap (or a step's own budget) stops the work: the run ends 'budget'.
export class BudgetStop extends Error { constructor(msg: string) { super(msg); this.name = "BudgetStop"; } }
export class SkipRun extends Error { constructor(msg: string) { super(msg); this.name = "SkipRun"; } }

// prioritise and build never overlap: both hold the "nightly" lease (build
// waits up to NIGHTLY_WAIT_MIN for prioritise), renewed while they run.
const NIGHTLY = new Set<Job>(["prioritise", "build"]);
const NIGHTLY_TTL_SEC = 30 * 60;

export async function withRun(job: Job, deps: Deps, fn: (ctx: Ctx) => Promise<Outcome>): Promise<Outcome & { runId: number; costUsd: number }> {
  const { db, cfg, log } = deps;
  const runId = await db.startRun(job, { budgetUsd: cfg.dailyBudgetUsd, model: job === "digest" || job === "publish" ? null : cfg.model, dryRun: deps.dryRun });
  // Mock steps cost nothing real: in a mock dry run they reserve in memory only.
  const local = deps.dryRun && cfg.mockClaude;
  const mem: { id: number; max: number; cost: number | null }[] = [];
  const memSpent = () => mem.reduce((t, r) => t + (r.cost ?? r.max), 0);
  const budget = new BudgetGuard(
    { capUsd: cfg.dailyBudgetUsd, headroomUsd: cfg.headroomUsd, stepMaxUsd: cfg.stepMaxUsd, minStepUsd: cfg.minStepUsd },
    {
      spentToday: async () => (await db.spend()) + memSpent(),
      reserve: async (max) => {
        if (!local) return db.reserve(runId, max, cfg.dailyBudgetUsd);
        if ((await db.spend()) + memSpent() + max > cfg.dailyBudgetUsd) return null;
        mem.push({ id: mem.length + 1, max, cost: null });
        return mem.length;
      },
      settle: async (id, cost) => { if (!local) return db.settle(id, cost); const r = mem.find(x => x.id === id); if (r) r.cost = cost; },
      save: (cost, t) => db.updateRun(runId, { cost_usd: cost, input_tokens: t.input, output_tokens: t.output, cache_read_tokens: t.cacheRead, cache_write_tokens: t.cacheWrite }),
    },
  );
  const exec = deps.exec || defaultExec(cfg);
  const ctx: Ctx = { ...deps, job, runId, budget, exec };
  let out: Outcome;
  const holder = `${job}-${runId}-${process.pid}`;
  let beat: NodeJS.Timeout | null = null;
  try {
    if (NIGHTLY.has(job)) {
      const until = Date.now() + (job === "build" ? cfg.nightlyWaitMin * 60e3 : 0);
      let got = await db.tryLock("nightly", holder, NIGHTLY_TTL_SEC);
      while (!got && Date.now() < until) { await new Promise(r => setTimeout(r, 30e3)); got = await db.tryLock("nightly", holder, NIGHTLY_TTL_SEC); }
      if (!got) throw new SkipRun("another nightly job (prioritise or build) holds the lease");
      beat = setInterval(() => { db.tryLock("nightly", holder, NIGHTLY_TTL_SEC).catch(() => undefined); }, 5 * 60e3);
    }
    out = await fn(ctx);
  } catch (e) {
    const err = e as Error;
    out = err instanceof SkipRun ? { status: "skipped", summary: err.message } : err instanceof BudgetStop ? { status: "budget", summary: "Stopped by the daily cap: " + err.message } : { status: "failed", summary: "Failed: " + String(err.message || err).slice(0, 1500) };
    if (out.status !== "skipped") log.error(out.summary);
  } finally {
    if (beat) clearInterval(beat);
    if (NIGHTLY.has(job)) await db.unlock("nightly", holder).catch(() => undefined);
    if (deps.claude.close) await deps.claude.close().catch(() => undefined);
  }
  const summary = out.summary.slice(0, 4000);
  await db.updateRun(runId, { status: out.status, finished_at: deps.now().toISOString(), summary });
  // The day's AI spend as one cost-ledger row (the Money tab).
  if (budget.runCostUsd > 0) {
    try { await db.syncCost(istDay(deps.now()), cfg.usdInr); } catch (e) { log.warn("cost ledger: " + (e as Error).message); }
  }
  log.info(`${job} ${out.status}: ${summary.split("\n")[0]} (AI $${budget.runCostUsd.toFixed(2)})`);
  return { ...out, runId, costUsd: budget.runCostUsd };
}

// One agent step under the cap.
export async function agentStep(ctx: Ctx, s: Omit<Step, "maxBudgetUsd" | "model" | "maxTurns" | "timeoutMs" | "runAs"> & { maxTurns?: number; runAs?: Step["runAs"] }): Promise<StepResult> {
  const d = await ctx.budget.step();
  if (!d.start) throw new BudgetStop(d.reason);
  ctx.log.info(`step ${s.label}${s.agent ? " (" + s.agent + ")" : ""}: reserved $${d.maxBudgetUsd.toFixed(2)} of $${d.remainingUsd.toFixed(2)} left today`);
  // If run() throws, the reservation stays open and counts at its maximum.
  const r = await ctx.claude.run({ ...s, runAs: s.runAs || "agent", maxBudgetUsd: d.maxBudgetUsd, model: ctx.cfg.model, maxTurns: s.maxTurns || ctx.cfg.maxTurns, timeoutMs: ctx.cfg.stepTimeoutMs });
  await ctx.budget.record(r.costUsd, r.tokens, r.subtype, d.reservation);
  ctx.log.info(`step ${s.label}: ${r.subtype}, $${r.costUsd.toFixed(3)}, ${r.turns} turns${r.denials ? ", " + r.denials + " tool call(s) denied" : ""}${r.errors.length ? ", " + r.errors.join("; ").slice(0, 300) : ""}`);
  if (ctx.budget.lastStepHitBudget) throw new BudgetStop(`step ${s.label} reached its budget ($${d.maxBudgetUsd.toFixed(2)})`);
  return r;
}

export const isoOf = (cfg: Config): Isolation => ({ mode: cfg.isolation, agentUser: cfg.agentUser, solverUser: cfg.solverUser, runnerUser: cfg.runnerUser });
// Check scripts run as uid `runner` (uid isolation) with an environment built
// from nothing; the clone is handed to `runner` first so its tools can write it.
export function defaultExec(cfg: Config) {
  const iso = isoOf(cfg);
  return (cmd: string, args: string[], o: { cwd: string; timeoutMs?: number }) => {
    const home = iso.mode === "uid" ? "/home/" + (iso.runnerUser || "runner") : path.join(os.tmpdir(), "examstdy-runner");
    const tmp = userTmp(home, iso.runnerUser || "runner", iso);
    const repoRoot = o.cwd;
    giveToRunner(repoRoot, iso);
    // "node" is this Node binary by its full path (the script's PATH is minimal).
    const c = scriptCommand(iso, cmd === "node" ? process.execPath : cmd, args);
    return run(c.cmd, c.args, { cwd: o.cwd, env: scriptProcessEnv(home, tmp), timeoutMs: o.timeoutMs });
  };
}
void scriptEnv;

// A check script in the clone, as `runner`, with no secret in its environment.
export async function check(ctx: Ctx, cwd: string, args: string[], timeoutMs = 20 * 60 * 1000): Promise<{ ok: boolean; out: string }> {
  const r = await ctx.exec("node", args, { cwd, timeoutMs });
  const out = (r.stdout + (r.stderr ? "\n" + r.stderr : "")).trim();
  ctx.log.info(`check node ${args.join(" ")}: ${r.code === 0 ? "ok" : "FAILED (" + r.code + ")"}`);
  return { ok: r.code === 0, out };
}

// "<<<NAME ... NAME>>>": a JSON block in a prompt (the mock runner reads it; agents see plain JSON).
export const block = (name: string, data: unknown) => `<<<${name}\n${JSON.stringify(data, null, 1)}\n${name}>>>`;
export function readBlock<T>(prompt: string, name: string): T | null {
  const m = new RegExp("<<<" + name + "\\n([\\s\\S]*?)\\n" + name + ">>>").exec(prompt);
  return m ? (JSON.parse(m[1]) as T) : null;
}
