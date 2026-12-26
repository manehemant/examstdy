/*
 * Authored reading and synthesis questions, 2026-11-21 fill (build-bank.js
 * only, never the browser). After the owner's no-easy rule (2026-11-20) the
 * thinnest topics were Supporting Details (1 medium, 22 hard) and the hard
 * levels of main idea, vocabulary, inference, purpose, tone, textual evidence
 * and rhetorical synthesis. These are written one by one: one short original
 * text per question, every wrong choice built from a named error (a coach.js
 * rationale code, shown after answering), and the explanation says why each
 * wrong choice fails. Every person, place, organism, study and literary work
 * is fictional, so no question can teach a false fact.
 *
 * Row: [level, text, question, key, [[wrong, code], [wrong, code], [wrong, code]], explanation]
 *   level  "m" (medium) or "h" (hard); "e" / "x" retired (see LEVEL)
 * The build shuffles the choices with its seeded stream (makeQ); the key is
 * then placed by spread() below, evenly over A-D per topic and batch, so key
 * positions are reproducible and balanced. Each batch is its own stream in
 * build-bank.js's REPLACEMENT_STREAMS, appended after the earlier ones, so no
 * earlier question moves and no ID changes.
 */
"use strict";

// "e": retired to easy (not served under the no-easy rule); "x": retired and
// left out of the bank (final audit 2026-11-21). The row stays so the stream's
// shuffle draws, and every later question's ID, don't move.
const LEVEL = { e: "easy", m: "medium", h: "hard", x: "hard" };

const BATCHES = {
  // Batch 1: Supporting Details (reading topic "detail").
  detail: [
    ["detail", require("./detail-m1.js")],
    ["detail", require("./detail-m2.js")],
    ["detail", require("./detail-h.js")],
  ],
  // Batch 2: hard main idea, vocabulary, inference and purpose.
  hardA: [
    ["main-idea", require("./main-idea-h.js")],
    ["vocabulary", require("./vocab-h.js")],
    ["inference", require("./inference-h.js")],
    ["purpose", require("./purpose-h.js")],
  ],
  // Batch 3: hard tone and textual evidence (reading), and rhetorical
  // synthesis (writing, built in its own stream).
  hardB: [
    ["tone", require("./tone-h.js")],
    ["evidence-text", require("./evidence-h.js")],
  ],
  synthesis: [
    ["synthesis", require("./synthesis-h.js")],
  ],
  // Batch 4: a margin above the floors for the thinnest levels.
  extra: [
    ["detail", require("./extra.js").DETAIL_M],
    ["detail", require("./extra.js").DETAIL_H],
    ["tone", require("./extra.js").TONE_H],
    ["evidence-text", require("./extra.js").EVIDENCE_H],
  ],
};
// The writing section's synthesis questions carry the generated ones' hint code.
const HINT = { synthesis: "synthesis" };

module.exports = function readingFill(h) {
  const { makeQ, why } = h;
  const rows = (name) => {
    const out = [];
    for (const [topic, list] of BATCHES[name]) for (const r of list) out.push([topic, ...r]);
    return out;
  };
  for (const name of Object.keys(BATCHES)) {
    for (const [topic, level, text, question, key, wrongs, e] of rows(name)) {
      const where = name + "/" + topic + ": " + String(text).slice(0, 60);
      if (!LEVEL[level] || !text || !question || !key || !e) throw new Error("reading fill item incomplete: " + where);
      if (!Array.isArray(wrongs) || wrongs.length !== 3 || wrongs.some(w => !Array.isArray(w) || w.length !== 2 || !w[0] || !w[1])) throw new Error("reading fill item needs three coded wrong choices: " + where);
      if (new Set([key, ...wrongs.map(w => w[0])]).size !== 4) throw new Error("reading fill item has two equal choices: " + where);
    }
  }
  // Key positions: makeQ's shuffle left some topics lopsided in batches this
  // small (no synthesis key at A in 22), so each topic's keys are spread evenly
  // over A-D in an order drawn from a small generator of its own (seeded by the
  // batch and topic names). The build's stream is untouched: makeQ still draws
  // its shuffle, and the distractors keep the order it gave them.
  const spread = (seedText, n) => {
    let h = 2166136261;
    for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
    const seq = Array.from({ length: n }, (_, i) => i % 4);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; }
    return seq;
  };
  const make = (name) => {
    const list = rows(name);
    const perTopic = {};
    for (const r of list) perTopic[r[0]] = (perTopic[r[0]] || 0) + 1;
    const seqs = Object.fromEntries(Object.entries(perTopic).map(([t, n]) => [t, spread(name + "/" + t, n)]));
    const used = {};
    let next = 0;
    return function () {
      if (next >= list.length) return null;
      const [topic, level, text, question, key, wrongs, e] = list[next++];
      const q = makeQ(question, key, wrongs.map(([w, code]) => why(w, code)), e, topic);
      const k = used[topic] || 0;
      used[topic] = k + 1;
      const at = seqs[topic][k];
      const order = q.options.map((_, i) => i).filter(i => i !== q.correct);
      order.splice(at, 0, q.correct);
      q.options = order.map(i => q.options[i]);
      if (q._why) q._why = order.map(i => q._why[i]);
      q.correct = at;
      q.passage = text;
      q._difficulty = LEVEL[level];
      if (level === "x") q._retire = "fill-duplicate";
      if (HINT[topic]) q._hint = HINT[topic];
      return q;
    };
  };
  const named = (name, fn) => Object.defineProperty(fn, "name", { value: name });
  const genFillDetail = named("genFillDetail", make("detail"));
  const genFillHardA = named("genFillHardA", make("hardA"));
  const genFillHardB = named("genFillHardB", make("hardB"));
  const genFillSynthesis = named("genFillSynthesis", make("synthesis"));
  const genFillExtra = named("genFillExtra", make("extra"));
  return { genFillDetail, genFillHardA, genFillHardB, genFillSynthesis, genFillExtra, COUNTS: Object.fromEntries(Object.keys(BATCHES).map(n => [n, rows(n).length])), rows };
};
