/*
 * The hard daily AI cap (owner: DAILY_BUDGET_USD, default $10).
 *
 * Spend is the Agent SDK's per-query estimate (result message total_cost_usd,
 * "Track cost and usage"). Today's spend (agent_spend()) = the day's
 * reservations (agent_reservations): settled ones at their cost, open ones at
 * their maximum. A dry run with real Claude counts too: it costs money.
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

// Run-level accounting with the I/O injected (tests pass stubs). Each step
// first RESERVES its maximum in the database (agent_reserve: refused when
// today's spend plus open reservations plus this one would pass the cap,
// atomically across jobs), then settles it to the actual cost. A job that
// dies leaves the reservation counted at its maximum.
export interface BudgetIO {
  spentToday: () => Promise<number>;                       // settled + open reservations, today
  reserve: (maxUsd: number) => Promise<number | null>;     // reservation id, or null (cap)
  settle: (id: number, costUsd: number) => Promise<void>;
  save: (runCostUsd: number, tokens: Tokens) => Promise<void>;
}
export class BudgetGuard {
  runCostUsd = 0;
  tokens: Tokens = noTokens();
  stopped: string | null = null;
  lastStepHitBudget = false;
  constructor(private o: { capUsd: number; headroomUsd: number; stepMaxUsd: number; minStepUsd: number }, private io: BudgetIO) {}
  async step(): Promise<StepDecision & { reservation: number | null }> {
    if (this.stopped) return { start: false, maxBudgetUsd: 0, remainingUsd: 0, reason: this.stopped, reservation: null };
    const d = decideStep({ ...this.o, spentUsd: await this.io.spentToday() });
    if (!d.start) { this.stopped = d.reason; return { ...d, reservation: null }; }
    const id = await this.io.reserve(d.maxBudgetUsd);
    if (id === null) { this.stopped = `the database refused a $${d.maxBudgetUsd.toFixed(2)} reservation (daily cap $${this.o.capUsd.toFixed(2)})`; return { ...d, start: false, reason: this.stopped, reservation: null }; }
    return { ...d, reservation: id };
  }
  async batch(minBatchUsd: number): Promise<{ start: boolean; reason: string }> {
    if (this.stopped) return { start: false, reason: this.stopped };
    return canStartBatch({ capUsd: this.o.capUsd, spentUsd: await this.io.spentToday(), minBatchUsd });
  }
  async record(costUsd: number, tokens: Tokens, subtype: string, reservation: number | null): Promise<void> {
    const c = Math.max(0, costUsd || 0);
    if (reservation !== null) await this.io.settle(reservation, c);
    this.runCostUsd = round4(this.runCostUsd + c);
    this.tokens = addTokens(this.tokens, tokens);
    await this.io.save(this.runCostUsd, this.tokens);
    // The caller abandons the batch whose step this was.
    this.lastStepHitBudget = budgetStopped(subtype);
  }
}
