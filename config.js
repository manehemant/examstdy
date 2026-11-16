/*
 * Deployment settings for accounts and sync (see supabase/README.md).
 *
 * Leave SUPABASE_URL and SUPABASE_ANON_KEY empty to run with the in-browser
 * mock backend: accounts, progress and emails then stay in this browser, which
 * is for development and tests only, so it only works on a local page
 * (localhost, 127.0.0.1, file:); a deployed copy with this file empty shows a
 * "not set up" screen instead. Fill both in to use the real Supabase
 * project. The anon (or "publishable") key is meant to be public; Row Level
 * Security in supabase/migrations is what protects the data. Never put the
 * service_role key here.
 */
self.SATPREP_CONFIG = {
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
  // showing the app only; never with real students. Keep false here; it is
  // switched on only in the demo deploy commit on master.
  DEMO_MODE: false,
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
  FEATURES: {
    examSwitcher: null,
    firstVisit: null,
    plans: null,
    paywall: null,
  },
};
