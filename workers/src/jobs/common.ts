// What every job shares: its agent_runs row, the cap, agent steps, the cost ledger.
import type { Config, Job } from "../config.js";
import { agentEnv } from "../config.js";
import type { Db, RunStatus } from "../db.js";
import type { ClaudeRunner, Step, StepResult } from "../claude.js";
import { BudgetGuard } from "../budget.js";
import type { GitApi } from "../git.js";
import { istDay, RunLog, run, type ExecResult } from "../util.js";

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

export async function withRun(job: Job, deps: Deps, fn: (ctx: Ctx) => Promise<Outcome>): Promise<Outcome & { runId: number; costUsd: number }> {
  const { db, cfg, log } = deps;
  const runId = await db.startRun(job, { budgetUsd: cfg.dailyBudgetUsd, model: job === "digest" || job === "publish" ? null : cfg.model, dryRun: deps.dryRun });
  const budget = new BudgetGuard(
    { capUsd: cfg.dailyBudgetUsd, headroomUsd: cfg.headroomUsd, stepMaxUsd: cfg.stepMaxUsd, minStepUsd: cfg.minStepUsd },
    () => db.spend(),
    (cost, t) => db.updateRun(runId, { cost_usd: cost, input_tokens: t.input, output_tokens: t.output, cache_read_tokens: t.cacheRead, cache_write_tokens: t.cacheWrite }),
  );
  const exec = deps.exec || ((cmd: string, args: string[], o: { cwd: string; timeoutMs?: number }) => run(cmd, args, { cwd: o.cwd, env: agentEnv(false), timeoutMs: o.timeoutMs }));
  const ctx: Ctx = { ...deps, job, runId, budget, exec };
  let out: Outcome;
  try {
    out = await fn(ctx);
  } catch (e) {
    const err = e as Error;
    out = err instanceof BudgetStop ? { status: "budget", summary: "Stopped by the daily cap: " + err.message } : { status: "failed", summary: "Failed: " + String(err.message || err).slice(0, 1500) };
    log.error(out.summary);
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
export async function agentStep(ctx: Ctx, s: Omit<Step, "maxBudgetUsd" | "model" | "env" | "maxTurns" | "timeoutMs"> & { maxTurns?: number }): Promise<StepResult> {
  const d = await ctx.budget.step();
  if (!d.start) throw new BudgetStop(d.reason);
  ctx.log.info(`step ${s.label}${s.agent ? " (" + s.agent + ")" : ""}: up to $${d.maxBudgetUsd.toFixed(2)} of $${d.remainingUsd.toFixed(2)} left today`);
  const r = await ctx.claude.run({ ...s, maxBudgetUsd: d.maxBudgetUsd, model: ctx.cfg.model, env: agentEnv(true), maxTurns: s.maxTurns || ctx.cfg.maxTurns, timeoutMs: ctx.cfg.stepTimeoutMs });
  await ctx.budget.record(r.costUsd, r.tokens, r.subtype);
  ctx.log.info(`step ${s.label}: ${r.subtype}, $${r.costUsd.toFixed(3)}, ${r.turns} turns${r.denials ? ", " + r.denials + " tool call(s) denied" : ""}${r.errors.length ? ", " + r.errors.join("; ").slice(0, 300) : ""}`);
  if (ctx.budget.lastStepHitBudget) throw new BudgetStop(`step ${s.label} reached its budget ($${d.maxBudgetUsd.toFixed(2)})`);
  return r;
}

// A check script in the clone (secrets left out of its environment).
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
