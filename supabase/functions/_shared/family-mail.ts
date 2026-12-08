// The parent's confirmation email when a child profile is added
// (childAddedEmail: the "plus" step of email_plus; 20261117000002_family_requests.sql).
// The "family" function sends it at once (sendChildConfirmation); the hourly
// daily-report run retries every one still unsent (retryChildConfirmations).
// Each send is claimed first (child_profiles.confirm_sent_at), so two runs at
// once never send it twice; a send that fails is released and tried again.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import "./family-core.js";
import { childAddedEmail, parentIdentityCheckEmail } from "./templates.js";
import { sendEmail, siteUrl } from "./util.ts";

// deno-lint-ignore no-explicit-any
const F = (globalThis as any).FAMILY_CORE;

// Resolves to true when the email went out now (false: not sent, or already sent).
export async function sendChildConfirmation(admin: SupabaseClient, childId: string, parentEmail?: string | null): Promise<boolean> {
  const { data: claimed } = await admin.from("child_profiles").update({ confirm_sent_at: new Date().toISOString() })
    .eq("id", childId).is("confirm_sent_at", null).select("id,parent_id,display_name,code,created_at");
  const c = claimed && claimed[0];
  if (!c) return false;
  let to = parentEmail || null;
  // The parent's language too (user_metadata.lang; templates.js writes Marathi for "mr").
  const { data: u } = await admin.auth.admin.getUserById(c.parent_id);
  if (!to) to = u?.user?.email ?? null;
  const lang = typeof u?.user?.user_metadata?.lang === "string" ? u.user.user_metadata.lang : undefined;
  // Links in emails always point at the configured site, never one a caller sends.
  const site = siteUrl();
  const msg = childAddedEmail({ childName: c.display_name, code: c.code ? F.formatCode(c.code) : null, addedAt: c.created_at, appUrl: site, privacyUrl: `${site}privacy.html`, lang });
  const sent = to ? await sendEmail({ to, ...msg }) : { error: "no parent email" };
  if (sent.error) {
    await admin.from("child_profiles").update({ confirm_sent_at: null }).eq("id", c.id);
    console.error(`child confirmation not sent (${c.id}): ${sent.error}`);
    return false;
  }
  return true;
}

// Every confirmation still unsent (older than a minute, so the first send has had its go).
export async function retryChildConfirmations(admin: SupabaseClient, opts: { now?: Date } = {}): Promise<{ due: number; sent: number }> {
  const before = new Date((opts.now ?? new Date()).getTime() - 60000).toISOString();
  const { data } = await admin.from("child_profiles").select("id").is("confirm_sent_at", null).lte("created_at", before).limit(200);
  let sent = 0;
  for (const r of data ?? []) if (await sendChildConfirmation(admin, r.id)) sent++;
  return { due: (data ?? []).length, sent };
}

// The identity check notice (20261126000001_family_lock.sql, families_to_notify()):
// one email per parent, recorded as sent (family_notice_sent) only when it went;
// purge_unverified_families() deletes nothing until 14 days after it.
export async function notifyUnverifiedFamilies(admin: SupabaseClient): Promise<{ due: number; sent: number }> {
  const { data } = await admin.rpc("families_to_notify");
  let sent = 0;
  const site = siteUrl();
  for (const r of (data ?? []) as Array<{ parent_id: string; email: string | null; verify_by: string; delete_after: string }>) {
    if (!r.email) continue;
    const msg = parentIdentityCheckEmail({ verifyBy: r.verify_by, deleteAfter: r.delete_after, appUrl: site, privacyUrl: `${site}privacy.html` });
    const res = await sendEmail({ to: r.email, ...msg });
    if (res.error) { console.error(`identity check notice not sent (${r.parent_id}): ${res.error}`); continue; }
    await admin.rpc("family_notice_sent", { p_parent: r.parent_id });
    sent++;
  }
  return { due: (data ?? []).length, sent };
}
