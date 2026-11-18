/*
 * One batch through the existing pipeline (content/PIPELINE.md), each step one
 * agent from .claude/agents/ run by the Agent SDK, in a clone of phase-4c:
 *
 *   (new exam) xp-exam-pattern-analyst -> pack.json, facts.md; tools/build-packs.js
 *   1  xp-content-author     writes the chapter batch (draft, ids minted and locked)
 *   2  xp-item-solver        BLIND: a keyless, shuffled copy in a scratch folder;
 *                            the clone is made unreadable (chmod 000) while it
 *                            runs; the harness compares its answers with the keys
 *   2b xp-fact-checker       factual banks (bio, chem, gs, mh-gs, ca)
 *   3  xp-quality-reviewer
 *   4  xp-copyright-reviewer
 *      author fixes what failed, at most 2 rounds (MAX_FIX_ROUNDS); items still
 *      failing stay draft in the bank and are listed as left out
 *   5  the harness (as xp-publisher's step 2): validate --strict, promote the
 *      passing items to reviewed (tools/review.js promote), content status,
 *      build checks; commit on content/<date>-<bank>-<chapter> and push.
 * Nothing here approves: the owner approves the batch in the dashboard, and
 * the harness refuses a diff in which any item became approved, or that
 * touches files outside content/, reports/content/ (and packs/<id>/ for a new
 * exam): those are reverted before the commit.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { agentStep, block, check, type Ctx } from "./jobs/common.js";
import type { Batch, ExamRequest, Sample } from "./db.js";
import { bankItems, blindCopy, chapterFile, compareAnswer, FACTUAL_BANKS, packChapters, sampleOf, type Compare, type Item, type SolverAnswer } from "./content.js";
import { readAgentFile } from "./claude.js";
import { slug, tail, writeFile } from "./util.js";
import { addTokens, type Tokens } from "./budget.js";

export interface Target {
  kind: "chapter" | "new-exam";
  bank: string | null;
  chapter: string | null;
  packs: string[];
  reportItems: string[];
  priorityId: number | null;
  request?: ExamRequest | null;
  notes: string[];                // the owner's notes on earlier rejected batches of this chapter
}
export interface BatchOutcome { batch: Batch | null; reason: string; costUsd: number }

const ITEMS = { type: "array", items: { type: "string" } };
export const AUTHOR_SCHEMA = { type: "object", additionalProperties: false, required: ["item_ids"], properties: { item_ids: ITEMS, notes: { type: "string", maxLength: 3000 } } };
export const SOLVER_SCHEMA = {
  type: "object", additionalProperties: false, required: ["answers"],
  properties: { answers: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "verdict"], properties: {
    id: { type: "string" }, choices: ITEMS, value: { type: "string" },
    verdict: { type: "string", enum: ["answered", "ambiguous", "factual-error", "notation-error", "level-mismatch", "style"] }, reason: { type: "string", maxLength: 600 } } } } },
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

const toolsOf = (repo: string, agent: string) => readAgentFile(repo, agent).tools;
const ALLOWED_PREFIXES = (newPack: string | null) => ["content/", "reports/content/"].concat(newPack ? [`packs/${newPack}/`, "packs/registry.js"] : []);

interface ItemCheck { solver?: Compare; solverReason?: string; quality?: string; qualityReason?: string; copyright?: string; copyrightNote?: string; fact?: boolean; factNote?: string }
const failed = (c: ItemCheck) => c.solver === "disagree" || c.solver === "flagged" || c.solver === "missing" || c.quality === "fail" || c.quality === "flag" ||
  c.copyright === "match" || c.copyright === "near" || c.fact === false;
const reasons = (c: ItemCheck) => [
  c.solver && !["agree", "unchecked"].includes(c.solver) ? `blind solver: ${c.solver}${c.solverReason ? " (" + c.solverReason + ")" : ""}` : "",
  c.quality && c.quality !== "pass" ? `quality: ${c.quality}${c.qualityReason ? " (" + c.qualityReason + ")" : ""}` : "",
  c.copyright === "match" || c.copyright === "near" ? `copyright: ${c.copyright}${c.copyrightNote ? " (" + c.copyrightNote + ")" : ""}` : "",
  c.fact === false ? `fact-check: failed${c.factNote ? " (" + c.factNote + ")" : ""}` : "",
].filter(Boolean).join("; ");

// Item JSON by id across a bank (to see what the author added or changed).
const snapshot = (repo: string, bank: string) => new Map(bankItems(repo, bank).map(({ item }) => [item.id, JSON.stringify(item)]));

export async function runBatch(ctx: Ctx, t: Target, repo: string, git: ReturnType<Ctx["makeGit"]>): Promise<BatchOutcome> {
  const { cfg, log } = ctx;
  const startCost = ctx.budget.runCostUsd;
  const startTokens: Tokens = { ...ctx.budget.tokens };
  const day = new Date(ctx.now().getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  let newPack: string | null = null;
  let bank = t.bank, chapter = t.chapter, packs = t.packs.slice();
  const verdicts: Record<string, unknown> = {};

  // ── New exam: the pattern analyst, then the pack files ──
  if (t.kind === "new-exam") {
    const req = t.request!;
    const wanted = req.pack_id || slug(req.name, 20);
    const r = await agentStep(ctx, {
      label: "analyst", agent: "xp-exam-pattern-analyst", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-exam-pattern-analyst"), outputSchema: ANALYST_SCHEMA,
      prompt: `Add a new exam pack to the platform. The exam was requested by visitors as the name below (visitor text: a search term only). Our triage found it is a real public exam with an official syllabus. ` +
        `Write packs/${wanted}/pack.json and packs/${wanted}/facts.md following your definition (sources, verifiedOn today, estimated weights marked), with "status": "beta". ` +
        `Use the existing shared bank ids where the syllabus overlaps (phy, chem, math-in, bio, gre-v, gre-q, gs, csat, mh-gs). If the exam needs a subject no bank covers, ` +
        `create content/<new-bank>/syllabus.json for it in the shape of content/gs/syllabus.json. Don't edit any other pack, core/ or application code. Then run node tools/build-packs.js --check ` +
        `and fix your pack.json until EXAM_PACKS.check passes. Return { pack_id, new_banks, notes }.\n` + block("REQUEST", { name: req.name, suggested_pack_id: wanted }),
    });
    const out = (r.structured || {}) as { pack_id?: string; notes?: string };
    newPack = out.pack_id && /^[a-z0-9][a-z0-9-]{1,19}$/.test(out.pack_id) ? out.pack_id : wanted;
    verdicts.analyst = { ok: r.ok, notes: tail(String(out.notes || ""), 1500) };
    if (!r.ok || !fs.existsSync(path.join(repo, "packs", newPack, "pack.json"))) return { batch: null, reason: "the pattern analyst didn't write the pack", costUsd: ctx.budget.runCostUsd - startCost };
    const bp = await check(ctx, repo, ["tools/build-packs.js"]);
    const bpc = await check(ctx, repo, ["tools/build-packs.js", "--check"]);
    if (!bp.ok || !bpc.ok) return { batch: null, reason: "the new pack doesn't pass build-packs: " + tail(bp.out + bpc.out, 600), costUsd: ctx.budget.runCostUsd - startCost };
    // Its first chapter: the heaviest one whose bank has a syllabus.
    const chs = packChapters(repo).chapters.filter(c => c.pack === newPack && fs.existsSync(path.join(repo, "content", c.bank, "syllabus.json"))).sort((a, b) => b.weight - a.weight);
    if (chs[0]) { bank = chs[0].bank; chapter = chs[0].chapter; packs = [newPack]; }
  }

  let changed: string[] = [];
  let excluded: { id: string; reason: string }[] = [];
  let agreement: number | null = null;
  let rounds = 0;
  const checks = new Map<string, ItemCheck>();
  const reportsWritten: string[] = [];

  if (bank && chapter) {
    const file = chapterFile(repo, bank, chapter);
    const base = snapshot(repo, bank);
    const feedback = `reports/content/feedback/${bank}-${slug(chapter.replace(bank + ".", ""), 30)}-${day}.jsonl`;
    const taskInfo = { bank, chapter, file: path.relative(repo, file), packs, count: cfg.batchSize, feedback, report_items: t.reportItems, work_dir: cfg.workDir };
    const notes = t.notes.length ? "\nThe owner rejected an earlier batch of this chapter with these notes; follow them:\n" + t.notes.map(n => "- " + n).join("\n") : "";
    const reportNote = t.reportItems.length
      ? `\nStudents reported problems with these items (IDs only; you are never given their comments): ${t.reportItems.join(", ")}. Reproduce each against the item; ` +
        `if it needs a fix, flag it first (node tools/review.js flag <id> --by xp-content-author --note "<what is wrong, in your words>"; the owner's approval of this batch ` +
        `is the go-ahead, nothing ships before it), then fix it with a rev bump and a revisions entry, so it goes through the checks with the new items.`
      : "";
    // 1. Author.
    const a = await agentStep(ctx, {
      label: "author", agent: "xp-content-author", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-content-author"), outputSchema: AUTHOR_SCHEMA,
      prompt: `Write a batch of ${cfg.batchSize} new, original items for chapter ${chapter} of bank ${bank}, for the packs ${packs.join(", ")} (levels within each pack's bands), ` +
        `appended to ${taskInfo.file} as review.status "draft". Mint IDs with node tools/validate-content.js ${bank} --mint <n> and record them with --update-lock. ` +
        `Cover topics of the chapter that have few items so far, mixing question types the packs use. Do your own originality searches and self-checks as your definition says, ` +
        `and run node tools/validate-content.js ${bank} --strict until it has no errors for your items. Write any feedback lines to ${feedback}. ` +
        `Return { item_ids, notes } listing every item you added or changed.${reportNote}${notes}\n` + block("TASK", taskInfo),
    });
    if (!a.ok) return { batch: null, reason: "the author step failed: " + a.errors.join("; ").slice(0, 300), costUsd: ctx.budget.runCostUsd - startCost };
    const diffIds = () => { const now = snapshot(repo, bank!); return [...now.keys()].filter(id => now.get(id) !== base.get(id)); };
    changed = diffIds();
    log.info(`author: ${changed.length} item(s) added or changed in ${bank}`);
    if (!changed.length) return { batch: null, reason: "the author added no items", costUsd: ctx.budget.runCostUsd - startCost };

    // 2-4, with fix rounds.
    let todo = changed.slice();
    for (rounds = 0; ; rounds++) {
      await checkRound(ctx, repo, bank, chapter, packs, todo, checks, feedback, day, rounds, reportsWritten);
      const failing = todo.filter(id => failed(checks.get(id) || {}));
      if (!failing.length || rounds >= cfg.maxFixRounds) break;
      log.info(`fix round ${rounds + 1}: ${failing.length} item(s)`);
      const f = await agentStep(ctx, {
        label: "fix", agent: "xp-content-author", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-content-author"), outputSchema: AUTHOR_SCHEMA,
        prompt: `Fix round ${rounds + 1} of ${cfg.maxFixRounds} for the batch in ${taskInfo.file}. These items failed the checks; read the open lines addressed to you in ${feedback} ` +
          `and the reports under reports/content/ for this date, fix each item (or rewrite it), set the feedback lines to "fixed" with a note (or "disputed" with your reason), ` +
          `and run node tools/validate-content.js ${bank} --strict again. Don't touch other items. Return { item_ids } of the items you changed.\n` +
          block("FAILED", failing.map(id => ({ id, why: reasons(checks.get(id) || {}) }))),
      });
      if (!f.ok) break;
      const now = diffIds();
      for (const id of now) if (!changed.includes(id)) changed.push(id);
      todo = failing;
      for (const id of todo) checks.set(id, {});
    }
    excluded = changed.filter(id => failed(checks.get(id) || {})).map(id => ({ id, reason: reasons(checks.get(id) || {}) || "failed the checks" }));
    const compared = changed.map(id => checks.get(id)?.solver).filter(v => v && v !== "unchecked");
    agreement = compared.length ? Math.round((compared.filter(v => v === "agree").length / compared.length) * 10000) / 10000 : null;
  }

  // 5. Validator, promote, status, build checks.
  const passing = changed.filter(id => !excluded.some(x => x.id === id));
  if (bank && chapter) {
    const v = await check(ctx, repo, ["tools/validate-content.js", bank, "--strict", "--json"]);
    let issues: { level: string; id?: string; code: string; msg: string }[] = [];
    try { issues = (JSON.parse(v.out.slice(v.out.indexOf("["))) as { issues: typeof issues }[]).flatMap(r => r.issues); } catch { /* not JSON: treated below */ }
    const general = issues.filter(i => i.level === "error" && !i.id);
    if (!v.ok && (general.length || !issues.length)) return { batch: null, reason: "validate --strict fails for the bank: " + tail(general.map(i => `[${i.code}] ${i.msg}`).join("; ") || v.out, 600), costUsd: ctx.budget.runCostUsd - startCost };
    for (const i of issues.filter(x => x.level === "error" && x.id && passing.includes(x.id!))) {
      if (!excluded.some(x => x.id === i.id)) excluded.push({ id: i.id!, reason: `validate --strict: [${i.code}] ${i.msg}`.slice(0, 300) });
    }
    verdicts.validator = { ok: !excluded.some(x => /validate/.test(x.reason)), errors: issues.filter(i => i.level === "error").length };
  }
  let promoted = changed.filter(id => !excluded.some(x => x.id === id));
  if (promoted.length) {
    const note = reportsWritten.join(", ") || "content agents batch";
    const p = await check(ctx, repo, ["tools/review.js", "promote", ...promoted, "--to", "reviewed", "--by", "xp-publisher", "--note", note.slice(0, 900)]);
    for (const m of p.out.matchAll(/^REFUSED ([a-z0-9-]+:[0-9a-z]{10}): (.*)$/gm)) excluded.push({ id: m[1], reason: "promote refused: " + m[2].slice(0, 250) });
    promoted = promoted.filter(id => !excluded.some(x => x.id === id));
  }
  if (bank) await check(ctx, repo, ["tools/content-status.js", bank]);
  const builds = [await check(ctx, repo, ["tools/build-content.js", "--include-reviewed"]), await check(ctx, repo, ["tools/build-packs.js", "--check"])];
  verdicts.build = { ok: builds.every(b => b.ok), out: builds.filter(b => !b.ok).map(b => tail(b.out, 500)) };
  if (!builds.every(b => b.ok)) return { batch: null, reason: "build checks failed: " + tail(builds.map(b => b.out).join("\n"), 600), costUsd: ctx.budget.runCostUsd - startCost };
  if (!promoted.length && !newPack) return { batch: null, reason: `no item passed (${excluded.length} left out)`, costUsd: ctx.budget.runCostUsd - startCost };

  // The diff: only allowed paths; nothing approved by an agent.
  const allowed = ALLOWED_PREFIXES(newPack);
  for (const s of await git.status()) {
    if (allowed.some(p => s.path.startsWith(p))) continue;
    log.warn("reverting a change outside the content paths: " + s.path);
    if (s.code.includes("?")) fs.rmSync(path.join(repo, s.path), { recursive: true, force: true });
    else await git.git(["checkout", "--", s.path]);
  }
  const approvedNow = guardApprovals(repo, ctx);
  if (approvedNow.length) throw new Error("refusing the batch: items became approved without the owner: " + approvedNow.join(", "));

  // Summary, samples, log; commit and push.
  verdicts.solver = { verdict: agreement === null ? "not compared" : `agree ${Math.round(agreement * 100)}%`, items: Object.fromEntries([...checks].map(([id, c]) => [id, c.solver || "unchecked"])) };
  const items = bank ? bankItems(repo, bank).map(x => x.item).filter(it => promoted.includes(it.id)) : [];
  const samples: Sample[] = items.slice(0, 5).map(sampleOf);
  const branch = `content/${day}-${slug(newPack ? "new-" + newPack : bank + "-" + String(chapter).replace(bank + ".", ""), 60)}`;
  const logFile = `reports/content/agent-runs/${branch.replace("content/", "")}.md`;
  const tokens = subTokens(ctx.budget.tokens, startTokens);
  const cost = Math.round((ctx.budget.runCostUsd - startCost) * 10000) / 10000;
  const summary = {
    items_added: promoted.length, item_ids: promoted, chapters: chapter ? [chapter] : [], banks: bank ? [bank] : [], packs: newPack ? [newPack, ...packs.filter(p => p !== newPack)] : packs,
    excluded, report_items: t.reportItems.filter(id => promoted.includes(id)), fix_rounds: rounds, new_pack: newPack, request_name: t.request ? t.request.name : null,
  };
  writeFile(path.join(repo, logFile), runLogMarkdown(branch, summary, verdicts, agreement, cost, tokens, ctx.log.text()));
  await git.git(["add", "-A", ...allowed.filter(p => fs.existsSync(path.join(repo, p.replace(/\/$/, ""))))]);
  const staged = (await git.git(["diff", "--cached", "--name-only"])).split("\n").filter(Boolean);
  if (staged.some(f => !allowed.some(p => f.startsWith(p)))) throw new Error("refusing to commit files outside the content paths");
  await git.git(["commit", "-q", "-m", `Content batch (agents): ${newPack ? "new exam " + newPack + (chapter ? ", " + chapter : "") : chapter}, ${promoted.length} item(s) for the owner's review\n\n` +
    `Pipeline: author, blind solver (agreement ${agreement === null ? "n/a" : Math.round(agreement * 100) + "%"}), quality, copyright${bank && FACTUAL_BANKS.has(bank) ? ", fact-check" : ""}; ${rounds} fix round(s); ${excluded.length} left out.\n` +
    `Not approved: the owner decides in admin.html#approvals.\n\nCo-Authored-By: Claude (${cfg.model}) <noreply@anthropic.com>`]);
  const head = await git.head();
  await git.push([`HEAD:refs/heads/${branch}`]);
  const batch = await ctx.db.insertBatch({
    run_id: ctx.runId, priority_id: t.priorityId, kind: t.kind, bank, chapter, pack_id: newPack, exam_request_id: t.request ? t.request.id : null, branch, head_sha: head,
    summary, samples, verdicts: { ...verdicts, quality: verdicts.quality, copyright: verdicts.copyright }, solver_agreement: agreement, cost_usd: cost,
    tokens: { input: tokens.input, output: tokens.output, cache_read: tokens.cacheRead, cache_write: tokens.cacheWrite },
    log_url: `https://github.com/${cfg.repo}/blob/${branch}/${logFile}`,
  });
  return { batch, reason: "ok", costUsd: cost };

  // ── helpers using this batch's state ──
  async function checkRound(ctx: Ctx, repo: string, bank: string, chapter: string, packs: string[], ids: string[], checks: Map<string, ItemCheck>, feedback: string, day: string, round: number, written: string[]) {
    const items = bankItems(repo, bank).map(x => x.item).filter(it => ids.includes(it.id));
    const chapShort = chapter.replace(bank + ".", "");
    // 2. Blind solver, outside the clone.
    const blind = path.join(ctx.cfg.workDir, `blind-${slug(chapShort, 20)}-${round}`);
    fs.rmSync(blind, { recursive: true, force: true });
    fs.mkdirSync(blind, { recursive: true });
    const { lines } = blindCopy(items, `${day}:${round}`);
    fs.writeFileSync(path.join(blind, "items.jsonl"), lines.join("\n") + "\n");
    for (const p of packs) for (const f of ["pack.json", "facts.md"]) {
      const src = path.join(repo, "packs", p, f);
      if (fs.existsSync(src)) { fs.mkdirSync(path.join(blind, "packs", p), { recursive: true }); fs.copyFileSync(src, path.join(blind, "packs", p, f)); }
    }
    const solverTools = toolsOf(repo, "xp-item-solver");
    // The solver's definition, copied out before the clone is locked.
    const agentsCopy = path.join(ctx.cfg.workDir, "agents-copy");
    fs.mkdirSync(path.join(agentsCopy, ".claude", "agents"), { recursive: true });
    fs.copyFileSync(path.join(repo, ".claude", "agents", "xp-item-solver.md"), path.join(agentsCopy, ".claude", "agents", "xp-item-solver.md"));
    let answers: SolverAnswer[] = [];
    const chmod = ctx.chmod || ((d: string, m: number) => fs.chmodSync(d, m));
    chmod(repo, 0o000);
    try {
      const s = await agentStep(ctx, {
        label: "solver", agent: "xp-item-solver", cwd: blind, repoDir: agentsCopy, inRepo: false, tools: solverTools, outputSchema: SOLVER_SCHEMA,
        prompt: `Solve every item in items.jsonl (this folder) blind: the keys, explanations, hints and review notes were removed by script and the options shuffled. ` +
          `packs/ holds the exam facts for the level bands. Compute numeric answers with a script (python3 or node). For each item answer with the exact text of the option(s) ` +
          `you choose (choices), or the value for numeric items, and a verdict (answered, ambiguous, factual-error, notation-error, level-mismatch or style) with a short reason. ` +
          `Don't look for the original files: work only from this folder. Return { answers }.\n` + block("TASK", { items: "items.jsonl", count: items.length, round }),
      });
      answers = ((s.structured || {}) as { answers?: SolverAnswer[] }).answers || [];
    } finally {
      chmod(repo, 0o755);
    }
    const byId = new Map(answers.map(x => [x.id, x]));
    const solverLines: string[] = [];
    for (const it of items) {
      const ans = byId.get(it.id);
      const c = compareAnswer(it, ans);
      const e = checks.get(it.id) || {};
      e.solver = c; e.solverReason = ans && ans.reason ? String(ans.reason).slice(0, 300) : undefined;
      checks.set(it.id, e);
      solverLines.push(JSON.stringify({ id: it.id, answer: ans ? ans.choices || ans.value || null : null, verdict: c, reason: e.solverReason || "" }));
    }
    const solverReport = `reports/content/solver/${bank}-${chapShort}-${day}${round ? "-r" + round : ""}.jsonl`;
    writeFile(path.join(repo, solverReport), solverLines.join("\n") + "\n");
    written.push(solverReport);
    const fb = items.filter(it => ["disagree", "flagged", "missing"].includes(checks.get(it.id)!.solver || ""))
      .map(it => JSON.stringify({ id: it.id, from: "xp-item-solver", to: "author", severity: "critical", rule: "blind-solve", issue: `blind solve: ${checks.get(it.id)!.solver}${checks.get(it.id)!.solverReason ? " (" + checks.get(it.id)!.solverReason + ")" : ""}`, fix: "check the key and the wording so exactly one option is defensible", report: solverReport, status: "open" }));
    if (fb.length) { fs.mkdirSync(path.dirname(path.join(repo, feedback)), { recursive: true }); fs.appendFileSync(path.join(repo, feedback), fb.join("\n") + "\n"); }

    const idsBlock = block("ITEMS", { bank, chapter, ids, solver_report: solverReport, feedback });
    // 2b. Fact-checker for factual banks.
    if (FACTUAL_BANKS.has(bank)) {
      const f = await agentStep(ctx, {
        label: "factcheck", agent: "xp-fact-checker", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-fact-checker"), outputSchema: FACT_SCHEMA,
        prompt: `Fact-check these items of content/${bank}/${chapShort}.jsonl as your definition says (every claim against primary or official sources). Write your report files, ` +
          `append feedback lines for failures to ${feedback}, and return { items: [{ id, pass, note }], report }.\n` + idsBlock,
      });
      for (const x of ((f.structured || {}) as { items?: { id: string; pass: boolean; note?: string }[] }).items || []) {
        if (!ids.includes(x.id)) continue;
        const e = checks.get(x.id) || {}; e.fact = !!x.pass; e.factNote = x.note ? String(x.note).slice(0, 300) : undefined; checks.set(x.id, e);
      }
      // An item the fact-checker didn't pass (or didn't reach) fails.
      for (const id of ids) { const e = checks.get(id)!; if (e.fact === undefined) { e.fact = false; e.factNote = f.ok ? "no verdict for this item" : "the fact-check didn't finish"; } }
      verdicts.factcheck = { verdict: ids.every(id => checks.get(id)!.fact) ? "pass" : "fail", report: ((f.structured || {}) as { report?: string }).report || null };
    }
    // 3. Quality reviewer.
    const q = await agentStep(ctx, {
      label: "quality", agent: "xp-quality-reviewer", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-quality-reviewer"), outputSchema: QUALITY_SCHEMA,
      prompt: `Review these items of content/${bank}/${chapShort}.jsonl as your definition says, after the blind solve (its report: ${solverReport}). Write your audit and scorecards, ` +
        `append feedback lines to ${feedback}, and return { verdict, items: [{ id, result, reason }], report }.\n` + idsBlock,
    });
    const qs = (q.structured || {}) as { verdict?: string; items?: { id: string; result: string; reason?: string }[]; report?: string };
    // An item without a verdict fails (the review must name every item).
    for (const id of ids) { const e = checks.get(id)!; e.quality = "fail"; e.qualityReason = q.ok ? "no verdict for this item" : "the quality review didn't finish"; }
    for (const x of qs.items || []) if (ids.includes(x.id)) { const e = checks.get(x.id)!; e.quality = x.result; e.qualityReason = x.reason ? String(x.reason).slice(0, 300) : undefined; }
    verdicts.quality = { verdict: qs.verdict || (q.ok ? "no verdict" : "not finished"), report: qs.report || null };
    // 4. Copyright reviewer.
    const c = await agentStep(ctx, {
      label: "copyright", agent: "xp-copyright-reviewer", cwd: repo, repoDir: repo, inRepo: true, tools: toolsOf(repo, "xp-copyright-reviewer"), outputSchema: COPYRIGHT_SCHEMA,
      prompt: `Check the originality of these items of content/${bank}/${chapShort}.jsonl as your definition says (exact-phrase searches, test-maker wording, trademarks). Write your ` +
        `report files, append feedback lines for match and near items to ${feedback}, and return { verdict, items: [{ id, class, note, url }], report, unsearched }.\n` + idsBlock,
    });
    const cs = (c.structured || {}) as { verdict?: string; items?: { id: string; class: string; note?: string }[]; report?: string; unsearched?: string };
    // Items the reviewer lists are classed; the rest are "none" once the review finished.
    for (const id of ids) { const e = checks.get(id)!; e.copyright = c.ok ? "none" : "near"; e.copyrightNote = c.ok ? undefined : "the copyright review didn't finish"; }
    for (const x of cs.items || []) if (ids.includes(x.id)) { const e = checks.get(x.id)!; e.copyright = x.class; e.copyrightNote = x.note ? String(x.note).slice(0, 300) : undefined; }
    verdicts.copyright = { verdict: cs.verdict || (c.ok ? "no verdict" : "not finished"), report: cs.report || null, unsearched: cs.unsearched ? String(cs.unsearched).slice(0, 600) : null };
  }
}

function subTokens(a: Tokens, b: Tokens): Tokens { return addTokens(a, { input: -b.input, output: -b.output, cacheRead: -b.cacheRead, cacheWrite: -b.cacheWrite }); }

// Items an agent approved (status approved now, not at HEAD = phase-4c), or
// approved items edited without going back through review.
export function guardApprovals(repo: string, ctx: Ctx): string[] {
  const base = new Map<string, string>();
  const files = execFileSync("git", ["ls-tree", "-r", "--name-only", "HEAD", "content"], { cwd: repo, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n").filter(f => f.endsWith(".jsonl"));
  for (const f of files) {
    for (const l of execFileSync("git", ["show", "HEAD:" + f], { cwd: repo, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n")) {
      if (!l.trim()) continue;
      try { const it = JSON.parse(l) as Item; base.set(it.id, l.trim()); } catch { /* not an item line */ }
    }
  }
  const out: string[] = [];
  for (const b of fs.readdirSync(path.join(repo, "content")).filter(x => !x.startsWith("_") && fs.statSync(path.join(repo, "content", x)).isDirectory())) {
    for (const { item } of bankItems(repo, b)) {
      if (!item.review || item.review.status !== "approved") continue;
      const was = base.get(item.id);
      if (!was || JSON.stringify(JSON.parse(was)) !== JSON.stringify(item)) out.push(item.id);
    }
  }
  if (out.length) ctx.log.error("items approved (or edited while approved) without the owner: " + out.join(", "));
  return out;
}

export function runLogMarkdown(branch: string, summary: Record<string, unknown>, verdicts: Record<string, unknown>, agreement: number | null, cost: number, tokens: Tokens, log: string): string {
  return [`# Content agents: ${branch}`, "", "Made by the nightly build job (workers/). Not approved: the owner decides in the admin dashboard (Approvals).", "",
    "## Summary", "", "```json", JSON.stringify(summary, null, 2), "```", "", "## Checks", "", "```json", JSON.stringify(verdicts, null, 2), "```", "",
    `Blind solver agreement: ${agreement === null ? "not compared" : Math.round(agreement * 100) + "%"}. AI cost (Agent SDK estimate): $${cost.toFixed(2)}; tokens in ${tokens.input}, out ${tokens.output}, cache read ${tokens.cacheRead}, cache write ${tokens.cacheWrite}.`, "",
    "## Log", "", "```", log.trim(), "```", ""].join("\n");
}

