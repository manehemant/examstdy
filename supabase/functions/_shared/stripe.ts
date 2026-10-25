// Card check for parental consent (US students under 13, territories included;
// COPPA 16 CFR 312.5(b)(2)(ii): a credit or debit card used in connection with
// a transaction, which the card issuer notifies to the account holder. The
// current CFR text says "transaction", the FTC FAQ I.4 "monetary transaction";
// a refunded charge is meant to fit either: the lawyer confirms).
//
// Flow (see supabase/README.md, "Card check"): the parent reads the notice on
// confirm.html, presses "Continue to the card check", and the "links" function
// creates a Stripe Checkout Session for USD 0.50 (startCardCheck). The
// parent's sharing choice goes into the session's metadata, so it is fixed
// from then on: whoever else holds the consent link can't change it before
// the payment. Stripe hosts the card form; we never see or store card data.
// Stripe's success_url carries only the session id (no consent token): the
// page asks "links" (card-return) to look the session up at Stripe.
//
// When it's paid, either the "stripe-webhook" function
// (checkout.session.completed) or the parent's return to confirm.html calls
// finishCardCheck: it confirms the consent (confirm_consent, method "card"),
// emails the parent the confirmation with the withdraw link at once, and
// refunds the payment. Both paths are idempotent, so whichever comes second
// does nothing new. Every refund is recorded in card_refunds first and the
// row is deleted when Stripe confirms it; a refund that failed is retried by
// the webhook (Stripe resends the event while we answer 500) and every hour
// by daily-report (retryRefunds), and shows up in its output. A refund that
// keeps failing is emailed to the owner (alertStuckRefunds, F-R3).
//
// Secrets (supabase secrets set): STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
// and OPS_ALERT_EMAIL (where refund alerts go; see supabase/README.md).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { CONSENT_NOTICE_VERSION, refundAlertEmail } from "./templates.js";
import { sendConsentMails } from "./consent-mail.ts";
import { sendEmail } from "./util.ts";

export const CARD_CHECK_CENTS = 50;
export const CARD_CHECK_CURRENCY = "usd";
// After this many failed tries a refund is left for the owner (it stays in
// card_refunds; daily-report reports it as "stuck").
export const REFUND_MAX_ATTEMPTS = 48;
// From this many failed tries the owner is emailed (OPS_ALERT_EMAIL), at most
// once a day per refund (card_refunds.alerted_at), until the row is gone.
export const REFUND_ALERT_ATTEMPTS = 3;
const ALERT_EVERY_MS = 24 * 60 * 60 * 1000;

const env = (name: string): string => Deno.env.get(name) ?? "";
type StripeResult = { data?: Record<string, any>; error?: string; code?: string };

async function stripe(method: "GET" | "POST", path: string, params?: Record<string, string>, idempotencyKey?: string): Promise<StripeResult> {
  const key = env("STRIPE_SECRET_KEY");
  if (!key) return { error: "STRIPE_SECRET_KEY is not set" };
  const headers: Record<string, string> = { Authorization: `Bearer ${key}` };
  if (params) headers["Content-Type"] = "application/x-www-form-urlencoded";
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  try {
    const res = await fetch(`https://api.stripe.com/v1/${path}`, { method, headers, body: params ? new URLSearchParams(params) : undefined });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { error: body?.error?.message || `Stripe HTTP ${res.status}`, code: body?.error?.code };
    return { data: body };
  } catch (e) {
    return { error: String(e) };
  }
}

// A Checkout Session for the card check. The consent's id and the parent's
// sharing choice go in the metadata: that is how the webhook finds the
// consent, and what finishCardCheck applies.
export function startCardCheck(p: { consentId: string; share: boolean; successUrl: string; cancelUrl: string }): Promise<StripeResult> {
  return stripe("POST", "checkout/sessions", {
    mode: "payment",
    "payment_method_types[0]": "card",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": CARD_CHECK_CURRENCY,
    "line_items[0][price_data][unit_amount]": String(CARD_CHECK_CENTS),
    "line_items[0][price_data][product_data][name]": "Parent check for your child's account (refunded at once)",
    client_reference_id: p.consentId,
    "metadata[consent_id]": p.consentId,
    "metadata[share_allowed]": p.share ? "true" : "false",
    "metadata[notice_version]": CONSENT_NOTICE_VERSION,
    "payment_intent_data[metadata][consent_id]": p.consentId,
    "payment_intent_data[description]": "Parental consent card check (refunded)",
    success_url: p.successUrl,
    cancel_url: p.cancelUrl,
  }, `checkout-${p.consentId}-${Date.now()}`);
}

export function getCheckoutSession(id: string): Promise<StripeResult> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return Promise.resolve({ error: "invalid session id" });
  return stripe("GET", `checkout/sessions/${id}`);
}

const ALREADY_REFUNDED = /already been refunded|charge_already_refunded/i;

// Refunds one card check, recorded in card_refunds until Stripe confirms it.
export async function refundCardCheck(admin: SupabaseClient, paymentIntent: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^pi_[A-Za-z0-9_]+$/.test(paymentIntent)) return { ok: false, error: "invalid payment intent" };
  await admin.from("card_refunds").upsert({ payment_intent: paymentIntent }, { onConflict: "payment_intent", ignoreDuplicates: true });
  const r = await stripe("POST", "refunds", { payment_intent: paymentIntent, "metadata[reason]": "parental consent card check" }, `refund-${paymentIntent}`);
  if (!r.error || ALREADY_REFUNDED.test(r.error) || r.code === "charge_already_refunded") {
    await admin.from("card_refunds").delete().eq("payment_intent", paymentIntent);
    return { ok: true };
  }
  const { data: row } = await admin.from("card_refunds").select("attempts").eq("payment_intent", paymentIntent).maybeSingle();
  await admin.from("card_refunds").update({ attempts: (row?.attempts ?? 0) + 1, last_attempt_at: new Date().toISOString(), last_error: r.error.slice(0, 500) })
    .eq("payment_intent", paymentIntent);
  console.error(`card check refund failed for ${paymentIntent}: ${r.error}`);
  return { ok: false, error: r.error };
}

// Refunds that failed before (hourly, from daily-report).
export async function retryRefunds(admin: SupabaseClient): Promise<{ retried: number; refunded: number; stuck: number }> {
  const out = { retried: 0, refunded: 0, stuck: 0 };
  const { data } = await admin.from("card_refunds").select("payment_intent,attempts").order("created_at").limit(100);
  for (const r of data ?? []) {
    if (r.attempts >= REFUND_MAX_ATTEMPTS) { out.stuck++; continue; }
    out.retried++;
    if ((await refundCardCheck(admin, r.payment_intent)).ok) out.refunded++;
  }
  return out;
}

// F-R3: every screen promises the USD 0.50 is refunded straight away, so a
// refund that has failed REFUND_ALERT_ATTEMPTS times (or is stuck after
// REFUND_MAX_ATTEMPTS) is emailed to the owner, who refunds it by hand in the
// Stripe dashboard and then deletes the card_refunds row. Hourly from
// daily-report; each row is alerted at most once a day. Without
// OPS_ALERT_EMAIL nothing can be sent: the answer says so, and so does the log.
export async function alertStuckRefunds(admin: SupabaseClient, opts: { now?: Date } = {}): Promise<{ due: number; alerted: number; error?: string }> {
  const now = opts.now ?? new Date();
  const { data } = await admin.from("card_refunds").select("payment_intent,created_at,attempts,last_attempt_at,last_error,alerted_at")
    .gte("attempts", REFUND_ALERT_ATTEMPTS).order("created_at").limit(100);
  const due = (data ?? []).filter((r) => !r.alerted_at || now.getTime() - Date.parse(r.alerted_at) >= ALERT_EVERY_MS);
  if (!due.length) return { due: 0, alerted: 0 };
  const to = env("OPS_ALERT_EMAIL");
  if (!to) {
    console.error(`${due.length} card check refund(s) need the owner, but OPS_ALERT_EMAIL is not set`);
    return { due: due.length, alerted: 0, error: "OPS_ALERT_EMAIL is not set" };
  }
  const msg = refundAlertEmail({ rows: due.map((r) => ({ paymentIntent: r.payment_intent, createdAt: r.created_at, attempts: r.attempts, lastError: r.last_error ?? "" })), maxAttempts: REFUND_MAX_ATTEMPTS });
  const sent = await sendEmail({ to, ...msg });
  if (sent.error) {
    console.error(`refund alert email failed: ${sent.error}`);
    return { due: due.length, alerted: 0, error: sent.error };
  }
  await admin.from("card_refunds").update({ alerted_at: now.toISOString() }).in("payment_intent", due.map((r) => r.payment_intent));
  return { due: due.length, alerted: due.length };
}

// Confirms the consent for a paid session, sends the parent's confirmation
// email and refunds the payment. Returns the confirm_consent() state
// (confirmed, done, expired, invalid) or "unpaid", whether the refund went
// through, and the sharing choice that applied. With strictRefund (the
// webhook) a failed refund throws, so Stripe sends the event again.
export async function finishCardCheck(admin: SupabaseClient, session: Record<string, any>, opts: { strictRefund?: boolean } = {}):
  Promise<{ state: string; refunded: boolean; shared: boolean }> {
  const consentId = session?.metadata?.consent_id;
  const share = session?.metadata?.share_allowed === "true";
  if (!consentId || session.mode !== "payment") return { state: "invalid", refunded: false, shared: false };
  if (session.payment_status !== "paid") return { state: "unpaid", refunded: false, shared: false };
  const { data: c } = await admin.from("consents").select("id,method").eq("id", consentId).maybeSingle();
  let state = "invalid";
  let error: { message: string } | null = null;
  if (c && c.method === "card") {
    const res = await admin.rpc("confirm_consent", {
      p_consent: c.id, p_method: "card", p_notice_version: session?.metadata?.notice_version || CONSENT_NOTICE_VERSION, p_share: share,
    });
    error = res.error;
    state = (res.data && res.data.state) || "invalid";
    // The confirmation with the withdraw link, straight away (if it fails,
    // daily-report sends it within the hour: plus_due_at is now).
    if (state === "confirmed") await sendConsentMails(admin, { consentId: c.id }).catch(() => 0);
  }
  // Refund whatever happened: the payment only ever checks the card.
  let refunded = true;
  if (session.payment_intent) {
    const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent.id;
    const r = await refundCardCheck(admin, pi);
    refunded = r.ok;
    if (!r.ok && opts.strictRefund) throw new Error("refund failed: " + r.error);
  }
  if (error) throw new Error(error.message);
  return { state, refunded, shared: share };
}

// Stripe-Signature: t=<unix time>,v1=<hex HMAC-SHA256 of "t.payload">[,v1=...]
// (https://docs.stripe.com/webhooks#verify-manually).
export async function verifyStripeSignature(payload: string, header: string, secret: string, toleranceSec = 300): Promise<boolean> {
  if (!secret || !header) return false;
  const parts = header.split(",").map((x) => x.split("="));
  const t = parts.find(([k]) => k === "t")?.[1] ?? "";
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!/^\d+$/.test(t) || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSec) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`)));
  const hex = [...mac].map((x) => x.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].reduce((d, ch, i) => d | (ch.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}
