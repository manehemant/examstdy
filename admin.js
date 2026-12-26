/*
 * The owner's admin dashboard (admin.html), version 2 (owner 2026-11-20: "easy
 * to understand", like the InstantJyotish traffic insights): one filter card
 * (dates, one source, campaign or device, test traffic, refresh), big numbers
 * with the change on the period before, one or two plain sentences per card.
 * The reports:
 *   Traffic    visits, page views, practice started, sign-ups, paid (once
 *              payments exist), landing → practice; visits and practice
 *              starts per day (admin_traffic_days, 20261203000001_dashboard_days.sql;
 *              without it, visits and sign-ups), "Show as a table"; from visit
 *              to sign-up; where visits come from (its sign-ups add up to the
 *              Sign-ups tile: an "Unknown source" row for the untracked ones).
 *              Sign-ups are real accounts (admin_account_stats: email confirmed
 *              or Google, birth year given, not team or a test address unless
 *              test traffic is shown; 20261206000001_real_signups.sql), the
 *              same in the tile, the funnel, this table and More reports. With a filter, only what
 *              can be split that way (visits, sign-ups during those visits)
 *   Money      profit today, operating profit this month, this month at this
 *              pace, revenue this month; the profit and loss statement (last
 *              month, this month so far, at this pace, since the start: revenue,
 *              Razorpay fees (est.), AI, Meta ads and their 18% GST (on costs
 *              marked "before GST"), the bills); the cost ledger (add and remove
 *              costs), costs per month, per sign-up and per student
 *   Campaigns  per utm_campaign: visits, sign-ups through its link (the
 *              same sign-ups as the Traffic tile; deleted since: Unknown
 *              source), practised in the first day, "Best"; sign-ups by
 *              source, campaign and ad (admin_acquisition_stats)
 *   Practice   students who practised, questions, sets, minutes, practice
 *              starts, the free limit; per day; which exams, with the
 *              scholarship exams side by side (Class 4 / Class 7, msse-4 and
 *              msse-7: picked, sets and mocks finished, students; from the
 *              same per-exam counts, so visits and sign-ups aren't split) and
 *              an exam filter for that table
 * Dates: the presets (7, 30, 90 days) start no earlier than DASH_START (the
 * scholarship exams' launch day; one constant below) once that day has come,
 * so the default view is the platform since launch; a custom range still
 * reaches every older day.
 *   Feedback   "Report a problem": per day, by reason, by exam (counts from
 *              the report groups' packs; no comments here), the most reported
 *   More reports  sign-ups and accounts (per day and method, deletions,
 *              unfinished sign-ups, accounts held: parent and child accounts
 *              as counts only), visit details (signed-in adult visits,
 *              returning, time on site, pages, device, country, language,
 *              referring sites, utm tags), team accounts, this browser's tag
 * Then the operational tabs, unchanged:
 *   Content    reported problems by status and reason, the exam build queue
 *              (once its table exists), and the content status of this build
 *              (packs, banks, chapters; what platform P8 showed)
 *   Approvals  (#approvals) the content agents' batches waiting for the owner
 *              (summary, up to 5 sample items with maths rendered, the checkers'
 *              verdicts, cost), Approve (a new exam's batch asks for the name to
 *              show) or Reject with a note for the next author; recent history
 *              (published, rejected, failed); today's AI spend against the cap
 *              (20261120000001_content_agents.sql, admin_list_batches and
 *              admin_decide_batch). The only place batches are approved: the
 *              digest email has no approve links, and the agents never approve.
 *   Deploys    (#deploys) the deployer agent's issues for the owner (the
 *              ops-issue Edge Function; 20261201000001_ops_issues.sql): open
 *              ones first (oldest first, blocked releases marked), each with
 *              its release and commit, the body as plain text (never HTML),
 *              the options and the recommendation; Resolve or Dismiss with a
 *              note (admin_resolve_ops_issue); the decided ones below.
 * Followers and AI cost per call have no tab: the platform records neither
 * (the content agents' AI spend reaches the cost ledger as category ai).
 * Numbers come from the admin RPCs (supabase/migrations/20261119000001_site_stats.sql),
 * which refuse anyone without the admin role (public.staff) and return
 * totals only. Our own admin browsers' visits and staff and team accounts
 * (staff, the team list, @examstdy.com addresses) are left out
 * unless "Show test traffic" is on; this page tags its browser as our own
 * (localStorage "examstdy.own", a yes/no that track.js reads) unless the
 * admin stops it.
 *
 * Access:
 *   accounts (Supabase)  the page signs in on its own (backend.js
 *                        createAdmin(): email and password, a session kept in
 *                        this tab only, sessionStorage), then is_content_admin().
 *                        Anyone else sees "not available" and nothing else.
 *   demo / no server     visible only with a local flag in this browser
 *                        (localStorage "examstdy.admin" = "1", set by hand in
 *                        the console): the content status and this browser's
 *                        own report queue. On a local page with the mock
 *                        backend, an admin of the mock (mockGrantAdmin) also
 *                        sees the dashboard (numbers from the test hook,
 *                        SATPREP_TEST_HOOK.adminStats) and the mock server's
 *                        reports.
 * Values that come from visitors (paths, referring sites, utm tags, exam
 * names, report comments) or from the agents (item text, verdicts, notes)
 * are only ever inserted as text (textContent); item maths is drawn by KaTeX
 * into its own element (MATH_RENDER.segments, katex.render: no HTML parsing).
 * Refreshes every 5 minutes while the tab is visible. Dates are India days.
 */
(function () {
  "use strict";

  const LOCAL_FLAG = "examstdy.admin";
  const OWN_FLAG = "examstdy.own";
  const VIEW_KEY = "examstdy.admin.view";
  const REFRESH_MS = 5 * 60 * 1000;
  const IST_MS = 5.5 * 3600 * 1000;
  const NOT_AVAILABLE = "This page isn't available.";
  const VIEWS = ["traffic", "money", "campaigns", "practice", "feedback", "accounts", "content", "approvals", "deploys"];
  // A tab remembered from version 1 of this page.
  const OLD_VIEWS = { overview: "traffic", learning: "practice" };
  const DIMS = ["source", "campaign", "device"];
  // The tabs with their own address (#approvals, #deploys) and no dates or filters.
  const QUEUES = ["approvals", "deploys"];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const P = self.EXAM_PACKS, L = self.LOADER, B = self.SATPREP_BACKEND;
  const LEVELS = ["easy", "medium", "medium-hard", "hard"];
  const STATUSES = ["open", "triaged", "fixed"];
  const REASON_NAMES = Object.fromEntries(((self.REPORT && self.REPORT.REASONS) || []).map(r => [r.id, r.label]));
  const CATEGORY_NAMES = { ai: "AI", ads: "Ads", hosting: "Hosting", email: "Email", domain: "Domain", other: "Other" };
  const ENGAGED_NAMES = { "0s": "Under 30 seconds", "30s": "30 seconds to 1 minute", "1m": "1 to 3 minutes", "3m": "3 to 10 minutes", "10m": "10 to 30 minutes", "30m": "30 minutes or more" };
  const DEVICE_NAMES = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" };

  // The app's theme (sat-prep-settings), as privacy.html sets it.
  (function theme() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem("sat-prep-settings") || "{}") || {}; } catch (_) {}
    const dark = s.theme === "dark" || (s.theme !== "light" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-font-size", "m");
  })();
  try { if (self.SATPREP_BRAND && self.SATPREP_BRAND.apply) self.SATPREP_BRAND.apply(document); } catch (_) {}

  // ── Small helpers ──

  // An element; attrs.text is its text (textContent: never parsed as HTML).
  function el(tag, attrs, kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "text") e.textContent = String(v);
      else if (k === "class") e.className = v;
      else e.setAttribute(k, v === true ? "" : String(v));
    }
    for (const c of kids || []) if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    return e;
  }
  function svg(tag, attrs) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs || {}) e.setAttribute(k, String(attrs[k]));
    return e;
  }
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  const nf = new Intl.NumberFormat("en-IN");
  const nf2 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const int = (v) => nf.format(Math.round(num(v)));
  const inr = (v) => "₹" + nf2.format(num(v));
  // Whole rupees with a minus sign (rounded away from zero alike on both sides).
  const sinr = (v) => { const r = Math.round(Math.abs(num(v))); return r === 0 ? "₹0" : (num(v) < 0 ? "−" : "") + inr(r); };
  const pct = (x) => (x == null || !isFinite(x) ? "–" : (x * 100).toFixed(1) + "%");
  const ratio = (a, b) => (num(b) > 0 ? num(a) / num(b) : null);
  function dur(secs) {
    const s = num(secs);
    if (s < 60) return Math.round(s) + " s";
    if (s < 3600) return (s / 60).toFixed(1) + " min";
    return (s / 3600).toFixed(1) + " h";
  }
  const istToday = () => new Date(Date.now() + IST_MS).toISOString().slice(0, 10);
  function addDays(iso, n) { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  const spanDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
  function nice(iso) {
    try { return new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }); } catch (_) { return iso; }
  }
  function monthName(ym) {
    try { return new Date(ym + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }); } catch (_) { return ym; }
  }
  const local = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const setLocal = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

  function gate(text) {
    $("admGate").textContent = text;
    $("admGate").hidden = !text;
  }
  function banner(text) { const m = $("admMsg"); m.textContent = text || ""; m.hidden = !text; }
  const localFlag = () => local(LOCAL_FLAG) === "1";

  // ── Access ──
  // { mode: "server" | "device", backend, serverReports, stats } or { signIn, backend } or { denied }.
  async function access() {
    const pick = B.choose();
    if (pick.kind === "supabase") {
      const be = B.createAdmin();
      await be.init();
      if (!(await be.sessionUserId())) return { signIn: true, backend: be };
      let ok = false;
      try { ok = await be.isAdmin(); } catch (_) { ok = false; }
      if (!ok) { await be.signOut(); return { denied: NOT_AVAILABLE }; }
      const m = await mfaOf(be);
      if (m && m.enrolled && m.current !== "aal2") return { signIn: true, backend: be, mfa: m };
      return { mode: "server", backend: be, serverReports: true, stats: true, mfa: m };
    }
    if (!localFlag()) return { denied: NOT_AVAILABLE };
    const out = { mode: "device", backend: null, serverReports: false, stats: false };
    // A local page with the mock backend (development, tests): its admin also sees the mock's reports and the dashboard.
    if (pick.kind === "mock" && !pick.demo) {
      try {
        const be = B.createAdmin();
        await be.init();
        if (await be.isAdmin()) { out.backend = be; out.serverReports = true; out.stats = true; }
      } catch (_) {}
    }
    return out;
  }

  // ── Sign in (the real project: this tab only) ──
  // With two-step sign-in set up for the account, the authenticator code too
  // (an aal2 session: the stats refuse anything less, admin_aal_ok()).
  const mfaOf = async (be) => { try { return be.mfaStatus ? await be.mfaStatus() : null; } catch (_) { return null; } };
  let signInBackend = null, pendingMfa = null;
  function showSignIn(backend, message, mfa) {
    signInBackend = backend;
    pendingMfa = mfa || null;
    gate("");
    $("admBody").hidden = true;
    $("admSignOut").hidden = true;
    $("admSignIn").hidden = false;
    const f = $("admSignInForm");
    for (const n of ["email", "password"]) f.elements[n].closest("label").hidden = !!pendingMfa;
    $("admCodeRow").hidden = !pendingMfa;
    const m = $("admSignInMsg");
    m.textContent = message || (pendingMfa ? "Enter the 6-digit code from your authenticator app." : "");
    m.hidden = !m.textContent;
    setTimeout(() => { const x = pendingMfa ? f.elements.code : f.elements.email; if (x) x.focus(); }, 0);
  }
  $("admSignInForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const go = f.querySelector("button[type=submit]");
    go.disabled = true;
    try {
      if (!pendingMfa) {
        const email = f.elements.email.value.trim(), password = f.elements.password.value;
        if (!email || !password) { showSignIn(signInBackend, "Enter the admin account's email and password."); return; }
        await signInBackend.signIn({ email, password });
        f.elements.password.value = "";
        let ok = false;
        try { ok = await signInBackend.isAdmin(); } catch (_) {}
        if (!ok) { await signInBackend.signOut(); $("admSignIn").hidden = true; gate(NOT_AVAILABLE); return; }
        const m = await mfaOf(signInBackend);
        if (m && m.enrolled && m.current !== "aal2") { showSignIn(signInBackend, "", m); return; }
      } else {
        await signInBackend.mfaVerify(pendingMfa.factorId, f.elements.code.value.trim());
        f.elements.code.value = "";
      }
      $("admSignIn").hidden = true;
      await open({ mode: "server", backend: signInBackend, serverReports: true, stats: true, mfa: await mfaOf(signInBackend) });
    } catch (err) {
      const code = err && err.code;
      showSignIn(signInBackend, code === "invalid-credentials" ? "That email and password didn't work." : code === "network" ? "Couldn't reach the server. Check your connection and try again."
        : pendingMfa ? "That code didn't work. Enter the current 6-digit code." : "Sign-in didn't work (" + (code || "error") + ").", pendingMfa);
    } finally { go.disabled = false; }
  });

  // "Set up two-step sign-in": the owner turned the reminder off (2026-11-20; MFA declined for now,
  // 2026-11-18). The card stays in the page, hidden, so it can come back by showing it here again.
  // admin_require still asks for the code once a factor is enrolled.
  let enrolling = null;
  function renderMfa(m) {
    $("admMfa").hidden = true;
  }
  $("admMfaStart").addEventListener("click", async () => {
    const msg = $("admMfaMsg");
    try {
      enrolling = await current.backend.mfaEnroll();
      const qr = String(enrolling.qr || "");
      if (/^data:image\/svg\+xml/.test(qr)) $("admMfaQr").src = qr;
      $("admMfaSecret").textContent = enrolling.secret || "";
      $("admMfaEnroll").hidden = false;
      msg.textContent = "";
    } catch (err) { msg.textContent = "Two-step sign-in couldn't start (" + (err && err.code || "error") + "). It may be off in the project's Auth settings."; }
  });
  $("admMfaForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("admMfaMsg");
    try {
      await current.backend.mfaVerify(enrolling.factorId, e.currentTarget.elements.code.value.trim());
      $("admMfaEnroll").hidden = true;
      $("admMfa").querySelector(".adm-btn-row").hidden = true;
      msg.textContent = "Two-step sign-in is on. From now on this page asks for the code at every sign-in.";
    } catch (err) { msg.textContent = "That code didn't work. Enter the current 6-digit code."; }
  });
  $("admSignOut").addEventListener("click", async () => {
    if (!current || current.mode !== "server") return;
    clearInterval(state.timer); state.timer = 0;
    await current.backend.signOut();
    const be = current.backend;
    current = null; state.data = null;
    showSignIn(be, "Signed out. This tab's sign-in was removed.");
  });

  // ── State: the tab, the dates, the filter, test traffic ──
  const state = { view: "traffic", range: "7", from: null, to: null, includeOwn: false, filter: null, data: null, seq: 0, timer: 0, sort: {} };
  try {
    const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || "null");
    if (v && OLD_VIEWS[v.view]) v.view = OLD_VIEWS[v.view];
    if (v && VIEWS.includes(v.view)) state.view = v.view;
    if (v && ["today", "7", "30", "90", "custom"].includes(v.range)) state.range = v.range;
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v.from || "") && /^\d{4}-\d{2}-\d{2}$/.test(v.to || "")) { state.from = v.from; state.to = v.to; }
    if (v && typeof v.includeOwn === "boolean") state.includeOwn = v.includeOwn;
    if (v && v.filter && DIMS.includes(v.filter.dim) && typeof v.filter.key === "string" && v.filter.key) state.filter = { dim: v.filter.dim, key: v.filter.key };
  } catch (_) {}
  function saveView() {
    try { sessionStorage.setItem(VIEW_KEY, JSON.stringify({ view: state.view, range: state.range, from: state.from, to: state.to, includeOwn: state.includeOwn, filter: state.filter })); } catch (_) {}
  }
  // The dashboard's start (the scholarship exams' launch day, owner plan 2026-12-06): the presets
  // begin no earlier than this once it has come. Change it here only. Custom dates reach older days.
  const DASH_START = (() => {
    // Tests pin it (SATPREP_TEST_HOOK.dashStart), so their dates don't move with the calendar.
    const h = self.SATPREP_TEST_HOOK && self.SATPREP_TEST_HOOK.dashStart;
    return typeof h === "string" && /^\d{4}-\d{2}-\d{2}$/.test(h) ? h : "2026-12-07";
  })();
  function currentRange() {
    const today = istToday();
    if (state.range === "custom" && state.from && state.to) return { from: state.from, to: state.to };
    if (state.range === "today") return { from: today, to: today };
    const n = state.range === "custom" ? 7 : Number(state.range);
    const from = addDays(today, -(n - 1));
    return { from: DASH_START <= today && from < DASH_START ? DASH_START : from, to: today, since: DASH_START <= today && from < DASH_START };
  }

  function showView(v) {
    if (OLD_VIEWS[v]) v = OLD_VIEWS[v];
    if (!VIEWS.includes(v)) v = "traffic";
    if (current && !current.stats) v = "content";
    state.view = v;
    try { history.replaceState(null, "", QUEUES.includes(v) ? "#" + v : location.pathname + location.search); } catch (_) {}
    if (v === "approvals") loadApprovals();
    if (v === "deploys") loadDeploys();
    // The dates belong to the numbers, not to the batches or issues; the
    // source, campaign and device filter to the Traffic tab only.
    if (current && current.stats) $("admControls").hidden = QUEUES.includes(v);
    document.querySelector(".adm-filters").hidden = v !== "traffic";
    for (const n of VIEWS) {
      $("view-" + n).hidden = n !== v;
      $("tab-" + n).setAttribute("aria-selected", String(n === v));
      $("tab-" + n).tabIndex = n === v ? 0 : -1;
    }
    saveView();
    // A chart drawn while its tab was hidden has no width yet: draw again.
    if (state.data && !QUEUES.includes(v)) renderAll();
  }
  $("admTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]");
    if (b) showView(b.dataset.view);
  });
  $("admTabs").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const tabs = [...$("admTabs").querySelectorAll("[data-view]")].filter(t => !t.hidden);
    const i = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
    const next = e.key === "Home" ? tabs[0] : e.key === "End" ? tabs[tabs.length - 1] : tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    if (next) { e.preventDefault(); showView(next.dataset.view); next.focus(); }
  });

  function markPresets() {
    for (const b of document.querySelectorAll("[data-range]")) b.setAttribute("aria-pressed", String(b.dataset.range === state.range));
    $("admCustom").hidden = state.range !== "custom";
  }
  document.querySelector(".adm-presets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-range]");
    if (!b) return;
    state.range = b.dataset.range;
    markPresets();
    saveView();
    if (state.range === "custom") {
      const r = currentRange();
      $("admFrom").value = $("admFrom").value || r.from;
      $("admTo").value = $("admTo").value || r.to;
      $("admFrom").max = $("admTo").max = istToday();
      if (!(state.from && state.to)) return;
    }
    load();
  });
  $("admApply").addEventListener("click", () => {
    const f = $("admFrom").value, t = $("admTo").value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f) || !/^\d{4}-\d{2}-\d{2}$/.test(t) || f > t) { banner("Choose a start date on or before the end date."); return; }
    if (spanDays(f, t) > 400) { banner("Choose at most 400 days."); return; }
    state.from = f; state.to = t;
    saveView();
    load();
  });
  // The Practice tab's exam filter: that table only (the counts are already loaded).
  $("lnExamPick").addEventListener("change", () => { if (state.data) renderAll(); });
  $("admIncOwn").addEventListener("change", (e) => { state.includeOwn = e.target.checked; saveView(); load(); });
  $("admRefresh").addEventListener("click", () => load());
  // One filter at a time: choosing a source clears the campaign and device.
  document.querySelector(".adm-filters").addEventListener("change", (e) => {
    const sel = e.target.closest("select[data-dim]");
    if (!sel) return;
    for (const s of document.querySelectorAll(".adm-filters select")) if (s !== sel) s.value = "";
    state.filter = sel.value ? { dim: sel.dataset.dim, key: sel.value } : null;
    saveView();
    load();
  });
  // The filter's choices: what the dates have (the top 50 of each), and the one chosen.
  function fillFilters(tr) {
    for (const s of document.querySelectorAll(".adm-filters select")) {
      const dim = s.dataset.dim;
      const keys = top(tr, dim).map(x => x.key).filter(k => k != null && k !== "");
      const chosen = state.filter && state.filter.dim === dim ? state.filter.key : "";
      if (chosen && !keys.includes(chosen)) keys.unshift(chosen);
      clear(s).appendChild(el("option", { value: "", text: "All" }));
      for (const k of keys) s.appendChild(el("option", { value: k, text: dimName(dim, k) }));
      s.value = chosen;
    }
  }

  // This browser as our own traffic (track.js tags its events own=true).
  function renderOwnFlag() {
    const on = local(OWN_FLAG) === "1";
    $("admOwnFlag").textContent = on ? "This browser's visits are tagged as our own." : "This browser's visits count as a visitor's.";
    $("admOwnToggle").textContent = on ? "Stop tagging this browser" : "Tag this browser as our own";
  }
  $("admOwnToggle").addEventListener("click", () => { setLocal(OWN_FLAG, local(OWN_FLAG) === "1" ? "0" : "1"); renderOwnFlag(); });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.data && Date.now() - state.data.at > REFRESH_MS) load();
  });
  let resizeT = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (state.data) renderAll(); }, 200);
  });

  // ── Loading ──
  function errorText(e) {
    const code = e && e.code;
    if (code === "forbidden") return "The server refused: this account doesn't have the admin role.";
    if (code === "network") return "Couldn't reach the server. Check your connection; the numbers refresh by themselves.";
    if (code === "not-signed-in") return "The sign-in ended. Sign in again.";
    return "The numbers couldn't load (" + (code || "error") + "). Try Refresh.";
  }
  // The profit and loss statement's months: since the start (at most what
  // admin_check_range() allows, 25 months), and today on its own.
  const START = "2026-10-01";
  async function load() {
    if (!current || !current.stats) return;
    const be = current.backend;
    const r = currentRange();
    const today = istToday();
    const len = spanDays(r.from, r.to);
    const prev = { from: addDays(r.from, -len), to: addDays(r.from, -1) };
    const args = (x) => ({ from: x.from, to: x.to, includeOwn: state.includeOwn });
    const fil = state.filter;
    const allFrom = START > addDays(today, -790) ? START : addDays(today, -790);
    const seq = ++state.seq;
    $("admRefresh").disabled = true;
    $("admRangeLabel").textContent = (r.from === r.to ? nice(r.from) : nice(r.from) + " – " + nice(r.to)) + " (India time)" + (r.since ? ", since launch" : "") + ", compared with the " + (len === 1 ? "day" : len + " days") + " before";
    banner("");
    const soft = (p) => p.catch(() => null);
    try {
      const [traffic, learning, accounts, money, content, tPrev, lPrev, aPrev, mPrev, acquisition, days, moneyAll, moneyToday, reports, daysPrev, gstAll, landing] = await Promise.all([
        be.adminStats("traffic", args(r)), be.adminStats("learning", args(r)), be.adminStats("accounts", args(r)),
        be.adminStats("money", args(r)), be.adminStats("content", { from: r.from, to: r.to }),
        soft(be.adminStats("traffic", args(prev))), soft(be.adminStats("learning", args(prev))),
        soft(be.adminStats("accounts", args(prev))), soft(be.adminStats("money", args(prev))),
        // M0 (20261123000001_acquisition.sql) and the days (20261203000001_dashboard_days.sql):
        // soft, so the rest shows where the server doesn't have them yet.
        soft(be.adminStats("acquisition", args(r))),
        soft(be.adminStats("days", Object.assign(args(r), fil ? { dim: fil.dim, key: fil.key } : {}))),
        soft(be.adminStats("money", args({ from: allFrom, to: today }))), soft(be.adminStats("money", args({ from: today, to: today }))),
        // Reported problems by exam (Feedback): counted here, the comments are never shown on that tab.
        current.serverReports && be.listReports ? soft(be.listReports()) : null,
        // With a filter, the period before from the same days (the tiles and the chart agree).
        fil ? soft(be.adminStats("days", Object.assign(args(prev), { dim: fil.dim, key: fil.key }))) : null,
        // Meta ads marked "before GST" per month, all of them (20261204000001_cost_gst_base.sql).
        soft(be.adminStats("gst", { from: allFrom, to: today })),
        // The landing funnel (20261210000001_landing_funnel.sql): split by device only (a bare
        // count carries no link to the source or campaign its page load came from).
        !fil || fil.dim === "device" ? soft(be.adminStats("landing", Object.assign(args(r), { paths: landingPaths() }, fil ? { device: fil.key } : {}))) : null,
      ]);
      if (seq !== state.seq) return;
      state.data = { at: Date.now(), range: r, today, traffic, learning, accounts, money, content, acquisition, days, daysPrev, moneyAll, moneyToday, gstAll, reports, landing, filter: fil,
        prev: { traffic: tPrev, learning: lPrev, accounts: aPrev, money: mPrev } };
      fillFilters(traffic);
      renderAll();
      $("admUpdated").textContent = "Updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST · refreshes every 5 min";
      document.body.dataset.statsReady = String(state.seq);
    } catch (e) {
      if (seq !== state.seq) return;
      if (e && e.code === "not-signed-in" && current && current.mode === "server") { showSignIn(current.backend, errorText(e)); return; }
      if (e && e.code === "aal2-required" && current && current.mode === "server") { showSignIn(current.backend, "", await mfaOf(current.backend)); return; }
      banner(errorText(e));
    } finally {
      if (seq === state.seq) $("admRefresh").disabled = false;
    }
  }

  // ── Pieces: KPI tiles, charts, bars, tables ──

  // The change on the period before: green when it went the good way (up,
  // or down for costs: goodDown), red when the other way.
  function delta(cur, prev, isRate, goodDown) {
    let text, dir = 0;
    if (cur == null || prev == null) return null;
    if (isRate) {
      const pts = (cur - prev) * 100;
      text = Math.abs(pts) < 0.05 ? "no change" : (pts > 0 ? "▲ " : "▼ ") + Math.abs(pts).toFixed(1) + " pts";
      dir = pts > 0.05 ? 1 : pts < -0.05 ? -1 : 0;
    } else if (!prev) text = cur ? "new (none before)" : "no change";
    else {
      const ch = (cur - prev) / prev;
      text = Math.abs(ch) < 0.0005 ? "no change" : (ch > 0 ? "▲ " : "▼ ") + Math.abs(ch * 100).toFixed(Math.abs(ch) < 10 ? 1 : 0) + "%";
      dir = Math.abs(ch) < 0.0005 ? 0 : ch > 0 ? 1 : -1;
    }
    if (goodDown) dir = -dir;
    return el("span", { class: "adm-delta" + (dir > 0 ? " up" : dir < 0 ? " down" : ""), title: "Compared with the period before", text });
  }
  // tiles: [{ id, label, value (shown), cur, prev, rate, goodDown, note, neg }]
  function kpis(box, tiles) {
    clear(box);
    for (const t of tiles) {
      if (!t) continue;
      box.appendChild(el("div", { class: "adm-kpi" + (t.neg ? " is-neg" : ""), "data-kpi": t.id }, [
        el("span", { class: "adm-kpi-label", text: t.label }),
        el("span", { class: "adm-kpi-value", text: t.value }),
        t.prev !== undefined ? delta(t.cur, t.prev, t.rate, t.goodDown) : null,
        t.note ? el("span", { class: "adm-kpi-note", text: t.note }) : null,
      ]));
    }
  }
  function legend(box, series) {
    clear(box);
    for (const s of series) box.appendChild(el("span", {}, [el("span", { class: "adm-key " + s.cls }), s.name]));
  }

  // A line chart of daily rows: series [{ key, cls, label, get(row) }].
  function lineChart(box, rows, series, label) {
    clear(box);
    rows = Array.isArray(rows) ? rows : [];
    const any = rows.some(r => series.some(s => num(s.get(r)) > 0));
    if (!rows.length || !any) { box.appendChild(el("p", { class: "adm-empty", text: "Nothing in these dates yet." })); return; }
    const W = Math.max(280, Math.round(box.clientWidth || 640)), H = 220, Lm = 44, R = 12, T = 12, Bm = 28;
    let max = 1;
    for (const r of rows) for (const s of series) max = Math.max(max, num(s.get(r)));
    const step = Math.pow(10, Math.floor(Math.log10(max)));
    let top = Math.ceil(max / step) * step;
    if (top < 10 && top % 2) top += 1;  // a whole number halfway up the axis
    const x = (i) => Lm + (rows.length === 1 ? (W - Lm - R) / 2 : i * (W - Lm - R) / (rows.length - 1));
    const y = (v) => T + (H - T - Bm) * (1 - num(v) / top);
    const s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": label + ", " + rows.length + " days" });
    for (const v of [0, top / 2, top]) {
      s.appendChild(svg("line", { class: "grid", x1: Lm, x2: W - R, y1: y(v), y2: y(v) }));
      const t = svg("text", { x: Lm - 6, y: y(v) + 4, "text-anchor": "end" }); t.textContent = int(v); s.appendChild(t);
    }
    const perDay = rows.length > 1 ? (W - Lm - R) / (rows.length - 1) : W;
    const every = Math.max(1, Math.ceil(64 / perDay)), ticks = [];
    for (let i = 0; i < rows.length; i += every) ticks.push(i);
    const last = rows.length - 1;
    if (ticks[ticks.length - 1] !== last) { if ((last - ticks[ticks.length - 1]) * perDay < 64 && ticks.length > 1) ticks.pop(); ticks.push(last); }
    for (const i of ticks) {
      const t = svg("text", { x: x(i), y: H - 8, "text-anchor": rows.length > 1 && i === 0 ? "start" : rows.length > 1 && i === last ? "end" : "middle" });
      t.textContent = nice(rows[i].day); s.appendChild(t);
    }
    for (const sr of series) {
      s.appendChild(svg("polyline", { class: sr.cls, points: rows.map((r, i) => x(i).toFixed(1) + "," + y(sr.get(r)).toFixed(1)).join(" ") }));
      rows.forEach((r, i) => {
        const c = svg("circle", { class: sr.cls, cx: x(i), cy: y(sr.get(r)), r: rows.length > 45 ? 1.5 : 3 });
        const tt = svg("title"); tt.textContent = nice(r.day) + ": " + int(sr.get(r)) + " " + sr.label; c.appendChild(tt);
        s.appendChild(c);
      });
    }
    box.appendChild(s);
  }

  // Stacked columns (costs by month): cols [{ label, parts: { key: n } }], keys in order.
  function columns(box, cols, keys, names) {
    clear(box);
    if (!cols.length) { box.appendChild(el("p", { class: "adm-empty", text: "No costs in these dates." })); return; }
    const W = Math.max(280, Math.round(box.clientWidth || 480)), H = 200, Lm = 56, R = 8, T = 10, Bm = 26;
    const max = Math.max(1, ...cols.map(c => keys.reduce((t, k) => t + num(c.parts[k]), 0)));
    const bw = Math.min(56, (W - Lm - R) / cols.length * 0.6);
    const y = (v) => T + (H - T - Bm) * (1 - v / max);
    const s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": "Costs by month, " + cols.length + " months" });
    for (const v of [0, max / 2, max]) {
      s.appendChild(svg("line", { class: "grid", x1: Lm, x2: W - R, y1: y(v), y2: y(v) }));
      const t = svg("text", { x: Lm - 6, y: y(v) + 4, "text-anchor": "end" }); t.textContent = inr(Math.round(v)); s.appendChild(t);
    }
    cols.forEach((c, i) => {
      const cx = Lm + (i + 0.5) * (W - Lm - R) / cols.length;
      let acc = 0;
      keys.forEach((k, j) => {
        const v = num(c.parts[k]);
        if (!v) return;
        const r = svg("rect", { class: "s" + (j + 1), x: cx - bw / 2, width: bw, y: y(acc + v), height: Math.max(1, y(acc) - y(acc + v)) });
        const tt = svg("title"); tt.textContent = c.label + ", " + names[k] + ": " + inr(v); r.appendChild(tt);
        s.appendChild(r);
        acc += v;
      });
      const t = svg("text", { x: cx, y: H - 8, "text-anchor": "middle" }); t.textContent = c.label; s.appendChild(t);
    });
    box.appendChild(s);
  }

  // Horizontal bars: items [{ key, label, n, text }], the bar as a share of total.
  function bars(box, items, total, empty) {
    clear(box);
    items = (items || []).filter(x => x);
    if (!items.length) { box.appendChild(el("p", { class: "adm-empty", text: empty || "Nothing in these dates yet." })); return; }
    const t = num(total) || Math.max(1, ...items.map(x => num(x.n)));
    for (const x of items) {
      const fill = el("span", { class: "adm-bar-fill" });
      fill.style.width = Math.max(0, Math.min(100, 100 * num(x.n) / (num(x.max) || t))).toFixed(1) + "%";
      box.appendChild(el("div", { class: "adm-bar", "data-key": x.key }, [
        el("span", { class: "adm-bar-label", text: x.label }),
        el("span", { class: "adm-bar-track", "aria-hidden": "true" }, [fill]),
        el("span", { class: "adm-bar-value", text: x.text != null ? x.text : int(x.n) }),
      ]));
    }
  }

  // A sortable table. cols: [{ key, label, num, fmt(v, row) }]; rows: objects;
  // opts.last(row): rows kept at the bottom whatever the sort (a total's
  // balancing row). The sort of each table (by id) stays while the page is open.
  const tables = {};
  function table(box, id, cols, rows, opts) {
    const o = opts || {};
    tables[id] = { box, cols, rows: rows || [], opts: o };
    drawTable(id);
  }
  function drawTable(id) {
    const { box, cols, rows, opts } = tables[id];
    clear(box);
    if (!rows.length) { box.appendChild(el("p", { class: "adm-empty", text: opts.empty || "Nothing in these dates yet." })); return; }
    const sort = state.sort[id] || opts.sort || null;
    let list = rows.slice();
    if (sort) {
      const c = cols.find(x => x.key === sort.key);
      const val = (r) => (c && c.sortValue ? c.sortValue(r) : r[sort.key]);
      list.sort((a, b) => {
        const x = val(a), y = val(b);
        const r = typeof x === "number" || typeof y === "number" ? num(x) - num(y) : String(x == null ? "" : x).localeCompare(String(y == null ? "" : y));
        return r * sort.dir;
      });
    }
    if (opts.last) list = list.filter(r => !opts.last(r)).concat(list.filter(r => opts.last(r)));
    if (opts.limit) list = list.slice(0, opts.limit);
    const head = el("tr", {}, cols.map(c => {
      const th = el("th", { scope: "col", class: c.num ? "num" : null, "aria-sort": sort && sort.key === c.key ? (sort.dir > 0 ? "ascending" : "descending") : null });
      if (c.nosort) th.textContent = c.label;
      else th.appendChild(el("button", { type: "button", "data-sort": c.key, text: c.label }));
      return th;
    }));
    const body = el("tbody", {}, list.map(r => el("tr", opts.rowAttrs ? opts.rowAttrs(r) : {}, cols.map((c, i) => {
      const v = c.fmt ? c.fmt(r[c.key], r) : r[c.key];
      const cell = el(i === 0 ? "th" : "td", { scope: i === 0 ? "row" : null, class: c.num ? "num" : null });
      if (v instanceof Node) cell.appendChild(v); else cell.textContent = v == null ? "" : String(v);
      return cell;
    }))));
    const t = el("table", { class: "adm-table", id: id }, [opts.caption ? el("caption", { text: opts.caption }) : null, el("thead", {}, [head]), body]);
    t.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sort]");
      if (!b) return;
      const k = b.dataset.sort, cur = state.sort[id] || opts.sort || {};
      const c = cols.find(x => x.key === k);
      state.sort[id] = { key: k, dir: cur.key === k ? -cur.dir : c && c.num ? -1 : 1 };
      drawTable(id);
      const again = document.querySelector("#" + id + ' [data-sort="' + k + '"]');
      if (again) again.focus();
    });
    box.appendChild(el("div", { class: "adm-table-wrap" }, [t]));
  }

  const label = (v) => (v == null || v === "" ? "(none)" : String(v));
  const top = (d, k) => (d && d.top && Array.isArray(d.top[k]) ? d.top[k] : []);
  const examName = (id) => {
    const e = (self.EXAM_CATALOG || []).find(x => x.id === id);
    return e ? String(e.name).replace(/[®™]/g, "") : String(id);
  };
  const T = (d) => (d && d.totals) || {};
  // Sources in plain words (Meta's {{site_source_name}} sends fb, ig, an, msg).
  const SOURCE_NAMES = { fb: "Facebook", facebook: "Facebook", ig: "Instagram", instagram: "Instagram", an: "Meta Audience Network", msg: "Messenger",
    "(direct)": "Direct", "(continued)": "Continued visit", "(unknown source)": "Unknown source", "(not finished)": "Not finished or a test", "google.com": "Google", "www.google.com": "Google", "bing.com": "Bing", "t.co": "X (Twitter)" };
  const SOURCE_CODES = ["fb", "ig", "an", "msg"];  // Meta's short names: shown too, to tell them from a typed "facebook"
  // The rows "Where visits come from" adds to match the Sign-ups tile (sourceRows()).
  const UNKNOWN_SOURCE = "(unknown source)", NOT_SIGNUPS = "(not finished)";
  const ADDED_ROW = (r) => r.key === UNKNOWN_SOURCE || r.key === NOT_SIGNUPS;
  function dimName(dim, k) {
    if (dim === "source") return SOURCE_NAMES[k] ? SOURCE_NAMES[k] + (SOURCE_CODES.includes(k) ? " (" + k + ")" : "") : label(k);
    if (dim === "device") return DEVICE_NAMES[k] || label(k);
    return label(k);
  }
  const DIM_WORDS = { source: "source", campaign: "campaign", device: "device" };
  const step = (tr, k) => ((tr && Array.isArray(tr.funnel) ? tr.funnel : []).find(s => s.step === k) || {});
  const stepCount = (tr, k) => (tr ? num(step(tr, k).events) : null);

  // ── The tabs ──

  function renderAll() {
    const d = state.data;
    if (!d) return;
    const hidden = num(d.traffic && d.traffic.hidden_own);
    $("admHidden").textContent = state.includeOwn ? "Test traffic is included (our own visits, staff and team accounts)." : hidden ? "Hidden: " + int(hidden) + " test visit" + (hidden === 1 ? "" : "s") + "." : "No test visits to hide.";
    renderTraffic(d);
    renderLanding(d);
    renderMoney(d);
    renderCampaigns(d);
    renderPractice(d);
    renderFeedback(d);
    renderAccounts(d);
    renderContentStats(d);
  }

  // Payments are on once a Razorpay key is set in config.js (core/plans.js).
  const paymentsOn = () => !!String((self.SATPREP_CONFIG || {}).RAZORPAY_KEY_ID || "").trim();
  const showPaid = (m) => paymentsOn() || num(m && m.revenue && m.revenue.recorded_all_time) > 0;

  function renderTraffic(d) {
    const tr = d.traffic || {}, t = T(tr), tpr = d.prev.traffic, tp = tpr && T(tpr);
    const a = T(d.accounts), ap = d.prev.accounts && T(d.prev.accounts);
    const m = d.money || {}, mp = d.prev.money;
    const fil = d.filter;
    const daysOk = d.days && Array.isArray(d.days.days);
    const note = $("trFilterNote");
    if (fil) {
      // The tiles add up the same days as the chart (admin_traffic_days: every key,
      // not only the top 50); without them, the top lists.
      const sumDays = (x) => (x && Array.isArray(x.days) ? { events: x.days.reduce((s, y) => s + num(y.f_visits), 0), value: x.days.reduce((s, y) => s + num(y.f_signups), 0) } : null);
      const row = sumDays(d.days) || top(tr, fil.dim).find(x => x.key === fil.key) || {};
      const prow = daysOk ? sumDays(d.daysPrev) : tpr ? top(tpr, fil.dim).find(x => x.key === fil.key) || {} : null;
      const what = DIM_WORDS[fil.dim] + " " + dimName(fil.dim, fil.key);
      note.textContent = "Showing only visits that came from the " + what + ". Page views and practice starts can't be split this way (nothing links them to how a visit arrived), so only visits and sign-ups are shown. Choose All to see everything.";
      note.hidden = false;
      kpis($("trKpis"), [
        { id: "visits", label: "Visits", value: int(row.events), cur: num(row.events), prev: prow ? num(prow.events) : null, note: "Visits that arrived from this " + DIM_WORDS[fil.dim] },
        { id: "signups", label: "Sign-ups during these visits", value: int(row.value), cur: num(row.value), prev: prow ? num(prow.value) : null, note: "Accounts made during that visit" },
        { id: "rate", label: "Visit → sign-up", value: pct(ratio(row.value, row.events)), cur: ratio(row.value, row.events), prev: prow ? ratio(prow.value, prow.events) : null, rate: true, note: "Share of these visits that made an account" },
      ]);
    } else {
      note.hidden = true;
      // Since 21 Nov practice needs an account, so most first answers happen on the landing
      // pages and ad question links (qlink_answered), not in the app (first_question). Summed:
      // each fires at most once per page load (TRACK.once), so the only overlap is a visitor who
      // answers on the landing page and then practises after signing up (counted in both); few,
      // and better than a tile that reads 0 while visitors are answering.
      const answered = (x) => (x ? stepCount(x, "first_question") + stepCount(x, "qlink_answered") : null);
      const practice = answered(tr), pPractice = answered(tpr);
      kpis($("trKpis"), [
        { id: "visits", label: "Visits", value: int(t.page_loads), cur: num(t.page_loads), prev: tp ? num(tp.page_loads) : null, note: "Times someone opened the site" },
        { id: "pageviews", label: "Page views", value: int(t.page_views), cur: num(t.page_views), prev: tp ? num(tp.page_views) : null, note: "Pages looked at, all visits together" },
        { id: "practice", label: "Practice started", value: int(practice), cur: practice, prev: pPractice, note: "Visits that answered a first question, on the landing page or in practice" },
        { id: "signups", label: "Sign-ups", value: int(a.signups), cur: num(a.signups), prev: ap ? num(ap.signups) : null, note: startedNote(a) },
        showPaid(m) ? { id: "paid", label: "Paid", value: int(m.revenue && m.revenue.payments), cur: num(m.revenue && m.revenue.payments), prev: mp ? num(mp.revenue && mp.revenue.payments) : null, note: inr(m.revenue && m.revenue.verified_inr) + " revenue" } : null,
        { id: "rate", label: "Landing → practice", value: pct(ratio(practice, t.page_loads)), cur: ratio(practice, t.page_loads), prev: tp ? ratio(pPractice, tp.page_loads) : null, rate: true, note: "Share of visits that answered a first question, on the landing page or in practice" },
      ]);
    }
    // The daily chart: visits and practice starts (or, with a filter, visits and sign-ups from it).
    // admin_traffic_days has no landing-page answers per day (only first_question), so this line is
    // signed-in practice only and says so; the tiles above add the landing answers.
    const ac = byDay(d.accounts && d.accounts.days);
    const signupsOf = (day) => num(ac[day] && ac[day].email) + num(ac[day] && ac[day].google) + num(ac[day] && ac[day].other);
    let rows, series, cols;
    if (fil && daysOk) {
      rows = d.days.days.map(r => ({ day: r.day, visits: num(r.f_visits), signups: num(r.f_signups) }));
      series = [{ cls: "s1", name: "Visits", label: "visits", get: r => r.visits }, { cls: "s2", name: "Sign-ups during these visits", label: "sign-ups", get: r => r.signups }];
      cols = [["visits", "Visits"], ["signups", "Sign-ups during these visits"]];
      $("trTrendTitle").textContent = "Daily visits and sign-ups from this " + DIM_WORDS[fil.dim];
    } else if (daysOk) {
      rows = d.days.days.map(r => ({ day: r.day, visits: num(r.visits), page_views: num(r.page_views), practice: num(r.practice_starts), signups: signupsOf(r.day) }));
      series = [{ cls: "s1", name: "Visits", label: "visits", get: r => r.visits }, { cls: "s2", name: "Practice started (signed in)", label: "signed-in practice starts", get: r => r.practice }];
      cols = [["visits", "Visits"], ["page_views", "Page views"], ["practice", "Practice started (signed in)"], ["signups", "Sign-ups"]];
      $("trTrendTitle").textContent = "Daily visits and signed-in practice starts";
    } else {
      // The server doesn't have the days yet (20261203000001_dashboard_days.sql): visits and sign-ups.
      rows = (tr.days || []).map(r => ({ day: r.day, visits: num(r.page_loads), page_views: num(r.page_views), signups: signupsOf(r.day) }));
      series = [{ cls: "s1", name: "Visits", label: "visits", get: r => r.visits }, { cls: "s3", name: "Sign-ups", label: "sign-ups", get: r => r.signups }];
      cols = [["visits", "Visits"], ["page_views", "Page views"], ["signups", "Sign-ups"]];
      $("trTrendTitle").textContent = "Daily visits and sign-ups";
    }
    $("trTrendNote").textContent = fil ? "Each day's visits that came this way, and the sign-ups made during them."
      : daysOk ? "How many visits the site had each day, and how many answered a first question in practice after signing in. Answers on the landing page count in the Practice started tile, not in this line."
        : "How many visits the site had each day, and the new accounts. Practice starts per day show here once the server has the dashboard update.";
    legend($("trLegend"), series);
    lineChart($("trTrend"), rows, series, $("trTrendTitle").textContent);
    table($("trTrendTable"), "trTrendTableT", [{ key: "day", label: "Day", fmt: v => nice(v) }].concat(cols.map(([k, l]) => ({ key: k, label: l, num: true, fmt: v => int(v) }))),
      rows.slice().reverse(), { sort: { key: "day", dir: -1 } });
    // From visit to practice: counts, each against the visits. Sign up first
    // (2026-11-21): practice starts only after an account is made, so the
    // account comes before the first question. The 10-question trial's "free
    // limit" step is gone; the free tier's daily limit (core/plans.js, off
    // until the paywall is on) shows in Practice instead.
    const visits = num(t.page_loads);
    // The sign-up steps (20261208000001_funnel_steps.sql; counts, once per page load): shown
    // once the server lists them, so a server without that migration keeps the bars of before.
    const signupSteps = !!(tr && Array.isArray(tr.funnel) && tr.funnel.some(s => s.step === "signup_opened"));
    const stepBar = (key, label) => ({ key, label, n: stepCount(tr, key), text: int(stepCount(tr, key)) + " · " + pct(ratio(stepCount(tr, key), visits)) });
    bars($("trFunnel"), visits ? [
      { key: "landing", label: "Visited the site", n: visits, text: int(visits) },
      { key: "exam_picked", label: "Picked an exam", n: stepCount(tr, "exam_picked"), text: int(stepCount(tr, "exam_picked")) + " · " + pct(ratio(stepCount(tr, "exam_picked"), visits)) },
      ...(signupSteps ? [stepBar("qlink_answered", "Answered a first question on the landing page"), stepBar("signup_opened", "Opened sign-up"), stepBar("signup_submitted", "Pressed Sign up")] : []),
      { key: "signups", label: "Made an account", n: num(a.signups), text: int(a.signups) + " · " + pct(ratio(a.signups, visits)) },
      { key: "first_question", label: "Started practice (signed in)", n: stepCount(tr, "first_question"), text: int(stepCount(tr, "first_question")) + " · " + pct(ratio(stepCount(tr, "first_question"), visits)) },
    ] : [], visits, "No visits in these dates yet.");
    // Where visits come from (all sources, whatever the filter). Its sign-ups add up
    // to the Sign-ups tile: those with no tracked source in "Unknown source".
    const src = sourceRows(top(tr, "source"), a);
    table($("trSources"), "trSourcesTable", [
      { key: "key", label: "Source", fmt: v => dimName("source", v), sortValue: r => dimName("source", r.key) },
      { key: "events", label: "Visits", num: true, fmt: (v, r) => (ADDED_ROW(r) ? "–" : int(v)) },
      { key: "share", label: "Share", num: true, fmt: (v, r) => (ADDED_ROW(r) ? "–" : pct(ratio(r.events, visits))), sortValue: r => num(r.events) },
      { key: "value", label: "Sign-ups", num: true, fmt: v => int(v) }],
      src.rows, { sort: { key: "events", dir: -1 }, last: ADDED_ROW, empty: "No visits in these dates yet." });
    $("trSourcesNote").textContent = src.note;
  }

  // ── The landing funnel (Traffic; core/landing.js, 20261210000001_landing_funnel.sql) ──
  // lp: admin_landing_funnel's { loads, steps: { "<type>:<value>": count } }, all on the landing
  // pages (the scholarship exams', /msse-4/ and /msse-7/). Bare counts, once per page load each, so a row is how many
  // page loads reached that step (not people).
  // Which pages: the pack registry's offered scholarship exams that have a landing (the catalog's
  // tryFive), so a new scholarship exam joins by itself, passed as p_paths (the server's own default
  // is still UPSC and MPSC, now paused, so it is never relied on). The two scholarship pages if the
  // registry isn't there.
  function landingPaths() {
    const cat = Array.isArray(window.EXAM_CATALOG) ? window.EXAM_CATALOG : [];
    const ids = cat.filter(e => e && e.category === "scholarship" && e.tryFive && !e.paused && /^[a-z0-9-]{1,40}$/.test(String(e.id))).map(e => e.id);
    return (ids.length ? ids : ["msse-4", "msse-7"]).slice(0, 20).map(id => "/" + id + "/");
  }
  // Returns { rows, headline }: the steps in order, each with its count, its share of
  // "Landing shown" and how many left before the next step (null when the next is bigger);
  // then the detail rows, which aren't steps and get no "left": the sign-up taps (all, then by
  // place: one page load can tap several, so taps aren't a step), Try again, sign-up errors by
  // kind. headline: completed all five, left in between (shown, not all five), signed up (the
  // sign-up went through on a landing page).
  const LP_PLACES = [[10, "the slim bar's button"], [1, "the lock on Q1"], [2, "the lock on Q2"], [3, "the lock on Q3"], [4, "the lock on Q4"], [5, "the lock on Q5"], [20, "the score card"]];
  const LP_ERRORS = [[1, "email or password not accepted by the form"], [2, "the server refused or failed"], [3, "the email already has an account"], [4, "the consent box was not ticked"]];
  function landingFunnel(lp) {
    const st = (lp && lp.steps) || {};
    const n = (k) => num(st[k]);
    const all = (type) => Object.keys(st).filter(k => k.split(":")[0] === type).reduce((t, k) => t + num(st[k]), 0);
    const seq = [{ key: "loads", label: "Page loads of the landing pages", n: num(lp && lp.loads) }, { key: "lp_shown", label: "Landing shown (Q1 on screen)", n: n("lp_shown:0") }];
    for (let q = 1; q <= 5; q++) {
      if (q > 1) seq.push({ key: "lp_q_shown:" + q, label: "Q" + q + " shown", n: n("lp_q_shown:" + q) });
      seq.push({ key: "lp_answered:" + q, label: "Q" + q + " answered", n: n("lp_answered:" + q) });
    }
    seq.push({ key: "lp_score_shown", label: "Score card shown", n: n("lp_score_shown:0") },
      { key: "signup_opened", label: "Sign-up opened", n: all("signup_opened") },
      { key: "signup_submitted", label: "Create account pressed", n: all("signup_submitted") },
      { key: "signup_created", label: "Sign-up completed", n: all("signup_created") });
    const shown = seq[1].n;
    const rows = seq.map((r, i) => {
      const next = seq[i + 1];
      return Object.assign(r, { share: ratio(r.n, shown), left: next ? (r.n >= next.n ? r.n - next.n : null) : null, step: true });
    });
    const detail = (key, label, v) => ({ key, label, n: v, share: ratio(v, shown), left: null, step: false });
    rows.push(detail("lp_signup_click", "Sign-up or sign-in taps, all buttons (one page load may tap several)", all("lp_signup_click")));
    for (const [v, where] of LP_PLACES) if (n("lp_signup_click:" + v)) rows.push(detail("lp_signup_click:" + v, "Taps on " + where, n("lp_signup_click:" + v)));
    if (n("lp_try_again:0")) rows.push(detail("lp_try_again", "Try again pressed", n("lp_try_again:0")));
    for (const [v, what] of LP_ERRORS) if (n("signup_error:" + v)) rows.push(detail("signup_error:" + v, "Sign-up error: " + what, n("signup_error:" + v)));
    const completed = n("lp_answered:5");
    return { rows, headline: { shown, completed, left: Math.max(0, shown - completed), signedUp: all("signup_created") } };
  }
  function renderLanding(d) {
    const box = $("trLanding"), head = $("trLpHead"), note = $("trLpNote");
    if (!box) return;
    const fil = d.filter;
    if (fil && fil.dim !== "device") {
      clear(box);
      head.textContent = "";
      note.textContent = "The landing's steps can't be split by " + DIM_WORDS[fil.dim] + ": each is a bare count, with nothing linking it to how its visit arrived. Choose All, or a device.";
      return;
    }
    if (!d.landing) {
      clear(box);
      head.textContent = "";
      note.textContent = "The server doesn't count the landing's steps yet (it needs the landing funnel update).";
      return;
    }
    const f = landingFunnel(d.landing), h = f.headline;
    head.textContent = h.shown ? int(h.completed) + " completed all 5, " + int(h.left) + " left in between, " + int(h.signedUp) + " signed up." : "";
    table(box, "trLandingTable", [
      { key: "label", label: "Step", nosort: true, fmt: (v, r) => (r.step ? v : "· " + v) },
      { key: "n", label: "Count", num: true, nosort: true, fmt: v => int(v) },
      { key: "share", label: "% of landing shown", num: true, nosort: true, fmt: (v, r) => (r.key === "loads" ? "–" : pct(v)) },
      { key: "left", label: "Left before the next step", num: true, nosort: true, fmt: (v, r) => (r.step && v != null ? int(v) : "–") }],
      f.rows, { rowAttrs: (r) => ({ "data-key": r.key, class: r.step ? null : "adm-sub" }), empty: "No landing visits in these dates yet." });
    note.textContent = (fil ? "Device: " + dimName("device", fil.key) + " only. " : "") +
      "Everything here happened on the landing pages (" + landingPaths().join(" and ") + "), sign-ups included. Each step counts once per page load, so these are page loads, not people; taps are taps, not a step.";
  }

  // The Sign-ups tile's note: the sign-ups started and not finished, once the
  // server counts them (20261206000001_real_signups.sql).
  function startedNote(a) {
    return a && a.started_not_finished != null ? "Started, not finished: " + int(a.started_not_finished) : "New accounts";
  }

  // The sources' rows: the tracked sign-ups per source (signup_completed in a
  // tab that arrived that way), plus a row for the difference from the real
  // sign-ups (admin_account_stats): "Unknown source" for sign-ups with no
  // tracked source (counting declined, a closed tab, before tracking), or the
  // tracked ones that aren't real sign-ups (email never confirmed, a test).
  // So the column adds up to the Sign-ups tile.
  function sourceRows(list, a) {
    const rows = list.filter(x => num(x.events) > 0 || num(x.value) > 0);
    if (!a || a.signups == null) return { rows, note: "" };  // no account numbers: the tracked sign-ups only
    const signups = num(a && a.signups), tracked = rows.reduce((s, x) => s + num(x.value), 0), diff = signups - tracked;
    if (diff > 0) rows.push({ key: UNKNOWN_SOURCE, events: 0, sessions: 0, value: diff });
    if (diff < 0) rows.push({ key: NOT_SIGNUPS, events: 0, sessions: 0, value: diff });
    const note = !rows.length ? "" : "Sign-ups add up to " + int(signups) + ", the Sign-ups tile." +
      (diff > 0 ? " " + int(diff) + " had no tracked source (visit counting declined, or the visit wasn't counted)." : "") +
      (diff < 0 ? " " + int(-diff) + " tracked sign-up" + (diff === -1 ? " wasn't" : "s weren't") + " finished (email not confirmed) or came from a test address." : "");
    return { rows, note };
  }

  function byDay(rows) { const m = {}; for (const r of rows || []) m[r.day] = r; return m; }

  // ── Money: the month in cards and the profit and loss statement ──
  const GST = 0.18, FEE = 0.02;  // Meta's GST on ad spend; Razorpay's standard fee (+ 18% GST on the fee), an estimate
  const VARIABLE = ["ai", "ads"], FIXED = ["hosting", "email", "domain", "other"], MONTHLY = ["hosting", "email"];
  const beforeGst = (x) => x.category === "ads" && /before\s*gst/i.test(String(x.source || "") + " " + String(x.note || ""));
  const monthOf = (iso) => String(iso).slice(0, 7);
  function prevMonth(ym) { const [y, m] = ym.split("-").map(Number); return m === 1 ? (y - 1) + "-12" : y + "-" + String(m - 1).padStart(2, "0"); }
  const daysIn = (ym) => { const [y, m] = ym.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
  // One column of the statement from a month's (or the whole time's) money lines.
  function pnlCol(cats, gstBase, rev, pays, est) {
    const c = (k) => num(cats[k]);
    const fees = rev * FEE * (1 + GST), gst = gstBase * GST;
    const net = rev - fees, variable = c("ai") + c("ads") + gst, fixed = FIXED.reduce((s, k) => s + c(k), 0);
    return { rev, pays, fees, net, ai: c("ai"), ads: c("ads"), gst, variable, contribution: net - variable,
      hosting: c("hosting"), email: c("email"), domain: c("domain"), other: c("other"), fixed, profit: net - variable - fixed, est: est || {} };
  }
  // gst: admin_cost_gst_base() over the same months (every "before GST" ad cost);
  // without it, the entries admin_money_stats() returns (the newest 500).
  function moneyMonths(all, today, gst) {
    const cm = monthOf(today), pm = prevMonth(cm);
    const costs = Array.isArray(all && all.costs && all.costs.by_month) ? all.costs.by_month : [];
    const revs = Array.isArray(all && all.revenue && all.revenue.by_month) ? all.revenue.by_month : [];
    const entries = Array.isArray(all && all.costs && all.costs.entries) ? all.costs.entries : [];
    const catsOf = (ym) => ((costs.find(x => x.month === ym) || {}).by_category) || {};
    const revOf = (ym) => revs.find(x => x.month === ym) || {};
    const gstMonths = gst && Array.isArray(gst.months) ? gst.months : null;
    const gstOf = (ym) => (gstMonths ? (ym ? num((gstMonths.find(x => x.month === ym) || {}).ads_before_gst) : num(gst.total))
      : entries.filter(x => beforeGst(x) && (!ym || monthOf(x.day) === ym)).reduce((s, x) => s + num(x.amount_inr), 0));
    const col = (ym) => pnlCol(catsOf(ym), gstOf(ym), num(revOf(ym).inr), num(revOf(ym).payments), { fees: num(revOf(ym).inr) > 0 });
    const prev = col(pm), mtd = col(cm);
    // At this pace: the variable lines at the month-to-date daily pace; hosting and
    // email (monthly bills) at last month's amount when this month's is lower (not
    // paid yet); the domain and other bills (often yearly or one-off) as paid so far.
    const dIn = daysIn(cm), dSoFar = Number(today.slice(8, 10)), f = dIn / Math.max(1, dSoFar);
    const pc = {}, pe = { fees: mtd.rev > 0, rev: mtd.rev > 0 };
    for (const k of VARIABLE) { pc[k] = num(catsOf(cm)[k]) * f; pe[k] = pc[k] > 0; }
    for (const k of FIXED) { const a = num(catsOf(cm)[k]), b = MONTHLY.includes(k) ? num(catsOf(pm)[k]) : 0; pc[k] = Math.max(a, b); if (b > a) pe[k] = true; }
    const proj = pnlCol(pc, gstOf(cm) * f, mtd.rev * f, Math.round(mtd.pays * f), pe);
    const allCats = {};
    for (const x of costs) for (const [k, v] of Object.entries(x.by_category || {})) allCats[k] = num(allCats[k]) + num(v);
    const total = pnlCol(allCats, gstOf(null), revs.reduce((s, x) => s + num(x.inr), 0), revs.reduce((s, x) => s + num(x.payments), 0), { fees: revs.some(x => num(x.inr) > 0) });
    const first = [costs[0] && costs[0].month, revs[0] && revs[0].month].filter(Boolean).sort()[0] || cm;
    return { cm, pm, prev, mtd, proj, total, first, dIn, dSoFar, entries };
  }
  function renderPnl(box, mm) {
    clear(box);
    const cols = [
      { key: "prev", head: monthName(mm.pm), c: mm.prev },
      { key: "mtd", head: monthName(mm.cm) + ", to " + nice(state.data.today), c: mm.mtd },
      { key: "proj", head: monthName(mm.cm) + " at this pace", c: mm.proj, proj: true },
      { key: "total", head: "Total since " + monthName(mm.first), c: mm.total },
    ];
    const money = sinr;
    const head = el("tr", {}, [el("th", { scope: "col", text: "" })].concat(cols.map(c => el("th", { scope: "col", class: c.proj ? "proj" : null, text: c.head }))));
    const rows = [];
    const line = (cls, name, get, opt) => {
      const o = opt || {};
      rows.push(el("tr", { class: cls, "data-line": o.id || null }, [el("th", { scope: "row", text: name })].concat(cols.map(c => {
        if (cls === "head") return el("td", { class: c.proj ? "proj" : null });
        const v = get(c.c);
        const cell = el("td", { class: [c.proj ? "proj" : "", v < -0.005 && o.signed ? "neg" : ""].join(" ").trim() || null, text: o.pct ? v : money(v) });
        if (o.est && o.est(c.c)) cell.appendChild(el("span", { class: "est", text: "est." }));
        return cell;
      }))));
    };
    line("head", "Revenue");
    line("item", "Payments (verified)", c => c.rev, { id: "revenue", est: c => c.est.rev });
    line("item", "Razorpay fees (2% + GST)", c => -c.fees, { id: "fees", est: c => c.est.fees });
    line("sub", "Net revenue", c => c.net, { id: "net", signed: true });
    line("head", "Variable costs");
    line("item", "AI (Claude)", c => c.ai, { id: "ai", est: c => c.est.ai });
    line("item", "Meta ads", c => c.ads, { id: "ads", est: c => c.est.ads });
    line("item", "Meta ads GST (18%)", c => c.gst, { id: "gst", est: c => c.gst > 0 });
    line("sub", "Contribution", c => c.contribution, { id: "contribution", signed: true });
    line("head", "Fixed costs");
    line("item", "Hosting", c => c.hosting, { id: "hosting", est: c => c.est.hosting });
    line("item", "Email", c => c.email, { id: "email", est: c => c.est.email });
    line("item", "Domain", c => c.domain, { id: "domain", est: c => c.est.domain });
    line("item", "Other", c => c.other, { id: "other", est: c => c.est.other });
    line("profit", "Operating profit", c => c.profit, { id: "profit", signed: true });
    line("pct", "Margin", c => (c.rev > 0 ? pct(c.profit / c.rev) : "–"), { id: "margin", pct: true });
    box.appendChild(el("div", { class: "adm-table-wrap" }, [el("table", { class: "adm-pnl", id: "mnPnlTable" }, [el("thead", {}, [head]), el("tbody", {}, rows)])]));
  }

  function renderMoney(d) {
    const m = d.money || {}, c = m.costs || {}, rv = m.revenue || {}, mp = d.prev.money || null;
    $("mnForm").elements.day.max = d.today;  // costs up to today (the statement reads to today)
    const pay = $("mnPayments");
    pay.hidden = paymentsOn() && num(rv.recorded_all_time) > 0;
    pay.textContent = paymentsOn() ? "No verified payments yet." : "Payments are off: plans aren't on sale, so there is no revenue to show. Revenue here will be payments the server verified with Razorpay only.";
    // This month in cards and the statement (from the months since the start).
    if (d.moneyAll) {
      const mm = moneyMonths(d.moneyAll, d.today, d.gstAll);
      const t = d.moneyToday || {};
      const todayList = (t.costs && Array.isArray(t.costs.entries)) ? t.costs.entries : mm.entries.filter(x => String(x.day).slice(0, 10) === d.today);
      const todayCats = {};
      for (const x of todayList) todayCats[x.category] = num(todayCats[x.category]) + num(x.amount_inr);
      const todayGst = todayList.filter(beforeGst).reduce((s, x) => s + num(x.amount_inr), 0);
      const today = pnlCol(todayCats, todayGst, num(t.revenue && t.revenue.verified_inr), 0);
      const profitToday = today.net - today.ai - today.ads - today.gst - mm.proj.fixed / mm.dIn;
      kpis($("mnTopKpis"), [
        { id: "profit-today", label: "Profit today", value: sinr(profitToday), neg: profitToday < -0.005,
          note: "Today's revenue, less today's AI and ad costs and one day's share of this month's bills" },
        { id: "profit-month", label: "Operating profit this month", value: sinr(mm.mtd.profit), neg: mm.mtd.profit < -0.005,
          note: "So far in " + monthName(mm.cm) + " (" + mm.dSoFar + " of " + mm.dIn + " days)" },
        { id: "pace", label: "This month at this pace", value: sinr(mm.proj.profit), neg: mm.proj.profit < -0.005,
          note: "If the rest of the month goes like the days so far (est.)" },
        { id: "revenue-month", label: "Revenue this month", value: inr(mm.mtd.rev), note: paymentsOn() || mm.mtd.pays ? int(mm.mtd.pays) + " payment" + (mm.mtd.pays === 1 ? "" : "s") + " verified" : "Payments are off" },
      ]);
      renderPnl($("mnPnl"), mm);
    } else {
      clear($("mnTopKpis"));
      clear($("mnPnl")).appendChild(el("p", { class: "adm-empty", text: "The statement couldn't load. Try Refresh." }));
    }
    kpis($("mnKpis"), [
      { id: "costs", label: "Costs", value: inr(c.total), cur: num(c.total), prev: mp ? num(mp.costs && mp.costs.total) : null, goodDown: true, note: "Everything in the cost list for these dates" },
      { id: "revenue", label: "Revenue (verified)", value: inr(rv.verified_inr), note: int(rv.payments) + " payment" + (num(rv.payments) === 1 ? "" : "s") },
      { id: "per-signup", label: "Cost per sign-up", value: m.cost_per_signup == null ? "–" : inr(m.cost_per_signup), note: int(m.signups) + " sign-ups" },
      { id: "per-learner", label: "Cost per student who practised", value: m.cost_per_learner == null ? "–" : inr(m.cost_per_learner), note: int(m.learners) + " students with an account" },
    ]);
    const keys = (B.COST_CATEGORIES || Object.keys(CATEGORY_NAMES));
    const months = Array.isArray(c.by_month) ? c.by_month : [];
    const leg = clear($("mnLegend"));
    if (months.length) keys.forEach((k, j) => leg.appendChild(el("span", {}, [el("span", { class: "adm-key s" + (j + 1) }), CATEGORY_NAMES[k]])));
    columns($("mnChart"), months.map(x => ({ label: monthName(x.month), parts: x.by_category || {} })), keys, CATEGORY_NAMES);
    table($("mnMonths"), "mnMonthsTable", [{ key: "month", label: "Month", fmt: v => monthName(v) }]
      .concat(keys.map(k => ({ key: k, label: CATEGORY_NAMES[k], num: true, fmt: (v, r) => (num(r.by_category && r.by_category[k]) ? inr(r.by_category[k]) : ""), sortValue: r => num(r.by_category && r.by_category[k]) })))
      .concat([{ key: "total", label: "Total", num: true, fmt: v => inr(v) }]),
      months, { sort: { key: "month", dir: -1 }, empty: "No costs in these dates. Add one with the form." });
    const entries = Array.isArray(c.entries) ? c.entries : [];
    table($("mnEntries"), "mnEntriesTable", [
      { key: "day", label: "Day", fmt: v => nice(String(v).slice(0, 10)) },
      { key: "category", label: "Category", fmt: v => CATEGORY_NAMES[v] || v },
      { key: "amount_inr", label: "Amount", num: true, fmt: v => inr(v), sortValue: r => num(r.amount_inr) },
      { key: "source", label: "Source" },
      { key: "note", label: "Note" },
      { key: "id", label: "", nosort: true, fmt: v => el("button", { type: "button", class: "btn btn-secondary btn-small", "data-cost-delete": v, text: "Remove" }) }],
      entries, { sort: { key: "day", dir: -1 }, empty: num(c.entries_all_time) ? "No costs in these dates." : "No costs yet. Add the first one with the form above: what you paid for AI, ads, hosting, email or the domain.",
        rowAttrs: r => ({ "data-cost": r.id }) });
  }
  $("mnForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget, msg = $("mnFormMsg");
    const cost = { day: f.elements.day.value, category: f.elements.category.value, amount: f.elements.amount.value, source: f.elements.source.value, note: f.elements.note.value };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cost.day)) { msg.textContent = "Choose the day you paid."; return; }
    // Up to today: the statement and the cards read the ledger to today, so a cost counts on the day it was paid.
    if (cost.day > istToday()) { msg.textContent = "Choose today or an earlier day: add a cost on the day you pay it."; return; }
    if (!(Number(cost.amount) > 0)) { msg.textContent = "Enter the amount in rupees (up to 2 decimals)."; return; }
    const go = f.querySelector("button[type=submit]");
    go.disabled = true;
    try {
      await current.backend.addCost(cost);
      msg.textContent = "Added: " + (CATEGORY_NAMES[cost.category] || cost.category) + ", " + inr(cost.amount) + ".";
      f.elements.amount.value = ""; f.elements.source.value = ""; f.elements.note.value = "";
      await load();
    } catch (err) {
      msg.textContent = err && err.code === "invalid" ? "Check the day (at most a month ahead), the amount (more than 0, 2 decimals) and the text (source 80, note 300 characters)." : "That didn't save (" + (err && err.code || "error") + ").";
    } finally { go.disabled = false; }
  });
  $("mnEntries").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-cost-delete]");
    if (!b || !current) return;
    if (!window.confirm("Remove this cost?")) return;
    b.disabled = true;
    try { await current.backend.deleteCost(Number(b.dataset.costDelete)); $("mnFormMsg").textContent = "Removed."; await load(); }
    catch (err) { $("mnFormMsg").textContent = "That didn't remove (" + (err && err.code || "error") + ")."; b.disabled = false; }
  });

  // ── Campaigns: visits (the campaign tag on the visit's first page) and the
  // sign-ups through the campaign's link (admin_acquisition_stats: the same
  // sign-ups as the Traffic tile; those deleted since, tags gone, in an
  // "Unknown source" row) ──
  function renderCampaigns(d) {
    const tr = d.traffic || {}, q = d.acquisition;
    const by = {};
    const row = (k) => (by[k == null ? "" : k] = by[k == null ? "" : k] || { campaign: k == null ? null : k, visits: 0, signups: 0, confirmed: 0, activated: null });
    let tagged = 0;
    for (const x of top(tr, "campaign")) { row(x.key).visits += num(x.events); tagged += num(x.events); }
    for (const x of (q && Array.isArray(q.rows) ? q.rows : [])) {
      const r = row(x.unknown ? UNKNOWN_SOURCE : x.campaign);
      r.signups += num(x.signups); r.confirmed += num(x.confirmed);
      if (x.activated != null) r.activated = num(r.activated) + num(x.activated);
    }
    const untagged = Math.max(0, num(T(tr).page_loads) - tagged);
    if (untagged || by[""]) row(null).visits = untagged;
    const rows = Object.values(by);
    const named = rows.filter(r => r.campaign != null && r.campaign !== UNKNOWN_SOURCE && r.visits >= 30 && r.signups > 0);
    const best = named.sort((a, b) => b.signups / b.visits - a.signups / a.visits || b.signups - a.signups)[0];
    table($("cpTable"), "cpTableT", [
      { key: "campaign", label: "Campaign", sortValue: r => (r.campaign == null ? "~" : r.campaign === UNKNOWN_SOURCE ? "~~" : r.campaign),
        fmt: (v, r) => el("span", {}, [v == null ? "No campaign (direct, search, other sites)" : v === UNKNOWN_SOURCE ? "Unknown source (account deleted since)" : String(v),
          best && r === best ? el("span", { class: "adm-badge best", text: "Best" }) : null]) },
      { key: "visits", label: "Visits", num: true, fmt: (v, r) => (r.campaign === UNKNOWN_SOURCE ? "–" : int(v)) },
      { key: "signups", label: "Sign-ups", num: true, fmt: v => (q ? int(v) : "–") },
      { key: "rate", label: "Visit → sign-up", num: true, sortValue: r => ratio(r.signups, r.visits) || 0, fmt: (v, r) => (q && r.campaign !== UNKNOWN_SOURCE ? pct(ratio(r.signups, r.visits)) : "–") },
      { key: "activated", label: "Practised in the first day", num: true, sortValue: r => (r.activated == null ? -1 : r.activated), fmt: v => (v == null ? "–" : int(v)) }],
      rows.filter(r => r.visits || r.signups), { sort: { key: "visits", dir: -1 }, last: r => r.campaign === UNKNOWN_SOURCE, empty: "No visits in these dates yet.", rowAttrs: r => ({ "data-campaign": r.campaign == null ? "" : r.campaign }) });
    $("cpNote").textContent = (q ? "Sign-ups: the same as the Sign-ups tile (email confirmed or Google, birth year given), by the campaign of the link they arrived through, on the day the sign-up was finished. Practised in the first day: finished a practice set by the end of the next day (tagged sign-ups only). "
      : "Sign-ups by campaign aren't available from the server yet. ") + "Payments aren't linked to campaigns, so there is no paid or revenue column; ad spend per campaign is in Meta Ads Manager.";
    renderAcquisition(q);
  }

  // M0: adult sign-ups per source x campaign x ad (our links' utm tags, saved
  // on adults' new accounts), and for the tagged ones how many finished a
  // practice set by the day after (admin_acquisition_stats; untagged: sign-ups
  // only, activated null). Values are textContent, as elsewhere.
  function renderAcquisition(q) {
    const box = $("acAcq");
    if (!box) return;
    if (!q) { clear(box); $("acAcqNote").textContent = ""; box.appendChild(el("p", { class: "adm-empty", text: "Not available yet (the server doesn't have it)." })); return; }
    const t = T(q);
    $("acAcqNote").textContent = int(t.tagged_signups) + " of " + int(t.signups) + " sign-ups came through one of our tagged links; " + int(t.tagged_activated) + " practised in the first day. " +
      (num(t.unknown_signups) ? int(t.unknown_signups) + " were deleted since, so their tags are gone (Unknown source). " : "") +
      "Tags are cleared 90 days after sign-up, so older sign-ups show as (none).";
    table(box, "acAcqTable", [
      { key: "source", label: "Source", fmt: (v, r) => (r.unknown ? "Unknown source" : label(v)) },
      { key: "campaign", label: "Campaign", fmt: (v, r) => (r.unknown ? "–" : label(v)) },
      { key: "content", label: "Ad", fmt: (v, r) => (r.unknown ? "–" : label(v)) },
      { key: "signups", label: "Sign-ups", num: true, fmt: v => int(v) },
      { key: "activated", label: "Practised", num: true, fmt: v => (v == null ? "–" : int(v)) },
      { key: "rate", label: "Rate", num: true, sortValue: r => (r.activated == null ? -1 : ratio(r.activated, r.signups)), fmt: (v, r) => (r.activated == null ? "–" : pct(ratio(r.activated, r.signups))) }],
      Array.isArray(q.rows) ? q.rows : [], { sort: { key: "signups", dir: -1 }, last: r => !!r.unknown, empty: "No sign-ups in these dates." });
  }

  // ── Practice: synced progress (signed-in students) and the visit counts ──
  function renderPractice(d) {
    const l = d.learning || {}, t = T(l), lp = d.prev.learning && T(d.prev.learning), act = l.active || {};
    const tr = d.traffic || {}, tpr = d.prev.traffic;
    const starts = stepCount(tr, "first_question"), limit = stepCount(tr, "free_limit_reached");
    kpis($("lnKpis"), [
      { id: "learners", label: "Students who practised", value: int(t.learners), cur: num(t.learners), prev: lp ? num(lp.learners) : null, note: "With an account, in these dates" },
      { id: "questions", label: "Questions answered", value: int(t.questions), cur: num(t.questions), prev: lp ? num(lp.questions) : null, note: "By students with an account" },
      { id: "sets", label: "Practice sets finished", value: int(t.sets), cur: num(t.sets), prev: lp ? num(lp.sets) : null, note: "Scored sets, students with an account" },
      { id: "minutes", label: "Practice minutes", value: int(t.minutes), cur: num(t.minutes), prev: lp ? num(lp.minutes) : null, note: "Time spent practising" },
      { id: "starts", label: "Practice started (signed in)", value: int(starts), cur: starts, prev: stepCount(tpr, "first_question"), note: "Visits that answered a first question in practice (practice needs an account since 21 Nov 2026; earlier days include the 10-question trial). Answers on the landing page count in Traffic's Practice started tile" },
      { id: "limit", label: "Hit the free limit", value: int(limit), cur: limit, prev: stepCount(tpr, "free_limit_reached"), note: pct(ratio(limit, starts)) + " of practice starts. Since 21 Nov 2026 only the free tier's daily limit (when the paywall is on); earlier days include the 10-question trial" },
      { id: "mau", label: "Active in the last 30 days", value: int(act.monthly), note: int(act.weekly) + " in the last 7 days" },
    ]);
    lineChart($("lnTrend"), l.days, [
      { cls: "s1", label: "students who practised", get: r => r.learners }, { cls: "s2", label: "practice sets finished", get: r => r.sets }],
      "Students who practised and practice sets finished per day");
    table($("lnDays"), "lnDaysTable", [
      { key: "day", label: "Day", fmt: v => nice(v) },
      { key: "learners", label: "Students", num: true, fmt: v => int(v) },
      { key: "questions", label: "Questions", num: true, fmt: v => int(v) },
      { key: "sets", label: "Sets", num: true, fmt: v => int(v) },
      { key: "minutes", label: "Minutes", num: true, fmt: v => int(v) }],
      (l.days || []).slice().reverse(), { sort: { key: "day", dir: -1 } });
    const ex = {};
    const at = (k) => (ex[k] = ex[k] || { exam: k, picked: 0, learners: 0, sets: 0, tests: 0, vsets: 0, vmocks: 0 });
    for (const x of Array.isArray(l.by_exam) ? l.by_exam : []) Object.assign(at(x.exam), { learners: num(x.learners), sets: num(x.sets), tests: num(x.sat_full_tests) });
    for (const x of top(tr, "exam")) Object.assign(at(x.key), { picked: num(x.events), vsets: num(x.value) });
    for (const x of top(tr, "mock")) at(x.key).vmocks = num(x.events);
    renderMsse(ex);
    const only = examFilter();
    table($("lnExams"), "lnExamsTable", [
      { key: "exam", label: "Exam", fmt: v => examName(v), sortValue: r => examName(r.exam) },
      { key: "picked", label: "Picked", num: true, fmt: v => int(v) },
      { key: "vsets", label: "Sets finished", num: true, fmt: v => int(v) },
      { key: "vmocks", label: "Mocks finished", num: true, fmt: v => int(v) },
      { key: "learners", label: "Students", num: true, fmt: v => int(v) },
      { key: "sets", label: "Scored sets (accounts)", num: true, fmt: v => int(v) }],
      Object.values(ex).filter(r => !only || only.includes(r.exam)), { sort: { key: "picked", dir: -1 }, rowAttrs: r => ({ "data-exam": r.exam }) });
  }
  // The scholarship exams side by side (site_events.exam through the per-exam counts above).
  const MSSE = [["msse-4", "Class 4"], ["msse-7", "Class 7"]];
  const EXAM_FILTERS = { "": null, msse: ["msse-4", "msse-7"], "msse-4": ["msse-4"], "msse-7": ["msse-7"] };
  function examFilter() { const s = $("lnExamPick"); return s ? EXAM_FILTERS[s.value] || null : null; }
  function renderMsse(ex) {
    const box = $("lnMsse");
    if (!box) return;
    const z = { picked: 0, vsets: 0, vmocks: 0, learners: 0, sets: 0 };
    const tiles = [];
    for (const [id, name] of MSSE) {
      const r = Object.assign({}, z, ex[id] || {});
      tiles.push({ id: id + "-picked", label: name + ": picked", value: int(r.picked), note: "Counted visits that opened it" });
      tiles.push({ id: id + "-sets", label: name + ": sets finished", value: int(r.vsets), note: int(r.vmocks) + " mock" + (r.vmocks === 1 ? "" : "s") + " or full papers finished" });
      tiles.push({ id: id + "-students", label: name + ": students", value: int(r.learners), note: int(r.sets) + " scored set" + (r.sets === 1 ? "" : "s") + " (accounts)" });
    }
    kpis(box, tiles);
  }

  // ── Feedback: "Report a problem" (counts; the comments stay on the Content tab) ──
  function renderFeedback(d) {
    const c = d.content || {}, rp = c.reports || {}, it = c.items || {};
    const inDates = (c.days || []).reduce((s, x) => s + num(x.reports), 0);
    kpis($("fbKpis"), [
      { id: "new", label: "Reports in these dates", value: int(inDates), note: "Times a student pressed Report a problem" },
      { id: "open", label: "Open", value: int(rp.open), note: int(it.open) + " question" + (num(it.open) === 1 ? "" : "s") + " to look at" },
      { id: "triaged", label: "Being looked at", value: int(rp.triaged), note: int(it.triaged) + " question" + (num(it.triaged) === 1 ? "" : "s") },
      { id: "fixed", label: "Fixed", value: int(rp.fixed), note: int(it.fixed) + " question" + (num(it.fixed) === 1 ? "" : "s") + " corrected" },
    ]);
    lineChart($("fbTrend"), c.days, [{ cls: "s1", label: "reports", get: r => r.reports }], "Reports per day");
    table($("fbDays"), "fbDaysTable", [{ key: "day", label: "Day", fmt: v => nice(v) }, { key: "reports", label: "Reports", num: true, fmt: v => int(v) }],
      (c.days || []).slice().reverse(), { sort: { key: "day", dir: -1 } });
    const reasons = Object.entries(c.reasons || {}).sort((x, y) => y[1] - x[1]);
    const rTotal = reasons.reduce((s, x) => s + num(x[1]), 0);
    bars($("fbReasons"), reasons.map(([k, n]) => ({ key: k, label: REASON_NAMES[k] || k, n, text: int(n) + " · " + pct(ratio(n, rTotal)) })), rTotal, "No open reports.");
    // By exam: the report groups' packs (a question used in two exams counts in both).
    const ex = {};
    for (const g of Array.isArray(d.reports) ? d.reports : []) {
      for (const p of new Set(Array.isArray(g.packs) && g.packs.length ? g.packs : ["(unknown)"])) {
        const r = (ex[p] = ex[p] || { exam: p, reports: 0, open: 0 });
        r.reports += num(g.count); r.open += num(g.open);
      }
    }
    table($("fbExams"), "fbExamsTable", [
      { key: "exam", label: "Exam", fmt: v => examName(v), sortValue: r => examName(r.exam) },
      { key: "reports", label: "Reports", num: true, fmt: v => int(v) },
      { key: "open", label: "Still open", num: true, fmt: v => int(v) }],
      Object.values(ex), { sort: { key: "reports", dir: -1 }, empty: d.reports ? "No reports yet." : "Not available here.", rowAttrs: r => ({ "data-exam": r.exam }) });
    table($("fbTop"), "fbTopTable", [
      { key: "item", label: "Question" },
      { key: "open", label: "Open reports", num: true, fmt: v => int(v) },
      { key: "reports", label: "All reports", num: true, fmt: v => int(v) }], Array.isArray(c.top_open) ? c.top_open : [], { sort: { key: "open", dir: -1 }, empty: "No open reports." });
  }

  // ── More reports: sign-ups and accounts, visit details ──
  function renderAccounts(d) {
    const a = d.accounts || {}, t = T(a), ap = d.prev.accounts && T(d.prev.accounts), now = a.now || {};
    kpis($("acKpis"), [
      { id: "signups", label: "Sign-ups", value: int(t.signups), cur: num(t.signups), prev: ap ? num(ap.signups) : null, note: "New accounts finished in these dates" },
      { id: "email", label: "With email", value: int(t.email), note: pct(ratio(t.email, t.signups)) + " of sign-ups" },
      { id: "google", label: "With Google", value: int(t.google), note: pct(ratio(t.google, t.signups)) + " of sign-ups" },
      { id: "deleted", label: "Accounts deleted", value: int(t.deleted), cur: num(t.deleted), prev: ap ? num(ap.deleted) : null, goodDown: true, note: "Closed by their owners" },
      t.started_not_finished != null
        ? { id: "unfinished", label: "Started, not finished", value: int(t.started_not_finished), note: int(t.unfinished_signups_deleted) + " removed, " + int(t.still_unfinished) + " still open: no confirmed email or no birth year" }
        : { id: "unfinished", label: "Unfinished sign-ups removed", value: int(t.unfinished_signups_deleted), note: "Started with Google or an email link, no birth year given" },
      { id: "accounts", label: "Accounts now", value: int(now.accounts), note: int(now.active_30d) + " active in the last 30 days" },
      { id: "held", label: "Held (under-18 or family)", value: int(now.held), note: int(now.parents) + " parent and " + int(now.children) + " child accounts" },
      { id: "pending", label: "Sign-ups not finished", value: int(now.unfinished), note: "No birth year yet; removed after a day" },
    ]);
    lineChart($("acTrend"), a.days, [
      { cls: "s1", label: "email sign-ups", get: r => r.email }, { cls: "s2", label: "Google sign-ups", get: r => r.google }, { cls: "s3", label: "deleted", get: r => r.deleted }],
      "Sign-ups and deletions per day");
    $("acNote").textContent = "New accounts each day by how they signed up (counted on the day the email was confirmed and the birth year given), and accounts deleted. Staff, team accounts and test addresses are left out unless test traffic is shown.";
    table($("acDays"), "acDaysTable", [
      { key: "day", label: "Day", fmt: v => nice(v) },
      { key: "email", label: "Email", num: true, fmt: v => int(v) },
      { key: "google", label: "Google", num: true, fmt: v => int(v) },
      { key: "other", label: "Other", num: true, fmt: v => int(v) },
      { key: "deleted", label: "Deleted", num: true, fmt: v => int(v) },
      { key: "unfinished_signups_deleted", label: "Unfinished removed", num: true, fmt: v => int(v) }],
      (a.days || []).slice().reverse(), { sort: { key: "day", dir: -1 } });
    renderVisitDetails(d);
  }

  function renderVisitDetails(d) {
    const tr = d.traffic || {}, t = T(tr), tp = d.prev.traffic && T(d.prev.traffic);
    kpis($("vdKpis"), [
      { id: "adult-visits", label: "Fully counted visits", value: int(t.sessions), cur: num(t.sessions), prev: tp ? num(tp.sessions) : null, note: "Visits where someone signed in, or gave a birth year at sign-up" },
      { id: "returning", label: "Returning", value: pct(ratio(t.returning_sessions, t.sessions)), cur: ratio(t.returning_sessions, t.sessions), prev: tp ? ratio(tp.returning_sessions, tp.sessions) : null, rate: true, note: "Of those, from a browser seen before" },
      { id: "median", label: "Typical time on site", value: dur(t.engaged_median_seconds), note: "Median" + (num(t.median_days) && d.range && num(t.median_days) < spanDays(d.range.from, d.range.to) ? ", from the last 90 days only" : "") + "; average " + dur(t.engaged_avg_seconds) },
      { id: "hours", label: "Hours on site", value: (num(t.engaged_seconds) / 3600).toFixed(1), note: "All fully counted visits together" },
    ]);
    table($("trPages"), "trPagesTable", [
      { key: "key", label: "Page", fmt: v => label(v) },
      { key: "events", label: "Page views", num: true, fmt: v => int(v) }], top(tr, "page"), { sort: { key: "events", dir: -1 }, limit: 15 });
    const eng = top(tr, "engaged");
    bars($("trEngaged"), Object.keys(ENGAGED_NAMES).map(k => eng.find(x => x.key === k) || { key: k, sessions: 0 }).map(x => ({ key: x.key, label: ENGAGED_NAMES[x.key], n: x.sessions, text: int(x.sessions) })),
      eng.reduce((s, x) => s + num(x.sessions), 0));
    const total = num(t.page_loads), adults = num(t.sessions);
    bars($("trDevice"), top(tr, "device").map(x => ({ key: x.key, label: DEVICE_NAMES[x.key] || label(x.key), n: x.events, text: int(x.events) + " · " + pct(ratio(x.events, total)) })), total);
    bars($("trLang"), top(tr, "lang").slice(0, 10).map(x => ({ key: x.key, label: label(x.key), n: x.sessions, text: int(x.sessions) + " · " + pct(ratio(x.sessions, adults)) })), adults, "No fully counted visits in these dates yet.");
    let names = null;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (_) {}
    bars($("trCountry"), top(tr, "country").slice(0, 10).map(x => {
      let n = label(x.key);
      if (names && /^[A-Z]{2}$/.test(x.key)) { try { n = names.of(x.key) || x.key; } catch (_) {} }
      return { key: x.key, label: n, n: x.events, text: int(x.events) + " · " + pct(ratio(x.events, total)) };
    }), total);
    const tagCols = (first) => [{ key: "key", label: first, fmt: v => label(v) }, { key: "events", label: "Visits", num: true, fmt: v => int(v) }, { key: "value", label: "Sign-ups", num: true, fmt: v => int(v) }];
    table($("trRefs"), "trRefsTable", tagCols("Site"), top(tr, "ref"), { sort: { key: "events", dir: -1 }, empty: "No visits from other sites yet." });
    table($("trContents"), "trContentsTable", tagCols("Ad"), top(tr, "content"), { sort: { key: "events", dir: -1 }, empty: "No visits with an ad tag yet." });
    table($("trMediums"), "trMediumsTable", tagCols("Medium"), mediumRows(top(tr, "medium")), { sort: { key: "events", dir: -1 }, empty: "No visits with a medium tag yet." });
  }

  // Campaign v2 tags its ads utm_medium=paid_social, the starter ads use paid
  // (core/landing.js PAID_MEDIA): both are paid ads, so the Medium table shows
  // one "paid" row with their visits and sign-ups added together.
  function mediumRows(rows) {
    const out = [];
    let paid = null;
    for (const r of rows) {
      const k = String(r && r.key == null ? "" : r.key).toLowerCase();
      if (k !== "paid" && k !== "paid_social") { out.push(r); continue; }
      if (!paid) out.push(paid = { key: "paid", events: 0, value: 0 });
      paid.events += num(r.events);
      paid.value += num(r.value);
      if (r.sessions != null) paid.sessions = num(paid.sessions) + num(r.sessions);
    }
    return out;
  }

  // ── Team accounts (More reports): emails come masked from the server; every
  // value goes in as text ──
  const TEAM_REASONS = { "no-account": "No account has that email.", staff: "That's an admin account: it's already left out.", already: "That account is already on the team list." };
  async function renderTeam() {
    const box = $("acTeam");
    if (!current || !current.stats || !current.backend.listTeam) { $("acTeamCard").hidden = true; return; }
    let list = [];
    try { list = await current.backend.listTeam(); }
    catch (err) { clear(box).appendChild(el("p", { class: "adm-empty", text: "The team list couldn't load (" + (err && err.code || "error") + ")." })); return; }
    table(box, "acTeamTable", [
      { key: "email", label: "Account" },
      { key: "note", label: "Note" },
      { key: "added_at", label: "Added", fmt: (v, r) => (r.by_domain ? "always (@examstdy.com)" : nice(String(v || "").slice(0, 10))) },
      { key: "user_id", label: "", nosort: true, fmt: (v, r) => (r.by_domain ? "" : el("button", { type: "button", class: "btn btn-secondary btn-small", "data-team-remove": v, text: "Remove" })) }],
      list, { sort: { key: "added_at", dir: -1 }, empty: "No team accounts yet.", rowAttrs: r => ({ "data-team": r.user_id }) });
  }
  $("acTeamForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget, msg = $("acTeamMsg");
    const go = f.querySelector("button[type=submit]");
    go.disabled = true;
    try {
      const r = await current.backend.addTeam(f.elements.email.value, f.elements.note.value);
      msg.textContent = r && r.ok ? "Added. Its numbers are left out from now on." : TEAM_REASONS[r && r.reason] || "That didn't save.";
      if (r && r.ok) { f.elements.email.value = ""; f.elements.note.value = ""; await renderTeam(); await load(); }
    } catch (err) {
      msg.textContent = err && err.code === "invalid" ? "Enter the account's email (and a note of at most 200 characters)." : "That didn't save (" + (err && err.code || "error") + ").";
    } finally { go.disabled = false; }
  });
  $("acTeam").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-team-remove]");
    if (!b || !current) return;
    if (!window.confirm("Take this account off the team list? Its numbers count again.")) return;
    b.disabled = true;
    try { await current.backend.removeTeam(b.dataset.teamRemove); $("acTeamMsg").textContent = "Removed from the team list."; await renderTeam(); await load(); }
    catch (err) { $("acTeamMsg").textContent = "That didn't remove (" + (err && err.code || "error") + ")."; b.disabled = false; }
  });

  function renderContentStats(d) {
    const c = d.content || {}, rp = c.reports || {}, it = c.items || {};
    kpis($("ctKpis"), [
      { id: "open", label: "Open items", value: int(it.open), note: int(rp.open) + " open reports" },
      { id: "triaged", label: "Being looked at", value: int(it.triaged), note: int(rp.triaged) + " reports" },
      { id: "fixed", label: "Fixed", value: int(it.fixed), note: int(rp.fixed) + " reports" },
      { id: "new", label: "Reports in these dates", value: int((c.days || []).reduce((s, x) => s + num(x.reports), 0)) },
    ]);
    const reasons = Object.entries(c.reasons || {}).sort((x, y) => y[1] - x[1]);
    bars($("ctReasons"), reasons.map(([k, n]) => ({ key: k, label: REASON_NAMES[k] || k, n })), reasons.reduce((s, x) => s + num(x[1]), 0), "No open reports.");
    table($("ctTop"), "ctTopTable", [
      { key: "item", label: "Item" },
      { key: "open", label: "Open", num: true, fmt: v => int(v) },
      { key: "reports", label: "Reports", num: true, fmt: v => int(v) }], Array.isArray(c.top_open) ? c.top_open : [], { sort: { key: "open", dir: -1 }, empty: "No open reports." });
    const q = c.build_queue;
    $("ctQueueCard").hidden = !q;
    if (q) {
      const meta = clear($("ctQueueMeta"));
      meta.appendChild(el("span", {}, ["Requests waiting: ", el("b", { text: int(q.requests) })]));
      for (const [k, n] of Object.entries(q.by_status || {})) meta.appendChild(el("span", {}, [k + ": ", el("b", { text: int(n) })]));
      table($("ctQueue"), "ctQueueTable", [
        { key: "name", label: "Exam asked for" },
        { key: "status", label: "Status" },
        { key: "requests", label: "Requests", num: true, fmt: v => int(v) },
        { key: "since", label: "Since", fmt: v => nice(String(v || "").slice(0, 10)) }], Array.isArray(q.top) ? q.top : [], { sort: { key: "requests", dir: -1 }, empty: "Nothing in the queue." });
    }
  }

  // ── What this build ships (the content status) ──
  function loadPacks() {
    const cat = Array.isArray(self.EXAM_CATALOG) ? self.EXAM_CATALOG : [];
    return Promise.all(cat.map(c => new Promise((resolve) => {
      if (P.get(c.id)) return resolve();
      const s = document.createElement("script");
      s.src = c.script;
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.head.appendChild(s);
    }))).then(() => cat);
  }
  const manifestOf = (id) => { try { return L.forPack(id).manifest; } catch (_) { return null; } };

  // Per pack: { id, name, status, practice, manifest, chapters: [{ id, name, bank, n, levels }], withItems, total }
  function packStatus(c) {
    const m = manifestOf(c.id);
    const syl = P.get(c.id) ? P.syllabus(c.id) : [];
    const names = {}, order = [];
    for (const sec of syl) for (const sub of sec.subjects) for (const ch of sub.chapters) { names[ch.id] = ch.name; order.push(ch.id); }
    const chapters = [];
    if (m && m.counts) {
      // Platform packs: per chapter (a chunk), the pack's items by level (manifest counts are per topic).
      for (const ch of m.chunks) {
        const levels = {};
        let n = 0;
        for (const t of ch.topics) for (const [lv, q] of Object.entries(m.counts[t] || {})) for (const k of Object.values(q)) { levels[lv] = (levels[lv] || 0) + k; n += k; }
        if (n) chapters.push({ id: ch.id, name: names[ch.id] || ch.id, bank: ch.bank, n, levels });
      }
    } else if (m) {
      // SAT: one chunk per subject, every question in it.
      for (const ch of m.chunks) chapters.push({ id: ch.id, name: ch.id, bank: ch.idPrefix ? "sat-" + ch.idPrefix : ch.id, n: ch.count || 0, levels: null });
    }
    const withItems = m && m.counts ? chapters.length : order.length;
    return { id: c.id, name: c.name, status: c.status, practice: c.practice, coverage: c.coverage || null, manifest: m, chapters, withItems, total: order.length,
      items: m ? (m.total || chapters.reduce((a, x) => a + x.n, 0)) : 0 };
  }

  // Build data only (packs/registry.js and the manifests), never anything a visitor typed.
  function renderContent(cat) {
    const packs = cat.map(packStatus);
    const dates = packs.filter(p => p.manifest && p.manifest.asOf).map(p => p.manifest.asOf).sort();
    const sat = packs.find(p => p.id === "sat");
    $("admBuild").innerHTML =
      `<div class="adm-meta" id="admBuildMeta"><span>Content as of <b id="admAsOf">${esc(dates.length ? dates[dates.length - 1] : "not recorded")}</b></span>` +
      (sat && sat.manifest ? `<span>SAT data: <b>${esc(sat.manifest.dir || "")}</b> release ${esc(sat.manifest.release)}</span>` : "") +
      `<span>Packs: <b>${packs.length}</b>, with approved content: <b>${packs.filter(p => p.manifest).length}</b></span></div>` +
      `<p>The content date is the latest review step of any shipped item (tools/build-content.js writes it into each pack's manifest).</p>`;
    // Banks: distinct chunks across manifests (a chunk shared by packs counts once).
    const banks = new Map();
    for (const p of packs) {
      if (!p.manifest || !p.manifest.counts) continue;
      for (const ch of p.manifest.chunks) {
        const b = banks.get(ch.bank) || { id: ch.bank, chunks: new Map(), packs: new Set() };
        b.chunks.set(ch.id, ch.count || 0);
        b.packs.add(p.id);
        banks.set(ch.bank, b);
      }
    }
    const bankRows = [...banks.values()].sort((a, b) => (a.id < b.id ? -1 : 1)).map(b =>
      `<tr data-bank="${esc(b.id)}"><th scope="row">${esc(b.id)}</th><td class="num">${b.chunks.size}</td><td class="num">${[...b.chunks.values()].reduce((a, n) => a + n, 0)}</td><td>${esc([...b.packs].sort().join(", "))}</td></tr>`).join("");
    $("admBanks").innerHTML = bankRows
      ? `<div class="eh-table-wrap"><table class="eh-table" id="admBankTable"><thead><tr><th scope="col">Bank</th><th scope="col" class="num">Chapters</th><th scope="col" class="num">Approved items</th><th scope="col">Packs</th></tr></thead><tbody>${bankRows}</tbody></table></div>`
      : `<p>No platform bank ships approved items in this build.</p>`;
    const held = packs.filter(p => !p.manifest);
    $("admPacks").innerHTML =
      (held.length ? `<p id="admHeld"><b>Held back or not shipped yet</b> (no approved content in this build): ${held.map(p => esc(p.name) + " (" + esc(p.id) + ")").join(", ")}.</p>` : `<p id="admHeld">No pack is held back.</p>`) +
      packs.filter(p => p.manifest).map(p => {
        const cov = p.manifest.counts ? `${p.withItems} of ${p.total} chapters` : "every topic";
        const rows = p.chapters.map(ch => `<tr data-chapter="${esc(ch.id)}"><th scope="row">${esc(ch.name)}</th><td>${esc(ch.bank)}</td><td class="num">${ch.n}</td>` +
          (p.manifest.counts ? LEVELS.map(lv => `<td class="num">${ch.levels[lv] || ""}</td>`).join("") : "") + `</tr>`).join("");
        return `<section class="adm-pack" data-pack="${esc(p.id)}"><h3>${esc(p.name)} <span class="adm-tag">${esc(p.status)}</span></h3>` +
          `<div class="adm-meta"><span>Approved items: <b class="adm-items">${p.items}</b></span><span>Coverage: <b class="adm-coverage">${esc(cov)}</b></span>` +
          (p.coverage ? `<span>Registry: ${p.coverage.chapters} of ${p.coverage.of}</span>` : "") +
          `<span>Content as of ${esc(p.manifest.asOf || "not recorded")}</span><span>Manifest ${esc(p.manifest.version || "")}</span></div>` +
          `<div class="eh-table-wrap"><table class="eh-table"><thead><tr><th scope="col">Chapter</th><th scope="col">Bank</th><th scope="col" class="num">Items</th>` +
          (p.manifest.counts ? LEVELS.map(lv => `<th scope="col" class="num">${esc(lv)}</th>`).join("") : "") + `</tr></thead><tbody>${rows}</tbody></table></div></section>`;
      }).join("");
  }

  // ── Reports (comments come from students: text only) ──
  function queueNode() {
    const list = self.REPORT ? self.REPORT.queue() : [];
    if (!list.length) return el("p", { id: "admQueueEmpty", text: "No reports in this browser." });
    const head = el("tr", {}, ["When", "Item", "Rev", "Pack", "Reason", "Comment", "App"].map((h, i) => el("th", { scope: "col", class: i === 2 ? "num" : null, text: h })));
    const rows = list.slice().reverse().map(r => el("tr", {}, [
      el("td", { text: String(r.at || "").slice(0, 16).replace("T", " ") }), el("th", { scope: "row", text: r.item }), el("td", { class: "num", text: r.rev }),
      el("td", { text: r.pack }), el("td", { text: REASON_NAMES[r.reason] || r.reason }), el("td", { text: r.comment || "" }), el("td", { text: r.app || "" })]));
    return el("div", { class: "eh-table-wrap" }, [el("table", { class: "eh-table", id: "admQueue" }, [
      el("caption", { text: "This browser's reports (" + list.length + ")" }), el("thead", {}, [head]), el("tbody", {}, rows)])]);
  }
  function serverNode(groups) {
    if (!groups.length) return el("p", { id: "admServerEmpty", text: "No reports on the server." });
    const head = el("tr", {}, ["Item", "Reports", "Open", "Status", "Reasons and comments", "Last", "Triage"].map((h, i) => el("th", { scope: "col", class: i === 1 || i === 2 ? "num" : null, text: h })));
    const rows = groups.map(g => {
      const reasons = Object.entries(g.reasons || {}).map(([k, n]) => (REASON_NAMES[k] || k) + " × " + n).join(", ");
      const comments = (g.comments || []).slice(0, 5).map(c => el("li", {}, [String(c.comment) + " ",
        el("span", { class: "adm-meta", text: "(" + (REASON_NAMES[c.reason] || c.reason) + ", rev " + c.rev + ", " + String(c.created_at).slice(0, 10) + ")" })]));
      const sel = el("select", { id: "adm-st-" + g.item_id, "data-adm-status": g.item_id }, STATUSES.map(s => el("option", { value: s, selected: s === g.status, text: s })));
      return el("tr", { "data-item": g.item_id }, [
        el("th", { scope: "row" }, [String(g.item_id), el("div", { class: "adm-meta", text: "rev " + (g.revs || []).join(", ") + " · " + (g.packs || []).join(", ") })]),
        el("td", { class: "num adm-count", text: g.count }), el("td", { class: "num", text: g.open }),
        el("td", {}, [el("span", { class: "adm-tag is-" + (STATUSES.includes(g.status) ? g.status : "open"), text: g.status })]),
        el("td", {}, [reasons, comments.length ? el("ul", { class: "adm-comments" }, comments) : null]),
        el("td", { text: String(g.last_at).slice(0, 10) }),
        el("td", { class: "adm-status" }, [el("label", { class: "sr-only", for: "adm-st-" + g.item_id, text: "Status of " + g.item_id }), sel]),
      ]);
    });
    return el("div", { class: "eh-table-wrap" }, [el("table", { class: "eh-table", id: "admServer" }, [
      el("caption", { text: "Reports by item (" + groups.length + ")" }), el("thead", {}, [head]), el("tbody", {}, rows)])]);
  }
  async function renderReports(a) {
    const box = clear($("admReports"));
    if (a.mode === "device") {
      $("admReportsNote").textContent = "In the demo (or with no account), reports stay in the browser that sent them: this list is this browser's only.";
      box.appendChild(queueNode());
    } else {
      $("admReportsNote").textContent = "Reports sent by signed-in students, grouped by question. Who sent them isn't shown. Set an item to triaged while you look at it and fixed once the change ships.";
    }
    if (a.serverReports) {
      try { box.appendChild(serverNode(await a.backend.listReports())); }
      catch (e) { box.appendChild(el("p", { class: "field-error", text: "The reports couldn't load (" + (e && e.code || "error") + ")." })); }
    }
  }

  document.addEventListener("change", async (e) => {
    const sel = e.target && e.target.closest && e.target.closest("[data-adm-status]");
    if (!sel || !current || !current.serverReports) return;
    const st = $("admReportsStatus");
    sel.disabled = true;
    try {
      const res = await current.backend.setReportStatus(sel.dataset.admStatus, sel.value);
      st.textContent = sel.dataset.admStatus + ": " + sel.value + " (" + res.updated + " report" + (res.updated === 1 ? "" : "s") + " changed).";
    } catch (err) {
      st.textContent = "That didn't save (" + (err && err.code || "error") + ").";
    }
    st.hidden = false;
    await renderReports(current);
    if (current.stats) load();  // the Content and Feedback numbers
  });

  // ── Approvals (the content agents' batches) ──
  const usd = (v) => "$" + num(v).toFixed(2);
  const BATCH_STATUS = { pending_approval: "waiting", approved: "approved, publishing soon", publishing: "publishing", published: "published", rejected: "rejected", failed: "failed", expired: "expired" };
  let katexP = null;
  function katexReady() {
    if (!katexP) katexP = self.MATH_RENDER ? self.MATH_RENDER.load().catch(() => null) : Promise.resolve(null);
    return katexP;
  }
  // Text with $...$ maths: plain parts as text nodes, maths drawn by KaTeX (or its source).
  function mathNode(tag, text, cls) {
    const box = el(tag, { class: cls || null });
    const t = String(text == null ? "" : text);
    const seg = self.MATH_RENDER ? self.MATH_RENDER.segments(t) : { parts: [{ math: false, text: t }], error: "no renderer" };
    if (seg.error) { box.textContent = t; return box; }
    for (const p of seg.parts) {
      if (!p.math) { box.appendChild(document.createTextNode(p.text)); continue; }
      const span = el("span", { class: "math-src", text: (p.display ? "$$" : "$") + p.tex + (p.display ? "$$" : "$") });
      box.appendChild(span);
      katexReady().then((k) => {
        if (!k) return;
        try { const m = document.createElement("span"); k.render(p.tex, m, { displayMode: !!p.display, throwOnError: false, trust: false, strict: "ignore" }); span.replaceWith(m); } catch (_) {}
      });
    }
    return box;
  }
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function sampleNode(sm) {
    const opts = Array.isArray(sm.options) ? sm.options : [];
    const keys = Array.isArray(sm.key) ? sm.key : [];
    const keyText = keys.length && keys.every(k => Number.isInteger(k) && opts[k] != null) ? keys.map(k => LETTERS[k]).join(", ") : JSON.stringify(sm.key);
    return el("div", { class: "ap-sample", "data-sample": sm.id }, [
      el("span", { class: "adm-meta", text: String(sm.id) + " · " + String(sm.qtype || "") }),
      mathNode("p", sm.stem, "ap-stem"),
      Array.isArray(sm.statements) && sm.statements.length ? el("ol", {}, sm.statements.map(x => mathNode("li", x))) : null,
      opts.length ? el("ol", { type: "A" }, opts.map((o, i) => { const li = mathNode("li", o); if (keys.includes(i)) li.classList.add("ap-key"); return li; })) : null,
      el("p", {}, [el("b", { text: "Key: " }), keyText]),
      mathNode("p", sm.explanation),
    ]);
  }
  function verdictText(v) { return v == null ? "–" : typeof v === "string" ? v : v.verdict != null ? String(v.verdict) : "–"; }
  function batchTitle(b) {
    const s = b.summary || {};
    return b.kind === "new-exam" ? "New exam: " + String(s.request_name || b.pack_id || "") + (b.chapter ? " (first chapter " + b.chapter + ")" : "") : String(b.chapter || "") + " (" + String(b.bank || "") + ")";
  }
  function batchNode(b) {
    const s = b.summary || {}, v = b.verdicts || {};
    const card = el("article", { class: "ap-batch", "data-batch": b.id }, [
      el("h3", {}, [batchTitle(b), " ", el("span", { class: "adm-tag is-" + (BATCH_STATUS[b.status] ? b.status : "failed"), text: BATCH_STATUS[b.status] || b.status })]),
      el("div", { class: "adm-meta" }, [
        el("span", {}, ["Items: ", el("b", { text: int(s.items_added) })]),
        el("span", {}, ["Packs: ", el("b", { text: (s.packs || []).join(", ") || "–" })]),
        el("span", {}, ["Blind solver: ", el("b", { text: b.solver_agreement == null ? "not compared" : Math.round(num(b.solver_agreement) * 100) + "% agree" })]),
        el("span", {}, ["Quality: ", el("b", { text: verdictText(v.quality) })]),
        el("span", {}, ["Copyright: ", el("b", { text: verdictText(v.copyright) })]),
        v.factcheck ? el("span", {}, ["Fact-check: ", el("b", { text: verdictText(v.factcheck) })]) : null,
        el("span", {}, ["Fix rounds: ", el("b", { text: int(s.fix_rounds) })]),
        el("span", {}, ["Cost: ", el("b", { text: usd(b.cost_usd) })]),
      ]),
      el("p", { class: "ap-mono", text: String(b.branch) + (b.patch_sha256 ? " · patch SHA-256 " + String(b.patch_sha256).slice(0, 16) + "… (" + int(b.patch_bytes) + " bytes) on phase-4c " + String(b.base_sha || "").slice(0, 10) : "") +
        (b.log_url ? " · log: " + String(b.log_url).replace(/^patch:/, "in the patch, ") : "") }),
      b.status === "pending_approval" ? el("p", { class: "adm-meta", text: "Approving publishes exactly this patch (its hash is checked), onto production and phase-4c separately." }) : null,
      Array.isArray(s.files) && s.files.length ? el("details", { class: "ap-files" }, [
        el("summary", { text: "Files in this batch (" + s.files.length + ")" + (s.files.some(f => f.status === "A") ? ", " + s.files.filter(f => f.status === "A").length + " new" : "") }),
        el("ul", { class: "ap-mono" }, s.files.map(f => el("li", { "data-file": String(f.path), text: (f.status === "A" ? "new  " : f.status === "M" ? "changed  " : String(f.status) + "  ") + String(f.path) })))]) : null,
      typeof s.pack_json === "string" && s.pack_json ? el("details", { class: "ap-packjson", open: true }, [
        el("summary", { text: "The new exam's pack.json (all of it is new: check names, pattern, marking and sources)" }),
        el("pre", { class: "ap-mono ap-pre", text: s.pack_json })]) : null,
      (s.excluded || []).length ? el("p", { text: "Left out after the fix rounds (stay draft): " + s.excluded.map(x => String(x.id) + " (" + String(x.reason) + ")").join("; ") }) : null,
      (s.report_items || []).length ? el("p", { text: "Fixes reported items (their reports close when published): " + s.report_items.join(", ") }) : null,
      b.fail_reason ? el("p", { class: "field-error", text: "Publishing failed, nothing was pushed: " + String(b.fail_reason) }) : null,
    ]);
    for (const sm of (b.samples || []).slice(0, 5)) card.appendChild(sampleNode(sm));
    if (b.status === "pending_approval" || b.status === "failed") {
      const id = String(b.id);
      const form = el("form", { class: "ap-decide", "data-decide": id, novalidate: true }, [
        b.kind === "new-exam" ? el("label", {}, ["Name to show for this exam (required to approve)", el("input", { type: "text", name: "display_name", maxlength: "80", value: b.display_name || s.request_name || "" })]) : null,
        el("label", {}, ["Note (required to reject; the author gets it in the next build)", el("textarea", { name: "note", maxlength: "1000" })]),
        el("div", { class: "adm-btn-row" }, [
          el("button", { type: "submit", class: "btn btn-primary btn-small", "data-decision": "approve", text: b.status === "failed" ? "Approve again (retry)" : "Approve" }),
          el("button", { type: "submit", class: "btn btn-secondary btn-small", "data-decision": "reject", text: "Reject" }),
          el("span", { role: "status", "data-decide-msg": id }),
        ]),
      ]);
      card.appendChild(form);
    }
    return card;
  }
  function renderApprovals(d) {
    const sp = d.spend || {};
    const cap = sp.cap_usd == null ? null : num(sp.cap_usd);
    kpis($("apKpis"), [
      { id: "waiting", label: "Waiting for you", value: int((d.pending || []).filter(b => b.status === "pending_approval").length) },
      { id: "today", label: "AI spend today (India day)", value: usd(sp.today_usd), note: cap == null ? "no run yet" : "cap " + usd(cap) + " a day" + (num(sp.today_usd) >= cap ? " (reached)" : "") },
      { id: "yesterday", label: "AI spend yesterday", value: usd(sp.yesterday_usd) },
      { id: "publishing", label: "Approved, publishing", value: int((d.pending || []).filter(b => b.status === "approved" || b.status === "publishing").length) },
    ]);
    const box = clear($("apPending"));
    const pending = (d.pending || []).slice().sort((a, b) => (a.status === "pending_approval" ? 0 : 1) - (b.status === "pending_approval" ? 0 : 1));
    const failed = (d.history || []).filter(b => b.status === "failed");
    if (!pending.length && !failed.length) box.appendChild(el("p", { class: "adm-empty", id: "apNone", text: "Nothing to approve." }));
    for (const b of pending.concat(failed)) box.appendChild(batchNode(b));
    table($("apHistory"), "apHistoryTable", [
      { key: "title", label: "Batch" },
      { key: "status", label: "Status", fmt: (v) => el("span", { class: "adm-tag is-" + (BATCH_STATUS[v] ? v : "failed"), text: BATCH_STATUS[v] || String(v) }) },
      { key: "items", label: "Items", num: true, fmt: v => int(v) },
      { key: "when", label: "When", fmt: v => String(v || "").slice(0, 16).replace("T", " ") },
      { key: "cost", label: "Cost", num: true, fmt: v => usd(v) },
      { key: "note", label: "Note or reason", nosort: true }],
      (d.history || []).map(b => ({ title: batchTitle(b), status: b.status, items: (b.summary || {}).items_added, when: b.published_at || b.decided_at || b.created_at, cost: b.cost_usd,
        note: b.status === "failed" ? b.fail_reason : b.decision_note || "" })), { sort: { key: "when", dir: -1 }, empty: "No batches decided yet." });
    table($("apRuns"), "apRunsTable", [
      { key: "job", label: "Job" }, { key: "status", label: "Status" },
      { key: "started_at", label: "Started", fmt: v => String(v || "").slice(0, 16).replace("T", " ") },
      { key: "cost_usd", label: "Cost", num: true, fmt: v => usd(v) }, { key: "summary", label: "Summary", nosort: true }],
      d.runs || [], { sort: { key: "started_at", dir: -1 }, empty: "No runs yet." });
    document.body.dataset.approvalsReady = String(++approvalsSeq);
  }
  let approvalsSeq = 0, approvalsLoading = false;
  async function loadApprovals() {
    if (!current || !current.stats || !current.backend || !current.backend.listBatches || approvalsLoading) return;
    approvalsLoading = true;
    const m = $("apMsg");
    try {
      renderApprovals(await current.backend.listBatches());
      m.hidden = true;
    } catch (e) {
      if (e && e.code === "not-signed-in" && current.mode === "server") { showSignIn(current.backend, errorText(e)); return; }
      if (e && e.code === "aal2-required" && current.mode === "server") { showSignIn(current.backend, "", await mfaOf(current.backend)); return; }
      m.textContent = "The batches couldn't load (" + (e && e.code || "error") + "). Try again.";
      m.hidden = false;
    } finally { approvalsLoading = false; }
  }
  $("apPending").addEventListener("submit", async (e) => {
    const form = e.target.closest("[data-decide]");
    if (!form) return;
    e.preventDefault();
    const decision = e.submitter && e.submitter.dataset.decision;
    const id = form.dataset.decide;
    const msg = form.querySelector("[data-decide-msg]");
    const note = form.elements.note.value.trim();
    const name = form.elements.display_name ? form.elements.display_name.value.trim() : "";
    if (decision === "reject" && !note) { msg.textContent = "Write a note for the author to reject."; form.elements.note.focus(); return; }
    if (decision === "approve" && form.elements.display_name && name.length < 2) { msg.textContent = "Enter the name to show for this exam."; form.elements.display_name.focus(); return; }
    for (const b of form.querySelectorAll("button")) b.disabled = true;
    try {
      const r = await current.backend.decideBatch({ id, decision, note, displayName: name });
      msg.textContent = r.status === "approved" ? "Approved. The publish job picks it up within 15 minutes." : "Rejected. The note goes to the author in the next build.";
      await loadApprovals();
    } catch (err) {
      msg.textContent = "That didn't save (" + (err && err.code || "error") + ").";
      for (const b of form.querySelectorAll("button")) b.disabled = false;
    }
  });

  // ── Deploys (the deployer's issues for the owner) ──
  const ISSUE_KIND = { "deploy-blocked": "release blocked", "owner-action": "needs you", info: "for your information" };
  const ISSUE_STATUS = { open: "open", resolved: "resolved", dismissed: "dismissed" };
  const when = (v) => String(v || "").slice(0, 16).replace("T", " ");
  function issueNode(i) {
    const id = String(i.id);
    const opts = Array.isArray(i.options) ? i.options : [];
    const card = el("article", { class: "dp-issue is-" + (ISSUE_KIND[i.kind] ? i.kind : "info"), "data-issue": id }, [
      el("h3", {}, [String(i.title || ""), " ", el("span", { class: "adm-tag is-" + (ISSUE_KIND[i.kind] ? i.kind : "info"), text: ISSUE_KIND[i.kind] || String(i.kind) })]),
      el("div", { class: "adm-meta" }, [
        el("span", {}, ["Filed: ", el("b", { text: when(i.created_at) })]),
        i.release ? el("span", {}, ["Release: ", el("b", { class: "ap-mono", text: String(i.release) })]) : null,
        i.commit ? el("span", {}, ["Commit: ", el("b", { class: "ap-mono", text: String(i.commit) })]) : null,
      ]),
      // The body is the agent's markdown source, shown as text: never parsed as HTML.
      i.body_md ? el("pre", { class: "dp-body", "data-issue-body": id, text: String(i.body_md) }) : null,
      opts.length ? el("div", {}, [el("b", { text: "Options" }), el("ol", { "data-issue-options": id }, opts.map(o => el("li", { text: String(o) })))]) : null,
      i.recommendation ? el("p", { class: "dp-rec" }, [el("b", { text: "Recommendation: " }), String(i.recommendation)]) : null,
    ]);
    if (i.status === "open") {
      card.appendChild(el("form", { class: "ap-decide", "data-resolve": id, novalidate: true }, [
        el("label", {}, ["Note for the deployer (optional; what you did or decided)", el("textarea", { name: "note", maxlength: "2000" })]),
        el("div", { class: "adm-btn-row" }, [
          el("button", { type: "submit", class: "btn btn-primary btn-small", "data-status": "resolved", text: "Resolve" }),
          el("button", { type: "submit", class: "btn btn-secondary btn-small", "data-status": "dismissed", text: "Dismiss" }),
          el("span", { role: "status", "data-resolve-msg": id }),
        ]),
      ]));
    }
    return card;
  }
  function renderDeploys(d) {
    const c = d.counts || {};
    kpis($("dpKpis"), [
      { id: "open", label: "Open issues", value: int(c.open) },
      { id: "blocked", label: "Releases blocked", value: int(c.blocked) },
      { id: "decided", label: "Decided in 7 days", value: int(c.decided_7d) },
    ]);
    const box = clear($("dpOpen"));
    const open = d.open || [];
    if (!open.length) box.appendChild(el("p", { class: "adm-empty", id: "dpNone", text: "Nothing waiting. The deployer files an issue here when a release needs you." }));
    for (const i of open) box.appendChild(issueNode(i));
    table($("dpClosed"), "dpClosedTable", [
      { key: "title", label: "Issue" },
      { key: "kind", label: "Kind", fmt: v => ISSUE_KIND[v] || String(v) },
      { key: "release", label: "Release", fmt: v => String(v || "–") },
      { key: "status", label: "Decision", fmt: (v) => el("span", { class: "adm-tag is-" + (ISSUE_STATUS[v] ? v : "dismissed"), text: ISSUE_STATUS[v] || String(v) }) },
      { key: "resolved_at", label: "When", fmt: v => when(v) },
      { key: "owner_note", label: "Your note", nosort: true, fmt: v => String(v || "") }],
      d.closed || [], { sort: { key: "resolved_at", dir: -1 }, empty: "Nothing decided yet." });
    document.body.dataset.deploysReady = String(++deploysSeq);
  }
  let deploysSeq = 0, deploysLoading = false;
  async function loadDeploys() {
    if (!current || !current.stats || !current.backend || !current.backend.listOpsIssues || deploysLoading) return;
    deploysLoading = true;
    const m = $("dpMsg");
    try {
      renderDeploys(await current.backend.listOpsIssues());
      m.hidden = true;
    } catch (e) {
      if (e && e.code === "not-signed-in" && current.mode === "server") { showSignIn(current.backend, errorText(e)); return; }
      if (e && e.code === "aal2-required" && current.mode === "server") { showSignIn(current.backend, "", await mfaOf(current.backend)); return; }
      m.textContent = "The issues couldn't load (" + (e && e.code || "error") + "). Try again.";
      m.hidden = false;
    } finally { deploysLoading = false; }
  }
  $("dpOpen").addEventListener("submit", async (e) => {
    const form = e.target.closest("[data-resolve]");
    if (!form) return;
    e.preventDefault();
    const status = e.submitter && e.submitter.dataset.status;
    if (status !== "resolved" && status !== "dismissed") return;
    const id = Number(form.dataset.resolve);
    const msg = form.querySelector("[data-resolve-msg]");
    const note = form.elements.note.value.trim();
    if (note.length > 2000) { msg.textContent = "Keep the note to 2000 characters."; return; }
    for (const b of form.querySelectorAll("button")) b.disabled = true;
    try {
      await current.backend.resolveOpsIssue({ id, status, note });
      msg.textContent = status === "resolved" ? "Resolved." : "Dismissed.";
      await loadDeploys();
    } catch (err) {
      msg.textContent = "That didn't save (" + (err && err.code || "error") + ").";
      for (const b of form.querySelectorAll("button")) b.disabled = false;
    }
  });

  // ── Start ──
  let current = null;
  let contentShown = false;
  async function open(a) {
    current = a;
    for (const n of document.querySelectorAll("[data-stats]")) n.hidden = !a.stats || (n.getAttribute("role") === "tabpanel");
    $("admSignOut").hidden = a.mode !== "server";
    $("admIncOwn").checked = state.includeOwn;
    if (!contentShown) { renderContent(await loadPacks()); contentShown = true; }
    await renderReports(a);
    gate(a.mode === "server" ? "" : a.stats ? "Local view (mock backend): numbers from the test data, content from this build." : "Local view: content from this build, reports from this browser.");
    if (a.mode === "server") $("admWho").textContent = "Signed in with the admin role, in this tab only" + (a.mfa && a.mfa.current === "aal2" ? ", with two-step sign-in." : ".");
    renderMfa(a.mfa);
    $("admBody").hidden = false;
    if (a.stats && QUEUES.includes(location.hash.slice(1))) state.view = location.hash.slice(1);
    showView(state.view);
    if (a.stats) {
      // This browser is ours: its visits are tagged and left out (unless the admin stopped it).
      if (local(OWN_FLAG) === null) setLocal(OWN_FLAG, "1");
      renderOwnFlag();
      markPresets();
      if (state.range === "custom" && state.from && state.to) { $("admFrom").value = state.from; $("admTo").value = state.to; }
      await load();
      await renderTeam();
      if (!state.timer) state.timer = setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
    }
    document.body.dataset.ready = "1";
  }

  (async function main() {
    let a;
    try { a = await access(); } catch (e) { a = { denied: "This page couldn't check your access. Reload to try again." }; }
    if (a.denied) { gate(a.denied); return; }
    if (a.signIn) { showSignIn(a.backend, "", a.mfa); return; }
    await open(a);
  })();

  // Tests: the renderers on their own (tests/admin-dashboard-test.js).
  self.ADMIN_DASH = { state: () => state, load, showView, loadApprovals, loadDeploys, landingFunnel };
})();
