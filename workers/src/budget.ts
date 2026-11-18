/*
 * The hard daily AI cap (owner: DAILY_BUDGET_USD, default $10).
 *
 * Spend is the Agent SDK's per-query estimate (result message total_cost_usd,
 * "Track cost and usage"), saved on the run's agent_runs row after every agent
 * step, so every job sees the same figure: today's spend = the sum of today's
 * (India day) agent_runs.cost_usd (agent_spend()).
 *
 *   - before a job does any AI work, and before each new batch or step: if
 *     today's spend has reached the cap, start nothing (the run ends 'budget');
 *   - each agent step runs with maxBudgetUsd = the smaller of STEP_MAX_USD and
 *     what is left under the cap minus a headroom, because the SDK stops a
 *     query only after the response that crosses its cap ("Budget headroom"
 *     in "How the agent loop works"); a step that ends error_max_budget_usd
 *     aborts the run's unfinished batch (nothing half-done is pushed);
 *   - a step isn't started with less than MIN_STEP_USD left, a batch not with
 *     less than BUILD_MIN_ITEM_USD.
 * Pure functions here; budget-guard callers do the I/O.
 */

export interface StepDecision {
  start: boolean;
  maxBudgetUsd: number;   // pass to query() options.maxBudgetUsd
  remainingUsd: number;   // cap - spent
  reason: string;
}

const round4 = (x: number) => Math.round(x * 10000) / 10000;

export function remaining(capUsd: number, spentUsd: number): number {
  return round4(Math.max(0, capUsd - Math.max(0, spentUsd)));
}

export function capReached(capUsd: number, spentUsd: number): boolean {
  return spentUsd >= capUsd;
}

// Whether one agent step may start, and its own cap.
export function decideStep(o: { capUsd: number; spentUsd: number; headroomUsd: number; stepMaxUsd: number; minStepUsd: number }): StepDecision {
  const left = remaining(o.capUsd, o.spentUsd);
  if (capReached(o.capUsd, o.spentUsd)) return { start: false, maxBudgetUsd: 0, remainingUsd: 0, reason: `daily cap reached ($${o.spentUsd.toFixed(2)} of $${o.capUsd.toFixed(2)})` };
  const max = round4(Math.min(o.stepMaxUsd, left - o.headroomUsd));
  if (max < o.minStepUsd) return { start: false, maxBudgetUsd: 0, remainingUsd: left, reason: `only $${left.toFixed(2)} left under the cap (headroom $${o.headroomUsd.toFixed(2)})` };
  return { start: true, maxBudgetUsd: max, remainingUsd: left, reason: "ok" };
}

// Whether a whole batch may start (its steps then each pass decideStep).
export function canStartBatch(o: { capUsd: number; spentUsd: number; minBatchUsd: number }): { start: boolean; reason: string } {
  const left = remaining(o.capUsd, o.spentUsd);
  if (capReached(o.capUsd, o.spentUsd)) return { start: false, reason: `daily cap reached ($${o.spentUsd.toFixed(2)} of $${o.capUsd.toFixed(2)})` };
  if (left < o.minBatchUsd) return { start: false, reason: `$${left.toFixed(2)} left: a batch needs at least $${o.minBatchUsd.toFixed(2)}` };
  return { start: true, reason: "ok" };
}

// A step's result: did it hit its budget (the run's batch is abandoned)?
export function budgetStopped(subtype: string): boolean {
  return subtype === "error_max_budget_usd";
}

export interface Tokens { input: number; output: number; cacheRead: number; cacheWrite: number }
export const noTokens = (): Tokens => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
export function addTokens(a: Tokens, b: Tokens): Tokens {
  return { input: a.input + b.input, output: a.output + b.output, cacheRead: a.cacheRead + b.cacheRead, cacheWrite: a.cacheWrite + b.cacheWrite };
}

// Run-level accounting with the I/O injected (tests pass stubs).
export class BudgetGuard {
  runCostUsd = 0;
  tokens: Tokens = noTokens();
  stopped: string | null = null;
  constructor(
    private o: { capUsd: number; headroomUsd: number; stepMaxUsd: number; minStepUsd: number },
    private spentToday: () => Promise<number>,          // includes this run's saved cost
    private save: (costUsd: number, tokens: Tokens) => Promise<void>,
  ) {}
  async step(): Promise<StepDecision> {
    if (this.stopped) return { start: false, maxBudgetUsd: 0, remainingUsd: 0, reason: this.stopped };
    const d = decideStep({ ...this.o, spentUsd: await this.spentToday() });
    if (!d.start) this.stopped = d.reason;
    return d;
  }
  async batch(minBatchUsd: number): Promise<{ start: boolean; reason: string }> {
    if (this.stopped) return { start: false, reason: this.stopped };
    return canStartBatch({ capUsd: this.o.capUsd, spentUsd: await this.spentToday(), minBatchUsd });
  }
  async record(costUsd: number, tokens: Tokens, subtype: string): Promise<void> {
    this.runCostUsd = round4(this.runCostUsd + Math.max(0, costUsd || 0));
    this.tokens = addTokens(this.tokens, tokens);
    await this.save(this.runCostUsd, this.tokens);
    // The caller abandons the batch whose step this was; whether anything
    // else may start is decided afresh by step()/batch() against the cap.
    this.lastStepHitBudget = budgetStopped(subtype);
  }
  lastStepHitBudget = false;
}
