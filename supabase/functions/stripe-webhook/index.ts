// Edge Function "stripe-webhook" (deploy with --no-verify-jwt; Stripe calls it):
// the card check for parental consent (see ../_shared/stripe.ts). Listens for
// checkout.session.completed and checkout.session.async_payment_succeeded,
// confirms the consent with method "card", emails the parent the
// confirmation and refunds the payment. A refund that fails answers 500, so
// Stripe sends the event again (and daily-report retries it hourly too).
// Requests without a valid Stripe-Signature (STRIPE_WEBHOOK_SECRET) are refused.
import { adminClient } from "../_shared/util.ts";
import { finishCardCheck, verifyStripeSignature } from "../_shared/stripe.ts";

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const payload = await req.text();
  const ok = await verifyStripeSignature(payload, req.headers.get("Stripe-Signature") ?? "", Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "");
  if (!ok) return reply({ error: "bad signature" }, 400);
  let event: { type?: string; data?: { object?: Record<string, unknown> } };
  try { event = JSON.parse(payload); } catch { return reply({ error: "bad payload" }, 400); }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return reply({ received: true, ignored: event.type });
  }
  try {
    const r = await finishCardCheck(adminClient(), event.data?.object ?? {}, { strictRefund: true });
    return reply({ received: true, state: r.state });
  } catch (e) {
    // 500: Stripe retries the event later.
    return reply({ error: String(e) }, 500);
  }
});
