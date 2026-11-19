/*
 * The owner's admin dashboard (admin.html). Eight tabs:
 *   Overview   the key numbers with the change on the period before, visits,
 *              learners and sign-ups per day, the funnel
 *   Traffic    first-party visit counts (track.js, the "track" Edge
 *              Function): visits (browser tabs), page views, new and
 *              returning, engaged time, sources, campaigns and ads (utm),
 *              referring sites, pages, exams, device, language, country
 *   Learning   active learners (daily, weekly, monthly), questions, sets,
 *              minutes, by exam and by day, from synced progress
 *   Accounts   sign-ups per day (email, Google), deletions, unfinished
 *              Google or email-link sign-ups deleted (any age), accounts held
 *   Money      the cost ledger (add and remove costs), costs per month and
 *              category, per sign-up and per active learner, and revenue the
 *              server verified (none while payments are off)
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
 * Numbers come from the admin RPCs (supabase/migrations/20261119000001_site_stats.sql),
 * which refuse anyone without the admin role (public.staff) and return
 * totals only. Our own admin browsers' visits and staff and team accounts
 * (staff, the team list, @examstdy.com addresses) are left out
 * unless "Include our own" is on; this page tags its browser as our own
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
  const VIEWS = ["overview", "traffic", "learning", "accounts", "money", "content", "approvals", "deploys"];
  // The tabs with their own address (#approvals, #deploys) and no dates or filters.
  const QUEUES = ["approvals", "deploys"];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const P = self.EXAM_PACKS, L = self.LOADER, B = self.SATPREP_BACKEND;
  const LEVELS = ["easy", "medium", "medium-hard", "hard"];
  const STATUSES = ["open", "triaged", "fixed"];
  const REASON_NAMES = Object.fromEntries(((self.REPORT && self.REPORT.REASONS) || []).map(r => [r.id, r.label]));
  const CATEGORY_NAMES = { ai: "AI", ads: "Ads", hosting: "Hosting", email: "Email", domain: "Domain", other: "Other" };
  const STEP_NAMES = { landing: "Landed on a page", exam_picked: "Picked an exam", first_question: "Answered a first question", free_limit_reached: "Reached the free limit",
    signup_started: "Started a sign-up", signup_completed: "Finished a sign-up", set_completed: "Finished a practice set" };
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

  // "Set up two-step sign-in" (an admin without it isn't blocked yet).
  let enrolling = null;
  function renderMfa(m) {
    $("admMfa").hidden = !(current && current.mode === "server" && m && !m.enrolled);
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

  // ── State: the tab, the dates, our own traffic ──
  const state = { view: "overview", range: "7", from: null, to: null, includeOwn: false, data: null, seq: 0, timer: 0, sort: {} };
  try {
    const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || "null");
    if (v && VIEWS.includes(v.view)) state.view = v.view;
    if (v && ["today", "7", "30", "90", "custom"].includes(v.range)) state.range = v.range;
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v.from || "") && /^\d{4}-\d{2}-\d{2}$/.test(v.to || "")) { state.from = v.from; state.to = v.to; }
    if (v && typeof v.includeOwn === "boolean") state.includeOwn = v.includeOwn;
  } catch (_) {}
  function saveView() {
    try { sessionStorage.setItem(VIEW_KEY, JSON.stringify({ view: state.view, range: state.range, from: state.from, to: state.to, includeOwn: state.includeOwn })); } catch (_) {}
  }
  function currentRange() {
    const today = istToday();
    if (state.range === "custom" && state.from && state.to) return { from: state.from, to: state.to };
    if (state.range === "today") return { from: today, to: today };
    const n = state.range === "custom" ? 7 : Number(state.range);
    return { from: addDays(today, -(n - 1)), to: today };
  }

  function showView(v) {
    if (!VIEWS.includes(v)) v = "overview";
    if (current && !current.stats) v = "content";
    state.view = v;
    try { history.replaceState(null, "", QUEUES.includes(v) ? "#" + v : location.pathname + location.search); } catch (_) {}
    if (v === "approvals") loadApprovals();
    if (v === "deploys") loadDeploys();
    // The dates and filters belong to the numbers, not to the batches or issues.
    if (current && current.stats) $("admControls").hidden = QUEUES.includes(v);
    for (const n of VIEWS) {
      $("view-" + n).hidden = n !== v;
      $("tab-" + n).setAttribute("aria-selected", String(n === v));
      $("tab-" + n).tabIndex = n === v ? 0 : -1;
    }
    saveView();
  }
  $("admTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]");
    if (b) showView(b.dataset.view);
  });
  $("admTabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = [...$("admTabs").querySelectorAll("[data-view]")].filter(t => !t.hidden);
    const i = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    if (next) { showView(next.dataset.view); next.focus(); }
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
  $("admIncOwn").addEventListener("change", (e) => { state.includeOwn = e.target.checked; saveView(); load(); });
  $("admRefresh").addEventListener("click", () => load());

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
  async function load() {
    if (!current || !current.stats) return;
    const be = current.backend;
    const r = currentRange();
    const len = spanDays(r.from, r.to);
    const prev = { from: addDays(r.from, -len), to: addDays(r.from, -1) };
    const args = (x) => ({ from: x.from, to: x.to, includeOwn: state.includeOwn });
    const seq = ++state.seq;
    $("admRefresh").disabled = true;
    $("admRangeLabel").textContent = (r.from === r.to ? nice(r.from) : nice(r.from) + " – " + nice(r.to)) + " (India days), compared with the " + len + " day" + (len > 1 ? "s" : "") + " before";
    banner("");
    const soft = (p) => p.catch(() => null);
    try {
      const [traffic, learning, accounts, money, content, tPrev, lPrev, aPrev, mPrev, acquisition] = await Promise.all([
        be.adminStats("traffic", args(r)), be.adminStats("learning", args(r)), be.adminStats("accounts", args(r)),
        be.adminStats("money", args(r)), be.adminStats("content", { from: r.from, to: r.to }),
        soft(be.adminStats("traffic", args(prev))), soft(be.adminStats("learning", args(prev))),
        soft(be.adminStats("accounts", args(prev))), soft(be.adminStats("money", args(prev))),
        // M0 (20261123000001_acquisition.sql): soft, so the rest shows where it isn't there yet.
        soft(be.adminStats("acquisition", args(r))),
      ]);
      if (seq !== state.seq) return;
      state.data = { at: Date.now(), range: r, traffic, learning, accounts, money, content, acquisition, prev: { traffic: tPrev, learning: lPrev, accounts: aPrev, money: mPrev } };
      renderAll();
      $("admUpdated").textContent = "Updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST · refreshes every 5 minutes";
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

  function delta(cur, prev, isRate) {
    let text, cls = "adm-delta";
    if (cur == null || prev == null) return null;
    if (isRate) {
      const pts = (cur - prev) * 100;
      text = Math.abs(pts) < 0.05 ? "no change" : (pts > 0 ? "▲ " : "▼ ") + Math.abs(pts).toFixed(1) + " pts";
      cls += pts > 0.05 ? " up" : pts < -0.05 ? " down" : "";
    } else if (!prev) text = cur ? "new (none before)" : "no change";
    else {
      const ch = (cur - prev) / prev;
      text = Math.abs(ch) < 0.0005 ? "no change" : (ch > 0 ? "▲ " : "▼ ") + Math.abs(ch * 100).toFixed(Math.abs(ch) < 10 ? 1 : 0) + "%";
      cls += ch > 0 ? " up" : ch < 0 ? " down" : "";
    }
    return el("span", { class: cls, title: "Compared with the period before", text });
  }
  // tiles: [{ id, label, value (shown), cur, prev, rate, note }]
  function kpis(box, tiles) {
    clear(box);
    for (const t of tiles) {
      box.appendChild(el("div", { class: "adm-kpi", "data-kpi": t.id }, [
        el("span", { class: "adm-kpi-label", text: t.label }),
        el("span", { class: "adm-kpi-value", text: t.value }),
        t.prev !== undefined ? delta(t.cur, t.prev, t.rate) : null,
        t.note ? el("span", { class: "adm-kpi-note", text: t.note }) : null,
      ]));
    }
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
    const top = Math.ceil(max / step) * step;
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
    if (!cols.length) return;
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

  // A sortable table. cols: [{ key, label, num, fmt(v, row) }]; rows: objects.
  // The sort of each table (by id) stays while the page is open.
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

  // ── The tabs ──

  function renderAll() {
    const d = state.data;
    if (!d) return;
    const hidden = num(d.traffic && d.traffic.hidden_own);
    $("admHidden").textContent = state.includeOwn ? "Our own visits, staff and team accounts are included." : hidden ? "Left out: " + int(hidden) + " of our own adult visit" + (hidden === 1 ? "" : "s") + "." : "Nothing of ours to leave out.";
    renderOverview(d);
    renderTraffic(d);
    renderLearning(d);
    renderAccounts(d);
    renderMoney(d);
    renderContentStats(d);
  }

  // Steps 1-4 are bare counts (all visitors, basis "count"); 5-7 adult visits
  // (after age is known, basis "adults"), each against its own start.
  function funnel(box, steps) {
    const list = Array.isArray(steps) ? steps : [];
    const land = list.find(s => s.step === "landing") || {};
    const startCount = num(land.events), startAdults = num(land.sessions);
    if (!startCount && !startAdults) { bars(box, [], 1, "No visits in these dates yet."); return; }
    bars(box, list.map(s => {
      const adults = s.basis === "adults";
      const base = adults ? startAdults : startCount;
      return { key: s.step, label: (STEP_NAMES[s.step] || s.step) + (adults ? " (adult visits)" : " (count, all visitors)"), n: s.n, max: base,
        text: int(s.n) + (s.step === "landing" ? "" : " · " + pct(ratio(s.n, base))) };
    }), startCount);
  }

  function byDay(rows) { const m = {}; for (const r of rows || []) m[r.day] = r; return m; }

  function renderOverview(d) {
    const t = T(d.traffic), tp = d.prev.traffic && T(d.prev.traffic);
    const l = d.learning || {}, lp = d.prev.learning || null;
    const a = T(d.accounts), ap = d.prev.accounts && T(d.prev.accounts);
    const m = d.money || {}, mp = d.prev.money || null;
    const costs = num(m.costs && m.costs.total);
    kpis($("ovKpis"), [
      { id: "loads", label: "Page loads (all visitors, counts only)", value: int(t.page_loads), cur: num(t.page_loads), prev: tp ? num(tp.page_loads) : null },
      { id: "pageviews", label: "Page views (all visitors, counts only)", value: int(t.page_views), cur: num(t.page_views), prev: tp ? num(tp.page_views) : null },
      { id: "visits", label: "Adult visits (after age is known)", value: int(t.sessions), cur: num(t.sessions), prev: tp ? num(tp.sessions) : null },
      { id: "returning", label: "Returning (adults, after age is known)", value: pct(ratio(t.returning_sessions, t.sessions)), cur: ratio(t.returning_sessions, t.sessions), prev: tp ? ratio(tp.returning_sessions, tp.sessions) : null, rate: true },
      { id: "engaged", label: "Engaged time, median (adults)", value: dur(t.engaged_median_seconds), note: "average " + dur(t.engaged_avg_seconds) },
      { id: "signups", label: "Sign-ups", value: int(a.signups), cur: num(a.signups), prev: ap ? num(ap.signups) : null },
      { id: "learners", label: "Active learners", value: int(T(l).learners), cur: num(T(l).learners), prev: lp ? num(T(lp).learners) : null, note: "weekly " + int(l.active && l.active.weekly) + " · monthly " + int(l.active && l.active.monthly) },
      { id: "questions", label: "Questions answered", value: int(T(l).questions), cur: num(T(l).questions), prev: lp ? num(T(lp).questions) : null },
      { id: "costs", label: "Costs", value: inr(costs), cur: costs, prev: mp ? num(mp.costs && mp.costs.total) : null },
      { id: "revenue", label: "Revenue (verified)", value: inr(m.revenue && m.revenue.verified_inr), note: paymentsOn() ? null : "Payments are off" },
    ]);
    const tr = byDay(d.traffic && d.traffic.days), ln = byDay(l.days), ac = byDay(d.accounts && d.accounts.days);
    const days = ((d.traffic && d.traffic.days) || (l.days) || []).map(r => r.day);
    const rows = days.map(day => ({ day, loads: num(tr[day] && tr[day].page_loads), visits: num(tr[day] && tr[day].sessions),
      signups: num(ac[day] && ac[day].email) + num(ac[day] && ac[day].google) + num(ac[day] && ac[day].other) }));
    lineChart($("ovTrend"), rows, [
      { cls: "s1", label: "page loads (all visitors)", get: r => r.loads }, { cls: "s2", label: "adult visits", get: r => r.visits }, { cls: "s3", label: "sign-ups", get: r => r.signups }],
      "Page loads, adult visits and sign-ups per day");
    funnel($("ovFunnel"), d.traffic && d.traffic.funnel);
  }

  function renderTraffic(d) {
    const tr = d.traffic || {}, t = T(tr), tp = d.prev.traffic && T(d.prev.traffic);
    kpis($("trKpis"), [
      { id: "loads", label: "Page loads (all visitors, counts only)", value: int(t.page_loads), cur: num(t.page_loads), prev: tp ? num(tp.page_loads) : null },
      { id: "pageviews", label: "Page views (all visitors, counts only)", value: int(t.page_views), cur: num(t.page_views), prev: tp ? num(tp.page_views) : null },
      { id: "visits", label: "Adult visits (after age is known)", value: int(t.sessions), cur: num(t.sessions), prev: tp ? num(tp.sessions) : null },
      { id: "new", label: "New (adults)", value: int(t.new_sessions), cur: num(t.new_sessions), prev: tp ? num(tp.new_sessions) : null },
      { id: "returning", label: "Returning (adults)", value: int(t.returning_sessions), cur: num(t.returning_sessions), prev: tp ? num(tp.returning_sessions) : null },
      { id: "avg", label: "Engaged time, average (adults)", value: dur(t.engaged_avg_seconds), cur: num(t.engaged_avg_seconds), prev: tp ? num(tp.engaged_avg_seconds) : null },
      { id: "median", label: "Engaged time, median (adults)", value: dur(t.engaged_median_seconds), note: num(t.median_days) && d.range && num(t.median_days) < spanDays(d.range.from, d.range.to) ? "from the last 90 days only" : null },
      { id: "hours", label: "Engaged hours (adults)", value: (num(t.engaged_seconds) / 3600).toFixed(1) },
    ]);
    lineChart($("trTrend"), tr.days, [
      { cls: "s1", label: "page loads (all visitors)", get: r => r.page_loads }, { cls: "s2", label: "page views (all visitors)", get: r => r.page_views }, { cls: "s3", label: "adult visits", get: r => r.sessions }],
      "Page loads, page views and adult visits per day");
    funnel($("trFunnel"), tr.funnel);
    const eng = top(tr, "engaged");
    const order = Object.keys(ENGAGED_NAMES);
    bars($("trEngaged"), order.map(k => eng.find(x => x.key === k) || { key: k, sessions: 0 }).map(x => ({ key: x.key, label: ENGAGED_NAMES[x.key], n: x.sessions, text: int(x.sessions) })),
      eng.reduce((s, x) => s + num(x.sessions), 0));
    const srcCols = (first) => [
      { key: "key", label: first, fmt: v => label(v) },
      { key: "events", label: "Page loads (all visitors)", num: true, fmt: v => int(v) },
      { key: "sessions", label: "Adult visits", num: true, fmt: v => int(v) },
      { key: "value", label: "Sign-ups (adults)", num: true, fmt: v => int(v) },
      { key: "conv", label: "Sign-up rate (adults)", num: true, fmt: (v, r) => pct(ratio(r.value, r.sessions)), sortValue: r => ratio(r.value, r.sessions) || 0 },
    ];
    const sorted = { key: "events", dir: -1 };
    table($("trSources"), "trSourcesTable", srcCols("Source"), top(tr, "source"), { sort: sorted });
    table($("trCampaigns"), "trCampaignsTable", srcCols("Campaign"), top(tr, "campaign"), { sort: sorted, empty: "No visits with a campaign tag yet." });
    table($("trContents"), "trContentsTable", srcCols("Ad"), top(tr, "content"), { sort: sorted, empty: "No visits with an ad tag yet." });
    table($("trMediums"), "trMediumsTable", srcCols("Medium"), top(tr, "medium"), { sort: sorted, empty: "No visits with a medium tag yet." });
    table($("trRefs"), "trRefsTable", srcCols("Site"), top(tr, "ref"), { sort: sorted, empty: "No visits from other sites yet." });
    table($("trPages"), "trPagesTable", [
      { key: "key", label: "Page", fmt: v => label(v) },
      { key: "events", label: "Page views (all visitors)", num: true, fmt: v => int(v) },
      { key: "sessions", label: "Adult visits", num: true, fmt: v => int(v) }], top(tr, "page"), { sort: { key: "events", dir: -1 } });
    const mocks = Object.fromEntries(top(tr, "mock").map(x => [x.key, num(x.events)]));
    table($("trExams"), "trExamsTable", [
      { key: "key", label: "Exam", fmt: v => examName(v) },
      { key: "events", label: "Views and picks (all visitors)", num: true, fmt: v => int(v) },
      { key: "sessions", label: "Adult visits", num: true, fmt: v => int(v) },
      { key: "value", label: "Sets finished", num: true, fmt: v => int(v) },
      { key: "mocks", label: "Mocks finished", num: true, fmt: (v, r) => int(mocks[r.key]), sortValue: r => mocks[r.key] || 0 }], top(tr, "exam"), { sort: { key: "events", dir: -1 } });
    const total = num(t.page_loads), adults = num(t.sessions);
    bars($("trDevice"), top(tr, "device").map(x => ({ key: x.key, label: DEVICE_NAMES[x.key] || label(x.key), n: x.events, text: int(x.events) + " · " + pct(ratio(x.events, total)) })), total);
    bars($("trLang"), top(tr, "lang").slice(0, 10).map(x => ({ key: x.key, label: label(x.key), n: x.sessions, text: int(x.sessions) + " · " + pct(ratio(x.sessions, adults)) })), adults, "No adult visits in these dates yet.");
    let names = null;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (_) {}
    bars($("trCountry"), top(tr, "country").slice(0, 10).map(x => {
      let n = label(x.key);
      if (names && /^[A-Z]{2}$/.test(x.key)) { try { n = names.of(x.key) || x.key; } catch (_) {} }
      return { key: x.key, label: n, n: x.events, text: int(x.events) + " · " + pct(ratio(x.events, total)) };
    }), total);
  }

  function renderLearning(d) {
    const l = d.learning || {}, t = T(l), lp = d.prev.learning && T(d.prev.learning), act = l.active || {};
    kpis($("lnKpis"), [
      { id: "dau", label: "Active learners a day (average)", value: nf2.format(num(act.daily_avg)) },
      { id: "lastday", label: "Active on the last day", value: int(act.last_day) },
      { id: "wau", label: "Active in the last 7 days", value: int(act.weekly) },
      { id: "mau", label: "Active in the last 30 days", value: int(act.monthly) },
      { id: "learners", label: "Active learners in these dates", value: int(t.learners), cur: num(t.learners), prev: lp ? num(lp.learners) : null },
      { id: "questions", label: "Questions answered", value: int(t.questions), cur: num(t.questions), prev: lp ? num(lp.questions) : null },
      { id: "sets", label: "Scored sets", value: int(t.sets), cur: num(t.sets), prev: lp ? num(lp.sets) : null },
      { id: "minutes", label: "Practice minutes", value: int(t.minutes), cur: num(t.minutes), prev: lp ? num(lp.minutes) : null },
      { id: "fulltests", label: "SAT full tests", value: int(t.sat_full_tests) },
    ]);
    lineChart($("lnTrend"), l.days, [
      { cls: "s1", label: "active learners", get: r => r.learners }, { cls: "s2", label: "questions", get: r => r.questions }, { cls: "s3", label: "minutes", get: r => r.minutes }],
      "Active learners, questions and minutes per day");
    const tr = d.traffic || {};
    const ex = {};
    for (const x of Array.isArray(l.by_exam) ? l.by_exam : []) ex[x.exam] = { exam: x.exam, learners: num(x.learners), sets: num(x.sets), tests: num(x.sat_full_tests), vsets: 0, vmocks: 0 };
    for (const x of top(tr, "exam")) (ex[x.key] = ex[x.key] || { exam: x.key, learners: 0, sets: 0, tests: 0, vsets: 0, vmocks: 0 }).vsets = num(x.value);
    for (const x of top(tr, "mock")) (ex[x.key] = ex[x.key] || { exam: x.key, learners: 0, sets: 0, tests: 0, vsets: 0, vmocks: 0 }).vmocks = num(x.events);
    table($("lnExams"), "lnExamsTable", [
      { key: "exam", label: "Exam", fmt: v => examName(v) },
      { key: "learners", label: "Learners", num: true, fmt: v => int(v) },
      { key: "sets", label: "Scored sets (synced)", num: true, fmt: v => int(v) },
      { key: "vsets", label: "Sets finished (visits)", num: true, fmt: v => int(v) },
      { key: "vmocks", label: "Mocks finished (visits)", num: true, fmt: v => int(v) },
      { key: "tests", label: "SAT full tests (synced)", num: true, fmt: v => int(v) }],
      Object.values(ex), { sort: { key: "learners", dir: -1 }, rowAttrs: r => ({ "data-exam": r.exam }) });
    table($("lnDays"), "lnDaysTable", [
      { key: "day", label: "Day", fmt: v => nice(v) },
      { key: "learners", label: "Learners", num: true, fmt: v => int(v) },
      { key: "questions", label: "Questions", num: true, fmt: v => int(v) },
      { key: "sets", label: "Sets", num: true, fmt: v => int(v) },
      { key: "minutes", label: "Minutes", num: true, fmt: v => int(v) }],
      (l.days || []).slice().reverse(), { sort: { key: "day", dir: -1 } });
  }

  function renderAccounts(d) {
    const a = d.accounts || {}, t = T(a), ap = d.prev.accounts && T(d.prev.accounts), now = a.now || {};
    kpis($("acKpis"), [
      { id: "signups", label: "Sign-ups", value: int(t.signups), cur: num(t.signups), prev: ap ? num(ap.signups) : null },
      { id: "email", label: "With email", value: int(t.email), note: pct(ratio(t.email, t.signups)) },
      { id: "google", label: "With Google", value: int(t.google), note: pct(ratio(t.google, t.signups)) },
      { id: "deleted", label: "Accounts deleted", value: int(t.deleted), cur: num(t.deleted), prev: ap ? num(ap.deleted) : null },
      { id: "unfinished", label: "Unfinished sign-ups deleted", value: int(t.unfinished_signups_deleted), note: "Google or email link, no birth year, deleted the same day" },
      { id: "accounts", label: "Accounts now", value: int(now.accounts), note: int(now.active_30d) + " active in the last 30 days" },
      { id: "held", label: "Held (under-18 or family)", value: int(now.held), note: int(now.parents) + " parent and " + int(now.children) + " child accounts" },
      { id: "pending", label: "Sign-ups not finished", value: int(now.unfinished), note: "no birth year yet; deleted after a day" },
    ]);
    lineChart($("acTrend"), a.days, [
      { cls: "s1", label: "email sign-ups", get: r => r.email }, { cls: "s2", label: "Google sign-ups", get: r => r.google }, { cls: "s3", label: "deleted", get: r => r.deleted }],
      "Sign-ups and deletions per day");
    $("acNote").textContent = "A sign-up is an account created. \"Unfinished deleted\" counts sign-ups started with Google or an email link and deleted the same day without a birth year (the page deletes one when the birth year given is under 18); an under-18 birth year typed in the sign-up form never reaches the server and isn't counted. Staff and team accounts are left out of these numbers unless included above.";
    table($("acDays"), "acDaysTable", [
      { key: "day", label: "Day", fmt: v => nice(v) },
      { key: "email", label: "Email", num: true, fmt: v => int(v) },
      { key: "google", label: "Google", num: true, fmt: v => int(v) },
      { key: "other", label: "Other", num: true, fmt: v => int(v) },
      { key: "deleted", label: "Deleted", num: true, fmt: v => int(v) },
      { key: "unfinished_signups_deleted", label: "Unfinished deleted", num: true, fmt: v => int(v) }],
      (a.days || []).slice().reverse(), { sort: { key: "day", dir: -1 } });
    renderAcquisition(d.acquisition);
  }

  // M0: adult sign-ups per source x campaign x ad (our links' utm tags, saved
  // on adults' new accounts), and for the tagged ones how many finished a
  // practice set by the day after (admin_acquisition_stats; untagged: sign-ups
  // only, activated null). Values are textContent, as elsewhere.
  function renderAcquisition(q) {
    const box = $("acAcq");
    if (!box) return;
    if (!q) { clear(box); box.appendChild(el("p", { class: "adm-empty", text: "Not available yet (the server doesn't have it)." })); return; }
    const t = T(q);
    $("acAcqNote").textContent = int(t.tagged_signups) + " of " + int(t.signups) + " adult sign-ups came through a tagged link (" + int(t.tagged_confirmed) + " of them confirmed their email); " + int(t.tagged_activated) + " activated. " +
      "Confirmed: the email address was confirmed (Google sign-ups always are); bots and mistyped addresses don't confirm, so judge an ad on this column. " +
      "Activated (tagged sign-ups only): finished a practice set on the sign-up day or by the day 24 hours after it (progress keeps days, not times, so up to just under 48 hours). Accounts deleted since aren't counted; tags are cleared 90 days after sign-up, so older sign-ups show as (none). (none): no tag, sign-ups only.";
    table(box, "acAcqTable", [
      { key: "source", label: "Source", fmt: v => label(v) },
      { key: "campaign", label: "Campaign", fmt: v => label(v) },
      { key: "content", label: "Ad", fmt: v => label(v) },
      { key: "signups", label: "Sign-ups", num: true, fmt: v => int(v) },
      { key: "confirmed", label: "Confirmed", num: true, fmt: v => int(v) },
      { key: "activated", label: "Activated", num: true, fmt: v => (v == null ? "–" : int(v)) },
      { key: "rate", label: "Rate", num: true, sortValue: r => (r.activated == null ? -1 : ratio(r.activated, r.signups)), fmt: (v, r) => (r.activated == null ? "–" : pct(ratio(r.activated, r.signups))) }],
      Array.isArray(q.rows) ? q.rows : [], { sort: { key: "signups", dir: -1 }, empty: "No adult sign-ups in these dates." });
  }

  // ── Team accounts (Accounts tab): emails come masked from the server; every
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

  // Payments are on once a Razorpay key is set in config.js (core/plans.js).
  const paymentsOn = () => !!String((self.SATPREP_CONFIG || {}).RAZORPAY_KEY_ID || "").trim();

  function renderMoney(d) {
    const m = d.money || {}, c = m.costs || {}, rv = m.revenue || {}, mp = d.prev.money || null;
    const pay = $("mnPayments");
    pay.hidden = paymentsOn() && num(rv.recorded_all_time) > 0;
    pay.textContent = paymentsOn() ? "No verified payments yet." : "Payments are off: plans aren't on sale, so there is no revenue to show. Revenue here will be payments the server verified with Razorpay only.";
    kpis($("mnKpis"), [
      { id: "costs", label: "Costs", value: inr(c.total), cur: num(c.total), prev: mp ? num(mp.costs && mp.costs.total) : null },
      { id: "revenue", label: "Revenue (verified)", value: inr(rv.verified_inr), note: int(rv.payments) + " payment" + (num(rv.payments) === 1 ? "" : "s") },
      { id: "per-signup", label: "Cost per sign-up", value: m.cost_per_signup == null ? "–" : inr(m.cost_per_signup), note: int(m.signups) + " sign-ups" },
      { id: "per-learner", label: "Cost per active learner", value: m.cost_per_learner == null ? "–" : inr(m.cost_per_learner), note: int(m.learners) + " active learners" },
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
          (p.coverage ? `<span>Picker says: ${p.coverage.chapters} of ${p.coverage.of}</span>` : "") +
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
    if (current.stats) load();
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
  self.ADMIN_DASH = { state: () => state, load, showView, loadApprovals, loadDeploys };
})();
