#!/usr/bin/env node
// Seeded generator: respiratory volumes and capacities (NCERT Class 11 Biology, ch. 14, sec. 14.2.1).
// Each template picks spirometer volumes inside the NCERT average ranges, computes the asked
// capacity from the NCERT definitions, and builds three distractors from real slips
// (adding the wrong volumes, leaving one out, using a capacity in place of a volume).
//
//   node content/bio/generators/respiratory-volumes.js <template> <seed>   -> prints the item parts as JSON
//   node content/bio/generators/respiratory-volumes.js --check              -> regenerates every generated item
//                                                                             in content/bio/breathing.jsonl and
//                                                                             compares stem, options and key
"use strict";
const fs = require("fs");
const path = require("path");

const NAME = "bio/respiratory-volumes";
const NCERT = {
  kind: "ncert",
  ref: "NCERT Class 11 Biology (Reprint 2026-27), ch. 14 Breathing and Exchange of Gases, sec. 14.2.1 Respiratory Volumes and Capacities, p. 186-187",
  url: "https://ncert.nic.in/textbook/pdf/kebo114.pdf",
};

// mulberry32: small, deterministic, same in every JS engine
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, lo, hi, step) => lo + step * Math.floor(r() * ((hi - lo) / step + 1));

// Volumes in mL, inside the NCERT averages: TV approx. 500; IRV 2500-3000; ERV 1000-1100; RV 1100-1200.
function volumes(r) {
  return {
    TV: pick(r, 450, 550, 50),
    IRV: pick(r, 2500, 3000, 100),
    ERV: pick(r, 1000, 1100, 50),
    RV: pick(r, 1100, 1200, 50),
  };
}

const fmt = n => n.toLocaleString("en-IN");
const mL = n => "$" + fmt(n).replace(/,/g, "{,}") + "\\ \\text{mL}$";

const TEMPLATES = {
  // capacity templates: [asked, definition text, correct(v), distractors [(v) => value, why]]
  "vital-capacity": {
    asked: "vital capacity",
    correct: v => v.TV + v.IRV + v.ERV,
    expl: v => `Vital capacity is the most air a person can breathe out after a forced inspiration: $\\text{VC} = \\text{ERV} + \\text{TV} + \\text{IRV} = ${v.ERV} + ${v.TV} + ${v.IRV} = ${v.TV + v.IRV + v.ERV}\\ \\text{mL}$. The residual volume stays in the lungs and is not part of it.`,
    hint: "Vital capacity is everything you can move in one breath after the deepest possible breath out; air that never leaves the lungs is not part of it.",
    wrong: [
      [v => v.TV + v.IRV + v.ERV + v.RV, "This adds the residual volume as well, which gives the total lung capacity."],
      [v => v.IRV + v.ERV, "This leaves out the tidal volume, which lies between the two reserve volumes."],
      [v => v.TV + v.IRV, "This is the inspiratory capacity (TV + IRV); it leaves out the expiratory reserve volume."],
    ],
  },
  "inspiratory-capacity": {
    asked: "inspiratory capacity",
    correct: v => v.TV + v.IRV,
    expl: v => `Inspiratory capacity is the total air a person can breathe in after a normal expiration: $\\text{IC} = \\text{TV} + \\text{IRV} = ${v.TV} + ${v.IRV} = ${v.TV + v.IRV}\\ \\text{mL}$.`,
    hint: "Start from the end of a normal expiration and count only what can still be breathed in.",
    wrong: [
      [v => v.IRV, "This is the inspiratory reserve volume alone; the tidal volume is also breathed in after a normal expiration."],
      [v => v.TV + v.IRV + v.ERV, "This is the vital capacity; the expiratory reserve volume is breathed out, not in, after a normal expiration."],
      [v => v.TV + v.ERV, "This is the expiratory capacity (TV + ERV)."],
    ],
  },
  "expiratory-capacity": {
    asked: "expiratory capacity",
    correct: v => v.TV + v.ERV,
    expl: v => `Expiratory capacity is the total air a person can breathe out after a normal inspiration: $\\text{EC} = \\text{TV} + \\text{ERV} = ${v.TV} + ${v.ERV} = ${v.TV + v.ERV}\\ \\text{mL}$.`,
    hint: "Start from the end of a normal inspiration and count only what can be breathed out.",
    wrong: [
      [v => v.ERV + v.RV, "This is the functional residual capacity (ERV + RV); the residual volume cannot be breathed out."],
      [v => v.TV + v.ERV + v.RV, "This adds the residual volume, which stays in the lungs even after a forcible expiration."],
      [v => v.TV + v.IRV, "This is the inspiratory capacity (TV + IRV)."],
    ],
  },
  "functional-residual-capacity": {
    asked: "functional residual capacity",
    correct: v => v.ERV + v.RV,
    expl: v => `Functional residual capacity is the air left in the lungs after a normal expiration: $\\text{FRC} = \\text{ERV} + \\text{RV} = ${v.ERV} + ${v.RV} = ${v.ERV + v.RV}\\ \\text{mL}$.`,
    hint: "After a normal expiration, some air could still be forced out and some can never be forced out; add both.",
    wrong: [
      [v => v.RV, "This is the residual volume alone, the air left after a forcible expiration, not after a normal one."],
      [v => v.TV + v.ERV, "This is the expiratory capacity (TV + ERV)."],
      [v => v.TV + v.ERV + v.RV, "This adds the tidal volume, which has already been breathed out at the end of a normal expiration."],
    ],
  },
  "total-lung-capacity": {
    asked: "total lung capacity",
    correct: v => v.TV + v.IRV + v.ERV + v.RV,
    expl: v => `Total lung capacity is the air in the lungs at the end of a forced inspiration: $\\text{TLC} = \\text{RV} + \\text{ERV} + \\text{TV} + \\text{IRV} = ${v.RV} + ${v.ERV} + ${v.TV} + ${v.IRV} = ${v.TV + v.IRV + v.ERV + v.RV}\\ \\text{mL}$ (vital capacity + residual volume).`,
    hint: "At the end of the deepest possible breath in, every one of the four volumes is in the lungs.",
    wrong: [
      [v => v.TV + v.IRV + v.ERV, "This is the vital capacity; it leaves out the residual volume, which is still in the lungs."],
      [v => v.IRV + v.ERV + v.RV, "This leaves out the tidal volume."],
      [v => v.TV + v.ERV + v.RV, "This leaves out the inspiratory reserve volume, which fills the lungs only in a forced inspiration."],
    ],
  },
};

function generate(template, seed) {
  const r = rng(seed);
  const t = TEMPLATES[template];
  if (!t) throw new Error("unknown template " + template);
  const v = volumes(r);
  return assemble({
    stem: `A spirometer gives the following values for a healthy adult: tidal volume ${mL(v.TV)}, inspiratory reserve volume ${mL(v.IRV)}, expiratory reserve volume ${mL(v.ERV)} and residual volume ${mL(v.RV)}. What is this person's ${t.asked}?`,
    correct: t.correct(v),
    wrong: t.wrong.map(([g, why]) => [g(v), why]),
    explanation: t.expl(v),
    hint: t.hint,
    values: v,
  });
}

function assemble({ stem, correct, wrong, explanation, hint, values }) {
  const all = [[correct, ""], ...wrong];
  const vals = all.map(x => x[0]);
  if (new Set(vals).size !== 4) throw new Error("options collide: " + vals.join(", "));
  if (!vals.every(n => Number.isInteger(n) && n > 0)) throw new Error("non-integer volume");
  all.sort((a, b) => a[0] - b[0]); // ascending, so position does not give the key away
  return {
    stem,
    options: all.map(x => mL(x[0])),
    why: all.map(x => x[1]),
    correct: all.findIndex(x => x[0] === correct),
    explanation,
    hint,
    values,
    source: NCERT,
  };
}

module.exports = { NAME, generate, templates: [...Object.keys(TEMPLATES)] };

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === "--check") {
    const file = path.join(__dirname, "..", "breathing.jsonl");
    let n = 0, bad = 0;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      const it = JSON.parse(line);
      if (!it.generator || it.generator.name !== NAME) continue;
      n++;
      const g = generate(it.generator.template, it.generator.seed);
      const en = it.content.en;
      const ok = en.stem === g.stem && JSON.stringify(en.options) === JSON.stringify(g.options) && it.key.correct[0] === g.correct;
      if (!ok) { bad++; console.log("MISMATCH", it.id); }
    }
    console.log(`${n} generated item(s) checked, ${bad} mismatch(es)`);
    process.exit(bad ? 1 : 0);
  }
  const [template, seed] = args;
  console.log(JSON.stringify(generate(template, parseInt(seed, 10)), null, 1));
}
