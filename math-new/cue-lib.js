/*
 * Answer-cue helpers shared by the math-new stream runner (math-new/index.js) and the
 * measuring tool (tools/math-new-cues.js), 2026-11-21 (round 5).
 *
 *  - numOf(text): the value of a choice written as a number, a fraction, a multiple of π
 *    ("3π/4", "2,916π"), a radical ("5√3", "(9√3)/2") or a sum of those ("12 + 3π/2");
 *    null for anything else. Ranks of π and radical choices are measured like plain numbers.
 *  - kindOf(hint, question): the item's sub-template, so cue caps apply per kind and not
 *    only per family: the hint code plus the stem's last sentence with numbers masked.
 */
"use strict";

function numOf(t) {
  t = String(t).replace(/−/g, "-").replace(/[$,%°]/g, "").trim();
  let m;
  if ((m = /^(-?\d+(?:\.\d+)?)$/.exec(t))) return +m[1];
  if ((m = /^(-?)(\d+)\/(\d+)$/.exec(t))) return (m[1] ? -1 : 1) * m[2] / m[3];
  if (!/[π√]/.test(t) || !/^[-+\d\s.\/()π√]+$/.test(t)) return null;
  let e = t.replace(/√(\d+)/g, "R($1)").replace(/π/g, "P");
  // Implicit products: 3P, 2R(3), )P, P(…), 2(…).
  for (let i = 0; i < 3; i++) e = e.replace(/([\d)P])\s*(R\(|P|\()/g, "$1*$2");
  try {
    const v = Function("R", "P", `"use strict"; return (${e});`)(Math.sqrt, Math.PI);
    return Number.isFinite(v) ? v : null;
  } catch (err) { return null; }
}

function kindOf(hint, question) {
  const s = String(question).replace(/\s+/g, " ").trim();
  const parts = s.split(/(?<=[.?])\s+(?=[A-Z])/);
  const last = parts[parts.length - 1] || s;
  const masked = last
    .replace(/\$?−?\d[\d,]*(?:\.\d+)?(?:\/\d+)?%?/g, "#")
    .replace(/#\s*π(\/#)?/g, "#").replace(/π/g, "#")
    .replace(/√#/g, "#")
    // Units vary with the context, not the kind ("in feet" and "in meters" are one kind).
    .replace(/\b(square |cubic )?(millimeters|centimeters|meters|kilometers|inches|feet|yards|miles|grams|kilograms|liters|milliliters|gallons|seconds|minutes|hours|days|weeks|months|years|dollars)\b/g, "U");
  return hint + "|" + masked;
}

module.exports = { numOf, kindOf };
