#!/usr/bin/env node
/*
 * Platform P7 (plans and payments): the "payments" and "razorpay-webhook"
 * Edge Functions themselves, run in Node like tests/p4c-edge-test.js (their
 * TypeScript stripped, Deno and supabase-js stand-ins, the service role's
 * queries going to the real migrations in PGlite), with a stubbed Razorpay
 * API (fetch to https://api.razorpay.com/v1/) and test secrets. Then Row
 * Level Security for entitlements and payments, as each kind of user.
 *
 *   - orders: the amount comes from plans.json, never the request; placeholder
 *     prices are refused unless PAYMENTS_ALLOW_PLACEHOLDER (and never with a
 *     live key); an under-18, a child profile, a parent for nobody or for
 *     another family's child, the SAT and an exam not on sale are refused;
 *     a parent buys for their child; monthly plans are Razorpay subscriptions,
 *     refused when the Razorpay Plan's amount differs from plans.json;
 *   - Checkout's answer: the signature (HMAC-SHA256 with the key secret)
 *     verified, the payment captured and the plan granted once; the
 *     webhook's copy of the same payment changes nothing; one receipt email;
 *   - webhook: X-Razorpay-Signature verified with the webhook secret, a
 *     redelivered event id ignored, an amount that differs refused, a
 *     subscription's charges extending the period, cancellation (renewal
 *     stops, access stays), halted (ends now), expiry, refund, and a charge
 *     for a removed child cancelled at Razorpay and refunded;
 *   - RLS: read own entitlements, a parent their children's, a payer their
 *     payments; nobody else's; no client writes; SQL purchase_check() equals
 *     plans-core.js purchaseProblem().
 *   node tests/payments-edge-test.js   (PGlite: PGLITE_DIR, tests/node_modules or SATPREP_TOOLS)
 */
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

if (!process.execArgv.includes("--experimental-strip-types")) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", __filename, ...process.argv.slice(2)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}

const { check, info, summary, pgliteDir } = require("./lib");
const { pathToFileURL } = require("url");
require("node:module").register(pathToFileURL(path.join(__dirname, "edge", "hooks.mjs")).href);

const ROOT = path.resolve(__dirname, "..");
const FN = path.join(ROOT, "supabase", "functions");
const STUBS = /const STUBS = `([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname, "phase4c-sql-test.js"), "utf8"))[1];
globalThis.CONSENT = require(path.join(ROOT, "consent.js"));
const PC = require(path.join(FN, "_shared", "plans-core.js"));
const PLANS = JSON.parse(fs.readFileSync(path.join(FN, "_shared", "plans.json"), "utf8"));
const NOTICE = globalThis.CONSENT.CONSENT_NOTICE_VERSION;

const KEY_SECRET = "test_key_secret_not_real";
const HOOK_SECRET = "test_webhook_secret_not_real";
const ENV = {
  SITE_URL: "https://app.test/", SITE_ORIGINS: "https://app.test", SUPABASE_URL: "https://proj.test", SUPABASE_SERVICE_ROLE_KEY: "service",
  RESEND_API_KEY: "re_test", EMAIL_FROM: "App <billing@mail.test>", TOKEN_SECRET: "token-secret-test",
  RAZORPAY_KEY_ID: "rzp_test_P7stub", RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK_SECRET,
  RAZORPAY_PLAN_IDS: JSON.stringify({ "exam-monthly": "plan_ExamMonthly", "all-monthly": "plan_AllMonthly" }), PAYMENTS_ALLOW_PLACEHOLDER: "1",
};
const handlers = {};
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { handlers.current = h; } };

// ── A stubbed Razorpay and Resend ──
const mails = [];
let mailFail = false;   // Resend refuses every email (E2E B1/B3 tests)
const rz = { n: 0, orders: new Map(), subs: new Map(), payments: new Map(), refunds: [], cancels: [], calls: [],
  plans: { plan_ExamMonthly: { id: "plan_ExamMonthly", period: "monthly", interval: 1, item: { amount: PC.amountOf(PLANS, "exam-monthly").amount, currency: "INR" } },
    plan_AllMonthly: { id: "plan_AllMonthly", period: "monthly", interval: 1, item: { amount: 100, currency: "INR" } } } };
const jsonRes = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const id = (p) => p + "T" + (++rz.n).toString(36).padStart(6, "0");
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u === "https://api.resend.com/emails" && mailFail) return jsonRes({ message: "Resend is down" }, 500);
  if (u === "https://api.resend.com/emails") { const b = JSON.parse(init.body); mails.push({ to: b.to[0], subject: b.subject, text: b.text }); return jsonRes({ id: "em_" + mails.length }); }
  if (!u.startsWith("https://api.razorpay.com/v1/")) throw new Error("unexpected fetch " + u);
  const auth = String((init.headers || {}).Authorization || "");
  if (auth !== "Basic " + Buffer.from(ENV.RAZORPAY_KEY_ID + ":" + KEY_SECRET).toString("base64")) return jsonRes({ error: { description: "auth" } }, 401);
  const p = u.slice("https://api.razorpay.com/v1/".length);
  const body = init.body ? JSON.parse(init.body) : null;
  rz.calls.push({ method: init.method || "GET", path: p, body });
  if (rz.failNext) { const d = rz.failNext; rz.failNext = null; return jsonRes({ error: { description: d } }, 400); }
  if (p === "orders" && init.method === "POST") { const o = { id: id("order_"), amount: body.amount, currency: body.currency, status: "created", notes: body.notes, receipt: body.receipt }; rz.orders.set(o.id, o); return jsonRes(o); }
  if (p.startsWith("plans/")) { const pl = rz.plans[p.split("/")[1]]; return pl ? jsonRes(pl) : jsonRes({ error: { description: "no plan" } }, 404); }
  if (p === "subscriptions" && init.method === "POST") { const s = { id: id("sub_"), plan_id: body.plan_id, status: "created", notes: body.notes, current_end: 0 }; rz.subs.set(s.id, s); return jsonRes(s); }
  let m = /^subscriptions\/(sub_\w+)\/cancel$/.exec(p);
  if (m) { rz.cancels.push({ sub: m[1], atCycleEnd: body.cancel_at_cycle_end }); return jsonRes({ id: m[1], status: "cancelled" }); }
  m = /^subscriptions\/(sub_\w+)$/.exec(p);
  if (m) { const s = rz.subs.get(m[1]); return s ? jsonRes(s) : jsonRes({ error: { description: "no sub" } }, 404); }
  m = /^payments\/(pay_\w+)\/capture$/.exec(p);
  if (m) { const x = rz.payments.get(m[1]); x.status = "captured"; return jsonRes(x); }
  m = /^payments\/(pay_\w+)\/refund$/.exec(p);
  if (m) { rz.refunds.push(m[1]); return jsonRes({ id: id("rfnd_"), payment_id: m[1], status: "processed" }); }
  m = /^payments\/(pay_\w+)$/.exec(p);
  if (m) { const x = rz.payments.get(m[1]); return x ? jsonRes(x) : jsonRes({ error: { description: "no payment" } }, 404); }
  return jsonRes({ error: { description: "not stubbed: " + p } }, 400);
};
// The payer pays at Razorpay: a payment for an order (or a subscription's charge).
function payAtRazorpay({ order, sub, amount, status = "captured" }) {
  const pay = { id: id("pay_"), order_id: order ? order.id : id("order_"), amount: amount !== undefined ? amount : order ? order.amount : rz.plans[sub.plan_id].item.amount,
    currency: "INR", status, invoice_id: sub ? id("inv_") : null, subscription_id: sub ? sub.id : undefined };
  rz.payments.set(pay.id, pay);
  return pay;
}
const hmac = (secret, text) => crypto.createHmac("sha256", secret).update(text).digest("hex");

async function load(name) {
  handlers.current = null;
  await import(pathToFileURL(path.join(FN, name, "index.ts")).href);
  handlers[name] = handlers.current;
}
const post = async (name, { body, headers = {}, raw } = {}) => {
  const res = await handlers[name](new Request("https://proj.test/functions/v1/" + name, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: "https://app.test", ...headers }, body: raw !== undefined ? raw : JSON.stringify(body || {}),
  }));
  return { status: res.status, body: await res.json().catch(() => null) };
};
const payments = (uid, body) => post("payments", { body, headers: { Authorization: "Bearer " + uid } });
let evN = 0;
const webhook = (event, opts = {}) => {
  const raw = JSON.stringify(event);
  return post("razorpay-webhook", { raw, headers: { "X-Razorpay-Signature": "sig" in opts ? opts.sig : hmac(HOOK_SECRET, raw), "x-razorpay-event-id": opts.eventId || "evt_" + (++evN) } });
};
const capturedEvent = (pay) => ({ event: "payment.captured", payload: { payment: { entity: pay } } });
const chargedEvent = (sub, pay, currentEnd) => ({ event: "subscription.charged", payload: { subscription: { entity: { ...sub, current_end: currentEnd } }, payment: { entity: pay } } });

(async () => {
  let PGlite, pgcrypto;
  try {
    ({ PGlite } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "index.js")).href));
    ({ pgcrypto } = await import(pathToFileURL(path.join(pgliteDir(), "dist", "contrib", "pgcrypto.js")).href));
  } catch (e) {
    console.log("PGlite not found. Install it: cd tests && npm i --no-save @electric-sql/pglite");
    process.exit(2);
  }
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(STUBS);
  for (const f of fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql") && !/_switch_on_/.test(f)).sort()) {
    try { await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8").replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/g, "")); }
    catch (e) { check(false, "migration runs: " + f, e.message); process.exit(summary() ? 1 : 0); }
  }
  check(true, "every migration runs, 20261117000001_payments.sql last");
  // Parent and child accounts and parental consent are what this suite tests: on (tests/lib.js minorAccountsOn).
  await require("./lib").minorAccountsOn(db);
  // Written for the student-consent path: what accounts made before it ended go through (tests/lib.js legacyMinorRules).
  await require("./lib").legacyMinorRules(db);
  globalThis.__EDGE_DB = db;
  for (const n of ["payments", "razorpay-webhook", "account", "family"]) await load(n);
  check(["payments", "razorpay-webhook", "account", "family"].every(n => typeof handlers[n] === "function"), "the payments, razorpay-webhook, account and family Edge Functions load (TypeScript stripped; Deno, supabase-js stand-ins; plans.json imported as JSON)");

  const Y = new Date().getFullYear();
  const mk = async (email, meta) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [email, JSON.stringify(meta || {})])).rows[0].id;
  const q1 = async (sql, p) => (await db.query(sql, p)).rows[0];
  const S = await mk("adult@example.com", { birth_year: Y - 25, country: "IN" });
  const S2 = await mk("adult2@example.com", { birth_year: Y - 30, country: "IN" });
  const U = await mk("teen-us@example.com", { birth_year: Y - 16, country: "US" });            // consent not needed in the US, but under 18
  const Y18 = await mk("turns18@example.com", { birth_year: Y - 18, country: "US" });          // turns 18 this year: still counted under 18
  const P = await mk("parent@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
  const P2 = await mk("parent2@example.com", { birth_year: Y - 41, country: "IN", account_role: "parent" });
  const addChild = async (parent, name, by) => {
    const u = await mk(null, { birth_year: by, country: "IN" });
    const r = (await db.query("select public.add_child_profile($1, $2, $3, $4, '{neet}', '2580', $5, 'weekly') r", [parent, u, name, by, NOTICE])).rows[0].r;
    return { u, id: r.id };
  };
  // Parent actions need a session unlocked with the parent PIN (20261126000001_family_lock.sql; tests/lib.js unlockParent).
  const unlock = (id) => require("./lib").unlockParent(db, id);
  await unlock(P); await unlock(P2);
  const C = await addChild(P, "Asha", Y - 12);
  const C2 = await addChild(P, "Ravi", Y - 10);
  const D = await addChild(P2, "Bina", Y - 14);
  check((await q1("select role, consent_status from public.profiles where id = $1", [U])).consent_status === "not_required", "setup: a 16-year-old in the US needs no parent's consent for the app (age 13)... but can't buy (below)");

  // ── Creating orders ──
  const yearly = PC.amountOf(PLANS, "exam-yearly");
  check(yearly.placeholder === true && PC.priceText(PLANS, "exam-yearly") === "₹—", "plans.json: prices are clearly marked placeholders and render as ₹— until set", yearly);
  ENV.PAYMENTS_ALLOW_PLACEHOLDER = "";
  let r = await payments(S, { action: "create-order", plan: "exam-yearly", pack: "neet" });
  check(r.status === 409 && r.body.error.code === "prices-not-set" && rz.calls.length === 0, "create-order: placeholder prices are refused (409 prices-not-set) without PAYMENTS_ALLOW_PLACEHOLDER; nothing reaches Razorpay", r);
  ENV.PAYMENTS_ALLOW_PLACEHOLDER = "1"; ENV.RAZORPAY_KEY_ID = "rzp_" + "live_" + "P7stub";   // a made-up live-shaped id (split so the no-live-key scan stays meaningful)
  r = await payments(S, { action: "create-order", plan: "exam-yearly", pack: "neet" });
  check(r.status === 409 && r.body.error.code === "prices-not-set", "create-order: placeholder prices are never charged with a live key, even with PAYMENTS_ALLOW_PLACEHOLDER", r.body);
  ENV.RAZORPAY_KEY_ID = "rzp_test_P7stub";
  ENV.RAZORPAY_KEY_ID = ""; r = await payments(S, { action: "create-order", plan: "exam-yearly", pack: "neet" }); ENV.RAZORPAY_KEY_ID = "rzp_test_P7stub";
  check(r.status === 503 && r.body.error.code === "payments-off", "create-order: without Razorpay keys, payments are off (503)", r.body);
  check((await payments("00000000-0000-0000-0000-000000000000", { action: "create-order", plan: "exam-yearly", pack: "neet" })).status === 401, "create-order: not signed in -> 401");

  r = await payments(S, { action: "create-order", plan: "exam-yearly", pack: "neet", amount: 1, amount_paise: 1, currency: "USD" });
  const sOrder = r.body;
  const rzOrder = rz.orders.get(sOrder.order_id);
  check(r.status === 200 && /^order_/.test(sOrder.order_id) && sOrder.amount === yearly.amount && sOrder.key_id === "rzp_test_P7stub" && sOrder.test_mode === true && rzOrder && rzOrder.amount === yearly.amount && rzOrder.currency === "INR",
    "create-order: an adult's yearly order at Razorpay for plans.json's amount (₹" + yearly.amount / 100 + "), whatever amount the request names", { body: sOrder, rzOrder });
  check(JSON.stringify(rzOrder.notes) === JSON.stringify({ plan: "exam-yearly", pack: "neet" }), "create-order: nothing personal goes to Razorpay (notes: plan and exam only, not even self/child; compliance F16)", rzOrder.notes);
  const row = await q1("select * from public.payments where rzp_order_id = $1", [sOrder.order_id]);
  check(row && row.payer_id === S && row.beneficiary_id === S && row.status === "created" && row.amount_paise === yearly.amount && row.period === "year", "create-order: recorded as created (payer, plan, amount, period)", row);

  const refused = async (uid, body) => { const x = await payments(uid, { action: "create-order", ...body }); return x.status === 403 ? x.body.error.reason : x.status + ":" + (x.body && x.body.error && x.body.error.code); };
  check(await refused(U, { plan: "exam-yearly", pack: "neet" }) === "under-18", "create-order: a 16-year-old can't buy (under-18), whatever their country's consent age");
  check(await refused(Y18, { plan: "exam-yearly", pack: "neet" }) === "under-18", "create-order: someone who turns 18 this year still counts as under 18 (the consent rules' counting)");
  check(await refused(C.u, { plan: "exam-yearly", pack: "neet" }) === "child", "create-order: a child profile can't buy (child)");
  check(await refused(P, { plan: "exam-yearly", pack: "neet" }) === "parent-buys-for-child", "create-order: a parent buys for a child, not for their own account");
  check(await refused(P2, { plan: "exam-yearly", pack: "neet", child: C.u }) === "not-your-child", "create-order: a parent can't buy for another family's child");
  check(await refused(S, { plan: "exam-yearly", pack: "neet", child: C.u }) === "students-buy-for-themselves", "create-order: a student can't buy for someone else's account");
  check(await refused(S, { plan: "exam-yearly", pack: "sat" }) === "400:invalid" && await refused(S, { plan: "exam-yearly", pack: "gre" }) === "400:invalid" && await refused(S, { plan: "free" }) === "400:invalid" && await refused(S, { plan: "nope" }) === "400:invalid",
    "create-order: the SAT (free), an exam not on sale (GRE, held), the free plan and unknown plans are refused");
  check((await db.query("select count(*)::int n from public.payments")).rows[0].n === 1, "create-order: nothing is recorded for a refused purchase");

  r = await payments(P, { action: "create-order", plan: "all-yearly", child: C.u });
  const pOrder = r.body;
  check(r.status === 200 && pOrder.pack === null && !("for" in rz.orders.get(pOrder.order_id).notes), "create-order: a parent buys the all-exams bundle for their child (nothing in the order says it's for a child)", r.body);
  // Compliance F18: Razorpay's own error text stays on the server.
  rz.failNext = "Your account is suspended: merchant id M123 secret detail";
  r = await payments(S2, { action: "create-order", plan: "exam-yearly", pack: "neet" });
  check(r.status === 502 && r.body.error.code === "razorpay" && !/suspended|M123|secret/.test(JSON.stringify(r.body)) && /couldn't complete/.test(r.body.error.message), "a Razorpay error reaches the browser only as a generic message (the detail is logged on the server)", r.body);

  // Monthly: Razorpay subscriptions.
  r = await payments(S, { action: "create-order", plan: "exam-monthly", pack: "jee-main" });
  const sSub = r.body;
  check(r.status === 200 && /^sub_/.test(sSub.subscription_id) && !sSub.order_id && rz.subs.get(sSub.subscription_id).plan_id === "plan_ExamMonthly", "create-order: a monthly plan is a Razorpay subscription on the configured Plan", r.body);
  r = await payments(S2, { action: "create-order", plan: "all-monthly" });
  check(r.status === 409 && r.body.error.code === "price-mismatch", "create-order: refused when the Razorpay Plan's amount differs from plans.json (price-mismatch)", r.body);

  // ── Checkout's answer (confirm) ──
  const sPay = payAtRazorpay({ order: rzOrder, status: "authorized" });
  r = await payments(S, { action: "confirm", razorpay_order_id: sOrder.order_id, razorpay_payment_id: sPay.id, razorpay_signature: hmac("wrong", sOrder.order_id + "|" + sPay.id) });
  check(r.status === 400 && r.body.error.code === "bad-signature", "confirm: a signature not made with the key secret is refused", r.body);
  r = await payments(S, { action: "confirm", razorpay_order_id: sOrder.order_id, razorpay_payment_id: sPay.id, razorpay_signature: hmac(KEY_SECRET, sPay.id + "|" + sOrder.order_id) });
  check(r.status === 400, "confirm: the signature must be over order_id|payment_id in that order");
  const goodSig = hmac(KEY_SECRET, sOrder.order_id + "|" + sPay.id);
  r = await payments(S, { action: "confirm", razorpay_order_id: sOrder.order_id, razorpay_payment_id: sPay.id, razorpay_signature: goodSig });
  const ent = await q1("select * from public.entitlements where user_id = $1", [S]);
  const days = ent ? (Date.parse(ent.ends_at) - Date.now()) / 86400000 : 0;
  check(r.status === 200 && r.body.state === "granted" && rz.payments.get(sPay.id).status === "captured", "confirm: verified, captured at Razorpay, granted", r.body);
  check(ent && ent.pack_id === "neet" && ent.plan === "exam-yearly" && ent.source === "razorpay" && ent.source_ref === sOrder.order_id && days > 364.9 && days < 365.1 && !ent.auto_renew && ent.granted_by === null,
    "confirm: the entitlement: NEET, exam-yearly, 365 days, not renewing", ent);
  const sMails = mails.filter(m => m.to === "adult@example.com");
  check(sMails.length === 1 && /^\[Test\] Payment received: One exam, yearly \(NEET-UG\)/.test(sMails[0].subject) && sMails[0].text.includes(sPay.id) && /TEST payment/.test(sMails[0].text) && /isn't a tax invoice/.test(sMails[0].text) && !/card number/i.test(sMails[0].text),
    "receipt: one payment confirmation to the payer (test mode marked, the payment reference, not a tax invoice)", sMails.map(m => m.subject));
  r = await payments(S, { action: "confirm", razorpay_order_id: sOrder.order_id, razorpay_payment_id: sPay.id, razorpay_signature: goodSig });
  const w1 = await webhook(capturedEvent(rz.payments.get(sPay.id)));
  check(r.body.state === "already" && w1.status === 200 && w1.body.state === "already" && (await db.query("select count(*)::int n from public.entitlements where user_id = $1", [S])).rows[0].n === 1 &&
    mails.filter(m => m.to === "adult@example.com").length === 1, "idempotent: the same payment again (confirm, then the webhook) grants nothing more and sends no second receipt", { confirm: r.body, webhook: w1.body });
  check(PC.entitledTo((await db.query("select * from public.entitlements where user_id = $1", [S])).rows, "neet") && !PC.entitledTo((await db.query("select * from public.entitlements where user_id = $1", [S])).rows, "jee-main"),
    "plans-core entitledTo(): unlimited NEET, still free for JEE Main");

  // ── The webhook ──
  const pPay = payAtRazorpay({ order: rz.orders.get(pOrder.order_id) });
  const ev = capturedEvent(pPay);
  let w = await webhook(ev, { sig: hmac("not-the-secret", JSON.stringify(ev)) });
  check(w.status === 400 && (await db.query("select count(*)::int n from public.entitlements where user_id = $1", [C.u])).rows[0].n === 0, "webhook: a bad X-Razorpay-Signature is refused (400), nothing granted", w);
  w = await webhook(ev, { sig: "" });
  check(w.status === 400, "webhook: no signature, refused");
  w = await webhook(ev, { eventId: "evt_parent_1" });
  const cEnt = await q1("select * from public.entitlements where user_id = $1", [C.u]);
  check(w.status === 200 && w.body.state === "granted" && cEnt && cEnt.pack_id === null && cEnt.granted_by === P && cEnt.plan === "all-yearly", "webhook: payment.captured grants the child the bundle; granted_by is the parent", { w: w.body, cEnt });
  const pMail = mails.filter(m => m.to === "parent@example.com");
  check(pMail.length === 1 && /for Asha's practice/.test(pMail[0].text) && /For: Asha/.test(pMail[0].text), "receipt: to the parent, naming the child it's for", pMail.map(m => m.text.slice(0, 160)));
  w = await webhook(ev, { eventId: "evt_parent_1" });
  check(w.status === 200 && w.body.duplicate === true, "webhook: a redelivered event (same x-razorpay-event-id) is acknowledged and ignored", w.body);
  // An amount that doesn't match the order.
  r = await payments(S2, { action: "create-order", plan: "exam-yearly", pack: "upsc-pre" });
  const badPay = payAtRazorpay({ order: rz.orders.get(r.body.order_id), amount: 100 });
  w = await webhook(capturedEvent(badPay));
  check(w.body.state === "mismatch" && (await db.query("select count(*)::int n from public.entitlements where user_id = $1", [S2])).rows[0].n === 0 && (await q1("select status from public.payments where rzp_order_id = $1", [r.body.order_id])).status === "created",
    "webhook: a payment whose amount differs from the order's grants nothing", w.body);
  // payment.failed
  const failPay = payAtRazorpay({ order: rz.orders.get(r.body.order_id), status: "failed" });
  w = await webhook({ event: "payment.failed", payload: { payment: { entity: failPay } } });
  check((await q1("select status from public.payments where rzp_order_id = $1", [r.body.order_id])).status === "failed", "webhook: payment.failed marks the order failed", w.body);

  // ── Subscriptions: charges, renewal, cancellation, halt ──
  const sub = rz.subs.get(sSub.subscription_id);
  const end1 = Math.floor(Date.now() / 1000) + 30 * 86400, end2 = end1 + 31 * 86400;
  const ch1 = payAtRazorpay({ sub });
  w = await webhook(chargedEvent(sub, ch1, end1));
  const subEnt = async () => q1("select * from public.entitlements where source_ref = $1", [sub.id]);
  let se = await subEnt();
  check(w.body.state === "granted" && se && se.user_id === S && se.pack_id === "jee-main" && se.auto_renew === true && Math.abs(Date.parse(se.ends_at) / 1000 - end1) < 2, "subscription.charged: JEE Main granted until Razorpay's current_end, renewing", se);
  const ch2 = payAtRazorpay({ sub });
  w = await webhook(chargedEvent(sub, ch2, end2));
  se = await subEnt();
  check(w.body.state === "granted" && Math.abs(Date.parse(se.ends_at) / 1000 - end2) < 2 && (await db.query("select count(*)::int n from public.payments where rzp_subscription_id = $1 and status = 'paid'", [sub.id])).rows[0].n === 2,
    "subscription.charged again (renewal): the period is extended, a second payment row", { ends: se.ends_at });
  w = await webhook(chargedEvent(sub, ch2, end2));
  check(w.body.state === "already" || w.body.duplicate, "subscription.charged: the same charge twice changes nothing");
  check(mails.filter(m => m.to === "adult@example.com" && /monthly/.test(m.subject)).length === 2 && mails.some(m => /renews every month until you cancel/.test(m.text)), "receipt: one per charge, saying it renews until cancelled");
  r = await payments(S2, { action: "cancel", subscription: sub.id });
  check(r.status === 403 && rz.cancels.length === 0, "cancel: only the payer can cancel", r.body);
  r = await payments(S, { action: "cancel", subscription: sub.id });
  se = await subEnt();
  check(r.status === 200 && rz.cancels.some(c => c.sub === sub.id && c.atCycleEnd === 1) && se.auto_renew === false && se.cancelled_at && Date.parse(se.ends_at) > Date.now(),
    "cancel: Razorpay cancels at the cycle's end; renewal stops, access lasts until the period paid for", { r: r.body, se });
  w = await webhook({ event: "subscription.cancelled", payload: { subscription: { entity: { ...sub, status: "cancelled" } } } });
  check(w.body.state === "ok" && (await subEnt()).auto_renew === false && Date.parse((await subEnt()).ends_at) > Date.now(), "webhook subscription.cancelled: the same, idempotently");
  w = await webhook({ event: "subscription.halted", payload: { subscription: { entity: { ...sub, status: "halted" } } } });
  se = await subEnt();
  check(w.body.state === "ok" && Date.parse(se.ends_at) <= Date.now() + 1000 && !PC.entitledTo([se], "jee-main", Date.now() + 2000), "webhook subscription.halted (failed charges): the plan ends now", se);

  // ── Expiry and refunds ──
  await db.query("update public.entitlements set ends_at = now() - interval '1 minute', starts_at = now() - interval '2 days' where user_id = $1 and source_ref = $2", [S, sOrder.order_id]);
  check(!PC.entitledTo((await db.query("select * from public.entitlements where user_id = $1", [S])).rows, "neet"), "expiry: once ends_at has passed the plan unlocks nothing (no job needed)");
  await db.query("update public.entitlements set ends_at = now() + interval '200 days' where source_ref = $1", [sOrder.order_id]);
  w = await webhook({ event: "refund.processed", payload: { refund: { entity: { id: "rfnd_T1", payment_id: sPay.id } }, payment: { entity: rz.payments.get(sPay.id) } } });
  check(w.body.state === "refunded" && (await q1("select status from public.payments where rzp_payment_id = $1", [sPay.id])).status === "refunded" && Date.parse((await q1("select ends_at from public.entitlements where source_ref = $1", [sOrder.order_id])).ends_at) <= Date.now() + 1000,
    "refund.processed: the payment is refunded and the order's plan ends", w.body);
  w = await webhook({ event: "payment.captured", payload: { payment: { entity: { ...ch1, id: id("pay_"), invoice_id: "inv_X" } } } });
  check(w.body.effect === "ignore", "webhook: a subscription's payment.captured is left to subscription.charged", w.body);
  w = await webhook({ event: "order.notified", payload: {} });
  check(w.status === 200 && w.body.effect === "ignore", "webhook: other events are acknowledged and ignored");

  // ── A removed child's subscription: cancelled and refunded ──
  r = await payments(P, { action: "create-order", plan: "exam-monthly", pack: "neet", child: C2.u });
  const kidSub = rz.subs.get(r.body.subscription_id);
  await webhook(chargedEvent(kidSub, payAtRazorpay({ sub: kidSub }), end1));
  check((await q1("select count(*)::int n from public.entitlements where user_id = $1", [C2.u])).n === 1, "a parent's monthly plan for a child is granted to the child");
  // A removal that bypassed the family function (N9 revoked the RPC from the app; this is the fallback path).
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${P}', false);`);
  let rpcDenied = false;
  try { await db.query("select public.remove_child($1)", [C2.id]); } catch (_) { rpcDenied = true; }
  await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);");
  check(rpcDenied, "N9: a signed-in parent can't call the remove_child RPC directly (it would skip the Razorpay cancellation)");
  await db.query("delete from auth.users where id = $1", [C2.u]);
  const kept = await q1("select count(*)::int n, count(beneficiary_id)::int b from public.payments where rzp_subscription_id = $1", [kidSub.id]);
  check(kept.n >= 1 && kept.b === 0, "removing a child keeps the parent's payment rows (beneficiary set null) and deletes the child's plan", kept);
  const orphanPay = payAtRazorpay({ sub: kidSub });
  w = await webhook(chargedEvent(kidSub, orphanPay, end2));
  check(w.body.state === "orphan" && rz.cancels.some(c => c.sub === kidSub.id && c.atCycleEnd === 0) && rz.refunds.includes(orphanPay.id), "a charge for a removed child: the subscription is cancelled at Razorpay at once and the charge refunded", w.body);

  // ── SQL purchase_check() equals plans-core.js purchaseProblem() ──
  const cases = [];
  for (const [role, meta] of [["student", {}], ["parent", { account_role: "parent" }]]) for (const age of [12, 16, 17, 18, 19, 40]) cases.push({ role, age, meta });
  const diff = [];
  for (const c of cases) {
    const uid = await mk(null, { birth_year: Y - c.age, country: "US", ...c.meta });
    const prof = await q1("select role, birth_year from public.profiles where id = $1", [uid]);
    for (const tgt of [null, "own", "other"]) {
      let target = null, js = null;
      if (tgt === "own" && prof.role === "parent") { const k = await addChild(uid, "Kid", Y - 9); target = k.u; js = { childOfPayer: true }; }
      else if (tgt === "own") continue;
      if (tgt === "other") { target = D.u; js = { childOfPayer: false }; }
      const sql = (await q1("select public.purchase_check($1, $2) r", [uid, target])).r;
      const jsr = PC.purchaseProblem({ role: prof.role, birthYear: prof.birth_year }, js) || "ok";
      if (sql !== jsr) diff.push({ ...c, tgt, sql, js: jsr });
    }
  }
  const childR = (await q1("select public.purchase_check($1, null) r", [C.u])).r;
  check(diff.length === 0 && childR === "child" && PC.purchaseProblem({ role: "child", birthYear: Y - 12 }, null) === "child", "purchase_check() (SQL) equals plans-core.js purchaseProblem() on " + cases.length + " ages and roles x targets", diff);

  // ── Row Level Security ──
  const q = async (sql, params) => { try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } };
  const as = async (role, uid, fn) => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${uid || ""}', false);`);
    try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const ECOLS = "id, user_id, pack_id, plan, source, source_ref, starts_at, ends_at, auto_renew, cancelled_at, created_at";
  const PCOLS = "id, payer_id, beneficiary_id, plan, pack_id, billing, period, rzp_order_id, rzp_subscription_id, rzp_payment_id, amount_paise, currency, status, period_end, created_at, paid_at";
  await as("authenticated", S, async () => {
    const e = await q(`select ${ECOLS} from public.entitlements`);
    check(e.rows && e.rows.length >= 2 && e.rows.every(x => x.user_id === S), "RLS: a student reads only their own entitlements", e);
    const p = await q(`select ${PCOLS} from public.payments`);
    check(p.rows && p.rows.length >= 3 && p.rows.every(x => x.payer_id === S), "RLS: a student reads only the payments they made", p.rows && p.rows.length);
    check(!!(await q("select granted_by from public.entitlements")).error && !!(await q("select receipt_sent_at from public.payments")).error, "RLS: granted_by and receipt_sent_at aren't readable by clients");
    check(!!(await q("insert into public.entitlements (user_id, plan, source) values ($1, 'all-yearly', 'grant')", [S])).error && !!(await q("update public.entitlements set ends_at = now() + interval '9 years' where user_id = $1", [S])).error &&
      !!(await q("delete from public.entitlements where user_id = $1", [S])).error, "RLS: a student can't grant, extend or delete an entitlement");
    check(!!(await q("insert into public.payments (payer_id, beneficiary_id, plan, billing, period, rzp_order_id, amount_paise) values ($1, $1, 'all-yearly', 'order', 'year', 'order_Fake', 100)", [S])).error &&
      !!(await q("update public.payments set status = 'paid' where payer_id = $1", [S])).error, "RLS: a student can't write payments");
    for (const fn of ["record_payment('order_X', null, 'pay_X', 100, 'INR', null)", "create_payment($1, null, 'all-yearly', null, 'order', 'year', 'order_Y', null, 100, 'INR')", "purchase_check($1, null)",
      "end_subscription('sub_X', 'end')", "refund_payment('pay_X')", "payment_failed('order_X')", "payment_event_once('e', 'x')", "payment_event_seen('e')", "subscription_payer_ok($1, 'sub_X')", "purge_payment_events()"]) {
      check(!!(await q("select public." + fn, fn.includes("$1") ? [S] : [])).error, "a student can't call " + fn.split("(")[0] + " (service role only)");
    }
    check(!!(await q("select * from public.payment_events")).error, "RLS: payment_events isn't readable by clients");
  });
  await as("authenticated", P, async () => {
    const e = await q(`select ${ECOLS} from public.entitlements`);
    check(e.rows && e.rows.length === 1 && e.rows[0].user_id === C.u, "RLS: a parent reads their child's entitlements", e);
    const p = await q(`select ${PCOLS} from public.payments`);
    check(p.rows && p.rows.length >= 2 && p.rows.every(x => x.payer_id === P), "RLS: a parent reads the payments they made for their children", p.rows && p.rows.length);
  });
  await as("authenticated", P2, async () => {
    check((await q(`select ${ECOLS} from public.entitlements`)).rows.length === 0 && (await q(`select ${PCOLS} from public.payments`)).rows.length === 0, "RLS: another family's parent sees none of it");
  });
  await as("authenticated", C.u, async () => {
    const e = await q(`select ${ECOLS} from public.entitlements`);
    check(e.rows && e.rows.length === 1 && e.rows[0].user_id === C.u, "RLS: a child reads their own plan");
    check((await q(`select ${PCOLS} from public.payments`)).rows.length === 0, "RLS: a child doesn't see their parent's payments");
  });
  await as("anon", null, async () => {
    check(!!(await q("select id from public.entitlements")).error && !!(await q("select id from public.payments")).error, "RLS: anon reads neither entitlements nor payments");
  });

  // ── Compliance F2: removing a child or deleting an account cancels at Razorpay first ──
  r = await payments(P, { action: "create-order", plan: "exam-monthly", pack: "neet", child: C.u });
  const cSub = rz.subs.get(r.body.subscription_id);
  await webhook(chargedEvent(cSub, payAtRazorpay({ sub: cSub }), end1));
  check((await q1("select auto_renew from public.entitlements where source_ref = $1", [cSub.id])).auto_renew === true, "setup: a parent's renewing monthly plan for Asha");
  // ── The family lock: from a child's practice on the parent's session, every parent action is refused (403 parent-locked) ──
  {
    await db.query("update public.family_sessions set unlocked_until = null, active_child = (select id from public.child_profiles where user_id = $2) where parent_id = $1", [P, C.u]);
    const kidsBefore = (await q1("select count(*)::int n from public.child_profiles where parent_id = $1", [P])).n;
    const asP = (name, body) => post(name, { body, headers: { Authorization: "Bearer " + P } });
    const rs = {
      removeChild: await asP("family", { action: "remove-child", child: C2.id }),
      addChild: await asP("family", { action: "add-child", name: "Sneaky", exams: [], pin: "2468", notice_version: NOTICE, report: "weekly", age_band: "13-17" }),
      deleteAccount: await asP("account", { action: "delete-account" }),
      createOrder: await payments(P, { action: "create-order", plan: "exam-yearly", pack: "neet", child: C2.u }),
      cancel: await payments(P, { action: "cancel", subscription: "sub_x" }),
    };
    check(Object.values(rs).every(x => x.status === 403 && x.body && x.body.error && x.body.error.code === "parent-locked"),
      "family lock: in child mode, remove-child, add-child, delete-account, create-order and cancel are refused (403 parent-locked)", Object.fromEntries(Object.entries(rs).map(([k, v]) => [k, v.status + " " + JSON.stringify(v.body).slice(0, 80)])));
    check(!!(await q1("select 1 x from auth.users where id = $1", [P])) && (await q1("select count(*)::int n from public.child_profiles where parent_id = $1", [P])).n === kidsBefore, "family lock: nothing was deleted or added", kidsBefore);
    // Another session of the same parent, never unlocked: refused too.
    await db.query("delete from public.family_sessions where parent_id = $1", [P]);
    const r0 = await asP("account", { action: "delete-account" });
    check(r0.status === 403 && r0.body.error.code === "parent-locked", "family lock: a session never unlocked with the parent PIN can't delete the parent's account", r0);
    await unlock(P);
  }
  check((await post("family", { body: { action: "remove-child", child: D.id }, headers: { Authorization: "Bearer " + P } })).status === 400, "family remove-child: a parent can't remove another family's child");
  // N3: if Razorpay refuses the cancellation, nothing is removed and the parent is told.
  rz.failNext = "temporary failure";
  r = await post("family", { body: { action: "remove-child", child: C.id }, headers: { Authorization: "Bearer " + P } });
  check(r.status === 502 && r.body.error.code === "plan-cancel-failed" && /couldn't cancel your plan/.test(r.body.error.message) && (await q1("select count(*)::int n from auth.users where id = $1", [C.u])).n === 1 &&
    (await q1("select auto_renew from public.entitlements where source_ref = $1", [cSub.id])).auto_renew === true,
    "N3: a failed Razorpay cancellation stops the removal (502 plan-cancel-failed); the child and the plan stay", r.body);
  r = await post("family", { body: { action: "remove-child", child: C.id }, headers: { Authorization: "Bearer " + P } });
  check(r.status === 200 && rz.cancels.some(c => c.sub === cSub.id && c.atCycleEnd === 0) && !(await q1("select count(*)::int n from auth.users where id = $1", [C.u])).n &&
    (await q1("select count(*)::int n from public.payments where rzp_subscription_id = $1 and beneficiary_id is null", [cSub.id])).n >= 1,
    "family remove-child: the parent's monthly plan for that child is cancelled at Razorpay at once (cancel_at_cycle_end 0), then the child is removed; the parent keeps the payment row", { r: r.body, cancels: rz.cancels.slice(-2) });
  r = await payments(S2, { action: "create-order", plan: "exam-monthly", pack: "upsc-pre" });
  const s2Sub = rz.subs.get(r.body.subscription_id);
  await webhook(chargedEvent(s2Sub, payAtRazorpay({ sub: s2Sub }), end1));
  const before = rz.cancels.length;
  r = await post("account", { body: { action: "delete-account" }, headers: { Authorization: "Bearer " + S2 } });
  check(r.status === 200 && rz.cancels.slice(before).some(c => c.sub === s2Sub.id && c.atCycleEnd === 0) && !(await q1("select count(*)::int n from auth.users where id = $1", [S2])).n,
    "account delete-account: the student's monthly plan is cancelled at Razorpay at once, before the account is deleted", { r: r.body, cancels: rz.cancels.slice(before) });
  // N3 for delete-account: a failed cancellation stops the deletion.
  const S3 = await mk("adult3@example.com", { birth_year: Y - 33, country: "IN" });
  r = await payments(S3, { action: "create-order", plan: "exam-monthly", pack: "neet" });
  const s3Sub = rz.subs.get(r.body.subscription_id);
  await webhook(chargedEvent(s3Sub, payAtRazorpay({ sub: s3Sub }), end1));
  rz.failNext = "temporary failure";
  r = await post("account", { body: { action: "delete-account" }, headers: { Authorization: "Bearer " + S3 } });
  check(r.status === 502 && r.body.error.code === "plan-cancel-failed" && (await q1("select count(*)::int n from auth.users where id = $1", [S3])).n === 1, "N3: delete-account stops when the Razorpay cancellation fails, and says so", r.body);

  // N2: the 24-month inactivity purge keeps paying accounts (and a paying parent's children).
  const old = "now() - interval '25 months'";
  const P4 = await mk("parent4@example.com", { birth_year: Y - 45, country: "IN", account_role: "parent" });
  await unlock(P4);
  const K4 = await addChild(P4, "Isha", Y - 12);
  const LAZY = await mk("lazy@example.com", { birth_year: Y - 30, country: "IN" });
  const PAYS = await mk("pays@example.com", { birth_year: Y - 30, country: "IN" });
  r = await payments(P4, { action: "create-order", plan: "exam-yearly", pack: "neet", child: K4.u });
  await webhook(capturedEvent(payAtRazorpay({ order: rz.orders.get(r.body.order_id) })));
  await db.query("insert into public.entitlements (user_id, pack_id, plan, source, ends_at) values ($1, 'neet', 'exam-yearly', 'grant', now() + interval '30 days')", [PAYS]);
  for (const u of [P4, K4.u, LAZY, PAYS, S3]) {
    await db.query(`update public.profiles set last_active_at = ${old} where id = $1`, [u]);
    await db.query(`update auth.users set last_sign_in_at = ${old}, created_at = ${old} where id = $1`, [u]);
  }
  const ret = (await q1("select public.run_retention() r")).r;
  const alive = async (u) => (await q1("select count(*)::int n from auth.users where id = $1", [u])).n === 1;
  check(!(await alive(LAZY)) && await alive(PAYS) && await alive(P4) && await alive(K4.u) && await alive(S3) && ret.inactive_kept_paying >= 3,
    "N2: run_retention() deletes an inactive account with no plan but keeps one with a plan in force, a parent who pays for a child (and the child), and a renewing subscriber", { ret, lazy: await alive(LAZY), pays: await alive(PAYS), p4: await alive(P4), k4: await alive(K4.u), s3: await alive(S3) });
  check(!!(await (async () => { try { await db.exec("set role authenticated"); await db.query("select public.run_retention()"); return null; } catch (e) { return e; } finally { await db.exec("reset role"); } })()), "run_retention() still isn't callable by signed-in users");

  const subsToCancel = (await q1("select public.subscriptions_to_cancel($1, null) r", [P])).r;
  check(Array.isArray(subsToCancel) && !subsToCancel.includes(cSub.id), "subscriptions_to_cancel(): an ended subscription isn't listed again", subsToCancel);

  // ── E2E fixes (live run 2026-11-16): add-child idempotent, the confirmation email's result, B1 ──
  {
    const P5 = await mk("parent5@example.com", { birth_year: Y - 40, country: "IN", account_role: "parent" });
    await unlock(P5);
    // Family picker: the parent's PIN first (set_parent_pin(); here straight into family_pins); a child is a name and a PIN.
    await db.query("insert into public.family_pins (parent_id, pin_hash) values ($1, extensions.crypt('3691', extensions.gen_salt('bf', 4)))", [P5]);
    const addBody = (rid, name) => ({ action: "add-child", name: name || "Mira", exams: ["neet"], pin: "2580", notice_version: NOTICE, report: "weekly", age_band: "13-17", request_id: rid });
    const asP5 = (body) => post("family", { body, headers: { Authorization: "Bearer " + P5 } });
    const rid = crypto.randomUUID();
    const m0 = mails.filter(m => m.to === "parent5@example.com").length;
    const [a1, a2] = await Promise.all([asP5(addBody(rid)), asP5(addBody(rid))]);
    const kids5 = (await db.query("select id from public.child_profiles where parent_id = $1", [P5])).rows;
    check(a1.status === 200 && a2.status === 200 && a1.body.child.id === a2.body.child.id && kids5.length === 1 && mails.filter(m => m.to === "parent5@example.com").length === m0 + 1,
      "add-child: two requests with the same request id at once add one child and send one confirmation; both get that child", { a1: a1.body, a2: a2.body, kids: kids5.length });
    const a3 = await asP5(addBody(rid));
    check(a3.status === 200 && a3.body.child.id === a1.body.child.id && a3.body.repeated === true && a3.body.emailed === true, "add-child: a retried request (same id) returns the first child, not a second one", a3.body);
    check(a1.body.emailed === true || a2.body.emailed === true, "add-child: emailed true when the confirmation went out");
    // B3: the email fails -> emailed false, retried by daily-report.
    mailFail = true;
    const b1 = await asP5(addBody(crypto.randomUUID(), "Tanvi"));
    const row = await q1("select confirm_sent_at from public.child_profiles where id = $1", [b1.body.child.id]);
    check(b1.status === 200 && b1.body.emailed === false && row.confirm_sent_at === null, "add-child: a confirmation that couldn't be sent: the child is added, emailed false, confirm_sent_at null (never claimed as sent)", { body: b1.body, row });
    mailFail = false;
    const { createClient } = await import(pathToFileURL(path.join(__dirname, "edge", "fake-supabase-js.mjs")).href);
    const FM = await import(pathToFileURL(path.join(FN, "_shared", "family-mail.ts")).href);
    const retried = await FM.retryChildConfirmations(createClient(), { now: new Date(Date.now() + 120000) });
    const row2 = await q1("select confirm_sent_at from public.child_profiles where id = $1", [b1.body.child.id]);
    check(retried.sent >= 1 && row2.confirm_sent_at && mails.filter(m => /You added Tanvi/.test(m.subject)).length === 1 && mails.some(m => m.to === "parent5@example.com" && /You added Tanvi/.test(m.subject)), "daily-report's retry sends the unsent confirmation once and records it (it also sends those of children this test added straight through SQL)", { retried });
    check((await FM.retryChildConfirmations(createClient(), { now: new Date(Date.now() + 120000) })).sent === 0, "the retry doesn't send a confirmation twice");
    // The identity check notice (compliance C1/C2; families_to_notify(), 45 days before the cut-off).
    await db.exec("update public.app_settings set parent_verify_by = current_date + 10, parent_delete_after = current_date + 40");
    const n1 = await FM.notifyUnverifiedFamilies(createClient());
    const notice = mails.filter(m => m.to === "parent5@example.com" && /confirm your identity/i.test(m.subject));
    const n2 = await FM.notifyUnverifiedFamilies(createClient());
    check(n1.sent >= 1 && notice.length === 1 && /paused/.test(notice[0].text) && /delete/.test(notice[0].text) && !/verif(ied|iable)/i.test(notice[0].subject + notice[0].text) && n2.sent === 0 && !!(await q1("select 1 x from public.family_verify_notices where parent_id = $1", [P5])),
      "identity check notice: parents with children get one email (paused, then deleted; never 'verified'), recorded so it isn't sent twice", { n1, n2, subject: notice[0] && notice[0].subject });
    await db.exec("update public.app_settings set parent_verify_by = date '2027-03-31', parent_delete_after = date '2027-04-30'");
    check(!!(await q1("select count(*)::int n from public.child_add_requests where parent_id = $1", [P5])).n && (await q1("select public.purge_child_add_requests() n")).n === 0, "child_add_requests: kept a day (purge_child_add_requests() leaves today's)");
    // B1: the account function's failed email has its own code.
    const KID = await mk("pending-kid@example.com", { birth_year: Y - 14, country: "IN" });
    mailFail = true;
    const rc = await post("account", { body: { action: "request-consent", parent_email: "someparent@example.com" }, headers: { Authorization: "Bearer " + KID } });
    mailFail = false;
    check(rc.status === 502 && rc.body.error.code === "email-failed", "account request-consent: a failed email answers code email-failed (the page shows a clear message)", rc.body);
  }

  // ── Deletion and clean-up ──
  await db.query("update public.payment_events set received_at = now() - interval '31 days' where event_id = 'evt_parent_1'");
  const purged = (await q1("select public.purge_payment_events() n")).n;
  check(purged === 1 && !(await q1("select count(*)::int n from public.payment_events where event_id = 'evt_parent_1'")).n, "purge_payment_events(): webhook records older than 30 days go");
  await db.query("delete from auth.users where id = $1", [S]);
  check((await q1("select (select count(*) from public.payments where payer_id = $1)::int + (select count(*) from public.entitlements where user_id = $1)::int n", [S])).n === 0, "deleting an account deletes its payments and entitlements");

  info("Razorpay calls: " + rz.calls.length + ", emails: " + mails.length);
  process.exit(summary() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
