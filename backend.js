/*
 * Backend adapter: accounts and server-side progress behind one interface,
 * with two implementations.
 *
 *   supabase  the real thing: Supabase Auth + Postgres (supabase/migrations)
 *             + Edge Functions (supabase/functions). supabase-js is a pinned
 *             copy served with the site (vendor/, checked with an integrity
 *             hash; no CDN), loaded only when this backend is in use; sw.js
 *             caches it for offline use.
 *   mock      a fake server inside the browser (IndexedDB), with fake users
 *             and a fake inbox, so every flow works with no network and no
 *             keys. Emails go to the inbox panel (account.js) and the console.
 *
 * Which one: ?backend=mock|supabase, else the test hook, else supabase when
 * config.js has a URL and key, else mock. The mock (and the autologin hook)
 * only ever runs on a local page (localhost, 127.0.0.1, [::1] or file:): a
 * deployed site without a URL and key gets "unconfigured", and account.js
 * shows a "not set up" screen instead of a fake server.
 *
 * Test hook (tests/lib.js sets it before the page loads; see supabase/README.md):
 *   ?backend=mock&autologin=<grade>      signs in an adult test account
 *   &consent=pending                     ...a student who still needs consent
 *   &persist=1                           ...kept in IndexedDB (default: memory
 *                                        only, so every load starts empty and
 *                                        localStorage is never touched)
 *   window.SATPREP_TEST_HOOK = { backend, autologin, consent, persist }
 *
 * Interface (every method returns a Promise; errors are BackendError with a
 * code: network, invalid-credentials, email-not-confirmed, weak-password,
 * consent-required, sharing-off, rate-limited, invalid, not-signed-in,
 * account-deleted (currentUser: the saved session's account no longer exists;
 * err.userId says which), unknown):
 *   auth   init, signUp, signInWithPassword, signInWithMagicLink,
 *          signInWithGoogle, signInWithFacebook (the OAuth redirect; the mock
 *          asks for a fake email, as for Google), signInWithIdToken (Supabase
 *          only: Google Identity Services' ID token and its raw nonce, account.js),
 *          requestPasswordReset, updatePassword,
 *          resendVerification, signOut, onAuthChange (sync), currentUser,
 *          sessionUserId (no network), storedUserId (synchronous: the saved
 *          session's user, which another tab may have changed), completeProfile,
 *          recordAcquisition (M0: the address's utm tags after a Google or
 *          email-link sign-up; signUp sends them itself), setTimezone
 *   data   loadProgress, saveProgress, setParentContacts, setReportEnabled,
 *          requestConsent, exportMyData, deleteMyAccount, confirmLink
 *   packs  loadEnrolments, setEnrolment, setLocale (platform E1.7; nothing in
 *          the app calls them yet, the pack switcher is E1.8)
 *   family (platform P3; supabase/migrations/20261116000001_family.sql and the
 *          "family" Edge Function; the family picker, 20261125000001) signUpParent
 *          (an adult in India), parentPinSet, setParentPin, checkParentPin,
 *          checkChildPin (errors: invalid-credentials, locked with err.minutes,
 *          pin-unset), childLoadProgress, childSaveProgress (child mode's sync),
 *          listChildren, addChild (a name and a 4-digit PIN), updateChild, resetChildPin, removeChild,
 *          childProgress (a parent's read-only view), requestExam (no personal
 *          data; now a name-only requestExamBuild). currentUser() also says role (student | parent | child),
 *          and a child's displayName and exams; a child has no email.
 *          With FEATURES.minorAccounts off (config.js, the adults-first
 *          launch, the default) every family call fails with feature-off,
 *          a sign-up or profile with an under-18 birth year with adults-only,
 *          a consent request with adults-only, and an under-18's or a child's
 *          progress doesn't sync (consent-required), as the server does
 *          (20261118000001_adults_first.sql). SATPREP_BACKEND.minorAccounts().
 *   exams  (the exam builder; 20261118000004_exam_builder.sql) requestExamBuild(name,
 *          notify) -> { state: ok | invalid | limited, status, notify } (signed
 *          in or not; notify only counts for an adult account), myExamRequests()
 *          -> [{ id, name, status, reason, packId, requestedAt }], stopExamRequest(id).
 *          The mock also has mockSetExamBuildStatus and mockNotifyExamBuilds
 *          (the owner's status change and the hourly "ready" emails).
 *   birth year (20261202000001_birth_year_edit.sql) updateMyBirthYear(year)
 *          -> { birthYear, changed }: an adult's own, to another adult year
 *          (errors minor-year, parent-locked, rate-limited, invalid). signUp
 *          and signUpParent answer { needsVerification, alreadyRegistered }:
 *          alreadyRegistered for an email with a confirmed account (Supabase
 *          Auth's own answer; nothing is sent or changed).
 *   admin  (admin.html; createAdmin()) adminStats, addCost, deleteCost,
 *          listReports, setReportStatus, and the Approvals tab's listBatches,
 *          getBatch, decideBatch({ id, decision: approve | reject, note,
 *          displayName }) (20261120000001_content_agents.sql; the mock reads
 *          SATPREP_TEST_HOOK.adminBatches), and the Deploys tab's listOpsIssues
 *          -> { open, closed, counts }, resolveOpsIssue({ id, status: resolved |
 *          dismissed, note }) (20261201000001_ops_issues.sql; the mock reads
 *          SATPREP_TEST_HOOK.adminOpsIssues)
 *   plans  (platform P7; 20261117000001_payments.sql and the "payments" Edge
 *          Function) loadEntitlements (own, and a parent's children's),
 *          loadPayments (the payer's), createOrder({ plan, pack, child })
 *          (errors: payments-off, prices-not-set, purchase-refused with
 *          err.reason, price-mismatch), confirmPayment(Checkout's answer),
 *          cancelSubscription(id). The mock follows the same rules with no
 *          Razorpay (mockPayOrder is its test checkout) and refuses every
 *          payment in a demo. SATPREP_BACKEND.loadPlans(): plans.json.
 */
(function (root) {
  "use strict";

  // The UMD build of @supabase/supabase-js, byte for byte the npm release
  // (vendor/README.md says how to update it). Relative to the page.
  const SUPABASE_JS = {
    version: "2.117.2",
    url: "vendor/supabase-js-2.117.2.js",
    integrity: "sha384-Rj26LVGvoeRVR6+mwQmFfcR3QOBEwT+ZmuCWpuiqeTzJpCs0ER4ITAWGb4Hiy3Ok",
  };
  const MAX_CONTACTS = 3;
  const CONSENT_TTL_DAYS = 7; // consents.expires_at in the schema
  // The keys the server stores (progress_key_ok() in the schema; sync.js's
  // allowlist plus "_digest"), from core/storage-keys.js since platform E1.7.
  // PROGRESS_KEYS: the 17 fixed (SAT) keys; progressKeyOk(): those, or an
  // xp.* pattern key whose pack or bank is in the mock's catalogue (MOCK_PACKS,
  // MOCK_BANKS: the migration's seed). A page that loads this file without
  // core/storage-keys.js (confirm.html) only ever gets the fixed keys.
  // tests/phase4c-unit-test.js checks all three agree.
  const KEYS = root.STORAGE_KEYS || (typeof module !== "undefined" && module.exports && typeof require === "function" ? require("./core/storage-keys.js") : null);
  const PROGRESS_KEYS = new Set(KEYS ? KEYS.LEGACY_SERVER_KEYS : ["_digest",
    "sat-prep-scores", "sat-prep-seen", "sat-prep-mistakes", "sat-prep-tests", "sat-prep-badges",
    "sat-prep-stats", "sat-prep-daily", "sat-prep-study-time", "sat-prep-activity",
    "sat-prep-profile", "sat-prep-goal", "sat-prep-practice", "sat-prep-settings",
    "sat-prep-level", "sat-prep-plan", "sat-prep-fulltest"]);
  // public.packs / public.banks as seeded by 20261113000001_platform.sql,
  // 20261116000003_family_compliance.sql (the other exams, P2-P4 F9: their keys sync too)
  // and 20261211000001_msse_packs.sql (the scholarship exams).
  const MOCK_PACKS = { sat: { status: "live", audienceMinAge: 0, languages: ["en"] },
    "jee-main": { status: "beta", audienceMinAge: 0, languages: ["en"] }, "jee-adv": { status: "beta", audienceMinAge: 0, languages: ["en"] },
    neet: { status: "beta", audienceMinAge: 0, languages: ["en"] }, "upsc-pre": { status: "beta", audienceMinAge: 0, languages: ["en"] },
    "mpsc-pre": { status: "beta", audienceMinAge: 0, languages: ["en"] }, gre: { status: "hidden", audienceMinAge: 0, languages: ["en"] },
    // 20261211000001_msse_packs.sql: the Class 4 and Class 7 scholarship exams and their banks.
    "msse-4": { status: "beta", audienceMinAge: 0, languages: ["mr", "en"] }, "msse-7": { status: "beta", audienceMinAge: 0, languages: ["mr", "en"] } };
  const MOCK_BANKS = Object.fromEntries(["sat-r", "sat-w", "sat-m"].map(b => [b, { status: "live", languages: ["en"] }])
    .concat(["phy", "chem", "math-in", "bio", "gs", "ca", "csat", "mh-gs", "gre-q", "gre-v"].map(b => [b, { status: "beta", languages: ["en"] }]))
    .concat(["msse-math", "msse-intel", "msse-mr", "msse-en"].map(b => [b, { status: "beta", languages: ["mr", "en"] }])));
  function progressKeyOk(key) {
    if (!KEYS) return PROGRESS_KEYS.has(key);
    return KEYS.serverKeyOk(key, { packs: Object.keys(MOCK_PACKS), banks: Object.keys(MOCK_BANKS) });
  }
  const ENROL_ID_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
  const LOCALE_RE = /^[a-z]{2}(-[A-Z]{2})?$/;
  // my_enrolments()'s answer as the app sees it.
  function enrolmentsOut(r) {
    const x = r || {};
    return {
      activePack: x.active_pack || null,
      implied: x.implied === true,
      enrolments: (Array.isArray(x.enrolments) ? x.enrolments : []).map(e => ({
        pack: e.pack_id, variant: e.variant || null, stage: e.stage || null, examDate: e.exam_date || null,
        target: e.target === null || e.target === undefined ? null : Number(e.target), active: e.active !== false,
        createdAt: e.created_at || null, implied: e.implied === true,
      })),
    };
  }
  // request_exam_build()'s answer and my_exam_requests()'s rows as the app sees them.
  function examBuildOut(r) {
    const x = r || {};
    return { state: ["ok", "invalid", "limited"].includes(x.state) ? x.state : "invalid", status: x.status || null, notify: x.notify === true };
  }
  function examRequestOut(r) {
    const x = r || {};
    return { id: String(x.id || ""), name: String(x.name || ""), status: String(x.status || "queued"), reason: x.reason || null, packId: x.pack_id || null, requestedAt: x.requested_at || null };
  }
  const PROFILE_COLS = "birth_year,country,grade,consent_status,consent_method,share_allowed,report_enabled,timezone,role";
  // Plans and payments (P7): the columns a student or parent may read.
  const ENTITLEMENT_COLS = "id,user_id,pack_id,plan,source,source_ref,starts_at,ends_at,auto_renew,cancelled_at,created_at";
  const PAYMENT_COLS = "id,payer_id,beneficiary_id,plan,pack_id,billing,period,rzp_order_id,rzp_subscription_id,rzp_payment_id,amount_paise,currency,status,period_end,created_at,paid_at";
  // Razorpay Checkout's handler answer, and nothing else, goes to the server.
  const pickCheckout = (f) => {
    const x = f || {};
    return { razorpay_payment_id: String(x.razorpay_payment_id || ""), razorpay_order_id: x.razorpay_order_id ? String(x.razorpay_order_id) : undefined,
      razorpay_subscription_id: x.razorpay_subscription_id ? String(x.razorpay_subscription_id) : undefined, razorpay_signature: String(x.razorpay_signature || "") };
  };
  // plans.json (supabase/functions/_shared/, the one place prices live): loaded
  // once, when plans, gating or checkout first need it.
  let plansLoad = null;
  function loadPlans() {
    if (!plansLoad) {
      plansLoad = fetch(new URL("supabase/functions/_shared/plans.json?v=4", siteUrl()).href)
        .then(r => { if (!r.ok) throw new BackendError("network", "plans.json " + r.status); return r.json(); })
        .catch(e => { plansLoad = null; throw toError(e); });
    }
    return plansLoad;
  }

  class BackendError extends Error {
    constructor(code, message) { super(message || code); this.code = code; this.name = "BackendError"; }
  }

  const NETWORK_RE = /failed to fetch|networkerror|load failed|network request failed|fetch failed|err_internet|offline/i;
  function toError(e, fallback) {
    if (e instanceof BackendError) return e;
    const msg = (e && (e.message || e.msg || e.error_description)) || String(e || fallback || "unknown");
    if ((e && e.name === "TypeError") || NETWORK_RE.test(msg) || (e && e.name === "AuthRetryableFetchError") || (e && e.name === "FunctionsFetchError")) return new BackendError("network", msg);
    if (/invalid login credentials/i.test(msg)) return new BackendError("invalid-credentials", msg);
    if (/email not confirmed/i.test(msg)) return new BackendError("email-not-confirmed", msg);
    if (/password should be|weak password|password is too/i.test(msg) || (e && e.code === "weak_password")) return new BackendError("weak-password", msg);
    if (/consent_required/i.test(msg)) return new BackendError("consent-required", msg);
    // The adults-first switch (20261118000001_adults_first.sql).
    if (/adults[_-]only/i.test(msg)) return new BackendError("adults-only", ADULTS_ONLY_TEXT);
    // Sign-ups in India only (20261207000001_india_signups.sql).
    if (/region[_-]closed/i.test(msg)) return new BackendError("region-closed", REGION_CLOSED_TEXT);
    // The admin dashboard: two-step sign-in is set up but this session hasn't used it.
    if (/aal2_required/i.test(msg)) return new BackendError("aal2-required", msg);
    if (/feature[_-]off/i.test(msg)) return new BackendError("feature-off", msg);
    // The family lock (20261126000001_family_lock.sql).
    if (/parent[_-]locked/i.test(msg)) return new BackendError("parent-locked", msg);
    if (/child[_-]locked/i.test(msg)) return new BackendError("child-locked", msg);
    if (/rate limit|too many|over_email_send_rate_limit|rate_limited/i.test(msg) || (e && e.status === 429)) return new BackendError("rate-limited", msg);
    if (/invalid|validation|must be|locked/i.test(msg)) return new BackendError("invalid", msg);
    return new BackendError(fallback || "unknown", msg);
  }

  const cfg = () => root.SATPREP_CONFIG || {};
  const brandName = () => (root.SATPREP_BRAND && root.SATPREP_BRAND.name) || "the app";
  function siteUrl() {
    const c = cfg();
    if (c.SITE_URL) return c.SITE_URL.replace(/\/?$/, "/");
    // The folder the page's URLs resolve from: its <base href> when it has one
    // (index.html on an exam path such as /neet/ resolves from the site root,
    // platform E1.8), else the page's own folder.
    if (typeof document !== "undefined" && document.baseURI) {
      try { return new URL(".", document.baseURI).href; } catch (_) {}
    }
    return location.origin + location.pathname.replace(/[^/]*$/, "");
  }
  const isLocalHost = () => location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const browserTimeZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (_) { return null; } };
  // The page's language at sign-up (core/i18n.js): saved in the new account's user metadata
  // (lang), so Supabase Auth's emails and supabase/functions/_shared/templates.js write to the
  // parent in it (Marathi-first screens, 2026-12-06).
  const uiLang = () => { try { return root.I18N && root.I18N.lang() === "mr" ? "mr" : "en"; } catch (_) { return "en"; } };

  // ── Which backend ──
  function choose() {
    const params = new URLSearchParams(location.search);
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    const c = cfg();
    const configured = !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY);
    const asked = params.get("backend") || hook.backend || "";
    // DEMO_MODE (config.js) lets a deployed copy run the in-browser mock, with
    // a banner saying so; for showing the app before a real server exists.
    const mockAllowed = isLocalHost() || c.DEMO_MODE === true;
    let kind = configured ? "supabase" : mockAllowed ? "mock" : "unconfigured";
    if (asked === "mock" && mockAllowed) kind = "mock";
    if (asked === "supabase" && configured) kind = "supabase";
    // A demo deployment skips the sign-in page: everyone is signed in to one
    // guest account kept in this browser (IndexedDB), until a real server exists.
    // With the first-visit flow on (FEATURES.firstVisit, default on in a demo;
    // platform P2) a new visitor gets the exam search and the real sign-up
    // flows on the mock instead; only a browser already signed in to that
    // guest account keeps it (its progress stays where it is).
    const demo = kind === "mock" && !configured && c.DEMO_MODE === true && !isLocalHost();
    const demoGuest = demo && (!firstVisitFlag(hook, c, demo) || demoGuestHere());
    const autologin = kind === "mock" ? (params.get("autologin") || (hook.autologin !== undefined ? String(hook.autologin) : "") || (demoGuest ? "guest" : "")) : "";
    return {
      kind,
      autologin,
      consent: params.get("consent") || hook.consent || "",
      persist: params.get("persist") === "1" || hook.persist === true || demo,
      demo,
    };
  }

  // FEATURES.firstVisit (config.js; a test may set SATPREP_TEST_HOOK.features):
  // true or false as set, else on only in a demo deployment. account.js and
  // core/exam-router.js read the same flag (firstVisit() below, features()).
  function firstVisitFlag(hook, c, demo) {
    const h = (hook && hook.features) || {};
    const f = (c && c.FEATURES) || {};
    return typeof h.firstVisit === "boolean" ? h.firstVisit : typeof f.firstVisit === "boolean" ? f.firstVisit : !!demo;
  }
  function firstVisit() {
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    return firstVisitFlag(hook, cfg(), choose().demo);
  }
  // FEATURES.minorAccounts (config.js; a test may set SATPREP_TEST_HOOK.features):
  // accounts for under-18s (parents, child profiles, parental consent). true
  // or false as set, else false: adults first (ops/launch-adults-first.md).
  // account.js, core/exam-router.js features() and the mock below read it.
  function minorAccounts() {
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    const h = hook.features || {};
    const f = cfg().FEATURES || {};
    return typeof h.minorAccounts === "boolean" ? h.minorAccounts : typeof f.minorAccounts === "boolean" ? f.minorAccounts : false;
  }
  const featureOff = () => new BackendError("feature-off", "Parent and child accounts are switched off");
  // update_my_birth_year()'s refusals (server and mock) as errors the page shows. minor-year's
  // words are ours, not the server's (its exception text still names an age; owner rule: no
  // age wording, compliance N1 of 654bdb64).
  const MINOR_YEAR_TEXT = "To change your birth year, email privacy@examstdy.com.";
  function birthYearError(e) {
    const msg = String((e && e.message) || "");
    if (/minor_year/.test(msg)) return new BackendError("minor-year", MINOR_YEAR_TEXT);
    if (/parent[_-]locked/.test(msg)) return new BackendError("parent-locked", "Enter your parent PIN first");
    if (/rate_limited/.test(msg)) return new BackendError("rate-limited", "You've changed it a few times today. Try again tomorrow.");
    return e instanceof BackendError ? e : toError(e);
  }
  // An under-18 birth year on a student's own sign-up (India: 13 to 17 join through a parent).
  const ADULTS_ONLY_TEXT = "Students under 18 join through a parent or guardian's account.";
  const adultsOnly = () => new BackendError("adults-only", ADULTS_ONLY_TEXT);
  // A new account for a country where sign-up isn't open yet (consent.js SIGNUP_COUNTRIES; India for now).
  const REGION_CLOSED_TEXT = "Accounts are open to students in India for now. We'll open other countries soon.";
  const regionClosed = () => new BackendError("region-closed", REGION_CLOSED_TEXT);
  // (Tests only, the mock only: legacyMinorRules keeps the rules from before, every country included.)
  const closedCountry = (country) => typeof country === "string" && !!country && !root.CONSENT.signupOpen(country) && !legacyMinors();
  // A PIN check's answer (check_parent_pin(), check_child_pin(), set_parent_pin()) as a result or an error.
  function pinState(r) {
    const st = r && r.state;
    if (st === "ok") return r;
    if (st === "locked") { const e = new BackendError("locked", "Too many wrong PINs"); e.minutes = r.minutes; throw e; }
    if (st === "feature-off") throw featureOff();
    if (st === "unset") throw new BackendError("pin-unset", "Set your parent PIN first");
    if (st === "pin") throw new BackendError("invalid", "Use a PIN of 4 digits, not 1111 or 1234");
    if (st === "not-a-parent") throw new BackendError("invalid", "Only a parent account has a parent PIN");
    if (st === "pin-child") throw new BackendError("invalid", "Use a parent PIN that isn't one of your children's PINs");
    if (st === "parent-locked") throw new BackendError("parent-locked", "Enter your parent PIN first");
    throw new BackendError("invalid-credentials", "That PIN isn't right");
  }
  // An under-18 birth year: no account of one's own, in either switch position
  // (the family picker, 20261125000001; is_minor_year() on the server). An
  // under-18 in India practises in a parent's account; elsewhere, as a guest.
  const refusedYear = (birthYear) => Number.isInteger(birthYear) && root.CONSENT.isUnder18(birthYear) && !legacyMinors();
  // Tests only, the mock only: SATPREP_TEST_HOOK.legacyMinorRules (with minor
  // accounts on) gives the mock the rules from before the family picker, so the
  // suites for the student-consent path can make the under-18 accounts it was
  // for (as tests/lib.js legacyMinorRules does for the SQL suites).
  function legacyMinors() {
    const hook = root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" ? root.SATPREP_TEST_HOOK : {};
    return hook.legacyMinorRules === true && minorAccounts() && choose().kind === "mock";
  }
  // Parent accounts are India-only for now (handle_new_user() on the server).
  const PARENT_COUNTRY = "IN";

  // M0 launch measurement (supabase/migrations/20261123000001_acquisition.sql):
  // our link's utm_source, utm_campaign and utm_content, read from the page's
  // own address at sign-up and never kept in the browser (fbclid is never
  // read). The server (save_acquisition()) decides what is kept: an adult's
  // new account only, whitelisted values only. The mock mirrors it (acqSave).
  // Nothing with Do Not Track, Global Privacy Control or "Don't count my
  // visits" (track.js TRACK.declined(), the visit counts' own rule); nothing
  // either if track.js isn't loaded, so the rule can't be missed.
  const ACQ_PARAMS = { source: "utm_source", campaign: "utm_campaign", content: "utm_content" };
  function acqDeclined() {
    const T = root.TRACK;
    try { return !(T && typeof T.declined === "function") || T.declined() === true; } catch (_) { return true; }
  }
  function acqFromUrl() {
    const out = {};
    if (acqDeclined()) return out;
    try {
      const q = new URLSearchParams(location.search);
      for (const [k, name] of Object.entries(ACQ_PARAMS)) { const v = q.get(name); if (v) out[k] = v.slice(0, 100); }
    } catch (_) {}
    return out;
  }
  // The tags as a query for a page Auth sends the visitor back to (the Google
  // redirect, an email sign-in link), so a sign-up finished there still has
  // them ("" if none). Auth accepts any address on the site's own host.
  // Only values that pass the same whitelist the server uses (acqClean), so a
  // stray value (an email address, a URL) never rides along in a return link.
  // The link's tags with anything the whitelist would drop removed (the
  // source as written, lower-cased, when it is a recognised one).
  function acqSafe() {
    const raw = acqFromUrl(), c = acqClean(raw), out = {};
    if (c.source) out.source = String(raw.source).toLowerCase();
    if (c.campaign) out.campaign = c.campaign;
    if (c.content) out.content = c.content;
    return out;
  }
  // A question link's question (core/qlink.js; the tab's sign-in intent,
  // core/intent.js) rides back too, as ?q=<id>&qa=<choice> ("n": none), on
  // that exam's own path only: a confirmation link opened in another browser
  // (a phone's default browser after the Facebook or Instagram app's own) has
  // no intent of this tab's, so the page reads it from the address instead
  // (account.js returnIntent; release 2026-11-27). Only an ID and 0-3: no ad
  // tag, nothing about the person.
  function questionParams(q) {
    let x = null;
    try { x = root.EXAMSTDY_INTENT && root.EXAMSTDY_INTENT.peek ? root.EXAMSTDY_INTENT.peek() : null; } catch (_) { x = null; }
    if (!x || x.kind !== "question") return;
    try {
      const R = root.EXAM_ROUTER;
      const p = R && typeof R.parse === "function" ? R.parse(location.pathname) : null;
      if (!p || p.exam !== x.exam) return;
    } catch (_) { return; }
    q.set("q", x.q);
    q.set("qa", x.choice === null ? "n" : String(x.choice));
  }
  function acqQuery() {
    const a = acqSafe(), q = new URLSearchParams();
    for (const [k, name] of Object.entries(ACQ_PARAMS)) if (a[k]) q.set(name, a[k]);
    questionParams(q);
    const s = q.toString();
    return s ? "?" + s : "";
  }
  // Where Auth sends a new student back (the email confirmation, an email
  // sign-in link, the Google redirect): the exam path they signed up on, when
  // the router knows it (/upsc-pre/, an alias as its canonical path; it loads
  // with the app's scripts), else the site's root; plus the ad tags
  // and a question link's question (acqQuery). Always on the site's own host.
  function returnBase() {
    const base = siteUrl();
    let path = "";
    try {
      const R = root.EXAM_ROUTER;
      const p = R && typeof R.parse === "function" ? R.parse(location.pathname) : null;
      if (p && !p.root && p.exam && R.hasPath(p.exam)) path = R.pathFor(p.exam, p.lang).replace(/^\//, "");
    } catch (_) { path = ""; }
    return new URL(path, base).href;
  }
  const returnUrl = () => returnBase() + acqQuery();

  // ── Email links on our own site (/auth/confirm/; supabase/templates/*.html) ──
  // Supabase Auth's emails link to {{ .SiteURL }}/auth/confirm/?token_hash=…&type=…&next={{ .RedirectTo }}
  // instead of <project>.supabase.co/auth/v1/verify (the From address's own
  // domain, and a link mail scanners can't use up: only the page's button
  // spends the token, with verifyOtp). next is the last parameter and is read
  // as everything after "next=" (Auth may or may not percent-encode
  // RedirectTo, whose own query holds the ad tags); only a page on this site
  // is accepted, otherwise the site's root.
  const EMAIL_LINK_TYPES = ["signup", "email", "magiclink", "recovery", "invite", "email_change"];
  function parseEmailLink(href) {
    let u;
    try { u = new URL(href); } catch (_) { return null; }
    const search = u.search.replace(/^\?/, "");
    const at = search.search(/(^|&)next=/);
    const head = at === -1 ? search : search.slice(0, at);
    let rawNext = at === -1 ? "" : search.slice(at).replace(/^&?next=/, "");
    const q = new URLSearchParams(head);
    const tokenHash = q.get("token_hash") || "";
    const type = q.get("type") || "";
    if (!/^[A-Za-z0-9_-]{8,200}$/.test(tokenHash) || !EMAIL_LINK_TYPES.includes(type)) return null;
    if (/^[a-z]+%3A/i.test(rawNext) || /^%2F/i.test(rawNext)) { try { rawNext = decodeURIComponent(rawNext); } catch (_) { rawNext = ""; } }
    return { tokenHash, type, next: safeNext(rawNext, u.origin) };
  }
  // A page on this site (same origin as the link), as a path with its query; else the site root.
  // The result is used as a URL relative to this page (location.replace, the
  // "Go to" link), so it must also stay on this site when read again: a path
  // starting with "//" or "/\\" is another host there (tester B1, 2026-11-20:
  // "/.//example.org", "https://<site>//example.org", "/..//example.org").
  // Backslashes and control characters are refused outright.
  function safeNext(raw, origin) {
    let fallback = "/";
    try { fallback = new URL(siteUrl()).pathname || "/"; } catch (_) {}
    if (!/^\/(?![\/\\])/.test(fallback)) fallback = "/";
    if (!raw || /[\\\u0000-\u001f\u007f]/.test(raw)) return fallback;
    try {
      const n = new URL(raw, origin + "/");
      if (n.origin !== origin) return fallback;
      const out = n.pathname + n.search;
      if (!/^\/(?![\/\\])/.test(out)) return fallback;
      if (new URL(out, origin + "/").origin !== origin) return fallback;
      return out;
    } catch (_) { return fallback; }
  }
  // A sign-up with a birth year that may be under 18 (minor accounts on):
  // M0 sends nothing about where it came from, no acq_* metadata and no tags
  // in the link Auth sends back (returnBase() only).
  const minorYear = (birthYear) => Number.isInteger(birthYear) && root.CONSENT.isUnder18(birthYear);
  // As acq_source_clean() and acq_tag_clean() in the migration.
  const acqTag = (v) => (typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) && !/[0-9]{7,}/.test(v) ? v : null);
  function acqClean(a) {
    const s = String((a && a.source) || "").toLowerCase();
    return { source: s === "fb" || s === "facebook" ? "facebook" : s === "ig" || s === "instagram" ? "instagram" : null, campaign: acqTag(a && a.campaign), content: acqTag(a && a.content) };
  }

  // This browser is signed in to the demo's one guest account (the mock's
  // autologin user; account.js remembers the account as "satprep:account").
  function demoGuestHere() {
    try {
      const a = JSON.parse(localStorage.getItem("satprep:account") || "null");
      return !!a && a.email === "autologin@example.test";
    } catch (_) { return false; }
  }

  // A demo deployment (DEMO_MODE on a non-local host) says plainly that
  // nothing leaves this browser.
  function showDemoBanner() {
    const add = () => {
      if (document.getElementById("demoBanner")) return;
      const b = document.createElement("div");
      b.id = "demoBanner";
      b.setAttribute("role", "status");
      b.textContent = "Demo: progress stays in this browser only.";
      // A small corner label that never takes clicks or covers the app's header.
      b.style.cssText = "position:fixed;left:8px;bottom:8px;max-width:min(360px,calc(100vw - 16px));z-index:50;pointer-events:none;padding:4px 10px;border-radius:8px;font:600 12px/1.35 system-ui,sans-serif;background:#fff3cd;color:#5c4400;border:1px solid #e0c36c;opacity:.92";
      document.body.appendChild(b);
    };
    if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
  }

  function create() {
    const pick = choose();
    if (pick.kind === "mock" && !isLocalHost()) showDemoBanner();
    if (pick.kind === "unconfigured") return createUnconfigured();
    return pick.kind === "supabase" ? createSupabase() : createMock(pick);
  }

  // A deployed site whose config.js is empty: every call fails with
  // "not-configured" (account.js and confirm.html say so).
  function createUnconfigured() {
    const no = async () => { throw new BackendError("not-configured", "No server is configured"); };
    return new Proxy({ kind: "unconfigured", isMock: false, ephemeral: false, autologin: false, recovery: false,
      onAuthChange() { return () => {}; },
      storedUserId() { return null; },
    }, { get: (t, k) => (k in t ? t[k] : typeof k === "string" && k !== "then" ? no : undefined) });
  }

  // ── "Report a problem" (core/report.js, platform P8) ──
  // A report's fields as the content_reports table checks them
  // (supabase/migrations/20261116000002_content_reports.sql), and its admin
  // view: reports grouped by item, as admin_content_reports() returns them.
  // The limits are content_report_limit()'s (and core/report.js's queue's).
  const REPORT_REASONS = ["wrong-answer", "unclear", "typo", "explanation", "other"];
  const REPORT_STATUSES = ["open", "triaged", "fixed"];
  const REPORT_LIMITS = { perDay: 20, perItemPerDay: 3 };
  const REPORT_ITEM_RE = /^[a-z0-9][a-z0-9:_-]{1,63}$/;
  function reportFields(r) {
    const x = r || {};
    const row = { item_id: String(x.item || ""), item_rev: Number(x.rev), pack: String(x.pack || ""), reason: String(x.reason || ""),
      comment: typeof x.comment === "string" ? x.comment.trim() : "", app_version: String(x.app || "") };
    if (!REPORT_ITEM_RE.test(row.item_id) || !Number.isInteger(row.item_rev) || row.item_rev < 1 || row.item_rev > 100000 ||
        !/^[a-z0-9][a-z0-9-]{1,19}$/.test(row.pack) || !REPORT_REASONS.includes(row.reason) || row.comment.length > 500 ||
        !/^[A-Za-z0-9._-]{1,32}$/.test(row.app_version)) throw new BackendError("invalid", "invalid report");
    return row;
  }
  // rows: content_reports rows (no user_id). One entry per item, the most
  // recently reported first: status open while any report is open, else
  // triaged while any is, else fixed.
  function reportsByItem(rows) {
    const by = new Map();
    for (const r of rows) {
      if (!by.has(r.item_id)) by.set(r.item_id, { item_id: r.item_id, packs: [], revs: [], count: 0, open: 0, triaged: 0, fixed: 0, reasons: {}, comments: [], first_at: r.created_at, last_at: r.created_at });
      const e = by.get(r.item_id);
      e.count++;
      e[r.status]++;
      e.reasons[r.reason] = (e.reasons[r.reason] || 0) + 1;
      if (!e.packs.includes(r.pack)) e.packs.push(r.pack);
      if (!e.revs.includes(r.item_rev)) e.revs.push(r.item_rev);
      if (r.comment) e.comments.push({ reason: r.reason, rev: r.item_rev, comment: r.comment, created_at: r.created_at });
      if (r.created_at < e.first_at) e.first_at = r.created_at;
      if (r.created_at > e.last_at) e.last_at = r.created_at;
    }
    return [...by.values()].map(e => ({ ...e, packs: e.packs.sort(), revs: e.revs.sort((a, b) => a - b),
      comments: e.comments.sort((a, b) => (a.created_at < b.created_at ? 1 : -1)),
      status: e.open ? "open" : e.triaged ? "triaged" : "fixed" })).sort((a, b) => (a.last_at < b.last_at ? 1 : a.last_at > b.last_at ? -1 : 0));
  }

  // The owner's admin dashboard (admin.html, 20261119000001_site_stats.sql):
  // which stats RPC each tab reads, and the cost ledger's rules
  // (admin_add_cost()). Every stats call takes a date range of India days
  // and whether our own admin traffic and staff accounts count.
  // days (20261203000001_dashboard_days.sql): visits, practice starts and
  // sign-ups per day, optionally for one source, campaign or device (dim, key).
  // gst (20261204000001_cost_gst_base.sql): the ad costs marked "before GST"
  // per month (no include_own: costs aren't anyone's traffic).
  // landing (20261210000001_landing_funnel.sql): the signed-out landing's steps,
  // optionally for one device.
  const ADMIN_STATS = { traffic: "admin_traffic_stats", learning: "admin_learning_stats", accounts: "admin_account_stats", content: "admin_content_stats", money: "admin_money_stats", acquisition: "admin_acquisition_stats",
    days: "admin_traffic_days", gst: "admin_cost_gst_base", landing: "admin_landing_funnel" };
  const ADMIN_DEVICES = ["mobile", "tablet", "desktop", "(unknown)"];
  const NO_OWN = ["content", "gst"];
  // An ad cost marked "before GST" (admin_cost_gst_base()'s rule): Meta's 18% GST is added on it.
  const beforeGst = (x) => x.category === "ads" && /before\s*gst/i.test(String(x.source || "") + " " + String(x.note || ""));
  const ADMIN_DIMS = ["source", "campaign", "device"];
  const COST_CATEGORIES = ["ai", "ads", "hosting", "email", "domain", "other"];
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  function adminArgs(name, a) {
    const x = a || {};
    if (!ADMIN_STATS[name] || !DAY_RE.test(String(x.from || "")) || !DAY_RE.test(String(x.to || "")) || x.from > x.to) throw new BackendError("invalid", "invalid stats request");
    const out = { p_from: x.from, p_to: x.to };
    if (!NO_OWN.includes(name)) out.p_include_own = !!x.includeOwn;
    if (name === "days" && x.dim != null) {
      if (!ADMIN_DIMS.includes(x.dim) || typeof x.key !== "string" || !x.key || x.key.length > 200) throw new BackendError("invalid", "invalid stats filter");
      out.p_dim = x.dim; out.p_key = x.key;
    }
    if (name === "landing" && x.device != null) {
      if (!ADMIN_DEVICES.includes(x.device)) throw new BackendError("invalid", "invalid stats filter");
      out.p_device = x.device;
    }
    // The landing pages to count (admin.js landingPaths(), from the pack registry), in the
    // server's own shape (admin_landing_funnel: 1-20 paths, lower case); left out, the server's
    // default applies.
    if (name === "landing" && x.paths != null) {
      if (!Array.isArray(x.paths) || x.paths.length < 1 || x.paths.length > 20 || !x.paths.every(p => typeof p === "string" && /^\/[a-z0-9/_.-]{0,80}$/.test(p))) throw new BackendError("invalid", "invalid stats filter");
      out.p_paths = x.paths.slice();
    }
    return out;
  }
  // admin_add_team_account()'s arguments: an email and a note of at most 200 characters.
  const TEAM_DOMAIN_RE = /@examstdy\.com$/i;
  function teamFields(email, note) {
    const e = String(email || "").trim().toLowerCase(), n = String(note || "").trim();
    if (e.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) || n.length > 200) throw new BackendError("invalid", "invalid team account");
    return { p_email: e, p_note: n };
  }
  function costFields(c) {
    const x = c || {};
    const amount = Number(x.amount);
    const row = { p_day: String(x.day || ""), p_category: String(x.category || ""), p_amount_inr: Math.round(amount * 100) / 100,
      p_source: String(x.source || "").trim(), p_note: String(x.note || "").trim() };
    if (!DAY_RE.test(row.p_day) || !COST_CATEGORIES.includes(row.p_category) || !Number.isFinite(amount) || amount <= 0 || amount > 1e8 ||
        Math.abs(Math.round(amount * 100) - amount * 100) > 1e-6 || row.p_source.length > 80 || row.p_note.length > 300) throw new BackendError("invalid", "invalid cost");
    return row;
  }

  // The Deploys tab (20261201000001_ops_issues.sql): the owner resolves or
  // dismisses one of the deployer's open issues, with an optional note.
  function opsResolveFields(d) {
    const x = d || {};
    const row = { p_id: Number(x.id), p_status: String(x.status || ""), p_note: String(x.note || "").trim() || null };
    if (!Number.isInteger(row.p_id) || row.p_id < 1 || !["resolved", "dismissed"].includes(row.p_status) || (row.p_note && row.p_note.length > 2000)) {
      throw new BackendError("invalid", "invalid issue decision");
    }
    return row;
  }

  // The Approvals tab (20261120000001_content_agents.sql): the owner's decision
  // on a content batch the agents built. approve (a new exam's batch needs the
  // name to show for it) or reject (with a note for the next author).
  const BATCH_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  function decisionFields(d) {
    const x = d || {};
    const row = { p_id: String(x.id || ""), p_decision: String(x.decision || ""), p_note: String(x.note || "").trim() || null,
      p_display_name: String(x.displayName || "").replace(/\s+/g, " ").trim() || null };
    if (!BATCH_ID_RE.test(row.p_id) || !["approve", "reject"].includes(row.p_decision) || (row.p_note && row.p_note.length > 1000) ||
        (row.p_decision === "reject" && !row.p_note) || (row.p_display_name && (row.p_display_name.length < 2 || row.p_display_name.length > 80 || /[<>@]/.test(row.p_display_name)))) {
      throw new BackendError("invalid", "invalid decision");
    }
    return row;
  }

  // The dashboard's own session: a Supabase client whose session lives in
  // this tab only (sessionStorage "examstdy:admin-auth", gone when the tab
  // closes; never localStorage, and never the app's own session), signed in
  // with the admin's email and password on the page. It calls only the admin
  // RPCs; everyone without the admin role (public.staff) is refused by them.
  function createAdminSupabase() {
    const c = cfg();
    const KEY = "examstdy:admin-auth";
    let sb = null;
    const unwrap = ({ data, error }, fallback) => { if (error) throw toError(error, fallback); return data; };
    return {
      kind: "supabase", isMock: false, tabOnly: true,
      async init() {
        if (!root.supabase || !root.supabase.createClient) await loadScript(SUPABASE_JS.url, SUPABASE_JS.integrity);
        sb = root.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY, {
          auth: { storage: root.sessionStorage, storageKey: KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
        });
      },
      async sessionUserId() {
        try { const { data } = await sb.auth.getSession(); return data && data.session ? data.session.user.id : null; } catch (_) { return null; }
      },
      async signIn({ email, password }) { unwrap(await sb.auth.signInWithPassword({ email, password })); },
      async signOut() {
        try { await sb.auth.signOut({ scope: "local" }); } catch (_) {}
        try { root.sessionStorage.removeItem(KEY); } catch (_) {}
      },
      async isAdmin() { return unwrap(await sb.rpc("is_content_admin")) === true; },
      // Two-step sign-in (Supabase Auth MFA, TOTP): { enrolled, factorId, current, next }.
      // With a verified factor the stats need an aal2 session (admin_aal_ok()).
      async mfaStatus() {
        const f = unwrap(await sb.auth.mfa.listFactors());
        const totp = ((f && f.totp) || []).find(x => x.status === "verified") || null;
        const a = unwrap(await sb.auth.mfa.getAuthenticatorAssuranceLevel());
        return { enrolled: !!totp, factorId: totp ? totp.id : null, current: a && a.currentLevel, next: a && a.nextLevel };
      },
      // A new authenticator app: { factorId, qr (an SVG data URL), secret }; confirmed by mfaVerify.
      async mfaEnroll() {
        const d = unwrap(await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: brandName() + " admin " + new Date().toISOString().slice(0, 10) }));
        return { factorId: d.id, qr: d.totp && d.totp.qr_code, secret: d.totp && d.totp.secret };
      },
      async mfaVerify(factorId, code) {
        if (!/^\d{6}$/.test(String(code || ""))) throw new BackendError("invalid", "enter the 6-digit code");
        unwrap(await sb.auth.mfa.challengeAndVerify({ factorId, code: String(code) }));
      },
      async adminStats(name, args) { return unwrap(await sb.rpc(ADMIN_STATS[name] || "-", adminArgs(name, args)), "forbidden"); },
      // The team accounts left out of the numbers (admin_*_team_account*).
      async listTeam() { const r = unwrap(await sb.rpc("admin_list_team_accounts"), "forbidden"); return Array.isArray(r) ? r : []; },
      async addTeam(email, note) { return unwrap(await sb.rpc("admin_add_team_account", teamFields(email, note)), "forbidden"); },
      async removeTeam(userId) {
        if (!/^[0-9a-f-]{36}$/.test(String(userId || ""))) throw new BackendError("invalid", "invalid account");
        return { removed: unwrap(await sb.rpc("admin_remove_team_account", { p_user: userId }), "forbidden") };
      },
      async addCost(cost) { return { id: unwrap(await sb.rpc("admin_add_cost", costFields(cost)), "forbidden") }; },
      async deleteCost(id) {
        if (!Number.isInteger(id) || id < 1) throw new BackendError("invalid", "invalid cost id");
        return { deleted: unwrap(await sb.rpc("admin_delete_cost", { p_id: id }), "forbidden") };
      },
      async listReports() {
        const res = unwrap(await sb.rpc("admin_content_reports"), "forbidden");
        return Array.isArray(res) ? res : [];
      },
      async setReportStatus(item, status) {
        if (!REPORT_ITEM_RE.test(String(item || "")) || !REPORT_STATUSES.includes(status)) throw new BackendError("invalid", "invalid status");
        return { updated: unwrap(await sb.rpc("admin_set_report_status", { p_item: item, p_status: status }), "forbidden") };
      },
      // The Approvals tab: { pending, history, spend, runs }, one batch, the decision.
      async listBatches() { return unwrap(await sb.rpc("admin_list_batches", { p_limit: 30 }), "forbidden"); },
      async getBatch(id) {
        if (!BATCH_ID_RE.test(String(id || ""))) throw new BackendError("invalid", "invalid batch id");
        return unwrap(await sb.rpc("admin_get_batch", { p_id: id }), "forbidden");
      },
      async decideBatch(d) { return unwrap(await sb.rpc("admin_decide_batch", decisionFields(d)), "forbidden"); },
      // The Deploys tab: { open, closed, counts }, and the owner's decision on one issue.
      async listOpsIssues() { return unwrap(await sb.rpc("admin_list_ops_issues", { p_limit: 50 }), "forbidden"); },
      async resolveOpsIssue(d) { return unwrap(await sb.rpc("admin_resolve_ops_issue", opsResolveFields(d)), "forbidden"); },
    };
  }
  // The backend of the admin page: with the real project, the tab-only session above;
  // otherwise (the mock: development and tests) the app's own backend, whose
  // signed-in mock admin (mockGrantAdmin) sees the mock's numbers.
  function createAdmin() {
    return choose().kind === "supabase" ? createAdminSupabase() : create();
  }

  // ════════════════════════ Supabase ════════════════════════

  function loadScript(src, integrity) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      if (integrity) { s.integrity = integrity; s.crossOrigin = "anonymous"; }
      s.onload = resolve;
      s.onerror = () => reject(new BackendError("network", "Couldn't load " + src));
      document.head.appendChild(s);
    });
  }

  function createSupabase() {
    const c = cfg();
    const STORAGE_KEY = "satprep:sb-auth";
    let sb = null;
    const listeners = new Set();
    // Supabase puts type=recovery in the URL hash of password-reset links and
    // clears the hash while starting, so it is read first.
    const recovery = /type=recovery/.test(location.hash);
    // Emails signed up in this page with an under-18 birth year: their
    // confirmation link, sent again, carries no tags either (minorYear).
    const minorSignups = new Set();
    const lowerEmail = (e) => String(e || "").trim().toLowerCase();

    const emit = (event, uid) => listeners.forEach(f => { try { f(event, uid); } catch (_) {} });
    const unwrap = ({ data, error }, fallback) => { if (error) throw toError(error, fallback); return data; };
    // Supabase Auth's sign-up for an email that already has a confirmed
    // account (with "Confirm email" on) answers like a new sign-up but with no
    // identity and no session, and sends no email: that is Auth's own answer to
    // any caller, so the page may say "You already have an account" without
    // telling anyone more than Auth's API already does (owner, 2026-11-19;
    // supabase/README.md "Existing accounts"). With "Confirm email" off it is
    // an error instead (user_already_exists): the same answer.
    const signUpAnswer = (data) => ({ needsVerification: !data.session,
      alreadyRegistered: !data.session && !!data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0 });
    async function authSignUp(args) {
      const r = await sb.auth.signUp(args);
      if (r.error && (r.error.code === "user_already_exists" || /already registered/i.test(String(r.error.message || "")))) return { needsVerification: false, alreadyRegistered: true };
      return signUpAnswer(unwrap(r));
    }

    // The family lock, on the page: a parent account's sensitive call needs the
    // session unlocked with the parent PIN (the server checks it too, where it can).
    // own: the parent's own account action (the data export): a parent with no
    // parent PIN and no children yet counts as unlocked (account_unlocked, 20261129000002).
    async function requireParentUnlocked(own) {
      if (!minorAccounts()) return;
      const { data: prof } = await sb.from("profiles").select("role").eq("id", await uid()).maybeSingle();
      if (!prof || prof.role !== "parent") return;
      const st = unwrap(await sb.rpc("family_session_state")) || {};
      if (st.unlocked !== true && !(own && st.account_unlocked === true)) throw new BackendError("parent-locked", "Enter your parent PIN first");
    }
    async function uid() {
      const { data } = await sb.auth.getSession();
      if (!data || !data.session) throw new BackendError("not-signed-in");
      return data.session.user.id;
    }

    // Edge Function errors come back as { error: { code, message } } with a non-2xx status.
    async function invoke(name, body) {
      const { data, error } = await sb.functions.invoke(name, { body });
      if (!error) return data;
      let detail = null;
      try { if (error.context && typeof error.context.json === "function") detail = await error.context.json(); } catch (_) {}
      if (detail && detail.error) throw new BackendError(detail.error.code || "unknown", detail.error.message || "");
      throw toError(error);
    }

    // Drops the saved session without calling Auth (supabase-js reads its session from storage).
    function forgetSession() {
      try { if (sb && sb.auth && sb.auth.stopAutoRefresh) sb.auth.stopAutoRefresh(); } catch (_) {}
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      emit("SIGNED_OUT", null);
    }

    const api = {
      kind: "supabase", isMock: false, ephemeral: false,
      recovery,

      async init() {
        if (!root.supabase || !root.supabase.createClient) await loadScript(SUPABASE_JS.url, SUPABASE_JS.integrity);
        sb = root.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit", storageKey: STORAGE_KEY },
        });
        sb.auth.onAuthStateChange((event, session) => emit(event, session ? session.user.id : null));
      },

      async signUp({ email, password, birthYear, country, grade, parentEmail }) {
        // The server refuses these too (profiles_signup_country, profiles_adults_only): no account is made.
        if (closedCountry(country)) throw regionClosed();
        if (refusedYear(birthYear)) throw adultsOnly();
        // M0: an adult's sign-up carries the link's tags; the database keeps
        // them only on an adult's new profile and never in the user metadata.
        // An under-18's (minor accounts on) carries none (minorYear).
        const minor = minorYear(birthYear);
        if (minor) minorSignups.add(lowerEmail(email)); else minorSignups.delete(lowerEmail(email));
        const acq = minor ? {} : Object.fromEntries(Object.entries(acqSafe()).map(([k, v]) => ["acq_" + k, v]));
        return authSignUp({
          email, password,
          // The confirmation link comes back to the exam path they signed up on (returnUrl; returnBase for an under-18).
          options: { emailRedirectTo: minor ? returnBase() : returnUrl(), data: { birth_year: birthYear, country, grade: grade || null, timezone: browserTimeZone(), parent_email: parentEmail || null, lang: uiLang(), ...acq } },
        });
      },
      async signInWithPassword({ email, password }) {
        unwrap(await sb.auth.signInWithPassword({ email, password }));
      },
      async signInWithMagicLink({ email }) {
        // M0: the exam path and the link's tags come back with the sign-in link (a new account finishes there).
        unwrap(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: returnUrl(), shouldCreateUser: true, data: { lang: uiLang() } } }));
      },
      async signInWithGoogle() {
        unwrap(await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: returnUrl() } }));
        return { redirected: true };
      },
      // Facebook: the way in that works inside the Facebook and Instagram apps' own browsers
      // (Google refuses them). The same redirect back to the exam path and question as
      // Google's; Facebook's "email" permission is where Supabase reads the address from.
      async signInWithFacebook() {
        unwrap(await sb.auth.signInWithOAuth({ provider: "facebook", options: { redirectTo: returnUrl(), scopes: "email" } }));
        return { redirected: true };
      },
      // Google's own button (Google Identity Services, account.js): its ID
      // token, and the raw nonce whose SHA-256 the token carries. No redirect;
      // the session is saved like any other sign-in.
      async signInWithIdToken({ token, nonce }) {
        unwrap(await sb.auth.signInWithIdToken({ provider: "google", token, nonce }));
      },
      async requestPasswordReset(email) {
        unwrap(await sb.auth.resetPasswordForEmail(email, { redirectTo: siteUrl() }));
      },
      // A reset link's session (recovery): Supabase Auth, as always. A family
      // parent otherwise (compliance r2 R1): the account function, which needs
      // the session unlocked with the parent PIN and the current password.
      async updatePassword(password, { current } = {}) {
        if (!recovery && minorAccounts()) {
          const { data: prof } = await sb.from("profiles").select("role").eq("id", await uid()).maybeSingle();
          if (prof && prof.role === "parent") { await invoke("account", { action: "change-password", password, current: current == null ? "" : String(current) }); return; }
        }
        const { error } = await sb.auth.updateUser({ password });
        if (!error) return;
        // A reset link's session, with hosted Auth's "Require current password
        // when updating" on: the account function sets it (the link proved the mailbox).
        if (recovery && /current password|current_password|reauthenticat/i.test(String(error.message || error.msg || ""))) {
          await invoke("account", { action: "recovery-password", password });
          return;
        }
        throw toError(error);
      },
      // The /auth/confirm/ page's button (parseEmailLink): spends the emailed
      // token_hash with Auth's verifyOtp; the session is saved like any other
      // sign-in (this page and the app share STORAGE_KEY). A recovery
      // session's amr says "recovery" (the account function's recovery-password).
      async verifyEmailLink({ tokenHash, type }) {
        if (!/^[A-Za-z0-9_-]{8,200}$/.test(String(tokenHash || "")) || !EMAIL_LINK_TYPES.includes(type)) throw new BackendError("invalid", "This link isn't complete");
        unwrap(await sb.auth.verifyOtp({ token_hash: tokenHash, type }), "link-expired");
        return { recovery: type === "recovery" };
      },
      async resendVerification(email) {
        unwrap(await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: minorSignups.has(lowerEmail(email)) ? returnBase() : returnUrl() } }));
      },
      async signOut() {
        try { await sb.auth.signOut({ scope: "local" }); } catch (_) {}
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      },
      onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },

      // The saved session's user ID: synchronous, no network, never refreshes.
      storedUserId() {
        try {
          const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          return (s && s.user && s.user.id) || null;
        } catch (_) { return null; }
      },

      // The signed-in user's ID from the saved session, without the network.
      async sessionUserId() {
        try {
          const { data } = await sb.auth.getSession();
          if (data && data.session) return data.session.user.id;
        } catch (_) {}
        try {
          const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          return (s && s.user && s.user.id) || null;
        } catch (_) { return null; }
      },

      async currentUser() {
        const { data, error } = await sb.auth.getSession();
        if (error && NETWORK_RE.test(error.message || "")) throw toError(error);
        const session = data && data.session;
        if (!session) return null;
        const u = session.user;
        const [prof, contacts, consents] = await Promise.all([
          sb.from("profiles").select(PROFILE_COLS).eq("id", u.id).maybeSingle(),
          sb.from("parent_contacts").select("id,email,kind,approval,confirmed_at,unsubscribed_at").eq("user_id", u.id).order("created_at"),
          sb.from("consents").select("parent_email,method,sent_at,confirmed_at").eq("user_id", u.id).order("sent_at", { ascending: false }).limit(1),
        ]);
        for (const r of [prof, contacts, consents]) if (r.error) throw toError(r.error);
        if (!prof.data) {
          // Every account has a profile, so none means the account may have
          // been deleted (a parent withdrew consent, or another device deleted
          // it) while this device kept its session. Auth says for sure.
          const { error: gone } = await sb.auth.getUser();
          if (gone && (gone.status === 403 || gone.status === 404 || /user_not_found|does not exist/i.test((gone.code || "") + " " + (gone.message || "")))) {
            await api.signOut();
            const e = new BackendError("account-deleted", "This account no longer exists");
            e.userId = u.id;
            throw e;
          }
        }
        const p = prof.data || {};
        const meta = u.user_metadata || {};
        const last = consents.data && consents.data[0];
        // Family accounts (P3): the role, and a child's name (their own child_profiles row).
        const role = p.role || "student";
        let displayName = null, exams = null;
        if (role === "child") {
          const cp = await sb.from("child_profiles").select("display_name,exams").eq("user_id", u.id).maybeSingle();
          if (cp.error) throw toError(cp.error);
          displayName = cp.data ? cp.data.display_name : null;
          exams = cp.data && Array.isArray(cp.data.exams) ? cp.data.exams : [];
        }
        return {
          id: u.id,
          // A child's auth user has a made-up address that is never shown or mailed.
          email: role === "child" ? null : u.email,
          role, displayName, exams,
          provider: (u.app_metadata && u.app_metadata.provider) || "email",
          profile: {
            birthYear: p.birth_year || null, country: p.country || null, grade: p.grade || null,
            consentStatus: p.consent_status || "incomplete", consentMethod: p.consent_method || null, shareAllowed: p.share_allowed === true,
            reportEnabled: p.report_enabled !== false, timezone: p.timezone || null,
          },
          consent: last ? { parentEmail: last.parent_email, method: last.method, sentAt: last.sent_at, confirmedAt: last.confirmed_at } : null,
          contacts: (contacts.data || []).map(contactOut),
          parentEmailHint: typeof meta.parent_email === "string" ? meta.parent_email : null,
        };
      },

      async completeProfile({ birthYear, country, grade, parentEmail }) {
        if (closedCountry(country)) throw regionClosed();
        if (refusedYear(birthYear)) throw adultsOnly();
        unwrap(await sb.rpc("complete_profile", { p_birth_year: birthYear, p_country: country, p_grade: grade || null, p_timezone: browserTimeZone(), p_parent_email: parentEmail || null }));
      },
      // M0, after a Google or email-link sign-up got its adult birth year: the
      // link's tags in this page's address, if any, to the "account" function.
      async recordAcquisition() {
        const a = acqFromUrl();
        if (!Object.keys(a).length) return { saved: false };
        const res = await invoke("account", { action: "acquisition", source: a.source || null, campaign: a.campaign || null, content: a.content || null });
        return { saved: !!(res && res.saved === true) };
      },
      async setTimezone(tz) {
        const id = await uid();
        unwrap(await sb.from("profiles").update({ timezone: tz }).eq("id", id));
      },

      async loadProgress({ since } = {}) {
        // Only the account's own rows: a parent may also read their children's
        // (progress_read_children, P3), which must never sync into this device.
        let q = sb.from("progress").select("key,value,meta,rev,updated_at").eq("user_id", await uid());
        if (since) q = q.gt("updated_at", since);
        return { rows: unwrap(await q) || [] };
      },
      async saveProgress({ key, value, meta, baseRev }) {
        const res = unwrap(await sb.rpc("save_progress", { p_key: key, p_value: value, p_meta: meta || {}, p_base_rev: baseRev || 0 }));
        return { ok: !!res.ok, row: res.row || null };
      },
      async loadEnrolments() {
        return enrolmentsOut(unwrap(await sb.rpc("my_enrolments")));
      },
      async setEnrolment({ pack, variant, stage, examDate, target, active, makeActive } = {}) {
        return enrolmentsOut(unwrap(await sb.rpc("set_enrolment", {
          p_pack: pack, p_variant: variant || null, p_stage: stage || null, p_exam_date: examDate || null,
          p_target: target === undefined ? null : target, p_active: active !== false, p_make_active: makeActive === true,
        })));
      },
      async setLocale(locale) {
        if (locale !== null && !LOCALE_RE.test(String(locale))) throw new BackendError("invalid", "invalid locale");
        const id = await uid();
        unwrap(await sb.from("profiles").update({ locale }).eq("id", id));
      },

      // ── Family accounts (platform P3; 20261116000001_family.sql and the
      // "family" Edge Function). Same shapes as the mock's. ──
      async signUpParent({ email, password, birthYear, country }) {
        // Switched off: the server would make an ordinary student account of it.
        if (!minorAccounts()) throw featureOff();
        // An adult: 18 or over by the birth-year rule (is_minor_year() on the
        // server), whatever the country's consent age.
        if (!Number.isInteger(birthYear) || root.CONSENT.isUnder18(birthYear)) throw new BackendError("invalid", "A parent or guardian signing up must be an adult");
        if (country !== PARENT_COUNTRY) throw new BackendError("invalid", "Parent accounts are for parents in India");
        // No ad tags (siteUrl(), not returnUrl()): parents aren't attributed (owner, 2026-11-19).
        return authSignUp({
          email, password,
          options: { emailRedirectTo: siteUrl(), data: { birth_year: birthYear, country, timezone: browserTimeZone(), account_role: "parent" } },
        });
      },
      // ── The family picker (20261125000001_family_picker.sql): everything on
      // the parent's session. PIN answers: { state: "ok" } or a BackendError
      // invalid-credentials, locked (err.minutes), feature-off. ──
      async parentPinSet() {
        if (!minorAccounts()) throw featureOff();
        return unwrap(await sb.rpc("parent_pin_set")) === true;
      },
      async setParentPin({ pin, current }) {
        if (!minorAccounts()) throw featureOff();
        return pinState(unwrap(await sb.rpc("set_parent_pin", { p_pin: String(pin || ""), p_current: current == null ? null : String(current) })));
      },
      async checkParentPin(pin) {
        if (!minorAccounts()) throw featureOff();
        return pinState(unwrap(await sb.rpc("check_parent_pin", { p_pin: String(pin || "") })));
      },
      // -> { id, userId, name, exams } of the child, when the PIN is right.
      async checkChildPin({ id, pin }) {
        if (!minorAccounts()) throw featureOff();
        const r = pinState(unwrap(await sb.rpc("check_child_pin", { p_child: id, p_pin: String(pin || "") })));
        return { id: r.child.id, userId: r.child.user_id, name: r.child.name, exams: Array.isArray(r.child.exams) ? r.child.exams : [] };
      },
      // The session's family state (20261126000001): { unlocked, child: { id, userId, name, exams } | null }.
      async familySessionState() {
        if (!minorAccounts()) throw featureOff();
        const r = unwrap(await sb.rpc("family_session_state")) || {};
        const c = r.child;
        return { unlocked: r.unlocked === true, child: c ? { id: c.id, userId: c.user_id, name: c.name, exams: Array.isArray(c.exams) ? c.exams : [] } : null };
      },
      // "Who's practising?" from the parent page: the session is locked again.
      async lockFamilySession() {
        unwrap(await sb.rpc("lock_family_session"));
      },
      // "Forgot PIN?" (20261127000001_parent_pin_reset.sql, the family function):
      // (a) the account password again; (b) an emailed one-time link, then redeemed.
      async parentPinResetWithPassword({ password, pin }) {
        if (!minorAccounts()) throw featureOff();
        await invoke("family", { action: "pin-reset-password", password: String(password || ""), pin: String(pin || "") });
        return { ok: true };
      },
      async parentPinResetEmail() {
        if (!minorAccounts()) throw featureOff();
        await invoke("family", { action: "pin-reset-email" });
        return { sent: true };
      },
      async parentPinResetRedeem({ token, pin }) {
        if (!minorAccounts()) throw featureOff();
        const r = await invoke("family", { action: "pin-reset-redeem", token: String(token || ""), pin: String(pin || "") });
        return { ok: true, signedIn: !!(r && r.signedIn) };
      },
      // Child mode's "Report a problem": the reason only, on the child's profile.
      async childSubmitReport({ id, item, rev, pack, reason, app }) {
        const row = reportFields({ item, rev, pack, reason, comment: "", app });
        unwrap(await sb.rpc("child_submit_report", { p_child: id, p_item_id: row.item_id, p_item_rev: row.item_rev, p_pack: row.pack, p_reason: row.reason, p_app_version: row.app_version }));
        return { ok: true };
      },
      // The child's synced progress (progress_read_children), for the sync engine in child mode.
      async childLoadProgress({ userId, since } = {}) {
        let q = sb.from("progress").select("key,value,meta,rev,updated_at").eq("user_id", userId);
        if (since) q = q.gt("updated_at", since);
        return { rows: unwrap(await q) || [] };
      },
      async childSaveProgress({ id, key, value, meta, baseRev }) {
        const res = unwrap(await sb.rpc("child_save_progress", { p_child: id, p_key: key, p_value: value, p_meta: meta || {}, p_base_rev: baseRev || 0 }));
        return { ok: !!res.ok, row: res.row || null };
      },
      async listChildren() {
        const rows = unwrap(await sb.from("child_profiles")
          .select("id,user_id,display_name,birth_year,code,exams,report_frequency,failed_attempts,locked_until,consent_method,consent_notice_version,created_at")
          .eq("parent_id", await uid()).order("created_at")) || [];
        return rows.map(childRowOut);
      },
      // requestId: one per form submission (a repeat returns the first child).
      // emailed: whether the parent's confirmation email went out now.
      async addChild({ name, exams, pin, noticeVersion, report, requestId, ageBand }) {
        const res = await invoke("family", { action: "add-child", name, exams: exams || [], pin, notice_version: noticeVersion, report: report || "weekly", age_band: ageBand || null, site_url: siteUrl(), request_id: requestId || null });
        return { ...childRowOut(res.child), emailed: res.emailed === true };
      },
      async updateChild({ id, name, exams, report }) {
        unwrap(await sb.rpc("update_child", { p_child: id, p_name: name === undefined ? null : name, p_exams: exams === undefined ? null : exams, p_report: report === undefined ? null : report }));
        return (await api.listChildren()).find(x => x.id === id) || null;
      },
      async resetChildPin({ id, pin }) {
        unwrap(await sb.rpc("reset_child_pin", { p_child: id, p_pin: pin }));
        return (await api.listChildren()).find(x => x.id === id) || null;
      },
      // Through the "family" function (P7): it cancels any monthly plan the
      // parent pays for this child at Razorpay first, then removes the child.
      async removeChild({ id }) {
        await invoke("family", { action: "remove-child", child: id });
      },
      async childProgress({ id }) {
        const kid = (await api.listChildren()).find(x => x.id === id);
        if (!kid) throw new BackendError("invalid", "invalid child");
        return { rows: unwrap(await sb.from("progress").select("key,value,updated_at").eq("user_id", kid.userId)) || [] };
      },
      async requestExam(name) {
        return (await api.requestExamBuild(name, false)).state === "ok";
      },
      // The exam builder (20261118000004_exam_builder.sql): signed in or not.
      async requestExamBuild(name, notify) {
        return examBuildOut(unwrap(await sb.rpc("request_exam_build", { p_name: String(name == null ? "" : name), p_notify: notify === true })));
      },
      async myExamRequests() {
        return (unwrap(await sb.rpc("my_exam_requests")) || []).map(examRequestOut);
      },
      async stopExamRequest(id) {
        return unwrap(await sb.rpc("stop_exam_request", { p_request: String(id || "") })) === true;
      },
      // ── Plans and payments (P7; 20261117000001_payments.sql, the "payments" Edge Function) ──
      async loadEntitlements() {
        return unwrap(await sb.from("entitlements").select(ENTITLEMENT_COLS).order("created_at")) || [];
      },
      async loadPayments() {
        return unwrap(await sb.from("payments").select(PAYMENT_COLS).order("created_at", { ascending: false }).limit(100)) || [];
      },
      async createOrder({ plan, pack, child } = {}) {
        return invoke("payments", { action: "create-order", plan, pack: pack || null, child: child || null });
      },
      async confirmPayment(fields) {
        return invoke("payments", { action: "confirm", ...pickCheckout(fields) });
      },
      async cancelSubscription(subscription) {
        return invoke("payments", { action: "cancel", subscription });
      },
      async setParentContacts(emails) {
        const res = await invoke("account", { action: "set-contacts", emails });
        return (res.contacts || []).map(contactOut);
      },
      async setReportEnabled(on) {
        const id = await uid();
        unwrap(await sb.from("profiles").update({ report_enabled: !!on }).eq("id", id));
      },
      async requestConsent(parentEmail) {
        return invoke("account", { action: "request-consent", parent_email: parentEmail, site_url: siteUrl() });
      },
      // "Report a problem" (P8): an insert into content_reports; user_id is the
      // column's default (auth.uid()) and RLS checks it. Reports can't be read
      // back by the student: only the admin role reads them, through the RPCs.
      async submitReport(report) {
        const row = reportFields(report);
        await uid();
        unwrap(await sb.from("content_reports").insert(row));
        return { ok: true };
      },
      async isAdmin() {
        await uid();
        return unwrap(await sb.rpc("is_content_admin")) === true;
      },
      // A team account (staff, on the admin's team list, or an @examstdy.com
      // address: my_is_team()); track.js tags its full visit events as our own.
      async myIsTeam() {
        await uid();
        return unwrap(await sb.rpc("my_is_team")) === true;
      },
      async listReports() {
        const res = unwrap(await sb.rpc("admin_content_reports"), "forbidden");
        return Array.isArray(res) ? res : [];
      },
      async setReportStatus(item, status) {
        if (!REPORT_ITEM_RE.test(String(item || "")) || !REPORT_STATUSES.includes(status)) throw new BackendError("invalid", "invalid status");
        return { updated: unwrap(await sb.rpc("admin_set_report_status", { p_item: item, p_status: status }), "forbidden") };
      },
      async exportMyData() {
        const id = await uid();
        // A parent's export (their children's data with it) only from an unlocked session;
        // the children's progress is also refused by the server (progress_read_children).
        // With no parent PIN and no children yet, the parent's own data downloads.
        await requireParentUnlocked(true);
        const { data: { user } } = await sb.auth.getUser();
        const [profile, progress, contacts, consents, reports, entitlements, payments] = await Promise.all([
          // With where an adult came from (M0: acq_source, acq_campaign, acq_content).
          sb.from("profiles").select(PROFILE_COLS + ",created_at,last_active_at,acq_source,acq_campaign,acq_content").eq("id", id).maybeSingle(),
          // Own rows only: a parent may also read their children's (listed below, per child).
          sb.from("progress").select("key,value,updated_at").eq("user_id", id),
          sb.from("parent_contacts").select("email,kind,approval,approved_at,created_at,confirmed_at,unsubscribed_at"),
          sb.from("consents").select("parent_email,method,notice_version,share_allowed,sent_at,confirmed_at,plus_sent_at"),
          sb.from("report_log").select("report_day,status,created_at"),
          // Plans and payments (P7): the account's plans (a parent's: their children's too) and the payments it made.
          sb.from("entitlements").select(ENTITLEMENT_COLS),
          sb.from("payments").select(PAYMENT_COLS),
        ]);
        for (const r of [profile, progress, contacts, consents, reports, entitlements, payments]) if (r.error) throw toError(r.error);
        const p = profile.data || {};
        const meta = (user && user.user_metadata) || {};
        // A parent's children (compliance P2 F6): each child's profile and their
        // progress, grouped per child (no PIN hash). A child's own profile row.
        let children, childProfile;
        if (p.role === "parent") {
          const kids = unwrap(await sb.from("child_profiles")
            .select("id,user_id,display_name,birth_year,code,exams,report_frequency,failed_attempts,locked_until,consent_method,consent_notice_version,created_at")
            .eq("parent_id", id).order("created_at")) || [];
          const ids = kids.map(k => k.user_id);
          const rows = ids.length ? unwrap(await sb.from("progress").select("user_id,key,value,updated_at").in("user_id", ids)) || [] : [];
          children = kids.map(k => ({ profile: exportChild(childRowOut(k)), progress: rows.filter(r => r.user_id === k.user_id).map(r => ({ key: r.key, value: r.value, updated_at: r.updated_at })) }));
        } else if (p.role === "child") {
          const own = unwrap(await sb.from("child_profiles")
            .select("id,user_id,display_name,birth_year,code,exams,report_frequency,failed_attempts,locked_until,consent_method,consent_notice_version,created_at")
            .eq("user_id", id).maybeSingle());
          childProfile = own ? exportChild(childRowOut(own)) : null;
        }
        return {
          role: p.role || "student", children, child_profile: childProfile,
          account: { id, email: user && user.email, created_at: user && user.created_at, provider: user && user.app_metadata && user.app_metadata.provider },
          // What the sign-in system (Supabase Auth) holds about the account.
          auth: authRecord({
            email: user && user.email, provider: user && user.app_metadata && user.app_metadata.provider,
            providers: (user && user.identities || []).map(i => i.provider),
            created_at: user && user.created_at, email_confirmed_at: user && user.email_confirmed_at, last_sign_in_at: user && user.last_sign_in_at,
            parent_email: typeof meta.parent_email === "string" ? meta.parent_email : null, metadata: meta,
            consent_status: p.consent_status, consent_method: p.consent_method, share_allowed: p.share_allowed,
          }),
          profile: profile.data, server_progress: progress.data, parent_contacts: contacts.data, consents: consents.data, report_log: reports.data,
          entitlements: entitlements.data, payments: payments.data,
          // The exam builder: the exams this account asked to be emailed about.
          exam_requests: await sb.rpc("my_exam_requests").then((r) => (r.error ? [] : r.data || []), () => []),
          // Changes to the birth year (20261202000001): old, new, when.
          birth_year_changes: await sb.from("birth_year_changes").select("old_year,new_year,changed_at").order("changed_at").then((r) => (r.error ? [] : r.data || []), () => []),
        };
      },
      // "Birth year" (20261202000001_birth_year_edit.sql): an adult account's own birth year,
      // to another adult year only. -> { birthYear, changed }. No screen calls it now:
      // Settings lost its control in scholar-polish-2 and the parent page in scholar-fixes-7
      // (owner: no birth-year prompts); a year is corrected through privacy@.
      // Errors: minor-year (the message to email privacy@), parent-locked, rate-limited, invalid.
      async updateMyBirthYear(year) {
        if (!root.CONSENT.isBirthYear(year)) throw new BackendError("invalid", "Choose your birth year");
        const r = await sb.rpc("update_my_birth_year", { p_year: year });
        if (r.error) throw birthYearError(r.error);
        return { birthYear: r.data.birth_year, changed: r.data.changed === true };
      },
      // The account is gone on the server, so its session is only cleared here
      // (E2E B2: /auth/v1/logout answers 403 for a deleted user): no network call.
      async deleteMyAccount() {
        await invoke("account", { action: "delete-account" });
        forgetSession();
      },
      // Consent, approval, report and unsubscribe links (confirm.html). No
      // sign-in needed. opts: { share } (consent: the parent's sharing
      // choice), { session } (card-return, consent-card-verify: the Stripe
      // Checkout session), { op, contact } (manage), { email } (parent-access),
      // { purpose } (check, open: the page's a=).
      async confirmLink(action, token, preview, opts) {
        const o = opts || {};
        let res;
        try {
          res = await fetch(c.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/links", {
            method: "POST",
            headers: { "Content-Type": "application/json", apikey: c.SUPABASE_ANON_KEY },
            body: JSON.stringify({ action, token: token || "", preview: !!preview, share: o.share === true, session: o.session || "", op: o.op || "view", contact: o.contact || "", email: o.email || "", purpose: o.purpose || "" }),
          });
        } catch (e) { throw toError(e); }
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new BackendError((body.error && body.error.code) || "unknown", (body.error && body.error.message) || "");
        return body;
      },
    };
    return api;
  }

  // A child profile as the data export lists it (both backends): the app's
  // shape without the sign-in lock state.
  function exportChild(c) {
    const o = { ...c };
    delete o.failedAttempts; delete o.lockedUntil;
    return o;
  }
  // A child_profiles row as the app sees it (the mock's childOut has the same shape).
  function childRowOut(r) {
    const F = root.FAMILY_CORE;
    return {
      id: r.id, userId: r.user_id, name: r.display_name, birthYear: r.birth_year, code: F ? F.formatCode(r.code) : r.code,
      exams: Array.isArray(r.exams) ? r.exams : [], report: r.report_frequency || "weekly",
      failedAttempts: r.failed_attempts || 0, lockedUntil: r.locked_until && Date.parse(r.locked_until) > Date.now() ? r.locked_until : null,
      consentMethod: r.consent_method || "email_plus", noticeVersion: r.consent_notice_version || null, createdAt: r.created_at || null,
    };
  }

  // Same as contactStatus() in supabase/functions/_shared/contacts-core.js.
  function contactOut(r) {
    return {
      id: r.id, email: r.email, kind: r.kind,
      status: r.approval === "requested" ? "awaiting-parent" : r.unsubscribed_at ? "unsubscribed" : r.confirmed_at ? "active" : "invited",
    };
  }

  // The export's "auth" section: the sign-in record, in the same shape for
  // both backends. Profile fields a provider might send (name, picture) are
  // listed if present, so an export never hides what is held.
  function authRecord(a) {
    const meta = a.metadata || {};
    const extra = Object.keys(meta).filter(k => !["birth_year", "country", "grade", "timezone", "parent_email", "sub", "iss", "provider_id", "email", "email_verified", "phone_verified"].includes(k));
    return {
      email: a.email || null, provider: a.provider || "email", providers: a.providers && a.providers.length ? a.providers : [a.provider || "email"],
      created_at: a.created_at || null, email_confirmed_at: a.email_confirmed_at || null, last_sign_in_at: a.last_sign_in_at || null,
      parent_email: a.parent_email || null,
      consent_status: a.consent_status || "incomplete", consent_method: a.consent_method || null, share_allowed: a.share_allowed === true,
      other_profile_fields: extra.length ? Object.fromEntries(extra.map(k => [k, meta[k]])) : null,
    };
  }

  // ════════════════════════ Mock ════════════════════════

  const IDB_NAME = "satprep-mock";
  function idbOpen() {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open(IDB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async function idbGet(key) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readonly");
      const q = tx.objectStore("kv").get(key);
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error);
      tx.oncomplete = () => db.close();
    });
  }
  async function idbSet(key, value) {
    const db = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put(value, key);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    });
  }

  function randomToken() {
    const b = new Uint8Array(24);
    crypto.getRandomValues(b);
    return [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  async function hashPassword(pw, salt) {
    const text = salt + ":" + pw;
    if (crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return "djb2:" + h;
  }

  const emptyDb = () => ({ v: 1, users: {}, profiles: {}, progress: {}, contacts: {}, consents: [], tokens: {}, links: {}, outbox: [], reportLog: [], consentRecords: [], cardSessions: {}, cardRefunds: {}, linkRequests: [], clock: 0 });
  // Email plus: how long after a parent confirms the mock sends the
  // confirmatory email (the server waits 24 hours; see the daily-report function).
  const MOCK_PLUS_DELAY_MS = 30 * 1000;
  const INVITE_TTL_DAYS = 14; // as in supabase/functions/_shared/contacts-core.js
  // Emailed links (link_tokens in the schema; H1), as in contacts-core.js:
  // each email gets its own, each works once (exchanged for a page session
  // when the parent presses confirm.html's button; loading the page only
  // checks it) and expires; unsubscribe links and the consent request's link
  // (until the account is confirmed) are reusable. remove: the link in "You
  // approved …", which removes that one adult (R5-1).
  const LINK_TTL_DAYS = { manage: 7, revoke: 7, approve: 7, remove: 7, contact: INVITE_TTL_DAYS, unsubscribe: 60 };
  const SESSION_MINUTES = 30;
  const LINK_PURPOSE = { consent: "consent", manage: "manage", revoke: "revoke", approve: "approve", decline: "approve", remove: "remove", contact: "contact", unsubscribe: "unsubscribe" };
  const SESSION_PURPOSES = {
    consent: ["consent"], "consent-card": ["consent"], "consent-card-verify": ["consent"],
    manage: ["manage"], revoke: ["revoke", "manage"], approve: ["approve"], decline: ["approve"], remove: ["remove"],
    contact: ["contact", "unsubscribe"], unsubscribe: ["unsubscribe"],
  };
  // As in supabase/functions/_shared/stripe.ts; the owner's alert address
  // (the OPS_ALERT_EMAIL secret on the server) is a stand-in here.
  const MOCK_REFUND_ALERT_ATTEMPTS = 3, MOCK_REFUND_MAX_ATTEMPTS = 48;
  const MOCK_OPS_ALERT_EMAIL = "owner-alerts@example.com";
  const normEmail = (e) => String(e || "").trim().toLowerCase();

  // consent_status_for() (20261209000001_one_step_signup.sql): no birth year
  // (one-step sign-up) is a normal account, "not_required".
  function computeConsent(p) {
    if (p.consentStatus === "confirmed") return "confirmed";
    if (!p.birthYear || !p.country) return "not_required";
    return root.CONSENT.needsConsent(p.birthYear, p.country) ? "pending" : "not_required";
  }
  const canSyncStatus = (s) => s === "not_required" || s === "confirmed";

  function createMock(pick) {
    const SESSION_KEY = "satprep:mock-session";
    const ephemeral = !!pick.autologin && !pick.persist;
    let memDb = ephemeral ? emptyDb() : null;
    let memSession = null;
    let simulatedOffline = false;
    let refundsFail = false; // mockFailRefunds(): Stripe refuses refunds (R3 tests)
    const listeners = new Set();
    const inboxListeners = new Set();
    let templates = null;

    const emit = (event, uid) => listeners.forEach(f => { try { f(event, uid); } catch (_) {} });

    async function load() {
      if (ephemeral) return memDb;
      const db = await idbGet("db");
      if (!db || db.v !== 1) return emptyDb();
      // Saved before these existed.
      if (!db.consentRecords) db.consentRecords = [];
      if (!db.cardSessions) db.cardSessions = {};
      if (!db.cardRefunds) db.cardRefunds = {};
      if (!db.linkRequests) db.linkRequests = [];
      if (!db.links) db.links = {};
      return db;
    }
    async function save(db) { if (!ephemeral) await idbSet("db", db); }
    // Every change: read, change, write, one at a time. The whole "server" is
    // one IndexedDB value, so two changes that overlapped (two calls in this
    // page, or one in another tab) would each write back their own copy and
    // the first would be lost. Calls in this page queue on `queue`; other tabs
    // wait on a Web Lock of the same name (where the browser has them). A
    // change never calls tx() again (that would wait for itself).
    let queue = Promise.resolve();
    const LOCK = "satprep-mock-db";
    function tx(fn) {
      const run = async () => {
        const db = await load();
        const out = await fn(db);
        await save(db);
        return out;
      };
      const locked = () => (!ephemeral && typeof navigator !== "undefined" && navigator.locks && navigator.locks.request
        ? navigator.locks.request(LOCK, run) : run());
      const p = queue.then(locked, locked);
      queue = p.catch(() => {});
      return p;
    }
    const stamp = (db) => { const t = Math.max(Date.now(), (db.clock || 0) + 1); db.clock = t; return new Date(t).toISOString(); };

    function getSession() {
      if (ephemeral) return memSession;
      try { return localStorage.getItem(SESSION_KEY); } catch (_) { return null; }
    }
    function setSession(uid) {
      // Each sign-in is a new session (its id, as the JWT's session_id: the family lock is per session).
      if (ephemeral) { memSession = uid; memSid = uid ? randomToken() : null; return; }
      try { if (uid) localStorage.setItem(SESSION_KEY, uid); else localStorage.removeItem(SESSION_KEY); } catch (_) {}
      try { if (uid) localStorage.setItem(SID_KEY, randomToken()); else localStorage.removeItem(SID_KEY); } catch (_) {}
      recoverySession = false;
    }
    const SID_KEY = "satprep:mock-sid";
    let memSid = null;
    let recoverySession = false; // signed in by a password-reset link (its password change needs no parent PIN)
    function sessionId() {
      if (ephemeral) return memSid || (memSid = randomToken());
      try { let v = localStorage.getItem(SID_KEY); if (!v) { v = randomToken(); localStorage.setItem(SID_KEY, v); } return v; } catch (_) { return "sid"; }
    }
    // The family lock (20261126000001_family_lock.sql): this session's { unlockedUntil, activeChild }.
    function famSess(db, uid) {
      const all = db.familySessions || (db.familySessions = {});
      const k = uid + "|" + sessionId();
      return all[k] || (all[k] = { unlockedUntil: 0, activeChild: null });
    }
    const mockUnlocked = (db, uid) => { const f = famSess(db, uid); return !f.activeChild && f.unlockedUntil > Date.now(); };
    // A parent account's action needs this session unlocked with the parent PIN (renewed 30 minutes).
    // own (the parent's own account actions: delete, export, change password, cancel a plan):
    // a parent with no parent PIN and no children yet counts as unlocked (parent_account_unlocked_for()).
    function requireUnlockedMock(db, uid, own) {
      if (!db.users[uid] || db.users[uid].role !== "parent" || !minorAccounts()) return;
      if (own && !(db.parentPins || {})[uid] && !childrenOf(db, uid).length && !famSess(db, uid).activeChild) return;
      if (!mockUnlocked(db, uid)) throw new BackendError("parent-locked", "Enter your parent PIN first");
      famSess(db, uid).unlockedUntil = Date.now() + 30 * 60000;
    }
    function net() {
      if (simulatedOffline || (typeof navigator !== "undefined" && navigator.onLine === false)) throw new BackendError("network", "Mock server unreachable (offline)");
    }
    async function me(db) {
      const uid = getSession();
      if (!uid || !db.users[uid]) throw new BackendError("not-signed-in");
      return uid;
    }

    async function loadTemplates() {
      if (!templates) {
        const base = siteUrl();
        templates = Promise.all([
          // ?v=: bumped with each consent notice version (templates.js has the notices).
          import(new URL("supabase/functions/_shared/templates.js?v=11", base).href),
          import(new URL("supabase/functions/_shared/report-core.js", base).href),
          import(new URL("supabase/functions/_shared/contacts-core.js", base).href),
        ]).then(([t, r, k]) => ({ ...t, ...r, ...k })).catch(() => null);
      }
      return templates;
    }

    // On the exam path the visitor is on, as the real emails (returnBase()).
    // SATPREP_TEST_HOOK.authLinks === "confirm": the new format, as
    // supabase/templates/*.html make them (/auth/confirm/?token_hash=…&type=…&next=…;
    // next: where Auth would send them back, with the ad tags for an adult's).
    // Otherwise the old format (?mocklink=), which the app still takes.
    const MOCK_LINK_TYPE = { verify: "signup", magic: "magiclink", reset: "recovery" };
    const authLink = (action, token, next) => {
      const h = root.SATPREP_TEST_HOOK || {};
      if (h.authLinks === "confirm") return siteUrl() + "auth/confirm/?backend=mock&token_hash=" + token + "&type=" + MOCK_LINK_TYPE[action] + "&next=" + (next || returnBase());
      // The question a confirmation brings back (questionParams), as in next.
      let qp = "";
      try { const n = new URL(next || returnBase()).searchParams; if (n.get("q") && n.get("qa")) qp = "&q=" + encodeURIComponent(n.get("q")) + "&qa=" + encodeURIComponent(n.get("qa")); } catch (_) {}
      const b = returnBase(); return b + (b === new URL(siteUrl()).href ? "index.html" : "") + "?backend=mock&mocklink=" + action + "&token=" + token + qp;
    };
    // The token goes after the #, as in the real emails (see confirm.html).
    const pageLink = (action, token) => siteUrl() + "confirm.html?backend=mock&a=" + action + "#t=" + token;

    function deliver(db, to, msg, links) {
      const mail = { id: randomToken().slice(0, 12), to, subject: msg.subject, text: msg.text, html: msg.html || null, links: links || [], at: new Date().toISOString() };
      db.outbox.push(mail);
      if (db.outbox.length > 200) db.outbox = db.outbox.slice(-200);
      // Shown in the mock inbox (account.js); the console line helps when it's closed.
      console.info("[mock email] to " + to + ": " + msg.subject + (links && links[0] ? " -> " + links[0].url : ""));
      setTimeout(() => inboxListeners.forEach(f => { try { f(); } catch (_) {} }), 0);
      return mail;
    }
    function authEmail(db, to, kind, url) {
      const name = brandName();
      const texts = {
        verify: [`Confirm your ${name} email`, `Confirm your email to finish creating your ${name} account.`, "Confirm email"],
        magic: [`Your ${name} sign-in link`, `Use this link to sign in to ${name}. It works once.`, "Sign in"],
        reset: [`Reset your ${name} password`, "Use this link to choose a new password.", "Reset password"],
      }[kind];
      deliver(db, to, { subject: texts[0], text: texts[1] + "\n\n" + url }, [{ label: texts[2], url }]);
    }
    function issueToken(db, action, uid, days) {
      const token = randomToken();
      db.tokens[token] = { action, uid, exp: Date.now() + (days || 1) * 86400000 };
      return token;
    }

    // mintLink() in _shared/util.ts: a fresh link for one email. The mock
    // keeps the token itself (the server keeps only its SHA-256).
    function mintLink(db, purpose, uid, contactId) {
      const now = Date.now();
      for (const [k, v] of Object.entries(db.links)) if (v.exp < now - 86400000) delete db.links[k];
      const token = randomToken();
      db.links[token] = { kind: "link", purpose, uid, contactId, exp: now + LINK_TTL_DAYS[purpose] * 86400000, usedAt: null };
      return token;
    }
    function parentLinks(db, uid, pc) {
      return { manageUrl: pageLink("manage", mintLink(db, "manage", uid, pc.id)), revokeUrl: pageLink("revoke", mintLink(db, "revoke", uid, pc.id)) };
    }
    const contactOf = (db, uid, id) => (db.contacts[uid] || []).find(x => x.id === id) || null;
    function newSession(db, entry) {
      const s = randomToken();
      db.links[s] = { ...entry, kind: "session", exp: Date.now() + SESSION_MINUTES * 60000, usedAt: null };
      return s;
    }
    // link_state() in the schema: what a link would open, changing nothing.
    function linkState(db, token, purpose) {
      if (!/^[0-9a-f]{48}$/.test(token || "")) return { state: "invalid" };
      if (purpose === "consent") {
        const c = db.consents.find(x => x.token === token);
        if (!c) return { state: "invalid" };
        if (c.confirmedAt || (db.profiles[c.uid] && db.profiles[c.uid].consentStatus === "confirmed")) return { state: "done" };
        if (Date.parse(c.expiresAt) < Date.now()) return { state: "expired" };
        return { state: "ready", consent: c, uid: c.uid, consentId: c.id };
      }
      const l = db.links[token];
      if (!l || l.kind !== "link" || l.purpose !== purpose) return { state: "invalid" };
      if (l.usedAt) return { state: "used" };
      if (l.exp < Date.now()) return { state: "expired" };
      if (!db.users[l.uid] || !contactOf(db, l.uid, l.contactId)) return { state: "gone" };
      return { state: "ready", link: l, uid: l.uid, contactId: l.contactId };
    }
    // open_link() in the schema: the parent pressed the page's button. The
    // consent link (until confirmed) and unsubscribe links stay usable.
    function openLink(db, token, purpose) {
      const s = linkState(db, token, purpose);
      if (s.state !== "ready") return s;
      if (s.consent) {
        if (!s.consent.tokenUsedAt) s.consent.tokenUsedAt = new Date().toISOString();
        return { state: "ready", session: newSession(db, { purpose: "consent", uid: s.uid, consentId: s.consentId }) };
      }
      if (purpose !== "unsubscribe") s.link.usedAt = new Date().toISOString();
      return { state: "ready", session: newSession(db, { purpose, uid: s.uid, contactId: s.contactId }) };
    }
    // link_session() in the schema.
    function linkSession(db, token, purposes) {
      const l = /^[0-9a-f]{48}$/.test(token || "") ? db.links[token] : null;
      if (!l || l.kind !== "session" || !purposes.includes(l.purpose)) return { state: "invalid" };
      if (l.exp < Date.now()) return { state: "timeout" };
      l.exp = Date.now() + SESSION_MINUTES * 60000;
      return { state: "ready", ...l };
    }

    function userOut(db, uid) {
      const u = db.users[uid];
      const p = db.profiles[uid] || {};
      const consents = db.consents.filter(x => x.uid === uid).sort((a, b) => (a.sentAt < b.sentAt ? 1 : -1));
      return {
        id: uid, email: u.email, provider: u.provider,
        profile: {
          birthYear: p.birthYear || null, country: p.country || null, grade: p.grade || null, consentStatus: p.consentStatus || "incomplete",
          consentMethod: p.consentMethod || null, shareAllowed: p.shareAllowed === true, reportEnabled: p.reportEnabled !== false, timezone: p.timezone || null,
        },
        consent: consents[0] ? { parentEmail: consents[0].parentEmail, method: consents[0].method, sentAt: consents[0].sentAt, confirmedAt: consents[0].confirmedAt || null } : null,
        contacts: (db.contacts[uid] || []).map(x => contactOut({ id: x.id, email: x.email, kind: x.kind, approval: x.approval, confirmed_at: x.confirmedAt, unsubscribed_at: x.unsubscribedAt })),
        parentEmailHint: u.parentEmail || null,
        mockAutologin: !!u.autologin,
        // Family accounts (P3): student | parent | child; a child's name and parent.
        role: u.role || "student",
        displayName: u.role === "child" ? u.displayName : null,
        exams: u.role === "child" && Array.isArray(u.exams) ? u.exams.slice() : null,
      };
    }

    // ── Family accounts (platform P3; the schema's 20261116000001_family.sql) ──
    // A child is a user of its own (role child, no email, no password) with
    // its code, salted PIN hash (SHA-256 here; bcrypt on the server), failed
    // attempts and lock, like child_profiles. Its id is both the profile's and
    // the user's.
    const F = () => root.FAMILY_CORE;
    const childrenOf = (db, uid) => Object.values(db.users).filter(u => u.role === "child" && u.parentId === uid)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
    function childOut(db, u) {
      const p = db.profiles[u.id] || {};
      return {
        id: u.id, userId: u.id, name: u.displayName, birthYear: p.birthYear || null, code: F().formatCode(u.code),
        exams: Array.isArray(u.exams) ? u.exams.slice() : [], report: u.report || "weekly",
        failedAttempts: u.failed || 0, lockedUntil: u.lockedUntil && u.lockedUntil > Date.now() ? new Date(u.lockedUntil).toISOString() : null,
        consentMethod: "email_plus", noticeVersion: u.noticeVersion || null, createdAt: u.createdAt,
      };
    }
    function myChild(db, uid, id) {
      const c = db.users[id];
      if (!c || c.role !== "child" || c.parentId !== uid) throw new BackendError("invalid", "invalid child");
      return c;
    }
    // "Forgot PIN?" (20261127000001_parent_pin_reset.sql): the log, its limits, and setting the PIN.
    function mockResetLog(db, uid, route, outcome) { (db.pinResetLog || (db.pinResetLog = [])).push({ uid, route, outcome, at: Date.now() }); }
    function mockResetAllowed(db, uid, route) {
      const n = (db.pinResetLog || []).filter(x => x.uid === uid && x.route === route && x.at > Date.now() - 3600000 && ["ok", "wrong-password", "sent", "pin", "pin-child"].includes(x.outcome)).length;
      return n < (route === "password" ? 5 : route === "email" ? 3 : 0);
    }
    async function mockResetApply(db, uid, pin, route, unlock) {
      let st = "ok";
      if (F().pinProblem(pin)) st = "pin";
      else { for (const c of childrenOf(db, uid)) if ((await hashPassword(pin, c.pinSalt)) === c.pinHash) { st = "pin-child"; break; } }
      if (st === "ok") {
        const salt = randomToken().slice(0, 8);
        (db.parentPins || (db.parentPins = {}))[uid] = { salt, hash: await hashPassword(pin, salt), failed: 0, lockedUntil: 0 };
        if (unlock) Object.assign(famSess(db, uid), { unlockedUntil: Date.now() + 30 * 60000, activeChild: null });
      }
      mockResetLog(db, uid, route, st);
      return st;
    }
    function mockPinChangedMail(db, t, to, how) {
      if (!to) return;
      const msg = t && t.parentPinChangedEmail ? t.parentPinChangedEmail({ when: new Date().toISOString(), how, appUrl: siteUrl(), privacyUrl: siteUrl() + "privacy.html" }) : { subject: "Your parent PIN was changed", text: how };
      deliver(db, to, msg, []);
    }
    function mockResetAnswer(st) {
      if (st === "ok") return;
      if (st === "rate-limited") throw new BackendError("rate-limited", "Too many tries. Wait an hour.");
      if (st === "wrong-password") throw new BackendError("invalid-credentials", "That password isn't right");
      if (st === "pin") throw new BackendError("invalid", "Use a PIN of 4 digits, not 1111 or 1234");
      if (st === "pin-child") throw new BackendError("invalid", "Use a parent PIN that isn't one of your children's PINs");
      if (st === "invalid") throw new BackendError("link-expired", "This link has expired or was already used. Ask for a new one.");
      throw new BackendError("invalid", "Only a parent account has a parent PIN");
    }
    // A PIN against a record { salt|pinSalt, hash|pinHash, failed, lockedUntil }, with the lockout of check_child_pin().
    async function mockPinCheck(rec, pin, child) {
      const now = Date.now();
      if (rec.lockedUntil && rec.lockedUntil > now) return { state: "locked", minutes: Math.ceil((rec.lockedUntil - now) / 60000) };
      const salt = child ? rec.pinSalt : rec.salt, hash = child ? rec.pinHash : rec.hash;
      if (/^[0-9]{4,6}$/.test(String(pin || "")) && (await hashPassword(String(pin), salt)) === hash) { rec.failed = 0; rec.lockedUntil = 0; return { state: "ok" }; }
      rec.failed = (rec.failed || 0) + 1;
      const m = F().lockMinutes(rec.failed);
      if (m) { rec.lockedUntil = now + m * 60000; return { state: "locked", minutes: m }; }
      return { state: "invalid" };
    }
    const EXAM_ID_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
    function cleanExams(list) {
      if (!Array.isArray(list)) return null;
      const out = [...new Set(list.filter(x => typeof x === "string" && EXAM_ID_RE.test(x)))];
      if (out.length > 20 || out.length !== new Set(list).size) throw new BackendError("invalid", "invalid exams");
      return out;
    }
    function newChildCode(db) {
      for (;;) {
        const c = F().generateCode((n) => crypto.getRandomValues(new Uint8Array(n)));
        if (!Object.values(db.users).some(u => u.code === c)) return c;
      }
    }
    const ageBand = (birthYear) => { const a = new Date().getFullYear() - birthYear; return a <= 12 ? "under-13" : a <= 15 ? "13-15" : a <= 17 ? "16-17" : "18+"; };

    function newUser(db, email, extra) {
      const id = "mock-" + randomToken().slice(0, 16);
      db.users[id] = { id, email, provider: "email", confirmed: false, createdAt: new Date().toISOString(), ...extra };
      // handle_new_user() with no birth year: a normal account (one-step sign-up).
      db.profiles[id] = { birthYear: null, country: null, grade: null, consentStatus: "not_required", reportEnabled: true, timezone: browserTimeZone(), createdAt: new Date().toISOString() };
      db.progress[id] = {};
      db.contacts[id] = [];
      return id;
    }
    const findUser = (db, email) => Object.values(db.users).find(u => u.email === normEmail(email)) || null;
    // can_sync(): consent given or not needed, never a parent, and (minor
    // accounts off, 20261118000001) never a child profile or an under-18.
    function syncAllowed(db, uid) {
      const p = db.profiles[uid], role = db.users[uid].role;
      if (!canSyncStatus(p.consentStatus) || role === "parent") return false;
      if (role === "child") return minorAccounts();
      if (legacyMinors()) return true;
      // No birth year (one-step sign-up): syncs; an under-18 year never does.
      return !(Number.isInteger(p.birthYear) && root.CONSENT.isUnder18(p.birthYear));
    }

    // exam_build_adult(): a student (no parent, no child profile) of 18 or
    // over whose account may sync. The only accounts an exam's "ready" email goes to.
    function examBuildAdult(db, uid) {
      const u = db.users[uid], p = db.profiles[uid];
      if (!u || !p || (u.role && u.role !== "student")) return false;
      return canSyncStatus(p.consentStatus) && !(Number.isInteger(p.birthYear) && root.CONSENT.isUnder18(p.birthYear));
    }

    // save_acquisition() (M0): a new adult student's profile with nothing
    // saved yet takes the cleaned tags. true if something was saved.
    function acqSave(db, uid, a) {
      const u = db.users[uid], p = db.profiles[uid];
      if (!u || !p || (u.role && u.role !== "student") || (Number.isInteger(p.birthYear) && root.CONSENT.isUnder18(p.birthYear)) || p.consentStatus !== "not_required") return false;
      if (Date.now() - Date.parse(p.createdAt || 0) > 3600000 || p.acqSource || p.acqCampaign || p.acqContent) return false;
      const c = acqClean(a);
      if (!c.source && !c.campaign && !c.content) return false;
      p.acqSource = c.source; p.acqCampaign = c.campaign; p.acqContent = c.content;
      return true;
    }

    function setProfile(db, uid, { birthYear, country, grade, timezone }) {
      const p = db.profiles[uid];
      if (p.birthYear) throw new BackendError("invalid", "Birth year and country are locked once set");
      if (!root.CONSENT.isBirthYear(birthYear)) throw new BackendError("invalid", "Invalid birth year");
      if (!root.CONSENT.isCountry(country)) throw new BackendError("invalid", "Invalid country");
      // profiles_signup_country (20261207000001): a new profile only where sign-up is open.
      if (closedCountry(country)) throw regionClosed();
      // profiles_adults_only (20261118000001): no under-18 birth year while minor accounts are off.
      if (refusedYear(birthYear)) throw adultsOnly();
      p.birthYear = birthYear; p.country = country; p.grade = grade || null;
      if (timezone) p.timezone = timezone;
      p.consentStatus = computeConsent(p);
    }

    async function sendConsent(db, uid, parentEmail) {
      const u = db.users[uid], p = db.profiles[uid];
      if (p.consentStatus !== "pending") throw new BackendError("invalid", "This account doesn't need consent");
      const to = normEmail(parentEmail);
      if (!root.CONSENT.isEmail(to)) throw new BackendError("invalid", "Enter a valid email");
      if (to === u.email) throw new BackendError("invalid", "Use a parent's email, not your own");
      const day = Date.now() - 86400000;
      if (db.consents.filter(x => x.uid === uid && Date.parse(x.sentAt) > day).length >= 5) throw new BackendError("rate-limited", "Too many requests today");
      const token = randomToken();
      const sentAt = new Date().toISOString();
      const method = root.CONSENT.consentMethod(p.country);
      db.consents.push({ id: randomToken().slice(0, 12), uid, parentEmail: to, token, method, sentAt, confirmedAt: null, expiresAt: new Date(Date.now() + CONSENT_TTL_DAYS * 86400000).toISOString() });
      u.parentEmail = to;
      const t = await loadTemplates();
      const url = pageLink("consent", token);
      const msg = t ? t.consentRequestEmail({ studentEmail: u.email, confirmUrl: url, privacyUrl: siteUrl() + "privacy.html", consentAge: root.CONSENT.consentAge(p.country), countryName: countryNameOf(p.country), method })
        : { subject: "Please confirm your child's account", text: url };
      deliver(db, to, msg, [{ label: method === "card" ? "Review and continue to the card check" : "Review and confirm", url }]);
      return { sentAt, parentEmail: to };
    }
    function countryNameOf(code) {
      try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code; } catch (_) { return code; }
    }

    // Like confirm_consent() in the schema: the request, the profile, the
    // parent as first contact and a consent record, all at once. Sharing only
    // with a card check (email plus can't cover a disclosure). The
    // confirmation email is due at once for a card check, later for email plus.
    async function confirmConsent(db, c, method, wantShare) {
      const p = db.profiles[c.uid];
      if (!p || !db.users[c.uid]) return "invalid";
      if (c.confirmedAt || p.consentStatus === "confirmed") return "done";
      if (Date.parse(c.expiresAt) < Date.now()) return "expired";
      if (p.consentStatus !== "pending" || method !== c.method) return "invalid";
      const now = new Date().toISOString();
      const share = !!wantShare && root.CONSENT.sharingAllowedFor(method);
      c.confirmedAt = now;
      c.noticeVersion = root.CONSENT.CONSENT_NOTICE_VERSION;
      c.shareAllowed = share;
      c.plusDueAt = method === "email_plus" ? new Date(Date.now() + MOCK_PLUS_DELAY_MS).toISOString() : now;
      p.consentStatus = "confirmed";
      p.consentMethod = method;
      p.shareAllowed = !!share;
      await inviteContact(db, c.uid, c.parentEmail, "parent", true);
      const age = new Date().getFullYear() - p.birthYear;
      db.consentRecords.push({
        subjectHash: await subjectHash(c.uid), country: p.country,
        ageBand: age <= 12 ? "under-13" : age <= 15 ? "13-15" : age <= 17 ? "16-17" : "18+",
        method, noticeVersion: c.noticeVersion, shareAllowed: !!share, givenAt: now, withdrawnAt: null, deletedAt: null,
      });
      return "confirmed";
    }
    // consent_subject() in the schema: SHA-256 of a prefix and the user id.
    async function sha256Hex(text) {
      if (!crypto.subtle) return "h:" + text;
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
    }
    async function subjectHash(uid) {
      const text = "satprep-consent:" + uid;
      if (!crypto.subtle) return "h:" + uid;
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
    }

    // The consent confirmation emails that are due (_shared/consent-mail.ts;
    // the server's daily-report function runs it hourly): a card check's at
    // once, email plus's confirmatory email (step two) later. Returns how many
    // were sent. onlyId: just that consent (straight after a card check).
    async function sendFollowUps(db, now, onlyId) {
      const t = await loadTemplates();
      let n = 0;
      for (const c of db.consents) {
        if (onlyId && c.id !== onlyId) continue;
        if (!c.confirmedAt || c.plusSentAt || !c.plusDueAt || Date.parse(c.plusDueAt) > now) continue;
        c.plusSentAt = new Date(now).toISOString();
        const parent = (db.contacts[c.uid] || []).find(x => x.kind === "parent" && x.email === c.parentEmail);
        if (!parent || !db.users[c.uid]) continue;
        const { revokeUrl, manageUrl } = parentLinks(db, c.uid, parent); // fresh one-use links
        const msg = t ? t.consentFollowUpEmail({ studentEmail: db.users[c.uid].email, confirmedAt: c.confirmedAt, revokeUrl, manageUrl, privacyUrl: siteUrl() + "privacy.html", method: c.method, shareAllowed: c.shareAllowed === true })
          : { subject: "You confirmed your child's account", text: revokeUrl };
        deliver(db, c.parentEmail, msg, [{ label: "Withdraw consent", url: revokeUrl }, { label: "Manage your consent", url: manageUrl }]);
        n++;
      }
      return n;
    }

    // card_refunds in the schema (_shared/stripe.ts refundCardCheck): a
    // refund is recorded, then cleared once "Stripe" confirms it.
    function refund(db, sess) {
      if (sess.refunded) return true;
      const r = db.cardRefunds[sess.id] || (db.cardRefunds[sess.id] = { session: sess.id, attempts: 0, lastError: null, createdAt: new Date().toISOString() });
      if (refundsFail) { r.attempts++; r.lastError = "mock: refund refused"; return false; }
      sess.refunded = true;
      delete db.cardRefunds[sess.id];
      return true;
    }
    function retryRefunds(db) {
      const out = { retried: 0, refunded: 0, stuck: 0 };
      for (const id of Object.keys(db.cardRefunds)) {
        const sess = db.cardSessions[id];
        if (!sess) { delete db.cardRefunds[id]; continue; }
        if (db.cardRefunds[id].attempts >= MOCK_REFUND_MAX_ATTEMPTS) { out.stuck++; continue; }
        out.retried++;
        if (refund(db, sess)) out.refunded++;
      }
      return out;
    }
    // alertStuckRefunds() in _shared/stripe.ts (F-R3): a refund that failed 3
    // times or more is emailed to the owner (OPS_ALERT_EMAIL on the server;
    // MOCK_OPS_ALERT_EMAIL in this inbox), at most once a day per refund.
    async function alertStuckRefunds(db, now) {
      const due = Object.values(db.cardRefunds).filter(r => r.attempts >= MOCK_REFUND_ALERT_ATTEMPTS && (!r.alertedAt || now - Date.parse(r.alertedAt) >= 86400000));
      if (!due.length) return { due: 0, alerted: 0 };
      const t = await loadTemplates();
      const msg = t ? t.refundAlertEmail({ rows: due.map(r => ({ paymentIntent: r.session, createdAt: r.createdAt, attempts: r.attempts, lastError: r.lastError || "" })), maxAttempts: MOCK_REFUND_MAX_ATTEMPTS })
        : { subject: "Action needed: card check refunds failed", text: due.map(r => r.session).join("\n") };
      deliver(db, MOCK_OPS_ALERT_EMAIL, msg, []);
      for (const r of due) r.alertedAt = new Date(now).toISOString();
      return { due: due.length, alerted: due.length };
    }
    // finishCardCheck() in _shared/stripe.ts: confirm with the sharing choice
    // the session was started with, email the parent, refund.
    async function finishCard(db, c, sess) {
      const state = await confirmConsent(db, c, "card", sess.share === true);
      if (state === "confirmed") await sendFollowUps(db, Date.now(), c.id);
      refund(db, sess);
      return state;
    }

    // Adds a contact (or finds it). approval "requested": nothing goes to the
    // adult; the consenting parent gets the approve/decline email instead.
    async function inviteContact(db, uid, email, kind, confirmed, approval) {
      const list = db.contacts[uid] || (db.contacts[uid] = []);
      let c = list.find(x => x.email === email);
      if (!c) {
        c = { id: randomToken().slice(0, 12), email, kind, approval: approval || "none", createdAt: new Date().toISOString(), approvedAt: null, confirmedAt: null, unsubscribedAt: null };
        list.push(c);
      }
      // Saved before fix round 5: every email had the same never-expiring links.
      delete c.token; delete c.revokeToken; delete c.approvalToken;
      if (!c.approval) c.approval = "none";
      if (confirmed) { c.confirmedAt = c.confirmedAt || new Date().toISOString(); c.unsubscribedAt = null; c.kind = kind; c.approval = "none"; return c; }
      const t = await loadTemplates();
      if (c.approval === "requested") {
        const parent = list.find(x => x.kind === "parent");
        if (!parent) throw new BackendError("unknown", "No consenting parent on record");
        const approveUrl = pageLink("approve", mintLink(db, "approve", uid, c.id)), declineUrl = pageLink("decline", mintLink(db, "approve", uid, c.id));
        const msg = t ? t.contactApprovalEmail({ studentEmail: db.users[uid].email, contactEmail: email, approveUrl, declineUrl, privacyUrl: siteUrl() + "privacy.html",
          ...parentLinks(db, uid, parent) })
          : { subject: "Approve a tutor or teacher?", text: approveUrl };
        deliver(db, parent.email, msg, [{ label: "Approve", url: approveUrl }, { label: "Decline", url: declineUrl }]);
        return c;
      }
      if (!c.confirmedAt) sendInvite(db, t, uid, c);
      return c;
    }
    function sendInvite(db, t, uid, c) {
      const url = pageLink("contact", mintLink(db, "contact", uid, c.id));
      const msg = t ? t.contactInviteEmail({ studentEmail: db.users[uid].email, confirmUrl: url, privacyUrl: siteUrl() + "privacy.html", parentApproved: c.approval === "approved" })
        : { subject: "Get progress reports?", text: url };
      deliver(db, c.email, msg, [{ label: "Yes, send me reports", url }]);
    }
    // After every approval the consenting parent gets "You approved …" with a
    // fresh one-press remove link (links function tellParentApproved; R5-1).
    function tellParentApproved(db, t, uid, c) {
      const parent = (db.contacts[uid] || []).find(x => x.kind === "parent");
      if (!parent || !db.users[uid]) return;
      const url = pageLink("remove", mintLink(db, "remove", uid, c.id));
      const msg = t ? t.contactApprovedEmail({ studentEmail: db.users[uid].email, contactEmail: c.email, removeUrl: url, privacyUrl: siteUrl() + "privacy.html" })
        : { subject: "You approved " + c.email, text: url };
      deliver(db, parent.email, msg, [{ label: "Remove " + c.email, url }]);
    }

    // parent_manage() in the schema: the consenting parent's own page.
    // op: view | reports-on | reports-off | sharing-off | remove | approve |
    // decline (contactId).
    async function manage(db, uid, pc, op, contactId, t) {
      if (!pc || !db.users[uid] || pc.kind !== "parent" || !pc.confirmedAt) return { ok: false, state: "invalid" };
      const p = db.profiles[uid];
      const list = db.contacts[uid];
      if (op === "reports-on") pc.unsubscribedAt = null;
      else if (op === "reports-off") pc.unsubscribedAt = pc.unsubscribedAt || new Date().toISOString();
      else if (op === "sharing-off") {
        p.shareAllowed = false;
        db.contacts[uid] = list.filter(x => x.kind === "parent");
        const h = await subjectHash(uid);
        for (const r of db.consentRecords) if (r.subjectHash === h && r.shareAllowed && !r.shareWithdrawnAt && !r.withdrawnAt) r.shareWithdrawnAt = new Date().toISOString();
      } else if (op === "remove") db.contacts[uid] = list.filter(x => x.kind === "parent" || x.id !== contactId);
      else if (op === "decline") db.contacts[uid] = list.filter(x => x.kind === "parent" || x.id !== contactId || x.approval !== "requested");
      else if (op === "approve") {
        const a = list.find(x => x.id === contactId && x.kind === "contact" && x.approval === "requested");
        if (a && p.shareAllowed === true && p.consentMethod === "card") {
          a.approval = "approved"; a.approvedAt = new Date().toISOString();
          sendInvite(db, t, uid, a); // only now does the adult hear from us
          tellParentApproved(db, t, uid, a);
        }
      } else if (op !== "view") return { ok: false, state: "invalid" };
      return {
        ok: true, state: "ready", done: op, studentEmail: db.users[uid].email, method: p.consentMethod || null,
        reports: !pc.unsubscribedAt, shareAllowed: p.shareAllowed === true,
        contacts: db.contacts[uid].filter(x => x.kind !== "parent").map(x => { const c = contactOut({ id: x.id, email: x.email, kind: x.kind, approval: x.approval, confirmed_at: x.confirmedAt, unsubscribed_at: x.unsubscribedAt }); return { id: c.id, email: c.email, status: c.status }; }),
      };
    }

    // my_enrolments(): with no rows, 'sat' implicitly (nothing stored).
    function myEnrolments(db, uid) {
      const p = db.profiles[uid] || {};
      const rows = Object.values((db.enrolments && db.enrolments[uid]) || {})
        .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.pack_id < b.pack_id ? -1 : 1))
        .map(e => ({ pack_id: e.pack_id, variant: e.variant, stage: e.stage, exam_date: e.exam_date, target: e.target, active: e.active, created_at: e.created_at, implied: false }));
      if (rows.length) return { active_pack: p.activePack || null, implied: false, enrolments: rows };
      if (MOCK_PACKS.sat && MOCK_PACKS.sat.status !== "hidden") {
        return { active_pack: p.activePack || "sat", implied: true, enrolments: [{ pack_id: "sat", variant: null, stage: null, exam_date: null, target: null, active: true, created_at: null, implied: true }] };
      }
      return { active_pack: p.activePack || null, implied: false, enrolments: [] };
    }

    // Consent records stay, marked deleted (the schema's consent_records_on_delete).
    // record_payment() and end_subscription() of 20261117000001_payments.sql, on the mock's tables.
    function mockRecord(db, order, sub, paymentId) {
      const list = db.payments || [];
      if (list.some(x => x.rzp_payment_id === paymentId)) return { state: "already" };
      let row = order ? list.find(x => x.rzp_order_id === order) : list.find(x => x.rzp_subscription_id === sub && !x.rzp_payment_id && x.status === "created");
      const first = !!row;
      if (!row && sub) row = list.filter(x => x.rzp_subscription_id === sub).pop();
      if (!row) return { state: "unknown" };
      if (!row.beneficiary_id || !db.users[row.beneficiary_id]) return { state: "orphan" };
      const now = new Date().toISOString();
      const end = root.PLANS_CORE.periodEnd(now, row.period);
      if (order || first) {
        if (row.status === "paid") return { state: "already" };
        Object.assign(row, { rzp_payment_id: paymentId, status: "paid", paid_at: now, period_end: end });
      } else {
        row = { ...row, id: list.length + 1, rzp_payment_id: paymentId, status: "paid", paid_at: now, period_end: end, created_at: now };
        list.push(row);
      }
      const ents = (db.entitlements || (db.entitlements = {}))[row.beneficiary_id] || (db.entitlements[row.beneficiary_id] = []);
      const ref = order || sub;
      const e = ents.find(x => x.source === "razorpay" && x.source_ref === ref);
      if (e) { if (Date.parse(end) > Date.parse(e.ends_at)) e.ends_at = end; e.auto_renew = e.auto_renew && !e.cancelled_at; }
      else ents.push({ id: Object.values(db.entitlements).reduce((a, l) => a + l.length, 0) + 1, pack_id: row.pack_id, plan: row.plan, source: "razorpay", source_ref: ref,
        starts_at: now, ends_at: end, auto_renew: !!sub, cancelled_at: null, created_at: now });
      return { state: "granted", payment: row.id, beneficiary: row.beneficiary_id, plan: row.plan, pack: row.pack_id, ends_at: e ? e.ends_at : end, first: !!(order || first) };
    }
    // subscriptions_to_cancel() + cancelForRemoval() (P7, compliance F2): before
    // an account is deleted or a child removed, the payer's monthly plans (for
    // that child only, when given) end at once. Returns the subscription ids.
    let razorpayFails = false; // mockFailRazorpay(): "Razorpay" refuses cancellations (P7 N3 tests)
    let emailFails = false;    // mockFailEmail(): the child-added confirmation can't be sent (E2E B3 tests)
    function mockCancelForRemoval(db, payer, beneficiary) {
      const renewing = (sub) => Object.values(db.entitlements || {}).some(l => l.some(e => e.source === "razorpay" && e.source_ref === sub && e.auto_renew));
      const subs = [...new Set((db.payments || []).filter(x => x.rzp_subscription_id &&
        ((x.payer_id === payer && (!beneficiary || x.beneficiary_id === beneficiary)) || (!beneficiary && x.beneficiary_id === payer)) &&
        (x.status === "created" || renewing(x.rzp_subscription_id))).map(x => x.rzp_subscription_id))];
      // As the Edge Functions: if a cancellation fails, nothing is removed.
      if (subs.length && razorpayFails) throw new BackendError("plan-cancel-failed", "We couldn't cancel your plan; try again or contact us.");
      for (const sub of subs) mockEndSubscription(db, sub, "end");
      (db.razorpayCancels || (db.razorpayCancels = [])).push(...subs.map(sub => ({ sub, atCycleEnd: 0 })));
      return subs;
    }
    function mockEndSubscription(db, sub, mode) {
      let n = 0;
      const now = new Date().toISOString();
      for (const list of Object.values(db.entitlements || {})) for (const e of list) {
        if (e.source !== "razorpay" || e.source_ref !== sub) continue;
        n++;
        e.auto_renew = false;
        e.cancelled_at = e.cancelled_at || now;
        if (mode === "end" && (!e.ends_at || Date.parse(e.ends_at) > Date.now())) e.ends_at = now;
      }
      for (const x of db.payments || []) if (x.rzp_subscription_id === sub && x.status === "created") x.status = "cancelled";
      return { state: n ? "ok" : "unknown" };
    }

    async function deleteUser(db, uid) {
      // A parent's children go with them (child_profiles on delete cascade, then child_profile_removed).
      for (const c of childrenOf(db, uid)) await deleteUser(db, c.id);
      const h = await subjectHash(uid);
      for (const r of db.consentRecords) if (r.subjectHash === h && !r.deletedAt) r.deletedAt = new Date().toISOString();
      delete db.users[uid]; delete db.profiles[uid]; delete db.progress[uid]; delete db.contacts[uid];
      if (db.enrolments) delete db.enrolments[uid];
      if (db.entitlements) delete db.entitlements[uid];
      // payments: the payer's rows go (on delete cascade); a removed child's stay the parent's (beneficiary set null).
      if (db.payments) { db.payments = db.payments.filter(x => x.payer_id !== uid); for (const x of db.payments) if (x.beneficiary_id === uid) x.beneficiary_id = null; }
      if (db.contentReports) db.contentReports = db.contentReports.filter(x => x.uid !== uid);
      // exam_build_waiters: on delete cascade (the request and its count stay: no one in them).
      if (db.examWaiters) db.examWaiters = db.examWaiters.filter(w => w.uid !== uid);
      if (db.birthYearChanges) db.birthYearChanges = db.birthYearChanges.filter(x => x.uid !== uid);
      if (db.staff) delete db.staff[uid];
      db.consents = db.consents.filter(x => x.uid !== uid);
      db.reportLog = db.reportLog.filter(x => x.uid !== uid);
      for (const [t, v] of Object.entries(db.tokens)) if (v.uid === uid) delete db.tokens[t];
      // Emailed links and open pages stay, pointing at nothing ("gone"), as on the server.
    }

    async function autologin() {
      const grade = parseInt(pick.autologin, 10);
      const pending = pick.consent === "pending";
      const email = (pending ? "student" : "autologin") + (Number.isInteger(grade) ? "-grade" + grade : "") + "@example.test";
      await tx(async (db) => {
        let u = findUser(db, email);
        if (!u) {
          const id = newUser(db, email, { confirmed: true, autologin: true });
          u = db.users[id];
          const year = new Date().getFullYear();
          // Adult by default; a 14-year-old in India (consent age 18) for consent=pending.
          db.profiles[id] = { ...db.profiles[id], birthYear: pending ? year - 14 : year - 30, country: pending ? "IN" : "US", grade: COACHGrade(grade), consentStatus: "incomplete" };
          db.profiles[id].consentStatus = computeConsent(db.profiles[id]);
          if (pending) u.parentEmail = "parent@example.test";
        }
        setSession(u.id);
      });
    }
    const COACHGrade = (g) => (Number.isInteger(g) && g >= 1 && g <= 12 ? g : null);
    // Landed from the confirm page's reset link in this tab (verifyEmailLink set the flag): a recovery session.
    let mockRecoveryLanding = false;
    try {
      if (typeof location !== "undefined" && /type=recovery/.test(location.hash) && root.sessionStorage.getItem("satprep:mock-recovery") === "1") {
        root.sessionStorage.removeItem("satprep:mock-recovery");
        mockRecoveryLanding = true; recoverySession = true;
      }
    } catch (_) {}

    async function mockOAuth(provider, email) {
      net();
      email = normEmail(email);
      if (!root.CONSENT.isEmail(email)) throw new BackendError("invalid", "Enter a valid email");
      await tx(async (db) => {
        const u = findUser(db, email);
        const id = u ? u.id : newUser(db, email, { provider });
        db.users[id].confirmed = true;
        setSession(id);
      });
      emit("SIGNED_IN", getSession());
      return { redirected: false };
    }

    const api = {
      kind: "mock", isMock: true, ephemeral,
      // A reset link opened through /auth/confirm/ (verifyEmailLink, in this tab) lands with #type=recovery.
      get recovery() { return mockRecoveryLanding; },
      autologin: !!pick.autologin,

      async init() {
        if (pick.autologin) await autologin();
      },

      async signUp({ email, password, birthYear, country, grade, parentEmail }) {
        net();
        email = normEmail(email);
        if (!root.CONSENT.isEmail(email)) throw new BackendError("invalid", "Enter a valid email");
        if (!password || password.length < 8) throw new BackendError("weak-password", "Password should be at least 8 characters");
        // Refused before anything is stored (as Auth's sign-up fails on profiles_signup_country / profiles_adults_only).
        if (closedCountry(country)) throw regionClosed();
        if (refusedYear(birthYear)) throw adultsOnly();
        return tx(async (db) => {
          const existing = findUser(db, email);
          // Like Supabase Auth (signUpAnswer): a confirmed account's email gets no
          // email and the "already registered" answer; nothing changes.
          if (existing && existing.confirmed) return { needsVerification: false, alreadyRegistered: true };
          const id = existing ? existing.id : newUser(db, email);
          const u = db.users[id];
          u.salt = randomToken().slice(0, 8);
          u.password = await hashPassword(password, u.salt);
          u.parentEmail = parentEmail ? normEmail(parentEmail) : null;
          db.profiles[id].birthYear = null;
          // One-step sign-up sends no birth year or country: the profile stays without them (a normal account).
          if (birthYear !== undefined && birthYear !== null) setProfile(db, id, { birthYear, country, grade, timezone: browserTimeZone() });
          else { db.profiles[id].consentStatus = computeConsent(db.profiles[id]); db.profiles[id].timezone = browserTimeZone(); }
          // M0: nothing about where an under-18 came from is even looked at (acqSave refuses it too).
          if (!minorYear(birthYear)) acqSave(db, id, acqFromUrl());
          // SATPREP_TEST_HOOK.confirmEmail === false: the project's "Confirm email" switched off (the
          // setting wanted from 2026-12-13): the new account is signed in at once and no email goes out.
          if (root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.confirmEmail === false) { u.confirmed = true; setSession(id); return { needsVerification: false, signedIn: true }; }
          authEmail(db, email, "verify", authLink("verify", issueToken(db, "verify", id, 2), minorYear(birthYear) ? returnBase() : returnUrl()));
          return { needsVerification: true };
        }).then((r) => { if (r && r.signedIn) { emit("SIGNED_IN", getSession()); return { needsVerification: false, alreadyRegistered: false }; } return r; });
      },
      async signInWithPassword({ email, password }) {
        net();
        await tx(async (db) => {
          const u = findUser(db, email);
          if (!u || !u.password || (await hashPassword(password || "", u.salt)) !== u.password) throw new BackendError("invalid-credentials", "Invalid login credentials");
          if (!u.confirmed) throw new BackendError("email-not-confirmed", "Email not confirmed");
          setSession(u.id);
        });
        emit("SIGNED_IN", getSession());
      },
      async signInWithMagicLink({ email }) {
        net();
        email = normEmail(email);
        if (!root.CONSENT.isEmail(email)) throw new BackendError("invalid", "Enter a valid email");
        await tx(async (db) => {
          const u = findUser(db, email);
          const id = u ? u.id : newUser(db, email);
          authEmail(db, email, "magic", authLink("magic", issueToken(db, "magic", id, 1), returnUrl()));
        });
      },
      // The mock has no Google or Facebook: account.js asks which (fake) email to use.
      async signInWithGoogle({ email } = {}) { return mockOAuth("google", email); },
      async signInWithFacebook({ email } = {}) { return mockOAuth("facebook", email); },
      async requestPasswordReset(email) {
        net();
        await tx(async (db) => {
          const u = findUser(db, email);
          if (u) authEmail(db, u.email, "reset", authLink("reset", issueToken(db, "reset", u.id, 1), siteUrl()));
        });
      },
      async updatePassword(password, { current } = {}) {
        net();
        if (!password || password.length < 8) throw new BackendError("weak-password", "Password should be at least 8 characters");
        await tx(async (db) => {
          const uid = await me(db);
          const u = db.users[uid];
          // A family parent's change outside a reset link: the unlock and the current password (the account function).
          if (!recoverySession && u.role === "parent" && minorAccounts()) {
            requireUnlockedMock(db, uid, true);
            if (!u.password || (await hashPassword(String(current == null ? "" : current), u.salt)) !== u.password) throw new BackendError("invalid-credentials", "Your current password isn't right");
          }
          u.salt = randomToken().slice(0, 8);
          u.password = await hashPassword(password, u.salt);
          u.confirmed = true;
        });
      },
      async resendVerification(email) {
        net();
        await tx(async (db) => {
          const u = findUser(db, email);
          if (u && !u.confirmed) authEmail(db, u.email, "verify", authLink("verify", issueToken(db, "verify", u.id, 2), minorYear((db.profiles[u.id] || {}).birthYear) ? returnBase() : returnUrl()));
        });
      },
      async signOut() {
        setSession(null);
        emit("SIGNED_OUT", null);
      },
      onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
      storedUserId() { return getSession() || null; },
      async sessionUserId() { return getSession(); },

      async currentUser() {
        const uid = getSession();
        if (!uid) return null;
        net();
        const db = await load();
        if (!db.users[uid]) {
          // The saved session's account was deleted (a parent withdrew consent,
          // or another device deleted it).
          setSession(null);
          const e = new BackendError("account-deleted", "This account no longer exists");
          e.userId = uid;
          throw e;
        }
        return userOut(db, uid);
      },
      async completeProfile({ birthYear, country, grade, parentEmail }) {
        net();
        await tx(async (db) => {
          const uid = await me(db);
          setProfile(db, uid, { birthYear, country, grade, timezone: browserTimeZone() });
          if (parentEmail) db.users[uid].parentEmail = normEmail(parentEmail);
        });
      },
      async recordAcquisition() {
        net();
        const a = acqFromUrl();
        if (!Object.keys(a).length) return { saved: false };
        return tx(async (db) => ({ saved: acqSave(db, await me(db), a) }));
      },
      async setTimezone(tz) {
        net();
        await tx(async (db) => { db.profiles[await me(db)].timezone = tz; });
      },

      async loadProgress({ since } = {}) {
        net();
        const db = await load();
        const uid = await me(db);
        const rows = Object.entries(db.progress[uid] || {})
          .filter(([, r]) => !since || Date.parse(r.updated_at) > Date.parse(since))
          .map(([key, r]) => ({ key, ...r }));
        return { rows: JSON.parse(JSON.stringify(rows)) };
      },
      async saveProgress({ key, value, meta, baseRev }) {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          // A parent account holds no progress (can_sync() in the family migration).
          if (!syncAllowed(db, uid)) throw new BackendError("consent-required", "consent_required");
          if (!progressKeyOk(key)) throw new BackendError("invalid", "invalid key"); // progress_key_ok()
          const rows = db.progress[uid] || (db.progress[uid] = {});
          const cur = rows[key];
          if ((cur ? cur.rev : 0) !== (baseRev || 0)) return { ok: false, row: cur ? { key, ...JSON.parse(JSON.stringify(cur)) } : null };
          rows[key] = { value: JSON.parse(JSON.stringify(value)), meta: meta || {}, rev: (cur ? cur.rev : 0) + 1, updated_at: stamp(db) };
          db.profiles[uid].lastActiveAt = new Date().toISOString();
          return { ok: true, row: { key, ...JSON.parse(JSON.stringify(rows[key])) } };
        });
      },
      // my_enrolments(), set_enrolment() and the locale column (20261113000001_platform.sql).
      async loadEnrolments() {
        net();
        const db = await load();
        return enrolmentsOut(myEnrolments(db, await me(db)));
      },
      async setEnrolment({ pack, variant, stage, examDate, target, active, makeActive } = {}) {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          const p = db.profiles[uid];
          if (!syncAllowed(db, uid)) throw new BackendError("consent-required", "consent_required");
          const pk = Object.prototype.hasOwnProperty.call(MOCK_PACKS, pack) ? MOCK_PACKS[pack] : null;
          if (!pk || pk.status === "hidden") throw new BackendError("invalid", "invalid pack");
          if (!p.birthYear || new Date().getFullYear() - p.birthYear - 1 < pk.audienceMinAge) throw new BackendError("invalid", "invalid: this pack isn't offered at this age");
          const isActive = active !== false;
          if (variant && !ENROL_ID_RE.test(variant)) throw new BackendError("invalid", "invalid variant");
          if (stage && !ENROL_ID_RE.test(stage)) throw new BackendError("invalid", "invalid stage");
          if (examDate) {
            const d = /^\d{4}-\d{2}-\d{2}$/.test(examDate) ? Date.parse(examDate + "T00:00:00Z") : NaN;
            const day = 86400000, today = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
            if (!Number.isFinite(d) || d < today - 366 * day || d > today + 6 * 366 * day) throw new BackendError("invalid", "invalid exam date");
          }
          if (target !== undefined && target !== null && !(typeof target === "number" && target >= 0 && target <= 100000)) throw new BackendError("invalid", "invalid target");
          if (makeActive === true && !isActive) throw new BackendError("invalid", "invalid: an inactive pack can't be the active one");
          const rows = db.enrolments && db.enrolments[uid];
          const now = new Date().toISOString();
          const mine = (db.enrolments || (db.enrolments = {}))[uid] || (db.enrolments[uid] = {});
          if (pack !== "sat" && !(rows && Object.keys(rows).length) && Object.keys(db.progress[uid] || {}).some(k => k.startsWith("sat-prep-"))) {
            mine.sat = { pack_id: "sat", variant: null, stage: null, exam_date: null, target: null, active: true, created_at: now, updated_at: now };
          }
          const cur = mine[pack];
          mine[pack] = { pack_id: pack, variant: variant || null, stage: stage || null, exam_date: examDate || null,
            target: target === undefined || target === null ? null : Math.round(target * 100) / 100, active: isActive,
            created_at: cur ? cur.created_at : now, updated_at: now };
          if (makeActive === true) p.activePack = pack;
          else if (!isActive && p.activePack === pack) p.activePack = null;
          p.lastActiveAt = now;
          return enrolmentsOut(myEnrolments(db, uid));
        });
      },
      async setLocale(locale) {
        net();
        if (locale !== null && !LOCALE_RE.test(String(locale))) throw new BackendError("invalid", "invalid locale");
        await tx(async (db) => { db.profiles[await me(db)].locale = locale; });
      },
      // content_reports (20261116000002_content_reports.sql): a signed-in
      // account whose consent allows syncing inserts its own reports, within
      // content_report_limit()'s limits; only an admin (db.staff, the SQL's
      // public.staff) lists them or changes their status.
      async submitReport(report) {
        net();
        const row = reportFields(report);
        return tx(async (db) => {
          const uid = await me(db);
          if (!syncAllowed(db, uid)) throw new BackendError("consent-required", "consent_required");
          const list = db.contentReports || (db.contentReports = []);
          const now = Date.now();
          const mine = list.filter(x => x.uid === uid && now - Date.parse(x.created_at) < 86400000);
          if (mine.length >= REPORT_LIMITS.perDay) throw new BackendError("rate-limited", "rate_limited: too many reports today");
          if (mine.filter(x => x.item_id === row.item_id).length >= REPORT_LIMITS.perItemPerDay) throw new BackendError("rate-limited", "rate_limited: this item was reported enough today");
          db.reportSeq = (db.reportSeq || 0) + 1;
          list.push({ id: db.reportSeq, uid, ...row, created_at: stamp(db), status: "open", status_at: null });
          return { ok: true };
        });
      },
      async isAdmin() {
        net();
        const db = await load();
        return !!(db.staff && db.staff[await me(db)] === "admin");
      },
      async listReports() {
        net();
        const db = await load();
        if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
        return reportsByItem((db.contentReports || []).map(({ uid, ...r }) => r));
      },
      async setReportStatus(item, status) {
        net();
        if (!REPORT_ITEM_RE.test(String(item || "")) || !REPORT_STATUSES.includes(status)) throw new BackendError("invalid", "invalid status");
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          let updated = 0;
          for (const r of db.contentReports || []) if (r.item_id === item && r.status !== status) { r.status = status; r.status_at = stamp(db); updated++; }
          return { updated };
        });
      },
      async setParentContacts(emails) {
        net();
        const t = await loadTemplates();
        if (!t) throw new BackendError("unknown", "Contact rules didn't load");
        return tx(async (db) => {
          const uid = await me(db);
          const p = db.profiles[uid];
          // The account function: an under-18's or a child's contacts don't change while minor accounts are off.
          if (!minorAccounts() && (db.users[uid].role === "child" || (Number.isInteger(p.birthYear) && root.CONSENT.isUnder18(p.birthYear)))) throw adultsOnly();
          // A parent account has no report contacts (compliance r2 R3; the account function refuses too).
          if (db.users[uid].role === "parent") throw new BackendError("invalid", "Parent accounts don't have report contacts: your children's reports come to you");
          const existing = db.contacts[uid] || [];
          // The same rules as the account Edge Function (contacts-core.js).
          const plan = t.planContacts({ existing, want: emails, ownEmail: db.users[uid].email, consentStatus: p.consentStatus, consentMethod: p.consentMethod || null, shareAllowed: p.shareAllowed === true });
          if (plan.error) throw new BackendError(plan.error.code, plan.error.message);
          db.contacts[uid] = existing.filter(c => c.kind === "parent" || !plan.drop.includes(c.id));
          for (const a of plan.add) await inviteContact(db, uid, a.email, "contact", false, a.approval);
          return userOut(db, uid).contacts;
        });
      },
      async setReportEnabled(on) {
        net();
        await tx(async (db) => { db.profiles[await me(db)].reportEnabled = !!on; });
      },
      async requestConsent(parentEmail) {
        net();
        // Only under-18s need consent: none is asked for while minor accounts are off.
        if (!minorAccounts()) throw adultsOnly();
        return tx(async (db) => sendConsent(db, await me(db), parentEmail));
      },
      async exportMyData() {
        net();
        const db = await load();
        const uid = await me(db);
        requireUnlockedMock(db, uid, true);
        const u = db.users[uid];
        const p = db.profiles[uid];
        return {
          account: { id: uid, email: u.email, created_at: u.createdAt, provider: u.provider },
          auth: authRecord({
            email: u.email, provider: u.provider, providers: [u.provider], created_at: u.createdAt, email_confirmed_at: u.confirmed ? u.createdAt : null,
            last_sign_in_at: null, parent_email: u.parentEmail || null, metadata: {},
            consent_status: p.consentStatus, consent_method: p.consentMethod, share_allowed: p.shareAllowed,
          }),
          profile: p,
          server_progress: Object.entries(db.progress[uid] || {}).map(([key, r]) => ({ key, value: r.value, updated_at: r.updated_at })),
          parent_contacts: (db.contacts[uid] || []).map(c => ({ email: c.email, kind: c.kind, approval: c.approval || "none", approved_at: c.approvedAt || null, created_at: c.createdAt, confirmed_at: c.confirmedAt, unsubscribed_at: c.unsubscribedAt })),
          consents: db.consents.filter(x => x.uid === uid).map(x => ({ parent_email: x.parentEmail, method: x.method || "email_plus", notice_version: x.noticeVersion || null, share_allowed: x.shareAllowed === true, sent_at: x.sentAt, confirmed_at: x.confirmedAt, plus_sent_at: x.plusSentAt || null })),
          report_log: db.reportLog.filter(x => x.uid === uid).map(x => ({ report_day: x.day, status: x.status, created_at: x.at })),
          // Plans and payments (P7), as the Supabase export has them.
          entitlements: [uid, ...childrenOf(db, uid).map(c => c.id)].flatMap(id => ((db.entitlements || {})[id] || []).map(r => ({ ...r, user_id: id }))),
          payments: (db.payments || []).filter(x => x.payer_id === uid),
          birth_year_changes: (db.birthYearChanges || []).filter(x => x.uid === uid).map(x => ({ old_year: x.oldYear, new_year: x.newYear, changed_at: x.at })),
          // The exam builder: the exams this account asked to be emailed about.
          exam_requests: (db.examWaiters || []).filter(w => w.uid === uid && !w.notifiedAt).map(w => {
            const r = Object.values(db.examBuilds || {}).find(x => x.id === w.rid) || {};
            return { id: w.rid, name: r.name, status: r.status, reason: r.status === "rejected" ? r.reason : null, pack_id: r.status === "live" ? r.packId : null, requested_at: w.createdAt };
          }),
          // Family accounts (P3): a parent's children (no PIN, no PIN hash); a child's own profile.
          role: u.role || "student",
          children: u.role === "parent" ? childrenOf(db, uid).map(c => ({ profile: exportChild(childOut(db, c)),
            progress: Object.entries(db.progress[c.id] || {}).map(([key, r]) => ({ key, value: r.value, updated_at: r.updated_at })) })) : undefined,
          child_profile: u.role === "child" ? exportChild(childOut(db, u)) : undefined,
        };
      },
      // update_my_birth_year(): an adult's own birth year, to another adult year (5 changes a day).
      async updateMyBirthYear(year) {
        net();
        if (!root.CONSENT.isBirthYear(year)) throw new BackendError("invalid", "Choose your birth year");
        return tx(async (db) => {
          const uid = await me(db);
          const u = db.users[uid], p = db.profiles[uid];
          if (u.role === "child") throw new BackendError("invalid", "A child profile has no birth year");
          if (!Number.isInteger(p.birthYear)) throw new BackendError("invalid", "Finish your profile first");
          if (root.CONSENT.isUnder18(year) || root.CONSENT.isUnder18(p.birthYear)) throw birthYearError({ message: "minor_year" });
          if (u.role === "parent") requireUnlockedMock(db, uid, true);
          if (p.birthYear === year) return { birthYear: year, changed: false };
          const list = db.birthYearChanges || (db.birthYearChanges = []);
          if (list.filter(x => x.uid === uid && Date.parse(x.at) > Date.now() - 86400000).length >= 5) throw birthYearError({ message: "rate_limited" });
          list.push({ uid, oldYear: p.birthYear, newYear: year, at: stamp(db) });
          p.birthYear = year;
          return { birthYear: year, changed: true };
        });
      },
      async deleteMyAccount() {
        net();
        await tx(async (db) => {
          const uid = await me(db);
          // A child's profile is removed by their parent (remove_child); with
          // minor accounts off (no parent page) the child may delete it.
          if (db.users[uid].role === "child" && minorAccounts()) throw new BackendError("invalid", "Ask your parent or guardian to remove your profile");
          requireUnlockedMock(db, uid, true);
          mockCancelForRemoval(db, uid, null);
          await deleteUser(db, uid);
        });
        await api.signOut();
      },

      // ── Family accounts (platform P3) ──
      // A parent signs up with their own email (an adult: 18 or over by the
      // birth-year rule, whatever the country's consent age); like signUp, the
      // email is confirmed by link. No ad tags are saved for a parent.
      async signUpParent({ email, password, birthYear, country }) {
        net();
        if (!minorAccounts()) throw featureOff();
        email = normEmail(email);
        if (!root.CONSENT.isEmail(email)) throw new BackendError("invalid", "Enter a valid email");
        if (!password || password.length < 8) throw new BackendError("weak-password", "Password should be at least 8 characters");
        if (!root.CONSENT.isBirthYear(birthYear) || !root.CONSENT.isCountry(country)) throw new BackendError("invalid", "Choose your birth year and country");
        if (root.CONSENT.isUnder18(birthYear)) throw new BackendError("invalid", "A parent or guardian signing up must be an adult");
        if (country !== PARENT_COUNTRY) throw new BackendError("invalid", "Parent accounts are for parents in India");
        return tx(async (db) => {
          const existing = findUser(db, email);
          if (existing && existing.confirmed) return { needsVerification: false, alreadyRegistered: true };
          const id = existing ? existing.id : newUser(db, email);
          const u = db.users[id];
          u.salt = randomToken().slice(0, 8);
          u.password = await hashPassword(password, u.salt);
          u.role = "parent";
          db.profiles[id].birthYear = null;
          setProfile(db, id, { birthYear, country, grade: null, timezone: browserTimeZone() });
          authEmail(db, email, "verify", authLink("verify", issueToken(db, "verify", id, 2), siteUrl()));
          return { needsVerification: true };
        });
      },
      // ── The family picker (20261125000001_family_picker.sql), on the parent's
      // session: the parent PIN (family_pins) and a child's PIN, each locked
      // after 5 wrong in a row (F().lockMinutes), and the child's progress. ──
      async parentPinSet() {
        net();
        if (!minorAccounts()) throw featureOff();
        const db = await load();
        return !!(db.parentPins || {})[await me(db)];
      },
      async setParentPin({ pin, current }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const r = await tx(async (db) => {
          const uid = await me(db);
          if (db.users[uid].role !== "parent") return { state: "not-a-parent" };
          if (F().pinProblem(pin)) return { state: "pin" };
          const pins = db.parentPins || (db.parentPins = {});
          if (pins[uid]) { const c = await mockPinCheck(pins[uid], current); if (c.state !== "ok") return c; }
          // Never one of the children's PINs.
          for (const c of childrenOf(db, uid)) if ((await hashPassword(String(pin), c.pinSalt)) === c.pinHash) return { state: "pin-child" };
          const salt = randomToken().slice(0, 8);
          pins[uid] = { salt, hash: await hashPassword(String(pin), salt), failed: 0, lockedUntil: 0 };
          Object.assign(famSess(db, uid), { unlockedUntil: Date.now() + 30 * 60000, activeChild: null });
          return { state: "ok" };
        });
        return pinState(r);
      },
      async checkParentPin(pin) {
        net();
        if (!minorAccounts()) throw featureOff();
        const r = await tx(async (db) => {
          const uid = await me(db);
          const rec = (db.parentPins || {})[uid];
          const res = rec ? await mockPinCheck(rec, pin) : { state: "unset" };
          // A right parent PIN unlocks this session and ends child mode.
          if (res.state === "ok") Object.assign(famSess(db, uid), { unlockedUntil: Date.now() + 30 * 60000, activeChild: null });
          return res;
        });
        return pinState(r);
      },
      async checkChildPin({ id, pin }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const r = await tx(async (db) => {
          const uid = await me(db);
          const fs = famSess(db, uid);
          // In child mode, another child needs the parent PIN first.
          if (fs.activeChild && fs.activeChild !== id) return { state: "parent-locked" };
          const c = db.users[id];
          if (!c || c.role !== "child" || c.parentId !== uid) return { state: "invalid" };
          const res = await mockPinCheck(c, pin, true);
          if (res.state === "ok" && db.profiles[id]) db.profiles[id].lastActiveAt = new Date().toISOString();
          if (res.state === "ok") Object.assign(fs, { unlockedUntil: 0, activeChild: id });
          return res.state === "ok" ? { state: "ok", child: { id, user_id: id, name: c.displayName, exams: (c.exams || []).slice() } } : res;
        });
        const ok = pinState(r);
        return { id: ok.child.id, userId: ok.child.user_id, name: ok.child.name, exams: ok.child.exams };
      },
      async childLoadProgress({ userId, since } = {}) {
        net();
        const db = await load();
        const uid = await me(db);
        myChild(db, uid, userId);
        if (famSess(db, uid).activeChild !== userId && !mockUnlocked(db, uid)) return { rows: [] }; // progress_read_children
        const rows = Object.entries(db.progress[userId] || {})
          .filter(([, r]) => !since || Date.parse(r.updated_at) > Date.parse(since))
          .map(([key, r]) => ({ key, ...r }));
        return { rows: JSON.parse(JSON.stringify(rows)) };
      },
      async familySessionState() {
        net();
        if (!minorAccounts()) throw featureOff();
        const db = await load();
        const uid = await me(db);
        const f = famSess(db, uid);
        const c = f.activeChild && db.users[f.activeChild] && db.users[f.activeChild].parentId === uid ? db.users[f.activeChild] : null;
        return { unlocked: !f.activeChild && f.unlockedUntil > Date.now(), child: c ? { id: c.id, userId: c.id, name: c.displayName, exams: (c.exams || []).slice() } : null };
      },
      async lockFamilySession() {
        net();
        await tx(async (db) => { famSess(db, await me(db)).unlockedUntil = 0; });
      },
      // "Forgot PIN?" (parent_pin_reset_*(): the family function's rules).
      async parentPinResetWithPassword({ password, pin }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const t = await loadTemplates();
        const r = await tx(async (db) => {
          const uid = await me(db);
          const u = db.users[uid];
          if (u.role !== "parent") return { state: "not-a-parent" };
          if (!mockResetAllowed(db, uid, "password")) { mockResetLog(db, uid, "password", "rate-limited"); return { state: "rate-limited" }; }
          if (!u.password || (await hashPassword(String(password || ""), u.salt)) !== u.password) { mockResetLog(db, uid, "password", "wrong-password"); return { state: "wrong-password" }; }
          const st = await mockResetApply(db, uid, String(pin || ""), "password", true);
          if (st === "ok") mockPinChangedMail(db, t, u.email, "password");
          return { state: st };
        });
        mockResetAnswer(r.state);
        return { ok: true };
      },
      async parentPinResetEmail() {
        net();
        if (!minorAccounts()) throw featureOff();
        const t = await loadTemplates();
        const token = randomToken() + randomToken();
        const hash = await sha256Hex(token);
        const r = await tx(async (db) => {
          const uid = await me(db);
          const u = db.users[uid];
          if (u.role !== "parent" || !u.confirmed) return { state: "not-a-parent" };
          if (!mockResetAllowed(db, uid, "email")) { mockResetLog(db, uid, "email", "rate-limited"); return { state: "rate-limited" }; }
          db.pinResetTokens = Object.fromEntries(Object.entries(db.pinResetTokens || {}).filter(([, v]) => !(v.uid === uid && !v.usedAt)));
          db.pinResetTokens[hash] = { uid, expiresAt: Date.now() + 30 * 60000, usedAt: null };
          mockResetLog(db, uid, "email", "sent");
          const b = returnBase();
          const link = b + (b === new URL(siteUrl()).href ? "index.html" : "") + "?backend=mock#pinreset=" + token;
          const msg = t && t.parentPinResetEmail ? t.parentPinResetEmail({ link, privacyUrl: siteUrl() + "privacy.html" }) : { subject: "Set a new parent PIN", text: link };
          deliver(db, u.email, msg, [{ label: "Set a new parent PIN", url: link }]);
          return { state: "ok" };
        });
        mockResetAnswer(r.state);
        return { sent: true };
      },
      async parentPinResetRedeem({ token, pin }) {
        net();
        if (!minorAccounts()) throw featureOff();
        if (!/^[0-9a-f]{96}$/.test(String(token || ""))) mockResetAnswer("invalid");
        const t = await loadTemplates();
        const hash = await sha256Hex(String(token));
        const r = await tx(async (db) => {
          const rec = (db.pinResetTokens || {})[hash];
          if (!rec || rec.usedAt || rec.expiresAt < Date.now() || !db.users[rec.uid]) return { state: "invalid" };
          const caller = getSession();
          const st = await mockResetApply(db, rec.uid, String(pin || ""), "link", caller === rec.uid);
          if (st === "ok") { rec.usedAt = Date.now(); mockPinChangedMail(db, t, db.users[rec.uid].email, "link"); }
          return { state: st, signedIn: caller === rec.uid };
        });
        mockResetAnswer(r.state);
        return { ok: true, signedIn: r.signedIn };
      },
      // child_submit_report(): the reason only, on the session's child.
      async childSubmitReport({ id, item, rev, pack, reason, app }) {
        net();
        const row = reportFields({ item, rev, pack, reason, comment: "", app });
        return tx(async (db) => {
          const uid = await me(db);
          myChild(db, uid, id);
          if (famSess(db, uid).activeChild !== id) throw new BackendError("child-locked", "child_locked: that child's PIN wasn't entered on this session");
          if (!syncAllowed(db, id)) throw new BackendError("consent-required", "consent_required");
          const list = db.contentReports || (db.contentReports = []);
          db.reportSeq = (db.reportSeq || 0) + 1;
          list.push({ id: db.reportSeq, uid: id, ...row, comment: "", created_at: stamp(db), status: "open", status_at: null });
          return { ok: true };
        });
      },
      async childSaveProgress({ id, key, value, meta, baseRev }) {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          myChild(db, uid, id);
          if (famSess(db, uid).activeChild !== id) throw new BackendError("child-locked", "child_locked: that child's PIN wasn't entered on this session");
          if (!syncAllowed(db, id)) throw new BackendError("consent-required", "consent_required");
          if (!progressKeyOk(key)) throw new BackendError("invalid", "invalid key");
          const rows = db.progress[id] || (db.progress[id] = {});
          const cur = rows[key];
          if ((cur ? cur.rev : 0) !== (baseRev || 0)) return { ok: false, row: cur ? { key, ...JSON.parse(JSON.stringify(cur)) } : null };
          rows[key] = { value: JSON.parse(JSON.stringify(value)), meta: meta || {}, rev: (cur ? cur.rev : 0) + 1, updated_at: stamp(db) };
          db.profiles[id].lastActiveAt = new Date().toISOString();
          return { ok: true, row: { key, ...JSON.parse(JSON.stringify(rows[key])) } };
        });
      },
      async listChildren() {
        net();
        if (!minorAccounts()) throw featureOff();
        const db = await load();
        const uid = await me(db);
        return childrenOf(db, uid).map(c => childOut(db, c));
      },
      // add_child_profile(): the parent's consent (notice version) comes with each child.
      async addChild({ name, exams, pin, noticeVersion, report, requestId, ageBand }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const n = F().cleanName(name);
        const bad = F().nameProblem(n) || F().pinProblem(pin);
        if (bad) throw new BackendError("invalid", bad);
        if (noticeVersion !== root.CONSENT.CONSENT_NOTICE_VERSION) throw new BackendError("invalid", "Read and accept the consent notice first");
        if (report !== undefined && !F().REPORT_FREQUENCIES.includes(report)) throw new BackendError("invalid", "invalid report setting");
        const list = cleanExams(exams || []);
        const t = await loadTemplates();
        return tx(async (db) => {
          const uid = await me(db);
          const parent = db.users[uid], pp = db.profiles[uid];
          if (parent.role !== "parent") throw new BackendError("invalid", "Only a parent account can add children");
          // child_add_requests: a repeated request id returns the first child.
          const reqKey = requestId ? uid + "|" + String(requestId).toLowerCase() : null;
          const seen = reqKey && (db.childRequests || {})[reqKey];
          if (seen && db.users[seen]) return { ...childOut(db, db.users[seen]), emailed: !!db.users[seen].confirmSentAt, repeated: true };
          // F3: the "plus" step rests on the parent's confirmed email (the family function checks email_confirmed_at).
          if (!parent.confirmed) throw new BackendError("invalid", "Confirm your email address first, then add your child");
          if (childrenOf(db, uid).length >= F().MAX_CHILDREN) throw new BackendError("invalid", "You can add up to " + F().MAX_CHILDREN + " children");
          // add_family_child(): a parent in India, with their parent PIN set; no birth year or code.
          if (pp.country !== PARENT_COUNTRY) throw new BackendError("invalid", "Parent accounts are for parents and guardians in India");
          if (!(db.parentPins || {})[uid]) throw new BackendError("invalid", "Set your parent PIN first");
          requireUnlockedMock(db, uid);
          if (ageBand !== "13-17") throw new BackendError("invalid", "Confirm your child is between 13 and 17");
          { const pp2 = db.parentPins[uid]; if ((await hashPassword(String(pin), pp2.salt)) === pp2.hash) throw new BackendError("invalid", "Use a child's PIN that isn't your parent PIN"); }
          const id = "mock-" + randomToken().slice(0, 16);
          const now = new Date().toISOString();
          const salt = randomToken().slice(0, 8);
          db.users[id] = { id, email: null, provider: "child", role: "child", parentId: uid, displayName: n, code: null, pinSalt: salt,
            pinHash: await hashPassword(String(pin), salt), failed: 0, lockedUntil: 0, report: report || "weekly", exams: list, noticeVersion, createdAt: now, confirmed: true,
            ageBand: "13-17", ageSource: "parent-attested" };
          db.profiles[id] = { birthYear: null, country: pp.country, grade: null, consentStatus: "confirmed", consentMethod: "email_plus", shareAllowed: false, reportEnabled: true,
            timezone: pp.timezone || browserTimeZone(), createdAt: now };
          db.progress[id] = {};
          db.contacts[id] = [];
          db.consentRecords.push({ subjectHash: await subjectHash(id), country: pp.country, ageBand: "13-17", ageSource: "parent-attested", method: "email_plus", noticeVersion,
            shareAllowed: false, givenAt: now, withdrawnAt: null, deletedAt: null, family: true });
          const msg = t ? t.childAddedEmail({ childName: n, code: null, addedAt: now, appUrl: siteUrl(), privacyUrl: siteUrl() + "privacy.html" })
            : { subject: "You added " + n, text: n };
          // The confirmation's result decides what the page says (E2E B3); a failed
          // one is retried (mockRetryChildConfirmations, as daily-report does).
          const emailed = !emailFails;
          if (emailed) { deliver(db, parent.email, msg, [{ label: "Open the parent page", url: siteUrl() }]); db.users[id].confirmSentAt = now; }
          else db.users[id].confirmSentAt = null;
          if (reqKey) (db.childRequests || (db.childRequests = {}))[reqKey] = id;
          return { ...childOut(db, db.users[id]), emailed };
        });
      },
      // update_child(): name, exams, report (undefined or null: keep).
      async updateChild({ id, name, exams, report }) {
        net();
        if (!minorAccounts()) throw featureOff();
        let n = null;
        if (name !== undefined && name !== null) { n = F().cleanName(name); const bad = F().nameProblem(n); if (bad) throw new BackendError("invalid", bad); }
        if (report !== undefined && report !== null && !F().REPORT_FREQUENCIES.includes(report)) throw new BackendError("invalid", "invalid report setting");
        const list = exams === undefined || exams === null ? null : cleanExams(exams);
        return tx(async (db) => {
          const uid = await me(db);
          requireUnlockedMock(db, uid);
          const c = myChild(db, uid, id);
          if (n !== null) c.displayName = n;
          if (list) c.exams = list;
          if (report) c.report = report;
          return childOut(db, c);
        });
      },
      // reset_child_pin(): a new PIN also lifts a lock.
      async resetChildPin({ id, pin }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const bad = F().pinProblem(pin);
        if (bad) throw new BackendError("invalid", bad);
        return tx(async (db) => {
          const uid = await me(db);
          requireUnlockedMock(db, uid);
          const c = myChild(db, uid, id);
          const pp = (db.parentPins || {})[uid];
          if (pp && (await hashPassword(String(pin), pp.salt)) === pp.hash) throw new BackendError("invalid", "Use a PIN that isn't your parent PIN");
          c.pinSalt = randomToken().slice(0, 8);
          c.pinHash = await hashPassword(String(pin), c.pinSalt);
          c.failed = 0; c.lockedUntil = 0;
          return childOut(db, c);
        });
      },
      // remove_child(): the child's profile and every row of theirs go; the consent record stays, marked deleted.
      async removeChild({ id }) {
        net();
        if (!minorAccounts()) throw featureOff();
        await tx(async (db) => {
          const uid = await me(db);
          requireUnlockedMock(db, uid);
          myChild(db, uid, id);
          mockCancelForRemoval(db, uid, id);
          await deleteUser(db, id);
        });
      },
      // The parent's read-only view of a child's synced progress (progress_read_children).
      async childProgress({ id }) {
        net();
        if (!minorAccounts()) throw featureOff();
        const db = await load();
        const uid = await me(db);
        myChild(db, uid, id);
        if (!mockUnlocked(db, uid)) throw new BackendError("parent-locked", "Enter your parent PIN first");
        return { rows: JSON.parse(JSON.stringify(Object.entries(db.progress[id] || {}).map(([key, r]) => ({ key, value: r.value, updated_at: r.updated_at })))) };
      },
      // request_exam(): the earlier name-only request, now request_exam_build's.
      async requestExam(name) {
        const r = await api.requestExamBuild(name, false);
        if (r.state === "invalid") throw new BackendError("invalid", "invalid exam name: just the exam's name, please");
        return r.state === "ok";
      },
      // request_exam_build() (20261118000004_exam_builder.sql): the same name
      // rules (EXAM_SEARCH.requestProblem is exam_build_clean's), at most 5
      // requests a day per account (the mock has no IP address; a visitor
      // without an account shares the "anon" allowance of 200), at most 2,000
      // names, and a waiter only for an adult account that may sync.
      async requestExamBuild(name, notify) {
        net();
        const S = root.EXAM_SEARCH;
        const raw = String(name == null ? "" : name).normalize("NFC").replace(/[\u200C\u200D]/g, "").replace(/\s+/g, " ").trim();
        if (!raw || raw.length > 80 || (S && S.requestProblem(raw))) return { state: "invalid", status: null, notify: false };
        const key = raw.toLowerCase();
        return tx(async (db) => {
          const uid = getSession() && db.users[getSession()] ? getSession() : null;
          const day = new Date().toISOString().slice(0, 10);
          const rate = db.examBuildRate && db.examBuildRate.day === day ? db.examBuildRate : (db.examBuildRate = { day, n: {} });
          const caller = uid ? "u:" + uid : "anon";
          if ((rate.n[caller] || 0) >= (uid ? 5 : 200)) return { state: "limited", status: null, notify: false };
          const reqs = db.examBuilds || (db.examBuilds = {});
          if (!reqs[key] && Object.keys(reqs).length >= 2000) return { state: "limited", status: null, notify: false };
          rate.n[caller] = (rate.n[caller] || 0) + 1;
          const now = stamp(db);
          const r = reqs[key] || (reqs[key] = { id: "xb-" + randomToken().slice(0, 12), name: raw, status: "queued", count: 0, packId: null, reason: null, createdAt: now });
          r.count = Math.min(r.count + 1, 1000000);
          r.updatedAt = now;
          let waiting = false;
          if (notify === true && uid && r.status !== "rejected" && examBuildAdult(db, uid)) {
            const w = db.examWaiters || (db.examWaiters = []);
            if (!w.some(x => x.rid === r.id && x.uid === uid)) w.push({ rid: r.id, uid, createdAt: now, notifiedAt: null });
            waiting = true;
          }
          return { state: "ok", status: r.status, notify: waiting };
        });
      },
      async myExamRequests() {
        net();
        const db = await load();
        const uid = await me(db);
        const byId = Object.fromEntries(Object.values(db.examBuilds || {}).map(r => [r.id, r]));
        return (db.examWaiters || []).filter(w => w.uid === uid && !w.notifiedAt && byId[w.rid])
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
          .map(w => { const r = byId[w.rid]; return examRequestOut({ id: r.id, name: r.status === "live" ? r.liveName : r.name, status: r.status, reason: r.status === "rejected" ? r.reason : null, pack_id: r.status === "live" ? r.packId : null, requested_at: w.createdAt }); });
      },
      async stopExamRequest(id) {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          const before = (db.examWaiters || []).length;
          db.examWaiters = (db.examWaiters || []).filter(w => !(w.rid === id && w.uid === uid));
          return db.examWaiters.length < before;
        });
      },
      // The mock's counts per name (tests), as exam_build_requests.request_count.
      async mockExamRequests() { const db = await load(); return Object.fromEntries(Object.entries(db.examBuilds || {}).map(([k, r]) => [k, r.count])); },
      async mockExamBuilds() { const db = await load(); return JSON.parse(JSON.stringify({ requests: db.examBuilds || {}, waiters: db.examWaiters || [] })); },
      // The owner's set_exam_build_status() and the hourly "ready" emails
      // (_shared/exam-build-mail.ts), for the demo and tests: live needs a
      // pack and a curated display name, rejected a reason; mockNotifyExamBuilds() emails each adult
      // waiting on a live request once (into the mock inbox), then removes them.
      async mockSetExamBuildStatus(name, status, packId, reason, displayName) {
        return tx(async (db) => {
          const r = (db.examBuilds || {})[String(name || "").toLowerCase()];
          if (!r) throw new BackendError("invalid", "no such request");
          if (!["queued", "checking", "rejected", "building", "review", "live"].includes(status)) throw new BackendError("invalid", "invalid status");
          if (status === "live" && !ENROL_ID_RE.test(String(packId || ""))) throw new BackendError("invalid", "live needs a pack id");
          const live = String(displayName || "").replace(/\s+/g, " ").trim();
          if (status === "live" && (live.length < 2 || live.length > 80)) throw new BackendError("invalid", "live needs a display name");
          if (live) r.liveName = live;
          if (status === "rejected" && !String(reason || "").trim()) throw new BackendError("invalid", "rejected needs a reason");
          r.status = status;
          if (packId) r.packId = packId;
          r.reason = status === "rejected" ? String(reason).trim().slice(0, 500) : null;
          r.updatedAt = stamp(db);
          return { ...r };
        });
      },
      async mockNotifyExamBuilds() {
        const T = await loadTemplates();
        return tx(async (db) => {
          const byId = Object.fromEntries(Object.values(db.examBuilds || {}).map(r => [r.id, r]));
          const site = siteUrl();
          let sent = 0;
          db.examWaiters = (db.examWaiters || []).filter(w => {
            const r = byId[w.rid];
            if (!r || r.status !== "live" || !r.packId || !db.users[w.uid] || !examBuildAdult(db, w.uid)) return true;
            const url = site + (["sat", "gre"].includes(r.packId) ? "" : r.packId + "/");
            // The curated name, else the pack's registry name: never the visitor's text.
            const reg = (root.EXAM_CATALOG || []).find(e => e && e.id === r.packId);
            const name = r.liveName || (reg && reg.name) || r.packId;
            const msg = T && T.examReadyEmail ? T.examReadyEmail({ examName: name, examUrl: url, privacyUrl: site + "privacy.html" })
              : { subject: name + " practice is ready on " + brandName(), text: url };
            deliver(db, db.users[w.uid].email, msg, [{ label: "Open " + name, url }]);
            sent++;
            return false;
          });
          return sent;
        });
      },

      // ── Plans and payments (P7): the "payments" Edge Function's rules, without Razorpay ──
      // RLS: a student's own entitlements and a parent's children's; a payer's payments.
      async loadEntitlements() {
        net();
        const db = await load();
        const uid = await me(db);
        const ids = [uid, ...childrenOf(db, uid).map(c => c.id)];
        return JSON.parse(JSON.stringify(ids.flatMap(id => ((db.entitlements || {})[id] || []).map(r => ({ ...r, user_id: id })))));
      },
      async loadPayments() {
        net();
        const db = await load();
        const uid = await me(db);
        return JSON.parse(JSON.stringify((db.payments || []).filter(x => x.payer_id === uid).reverse()));
      },
      // No payments in a demo (DEMO_MODE): everything there stays unlocked.
      // Locally: purchase_check() and an order "created", which mockPayOrder()
      // (the fake checkout, checkout.html) or confirmPayment() completes.
      async createOrder({ plan, pack, child } = {}) {
        net();
        if (pick.demo) throw new BackendError("payments-off", "Payments are off in the demo");
        const P = await loadPlans();
        const PC = root.PLANS_CORE;
        const pl = PC.plan(P, String(plan || ""));
        if (!pl || pl.kind === "free") throw new BackendError("invalid", "Choose a plan");
        const pk = pl.kind === "exam" ? String(pack || "") : null;
        if (pl.kind === "exam" && (!PC.PACK_RE.test(pk) || PC.isFreePack(P, pk))) throw new BackendError("invalid", "Choose an exam that is offered");
        return tx(async (db) => {
          const uid = await me(db);
          requireUnlockedMock(db, uid);
          const u = db.users[uid];
          const kid = child ? childrenOf(db, uid).find(c => c.id === child) : null;
          const why = PC.purchaseProblem({ role: u.role || "student", birthYear: (db.profiles[uid] || {}).birthYear }, child ? { childOfPayer: !!kid } : null);
          if (why) { const e = new BackendError("purchase-refused", PC.PROBLEM_TEXT[why]); e.reason = why; throw e; }
          const amt = PC.amountOf(P, pl.id);
          const ref = randomToken().slice(0, 14);
          const row = { id: (db.payments || []).length + 1, payer_id: uid, beneficiary_id: kid ? kid.id : uid, plan: pl.id, pack_id: pk,
            billing: pl.billing === "subscription" ? "subscription" : "order", period: pl.period,
            rzp_order_id: pl.billing === "subscription" ? null : "order_mock" + ref, rzp_subscription_id: pl.billing === "subscription" ? "sub_mock" + ref : null,
            rzp_payment_id: null, amount_paise: amt.amount, currency: amt.currency, status: "created", period_end: null, created_at: new Date().toISOString(), paid_at: null };
          (db.payments || (db.payments = [])).push(row);
          return { key_id: "", mock: true, order_id: row.rzp_order_id, subscription_id: row.rzp_subscription_id, amount: amt.amount, currency: amt.currency, plan: pl.id, pack: pk, name: pl.name, test_mode: true };
        });
      },
      // record_payment(): idempotent; the same payment twice grants once.
      async confirmPayment(fields) {
        net();
        const f = pickCheckout(fields);
        return tx(async (db) => mockRecord(db, f.razorpay_order_id || null, f.razorpay_subscription_id || null, f.razorpay_payment_id));
      },
      // The fake Razorpay Checkout: the payer pays (ok) or it fails.
      async mockPayOrder(ref, ok = true) {
        return tx(async (db) => {
          const row = (db.payments || []).find(x => x.rzp_order_id === ref || x.rzp_subscription_id === ref);
          if (!row || row.status !== "created") throw new BackendError("invalid", "This checkout has ended");
          if (!ok) { row.status = "failed"; return { state: "failed" }; }
          const fields = { razorpay_payment_id: "pay_mock" + randomToken().slice(0, 14), razorpay_order_id: row.rzp_order_id || undefined,
            razorpay_subscription_id: row.rzp_subscription_id || undefined, razorpay_signature: "mock" };
          return { ...mockRecord(db, row.rzp_order_id, row.rzp_subscription_id, fields.razorpay_payment_id), fields };
        });
      },
      // end_subscription(): renewal stops (cancel) or the subscription ends now (end).
      async cancelSubscription(subscription) {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          requireUnlockedMock(db, uid, true);
          if (!(db.payments || []).some(x => x.rzp_subscription_id === subscription && x.payer_id === uid)) throw new BackendError("invalid", "Only the person who pays can cancel");
          return mockEndSubscription(db, subscription, "cancel");
        });
      },
      // Tests: the subscriptions cancelled "at Razorpay" before a removal.
      mockFailRazorpay(on) { razorpayFails = !!on; },
      // E2E B3: the parent's "child added" email fails (true) or works again.
      mockFailEmail(on) { emailFails = !!on; },
      // daily-report's retryChildConfirmations(): sends each confirmation still unsent.
      async mockRetryChildConfirmations() {
        const t = await loadTemplates();
        return tx(async (db) => {
          let sent = 0;
          for (const u of Object.values(db.users)) {
            if (u.role !== "child" || u.confirmSentAt !== null || emailFails) continue;
            const parent = db.users[u.parentId];
            if (!parent) continue;
            const msg = t ? t.childAddedEmail({ childName: u.displayName, code: u.code ? F().formatCode(u.code) : null, addedAt: u.createdAt, appUrl: siteUrl(), privacyUrl: siteUrl() + "privacy.html" }) : { subject: "You added " + u.displayName, text: u.code };
            deliver(db, parent.email, msg, [{ label: "Open the parent page", url: siteUrl() }]);
            u.confirmSentAt = new Date().toISOString();
            sent++;
          }
          return { sent };
        });
      },
      async mockRazorpayCancels() { const db = await load(); return JSON.parse(JSON.stringify(db.razorpayCancels || [])); },
      async mockEndSubscription(subscription, mode) { return tx(async (db) => mockEndSubscription(db, subscription, mode)); },
      // Tests: move an entitlement's end into the past (expiry).
      async mockExpireEntitlements(userId) {
        return tx(async (db) => { for (const r of ((db.entitlements || {})[userId] || [])) r.ends_at = new Date(Date.now() - 1000).toISOString(); });
      },
      // Tests: a child's server-side record (lockout state), without the PIN hash.
      async mockContentReports() { const db = await load(); return JSON.parse(JSON.stringify(db.contentReports || [])); },
      async mockChild(id) { const db = await load(); const u = db.users[id]; if (!u) return null; const o = { ...u }; delete o.pinHash; delete o.pinSalt; return o; },
      // Tests: flip an account's email confirmation (the F3 check in addChild).
      async mockSetConfirmed(id, on) { await tx(async (db) => { if (db.users[id]) db.users[id].confirmed = !!on; }); },

      async confirmLink(action, token, preview, opts) {
        net();
        const o = opts || {};
        const t = await loadTemplates();
        const mask = (e) => (e ? root.CONSENT.maskEmail(e) : null);
        return tx(async (db) => {
          const studentOf = (uid) => (db.users[uid] ? db.users[uid].email : null);
          // Back from the (fake) checkout: only the session id (links "card-return").
          if (action === "card-return") {
            const sess = db.cardSessions[o.session || ""];
            const c = sess && db.consents.find(x => x.id === sess.consentId);
            if (!sess || !c || sess.status !== "paid") return { ok: false, state: "card-failed" };
            const state = await finishCard(db, c, sess);
            return { ok: state === "confirmed" || state === "done", state, method: "card", shared: sess.share === true };
          }
          // A parent asks for their links again (links "parent-access").
          if (action === "parent-access") {
            const to = normEmail(o.email);
            if (!root.CONSENT.isEmail(to)) return { ok: false, state: "invalid" };
            const day = Date.now() - 86400000;
            db.linkRequests = db.linkRequests.filter(x => x.at > day);
            if (db.linkRequests.filter(x => x.email === to).length >= 3) return { ok: true, state: "sent" };
            db.linkRequests.push({ email: to, at: Date.now() });
            const accounts = [];
            for (const [uid, list] of Object.entries(db.contacts)) {
              const pc = list.find(x => x.kind === "parent" && x.email === to && x.confirmedAt);
              if (pc && db.users[uid]) accounts.push({ studentEmail: db.users[uid].email, ...parentLinks(db, uid, pc) });
            }
            if (accounts.length && t) deliver(db, to, t.parentAccessEmail({ accounts, privacyUrl: siteUrl() + "privacy.html" }),
              accounts.flatMap(a => [{ label: "Manage your consent", url: a.manageUrl }, { label: "Withdraw consent", url: a.revokeUrl }]));
            return { ok: true, state: "sent" };
          }
          // The page loaded with an emailed link (links "check"): nothing is
          // used up; the answer is that page's preview (a manage link: its state).
          let ls = null;
          if (action === "check") {
            const purpose = LINK_PURPOSE[o.purpose || ""];
            if (!purpose) return { ok: false, state: "invalid" };
            const s = linkState(db, token, purpose);
            if (s.state !== "ready") return { ok: s.state === "done", state: s.state };
            if (o.purpose === "manage") return { ok: true, state: "ready" };
            action = o.purpose;
            preview = true;
            ls = s;
          }
          // The parent pressed the page's button (links "open"): the link is
          // used up, a page session starts.
          if (action === "open") {
            const purpose = LINK_PURPOSE[o.purpose || ""];
            if (!purpose) return { ok: false, state: "invalid" };
            const r = openLink(db, token, purpose);
            return r.state === "ready" ? { ok: true, state: "ready", session: r.session } : { ok: r.state === "done", state: r.state };
          }
          // Everything else: the page's session (links "link_session").
          if (!ls) {
            const allowed = SESSION_PURPOSES[action];
            if (!allowed) return { ok: false, state: "invalid" };
            ls = linkSession(db, token, allowed);
            if (ls.state !== "ready") return { ok: false, state: ls.state === "timeout" ? "timeout" : "invalid" };
          }
          if (action === "consent" || action === "consent-card" || action === "consent-card-verify") {
            const c = db.consents.find(x => x.id === ls.consentId);
            if (!c || !db.users[c.uid]) return { ok: false, state: "invalid" };
            const p = db.profiles[c.uid];
            const method = c.method || "email_plus";
            // A used or expired link answers with its state only.
            if (c.confirmedAt || p.consentStatus === "confirmed") return { ok: true, state: "done", method: p.consentMethod };
            if (Date.parse(c.expiresAt) < Date.now()) return { ok: false, state: "expired" };
            const studentEmail = studentOf(c.uid);
            if (action === "consent" && preview) {
              const notice = t ? t.consentNotice({ studentEmail, consentAge: root.CONSENT.consentAge(p.country), countryName: countryNameOf(p.country), method, privacyUrl: siteUrl() + "privacy.html" }) : [];
              return { ok: true, state: "ready", studentEmail: mask(studentEmail), method, sharing: root.CONSENT.sharingAllowedFor(method), notice, noticeVersion: root.CONSENT.CONSENT_NOTICE_VERSION };
            }
            if (action === "consent") {
              if (method !== "email_plus") return { ok: false, state: "card-required" };
              const state = await confirmConsent(db, c, "email_plus", false); // email plus never allows sharing
              return { ok: state === "confirmed" || state === "done", state, method, shared: false };
            }
            if (method !== "card") return { ok: false, state: "invalid" };
            if (action === "consent-card") {
              // Stands in for a Stripe Checkout Session; the fake checkout page
              // (confirm.html?a=card-checkout) pays or declines it. The sharing
              // choice belongs to the session, like Stripe's metadata.
              const id = "cs_mock_" + randomToken().slice(0, 16);
              db.cardSessions[id] = { id, consentId: c.id, share: o.share === true, status: "open", amount: 50, currency: "usd", refunded: false, createdAt: new Date().toISOString() };
              c.cardSessionId = id;
              return { ok: true, state: "redirect", url: siteUrl() + "confirm.html?backend=mock&a=card-checkout&session=" + id };
            }
            // consent-card-verify: back from the (fake) checkout with the consent link.
            const sess = db.cardSessions[o.session || ""];
            if (!sess || sess.consentId !== c.id || sess.status !== "paid") return { ok: false, state: "card-failed" };
            const state = await finishCard(db, c, sess);
            return { ok: state === "confirmed" || state === "done", state, method: "card", shared: sess.share === true };
          }
          const owner = ls.uid;
          const contact = db.users[owner] ? contactOf(db, owner, ls.contactId) : null;
          const gone = action === "revoke" || action === "decline" || action === "remove";
          if (!contact) return { ok: gone, state: gone ? "done" : "invalid" };
          const studentEmail = studentOf(owner);
          const parent = contact.kind === "parent";
          if (action === "approve" || action === "decline") {
            const a = contact;
            if (a.approval !== "requested") return { ok: true, state: "done", studentEmail, contactEmail: a.email };
            if (preview) return { ok: true, state: "ready", studentEmail, contactEmail: a.email };
            if (action === "decline") {
              db.contacts[owner] = db.contacts[owner].filter(x => x !== a);
              return { ok: true, state: "confirmed", studentEmail, contactEmail: a.email };
            }
            const pr = db.profiles[owner];
            if (!pr || pr.shareAllowed !== true || pr.consentMethod !== "card") return { ok: false, state: "invalid" };
            a.approval = "approved";
            a.approvedAt = new Date().toISOString();
            sendInvite(db, t, owner, a); // only now does the adult hear from us
            tellParentApproved(db, t, owner, a);
            return { ok: true, state: "confirmed", studentEmail, contactEmail: a.email };
          }
          // "You approved …": the parent removes that one adult.
          if (action === "remove") {
            if (contact.kind !== "contact") return { ok: false, state: "invalid" };
            if (preview) return { ok: true, state: "ready", studentEmail, contactEmail: contact.email };
            db.contacts[owner] = db.contacts[owner].filter(x => x !== contact);
            return { ok: true, state: "confirmed", studentEmail, contactEmail: contact.email };
          }
          if (action === "manage") return manage(db, owner, contact, preview ? "view" : o.op || "view", o.contact, t);
          if (action === "contact") {
            if (contact.approval === "requested") return { ok: false, state: "invalid" };
            if (contact.confirmedAt && !contact.unsubscribedAt) return { ok: true, state: "done", studentEmail, parent };
            if (preview) return { ok: true, state: "ready", studentEmail, parent };
            contact.confirmedAt = new Date().toISOString(); contact.unsubscribedAt = null;
            return { ok: true, state: "confirmed", studentEmail, parent };
          }
          if (action === "unsubscribe") {
            if (contact.unsubscribedAt) return { ok: true, state: "done", studentEmail, parent };
            if (preview) return { ok: true, state: "ready", studentEmail, parent };
            contact.unsubscribedAt = new Date().toISOString();
            return { ok: true, state: "confirmed", studentEmail, parent };
          }
          if (action === "revoke") {
            if (contact.kind !== "parent" || !contact.confirmedAt) return { ok: false, state: "invalid" };
            if (preview) return { ok: true, state: "ready", studentEmail };
            const h = await subjectHash(owner);
            for (const r of db.consentRecords) if (r.subjectHash === h && !r.withdrawnAt) r.withdrawnAt = new Date().toISOString();
            await deleteUser(db, owner);
            return { ok: true, state: "confirmed", studentEmail };
          }
          return { ok: false, state: "invalid" };
        });
      },

      // ── Mock only ──

      // Sign-up, sign-in and reset links (index.html?mocklink=…). Resolves to
      // { event } like the Supabase auth events, or throws "invalid".
      // The /auth/confirm/ page's button on the mock: the token as handleAuthLink spends it.
      async verifyEmailLink({ tokenHash, type }) {
        const action = Object.keys(MOCK_LINK_TYPE).find(k => MOCK_LINK_TYPE[k] === type) || (type === "email" ? "verify" : null);
        if (!action) throw new BackendError("invalid", "This link isn't complete");
        await this.handleAuthLink(action, tokenHash);
        if (action === "reset") { try { root.sessionStorage.setItem("satprep:mock-recovery", "1"); } catch (_) {} }
        return { recovery: action === "reset" };
      },
      async handleAuthLink(action, token) {
        const event = await tx(async (db) => {
          const t = db.tokens[token];
          if (!t || t.action !== action || t.exp < Date.now() || !db.users[t.uid]) throw new BackendError("invalid", "This link has expired or was already used.");
          delete db.tokens[token];
          db.users[t.uid].confirmed = true;
          setSession(t.uid);
          if (action === "reset") recoverySession = true;
          return action === "reset" ? "PASSWORD_RECOVERY" : "SIGNED_IN";
        });
        emit(event, getSession());
        return { event };
      },
      // Opening the inbox also sends any email-plus follow-ups that are due.
      async outbox() {
        const db = await tx(async (d) => { await sendFollowUps(d, Date.now()); return d; });
        return db.outbox.slice().reverse();
      },
      // The fake Stripe Checkout (confirm.html?a=card-checkout): the parent
      // "pays" (ok) or the card is declined. Returns where Stripe would send
      // them next: back to confirm.html (card-return).
      async mockPay(sessionId, ok) {
        return tx(async (db) => {
          const sess = db.cardSessions[sessionId];
          if (!sess || sess.status !== "open") throw new BackendError("invalid", "This checkout has ended");
          sess.status = ok ? "paid" : "failed";
          // Like Stripe's success_url: the session id, no consent token.
          const back = siteUrl() + "confirm.html?backend=mock&a=card-return";
          return { url: ok ? back + "&session=" + sessionId : back + "&card=failed" };
        });
      },
      async mockCardSession(sessionId) { const db = await load(); return db.cardSessions[sessionId] ? { ...db.cardSessions[sessionId] } : null; },
      // R3: make the fake Stripe refuse refunds (true) or accept them again.
      mockFailRefunds(on) { refundsFail = !!on; },
      async pendingRefunds() { const db = await load(); return Object.values(db.cardRefunds).map(r => ({ ...r })); },
      // retryRefunds() and alertStuckRefunds() in _shared/stripe.ts (daily-report runs them hourly).
      async runRefundRetries({ now = Date.now() } = {}) {
        return tx(async (db) => { const out = retryRefunds(db); out.alert = await alertStuckRefunds(db, +now); return out; });
      },
      // Email plus, step two, as of `now` (tests pass a later time).
      async runConsentFollowUps({ now = Date.now() } = {}) {
        return tx(async (db) => ({ sent: await sendFollowUps(db, +now) }));
      },
      // run_retention()'s invite rule: unapproved requests and unconfirmed
      // invites older than 14 days are deleted (never the parent).
      async runRetention({ now = Date.now() } = {}) {
        return tx(async (db) => {
          let expired = 0;
          for (const uid of Object.keys(db.contacts)) {
            const keep = db.contacts[uid].filter(c => c.kind === "parent" || c.confirmedAt || Date.parse(c.approvedAt || c.createdAt) >= +now - INVITE_TTL_DAYS * 86400000);
            expired += db.contacts[uid].length - keep.length;
            db.contacts[uid] = keep;
          }
          return { expired_invites: expired };
        });
      },
      async consentRecords() { const db = await load(); return JSON.parse(JSON.stringify(db.consentRecords)); },
      // public.entitlements is written by the service role only (students and
      // parents read them, loadEntitlements): these stand in for a grant made
      // in the SQL editor. Since P7 the pack is any pack-shaped id (the
      // reference to public.packs became a shape check).
      async mockGrantEntitlement({ userId, pack = null, plan, source = "grant", endsAt = null }) {
        return tx(async (db) => {
          if (!db.users[userId]) throw new BackendError("invalid", "no such user");
          if (pack !== null && (!/^[a-z0-9][a-z0-9-]{1,19}$/.test(String(pack)) || pack === "pf")) throw new BackendError("invalid", "invalid pack");
          if (!ENROL_ID_RE.test(String(plan || "")) || !["stripe", "razorpay", "grant", "trial"].includes(source)) throw new BackendError("invalid", "invalid entitlement");
          const list = (db.entitlements || (db.entitlements = {}))[userId] || (db.entitlements[userId] = []);
          const now = new Date().toISOString();
          list.push({ id: Object.values(db.entitlements).reduce((a, l) => a + l.length, 0) + 1, pack_id: pack, plan, source, starts_at: now, ends_at: endsAt,
            auto_renew: false, cancelled_at: null, created_at: now });
        });
      },
      // The admin dashboard (admin.html) on the mock: only for its admin.
      // The numbers are the test hook's (SATPREP_TEST_HOOK.adminStats: an
      // object of results by tab, or a function (name, args)), else empty;
      // the cost ledger is the mock's own (db.costs), as admin_add_cost()
      // keeps it.
      async adminStats(name, args) {
        net();
        const a = adminArgs(name, args);
        const db = await load();
        if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
        const hook = root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.adminStats;
        let out = typeof hook === "function" ? hook(name, { from: a.p_from, to: a.p_to, includeOwn: !!a.p_include_own, dim: a.p_dim || null, key: a.p_key || null, device: a.p_device || null, paths: a.p_paths || null }) : hook && hook[name];
        out = out ? JSON.parse(JSON.stringify(out)) : { range: { from: a.p_from, to: a.p_to } };
        if (name === "money") {
          const list = (db.costs || []).filter(x => x.day >= a.p_from && x.day <= a.p_to).sort((x, y) => (x.day < y.day ? 1 : x.day > y.day ? -1 : y.id - x.id));
          const sum = (xs) => Math.round(xs.reduce((t, x) => t + x.amount_inr * 100, 0)) / 100;
          const by = (xs, f) => xs.reduce((m, x) => { (m[f(x)] = m[f(x)] || []).push(x); return m; }, {});
          const cats = (xs) => Object.fromEntries(Object.entries(by(xs, x => x.category)).map(([k, v]) => [k, sum(v)]));
          // The newest 500 entries, as admin_money_stats() returns them.
          out.costs = { total: sum(list), by_category: cats(list), entries: list.slice(0, 500), entries_all_time: (db.costs || []).length,
            by_month: Object.entries(by(list, x => x.day.slice(0, 7))).sort().map(([m, v]) => ({ month: m, total: sum(v), by_category: cats(v) })) };
          const t = out.costs.total;
          out.cost_per_signup = out.signups > 0 ? Math.round(t / out.signups * 100) / 100 : null;
          out.cost_per_learner = out.learners > 0 ? Math.round(t / out.learners * 100) / 100 : null;
        }
        if (name === "gst") {
          const by = {};
          for (const x of (db.costs || []).filter(c => c.day >= a.p_from && c.day <= a.p_to && beforeGst(c))) by[x.day.slice(0, 7)] = Math.round(((by[x.day.slice(0, 7)] || 0) + x.amount_inr) * 100) / 100;
          const months = Object.keys(by).sort().map(m => ({ month: m, ads_before_gst: by[m] }));
          out = { range: { from: a.p_from, to: a.p_to, days: Math.round((Date.parse(a.p_to) - Date.parse(a.p_from)) / 864e5) + 1 }, months,
            total: Math.round(months.reduce((t, m) => t + m.ads_before_gst * 100, 0)) / 100 };
        }
        return out;
      },
      // Team accounts on the mock (db.team: user id -> { note, added_at }), as the SQL functions keep them.
      async myIsTeam() {
        const db = await load();
        const id = await me(db);
        const u = db.users[id];
        return !!(u && (TEAM_DOMAIN_RE.test(u.email || "") || (db.team && db.team[id]) || (db.staff && db.staff[id])));
      },
      async listTeam() {
        net();
        const db = await load();
        if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
        const mask = (e) => { const i = String(e || "").indexOf("@"); return i > 1 ? e.slice(0, 2) + "•••" + e.slice(i) : "•••"; };
        return Object.values(db.users).filter(u => (db.team && db.team[u.id]) || TEAM_DOMAIN_RE.test(u.email || ""))
          .map(u => ({ user_id: u.id, email: mask(u.email), note: (db.team && db.team[u.id] && db.team[u.id].note) || "", added_at: (db.team && db.team[u.id] && db.team[u.id].added_at) || null, by_domain: !(db.team && db.team[u.id]) }));
      },
      async addTeam(email, note) {
        net();
        const f = teamFields(email, note);
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          const u = Object.values(db.users).find(x => String(x.email || "").toLowerCase() === f.p_email);
          if (!u) return { ok: false, reason: "no-account" };
          if (db.staff && db.staff[u.id]) return { ok: false, reason: "staff" };
          if (db.team && db.team[u.id]) return { ok: false, reason: "already" };
          (db.team || (db.team = {}))[u.id] = { note: f.p_note, added_at: stamp(db) };
          return { ok: true, user_id: u.id };
        });
      },
      async removeTeam(userId) {
        net();
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          const had = !!(db.team && db.team[userId]);
          if (had) delete db.team[userId];
          return { removed: had ? 1 : 0 };
        });
      },
      async addCost(cost) {
        net();
        const row = costFields(cost);
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          db.costSeq = (db.costSeq || 0) + 1;
          (db.costs || (db.costs = [])).push({ id: db.costSeq, day: row.p_day, category: row.p_category, amount_inr: row.p_amount_inr,
            source: row.p_source, note: row.p_note, created_at: stamp(db) });
          return { id: db.costSeq };
        });
      },
      async deleteCost(id) {
        net();
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          const before = (db.costs || []).length;
          db.costs = (db.costs || []).filter(x => x.id !== id);
          return { deleted: before - db.costs.length };
        });
      },
      // The Approvals tab on the mock: batches from the test hook
      // (SATPREP_TEST_HOOK.adminBatches: { pending, history, spend, runs }),
      // copied into the mock's own store once; decisions follow
      // admin_decide_batch()'s rules.
      async listBatches() {
        net();
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          if (!db.batches) {
            const hook = root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.adminBatches;
            db.batches = hook ? JSON.parse(JSON.stringify(hook)) : { pending: [], history: [], spend: { today_usd: 0, yesterday_usd: 0, cap_usd: null }, runs: [] };
          }
          return JSON.parse(JSON.stringify(db.batches));
        });
      },
      async getBatch(id) {
        const all = await this.listBatches();
        const b = all.pending.concat(all.history).find(x => x.id === id);
        if (!b) throw new BackendError("invalid", "no such batch");
        return b;
      },
      async decideBatch(d) {
        net();
        const row = decisionFields(d);
        await this.listBatches();
        return tx(async (db) => {
          if (!(db.staff && db.staff[await me(db)] === "admin")) throw new BackendError("forbidden", "not_admin");
          const b = db.batches.pending.concat(db.batches.history).find(x => x.id === row.p_id);
          if (!b) throw new BackendError("invalid", "no such batch");
          if (!["pending_approval", "failed"].includes(b.status)) throw new BackendError("invalid", "nothing to decide");
          if (row.p_decision === "approve" && b.kind === "new-exam" && !row.p_display_name) throw new BackendError("invalid", "a new exam needs the name to show");
          b.status = row.p_decision === "approve" ? "approved" : "rejected";
          b.decided_at = stamp(db); b.decision_note = row.p_note; b.fail_reason = null;
          if (b.kind === "new-exam" && row.p_decision === "approve") b.display_name = row.p_display_name;
          if (b.status === "rejected") { db.batches.pending = db.batches.pending.filter(x => x.id !== b.id); db.batches.history = db.batches.history.filter(x => x.id !== b.id); db.batches.history.unshift(b); }
          return JSON.parse(JSON.stringify(b));
        });
      },
      // The Deploys tab on the mock: issues from the test hook
      // (SATPREP_TEST_HOOK.adminOpsIssues: a list of issues as ops_issue_file()
      // stores them), copied into the mock's own store once; listed and decided
      // as admin_list_ops_issues() / admin_resolve_ops_issue() do.
      async listOpsIssues() {
        net();
        return tx(async (db) => {
          const uid = await me(db);
          if (!(db.staff && db.staff[uid] === "admin")) throw new BackendError("forbidden", "not_admin");
          if (!db.opsIssues) {
            const hook = root.SATPREP_TEST_HOOK && root.SATPREP_TEST_HOOK.adminOpsIssues;
            db.opsIssues = (Array.isArray(hook) ? hook : []).map((x, n) => ({ id: n + 1, created_at: stamp(db), kind: "info", release: null, commit: null, title: "", body_md: "",
              options: [], recommendation: null, status: "open", resolved_at: null, owner_note: null, resolved_by: null, ...JSON.parse(JSON.stringify(x)) }));
          }
          const out = (i) => { const o = JSON.parse(JSON.stringify(i)); o.resolved_by_me = o.resolved_by === uid; delete o.resolved_by; return o; };
          const open = db.opsIssues.filter(i => i.status === "open").sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)) || a.id - b.id);
          const closed = db.opsIssues.filter(i => i.status !== "open").sort((a, b) => String(b.resolved_at).localeCompare(String(a.resolved_at)) || b.id - a.id).slice(0, 50);
          const week = Date.now() - 7 * 86400000;
          return { open: open.map(out), closed: closed.map(out), counts: { open: open.length, blocked: open.filter(i => i.kind === "deploy-blocked").length,
            decided_7d: db.opsIssues.filter(i => i.status !== "open" && Date.parse(i.resolved_at) > week).length } };
        });
      },
      async resolveOpsIssue(d) {
        net();
        const row = opsResolveFields(d);
        await this.listOpsIssues();
        return tx(async (db) => {
          const uid = await me(db);
          if (!(db.staff && db.staff[uid] === "admin")) throw new BackendError("forbidden", "not_admin");
          const i = db.opsIssues.find(x => x.id === row.p_id);
          if (!i) throw new BackendError("invalid", "no such issue");
          if (i.status !== "open") throw new BackendError("invalid", "nothing to decide");
          i.status = row.p_status; i.resolved_at = new Date().toISOString(); i.owner_note = row.p_note; i.resolved_by = uid;
          const o = JSON.parse(JSON.stringify(i)); o.resolved_by_me = true; delete o.resolved_by;
          return o;
        });
      },
      async mockEntitlements(userId) { const db = await load(); return JSON.parse(JSON.stringify((db.entitlements && db.entitlements[userId]) || [])); },
      async mockEnrolmentRows(userId) { const db = await load(); return JSON.parse(JSON.stringify((db.enrolments && db.enrolments[userId]) || {})); },
      // public.staff is written by the owner in the SQL editor (service role): these stand in for that.
      // A confirmed adult account made directly in the mock (tests: the admin's team list).
      async mockAddUser(email) {
        return tx(async (db) => {
          const id = newUser(db, String(email || "").toLowerCase(), { confirmed: true });
          Object.assign(db.profiles[id], { birthYear: new Date().getFullYear() - 30, country: "IN", consentStatus: "not_required" });
          return id;
        });
      },
      async mockGrantAdmin(userId) {
        return tx(async (db) => {
          const id = userId || await me(db);
          if (!db.users[id]) throw new BackendError("invalid", "no such user");
          (db.staff || (db.staff = {}))[id] = "admin";
        });
      },
      async mockContentReports() { const db = await load(); return JSON.parse(JSON.stringify(db.contentReports || [])); },
      async clearOutbox() { await tx(async (db) => { db.outbox = []; }); inboxListeners.forEach(f => f()); },
      onOutbox(cb) { inboxListeners.add(cb); return () => inboxListeners.delete(cb); },
      setSimulatedOffline(on) { simulatedOffline = !!on; },
      isSimulatedOffline() { return simulatedOffline; },
      async resetAll() { if (ephemeral) memDb = emptyDb(); else await idbSet("db", emptyDb()); setSession(null); },

      // What the daily-report function would send now, for every student
      // (force: ignore the local send hour). Uses the same report code.
      async runDailyReport({ force = true, now = new Date() } = {}) {
        const t = await loadTemplates();
        if (!t) throw new BackendError("unknown", "Report templates didn't load");
        return tx(async (db) => {
          let sent = 0;
          await sendFollowUps(db, +now);
          retryRefunds(db);
          await alertStuckRefunds(db, +now);
          for (const [uid, p] of Object.entries(db.profiles)) {
            // reportEnabled doesn't silence the consenting parent (reportRecipients).
            if (!db.users[uid] || !canSyncStatus(p.consentStatus)) continue;
            const local = t.localParts(now, p.timezone);
            if (!force && local.hour !== 7) continue;
            const day = t.addDays(local.day, -1);
            const contacts = t.reportRecipients({
              reportEnabled: p.reportEnabled !== false,
              contacts: (db.contacts[uid] || []).map(c => ({ ...c, confirmed: !!c.confirmedAt, unsubscribed: !!c.unsubscribedAt })),
            });
            if (!contacts.length) continue;
            const digest = db.progress[uid] && db.progress[uid]._digest ? db.progress[uid]._digest.value : null;
            const summary = t.buildSummary(digest, day);
            if (!summary.shouldSend) continue;
            for (const c of contacts) {
              if (db.reportLog.some(x => x.contactId === c.id && x.day === day)) continue;
              // Fresh links for each email (the parent's work once and expire).
              const unsubscribeUrl = pageLink("unsubscribe", mintLink(db, "unsubscribe", uid, c.id));
              const pl = c.kind === "parent" ? parentLinks(db, uid, c) : null;
              const msg = t.dailyReportEmail(summary, {
                studentEmail: db.users[uid].email, appUrl: siteUrl(),
                unsubscribeUrl, privacyUrl: siteUrl() + "privacy.html",
                revokeUrl: pl ? pl.revokeUrl : null,
                manageUrl: pl ? pl.manageUrl : null,
                otherRecipients: c.kind === "parent" ? contacts.filter(x => x.id !== c.id).map(x => x.email) : undefined,
              });
              deliver(db, c.email, msg, [{ label: "Stop these emails", url: unsubscribeUrl }].concat(pl
                ? [{ label: "Withdraw consent", url: pl.revokeUrl }, { label: "Manage your consent", url: pl.manageUrl }] : []));
              db.reportLog.push({ uid, contactId: c.id, day, status: "sent", at: new Date().toISOString() });
              sent++;
            }
          }
          // Child profiles (P4): to their parent, daily or weekly (Mondays, for
          // the week to Sunday; force: today) as the parent chose; never to anyone else.
          for (const c of Object.values(db.users)) {
            if (c.role !== "child" || !c.report || c.report === "off") continue;
            const parent = db.users[c.parentId];
            const p = db.profiles[c.id];
            if (!parent || !parent.email || !p) continue;
            const local = t.localParts(now, p.timezone);
            if (!force && local.hour !== 7) continue;
            const weekly = c.report === "weekly";
            if (weekly && !force && new Date(local.day + "T12:00:00Z").getUTCDay() !== 1) continue;
            const day = t.addDays(local.day, -1);
            const digest = db.progress[c.id] && db.progress[c.id]._digest ? db.progress[c.id]._digest.value : null;
            const s = weekly ? t.buildWeekSummary(digest, day) : t.buildSummary(digest, day);
            if (!s.shouldSend) continue;
            const logId = "child:" + c.id + (weekly ? ":w" : "");
            if (db.reportLog.some(x => x.contactId === logId && x.day === day)) continue;
            const msg = t.childReportEmail(s, { childName: c.displayName, appUrl: siteUrl(), privacyUrl: siteUrl() + "privacy.html", weekly });
            deliver(db, parent.email, msg, [{ label: "Open the parent page", url: siteUrl() }]);
            db.reportLog.push({ uid: c.id, contactId: logId, day, status: "sent", at: new Date().toISOString() });
            sent++;
          }
          return { sent };
        });
      },
    };
    return api;
  }

  root.SATPREP_BACKEND = { create, createAdmin, parseEmailLink, ADMIN_STATS, COST_CATEGORIES, choose, isDemo: () => !!choose().demo, firstVisit, minorAccounts, loadPlans, BackendError, SUPABASE_JS, MAX_CONTACTS, PROGRESS_KEYS, progressKeyOk, MOCK_PACKS, MOCK_BANKS, siteUrl, browserTimeZone, canSyncStatus };
})(typeof self !== "undefined" ? self : globalThis);
