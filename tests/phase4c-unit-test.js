#!/usr/bin/env node
/*
 * Phase 4c unit tests (no browser): consent rules and the SQL generated from
 * them, the sync merge rules, the sync engine (two simulated devices against an
 * in-memory server with the same rev semantics as save_progress()), the digest,
 * and the daily-report summary and email templates.
 *   node tests/phase4c-unit-test.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { check, info, summary, fileUrl, noWebLocks } = require("./lib");
noWebLocks(); // simulated devices share this process (see lib.js)

const ROOT = path.resolve(__dirname, "..");
const C = require(path.join(ROOT, "consent.js"));
  // Default country (2026-11-17): the browser's time zone first, then its language tag.
  check(C.guessCountry(["en-US"], "Asia/Kolkata") === "IN" && C.guessCountry(["en-US"], "Asia/Calcutta") === "IN" && C.guessCountry(["en-US"], "America/Chicago") === "US" &&
    C.guessCountry(["en-GB"], "UTC") === "GB" && C.guessCountry(["mr-IN"]) === "IN" && C.guessCountry(["en"], "Mars/Base") === "" && C.guessCountry(["en"], "Asia/Dubai") === "AE",
    "consent.js guessCountry: time zone first (an English (US) browser in India defaults to India), then the language tag, else none");
const S = require(path.join(ROOT, "sync.js"));
const COACH = require(path.join(ROOT, "coach.js"));

(async () => {
  // ── Consent ──
  const gen = require(path.join(ROOT, "supabase", "build-consent-sql.js"));
  const onDisk = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261012000002_consent_ages.sql"), "utf8");
  check(gen.sql === onDisk, "consent SQL migration is up to date with consent.js (node supabase/build-consent-sql.js)");
  check(C.consentAge("US") === 13 && C.consentAge("GB") === 13 && C.consentAge("IN") === 18 && C.consentAge("DE") === 16 && C.consentAge("FR") === 15 && C.consentAge("ZZ") === 16 && C.consentAge("BR") === 16,
    "consent ages: US 13, UK 13, IN 18, DE 16, FR 15, unknown 16");
  const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
  check(EU.every(c => C.CONSENT_AGES[c] && C.CONSENT_AGES[c].age >= 13 && C.CONSENT_AGES[c].age <= 16), "every EU member has an age from 13 to 16");
  check(C.needsConsent(2013, "US", 2026) && !C.needsConsent(2012, "US", 2026), "US: born 2013 needs consent in 2026, born 2012 doesn't");
  check(C.needsConsent(2009, "IN", 2026) && !C.needsConsent(2007, "IN", 2026), "India: 17 needs consent, 19 doesn't");
  check(C.isBirthYear(2015, 2026) && !C.isBirthYear(2022, 2026) && !C.isBirthYear(1920, 2026), "birth years limited to ages 5-100");
  check(C.maskEmail("parent@example.com") === "pa•••@example.com" && C.isEmail("a@b.co") && !C.isEmail("nope"), "maskEmail / isEmail");

  // ── Merge rules ──
  const m3 = (key, L, R, B, lm = 0, rm = 0) => S.merge3(key, L, R, B, lm, rm);
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const local = { "2026-10-01": { reading: [], writing: [], math: [0.5], irt: { rw: [0.4], math: [0.5] } } };
  check(m3("sat-prep-scores", local, null, null) === local, "first sync, nothing on the server: local kept as it is (same object)");
  const remoteOnly = { "2026-10-02": { reading: [], writing: [], math: [] } };
  check(m3("sat-prep-scores", null, remoteOnly, null) === remoteOnly, "new device, nothing local: server's copy taken");
  const scores = m3("sat-prep-scores",
    { d1: { math: [0.5, 0.5], irt: { rw: [0.4], math: [] } } },
    { d1: { math: [0.5, 0.7], irt: { rw: [0.4, 0.6], math: [0.3] } }, d2: { math: [0.9] } }, null);
  check(eq(scores.d1.math, [0.5, 0.5, 0.7]) && eq(scores.d1.irt.rw, [0.4, 0.6]) && eq(scores.d1.irt.math, [0.3]) && eq(scores.d2.math, [0.9]),
    "scores: days unioned, per-day values merged as multisets", scores);
  const seen = m3("sat-prep-seen", { math: ["m1", "m2"], reading: ["r1"] }, { math: ["m0", "m2", "m3"], writing: ["w1"] }, null);
  check(eq(seen.math, ["m0", "m3", "m1", "m2"]) && eq(seen.reading, ["r1"]) && eq(seen.writing, ["w1"]), "seen: union per section, other device's IDs first (older)", seen);
  const big = { math: Array.from({ length: 3000 }, (_, i) => "a" + i) };
  const capped = m3("sat-prep-seen", big, { math: ["z1", "z2"] }, null);
  check(capped.math.length === 3000 && capped.math[0] === "a0" && !capped.math.includes("z1"), "seen: capped at 3000, dropping the oldest");

  const mk = (id, missed, fixed, due) => ({ id, timesMissed: missed, timesFixed: fixed, due });
  const B = { geometry: [mk("m0000000001", 1, 2, "2026-10-10"), mk("m0000000002", 1, 0, "2026-10-08")] };
  // m1 cleared on this device (gone locally); m2 cleared on the other device.
  const L = { geometry: [mk("m0000000002", 1, 0, "2026-10-08"), mk("m0000000003", 1, 0, "2026-10-08")] };
  const R = { geometry: [mk("m0000000001", 1, 2, "2026-10-10")], algebra: [mk("m0000000004", 2, 0, "2026-10-08")] };
  const mm = m3("sat-prep-mistakes", L, R, B);
  const ids = Object.values(mm).flat().map(x => x.id).sort();
  check(eq(ids, ["m0000000003", "m0000000004"]), "weak spots: cleared on either device stays cleared; new ones from both kept", mm);
  const R2 = { geometry: [mk("m0000000001", 2, 0, "2026-10-09")] }; // missed again on the other device
  const mm2 = m3("sat-prep-mistakes", L, R2, B);
  check(Object.values(mm2).flat().some(x => x.id === "m0000000001" && x.timesMissed === 2), "weak spots: a question missed again elsewhere comes back", mm2);
  const mm3 = m3("sat-prep-mistakes", { t: [mk("m0000000009", 1, 3, "2026-11-01")] }, { t: [mk("m0000000009", 1, 1, "2026-10-09")] }, null);
  check(mm3.t[0].timesFixed === 3, "weak spots: the more advanced record wins (first sync)");
  const mm4 = m3("sat-prep-mistakes", { t: [mk("m0000000009", 1, 3, "2026-11-01")] }, { t: [mk("m0000000009", 2, 0, "2026-10-09")] }, null);
  check(mm4.t[0].timesMissed === 2 && mm4.t[0].timesFixed === 0, "weak spots: a newer miss beats more correct reviews");
  const firstUnion = m3("sat-prep-mistakes", { a: [mk("m0000000001", 1, 0, "d")] }, { b: [mk("m0000000002", 1, 0, "d")] }, null);
  check(Object.values(firstUnion).flat().length === 2, "weak spots: first sync is a pure union");

  const tests = m3("sat-prep-tests", [{ id: 1, date: "2026-09-01" }, { id: 3, date: "2026-09-20" }], [{ id: 2, date: "2026-09-10" }, { id: 3, date: "2026-09-20" }], null);
  check(eq(tests.map(t => t.id), [1, 2, 3]), "tests: union by ID, in date order", tests);
  const many = m3("sat-prep-tests", Array.from({ length: 15 }, (_, i) => ({ id: "a" + i, date: "2026-01-" + String(i + 10) })), Array.from({ length: 10 }, (_, i) => ({ id: "b" + i, date: "2026-02-" + String(i + 10) })), null);
  check(many.length === 20 && many[many.length - 1].id === "b9", "tests: capped at the latest 20");
  const badges = m3("sat-prep-badges", { "first-set": "2026-09-05", "q-100": "earlier" }, { "first-set": "2026-09-01", "streak-3": "2026-09-08" }, null);
  check(badges["first-set"] === "2026-09-01" && badges["q-100"] === "earlier" && badges["streak-3"] === "2026-09-08", "badges: union, earliest date", badges);
  const stats = m3("sat-prep-stats",
    { v: 1, total: 100, correct: 70, sets: 9, tests: 1, hints: 2, bestStreak: 3, since: "2026-09-02", topics: { geometry: { n: 10, c: 5, r: "01" } } },
    { v: 1, total: 80, correct: 75, sets: 12, tests: 0, hints: 5, bestStreak: 4, since: "2026-08-30", topics: { geometry: { n: 20, c: 9, r: "11" }, algebra: { n: 3, c: 3, r: "111" } } }, null);
  check(stats.total === 100 && stats.correct === 75 && stats.sets === 12 && stats.hints === 5 && stats.bestStreak === 4 && stats.since === "2026-08-30" && stats.topics.geometry.n === 20 && stats.topics.algebra.n === 3,
    "stats: totals take the max, since the earliest, topics the longer record", stats);
  const daily = m3("sat-prep-daily", { d1: { q: 10, c: 8 }, d2: { q: 5, c: 5, met: true } }, { d1: { q: 12, c: 6, met: true }, d3: { q: 1, c: 0 } }, null);
  check(daily.d1.q === 12 && daily.d1.c === 8 && daily.d1.met === true && daily.d2.met === true && daily.d3.q === 1, "daily: union of days, max per counter, goal met if met anywhere", daily);
  const study = m3("sat-prep-study-time", { d1: 300, d2: 60 }, { d1: 120, d3: 30 }, null);
  check(study.d1 === 300 && study.d2 === 60 && study.d3 === 30, "study time: max per day");
  const act = m3("sat-prep-activity", { d1: { rw: [5, 4], math: [2, 1] } }, { d1: { rw: [3, 3], math: [6, 2] } }, null);
  check(eq(act.d1.rw, [5, 4]) && eq(act.d1.math, [6, 2]), "activity: per section, the record with more answers", act);
  check(m3("sat-prep-settings", { theme: "dark" }, { theme: "light" }, null, 0, 5).theme === "light", "lww: unknown local age (first sync) loses to the account");
  check(m3("sat-prep-settings", { theme: "dark" }, { theme: "light" }, { theme: "system" }, 10, 5).theme === "dark", "lww: the newer change wins");
  check(m3("sat-prep-fulltest", null, { v: 1 }, { v: 1, mod: 0 }, 10, 5) === null, "lww: a test finished (removed) here wins over an older copy");
  check(m3("sat-prep-scores", { d: { math: [1] } }, { d: { math: [0.2] } }, { d: { math: [0.2] } }) .d.math[0] === 1, "only local changed since the base: local wins as it is");
  check(S.strategyFor("sat-prep-schema") === null && S.strategyFor("sat-prep-mistakes-copy") === null && S.strategyFor("sat-prep-layout") === null && S.strategyFor("sat-prep-history") === null && S.strategyFor("sat-prep-new-thing") === null && S.strategyFor("satprep:account") === null,
    "device-only keys aren't synced; unknown sat-prep-* keys stay on the device (allowlist, R9)");
  check(m3("sat-prep-stats", { total: 5 }, [1, 2], null) !== undefined, "merge never throws on malformed data");

  // ── Engine: two devices, one in-memory server ──
  class Store {
    constructor(init) { this.m = new Map(Object.entries(init || {})); }
    getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
    setItem(k, v) { this.m.set(k, String(v)); }
    removeItem(k) { this.m.delete(k); }
    key(i) { return [...this.m.keys()][i] ?? null; }
    get length() { return this.m.size; }
    json(k) { return JSON.parse(this.getItem(k)); }
  }
  const server = { rows: new Map(), clock: Date.parse("2026-10-07T00:00:00Z"), offline: false, consent: true, calls: 0 };
  const backend = {
    async loadProgress({ since }) {
      server.calls++;
      if (server.offline) { const e = new Error("Failed to fetch"); e.code = "network"; throw e; }
      return { rows: [...server.rows.entries()].filter(([, r]) => !since || Date.parse(r.updated_at) > Date.parse(since)).map(([key, r]) => ({ key, ...JSON.parse(JSON.stringify(r)) })) };
    },
    async saveProgress({ key, value, meta, baseRev }) {
      server.calls++;
      if (server.offline) { const e = new Error("Failed to fetch"); e.code = "network"; throw e; }
      const cur = server.rows.get(key);
      if ((cur ? cur.rev : 0) !== (baseRev || 0)) return { ok: false, row: cur ? { key, ...JSON.parse(JSON.stringify(cur)) } : null };
      server.clock += 1000;
      const row = { value: JSON.parse(JSON.stringify(value)), meta, rev: (cur ? cur.rev : 0) + 1, updated_at: new Date(server.clock).toISOString() };
      server.rows.set(key, row);
      return { ok: true, row: { key, ...row } };
    },
  };
  const memState = () => { const m = new Map(); return { get: k => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, v), remove: k => m.delete(k) }; };
  // opts: state (initial sync-state entries), storage / stateStore (reuse a
  // device's, like a reload), ownsData, backend.
  const device = (init, opts = {}) => {
    const storage = opts.storage || new Store(init);
    const stateStore = opts.stateStore || memState();
    for (const [k, v] of Object.entries(opts.state || {})) stateStore.set(k, v);
    const applied = [], foreign = [];
    const engine = S.createEngine({ backend: opts.backend || backend, userId: "u1", storage, stateStore, canSync: () => server.consent, onApplied: k => applied.push(...k), onForeign: () => foreign.push(1), ownsData: opts.ownsData, digest: null });
    // What the localStorage hook does when the page writes a key.
    const write = (k, v) => { const before = storage.getItem(k); storage.setItem(k, JSON.stringify(v)); engine.noteWrite(k, before, storage.getItem(k)); };
    return { storage, stateStore, engine, applied, foreign, write };
  };

  // Device A: legacy progress from before accounts, first sign-in uploads all of it.
  const A = device({
    "sat-prep-schema": "6",
    "sat-prep-stats": JSON.stringify({ v: 1, total: 40, correct: 30, sets: 4, tests: 0, hints: 0, bestStreak: 2, topics: {}, since: "2026-09-01" }),
    "sat-prep-mistakes": JSON.stringify({ geometry: [mk("m00000000a1", 1, 0, "2026-10-08")] }),
    "sat-prep-mistakes-copy": "{}",
    "sat-prep-settings": JSON.stringify({ theme: "dark", fontSize: "m" }),
    "sat-prep-layout": JSON.stringify({ split: 50 }),
  }, { state: { "owner:sat-prep-settings": "u1" } }); // settings this account wrote
  const before = JSON.stringify([...A.storage.m.entries()]);
  const rA = await A.engine.syncNow();
  check(rA.ok && rA.applied.length === 0, "device A first sync: nothing on the server, local untouched", rA);
  check(JSON.stringify([...A.storage.m.entries()]) === before, "device A first sync doesn't rewrite any local key");
  check(server.rows.has("sat-prep-stats") && server.rows.has("sat-prep-mistakes") && server.rows.has("sat-prep-settings"), "device A uploaded its progress");
  check(!server.rows.has("sat-prep-schema") && !server.rows.has("sat-prep-layout") && !server.rows.has("sat-prep-mistakes-copy"), "device-only keys stay on the device");
  check(A.engine.pending() === 0, "nothing pending after a sync");

  // Device B: its own older progress; first sign-in merges, never overwrites.
  const B2 = device({
    "sat-prep-schema": "6",
    "sat-prep-stats": JSON.stringify({ v: 1, total: 55, correct: 20, sets: 2, tests: 1, hints: 1, bestStreak: 1, topics: {}, since: "2026-08-15" }),
    "sat-prep-mistakes": JSON.stringify({ algebra: [mk("m00000000b1", 1, 0, "2026-10-08")] }),
    "sat-prep-settings": JSON.stringify({ theme: "light", fontSize: "l" }),
  });
  await B2.engine.syncNow();
  const bStats = B2.storage.json("sat-prep-stats");
  check(bStats.total === 55 && bStats.correct === 30 && bStats.sets === 4 && bStats.tests === 1 && bStats.since === "2026-08-15", "device B first sync: stats merged (max)", bStats);
  const bIds = Object.values(B2.storage.json("sat-prep-mistakes")).flat().map(x => x.id).sort();
  check(eq(bIds, ["m00000000a1", "m00000000b1"]), "device B first sync: weak spots from both devices", bIds);
  check(eq(B2.storage.json("sat-prep-mistakes-copy"), B2.storage.json("sat-prep-mistakes")), "weak-spot safety copy kept equal to the merged weak spots");
  check(B2.storage.json("sat-prep-settings").theme === "dark", "device B first sync: the account's settings win over the device's old ones");
  check(B2.applied.includes("sat-prep-stats") && B2.applied.includes("sat-prep-mistakes"), "page told which keys changed", B2.applied);
  await A.engine.syncNow();
  check(Object.values(A.storage.json("sat-prep-mistakes")).flat().length === 2 && A.storage.json("sat-prep-stats").total === 55, "device A pulls device B's additions");
  // P2 compliance F9: the other exams' keys sync between devices, in their own shapes.
  A.write("xp.neet.scores", { "2026-11-10": { irt: { phy: [0.4] } } });
  A.write("xp.phy.seen", ["phy:a1", "phy:a2"]);
  A.write("xp.phy.mistakes", { "phy:a1": { t: "phy.kin", s: 0, d: "2026-11-11" }, "phy:x": { t: "phy.kin", s: 1, d: "2026-11-12" } });
  A.write("xp.neet.mocks", { done: [1] });
  await A.engine.syncNow();
  B2.write("xp.neet.scores", { "2026-11-10": { irt: { phy: [0.6] } }, "2026-11-11": { irt: { phy: [0.5] } } });
  B2.write("xp.phy.seen", ["phy:b1", "phy:a1"]);
  B2.write("xp.phy.mistakes", { "phy:x": { t: "phy.kin", s: 2, d: "2026-11-15" }, "phy:b1": { t: "phy.kin", s: 0, d: "2026-11-12" } });
  await B2.engine.syncNow();
  await A.engine.syncNow();
  const sc = A.storage.json("xp.neet.scores"), seenA = A.storage.json("xp.phy.seen"), mkA = A.storage.json("xp.phy.mistakes");
  check(Object.keys(sc).sort().join() === "2026-11-10,2026-11-11" && sc["2026-11-10"].irt.phy.slice().sort().join() === "0.4,0.6", "P2 F9 sync: an exam's chart scores merge by day (both devices' sets kept)", sc);
  check(seenA.slice().sort().join() === "phy:a1,phy:a2,phy:b1", "P2 F9 sync: a bank's seen list (an array) is the union of both devices", seenA);
  check(Object.keys(mkA).sort().join() === "phy:a1,phy:b1,phy:x" && mkA["phy:x"].s === 2, "P2 F9 sync: a bank's weak spots merge by question, the further review step winning", mkA);
  check(!server.rows.has("xp.neet.mocks") && server.rows.has("xp.neet.scores") && server.rows.has("xp.phy.seen") && !B2.storage.getItem("xp.neet.mocks"), "P2 F9 sync: mocks stay on their device", [...server.rows.keys()].filter(k => k.startsWith("xp.")));
  // A weak spot cleared on one device (mastered) stays cleared after the other syncs.
  const m2 = A.storage.json("xp.phy.mistakes"); delete m2["phy:a1"]; A.write("xp.phy.mistakes", m2);
  await A.engine.syncNow(); await B2.engine.syncNow();
  check(!("phy:a1" in B2.storage.json("xp.phy.mistakes")), "P2 F9 sync: a weak spot cleared on one device stays cleared", B2.storage.json("xp.phy.mistakes"));

  // A clears a weak spot; B keeps practising; both sync.
  A.storage.setItem("sat-prep-mistakes", JSON.stringify({ algebra: [mk("m00000000b1", 1, 0, "2026-10-08")] }));
  const bm = B2.storage.json("sat-prep-mistakes");
  bm.algebra.push(mk("m00000000b2", 1, 0, "2026-10-09"));
  B2.storage.setItem("sat-prep-mistakes", JSON.stringify(bm));
  await A.engine.syncNow();
  await B2.engine.syncNow();
  await A.engine.syncNow();
  const aIds = Object.values(A.storage.json("sat-prep-mistakes")).flat().map(x => x.id).sort();
  const bIds2 = Object.values(B2.storage.json("sat-prep-mistakes")).flat().map(x => x.id).sort();
  check(eq(aIds, ["m00000000b1", "m00000000b2"]) && eq(bIds2, aIds), "a weak spot cleared on A stays cleared; B's new one reaches A", { aIds, bIds2 });

  // Offline: changes wait in localStorage and go up when back online.
  server.offline = true;
  const st = A.storage.json("sat-prep-stats"); st.total = 70; A.storage.setItem("sat-prep-stats", JSON.stringify(st));
  A.storage.setItem("sat-prep-daily", JSON.stringify({ "2026-10-07": { q: 15, c: 12 } }));
  const off = await A.engine.syncNow();
  check(!off.ok && A.engine.status().state === "offline" && A.engine.pending() === 2, "offline: sync reports offline with 2 changes waiting", A.engine.status());
  server.offline = false;
  await A.engine.syncNow();
  check(server.rows.get("sat-prep-stats").value.total === 70 && server.rows.get("sat-prep-daily").value["2026-10-07"].q === 15 && A.engine.pending() === 0, "back online: the waiting changes are uploaded");

  // Conflict: B wrote stats after A pulled; A's write is retried after a merge.
  const sB = B2.storage.json("sat-prep-stats"); sB.hints = 9; B2.storage.setItem("sat-prep-stats", JSON.stringify(sB));
  const sA = A.storage.json("sat-prep-stats"); sA.sets = 20; A.storage.setItem("sat-prep-stats", JSON.stringify(sA));
  const realLoad = backend.loadProgress;
  let injected = false;
  backend.loadProgress = async (o) => { const r = await realLoad(o); if (!injected) { injected = true; await B2.engine.syncNow(); } return r; };
  await A.engine.syncNow();
  backend.loadProgress = realLoad;
  const sv = server.rows.get("sat-prep-stats").value;
  check(sv.hints === 9 && sv.sets === 20, "concurrent writes: the later writer merges with the other's row (rev conflict) instead of overwriting", sv);

  // Pending consent: nothing leaves the device.
  server.consent = false;
  const calls = server.calls;
  const P = device({ "sat-prep-stats": JSON.stringify({ total: 3 }) });
  const rp = await P.engine.syncNow();
  check(!rp.ok && server.calls === calls && P.engine.status().state === "local", "pending consent: no server calls at all", P.engine.status());
  server.consent = true;

  // Weak spots with old index IDs wait for the device's ID migration.
  const O = device({ "sat-prep-schema": "3", "sat-prep-mistakes": JSON.stringify({ geometry: [{ id: "math-12", timesMissed: 1 }] }), "sat-prep-stats": JSON.stringify({ total: 1 }) });
  const before3 = server.rows.get("sat-prep-mistakes").rev;
  await O.engine.syncNow();
  check(server.rows.get("sat-prep-mistakes").rev === before3 && O.storage.json("sat-prep-mistakes").geometry[0].id === "math-12", "old-schema device: weak spots neither uploaded nor merged until migrated");
  O.storage.setItem("sat-prep-schema", "6");
  await O.engine.syncNow();
  check(Object.values(O.storage.json("sat-prep-mistakes")).flat().length === 3, "after migration they merge");

  // A corrupt local key is left alone.
  const X = device({ "sat-prep-scores": "{not json", "sat-prep-schema": "6" });
  await X.engine.syncNow();
  check(X.storage.getItem("sat-prep-scores") === "{not json", "unreadable local value is left for script.js, not overwritten");

  // ── Latest-wins keys keep the time they were written (fix 3) ──
  const realNow = Date.now;
  let clock = Date.parse("2026-10-10T10:00:00Z");
  Date.now = () => clock;
  try {
    const G1 = device({ "sat-prep-schema": "6" }), G2 = device({ "sat-prep-schema": "6" });
    G1.write("sat-prep-goal", { type: "questions", amount: 10 });
    await G1.engine.syncNow(); await G2.engine.syncNow();
    server.offline = true;
    clock += 60e3; G1.write("sat-prep-goal", { type: "questions", amount: 20 });   // offline, earlier
    await G1.engine.syncNow();
    server.offline = false;
    clock += 60e3; G2.write("sat-prep-goal", { type: "minutes", amount: 30 });     // online, later
    await G2.engine.syncNow();
    // G1's tab closed before it could sync; it opens again (same storage and sync state) much later.
    clock += 3600e3;
    const G1b = device(null, { storage: G1.storage, stateStore: G1.stateStore });
    await G1b.engine.syncNow();
    check(eq(server.rows.get("sat-prep-goal").value, { type: "minutes", amount: 30 }) && eq(G1.storage.json("sat-prep-goal"), { type: "minutes", amount: 30 }),
      "lww: an older offline change (tab closed before syncing) loses to a newer change made on another device", { server: server.rows.get("sat-prep-goal").value, g1: G1.storage.json("sat-prep-goal") });
    clock += 60e3; G2.write("sat-prep-goal", { type: "minutes", amount: 40 });
    server.offline = true; await G2.engine.syncNow(); server.offline = false;
    clock += 60e3; G1.write("sat-prep-goal", { type: "questions", amount: 5 });     // newer, online
    await G1b.engine.syncNow();
    clock += 3600e3; await G2.engine.syncNow();
    check(eq(server.rows.get("sat-prep-goal").value, { type: "questions", amount: 5 }) && eq(G2.storage.json("sat-prep-goal"), { type: "questions", amount: 5 }),
      "lww: ...and a newer change wins over an older offline one synced later", server.rows.get("sat-prep-goal").value);
    check(!G1.stateStore.get("sync:u1:w"), "write stamps are cleared once synced");
  } finally { Date.now = realNow; }

  // ── Settings of another (or an unknown) user are never uploaded (fix 5) ──
  const savedSettings = server.rows.get("sat-prep-settings");
  server.rows.delete("sat-prep-settings");
  const prevUser = device({ "sat-prep-schema": "6", "sat-prep-settings": JSON.stringify({ theme: "neon" }) }, { state: { "owner:sat-prep-settings": "u0" } });
  await prevUser.engine.syncNow();
  check(!server.rows.has("sat-prep-settings") && prevUser.storage.json("sat-prep-settings").theme === "neon" && prevUser.engine.pending() === 0,
    "settings left by a previous user stay on the device, unsent, and don't count as pending");
  const unknown = device({ "sat-prep-schema": "6", "sat-prep-settings": JSON.stringify({ theme: "neon" }) });
  await unknown.engine.syncNow();
  check(!server.rows.has("sat-prep-settings"), "settings of unknown origin aren't uploaded either");
  unknown.write("sat-prep-settings", { theme: "light" });
  await unknown.engine.syncNow();
  check(server.rows.has("sat-prep-settings") && server.rows.get("sat-prep-settings").value.theme === "light" && unknown.stateStore.get("owner:sat-prep-settings") === "u1",
    "once this account changes them, they are its own and sync");
  await prevUser.engine.syncNow();
  check(prevUser.storage.json("sat-prep-settings").theme === "light" && prevUser.stateStore.get("owner:sat-prep-settings") === "u1",
    "the account's own settings replace a previous user's on the device");
  if (savedSettings) server.rows.set("sat-prep-settings", savedSettings);

  // ── Another tab signs someone else in: the engine stops writing (fix 1) ──
  const callsBefore = server.calls;
  const stale = device({ "sat-prep-schema": "6", "sat-prep-stats": JSON.stringify({ total: 999 }) }, { ownsData: () => false });
  const rs = await stale.engine.syncNow();
  check(!rs.ok && server.calls === callsBefore && stale.engine.status().state === "locked" && stale.foreign.length === 1,
    "data owned by another account: no server calls, status locked, page told", stale.engine.status());
  let session = "u1";
  const switching = {
    ...backend,
    storedUserId: () => session,
    async loadProgress(o) { const r = await backend.loadProgress(o); session = "u2"; return r; }, // the other tab signs in meanwhile
  };
  const sw = device({ "sat-prep-schema": "6", "sat-prep-stats": JSON.stringify({ total: 999 }) }, { backend: switching });
  const writes = server.calls;
  const statsBefore = JSON.stringify(server.rows.get("sat-prep-stats").value);
  const rsw = await sw.engine.syncNow();
  check(!rsw.ok && server.calls === writes + 1 && JSON.stringify(server.rows.get("sat-prep-stats").value) === statsBefore && sw.storage.json("sat-prep-stats").total === 999 && sw.engine.status().state === "locked",
    "session switched by another tab during a sync: nothing uploaded, nothing merged into local data", { calls: server.calls - writes, state: sw.engine.status() });

  // The localStorage write guard (browser only: a stand-in Storage here).
  {
    const g = globalThis;
    const saved = { Storage: g.Storage, localStorage: g.localStorage };
    g.Storage = class { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } };
    g.localStorage = new g.Storage();
    const file = path.join(ROOT, "sync.js");
    const cached = require.cache[require.resolve(file)];
    delete require.cache[require.resolve(file)];
    const S2 = require(file);
    let owner = "u1";
    const tripped = [];
    S2.setWriteGuard(() => { if (owner === "u1") return true; tripped.push(1); return false; });
    localStorage.setItem("sat-prep-seen", "[1]");
    owner = "u2"; // another tab signed someone else in
    localStorage.setItem("sat-prep-seen", "[1,2]");
    localStorage.removeItem("sat-prep-seen");
    localStorage.setItem("satprep:other", "x");
    check(localStorage.getItem("sat-prep-seen") === "[1]" && localStorage.getItem("satprep:other") === "x" && tripped.length === 2,
      "write guard: once the data isn't this tab's account's, sat-prep-* writes and removals are dropped (other keys unaffected)", { seen: localStorage.getItem("sat-prep-seen"), tripped: tripped.length });
    S2.setWriteGuard(null);
    delete require.cache[require.resolve(file)];
    if (cached) require.cache[require.resolve(file)] = cached;
    g.Storage = saved.Storage; g.localStorage = saved.localStorage;
    if (g.Storage === undefined) delete g.Storage;
    if (g.localStorage === undefined) delete g.localStorage;
  }

  // ── Digest and report ──
  const TESTS = { psat89: { name: "PSAT 8/9", min: 120, max: 720 }, sat: { name: "SAT", min: 200, max: 800 } };
  const store = {
    "sat-prep-profile": { test: "sat" },
    "sat-prep-daily": { "2026-10-06": { q: 20, c: 15, met: true }, "2026-10-05": { q: 10, c: 5, met: true }, "2026-10-04": { q: 10, c: 9, met: true } },
    "sat-prep-activity": { "2026-10-06": { rw: [12, 9], math: [8, 6] } },
    "sat-prep-study-time": { "2026-10-06": 1830 },
    "sat-prep-scores": { "2026-10-06": { irt: { rw: [0.5, 0.6], math: [0.75] } }, "2026-10-03": { irt: { rw: [0.4], math: [0.5] } } },
    "sat-prep-goal": { type: "questions", amount: 10, schedule: [] },
  };
  const digest = S.buildDigest(k => store[k] || null, { today: "2026-10-07", coach: COACH, tests: TESTS, tz: "Asia/Kolkata" });
  const d6 = digest.days["2026-10-06"];
  check(d6 && d6.q === 20 && eq(d6.rw, [12, 9]) && d6.secs === 1830 && d6.est.rw === 530 && d6.est.math === 650 && d6.sets === 3, "digest: per-day counts and SAT-scale estimates", d6);
  check(digest.streak && digest.streak.current === 3 && digest.test.name === "SAT", "digest: streak from coach.js", digest.streak);

  const core = await import(fileUrl(path.join(ROOT, "supabase", "functions", "_shared", "report-core.js")));
  const tpl = await import(fileUrl(path.join(ROOT, "supabase", "functions", "_shared", "templates.js")));
  const sum = core.buildSummary(digest, "2026-10-06");
  check(sum.answered === 20 && sum.accuracy === 75 && sum.sections.rw.accuracy === 75 && sum.sections.math.accuracy === 75 && sum.minutes === 31, "summary: answered, accuracy by section, minutes", sum);
  check(sum.estimate.rw === 530 && sum.estimate.math === 650 && sum.estimate.total === 1180 && sum.estimate.trend.rw === 90 && sum.estimate.trend.math === 150, "summary: estimate and trend against the week before", sum.estimate);
  check(sum.shouldSend, "summary: active this week, so it is sent");
  const quiet = core.buildSummary(digest, "2026-10-20");
  check(!quiet.shouldSend && !quiet.active, "summary: a week without practice pauses reports");
  const dayOff = core.buildSummary(digest, "2026-10-07");
  check(!dayOff.active && dayOff.shouldSend && dayOff.estimate.asOf === "2026-10-06", "summary: a day off still reports, with the latest estimate");
  check(core.localParts(new Date("2026-10-07T01:30:00Z"), "Asia/Kolkata").hour === 7 && core.localParts(new Date("2026-10-07T01:30:00Z"), "Not/AZone").timeZone === "UTC", "localParts: time zones (bad zone -> UTC)");
  check(core.buildSummary(null, "2026-10-06").shouldSend === false && core.buildSummary({ days: "x" }, "2026-10-06").answered === 0, "summary: missing or malformed digest is safe");
  const mail = tpl.dailyReportEmail(sum, { studentEmail: "kid<b>@example.com", appUrl: "https://app/", unsubscribeUrl: "https://app/confirm.html?a=unsubscribe&t=x", privacyUrl: "https://app/privacy.html", revokeUrl: "https://app/confirm.html?a=revoke&t=x" });
  check(/Tuesday, October 6/.test(mail.subject) && mail.text.includes("75% correct") && mail.text.includes("1180 total") && mail.text.includes("up 90"), "report email: subject and numbers", mail.text);
  check(mail.html.includes("kid&lt;b&gt;@example.com") && !mail.html.includes("kid<b>"), "report email: HTML-escaped");
  check(mail.text.includes("a=unsubscribe") && mail.html.includes("a=revoke") && !/<img|<script/i.test(mail.html), "report email: unsubscribe and withdraw links, no images or scripts");
  const ce = tpl.consentRequestEmail({ studentEmail: "kid@example.com", confirmUrl: "https://app/confirm.html?a=consent&t=y", privacyUrl: "https://app/privacy.html", consentAge: 18, countryName: "India" });
  check(ce.text.includes("under 18") && ce.text.includes("India") && ce.text.includes("30 days") && ce.html.includes("a=consent"), "consent email: age, country, link, 30-day deletion");
  check(/until you've confirmed/.test(ce.text) && /Opening it changes nothing/.test(ce.text) && !ce.text.split("\n").some(l => /link below/.test(l) && /once/.test(l)), "decision (b): the consent email says its link works until confirmed (not once) and that opening it changes nothing", ce.text.split("\n").filter(l => /link below/.test(l)));
  info("report email text:\n" + mail.text.split("\n").map(l => "      " + l).join("\n"));

  // ── Fix round 2: consent notice, methods, contact approval (B1, B2, B3) ──
  {
  check(tpl.CONSENT_NOTICE_VERSION === C.CONSENT_NOTICE_VERSION && /^\d{4}-\d{2}-[a-z]$/.test(C.CONSENT_NOTICE_VERSION), "notice version: templates.js and consent.js agree", [tpl.CONSENT_NOTICE_VERSION, C.CONSENT_NOTICE_VERSION]);
  // The family picker's notice, live (2026-12-a).
  const nextNotice = tpl.familyConsentNotice({ privacyUrl: "https://x/privacy.html" }).map(x => x.title + " " + x.text).join(" ");
  check(C.CONSENT_NOTICE_VERSION === "2026-12-a" && /13 to 17/.test(nextNotice) && /Data Protection Board of India/.test(nextNotice) && /DigiLocker/.test(nextNotice) && /Desmos/.test(nextNotice) && /Supabase/.test(nextNotice) && /Resend/.test(nextNotice) && !/verif(ied|iable)/i.test(nextNotice) && !/\[/.test(nextNotice) && /founder/.test(nextNotice) && /at least 14 days after we email you/.test(nextNotice),
    "family notice (live, 2026-12-a): 13 to 17, processors incl. Desmos, rights and the Data Protection Board, the identity check to come; no 'verified', no bracketed notes, no names");
  check(C.consentMethod("US") === "card" && C.consentMethod("IN") === "email_plus" && C.consentMethod("GB") === "email_plus" && C.consentMethod("DE") === "email_plus", "consent method: card for US, email plus elsewhere");
  for (const method of ["card", "email_plus"]) {
    const n = tpl.consentNotice({ studentEmail: "kid@example.com", consentAge: 13, countryName: "United States", method, privacyUrl: "https://app/privacy.html" });
    const all = n.map(x => x.title + ": " + x.text).join("\n");
    const need = {
      collected: /email address, birth year, country, grade and time zone; their practice answers and scores; their study time; and any problem reports they send about a question \(the reason they choose and an optional short comment\)\. We also keep your email address/,
      why: /^Why: /m,
      ...(method === "card"
        ? { approvedOnly: /only the tutors or teachers you approve/, consentWithoutSharing: /agree to the account without allowing any sharing/, sharingOffLater: /turn it off again later/ }
        : { onlyParent: /Only you: we email you/, noSharing: /can't share their progress with anyone else/ }),
      accessLink: /confirm\.html\?a=parent/, confirmationEmail: /in the confirmation email we send you after you confirm and in every daily report/,
      review: /review, download or delete/, withdraw: /withdraw your consent at any time/, contact: /privacy@examstdy\.com/,
      noConsentNoCollection: /won't collect, use or share anything more/,
      method: method === "card" ? /USD 0\.50 .*refund.*never see or store card details/ : /email you again to say consent was given and how to withdraw/,
    };
    const missing = Object.entries(need).filter(([, re]) => !re.test(all)).map(([k]) => k);
    check(missing.length === 0, "consent notice (" + method + ") has every required item (B3)", missing);
    const em = tpl.consentRequestEmail({ studentEmail: "kid@example.com", confirmUrl: "https://app/c", privacyUrl: "https://app/privacy.html", consentAge: 13, countryName: "United States", method });
    check(n.every(x => em.text.includes(x.text)) && n.every(x => em.html.includes(tpl.esc(x.text))), "consent email (" + method + ") carries the full notice, text and HTML");
  }
  const fu = tpl.consentFollowUpEmail({ studentEmail: "kid@example.com", confirmedAt: "2026-10-06T10:00:00Z", revokeUrl: "https://app/confirm.html?a=revoke&t=r", privacyUrl: "https://app/privacy.html" });
  check(/October 6/.test(fu.text) && fu.text.includes("a=revoke") && /revoke the consent you gave in response to our earlier email/.test(fu.text), "email-plus follow-up: date, withdraw link, revocation notice", fu.text);
  const ap = tpl.contactApprovalEmail({ studentEmail: "kid@example.com", contactEmail: "tutor@example.com", approveUrl: "https://app/confirm.html?a=approve&t=a", declineUrl: "https://app/confirm.html?a=decline&t=a", privacyUrl: "https://app/privacy.html" });
  check(ap.text.includes("a=approve") && ap.text.includes("a=decline") && ap.html.includes("a=decline") && /14 days/.test(ap.text), "approval email: approve and decline links, 14-day expiry");
  const yap = tpl.contactApprovedEmail({ studentEmail: "kid@example.com", contactEmail: "tutor@example.com", removeUrl: "https://app/confirm.html?a=remove#t=r", privacyUrl: "https://app/privacy.html" });
  check(/^You approved tutor@example\.com/.test(yap.subject) && yap.text.includes("a=remove#t=r") && yap.html.includes("a=remove#t=r") && /wasn't you/.test(yap.text) && /Remove tutor@example\.com/.test(yap.html) && yap.text.includes("confirm.html?a=parent") && /works once and for 7 days/.test(yap.text),
    "R5-1: the 'You approved' email names the adult, has the one-press remove link, and the way to new links");
  const inv = tpl.contactInviteEmail({ studentEmail: "kid@example.com", confirmUrl: "u", privacyUrl: "p", parentApproved: true });
  check(!inv.subject.includes("kid@example.com") && /parent or guardian approved/.test(inv.text), "contact invite: student's email not in the subject; says the parent approved");

  // The contact rules (contacts-core.js), shared by the Edge Function and the mock.
  const K = await import(fileUrl(path.join(ROOT, "supabase", "functions", "_shared", "contacts-core.js")));
  const par = { id: "p1", email: "mum@example.com", kind: "parent", approval: "none" };
  const tut = { id: "t1", email: "tutor@example.com", kind: "contact", approval: "approved" };
  const plan = (o) => K.planContacts({ existing: [par, tut], ownEmail: "kid@example.com", consentStatus: "confirmed", consentMethod: "card", shareAllowed: true, ...o });
  const keepNone = plan({ want: [] });
  check(!keepNone.error && keepNone.drop.length === 1 && keepNone.drop[0] === "t1", "contacts: an empty list removes the tutor but never the parent", keepNone);
  const dropParent = plan({ want: ["tutor@example.com"] });
  check(!dropParent.error && dropParent.drop.length === 0, "contacts: leaving the parent out of the list doesn't remove them", dropParent);
  const req = plan({ want: ["tutor@example.com", "NEW@example.com "] });
  check(!req.error && req.add.length === 1 && req.add[0].email === "new@example.com" && req.add[0].approval === "requested", "contacts: a consented student's new contact is a request for the parent", req);
  const off = plan({ want: ["new@example.com"], shareAllowed: false });
  check(off.error && off.error.code === "sharing-off" && off.error.status === 403, "contacts: refused when the parent didn't allow sharing", off);
  const offRemove = plan({ want: [], shareAllowed: false });
  check(!offRemove.error && offRemove.drop.includes("t1"), "contacts: without sharing, removing contacts still works");
  const adultPlan = K.planContacts({ existing: [], want: ["t@example.com"], ownEmail: "me@example.com", consentStatus: "not_required", shareAllowed: false });
  check(!adultPlan.error && adultPlan.add[0].approval === "none", "contacts: a student old enough adds contacts directly (they confirm themselves)", adultPlan);
  check(plan({ want: ["a@example.com", "b@example.com", "c@example.com"] }).error.code === "invalid", "contacts: at most 3 including the parent");
  check(K.planContacts({ existing: [], want: ["x@example.com"], ownEmail: "k@example.com", consentStatus: "pending", shareAllowed: true }).error.code === "consent-required", "contacts: none while consent is pending");
  check(plan({ want: ["kid@example.com"] }).error.code === "invalid", "contacts: not the student's own email");
  check(K.contactStatus({ approval: "requested" }) === "awaiting-parent" && K.contactStatus({ approval: "approved" }) === "invited" && K.contactStatus({ approval: "none", confirmed_at: "x" }) === "active", "contacts: status labels");

  // H1: the mock's link rules are contacts-core.js's.
  {
    const src = fs.readFileSync(path.join(ROOT, "backend.js"), "utf8");
    const pick = (name) => { const m = new RegExp("const " + name + " = ([^;]+);").exec(src); return m ? Function("INVITE_TTL_DAYS", "return (" + m[1] + ")")(14) : null; };
    check(eq(pick("LINK_TTL_DAYS"), K.LINK_TTL_DAYS) && pick("SESSION_MINUTES") === K.SESSION_MINUTES && eq(pick("LINK_PURPOSE"), K.LINK_PURPOSE) && eq(pick("SESSION_PURPOSES"), K.SESSION_PURPOSES),
      "H1: the mock's link lifetimes, session length and purposes are contacts-core.js's", { mock: pick("LINK_TTL_DAYS"), core: K.LINK_TTL_DAYS });
    check(K.LINK_TTL_DAYS.manage === 7 && K.LINK_TTL_DAYS.revoke === 7 && K.LINK_TTL_DAYS.approve === 7 && K.LINK_TTL_DAYS.unsubscribe >= 30 && K.SESSION_MINUTES === 30 && !K.SESSION_PURPOSES.revoke.includes("unsubscribe") && !K.SESSION_PURPOSES.manage.includes("unsubscribe"),
      "H1: manage, withdraw and approve links last 7 days; unsubscribe links at least 30 and they can't manage or withdraw");
  }

  // ── The mock backend, driven from node (memory only) ──
  global.location = { protocol: "file:", hostname: "", origin: "file://", pathname: ROOT + "/index.html", search: "", hash: "" };
  // Parental consent is what the mock tests below exercise: minor accounts on (FEATURES.minorAccounts; adults-first-test.js covers off).
  // The student-consent path (accounts made before the family picker): the mock's legacy rules (backend.js legacyMinors).
  global.SATPREP_TEST_HOOK = { backend: "mock", paused: false, autologin: "9", features: { minorAccounts: true }, legacyMinorRules: true };
  require(path.join(ROOT, "backend.js"));
  const be = globalThis.SATPREP_BACKEND.create();
  await be.init();
  const Y = new Date().getFullYear();
  // confirm.html links carry the token after the # (kept out of server logs).
  const tokenOf = (url) => new URLSearchParams(new URL(url).hash.slice(1)).get("t");
  const mailsTo = async (to) => (await be.outbox()).filter(m => m.to === to);
  const err = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || String(e); } };
  // H1: confirm.html exchanges an emailed link for a page session when the
  // parent presses its button ("open"); loading the page only checks it.
  const opened = (tok, a) => be.confirmLink("open", tok, false, { purpose: a });
  const sessionOf = async (url) => (await opened(tokenOf(url), new URL(url).searchParams.get("a"))).session;
  const signUpKid = async (email, by, country, parent) => {
    await be.signInWithGoogle({ email });
    await be.completeProfile({ birthYear: by, country, grade: 8 });
    await be.requestConsent(parent);
    const m = (await mailsTo(parent)).find(x => /confirm your child/i.test(x.subject));
    return sessionOf(m.links[0].url);
  };

  // B1, US under 13: card check.
  const usTok = await signUpKid("us-kid@example.com", Y - 11, "US", "us-mum@example.com");
  const usId = (await be.currentUser()).id;
  const usLink = (await mailsTo("us-mum@example.com")).find(x => /confirm your child/i.test(x.subject)).links[0].url;
  check(/^[0-9a-f]{48}$/.test(tokenOf(usLink) || "") && !new URL(usLink).searchParams.has("t") && !new URL(usLink).search.includes(tokenOf(usLink)), "email links keep the one-time token out of the query (after the #, never sent to the web host)", usLink.replace(/[0-9a-f]{48}/, "<token>"));
  const usAgain = await opened(tokenOf(usLink), "consent");
  check(/^[0-9a-f]{48}$/.test(usTok || "") && usTok !== tokenOf(usLink) && usAgain.state === "ready" && usAgain.session !== usTok && (await be.confirmLink("consent", tokenOf(usLink), true)).state === "invalid",
    "decision (b): the consent link stays usable until consent is confirmed (opened again: a new page session); the link itself is not a session", usAgain);
  const usChk = await be.confirmLink("check", tokenOf(usLink), true, { purpose: "consent" });
  check(usChk.state === "ready" && usChk.method === "card" && usChk.notice.length >= 8 && !("session" in usChk) && (await be.currentUser()).profile.consentStatus === "pending",
    "decision (a): check (page load) shows the consent page's preview without a session and confirms nothing", { state: usChk.state, keys: Object.keys(usChk) });
  const pv = await be.confirmLink("consent", usTok, true);
  check(pv.state === "ready" && pv.method === "card" && pv.notice.length >= 8 && pv.noticeVersion === C.CONSENT_NOTICE_VERSION, "card: the consent page gets the full notice and the card method", { state: pv.state, method: pv.method, n: pv.notice && pv.notice.length });
  const press = await be.confirmLink("consent", usTok, false, { share: true });
  check(press.state === "card-required" && (await be.currentUser()).profile.consentStatus === "pending", "card: a button press alone doesn't give consent", press);
  const s1 = await be.confirmLink("consent-card", usTok, false, { share: true });
  const sess1 = new URL(s1.url).searchParams.get("session");
  check(s1.state === "redirect" && /a=card-checkout/.test(s1.url) && /^cs_mock_/.test(sess1), "card: starts a (fake) checkout", s1);
  const declined = await be.mockPay(sess1, false);
  const v1 = await be.confirmLink("consent-card-verify", usTok, false, { session: sess1 });
  check(/card=failed/.test(declined.url) && v1.state === "card-failed" && (await be.currentUser()).profile.consentStatus === "pending", "card: a declined card leaves the account pending", v1);
  check((await err(() => be.mockPay(sess1, true))) === "invalid", "card: a finished checkout can't be paid again");
  const s2 = await be.confirmLink("consent-card", usTok, false, { share: true });
  const sess2 = new URL(s2.url).searchParams.get("session");
  const forged = await be.confirmLink("consent-card-verify", usTok, false, { session: sess2 });
  check(forged.state === "card-failed", "card: returning without paying doesn't confirm", forged);
  const paid = await be.mockPay(sess2, true);
  check(/a=card-return/.test(paid.url) && paid.url.includes("session=" + sess2) && !/[?&]t=/.test(paid.url) && !paid.url.includes(usTok), "card: a paid checkout returns with the session id only, never the consent token (R5)", paid.url);
  const v2 = await be.confirmLink("consent-card-verify", usTok, false, { session: sess2 });
  const usMe = await be.currentUser();
  check(v2.state === "confirmed" && usMe.profile.consentStatus === "confirmed" && usMe.profile.consentMethod === "card" && usMe.profile.shareAllowed === true, "card: a paid check confirms with method card and the parent's sharing choice", { v2, p: usMe.profile });
  check((await be.mockCardSession(sess2)).refunded === true, "card: the USD 0.50 is refunded");
  check((await be.confirmLink("consent-card-verify", usTok, false, { session: sess2 })).state === "done", "card: the return check is idempotent");
  const usDone = [await be.confirmLink("check", tokenOf(usLink), true, { purpose: "consent" }), await opened(tokenOf(usLink), "consent")];
  check(usDone.every(r => r.state === "done" && Object.keys(r).sort().join() === "ok,state"), "decision (b): once consent is confirmed the consent link (check and open) says only that", usDone);
  check((await be.runConsentFollowUps({ now: Date.now() + 2 * 86400000 })).sent === 0, "card: no email-plus follow-up for a card consent");

  // B2: contacts need the parent's approval; nothing goes to the adult before it.
  const parentRow = usMe.contacts.find(c => c.kind === "parent");
  check(!!parentRow && parentRow.email === "us-mum@example.com" && parentRow.status === "active", "the consenting parent is the first contact");
  const before = (await be.outbox()).length;
  const afterReq = await be.setParentContacts(["us-mum@example.com", "tutor@example.com"]);
  const tutorRow = afterReq.find(c => c.email === "tutor@example.com");
  check(tutorRow && tutorRow.status === "awaiting-parent", "contact request stored as awaiting the parent", afterReq);
  check((await mailsTo("tutor@example.com")).length === 0, "no email of any kind to the requested adult before approval");
  const apMail = (await mailsTo("us-mum@example.com")).find(m => /Approve a tutor/.test(m.subject));
  check(!!apMail && (await be.outbox()).length === before + 1 && apMail.text.includes("tutor@example.com"), "the consenting parent gets the approval email");
  const apTok = await sessionOf(apMail.links[0].url);
  check(apMail.links.some(l => /a=approve/.test(l.url)) && apMail.links.some(l => /a=decline/.test(l.url)) && tokenOf(apMail.links[1].url) !== tokenOf(apMail.links[0].url), "approval email: approve and decline links, each its own one-use token");
  check((await be.confirmLink("contact", apTok, false)).state === "invalid" && (await opened(tokenOf(apMail.links[0].url), "contact")).state === "invalid", "the approval page and link aren't a contact confirmation");
  await be.runDailyReport({ force: true, now: new Date(Date.now() + 86400000) });
  check((await mailsTo("tutor@example.com")).length === 0, "the daily report skips a contact awaiting approval");
  check((await be.confirmLink("approve", apTok, true)).state === "ready", "approve: preview only looks");
  check((await mailsTo("tutor@example.com")).length === 0, "approve: preview sends nothing");
  check((await be.confirmLink("approve", apTok, false)).state === "confirmed", "approve: the parent approves");
  const tInv = await mailsTo("tutor@example.com");
  check(tInv.length === 1 && /approved this/.test(tInv[0].text) && (await be.currentUser()).contacts.find(c => c.email === "tutor@example.com").status === "invited", "after approval, and only then, the adult gets the confirm-your-email invite");
  // R5-1: after any approval the parent hears about it, with a one-press remove link.
  const youApproved = (await mailsTo("us-mum@example.com")).filter(m => /^You approved tutor@example\.com/.test(m.subject));
  const rmUrl = youApproved[0] && youApproved[0].links[0] && youApproved[0].links[0].url;
  check(youApproved.length === 1 && /a=remove/.test(rmUrl || "") && /wasn't you/.test(youApproved[0].text) && youApproved[0].text.includes(rmUrl) && !/Approve a tutor/.test(youApproved[0].subject),
    "R5-1: after approving, the parent gets 'You approved tutor@…' with a remove link", youApproved.map(m => m.subject));
  check((await mailsTo("tutor@example.com")).every(m => !/a=remove/.test(m.text)), "R5-1: the remove link goes only to the parent");
  const rmTok = tokenOf(rmUrl);
  const rmChecks = [await be.confirmLink("check", rmTok, true, { purpose: "remove" }), await be.confirmLink("check", rmTok, true, { purpose: "remove" })];
  check(rmChecks.every(r => r.ok && r.state === "ready" && r.contactEmail === "tutor@example.com") && (await be.currentUser()).contacts.some(c => c.email === "tutor@example.com"),
    "R5-1: loading the remove page (check, twice) shows who and removes nothing", rmChecks);
  check((await be.confirmLink("check", rmTok, true, { purpose: "manage" })).state === "invalid" && (await opened(rmTok, "revoke")).state === "invalid" && (await be.confirmLink("check", rmTok, true, { purpose: "remove" })).state === "ready",
    "R5-1: a remove link opens only the remove page (not manage or withdraw), and a wrong open uses nothing up");
  const rmSess = (await opened(rmTok, "remove")).session;
  check(!!rmSess && (await be.confirmLink("check", rmTok, true, { purpose: "remove" })).state === "used" && (await opened(rmTok, "remove")).state === "used", "R5-1: the remove link works once (spent by the press)");
  check((await be.confirmLink("manage", rmSess, true)).state === "invalid" && (await be.confirmLink("revoke", rmSess, true)).state === "invalid" && (await be.confirmLink("approve", rmSess, true)).state === "invalid",
    "R5-1: a remove page session can't manage, withdraw or approve");
  const rmPv = await be.confirmLink("remove", rmSess, true);
  check(rmPv.state === "ready" && (await be.currentUser()).contacts.some(c => c.email === "tutor@example.com"), "R5-1: the remove preview changes nothing");
  // Saved for after the tutor confirmed: removal works whatever their status.
  const rmLater = rmSess;
  check((await be.confirmLink("contact", await sessionOf(tInv[0].links[0].url), false)).state === "confirmed" && (await be.currentUser()).contacts.find(c => c.email === "tutor@example.com").status === "active", "the adult confirms and then gets reports");
  const rmDone = await be.confirmLink("remove", rmLater, false);
  const afterRm = await be.currentUser();
  check(rmDone.state === "confirmed" && !afterRm.contacts.some(c => c.email === "tutor@example.com") && afterRm.contacts.some(c => c.kind === "parent") && afterRm.profile.shareAllowed === true && afterRm.profile.consentStatus === "confirmed",
    "R5-1: one press removes that adult (even after they confirmed); the parent, consent and sharing stay", rmDone);
  const rmAgain = [await be.confirmLink("remove", rmLater, true), await be.confirmLink("check", rmTok, true, { purpose: "remove" })];
  check(rmAgain[0].ok === true && rmAgain[0].state === "done" && rmAgain[1].state === "used", "R5-1: afterwards the remove page says done and the link says used", rmAgain);
  // Back to how the rest of this test expects it: tutor@ approved and confirmed.
  await be.setParentContacts(["tutor@example.com"]);
  const reAp = (await mailsTo("us-mum@example.com")).find(m => /Approve a tutor/.test(m.subject) && m.text.includes("tutor@example.com"));
  await be.confirmLink("approve", await sessionOf(reAp.links[0].url), false);
  await be.confirmLink("contact", await sessionOf((await mailsTo("tutor@example.com"))[0].links[0].url), false);
  check((await be.currentUser()).contacts.find(c => c.email === "tutor@example.com").status === "active" && (await mailsTo("us-mum@example.com")).filter(m => /^You approved tutor@/.test(m.subject)).length === 2,
    "R5-1: approving again sends a new 'You approved' email");
  await be.setParentContacts(["coach@example.com", "tutor@example.com"]);
  const dMail = (await mailsTo("us-mum@example.com")).find(m => /Approve a tutor/.test(m.subject) && m.text.includes("coach@example.com"));
  check((await be.confirmLink("decline", await sessionOf(dMail.links[1].url), false)).state === "confirmed" && !(await be.currentUser()).contacts.some(c => c.email === "coach@example.com") && (await mailsTo("coach@example.com")).length === 0, "decline: the request is deleted and the adult never hears from us");
  const emptied = await be.setParentContacts([]);
  check(emptied.length === 1 && emptied[0].kind === "parent", "removing everyone keeps the consenting parent (bug 1)", emptied);

  // Export (G).
  const ex = await be.exportMyData();
  check(ex.auth && ex.auth.email === "us-kid@example.com" && ex.auth.provider === "google" && ex.auth.parent_email === "us-mum@example.com" && ex.auth.consent_status === "confirmed" && ex.auth.consent_method === "card" && ex.auth.share_allowed === true, "export: the auth record (email, provider, parent email, consent status and method)", ex.auth);
  check(ex.consents[0].method === "card" && ex.consents[0].notice_version === C.CONSENT_NOTICE_VERSION, "export: the consent request with its method and notice version");

  // B1, elsewhere: email plus; no sharing opt-in.
  const inTok = await signUpKid("in-kid@example.com", Y - 15, "IN", "in-dad@example.com");
  const inPv = await be.confirmLink("consent", inTok, true);
  check(inPv.method === "email_plus", "India: email plus");
  const inOk = await be.confirmLink("consent", inTok, false, {});
  const inMe = await be.currentUser();
  check(inOk.state === "confirmed" && inMe.profile.consentMethod === "email_plus" && inMe.profile.shareAllowed === false, "email plus: confirmed by the button, sharing off unless ticked", inMe.profile);
  check((await be.runConsentFollowUps({ now: Date.now() })).sent === 0, "email plus: the follow-up isn't sent at once");
  check((await be.runConsentFollowUps({ now: Date.now() + 31000 })).sent === 1, "email plus: the follow-up is sent after the delay (30 s in the mock, 24 h on the server)");
  check((await be.runConsentFollowUps({ now: Date.now() + 86400000 })).sent === 0, "email plus: the follow-up is sent once");
  const fuMail = (await mailsTo("in-dad@example.com")).find(m => /You confirmed/.test(m.subject));
  check(!!fuMail && fuMail.links.some(l => /a=revoke/.test(l.url)), "email plus: the follow-up has the withdraw link");
  check((await err(() => be.setParentContacts(["tutor2@example.com"]))) === "sharing-off" && (await mailsTo("tutor2@example.com")).length === 0 && !(await mailsTo("in-dad@example.com")).some(m => /Approve/.test(m.subject)), "without the sharing opt-in, contact requests are refused and nobody is emailed");

  // A student old enough adds contacts as before; invites expire after 14 days.
  await be.signInWithGoogle({ email: "adult@example.com" });
  await be.completeProfile({ birthYear: Y - 17, country: "US", grade: 11 });
  const ad = await be.setParentContacts(["coach2@example.com"]);
  check(ad[0].status === "invited" && (await mailsTo("coach2@example.com")).length === 1, "old enough: the contact gets their own confirm invite directly");
  const ret = await be.runRetention({ now: Date.now() + 15 * 86400000 });
  check(ret.expired_invites >= 1 && (await be.currentUser()).contacts.length === 0, "retention: invites not confirmed within 14 days are deleted", ret);
  await be.signInWithGoogle({ email: "us-kid@example.com" });
  check((await be.currentUser()).contacts.some(c => c.kind === "parent"), "retention never deletes the consenting parent");

  // Withdrawal: the account goes, the consent record stays (F).
  const recs0 = await be.consentRecords();
  check(recs0.length === 2 && recs0.every(r => /^[0-9a-f]{64}$/.test(r.subjectHash) && !JSON.stringify(r).includes("@")), "consent records: one per consent, pseudonymised (no emails)", recs0);
  check(recs0.some(r => r.method === "card" && r.ageBand === "under-13" && r.country === "US" && r.noticeVersion === C.CONSENT_NOTICE_VERSION), "consent record: method, age band, country, notice version");
  const fuRevoke = fuMail.links.find(l => /a=revoke/.test(l.url));
  await be.signInWithGoogle({ email: "in-kid@example.com" });
  const inId = (await be.currentUser()).id;
  check((await be.confirmLink("revoke", await sessionOf(fuRevoke.url), false)).state === "confirmed", "the follow-up's withdraw link withdraws");
  check((await opened(tokenOf(fuMail.links.find(l => /a=manage/.test(l.url)).url), "manage")).state === "gone", "after withdrawal an unused link from that email says the account is gone");
  check((await err(() => be.currentUser())) === "account-deleted", "the deleted account's session reports account-deleted (bug: clear the device on next load)");
  const recs1 = await be.consentRecords();
  check(recs1.length === 2 && recs1.some(r => r.method === "email_plus" && r.withdrawnAt && r.deletedAt), "consent record survives the withdrawal, marked withdrawn and deleted", recs1);
  void usId; void inId;

  // ── Fix round 3 ──
  {
  const esc = tpl.esc;
  // R1: US territories count as the US; email plus never allows sharing.
  check(C.US_TERRITORIES.length === 6 && C.US_TERRITORIES.every(c => C.consentMethod(c) === "card" && C.consentAge(c) === 13), "R1: US territories (PR, GU, VI, AS, MP, UM) use the card check and age 13", C.US_TERRITORIES);
  check(C.sharingAllowedFor("card") && !C.sharingAllowedFor("email_plus") && !C.sharingAllowedFor(null), "R1: sharing only with a card-check consent");
  const plusPlan = K.planContacts({ existing: [par], want: ["t@example.com"], ownEmail: "kid@example.com", consentStatus: "confirmed", consentMethod: "email_plus", shareAllowed: true });
  check(plusPlan.error && plusPlan.error.code === "sharing-off", "R1: contact requests refused for an email-plus consent even if sharing were set", plusPlan);
  const noMethod = K.planContacts({ existing: [par], want: ["t@example.com"], ownEmail: "kid@example.com", consentStatus: "confirmed", shareAllowed: true });
  check(noMethod.error && noMethod.error.code === "sharing-off", "R1: an unknown consent method counts as no sharing", noMethod);
  // Bug 2 / R2: who gets the report.
  const people = [{ email: "p", kind: "parent", confirmed: true }, { email: "t", kind: "contact", approval: "approved", confirmed: true },
    { email: "u", kind: "contact", confirmed: true, unsubscribed: true }, { email: "r", kind: "contact", approval: "requested" }, { email: "i", kind: "contact", approval: "approved" }];
  const rc = (o) => K.reportRecipients(o).map(c => c.email);
  check(eq(rc({ reportEnabled: true, contacts: people }), ["p", "t"]), "reports: confirmed, subscribed, approved contacts and the parent");
  check(eq(rc({ reportEnabled: false, contacts: people }), ["p"]), "bug 2: the student's switch stops the other adults' reports, never the consenting parent's");
  check(eq(rc({ reportEnabled: true, contacts: [{ ...people[0], unsubscribed: true }] }), []), "reports: a parent who stopped their reports doesn't get them");
  check(K.maskEmail("parent@example.com") === C.maskEmail("parent@example.com") && K.maskEmail("x") === "x", "maskEmail: the same in contacts-core.js and consent.js");

  // B6: one brand constant, marks, the non-affiliation notice everywhere.
  const BR = globalThis.SATPREP_BRAND;
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));
  check(!!BR && manifest.name === BR.name && manifest.short_name === BR.name, "B6: manifest.webmanifest's name is brand.js's (rename in both)", { brand: BR && BR.name, manifest: manifest.name });
  const shipped = ["index.html", "confirm.html", "privacy.html", "account.js", "backend.js", "script.js", "sync.js", "consent.js", "config.js", "sw.js",
    "supabase/functions/_shared/templates.js", "supabase/functions/_shared/contacts-core.js", "supabase/functions/_shared/stripe.ts", "supabase/functions/links/index.ts",
    "supabase/functions/account/index.ts", "supabase/functions/daily-report/index.ts", "supabase/functions/_shared/consent-mail.ts", "supabase/README.md"];
  const named = shipped.filter(f => { const t = fs.readFileSync(path.join(ROOT, f), "utf8"); return f === "supabase/README.md" ? /SAT Prep(?! <| \)|"\))/.test(t.replace(/never "SAT Prep"|not "SAT Prep"/g, "")) : t.includes(BR.name); });
  check(named.length === 0, "B6: the product name is written only in brand.js (and the manifest); pages, emails and code read it from there", named);
  check(BR.markTest("PSAT 8/9") === "PSAT 8/9" && BR.markTest("SAT") === "SAT®" && BR.markTest("PSAT/NMSQT & PSAT 10") === "PSAT/NMSQT® & PSAT™ 10" && BR.markTest("Other") === "Other", "B6: test names get their College Board marks");
  check(/not affiliated with, and does not endorse, this product/.test(BR.trademarkNotice) && /SAT® and PSAT™ 10/.test(BR.trademarkNotice) && !/8\/9/.test(BR.trademarkNotice), "B6: the non-affiliation notice names the marks (SAT® and PSAT™ 10; PSAT™ 8/9 left the site, owner 2026-11-29)");
  check(BR.trademarkNotice.includes("PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product."),
    "C1: the notice carries the College Board's required PSAT/NMSQT® sentence word for word (NMSC disclaims affiliation too)");
  check(BR.trademarkNotice.includes("GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS.") && !/JEE and NEET are conducted by the National Testing Agency/.test(BR.trademarkNotice) && /Joint Admission Board/.test(BR.trademarkNotice),
    "Rename F2: the notice carries ETS's required sentence and names JAB for JEE (Advanced)");
  {
    // C2: no exam name or mark in meta tags or the title (index.html, the
    // manifest's description, brand.js's description). E1.8 (compliance F10):
    // the Indian exam names too, now that each has its own workspace.
    const markRe = /\bP?SAT\b|NMSQT|\bGRE\b|\b(JEE|NEET|UPSC|MPSC)\b|[®™]/;
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const metas = (html.match(/<meta\b[^>]*>|<title>[^<]*<\/title>/g) || []).filter(m => markRe.test(m));
    check(metas.length === 0 && !markRe.test(manifest.description || "") && !markRe.test(manifest.name || "") && !markRe.test(BR.description),
      "C2: no exam name or mark (College Board, ETS, JEE, NEET, UPSC, MPSC) in index.html's meta tags or title, or the manifest's name and description", { metas, manifest: manifest.description });
    // F1 (E1.8): no web address the site answers holds a College Board or ETS
    // mark: render.yaml's route sources and destinations, its header paths, and
    // every path the exam router builds.
    const RS = require("./route-server");
    const marksInPath = /(^|[^a-z])(p?sat|nmsqt|gre)([^a-z]|$)/i;
    const routes = RS.renderRoutes();
    const routeHits = routes.filter(r => marksInPath.test(r.source) || marksInPath.test(r.destination)).map(r => r.source + " -> " + r.destination);
    const headerHits = require("./csp-server").renderHeaders().filter(h => marksInPath.test(h.path)).map(h => h.path);
    const rctx = { console, location: { pathname: "/" } }; rctx.self = rctx; vm.createContext(rctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "storage-keys.js"), "utf8"), rctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "packs", "registry.js"), "utf8"), rctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "core", "exam-router.js"), "utf8"), rctx);
    const ER = rctx.EXAM_ROUTER;
    const pathHits = rctx.EXAM_CATALOG.map(e => e.id).flatMap(id => [ER.pathFor(id), ER.pathFor(id, "hi")]).filter(p => marksInPath.test(p));
    const swPath = new RegExp(/const EXAM_PATH = \/(.*)\/;/.exec(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8"))[1]);
    check(routeHits.length === 0 && headerHits.length === 0 && pathHits.length === 0 && ER.pathFor("sat") === "/" && ER.pathFor("gre") === "/" &&
      !swPath.test("/sat/") && !swPath.test("/gre/") && ER.parse("/sat/").exam === null && ER.parse("/gre/").exam === null,
      "F1: no route, redirect, header path, service-worker exam path or router path names sat, gre or nmsqt; SAT and GRE open at the root", { routeHits, headerHits, pathHits });
    check(manifest.description === BR.description && html.includes('<meta name="description" content="' + BR.description + '"'),
      "C2: the manifest's and index.html's description are brand.js's description", { brand: BR.description, manifest: manifest.description });
  }
  {
    // N3: render.yaml's Content-Security-Policy allows each page's inline scripts by hash.
    const hdrs = require("./csp-server").renderHeaders();
    const bad = [];
    for (const [f, p] of [["index.html", "/"], ["index.html", "/index.html"], ["confirm.html", "/confirm.html"], ["privacy.html", "/privacy.html"], ["trademarks/index.html", "/trademarks/"], ["trademarks/index.html", "/trademarks/*"]]) {
      const csp = (hdrs.find(h => h.name === "Content-Security-Policy" && h.path === p) || {}).value || "";
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
        if (/\bsrc=|type="text\/plain"/.test(m[1] || "")) continue;
        const h = "'sha256-" + require("crypto").createHash("sha256").update(m[2]).digest("base64") + "'";
        if (!csp.includes(h)) bad.push(p + " needs " + h);
      }
      if (!csp) bad.push(p + ": no Content-Security-Policy");
    }
    check(bad.length === 0, "N3: render.yaml's CSP for each page lists the sha256 of every inline script (after editing one, put the new hash there)", bad);
    // R-A: connect-src names config.js's Supabase project, not every *.supabase.co.
    const cc = require(path.join(ROOT, "tools", "csp-connect.js"));
    const ccBad = cc.problems();
    check(ccBad.length === 0, "R-A: render.yaml's connect-src matches config.js SUPABASE_URL (after setting it, run node tools/csp-connect.js)", ccBad);
    const narrowed = cc.rewrite(fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8"), "https://abcdefgh.supabase.co");
    const lines = narrowed.match(/connect-src [^;"]+/g) || [];
    // One CSP per page, plus the app's for each exam path (E1.8: /<id>/*, and /<id>/ for the slashless
    // /<id> since scholar-r14), which also allows wss.
    const examIds = new Set(require("./csp-server").dirPages().filter(d => !d.includes("/") && d !== "trademarks"));
    const appCsps = hdrs.filter(h => h.name === "Content-Security-Policy" && (h.path === "/" || h.path === "/index.html" || (/^\/[a-z0-9-]+\/\*?$/.test(h.path) && examIds.has(h.path.split("/")[1])))).length;
    // + confirm.html, privacy.html, terms.html (2026-12-13), admin.html (P8), checkout.html (P7), the trademarks page (/trademarks/ and /trademarks/*)
    // and the Auth email links' page (/auth/confirm/ and /auth/confirm/*; scholar-r14: "/x/*" serves the directory URL).
    check(lines.length === appCsps + 9 && appCsps >= 2 && lines.every(l => l.includes("https://abcdefgh.supabase.co") && !l.includes("*")) && lines.filter(l => l.includes("wss://abcdefgh.supabase.co")).length === appCsps && cc.rewrite(narrowed, "https://abcdefgh.supabase.co") === narrowed,
      "R-A: with a project URL, every page may connect to that host only (wss for the app); rewriting is stable", lines);
  }
  check(BR.operator.name === "ExamStdy" && BR.operator.privacyEmail === "privacy@examstdy.com" && ["address", "phone"].every(k => BR.operator[k] === "" || BR.isPlaceholder(BR.operator[k])),
    "B4: the operator's name and privacy email are set in one place (brand.js); address and phone are empty (left out of the pages) or placeholders");
  {
    // "Last updated" must be true: a change to privacy.html's text (ignoring
    // cache-busting versions and whitespace) fails here until brand.js
    // PRIVACY_UPDATED is set to the day of the change and this pin is updated.
    const PRIVACY_PIN = { date: "2026-12-13", sha256: "dc99f5996092e1d8e35e8ddeeb5d35c80fe8d8c899b5f3b9f6f951f893d9ad97" }; // 2026-12-13 (release funnel-2: Facebook sign-in beside Google's: the short version, the sign-in row and the parent line say "Google or Facebook", the accounts-counted line names Facebook, and a Meta processor line says nothing loads from Facebook on our screens and the browser goes there only after "Continue with Facebook", which sends us the email address; the name and picture are removed as for Google). Before: 1833a747… 2026-12-09 (scholar-r12, compliance r10 findings 1 and 3, same day: PRIVACY_UPDATED is already today, so the date is true): no College Board mark left ("the SAT® Suite" in the mock-results row becomes "the paused practice for the US college-entrance tests", the exam-choice row's example "the SAT® Suite or JEE Main" becomes "the Class 7 scholarship exam or JEE Main", the free-limits row's "The PSAT™ and SAT® practice is never counted." becomes "The paused practice for the US college-entrance tests is never counted."), so the footer's College Board line (data-tm-line) goes, the Trademarks link stays; "On the parent page" adds that a paused exam isn't shown or offered but stays saved with the child's profile and in the data download, removable by email to privacy@ or by removing the child. Before: 6f0547f2… 2026-12-09 (scholar-passage-8 round 2, compliance ruling option d, same day: PRIVACY_UPDATED is already today, so the date is true): "Parents and child profiles" adds "Parents can't add new child profiles at present; the profiles already added keep working as described here." ("Add a child" hidden until May 2027); the back link puts &nbsp; before the brand span (inline-flex dropped the space). Before: b9a4b5ae… 2026-12-09 (scholar-fixes-7, same day: date kept): the birth-year row's "(on a parent account you can also change it on the parent page)" is gone with the parent page's birth-year Edit (owner: no age or birth-year prompts); to correct a birth year, email privacy@. Before: 6f8daa68… 2026-12-09 (scholar-polish-2, compliance N4 of 654bdb64, same day: date kept): the birth-year row says to email privacy@ to correct a birth year (a parent account can also change it on the parent page); no Settings control, no 18 wording in its correction sentences. Before: 96548ac7… 2026-12-09 (scholar follow-up, compliance N2/N3: a stored choice of a paused exam is kept but no longer opens it; the home page's Sign up / Sign in presses are anonymous counts with one small number). Before: 2026-12-08 (scholarship-only site: the opening line names the scholarship exams only, and says practice for the other exams offered before is paused, its data still kept, downloadable and deletable). Before: 2026-12-07 (compliance note 2: the language chosen for the site, on the device (examstdy.lang) and on the account, for the site and our emails). Before: 2026-12-06 (scholarship exams: the "Scholarship exams (Class 4 and Class 7)" section (#scholarship: the account is the parent's; only the class and school medium about the child, no name or age), the medium in the exam-choice row, the opening line names the scholarship exams instead of the civil-services exams, ad tag example in-launch-msse-2612). Before: 2026-12-02 (landing funnel; compliance, same day: date kept: 'a sign-up or sign-in button', as a remembered browser's Sign in buttons count too: the anonymous counts list the steps on an exam's page of five past-paper questions and the end of a sign-up, finished or refused, and the one small number some of them keep: the question's place, which sign-up button, email or Google, the kind of refusal). Before: 2026-11-29 (same day, date kept: no promise of new parent sign-ups, which no screen reaches; family accounts and child profiles made before keep working). Before: 2026-11-29 (same day, date kept: PSAT™ 8/9 left the list of tests, owner). Before: 2026-11-29 (landing release: one-step sign-up, open everywhere, no age or country asked; compliance B2 and A7, same day: ad tags and content planning described for every account but child profiles and accounts known to be under 18; the sign-in intent may hold a question answered on an exam page). Before: 2026-11-27 (sign-up release; compliance F2 and F6, same day: date kept: "Under 13" says the typed email and birth year are cleared, never sent or kept; the question and option ride in the Google and sign-in return addresses too, seen by Google, Supabase and Resend): the bare counts list the new steps (a question link's question answered, the sign-up form opened, its button pressed); a past-paper question rides in the confirmation link's address; the "Parents and child profiles" heading has an id (#parents) for the sign-up screen's link. Before: 2026-11-22 (question links, same day: date kept): examstdy.intent may hold the past-paper question opened from a link and the option tapped. Before: 2026-11-22 (compliance r3): sign-up first's go-live date; the sign-in intent keys in the table. Before: // Sign-ups in India only (owner, 2026-11-21, same day): accounts open to students in India for now (18 and older themselves, 13 to 17 through a parent, not under 13), outside India no new accounts at any age, no "for adults" framing; the former device-guest sentences. Earlier the same day: Sign up first, age-neutral parts of compliance C1 (2026-11-21): the 10-question trial gone (answers from it carried over at sign-up), the before-sign-up row, the former device-guest row (kept on the device, "Remove it from this device"), satprep:weak-levels in the practice-progress row (removed at sign-out, deletion or a child's practice ending), the Not counted parenthesis. Age sentences wait for the owner's under-18 decision. Earlier: Release 2026-11-20b (compliance M1): both edits of 2026-11-20 merged, the release's (satprep:minor-seen, birth-year row and 24 months) and the repetition fixes' (satprep:variety in the practice-progress row, removed at sign-out: V1). Earlier: Release 2026-11-20 compliance (C2 deploy date, C3 satprep:minor-seen note, N1 why the birth-year change record is kept, N3 24 months). Earlier: Age entry unlock (owner, 2026-11-19, same day): no device birth-year lock (the old entry removed), birth year correctable in Settings to another adult year with a record of changes, under-18 corrections by email. Earlier: Compliance N1/N2 (2026-11-19, same day): the parent-PIN lock applies once the PIN is set; under-13s in India practise without an account. Parent accounts launch (2026-11-19; consent notice 2026-12-a): the family picker sections (parents in India add children aged 13 to 17, parent PIN, "Forgot PIN?", identity check to come, no tracking of children), parent and child data rows, consent records kept 3 years after deletion or withdrawal, backups worded for the free plan. Earlier: Facebook and Instagram compliance fixes (2026-11-18-privacy-social R1-R3, F7; same day: date kept): joint controllers for Page Insights under the EU GDPR only, naming Meta Platforms Ireland Limited, with a link to Meta's Page Insights information and requests passed to Meta within 7 days; UK treated the same way; Instagram statistics described without the Addendum; under-18 lines limited to messages, under-18 comments hidden (and a retention line); DPDP s.7(a) for messages and comments, Insights reach us only as totals; "Through the site and the app, we don't collect your name". Earlier: Facebook and Instagram (compliance 2026-11-18-now-stage F5, same day: date kept; consent notice stays 2026-11-e, no app data and no consent notice change): the "Facebook and Instagram" section (DMs only to reply, not for ads or targeting, threads deleted within 90 days, comments with personal details hidden or deleted, one general reply with no link to an under-18 and the thread deleted, Page Insights as totals with Meta and us joint controllers under EU and UK law), its retention, Under 18 and legal bases lines, and the "we see your name and profile there" note. Earlier: M0 tester re-test wording (2026-11-18, same day): the whitelist described as it is (a recognised source, a short lower-case campaign or ad name); the tags pass through our sign-in and email providers during sign-in. Earlier: M0 compliance fixes (2026-11-18, same day, notice 2026-11-e not yet live): legitimate interest and objection by email in Legal bases; the M0 row's opt-outs (DNT, GPC, "Don't count my visits"), "our code doesn't save them in your browser's storage", activation as totals for tagged accounts only, 90-day clearing; "Our ads" paragraph (Meta records the click; in-app browser). Earlier: M0 launch measurement (2026-11-18, same day: date kept; consent notice 2026-11-e): the "where you came from" row (source facebook or instagram, campaign and ad name, read from the address at sign-up, adults' accounts only, not shared with Meta, export and deletion), the short-version line "We advertise on Facebook and Instagram, but we don't send Meta anything about you", and its retention line. Earlier: merged with the exam builder (phase-4c 03c10d3: request limits keep the IP code and account ID; rejected requests deleted). Visit counts (admin dashboard, 2026-11-18; compliance fixes same day: anonymous bare counts until an adult is known, pseudonymous adult details, User-Agent read only to drop bots, per-tab limits list 2 days, own flag, account counters, "Don't count my visits", 13-month visited note, DPDP basis): the "Visit counts" section (first-party, anonymous, per-tab random number, no cookies, IP or persistent id, not for known under-18s, DNT and GPC honoured, 90 days and 25 months, Supabase Mumbai); short version "no third-party analytics or trackers"; processors, retention, Under 18 and legal bases lines. Earlier: GIS sign-in (2026-11-17, same day: date kept): Google's sign-in button loads from accounts.google.com on the sign-in and sign-up screens (IP address and browser details); name and email only with "Continue with Google". Earlier: launch: draft banner removed, operator, Grievance Officer, processor regions (Mumbai, Tokyo), Resend 30-day logs, no backups, DPDP basis. Earlier: 2026-11-17 L2 hold fixes: an under-18's half-made Google/email-link sign-in the page couldn't delete is deleted by the server after a day; unfinished sign-ups kept 1 day. Earlier 2026-11-17 L1 compliance: under-18 lines say progress (not "nothing about you") stays off our servers; date set. Earlier: footer line linking /trademarks/ (2026-11-17, not a change in substance: date kept) + adults-first launch (L1): accounts 18+, "Under 18" section, practising without an account; parent, child, consent and card-check text parked in docs/parked/privacy-minor-accounts.html
    const text = fs.readFileSync(path.join(ROOT, "privacy.html"), "utf8").replace(/\?v=\d+/g, "").replace(/\s+/g, " ");
    const sha = require("crypto").createHash("sha256").update(text).digest("hex");
    check(sha === PRIVACY_PIN.sha256 && BR.privacyUpdated === PRIVACY_PIN.date && /data-privacy-updated/.test(text) && !/Last updated: \[date\]/.test(text),
      "Privacy notice: 'Last updated' (brand.js PRIVACY_UPDATED) matches the pinned text; if privacy.html changed, set PRIVACY_UPDATED to today and update PRIVACY_PIN", { sha, pinned: PRIVACY_PIN, privacyUpdated: BR.privacyUpdated });
  }
  {
    // Owner 2026-11-17: the full notice moves to /trademarks/; every page footer has one line linking there.
    const tm = fs.readFileSync(path.join(ROOT, "trademarks", "index.html"), "utf8");
    const pages = ["index.html", "privacy.html", "confirm.html", "checkout.html"].map(f => [f, fs.readFileSync(path.join(ROOT, f), "utf8")]);
    const ry = fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8");
    check(/data-tm-notice/.test(tm) && /<h1>Trademarks and disclaimers<\/h1>/.test(tm) && /data-trademarks-updated/.test(tm) && /href="\/"/.test(tm) && BR.trademarksPath === "/trademarks/" && BR.trademarksUrl === "https://examstdy.com/trademarks/",
      "trademarks page: the full notice (brand.js trademarkNotice), a heading, Last updated, a link back to the app");
    // scholar-r12 (compliance r10 finding 1; owner's lean rule): privacy.html and checkout.html show no
    // College Board mark, so their footer is the Trademarks link alone; confirm.html's line is hidden
    // until the page shows a mark (#cfTmLine, tests/scholar-r12-test.js); index.html keeps the line.
    const footRe = {
      "index.html": /data-tm-short><span data-tm-line><\/span> <a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/,
      "confirm.html": /data-tm-short><span id="cfTmLine" hidden><span data-tm-line><\/span> <\/span><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/,
      "privacy.html": /data-tm-short><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/,
      "checkout.html": /data-tm-short><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a>/,
    };
    check(pages.every(([f, t]) => !/data-tm-notice/.test(t) && footRe[f].test(t) && (f === "index.html" || f === "confirm.html" || !/data-tm-line/.test(t.replace(/<!--[\s\S]*?-->/g, "")))) && BR.trademarkLine.startsWith(BR.name + " is an independent practice site, not affiliated with any exam body. ") && BR.trademarkLine.includes("PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product."),
      "every page footer: one line and a link to /trademarks/ instead of the long notice", pages.filter(([, t]) => /data-tm-notice/.test(t)).map(([f]) => f));
    check(/mkdir -p public\/trademarks && cp trademarks\/index.html public\/trademarks\//.test(ry), "render.yaml copies trademarks/index.html into the build");
    // Compliance launch review G2 (2026-11-19), since the landing release (2026-11-29): one-step sign-up,
    // open everywhere, no age asked, so the sign-up cards carry no who-can-sign-up line at all
    // (core/runner.js under18Line returns "", core/workspace.js uses it): no India-only, parent-route or 18-and-over wording.
    const wsSrc = fs.readFileSync(path.join(ROOT, "core", "workspace.js"), "utf8"), rnSrc = fs.readFileSync(path.join(ROOT, "core", "runner.js"), "utf8");
    check(/const under18Line = \(\) => "";/.test(rnSrc) && /RUNNER\.under18Line\(\)/.test(wsSrc) && !/open to students in India|A parent or guardian adds you|18 and over|adults only/i.test(rnSrc + wsSrc),
      "G2: the sign-up cards say nothing about age or country (one-step sign-up); no India-only, parent-route or 18-and-over wording");
    // Owner 2026-11-19 (ads launch): the sign-in screen's pitch names no exam body's mark. Since 2026-12-09
    // (owner's lean rule; compliance N1) its footer has no notice line at all: the Trademarks link alone.
    const idx = pages.find(([f]) => f === "index.html")[1];
    const authPart = idx.slice(idx.indexOf('<section id="authScreen"'), idx.indexOf("</section>", idx.indexOf('<section id="authScreen"')));
    const authMarkup = authPart.replace(/<!--[\s\S]*?-->/g, "");
    check(/data-tm-short><a class="tm-link" href="\/trademarks\/"[^>]*>Trademarks and disclaimers →<\/a><\/p>/.test(authMarkup) && !/data-tm-line|data-tm-plain|not affiliated|independent practice site/.test(authMarkup) && !/SAT|PSAT|GRE|®|™/.test(BR.tagline + authMarkup) && BR.tagline === "Daily exam practice, explained." && /<li>For Maharashtra's scholarship exams<\/li>/.test(authPart) && !/JEE|NEET|UPSC|MPSC|entrance/i.test(authMarkup),
      "sign-in screen: a neutral pitch (no SAT, PSAT or GRE; since 2026-12-08 the scholarship exams, no entrance exam), no non-affiliation line, and the Trademarks link (no College Board footnote)");
  }
  const allMails = {
    request: tpl.consentRequestEmail({ studentEmail: "kid@example.com", confirmUrl: "https://app/c", privacyUrl: "https://app/privacy.html", consentAge: 13, countryName: "United States", method: "card" }),
    confirmCard: tpl.consentFollowUpEmail({ studentEmail: "kid@example.com", confirmedAt: "2026-10-06T10:00:00Z", revokeUrl: "https://app/confirm.html?a=revoke&t=r", privacyUrl: "https://app/privacy.html", method: "card", shareAllowed: true }),
    followUp: tpl.consentFollowUpEmail({ studentEmail: "kid@example.com", confirmedAt: "2026-10-06T10:00:00Z", revokeUrl: "https://app/confirm.html?a=revoke&t=r", privacyUrl: "https://app/privacy.html" }),
    approval: tpl.contactApprovalEmail({ studentEmail: "kid@example.com", contactEmail: "t@example.com", approveUrl: "https://app/a", declineUrl: "https://app/d", privacyUrl: "https://app/privacy.html", manageUrl: "https://app/confirm.html?a=manage&t=r", revokeUrl: "https://app/confirm.html?a=revoke&t=r" }),
    invite: tpl.contactInviteEmail({ studentEmail: "kid@example.com", confirmUrl: "u", privacyUrl: "p" }),
    access: tpl.parentAccessEmail({ accounts: [{ studentEmail: "kid@example.com", manageUrl: "https://app/confirm.html?a=manage&t=r", revokeUrl: "https://app/confirm.html?a=revoke&t=r" }], privacyUrl: "https://app/privacy.html" }),
    report: mail,
  };
  // Owner 2026-11-17: emails end with the one-line note and the address of the full notice (/trademarks/).
  const noTm = Object.entries(allMails).filter(([, m]) => !BR.trademarkEmailLines.every(l => m.text.includes(l)) || !m.html.includes(esc(BR.trademarkLine)) || !m.html.includes('href="' + BR.trademarksUrl + '"')).map(([k]) => k);
  check(noTm.length === 0, "B6: every email (text and HTML) ends with the non-affiliation notice", noTm);
  check(allMails.request.text.includes("PSAT/NMSQT®, PSAT™ 10 and SAT®") && !/8\/9/.test(allMails.request.text), "B6: the consent request marks the tests on first use (no PSAT™ 8/9)");
  check(/Estimated PSAT™ 8\/9 score|Estimated SAT® score/.test(mail.text), "B6: the report's estimate row carries the test's mark", mail.text.match(/Estimated[^:]*/));
  // R2: the card-consent confirmation, the parent's links in every email.
  const cc = allMails.confirmCard;
  check(/card check/.test(cc.text) && cc.text.includes("a=revoke") && cc.text.includes("a=manage") && cc.text.includes("a=parent") && /You allowed sharing/.test(cc.text), "R2: the card-check confirmation has the withdraw, manage and get-them-again links and the sharing choice", cc.text);
  check(allMails.approval.text.includes("a=revoke") && allMails.approval.text.includes("a=manage") && allMails.approval.html.includes("a=revoke"), "R2: the approval email to the parent carries the manage and withdraw links");
  check(allMails.followUp.text.includes("a=manage") && /revoke the consent you gave in response to our earlier email/.test(allMails.followUp.text), "email plus: the follow-up keeps the revocation notice and adds the manage link");
  check(allMails.access.text.includes("a=manage&t=r") && allMails.access.text.includes("a=revoke&t=r"), "R2: the get-my-links email has both links");
  const parentMail = tpl.dailyReportEmail(sum, { studentEmail: "kid@example.com", appUrl: "https://app/", unsubscribeUrl: "https://app/u", privacyUrl: "https://app/privacy.html", revokeUrl: "https://app/confirm.html?a=revoke&t=r", otherRecipients: ["tutor@example.com"] });
  const lonelyMail = tpl.dailyReportEmail(sum, { studentEmail: "kid@example.com", appUrl: "https://app/", unsubscribeUrl: "https://app/u", privacyUrl: "https://app/privacy.html", revokeUrl: "https://app/confirm.html?a=revoke&t=r", otherRecipients: [] });
  const tutorMail = tpl.dailyReportEmail(sum, { studentEmail: "kid@example.com", appUrl: "https://app/", unsubscribeUrl: "https://app/u", privacyUrl: "https://app/privacy.html", revokeUrl: null });
  check(/also goes to: tutor@example\.com/.test(parentMail.text) && parentMail.html.includes("tutor@example.com") && parentMail.text.includes("a=manage") && /Nobody else gets this report/.test(lonelyMail.text), "R4: the parent's report lists who else gets reports and links to Manage", parentMail.text);
  check(!/also goes to|Nobody else|a=manage|a=revoke/.test(tutorMail.text), "R4: a tutor's report lists nobody and has no parent links");
  const pn = tpl.consentNotice({ studentEmail: "k@example.com", consentAge: 13, countryName: "United States", method: "card", privacyUrl: "https://app/privacy.html" }).map(x => x.text).join(" ");
  check(/To meet US law \(COPPA\) for children under 13/.test(pn) && !/as US law \(COPPA\) requires/.test(pn) && /Stripe keeps its own record/.test(pn), "R6/R5: card wording (\"to meet US law\") and Stripe's own record", pn.slice(0, 120));
  // R9: the server's progress allowlist is sync.js's.
  const schema = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261012000001_schema.sql"), "utf8");
  const allow = (/progress_key_ok[\s\S]*?array\[([\s\S]*?)\]\)/.exec(schema) || [, ""])[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)).sort();
  check(eq(allow, ["_digest", ...Object.keys(S.STRATEGY)].sort()), "R9: progress_key_ok() in the schema allows exactly sync.js's keys and _digest", allow);
  check(eq([...globalThis.SATPREP_BACKEND.PROGRESS_KEYS].sort(), allow), "R9: the mock backend's key list is the schema's", [...globalThis.SATPREP_BACKEND.PROGRESS_KEYS]);
  // E1.7: the allowlist became a pattern (core/storage-keys.js); the platform
  // migration redefines progress_key_ok(). Same rule in the SQL, sync.js and the mock.
  {
    const K = require(path.join(ROOT, "core", "storage-keys.js"));
    const plat = fs.readFileSync(path.join(ROOT, "supabase", "migrations", "20261113000001_platform.sql"), "utf8");
    const fn = (name) => (new RegExp("function public\\." + name + "\\(p_key text\\)[\\s\\S]*?\\$\\$([\\s\\S]*?)\\$\\$").exec(plat) || [, ""])[1];
    const shape = fn("progress_key_shape_ok"), keyOk = fn("progress_key_ok");
    const arrays = [...shape.matchAll(/array\[([\s\S]*?)\]/g)].map(m => m[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)));
    const res = (src) => [...src.matchAll(/~ '([^']+)'/g)].map(m => m[1]);
    check(eq(arrays[0].slice().sort(), allow) && eq(arrays[0].slice().sort(), K.LEGACY_SERVER_KEYS.slice().sort()), "E1.7: the platform migration keeps exactly the 17 Phase 4c keys", arrays[0]);
    check(eq(arrays[1], K.XP_PLATFORM_KEYS), "E1.7: SQL and storage-keys.js agree on the synced xp.pf keys (xp.pf.schema stays on the device)", arrays[1]);
    check(eq(res(shape), [K.XP_PACK_PATTERN, K.XP_BANK_PATTERN]) && eq(res(keyOk), [K.XP_PACK_PATTERN, K.XP_BANK_PATTERN]), "E1.7: SQL key patterns are storage-keys.js's, character for character", { shape: res(shape), keyOk: res(keyOk), js: [K.XP_PACK_PATTERN, K.XP_BANK_PATTERN] });
    check(/from public\.packs where id = split_part\(p_key, '\.', 2\)/.test(keyOk) && /from public\.banks where id = split_part\(p_key, '\.', 2\)/.test(keyOk), "E1.7: progress_key_ok() looks pack keys up in packs and bank keys in banks");
    // The seeds of every migration (P2 compliance F9 adds the other exams in 20261116000003).
    const migs = fs.readdirSync(path.join(ROOT, "supabase", "migrations")).filter(f => f.endsWith(".sql")).sort().map(f => fs.readFileSync(path.join(ROOT, "supabase", "migrations", f), "utf8")).join("\n");
    const seedPacks = [...migs.matchAll(/insert into public\.packs [^;]*?values ([^;]*?)on conflict/g)].flatMap(m => [...m[1].matchAll(/\('([a-z0-9-]+)'/g)].map(x => x[1]));
    const seedBanks = [...migs.matchAll(/insert into public\.banks [^;]*?values ([\s\S]*?)on conflict/g)].flatMap(m => [...m[1].matchAll(/\('([a-z0-9-]+)'/g)].map(x => x[1]));
    const B = globalThis.SATPREP_BACKEND;
    check(eq(seedPacks, [...K.SCOPES.packs]) && eq(seedBanks, [...K.SCOPES.banks]) && eq(Object.keys(B.MOCK_PACKS), seedPacks) && eq(Object.keys(B.MOCK_BANKS), seedBanks),
      "E1.7: packs and banks seeded in SQL = storage-keys.js SCOPES = the mock's catalogue", { seedPacks, seedBanks });
    check(/>= 200 then/.test(plat) && /at most 200 progress keys/.test(plat), "E1.7: progress_limit() raised to 200 keys");
    // One candidate list through all three client-side rules.
    const cands = [...new Set([...K.LEGACY_SERVER_KEYS, ...Object.keys(K.LEGACY), "sat-prep-new-thing", "satprep:account", "_digest", "xp.pf.enrol", "xp.pf.locale", "xp.pf.schema", "xp.pf.profile", "xp.pf.seen",
      ...["sat", "jee-main", "sat-r", "phy", "pf", "-x", "a", "abcdefghijklmnopqrstu", "abcdefghijklmnopqrst", "SAT", "sat_r"].flatMap(sc => [...Object.keys(K.PACK_KINDS), ...Object.keys(K.BANK_KINDS), "schema", "enrol", "other"].map(k => "xp." + sc + "." + k)),
      "xp.sat.profile\n", " xp.sat.profile", "xp.sat.profile.x", "xp..profile", "xp.sat-r.seen.", "x".repeat(5000), "xp." + "a".repeat(300) + ".seen"])];
    const sqlOk = (k) => K.serverKeyOk(k);
    const mismatch = cands.filter(k => (!!S.strategyFor(k) || k === "_digest") !== sqlOk(k) || B.progressKeyOk(k) !== sqlOk(k));
    check(mismatch.length === 0, "E1.7: sync.js, the mock and the server rule accept the same keys (" + cands.length + " candidates)", mismatch);
    // P2 compliance F9: the other exams' pack and bank keys sync; mocks and the report queue never do.
    const want = ["xp.sat.profile", "xp.sat.scores", "xp.sat-r.seen", "xp.sat-m.mistakes", "xp.pf.enrol", "xp.pf.locale", "xp.jee-main.profile", "xp.neet.scores", "xp.upsc-pre.practice", "xp.phy.seen", "xp.mh-gs.mistakes", "xp.gre.level"];
    const refuse = ["xp.cat-exam.profile", "xp.zoo.seen", "xp.neet.mocks", "xp.pf.reports", "xp.phy.scores", "xp.neet.seen", "xp.sat.seen", "xp.sat-r.profile", "xp.pf.schema", "xp.pf.profile", "xp.pf.seen", "xp.SAT.profile", "xp.a.profile", "xp.abcdefghijklmnopqrstu.profile", "xp.sat.profile\n", "sat-prep-schema", "sat-prep-new-thing"];
    check(want.every(sqlOk) && !refuse.some(sqlOk), "E1.7: pattern keys accepted only with a known scope of the right kind", { want: want.filter(k => !sqlOk(k)), refuse: refuse.filter(sqlOk) });
    check(K.serverKeyOk("xp.jee-main.profile", { packs: ["sat", "jee-main"], banks: [] }) && K.serverKeyOk("xp.phy.seen", { packs: [], banks: ["phy"] }), "E1.7: a pack or bank added to the catalogue makes its keys valid");
    // Identity: SAT's key sets are what sync.js had before E1.7.
    check(eq(S.STRATEGY, { "sat-prep-scores": "scores", "sat-prep-seen": "seen", "sat-prep-mistakes": "mistakes", "sat-prep-tests": "tests", "sat-prep-badges": "badges", "sat-prep-stats": "stats", "sat-prep-daily": "daily", "sat-prep-study-time": "dayMax", "sat-prep-activity": "activity", "sat-prep-profile": "lww", "sat-prep-goal": "lww", "sat-prep-practice": "lww", "sat-prep-settings": "lww", "sat-prep-level": "lww", "sat-prep-plan": "lww", "sat-prep-fulltest": "lww" }) &&
      eq([...S.LOCAL_ONLY].sort(), ["sat-prep-history", "sat-prep-layout", "sat-prep-mistakes-copy", "sat-prep-schema"]) && eq([...S.KEEP_ON_SIGN_OUT].sort(), ["sat-prep-layout", "sat-prep-settings"]) &&
      eq([...S.ID_KEYS].sort(), ["sat-prep-fulltest", "sat-prep-mistakes", "sat-prep-seen", "sat-prep-tests"]) && S.PREFIX === "sat-prep-", "E1.7: sync.js STRATEGY, LOCAL_ONLY, KEEP_ON_SIGN_OUT, ID_KEYS unchanged for SAT");
    check(Object.keys(K.LEGACY).length === 20 && eq(K.PLATFORM_WIDE.slice().sort(), ["sat-prep-activity", "sat-prep-badges", "sat-prep-daily", "sat-prep-goal", "sat-prep-layout", "sat-prep-settings", "sat-prep-stats", "sat-prep-study-time"]),
      "E1.7: storage-keys.js knows all 20 sat-prep-* keys; the 8 generic ones are platform-wide under their own names", K.PLATFORM_WIDE);
    const kinds = Object.keys(K.LEGACY).map(k => K.describe(k)).concat(["xp.jee-main.scores", "xp.phy.mistakes", "xp.pf.enrol", "xp.pf.schema"].map(k => K.describe(k)));
    check(kinds.every(d => d && (d.merge === null || ["union", "max", "lww"].includes(d.mergeClass))) && K.describe("xp.jee-main.scores").mergeClass === "union" && K.describe("sat-prep-stats").mergeClass === "max" && K.describe("xp.pf.enrol").mergeClass === "lww" && K.describe("xp.pf.schema").sync === false,
      "E1.7: every key has a kind and a merge class (union / max / lww) or is device only");
    check(Object.keys(K.MERGE_CLASS).every(m => m === "lww" || typeof S.MERGERS[m] === "function") && Object.values(K.LEGACY_STRATEGY).every(m => m in K.MERGE_CLASS), "E1.7: every merge named in storage-keys.js is a sync.js merger");
    check(K.packKey("sat", "profile") === "sat-prep-profile" && K.bankKey("sat-m", "seen") === "sat-prep-seen" && K.packKey("jee-main", "tests") === "xp.jee-main.tests" && K.bankKey("phy", "mistakes") === "xp.phy.mistakes" &&
      K.platformKey("daily") === "sat-prep-daily" && K.platformKey("locale") === "xp.pf.locale", "E1.7: key names (SAT keeps its legacy keys)");
    // A pattern key merges with its kind's rule; sign-out and export include xp keys.
    const xm = S.merge3("xp.sat-r.seen", { reading: ["a"] }, { reading: ["b"] }, null);
    check(eq(xm.reading.slice().sort(), ["a", "b"]), "E1.7: xp.<bank>.seen merges as a union, like sat-prep-seen", xm);
    const st = new Map([["sat-prep-stats", "1"], ["sat-prep-settings", "1"], ["xp.pf.locale", "\"hi\""], ["xp.jee-main.scores", "{}"], ["other", "1"]]);
    const fake = { get length() { return st.size; }, key: (i) => [...st.keys()][i] };
    check(eq(S.progressKeys(fake, true).sort(), ["sat-prep-stats", "xp.jee-main.scores", "xp.pf.locale"]) && eq(S.progressKeys(fake, false).sort(), ["sat-prep-settings", "sat-prep-stats", "xp.jee-main.scores", "xp.pf.locale"]),
      "E1.7: sign-out wipes and export includes every sat-prep-* and xp.* key (settings and layout still stay)");
  }
  // Deploy: Render copies a fixed list into public/ (render.yaml). Every file the
  // service worker precaches, brand.js and the vendored supabase-js must be in it.
  const build = /buildCommand: >-([\s\S]*?)staticPublishPath/.exec(fs.readFileSync(path.join(ROOT, "render.yaml"), "utf8"))[1];
  const copied = (f) => new RegExp("(^|\\s)" + f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s|$)").test(build.replace(/public\/\S*/g, " ")) ||
    /cp -R ([^&]*)/.exec(build)[1].split(/\s+/).some(d => d && f.startsWith(d + "/"));
  const swSrc = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const shellFiles = /const SHELL_FILES = \[([\s\S]*?)\];/.exec(swSrc)[1].match(/"([^"]+)"/g).map(x => x.slice(1, -1)).filter(f => f !== "./");
  const vendored = /url: "([^"]+)"/.exec(fs.readFileSync(path.join(ROOT, "backend.js"), "utf8"))[1];
  const notDeployed = shellFiles.concat([vendored]).filter(f => !copied(f));
  check(notDeployed.length === 0 && fs.existsSync(path.join(ROOT, vendored)), "deploy: render.yaml copies every precached file, brand.js and vendor/ (else they 404 in production)", notDeployed);

  // Mock: a card check in Puerto Rico (R1), sharing tied to the session (bug 5), no token at Stripe (R5), a masked preview (R8).
  const prTok = await signUpKid("pr-kid@example.com", Y - 10, "PR", "pr-mum@example.com");
  const prPv = await be.confirmLink("consent", prTok, true);
  check(prPv.method === "card" && prPv.sharing === true && prPv.studentEmail === "pr•••@example.com" && !("parentEmail" in prPv), "R1/R8: Puerto Rico gets the card check; the preview shows the student masked and not the parent's email", { method: prPv.method, sharing: prPv.sharing, studentEmail: prPv.studentEmail, keys: Object.keys(prPv) });
  const sA = new URL((await be.confirmLink("consent-card", prTok, false, { share: false })).url).searchParams.get("session");
  const sB = new URL((await be.confirmLink("consent-card", prTok, false, { share: true })).url).searchParams.get("session");
  const paidA = await be.mockPay(sA, true);
  check(!paidA.url.includes(prTok) && !/[?&]t=/.test(paidA.url), "R5: the return address has no consent token", paidA.url);
  const back = await be.confirmLink("card-return", "", false, { session: sA });
  const prMe = await be.currentUser();
  check(back.state === "confirmed" && back.shared === false && prMe.profile.shareAllowed === false && !("studentEmail" in back), "bug 5: the sharing choice is the paid session's (a later session with sharing on doesn't change it); card-return reveals no email", { back, share: prMe.profile.shareAllowed });
  const prMails = await mailsTo("pr-mum@example.com");
  const conf = prMails.find(m => /You confirmed/.test(m.subject));
  check(!!conf && /card check/.test(conf.text) && conf.links.some(l => /a=revoke/.test(l.url)) && conf.links.some(l => /a=manage/.test(l.url)), "bug 1 / R2: the card-check parent gets the confirmation email at once, with withdraw and manage links", prMails.map(m => m.subject));
  check((await be.mockCardSession(sA)).refunded === true, "card: refunded");
  check((await be.runConsentFollowUps({ now: Date.now() + 2 * 86400000 })).sent === 0 && (await mailsTo("pr-mum@example.com")).filter(m => /You confirmed/.test(m.subject)).length === 1, "card: the confirmation is sent once");
  const used = await be.confirmLink("consent", prTok, true);
  check(used.state === "done" && !("studentEmail" in used), "R8: a used consent link answers with its state only", used);
  await be.mockPay(sB, true);
  const lateB = await be.confirmLink("card-return", "", false, { session: sB });
  check(lateB.state === "done" && (await be.mockCardSession(sB)).refunded === true && (await be.currentUser()).profile.shareAllowed === false, "card: a second paid session changes nothing and is refunded too", lateB);
  check((await be.confirmLink("card-return", "", false, { session: "cs_mock_nope" })).state === "card-failed", "card-return: an unknown session confirms nothing");

  // R3: a refund that fails is kept and retried.
  const usTok4 = await signUpKid("us-kid4@example.com", Y - 11, "US", "us-mum4@example.com");
  be.mockFailRefunds(true);
  const s4 = new URL((await be.confirmLink("consent-card", usTok4, false, { share: true })).url).searchParams.get("session");
  await be.mockPay(s4, true);
  const v4 = await be.confirmLink("card-return", "", false, { session: s4 });
  check(v4.state === "confirmed" && (await be.mockCardSession(s4)).refunded === false && (await be.pendingRefunds()).length === 1, "R3: a failed refund doesn't block the consent and is recorded", await be.pendingRefunds());
  const rr2 = await be.runRefundRetries();
  check(rr2.refunded === 0 && (await be.pendingRefunds())[0].attempts === 2 && rr2.alert.due === 0, "R3: retries while Stripe still refuses count the attempts (no alert before 3)", rr2);
  const rr3 = await be.runRefundRetries();
  const alerts = await mailsTo("owner-alerts@example.com");
  check(rr3.alert.alerted === 1 && alerts.length === 1 && /card check refund/.test(alerts[0].subject) && alerts[0].text.includes(s4), "F-R3: after 3 failed tries the owner gets an alert email naming the payment", { rr3, alerts: alerts.map(m => m.subject) });
  const rr4 = await be.runRefundRetries();
  check(rr4.alert.due === 0 && (await mailsTo("owner-alerts@example.com")).length === 1, "F-R3: at most one alert a day per refund", rr4);
  check((await be.runRefundRetries({ now: Date.now() + 86400000 + 1000 })).alert.alerted === 1 && (await mailsTo("owner-alerts@example.com")).length === 2, "F-R3: the alert comes again the next day while the refund is still owed");
  be.mockFailRefunds(false);
  const rr = await be.runRefundRetries();
  check(rr.refunded === 1 && (await be.mockCardSession(s4)).refunded === true && (await be.pendingRefunds()).length === 0, "R3: the next retry refunds it and clears the record", rr);

  // Email plus asked to share: refused on the "server" (R1).
  const frTok = await signUpKid("fr-kid@example.com", Y - 14, "FR", "fr-mum@example.com");
  const frPv = await be.confirmLink("consent", frTok, true);
  const frOk = await be.confirmLink("consent", frTok, false, { share: true });
  check(frPv.sharing === false && frOk.state === "confirmed" && (await be.currentUser()).profile.shareAllowed === false, "R1: an email-plus consent can't allow sharing, even when asked", { frPv: frPv.sharing, frOk });

  // The US kid 4's parent: reports, the student's switch, the manage page.
  await be.signInWithGoogle({ email: "us-kid4@example.com" });
  const day0 = Date.now();
  const days = {}; for (let i = -3; i <= 8; i++) days[new Date(day0 + i * 86400000).toISOString().slice(0, 10)] = { q: 5, c: 3, secs: 600, rw: [2, 1], math: [3, 2] };
  check((await be.saveProgress({ key: "_digest", value: { v: 1, days }, meta: {}, baseRev: 0 })).ok, "digest saved");
  await be.setParentContacts(["tutor4@example.com"]);
  const ap4 = (await mailsTo("us-mum4@example.com")).find(m => /Approve a tutor/.test(m.subject));
  check(ap4.links.some(l => /a=manage/.test(l.url)) || ap4.text.includes("a=manage"), "R2: the approval email has the parent's manage link");
  await be.confirmLink("approve", await sessionOf(ap4.links[0].url), false);
  await be.confirmLink("contact", await sessionOf((await mailsTo("tutor4@example.com"))[0].links[0].url), false);
  const reportOn = async (n) => { await be.runDailyReport({ force: true, now: new Date(day0 + n * 86400000) }); return (await be.outbox()).filter(m => /daily report/.test(m.subject) && m.at); };
  const countTo = async (to, n) => { const before = (await mailsTo(to)).filter(m => /daily report/.test(m.subject)).length; await be.runDailyReport({ force: true, now: new Date(day0 + n * 86400000) }); return (await mailsTo(to)).filter(m => /daily report/.test(m.subject)).length - before; };
  void reportOn;
  await be.setReportEnabled(false);
  const pOff = await countTo("us-mum4@example.com", 1), tOff = (await mailsTo("tutor4@example.com")).filter(m => /daily report/.test(m.subject)).length;
  check(pOff === 1 && tOff === 0, "bug 2: with the student's reports off, the consenting parent still gets theirs (the tutor doesn't)", { pOff, tOff });
  await be.setReportEnabled(true);
  const tBefore = (await mailsTo("tutor4@example.com")).filter(m => /daily report/.test(m.subject)).length;
  const pOn = await countTo("us-mum4@example.com", 2);
  const tOn = (await mailsTo("tutor4@example.com")).filter(m => /daily report/.test(m.subject)).length - tBefore;
  const pRep = (await mailsTo("us-mum4@example.com")).filter(m => /daily report/.test(m.subject))[0]; // the outbox is newest first
  check(pOn === 1 && tOn === 1 && /also goes to: tutor4@example\.com/.test(pRep.text) && pRep.links.some(l => /a=manage/.test(l.url)), "R4: the parent's report lists the tutor and links to Manage", pRep.text.slice(0, 400));
  const manageLink = tokenOf(pRep.links.find(l => /a=manage/.test(l.url)).url);
  // Decision (a): loading the page (check), even many times (a mail scanner, then the parent), uses nothing up.
  const mChecks = [];
  for (let i = 0; i < 3; i++) mChecks.push(await be.confirmLink("check", manageLink, true, { purpose: "manage" }));
  check(mChecks.every(r => r.ok === true && r.state === "ready" && Object.keys(r).sort().join() === "ok,state"), "decision (a): page load alone (check, 3 times) doesn't use a manage link up, and reveals nothing but its state", mChecks);
  const revCheckLink = tokenOf(pRep.links.find(l => /a=revoke/.test(l.url)).url);
  const rvChk = await be.confirmLink("check", revCheckLink, true, { purpose: "revoke" });
  check(rvChk.state === "ready" && (await be.confirmLink("check", revCheckLink, true, { purpose: "revoke" })).state === "ready" && !(await err(() => be.currentUser())),
    "decision (a): check of a withdraw link shows the preview, deletes nothing and uses nothing up", rvChk);
  check((await be.confirmLink("check", manageLink, true, { purpose: "revoke" })).state === "invalid" && (await be.confirmLink("check", manageLink, true, { purpose: "nonsense" })).state === "invalid",
    "check: a link only checks for the page it was made for");
  const manageTok = await opened(manageLink, "manage").then(r => r.session);
  check((await be.confirmLink("check", manageLink, true, { purpose: "manage" })).state === "used", "decision (a): only the button press (open) uses the manage link up; check then says used");
  check((await opened(manageLink, "manage")).state === "used" && (await be.confirmLink("manage", manageLink, true)).state === "invalid", "H1: a used manage link (from history) opens nothing");
  const mv = await be.confirmLink("manage", manageTok, true);
  check(mv.state === "ready" && mv.reports === true && mv.shareAllowed === true && mv.contacts.length === 1 && mv.contacts[0].email === "tutor4@example.com" && mv.contacts[0].status === "active", "R4: the manage page shows reports, sharing and who else gets reports", mv);
  check((await opened(tokenOf(ap4.links[1].url), "manage")).state === "invalid" && (await opened(tokenOf((await mailsTo("tutor4@example.com"))[0].links[0].url), "manage")).state === "invalid", "R4: other links (approval, the tutor's) don't open the parent's page");
  const mPrev = await be.confirmLink("manage", manageTok, true, { op: "reports-off" });
  check(mPrev.reports === true, "R4: a preview never changes anything");
  check((await be.confirmLink("manage", manageTok, false, { op: "reports-off" })).reports === false && await countTo("us-mum4@example.com", 3) === 0, "R2: the parent can stop their own reports");
  check((await be.confirmLink("manage", manageTok, false, { op: "reports-on" })).reports === true && await countTo("us-mum4@example.com", 4) === 1, "R2: ... and turn them back on");
  const tutorId = mv.contacts[0].id;
  const rm = await be.confirmLink("manage", manageTok, false, { op: "remove", contact: tutorId });
  check(rm.contacts.length === 0 && !(await be.currentUser()).contacts.some(c => c.email === "tutor4@example.com") && (await be.currentUser()).profile.shareAllowed === true, "R4: the parent removes an approved adult without deleting anything (sharing stays on)", rm);
  // R5-1: approving on the manage page also sends "You approved …" with a remove link.
  await be.setParentContacts(["tutor7@example.com"]);
  const t7 = (await be.confirmLink("manage", manageTok, true)).contacts.find(c => c.email === "tutor7@example.com");
  const ap7 = await be.confirmLink("manage", manageTok, false, { op: "approve", contact: t7.id });
  const ya7 = (await mailsTo("us-mum4@example.com")).filter(m => /^You approved tutor7@example\.com/.test(m.subject));
  check(ap7.contacts.find(c => c.email === "tutor7@example.com").status === "invited" && ya7.length === 1 && /a=remove/.test(ya7[0].links[0].url),
    "R5-1: approving on the manage page also emails the parent 'You approved' with a remove link", ya7.map(m => m.subject));
  const rm7 = await sessionOf(ya7[0].links[0].url);
  check((await be.confirmLink("remove", rm7, false)).state === "confirmed" && !(await be.confirmLink("manage", manageTok, true)).contacts.some(c => c.email === "tutor7@example.com"), "R5-1: ... and its remove link removes them");
  await be.setParentContacts(["tutor5@example.com"]);
  const ap5 = (await mailsTo("us-mum4@example.com")).find(m => /Approve a tutor/.test(m.subject) && m.text.includes("tutor5@example.com"));
  const ap5S = await sessionOf(ap5.links[0].url);
  const off = await be.confirmLink("manage", manageTok, false, { op: "sharing-off" });
  const me4 = await be.currentUser();
  check(off.shareAllowed === false && off.contacts.length === 0 && me4.profile.shareAllowed === false && me4.contacts.length === 1 && me4.contacts[0].kind === "parent", "R4: the parent turns sharing off: other adults (and requests) go, the account stays", off);
  check((await err(() => be.setParentContacts(["tutor6@example.com"]))) === "sharing-off" && (await be.confirmLink("approve", ap5S, false)).ok === false, "R4: after sharing is off, new requests are refused and an old approval link does nothing");
  check((await be.consentRecords()).some(r => r.method === "card" && r.shareAllowed && r.shareWithdrawnAt && !r.withdrawnAt), "R4: the consent record notes that sharing was withdrawn");
  // "Stop these emails" from a report, then back on (confirm.html offers it).
  const unsubLink = pRep.links.find(l => /a=unsubscribe/.test(l.url)).url;
  const unsubTok = await sessionOf(unsubLink);
  check(!!(await sessionOf(unsubLink)), "RFC 8058: an unsubscribe link stays reusable");
  check((await opened(tokenOf(unsubLink), "manage")).ok === false && (await be.confirmLink("revoke", unsubTok, true)).ok === false && (await be.confirmLink("manage", unsubTok, true)).ok === false, "an unsubscribe link and its page can't manage or withdraw");
  const un = await be.confirmLink("unsubscribe", unsubTok, false);
  check(un.state === "confirmed" && un.parent === true && await countTo("us-mum4@example.com", 5) === 0, "R2: the parent unsubscribes (the answer says it's the parent, so the page offers a way back)", un);
  check((await be.confirmLink("contact", unsubTok, false)).state === "confirmed" && await countTo("us-mum4@example.com", 6) === 1, "R2: ... and resumes with the same link");
  check((await be.confirmLink("manage", manageTok, true)).state === "ready", "R2: after unsubscribing, the parent's manage and withdraw link still works");
  // A parent who lost the emails gets the links again (R2, 7 days idle).
  const linkMails = async () => (await mailsTo("us-mum4@example.com")).filter(m => /Your links/.test(m.subject));
  check((await be.confirmLink("parent-access", "", false, { email: "US-Mum4@example.com " })).state === "sent", "R2: the get-my-links page accepts the address");
  const acc = await linkMails();
  const accM = acc.length && acc[0].links.find(l => /a=manage/.test(l.url));
  check(acc.length === 1 && acc[0].text.includes("us-kid4@example.com") && accM && tokenOf(accM.url) !== manageLink && (await opened(tokenOf(accM.url), "manage")).state === "ready", "R2/H1: the parent gets freshly minted manage and withdraw links by email, which work", acc.map(m => m.subject));
  const strangerBefore = (await be.outbox()).length;
  const stranger = await be.confirmLink("parent-access", "", false, { email: "nobody@example.com" });
  check(stranger.state === "sent" && (await be.outbox()).length === strangerBefore, "R2: an unknown address gets the same answer and no email (doesn't reveal who is a parent)");
  for (let i = 0; i < 4; i++) await be.confirmLink("parent-access", "", false, { email: "us-mum4@example.com" });
  check((await linkMails()).length === 3, "R2: at most 3 link emails per address a day");
  // R9 and bug 3 in the mock.
  check((await err(() => be.saveProgress({ key: "sat-prep-new-thing", value: 1, meta: {}, baseRev: 0 }))) === "invalid", "R9: the mock server refuses a key that isn't on the allowlist");
  const keys = Object.keys(S.STRATEGY);
  const par20 = await Promise.all(keys.map(k => be.saveProgress({ key: k, value: { k }, meta: {}, baseRev: 0 })));
  const rowsNow = (await be.loadProgress()).rows.map(r => r.key);
  check(par20.every(r => r.ok) && keys.every(k => rowsNow.includes(k)), "bug 3: parallel writes to the mock all land", { ok: par20.filter(r => r.ok).length, rows: rowsNow.length });
  const race = await Promise.all([1, 2].map(n => be.saveProgress({ key: "sat-prep-stats", value: { n }, meta: {}, baseRev: 1 })));
  check(race.filter(r => r.ok).length === 1, "bug 3: of two writes from the same rev, exactly one wins (like save_progress)", race);
  // E1.7: pattern keys, enrolments, entitlements and locale in the mock (as in 20261113000001_platform.sql).
  check((await be.saveProgress({ key: "xp.sat-r.seen", value: { reading: [] }, meta: {}, baseRev: 0 })).ok === true && (await be.saveProgress({ key: "xp.pf.enrol", value: {}, meta: {}, baseRev: 0 })).ok === true,
    "E1.7: the mock accepts xp keys of known banks and the xp.pf keys");
  check((await be.saveProgress({ key: "xp.neet.scores", value: {}, meta: {}, baseRev: 0 })).ok === true && (await be.saveProgress({ key: "xp.chem.mistakes", value: {}, meta: {}, baseRev: 0 })).ok === true &&
    (await err(() => be.saveProgress({ key: "xp.neet.mocks", value: {}, meta: {}, baseRev: 0 }))) === "invalid", "P2 F9: the mock syncs the other exams' keys (not their mocks)");
  check((await err(() => be.saveProgress({ key: "xp.cat-exam.profile", value: 1, meta: {}, baseRev: 0 }))) === "invalid" && (await err(() => be.saveProgress({ key: "xp.pf.schema", value: 1, meta: {}, baseRev: 0 }))) === "invalid" &&
    (await err(() => be.saveProgress({ key: "xp." + "a".repeat(300) + ".seen", value: 1, meta: {}, baseRev: 0 }))) === "invalid", "E1.7: the mock refuses unknown packs, device-only and oversized keys");
  await be.signInWithGoogle({ email: "enrol-adult@example.com" });
  await be.completeProfile({ birthYear: Y - 30, country: "GB", grade: 9 });
  const adultId = (await be.currentUser()).id;
  const imp = await be.loadEnrolments();
  check(imp.implied === true && imp.activePack === "sat" && imp.enrolments.length === 1 && imp.enrolments[0].pack === "sat" && imp.enrolments[0].implied === true && eq(await be.mockEnrolmentRows(adultId), {}),
    "E1.7: an account with no enrolments is in 'sat' implicitly, with nothing stored", imp);
  check(!("locale" in (await be.exportMyData()).profile) && !("activePack" in (await be.exportMyData()).profile), "E1.7: nothing new in the profile until something sets it (export unchanged)");
  check((await err(() => be.setEnrolment({ pack: "cat-exam" }))) === "invalid" && (await err(() => be.setEnrolment({ pack: "sat", variant: "Bad Variant" }))) === "invalid" &&
    (await err(() => be.setEnrolment({ pack: "sat", examDate: "1999-01-01" }))) === "invalid" && (await err(() => be.setEnrolment({ pack: "sat", target: -5 }))) === "invalid" &&
    (await err(() => be.setEnrolment({ pack: "sat", active: false, makeActive: true }))) === "invalid", "E1.7: setEnrolment refuses unknown packs and out-of-range values");
  const en = await be.setEnrolment({ pack: "sat", variant: "psat89", stage: "grade9", target: 1200.456, makeActive: true });
  check(en.implied === false && en.activePack === "sat" && en.enrolments.length === 1 && en.enrolments[0].variant === "psat89" && en.enrolments[0].target === 1200.46 && en.enrolments[0].implied === false,
    "E1.7: setEnrolment stores the enrolment and the active pack", en);
  check(eq(Object.keys(await be.mockEnrolmentRows(adultId)), ["sat"]), "E1.7: one row stored after enrolling");
  const off2 = await be.setEnrolment({ pack: "sat", active: false });
  check(off2.activePack === null && off2.enrolments[0].active === false, "E1.7: an enrolment set inactive stops being the active pack", off2);
  await be.setLocale("hi-IN");
  check((await err(() => be.setLocale("hindi"))) === "invalid", "E1.7: setLocale takes a language tag only");
  await be.mockGrantEntitlement({ userId: adultId, pack: "sat", plan: "family-plus" });
  check((await be.mockEntitlements(adultId)).length === 1 && (await err(() => be.mockGrantEntitlement({ userId: adultId, pack: "Bad Pack", plan: "x" }))) === "invalid", "E1.7 (P7: a pack-shaped id): entitlements (service role stand-in) refuse a malformed pack");
  await be.deleteMyAccount();
  check(eq(await be.mockEnrolmentRows(adultId), {}) && (await be.mockEntitlements(adultId)).length === 0, "E1.7: deleting the account deletes its enrolments and entitlements");
  await be.signInWithGoogle({ email: "enrol-kid@example.com" });
  await be.completeProfile({ birthYear: Y - 14, country: "IN", grade: 9 });
  const kidImp = await be.loadEnrolments();
  check(kidImp.implied === true && kidImp.activePack === "sat" && (await err(() => be.setEnrolment({ pack: "sat" }))) === "consent-required",
    "E1.7: while consent is pending the student is still in 'sat' implicitly, but can't enrol (nothing stored)", kidImp);
  }
  }

  process.exit(summary() ? 1 : 0);
})();
