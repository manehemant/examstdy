#!/usr/bin/env node
/*
 * Tester's Phase 4c round-2 retest: a progress row that disappears from the
 * server after a device synced it (the student deleted it through the API, the
 * policy progress_delete_own allows that; an operator removed it; or a lost
 * write). save_progress(baseRev = old rev) then returns { ok: false, row: null }.
 * Does the device upload the key again, or does it stay "pending" for ever
 * (sign-out then always stashes the account's progress on a shared computer)?
 *   node tests/p4c-r2-row-gone-test.js
 */
const path = require("path");
const { check, info, summary, noWebLocks } = require("./lib");
noWebLocks(); // simulated devices share this process (see lib.js)
const S = require(path.join(__dirname, "..", "sync.js"));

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
// Same semantics as save_progress() in supabase/migrations/20261012000001_schema.sql.
const rows = new Map(); let clock = Date.parse("2026-10-20T00:00:00Z");
const backend = {
  async loadProgress({ since } = {}) { return { rows: [...rows.entries()].filter(([, r]) => !since || Date.parse(r.updated_at) > Date.parse(since)).map(([key, r]) => ({ key, ...clone(r) })) }; },
  async saveProgress({ key, value, meta, baseRev }) {
    const cur = rows.get(key);
    if ((baseRev || 0) === 0 && cur) return { ok: false, row: { key, ...clone(cur) } };
    if ((baseRev || 0) !== 0 && (!cur || cur.rev !== baseRev)) return { ok: false, row: cur ? { key, ...clone(cur) } : null };
    clock += 1000;
    const row = { value: clone(value), meta: meta || {}, rev: (cur ? cur.rev : 0) + 1, updated_at: new Date(clock).toISOString() };
    rows.set(key, row);
    return { ok: true, row: { key, ...clone(row) } };
  },
};
(async () => {
  const storage = new MemStorage();
  storage.setItem("sat-prep-schema", String(S.SCHEMA_MIN));
  const engine = S.createEngine({ backend, userId: "u1", storage, stateStore: memState(), canSync: () => true, onApplied: () => {}, digest: null });
  const write = (k, v) => { const b = storage.getItem(k); storage.setItem(k, JSON.stringify(v)); engine.noteWrite(k, b, storage.getItem(k)); };
  for (const [key, v1, v2] of [["sat-prep-profile", { grade: 9 }, { grade: 9, onboarded: true }], ["sat-prep-stats", { v: 1, total: 3, correct: 2 }, { v: 1, total: 5, correct: 3 }]]) {
    write(key, v1);
    let r = await engine.syncNow();
    check(r.ok && rows.has(key), `[${key}] first sync uploads it`);
    rows.delete(key); // the row is gone on the server
    write(key, v2);
    r = await engine.syncNow();
    info(`[${key}] sync after the row vanished: ok=${r.ok} pushed=${JSON.stringify(r.pushed)} server=${JSON.stringify(rows.get(key) && rows.get(key).value)} pending=${engine.pending()}`);
    check(rows.has(key) && JSON.stringify(rows.get(key).value) === JSON.stringify(v2), `[${key}] the device's newer value is uploaded again`);
    check(engine.pending() === 0, `[${key}] nothing left pending after the sync`, engine.pending());
    r = await engine.syncNow();
    check(engine.pending() === 0, `[${key}] still nothing pending after another sync`, engine.pending());
  }
  process.exit(summary() ? 1 : 0);
})();
