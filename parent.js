/*
 * The parent dashboard (platform P4, ops/backlog.md): a parent account's home
 * after sign-in (account.js enterParent loads this file; the app's own scripts
 * never load for a parent). Everything here goes through the backend adapter
 * (backend.js: the mock in the demo, Supabase and the "family" Edge Function
 * with real accounts); nothing of a child's is written to this device.
 *
 *   children cards  each child's name, exams, streak, the last 7
 *                   days (questions and minutes, from the platform-wide
 *                   counters sat-prep-daily and sat-prep-study-time that every
 *                   exam's practice writes), and per exam what has synced
 *   add a child     name or nickname, exams, a 4-digit PIN (typed twice),
 *                   reports, and the consent box with the notice
 *                   (templates.js familyConsentNotice, version saved); with the
 *                   first child, the parent PIN too (the family picker,
 *                   20261125000001: no birth year, no child code). The child
 *                   practises on a device where this parent is signed in:
 *                   "Who's practising?" (account.js), their name and PIN
 *   per child       rename, reset the PIN (also unlocks), reports (off, daily,
 *                   weekly; the parent-report email templates), exams, remove
 *                   (a confirmation step on the page: it deletes the child's
 *                   profile and all their progress), and "View as <name>": a
 *                   read-only view of their progress
 *   plans (P7)      each child's plan (Free, or what the parent bought) and
 *                   "Choose a plan" (core/plans.js's Plans dialog, for that
 *                   child; the parent pays, never the child), and "Plan and
 *                   billing" in your account (payments, cancel a monthly
 *                   plan); shown when FEATURES.plans is on
 *   your account    change the parent PIN (needs the current one), download
 *                   your data, delete your account (and with it every child
 *                   profile), after the same kind of confirmation
 *
 * Parental consent method: PENDING LEGAL (supabase/README.md, "Family
 * accounts"; never call it "verified" in copy); for now email_plus (confirmed email, the consent box per child,
 * and a confirmation email each time a child is added).
 *
 * Child data is shown to their parent only; it is never used for marketing,
 * and nothing on this page tracks anyone.
 *
 *   PARENT_HOME.start({ backend, user, brand, mockInbox })
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const F = () => root.FAMILY_CORE;
  const C = () => root.CONSENT;
  const REGISTRY_SRC = "packs/registry.js?v=10";

  let ctx = null;            // { backend, user, brand, mockInbox }
  let kids = [];             // listChildren()
  let progress = {};         // child id -> { key: value } (synced rows)
  let viewing = null;        // child id in the read-only view, or null
  let addOpen = false;
  let justAdded = null;      // the child just added (its code shows prominently)
  let editing = {};          // child id -> "rename" | "pin" | "exams" | "remove"
  let notes = {};            // child id -> status text
  let addRequestId = null;   // the add-child form's request id, kept across retries until it succeeds
  const newRequestId = () => (root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ (root.crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4)).toString(16)));
  let plans = null;          // { P: plans.json, rows: the children's entitlements, pays: this parent's payments } (P7)
  let pinSet = false;        // the parent PIN is set (parentPinSet())
  const plansOn = () => !!(root.PLANS && root.PLANS.flags().plans && root.PLANS_CORE);

  // ── Exams (the pack registry: offered packs only, never hidden ones; for
  // a child, only packs that expect under-18s (minorsExpected: true) and whose
  // content isn't held back (contentHold); a featured exam, the scholarship
  // exams, once its practice is open, as on the picker) ──
  let registryLoad = null;
  function loadRegistry() {
    if (Array.isArray(root.EXAM_CATALOG)) return Promise.resolve();
    if (!registryLoad) {
      registryLoad = new Promise((res) => {
        const s = document.createElement("script");
        s.src = REGISTRY_SRC;
        s.onload = res;
        s.onerror = res; // exams then show by their ids
        document.body.appendChild(s);
      });
    }
    return registryLoad;
  }
  const OFFERED = ["live", "beta", "soon"];
  const catalog = () => (Array.isArray(root.EXAM_CATALOG) ? root.EXAM_CATALOG : [])
    .filter(e => e && OFFERED.includes(e.status) && e.minorsExpected === true && !e.contentHold && (!e.featured || e.practice === "ready"));
  function examName(id) {
    const e = (root.EXAM_CATALOG || []).find(x => x.id === id);
    const name = e ? e.name : id;
    return ctx.brand && ctx.brand.markTest ? ctx.brand.markTest(name) : name;
  }

  // ── Dates and counters ──
  function dayStr(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function lastDays(n) {
    const out = [];
    const t = new Date();
    for (let i = n - 1; i >= 0; i--) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i); out.push(dayStr(d)); }
    return out;
  }
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  // sat-prep-daily: { day: { q, c, met } }; sat-prep-study-time: { day: seconds }.
  function week(p) {
    const daily = obj(p["sat-prep-daily"]), study = obj(p["sat-prep-study-time"]);
    return lastDays(7).map(d => ({ day: d, q: Number(obj(daily[d]).q) || 0, c: Number(obj(daily[d]).c) || 0, mins: Math.round((Number(study[d]) || 0) / 60), met: !!obj(daily[d]).met }));
  }
  // Days in a row the daily goal was met, up to today (or yesterday, if today isn't met yet).
  function streak(p) {
    const daily = obj(p["sat-prep-daily"]);
    const t = new Date();
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const d = dayStr(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i));
      if (obj(daily[d]).met) n++;
      else if (i === 0) continue;
      else break;
    }
    return n;
  }
  function scoresKey(id) { return id === "sat" ? "sat-prep-scores" : "xp." + id + ".scores"; }
  function practiceKey(id) { return id === "sat" ? "sat-prep-practice" : "xp." + id + ".practice"; }
  function examSummary(p, id) {
    const days = Object.keys(obj(p[scoresKey(id)])).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
    const chapters = obj(obj(p[practiceKey(id)]).chapters);
    // Questions answered and right in this exam (the chapter record of its practice).
    let n = 0, c = 0;
    for (const v of Object.values(chapters)) if (v && Number(v.n) > 0) { n += Number(v.n); c += Math.min(Number(v.c) || 0, Number(v.n)); }
    return { days, last: days.length ? days[days.length - 1] : null, chapters, n, pct: n ? Math.round(100 * c / n) : null };
  }
  const fmtDay = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); } catch (_) { return d; } };
  const prettyChapter = (id) => String(id).split(".").pop().replace(/[-_]+/g, " ").replace(/^\w/, c => c.toUpperCase());

  // ── Start ──
  async function start(c) {
    // Started again for the same parent (account.js may enter the parent page
    // twice as it signs in): keep the page and what's typed in it, and just
    // refresh (tester re-test 4).
    const same = ctx && ctx.user && c && c.user && ctx.user.id === c.user.id && $("parentHome").querySelector("#phTitle");
    ctx = c;
    if (same) return refresh();
    $("parentHome").innerHTML = `<p class="parent-loading">Loading your children…</p>`;
    await loadRegistry();
    await refresh();
  }
  // One render per settled load (tester re-test 4): a refresh that a newer one
  // overtook doesn't render, so the page is drawn once its data is in.
  let refreshSeq = 0;
  async function refresh() {
    const seq = ++refreshSeq;
    try {
      [kids, pinSet] = await Promise.all([ctx.backend.listChildren(), ctx.backend.parentPinSet ? ctx.backend.parentPinSet() : false]);
    } catch (e) {
      $("parentHome").innerHTML = `<section class="eh-card"><p class="field-error">${esc(errText(e))}</p><button type="button" class="btn btn-secondary" data-ph="retry">Try again</button></section>`;
      return;
    }
    progress = {};
    await Promise.all(kids.map(k => ctx.backend.childProgress({ id: k.id }).then(r => {
      const m = {};
      for (const row of (r && r.rows) || []) m[row.key] = row.value;
      progress[k.id] = m;
    }).catch(() => { progress[k.id] = {}; })));
    // Plans (P7, core/plans.js): each child's entitlements (the parent reads them; RLS).
    plans = null;
    if (plansOn()) {
      try { plans = { P: await root.SATPREP_BACKEND.loadPlans(), rows: await ctx.backend.loadEntitlements(), pays: await ctx.backend.loadPayments().catch(() => []) }; } catch (_) { plans = null; }
    }
    if (seq !== refreshSeq) return;
    if (!kids.length) addOpen = true;
    render();
  }
  function errText(e) {
    const code = e && e.code;
    if (code === "network") return "You're offline or the server can't be reached. Check your connection and try again.";
    if (code === "rate-limited") return "Too many tries for now. Wait a few minutes and try again.";
    // P7 (compliance N3): a paid plan couldn't be cancelled at Razorpay, so nothing was removed.
    if (code === "plan-cancel-failed") return "We couldn't cancel your plan; try again or contact us.";
    // add-child with a request id another request is still handling.
    if (code === "busy") return "This child is still being added. Check your children in a moment.";
    if (code === "invalid-credentials") return "That parent PIN isn't right.";
    if (code === "minor-year") return e.message;
    // The family lock: the parent unlock ran out (30 minutes without parent actions).
    if (code === "parent-locked") { setTimeout(() => { const A = root.SATPREP_ACCOUNT; if (A && A.parentLockedAgain) A.parentLockedAgain(); }, 1500); return "Your parent PIN is needed again. Opening “Who's practising?”…"; }
    if (code === "locked") return "Too many wrong PINs, so the parent PIN is locked for " + (e.minutes || 15) + " minutes.";
    if (code === "invalid" && e.message && e.message !== "invalid") return e.message.replace(/\.?$/, ".");
    return "Something went wrong. Please try again.";
  }

  // ── Rendering ──
  // What the parent typed or ticked in an open form survives a redraw.
  function formState(home) {
    const out = [];
    for (const f of home.querySelectorAll("form[data-ph-form]")) {
      const key = f.dataset.phForm + "|" + (f.dataset.id || "");
      for (const el of f.elements) if (el.name) out.push({ key, name: el.name, value: el.value, checked: el.checked, type: el.type });
    }
    return out;
  }
  function restoreState(home, saved) {
    for (const s of saved) {
      const f = [...home.querySelectorAll("form[data-ph-form]")].find(x => x.dataset.phForm + "|" + (x.dataset.id || "") === s.key);
      if (!f) continue;
      const els = [...f.elements].filter(e => e.name === s.name);
      for (const el of els) {
        if (el.type === "checkbox" || el.type === "radio") { if (el.value === s.value && el.checked !== s.checked) { el.checked = s.checked; el.dispatchEvent(new Event("change", { bubbles: true })); } }
        else if (el.value !== s.value && el.type !== "password") { el.value = s.value; el.dispatchEvent(new Event("input", { bubbles: true })); }
      }
    }
  }
  function render() {
    const home = $("parentHome");
    const saved = formState(home);
    try { renderPage(home); } finally { restoreState(home, saved); }
  }
  function renderPage(home) {
    if (viewing && kids.some(k => k.id === viewing)) { home.innerHTML = childViewHtml(kids.find(k => k.id === viewing)); focusFirst("#phViewTitle"); return; }
    viewing = null;
    const demo = ctx.backend.isMock ? `<p class="parent-demo">Demo: these accounts and emails stay in this browser. <button type="button" class="link-btn" data-ph="inbox">Open mock inbox</button></p>` : "";
    home.innerHTML =
      `<div class="parent-intro"><h1 id="phTitle" class="picker-title" tabindex="-1">Your children</h1>` +
      `<p class="picker-sub">Add each child here with their name and a 4-digit PIN. They practise on a device where you're signed in: they choose their name under “Who's practising?” and enter their PIN. Leaving their practice needs your parent PIN. You see their progress and choose their report emails.</p>` +
      `<p class="field-note" data-identity-note>Coming soon: Indian law will ask us to confirm that a child's parent or guardian is an identifiable adult. Before May 2027 we'll ask you to confirm your identity and age (for example with DigiLocker); without it your children's profiles are paused and later deleted.</p>${demo}</div>` +
      (justAdded ? addedHtml(justAdded) : "") +
      `<ul class="parent-kids" id="phKids">${kids.map(cardHtml).join("")}</ul>` +
      (addOpen ? addFormHtml() : `<p><button type="button" class="btn btn-primary" data-ph="add-open">Add a child</button></p>`) +
      accountHtml();
    if (addOpen) {
      const box = home.querySelector("[data-family-notice-body]");
      const acct = root.SATPREP_ACCOUNT;
      if (box && acct && acct.renderFamilyNotice) acct.renderFamilyNotice(box, ctx.user.profile.country);
    }
    // Plan and billing (P7): the payments this parent made, and cancelling a monthly plan.
    if (plansOn()) root.PLANS.renderBilling();
    // "Who's practising?" in the header, once there is a child and a parent PIN.
    const pick = $("parentPicker");
    if (pick) pick.hidden = !(kids.length && pinSet);
  }
  function focusFirst(sel) { const el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }); }

  function addedHtml(k) {
    return `<section class="eh-card parent-added" role="status" aria-live="polite"><h2 class="eh-card-title">${esc(k.name)} is set up</h2>` +
      `<p>${esc(k.name)} can practise now: on a device where you're signed in, choose “Who's practising?”, then ${esc(k.name)}, and enter the PIN you chose.</p>` +
      // Only say the email went if it did (E2E B3); a failed one is retried hourly.
      (k.emailed === false
        ? `<p class="field-note" data-email="pending">${esc(k.name)} is added, but we couldn't email you the confirmation yet; we'll keep trying.</p>`
        : `<p class="field-note" data-email="sent">We've emailed you a confirmation with how to remove them.</p>`) +
      `<button type="button" class="link-btn" data-ph="added-ok">Done</button></section>`;
  }

  function cardHtml(k) {
    const p = progress[k.id] || {};
    const w = week(p);
    const max = Math.max(1, ...w.map(x => x.q));
    const totalQ = w.reduce((a, x) => a + x.q, 0), totalM = w.reduce((a, x) => a + x.mins, 0);
    const s = streak(p);
    const bars = w.map(x => `<li class="ph-bar" title="${esc(fmtDay(x.day))}: ${x.q} questions, ${x.mins} min"><span class="ph-bar-fill" style="height:${Math.round(100 * x.q / max)}%"></span><span class="ph-bar-day">${esc(fmtDay(x.day).slice(0, 2))}</span></li>`).join("");
    const exams = k.exams.length ? k.exams.map(id => {
      const e = examSummary(p, id);
      return `<li class="ph-exam"><span class="ph-exam-name">${esc(examName(id))}</span><span class="ph-exam-meta">${e.last ? "Last practised " + esc(fmtDay(e.last)) + " · " + e.days.length + " practice day" + (e.days.length === 1 ? "" : "s") + (e.n ? " · " + e.n + " questions, " + e.pct + "% right" : "") : "No practice yet"}</span></li>`;
    }).join("") : `<li class="ph-exam ph-exam-none">No exams chosen yet.</li>`;
    const locked = k.lockedUntil ? `<p class="ph-locked" role="status">Locked after too many wrong PINs, until ${esc(new Date(k.lockedUntil).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}. Setting a new PIN unlocks it.</p>` : "";
    const mode = editing[k.id];
    const note = notes[k.id] ? `<p class="field-saved" role="status">${esc(notes[k.id])}</p>` : "";
    return `<li class="eh-card ph-kid" data-kid="${esc(k.id)}">` +
      `<div class="ph-kid-head"><h2 class="eh-card-title ph-kid-name">${esc(k.name)}</h2>${k.code ? `<span class="ph-kid-meta">${k.birthYear ? "Born " + esc(k.birthYear) + " · " : ""}Code <b class="parent-code">${esc(k.code)}</b></span>` : ""}</div>` +
      locked +
      `<div class="ph-stats"><div class="ph-stat"><span class="ph-stat-n">${s}</span><span class="ph-stat-l">day streak</span></div>` +
      `<div class="ph-stat"><span class="ph-stat-n">${totalQ}</span><span class="ph-stat-l">questions, 7 days</span></div>` +
      `<div class="ph-stat"><span class="ph-stat-n">${totalM}</span><span class="ph-stat-l">minutes, 7 days</span></div></div>` +
      `<ol class="ph-bars" aria-label="Questions per day, last 7 days">${bars}</ol>` +
      `<h3 class="ph-sub">Exams</h3><ul class="ph-exams">${exams}</ul>` +
      planHtml(k) +
      `<p class="field-note">Practice in every exam syncs from ${esc(k.name)}'s devices; full mock tests stay on the device they were taken on. Questions, minutes and the streak count every exam.</p>` +
      `<div class="ph-report"><label class="field ph-inline"><span class="field-sub">Progress emails to you</span>` +
      `<select data-ph-report="${esc(k.id)}" class="field-input">${[["off", "None"], ["daily", "Daily"], ["weekly", "Weekly (Mondays)"]].map(([v, l]) => `<option value="${v}"${k.report === v ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>` +
      note +
      (mode ? editHtml(k, mode) : "") +
      `<div class="ph-actions">` +
      `<button type="button" class="btn btn-primary" data-ph="view" data-id="${esc(k.id)}">View as ${esc(k.name)}</button>` +
      `<button type="button" class="btn btn-secondary" data-ph="rename" data-id="${esc(k.id)}">Rename</button>` +
      `<button type="button" class="btn btn-secondary" data-ph="pin" data-id="${esc(k.id)}">Reset PIN</button>` +
      `<button type="button" class="btn btn-secondary" data-ph="exams" data-id="${esc(k.id)}">Exams</button>` +
      `<button type="button" class="btn btn-danger" data-ph="remove" data-id="${esc(k.id)}">Remove</button></div></li>`;
  }

  // The child's plan (P7): Free, or what the parent bought, and a button to the Plans dialog.
  function planHtml(k) {
    if (!plansOn() || !plans) return "";
    const PC = root.PLANS_CORE;
    const s = PC.summary(plans.rows.filter(r => r.user_id === k.userId));
    const p = s && PC.plan(plans.P, s.plan);
    const when = s && s.endsAt ? new Date(s.endsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
    const text = s ? `${esc(p ? p.name : s.plan)}${s.pack ? " · " + esc(examName(s.pack)) : ""}${when ? (s.autoRenew ? " · renews " : " · until ") + esc(when) : ""}` : "Free";
    // Cancel (compliance P7 F1): each monthly plan this parent pays for this child.
    const mine = root.PLANS.cancellable(plans.pays, plans.rows.filter(r => r.user_id === k.userId), ctx.user);
    const cancel = mine.map(r => `<button type="button" class="btn btn-secondary" data-pl="cancel" data-sub="${esc(r.source_ref)}">Cancel monthly plan</button>`).join("");
    // A monthly plan this parent cancelled: a note in the Cancel button's place (focus lands there after a cancel).
    const subs = new Set((plans.pays || []).map(x => x.rzp_subscription_id).filter(Boolean));
    const stopped = root.PLANS_CORE.active(plans.rows.filter(r => r.user_id === k.userId)).filter(r => !r.auto_renew && r.cancelled_at && subs.has(r.source_ref))
      .map(r => `<span class="ph-plan-note" data-sub="${esc(r.source_ref)}" tabindex="-1" role="status">Cancelled: won't renew</span>`).join("");
    // "Plans" first, on its own row under the text, so it never moves when Cancel turns into the note (tester re-test 2).
    return `<div class="ph-plan" data-ph-plan="${esc(k.id)}"><span class="ph-plan-text">Plan: <b>${text}</b></span>` +
      `<span class="ph-plan-actions"><button type="button" class="btn btn-secondary" data-pl="pricing" data-child="${esc(k.userId)}" data-child-name="${esc(k.name)}">${s ? "Plans" : "Choose a plan"}</button>${cancel}${stopped}</span></div>`;
  }

  function examChecks(selected, name) {
    return `<fieldset class="ph-exam-checks"><legend class="field-sub">Exams</legend>` + catalog().map(e =>
      `<label class="auth-check"><input type="checkbox" name="${name}" value="${esc(e.id)}"${selected.includes(e.id) ? " checked" : ""} /> <span>${esc(examName(e.id))}</span></label>`).join("") + `</fieldset>`;
  }

  function editHtml(k, mode) {
    const id = esc(k.id);
    if (mode === "rename") {
      return `<form class="ph-edit" data-ph-form="rename" data-id="${id}" novalidate><label class="field"><span class="field-sub">Name or nickname</span><input name="name" class="field-input" maxlength="30" value="${esc(k.name)}" autocomplete="off" /></label>` +
        `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Save name</button><button type="button" class="link-btn" data-ph="cancel" data-id="${id}">Cancel</button></div></form>`;
    }
    if (mode === "pin") {
      return `<form class="ph-edit" data-ph-form="pin" data-id="${id}" novalidate><p class="field-note">A new PIN replaces the old one at once and unlocks the profile.</p>` +
        `<div class="auth-grid"><label class="field"><span class="field-sub">New PIN (4 digits)</span><input name="pin" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label>` +
        `<label class="field"><span class="field-sub">Type it again</span><input name="pin2" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label></div>` +
        `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Set PIN</button><button type="button" class="link-btn" data-ph="cancel" data-id="${id}">Cancel</button></div></form>`;
    }
    if (mode === "exams") {
      return `<form class="ph-edit" data-ph-form="exams" data-id="${id}" novalidate>${examChecks(k.exams, "exam")}` +
        `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Save exams</button><button type="button" class="link-btn" data-ph="cancel" data-id="${id}">Cancel</button></div></form>`;
    }
    // remove: the confirmation step on the page.
    return `<form class="ph-edit ph-remove" data-ph-form="remove" data-id="${id}" novalidate><h3 class="ph-sub">Remove ${esc(k.name)}?</h3>` +
      `<p>This deletes ${esc(k.name)}'s profile and all their practice progress, on our servers and on every device the next time it opens. It withdraws your consent for them. It can't be undone.</p>` +
      // The wording on paid plans ([legal review] of refunds is in ops/backlog.md, P7 go-live).
      (plansOn() ? `<p>Any monthly plan for ${esc(k.name)} is cancelled now, so it won't renew, and a yearly plan ends with ${esc(k.name)}'s profile. Time already paid for isn't refunded automatically; contact us about refunds. If we can't cancel a plan, nothing is removed and we tell you.</p>` : "") +
      `<label class="auth-check"><input type="checkbox" name="sure" /> <span>I understand: delete ${esc(k.name)} and all their progress.</span></label>` +
      `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-danger" disabled>Remove ${esc(k.name)}</button><button type="button" class="link-btn" data-ph="cancel" data-id="${id}">Cancel</button></div></form>`;
  }

  function addFormHtml() {
    const full = kids.length >= F().MAX_CHILDREN;
    if (full) return `<section class="eh-card"><p>You've added ${F().MAX_CHILDREN} children, the most for one account.</p></section>`;
    // With the first child, the parent PIN (it locks child mode and the picker's parent tile).
    const parentPin = pinSet ? "" :
      `<fieldset class="ph-parent-pin"><legend class="field-sub">Your parent PIN</legend>` +
      `<p class="field-note">4 digits that only you know. Your children need it to leave their practice or switch profile, and it opens your parent page from “Who's practising?”.</p>` +
      `<div class="auth-grid"><label class="field"><span class="field-sub">Parent PIN</span><input name="ppin" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label>` +
      `<label class="field"><span class="field-sub">Type it again</span><input name="ppin2" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label></div></fieldset>`;
    return `<form class="eh-card ph-add" id="phAdd" data-ph-form="add" novalidate aria-labelledby="phAddTitle"><h2 id="phAddTitle" class="eh-card-title">Add a child</h2>` +
      `<p class="field-note">For your children aged 13 to 17. We only ask for a name or nickname: never your child's email, phone number or photo.</p>` +
      parentPin +
      `<label class="field"><span class="field-sub">Name or nickname</span><input name="name" class="field-input" maxlength="30" autocomplete="off" /></label>` +
      examChecks([], "exam") +
      `<div class="auth-grid"><label class="field"><span class="field-sub">PIN for them (4 digits)</span><input name="pin" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label>` +
      `<label class="field"><span class="field-sub">Type the PIN again</span><input name="pin2" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label></div>` +
      `<label class="field ph-inline"><span class="field-sub">Progress emails to you</span><select name="report" class="field-input"><option value="weekly" selected>Weekly (Mondays)</option><option value="daily">Daily</option><option value="off">None</option></select></label>` +
      `<details class="auth-notice" open><summary>What you agree to (notice ${esc(C().CONSENT_NOTICE_VERSION)})</summary><div data-family-notice-body></div></details>` +
      `<label class="auth-check"><input type="checkbox" name="age1317" /> <span>My child is between 13 and 17 years old.</span></label>` +
      `<label class="auth-check"><input type="checkbox" name="agree" /> <span>I'm this child's parent or legal guardian, and I consent to ${esc(ctx.brand.name)} processing their data as the notice says.</span></label>` +
      `<p class="field-error" data-error role="alert" hidden></p>` +
      `<div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Add child</button>${kids.length ? `<button type="button" class="link-btn" data-ph="add-cancel">Cancel</button>` : ""}</div></form>`;
  }

  // "Birth year" (20261202000001_birth_year_edit.sql): the parent's own, to
  // another adult year only (the server refuses an under-18 year: email privacy@).
  function birthHtml() {
    const by = ctx.user.profile && ctx.user.profile.birthYear;
    if (!Number.isInteger(by) || !ctx.backend.updateMyBirthYear) return "";
    if (editing._account !== "birth") return `<p class="field-note ph-birth">Birth year: <b data-ph-birth>${esc(by)}</b> <button type="button" class="link-btn" data-ph="birth-open">Edit</button></p>`;
    const now = new Date().getFullYear();
    let opts = "";
    for (let y = now - 19; y >= now - 100; y--) opts += `<option value="${y}"${y === by ? " selected" : ""}>${y}</option>`;
    return `<form class="ph-edit" data-ph-form="birth" novalidate><label class="field ph-inline"><span class="field-sub">Birth year</span><select name="year" class="field-input">${opts}</select></label>` +
      `<p class="field-note">Your country can't be changed.</p><p class="field-error" data-error role="alert" hidden></p>` +
      `<div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="link-btn" data-ph="delete-cancel">Cancel</button></div></form>`;
  }

  function accountHtml() {
    return `<section class="eh-card ph-account" aria-labelledby="phAcctTitle"><h2 id="phAcctTitle" class="eh-card-title">Your account</h2>` +
      `<p class="field-note">${esc(ctx.user.email || "")}. Children's data is shown to you only; we never use it for marketing.</p>` +
      birthHtml() +
      (plansOn() ? `<div class="acct-billing" id="acctBilling"></div>` : "") +
      `<div class="ph-actions">${pinSet ? `<button type="button" class="btn btn-secondary" data-ph="ppin-open">Change parent PIN</button>` : ""}<button type="button" class="btn btn-secondary" data-ph="export">Download my data</button>` +
      `<button type="button" class="btn btn-danger" data-ph="delete-open">Delete my account</button></div>` +
      (editing._account === "ppin"
        ? `<form class="ph-edit" data-ph-form="ppin" novalidate><div class="auth-grid"><label class="field"><span class="field-sub">Current parent PIN</span><input name="current" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="current-password" /></label>` +
          `<label class="field"><span class="field-sub">New parent PIN (4 digits)</span><input name="pin" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label>` +
          `<label class="field"><span class="field-sub">Type it again</span><input name="pin2" type="password" inputmode="numeric" maxlength="4" class="field-input" autocomplete="new-password" /></label></div>` +
          `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-primary">Set parent PIN</button><button type="button" class="link-btn" data-ph="delete-cancel">Cancel</button><button type="button" class="link-btn" data-ph="ppin-forgot">Forgot PIN?</button></div></form>`
        : "") +
      (notes._account ? `<p class="field-saved" role="status">${esc(notes._account)}</p>` : "") +
      (editing._account === "delete"
        ? `<form class="ph-edit ph-remove" data-ph-form="delete" novalidate><p>This deletes your account and every child profile on it, with all their progress. It can't be undone.</p>` +
          (plansOn() ? `<p>Any monthly plan you pay for is cancelled now, so it won't renew, and yearly plans end with the account. Time already paid for isn't refunded automatically; contact us about refunds. If we can't cancel a plan, nothing is deleted and we tell you.</p>` : "") +
          `<label class="auth-check"><input type="checkbox" name="sure" /> <span>I understand: delete my account and my children's profiles.</span></label>` +
          `<p class="field-error" data-error role="alert" hidden></p><div class="ph-edit-actions"><button type="submit" class="btn btn-danger" disabled>Delete everything</button><button type="button" class="link-btn" data-ph="delete-cancel">Cancel</button></div></form>`
        : "") +
      `<p class="field-note"><a class="acct-link" href="privacy.html" target="_blank" rel="noopener">Privacy notice</a></p></section>`;
  }

  // The read-only view of a child's progress.
  function childViewHtml(k) {
    const p = progress[k.id] || {};
    const w = week(p);
    const rows = w.map(x => `<tr><th scope="row">${esc(fmtDay(x.day))}</th><td>${x.q}</td><td>${x.q ? Math.round(100 * Math.min(x.c, x.q) / x.q) + "%" : "–"}</td><td>${x.mins}</td><td>${x.met ? "✓" : ""}</td></tr>`).join("");
    const exams = k.exams.map(id => {
      const e = examSummary(p, id);
      const ch = Object.entries(e.chapters).filter(([, v]) => v && Number(v.n) > 0)
        .map(([cid, v]) => ({ name: prettyChapter(cid), n: Number(v.n), pct: Math.round(100 * Math.min(Number(v.c) || 0, Number(v.n)) / Number(v.n)) }))
        .sort((a, b) => a.pct - b.pct).slice(0, 8);
      return `<section class="eh-card"><h2 class="eh-card-title">${esc(examName(id))}</h2>` +
        (e.last ? `<p>Practised on ${e.days.length} day${e.days.length === 1 ? "" : "s"}, most recently ${esc(fmtDay(e.last))}${e.n ? `: ${e.n} questions answered, ${e.pct}% right` : ""}.</p>` : `<p>No practice for this exam yet.</p>`) +
        (ch.length ? `<div class="eh-table-wrap"><table class="eh-table"><caption>Chapters, weakest first</caption><thead><tr><th scope="col">Chapter</th><th scope="col">Answered</th><th scope="col">Right</th></tr></thead><tbody>` +
          ch.map(c => `<tr><th scope="row">${esc(c.name)}</th><td>${c.n}</td><td>${c.pct}%</td></tr>`).join("") + `</tbody></table></div>` : "") + `</section>`;
    }).join("");
    return `<div class="parent-intro"><p><button type="button" class="link-btn" data-ph="view-back">← Back to your children</button></p>` +
      `<h1 id="phViewTitle" class="picker-title" tabindex="-1">${esc(k.name)}'s progress</h1>` +
      `<p class="picker-sub">Read only: what ${esc(k.name)} sees in their own practice, summed up. You can't answer or change anything here.</p></div>` +
      `<section class="eh-card"><h2 class="eh-card-title">The last 7 days, every exam</h2><p>Streak: <b>${streak(p)}</b> day${streak(p) === 1 ? "" : "s"} of meeting the daily goal.</p>` +
      `<div class="eh-table-wrap"><table class="eh-table" id="phWeek"><thead><tr><th scope="col">Day</th><th scope="col">Questions</th><th scope="col">Right</th><th scope="col">Minutes</th><th scope="col">Goal met</th></tr></thead><tbody>${rows}</tbody></table></div></section>` +
      (exams || `<section class="eh-card"><p>No exams chosen yet.</p></section>`);
  }

  // ── Actions ──
  function formError(form, msg) { const el = form.querySelector("[data-error]"); el.textContent = msg; el.hidden = false; }
  async function busy(form, fn) {
    const bs = [...form.querySelectorAll("button")];
    bs.forEach(b => { b.dataset.was = b.disabled ? "1" : ""; b.disabled = true; });
    try { return await fn(); } finally { bs.forEach(b => { b.disabled = b.dataset.was === "1"; }); }
  }
  const pinsOf = (form, a = "pin", b = "pin2") => {
    const pin = form.elements[a].value.trim(), pin2 = form.elements[b].value.trim();
    const bad = F().pinProblem(pin);
    if (bad) return { error: bad };
    if (pin !== pin2) return { error: "The two PINs don't match." };
    return { pin };
  };

  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-ph]");
    if (!b || !ctx || !$("parentMain") || $("parentMain").hidden) return;
    const act = b.dataset.ph, id = b.dataset.id;
    if (act === "retry") return refresh();
    if (act === "inbox") return ctx.mockInbox && ctx.mockInbox();
    if (act === "add-open") { addOpen = true; justAdded = null; addRequestId = null; render(); focusFirst("#phAdd input[name=name]"); return; }
    if (act === "add-cancel") { addOpen = false; render(); return; }
    if (act === "added-ok") { justAdded = null; render(); return; }
    if (act === "view") { viewing = id; render(); window.scrollTo(0, 0); return; }
    if (act === "view-back") { viewing = null; render(); focusFirst("#phTitle"); return; }
    if (["rename", "pin", "exams", "remove"].includes(act)) {
      editing = { [id]: act }; notes = {};
      render();
      const f = document.querySelector(`[data-ph-form="${act}"][data-id="${CSS.escape(id)}"]`);
      const first = f && f.querySelector("input");
      if (first) first.focus();
      return;
    }
    if (act === "cancel") { editing = {}; render(); return; }
    if (act === "delete-open") { editing = { _account: "delete" }; render(); return; }
    if (act === "ppin-forgot") { const A = root.SATPREP_ACCOUNT; if (A && A.openPinReset) A.openPinReset(); return; }
    if (act === "birth-open") { editing = { _account: "birth" }; notes = {}; render(); focusFirst("[data-ph-form=birth] select"); return; }
    if (act === "ppin-open") { editing = { _account: "ppin" }; notes = {}; render(); focusFirst("[data-ph-form=ppin] input"); return; }
    if (act === "delete-cancel") { editing = {}; render(); return; }
    if (act === "export") {
      try {
        const out = { exported_at: new Date().toISOString(), app: ctx.brand.name, server: await ctx.backend.exportMyData() };
        const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = String(ctx.brand.name).toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-my-data.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
        root.PARENT_HOME.lastExport = out;
      } catch (err) { alert(errText(err)); }
    }
  });

  document.addEventListener("change", async (e) => {
    if (!ctx) return;
    const t = e.target;
    if (t.dataset && t.dataset.phReport) {
      const id = t.dataset.phReport;
      try {
        await ctx.backend.updateChild({ id, report: t.value });
        const k = kids.find(x => x.id === id);
        if (k) k.report = t.value;
        notes = { [id]: t.value === "off" ? "Progress emails are off." : "Saved: " + t.value + " progress emails." };
      } catch (err) { notes = { [id]: errText(err) }; }
      render();
      return;
    }
    // The remove and delete confirmations: the button works only once ticked.
    const f = t.closest && t.closest("[data-ph-form=remove],[data-ph-form=delete]");
    if (f && t.name === "sure") f.querySelector("button[type=submit]").disabled = !t.checked;
  });

  document.addEventListener("submit", async (e) => {
    const f = e.target.closest && e.target.closest("[data-ph-form]");
    if (!f || !ctx) return;
    e.preventDefault();
    const kind = f.dataset.phForm, id = f.dataset.id;
    try {
      if (kind === "add") {
        const name = F().cleanName(f.elements.name.value);
        const nameBad = F().nameProblem(name);
        if (nameBad) return formError(f, nameBad);
        let ppin = null;
        if (!pinSet) {
          const pp = pinsOf(f, "ppin", "ppin2");
          if (pp.error) return formError(f, "Parent PIN: " + pp.error);
          ppin = pp.pin;
        }
        const pins = pinsOf(f);
        if (pins.error) return formError(f, pins.error);
        if (ppin && pins.pin === ppin) return formError(f, "Use a child's PIN that isn't your parent PIN.");
        if (!f.elements.age1317.checked) return formError(f, "Profiles are for children aged 13 to 17: tick the box to confirm your child's age.");
        if (!f.elements.agree.checked) return formError(f, "Tick the consent box to add your child.");
        const exams = [...f.querySelectorAll("input[name=exam]:checked")].map(x => x.value);
        // The parent PIN first (set_parent_pin()); then the child.
        if (ppin) { await busy(f, () => ctx.backend.setParentPin({ pin: ppin })); pinSet = true; }
        // One request id per submission (E2E 2026-11-16): a retry of it returns the first child.
        if (!addRequestId) addRequestId = newRequestId();
        const k = await busy(f, () => ctx.backend.addChild({ name, exams, pin: pins.pin, report: f.elements.report.value, noticeVersion: C().CONSENT_NOTICE_VERSION, requestId: addRequestId, ageBand: "13-17" }));
        addRequestId = null;
        justAdded = k;
        addOpen = false;
        await refresh();
        focusFirst(".parent-added");
        return;
      }
      if (kind === "rename") {
        const name = F().cleanName(f.elements.name.value);
        const bad = F().nameProblem(name);
        if (bad) return formError(f, bad);
        await busy(f, () => ctx.backend.updateChild({ id, name }));
        editing = {}; notes = { [id]: "Name saved." };
        await refresh();
        return;
      }
      if (kind === "pin") {
        const pins = pinsOf(f);
        if (pins.error) return formError(f, pins.error);
        await busy(f, () => ctx.backend.resetChildPin({ id, pin: pins.pin }));
        editing = {}; notes = { [id]: "New PIN set. Tell them the new PIN." };
        await refresh();
        return;
      }
      if (kind === "exams") {
        const exams = [...f.querySelectorAll("input[name=exam]:checked")].map(x => x.value);
        await busy(f, () => ctx.backend.updateChild({ id, exams }));
        editing = {}; notes = { [id]: "Exams saved." };
        await refresh();
        return;
      }
      if (kind === "remove") {
        if (!f.elements.sure.checked) return formError(f, "Tick the box first.");
        const k = kids.find(x => x.id === id);
        await busy(f, () => ctx.backend.removeChild({ id }));
        editing = {}; notes = {};
        if (justAdded && justAdded.id === id) justAdded = null;
        await refresh();
        const live = document.createElement("p");
        live.className = "field-saved";
        live.setAttribute("role", "status");
        live.textContent = (k ? k.name : "The child") + " was removed, with all their progress.";
        $("parentHome").prepend(live);
        return;
      }
      if (kind === "birth") {
        const y = parseInt(f.elements.year.value, 10);
        const r = await busy(f, () => ctx.backend.updateMyBirthYear(y));
        ctx.user.profile.birthYear = r.birthYear;
        editing = {}; notes = { _account: "Your birth year is saved." };
        render();
        return;
      }
      if (kind === "ppin") {
        const pins = pinsOf(f);
        if (pins.error) return formError(f, pins.error);
        await busy(f, () => ctx.backend.setParentPin({ pin: pins.pin, current: f.elements.current.value.trim() }));
        editing = {}; notes = { _account: "Your parent PIN is changed." };
        render();
        return;
      }
      if (kind === "delete") {
        if (!f.elements.sure.checked) return formError(f, "Tick the box first.");
        await busy(f, () => ctx.backend.deleteMyAccount());
        try { localStorage.removeItem("satprep:account"); } catch (_) {}
        location.replace(location.pathname + "?deleted=1");
      }
    } catch (err) { formError(f, errText(err)); }
  });

  // A plan cancelled in the Plans or billing UI (core/plans.js): redraw the cards.
  // Focus goes to the cancelled plan's note if the Cancel button had it (tester re-test 1).
  document.addEventListener("plans:changed", (e) => {
    if (!ctx) return;
    const sub = e && e.detail && e.detail.cancelled;
    refresh().then(() => {
      const a = document.activeElement;
      if (!sub || (a && a !== document.body)) return;
      const n = [...document.querySelectorAll(".ph-plan-note")].find(x => x.dataset.sub === sub);
      if (n) n.focus({ preventScroll: true });
    });
  });
  root.PARENT_HOME = { start, refresh, state: () => ({ kids, progress, viewing }),
    // user id -> name, for "Cancel … for Asha" in Plan and billing (core/plans.js).
    childNames: () => Object.fromEntries(kids.map(k => [k.userId, k.name])) };
})(typeof self !== "undefined" ? self : globalThis);
