// Edge Function "daily-report" (deploy with --no-verify-jwt; called hourly by
// pg_cron, see migrations/20261012000003_schedule.sql). Requires the header
// x-cron-secret: <CRON_SECRET>.
//
// For every student whose local time is now REPORT_LOCAL_HOUR (default 7), whose
// account may sync (adult, or a parent confirmed), whose account isn't held
// (account_held(), 20261118000002_reports_skip_held.sql: while minor accounts
// are off, no report for an under-18, a child profile or a parent account),
// and who practised in the last 7 days: builds the summary of their previous
// local day from their "_digest" progress row and emails it to each recipient
// (contacts-core.js reportRecipients: confirmed and subscribed; the student's
// report switch covers the other adults, never the consenting parent). One
// report per contact per day (report_log). The parent's report lists who else gets it.
//
// Each run first sends the consent confirmation emails that are due
// (consents.plus_due_at; _shared/consent-mail.ts): for email plus the
// confirmatory email 24 hours after a parent confirmed, the second step of
// "email plus"; for a card check any confirmation that couldn't be sent at
// once. Then it retries card-check refunds that failed (_shared/stripe.ts);
// "refunds.stuck" in the answer means one needs the owner, and any refund
// that failed 3 times or more is emailed to OPS_ALERT_EMAIL ("refundAlert").
//
// It also deletes sign-ups never finished within a day (no birth year given;
// purge_unfinished_signups(), 20261118000003_purge_unfinished_signups.sql).
//
// It emails parents whose children's profiles need the coming identity check
// (families_to_notify(), 20261126000001_family_lock.sql: "identityNotices").
//
// And it sends the exam builder's "ready" emails: once to each adult who asked
// to be emailed about an exam the owner has set live, then removes that link
// (_shared/exam-build-mail.ts; waiters older than 180 days go too,
// 20261118000004_exam_builder.sql). "examBuilds" in the answer counts them.
//
// Testing: POST ?force=1 ignores the hour; &user=<uuid> limits it to one
// student; &dry=1 returns the summaries without sending or logging.
import { buildSummary, buildWeekSummary, addDays, localParts } from "../_shared/report-core.js";
import { childReportEmail, dailyReportEmail } from "../_shared/templates.js";
import { reportRecipients } from "../_shared/contacts-core.js";
import { adminClient, json, mintLink, parentLinks, sendEmail, siteUrl, sleep } from "../_shared/util.ts";
import { sendConsentMails } from "../_shared/consent-mail.ts";
import { alertStuckRefunds, retryRefunds } from "../_shared/stripe.ts";
import { notifyUnverifiedFamilies, retryChildConfirmations } from "../_shared/family-mail.ts";
import { notifyExamBuilds } from "../_shared/exam-build-mail.ts";

const PAGE = 500;
const SEND_GAP_MS = 550; // Resend's default limit is 2 requests per second

Deno.serve(async (req) => {
  const secret = Deno.env.get("CRON_SECRET") ?? "";
  if (!secret || req.headers.get("x-cron-secret") !== secret) return json(req, { error: "forbidden" }, 403);
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "1";
  const dry = url.searchParams.get("dry") === "1";
  const onlyUser = url.searchParams.get("user");
  const hour = Number(Deno.env.get("REPORT_LOCAL_HOUR") ?? "7");
  const site = siteUrl();
  const fnBase = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "") + "/functions/v1/links";
  const admin = adminClient();
  const now = new Date();
  const out = { students: 0, sent: 0, failed: 0, skipped: 0, held: 0, followUps: 0, refunds: { retried: 0, refunded: 0, stuck: 0 },
    refundAlert: { due: 0, alerted: 0 } as { due: number; alerted: number; error?: string }, dry: [] as unknown[] };

  if (!dry) {
    out.followUps = await sendConsentMails(admin, { now, gapMs: SEND_GAP_MS });
    out.refunds = await retryRefunds(admin);
    out.refundAlert = await alertStuckRefunds(admin, { now });
    // Razorpay webhook deliveries older than 30 days (P7; no personal data).
    await admin.rpc("purge_payment_events").then(() => null, () => null);
    // Parents' "child added" confirmations that couldn't be sent at once, and
    // add-child request ids older than a day (20261117000002_family_requests.sql).
    (out as Record<string, unknown>).childConfirmations = await retryChildConfirmations(admin, { now });
    await admin.rpc("purge_child_add_requests").then(() => null, () => null);
    // The identity check notice to parents before the re-verification cut-off (20261126000001).
    (out as Record<string, unknown>).identityNotices = await notifyUnverifiedFamilies(admin).catch((e) => ({ error: String(e) }));
    // Google or email-link sign-ups with no birth year after a day: among
    // them an under-18's whose deletion from the page failed.
    const { data: unfinished } = await admin.rpc("purge_unfinished_signups").then((r) => r, () => ({ data: null }));
    (out as Record<string, unknown>).unfinishedSignups = unfinished ?? 0;
    // Exams that went live: one email to each adult waiting for it, then the waiter goes.
    (out as Record<string, unknown>).examBuilds = await notifyExamBuilds(admin, { gapMs: SEND_GAP_MS })
      .catch((e) => ({ error: String(e) }));
  }

  for (let from = 0; ; from += PAGE) {
    // report_enabled isn't filtered here: it doesn't silence the consenting parent.
    let q = admin.from("profiles").select("id,timezone,report_enabled")
      .in("consent_status", ["not_required", "confirmed"]).order("id").range(from, from + PAGE - 1);
    if (onlyUser) q = q.eq("id", onlyUser);
    const { data: profiles, error } = await q;
    if (error) return json(req, { error: error.message, ...out }, 500);
    for (const p of profiles ?? []) {
      const local = localParts(now, p.timezone);
      if (!force && local.hour !== hour) continue;
      // Held (minor accounts off): no report. An error counts as held.
      const { data: held, error: heldErr } = await admin.rpc("account_held", { p_user: p.id });
      if (heldErr || held !== false) { out.held++; continue; }
      const day = addDays(local.day, -1);
      const { data: rows } = await admin.from("parent_contacts").select("id,email,kind,approval,confirmed_at,unsubscribed_at")
        .eq("user_id", p.id);
      const contacts = reportRecipients({
        reportEnabled: p.report_enabled !== false,
        contacts: (rows ?? []).map((c) => ({ ...c, confirmed: !!c.confirmed_at, unsubscribed: !!c.unsubscribed_at })),
      });
      if (contacts.length === 0) continue;
      const { data: digestRow } = await admin.from("progress").select("value").eq("user_id", p.id).eq("key", "_digest").maybeSingle();
      const summary = buildSummary(digestRow?.value ?? null, day);
      if (!summary.shouldSend) { out.skipped++; continue; }
      const { data: u } = await admin.auth.admin.getUserById(p.id);
      const studentEmail = u?.user?.email;
      if (!studentEmail) continue;
      out.students++;
      for (const c of contacts) {
        const build = (unsubscribeUrl: string, links: { manageUrl: string; revokeUrl: string } | null) => dailyReportEmail(summary, {
          studentEmail,
          appUrl: site,
          unsubscribeUrl,
          privacyUrl: `${site}privacy.html`,
          revokeUrl: links ? links.revokeUrl : null,
          manageUrl: links ? links.manageUrl : null,
          otherRecipients: c.kind === "parent" ? contacts.filter((x) => x.id !== c.id).map((x) => x.email) : undefined,
        });
        // A dry run writes nothing, so its links are placeholders.
        if (dry) { out.dry.push({ to: c.email, day, summary, subject: build(`${site}confirm.html?a=unsubscribe`, null).subject }); continue; }
        // Claim the report first; a second run finds the row and skips it.
        const { data: claim, error: claimErr } = await admin.from("report_log")
          .insert({ user_id: p.id, contact_id: c.id, report_day: day, status: "sending" }).select("id").single();
        if (claimErr || !claim) { out.skipped++; continue; }
        // Fresh links for this email: one-use manage and withdraw links for the
        // parent, and the unsubscribe link (reusable, also the one-click header).
        const minted = await (async () => {
          const unsub = await mintLink(admin, "unsubscribe", c.id);
          return { unsub, msg: build(`${site}confirm.html?a=unsubscribe#t=${unsub}`, c.kind === "parent" ? await parentLinks(admin, site, c.id) : null) };
        })().catch((e) => String(e));
        if (typeof minted === "string") {
          await admin.from("report_log").update({ status: "failed", error: minted.slice(0, 500) }).eq("id", claim.id);
          out.failed++;
          continue;
        }
        const { unsub, msg } = minted;
        const sent = await sendEmail({
          to: c.email, ...msg,
          headers: {
            "List-Unsubscribe": `<${fnBase}?action=unsubscribe&token=${unsub}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
        await admin.from("report_log").update(sent.error ? { status: "failed", error: sent.error.slice(0, 500) } : { status: "sent", provider_id: sent.id ?? null }).eq("id", claim.id);
        if (sent.error) out.failed++; else out.sent++;
        await sleep(SEND_GAP_MS);
      }
    }
    if (!profiles || profiles.length < PAGE) break;
  }

  // Child profiles (platform P4): to their parent only, daily or weekly
  // (Mondays, the week to Sunday) as the parent chose on their parent page,
  // where it is changed or stopped (no emailed unsubscribe link: the parent
  // is signed in there). One per child, day and frequency (child_report_log).
  const childOut = { children: 0, sent: 0, failed: 0, skipped: 0, held: 0 };
  for (let from = 0; ; from += PAGE) {
    let q = admin.from("child_profiles").select("id,user_id,parent_id,display_name,report_frequency")
      .neq("report_frequency", "off").order("id").range(from, from + PAGE - 1);
    if (onlyUser) q = q.eq("user_id", onlyUser);
    const { data: kids, error } = await q;
    if (error) return json(req, { error: error.message, ...out, childReports: childOut }, 500);
    for (const k of kids ?? []) {
      const { data: p } = await admin.from("profiles").select("timezone").eq("id", k.user_id).maybeSingle();
      const local = localParts(now, p?.timezone);
      if (!force && local.hour !== hour) continue;
      const weekly = k.report_frequency === "weekly";
      if (weekly && !force && new Date(local.day + "T12:00:00Z").getUTCDay() !== 1) continue;
      // Every child profile is held while minor accounts are off: no report to the parent.
      const { data: held, error: heldErr } = await admin.rpc("account_held", { p_user: k.user_id });
      if (heldErr || held !== false) { childOut.held++; continue; }
      const day = addDays(local.day, -1);
      const { data: digestRow } = await admin.from("progress").select("value").eq("user_id", k.user_id).eq("key", "_digest").maybeSingle();
      const s = weekly ? buildWeekSummary(digestRow?.value ?? null, day) : buildSummary(digestRow?.value ?? null, day);
      if (!s.shouldSend) { childOut.skipped++; continue; }
      const { data: par } = await admin.auth.admin.getUserById(k.parent_id);
      const to = par?.user?.email;
      if (!to) continue;
      childOut.children++;
      const msg = childReportEmail(s, { childName: k.display_name, appUrl: site, privacyUrl: `${site}privacy.html`, weekly });
      if (dry) { out.dry.push({ to, day, child: k.id, weekly, subject: msg.subject }); continue; }
      const { error: claimErr } = await admin.from("child_report_log").insert({ child_id: k.id, report_day: day, frequency: weekly ? "weekly" : "daily" });
      if (claimErr) { childOut.skipped++; continue; }
      const sent = await sendEmail({ to, ...msg });
      await admin.from("child_report_log").update({ status: sent.error ? "failed" : "sent" }).eq("child_id", k.id).eq("report_day", day).eq("frequency", weekly ? "weekly" : "daily");
      if (sent.error) childOut.failed++; else childOut.sent++;
      await sleep(SEND_GAP_MS);
    }
    if (!kids || kids.length < PAGE) break;
  }
  return json(req, { ...out, childReports: childOut });
});
