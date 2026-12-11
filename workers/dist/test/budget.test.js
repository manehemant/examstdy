// The daily cap: decisions, database reservations (concurrency, a crash), accounting.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decideStep, canStartBatch, remaining, BudgetGuard, budgetStopped } from "../src/budget.js";
import { withRun, agentStep, BudgetStop } from "../src/jobs/common.js";
import { FixtureDb } from "../src/db.js";
import { loadConfig } from "../src/config.js";
import { RunLog } from "../src/util.js";
const O = { capUsd: 10, headroomUsd: 0.75, stepMaxUsd: 3, minStepUsd: 0.25 };
test("decideStep: a step's cap is the smaller of STEP_MAX_USD and what is left minus headroom", () => {
    assert.deepEqual(decideStep({ ...O, spentUsd: 0 }), { start: true, maxBudgetUsd: 3, remainingUsd: 10, reason: "ok" });
    assert.equal(decideStep({ ...O, spentUsd: 8 }).maxBudgetUsd, 1.25);
    assert.equal(decideStep({ ...O, spentUsd: 8.9 }).maxBudgetUsd, 0.35);
    assert.equal(decideStep({ ...O, spentUsd: 10 }).start, false);
    assert.match(decideStep({ ...O, spentUsd: 12 }).reason, /daily cap reached/);
    assert.equal(decideStep({ ...O, spentUsd: 9.1 }).start, false);
    assert.equal(remaining(10, 12), 0);
    assert.equal(canStartBatch({ capUsd: 10, spentUsd: 6.5, minBatchUsd: 4 }).start, false);
    assert.equal(budgetStopped("error_max_budget_usd"), true);
});
test("reservations: concurrent jobs can't both squeeze under the cap", async () => {
    const db = new FixtureDb(null);
    const grants = await Promise.all([db.reserve(1, 4, 10), db.reserve(2, 4, 10), db.reserve(3, 4, 10)]);
    assert.equal(grants.filter(g => g !== null).length, 2, "4 + 4 fit under 10; the third 4 doesn't");
    assert.equal(await db.spend(), 8, "open reservations count at their maximum");
    await db.settle(grants[0], 1.2);
    assert.equal(await db.spend(), 5.2, "settled to the actual cost");
    await db.settle(grants[0], 0);
    assert.equal(await db.spend(), 5.2, "settled once");
});
function fakeClaude(costs, subtype = "success", throwAt = -1) {
    const steps = [];
    return { steps, async run(s) {
            steps.push(s);
            if (steps.length - 1 === throwAt)
                throw new Error("the Claude Code process crashed");
            return { ok: subtype === "success", subtype, text: "", structured: null, costUsd: costs.shift() ?? 0, tokens: { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 }, turns: 1, errors: [], denials: 0 };
        } };
}
const deps = (db, claude, env = {}, dryRun = false) => ({
    cfg: loadConfig({ DAILY_BUDGET_USD: "10", NIGHTLY_WAIT_MIN: "0", ...env }), db, claude, log: new RunLog("t", true), dryRun, now: () => new Date(),
    makeGit: () => { throw new Error("no git"); }, mail: { send: async () => ({}) },
});
const step = { label: "a", agent: null, prompt: "p", cwd: "/", repoDir: "/", tools: [] };
test("withRun + agentStep: each step reserves its max first, settles to cost; the run's cost goes to agent_runs and one cost_entries row", async () => {
    const db = new FixtureDb(null);
    const claude = fakeClaude([1.5, 2]);
    const out = await withRun("digest", deps(db, claude), async (ctx) => {
        await agentStep(ctx, step);
        assert.equal(db.data.agent_reservations.length, 1);
        assert.equal(db.data.agent_reservations[0].max_usd, 3);
        assert.equal(db.data.agent_reservations[0].cost_usd, 1.5);
        await agentStep(ctx, { ...step, label: "b" });
        return { status: "ok", summary: "two steps" };
    });
    assert.equal(out.costUsd, 3.5);
    assert.equal(db.data.agent_runs[0].cost_usd, 3.5);
    assert.equal(claude.steps[0].maxBudgetUsd, 3);
    assert.equal(claude.steps[0].model, "claude-opus-5-5");
    assert.equal(claude.steps[0].runAs, "agent");
    assert.equal(await db.spend(), 3.5);
    assert.equal(db.data.cost_entries[0].amount_inr, 3.5 * 88);
});
test("a crashed step leaves its reservation counted at the maximum", async () => {
    const db = new FixtureDb(null);
    const out = await withRun("digest", deps(db, fakeClaude([], "success", 0)), async (ctx) => { await agentStep(ctx, step); return { status: "ok", summary: "" }; });
    assert.equal(out.status, "failed");
    assert.equal(db.data.agent_reservations[0].cost_usd, null);
    assert.equal(await db.spend(), 3, "the unsettled reservation still counts");
});
test("the cap counts every job: a second job stops when the database refuses the reservation", async () => {
    const db = new FixtureDb(null);
    await db.reserve(null, 3, 10); // another job's step still running
    await db.settle((await db.reserve(null, 2, 10)), 1.5);
    const claude = fakeClaude([2, 2, 2, 2]);
    const out = await withRun("digest", deps(db, claude, { DAILY_BUDGET_USD: "5" }), async (ctx) => {
        for (let i = 0; i < 4; i++)
            await agentStep(ctx, { ...step, label: "s" + i });
        return { status: "ok", summary: "" };
    });
    assert.equal(out.status, "budget");
    assert.equal(claude.steps.length, 0, "4.5 of 5 reserved or spent: less than the headroom left, nothing starts");
});
test("a step that hits its maxBudgetUsd aborts the run's work (BudgetStop), the spend recorded", async () => {
    const db = new FixtureDb(null);
    let caught = null;
    await withRun("digest", deps(db, fakeClaude([3], "error_max_budget_usd")), async (ctx) => {
        try {
            await agentStep(ctx, step);
        }
        catch (e) {
            caught = e;
            throw e;
        }
        return { status: "ok", summary: "" };
    });
    assert.ok(caught instanceof BudgetStop);
    assert.equal(db.data.agent_runs[0].status, "budget");
    assert.equal(await db.spend(), 3);
});
test("dry runs: with real Claude they reserve in the database (they cost money); with the mock, in memory only", async () => {
    const db = new FixtureDb(null);
    await withRun("digest", deps(db, fakeClaude([2]), {}, true), async (ctx) => { await agentStep(ctx, step); return { status: "ok", summary: "" }; });
    assert.equal(await db.spend(), 2, "real Claude, dry run: counted");
    const db2 = new FixtureDb(null);
    await withRun("digest", deps(db2, fakeClaude([2]), { MOCK_CLAUDE: "1" }, true), async (ctx) => { await agentStep(ctx, step); return { status: "ok", summary: "" }; });
    assert.equal(await db2.spend(), 0, "mock, dry run: not counted");
});
test("prioritise and build never overlap (the nightly lease); build skips when prioritise holds it past the wait", async () => {
    const db = new FixtureDb(null);
    await db.tryLock("nightly", "prioritise-other", 600);
    const out = await withRun("build", deps(db, fakeClaude([])), async () => ({ status: "ok", summary: "ran" }));
    assert.equal(out.status, "skipped");
    assert.match(out.summary, /nightly/);
    await db.unlock("nightly", "prioritise-other");
    const out2 = await withRun("build", deps(db, fakeClaude([])), async () => ({ status: "ok", summary: "ran" }));
    assert.equal(out2.summary, "ran");
    assert.equal(db.data.agent_locks.length, 0, "released at the end");
});
test("BudgetGuard: a refused reservation stops the run", async () => {
    const g = new BudgetGuard(O, { spentToday: async () => 0, reserve: async () => null, settle: async () => undefined, save: async () => undefined });
    const d = await g.step();
    assert.equal(d.start, false);
    assert.match(d.reason, /refused/);
});
