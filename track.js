/*
 * First-party, anonymous visit counts for the owner's dashboard (admin.html;
 * privacy.html "Visit counts"; schema: supabase/migrations/20261119000001_site_stats.sql).
 * The page sends small events to our own server, the "track" Edge Function
 * of our Supabase project (fetch keepalive with no credentials, sending our
 * origin but not the page's address, else navigator.sendBeacon; a text/plain
 * body, so no CORS preflight). No third party, no cookie, no persistent id.
 *
 * Each event: its type, the page's path, the exam (if any), and on the tab's
 * first page view only the referring site's host name and the utm_source,
 * utm_medium, utm_campaign and utm_content tags; plus
 *   session    a random id for this browser TAB (sessionStorage
 *              "examstdy.tab": gone when the tab closes; a new tab is a new
 *              session), never stored anywhere else;
 *   device     mobile, tablet or desktop (viewport and pointer);
 *   lang       the browser language's first part (en, hi, ...);
 *   country    a guess from the browser's time zone (consent.js TZ_COUNTRY),
 *              nothing from the network;
 *   returning  whether this browser had visited before: a yes/no
 *              (localStorage "examstdy.visited" = "1" after the first visit),
 *              never an id;
 *   own        this is our own admin browser (localStorage "examstdy.own" =
 *              "1", set from admin.html): the dashboard leaves it out unless
 *              asked.
 * Events: page_view (each page load, and back/forward), exam_picked,
 * first_question (once per tab), free_limit_reached, signup_started,
 * signup_completed, sign_in, set_completed (value: questions answered),
 * mock_completed, and heartbeat: every 30 s while the tab is visible and
 * focused, value 30 (engaged seconds), at most HEARTBEAT_CAP per tab (two hours).
 *
 * Nothing is sent, and nothing is written to storage, when:
 *   - the browser is known to be an under-18's: practising without an
 *     account (satprep:device-guest), an under-18 birth year entered on this
 *     device (satprep:age-entry), an under-18 in this tab, or an under-18 or
 *     child account signed in (account.js SATPREP_ACCOUNT.minorHere());
 *   - Do Not Track or Global Privacy Control is on;
 *   - the page is on a local test host (localhost, 127.0.0.1, [::1], file:),
 *     or the backend isn't the real Supabase project (the mock, the demo);
 *   - the browser is automated (navigator.webdriver).
 * Each check runs again before every event, so a tab stops sending the
 * moment one becomes true (an under-18 birth year typed in sign-up, say).
 *
 * Tests: SATPREP_TEST_HOOK.track = { sink(event) } receives the events
 * instead of the network and lifts only the test-host, backend and webdriver
 * rules (never the under-18, Do Not Track or GPC rules). TRACK.blocked()
 * says why nothing is sent (null: sending).
 *
 *   TRACK.event(type, { exam, value })   one event (other code calls this)
 *   TRACK.once(type, { exam, value })    at most once per tab
 */
(function (root) {
  "use strict";

  const SESSION_KEY = "examstdy.tab";
  const VISITED_KEY = "examstdy.visited";
  const OWN_KEY = "examstdy.own";
  const HEARTBEAT_MS = 30000;
  const HEARTBEAT_CAP = 240;
  const TYPES = new Set(["page_view", "exam_picked", "first_question", "free_limit_reached", "signup_started",
    "signup_completed", "sign_in", "set_completed", "mock_completed", "heartbeat"]);
  const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

  const hook = () => (root.SATPREP_TEST_HOOK && typeof root.SATPREP_TEST_HOOK === "object" && root.SATPREP_TEST_HOOK.track) || null;
  const sink = () => { const h = hook(); return h && typeof h.sink === "function" ? h.sink : null; };
  const nav = root.navigator || {};

  // ── When nothing is sent ──

  function dnt() {
    return nav.doNotTrack === "1" || nav.doNotTrack === "yes" || root.doNotTrack === "1" || nav.msDoNotTrack === "1" || nav.globalPrivacyControl === true;
  }
  function localStore(k) { try { return root.localStorage.getItem(k); } catch (_) { return null; } }
  // The device's own flags, and account.js (which also knows an under-18 in
  // this tab and a held account, and keeps its flags in memory for a test
  // sign-in); either one is enough.
  function minor() {
    if (localStore("satprep:device-guest") === "1" || localStore("satprep:age-entry") !== null) return true;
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
  // Why nothing is sent now, or null.
  function blocked() {
    if (dnt()) return "dnt";
    if (minor()) return "minor";
    if (sink()) return null;
    if (nav.webdriver) return "automated";
    if (localHost()) return "test-host";
    if (!realBackend()) return "backend";
    return null;
  }

  function endpoint() {
    const c = root.SATPREP_CONFIG || {};
    const url = String(c.SUPABASE_URL || "").trim().replace(/\/+$/, "");
    return /^https:\/\/[a-z0-9.-]+$/.test(url) ? url + "/functions/v1/track" : "";
  }

  // ── The tab's session ──

  let mem = null; // when sessionStorage can't be used: this page load only
  function randomId() {
    const b = new Uint8Array(16);
    (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(b) : b.forEach((_, i) => { b[i] = Math.floor(Math.random() * 256); });
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  }
  // { id, ret, first }: first is true until the tab's first page view is sent.
  function session() {
    if (mem) return mem;
    let s = null;
    try { s = JSON.parse(root.sessionStorage.getItem(SESSION_KEY) || "null"); } catch (_) { s = null; }
    if (!s || typeof s.id !== "string" || !/^[0-9a-f]{32}$/.test(s.id)) {
      s = { id: randomId(), ret: localStore(VISITED_KEY) === "1", first: true, once: [] };
      try { root.localStorage.setItem(VISITED_KEY, "1"); } catch (_) {}
    }
    if (!Array.isArray(s.once)) s.once = [];
    try { root.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (_) { mem = s; }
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
    try { const R = root.EXAM_ROUTER; const p = R && R.parse(root.location.pathname); if (p && p.exam) return p.exam; } catch (_) {}
    return null;
  }
  function landing() {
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

  function event(type, opts) {
    if (!TYPES.has(type) || blocked()) return false;
    const o = opts || {};
    const s = session();
    const ev = { type, session: s.id, path: path(), device: device(), lang: lang(), country: country(), returning: !!s.ret, own: localStore(OWN_KEY) === "1" };
    const exam = o.exam || currentExam();
    if (exam && /^[a-z0-9][a-z0-9-]{1,19}$/.test(exam)) ev.exam = exam;
    if (typeof o.value === "number" && isFinite(o.value)) ev.value = Math.max(0, Math.min(10000, Math.round(o.value)));
    if (type === "page_view" && s.first) { Object.assign(ev, landing()); s.first = false; saveSession(s); }
    sent.push(type);
    return send(ev);
  }
  function once(type, opts) {
    if (blocked()) return false;
    const s = session();
    if (s.once.includes(type)) return false;
    s.once.push(type);
    saveSession(s);
    return event(type, opts);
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
    if (beats >= HEARTBEAT_CAP) return;
    if (event("heartbeat", { value: HEARTBEAT_MS / 1000 })) beats++;
  }

  function start() {
    const d = root.document;
    if (!d) return;
    const go = () => {
      setTimeout(() => event("page_view"), 0);
      try { lastExam = root.WORKSPACE && root.WORKSPACE.current(); } catch (_) {}
      for (const t of ["click", "change", "keydown"]) d.addEventListener(t, () => { lastInput = Date.now(); setTimeout(checkPick, 0); setTimeout(checkPick, 700); }, true);
      if (typeof MutationObserver === "function" && d.body) new MutationObserver(checkPick).observe(d.body, { attributes: true, attributeFilter: ["data-workspace"] });
      root.addEventListener("popstate", () => event("page_view"));
      setInterval(beat, HEARTBEAT_MS);
    };
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", go, { once: true }); else go();
  }

  const TRACK = { event, once, blocked, endpoint, sent: () => sent.slice(), HEARTBEAT_MS, HEARTBEAT_CAP, OWN_KEY, VISITED_KEY, SESSION_KEY };
  root.TRACK = TRACK;
  if (typeof module !== "undefined" && module.exports) module.exports = TRACK;
  else start();
})(typeof self !== "undefined" ? self : globalThis);
