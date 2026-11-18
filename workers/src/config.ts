/*
 * Settings from the environment (workers/render.yaml declares them). Secrets
 * (ANTHROPIC_API_KEY, GITHUB_TOKEN, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY)
 * are read here and nowhere else, and are never passed to an agent: the agent
 * subprocess gets agentEnv(), which leaves them out (except the Anthropic key
 * the Claude Code process itself needs).
 */

export type Job = "prioritise" | "build" | "digest" | "publish";
export const JOBS: Job[] = ["prioritise", "build", "digest", "publish"];

export interface Config {
  model: string;                 // CONTENT_MODEL, every agent (owner: claude-opus-5-5)
  dailyBudgetUsd: number;        // DAILY_BUDGET_USD: no new work once today's spend reaches it
  headroomUsd: number;           // BUDGET_HEADROOM_USD: kept back from each step's maxBudgetUsd
  stepMaxUsd: number;            // STEP_MAX_USD: one agent step's own cap
  minStepUsd: number;            // MIN_STEP_USD: don't start a step with less than this left
  buildMinItemUsd: number;       // BUILD_MIN_ITEM_USD: don't start a batch with less than this left
  usdInr: number;                // USD_INR: rupees per dollar for the cost ledger (cost_entries is in INR)
  digestTo: string;              // DIGEST_TO
  digestFrom: string;            // DIGEST_FROM (a Resend-verified sender on examstdy.com)
  digestSendEmpty: boolean;      // DIGEST_SEND_EMPTY: "nothing to approve" note instead of skipping
  repo: string;                  // REPO owner/name
  repoUrl: string;               // REPO_URL (default https://github.com/<REPO>.git; tests: a local path)
  integrationBranch: string;     // INTEGRATION_BRANCH (phase-4c)
  deployBranch: string;          // DEPLOY_BRANCH (production)
  siteUrl: string;               // SITE_URL
  workDir: string;               // WORK_DIR: clones and scratch
  batchSize: number;             // BATCH_SIZE: items an author writes per chapter batch
  targetPerChapter: number;      // TARGET_PER_CHAPTER: approved items a chapter should have
  maxBatchesPerNight: number;    // MAX_BATCHES_PER_NIGHT
  maxFixRounds: number;          // fix rounds before failing items are left out (owner: 2)
  triageMax: number;             // TRIAGE_MAX: exam requests checked per night
  topN: number;                  // TOP_N priorities written per night
  maxTurns: number;              // MAX_TURNS per agent step
  stepTimeoutMs: number;         // STEP_TIMEOUT_MS: wall clock per agent step
  lockTtlSec: number;            // PUBLISH_LOCK_TTL_SEC
  mockClaude: boolean;           // MOCK_CLAUDE=1: no Anthropic calls (tests)
  fixture: string | null;        // FIXTURE: a local JSON database instead of Supabase (tests, dry runs)
  supabaseUrl: string | null;
  supabaseKey: string | null;
  githubToken: string | null;
  resendKey: string | null;
  anthropicKey: string | null;
  brandJs: string | null;        // BRAND_JS: path of supabase/functions/_shared/brand.js
  gitName: string;
  gitEmail: string;
}

const num = (v: string | undefined, d: number, min = 0, max = Number.MAX_SAFE_INTEGER): number => {
  const n = v === undefined || v === "" ? d : Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`invalid number setting: ${v}`);
  return n;
};
const flag = (v: string | undefined) => v === "1" || v === "true" || v === "yes";

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const repo = env.REPO || "adi-roxx11/satprep";
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new Error("REPO must be owner/name");
  return {
    model: env.CONTENT_MODEL || "claude-opus-5-5",
    dailyBudgetUsd: num(env.DAILY_BUDGET_USD, 10, 0, 1000),
    headroomUsd: num(env.BUDGET_HEADROOM_USD, 0.75, 0, 100),
    stepMaxUsd: num(env.STEP_MAX_USD, 3, 0.05, 1000),
    minStepUsd: num(env.MIN_STEP_USD, 0.25, 0.01, 100),
    buildMinItemUsd: num(env.BUILD_MIN_ITEM_USD, 4, 0, 1000),
    usdInr: num(env.USD_INR, 88, 1, 1000),
    digestTo: env.DIGEST_TO || "admin@examstdy.com",
    digestFrom: env.DIGEST_FROM || "ExamStdy content agents <admin@examstdy.com>",
    digestSendEmpty: flag(env.DIGEST_SEND_EMPTY),
    repo,
    repoUrl: env.REPO_URL || `https://github.com/${repo}.git`,
    integrationBranch: env.INTEGRATION_BRANCH || "phase-4c",
    deployBranch: env.DEPLOY_BRANCH || "production",
    siteUrl: (env.SITE_URL || "https://examstdy.com/").replace(/\/?$/, "/"),
    workDir: env.WORK_DIR || "/tmp/examstdy-work",
    batchSize: num(env.BATCH_SIZE, 10, 1, 60),
    targetPerChapter: num(env.TARGET_PER_CHAPTER, 30, 1, 1000),
    maxBatchesPerNight: num(env.MAX_BATCHES_PER_NIGHT, 2, 0, 20),
    maxFixRounds: num(env.MAX_FIX_ROUNDS, 2, 0, 2),
    triageMax: num(env.TRIAGE_MAX, 3, 0, 50),
    topN: num(env.TOP_N, 10, 1, 100),
    maxTurns: num(env.MAX_TURNS, 80, 1, 1000),
    stepTimeoutMs: num(env.STEP_TIMEOUT_MS, 45 * 60 * 1000, 1000),
    lockTtlSec: num(env.PUBLISH_LOCK_TTL_SEC, 50 * 60, 60, 86400),
    mockClaude: flag(env.MOCK_CLAUDE),
    fixture: env.FIXTURE || null,
    supabaseUrl: env.SUPABASE_URL || null,
    supabaseKey: env.SUPABASE_SERVICE_ROLE_KEY || null,
    githubToken: env.GITHUB_TOKEN || null,
    resendKey: env.RESEND_API_KEY || null,
    anthropicKey: env.ANTHROPIC_API_KEY || null,
    brandJs: env.BRAND_JS || null,
    gitName: env.GIT_AUTHOR_NAME || "ExamStdy content agents",
    gitEmail: env.GIT_AUTHOR_EMAIL || "admin@examstdy.com",
  };
}

// Names that never reach an agent's subprocess or a check script.
export const SECRET_ENV = ["GITHUB_TOKEN", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "SUPABASE_URL", "GIT_ASKPASS"];

// The environment for the Claude Code process and the repo's check scripts:
// the parent's, minus the secrets above (the Anthropic key stays only where
// withAnthropic is set: the agent process needs it, scripts don't), with the
// SDK's long-run timeouts (Agent SDK reference, "Handle slow or stalled API
// responses").
export function agentEnv(withAnthropic: boolean, env: Record<string, string | undefined> = process.env): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined || SECRET_ENV.includes(k)) continue;
    if (!withAnthropic && (k === "ANTHROPIC_API_KEY" || k === "ANTHROPIC_AUTH_TOKEN")) continue;
    out[k] = v;
  }
  if (withAnthropic) {
    out.API_TIMEOUT_MS = out.API_TIMEOUT_MS || "600000";
    out.CLAUDE_CODE_MAX_RETRIES = out.CLAUDE_CODE_MAX_RETRIES || "8";
    out.CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS = out.CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS || "900000";
    // No subagents of their own: each pipeline step is one agent run by this harness.
    out.CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS = "1";
  }
  return out;
}
