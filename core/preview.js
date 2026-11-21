/*
 * Preview mode (owner, 2026-11-21): a secret link that opens any exam without
 * signing in, and is never counted in any report.
 *
 * Turning it on: any page with ?preview=<token> in its address. The token's
 * SHA-256 (crypto.subtle) is compared with config.js PREVIEW_HASH; on a match
 * localStorage "examstdy.preview" = "1" and the parameter leaves the address
 * bar (history.replaceState). A wrong token does nothing (the parameter stays,
 * nothing changes). ?preview=off ends it. The token itself is never in the
 * repo (the owner keeps it); only its hash is.
 *
 * While it is on (this browser, every tab, until ?preview=off):
 *   - account.js starts the app with no account and never contacts Supabase
 *     (no backend.init(), no Google settings fetch, no sync engine): like
 *     practising without an account (startDeviceGuest), but under its own
 *     owner tag "~preview", so the progress made in preview stays in this
 *     browser and is set aside ("satprep:stash:~preview") when preview ends.
 *     Every exam opens with its practice (when its pack ships questions),
 *     full and mini mocks, no free-question cap and no sign-up gates.
 *     Opening the sign-in, sign-up or age panel ends preview first and
 *     reloads, so a real account never mixes with preview progress.
 *   - nothing is counted: "Don't count my visits" is switched on
 *     (examstdy.nocount = "1", TRACK.optOut(true)); track.js also refuses
 *     every event while preview is on or a token is being checked. Leaving
 *     preview switches it off again only if preview switched it on.
 *   - exam requests stay on the device (core/workspace.js); "Report a
 *     problem" uses the device queue (core/report.js: no account).
 *   - a small fixed banner at the top of every page: "Preview mode: not
 *     signed in, not counted." with an "Exit preview" link (?preview=off).
 *
 * ONE HELPER FOR EVERY GATE. Code that decides whether a visitor must sign in,
 * how many free questions they get, or whether a held-back pack may open asks
 * window.EXAMSTDY_PREVIEW() (true: preview is on), and nothing else:
 *   account.js           boot (the preview start), the sign-in panels (leave first)
 *   core/runner.js       the guest question cap (GUEST_CAP, spec.cap)
 *   core/workspace.js    guest mode (the sign-up offers), exam requests
 *   core/mock.js         the guest's no-mocks rule
 *   track.js             every event
 * A later sign-up-first gate (every practice behind sign-in) asks the same
 * helper, so preview keeps working through it. Load this file early: after
 * config.js (it reads PREVIEW_HASH) and before account.js and track.js.
 *
 *   EXAMSTDY_PREVIEW()           preview is on in this browser
 *   EXAMSTDY_PREVIEW.ready       Promise, settled once a ?preview= token is checked
 *   EXAMSTDY_PREVIEW.pending()   a token is being checked now
 *   EXAMSTDY_PREVIEW.exit()      ends preview (no reload)
 */
(function (root) {
  "use strict";

  const KEY = "examstdy.preview";
  const NOCOUNT = "examstdy.nocount";          // track.js OPTOUT_KEY
  const OURS = "examstdy.preview-nocount";     // "1": preview switched NOCOUNT on, so leaving switches it off
  const get = (k) => { try { return root.localStorage.getItem(k); } catch (_) { return null; } };
  const set = (k, v) => { try { root.localStorage.setItem(k, v); } catch (_) {} };
  const del = (k) => { try { root.localStorage.removeItem(k); } catch (_) {} };

  const on = () => get(KEY) === "1";
  function enter() {
    if (get(NOCOUNT) !== "1") set(OURS, "1");
    set(NOCOUNT, "1");
    set(KEY, "1");
  }
  function exit() {
    del(KEY);
    if (get(OURS) === "1") { del(NOCOUNT); del(OURS); }
  }

  async function sha256(text) {
    const buf = await root.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function dropParam() {
    try {
      const u = new URL(root.location.href);
      u.searchParams.delete("preview");
      root.history.replaceState(root.history.state, "", u.pathname + u.search + u.hash);
    } catch (_) {}
  }

  let checking = false;
  let ready = Promise.resolve();
  let param = null;
  try { param = new URLSearchParams(root.location.search).get("preview"); } catch (_) {}
  if (param === "off") { exit(); dropParam(); }
  else if (param) {
    const want = String((root.SATPREP_CONFIG || {}).PREVIEW_HASH || "").toLowerCase();
    if (/^[0-9a-f]{64}$/.test(want) && root.crypto && root.crypto.subtle) {
      checking = true;
      ready = sha256(param).then((h) => { if (h === want) { enter(); dropParam(); } }, () => {})
        .then(() => { checking = false; });
    }
  }

  // ── The banner ──
  function banner() {
    const d = root.document;
    if (!on() || !d.body || d.getElementById("previewBanner")) return;
    const el = d.createElement("div");
    el.id = "previewBanner";
    el.className = "preview-banner";
    el.setAttribute("role", "status");
    const text = d.createElement("span");
    text.textContent = "Preview mode: not signed in, not counted.";
    const a = d.createElement("a");
    a.href = root.location.pathname + "?preview=off";
    a.textContent = "Exit preview";
    el.append(text, " ", a);
    d.body.prepend(el);
    d.body.dataset.preview = "1";
    // The page keeps its content clear of the banner at any width (styles.css --preview-h).
    const fit = () => d.documentElement.style.setProperty("--preview-h", el.offsetHeight + "px");
    fit();
    if (typeof ResizeObserver === "function") new ResizeObserver(fit).observe(el);
    else root.addEventListener("resize", fit);
    // "Don't count my visits" on, through track.js (it also drops its tab session).
    try { if (root.TRACK && !root.TRACK.optedOut()) root.TRACK.optOut(true); } catch (_) {}
  }
  const dom = root.document.readyState === "loading"
    ? new Promise((r) => root.document.addEventListener("DOMContentLoaded", r, { once: true })) : Promise.resolve();
  Promise.all([ready, dom]).then(banner);

  root.EXAMSTDY_PREVIEW = Object.assign(on, { ready, pending: () => checking, exit, KEY });
})(self);
