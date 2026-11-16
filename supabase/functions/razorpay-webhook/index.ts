// Edge Function "razorpay-webhook" (deploy with --no-verify-jwt; Razorpay
// calls it): plans and payments (platform P7; logic and the events handled:
// ../_shared/payments-core.js handleWebhook). Requests without a valid
// X-Razorpay-Signature (HMAC-SHA256 of the raw body with the
// RAZORPAY_WEBHOOK_SECRET secret) are refused with 400. A redelivery
// (x-razorpay-event-id seen before) changes nothing; a failure answers 500 so
// Razorpay sends the event again. Payments are recorded and plans granted
// idempotently (record_payment()), and the payer gets one receipt per payment.
import { adminClient } from "../_shared/util.ts";
import { ctxFor, PAY } from "../_shared/razorpay.ts";

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  const rawBody = await req.text();
  const out = await PAY.handleWebhook(ctxFor(adminClient()), {
    rawBody, signature: req.headers.get("X-Razorpay-Signature") ?? "", eventId: req.headers.get("x-razorpay-event-id") ?? "",
  });
  return reply(out.body, out.status);
});
