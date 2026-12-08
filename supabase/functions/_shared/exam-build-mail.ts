// The exam builder's "ready" emails (20261118000004_exam_builder.sql). The
// hourly daily-report run calls notifyExamBuilds(): for every adult waiting
// on a request the owner set live (exam_build_due(): never a held or under-18
// account), it claims the email (exam_build_claim sets notified_at, so two
// runs at once never send it twice), sends it to the account's address
// through Resend (examReadyEmail, with the brand footer and trademark lines;
// the exam's name is the owner's curated live_name, which set_exam_build_status
// requires for 'live', never the visitor's text),
// then deletes the waiter. A send that fails is released (notified_at back
// to null) and tried again next hour. Then purge_exam_build_waiters() applies
// the retention: waiters 180 days after they were made, rate counts after 2 days.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { examReadyEmail } from "./templates.js";
import { sendEmail, siteUrl, sleep } from "./util.ts";

// The exam's page: its path (core/exam-router.js pathFor); SAT and GRE have none.
const NO_PATH = new Set(["sat", "gre"]);
export function examUrl(site: string, packId: string): string {
  return site + (NO_PATH.has(packId) ? "" : packId + "/");
}

export async function notifyExamBuilds(admin: SupabaseClient, opts: { gapMs?: number } = {}): Promise<{ due: number; sent: number; failed: number; purged: number }> {
  const out = { due: 0, sent: 0, failed: 0, purged: 0 };
  const site = siteUrl();
  const { data: due, error } = await admin.rpc("exam_build_due", { p_limit: 200 });
  if (error) console.error(`exam builds: couldn't list the due emails: ${error.message}`);
  for (const d of (Array.isArray(due) ? due : []) as { request_id: string; user_id: string; display_name: string; pack_id: string }[]) {
    out.due++;
    const { data: claimed } = await admin.rpc("exam_build_claim", { p_request: d.request_id, p_user: d.user_id });
    if (claimed !== true) continue;
    const { data: u } = await admin.auth.admin.getUserById(d.user_id);
    const to = u?.user?.email ?? null;
    // exam_build_due's display_name is live_name (required for live); the pack id only if a row predates that rule.
    const lang = u?.user?.user_metadata?.lang;
    const msg = examReadyEmail({ examName: d.display_name || d.pack_id, examUrl: examUrl(site, d.pack_id), privacyUrl: `${site}privacy.html`, lang: typeof lang === "string" ? lang : undefined });
    const sent = to ? await sendEmail({ to, ...msg }) : { error: "no email address" };
    if (sent.error) {
      await admin.from("exam_build_waiters").update({ notified_at: null }).eq("request_id", d.request_id).eq("user_id", d.user_id);
      console.error(`exam ready email not sent (${d.request_id}): ${sent.error}`);
      out.failed++;
    } else {
      await admin.from("exam_build_waiters").delete().eq("request_id", d.request_id).eq("user_id", d.user_id);
      out.sent++;
    }
    if (opts.gapMs) await sleep(opts.gapMs);
  }
  const { data: purged } = await admin.rpc("purge_exam_build_waiters").then((r) => r, () => ({ data: null }));
  out.purged = typeof purged === "number" ? purged : 0;
  return out;
}
