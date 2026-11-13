/*
 * Generator seed sweep for the cue-rank check (tools/validate-content.js
 * --sweep; content/SCHEMA.md "Answer cues"). A bank's items show only a few
 * seeds of each generator template; a template whose distractors sit mostly on
 * one side of the key puts the key at the same few ranks once options are
 * sorted, which is a guessing edge under +4/-1 marking. The sweep draws each
 * template the bank uses for many seeds and counts the key's rank in the order
 * the build would ship.
 *
 * Common interface: a sampler is
 *   sample(name, template, seed) -> { options: [text], correct: i | [i], template? } | null
 * where name and template are an item's generator.name and generator.template.
 * A sample whose template differs from the one asked (generators that choose
 * the template from the seed) is skipped, as is one that throws or returns
 * null (a seed the generator rejects). A bank gets its sampler from, in order:
 *   1. content/<bank>/generators/<file>.js exporting sample(name, template, seed)
 *      (new generators should export this);
 *   2. an adapter below for the generators written before the interface.
 * Adapters only require the generator modules (never their CLIs, which write files).
 *
 *   samplerFor(bankDir, bank)        sample function or null
 *   sweep(rows, bankDir, bank, opts) { "<name>/<template>": { k, counts, n, skipped, mode } }
 *                                    opts.seeds (default 500), opts.from (default 1)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const S = require("./content-schema.js");

const req = (bankDir, rel) => require(path.join(bankDir, "generators", rel));
const exists = (bankDir, rel) => fs.existsSync(path.join(bankDir, "generators", rel));
const one = (c) => Array.isArray(c) ? c[0] : c;

const ADAPTERS = {
  chem: (dir) => exists(dir, "mole-concept.js") && ((M) => (name, template, seed) => {
    if (name !== M.GENERATOR_NAME) return null;
    const g = M.generate(template, seed);
    const en = g && g.content && g.content.en;
    return en && en.options ? { options: en.options, correct: one(g.key && g.key.correct) } : null;
  })(req(dir, "mole-concept.js")),
  csat: (dir) => exists(dir, "numeracy.js") && ((M) => (name, template, seed) => {
    const fam = String(name).replace(/^csat-numeracy\//, "");
    if (fam === name || !M.FAMILIES[fam]) return null;
    const g = M.generate(fam, seed);
    return g && g.options ? { options: g.options, correct: one(g.correct) } : null;
  })(req(dir, "numeracy.js")),
  bio: (dir) => exists(dir, "respiratory-volumes.js") && ((M) => (name, template, seed) => {
    if (name !== M.NAME) return null;
    const g = M.generate(template, seed);
    return g && g.options ? { options: g.options, correct: one(g.correct) } : null;
  })(req(dir, "respiratory-volumes.js")),
  phy: (dir) => exists(dir, "emit.js") && exists(dir, "lib.js") && ((E, L) => (name, template, seed) => {
    const gen = E.GENS[name];
    if (!gen || !gen.templates[template]) return null;
    const g = L.generate(gen, template, seed);
    return g && g.options ? { options: g.options, correct: one(g.correct) } : null;
  })(req(dir, "emit.js"), req(dir, "lib.js")),
  "math-in": (dir) => {
    // The family modules, not run.js (its top level writes the chapter files).
    const fams = {};
    for (const f of ["quadratic.js", "limits.js"]) if (exists(dir, f)) Object.assign(fams, req(dir, f).FAMILIES || {});
    if (!Object.keys(fams).length) return null;
    return (name, template, seed) => {
      if (!fams[name]) return null;
      const g = fams[name].make(seed);
      return g && g.options ? { options: g.options, correct: one(g.correct), template: fams[name].template || "v1" } : null;
    };
  },
  "gre-q": (dir) => exists(dir, "families.js") && ((F) => (name, template, seed) => {
    if (typeof F[name] !== "function") return null;
    const { item } = F[name](seed);
    const en = item && item.content && item.content.en;
    return en && en.options ? { options: en.options, correct: one(item.key && item.key.correct), template: item.generator && item.generator.template } : null;
  })(req(dir, "families.js")),
};

function samplerFor(bankDir, bank) {
  const gdir = path.join(bankDir, "generators");
  if (!fs.existsSync(gdir)) return null;
  for (const f of fs.readdirSync(gdir).filter(x => x.endsWith(".js")).sort()) {
    const src = fs.readFileSync(path.join(gdir, f), "utf8");
    if (!/module\.exports[\s\S]*\bsample\b/.test(src)) continue;
    const m = require(path.join(gdir, f));
    if (typeof m.sample === "function") return m.sample;
  }
  return ADAPTERS[bank] ? ADAPTERS[bank](bankDir) || null : null;
}

// For every generator template with choices among the bank's items, the key's
// shipped rank over seeds from..from+seeds-1, when the build sorts the options
// (mode "ascending"); templates whose options ship shuffled are left out.
function sweep(rows, bankDir, bank, opts = {}) {
  const sample = samplerFor(bankDir, bank);
  const out = {};
  if (!sample) return out;
  const seeds = opts.seeds || 500, from = opts.from || 1;
  const seen = new Map();
  for (const r of rows) {
    const it = r.item;
    if (!it || it.origin !== "generated" || !it.generator || !S.choiceKind(it.qtype) || !it.content || !it.content.en || !Array.isArray(it.content.en.options)) continue;
    if (it.review && (it.review.status === "retired" || it.review.status === "rejected")) continue;
    const fam = it.generator.name + "/" + (it.generator.template || "*");
    if (!seen.has(fam)) seen.set(fam, it);
  }
  for (const [fam, proto] of seen) {
    const g = proto.generator;
    const res = { counts: null, n: 0, skipped: 0, other: 0, shuffled: 0 };
    for (let seed = from; seed < from + seeds; seed++) {
      let s;
      try { s = sample(g.name, g.template, seed); } catch (_) { s = null; }
      if (!s || !Array.isArray(s.options) || !Number.isInteger(s.correct)) { res.skipped++; continue; }
      if (s.template !== undefined && g.template !== undefined && s.template !== g.template) { res.other++; continue; }
      // Ship it the way the build would: the prototype item with this seed's options and key.
      const it = { ...proto, content: { en: { ...proto.content.en, options: s.options } }, key: { ...proto.key, correct: [s.correct] } };
      const ord = S.optionOrder(it);
      if (ord.mode !== "ascending" || !ord.options) { res.shuffled++; continue; }
      const k = s.options.length;
      if (!res.counts) res.counts = {};
      const c = res.counts[k] = res.counts[k] || new Array(k).fill(0);
      c[ord.options.indexOf(s.correct)]++;
      res.n++;
    }
    out[fam] = res;
  }
  return out;
}

module.exports = { samplerFor, sweep, ADAPTERS };
