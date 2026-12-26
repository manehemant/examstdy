/*
 * Sign-in intent (owner-approved flow, 2026-11-21): what a visitor was doing
 * when they were sent to sign in or sign up, so the account opens there
 * afterwards instead of a default exam.
 *
 *   { kind: "request", name, query,    an exam request ("Sign in to get an
 *     notify }
 *                                       email"; query: what they typed):
 *                                       after auth the request is sent with
 *                                       notify and the picker shows the search
 *                                       and its done card; no exam is
 *                                       enrolled (core/workspace.js)
 *   { kind: "exam", id, mode }          an exam's page, card, sign-up offer or
 *                                       mock: after auth that exam opens and
 *                                       becomes the active exam; mode "mock"
 *                                       opens its mock start screen
 *   { kind: "question", exam, q,        a question link's card (/<exam>/?q=<id>,
 *     choice }                          core/qlink.js): after auth that exam
 *                                       opens and becomes the active exam, and
 *                                       the question shows answered (choice,
 *                                       0-3, the option they tapped, or null)
 *                                       with its key and explanation
 * No intent (the home page): the picker, never SAT by default.
 *
 * ONE SAVE, ONE TAKE.
 *   save(intent)       account.js, on every sign-in or sign-up button
 *                      ([data-guest-act]: the button's data-intent, else the
 *                      exam on show, else none) and when preview ends for a
 *                      sign-in. sessionStorage "examstdy.intent", with the time.
 *   forEmail(email)    account.js, when the "check your email" panel shows
 *                      (sign-up confirmation, email sign-in link): a copy in
 *                      localStorage tied to that address, because the link may
 *                      open in a new tab (confirm.html and the site's own page).
 *   take(email)        account.js enterApp, once per sign-in: the tab's intent,
 *                      else the localStorage copy only if it names this
 *                      account's email (a shared computer never hands one
 *                      person's intent to another). Both are removed.
 * Each lasts TTL_MS (2 hours); anything malformed or older is dropped.
 */
(function (root) {
  "use strict";

  const KEY = "examstdy.intent";
  const TTL_MS = 2 * 3600 * 1000;
  const ID_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
  const Q_RE = /^[a-z0-9]{4,24}$/;   // an item ID without its bank prefix (core/qlink.js)
  const store = (kind) => { try { return root[kind]; } catch (_) { return null; } };
  const read = (s) => { try { return JSON.parse((s && s.getItem(KEY)) || "null"); } catch (_) { return null; } };
  const drop = (s) => { try { if (s) s.removeItem(KEY); } catch (_) {} };

  // A clean copy of an intent, or null.
  function clean(x) {
    if (!x || typeof x !== "object") return null;
    if (x.kind === "request") {
      const name = String(x.name || "").trim().slice(0, 80);
      const query = String(x.query || name).trim().slice(0, 80);
      return name ? { kind: "request", name, query, notify: x.notify === true } : null;
    }
    if (x.kind === "exam" && ID_RE.test(String(x.id || ""))) return { kind: "exam", id: x.id, mode: x.mode === "mock" ? "mock" : "practice" };
    if (x.kind === "question" && ID_RE.test(String(x.exam || "")) && Q_RE.test(String(x.q || ""))) {
      const none = x.choice === null || x.choice === undefined;
      if (!none && !(Number.isInteger(x.choice) && x.choice >= 0 && x.choice <= 3)) return null;
      return { kind: "question", exam: x.exam, q: x.q, choice: none ? null : x.choice };
    }
    return null;
  }
  const fresh = (x) => !!x && Number.isFinite(x.at) && Date.now() - x.at >= 0 && Date.now() - x.at < TTL_MS;

  function save(intent) {
    const s = store("sessionStorage");
    const c = clean(intent);
    if (!c) { drop(s); return null; }
    try { s.setItem(KEY, JSON.stringify(Object.assign({ at: Date.now() }, c))); } catch (_) {}
    return c;
  }
  function clear() { drop(store("sessionStorage")); drop(store("localStorage")); }
  function peek() {
    const x = read(store("sessionStorage"));
    return fresh(x) ? clean(x) : null;
  }
  function forEmail(email) {
    const x = read(store("sessionStorage"));
    const l = store("localStorage");
    const e = String(email || "").trim().toLowerCase();
    if (!fresh(x) || !clean(x) || !e) { drop(l); return; }
    try { l.setItem(KEY, JSON.stringify(Object.assign({}, clean(x), { at: x.at, email: e }))); } catch (_) {}
  }
  function take(email) {
    const s = store("sessionStorage"), l = store("localStorage");
    const mine = read(s), copy = read(l);
    drop(s); drop(l);
    if (fresh(mine) && clean(mine)) return clean(mine);
    const e = String(email || "").trim().toLowerCase();
    if (fresh(copy) && clean(copy) && e && copy.email === e) return clean(copy);
    return null;
  }

  root.EXAMSTDY_INTENT = { save, clear, peek, forEmail, take, clean, KEY, TTL_MS, Q_RE };
})(self);
