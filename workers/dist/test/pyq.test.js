// PYQ Management's worker side (src/pyq.ts, src/pyq-db.ts, src/jobs/pyq.ts):
// the helpers on their own, then the "pyq" job end to end with the mock
// agents, a fixture database, an in-memory queue and Storage, a fake web and
// a fake DNS: discovery (web search inventory, public addresses only,
// availability checked and nothing stored, rights evidence passed on,
// missing years), extraction (documents fetched and stored once rights are
// approved, verbatim items, duplicates flagged, unreadable papers, the
// existing reviewers, a cumulative patch with its hash), and failures
// reported, never success.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { packBanks, checkInventory, fetchDoc, findDuplicates, fingerprint, flagItem, htmlToText, privateAddress, urlShapeOk, assertPublicUrl } from "../src/pyq.js";
import { allowedFor } from "../src/claude.js";
import { MemoryPyqStore } from "../src/pyq-db.js";
import { makeDeps } from "../src/cli.js";
import { pyq } from "../src/jobs/pyq.js";
import { emptyFixture } from "../src/db.js";
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const src = (o) => ({ year: 2026, paper: "Paper 1", kind: "url", url: null, storage_path: null, sha256: null, bytes: null, mime: null, status: "available", rights_status: "granted", added_by: "worker", ...o });
const PDF = Buffer.from("%PDF-1.4\n% mock paper\n" + "x".repeat(500));
// A fake web: url -> { status, type, body, location }.
const web = (pages) => (async (url) => {
    const p = pages[url];
    if (!p)
        return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } });
    return new Response(p.body === undefined ? null : (typeof p.body === "string" ? p.body : new Uint8Array(p.body)), { status: p.status || 200, headers: { "content-type": p.type || "application/pdf", ...(p.location ? { location: p.location } : {}) } });
});
// A fake DNS: hosts under .inside.example resolve to a private address; the rest to a public one.
const dnsFake = async (h) => h.endsWith(".inside.example") ? ["10.1.2.3"] : h.startsWith("v6.") ? ["::ffff:192.168.1.9"] : ["93.184.216.34"];
// ── Helpers ──
test("public web only: private, loopback, link-local, CGNAT and mapped addresses; URL shapes", async () => {
    for (const ip of ["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.20.1.1", "192.168.0.1", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "fc00::1", "fe80::1", "::ffff:10.0.0.1"])
        assert.ok(privateAddress(ip), ip);
    for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700::1111"])
        assert.ok(!privateAddress(ip), ip);
    assert.equal(urlShapeOk("https://papers.example.org/a.pdf"), null);
    assert.match(String(urlShapeOk("ftp://papers.example.org/a")), /http/);
    assert.match(String(urlShapeOk("http://127.0.0.1/x")), /private/);
    assert.match(String(urlShapeOk("http://localhost/x")), /internal/);
    assert.match(String(urlShapeOk("https://metadata.google.internal/x")), /internal/);
    assert.match(String(urlShapeOk("https://user:pw@papers.example.org/")), /credentials/);
    assert.match(String(urlShapeOk("https://papers.example.org:8080/")), /port/);
    await assertPublicUrl("https://papers.example.org/a.pdf", dnsFake);
    await assert.rejects(assertPublicUrl("https://files.inside.example/a.pdf", dnsFake), /private or internal/);
    await assert.rejects(assertPublicUrl("https://v6.example.org/a.pdf", dnsFake), /private or internal/);
});
test("discovery may fetch any public host; other steps keep their allowlist; the solver fetches nothing", () => {
    assert.deepEqual(allowedFor(["Read", "WebSearch", "WebFetch"], ["upsc.gov.in"], "pyq-discover", true), ["Read", "WebSearch", "WebFetch"]);
    assert.deepEqual(allowedFor(["Read", "WebFetch"], ["upsc.gov.in"], "copyright"), ["Read", "WebFetch(domain:upsc.gov.in)"]);
    assert.deepEqual(allowedFor(["Read", "WebFetch"], ["upsc.gov.in"], "solver", true), ["Read"]);
});
test("inventory: years outside the project, internal URLs, bad names, no source type and repeats are refused; evidence checked", () => {
    const { ok, evidence, rejected } = checkInventory({ papers: [
            { year: 2020, paper: "Paper 1", session: "Shift 2", url: "https://papers.example.org/2020/p1.pdf", source_type: "official", publisher: "Exam body" },
            { year: 2020, paper: "Paper 1", session: "Shift 2", url: "https://papers.example.org/2020/p1.pdf", source_type: "official" },
            { year: 2001, paper: "Paper 1", url: "https://papers.example.org/2001/p1.pdf", source_type: "official" },
            { year: 2021, paper: "Paper 1", url: "http://192.168.1.1/2021.pdf", source_type: "third_party" },
            { year: 2022, paper: "<b>x</b>", url: "https://papers.example.org/2022.pdf", source_type: "official" },
            { year: 2023, paper: "Paper 1", url: "https://mirror.example.com/2023.pdf", source_type: "third_party", publisher: "Mirror" },
            { year: 2024, paper: "Paper 1", url: "https://mirror.example.com/2024.pdf" },
        ], missing: [], evidence: [
            { url: "https://papers.example.org/terms", kind: "terms", assessment: "unclear", summary: "Terms page." },
            { url: "javascript:alert(1)", kind: "terms", assessment: "permits", summary: "x" },
            { url: "https://papers.example.org/c", kind: "nonsense", assessment: "permits", summary: "x" },
            { url: "https://papers.example.org/terms", kind: "terms", assessment: "unclear", summary: "again" },
        ] }, [2017, 2026]);
    assert.deepEqual(ok.map(p => p.year), [2020, 2023]);
    assert.equal(ok[0].session, "Shift 2");
    assert.equal(ok[1].source_type, "third_party");
    assert.deepEqual(rejected.map(r => r.reason), ["listed twice", "year outside the project", "a private or internal address", "bad paper name", "no source type",
        "evidence: not an http(s) URL", "evidence: bad evidence kind", "evidence: listed twice"]);
    assert.equal(evidence.length, 1);
});
test("fetchDoc: PDF with its SHA-256; every redirect checked for a public address; size, type and PDF magic checked", async () => {
    const d = await fetchDoc("https://papers.example.org/a", 10_000, web({ "https://papers.example.org/a": { status: 302, location: "https://cdn.example.net/b.pdf" }, "https://cdn.example.net/b.pdf": { body: PDF } }), dnsFake);
    assert.equal(d.sha256, sha(PDF));
    assert.equal(d.mime, "application/pdf");
    assert.equal(d.finalUrl, "https://cdn.example.net/b.pdf");
    await assert.rejects(fetchDoc("https://papers.example.org/a", 10_000, web({ "https://papers.example.org/a": { status: 302, location: "http://169.254.169.254/latest" } }), dnsFake), /private/);
    await assert.rejects(fetchDoc("https://papers.example.org/a", 10_000, web({ "https://papers.example.org/a": { status: 302, location: "https://x.inside.example/a.pdf" } }), dnsFake), /private or internal/);
    await assert.rejects(fetchDoc("https://papers.example.org/big", 100, web({ "https://papers.example.org/big": { body: PDF } }), dnsFake), /too large/);
    await assert.rejects(fetchDoc("https://papers.example.org/z", 10_000, web({ "https://papers.example.org/z": { body: "x", type: "application/zip" } }), dnsFake), /not a PDF/);
    await assert.rejects(fetchDoc("https://papers.example.org/f", 10_000, web({ "https://papers.example.org/f": { body: "not really a pdf" } }), dnsFake), /isn't one/);
    await assert.rejects(fetchDoc("https://papers.example.org/404", 10_000, web({}), dnsFake), /HTTP 404/);
});
test("duplicates: same stem and options (any order) across banks and within the batch; short stems never matched", () => {
    const q = (id, stem, options) => ({ id, content: { en: { stem, options } } });
    const existing = [q("gs:aaaaaaaaaa", "Which of the following rivers flows through the Deccan plateau region?", ["A", "B", "C", "D"])];
    const fresh = [q("gs:bbbbbbbbbb", "Which of the following  rivers flows through the DECCAN plateau region ?", ["D", "C", "B", "A"]),
        q("gs:cccccccccc", "A new question about the monsoon winds over the Arabian Sea.", ["1", "2", "3", "4"]),
        q("gs:dddddddddd", "A new question about the monsoon winds over the Arabian Sea.", ["4", "3", "2", "1"]),
        q("gs:eeeeeeeeee", "Short?", ["a", "b"])];
    assert.deepEqual(findDuplicates(existing, fresh), [{ id: "gs:bbbbbbbbbb", of: "gs:aaaaaaaaaa" }, { id: "gs:dddddddddd", of: "gs:cccccccccc" }]);
    assert.equal(fingerprint(fresh[3]), null);
});
test("flagItem: status flagged with a log entry; the text is untouched", () => {
    const it = { id: "x", content: { en: { stem: "S" } }, review: { status: "draft", log: [] } };
    flagItem(it, "duplicate of y", "pyq-worker", "2026-12-08T00:00:00Z");
    assert.equal(it.review.status, "flagged");
    assert.deepEqual(it.review.log[0], { from: "draft", to: "flagged", by: "pyq-worker", at: "2026-12-08T00:00:00Z", note: "duplicate of y" });
    assert.equal(it.content.en.stem, "S");
    const t = htmlToText("<p>Q1. A&amp;B</p><script>x()</script><br>Q2");
    assert.ok(t.startsWith("Q1. A&B") && t.endsWith("Q2") && !t.includes("x()") && !t.includes("<"), "HTML to text: tags and scripts gone, entities decoded: " + JSON.stringify(t));
});
test("packBanks: both pack.json shapes, from the real packs", () => {
    const pj = (id) => JSON.parse(fs.readFileSync(path.join(root, "packs", id, "pack.json"), "utf8"));
    assert.deepEqual(packBanks(pj("upsc-pre")), ["gs", "ca", "csat"]);
    assert.deepEqual(packBanks(pj("jee-main")), ["math-in", "phy", "chem"]);
    assert.deepEqual(packBanks({ syllabus: [{ bank: "../x" }, { bank: "ok" }] }), ["ok"]);
});
test("MemoryPyqStore: only the holder reports; a second report is a no-op; an extraction's hash must match", async () => {
    const claim = { run: { id: 7, stage: "extract", attempt: 1, project_id: "p" }, project: { id: "p", pack_id: "upsc-pre", name: "n", from_year: 2017, to_year: 2026 }, rights: null, years: [], sources: [] };
    const st = new MemoryPyqStore([claim]);
    await st.claim("h1");
    await assert.rejects(st.report(7, "h2", "succeeded", {}), /isn't held/);
    await assert.rejects(st.report(7, "h1", "succeeded", { extraction: { base_sha: "a", patch: "p", patch_sha256: "0".repeat(64), counts: {}, summary: {} } }), /does not match/);
    await assert.rejects(st.report(7, "h1", "failed", {}), /needs its error/);
    assert.equal((await st.report(7, "h1", "failed", { error: "x" })).duplicate, false);
    assert.equal((await st.report(7, "h1", "failed", { error: "x" })).duplicate, true);
});
// ── The job, end to end (mock agents) ──
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
let origin = "";
function originRepo() {
    if (origin)
        return origin;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "examstdy-pyq-"));
    origin = path.join(tmp, "origin.git");
    // The working tree as one commit (a temporary index: the real index and branch are untouched).
    const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, "index") };
    execFileSync("git", ["read-tree", "HEAD"], { cwd: root, env });
    execFileSync("git", ["add", "-A", "."], { cwd: root, env, maxBuffer: 64 << 20 });
    const tree = execFileSync("git", ["write-tree"], { cwd: root, env, encoding: "utf8" }).trim();
    const commit = execFileSync("git", ["commit-tree", tree, "-p", "HEAD", "-m", "pyq test snapshot"], { cwd: root, env: { ...env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.org", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.org" }, encoding: "utf8" }).trim();
    execFileSync("git", ["init", "-q", "--bare", origin]);
    execFileSync("git", ["push", "-q", origin, `${commit}:refs/heads/phase-4c`], { cwd: root });
    return origin;
}
// The mock agents read their MOCK_* switches from process.env: set them for one job, then restore.
async function withEnv(vars, fn) {
    const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
    Object.assign(process.env, vars);
    try {
        return await fn();
    }
    finally {
        for (const [k, v] of Object.entries(old)) {
            if (v === undefined)
                delete process.env[k];
            else
                process.env[k] = v;
        }
    }
}
function deps(store, fetchImpl, extra = {}) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "examstdy-pyq-run-"));
    const fixture = path.join(tmp, "db.json");
    fs.writeFileSync(fixture, JSON.stringify(emptyFixture()));
    const d = makeDeps("pyq", false, { ...process.env, MOCK_CLAUDE: "1", FIXTURE: fixture, REPO_URL: originRepo(), WORK_DIR: path.join(tmp, "work"), DAILY_BUDGET_USD: "40",
        MOCK_STEP_COST_USD: "0.10", GITHUB_TOKEN: "", GITHUB_READ_TOKEN: "", SUPABASE_URL: "", SUPABASE_SERVICE_ROLE_KEY: "", RESEND_API_KEY: "", ANTHROPIC_API_KEY: "", ...extra }, true);
    d.pyqStore = store;
    d.fetchImpl = fetchImpl;
    d.lookupImpl = dnsFake;
    return d;
}
const PROJECT = "0b7c1f6e-1d2a-4c3b-9e8f-1234567890ab";
const RIGHTS = { status: "granted", basis: "TEST FIXTURE: rights approved for this test only", approver: "admin", approved_on: "2026-12-08" };
const claimOf = (stage, sources, o = {}) => ({
    run: { id: stage === "discover" ? 11 : 12, stage, attempt: 1, project_id: PROJECT },
    project: { id: PROJECT, pack_id: "upsc-pre", name: "Test project", from_year: 2017, to_year: 2026 },
    rights: stage === "discover" ? null : RIGHTS,
    years: Array.from({ length: 10 }, (_, i) => ({ year: 2017 + i, availability: i === 0 ? "not_held" : "unknown" })), sources, previous_extraction: null, revision_note: null, ...o,
});
const calls = (d) => d.claude.calls;
test("pyq job: nothing queued is a skip, not a success", async () => {
    const out = await pyq(deps(new MemoryPyqStore([]), web({})));
    assert.equal(out.status, "skipped");
});
test("pyq job, discover: web inventory checked, availability fetched (nothing stored), evidence passed on, years available or missing", async () => {
    const store = new MemoryPyqStore([claimOf("discover", [])]);
    const inv = { papers: [
            { year: 2025, paper: "GS Paper I", url: "https://papers.example.org/2025/gs1.pdf", source_type: "official", publisher: "Exam body" },
            { year: 2025, paper: "GS Paper I", url: "https://mirror.example.com/2025-gs1.pdf", source_type: "third_party", publisher: "Mirror" },
            { year: 2024, paper: "GS Paper I", url: "https://papers.example.org/2024/gs1.pdf", source_type: "official" },
            { year: 2023, paper: "GS Paper I", url: "https://files.inside.example/2023.pdf", source_type: "third_party" },
        ], missing: [{ year: 2019, note: "not found on any site searched" }],
        evidence: [{ url: "https://papers.example.org/terms", kind: "terms", publisher: "Exam body", assessment: "unclear", summary: "Terms of use (fixture).", excerpt: "All rights reserved." }] };
    const d = deps(store, web({ "https://papers.example.org/2025/gs1.pdf": { body: PDF }, "https://mirror.example.com/2025-gs1.pdf": { body: PDF } }));
    const out = await withEnv({ MOCK_PYQ_INVENTORY: JSON.stringify(inv) }, () => pyq(d));
    assert.equal(out.status, "ok", out.summary);
    const r = store.reports[0];
    assert.equal(r.status, "succeeded");
    const got = r.result.sources;
    const ok = got.find(s => s.url === "https://papers.example.org/2025/gs1.pdf");
    assert.equal(ok.status, "available");
    assert.equal(ok.sha256, sha(PDF));
    assert.equal(ok.source_type, "official");
    assert.equal(ok.publisher, "Exam body");
    assert.equal(got.find(s => s.url.startsWith("https://mirror")).sha256, sha(PDF), "the same document on a mirror has the same hash (the database marks it duplicate)");
    assert.equal(store.objects.size, 0, "nothing is stored before the rights are approved");
    assert.ok(!("rights_status" in ok), "the job never sets a rights status");
    const nf = got.find(s => s.year === 2024);
    assert.equal(nf.status, "unavailable");
    assert.match(String(nf.note), /HTTP 404/);
    assert.ok(!got.some(s => s.year === 2023), "an internal address is never fetched or listed");
    assert.deepEqual(r.result.evidence.map(e => e.url), ["https://papers.example.org/terms"]);
    const ys = Object.fromEntries(r.result.years.map(y => [y.year, y.availability]));
    assert.equal(ys[2025], "available");
    assert.equal(ys[2024], "missing");
    assert.equal(ys[2019], "missing");
    assert.equal(ys[2017], undefined, "the admin's not-held year is left alone");
    assert.equal(r.result.years.find(y => y.year === 2019).note, "not found on any site searched");
    assert.equal(r.result.counts.refused, 1);
    assert.equal(r.result.counts.evidence, 1);
    const step = calls(d).find(c => c.label === "pyq-discover");
    assert.ok(/searching the web/.test(step.prompt) && /never grant rights/.test(step.prompt), "the discovery agent is told to search and never to grant rights");
});
test("pyq job, discover: a failed agent step is reported as a failure with its reason", async () => {
    const store = new MemoryPyqStore([claimOf("discover", [])]);
    const out = await withEnv({ MOCK_FAIL_STEP: "pyq-discover" }, () => pyq(deps(store, web({}))));
    assert.equal(out.status, "failed");
    assert.equal(store.reports[0].status, "failed");
    assert.match(String(store.reports[0].result.error), /discovery step failed/);
});
test("pyq job, extract: never without approved rights, or with no paper left", async () => {
    const s1 = new MemoryPyqStore([claimOf("extract", [src({ url: "https://papers.example.org/2025.txt" })], { rights: null })]);
    await pyq(deps(s1, web({})));
    assert.equal(s1.reports[0].status, "failed");
    assert.match(String(s1.reports[0].result.error), /rights for this exam aren't approved/);
    const s2 = new MemoryPyqStore([claimOf("extract", [src({ url: "https://papers.example.org/2025.txt", rights_status: "pending" }), src({ url: "https://papers.example.org/2024.txt", extracted_run_id: 3 })])]);
    await pyq(deps(s2, web({})));
    assert.equal(s2.reports[0].status, "failed");
    assert.match(String(s2.reports[0].result.error), /no available paper/);
});
test("pyq job, extract: fetched and stored, verbatim items, duplicates flagged, an unreadable paper, the reviewers, then a second run builds on the first", { timeout: 30 * 60 * 1000 }, async () => {
    const text = (y) => Buffer.from(`GS Paper I ${y} (fixture text)\n` + Array.from({ length: 20 }, (_, i) => `Q${i + 1}. A fixture question line for the mock extractor.`).join("\n"));
    const pages = { "https://papers.example.org/2025.txt": { type: "text/plain", body: text(2025) }, "https://papers.example.org/2024.txt": { type: "text/plain", body: "scan" },
        "https://papers.example.org/2023.txt": { type: "text/plain", body: text(2023) } };
    const sources = [src({ id: 21, year: 2025, url: "https://papers.example.org/2025.txt", mime: "text/plain", sha256: sha(text(2025)) }),
        src({ id: 22, year: 2024, url: "https://papers.example.org/2024.txt", mime: "text/plain" }),
        src({ id: 23, year: 2023, url: "https://papers.example.org/2023.txt", mime: "text/plain" })];
    const store = new MemoryPyqStore([claimOf("extract", sources)]);
    const d = deps(store, web(pages), { PYQ_MAX_PAPERS_PER_RUN: "2" });
    const out = await withEnv({ MOCK_PYQ_DUP: "1" }, () => pyq(d));
    const r = store.reports[0];
    assert.equal(r.status, "succeeded", JSON.stringify(r.result).slice(0, 800) + " " + out.summary);
    // Run 1 takes 2023 and 2024 (oldest first): 2024 has no text.
    const up = Object.fromEntries(r.result.sources.map(s => [s.id, s]));
    assert.equal(up[23].status, "downloaded");
    assert.ok(store.objects.has(String(up[23].storage_path)) && String(up[23].storage_path).startsWith(PROJECT + "/2023-paper-1-"), "stored under the project's folder");
    assert.equal(up[22].status, "unreadable");
    assert.deepEqual(r.result.extracted, [23]);
    const e = r.result.extraction;
    assert.equal(e.patch_sha256, sha(e.patch));
    const files = [...e.patch.matchAll(/^diff --git a\/(\S+)/gm)].map(m => m[1]);
    assert.ok(files.length && files.every(f => /^content\/(gs|ca|csat)\/(pyq-upsc-pre-2023\.jsonl|ids\.lock|STATUS\.md)$/.test(f) || f.startsWith("reports/content/")), "only this exam's pyq files, locks, status and reports: " + files.join(", "));
    assert.ok(e.counts.questions >= 2 && e.counts.duplicates >= 1 && e.counts.remaining_papers === 1, "questions, a duplicate, one paper left: " + JSON.stringify(e.counts));
    assert.ok(e.summary.flagged.some(f => /duplicate of/.test(f.reason)), "the duplicate is flagged, not dropped or rewritten");
    assert.ok(Array.isArray(e.samples) && e.samples.length >= 1, "samples for the Approvals tab");
    const steps = calls(d).map(c => c.label);
    assert.ok(["pyq-extract", "solver", "quality", "copyright"].every(l => steps.includes(l)), "the existing reviewers ran: " + steps.join(","));
    assert.ok(!steps.includes("author") && !steps.includes("fix"), "xp-content-author never runs on past papers");
    assert.ok(calls(d).find(c => c.label === "copyright").prompt.startsWith("PYQ mode"), "the copyright reviewer in PYQ mode");
    assert.ok(/"rights":\{"basis":"TEST FIXTURE: rights approved for this test only"/.test(e.patch), "each item carries the rights record");
    // Run 2: the remaining paper, on top of run 1's extraction; one cumulative commit.
    const after = sources.map(s => s.id === 23 ? { ...s, status: "downloaded", storage_path: up[23].storage_path, extracted_run_id: 12 } : s.id === 22 ? { ...s, status: "unreadable" } : s);
    const store2 = new MemoryPyqStore([{ ...claimOf("extract", after), run: { id: 13, stage: "extract", attempt: 1, project_id: PROJECT },
            previous_extraction: { id: 1, base_sha: e.base_sha, patch: e.patch, patch_sha256: e.patch_sha256, counts: e.counts } }]);
    store2.objects = store.objects;
    const d2 = deps(store2, web(pages));
    await pyq(d2);
    const r2 = store2.reports[0];
    assert.equal(r2.status, "succeeded", JSON.stringify(r2.result).slice(0, 800));
    const e2 = r2.result.extraction;
    assert.deepEqual(r2.result.extracted, [21]);
    assert.ok(/pyq-upsc-pre-2023\.jsonl/.test(e2.patch) && /pyq-upsc-pre-2025\.jsonl/.test(e2.patch) && (e2.patch.match(/^From [0-9a-f]{40} /gm) || []).length === 1, "one commit with both runs' papers");
    assert.ok(e2.counts.questions > e.counts.questions && e2.counts.remaining_papers === 0 && e2.counts.papers === 2, "cumulative counts: " + JSON.stringify(e2.counts));
    assert.equal(e2.base_sha, e.base_sha);
});
test("digest: PYQ projects waiting for the admin make the email worth sending and get their own section", async () => {
    const { renderDigest, digestIsEmpty } = await import("../src/digest-render.js");
    const base = { day: "2026-12-08", pending: [], spendToday: 0, spendYesterday: 0, capUsd: 10, priorities: [], triaged: [], runs: [], failed: [], approvalsUrl: "https://examstdy.com/admin.html#approvals" };
    assert.equal(digestIsEmpty({ ...base, pyq: { rights: 0, review: 0, content_agent: 0, pricing: 0, ready_for_revenue: 0, failed: 0, projects: [], url: "u" } }), true);
    assert.equal(digestIsEmpty({ ...base, pyq: { rights: 1, review: 0, pricing: 0, ready_for_revenue: 0, failed: 0, projects: [], url: "u" } }), false, "rights waiting for a decision count");
    const d = { ...base, pyq: { rights: 1, review: 1, content_agent: 1, pricing: 1, ready_for_revenue: 0, failed: 0, projects: [{ name: "JEE Main <b>PYQ</b>", status: "pricing_pending" }, { name: "UPSC PYQ", status: "content_review" },
                { name: "NEET PYQ", status: "ready_for_processing", waiting_for: "rights" }, { name: "MPSC PYQ", status: "content_approved" }], url: "https://examstdy.com/admin.html#pyq" } };
    assert.equal(digestIsEmpty(d), false);
    const m = renderDigest(d, { name: "ExamStdy", mark: "E", trademarkLine: "t", trademarkEmailLines: ["t"], trademarksUrl: "https://examstdy.com/trademarks/" });
    assert.match(m.text, /PYQ Management, waiting for you:\n\* JEE Main <b>PYQ<\/b>: needs a price\n\* UPSC PYQ: content review \(Approvals\)\n\* NEET PYQ: rights evidence to review \(approve or reject\)\n\* MPSC PYQ: assign the Content Agent/);
    assert.ok(m.html.includes("JEE Main &lt;b&gt;PYQ&lt;/b&gt;: needs a price") && m.html.includes("admin.html#pyq"), "escaped in the HTML, with the link");
});
