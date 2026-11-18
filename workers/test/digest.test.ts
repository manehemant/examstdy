// The 07:00 digest: content, escaping, no approve links, the brand footer, skip when empty.
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderDigest, digestIsEmpty, type DigestData } from "../src/digest-render.js";
import { loadBrand, collectDigest, digest } from "../src/jobs/digest.js";
import { FixtureDb, type Batch } from "../src/db.js";
import { loadConfig } from "../src/config.js";
import { RunLog } from "../src/util.js";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const batch = (o: Partial<Batch> = {}): Batch => ({
  id: "b1", run_id: 1, priority_id: 1, created_at: "2026-11-20T20:30:00Z", kind: "chapter", bank: "phy", chapter: "phy.work-energy-power", pack_id: null, exam_request_id: null,
  branch: "content/2026-11-21-phy-work-energy-power", base_sha: "a".repeat(40), patch: "p", patch_sha256: "e".repeat(64), phase4c_commit: null, status: "pending_approval",
  summary: { items_added: 8, packs: ["jee-main", "neet"], excluded: [{ id: "phy:zzzzzzzzzz", reason: "blind solver: disagree" }], fix_rounds: 1 },
  samples: [
    { id: "phy:aaaaaaaaaa", qtype: "mcq-single", stem: "A <script>alert(1)</script> block of mass $2\\ \\text{kg}$", options: ["$1$ J", "$2$ J", "<b>3 J</b>", "4 J"], key: [2], explanation: "Work = F d & so on" },
    { id: "phy:bbbbbbbbbb", qtype: "mcq-single", stem: "Second", options: ["w", "x", "y", "z"], key: [0], explanation: "e2" },
    { id: "phy:cccccccccc", qtype: "mcq-single", stem: "Third sample, not in the email", options: ["w", "x", "y", "z"], key: [0], explanation: "e3" }],
  verdicts: { quality: { verdict: "PASS" }, copyright: { verdict: "clear" } }, solver_agreement: 0.875, cost_usd: 6.42, tokens: {}, log_url: null,
  decided_at: null, decision_note: null, display_name: null, note_used_at: null, publish_started_at: null, published_at: null, published_commit: null, fail_reason: null, ...o,
});
const data = (o: Partial<DigestData> = {}): DigestData => ({
  day: "2026-11-21", pending: [batch()], spendToday: 6.42, spendYesterday: 9.8, capUsd: 10,
  priorities: [{ id: 1, day: "2026-11-21", rank: 1, kind: "chapter", bank: "phy", chapter: "phy.work-energy-power", packs: ["neet"], exam_request_id: null, score: 0.71, parts: {}, rationale: "Empty & heavily weighted", status: "done" }],
  triaged: [{ name: "CUET <UG>", status: "building", reason: null }, { name: "Fake Exam", status: "rejected", reason: "No official syllabus found." }],
  runs: [], failed: [], approvalsUrl: "https://examstdy.com/admin.html#approvals", ...o,
});

test("renderDigest: pending batches with summary and 2 samples, spend against the cap, priorities, triage, the Approvals link", async () => {
  const brand = await loadBrand(null);
  const m = renderDigest(data(), brand);
  assert.equal(m.subject, `1 content batch to approve (${brand.name}, 2026-11-21)`);
  for (const s of ["phy.work-energy-power", "8 item(s) for jee-main, neet", "88% agree", "quality PASS", "copyright clear", "1 left out", "$6.42",
    "$6.42 so far today", "$9.80 yesterday", "cap of $10.00", "https://examstdy.com/admin.html#approvals", "Key: C (<b>3 J</b>)", "Empty & heavily weighted", "CUET <UG>: building", "Fake Exam: rejected (No official syllabus found.)"]) {
    assert.ok(m.text.includes(s), "text has " + s);
  }
  assert.ok(m.text.includes("phy:bbbbbbbbbb") && !m.text.includes("Third sample"), "two samples per batch");
  assert.ok(!m.html.includes("<script>") && m.html.includes("&lt;script&gt;") && m.html.includes("&lt;b&gt;3 J&lt;/b&gt;") && m.html.includes("CUET &lt;UG&gt;"), "everything escaped in HTML");
  assert.ok(!/approve\?|decide=|token=|[?&]batch=/i.test(m.html), "no approve links");
  assert.equal((m.html.match(/<a /g) || []).length, 2, "only the Approvals button and the trademarks page");
  assert.ok(m.html.includes(brand.trademarkLine.replace(/&/g, "&amp;")) && m.html.includes(brand.trademarksUrl), "the brand footer line and the trademarks page");
  assert.ok(m.text.endsWith(brand.trademarkEmailLines.join("\n")), "plain text ends with the trademark lines");
  assert.ok(!/<img|<style|track/i.test(m.html.replace(/trademark/gi, "")), "no images, style blocks or tracking");
});
test("renderDigest: nothing to approve; failed publishes listed", async () => {
  const brand = await loadBrand(null);
  const m = renderDigest(data({ pending: [], failed: [batch({ status: "failed", fail_reason: "checks: node tests/phase4c-unit-test.js failed" })] }), brand);
  assert.match(m.subject, /^Nothing to approve today/);
  assert.ok(m.text.includes("Publishing failed (nothing was pushed)") && m.text.includes("phase4c-unit-test"));
  assert.equal(digestIsEmpty(data({ pending: [], failed: [], triaged: [] })), true);
  assert.equal(digestIsEmpty(data({ pending: [] })), false, "triaged requests are news");
});

test("digest job: skipped when nothing is new (DIGEST_SEND_EMPTY off); sends through the mailer otherwise", async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "digest-"));
  const sent: { to: string; subject: string }[] = [];
  const mk = (db: FixtureDb, env: Record<string, string> = {}) => ({ cfg: loadConfig({ WORK_DIR: work, ...env }), db, claude: { run: async () => { throw new Error("no AI in digest"); } },
    log: new RunLog("digest", true), dryRun: false, now: () => new Date(), makeGit: () => { throw new Error("no git"); }, mail: { send: async (x: { to: string; subject: string }) => { sent.push(x); return { id: "re_1" }; } } });
  const db = new FixtureDb(null);
  const r1 = await digest(mk(db));
  assert.equal(r1.status, "skipped");
  assert.equal(sent.length, 0);
  const r2 = await digest(mk(db, { DIGEST_SEND_EMPTY: "1" }));
  assert.equal(r2.status, "ok");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "admin@examstdy.com");
  assert.match(sent[0].subject, /Nothing to approve/);
  db.data.content_batches.push(batch());
  const d = await collectDigest(mk(db));
  assert.equal(d.pending.length, 1);
  assert.equal(d.approvalsUrl, "https://examstdy.com/admin.html#approvals");
  await digest(mk(db));
  assert.match(sent[1].subject, /^1 content batch to approve/);
  assert.equal(db.data.agent_runs.filter(r => r.job === "digest").length, 3);
});

test("digest: the focus line, and each priority's focus weight", async () => {
  const brand = await loadBrand(null);
  const d = data({ focus: "Focus: UPSC and MPSC, then GRE; NEET and JEE Main small share; new exams on hold" });
  d.priorities[0].parts = { focus: 1 };
  const m = renderDigest(d, brand);
  assert.ok(m.text.includes("Focus: UPSC and MPSC, then GRE; NEET and JEE Main small share; new exams on hold.") && m.html.includes("data-focus") && m.text.includes("focus 1,"));
});
