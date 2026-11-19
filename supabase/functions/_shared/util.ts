// Shared helpers for the Edge Functions (Deno).
import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2.117.2";
import { LINK_TTL_DAYS } from "./contacts-core.js";

export type Json = Record<string, unknown>;

const env = (name: string): string => Deno.env.get(name) ?? "";

// The app's address, for links in emails (confirm.html, privacy.html). Required.
export function siteUrl(): string {
  return env("SITE_URL").replace(/\/?$/, "/");
}

// CORS: the browser app calls these functions from SITE_URL (and localhost for
// development, when listed in SITE_ORIGINS). Without SITE_ORIGINS only
// SITE_URL's origin is allowed (never "*"; compliance N3).
export function corsHeaders(req: Request): Record<string, string> {
  let allowed = env("SITE_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean);
  if (allowed.length === 0) { try { allowed = [new URL(env("SITE_URL")).origin]; } catch { allowed = []; } }
  const origin = req.headers.get("Origin") ?? "";
  const allow = allowed.includes(origin) ? origin : allowed[0] ?? "null";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(req), "Content-Type": "application/json" } });
}

export function fail(req: Request, status: number, code: string, message: string): Response {
  return json(req, { error: { code, message } }, status);
}

// Service-role client: bypasses Row Level Security, so every query below
// filters by the user it acts for.
export function adminClient(): SupabaseClient {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// The session behind the request's JWT, as family_session_key() reads it in the
// database: its session_id claim (Supabase sets one per sign-in), else
// "uid:<user id>". The token itself was checked by userFromRequest().
export function sessionKeyOf(req: Request, user: User): string {
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  try {
    const part = jwt.split(".")[1];
    if (part) {
      const claims = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=")));
      if (claims && typeof claims.session_id === "string" && claims.session_id) return claims.session_id;
    }
  } catch (_) { /* not a JWT: the user id */ }
  return "uid:" + user.id;
}

// The request JWT's claims (the token itself was checked by userFromRequest()), or {}.
export function jwtClaims(req: Request): Record<string, unknown> {
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  try {
    const part = jwt.split(".")[1];
    if (!part) return {};
    return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "="))) || {};
  } catch (_) { return {}; }
}

// The family lock (20261126000001_family_lock.sql): a parent's action from the
// pages needs their session unlocked with the parent PIN (not in a child's
// practice). True when the request must be refused: a parent account, minor
// accounts on, and the session not unlocked. Any error reading it refuses.
// ownAccount (the parent's own account actions only: delete-account,
// change-password, cancelling a plan): a parent with no parent PIN and no
// children yet counts as unlocked (tester B1, 20261129000002); never for a
// child action.
export async function parentLocked(req: Request, admin: SupabaseClient, user: User, opts: { ownAccount?: boolean } = {}): Promise<boolean> {
  const { data: prof, error: pErr } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (pErr) return true;
  if (!prof || prof.role !== "parent") return false;
  const { data: on, error: oErr } = await admin.rpc("minor_accounts_enabled");
  if (oErr) return true;
  if (on !== true) return false;
  const { data: ok, error } = await admin.rpc(opts.ownAccount ? "parent_account_unlocked_for" : "parent_unlocked_for", { p_parent: user.id, p_session: sessionKeyOf(req, user) });
  return !!error || ok !== true;
}

// The signed-in user behind the request's Authorization header, or null.
export async function userFromRequest(req: Request, admin: SupabaseClient): Promise<User | null> {
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data, error } = await admin.auth.getUser(jwt);
  return error || !data.user ? null : data.user;
}

export function randomToken(): string {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Keyed hash (HMAC-SHA256, hex) with the TOKEN_SECRET secret (the address in
// link_requests). Required: an Edge Function without it refuses to answer.
export async function hmacHex(data: string): Promise<string> {
  const secret = env("TOKEN_SECRET");
  if (!secret) throw new Error("TOKEN_SECRET is not set");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
  return [...mac].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// The tokens in the links we email to parents and tutors (H1; link_tokens in
// the schema). Each email gets fresh ones: a random token per link, of which
// the table keeps only the SHA-256 (N3: a copy of the table opens nothing).
// It expires LINK_TTL_DAYS[purpose] after it was sent and works once (the
// page exchanges it for a session, open_link(), when the parent presses its
// button; loading the page only checks it, link_state()); unsubscribe links are
// reusable and only stop or restart reports. Call it while building the
// email; `contactId` is the parent_contacts row the link acts for.
export type LinkPurpose = "manage" | "revoke" | "approve" | "remove" | "contact" | "unsubscribe";
export async function mintLink(admin: SupabaseClient, purpose: LinkPurpose, contactId: string): Promise<string> {
  const token = randomToken();
  const days = LINK_TTL_DAYS[purpose];
  const { error } = await admin.from("link_tokens").insert({
    token_hash: await sha256Hex(token), kind: "link", purpose, contact_id: contactId,
    expires_at: new Date(Date.now() + days * 86400000).toISOString(),
  });
  if (error) throw new Error("couldn't save a link: " + error.message);
  return token;
}

// The consenting parent's two links for one email: manage and withdraw.
export async function parentLinks(admin: SupabaseClient, site: string, contactId: string): Promise<{ manageUrl: string; revokeUrl: string }> {
  return {
    manageUrl: `${site}confirm.html?a=manage#t=${await mintLink(admin, "manage", contactId)}`,
    revokeUrl: `${site}confirm.html?a=revoke#t=${await mintLink(admin, "revoke", contactId)}`,
  };
}

export const normEmail = (e: unknown): string => String(e ?? "").trim().toLowerCase();
export const isEmail = (s: string): boolean => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export function countryName(code: string | null): string {
  if (!code) return "your country";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Sends one email through Resend (https://resend.com/docs/api-reference/emails/send-email).
export async function sendEmail(msg: { to: string; subject: string; html: string; text: string; headers?: Record<string, string> }): Promise<{ id?: string; error?: string }> {
  const key = env("RESEND_API_KEY");
  const from = env("EMAIL_FROM");
  if (!key || !from) return { error: "RESEND_API_KEY or EMAIL_FROM is not set" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [msg.to],
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
        headers: msg.headers,
        reply_to: env("EMAIL_REPLY_TO") || undefined,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { error: (body && (body.message || body.name)) || `Resend HTTP ${res.status}` };
    return { id: body.id };
  } catch (e) {
    return { error: String(e) };
  }
}
