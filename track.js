/*
 * First-party visit counts for the owner's dashboard (privacy.html "Visit
 * counts"; schema: supabase/migrations/20261119000001_site_stats.sql). The
 * page sends small events to our own server, the "track" Edge Function of
 * our Supabase project (fetch keepalive with no credentials, sending our
 * origin but not the page's address, else navigator.sendBeacon; a text/plain
 * body, so no CORS preflight). No third party, no cookie, no persistent id.
 *
 * Two kinds (compliance, 2026-11-18):
 *   bare counts   while no adult is known in this tab. Only page views and
 *                 the steps exam_picked, first_question, free_limit_reached,
 *                 and (release 2026-11-27; 20261208000001_funnel_steps.sql)
 *                 qlink_answered (a question link's question answered,
 *                 core/qlink.js), signup_opened (the sign-up screen showed)
 *                 and signup_submitted (its button pressed; account.js), the
 *                 last three once per page load (TRACK.once); and (the
 *                 landing funnel, 2026-12-02; 20261210000001_landing_funnel.sql)
 *                 the signed-out landing's steps (core/landing.js: lp_shown,
 *                 lp_q_shown, lp_answered, lp_next, lp_score_shown,
 *                 lp_try_again, lp_signup_click) and the sign-up's outcome
 *                 (account.js: signup_created, the sign-up went through;
 *                 signup_error, it showed an error), each once per page load
 *                 for each type and value. The landing's steps, signup_created
 *                 and signup_error keep a small number (VALUED: the question
 *                 1-5, a button's placement, the sign-up method or the kind of
 *                 error; never more than 99); no other bare count keeps one.
 *                 Each with: the path, the exam, the device class (mobile,
 *                 tablet, desktop: viewport and pointer), a country guessed
 *                 from the browser's time zone (consent.js), and on a page
 *                 load's first page view the referring site's host name and
 *                 the utm_source, utm_medium, utm_campaign and utm_content
 *                 tags. No session id, language, "returning", own flag or
 *                 time on site, and nothing is written to the browser's
 *                 storage: no two counts can be tied together. Our own admin
 *                 browsers send no bare counts.
 *   full events   once an adult is known in this tab: an adult account
 *                 signed in, or an adult birth year entered at sign-up (the
 *                 age step) (account.js SATPREP_ACCOUNT.adultHere()). Also:
 *     session     a random id for this browser TAB (sessionStorage
 *                 "examstdy.tab": gone when the tab closes; pseudonymous);
 *     lang        the browser language's first part (en, hi, ...);
 *     returning   whether this browser visited in the last 13 months: a
 *                 yes/no (localStorage "examstdy.visited" holds the time of
 *                 the first full visit; older than 13 months counts as new);
 *     own         our own admin browser (localStorage "examstdy.own" = "1",
 *                 set from the admin page), or a team account signed in
 *                 (account.js SATPREP_ACCOUNT.teamHere(): staff, the admin's
 *                 team list, or an @examstdy.com address);
 *     and the other events: signup_started, signup_completed, sign_in,
 *     set_completed (value: questions answered), mock_completed, and a
 *     heartbeat every 30 s while the tab is visible and focused (value 30,
 *     engaged seconds), at most HEARTBEAT_CAP per tab (two hours).
 *
 * Nothing at all is sent, and nothing written to storage, when:
 *   - the visitor turned counting off ("Don't count my visits" in the footer
 *     and Settings: localStorage "examstdy.nocount" = "1");
 *   - the browser is known to be an under-18's: practising without an
 *     account (satprep:device-guest), a child who practised here (the family
 *     picker; satprep:known-minor), an under-18 birth year entered here
 *     (satprep:minor-seen: no year or country; cleared when an adult account
 *     signs in; compliance C3), or account.js SATPREP_ACCOUNT.minorHere()
 *     (also an under-18 birth year entered in this tab, or an under-18 or
 *     child account). (The device's remembered under-18 entry,
 *     satprep:age-entry, is gone: account.js removes it, owner 2026-11-19.)
 *   - Do Not Track or Global Privacy Control is on;
 *   - the page is on a local test host (localhost, 127.0.0.1, [::1], file:),
 *     or the backend isn't the real Supabase project (the mock, the demo);
 *   - the browser is automated (navigator.webdriver);
 *   - preview mode is on, or a ?preview= token is being checked
 *     (core/preview.js EXAMSTDY_PREVIEW; preview also turns "Don't count my
 *     visits" on). Not even a test sink receives events then.
 * Each check runs again before every event.
 *
 * Tests: SATPREP_TEST_HOOK.track = { sink(event) } receives the events
 * instead of the network and lifts only the test-host, backend and automation
 * rules (never the opt-out, under-18, Do Not Track or GPC rules).
 * TRACK.blocked() says why nothing is sent (null: sending), TRACK.mode()
 * "bare" or "full".
 *
 *   TRACK.event(type, { exam, value })   one event (other code calls this)
 *   TRACK.once(type, { exam, value })    at most once per tab (bare: per page load) for
 *                                        each type and value (a step's question n counts once each)
 *   TRACK.optOut(on), TRACK.optedOut()   "Don't count my visits"
 *   TRACK.declined()                     Do Not Track, GPC or "Don't count my visits":
 *                                        backend.js then sends no ad tags at sign-up (M0)
 */
(function (root) {
  "use strict";

  const SESSION_KEY = "examstdy.tab";
  const VISITED_KEY = "examstdy.visited";
  const OWN_KEY = "examstdy.own";
  const OPTOUT_KEY = "examstdy.nocount";
  const RETURNING_MS = 395 * 864e5; // 13 months
  const HEARTBEAT_MS = 30000;
  const HEARTBEAT_CAP = 240;
  const TYPES = new Set(["page_view", "exam_picked", "first_question", "free_limit_reached", "signup_started",
    "signup_completed", "sign_in", "set_completed", "mock_completed", "heartbeat",
    "qlink_answered", "signup_opened", "signup_submitted",
    "lp_shown", "lp_q_shown", "lp_answered", "lp_next", "lp_score_shown", "lp_try_again", "lp_signup_click",
    "signup_created", "signup_error"]);
  const BARE = new Set(["page_view", "exam_picked", "first_question", "free_limit_reached",
    "qlink_answered", "signup_opened", "signup_submitted",
    "lp_shown", "lp_q_shown", "lp_answered", "lp_next", "lp_score_shown", "lp_try_again", "lp_signup_click",
    "signup_created", "signup_error"]);
  // The bare counts that keep their value (0-99): which question, which button, which method or error.
  const VALUED = new Set(["lp_q_shown", "lp_answered", "lp_next", "lp_signup_click", "signup_created", "signup_error"]);
  const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

  const hook = () => (root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" && root.SATPREP_TEST_HOOK.track) || null;
  const sink = () => { const h = hook(); return h && typeof h.sink === "function" ? h.sink : null; };
  const nav = root.navigator || {};

  // ── When nothing is sent ──

  function dnt() {
    return nav.doNotTrack === "1" || nav.doNotTrack === "yes" || root.doNotTrack === "1" || nav.msDoNotTrack === "1" || nav.globalPrivacyControl === true;
  }
  function localStore(k) { try { return root.localStorage.getItem(k); } catch (_) { return null; } }
  const optedOut = () => localStore(OPTOUT_KEY) === "1";
  // The visitor said no to being counted, in any of the three ways.
  const declined = () => optedOut() || dnt();
  // The device's own flags, and account.js (which also knows an under-18 in
  // this tab and a held account, and keeps its flags in memory for a test
  // sign-in); either one is enough.
  function minor() {
    if (localStore("satprep:device-guest") === "1" || localStore("satprep:known-minor") === "1" || localStore("satprep:minor-seen") === "1") return true;
    const A = root.SATPREP_ACCOUNT;
    if (A && typeof A.minorHere === "function") { try { return !!A.minorHere(); } catch (_) { return true; } }
    return false;
  }
  function localHost() {
    const l = root.location || {};
    return l.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\]|::1)$/.test(String(l.hostname || ""));
  }
  function realBackend() {
    const B = root.SATPREP_BACKEND;
    try { return !!(B && B.choose().kind === "supabase" && endpoint()); } catch (_) { return false; }
  }
  // Preview mode (core/preview.js): never counted.
  function preview() {
    const P = root.EXAMSTDY_PREVIEW;
    try { return !!(P && (P() || P.pending())); } catch (_) { return false; }
  }
  // Why nothing is sent now, or null.
  function blocked() {
    if (preview()) return "preview";
    if (optedOut()) return "opt-out";
    if (dnt()) return "dnt";
    if (minor()) return "minor";
    if (sink()) return null;
    if (nav.webdriver) return "automated";
    if (localHost()) return "test-host";
    if (!realBackend()) return "backend";
    return null;
  }
  function teamHere() {
    const A = root.SATPREP_ACCOUNT;
    try { return !!(A && typeof A.teamHere === "function" && A.teamHere()); } catch (_) { return false; }
  }
  // "full" once an adult is known in this tab (account.js), else "bare".
  function mode() {
    const A = root.SATPREP_ACCOUNT;
    try { return A && typeof A.adultHere === "function" && A.adultHere() ? "full" : "bare"; } catch (_) { return "bare"; }
  }

  function endpoint() {
    const c = root.SATPREP_CONFIG || {};
    const url = String(c.SUPABASE_URL || "").trim().replace(/\/+$/, "");
    return /^https:\/\/[a-z0-9.-]+$/.test(url) ? url + "/functions/v1/track" : "";
  }

  // ── The tab's session (full events only) ──

  let mem = null; // when sessionStorage can't be used: this page load only
  function randomId() {
    const b = new Uint8Array(16);
    (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(b) : b.forEach((_, i) => { b[i] = Math.floor(Math.random() * 256); });
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  }
  // Whether this browser had a full visit in the last 13 months; the first
  // full visit's time is kept (a yes/no in effect: nothing identifies it).
  function returningNow() {
    const t = Number(localStore(VISITED_KEY));
    const now = Date.now();
    const ret = Number.isFinite(t) && t > 0 && now - t < RETURNING_MS;
    if (!ret) { try { root.localStorage.setItem(VISITED_KEY, String(now)); } catch (_) {} }
    return ret;
  }
  // { id, ret, once }
  function session() {
    if (mem) return mem;
    let s = null;
    try { s = JSON.parse(root.sessionStorage.getItem(SESSION_KEY) || "null"); } catch (_) { s = null; }
    if (!s || typeof s.id !== "string" || !/^[0-9a-f]{32}$/.test(s.id)) s = { id: randomId(), ret: returningNow(), once: [] };
    if (!Array.isArray(s.once)) s.once = [];
    saveSession(s);
    return s;
  }
  function saveSession(s) { if (mem) return; try { root.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (_) { mem = s; } }

  // ── What each event carries ──

  function device() {
    const mm = (q) => { try { return root.matchMedia && root.matchMedia(q).matches; } catch (_) { return false; } };
    if (!mm("(pointer: coarse)")) return "desktop";
    const w = Math.min(root.innerWidth || 0, root.innerHeight || 0) || (root.innerWidth || 0);
    return w && w < 600 ? "mobile" : "tablet";
  }
  function lang() { return String(nav.language || "").split("-")[0].toLowerCase().slice(0, 3); }
  function country() {
    const C = root.CONSENT;
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    return C && C.guessCountry ? C.guessCountry([], tz) : "";
  }
  function path() {
    let p = String((root.location && root.location.pathname) || "/").toLowerCase().replace(/\/index\.html$/, "/");
    p = p.replace(/[^a-z0-9/_.-]/g, "").slice(0, 80);
    return p.charAt(0) === "/" ? p : "/" + p;
  }
  function currentExam() {
    try { const c = root.WORKSPACE && root.WORKSPACE.current(); if (c) return c; } catch (_) {}
    // A paused exam's address (core/exam-router.js) still counts under its exam: residual ad and search visits.
    try { const R = root.EXAM_ROUTER; const p = R && R.parse(root.location.pathname); if (p && (p.exam || p.paused)) return p.exam || p.paused; } catch (_) {}
    return null;
  }
  function landingInfo() {
    const out = {};
    try {
      const q = new URLSearchParams(root.location.search || "");
      for (const k of UTM) { const v = q.get(k); if (v) out[k] = v.slice(0, 64); }
    } catch (_) {}
    try {
      if (root.document && root.document.referrer) {
        const r = new URL(root.document.referrer);
        if (/^https?:$/.test(r.protocol) && r.host !== root.location.host) out.ref = r.hostname.toLowerCase();
      }
    } catch (_) {}
    return out;
  }

  // ── Sending ──

  const sent = [];
  function send(ev) {
    const s = sink();
    if (s) { try { s(ev); } catch (_) {} return true; }
    const url = endpoint();
    if (!url) return false;
    const body = JSON.stringify(ev);
    try {
      if (typeof root.fetch === "function") {
        root.fetch(url, { method: "POST", body, keepalive: true, mode: "no-cors", credentials: "omit", referrerPolicy: "origin",
          headers: { "Content-Type": "text/plain" } }).catch(() => {});
        return true;
      }
    } catch (_) {}
    try { return !!(nav.sendBeacon && nav.sendBeacon(url, new Blob([body], { type: "text/plain" }))); } catch (_) { return false; }
  }

  let landed = false; // this page load's first page view went out
  function event(type, opts) {
    if (!TYPES.has(type) || blocked()) return false;
    const o = opts || {};
    const full = mode() === "full";
    const own = localStore(OWN_KEY) === "1";
    if (!full && (!BARE.has(type) || own)) return false;
    // (a team account is signed in only in full mode; bare counts stay untagged)
    const team = full && teamHere();
    const ev = { type, path: path(), device: device(), country: country() };
    const exam = o.exam || currentExam();
    if (exam && /^[a-z0-9][a-z0-9-]{1,19}$/.test(exam)) ev.exam = exam;
    if (type === "page_view" && !landed && !o.back) { Object.assign(ev, landingInfo(), { landing: true }); landed = true; }
    if (full) {
      const s = session();
      Object.assign(ev, { session: s.id, lang: lang(), returning: !!s.ret, own: own || team });
      if (typeof o.value === "number" && isFinite(o.value)) ev.value = Math.max(0, Math.min(10000, Math.round(o.value)));
    } else if (VALUED.has(type) && Number.isInteger(o.value) && o.value >= 0 && o.value <= 99) ev.value = o.value;
    sent.push(type);
    return send(ev);
  }
  const bareOnce = new Set();
  // Once for each type and value: lp_answered 1 and lp_answered 2 are two steps; a type sent
  // without a value keeps its old key (the type alone), so a tab's list from before still works.
  function once(type, opts) {
    if (blocked()) return false;
    const v = opts && Number.isInteger(opts.value) ? opts.value : null;
    const key = v === null ? type : type + ":" + v;
    if (mode() === "full") {
      const s = session();
      if (s.once.includes(key)) return false;
      s.once.push(key);
      saveSession(s);
    } else {
      if (bareOnce.has(key)) return false;
      bareOnce.add(key);
    }
    return event(type, opts);
  }

  // ── "Don't count my visits" (the footer and Settings) ──

  function optOut(on) {
    try {
      if (on) {
        root.localStorage.setItem(OPTOUT_KEY, "1");
        root.localStorage.removeItem(VISITED_KEY);
        root.sessionStorage.removeItem(SESSION_KEY);
      } else root.localStorage.removeItem(OPTOUT_KEY);
    } catch (_) {}
    mem = null;
    renderOptOut();
    return optedOut();
  }
  function renderOptOut() {
    const d = root.document;
    if (!d || !d.querySelectorAll) return;
    const off = optedOut();
    // A known minor's device (a child's practice): nothing is counted, so no switch to offer.
    const child = minor();
    for (const b of d.querySelectorAll("[data-count-optout]")) {
      b.textContent = off ? "Count my visits again" : "Don't count my visits";
      b.setAttribute("aria-pressed", String(off));
      b.hidden = child;
    }
    for (const s of d.querySelectorAll("[data-count-status]")) {
      s.textContent = child ? "Visits aren't counted on this device." : off ? "Visits from this browser aren't counted." : "Visits are counted without cookies (see the privacy notice).";
    }
  }

  // ── Page views, exam picks, engaged time ──

  // A pick: the workspace's exam changes within 2 s of a click, a change or
  // a key press (so opening the last exam at start-up isn't one).
  let lastExam = null, lastInput = 0;
  function checkPick() {
    let now = null;
    try { now = root.WORKSPACE && root.WORKSPACE.current(); } catch (_) {}
    const picker = root.document && root.document.body && root.document.body.dataset.workspace === "picker";
    if (now && now !== lastExam && !picker && Date.now() - lastInput < 2000) event("exam_picked", { exam: now });
    if (now && !picker) lastExam = now;
  }

  let beats = 0;
  function beat() {
    const d = root.document;
    if (!d || d.visibilityState !== "visible" || (typeof d.hasFocus === "function" && !d.hasFocus())) return;
    if (beats >= HEARTBEAT_CAP || mode() !== "full") return;
    if (event("heartbeat", { value: HEARTBEAT_MS / 1000 })) beats++;
  }

  function start() {
    const d = root.document;
    if (!d) return;
    const go = () => {
      renderOptOut();
      d.addEventListener("click", (e) => {
        const b = e.target && e.target.closest && e.target.closest("[data-count-optout]");
        if (b) { e.preventDefault(); optOut(!optedOut()); }
      });
      setTimeout(() => event("page_view"), 0);
      try { lastExam = root.WORKSPACE && root.WORKSPACE.current(); } catch (_) {}
      for (const t of ["click", "change", "keydown"]) d.addEventListener(t, () => { lastInput = Date.now(); setTimeout(checkPick, 0); setTimeout(checkPick, 700); }, true);
      if (typeof MutationObserver === "function" && d.body) new MutationObserver(checkPick).observe(d.body, { attributes: true, attributeFilter: ["data-workspace"] });
      root.addEventListener("popstate", () => event("page_view", { back: true }));
      setInterval(beat, HEARTBEAT_MS);
    };
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", go, { once: true }); else go();
  }

  const TRACK = { event, once, blocked, mode, endpoint, optOut, optedOut, declined, render: renderOptOut, sent: () => sent.slice(), TYPES, BARE, VALUED, HEARTBEAT_MS, HEARTBEAT_CAP, OWN_KEY, VISITED_KEY, SESSION_KEY, OPTOUT_KEY };
  root.TRACK = TRACK;
  if (typeof module !== "undefined" && module.exports) module.exports = TRACK;
  else start();
})(typeof self !== "undefined" ? self : globalThis);
