// Edge Function "ops-issue" (the admin page's Deploys tab; schema:
// 20261201000001_ops_issues.sql): the deployer agent files an issue for the
// owner's review (.claude/agents/examstdy-deployer.md). Deploy with
// --no-verify-jwt: the caller is a script, not a signed-in user; it proves
// itself with the shared secret instead.
//
//   POST, Authorization: Bearer <OPS_ISSUE_TOKEN>, Content-Type: application/json,
//   a body of at most 64 KB: { kind: "deploy-blocked" | "owner-action" | "info",
//   release?, commit?, title, body_md?, options?: string[], recommendation? }.
//   201 { id, duplicate: false }: filed; 200 { id, duplicate: true }: the same
//   open issue (kind, release, commit, title) was already filed: its id.
//   400 invalid (the database's reason), 401 wrong or missing token, 413 too
//   large, 429 too many (20 issues an hour, 100 a day, across all callers; or,
//   for a wrong token, 20 wrong tokens in a minute), 503 OPS_ISSUE_TOKEN not set.
//
// OPS_ISSUE_TOKEN is a function secret (at least 32 characters), set once by
// the owner and kept by the deployer in the gitignored ops/.env; it is never
// in the repo. The token is compared in constant time (SHA-256 of both, then
// every byte). Nothing about a request is logged. The body is stored as text
// and the admin page shows it as text (never as HTML).
import { adminClient, fail, json } from "../_shared/util.ts";

const env = (name: string): string => Deno.env.get(name) ?? "";
const MAX_BODY = 65536;
const FIELDS = ["kind", "release", "commit", "title", "body_md", "options", "recommendation"];

// Wrong tokens, per instance: after 20 in a minute every wrong token gets 429
// until the minute is over; a right token is never refused for it.
let wrong = { minute: 0, n: 0 };
function tooManyWrong(): boolean {
  const minute = Math.floor(Date.now() / 60000);
  if (wrong.minute !== minute) wrong = { minute, n: 0 };
  return wrong.n >= 20;
}

async function digest(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}
export async function tokenMatches(given: string, secret: string): Promise<boolean> {
  const [a, b] = await Promise.all([digest(given), digest(secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0 && given.length > 0;
}

// The issue as ops_issue_file() takes it: the known fields only; null if the
// body isn't a JSON object.
export function issueFrom(text: string): Record<string, unknown> | null {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const k of FIELDS) if (o[k] !== undefined && o[k] !== null) out[k] = o[k];
  return out;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(req, 405, "invalid", "POST only");
  const secret = env("OPS_ISSUE_TOKEN");
  if (secret.length < 32) return fail(req, 503, "not-configured", "OPS_ISSUE_TOKEN isn't set");
  const given = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  // Wrong tokens are slowed (429 after 20 in a minute); the right token always gets through (tester L, 2026-11-20).
  if (!(await tokenMatches(given, secret))) {
    if (tooManyWrong()) return fail(req, 429, "rate-limited", "Too many wrong tokens; wait a minute");
    wrong.n++;
    return fail(req, 401, "unauthorized", "Wrong or missing token");
  }
  const length = Number(req.headers.get("Content-Length") ?? "0");
  if (!Number.isFinite(length) || length > MAX_BODY) return fail(req, 413, "too-large", "64 KB at most");
  let text = "";
  try { text = await req.text(); } catch { return fail(req, 400, "invalid", "Unreadable body"); }
  if (new TextEncoder().encode(text).length > MAX_BODY) return fail(req, 413, "too-large", "64 KB at most");
  const issue = issueFrom(text);
  if (!issue) return fail(req, 400, "invalid", "Send a JSON object");
  const { data, error } = await adminClient().rpc("ops_issue_file", { p: issue });
  if (error) {
    const msg = String(error.message ?? "");
    if (/rate_limited/.test(msg)) return fail(req, 429, "rate-limited", "20 issues an hour and 100 a day at most");
    if (/^invalid/.test(msg)) return fail(req, 400, "invalid", msg.slice(0, 200));
    return fail(req, 500, "unknown", "Couldn't file the issue");
  }
  return json(req, data, data && (data as { duplicate?: boolean }).duplicate ? 200 : 201);
});
