/*
 * The /auth/confirm/ page (auth/confirm/index.html): where Supabase Auth's
 * emails link (supabase/templates/*.html). The link holds token_hash, type and
 * next (backend.js parseEmailLink). The page says what the link is for; the
 * button spends the token (backend verifyEmailLink: Auth's verifyOtp, or the
 * mock's token), then goes to next: the exam path the sign-up started on with
 * its ad tags (an adult's; M0), the site root (a parent, a reset), or
 * wherever Auth was told. A reset goes on with #type=recovery, so the app opens
 * "Choose a new password" on a session whose amr says "recovery".
 * Old links (<project>.supabase.co/auth/v1/verify, the app's #access_token
 * return) don't come here and keep working (backend.js detectSessionInUrl).
 */
(function () {
  "use strict";
  var BRAND = window.SATPREP_BRAND || { name: "ExamStdy", apply: function () {} };
  try {
    var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-font-size", "m");
  } catch (_) {}
  try { BRAND.apply(document); } catch (_) {}
  var $ = function (id) { return document.getElementById(id); };
  var name = BRAND.name || "ExamStdy";
  var TEXTS = {
    signup: ["✉️", "Confirm your email", "Press the button to confirm your email address and open " + name + ".", "Confirm my email"],
    email: ["✉️", "Confirm your email", "Press the button to confirm your email address and open " + name + ".", "Confirm my email"],
    invite: ["✉️", "Confirm your email", "Press the button to confirm your email address and open " + name + ".", "Confirm my email"],
    magiclink: ["🔑", "Sign in to " + name, "Press the button to sign in. The link works once.", "Sign in"],
    recovery: ["🔒", "Reset your password", "Press the button, then choose a new password.", "Choose a new password"],
    email_change: ["✉️", "Confirm your new email", "Press the button to confirm this address for your " + name + " account.", "Confirm"],
  };
  function show(icon, title, text) {
    $("acIcon").textContent = icon; $("acTitle").textContent = title; $("acText").textContent = text;
    document.title = title + " · " + name;
  }
  function failed(title, text) {
    show("⏳", title, text);
    $("acGo").hidden = true;
    $("acHome").hidden = false;
    $("acHome").textContent = "Go to " + name;
    $("acTitle").focus();
    document.body.dataset.authConfirm = "failed";
  }
  var B = window.SATPREP_BACKEND;
  var link = B && B.parseEmailLink ? B.parseEmailLink(location.href) : null;
  // The token leaves the address bar (and the history) at once.
  try { history.replaceState(null, "", location.pathname + (/[?&]backend=mock\b/.test(location.search) ? "?backend=mock" : "")); } catch (_) {}
  if (!link) { failed("This link isn't complete", "Open the link from your email again, or ask for a new one on " + name + "."); return; }
  $("acHome").href = link.next;
  var t = TEXTS[link.type];
  show(t[0], t[1], t[2]);
  var go = $("acGo");
  go.textContent = t[3];
  go.hidden = false;
  document.body.dataset.authConfirm = "ready";
  var backend = null;
  go.addEventListener("click", function () {
    go.disabled = true;
    $("acError").hidden = true;
    (async function () {
      try {
        if (!backend) { backend = B.create(); await backend.init(); }
        var r = await backend.verifyEmailLink({ tokenHash: link.tokenHash, type: link.type });
        document.body.dataset.authConfirm = "done";
        location.replace(link.next + (r && r.recovery ? "#type=recovery" : ""));
      } catch (e) {
        if (e && e.code === "network") {
          $("acError").textContent = "You're offline or " + name + " can't be reached. Check your connection and press the button again.";
          $("acError").hidden = false;
          go.disabled = false;
          return;
        }
        failed("This link has expired or was already used", "Links work once and for a limited time. Sign in, or ask for a new link.");
      }
    })();
  });
})();
