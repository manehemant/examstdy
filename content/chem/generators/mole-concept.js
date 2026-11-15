#!/usr/bin/env node
/*
 * Seeded generators for chem.basic-concepts numericals (mole concept,
 * empirical formulae, stoichiometry, solution concentration).
 *
 * Each template is a pure function of an integer seed: the same seed always
 * gives the same stem, options and key. Every key is computed here (never
 * typed by hand) and passes through a small dimension checker (Q below), so a
 * key in grams cannot come out of a calculation that ends in moles.
 *
 *   node content/chem/generators/mole-concept.js <template> <seed> [variant]
 *        prints the generated parts as JSON
 *   node content/chem/generators/mole-concept.js --check
 *        regenerates every generated item in content/chem/*.jsonl and fails
 *        if its stem, options or key differ from the file
 *
 * Items record generator: { name: "chem-mole-concept", seed, template }, where
 * template is "<template>" or "<template>:<variant>" (variant num | mcq).
 * RNG: the same LCG as build-bank.js, with the seed scrambled first.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const GENERATOR_NAME = "chem-mole-concept";

// ── RNG (same LCG as build-bank.js) ──────────────────────────
// The seed is scrambled first (and a few values dropped) so that nearby seeds
// such as 1, 2, 3 do not start from nearly equal first draws.
function seedRandom(seed) {
  let s = (Math.imul(seed >>> 0, 2654435761) ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < 4; i++) s = (s * 1664525 + 1013904223) >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function pick(rand, list) { return list[Math.floor(rand() * list.length)]; }

// ── Units: value with dimensions in g, mol, L ────────────────
class Q {
  constructor(v, d) { this.v = v; this.d = Object.assign({ g: 0, mol: 0, L: 0 }, d || {}); }
  mul(o) { o = asQ(o); return new Q(this.v * o.v, { g: this.d.g + o.d.g, mol: this.d.mol + o.d.mol, L: this.d.L + o.d.L }); }
  div(o) { o = asQ(o); return new Q(this.v / o.v, { g: this.d.g - o.d.g, mol: this.d.mol - o.d.mol, L: this.d.L - o.d.L }); }
  add(o) { sameDims(this, o, "add"); return new Q(this.v + o.v, this.d); }
  sub(o) { sameDims(this, o, "sub"); return new Q(this.v - o.v, this.d); }
}
function asQ(x) { return x instanceof Q ? x : new Q(x, {}); }
function sameDims(a, b, op) {
  for (const k of ["g", "mol", "L"]) if (a.d[k] !== b.d[k]) throw new Error(`units: ${op} of ${JSON.stringify(a.d)} and ${JSON.stringify(b.d)}`);
}
const UNITS = {
  "g": { g: 1 }, "mol": { mol: 1 }, "L": { L: 1 }, "g/mol": { g: 1, mol: -1 },
  "mol/L": { mol: 1, L: -1 }, "g/L": { g: 1, L: -1 }, "1": {},
};
function expectUnit(q, unit) {
  const want = Object.assign({ g: 0, mol: 0, L: 0 }, UNITS[unit]);
  for (const k of ["g", "mol", "L"]) if (q.d[k] !== want[k]) throw new Error(`units: key should be ${unit}, got ${JSON.stringify(q.d)}`);
  return q.v;
}
const grams = (v) => new Q(v, { g: 1 });
const moles = (v) => new Q(v, { mol: 1 });
const litres = (v) => new Q(v, { L: 1 });
const gPerMol = (v) => new Q(v, { g: 1, mol: -1 });
const molPerL = (v) => new Q(v, { mol: 1, L: -1 });

// ── Data ─────────────────────────────────────────────────────
// Atomic masses as rounded in NCERT Class 11 Chemistry examples (Cl 35.5).
const AM = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56 };
function molarMass(comp) { let m = 0; for (const [el, n] of Object.entries(comp)) m += AM[el] * n; return m; }
function atomCount(comp) { return Object.values(comp).reduce((a, b) => a + b, 0); }
function massList(els) { return els.map(e => `${e} = ${AM[e]}`).join(", "); }
function amStem(els) { return `(Atomic masses: ${massList(els)}.)`; }

function near(a, b) { return Math.abs(a - b) < 1e-9; }
function isInt(x) { return near(x, Math.round(x)); }
function fmt(x, dp) {
  // Plain decimal without trailing zeros (dp = max decimals).
  const s = (dp === undefined ? +x.toFixed(6) : +x.toFixed(dp)).toString();
  return s;
}
function sci(x, sig) {
  sig = sig || 3;
  const e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / Math.pow(10, e);
  let ms = m.toFixed(sig - 1);
  let ee = e;
  if (parseFloat(ms) >= 10) { ms = (m / 10).toFixed(sig - 1); ee = e + 1; }
  return `${ms} \\times 10^{${ee}}`;
}
// Three significant figures, plain decimal (fix round 3: every option of a
// template prints to the same precision, so the number of decimals is no cue).
// The tiny relative nudge makes exact halves round up (3.125 -> 3.13) even
// when the binary value sits just below the half (fix round 4).
function sig3(x) {
  let s = (Number(x) * (1 + 1e-12)).toPrecision(3);
  if (/e/.test(s)) s = Number(s).toString();
  return s;
}
function round2(x) { return Math.round((x + 1e-12) * 100) / 100; }
function trunc2(x) { return Math.floor((x + 1e-12) * 100) / 100; }

const NA = 6.022e23;

// Shuffle options deterministically, return { options, correct, why }.
function arrange(rand, entries, ascending) {
  // entries: [{ text, value?, why }] with entries[0] the key
  if (entries.length !== 4) throw new Error(`need 4 options, have ${entries.length}`);
  const seen = new Set();
  for (const e of entries) {
    const n = e.text.replace(/\s+/g, "");
    if (seen.has(n)) throw new Error("duplicate option " + e.text);
    seen.add(n);
  }
  let order = entries.map((_, i) => i);
  if (ascending) order.sort((a, b) => entries[a].value - entries[b].value);
  else for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return {
    options: order.map(i => entries[i].text),
    why: order.map(i => i === 0 ? "" : entries[i].why),
    correct: [order.indexOf(0)],
  };
}

// The key plus three distractors drawn at random from a pool of distinct
// misconception values (so the key's place in an ascending list varies).
function choose(rand, key, pool) {
  const out = [key];
  const p = pool.slice();
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (const c of p) {
    if (out.length === 4) break;
    if (!(c.value > 0)) continue;
    if (out.some(e => Math.abs(e.value - c.value) <= 1e-9 * Math.max(1, Math.abs(c.value)) || e.text.replace(/\s+/g, "") === c.text.replace(/\s+/g, ""))) continue;
    out.push(c);
  }
  if (out.length < 4) throw new Error("not enough distinct distractors");
  return out;
}

// Rank-balanced choice (fix round 2, 2026-11-15). Numeric options ship in
// ascending order, so a pool whose misconceptions sit on one side of the key
// fixes the key's rank. Each MCQ pool now has slips on both sides of the key;
// this picks a target rank r (the number of distractors smaller than the key)
// uniformly among the ranks the pool can fill, then draws r distractors from
// below the key and 3 - r from above. Values or texts equal to the key's, and
// repeats, are dropped first.
// opt (fix round 4): lo, hi drop slips outside a plausible range; minGap is
// the smallest relative gap allowed between any two options (key included).
function chooseRanked(rand, key, pool, weights, opt = {}) {
  const lo = opt.lo || 0, hi = opt.hi || Infinity, minGap = opt.minGap || 0;
  const close = (a, b) => Math.abs(a - b) < minGap * Math.max(a, b);
  const norm = (t) => t.replace(/\s+/g, "");
  const p = pool.slice();
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const kept = [];
  for (const c of p) {
    if (!(c.value > 0) || !isFinite(c.value)) continue;
    const same = (e) => Math.abs(e.value - c.value) <= 1e-9 * Math.max(1, Math.abs(c.value)) || norm(e.text) === norm(c.text);
    if (c.value < lo || c.value > hi) continue;
    if (same(key) || kept.some(same) || close(c.value, key.value) || kept.some(e => close(c.value, e.value))) continue;
    kept.push(c);
  }
  const below = kept.filter(c => c.value < key.value), above = kept.filter(c => c.value > key.value);
  if (opt.noChain) return chooseNoChain(rand, key, below, above, weights, opt.pairW);
  const ranks = [0, 1, 2, 3].filter(r => below.length >= r && above.length >= 3 - r);
  if (!ranks.length) throw new Error("not enough distinct distractors on both sides of the key");
  // weights (optional, one per rank 0-3) offset a pool that can fill some
  // ranks less often than others, so that over many seeds each rank is about
  // equally likely (checked by validate-content --sweep).
  const w = ranks.map(k => (weights ? weights[k] : 1));
  let u = rand() * w.reduce((a, b) => a + b, 0), r = ranks[ranks.length - 1];
  for (let i = 0; i < ranks.length; i++) { if (u < w[i]) { r = ranks[i]; break; } u -= w[i]; }
  return [key, ...below.slice(0, r), ...above.slice(0, 3 - r)];
}

// Fix round 6 (chain cue): the key must not be linked to two or more options by
// a simple factor (x2, x3, x10 or their inverses), or "pick the base of the
// chain" finds it with no chemistry. Draws the rank with the weights among the
// ranks that have at least one chain-free set, then a random chain-free set.
const CHAIN_FACTORS = [2, 3, 10];
function linked(a, b) {
  const r = Math.max(a, b) / Math.min(a, b);
  return CHAIN_FACTORS.some(f => Math.abs(r - f) < 0.01 * f);
}
function combos(arr, k) {
  if (k === 0) return [[]];
  const out = [];
  arr.forEach((x, i) => { for (const rest of combos(arr.slice(i + 1), k - 1)) out.push([x, ...rest]); });
  return out;
}
// Fix round 7 (pair cues): besides chains, a lone factor pair gives the key
// away if the key is always the same end of it ("take the smaller of the x2
// pair", "the larger of the x10 pair"). So: sets with two or more factor pairs
// are rejected; each remaining set gets a pair category (n: no pair, d: a pair
// of two distractors, s: the key is the smaller end, l: the key is the larger
// end) and the draw weights rank and category together (MOL_PAIR_WEIGHTS,
// fitted by the seed sweep) so that the key is in about half of the pairs, at
// either end equally often. Sets where the key sits midway between two options
// (arithmetic or geometric), or is the only whole number, or the only
// non-whole number, are rejected.
function pairCat(key, set) {
  const all = [key, ...set];
  const pairs = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (linked(all[i].value, all[j].value)) pairs.push([i, j]);
  if (pairs.length > 1) return null;
  if (!pairs.length) return "n";
  const [i, j] = pairs[0];
  if (i !== 0) return "d";
  return all[j].value > key.value ? "s" : "l";
}
// Which end of the closest pair of options (by ratio) the key is, if any:
// a near-twin slip just above or below the key would otherwise make "the
// smaller (larger) of the two closest options" a rule (fix round 7).
function closestCat(key, set) {
  const all = [key, ...set].slice().sort((p, q) => p.value - q.value);
  let best = Infinity, lo = null, hi = null;
  for (let i = 0; i < 3; i++) { const r = all[i + 1].value / all[i].value; if (r < best) { best = r; lo = all[i]; hi = all[i + 1]; } }
  return lo === key ? "a" : hi === key ? "b" : "x";
}
function evenlySpaced(key, set) {
  const lo = set.filter(c => c.value < key.value), hi = set.filter(c => c.value > key.value);
  for (const a of lo) for (const b of hi) {
    if (Math.abs((a.value + b.value) / 2 - key.value) < 0.02 * key.value) return true;
    if (Math.abs(Math.sqrt(a.value * b.value) - key.value) < 0.02 * key.value) return true;
  }
  return false;
}
function wholeOdd(key, set) {
  const whole = (c) => { const t = c.text.match(/[\d.]+/)[0]; return Math.abs(Number(t) - Math.round(Number(t))) < 1e-9; };
  const kw = whole(key), n = set.filter(whole).length;
  return (kw && n === 0) || (!kw && n === 3);
}
function chooseNoChain(rand, key, below, above, weights, pairW) {
  const cands = [];
  for (let r = 0; r <= 3; r++) {
    if (below.length < r || above.length < 3 - r) continue;
    for (const b of combos(below, r)) for (const a of combos(above, 3 - r)) {
      const set = [...b, ...a];
      const cat = pairCat(key, set);
      if (cat === null || evenlySpaced(key, set) || wholeOdd(key, set)) continue;
      cands.push({ set, r, cat, k: r + cat + closestCat(key, set) });
    }
  }
  const keys = [...new Set(cands.map(c => c.k))].sort();
  if (!keys.length) throw new Error("no admissible distractor set");
  const pw = pairW || { n: 1, d: 1, s: 1, l: 1 };
  // a pair category with weight 0 is never drawn (if nothing else is left, the caller redraws the data)
  const live = keys.filter(k => pw[k[1]] > 0 && !(pw.cat3 && pw.cat3[k] === 0));
  if (!live.length) throw new Error("no admissible distractor set");
  keys.splice(0, keys.length, ...live);
  const w = keys.map(k => (pw.cat3 && pw.cat3[k] !== undefined) ? pw.cat3[k] : (pw.cat && pw.cat[k.slice(0, 2)] !== undefined) ? pw.cat[k.slice(0, 2)] : (weights ? weights[+k[0]] : 1) * pw[k[1]]);
  let u = rand() * w.reduce((x, y) => x + y, 0), pick = keys[keys.length - 1];
  for (let i = 0; i < keys.length; i++) { if (u < w[i]) { pick = keys[i]; break; } u -= w[i]; }
  const from = cands.filter(c => c.k === pick);
  return [key, ...from[Math.floor(rand() * from.length)].set];
}

const NCERT1 = (sec, title) => ({ kind: "ncert", ref: `NCERT Class 11 Chemistry Part I, Unit 1 (Some Basic Concepts of Chemistry), sec. ${sec} ${title}`, url: "https://ncert.nic.in/textbook/pdf/kech101.pdf" });

// ── T1: atoms in a given mass of a molecular substance ───────
const MOLECULES = [
  { tex: "\\ce{H2O}", name: "water", comp: { H: 2, O: 1 }, other: "H" },
  { tex: "\\ce{CO2}", name: "carbon dioxide", comp: { C: 1, O: 2 }, other: "O" },
  { tex: "\\ce{NH3}", name: "ammonia", comp: { N: 1, H: 3 }, other: "H" },
  { tex: "\\ce{CH4}", name: "methane", comp: { C: 1, H: 4 }, other: "H" },
  { tex: "\\ce{C6H12O6}", name: "glucose", comp: { C: 6, H: 12, O: 6 }, other: "C" },
  { tex: "\\ce{C2H5OH}", name: "ethanol", comp: { C: 2, H: 6, O: 1 }, other: "H" },
  { tex: "\\ce{H2SO4}", name: "sulphuric acid", comp: { H: 2, S: 1, O: 4 }, other: "O" },
  { tex: "\\ce{C12H22O11}", name: "sucrose", comp: { C: 12, H: 22, O: 11 }, other: "O" },
];
// MCQ variant only (fix round 4): more molecules and amounts, for more
// distinct stems; the numeric variant keeps its original lists so its items
// regenerate unchanged.
const AIM_MCQ_MOLECULES = MOLECULES.concat([
  { tex: "\\ce{HNO3}", name: "nitric acid", comp: { H: 1, N: 1, O: 3 } },
  { tex: "\\ce{CH3COOH}", name: "acetic acid", comp: { C: 2, H: 4, O: 2 } },
  { tex: "\\ce{C3H8}", name: "propane", comp: { C: 3, H: 8 } },
  { tex: "\\ce{SO2}", name: "sulphur dioxide", comp: { S: 1, O: 2 } },
  { tex: "\\ce{N2O}", name: "nitrous oxide", comp: { N: 2, O: 1 } },
]);
const AIM_MCQ_AMOUNTS = [0.1, 0.2, 0.25, 0.4, 0.5, 0.75, 1.5, 2, 2.5, 3, 4];
// Slips are capped at AIM_CAP (12) times the key either way, which removes some
// slips above the key for heavy molecules; the rank weights are tuned by the
// seed sweep 1-1000.
const AIM_CAP = 12;
const AIM_RANK_WEIGHTS = [1.4, 1, 0.9, 1.1];
function atomsInMass(seed, variant) {
  const rand = seedRandom(seed);
  let mol, n;
  const mcq = variant !== "num";
  for (let tries = 0; ; tries++) {
    mol = pick(rand, mcq ? AIM_MCQ_MOLECULES : MOLECULES);
    n = pick(rand, mcq ? AIM_MCQ_AMOUNTS : [0.25, 0.5, 1.5, 2, 2.5, 3, 4]);
    const M = molarMass(mol.comp);
    if (mcq ? isInt(n * M * 10) : (isInt(n * M) && isInt(n * atomCount(mol.comp)))) break;
    if (tries > 200) throw new Error("atoms-in-mass: no combination");
  }
  const M = gPerMol(molarMass(mol.comp));
  const mass = grams(molarMass(mol.comp) * n);
  const nMol = mass.div(M);                                     // mol
  const nAtoms = nMol.mul(atomCount(mol.comp));                 // mol of atoms
  const keyMolAtoms = expectUnit(nAtoms, "mol");
  const els = Object.keys(mol.comp);
  const molText = `${mol.name}, $${mol.tex}$`;
  const expl = `Molar mass of $${mol.tex}$ $= ${els.map(e => `${mol.comp[e] > 1 ? mol.comp[e] + "(" + AM[e] + ")" : AM[e]}`).join(" + ")} = ${fmt(M.v)}\\ \\text{g mol}^{-1}$. ` +
    `Amount: $n = \\dfrac{${fmt(mass.v)}}{${fmt(M.v)}} = ${fmt(nMol.v)}\\ \\text{mol}$ of molecules. Each molecule has ${atomCount(mol.comp)} atoms, so the amount of atoms is $${fmt(nMol.v)} \\times ${atomCount(mol.comp)} = ${fmt(keyMolAtoms)}\\ \\text{mol}$`;
  const source = [NCERT1("1.8", "Mole Concept and Molar Masses"), NCERT1("1.7.3", "Molecular Mass")];
  if (variant === "num") {
    return {
      qtype: "numeric", topic: "chem.basic-concepts.mole-concept",
      packs: { "jee-main": { level: "easy" } }, difficulty: { label: "easy", toughness: 2 },
      content: { en: {
        stem: `A sample of ${molText}, has a mass of $${fmt(mass.v)}\\ \\text{g}$. The total number of atoms in the sample is $x N_\\text{A}$, where $N_\\text{A}$ is the Avogadro constant. What is the value of $x$? ${amStem(els)}`,
        explanation: expl + `, that is $${fmt(keyMolAtoms)} N_\\text{A}$ atoms. So $x = ${fmt(keyMolAtoms)}$.`,
        hint: "Find the amount of molecules first, then count the atoms in one molecule.",
      } },
      key: { answers: [fmt(keyMolAtoms)], integer: true },
      sources: source,
    };
  }
  // MCQ: number of atoms
  const atoms = keyMolAtoms * NA;
  const pool = [
    { text: `$${sci(nMol.v * NA)}$`, value: nMol.v * NA, why: "This is the number of molecules; each molecule contains several atoms." },
    ...els.filter(e => mol.comp[e] > 1).map(e => ({ text: `$${sci(nMol.v * mol.comp[e] * NA)}$`, value: nMol.v * mol.comp[e] * NA, why: `This counts only the ${e} atoms, not all the atoms in each molecule.` })),
    { text: `$${sci(mass.v * atomCount(mol.comp) * NA)}$`, value: mass.v * atomCount(mol.comp) * NA, why: "This treats the mass in grams as if it were the amount in moles (the molar mass was not used)." },
    { text: `$${sci(nMol.v * NA / atomCount(mol.comp))}$`, value: nMol.v * NA / atomCount(mol.comp), why: "This divides the number of molecules by the atoms per molecule instead of multiplying." },
    { text: `$${sci(nMol.v * els.length * NA)}$`, value: nMol.v * els.length * NA, why: `This counts the ${els.length} kinds of atom (elements) in the formula instead of the ${atomCount(mol.comp)} atoms in each molecule.` },
    { text: `$${sci(mass.v * NA)}$`, value: mass.v * NA, why: "This treats the mass in grams as the amount in moles and then counts molecules, not atoms." },
  ];
  // Electrons counted instead of atoms (a common trap in mole-concept counting questions): always above the key.
  const Z = { H: 1, C: 6, N: 7, O: 8, S: 16 };
  const zSum = els.reduce((t, e) => t + Z[e] * mol.comp[e], 0);
  // Molar mass found ignoring the subscripts (one atom of each element): a wrong formula count.
  const Mflat = els.reduce((t, e) => t + AM[e], 0);
  if (Mflat < M.v) pool.push({ text: `$${sci(mass.v / Mflat * atomCount(mol.comp) * NA)}$`, value: mass.v / Mflat * atomCount(mol.comp) * NA, why: `This finds the molar mass ignoring the subscripts (${els.map(e => AM[e]).join(" + ")} = ${fmt(Mflat)}\\ \\text{g mol}^{-1}$ instead of $${fmt(M.v)}$), so the amount comes out too large.`.replace("(" + els.map(e => AM[e]).join(" + "), "($" + els.map(e => AM[e]).join(" + ")) });
  pool.push({ text: `$${sci(nMol.v * zSum * NA)}$`, value: nMol.v * zSum * NA, why: `This counts electrons (${zSum} per molecule, the sum of the atomic numbers) instead of atoms (${atomCount(mol.comp)} per molecule).` });
  // Amount inverted (molar mass / mass): above the key when n < 1, below it when n > 1.
  const inv = M.v / mass.v * atomCount(mol.comp) * NA;
  pool.push({ text: `$${sci(inv)}$`, value: inv, why: "This divides the molar mass by the mass instead of the mass by the molar mass, so the amount in moles is upside down." });
  // Few molecules give three slips above the key, so the smallest-key rank is weighted up (seed sweep 1-1000).
  const entries = chooseRanked(rand, { text: `$${sci(atoms)}$`, value: atoms, why: "" }, pool, AIM_RANK_WEIGHTS, { lo: atoms / AIM_CAP, hi: atoms * AIM_CAP, minGap: 0.05 });
  const a = arrange(rand, entries, true);
  return {
    qtype: "mcq-single", topic: "chem.basic-concepts.mole-concept",
    packs: { "neet": { level: "easy" }, "jee-main": { level: "easy" } }, difficulty: { label: "easy", toughness: 2 },
    content: { en: {
      stem: `How many atoms in total are present in $${fmt(mass.v)}\\ \\text{g}$ of ${molText}? (Take $N_\\text{A} = 6.022 \\times 10^{23}\\ \\text{mol}^{-1}$; atomic masses: ${massList(els)}.)`,
      options: a.options,
      explanation: expl + `, or $${fmt(keyMolAtoms)} \\times 6.022 \\times 10^{23} = ${sci(atoms)}$ atoms.`,
      hint: "Grams to moles of molecules needs the molar mass; moles of molecules to atoms needs the formula.",
      why: a.why,
    } },
    key: { correct: a.correct },
    sources: source,
  };
}

// ── T2: limiting reagent ─────────────────────────────────────
// r: reactants [A, B] with coefficients, product P (the one asked about).
const REACTIONS = [
  { eq: "2H2 + O2 -> 2H2O", R: [{ tex: "\\ce{H2}", comp: { H: 2 }, c: 2 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 1 }], P: { tex: "\\ce{H2O}", comp: { H: 2, O: 1 }, c: 2 } },
  { eq: "N2 + 3H2 -> 2NH3", R: [{ tex: "\\ce{N2}", comp: { N: 2 }, c: 1 }, { tex: "\\ce{H2}", comp: { H: 2 }, c: 3 }], P: { tex: "\\ce{NH3}", comp: { N: 1, H: 3 }, c: 2 } },
  { eq: "CH4 + 2O2 -> CO2 + 2H2O", R: [{ tex: "\\ce{CH4}", comp: { C: 1, H: 4 }, c: 1 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 2 }], P: { tex: "\\ce{CO2}", comp: { C: 1, O: 2 }, c: 1 } },
  { eq: "2Mg + O2 -> 2MgO", R: [{ tex: "\\ce{Mg}", comp: { Mg: 1 }, c: 2 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 1 }], P: { tex: "\\ce{MgO}", comp: { Mg: 1, O: 1 }, c: 2 } },
  { eq: "C3H8 + 5O2 -> 3CO2 + 4H2O", R: [{ tex: "\\ce{C3H8}", comp: { C: 3, H: 8 }, c: 1 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 5 }], P: { tex: "\\ce{H2O}", comp: { H: 2, O: 1 }, c: 4 } },
  { eq: "4Al + 3O2 -> 2Al2O3", R: [{ tex: "\\ce{Al}", comp: { Al: 1 }, c: 4 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 3 }], P: { tex: "\\ce{Al2O3}", comp: { Al: 2, O: 3 }, c: 2 } },
];
// ── T2 MCQ: limiting reagent and product mass (fix round 4) ──
// Each option names a limiting reagent and a mass of product; two options name
// each reactant, so naming the right reagent halves the field and the mass
// decides. Rules, all checked here for every draw:
//  - conservation of mass: no option's product mass exceeds the total mass of
//    the reactants. That is why the MCQ uses only reactions with two or more
//    products, asking for one of them, with the excess factor limited so that
//    the excess reactant taken as limiting still gives a possible mass
//    (single-product reactions such as 2Mg + O2 -> 2MgO always break this);
//  - every option prints to 3 significant figures, and the key is often not a
//    whole number;
//  - options are at least 5% apart;
//  - the key's rank among the four masses is drawn with weights (seed sweep).
//    The core misconception, the excess reactant taken as limiting with the
//    product mass it would give, is always above the key, so it is present
//    whenever the drawn rank leaves room for it (ranks 0-2); when the key is
//    to be the largest mass, both options naming the excess reactant carry a
//    second slip instead.
// The numeric variant keeps REACTIONS and its own draws, so its items do not change.
const LR_MCQ_REACTIONS = [
  { eq: "CH4 + 2O2 -> CO2 + 2H2O", R: [{ tex: "\\ce{CH4}", comp: { C: 1, H: 4 }, c: 1 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 2 }], P: { tex: "\\ce{CO2}", comp: { C: 1, O: 2 }, c: 1 } },
  { eq: "CH4 + 2O2 -> CO2 + 2H2O", R: [{ tex: "\\ce{CH4}", comp: { C: 1, H: 4 }, c: 1 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 2 }], P: { tex: "\\ce{H2O}", comp: { H: 2, O: 1 }, c: 2 } },
  { eq: "C3H8 + 5O2 -> 3CO2 + 4H2O", R: [{ tex: "\\ce{C3H8}", comp: { C: 3, H: 8 }, c: 1 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 5 }], P: { tex: "\\ce{H2O}", comp: { H: 2, O: 1 }, c: 4 } },
  { eq: "2C2H6 + 7O2 -> 4CO2 + 6H2O", R: [{ tex: "\\ce{C2H6}", comp: { C: 2, H: 6 }, c: 2 }, { tex: "\\ce{O2}", comp: { O: 2 }, c: 7 }], P: { tex: "\\ce{H2O}", comp: { H: 2, O: 1 }, c: 6 } },
  { eq: "Fe2O3 + 3CO -> 2Fe + 3CO2", R: [{ tex: "\\ce{Fe2O3}", comp: { Fe: 2, O: 3 }, c: 1 }, { tex: "\\ce{CO}", comp: { C: 1, O: 1 }, c: 3 }], P: { tex: "\\ce{Fe}", comp: { Fe: 1 }, c: 2 } },
  { eq: "CaCO3 + 2HCl -> CaCl2 + H2O + CO2", R: [{ tex: "\\ce{CaCO3}", comp: { Ca: 1, C: 1, O: 3 }, c: 1 }, { tex: "\\ce{HCl}", comp: { H: 1, Cl: 1 }, c: 2 }], P: { tex: "\\ce{CO2}", comp: { C: 1, O: 2 }, c: 1 } },
  { eq: "CaCO3 + 2HCl -> CaCl2 + H2O + CO2", R: [{ tex: "\\ce{CaCO3}", comp: { Ca: 1, C: 1, O: 3 }, c: 1 }, { tex: "\\ce{HCl}", comp: { H: 1, Cl: 1 }, c: 2 }], P: { tex: "\\ce{CaCl2}", comp: { Ca: 1, Cl: 2 }, c: 1 } },
  { eq: "2NaOH + H2SO4 -> Na2SO4 + 2H2O", R: [{ tex: "\\ce{NaOH}", comp: { Na: 1, O: 1, H: 1 }, c: 2 }, { tex: "\\ce{H2SO4}", comp: { H: 2, S: 1, O: 4 }, c: 1 }], P: { tex: "\\ce{Na2SO4}", comp: { Na: 2, S: 1, O: 4 }, c: 1 } },
];
const LR_CORE_BOOST = 4;
const LR_CAT_WEIGHTS = { "0KL": 0.2, "0KE": 0.22, "1LE": 0.08, "1EL": 0.28, "1EE": 0.3, "2LE": 0.33, "2EL": 24, "2EE": 0.41, "3LK": 50, "3EK": 50 }; // fitted by the seed sweep 1-1000 (fix round 5)
function limitingMcq(seed) {
  const rand = seedRandom(seed);
  for (let tries = 0; tries < 400; tries++) {
    const r = pick(rand, LR_MCQ_REACTIONS);
    const L = Math.floor(rand() * 2), E = 1 - L;
    const k = pick(rand, [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1, 1.2, 1.5]);
    const f = pick(rand, [1.25, 1.5, 2, 2.5, 3]);
    const u = [0, 1].map(i => r.R[i].c * molarMass(r.R[i].comp));   // g per unit of the equation
    const m = [0, 1].map(i => u[i] * k * (i === L ? 1 : f));
    if (!m.every(x => isInt(x * 10) && x >= 1 && x < 400)) continue;
    const Ms = [0, 1].map(i => gPerMol(molarMass(r.R[i].comp)));
    const MP = gPerMol(molarMass(r.P.comp));
    const massR = m.map(grams);
    const nR = [0, 1].map(i => massR[i].div(Ms[i]));
    const extent = [0, 1].map(i => nR[i].div(r.R[i].c));
    if (!(extent[L].v < extent[E].v)) continue;
    const nP = extent[L].mul(r.P.c);
    const mP = expectUnit(nP.mul(MP), "g");
    if (Math.abs(Number(sig3(mP)) - mP) > 1e-9) continue;           // key exact at 3 s.f.
    const total = m[0] + m[1];
    const slips = (i) => {
      const out = [
        [expectUnit(nR[i].mul(MP), "g"), `takes the moles of $${r.R[i].tex}$ as the moles of $${r.P.tex}$, ignoring the ${r.R[i].c}:${r.P.c} ratio`],
        [expectUnit(nR[i].mul(r.R[i].c / r.P.c).mul(MP), "g"), `uses the mole ratio upside down (${r.P.c}:${r.R[i].c} instead of ${r.R[i].c}:${r.P.c})`],
        [expectUnit(extent[i].mul(r.P.c).mul(Ms[i]), "g"), `finds the moles of $${r.P.tex}$ and then multiplies by the molar mass of $${r.R[i].tex}$ instead of $${r.P.tex}$`],
      ];
      if (r.P.c > 1 && r.R[i].c > 1) out.push([expectUnit(extent[i].mul(MP), "g"), `divides the moles of $${r.R[i].tex}$ by its coefficient and does not multiply by the coefficient ${r.P.c} of $${r.P.tex}$`]);
      if (r.R[i].c > 1) out.push([expectUnit(nR[i].mul(r.P.c).mul(MP), "g"), `multiplies the moles of $${r.R[i].tex}$ by the coefficient ${r.P.c} of $${r.P.tex}$ and does not divide by the coefficient ${r.R[i].c} of $${r.R[i].tex}$`]);
      // all products together: the mass of reactants used up (only below the
      // total reactant mass when i is the true limiting reagent)
      out.push([extent[i].v * (u[0] + u[1]), `gives the mass of all the products together (the mass of reactants used up), not the mass of $${r.P.tex}$ alone`]);
      return out.filter(([v]) => !near(v, i === L ? mP : -1));
    };
    const wrongE = expectUnit(extent[E].mul(r.P.c).mul(MP), "g");
    const ok = (v) => v > 0 && Number(sig3(v)) < total;
    const gapOk = (vals) => vals.every((a, i) => vals.every((b, j) => i === j || Math.abs(a - b) >= 0.05 * Math.max(a, b)));
    const Lpool = slips(L).filter(([v]) => ok(v));
    const Epool = (ok(wrongE) ? [[wrongE, null]] : []).concat(slips(E).filter(([v]) => ok(v)));
    // all option sets: one L slip, two E entries
    const sets = [];
    for (const a of Lpool) for (let i = 0; i < Epool.length; i++) for (let j = i + 1; j < Epool.length; j++) {
      const vals = [mP, a[0], Epool[i][0], Epool[j][0]];
      if (!gapOk(vals) || new Set(vals.map(sig3)).size < 4) continue;
      sets.push({ a, e: [Epool[i], Epool[j]], rank: vals.slice(1).filter(v => v < mP).length, core: Epool[i][1] === null || Epool[j][1] === null });
    }
    // Fix round 5: each option set gets a category: the key's rank among the
    // four masses, and which option holds the smallest and the largest mass
    // (K key, L the right-reagent slip, E an excess-reagent option). The draw
    // picks a category the pool can fill, with weights fitted by the seed
    // sweep so that the key's rank is about uniform and the rules "take the
    // reagent with the smallest (or largest) mass and choose its other option"
    // are right about a quarter of the time, as by chance.
    const roleOf = (set, pickMax) => {
      const vals = [[mP, "K"], [set.a[0], "L"], [set.e[0][0], "E"], [set.e[1][0], "E"]];
      vals.sort((x, y) => x[0] - y[0]);
      return (pickMax ? vals[3] : vals[0])[1];
    };
    for (const s of sets) s.cat = s.rank + roleOf(s, false) + roleOf(s, true);
    const cats = [...new Set(sets.map(s => s.cat))].sort();
    if (!cats.length) continue;
    // categories that can show the core misconception are favoured (LR_CORE_BOOST)
    const w = cats.map(c => (LR_CAT_WEIGHTS[c] || 0.01) * (sets.some(s => s.cat === c && s.core) ? LR_CORE_BOOST : 1));
    let uu = rand() * w.reduce((x, y) => x + y, 0), cat = cats[cats.length - 1];
    for (let i = 0; i < cats.length; i++) { if (uu < w[i]) { cat = cats[i]; break; } uu -= w[i]; }
    let pickFrom = sets.filter(s => s.cat === cat);
    if (pickFrom.some(s => s.core)) pickFrom = pickFrom.filter(s => s.core);
    const S = pickFrom[Math.floor(rand() * pickFrom.length)];
    const opt = (i, v) => `$${r.R[i].tex}$; $${sig3(v)}\\ \\text{g}$`;
    const excessWhy = `moles divided by coefficient are $${fmt(nR[E].v)}/${r.R[E].c} = ${fmt(extent[E].v)}$ for $${r.R[E].tex}$ but only $${fmt(nR[L].v)}/${r.R[L].c} = ${fmt(extent[L].v)}$ for $${r.R[L].tex}$, so $${r.R[E].tex}$ is in excess`;
    const eWhy = ([v, w2]) => w2 === null
      ? `This assumes $${r.R[E].tex}$ is used up; ${excessWhy}. The mass is what $${r.R[E].tex}$ would give if it ran out first.`
      : `This takes $${r.R[E].tex}$, the reactant in excess, as the limiting reagent and also ${w2}.`;
    const entries = [
      { text: opt(L, mP), why: "" },
      { text: opt(L, S.a[0]), why: `The limiting reagent is right, but this ${S.a[1]}.` },
      { text: opt(E, S.e[0][0]), why: eWhy(S.e[0]) },
      { text: opt(E, S.e[1][0]), why: eWhy(S.e[1]) },
    ];
    const a = arrange(rand, entries, false);
    const els = [...new Set([...Object.keys(r.R[0].comp), ...Object.keys(r.R[1].comp), ...Object.keys(r.P.comp)])];
    const expl = `Moles taken: $${r.R[0].tex}$: $${fmt(m[0])}/${fmt(Ms[0].v)} = ${fmt(nR[0].v)}\\ \\text{mol}$; $${r.R[1].tex}$: $${fmt(m[1])}/${fmt(Ms[1].v)} = ${fmt(nR[1].v)}\\ \\text{mol}$. ` +
      `Dividing by the coefficients gives ${fmt(extent[0].v)} and ${fmt(extent[1].v)}, so $${r.R[L].tex}$ is the limiting reagent. ` +
      `It gives $${fmt(nR[L].v)} \\times \\tfrac{${r.P.c}}{${r.R[L].c}} = ${fmt(nP.v)}\\ \\text{mol}$ of $${r.P.tex}$, which is $${fmt(nP.v)} \\times ${fmt(MP.v)} = ${sig3(mP)}\\ \\text{g}$.`;
    return {
      qtype: "mcq-single", topic: "chem.basic-concepts.stoichiometry",
      packs: { "neet": { level: "medium" }, "jee-main": { level: "easy" } }, difficulty: { label: "medium", toughness: 3 },
      content: { en: {
        stem: `For the reaction $\\ce{${r.eq}}$, a mixture of $${fmt(m[0])}\\ \\text{g}$ of $${r.R[0].tex}$ and $${fmt(m[1])}\\ \\text{g}$ of $${r.R[1].tex}$ reacts until one reactant is used up. Which reactant is the limiting reagent, and what mass of $${r.P.tex}$ is formed? ${amStem(els)}`,
        options: a.options, explanation: expl,
        hint: "Find which reactant runs out first; only that one fixes how much product forms.",
        why: a.why,
      } },
      key: { correct: a.correct },
      sources: [NCERT1("1.10.1", "Limiting Reagent"), NCERT1("1.10", "Stoichiometry and Stoichiometric Calculations")],
    };
  }
  throw new Error("limiting mcq: no valid draw");
}

function limitingReagent(seed, variant) {
  if (variant !== "num") return limitingMcq(seed);
  const rand = seedRandom(seed);
  let r, L, k, f;
  for (let tries = 0; ; tries++) {
    r = pick(rand, REACTIONS);
    L = Math.floor(rand() * 2);
    k = pick(rand, [0.25, 0.5, 1, 1.5, 2, 2.5]);
    f = pick(rand, [1.25, 1.5, 2, 3]);
    const mL = r.R[L].c * k * molarMass(r.R[L].comp), mE = r.R[1 - L].c * k * f * molarMass(r.R[1 - L].comp);
    const mP = r.P.c * k * molarMass(r.P.comp);
    if (isInt(mL * 10) && isInt(mE * 10) && isInt(mP) && mL < 400 && mE < 400) break;
    if (tries > 500) throw new Error("limiting: no combination");
  }
  const E = 1 - L;
  const MA = gPerMol(molarMass(r.R[0].comp)), MB = gPerMol(molarMass(r.R[1].comp)), MP = gPerMol(molarMass(r.P.comp));
  const Ms = [MA, MB];
  const massR = [0, 1].map(i => grams(r.R[i].c * k * (i === L ? 1 : f) * Ms[i].v));
  const nR = [0, 1].map(i => massR[i].div(Ms[i]));
  const extent = [0, 1].map(i => nR[i].div(r.R[i].c)); // mol
  if (!(extent[L].v < extent[E].v)) throw new Error("limiting: wrong reagent");
  const nP = extent[L].mul(r.P.c);
  const mP = expectUnit(nP.mul(MP), "g");
  const els = [...new Set([...Object.keys(r.R[0].comp), ...Object.keys(r.R[1].comp), ...Object.keys(r.P.comp)])];
  const eq = `$\\ce{${r.eq}}$`;
  const expl = `Moles taken: $${r.R[0].tex}$: $${fmt(massR[0].v)}/${fmt(MA.v)} = ${fmt(nR[0].v)}\\ \\text{mol}$; $${r.R[1].tex}$: $${fmt(massR[1].v)}/${fmt(MB.v)} = ${fmt(nR[1].v)}\\ \\text{mol}$. ` +
    `Dividing by the coefficients gives ${fmt(extent[0].v)} and ${fmt(extent[1].v)}, so $${r.R[L].tex}$ is the limiting reagent. ` +
    `It gives $${fmt(nR[L].v)} \\times \\tfrac{${r.P.c}}{${r.R[L].c}} = ${fmt(nP.v)}\\ \\text{mol}$ of $${r.P.tex}$, which is $${fmt(nP.v)} \\times ${fmt(MP.v)} = ${fmt(mP)}\\ \\text{g}$.`;
  const stemCore = `For the reaction ${eq}, a mixture of $${fmt(massR[0].v)}\\ \\text{g}$ of $${r.R[0].tex}$ and $${fmt(massR[1].v)}\\ \\text{g}$ of $${r.R[1].tex}$ reacts until one reactant is used up.`;
  const source = [NCERT1("1.10.1", "Limiting Reagent"), NCERT1("1.10", "Stoichiometry and Stoichiometric Calculations")];
  if (variant === "num") {
    return {
      qtype: "numeric", topic: "chem.basic-concepts.stoichiometry",
      packs: { "jee-main": { level: "medium" } }, difficulty: { label: "medium", toughness: 3 },
      content: { en: {
        stem: `${stemCore} What mass of $${r.P.tex}$, in grams, is formed? ${amStem(els)}`,
        explanation: expl,
        hint: "Compare moles of each reactant divided by its coefficient; the smaller one runs out first.",
      } },
      key: { answers: [fmt(mP)], integer: true, unit: "g" },
      sources: source,
    };
  }
}

// ── T3: molarity ─────────────────────────────────────────────
const SOLUTES = [
  // slip: a wrong molar mass a student plausibly uses (MCQ distractor, always
  // smaller than the true molar mass, so it gives a molarity above the key).
  { tex: "\\ce{NaOH}", name: "sodium hydroxide", comp: { Na: 1, O: 1, H: 1 }, ions: { n: 2, text: "$\\ce{Na+}$ and $\\ce{OH-}$" }, slip: { M: 23, why: "This takes the molar mass of $\\ce{NaOH}$ as 23, the atomic mass of sodium alone, leaving out the hydroxide (it is 40)." }, slip3: { M: 17, why: "This takes the molar mass of $\\ce{NaOH}$ as 17, that of the hydroxide group alone, leaving out the sodium (it is 40)." } },
  { tex: "\\ce{KOH}", name: "potassium hydroxide", comp: { K: 1, O: 1, H: 1 }, ions: { n: 2, text: "$\\ce{K+}$ and $\\ce{OH-}$" }, slip: { M: 39, why: "This takes the molar mass of $\\ce{KOH}$ as 39, the atomic mass of potassium alone, leaving out the hydroxide (it is 56)." }, slip3: { M: 17, why: "This takes the molar mass of $\\ce{KOH}$ as 17, that of the hydroxide group alone, leaving out the potassium (it is 56)." } },
  { tex: "\\ce{NaCl}", name: "sodium chloride", comp: { Na: 1, Cl: 1 }, ions: { n: 2, text: "$\\ce{Na+}$ and $\\ce{Cl-}$" }, slip: { M: 23, why: "This takes the molar mass of $\\ce{NaCl}$ as 23, leaving out the chlorine (it is $23 + 35.5 = 58.5\\ \\text{g mol}^{-1}$)." }, slip2: { M: 94, why: "This writes chlorine as $\\ce{Cl2}$ in the formula unit, giving $23 + 71 = 94\\ \\text{g mol}^{-1}$ instead of 58.5." }, slip3: { M: 35.5, why: "This takes the molar mass of $\\ce{NaCl}$ as 35.5, the atomic mass of chlorine alone, leaving out the sodium (it is 58.5)." } },
  { tex: "\\ce{C6H12O6}", name: "glucose", comp: { C: 6, H: 12, O: 6 }, slip: { M: 30, why: "This uses the empirical formula mass of $\\ce{CH2O}$ (30) instead of the molar mass of glucose (180)." }, slip2: { M: 168, why: "This takes the molar mass of glucose as $72 + 96 = 168\\ \\text{g mol}^{-1}$, leaving out the hydrogen." } },
  { tex: "\\ce{CO(NH2)2}", name: "urea", comp: { C: 1, O: 1, N: 2, H: 4 }, slip: { M: 44, why: "This reads the formula as $\\ce{CONH2}$ (44), ignoring the subscript 2 outside the bracket (urea is 60)." }, slip2: { M: 56, why: "This takes the molar mass of urea as $12 + 16 + 28 = 56\\ \\text{g mol}^{-1}$, leaving out the hydrogen." } },
];
const MAX_M = 10, MIN_M = 0.001, MOL_CAP = 25;
// MCQ solutes (fix round 7): ionic only. For glucose and urea every plausible
// slip above the key is either the near-twin "leaving out H" value (7% above
// the key, which made "the smaller of the two closest options" right 60-80% of
// the time) or a x10 "moles only" partner, so no cue-free option set exists
// with the key at every rank. The numeric variant keeps all five solutes.
const MOL_MCQ_SOLUTES = SOLUTES.filter(x => x.ions);
// Pair-category weights per solute (n none, d distractor pair, s key smaller
// end, l key larger end), fitted by the seed sweep 1-1000 (fix round 7).
const MOL_PAIR_WEIGHTS = {
  // Ionic solutes only (the MCQ uses no others). Sets where the key is either
  // end of a factor pair are not drawn (s, l: 0): the moles-of-ions slip made
  // the key the smaller end of a x2 pair 94 percent of the time. cat3 holds
  // weights per (key rank, pair category, closest-pair category: x key not in
  // the closest pair, a key its smaller end, b key its larger end), fitted by
  // the seed sweep so that rank and closest-pair position are both near chance.
  "sodium hydroxide": { n: 1, d: 1, s: 0, l: 0, cat3: { "0nx": 8.607, "0na": 200, "0nb": 200, "0dx": 35.821, "0da": 200, "0db": 200, "1nx": 0.001, "1na": 6.615, "1nb": 16.275, "1dx": 200, "1da": 19.42, "1db": 15.083, "2nx": 2.949, "2na": 0.001, "2nb": 11.006, "2dx": 200, "2da": 0.001, "2db": 1.029, "3nx": 3.86, "3na": 200, "3nb": 200, "3dx": 0.001, "3da": 200, "3db": 200 } },
  "potassium hydroxide": { n: 1, d: 1, s: 0, l: 0, cat3: { "0nx": 12.27, "0na": 0.856, "0nb": 200, "0dx": 200, "0da": 73.314, "0db": 73.314, "1nx": 7.7, "1na": 0.001, "1nb": 0.212, "1dx": 200, "1da": 73.314, "1db": 73.314, "2nx": 0.031, "2na": 0.006, "2nb": 0.101, "2dx": 200, "2da": 0.219, "2db": 0.004, "3nx": 0.033, "3na": 200, "3nb": 200, "3dx": 0.006, "3da": 73.314, "3db": 0.006 } },
  "sodium chloride": { n: 1, d: 1, s: 0, l: 0, cat3: { "0nx": 0.154, "0na": 200, "0nb": 200, "0dx": 200, "0da": 3.954, "0db": 3.954, "1nx": 0.09, "1na": 0.072, "1nb": 0.225, "1dx": 200, "1da": 3.954, "1db": 0.045, "2nx": 0.259, "2na": 0.059, "2nb": 0.038, "2dx": 200, "2da": 3.954, "2db": 0.01, "3nx": 0.207, "3na": 200, "3nb": 0.062, "3dx": 0.008, "3da": 3.954, "3db": 0.058 } },
  "glucose": { n: 1, d: 1, s: 0, l: 0 }, "urea": { n: 1, d: 1, s: 0, l: 0 },
};
const MOL_RANK_WEIGHTS = { "sodium hydroxide": [12, 1, 1, 1.5], "potassium hydroxide": [12, 1, 1, 1.5], "sodium chloride": [1, 1, 1, 1], "glucose": [12, 0.65, 1, 1.25], "urea": [6, 0.65, 0.9, 1.5] }; // per solute, tuned by the seed sweep 1-1000 (fix round 6)
function molarityOnce(rand, variant) {
  let s, M, V;
  for (let tries = 0; ; tries++) {
    s = pick(rand, variant === "num" ? SOLUTES : MOL_MCQ_SOLUTES);
    M = pick(rand, [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.2, 1.5, 2]);
    V = pick(rand, [100, 200, 250, 400, 500, 750]);
    const m = M * (V / 1000) * molarMass(s.comp);
    if (isInt(m * 10) && m >= 1 && (variant !== "num" || isInt(m))) break;
    if (tries > 500) throw new Error("molarity: no combination");
  }
  const Mw = gPerMol(molarMass(s.comp));
  const vol = litres(V / 1000);
  const conc = molPerL(M);
  const mass = expectUnit(conc.mul(vol).mul(Mw), "g");
  const n = conc.mul(vol);
  const els = Object.keys(s.comp);
  const source = [NCERT1("1.10.2", "Reactions in Solutions (molarity)")];
  if (variant === "num") {
    return {
      qtype: "numeric", topic: "chem.basic-concepts.stoichiometry",
      packs: { "jee-main": { level: "easy" } }, difficulty: { label: "easy", toughness: 2 },
      content: { en: {
        stem: `What mass of ${s.name}, $${s.tex}$, in grams, is needed to make $${V}\\ \\text{mL}$ of a $${fmt(M)}\\ \\text{M}$ aqueous solution? ${amStem(els)}`,
        explanation: `Moles needed: $n = MV = ${fmt(M)}\\ \\text{mol L}^{-1} \\times ${fmt(vol.v)}\\ \\text{L} = ${fmt(n.v)}\\ \\text{mol}$. Molar mass of $${s.tex}$ $= ${fmt(Mw.v)}\\ \\text{g mol}^{-1}$, so the mass is $${fmt(n.v)} \\times ${fmt(Mw.v)} = ${fmt(mass)}\\ \\text{g}$.`,
        hint: "Molarity times volume in litres gives moles of solute.",
      } },
      key: { answers: [fmt(mass)], integer: true, unit: "g" },
      sources: source,
    };
  }
  // MCQ: given mass and volume, find molarity
  const nQ = grams(mass).div(Mw);
  const key = expectUnit(nQ.div(vol), "mol/L");
  const perML = key / 1000;                      // used V in mL
  const gL = expectUnit(grams(mass).div(vol), "g/L"); // g/L mistaken for mol/L
  const molesOnly = nQ.v;                        // forgot to divide by volume
  const timesV = nQ.v * vol.v;                   // multiplied by the volume instead of dividing (mol L, a wrong unit)
  const inverted = Mw.v / mass / vol.v;          // n = M/m instead of m/M
  const Mt = (x) => `$${sig3(x)}\\ \\text{M}$`;
  const pool = [
    { text: Mt(perML), value: perML, why: "This divides by the volume in millilitres instead of litres." },
    { text: Mt(gL), value: gL, why: "This is the concentration in grams per litre, not moles per litre." },
    { text: Mt(molesOnly), value: molesOnly, why: "This is the amount of solute in moles; it has not been divided by the volume." },
    { text: Mt(timesV), value: timesV, why: "This multiplies the moles by the volume in litres instead of dividing by it." },
    { text: Mt(inverted), value: inverted, why: `This divides the molar mass by the mass (${fmt(Mw.v)}/${fmt(mass)}) instead of the mass by the molar mass.` },
  ];
  for (const sl of [s.slip, s.slip2, s.slip3]) if (sl) {
    const wrong = mass / sl.M / vol.v;
    pool.push({ text: Mt(wrong), value: wrong, why: sl.why });
  }
  pool.push({ text: Mt(mass / V), value: mass / V, why: `This divides the mass in grams by the volume in millilitres (${fmt(mass)}/${V}), a concentration in g/mL, not mol/L.` });
  if (s.ions) pool.push({ text: Mt(key * s.ions.n), value: key * s.ions.n, why: `This counts the moles of ions (${s.ions.text}) instead of the moles of $${s.tex}$ formula units.` });
  // Slips above 10 M or below 0.001 M are implausible and easy to strike out, and
  // options closer than 5% to each other read as near-duplicates: both dropped.
  const entries = chooseRanked(rand, { text: Mt(key), value: key, why: "" }, pool, MOL_RANK_WEIGHTS[s.name], { lo: Math.max(MIN_M, key / MOL_CAP), hi: Math.min(MAX_M, key * MOL_CAP), minGap: 0.05, noChain: true, pairW: MOL_PAIR_WEIGHTS[s.name] });
  const a = arrange(rand, entries, true);
  return {
    qtype: "mcq-single", topic: "chem.basic-concepts.stoichiometry",
    packs: { "neet": { level: "easy" }, "jee-main": { level: "easy" } }, difficulty: { label: "easy", toughness: 2 },
    content: { en: {
      stem: `$${fmt(mass)}\\ \\text{g}$ of ${s.name}, $${s.tex}$, is dissolved in water and the solution is made up to $${V}\\ \\text{mL}$. What is the molarity of the solution? ${amStem(els)}`,
      options: a.options,
      explanation: `Molar mass of $${s.tex}$ $= ${fmt(Mw.v)}\\ \\text{g mol}^{-1}$, so $n = ${fmt(mass)}/${fmt(Mw.v)} = ${fmt(nQ.v)}\\ \\text{mol}$. Molarity $= n/V = ${fmt(nQ.v)}/${fmt(vol.v)} = ${sig3(key)}\\ \\text{mol L}^{-1}$.`,
      hint: "Molarity is moles of solute per litre of solution.",
      why: a.why,
    } },
    key: { correct: a.correct },
    sources: source,
  };
}

// Fix round 7: when no admissible distractor set exists for the drawn data
// (pair, spacing and whole-number screens), draw new data from the same
// stream; the first attempt is unchanged, so earlier items regenerate as before.
// molarity:mcq is DISABLED for batch 1 (fix round 8, 2026-11-15;
// reports/content/2026-11-15-chem-fix7-change-audit.md). After seven fix
// rounds the sorted-numeric option sets kept leaking the key (doubles and
// chains, near-twins, x2/x10 pair ends, and finally precision: the key was the
// "largest round option" in 86-88% of draws). No batch-1 item uses it: its two
// items became molarity:num items. The code is kept for batch 2.
// TODO (batch 2) before re-enabling:
//   - a cue-precision rule: options must not differ in "roundness" (number of
//     significant non-zero digits) in a way that singles out the key;
//   - CHAIN_FACTORS to include 4 and 5 (x4 and x5 pairs were found);
//   - a largest-gap rule (no "strike the low or high outlier" option);
//   - sweep and fit on out-of-sample seeds (e.g. fit on 1-3000, check on
//     10001-11000): the per-solute cat3 weights in MOL_PAIR_WEIGHTS are overfitted;
//   - consider a different question form (mass or volume asked) for covalent solutes.
// Set CHEM_ENABLE_MOLARITY_MCQ=1 to generate it for that work.
function molarity(seed, variant) {
  if (variant !== "num" && !process.env.CHEM_ENABLE_MOLARITY_MCQ) throw new Error("molarity:mcq is disabled for batch 1 (see TODO above molarity())");
  const rand = seedRandom(seed);
  for (let attempt = 0; ; attempt++) {
    try { return molarityOnce(rand, variant); } catch (e) {
      if (!/no admissible distractor set/.test(e.message) || attempt > 50) throw e;
    }
  }
}

// ── T4: thermal decomposition of a two-component mixture (JEE Advanced) ──
const MIXTURES = [
  {
    id: "ca-mg-carbonate",
    A: { tex: "\\ce{CaCO3}", comp: { Ca: 1, C: 1, O: 3 } }, B: { tex: "\\ce{MgCO3}", comp: { Mg: 1, C: 1, O: 3 } },
    eqs: "$\\ce{CaCO3 -> CaO + CO2}$ and $\\ce{MgCO3 -> MgO + CO2}$",
    lossA: 44 / 100, lossB: 44 / 84, // g of CO2 lost per g of A, B
    lossText: "Each carbonate loses one $\\ce{CO2}$ ($44\\ \\text{g mol}^{-1}$) per formula unit",
    els: ["C", "O", "Mg", "Ca"],
  },
  {
    id: "bicarbonate-carbonate",
    A: { tex: "\\ce{NaHCO3}", comp: { Na: 1, H: 1, C: 1, O: 3 } }, B: { tex: "\\ce{Na2CO3}", comp: { Na: 2, C: 1, O: 3 } },
    eqs: "$\\ce{2NaHCO3 -> Na2CO3 + H2O + CO2}$, while $\\ce{Na2CO3}$ does not decompose",
    lossA: 62 / 168, lossB: 0, // 2 x 84 g NaHCO3 lose 18 + 44 = 62 g
    lossText: "Two $\\ce{NaHCO3}$ ($2 \\times 84 = 168\\ \\text{g}$) lose $\\ce{H2O + CO2}$ ($18 + 44 = 62\\ \\text{g}$)",
    els: ["H", "C", "O", "Na"],
  },
];
// The CaCO3/MgCO3 pair is ill-conditioned: the two loss fractions (44/100 and
// 44/84) differ by only 0.084, so the answer is about 12 times as sensitive to
// rounding as the data. That variant therefore uses exact data only: the
// mixture mass m and the whole-number percentage w are chosen so that the
// residue is an exact 3-decimal number (21 | m(100 - w) and 5 | m w), and the
// answer is the whole number w. Checked by script (fix round 2026-11-13): over
// all 26 allowed (m, w) pairs, rounding every intermediate to 4 significant
// figures moves the result by at most 0.25, and rounding 40/84 to 0.476 by at
// most 0.19, so the nearest whole number is always w.
const CA_MG_EXACT = [];
for (const m of [5, 6, 8, 10, 12, 15, 20]) for (let w = 15; w <= 85; w++) if ((m * (100 - w)) % 21 === 0 && (m * w) % 5 === 0) CA_MG_EXACT.push([m, w]);

function mixtureDecomposition(seed) {
  const rand = seedRandom(seed);
  const mx = pick(rand, MIXTURES);
  if (mx.id === "ca-mg-carbonate") return caMgExact(rand, mx);
  const m = pick(rand, [5, 6, 8, 10, 12, 15, 20]);
  const wTrue = 0.15 + Math.floor(rand() * 71) / 100; // 0.15..0.85
  // mass lost, stated to 2 decimals; the key is computed from the stated numbers
  const lossStated = round2(m * (wTrue * mx.lossA + (1 - wTrue) * mx.lossB));
  const mass = grams(m), loss = grams(lossStated);
  // a*lossA + (m - a)*lossB = loss  ->  a = (loss - m lossB) / (lossA - lossB)
  const a = loss.sub(mass.mul(mx.lossB)).div(mx.lossA - mx.lossB);
  const pct = expectUnit(a.div(mass), "1") * 100;
  const residue = m - lossStated;
  if (!(pct > 0 && pct < 100)) throw new Error("mixture: bad percent");
  const ans = round2(pct);
  const stem = `A $${m}\\ \\text{g}$ mixture of $\\ce{NaHCO3}$ and $\\ce{Na2CO3}$ is heated until its mass is constant. The change is ${mx.eqs}. The residue weighs $${fmt(residue, 2)}\\ \\text{g}$. What is the percentage by mass of $\\ce{NaHCO3}$ in the original mixture? ${amStem(mx.els)} Give the answer to two decimal places.`;
  const expl = `Mass lost $= ${m} - ${fmt(residue, 2)} = ${fmt(lossStated, 2)}\\ \\text{g}$, all from $\\ce{NaHCO3}$. ${mx.lossText}, so the mass of $\\ce{NaHCO3}$ is $a = ${fmt(lossStated, 2)} \\times \\dfrac{168}{62} = ${fmt(a.v, 4)}\\ \\text{g}$, and its percentage is $\\dfrac{${fmt(a.v, 4)}}{${m}} \\times 100 = ${fmt(pct, 4)}\\% \\approx ${ans.toFixed(2)}\\%$.`;
  return {
    qtype: "numeric", topic: "chem.basic-concepts.stoichiometry",
    packs: { "jee-adv": { level: "medium" } }, difficulty: { label: "medium", toughness: 3 },
    content: { en: {
      stem, explanation: expl,
      hint: "Only one component loses mass; relate the mass lost to the mass of that component through the equation.",
    } },
    // JEE Advanced accepts the value truncated or rounded to two decimals.
    key: { answers: [ans.toFixed(2)], range: [round2(trunc2(pct) - 0.01), round2(ans + 0.01)], decimals: 2, unit: "%" },
    sources: [NCERT1("1.10", "Stoichiometry and Stoichiometric Calculations"), NCERT1("1.9", "Percentage Composition")],
    notes: `Mixture ${mx.id}; true mass fraction used to make the data ${wTrue.toFixed(2)}; key computed from the stated (rounded) residue mass.`,
  };
}

function caMgExact(rand, mx) {
  const [m, w] = pick(rand, CA_MG_EXACT);
  const mass = grams(m);
  const aTrue = mass.mul(w / 100);
  // residue = CaO + MgO = 56/100 of the CaCO3 + 40/84 of the MgCO3
  const residue = aTrue.mul(1 - mx.lossA).add(mass.sub(aTrue).mul(1 - mx.lossB));
  if (!near(residue.v * 1000, Math.round(residue.v * 1000))) throw new Error("mixture: residue is not an exact 3-decimal number");
  const res = Math.round(residue.v * 1000) / 1000;
  const loss = mass.sub(grams(res));
  // a lossA + (m - a) lossB = loss  ->  a = (loss - m lossB) / (lossA - lossB), solved from the stated residue
  const a = loss.sub(mass.mul(mx.lossB)).div(mx.lossA - mx.lossB);
  const pct = expectUnit(a.div(mass), "1") * 100;
  if (!near(pct, w)) throw new Error("mixture: key does not reproduce the chosen percentage");
  const mg = m - a.v;
  const stem = `A $${m}\\ \\text{g}$ mixture of $\\ce{CaCO3}$ and $\\ce{MgCO3}$ is heated strongly until its mass is constant. Both carbonates decompose completely: ${mx.eqs}. The residue weighs $${res.toFixed(3)}\\ \\text{g}$. What is the percentage by mass of $\\ce{CaCO3}$ in the original mixture? ${amStem(mx.els)} Give the answer as the nearest whole number.`;
  const expl = `Mass lost (all $\\ce{CO2}$) $= ${m} - ${res.toFixed(3)} = ${fmt(loss.v, 3)}\\ \\text{g}$. Let the mixture contain $a$ g of $\\ce{CaCO3}$ and $(${m} - a)$ g of $\\ce{MgCO3}$. ${mx.lossText}, so $\\dfrac{44a}{100} + \\dfrac{44(${m} - a)}{84} = ${fmt(loss.v, 3)}$, that is $\\dfrac{11a}{25} + \\dfrac{11(${m} - a)}{21} = ${fmt(loss.v, 3)}$. ` +
    `Keeping the fractions exact, $a = \\dfrac{${fmt(loss.v, 3)} - \\tfrac{11 \\times ${m}}{21}}{\\tfrac{11}{25} - \\tfrac{11}{21}} = ${fmt(a.v, 4)}\\ \\text{g}$ (check: $${fmt(a.v, 4)}\\ \\text{g}$ of $\\ce{CaCO3}$ loses $${fmt(a.v * mx.lossA, 4)}\\ \\text{g}$ and $${fmt(mg, 4)}\\ \\text{g}$ of $\\ce{MgCO3}$ loses $${fmt(mg * mx.lossB, 4)}\\ \\text{g}$, total $${fmt(loss.v, 3)}\\ \\text{g}$), so $\\ce{CaCO3}$ is $\\dfrac{${fmt(a.v, 4)}}{${m}} \\times 100 = ${w}\\%$. ` +
    `The two loss fractions ($0.440$ and $0.524$) are close, so rounding them early shifts the answer; keep at least four significant figures.`;
  return {
    qtype: "numeric", topic: "chem.basic-concepts.stoichiometry",
    packs: { "jee-adv": { level: "medium-hard" } }, difficulty: { label: "medium-hard", toughness: 4 },
    content: { en: {
      stem, explanation: expl,
      hint: "The mass lost is carbon dioxide from both carbonates; set up one equation in the mass of one carbonate and keep the fractions exact.",
    } },
    key: { answers: [String(w)], integer: true, unit: "%" },
    sources: [NCERT1("1.10", "Stoichiometry and Stoichiometric Calculations"), NCERT1("1.9", "Percentage Composition")],
    notes: `Mixture ${mx.id}; exact data (m = ${m} g, ${w}% CaCO3) so the residue is exact to 3 decimals and the key is the whole number ${w}.`,
  };
}

// ── T5: empirical and molecular formula from percentage composition ──
const FORMULAE = [
  { tex: "\\ce{C2H4O2}", comp: { C: 2, H: 4, O: 2 } },
  { tex: "\\ce{C3H6O3}", comp: { C: 3, H: 6, O: 3 } },
  { tex: "\\ce{C6H12O6}", comp: { C: 6, H: 12, O: 6 } },
  { tex: "\\ce{C4H8O2}", comp: { C: 4, H: 8, O: 2 } },
  { tex: "\\ce{C2H6O2}", comp: { C: 2, H: 6, O: 2 } },
  { tex: "\\ce{C4H10O2}", comp: { C: 4, H: 10, O: 2 } },
  { tex: "\\ce{C5H10O5}", comp: { C: 5, H: 10, O: 5 } },
  { tex: "\\ce{C6H6}", comp: { C: 6, H: 6 } },
  { tex: "\\ce{C8H8}", comp: { C: 8, H: 8 } },
  { tex: "\\ce{C4H4O4}", comp: { C: 4, H: 4, O: 4 } },
];
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function empiricalFormula(seed) {
  const rand = seedRandom(seed);
  const f = pick(rand, FORMULAE);
  const ask = pick(rand, ["H", "total"]);
  const M = molarMass(f.comp);
  const pc = {};
  for (const el of Object.keys(f.comp)) pc[el] = round2(100 * AM[el] * f.comp[el] / M);
  const hasO = "O" in f.comp;
  if (hasO) pc.O = round2(100 - pc.C - pc.H);
  // Re-derive from the stated percentages, as a student would.
  const ratio = {};
  for (const el of Object.keys(f.comp)) ratio[el] = pc[el] / AM[el];
  const minR = Math.min(...Object.values(ratio));
  const g = Object.values(f.comp).reduce(gcd);
  const emp = {}; for (const el of Object.keys(f.comp)) emp[el] = f.comp[el] / g;
  for (const el of Object.keys(f.comp)) {
    const scaled = ratio[el] / minR * Math.min(...Object.values(emp));
    if (Math.abs(scaled - emp[el]) > 0.02 * emp[el]) throw new Error("empirical: rounding breaks the ratio for " + f.tex);
  }
  const empMass = gPerMol(molarMass(emp));
  const factor = expectUnit(gPerMol(M).div(empMass), "1");
  if (!isInt(factor)) throw new Error("empirical: n not integer");
  const keyVal = ask === "H" ? f.comp.H : atomCount(f.comp);
  const empTex = "\\ce{" + Object.keys(emp).map(e => e + (emp[e] > 1 ? emp[e] : "")).join("") + "}";
  const els = Object.keys(f.comp);
  const pcText = hasO ? `carbon $${pc.C.toFixed(2)}\\%$, hydrogen $${pc.H.toFixed(2)}\\%$ and oxygen $${pc.O.toFixed(2)}\\%$` : `carbon $${pc.C.toFixed(2)}\\%$ and hydrogen $${pc.H.toFixed(2)}\\%$`;
  const ratioText = els.map(e => `${e}: ${pc[e].toFixed(2)}/${AM[e]} = ${ratio[e].toFixed(3)}`).join("; ");
  return {
    qtype: "numeric", topic: "chem.basic-concepts.formulae",
    packs: { "jee-main": { level: "medium" } }, difficulty: { label: "medium", toughness: 3 },
    content: { en: {
      stem: `An organic compound contains ${pcText} by mass. Its molar mass is $${M}\\ \\text{g mol}^{-1}$. How many ${ask === "H" ? "hydrogen atoms" : "atoms in total"} are there in one molecule of the compound? ${amStem(els)}`,
      explanation: `Relative moles in $100\\ \\text{g}$: ${ratioText}. Dividing by the smallest gives the empirical formula $${empTex}$, with empirical formula mass $${fmt(empMass.v)}\\ \\text{g mol}^{-1}$. ` +
        `$n = ${M}/${fmt(empMass.v)} = ${factor}$, so the molecular formula is $${f.tex}$, which has ${ask === "H" ? `${f.comp.H} hydrogen atoms` : `${atomCount(f.comp)} atoms`}.`,
      hint: "Get the empirical formula from the mole ratio, then scale it to the molar mass.",
    } },
    key: { answers: [String(keyVal)], integer: true },
    sources: [NCERT1("1.9", "Percentage Composition"), NCERT1("1.9.1", "Empirical Formula for Molecular Formula")],
  };
}

// ── T6: mixing and dilution ──────────────────────────────────
const MIX_RANK_WEIGHTS = [1.5, 1, 1, 1];
function mixing(seed, variant) {
  const rand = seedRandom(seed);
  let V1, M1, V2, M2, Vt;
  for (let tries = 0; ; tries++) {
    V1 = pick(rand, [50, 100, 150, 200, 250]);
    M1 = pick(rand, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);
    V2 = pick(rand, [50, 100, 150, 200, 300]);
    M2 = pick(rand, [0.05, 0.1, 0.25, 0.8, 1.0]);
    Vt = pick(rand, [500, 1000, 400, 800]);
    const c = (M1 * V1 + M2 * V2) / Vt * 1000;   // mmol/L
    if (M1 !== M2 && Vt > V1 + V2 && isInt(c) && c > 0) break;
    if (tries > 1000) throw new Error("mixing: no combination");
  }
  const n1 = molPerL(M1).mul(litres(V1 / 1000)), n2 = molPerL(M2).mul(litres(V2 / 1000));
  const n = n1.add(n2);
  const c = expectUnit(n.div(litres(Vt / 1000)), "mol/L");
  const cm = c * 1000;
  const stem0 = `$${V1}\\ \\text{mL}$ of $${fmt(M1)}\\ \\text{M}$ $\\ce{HCl}$ is mixed with $${V2}\\ \\text{mL}$ of $${fmt(M2)}\\ \\text{M}$ $\\ce{HCl}$, and the mixture is diluted with water to a total volume of $${Vt}\\ \\text{mL}$.`;
  const expl = `Moles of $\\ce{HCl}$: $${fmt(M1)} \\times ${fmt(V1 / 1000)} + ${fmt(M2)} \\times ${fmt(V2 / 1000)} = ${fmt(n1.v)} + ${fmt(n2.v)} = ${fmt(n.v)}\\ \\text{mol}$. Dilution does not change the moles, so the final molarity is $${fmt(n.v)}/${fmt(Vt / 1000)} = ${fmt(c)}\\ \\text{mol L}^{-1}$`;
  const source = [NCERT1("1.10.2", "Reactions in Solutions (molarity)")];
  if (variant === "num") {
    return {
      qtype: "numeric", topic: "chem.basic-concepts.stoichiometry",
      packs: { "jee-main": { level: "easy" } }, difficulty: { label: "easy", toughness: 2 },
      content: { en: {
        stem: `${stem0} What is the concentration of $\\ce{HCl}$ in the final solution, in millimoles per litre?`,
        explanation: expl + ` $= ${fmt(cm)}\\ \\text{mmol L}^{-1}$.`,
        hint: "Add the moles from both solutions, then divide by the final volume.",
      } },
      key: { answers: [fmt(cm)], integer: true, unit: "mmol/L" },
      sources: source,
    };
  }
  const avg = (M1 + M2) / 2;
  const noDil = n.v / ((V1 + V2) / 1000);
  const sumM = M1 + M2;
  const Mt = (x) => `$${sig3(x)}\\ \\text{M}$`;
  const pool = [
    { text: Mt(noDil), value: noDil, why: "This divides by the volume before the water was added." },
    { text: Mt(avg), value: avg, why: "This averages the two molarities, ignoring the different volumes and the dilution." },
    { text: Mt(n.v), value: n.v, why: "This is the total amount of $\\ce{HCl}$ in moles, not divided by the volume." },
    { text: Mt(sumM), value: sumM, why: "This adds the two molarities; concentrations do not add on mixing, amounts do." },
    { text: Mt(n1.v / (Vt / 1000)), value: n1.v / (Vt / 1000), why: `This counts only the $\\ce{HCl}$ from the $${fmt(M1)}\\ \\text{M}$ solution and leaves out the $${fmt(M2)}\\ \\text{M}$ one.` },
    { text: Mt(n2.v / (Vt / 1000)), value: n2.v / (Vt / 1000), why: `This counts only the $\\ce{HCl}$ from the $${fmt(M2)}\\ \\text{M}$ solution and leaves out the $${fmt(M1)}\\ \\text{M}$ one.` },
    { text: Mt(n.v / ((Vt + V1 + V2) / 1000)), value: n.v / ((Vt + V1 + V2) / 1000), why: `This adds the two acid volumes to ${Vt} mL, treating ${Vt} mL as the water added rather than the final volume.` },
  ];
  // The smallest-key rank needs three slips below the key, which fewer draws
  // offer, so the ranks are weighted (seed sweep 1-1000).
  const entries = chooseRanked(rand, { text: Mt(c), value: c, why: "" }, pool, MIX_RANK_WEIGHTS, { lo: MIN_M, hi: MAX_M, minGap: 0.05 });
  const a = arrange(rand, entries, true);
  return {
    qtype: "mcq-single", topic: "chem.basic-concepts.stoichiometry",
    packs: { "neet": { level: "medium" }, "jee-main": { level: "easy" } }, difficulty: { label: "medium", toughness: 3 },
    content: { en: {
      stem: `${stem0} What is the molarity of $\\ce{HCl}$ in the final solution?`,
      options: a.options, explanation: expl + ".",
      hint: "Follow the amount of $\\ce{HCl}$, in moles, through the mixing and the dilution.",
      why: a.why,
    } },
    key: { correct: a.correct },
    sources: source,
  };
}

const TEMPLATES = {
  "atoms-in-mass": atomsInMass,
  "limiting-reagent": limitingReagent,
  "molarity": molarity,
  "mixture-decomposition": mixtureDecomposition,
  "empirical-formula": empiricalFormula,
  "mixing": mixing,
};

function generate(template, seed) {
  const [name, variant] = String(template).split(":");
  const fn = TEMPLATES[name];
  if (!fn) throw new Error("unknown template " + template);
  return fn(seed, variant);
}

module.exports = { GENERATOR_NAME, TEMPLATES, generate, seedRandom, Q, expectUnit, AM, LR_CAT_WEIGHTS, MOL_PAIR_WEIGHTS, MOL_RANK_WEIGHTS };

// ── CLI ──────────────────────────────────────────────────────
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === "--check") {
    const dir = path.join(__dirname, "..");
    let n = 0, bad = 0;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".jsonl"))) {
      fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter(Boolean).forEach((line, i) => {
        const it = JSON.parse(line);
        if (it.origin !== "generated" || !it.generator || it.generator.name !== GENERATOR_NAME) return;
        n++;
        const g = generate(it.generator.template, it.generator.seed);
        const same = g.qtype === it.qtype && g.content.en.stem === it.content.en.stem &&
          JSON.stringify(g.content.en.options || null) === JSON.stringify(it.content.en.options || null) &&
          JSON.stringify(g.key) === JSON.stringify(it.key);
        if (!same) { bad++; console.error(`${f}:${i + 1} ${it.id}: differs from ${it.generator.template} seed ${it.generator.seed}`); }
      });
    }
    console.log(`${GENERATOR_NAME}: ${n} generated item(s) checked, ${bad} differ`);
    process.exit(bad ? 1 : 0);
  } else if (args.length >= 2) {
    const t = args[2] ? args[0] + ":" + args[2] : args[0];
    console.log(JSON.stringify(generate(t, parseInt(args[1], 10)), null, 2));
  } else {
    console.error("usage: mole-concept.js <template> <seed> [num|mcq] | --check");
    process.exit(2);
  }
}
