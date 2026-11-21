/*
 * Variety in a set (repetition audit 2026-11-19, fix 1;
 * reports/content/2026-11-19-repetition-audit.md). Used by script.js
 * (practice sets: pickPracticeSet / pickByLevel / pickRandomQuestions; full
 * tests: drawQuestion) and core/runner.js (pack sets).
 *
 * Within a set:
 *   - at most 1 question per template (q._tf: the build's template id, row f
 *     of data/v4; a pack question's family is its qtype + topic);
 *   - at most 1 per exact choice set (the four options, lower-cased, sorted);
 *     a format-native set (math "0 / 1 / 2 / Infinitely many", scatterplot
 *     association, statement codes, Assertion-Reason) at most 2 in a 10-set,
 *     3 in a 20-set;
 *   - at most ceil(n/4) per skill (topic + hint) in a mixed set; in a
 *     one-topic set the topic's skills take turns (ceil(n / skills));
 * Across sets: nothing whose template or choice set was among the last
 *   RECENT questions picked in that section (device storage
 *   "satprep:variety", not synced: it holds only template ids and choice sets).
 * When the pool can't fill a set the rules relax in this order: the across-
 * sets window, the skill cap, the template cap, the choice-set cap.
 * Difficulty floor (owner, 2026-11-20: "no easy questions; start at medium
 * and progress to hard"): nothing below MIN_DIFFICULTY is ever served, in any
 * exam or mode. The banks keep their easy items (content branches edit them);
 * every place that builds a pool asks servable(), every difficulty asked for
 * (a saved choice, a plan task, a mock slot) goes through floor(), and a
 * difficulty mix through floorMix() (an easy share becomes medium).
 * Node: module.exports (tests/variety-test.js, tests/audit-repetition.js,
 * tests/no-easy-test.js).
 */
(function (root) {
  "use strict";
  const RECENT = 60;
  const STORE = "satprep:variety";

  // ── The difficulty floor ──
  // Ranks of the level names the banks use (SAT: easy / medium / hard; the
  // packs' _levels add medium-hard). Unknown or missing counts as medium.
  const MIN_DIFFICULTY = "medium";
  const RANK = { easy: 0, medium: 1, "medium-hard": 1.5, hard: 2 };
  const rankOf = (d) => (Object.prototype.hasOwnProperty.call(RANK, d) ? RANK[d] : RANK.medium);
  // Whether a question at difficulty d may be served.
  const servable = (d) => rankOf(d) >= RANK[MIN_DIFFICULTY];
  // A difficulty choice raised to the floor ("easy" -> "medium"); auto, mixed and the rest as they are.
  const floor = (d) => (Object.prototype.hasOwnProperty.call(RANK, d) && !servable(d) ? MIN_DIFFICULTY : d);
  // A mix { level: share } with every share below the floor moved to MIN_DIFFICULTY (a new object).
  function floorMix(mix) {
    const out = {};
    for (const [d, w] of Object.entries(mix || {})) { const k = floor(d); out[k] = (out[k] || 0) + (Number(w) || 0); }
    if (!Object.prototype.hasOwnProperty.call(out, MIN_DIFFICULTY)) out[MIN_DIFFICULTY] = 0;
    return out;
  }
  // A list of difficulty choices (a pack's practice.difficulties) without the ones below the floor.
  const choices = (list) => (Array.isArray(list) ? list.filter(d => !Object.prototype.hasOwnProperty.call(RANK, d) || servable(d)) : list);
  const norm = s => String(s || "").replace(/[−–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
  // As tools/repetition-lib.js (tests/variety-test.js checks they agree).
  const choiceKey = (q) => (q && Array.isArray(q.options) && q.options.length ? q.options.map(norm).sort().join(" | ") : null);
  const FORMAT_NATIVE = [
    /^(?:0|1|2|3|infinitely many|exactly one|exactly two|zero|no solution|one|two|three)( \| (?:0|1|2|3|infinitely many|exactly one|exactly two|zero|no solution|one|two|three))+$/,
    /association/,
    /^(?:[1-4](?:, [1-4])* and [1-4](?: only)?|[1-4] only|all four|only one|only two|only three|neither 1 nor 2|both 1 and 2)( \| |$)/,
    /\ba\b.*\br\b.*(?:true|false)|assertion|reason/,
  ];
  const isFormatNative = (key) => !!key && FORMAT_NATIVE.some(re => re.test(key));
  // SAT: reading / writing / math; a pack question: its bank (its _section is the chapter).
  const sectionOf = (q) => (q.qtype && q._bank ? q._bank : q._section || q._bank || "pack");
  function familyOf(q) {
    if (Number.isInteger(q._tf)) return sectionOf(q) + ":" + q._tf;
    if (q.qtype) return "pack:" + q.qtype + "|" + (q._topic || q._chapter || "");
    return sectionOf(q) + ":" + (q._topic || "") + "|" + (q._hint || "") + "|" + norm(q.question).slice(0, 60);
  }
  const skillOf = (q) => (q._topic || q._chapter || "") + "|" + (q._hint || q.qtype || "");

  // ── The across-sets window ──
  function readStore() {
    try { const v = JSON.parse(root.localStorage.getItem(STORE) || "{}"); return v && typeof v === "object" ? v : {}; } catch (_) { return {}; }
  }
  function recent(section) {
    const v = readStore()[section];
    const list = Array.isArray(v) ? v : [];
    return new Set(list.filter(x => typeof x === "string"));
  }
  // Remembers a set's templates and choice sets, per section, newest last (2 keys a question, so RECENT questions = 2*RECENT keys).
  function remember(qs) {
    if (!qs || !qs.length) return;
    const st = readStore();
    for (const q of qs) {
      const s = sectionOf(q);
      const list = Array.isArray(st[s]) ? st[s] : [];
      list.push("t:" + familyOf(q));
      const c = choiceKey(q);
      if (c) list.push("c:" + c);
      st[s] = list.slice(-2 * RECENT);
    }
    try { root.localStorage.setItem(STORE, JSON.stringify(st)); } catch (_) {}
  }

  // ── One set ──
  // n: the set's size; pool: what it is drawn from (to tell a mixed set from a one-topic set).
  function newSet(n, pool) {
    const topics = new Set(), skills = new Set();
    for (const q of pool || []) { topics.add(q._topic || q._chapter || ""); skills.add(skillOf(q)); }
    const mixed = topics.size > 1;
    return {
      n, mixed,
      skillCap: mixed ? Math.ceil(n / 4) : Math.ceil(n / Math.max(1, skills.size)),
      nativeCap: n <= 10 ? 2 : n <= 20 ? 3 : Math.ceil(3 * n / 20),
      tf: new Map(), ch: new Map(), skill: new Map(), recent: {},
    };
  }
  const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  function recentFor(ctx, q) {
    const s = sectionOf(q);
    if (!ctx.recent[s]) ctx.recent[s] = recent(s);
    return ctx.recent[s];
  }
  // level 0: every rule; 1: no across-sets window; 2: no skill cap; 3: no template cap; 4: anything.
  function allows(ctx, q, level) {
    if (!ctx || level >= 4) return true;
    const c = choiceKey(q);
    if (c && (ctx.ch.get(c) || 0) >= (isFormatNative(c) ? ctx.nativeCap : 1)) return false;
    const f = familyOf(q);
    if (level < 3 && (ctx.tf.get(f) || 0) >= 1) return false;
    if (level < 2 && (ctx.skill.get(skillOf(q)) || 0) >= ctx.skillCap) return false;
    if (level < 1) {
      const r = recentFor(ctx, q);
      // A format-native set (statement codes, A-R) seen in the last sets waits too, so they spread over the week.
      if (r.has("t:" + f) || (c && r.has("c:" + c))) return false;
    }
    return true;
  }
  function add(ctx, q) {
    if (!ctx) return;
    const c = choiceKey(q);
    if (c) bump(ctx.ch, c);
    bump(ctx.tf, familyOf(q));
    bump(ctx.skill, skillOf(q));
  }
  // k questions from pool (already in the order to prefer: shuffled, unseen
  // first), keeping the rules of ctx and relaxing them only as needed.
  // maxLevel: relax no further than this (2: keep one per template and per
  // choice set; the caller fills the rest elsewhere first).
  function take(pool, k, ctx, maxLevel) {
    const out = [];
    if (k <= 0) return out;
    const used = new Set();
    const top = Number.isInteger(maxLevel) ? maxLevel : 4;
    for (let level = 0; level <= top && out.length < k; level++) {
      for (let i = 0; i < pool.length && out.length < k; i++) {
        if (used.has(i) || !allows(ctx, pool[i], level)) continue;
        used.add(i); out.push(pool[i]); add(ctx, pool[i]);
      }
    }
    return out;
  }

  const api = { MIN_DIFFICULTY, servable, floor, floorMix, choices, RECENT, choiceKey, isFormatNative, familyOf, skillOf, recent, remember, newSet, allows, add, take };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.VARIETY = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
