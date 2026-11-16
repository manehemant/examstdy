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
    SUPABASE_URL: "",
    SUPABASE_ANON_KEY: "",
    // Where email links send people back to (sign-in, consent, unsubscribe).
    // Empty: the address the page was loaded from.
    SITE_URL: "",
    // Stripe publishable key (pk_live_... or pk_test_...) for the parent's card
    // check (US consent, see supabase/README.md "Card check"). Public by design.
    // The current flow redirects to Stripe Checkout from the server, so no
    // Stripe script is loaded on our pages and this may stay empty; it is here
    // for a later embedded checkout. The secret key and the webhook secret are
    // Supabase secrets (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET), never here.
    STRIPE_PUBLISHABLE_KEY: "",
    // true: with no Supabase keys, a deployed copy runs the in-browser mock
    // backend under a "Demo" banner instead of the "not set up" screen. For
    // showing the app only; never with real students. Set false when the
    // production project is filled in above.
    DEMO_MODE: true,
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
    FEATURES: {
      examSwitcher: null,
      firstVisit: null,
    },
  };

  var DEVELOPMENT = {
    SUPABASE_URL: "https://gdxzhhdagixpdydhqqtz.supabase.co",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkeHpoaGRhZ2l4cGR5ZGhxcXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4NDE5MTYsImV4cCI6MjExMDQxNzkxNn0.LxttaL9ceZA_T3yhDsiGniu6hSnnRdw06aao9XSNSW8",
    SITE_URL: "",
    STRIPE_PUBLISHABLE_KEY: "",
    DEMO_MODE: false,
    // Development: the new account flows are on, so they can be tried
    // against the development project.
    FEATURES: {
      examSwitcher: true,
      firstVisit: true,
    },
  };

  var host = (self.location && self.location.hostname) || "";
  self.SATPREP_CONFIG = host === "localhost" ? DEVELOPMENT : PRODUCTION;
})();
