/*
 * "Report a problem" on every question (platform P8). A small link under a
 * question's explanation opens one dialog: what's wrong (wrong answer, unclear
 * question, typo, explanation wrong, other) and an optional comment (at most
 * 500 characters), with a line asking not to include personal information.
 * The link and the dialog are in the page's language (core/strings.js q.report
 * and report.*); SAT's screens keep English.
 *
 * Where the link shows: platform practice (core/runner.js: the feedback after
 * an answer and the results' review), a platform mock's review (core/mock.js),
 * and SAT's answer review (script.js reviewItemHtml: practice results and the
 * full test's score report). Each place puts REPORT.linkHtml({ id, rev, pack })
 * in its markup; the click is handled here, for every one of them.
 *
 * A report: { item, rev, pack, reason, comment, app, at }. item and rev: the
 * question's stable ID and revision (q._id, q._rev); pack: the exam pack it
 * was shown in; app: the app's version (script.js's cache-busting number);
 * at: when (ISO time). Nothing about who sent it.
 *
 * Where it goes:
 *   demo     (SATPREP_BACKEND.isDemo()) the device only: a queue in this
 *            browser's localStorage (xp.pf.reports, device only, in the data
 *            export, never synced), and the dialog says so;
 *   server   with accounts (a signed-in Supabase or local mock account):
 *            backend.submitReport(), the content_reports table
 *            (supabase/migrations/20261116000002_content_reports.sql). The
 *            server adds the account's user id under RLS: only the admin role
 *            reads reports, and never that id (admin.html);
 *   device   no account to send with (signed out, or a guest trying exams
 *            before signing up, P2): the device queue too.
 * The same limits everywhere (the SQL trigger content_report_limit(), the
 * mock backend and the queue): 20 reports a day, 3 a day for one question.
 *
 *   REPORT.linkHtml({ id, rev, pack })   the link's markup ("" for a bad id)
 *   REPORT.open({ id, rev, pack })       opens the dialog (the link does this)
 *   REPORT.send(ctx, reason, comment)    Promise of { ok, where, message } or { ok: false, code, message }
 *   REPORT.queue()                       this browser's queued reports (admin.html, tests)
 *   REPORT.REASONS, LIMITS, MAX_COMMENT, QUEUE_KEY, limitError(list, item, now)
 */
(function (root) {
  "use strict";

  const REASONS = Object.freeze([
    Object.freeze({ id: "wrong-answer", label: "The marked answer is wrong" }),
    Object.freeze({ id: "unclear", label: "The question is unclear" }),
    Object.freeze({ id: "typo", label: "Typo or formatting problem" }),
    Object.freeze({ id: "explanation", label: "The explanation is wrong" }),
    Object.freeze({ id: "other", label: "Something else" }),
  ]);
  const MAX_COMMENT = 500;
  // The device queue: a platform key with no merger (core/storage-keys.js),
  // so it stays on this device; at most QUEUE_CAP reports, the newest kept.
  const QUEUE_KEY = "xp.pf.reports";
  const QUEUE_CAP = 100;
  const LIMITS = Object.freeze({ perDay: 20, perItemPerDay: 3 });
  const DAY = 86400000;
  // The SQL table's checks (content_reports): an item ID as the banks write
  // them (phy:a7k2m9q4xz, SAT's m0123456789), a pack ID, an app version.
  const ID_RE = /^[a-z0-9][a-z0-9:_-]{1,63}$/;
  const PACK_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
  const APP_RE = /^[A-Za-z0-9._-]{1,32}$/;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ── The report itself ──
  function clean(ctx) {
    const c = ctx || {};
    const id = String(c.id || "");
    const rev = Number.isInteger(Number(c.rev)) && Number(c.rev) >= 1 ? Number(c.rev) : 1;
    const pack = PACK_RE.test(String(c.pack || "")) ? String(c.pack) : "";
    return ID_RE.test(id) && pack ? { id, rev, pack } : null;
  }
  // The app's version: script.js's cache-busting number (index.html), e.g. "web-31".
  function appVersion() {
    try {
      const el = document.querySelector('script[data-app-src^="script.js"], script[src^="script.js"]');
      const src = el ? (el.getAttribute("data-app-src") || el.getAttribute("src")) : "";
      const v = (/[?&]v=([A-Za-z0-9._-]+)/.exec(src) || [])[1];
      const out = "web-" + (v || "dev");
      return APP_RE.test(out) ? out : "web-dev";
    } catch (_) { return "web-dev"; }
  }
  function record(ctx, reason, comment) {
    return { item: ctx.id, rev: ctx.rev, pack: ctx.pack, reason, comment: comment || "", app: appVersion(), at: new Date().toISOString() };
  }

  // Too many reports? (list: earlier reports with item and at.) null, or
  // "rate-limited" (20 in the last day) / "rate-limited-item" (3 for this item).
  function limitError(list, item, now) {
    const t = Number.isFinite(now) ? now : Date.now();
    const recent = (list || []).filter(r => r && Number.isFinite(Date.parse(r.at)) && t - Date.parse(r.at) < DAY);
    if (recent.length >= LIMITS.perDay) return "rate-limited";
    if (recent.filter(r => r.item === item).length >= LIMITS.perItemPerDay) return "rate-limited-item";
    return null;
  }

  // ── The device queue (try/catch, like script.js) ──
  function queue() {
    try {
      const v = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
      return Array.isArray(v) ? v.filter(r => r && typeof r === "object" && typeof r.item === "string") : [];
    } catch (_) { return []; }
  }
  function enqueue(rec) {
    const list = queue();
    const err = limitError(list, rec.item);
    if (err) return err;
    list.push(rec);
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(list.slice(-QUEUE_CAP))); } catch (_) { return "storage"; }
    return null;
  }

  // ── Where a report goes ──
  function backend() {
    const A = root.SATPREP_ACCOUNT;
    return A && A.backend && typeof A.backend.submitReport === "function" ? A.backend : null;
  }
  // A child's practice on a parent's account (the family picker): the report
  // goes on the child's profile (childSubmitReport), with no free text.
  function childUser() {
    const A = root.SATPREP_ACCOUNT;
    try { const u = A && typeof A.user === "function" ? A.user() : null; return u && u.childMode ? u : null; } catch (_) { return null; }
  }
  function mode() {
    const B = root.SATPREP_BACKEND;
    try { if (B && typeof B.isDemo === "function" && B.isDemo()) return "demo"; } catch (_) {}
    // A visitor without an account (P2 guest mode): this browser's queue, like signed out.
    if (root.SATPREP_GUEST) return "device";
    // An under-18 practising without an account (adults first, account.js): the same.
    if (root.SATPREP_DEVICE_GUEST) return "device";
    const be = backend();
    return be && (be.kind === "supabase" || be.kind === "mock") ? "server" : "device";
  }

  const MESSAGES = {
    demo: "Thanks: in this demo, reports stay in your browser.",
    device: "Thanks: this report is saved in your browser only, because you aren't signed in.",
    server: "Thanks: we'll check this question.",
    "rate-limited": "You've sent a lot of reports today. Please try again tomorrow.",
    "rate-limited-item": "You've already reported this question a few times today. Thanks: we have it.",
    "consent-required": "Reports can be sent once a parent or guardian has agreed to your account.",
    network: "Your report couldn't be sent. Check your connection and try again.",
    invalid: "That report couldn't be sent. Choose what's wrong and keep the comment under 500 characters.",
    storage: "Your report couldn't be saved in this browser.",
    unknown: "Your report couldn't be sent. Please try again.",
  };

  function send(ctx, reason, comment) {
    const c = clean(ctx);
    const kid = childUser();
    const text = kid ? "" : String(comment == null ? "" : comment).trim();
    if (!c || !REASONS.some(r => r.id === reason) || text.length > MAX_COMMENT) return Promise.resolve({ ok: false, code: "invalid", message: MESSAGES.invalid });
    const rec = record(c, reason, text);
    const m = mode();
    const local = (where) => {
      const err = enqueue(rec);
      return err ? { ok: false, code: err, message: MESSAGES[err] } : { ok: true, where, message: MESSAGES[where] };
    };
    if (m !== "server") return Promise.resolve(local(m));
    return Promise.resolve().then(() => (kid && typeof backend().childSubmitReport === "function"
      ? backend().childSubmitReport({ id: kid.childId, item: rec.item, rev: rec.rev, pack: rec.pack, reason: rec.reason, app: rec.app })
      : backend().submitReport(rec))).then(() => ({ ok: true, where: "server", message: MESSAGES.server }), (err) => {
      const code = err && err.code;
      // No account to send with after all: keep it on this device.
      if (code === "not-signed-in" || code === "not-configured") return local("device");
      if (code === "rate-limited" && /item/.test(String(err.message || ""))) return { ok: false, code: "rate-limited-item", message: MESSAGES["rate-limited-item"] };
      return { ok: false, code: code || "unknown", message: MESSAGES[code] || MESSAGES.unknown };
    });
  }

  // ── The link and the dialog ──
  function linkHtml(ctx) {
    const c = clean(ctx);
    if (!c) return "";
    // In the page's language: the link sits in the feedback, which the page's translator leaves
    // alone as content (tester B5). SAT's screens stay English.
    const I = root.I18N;
    const label = c.pack !== "sat" && I && typeof I.t === "function" && I.lang() !== "en" ? I.t("q.report") : "Report a problem";
    return `<p class="report-line"><button type="button" class="link-btn report-link" data-report-item="${esc(c.id)}" data-report-rev="${c.rev}" data-report-pack="${esc(c.pack)}" aria-haspopup="dialog">${esc(label)}</button></p>`;
  }

  let dlg = null, current = null, opener = null;
  // The dialog's words in the page's language (core/strings.js "report.*" through I18N.t), as
  // linkHtml's link is: a Marathi screen's dialog is all Marathi, the privacy line included
  // (compliance N1, 2026-12-08). A report from SAT's screens stays English. The English here is
  // the source (send()'s messages, admin and tests read it); the dialog is data-no-i18n, so the
  // page's translator never half-translates it ("Cancel" alone on an English SAT dialog).
  function say(key, en, vals) {
    const v = vals || {};
    const I = root.I18N;
    if (!(current && current.pack === "sat") && I && typeof I.t === "function" && typeof I.lang === "function" && I.lang() !== "en") {
      const s = I.t(key, v);
      if (s && s !== key) return s;
    }
    return en.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
  }
  const PRIVACY = "Please don't include personal information, such as your name, email, phone number or school.";
  const countText = (n) => say("report.count", "{n} of {max} characters", { n, max: MAX_COMMENT });
  // A result's message in the page's language: send() returns the English (MESSAGES) and its code.
  const messageOf = (res) => { const k = res.ok ? res.where : res.code; return MESSAGES[k] ? say("report.msg." + k, MESSAGES[k]) : res.message; };
  function build() {
    if (dlg) return dlg;
    dlg = document.createElement("dialog");
    dlg.id = "reportDialog";
    dlg.className = "settings-dialog report-dialog";
    dlg.setAttribute("aria-labelledby", "reportTitle");
    dlg.setAttribute("data-no-i18n", "");
    // The words go in on every open (labels()): the language may have changed since.
    dlg.innerHTML =
      `<form id="reportForm" class="settings-form" novalidate>` +
      `<div class="settings-head"><h2 id="reportTitle" class="settings-title"></h2>` +
      `<button type="button" id="reportClose" class="icon-btn">✕</button></div>` +
      `<fieldset class="settings-group report-reasons"><legend class="field-label" id="reportLegend"></legend>` +
      REASONS.map(r => `<label class="report-reason"><input type="radio" name="reportReason" value="${r.id}" /><span data-reason-label="${r.id}"></span></label>`).join("") +
      `</fieldset>` +
      `<div class="report-comment"><label class="field-label" for="reportComment"><span id="reportAdd"></span> <span class="report-optional" id="reportOptional"></span></label>` +
      `<textarea id="reportComment" class="report-text" rows="3" maxlength="${MAX_COMMENT}" aria-describedby="reportPrivacy reportCount"></textarea>` +
      `<p class="report-count" id="reportCount"></p></div>` +
      `<p class="field-note report-privacy" id="reportPrivacy"></p>` +
      `<p id="reportStatus" class="report-status" role="status" hidden></p>` +
      `<div class="onboard-actions report-actions"><button type="button" id="reportCancel" class="btn btn-secondary"></button>` +
      `<button type="submit" id="reportSend" class="btn btn-primary" disabled></button></div></form>`;
    document.body.appendChild(dlg);
    const form = $("reportForm");
    form.addEventListener("change", sync);
    form.addEventListener("input", sync);
    form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
    $("reportClose").addEventListener("click", close);
    $("reportCancel").addEventListener("click", close);
    // Esc closes it (the dialog's own cancel), and focus goes back to the link.
    dlg.addEventListener("close", () => { const o = opener; opener = null; current = null; if (o && o.isConnected) o.focus({ preventScroll: true }); });
    return dlg;
  }
  function labels() {
    const I = root.I18N;
    const sat = !!(current && current.pack === "sat");
    dlg.lang = !sat && I && typeof I.lang === "function" ? I.lang() : "en";
    $("reportTitle").textContent = say("q.report", "Report a problem");
    $("reportClose").setAttribute("aria-label", say("report.close", "Close"));
    $("reportLegend").textContent = say("report.legend", "What's wrong with this question?");
    for (const r of REASONS) dlg.querySelector(`[data-reason-label="${r.id}"]`).textContent = say("report.reason." + r.id, r.label);
    $("reportAdd").textContent = say("report.add", "Anything to add?");
    $("reportOptional").textContent = say("report.optional", "(optional)");
    $("reportPrivacy").textContent = say("report.privacy", PRIVACY);
    $("reportCancel").textContent = say("common.cancel", "Cancel");
    $("reportSend").textContent = say("report.send", "Send report");
  }
  function sync() {
    const n = $("reportComment").value.length;
    $("reportCount").textContent = countText(n);
    const picked = dlg.querySelector('input[name="reportReason"]:checked');
    $("reportSend").disabled = !picked || n > MAX_COMMENT || dlg.dataset.done === "1" || dlg.dataset.busy === "1";
  }
  function open(ctx, from) {
    const c = clean(ctx);
    if (!c) return false;
    build();
    current = c;
    opener = from || document.activeElement;
    dlg.dataset.done = "";
    dlg.dataset.busy = "";
    dlg.querySelectorAll('input[name="reportReason"]').forEach(r => { r.checked = false; r.disabled = false; });
    dlg.querySelectorAll(".report-reason").forEach(l => { l.hidden = false; });
    $("reportComment").value = "";
    // In a child's practice: the reason only (no free text from children).
    const kidNow = !!childUser();
    dlg.querySelector(".report-comment").hidden = kidNow;
    $("reportPrivacy").hidden = kidNow;
    $("reportComment").disabled = false;
    $("reportStatus").hidden = true;
    $("reportStatus").textContent = "";
    $("reportStatus").className = "report-status";
    $("reportSend").hidden = false;
    labels();
    sync();
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    const first = dlg.querySelector('input[name="reportReason"]');
    if (first) first.focus({ preventScroll: true });
    return true;
  }
  function close() {
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    else { dlg.removeAttribute("open"); dlg.dispatchEvent(new Event("close")); }
  }
  function submit() {
    if (!current || dlg.dataset.busy === "1" || dlg.dataset.done === "1") return;
    const picked = dlg.querySelector('input[name="reportReason"]:checked');
    if (!picked) return;
    dlg.dataset.busy = "1";
    sync();
    const ctx = current;
    send(ctx, picked.value, $("reportComment").value).then((res) => {
      if (current !== ctx) return;
      dlg.dataset.busy = "";
      const st = $("reportStatus");
      st.textContent = messageOf(res);
      st.className = "report-status " + (res.ok ? "is-ok" : "is-error");
      st.hidden = false;
      if (res.ok || /^rate-limited/.test(res.code)) {
        // Done: the form stays as sent, and Close is the one way on.
        dlg.dataset.done = "1";
        dlg.querySelectorAll('input[name="reportReason"]').forEach(r => { r.disabled = true; });
        $("reportComment").disabled = true;
        // The comment box, privacy line and the reasons not picked have done their job: folded
        // away, so the title, the thanks and Close all fit a 360x640 screen, Large text included
        // (tester 2026-12-08: Close sat below the fold; 2026-12-09 L1: scrolling to Close cut the
        // title and its X off). The scroll stays as a last resort for a very long message.
        dlg.querySelectorAll(".report-reason").forEach(l => { const r = l.querySelector("input"); l.hidden = !(r && r.checked); });
        dlg.querySelector(".report-comment").hidden = true;
        $("reportPrivacy").hidden = true;
        $("reportSend").hidden = true;
        $("reportCancel").textContent = say("report.close", "Close");
        $("reportCancel").focus({ preventScroll: true });
        if (typeof $("reportCancel").scrollIntoView === "function") $("reportCancel").scrollIntoView({ block: "nearest" });
      }
      sync();
    });
  }

  document.addEventListener("click", (e) => {
    const el = e.target && e.target.closest && e.target.closest("[data-report-item]");
    if (!el) return;
    e.preventDefault();
    open({ id: el.dataset.reportItem, rev: el.dataset.reportRev, pack: el.dataset.reportPack }, el);
  });

  root.REPORT = { REASONS, LIMITS, MAX_COMMENT, QUEUE_KEY, linkHtml, open, close, send, queue, limitError, mode, appVersion,
    current: () => current };
})(typeof self !== "undefined" ? self : globalThis);
