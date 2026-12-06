/*
 * Settings from the environment (workers/render.yaml declares them). Secrets
 * (ANTHROPIC_API_KEY, GITHUB_TOKEN, GITHUB_READ_TOKEN, SUPABASE_SERVICE_ROLE_KEY,
 * RESEND_API_KEY) are read here, by the harness only. An agent process gets
 * none of them, not even the Anthropic key (isolation.ts: a proxy adds it).
 * GITHUB_TOKEN (contents write) exists only on the publish job; prioritise
 * and build clone with GITHUB_READ_TOKEN (contents read) and never push.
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
  githubToken: string | null;      // publish only: contents read and write
  githubReadToken: string | null;  // prioritise, build: contents read only
  isolation: "uid" | "none";       // AGENT_ISOLATION (the image sets uid)
  allowUnisolated: boolean;        // ALLOW_UNISOLATED=1: real Claude without uid isolation (development only)
  agentUser: string;               // AGENT_USER
  solverUser: string;              // SOLVER_USER
  runnerUser: string;              // RUNNER_USER: runs the repo's check scripts
  webfetchDomains: string[];       // WEBFETCH_DOMAINS: the only hosts WebFetch may reach
  nightlyWaitMin: number;          // NIGHTLY_WAIT_MIN: how long build waits for prioritise
  focusWeights: Record<string, number>; // FOCUS_WEIGHTS: pack -> weight (0 drops it; an unknown pack is 0)
  newExams: boolean;               // NEW_EXAMS=on: build new exams from requests (default off: hold them)
  resendKey: string | null;
  anthropicKey: string | null;
  brandJs: string | null;        // BRAND_JS: path of supabase/functions/_shared/brand.js
  gitName: string;
  gitEmail: string;
}

// WebFetch may reach only these hosts (permission rules WebFetch(domain:...)
// in allowedTools; in dontAsk mode every other fetch is denied): the official
// exam bodies, boards, regulators and government sources, listed explicitly
// (third review: no user-generated sites, no broad *.edu / *.ac.in). The
// copyright reviewer compares against WebSearch results (search runs on
// Anthropic's side) and fetches only from this list; the blind solver
// fetches nothing (claude.ts allowedFor).
export const DEFAULT_WEBFETCH = [
  "nta.ac.in", "*.nta.ac.in", "nta.nic.in", "*.nta.nic.in", "jeeadv.ac.in", "*.jeeadv.ac.in", "upsc.gov.in", "*.upsc.gov.in", "mpsc.gov.in", "*.mpsc.gov.in",
  "ncert.nic.in", "*.ncert.nic.in", "nios.ac.in", "*.nios.ac.in", "nmc.org.in", "*.nmc.org.in", "ets.org", "*.ets.org", "collegeboard.org", "*.collegeboard.org",
  "pib.gov.in", "prsindia.org", "*.prsindia.org", "rbi.org.in", "*.rbi.org.in", "egazette.gov.in", "egazette.nic.in", "education.gov.in", "cbse.gov.in", "*.cbse.gov.in",
  "iitd.ac.in", "*.iitd.ac.in", "indiacode.nic.in", "sci.gov.in", "main.sci.gov.in", "censusindia.gov.in", "mospi.gov.in", "eci.gov.in", "isro.gov.in",
];

// The owner's focus (2026-12-06): the Maharashtra scholarship exams only
// (msse-4 Class 4 and msse-7 Class 7, whose chapters live in the msse-math,
// msse-intel, msse-mr and msse-en banks), nothing else. Before: UPSC and MPSC
// first, GRE second, NEET and JEE Main a small share (2026-11-21). A
// candidate's score is multiplied by the largest weight of the packs it
// serves; weight 0, or a pack not in the map, drops it.
export const DEFAULT_FOCUS: Record<string, number> = { "msse-4": 1, "msse-7": 1 };
export function parseFocus(v: string | undefined): Record<string, number> {
  if (!v) return { ...DEFAULT_FOCUS };
  const o = JSON.parse(v) as Record<string, unknown>;
  if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("FOCUS_WEIGHTS must be a JSON object of pack -> weight");
  const out: Record<string, number> = {};
  for (const [k, w] of Object.entries(o)) {
    if (!/^[a-z0-9][a-z0-9-]{1,19}$/.test(k) || typeof w !== "number" || !Number.isFinite(w) || w < 0 || w > 10) throw new Error(`FOCUS_WEIGHTS: invalid entry ${k}`);
    out[k] = w;
  }
  return out;
}
export const HOLD_REASON = "on hold: current focus is the Maharashtra scholarship exams";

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
    githubReadToken: env.GITHUB_READ_TOKEN || null,
    isolation: env.AGENT_ISOLATION === "uid" ? "uid" : "none",
    allowUnisolated: flag(env.ALLOW_UNISOLATED),
    agentUser: env.AGENT_USER || "agent",
    solverUser: env.SOLVER_USER || "solver",
    runnerUser: env.RUNNER_USER || "runner",
    webfetchDomains: (env.WEBFETCH_DOMAINS || DEFAULT_WEBFETCH.join(",")).split(",").map(s => s.trim().toLowerCase()).filter(d => /^(\*\.)?[a-z0-9.-]+\.[a-z]{2,}$/.test(d)),
    nightlyWaitMin: num(env.NIGHTLY_WAIT_MIN, 40, 0, 600),
    focusWeights: parseFocus(env.FOCUS_WEIGHTS),
    newExams: env.NEW_EXAMS === "on" || flag(env.NEW_EXAMS),
    resendKey: env.RESEND_API_KEY || null,
    anthropicKey: env.ANTHROPIC_API_KEY || null,
    brandJs: env.BRAND_JS || null,
    gitName: env.GIT_AUTHOR_NAME || "ExamStdy content agents",
    gitEmail: env.GIT_AUTHOR_EMAIL || "admin@examstdy.com",
  };
}

// Names that never reach a check script the harness runs.
export const SECRET_ENV = ["GITHUB_TOKEN", "GITHUB_READ_TOKEN", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "SUPABASE_URL", "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "GIT_ASKPASS"];

// The environment of the repo's check scripts (run by the harness): the
// parent's minus every secret.
export function scriptEnv(env: Record<string, string | undefined> = process.env): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(env)) if (v !== undefined && !SECRET_ENV.includes(k)) out[k] = v;
  return out;
}

// The whole environment of an agent's Claude Code process: built from
// nothing (never the parent's), with a placeholder key and the local proxy
// that adds the real one, and the SDK's long-run timeouts (Agent SDK
// reference, "Handle slow or stalled API responses").
export function agentProcessEnv(o: { proxyUrl: string; proxySecret?: string; home: string; tmp?: string; path?: string }): Record<string, string> {
  return {
    PATH: o.path || "/usr/local/bin:/usr/bin:/bin",
    HOME: o.home,
    TMPDIR: o.tmp || o.home + "/tmp",
    LANG: "C.UTF-8",
    ANTHROPIC_BASE_URL: o.proxyUrl,
    ...(o.proxySecret ? { ANTHROPIC_CUSTOM_HEADERS: "x-examstdy-proxy: " + o.proxySecret } : {}),
    ANTHROPIC_API_KEY: "sk-ant-placeholder-the-proxy-adds-the-key",
    API_TIMEOUT_MS: "600000",
    CLAUDE_CODE_MAX_RETRIES: "8",
    CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS: "900000",
    CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS: "1",
    DISABLE_TELEMETRY: "1",
    DISABLE_AUTOUPDATER: "1",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  };
}
