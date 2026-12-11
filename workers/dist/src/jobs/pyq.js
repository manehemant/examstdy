/*
 * Job "pyq" (every 30 minutes; docs/architecture/PYQ_Management.md). Claims
 * the oldest queued PYQ run (pyq_run_claim: the database refuses an extract
 * run whose exam's rights aren't approved) and works its stage, then reports
 * it (pyq_run_report). A run that fails reports its error: nothing is ever
 * reported as done that wasn't.
 *
 *   discover  xp-pyq-source-discovery (the AI Source Discovery Agent) searches
 *             the web, official and other public sites, for each year's papers
 *             and returns an inventory (year, paper, session, document URL,
 *             official or third party, publisher; the years it couldn't find)
 *             and the rights evidence it found (terms, licences, permissions,
 *             copyright notices, with its reading of each). It never grants
 *             rights: the admin decides. The harness checks the inventory and
 *             fetches each document itself (public addresses only, redirects
 *             checked, a size cap, PDF, HTML or text, SHA-256) to record it as
 *             available or inaccessible; nothing is stored before the rights
 *             are approved. The database marks the same document found twice
 *             as a duplicate.
 *   extract   for available papers not yet extracted (at most
 *             PYQ_MAX_PAPERS_PER_RUN), on top of the project's current
 *             extraction (its patch comes with the claim): the harness
 *             fetches and stores each document in the private bucket, turns it
 *             into text (pdftotext) and xp-pyq-extractor copies its questions
 *             verbatim into content/<bank>/pyq-<pack>-<year>.jsonl with full
 *             provenance and the rights record, using IDs the harness minted.
 *             Then the harness validates, finds duplicates (every bank,
 *             earlier imports, the batch), and the existing reviewers check
 *             the items: xp-item-solver (blind), xp-fact-checker (factual
 *             banks), xp-quality-reviewer, xp-copyright-reviewer (its PYQ mode:
 *             provenance and rights, not originality). Nothing is rewritten: an
 *             item that fails is set to review status flagged with the
 *             reasons; the rest are promoted to reviewed. The cumulative result
 *             is one local commit, reported as the project's extraction (a
 *             patch and its SHA-256). When no paper is left, the database
 *             submits it to Approvals as a 'pyq' content batch. Never pushed,
 *             never approved.
 *   xp-content-author is never used here: it must not reproduce past papers.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { withRun, agentStep, block, check, BudgetStop } from "./common.js";
import { RestPyqStore } from "../pyq-db.js";
import { DISCOVER_SCHEMA, packBanks, checkInventory, fetchDoc, findDuplicates, flagItem, htmlToText, slugPaper } from "../pyq.js";
import { bankItems, blindCopy, compareAnswer, FACTUAL_BANKS, readItems, sampleOf } from "../content.js";
import { readAgentFile, safeTools } from "../claude.js";
import { applyDiff, collectDiff, grantWrite, makeScratch, privateDir, scratchList } from "../isolation.js";
import { modesOk } from "../pack-schema.js";
import { guardApprovals, SOLVER_SCHEMA, QUALITY_SCHEMA, FACT_SCHEMA, reportRules } from "../pipeline.js";
import { sha256 } from "../db.js";
import { istDay, slug, tail, writeFile } from "../util.js";
const DISCOVERER = "xp-pyq-source-discovery";
const EXTRACTOR = "xp-pyq-extractor";
const ITEMS = { type: "array", items: { type: "string" } };
export const EXTRACT_SCHEMA = {
    type: "object", additionalProperties: false, required: ["item_ids"],
    properties: { item_ids: ITEMS, skipped: { type: "array", items: { type: "object", additionalProperties: false, required: ["number", "reason"], properties: { number: { type: "string", maxLength: 20 }, reason: { type: "string", maxLength: 300 } } } },
        notes: { type: "string", maxLength: 3000 } },
};
// The copyright reviewer's PYQ mode: provenance and rights, never originality.
export const PYQ_COPYRIGHT_SCHEMA = {
    type: "object", additionalProperties: false, required: ["items"],
    properties: { report: { type: "string" }, items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "result"], properties: {
                    id: { type: "string" }, result: { type: "string", enum: ["ok", "unclear", "problem"] }, note: { type: "string", maxLength: 600 }
                } } } },
};
const pyqFileRules = (bank, pack) => ({ roots: [`content/${bank}/`], exts: [".jsonl"], maxFileBytes: 8 << 20, maxTotalBytes: 32 << 20, maxFiles: 40,
    only: new RegExp(`^content/${bank}/pyq-${pack.replace(/[^a-z0-9-]/g, "")}-[0-9]{4}\\.jsonl$`) });
const commitOk = (rel, banks, pack) => banks.some(b => new RegExp(`^content/${b}/(pyq-${pack}-[0-9]{4}\\.jsonl|ids\\.lock|STATUS\\.md)$`).test(rel)) ||
    (/^reports\/content\/[a-z0-9][a-z0-9._/-]*\.(md|jsonl|json)$/.test(rel) && !rel.split("/").some(s => s === ".." || s.startsWith(".")));
const extOf = (mime) => mime === "application/pdf" ? "pdf" : mime === "text/html" ? "html" : "txt";
export async function pyq(deps) {
    return withRun("pyq", deps, async (ctx) => {
        const { cfg, log } = ctx;
        if (!cfg.mockClaude && cfg.isolation !== "uid" && !cfg.allowUnisolated)
            throw new Error("refusing to run agents without uid isolation (AGENT_ISOLATION=uid; ALLOW_UNISOLATED=1 for development only)");
        if (ctx.dryRun)
            return { status: "skipped", summary: "Dry run: would claim the oldest queued PYQ run (claiming is a write)." };
        const store = deps.pyqStore || (() => {
            if (!cfg.supabaseUrl || !cfg.supabaseKey)
                throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for the pyq job");
            return new RestPyqStore(cfg.supabaseUrl, cfg.supabaseKey);
        })();
        const get = (url) => fetchDoc(url, cfg.pyqMaxDocBytes, deps.fetchImpl, deps.lookupImpl);
        const holder = `pyq-${ctx.runId}-${process.pid}`;
        const claim = await store.claim(holder, cfg.pyqLeaseSec, ctx.runId);
        if (!claim)
            return { status: "skipped", summary: "No queued PYQ run." };
        const label = `${claim.project.name} (${claim.project.pack_id}), ${claim.run.stage} run ${claim.run.id}, attempt ${claim.run.attempt}`;
        log.info("claimed " + label);
        try {
            const result = claim.run.stage === "discover" ? await discover(ctx, claim) : await extract(ctx, claim, store);
            await store.report(claim.run.id, holder, "succeeded", result);
            return { status: "ok", summary: `PYQ ${label}: succeeded. ` + JSON.stringify(result.counts || {}), data: { run: claim.run.id, counts: result.counts } };
        }
        catch (e) {
            const msg = String(e.message || e).slice(0, 3500);
            // The failure is reported with its reason; the admin can retry.
            await store.report(claim.run.id, holder, "failed", { error: (e instanceof BudgetStop ? "stopped by the daily AI cap: " : "") + msg }).catch(err => log.error("couldn't report the failure: " + err.message));
            if (e instanceof BudgetStop)
                throw e;
            return { status: "failed", summary: `PYQ ${label}: failed: ${msg.slice(0, 1000)}` };
        }
        // ── discover ──
        async function discover(c, cl) {
            const work = runDir(c, cl);
            const clone = await cloneRepo(c, work);
            const scratch = path.join(work, "scratch");
            makeScratch(clone, scratch, isoOf(c), scratchList({ banks: [], packs: [cl.project.pack_id] }, clone));
            const known = cl.sources.map(s => ({ year: s.year, paper: s.paper, session: s.session || undefined, url: s.url, status: s.status }));
            const r = await agentStep(c, {
                label: "pyq-discover", agent: DISCOVERER, cwd: scratch, repoDir: clone, tools: safeTools(readAgentFile(clone, DISCOVERER).tools).filter(t => t !== "Write" && t !== "Edit"),
                outputSchema: DISCOVER_SCHEMA, webfetchAnyHost: true,
                prompt: `Find the question papers of the exam below for each year from ${cl.project.from_year} to ${cl.project.to_year} by searching the web, as your definition ` +
                    `says: official exam-body sites first, then other public sites (mark each paper official or third_party, with its publisher). For each paper give its year, its ` +
                    `name as the source gives it, the session or shift if any, and the direct URL of the document (PDF preferred). List each year you couldn't find as missing with ` +
                    `a short note. Collect the rights evidence of the sites the papers are on (terms of use, copyright notices, licences, permissions): its URL, kind, your reading ` +
                    `(permits, restricts or unclear) and a short verbatim excerpt. You never grant rights; if unsure, say unclear. Never guess a URL you didn't see. The exam's own ` +
                    `details are in packs/${cl.project.pack_id}/pack.json. Return { papers, missing, evidence, notes }.\n` +
                    block("PROJECT", { exam: cl.project.pack_id, name: cl.project.name, years: [cl.project.from_year, cl.project.to_year], already_known: known }),
            });
            if (!r.ok)
                throw new Error("the discovery step failed: " + r.errors.join("; ").slice(0, 500));
            const inv = (r.structured || { papers: [], missing: [], evidence: [] });
            const { ok, evidence, rejected } = checkInventory(inv, [cl.project.from_year, cl.project.to_year]);
            for (const x of rejected)
                c.log.warn(`inventory: refused ${x.url}: ${x.reason}`);
            const sources = [];
            let refusedHosts = 0;
            for (const p of ok) {
                const base = { year: p.year, paper: p.paper, session: p.session || null, url: p.url, source_type: p.source_type, publisher: p.publisher || null };
                try {
                    // Availability only: the document is read to check it and hash it, never stored before the rights are approved.
                    const d = await get(p.url);
                    sources.push({ ...base, sha256: d.sha256, bytes: d.bytes, mime: d.mime, status: "available", note: p.note || null });
                    c.log.info(`available ${p.year} ${p.paper}: ${d.bytes} bytes, ${d.sha256.slice(0, 12)}`);
                }
                catch (e) {
                    // A host that resolves inside (private or internal addresses) is refused, not listed.
                    if (/^refused:/.test(e.message)) {
                        refusedHosts++;
                        c.log.warn(`inventory: refused ${p.url}: ${e.message}`);
                        continue;
                    }
                    sources.push({ ...base, status: "unavailable", note: ("couldn't fetch: " + e.message).slice(0, 900) });
                    c.log.warn(`couldn't fetch ${p.url}: ${e.message}`);
                }
            }
            const have = new Set(sources.filter(s => s.status === "available").map(s => s.year).concat(cl.sources.filter(s => s.status === "available" || s.status === "downloaded").map(s => s.year)));
            const notes = new Map((inv.missing || []).filter(m => Number.isInteger(m.year)).map(m => [m.year, m.note || ""]));
            const years = [];
            for (let y = cl.project.from_year; y <= cl.project.to_year; y++) {
                if (cl.years.some(x => x.year === y && x.availability === "not_held"))
                    continue; // the admin's call stands
                years.push(have.has(y) ? { year: y, availability: "available" } : { year: y, availability: "missing", note: (notes.get(y) || (sources.some(s => s.year === y) ? "found but couldn't be fetched" : "not found on the sites searched")).slice(0, 500) });
            }
            const counts = { found: ok.length, available: sources.filter(s => s.status === "available").length, unavailable: sources.filter(s => s.status === "unavailable").length,
                refused: rejected.length + refusedHosts, evidence: evidence.length, missing_years_found: years.filter(y => y.availability === "missing").length };
            return { years, sources, evidence, counts };
        }
        // ── extract ──
        async function extract(c, cl, st) {
            const iso = isoOf(c);
            const pack = cl.project.pack_id;
            if (!cl.rights || cl.rights.status !== "granted")
                throw new Error("the rights for this exam aren't approved");
            const docs = cl.sources.filter(s => (s.status === "available" || s.status === "downloaded") && !s.extracted_run_id && s.rights_status === "granted")
                .sort((a, b) => a.year - b.year || a.paper.localeCompare(b.paper));
            if (!docs.length)
                throw new Error("no available paper with approved rights is left to extract (run discovery first)");
            const take = docs.slice(0, cfg.pyqMaxPapersPerRun);
            const prev = cl.previous_extraction || null;
            if (prev && sha256(prev.patch) !== prev.patch_sha256)
                throw new Error("the current extraction's patch doesn't match its SHA-256");
            const work = runDir(c, cl);
            const clone = await cloneRepo(c, work);
            const packJson = JSON.parse(fs.readFileSync(path.join(clone, "packs", pack, "pack.json"), "utf8"));
            const banks = packBanks(packJson);
            if (!banks.length)
                throw new Error(`packs/${pack}/pack.json lists no banks`);
            const git = c.makeGit(clone);
            const base = await git.head();
            const before0 = new Map();
            for (const b of banks)
                for (const { item } of bankItems(clone, b))
                    before0.set(item.id, JSON.stringify(item));
            // Build on the current extraction (earlier runs of this project).
            if (prev) {
                const pf = path.join(work, "previous.patch");
                fs.writeFileSync(pf, prev.patch);
                try {
                    await git.git(["am", "-3", "--keep-cr", pf]);
                }
                catch (e) {
                    await git.git(["am", "--abort"], { allowFail: true });
                    throw new Error("couldn't apply the current extraction on the latest content (the PYQ files changed meanwhile): " + e.message.slice(0, 300));
                }
            }
            const scratch = path.join(work, "scratch");
            makeScratch(clone, scratch, iso, scratchList({ banks, packs: [pack] }, clone));
            for (const b of banks)
                grantWrite(scratch, `content/${b}`, iso);
            grantWrite(scratch, "reports/content", iso);
            const srcDir = path.join(scratch, "pyq-src");
            fs.mkdirSync(srcDir, { recursive: true });
            const before = new Map();
            for (const b of banks)
                for (const { item } of bankItems(clone, b))
                    before.set(item.id, JSON.stringify(item));
            const existing = [];
            for (const b of fs.readdirSync(path.join(clone, "content")).filter(x => !x.startsWith("_") && fs.statSync(path.join(clone, "content", x)).isDirectory()))
                existing.push(...bankItems(clone, b).map(x => x.item));
            // IDs per bank, minted by the harness (the agent has no shell).
            const pool = {};
            for (const b of banks) {
                const m = await check(c, clone, ["tools/validate-content.js", b, "--mint", String(cfg.pyqIdsPerPaper * take.length)]);
                pool[b] = (m.out.match(new RegExp(`\\b${b}:[0-9a-z]{10}\\b`, "g")) || []);
                if (!m.ok || !pool[b].length)
                    throw new Error(`couldn't mint item IDs for ${b}: ` + tail(m.out, 300));
            }
            const skipped = [];
            const updates = [];
            const extracted = [];
            for (const d of take) {
                // The document: stored already, or fetched now and stored (the rights are approved).
                let raw, mime = String(d.mime || ""), sha = d.sha256 || "", obj = d.storage_path || "";
                try {
                    if (d.status === "downloaded" && d.storage_path) {
                        raw = await st.download(String(d.storage_path));
                        if (d.sha256 && sha256Buf(raw) !== d.sha256)
                            throw new Error(`stored document ${d.storage_path} doesn't match its SHA-256`);
                    }
                    else {
                        const f = await get(String(d.url));
                        raw = f.buf;
                        mime = f.mime;
                        sha = f.sha256;
                        obj = `${cl.project.id}/${d.year}-${slugPaper(d.paper)}-${f.sha256.slice(0, 12)}.${extOf(f.mime)}`;
                        await st.upload(obj, f.buf, f.mime);
                        updates.push({ id: d.id, status: "downloaded", storage_path: obj, sha256: f.sha256, bytes: f.bytes, mime: f.mime,
                            note: d.sha256 && d.sha256 !== f.sha256 ? "the document changed since discovery (new SHA-256)" : null });
                    }
                }
                catch (e) {
                    updates.push({ id: d.id, status: "unavailable", note: ("couldn't fetch at extraction: " + e.message).slice(0, 900) });
                    c.log.warn(`couldn't get ${d.url}: ${e.message}`);
                    continue;
                }
                const text = toText(raw, mime, cfg.pdftotext, work).slice(0, 2_000_000);
                if (text.trim().length < 200) {
                    updates.push({ id: d.id, status: "unreadable", note: "no extractable text (a scanned paper needs OCR first)" });
                    continue;
                }
                const docRel = `pyq-src/${d.year}-${slugPaper(d.paper)}${d.session ? "-" + slugPaper(d.session) : ""}.txt`;
                fs.writeFileSync(path.join(scratch, docRel), text);
                if (iso.mode === "uid")
                    execFileSync("chown", ["-R", `${iso.agentUser}:${iso.agentUser}`, srcDir]);
                const files = Object.fromEntries(banks.map(b => [b, `content/${b}/pyq-${pack}-${d.year}.jsonl`]));
                const r = await agentStep(c, {
                    label: "pyq-extract", agent: EXTRACTOR, cwd: scratch, repoDir: clone, tools: safeTools(readAgentFile(clone, EXTRACTOR).tools).filter(t => t !== "WebFetch" && t !== "WebSearch"), outputSchema: EXTRACT_SCHEMA,
                    prompt: `Copy every question of the paper in ${docRel} verbatim into the item files below (append; one file per bank, the bank whose syllabus ` +
                        `the question belongs to), in the PYQ schema of content/PYQ.md and content/SCHEMA.md: origin "pyq", fixedOrder true, the official key, provenance.pyq ` +
                        `with exam, year, paper, question_number, source_url and key_source, provenance.pyq.rights as given below, review.status "draft", classification by the ` +
                        `bank's syllabus.json (subject and topic). Never reword, correct or complete a question: if it is unreadable, incomplete or has no key, skip it and list it ` +
                        `in skipped with the reason. A question the exam dropped is retired with that reason. Use only these minted IDs. Return { item_ids, skipped, notes }.\n` +
                        block("TASK", { exam: pack, year: d.year, paper: d.paper, session: d.session || null, document: docRel, source_url: d.url, source_sha256: sha, files,
                            ids: Object.fromEntries(banks.map(b => [b, pool[b].slice(0, cfg.pyqIdsPerPaper)])),
                            rights: { basis: cl.rights.basis, record: `pyq_exam_rights ${pack} ${cl.rights.approved_on}`, source_sha256: sha },
                            reviewer_note: cl.revision_note || null }),
                });
                if (!r.ok)
                    throw new Error(`the extraction step failed on ${d.year} ${d.paper}: ` + r.errors.join("; ").slice(0, 400));
                const out = (r.structured || {});
                for (const s of out.skipped || [])
                    skipped.push({ doc: docRel, number: String(s.number), reason: String(s.reason).slice(0, 300) });
                const used = new Set(out.item_ids || []);
                for (const b of banks)
                    pool[b] = pool[b].filter(id => !used.has(id));
                extracted.push(Number(d.id));
            }
            // Harvest only the pyq files of this exam, lock the IDs, validate.
            for (const b of banks)
                applyDiff(scratch, clone, collectDiff(scratch, clone, pyqFileRules(b, pack)));
            applyDiff(scratch, clone, collectDiff(scratch, clone, reportRules()));
            const errs = new Map();
            for (const b of banks) {
                await check(c, clone, ["tools/validate-content.js", b, "--update-lock", "--quiet"]);
                const v = await check(c, clone, ["tools/validate-content.js", b, "--strict", "--json"]);
                try {
                    // The JSON report only (a non-zero exit appends the runner's own message after it).
                    for (const rep of JSON.parse(v.out.slice(v.out.indexOf("["), v.out.lastIndexOf("\n]") + 2)))
                        for (const i of rep.issues)
                            if (i.level === "error")
                                errs.set(i.id || "(bank:" + b + ")", ((errs.get(i.id || "(bank:" + b + ")") || "") + ` [${i.code}] ${i.msg}`).trim().slice(0, 400));
                }
                catch {
                    if (!v.ok)
                        errs.set("(bank:" + b + ")", tail(v.out, 300));
                }
            }
            const fresh = [];
            for (const b of banks)
                for (const x of bankItems(clone, b))
                    if (before.get(x.item.id) !== JSON.stringify(x.item))
                        fresh.push({ bank: b, item: x.item, file: x.file });
            if (!fresh.length && !prev) {
                const why = updates.filter(u => u.status !== "downloaded").map(u => u.note).concat(skipped.slice(0, 3).map(s => s.reason)).filter(Boolean).slice(0, 4);
                throw new Error("the extractor wrote no items" + (why.length ? ": " + why.join("; ") : ""));
            }
            const bankLevel = [...errs.keys()].filter(k => k.startsWith("(bank"));
            if (bankLevel.length)
                throw new Error("validate --strict fails for the bank: " + bankLevel.map(k => errs.get(k)).join("; ").slice(0, 800));
            const reasons = new Map();
            const why = (id, r) => reasons.set(id, [...(reasons.get(id) || []), r]);
            for (const f of fresh) {
                const e = errs.get(f.item.id);
                if (e)
                    why(f.item.id, "validator:" + e);
            }
            // Duplicates: against every bank's earlier items (earlier runs included) and within this run.
            const dups = findDuplicates(existing.filter(it => !fresh.some(f => f.item.id === it.id)), fresh.map(f => f.item));
            for (const dp of dups)
                why(dp.id, "duplicate of " + dp.of);
            // The existing reviewers (no fix rounds: the text is the exam's own).
            const ids = fresh.map(f => f.item.id).filter(id => !reasons.has(id) || !String(reasons.get(id)).startsWith("validator"));
            const day = istDay(c.now());
            const verdicts = {};
            if (ids.length)
                await review(c, clone, scratch, fresh.filter(f => ids.includes(f.item.id)), pack, banks, day, why, verdicts);
            // Flag what failed (never rewritten), promote the rest.
            const at = c.now().toISOString();
            const files = new Set(fresh.map(f => f.file));
            for (const file of files) {
                const items = readItems(file);
                let touched = false;
                for (const it of items)
                    if (reasons.has(it.id)) {
                        flagItem(it, reasons.get(it.id).join("; "), "pyq-worker", at);
                        touched = true;
                    }
                if (touched)
                    fs.writeFileSync(file, items.map(i => JSON.stringify(i)).join("\n") + "\n");
            }
            const pass = fresh.map(f => f.item.id).filter(id => !reasons.has(id));
            if (pass.length) {
                const p = await check(c, clone, ["tools/review.js", "promote", ...pass, "--to", "reviewed", "--by", "xp-publisher", "--note", `pyq extraction run ${cl.run.id}: validator, duplicates, solver, quality, copyright (PYQ mode)`]);
                for (const m of p.out.matchAll(/^REFUSED ([a-z0-9-]+:[0-9a-z]{10}): (.*)$/gm))
                    why(m[1], "promote refused: " + m[2].slice(0, 250));
            }
            const approved = guardApprovals(clone, c);
            if (approved.length)
                throw new Error("refusing the extraction: items became approved without the owner: " + approved.join(", "));
            for (const b of banks)
                await check(c, clone, ["tools/content-status.js", b]);
            // The cumulative extraction: every item this project added since the base.
            const cum = [];
            for (const b of banks)
                for (const { item } of bankItems(clone, b))
                    if (before0.get(item.id) !== JSON.stringify(item))
                        cum.push(item);
            const flagged = fresh.filter(f => reasons.has(f.item.id)).map(f => ({ id: f.item.id, reason: reasons.get(f.item.id).join("; ").slice(0, 400) }));
            const isFlagged = (it) => (it.review || {}).status === "flagged";
            const counts = { papers: (prev ? Number(prev.counts.papers) || 0 : 0) + extracted.length, questions: cum.length,
                duplicates: (prev ? Number(prev.counts.duplicates) || 0 : 0) + dups.length, invalid: fresh.filter(f => errs.has(f.item.id)).length,
                flagged: cum.filter(isFlagged).length, skipped: skipped.length, this_run_questions: fresh.length,
                remaining_papers: Math.max(0, docs.length - take.length) };
            const summary = { banks, item_ids: cum.map(it => it.id), flagged, duplicates: dups, skipped: skipped.slice(0, 200), verdicts,
                documents: take.filter(d => extracted.includes(Number(d.id))).map(d => ({ year: d.year, paper: d.paper, session: d.session || null, url: d.url })), builds_on: prev ? prev.id : null };
            const samples = cum.filter(it => !isFlagged(it)).slice(0, 5).map(sampleOf);
            writeFile(path.join(clone, `reports/content/pyq/${pack}-run-${cl.run.id}.json`), JSON.stringify(summary, null, 2) + "\n");
            // One local commit with everything since the base (the earlier runs' commit squashed in).
            await git.git(["reset", "-q", "--soft", base]);
            await git.git(["add", "-A", "content", "reports/content"]);
            const staged = (await git.git(["diff", "--cached", "--name-only"])).split("\n").filter(Boolean);
            const outside = staged.filter(f => !commitOk(f, banks, pack));
            if (outside.length)
                throw new Error("refusing to commit files outside this exam's PYQ files: " + outside.slice(0, 5).join(", "));
            const badModes = modesOk(await git.git(["diff", "--cached", "--raw", "--no-abbrev"]));
            if (badModes.length)
                throw new Error("refusing a symlink, executable or special file: " + badModes.slice(0, 5).join(", "));
            await git.git(["commit", "-q", "-m", `PYQ extraction (agents): ${cl.project.name}, run ${cl.run.id}, ${cum.length} question(s), ${counts.flagged} flagged\n\n` +
                    `Copied verbatim by ${EXTRACTOR}; checked by the validator, duplicate detection, xp-item-solver, xp-quality-reviewer, xp-copyright-reviewer (PYQ mode)` +
                    `${banks.some(b => FACTUAL_BANKS.has(b)) ? ", xp-fact-checker" : ""}. Not approved: submitted to Approvals once no paper is left.\n\nCo-Authored-By: Claude (${cfg.model}) <noreply@anthropic.com>`]);
            const patch = await git.git(["format-patch", "-1", "--stdout", "--no-signature", "HEAD"], { raw: true });
            if (patch.length > 5_000_000)
                throw new Error(`the extraction patch is too large (${patch.length} bytes): lower PYQ_MAX_PAPERS_PER_RUN`);
            return { sources: updates, extracted, extraction: { base_sha: base, patch, patch_sha256: sha256(patch), counts, summary, samples }, counts };
        }
        // The existing reviewers, once each, on the extracted items.
        async function review(c, clone, scratch, items, pack, banks, day, why, verdicts) {
            const iso = isoOf(c);
            const ids = items.map(x => x.item.id);
            const tools = (a) => safeTools(readAgentFile(clone, a).tools);
            const blind = path.join(path.dirname(clone), "blind-pyq");
            privateDir(blind, iso, iso.solverUser);
            const { lines } = blindCopy(items.map(x => x.item), `${day}:pyq`);
            fs.writeFileSync(path.join(blind, "items.jsonl"), lines.join("\n") + "\n");
            for (const f of ["pack.json", "facts.md"]) {
                const src = path.join(clone, "packs", pack, f);
                if (fs.existsSync(src)) {
                    fs.mkdirSync(path.join(blind, "packs", pack), { recursive: true });
                    fs.copyFileSync(src, path.join(blind, "packs", pack, f));
                }
            }
            if (iso.mode === "uid")
                execFileSync("chown", ["-R", `${iso.solverUser}:${iso.solverUser}`, blind]);
            const s = await agentStep(c, {
                label: "solver", agent: "xp-item-solver", runAs: "solver", cwd: blind, repoDir: clone, tools: tools("xp-item-solver"), outputSchema: SOLVER_SCHEMA,
                prompt: `Solve every item in items.jsonl (this folder) blind: keys, explanations and review notes were removed by script and the options shuffled. These are ` +
                    `past-paper questions; answer each with the exact text of the option(s) you choose (choices), or the value, and a verdict with a short reason. Return { answers }.\n` +
                    block("TASK", { items: "items.jsonl", count: items.length, round: 0 }),
            });
            const byId = new Map(((s.structured || {}).answers || []).map(a => [a.id, a]));
            let agree = 0;
            for (const x of items) {
                const r = compareAnswer(x.item, byId.get(x.item.id));
                if (r === "agree")
                    agree++;
                else if (r !== "unchecked")
                    why(x.item.id, `blind solver: ${r}${byId.get(x.item.id)?.reason ? " (" + String(byId.get(x.item.id).reason).slice(0, 200) + ")" : ""} (check the official key)`);
            }
            verdicts.solver = { agreement: items.length ? Math.round((agree / items.length) * 100) + "%" : "n/a" };
            const idsBlock = block("ITEMS", { exam: pack, banks, ids, files: [...new Set(items.map(x => `content/${x.bank}/pyq-${pack}-*.jsonl`))] });
            if (banks.some(b => FACTUAL_BANKS.has(b))) {
                const f = await agentStep(c, { label: "factcheck", agent: "xp-fact-checker", cwd: scratch, repoDir: clone, tools: tools("xp-fact-checker"), outputSchema: FACT_SCHEMA,
                    prompt: `Fact-check these past-paper items as your definition says: check that each official key is still correct and note anything outdated (set asOf/validUntil advice in your note). Return { items, report }.\n` + idsBlock });
                const got = new Map(((f.structured || {}).items || []).map(x => [x.id, x]));
                for (const x of items) {
                    if (!FACTUAL_BANKS.has(x.bank))
                        continue;
                    const g = got.get(x.item.id);
                    if (!g || !g.pass)
                        why(x.item.id, "fact-check: " + (g ? (g.note || "failed") : f.ok ? "no verdict" : "didn't finish"));
                }
            }
            const q = await agentStep(c, { label: "quality", agent: "xp-quality-reviewer", cwd: scratch, repoDir: clone, tools: tools("xp-quality-reviewer"), outputSchema: QUALITY_SCHEMA,
                prompt: `Review these past-paper items as your definition says, for structure and completeness only: schema, the key, the classification, the provenance. ` +
                    `The wording is the exam's own and must not be changed, so don't ask for rewording. Return { verdict, items, report }.\n` + idsBlock });
            const qi = new Map(((q.structured || {}).items || []).map(x => [x.id, x]));
            for (const id of ids) {
                const g = qi.get(id);
                if (!g || g.result !== "pass")
                    why(id, "quality: " + (g ? g.result + (g.reason ? " (" + g.reason.slice(0, 200) + ")" : "") : q.ok ? "no verdict" : "didn't finish"));
            }
            const cr = await agentStep(c, { label: "copyright", agent: "xp-copyright-reviewer", cwd: scratch, repoDir: clone, tools: tools("xp-copyright-reviewer"), outputSchema: PYQ_COPYRIGHT_SCHEMA,
                prompt: `PYQ mode (see your definition). These are authentic past-paper questions reproduced under the rights record in each item's provenance.pyq.rights. ` +
                    `Don't judge originality and never ask for a rewrite: check that each item names its source document, year, paper and question number, that the rights ` +
                    `record covers it, and that no logo, emblem or "official" wording was added. Return result ok, unclear (rights or source unclear: it stays restricted) ` +
                    `or problem, per item. Return { items, report }.\n` + idsBlock });
            const ci = new Map(((cr.structured || {}).items || []).map(x => [x.id, x]));
            for (const id of ids) {
                const g = ci.get(id);
                if (!g || g.result !== "ok")
                    why(id, "copyright (PYQ mode): " + (g ? g.result + (g.note ? " (" + g.note.slice(0, 200) + ")" : "") : cr.ok ? "no verdict" : "didn't finish"));
            }
            applyDiff(scratch, clone, collectDiff(scratch, clone, reportRules()));
        }
    });
}
const isoOf = (c) => ({ mode: c.cfg.isolation, agentUser: c.cfg.agentUser, solverUser: c.cfg.solverUser, runnerUser: c.cfg.runnerUser });
const sha256Buf = (b) => crypto.createHash("sha256").update(b).digest("hex");
function runDir(c, cl) {
    const dir = path.join(c.cfg.workDir, "pyq-" + slug(cl.project.pack_id + "-" + cl.run.id, 40));
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    if (c.cfg.isolation === "uid")
        execFileSync("chmod", ["0711", dir]);
    return dir;
}
async function cloneRepo(c, dir) {
    const clone = path.join(dir, "clone");
    const git = c.makeGit(clone);
    await git.clone();
    if (c.cfg.isolation === "uid")
        execFileSync("chmod", ["0700", clone]);
    await git.git(["checkout", "-q", "-B", "pyq-work", "origin/" + c.cfg.integrationBranch]);
    return clone;
}
// A document as text: PDF through pdftotext (the harness; the agent never runs it), HTML stripped, text as is.
function toText(buf, mime, pdftotext, work) {
    if (mime === "text/plain")
        return buf.toString("utf8");
    if (mime === "text/html")
        return htmlToText(buf.toString("utf8"));
    if (mime !== "application/pdf")
        throw new Error("unsupported document type " + mime);
    const f = path.join(work, "doc-" + Date.now() + ".pdf");
    fs.writeFileSync(f, buf);
    try {
        return execFileSync(pdftotext, ["-layout", "-enc", "UTF-8", f, "-"], { encoding: "utf8", maxBuffer: 64 << 20, timeout: 120000 });
    }
    catch (e) {
        throw new Error(`pdftotext couldn't read the PDF (is poppler-utils installed? PDFTOTEXT=${pdftotext}): ${e.message.slice(0, 200)}`);
    }
    finally {
        fs.rmSync(f, { force: true });
    }
}
