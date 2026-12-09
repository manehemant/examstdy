/*
 * Plans, the free tier and billing in the app (platform P7, ops/backlog.md).
 * Prices are data: supabase/functions/_shared/plans.json (the one place they
 * live); the rules are supabase/functions/_shared/plans-core.js, shared with
 * the payments Edge Functions. Loaded on every page load (index.html), for
 * students and parents alike; it does nothing until a flag below is on.
 *
 * Flags (config.js FEATURES; a test may set SATPREP_TEST_HOOK.features):
 *   plans    the Plans page and "Plan and billing" in Settings (and the
 *            parent page's plan buttons). Default: on in a demo deployment
 *            and with real accounts; off on a local test page. config.js
 *            PRODUCTION sets it false until prices are set (compliance F15).
 *   paywall  the free tier's limits. Default: on only with real accounts, a
 *            LIVE Razorpay key (rzp_live_) and every price in plans.json set
 *            (placeholder: false), so no one is ever capped with no way to
 *            pay, and a test key never caps anyone (compliance F12; plans-core
 *            paywallReady()). Never on in a demo: everything there stays
 *            unlocked, as before. Preview it anyway with ?paywall=preview in
 *            the address (this tab only; ?paywall=off ends it): the caps and
 *            upgrade cards then work on the demo's device-only counts, and
 *            Buy says payments are off.
 *
 * The free tier (plans.json "free"): dailyQuestions practice questions a day
 * across every exam but the SAT (whose practice stays exactly as it was:
 * never counted, never capped), and mocksPerMonthPerExam mock tests started
 * per exam per calendar month. A paid plan (entitlements, from the server:
 * the student's own rows) lifts both for its exam, or for every exam (the
 * bundle). Checked when a set or a mock starts, never in the middle of one:
 * core/runner.js start() asks gatePractice() and gets the set's length (a set
 * is shortened to the questions left today), core/mock.js open() asks
 * gateMock(); when nothing is left the workspace shows an upgrade card
 * instead. The counts are kept on this device (xp.pf.usage, device only, see
 * core/storage-keys.js): a soft limit, like any limit on content a static
 * site serves; the server-side one comes with premium content behind signed
 * URLs (ops/platform-plan.md, section 3).
 *
 * Child profiles and under-18s (compliance F5, F7) never see prices, plans
 * or a nudge to ask a parent: at a limit they get a neutral message ("You've
 * reached today's practice limit. More tomorrow."), the Plans dialog doesn't
 * open for them, and their billing section shows only their current plan.
 * Plans are shown only to adults and on the parent page, where a parent can
 * also cancel a child's monthly plan (cancellable(): the payer's own payments
 * rows with a subscription, whoever the plan is for).
 *
 * Buying: an adult student for themselves, or a parent for one of their
 * child profiles; never an under-18 or a child profile (plans-core.js
 * purchaseProblem(), checked again by the server). Buy opens checkout.html
 * (the only page that loads Razorpay's script; its own CSP allows it), which
 * returns here with ?paid=1.
 *
 *   PLANS.flags()                 { plans, paywall, demo, preview }
 *   PLANS.active()                the paywall is on (sync; runner and mock ask first)
 *   PLANS.gatePractice(pack, n)   Promise<{ length, count }>: length 0 = blocked (card shown)
 *   PLANS.notePractice(pack)      one free-tier question answered (when count was true)
 *   PLANS.gateMock(pack)          Promise<{ ok, count }>
 *   PLANS.noteMock(pack)          a free-tier mock started
 *   PLANS.openPricing({ child, pack })  the Plans dialog (child: { id: user id, name })
 *   PLANS.renderBilling()         "Plan and billing" in Settings
 *   PLANS.state()                 { P, rows } once loaded (tests)
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PC = () => root.PLANS_CORE;
  const USAGE_KEY = "xp.pf.usage";
  const PREVIEW_KEY = "satprep:paywall-preview";
  const REGISTRY_SRC = "packs/registry.js?v=22"; // as index.html loads it (scholar-fixes7 task 3)
  const STALE_MS = 5 * 60000;

  // ?paywall=preview / ?paywall=off: the preview, for this tab (no effect while FEATURES.plans is false).
  try {
    const q = new URLSearchParams(location.search).get("paywall");
    if (q === "preview") sessionStorage.setItem(PREVIEW_KEY, "1");
    if (q === "off") sessionStorage.removeItem(PREVIEW_KEY);
  } catch (_) {}

  function flags() {
    const cfg = root.SATPREP_CONFIG || {};
    const f = cfg.FEATURES || {};
    const hook = (root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.features) || {};
    const B = root.SATPREP_BACKEND;
    const pick = B && B.choose ? B.choose() : { kind: "mock", demo: false };
    const demo = !!pick.demo, real = pick.kind === "supabase";
    let preview = false;
    try { preview = sessionStorage.getItem(PREVIEW_KEY) === "1"; } catch (_) {}
    const choose = (k, dflt) => (typeof hook[k] === "boolean" ? hook[k] : typeof f[k] === "boolean" ? f[k] : dflt);
    // Plans switched off (PRODUCTION until prices are set): the preview does nothing (compliance P7 N6).
    if (choose("plans", null) === false) preview = false;
    // Default (compliance P7 F12): real accounts, a live key (rzp_live_) and
    // every price set; a test key or a placeholder price never caps anyone.
    const live = real && !demo && PC() && PC().paywallReady(cfg.RAZORPAY_KEY_ID, cache && cache.P);
    const paywall = choose("paywall", preview || !!live);
    return { plans: choose("plans", demo || real || preview || paywall), paywall, demo, preview, real };
  }
  const active = () => flags().paywall;
  // With a live key, plans.json loads at once so the default above can see the prices.
  try {
    const cfg0 = root.SATPREP_CONFIG || {};
    if (/^rzp_live_/.test(String(cfg0.RAZORPAY_KEY_ID || "")) && root.SATPREP_BACKEND && root.SATPREP_BACKEND.choose().kind === "supabase") {
      root.SATPREP_BACKEND.loadPlans().then(P => { if (!cache) cache = { P, rows: [], at: 0 }; }).catch(() => null);
    }
  } catch (_) {}

  const acct = () => root.SATPREP_ACCOUNT || {};
  const me = () => (acct().user ? acct().user() : null);
  const backend = () => acct().backend || null;

  // ── Plans and entitlements, loaded when first needed ──
  let cache = null;   // { P, rows, at }
  async function ready(force) {
    const B = root.SATPREP_BACKEND;
    if (!cache || !cache.P) cache = { P: await B.loadPlans(), rows: [], at: 0 };
    const be = backend();
    if (be && me() && (force || Date.now() - cache.at > STALE_MS)) {
      try { cache.rows = await be.loadEntitlements(); cache.at = Date.now(); } catch (e) { /* offline: the last rows stand */ }
    }
    return cache;
  }
  // No plan offers for this account (a child profile or an under-18), nor for
  // an under-18 practising without an account (adults first, account.js).
  const minor = () => { if (root.SATPREP_DEVICE_GUEST) return true; const u = me(); return !!u && PC().noOffers({ role: u.role, birthYear: u.profile && u.profile.birthYear }); };
  const myRows = (rows) => { const u = me(); return (rows || []).filter(r => !u || !r.user_id || r.user_id === u.id); };

  // ── The free tier's counts on this device (xp.pf.usage) ──
  const pad = (n) => String(n).padStart(2, "0");
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const month = () => today().slice(0, 7);
  function readUsage() { try { return PC().cleanUsage(JSON.parse(localStorage.getItem(USAGE_KEY) || "null")); } catch (_) { return PC().cleanUsage(null); } }
  function writeUsage(u) { try { localStorage.setItem(USAGE_KEY, JSON.stringify(u)); } catch (_) {} }

  // Never capped: a visitor's own 10 questions (core/runner.js guest mode),
  // an under-18 practising without an account (adults first), the SAT, and a
  // paid plan's exam.
  async function freeFor(pack) {
    if (!active() || root.SATPREP_GUEST || root.SATPREP_DEVICE_GUEST) return null;
    let c;
    try { c = await ready(); } catch (e) { console.warn("plans didn't load: " + e); return null; }
    if (PC().isFreePack(c.P, pack) || PC().entitledTo(myRows(c.rows), pack)) return null;
    return PC().freeLeft(readUsage(), c.P, today(), month(), pack);
  }
  async function gatePractice(pack, length) {
    const left = await freeFor(pack);
    if (!left) return { length, count: false };
    if (left.questions <= 0) { showUpgrade("questions", pack); return { length: 0, count: false }; }
    hideUpgrade(true);
    return { length: Math.min(length || left.questions, left.questions), count: true };
  }
  function notePractice() { writeUsage(PC().noteQuestion(readUsage(), today())); }
  async function gateMock(pack) {
    const left = await freeFor(pack);
    if (!left) return { ok: true, count: false };
    if (left.mocks <= 0) { showUpgrade("mocks", pack); return { ok: false, count: false }; }
    return { ok: true, count: true };
  }
  function noteMock(pack) { writeUsage(PC().noteMock(readUsage(), month(), pack)); }

  // ── The upgrade card (on the exam's workspace, #ehPractice) ──
  function examName(id) {
    const e = (root.EXAM_CATALOG || []).find(x => x.id === id);
    return e ? String(e.name).replace(/[®™]/g, "") : id;
  }
  function nextMonthText() {
    const d = new Date(); const n = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    try { return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long" }).format(n); } catch (_) { return "next month"; }
  }
  function upgradeHtml(kind, pack) {
    const P = cache && cache.P;
    const f = (P && P.free) || { dailyQuestions: 20, mocksPerMonthPerExam: 1 };
    const name = esc(examName(pack));
    // A child profile or an under-18 (compliance P7 F5, F7): a neutral message,
    // no prices, no plans, no nudge to ask anyone.
    if (minor()) {
      const t = kind === "questions" ? "You've reached today's practice limit. More tomorrow." : `You've reached this month's mock test limit for ${name}. More on ${esc(nextMonthText())}.`;
      return `<section class="eh-card pl-upgrade pl-limit" id="plUpgrade" role="status" aria-labelledby="plUpgradeTitle" tabindex="-1">` +
        `<h2 class="eh-card-title" id="plUpgradeTitle">${t}</h2>` +
        `<div class="pl-actions"><button type="button" class="btn btn-secondary" data-pl="dismiss">OK</button></div></section>`;
    }
    const papers = PC().mockPapersText(P, pack);
    const title = kind === "questions" ? "That's today's free practice" : `Your free ${name} mock this month is used`;
    const text = kind === "questions"
      ? `The free plan has ${f.dailyQuestions} practice questions a day across your exams. Your answers so far are saved. Come back tomorrow for ${f.dailyQuestions} more, or remove the daily limit for ${name} with a plan.`
      : `The free plan has ${f.mocksPerMonthPerExam} mock test a month for each exam; the next one opens on ${esc(nextMonthText())}. Practice sets are still here, or remove the monthly limit on ${name} mock tests${papers ? " (" + esc(papers) + ")" : ""} with a plan.`;
    return `<section class="eh-card pl-upgrade" id="plUpgrade" role="status" aria-labelledby="plUpgradeTitle" tabindex="-1">` +
      `<h2 class="eh-card-title" id="plUpgradeTitle">${title}</h2><p>${text}</p>` +
      `<div class="pl-actions">${flags().plans ? `<button type="button" class="btn btn-primary" data-pl="pricing" data-pack="${esc(pack)}">See plans</button>` : ""}<button type="button" class="btn btn-secondary" data-pl="dismiss">Not now</button></div></section>`;
  }
  // Where the student is (tester bug 2): the results screen's "New set like
  // this" shows the card there, above its buttons; otherwise the workspace.
  // The card takes focus (role=status announces it); "Not now" gives focus
  // back to the button that asked (tester bug 3).
  let opener = null;
  function showUpgrade(kind, pack) {
    // The visit counts (track.js): the free plan's limit was reached.
    if (root.TRACK) root.TRACK.event("free_limit_reached", { exam: pack });
    const results = $("pfResults");
    const onResults = results && !results.hidden;
    const box = onResults ? results.querySelector(".result-actions") : $("ehPractice");
    if (!box) return;
    const act = document.activeElement;
    opener = act && act !== document.body && act.id !== "plUpgrade" && !(act.closest && act.closest("#plUpgrade")) ? act : opener;
    hideUpgrade(true);
    box.insertAdjacentHTML(onResults ? "beforebegin" : "afterbegin", upgradeHtml(kind, pack));
    const card = $("plUpgrade");
    if (card) { card.scrollIntoView({ block: "nearest" }); card.focus({ preventScroll: true }); }
  }
  function hideUpgrade(quiet) {
    const c = $("plUpgrade");
    if (!c) return;
    const hadFocus = c.contains(document.activeElement);
    c.remove();
    if (quiet || !hadFocus) return;
    const back = opener && opener.isConnected && opener.getClientRects().length ? opener
      : document.querySelector("#ehPractice:not([hidden]) [data-pf-auto]") || $("pfHome") || $("ehTitle");
    if (back) back.focus({ preventScroll: false });
  }

  // ── The Plans dialog ──
  let registryLoad = null;
  function loadRegistry() {
    if (Array.isArray(root.EXAM_CATALOG)) return Promise.resolve();
    if (!registryLoad) {
      registryLoad = new Promise((res) => {
        const s = document.createElement("script");
        s.src = REGISTRY_SRC; s.onload = res; s.onerror = res;
        document.head.appendChild(s);
      });
    }
    return registryLoad;
  }
  // A paused exam (registry paused: true) is on sale nowhere (core/exam-router.js paused).
  const isPaused = (e) => (root.EXAM_ROUTER && root.EXAM_ROUTER.paused ? root.EXAM_ROUTER.paused(e.id) : e.paused === true);
  function sellable(P) { return (root.EXAM_CATALOG || []).filter(e => !isPaused(e) && !PC().isFreePack(P, e.id)); }

  function dialog() {
    let d = $("plansDialog");
    if (d) return d;
    d = document.createElement("dialog");
    d.id = "plansDialog";
    d.className = "settings-dialog plans-dialog";
    d.setAttribute("aria-labelledby", "plansTitle");
    document.body.appendChild(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    return d;
  }
  let target = null;   // { child: { id, name } | null, pack }
  async function openPricing(opts) {
    const o = opts || {};
    // Plans are shown only to adults and on the parent page (compliance P7 F5),
    // and only while Plans is on (N6).
    if (minor() || !flags().plans) return;
    target = { child: o.child || null, pack: o.pack || null };
    const d = dialog();
    d.innerHTML = `<div class="settings-form"><div class="settings-head"><h2 id="plansTitle" class="settings-title">Plans</h2><button type="button" class="icon-btn" data-pl="close" aria-label="Close plans">✕</button></div><p role="status">Loading plans…</p></div>`;
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
    let c;
    try { await loadRegistry(); c = await ready(true); } catch (e) {
      d.querySelector("[role=status]").textContent = "Plans couldn't load. Check your connection and try again.";
      return;
    }
    d.innerHTML = pricingHtml(c.P);
    const first = d.querySelector("#plansTitle");
    if (first) first.focus({ preventScroll: true });
  }
  function pricingHtml(P) {
    const F = flags();
    const f = P.free;
    const exams = sellable(P);
    const ready = exams.filter(e => e.practice === "ready");
    const plan = (id) => PC().plan(P, id);
    const price = (id) => `<b class="pl-price">${esc(PC().priceText(P, id))}</b> ${esc(PC().periodText(plan(id)))}`;
    const placeholder = PC().paidPlans(P).some(p => p.placeholder);
    const u = me();
    const forChild = target && target.child;
    const why = PC().purchaseProblem(u ? { role: u.role, birthYear: u.profile && u.profile.birthYear } : null, forChild ? { childOfPayer: true } : null);
    // What a plan includes: practice questions and the exam's mock test papers;
    // an exam with no practice yet has its pattern and syllabus and isn't on sale (owner,
    // 2026-11-21: no "coming soon" copy).
    const included = (e) => e.practice !== "ready" ? "Exam pattern and syllabus."
      : PC().mockPapersText(P, e.id) ? "Practice questions; " + PC().mockPapersText(P, e.id) + "." : "Practice questions.";
    const rows = exams.map(e => `<tr data-pl-exam="${esc(e.id)}"><th scope="row">${esc(examName(e.id))}</th>` +
      `<td data-label="Included">${esc(included(e))}</td>` +
      `<td data-label="Monthly">${e.practice === "ready" ? price("exam-monthly") : "–"}</td><td data-label="Yearly">${e.practice === "ready" ? price("exam-yearly") : "–"}</td></tr>`).join("");
    const opt = (id) => `<label class="pl-choice"><input type="radio" name="plPlan" value="${esc(id)}"${id === "exam-yearly" ? " checked" : ""} /> <span>${esc(plan(id).name)}: ${esc(PC().priceText(P, id))} ${esc(PC().periodText(plan(id)))}${plan(id).billing === "subscription" ? ", renews monthly until you cancel" : ", doesn't renew by itself"}</span></label>`;
    const buyBox = why && why !== "parent-buys-for-child"
      ? `<p class="pl-ask" id="plWhy">${esc(PC().PROBLEM_TEXT[why] || "")}</p>`
      : why === "parent-buys-for-child"
        ? `<p class="pl-ask" id="plWhy">Plans are for your children's practice: choose a child's “Plan” button on your parent page.</p>`
        : `<form class="pl-buy" id="plBuy" novalidate><h3 class="pl-sub">Choose a plan${forChild ? " for " + esc(forChild.name) : ""}</h3>` +
          `<fieldset class="pl-choices"><legend class="sr-only">Plan</legend>${["exam-monthly", "exam-yearly", "all-monthly", "all-yearly"].filter(plan).map(opt).join("")}</fieldset>` +
          `<label class="field" id="plExamField"><span class="field-sub">Exam</span><select name="pack" class="field-input">${ready.map(e => `<option value="${esc(e.id)}"${target && target.pack === e.id ? " selected" : ""}>${esc(examName(e.id))}</option>`).join("")}</select></label>` +
          `<p class="field-error" id="plError" role="alert" hidden></p>` +
          `<button type="submit" class="btn btn-primary" id="plBuyGo">Continue to payment</button>` +
          (F.demo ? `<p class="field-note">Demo: payments are off, nothing is charged, and every exam stays unlocked.</p>` : "") + `</form>`;
    return `<div class="settings-form pl-pricing"><div class="settings-head"><h2 id="plansTitle" class="settings-title" tabindex="-1">Plans${forChild ? " for " + esc(forChild.name) : ""}</h2><button type="button" class="icon-btn" data-pl="close" aria-label="Close plans">✕</button></div>` +
      (placeholder ? `<p class="pl-note" id="plPlaceholder">Prices aren't set yet, so they show as ${esc(PC().DASH)}.</p>` : "") +
      `<section class="pl-free" aria-labelledby="plFreeTitle"><h3 class="pl-sub" id="plFreeTitle">Free</h3>` +
      `<p>${f.dailyQuestions} practice questions a day across your exams, and ${f.mocksPerMonthPerExam} mock test a month for each exam. PSAT™ and SAT® practice stays free, with no limit.</p></section>` +
      `<section aria-labelledby="plExamsTitle"><h3 class="pl-sub" id="plExamsTitle">One exam</h3><p>No daily limit on practice and no monthly limit on mock tests for the exam you choose, from the questions and mock test papers listed below.</p>` +
      `<div class="eh-table-wrap"><table class="eh-table pl-table" id="plTable"><thead><tr><th scope="col">Exam</th><th scope="col">What's included</th><th scope="col">Monthly</th><th scope="col">Yearly</th></tr></thead><tbody>${rows}</tbody></table></div></section>` +
      `<section aria-labelledby="plAllTitle"><h3 class="pl-sub" id="plAllTitle">All exams</h3><p>No daily limit on practice and no monthly limit on mock tests for every exam in the table that's on sale: ${price("all-monthly")} or ${price("all-yearly")}.</p></section>` +
      `<p class="pl-note" id="plLimits">A plan removes the free plan's limits on practice and mock tests. It isn't coaching, and it doesn't guarantee any score, rank or result.</p>` +
      buyBox +
      `<details class="pl-terms" id="plTerms"><summary>Cancelling and refunds</summary><p>${esc((P.terms && P.terms.cancelRefund) || "")}</p></details></div>`;
  }

  async function buy(form) {
    const err = $("plError");
    const plan = (form.querySelector("input[name=plPlan]:checked") || {}).value;
    const p = cache && PC().plan(cache.P, plan);
    const pack = p && p.kind === "exam" ? form.elements.pack.value : "";
    const show = (m) => { err.textContent = m; err.hidden = false; };
    if (!p) return show("Choose a plan.");
    const F = flags();
    if (F.demo || (!F.real && !(backend() && backend().isMock))) return show("Payments are off in this demo: nothing is charged, and every exam stays unlocked.");
    const q = new URLSearchParams({ plan: p.id });
    if (pack) q.set("pack", pack);
    if (target && target.child) q.set("child", target.child.id);
    const be = root.SATPREP_BACKEND && root.SATPREP_BACKEND.choose ? root.SATPREP_BACKEND.choose() : {};
    if (be.kind === "mock") q.set("backend", "mock");
    location.href = "checkout.html?" + q.toString();
  }

  // ── Plan and billing (Settings; a parent's own billing too) ──
  function dayText(iso) {
    try { return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)); } catch (_) { return String(iso).slice(0, 10); }
  }
  function planLabel(P, r) {
    const p = PC().plan(P, r.plan);
    const pack = r.pack_id !== undefined ? r.pack_id : r.pack;   // a row, or summary()'s { pack }
    return (p ? p.name : r.plan) + (pack ? " · " + examName(pack) : "");
  }
  // A payment for a plan whose price is still a placeholder shows "₹—", as
  // every other price does (tester note: test-mode payments use the placeholder amount).
  function paidText(P, x) {
    const a = PC().amountOf(P, x.plan);
    return a && a.placeholder ? PC().DASH + " (test payment)" : money(x.amount_paise, x.currency);
  }
  function money(paise, cur) {
    try { return new Intl.NumberFormat("en-IN", { style: "currency", currency: cur || "INR" }).format(paise / 100); } catch (_) { return "₹" + paise / 100; }
  }
  let payments = [];
  let pendingNote = "";   // shown by the next billing render (it survives the parent page redrawing)
  async function renderBilling() {
    const box = $("acctBilling");
    if (!box) return;
    const F = flags();
    const u = me();
    box.hidden = !F.plans || !u;
    if (box.hidden) return;
    box.innerHTML = `<h4 class="field-sub">Plan and billing</h4><p class="field-note" role="status">Loading…</p>`;
    let c;
    // A child's practice runs on the parent's session, so loadPayments() would
    // be the parent's: never fetched for a child or an under-18 (scholar-tests-11 bug 5).
    try { await loadRegistry(); c = await ready(true); payments = minor() ? [] : await backend().loadPayments().catch(() => []); } catch (e) {
      box.innerHTML = `<h4 class="field-sub">Plan and billing</h4><p class="field-note">Couldn't load your plan. Check your connection.</p>`;
      return;
    }
    box.innerHTML = billingHtml(c.P, myRows(c.rows), payments, u, c.rows);
    pendingNote = "";
  }
  // The monthly plans this payer can cancel (compliance P7 F1): their own
  // payments rows with a subscription whose plan still renews, whoever it is
  // for (a parent's are their children's).
  function cancellable(pays, allRows, u) {
    const subs = new Set((pays || []).filter(x => x.rzp_subscription_id && (!u || !x.payer_id || x.payer_id === u.id)).map(x => x.rzp_subscription_id));
    return PC().active(allRows || []).filter(r => r.auto_renew && subs.has(r.source_ref));
  }
  function billingHtml(P, rows, pays, u, allRows) {
    const F = flags();
    const s = PC().summary(rows);
    const f = P.free;
    const parent = u && u.role === "parent";
    const current = parent ? `<p id="plCurrent">Plans you buy are for your children: each child's card on your parent page shows theirs.</p>`
      : s ? `<p id="plCurrent">Current plan: <b>${esc(planLabel(P, s))}</b>. ${s.autoRenew ? "Renews on " + esc(dayText(s.endsAt)) + "." : s.endsAt ? (s.cancelled ? "Cancelled: access until " : "Access until ") + esc(dayText(s.endsAt)) + "." : "No end date."}</p>`
        : `<p id="plCurrent">Current plan: <b>Free</b> (${f.dailyQuestions} questions a day across your exams, ${f.mocksPerMonthPerExam} mock a month per exam; PSAT™ and SAT® practice is free, with no limit).${F.demo ? " In this demo every exam stays unlocked." : ""}</p>`;
    // A child profile or an under-18 (compliance P7 F5, F7; r11 N5): their own
    // plan line only. No payments list, amounts, payment references or cancel
    // buttons, whatever the Plans flag says.
    if (minor()) return `<h4 class="field-sub">Plan and billing</h4>${current}`;
    const kids = (root.PARENT_HOME && root.PARENT_HOME.childNames) ? root.PARENT_HOME.childNames() : {};
    const cancel = cancellable(pays, allRows || rows, u).map(r => `<button type="button" class="btn btn-secondary" data-pl="cancel" data-sub="${esc(r.source_ref)}">Cancel ${esc(planLabel(P, r))}${kids[r.user_id] ? " for " + esc(kids[r.user_id]) : ""}</button>`).join("");
    const paid = pays.filter(x => x.status === "paid" || x.status === "refunded");
    const list = paid.length
      ? `<ul class="pl-invoices" id="plInvoices">${paid.map(x => `<li><span>${esc(dayText(x.paid_at || x.created_at))}</span> <span>${esc(planLabel(P, x))}</span> <b>${esc(paidText(P, x))}</b>${x.status === "refunded" ? ' <span class="pl-tag">Refunded</span>' : ""} <span class="pl-ref">${esc(x.rzp_payment_id || "")}</span></li>`).join("")}</ul>` +
        `<p class="field-note">Payment confirmations; we email one for each payment.</p>`
      : `<p class="field-note" id="plInvoices">No payments yet.</p>`;
    return `<h4 class="field-sub">Plan and billing</h4>${current}` +
      (cancel ? `<div class="pl-actions">${cancel}</div><p class="field-note">Cancelling stops renewal; you keep access until the end of the period you've paid for.</p>` : "") +
      `<h5 class="pl-sub-sm">Payments</h5>${list}` +
      (parent || minor() ? "" : `<p><button type="button" class="btn btn-secondary" data-pl="pricing">See plans</button></p>`) +
      `<p class="field-note" id="plCancelNote" role="status"${pendingNote ? "" : " hidden"}>${esc(pendingNote)}</p>`;
  }
  async function cancel(btn) {
    const sub = btn.dataset.sub;
    if (!window.confirm("Cancel this plan? It stops renewing; you keep access until the end of the period you've paid for.")) return;
    btn.disabled = true;
    const note = $("plCancelNote");
    try {
      await backend().cancelSubscription(sub);
      await ready(true);
      pendingNote = "Cancelled. It won't renew; access lasts until the end of the period paid for.";
      // The parent page redraws its cards (the child's plan line) and its billing on this.
      try { document.dispatchEvent(new CustomEvent("plans:changed", { detail: { cancelled: sub } })); } catch (_) {}
      const pm = $("parentMain");
      if (!(root.PARENT_HOME && pm && !pm.hidden)) await renderBilling();
    } catch (e) {
      btn.disabled = false;
      const n = $("plCancelNote") || note;
      if (n) { n.textContent = "Couldn't cancel. Please try again, or write to us."; n.hidden = false; }
    }
  }

  // ── Wiring ──
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-pl]");
    if (!el) return;
    const act = el.dataset.pl;
    if (act === "pricing") openPricing({ pack: el.dataset.pack || null, child: el.dataset.child ? { id: el.dataset.child, name: el.dataset.childName || "" } : null });
    else if (act === "close") { const d = $("plansDialog"); if (d && d.open) d.close(); }
    else if (act === "dismiss") hideUpgrade();
    else if (act === "cancel") cancel(el);
  });
  document.addEventListener("change", (e) => {
    if (e.target && e.target.name === "plPlan") {
      const p = cache && PC().plan(cache.P, e.target.value);
      const f = $("plExamField"); if (f) f.hidden = !p || p.kind !== "exam";
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "plBuy") { e.preventDefault(); buy(e.target); }
  });
  // Settings: "Plan and billing" is filled each time the dialog opens.
  function watchSettings() {
    const d = $("settingsDialog");
    if (!d || typeof MutationObserver !== "function") return;
    new MutationObserver(() => { if (d.open) renderBilling(); }).observe(d, { attributes: true, attributeFilter: ["open"] });
  }
  // Words about paid plans elsewhere on the page (the delete-account dialog).
  // Only for adults with Plans on: never for a child profile or an under-18
  // (tester re-test 3). Set each time the delete dialog opens, once the account is known.
  function showPlanNotes() { const on = flags().plans && !minor(); for (const el of document.querySelectorAll("[data-plans-only]")) el.hidden = !on; }
  function watchDelete() {
    const d = $("deleteDialog");
    if (!d || typeof MutationObserver !== "function") return;
    new MutationObserver(() => { if (d.open) showPlanNotes(); }).observe(d, { attributes: true, attributeFilter: ["open"] });
  }
  function onReady() { watchSettings(); watchDelete(); showPlanNotes(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady); else onReady();
  // Back from checkout.html (?paid=1): the new plan is read from the server.
  try {
    if (new URLSearchParams(location.search).get("paid") === "1") {
      // Once the account is known (account.js signs in as the page starts).
      let tries = 0;
      const wait = setInterval(() => {
        if (!me() && ++tries < 60) return;
        clearInterval(wait);
        if (me()) ready(true).catch(() => null);
      }, 250);
      history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])paid=1(&|$)/, "$1").replace(/[?&]$/, "") + location.hash);
    }
  } catch (_) {}

  root.PLANS = {
    flags, active, gatePractice, notePractice, gateMock, noteMock, openPricing, renderBilling, hideUpgrade, cancellable,
    state: () => cache,
    refresh: () => ready(true),
  };
})(typeof self !== "undefined" ? self : globalThis);
