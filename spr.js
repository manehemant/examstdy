/*
 * Student-produced response (SPR) answers: what can be typed, what it means and
 * whether it is right. Shared by the page (script.js), the build
 * (build-bank.js) and the tests, so all three apply exactly the same rules.
 *
 * College Board rules for typed math answers (digital SAT and PSAT):
 *  - Answers are numbers: integers, decimals or fractions, positive or negative.
 *  - Up to 5 characters for a positive answer and 6 for a negative one (the
 *    minus sign counts). The answer box doesn't accept more.
 *  - Fractions don't have to be reduced. One that doesn't fit is entered as a decimal.
 *  - A decimal with more digits than fit may be rounded or truncated, but it must
 *    fill the whole box: for 2/3, ".6666", ".6667", "0.666" and "0.667" count;
 *    ".66", "0.67" don't.
 *  - Mixed numbers aren't accepted: 3 1/2 is entered as 7/2 or 3.5.
 *  - No symbols: $, %, commas and units are left out. Leading zeros are fine.
 *
 * Accepted answers in the data are exact strings ("7/4", "-3", "0.125"); a
 * question may also carry a numeric tolerance for answers that are measured
 * rather than exact.
 */
(function (root) {
  "use strict";

  const MAX_POSITIVE = 5;
  const MAX_NEGATIVE = 6;

  function maxLength(text) { return text.charAt(0) === "-" ? MAX_NEGATIVE : MAX_POSITIVE; }

  // Raw typing -> what the answer box holds. Unicode minus/dashes become "-",
  // anything that isn't a digit, ".", "/" or a leading "-" is dropped, and the
  // result is cut to the box size. `dropped` says symbols were removed;
  // `mixed` flags a mixed number such as "3 1/2" (spaces are never kept, so it
  // would otherwise silently become 31/2).
  function sanitize(raw) {
    const s = String(raw == null ? "" : raw).replace(/[−‒–—]/g, "-");
    const mixed = /^\s*-?\d+\s+\d+\s*\/\s*\d+\s*$/.test(s);
    let text = "";
    let dropped = false;
    for (const ch of s) {
      if (/[0-9./]/.test(ch)) text += ch;
      else if (ch === "-" && text === "") text += ch;
      else if (!/\s/.test(ch)) dropped = true;
    }
    if (text.length > maxLength(text)) text = text.slice(0, maxLength(text));
    return { text, dropped, mixed };
  }

  // What the answer box keeps as the student types: like sanitize(), but a
  // single space between digits is kept so "3 1/2" stays visible and the
  // preview can explain that mixed numbers aren't accepted. `dropped` says a
  // symbol was just removed.
  function clean(raw) {
    const s = String(raw == null ? "" : raw).replace(/[−‒–—]/g, "-");
    let text = "";
    let count = 0;
    let dropped = false;
    for (const ch of s) {
      if (/\s/.test(ch)) {
        if (/[0-9]$/.test(text)) text += " ";
        continue;
      }
      const isMinus = ch === "-" && count === 0;
      if (!/[0-9./]/.test(ch) && !isMinus) { dropped = true; continue; }
      const max = (isMinus || text.charAt(0) === "-") ? MAX_NEGATIVE : MAX_POSITIVE;
      if (count >= max) continue; // the box is full
      text += ch;
      count++;
    }
    return { text, dropped };
  }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }

  // Box text -> { sign, num, den, kind, decimals } as an exact fraction, or null.
  function parse(text) {
    const t = String(text);
    let m;
    if ((m = /^(-?)(\d+)$/.exec(t))) {
      return { sign: m[1] ? -1 : 1, num: parseInt(m[2], 10), den: 1, kind: "integer", decimals: 0 };
    }
    if ((m = /^(-?)(\d*)\.(\d*)$/.exec(t)) && (m[2] + m[3]).length > 0) {
      const decimals = m[3].length;
      return { sign: m[1] ? -1 : 1, num: parseInt((m[2] || "0") + m[3], 10), den: Math.pow(10, decimals), kind: "decimal", decimals };
    }
    if ((m = /^(-?)(\d+)\/(\d+)$/.exec(t))) {
      const den = parseInt(m[3], 10);
      if (den === 0) return null;
      return { sign: m[1] ? -1 : 1, num: parseInt(m[2], 10), den, kind: "fraction", decimals: 0 };
    }
    return null;
  }

  function value(p) { return p.sign * p.num / p.den; }

  function sameValue(a, b) {
    if (a.num === 0 && b.num === 0) return true;
    return a.sign === b.sign && a.num * b.den === b.num * a.den;
  }

  // |x| cut (or rounded) to `decimals` places, as an exact fraction over 10^decimals.
  function cutTo(p, decimals, round) {
    const scale = Math.pow(10, decimals);
    const scaled = p.num * scale / p.den;
    const n = round ? Math.floor(scaled + 0.5 + 1e-9) : Math.floor(scaled + 1e-9);
    return { sign: p.sign, num: n, den: scale };
  }

  // Does the typed text match one accepted answer? `accepted` is an array of
  // exact answer strings; `tolerance` (optional) accepts values that close.
  function check(text, accepted, tolerance) {
    const s = sanitize(text);
    if (s.mixed) return false;
    const typed = s.text;
    const p = parse(typed);
    if (!p) return false;
    const fillsBox = typed.length === maxLength(typed);
    const tol = typeof tolerance === "number" && tolerance > 0 ? tolerance : 0;
    for (const a of accepted || []) {
      const A = parse(a);
      if (!A) continue;
      if (sameValue(p, A)) return true;
      if (tol && Math.abs(value(p) - value(A)) <= tol + 1e-12) return true;
      // A decimal that fills the box may be the answer rounded or truncated.
      if (p.kind === "decimal" && fillsBox &&
          (sameValue(p, cutTo(A, p.decimals, false)) || sameValue(p, cutTo(A, p.decimals, true)))) {
        return true;
      }
    }
    return false;
  }

  // What the student is about to submit, for the live preview under the box.
  // { text, valid, empty, message, sign, num, den, kind }
  function preview(raw) {
    const s = sanitize(raw);
    const out = { text: s.text, valid: false, empty: s.text === "" && !s.mixed, message: "" };
    if (s.mixed) {
      const m = /^\s*(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*$/.exec(String(raw).replace(/[−‒–—]/g, "-"));
      const whole = +m[2], n = +m[3], d = +m[4];
      out.message = d === 0 ? "Mixed numbers aren't accepted." :
        "Mixed numbers aren't accepted. Enter " + m[1] + (whole * d + n) + "/" + d + " or a decimal instead.";
      return out;
    }
    if (out.empty) return out;
    const p = parse(s.text);
    if (!p) {
      if (/\/0+$/.test(s.text)) out.message = "A fraction can't have 0 on the bottom.";
      else if (s.text === "-" || s.text === "." || s.text === "-." || /\/$/.test(s.text)) out.message = "Keep typing…";
      else out.message = "Enter a whole number, a decimal or a fraction.";
      return out;
    }
    out.valid = true;
    out.sign = p.sign;
    out.num = p.num;
    out.den = p.den;
    out.kind = p.kind;
    if (s.dropped) out.message = "Only digits, a decimal point, a fraction bar (/) and a minus sign can be entered.";
    return out;
  }

  // Whether an exact answer string can be typed in the box as it is.
  function fits(text) { return String(text).length <= maxLength(String(text)); }

  // The shortest way to type an exact answer: the string itself if it fits,
  // else its decimal filled to the box (used to show "e.g. .6666").
  function typedForms(answer) {
    const A = parse(answer);
    if (!A) return [];
    const forms = [];
    if (fits(answer)) forms.push(answer);
    const neg = A.sign < 0 && A.num !== 0;
    const intPart = Math.floor(A.num / A.den);
    const room = maxLength(neg ? "-" : "") - (neg ? 1 : 0);
    const lead = intPart === 0 ? "" : String(intPart);
    const decimals = room - lead.length - 1;
    // Terminating decimals are shown exactly ("0.125"), others filled to the box.
    let d = A.den;
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    if (A.den !== 1 && d === 1) {
      const exact = String(value(A));
      if (fits(exact) && !forms.includes(exact)) forms.push(exact);
    } else if (A.den !== 1 && decimals > 0) {
      const cut = cutTo(A, decimals, true);
      const digits = String(cut.num).padStart(decimals + 1, "0");
      const txt = (neg ? "-" : "") + lead + "." + digits.slice(-decimals);
      if (!forms.includes(txt) && check(txt, [answer])) forms.push(txt);
    }
    return forms;
  }

  const SPR = { MAX_POSITIVE, MAX_NEGATIVE, sanitize, clean, parse, value, check, preview, fits, typedForms, gcd };
  root.SPR = SPR;
  if (typeof module !== "undefined" && module.exports) module.exports = SPR;
})(typeof self !== "undefined" ? self : globalThis);
