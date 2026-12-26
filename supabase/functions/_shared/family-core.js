/*
 * Family accounts (platform P2-P4, ops/backlog.md E1.9): the rules for child
 * profiles that the page (account.js, parent.js), the mock backend
 * (backend.js), the Edge Function (supabase/functions/family) and the tests
 * share. The database applies the same rules in
 * supabase/migrations/20261116000001_family.sql (child_code_ok(),
 * child_pin_ok(), the lockout in child_signin_check()); tests/onboarding-test.js
 * checks the two agree.
 *
 * Works as a classic script (index.html) and as an ES module imported for its
 * side effect (the Edge Function: import "../_shared/family-core.js"), like
 * brand.js: no import or export statement; it sets globalThis.FAMILY_CORE (and
 * module.exports under Node).
 *
 * Under-18s never sign up themselves (consent.js isUnder18; the family
 * picker, owner 2026-11-19): a parent in India signs up with their own email,
 * consents, sets a parent PIN and adds child profiles, each a name and a
 * 4-digit PIN. A child practises only on a device where the parent is signed
 * in ("Who's practising?", account.js). No child email, phone, photo, birth
 * year or code is collected. The code helpers stay for profiles made before.
 *
 *   CODE_ALPHABET   31 characters with no look-alikes (no I, L, O, 0 or 1)
 *   generateCode(randomBytes)  8 characters; shown as ABCD-EFGH
 *   normalizeCode(s)  what was typed (any case, spaces, hyphens) -> "ABCDEFGH" or null
 *   formatCode(c)     "ABCDEFGH" -> "ABCD-EFGH"
 *   pinProblem(pin)   null, or why a child's or parent's PIN can't be used (4 digits, not 1111 or 1234)
 *   nameProblem(s)    null, or why a display name can't be used (no emails or phone numbers)
 *   lockMinutes(n)    after n wrong PINs in a row: minutes locked (0: not locked)
 *   isChildBirthYear(y, country)  (profiles made before) under the country's consent age
 */
(function (root) {
  "use strict";

  const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const CODE_LENGTH = 8;
  const CODE_RE = new RegExp("^[" + CODE_ALPHABET + "]{" + CODE_LENGTH + "}$");
  const PIN_RE = /^[0-9]{4}$/;
  // PIN attempts (a child's, or the parent's): every MAX_FAILS failures in a row lock it, for
  // LOCK_BASE_MINUTES the first time and twice as long each time after, up to
  // LOCK_MAX_MINUTES. A right code and PIN resets the count. The server keeps
  // the count (child_profiles.failed_attempts, locked_until); the page keeps
  // its own short cool-down too, so a typo loop doesn't reach the server.
  const MAX_FAILS = 5;
  const LOCK_BASE_MINUTES = 15;
  const LOCK_MAX_MINUTES = 24 * 60;
  const MAX_CHILDREN = 6;
  const NAME_MAX = 30;
  const REPORT_FREQUENCIES = ["off", "daily", "weekly"];

  // randomBytes(n) -> Uint8Array of n random bytes (crypto.getRandomValues).
  // Rejection sampling keeps every character equally likely.
  function generateCode(randomBytes) {
    let out = "";
    while (out.length < CODE_LENGTH) {
      const b = randomBytes(16);
      for (const x of b) {
        if (x >= 248) continue; // 248 = 31 * 8: the largest multiple of 31 below 256
        out += CODE_ALPHABET[x % CODE_ALPHABET.length];
        if (out.length === CODE_LENGTH) break;
      }
    }
    return out;
  }
  function normalizeCode(s) {
    const c = String(s == null ? "" : s).toUpperCase().replace(/[\s\-_.]/g, "");
    return CODE_RE.test(c) ? c : null;
  }
  function formatCode(c) {
    const n = normalizeCode(c);
    return n ? n.slice(0, 4) + "-" + n.slice(4) : "";
  }

  function pinProblem(pin) {
    const p = String(pin == null ? "" : pin);
    if (!PIN_RE.test(p)) return "Use 4 digits.";
    if (/^(\d)\1+$/.test(p)) return "Use a PIN that isn't one digit repeated.";
    const up = "0123456789", down = "9876543210";
    if (up.includes(p) || down.includes(p)) return "Use a PIN that isn't a run of digits like 1234.";
    return null;
  }

  // A nickname is fine; anything that looks like contact details isn't kept.
  function nameProblem(s) {
    const n = String(s == null ? "" : s).trim();
    if (!n) return "Enter a name or nickname.";
    if (n.length > NAME_MAX) return "Use at most " + NAME_MAX + " characters.";
    if (/@|https?:|www\./i.test(n)) return "Use a name or nickname, not an email or web address.";
    if ((n.match(/\d/g) || []).length >= 6) return "Use a name or nickname, not a phone number.";
    if (/[<>{}\\]/.test(n)) return "Use letters, numbers and spaces.";
    return null;
  }
  const cleanName = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ");

  function lockMinutes(fails) {
    const n = Number(fails) || 0;
    if (n < MAX_FAILS || n % MAX_FAILS !== 0) return 0;
    return Math.min(LOCK_BASE_MINUTES * Math.pow(2, n / MAX_FAILS - 1), LOCK_MAX_MINUTES);
  }

  // A child profile is for someone who may be under their country's consent
  // age (consent.js needsConsent; India 18). Older students sign up themselves.
  function isChildBirthYear(y, country, year) {
    const C = root.CONSENT;
    if (!C) return false;
    return C.isBirthYear(y, year) && C.needsConsent(y, country, year);
  }

  const FAMILY_CORE = {
    CODE_ALPHABET, CODE_LENGTH, PIN_RE, MAX_FAILS, LOCK_BASE_MINUTES, LOCK_MAX_MINUTES, MAX_CHILDREN, NAME_MAX, REPORT_FREQUENCIES,
    generateCode, normalizeCode, formatCode, pinProblem, nameProblem, cleanName, lockMinutes, isChildBirthYear,
  };
  root.FAMILY_CORE = FAMILY_CORE;
  if (typeof module !== "undefined" && module.exports) module.exports = FAMILY_CORE;
})(typeof globalThis !== "undefined" ? globalThis : self);
