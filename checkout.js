/*
 * checkout.html (platform P7, plans and payments): pays for one plan with
 * Razorpay Checkout, in TEST MODE until the owner sets live keys.
 *
 *   checkout.html?plan=<plans.json id>[&pack=<exam>][&child=<child's user id>]
 *
 * 1. Who is paying (backend.currentUser): an adult student for themselves, or
 *    a parent for one of their children (plans-core.js purchaseProblem(); the
 *    server checks again in purchase_check()). An under-18 or a child profile
 *    gets a message and no pay button.
 * 2. "Continue to payment": the "payments" Edge Function creates the order
 *    (yearly) or subscription (monthly) at Razorpay, with the amount from its
 *    own copy of plans.json, never from this page.
 * 3. Razorpay Checkout (https://checkout.razorpay.com/v1/checkout.js, loaded
 *    only now, and only when config.js has RAZORPAY_KEY_ID; this page's CSP
 *    allows it, the app's pages don't) takes the payment; its handler answer
 *    goes to the function ("confirm"), which verifies the signature and
 *    grants the plan. The webhook does the same; whichever is second changes
 *    nothing.
 * In a demo deployment nothing is charged: the page says payments are off.
 * With FEATURES.plans false (PRODUCTION today) it says so at once and does
 * nothing else.
 * On a local copy with the mock backend, a test checkout stands in for
 * Razorpay (backend.mockPayOrder).
 */
(function () {
  "use strict";
  const RAZORPAY_JS = "https://checkout.razorpay.com/v1/checkout.js";
  const $ = (id) => document.getElementById(id);
  const B = window.SATPREP_BACKEND;
  const PC = window.PLANS_CORE;
  const cfg = window.SATPREP_CONFIG || {};
  const BRAND = window.SATPREP_BRAND || { name: "The app" };
  const q = new URLSearchParams(location.search);
  const mockParam = q.get("backend") === "mock" ? "backend=mock" : "";
  // Compliance P7 N1: the plan, exam and a child's user id leave the address
  // at once (kept in memory above), long before Razorpay's script could load
  // and read location.href; a reload simply asks to choose a plan again.
  try { if (location.search) history.replaceState(null, "", location.pathname + location.hash); } catch (_) {}
  const back = (paid) => "./" + ((paid || mockParam) ? "?" + [paid ? "paid=1" : "", mockParam].filter(Boolean).join("&") : "");

  try {
    const dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-font-size", "m");
  } catch (_) {}
  $("coBack").href = back(false);

  const text = (t) => { $("coText").textContent = t; };
  const error = (t) => { const e = $("coError"); e.textContent = t; e.hidden = !t; };
  const stop = (title, t) => { $("coTitle").textContent = title; text(t); $("coPay").hidden = true; $("coTerms").hidden = true; };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Razorpay Checkout couldn't load"));
      document.head.appendChild(s);
    });
  }
  // The ® and ™ go because no page footer here carries the College Board
  // footnote. If a SAT plan is ever sold, keep them (first-use ® rule) and
  // bring the footnote back to checkout.html (compliance r10 finding 1).
  function examName(id) { const e = (window.EXAM_CATALOG || []).find(x => x.id === id); return e ? String(e.name).replace(/[®™]/g, "") : id; }

  let be, user, plan, P, kid;
  function done(res) {
    $("coFake").hidden = true;
    $("coPay").hidden = true;
    $("coTerms").hidden = true;
    if (res && (res.state === "granted" || res.state === "already")) {
      $("coTitle").textContent = "Payment received";
      text(`Thank you. ${plan.name}${kid ? " for " + kid.name : ""} is unlocked. We've emailed you a confirmation.`);
      $("coBack").href = back(true);
      $("coBack").className = "btn btn-primary";
      $("coBack").textContent = "Back to the app";
      $("coTitle").focus();
    } else if (res && res.state === "pending") {
      stop("Payment processing", "Razorpay is still confirming this payment. Your plan unlocks as soon as it does; you'll get an email.");
    } else {
      error("The payment didn't go through, and nothing was charged. You can try again.");
      $("coPay").hidden = false;
      $("coPay").disabled = !$("coAdult").checked;
    }
  }

  async function pay() {
    error("");
    $("coPay").disabled = true;
    let order;
    try {
      order = await be.createOrder({ plan: plan.id, pack: q.get("pack") || null, child: q.get("child") || null });
    } catch (e) {
      $("coPay").disabled = false;
      const m = { "payments-off": "Payments aren't available here yet.", "prices-not-set": "Prices aren't set yet, so this plan can't be bought yet.",
        "purchase-refused": e.message, "price-mismatch": e.message, network: "Check your connection and try again." };
      error(m[e.code] || "Something went wrong. Please try again.");
      return;
    }
    // A test may ask for the real Checkout path with a mock order (tests/payments-test.js stubs the script).
    const forceScript = !!(window.SATPREP_TEST_HOOK && window.SATPREP_TEST_HOOK.razorpayScript);
    if (order.mock && !forceScript) {
      $("coFake").hidden = false;
      $("coPay").hidden = true;
      const ref = order.order_id || order.subscription_id;
      $("coFakePay").onclick = async () => { const r = await be.mockPayOrder(ref, true); done(await be.confirmPayment(r.fields).catch(() => r)); };
      $("coFakeFail").onclick = async () => { await be.mockPayOrder(ref, false).catch(() => null); $("coFake").hidden = true; done({ state: "failed" }); };
      return;
    }
    try { await loadScript(RAZORPAY_JS); } catch (e) { $("coPay").disabled = false; error("Razorpay Checkout couldn't load. Check your connection and try again."); return; }
    const rz = new window.Razorpay({
      key: order.key_id,
      ...(order.subscription_id ? { subscription_id: order.subscription_id } : { order_id: order.order_id, amount: order.amount, currency: order.currency }),
      name: BRAND.name,
      description: plan.name + (order.pack ? " · " + examName(order.pack) : "") + (order.test_mode ? " (test mode)" : ""),
      theme: { color: "#1e1b3a" },
      handler: async (resp) => {
        text("Confirming your payment…");
        try { done(await be.confirmPayment(resp)); } catch (e) { done({ state: "pending" }); }
      },
      modal: { ondismiss: () => { $("coPay").disabled = !$("coAdult").checked; text("Payment cancelled: nothing was charged."); } },
    });
    rz.on("payment.failed", () => { error("The payment failed and nothing was charged. You can try again, perhaps with another method."); });
    rz.open();
  }

  // FEATURES.plans as core/plans.js flags() reads it (the tests' hook first).
  // Only an explicit false counts: null keeps the old defaults below.
  function plansOff() {
    const hook = (window.SATPREP_TEST_HOOK && window.SATPREP_TEST_HOOK.features) || {};
    const f = cfg.FEATURES || {};
    return typeof hook.plans === "boolean" ? !hook.plans : f.plans === false;
  }

  (async function start() {
    if (!B || !PC) return stop("Checkout", "This page couldn't start.");
    // Plans off (PRODUCTION until prices are set): the page is published but
    // nothing links to it, so it stops before sign-in or any family check
    // (compliance r11 N6). The demo keeps its own message.
    if (plansOff() && !B.isDemo()) return stop("Payments aren't set up yet", "Plans can't be bought yet. Your practice is unchanged.");
    be = B.create();
    try { await be.init(); user = await be.currentUser(); } catch (e) { user = null; }
    if (!user) return stop("Sign in to continue", "Open the app and sign in. An adult chooses a plan from Plans in Settings, a parent from their parent page.");
    if (B.isDemo()) return stop("Payments are off in this demo", "Nothing is charged here, and every exam stays unlocked.");
    // The family lock (20261126000001): a parent buys only from a session unlocked
    // with the parent PIN; never from a child's practice (the server refuses too).
    if (user.role === "parent" && typeof be.familySessionState === "function") {
      let st = null;
      try { st = await be.familySessionState(); } catch (e) { st = e && e.code === "feature-off" ? { unlocked: true } : null; }
      // A child's practice: the neutral refusal, with no nudge to ask a parent
      // (compliance P7 F5/F7, r11 N6; ASCI Code ch. III).
      if (!st || st.child) return stop("This plan can't be bought here", PC.PROBLEM_TEXT.child);
      if (!st.unlocked) return stop("Enter your parent PIN first", "Open the app, choose “Parent or guardian” under “Who's practising?”, then choose a plan on your parent page.");
    }
    if (be.kind === "supabase" && !cfg.RAZORPAY_KEY_ID) return stop("Payments aren't set up yet", "Plans can't be bought yet. Your practice is unchanged.");
    try { P = await B.loadPlans(); } catch (e) { return stop("Checkout", "The plans couldn't load. Check your connection and try again."); }
    plan = PC.plan(P, q.get("plan") || "");
    if (!plan || plan.kind === "free") return stop("Checkout", "Choose a plan first, from Plans in Settings.");
    const childId = q.get("child");
    if (childId) {
      try { kid = (await be.listChildren()).find(k => k.userId === childId) || null; } catch (_) { kid = null; }
    }
    const why = PC.purchaseProblem({ role: user.role, birthYear: user.profile && user.profile.birthYear }, childId ? { childOfPayer: !!kid } : null);
    if (why) return stop("This plan can't be bought here", PC.PROBLEM_TEXT[why] || "");
    const pack = plan.kind === "exam" ? q.get("pack") : null;
    if (plan.kind === "exam" && (!pack || !PC.PACK_RE.test(pack) || PC.isFreePack(P, pack))) return stop("Checkout", "Choose an exam for this plan first.");
    // What the plan includes, at the point of sale (compliance P7 F10).
    const included = pack ? "Practice questions" + (PC.mockPapersText(P, pack) ? "; " + PC.mockPapersText(P, pack) : "")
      : "Every exam on sale";
    const rows = [["Plan", plan.name], ...(pack ? [["Exam", examName(pack)]] : []), ["What's included", included], ["What it changes", "No daily limit on practice, no monthly limit on mock tests"], ...(kid ? [["For", kid.name]] : []),
      ["Price", PC.priceText(P, plan.id) + " " + PC.periodText(plan)]];
    $("coSummary").innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd></dd></div>`).join("");
    [...$("coSummary").querySelectorAll("dd")].forEach((dd, i) => { dd.textContent = rows[i][1]; });
    $("coSummary").hidden = false;
    $("coTitle").textContent = "Checkout";
    text(PC.amountOf(P, plan.id).placeholder ? "Prices aren't set yet (shown as ₹—): in test mode the payment uses a placeholder amount, and no real money moves." : "Check the plan, then continue to Razorpay to pay.");
    $("coRenew").textContent = plan.billing === "subscription" ? "Renews every month until you cancel (Settings, Plan and billing). Razorpay may ask you to approve the monthly payment (UPI Autopay or card)." : "One payment; it doesn't renew by itself.";
    $("coRefunds").textContent = (P.terms && P.terms.cancelRefund) || "";
    $("coAdultText").textContent = kid ? `I'm ${kid.name}'s parent or guardian, I'm 18 or older, and I'm paying for this plan.` : "I'm 18 or older, and I'm paying for this plan myself.";
    $("coTerms").hidden = false;
    $("coPay").hidden = false;
    $("coAdult").addEventListener("change", () => { $("coPay").disabled = !$("coAdult").checked; });
    $("coPay").addEventListener("click", pay);
  })();
})();
