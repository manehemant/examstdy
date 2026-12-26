/*
 * Accounts on the page: the sign-in gate, sign-up and consent screens, the
 * Account part of Settings, sign-out, data export and account deletion, and
 * (mock backend only) the mock inbox. Runs before the app: the app's scripts
 * (index.html, script[data-app-src]) are loaded only after someone is signed
 * in and their saved progress has been merged into this device (sync.js), so
 * script.js starts with it exactly as it would from localStorage alone.
 *
 * Offline: the last signed-in account is remembered on the device
 * ("satprep:account"); when the backend can't be reached and the saved session
 * belongs to that account, the app starts offline with it and syncs later.
 *
 * Consent, for accounts made before the family picker (20261125000001; no
 * new ones: under-18s no longer get accounts of their own): a student who may
 * be under their country's consent age could use the app at once, but their progress
 * stays on this device (no sync, no reports) until a parent confirms through
 * the emailed link (a card check for US students, email plus elsewhere; see
 * confirm.html). Their parent becomes their first report contact and can't be
 * removed here, and the student's report switch doesn't stop the parent's
 * reports; other adults are requests the parent approves, and only if the
 * parent allowed sharing on a card check (supabase/functions/_shared/contacts-core.js).
 * The age screen is neutral: the sign-up form never changes with the birth
 * year, and only after it is submitted (and locked) does the student learn
 * that a parent must agree (the "consent" panel asks for the parent's email).
 *
 * A deleted account (a parent withdrew consent, or another device deleted it)
 * is noticed on the next load: its progress on this device is cleared, not set
 * aside (forgetDeletedAccount).
 *
 * First-visit flow (platform P2, ops/backlog.md E1.9; FEATURES.firstVisit,
 * on by default only in a demo deployment): a visitor with no account and no
 * progress on this device doesn't get the sign-in screen first. The app's
 * scripts load as a guest (startGuest: SATPREP_GUEST is set, body[data-guest],
 * and the sync write guard drops every progress-key write, so nothing of
 * theirs lands in localStorage's progress keys and nothing can leak into
 * another account's data on a shared computer); the exam search shows
 * (core/workspace.js) and each exam's overview, pattern and syllabus, with a
 * sign-up card where its practice would be: sign up first (owner, 2026-11-21,
 * "just like Khan Academy"): no question is shown without a signed-in
 * account (core/runner.js signedOut; the 10-question trial of before is gone,
 * its answers in satprep:guest still move into the account; a question
 * link's one question is answered without one, core/qlink.js; an exam with a
 * landing gets its five, core/landing.js). "Sign up" is ONE step (landing
 * release, 2026-11-29; owner: "Make it one step. You don't ask these
 * questions before someone signs up."): Google above where Google allows it
 * (not in in-app browsers, core/inapp.js: "Open in Chrome" instead), or an
 * email and password, then one button. No birth year, no country, no grade,
 * before sign-up or after it: age is parked until May 2027, and an account
 * without a birth year is a normal account (practice, explanations, sync,
 * the sign-in intent), open in every country. The minor rules stay only for
 * accounts that already hold an under-18 birth year (held, showHold) and for
 * the family accounts made before (parent sign-up, the picker). A browser
 * that remembers an account but is signed out gets the same signed-out exam
 * page on an exam's path or a question link, its progress set aside first
 * (startGuest returning), with "Sign in to see why"; at the root, the home
 * page the same way (2026-12-09).
 * wherever they are. Signing in from guest mode reloads the page, so the account
 * starts cleanly; the guest's answers and chosen exam then move into a
 * student's or child's account (never a parent's: they wait on the device
 * for the child who signs in here). A parent account never loads the app: it
 * gets the parent dashboard (#parentMain, parent.js). With the flag off,
 * everything is as before: a visitor gets the sign-in screen.
 *
 * Signing out: progress already on the server is removed from the device
 * (it comes back on the next sign-in), so the next person on a shared
 * computer starts clean. Progress that isn't on the server yet (offline, or
 * waiting for consent) is set aside under that account's own key
 * ("satprep:stash:<id>") and put back only when the same account signs in
 * here again. Theme and pane layout stay (sync.KEEP_ON_SIGN_OUT).
 *
 * Adults first (FEATURES.minorAccounts off, the default; owner 2026-11-16,
 * ops/launch-adults-first.md): students under 18 have no account of their
 * own (consent.js isUnder18). Everything above about parents,
 * child profiles and consent requests applies only with the flag on.
 *   - An under-18 birth year (the age panel, the sign-up form, finishing a
 *     Google or email-link sign-up) never makes an account: the "adult-only"
 *     panel says so kindly (since sign up first there is no practising
 *     without one). A sign-in started with Google or an email link is
 *     deleted first. No parent, no email, no plans.
 *   - (Until sign up first, 2026-11-21: keep practising as a device-only
 *     guest, startDeviceGuest; it no longer starts. The app ran
 *     for them as for a student, with every practice set and mock, no
 *     question cap and no plan offers, but there is no account and no sync
 *     engine: progress is written to this browser only, under the owner tag
 *     DEVICE_OWNER, and never leaves it. An account that later signs in here
 *     sets that progress aside ("satprep:stash:~device") instead of taking it,
 *     so it never reaches our servers; it comes back when the device guest
 *     does. "satprep:device-guest" brings them back on their next visit.
 *   - Parent sign-up, the parent page, child code + PIN sign-in and the
 *     consent request are hidden ([data-minor-only]) and refused (the panels
 *     can't be opened; the backend and the server refuse the calls too).
 *   - Signing in to an under-18 account, a child profile or a parent account
 *     made before shows the "hold" panel: read only, with the data export,
 *     deletion and (not for a parent) practising without an account.
 *
 * Preview mode (core/preview.js, owner 2026-11-21): with EXAMSTDY_PREVIEW()
 * on, boot() never calls the backend: the app starts as for practising
 * without an account (startDeviceGuest(true)), under the owner tag
 * PREVIEW_OWNER instead of DEVICE_OWNER, with no "device-guest" flag and the
 * guest's free answers and exam left alone. Opening the sign-in, sign-up or
 * age panel ends preview and reloads to that panel (leavePreview); a page
 * that starts with preview off puts preview's progress aside
 * ("satprep:stash:~preview") so it never reaches an account.
 *
 * Sign-in intent (core/intent.js, owner-approved 2026-11-21): every sign-in
 * or sign-up button ([data-guest-act]) saves what the visitor was doing (the
 * button's data-intent, else the exam on show, else nothing), as does
 * leavePreview; the "check your email" panel ties a copy to that address;
 * enterApp takes it once and applies it (applyIntent): an exam opens and
 * becomes the active exam, a request goes to core/workspace.js
 * (SATPREP_AFTER_AUTH), and so does a question link's question (its exam
 * opens and becomes active, core/qlink.js shows the question answered). With no intent, an account whose only SAT "choice"
 * is the old silent default (no SAT answers or tests) gets the picker, once
 * per account on this device (checkSatDefault).
 */
(function () {
  "use strict";

  const B = self.SATPREP_BACKEND;
  const C = self.CONSENT;
  const S = self.SYNC;
  const BRAND = self.SATPREP_BRAND || { name: "The app", apply() {} };
  BRAND.apply(document); // before any panel shows (brand.js also does it on DOMContentLoaded)
  const backend = B.create();
  // "Continue with Google" shows only when the Supabase project has the Google
  // provider on (GET /auth/v1/settings, external.google), so the button never
  // leads to Supabase's "provider is not enabled" page (live, 2026-11-17).
  // Hidden until the answer comes; the mock backend keeps it (tests use it).
  // It appears by itself once Google is set up in Supabase Auth. With
  // GOOGLE_CLIENT_ID set (config.js), Google's own button takes its place on
  // the sign-in and sign-up panels (Google Identity Services, see gisMount).
  let googleOn = false;
  // Same for "Continue with Facebook" (external.facebook): the way in inside the Facebook and
  // Instagram apps' own browsers, where Google refuses. Shown only when the provider is on.
  let facebookOn = false;
  (function googleButtons() {
    if (backend.isMock) return;
    const ready = document.readyState === "loading" ? new Promise((r) => document.addEventListener("DOMContentLoaded", r, { once: true })) : Promise.resolve();
    ready.then(() => googleUi());
    const c = self.SATPREP_CONFIG || {};
    if (backend.kind !== "supabase" || !c.SUPABASE_URL) return;
    // Preview mode (core/preview.js) asks nothing of Supabase.
    const PV = self.EXAMSTDY_PREVIEW;
    Promise.resolve(PV && PV.ready).then(() => ((() => { try { return !!(PV && PV()); } catch (_) { return false; } })() ? { ok: false } : fetch(String(c.SUPABASE_URL).replace(/\/+$/, "") + "/auth/v1/settings", { headers: { apikey: c.SUPABASE_ANON_KEY } })))
      .then((r) => (r.ok ? r.json() : null))
      .then((st) => ready.then(() => {
        googleOn = !!(st && st.external && st.external.google);
        facebookOn = !!(st && st.external && st.external.facebook);
        googleUi();
        // A sign-in or sign-up panel already open gets Google's button now.
        const open = authScreen && !authScreen.hidden && panels.find((p) => !p.hidden);
        if (open) gisMount(open.dataset.panel);
      }))
      .catch(() => {});
  })();
  self.SATPREP_ACCOUNT = { backend };

  const authScreen = document.getElementById("authScreen");
  const appMain = document.getElementById("appMain");
  const parentMain = document.getElementById("parentMain");
  const FAM = self.FAMILY_CORE;
  const firstVisitOn = () => !!(B.firstVisit && B.firstVisit());
  // Adults first (see the top): accounts for under-18s only with the flag on.
  const minorOn = () => !!(B.minorAccounts && B.minorAccounts());
  // The parent's family account is for India (the parent sign-up form checks it).
  const PARENT_COUNTRY = "IN";
  // Panels of the parked family flows (and the student-consent panels, kept
  // for accounts made before).
  const MINOR_PANELS = new Set(["parent-needed", "parent-signup", "picker", "pin-reset", "pin-reset-link", "consent", "consent-sent"]);
  // The owner tag of a device-only guest's progress (see the top).
  const DEVICE_OWNER = "~device";
  // Preview mode's (core/preview.js; see the top): the one place account.js asks it.
  const PREVIEW_OWNER = "~preview";
  const previewOn = () => { try { return !!(self.EXAMSTDY_PREVIEW && self.EXAMSTDY_PREVIEW()); } catch (_) { return false; } };
  // The panels that lead to an account: opened in preview, they end it first.
  const PREVIEW_EXIT_PANELS = new Set(["signin", "signup", "age"]);
  const PREVIEW_PANEL_KEY = "examstdy.preview-panel"; // sessionStorage: the panel to show after leaving
  const panels = [...authScreen.querySelectorAll("[data-panel]")];
  const panel = (name) => authScreen.querySelector(`[data-panel="${name}"]`);

  // ── Device storage for account bits (memory only for the test autologin) ──
  const mem = new Map();
  const device = backend.ephemeral
    ? { get: (k) => (mem.has(k) ? mem.get(k) : null), set: (k, v) => mem.set(k, v), remove: (k) => mem.delete(k) }
    : {
        get: (k) => { try { return localStorage.getItem("satprep:" + k); } catch (_) { return null; } },
        set: (k, v) => { try { localStorage.setItem("satprep:" + k, v); } catch (_) {} },
        remove: (k) => { try { localStorage.removeItem("satprep:" + k); } catch (_) {} },
      };
  const readJson = (k) => { try { return JSON.parse(device.get(k) || "null"); } catch (_) { return null; } };

  let user = null;          // the signed-in account (backend.currentUser shape)
  let engine = null;        // sync engine for that account
  let appBooted = false;
  let offlineStart = false; // started from the remembered account, without the server
  let checkEmailFor = "";   // address the "check your email" panel is about
  let parentEmailGiven = ""; // typed on this device at sign-up / finish setting up
  let consentPoll = null;
  let entered = false;      // this tab has opened the app for `user`
  let locked = false;       // another tab changed the account: this tab stopped
  let guestBooted = false;  // the app runs for a visitor without an account (P2)
  let parentBooted = false; // the parent dashboard is on show (P4)
  let ageStep = null;       // { birthYear, country } given on the sign-up form (P2; the "age" panel's before 2026-11-27)
  let deviceGuest = false;  // the app runs for an under-18 without an account, on this device only (adults first)
  let localOwner = DEVICE_OWNER; // that progress's owner tag: PREVIEW_OWNER in preview mode
  let afterPreview = null;  // the panel asked for when preview ended (leavePreview), shown once

  // Held read-only with minor accounts off (see the top): a parent account, a
  // child profile, or an account whose birth year may be under 18.
  const held = (u) => !!u && !minorOn() && (u.role === "parent" || u.role === "child" ||
    (!!u.profile && Number.isInteger(u.profile.birthYear) && C.isUnder18(u.profile.birthYear)));
  const canSync = () => !!user && B.canSyncStatus(user.profile.consentStatus) && !held(user);
  // Plans and payments (P7, core/plans.js): who is signed in (role, birth year).
  self.SATPREP_ACCOUNT.user = () => user;
  // Tests read the messages the page shows for each error code.
  self.SATPREP_ACCOUNT.errorText = (e) => errorText(e);
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

  // ── Whose progress is in localStorage ──
  // "owner" names the account the sat-prep-* keys belong to: set when an
  // account opens the app, SIGNED_OUT when it signs out (anything written
  // after that is a stale tab's and belongs to no one), absent on a device
  // from before accounts (its progress goes to the first account that signs
  // in). Every tab of the browser shares it, so a tab notices at once when
  // another tab has put a different account (or none) on the device.
  const SIGNED_OUT = "-";
  const ownerTag = () => device.get("owner");
  const ownsData = () => !!user && !locked && ownerTag() === user.id;
  // Sync's write guard: this tab's sat-prep-* writes only while the data is
  // its account's. A refused write locks the tab (see lockTab).
  function guardWrites() {
    S.setWriteGuard(() => {
      if (ownsData()) return true;
      if (!signingOut) lockTab();
      return false;
    });
  }

  // ── Panels ──

  let loadingTimer = null;
  function showPanel(name, { focus = true } = {}) {
    // The birth-year step is part of the sign-up form now (a link or test asking for "age" gets it).
    if (name === "age") name = "signup";
    if (previewOn() && PREVIEW_EXIT_PANELS.has(name)) return leavePreview(name);
    clearTimeout(loadingTimer);
    // The ad's question drawn ahead of the page (core/precard.js) stays through the spinner; any
    // real screen (sign-in, a notice) is the page's answer instead, so the card goes.
    if (self.PRECARD && self.PRECARD.state()) {
      if (name === "loading") return;
      self.PRECARD.finish();
    }
    for (const p of panels) p.hidden = p.dataset.panel !== name;
    authScreen.hidden = false;
    appMain.hidden = true;
    if (parentMain) parentMain.hidden = true;
    document.body.dataset.screen = "auth";
    // A guest (P2) can always go back to the exams; the first-visit links show with the flag.
    const back = authScreen.querySelector("[data-act=guest-back]");
    if (back) back.hidden = !(guestBooted || deviceGuest) || name === "loading";
    for (const el of authScreen.querySelectorAll("[data-first-visit-only]")) el.hidden = !firstVisitOn();
    // The parked family links (child code sign-in) show only with minor accounts on.
    for (const el of authScreen.querySelectorAll("[data-minor-only]")) el.hidden = !minorOn() || (el.hasAttribute("data-first-visit-only") && !firstVisitOn());
    const p = panel(name);
    const err = p.querySelector("[data-error]");
    if (err) err.hidden = true;
    const saved = p.querySelector("[data-saved]");
    if (saved) saved.hidden = true;
    window.scrollTo(0, 0);
    inAppUi(name);
    googleUi(); // (the mock backend never gets its first call from the settings answer)
    gisMount(name);
    // The sign-up screen showed (a bare count, once per page load: track.js).
    if (name === "signup") trackOnce("signup_opened");
    if (name === "check-email") watchEmailConfirm(); else stopEmailWatch();
    if (focus) {
      // Desktop: straight into the first field. Touch: the heading, so no keyboard pops up.
      const field = [...p.querySelectorAll("input, select")].find(el => el.getClientRects().length > 0 && !el.disabled);
      const coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      const target = field && !coarse ? field : p.querySelector(".auth-title");
      if (target) setTimeout(() => target.focus({ preventScroll: true }), 0);
    }
  }
  function hideAuth() {
    clearTimeout(loadingTimer);
    authScreen.hidden = true;
    appMain.hidden = false;
    if (document.body.dataset.screen === "auth") delete document.body.dataset.screen;
  }

  function showError(name, msg) {
    const el = panel(name).querySelector("[data-error]");
    el.textContent = msg;
    el.hidden = false;
  }
  function showSaved(name, msg) {
    const el = panel(name).querySelector("[data-saved]");
    el.textContent = msg;
    el.hidden = false;
  }

  // ── "Continue with Google" through Google Identity Services (GIS) ──
  // Google's own button, so Google's dialog names our site (examstdy.com), not
  // the Supabase project. Only with the Supabase backend, Google on in the
  // project (googleButtons above) and config.js GOOGLE_CLIENT_ID set; Google's
  // script (accounts.google.com/gsi/client) is loaded only when the sign-in
  // panel shows, or the sign-up panel's consent box is ticked, never on the exam search or in the app. Each time one
  // of them shows, GIS is set up again with a fresh nonce (Google puts its
  // SHA-256 in the ID token; Supabase checks it against the raw one) and the
  // button is drawn in that panel. A popup, no One Tap (no prompt()). The ID
  // token goes to Supabase (backend.signInWithIdToken); then the page reloads,
  // so boot() takes the new session as it does after the OAuth redirect (the
  // new account opens at once: one-step sign-up, no birth year asked). If
  // the script can't load (blocked, offline) or GIS fails, our own button
  // stays: the OAuth redirect through Supabase, as before.
  const GIS_SRC = "https://accounts.google.com/gsi/client";
  const GIS_PANELS = new Set(["signin", "signup"]);
  const GIS_LOAD_MS = 10000;
  let gisLoad = null;    // Promise of google.accounts.id, or null if it can't load
  let gisFailed = false; // fall back to our own button for the rest of this page
  let gisNonce = "";     // the raw nonce of the last initialize()
  let gisMountSeq = 0;

  const gisClientId = () => String((self.SATPREP_CONFIG || {}).GOOGLE_CLIENT_ID || "").trim();
  // A visitor this device knows is under 18 (practising without an account,
  // an under-18 birth year entered in this tab, or a child who signed in
  // here with their code, KNOWN_MINOR_KEY) never gets Google's script:
  // nothing from accounts.google.com loads for a known minor (compliance,
  // 2026-11-17), even after the child signs out. Our own button stays;
  // Google is reached only if they click it.
  const KNOWN_MINOR_KEY = "known-minor";
  // Compliance C3 (2026-11-20): an under-18 birth year entered on this device
  // sets satprep:minor-seen = "1" (no year, no country). It only switches
  // tracking off on this browser (no Google script here, no full visit events;
  // track.js reads it too); it never blocks the age step or a sign-up. An
  // adult account signing in here clears it (adultSignedIn).
  const MINOR_SEEN_KEY = "minor-seen";
  function adultSignedIn(u) {
    const adult = !!u && !u.childMode && (u.role === "parent" || (u.role !== "child" && !!u.profile && Number.isInteger(u.profile.birthYear) && !C.isUnder18(u.profile.birthYear)));
    if (adult) device.remove(MINOR_SEEN_KEY);
  }
  const knownMinor = () => device.get("device-guest") === "1" || device.get(KNOWN_MINOR_KEY) === "1" || device.get(MINOR_SEEN_KEY) === "1" ||
    !!(ageStep && C.isUnder18(ageStep.birthYear));
  // The visit counts (track.js) send nothing for a known minor: the above,
  // practising without an account in this tab, or an under-18 or child
  // account signed in (held with minor accounts off).
  self.SATPREP_ACCOUNT.minorHere = () => knownMinor() || deviceGuest ||
    (!!user && (user.role === "child" || (!!user.profile && Number.isInteger(user.profile.birthYear) && C.isUnder18(user.profile.birthYear))));
  // Until an adult is known in this tab, the visit counts are bare counts only
  // (no session id, no time on site, no funnel beyond the first steps): an
  // adult account signed in, or an adult birth year entered at sign-up (the
  // age step, the sign-up form, finishing a Google or email-link sign-up).
  let adultEntered = false;
  self.SATPREP_ACCOUNT.adultHere = () => !self.SATPREP_ACCOUNT.minorHere() && (adultEntered ||
    (!!ageStep && Number.isInteger(ageStep.birthYear) && !C.isUnder18(ageStep.birthYear)) ||
    (!!user && user.role !== "child" && !!user.profile && Number.isInteger(user.profile.birthYear) && !C.isUnder18(user.profile.birthYear)));
  // A team account signed in (staff, on the admin's team list, or an
  // @examstdy.com address): track.js tags its full events as our own, like the
  // admin page's own-browser flag. The address is enough for @examstdy.com;
  // otherwise the server says (my_is_team(), asked once per account).
  let teamOf = { id: null, team: false };
  self.SATPREP_ACCOUNT.teamHere = () => {
    if (!user) return false;
    if (/@examstdy\.com$/i.test(user.email || "")) return true;
    if (teamOf.id !== user.id) {
      teamOf = { id: user.id, team: false };
      const id = user.id;
      if (backend.myIsTeam) backend.myIsTeam().then((t) => { if (teamOf.id === id) teamOf.team = t === true; }, () => {});
    }
    return teamOf.team;
  };
  // One visit-count event (track.js; it checks the rules above again). value:
  // how the sign-in or sign-up went (1 email and password, 2 Google or an
  // email link).
  const track = (type, opts) => { try { if (self.TRACK) self.TRACK.event(type, opts); } catch (_) {} };
  // At most once per page load (bare counts) or tab (full events) for each type and value:
  // signup_opened, signup_submitted, signup_created, signup_error.
  const trackOnce = (type, opts) => { try { if (self.TRACK) self.TRACK.once(type, opts); } catch (_) {} };
  // Who may ask to be emailed when a requested exam is ready (the exam
  // builder, core/workspace.js): only a signed-in adult whose account may sync
  // (not held: no parent, child or under-18 account) on a device that doesn't
  // know of an under-18 (knownMinor). "minor": nothing about email at all;
  // "held": a signed-in account that can't be emailed; "guest": not signed in.
  self.SATPREP_ACCOUNT.examRequester = () => {
    if (deviceGuest || knownMinor()) return { kind: "minor" };
    if (!user) return { kind: "guest" };
    const p = user.profile || {};
    // An account without a birth year is a normal one (one-step sign-up); an under-18 year stays held.
    if (!canSync() || (user.role && user.role !== "student") || (Number.isInteger(p.birthYear) && C.isUnder18(p.birthYear)) || !user.email) return { kind: "held" };
    return { kind: "adult", email: C.maskEmail(user.email) };
  };
  // ── In-app browsers (core/inapp.js; release 2026-11-27) ──
  // Facebook's, Instagram's, Messenger's and other apps' own browsers (and
  // Android WebViews): Google refuses its sign-in there (disallowed_useragent),
  // so no Google button shows in them, ours or Google's, and Google's script
  // never loads. Instead a small helper: "Use Google? Open in Chrome" (Android:
  // an intent:// link to this same address, ?q= and the ad tags kept) or, on
  // an iPhone, tap ••• then "Open in external browser". Email stays the way in.
  const inApp = () => { try { return !!(self.INAPP && self.INAPP.here().inApp); } catch (_) { return false; } };
  function inAppUi(name) {
    const p = panel(name);
    const help = p && p.querySelector("[data-inapp-help]");
    if (!help) return;
    const on = inApp();
    help.hidden = !on;
    // CSS puts Facebook first in an in-app browser (styles.css .auth-social).
    if (on) p.dataset.inapp = ""; else delete p.dataset.inapp;
    if (!on) return;
    for (const g of p.querySelectorAll('[data-act="google"], [data-gis]')) g.hidden = true;
    const os = self.INAPP.here().os;
    const a = help.querySelector("[data-inapp-android]");
    const link = os === "android" ? self.INAPP.chromeUrl(location.href) : null;
    a.hidden = !link;
    if (link) a.href = link;
    help.querySelector("[data-inapp-ios]").hidden = os !== "ios";
    help.querySelector("[data-inapp-other]").hidden = os === "ios" || !!link;
    // (The "or" line follows the social buttons on show: googleUi.)
  }

  const gisWanted = () => googleOn && backend.kind === "supabase" && !!gisClientId() && !gisFailed &&
    !knownMinor() && !inApp() && !!(self.crypto && crypto.subtle && crypto.getRandomValues);

  // The sign-up screen's consent box (one line: parent or guardian, Terms, Privacy notice). Google's
  // own button is Google's iframe, so the box can't stop a press on it: on the sign-up panel our
  // button (which checks the box) stands in until the box is ticked, then Google's takes its place.
  const signupConsentGiven = () => { const c = panel("signup").elements.agree; return !!(c && c.checked); };

  // Shows Google's button or ours, and Facebook's, on every panel that has them, and the "or" line
  // under them only while one of them is on show. In an in-app browser no Google button (ours or
  // Google's: Google refuses it there; the panel's helper says how to get to Chrome) and Facebook
  // leads. The mock backend keeps both buttons (tests use them).
  function googleUi() {
    const inA = inApp();
    const gis = !inA && !backend.isMock && gisWanted();
    document.querySelectorAll('#authScreen [data-act="google"]').forEach((b) => {
      const box = b.parentNode.querySelector("[data-gis]");
      const gisHere = gis && (!b.closest('[data-panel="signup"]') || signupConsentGiven());
      b.hidden = inA || (!backend.isMock && (!googleOn || gisHere));
      if (box) box.hidden = !gisHere;
    });
    document.querySelectorAll('#authScreen [data-act="facebook"]').forEach((b) => { b.hidden = !(backend.isMock || facebookOn); });
    document.querySelectorAll("#authScreen .auth-social").forEach((box) => {
      const or = box.nextElementSibling;
      if (!or || !or.classList.contains("auth-or")) return;
      or.hidden = ![...box.querySelectorAll('[data-act="google"], [data-act="facebook"], [data-gis]')].some((b) => !b.hidden);
    });
  }
  function gisFail() {
    gisFailed = true;
    googleUi();
  }
  function loadGis() {
    if (gisLoad) return gisLoad;
    gisLoad = new Promise((res) => {
      const api = () => (self.google && google.accounts && google.accounts.id) || null;
      if (api()) { res(api()); return; }
      const s = document.createElement("script");
      s.src = GIS_SRC;
      s.async = true;
      const t = setTimeout(() => res(null), GIS_LOAD_MS);
      s.onload = () => { clearTimeout(t); res(api()); };
      s.onerror = () => { clearTimeout(t); res(null); };
      document.head.appendChild(s);
    });
    return gisLoad;
  }
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  async function freshNonce() {
    const raw = hex(crypto.getRandomValues(new Uint8Array(32)));
    return { raw, hashed: hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw))) };
  }
  // Draws Google's button in a sign-in or sign-up panel (name), if it should be there.
  async function gisMount(name) {
    if (!GIS_PANELS.has(name) || !gisWanted()) return;
    // Sign-up: nothing from accounts.google.com loads until the parent has ticked the consent box
    // (the change handler below calls this again then); our own button stands in meanwhile.
    if (name === "signup" && !signupConsentGiven()) return;
    const p = panel(name);
    const ours = p && p.querySelector('[data-act="google"]');
    if (!ours) return;
    let box = p.querySelector("[data-gis]");
    if (!box) {
      box = document.createElement("div");
      box.className = "gis-btn";
      box.dataset.gis = "";
      ours.before(box);
    }
    googleUi();
    const seq = ++gisMountSeq;
    try {
      const id = await loadGis();
      if (!id) throw new Error("gis-unavailable");
      const nonce = await freshNonce();
      // Another panel showed meanwhile: that one's mount draws the button.
      if (seq !== gisMountSeq || p.hidden || authScreen.hidden) return;
      id.initialize({
        client_id: gisClientId(), callback: gisCallback, nonce: nonce.hashed,
        ux_mode: "popup", use_fedcm_for_button: true, auto_select: false, cancel_on_tap_outside: true, context: "signin",
      });
      gisNonce = nonce.raw;
      gisDraw(id, box);
    } catch (_) {
      gisFail();
    }
  }
  // The button, as wide as the panel's own buttons (Google allows 200 to 400
  // px); drawn again when that width changes (a phone turned, a window resized).
  let gisDrawn = null;
  function gisDraw(id, box) {
    const width = Math.max(200, Math.min(400, Math.round(box.getBoundingClientRect().width || 320)));
    box.textContent = "";
    id.renderButton(box, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "rectangular", width });
    gisDrawn = { id, box, width };
  }
  let gisResizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(gisResizeTimer);
    gisResizeTimer = setTimeout(() => {
      const d = gisDrawn;
      if (!d || gisFailed || !d.box.isConnected || d.box.closest("[hidden]") || authScreen.hidden) return;
      const w = Math.max(200, Math.min(400, Math.round(d.box.getBoundingClientRect().width)));
      if (w !== d.width) { try { gisDraw(d.id, d.box); } catch (_) { gisFail(); } }
    }, 200);
  });
  // Google's answer: its ID token, signed in with the raw nonce of this setup.
  async function gisCallback(response) {
    const open = panels.find((p) => !p.hidden);
    const name = open && GIS_PANELS.has(open.dataset.panel) ? open.dataset.panel : "signin";
    const nonce = gisNonce;
    if (!response || !response.credential || !nonce) { showError(name, "Google sign-in didn't finish. Please try again."); return; }
    // Belt and braces: Google's button only shows once the box is ticked (googleUi).
    if (name === "signup" && !consentOk(name)) return;
    googleStarted(name);
    try {
      await busy(panel(name), () => backend.signInWithIdToken({ token: response.credential, nonce }));
      track(name === "signup" ? "signup_started" : "sign_in", { value: 2 });
    } catch (e) {
      const code = e && e.code;
      showError(name, code === "network" || code === "rate-limited" || code === "adults-only" || code === "region-closed"
        ? errorText(e) : "Google sign-in didn't work. Please try again, or use your email.");
      // A nonce is good for one try: set GIS up again with a new one.
      gisMount(name);
      return;
    }
    showPanel("loading", { focus: false });
    location.reload();
  }

  // Tests (mock backend only): Google's answer as GIS would deliver it, so the
  // sign-up checks before signInWithIdToken (compliance F1) can be exercised.
  if (backend.isMock) self.SATPREP_ACCOUNT.testGisCredential = (credential) => { gisNonce = "test-nonce"; return gisCallback({ credential }); };

  function errorText(e) {
    const code = e && e.code;
    if (code === "network") return "You're offline or the server can't be reached. Check your connection and try again.";
    if (code === "invalid-credentials") return "That email and password don't match. Try again, or use “Email me a sign-in link”.";
    if (code === "email-not-confirmed") return "Confirm your email first: open the link we sent you.";
    if (code === "weak-password") return "Use a password of at least 8 characters.";
    if (code === "rate-limited") return "Too many tries for now. Wait a few minutes and try again.";
    if (code === "plan-cancel-failed") return "We couldn't cancel your plan; try again or contact us.";
    // The server couldn't send an email (the account function's "email-failed"; E2E B1).
    if (code === "email-failed") return "We couldn't send the email just now. Try again later.";
    if (code === "busy") return "That's still being processed. Check again in a moment.";
    // Adults first (see the top).
    if (code === "adults-only") return "Students under 18 join through a parent or guardian's account.";
    if (code === "region-closed") return `${BRAND.name} accounts are open to students in India for now. We'll open other countries soon.`;
    if (code === "feature-off") return "Parent and child accounts aren't available at the moment.";
    if (code === "consent-required") return "This is available once a parent has confirmed your account.";
    if (code === "sharing-off") return e.message && e.message !== "sharing-off" ? e.message : "Your parent didn't allow sharing your progress with tutors or teachers, so only they get reports.";
    if (code === "locked") return "Too many tries, so this profile is locked" + (e.minutes ? " for " + e.minutes + (e.minutes === 1 ? " minute" : " minutes") : " for now") + ". Your parent or guardian can set a new PIN, which unlocks it.";
    if (code === "invalid" && e.message && e.message !== "invalid") return e.message.replace(/\.?$/, ".");
    return "Something went wrong. Please try again.";
  }

  // Disables a form's buttons while a request runs.
  async function busy(el, fn) {
    const buttons = [...el.querySelectorAll("button")];
    buttons.forEach(b => { b.dataset.wasDisabled = b.disabled ? "1" : ""; b.disabled = true; });
    el.setAttribute("aria-busy", "true");
    try { return await fn(); } finally {
      buttons.forEach(b => { b.disabled = b.dataset.wasDisabled === "1"; });
      el.removeAttribute("aria-busy");
    }
  }

  function notice({ icon = "", title, text, primary, onPrimary, secondary, onSecondary }) {
    const p = panel("notice");
    p.querySelector("[data-notice-icon]").textContent = icon;
    p.querySelector("[data-notice-title]").textContent = title;
    p.querySelector("[data-notice-text]").textContent = text || "";
    const b1 = p.querySelector("[data-notice-primary]");
    b1.textContent = primary || "Continue";
    b1.onclick = onPrimary || (() => resolve());
    const b2 = p.querySelector("[data-notice-secondary]");
    b2.hidden = !secondary;
    b2.textContent = secondary || "";
    b2.onclick = onSecondary || null;
    showPanel("notice");
  }

  // ── Birth year, country, grade and parent email fields ──

  // One-step sign-up (landing release, 2026-11-29; owner: "Make it one step. You
  // don't ask these questions before someone signs up."): no birth year, country
  // or grade on the sign-up screen, and none asked later (age is parked until May
  // 2027). The parent sign-up form keeps its own fields ([data-country-select]).
  const countryList = C.countryOptions(navigator.language);
  const COUNTRY_DEFAULT = countryList.some(c => c.code === "IN") ? "IN" : C.guessCountry(navigator.languages || [navigator.language], B.browserTimeZone());
  for (const co of authScreen.querySelectorAll("[data-country-select]")) {
    co.add(new Option("Choose…", ""));
    for (const c of countryList) co.add(new Option(c.name, c.code));
    co.value = COUNTRY_DEFAULT;
  }
  // A typed birth year (the parent sign-up form): four digits only.
  authScreen.addEventListener("input", (e) => {
    const t = e.target;
    if (t && t.name === "birthYear" && t.tagName === "INPUT") { const v = t.value.replace(/\D+/g, "").slice(0, 4); if (v !== t.value) t.value = v; }
  });
  const yearOf = (el) => (/^\d{4}$/.test(String(el.value).trim()) ? parseInt(el.value, 10) : NaN);

  function countryName(code) {
    const c = countryList.find(x => x.code === code);
    return c ? c.name : code;
  }

  // The age screen's device lock of before ("age-entry") is removed from this browser on load.
  device.remove("age-entry");

  // Adults first: an under-18 birth year never reaches sign-up (see the top).
  // Sign up first (2026-11-21): practice needs an account, so an under-18 who
  // can't have one can't practise yet; the message says so kindly and asks
  // for nothing. started: a Google or email-link sign-in was begun (and has
  // been deleted). young: an under-13 in India (flag on): from 13 a parent
  // can add them. kept: practised here without an account before; that
  // progress stays on this device.
  // Sign-ups are in India only (owner, 2026-11-21), so this panel is for
  // India: an under-13 (young), or 13 to 17 while family accounts are off.
  // No adults-only framing anywhere (owner).
  const ADULT_ONLY_SUB = () => `We can't open an account of their own for students under 18 yet. We haven't kept your birth year.`;
  const YOUNG_SUB = () => `Students under 13 can't practise on ${BRAND.name} yet. From 13, a parent or guardian in India can add you to their own account. We haven't kept your birth year.`;
  const KEPT_SUB = () => `Practice on ${BRAND.name} now needs an account.`;
  // A former device guest may sign up (an adult or a parent on this browser now), so its title doesn't say no.
  const ADULT_ONLY_TITLE = "We can't set up an account for you yet", KEPT_TITLE = "Practice now needs an account";
  function showAdultOnly({ started = false, young = false, kept = false } = {}) {
    const p = panel("adult-only");
    p.querySelector("[data-adult-only-started]").hidden = !started;
    // kept: the remove button and a way to sign up (an adult or a parent on this browser now), only for a former device guest.
    for (const el of p.querySelectorAll("[data-adult-only-kept]")) el.hidden = !kept;
    const title = p.querySelector("[data-adult-only-title]");
    if (title) title.textContent = kept ? KEPT_TITLE : ADULT_ONLY_TITLE;
    const sub = p.querySelector(".auth-sub");
    if (sub) sub.textContent = kept ? KEPT_SUB() : young ? YOUNG_SUB() : ADULT_ONLY_SUB();
    showPanel("adult-only");
  }

  // ── Forms ──

  authScreen.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      let to = go.dataset.go;
      // Sign-in intent (core/intent.js): a panel that shows before the app (no
      // exam on show: the former device guest's, a remembered browser's sign-in
      // screen) saves what the address asks for when its "Create an account" or
      // "Sign in" is pressed, unless this tab saved an intent already: the
      // exam, and a question link's question (tester B2, 2026-11-27).
      if ((to === "signup" || to === "signin") && INTENT && !INTENT.peek()) saveAddressIntent();
      // Adults first: the parked family and consent panels don't open.
      if (MINOR_PANELS.has(to) && !minorOn()) { if (user && held(user)) showHold(user); else showPanel("signin"); return; }
      if (to === "parent-signup") prefillParentSignup();
      if (to === "signin") panel("signin").querySelector("[data-note]").textContent = SIGNIN_NOTE;
      // Carry the typed email between sign-in, sign-up and reset.
      const from = go.closest("[data-panel]");
      const email = from && from.querySelector("[name=email]") ? from.querySelector("[name=email]").value : "";
      const target = panel(to);
      if (email && target.querySelector("[name=email]") && !target.querySelector("[name=email]").value) target.querySelector("[name=email]").value = email;
      if (to === "consent") prefillConsent();
      showPanel(to);
      return;
    }
    const act = e.target.closest("[data-act]");
    if (act) actions[act.dataset.act] && actions[act.dataset.act](act);
  });

  // Google and Facebook, one handler: the sign-up screen's consent box must be ticked first; then
  // the OAuth redirect (Supabase), which brings the parent back to this address and question.
  async function social(provider, btn) {
    const from = btn.closest("[data-panel]").dataset.panel;
    if (from === "signup" && !consentOk(from)) return;
    googleStarted(from);
    if (backend.isMock) {
      const email = panel(from).querySelector("[name=email]");
      mockProvider = provider;
      panel("google-mock").querySelector("[data-mock-provider]").textContent = provider === "facebook" ? "Facebook (mock)" : "Google (mock)";
      panel("google-mock").elements.email.value = email ? email.value : "";
      showPanel("google-mock");
      return;
    }
    track(from === "signup" ? "signup_started" : "sign_in", { value: 2 });
    try { await busy(panel(from), () => (provider === "facebook" ? backend.signInWithFacebook() : backend.signInWithGoogle())); } catch (e) { showError(from, errorText(e)); }
  }
  let mockProvider = "google";

  const actions = {
    google: (btn) => social("google", btn),
    facebook: (btn) => social("facebook", btn),
    magic: async () => {
      const f = panel("signin");
      const email = f.elements.email.value.trim();
      if (!C.isEmail(email)) { showError("signin", "Enter your email first, then tap “Email me a sign-in link”."); return; }
      try {
        await busy(f, () => backend.signInWithMagicLink({ email }));
        checkEmail(email, `We sent a sign-in link to ${email}. Open it on this device to sign in. If you're new, you'll set up your account next.`, false);
      } catch (e) { showError("signin", errorText(e)); }
    },
    // From "Who's practising?" (a child may be at the keyboard) signing out needs the parent PIN.
    signout: async () => {
      if (pickerOf && !panel("picker").hidden) {
        const ok = await askParentPin("Signing out of this family's account needs your parent PIN.");
        if (!ok) return;
      }
      return signOut();
    },
    // Back from the sign-in screens to the exams (guest mode, P2).
    "guest-back": () => { if (guestBooted || deviceGuest) hideAuth(); },
    // The hold on an existing account (see the top).
    "hold-export": () => exportData(panel("hold").querySelector("[data-error]")).then(() => showSaved("hold", "Your data is downloading as a file.")),
    "hold-delete": () => openDelete(),
    "pin-forgot": () => openPinReset(),
    "pin-reset-back": () => (pickerOf ? showPicker(pickerOf.u, pickerOf.kids) : (user && user.childMode ? hideAuth() : resolve())),
    "pin-reset-email": async () => {
      const p = panel("pin-reset");
      try {
        await busy(p, () => backend.parentPinResetEmail());
        const par = parentOf() || {};
        showSaved("pin-reset", "We sent a link to " + (par.email ? C.maskEmail(par.email) : "your email") + ". It works once, for 30 minutes.");
      } catch (err) { showError("pin-reset", err.code === "rate-limited" ? "We've sent a few links already. Check your email, or wait an hour." : errorText(err)); }
    },
    // From the former device guest's panel: the exams as a visitor (overviews,
    // patterns, syllabi and the sign-up cards; no question). Visitor mode
    // writes no progress key, so the device's kept practice stays as it is.
    "kept-browse": () => (guestBooted ? hideAuth() : startGuest()),
    // A former device guest's progress (practised without an account before
    // sign up first), removed from this browser on the adult-only panel
    // (compliance F3): their progress keys if this browser's data is theirs,
    // its set-aside copy, the note and the working lists. The browser stays
    // known as an under-18's for the visit counts (satprep:minor-seen).
    "device-remove": () => {
      if (!window.confirm("Remove the practice saved on this device without an account? This can't be undone.")) return;
      if (ownerTag() === DEVICE_OWNER) { clearProgress(); device.remove("owner"); }
      device.remove("stash:" + DEVICE_OWNER);
      device.remove("device-guest");
      device.set(MINOR_SEEN_KEY, "1");
      forgetPersonLists();
      location.replace(location.pathname + keptTags());
    },
    enter: () => user && enterApp(user),
    "practice-now": () => user && enterApp(user),
    "resend-consent": async () => {
      const email = user && user.consent ? user.consent.parentEmail : "";
      if (!email) { prefillConsent(); showPanel("consent"); return; }
      try {
        await busy(panel("consent-sent"), () => backend.requestConsent(email));
        await refreshUser();
        showConsentSent("We sent it again.");
      } catch (e) { showError("consent-sent", errorText(e)); }
    },
    "confirmed-elsewhere": () => confirmedElsewhere(),
    "resend-verify": async () => {
      try {
        await busy(panel("check-email"), () => backend.resendVerification(checkEmailFor));
        showSaved("check-email", "Sent again. It can take a minute to arrive.");
      } catch (e) { showError("check-email", errorText(e)); }
    },
  };

  function checkEmail(email, text, canResend) {
    checkEmailFor = email;
    if (self.EXAMSTDY_INTENT) self.EXAMSTDY_INTENT.forEmail(email);
    const p = panel("check-email");
    p.querySelector("[data-check-text]").textContent = text;
    p.querySelector("[data-act=resend-verify]").hidden = !canResend;
    showPanel("check-email");
  }

  // ── "Check your email": noticing the confirmation (release 2026-11-27) ──
  // The link may open in another tab of this browser (a computer) or in
  // another browser altogether (a phone opens it in its default browser, not
  // the Facebook or Instagram app's own). Another tab's sign-in reaches this
  // one through the saved session (a storage event, and a look every few
  // seconds while this panel shows): this tab then signs in too, its own
  // intent opening the question or exam. Another browser's never can, so the
  // panel has "Confirmed in another browser? Tap here to continue": it looks
  // again, and if this browser has no session, it shows sign-in with the
  // email filled in (this tab's intent still waits for it).
  const EMAIL_WATCH_MS = 3000;
  let emailWatch = null;
  const sessionHere = () => { try { return !!(backend.storedUserId && backend.storedUserId()); } catch (_) { return false; } };
  function onStoredSession() {
    if (panel("check-email").hidden || authScreen.hidden || !sessionHere()) return;
    stopEmailWatch();
    resolve();
  }
  function watchEmailConfirm() {
    stopEmailWatch();
    emailWatch = setInterval(onStoredSession, EMAIL_WATCH_MS);
    window.addEventListener("storage", onStoredSession);
  }
  function stopEmailWatch() {
    if (emailWatch) clearInterval(emailWatch);
    emailWatch = null;
    window.removeEventListener("storage", onStoredSession);
  }
  async function confirmedElsewhere() {
    const p = panel("check-email");
    if (sessionHere()) { stopEmailWatch(); await busy(p, () => resolve()); return; }
    let u = null;
    try { u = await busy(p, () => backend.currentUser()); } catch (_) { u = null; }
    if (u) { stopEmailWatch(); await resolve(); return; }
    const f = panel("signin");
    f.querySelector("[data-note]").textContent = "Email confirmed? Sign in here with your password to continue where you were.";
    if (checkEmailFor) f.elements.email.value = checkEmailFor;
    f.elements.password.value = "";
    showPanel("signin");
  }

  panel("signin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const email = f.elements.email.value.trim(), password = f.elements.password.value;
    if (!C.isEmail(email)) { showError("signin", "Enter your email."); return; }
    if (!password) { showError("signin", "Enter your password, or use “Email me a sign-in link”."); return; }
    try {
      await busy(f, () => backend.signInWithPassword({ email, password }));
      f.elements.password.value = "";
      await resolve();
      track("sign_in", { value: 1 });
    } catch (err) {
      if (err.code === "email-not-confirmed") checkEmail(email, `Confirm your email to finish signing up: open the link we sent to ${email}.`, true);
      else showError("signin", errorText(err));
    }
  });

  // ── First-visit flow (P2): birth year first, then the student's own sign-up
  // (18 or over) or a parent's (under it), and the child's code + PIN sign-in ──

  // A sign-up for an email that already has an account (Supabase Auth's own
  // answer, backend signUpAnswer): no second account is made; the sign-in
  // form, with the email filled in, says so and offers "Forgot password?".
  const SIGNIN_NOTE = "Sign in to pick up where you left off.";
  function showExistingAccount(email) {
    const p = panel("signin");
    p.querySelector("[data-note]").textContent = "You already have an account with this email. Sign in, or choose \u201cForgot password?\u201d to set a new password.";
    p.elements.email.value = email;
    p.elements.password.value = "";
    showPanel("signin");
  }

  // The consent notice for children (templates.js familyConsentNotice), shown
  // on the parent's sign-up; the parent page (parent.js) shows it again for
  // each child added.
  let templatesLoad = null;
  function loadTemplates() {
    if (!templatesLoad) templatesLoad = import(new URL("supabase/functions/_shared/templates.js?v=11", document.baseURI).href).catch((err) => { templatesLoad = null; throw err; });
    return templatesLoad;
  }
  function renderFamilyNotice(box, country) {
    if (!box) return Promise.resolve();
    return loadTemplates().then((t) => {
      const items = t.familyConsentNotice({ countryName: country ? countryName(country) : "", consentAge: country ? C.consentAge(country) : null, privacyUrl: new URL("privacy.html", document.baseURI).href });
      box.innerHTML = "";
      for (const n of items) {
        const p = document.createElement("p");
        p.className = "auth-notice-item";
        const b = document.createElement("b");
        b.textContent = n.title + ". ";
        p.append(b, n.text);
        box.appendChild(p);
      }
    }).catch(() => { box.textContent = "The notice couldn't load. Check your connection; the privacy notice has the same information."; });
  }
  self.SATPREP_ACCOUNT.renderFamilyNotice = renderFamilyNotice;
  // Only the country carries over (compliance P2 F8): the parent's own birth
  // year is never prefilled, and nothing records that a child's entry came first.
  function prefillParentSignup() {
    const f = panel("parent-signup");
    if (ageStep && C.isCountry(ageStep.country)) f.elements.country.value = ageStep.country;
    for (const v of f.querySelectorAll("[data-notice-version]")) v.textContent = C.CONSENT_NOTICE_VERSION;
    renderFamilyNotice(f.querySelector("[data-family-notice-body]"), f.elements.country.value);
  }
  panel("parent-signup").addEventListener("change", (e) => {
    if (e.target.name === "country") renderFamilyNotice(panel("parent-signup").querySelector("[data-family-notice-body]"), e.target.value);
  });

  panel("parent-signup").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const email = f.elements.email.value.trim().toLowerCase(), password = f.elements.password.value;
    const birthYear = yearOf(f.elements.birthYear), country = f.elements.country.value;
    if (!C.isEmail(email)) { showError("parent-signup", "Enter a valid email."); return; }
    if (password.length < 8) { showError("parent-signup", "Use a password of at least 8 characters."); return; }
    if (!C.isBirthYear(birthYear)) { showError("parent-signup", "Enter the year you were born (4 digits)."); return; }
    if (!C.isCountry(country)) { showError("parent-signup", "Choose your country."); return; }
    if (C.isUnder18(birthYear)) { showError("parent-signup", `A parent or guardian signing up must be 18 or older (born in ${new Date().getFullYear() - 19} or earlier).`); return; }
    if (country !== PARENT_COUNTRY) { showError("parent-signup", "Parent accounts are for parents and guardians in India for now."); return; }
    if (!f.elements.agree.checked) { showError("parent-signup", "Tick the box to confirm you're the parent or guardian and have read the notice."); return; }
    // India only: a device whose time zone isn't India's is flagged once (not refused).
    const tz = B.browserTimeZone();
    if (tz && !/^Asia\/(Kolkata|Calcutta)$/.test(tz) && f.dataset.tzWarned !== "1") {
      f.dataset.tzWarned = "1";
      showError("parent-signup", "This device's time zone isn't India's. Parent accounts are for families living in India. If you live in India, press Create parent account again.");
      return;
    }
    try {
      const res = await busy(f, () => backend.signUpParent({ email, password, birthYear, country }));
      f.elements.password.value = "";
      if (res.alreadyRegistered) return showExistingAccount(email);
      if (res.needsVerification) checkEmail(email, `We sent a link to ${email}. Open it to confirm your email; then you can add your children.`, true);
      else await resolve();
    } catch (err) { showError("parent-signup", errorText(err)); }
  });

  // The one sign-up screen (see the top): Google (where Google allows it) or an
  // email and password, then one button. No birth year, no country, no grade.
  // The consent line's box (index.html: Terms and Privacy notice, as the parent or guardian). Not
  // ticked: nothing is sent, the box is pointed at, and the error says what to do.
  function consentOk(name) {
    const box = panel(name).elements.agree;
    if (!box || box.checked) return true;
    trackOnce("signup_error", { value: 4 });
    showError(name, "Tick the box to agree to the Terms and the Privacy notice.");
    try { box.focus(); } catch (_) {}
    return false;
  }
  // Ticking it brings Google's own button (googleUi); the error about it goes.
  panel("signup").addEventListener("change", (e) => {
    if (!e.target || e.target.name !== "agree") return;
    if (e.target.checked) { const er = panel("signup").querySelector("[data-error]"); if (er) er.hidden = true; }
    googleUi();
    if (e.target.checked) gisMount("signup"); // Google's script loads only now
  });

  panel("signup").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    // A press of the button, once per page load (a bare count, track.js).
    trackOnce("signup_submitted");
    if (!consentOk("signup")) return;
    // How it ended, as bare counts too (the landing funnel, once per page load each): signup_created
    // (value 1: email), or signup_error (1: the form's own check, 2: the server refused or failed,
    // 3: the email already has an account, 4: the consent box not ticked).
    const email = f.elements.email.value.trim().toLowerCase(), password = f.elements.password.value;
    if (!C.isEmail(email)) { trackOnce("signup_error", { value: 1 }); showError("signup", "Enter a valid email."); return; }
    if (password.length < 8) { trackOnce("signup_error", { value: 1 }); showError("signup", "Use a password of at least 8 characters."); return; }
    track("signup_started", { value: 1 });
    try {
      const res = await busy(f, () => backend.signUp({ email, password }));
      f.elements.password.value = "";
      if (res.alreadyRegistered) { trackOnce("signup_error", { value: 3 }); return showExistingAccount(email); }
      track("signup_completed", { value: 1 });
      trackOnce("signup_created", { value: 1 });
      // No confirmation gate (owner, 2026-12-12): the project's "Confirm email" is off, so the parent
      // has a session at once and resolve() opens the question they were on (the saved intent).
      if (!res.needsVerification) { await resolve(); return; }
      // Auth still answered with no session ("Confirm email" is on): say so plainly. The account is made;
      // the link opens it, here or in another browser (the panel's button), and can be sent again.
      checkEmail(email, `Your account is made. One last step: open the link we sent to ${email}, then you're in. No email? Look in Spam, or tap “Send it again”.`, true);
    } catch (err) { trackOnce("signup_error", { value: 2 }); showError("signup", errorText(err)); }
  });

  // A Google sign-in begun on this tab (our button, or Google's own): which
  // panel it came from, for the first time the account opens (route): a new
  // account's ad tags (M0, recordAcquisition; the server keeps them only on a
  // profile made in the last hour with none yet) and, from sign-up, the count.
  const GOOGLE_KEY = "examstdy.google-start"; // (Facebook's too)
  const SOCIAL = { google: 2, facebook: 3 };
  function googleStarted(from) {
    try { sessionStorage.setItem(GOOGLE_KEY, from === "signup" ? "signup" : "signin"); } catch (_) {}
  }
  function googleFinished(u) {
    let from = null;
    try { from = sessionStorage.getItem(GOOGLE_KEY); sessionStorage.removeItem(GOOGLE_KEY); } catch (_) { from = null; }
    if (!from || !u || !SOCIAL[u.provider] || u.role === "child" || u.role === "parent") return;
    // signup_created / signup_completed value: 2 Google, 3 Facebook (1 is email).
    if (from === "signup") { track("signup_completed", { value: SOCIAL[u.provider] }); trackOnce("signup_created", { value: SOCIAL[u.provider] }); }
    backend.recordAcquisition().catch(() => {});
  }

  panel("consent").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const email = f.elements.parentEmail.value.trim().toLowerCase();
    if (!C.isEmail(email)) { showError("consent", "Enter your parent or guardian's email."); return; }
    if (user && email === user.email.toLowerCase()) { showError("consent", "Use your parent's email, not your own."); return; }
    try {
      await busy(f, () => backend.requestConsent(email));
      await refreshUser();
      if (appBooted) { hideAuth(); renderAccount(); toast("✉️", "Email sent", "We emailed " + C.maskEmail(email) + "."); }
      else showConsentSent();
    } catch (err) { showError("consent", errorText(err)); }
  });

  panel("forgot").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const email = f.elements.email.value.trim();
    if (!C.isEmail(email)) { showError("forgot", "Enter your email."); return; }
    try {
      await busy(f, () => backend.requestPasswordReset(email));
      showSaved("forgot", `If there's an account for ${email}, a reset link is on its way.`);
    } catch (err) { showError("forgot", errorText(err)); }
  });

  panel("reset").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const pw = f.elements.password.value, pw2 = f.elements.password2.value;
    if (pw.length < 8) { showError("reset", "Use a password of at least 8 characters."); return; }
    if (pw !== pw2) { showError("reset", "The two passwords don't match."); return; }
    try {
      await busy(f, () => backend.updatePassword(pw));
      f.reset();
      await resolve();
    } catch (err) { showError("reset", errorText(err)); }
  });

  panel("google-mock").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    try {
      const email = f.elements.email.value.trim();
      await busy(f, () => (mockProvider === "facebook" ? backend.signInWithFacebook({ email }) : backend.signInWithGoogle({ email })));
      await resolve();
    } catch (err) { showError("google-mock", errorText(err)); }
  });

  function prefillConsent() {
    const f = panel("consent");
    const why = f.querySelector("[data-consent-why]");
    const country = user && user.profile.country;
    why.textContent = country
      ? `In ${countryName(country)}, students under ${C.consentAge(country)} need a parent or guardian to agree before we save their progress online. We'll email them a link to confirm.`
      : "A parent or guardian needs to agree before we save your progress online. We'll email them a link to confirm.";
    if (!f.elements.parentEmail.value) f.elements.parentEmail.value = (user && ((user.consent && user.consent.parentEmail) || user.parentEmailHint)) || parentEmailGiven || "";
  }

  function showConsentSent(extra) {
    const p = panel("consent-sent");
    const to = user && user.consent ? C.maskEmail(user.consent.parentEmail) : "your parent";
    p.querySelector("[data-consent-sent]").textContent = `We sent a link to ${to}. When they confirm, your progress starts saving to your account.` + (extra ? " " + extra : "");
    showPanel("consent-sent");
  }

  // The grade chosen at sign-up, for the app's own profile (applyGrade).

  // ── Who is signed in, and where they go next ──

  async function refreshUser() {
    const u = await backend.currentUser();
    if (u) { user = u; cacheAccount(u); }
    return u;
  }

  // How long a start waits for the auth server before opening from the
  // remembered account (supabase-js retries an expired token's refresh for
  // about 26 s when the network is down).
  const AUTH_WAIT_MS = 3000;

  async function resolve() {
    let u = null, err = null;
    const cached = readJson("account");
    const sid = backend.storedUserId ? backend.storedUserId() : null;
    const canOffline = !!(cached && cached.id && sid === cached.id);
    let lookup = null;
    try {
      if (canOffline && typeof navigator !== "undefined" && navigator.onLine === false) throw new B.BackendError("network", "offline");
      lookup = backend.currentUser();
      u = await (canOffline
        ? Promise.race([lookup, new Promise((_, rej) => setTimeout(() => rej(new B.BackendError("network", "slow")), AUTH_WAIT_MS))])
        : lookup);
    } catch (e) { err = e; }
    if (u) return route(u);
    if (err && err.code === "account-deleted") return forgetDeletedAccount(err.userId);
    if (err && err.code === "network") {
      if (canOffline) {
        // Open now; when the server answers after all, a session that turns
        // out to be revoked still ends at the sign-in screen.
        if (lookup) lookup.then((late) => {
          if (!user || user.id !== cached.id || !offlineStart || locked) return;
          if (!late) { if (engine) engine.stop(); resolve(); return; }
          if (late.id !== user.id) return;
          user = late;
          offlineStart = false;
          cacheAccount(late);
          if (appBooted) { renderAccount(); if (engine) engine.syncNow(); }
        }, (e) => {
          // Opened offline, but the account turns out to be deleted.
          if (!e || e.code !== "account-deleted" || !user || user.id !== cached.id || locked) return;
          signingOut = true; // the app's writes stop without locking the tab
          forgetDeletedAccount(e.userId);
        });
        // A parent's page shows their children's progress from the server: nothing to open offline.
        if (cached.role === "parent") return notice({ icon: "📡", title: "You're offline", text: "Connect to the internet to see your children's progress.", primary: "Try again", onPrimary: () => resolve() });
        // Adults first: a held account (see the top) doesn't open, offline either.
        if (held(cached)) return notice({ icon: "📡", title: "You're offline", text: "Connect to the internet to see this account.", primary: "Try again", onPrimary: () => resolve() });
        return enterApp(cached, { offline: true });
      }
      return notice({
        icon: "📡", title: "You're offline",
        text: `Connect to the internet to sign in. After that, ${BRAND.name} works offline on this device.`,
        primary: "Try again", onPrimary: () => resolve(),
      });
    }
    if (err) {
      return notice({ icon: "⚠️", title: `Couldn't reach ${BRAND.name}`, text: errorText(err), primary: "Try again", onPrimary: () => resolve() });
    }
    if (appBooted && user) {
      // Signed out while the app was open (expired, or signed out elsewhere).
      panel("signin").querySelector("[data-note]").textContent = "You were signed out. Sign in again to keep your progress syncing.";
      if (user.email) panel("signin").elements.email.value = user.email;
    }
    // First-visit flow (P2): a new visitor on a device with nobody's progress
    // gets the exam search and free questions first.
    if (guestBooted || deviceGuest) return showPanel("signin");
    // Left preview mode from a sign-in or sign-up button (leavePreview): that panel.
    if (!appBooted && !parentBooted && PREVIEW_EXIT_PANELS.has(afterPreview)) { const name = afterPreview; afterPreview = null; return showPanel(name); }
    // An under-18 who practised here without an account (before sign up first):
    // the same kind message; their progress stays on this device, untouched.
    if (!appBooted && !parentBooted && device.get("device-guest") === "1" && !readJson("account")) return showAdultOnly({ kept: true });
    if (!appBooted && !parentBooted && firstVisitOn() && deviceIsFresh()) return startGuest();
    // A browser that remembers an account but is signed out (a former user's ad
    // click): on an exam's page or a question link, the signed-out exam page
    // too (core/landing.js), reading "Sign in to see why", never this device's
    // progress: it is set aside first (forVisitor). At the site's root, the
    // home page the same way (tester M2, 2026-12-09: the root opens the
    // scholarship home, Marathi first, with Sign in on it, not the sign-in
    // screen). Progress that can't be set aside (no owner tag) keeps the
    // sign-in screen below, as before.
    if (!appBooted && !parentBooted && firstVisitOn() && forVisitor()) return startGuest({ returning: true });
    // A device whose only progress is SAT's from before accounts, at the site's root: the home
    // page, as for a new visitor (owner, 2026-12-08: the root opens the scholarship platform
    // even with old SAT history). Visitor mode shows none of it (a visitor never gets SAT's own
    // workspace, and SAT is paused) and writes nothing, so it stays as it is for whoever signs in
    // here (their first sign-in uploads it, as before). Anything else keeps the sign-in screen.
    if (!appBooted && !parentBooted && firstVisitOn() && !onExamPage() && onlyOldSatProgress()) return startGuest();
    showPanel("signin");
  }
  // No account remembered, no owner tag, and every progress key is one of SAT's own (sat-prep-*).
  function onlyOldSatProgress() {
    if (readJson("account") || ownerTag()) return false;
    const keys = S.progressKeys(localStorage, true).filter(k => k !== "xp.pf.reports");
    return keys.length > 0 && keys.every(k => /^sat-prep-/.test(k));
  }

  // The address is an exam's own path (/upsc-pre/, /neet/...) or a question link.
  function onExamPage() {
    const seg = location.pathname.split("/").filter(Boolean)[0] || "";
    if (seg && seg !== "index.html" && /^[a-z0-9][a-z0-9-]{1,19}$/.test(seg)) return true;
    try { return new URLSearchParams(location.search).has("q"); } catch (_) { return false; }
  }
  // Makes the device show nothing of anyone's progress to a visitor, if that
  // can be done without losing any: progress of the remembered account (the
  // owner tag) is set aside under its id (restoreStash puts it back when it
  // signs in here again); anything written after a sign-out is no one's and
  // is cleared (as enterApp does). Progress from before accounts (no owner
  // tag) or of practising without an account keeps the sign-in screen: false.
  function forVisitor() {
    const owner = ownerTag();
    const cached = readJson("account");
    if (owner === SIGNED_OUT) { clearProgress(); forgetPersonLists(); return true; }
    if (owner && cached && owner === cached.id) return putAside(owner);
    if (!owner) return S.progressKeys(localStorage, true).filter(k => k !== "xp.pf.reports").length === 0;
    return false;
  }
  // A sign-in or sign-up link pressed where no exam is on show: the exam in the
  // address, and a question link's question (core/intent.js).
  function saveAddressIntent() {
    const seg = location.pathname.split("/").filter(Boolean)[0] || "";
    if (!seg || seg === "index.html" || !/^[a-z0-9][a-z0-9-]{1,19}$/.test(seg)) return;
    let q = null;
    try { q = new URLSearchParams(location.search).get("q"); } catch (_) { q = null; }
    if (q && INTENT.Q_RE.test(q)) INTENT.save({ kind: "question", exam: seg, q, choice: null });
    else INTENT.save({ kind: "exam", id: seg });
  }

  // Nobody's progress is on this device: no remembered account, no owner
  // (or one who signed out), and no progress keys beyond the theme and layout.
  // Anything else (an account from before, a device from before accounts with
  // SAT progress) keeps the sign-in screen, so no one's data shows to a guest.
  function deviceIsFresh() {
    if (readJson("account")) return false;
    const owner = ownerTag();
    if (owner && owner !== SIGNED_OUT) return false;
    // A guest's own "Report a problem" queue doesn't make the device someone's.
    return S.progressKeys(localStorage, true).filter(k => k !== "xp.pf.reports").length === 0;
  }

  // The app for a visitor without an account (P2): every progress-key write
  // is dropped (they have no account to keep it for), the free questions keep
  // their answers in satprep:guest, and the "Sign up" / "Sign in" buttons on
  // the exam pages come here.
  async function startGuest({ returning = false } = {}) {
    guestBooted = true;
    self.SATPREP_GUEST = {
      // A browser that remembers an account (resolve): "Sign in to see why" on the landing.
      returning,
      // The one sign-up screen; an under-18 year entered before doesn't stick (owner, 2026-11-19): forget() emptied it.
      signUp: () => showPanel("signup"),
      signIn: () => showPanel("signin"),
    };
    document.body.dataset.guest = "1";
    for (const el of document.querySelectorAll("[data-guest-only]")) el.hidden = false;
    // Only the "Report a problem" queue (xp.pf.reports, device only, nothing
    // about who sent it) may be written: a guest can report a question too.
    S.setWriteGuard((k) => k === "xp.pf.reports");
    hideAuth();
    try {
      await loadAppScripts();
    } catch (e) {
      notice({ icon: "📡", title: `Couldn't load ${BRAND.name}`, text: "Check your connection and try again.", primary: "Reload", onPrimary: () => location.reload() });
    }
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest && e.target.closest("[data-guest-act]");
    if (!g || !self.SATPREP_GUEST) return;
    const act = { signup: "signUp", signin: "signIn" }[g.dataset.guestAct];
    if (act) { saveIntent(g); self.SATPREP_GUEST[act](); }
  });

  // ── Practising without an account (adults first; removed by sign up first) ──
  // Until 2026-11-21 an under-18 who couldn't have an account practised here
  // as a device-only guest (progress under the owner tag DEVICE_OWNER, never
  // synced). Sign up first ends that: nobody practises without an account, so
  // this only shows the adult-only message. Progress such a guest left on this
  // device stays as it is (an account signing in here sets it aside, as before).
  // Preview mode (core/preview.js; see the top) still runs the app on this
  // device without an account, under PREVIEW_OWNER: nothing of it is synced,
  // the write guard keeps its progress keys only while the owner tag is
  // PREVIEW_OWNER.
  async function startDeviceGuest(preview) {
    if (!preview) return showAdultOnly({ kept: device.get("device-guest") === "1" });
    // From the visitor mode (its write guard drops progress) or another screen
    // with the app's scripts loaded: start again, in preview.
    if (guestBooted || appBooted || parentBooted || deviceGuest) { location.replace(location.pathname + location.hash); return; }
    deviceGuest = true;
    localOwner = PREVIEW_OWNER;
    user = null;
    const owner = ownerTag();
    if (owner === SIGNED_OUT) clearProgress();                    // left by a stale tab: no one's
    else if (owner && owner !== localOwner) putAside(owner);      // an account's (or a former device guest's): kept for it
    restoreStash(localOwner);
    device.set("owner", localOwner);
    S.setWriteGuard(() => {
      if (!locked && ownerTag() === localOwner) return true;
      deviceGuestLost();
      return false;
    });
    self.SATPREP_DEVICE_GUEST = { signIn: () => showPanel("signin"), preview: true };
    document.body.dataset.deviceGuest = "1";
    hideAuth();
    try {
      await loadAppScripts();
    } catch (e) {
      notice({ icon: "📡", title: `Couldn't load ${BRAND.name}`, text: "Check your connection and try again.", primary: "Reload", onPrimary: () => location.reload() });
    }
  }
  // Preview mode (see the top): a panel that leads to an account ends preview
  // first; the page reloads without it and opens that panel (resolve).
  function leavePreview(name) {
    try { self.EXAMSTDY_PREVIEW.exit(); } catch (_) {}
    try { sessionStorage.setItem(PREVIEW_PANEL_KEY, name); } catch (_) {}
    for (const d of document.querySelectorAll("dialog[open]")) { try { d.close(); } catch (_) {} }
    saveIntent(null);
    locked = true; // the page's last writes before it reloads are dropped
    location.replace(location.pathname);
  }
  // ── Sign-in intent (core/intent.js; see the top) ──
  const INTENT = self.EXAMSTDY_INTENT || null;
  // What a sign-in or sign-up button (or leaving preview) was for: the
  // button's data-intent, else a question link's question on show (core/qlink.js:
  // the header's buttons too), else the exam on show, else none (the home page).
  function saveIntent(btn) {
    if (!INTENT) return;
    let x = null;
    try { x = btn && btn.dataset.intent ? JSON.parse(btn.dataset.intent) : null; } catch (_) { x = null; }
    if (!x && btn) { try { x = (self.QLINK && self.QLINK.intent()) || (self.LANDING && self.LANDING.intent()) || null; } catch (_) { x = null; } }
    if (!x) {
      let id = null;
      try { id = self.WORKSPACE && self.WORKSPACE.current(); } catch (_) {}
      if (id) x = { kind: "exam", id };
    }
    if (x) INTENT.save(x); else INTENT.clear();
  }
  // The exam's own address: SAT and GRE live at the root (core/exam-router.js NO_PATH).
  const examPath = (id) => (id === "sat" || id === "gre" ? "/" : "/" + id + "/");
  // Applies the intent taken at sign-in, before the app's scripts load.
  function applyIntent(intent) {
    self.SATPREP_AFTER_AUTH = null;
    if (!intent || !self.STORAGE_KEYS) return;
    const K = self.STORAGE_KEYS;
    if (intent.kind === "exam" || intent.kind === "question") {
      // A question link's question (core/qlink.js): its exam, as an exam intent, then the question.
      const id = intent.kind === "question" ? intent.exam : intent.id;
      try { K.writeActiveExam(localStorage, id); K.addMyExam(localStorage, id); } catch (_) { return; }
      try { localStorage.removeItem("satprep:guest-exam"); } catch (_) {}
      const want = examPath(id);
      const seg = location.pathname.split("/").filter(Boolean)[0] || "";
      if ((want === "/" && seg && seg !== "index.html") || (want !== "/" && seg !== id)) {
        try { history.replaceState(history.state, "", want + location.search + location.hash); } catch (_) {}
      }
      if (intent.mode === "mock" || intent.kind === "question") self.SATPREP_AFTER_AUTH = intent;
      return;
    }
    if (intent.kind === "request") {
      // No enrolment: the exam a guest may have opened before isn't taken either.
      try { localStorage.removeItem("satprep:guest-exam"); } catch (_) {}
      if (location.pathname !== "/") { try { history.replaceState(history.state, "", "/" + location.search + location.hash); } catch (_) {} }
      self.SATPREP_AFTER_AUTH = intent;
    }
  }
  // An account whose active exam is SAT only from the old silent default (no
  // SAT answers, tests or mocks) gets the picker, once per account on this
  // device; one with SAT activity keeps SAT. Not for the test autologin.
  const SAT_ACTIVITY = ["sat-prep-history", "sat-prep-scores", "sat-prep-mistakes", "sat-prep-seen", "sat-prep-tests", "sat-prep-fulltest"];
  function checkSatDefault(u) {
    self.SATPREP_NO_SAT_DEFAULT = false;
    if (backend.autologin || !self.STORAGE_KEYS || device.get("sat-default-checked:" + u.id) === "1") return;
    device.set("sat-default-checked:" + u.id, "1");
    const K = self.STORAGE_KEYS;
    const active = K.readActiveExam(localStorage);
    if (active && active !== "sat") return;
    const used = SAT_ACTIVITY.some((k) => {
      const v = readLocal(k);
      return v != null && (Array.isArray(v) ? v.length > 0 : typeof v === "object" ? Object.keys(v).length > 0 : true);
    });
    if (used) return;
    if (active === "sat") {
      try {
        const enrol = readLocal(K.ACTIVE_EXAM ? K.ACTIVE_EXAM.key : "xp.pf.enrol") || {};
        delete enrol.activeExam;
        localStorage.setItem(K.ACTIVE_EXAM ? K.ACTIVE_EXAM.key : "xp.pf.enrol", JSON.stringify(enrol));
      } catch (_) {}
    }
    self.SATPREP_NO_SAT_DEFAULT = true;
  }
  // Someone signed in to an account in another tab (the owner tag changed):
  // this tab stops writing at once and asks for a reload.
  function deviceGuestLost() {
    if (locked) return;
    locked = true;
    document.body.dataset.locked = "1";
    for (const d of document.querySelectorAll("dialog[open]")) { try { d.close(); } catch (_) {} }
    notice({
      icon: "🔒", title: "Signed in in another tab",
      text: `Someone signed in to ${BRAND.name} in another tab, so this tab has stopped saving. Reload to continue.`,
      primary: "Reload", onPrimary: () => location.replace(location.pathname),
    });
  }

  // ── An account on hold (adults first; see the top) ──
  function showHold(u) {
    user = u;
    const parent = u.role === "parent";
    const p = panel("hold");
    p.querySelector("[data-hold-why]").textContent = parent
      ? "Parent and child accounts are switched off for now, so this account is on hold and nothing new is saved to it. You can download your data or delete the account, which also deletes your children's profiles and progress."
      : "This account is on hold because of your age, and nothing new is saved to it. You can download your data or delete the account.";
    showPanel("hold");
  }

  // M0: the address's utm_ tags, and nothing else of its query (the other
  // parameters are one-time: ?deleted=1, mock links, test switches), as a
  // query for a restart after signing in, so a sign-up that began on one of
  // our links still has them when the birth year is given (backend.js reads
  // them there and checks the opt-outs).
  function keptTags() {
    try {
      const q = new URLSearchParams(location.search), out = new URLSearchParams();
      for (const [k, v] of q) if (/^utm_[a-z]+$/.test(k)) out.append(k, v);
      const s = out.toString();
      return s ? "?" + s : "";
    } catch (_) { return ""; }
  }

  async function route(u) {
    if (locked) return;
    if (appBooted && user && u.id !== user.id && !(user.childMode && u.id === user.parentId)) {
      // Another tab put someone else on the device: stop, touch nothing.
      if (!ownsData()) return lockTab();
      // Signed out here (session expired) and someone else signed in on this
      // tab's sign-in screen: set the old account's data aside, start cleanly.
      signingOut = true;
      if (engine) engine.stop();
      putAside(user.id);
      cacheAccount(u);
      location.replace(location.pathname + keptTags());
      return;
    }
    // Signed in from guest mode (P2): start again with the account, so the
    // app boots with its progress, its write guard and its sync.
    // (Or from practising without an account: their progress is set aside, see the top.)
    // The ad tags stay in the address (keptTags), for the birth-year step after a Google sign-up.
    if (guestBooted || deviceGuest) { cacheAccount(u); location.replace(location.pathname + keptTags() + location.hash); return; }
    user = u;
    // Adults first: an under-18's, a child's or a parent's account is held (see the top).
    if (held(u)) return showHold(u);
    // A parent account (P4): the "Who's practising?" picker, a child's
    // practice, or their dashboard; never the app as themselves.
    if (u.role === "parent") return enterFamily(u);
    const status = u.profile.consentStatus;
    // One-step sign-up: an account without a birth year is a normal account (no
    // "Finish setting up"; "incomplete" is what the server said before
    // 20261209000001_one_step_signup.sql made such accounts "not_required").
    googleFinished(u);
    if (status === "pending" && !u.consent) {
      // First sign-in of a student who needs consent: send the request now if
      // the parent's email came with the sign-up.
      const parentEmail = u.parentEmailHint || parentEmailGiven;
      if (parentEmail) {
        try {
          await backend.requestConsent(parentEmail);
          await refreshUser();
          if (backend.autologin) return enterApp(user);
          return showConsentSent();
        } catch (e) {
          prefillConsent();
          showPanel("consent");
          showError("consent", errorText(e));
          return;
        }
      }
      if (backend.autologin) return enterApp(u);
      prefillConsent();
      return showPanel("consent");
    }
    return enterApp(u);
  }

  function cacheAccount(u) {
    device.set("account", JSON.stringify({ id: u.id, email: u.email, provider: u.provider, profile: u.profile, consent: u.consent, contacts: u.contacts,
      role: u.role || "student", displayName: u.displayName || null, at: new Date().toISOString() }));
  }

  // ── The family picker (owner, 2026-11-19; 20261125000001_family_picker.sql) ──
  // A parent account opens "Who's practising?" once it has children and a
  // parent PIN: each child's name and the parent. A child taps their name and
  // enters their PIN: child mode, on the parent's session. Which screen opens
  // is the server's answer (familySessionState(): the family lock,
  // 20261126000001), never this browser's storage: the session is either in
  // child mode for one child, unlocked for the parent (the parent PIN, 30
  // minutes, renewed by parent actions), or locked (the picker). ACTIVE_KEY
  // only lets a child carry on practising offline. The child's
  // progress syncs to their own profile on the server (childSyncBackend), so
  // they pick up where they left off on any device their parent signs in on;
  // on this device it is kept per profile like any account's (the owner tag
  // is the child's id; another profile's unsynced keys are set aside).
  // Child mode is locked: no parent page, plans, settings of the account,
  // deletion, sign-out or another child without the parent PIN (leaveChild).
  // It never counts visits, loads Google's script or sends ad tags (the device
  // is a known minor's from the first child sign-in, KNOWN_MINOR_KEY).
  // The parent's own tile needs the parent PIN too, and so does signing out
  // from the picker. The server refuses every parent action from a session
  // that isn't unlocked (and from child mode).
  const ACTIVE_KEY = "active-profile";
  let pickerOf = null; // { u, kids, pick } while the picker shows

  async function enterFamily(u) {
    if (self.EXAMSTDY_INTENT) self.EXAMSTDY_INTENT.clear();
    user = u;
    cacheAccount(u);
    const active = readJson(ACTIVE_KEY);
    const mine = active && active.parent === u.id ? active : null;
    if (active && !mine) device.remove(ACTIVE_KEY);
    let kids, pinSet, st;
    try {
      [kids, pinSet, st] = await Promise.all([backend.listChildren(), backend.parentPinSet(), backend.familySessionState()]);
    } catch (e) {
      // Offline in child mode: the child keeps practising; sync waits (the server checks the session again then).
      if (mine && e && e.code === "network") return enterChild(u, mine, { offline: true });
      return notice({ icon: "📡", title: "You're offline", text: "Connect to the internet to see your family's profiles.", primary: "Try again", onPrimary: () => resolve() });
    }
    // Child mode, as the server has it for this session.
    if (st.child) return enterChild(u, st.child);
    device.remove(ACTIVE_KEY);
    // No parent PIN yet (a new parent): their page, where the first child sets it.
    if (st.unlocked || !pinSet) return enterParent(u);
    return showPicker(u, kids);
  }

  function showPicker(u, kids) {
    pickerOf = { u, kids, pick: null };
    const p = panel("picker");
    const list = p.querySelector("[data-picker-list]");
    list.innerHTML = "";
    const tile = (label, sub, value) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "picker-tile";
      b.dataset.pick = value;
      // A child's name and the parent's email are never translated (data-no-i18n): a name like
      // "Day" would otherwise turn into Marathi. The fixed words are core/strings.js "pick.*" (r10).
      const n = document.createElement("span"); n.className = "picker-name"; n.textContent = label;
      if (value !== "parent") n.setAttribute("data-no-i18n", "");
      b.appendChild(n);
      if (sub) { const m = document.createElement("span"); m.className = "picker-tile-sub"; m.textContent = sub; if (value === "parent") m.setAttribute("data-no-i18n", ""); b.appendChild(m); }
      li.appendChild(b);
      list.appendChild(li);
    };
    for (const k of kids) tile(k.name, k.lockedUntil ? "Locked for now: your parent can set a new PIN" : "", k.id);
    tile("Parent or guardian", u.email || "", "parent");
    p.querySelector("[data-picker-pin]").hidden = true;
    p.querySelector("[data-error]").hidden = true;
    showPanel("picker");
  }
  authScreen.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-pick]");
    if (!b || !pickerOf) return;
    const kid = pickerOf.kids.find(k => k.id === b.dataset.pick) || null;
    pickerOf.pick = kid ? { kind: "child", kid } : { kind: "parent" };
    const f = panel("picker").querySelector("[data-picker-pin]");
    f.querySelector("[data-picker-pin-label]").textContent = kid ? kid.name + "'s PIN" : "Parent PIN";
    f.querySelector("[data-picker-forgot]").hidden = !!kid;
    f.elements.pin.value = "";
    panel("picker").querySelector("[data-error]").hidden = true;
    f.hidden = false;
    f.elements.pin.focus();
  });
  panel("picker").querySelector("[data-picker-pin]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!pickerOf || !pickerOf.pick) return;
    const pin = f.elements.pin.value.trim();
    if (!/^[0-9]{4}$/.test(pin)) { showError("picker", "Enter the 4-digit PIN."); return; }
    const { u, pick } = pickerOf;
    try {
      if (pick.kind === "parent") {
        await busy(f, () => backend.checkParentPin(pin)); // unlocks this session on the server
        pickerOf = null;
        return enterParent(u);
      }
      const c = await busy(f, () => backend.checkChildPin({ id: pick.kid.id, pin }));
      device.set(KNOWN_MINOR_KEY, "1");
      device.set(ACTIVE_KEY, JSON.stringify({ parent: u.id, id: c.id, userId: c.userId, name: c.name, exams: c.exams || [] }));
      // The server now has this session in child mode. A clean start for the child (the parent page may be loaded in this tab).
      location.replace(location.pathname);
    } catch (err) {
      f.elements.pin.value = "";
      showError("picker", pinErrorText(err, pick.kind === "parent"));
    }
  });
  function pinErrorText(err, parent) {
    if (err && err.code === "invalid-credentials") return "That PIN isn't right.";
    if (err && err.code === "parent-locked") return "Another child's practice is open on this device: the parent PIN ends it first.";
    if (err && err.code === "locked") return "Too many wrong PINs, so " + (parent ? "the parent PIN" : "this profile") + " is locked for " + (err.minutes || 15) + (err.minutes === 1 ? " minute" : " minutes") + "." + (parent ? "" : " Your parent or guardian can set a new PIN, which unlocks it.");
    return errorText(err);
  }

  // Child mode: the app as the child, on the parent's session.
  function enterChild(u, c, { offline = false } = {}) {
    device.set(KNOWN_MINOR_KEY, "1");
    device.set(ACTIVE_KEY, JSON.stringify({ parent: u.id, id: c.id, userId: c.userId, name: c.name, exams: c.exams || [] }));
    document.body.dataset.childMode = "1";
    try { if (self.TRACK && self.TRACK.render) self.TRACK.render(); } catch (_) {}
    const cu = {
      id: c.userId, childId: c.id, parentId: u.id, childMode: true, role: "child", email: null, provider: "child",
      displayName: c.name, exams: Array.isArray(c.exams) ? c.exams : [], consent: null, contacts: [],
      profile: { birthYear: null, country: u.profile.country, grade: null, timezone: u.profile.timezone, consentStatus: "confirmed" },
    };
    return enterApp(cu, { offline });
  }
  // The sync engine's backend in child mode: the child's rows through the parent's session.
  function childSyncBackend(cu) {
    return {
      storedUserId: () => (backend.storedUserId && backend.storedUserId() === cu.parentId ? cu.id : null),
      loadProgress: (o) => backend.childLoadProgress({ ...(o || {}), userId: cu.id }),
      saveProgress: (o) => backend.childSaveProgress({ ...o, id: cu.childId }),
    };
  }
  // Leaving child mode needs the parent PIN (the server ends child mode with
  // it); then "Who's practising?" opens, locked again.
  async function leaveChild() {
    if (!user || !user.childMode) return;
    const ok = await askParentPin(`Leaving ${user.displayName || "this child"}'s practice needs your parent PIN.`);
    if (!ok) return;
    signingOut = true;
    await releaseData();
    forgetPersonLists(); // one child's recent templates and weak-spot levels don't stay for a sibling (compliance F4)
    device.remove(ACTIVE_KEY);
    await backend.lockFamilySession().catch(() => {});
    location.replace(location.pathname);
  }
  self.SATPREP_ACCOUNT.leaveChild = () => leaveChild();
  // The parent PIN dialog (#pinDialog). Resolves true once the PIN is right; false if cancelled.
  function askParentPin(text) {
    const d = $("pinDialog"), f = $("pinDialogForm"), input = $("pinDialogInput"), err = $("pinDialogError");
    $("pinDialogText").textContent = text;
    input.value = "";
    err.hidden = true;
    return new Promise((res) => {
      const done = (v) => { f.removeEventListener("submit", onSubmit); $("pinDialogCancel").removeEventListener("click", onCancel); $("pinDialogForgot").removeEventListener("click", onForgot); d.removeEventListener("cancel", onCancel); if (d.open) d.close(); res(v); };
      const onCancel = (e) => { if (e) e.preventDefault(); done(false); };
      const onForgot = () => { done(false); openPinReset(); };
      const onSubmit = async (e) => {
        e.preventDefault();
        const pin = input.value.trim();
        if (!/^[0-9]{4}$/.test(pin)) { err.textContent = "Enter the 4-digit parent PIN."; err.hidden = false; return; }
        try { await busy(f, () => backend.checkParentPin(pin)); done(true); }
        catch (x) { input.value = ""; err.textContent = pinErrorText(x, true); err.hidden = false; }
      };
      f.addEventListener("submit", onSubmit);
      $("pinDialogCancel").addEventListener("click", onCancel);
      $("pinDialogForgot").addEventListener("click", onForgot);
      d.addEventListener("cancel", onCancel);
      if (!d.open) d.showModal();
      input.focus();
    });
  }
  // ── "Forgot PIN?" for the parent PIN (20261127000001_parent_pin_reset.sql) ──
  // From the picker's parent tile, leaving a child's practice, or the picker's
  // Sign out: (a) the account password again (not for a Google-only account),
  // or (b) a one-time link emailed to the parent's confirmed address. Either
  // sets a new parent PIN (never a child's) and unlocks this session on the
  // server, which also ends a child's practice here. A child can't finish it
  // without the parent's password or mailbox.
  let pinResetToken = null; // the emailed link's token, read from the address (#pinreset=)
  function parentOf() { return user && user.childMode ? { id: user.parentId, email: readJson("account") && readJson("account").email, provider: readJson("account") && readJson("account").provider } : user; }
  self.SATPREP_ACCOUNT.openPinReset = () => openPinReset();
  function openPinReset() {
    // Settings (a modal dialog) may be open over the child's practice: the panel shows on top of the page.
    for (const d of document.querySelectorAll("dialog[open]")) { try { d.close(); } catch (_) {} }
    const p = panel("pin-reset"), par = parentOf() || {};
    const google = par.provider === "google" || par.provider === "facebook";
    p.querySelector("[data-pin-reset-password]").hidden = google;
    p.querySelector("[data-pin-reset-submit]").hidden = google;
    p.querySelector("[data-pin-reset-sub]").textContent = google
      ? `Your account signs in with ${par.provider === "facebook" ? "Facebook" : "Google"}, so we'll email you a link to set a new parent PIN.`
      : "Enter your account password, then choose a new parent PIN. Or we can email you a link.";
    for (const el of p.querySelectorAll("input")) el.value = "";
    p.querySelector("[data-saved]").hidden = true;
    showPanel("pin-reset");
  }
  const newPinOf = (f) => {
    const pin = f.elements.pin.value.trim(), pin2 = f.elements.pin2.value.trim();
    const bad = FAM.pinProblem(pin);
    if (bad) return { error: bad };
    if (pin !== pin2) return { error: "The two PINs don't match." };
    return { pin };
  };
  async function afterPinReset() {
    // The server unlocked this session and ended any child's practice here.
    if (user && user.childMode) { signingOut = true; await releaseData(); }
    device.remove(ACTIVE_KEY);
    location.replace(location.pathname);
  }
  panel("pin-reset").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const np = newPinOf(f);
    if (np.error) { showError("pin-reset", np.error); return; }
    if (!f.elements.password.value) { showError("pin-reset", "Enter your account password, or ask for a link by email."); return; }
    try {
      await busy(f, () => backend.parentPinResetWithPassword({ password: f.elements.password.value, pin: np.pin }));
      f.elements.password.value = "";
      await afterPinReset();
    } catch (err) {
      f.elements.password.value = "";
      showError("pin-reset", err.code === "invalid-credentials" ? "That password isn't right." : err.code === "rate-limited" ? "Too many tries. Wait an hour, or ask for a link by email." : errorText(err));
    }
  });
  panel("pin-reset-link").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const np = newPinOf(f);
    if (np.error) { showError("pin-reset-link", np.error); return; }
    try {
      const r = await busy(f, () => backend.parentPinResetRedeem({ token: pinResetToken, pin: np.pin }));
      pinResetToken = null;
      if (r.signedIn) return afterPinReset();
      panel("signin").querySelector("[data-note]").textContent = "Your new parent PIN is set. Sign in to continue.";
      showPanel("signin");
    } catch (err) {
      showError("pin-reset-link", err.code === "link-expired" ? "This link has expired or was already used. Ask for a new one from \"Forgot PIN?\"." : errorText(err));
    }
  });

  // The parent page's "Who's practising?" (parent.js): locks this session again (server-side).
  self.SATPREP_ACCOUNT.showPicker = async () => {
    if (!user || user.role !== "parent") return;
    await backend.lockFamilySession().catch(() => {});
    location.replace(location.pathname);
  };
  // The parent page after a "parent-locked" answer (the unlock ran out): the picker.
  self.SATPREP_ACCOUNT.parentLockedAgain = () => location.replace(location.pathname);

  // ── The parent dashboard (P4) ──
  // A parent has no progress of their own: nothing is synced or stashed for
  // them, and the app's scripts never load. parent.js renders #parentMain.
  async function enterParent(u) {
    user = u;
    adultSignedIn(u);
    cacheAccount(u);
    clearTimeout(loadingTimer);
    authScreen.hidden = true;
    appMain.hidden = true;
    parentMain.hidden = false;
    document.body.dataset.screen = "parent";
    document.getElementById("parentEmail").textContent = u.email || "";
    if (!parentBooted) {
      parentBooted = true;
      const src = (document.querySelector("script[data-parent-src]") || {}).dataset;
      try {
        await new Promise((res, rej) => {
          const s = document.createElement("script");
          s.src = src.parentSrc;
          s.onload = res;
          s.onerror = () => rej(new Error("Couldn't load " + src.parentSrc));
          document.body.appendChild(s);
        });
      } catch (e) {
        parentBooted = false;
        notice({ icon: "📡", title: `Couldn't load ${BRAND.name}`, text: "Check your connection and try again.", primary: "Reload", onPrimary: () => location.reload() });
        return;
      }
    }
    if (self.PARENT_HOME) self.PARENT_HOME.start({ backend, user: u, brand: BRAND, mockInbox: () => self.SATPREP_ACCOUNT.openInbox && self.SATPREP_ACCOUNT.openInbox() });
  }
  document.getElementById("parentSignOut").addEventListener("click", () => signOut());
  document.getElementById("parentPicker").addEventListener("click", () => self.SATPREP_ACCOUNT.showPicker());

  // ── Starting the app ──

  async function enterApp(u, { offline = false } = {}) {
    if (self.PRECARD) self.PRECARD.finish();   // a signed-in visitor's page is the app (core/precard.js)
    user = u;
    adultSignedIn(u);
    offlineStart = offline;
    if (appBooted) {
      hideAuth();
      renderAccount();
      if (engine) { engine.start(); engine.syncNow(); }
      return;
    }
    // What's on the device belongs to the owner tag's account (see ownerTag).
    const owner = ownerTag();
    if (owner === SIGNED_OUT) clearProgress();          // left by a stale tab: no one's
    else if (owner && owner !== u.id) putAside(owner);  // another account's: keep it for them
    const restored = restoreStash(u.id);
    device.set("owner", u.id);
    entered = true;
    guardWrites();
    // Child mode: the device remembers the parent's account (the session's), not the child's.
    if (!u.childMode) cacheAccount(u);
    applyGrade(u);

    engine = S.createEngine({
      backend: u.childMode ? childSyncBackend(u) : backend, userId: u.id, storage: localStorage, stateStore: device,
      canSync, onStatus: renderSyncStatus, onApplied, ownsData, onForeign: () => lockTab(),
      digest: () => (appBooted && self.COACH ? S.buildDigest(readLocal, {
        coach: self.COACH,
        // script.js's TESTS (scales per test) is a global binding once loaded.
        tests: typeof TESTS !== "undefined" ? TESTS : null, // eslint-disable-line no-undef
        tz: B.browserTimeZone(),
      }) : null),
    });
    self.SATPREP_ACCOUNT.engine = engine;
    // First sign-in on this device: what's here is merged into the account
    // before the app starts, so it opens with everything.
    if (canSync() && !offline) {
      const first = !engine.state().initialized;
      if (first || restored) showPanel("loading", { focus: false });
      await withTimeout(engine.syncNow(), first ? 10000 : 4000);
    }
    // Sign-in intent (see the top): what they were doing before signing in wins;
    // without one, the old silent SAT default gives way to the picker.
    const intent = INTENT && !u.childMode && u.role !== "child" ? INTENT.take(u.email) : null;
    if (INTENT && !intent) INTENT.clear();
    applyIntent(intent);
    if (!intent || (intent.kind !== "exam" && intent.kind !== "question")) applyGuestExam();
    if (!intent && !offline) checkSatDefault(u); else self.SATPREP_NO_SAT_DEFAULT = false;
    // An account opens the app here: practising without an account (adults
    // first) doesn't come back by itself; its progress stays set aside.
    device.remove("device-guest");
    // A child's exams, as their parent chose them (P3), are their "My exams";
    // the first opens when nothing else is chosen yet.
    if (u.role === "child" && Array.isArray(u.exams) && u.exams.length && self.STORAGE_KEYS) {
      try {
        const K = self.STORAGE_KEYS;
        K.writeMyExams(localStorage, K.readMyExams(localStorage).concat(u.exams.filter(x => !K.readMyExams(localStorage).includes(x))));
        if (!K.readActiveExam(localStorage)) K.writeActiveExam(localStorage, u.exams[0]);
      } catch (_) {}
    }
    hideAuth();
    try {
      await loadAppScripts();
    } catch (e) {
      notice({ icon: "📡", title: `Couldn't load ${BRAND.name}`, text: "Check your connection and try again.", primary: "Reload", onPrimary: () => location.reload() });
      return;
    }
    appBooted = true;
    engine.start();
    renderAccount();
    carryGuestAnswers();
    if (offline) renderSyncStatus({ state: "offline", pending: engine.pending() });
    else engine.syncNow(); // the digest needs the app's scripts; also catches a timed-out first sync
    watchConsent();
    const tz = B.browserTimeZone();
    if (!offline && !backend.autologin && !u.childMode && tz && u.profile.timezone !== tz) backend.setTimezone(tz).catch(() => {});
  }

  // The exam a guest picked on this device (P2) opens for the account (or the
  // device-only guest), unless it has one already.
  function applyGuestExam() {
    const guestExam = readLocalString("satprep:guest-exam");
    if (!guestExam || !self.STORAGE_KEYS) return;
    try {
      if (!self.STORAGE_KEYS.readActiveExam(localStorage)) self.STORAGE_KEYS.writeActiveExam(localStorage, guestExam);
      self.STORAGE_KEYS.addMyExam(localStorage, guestExam);
    } catch (_) {}
    try { localStorage.removeItem("satprep:guest-exam"); } catch (_) {}
  }

  function readLocal(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; }
  }
  function readLocalString(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  // The free questions answered before signing up (P2, core/runner.js
  // satprep:guest) go into this account's progress, once; the workspace on
  // show is redrawn so they appear at once.
  function carryGuestAnswers() {
    const R = self.RUNNER;
    if (!R || !R.importGuest || !R.guestAnswers().length) return;
    R.importGuest().then((n) => {
      if (!n) return;
      const W = self.WORKSPACE;
      const cur = W && W.current();
      if (cur && cur !== "sat" && document.getElementById("examHome") && !document.getElementById("examHome").hidden) W.openExam(cur);
      toast("✅", "Your answers are saved", (n === 1 ? "The question" : "The " + n + " questions") + " you tried before signing up now count toward your progress.");
    }).catch((err) => console.warn("Guest answers weren't carried over: " + (err && err.message || err)));
  }

  // The grade given at sign-up goes into the app's profile (once, if it has none).
  function applyGrade(u) {
    if (backend.autologin) return;
    const g = u.profile.grade || parseInt(device.get("signup-grade"), 10);
    device.remove("signup-grade");
    if (!(g >= 8 && g <= 12)) return;
    const p = readLocal("sat-prep-profile") || {};
    if (p.grade) return;
    try { localStorage.setItem("sat-prep-profile", JSON.stringify({ ...p, grade: g })); } catch (_) {}
  }

  async function loadAppScripts() {
    if (document.readyState === "loading") await new Promise(r => document.addEventListener("DOMContentLoaded", r, { once: true }));
    const srcs = [...document.querySelectorAll("script[data-app-src]")].map(s => s.dataset.appSrc);
    if (!srcs.length) throw new Error("No app scripts listed");
    // A tap on a practice card or its Options while these are still loading (a
    // slow first load shows the page before they run) is kept and replayed once
    // they have run, instead of being lost (tester, 2026-11-21).
    let pending = null;
    const hold = (e) => {
      const b = e.target && e.target.closest && e.target.closest(".section-card, [data-options-for]");
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (pending) pending.removeAttribute("aria-busy");
      pending = b;
      b.setAttribute("aria-busy", "true");
    };
    document.addEventListener("click", hold, true);
    try {
      await Promise.all(srcs.map(src => new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = false; // run in document order
        s.onload = res;
        s.onerror = () => rej(new Error("Couldn't load " + src));
        document.body.appendChild(s);
      })));
    } finally {
      document.removeEventListener("click", hold, true);
      if (pending) pending.removeAttribute("aria-busy");
    }
    const tap = pending;
    if (tap) setTimeout(() => { if (tap.isConnected && !tap.closest("[hidden]")) tap.click(); }, 0);
  }

  function onApplied(keys) {
    if (!appBooted) return;
    window.dispatchEvent(new CustomEvent("satprep:progress-updated", { detail: { keys } }));
  }

  // While consent is pending, look now and then for the parent's confirmation.
  function watchConsent() {
    clearInterval(consentPoll);
    if (!user || user.profile.consentStatus !== "pending" || backend.ephemeral) return;
    const check = async () => {
      if (document.hidden) return;
      let u = null;
      try { u = await backend.currentUser(); } catch (_) { return; }
      if (!u || u.id !== user.id) return;
      const was = user.profile.consentStatus;
      user = u;
      cacheAccount(u);
      if (was === "pending" && u.profile.consentStatus === "confirmed") {
        clearInterval(consentPoll);
        toast("🎉", "Your parent confirmed", "Your progress now saves to your account.");
        renderAccount();
        engine.syncNow();
      }
    };
    consentPoll = setInterval(check, 60 * 1000);
    document.addEventListener("visibilitychange", check);
  }

  function toast(icon, title, text) {
    if (typeof self.celebrate === "function") self.celebrate(icon, title, text);
  }

  // ── Sign-out, setting progress aside, deleting ──

  function progressSnapshot() {
    const out = {};
    for (const k of S.progressKeys(localStorage, false)) { try { out[k] = localStorage.getItem(k); } catch (_) {} }
    return out;
  }
  function clearProgress() {
    for (const k of S.progressKeys(localStorage, true)) { try { localStorage.removeItem(k); } catch (_) {} }
  }
  // The browser-only working lists that belong to whoever practised last: the
  // recent templates (core/variety.js) and the weak-spot levels (the
  // difficulty floor). They go with that person's data (sign-out, deletion, a
  // child's practice ending, data set aside for another account).
  function forgetPersonLists() {
    try { localStorage.removeItem("satprep:variety"); localStorage.removeItem("satprep:weak-levels"); } catch (_) {}
  }
  // Device flags that belong to one account but hold no progress: the "SAT default
  // checked" flag (keyed by the account id) and the opened-links record that
  // confirm.html keeps for guarded email links. They must not outlive the
  // account's session here (sign-out) or the account itself (withdrawal).
  function forgetAccountFlags(uid) {
    if (uid) device.remove("sat-default-checked:" + uid);
    device.remove("opened-links");
  }
  // Keeps an account's device progress for when it signs in here again. Only
  // ever stashes data tagged as that account's: anything else is left alone.
  function putAside(uid) {
    if (!uid || ownerTag() !== uid) return false;
    const snap = progressSnapshot();
    if (Object.keys(snap).some(k => !S.KEEP_ON_SIGN_OUT.has(k))) device.set("stash:" + uid, JSON.stringify({ at: new Date().toISOString(), keys: snap }));
    clearProgress();
    forgetPersonLists();
    device.set("owner", SIGNED_OUT);
    return true;
  }

  // Another tab signed out, or signed another account in: this tab's page
  // still holds the old account's progress in memory. It stops syncing and
  // writing at once (guardWrites) and asks for a reload.
  function lockTab() {
    if (locked || signingOut || !entered) return;
    locked = true;
    if (engine) engine.stop();
    clearInterval(consentPoll);
    document.body.dataset.locked = "1";
    for (const d of document.querySelectorAll("dialog[open]")) { try { d.close(); } catch (_) {} }
    const other = ownerTag();
    const signedOut = !other || other === SIGNED_OUT;
    notice({
      icon: "🔒",
      title: signedOut ? "Signed out in another tab" : "Signed in as another account in another tab",
      text: signedOut
        ? `${BRAND.name} was signed out in another tab, so this tab has stopped saving. Reload to sign in again.`
        : `Someone signed in to ${BRAND.name} with a different account in another tab. This tab has stopped saving so the two accounts' progress can't mix. Reload to continue.`,
      primary: "Reload", onPrimary: () => location.replace(location.pathname),
    });
  }
  function checkTabOwner() {
    // Practising without an account: another tab signed an account in here.
    if (deviceGuest) { if (!locked && !signingOut && ownerTag() !== localOwner) deviceGuestLost(); return; }
    if (!entered || locked || signingOut || backend.ephemeral) return;
    const sid = backend.storedUserId ? backend.storedUserId() : user.id;
    if (ownerTag() !== user.id || sid !== user.id) lockTab();
  }
  // Other tabs' changes to the owner tag, the remembered account or the session.
  const WATCHED = new Set(["satprep:owner", "satprep:account", "satprep:mock-session", "satprep:sb-auth"]);
  window.addEventListener("storage", (e) => {
    if (e.key === null || WATCHED.has(e.key)) checkTabOwner();
  });
  window.addEventListener("focus", checkTabOwner);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkTabOwner(); });
  function restoreStash(uid) {
    const st = readJson("stash:" + uid);
    if (!st || !st.keys) return false;
    for (const [k, v] of Object.entries(st.keys)) {
      try { if (localStorage.getItem(k) === null && typeof v === "string") localStorage.setItem(k, v); } catch (_) {}
    }
    device.remove("stash:" + uid);
    return true;
  }

  // The saved session's account no longer exists (a parent withdrew consent,
  // or it was deleted on another device): its progress here belongs to no
  // one, so it's cleared instead of being set aside under a dead id.
  function forgetDeletedAccount(uid) {
    if (engine) { engine.stop(); engine.forget(); }
    if (uid && ownerTag() === uid) {
      clearProgress();
      try { localStorage.removeItem("sat-prep-settings"); localStorage.removeItem("sat-prep-layout"); } catch (_) {}
      // Its browser-only working lists go too, as at sign-out (recent templates; weak-spot levels, the difficulty floor).
      try { localStorage.removeItem("satprep:variety"); localStorage.removeItem("satprep:weak-levels"); } catch (_) {}
      device.set("owner", SIGNED_OUT);
    }
    if (uid) {
      device.remove("stash:" + uid);
      device.remove("sync:" + uid);
      device.remove("sync:" + uid + ":w");
      if (device.get("owner:sat-prep-settings") === uid) device.remove("owner:sat-prep-settings");
      forgetAccountFlags(uid);
      const cached = readJson("account");
      if (cached && cached.id === uid) device.remove("account");
    }
    user = null;
    return notice({
      icon: "👋", title: "This account was deleted",
      text: "The account you were signed in with no longer exists: a parent withdrew consent, or it was deleted on another device. Its progress has been removed from this device too.",
      primary: "Create a new account", onPrimary: () => showPanel("signup"), secondary: "Sign in", onSecondary: () => showPanel("signin"),
    });
  }

  let signingOut = false;
  async function signOut() {
    if (locked) return;
    signingOut = true;
    const uid = user && user.id;
    await releaseData();
    forgetAccountFlags(uid);
    device.remove("account");
    device.remove(ACTIVE_KEY);
    // The across-sets window of recent templates (core/variety.js, always in localStorage) is this person's: it goes too (compliance V1).
    // So do the levels noted for their weak spots (satprep:weak-levels, the difficulty floor; script.js and core/runner.js).
    try { localStorage.removeItem("satprep:variety"); localStorage.removeItem("satprep:weak-levels"); } catch (_) {}
    await backend.signOut().catch(() => {});
    location.replace(location.pathname);
  }
  // What signing out does to this device's progress: synced first; what is
  // on the server is wiped here, anything else set aside for this profile.
  async function releaseData() {
    if (user && engine && canSync() && ownsData()) await withTimeout(engine.syncNow(), 5000);
    if (user && ownsData()) {
      // Device-only xp keys (full mock tests, xp.<pack>.mocks; any pack not in
      // the sync allowlist) are set aside for this account too, never wiped,
      // so a family sharing a computer (P3) loses nothing when one child signs
      // out. (xp.pf.reports, the problem-report queue, is wiped as before.)
      const deviceOnly = S.progressKeys(localStorage, true).some(k => k.startsWith("xp.") && k !== "xp.pf.schema" && k !== "xp.pf.reports" && !S.strategyFor(k));
      const unsynced = !engine || !canSync() || engine.pending() > 0 || deviceOnly;
      if (unsynced) putAside(user.id);
      else {
        clearProgress(); engine.forget(); device.set("owner", SIGNED_OUT);
        // Everything is on the server: this device's write stamps and the
        // settings' owner aren't needed any more.
        device.remove("sync:" + user.id + ":w");
        device.remove("owner:sat-prep-settings");
      }
    }
    if (engine) engine.stop();
  }

  // ── Settings: the Account section ──

  const $ = (id) => document.getElementById(id);
  const acct = {
    email: $("acctEmail"), meta: $("acctMeta"), sync: $("acctSync"), syncNow: $("acctSyncNow"),
    contacts: $("acctContacts"), note: $("acctContactsNote"), addForm: $("acctAddForm"), addEmail: $("acctAddEmail"),
    contactsError: $("acctContactsError"), report: $("acctReport"), reportLabel: $("acctReportLabel"), reportNote: $("acctReportNote"), error: $("acctError"),
  };
  const PROVIDERS = { google: "Signed in with Google", facebook: "Signed in with Facebook", email: "Signed in with email" };

  // Settings has no birth-year control (owner: no age or birth-year prompts; compliance N1 of
  // 654bdb64, ported from msse-polish-2). A year already on the account only shows in the line
  // below ("born 1990"); to change it, privacy@ (the privacy notice). The parent page has no
  // birth-year control either since scholar-fixes-7, so no screen calls the server's
  // update_my_birth_year() now; it and backend.js updateMyBirthYear stay unused.

  // The account line: how they sign in, country and a stored birth year. On a Marathi page the
  // country's Marathi name (Intl, as consent.js countryOptions names countries); the page's
  // translator does the other parts (acct.withEmail, acct.born).
  function countryLabel(code) {
    const I = window.I18N;
    if (I && typeof I.lang === "function" && I.lang() === "mr") {
      try { const n = new Intl.DisplayNames(["mr"], { type: "region" }).of(code); if (n && n !== code) return n; } catch (_) {}
    }
    return countryName(code);
  }
  function renderMeta() {
    const p = user.profile;
    const child = user.role === "child";
    acct.meta.textContent = [user.childMode ? "Practising on a parent's account" : child ? "Signed in with a child code" : PROVIDERS[user.provider] || "Signed in", p.country ? countryLabel(p.country) : "", p.birthYear ? "born " + p.birthYear : ""].filter(Boolean).join(" · ");
  }

  function renderAccount() {
    if (deviceGuest) return renderDeviceGuest();
    if (!user) return;
    const p = user.profile;
    const child = user.role === "child";
    acct.email.textContent = child ? (user.displayName || "Child profile") : user.email;
    renderMeta();
    // Child mode: leaving needs the parent PIN; the data export is the parent's (their parent page).
    $("acctSignOut").textContent = user.childMode ? "Leave " + (user.displayName || "this") + "'s practice" : "Sign out";
    $("acctExport").hidden = !!user.childMode;
    // A child profile (P3): their parent manages reports and removes the
    // profile from the parent page; no contacts or deletion here.
    $("acctDelete").hidden = child;
    acct.addForm.parentElement.hidden = child;
    if (child) {
      acct.error.hidden = true;
      renderSyncStatus(engine ? engine.status() : null);
      renderBanner();
      renderReportSign();
      return;
    }
    const allowed = canSync();
    const list = user.contacts || [];
    acct.contacts.innerHTML = "";
    // A parent consented: new contacts are requests the parent approves, and
    // only if they allowed sharing (which needs a card check). The consenting
    // parent can't be removed here.
    const viaParent = p.consentStatus === "confirmed";
    const shareable = p.shareAllowed === true && p.consentMethod === "card";
    const canAdd = allowed && (!viaParent || shareable);
    const LABELS = { active: "Gets reports", unsubscribed: "Unsubscribed", invited: "Waiting for them to confirm", "awaiting-parent": "Waiting for your parent to approve" };
    for (const c of list) {
      const li = document.createElement("li");
      li.className = "acct-contact";
      const parent = c.kind === "parent";
      li.innerHTML = `<span class="acct-contact-email"></span><span class="acct-contact-status acct-${c.status}"></span>` +
        (parent ? `<span class="acct-contact-lock"></span>` : `<button type="button" class="link-btn" data-remove>Remove</button>`);
      li.querySelector(".acct-contact-email").textContent = c.email + (parent ? " (parent)" : "");
      li.querySelector(".acct-contact-status").textContent = LABELS[c.status] || LABELS.invited;
      if (parent) {
        li.querySelector(".acct-contact-lock").textContent = "Consenting parent; can be changed only by the parent";
      } else {
        const rm = li.querySelector("[data-remove]");
        rm.setAttribute("aria-label", "Remove " + c.email);
        rm.addEventListener("click", () => saveContacts(list.filter(x => x.id !== c.id && x.kind !== "parent").map(x => x.email)));
        rm.disabled = !allowed;
      }
      acct.contacts.appendChild(li);
    }
    acct.contacts.hidden = list.length === 0;
    acct.addForm.hidden = !canAdd || list.length >= B.MAX_CONTACTS;
    acct.note.textContent = !allowed
      ? "Available once a parent confirms your account. Until then, nothing is emailed to anyone."
      : !viaParent
        ? "Up to " + B.MAX_CONTACTS + ". Each person confirms first, then gets a short daily progress email."
        : canAdd
          ? "Up to " + B.MAX_CONTACTS + " with your parent. Your parent approves each tutor or teacher first; then that person confirms their email and gets a short daily progress email."
          : p.consentMethod === "card"
            ? "Your parent gets your daily report. They didn't allow sharing your progress with tutors or teachers."
            : "Your parent gets your daily report. Sharing your progress with tutors or teachers isn't available for an account a parent confirmed by email.";
    acct.report.checked = p.reportEnabled !== false;
    acct.report.disabled = !allowed;
    // The switch covers the other adults; only the parent can stop their own reports.
    acct.reportLabel.textContent = viaParent ? "Send the daily progress report to tutors and teachers" : "Send the daily progress report";
    acct.reportNote.textContent = "Your parent's daily report can only be stopped by your parent.";
    acct.reportNote.hidden = !viaParent;
    acct.contactsError.hidden = true;
    acct.error.hidden = true;
    renderSyncStatus(engine ? engine.status() : null);
    renderBanner();
    renderReportSign();
    renderExamRequests();
  }

  // "Exams you asked for" (the exam builder, 20261118000004_exam_builder.sql
  // my_exam_requests()): each exam this account asked to be emailed about,
  // with its status, and "Stop emails for this" (stop_exam_request()). Hidden
  // when there are none, or when the list can't be read (offline).
  const EXAM_STATUS = { queued: "Requested", checking: "Checking it's a public exam", building: "Practice being written",
    review: "Practice being reviewed", live: "Ready: we'll email you shortly", rejected: "We can't build practice for it" };
  let examReqSeq = 0;
  async function renderExamRequests() {
    const box = $("acctExamRequests"), ul = $("acctExamReqList"), err = $("acctExamReqError");
    if (!box || !ul) return;
    const seq = ++examReqSeq;
    if (!user || user.role === "child" || typeof backend.myExamRequests !== "function") { box.hidden = true; return; }
    let list;
    try { list = await backend.myExamRequests(); } catch (_) { list = null; }
    if (seq !== examReqSeq) return;
    if (!Array.isArray(list)) { box.hidden = true; return; }
    box.hidden = list.length === 0;
    if (err) err.hidden = true;
    ul.innerHTML = "";
    for (const r of list) {
      const li = document.createElement("li");
      li.className = "acct-contact acct-exam-req";
      li.innerHTML = `<span class="acct-contact-email"></span><span class="acct-contact-status"></span><button type="button" class="link-btn">Stop emails for this</button>`;
      li.querySelector(".acct-contact-email").textContent = r.name;
      li.querySelector(".acct-contact-status").textContent = (EXAM_STATUS[r.status] || EXAM_STATUS.queued) + (r.status === "rejected" && r.reason ? ": " + r.reason : "");
      const stop = li.querySelector("button");
      stop.setAttribute("aria-label", "Stop emails for " + r.name);
      stop.addEventListener("click", async () => {
        stop.disabled = true;
        try {
          await backend.stopExamRequest(r.id);
          await renderExamRequests();
          const h = $("acctExamReqTitle");
          if (h && !box.hidden) h.focus(); else if ($("accountTitle")) $("accountTitle").focus();
        } catch (e) {
          stop.disabled = false;
          if (err) { err.textContent = errorText(e); err.hidden = false; }
        }
      });
      ul.appendChild(li);
    }
  }
  self.SATPREP_ACCOUNT.renderExamRequests = () => renderExamRequests();

  // On the dashboard: who gets this student's daily report, so they always
  // know their progress is being shared (UK Children's Code, monitoring).
  function renderReportSign() {
    const el = $("reportSign");
    if (!el || !user) return;
    if (user.role === "child") {
      // A child profile (P3): their parent sees their progress and may get report emails.
      el.hidden = false;
      el.textContent = "📨 Your parent or guardian can see your progress on their parent page, and may get a progress email.";
      return;
    }
    const p = user.profile;
    const on = p.reportEnabled !== false;
    const gets = canSync() ? (user.contacts || []).filter(c => c.status === "active" && (c.kind === "parent" || on)) : [];
    el.hidden = gets.length === 0;
    if (!gets.length) return;
    const parent = gets.some(c => c.kind === "parent");
    const others = gets.length - (parent ? 1 : 0);
    const adults = (n) => (n === 1 ? "1 " : n + " ") + (parent ? "other " : "") + (n === 1 ? "adult" : "adults");
    const who = [parent ? "your parent" : "", others ? adults(others) : ""].filter(Boolean).join(" and ");
    el.textContent = `📨 Your daily progress report goes to ${who} (${gets.map(c => C.maskEmail(c.email)).join(", ")}). Settings, then Account, shows who.`;
  }

  function ago(iso) {
    const s = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
    if (s < 60) return "just now";
    if (s < 3600) return Math.round(s / 60) + " min ago";
    if (s < 86400) return Math.round(s / 3600) + " h ago";
    return new Date(iso).toLocaleDateString();
  }
  // "Progress synced …": a day or more ago on a Marathi page, the date with Marathi month names
  // (core/mock.js dayText writes its dates the same way) in the whole Marathi line (core/strings.js
  // acct.syncedOn, dom: false: the page's translator can't match a date in month names).
  function syncedText(iso) {
    const I = window.I18N;
    if (Date.now() - Date.parse(iso) >= 86400000 && I && typeof I.lang === "function" && I.lang() === "mr") {
      try { return I.t("acct.syncedOn", { t: new Intl.DateTimeFormat("mr-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)) }); } catch (_) {}
    }
    return "Progress synced " + ago(iso) + ".";
  }

  function renderSyncStatus(st) {
    if (!user) return;
    const s = st || { state: "idle", pending: 0 };
    const waiting = s.pending ? ` ${s.pending === 1 ? "1 change waits" : s.pending + " changes wait"} to sync.` : "";
    let text;
    if (!canSync()) text = "Waiting for a parent to confirm: your progress is saved on this device only.";
    else if (s.state === "offline") text = "Offline: your progress is saved on this device." + (waiting || " It syncs when you're back online.");
    else if (s.state === "syncing") text = "Syncing…";
    else if (s.state === "error") text = "Couldn't sync just now; it will try again." + waiting;
    else if (s.lastSync) text = syncedText(s.lastSync) + waiting;
    else text = "Progress syncs to your account." + waiting;
    acct.sync.textContent = text;
    acct.syncNow.hidden = !canSync();
    acct.syncNow.disabled = s.state === "syncing";
  }
  // A language switch made inside Settings (tester L1 of 654bdb64, folded in from msse-polish-2):
  // the sync line, written whole in one language (the Marathi date), is written again in the new one,
  // and so is the account line (the country's name, account.js countryLabel).
  if (window.I18N && typeof window.I18N.onChange === "function") {
    window.I18N.onChange(() => {
      if (!user || deviceGuest) return;
      try { renderMeta(); renderSyncStatus(engine ? engine.status() : null); } catch (err) { console.warn("Account line after a language change: " + (err && err.message || err)); }
    });
  }

  function renderBanner() {
    const el = $("accountBanner");
    if (!el) return;
    const pending = user && user.profile.consentStatus === "pending";
    el.hidden = !pending;
    if (!pending) return;
    const to = user.consent ? C.maskEmail(user.consent.parentEmail) : null;
    el.innerHTML = `<p class="ab-text"><b>Waiting for a parent to confirm.</b> <span></span></p>
      <div class="ab-actions"><button type="button" class="btn btn-secondary" data-ab="resend"></button></div>`;
    el.querySelector(".ab-text span").textContent = to
      ? `We emailed ${to}. Until they confirm, your progress is saved only on this device.`
      : "Your progress is saved only on this device until a parent confirms.";
    const b = el.querySelector("[data-ab=resend]");
    b.textContent = to ? "Resend or change email" : "Email a parent";
    b.addEventListener("click", () => { prefillConsent(); showPanel("consent"); });
  }

  acct.syncNow.addEventListener("click", () => engine && engine.syncNow());
  $("settingsBtn").addEventListener("click", () => renderAccount());

  async function saveContacts(emails) {
    acct.contactsError.hidden = true;
    try {
      const contacts = await busy(acct.addForm.parentElement, () => backend.setParentContacts(emails));
      user.contacts = contacts;
      cacheAccount(user);
      acct.addEmail.value = "";
      renderAccount();
      return true;
    } catch (e) {
      acct.contactsError.textContent = errorText(e);
      acct.contactsError.hidden = false;
      return false;
    }
  }

  acct.addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = acct.addEmail.value.trim().toLowerCase();
    const have = (user.contacts || []).map(c => c.email);
    acct.contactsError.hidden = true;
    if (!C.isEmail(email)) { acct.contactsError.textContent = "Enter a valid email."; acct.contactsError.hidden = false; return; }
    if (email === user.email.toLowerCase()) { acct.contactsError.textContent = "Add a parent's or tutor's email, not your own."; acct.contactsError.hidden = false; return; }
    if (have.includes(email)) { acct.contactsError.textContent = "That email is already on the list."; acct.contactsError.hidden = false; return; }
    saveContacts((user.contacts || []).filter(c => c.kind !== "parent").map(c => c.email).concat(email));
  });

  acct.report.addEventListener("change", async () => {
    const on = acct.report.checked;
    try {
      await backend.setReportEnabled(on);
      user.profile.reportEnabled = on;
      cacheAccount(user);
    } catch (e) {
      acct.report.checked = !on;
      acct.contactsError.textContent = errorText(e);
      acct.contactsError.hidden = false;
    }
  });

  // Everything we hold about the account, from the server (when it can be
  // reached) and from this device, as one JSON file.
  async function exportData(errEl) {
    errEl.hidden = true;
    const out = { exported_at: new Date().toISOString(), app: BRAND.name, note: "server: what our servers hold. device: what this browser holds." };
    // Practising without an account (adults first): our servers hold nothing.
    if (deviceGuest) { out.note = "No account: our servers hold nothing about you. device: what this browser holds."; out.server = null; }
    else try { out.server = await backend.exportMyData(); } catch (e) { out.server = null; out.server_error = errorText(e); }
    out.device = {};
    for (const [k, v] of Object.entries(progressSnapshot())) { const p = S.parse(v); out.device[k] = p.ok ? p.v : v; }
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = String(BRAND.name).toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-my-data-" + S.localDay() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    self.SATPREP_ACCOUNT.lastExport = out;
    return out;
  }
  $("acctExport").addEventListener("click", () => exportData(acct.error));
  $("acctSignOut").addEventListener("click", () => (user && user.childMode ? leaveChild() : busy($("accountSettings"), () => signOut())));

  const deleteDialog = $("deleteDialog");
  const deleteSure = $("deleteSure");
  const deleteConfirm = $("deleteConfirm");
  const closeDelete = () => { if (typeof deleteDialog.close === "function") deleteDialog.close(); else deleteDialog.removeAttribute("open"); };
  function openDelete() {
    deleteSure.checked = false;
    deleteConfirm.disabled = true;
    $("deleteError").hidden = true;
    if (typeof deleteDialog.showModal === "function") deleteDialog.showModal(); else deleteDialog.setAttribute("open", "");
  }
  $("acctDelete").addEventListener("click", openDelete);

  // Settings, then Account, while practising without an account (adults first):
  // what's kept where, the download, removing it from this browser, and
  // signing in (for an adult on the same device).
  function renderDeviceGuest() {
    for (const el of document.querySelectorAll("#accountSettings [data-account-only]")) el.hidden = true;
    $("acctDeviceGuest").hidden = false;
    if (localOwner === PREVIEW_OWNER) {
      const box = $("acctDeviceGuest");
      box.querySelector(".acct-email").textContent = "Preview mode";
      box.querySelector(".field-note").textContent = "Not signed in, not counted. Progress made in preview is saved in this browser only. Signing in ends preview first.";
    }
    $("dgError").hidden = true;
  }
  $("dgExport").addEventListener("click", () => exportData($("dgError")));
  $("dgSignIn").addEventListener("click", () => {
    const dlg = $("dgSignIn").closest("dialog");
    if (dlg && dlg.open) dlg.close();
    showPanel("signin");
  });
  $("dgClear").addEventListener("click", () => {
    if (!deviceGuest || locked) return;
    if (!window.confirm("Remove all your progress from this browser? This can't be undone.")) return;
    clearProgress();
    device.remove("stash:" + localOwner);
    locked = true; // the page's last writes before it reloads are dropped
    location.replace(location.pathname);
  });
  $("deleteClose").addEventListener("click", closeDelete);
  deleteDialog.addEventListener("click", (e) => { if (e.target === deleteDialog) closeDelete(); });
  deleteSure.addEventListener("change", () => { deleteConfirm.disabled = !deleteSure.checked; });
  $("deleteExport").addEventListener("click", () => exportData($("deleteError")));
  $("deleteForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!deleteSure.checked) return;
    signingOut = true;
    try {
      await busy(e.currentTarget, () => backend.deleteMyAccount());
    } catch (err) {
      signingOut = false;
      $("deleteError").textContent = err.code === "network" ? "You need to be online to delete your account." : errorText(err);
      $("deleteError").hidden = false;
      return;
    }
    if (engine) { engine.stop(); engine.forget(); }
    if (ownsData()) {
      clearProgress();
      try { localStorage.removeItem("sat-prep-settings"); localStorage.removeItem("sat-prep-layout"); } catch (_) {}
      device.set("owner", SIGNED_OUT);
    }
    device.remove("owner:sat-prep-settings");
    device.remove("stash:" + user.id);
    device.remove("account");
    try { localStorage.removeItem("satprep:variety"); localStorage.removeItem("satprep:weak-levels"); } catch (_) {}
    location.replace(location.pathname + "?deleted=1");
  });

  // ── Auth events ──

  backend.onAuthChange((event, uid) => {
    if (event === "PASSWORD_RECOVERY") { showPanel("reset"); return; }
    if (locked || signingOut) return;
    // supabase-js passes other tabs' sign-ins and sign-outs on.
    // Child mode (the family picker): the session is the parent's.
    const sessionId = user && user.childMode ? user.parentId : user && user.id;
    if (entered && user && (ownerTag() !== user.id || (event === "SIGNED_IN" && uid && uid !== sessionId && authScreen.hidden))) { lockTab(); return; }
    if (event === "SIGNED_OUT" && appBooted) {
      if (engine) engine.stop();
      resolve();
    }
  });

  // ── Mock inbox (mock backend only) ──

  // Opened from the demo note above the sign-in card and from Settings →
  // Account: both buttons sit in the page flow, so they never cover content.
  function mockInbox() {
    if (!backend.isMock || backend.ephemeral) return;
    const demo = $("authDemo");
    demo.hidden = false;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "mockInboxBtn";
    btn.className = "link-btn mock-inbox-btn";
    btn.innerHTML = 'Open mock inbox <span class="count-pill">0</span>';
    demo.append(" ", btn);
    const sbtn = document.createElement("button");
    sbtn.type = "button";
    sbtn.id = "mockInboxSettingsBtn";
    sbtn.className = "btn btn-secondary";
    sbtn.innerHTML = 'Mock inbox <span class="count-pill">0</span>';
    const sblock = document.createElement("div");
    sblock.className = "acct-block acct-mock";
    sblock.innerHTML = '<h4 class="field-sub">Demo mode</h4><p class="field-note">Accounts and emails stay in this browser.</p>';
    sblock.appendChild(sbtn);
    const actions = document.querySelector("#accountSettings .acct-actions");
    if (actions) actions.before(sblock);
    const box = document.createElement("aside");
    box.id = "mockInbox";
    box.className = "mock-inbox";
    box.hidden = true;
    box.setAttribute("aria-label", "Mock inbox");
    box.innerHTML = `<div class="mi-head"><h2 class="mi-title">Mock inbox</h2><button type="button" class="icon-btn" data-mi="close" aria-label="Close mock inbox">✕</button></div>
      <p class="mi-note">The mock backend's emails. Links open here (consent links in a new tab, like a parent would).</p>
      <div class="mi-tools">
        <button type="button" class="btn btn-secondary" data-mi="report">Run daily report now</button>
        <label class="acct-toggle"><input type="checkbox" data-mi="offline" /><span class="acct-switch" aria-hidden="true"></span><span>Simulate offline</span></label>
        <button type="button" class="link-btn" data-mi="clear">Clear</button>
      </div>
      <p class="mi-status" role="status"></p>
      <ol class="mi-list"></ol>`;
    document.body.append(box);
    const list = box.querySelector(".mi-list");
    const status = box.querySelector(".mi-status");
    async function render() {
      const mails = await backend.outbox();
      for (const b of [btn, sbtn]) b.querySelector(".count-pill").textContent = String(mails.length);
      list.innerHTML = "";
      for (const m of mails) {
        const li = document.createElement("li");
        li.className = "mi-mail";
        li.innerHTML = `<div class="mi-meta"><b class="mi-subject"></b><span class="mi-to"></span></div><div class="mi-links"></div><details><summary>Show email</summary><pre class="mi-text"></pre></details>`;
        li.querySelector(".mi-subject").textContent = m.subject;
        li.querySelector(".mi-to").textContent = "To " + m.to + " · " + new Date(m.at).toLocaleTimeString();
        li.querySelector(".mi-text").textContent = m.text;
        for (const l of m.links || []) {
          const a = document.createElement("a");
          a.href = l.url;
          a.className = "btn btn-secondary mi-link";
          a.textContent = l.label;
          if (/confirm\.html/.test(l.url)) { a.target = "_blank"; a.rel = "noopener"; }
          li.querySelector(".mi-links").appendChild(a);
        }
        list.appendChild(li);
      }
    }
    btn.addEventListener("click", () => { box.hidden = !box.hidden; if (!box.hidden) render(); });
    sbtn.addEventListener("click", () => {
      // The settings dialog is in the top layer, which would cover the inbox.
      const dlg = sbtn.closest("dialog");
      if (dlg && dlg.open) dlg.close();
      box.hidden = false;
      render();
    });
    box.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-mi]");
      if (!t) return;
      if (t.dataset.mi === "close") box.hidden = true;
      if (t.dataset.mi === "clear") { await backend.clearOutbox(); render(); }
      if (t.dataset.mi === "report") {
        if (engine && canSync()) await engine.syncNow();
        try { const r = await backend.runDailyReport({ force: true }); status.textContent = r.sent + " report email(s) sent."; } catch (err) { status.textContent = errorText(err); }
        render();
      }
    });
    box.querySelector("[data-mi=offline]").addEventListener("change", (e) => backend.setSimulatedOffline(e.target.checked));
    backend.onOutbox(render);
    render();
    // Email-plus follow-ups fall due a little after a parent confirms (30 s in
    // the mock); an open inbox shows them without a click.
    setInterval(() => { if (!box.hidden) render(); }, 10000);
    self.SATPREP_ACCOUNT.openInbox = () => { box.hidden = false; return render(); };
  }

  // Sign-up, sign-in and password links of the mock (index.html?mocklink=…).
  async function handleMockLink(params) {
    history.replaceState(null, "", location.pathname);
    try {
      const { event } = await backend.handleAuthLink(params.get("mocklink"), params.get("token") || "");
      if (event === "PASSWORD_RECOVERY") { await refreshUser().catch(() => {}); showPanel("reset"); return; }
      await resolve();
    } catch (e) {
      notice({ icon: "⏳", title: "This link has expired", text: "Links work once and for a limited time. Sign in, or ask for a new link.", primary: "Go to sign in", onPrimary: () => showPanel("signin") });
    }
  }

  // ── Start ──

  // M0 (compliance C10): Meta adds fbclid to every ad click. Our code never
  // reads or keeps it; it is taken out of the address bar (the host's access
  // logs still have it, as privacy.html says). The other parameters stay.
  function dropFbclid() {
    try {
      const u = new URL(location.href);
      if (!u.searchParams.has("fbclid")) return;
      u.searchParams.delete("fbclid");
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch (_) {}
  }

  // A confirmation (or email sign-in) link's question (backend.js
  // questionParams: /<exam>/?q=<id>&qa=<0-3 or n>): in another browser this
  // tab has no intent of its own, so the address gives it, as the tab's
  // intent (core/intent.js), for enterApp to take as usual. Only with ?qa=
  // (a plain question link is no intent) and only when the tab has none.
  function takeReturnQuestion() {
    if (!INTENT) return;
    try {
      const q = new URLSearchParams(location.search);
      const id = q.get("q"), qa = q.get("qa");
      if (!id || qa === null || INTENT.peek()) return;
      const segs = location.pathname.split("/").filter(Boolean);
      const exam = /^(hi|mr)$/.test(segs[0] || "") ? segs[1] : segs[0];
      const choice = qa === "n" ? null : /^[0-3]$/.test(qa) ? Number(qa) : undefined;
      if (choice === undefined || !exam || exam === "index.html") return;
      INTENT.save({ kind: "question", exam, q: id, choice });
    } catch (_) {}
  }

  async function boot() {
    dropFbclid();
    takeReturnQuestion();
    // "Forgot PIN?" link (#pinreset=…): the token leaves the address bar at once.
    const pr = /(?:^#|&)pinreset=([0-9a-f]{96})/.exec(location.hash || "");
    if (pr) { pinResetToken = pr[1]; try { history.replaceState(history.state, "", location.pathname + location.search); } catch (_) {} }
    // A deployed copy with an empty config.js: no fake server outside local pages.
    if (backend.kind === "unconfigured") {
      return notice({
        icon: "⚙️", title: `${BRAND.name} isn't set up yet`,
        text: "This site has no account server configured, so sign-in can't work here yet. Please try again later.",
        primary: "Reload", onPrimary: () => location.reload(),
      });
    }
    // Preview mode (see the top): no backend at all. Once it has ended, the
    // progress made in it is set aside before anyone's account opens.
    if (self.EXAMSTDY_PREVIEW) await self.EXAMSTDY_PREVIEW.ready;
    if (previewOn()) {
      if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("/sw.js").catch(() => {});
      return startDeviceGuest(true);
    }
    if (ownerTag() === PREVIEW_OWNER) putAside(PREVIEW_OWNER);
    try { afterPreview = sessionStorage.getItem(PREVIEW_PANEL_KEY); sessionStorage.removeItem(PREVIEW_PANEL_KEY); } catch (_) {}
    // A slow start shows a spinner; a quick one shows nothing before the app.
    loadingTimer = setTimeout(() => showPanel("loading", { focus: false }), 400);
    // The service worker (sw.js) also serves the sign-in screen and supabase-js
    // offline; script.js registers it again later for its update banner.
    // From the site root: exam paths (/neet/, ...) serve this page too (E1.8).
    if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("/sw.js").catch(() => {});
    mockInbox();
    try {
      await backend.init();
    } catch (e) {
      const cached = readJson("account");
      if (cached && cached.id && e.code === "network") {
        // supabase-js itself couldn't load (offline before it was cached): the
        // remembered account still opens the app; sync waits for the network.
        return enterApp(cached, { offline: true });
      }
      return notice({ icon: "📡", title: "You're offline", text: "Connect to the internet to sign in.", primary: "Try again", onPrimary: () => location.reload() });
    }
    const params = new URLSearchParams(location.search);
    if (params.get("deleted") === "1") {
      history.replaceState(null, "", location.pathname);
      return notice({ icon: "👋", title: "Your account was deleted", text: "Your account and progress are gone from our servers and this device.", primary: "Create a new account", onPrimary: () => showPanel("signup"), secondary: "Sign in", onSecondary: () => showPanel("signin") });
    }
    if (backend.isMock && params.get("mocklink")) return handleMockLink(params);
    if (pinResetToken) { clearTimeout(loadingTimer); return showPanel("pin-reset-link"); }
    if (backend.recovery) {
      await refreshUser().catch(() => {});
      return showPanel("reset");
    }
    const oauthError = takeOAuthError();
    await resolve();
    // Back from Google or Facebook with an error and no session: say what happened, on the sign-up
    // screen with its other ways in, never a silent landing with nothing signed in.
    if (oauthError && !user && !appBooted && !parentBooted) { showPanel("signup"); showError("signup", oauthError); }
  }

  // Supabase Auth sends a failed provider sign-in back to the page with #error=…&error_description=…
  // (and the same in the query). Takes them out of the address (keeping the rest of the query, so the
  // question stays) and returns the words for the parent, or "" when the address had no such error.
  // The common one is Facebook handing over no email (a phone-number-only Facebook account).
  function takeOAuthError() {
    try {
      const h = new URLSearchParams((location.hash || "").replace(/^#/, ""));
      const q = new URLSearchParams(location.search);
      const code = h.get("error") || q.get("error");
      const desc = h.get("error_description") || q.get("error_description") || "";
      if (!code && !desc) return "";
      for (const k of ["error", "error_code", "error_description"]) { h.delete(k); q.delete(k); }
      const hs = h.toString(), qs = q.toString();
      history.replaceState(history.state, "", location.pathname + (qs ? "?" + qs : "") + (hs ? "#" + hs : ""));
      if (/email/i.test(desc)) return "We couldn't get an email address from that account. Sign up with your email below, or use Google.";
      if (/access_denied|cancel/i.test(code + " " + desc)) return "That sign-in was cancelled. You can try again, or sign up with your email below.";
      return "That sign-in didn't finish. Please try again, or sign up with your email below.";
    } catch (_) { return ""; }
  }

  boot();
})();
