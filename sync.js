/*
 * Progress sync: keeps the sat-prep-* localStorage keys of a signed-in student
 * in step with their rows on the server (one row per key, see backend.js and
 * supabase/migrations/20261012000001_schema.sql).
 *
 * The page stays offline-first: script.js only ever reads and writes
 * localStorage, exactly as before accounts existed. This file notices what
 * changed (each key is compared with the copy last agreed with the server,
 * its "base"), pulls what other devices changed, merges, writes the result
 * back to both sides and tells the page (event "satprep:progress-updated").
 * While offline nothing is lost: the changes simply stay in localStorage and
 * are found again on the next sync. That difference *is* the queue.
 *
 * Merge rules (per key, see STRATEGY). When only one side changed since the
 * base, that side wins as it is. When both did:
 *   union     history-like data is combined, never dropped: practice scores
 *             (per day, as multisets), seen questions, finished tests (by ID),
 *             badges (earliest date), weak spots (by question ID; see below)
 *   max       totals and per-day counters take the larger value: stats,
 *             daily goal records, study time, per-section activity
 *   lww       settings-like keys: the most recently changed copy wins
 *             (profile, goal, practice options, theme, level, plan, the full
 *             test in progress); stamped when the page writes them, so a
 *             change made offline keeps its real time
 * Weak spots merge three ways: a question cleared on one device (its 30-day
 * review answered right) stays cleared unless the other device missed it again
 * since; the more advanced record (more misses, then more correct reviews,
 * then the later due date) wins otherwise.
 *
 * On the first sync of a device there is no base yet, so everything already on
 * the device is merged into the account (union / max), never overwritten. For
 * lww keys an unknown local age counts as oldest, so the account's settings
 * win over a device's old ones.
 *
 * Question IDs: keys that hold question IDs (weak spots, seen, tests) are only
 * uploaded once the device's own ID migration has run (sat-prep-schema is
 * current), so old index-based IDs never reach the server.
 *
 * Only allowlisted keys are uploaded; the server refuses any other key
 * (progress_key_ok() in the schema). Since platform E1.7 the allowlist lives in
 * core/storage-keys.js: SAT's keys in STRATEGY (unchanged), plus the pattern
 * keys of other exam packs (xp.<pack>.*, xp.<bank>.*, xp.pf.*) whose pack or
 * bank the server knows. A new sat-prep-* key, or a new xp kind, stays on the
 * device until it is added there, to the SQL, to the privacy notice and, for a
 * new kind of data, to the consent notice (CONSENT_NOTICE_VERSION).
 *
 * A row that disappeared from the server (deleted through the API or by an
 * operator) is uploaded again from the device; a key that still can't be
 * saved makes the sync report an error, never "synced".
 */
(function (root) {
  "use strict";

  const PREFIX = "sat-prep-";
  const DIGEST_KEY = "_digest";   // server-only row: the summary daily reports read
  // Keep in step with SCHEMA_VERSION in script.js (used before script.js loads).
  const SCHEMA_MIN = 6;
  const SEEN_CAP = 3000;          // script.js SEEN_CAP
  const TESTS_CAP = 20;           // script.js TEST_HISTORY_CAP
  const DAYS_CAP = 400;           // script.js DAILY_CAP
  const DIGEST_DAYS = 14;

  // Which keys sync and how they merge: core/storage-keys.js (loaded first;
  // under Node, required). STRATEGY and the sets below are SAT's keys, as before.
  const KEYS = root.STORAGE_KEYS || (typeof require === "function" ? require("./core/storage-keys.js") : null);
  const STRATEGY = { ...KEYS.LEGACY_STRATEGY };
  // Device-only keys: the ID migration's own version, the weak-spot safety
  // copy (rewritten whenever weak spots are), pane sizes, and the pre-Phase-2
  // score history (script.js converts it into sat-prep-scores, which syncs).
  const LOCAL_ONLY = new Set(KEYS.LEGACY_LOCAL_ONLY);
  // Kept on the device when someone signs out (display preferences, not progress).
  const KEEP_ON_SIGN_OUT = new Set(KEYS.LEGACY_KEEP_ON_SIGN_OUT);
  // SAT keys holding question IDs, gated on sat-prep-schema (see the top). The
  // xp ones (seen, mistakes, tests, fulltest of other banks and packs) never
  // held SAT's old index IDs; their own ID epochs (xp.pf.schema) come later.
  const ID_KEYS = new Set(KEYS.LEGACY_ID_KEYS);

  // Synced keys only (see the top); anything else stays on the device.
  function strategyFor(key) {
    if (typeof key !== "string" || LOCAL_ONLY.has(key)) return null;
    return KEYS.strategyFor(key);
  }

  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const canon = (v) => (v === null || v === undefined ? null : JSON.stringify(v));
  function parse(raw) {
    if (raw === null || raw === undefined) return { ok: true, v: null };
    try { return { ok: true, v: JSON.parse(raw) }; } catch (_) { return { ok: false, v: null }; }
  }
  const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  // Server timestamps (Postgres gives microseconds) as ms; NaN when unreadable.
  const tsMs = (s) => (typeof s === "string" ? Date.parse(s.replace(/(\.\d{3})\d+/, "$1")) : NaN);
  // Pulls overlap the last one by this much, so a write that committed late
  // with an earlier timestamp isn't skipped. Re-pulled rows merge to no change.
  const PULL_OVERLAP_MS = 15000;

  // ── Merge rules (pure; tests/phase4c-unit-test.js) ──

  // Multiset union: everything in a, plus what b has more of.
  function multisetUnion(a, b) {
    const left = new Map();
    for (const x of a) { const k = canon(x); left.set(k, (left.get(k) || 0) + 1); }
    const out = a.slice();
    for (const x of b) {
      const k = canon(x), n = left.get(k) || 0;
      if (n > 0) left.set(k, n - 1); else out.push(x);
    }
    return out;
  }

  function mergeScoreDay(a, b) {
    if (!isObj(a)) return b;
    if (!isObj(b)) return a;
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) {
      if (k === "irt") out.irt = mergeScoreDay(a.irt, v);
      else if (Array.isArray(v)) out[k] = Array.isArray(a[k]) ? multisetUnion(a[k], v) : v;
      else if (!(k in out)) out[k] = v;
    }
    return out;
  }

  // Keeps the latest `cap` days (keys sort as dates).
  function capDays(obj, cap) {
    const keys = Object.keys(obj);
    if (keys.length <= cap) return obj;
    const keep = new Set(keys.sort().slice(-cap));
    const out = {};
    for (const k of Object.keys(obj)) if (keep.has(k)) out[k] = obj[k];
    return out;
  }

  // Day-keyed objects: union of days, `pick` for days on both sides.
  function byDay(a, b, pick, cap) {
    if (!isObj(a)) return b;
    if (!isObj(b)) return a;
    const out = { ...a };
    for (const [d, v] of Object.entries(b)) out[d] = d in a ? pick(a[d], v) : v;
    return cap ? capDays(out, cap) : out;
  }

  const pair = (v) => (Array.isArray(v) ? [num(v[0]), num(v[1])] : [0, 0]);
  const maxPair = (x, y) => { const a = pair(x), b = pair(y); return a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]) ? a : b; };

  // Weak spots: rank of a saved record; higher = further along in time.
  function mistakeRank(it) {
    return [num(it && it.timesMissed), num(it && it.timesFixed), it && typeof it.due === "string" ? it.due : ""];
  }
  function cmpRank(a, b) {
    for (let i = 0; i < 3; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; }
    return 0;
  }
  function indexMistakes(m) {
    const out = new Map();
    if (!isObj(m)) return out;
    for (const [topic, arr] of Object.entries(m)) {
      if (!Array.isArray(arr)) continue;
      for (const it of arr) if (it && typeof it.id === "string" && !out.has(it.id)) out.set(it.id, { topic, it });
    }
    return out;
  }

  // The platform packs' shapes (core/runner.js; synced since the P2-P4
  // compliance round, F9): xp.<bank>.seen is a flat array of question IDs, and
  // xp.<bank>.mistakes is { id: { t: chapter, s: step, d: due day } }.
  const isFlatMistakes = (m) => isObj(m) && Object.values(m).every(v => isObj(v) && !Array.isArray(v) && ("s" in v || "d" in v || "t" in v));
  const flatRank = (r) => [num(r && r.s), r && typeof r.d === "string" ? r.d : ""];
  const cmpFlat = (x, y) => { const a = flatRank(x), b = flatRank(y); return a[0] !== b[0] ? (a[0] < b[0] ? -1 : 1) : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0; };
  // Union of IDs; an ID on both sides keeps the record further along its review
  // steps; one on one side only is kept unless it was there at the last sync
  // and unchanged (then the other device cleared it).
  function mergeFlatMistakes(a, b, base) {
    const B = isFlatMistakes(base) ? base : {};
    const out = {};
    const gone = (id, r) => id in B && cmpFlat(r, B[id]) <= 0;
    for (const [id, r] of Object.entries(a)) {
      if (id in b) out[id] = cmpFlat(b[id], r) > 0 ? b[id] : r;
      else if (!gone(id, r)) out[id] = r;
    }
    for (const [id, r] of Object.entries(b)) if (!(id in a) && !gone(id, r)) out[id] = r;
    return out;
  }

  const MERGERS = {
    scores(a, b) { return byDay(a, b, mergeScoreDay); },

    seen(a, b) {
      // Platform shape: one array of IDs (the other device's count as older).
      if (Array.isArray(a) || Array.isArray(b)) {
        if (!Array.isArray(a)) return b;
        if (!Array.isArray(b)) return a;
        const have = new Set(a);
        const list = b.filter(id => !have.has(id)).concat(a);
        return list.length > SEEN_CAP ? list.slice(-SEEN_CAP) : list;
      }
      if (!isObj(a)) return b;
      if (!isObj(b)) return a;
      const out = { ...b, ...a };
      for (const s of Object.keys(b)) {
        if (!Array.isArray(b[s])) continue;
        const mine = Array.isArray(a[s]) ? a[s] : [];
        const have = new Set(mine);
        // The other device's IDs count as older: the cap drops them first.
        const list = b[s].filter(id => !have.has(id)).concat(mine);
        out[s] = list.length > SEEN_CAP ? list.slice(-SEEN_CAP) : list;
      }
      return out;
    },

    mistakes(a, b, base) {
      if (!isObj(a)) return b;
      if (!isObj(b)) return a;
      // Platform shape (an empty object counts as either): the flat merge.
      if (isFlatMistakes(a) && isFlatMistakes(b)) return mergeFlatMistakes(a, b, base);
      const L = indexMistakes(a), R = indexMistakes(b), B = indexMistakes(base);
      const out = {};
      const put = (topic, it) => { (out[topic] = out[topic] || []).push(it); };
      const unchangedSinceBase = (rec, id) => B.has(id) && cmpRank(mistakeRank(rec), mistakeRank(B.get(id).it)) <= 0;
      for (const [topic, arr] of Object.entries(a)) {
        if (!Array.isArray(arr)) { out[topic] = arr; continue; }
        for (const it of arr) {
          if (!it || typeof it.id !== "string") { put(topic, it); continue; }
          if (L.get(it.id).it !== it) continue; // duplicate ID inside one topic list
          const r = R.get(it.id);
          if (r) put(topic, cmpRank(mistakeRank(r.it), mistakeRank(it)) > 0 ? r.it : it);
          else if (!unchangedSinceBase(it, it.id)) put(topic, it); // else: cleared on the other device
        }
      }
      for (const [id, r] of R) {
        if (L.has(id)) continue;
        if (!unchangedSinceBase(r.it, id)) put(r.topic, r.it); // else: cleared on this device
      }
      for (const k of Object.keys(out)) if (Array.isArray(out[k]) && out[k].length === 0) delete out[k];
      return out;
    },

    tests(a, b) {
      if (!Array.isArray(a)) return b;
      if (!Array.isArray(b)) return a;
      const idOf = (e) => (e && e.id !== undefined && e.id !== null ? "id:" + String(e.id) : "json:" + canon(e));
      const have = new Set(a.map(idOf));
      const all = a.concat(b.filter(e => !have.has(idOf(e))));
      const dated = all.map((e, i) => ({ e, i, d: e && typeof e.date === "string" ? e.date : "" }));
      dated.sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : x.i - y.i));
      return dated.map(x => x.e).slice(-TESTS_CAP);
    },

    badges(a, b) {
      return byDay(a, b, (x, y) => {
        if (x === "earlier" || y === "earlier") return "earlier";
        if (typeof x !== "string") return y;
        if (typeof y !== "string") return x;
        return x <= y ? x : y;
      });
    },

    stats(a, b) {
      if (!isObj(a)) return b;
      if (!isObj(b)) return a;
      const out = { ...b, ...a };
      for (const k of ["total", "correct", "sets", "tests", "hints", "bestStreak"]) out[k] = Math.max(num(a[k]), num(b[k]));
      const days = [a.since, b.since].filter(d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
      if (days.length) out.since = days[0];
      if (isObj(a.topics) || isObj(b.topics)) {
        out.topics = byDay(isObj(a.topics) ? a.topics : {}, isObj(b.topics) ? b.topics : {},
          (x, y) => (num(y && y.n) > num(x && x.n) ? y : x));
      }
      return out;
    },

    daily(a, b) {
      return byDay(a, b, (x, y) => {
        if (!isObj(x)) return y;
        if (!isObj(y)) return x;
        const out = { ...y, ...x, q: Math.max(num(x.q), num(y.q)), c: Math.max(num(x.c), num(y.c)) };
        if (x.met === true || y.met === true) out.met = true;
        if (x.legacy === true || y.legacy === true) out.legacy = true;
        return out;
      }, DAYS_CAP);
    },

    dayMax(a, b) { return byDay(a, b, (x, y) => Math.max(num(x), num(y))); },

    activity(a, b) {
      return byDay(a, b, (x, y) => {
        if (!isObj(x)) return y;
        if (!isObj(y)) return x;
        const out = { ...y, ...x };
        for (const k of new Set(Object.keys(x).concat(Object.keys(y)))) {
          if (Array.isArray(x[k]) || Array.isArray(y[k])) out[k] = maxPair(x[k], y[k]);
        }
        return out;
      }, DAYS_CAP);
    },
  };

  /*
   * Three-way merge of one key. Values are parsed JSON (null = absent).
   * lMtime / rMtime: when each side last changed (ms; 0 = unknown), for lww.
   */
  function merge3(key, local, remote, base, lMtime, rMtime) {
    const cl = canon(local), cr = canon(remote), cb = canon(base);
    if (cr === cb || cl === cr) return local;   // only this device changed (or nothing)
    if (cl === cb) return remote;               // only the server changed
    const s = strategyFor(key);
    if (!s || s === "lww") return num(lMtime) > num(rMtime) ? local : remote;
    if (local === null) return remote;
    if (remote === null) return local;
    try {
      return MERGERS[s](local, remote, base);
    } catch (_) {
      return num(lMtime) > num(rMtime) ? local : remote;
    }
  }

  // ── Digest for the daily report (computed here, from merged local data) ──

  function addDays(day, n) {
    const [y, m, d] = day.split("-").map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return t.toISOString().slice(0, 10);
  }
  function localDay(date) {
    const d = date || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // read(key) -> parsed value or null. tests: script.js TESTS (scales), coach: COACH.
  function buildDigest(read, opts) {
    const today = opts.today || localDay();
    const daily = isObj(read("sat-prep-daily")) ? read("sat-prep-daily") : {};
    const study = isObj(read("sat-prep-study-time")) ? read("sat-prep-study-time") : {};
    const activity = isObj(read("sat-prep-activity")) ? read("sat-prep-activity") : {};
    const scores = isObj(read("sat-prep-scores")) ? read("sat-prep-scores") : {};
    const profile = isObj(read("sat-prep-profile")) ? read("sat-prep-profile") : {};
    const goal = isObj(read("sat-prep-goal")) ? read("sat-prep-goal") : {};
    const tests = opts.tests || {};
    // The default test, PSAT/NMSQT & PSAT 10 (PSAT 8/9 left the site, owner 2026-11-29).
    const testKey = tests[profile.test] ? profile.test : "psat";
    const t = tests[testKey] || { name: "PSAT/NMSQT & PSAT 10", min: 160, max: 760 };
    const scale = (f) => Math.round((t.min + Math.min(1, Math.max(0, f)) * (t.max - t.min)) / 10) * 10;
    const mean = (arr) => { const v = (Array.isArray(arr) ? arr : []).filter(x => typeof x === "number" && x >= 0 && x <= 1); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
    const days = {};
    for (let i = 0; i < DIGEST_DAYS; i++) {
      const d = addDays(today, -i);
      const dr = isObj(daily[d]) ? daily[d] : null;
      const ac = isObj(activity[d]) ? activity[d] : null;
      const sc = isObj(scores[d]) ? scores[d] : null;
      const secs = num(study[d]);
      if (!dr && !ac && !sc && !secs) continue;
      const irt = sc && isObj(sc.irt) ? sc.irt : {};
      const rw = mean(irt.rw), math = mean(irt.math);
      const sets = (Array.isArray(irt.rw) ? irt.rw.length : 0) + (Array.isArray(irt.math) ? irt.math.length : 0);
      days[d] = {
        q: dr ? num(dr.q) : 0, c: dr ? num(dr.c) : 0,
        rw: ac ? pair(ac.rw) : [0, 0], math: ac ? pair(ac.math) : [0, 0],
        secs: Math.floor(secs), sets,
        est: { rw: rw === null ? null : scale(rw), math: math === null ? null : scale(math) },
      };
    }
    let streak = null;
    if (opts.coach && typeof opts.coach.streakInfo === "function") {
      try {
        const schedule = Array.isArray(goal.schedule) ? goal.schedule : [];
        const info = opts.coach.streakInfo(daily, schedule, today);
        streak = { current: info.current, best: info.best, asOf: today };
      } catch (_) {}
    }
    return { v: 1, test: { key: testKey, name: t.name, min: t.min, max: t.max }, tz: opts.tz || null, updated: today, days, streak };
  }

  // ── Engine ──

  /*
   * opts: {
   *   backend      backend.js adapter (loadProgress, saveProgress)
   *   userId
   *   storage      localStorage (getItem/setItem/removeItem/key/length)
   *   stateStore   { get(name), set(name, string), remove(name) } for the sync state
   *   canSync()    false while consent is pending (progress stays on the device)
   *   onStatus(s)  { state: idle|syncing|synced|offline|local|error, pending, lastSync, error }
   *   onApplied(keys)  local keys changed by a sync
   *   digest()     () => digest object or null (needs script.js loaded)
   * }
   */
  function createEngine(opts) {
    const storage = opts.storage;
    const stateName = "sync:" + opts.userId;
    let running = null;
    let timer = null;
    let started = false;
    let status = { state: "idle", pending: 0, lastSync: null, error: null };
    let again = false;
    let applying = false;          // writeLocal is writing: not a change by the page
    const stampName = stateName + ":w";

    // Settings stay on the device when someone signs out (KEEP_ON_SIGN_OUT), so
    // they carry their own owner: only settings this account wrote or pulled
    // are uploaded, never a previous user's (or ones of unknown origin).
    const ownerName = (key) => "owner:" + key;
    function ownsKey(key) {
      if (!KEEP_ON_SIGN_OUT.has(key)) return true;
      try { return opts.stateStore.get(ownerName(key)) === opts.userId; } catch (_) { return false; }
    }
    function claimKey(key) {
      if (!KEEP_ON_SIGN_OUT.has(key)) return;
      try { opts.stateStore.set(ownerName(key), opts.userId); } catch (_) {}
    }
    // This tab still holds this account's data: account.js's owner tag and the
    // saved session both say so. Another tab can sign someone else in at any
    // time; from then on this engine neither uploads nor writes anything.
    function sameAccount() {
      try {
        if (opts.ownsData && !opts.ownsData()) return false;
        const b = opts.backend;
        if (b && typeof b.storedUserId === "function" && b.storedUserId() !== opts.userId) return false;
        return true;
      } catch (_) { return false; }
    }
    const foreign = () => Object.assign(new Error("Signed in as another account in another tab"), { code: "foreign" });

    // When the page last changed each latest-wins key (ms), stamped as it
    // writes, so an offline change keeps its real age (see noteWrite).
    function loadStamps() {
      try { const w = JSON.parse(opts.stateStore.get(stampName) || "null"); return isObj(w) ? w : {}; } catch (_) { return {}; }
    }
    function saveStamps(w) {
      try { if (Object.keys(w).length) opts.stateStore.set(stampName, JSON.stringify(w)); else opts.stateStore.remove(stampName); } catch (_) {}
    }
    // A write by the page (the localStorage hook below; tests call it directly).
    function noteWrite(key, before, after) {
      if (applying || before === after) return;
      const s = strategyFor(key);
      if (!s) return;
      claimKey(key);
      if (s === "lww") { const w = loadStamps(); w[key] = Date.now(); saveStamps(w); }
    }

    function loadState() {
      let st = null;
      try { st = JSON.parse(opts.stateStore.get(stateName) || "null"); } catch (_) {}
      if (!isObj(st) || st.v !== 1) st = { v: 1, base: {}, rev: {}, rmtime: {}, mtime: {}, since: null, initialized: false, lastSync: null };
      for (const k of ["base", "rev", "rmtime", "mtime"]) if (!isObj(st[k])) st[k] = {};
      return st;
    }
    function saveState(st) {
      try { opts.stateStore.set(stateName, JSON.stringify(st)); } catch (_) {}
    }

    function schemaOk() {
      // script.js's SCHEMA_VERSION is a global binding once it has loaded.
      // eslint-disable-next-line no-undef
      const want = typeof SCHEMA_VERSION === "number" ? SCHEMA_VERSION : SCHEMA_MIN;
      let v = NaN, raw = null;
      try { raw = storage.getItem("sat-prep-schema"); v = parseInt(raw, 10); } catch (_) {}
      if (Number.isFinite(v)) return v >= want;
      // No version yet and no question IDs here (a new device, or after
      // sign-out): nothing to migrate, so IDs from the server can come in.
      try { return raw === null && [...ID_KEYS].every(k => storage.getItem(k) === null); } catch (_) { return false; }
    }

    function candidateKeys(st) {
      const keys = new Set(Object.keys(st.base));
      try {
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (strategyFor(k)) keys.add(k);
        }
      } catch (_) {}
      return [...keys].filter(k => strategyFor(k));
    }

    // Keys whose local value differs from the base; stamps when the change was seen.
    function scanDirty(st, stamp) {
      const out = [];
      const now = Date.now();
      for (const k of candidateKeys(st)) {
        if (!ownsKey(k)) continue; // someone else's settings: never uploaded
        let raw = null;
        try { raw = storage.getItem(k); } catch (_) { continue; }
        const base = Object.prototype.hasOwnProperty.call(st.base, k) ? st.base[k] : null;
        if (raw === base) { delete st.mtime[k]; continue; }
        const p = parse(raw);
        if (!p.ok) continue; // unreadable on this device: leave it for script.js
        if (canon(p.v) === base) { delete st.mtime[k]; continue; }
        out.push(k);
        if (stamp && !(k in st.mtime)) st.mtime[k] = st.initialized ? now : 0;
      }
      return out;
    }

    function pending() {
      if (!opts.userId) return 0;
      return scanDirty(loadState(), false).length;
    }

    function setStatus(patch) {
      status = { ...status, ...patch };
      try { opts.onStatus && opts.onStatus(status); } catch (_) {}
    }

    const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;
    const isNetwork = (e) => !!e && (e.code === "network" || e.name === "TypeError");

    function writeLocal(key, value) {
      applying = true;
      try {
        claimKey(key);
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, JSON.stringify(value));
        // script.js keeps a safety copy of weak spots; keep it equal to the main key.
        if (key === "sat-prep-mistakes") {
          if (value === null) storage.removeItem("sat-prep-mistakes-copy");
          else storage.setItem("sat-prep-mistakes-copy", JSON.stringify(value));
        }
        return true;
      } catch (_) { return false; } finally { applying = false; }
    }

    async function syncKey(st, key, row, result) {
      for (let attempt = 0; attempt < 4; attempt++) {
        if (!sameAccount()) throw foreign();
        let localRaw = null;
        try { localRaw = storage.getItem(key); } catch (_) { return; }
        const lp = parse(localRaw);
        if (!ownsKey(key)) {
          // Settings left by someone else: the account's own copy replaces
          // them if it has one; otherwise they stay on the device, unsent.
          if (row && row.value !== null && row.value !== undefined) {
            if ((!lp.ok || canon(lp.v) !== canon(row.value)) && writeLocal(key, row.value)) result.applied.push(key);
            claimKey(key);
            st.base[key] = canon(row.value);
            st.rev[key] = row.rev;
            st.rmtime[key] = num(row.meta && row.meta.mtime);
          }
          return;
        }
        if (!lp.ok) return;
        const hasBase = Object.prototype.hasOwnProperty.call(st.base, key);
        const base = hasBase ? parse(st.base[key]).v : null;
        // A key the pull didn't return is unchanged on the server since the base.
        const remote = row ? row.value : base;
        const rMtime = row ? num(row.meta && row.meta.mtime) : num(st.rmtime[key]);
        const stamp = loadStamps()[key];
        const lMtime = num(stamp) || num(st.mtime[key]);
        const merged = merge3(key, lp.v, remote, base, lMtime, rMtime);
        const mc = canon(merged);
        let rev = row ? row.rev : num(st.rev[key]);
        let mtime = rMtime;
        if (mc !== canon(remote)) {
          mtime = mc === canon(lp.v) ? lMtime : Date.now();
          if (!sameAccount()) throw foreign();
          const res = await opts.backend.saveProgress({ key, value: merged, meta: { mtime, schema: SCHEMA_MIN }, baseRev: rev });
          if (!res.ok && res.row) { row = res.row; continue; } // someone else wrote first: merge with theirs
          if (!res.ok) {
            // The server has no row for this key any more: start it again
            // from what this device holds (an insert, rev 0).
            row = null;
            delete st.base[key];
            st.rev[key] = 0;
            delete st.rmtime[key];
            continue;
          }
          rev = res.row.rev;
          result.pushed.push(key);
        }
        // The page may have written this key while we waited for the server.
        let nowRaw = null;
        try { nowRaw = storage.getItem(key); } catch (_) {}
        if (nowRaw === localRaw) {
          if (!sameAccount()) throw foreign();
          const w = loadStamps();
          if (key in w && w[key] === stamp) { delete w[key]; saveStamps(w); }
          if (mc !== canon(lp.v) && writeLocal(key, merged)) {
            result.applied.push(key);
            // Question IDs from the server are current ones (see the top).
            if (ID_KEYS.has(key)) { try { if (storage.getItem("sat-prep-schema") === null) storage.setItem("sat-prep-schema", String(SCHEMA_MIN)); } catch (_) {} }
          }
          if (mc === null) delete st.base[key]; else st.base[key] = mc;
        } else {
          // Merge that newer local value with the server's next time round.
          if (localRaw === null) delete st.base[key]; else st.base[key] = canon(lp.v);
        }
        st.rev[key] = rev;
        st.rmtime[key] = mtime;
        delete st.mtime[key];
        return;
      }
      result.failed.push(key); // still not saved after every try
    }

    async function pushDigest(st, result) {
      if (!opts.digest) return;
      let d = null;
      try { d = opts.digest(); } catch (_) {}
      if (!d) return;
      const dc = canon(d);
      if (st.base[DIGEST_KEY] === dc) return;
      let rev = num(st.rev[DIGEST_KEY]);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (!sameAccount()) throw foreign();
        const res = await opts.backend.saveProgress({ key: DIGEST_KEY, value: d, meta: { mtime: Date.now() }, baseRev: rev });
        if (res.ok) { st.base[DIGEST_KEY] = dc; st.rev[DIGEST_KEY] = res.row.rev; result.pushed.push(DIGEST_KEY); return; }
        rev = res.row ? res.row.rev : 0;
      }
      result.failed.push(DIGEST_KEY);
    }

    async function run() {
      const result = { ok: false, applied: [], pushed: [], failed: [] };
      if (!sameAccount()) { lockOut(); return result; }
      if (!opts.canSync()) { setStatus({ state: "local", pending: pending() }); return result; }
      if (offline()) { setStatus({ state: "offline", pending: pending() }); return result; }
      const st = loadState();
      const dirty = scanDirty(st, true);
      saveState(st);
      setStatus({ state: "syncing", pending: dirty.length });
      try {
        const from = Number.isFinite(tsMs(st.since)) ? new Date(tsMs(st.since) - PULL_OVERLAP_MS).toISOString() : null;
        const pulled = await opts.backend.loadProgress({ since: from });
        const rows = new Map();
        let since = st.since;
        for (const r of pulled.rows || []) {
          if (!r || typeof r.key !== "string") continue;
          if (r.key !== DIGEST_KEY && strategyFor(r.key)) rows.set(r.key, r);
          if (Number.isFinite(tsMs(r.updated_at)) && (!since || tsMs(r.updated_at) > tsMs(since))) since = r.updated_at;
        }
        const ids = schemaOk();
        const keys = new Set(dirty.concat([...rows.keys()]));
        for (const key of keys) {
          if (ID_KEYS.has(key) && !ids) continue; // after the ID migration (see the top)
          await syncKey(st, key, rows.get(key) || null, result);
        }
        // Pulled rows not merged yet (ID keys before migration) are fetched again next time.
        const skipped = [...rows.keys()].some(k => ID_KEYS.has(k) && !ids);
        if (!skipped) st.since = since;
        st.initialized = true;
        await pushDigest(st, result);
        if (result.failed.length) {
          // Some key couldn't be saved (kept conflicting): not "synced".
          saveState(st);
          setStatus({ state: "error", pending: scanDirty(st, false).length, error: "Couldn't save " + result.failed.join(", ") });
        } else {
          st.lastSync = new Date().toISOString();
          saveState(st);
          result.ok = true;
          setStatus({ state: "synced", pending: scanDirty(st, false).length, lastSync: st.lastSync, error: null });
        }
        if (result.applied.length) { try { opts.onApplied && opts.onApplied(result.applied); } catch (_) {} }
      } catch (e) {
        if (e && e.code === "foreign") { lockOut(); return result; }
        saveState(st);
        setStatus({ state: isNetwork(e) || offline() ? "offline" : "error", pending: scanDirty(st, false).length, error: e && e.message ? e.message : String(e) });
      }
      return result;
    }

    // Another account took over this device: stop, and keep this account's
    // sync state as it was (its data is no longer the one in localStorage).
    function lockOut() {
      try { stop(); } catch (_) {}
      setStatus({ state: "locked" });
      try { opts.onForeign && opts.onForeign(); } catch (_) {}
    }

    // One sync at a time, across tabs too when the browser has Web Locks.
    function syncNow() {
      if (running) { again = true; return running; }
      const go = () => run();
      const locked = typeof navigator !== "undefined" && navigator.locks && navigator.locks.request
        ? navigator.locks.request("satprep-sync-" + opts.userId, go)
        : go();
      running = Promise.resolve(locked).finally(() => {
        running = null;
        if (again) { again = false; schedule(1000); }
      });
      return running;
    }

    let soon = null;
    function schedule(ms) {
      if (!started) return;
      clearTimeout(soon);
      soon = setTimeout(() => { syncNow(); }, ms);
    }

    // Local writes by the page (any tab) bring the next sync forward.
    function onWrite(key, before, after) {
      noteWrite(key, before, after);
      if (strategyFor(key)) schedule(4000);
    }
    function onOnline() { schedule(500); }
    function onVisible() { if (!document.hidden) schedule(500); else syncNow(); }

    function start() {
      if (started) return;
      started = true;
      writeHooks.add(onWrite);
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", () => setStatus({ state: "offline", pending: pending() }));
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("storage", (e) => { if (e.key) onWrite(e.key); });
      timer = setInterval(() => { if (!document.hidden) syncNow(); }, 60 * 1000);
    }
    function stop() {
      started = false;
      writeHooks.delete(onWrite);
      clearInterval(timer);
      clearTimeout(soon);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
    }

    return {
      syncNow, start, stop, pending, noteWrite,
      status: () => status,
      state: loadState,
      forget() { try { opts.stateStore.remove(stateName); } catch (_) {} },
    };
  }

  // One wrapper around localStorage writes, so a sync follows soon after the
  // page saves progress (instead of waiting for the next minute's check).
  // Hooks get (key, value before, value after).
  // The write guard (account.js) is asked before any sat-prep-* (or xp.*) write: once
  // another tab has switched this device to another account, this tab's
  // writes are dropped instead of landing in the other account's progress.
  const writeHooks = new Set();
  let writeGuard = null;
  function setWriteGuard(fn) { writeGuard = typeof fn === "function" ? fn : null; }
  if (typeof Storage !== "undefined" && !Storage.prototype.__satprepHooked) {
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    const isLocal = (s) => typeof localStorage !== "undefined" && s === localStorage;
    const blocked = (k) => !!writeGuard && KEYS.isManaged(k) && !writeGuard(k);
    Storage.prototype.setItem = function (k, v) {
      const mine = isLocal(this);
      k = String(k);
      if (mine && blocked(k)) return;
      const before = mine && writeHooks.size ? this.getItem(k) : null;
      set.call(this, k, v);
      if (mine && writeHooks.size) writeHooks.forEach(f => f(k, before, String(v)));
    };
    Storage.prototype.removeItem = function (k) {
      const mine = isLocal(this);
      k = String(k);
      if (mine && blocked(k)) return;
      const before = mine && writeHooks.size ? this.getItem(k) : null;
      remove.call(this, k);
      if (mine && writeHooks.size) writeHooks.forEach(f => f(k, before, null));
    };
    Storage.prototype.__satprepHooked = true;
  }

  // Progress keys of this device: every sat-prep-* and xp.* key (for sign-out and export).
  function progressKeys(storage, keepPrefs) {
    const out = [];
    try {
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (!KEYS.isManaged(k)) continue;
        if (keepPrefs && KEEP_ON_SIGN_OUT.has(k)) continue;
        out.push(k);
      }
    } catch (_) {}
    return out;
  }

  const SYNC = {
    PREFIX, DIGEST_KEY, SCHEMA_MIN, STRATEGY, LOCAL_ONLY, KEEP_ON_SIGN_OUT, ID_KEYS,
    strategyFor, merge3, MERGERS, multisetUnion, buildDigest, createEngine, progressKeys, canon, parse, localDay, setWriteGuard,
  };
  root.SYNC = SYNC;
  if (typeof module !== "undefined" && module.exports) module.exports = SYNC;
})(typeof self !== "undefined" ? self : globalThis);
