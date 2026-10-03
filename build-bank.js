/*
 * Build-time generator for the SAT Prep question bank.
 * Runs offline via `node build-bank.js` and writes per-section data files
 * (data/reading.json, data/writing.json, data/math.json) that the browser
 * fetches lazily. The BROWSER never generates questions — it only reads them.
 */

const fs = require("fs");
const path = require("path");

// ── RNG helpers ─────────────────────────────────────────────

function seedRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
// The generator stream in use. Each section starts from a frozen checkpoint
// (see RNG_CHECKPOINTS below), so changing how one section's generators draw
// random numbers never reshuffles the questions of the sections after it.
let rand = seedRandom(20260830); // deterministic build
function useStream(seed) { rand = seedRandom(seed); }

function ri(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }
function choose(arr) { return arr[Math.floor(rand() * arr.length)]; }
function nonzero(min, max) { let v; do { v = ri(min, max); } while (v === 0); return v; }
// Rounds away binary floating-point noise (44.8 − 40 = 4.799999999999997 → 4.8).
// Every value used here has at most a few decimal places, so 6 is plenty.
function dec(x) { return Math.round(x * 1e6) / 1e6; }
function signed(n) { return n >= 0 ? "+ " + n : "− " + Math.abs(n); }
function shuf(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Math notation ───────────────────────────────────────────
// Expressions are written the way the test prints them: "x² − x − 15", never
// "x² + -1x + -15"; a coefficient of 1 is left out and a 0 term is dropped.

const MATH_TOPICS = new Set(["linear-equations", "geometry", "percentages", "functions", "quadratics", "systems",
  "probability", "exponents", "statistics", "algebra", "ratios", "arithmetic", "numbers",
  "geo-figures", "line-graphs", "parabola-graphs", "scatterplots", "data-displays", "two-way-tables"]);

// One term with its sign: term(-1, "x") -> "− x" (or "−x" when first), term(3, "") -> "+ 3".
function term(coef, v, first) {
  if (coef === 0) return "";
  const mag = Math.abs(coef);
  const body = (mag === 1 && v ? "" : String(mag)) + v;
  if (first) return (coef < 0 ? "−" : "") + body;
  return (coef < 0 ? " − " : " + ") + body;
}
// poly([[1, "x²"], [-1, "x"], [-15, ""]]) -> "x² − x − 15"; all-zero -> "0".
function poly(terms) {
  let out = "";
  for (const [c, v] of terms) out += term(c, v, out === "");
  return out || "0";
}
// Coefficient in front of a variable inside a stem: coef(1, "x") -> "x", coef(-1, "y") -> "−y".
function coef(c, v) { return term(c, v, true); }

// ── Worked steps in explanations ────────────────────────────
// Explanations aren't hashed, so they can be reworded freely; these keep them
// in the same notation as the stems: no "1(−3)", "+ -4" or "Subtract -7".

// A number inside a worked step: negatives in parentheses, "(0 − (-9))".
function par(n) { return n < 0 ? "(" + n + ")" : String(n); }
// "Subtract 5 from both sides" / "Add 5 to both sides" for removing "+ b".
function undoConst(b) { return b >= 0 ? `Subtract ${b} from both sides` : `Add ${-b} to both sides`; }
// c times a substituted value: mul(1, "(3)") -> "(3)", mul(-1, "(3)²") -> "−(3)²", mul(2, "(3)") -> "2(3)".
function mul(c, inner) { return c === 1 ? inner : c === -1 ? "−" + inner : c + inner; }
// a·x² + b·x + c written out with x substituted, zero terms left out:
// subst([1, -6, 9], 2) -> "(2)² − 6(2) + 9".
function subst(coefs, x) {
  const deg = coefs.length - 1;
  let out = "";
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const inner = p === 0 ? "" : "(" + x + ")" + (p === 2 ? "²" : p === 3 ? "³" : "");
    const mag = Math.abs(c);
    const body = p === 0 ? String(mag) : (mag === 1 ? inner : mag + inner);
    out += out === "" ? (c < 0 ? "−" : "") + body : (c < 0 ? " − " : " + ") + body;
  });
  return out || "0";
}
// Steps joined with " = ", leaving out a step that repeats the one before it.
function chain(...steps) {
  const out = [];
  for (const st of steps.map(String)) if (out[out.length - 1] !== st) out.push(st);
  return out.join(" = ");
}
// A sum of already-computed numbers, signs folded in: sumOf([4, -12, 9]) -> "4 − 12 + 9".
function sumOf(nums) {
  const kept = nums.filter((n, i) => n !== 0 || nums.length === 1);
  if (kept.length === 0) return "0";
  return kept.map((n, i) => (i === 0 ? String(n) : (n < 0 ? "− " + Math.abs(n) : "+ " + n))).join(" ");
}

// A wrong answer together with the reason it is wrong (a rationale code from
// coach.js), for the "why not this choice" notes shown after answering. Only
// distractors built from a specific, known mistake get a code; null = no note.
// Codes are not part of a question's ID.
function why(v, code) { return { __why: true, v, code: code || null }; }
function wv(w) { return w && w.__why ? w.v : w; }

// Safety net for option text that was assembled by hand: fixes "+ -", "- -",
// "1x" and "0x" left over from a template.
function normalizeMath(s) {
  let t = String(s);
  t = t.replace(/\+ [-−](?=\d|[a-z(])/g, "− ").replace(/[-−] [-−](?=\d|[a-z(])/g, "+ ");
  t = t.replace(/ [+−] 0[a-z](?:²|³|\^\d+)?(?=\s|$|,|\))/g, "");
  t = t.replace(/^0[a-z](?:²|³|\^\d+)? \+ /, "").replace(/^0[a-z](?:²|³|\^\d+)? − /, "−");
  t = t.replace(/ [+−] 0$/, "");
  t = t.replace(/(^|[\s(=])([-−]?)1(?=[a-z](?![a-z]))/g, "$1$2");
  return t;
}

// The function an equation choice defines ("y = −2(x + 1)(x − 1)", "g(x) = (1/2)x + 3"),
// as its values at a few points, or null when the choice isn't an equation in x.
// Two choices with the same values are the same function written differently,
// e.g. "y = −2(x + 1)(x − 1)" and "y = −2(x − 1)(x + 1)": both would be right.
function functionSignature(s) {
  const m = /^(?:y|[fg]\(x\)) = (.+)$/.exec(String(s).trim());
  if (!m || !/x/.test(m[1]) || !/^[\dx+\-−()/². ]+$/.test(m[1])) return null;
  let e = m[1].replace(/−/g, "-");
  for (let k = 0; k < 3; k++) e = e.replace(/(\([^()]*\)|x)²/g, "sq($1)");
  e = e.replace(/([\dx)])\s*(?=[(xs])/g, "$1*");
  try {
    const f = new Function("x", "const sq = (v) => v * v; return " + e + ";");
    return [-2.5, -1, 0.5, 1.7, 3.2].map(x => Math.round(f(x) * 1e6) / 1e6).join(",");
  } catch (_) { return null; }
}

// What an option "says", ignoring formatting: two options with the same
// canonical form would differ only in how they are written.
function canonicalMath(s) {
  return normalizeMath(String(s)).toLowerCase().replace(/\s+/g, "").replace(/−/g, "-")
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/\+-/g, "-").replace(/--/g, "+");
}

// Formatting defects the build refuses to ship in a math option.
const MATH_FORMAT_DEFECTS = [
  [/\*/, "\"*\" placeholder"],
  [/\+ [-−]/, "\"+ -\""],
  [/[-−] [-−]/, "\"- -\""],
  [/(^|[\s(=+−-])[01][a-z](?![a-z])/, "1x/0x coefficient"],
];
function mathFormatDefect(s) {
  for (const [re, what] of MATH_FORMAT_DEFECTS) if (re.test(s)) return what;
  return null;
}

// Plausible alternatives in the same notation as `correct`, made by nudging one
// of its numbers (no randomness, so the generator stream is unaffected): "4π" ->
// "5π", "3π"…, "(−2, 0)" -> "(−1, 0)"…, "x² − 2x − 15" -> "x² − x − 15"…
function numberVariants(correct) {
  const s = String(correct);
  // A probability-style fraction gets nearby fractions in lowest terms instead.
  const fr = /^(\d+)\/(\d+)$/.exec(s);
  if (fr) {
    const n = +fr[1], d = +fr[2];
    const g = (a, b) => (b ? g(b, a % b) : a);
    const red = (a, b) => `${a / g(a, b)}/${b / g(a, b)}`;
    return [[n, d + 1], [n + 1, d + 1], [d - n, d], [n, 2 * d], [n + 1, d], [Math.max(1, n - 1), d], [1, d]]
      .filter(([a, b]) => a > 0 && b > 0 && a < b)
      .map(([a, b]) => red(a, b));
  }
  const re = /[-−]?\d+(?:\.\d+)?/g;
  const tokens = [];
  let m;
  while ((m = re.exec(s))) tokens.push({ at: m.index, text: m[0] });
  const out = [];
  const deltas = [1, -1, 2, -2, 10, -10, 3, -3];
  for (const d of deltas) {
    for (const tk of tokens) {
      const neg = /^[-−]/.test(tk.text);
      const val = dec((neg ? -1 : 1) * parseFloat(tk.text.replace(/^[-−]/, "")) + d);
      // Keep the token's own minus style; a token that had no sign must stay unsigned
      // (it may follow an operator, as in "x − 5").
      if (!neg && val < 0) continue;
      const text = (val < 0 ? (tk.text.charAt(0) === "−" ? "−" : "-") : "") + String(Math.abs(val));
      out.push(normalizeMath(s.slice(0, tk.at) + text + s.slice(tk.at + tk.text.length)));
    }
  }
  return out;
}

function makeQ(question, correct, wrongs, explanation, topic) {
  const isMath = MATH_TOPICS.has(topic);
  const key = isMath ? normalizeMath(String(correct)) : String(correct);
  const uniq = [];
  const seen = new Set([isMath ? canonicalMath(key) : key]);
  // A wrong choice that has the same value as the key or as a choice already
  // taken ("2/4" next to "1/2", "0.5" next to "1/2") is skipped like a duplicate.
  const values = new Set();
  const keyVal = isMath ? mathValue(key) : null;
  if (keyVal !== null) values.add(keyVal);
  const keySig = isMath ? functionSignature(key) : null;
  if (keySig !== null) values.add("fn:" + keySig);
  const codes = new Map();
  const take = (w) => {
    const raw = wv(w);
    const s = isMath ? normalizeMath(String(raw)) : String(raw);
    const k = isMath ? canonicalMath(s) : s;
    if (seen.has(k) || (isMath && mathFormatDefect(s))) return;
    const val = isMath ? mathValue(s) : null;
    if (val !== null && values.has(val)) return;
    const sig = isMath ? functionSignature(s) : null;
    if (sig !== null && values.has("fn:" + sig)) return;
    seen.add(k);
    if (val !== null) values.add(val);
    if (sig !== null) values.add("fn:" + sig);
    uniq.push(s);
    if (w && w.__why && w.code) codes.set(s, w.code);
  };
  for (const w of wrongs) {
    take(w);
    if (uniq.length === 3) break;
  }
  // Too few distinct wrong answers: fill with nearby values in the same notation.
  if (uniq.length < 3) {
    if (!isMath) throw new Error("makeQ: fewer than 3 distinct wrong answers for " + JSON.stringify(question).slice(0, 80));
    for (const v of numberVariants(key)) {
      if (uniq.length === 3) break;
      take(v);
    }
    if (uniq.length < 3) throw new Error("makeQ: no plausible alternatives for " + JSON.stringify(key));
  }
  const opts = shuf([key, ...uniq]);
  const idx = opts.indexOf(key);
  const q = { question, options: opts, correct: idx, explanation, _topic: topic };
  if (codes.size) q._why = opts.map(o => codes.get(o) || "");
  return q;
}

// The numeric value a math choice stands for, with its unit, or null when it
// isn't a single number: "2/4" and "1/2" -> "0.5", "$12" -> "$12", "45°" -> "45°",
// "3π" -> "3π". Two choices with the same value would both be right (or both wrong).
function mathValue(s) {
  const t = String(s).trim().replace(/−/g, "-");
  const m = /^(\$?)(-?)(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(%|°|π)?$/.exec(t);
  if (!m) return null;
  const num = Number(m[3]) / (m[4] ? Number(m[4]) : 1);
  if (!Number.isFinite(num)) return null;
  const v = Math.round((m[2] ? -num : num) * 1e9) / 1e9;
  return m[1] + v + (m[5] || "");
}

// _fpOptions: the option texts an older version of a template used, so a
// template whose wrong choices were rewritten keeps the same de-duplication
// decisions (and every later question keeps its position).
function fingerprint(q) { return q._topic + "|" + q.question + "|" + (q._fpOptions || q.options).join(","); }

// ── Math generators ─────────────────────────────────────────

const G = {};

G.linear_equations = [
  // ax + b = c
  () => {
    const a = ri(2, 12);
    const x = nonzero(-9, 12);
    const b = nonzero(-15, 15);
    const c = a * x + b;
    return makeQ(
      `If  ${a}x ${signed(b)} = ${c},  what is the value of x?`,
      x,
      [x + 1, x - 1, why(-x, "neg"), why(Math.round(c / a), c % a === 0 ? "lin-divfirst" : null)],
      `${undoConst(b)}: ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // a(x + b) = c
  () => {
    const a = ri(2, 9);
    const x = nonzero(-8, 10);
    const b = nonzero(-8, 8);
    const c = a * (x + b);
    return makeQ(
      `Solve for x:   ${a}(x ${signed(b)}) = ${c}`,
      x,
      [x + 1, why(x + b, "lin-early"), why(-x, "neg"), x - 1],
      `Divide by ${a}: x ${signed(b)} = ${c / a}. ${undoConst(b)}: x = ${x}.`,
      "linear-equations"
    );
  },
  // ax + b = cx + d
  () => {
    const a = ri(3, 10);
    const c = ri(1, a - 1);
    const x = nonzero(-6, 9);
    const b = ri(-10, 10);
    const d = (a - c) * x + b;
    return makeQ(
      `Solve for x:   ${poly([[a, "x"], [b, ""]])} = ${poly([[c, "x"], [d, ""]])}`,
      x,
      [x + 1, x - 1, why(-x, "neg"), x + 2],
      `Subtract ${coef(c, "x")} from both sides: ${poly([[a - c, "x"], [b, ""]])} = ${d}.${b ? " " + undoConst(b) + ": " + coef(a - c, "x") + " = " + (d - b) + "." : ""}${a - c === 1 ? "" : " Divide by " + (a - c) + "."} So x = ${x}.`,
      "linear-equations"
    );
  },
  // x/a + b = c
  () => {
    const a = ri(2, 8);
    const x = a * nonzero(-6, 8);
    const b = ri(-10, 10);
    const c = x / a + b;
    return makeQ(
      `If  x/${a} ${signed(b)} = ${c},  what is x?`,
      x,
      [x + a, x - a, why(-x, "neg"), x + 1],
      `${b ? undoConst(b) + ": " : ""}x/${a} = ${c - b}. Multiply by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // slope from two points
  () => {
    const x1 = ri(-5, 5);
    const y1 = ri(-8, 8);
    const dx = nonzero(1, 6);
    const m = nonzero(-4, 4);
    const x2 = x1 + dx;
    const y2 = y1 + m * dx;
    return makeQ(
      `A line passes through the points  (${x1}, ${y1})  and  (${x2}, ${y2}).  What is its slope?`,
      m,
      [why(-m, "slope-sign"), m + 1, m - 1, why(dx, "slope-run")],
      `Slope = (${y2} − ${par(y1)}) / (${x2} − ${par(x1)}) = ${y2 - y1}/${dx} = ${m}.`,
      "linear-equations"
    );
  },
  // y-intercept from Ax + By = C
  () => {
    const A = nonzero(2, 8);
    const B = nonzero(2, 8);
    const b0 = ri(-8, 8);
    const C = B * b0;
    return makeQ(
      `The equation of a line is  ${A}x ${signed(B)}y = ${C}.  What is its y-intercept?`,
      b0,
      [why(-b0, "neg"), b0 + 1, b0 - 1, why(C, "yint-c")],
      `Set x = 0: ${B}y = ${C}, so y = ${b0}.`,
      "linear-equations"
    );
  },
  // ax - b = c
  () => {
    const a = ri(2, 9);
    const x = nonzero(-8, 10);
    const b = ri(1, 15);
    const c = a * x - b;
    return makeQ(
      `If  ${a}x − ${b} = ${c},  what is x?`,
      x,
      [x + 1, x - 1, why(-x, "neg"), why(c / a, "lin-divfirst")],
      `Add ${b} to both sides: ${a}x = ${c + b}. Divide by ${a}: x = ${x}.`,
      "linear-equations"
    );
  },
  // Line perpendicular through origin
  () => {
    const m = choose([2, 3, 4, 5, -2, -3, -4]);
    const perpStr = m > 0 ? `y = −x/${m}` : `y = x/${-m}`;
    // Same slope, opposite slope, and the reciprocal without the sign change.
    const wrongs = [why(`y = ${coef(m, "x")}`, "perp-same"), why(`y = ${coef(-m, "x")}`, "perp-sign"), why(m > 0 ? `y = x/${m}` : `y = −x/${-m}`, "perp-recip")];
    return makeQ(
      `Line ℓ has slope ${m}. What is the equation of the line through the origin perpendicular to ℓ?`,
      perpStr,
      wrongs,
      `Perpendicular slope = −1/${m}. Through (0,0): ${perpStr}.`,
      "linear-equations"
    );
  },
];

G.geometry = [
  // Rectangle area
  () => {
    const l = ri(4, 25);
    const w = ri(3, 20);
    const area = l * w;
    return makeQ(
      `A rectangle has length ${l} and width ${w}. What is its area?`,
      area,
      [area + l, why(2 * (l + w), "perim-not-area"), why(l + w, "add-sides"), area - w],
      `Area = length × width = ${l} × ${w} = ${area}.`,
      "geometry"
    );
  },
  // Rectangle perimeter
  () => {
    const l = ri(4, 25);
    const w = ri(3, 20);
    const p = 2 * (l + w);
    return makeQ(
      `A rectangle has length ${l} and width ${w}. What is its perimeter?`,
      p,
      [why(l * w, "area-not-perim"), why(l + w, "half-perim"), p + 2, p - 2],
      `Perimeter = 2(length + width) = 2(${l} + ${w}) = ${p}.`,
      "geometry"
    );
  },
  // Square perimeter from side
  () => {
    const s = ri(3, 25);
    return makeQ(
      `A square has side length ${s}. What is its perimeter?`,
      4 * s,
      [why(s * s, "area-not-perim"), why(2 * s, "half-perim-sq"), 4 * s + 2, s * s + 4],
      `Perimeter = 4 × side = 4 × ${s} = ${4 * s}.`,
      "geometry"
    );
  },
  // Square area from perimeter
  () => {
    const s = ri(3, 20);
    const p = 4 * s;
    return makeQ(
      `A square has perimeter ${p}. What is its area?`,
      s * s,
      [p / 2, why(p, "perim-given"), s * 2, s * s + s],
      `Side = ${p}/4 = ${s}. Area = ${s}² = ${s * s}.`,
      "geometry"
    );
  },
  // Triangle area (even base)
  () => {
    const b = 2 * ri(2, 15);
    const h = ri(3, 20);
    const area = b * h / 2;
    return makeQ(
      `A triangle has base ${b} and height ${h}. What is its area?`,
      area,
      [why(b * h, "tri-half"), area + b, why(b + h, "tri-add"), area - 1],
      `Area = ½ × base × height = ½ × ${b} × ${h} = ${area}.`,
      "geometry"
    );
  },
  // Third angle of triangle
  () => {
    const a = ri(20, 80);
    const b = ri(20, 80);
    if (a + b >= 180) return null;
    const c = 180 - a - b;
    return makeQ(
      `A triangle has two angles measuring ${a}° and ${b}°. What is the third angle?`,
      c + "°",
      [why((180 - a) + "°", "angle-one"), why((180 - b) + "°", "angle-one"), why((a + b) + "°", "angle-sum"), (c + 10) + "°"],
      `Sum of interior angles = 180°. Third = 180 − ${a} − ${b} = ${c}°.`,
      "geometry"
    );
  },
  // Circle area from radius (in π)
  () => {
    const r = ri(2, 12);
    return makeQ(
      `A circle has radius ${r}. What is its area, in terms of π?`,
      `${r * r}π`,
      [why(`${2 * r}π`, "circ-not-area"), why(`${r}π`, "area-nosq"), `${4 * r}π`, `${r * r + r}π`, `${2 * r * r}π`],
      `Area = πr² = π × ${r}² = ${r * r}π.`,
      "geometry"
    );
  },
  // Circle circumference from radius
  () => {
    const r = ri(2, 15);
    return makeQ(
      `A circle has radius ${r}. What is its circumference, in terms of π?`,
      `${2 * r}π`,
      [why(`${r * r}π`, "area-not-circ"), why(`${r}π`, "circ-half"), why(`${4 * r}π`, "circ-diam"), `${r + 2}π`, `${3 * r}π`, `${2 * r * r}π`],
      `Circumference = 2πr = ${2 * r}π.`,
      "geometry"
    );
  },
  // Pythagorean (triples)
  () => {
    const triples = [
      [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25],
      [6, 8, 10], [9, 12, 15], [10, 24, 26], [12, 16, 20], [15, 20, 25],
    ];
    const [a, b, c] = choose(triples);
    return makeQ(
      `A right triangle has legs of length ${a} and ${b}. What is the length of the hypotenuse?`,
      c,
      [why(a + b, "pyth-add"), c + 1, c - 1, a * b],
      `Pythagorean theorem: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Hypotenuse = √${c * c} = ${c}.`,
      "geometry"
    );
  },
  // Complementary
  () => {
    const a = ri(10, 85);
    return makeQ(
      `Two angles are complementary. If one measures ${a}°, what is the other?`,
      (90 - a) + "°",
      [why((180 - a) + "°", "supp-not-comp"), why(a + "°", "same-angle"), (90 + a) + "°", (100 - a) + "°", (80 - a) + "°", (180 - 2 * a) + "°"].filter(w => parseInt(wv(w), 10) > 0),
      `Complementary angles sum to 90°: 90 − ${a} = ${90 - a}°.`,
      "geometry"
    );
  },
  // Supplementary
  () => {
    const a = ri(20, 170);
    return makeQ(
      `Two angles are supplementary. If one measures ${a}°, what is the other?`,
      (180 - a) + "°",
      // |90 − a| is the "used 90 instead of 180" slip; angles are never negative.
      [why(Math.abs(90 - a) + "°", a < 90 ? "comp-not-supp" : null), why(a + "°", "same-angle"), why((360 - a) + "°", "full-turn"), (200 - a) + "°", (190 - a) + "°"].filter(w => parseInt(wv(w), 10) > 0),
      `Supplementary angles sum to 180°: 180 − ${a} = ${180 - a}°.`,
      "geometry"
    );
  },
  // Cube volume from side
  () => {
    const s = ri(2, 12);
    return makeQ(
      `A cube has side length ${s}. What is its volume?`,
      s * s * s,
      [why(s * s, "vol-square"), why(6 * s * s, "sa-not-vol"), 4 * s, s * s * s + s],
      `Volume = s³ = ${s}³ = ${s * s * s}.`,
      "geometry"
    );
  },
  // Cube surface area from side
  () => {
    const s = ri(2, 10);
    return makeQ(
      `A cube has side length ${s}. What is its total surface area?`,
      6 * s * s,
      [why(s * s * s, "vol-not-sa"), why(s * s, "sa-one-face"), why(4 * s * s, "sa-four"), why(6 * s, "sa-nosq")],
      `Surface area = 6s² = 6 × ${s}² = ${6 * s * s}.`,
      "geometry"
    );
  },
];

G.percentages = [
  // X% of Y
  () => {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80];
    const ys = [40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 250, 300, 400, 500];
    const p = choose(pcts);
    const y = choose(ys);
    const ans = p * y / 100;
    return makeQ(
      `What is ${p}% of ${y}?`,
      ans,
      [ans + y / 10, ans - y / 20, p + y, y - p],
      `${p}% of ${y} = ${p / 100} × ${y} = ${ans}.`,
      "percentages"
    );
  },
  // A is what % of B
  () => {
    const b = choose([50, 100, 200, 250, 400, 500, 800]);
    const p = choose([10, 20, 25, 30, 40, 50, 60, 75, 80]);
    const a = b * p / 100;
    return makeQ(
      `${a} is what percent of ${b}?`,
      p + "%",
      [(p + 5) + "%", (p - 5) + "%", why((100 - p) + "%", "pct-complement"), (p * 2) + "%"],
      `${a} / ${b} = ${p / 100} = ${p}%.`,
      "percentages"
    );
  },
  // Percent increase
  () => {
    const old = choose([40, 50, 60, 80, 100, 120, 160, 200]);
    const p = choose([10, 20, 25, 30, 40, 50, 75, 100]);
    const now = old * (100 + p) / 100;
    return makeQ(
      `A value increases from ${old} to ${now}. What is the percent increase?`,
      p + "%",
      // makeQ keeps the first three distinct wrong answers; the last one covers p = 10 from 100.
      [(p + 10) + "%", (p - 5) + "%", (p * 2) + "%", why(dec(now - old) + "%", "pct-amount"), why((100 + p) + "%", "pct-new-old")],
      `Increase = ${dec(now - old)}. Percent = ${dec(now - old)}/${old} × 100 = ${p}%.`,
      "percentages"
    );
  },
  // Percent decrease
  () => {
    const old = choose([80, 100, 120, 150, 200, 250, 400]);
    const p = choose([10, 15, 20, 25, 30, 40, 50]);
    const now = old * (100 - p) / 100;
    return makeQ(
      `A value decreases from ${old} to ${now}. What is the percent decrease?`,
      p + "%",
      [(p + 5) + "%", (p - 5) + "%", why((100 - p) + "%", "pct-remaining"), why((now) + "%", "pct-newvalue")],
      `Decrease = ${dec(old - now)}. Percent = ${dec(old - now)}/${old} × 100 = ${p}%.`,
      "percentages"
    );
  },
  // Sale discount
  () => {
    const price = choose([20, 40, 50, 60, 80, 100, 120, 150, 200, 250, 400]);
    const d = choose([10, 15, 20, 25, 30, 40, 50]);
    const sale = price * (100 - d) / 100;
    return makeQ(
      `A $${price} item is on sale for ${d}% off. What is the sale price, in dollars?`,
      sale,
      [why(d, "pct-rate-only"), why(price - d, "pct-sub-pct"), dec(sale + 5), dec(sale + 10)],
      `Discount = ${d / 100} × ${price} = ${price * d / 100}. Sale = ${price} − ${price * d / 100} = ${sale}.`,
      "percentages"
    );
  },
  // Sales tax
  () => {
    const price = choose([40, 50, 80, 100, 120, 200]);
    const t = choose([5, 6, 8, 10, 12]);
    const total = price * (100 + t) / 100;
    return makeQ(
      `An item costs $${price} before tax. If the tax rate is ${t}%, what is the total cost, in dollars?`,
      total,
      [why(t, "pct-rate-only"), why(price + t, "pct-add-pct"), dec(total + 1), dec(total - 1)],
      `Tax = ${t / 100} × ${price} = ${price * t / 100}. Total = ${price} + ${price * t / 100} = ${total}.`,
      "percentages"
    );
  },
  // Compound 2 years
  () => {
    const P = choose([1000, 2000, 5000, 10000, 20000]);
    const r = choose([5, 10, 20]);
    const yrs = 2;
    // Integer arithmetic first and one division last, so values print exactly (1.21, not 1.2100000000000002).
    const factor = Math.pow(100 + r, yrs) / Math.pow(100, yrs);
    const final = P * Math.pow(100 + r, yrs) / Math.pow(100, yrs);
    return makeQ(
      `An investment of $${P} grows by ${r}% each year. What is its value after ${yrs} years, in dollars?`,
      final,
      [why(P * (100 + r * yrs) / 100, "pct-simple"), why(P + r, "pct-add-pct"), dec(final + 100), dec(final - 100)],
      `Value = ${P} × (1 + ${r}/100)^${yrs} = ${P} × ${factor} = ${final}.`,
      "percentages"
    );
  },
];

G.functions = [
  // Linear f(x)
  () => {
    const a = nonzero(-6, 8);
    const b = ri(-10, 10);
    const x = ri(-6, 8);
    const fx = a * x + b;
    return makeQ(
      `If  f(x) = ${poly([[a, "x"], [b, ""]])},  what is  f(${x})?`,
      fx,
      [fx + 1, fx - 1, why(a + b + x, "fn-add"), why(a * (x + b), "fn-dist")],
      `f(${x}) = ${chain(subst([a, b], x), sumOf([a * x, b]), fx)}.`,
      "functions"
    );
  },
  // Quadratic f(x)
  () => {
    const a = choose([1, 2, 3]);
    const b = ri(-5, 5);
    const x = ri(-5, 5);
    const fx = a * x * x + b;
    return makeQ(
      `If  g(x) = ${poly([[a, "x²"], [b, ""]])},  what is  g(${x})?`,
      fx,
      [fx + 1, fx - 1, a * (x + b), why(2 * x + b, a === 1 ? "fn-double" : null)],
      `g(${x}) = ${chain(subst([a, 0, b], x), sumOf([a * x * x, b]), fx)}.`,
      "functions"
    );
  },
  // Solve f(x) = k for linear
  () => {
    const a = nonzero(2, 6);
    const b = ri(-8, 8);
    const x = ri(-8, 10);
    const k = a * x + b;
    return makeQ(
      `If  f(x) = ${poly([[a, "x"], [b, ""]])}  and  f(a) = ${k},  what is a?`,
      x,
      [x + 1, x - 1, why(k, "fn-output"), why(-x, "neg")],
      `${poly([[a, "a"], [b, ""]])} = ${k} → ${a}a = ${k - b} → a = ${x}.`,
      "functions"
    );
  },
  // Composition f(g(x))
  () => {
    const a = ri(2, 4);
    const g = 2;
    const x = ri(1, 4);
    const gx = g * x;
    const fgx = a * gx * gx + 1;
    return makeQ(
      `If  f(x) = ${a}x² + 1  and  g(x) = 2x,  what is  f(g(${x}))?`,
      fgx,
      [fgx + 1, fgx - 1, why(a * x * x + 1, "comp-skip"), why(2 * (a * x * x + 1), "comp-order")],
      `g(${x}) = 2(${x}) = ${gx}. f(${gx}) = ${a}·${gx}² + 1 = ${a * gx * gx + 1}.`,
      "functions"
    );
  },
  // Absolute value function
  () => {
    const c = ri(2, 12);
    const x = ri(-10, 10);
    const fx = Math.abs(x - c);
    return makeQ(
      `If  f(x) = |x − ${c}|,  what is  f(${x})?`,
      fx,
      [fx + 1, why(x - c, "abs-drop"), fx - 1, -(x - c) + 1],
      `f(${x}) = |${x} − ${c}| = |${x - c}| = ${fx}.`,
      "functions"
    );
  },
];

G.quadratics = [
  // Factor x² + bx + c with two integer roots
  () => {
    const p = nonzero(-9, 9);
    let q = nonzero(-9, 9);
    while (q === p) q = nonzero(-9, 9);
    const b = -(p + q);
    const c = p * q;
    const [lo, hi] = p < q ? [p, q] : [q, p];
    return makeQ(
      `Solve:   ${poly([[1, "x²"], [b, "x"], [c, ""]])} = 0`,
      `x = ${lo} or x = ${hi}`,
      [
        why(`x = ${-lo} or x = ${-hi}`, "roots-sign"),
        `x = ${lo + 1} or x = ${hi + 1}`,
        why(`x = ${lo} or x = ${-hi}`, "roots-one-sign"),
      ],
      `Factor: (${poly([[1, "x"], [-p, ""]])})(${poly([[1, "x"], [-q, ""]])}) = 0. Solutions: x = ${p} or x = ${q}.`,
      "quadratics"
    );
  },
  // Vertex of x² + bx + c
  () => {
    const p = ri(-4, 4);
    const q = ri(-4, 4);
    const b = -(p + q);
    const c = p * q;
    const vx = -b / 2;
    const vy = vx * vx + b * vx + c;
    return makeQ(
      `What is the vertex of the parabola  y = ${poly([[1, "x²"], [b, "x"], [c, ""]])}?`,
      `(${vx}, ${vy})`,
      [
        why(`(${-vx}, ${vy})`, "vertex-x-sign"),
        `(${vx}, ${-vy})`,
        `(${vx + 1}, ${vy})`,
        why(`(${vy}, ${vx})`, "coords-swap"),
        why(`(${vx}, ${c})`, "vertex-c"),
        `(${-vx}, ${-vy})`,
        `(${vx}, ${vy + 1})`,
      ],
      `Vertex x = −b/(2a) = ${-b}/2 = ${vx}. Then y = ${subst([1, b, c], vx)} = ${vy}.`,
      "quadratics"
    );
  },
  // Sum of roots
  () => {
    const a = choose([1, 2, 3]);
    const p = ri(-6, 6);
    const q = ri(-6, 6);
    const b = -a * (p + q);
    const c = a * p * q;
    return makeQ(
      `What is the sum of the roots of  ${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0?`,
      p + q,
      [p + q + 1, why(-(p + q), "vieta-sign"), why(p * q, "vieta-product"), why(b, "vieta-b")],
      `Sum of roots = −b/a = ${-b}/${a} = ${p + q}.`,
      "quadratics"
    );
  },
  // x² = k
  () => {
    const k = choose([4, 9, 16, 25, 36, 49, 64, 81, 100]);
    const r = Math.sqrt(k);
    return makeQ(
      `Solve:  x² = ${k}`,
      `x = ${r} or x = ${-r}`,
      [why(`x = ${r} only`, "sqrt-both"), why(`x = ${-r} only`, "sqrt-both"), why(`x = ${k / 2}`, "sqrt-half")],
      `Both ${r} and ${-r} square to ${k}.`,
      "quadratics"
    );
  },
];

G.systems = [
  // 2x2 substitution-friendly system
  () => {
    const x = nonzero(-6, 8);
    const y = nonzero(-6, 8);
    const a = ri(2, 5);
    const b = ri(1, 4);
    const c = ri(1, 4);
    const d = ri(1, 4);
    const e1 = a * x + b * y;
    const e2 = c * x - d * y;
    return makeQ(
      `Solve the system:   ${poly([[a, "x"], [b, "y"]])} = ${e1}   and   ${poly([[c, "x"], [-d, "y"]])} = ${e2}`,
      `x = ${x}, y = ${y}`,
      [
        why(`x = ${y}, y = ${x}`, "sys-swap"),
        `x = ${x + 1}, y = ${y}`,
        `x = ${-x}, y = ${-y}`,
        `x = ${x}, y = ${y + 1}`,
        `x = ${x - 1}, y = ${y}`,
        `x = ${x}, y = ${-y}`,
      ],
      `Solving the system by elimination or substitution gives x = ${x} and y = ${y}.`,
      "systems"
    );
  },
  // Sum and difference
  () => {
    const x = ri(5, 30);
    const y = ri(1, x - 1);
    return makeQ(
      `The sum of two numbers is ${x + y} and their difference is ${x - y}. What is the larger number?`,
      x,
      [why(y, "sys-smaller"), x + 1, x - 1, why(x + y, "sys-sum")],
      `Let the numbers be L and S. L + S = ${x + y}, L − S = ${x - y}. Add: 2L = ${2 * x}, so L = ${x}.`,
      "systems"
    );
  },
];

G.probability = [
  // Die roll
  () => {
    const type = choose(["even", "odd", "greater than 3", "less than 4", "prime"]);
    let count;
    if (type === "even") count = 3;
    else if (type === "odd") count = 3;
    else if (type === "greater than 3") count = 3;
    else if (type === "less than 4") count = 3;
    else count = 3; // primes: 2, 3, 5
    return makeQ(
      `A fair six-sided die is rolled once. What is the probability of rolling a number ${type}?`,
      "1/2",
      ["1/3", why("1/6", "prob-one"), "2/3", "1/4"],
      `Favorable outcomes / total = ${count}/6 = 1/2.`,
      "probability"
    );
  },
  // Marbles
  () => {
    const r = ri(2, 9);
    const bl = ri(2, 9);
    const total = r + bl;
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const g = gcd(r, total);
    const simplified = `${r / g}/${total / g}`;
    const reduce = (n, d) => { const k = gcd(n, d); return `${n / k}/${d / k}`; };
    return makeQ(
      `A bag contains ${r} red and ${bl} blue marbles. What is the probability of drawing a red marble at random?`,
      simplified,
      // Blue instead of red, red-to-blue ratio (not a probability when equal), off-by-one total.
      [why(reduce(bl, total), "prob-other"), ...(r === bl ? [] : [why(`${r}/${bl}`, "prob-ratio")]), "1/2", reduce(r, total + 1), why(reduce(1, total), "prob-one"), reduce(r, 2 * total)],
      `Favorable / total = ${r}/${total} = ${simplified}.`,
      "probability"
    );
  },
  // Coin flips
  () => {
    const n = choose([2, 3]);
    const ans = n === 2 ? "1/4" : "1/8";
    return makeQ(
      `A fair coin is flipped ${n} times. What is the probability that all flips come up heads?`,
      ans,
      [why("1/2", "prob-one-flip"), n === 2 ? "1/3" : "1/4", n === 2 ? "1/8" : "1/16"],
      `Each flip is 1/2 independently. Probability = (1/2)^${n} = ${ans}.`,
      "probability"
    );
  },
  // Card draw
  () => {
    const t = choose([
      { name: "a heart", ans: "1/4", explain: "13 hearts out of 52." },
      { name: "a face card (J, Q, or K)", ans: "3/13", explain: "12 face cards out of 52 = 3/13." },
      { name: "a red card", ans: "1/2", explain: "26 red cards out of 52." },
      { name: "an ace", ans: "1/13", explain: "4 aces out of 52 = 1/13." },
    ]);
    return makeQ(
      `A card is drawn at random from a standard 52-card deck. What is the probability of drawing ${t.name}?`,
      t.ans,
      ["1/13", "1/4", "3/13", "1/2"].filter(a => a !== t.ans),
      t.explain,
      "probability"
    );
  },
];

G.exponents = [
  // Multiply same base
  () => {
    const base = choose([2, 3, 5, 7]);
    const a = ri(2, 7);
    const b = ri(2, 7);
    return makeQ(
      `Simplify:  ${base}^${a} · ${base}^${b}`,
      `${base}^${a + b}`,
      [why(`${base}^${a * b}`, "exp-mult-add"), why(`${base * 2}^${a + b}`, "exp-base-double"), why(`${base}^${a - b}`, "exp-sub"), why(`${base * base}^${a + b}`, "exp-base-double"), `${base}^${a + b + 1}`],
      `Multiplying powers of the same base: add exponents. ${base}^(${a} + ${b}) = ${base}^${a + b}.`,
      "exponents"
    );
  },
  // Divide same base
  () => {
    const base = choose([2, 3, 5, "x", "y"]);
    const a = ri(5, 12);
    const b = ri(2, 4);
    return makeQ(
      `Simplify:  ${base}^${a} / ${base}^${b}`,
      `${base}^${a - b}`,
      // Dividing the exponents is the classic slip; when that isn't a whole number, multiplying them is used instead.
      [why(`${base}^${a + b}`, "exp-add-div"), a % b === 0 ? why(`${base}^${a / b}`, "exp-div-div") : why(`${base}^${a * b}`, "exp-mult-div"), why(`${base}^${b - a}`, "exp-sub-order")],
      `Dividing powers of the same base: subtract exponents. ${base}^(${a} − ${b}) = ${base}^${a - b}.`,
      "exponents"
    );
  },
  // Power of power
  () => {
    const base = choose(["x", "y", "a", "z"]);
    const a = ri(2, 6);
    const b = ri(2, 6);
    return makeQ(
      `Simplify:  (${base}^${a})^${b}`,
      `${base}^${a * b}`,
      [why(`${base}^${a + b}`, "exp-pow-add"), `${base}^${a - b}`, why(`${b}${base}^${a}`, "exp-pow-coef"), why(`${base}^${Math.pow(a, b)}`, "exp-pow-pow"), `${a * b}${base}`],
      `Power of a power: multiply exponents. ${base}^(${a} × ${b}) = ${base}^${a * b}.`,
      "exponents"
    );
  },
  // Solve b^x = value
  () => {
    const base = choose([2, 3, 5]);
    const x = ri(2, 5);
    const value = Math.pow(base, x);
    return makeQ(
      `Solve for x:  ${base}^x = ${value}`,
      x,
      [x + 1, x - 1, why(value, "exp-value"), base * x],
      `${value} = ${base}^${x}, so x = ${x}.`,
      "exponents"
    );
  },
  // Zero exponent
  () => {
    const base = choose([2, 3, 5, 7, 10, 15]);
    return makeQ(
      `What is  ${base}^0 + 1?`,
      2,
      [why(1, "exp-zero-alone"), base, why(base + 1, "exp-zero-base"), 0],
      `Any nonzero base to the 0 is 1: 1 + 1 = 2.`,
      "exponents"
    );
  },
];

G.statistics = [
  // Mean (integer)
  () => {
    const n = 5;
    const mean = ri(5, 25);
    const nums = [];
    let sum = 0;
    for (let i = 0; i < n - 1; i++) {
      const v = ri(1, 2 * mean);
      nums.push(v);
      sum += v;
    }
    nums.push(mean * n - sum);
    if (nums[n - 1] < 1 || nums[n - 1] > 50) return null;
    return makeQ(
      `What is the mean of the numbers  ${nums.join(", ")}?`,
      mean,
            // sum is the total of the first four numbers only, so it gets no "this is the sum" note.
      [mean + 1, mean - 1, sum, why(Math.max(...nums), "stat-max")],
      `Sum = ${nums.reduce((a, b) => a + b, 0)}. Mean = sum / ${n} = ${mean}.`,
      "statistics"
    );
  },
  // Median odd count
  () => {
    const nums = [];
    for (let i = 0; i < 5; i++) nums.push(ri(1, 40));
    const sorted = nums.slice().sort((a, b) => a - b);
    return makeQ(
      `What is the median of the numbers  ${nums.join(", ")}?`,
      sorted[2],
      [why(sorted[0], "stat-min"), why(sorted[4], "stat-largest"), why(nums[0], "stat-unsorted"), sorted[1]],
      `Sort ascending: ${sorted.join(", ")}. Middle value = ${sorted[2]}.`,
      "statistics"
    );
  },
  // Range
  () => {
    const nums = [];
    for (let i = 0; i < 6; i++) nums.push(ri(1, 50));
    const max = Math.max(...nums);
    const min = Math.min(...nums);
    return makeQ(
      `What is the range of the numbers  ${nums.join(", ")}?`,
      max - min,
      [why(max, "stat-largest"), why(min, "stat-min"), why(max + min, "range-add"), max - min + 1],
      `Range = max − min = ${max} − ${min} = ${max - min}.`,
      "statistics"
    );
  },
  // Mode
  () => {
    const mode = ri(1, 15);
    let others = [];
    while (others.length < 4) {
      const v = ri(1, 30);
      if (v !== mode && !others.includes(v)) others.push(v);
    }
    const nums = shuf([mode, mode, mode, ...others.slice(0, 4)]);
    return makeQ(
      `What is the mode of the data set  {${nums.join(", ")}}?`,
      mode,
      [others[0], others[1], others[2], nums[0]],
      `The mode is the most frequent value. ${mode} appears three times.`,
      "statistics"
    );
  },
];

G.algebra = [
  // Combine like terms
  () => {
    const a = ri(2, 12);
    const b = ri(2, 12);
    const c = ri(1, 10);
    const d = ri(1, 10);
    const xy = (p, q) => poly([[p, "x"], [q, "y"]]);
    return makeQ(
      `Simplify:  ${xy(a, b)}${term(c, "x")}${term(d, "y")}`,
      xy(a + c, b + d),
      [why(xy(a * c, b * d), "like-mult"), xy(a + c + 1, b + d), why(xy(a + c, b), "like-miss-y"), why(xy(a, b + d), "like-miss-x"), xy(a + c, b + d + 1)],
      `Combine like terms: (${a} + ${c})x + (${b} + ${d})y = ${xy(a + c, b + d)}.`,
      "algebra"
    );
  },
  // Distribute and combine
  () => {
    const a = ri(2, 9);
    const b = ri(1, 9);
    const c = ri(1, 9);
    const lin = (p, q) => poly([[p, "x"], [q, ""]]);
    const ans = lin(a - c, a * b);
    return makeQ(
      `Expand and simplify:  ${a}(x + ${b}) − ${coef(c, "x")}`,
      ans,
      // Forgot to distribute, added instead of subtracting, subtracted c from the constant, distributed only to x.
      [why(lin(a - c, b), "dist-partial"), why(lin(a + c, a * b), "sub-as-add"), why(lin(a, a * b - c), "unlike"), why(lin(c - a, a * b), "sub-order"), why(lin(a - c, a + b), "dist-add")],
      `Distribute: ${a}x + ${a * b} − ${coef(c, "x")} = (${a} − ${c})x + ${a * b} = ${ans}.`,
      "algebra"
    );
  },
  // Multiply monomials
  () => {
    const a = ri(2, 9);
    const b = ri(2, 9);
    const m = ri(1, 4);
    const n = ri(1, 4);
    const mono = (c, e) => c + (e === 1 ? "x" : "x^" + e);
    return makeQ(
      `Simplify:  (${mono(a, m)})(${mono(b, n)})`,
      mono(a * b, m + n),
      [why(mono(a + b, m + n), "mono-add-coef"), why(mono(a * b, m * n), "exp-mult-add"), ...(m > n ? [why(mono(a * b, m - n), "exp-sub")] : []),
        mono(a * b, m + n + 1), mono(a + b, m * n)],
      `Multiply coefficients (${a}×${b} = ${a * b}) and add exponents (${m}+${n} = ${m + n}).`,
      "algebra"
    );
  },
  // FOIL
  () => {
    const a = nonzero(-6, 6);
    const b = nonzero(-6, 6);
    const bStr = a >= 0 ? "+ " + a : "− " + Math.abs(a);
    const cStr = b >= 0 ? "+ " + b : "− " + Math.abs(b);
    const quad = (p, q) => poly([[1, "x²"], [p, "x"], [q, ""]]);
    const ans = quad(a + b, a * b);
    return makeQ(
      `Expand:  (x ${bStr})(x ${cStr})`,
      ans,
      // Off-by-one middle term, dropped the middle term, swapped sum and product, sign slips.
      [quad(a + b + 1, a * b), why(quad(0, a * b), "foil-middle"), why(quad(a * b, a + b), "foil-swap"), why(quad(-(a + b), a * b), "foil-mid-sign"), why(quad(a + b, -(a * b)), "foil-const-sign")],
      `FOIL: x·x + x·(${b}) + (${a})·x + (${a})(${b}) = ${ans}.`,
      "algebra"
    );
  },
];

G.ratios = [
  // Ratio with total
  () => {
    const r = ri(2, 6);
    let s = ri(2, 6);
    while (s === r) s = ri(2, 6);
    const k = ri(3, 12);
    const total = (r + s) * k;
    const smaller = Math.min(r, s) * k;
    return makeQ(
      `Two quantities are in the ratio ${r} : ${s}. If the total is ${total}, what is the smaller quantity?`,
      smaller,
      [why(Math.max(r, s) * k, "ratio-larger"), total - smaller, why(r + s, "ratio-parts"), r * s],
      `Total parts = ${r + s}. Each part = ${total}/${r + s} = ${k}. Smaller = ${Math.min(r, s)} × ${k} = ${smaller}.`,
      "ratios"
    );
  },
  // Ratio with additive constraint
  () => {
    const a = ri(2, 5);
    const b = ri(a + 1, 8);
    const k = ri(3, 10);
    const diff = (b - a) * k;
    const total = (a + b) * k;
    return makeQ(
      `Two quantities are in the ratio ${a} : ${b}. If the larger exceeds the smaller by ${diff}, what is the total?`,
      total,
      [diff * 2, why(a + b, "ratio-parts"), why(k, "ratio-one-part"), total + 10],
      `Difference in parts = ${b - a}, so each part = ${diff}/${b - a} = ${k}. Total = (${a} + ${b}) × ${k} = ${total}.`,
      "ratios"
    );
  },
  // Unit rate
  () => {
    const price = choose([6, 12, 15, 18, 24, 30, 36]);
    const qty = choose([2, 3, 4, 6]);
    if (price % qty !== 0) return null;
    const per = price / qty;
    const qty2 = qty * 2;
    const price2 = per * qty2;
    return makeQ(
      `If ${qty} pounds of apples cost $${price}, what is the cost of ${qty2} pounds at the same rate?`,
      "$" + price2,
      ["$" + (price + qty2), why("$" + per, "rate-unit"), "$" + (price2 + 1), "$" + (price2 - 1)],
      `Rate = $${price}/${qty} = $${per} per pound. Cost of ${qty2} lb = ${qty2} × $${per} = $${price2}.`,
      "ratios"
    );
  },
];

G.arithmetic = [
  // Order of ops
  () => {
    const a = ri(2, 12);
    const b = ri(2, 9);
    const c = ri(2, 9);
    const d = ri(1, 8);
    const ans = (a + b) * c - d;
    return makeQ(
      `Evaluate:  (${a} + ${b}) × ${c} − ${d}`,
      ans,
      [why(a + b * c - d, "pemdas-parens"), why((a + b) * c + d, "sub-as-add"), ans + 1, a + b + c - d],
      `Parentheses first: ${a} + ${b} = ${a + b}. Multiply: × ${c} = ${(a + b) * c}. Subtract ${d}: ${ans}.`,
      "arithmetic"
    );
  },
  // Order with multiplication first
  () => {
    const a = ri(5, 30);
    const b = ri(2, 8);
    const c = ri(2, 8);
    const ans = a - b * c;
    return makeQ(
      `Evaluate:  ${a} − ${b} × ${c}`,
      ans,
      [why((a - b) * c, "pemdas-left"), a * b - c, ans + 1, ans - 1],
      `Multiply before subtracting: ${b} × ${c} = ${b * c}. Then ${a} − ${b * c} = ${ans}.`,
      "arithmetic"
    );
  },
  // Absolute value sum
  () => {
    const a = -ri(3, 20);
    const b = ri(3, 20);
    return makeQ(
      `What is  |${a}| + |${b}|?`,
      Math.abs(a) + Math.abs(b),
      [why(a + b, "abs-forgot"), Math.abs(a - b), a - b, why(-(Math.abs(a) + Math.abs(b)), "abs-neg")],
      `|${a}| = ${Math.abs(a)}, |${b}| = ${b}. Sum = ${Math.abs(a) + b}.`,
      "arithmetic"
    );
  },
  // Signed multiplication
  () => {
    const a = nonzero(-9, 9);
    const b = nonzero(-9, 9);
    const c = nonzero(-9, 9);
    const ans = a * b + c;
    return makeQ(
      `Evaluate:  (${a})(${b}) + (${c})`,
      ans,
      [why(a * b - c, "sub-not-add"), why(a * (b + c), "pemdas-add-first"), ans + 1, ans - 1],
      `${a} × ${b} = ${a * b}. Then ${a * b} + (${c}) = ${ans}.`,
      "arithmetic"
    );
  },
];

G.numbers = [
  // GCF
  () => {
    const g = ri(2, 12);
    const m = ri(2, 8);
    let n = ri(2, 8);
    while (n === m) n = ri(2, 8);
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    // ensure gcd(m, n) = 1 so gcd(g*m, g*n) = g
    if (gcd(m, n) !== 1) return null;
    return makeQ(
      `What is the greatest common factor (GCF) of ${g * m} and ${g * n}?`,
      g,
      [g * 2, m * n, m + n, g + 1],
      `Divide both by their common factors: gcd(${g * m}, ${g * n}) = ${g}.`,
      "numbers"
    );
  },
  // LCM (coprime)
  () => {
    const primes = [2, 3, 5, 7, 11];
    const a = choose(primes);
    let b = choose(primes);
    while (b === a) b = choose(primes);
    return makeQ(
      `What is the least common multiple (LCM) of ${a} and ${b}?`,
      a * b,
      [why(a + b, "lcm-add"), Math.abs(a - b), a * b + 1, a * b - 1],
      `Since ${a} and ${b} are coprime, LCM = ${a} × ${b} = ${a * b}.`,
      "numbers"
    );
  },
  // Prime check
  () => {
    const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
    const composites = [15, 21, 25, 27, 33, 35, 39, 45, 49, 51];
    const p = choose(primes);
    const cs = shuf(composites).slice(0, 3);
    const opts = shuf([String(p), ...cs.map(String)]);
    return {
      question: `Which of the following is a prime number?`,
      options: opts,
      correct: opts.indexOf(String(p)),
      explanation: `${p} has no factors other than 1 and itself.`,
      _topic: "numbers",
      _why: opts.map(o => (o === String(p) ? "" : "composite")),
    };
  },
];

// ── Writing generators ──────────────────────────────────────

const NAMES = ["Ana", "Ben", "Carla", "Devon", "Eli", "Farah", "Gabe", "Hana", "Iris", "Jamal", "Kai", "Lena", "Maya", "Nia", "Omar", "Priya", "Quinn", "Rafi", "Sasha", "Tomas", "Uma", "Vik", "Wren", "Yui", "Zane",
  "Aiden", "Brianna", "Caleb", "Diya", "Ethan", "Fatima", "Grace", "Hiro", "Ines", "Jonah", "Keiko", "Liam", "Mara", "Noah", "Olga", "Pablo", "Reza", "Sofia", "Theo", "Valentina",
  "Amir", "Bianca", "Chidi", "Dara", "Elena", "Felix", "Ginny", "Hassan", "Isla", "Jax", "Kavya", "Leo", "Mina", "Nadir", "Opal", "Petra", "Rowan", "Simone", "Tariq", "Vera",
  "Aisha", "Boaz", "Camille", "Dax", "Esme", "Freya", "Gideon", "Halima", "Ivo", "Jaya", "Kenji", "Lior", "Malia", "Nikolai", "Odessa", "Paulo", "Ravi", "Selin", "Tobias", "Winnie"];
const VERBS_PL = ["run", "swim", "practice", "study", "rehearse", "train", "work", "compete", "perform", "travel", "volunteer", "paint", "code", "write", "garden", "cook", "sculpt", "debate", "sketch", "build"];
const NOUNS_S = ["book", "essay", "letter", "recipe", "manuscript", "diagram", "proposal", "report",
  "article", "blueprint", "contract", "poem", "sketch", "thesis", "memo", "novel", "speech", "portfolio", "budget", "itinerary",
  "song", "painting", "screenplay", "petition", "invoice", "resume", "syllabus", "brochure", "journal", "script",
  "photograph", "map", "schedule", "outline", "review", "advertisement", "pamphlet", "presentation", "spreadsheet", "translation",
  "melody", "sculpture", "costume", "design", "invention", "prototype", "algorithm", "experiment", "questionnaire", "anthology"];
const NOUNS_P = ["students", "engineers", "athletes", "musicians", "researchers", "volunteers", "artists",
  "teachers", "scientists", "doctors", "lawyers", "architects", "chefs", "dancers", "photographers", "writers",
  "coaches", "nurses", "farmers", "pilots", "electricians", "surgeons", "librarians", "sculptors", "journalists",
  "programmers", "historians", "economists", "biologists", "chemists", "linguists", "actors", "directors", "editors",
  "carpenters", "plumbers", "accountants", "analysts", "consultants", "interns", "apprentices", "technicians", "curators",
  "translators", "composers", "illustrators", "referees", "paramedics", "firefighters", "diplomats"];
const PROFESSIONS_S = ["engineer", "scientist", "teacher", "architect", "chef", "dancer", "photographer", "writer",
  "coach", "nurse", "farmer", "pilot", "surgeon", "librarian", "sculptor", "journalist", "programmer", "historian",
  "economist", "biologist", "linguist", "actor", "director", "editor", "carpenter", "accountant", "analyst",
  "consultant", "curator", "translator", "composer", "illustrator", "diplomat", "researcher", "volunteer", "artist"];
const PLACES = ["the library", "the laboratory", "the workshop", "the studio", "the conference hall", "the clinic",
  "the courthouse", "the observatory", "the greenhouse", "the newsroom", "the theater", "the warehouse", "the campsite",
  "the harbor", "the orchard", "the classroom", "the gallery", "the archive", "the marketplace", "the rehearsal space"];
const TRANSITIONS = [
  { word: "However", meaning: "contrast" },
  { word: "Therefore", meaning: "cause-effect" },
  { word: "In addition", meaning: "addition" },
  { word: "Meanwhile", meaning: "time" },
  { word: "Instead", meaning: "contrast" },
  { word: "Nevertheless", meaning: "contrast" },
  { word: "Consequently", meaning: "cause-effect" },
  { word: "As a result", meaning: "cause-effect" },
  { word: "Furthermore", meaning: "addition" },
  { word: "Moreover", meaning: "addition" },
  { word: "Similarly", meaning: "addition" },
  { word: "Subsequently", meaning: "time" },
  { word: "Afterward", meaning: "time" },
  { word: "On the other hand", meaning: "contrast" },
  { word: "In contrast", meaning: "contrast" },
  { word: "Thus", meaning: "cause-effect" },
  { word: "Hence", meaning: "cause-effect" },
];

// Rationale code for a word from TRANSITIONS used as a wrong choice.
function transitionCode(word) {
  if (word === "Similarly") return "tr-similarity";
  const t = TRANSITIONS.find(x => x.word === word);
  return t ? { contrast: "tr-contrast", "cause-effect": "tr-cause", addition: "tr-addition", time: "tr-sequence" }[t.meaning] : null;
}

G.grammar = [
  // Subject-verb with intervening phrase
  () => {
    const noun = choose(NOUNS_S);
    const other = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"The ${noun}, along with the ${other}, ___ on the shelf."`,
      "is",
      [why("are", "sv-plural"), why("were", "sv-plural"), why("have", "sv-plural")],
      `The subject is "the ${noun}" (singular). "Along with the ${other}" is a prepositional phrase and doesn't change agreement.`,
      "grammar"
    );
  },
  // Every / each = singular
  () => {
    const noun = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"Every one of the ${noun} ___ prepared for the meeting."`,
      "was",
      [why("were", "sv-plural"), why("are", "sv-plural"), why("have", "sv-plural")],
      `"Every one" is grammatically singular, so use "was."`,
      "grammar"
    );
  },
  // Pronoun case after preposition
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correct pronoun:\n\n"The prize was awarded to ${p} and ___."`,
      "me",
      [why("I", "pron-subject"), why("myself", "pron-reflexive"), why("mine", "pron-possessive")],
      `After the preposition "to," use the object pronoun "me."`,
      "grammar"
    );
  },
  // Their vs there vs they're
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"The ${n} finished ___ project on time."`,
      "their",
      [why("there", "there"), why("they're", "theyre"), why("theirs", "theirs")],
      `"Their" is the possessive pronoun. "There" = place; "They're" = they are.`,
      "grammar"
    );
  },
  // Its vs it's
  () => {
    const n = choose(["dog", "cat", "bird", "hamster"]);
    return makeQ(
      `Choose the correct word:\n\n"The ${n} wagged ___ tail happily."`,
      "its",
      [why("it's", "its"), why("its'", "not-word"), "his"],
      `"Its" (no apostrophe) is the possessive form. "It's" always means "it is."`,
      "grammar"
    );
  },
  // Who vs whom
  () => {
    return makeQ(
      `Choose the correct word:\n\n"To ___ should the letter be sent?"`,
      "whom",
      [why("who", "who-subject"), why("whose", "whose-poss"), why("who's", "whos")],
      `"Whom" is the object of the preposition "to." Rule of thumb: if you can substitute "him/her," use "whom."`,
      "grammar"
    );
  },
  // Fewer vs less
  () => {
    return makeQ(
      `Choose the correct word:\n\n"There are ___ students in the class this year than last year."`,
      "fewer",
      [why("less", "less"), "least", "lesser"],
      `"Fewer" is for countable nouns (students). "Less" is for uncountable nouns (water, time).`,
      "grammar"
    );
  },
  // Effect vs affect
  () => {
    return makeQ(
      `Choose the correct word:\n\n"The new policy will ___ every department."`,
      "affect",
      [why("effect", "effect"), why("affects", "will-base"), why("affected", "will-base")],
      `"Affect" is usually the verb (to influence). "Effect" is usually the noun (a result).`,
      "grammar"
    );
  },
  // Neither/nor agreement
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    return makeQ(
      `Choose the correct verb:\n\n"Neither ${p1} nor ${p2} ___ available on Thursday."`,
      "is",
      [why("are", "sv-nearer"), why("were", "sv-nearer"), why("have been", "sv-nearer")],
      `With "neither...nor," the verb agrees with the nearer subject (${p2}, singular), so use "is."`,
      "grammar"
    );
  },
  // Comparative than
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Choose the correct word:\n\n"${p}'s ${n} is more detailed ___ mine."`,
      "than",
      [why("then", "then"), "that", why("as", "more-as")],
      `"Than" introduces a comparison. "Then" refers to time or sequence.`,
      "grammar"
    );
  },
  // Lay vs lie
  () => {
    return makeQ(
      `Choose the correct word:\n\n"After the long hike, she decided to ___ down and rest."`,
      "lie",
      [why("lay", "lay"), why("lied", "lied"), why("layed", "not-word")],
      `"Lie" (lie, lay, lain) means to recline and takes no object. "Lay" (lay, laid, laid) means to put something down and needs an object.`,
      "grammar"
    );
  },
  // Accept vs except
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"Every one of the ${n} attended the ceremony ___ one, who was sick."`,
      "except",
      [why("accept", "accept"), "excepting", "accepting"],
      `"Except" means "excluding." "Accept" means "to receive or agree to."`,
      "grammar"
    );
  },
  // Who's vs whose
  () => {
    const n = choose(NOUNS_S);
    return makeQ(
      `Choose the correct word:\n\n"The author ___ ${n} won the award will speak tonight."`,
      "whose",
      [why("who's", "needs-poss"), why("who is", "needs-poss"), why("whom's", "not-word")],
      `"Whose" is the possessive form. "Who's" always means "who is" or "who has."`,
      "grammar"
    );
  },
  // Could have vs could of
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correctly written sentence.`,
      `${p} could have finished earlier if the printer had worked.`,
      [
        why(`${p} could of finished earlier if the printer had worked.`, "could-of"),
        why(`${p} could have finish earlier if the printer had worked.`, "have-participle"),
        why(`${p} could had finished earlier if the printer had worked.`, "could-had"),
      ],
      `"Could have" (not "could of") is the correct modal construction — "of" is never a helping verb.`,
      "grammar"
    );
  },
  // Between vs among
  () => {
    const n = ri(3, 7);
    const grp = choose(NOUNS_P);
    return makeQ(
      `Choose the correct word:\n\n"The prize money was divided ___ the ${n} ${grp} on the winning team."`,
      "among",
      [why("between", "between"), "amongst each", "betwixt"],
      `"Among" is used for three or more; "between" is reserved for exactly two.`,
      "grammar"
    );
  },
  // Subject-verb with "one of the"
  () => {
    const n = choose(NOUNS_P);
    return makeQ(
      `Choose the correct verb:\n\n"One of the ${n} ___ responsible for locking up."`,
      "is",
      [why("are", "sv-one-of"), why("were", "sv-one-of"), why("have been", "sv-one-of")],
      `The subject is "one" (singular), not "${n}." "Of the ${n}" is a prepositional phrase.`,
      "grammar"
    );
  },
  // Good vs well
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Choose the correct word:\n\n"${p} performed ___ on the final exam."`,
      "well",
      [why("good", "good"), why("gooder", "not-word"), "best"],
      `"Well" is the adverb form used to describe how an action is performed. "Good" is an adjective describing a noun.`,
      "grammar"
    );
  },
];

G.punctuation = [
  // Introductory phrase comma
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `After finishing the report, ${p} left the office.`,
      [
        why(`After finishing the report ${p} left the office.`, "comma-intro-missing"),
        why(`After, finishing the report, ${p} left the office.`, "comma-split"),
        why(`After finishing, the report ${p} left the office.`, "comma-misplaced"),
      ],
      `An introductory phrase is followed by a comma before the main clause.`,
      "punctuation"
    );
  },
  // Semicolon between independent clauses
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence uses the semicolon correctly?`,
      `${p} was tired; she finished the assignment anyway.`,
      [
        why(`${p} was tired; because she finished the assignment.`, "semi-dependent"),
        why(`${p} was tired; and she finished the assignment.`, "semi-and"),
        why(`${p}, was tired; she finished the assignment.`, "comma-subj-verb"),
      ],
      `A semicolon joins two independent clauses. Both sides of the semicolon must be complete sentences.`,
      "punctuation"
    );
  },
  // Colon after independent clause
  () => {
    return makeQ(
      `Which sentence uses the colon correctly?`,
      `The recipe requires three ingredients: flour, sugar, and butter.`,
      [
        why(`The recipe requires: flour, sugar, and butter.`, "colon-after-verb"),
        why(`The recipe: requires flour, sugar, and butter.`, "colon-subj-verb"),
        why(`The recipe requires three, ingredients: flour, sugar, and butter.`, "comma-adj-noun"),
      ],
      `A colon follows a complete independent clause and can introduce a list.`,
      "punctuation"
    );
  },
  // Apostrophe plural possessive. "All three" makes the owners plural (Phase 3:
  // with just "The", the singular "employee's testimony" was right too).
  () => {
    const n = choose(["witnesses", "employees", "teachers", "students", "athletes"]);
    const q = makeQ(
      `Which sentence uses the apostrophe correctly?`,
      `All three ${n}' testimony was consistent.`,
      [
        why(`All three ${n} testimony's was consistent.`, "apos-thing"),
        why(`All three ${n.slice(0, -1)}'s testimony was consistent.`, "apos-singular"),
        why(`All three ${n}s' testimony was consistent.`, "apos-extra-s"),
      ],
      `"All three" means several owners, and a plural noun ending in -s takes the apostrophe after the s.`,
      "punctuation"
    );
    q._fpOptions = q.options.map(o => o.replace(/^All three /, "The "));
    q._fixed = true;
    return q;
  },
  // Comma in a list
  () => {
    return makeQ(
      `Which sentence is properly punctuated?`,
      `My favorite subjects are math, science, and history.`,
      [
        why(`My favorite subjects are, math, science, and history.`, "comma-verb-obj"),
        why(`My favorite subjects are math science, and history.`, "list-commas"),
        why(`My favorite subjects are: math science and history.`, "colon-after-verb"),
      ],
      `Items in a list are separated by commas; no comma is needed after "are."`,
      "punctuation"
    );
  },
  // Nonessential appositive commas
  () => {
    const p = choose(NAMES);
    const prof = choose(PROFESSIONS_S);
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `${p}, a talented ${prof}, agreed to lead the workshop.`,
      [
        why(`${p} a talented ${prof}, agreed to lead the workshop.`, "appos-pair"),
        why(`${p}, a talented ${prof} agreed to lead the workshop.`, "appos-pair"),
        why(`${p} a talented ${prof} agreed, to lead the workshop.`, "appos-pair"),
      ],
      `A nonessential appositive ("a talented ${prof}") is set off by a comma on both sides.`,
      "punctuation"
    );
  },
  // Parenthetical dashes
  () => {
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence uses dashes correctly?`,
      `The final draft — the one she'd rewritten three times — finally felt right.`,
      [
        why(`The final draft — the one she'd rewritten three times, finally felt right.`, "dash-pair"),
        why(`The final draft, the one she'd rewritten three times — finally felt right.`, "dash-pair"),
        why(`The final draft — the one she'd rewritten three times finally felt right.`, "dash-missing"),
      ],
      `A parenthetical remark set off by dashes needs a dash on both sides, matching the ${n} of the sentence's structure.`,
      "punctuation"
    );
  },
  // Quotation mark placement with punctuation
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence punctuates the quotation correctly?`,
      `${p} said, "The meeting starts at noon."`,
      [
        why(`${p} said, "The meeting starts at noon".`, "quote-outside"),
        why(`${p} said "The meeting starts at noon."`, "quote-comma"),
        why(`${p} said, "The meeting starts at noon,"`, "quote-end-comma"),
      ],
      `In American English, commas and periods go inside the closing quotation mark.`,
      "punctuation"
    );
  },
  // Singular possessive apostrophe
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence uses the apostrophe correctly?`,
      `${p}'s ${n} was returned with detailed comments.`,
      [
        why(`${p}s' ${n} was returned with detailed comments.`, "apos-plural"),
        why(`${p}s ${n} was returned with detailed comments.`, "apos-missing"),
        why(`${p}'s' ${n} was returned with detailed comments.`, "apos-extra"),
      ],
      `A singular noun (${p}) takes 's to show possession.`,
      "punctuation"
    );
  },
  // Comma splice fix
  () => {
    const p = choose(NAMES);
    const v = choose(VERBS_PL);
    return makeQ(
      `Which choice corrects the comma splice?\n\n"${p} likes to ${v} every morning, it helps her focus."`,
      `${p} likes to ${v} every morning; it helps her focus.`,
      [
        why(`${p} likes to ${v} every morning, it helps her focus.`, "splice"),
        why(`${p} likes to ${v} every morning it helps her focus.`, "run-on"),
        why(`${p} likes to ${v} every morning, and, it helps her focus.`, "comma-after-conj"),
      ],
      `Two independent clauses joined only by a comma is a comma splice. Use a semicolon, a period, or a coordinating conjunction.`,
      "punctuation"
    );
  },
  // Comma before coordinating conjunction joining two independent clauses
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    return makeQ(
      `Which sentence is punctuated correctly?`,
      `${p1} finished the proposal early, and ${p2} reviewed it that afternoon.`,
      [
        why(`${p1} finished the proposal early and, ${p2} reviewed it that afternoon.`, "comma-after-conj"),
        why(`${p1} finished the proposal early ${p2} reviewed it that afternoon.`, "run-on"),
        why(`${p1} finished the proposal early, and, ${p2} reviewed it that afternoon.`, "comma-after-conj"),
      ],
      `When "and" joins two independent clauses, the comma goes before "and," not after it.`,
      "punctuation"
    );
  },
];

const WORD_CHOICE_POSITIVE = [
  { correct: "meticulous", wrongs: ["sloppy", "hasty", "clumsy"], hint: "careful, precise" },
  { correct: "candid", wrongs: ["evasive", "vague", "deceptive"], hint: "direct and honest" },
  { correct: "prudent", wrongs: ["reckless", "impulsive", "careless"], hint: "cautious" },
  { correct: "cordial", wrongs: ["hostile", "rude", "cold"], hint: "warm and friendly" },
  { correct: "profound", wrongs: ["superficial", "shallow", "vague"], hint: "deep" },
  { correct: "diligent", wrongs: ["lazy", "careless", "indifferent"], hint: "hardworking" },
  { correct: "resourceful", wrongs: ["helpless", "dependent", "inept"], hint: "good at solving problems" },
  { correct: "tenacious", wrongs: ["quitting", "apathetic", "passive"], hint: "persistent" },
  { correct: "astute", wrongs: ["oblivious", "naive", "gullible"], hint: "sharp and perceptive" },
  { correct: "eloquent", wrongs: ["tongue-tied", "incoherent", "mumbling"], hint: "well-spoken" },
  { correct: "versatile", wrongs: ["limited", "rigid", "one-dimensional"], hint: "adaptable" },
  { correct: "gracious", wrongs: ["rude", "curt", "dismissive"], hint: "kind and courteous" },
  { correct: "innovative", wrongs: ["outdated", "conventional", "derivative"], hint: "original and inventive" },
  { correct: "conscientious", wrongs: ["negligent", "careless", "reckless"], hint: "thorough and principled" },
  { correct: "amiable", wrongs: ["hostile", "surly", "abrasive"], hint: "friendly" },
  { correct: "judicious", wrongs: ["rash", "reckless", "hasty"], hint: "showing good judgment" },
  { correct: "steadfast", wrongs: ["fickle", "wavering", "unreliable"], hint: "loyal and unwavering" },
  { correct: "perceptive", wrongs: ["oblivious", "clueless", "inattentive"], hint: "quick to notice things" },
  { correct: "unassuming", wrongs: ["arrogant", "boastful", "pompous"], hint: "modest" },
  { correct: "pragmatic", wrongs: ["idealistic", "impractical", "unrealistic"], hint: "practical" },
];
const WORD_CHOICE_NEGATIVE = [
  { correct: "monotonous", wrongs: ["engaging", "captivating", "vibrant"] },
  { correct: "belligerent", wrongs: ["peaceful", "friendly", "amicable"] },
  { correct: "trivial", wrongs: ["profound", "significant", "important"] },
  { correct: "arduous", wrongs: ["effortless", "easy", "simple"] },
  { correct: "erratic", wrongs: ["consistent", "steady", "predictable"] },
  { correct: "superfluous", wrongs: ["essential", "necessary", "vital"] },
  { correct: "obstinate", wrongs: ["flexible", "agreeable", "accommodating"] },
  { correct: "tedious", wrongs: ["exciting", "thrilling", "riveting"] },
  { correct: "pretentious", wrongs: ["modest", "humble", "unassuming"] },
  { correct: "callous", wrongs: ["compassionate", "sympathetic", "caring"] },
  { correct: "frivolous", wrongs: ["serious", "substantial", "weighty"] },
  { correct: "impulsive", wrongs: ["deliberate", "cautious", "methodical"] },
  { correct: "abrasive", wrongs: ["gentle", "pleasant", "soothing"] },
  { correct: "lethargic", wrongs: ["energetic", "lively", "spirited"] },
  { correct: "duplicitous", wrongs: ["honest", "forthright", "sincere"] },
];
const WORD_CHOICE_FORMS = [
  { correct: "objective", wrongs: [why("objectively", "wc-adverb"), why("objection", "wc-noun"), why("an objective", "wc-article")], noun: "criteria" },
  { correct: "unanimous", wrongs: [why("unanimously", "wc-adverb"), why("unanimity", "wc-noun"), why("a unanimous", "wc-article")], noun: "criteria" },
  { correct: "comprehensive", wrongs: [why("comprehensively", "wc-adverb"), why("comprehension", "wc-noun"), why("a comprehensive", "wc-article")], noun: "data" },
  { correct: "rigorous", wrongs: [why("rigorously", "wc-adverb"), why("rigor", "wc-noun"), why("a rigorous", "wc-article")], noun: "standards" },
  { correct: "consistent", wrongs: [why("consistently", "wc-adverb"), why("consistency", "wc-noun"), why("a consistent", "wc-article")], noun: "results" },
  { correct: "definitive", wrongs: [why("definitively", "wc-adverb"), why("definition", "wc-noun"), why("a definitive", "wc-article")], noun: "findings" },
];

G.word_choice = [
  // Formal register in blank, positive connotation, with varying subject/context
  () => {
    const pick = choose(WORD_CHOICE_POSITIVE);
    const prof = choose(PROFESSIONS_S);
    const n = choose(NOUNS_S);
    const templates = [
      `Her ___ approach to ${n} writing earned her the respect of her colleagues.`,
      `The ${prof}'s ___ methods impressed everyone at ${choose(PLACES)}.`,
      `His ___ handling of the ${n} set a new standard for the team.`,
      `Colleagues praised the ${prof} for a ___ attitude toward every new ${n}.`,
    ];
    const sentence = choose(templates);
    return makeQ(
      `Choose the best word:\n\n"${sentence.replace("___", "___")}"`,
      pick.correct,
      pick.wrongs,
      `The blank calls for a positive quality (${pick.hint}) — that's "${pick.correct}."`,
      "word-choice"
    );
  },
  // Negative connotation
  () => {
    const pick = choose(WORD_CHOICE_NEGATIVE);
    const n = choose(NOUNS_S);
    const prof = choose(PROFESSIONS_S);
    const templates = [
      `The lecture was so ___ that even the most attentive students grew drowsy.`,
      `Critics called the ${n} ___ and quickly lost interest.`,
      `The ${prof}'s ___ manner made the meeting uncomfortable for everyone.`,
      `Reviewers found the new ${n} disappointingly ___.`,
    ];
    const sentence = choose(templates);
    return makeQ(
      `Choose the word that best fits:\n\n"${sentence}"`,
      pick.correct,
      pick.wrongs,
      `The rest of the sentence signals a negative judgment; only "${pick.correct}" fits that tone.`,
      "word-choice"
    );
  },
  // Precise vocabulary / correct part of speech
  () => {
    const pick = choose(WORD_CHOICE_FORMS);
    return makeQ(
      `Choose the correct word:\n\n"The committee's decision was based on ___ ${pick.noun}."`,
      pick.correct,
      pick.wrongs,
      `"${pick.noun[0].toUpperCase() + pick.noun.slice(1)}" needs an adjective right before it — the correct form is "${pick.correct}."`,
      "word-choice"
    );
  },
  // Choosing the more precise of two near-synonyms
  () => {
    const pairs = [
      { sentence: "The scientist wanted to ___ their hypothesis before publishing.", correct: "verify", wrongs: ["guess", "hope", "assume"] },
      { sentence: "The negotiators hoped to ___ a compromise before the deadline.", correct: "reach", wrongs: ["dream", "wish", "imagine"] },
      { sentence: "The editor asked the writer to ___ the article's central claim.", correct: "clarify", wrongs: ["muddle", "confuse", "obscure"] },
      { sentence: "The engineer worked to ___ the design flaw before production began.", correct: "resolve", wrongs: ["ignore", "worsen", "postpone"] },
      { sentence: "The coach wanted the team to ___ its strategy after the loss.", correct: "reassess", wrongs: ["forget", "abandon", "repeat"] },
      { sentence: "The historian tried to ___ the events leading up to the treaty.", correct: "reconstruct", wrongs: ["erase", "invent", "dismiss"] },
    ];
    const pick = choose(pairs);
    return makeQ(
      `Choose the best word:\n\n"${pick.sentence}"`,
      pick.correct,
      pick.wrongs,
      `The sentence calls for a precise, active verb — "${pick.correct}" fits the context; the others don't make logical sense here.`,
      "word-choice"
    );
  },
];

const GERUNDS = ["hiking", "biking", "sketching", "swimming", "running", "painting", "reading", "cooking", "climbing", "writing", "dancing", "coding", "gardening", "fishing", "sailing", "camping", "rowing", "skating", "juggling", "singing"];
// Real verb forms for the parallel-structure distractors (Phase 3: they used to
// be made by cutting off "ing", which gave misspellings like "to juggl").
const GERUND_BASE = { hiking: "hike", biking: "bike", sketching: "sketch", swimming: "swim", running: "run", painting: "paint", reading: "read",
  cooking: "cook", climbing: "climb", writing: "write", dancing: "dance", coding: "code", gardening: "garden", fishing: "fish", sailing: "sail",
  camping: "camp", rowing: "row", skating: "skate", juggling: "juggle", singing: "sing" };
const GERUND_PAST = { hiking: "hiked", biking: "biked", sketching: "sketched", swimming: "swam", running: "ran", painting: "painted", reading: "read",
  cooking: "cooked", climbing: "climbed", writing: "wrote", dancing: "danced", coding: "coded", gardening: "gardened", fishing: "fished", sailing: "sailed",
  camping: "camped", rowing: "rowed", skating: "skated", juggling: "juggled", singing: "sang" };

G.structure = [
  // Parallel structure
  () => {
    const verbs = shuf(GERUNDS).slice(0, 3);
    return makeQ(
      `Which sentence maintains parallel structure?`,
      `The trip involved ${verbs[0]}, ${verbs[1]}, and ${verbs[2]}.`,
      [
        why(`The trip involved ${verbs[0]}, ${verbs[1]}, and to ${GERUND_BASE[verbs[2]]}.`, "parallel"),
        why(`The trip involved to ${GERUND_BASE[verbs[0]]}, ${verbs[1]}, and ${verbs[2]}.`, "parallel"),
        why(`The trip involved ${GERUND_PAST[verbs[0]]}, ${verbs[1]}, and ${verbs[2]}.`, "parallel"),
      ],
      `Parallel structure requires all list items to share the same grammatical form.`,
      "structure"
    );
  },
  // Combining sentences
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which choice best combines the sentences?\n\n"${p} enjoys running. She practices every morning."`,
      `${p}, who enjoys running, practices every morning.`,
      [
        why(`${p} enjoys running she practices every morning.`, "run-on"),
        why(`${p} enjoys running; because she practices every morning.`, "semi-dependent"),
        `${p} enjoys running, and she practices every morning, too.`,
      ],
      `A relative clause is the cleanest way to combine the two ideas without losing meaning.`,
      "structure"
    );
  },
  // Dangling modifier
  () => {
    const p = choose(NAMES);
    return makeQ(
      `Which sentence fixes the dangling modifier?\n\n"Rushing to catch the train, ${p}'s bag fell open."`,
      `Rushing to catch the train, ${p} felt their bag fall open.`,
      [
        why(`${p}'s bag rushed to catch the train and fell open.`, "dangling"),
        why(`Rushing to catch the train, the bag of ${p} fell open.`, "dangling"),
        why(`The bag of ${p} rushing to catch the train fell open.`, "dangling"),
      ],
      `A bag can't rush — the modifier must attach to a person (${p}).`,
      "structure"
    );
  },
  // Transitions
  () => {
    const t = choose(TRANSITIONS.filter(x => x.meaning === "contrast"));
    const p = choose(NAMES);
    return makeQ(
      `Which transition best fits?\n\n"${p} studied for hours. ___, she still felt unprepared for the test."`,
      t.word,
      shuf(TRANSITIONS.filter(x => x.meaning !== "contrast").map(x => x.word)).slice(0, 3).map(w => why(w, transitionCode(w))),
      `The two clauses contrast, so a contrastive transition ("${t.word}") is right.`,
      "structure"
    );
  },
  // Cause-effect transitions
  () => {
    const t = choose(TRANSITIONS.filter(x => x.meaning === "cause-effect"));
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which transition best fits?\n\n"${p} missed the deadline for the ${n}. ___, the project was delayed by a week."`,
      t.word,
      shuf(TRANSITIONS.filter(x => x.meaning !== "cause-effect").map(x => x.word)).slice(0, 3).map(w => why(w, transitionCode(w))),
      `The second clause is a direct consequence of the first, so a cause-effect transition ("${t.word}") is right.`,
      "structure"
    );
  },
  // Misplaced modifier
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence correctly places the modifier?`,
      `Written entirely in one weekend, the ${n} surprised everyone who read it.`,
      [
        `The ${n} surprised everyone who read it, written entirely in one weekend, ${p} said.`,
        why(`Written entirely in one weekend, everyone who read the ${n} was surprised.`, "misplaced"),
        `Surprising everyone who read it, the ${n} was written entirely, in one weekend.`,
      ],
      `The introductory modifier ("Written entirely in one weekend") must be immediately followed by the noun it describes — the ${n}.`,
      "structure"
    );
  },
  // Subordination vs. run-on
  () => {
    const p = choose(NAMES);
    const v = choose(VERBS_PL);
    return makeQ(
      `Which choice best combines the sentences?\n\n"${p} wanted to ${v} every day. The weather rarely cooperated."`,
      `Although ${p} wanted to ${v} every day, the weather rarely cooperated.`,
      [
        why(`${p} wanted to ${v} every day the weather rarely cooperated.`, "run-on"),
        why(`${p} wanted to ${v} every day, the weather rarely cooperated.`, "splice"),
        why(`${p} wanted to ${v} every day, but, the weather rarely cooperated.`, "comma-after-but"),
      ],
      `Subordinating one clause with "Although" cleanly shows the contrast without creating a run-on or comma splice.`,
      "structure"
    );
  },
  // Faulty comparison
  () => {
    const p1 = choose(NAMES);
    const p2 = choose(NAMES.filter(n => n !== p1));
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence makes a logical comparison?`,
      `${p1}'s ${n} was more detailed than ${p2}'s.`,
      [
        why(`${p1}'s ${n} was more detailed than ${p2}.`, "faulty-comp"),
        why(`${p1}'s ${n} was more detailed than ${p2}'s ${n} were.`, "comp-verb"),
        why(`${p1}'s ${n} were more detailed than ${p2}.`, "faulty-comp"),
      ],
      `The comparison must be between two like things — ${p1}'s ${n} and ${p2}'s (${n}), not ${p1}'s ${n} and ${p2} as a person.`,
      "structure"
    );
  },
];

G.style = [
  // Wordiness
  () => {
    return makeQ(
      `Which choice is the most concise?`,
      `Because it was raining, we postponed the game.`,
      [
        why(`Due to the fact that it was raining, we postponed the game.`, "wordy"),
        why(`Owing to the fact that it was raining, we decided to postpone the game.`, "wordy"),
        why(`On account of the rain, we made the decision to postpone the game.`, "wordy"),
      ],
      `"Because" is direct and short. Wordy stand-ins like "due to the fact that" pad the sentence.`,
      "style"
    );
  },
  // Redundancy
  () => {
    const rs = ["two twins", "return back", "final outcome", "end result", "past history"];
    const plain = ["two cousins", "return home", "final exam", "end zone", "recent history"];
    const pick = choose(rs);
    const q = makeQ(
      `Which phrase contains redundancy?`,
      pick,
      shuf(plain.filter((x, i) => rs[i] !== pick)).slice(0, 3).map(w => why(w, "not-redundant")),
      `${pick} says the same thing twice.`,
      "style"
    );
    q._fpOptions = q.options.map(o => (plain.includes(o) ? rs[plain.indexOf(o)] : o));
    return q;
  },
  // Passive to active
  () => {
    const p = choose(NAMES);
    const n = choose(NOUNS_S);
    return makeQ(
      `Which sentence is most concise?`,
      `${p} wrote the ${n}.`,
      [
        why(`The ${n} was written by ${p}.`, "passive"),
        why(`The ${n}, which was written, was by ${p}.`, "wordy"),
        why(`It was ${p} who was the writer of the ${n}.`, "wordy"),
      ],
      `Active voice ("${p} wrote the ${n}") is more direct than passive ("was written by").`,
      "style"
    );
  },
  // Nominalization (turning verbs into wordy noun phrases)
  () => {
    const p = choose(NAMES);
    const pairs = [
      { concise: "decided", wordy: "made the decision" },
      { concise: "concluded", wordy: "came to the conclusion" },
      { concise: "recommended", wordy: "made a recommendation" },
      { concise: "analyzed", wordy: "conducted an analysis of" },
      { concise: "suggested", wordy: "put forward a suggestion" },
      { concise: "discovered", wordy: "made a discovery about" },
    ];
    const pick = choose(pairs);
    const obj = choose(NOUNS_S);
    return makeQ(
      `Which choice is the most concise?`,
      `${p} ${pick.concise} the ${obj} needed revisions.`,
      [
        why(`${p} ${pick.wordy} that the ${obj} needed revisions.`, "wordy"),
        why(`${p} was of the opinion, after some thought, that the ${obj} needed revisions.`, "wordy"),
        why(`It was ${p} who ${pick.wordy} regarding the ${obj} needing revisions.`, "wordy"),
      ],
      `A single strong verb ("${pick.concise}") replaces the wordy phrase "${pick.wordy}."`,
      "style"
    );
  },
  // Double negative / redundant qualifier
  () => {
    return makeQ(
      `Which sentence avoids a double negative?`,
      `She hardly ever misses practice.`,
      [
        why(`She hardly never misses practice.`, "double-neg"),
        why(`She doesn't hardly ever miss practice.`, "double-neg"),
        why(`She hardly ever doesn't miss practice.`, "double-neg"),
      ],
      `"Hardly" already carries negative force; pairing it with another negative ("never," "doesn't") creates a double negative.`,
      "style"
    );
  },
  // Redundant intensifiers / clichés
  () => {
    const cliches = ["at this point in time", "in this day and age", "each and every one", "first and foremost", "true facts", "unexpected surprise"];
    // Same length as the list above, so the shuffle draws exactly as before; none repeats itself.
    const plain = ["at the start of the day", "in this part of the city", "each of the players", "first in the line", "new facts", "pleasant surprise"];
    const pick = choose(cliches);
    const q = makeQ(
      `Which phrase is redundant and should be trimmed?`,
      pick,
      shuf(plain.filter((x, i) => cliches[i] !== pick)).slice(0, 3).map(w => why(w, "not-redundant")),
      `"${pick}" repeats an idea that a single word already conveys.`,
      "style"
    );
    q._fpOptions = q.options.map(o => (plain.includes(o) ? cliches[plain.indexOf(o)] : o));
    return q;
  },
  // Concision: cutting unnecessary clauses
  () => {
    const n = choose(NOUNS_S);
    const p = choose(NAMES);
    return makeQ(
      `Which sentence is the most concise version?`,
      `${p} revised the ${n} quickly.`,
      [
        why(`${p} revised the ${n} in a quick and rapid manner.`, "wordy"),
        why(`${p} revised the ${n}, and the revision was done quickly.`, "wordy"),
        why(`${p} did a quick revision of the ${n} in a short amount of time.`, "wordy"),
      ],
      `The shortest version keeps the meaning without repeating "quick" or padding the sentence.`,
      "style"
    );
  },
];

// ── Reading generators ──────────────────────────────────────

const READING_PASSAGES = [
  // Each passage: { text, questions: [{ q, options, correct, explanation, topic }] }
  {
    text: "The gray wolf, once nearly eradicated from the American West, has staged a remarkable return over the past three decades. Reintroduced to Yellowstone in the 1990s, wolves have reshaped the park's ecology in unexpected ways. Elk herds, no longer able to graze without watching for predators, moved out of exposed river valleys. As young willow and aspen trees grew back, so did beaver populations. Even the shape of certain streams changed. Ecologists sometimes call this a \"trophic cascade\" — a chain reaction that runs down through the food web.",
    questions: [
      { q: "The passage's central idea is that", options: ["gray wolves are dangerous to humans", "reintroducing wolves has had wide, ripple effects on Yellowstone's ecosystem", "beavers have been eliminated from Yellowstone", "wolves only affect elk populations"], correct: 1, e: "The passage traces effects from wolves → elk → trees → beavers → streams, framing this as a chain reaction.", t: "main-idea" },
      { q: "As used in the passage, \"cascade\" most nearly means", options: ["waterfall", "chain reaction", "argument", "type of tree"], correct: 1, e: "The passage defines the term in context as \"a chain reaction that runs down through the food web.\"", t: "vocabulary" },
    ]
  },
  {
    text: "The bicycle, when it appeared in the late nineteenth century, was more than a novelty. For many women, it was the first form of independent transportation. Riding a bicycle required practical clothing, which slowly reshaped fashion; it also let women travel unchaperoned, which slowly reshaped social norms. Suffrage leader Susan B. Anthony went so far as to call the bicycle a machine that had done \"more to emancipate women than anything else in the world.\"",
    questions: [
      { q: "The passage most strongly suggests that the bicycle", options: ["was more expensive than most women could afford", "contributed to broader social change beyond transportation", "was primarily marketed to men", "was rejected by suffragists"], correct: 1, e: "The passage highlights effects on clothing, mobility, and independence, culminating in Anthony's strong statement.", t: "inference" },
      { q: "The purpose of the Susan B. Anthony quotation is to", options: ["provide a technical description of the bicycle", "underscore how significant the bicycle was for women's independence", "criticize early bicycle designs", "explain why bicycles were expensive"], correct: 1, e: "The quotation caps the passage with strong first-hand testimony reinforcing the central claim.", t: "purpose" },
    ]
  },
  {
    text: "Neel had rehearsed the speech twice in front of the mirror and once in the shower, and still, standing at the podium, he could feel the words trying to leave him. He looked at his notecards. They said, in his own handwriting: \"just say what you mean.\" He hadn't remembered writing it.",
    questions: [
      { q: "The passage most strongly suggests that Neel is", options: ["confident and prepared", "nervous but grounded by a note to himself", "angry at the audience", "unfamiliar with the material"], correct: 1, e: "He's rehearsed and nervous — but the note he doesn't recall writing acts as a small anchor.", t: "inference" },
      { q: "The tone of the passage can best be described as", options: ["quietly sympathetic", "sarcastic", "sarcastic and dismissive", "angry"], correct: 0, e: "The narrator treats Neel's nervousness with care and understanding; nothing here is mocking.", t: "tone" },
    ]
  },
  {
    text: "For most of the twentieth century, scientists believed that the adult human brain was essentially fixed — that after childhood, neurons could no longer form new connections in significant numbers. Beginning in the 1990s, that view began to shift. New studies showed that the adult brain remains \"plastic,\" continuing to rewire itself in response to learning, injury, and even physical exercise. The old picture of the brain as a machine that hardened with age has been largely retired.",
    questions: [
      { q: "The passage's main idea is that scientific understanding of the adult brain has", options: ["remained unchanged for a century", "shifted from viewing it as fixed to viewing it as plastic", "become less rigorous", "focused mainly on childhood development"], correct: 1, e: "The passage sets up the older view, then explicitly says the view has \"largely retired.\"", t: "main-idea" },
      { q: "In context, \"plastic\" most nearly means", options: ["made from polymer", "capable of being reshaped", "fragile", "inexpensive"], correct: 1, e: "The passage explains: \"continuing to rewire itself.\" That's reshapability.", t: "vocabulary" },
    ]
  },
  {
    text: "The oldest known written recipes come from Mesopotamia, on clay tablets about four thousand years old. They describe stews and grain dishes with a precision that surprises modern historians. The scribes list ingredients, quantities, and cooking methods in a way that would be at home in a contemporary cookbook. What has changed most, perhaps, is not the food itself but the assumption that a recipe is something worth writing down.",
    questions: [
      { q: "The passage most strongly suggests that ancient Mesopotamian recipes are", options: ["simpler than modern recipes", "surprisingly similar in form to modern recipes", "impossible to interpret today", "primarily religious in purpose"], correct: 1, e: "The passage stresses how the scribes' format \"would be at home in a contemporary cookbook.\"", t: "inference" },
      { q: "The final sentence primarily functions to", options: ["restate the previous sentence in different words", "argue that ancient food was tastier", "shift the passage's focus from the recipes themselves to what recipes mean", "describe modern grocery stores"], correct: 2, e: "The final sentence pivots to a broader observation about the cultural role of recipes.", t: "purpose" },
    ]
  },
  {
    text: "\"Are you sure?\" Marlee asked for the third time, her voice thinner than she wanted it to be. Across the counter, her aunt did not look up from the ledger. She simply tapped it once, twice, without answering. That, Marlee had learned over years of visits, was the closest her aunt ever came to yes.",
    questions: [
      { q: "The passage's central insight is that Marlee's aunt", options: ["is impatient with Marlee", "communicates through gesture rather than words", "does not care about Marlee", "is angry at Marlee"], correct: 1, e: "The passage explicitly says the taps are how her aunt \"comes closest to yes.\"", t: "main-idea" },
      { q: "The description of Marlee's voice as \"thinner than she wanted it to be\" suggests that Marlee is", options: ["confident and firm", "nervous or uncertain", "angry", "amused"], correct: 1, e: "\"Thinner than she wanted\" implies the voice betrays nerves she was trying to hide.", t: "inference" },
    ]
  },
  {
    text: "The invention of the printing press in fifteenth-century Europe did not immediately unleash a wave of new authors. For decades after Gutenberg's Bible, printers mostly reproduced texts that already existed — religious works, classical Greek and Roman writings, and popular songbooks. What changed was not what was written but how many copies could exist. The revolution, in other words, was one of distribution before it was one of composition.",
    questions: [
      { q: "The passage's main claim about the printing press is that", options: ["it discouraged the writing of new books", "its early impact was to multiply existing texts rather than create new ones", "it was invented by a religious order", "it displaced older forms of writing overnight"], correct: 1, e: "The passage argues the immediate effect was distribution of existing texts, not new composition.", t: "main-idea" },
      { q: "As used in the passage, \"composition\" most nearly means", options: ["photographic layout", "the act of writing new works", "musical arrangement", "arithmetic"], correct: 1, e: "In context, \"composition\" is contrasted with \"distribution\" — it's about creating new works.", t: "vocabulary" },
    ]
  },
  {
    text: "The city's night sky, once crowded with stars, had gradually emptied over Rafi's lifetime. He remembered his grandfather pointing out constellations from their balcony when Rafi was eight; now, when Rafi looked up at the same balcony, most of those stars were washed out by streetlight. He had begun to drive an hour into the countryside on new-moon weekends, not to escape the city, exactly, but to visit something that had once come free.",
    questions: [
      { q: "The passage most strongly implies that Rafi drives to the countryside because", options: ["he dislikes his apartment", "the city has lost something he values", "he needs exercise", "the countryside is quieter"], correct: 1, e: "The passage frames the drive as a way to recover a view (the stars) once available at home.", t: "inference" },
      { q: "The tone of the passage is best described as", options: ["nostalgic and quiet", "furious", "boastful", "clinical"], correct: 0, e: "Descriptions of childhood memory and gentle loss produce a nostalgic, quiet mood.", t: "tone" },
    ]
  },
  {
    text: "Some economists argue that the true measure of a country's wealth is not its stockpile of resources but the productivity of its people. On this view, a nation with poor soil but well-educated workers may prosper, while one with abundant minerals but few schools may not. The paradox, they suggest, is that human capital — the knowledge, skills, and habits of a population — often matters more than the natural kind.",
    questions: [
      { q: "The passage's main argument is that", options: ["natural resources are the primary driver of national wealth", "human capital can matter more than natural resources for national prosperity", "poor countries always have poor soil", "education is unrelated to economic outcomes"], correct: 1, e: "The passage explicitly asserts human capital \"often matters more than the natural kind.\"", t: "main-idea" },
      { q: "As used in the passage, \"capital\" most nearly means", options: ["a national capital city", "a form of resource or asset", "punishment", "an uppercase letter"], correct: 1, e: "In economics, \"capital\" is a productive asset — the passage uses it in that sense (natural vs. human).", t: "vocabulary" },
    ]
  },
  {
    text: "Studies of teenagers' sleep patterns have consistently shown that adolescents' natural body clocks shift later during puberty. Left to their own devices, most teens fall asleep around midnight and would rather rise around nine. Schools, however, often begin at 7:30 or 8:00. Some researchers argue that this mismatch — biology against schedule — helps explain the chronic sleep deprivation reported by high-school students across the country.",
    questions: [
      { q: "The main claim of the passage is that", options: ["teenagers should sleep more than adults", "the biological sleep schedule of teens conflicts with typical school start times", "school times have improved in recent years", "sleep does not affect student performance"], correct: 1, e: "The passage frames the problem as a mismatch between teen biology and school schedule.", t: "main-idea" },
      { q: "The passage most strongly suggests that later school start times would", options: ["worsen student performance", "align better with adolescent biology", "have no measurable effect", "shift teen bedtimes earlier"], correct: 1, e: "If the mismatch drives sleep deprivation, aligning school with biology would reduce it.", t: "inference" },
    ]
  },
  {
    text: "Nadia set down the phone and looked at the ceiling for a long time. The news wasn't bad exactly — no one was hurt, nothing was lost. But something about the tone in her sister's voice had reminded her of years she preferred not to think about. She would call back, she decided, tomorrow. She always did.",
    questions: [
      { q: "The passage suggests that Nadia's reaction is prompted by", options: ["a family emergency", "the specific words her sister used", "an emotional undertone that recalls old memories", "the length of the call"], correct: 2, e: "The passage says nothing bad happened; it's the \"tone\" that stirs old feelings.", t: "inference" },
      { q: "The tone of the final two sentences is best described as", options: ["decisive and hopeful", "quiet, resigned, and familiar", "angry", "playful"], correct: 1, e: "\"She would call back, she decided, tomorrow. She always did.\" — a resigned, patterned response.", t: "tone" },
    ]
  },
  {
    text: "For centuries, mapmakers left the interior of continents mostly blank. What a mapmaker did not know, tradition held, should not be invented. The blank spaces bothered ambitious explorers, of course, but they also protected readers of maps: to see a blank was to know exactly what one did not know. When later mapmakers filled the blanks with guessed rivers and mountains, they arguably made the maps less honest even as they made them more complete.",
    questions: [
      { q: "The passage most strongly implies that early blank spaces on maps", options: ["reflected mapmakers' laziness", "honestly communicated what was unknown", "encouraged people to stay home", "were considered decorative"], correct: 1, e: "The passage praises blanks as honest signals of the mapmaker's ignorance.", t: "inference" },
      { q: "The final sentence primarily functions to", options: ["restate the opening tradition", "introduce a paradox about later, more \"complete\" maps", "argue that all maps should be blank", "describe modern satellite imagery"], correct: 1, e: "The last sentence flips the assumption: filling in the map may have decreased honesty.", t: "purpose" },
    ]
  },
  {
    text: "The word \"algorithm\" reaches modern English through a long detour. It descends from the name of the ninth-century Persian mathematician al-Khwārizmī, whose treatise on Hindu-Arabic numerals was translated into Latin and circulated across medieval Europe. The scholars who cited him began referring to any step-by-step arithmetic method as \"algorism.\" Over the centuries, the spelling shifted, the meaning broadened, and the connection to a specific person was almost entirely forgotten.",
    questions: [
      { q: "The passage's central point is that the word \"algorithm\"", options: ["was invented in the twentieth century", "originally referred to a computer program", "has an origin traceable to a specific historical figure whose name was gradually lost", "has always meant what it means today"], correct: 2, e: "The passage traces the word from al-Khwārizmī's name to today, noting the personal origin is now forgotten.", t: "main-idea" },
      { q: "As used in the passage, \"detour\" most nearly means", options: ["a road closure", "an indirect path", "a mathematical proof", "a scholarly footnote"], correct: 1, e: "In context, \"long detour\" describes the word's winding history — an indirect path.", t: "vocabulary" },
    ]
  },
];

// ── Procedural reading-passage generators ──────────────────
// Same philosophy as the math generators above: each "shape" is a mad-libs
// template where every slot comes from a controlled word bank, so the
// question's correct answer can always be derived from the exact slots
// used to build the passage (never from outside facts).

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---- Shape A: "change over time" (informational, cause → effect) ----

const SHAPE_A_SUBJECTS = [
  "the gray wolf", "the bicycle", "urban gardening", "the electric car", "the printing press",
  "coral reef restoration", "curbside recycling", "remote work", "the violin", "the humble potato",
  "commercial air travel", "the public library", "the smartphone", "beekeeping", "solar power",
  "long-distance running", "the handwritten letter", "tabletop gaming", "the concept of zero", "vaccination",
  "the magnetic compass", "jazz music", "the telescope", "the urban park movement", "the sewing machine",
  "volunteer firefighting", "the subway system", "coffee cultivation", "the graphic novel", "the piano",
  "wind energy", "the modern calendar", "sign language", "competitive chess", "the refrigerator",
  "origami", "the stethoscope", "podcasting", "skateboarding", "quilting",
  "the telephone", "urban beekeeping", "3D printing", "the metric system", "street photography",
  "the accordion", "the night market", "community theater", "kayaking", "the typewriter",
  "public mural art", "greenhouse farming", "the ukulele", "the farmers' market", "the escalator",
  "tidal-pool research", "amateur radio", "the sundial", "hot-air ballooning", "the pocket calculator",
];
const SHAPE_A_OLD_STATES = [
  "seen as a niche curiosity", "dismissed by most experts", "nearly forgotten", "considered impractical",
  "limited to a small community of enthusiasts", "viewed as outdated", "rarely discussed outside specialist circles",
  "treated as a minor hobby", "overlooked by mainstream institutions", "regarded with skepticism",
  "confined to a handful of cities", "seen as a relic of an earlier era", "underfunded and understudied",
  "known only to a small circle of practitioners", "considered a passing trend", "largely ignored by policymakers",
  "viewed as a luxury rather than a necessity", "restricted mostly to rural areas", "seen as too costly to matter",
  "treated as a footnote in most textbooks",
];
const SHAPE_A_TIMEFRAMES = [
  "three decades", "generation", "fifty years", "twenty years", "half a century",
  "fifteen years", "decade", "forty years", "two generations", "ten years",
];
const SHAPE_A_EVENTS = [
  "A handful of early advocates refused to let the idea die.", "New research began to challenge the old assumptions.",
  "A change in technology suddenly made it far more accessible.", "A shift in public attitudes opened the door to wider adoption.",
  "Funding that was once scarce began to flow toward it.", "A new generation of practitioners approached it with fresh energy.",
  "Word spread quickly once a handful of visible success stories emerged.", "Falling costs made it available to far more people.",
  "A prominent public figure drew unexpected attention to it.", "Improved tools removed many of the old practical barriers.",
  "A grassroots community built momentum from the ground up.", "Institutions that once ignored it began to invest seriously.",
  "A crisis elsewhere pushed people to reconsider its value.", "Better documentation made it easier for newcomers to learn.",
  "International interest surged after a few widely reported successes.",
];
const SHAPE_A_EFFECTS = [
  "participation grew far beyond what early supporters expected", "it began appearing in places once thought unlikely",
  "a new generation of specialists entered the field", "related industries adapted to keep pace",
  "public perception shifted from skepticism to enthusiasm", "demand outpaced what existing infrastructure could support",
  "schools began offering formal instruction in it", "smaller, informal communities coalesced into larger networks",
  "funding that once went elsewhere was redirected toward it", "it started to influence fields that seemed unrelated at first",
  "costs continued to fall as scale increased", "researchers began publishing studies specifically about it",
  "a wave of new organizations formed around it", "policy debates began to reference it directly",
  "media coverage expanded from occasional mentions to regular attention",
];
const SHAPE_A_EXPERTS = ["researchers", "historians", "economists", "sociologists", "analysts", "specialists in the field", "longtime observers", "journalists who cover the topic"];
const SHAPE_A_TERMS = [
  { term: "network effect", def: "a situation in which something becomes more valuable as more people use it" },
  { term: "tipping point", def: "the moment when a gradual change suddenly becomes rapid and widespread" },
  { term: "virtuous cycle", def: "a self-reinforcing loop in which one improvement causes another" },
  { term: "quiet revolution", def: "a major change that happens gradually and without dramatic announcement" },
  { term: "second wave", def: "a later surge of interest that follows an initial, smaller period of growth" },
  { term: "long tail", def: "a large cumulative effect made up of many small, individually minor contributions" },
  { term: "slow burn", def: "a process that builds gradually rather than happening all at once" },
  { term: "ripple effect", def: "a chain of indirect consequences spreading outward from an initial change" },
  { term: "critical mass", def: "the minimum level of participation needed for growth to become self-sustaining" },
  { term: "cultural shift", def: "a broad change in shared attitudes or habits across a community" },
  { term: "feedback loop", def: "a cycle in which the results of a process influence the process itself" },
  { term: "compounding effect", def: "a change whose impact grows larger over time as it builds on itself" },
  { term: "grassroots surge", def: "a rise in support that begins with ordinary people rather than institutions" },
  { term: "market correction", def: "an adjustment that brings an imbalanced situation back into proportion" },
  { term: "generational shift", def: "a change in habits or attitudes driven by a younger group replacing an older one" },
  { term: "spillover effect", def: "an impact that spreads into an area beyond where a change originally occurred" },
  { term: "adoption curve", def: "the pattern by which a new practice spreads through a population over time" },
  { term: "momentum effect", def: "a tendency for a trend already underway to keep accelerating" },
  { term: "structural change", def: "a shift that alters the underlying system rather than a single surface detail" },
  { term: "diffusion pattern", def: "the way a practice or idea gradually spreads outward from its origin" },
];

function genShapeA() {
  const subject = choose(SHAPE_A_SUBJECTS);
  const oldState = choose(SHAPE_A_OLD_STATES);
  const timeframe = choose(SHAPE_A_TIMEFRAMES);
  const event = choose(SHAPE_A_EVENTS);
  const effect1 = choose(SHAPE_A_EFFECTS);
  const effect2 = choose(SHAPE_A_EFFECTS.filter(e => e !== effect1));
  const expert = choose(SHAPE_A_EXPERTS);
  const termPick = choose(SHAPE_A_TERMS);
  const otherTerms = shuf(SHAPE_A_TERMS.filter(t => t !== termPick)).slice(0, 3);

  const subjCap = cap(subject);
  const text = `${subjCap}, once ${oldState}, has undergone a notable change over the past ${timeframe}. ${event} As a result, ${effect1}. In turn, ${effect2}. Some ${expert} call this a "${termPick.term}" — ${termPick.def}.`;

  const questions = [
    {
      q: "The passage's central idea is that",
      correct: `${subjCap} has changed significantly, producing effects such as ${effect1} and ${effect2}.`,
      wrongs: [
        `${subjCap} has remained completely unchanged over the past ${timeframe}.`,
        `${subjCap} is no longer discussed or used by anyone.`,
        `${cap(expert)} unanimously reject the value of ${subject}.`,
      ],
      whys: ["rd-contradicts", "rd-unsupported", "rd-unsupported"],
      e: `The passage traces a change from "${oldState}" through a triggering event to two downstream effects — that arc is the main idea.`,
      t: "main-idea",
    },
    {
      q: `As used in the passage, "${termPick.term}" most nearly means`,
      correct: termPick.def,
      wrongs: otherTerms.map(t => t.def),
      whys: ["rd-wrong-def", "rd-wrong-def", "rd-wrong-def"],
      e: `The passage defines the term directly in its final clause: "${termPick.def}."`,
      t: "vocabulary",
    },
    {
      q: "The final sentence primarily functions to",
      correct: "name and define the pattern the passage has just described",
      wrongs: [
        "introduce a completely new, unrelated topic",
        "contradict the claim made earlier in the passage",
        "provide a statistic that had not yet been mentioned",
      ],
      whys: ["rd-new-topic", null, null],
      e: `The last sentence labels the chain of events with a term ("${termPick.term}") and immediately defines it.`,
      t: "purpose",
    },
    {
      q: `The passage most strongly suggests that ${subject}`,
      correct: "is now viewed very differently than it once was",
      wrongs: [
        "is at serious risk of disappearing entirely",
        "has changed less than most observers expected",
        "remains almost entirely unknown to the public",
      ],
      whys: ["rd-unsupported", "rd-unsupported", "rd-unsupported"],
      e: `Since the passage opens with "once ${oldState}" and then describes a real shift, it implies the current view differs sharply from the old one.`,
      t: "inference",
    },
  ];
  return { text, questions };
}

// ---- Shape B: narrative vignette (mood/tone driven) ----

const SHAPE_B_EMOTIONS = {
  nervous: {
    tone: "nervous but determined",
    inference: "is anxious but chooses to move forward anyway",
    openers: [
      { s: n => `${n} had rehearsed the presentation twice at home, and still felt unready.`, fact: "had rehearsed the presentation twice at home" },
      { s: n => `${n} kept checking the door, half hoping no one else would arrive.`, fact: "kept checking the door" },
      { s: n => `${n} smoothed the same wrinkle out of a jacket for the third time.`, fact: "smoothed a wrinkle out of a jacket three times" },
      { s: n => `${n} read over the notes one more time, though the words had stopped making sense.`, fact: "read over the notes one more time" },
      { s: n => `${n} stood just outside the room, listening to the voices inside.`, fact: "stood just outside the room listening" },
    ],
    middles: [
      "The room felt smaller than it had in rehearsal.",
      "Every small sound seemed louder than it should have been.",
      "There was still time to back out, technically.",
      "A part of the plan had already gone differently than expected.",
      "The clock on the wall seemed to move faster than usual.",
    ],
    closings: [
      { s: n => `Then, taking a breath, ${n} stepped forward anyway.`, fact: "stepped forward after taking a breath" },
      { s: n => `In the end, ${n} decided that showing up mattered more than being ready.`, fact: "decided that showing up mattered more than being ready" },
      { s: n => `${n} remembered that everyone in that room had once been new, too.`, fact: "remembered that everyone in the room had once been new" },
      { s: n => `A small note in ${n}'s own handwriting read simply, "begin."`, fact: "had written a note to themself that read \"begin\"" },
      { s: n => `${n} realized, a little late, that waiting wouldn't make it easier.`, fact: "realized that waiting would not make it easier" },
    ],
  },
  resigned: {
    tone: "quiet and resigned",
    inference: "has accepted something they would rather not have to",
    openers: [
      { s: n => `${n} set down the phone and looked at the ceiling for a long time.`, fact: "set down the phone and looked at the ceiling" },
      { s: n => `${n} had heard the same explanation before, almost word for word.`, fact: "had heard the same explanation before" },
      { s: n => `${n} folded the letter back along its original crease.`, fact: "folded the letter back along its crease" },
      { s: n => `${n} didn't argue this time, only nodded.`, fact: "didn't argue and only nodded" },
      { s: n => `${n} had already guessed the answer before it was said aloud.`, fact: "had already guessed the answer beforehand" },
    ],
    middles: [
      "Nothing about the news was truly surprising.",
      "It was the kind of moment that had happened before and would happen again.",
      "There was no use pretending otherwise.",
      "The familiar disappointment settled in quickly, without drama.",
      "Some things, it seemed, simply repeated themselves.",
    ],
    closings: [
      { s: n => `${n} would deal with it tomorrow, the way they always did.`, fact: "planned to deal with it tomorrow, as usual" },
      { s: n => `${n} put the kettle on and said nothing more about it.`, fact: "put the kettle on and said nothing more" },
      { s: n => `${n} had learned not to expect anything different.`, fact: "had learned not to expect anything different" },
      { s: n => `${n} closed the door quietly on the way out.`, fact: "closed the door quietly" },
      { s: n => `${n} decided, not for the first time, to let it go.`, fact: "decided to let it go, not for the first time" },
    ],
  },
  hopeful: {
    tone: "quietly hopeful",
    inference: "is cautiously optimistic about what comes next",
    openers: [
      { s: n => `${n} refreshed the page once more, though nothing had changed since the last time.`, fact: "kept refreshing the page" },
      { s: n => `${n} had already picked out what to wear for the interview, just in case.`, fact: "had picked out an outfit for the interview in advance" },
      { s: n => `${n} kept the good news to themself a little longer, savoring it.`, fact: "kept the good news to themself for a while" },
      { s: n => `${n} allowed themself, for the first time in weeks, to imagine it working out.`, fact: "allowed themself to imagine it working out" },
      { s: n => `${n} circled the date on the calendar twice.`, fact: "circled the date on the calendar twice" },
    ],
    middles: [
      "It felt reckless to hope, and they did it anyway.",
      "Small signs, taken together, seemed to point somewhere good.",
      "For once, the odds seemed to be shifting in their favor.",
      "They let themself picture the outcome they wanted, just briefly.",
      "There was a lightness in the room that hadn't been there before.",
    ],
    closings: [
      { s: n => `${n} allowed themself a small smile before catching it.`, fact: "allowed themself a small smile" },
      { s: n => `Whatever happened next, ${n} felt ready for it.`, fact: "felt ready for whatever happened next" },
      { s: n => `${n} texted a friend just to say things were looking up.`, fact: "texted a friend that things were looking up" },
      { s: n => `${n} let themself believe, just for the evening, that it would work out.`, fact: "let themself believe it would work out, at least for the evening" },
      { s: n => `${n} kept the window open, letting the evening in.`, fact: "kept the window open" },
    ],
  },
  proud: {
    tone: "quietly proud",
    inference: "feels genuine satisfaction in what they accomplished",
    openers: [
      { s: n => `${n} stepped back to look at the finished piece from across the room.`, fact: "stepped back to look at the finished piece" },
      { s: n => `${n} read the acceptance email twice before telling anyone.`, fact: "read the acceptance email twice" },
      { s: n => `${n} had worked on the project long after everyone else had gone home.`, fact: "worked on the project after everyone else had left" },
      { s: n => `${n} noticed, almost with surprise, how far the work had come.`, fact: "noticed how far the work had come" },
      { s: n => `${n} kept the finished draft open on the screen a little longer than necessary.`, fact: "kept the finished draft open longer than necessary" },
    ],
    middles: [
      "It had taken longer than expected, and it showed.",
      "No one had asked them to go this far, but they had anyway.",
      "The early drafts had been nothing like this.",
      "They thought, briefly, of every version that hadn't worked.",
      "It was the kind of satisfaction that didn't need an audience.",
    ],
    closings: [
      { s: n => `${n} allowed themself, quietly, to be a little proud.`, fact: "allowed themself to feel a little proud" },
      { s: n => `${n} saved a copy for themself before sending the rest along.`, fact: "saved a copy for themself before sending it along" },
      { s: n => `${n} didn't need anyone to say it was good; they already knew.`, fact: "already knew the work was good without being told" },
      { s: n => `${n} finally let themself sit down, the work finished.`, fact: "finally sat down once the work was finished" },
      { s: n => `${n} smiled at the screen, then closed the laptop for the night.`, fact: "smiled at the screen and closed the laptop" },
    ],
  },
  curious: {
    tone: "quietly curious",
    inference: "is drawn to investigate something they don't yet understand",
    openers: [
      { s: n => `${n} turned the strange object over in their hands, unsure what it was for.`, fact: "turned the object over in their hands" },
      { s: n => `${n} paused mid-step, noticing something they hadn't before.`, fact: "paused mid-step after noticing something" },
      { s: n => `${n} opened the old box out of habit, expecting nothing new.`, fact: "opened the old box out of habit" },
      { s: n => `${n} reread the strange line at the bottom of the page a second time.`, fact: "reread a strange line a second time" },
      { s: n => `${n} followed the sound down the hallway, unable to place it.`, fact: "followed an unfamiliar sound down the hallway" },
    ],
    middles: [
      "None of the usual explanations quite fit.",
      "The more they looked, the less obvious the answer seemed.",
      "It was a small thing, but it refused to leave their mind.",
      "They had walked past it a hundred times without noticing.",
      "Something about it didn't add up, and that was exactly the appeal.",
    ],
    closings: [
      { s: n => `${n} decided they wouldn't be able to let it go until they understood it.`, fact: "decided to keep investigating until they understood it" },
      { s: n => `${n} made a note to look into it further the next day.`, fact: "made a note to look into it the next day" },
      { s: n => `${n} smiled; a good question was its own kind of reward.`, fact: "smiled, treating the question itself as a reward" },
      { s: n => `${n} set it aside, already planning how they'd find the answer.`, fact: "set it aside while planning how to find the answer" },
      { s: n => `${n} realized they'd rather not know the answer immediately — the puzzle was too enjoyable.`, fact: "preferred not to know the answer immediately" },
    ],
  },
  relieved: {
    tone: "relieved",
    inference: "feels a weight lift after a period of worry",
    openers: [
      { s: n => `${n} read the results twice to make sure they hadn't misunderstood.`, fact: "read the results twice to be sure" },
      { s: n => `${n} let out a breath they hadn't realized they were holding.`, fact: "let out a breath they had been holding" },
      { s: n => `${n} sat down heavily, the tension finally leaving their shoulders.`, fact: "sat down as the tension left their shoulders" },
      { s: n => `${n} called a family member before doing anything else.`, fact: "called a family member right away" },
      { s: n => `${n} looked at the clock and realized the worst had passed.`, fact: "looked at the clock and realized the worst had passed" },
    ],
    middles: [
      "The days leading up to this had felt endless.",
      "They had prepared for the worse outcome without quite admitting it.",
      "It was strange how quickly the worry drained away.",
      "For the first time in days, their mind went quiet.",
      "The waiting, it turned out, had been the hardest part.",
    ],
    closings: [
      { s: n => `${n} finally allowed themself to laugh, a little too loudly.`, fact: "laughed, a little too loudly, once it was over" },
      { s: n => `${n} sent one short message: "It's okay. We're okay."`, fact: "sent a short message saying everything was okay" },
      { s: n => `${n} slept better that night than they had in a week.`, fact: "slept better that night than they had in a week" },
      { s: n => `${n} thanked everyone who had checked in, more than once.`, fact: "thanked everyone who had checked in" },
      { s: n => `${n} let themself stop bracing for bad news, at least for now.`, fact: "stopped bracing for bad news, at least for now" },
    ],
  },
  wistful: {
    tone: "wistful and nostalgic",
    inference: "feels a gentle sense of loss for something now changed",
    openers: [
      { s: n => `${n} found the old photograph tucked inside a book they hadn't opened in years.`, fact: "found an old photograph inside a book" },
      { s: n => `${n} passed the old building and, out of habit, slowed down.`, fact: "slowed down while passing the old building" },
      { s: n => `${n} recognized the song halfway through, before they could place why.`, fact: "recognized a song before placing why" },
      { s: n => `${n} kept the ticket stub long after the event was over.`, fact: "kept the ticket stub after the event ended" },
      { s: n => `${n} noticed the street had changed in ways they couldn't quite name.`, fact: "noticed the street had changed in ways they couldn't name" },
    ],
    middles: [
      "It wasn't sadness exactly, just the weight of time passing.",
      "Some things stayed exactly the same in memory, even as everything else moved on.",
      "They hadn't expected the feeling to still be there, all these years later.",
      "The details came back faster than they expected.",
      "It was strange how a small thing could hold so much.",
    ],
    closings: [
      { s: n => `${n} kept the photograph out a little longer before putting it away.`, fact: "kept the photograph out a little longer" },
      { s: n => `${n} smiled, in the quiet way people smile at things they've lost.`, fact: "smiled quietly at something they'd lost" },
      { s: n => `${n} decided, after a moment, that some things were worth remembering exactly as they were.`, fact: "decided some things were worth remembering as they were" },
      { s: n => `${n} closed the book gently and set it back on the shelf.`, fact: "closed the book gently and set it back on the shelf" },
      { s: n => `${n} let the memory sit for a while before moving on.`, fact: "let the memory sit for a while before moving on" },
    ],
  },
  embarrassed: {
    tone: "sheepish and self-conscious",
    inference: "feels embarrassed but is able to laugh at the situation",
    openers: [
      { s: n => `${n} realized, a beat too late, that everyone had heard what they'd said.`, fact: "realized everyone had heard what they said" },
      { s: n => `${n} felt their face go warm the moment they noticed the mistake.`, fact: "felt their face go warm after noticing the mistake" },
      { s: n => `${n} tried to quietly fix the error before anyone else noticed.`, fact: "tried to quietly fix the error" },
      { s: n => `${n} laughed it off, though their ears were still red.`, fact: "laughed it off while their ears were still red" },
      { s: n => `${n} replayed the moment in their head, wincing slightly.`, fact: "replayed the moment in their head, wincing" },
    ],
    middles: [
      "It was a small mistake, but it felt enormous in the moment.",
      "No one else seemed to think much of it, which somehow made it worse.",
      "They wished, briefly, for the floor to open up.",
      "It was the kind of thing they'd laugh about later — later, not yet.",
      "A few seconds passed before anyone said anything at all.",
    ],
    closings: [
      { s: n => `${n} decided the best response was to laugh along with everyone else.`, fact: "decided to laugh along with everyone else" },
      { s: n => `${n} shrugged it off, telling themself it would be forgotten by tomorrow.`, fact: "told themself it would be forgotten by tomorrow" },
      { s: n => `${n} found, to their surprise, that the moment passed quickly.`, fact: "found that the moment passed quickly" },
      { s: n => `${n} made a small joke at their own expense, and the tension broke.`, fact: "made a joke at their own expense" },
      { s: n => `${n} decided it wasn't worth dwelling on, and moved on.`, fact: "decided not to dwell on it" },
    ],
  },
};

function genShapeB() {
  const emotionKeys = Object.keys(SHAPE_B_EMOTIONS);
  const emotionKey = choose(emotionKeys);
  const data = SHAPE_B_EMOTIONS[emotionKey];
  const name = choose(NAMES);
  const openerIdx = ri(0, data.openers.length - 1);
  const opener = data.openers[openerIdx];
  const middle = choose(data.middles);
  const closing = choose(data.closings);

  const text = `${opener.s(name)} ${middle} ${closing.s(name)}`;

  const otherEmotionKeys = shuf(emotionKeys.filter(k => k !== emotionKey)).slice(0, 3);
  const otherOpeners = shuf(data.openers.filter((_, i) => i !== openerIdx)).slice(0, 3);

  const questions = [
    {
      q: "The tone of the passage is best described as",
      correct: data.tone,
      wrongs: otherEmotionKeys.map(k => SHAPE_B_EMOTIONS[k].tone),
      e: `The details in the passage — from the opening image to the closing action — consistently convey a ${data.tone} mood.`,
      t: "tone",
    },
    {
      q: `The passage most strongly suggests that ${name}`,
      correct: data.inference,
      wrongs: otherEmotionKeys.map(k => SHAPE_B_EMOTIONS[k].inference),
      e: `The passage's details support the idea that ${name} ${data.inference} — nothing in the text supports the other options.`,
      t: "inference",
    },
    {
      q: `According to the passage, ${name}`,
      correct: opener.fact,
      wrongs: otherOpeners.length >= 3 ? otherOpeners.map(o => o.fact) : otherOpeners.map(o => o.fact).concat(shuf(data.closings.filter(c => c !== closing)).slice(0, 3 - otherOpeners.length).map(c => c.fact)),
      whys: ["rd-not-stated", "rd-not-stated", "rd-not-stated"],
      e: `The passage states directly that ${name} ${opener.fact}.`,
      t: "detail",
    },
  ];
  return { text, questions };
}

// ---- Shape C: origin / definition (informational) ----

const SHAPE_C_ITEMS = [
  "the word \"quarantine\"", "the custom of shaking hands", "the modern umbrella", "the word \"salary\"",
  "the tradition of exchanging wedding rings", "the game of chess", "the word \"trivia\"", "the custom of tipping at restaurants",
  "the necktie", "the word \"clue\"", "the tradition of birthday candles", "the word \"sabotage\"",
  "daylight saving time", "the modern calendar", "the word \"disaster\"", "the tradition of the wedding toast",
  "the postage stamp", "the word \"nightmare\"", "the custom of applauding", "the word \"companion\"",
  "the tradition of New Year's resolutions", "the modern fork", "the word \"muscle\"", "the custom of saying \"bless you\"",
  "the tradition of graduation gowns", "the doorbell", "the word \"paper\"", "the midnight New Year countdown",
  "the word \"deadline\"", "the practice of writing a return address",
];
const SHAPE_C_ERAS = [
  "the fourteenth century", "ancient Rome", "early medieval Europe", "seventeenth-century England",
  "the early days of the telegraph", "the nineteenth century", "the years following the Industrial Revolution",
  "classical Greece", "the early twentieth century", "the age of sailing ships", "the court of a medieval king",
  "the earliest days of the postal service", "the years before written contracts were common", "the period just after a major war",
  "the first decades of the printing press",
];
const SHAPE_C_REASONS = [
  { s: "it solved a very practical problem of the time", fact: "it solved a practical problem" },
  { s: "officials needed a quick way to signal trust between strangers", fact: "officials needed a quick way to signal trust" },
  { s: "no better alternative yet existed", fact: "no better alternative existed yet" },
  { s: "it began as a private habit among a small group", fact: "it began as a private habit among a small group" },
  { s: "it was borrowed from an entirely different custom", fact: "it was borrowed from a different custom" },
  { s: "it started as a joke that outlived its origin", fact: "it started as a joke" },
  { s: "record-keepers needed a reliable shorthand", fact: "record-keepers needed a shorthand" },
  { s: "it was originally meant as a safety measure", fact: "it was originally a safety measure" },
  { s: "merchants needed a signal that strangers would understand", fact: "merchants needed a signal strangers would understand" },
  { s: "it began as a religious or ceremonial custom", fact: "it began as a religious custom" },
  { s: "sailors needed a reliable way to communicate across distance", fact: "sailors needed a way to communicate across distance" },
  { s: "it was first used to prevent a specific kind of fraud", fact: "it was used to prevent a kind of fraud" },
  { s: "it began as an accident that people found useful", fact: "it began as a useful accident" },
  { s: "nobles used it as a way to display status", fact: "nobles used it to display status" },
  { s: "it started out as a superstition", fact: "it started as a superstition" },
];
const SHAPE_C_VOCAB = [
  { word: "obscure", def: "unclear or hard to make out", wrongs: ["extremely popular", "financially valuable", "legally required"] },
  { word: "apparent", def: "clearly seen or understood", wrongs: ["completely hidden", "financially costly", "artificially created"] },
  { word: "residual", def: "remaining after most of something has gone", wrongs: ["entirely new", "officially banned", "widely advertised"] },
  { word: "elusive", def: "difficult to grasp or pin down", wrongs: ["easily found", "publicly documented", "financially rewarding"] },
  { word: "enduring", def: "lasting for a long time", wrongs: ["brief and temporary", "secretly maintained", "officially disputed"] },
  { word: "arbitrary", def: "based on random choice rather than reason", wrongs: ["carefully calculated", "legally mandated", "widely tested"] },
  { word: "vestigial", def: "a remnant of something that no longer serves its original purpose", wrongs: ["brand new", "highly functional", "officially certified"] },
  { word: "tenuous", def: "weak or barely holding together", wrongs: ["extremely strong", "publicly celebrated", "financially secure"] },
  { word: "incidental", def: "happening as a minor accompaniment to something else", wrongs: ["deliberately planned", "the main purpose", "strictly forbidden"] },
  { word: "nebulous", def: "vague or unclear in form", wrongs: ["precisely defined", "widely photographed", "legally binding"] },
];
const SHAPE_C_DEVELOPMENT_TEMPLATES = [
  n => `Over time, the original motive grew ${n} even as the custom itself spread.`,
  n => `The reasoning behind it slowly became ${n}, though the habit remained.`,
  n => `Few who kept it up could explain why; the original purpose had turned ${n}.`,
];
const SHAPE_C_REVEALS = [
  "What survives today, in other words, is the habit — not the reason that first produced it.",
  "Few people who follow the custom today could explain where it began.",
  "The practical need has vanished; the custom, oddly, has not.",
  "The habit outlived the very problem it was designed to solve.",
  "What began as a solution to a specific problem has become simply a tradition.",
];

function genShapeC() {
  const item = choose(SHAPE_C_ITEMS);
  const era = choose(SHAPE_C_ERAS);
  const reasonIdx = ri(0, SHAPE_C_REASONS.length - 1);
  const reason = SHAPE_C_REASONS[reasonIdx];
  const vocab = choose(SHAPE_C_VOCAB);
  const devTemplate = choose(SHAPE_C_DEVELOPMENT_TEMPLATES);
  const reveal = choose(SHAPE_C_REVEALS);

  const itemCap = cap(item);
  const s1 = `${itemCap} began, most historians agree, in ${era} — ${reason.s}.`;
  const s2 = devTemplate(vocab.word);
  const s3 = reveal;
  const text = `${s1} ${s2} ${s3}`;

  const otherReasons = shuf(SHAPE_C_REASONS.filter((_, i) => i !== reasonIdx)).slice(0, 3);

  const questions = [
    {
      q: "The passage's main point is that",
      correct: "the original reason behind many long-running customs is often forgotten even as the custom itself persists",
      wrongs: [
        "most customs disappear soon after they begin",
        "historians agree on precisely why every tradition started",
        `${itemCap} is a completely modern invention`,
      ],
      whys: ["rd-contradicts", "rd-unsupported", "rd-contradicts"],
      e: `The final two sentences make this point directly: the practical reason faded while the habit continued.`,
      t: "main-idea",
    },
    {
      q: `As used in the passage, "${vocab.word}" most nearly means`,
      correct: vocab.def,
      wrongs: vocab.wrongs,
      whys: ["rd-context", "rd-context", "rd-context"],
      e: `In context, "${vocab.word}" describes how the original motive changed over time — that's "${vocab.def}."`,
      t: "vocabulary",
    },
    {
      q: `According to the passage, ${item} began because`,
      correct: reason.fact,
      wrongs: otherReasons.map(r => r.fact),
      whys: ["rd-not-stated", "rd-not-stated", "rd-not-stated"],
      e: `The passage states directly that ${reason.s}.`,
      t: "detail",
    },
  ];
  return { text, questions };
}

const READING_SHAPES = [genShapeA, genShapeA, genShapeB, genShapeB, genShapeC];

// ── Student-produced response (SPR) math ────────────────────
// About a quarter of real math questions have no choices: the student types the
// answer. Each generator computes its answer exactly; `answers` lists the exact
// accepted values (equivalent forms such as 7/4 = 1.75 = 1.750 are accepted by
// spr.js, so each value is listed once). More than one value is only allowed
// when the question asks for "one possible value".

const SPR = require("./spr.js");

function gcdInt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
// Exact fraction n/d as answer text: "7/4", "-3/2", "5".
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcdInt(n, d) || 1;
  n /= g; d /= g;
  return d === 1 ? String(n) : n + "/" + d;
}
// Exact decimal text for a value with at most a few decimal places.
function decText(x) { return String(dec(x)); }
// "n/d = reduced" when reducing changes it, else just "n/d".
function fracStep(n, d) { const r = frac(n, d); return r === n + "/" + d ? r : n + "/" + d + " = " + r; }

function makeSpr(question, answers, explanation, topic, difficulty) {
  return { question, answers: answers.map(String), explanation, _topic: topic, _difficulty: difficulty, _spr: true };
}

const SPR_GEN = {};

SPR_GEN["linear-equations"] = [
  // ax + b = c with a fractional solution
  () => {
    const a = ri(2, 9), b = nonzero(-12, 12);
    const n = nonzero(-20, 30);
    if (n % a === 0) return null;
    const c = n + b; // a·x = n
    return makeSpr(`If  ${a}x ${signed(b)} = ${c},  what is the value of x?`, [frac(n, a)],
      `${undoConst(b)}: ${a}x = ${n}. Divide by ${a}: x = ${frac(n, a)}.`, "linear-equations", "medium");
  },
  // a(x − b) = c, whole-number solution
  () => {
    const a = ri(2, 8), b = ri(1, 9), x = ri(-5, 15);
    return makeSpr(`What value of x satisfies the equation  ${a}(x − ${b}) = ${a * (x - b)}?`, [String(x)],
      `Divide both sides by ${a}: x − ${b} = ${x - b}. Add ${b}: x = ${x}.`, "linear-equations", "easy");
  },
  // Slope through two points (may be a fraction)
  () => {
    const x1 = ri(-6, 6), y1 = ri(-9, 9), dx = ri(2, 8), dy = nonzero(-9, 9);
    if (gcdInt(dx, dy) === dx) return null; // keep it a fraction
    const x2 = x1 + dx, y2 = y1 + dy;
    return makeSpr(`What is the slope of the line that passes through the points  (${x1}, ${y1})  and  (${x2}, ${y2})?`, [frac(dy, dx)],
      `Slope = (${y2} − ${par(y1)}) / (${x2} − ${par(x1)}) = ${fracStep(dy, dx)}.`, "linear-equations", "medium");
  },
  // x-intercept of y = mx + b
  () => {
    const m = nonzero(-6, 6), b = nonzero(-12, 12);
    if (m === 1 || m === -1) return null;
    return makeSpr(`The graph of  y = ${poly([[m, "x"], [b, ""]])}  crosses the x-axis at the point (a, 0). What is the value of a?`, [frac(-b, m)],
      `At the x-axis y = 0: ${poly([[m, "a"], [b, ""]])} = 0, so ${m}a = ${-b} and a = ${frac(-b, m)}.`, "linear-equations", "hard");
  },
];

SPR_GEN.geometry = [
  () => {
    const l = ri(4, 30), w = ri(3, 25);
    return makeSpr(`A rectangle has a perimeter of ${2 * (l + w)} and a length of ${l}. What is its width?`, [String(w)],
      `Perimeter = 2(length + width): ${2 * (l + w)} = 2(${l} + w), so ${l + w} = ${l} + w and w = ${w}.`, "geometry", "easy");
  },
  () => {
    const a = ri(25, 85), b = ri(25, 85);
    if (a + b >= 170) return null;
    return makeSpr(`In triangle ABC, the measure of angle A is ${a}° and the measure of angle B is ${b}°. What is the measure, in degrees, of angle C?`,
      [String(180 - a - b)], `The angles of a triangle add up to 180°: 180 − ${a} − ${b} = ${180 - a - b}.`, "geometry", "easy");
  },
  () => {
    const [p, q, r] = choose([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
    const k = ri(1, 4);
    const a = p * k, b = q * k, c = r * k;
    return makeSpr(`A right triangle has a hypotenuse of length ${c} and one leg of length ${a}. What is the length of the other leg?`,
      [String(b)], `By the Pythagorean theorem, ${a}² + b² = ${c}², so b² = ${c * c} − ${a * a} = ${b * b} and b = ${b}.`, "geometry", "medium");
  },
  () => {
    const b1 = ri(3, 14), b2 = ri(b1 + 1, 20), h = ri(2, 12);
    const area = (b1 + b2) * h / 2;
    return makeSpr(`A trapezoid has parallel sides of lengths ${b1} and ${b2} and a height of ${h}. What is the area of the trapezoid?`,
      [decText(area)], `Area = ½(b₁ + b₂)h = ½(${b1} + ${b2})(${h}) = ${decText(area)}.`, "geometry", "medium");
  },
  () => {
    const l = ri(2, 12), w = ri(2, 10), h = ri(2, 9);
    return makeSpr(`A rectangular box is ${l} inches long, ${w} inches wide and ${h} inches tall. What is its volume, in cubic inches?`,
      [String(l * w * h)], `Volume = ℓwh = ${l} × ${w} × ${h} = ${l * w * h}.`, "geometry", "easy");
  },
  () => {
    const r = ri(2, 15);
    return makeSpr(`A circle has an area of ${r * r}π square units. What is the radius of the circle?`,
      [String(r)], `Area = πr², so r² = ${r * r} and r = ${r}.`, "geometry", "medium");
  },
  () => {
    const r = ri(2, 12);
    return makeSpr(`A circle has a circumference of ${2 * r}π. What is the diameter of the circle?`,
      [String(2 * r)], `Circumference = πd, so d = ${2 * r}.`, "geometry", "easy");
  },
];

SPR_GEN.percentages = [
  () => {
    const p = choose([5, 12, 15, 35, 45, 65, 85, 2.5, 7.5]);
    const y = choose([18, 22, 34, 42, 46, 58, 64, 72, 86, 94, 120, 140]);
    const ans = dec(p * y / 100);
    if (String(ans).length > 5) return null;
    return makeSpr(`What is ${p}% of ${y}?`, [decText(ans)], `${p}% of ${y} = ${dec(p / 100)} × ${y} = ${decText(ans)}.`, "percentages", "medium");
  },
  () => {
    const old = choose([40, 50, 60, 80, 120, 150, 160, 200, 250, 400]);
    const p = choose([5, 15, 20, 25, 30, 35, 40, 60, 75]);
    const now = old * (100 + p) / 100;
    if (!Number.isInteger(now)) return null;
    return makeSpr(`The price of a ticket rose from $${old} to $${now}. By what percent did the price increase? (Enter your answer as a number, without the % sign.)`,
      [String(p)], `Increase = ${now} − ${old} = ${now - old}. Percent = ${now - old}/${old} × 100 = ${p}.`, "percentages", "medium");
  },
  () => {
    const price = choose([24, 36, 45, 48, 64, 75, 85, 96, 120, 135]);
    const d = choose([10, 15, 20, 25, 30, 40]);
    const sale = dec(price * (100 - d) / 100);
    if (String(sale).length > 5) return null;
    return makeSpr(`A jacket that costs $${price} is on sale for ${d}% off. What is the sale price, in dollars?`, [decText(sale)],
      `The discount is ${d}% of ${price} = ${dec(price * d / 100)}, so the sale price is ${price} − ${dec(price * d / 100)} = ${decText(sale)}.`, "percentages", "medium");
  },
  () => {
    const p = choose([10, 20, 25, 40, 50, 75]);
    const whole = choose([20, 40, 60, 80, 120, 160, 200, 240]);
    const part = whole * p / 100;
    return makeSpr(`${part} is ${p}% of what number?`, [String(whole)], `${part} = ${p / 100} × n, so n = ${part} ÷ ${p / 100} = ${whole}.`, "percentages", "easy");
  },
];

SPR_GEN.functions = [
  () => {
    const a = nonzero(-3, 4), b = ri(-6, 6), c = ri(-9, 9), x = nonzero(-4, 4);
    const fx = a * x * x + b * x + c;
    return makeSpr(`The function f is defined by  f(x) = ${poly([[a, "x²"], [b, "x"], [c, ""]])}.  What is the value of  f(${x})?`, [String(fx)],
      `f(${x}) = ${chain(subst([a, b, c], x), sumOf([a * x * x, b * x, c]), fx)}.`, "functions", "medium");
  },
  () => {
    const a = ri(2, 7), b = ri(-9, 9), d = ri(2, 6), x = ri(-5, 9);
    const n = a * x + b;
    if (n % d === 0) return null;
    return makeSpr(`If  g(x) = (${poly([[a, "x"], [b, ""]])})/${d},  what is the value of  g(${x})?`, [frac(n, d)],
      `g(${x}) = (${a}·${par(x)}${b ? " " + signed(b) : ""})/${d} = ${fracStep(n, d)}.`, "functions", "medium");
  },
  () => {
    const m = nonzero(-5, 6), b = ri(-10, 10);
    const x1 = ri(1, 4), x2 = x1 + ri(1, 5);
    return makeSpr(`For the linear function h, h(${x1}) = ${m * x1 + b} and h(${x2}) = ${m * x2 + b}. What is the value of h(0)?`, [String(b)],
      `The slope is (${m * x2 + b} − ${par(m * x1 + b)})/(${x2} − ${x1}) = ${m}. Then h(0) = h(${x1}) − ${par(m)} × ${x1} = ${m * x1 + b} − ${par(m * x1)} = ${b}.`, "functions", "hard");
  },
];

SPR_GEN.quadratics = [
  () => {
    const p = ri(1, 12);
    let q = nonzero(-12, -1);
    const b = -(p + q), c = p * q;
    return makeSpr(`What is the positive solution of the equation  ${poly([[1, "x²"], [b, "x"], [c, ""]])} = 0?`, [String(p)],
      `Factor: (x − ${p})(x ${signed(-q)}) = 0, so x = ${p} or x = ${q}. The positive solution is ${p}.`, "quadratics", "medium");
  },
  () => {
    const r = ri(2, 15);
    return makeSpr(`What is one possible value of x for which  x² = ${r * r}?`, [String(r), String(-r)],
      `Both ${r} and −${r} square to ${r * r}, so either value is correct.`, "quadratics", "easy");
  },
  () => {
    const a = ri(2, 5), p = nonzero(-6, 6), q = nonzero(-6, 6);
    const b = -a * (p + q), c = a * p * q;
    return makeSpr(`What is the product of the solutions of  ${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0?`, [String(p * q)],
      `For ax² + bx + c = 0 the product of the solutions is c/a = ${c}/${a} = ${p * q}.`, "quadratics", "hard");
  },
  () => {
    const a = ri(2, 6), b = nonzero(-15, 15), c = ri(-9, 9);
    if (b % (2 * a) === 0) return null;
    return makeSpr(`The graph of  y = ${poly([[a, "x²"], [b, "x"], [c, ""]])}  is a parabola. What is the x-coordinate of its vertex?`, [frac(-b, 2 * a)],
      `The vertex is at x = −b/(2a) = ${fracStep(-b, 2 * a)}.`, "quadratics", "hard");
  },
];

SPR_GEN.systems = [
  () => {
    const x = ri(-6, 9), y = ri(-6, 9);
    const a = ri(1, 4), b = ri(1, 4), c = ri(1, 4), d = ri(1, 4);
    if (a * d + b * c === 0) return null;
    return makeSpr(`${poly([[a, "x"], [b, "y"]])} = ${a * x + b * y}\n${poly([[c, "x"], [-d, "y"]])} = ${c * x - d * y}\n\nThe solution to the system of equations above is (x, y). What is the value of x?`,
      [String(x)], `Eliminate y (multiply the first equation by ${d} and the second by ${b}, then add): ${a * d + b * c}x = ${(a * d + b * c) * x}, so x = ${x}.`, "systems", "hard");
  },
  () => {
    const x = ri(1, 15), y = ri(1, 15);
    return makeSpr(`If  x + 2y = ${x + 2 * y}  and  2x + y = ${2 * x + y},  what is the value of  x + y?`, [String(x + y)],
      `Add the equations: 3x + 3y = ${3 * (x + y)}, so x + y = ${x + y}.`, "systems", "medium");
  },
  () => {
    const pa = choose([8, 10, 12, 15]), pc = choose([4, 5, 6]);
    const na = ri(3, 30), nc = ri(3, 30);
    return makeSpr(`A theater sold ${na + nc} tickets for a total of $${pa * na + pc * nc}. Adult tickets cost $${pa} and child tickets cost $${pc}. How many adult tickets were sold?`,
      [String(na)], `Let a be adult tickets: ${pa}a + ${pc}(${na + nc} − a) = ${pa * na + pc * nc}, so ${pa - pc}a = ${(pa - pc) * na} and a = ${na}.`, "systems", "hard");
  },
];

SPR_GEN.probability = [
  () => {
    const r = ri(1, 9), g = ri(1, 9), bl = ri(1, 9), total = r + g + bl;
    const color = choose(["red", "green", "blue"]);
    const n = { red: r, green: g, blue: bl }[color];
    return makeSpr(`A bag contains ${r} red, ${g} green and ${bl} blue tiles. One tile is chosen at random. What is the probability that it is ${color}?`,
      [frac(n, total)], `There are ${n} ${color} tiles out of ${total}, so the probability is ${fracStep(n, total)}.`, "probability", "medium");
  },
  () => {
    const s = choose([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const ways = 6 - Math.abs(7 - s);
    return makeSpr(`Two fair six-sided dice are rolled. What is the probability that the sum of the numbers rolled is ${s}?`, [frac(ways, 36)],
      `${ways} of the 36 equally likely outcomes give a sum of ${s}, so the probability is ${ways}/36 = ${frac(ways, 36)}.`, "probability", "hard");
  },
  () => {
    const n = ri(2, 4);
    return makeSpr(`A fair coin is flipped ${n} times. What is the probability that it lands tails every time?`, [frac(1, Math.pow(2, n))],
      `Each flip is tails with probability 1/2, so the probability is (1/2)^${n} = ${frac(1, Math.pow(2, n))}.`, "probability", "easy");
  },
  () => {
    const total = choose([20, 25, 30, 40, 50]);
    const yes = ri(3, total - 3);
    return makeSpr(`In a survey of ${total} students, ${yes} said they walk to school. If one of these students is chosen at random, what is the probability that the student does not walk to school?`,
      [frac(total - yes, total)], `${total - yes} of the ${total} students don't walk, so the probability is ${fracStep(total - yes, total)}.`, "probability", "medium");
  },
];

SPR_GEN.exponents = [
  () => {
    const base = choose([2, 3, 5, 7]), a = ri(2, 9), b = ri(2, 9);
    return makeSpr(`If  ${base}^${a} · ${base}^${b} = ${base}^n,  what is the value of n?`, [String(a + b)],
      `Multiplying powers of the same base adds the exponents: n = ${a} + ${b} = ${a + b}.`, "exponents", "easy");
  },
  () => {
    const base = choose([2, 3, 4, 5]), k = ri(2, base === 2 ? 6 : 4), s = ri(1, 3);
    return makeSpr(`If  ${base}^(x + ${s}) = ${Math.pow(base, k + s)},  what is the value of x?`, [String(k)],
      `${Math.pow(base, k + s)} = ${base}^${k + s}, so x + ${s} = ${k + s} and x = ${k}.`, "exponents", "medium");
  },
  () => {
    const base = choose([2, 3, 4, 5, 10]), e = ri(1, base === 10 ? 2 : 3);
    const den = Math.pow(base, e);
    return makeSpr(`What is the value of  ${base}^(−${e})?`, [frac(1, den)],
      `A negative exponent means a reciprocal: ${base}^(−${e}) = 1/${base}^${e} = ${frac(1, den)}.`, "exponents", "medium");
  },
  () => {
    const a = ri(2, 9), b = ri(2, 9), c = ri(1, 8);
    return makeSpr(`For x ≠ 0, (x^${a})(x^${b}) / x^${c} = x^k. What is the value of k?`, [String(a + b - c)],
      `Add the exponents when multiplying and subtract when dividing: k = ${a} + ${b} − ${c} = ${a + b - c}.`, "exponents", "medium");
  },
];

SPR_GEN.statistics = [
  () => {
    const nums = [ri(2, 40), ri(2, 40), ri(2, 40), ri(2, 40)];
    const sum = nums.reduce((s, v) => s + v, 0);
    return makeSpr(`What is the mean of the numbers  ${nums.join(", ")}?`, [decText(sum / 4)],
      `Sum = ${sum}. Mean = ${sum} ÷ 4 = ${decText(sum / 4)}.`, "statistics", "medium");
  },
  () => {
    const m = ri(10, 30), known = [ri(5, 40), ri(5, 40), ri(5, 40), ri(5, 40)];
    const fifth = 5 * m - known.reduce((s, v) => s + v, 0);
    if (fifth < 1 || fifth > 60) return null;
    return makeSpr(`The mean of five numbers is ${m}. Four of the numbers are ${known.join(", ")}. What is the fifth number?`, [String(fifth)],
      `The five numbers add up to 5 × ${m} = ${5 * m}. The four known numbers add up to ${5 * m - fifth}, so the fifth is ${fifth}.`, "statistics", "hard");
  },
  () => {
    const nums = []; for (let i = 0; i < 6; i++) nums.push(ri(1, 50));
    const s = nums.slice().sort((a, b) => a - b);
    const med = (s[2] + s[3]) / 2;
    return makeSpr(`What is the median of the data set  ${nums.join(", ")}?`, [decText(med)],
      `In order: ${s.join(", ")}. With six values the median is the mean of the middle two: (${s[2]} + ${s[3]})/2 = ${decText(med)}.`, "statistics", "medium");
  },
  () => {
    const nums = []; for (let i = 0; i < 7; i++) nums.push(ri(-10, 60));
    const r = Math.max(...nums) - Math.min(...nums);
    return makeSpr(`What is the range of the data set  ${nums.join(", ")}?`, [String(r)],
      `Range = greatest − least = ${Math.max(...nums)} − (${Math.min(...nums)}) = ${r}.`, "statistics", "easy");
  },
];

SPR_GEN.algebra = [
  () => {
    const a = nonzero(-9, 9), b = nonzero(-9, 9);
    return makeSpr(`The expression  (x ${signed(a)})(x ${signed(b)})  is equivalent to  x² + kx ${signed(a * b)},  where k is a constant. What is the value of k?`, [String(a + b)],
      `Expanding gives x² + (${a} ${signed(b)})x ${signed(a * b)}, so k = ${a + b}.`, "algebra", "medium");
  },
  () => {
    const p = ri(2, 6), q = nonzero(-9, 9), r = ri(1, 5);
    const A = p * 2 - r, B = p * q;
    return makeSpr(`The expression  ${p}(2x ${signed(q)}) − ${coef(r, "x")}  can be written as  ax + b,  where a and b are constants. What is the value of a + b?`, [String(A + B)],
      `${p}(2x ${signed(q)}) − ${coef(r, "x")} = ${poly([[2 * p, "x"], [B, ""]])} − ${coef(r, "x")} = ${poly([[A, "x"], [B, ""]])}, so a + b = ${A} ${signed(B)} = ${A + B}.`, "algebra", "medium");
  },
  () => {
    const a = nonzero(-6, 8), b = nonzero(-6, 8), m = ri(2, 6), n = ri(2, 6);
    return makeSpr(`What is the value of  ${m}a − ${n}b  when a = ${a} and b = ${b}?`, [String(m * a - n * b)],
      `${m}(${a}) − ${n}(${b}) = ${m * a} − ${par(n * b)} = ${m * a - n * b}.`, "algebra", "easy");
  },
];

SPR_GEN.ratios = [
  () => {
    const r = ri(1, 7), s = ri(1, 7), k = ri(2, 12);
    if (r === s || gcdInt(r, s) !== 1) return null;
    return makeSpr(`The ratio of cats to dogs at a shelter is ${r} to ${s}. There are ${(r + s) * k} cats and dogs in all. How many dogs are at the shelter?`, [String(s * k)],
      `There are ${r + s} parts, so each part is ${(r + s) * k} ÷ ${r + s} = ${k}. Dogs = ${s} × ${k} = ${s * k}.`, "ratios", "easy");
  },
  () => {
    const miles = choose([45, 75, 105, 130, 162, 195, 210, 243]), hours = choose([2, 4, 5, 8]);
    const rate = dec(miles / hours);
    if (String(rate).length > 5) return null;
    return makeSpr(`A car travels ${miles} miles in ${hours} hours at a constant speed. What is its speed, in miles per hour?`, [decText(rate)],
      `Speed = distance ÷ time = ${miles} ÷ ${hours} = ${decText(rate)}.`, "ratios", "medium");
  },
  () => {
    const a = ri(2, 9), b = ri(2, 12), c = ri(2, 9);
    if (a === c) return null;
    return makeSpr(`If  x/${b} = ${a}/${c},  what is the value of x?`, [frac(a * b, c)],
      `Multiply both sides by ${b}: x = ${a}·${b}/${c} = ${frac(a * b, c)}.`, "ratios", "medium");
  },
  () => {
    const scale = choose([10, 20, 25, 40, 50]), inches = choose([1.5, 2.5, 3.5, 4.5, 2.25, 0.75, 3, 6]);
    return makeSpr(`On a map, 1 inch represents ${scale} miles. Two towns are ${inches} inches apart on the map. How many miles apart are the towns?`,
      [decText(scale * inches)], `${inches} × ${scale} = ${decText(scale * inches)} miles.`, "ratios", "medium");
  },
];

SPR_GEN.arithmetic = [
  () => {
    const a = ri(2, 12), b = ri(2, 9), c = ri(2, 9), d = ri(1, 20);
    return makeSpr(`What is the value of  ${a} + ${b} × ${c} − ${d}?`, [String(a + b * c - d)],
      `Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} − ${d} = ${a + b * c - d}.`, "arithmetic", "easy");
  },
  () => {
    const a = ri(1, 5), b = ri(a + 1, 9), c = ri(1, 5), d = ri(c + 1, 9);
    if (gcdInt(a, b) !== 1 || gcdInt(c, d) !== 1) return null;
    const n = a * d + c * b, m = b * d;
    return makeSpr(`What is the value of  ${a}/${b} + ${c}/${d}?`, [frac(n, m)],
      `Common denominator ${m}: ${a * d}/${m} + ${c * b}/${m} = ${fracStep(n, m)}.`, "arithmetic", "medium");
  },
  () => {
    const x = choose([1.2, 2.5, 0.75, 3.4, 4.25, 0.6, 1.8]), n = ri(2, 12);
    return makeSpr(`What is the value of  ${x} × ${n}?`, [decText(x * n)], `${x} × ${n} = ${decText(x * n)}.`, "arithmetic", "easy");
  },
];

SPR_GEN.numbers = [
  () => {
    const g = ri(2, 15), m = ri(2, 9), n = ri(2, 9);
    if (m === n || gcdInt(m, n) !== 1) return null;
    return makeSpr(`What is the greatest common factor of ${g * m} and ${g * n}?`, [String(g)],
      `${g * m} = ${g} × ${m} and ${g * n} = ${g} × ${n}; ${m} and ${n} share no factor, so the GCF is ${g}.`, "numbers", "easy");
  },
  () => {
    const a = choose([4, 6, 8, 9, 10, 12, 14, 15, 18]), b = choose([6, 8, 10, 12, 15, 16, 20, 21]);
    if (a === b) return null;
    const l = a * b / gcdInt(a, b);
    return makeSpr(`What is the least positive integer that is divisible by both ${a} and ${b}?`, [String(l)],
      `The least common multiple of ${a} and ${b} is ${a} × ${b} ÷ ${gcdInt(a, b)} = ${l}.`, "numbers", "medium");
  },
  () => {
    const d = ri(3, 12), q = ri(3, 20), r = ri(1, d - 1);
    return makeSpr(`What is the remainder when ${d * q + r} is divided by ${d}?`, [String(r)],
      `${d} × ${q} = ${d * q}, and ${d * q + r} − ${d * q} = ${r}.`, "numbers", "easy");
  },
];

// Hint code per typed-answer generator, in the order of SPR_GEN[topic].
const SPR_HINTS = {
  "linear-equations": ["lin-undo", "lin-paren", "slope", "xint"],
  "geometry": ["rect-perim", "tri-angles", "pyth", "trap", "box", "circle-area", "circle-circ"],
  "percentages": ["pct-of", "pct-change", "pct-discount", "pct-whole"],
  "functions": ["fn-eval", "fn-eval", "fn-linear"],
  "quadratics": ["quad-factor", "quad-sqrt", "quad-sum", "quad-vertex"],
  "systems": ["sys", "sys-combo", "sys-words"],
  "probability": ["prob", "prob-dice", "prob-indep", "prob-not"],
  "exponents": ["exp-mult", "exp-solve", "exp-neg", "exp-rules"],
  "statistics": ["stat-mean", "stat-mean-missing", "stat-median-even", "stat-range"],
  "algebra": ["alg-foil", "alg-dist", "alg-sub"],
  "ratios": ["ratio-parts", "rate-speed", "proportion", "scale"],
  "arithmetic": ["arith-order", "frac-add", "dec-mult"],
  "numbers": ["num-gcf", "num-lcm", "num-rem"],
};
for (const [topic, gens] of Object.entries(SPR_GEN)) {
  gens.forEach((orig, i) => {
    const h = (SPR_HINTS[topic] || [])[i];
    if (h) gens[i] = () => { const q = orig(); if (q) q._hint = h; return q; };
  });
}

const SPR_TARGETS = {
  "linear-equations": 260, "geometry": 240, "percentages": 200, "functions": 220, "quadratics": 200,
  "systems": 200, "probability": 180, "exponents": 200, "statistics": 220, "algebra": 220,
  "ratios": 200, "arithmetic": 160, "numbers": 160,
};

// ── Expression of Ideas: transitions and rhetorical synthesis (digital-style) ──

const TRANSITION_WORDS = {
  contrast: ["However", "Nevertheless", "Even so", "Still", "In contrast"],
  cause: ["Therefore", "As a result", "Consequently", "For this reason", "Thus"],
  example: ["For example", "For instance"],
  sequence: ["Afterward", "Later", "Next", "Then", "Subsequently"],
  similarity: ["Similarly", "Likewise"],
  addition: ["Moreover", "In addition", "Furthermore"],
};
// Relationships that can't also fit the blank, by the relationship that does.
const TRANSITION_DISTRACTORS = {
  contrast: ["cause", "example", "similarity", "addition"],
  cause: ["contrast", "example", "similarity"],
  example: ["contrast", "sequence", "similarity"],
  sequence: ["contrast", "example", "similarity"],
};
const TRANSITION_EXPLAIN = {
  contrast: "The last sentence contradicts what the text leads the reader to expect",
  cause: "The last sentence describes a result of what came before",
  example: "The last sentence gives a specific example of the general claim before it",
  sequence: "The last sentence describes the next step in a process that happens in order",
};
const TRANSITION_TEXTS = {
  contrast: [
    (n, x) => `${n}'s team expected the ${x.project} to take at least a week. They planned every step carefully. ______, the work was finished in just two days.`,
    (n, x) => `Early reviews of the ${x.work} were harsh, and several critics predicted it would close quickly. ______, audiences filled the theater every night for months.`,
    (n, x) => `${x.place} is usually crowded on weekend afternoons. ${n} had planned for long lines. ______, the place was almost empty when ${n} arrived.`,
    (n, x) => `Most ${x.group} in the study preferred working in teams. ______, ${n} did the best work when working alone.`,
    (n, x) => `The forecast called for heavy rain all weekend. ______, the sun stayed out for the entire ${x.event}.`,
    (n, x) => `${n} had never built a ${x.thing} before and expected to struggle. ______, the first one worked on the first try.`,
    (n, x) => `Scientists long assumed that the ${x.animal} hunted only at night. ______, new camera footage shows it hunting at midday.`,
  ],
  cause: [
    (n, x) => `Heavy rain flooded the main road into town overnight. ______, the morning buses arrived almost an hour late.`,
    (n, x) => `${n} practiced the ${x.piece} every evening for a month. ______, ${n} played it without a single mistake at the recital.`,
    (n, x) => `The city added bike lanes along its busiest streets. ______, the number of people cycling to work doubled within a year.`,
    (n, x) => `The ${x.group} at the center lost power for most of the afternoon. ______, they had to postpone the ${x.event}.`,
    (n, x) => `${x.place} cut its opening hours to save money. ______, fewer students could use it after school.`,
    (n, x) => `The ${x.animal} population grew quickly once its main predator disappeared. ______, the plants it feeds on began to vanish.`,
    (n, x) => `${n} forgot to save the latest changes before the computer shut down. ______, the whole ${x.project} had to be rewritten.`,
  ],
  example: [
    (n, x) => `Many animals have adapted to survive in extreme heat. ______, the fennec fox releases heat through its very large ears.`,
    (n, x) => `Some everyday inventions began as accidents. ______, the first sticky notes were made with a glue that was supposed to be much stronger.`,
    (n, x) => `The ${x.group} found several ways to reduce waste at school. ______, they replaced paper handouts with a shared online folder.`,
    (n, x) => `Plants can respond to their surroundings in surprising ways. ______, a sunflower's young head turns to follow the sun across the sky.`,
    (n, x) => `${n}'s club raises money in creative ways. ______, last spring it sold ${x.thing}s that members had built themselves.`,
    (n, x) => `Some materials become stronger when combined. ______, concrete reinforced with steel bars can carry much heavier loads.`,
  ],
  sequence: [
    (n, x) => `${n} began the ${x.project} by sketching a design on paper. ______, ${n} built a small model out of cardboard.`,
    (n, x) => `First, the ${x.group} measured the length of the garden beds. ______, they ordered enough soil to fill them.`,
    (n, x) => `The chef chops the vegetables before the dinner rush begins. ______, the chef prepares the sauces for the evening.`,
    (n, x) => `${n} wrote a first draft of the ${x.work} in a single weekend. ______, ${n} spent two weeks revising it.`,
    (n, x) => `The volunteers cleared the trail of fallen branches in the morning. ______, they painted new markers on the trees.`,
    (n, x) => `The team tested the ${x.thing} in the lab. ______, they tried it outdoors in real weather.`,
  ],
};
const TRANSITION_SLOTS = {
  project: ["science project", "website", "mural", "garden shed", "robot", "history exhibit", "short film", "survey report"],
  work: ["play", "novel", "musical", "documentary", "comedy", "opera"],
  place: ["The city museum", "The public pool", "The farmers' market", "The science center", "The skate park", "The library"],
  group: ["students", "volunteers", "engineers", "researchers", "club members", "interns"],
  event: ["festival", "tournament", "parade", "science fair", "concert", "field day"],
  thing: ["birdhouse", "kite", "model rocket", "bookshelf", "solar oven", "weather station"],
  animal: ["desert lizard", "snowy owl", "river otter", "bush cricket", "gray fox", "barn owl"],
  piece: ["sonata", "piano piece", "violin solo", "song", "guitar part", "duet"],
};

function genTransition() {
  const rel = choose(Object.keys(TRANSITION_TEXTS));
  const tpl = choose(TRANSITION_TEXTS[rel]);
  const name = choose(NAMES);
  const slots = {};
  for (const [k, list] of Object.entries(TRANSITION_SLOTS)) slots[k] = choose(list);
  const passage = tpl(name, slots);
  const correct = choose(TRANSITION_WORDS[rel]);
  const wrongRels = shuf(TRANSITION_DISTRACTORS[rel]).slice(0, 3);
  const wrongs = wrongRels.map(r => why(choose(TRANSITION_WORDS[r]), "tr-" + r));
  const q = makeQ("Which choice completes the text with the most logical transition?", correct, wrongs,
    `${TRANSITION_EXPLAIN[rel]}, so "${correct}" is the logical transition. The other choices signal a different relationship.`, "transitions");
  q.passage = passage;
  q._difficulty = rel === "example" ? "medium" : rel === "sequence" ? "easy" : "medium";
  q._hint = "transition";
  return q;
}

// Rhetorical synthesis: notes about two (fictional) places, and a goal.
function aOrAn(word) { return /^[aeiou]/i.test(word) ? "an" : "a"; }
const SYNTH_KINDS = [
  { type: "bridge", plural: "bridges", verb: "completed" }, { type: "lighthouse", plural: "lighthouses", verb: "built" },
  { type: "observatory", plural: "observatories", verb: "opened" }, { type: "library", plural: "libraries", verb: "opened" },
  { type: "museum", plural: "museums", verb: "opened" }, { type: "dam", plural: "dams", verb: "completed" },
  { type: "botanical garden", plural: "botanical gardens", verb: "founded" }, { type: "railway station", plural: "railway stations", verb: "built" },
];
const SYNTH_NAMES = ["Harlow", "Vinter", "Aldine", "Corwen", "Maple Hollow", "Redfern", "Ostrander", "Belmont", "Kestrel", "Ashby",
  "Larkspur", "Whitcombe", "Tamsin", "Greywater", "Penhallow", "Quillon", "Rosslyn", "Stanmore", "Thornbury", "Wexley"];
const SYNTH_PLACES = ["Ohio", "Oregon", "Maine", "Texas", "Vermont", "Arizona", "Michigan", "Georgia", "Montana", "Iowa", "Utah", "Nevada"];
const SYNTH_FEATURES = {
  bridge: ["made mostly of steel", "designed by the same engineering firm", "painted bright red"],
  lighthouse: ["over 100 feet tall", "powered by solar panels today", "open to visitors in summer"],
  observatory: ["built on a mountaintop", "used by university astronomers", "open to the public on clear nights"],
  library: ["free to the public", "designed by the same architect", "home to a rare map collection"],
  museum: ["free on Sundays", "devoted to local history", "housed in a former factory"],
  dam: ["built to control flooding", "used to generate electricity", "made of concrete"],
  "botanical garden": ["home to rare orchids", "run by volunteers", "open all year"],
  "railway station": ["still in use today", "built of red brick", "listed as a historic landmark"],
};

function genSynthesis() {
  const kind = choose(SYNTH_KINDS);
  const n1 = choose(SYNTH_NAMES);
  const n2 = choose(SYNTH_NAMES.filter(n => n !== n1));
  const p1 = choose(SYNTH_PLACES);
  const p2 = choose(SYNTH_PLACES.filter(p => p !== p1));
  const y1 = ri(1850, 1960);
  const y2 = y1 + ri(8, 60);
  const feat = choose(SYNTH_FEATURES[kind.type]);
  const name1 = `the ${n1} ${kind.type.split(" ").map(cap).join(" ")}`;
  const name2 = `the ${n2} ${kind.type.split(" ").map(cap).join(" ")}`;
  const notes = [
    `${cap(name1)} is ${aOrAn(kind.type)} ${kind.type} in ${p1}.`,
    `It was ${kind.verb} in ${y1}.`,
    `${cap(name2)} is ${aOrAn(kind.type)} ${kind.type} in ${p2}.`,
    `It was ${kind.verb} in ${y2}.`,
    `Both ${kind.plural} are ${feat}.`,
  ];
  const sentences = {
    difference: `${cap(name1)} was ${kind.verb} in ${y1}, ${y2 - y1} years before ${name2}.`,
    similarity: `${cap(name1)} and ${name2} are both ${feat}.`,
    location: `${cap(name2)} is located in ${p2}.`,
    introduce: `${cap(name1)}, ${aOrAn(kind.type)} ${kind.type} in ${p1}, was ${kind.verb} in ${y1}.`,
  };
  const goals = {
    difference: { text: `emphasize how much older ${name1} is than ${name2}`, diff: "medium" },
    similarity: { text: `emphasize a similarity between the two ${kind.plural}`, diff: "medium" },
    location: { text: `specify where ${name2} is located`, diff: "easy" },
    introduce: { text: `introduce ${name1} to an audience unfamiliar with it`, diff: "hard" },
  };
  const goal = choose(Object.keys(goals));
  const q = makeQ(`The student wants to ${goals[goal].text}. Which choice most effectively uses relevant information from the notes to accomplish this goal?`,
    sentences[goal], Object.keys(sentences).filter(k => k !== goal).map(k => why(sentences[k], "syn-" + k)),
    `Only this choice does what the goal asks: ${goal === "difference" ? "it gives both dates as a comparison of age" : goal === "similarity" ? "it presents a feature the two share" : goal === "location" ? "it states where " + name2 + " is" : "it identifies what " + name1 + " is, where it is and when it was " + kind.verb}. The other choices are accurate but serve a different purpose.`,
    "synthesis");
  q.passage = "While researching a topic, a student has taken the following notes:\n• " + notes.join("\n• ");
  q._difficulty = goals[goal].diff;
  q._hint = "synthesis";
  return q;
}

const EOI_TARGETS = { transitions: 1500, synthesis: 1500 };

// ── Harder questions (Phase 3) ──────────────────────────────
// Some topics had no hard questions at all, so a "Hard" set or the harder
// Module 2 of a full test fell back to easier ones. These generators add
// genuinely harder questions, appended after everything else in their section
// (own seeded streams, see APPENDIX_SEEDS) so no existing position moves.
// Every answer is computed; every rationale code names the exact slip that
// produced its choice.

function piStr(c) { return c === 1 ? "π" : c + "π"; }
function hardQ(q, hint) { if (q) { q._difficulty = "hard"; if (hint) q._hint = hint; } return q; }

const HARD_MATH = {
  geometry: [
    // Similar figures: areas scale by the square of the length ratio.
    () => {
      const k = choose([2, 3, 4]), a = ri(2, 9), area = ri(3, 15);
      const big = area * k * k;
      const shape = choose(["triangles", "rectangles", "pentagons"]);
      return hardQ(makeQ(
        `Two similar ${shape} have corresponding sides of lengths ${a} and ${a * k}. The area of the smaller one is ${area} square units. What is the area of the larger one, in square units?`,
        big, [why(area * k, "sim-linear"), why(area * k * k * k, "sim-cube"), area + a * k - a],
        `The scale factor is ${a * k}/${a} = ${k}, so areas scale by ${k}² = ${k * k}: ${area} × ${k * k} = ${big}.`, "geometry"), "geo-similar");
    },
    // Arc length from a central angle.
    () => {
      const r = ri(2, 12), angle = choose([30, 45, 60, 90, 120, 135, 150, 240, 270]);
      if ((angle * r) % 180 !== 0) return null;
      const arc = angle * r / 180;
      const sector = (angle * r * r) % 360 === 0 ? angle * r * r / 360 : null;
      return hardQ(makeQ(
        `A circle has a radius of ${r}. What is the length of the arc intercepted by a central angle of ${angle}°, in terms of π?`,
        piStr(arc), [sector !== null ? why(piStr(sector), "arc-sector") : null, why(piStr(2 * r), "arc-whole"), piStr(arc * 2), piStr(arc + 1), piStr(arc + 2), piStr(arc * 3)].filter(Boolean),
        `The arc is ${angle}/360 of the circumference. The circumference is 2π(${r}) = ${piStr(2 * r)}, so the arc length is ${angle}/360 × ${piStr(2 * r)} = ${piStr(arc)}.`, "geometry"), "geo-arc");
    },
    // Distance between two points.
    () => {
      const [p, q, h] = choose([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20]]);
      const flip = rand() < 0.5;
      const dx = flip ? q : p, dy = flip ? p : q;
      const x1 = ri(-6, 6), y1 = ri(-6, 6);
      const x2 = x1 + choose([1, -1]) * dx, y2 = y1 + choose([1, -1]) * dy;
      return hardQ(makeQ(
        `In the xy-plane, what is the distance between the points (${x1}, ${y1}) and (${x2}, ${y2})?`,
        h, [why(dx + dy, "pyth-nosq"), why(h * h, "pyth-nosqrt"), Math.abs(dx - dy)],
        `The horizontal change is ${dx} and the vertical change is ${dy}. Distance = √(${dx}² + ${dy}²) = √${h * h} = ${h}.`, "geometry"), "geo-dist");
    },
    // Volume of a cylinder.
    () => {
      const r = ri(2, 6), h = ri(2, 12);
      const v = r * r * h;
      return hardQ(makeQ(
        `A cylinder has a radius of ${r} centimeters and a height of ${h} centimeters. What is its volume, in cubic centimeters, in terms of π?`,
        piStr(v), [why(piStr(2 * r * h), "cyl-lateral"), v % 3 === 0 ? why(piStr(v / 3), "cyl-cone") : null, why(piStr(r * h), "cyl-nosq"), piStr(2 * v)].filter(Boolean),
        `Volume = πr²h = π × ${r}² × ${h} = ${piStr(v)}.`, "geometry"), "geo-cyl");
    },
    // Interior angle of a regular polygon.
    () => {
      const [n, name] = choose([[5, "pentagon"], [6, "hexagon"], [8, "octagon"], [9, "nonagon"], [10, "decagon"], [12, "dodecagon"]]);
      const sum = (n - 2) * 180, each = sum / n;
      return hardQ(makeQ(
        `What is the measure of each interior angle of a regular ${name} (a polygon with ${n} equal sides and ${n} equal angles)?`,
        each + "°", [why(360 / n + "°", "poly-exterior"), why(sum + "°", "poly-sum"), (180 - 360 / n + 10) + "°"],
        `The interior angles of an n-sided polygon add up to (n − 2) × 180°, here (${n} − 2) × 180° = ${sum}°. Each of the ${n} equal angles is ${sum}° ÷ ${n} = ${each}°.`, "geometry"), "geo-polygon");
    },
  ],
  arithmetic: [
    // Dividing fractions.
    () => {
      const b = ri(2, 9), a = ri(1, b - 1), d = ri(2, 9), c = ri(1, d - 1);
      if (gcdInt(a, b) !== 1 || gcdInt(c, d) !== 1 || a * d === b * c) return null;
      return hardQ(makeQ(
        `What is the value of  ${a}/${b} ÷ ${c}/${d}?`,
        frac(a * d, b * c), [why(frac(a * c, b * d), "frac-no-flip"), why(frac(b * c, a * d), "frac-flip-first"), frac(a + c, b + d)],
        `Dividing by ${c}/${d} is the same as multiplying by ${d}/${c}: ${a}/${b} × ${d}/${c} = ${fracStep(a * d, b * c)}.`, "arithmetic"), "arith-frac");
    },
    // A negative sign before a power, then parentheses.
    () => {
      const a = ri(2, 6), b = ri(2, 5), c = ri(1, 6), d = ri(c + 1, 12);
      const ans = -a * a + b * (c - d);
      return hardQ(makeQ(
        `What is the value of  −${a}² + ${b} × (${c} − ${d})?`,
        ans, [why(a * a + b * (c - d), "negsq"), why((-a * a + b) * (c - d), "pemdas-add-first"), why(-a * a + b * c - d, "pemdas-parens")],
        `The exponent applies only to ${a}: −${a}² = −${a * a}. Inside the parentheses, ${c} − ${d} = ${c - d}, and ${b} × ${par(c - d)} = ${b * (c - d)}. So −${a * a} − ${Math.abs(b * (c - d))} = ${ans}.`, "arithmetic"), "arith-negsq");
    },
    // Division and multiplication left to right before subtraction.
    () => {
      const c = ri(2, 6), d = ri(2, 6), b = c * ri(2, 9), a = ri(10, 60);
      const ans = a - b / c * d;
      const wrongs = [why((a - b) / c * d, (a - b) % c === 0 ? "pemdas-sub-first" : null)];
      if (b % (c * d) === 0) wrongs.push(why(a - b / (c * d), "div-mult-order"));
      wrongs.push(ans + d, a + b / c * d);
      return hardQ(makeQ(
        `What is the value of  ${a} − ${b} ÷ ${c} × ${d}?`,
        ans, wrongs.filter(w => Number.isInteger(wv(w))),
        `Division and multiplication come before subtraction, and they are done left to right: ${b} ÷ ${c} = ${b / c}, then ${b / c} × ${d} = ${b / c * d}. Finally ${a} − ${b / c * d} = ${ans}.`, "arithmetic"), "arith-order");
    },
  ],
  numbers: [
    // Least common multiple of numbers that share a factor, in context.
    () => {
      const g = ri(2, 6), m = ri(2, 7), n = ri(2, 7);
      if (m === n || gcdInt(m, n) !== 1) return null;
      const a = g * m, b = g * n, l = g * m * n;
      const ctx = choose([
        [`One bus leaves the station every ${a} minutes and another leaves every ${b} minutes. Both leave at 8:00 a.m. How many minutes later will they next leave at the same time?`, "minutes"],
        [`One light blinks every ${a} seconds and another blinks every ${b} seconds. They blink together now. After how many seconds will they next blink together?`, "seconds"],
        [`Hot dogs come in packs of ${a} and buns come in packs of ${b}. What is the smallest number of hot dogs that can be bought so that there is exactly one bun for each hot dog, with none left over?`, null],
      ]);
      return hardQ(makeQ(ctx[0], l, [why(a * b, "lcm-product"), why(g, "lcm-gcf"), why(a + b, "lcm-add")],
        `This asks for the least common multiple. ${a} = ${g} × ${m} and ${b} = ${g} × ${n}, so the LCM is ${g} × ${m} × ${n} = ${l}.`, "numbers"), "num-lcm");
    },
    // Units digit of a large power.
    () => {
      const base = choose([2, 3, 7, 8]), e = ri(21, 99);
      const cycle = [1, 2, 3, 4].map(k => Math.pow(base, k) % 10);
      const r = e % 4;
      const ans = cycle[(r + 3) % 4];
      return hardQ(makeQ(
        `What is the units digit of ${base}^${e}?`,
        ans, cycle.filter(x => x !== ans).map(x => why(x, "cycle-other")),
        `The units digits of ${base}^1, ${base}^2, ${base}^3, ${base}^4 are ${cycle.join(", ")}, and then the pattern repeats every 4 powers. ${e} = 4 × ${Math.floor(e / 4)} + ${r}, so ${base}^${e} ends like ${base}^${r || 4}: its units digit is ${ans}.`, "numbers"), "num-units");
    },
    // How many multiples in a range.
    () => {
      const k = ri(3, 12), i = ri(2, 15), j = i + ri(5, 30);
      const lo = k * i, hi = k * j, ans = j - i + 1;
      return hardQ(makeQ(
        `How many integers from ${lo} to ${hi}, inclusive, are multiples of ${k}?`,
        ans, [why(j - i, "count-off-one"), why(j, "count-from-one"), ans + 1],
        `The multiples of ${k} in that range are ${k} × ${i} = ${lo} through ${k} × ${j} = ${hi}, which is ${j} − ${i} + 1 = ${ans} numbers.`, "numbers"), "num-count");
    },
    // Remainders of an expression.
    () => {
      const d = ri(5, 11), r = ri(1, d - 1), a = ri(2, 5), b = ri(1, 9);
      const ans = (a * r + b) % d;
      return hardQ(makeQ(
        `When the positive integer n is divided by ${d}, the remainder is ${r}. What is the remainder when ${a}n + ${b} is divided by ${d}?`,
        ans, [why(a * r + b, a * r + b >= d ? "rem-not-reduced" : null), why(r, "rem-same"), why((a * r) % d, "rem-no-add")],
        `Write n = ${d}q + ${r}. Then ${a}n + ${b} = ${d}(${a}q) + ${a * r + b}. ${a * r + b} divided by ${d} leaves a remainder of ${ans}, so that is the remainder.`, "numbers"), "num-rem");
    },
  ],
  exponents: [
    // Solving with a common base.
    () => {
      const base = choose([2, 3]), m = choose([2, 3]), p = ri(1, 9), q = ri(1, 6);
      if ((p + m * q) % (m - 1) !== 0) return null;
      const x = (p + m * q) / (m - 1);
      const big = Math.pow(base, m);
      const slip = (p + q) % (m - 1) === 0 ? (p + q) / (m - 1) : null;
      return hardQ(makeQ(
        `If  ${base}^(x + ${p}) = ${big}^(x − ${q}),  what is the value of x?`,
        x, [slip !== null ? why(slip, "exp-pow-dist") : null, x + 1, x - 1, -x].filter(w => w !== null),
        `Write ${big} as ${base}^${m}: ${big}^(x − ${q}) = ${base}^(${m}x − ${m * q}). The bases match, so x + ${p} = ${m}x − ${m * q}. Then ${p + m * q} = ${m === 2 ? "x" : (m - 1) + "x"}, so x = ${x}.`, "exponents"), "exp-solve");
    },
    // Power of a product, times another power.
    () => {
      const a = choose([2, 3, 5]), n = choose([2, 3]), m = ri(2, 4), k = ri(1, 5);
      if (a === 5 && n === 3) return null;
      const mono = (c, e) => c + "x^" + e;
      return hardQ(makeQ(
        `Which expression is equivalent to  (${a}x^${m})^${n} · x^${k}?`,
        mono(Math.pow(a, n), m * n + k),
        [why(mono(a, m * n + k), "exp-coef-nosq"), why(mono(Math.pow(a, n), m + n + k), "exp-pow-add"), why(mono(a * n, m * n + k), "exp-pow-coef"), mono(Math.pow(a, n), m * n * k)],
        `Raise each factor to the power ${n}: (${a}x^${m})^${n} = ${a}^${n} · x^(${m}·${n}) = ${mono(Math.pow(a, n), m * n)}. Then multiply by x^${k} by adding exponents: ${mono(Math.pow(a, n), m * n + k)}.`, "exponents"), "exp-pow");
    },
    // Fractional exponents.
    () => {
      const [q, p] = choose([[2, 3], [3, 2], [4, 3], [3, 4], [2, 5]]);
      const r = q === 2 ? ri(2, 6) : q === 3 ? ri(2, 4) : ri(2, 3);
      const b = Math.pow(r, q), ans = Math.pow(r, p);
      if (ans > 1000) return null;
      return hardQ(makeQ(
        `What is the value of  ${b}^(${p}/${q})?`,
        ans, [(b * p) % q === 0 ? why(b * p / q, "exp-frac-mult") : null, why(r, "exp-frac-root"), ans * r].filter(w => w !== null),
        `${b}^(${p}/${q}) means the ${q === 2 ? "square" : q === 3 ? "cube" : "fourth"} root of ${b}, raised to the power ${p}. The root is ${r}, and ${r}^${p} = ${ans}.`, "exponents"), "exp-frac");
    },
    // Scientific notation.
    () => {
      const a = ri(2, 9), b = ri(2, 9), m = ri(3, 6), n = ri(2, 5);
      if (a * b < 10) return null;
      const c = dec(a * b / 10);
      return hardQ(makeQ(
        `What is the product  (${a} × 10^${m})(${b} × 10^${n})  written in scientific notation?`,
        `${c} × 10^${m + n + 1}`,
        [why(`${c} × 10^${m + n}`, "sci-norm"), why(`${a + b} × 10^${m + n}`, "sci-add-coef"), why(`${c} × 10^${m * n + 1}`, "sci-mult-exp")],
        `Multiply the decimal parts and add the exponents: ${a} × ${b} = ${a * b} and 10^${m} × 10^${n} = 10^${m + n}. So the product is ${a * b} × 10^${m + n} = ${c} × 10^${m + n + 1}.`, "exponents"), "exp-sci");
    },
  ],
  probability: [
    // Two draws without replacement.
    () => {
      const r = ri(3, 8), bl = ri(2, 8), n = r + bl;
      const ans = frac(r * (r - 1), n * (n - 1));
      const add = r * (n - 1) + (r - 1) * n < n * (n - 1) ? frac(r * (n - 1) + (r - 1) * n, n * (n - 1)) : null;
      return hardQ(makeQ(
        `A bag contains ${r} red marbles and ${bl} blue marbles. Two marbles are drawn at random, one after the other, without replacement. What is the probability that both marbles are red?`,
        ans, [why(frac(r * r, n * n), "prob-replace"), why(frac(r, n), "prob-first-only"), add !== null ? why(add, "prob-add") : null, frac(r - 1, n - 1)].filter(w => w !== null),
        `First draw: ${r}/${n}. After one red marble is gone, the second draw is ${r - 1}/${n - 1}. Multiply: ${r}/${n} × ${r - 1}/${n - 1} = ${fracStep(r * (r - 1), n * (n - 1))}.`, "probability"), "prob-noreplace");
    },
    // At least one success.
    () => {
      if (rand() < 0.5) {
        const k = choose([3, 4]), all = Math.pow(2, k);
        return hardQ(makeQ(
          `A fair coin is flipped ${k} times. What is the probability of getting at least one head?`,
          frac(all - 1, all), [why(frac(1, all), "prob-exactly-none"), why("1/2", "prob-one-flip"), why(frac(k, all), "prob-exactly-one")],
          `The only way to get no heads is all tails, with probability (1/2)^${k} = 1/${all}. So P(at least one head) = 1 − 1/${all} = ${all - 1}/${all}.`, "probability"), "prob-complement");
      }
      return hardQ(makeQ(
        `A fair six-sided die is rolled twice. What is the probability that at least one of the rolls is a 6?`,
        "11/36", [why("25/36", "prob-exactly-none"), why("1/3", "prob-add"), why("1/36", "prob-both")],
        `P(no 6 on a roll) = 5/6, so P(no 6 on either roll) = 5/6 × 5/6 = 25/36. P(at least one 6) = 1 − 25/36 = 11/36.`, "probability"), "prob-complement");
    },
    // Conditional probability from survey counts.
    () => {
      const a = ri(4, 20), b = ri(4, 20), c = ri(4, 20), d = ri(4, 20);
      const g8 = a + b, N = a + b + c + d, club = a + c;
      const act = choose(["in a club", "in the band", "on a sports team", "on the robotics team"]);
      return hardQ(makeQ(
        `In a survey of ${N} students, ${g8} are in grade 8 and the rest are in grade 9. Of the grade 8 students, ${a} are ${act}. Of the grade 9 students, ${c} are ${act}. One student who is ${act} is chosen at random. What is the probability that this student is in grade 8?`,
        frac(a, club), [why(frac(a, N), "prob-joint"), why(frac(a, g8), "prob-cond-group"), why(frac(g8, N), "prob-ignore-cond")],
        `The student is chosen from the ${a} + ${c} = ${club} students ${act}. ${a} of them are in grade 8, so the probability is ${fracStep(a, club)}.`, "probability"), "prob-cond");
    },
    // Two independent events.
    () => {
      const k = choose([4, 5, 8]), m = ri(1, k - 1), t = ri(2, 5);
      const ans = frac(m * t, k * 6);
      const add = m * 6 + t * k < k * 6 ? frac(m * 6 + t * k, k * 6) : null;
      return hardQ(makeQ(
        `A spinner has ${k} equal sections, ${m} of which ${m === 1 ? "is" : "are"} red. The spinner is spun once and a fair six-sided die is rolled once. What is the probability that the spinner lands on red and the die shows a number less than ${t + 1}?`,
        ans, [add !== null ? why(add, "prob-add") : null, why(frac(m, k), "prob-first-only"), frac(m + t, k + 6), frac(t, 6)].filter(w => w !== null),
        `The spinner and the die don't affect each other, so multiply: P(red) = ${m}/${k} and P(less than ${t + 1}) = ${t}/6, so the probability is ${m}/${k} × ${t}/6 = ${fracStep(m * t, k * 6)}.`, "probability"), "prob-indep");
    },
  ],
};
const HARD_MATH_TARGETS = { geometry: 220, arithmetic: 160, numbers: 180, exponents: 200, probability: 200 };

// Writing: punctuation that needs the whole sentence's structure, redundancy
// and register that need the whole text, and transitions inside longer texts.
const PUNCT_ADVERB_TEXTS = [
  ["The first test of the prototype lasted only ten", "minutes", "however", "the second test, run a week later, lasted the full hour."],
  ["{N} forgot to water the seedlings for an entire", "week", "consequently", "most of them wilted before the science fair."],
  ["Heavy snow closed the only road through the mountain", "pass", "therefore", "the delivery trucks had to take a much longer route."],
  ["Many desert plants store water in unusual", "ways", "for example", "the barrel cactus holds water in its thick, ribbed stem."],
  ["The bridge was closed for most of the summer for", "repairs", "as a result", "traffic on the nearby side streets doubled."],
  ["{N} had never cooked for more than four", "people", "nevertheless", "the dinner for twenty guests went smoothly."],
  ["Most of the club members expected the vote to be", "close", "however", "the proposal passed by a wide margin."],
  ["The old library had no space for group", "projects", "therefore", "the new building includes six study rooms."],
];
const SERIES_CITIES = [["Austin", "Texas"], ["Denver", "Colorado"], ["Portland", "Oregon"], ["Boise", "Idaho"], ["Tulsa", "Oklahoma"],
  ["Omaha", "Nebraska"], ["Reno", "Nevada"], ["Tampa", "Florida"], ["Mobile", "Alabama"], ["Salem", "Massachusetts"], ["Dayton", "Ohio"], ["Fresno", "California"]];
const STUDY_FINDINGS = [
  ["city parks", "neighborhoods with more trees stay cooler in summer"],
  ["sleep habits", "students who sleep more tend to remember more of what they study"],
  ["migrating songbirds", "some species now leave their winter homes earlier than they once did"],
  ["school gardens", "students eat more vegetables when they help grow them"],
  ["river otters", "the animals return to a stream soon after its pollution is reduced"],
  ["bus routes", "riders value reliable schedules more than shorter trips"],
];
const HABITS = [
  { lead: "jogs every morning", blank: "before school", right: "runs about two miles", wrong: ["jogs daily", "jogs each morning", "goes for a morning jog"] },
  { lead: "practices the violin every evening", blank: "after dinner", right: "plays scales for ten minutes", wrong: ["practices nightly", "practices each evening", "spends every evening practicing"] },
  { lead: "reads the news every morning", blank: "at breakfast", right: "listens to a science podcast", wrong: ["reads the news daily", "reads it each morning", "does this every morning"] },
  { lead: "visits the library every Saturday", blank: "in the afternoon", right: "borrows two or three novels", wrong: ["goes there weekly", "visits it each Saturday", "returns there every weekend"] },
];
const REGISTER_TEXTS = [
  { text: "The committee's report, released in March, ______ the city's water supply was at risk.", right: "concluded that", wrong: ["pretty much said", "was like, saying", "totally figured out that"] },
  { text: "Early results from the trial ______ the new treatment shortens recovery time.", right: "indicate that", wrong: ["kind of show", "make it super clear", "are basically saying"] },
  { text: "The historian argues that the treaty ______ trade between the two nations for decades.", right: "shaped", wrong: ["messed with", "was a big deal for", "did a number on"] },
  { text: "According to the survey, most residents ______ the proposal to extend library hours.", right: "support", wrong: ["are totally into", "are cool with", "dig"] },
  { text: "The engineers ______ the design after the first prototype failed a stress test.", right: "revised", wrong: ["totally redid", "fixed up", "tweaked around with"] },
];
const HARD_TRANSITIONS = {
  contrast: [
    (x) => `Researchers once believed that ${x.animal}s rely mainly on sight to find food. Recent experiments, ______ show that they track prey mostly by smell.`,
    (x) => `The trail to the summit is steep and rocky in several places. ______ families with young children hike it every weekend.`,
    (x) => `${x.name}'s first design for the ${x.thing} looked simple on paper. Building it, ______ took most of the semester.`,
  ],
  cause: [
    (x) => `The new irrigation system cut the farm's water use in half. The farm's monthly costs, ______ dropped sharply.`,
    (x) => `The ${x.group} discovered that the old sensors gave unreliable readings in cold weather. ______ they replaced every sensor before winter.`,
  ],
  example: [
    (x) => `Some cities have found inexpensive ways to cool their streets. ______ Los Angeles has coated several roads with a light-gray paint that reflects sunlight.`,
    (x) => `Many inventions grew out of earlier, unrelated work. ______ the microwave oven came from research on radar equipment.`,
  ],
  restate: [
    (x) => `The museum's collection has been growing faster than its storage space. ______ the museum now owns more objects than it can store.`,
    (x) => `${x.name} finished the ${x.project} two days before the deadline and well under budget. ______ the work was both early and inexpensive.`,
  ],
  sequence: [
    (x) => `The ${x.group} first collected soil samples from twelve sites around the lake. ______ they tested each sample for nitrogen.`,
    (x) => `${x.name} sketched three possible layouts for the ${x.thing}. ______ ${x.name} built a cardboard model of the best one.`,
  ],
};
// Inside a sentence ("Building it, ______ took…") only these read naturally.
const HARD_TRANSITION_MID = {
  contrast: ["however", "nevertheless"],
  cause: ["therefore", "as a result", "consequently"],
  example: ["for example", "for instance"],
  restate: ["in other words", "that is"],
  similarity: ["similarly", "likewise"],
};
const HARD_TRANSITION_WORDS = {
  contrast: ["However", "Nevertheless", "Even so", "Still"],
  cause: ["Therefore", "As a result", "Consequently", "Thus"],
  example: ["For example", "For instance"],
  restate: ["In other words", "That is"],
  sequence: ["Next", "Afterward", "Then"],
  similarity: ["Similarly", "Likewise"],
};
// Relationships that can't fit the blank, by the one that does.
const HARD_TRANSITION_DISTRACTORS = {
  contrast: ["cause", "example", "similarity", "restate"],
  cause: ["contrast", "example", "restate"],
  example: ["contrast", "sequence", "restate"],
  restate: ["contrast", "example", "sequence"],
  sequence: ["contrast", "example", "restate"],
};
const HARD_TRANSITION_EXPLAIN = {
  contrast: "The second part goes against what the first part leads the reader to expect",
  cause: "The second part describes a result of the first",
  example: "The second sentence gives a specific example of the general claim before it",
  restate: "The second sentence says the same thing as the first in plainer words",
  sequence: "The second sentence describes the next step in a process that happens in order",
};

const HARD_WRITING = {
  punctuation: [
    // A conjunctive adverb between two sentences: "; however,".
    () => {
      const [lead, word, adv, rest] = choose(PUNCT_ADVERB_TEXTS);
      const passage = `${lead.replace("{N}", choose(NAMES))} ${BLANK} ${rest}`;
      const q = makeQ(Q_CONVENTIONS, `${word}; ${adv},`,
        [why(`${word}, ${adv},`, "adverb-comma-splice"), why(`${word}; ${adv}`, "adverb-no-comma"), why(`${word} ${adv},`, "adverb-run-on")],
        `"${cap(adv)}" begins a new complete sentence, so a semicolon (or a period) must come before it, and a comma after it.`, "punctuation");
      q.passage = passage;
      return hardQ(q, "punct-adverb");
    },
    // Semicolons separating list items that contain commas.
    () => {
      const [c1, c2, c3] = shuf(SERIES_CITIES).slice(0, 3);
      const group = choose(["school orchestra", "debate team", "robotics club", "choir", "jazz band"]);
      const q = makeQ(Q_CONVENTIONS, `${c1[1]};`,
        [why(`${c1[1]},`, "series-semi"), why(`${c1[1]}:`, "series-colon"), why(c1[1], "series-semi")],
        `Each item in this list already contains a comma (city, state), so the items are separated by semicolons, as between ${c2[1]} and ${c3[0]}.`, "punctuation");
      q.passage = `During its spring tour, the ${group} performed in ${c1[0]}, ${BLANK} ${c2[0]}, ${c2[1]}; and ${c3[0]}, ${c3[1]}.`;
      return hardQ(q, "punct-series");
    },
    // Nothing between a subject and its verb, even after a long title and name.
    () => {
      const name = choose(NAMES), prof = choose(PROFESSIONS_S);
      const adj = choose(["Award-winning", "Self-taught", "Longtime", "Celebrated", "Young"]);
      const verb = choose([["designed", "the first solar-powered ferry in the region"], ["founded", "a free summer program for local students"], ["published", "a detailed history of the town's harbor"], ["organized", "the city's first science fair"]]);
      const year = ri(1985, 2022);
      const q = makeQ(Q_CONVENTIONS, `${name} ${verb[0]}`,
        [why(`${name}, ${verb[0]}`, "subj-verb-punct"), why(`${name}: ${verb[0]}`, "subj-verb-punct"), why(`${name}; ${verb[0]}`, "subj-verb-punct")],
        `"${adj.toLowerCase()} ${prof} ${name}" is the subject and "${verb[0]}" is its verb. No punctuation belongs between them.`, "punctuation");
      q.passage = `In ${year}, ${adj.toLowerCase()} ${prof} ${BLANK} ${verb[1]}.`;
      return hardQ(q, "punct-subj-verb");
    },
    // Nothing between a verb and the "that" clause it introduces.
    () => {
      const [topic, finding] = choose(STUDY_FINDINGS);
      const verb = choose(["suggests", "shows", "indicates", "confirms"]);
      const years = ri(3, 20);
      const q = makeQ(Q_CONVENTIONS, verb,
        [why(verb + ",", "verb-obj-punct"), why(verb + ":", "verb-obj-punct"), why(verb + ";", "verb-obj-punct")],
        `The clause "that ${finding}" is what the study ${verb}, so nothing separates the verb from it.`, "punctuation");
      q.passage = `A ${years}-year study of ${topic} ${BLANK} that ${finding}.`;
      return hardQ(q, "punct-subj-verb");
    },
  ],
  style: [
    // Repetition of something the text already said; the right choice adds new information.
    () => {
      const h = choose(HABITS), name = choose(NAMES);
      const q = makeQ("Which choice completes the text without repeating information already given?", h.right,
        h.wrong.map(w => why(w, "repeats-context")),
        `The first sentence already says that ${name} ${h.lead}. Only "${h.right}" adds new information instead of repeating that.`, "style");
      q.passage = `${name} ${h.lead}. ${name} ${BLANK} ${h.blank}.`;
      return hardQ(q, "redundant-context");
    },
    // Register: the choice that matches the text's formal tone.
    () => {
      const t = choose(REGISTER_TEXTS);
      const q = makeQ("Which choice best maintains the formal tone of the text?", t.right,
        t.wrong.map(w => why(w, "register")),
        `The text is written in a formal, academic register. "${t.right}" fits it; the other choices are casual or slang.`, "style");
      q.passage = t.text;
      return hardQ(q, "register");
    },
  ],
  transitions: [
    () => {
      const rel = choose(Object.keys(HARD_TRANSITIONS));
      const x = { name: choose(NAMES), animal: choose(TRANSITION_SLOTS.animal), thing: choose(TRANSITION_SLOTS.thing), group: choose(TRANSITION_SLOTS.group), project: choose(TRANSITION_SLOTS.project) };
      const text = choose(HARD_TRANSITIONS[rel])(x);
      // A blank inside a sentence takes a lowercase transition followed by a comma.
      const mid = !/(^|[.!?]\s+)______/.test(text);
      const words = mid ? HARD_TRANSITION_MID : HARD_TRANSITION_WORDS;
      const correct = choose(words[rel]);
      const wrongRels = shuf(HARD_TRANSITION_DISTRACTORS[rel].filter(r => words[r])).slice(0, 3);
      const q = makeQ(Q_TRANSITION, correct + ",", wrongRels.map(r => why(choose(words[r]) + ",", "tr-" + r)),
        `${HARD_TRANSITION_EXPLAIN[rel]}, so "${correct}" is the logical transition. The other choices signal a different relationship.`, "transitions");
      q.passage = text;
      return hardQ(q, "transition");
    },
  ],
};
const HARD_WRITING_TARGETS = { punctuation: 400, style: 260, transitions: 360 };

// ── Digital-style writing ───────────────────────────────────
// The digital test shows a short text with a blank and asks which choice fills
// it. Older writing questions here quote a sentence in the stem or compare four
// whole sentences; this turns them into that format without changing what is
// asked or which choice is right:
//  - a quoted sentence with "___" becomes the text, with the blank;
//  - four whole-sentence choices that share a beginning and/or end become one
//    text with a blank where they differ, and the differing parts become the
//    choices (text with choice i filled in = original sentence i, checked);
//  - any other quoted sentence becomes the text, the instruction stays the question.
// Questions that fit none of these (e.g. "Which phrase is redundant?") are kept.

const BLANK = "______";
const Q_CONVENTIONS = "Which choice completes the text so that it conforms to the conventions of Standard English?";
const Q_PRECISE = "Which choice completes the text with the most logical and precise word or phrase?";
const Q_TRANSITION = "Which choice completes the text with the most logical transition?";
const Q_CONCISE = "Which choice completes the text most concisely?";

function splitQuotedStem(question) {
  const m = /^([^\n]+?)\s*\n\n"([\s\S]+)"$/.exec(question);
  return m ? { instruction: m[1].replace(/[:.]$/, "").trim(), quote: m[2] } : null;
}

// Shared leading/trailing words of the options and the differing middles, or null.
function blankDiff(options) {
  const toks = options.map(o => o.split(" "));
  const minLen = Math.min(...toks.map(t => t.length));
  let pre = 0;
  while (pre < minLen && toks.every(t => t[pre] === toks[0][pre])) pre++;
  let suf = 0;
  while (suf < minLen - pre && toks.every(t => t[t.length - 1 - suf] === toks[0][toks[0].length - 1 - suf])) suf++;
  // Every choice must keep at least one word.
  while (toks.some(t => t.length - pre - suf === 0)) {
    if (pre > 0) pre--; else if (suf > 0) suf--; else return null;
  }
  const middles = toks.map(t => t.slice(pre, t.length - suf).join(" "));
  if (pre + suf < 2 || middles.some(m => m.split(" ").length > 12) || new Set(middles).size !== middles.length) return null;
  const passage = [toks[0].slice(0, pre).join(" "), BLANK, toks[0].slice(toks[0].length - suf).join(" ")].filter(Boolean).join(" ");
  // The text with each choice filled in must be exactly the original sentence.
  if (!middles.every((m, i) => passage.replace(BLANK, m) === options[i])) return null;
  return { passage, options: middles };
}

function digitalWriting(q) {
  if (q.passage || !Array.isArray(q.options)) return q;
  const stem = splitQuotedStem(q.question);
  const ins = stem ? stem.instruction.toLowerCase() : q.question.toLowerCase();
  if (stem && stem.quote.includes("___")) {
    const question = /transition/.test(ins) ? Q_TRANSITION
      : q._topic === "word-choice" && /best|fits|fills|blank/.test(ins) ? Q_PRECISE : Q_CONVENTIONS;
    return { ...q, passage: stem.quote.replace(/_{3,}/, BLANK), question };
  }
  const sentenceChoices = q.options.every(o => /^[A-Z"].*[.!?]"?$/.test(o) && o.split(" ").length >= 4);
  if (sentenceChoices) {
    const d = blankDiff(q.options);
    if (d) return { ...q, passage: d.passage, options: d.options, question: /concise/.test(ins) ? Q_CONCISE : Q_CONVENTIONS };
  }
  if (stem) {
    const question = /combine/.test(ins) ? "Which choice most effectively combines the sentences in the text?"
      : stem.instruction.endsWith("?") ? stem.instruction : stem.instruction + "?";
    return { ...q, passage: stem.quote, question };
  }
  return q;
}

// ── Reading difficulty per question ─────────────────────────
// Difficulty was a property of the topic, which made the Reading difficulty
// filter a topic filter. Each question now gets a score from signals in the
// question itself, and each topic is split into thirds by that score, so every
// topic has easy, medium and hard questions:
//  - question type: details are found, inferences and purpose must be worked out;
//  - passage length;
//  - distractor closeness: how many words the wrong choices share with the right one;
//  - choice length: longer choices take more reading to tell apart.
// Not hashed into IDs, so it never changes a question's ID.

const READING_TYPE_WEIGHT = { detail: 0, "main-idea": 1, vocabulary: 0.8, tone: 1, inference: 1.6, purpose: 1.6 };

function words(s) { return String(s).toLowerCase().match(/[a-z']+/g) || []; }

function readingDifficultyScore(q) {
  const passageWords = words(q.passage).length;
  const key = new Set(words(q.options[q.correct]));
  let closeness = 0;
  q.options.forEach((o, i) => {
    if (i === q.correct) return;
    const w = new Set(words(o));
    const shared = [...w].filter(x => key.has(x)).length;
    closeness = Math.max(closeness, shared / Math.max(1, Math.min(w.size, key.size)));
  });
  const avgChoiceWords = q.options.reduce((s, o) => s + words(o).length, 0) / q.options.length;
  return (READING_TYPE_WEIGHT[q._topic] || 1) + (passageWords - 70) / 50 + 1.5 * closeness + avgChoiceWords / 12;
}

// Stamps easy/medium/hard on reading questions: thirds of each topic by score.
function assignReadingDifficulty(questions) {
  const byTopic = {};
  questions.forEach((q, i) => { (byTopic[q._topic] = byTopic[q._topic] || []).push({ i, s: readingDifficultyScore(q) }); });
  for (const list of Object.values(byTopic)) {
    list.sort((a, b) => a.s - b.s || a.i - b.i);
    list.forEach((e, rank) => {
      questions[e.i]._difficulty = rank < list.length / 3 ? "easy" : rank < 2 * list.length / 3 ? "medium" : "hard";
    });
  }
}

// ── Build ───────────────────────────────────────────────────

// Difficulty tag per template index in each generator array.
// Keeps this file the single source of truth for template difficulty.
const TEMPLATE_DIFFICULTY = {
  linear_equations: ["easy", "medium", "medium", "medium", "medium", "medium", "easy", "hard"],
  geometry:         ["easy", "easy", "easy", "medium", "easy", "easy", "easy", "easy", "medium", "easy", "easy", "medium", "medium"],
  percentages:      ["easy", "medium", "medium", "medium", "medium", "medium", "hard"],
  functions:        ["easy", "easy", "medium", "hard", "medium"],
  quadratics:       ["medium", "hard", "hard", "easy"],
  systems:          ["hard", "medium"],
  probability:      ["easy", "medium", "medium", "easy"],
  exponents:        ["easy", "easy", "easy", "medium", "easy"],
  statistics:       ["medium", "easy", "easy", "easy"],
  algebra:          ["easy", "medium", "medium", "hard"],
  ratios:           ["medium", "hard", "easy"],
  arithmetic:       ["medium", "easy", "easy", "easy"],
  numbers:          ["medium", "easy", "easy"],
  grammar:          ["medium", "medium", "easy", "easy", "easy", "hard", "medium", "medium"],
  punctuation:      ["easy", "medium", "medium", "medium", "easy"],
  word_choice:      ["medium", "medium", "hard"],
  structure:        ["hard", "medium", "hard", "medium"],
  style:            ["medium", "easy", "medium"],
};

// Hint code per template (see HINTS in coach.js), in the same order. Not hashed.
const TEMPLATE_HINTS = {
  linear_equations: ["lin-undo", "lin-paren", "lin-both", "lin-frac", "slope", "yint", "lin-undo", "perp"],
  geometry:         ["rect-area", "rect-perim", "square", "square", "tri-area", "tri-angles", "circle-area", "circle-circ", "pyth", "comp-supp", "comp-supp", "cube", "cube"],
  percentages:      ["pct-of", "pct-what", "pct-change", "pct-change", "pct-discount", "pct-discount", "pct-compound"],
  functions:        ["fn-eval", "fn-eval", "fn-solve", "fn-comp", "fn-abs"],
  quadratics:       ["quad-factor", "quad-vertex", "quad-sum", "quad-sqrt"],
  systems:          ["sys", "sys-words"],
  probability:      ["prob", "prob", "prob-indep", "prob-cards"],
  exponents:        ["exp-mult", "exp-div", "exp-pow", "exp-solve", "exp-zero"],
  statistics:       ["stat-mean", "stat-median", "stat-range", "stat-mode"],
  algebra:          ["alg-like", "alg-dist", "alg-mono", "alg-foil"],
  ratios:           ["ratio-parts", "ratio-parts", "ratio-rate"],
  arithmetic:       ["arith-order", "arith-order", "arith-abs", "arith-signs"],
  numbers:          ["num-gcf", "num-lcm", "num-prime"],
  grammar:          ["sv", "sv", "pron-case", "homophone", "homophone", "pron-case", "word-pair", "word-pair", "sv-neither",
                     "comparison", "word-pair", "word-pair", "homophone", "modal", "word-pair", "sv", "word-pair"],
  punctuation:      ["punct-intro", "punct-semi", "punct-colon", "punct-apos", "punct-list", "punct-appos", "punct-appos",
                     "punct-quote", "punct-apos", "punct-splice", "punct-splice"],
  word_choice:      ["wc-tone", "wc-tone", "wc-form", "wc-precise"],
  structure:        ["parallel", "combine", "modifier", "transition", "transition", "modifier", "combine", "faulty-comp"],
  style:            ["concise", "redundant", "concise", "concise", "double-neg", "redundant", "concise"],
};

// Wrap each generator so it stamps a _difficulty (and its hint) on every question it produces.
for (const key of Object.keys(TEMPLATE_DIFFICULTY)) {
  const gens = G[key];
  const diffs = TEMPLATE_DIFFICULTY[key];
  if (!gens) continue;
  if (TEMPLATE_HINTS[key] && TEMPLATE_HINTS[key].length !== gens.length) throw new Error("TEMPLATE_HINTS." + key + " has " + TEMPLATE_HINTS[key].length + " entries for " + gens.length + " templates");
  for (let i = 0; i < gens.length; i++) {
    const orig = gens[i];
    const d = diffs[i] || "medium";
    const h = (TEMPLATE_HINTS[key] || [])[i] || null;
    gens[i] = () => { const q = orig(); if (q) { q._difficulty = d; if (h) q._hint = h; } return q; };
  }
}

const TARGETS = {
  math: {
    "linear-equations": 950,
    "geometry": 850,
    "percentages": 700,
    "functions": 600,
    "quadratics": 550,
    "systems": 500,
    "probability": 450,
    "exponents": 600,
    "statistics": 600,
    "algebra": 600,
    "ratios": 500,
    "arithmetic": 600,
    "numbers": 350,
  },
  writing: {
    "grammar": 6250,
    "punctuation": 5000,
    "word-choice": 5000,
    "structure": 5000,
    "style": 3750,
  },
  reading: {
    "main-idea": 5000,
    "vocabulary": 5000,
    "inference": 5000,
    "detail": 3750,
    "purpose": 3750,
    "tone": 2500,
  },
};

const output = { reading: {}, writing: {}, math: {} };

function generateForTopic(section, topic, target, generators) {
  const bucket = [];
  const seen = new Set();
  let attempts = 0;
  const maxAttempts = target * 40;
  while (bucket.length < target && attempts < maxAttempts) {
    attempts++;
    const gen = generators[Math.floor(rand() * generators.length)];
    let q;
    try { q = gen(); } catch (e) { continue; }
    if (!q) continue;
    const fp = fingerprint(q);
    delete q._fpOptions;
    if (seen.has(fp)) continue;
    seen.add(fp);
    bucket.push(q);
  }
  return bucket;
}

const mathGenMap = {
  "linear-equations": G.linear_equations,
  "geometry": G.geometry,
  "percentages": G.percentages,
  "functions": G.functions,
  "quadratics": G.quadratics,
  "systems": G.systems,
  "probability": G.probability,
  "exponents": G.exponents,
  "statistics": G.statistics,
  "algebra": G.algebra,
  "ratios": G.ratios,
  "arithmetic": G.arithmetic,
  "numbers": G.numbers,
};

const writingGenMap = {
  "grammar": G.grammar,
  "punctuation": G.punctuation,
  "word-choice": G.word_choice,
  "structure": G.structure,
  "style": G.style,
};

for (const [topic, target] of Object.entries(TARGETS.math)) {
  output.math[topic] = generateForTopic("math", topic, target, mathGenMap[topic]);
}
// Frozen generator-stream positions where writing and reading began in the
// 2026-09 build. Restarting each section from its checkpoint keeps every later
// section byte-identical when an earlier section's generators change.
const RNG_CHECKPOINTS = { writing: 15456908, reading: 3376818625 };

useStream(RNG_CHECKPOINTS.writing);
for (const [topic, target] of Object.entries(TARGETS.writing)) {
  output.writing[topic] = generateForTopic("writing", topic, target, writingGenMap[topic]);
}

// Reading: emit hand-written passage questions first, then fill remaining
// topic targets with procedurally generated passages (same fingerprint-dedup
// approach as math/writing above).
const READING_TOPIC_DIFFICULTY = {
  "main-idea": "medium", "vocabulary": "medium", "inference": "hard",
  "purpose": "hard", "detail": "easy", "tone": "medium",
};
useStream(RNG_CHECKPOINTS.reading);
for (const topic of Object.keys(TARGETS.reading)) output.reading[topic] = [];

for (const passage of READING_PASSAGES) {
  for (const qq of passage.questions) {
    const q = {
      passage: passage.text, question: qq.q, options: qq.options, correct: qq.correct,
      explanation: qq.e, _topic: qq.t,
      _difficulty: qq.d || READING_TOPIC_DIFFICULTY[qq.t] || "medium",
    };
    if (!output.reading[qq.t]) output.reading[qq.t] = [];
    output.reading[qq.t].push(q);
  }
}

const readingSeenPassages = new Set();
const readingSeenQuestions = new Set();
function readingTargetsMet() {
  return Object.entries(TARGETS.reading).every(([topic, target]) => (output.reading[topic] || []).length >= target);
}
let readingAttempts = 0;
const maxReadingAttempts = Object.values(TARGETS.reading).reduce((a, b) => a + b, 0) * 30;
while (!readingTargetsMet() && readingAttempts < maxReadingAttempts) {
  readingAttempts++;
  const shapeFn = choose(READING_SHAPES);
  let passage;
  try { passage = shapeFn(); } catch (e) { continue; }
  if (!passage || readingSeenPassages.has(passage.text)) continue;
  readingSeenPassages.add(passage.text);
  for (const qq of passage.questions) {
    const topic = qq.t;
    if (!TARGETS.reading[topic]) continue;
    if ((output.reading[topic] || []).length >= TARGETS.reading[topic]) continue;
    const q = {
      passage: passage.text, question: qq.q,
      options: shuf([String(qq.correct), ...qq.wrongs.map(String)]),
      explanation: qq.e, _topic: topic,
      _difficulty: READING_TOPIC_DIFFICULTY[topic] || "medium",
    };
    q.correct = q.options.indexOf(String(qq.correct));
    if (Array.isArray(qq.whys)) {
      const byText = new Map(qq.wrongs.map((w, i) => [String(w), qq.whys[i] || ""]));
      q._why = q.options.map((o, i) => (i === q.correct ? "" : byText.get(o) || ""));
    }
    const qfp = topic + "|" + qq.q + "|" + passage.text;
    if (readingSeenQuestions.has(qfp)) continue;
    readingSeenQuestions.add(qfp);
    output.reading[topic].push(q);
  }
}

// ── Appendices: questions added after the 2026-09 bank ──
// Appended after every existing question of their section, each from its own
// seeded stream, so earlier positions (and the old index-ID maps) stay valid.
const appendix = { reading: [], writing: [], math: [] };
const APPENDIX_SEEDS = { spr: 20261003, transitions: 20261004, synthesis: 20261005 };

useStream(APPENDIX_SEEDS.spr);
for (const [topic, target] of Object.entries(SPR_TARGETS)) {
  const seen = new Set();
  let n = 0;
  for (let attempts = 0; n < target && attempts < target * 60; attempts++) {
    const q = choose(SPR_GEN[topic])();
    if (!q || seen.has(q.question)) continue;
    seen.add(q.question);
    appendix.math.push(q);
    n++;
  }
}
for (const topic of Object.keys(EOI_TARGETS)) {
  useStream(APPENDIX_SEEDS[topic]);
  const gen = topic === "transitions" ? genTransition : genSynthesis;
  const seen = new Set();
  let n = 0;
  for (let attempts = 0; n < EOI_TARGETS[topic] && attempts < EOI_TARGETS[topic] * 60; attempts++) {
    const q = gen();
    const fp = q.passage + "|" + q.question + "|" + q.options.join(",");
    if (seen.has(fp)) continue;
    seen.add(fp);
    appendix.writing.push(q);
    n++;
  }
}

// Harder questions (Phase 3): after everything above, one seeded stream per
// topic, so a later change to one topic's generators can't move another's.
const HARD_SEEDS = { math: 20261006, writing: 20261007 };
const hardAppended = new Set();
function appendHard(list, topic, gens, target, seed, keyOf) {
  useStream(seed);
  const seen = new Set();
  let n = 0;
  for (let attempts = 0; n < target && attempts < target * 80; attempts++) {
    const q = choose(gens)();
    if (!q || seen.has(keyOf(q))) continue;
    seen.add(keyOf(q));
    list.push(q);
    hardAppended.add(q);
    n++;
  }
  if (n < target) throw new Error("Only " + n + " of " + target + " hard " + topic + " questions generated");
}
Object.keys(HARD_MATH_TARGETS).forEach((topic, i) => appendHard(appendix.math, topic, HARD_MATH[topic], HARD_MATH_TARGETS[topic], HARD_SEEDS.math + i, q => q.question));
Object.keys(HARD_WRITING_TARGETS).forEach((topic, i) => appendHard(appendix.writing, topic, HARD_WRITING[topic], HARD_WRITING_TARGETS[topic], HARD_SEEDS.writing + i, q => q.passage + "|" + q.question));

// ── Phase 2C: new question types (figures, data displays, new reading types) ──
// Appended after everything above in their sections (reading: after all
// reading questions; math: after the harder questions), one seeded stream per
// topic, so no existing position or ID moves. See build-phase2c.js.
// De-duplicated by content: for math, the stem and the figure (two items that
// differ only in their wrong choices or their order count as one); for
// reading, the text and the question.
const P2C = require("./build-phase2c.js")({ ri, choose, shuf, nonzero, makeQ, makeSpr, why, frac, gcdInt, dec });
const P2C_TARGETS = {
  reading: { "cross-text": 1200, "evidence-text": 1300, "evidence-data": 1200 },
  math: { "geo-figures": 1200, "line-graphs": 1000, "parabola-graphs": 1000, "scatterplots": 1000, "data-displays": 1000, "two-way-tables": 1000 },
};
const P2C_GENS = {
  "cross-text": [P2C.genCrossText],
  "evidence-text": [P2C.genHypothesis, P2C.genHypothesis, P2C.genQuotation],
  "evidence-data": [P2C.genQuantEvidence],
  ...P2C.MATH_GENS,
};
const P2C_SEED = 20261101;
const p2cAppended = new Set();
let p2cSeed = P2C_SEED;
for (const section of ["reading", "math"]) {
  for (const [topic, target] of Object.entries(P2C_TARGETS[section])) {
    useStream(p2cSeed++);
    const seen = new Set();
    const gens = P2C_GENS[topic];
    let n = 0;
    for (let attempts = 0; n < target && attempts < target * 120; attempts++) {
      let q;
      // A draw whose numbers leave too few distinct wrong answers is skipped (makeQ
      // refuses it); any other error is a bug and stops the build.
      try { q = choose(gens)(); } catch (e) { if (/^makeQ:/.test(e.message)) continue; throw new Error("Phase 2C generator for " + topic + " failed: " + e.stack); }
      if (!q) continue;
      // A graph is the same question in any window: key xy figures on their curves and points.
      const figKey = q.fig && q.fig.type === "xy" ? { c: q.fig.curves, p: q.fig.pts || null } : q.fig;
      const key = section === "math" ? q.question + "|" + JSON.stringify(figKey) : q.passage + "|" + q.question;
      if (seen.has(key)) continue;
      seen.add(key);
      appendix[section].push(q);
      p2cAppended.add(q);
      n++;
    }
    if (n < target) throw new Error("Only " + n + " of " + target + " " + topic + " questions generated");
  }
}

// Report
let total = 0;
for (const section of Object.keys(output)) {
  console.log("\n[" + section.toUpperCase() + "]");
  for (const [topic, arr] of Object.entries(output[section])) {
    total += arr.length;
    console.log(`  ${topic.padEnd(20)}  ${arr.length}`);
  }
  const extra = {};
  for (const q of appendix[section]) {
    const label = p2cAppended.has(q) ? q._topic + (q._spr ? " (2C, typed)" : " (2C)") : q._spr ? q._topic + " (typed answer)" : hardAppended.has(q) ? q._topic + " (hard)" : q._topic;
    extra[label] = (extra[label] || 0) + 1;
  }
  for (const [label, n] of Object.entries(extra)) {
    total += n;
    console.log(`  + ${label.padEnd(18)}  ${n}`);
  }
}
console.log("\nGENERATED TOTAL: " + total);

// Phase 2C wording report: totals by difficulty, and how many are distinct.
// "distinct wording" = distinct text of the stem (with its passage) once the
// fictional names (people, characters, titles) are masked, so a question that
// only swaps a name doesn't count twice; for math, figure questions share a few
// stems by design, so distinct stem + figure is reported as well.
{
  const NAME_RE = new RegExp("\\b(" + P2C.NAMES.join("|") + ")\\b", "g");
  console.log("\n[PHASE 2C NEW QUESTIONS]");
  const by = {};
  for (const q of p2cAppended) {
    const b = by[q._topic] = by[q._topic] || { n: 0, d: { easy: 0, medium: 0, hard: 0 }, typed: 0, wording: new Set(), stems: new Set(), items: new Set(), dWording: { easy: new Set(), medium: new Set(), hard: new Set() } };
    b.n++; b.d[q._difficulty]++; if (q._spr) b.typed++;
    const w = ((q.passage || "") + "|" + q.question).replace(NAME_RE, "#");
    b.wording.add(w); b.dWording[q._difficulty].add(w);
    b.stems.add(q.question);
    b.items.add(q.question + "|" + JSON.stringify(q.fig || null) + "|" + (q.passage || ""));
  }
  for (const [t, b] of Object.entries(by)) {
    console.log(`  ${t.padEnd(16)} ${String(b.n).padStart(5)}  easy ${b.d.easy} / medium ${b.d.medium} / hard ${b.d.hard}` + (b.typed ? `  typed ${b.typed}` : "") +
      `  distinct wording ${b.wording.size} (easy ${b.dWording.easy.size} / medium ${b.dWording.medium.size} / hard ${b.dWording.hard.size})` +
      `  distinct stems ${b.stems.size}  distinct stem+figure ${b.items.size}`);
  }
}

// ── Write per-section data files ────────────────────────────
//
// Output (all compact JSON, fetched lazily by the browser):
//   data/reading.json, data/writing.json, data/math.json
//     { format, section, count, passages: [text...], strings: [text...],
//       questions: [{ id, t, d?, p?, q, o, c, e, tip? } | { id, t, d?, p?, q, a, tol?, e }] }
//     t = topic, d = difficulty, p = index into passages, c = correct index,
//     q / e = index into strings for the question / explanation,
//     o = four indexes into strings for the options.
//     Typed-answer (SPR) math questions have no o / c; instead a = the exact
//     accepted answers (strings, see spr.js) and tol = an optional tolerance.
//     k (Phase 3, optional) = index into kits: [hint, why A, why B, why C, why D]
//     as indexes into codes (0 = none; the why entries are left out when no
//     choice has one). Code names are expanded into text by coach.js.
//   Readers check `format`. Phase 3 only added optional fields (codes, kits, k),
//   which a format-2 reader ignores, so it is still format 2: pages still open
//   from the previous release keep working with these files. A change that an
//   older reader can't handle must raise DATA_FORMAT; current pages then ask the
//   user to reload for the update instead of reporting a connection problem.
//   Passages and strings are de-duplicated tables: generated questions reuse a
//   small set of stems, explanations and options, which halves the raw size.
//   data/legacy/<section>.json   (frozen, written once; see LEGACY_COUNTS)
//   data/legacy/renames.json     ({ oldId: newId }, cumulative; see RENAMES below)
//   sw.js                        (DATA_VERSION line rewritten to a hash of the data)
//
// Order inside each section is exactly what the old bank.js merge produced:
// the hand-written questions.js entries first, then the generated questions
// topic by topic. Old index-based IDs ("math-1234") map onto that order.
// Questions added later (the appendices) come after all of them.

const crypto = require("crypto");
const vm = require("vm");

// 2: rows may be typed-answer (SPR) questions without options (Phase 2B).
// 3: rows may carry a figure or data display, fig (Phase 2C, see figures.js).
//    A format-2 reader would show those questions without the figure they
//    depend on, so it must not read these files: it sees format 3 and asks the
//    user to reload. No ID changed (fig is hashed only for questions that have
//    one, all of them new), so the path stays data/v3/.
const DATA_FORMAT = 3;
// Release of the question data, which is also part of its path: data/v3/math.json.
// RULE: whenever hashed content changes (any question ID changes), raise
// DATA_RELEASE. The files then move to a new path, so a page still open from
// the previous release gets a 404 for them instead of new questions under its
// old IDs. Old pages then report an error and change nothing; current pages
// ask the user to reload. Older pages also deleted saved weak spots whose IDs
// were missing from the data they loaded; with the new path that can't happen.
// The old paths are removed, never reused. script.js and sw.js have the same
// DATA_DIR; the build checks that.
const DATA_RELEASE = 3;
const DATA_ROOT = path.join(__dirname, "data");
const DATA_DIR = path.join(DATA_ROOT, "v" + DATA_RELEASE);
const DATA_DIR_URL = "data/v" + DATA_RELEASE + "/";
const LEGACY_DIR = path.join(DATA_ROOT, "legacy");
const ID_PREFIX = { reading: "r", writing: "w", math: "m" };

// Section sizes of the last index-ID build (bank.js of 2026-09-17 + questions.js).
// The legacy map turns those old positional IDs into stable IDs, so it is only
// valid for that exact order: it is written once and never regenerated.
const LEGACY_COUNTS = { reading: 25029, writing: 25034, math: 7925 };

function loadHandWritten() {
  const ctx = {};
  vm.createContext(ctx);
  const src = fs.readFileSync(path.join(__dirname, "questions.js"), "utf8");
  vm.runInContext(src + "\n;this.QUESTIONS = QUESTIONS; this.QUESTION_TOPICS = QUESTION_TOPICS;", ctx);
  return { questions: ctx.QUESTIONS, topics: ctx.QUESTION_TOPICS };
}

const KNOWN_FIELDS = new Set(["passage", "question", "options", "correct", "explanation", "_topic", "_difficulty", "tip",
  "answers", "tolerance", "_spr", "_why", "_hint", "_fixed", "fig", "_claims"]);
const FIGURES = require("./figures.js");

const FLOAT_NOISE = /\d\.\d{7,}/;

function validateQuestion(q, where, section) {
  for (const k of Object.keys(q)) {
    if (!KNOWN_FIELDS.has(k)) throw new Error(where + ": unknown field '" + k + "' (would be dropped)");
  }
  const textOk = typeof q.question === "string" && q.question.trim() !== "" &&
    typeof q.explanation === "string" && q.explanation.trim() !== "";
  if (q._spr) {
    validateSpr(q, where, textOk);
  } else {
    const o = q.options;
    const ok = Array.isArray(o) && o.length === 4 && new Set(o).size === 4 &&
      o.every(x => typeof x === "string" && x.trim() !== "") &&
      Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3 && textOk;
    if (!ok) throw new Error(where + ": invalid question " + JSON.stringify(q).slice(0, 200));
    if (section === "math") validateMathOptions(q, where);
  }
  validateCoaching(q, where);
  if (q.fig !== undefined && q.fig.type === "scatter" && q.fig.fit) {
    const bad = P2C.fitProblem(q.fig.pts, q.fig.fit[0], q.fig.fit[1], q.fig.x, q.fig.y);
    if (bad) throw new Error(where + ": drawn line of best fit is far from the least-squares line (" + bad + ")");
  }
  if (q.fig !== undefined) {
    const bad = FIGURES.check(q.fig);
    if (bad) throw new Error(where + ": bad figure (" + bad + ") " + JSON.stringify(q.fig).slice(0, 200));
    if (!FIGURES.render(q.fig) || FIGURES.describe(q.fig).length < 20) throw new Error(where + ": figure renders without a description");
  }
  // Quantitative evidence: exactly one choice is both accurate to the data and
  // relevant to the claim, and it is the keyed one (structured re-check).
  if (q._topic === "evidence-data") {
    const bad = P2C.checkQuantEvidence(q);
    if (bad) throw new Error(where + ": quantitative evidence check failed: " + bad);
  }
  if (section === "math") {
    const bad = explanationDefect(q.explanation);
    if (bad) throw new Error(where + ": explanation notation (" + bad + ") " + JSON.stringify(q.explanation));
  }
  // Floating-point noise such as "44.800000000000004" must be fixed in the generator (see dec()).
  const noisy = [q.question, q.explanation, q.passage || "", ...(q.options || []), ...(q.answers || [])].find(t => FLOAT_NOISE.test(t));
  if (noisy) throw new Error(where + ": floating-point artifact in " + JSON.stringify(noisy).slice(0, 160));
}

// Hint and rationale codes must exist in coach.js; only wrong choices carry a
// rationale (the right one never does), one entry per choice.
const COACH = require("./coach.js");
// A hint must not contain the answer: the keyed choice (or an accepted typed
// answer) as a whole word or phrase. Single characters such as "x" or "0" can
// appear in a hint by coincidence, so they are allowed.
const HINT_TOKEN_ALLOW = /^.$/;
function containsWhole(hay, needle) {
  const h = hay.toLowerCase().replace(/−/g, "-"), n = needle.toLowerCase().replace(/−/g, "-").trim();
  for (let at = h.indexOf(n); at >= 0; at = h.indexOf(n, at + 1)) {
    const before = h.charAt(at - 1), after = h.charAt(at + n.length);
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
  }
  return false;
}
function hintGivesAway(q) {
  const hint = COACH.hintText(q._hint, q._topic);
  if (!hint) return null;
  const keys = q._spr ? q.answers : [q.options[q.correct]];
  return keys.find(k => k && !HINT_TOKEN_ALLOW.test(String(k).trim()) && containsWhole(hint, String(k))) || null;
}
function validateCoaching(q, where) {
  if (q._hint !== undefined && !COACH.HINTS[q._hint]) throw new Error(where + ": unknown hint code " + JSON.stringify(q._hint));
  const leak = hintGivesAway(q);
  if (leak) throw new Error(where + ": hint " + JSON.stringify(q._hint || q._topic) + " contains the answer " + JSON.stringify(leak));
  if (q._why === undefined) return;
  if (!Array.isArray(q._why) || !Array.isArray(q.options) || q._why.length !== q.options.length) throw new Error(where + ": _why must have one entry per choice");
  q._why.forEach((code, i) => {
    if (code === "") return;
    if (i === q.correct) throw new Error(where + ": the keyed answer has a rationale code " + JSON.stringify(code));
    if (!COACH.RATIONALES[code]) throw new Error(where + ": unknown rationale code " + JSON.stringify(code));
    if (!COACH.rationaleText(code, q.options[i])) throw new Error(where + ": rationale " + code + " has no text for " + JSON.stringify(q.options[i]));
  });
}

// Worked steps in math explanations use the stems' notation: no "1(−3)" or
// "1x" coefficients, no "+ -4" / "− -4", no "Subtract -7" or "Subtract 0".
const EXPLANATION_DEFECTS = [
  [/(^|[^\d.])[-−]?1[(·]/, "coefficient 1 written out"],
  [/(^|[\s(=+−-])[-−]?1[a-z](?![a-z])/, "1x coefficient"],
  [/[+−-] [-−]\d/, "\"+ -\" or \"− -\""],
  [/\b(Subtract|Add|Move) [-−(]/, "subtracting or adding a negative"],
  [/\b(Subtract|Add|Move) 0\b/, "subtracting or adding 0"],
  [/ [+−] 0(?= =|\.$|\.\s)/, "\"+ 0\" term"],
];
function explanationDefect(e) {
  for (const [re, what] of EXPLANATION_DEFECTS) if (re.test(e)) return what;
  return null;
}

// Math choices must look like real answers: no "*" filler, no "+ -" / "- -",
// no "1x" / "0x" coefficients, and no choice that is the keyed answer written
// differently. Stems get the same notation check.
function validateMathOptions(q, where) {
  for (const o of q.options) {
    const defect = mathFormatDefect(o);
    if (defect) throw new Error(where + ": malformed option (" + defect + ") " + JSON.stringify(q.options));
  }
  const key = canonicalMath(q.options[q.correct]);
  q.options.forEach((o, i) => {
    if (i !== q.correct && canonicalMath(o) === key) {
      throw new Error(where + ": option " + JSON.stringify(o) + " differs from the key only in formatting");
    }
  });
  if (new Set(q.options.map(canonicalMath)).size !== 4) throw new Error(where + ": two options differ only in formatting " + JSON.stringify(q.options));
  const vals = q.options.map(mathValue).filter(v => v !== null);
  if (new Set(vals).size !== vals.length) throw new Error(where + ": two options have the same value " + JSON.stringify(q.options));
  // Equation choices: no two may define the same function (e.g. factors in another order).
  const sigs = q.options.map(functionSignature).filter(v => v !== null);
  if (new Set(sigs).size !== sigs.length) throw new Error(where + ": two options are the same function " + JSON.stringify(q.options));
  const defect = mathFormatDefect(q.question.replace(/\*/g, ""));
  if (defect) throw new Error(where + ": malformed stem (" + defect + ") " + JSON.stringify(q.question));
}

// Typed answers: every accepted answer parses, fits the answer box, is graded
// right by spr.js, and a nearby wrong value is graded wrong. Several different
// values are only allowed when the question asks for "one possible" value.
function validateSpr(q, where, textOk) {
  const a = q.answers;
  if (!textOk || !Array.isArray(a) || a.length === 0 || q.options !== undefined || q.correct !== undefined) {
    throw new Error(where + ": invalid typed-answer question " + JSON.stringify(q).slice(0, 200));
  }
  for (const ans of a) {
    if (!SPR.parse(ans)) throw new Error(where + ": answer " + JSON.stringify(ans) + " doesn't parse");
    if (!SPR.fits(ans) && SPR.typedForms(ans).length === 0) throw new Error(where + ": answer " + JSON.stringify(ans) + " can't be typed in the box");
    for (const form of SPR.typedForms(ans)) {
      if (!SPR.check(form, a, q.tolerance)) throw new Error(where + ": typed form " + form + " of " + ans + " is graded wrong");
    }
    const off = SPR.value(SPR.parse(ans)) + 1;
    if (!a.some(x => Math.abs(SPR.value(SPR.parse(x)) - off) < 1e-9) && SPR.check(String(off), a, q.tolerance)) {
      throw new Error(where + ": wrong value " + off + " is graded right");
    }
  }
  const values = new Set(a.map(x => SPR.value(SPR.parse(x))));
  if (values.size !== a.length) throw new Error(where + ": the same value is listed twice " + JSON.stringify(a));
  if (values.size > 1 && !/one possible/i.test(q.question)) throw new Error(where + ": several accepted values but the question doesn't ask for one possible value");
  if (q.tolerance !== undefined && !(typeof q.tolerance === "number" && q.tolerance > 0 && q.tolerance < 1)) throw new Error(where + ": bad tolerance");
}

// Stable ID: section letter + 10 hex chars of a SHA-1 over the question's content.
// The full ordered option list is included because thousands of generated
// questions share the same stem and answer and differ only in their distractors.
// Phase 2C: a figure or data display is part of the question, so it is hashed
// too, but only when there is one. No question before Phase 2C has a figure,
// so their keys (and IDs) are exactly what they were.
function questionId(section, q) {
  let key = q._spr
    ? [section, q._topic || "", q.passage || "", q.question, "spr", q.answers.join("\u0002"), q.tolerance || ""].join("\u0001")
    : [section, q._topic || "", q.passage || "", q.question, q.options.join("\u0002"), q.correct].join("\u0001");
  if (q.fig !== undefined) key += "\u0001fig\u0001" + JSON.stringify(q.fig);
  return ID_PREFIX[section] + crypto.createHash("sha1").update(key).digest("hex").slice(0, 10);
}

// ── Renames: keep saved progress attached to questions whose text was fixed ──
// IDs hash the content, so fixing a question (e.g. "44.800000000000004" -> "44.8")
// gives it a new ID. Before a section file is overwritten, the previous build is
// compared position by position (generation is seeded, so positions line up).
// Where the old and new question at a position are the same question apart from
// the fix (same topic and passage, same stem and keyed answer once number noise
// is rounded away), oldId -> newId is added to data/legacy/renames.json. The
// browser applies it to saved weak spots and seen lists. The file is cumulative
// (chains are collapsed) and sorted, so rebuilding without changes leaves it
// byte-identical.
const RENAMES_FILE = path.join(LEGACY_DIR, "renames.json");

function loadRenames() {
  try {
    const raw = JSON.parse(fs.readFileSync(RENAMES_FILE, "utf8"));
    return raw && raw.ids && typeof raw.ids === "object" ? raw.ids : {};
  } catch (_) { return {}; }
}

// Renames found in this build are collected first and folded into the
// cumulative map at the end (collapsing chains: a -> b plus b -> c is a -> c).
const newRenames = new Map();
function addRename(renames, from, to) { newRenames.set(from, to); }

function foldRenames(renames) {
  const resolve = (id) => { let n = 0; while (newRenames.has(id) && n++ < 10) id = newRenames.get(id); return id; };
  for (const k of Object.keys(renames)) renames[k] = resolve(renames[k]);
  for (const k of newRenames.keys()) renames[k] = resolve(k);
  for (const k of Object.keys(renames)) if (renames[k] === k) delete renames[k];
}

function denoise(text) {
  return String(text).replace(/\d+\.\d{7,}/g, m => String(Math.round(parseFloat(m) * 1e6) / 1e6));
}

// Math fixes may also rewrite notation ("1x + 24" -> "x + 24", "x^1" -> "x").
function sameText(a, b, math) {
  if (denoise(a) === denoise(b)) return true;
  const canon = (t) => canonicalMath(denoise(t)).replace(/\^1(?!\d)/g, "").replace(/[+-]0(?![\d.])/g, "");
  return !!math && canon(a) === canon(b);
}

function sameQuestionApartFromFix(a, b, math) {
  return a.topic === b.topic && (a.passage || "") === (b.passage || "") &&
    sameText(a.question, b.question, math) && !!a.options && !!b.options &&
    sameText(a.options[a.correct], b.options[b.correct], math);
}

// Previous build of a section, expanded to { id, topic, passage, question, options, correct }.
// The previous build is in the current data directory, or else in the newest
// older one (data/v2…, then the unversioned data/<section>.json of release 2).
function previousSectionFile(section) {
  for (let r = DATA_RELEASE; r >= 3; r--) {
    const f = path.join(DATA_ROOT, "v" + r, section + ".json");
    if (fs.existsSync(f)) return f;
  }
  const flat = path.join(DATA_ROOT, section + ".json");
  return fs.existsSync(flat) ? flat : null;
}
function loadPreviousSection(section) {
  let raw;
  const f = previousSectionFile(section);
  if (!f) return null;
  try { raw = JSON.parse(fs.readFileSync(f, "utf8")); } catch (_) { return null; }
  if (!raw || !Array.isArray(raw.questions)) return null;
  return raw.questions.map(r => ({
    id: r.id, topic: r.t || null, passage: r.p !== undefined ? raw.passages[r.p] : undefined,
    question: raw.strings[r.q], options: r.o ? r.o.map(i => raw.strings[i]) : null, correct: r.c,
  }));
}

// The page and the service worker must look for the data where it is written.
for (const f of ["script.js", "sw.js"]) {
  const src = fs.readFileSync(path.join(__dirname, f), "utf8");
  if (!src.includes(`const DATA_DIR = "${DATA_DIR_URL}";`)) throw new Error(f + " must declare const DATA_DIR = \"" + DATA_DIR_URL + "\"; (DATA_RELEASE " + DATA_RELEASE + ")");
}

const handWritten = loadHandWritten();
fs.mkdirSync(LEGACY_DIR, { recursive: true });
const renames = loadRenames();

const dataHash = crypto.createHash("sha1");
let grandTotal = 0;
// Files are written only after every section has been built and validated, so a
// failing check never leaves a half-updated data directory.
const pendingWrites = [];
console.log("\n[DATA FILES]");

for (const section of Object.keys(output)) {
  const hw = (handWritten.questions[section] || []).map((q, i) => {
    const topic = (handWritten.topics[section] || [])[i];
    return topic ? { ...q, _topic: topic } : { ...q };
  });
  const generated = [];
  for (const [topic, arr] of Object.entries(output[section])) {
    for (const q of arr) generated.push({ ...q, _topic: q._topic || topic });
  }
  // ID each question would have had before this build's format changes, so a
  // question that was only reformatted keeps its saved progress (see renames).
  const baseIds = hw.concat(generated).map(q => questionId(section, q));
  let merged = hw.concat(generated, appendix[section]);
  if (section === "writing") merged = merged.map(digitalWriting);
  if (section === "reading") {
    merged = merged.map(q => ({ ...q }));
    // Only the questions from before Phase 2C (their thirds are unchanged); the
    // new reading types get their difficulty from their generators.
    assignReadingDifficulty(merged.slice(0, hw.length + generated.length));
  }

  const passages = [];
  const passageIndex = new Map();
  const strings = [];
  const stringIndex = new Map();
  const intern = (text) => {
    if (!stringIndex.has(text)) { stringIndex.set(text, strings.length); strings.push(text); }
    return stringIndex.get(text);
  };
  // Hint and rationale codes (see the format notes above): "codes" lists the
  // code names, "kits" the distinct [hint, why A, why B, why C, why D] combinations
  // as indexes into codes; a row's k points at its kit. codes[0] is "" (none).
  const codes = [""];
  const codeIndex = new Map([["", 0]]);
  const internCode = (c) => {
    if (!codeIndex.has(c)) { codeIndex.set(c, codes.length); codes.push(c); }
    return codeIndex.get(c);
  };
  const kits = [];
  const kitIndex = new Map();
  const internKit = (kit) => {
    const key = kit.join(",");
    if (!kitIndex.has(key)) { kitIndex.set(key, kits.length); kits.push(kit); }
    return kitIndex.get(key);
  };
  const seenIds = new Map();
  const rows = merged.map((q, i) => {
    validateQuestion(q, section + "[" + i + "]", section);
    const id = questionId(section, q);
    if (seenIds.has(id)) {
      throw new Error("ID collision in " + section + ": " + id + " at positions " + seenIds.get(id) + " and " + i);
    }
    seenIds.set(id, i);
    const row = { id };
    if (q._topic) row.t = q._topic;
    if (q._difficulty) row.d = q._difficulty;
    if (q.passage) {
      if (!passageIndex.has(q.passage)) { passageIndex.set(q.passage, passages.length); passages.push(q.passage); }
      row.p = passageIndex.get(q.passage);
    }
    row.q = intern(q.question);
    if (q._spr) {
      row.a = q.answers;
      if (q.tolerance) row.tol = q.tolerance;
    } else {
      row.o = q.options.map(intern);
      row.c = q.correct;
    }
    row.e = intern(q.explanation);
    if (q.tip) row.tip = q.tip;
    if (q.fig) row.fig = q.fig;
    if (q._hint || (q._why && q._why.some(Boolean))) {
      row.k = internKit([internCode(q._hint || "")].concat(q._why && q._why.some(Boolean) ? q._why.map(internCode) : []));
    }
    return row;
  });

  // Compare with the previous build before overwriting it (see RENAMES above).
  // Positions line up because generation is seeded and new questions are only
  // ever appended, so the common prefix is compared.
  const previous = loadPreviousSection(section);
  if (previous) {
    let renamed = 0, changed = 0;
    const n = Math.min(previous.length, rows.length);
    for (let i = 0; i < n; i++) {
      const old = previous[i];
      if (old.id === rows[i].id) continue;
      changed++;
      const q = merged[i];
      const reformatted = i < baseIds.length && old.id === baseIds[i];
      // A template fixed on purpose (marked _fixed) keeps its positions, so the
      // question at this position is the same question with corrected text.
      const fixedTemplate = merged[i]._fixed && old.topic === (merged[i]._topic || null);
      if (reformatted || fixedTemplate || sameQuestionApartFromFix(old, { topic: q._topic || null, passage: q.passage, question: q.question, options: q.options, correct: q.correct }, section === "math")) {
        addRename(renames, old.id, rows[i].id);
        renamed++;
      } else if (changed - renamed <= 5) {
        console.warn(`  NOTE: ${section}[${i}] changed (${old.id} -> ${rows[i].id}) and is not a pure fix; saved progress on it is dropped.`);
      }
    }
    if (changed) console.log(`  ${section}: ${changed} questions changed since the previous build, ${renamed} recorded as renames`);
    if (previous.length !== rows.length) console.log(`  ${section}: ${rows.length - previous.length} questions appended (${previous.length} -> ${rows.length})`);
  }

  const json = JSON.stringify({ format: DATA_FORMAT, release: DATA_RELEASE, section, count: rows.length, passages, strings, codes, kits, questions: rows });
  const file = path.join(DATA_DIR, section + ".json");
  pendingWrites.push([file, json]);
  dataHash.update(json);
  grandTotal += rows.length;
  const gz = require("zlib").gzipSync(json).length;
  console.log(`  ${(section + ".json").padEnd(14)} ${String(rows.length).padStart(6)} questions  ${String(passages.length).padStart(5)} passages  ${String(strings.length).padStart(6)} strings  ` +
    `${(json.length / 1048576).toFixed(2)} MB  (gzip ${(gz / 1048576).toFixed(2)} MB)`);

  // Frozen legacy map: old positional index -> stable ID.
  const legacyFile = path.join(LEGACY_DIR, section + ".json");
  if (fs.existsSync(legacyFile)) {
    dataHash.update(fs.readFileSync(legacyFile));
  } else if (rows.length === LEGACY_COUNTS[section]) {
    const legacy = JSON.stringify({ format: 1, section, ids: rows.map(r => r.id) });
    pendingWrites.push([legacyFile, legacy]);
    dataHash.update(legacy);
    console.log(`  wrote legacy/${section}.json (${rows.length} old index IDs)`);
  } else {
    console.warn(`  WARNING: legacy/${section}.json is missing and the section no longer has the legacy size ` +
      `(${rows.length} vs ${LEGACY_COUNTS[section]}); NOT regenerating it. Restore it from git.`);
  }
}
console.log("\nTOTAL (hand-written + generated): " + grandTotal);

foldRenames(renames);
const sortedRenames = {};
for (const k of Object.keys(renames).sort()) sortedRenames[k] = renames[k];
const renamesJson = JSON.stringify({ format: 1, ids: sortedRenames });
fs.mkdirSync(DATA_DIR, { recursive: true });
for (const [file, json] of pendingWrites) fs.writeFileSync(file, json);
// Old data paths are removed, never reused (see DATA_RELEASE).
for (const section of Object.keys(output)) {
  for (const f of [path.join(DATA_ROOT, section + ".json")].concat(Array.from({ length: DATA_RELEASE - 3 }, (_, k) => path.join(DATA_ROOT, "v" + (k + 3), section + ".json")))) {
    if (fs.existsSync(f)) { fs.unlinkSync(f); console.log("removed old " + path.relative(__dirname, f)); }
  }
}
for (let r = 3; r < DATA_RELEASE; r++) { try { fs.rmdirSync(path.join(DATA_ROOT, "v" + r)); } catch (_) {} }
fs.writeFileSync(RENAMES_FILE, renamesJson);
dataHash.update(renamesJson);
console.log("legacy/renames.json: " + Object.keys(sortedRenames).length + " renamed IDs");

// Stamp the data version into the service worker so a new build makes
// installed copies fetch fresh data (new cache name) on the next visit.
const dataVersion = dataHash.digest("hex").slice(0, 12);
const swFile = path.join(__dirname, "sw.js");
if (fs.existsSync(swFile)) {
  const sw = fs.readFileSync(swFile, "utf8");
  const re = /const DATA_VERSION = "[^"]*";/;
  if (!re.test(sw)) throw new Error("sw.js has no DATA_VERSION line to update");
  fs.writeFileSync(swFile, sw.replace(re, `const DATA_VERSION = "${dataVersion}";`));
  console.log("sw.js DATA_VERSION = " + dataVersion);
} else {
  console.warn("sw.js not found; DATA_VERSION not stamped");
}
