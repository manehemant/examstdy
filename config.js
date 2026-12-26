/*
 * Deployment settings for accounts and sync (see supabase/README.md §9).
 *
 * Two profiles, picked by the page's host name:
 *
 *   DEVELOPMENT  http://localhost:<port> only. The development Supabase project.
 *                Open the app at http://localhost:5500 to use it (Supabase only
 *                sends sign-in links back to localhost:5500 / 127.0.0.1:5500 and
 *                the live site).
 *   PRODUCTION   every other host: the live site on Render, and 127.0.0.1 /
 *                file: pages, which the automated test suites use, so they keep
 *                running on the in-browser mock backend.
 *
 * A profile with SUPABASE_URL and SUPABASE_ANON_KEY empty runs the in-browser
 * mock backend: accounts, progress and emails stay in that browser. On a local
 * page that's for development and tests; on a deployed copy it shows the "not
 * set up" screen, or the demo with DEMO_MODE: true. Fill both in to use a real
 * Supabase project. The anon (or "publishable") key is meant to be public; Row
 * Level Security in supabase/migrations is what protects the data. Never put
 * the service_role / secret key here.
 *
 * Going live: fill in PRODUCTION with the production project (not the
 * development one), set DEMO_MODE: false, then run `node tools/csp-connect.js`
 * so render.yaml's Content-Security-Policy allows that project, and commit
 * both files. tools/csp-connect.js reads the PRODUCTION profile.
 */
(function () {
  var PRODUCTION = {
    SUPABASE_URL: "https://oegcdncigoicbfofmocl.supabase.co",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lZ2NkbmNpZ29pY2Jmb2Ztb2NsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4NzM5NzcsImV4cCI6MjExMDQ0OTk3N30.V94fNsmq8TbQLU6eQL4wFjD6RFnFHPGRlSLOGwTe5ZE",
    // Where email links send people back to (sign-in, consent, unsubscribe).
    // Empty: the address the page was loaded from.
    SITE_URL: "",
    // Stripe publishable key (pk_live_... or pk_test_...) for the parent's card
    // check (US consent, see supabase/README.md "Card check"). Public by design.
    // The current flow redirects to Stripe Checkout from the server, so no
    // Stripe script is loaded on our pages and this may stay empty; it is here
    // for a later embedded checkout. The secret key and the webhook secret are
    // Supabase secrets (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET), never here.
    // Google OAuth client ID (Google Cloud, "examstdy" web client) for "Continue
    // with Google" through Google Identity Services (account.js): Google's own
    // button, loaded from accounts.google.com only on the sign-in and sign-up
    // screens, so Google's dialog names examstdy.com instead of the Supabase
    // project. Public by design, like the anon key; the client secret lives in
    // Supabase Auth's Google provider, never here. Empty: the button redirects
    // through Supabase's OAuth flow instead. The site's address must be one of
    // the client's Authorized JavaScript origins.
    GOOGLE_CLIENT_ID: "992537074928-2i678i6q5l9acdau1to6l8n6r97krsou.apps.googleusercontent.com",
    STRIPE_PUBLISHABLE_KEY: "",
    // Razorpay key id (rzp_test_... in test mode, rzp_live_... once the owner
    // goes live) for plans and payments (platform P7, supabase/README.md
    // "Payments (Razorpay)"). Public by design: Razorpay Checkout needs it in
    // the browser. Empty: no payments; checkout.html says so and never loads
    // Razorpay's script, and the free tier's limits stay off (FEATURES.paywall).
    // The key secret and the webhook secret are Supabase secrets
    // (RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET), never here.
    RAZORPAY_KEY_ID: "",
    // true: with no Supabase keys, a deployed copy runs the in-browser mock
    // backend under a "Demo" banner instead of the "not set up" screen. For
    // showing the app only; never with real students. Set false when the
    // production project is filled in above.
    DEMO_MODE: false,
    // Preview mode (core/preview.js): the SHA-256, in hex, of the secret token
    // that ?preview=<token> turns preview on with (every exam without signing
    // in, never counted). Only the hash is here; the token is the owner's.
    PREVIEW_HASH: "31f1eb169c1238854e4a361e6c236503981aa1e7f2736dfea242801930a8837e",
    // Features still behind a flag (core/exam-router.js features()). Each is
    // true or false, or null for its default.
    //   examSwitcher  the Exam section in Settings that changes the exam
    //                 workspace (platform E1.8); default: on only in demo mode
    //   firstVisit    the first-visit flow (platform P2, ops/backlog.md E1.9):
    //                 exam search for visitors who aren't signed in, 10 questions
    //                 to try without an account, sign-up by birth year (parents
    //                 sign up for under-18s and add child profiles), child code
    //                 + PIN sign-in and the parent dashboard; default: on only in
    //                 demo mode. Off: a visitor gets the sign-in screen, as before.
    //                 Real accounts for under-18s in India wait on the lawyer's
    //                 view of "verifiable" parental consent (supabase/README.md).
    //   plans         the Plans page and "Plan and billing" in Settings
    //                 (platform P7, core/plans.js); default: on in demo mode
    //                 and with real accounts. Prices show as "₹—" until the
    //                 owner sets them in supabase/functions/_shared/plans.json.
    //   paywall       the free tier's limits (20 questions a day across the
    //                 exams other than the SAT, 1 mock a month per exam; set in
    //                 plans.json) with upgrade cards; default: on only with
    //                 real accounts and RAZORPAY_KEY_ID set, never in demo mode
    //                 (everything stays unlocked there). Preview it in any copy
    //                 with ?paywall=preview in the address (?paywall=off ends it).
    //   minorAccounts accounts for under-18s: parent sign-up, the parent page,
    //                 child profiles, child code + PIN sign-in and the parental
    //                 consent request (adults-first launch, owner 2026-11-16,
    //                 ops/launch-adults-first.md). false (and the default):
    //                 accounts are for students aged 18 and over; a younger
    //                 student keeps practising without one, with their progress
    //                 on their device only, and an under-18 account made before
    //                 is held read-only (export and delete). true: the family
    //                 and consent flows exactly as before. The server has its own
    //                 switch (app_settings.minor_accounts, supabase/migrations/
    //                 20261118000001_adults_first.sql); turn both on together.
    FEATURES: {
      examSwitcher: null,
      // The exam search stays the start page for visitors (owner, 2026-11-17).
      firstVisit: true,
      // Off in production until the owner sets prices (compliance P7 F15:
      // the public demo doesn't show plans that can't be bought, at "₹—").
      plans: false,
      paywall: null,
      // Parent accounts (the family picker) ON: switch-on release, owner
      // 2026-11-19. The server's app_settings.minor_accounts is turned on by
      // migration 20261130000001_switch_on_minor_accounts.sql; both together.
      minorAccounts: true,
    },
  };

  var DEVELOPMENT = {
    SUPABASE_URL: "https://gdxzhhdagixpdydhqqtz.supabase.co",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkeHpoaGRhZ2l4cGR5ZGhxcXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4NDE5MTYsImV4cCI6MjExMDQxNzkxNn0.LxttaL9ceZA_T3yhDsiGniu6hSnnRdw06aao9XSNSW8",
    SITE_URL: "",
    // The same Google client (http://localhost:5500 must be one of its origins).
    GOOGLE_CLIENT_ID: "992537074928-2i678i6q5l9acdau1to6l8n6r97krsou.apps.googleusercontent.com",
    STRIPE_PUBLISHABLE_KEY: "",
    // Razorpay test key id for the development project (empty: no payments).
    RAZORPAY_KEY_ID: "",
    DEMO_MODE: false,
    // The same preview token as production (core/preview.js).
    PREVIEW_HASH: "31f1eb169c1238854e4a361e6c236503981aa1e7f2736dfea242801930a8837e",
    // Development: the new account flows are on, so they can be tried
    // against the development project.
    FEATURES: {
      examSwitcher: true,
      firstVisit: true,
      // P7: defaults (plans on with the real development project; the paywall
      // waits for RAZORPAY_KEY_ID).
      plans: null,
      paywall: null,
      // Adults first, as in production (the development project's
      // app_settings.minor_accounts is off too).
      minorAccounts: false,
    },
  };

  var host = (self.location && self.location.hostname) || "";
  // 127.0.0.1 and [::1] (the test servers) get PRODUCTION's settings but never
  // the live project: with no Supabase address they run the in-browser mock
  // (backend.js choose()), so no local run can sign up, sync or send email on
  // examstdy-prod. Live end-to-end checks run against https://examstdy.com.
  // No Google client either: Google's script never loads there.
  var testHost = host === "127.0.0.1" || host === "[::1]" || host === "::1";
  self.SATPREP_CONFIG = host === "localhost" ? DEVELOPMENT
    : testHost ? Object.assign({}, PRODUCTION, { SUPABASE_URL: "", SUPABASE_ANON_KEY: "", GOOGLE_CLIENT_ID: "" })
    : PRODUCTION;
})();
