// NEW_EXAMS off: real exams are checked but held as 'queued' (not building), never checked again, never built.
import { test } from "node:test";
import assert from "node:assert/strict";
import { prioritise } from "../src/jobs/prioritise.js";
import { build } from "../src/jobs/build.js";
import { FixtureDb } from "../src/db.js";
import { loadConfig, HOLD_REASON } from "../src/config.js";
import { MockClaude } from "../src/mock-claude.js";
import { RunLog, istDay } from "../src/util.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const work = fs.mkdtempSync(path.join(os.tmpdir(), "focus-"));
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
// A "clone": a copy of this checkout's packs, content and core (what prioritise reads).
const fakeGit = (dir: string) => ({ dir, git: async () => "", isAncestor: async () => false,
  clone: async () => { fs.rmSync(dir, { recursive: true, force: true }); for (const d of ["packs", "content", "core"]) fs.cpSync(path.join(REPO, d), path.join(dir, d), { recursive: true }); },
  fetch: async () => undefined, push: async () => { throw new Error("no push"); }, head: async () => "0".repeat(40), changedFiles: async () => [], status: async () => [] });
const deps = (db: FixtureDb, env: Record<string, string> = {}) => {
  const claude = new MockClaude();
  return { claude, d: { cfg: loadConfig({ MOCK_CLAUDE: "1", WORK_DIR: work, NIGHTLY_WAIT_MIN: "0", ...env }), db, claude, log: new RunLog("t", true), dryRun: true, now: () => new Date(), makeGit: fakeGit, mail: { send: async () => ({}) } } };
};
const req = (id: string, name: string) => ({ id, name, name_norm: name.toLowerCase(), status: "queued", requests: 5, pack_id: null, created_at: new Date().toISOString() });

test("NEW_EXAMS off: a real exam is held as queued with the hold reason; a fake one is rejected; held ones aren't checked again", async () => {
  const db = new FixtureDb(null);
  db.data.exam_build_requests.push(req("r1", "CUET UG"), req("r2", "Fake Exam XYZ"));
  const a = deps(db);
  await prioritise(a.d);
  const [r1, r2] = db.data.exam_build_requests as (typeof db.data.exam_build_requests[0] & { reason?: string })[];
  assert.equal(r1.status, "queued");
  assert.equal(r1.reason, HOLD_REASON);
  assert.equal(r2.status, "rejected");
  assert.equal(a.claude.calls.filter(c => c.label === "triage").length, 2);
  const b = deps(db);
  await prioritise(b.d);
  assert.equal(b.claude.calls.filter(c => c.label === "triage").length, 0, "held requests aren't re-checked every night");
  assert.ok(!db.data.content_priorities.some(p => p.kind === "new-exam"), "no new-exam priority");
});
test("NEW_EXAMS on: the held request is checked again and moves to building", async () => {
  const db = new FixtureDb(null);
  db.data.exam_build_requests.push({ ...req("r1", "CUET UG"), reason: HOLD_REASON } as never);
  await prioritise(deps(db, { NEW_EXAMS: "on" }).d);
  assert.equal(db.data.exam_build_requests[0].status, "building");
});
test("build never starts new-exam work while NEW_EXAMS is off", async () => {
  const db = new FixtureDb(null);
  db.data.exam_build_requests.push({ ...req("r1", "CUET UG"), status: "building" });
  db.data.content_priorities.push({ id: 1, day: istDay(), rank: 1, kind: "new-exam", bank: null, chapter: null, packs: [], exam_request_id: "r1", score: 1, parts: {}, rationale: "", status: "open" });
  const a = deps(db);
  const out = await build(a.d);
  assert.match(out.summary, /new exams are off/);
  assert.equal(a.claude.calls.length, 0);
  assert.equal(db.data.content_priorities[0].status, "skipped");
});
