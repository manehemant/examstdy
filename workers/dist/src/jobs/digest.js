/*
 * Job "digest" (07:00 India time = 01:30 UTC): one email to DIGEST_TO through
 * Resend: batches waiting for approval (summary and 2 samples each), AI spend
 * against the cap, today's top priorities, exam requests checked since the
 * last digest, failed publishes, and a link to admin.html#approvals. With
 * nothing new it sends a short note only when DIGEST_SEND_EMPTY=1 (default:
 * skip). No AI calls.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { withRun } from "./common.js";
import { renderDigest, digestIsEmpty } from "../digest-render.js";
import { addDays, istDay, writeFile } from "../util.js";
import { focusLine } from "../scoring.js";
import { RestPyqStore } from "../pyq-db.js";
// brand.js sets globalThis.SATPREP_BRAND (it works as a classic script and as a module).
export async function loadBrand(file) {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const candidates = [file, path.resolve(here, "../../../supabase/functions/_shared/brand.js"), path.resolve(here, "../../../../supabase/functions/_shared/brand.js"), "/app/shared/brand.js"].filter(Boolean);
    const found = candidates.find(f => fs.existsSync(f));
    if (!found)
        throw new Error("brand.js not found (set BRAND_JS)");
    await import(pathToFileURL(found).href);
    const b = globalThis.SATPREP_BRAND;
    return { name: b.name, mark: b.mark, trademarkLine: b.trademarkLine, trademarkEmailLines: [...b.trademarkEmailLines], trademarksUrl: b.trademarksUrl };
}
export async function collectDigest(deps) {
    const { db, cfg } = deps;
    const now = deps.now();
    const day = istDay(now);
    const since = new Date(now.getTime() - 24 * 3600e3).toISOString();
    const failed = (await db.listBatches(["failed"])).filter(b => (b.publish_started_at || b.created_at) >= since);
    const triaged = (await db.examRequests(["building", "rejected", "review", "queued"])).filter(r => (r.status_at || "") >= since && (r.status !== "queued" || String(r.reason || "").startsWith("on hold:")))
        .map(r => ({ name: r.name, status: r.status === "queued" ? "real exam, on hold" : r.status, reason: r.status === "rejected" ? r.reason || null : null }));
    return {
        day, pending: await db.listBatches(["pending_approval"]), failed, triaged,
        spendToday: await db.spend(day), spendYesterday: await db.spend(addDays(day, -1)), capUsd: cfg.dailyBudgetUsd,
        priorities: (await db.priorities(day)).filter(p => p.status !== "skipped"), runs: await db.runs(since), approvalsUrl: cfg.siteUrl + "admin.html#approvals",
        focus: focusLine(cfg.focusWeights) + (cfg.newExams ? "; new exams on" : "; new exams on hold"),
        pyq: await pyqSummary(deps),
    };
}
// PYQ Management's waiting projects (Supabase only; a fixture or a failed read leaves the section out).
async function pyqSummary(deps) {
    const { cfg } = deps;
    if (cfg.fixture || !cfg.supabaseUrl || !cfg.supabaseKey)
        return null;
    try {
        return { ...(await new RestPyqStore(cfg.supabaseUrl, cfg.supabaseKey).digestSummary()), url: cfg.siteUrl + "admin.html#pyq" };
    }
    catch (e) {
        deps.log.warn("PYQ digest section: " + e.message);
        return null;
    }
}
export async function digest(deps) {
    return withRun("digest", deps, async (ctx) => {
        const { cfg, log } = ctx;
        const data = await collectDigest(ctx);
        if (digestIsEmpty(data) && !cfg.digestSendEmpty)
            return { status: "skipped", summary: "Nothing new to approve: no email (DIGEST_SEND_EMPTY is off)." };
        const mail = renderDigest(data, await loadBrand(cfg.brandJs));
        if (ctx.dryRun) {
            const base = path.join(cfg.workDir, `digest-${data.day}`);
            writeFile(base + ".html", mail.html);
            writeFile(base + ".txt", mail.subject + "\n\n" + mail.text);
            log.info(`dry run: would email ${cfg.digestTo}: ${mail.subject} (written to ${base}.html)`);
            return { status: "ok", summary: `Dry run: digest written (${data.pending.length} pending).`, data: { subject: mail.subject, file: base + ".html" } };
        }
        const r = await ctx.mail.send({ to: cfg.digestTo, from: cfg.digestFrom, subject: mail.subject, text: mail.text, html: mail.html });
        return { status: "ok", summary: `Digest sent: ${mail.subject}` + (r.id ? ` (Resend ${r.id})` : ""), data: { subject: mail.subject } };
    });
}
// Resend (https://resend.com/docs/api-reference/emails/send-email), as supabase/functions/_shared/util.ts sends.
export function resendMailer(key, fetchImpl = fetch) {
    return {
        async send(m) {
            if (!key)
                throw new Error("RESEND_API_KEY is not set");
            const res = await fetchImpl("https://api.resend.com/emails", {
                method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
                body: JSON.stringify({ from: m.from, to: [m.to], subject: m.subject, text: m.text, html: m.html }),
            });
            const body = await res.text();
            if (!res.ok)
                throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
            try {
                return { id: String(JSON.parse(body).id || "") };
            }
            catch {
                return {};
            }
        },
    };
}
