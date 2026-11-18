/*
 * MOCK_CLAUDE=1: a scripted stand-in for the Agent SDK, so the jobs run end to
 * end with no Anthropic key and no API calls (tests, dry runs). Each step
 * label does what the real agent would leave behind, in the smallest valid
 * form, and reports a fixed cost (MOCK_STEP_COST_USD, default 0.40) so the
 * budget logic is exercised:
 *   author      appends schema-valid draft mcq-single items to the chapter file
 *               (IDs minted and locked with the repo's own validator), and
 *               keeps their keys in WORK_DIR/mock-keys.json (outside the repo,
 *               which is unreadable while the solver runs)
 *   fix         rewrites items marked [mock:fix-me] (they then pass)
 *   solver      answers from mock-keys.json, wrongly for [mock:fix-me] and
 *               [mock:always-wrong] items
 *   quality / copyright / factcheck   pass every item
 *   analyst     a new pack: a copy of packs/upsc-pre/pack.json renamed
 *   rationale   the numbers in words; triage: "real" unless the name says fake
 * MOCK_FAIL_STEP=<label> makes that step fail; MOCK_BUDGET_STEP=<label> makes
 * it end error_max_budget_usd.
 */
import fs from "node:fs";
import path from "node:path";
import type { ClaudeRunner, Step, StepResult } from "./claude.js";
import { readBlock } from "./jobs/common.js";
import { readItems } from "./content.js";

const cost = () => Number(process.env.MOCK_STEP_COST_USD || "0.40");
const result = (o: Partial<StepResult>): StepResult => ({ ok: true, subtype: "success", text: "", structured: null, costUsd: cost(), tokens: { input: 1200, output: 300, cacheRead: 5000, cacheWrite: 800 }, turns: 3, errors: [], denials: 0, ...o });

interface Task { bank: string; chapter: string; file: string; packs: string[]; count: number; ids: string[]; work_dir: string }

export class MockClaude implements ClaudeRunner {
  calls: Step[] = [];
  async run(step: Step): Promise<StepResult> {
    this.calls.push(step);
    if (process.env.MOCK_FAIL_STEP === step.label) return result({ ok: false, subtype: "error_during_execution", errors: ["mock failure"] });
    if (process.env.MOCK_BUDGET_STEP === step.label) return result({ ok: false, subtype: "error_max_budget_usd", costUsd: step.maxBudgetUsd, errors: ["budget"] });
    switch (step.label) {
      case "rationale": {
        const c = readBlock<{ key: string; parts: Record<string, number> }[]>(step.prompt, "CANDIDATES") || [];
        return result({ structured: { items: c.map(x => ({ key: x.key, rationale: `Mock: ranked on demand ${x.parts.demand ?? "-"} and gap ${x.parts.gap ?? "-"}.` })) } });
      }
      case "triage": {
        const r = readBlock<{ name: string }>(step.prompt, "REQUEST")!;
        const fake = /fake|xyz/i.test(r.name);
        return result({ structured: { real_exam: !fake, official_syllabus: !fake, conducting_body: fake ? "" : "Mock board", syllabus_url: fake ? "" : "https://example.org/syllabus",
          suggested_pack_id: r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || "exam", reason: fake ? "We couldn't find a public exam by this name with an official syllabus." : "A public exam with an official syllabus." } });
      }
      case "author": return this.author(step);
      case "fix": return this.fix(step);
      case "solver": return this.solver(step);
      case "quality": {
        const t = readBlock<{ ids: string[] }>(step.prompt, "ITEMS")!;
        return result({ structured: { verdict: "PASS", items: t.ids.map(id => ({ id, result: "pass" })), report: "reports/content/mock-quality.md" } });
      }
      case "copyright": {
        const t = readBlock<{ ids: string[] }>(step.prompt, "ITEMS")!;
        return result({ structured: { verdict: "clear", items: t.ids.map(id => ({ id, class: "none" })), report: "reports/content/originality/mock.md" } });
      }
      case "factcheck": {
        const t = readBlock<{ ids: string[] }>(step.prompt, "ITEMS")!;
        return result({ structured: { items: t.ids.map(id => ({ id, pass: true })), report: "reports/content/factcheck/mock.md" } });
      }
      case "analyst": return this.analyst(step);
      default: return result({ ok: false, subtype: "error_during_execution", errors: ["mock: unknown step " + step.label] });
    }
  }

  private author(step: Step): StepResult {
    const t = readBlock<Task>(step.prompt, "TASK")!;
    const repo = step.cwd;
    const syl = JSON.parse(fs.readFileSync(path.join(repo, "content", t.bank, "syllabus.json"), "utf8"));
    const ch = (syl.chapters as { id: string; topics: { id: string; in?: string[] }[] }[]).find(c => c.id === t.chapter);
    if (!ch) return result({ ok: false, subtype: "error_during_execution", errors: ["no chapter " + t.chapter] });
    const topic = ch.topics.find(x => !x.in || t.packs.some(p => x.in!.includes(p))) || ch.topics[0];
    const packs = t.packs.filter(p => !topic.in || topic.in.includes(p)).filter(p => p !== "jee-adv");
    const n = Math.min(t.count, 4);
    const ids = t.ids.slice(0, n);   // minted by the harness: the agent has no shell
    const keys: Record<string, string> = fs.existsSync(path.join(t.work_dir, "mock-keys.json")) ? JSON.parse(fs.readFileSync(path.join(t.work_dir, "mock-keys.json"), "utf8")) : {};
    const lines: string[] = [];
    const words = ["amber", "basalt", "cobalt", "dahlia", "ember", "fjord", "garnet", "harbor"];
    ids.forEach((id, i) => {
      const tag = i === 1 ? " [mock:fix-me]" : i === 2 ? " [mock:always-wrong]" : "";
      const opts = [`Option ${words[i]} one`, `Option ${words[i]} two`, `Option ${words[i]} six`, `Option ${words[i]} ten`];
      const correct = i % 4;
      keys[id] = opts[correct];
      lines.push(JSON.stringify({
        id, bank: t.bank, rev: 1, origin: "authored", qtype: "mcq-single", set: null, syllabus: { topic: topic.id, alsoIn: [] },
        packs: Object.fromEntries((packs.length ? packs : [t.packs[0]]).map(p => [p, { level: "easy" }])),
        content: { en: { stem: `Mock item ${i + 1} for ${t.chapter} (${words[i]}): which option is the mock key?${tag}`, options: opts,
          explanation: `The mock key is the option written for this mock item, ${opts[correct].toLowerCase()}.`, why: ["", "", "", ""] } },
        key: { correct: [correct] }, math: "katex", fig: null,
        difficulty: { label: "easy", toughness: 2, irt: { a: null, b: null, c: null, source: "prior", n: 0 } },
        provenance: { sources: [{ kind: "original", ref: "Mock item written by the MOCK_CLAUDE author (tests only)" }], pyq: null, asOf: null, validUntil: null },
        review: { status: "draft", log: [] }, revisions: [], renamedFrom: [], retired: null, notes: "mock",
      }));
    });
    const file = path.join(repo, t.file);
    const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    fs.writeFileSync(file, (prev && !prev.endsWith("\n") ? prev + "\n" : prev) + lines.join("\n") + "\n");
    fs.mkdirSync(t.work_dir, { recursive: true });
    fs.writeFileSync(path.join(t.work_dir, "mock-keys.json"), JSON.stringify(keys));
    return result({ structured: { item_ids: ids, notes: "mock batch" } });
  }

  private fix(step: Step): StepResult {
    const failed = readBlock<{ id: string }[]>(step.prompt, "FAILED") || [];
    const m = /for the batch in (\S+)\./.exec(step.prompt);
    const file = path.join(step.cwd, m ? m[1] : "");
    if (!m || !fs.existsSync(file)) return result({ structured: { item_ids: [] } });
    const items = readItems(file);
    const changed: string[] = [];
    for (const it of items) {
      const en = it.content.en as { stem: string };
      if (failed.some(f => f.id === it.id) && en.stem.includes("[mock:fix-me]")) { en.stem = en.stem.replace(" [mock:fix-me]", " (fixed)"); changed.push(it.id); }
    }
    fs.writeFileSync(file, items.map(i => JSON.stringify(i)).join("\n") + "\n");
    return result({ structured: { item_ids: changed } });
  }

  private solver(step: Step): StepResult {
    const lines = fs.readFileSync(path.join(step.cwd, "items.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
    const keyFile = [path.join(path.dirname(step.cwd), "mock-keys.json"), path.join(path.dirname(path.dirname(step.cwd)), "mock-keys.json")].find(f => fs.existsSync(f)) || "";
    const keys: Record<string, string> = keyFile ? JSON.parse(fs.readFileSync(keyFile, "utf8")) : {};
    // The real solver sees only its own folder; the mock reads the keys the mock author left outside the repo.
    const answers = lines.map((it: { id: string; content: { en: { stem: string; options: string[] } } }) => {
      const opts = it.content.en.options;
      const wrong = /\[mock:(fix-me|always-wrong)\]/.test(it.content.en.stem);
      const k = keys[it.id];
      return { id: it.id, choices: [wrong ? opts.find(o => o !== k) : k].filter(Boolean) as string[], verdict: "answered", reason: wrong ? "mock: a different answer" : "mock" };
    });
    return result({ structured: { answers } });
  }

  private analyst(step: Step): StepResult {
    const r = readBlock<{ name: string; suggested_pack_id: string }>(step.prompt, "REQUEST")!;
    const id = r.suggested_pack_id;
    const repo = step.cwd;
    const pj = JSON.parse(fs.readFileSync(path.join(repo, "packs", "upsc-pre", "pack.json"), "utf8"));
    pj.id = id; pj.status = "beta";
    // Like a careful analyst: plain text only (the harness's schema refuses < > ` and code-like sequences).
    const clean = (v: unknown): unknown => typeof v === "string" ? v.replace(/=>/g, "gives").replace(/[<>`]/g, "") : Array.isArray(v) ? v.map(clean) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;
    Object.assign(pj, clean(pj));
    if (pj.names) for (const k of Object.keys(pj.names)) if (typeof pj.names[k] === "object") pj.names[k] = { en: r.name }; else pj.names[k] = r.name;
    if (process.env.MOCK_PACK_INJECT) pj.names = { ...pj.names, en: process.env.MOCK_PACK_INJECT };
    fs.mkdirSync(path.join(repo, "packs", id), { recursive: true });
    fs.writeFileSync(path.join(repo, "packs", id, "pack.json"), JSON.stringify(pj, null, 2) + "\n");
    fs.writeFileSync(path.join(repo, "packs", id, "facts.md"), `# ${r.name}\n\nMock facts file (tests only).\n`);
    return result({ structured: { pack_id: id, new_banks: [], notes: "mock pack" } });
  }
}
