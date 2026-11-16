/*
 * Razorpay payments (platform P7): what the "payments" and
 * "razorpay-webhook" Edge Functions do, as plain functions with their
 * outside world passed in, so tests/payments-test.js runs the same code with
 * a stubbed Razorpay and the migration in PGlite. Server only: never loaded
 * by a page (it holds no secret, but there's no reason to ship it).
 *
 * Works as a classic script and as an ES module imported for its side effect
 * (like family-core.js): it sets globalThis.PAYMENTS_CORE (and module.exports
 * under Node). Uses only Web Crypto (crypto.subtle), so it runs in Deno,
 * Node 20+ and browsers.
 *
 * The outside world, passed in `ctx`:
 *   plans      plans.json as deployed with the function (the server-side plan
 *              table: an order's amount comes from here, never the browser)
 *   PC         plans-core.js (PLANS_CORE)
 *   rpc(name, args)              a service-role call to a SQL function in
 *                                20261117000001_payments.sql; resolves to its value
 *   razorpay(method, path, body) the Razorpay API (https://api.razorpay.com/v1/),
 *                                basic auth with RAZORPAY_KEY_ID:RAZORPAY_KEY_SECRET;
 *                                resolves to the entity or throws { code, message }
 *   env        { keyId, keySecret, webhookSecret, planIds: { <plan id>: "plan_..." },
 *                allowPlaceholder, sellable: [pack ids] }
 *   sendReceipt(granted)         emails the payer their receipt (granted: record_payment()'s answer)
 *
 *   createOrder(ctx, user, body)      body { plan, pack, child }: checks, then a Razorpay
 *                                     order (yearly) or subscription (monthly) -> what
 *                                     Razorpay Checkout needs
 *   confirmCheckout(ctx, user, body)  Checkout's handler answer: verifies its signature
 *                                     (HMAC-SHA256 with the key secret) and records the
 *                                     payment, as the webhook would (whichever is first)
 *   cancelSubscription(ctx, user, body)  stops renewal at the end of the period paid for
 *   cancelForRemoval(ctx, payer, beneficiary)  cancels at once before an account is
 *                                     deleted or a child removed
 *   handleWebhook(ctx, req)           { rawBody, signature, eventId }: verifies
 *                                     X-Razorpay-Signature (HMAC-SHA256 of the raw body
 *                                     with the webhook secret), then applies the event
 *   eventEffect(event)                a webhook event as one of the effects below (pure)
 *   hmacHex(secret, text), verifyWebhookSignature(raw, sig, secret),
 *   verifyCheckoutSignature(fields, keySecret)
 *
 * Errors are thrown as { code, message, status } (the functions answer with them).
 */
(function (root) {
  "use strict";

  const enc = (s) => new TextEncoder().encode(s);
  async function hmacHex(secret, text) {
    const key = await crypto.subtle.importKey("raw", enc(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc(text)));
    return Array.from(mac, (x) => x.toString(16).padStart(2, "0")).join("");
  }
  // Compares in constant time for equal lengths.
  function sameHex(a, b) {
    if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length || !a.length) return false;
    let d = 0;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return d === 0;
  }
  async function verifyWebhookSignature(rawBody, signature, secret) {
    if (!secret || !signature || typeof rawBody !== "string") return false;
    return sameHex(String(signature).trim().toLowerCase(), await hmacHex(secret, rawBody));
  }
  // https://razorpay.com/docs/payments/server-integration/nodejs/payment-gateway/build-integration/#verify-payment-signature
  // order: HMAC(order_id + "|" + payment_id); subscription: HMAC(payment_id + "|" + subscription_id).
  async function verifyCheckoutSignature(f, keySecret) {
    const x = f || {};
    if (!keySecret || !x.razorpay_signature || !x.razorpay_payment_id) return false;
    const text = x.razorpay_subscription_id ? x.razorpay_payment_id + "|" + x.razorpay_subscription_id
      : x.razorpay_order_id ? x.razorpay_order_id + "|" + x.razorpay_payment_id : null;
    if (!text) return false;
    return sameHex(String(x.razorpay_signature).toLowerCase(), await hmacHex(keySecret, text));
  }

  const ID = { order: /^order_[A-Za-z0-9]{1,40}$/, pay: /^pay_[A-Za-z0-9]{1,40}$/, sub: /^sub_[A-Za-z0-9]{1,40}$/, plan: /^plan_[A-Za-z0-9]{1,40}$/ };
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function err(code, message, status) { const e = new Error(message || code); e.code = code; e.status = status || 400; return e; }

  // ── Creating an order or a subscription ──
  async function createOrder(ctx, user, body) {
    const { plans, PC, rpc, razorpay, env } = ctx;
    if (!user || !user.id) throw err("not-signed-in", "Sign in first", 401);
    if (!env.keyId || !env.keySecret) throw err("payments-off", "Payments aren't set up yet", 503);
    const b = body || {};
    const plan = PC.plan(plans, String(b.plan || ""));
    if (!plan || plan.kind === "free") throw err("invalid", "Choose a plan");
    let pack = null;
    if (plan.kind === "exam") {
      pack = String(b.pack || "");
      if (!PC.PACK_RE.test(pack) || PC.isFreePack(plans, pack) || !(env.sellable || []).includes(pack)) throw err("invalid", "Choose an exam that is offered");
    }
    const amt = PC.amountOf(plans, plan.id);
    if (amt.placeholder && !env.allowPlaceholder) throw err("prices-not-set", "Prices aren't set yet", 409);
    const child = b.child ? String(b.child) : null;
    if (child && !UUID.test(child)) throw err("invalid", "invalid child");
    const why = await rpc("purchase_check", { p_payer: user.id, p_beneficiary: child });
    if (why !== "ok") { const e = err("purchase-refused", PC.PROBLEM_TEXT[why] || "This account can't buy a plan", 403); e.reason = why; throw e; }
    // Nothing personal goes to Razorpay with the order: the plan and exam only
    // (the payer types their own contact details on Razorpay's checkout), not
    // even whether it is for a child (compliance P7 F16).
    const notes = { plan: plan.id, pack: pack || "all" };
    let orderId = null, subId = null;
    if (plan.billing === "subscription") {
      const planId = (env.planIds || {})[plan.id];
      if (!ID.plan.test(String(planId || ""))) throw err("payments-off", "Monthly plans aren't set up yet", 503);
      // The Razorpay Plan must charge what plans.json says.
      const rp = await razorpay("GET", "plans/" + planId);
      const item = (rp && rp.item) || {};
      if (Number(item.amount) !== amt.amount || String(item.currency || "").toUpperCase() !== amt.currency || rp.period !== "monthly" || Number(rp.interval) !== 1) {
        throw err("price-mismatch", "This plan's price is being updated. Try again later.", 409);
      }
      const sub = await razorpay("POST", "subscriptions", { plan_id: planId, total_count: 120, quantity: 1, customer_notify: 1, notes });
      if (!sub || !ID.sub.test(String(sub.id))) throw err("unknown", "Razorpay didn't create the subscription", 502);
      subId = sub.id;
    } else {
      const order = await razorpay("POST", "orders", { amount: amt.amount, currency: amt.currency, receipt: "r" + Date.now().toString(36), notes });
      if (!order || !ID.order.test(String(order.id))) throw err("unknown", "Razorpay didn't create the order", 502);
      if (Number(order.amount) !== amt.amount) throw err("unknown", "Razorpay's order has a different amount", 502);
      orderId = order.id;
    }
    await rpc("create_payment", {
      p_payer: user.id, p_beneficiary: child, p_plan: plan.id, p_pack: pack, p_billing: plan.billing === "subscription" ? "subscription" : "order",
      p_period: plan.period, p_order: orderId, p_subscription: subId, p_amount: amt.amount, p_currency: amt.currency,
    });
    return { key_id: env.keyId, order_id: orderId, subscription_id: subId, amount: amt.amount, currency: amt.currency, plan: plan.id, pack,
      name: plan.name, test_mode: /^rzp_test_/.test(env.keyId) };
  }

  // A captured payment of an order (the checkout's return or the webhook).
  async function paidOrder(ctx, orderId, paymentId, amount, currency) {
    const r = await ctx.rpc("record_payment", { p_order: orderId, p_subscription: null, p_payment: paymentId, p_amount: amount, p_currency: currency, p_period_end: null });
    return after(ctx, r, { paymentId, amount, currency });
  }
  async function chargedSubscription(ctx, subId, paymentId, amount, currency, periodEnd) {
    const r = await ctx.rpc("record_payment", { p_order: null, p_subscription: subId, p_payment: paymentId, p_amount: amount, p_currency: currency, p_period_end: periodEnd });
    return after(ctx, r, { paymentId, amount, currency, subId });
  }
  // What follows record_payment(): a receipt the first time; for an account
  // (or child) that no longer exists, the money goes back and a subscription stops.
  async function after(ctx, r, p) {
    const state = r && r.state;
    if (state === "granted" && ctx.sendReceipt) { try { await ctx.sendReceipt(r); } catch (_) { /* the receipt may fail; the grant stands */ } }
    if (state === "unknown" || state === "orphan") {
      if (p.subId) await ctx.razorpay("POST", "subscriptions/" + p.subId + "/cancel", { cancel_at_cycle_end: 0 }).catch(() => null);
      await ctx.razorpay("POST", "payments/" + p.paymentId + "/refund", { amount: p.amount, notes: { reason: "account removed" } }).catch(() => null);
    }
    return r;
  }

  const periodEndOf = (sub) => (sub && Number.isFinite(Number(sub.current_end)) && Number(sub.current_end) > 0 ? new Date(Number(sub.current_end) * 1000).toISOString() : null);

  // Checkout's handler answer, sent on by the page.
  async function confirmCheckout(ctx, user, body) {
    if (!user || !user.id) throw err("not-signed-in", "Sign in first", 401);
    const f = body || {};
    if (!(await verifyCheckoutSignature(f, ctx.env.keySecret))) throw err("bad-signature", "The payment couldn't be verified", 400);
    if (!ID.pay.test(String(f.razorpay_payment_id))) throw err("invalid", "invalid payment");
    let p = await ctx.razorpay("GET", "payments/" + f.razorpay_payment_id);
    if (p && p.status === "authorized") p = await ctx.razorpay("POST", "payments/" + p.id + "/capture", { amount: p.amount, currency: p.currency });
    if (!p || p.status !== "captured") return { state: "pending" };
    if (f.razorpay_subscription_id) {
      if (!ID.sub.test(String(f.razorpay_subscription_id))) throw err("invalid", "invalid subscription");
      const sub = await ctx.razorpay("GET", "subscriptions/" + f.razorpay_subscription_id).catch(() => null);
      return chargedSubscription(ctx, f.razorpay_subscription_id, p.id, Number(p.amount), String(p.currency), periodEndOf(sub));
    }
    if (!ID.order.test(String(f.razorpay_order_id)) || p.order_id !== f.razorpay_order_id) throw err("invalid", "invalid order");
    return paidOrder(ctx, f.razorpay_order_id, p.id, Number(p.amount), String(p.currency));
  }

  async function cancelSubscription(ctx, user, body) {
    if (!user || !user.id) throw err("not-signed-in", "Sign in first", 401);
    const sub = String((body || {}).subscription || "");
    if (!ID.sub.test(sub)) throw err("invalid", "invalid subscription");
    if (!(await ctx.rpc("subscription_payer_ok", { p_payer: user.id, p_subscription: sub }))) throw err("invalid", "Only the person who pays can cancel", 403);
    await ctx.razorpay("POST", "subscriptions/" + sub + "/cancel", { cancel_at_cycle_end: 1 });
    return ctx.rpc("end_subscription", { p_subscription: sub, p_mode: "cancel" });
  }

  // Before an account is deleted or a child removed (compliance P7 F2): every
  // subscription the payer pays for (only the child's when beneficiary is
  // given) is cancelled at Razorpay at once, not at the cycle's end, and its
  // plan ended. Resolves to { cancelled: [ids], failed: [ids] }; the caller
  // stops the deletion when anything failed (compliance P7 N3: never delete
  // with a mandate that may still charge), and the user is told to try again.
  async function cancelForRemoval(ctx, payer, beneficiary) {
    const subs = (await ctx.rpc("subscriptions_to_cancel", { p_payer: payer, p_beneficiary: beneficiary || null })) || [];
    const out = { cancelled: [], failed: [] };
    for (const sub of subs) {
      if (!ID.sub.test(String(sub))) continue;
      try {
        await ctx.razorpay("POST", "subscriptions/" + sub + "/cancel", { cancel_at_cycle_end: 0 });
        out.cancelled.push(sub);
      } catch (e) {
        out.failed.push(sub);
        console.error("cancelling " + sub + " before removal failed: " + ((e && e.message) || e));
        continue;
      }
      await ctx.rpc("end_subscription", { p_subscription: sub, p_mode: "end" }).catch(() => null);
    }
    return out;
  }

  // ── Webhooks ──
  // Events handled (set these in the Razorpay dashboard's webhook):
  //   payment.captured       a one-off order paid (a subscription's charges come as
  //                          subscription.charged instead and are skipped here)
  //   payment.failed         the order is marked failed
  //   subscription.charged   a monthly charge: the period is extended to current_end
  //   subscription.cancelled renewal stops; access lasts until the period ends
  //   subscription.halted / .completed / .expired   the subscription ends now
  //   refund.processed       the payment is marked refunded (an order's access ends)
  function eventEffect(event) {
    const e = event || {};
    const P = e.payload || {};
    const pay = (P.payment && P.payment.entity) || {};
    const sub = (P.subscription && P.subscription.entity) || {};
    switch (e.event) {
      case "payment.captured":
        if (pay.invoice_id || pay.subscription_id) return { kind: "ignore", why: "a subscription charge (subscription.charged handles it)" };
        return ID.order.test(String(pay.order_id)) ? { kind: "order-paid", order: pay.order_id, payment: pay.id, amount: Number(pay.amount), currency: String(pay.currency) } : { kind: "ignore", why: "no order" };
      case "payment.failed":
        return ID.order.test(String(pay.order_id)) ? { kind: "failed", order: pay.order_id } : { kind: "ignore", why: "no order" };
      case "subscription.charged":
        return { kind: "sub-charged", subscription: sub.id, payment: pay.id, amount: Number(pay.amount), currency: String(pay.currency), periodEnd: periodEndOf(sub) };
      case "subscription.cancelled":
        return { kind: "sub-cancel", subscription: sub.id };
      case "subscription.halted": case "subscription.completed": case "subscription.expired":
        return { kind: "sub-end", subscription: sub.id };
      case "refund.processed": {
        const ref = (P.refund && P.refund.entity) || {};
        return { kind: "refund", payment: ref.payment_id || pay.id };
      }
      default:
        return { kind: "ignore", why: "not handled" };
    }
  }

  // { status, body }: 400 for a bad signature, 500 when something failed (Razorpay retries), else 200.
  async function handleWebhook(ctx, req) {
    const raw = req.rawBody;
    if (!(await verifyWebhookSignature(raw, req.signature, ctx.env.webhookSecret))) return { status: 400, body: { error: "bad signature" } };
    let event;
    try { event = JSON.parse(raw); } catch (_) { return { status: 400, body: { error: "bad payload" } }; }
    const eventId = /^[A-Za-z0-9_.-]{1,80}$/.test(String(req.eventId || "")) ? String(req.eventId) : null;
    if (eventId && (await ctx.rpc("payment_event_seen", { p_event: eventId }))) return { status: 200, body: { received: true, duplicate: true } };
    const fx = eventEffect(event);
    let out;
    try {
      if (fx.kind === "order-paid") out = await paidOrder(ctx, fx.order, fx.payment, fx.amount, fx.currency);
      else if (fx.kind === "sub-charged") out = await chargedSubscription(ctx, fx.subscription, fx.payment, fx.amount, fx.currency, fx.periodEnd);
      else if (fx.kind === "failed") out = await ctx.rpc("payment_failed", { p_order: fx.order });
      else if (fx.kind === "sub-cancel") out = await ctx.rpc("end_subscription", { p_subscription: fx.subscription, p_mode: "cancel" });
      else if (fx.kind === "sub-end") out = await ctx.rpc("end_subscription", { p_subscription: fx.subscription, p_mode: "end" });
      else if (fx.kind === "refund") out = await ctx.rpc("refund_payment", { p_payment: fx.payment });
      else out = { state: "ignored", why: fx.why };
    } catch (e) {
      return { status: 500, body: { error: String((e && e.message) || e) } };
    }
    if (eventId && fx.kind !== "ignore") await ctx.rpc("payment_event_once", { p_event: eventId, p_type: String(event.event || "unknown").slice(0, 60) }).catch(() => null);
    return { status: 200, body: { received: true, effect: fx.kind, state: out && out.state } };
  }

  const PAYMENTS_CORE = { hmacHex, verifyWebhookSignature, verifyCheckoutSignature, createOrder, confirmCheckout, cancelSubscription, cancelForRemoval, handleWebhook, eventEffect, ID };
  root.PAYMENTS_CORE = PAYMENTS_CORE;
  if (typeof module !== "undefined" && module.exports) module.exports = PAYMENTS_CORE;
})(typeof self !== "undefined" ? self : globalThis);
