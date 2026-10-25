#!/usr/bin/env node
/*
 * Tester's Phase 4c sync simulation (no browser). Two or three "devices" (own
 * localStorage + own sync state) share one in-memory server with the same rev
 * semantics as save_progress(). Server calls take random time, so syncs of
 * different devices interleave, and devices keep writing while a sync is in
 * flight. Randomised over many seeds. Checks, after everything has settled:
 *   - every device and the server converge to the same values
 *   - nothing is lost: every seen ID, finished test, unique score and every
 *     weak spot that was never cleared anywhere is present
 *   - nothing is double counted: counters are <= the true total, multiset
 *     score entries never exceed how many were really added
 *   - weak spots cleared on one device and untouched elsewhere stay cleared
 * plus targeted cases: latest-wins after an offline period, a key whose row
 * disappears from the server (uploaded again), and a key that keeps failing
 * (reported as an error, not "synced").
 *   node tests/p4c-sync-sim-test.js [seeds]
 */
const path = require("path");
const { check, info, summary, noWebLocks } = require("./lib");
noWebLocks(); // simulated devices share this process (see lib.js)
const ROOT = path.resolve(__dirname, "..");
const S = require(path.join(ROOT, "sync.js"));
const COACH = require(path.join(ROOT, "coach.js"));

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

class MemStorage {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
}
const memState = () => { const m = new Map(); return { get: k => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, v), remove: k => m.delete(k) }; };
const clone = (v) => JSON.parse(JSON.stringify(v));

function makeServer(rand) {
  const server = { rows: new Map(), clock: Date.parse("2026-10-07T00:00:00Z"), hooks: [] };
  const delay = async () => {
    // 1-3 event-loop turns (setTimeout 0 and 1 are the same in Node), not real
    // milliseconds: only the order matters here, and a Windows timer tick is ~15 ms.
    for (let n = Math.max(1, Math.floor(rand() * 4)); n > 0; n--) await new Promise(r => setImmediate(r));
    // Writes by the page while a request is in flight.
    for (const h of server.hooks.splice(0)) h();
  };
  server.backend = () => ({
    async loadProgress({ since } = {}) {
      await delay();
      const rows = [...server.rows.entries()].filter(([, r]) => !since || Date.parse(r.updated_at) > Date.parse(since)).map(([key, r]) => ({ key, ...clone(r) }));
      await delay();
      return { rows };
    },
    async saveProgress({ key, value, meta, baseRev }) {
      await delay();
      const cur = server.rows.get(key);
      if ((cur ? cur.rev : 0) !== (baseRev || 0)) { await delay(); return { ok: false, row: cur ? { key, ...clone(cur) } : null }; }
      server.clock += server.step ? server.step() : 7;
      const row = { value: clone(value), meta: meta || {}, rev: (cur ? cur.rev : 0) + 1, updated_at: new Date(server.clock).toISOString() };
      server.rows.set(key, row);
      await delay();
      return { ok: true, row: { key, ...clone(row) } };
    },
  });
  return server;
}

function makeDevice(name, server) {
  const storage = new MemStorage();
  storage.setItem("sat-prep-schema", String(S.SCHEMA_MIN));
  const engine = S.createEngine({ backend: server.backend(), userId: "u1", storage, stateStore: memState(), canSync: () => true, onApplied: () => {}, digest: null });
  return { name, storage, engine, truth: { answers: 0, seen: new Set(), tests: new Set(), scores: [], dupScores: 0, missed: new Set(), cleared: new Set() } };
}
const read = (d, k) => { try { return JSON.parse(d.storage.getItem(k) || "null"); } catch (_) { return null; } };
// As the page writes: the browser's localStorage hook (sync.js) tells the engine.
const write = (d, k, v) => { const before = d.storage.getItem(k); d.storage.setItem(k, JSON.stringify(v)); d.engine.noteWrite(k, before, d.storage.getItem(k)); };

const DAY = "2026-10-07";
let uid = 0;
// One "answer" on a device, as script.js does it: read fresh, change, write.
function answer(d, rand, shared) {
  const st = read(d, "sat-prep-stats") || { total: 0, correct: 0 };
  st.total = (st.total || 0) + 1;
  write(d, "sat-prep-stats", st);
  const daily = read(d, "sat-prep-daily") || {};
  daily[DAY] = { ...(daily[DAY] || {}), q: ((daily[DAY] || {}).q || 0) + 1 };
  write(d, "sat-prep-daily", daily);
  d.truth.answers++;
  const seen = read(d, "sat-prep-seen") || { math: [] };
  const id = "m" + (uid++).toString(16).padStart(10, "0");
  seen.math = (seen.math || []).concat(id);
  write(d, "sat-prep-seen", seen);
  d.truth.seen.add(id);
  // Weak spots: miss a new or a shared question, or review one.
  const m = read(d, "sat-prep-mistakes") || {};
  const list = m.algebra || [];
  const r = rand();
  if (r < 0.35) {
    const qid = rand() < 0.5 && shared.length ? shared[Math.floor(rand() * shared.length)] : id;
    const i = list.findIndex(x => x.id === qid);
    const it = COACH.srsMiss(i >= 0 ? list[i] : { id: qid, timesMissed: 0 }, DAY);
    if (i >= 0) list[i] = it; else list.push(it);
    d.truth.missed.add(qid);
    if (!shared.includes(qid)) shared.push(qid);
  } else if (r < 0.55 && list.length) {
    // A correct review: force it due, then step it (clears at the last step).
    const i = Math.floor(rand() * list.length);
    const it = { ...list[i], due: DAY };
    const next = COACH.srsCorrect(it, DAY);
    if (next) list[i] = next; else { d.truth.cleared.add(list[i].id); list.splice(i, 1); }
  }
  if (list.length) m.algebra = list; else delete m.algebra;
  write(d, "sat-prep-mistakes", m);
  // Practice scores: a unique value (must never be lost) or a common one (0.5).
  const sc = read(d, "sat-prep-scores") || {};
  const day = sc[DAY] || { math: [] };
  if (rand() < 0.3) { day.math = (day.math || []).concat(0.5); d.truth.dupScores++; }
  else { const v = Math.round(rand() * 1e9) / 1e9 + uid; day.math = (day.math || []).concat(v); d.truth.scores.push(v); }
  sc[DAY] = day;
  write(d, "sat-prep-scores", sc);
  if (rand() < 0.1 && d.truth.tests.size < 6) {
    const tests = read(d, "sat-prep-tests") || [];
    const tid = d.name + "-t" + uid;
    tests.push({ id: tid, date: "2026-10-0" + (1 + Math.floor(rand() * 7)) });
    write(d, "sat-prep-tests", tests);
    d.truth.tests.add(tid);
  }
  if (rand() < 0.1) write(d, "sat-prep-goal", { type: "questions", amount: 10 + Math.floor(rand() * 50) });
}

async function settle(devs) {
  for (let round = 0; round < 4; round++) for (const d of devs) await d.engine.syncNow();
}

async function runSeed(seed, nDev, realClock) {
  const rand = rng(seed);
  const server = makeServer(rand);
  // Real time between writes (up to a minute), so pulls don't always overlap every row.
  if (realClock) server.step = () => Math.floor(rand() * 60000);
  const devs = Array.from({ length: nDev }, (_, i) => makeDevice("D" + i, server));
  const shared = [];
  const steps = 40 + Math.floor(rand() * 40);
  const inflight = [];
  for (let s = 0; s < steps; s++) {
    const d = devs[Math.floor(rand() * nDev)];
    const r = rand();
    if (r < 0.6) answer(d, rand, shared);
    else if (r < 0.8) inflight.push(d.engine.syncNow());
    else {
      // A write that lands while a sync of this device is in flight.
      inflight.push(d.engine.syncNow());
      server.hooks.push(() => answer(d, rand, shared));
    }
    if (rand() < 0.3) { await Promise.all(inflight.splice(0)); }
  }
  await Promise.all(inflight.splice(0));
  for (const h of server.hooks.splice(0)) h();
  await settle(devs);

  const problems = [];
  const keys = new Set([...server.rows.keys()]);
  for (const d of devs) for (const k of d.storage.m.keys()) if (S.strategyFor(k)) keys.add(k);
  for (const k of keys) {
    const sv = server.rows.has(k) ? JSON.stringify(server.rows.get(k).value) : null;
    for (const d of devs) {
      const lv = d.storage.getItem(k) === null ? null : JSON.stringify(JSON.parse(d.storage.getItem(k)));
      if (lv !== sv) problems.push(`not converged: ${d.name} ${k}`);
    }
  }
  const fin = (k) => (server.rows.has(k) ? server.rows.get(k).value : null);
  const seen = new Set((fin("sat-prep-seen") || {}).math || []);
  for (const d of devs) for (const id of d.truth.seen) if (!seen.has(id)) problems.push(`seen lost: ${id} from ${d.name}`);
  const tests = new Set((fin("sat-prep-tests") || []).map(t => t.id));
  for (const d of devs) for (const id of d.truth.tests) if (!tests.has(id)) problems.push(`test lost: ${id}`);
  const scores = ((fin("sat-prep-scores") || {})[DAY] || {}).math || [];
  for (const d of devs) for (const v of d.truth.scores) if (!scores.includes(v)) problems.push(`score lost: ${v}`);
  const uniq = devs.reduce((a, d) => a + d.truth.scores.length, 0);
  const dups = scores.filter(v => v === 0.5).length;
  const dupTotal = devs.reduce((a, d) => a + d.truth.dupScores, 0);
  if (scores.length - dups !== uniq) problems.push(`unique scores count ${scores.length - dups} != ${uniq} (double counted or lost)`);
  if (dups > dupTotal) problems.push(`0.5 scores double counted: ${dups} > ${dupTotal}`);
  if (dupTotal && dups < Math.max(...devs.map(d => d.truth.dupScores))) problems.push(`0.5 scores below one device's own count`);
  const total = (fin("sat-prep-stats") || {}).total || 0;
  const trueTotal = devs.reduce((a, d) => a + d.truth.answers, 0);
  if (total > trueTotal) problems.push(`stats.total double counted ${total} > ${trueTotal}`);
  if (total < Math.max(...devs.map(d => d.truth.answers))) problems.push(`stats.total ${total} below one device's own answers`);
  const q = (((fin("sat-prep-daily") || {})[DAY]) || {}).q || 0;
  if (q > trueTotal) problems.push(`daily.q double counted`);
  const mk = new Set(Object.values(fin("sat-prep-mistakes") || {}).flat().map(x => x.id));
  const everCleared = new Set(devs.flatMap(d => [...d.truth.cleared]));
  for (const d of devs) for (const id of d.truth.missed) if (!everCleared.has(id) && !mk.has(id)) problems.push(`weak spot lost (never cleared): ${id}`);
  return { problems, total, trueTotal, keys: keys.size };
}

(async () => {
  const seeds = parseInt(process.argv[2] || "300", 10);
  let bad = 0, under = 0, sumTrue = 0, sumGot = 0;
  const examples = [];
  for (let seed = 1; seed <= seeds; seed++) {
    for (const n of [2, 3]) {
      const r = await runSeed(seed * 7919 + n, n);
      sumTrue += r.trueTotal; sumGot += r.total;
      if (r.total < r.trueTotal) under++;
      if (r.problems.length) { bad++; if (examples.length < 8) examples.push({ seed, n, p: r.problems.slice(0, 6) }); }
    }
  }
  check(bad === 0, `random interleaved syncs (${seeds * 2} runs, 2 and 3 devices): converged, nothing lost, nothing double counted`, examples);
  info(`stats.total undercount (by design): ${under}/${seeds * 2} runs; counted ${sumGot} of ${sumTrue} answers (${(100 * sumGot / sumTrue).toFixed(1)}%)`);
  {
    let bad2 = 0; const ex2 = [];
    for (let seed = 1; seed <= seeds; seed++) {
      for (const n of [2, 3]) {
        const r = await runSeed(seed * 104729 + n, n, true);
        if (r.problems.length) { bad2++; if (ex2.length < 6) ex2.push({ seed, n, p: r.problems.slice(0, 5) }); }
      }
    }
    check(bad2 === 0, `same, with up to a minute between server writes (${seeds * 2} runs): nothing lost`, { failingRuns: bad2, examples: ex2 });
  }

  // ── Taking turns (each device syncs before the other is used): exact counts ──
  {
    const rand = rng(11);
    const server = makeServer(rand);
    const A = makeDevice("A", server), B = makeDevice("B", server);
    const shared = [];
    for (let i = 0; i < 30; i++) {
      const d = i % 3 === 0 ? B : A;
      await d.engine.syncNow();
      answer(d, rand, shared);
      if (rand() < 0.5) answer(d, rand, shared);
      await d.engine.syncNow();
    }
    await settle([A, B]);
    const total = server.rows.get("sat-prep-stats").value.total;
    const want = A.truth.answers + B.truth.answers;
    const scores = server.rows.get("sat-prep-scores").value[DAY].math.filter(v => v === 0.5).length;
    check(total === want && scores === A.truth.dupScores + B.truth.dupScores, "taking turns between syncs: stats and repeated scores counted exactly", { total, want, scores, dup: A.truth.dupScores + B.truth.dupScores });
  }

  // ── Latest-wins after an offline period (navigator.onLine === false) ──
  {
    const rand = rng(5);
    const server = makeServer(() => 0);
    const A = makeDevice("A", server), B = makeDevice("B", server);
    write(A, "sat-prep-goal", { type: "questions", amount: 10 });
    await A.engine.syncNow(); await B.engine.syncNow();
    // A goes offline (the browser knows) and changes the goal at t0...
    const nav = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    Object.defineProperty(globalThis, "navigator", { value: { onLine: false }, configurable: true });
    write(A, "sat-prep-goal", { type: "questions", amount: 20 });
    await A.engine.syncNow(); // returns at once: offline
    Object.defineProperty(globalThis, "navigator", nav);
    await new Promise(r => setTimeout(r, 30));
    // ...B changes it later, online, and syncs.
    write(B, "sat-prep-goal", { type: "questions", amount: 40 });
    await B.engine.syncNow();
    await new Promise(r => setTimeout(r, 30));
    // A comes back online.
    await A.engine.syncNow(); await B.engine.syncNow();
    const final = server.rows.get("sat-prep-goal").value.amount;
    check(final === 40, "latest-wins: a change made later on another device beats an older change made offline", { final, expected: 40, olderOfflineValue: 20 });
    void rand;
  }

  // ── Same, but the app was closed right after the change (no sync until it reopens) ──
  {
    const server = makeServer(() => 0);
    const A = makeDevice("A", server), B = makeDevice("B", server);
    write(A, "sat-prep-level", { rw: 3 });
    await A.engine.syncNow(); await B.engine.syncNow();
    write(A, "sat-prep-level", { rw: 4 }); // A closes the tab before its sync
    await new Promise(r => setTimeout(r, 30));
    write(B, "sat-prep-level", { rw: 6 });
    await B.engine.syncNow();
    await new Promise(r => setTimeout(r, 30));
    await A.engine.syncNow(); await B.engine.syncNow(); // A reopened much later
    const final = server.rows.get("sat-prep-level").value.rw;
    check(final === 6, "latest-wins, tab closed before its sync, reopened later: the newer change from B wins", { final, expected: 6, olderClosedTabValue: 4 });
  }

  // ── A row that disappears from the server (deleted through the API, by an operator) ──
  // (Fix round 3, tester's bug 4.) save_progress(old rev) then answers
  // { ok: false, row: null }: the device uploads its value again as a new row.
  {
    const server = makeServer(() => 0);
    const A = makeDevice("A", server), B = makeDevice("B", server);
    write(A, "sat-prep-stats", { v: 1, total: 3, correct: 2 });
    write(A, "sat-prep-profile", { grade: 9 });
    await A.engine.syncNow(); await B.engine.syncNow();
    server.rows.delete("sat-prep-stats");
    server.rows.delete("sat-prep-profile");
    write(A, "sat-prep-stats", { v: 1, total: 5, correct: 3 });
    write(A, "sat-prep-profile", { grade: 9, onboarded: true });
    const r = await A.engine.syncNow();
    check(r.ok && server.rows.get("sat-prep-stats").value.total === 5 && server.rows.get("sat-prep-profile").value.onboarded === true && A.engine.pending() === 0,
      "row gone: the device's newer values are uploaded again and nothing stays pending", { ok: r.ok, pushed: r.pushed, pending: A.engine.pending() });
    await B.engine.syncNow();
    check(read(B, "sat-prep-stats").total === 5 && read(B, "sat-prep-profile").onboarded === true && B.engine.pending() === 0, "row gone: the other device then gets them", { b: read(B, "sat-prep-stats") });
    // Gone again, and this time unchanged on the device: B writes once more and re-creates it.
    server.rows.delete("sat-prep-stats");
    write(B, "sat-prep-stats", { v: 1, total: 6, correct: 3 });
    await B.engine.syncNow(); await A.engine.syncNow();
    check(server.rows.get("sat-prep-stats").value.total === 6 && read(A, "sat-prep-stats").total === 6 && A.engine.pending() === 0 && B.engine.pending() === 0, "row gone twice: both devices converge on the re-created row");
  }

  // ── A key the server keeps refusing: the sync reports an error, never "synced" ──
  {
    const server = makeServer(() => 0);
    const backend = server.backend();
    const stubborn = { ...backend, async saveProgress(a) { if (a.key === "sat-prep-goal") return { ok: false, row: { key: a.key, value: { n: Math.random() }, meta: { mtime: 0 }, rev: 99 + Math.floor(Math.random() * 1e6), updated_at: new Date().toISOString() } }; return backend.saveProgress(a); } };
    const storage = new MemStorage();
    storage.setItem("sat-prep-schema", String(S.SCHEMA_MIN));
    const statuses = [];
    const E = S.createEngine({ backend: stubborn, userId: "u1", storage, stateStore: memState(), canSync: () => true, onApplied: () => {}, digest: null, onStatus: (st) => statuses.push(st.state) });
    const D = { storage, engine: E };
    write(D, "sat-prep-goal", { type: "questions", amount: 10 });
    write(D, "sat-prep-stats", { v: 1, total: 1, correct: 1 });
    const r = await E.syncNow();
    check(!r.ok && r.failed.includes("sat-prep-goal") && statuses[statuses.length - 1] === "error" && server.rows.has("sat-prep-stats"),
      "a key that can't be saved: ok=false and status 'error' (the other keys still sync)", { ok: r.ok, failed: r.failed, last: statuses[statuses.length - 1] });
  }

  process.exit(summary() ? 1 : 0);
})();
