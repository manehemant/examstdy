// The daily cap: when a step or batch may start, each step's own cap, accounting.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decideStep, canStartBatch, remaining, BudgetGuard, budgetStopped } from "../src/budget.js";
import { withRun, agentStep, BudgetStop } from "../src/jobs/common.js";
import { FixtureDb } from "../src/db.js";
import { loadConfig } from "../src/config.js";
import { RunLog } from "../src/util.js";
import type { ClaudeRunner, Step, StepResult } from "../src/claude.js";

const O = { capUsd: 10, headroomUsd: 0.75, stepMaxUsd: 3, minStepUsd: 0.25 };

test("decideStep: a step's cap is the smaller of STEP_MAX_USD and what is left minus headroom", () => {
  assert.deepEqual(decideStep({ ...O, spentUsd: 0 }), { start: true, maxBudgetUsd: 3, remainingUsd: 10, reason: "ok" });
  assert.equal(decideStep({ ...O, spentUsd: 8 }).maxBudgetUsd, 1.25);
  assert.equal(decideStep({ ...O, spentUsd: 8.9 }).start, true);
  assert.equal(decideStep({ ...O, spentUsd: 8.9 }).maxBudgetUsd, 0.35);
});
test("decideStep: nothing starts at or over the cap, or with less than MIN_STEP_USD after headroom", () => {
  assert.equal(decideStep({ ...O, spentUsd: 10 }).start, false);
  assert.match(decideStep({ ...O, spentUsd: 12 }).reason, /daily cap reached/);
  assert.equal(decideStep({ ...O, spentUsd: 9.1 }).start, false);
  assert.match(decideStep({ ...O, spentUsd: 9.1 }).reason, /left under the cap/);
  assert.equal(remaining(10, 12), 0);
});
test("canStartBatch: needs BUILD_MIN_ITEM_USD left", () => {
  assert.equal(canStartBatch({ capUsd: 10, spentUsd: 5, minBatchUsd: 4 }).start, true);
  assert.equal(canStartBatch({ capUsd: 10, spentUsd: 6.5, minBatchUsd: 4 }).start, false);
  assert.equal(canStartBatch({ capUsd: 10, spentUsd: 10, minBatchUsd: 0 }).start, false);
  assert.equal(budgetStopped("error_max_budget_usd"), true);
  assert.equal(budgetStopped("success"), false);
});
test("BudgetGuard: records cost and tokens after each step and re-reads today's spend", async () => {
  let spent = 9;
  const saved: number[] = [];
  const g = new BudgetGuard(O, async () => spent, async (c) => { saved.push(c); spent = 9 + c; });
  const d1 = await g.step();
  assert.equal(d1.start, true);
  assert.equal(d1.maxBudgetUsd, 0.25);
  await g.record(0.2, { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 }, "success");
  assert.deepEqual(saved, [0.2]);
  const d2 = await g.step();
  assert.equal(d2.start, false, "9.2 spent: 0.05 left after headroom");
  assert.equal((await g.step()).start, false, "stays stopped");
  assert.equal(g.tokens.input, 10);
});

function fakeClaude(costs: number[], subtype = "success"): ClaudeRunner & { steps: Step[] } {
  const steps: Step[] = [];
  return { steps, async run(s: Step): Promise<StepResult> { steps.push(s); return { ok: subtype === "success", subtype, text: "", structured: null, costUsd: costs.shift() ?? 0, tokens: { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 }, turns: 1, errors: [], denials: 0 }; } };
}
const deps = (db: FixtureDb, claude: ClaudeRunner, env: Record<string, string> = {}) => ({
  cfg: loadConfig({ DAILY_BUDGET_USD: "10", ...env }), db, claude, log: new RunLog("t", true), dryRun: false, now: () => new Date(),
  makeGit: () => { throw new Error("no git"); }, mail: { send: async () => ({}) },
});

test("withRun + agentStep: the run's cost goes to agent_runs and to one cost_entries row for the day", async () => {
  const db = new FixtureDb(null);
  const claude = fakeClaude([1.5, 2]);
  const out = await withRun("build", deps(db, claude), async (ctx) => {
    await agentStep(ctx, { label: "a", agent: null, prompt: "p", cwd: "/", repoDir: "/", inRepo: false, tools: [] });
    await agentStep(ctx, { label: "b", agent: null, prompt: "p", cwd: "/", repoDir: "/", inRepo: false, tools: [] });
    return { status: "ok", summary: "two steps" };
  });
  assert.equal(out.status, "ok");
  assert.equal(out.costUsd, 3.5);
  const run = db.data.agent_runs[0];
  assert.equal(run.cost_usd, 3.5);
  assert.equal(run.status, "ok");
  assert.equal(run.budget_usd, 10);
  assert.equal(claude.steps[0].maxBudgetUsd, 3);
  assert.equal(claude.steps[0].model, "claude-opus-5-5");
  assert.equal(db.data.cost_entries.length, 1);
  assert.equal(db.data.cost_entries[0].amount_inr, 3.5 * 88);
  assert.equal(db.data.cost_entries[0].source, "Anthropic (content agents)");
});
test("the cap counts every job's runs today: a second job stops at the cap (status budget)", async () => {
  const db = new FixtureDb(null);
  await withRun("prioritise", deps(db, fakeClaude([3])), async (ctx) => { await agentStep(ctx, { label: "a", agent: null, prompt: "", cwd: "/", repoDir: "/", inRepo: false, tools: [] }); return { status: "ok", summary: "" }; });
  const claude = fakeClaude([2, 2, 2, 2]);
  const out = await withRun("build", deps(db, claude, { DAILY_BUDGET_USD: "5" }), async (ctx) => {
    for (let i = 0; i < 4; i++) await agentStep(ctx, { label: "s" + i, agent: null, prompt: "", cwd: "/", repoDir: "/", inRepo: false, tools: [] });
    return { status: "ok", summary: "" };
  });
  assert.equal(out.status, "budget");
  assert.equal(claude.steps.length, 1, "spent 3 of 5: one step at most 1.25, then 5 reached");
  assert.equal(claude.steps[0].maxBudgetUsd, 1.25);
  assert.equal(await db.spend(), 5);
});
test("a step that hits its maxBudgetUsd aborts the run's work (BudgetStop)", async () => {
  const db = new FixtureDb(null);
  let caught: unknown = null;
  await withRun("build", deps(db, fakeClaude([3], "error_max_budget_usd")), async (ctx) => {
    try { await agentStep(ctx, { label: "author", agent: null, prompt: "", cwd: "/", repoDir: "/", inRepo: false, tools: [] }); } catch (e) { caught = e; throw e; }
    return { status: "ok", summary: "" };
  });
  assert.ok(caught instanceof BudgetStop);
  assert.equal(db.data.agent_runs[0].status, "budget");
  assert.equal(db.data.agent_runs[0].cost_usd, 3, "the spend is still recorded");
});
test("dry runs don't count toward the cap", async () => {
  const db = new FixtureDb(null);
  const d = { ...deps(db, fakeClaude([4])), dryRun: true };
  await withRun("build", d, async (ctx) => { await agentStep(ctx, { label: "a", agent: null, prompt: "", cwd: "/", repoDir: "/", inRepo: false, tools: [] }); return { status: "ok", summary: "" }; });
  assert.equal(await db.spend(), 0);
});
