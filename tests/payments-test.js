#!/usr/bin/env node
/*
 * Platform P7: plans and payments (core/plans.js, checkout.html,
 * supabase/functions/_shared/plans.json and plans-core.js, the mock backend's
 * payments; the Edge Functions and SQL are tests/payments-edge-test.js,
 * which this runs first).
 *
 *   node tests/payments-test.js           Node checks, the Edge Function test, then the browser
 *   node tests/payments-test.js node      Node checks and the Edge Function test only
 *   node tests/payments-test.js browser   the browser only
 *
 * Node: plans.json is valid and its prices are marked placeholders (₹—); the
 * free tier's arithmetic; the purchase rule; the server sells only practice-
 * ready paid packs, every paused one among them, and an open exam missing from
 * the sale keeps Plans off in PRODUCTION (scholarship-only site, 2026-12-08); only checkout.html's
 * CSP allows Razorpay; no live key or secret in the repository; the server
 * code isn't published.
 * Browser (a Render-like build of this tree, tests/route-server.js, port
 * PAYMENTS_PORT, default 5583; never 5500):
 *   - plans: the Plans dialog (free tier, per-exam coverage, ₹— prices,
 *     honest copy, [legal review] terms) and Plan and billing in Settings,
 *     at 360 and 1280 px; most flows use the test switch that offers the
 *     paused exams (tests/lib.js launch); without it the dialog offers only
 *     the open scholarship exams;
 *   - gating at the caps: a set is shortened to the questions left today, and
 *     when none are left the upgrade card shows instead of a set (never in
 *     the middle of one); a second mock in a month gets the card; the SAT is
 *     never capped;
 *   - buying (mock backend): Plans -> checkout.html -> the test checkout ->
 *     the plan is granted, the caps are lifted for that exam, billing lists
 *     it; cancel a monthly plan;
 *   - a parent buys for their child (the child's card shows the plan); a
 *     parent can't buy for themselves; a child and a 16-year-old are blocked
 *     (API, Plans dialog and checkout page);
 *   - demo (DEMO_MODE, a non-local host): everything stays unlocked (no caps,
 *     nothing counted), Buy and checkout say payments are off; ?paywall=preview
 *     shows the upgrade card.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const L = require("./lib");
// Parent and child accounts are what this suite tests: minor accounts on in the build (tests/lib.js, route-server.js) unless SATPREP_MINOR_ACCOUNTS says otherwise.
if (!process.env.SATPREP_MINOR_ACCOUNTS) process.env.SATPREP_MINOR_ACCOUNTS = "on";
const { check, info, sleep } = L;

const ROOT = L.ROOT;
const PORT = Number(process.env.PAYMENTS_PORT || 5583);
const DEMO_PORT = PORT + 1;
const MODE = process.argv[2] || "all";
const PC = require(path.join(ROOT, "supabase", "functions", "_shared", "plans-core.js"));
const PLANS = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase", "functions", "_shared", "plans.json"), "utf8"));
const Y = new Date().getFullYear();
const errs = (log) => log.errors.concat(log.console.filter(c => /^error/.test(c) && !/favicon|mock email/.test(c)));

function nodeChecks() {
  check(PC.validate(PLANS).length === 0, "plans.json: valid (INR, free tier, SAT free, adult age 18, plans with periods and amounts)", PC.validate(PLANS));
  const ids = PLANS.plans.map(p => p.id);
  check(["free", "exam-monthly", "exam-yearly", "all-monthly", "all-yearly"].every(x => ids.includes(x)) && PC.plan(PLANS, "exam-monthly").billing === "subscription" && PC.plan(PLANS, "all-yearly").billing === "order",
    "plans.json: Free, one exam (monthly subscription, yearly order) and all exams (monthly, yearly)", ids);
  check(PC.paidPlans(PLANS).every(p => p.placeholder === true && PC.priceText(PLANS, p.id) === "₹—") && /PLACEHOLDER PRICES/.test(PLANS._about),
    "plans.json: every price is a clearly marked placeholder and renders as ₹—");
  const set = JSON.parse(JSON.stringify(PLANS)); set.plans.find(p => p.id === "exam-yearly").placeholder = false;
  check(PC.priceText(set, "exam-yearly") === "₹2,499", "a set price renders in INR (en-IN)", PC.priceText(set, "exam-yearly"));
  check(PLANS.free.dailyQuestions === 20 && PLANS.free.mocksPerMonthPerExam === 1 && /\[legal review\]/.test(PLANS.terms._status) && !/\[/.test(PLANS.terms.cancelRefund), "plans.json: free tier 20 questions a day, 1 mock a month per exam; the refund text's [legal review] marker is kept out of what users see");
  // Free tier arithmetic.
  let u = null;
  for (let i = 0; i < 19; i++) u = PC.noteQuestion(u, "2026-11-16");
  check(PC.freeLeft(u, PLANS, "2026-11-16", "2026-11", "neet").questions === 1 && PC.freeLeft(PC.noteQuestion(u, "2026-11-16"), PLANS, "2026-11-16", "2026-11", "neet").questions === 0 &&
    PC.freeLeft(u, PLANS, "2026-11-17", "2026-11", "neet").questions === 20, "free tier: 20 a day, counted per day (a new day starts again)");
  u = PC.noteMock(null, "2026-11", "neet");
  check(PC.freeLeft(u, PLANS, "2026-11-16", "2026-11", "neet").mocks === 0 && PC.freeLeft(u, PLANS, "2026-11-16", "2026-11", "upsc-pre").mocks === 1 && PC.freeLeft(u, PLANS, "2026-12-01", "2026-12", "neet").mocks === 1,
    "free tier: 1 mock a month per exam (another exam, or next month, has its own)");
  const now = Date.now(), iso = (d) => new Date(now + d * 86400000).toISOString();
  const rows = [{ pack_id: "neet", starts_at: iso(-1), ends_at: iso(30) }, { pack_id: null, starts_at: iso(-10), ends_at: iso(-1) }];
  check(PC.entitledTo(rows, "neet") && !PC.entitledTo(rows, "upsc-pre") && PC.entitledTo([{ pack_id: null, starts_at: iso(-1), ends_at: null }], "upsc-pre"), "entitlements: a pack plan covers its exam; the bundle every exam; an ended one nothing");
  check(PC.purchaseProblem({ role: "student", birthYear: Y - 16 }, null) === "under-18" && PC.purchaseProblem({ role: "student", birthYear: Y - 18 }, null) === "under-18" && PC.purchaseProblem({ role: "student", birthYear: Y - 19 }, null) === null &&
    PC.purchaseProblem({ role: "child", birthYear: Y - 12 }, null) === "child" && PC.purchaseProblem({ role: "parent", birthYear: Y - 40 }, { childOfPayer: true }) === null && PC.purchaseProblem({ role: "parent", birthYear: Y - 40 }, null) === "parent-buys-for-child",
    "purchase rule: under-18s (counted as the consent rules do) and child profiles can't buy; a parent buys for their child; an adult for themselves");
  // The server's sellable list against the registry. Scholarship-only site (2026-12-08): every exam but
  // msse-4 and msse-7 is paused (registry paused: true; the test switch SATPREP_TEST_HOOK.paused === false
  // offers them again), and PRODUCTION has Plans off. The paused paid packs keep their server sale, so the
  // switch's flows can buy them; an open exam has to be on sale (and have its mock paper count) before Plans
  // is turned on, or the Plans dialog would list an exam the server refuses.
  global.self = global; require(path.join(ROOT, "packs", "registry.js"));
  const paidReady = self.EXAM_CATALOG.filter(e => e.practice === "ready" && !PC.isFreePack(PLANS, e.id));
  const ready = paidReady.map(e => e.id).sort();
  const ts = fs.readFileSync(path.join(ROOT, "supabase", "functions", "_shared", "razorpay.ts"), "utf8");
  const sellable = JSON.parse((/export const SELLABLE = (\[[^\]]*\]);/.exec(ts) || [])[1].replace(/'/g, '"')).sort();
  check(sellable.length > 0 && sellable.every(id => ready.includes(id)), "the payments function sells only the registry's practice-ready packs other than the SAT (nothing unknown, free or without practice)", { ready, sellable });
  const pausedPaid = paidReady.filter(e => e.paused === true).map(e => e.id).sort();
  check(pausedPaid.every(id => sellable.includes(id)), "every paused practice-ready pack other than the SAT is still on sale on the server (the test switch's flows buy them)", { pausedPaid, sellable });
  const prodCfg = (() => { const box = { self: { location: { hostname: "examstdy.com" } } }; require("vm").runInNewContext(fs.readFileSync(path.join(ROOT, "config.js"), "utf8"), box); return box.self.SATPREP_CONFIG; })();
  const openUnsold = paidReady.filter(e => e.paused !== true && (!sellable.includes(e.id) || !(e.id in PLANS.mockPapers))).map(e => e.id);
  if (openUnsold.length) info("open exams not on sale yet (not in razorpay.ts SELLABLE or plans.json mockPapers): " + openUnsold.join(", "));
  check(openUnsold.length === 0 || prodCfg.FEATURES.plans === false, "Plans stays off in PRODUCTION while an open exam isn't on sale on the server or has no mock paper count in plans.json", { openUnsold, plans: prodCfg.FEATURES.plans });
  // CSP: only checkout.html allows Razorpay.
  const yaml = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
  const H = require("./csp-server").renderHeaders();
  const csp = (p) => (H.find(h => h.path === p && h.name === "Content-Security-Policy") || {}).value || "";
  const co = csp("/checkout.html");
  check(/script-src 'self' https:\/\/checkout\.razorpay\.com;/.test(co) && /frame-src https:\/\/api\.razorpay\.com https:\/\/checkout\.razorpay\.com;/.test(co) && !/unsafe-eval|unsafe-inline'[^;]*script|'sha256-/.test(co.split("style-src")[0]),
    "CSP: checkout.html allows Razorpay's script and frames, with no inline script or eval", co);
  check(H.filter(h => h.name === "Content-Security-Policy" && h.path !== "/checkout.html").every(h => !/razorpay/.test(h.value)), "CSP: no other page allows anything from Razorpay");
  const page = fs.readFileSync(path.join(ROOT, "checkout.html"), "utf8");
  check(!/<script>/.test(page) && !/<script(?![^>]*\ssrc=)[^>]*>/.test(page) && !/razorpay\.com/.test(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), "checkout.html has no inline script; index.html never names Razorpay");
  check(/checkout\.html checkout\.js public\//.test(yaml) && /plans-core\.js supabase\/functions\/_shared\/plans\.json public/.test(yaml) && !/payments-core|razorpay\.ts/.test(yaml.split("services:")[1].split("headers:")[0]),
    "render.yaml publishes checkout.html/js, plans-core.js and plans.json, never payments-core.js or razorpay.ts");
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  check(/"core\/plans\.js"/.test(sw) && /plans\.json"/.test(sw) && !/checkout/.test(sw), "sw.js precaches plans.json, plans-core.js and core/plans.js; checkout stays online only");
  // No live keys or secrets anywhere.
  const bad = [];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { if (["node_modules", ".git", "content", "content-dist", "data", "reports", "screenshots"].includes(f)) continue; const p = path.join(d, f); const s = fs.statSync(p);
    if (s.isDirectory()) walk(p); else if (/\.(js|ts|json|html|toml|md|yaml|sql)$/.test(f) && s.size < 3e6) { const t = fs.readFileSync(p, "utf8"); if (/rzp_live_[A-Za-z0-9]{6,}/.test(t) || /RAZORPAY_(KEY|WEBHOOK)_SECRET\s*[:=]\s*["'][^"'\s]{8,}/.test(t)) bad.push(path.relative(ROOT, p)); } } };
  walk(ROOT);
  check(bad.length === 0, "no live Razorpay key or secret in the repository (tests use made-up test secrets)", bad);
  const cfg = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
  {
    const vm = require("vm");
    const prof = (host) => { const box = { self: { location: { hostname: host } } }; vm.runInNewContext(cfg, box); return box.self.SATPREP_CONFIG; };
    const prod = prof("examstdy.com"), dev = prof("localhost");
    check(prod.RAZORPAY_KEY_ID === "" && dev.RAZORPAY_KEY_ID === "" && prod.FEATURES.plans === false && prod.FEATURES.paywall === null && dev.FEATURES.plans === null && dev.FEATURES.paywall === null && prod.DEMO_MODE === false,
      "config.js: no Razorpay key in either profile; PRODUCTION has Plans off until prices are set (compliance F15), paywall at its default; PRODUCTION is live (DEMO_MODE false, launch 2026-11-17)", { prod: prod.FEATURES, dev: dev.FEATURES });
  }
  // Compliance F12: the limits need a live key AND every price set.
  const live = JSON.parse(JSON.stringify(PLANS)); live.plans.forEach(p => { if (p.kind !== "free") p.placeholder = false; });
  check(!PC.paywallReady("", live) && !PC.paywallReady("rzp_test_abc", live) && !PC.paywallReady("rzp_" + "live_abc", PLANS) && PC.paywallReady("rzp_" + "live_abc", live),
    "paywallReady(): only a live key with every price set turns the limits on (a test key or a placeholder never caps anyone)");
  // F5/F7: no offers or parent nudges for minors.
  check(PC.noOffers({ role: "child", birthYear: Y - 12 }) && PC.noOffers({ role: "student", birthYear: Y - 16 }) && !PC.noOffers({ role: "student", birthYear: Y - 30 }) && !PC.noOffers({ role: "parent", birthYear: Y - 40 }) &&
    !/parent|guardian|ask/i.test(PC.PROBLEM_TEXT.child + PC.PROBLEM_TEXT["under-18"]), "child profiles and under-18s get no offers; their wording names no parent and asks nothing");
  // F10: mock paper counts in plans.json equal core/mock.js papers().
  {
    global.addEventListener = global.addEventListener || (() => {});
    global.document = global.document || { addEventListener() {}, getElementById() { return null; } };
    // papers() reads the student's variant through EXAM_PACKS (the scholarship packs' school medium); the page always has it.
    require(path.join(ROOT, "core", "exam-packs.js"));
    const M = require(path.join(ROOT, "core", "mock.js"));
    const got = {};
    for (const id of Object.keys(PLANS.mockPapers)) got[id] = M.papers({ id, json: JSON.parse(fs.readFileSync(path.join(ROOT, "packs", id, "pack.json"), "utf8")) }).length;
    check(JSON.stringify(got) === JSON.stringify(PLANS.mockPapers) && Object.keys(PLANS.mockPapers).sort().join() === sellable.join(), "plans.json mockPapers equals core/mock.js papers() for every exam the server sells", { got, want: PLANS.mockPapers, sellable });
  }
  // F6: the consent notices cover plans; version 2026-12-a (parent accounts) in both places.
  {
    global.CONSENT = require(path.join(ROOT, "consent.js"));
    const tsrc = fs.readFileSync(path.join(ROOT, "supabase", "functions", "_shared", "templates.js"), "utf8");
    check(global.CONSENT.CONSENT_NOTICE_VERSION === "2026-12-a" && /export const CONSENT_NOTICE_VERSION = "2026-12-a";/.test(tsrc) && /title: "Plans and limits", text: `Free practice in some exams has daily and monthly limits once plans are available \(PSAT™ and SAT® practice has none\)\. If you buy a plan/.test(tsrc) && /whether it renews and its subscription reference/.test(tsrc) && /nothing about your child goes to Razorpay/.test(tsrc),
      "consent notice 2026-12-a: the family notice says limits apply, only the parent buys, Razorpay handles the parent's payment, no offers to the child");
  }
  const core = fs.readFileSync(path.join(ROOT, "core", "plans.js"), "utf8");
  check(!/[Uu]nlimited/.test(core.replace(/\/\*[\s\S]*?\*\//, "")) && /PSAT™ and SAT® practice/.test(core), "plans copy: no \"unlimited\" (no daily limit + mock paper counts instead); PSAT™ and SAT® marks");
  const K = require(path.join(ROOT, "core", "storage-keys.js"));
  const d = K.describe("xp.pf.usage");
  check(d && d.sync === false && !K.keyShapeOk("xp.pf.usage") && K.isManaged("xp.pf.usage"), "xp.pf.usage: device only (never synced or stored on the server)", d);
}

// The Supabase adapter (backend.js) with a stub supabase-js (E2E fixes B2, B3):
// deleting the account clears the local session without calling Auth's logout;
// addChild sends the form's request id and reports whether the email went out.
async function adapterChecks() {
  const vm = require("vm");
  const calls = [];
  const store = new Map([["satprep:sb-auth", JSON.stringify({ user: { id: "u1" } })]]);
  const fakeSb = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: "u1" } } } }),
      signOut: async () => { calls.push("auth.signOut"); return { error: { status: 403 } }; },
      onAuthStateChange: () => ({}),
      stopAutoRefresh: () => calls.push("stopAutoRefresh"),
    },
    functions: {
      invoke: async (name, { body }) => {
        calls.push(name + ":" + body.action);
        if (name === "family") return { data: { child: { id: "c1", user_id: "k1", display_name: "Mira", birth_year: Y - 11, code: "ABCDEFGH", exams: ["neet"] }, emailed: false, seen: body.request_id }, error: null };
        return { data: { deleted: true }, error: null };
      },
    },
  };
  const ctx = {
    console, URL, URLSearchParams, setTimeout, clearTimeout, Date, JSON, Promise,
    location: { protocol: "https:", hostname: "app.test", search: "", hash: "", origin: "https://app.test", pathname: "/" },
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    SATPREP_CONFIG: { SUPABASE_URL: "https://proj.supabase.co", SUPABASE_ANON_KEY: "anon" },
    supabase: { createClient: () => fakeSb },
  };
  ctx.self = ctx;
  vm.createContext(ctx);
  for (const f of ["supabase/functions/_shared/family-core.js", "core/storage-keys.js", "backend.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  const be = ctx.SATPREP_BACKEND.create();
  await be.init();
  const events = [];
  be.onAuthChange((ev) => events.push(ev));
  const kid = await be.addChild({ name: "Mira", birthYear: Y - 11, exams: ["neet"], pin: "2580", noticeVersion: "2026-11-e", requestId: "6f1d2c3b-1a2b-4c3d-8e9f-0a1b2c3d4e5f" });
  check(be.kind === "supabase" && kid.emailed === false && kid.name === "Mira" && calls.includes("family:add-child"), "adapter: addChild returns emailed false when the server says the confirmation wasn't sent (the page then never claims it was)", kid);
  const sent = [];
  fakeSb.functions.invoke = async (name, { body }) => { sent.push(body); return { data: { child: { id: "c1", user_id: "k1", display_name: "Mira", code: "ABCDEFGH" }, emailed: true }, error: null }; };
  await be.addChild({ name: "Mira", birthYear: Y - 11, exams: ["neet"], pin: "2580", noticeVersion: "2026-11-e", requestId: "6f1d2c3b-1a2b-4c3d-8e9f-0a1b2c3d4e5f" });
  check(sent[0] && sent[0].request_id === "6f1d2c3b-1a2b-4c3d-8e9f-0a1b2c3d4e5f", "adapter: addChild sends the form's request id (idempotent add-child)", sent[0]);
  fakeSb.functions.invoke = async (name, { body }) => { calls.push(name + ":" + body.action); return { data: { deleted: true }, error: null }; };
  await be.deleteMyAccount();
  check(calls.includes("account:delete-account") && !calls.includes("auth.signOut") && !store.has("satprep:sb-auth") && events.includes("SIGNED_OUT"),
    "adapter: deleting the account clears the local session with no Auth logout call (E2E B2: logout answered 403 for a deleted user)", { calls, events, session: store.has("satprep:sb-auth") });
}

// ── Browser ──
const RS = require("./route-server");
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
async function openExam(page, id) {
  await page.waitForFunction(() => window.WORKSPACE && typeof window.showScreen === "function" && window.RUNNER && ["examPicker", "examHome", "landing", "onboarding"].some(x => !document.getElementById(x).hidden), { timeout: 30000 });
  await page.evaluate((x) => WORKSPACE.openExam(x), id);
  await page.waitForFunction((x) => { const p = document.getElementById("ehPractice"); return p && !p.hidden && window.RUNNER && RUNNER.pack() && RUNNER.pack().id === x && p.querySelector("[data-pf-auto]"); }, { timeout: 30000 }, id);
}
async function playPf(page) {
  for (let i = 0; i < 40; i++) {
    if (await page.evaluate(() => !document.getElementById("pfResults").hidden)) return i;
    await page.waitForFunction(() => window.RUNNER && RUNNER.state() && !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
    await page.evaluate(() => {
      const st = RUNNER.state(); const q = st.questions[st.index]; const t = QTYPES.of(q);
      const box = document.getElementById("pfOptions");
      if (t.typed) { const inp = box.querySelector("#sprInput"); inp.value = q.answers ? String(q.answers[0]) : "1"; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      else { const opts = [...box.querySelectorAll(".option")]; (opts[Number.isInteger(q.correct) ? q.correct : 0] || opts[0]).click(); }
    });
    await sleep(50);
    await page.evaluate(() => { const b = document.getElementById("pfSubmit"); if (!b.disabled) b.click(); });
    await sleep(60);
    await page.click("#pfNext");
    await sleep(60);
  }
  return -1;
}
const usage = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("xp.pf.usage") || "null"));
const setUsage = (page, u) => page.evaluate((x) => localStorage.setItem("xp.pf.usage", JSON.stringify(x)), u);
const overflow = (page) => page.evaluate(() => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll("#plansDialog *, #settingsDialog *, .checkout-card *, #plUpgrade *")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > w + 1).map(e => e.tagName + "." + e.className).slice(0, 5); });

async function student(browser, BASE) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(BASE, { waitUntil: "load" });
  await openExam(page, "neet");
  const f = await page.evaluate(() => PLANS.flags());
  check(f.plans && f.paywall && !f.demo, "flags: the test turns plans and the paywall on (a local copy has them off by default)", f);

  // ── Plans dialog and billing ──
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForFunction(() => { const b = document.getElementById("acctBilling"); return b && !b.hidden && /Current plan/.test(b.textContent); }, { timeout: 15000 });
  const bill = await page.$eval("#acctBilling", e => e.innerText);
  check(/Current plan: Free \(20 questions a day/.test(bill) && /No payments yet/.test(bill), "Settings: Plan and billing says Free (the free tier's limits) and no payments yet", bill.slice(0, 200));
  await page.click('#acctBilling [data-pl="pricing"]');
  await page.waitForSelector("#plTable");
  const pr = await page.evaluate(() => {
    const d = document.getElementById("plansDialog");
    return { open: d.open, text: d.innerText, rows: [...d.querySelectorAll("#plTable tbody tr")].map(r => ({ id: r.dataset.plExam, text: r.innerText.replace(/\s+/g, " ") })),
      placeholder: !!document.getElementById("plPlaceholder"), honest: (document.getElementById("plLimits") || {}).textContent || "", oldHonest: !!document.getElementById("plHonest"), terms: (document.getElementById("plTerms") || {}).textContent || "", buy: !!document.getElementById("plBuy") };
  });
  const neetRow = pr.rows.find(r => r.id === "neet") || { text: "" };
  // This browser has the test switch (paused exams offered, tests/lib.js launch): every listed exam but the SAT.
  global.self = global; require(path.join(ROOT, "packs", "registry.js"));
  const listed = self.EXAM_CATALOG.filter(e => !e.hidden && !PC.isFreePack(PLANS, e.id)).map(e => e.id).sort();
  // Owner 2026-11-21: no "Early practice" tag or coverage line; what a plan includes; GRE its pattern and syllabus (no "Coming soon", owner rule).
  check(pr.open && pr.rows.map(r => r.id).sort().join() === listed.join() && !pr.rows.some(r => r.id === "sat") && /Practice questions; 1 mock test paper\./.test(neetRow.text) && /₹—/.test(neetRow.text) && /Exam pattern and syllabus\./.test((pr.rows.find(r => r.id === "gre") || {}).text || "") && !/coming soon/i.test(pr.text)
      && !/early practice|so far|limited coverage|chapters/i.test(pr.text) && !pr.oldHonest && /What's included/i.test(pr.text),
    "Plans (test switch): every listed exam but the SAT, with what's included (\"Practice questions; 1 mock test paper.\"), ₹— prices; GRE: exam pattern and syllabus; no Coming soon, Early practice, coverage or \"so far\" wording", pr.rows.map(r => r.text.slice(0, 90)));
  check(pr.placeholder && /20 practice questions a day/.test(pr.text) && /PSAT™ and SAT® practice stays free/.test(pr.text) && /No daily limit on practice/.test(pr.text) && /2 mock test papers/.test(pr.text) && !/[Uu]nlimited/.test(pr.text) && /doesn't guarantee any score, rank or result/.test(pr.honest) && !/guaranteed results|we guarantee/i.test(pr.text) && /Cancelling:/.test(pr.terms) && !/legal review/.test(pr.text + pr.terms) && pr.buy,
    "Plans: the free tier, \"prices aren't set yet\", honest copy (no guarantees), cancel/refund terms with no visible review marker, and a buy form for an adult", { honest: pr.honest });
  await page.setViewport({ width: 360, height: 760 });
  await sleep(300);
  check((await overflow(page)).length === 0, "Plans dialog: nothing overflows at 360 px", await overflow(page));
  await L.shot(page, "p7-plans-360", false);
  await page.setViewport({ width: 1280, height: 900 });
  await L.shot(page, "p7-plans-1280", false);
  await page.click('#plansDialog [data-pl="close"]');
  await page.evaluate(() => document.getElementById("settingsDialog").close());

  // ── Gating at the daily cap ──
  await setUsage(page, { day: today(), q: 15, mocks: {} });
  await page.select("#pfLength", "10");
  await page.click("[data-pf-auto]");
  await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
  const n1 = await page.evaluate(() => RUNNER.state().questions.length);
  check(n1 === 5 && !(await page.$("#plUpgrade")), "cap: with 15 of 20 used, a 10-question set starts with the 5 left (checked at the start, no card mid-set)", n1);
  const played = await playPf(page);
  const u1 = await usage(page);
  check(played === 5 && u1.q === 20 && u1.day === today(), "cap: each answer counts (15 + 5 = 20 today)", u1);
  await page.click("#pfHome");
  await page.waitForFunction(() => { const p = document.getElementById("ehPractice"); return p && !p.hidden && p.querySelector("[data-pf-auto]"); });
  await page.click("[data-pf-auto]");
  await page.waitForSelector("#plUpgrade", { timeout: 15000 });
  const card = await page.evaluate(() => ({ quiz: !document.getElementById("pfQuiz").hidden, text: document.getElementById("plUpgrade").innerText, buy: !!document.querySelector('#plUpgrade [data-pl="pricing"]') }));
  check(!card.quiz && /today's free practice/.test(card.text) && /20 practice questions a day/.test(card.text) && /Come back tomorrow/.test(card.text) && card.buy, "cap reached: the upgrade card instead of a set (friendly: come back tomorrow, or see plans)", card.text.slice(0, 160));
  await L.shot(page, "p7-upgrade-card-1280", false);
  await page.click('#plUpgrade [data-pl="dismiss"]');
  check(!(await page.$("#plUpgrade")), "the upgrade card can be dismissed");
  // Mocks: 1 a month per exam.
  await setUsage(page, { day: today(), q: 20, mocks: { neet: { month: today().slice(0, 7), n: 1 } } });
  await page.click("[data-mk-open]");
  await page.waitForSelector("#plUpgrade", { timeout: 15000 });
  check(await page.evaluate(() => document.getElementById("mkIntro").hidden && /free NEET-UG mock this month is used/.test(document.getElementById("plUpgrade").textContent)), "mock cap: the second mock of the month gets the upgrade card, not the start screen");
  await setUsage(page, { day: today(), q: 20, mocks: {} });
  await page.click("[data-mk-open]");
  await page.waitForFunction(() => !document.getElementById("mkIntro").hidden && !document.getElementById("mkIntroStart").disabled, { timeout: 30000 });
  await page.click("#mkIntroStart");
  await page.waitForFunction(() => !document.getElementById("mkTest").hidden, { timeout: 20000 });
  check(((await usage(page)).mocks.neet || {}).n === 1, "mock: starting this month's free mock counts it", await usage(page));
  await page.evaluate(() => { const s = MOCK.state(); if (s) { const k = MOCK.keyOf("neet"); const v = JSON.parse(localStorage.getItem(k)); v.live = null; localStorage.setItem(k, JSON.stringify(v)); } });
  await page.goto(BASE, { waitUntil: "load" });
  await openExam(page, "neet");

  // ── SAT is never capped ──
  await page.evaluate(() => WORKSPACE.choose("sat"));
  await page.waitForFunction(() => ["onboarding", "landing"].some(id => !document.getElementById(id).hidden), { timeout: 20000 });
  if (await page.evaluate(() => !document.getElementById("onboarding").hidden)) await page.click("#onboardSkip");
  await page.waitForFunction(() => !document.getElementById("landing").hidden, { timeout: 20000 });
  const satCards = await page.$$(".section-card");
  if (satCards.length) {
    await satCards[0].click();
    await page.waitForFunction(() => !document.getElementById("quiz").hidden || !document.getElementById("loading").hidden, { timeout: 20000 }).catch(() => {});
  }
  const satOk = await page.evaluate(() => !document.getElementById("quiz").hidden || !document.getElementById("loading").hidden);
  check(satOk && !(await page.$("#plUpgrade")) && (await usage(page)).q === 20, "SAT: practice starts with the free tier used up; never counted or capped", satOk);
  await page.goto(BASE, { waitUntil: "load" });
  await openExam(page, "neet");

  // ── Buying (mock backend: the test checkout) ──
  await page.evaluate(() => PLANS.openPricing({ pack: "neet" }));
  await page.waitForSelector("#plBuy");
  await page.click('input[name="plPlan"][value="exam-yearly"]');
  await page.select('#plBuy select[name="pack"]', "neet");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#plBuyGo")]);
  const opened = log.requests.filter(u => /checkout\.html/.test(u)).pop() || "";
  check(/checkout\.html\?plan=exam-yearly&pack=neet&backend=mock$/.test(opened), "Buy opens checkout.html with the plan and exam (no price in the address)", opened);
  await page.waitForFunction(() => !document.getElementById("coPay").hidden, { timeout: 20000 });
  check(await page.evaluate(() => location.search === "" && /checkout\.html$/.test(location.pathname)), "N1: checkout.html takes the plan, exam and child out of its address at once (kept in memory)", page.url());
  const co = await page.evaluate(() => ({ sum: document.getElementById("coSummary").innerText, pay: document.getElementById("coPay").disabled, rz: !!document.querySelector('script[src*="razorpay"]'), text: document.getElementById("coText").textContent }));
  check(/One exam, yearly/.test(co.sum) && /NEET-UG/.test(co.sum) && /₹—/.test(co.sum) && /What's included\s*Practice questions; 1 mock test paper/.test(co.sum) && !/early practice|so far|chapters/i.test(co.sum) && co.pay && !co.rz, "checkout: the plan, exam and price (₹—); pay stays off until \"I'm 18 or older\" is ticked; Razorpay isn't loaded on a local copy", co);
  await page.setViewport({ width: 360, height: 760 });
  check((await overflow(page)).length === 0, "checkout: nothing overflows at 360 px", await overflow(page));
  await L.shot(page, "p7-checkout-360", false);
  await page.setViewport({ width: 1280, height: 900 });
  await page.click("#coAdult");
  await page.click("#coPay");
  await page.waitForFunction(() => !document.getElementById("coFake").hidden, { timeout: 15000 });
  await page.click("#coFakePay");
  await page.waitForFunction(() => /Payment received/.test(document.getElementById("coTitle").textContent), { timeout: 15000 });
  check(/\?paid=1&backend=mock$/.test(await page.$eval("#coBack", a => a.href)), "checkout: \"Payment received\", back to the app with ?paid=1");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("#coBack")]);
  await openExam(page, "neet");
  await page.waitForFunction(() => PLANS.state() && PLANS.state().rows.length === 1, { timeout: 15000 });
  await page.select("#pfLength", "10");
  await page.click("[data-pf-auto]");
  await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
  const n2 = await page.evaluate(() => RUNNER.state().questions.length);
  await playPf(page);
  check(n2 >= 10 && (await usage(page)).q === 20, "after paying: NEET sets are full length past the cap and aren't counted", { n2, usage: await usage(page) });
  await page.click("#pfHome");
  await page.evaluate(() => WORKSPACE.openExam("upsc-pre"));
  await page.waitForFunction(() => RUNNER.pack() && RUNNER.pack().id === "upsc-pre" && document.querySelector("[data-pf-auto]"));
  await page.click("[data-pf-auto]");
  await page.waitForSelector("#plUpgrade", { timeout: 15000 });
  check(true, "after paying for NEET: UPSC is still on the free tier (upgrade card at the cap)");
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForFunction(() => /One exam, yearly · NEET-UG/.test(document.getElementById("acctBilling").textContent) && document.getElementById("plInvoices").tagName === "UL", { timeout: 15000 });
  const bill2 = await page.$eval("#acctBilling", e => e.innerText);
  check(/Access until/.test(bill2) && /pay_mock/.test(bill2), "billing: the current plan with its end date, and the payment in the list", bill2.slice(0, 300));
  await page.evaluate(() => document.getElementById("settingsDialog").close());
  // A monthly plan: renews, then cancel.
  const sub = await page.evaluate(async () => {
    const be = SATPREP_ACCOUNT.backend;
    const o = await be.createOrder({ plan: "all-monthly" });
    await be.mockPayOrder(o.subscription_id, true);
    await PLANS.refresh();
    return o.subscription_id;
  });
  await L.clickVisible(page, "#ehSettingsBtn, #appNav [data-nav=settings]");
  await page.waitForSelector('#acctBilling [data-pl="cancel"]', { timeout: 15000 });
  check(/Renews on/.test(await page.$eval("#acctBilling", e => e.innerText)), "billing: a monthly plan shows its renewal date and a Cancel button");
  await page.click('#acctBilling [data-pl="cancel"]');
  await page.waitForFunction(() => /won't renew/.test((document.getElementById("plCancelNote") || {}).textContent || ""), { timeout: 15000 });
  const after = await page.evaluate(async (s) => (await SATPREP_ACCOUNT.backend.loadEntitlements()).find(r => r.source_ref === s), sub);
  check(after && after.auto_renew === false && after.cancelled_at && Date.parse(after.ends_at) > Date.now(), "cancel: renewal stops; access lasts until the period ends", after);
  check(errs(log).length === 0, "student flow: no console errors", errs(log));
  await page.close();
}

// The scholarship-only site as it is (no test switch: every exam but msse-4 and msse-7 paused), with
// Plans turned on as it would be once prices are set: the Plans dialog offers only the open exams.
async function scholarOnly(BASE) {
  const { browser } = await L.launch({ exam: null, paused: true, hook: { persist: true, features: { plans: true, paywall: true } }, viewport: { width: 1280, height: 900 } });
  try {
    const page = await browser.newPage();
    const log = L.instrument(page);
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForFunction(() => window.PLANS && window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && window.WORKSPACE, { timeout: 30000 });
    await page.evaluate(() => PLANS.openPricing({}));
    await page.waitForSelector("#plTable", { timeout: 15000 });
    const got = await page.evaluate(() => ({ hook: (window.SATPREP_TEST_HOOK || {}).paused, rows: [...document.querySelectorAll("#plTable tbody tr")].map(r => r.dataset.plExam).sort(),
      buy: [...document.querySelectorAll('#plBuy select[name="pack"] option')].map(o => o.value).sort() }));
    global.self = global; require(path.join(ROOT, "packs", "registry.js"));
    const open = self.EXAM_CATALOG.filter(e => !e.hidden && e.paused !== true && !PC.isFreePack(PLANS, e.id)).map(e => e.id).sort();
    check(got.hook !== false && open.length > 0 && got.rows.join() === open.join() && got.buy.join() === open.filter(id => self.EXAM_CATALOG.find(e => e.id === id).practice === "ready").join(),
      "scholarship-only site (no test switch), Plans on: the Plans dialog and its buy form offer only the open exams (" + open.join(", ") + "), no paused exam", { got, open });
    check(errs(log).length === 0, "scholarship-only Plans dialog: no console errors", errs(log));
  } finally { await browser.close(); }
}

// A parent, a child, a 16-year-old (API on a fresh mock in the page, then the UI).
async function family(browser, BASE) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  await page.goto(BASE + "privacy.html", { waitUntil: "load" });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => window.SATPREP_BACKEND && window.SATPREP_ACCOUNT && window.PLANS_CORE, { timeout: 20000 });
  const r = await page.evaluate(async (Y) => {
    const out = {};
    const be = SATPREP_BACKEND.create();
    await be.init();
    const confirm = async (email) => {
      const m = (await be.outbox()).find(x => x.to === email && x.links && x.links.length);
      const u = new URL(m.links[0].url);
      await be.handleAuthLink(u.searchParams.get("mocklink"), u.searchParams.get("token"));
    };
    const code = async (f) => { try { await f(); return "ok"; } catch (e) { return e.code + (e.reason ? ":" + e.reason : ""); } };
    await be.signOut().catch(() => null);
    await be.signUpParent({ email: "p7-parent@example.com", password: "parent-pass-1", birthYear: Y - 40, country: "IN" });
    await confirm("p7-parent@example.com");
    await be.signInWithPassword({ email: "p7-parent@example.com", password: "parent-pass-1" }).catch(() => null);
    // The family picker: the parent PIN, then a child is a name and a PIN.
    await be.setParentPin({ pin: "3691" });
    const kid = await be.addChild({ name: "Asha", exams: ["neet"], pin: "2580", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
    out.parentSelf = await code(() => be.createOrder({ plan: "exam-yearly", pack: "neet" }));
    out.otherChild = await code(() => be.createOrder({ plan: "exam-yearly", pack: "neet", child: "mock-nope" }));
    const o = await be.createOrder({ plan: "all-yearly", child: kid.userId });
    out.paid = (await be.mockPayOrder(o.order_id, true)).state;
    out.rows = (await be.loadEntitlements()).map(x => ({ user: x.user_id === kid.userId, pack: x.pack_id, plan: x.plan }));
    out.payments = (await be.loadPayments()).map(x => ({ status: x.status, mine: x.payer_id !== kid.userId, forKid: x.beneficiary_id === kid.userId }));
    // A second child with a monthly plan, then removed: it is cancelled at "Razorpay" first (F2).
    const kid2 = await be.addChild({ name: "Ravi", exams: ["neet"], pin: "4826", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17" });
    const o2 = await be.createOrder({ plan: "exam-monthly", pack: "neet", child: kid2.userId });
    await be.mockPayOrder(o2.subscription_id, true);
    be.mockFailRazorpay(true);
    out.failStops = await code(() => be.removeChild({ id: kid2.id }));
    out.kid2Still = (await be.listChildren()).some(k => k.id === kid2.id);
    be.mockFailRazorpay(false);
    await be.removeChild({ id: kid2.id });
    out.removeCancel = (await be.mockRazorpayCancels()).some(c => c.sub === o2.subscription_id && c.atCycleEnd === 0);
    out.kid2Payments = (await be.loadPayments()).filter(x => x.rzp_subscription_id === o2.subscription_id).map(x => x.beneficiary_id);
    // A monthly plan for Asha, to cancel on the parent page.
    const o3 = await be.createOrder({ plan: "exam-monthly", pack: "jee-main", child: kid.userId });
    await be.mockPayOrder(o3.subscription_id, true);
    out.sub3 = o3.subscription_id;
    // Child mode is the parent's session (the family picker): a child is never offered plans (PLANS_CORE.noOffers,
    // purchaseProblem for role child); the child's plans are read with the parent's.
    out.childBuys = PLANS_CORE.purchaseProblem({ role: "child", birthYear: null }, null);
    out.childRows = (await be.loadEntitlements()).filter(x => x.user_id === kid.userId).length;
    out.childPays = 0;
    await be.signOut();
    await be.signUp({ email: "p7-teen@example.com", password: "teen-pass-1", birthYear: Y - 16, country: "US", grade: 10 });
    await confirm("p7-teen@example.com");
    await be.signInWithPassword({ email: "p7-teen@example.com", password: "teen-pass-1" }).catch(() => null);
    out.teen = (await be.currentUser()).profile.consentStatus;
    out.teenBuys = await code(() => be.createOrder({ plan: "exam-yearly", pack: "neet" }));
    return out;
  }, Y);
  check(r.parentSelf === "purchase-refused:parent-buys-for-child" && r.otherChild === "purchase-refused:not-your-child", "parent: can't buy for their own account or for a child who isn't theirs", r);
  check(r.failStops === "plan-cancel-failed" && r.kid2Still, "N3: if the plan can't be cancelled, the child isn't removed (plan-cancel-failed)", r);
  check(r.removeCancel && r.kid2Payments.length >= 1 && r.kid2Payments.every(b => b === null), "removing a child cancels the parent's monthly plan for them at once (cancel_at_cycle_end 0); the parent keeps the payment row", r);
  check(r.paid === "granted" && r.rows.length === 1 && r.rows[0].user && r.rows[0].pack === null && r.payments.length === 1 && r.payments[0].forKid && r.payments[0].status === "paid",
    "parent buys the all-exams bundle for their child: the child's plan; the parent's payment", r);
  check(/child/.test(String(r.childBuys)) && r.childRows === 2, "child: can't buy (role child); their two plans are on their profile", r);
  check(r.teen === "not_required" && r.teenBuys === "purchase-refused:under-18", "a 16-year-old (no consent needed in the US) still can't buy: under 18", r);

  check(await page.evaluate(() => /couldn't send the email/.test(SATPREP_ACCOUNT.errorText({ code: "email-failed", message: "x" })) && !/x$/.test(SATPREP_ACCOUNT.errorText({ code: "email-failed", message: "x" }))),
    "B1: a failed email (code email-failed) gets a clear message on the page");
  // UI: the parent's dashboard, then a child's view, then the 16-year-old's.
  await page.evaluate(async () => { const be = SATPREP_BACKEND.create(); await be.init(); await be.signOut().catch(() => null); await be.signInWithPassword({ email: "p7-parent@example.com", password: "parent-pass-1" }); });
  await page.goto(BASE, { waitUntil: "load" });
  // The family picker: with a child and a parent PIN, "Who's practising?" comes first; the parent's tile and PIN open the parent page.
  await page.waitForSelector('[data-panel="picker"]:not([hidden]) [data-pick="parent"]', { timeout: 20000 });
  await page.click('[data-panel="picker"] [data-pick="parent"]');
  await page.$eval('[data-picker-pin] [name=pin]', el => { el.value = "3691"; });
  await page.click('[data-picker-pin] button[type=submit]');
  await page.waitForSelector(".ph-plan", { timeout: 20000 });
  const card = await page.$eval(".ph-plan", e => e.innerText);
  check(/Plan: All exams, yearly · until/.test(card) && /Cancel monthly plan/.test(card), "parent page: the child's card shows the plan bought for them, and Cancel for the monthly plan the parent pays for", card);
  // Compliance F1 / tester bug 1: the parent cancels the child's monthly plan.
  await page.click('.ph-plan [data-pl="cancel"]');
  await page.waitForFunction(() => !document.querySelector('.ph-plan [data-pl="cancel"]') && document.querySelector(".ph-plan"), { timeout: 15000 });
  const cancelled = await page.evaluate(async (sub) => (await SATPREP_ACCOUNT.backend.loadEntitlements()).find(x => x.source_ref === sub), r.sub3);
  check(cancelled && cancelled.auto_renew === false && cancelled.cancelled_at && Date.parse(cancelled.ends_at) > Date.now(), "parent page: the parent cancels the child's monthly plan; renewal stops, access lasts to the end of the paid period, and the Cancel button goes", cancelled);
  await page.click('.ph-kid [data-ph="remove"]');
  const removeText = await page.$eval(".ph-remove", e => e.innerText);
  check(/Any monthly plan for Asha is cancelled now, so it won't renew, and a yearly plan ends with Asha's profile\. Time already paid for isn't refunded automatically; contact us about refunds\./.test(removeText) && !/legal review|\[/.test(removeText),
    "parent page: the remove-child step says what happens to monthly and yearly plans and refunds, with no review marker (N3)", removeText);
  await page.click('.ph-remove [data-ph="cancel"]');
  await page.waitForFunction(() => !document.querySelector(".ph-kid .ph-remove"), { timeout: 10000 });
  // The page may still be redrawing after the cancel (its refresh is async): press "Plans" until the dialog opens.
  for (let i = 0; i < 5 && !(await page.$("#plBuy")); i++) {
    await page.evaluate(() => { const b = document.querySelector('.ph-plan [data-pl="pricing"]'); if (b) b.click(); });
    await page.waitForSelector("#plBuy", { timeout: 4000 }).catch(() => null);
  }
  check(/Plans for Asha/.test(await page.$eval("#plansTitle", e => e.textContent)) && /Choose a plan for Asha/.test(await page.$eval("#plBuy", e => e.textContent)), "parent page: \"Plans\" opens the Plans dialog for that child");
  await page.waitForFunction(() => /Plan and billing/.test((document.getElementById("acctBilling") || {}).textContent || ""), { timeout: 15000 });
  check(/for your children/.test(await page.$eval("#acctBilling", e => e.innerText)) && /pay_mock/.test(await page.$eval("#acctBilling", e => e.innerText)), "parent page: Plan and billing lists the parent's payments");
  await L.shot(page, "p7-parent-1280", true);
  // E2E B3 + idempotency: a child added while the confirmation email fails, sent twice with one request id.
  // "Add a child" is hidden (parent.js ADD_CHILD_OPEN), so this goes through the backend as the form's double
  // click did; the form's busy button and its "couldn't email you" message went with the form.
  await page.evaluate(() => { const d = document.getElementById("plansDialog"); if (d && d.open) d.close(); });
  const added = await page.evaluate(async () => {
    const be = SATPREP_ACCOUNT.backend;
    be.mockFailEmail(true);
    const before = (await be.listChildren()).length;
    const one = { name: "Noor", exams: ["neet"], pin: "2580", noticeVersion: CONSENT.CONSENT_NOTICE_VERSION, ageBand: "13-17", requestId: "0b7e5a1c-2d3f-4a5b-9c6d-7e8f9a0b1c2d" };
    const [a, b] = await Promise.all([be.addChild(one), be.addChild(one)]);
    return { before, n: (await be.listChildren()).length, same: a.id === b.id, emailed: [a.emailed, b.emailed] };
  });
  check(added.n === added.before + 1 && added.same, "add-child: two adds with the same request id add one child, and both get it", added);
  check(added.emailed[0] === false && added.emailed[1] === false, "add-child: when the email fails the result says emailed false, so nothing claims it was sent (B3)", added);
  const retried = await page.evaluate(async () => { const be = SATPREP_ACCOUNT.backend; be.mockFailEmail(false); return be.mockRetryChildConfirmations(); });
  check(retried.sent === 1, "add-child: the unsent confirmation is sent by the retry (daily-report in production)", retried);
  await page.evaluate(async () => { const be = SATPREP_BACKEND.create(); await be.init(); await be.signOut().catch(() => null); await be.signInWithPassword({ email: "p7-teen@example.com", password: "teen-pass-1" }); });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => window.PLANS && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user() && window.WORKSPACE, { timeout: 30000 });
  await page.evaluate(() => PLANS.openPricing({}));
  await sleep(800);
  check(!(await page.evaluate(() => { const d = document.getElementById("plansDialog"); return !!d && d.open; })), "Plans dialog never opens for a 16-year-old (no prices or offers for under-18s)");
  await openExam(page, "neet");
  await setUsage(page, { day: today(), q: 20, mocks: {} });
  await page.click("[data-pf-auto]");
  await page.waitForSelector("#plUpgrade", { timeout: 15000 });
  const teenCard = await page.$eval("#plUpgrade", e => ({ text: e.innerText, buy: !!e.querySelector('[data-pl="pricing"]') }));
  check(/^You've reached today's practice limit\. More tomorrow\./.test(teenCard.text) && !teenCard.buy && !/plan|parent|guardian|₹/i.test(teenCard.text), "16-year-old at the cap: the neutral limit message only (no prices, no See plans, no ask-your-parent)", teenCard);
  await page.goto(BASE + "checkout.html?plan=exam-yearly&pack=neet&backend=mock", { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("coTitle").textContent !== "Checkout" || !document.getElementById("coPay").hidden, { timeout: 15000 });
  const co = await page.evaluate(() => ({ title: document.getElementById("coTitle").textContent, text: document.getElementById("coText").textContent, pay: !document.getElementById("coPay").hidden }));
  check(/can't be bought/.test(co.title) && /This account can't buy plans/.test(co.text) && !/parent|guardian/i.test(co.text) && !co.pay, "checkout.html for a 16-year-old: blocked, no pay button, no parent nudge", co);
  check(errs(log).length === 0, "family flows: no console errors", errs(log));
  await page.close();
}

async function demo() {
  const src = await RS.build();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "satprep-p7demo-"));
  fs.cpSync(src, dir, { recursive: true });
  const cfg = path.join(dir, "config.js");
  // A demo deployment (tests/lib.js configAsDemo: the mock, never the live project; Plans as in PRODUCTION).
  fs.writeFileSync(cfg, L.configAsDemo(fs.readFileSync(cfg, "utf8")));
  const { server } = await RS.start({ port: DEMO_PORT, dir });
  const pptr = L.requireTool("puppeteer-core");
  const browser = await pptr.launch({ executablePath: L.CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "satprep-prof-")),
    args: ["--no-first-run", "--host-resolver-rules=MAP demo.examstdy.test 127.0.0.1"], defaultViewport: { width: 1280, height: 900 } });
  await L.guardDownloads(browser); // downloads into a temp folder, never ~/Downloads
  const URL0 = `http://demo.examstdy.test:${DEMO_PORT}/`;
  const page = await browser.newPage();
  const log = L.instrument(page);
  page._dialogAction = "accept";
  // NEET is paused on the scholarship-only site: the test switch offers it, so the demo's caps and mocks are
  // tested on the pack they were written for (the scholarship-only Plans list is scholarOnly()).
  await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { paused: false }); });
  try {
    // The demo's signed-in guest account (as a browser already on it).
    await page.goto(URL0 + "privacy.html", { waitUntil: "load" });
    await page.evaluate(() => localStorage.setItem("satprep:account", JSON.stringify({ id: "x", email: "autologin@example.test" })));
    await page.goto(URL0, { waitUntil: "load" });
    await openExam(page, "neet");
    const f = await page.evaluate(() => PLANS.flags());
    check(f.demo && !f.plans && !f.paywall, "demo: Plans off (PRODUCTION FEATURES.plans false until prices are set) and the paywall off by default", f);
    await setUsage(page, { day: today(), q: 50, mocks: { neet: { month: today().slice(0, 7), n: 5 } } });
    await page.select("#pfLength", "10");
    await page.click("[data-pf-auto]");
    await page.waitForFunction(() => !document.getElementById("pfQuiz").hidden, { timeout: 20000 });
    const n = await page.evaluate(() => RUNNER.state().questions.length);
    await playPf(page);
    check(n >= 10 && !(await page.$("#plUpgrade")) && (await usage(page)).q === 50, "demo: everything stays unlocked (a full set past any cap, nothing counted)", { n, u: await usage(page) });
    await page.click("#pfHome");
    await page.waitForSelector("[data-mk-open]");
    await page.click("[data-mk-open]");
    await page.waitForFunction(() => !document.getElementById("mkIntro").hidden, { timeout: 20000 });
    check(!(await page.$("#plUpgrade")), "demo: mocks unlocked too");
    await page.goto(URL0, { waitUntil: "load" });
    await openExam(page, "neet");
    await page.evaluate(() => PLANS.openPricing({ pack: "neet" }));
    await sleep(800);
    check(!(await page.evaluate(() => { const d = document.getElementById("plansDialog"); return !!d && d.open; })), "demo (Plans off): the Plans dialog doesn't open");
    await page.goto(URL0 + "checkout.html?plan=exam-yearly&pack=neet", { waitUntil: "load" });
    await page.waitForFunction(() => /off in this demo/.test(document.getElementById("coTitle").textContent), { timeout: 15000 });
    check(!(await page.evaluate(() => !document.getElementById("coPay").hidden || !!document.querySelector('script[src*="razorpay"]'))), "demo: checkout.html says payments are off and loads nothing from Razorpay");
    // The dev flag: with Plans off (PRODUCTION), it does nothing (N6).
    await page.goto(URL0 + "?paywall=preview", { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    check((await page.evaluate(() => PLANS.flags())).paywall === false, "demo: ?paywall=preview has no effect while FEATURES.plans is false (N6)");
    await page.goto(URL0 + "?paywall=off", { waitUntil: "load" });
    // With Plans on (as once prices are set; a test hook here), the preview shows the upgrade UI and Buy says payments are off.
    await page.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { features: { plans: true } }); });
    await page.goto(URL0 + "?paywall=preview", { waitUntil: "load" });
    await openExam(page, "neet");
    await setUsage(page, { day: today(), q: 20, mocks: {} });
    check((await page.evaluate(() => PLANS.flags())).paywall === true, "demo with Plans on: ?paywall=preview turns the paywall on for this tab");
    await page.evaluate(() => PLANS.openPricing({ pack: "neet" }));
    await page.waitForSelector("#plBuy");
    await page.click("#plBuyGo");
    await page.waitForFunction(() => !document.getElementById("plError").hidden, { timeout: 5000 });
    check(/Payments are off in this demo/.test(await page.$eval("#plError", e => e.textContent)) && !/checkout/.test(page.url()), "demo: Buy says payments are off (nothing is charged)");
    await page.keyboard.press("Escape");
    await page.click("[data-pf-auto]");
    await page.waitForSelector("#plUpgrade", { timeout: 15000 });
    check(true, "demo preview: the upgrade card shows at the cap");
    await L.shot(page, "p7-demo-preview-1280", false);
    await page.goto(URL0 + "?paywall=off", { waitUntil: "load" });
    check((await page.evaluate(() => PLANS.flags())).paywall === false, "demo: ?paywall=off ends the preview");
    check(errs(log).length === 0, "demo: no console errors", errs(log));
  } finally {
    await browser.close();
    server.close();
  }
}

// N1: when Razorpay's script is added, the page's address holds no query (no
// child id). The mock order takes the real Checkout path (test hook
// razorpayScript) and the script is a stub served by request interception.
async function checkoutScript(browser, BASE) {
  const page = await browser.newPage();
  const log = L.instrument(page);
  await page.setRequestInterception(true);
  page.on("request", (rq) => {
    if (rq.url().startsWith("https://checkout.razorpay.com/")) {
      return rq.respond({ status: 200, contentType: "text/javascript", body:
        "window.__rzLoaded = { search: location.search, href: location.href };" +
        "window.Razorpay = function (o) { this.o = o; }; Razorpay.prototype.on = function () {};" +
        "Razorpay.prototype.open = function () { window.__rzOpened = { search: location.search, opts: { order_id: this.o.order_id, subscription_id: this.o.subscription_id } }; };" });
    }
    rq.continue();
  });
  await page.evaluateOnNewDocument(() => {
    window.SATPREP_TEST_HOOK = Object.assign(window.SATPREP_TEST_HOOK || {}, { razorpayScript: true });
    const add = Node.prototype.appendChild;
    Node.prototype.appendChild = function (el) {
      if (el && el.tagName === "SCRIPT" && /razorpay/.test(el.src || "")) window.__rzAdded = { search: location.search, href: location.href };
      return add.call(this, el);
    };
  });
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForFunction(() => window.SATPREP_ACCOUNT && SATPREP_ACCOUNT.user && SATPREP_ACCOUNT.user(), { timeout: 30000 });
  await page.goto(BASE + "checkout.html?plan=exam-yearly&pack=neet&child=00000000-0000-4000-8000-00000000c41d&backend=mock", { waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("coTitle").textContent !== "Checkout" || !document.getElementById("coPay").hidden, { timeout: 15000 });
  const blocked = await page.evaluate(() => ({ title: document.getElementById("coTitle").textContent, search: location.search }));
  // This adult has no such child: the page refuses, and the id is already gone from the address.
  check(blocked.search === "" && /can't be bought/.test(blocked.title), "N1: a child id that isn't yours: refused, and it's already out of the address", blocked);
  await page.goto(BASE + "checkout.html?plan=exam-yearly&pack=neet&backend=mock", { waitUntil: "load" });
  await page.waitForFunction(() => !document.getElementById("coPay").hidden, { timeout: 15000 });
  await page.click("#coAdult");
  await page.click("#coPay");
  await page.waitForFunction(() => window.__rzOpened, { timeout: 15000 });
  const st = await page.evaluate(() => ({ added: window.__rzAdded, loaded: window.__rzLoaded, opened: window.__rzOpened }));
  check(st.added && st.added.search === "" && st.loaded.search === "" && st.opened.search === "" && /^order_/.test(st.opened.opts.order_id || ""),
    "N1: when Razorpay's script is added (and when it runs and opens), location.search is empty", st);
  check(errs(log).filter(e => !/razorpay/i.test(e)).length === 0, "checkout with the Razorpay stub: no console errors", errs(log));
  await page.close();
}

async function browserChecks() {
  const { server } = await RS.start({ port: PORT });
  const BASE = "http://127.0.0.1:" + PORT + "/";
  try {
    const a = await L.launch({ exam: null, hook: { persist: true, features: { plans: true, paywall: true } }, viewport: { width: 1280, height: 900 } });
    try { await student(a.browser, BASE); await checkoutScript(a.browser, BASE); } finally { await a.browser.close(); }
    await scholarOnly(BASE);
    const b = await L.launch({ exam: null, autologin: false, viewport: { width: 1280, height: 900 } });
    // No autologin: the family accounts are made on the mock (kept in IndexedDB).
    const np = b.browser.newPage.bind(b.browser);
    b.browser.newPage = async () => { const p = await np(); await p.evaluateOnNewDocument(() => { window.SATPREP_TEST_HOOK = { backend: "mock", paused: false, persist: true, legacyMinorRules: true, features: { plans: true, paywall: true, firstVisit: true } }; }); return p; };
    // legacyMinorRules (backend.js legacyMinors): the 16-year-old's account below is one made before the family picker.
    try { await family(b.browser, BASE); } finally { await b.browser.close(); }
  } finally { server.close(); }
  await demo();
}

(async () => {
  if (MODE !== "browser") {
    nodeChecks();
    await adapterChecks();
    const r = spawnSync(process.execPath, [path.join(__dirname, "payments-edge-test.js")], { encoding: "utf8", env: process.env });
    const out = (r.stdout || "") + (r.stderr || "");
    const sum = (out.match(/(\d+) passed, (\d+) failed/) || []);
    check(r.status === 0, "tests/payments-edge-test.js (Edge Functions, stubbed Razorpay, SQL and RLS): " + (sum[0] || out.trim().split("\n").slice(-3).join(" | ")), out.split("\n").filter(l => /FAIL/.test(l)).slice(0, 10));
  }
  if (MODE !== "node") await browserChecks();
  process.exit(L.summary() ? 1 : 0);
})().catch((e) => { console.error(e); L.summary(); process.exit(1); });
