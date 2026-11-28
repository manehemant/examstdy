// Edge Function "payments" (platform P7, plans and payments; schema:
// 20261117000001_payments.sql; logic: ../_shared/payments-core.js). The
// payer's JWT is verified by Supabase (config.toml) and again here.
//
//   { action: "create-order", plan, pack, child }
//       an adult student for themselves, or a parent for one of their child
//       profiles (child: the child's user id); never an under-18 or a child
//       profile (purchase_check()). The amount comes from plans.json as
//       deployed with this function, never from the request. Yearly plans: a
//       Razorpay order; monthly: a Razorpay subscription (its Plan id from
//       RAZORPAY_PLAN_IDS, checked against plans.json's amount).
//       -> { key_id, order_id | subscription_id, amount, currency, plan, pack, name, test_mode }
//   { action: "confirm", razorpay_payment_id, razorpay_order_id | razorpay_subscription_id, razorpay_signature }
//       Razorpay Checkout's handler answer: the signature is verified with the
//       key secret, then the payment is recorded and the plan granted (the
//       webhook does the same; whichever comes second changes nothing).
//       -> { state: granted | already | pending | ... }
//   { action: "cancel", subscription }
//       the payer stops a monthly plan's renewal; access lasts until the end
//       of the period paid for. -> { state }
// Errors: { error: { code, message } }: not-signed-in, payments-off,
// prices-not-set, purchase-refused (error.reason: plans-core.js codes),
// price-mismatch, bad-signature, invalid.
import { adminClient, corsHeaders, fail, json, parentLocked, userFromRequest } from "../_shared/util.ts";
import { ctxFor, PAY } from "../_shared/razorpay.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return fail(req, 405, "invalid", "POST only");
  const admin = adminClient();
  const user = await userFromRequest(req, admin);
  if (!user) return fail(req, 401, "not-signed-in", "Sign in first");
  const body = await req.json().catch(() => ({}));
  const ctx = ctxFor(admin);
  try {
    // The family lock (20261126000001): a parent buys and cancels only from a
    // session unlocked with the parent PIN (never from a child's practice).
    // Buying needs the unlock; cancelling is the parent's own account action (a parent with no PIN and no children yet: as unlocked).
    if ((body.action === "create-order" || body.action === "cancel") && await parentLocked(req, admin, user, { ownAccount: body.action === "cancel" })) return fail(req, 403, "parent-locked", "Enter your parent PIN first");
    if (body.action === "create-order") return json(req, await PAY.createOrder(ctx, user, body));
    if (body.action === "confirm") return json(req, await PAY.confirmCheckout(ctx, user, body));
    if (body.action === "cancel") return json(req, await PAY.cancelSubscription(ctx, user, body));
    return fail(req, 400, "invalid", "Unknown action");
  } catch (e) {
    // deno-lint-ignore no-explicit-any
    const x = e as any;
    const res = json(req, { error: { code: x.code || "unknown", message: x.code ? x.message : "Something went wrong", reason: x.reason } }, x.status || 500);
    if (!x.code) console.error("payments: " + String(x && x.stack || x));
    return res;
  }
});
