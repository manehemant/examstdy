/*
 * Plans and entitlements (platform P7, ops/backlog.md): the rules the page
 * (core/plans.js), the mock backend (backend.js), the checkout page
 * (checkout.js), the payments Edge Functions (supabase/functions/payments,
 * razorpay-webhook, through payments-core.js) and the tests share. The prices
 * themselves are data, in plans.json next to this file (the one place they
 * live). The database applies the purchase rule in
 * supabase/migrations/20261117000001_payments.sql (purchase_check());
 * tests/payments-test.js checks the two agree.
 *
 * Works as a classic script (index.html, checkout.html) and as an ES module
 * imported for its side effect (the Edge Functions: import
 * "../_shared/plans-core.js"), like family-core.js: no import or export
 * statement; it sets globalThis.PLANS_CORE (and module.exports under Node).
 *
 *   validate(P)                    problems with a plans.json object ([] when fine)
 *   plan(P, id) / paidPlans(P)     a plan; the plans that cost money
 *   amountOf(P, id)                { amount (paise), currency, placeholder } or null
 *   priceText(P, id)               "₹—" while the price is a placeholder, else "₹2,499"
 *   periodText(plan)               "a month" / "a year"
 *   isFreePack(P, pack)            the SAT: never gated, never sold
 *   isAdult(birthYear, now, age)   counted as the consent rules do: someone is
 *                                  under an age in the whole year they reach it
 *   purchaseProblem(payer, target) why this account can't buy (null: it can)
 *   noOffers(payer)                a child profile or an under-18: no prices, offers or nudges
 *   paywallReady(keyId, P)         the limits may apply: a live key and every price set
 *   mockPapersText(P, pack)        "2 mock test papers" (plans.json mockPapers)
 *   active(rows, now)              the entitlement rows in force at `now`
 *   entitledTo(rows, pack, now)    no free-tier limits for this pack
 *   summary(rows, now)             the billing section's "current plan"
 *   periodEnd(start, period)       when a period bought at `start` ends
 *   freeLeft(usage, P, day, month, pack)  { questions, mocks } left on the free tier
 *   noteQuestion(usage, day) / noteMock(usage, month, pack)  usage after one more
 *
 * Payments by and for under-18s (DPDP s.9; consent.js): an under-18 never
 * buys. A parent account buys for its own child profiles only (it holds no
 * progress of its own); a child profile can't buy; an adult student buys for
 * themselves.
 */
(function (root) {
  "use strict";

  const PACK_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
  const PLAN_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
  const PERIODS = ["month", "year"];
  const KINDS = ["free", "exam", "bundle"];
  const BILLING = ["none", "order", "subscription"];
  const DASH = "₹—";

  function validate(P) {
    const out = [];
    if (!P || typeof P !== "object") return ["not an object"];
    if (P.currency !== "INR") out.push("currency must be INR (other regions are an open decision)");
    const f = P.free || {};
    if (!Number.isInteger(f.dailyQuestions) || f.dailyQuestions < 1) out.push("free.dailyQuestions must be a whole number above 0");
    if (!Number.isInteger(f.mocksPerMonthPerExam) || f.mocksPerMonthPerExam < 0) out.push("free.mocksPerMonthPerExam must be a whole number");
    if (!Array.isArray(P.freePacks) || !P.freePacks.includes("sat")) out.push("freePacks must include sat (SAT stays free)");
    if (!Number.isInteger(P.adultAge) || P.adultAge < 18) out.push("adultAge must be at least 18");
    const ids = new Set();
    for (const p of P.plans || []) {
      if (!PLAN_RE.test(String(p.id || ""))) out.push("bad plan id " + p.id);
      if (ids.has(p.id)) out.push("plan id twice: " + p.id);
      ids.add(p.id);
      if (!KINDS.includes(p.kind)) out.push(p.id + ": bad kind");
      if (!BILLING.includes(p.billing)) out.push(p.id + ": bad billing");
      if (p.kind === "free") continue;
      if (!PERIODS.includes(p.period)) out.push(p.id + ": bad period");
      if (!Number.isInteger(p.amountPaise) || p.amountPaise < 100) out.push(p.id + ": amountPaise must be at least 100 (₹1)");
      if (typeof p.placeholder !== "boolean") out.push(p.id + ": placeholder must be true or false");
      if (p.billing === "subscription" && p.period !== "month") out.push(p.id + ": subscriptions are monthly");
    }
    if (!ids.has("free")) out.push("no free plan");
    return out;
  }

  const plan = (P, id) => ((P && P.plans) || []).find(p => p.id === id) || null;
  const paidPlans = (P) => ((P && P.plans) || []).filter(p => p.kind !== "free");

  function amountOf(P, id) {
    const p = plan(P, id);
    if (!p || p.kind === "free") return null;
    return { amount: p.amountPaise, currency: P.currency, placeholder: p.placeholder !== false };
  }

  function priceText(P, id) {
    const a = amountOf(P, id);
    if (!a) return id === "free" ? "₹0" : DASH;
    if (a.placeholder) return DASH;
    try {
      return new Intl.NumberFormat("en-IN", { style: "currency", currency: a.currency, maximumFractionDigits: a.amount % 100 ? 2 : 0 }).format(a.amount / 100);
    } catch (_) { return "₹" + (a.amount / 100); }
  }
  const periodText = (p) => (p && p.period === "year" ? "a year" : p && p.period === "month" ? "a month" : "");

  const isFreePack = (P, pack) => ((P && P.freePacks) || ["sat"]).includes(pack);

  function isAdult(birthYear, now, age) {
    const y = Number(birthYear);
    if (!Number.isInteger(y)) return false;
    const year = (now ? new Date(now) : new Date()).getFullYear();
    return year - y - 1 >= (age || 18);
  }

  // payer: { role: student | parent | child, birthYear }; target: null (for
  // themselves) or { childOfPayer: bool } (a child profile). Codes, which the
  // SQL purchase_check() returns too: child, no-birth-year, under-18,
  // parent-buys-for-child, not-your-child, students-buy-for-themselves.
  function purchaseProblem(payer, target, opts) {
    const o = opts || {};
    const p = payer || {};
    if (p.role === "child") return "child";
    if (!Number.isInteger(Number(p.birthYear)) || p.birthYear === null || p.birthYear === undefined) return "no-birth-year";
    if (!isAdult(p.birthYear, o.now, o.adultAge)) return "under-18";
    if (p.role === "parent") {
      if (!target) return "parent-buys-for-child";
      return target.childOfPayer ? null : "not-your-child";
    }
    return target ? "students-buy-for-themselves" : null;
  }
  // Child profiles and under-18s are never shown prices, offers or a nudge to
  // ask a parent (compliance P7 F5, F7): only these neutral words.
  const PROBLEM_TEXT = {
    child: "This account can't buy plans.",
    "no-birth-year": "Add your birth year to your account first.",
    "under-18": "This account can't buy plans.",
    "parent-buys-for-child": "Choose which child the plan is for.",
    "not-your-child": "You can buy plans only for your own child profiles.",
    "students-buy-for-themselves": "A plan you buy is for your own account.",
  };

  // A child profile, an under-18, or an account without a birth year: no plan
  // offers at all, only neutral limit messages (compliance P7 F5, F7).
  function noOffers(payer, opts) {
    const p = payer || {};
    if (p.role === "parent") return false;
    return p.role === "child" || !isAdult(p.birthYear, opts && opts.now, opts && opts.adultAge);
  }
  // The free tier's limits may apply only with a live Razorpay key AND every
  // price set (compliance P7 F12): a test key or a placeholder price never
  // caps anyone, as nobody could pay.
  function paywallReady(keyId, P) {
    return /^rzp_live_[A-Za-z0-9]+$/.test(String(keyId || "")) && paidPlans(P).length > 0 && paidPlans(P).every(p => p.placeholder === false);
  }
  // "2 mock test papers" for an exam (plans.json mockPapers, checked against
  // core/mock.js papers() by tests/payments-test.js).
  function mockPapersText(P, pack) {
    const n = Number(((P && P.mockPapers) || {})[pack]) || 0;
    return n ? n + " mock test paper" + (n === 1 ? "" : "s") : "";
  }

  const time = (v) => (v === null || v === undefined ? null : typeof v === "number" ? v : Date.parse(v));
  function active(rows, now) {
    const t = time(now === undefined ? Date.now() : now);
    return (rows || []).filter(r => r && time(r.starts_at) <= t && (r.ends_at === null || r.ends_at === undefined || time(r.ends_at) > t));
  }
  function entitledTo(rows, pack, now) {
    return active(rows, now).some(r => r.pack_id === null || r.pack_id === undefined || r.pack_id === pack);
  }
  // The billing section: what is in force, the bundle first, then the plan
  // that runs longest. { plan, pack, endsAt, autoRenew, cancelled, rows } or null.
  function summary(rows, now) {
    const list = active(rows, now).slice().sort((a, b) => {
      const ab = a.pack_id ? 1 : 0, bb = b.pack_id ? 1 : 0;
      if (ab !== bb) return ab - bb;
      return (time(b.ends_at) || Infinity) - (time(a.ends_at) || Infinity);
    });
    if (!list.length) return null;
    const r = list[0];
    return { plan: r.plan, pack: r.pack_id || null, endsAt: r.ends_at || null, autoRenew: !!r.auto_renew, cancelled: !!r.cancelled_at, rows: list };
  }

  // A yearly plan runs 365 days and a month 31 (Razorpay's subscription sets
  // the real end of each monthly period: the webhook uses its current_end).
  function periodEnd(start, period) {
    const t = time(start);
    const days = period === "year" ? 365 : 31;
    return new Date(t + days * 86400000).toISOString();
  }

  // Free-tier usage on this device (core/plans.js keeps it in xp.pf.usage):
  // { day, q, mocks: { <pack>: { month, n } } }.
  function cleanUsage(u) {
    const x = u && typeof u === "object" ? u : {};
    return { day: typeof x.day === "string" ? x.day : "", q: Number.isInteger(x.q) && x.q > 0 ? x.q : 0,
      mocks: x.mocks && typeof x.mocks === "object" && !Array.isArray(x.mocks) ? x.mocks : {} };
  }
  function freeLeft(usage, P, day, month, pack) {
    const u = cleanUsage(usage);
    const f = (P && P.free) || { dailyQuestions: 20, mocksPerMonthPerExam: 1 };
    const q = u.day === day ? u.q : 0;
    const m = u.mocks[pack] && u.mocks[pack].month === month ? Number(u.mocks[pack].n) || 0 : 0;
    return { questions: Math.max(0, f.dailyQuestions - q), mocks: Math.max(0, f.mocksPerMonthPerExam - m) };
  }
  function noteQuestion(usage, day) {
    const u = cleanUsage(usage);
    return { ...u, day, q: (u.day === day ? u.q : 0) + 1 };
  }
  function noteMock(usage, month, pack) {
    const u = cleanUsage(usage);
    const m = u.mocks[pack] && u.mocks[pack].month === month ? Number(u.mocks[pack].n) || 0 : 0;
    return { ...u, mocks: { ...u.mocks, [pack]: { month, n: m + 1 } } };
  }

  const PLANS_CORE = {
    PACK_RE, PLAN_RE, PERIODS, DASH, PROBLEM_TEXT,
    validate, plan, paidPlans, amountOf, priceText, periodText, isFreePack, isAdult, purchaseProblem, noOffers, paywallReady, mockPapersText,
    active, entitledTo, summary, periodEnd, cleanUsage, freeLeft, noteQuestion, noteMock,
  };
  root.PLANS_CORE = PLANS_CORE;
  if (typeof module !== "undefined" && module.exports) module.exports = PLANS_CORE;
})(typeof self !== "undefined" ? self : globalThis);
