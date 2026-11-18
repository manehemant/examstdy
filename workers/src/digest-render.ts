/*
 * The 07:00 digest email (pure: data in, { subject, text, html } out). It
 * follows the conventions of supabase/functions/_shared/templates.js: inline
 * styles only, no images, no tracking pixels and no link tracking, the logo
 * square with the brand's mark, and the footer's trademark line with the full
 * notice's address (brand.js trademarkLine, trademarkEmailLines, trademarksUrl).
 * There are no approve links: the owner decides in admin.html#approvals.
 * Every value is escaped; item text is shown as written (maths as its source).
 */
import type { Batch, Priority, RunRow, Sample } from "./db.js";

export interface Brand { name: string; mark: string; trademarkLine: string; trademarkEmailLines: string[]; trademarksUrl: string }
export interface DigestData {
  day: string;                       // the India day the digest is for
  pending: Batch[];                  // waiting for the owner
  spendToday: number; spendYesterday: number; capUsd: number;
  priorities: Priority[];            // today's top
  triaged: { name: string; status: string; reason: string | null }[];
  runs: RunRow[];                    // since yesterday's digest
  failed: Batch[];                   // publishes that failed since yesterday
  approvalsUrl: string;
  focus?: string;                    // "Focus: UPSC and MPSC, then GRE; ..."
}

export const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const usd = (n: number) => "$" + (Number(n) || 0).toFixed(2);
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function keyText(s: Sample): string {
  if (Array.isArray(s.key) && s.options.length && (s.key as unknown[]).every(k => Number.isInteger(k))) return (s.key as number[]).map(k => `${LETTERS[k]} (${s.options[k] ?? "?"})`).join(", ");
  return JSON.stringify(s.key);
}
function sampleText(s: Sample): string[] {
  return [`  ${s.id} (${s.qtype})`, `  ${s.stem.replace(/\s+/g, " ")}`]
    .concat((s.statements || []).map((x, i) => `    ${i + 1}. ${x}`))
    .concat(s.options.map((o, i) => `    ${LETTERS[i]}. ${o}`))
    .concat([`  Key: ${keyText(s)}`, `  Explanation: ${s.explanation.replace(/\s+/g, " ").slice(0, 600)}`]);
}
function sampleHtml(s: Sample): string {
  const li = (x: string) => `<li style="margin:2px 0">${esc(x)}</li>`;
  return `<div style="border:1px solid #ececf5;border-radius:10px;padding:10px 12px;margin:8px 0">
<p style="font-size:12px;color:#6e6985;margin:0 0 6px">${esc(s.id)} · ${esc(s.qtype)}</p>
<p style="font-size:14px;line-height:1.5;margin:0 0 6px;white-space:pre-wrap">${esc(s.stem)}</p>
${s.statements && s.statements.length ? `<ol style="font-size:14px;margin:0 0 6px;padding-left:20px">${s.statements.map(li).join("")}</ol>` : ""}
${s.options.length ? `<ol type="A" style="font-size:14px;margin:0 0 6px;padding-left:20px">${s.options.map(li).join("")}</ol>` : ""}
<p style="font-size:13px;margin:0 0 4px"><b>Key:</b> ${esc(keyText(s))}</p>
<p style="font-size:13px;line-height:1.5;margin:0;color:#3b3758">${esc(s.explanation.slice(0, 800))}</p></div>`;
}
const batchTitle = (b: Batch) => b.kind === "new-exam" ? `New exam ${b.summary.request_name || b.pack_id}${b.chapter ? ", first chapter " + b.chapter : ""}` : `${b.chapter} (${b.bank})`;
const batchLine = (b: Batch) => {
  const s = b.summary || {};
  return `${s.items_added ?? 0} item(s) for ${(s.packs || []).join(", ") || "-"}; blind solver ${b.solver_agreement === null ? "not compared" : Math.round(Number(b.solver_agreement) * 100) + "% agree"}; ` +
    `quality ${verdict(b, "quality")}, copyright ${verdict(b, "copyright")}${b.verdicts && (b.verdicts as Record<string, unknown>).factcheck ? ", fact-check " + verdict(b, "factcheck") : ""}; ` +
    `${(s.excluded || []).length} left out; ${s.fix_rounds ?? 0} fix round(s); cost ${usd(b.cost_usd)}.`;
};
function verdict(b: Batch, k: string): string {
  const v = (b.verdicts || {})[k] as { verdict?: string } | string | undefined;
  return typeof v === "string" ? v : v && v.verdict ? String(v.verdict) : "-";
}

export function digestIsEmpty(d: DigestData): boolean { return d.pending.length === 0 && d.failed.length === 0 && d.triaged.length === 0; }

export function renderDigest(d: DigestData, brand: Brand): { subject: string; text: string; html: string } {
  const n = d.pending.length;
  const subject = n ? `${n} content batch${n === 1 ? "" : "es"} to approve (${brand.name}, ${d.day})` : `Nothing to approve today (${brand.name}, ${d.day})`;
  const spend = `AI spend: ${usd(d.spendToday)} so far today (India time) and ${usd(d.spendYesterday)} yesterday, against a cap of ${usd(d.capUsd)} a day.`;
  const T: string[] = [n ? `${n} batch${n === 1 ? " is" : "es are"} waiting for your approval.` : "No batch is waiting for your approval.",
    `Approve or reject them in the admin dashboard: ${d.approvalsUrl}`, "", spend, ...(d.focus ? [d.focus + "."] : []), ""];
  const H: string[] = [];
  H.push(`<p style="font-size:15px;line-height:1.55;margin:0 0 12px">${esc(T[0])} Approve or reject ${n === 1 ? "it" : "them"} in the admin dashboard; nothing is published before you do.</p>`);
  H.push(`<p style="margin:16px 0"><a href="${esc(d.approvalsUrl)}" style="display:inline-block;background:#1e1b3a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">Open Approvals</a></p>`);
  H.push(`<p style="font-size:14px;line-height:1.55;margin:0 0 12px">${esc(spend)}</p>`);
  if (d.focus) H.push(`<p style="font-size:14px;line-height:1.55;margin:0 0 12px" data-focus>${esc(d.focus)}.</p>`);
  if (n) {
    T.push("Waiting for approval:");
    H.push(`<h2 style="font-size:16px;margin:18px 0 6px">Waiting for approval</h2>`);
    for (const b of d.pending) {
      T.push("", `* ${batchTitle(b)}`, `  ${batchLine(b)}`, `  Branch: ${b.branch}`);
      H.push(`<h3 style="font-size:15px;margin:14px 0 4px">${esc(batchTitle(b))}</h3><p style="font-size:13px;line-height:1.5;margin:0 0 4px;color:#3b3758">${esc(batchLine(b))}</p>` +
        `<p style="font-size:12px;color:#6e6985;margin:0 0 4px">Branch ${esc(b.branch)}</p>`);
      const ex = (b.summary.excluded || []).slice(0, 5);
      if (ex.length) { T.push("  Left out: " + ex.map(x => `${x.id} (${x.reason})`).join("; ")); H.push(`<p style="font-size:12px;color:#6e6985;margin:0 0 4px">Left out: ${esc(ex.map(x => `${x.id} (${x.reason})`).join("; "))}</p>`); }
      for (const s of (b.samples || []).slice(0, 2)) { T.push(...sampleText(s)); H.push(sampleHtml(s)); }
    }
    T.push("");
  }
  if (d.failed.length) {
    T.push("Publishing failed (nothing was pushed):", ...d.failed.map(b => `* ${batchTitle(b)}: ${b.fail_reason || "failed"}`), "");
    H.push(`<h2 style="font-size:16px;margin:18px 0 6px">Publishing failed</h2><p style="font-size:13px;margin:0 0 6px;color:#3b3758">Nothing was pushed for these. You can approve a failed batch again to retry.</p>` +
      `<ul style="font-size:13px;line-height:1.5;padding-left:18px;margin:0 0 8px">${d.failed.map(b => `<li>${esc(batchTitle(b))}: ${esc(b.fail_reason || "failed")}</li>`).join("")}</ul>`);
  }
  if (d.priorities.length) {
    const fw = (p: { parts: Record<string, number> }) => p.parts && p.parts.focus !== undefined ? `, focus ${p.parts.focus}` : "";
    T.push("Top priorities tonight:", ...d.priorities.slice(0, 5).map(p => `${p.rank}. ${p.kind === "chapter" ? p.chapter : "new exam"} (score ${Number(p.score).toFixed(2)}${fw(p)}, ${p.status}): ${p.rationale}`), "");
    H.push(`<h2 style="font-size:16px;margin:18px 0 6px">Top priorities</h2><ol style="font-size:13px;line-height:1.5;padding-left:20px;margin:0 0 8px">` +
      d.priorities.slice(0, 5).map(p => `<li>${esc(p.kind === "chapter" ? p.chapter : "New exam")} <span style="color:#6e6985">(score ${esc(Number(p.score).toFixed(2))}${esc(fw(p))}, ${esc(p.status)})</span>: ${esc(p.rationale)}</li>`).join("") + `</ol>`);
  }
  T.push(d.triaged.length ? "Exam requests checked:" : "No exam requests were checked.");
  if (d.triaged.length) {
    T.push(...d.triaged.map(t => `* ${t.name}: ${t.status}${t.reason ? " (" + t.reason + ")" : ""}`));
    H.push(`<h2 style="font-size:16px;margin:18px 0 6px">Exam requests checked</h2><ul style="font-size:13px;line-height:1.5;padding-left:18px;margin:0 0 8px">` +
      d.triaged.map(t => `<li>${esc(t.name)}: ${esc(t.status)}${t.reason ? " (" + esc(t.reason) + ")" : ""}</li>`).join("") + `</ul>`);
  }
  const runs = d.runs.map(r => `${r.job} ${r.status} ${usd(r.cost_usd)}`).join(", ");
  if (runs) { T.push("", "Runs: " + runs); H.push(`<p style="font-size:12px;color:#6e6985;margin:12px 0 0">Runs: ${esc(runs)}</p>`); }
  T.push("", "Sent by the content agents (workers/ on Render). Approve only in the dashboard: this email has no approve links.", "", ...brand.trademarkEmailLines);

  const footer = [esc("Sent by the content agents. This email has no approve links: decisions are made only in the dashboard."),
    esc(brand.trademarkLine) + ` Trademarks and disclaimers: <a href="${esc(brand.trademarksUrl)}" style="color:#6e6985">${esc(brand.trademarksUrl)}</a>`];
  const html = `<!doctype html><html><body style="margin:0;background:#fafafd;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e1b3a">
<div style="max-width:620px;margin:0 auto;padding:24px 16px">
<div style="font-weight:800;font-size:15px;margin-bottom:16px"><span style="display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:6px;background:#1e1b3a;color:#fff;margin-right:8px">${esc(brand.mark)}</span>${esc(brand.name)}</div>
<div style="background:#ffffff;border:1px solid #ececf5;border-radius:14px;padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${esc(n ? "Content to approve" : "Nothing to approve")}</h1>
${H.join("\n")}
</div>
<div style="font-size:12px;line-height:1.5;color:#6e6985;margin-top:16px">${footer.map(x => `<p style="margin:0 0 8px">${x}</p>`).join("")}</div>
</div></body></html>`;
  return { subject, text: T.join("\n"), html };
}
