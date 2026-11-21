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
 *   level  "m" (medium) or "h" (hard)
 * The build shuffles the choices with its seeded stream (makeQ), so key
 * positions are reproducible. Each batch is its own stream in
 * build-bank.js's REPLACEMENT_STREAMS, appended after the earlier ones, so no
 * earlier question moves and no ID changes.
 */
"use strict";

const LEVEL = { m: "medium", h: "hard" };

const BATCHES = {
  // Batch 1: Supporting Details (reading topic "detail").
  detail: [
    ["detail", require("./detail-m1.js")],
    ["detail", require("./detail-m2.js")],
    ["detail", require("./detail-h.js")],
  ],
};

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
  const make = (name) => {
    const list = rows(name);
    let next = 0;
    return function () {
      if (next >= list.length) return null;
      const [topic, level, text, question, key, wrongs, e] = list[next++];
      const q = makeQ(question, key, wrongs.map(([w, code]) => why(w, code)), e, topic);
      q.passage = text;
      q._difficulty = LEVEL[level];
      return q;
    };
  };
  const genFillDetail = make("detail");
  Object.defineProperty(genFillDetail, "name", { value: "genFillDetail" });
  return { genFillDetail, COUNTS: Object.fromEntries(Object.keys(BATCHES).map(n => [n, rows(n).length])), rows };
};
