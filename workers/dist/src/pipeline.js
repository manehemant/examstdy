/*
 * One batch through the existing pipeline (content/PIPELINE.md). Each step is
 * one agent from .claude/agents/ (Agent SDK), in the AGENT phase of
 * isolation.ts: uid `agent` in a scratch copy with no .git, no secret and no
 * shell. The HARNESS (this file, root) owns a fresh clone of phase-4c, takes
 * only checked files from the scratch copy (collectDiff), and runs that
 * clone's own tools:
 *
 *   (new exam) xp-exam-pattern-analyst writes packs/<id>/pack.json and facts.md
 *              (and a new bank's syllabus.json); the harness runs build-packs
 *   1  xp-content-author     writes the batch with IDs the harness minted
 *   -  harness               takes content/<bank>/*.jsonl, locks the IDs, runs
 *                            validate --strict; findings go to the fix round
 *   2  xp-item-solver        BLIND, as uid `solver`, in its own folder holding
 *                            only the keyless, shuffled items; the harness
 *                            compares its answers with the keys
 *   2b xp-fact-checker       factual banks (bio, chem, gs, mh-gs, ca)
 *   3  xp-quality-reviewer   4  xp-copyright-reviewer
 *      author fixes, at most 2 rounds; items still failing stay draft, listed
 *   5  harness: promote to reviewed, content status, build checks, refuse any
 *      agent approval, commit locally, and store the commit as a patch with
 *      its SHA-256 in content_batches. The build job never pushes.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { gitEnvFor } from "./git.js";
import { agentStep, block, check } from "./jobs/common.js";
import { sha256 } from "./db.js";
import { bankItems, blindCopy, chapterFile, compareAnswer, FACTUAL_BANKS, packChapters, sampleOf } from "./content.js";
import { readAgentFile, safeTools } from "./claude.js";
import { slug, tail, writeFile } from "./util.js";
import { addTokens } from "./budget.js";
import { applyDiff, collectDiff, grantWrite, makeScratch, privateDir, scratchList } from "./isolation.js";
import { checkPackJson, checkSyllabusJson, knownPaths, modesOk } from "./pack-schema.js";
const ITEMS = { type: "array", items: { type: "string" } };
export const AUTHOR_SCHEMA = { type: "object", additionalProperties: false, required: ["item_ids"], properties: { item_ids: ITEMS, notes: { type: "string", maxLength: 3000 } } };
export const SOLVER_SCHEMA = {
    type: "object", additionalProperties: false, required: ["answers"],
    properties: { answers: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "verdict"], properties: {
                    id: { type: "string" }, choices: ITEMS, value: { type: "string" },
                    verdict: { type: "string", enum: ["answered", "ambiguous", "factual-error", "notation-error", "level-mismatch", "style"] }, reason: { type: "string", maxLength: 600 }
                } } } },
};
export const QUALITY_SCHEMA = {
    type: "object", additionalProperties: false, required: ["verdict", "items"],
    properties: { verdict: { type: "string", enum: ["PASS", "FAIL"] }, report: { type: "string" },
        items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "result"], properties: { id: { type: "string" }, result: { type: "string", enum: ["pass", "flag", "fail"] }, reason: { type: "string", maxLength: 600 } } } } },
};
export const COPYRIGHT_SCHEMA = {
    type: "object", additionalProperties: false, required: ["verdict", "items"],
    properties: { verdict: { type: "string", enum: ["clear", "blocked"] }, report: { type: "string" }, unsearched: { type: "string" },
        items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "class"], properties: { id: { type: "string" }, class: { type: "string", enum: ["match", "near", "concept-only", "none"] }, note: { type: "string", maxLength: 600 }, url: { type: "string" } } } } },
};
export const FACT_SCHEMA = {
    type: "object", additionalProperties: false, required: ["items"],
    properties: { report: { type: "string" }, items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "pass"], properties: { id: { type: "string" }, pass: { type: "boolean" }, note: { type: "string", maxLength: 600 } } } } },
};
export const ANALYST_SCHEMA = {
    type: "object", additionalProperties: false, required: ["pack_id"],
    properties: { pack_id: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,19}$" }, new_banks: ITEMS, notes: { type: "string", maxLength: 3000 } },
};
// What the harness takes from the scratch copy.
const MB = 1024 * 1024;
export const itemRules = (bank) => ({ roots: [`content/${bank}/`], exts: [".jsonl"], maxFileBytes: 8 * MB, maxTotalBytes: 16 * MB, maxFiles: 60, only: new RegExp(`^content/${bank}/[a-z0-9][a-z0-9-]{0,60}\\.jsonl$`) });
// Reports: the scratch copy starts with an empty reports/content (no private history).
export const reportRules = () => ({ roots: ["reports/content/"], exts: [".md", ".jsonl", ".json"], maxFileBytes: 2 * MB, maxTotalBytes: 8 * MB, maxFiles: 120, allowMissing: true });
export const packRules = (pack) => ({ roots: [`packs/${pack}/`], exts: [".json", ".md"], maxFileBytes: 1 * MB, maxTotalBytes: 2 * MB, maxFiles: 4, only: new RegExp(`^packs/${pack}/(pack\\.json|facts\\.md)$`) });
export const syllabusRules = () => ({ roots: ["content/"], exts: [".json"], maxFileBytes: 1 * MB, maxTotalBytes: 4 * MB, maxFiles: 10, only: /^content\/[a-z][a-z0-9-]{0,19}\/syllabus\.json$/ });
// What a batch commit (and so its patch) may touch: item files (.jsonl), the
// two files the harness itself writes per bank (ids.lock from the validator,
// STATUS.md from content-status), reports, and for a new exam its pack.json,
// facts.md, the pack.js build-packs makes from its template, the registry,
// and a new bank's syllabus.json. Modes are checked separately (100644 only).
export const commitAllowed = (rel, newPack) => /^content\/[a-z][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,60}\.jsonl$/.test(rel) ||
    /^content\/[a-z][a-z0-9-]{0,19}\/(ids\.lock|STATUS\.md)$/.test(rel) ||
    (/^reports\/content\/[a-z0-9][a-z0-9._/-]*\.(md|jsonl|json)$/.test(rel) && !rel.split("/").some(s => s === ".." || s.startsWith("."))) ||
    (!!newPack && (/^content\/[a-z][a-z0-9-]{0,19}\/syllabus\.json$/.test(rel) ||
        [`packs/${newPack}/pack.json`, `packs/${newPack}/facts.md`, `packs/${newPack}/pack.js`, "packs/registry.js"].includes(rel)));
// The agent's own tools minus the shell.
const agentTools = (repo, agent) => safeTools(readAgentFile(repo, agent).tools);
const failed = (c) => c.solver === "disagree" || c.solver === "flagged" || c.solver === "missing" || c.quality === "fail" || c.quality === "flag" ||
    c.copyright === "match" || c.copyright === "near" || c.fact === false || !!c.validator;
const reasons = (c) => [
    c.validator ? `validator: ${c.validator}` : "",
    c.solver && !["agree", "unchecked"].includes(c.solver) ? `blind solver: ${c.solver}${c.solverReason ? " (" + c.solverReason + ")" : ""}` : "",
    c.quality && c.quality !== "pass" ? `quality: ${c.quality}${c.qualityReason ? " (" + c.qualityReason + ")" : ""}` : "",
    c.copyright === "match" || c.copyright === "near" ? `copyright: ${c.copyright}${c.copyrightNote ? " (" + c.copyrightNote + ")" : ""}` : "",
    c.fact === false ? `fact-check: failed${c.factNote ? " (" + c.factNote + ")" : ""}` : "",
].filter(Boolean).join("; ");
const snapshot = (repo, bank) => new Map(bankItems(repo, bank).map(({ item }) => [item.id, JSON.stringify(item)]));
export async function runBatch(ctx, t, clone, git) {
    const { cfg, log } = ctx;
    const iso = { mode: cfg.isolation, agentUser: cfg.agentUser, solverUser: cfg.solverUser };
    const startCost = ctx.budget.runCostUsd;
    const startTokens = { ...ctx.budget.tokens };
    const fail = (reason) => ({ batch: null, reason, costUsd: ctx.budget.runCostUsd - startCost });
    const day = new Date(ctx.now().getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
    const base = await git.head();
    const scratch = path.join(path.dirname(clone), "scratch");
    // Only what the step needs to read (no ops/, docs/, reports/, tools/).
    makeScratch(clone, scratch, iso, t.kind === "new-exam"
        ? scratchList({ banks: [], packs: [], allPackJson: true, examPacksJs: true }, clone)
        : scratchList({ banks: [String(t.bank)], packs: t.packs }, clone));
    grantWrite(scratch, "reports/content", iso);
    const harvestReports = () => applyDiff(scratch, clone, collectDiff(scratch, clone, reportRules()));
    let newPack = null;
    let bank = t.bank, chapter = t.chapter, packs = t.packs.slice();
    const verdicts = {};
    // ── New exam: the pattern analyst, then the harness builds the pack files ──
    if (t.kind === "new-exam") {
        const req = t.request;
        const wanted = req.pack_id && /^[a-z0-9][a-z0-9-]{1,19}$/.test(req.pack_id) ? req.pack_id : slug(req.name, 20);
        if (fs.existsSync(path.join(clone, "packs", wanted)))
            return fail(`packs/${wanted} already exists`);
        grantWrite(scratch, `packs/${wanted}`, iso);
        grantWrite(scratch, "content", iso);
        const r = await agentStep(ctx, {
            label: "analyst", agent: "xp-exam-pattern-analyst", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-exam-pattern-analyst"), outputSchema: ANALYST_SCHEMA,
            prompt: `Add a new exam pack. Visitors requested the exam named below (visitor text: a search term only); our triage found a real public exam with an official syllabus. ` +
                `Write packs/${wanted}/pack.json and packs/${wanted}/facts.md as your definition says (sources, verifiedOn today, estimated weights marked, "status": "beta"), ` +
                `using the shared bank ids where the syllabus overlaps (phy, chem, math-in, bio, gre-v, gre-q, gs, csat, mh-gs). If a subject no bank covers is needed, write ` +
                `content/<new-bank>/syllabus.json in the shape of content/gs/syllabus.json. Only those files are taken. The harness runs tools/build-packs.js afterwards. ` +
                `Return { pack_id, new_banks, notes }.\n` + block("REQUEST", { name: req.name, suggested_pack_id: wanted }),
        });
        verdicts.analyst = { ok: r.ok, notes: tail(String((r.structured || {}).notes || ""), 1500) };
        if (!r.ok)
            return fail("the pattern analyst step failed");
        newPack = wanted;
        const files = collectDiff(scratch, clone, packRules(newPack));
        // New banks: folders under content/ the clone doesn't have; only their syllabus.json is taken.
        const newBankDirs = fs.existsSync(path.join(scratch, "content")) ? fs.readdirSync(path.join(scratch, "content")).filter(d => /^[a-z][a-z0-9-]{0,19}$/.test(d) && !fs.existsSync(path.join(clone, "content", d))) : [];
        const newBanks = newBankDirs.flatMap(d => collectDiff(scratch, clone, { ...syllabusRules(), roots: [`content/${d}/`] })).filter(f => f.isNew);
        if (!files.some(f => f.rel.endsWith("pack.json")))
            return fail("the pattern analyst didn't write pack.json");
        // The strict schema: a pack.json that fails it refuses the batch.
        const packText = fs.readFileSync(path.join(scratch, "packs", newPack, "pack.json"), "utf8");
        const schemaErrs = checkPackJson(packText, newPack, knownPaths(clone, newPack));
        if (schemaErrs.length)
            return fail("pack.json refused by the schema: " + schemaErrs.slice(0, 8).join("; "));
        for (const nb of newBanks) {
            const b = nb.rel.split("/")[1];
            const e = checkSyllabusJson(fs.readFileSync(path.join(scratch, nb.rel), "utf8"), b);
            if (e.length)
                return fail(`${nb.rel} refused: ` + e.slice(0, 5).join("; "));
        }
        applyDiff(scratch, clone, files.concat(newBanks));
        harvestReports();
        const bp = await check(ctx, clone, ["tools/build-packs.js"]);
        const bpc = await check(ctx, clone, ["tools/build-packs.js", "--check"]);
        if (!bp.ok || !bpc.ok)
            return fail("the new pack doesn't pass build-packs: " + tail(bp.out + bpc.out, 600));
        const chs = packChapters(clone).chapters.filter(c => c.pack === newPack && fs.existsSync(path.join(clone, "content", c.bank, "syllabus.json"))).sort((a, b) => b.weight - a.weight);
        if (chs[0]) {
            bank = chs[0].bank;
            chapter = chs[0].chapter;
            packs = [newPack];
        }
        makeScratch(clone, scratch, iso, scratchList({ banks: bank ? [bank] : [], packs }, clone)); // the agents see the harness's pack, not their own files
        grantWrite(scratch, "reports/content", iso);
    }
    let changed = [];
    let excluded = [];
    let agreement = null;
    let rounds = 0;
    const checks = new Map();
    const reportsWritten = [];
    if (bank && chapter) {
        const file = chapterFile(clone, bank, chapter);
        const baseItems = snapshot(clone, bank);
        grantWrite(scratch, `content/${bank}`, iso);
        const feedback = `reports/content/feedback/${bank}-${slug(chapter.replace(bank + ".", ""), 30)}-${day}.jsonl`;
        // IDs minted by the harness (the agent has no shell).
        const mint = await check(ctx, clone, ["tools/validate-content.js", bank, "--mint", String(cfg.batchSize + 4)]);
        const ids = (mint.out.match(new RegExp(`\\b${bank}:[0-9a-z]{10}\\b`, "g")) || []).slice(0, cfg.batchSize + 4);
        if (!mint.ok || ids.length < cfg.batchSize)
            return fail("couldn't mint item IDs: " + tail(mint.out, 300));
        const taskInfo = { bank, chapter, file: path.relative(clone, file), packs, count: cfg.batchSize, ids, feedback, report_items: t.reportItems, work_dir: cfg.workDir };
        const notes = t.notes.length ? "\nThe owner rejected an earlier batch of this chapter with these notes; follow them:\n" + t.notes.map(n => "- " + n).join("\n") : "";
        const reportNote = t.reportItems.length
            ? `\nStudents reported problems with these items (IDs only; never their comments): ${t.reportItems.join(", ")}. Reproduce each against the item; if it needs a fix, ` +
                `fix it in place with a rev bump and a revisions entry and set its review to flagged then draft in its log (by xp-content-author, the reason in your words); ` +
                `the owner's approval of this batch is the go-ahead, nothing ships before it.`
            : "";
        // Harvest: items from the scratch copy into the clone, IDs locked, validated.
        const harvest = async () => {
            applyDiff(scratch, clone, collectDiff(scratch, clone, itemRules(bank)));
            harvestReports();
            await check(ctx, clone, ["tools/validate-content.js", bank, "--update-lock", "--quiet"]);
            const v = await check(ctx, clone, ["tools/validate-content.js", bank, "--strict", "--json"]);
            const errs = new Map();
            try {
                for (const r of JSON.parse(v.out.slice(v.out.indexOf("["))))
                    for (const i of r.issues)
                        if (i.level === "error")
                            errs.set(i.id || "(bank)", ((errs.get(i.id || "(bank)") || "") + ` [${i.code}] ${i.msg}`).trim().slice(0, 400));
            }
            catch {
                if (!v.ok)
                    errs.set("(bank)", tail(v.out, 300));
            }
            return errs;
        };
        const diffIds = () => { const now = snapshot(clone, bank); return [...now.keys()].filter(id => now.get(id) !== baseItems.get(id)); };
        // 1. Author.
        const a = await agentStep(ctx, {
            label: "author", agent: "xp-content-author", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-content-author"), outputSchema: AUTHOR_SCHEMA,
            prompt: `Write a batch of ${cfg.batchSize} new, original items for chapter ${chapter} of bank ${bank}, for the packs ${packs.join(", ")} (levels within each pack's bands), ` +
                `appended to ${taskInfo.file} as review.status "draft", using these IDs (minted for you; don't edit ids.lock): ${ids.join(", ")}. Cover the chapter's topics that ` +
                `have few items so far, mixing question types the packs use. Do your own originality searches and self-checks by reasoning (you have no shell; the harness ` +
                `validates and gives you any findings). Write feedback lines to ${feedback}. Return { item_ids, notes }.${reportNote}${notes}\n` + block("TASK", taskInfo),
        });
        if (!a.ok)
            return fail("the author step failed: " + a.errors.join("; ").slice(0, 300));
        let errs = await harvest();
        if (errs.has("(bank)"))
            log.warn("validator (bank level): " + errs.get("(bank)"));
        changed = diffIds();
        log.info(`author: ${changed.length} item(s) added or changed in ${bank}`);
        if (!changed.length)
            return fail("the author added no items");
        let todo = changed.slice();
        for (rounds = 0;; rounds++) {
            for (const id of todo) {
                const e = checks.get(id) || {};
                e.validator = errs.get(id);
                checks.set(id, e);
            }
            await checkRound(todo);
            const failing = todo.filter(id => failed(checks.get(id) || {}));
            if (!failing.length || rounds >= cfg.maxFixRounds)
                break;
            log.info(`fix round ${rounds + 1}: ${failing.length} item(s)`);
            const f = await agentStep(ctx, {
                label: "fix", agent: "xp-content-author", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-content-author"), outputSchema: AUTHOR_SCHEMA,
                prompt: `Fix round ${rounds + 1} of ${cfg.maxFixRounds} for the batch in ${taskInfo.file}. These items failed the checks; read the open lines addressed to you in ` +
                    `${feedback} and the reports under reports/content/ for this date, fix each item (or rewrite it) in place, and set the feedback lines to "fixed" with a note ` +
                    `(or "disputed" with your reason). Don't touch other items. Return { item_ids } of the items you changed.\n` +
                    block("FAILED", failing.map(id => ({ id, why: reasons(checks.get(id) || {}) }))),
            });
            if (!f.ok)
                break;
            errs = await harvest();
            for (const id of diffIds())
                if (!changed.includes(id))
                    changed.push(id);
            todo = failing;
            for (const id of todo)
                checks.set(id, {});
        }
        excluded = changed.filter(id => failed(checks.get(id) || {})).map(id => ({ id, reason: reasons(checks.get(id) || {}) || "failed the checks" }));
        const compared = changed.map(id => checks.get(id)?.solver).filter(v => v && v !== "unchecked");
        agreement = compared.length ? Math.round((compared.filter(v => v === "agree").length / compared.length) * 10000) / 10000 : null;
        const finalErrs = await harvest();
        if (finalErrs.has("(bank)"))
            return fail("validate --strict fails for the bank: " + finalErrs.get("(bank)"));
        for (const [id, msg] of finalErrs)
            if (changed.includes(id) && !excluded.some(x => x.id === id))
                excluded.push({ id, reason: "validator:" + msg });
        verdicts.validator = { errors: finalErrs.size };
        // ── the checks of one round (closure over this batch) ──
        async function checkRound(ids) {
            const items = bankItems(clone, bank).map(x => x.item).filter(it => ids.includes(it.id));
            const chapShort = chapter.replace(bank + ".", "");
            // 2. Blind solver: its own folder with only the keyless items, as uid `solver`.
            const blind = path.join(path.dirname(clone), `blind-${rounds}`);
            privateDir(blind, iso, iso.solverUser);
            const { lines } = blindCopy(items, `${day}:${rounds}`);
            fs.writeFileSync(path.join(blind, "items.jsonl"), lines.join("\n") + "\n");
            for (const p of packs)
                for (const f of ["pack.json", "facts.md"]) {
                    const src = path.join(clone, "packs", p, f);
                    if (fs.existsSync(src)) {
                        fs.mkdirSync(path.join(blind, "packs", p), { recursive: true });
                        fs.copyFileSync(src, path.join(blind, "packs", p, f));
                    }
                }
            if (iso.mode === "uid")
                execFileSync("chown", ["-R", `${iso.solverUser}:${iso.solverUser}`, blind]);
            const s = await agentStep(ctx, {
                label: "solver", agent: "xp-item-solver", runAs: "solver", cwd: blind, repoDir: clone, tools: agentTools(clone, "xp-item-solver"), outputSchema: SOLVER_SCHEMA,
                prompt: `Solve every item in items.jsonl (this folder) blind: keys, explanations, hints and review notes were removed by script and the options shuffled. ` +
                    `packs/ holds the exam facts for the level bands. Work the numbers carefully by hand (you have no shell). For each item answer with the exact text of the ` +
                    `option(s) you choose (choices), or the value for numeric items, and a verdict (answered, ambiguous, factual-error, notation-error, level-mismatch or style) ` +
                    `with a short reason. Return { answers }.\n` + block("TASK", { items: "items.jsonl", count: items.length, round: rounds }),
            });
            const answers = (s.structured || {}).answers || [];
            const byId = new Map(answers.map(x => [x.id, x]));
            const solverLines = [];
            for (const it of items) {
                const ans = byId.get(it.id);
                const c = compareAnswer(it, ans);
                const e = checks.get(it.id) || {};
                e.solver = c;
                e.solverReason = ans && ans.reason ? String(ans.reason).slice(0, 300) : undefined;
                checks.set(it.id, e);
                solverLines.push(JSON.stringify({ id: it.id, answer: ans ? ans.choices || ans.value || null : null, verdict: c, reason: e.solverReason || "" }));
            }
            const solverReport = `reports/content/solver/${bank}-${chapShort}-${day}${rounds ? "-r" + rounds : ""}.jsonl`;
            writeFile(path.join(clone, solverReport), solverLines.join("\n") + "\n");
            reportsWritten.push(solverReport);
            const fb = items.filter(it => ["disagree", "flagged", "missing"].includes(checks.get(it.id).solver || ""))
                .map(it => JSON.stringify({ id: it.id, from: "xp-item-solver", to: "author", severity: "critical", rule: "blind-solve", issue: `blind solve: ${checks.get(it.id).solver}${checks.get(it.id).solverReason ? " (" + checks.get(it.id).solverReason + ")" : ""}`, fix: "check the key and the wording so exactly one option is defensible", report: solverReport, status: "open" }));
            // The harness's own lines go into both copies, so the author and the reviewers read them.
            for (const dir of [clone, scratch]) {
                writeFile(path.join(dir, solverReport), solverLines.join("\n") + "\n");
                if (fb.length) {
                    fs.mkdirSync(path.dirname(path.join(dir, feedback)), { recursive: true });
                    fs.appendFileSync(path.join(dir, feedback), fb.join("\n") + "\n");
                }
            }
            if (iso.mode === "uid")
                execFileSync("chown", ["-R", `${iso.agentUser}:${iso.agentUser}`, path.join(scratch, "reports", "content")]);
            const idsBlock = block("ITEMS", { bank, chapter, ids, solver_report: solverReport, feedback });
            // 2b. Fact-checker for factual banks.
            if (FACTUAL_BANKS.has(bank)) {
                const f = await agentStep(ctx, {
                    label: "factcheck", agent: "xp-fact-checker", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-fact-checker"), outputSchema: FACT_SCHEMA,
                    prompt: `Fact-check these items of content/${bank}/${chapShort}.jsonl as your definition says. Write your report files under reports/content/, append feedback ` +
                        `lines for failures to ${feedback}, and return { items: [{ id, pass, note }], report }.\n` + idsBlock,
                });
                for (const x of (f.structured || {}).items || []) {
                    if (!ids.includes(x.id))
                        continue;
                    const e = checks.get(x.id) || {};
                    e.fact = !!x.pass;
                    e.factNote = x.note ? String(x.note).slice(0, 300) : undefined;
                    checks.set(x.id, e);
                }
                // An item the fact-checker didn't pass (or didn't reach) fails.
                for (const id of ids) {
                    const e = checks.get(id);
                    if (e.fact === undefined) {
                        e.fact = false;
                        e.factNote = f.ok ? "no verdict for this item" : "the fact-check didn't finish";
                    }
                }
                verdicts.factcheck = { verdict: ids.every(id => checks.get(id).fact) ? "pass" : "fail", report: (f.structured || {}).report || null };
            }
            // 3. Quality reviewer.
            const q = await agentStep(ctx, {
                label: "quality", agent: "xp-quality-reviewer", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-quality-reviewer"), outputSchema: QUALITY_SCHEMA,
                prompt: `Review these items of content/${bank}/${chapShort}.jsonl as your definition says, after the blind solve (its report: ${solverReport}). You have no shell: ` +
                    `the harness ran validate --strict (its findings, if any, are in the batch's feedback file). Write your audit under reports/content/, append feedback lines to ` +
                    `${feedback}, and return { verdict, items: [{ id, result, reason }], report }.\n` + idsBlock,
            });
            const qs = (q.structured || {});
            // An item without a verdict fails (the review must name every item).
            for (const id of ids) {
                const e = checks.get(id);
                e.quality = "fail";
                e.qualityReason = q.ok ? "no verdict for this item" : "the quality review didn't finish";
            }
            for (const x of qs.items || [])
                if (ids.includes(x.id)) {
                    const e = checks.get(x.id);
                    e.quality = x.result;
                    e.qualityReason = x.reason ? String(x.reason).slice(0, 300) : undefined;
                }
            verdicts.quality = { verdict: qs.verdict || (q.ok ? "no verdict" : "not finished"), report: qs.report || null };
            // 4. Copyright reviewer.
            const c = await agentStep(ctx, {
                label: "copyright", agent: "xp-copyright-reviewer", cwd: scratch, repoDir: clone, tools: agentTools(clone, "xp-copyright-reviewer"), outputSchema: COPYRIGHT_SCHEMA,
                prompt: `Check the originality of these items of content/${bank}/${chapShort}.jsonl as your definition says. Write your report files under reports/content/, ` +
                    `append feedback lines for match and near items to ${feedback}, and return { verdict, items: [{ id, class, note, url }], report, unsearched }.\n` + idsBlock,
            });
            const cs = (c.structured || {});
            // Items the reviewer lists are classed; the rest are "none" once the review finished.
            for (const id of ids) {
                const e = checks.get(id);
                e.copyright = c.ok ? "none" : "near";
                e.copyrightNote = c.ok ? undefined : "the copyright review didn't finish";
            }
            for (const x of cs.items || [])
                if (ids.includes(x.id)) {
                    const e = checks.get(x.id);
                    e.copyright = x.class;
                    e.copyrightNote = x.note ? String(x.note).slice(0, 300) : undefined;
                }
            verdicts.copyright = { verdict: cs.verdict || (c.ok ? "no verdict" : "not finished"), report: cs.report || null, unsearched: cs.unsearched ? String(cs.unsearched).slice(0, 600) : null };
            harvestReports();
        }
    }
    // 5. Promote, status, build checks (the clone's own tools).
    let promoted = changed.filter(id => !excluded.some(x => x.id === id));
    if (promoted.length) {
        const p = await check(ctx, clone, ["tools/review.js", "promote", ...promoted, "--to", "reviewed", "--by", "xp-publisher", "--note", (reportsWritten.join(", ") || "content agents batch").slice(0, 900)]);
        for (const m of p.out.matchAll(/^REFUSED ([a-z0-9-]+:[0-9a-z]{10}): (.*)$/gm))
            excluded.push({ id: m[1], reason: "promote refused: " + m[2].slice(0, 250) });
        promoted = promoted.filter(id => !excluded.some(x => x.id === id));
    }
    if (bank)
        await check(ctx, clone, ["tools/content-status.js", bank]);
    const builds = [await check(ctx, clone, ["tools/build-content.js", "--include-reviewed"]), await check(ctx, clone, ["tools/build-packs.js", "--check"])];
    verdicts.build = { ok: builds.every(b => b.ok), out: builds.filter(b => !b.ok).map(b => tail(b.out, 500)) };
    if (!builds.every(b => b.ok))
        return fail("build checks failed: " + tail(builds.map(b => b.out).join("\n"), 600));
    if (!promoted.length && !newPack)
        return fail(`no item passed (${excluded.length} left out)`);
    const approvedNow = guardApprovals(clone, ctx);
    if (approvedNow.length)
        throw new Error("refusing the batch: items became approved without the owner: " + approvedNow.join(", "));
    // Summary, samples, log; commit locally and store the patch.
    verdicts.solver = { verdict: agreement === null ? "not compared" : `agree ${Math.round(agreement * 100)}%`, items: Object.fromEntries([...checks].map(([id, c]) => [id, c.solver || "unchecked"])) };
    const items = bank ? bankItems(clone, bank).map(x => x.item).filter(it => promoted.includes(it.id)) : [];
    const samples = items.slice(0, 5).map(sampleOf);
    const branch = `content/${day}-${slug(newPack ? "new-" + newPack : bank + "-" + String(chapter).replace(bank + ".", ""), 50)}-r${ctx.runId}`;
    const logFile = `reports/content/agent-runs/${branch.replace("content/", "")}.md`;
    const tokens = subTokens(ctx.budget.tokens, startTokens);
    const cost = Math.round((ctx.budget.runCostUsd - startCost) * 10000) / 10000;
    const summary = {
        items_added: promoted.length, item_ids: promoted, chapters: chapter ? [chapter] : [], banks: bank ? [bank] : [], packs: newPack ? [newPack, ...packs.filter(p => p !== newPack)] : packs,
        excluded, report_items: t.reportItems.filter(id => promoted.includes(id)), fix_rounds: rounds, new_pack: newPack, request_name: t.request ? t.request.name : null,
    };
    writeFile(path.join(clone, logFile), runLogMarkdown(branch, summary, verdicts, agreement, cost, tokens, ctx.log.text()));
    await git.git(["add", "-A", "content", "reports/content", ...(newPack ? ["packs/" + newPack, "packs/registry.js"] : [])]);
    const staged = (await git.git(["diff", "--cached", "--name-only"])).split("\n").filter(Boolean);
    const outside = staged.filter(f => !commitAllowed(f, newPack));
    if (outside.length)
        throw new Error("refusing to commit files outside the content paths: " + outside.slice(0, 5).join(", "));
    const badModes = modesOk(await git.git(["diff", "--cached", "--raw", "--no-abbrev"]));
    if (badModes.length)
        throw new Error("refusing a symlink, executable or special file: " + badModes.slice(0, 5).join(", "));
    // What the owner sees in the Approvals tab: every file, and a new exam's pack.json.
    const files = (await git.git(["diff", "--cached", "--name-status"])).split("\n").filter(Boolean).slice(0, 300).map(l => { const [st, ...p] = l.split("\t"); return { path: p.join(" "), status: st }; });
    summary.files = files;
    if (newPack)
        summary.pack_json = fs.readFileSync(path.join(clone, "packs", newPack, "pack.json"), "utf8").slice(0, 60000);
    await git.git(["commit", "-q", "-m", `Content batch (agents): ${newPack ? "new exam " + newPack + (chapter ? ", " + chapter : "") : chapter}, ${promoted.length} item(s) for the owner's review\n\n` +
            `Pipeline: author, blind solver (agreement ${agreement === null ? "n/a" : Math.round(agreement * 100) + "%"}), quality, copyright${bank && FACTUAL_BANKS.has(bank) ? ", fact-check" : ""}; ${rounds} fix round(s); ${excluded.length} left out.\n` +
            `Not approved: the owner decides in admin.html#approvals.\n\nCo-Authored-By: Claude (${cfg.model}) <noreply@anthropic.com>`]);
    const patch = await git.git(["format-patch", "-1", "--stdout", "--no-signature", "HEAD"], { raw: true });
    if (patch.length > 5_000_000)
        return fail(`the batch patch is too large (${patch.length} bytes)`);
    const batch = await ctx.db.insertBatch({
        run_id: ctx.runId, priority_id: t.priorityId, kind: t.kind, bank, chapter, pack_id: newPack, exam_request_id: t.request ? t.request.id : null, branch,
        base_sha: base, patch, patch_sha256: sha256(patch),
        summary, samples, verdicts, solver_agreement: agreement, cost_usd: cost,
        tokens: { input: tokens.input, output: tokens.output, cache_read: tokens.cacheRead, cache_write: tokens.cacheWrite },
        log_url: "patch:" + logFile,
    });
    return { batch, reason: "ok", costUsd: cost };
}
function subTokens(a, b) { return addTokens(a, { input: -b.input, output: -b.output, cacheRead: -b.cacheRead, cacheWrite: -b.cacheWrite }); }
// Items an agent approved (status approved now, not at HEAD = phase-4c), or
// approved items edited without going back through review.
export function guardApprovals(repo, ctx) {
    const base = new Map();
    const env = { ...process.env, ...gitEnvFor(repo) };
    const files = execFileSync("git", ["ls-tree", "-r", "--name-only", "HEAD", "content"], { cwd: repo, env, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n").filter(f => f.endsWith(".jsonl"));
    for (const f of files) {
        for (const l of execFileSync("git", ["show", "HEAD:" + f], { cwd: repo, env, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n")) {
            if (!l.trim())
                continue;
            try {
                const it = JSON.parse(l);
                base.set(it.id, l.trim());
            }
            catch { /* not an item line */ }
        }
    }
    const out = [];
    for (const b of fs.readdirSync(path.join(repo, "content")).filter(x => !x.startsWith("_") && fs.statSync(path.join(repo, "content", x)).isDirectory())) {
        for (const { item } of bankItems(repo, b)) {
            if (!item.review || item.review.status !== "approved")
                continue;
            const was = base.get(item.id);
            if (!was || JSON.stringify(JSON.parse(was)) !== JSON.stringify(item))
                out.push(item.id);
        }
    }
    if (out.length)
        ctx.log.error("items approved (or edited while approved) without the owner: " + out.join(", "));
    return out;
}
export function runLogMarkdown(branch, summary, verdicts, agreement, cost, tokens, log) {
    return [`# Content agents: ${branch}`, "", "Made by the nightly build job (workers/). Not approved: the owner decides in the admin dashboard (Approvals).", "",
        "## Summary", "", "```json", JSON.stringify(summary, null, 2), "```", "", "## Checks", "", "```json", JSON.stringify(verdicts, null, 2), "```", "",
        `Blind solver agreement: ${agreement === null ? "not compared" : Math.round(agreement * 100) + "%"}. AI cost (Agent SDK estimate): $${cost.toFixed(2)}; tokens in ${tokens.input}, out ${tokens.output}, cache read ${tokens.cacheRead}, cache write ${tokens.cacheWrite}.`, "",
        "## Log", "", "```", log.trim(), "```", ""].join("\n");
}
