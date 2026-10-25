// The confirmation email a parent gets once their consent is recorded, with
// the links to manage and withdraw it (templates.js consentFollowUpEmail):
//   card        straight after the card check (finishCardCheck), due at once
//   email_plus  the confirmatory email, 24 hours after the parent confirmed
// confirm_consent() sets consents.plus_due_at; this sends whatever is due.
// daily-report runs it every hour, so an email that couldn't be sent is
// tried again. Each one is claimed first (plus_sent_at), so two runs at once
// can't send it twice.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { consentFollowUpEmail } from "./templates.js";
import { parentLinks, sendEmail, siteUrl, sleep } from "./util.ts";

export async function sendConsentMails(admin: SupabaseClient, opts: { consentId?: string; now?: Date; gapMs?: number } = {}): Promise<number> {
  const now = (opts.now ?? new Date()).toISOString();
  const site = siteUrl();
  let q = admin.from("consents").select("id,user_id,parent_email,method,share_allowed,confirmed_at")
    .not("confirmed_at", "is", null).is("plus_sent_at", null).lte("plus_due_at", now).limit(200);
  if (opts.consentId) q = q.eq("id", opts.consentId);
  const { data: due } = await q;
  let sent = 0;
  for (const c of due ?? []) {
    const { data: claimed } = await admin.from("consents").update({ plus_sent_at: now }).eq("id", c.id).is("plus_sent_at", null).select("id");
    if (!claimed || !claimed.length) continue;
    const { data: parent } = await admin.from("parent_contacts").select("id")
      .eq("user_id", c.user_id).eq("kind", "parent").eq("email", c.parent_email).maybeSingle();
    const { data: u } = await admin.auth.admin.getUserById(c.user_id);
    if (!parent || !u?.user?.email) continue; // account gone meanwhile
    const msg = consentFollowUpEmail({
      studentEmail: u.user.email, confirmedAt: c.confirmed_at, method: c.method, shareAllowed: c.share_allowed === true,
      ...(await parentLinks(admin, site, parent.id)), // fresh one-use links
      privacyUrl: `${site}privacy.html`,
    });
    const res = await sendEmail({ to: c.parent_email, ...msg });
    if (res.error) await admin.from("consents").update({ plus_sent_at: null }).eq("id", c.id); // tried again next hour
    else sent++;
    if (opts.gapMs) await sleep(opts.gapMs);
  }
  return sent;
}
