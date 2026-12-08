// Razorpay for plans and payments (platform P7). The logic is in
// payments-core.js (tested in Node with a stubbed Razorpay and the migration in
// PGlite: tests/payments-test.js); this file gives it the real outside world:
// the Razorpay API, the service-role database and the receipt email.
//
// Secrets (supabase secrets set; never in the repo; see supabase/README.md,
// "Payments (Razorpay)"):
//   RAZORPAY_KEY_ID           rzp_test_... (test mode) or rzp_live_...
//   RAZORPAY_KEY_SECRET       the key's secret (API calls, Checkout signatures)
//   RAZORPAY_WEBHOOK_SECRET   the webhook's secret (X-Razorpay-Signature)
//   RAZORPAY_PLAN_IDS         JSON: { "exam-monthly": "plan_...", "all-monthly": "plan_..." }
//                             (Razorpay Plans for the monthly subscriptions, same amounts as plans.json)
//   PAYMENTS_ALLOW_PLACEHOLDER  "1" lets test mode charge plans.json's placeholder prices;
//                             refused with a live key
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import "./plans-core.js";
import "./payments-core.js";
import "./brand.js";
import PLANS from "./plans.json" with { type: "json" };
import { paymentReceiptEmail } from "./templates.js";
import { sendEmail, siteUrl } from "./util.ts";

// deno-lint-ignore no-explicit-any
const G = globalThis as any;
export const PC = G.PLANS_CORE;
export const PAY = G.PAYMENTS_CORE;
export { PLANS };

const env = (name: string): string => Deno.env.get(name) ?? "";

// The packs that are sold: offered, with practice, and not free (the SAT).
// Kept here with the function (the page lists the same from packs/registry.js).
export const SELLABLE = ["jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre"];

export function paymentsEnv() {
  const keyId = env("RAZORPAY_KEY_ID");
  let planIds: Record<string, string> = {};
  try { planIds = JSON.parse(env("RAZORPAY_PLAN_IDS") || "{}"); } catch { planIds = {}; }
  return {
    keyId, keySecret: env("RAZORPAY_KEY_SECRET"), webhookSecret: env("RAZORPAY_WEBHOOK_SECRET"), planIds,
    // Never with a live key: placeholder prices are for test mode only.
    allowPlaceholder: env("PAYMENTS_ALLOW_PLACEHOLDER") === "1" && keyId.startsWith("rzp_test_"),
    sellable: SELLABLE,
  };
}

export async function razorpay(method: "GET" | "POST", path: string, body?: unknown): Promise<Record<string, any>> {
  const id = env("RAZORPAY_KEY_ID"), secret = env("RAZORPAY_KEY_SECRET");
  if (!id || !secret) throw Object.assign(new Error("Razorpay keys are not set"), { code: "payments-off", status: 503 });
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method,
    headers: { Authorization: "Basic " + btoa(`${id}:${secret}`), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Razorpay's own description stays in the function's log (never the
    // request body); the browser gets a generic message (compliance P7 F18).
    console.error(`Razorpay ${method} ${path.split("/")[0]}: HTTP ${res.status} ${String(out?.error?.description || "").slice(0, 300)}`);
    throw Object.assign(new Error("The payment service couldn't complete this. Please try again."), { code: "razorpay", status: 502 });
  }
  return out;
}

export function rpcOf(admin: SupabaseClient) {
  return async (name: string, args: Record<string, unknown>) => {
    const { data, error } = await admin.rpc(name, args);
    if (error) throw new Error(`${name}: ${error.message}`);
    return data;
  };
}

// The payer's receipt, once per payment (receipt_sent_at).
export function receiptSender(admin: SupabaseClient) {
  return async (g: Record<string, any>) => {
    const { data: row } = await admin.from("payments").select("id,payer_id,beneficiary_id,plan,pack_id,billing,rzp_order_id,rzp_subscription_id,rzp_payment_id,amount_paise,currency,period_end,paid_at,receipt_sent_at")
      .eq("id", g.payment).maybeSingle();
    if (!row || row.receipt_sent_at) return;
    const { data: u } = await admin.auth.admin.getUserById(row.payer_id);
    const to = u?.user?.email;
    if (!to) return;
    let childName: string | null = null;
    if (row.beneficiary_id && row.beneficiary_id !== row.payer_id) {
      const { data: c } = await admin.from("child_profiles").select("display_name").eq("user_id", row.beneficiary_id).maybeSingle();
      childName = c?.display_name ?? null;
    }
    const plan = PC.plan(PLANS, row.plan) || { name: row.plan };
    const amountText = new Intl.NumberFormat("en-IN", { style: "currency", currency: row.currency }).format(row.amount_paise / 100);
    const site = siteUrl();
    const msg = paymentReceiptEmail({
      planName: plan.name, examName: row.pack_id ? packName(row.pack_id) : null, childName, amountText,
      paidAt: row.paid_at, endsAt: row.period_end, renews: row.billing === "subscription", paymentId: row.rzp_payment_id,
      reference: row.rzp_order_id || row.rzp_subscription_id, testMode: env("RAZORPAY_KEY_ID").startsWith("rzp_test_"),
      appUrl: site, privacyUrl: `${site}privacy.html`, lang: typeof u?.user?.user_metadata?.lang === "string" ? u.user.user_metadata.lang : undefined,
    });
    const sent = await sendEmail({ to, ...msg });
    if (!sent.error) await admin.from("payments").update({ receipt_sent_at: new Date().toISOString() }).eq("id", row.id);
  };
}

const PACK_NAMES: Record<string, string> = {
  "jee-main": "JEE Main", "jee-adv": "JEE Advanced", neet: "NEET-UG", "upsc-pre": "UPSC Civil Services (Preliminary)", "mpsc-pre": "MPSC Combined Preliminary",
};
const packName = (id: string) => PACK_NAMES[id] || id;

export function ctxFor(admin: SupabaseClient) {
  return { plans: PLANS, PC, rpc: rpcOf(admin), razorpay, env: paymentsEnv(), sendReceipt: receiptSender(admin) };
}
