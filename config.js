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
  SUPABASE_URL: "https://kurvwistctzlftosjlpo.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1cnZ3aXN0Y3R6bGZ0b3NqbHBvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MTExNjUsImV4cCI6MjExMDM4NzE2NX0.eASYnV_2rQbmn798SdgdIHm1F_J5Mehn9AiUzw2_NLI",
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
  // showing the app only; never with real students. Keep false here; it is
  // switched on only in the demo deploy commit on master.
  DEMO_MODE: true,
};
