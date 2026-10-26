// @ts-check
/*
 * The emails the app sends itself (Supabase Auth sends the sign-up, sign-in
 * link and password emails from the templates set in its dashboard; see
 * supabase/README.md). Shared by the Edge Functions and the mock backend, so
 * the mock inbox shows exactly what a parent would get.
 *
 * Each function returns { subject, text, html }. HTML uses inline styles only
 * (mail clients drop <style>), no images, no tracking pixels and no link
 * tracking: links go straight to the app. Every email ends with the College
 * Board non-affiliation notice (brand.js).
 *
 * Links a consenting parent gets (fresh ones in every email; each works once
 * and for 7 days, used up only when the parent presses the page's button:
 * link_tokens in the schema, H1; the consent request's own link works until
 * the account is confirmed):
 *   manageUrl   confirm.html?a=manage#t=<token>: reports on/off, sharing
 *               off, approve or remove an adult, withdraw
 *   revokeUrl   confirm.html?a=revoke#t=<token>: withdraw and delete
 *   accessUrl   confirm.html?a=parent: ask for new links by email
 * Tokens go in the address's fragment (#t=…), which browsers never send to a
 * server, so they stay out of the web host's access logs. Approve and decline
 * links (contactApprovalEmail) last LINK_TTL_DAYS.approve (2) days.
 */
import "./brand.js";
import { LINK_TTL_DAYS } from "./contacts-core.js";

// Set by brand.js (imported above for that side effect).
const B = /** @type {{ name: string, mark: string, testsLine: string, trademarkNotice: string, operator: { privacyEmail: string }, markTest: (n: string) => string }} */ (
  /** @type {any} */ (globalThis).SATPREP_BRAND);

/** @param {unknown} s */
export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "2026-10-06" -> "Tuesday, October 6" */
export function formatDay(/** @type {string} */ day) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

const BRAND = B.name;
// A placeholder until the owner sets it in brand.js (privacy.html shows the same).
const PRIVACY_CONTACT = B.operator.privacyEmail;
// Same as consent.js CONSENT_NOTICE_VERSION (the unit test checks): saved with
// every consent. Change both whenever consentNotice() changes.
export const CONSENT_NOTICE_VERSION = "2026-10-c";

// The page where a parent asks for their links again, next to the privacy notice.
const accessUrlOf = (/** @type {string} */ privacyUrl) => String(privacyUrl).replace(/privacy\.html.*$/, "confirm.html?a=parent");
const footLink = (/** @type {string} */ url, /** @type {string} */ label) => `<a href="${esc(url)}" style="color:#6e6985">${esc(label)}</a>`;

/**
 * @param {{ heading: string, paragraphs: string[], button?: { label: string, url: string }, rowsHtml?: string, footer: string[] }} p
 *   paragraphs and footer lines are HTML (already escaped by the caller)
 */
function layout(p) {
  const btn = p.button
    ? `<p style="margin:24px 0"><a href="${esc(p.button.url)}" style="display:inline-block;background:#1e1b3a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">${esc(p.button.label)}</a></p>`
    : "";
  const footer = p.footer.concat([esc(B.trademarkNotice)]);
  return `<!doctype html><html><body style="margin:0;background:#fafafd;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e1b3a">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="font-weight:800;font-size:15px;margin-bottom:16px"><span style="display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:6px;background:#1e1b3a;color:#fff;margin-right:8px">${esc(B.mark)}</span>${esc(BRAND)}</div>
<div style="background:#ffffff;border:1px solid #ececf5;border-radius:14px;padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${esc(p.heading)}</h1>
${p.paragraphs.map(x => `<p style="font-size:15px;line-height:1.55;margin:0 0 12px">${x}</p>`).join("\n")}
${p.rowsHtml || ""}
${btn}
</div>
<div style="font-size:12px;line-height:1.5;color:#6e6985;margin-top:16px">${footer.map(x => `<p style="margin:0 0 8px">${x}</p>`).join("")}</div>
</div></body></html>`;
}
// The plain-text version's last lines.
const textEnd = () => ["", B.trademarkNotice];

/**
 * The notice a parent reads before consenting (COPPA 312.4(c)(1); GDPR Art.
 * 8 / 13; DPDP s.5): in the consent email and on the consent page
 * (confirm.html shows it from the "links" preview). Plain text items.
 * card: US families (COPPA); the only method that allows sharing with other
 * adults. email_plus: everyone else; no sharing at all.
 * @param {{ studentEmail: string, consentAge: number, countryName: string, method: string, privacyUrl: string, accessUrl?: string }} p
 * @returns {{ title: string, text: string }[]}
 */
export function consentNotice(p) {
  const card = p.method === "card";
  const accessUrl = p.accessUrl || accessUrlOf(p.privacyUrl);
  const how = card
    ? `To meet US law (COPPA) for children under 13, we check that you're the parent with a USD 0.50 payment by credit or debit card, which we refund straight away. Your card provider shows you the payment and the refund. Stripe handles the payment on its own page: we never see or store card details, and Stripe keeps its own record of the payment under its own rules (see our privacy notice). As soon as the check has worked, we email you a confirmation with the link to withdraw.`
    : `Confirm with the button. About a day later we email you again to say consent was given and how to withdraw it, so you can tell us if it wasn't you.`;
  return [
    { title: "What we collect", text: `Your child's email address, birth year, country, grade and time zone; their practice answers and scores; and their study time. We also keep your email address, to ask you and to send you reports. Our hosting and email providers also log IP addresses for security.` },
    { title: "Why", text: `To run their account: to save their progress so they can use any device, to adapt practice to them, and to email you a short daily progress report. We don't show ads, sell data or use trackers.` },
    card
      ? { title: "Who sees their progress", text: `You, and only the tutors or teachers you approve. Your child can ask to share their progress with an adult; we then email you to approve or decline that person, and nothing is sent to them unless you approve. An approved adult gets your child's email address and a daily report (questions answered, accuracy, study time, streak and estimated score). Your own reports list everyone else who gets them.` }
      : { title: "Who sees their progress", text: `Only you: we email you a short daily progress report. Your child can't share their progress with anyone else (such as a tutor or teacher), and we don't share it with anyone.` },
    ...(card ? [{ title: "Your choice about sharing", text: `You can agree to the account without allowing any sharing. Leave "Allow my child to share progress with tutors or teachers I approve" unticked and your child can't ask to share with anyone. If you allow it, you can turn it off again later, or remove one person, from the link in your reports, without deleting the account. This choice is final for this account: if you leave sharing off, or turn it off later, it can't be turned on again.` }] : []),
    { title: "Review, download or delete", text: `Your child can download or delete their data at any time in ${BRAND} (Settings, then Account). You can ask us to review, download or delete your child's data by writing to ${PRIVACY_CONTACT}; we check that you're the parent first.` },
    { title: "Withdraw", text: `You can withdraw your consent at any time with the "Withdraw consent and delete the account" link in the confirmation email we send you after you confirm and in every daily report. For your safety each of these links works once and for 7 days; every email brings new ones, and at ${accessUrl} you can enter your email address and we send you new links at any time. Withdrawing deletes the account and its progress. We keep only a minimal record that consent was given and withdrawn, without names or email addresses. You can also stop your daily reports from the same links without withdrawing.` },
    { title: "If you don't agree", text: `Ignore this email. We won't collect, use or share anything more from your child. The account, which holds only their email, birth year, country, grade and time zone and your email address so we could ask you, is deleted automatically after 30 days. This request works for 7 days.` },
    { title: "How you confirm", text: how },
    { title: "Questions", text: `Write to ${PRIVACY_CONTACT}. Our privacy notice: ${p.privacyUrl}` },
  ];
}

/**
 * Sent to the parent a student under their country's consent age named at sign-up.
 * @param {{ studentEmail: string, confirmUrl: string, privacyUrl: string, consentAge: number, countryName: string, method?: string }} p
 */
export function consentRequestEmail(p) {
  const method = p.method || "email_plus";
  const subject = `Please confirm your child's ${BRAND} account`;
  const intro = `Someone signed up for ${BRAND}, a practice app for ${B.testsLine} tests, with the email ${p.studentEmail} and gave this address as their parent or guardian's.`;
  const why = `Because they told us they may be under ${p.consentAge} (the age for consent in ${p.countryName}), we need a parent or guardian to agree before we store their practice progress on our servers. Please read what you'd agree to:`;
  const notice = consentNotice({ ...p, method });
  const label = method === "card" ? "Review and continue to the card check" : "Review and confirm";
  const once = `The link below works for 7 days, until you've confirmed. Opening it changes nothing: the page waits for you to press its buttons.`;
  const text = [intro, "", why, "", ...notice.flatMap(n => [`${n.title}: ${n.text}`, ""]), once, `${label}: ${p.confirmUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Please confirm your child's account",
    paragraphs: [esc(intro), esc(why), ...notice.map(n => `<b>${esc(n.title)}.</b> ${esc(n.text)}`), esc(once)],
    button: { label, url: p.confirmUrl },
    footer: [footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * The confirmation a parent gets once consent is recorded, with the links to
 * manage and withdraw it. card: sent straight after the card check. email
 * plus: the confirmatory email, about a day after the parent confirmed, with
 * the revocation notice (the second step of email plus).
 * @param {{ studentEmail: string, confirmedAt: string, revokeUrl: string, manageUrl?: string, privacyUrl: string, method?: string, shareAllowed?: boolean }} p
 */
export function consentFollowUpEmail(p) {
  const card = p.method === "card";
  const when = formatDay(String(p.confirmedAt).slice(0, 10));
  const manageUrl = p.manageUrl || p.revokeUrl.replace("a=revoke", "a=manage");
  const accessUrl = accessUrlOf(p.privacyUrl);
  const subject = `You confirmed your child's ${BRAND} account`;
  const intro = card
    ? `On ${when}, you confirmed with a card check that ${p.studentEmail} may use ${BRAND}, as their parent or guardian. We refund the USD 0.50 payment straight away (your card provider may show both the payment and the refund). Their practice progress now saves to their account, and this address gets a short daily progress report.`
    : `On ${when}, someone using this email address gave consent for ${p.studentEmail} to use ${BRAND}, as their parent or guardian. Their practice progress now saves to their account, and this address gets a short daily progress report.`;
  const sharing = card
    ? (p.shareAllowed ? `You allowed sharing: we email you to approve or decline each tutor or teacher your child asks for. You can turn sharing off, or remove a person, at any time.` : `You didn't allow sharing: only you get reports.`)
    : `Only you get reports: your child's progress isn't shared with anyone else.`;
  const ok = card ? `Below are your links to manage and withdraw consent. For your safety each works once and for 7 days; every daily report brings new ones.` : `If that was you, there's nothing to do.`;
  const revoke = card
    ? `You can withdraw your consent at any time: use the button below or the "Withdraw consent and delete the account" link in any report. That deletes the account and its progress. To stop the reports or change sharing without deleting anything, use "Manage your consent".`
    : `If it wasn't you, or you change your mind, you can revoke the consent you gave in response to our earlier email at any time: use the button below or the "Withdraw consent and delete the account" link in any report. That deletes the account and its progress. To stop the reports without deleting anything, use "Manage your consent".`;
  const lost = `Lost this email, or a link has been used or expired? Get new links at ${accessUrl}.`;
  const text = [intro, "", sharing, "", ok, "", revoke, "", `Withdraw consent and delete the account: ${p.revokeUrl}`, `Manage your consent: ${manageUrl}`, "", lost, "",
    `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: card ? "Your consent is recorded" : "Consent was given",
    paragraphs: [esc(intro), esc(sharing), esc(ok), esc(revoke), footLink(manageUrl, "Manage your consent")],
    button: { label: "Withdraw consent and delete the account", url: p.revokeUrl },
    footer: [esc(lost), `Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * A parent asked for their links again (confirm.html?a=parent). One entry per
 * child account this address consented for.
 * @param {{ accounts: { studentEmail: string, manageUrl: string, revokeUrl: string }[], privacyUrl: string }} p
 */
export function parentAccessEmail(p) {
  const subject = `Your links to manage your child's ${BRAND} account`;
  const intro = `You (or someone who knows your email address) asked for the links to manage the consent you gave for your child's ${BRAND} account. If it wasn't you, ignore this email: nothing has changed. For your safety each link works once and for 7 days; you can ask for new ones at any time.`;
  const lines = p.accounts.map(a => `${a.studentEmail}: manage your consent (reports, sharing): ${a.manageUrl} · withdraw consent and delete the account: ${a.revokeUrl}`);
  const text = [intro, "", ...lines, "", `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Your links",
    paragraphs: [esc(intro), ...p.accounts.map(a => `<b>${esc(a.studentEmail)}</b>: <a href="${esc(a.manageUrl)}" style="color:#4a4570">Manage your consent</a> · <a href="${esc(a.revokeUrl)}" style="color:#4a4570">Withdraw consent and delete the account</a>`)],
    button: p.accounts.length === 1 ? { label: "Manage your consent", url: p.accounts[0].manageUrl } : undefined,
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * To the owner (OPS_ALERT_EMAIL), not to a family: card-check refunds that
 * keep failing (_shared/stripe.ts alertStuckRefunds, F-R3). Holds Stripe's
 * payment references only, no names or emails.
 * @param {{ rows: { paymentIntent: string, createdAt: string, attempts: number, lastError: string }[], maxAttempts: number }} p
 */
export function refundAlertEmail(p) {
  const n = p.rows.length;
  const subject = `Action needed: ${n} card check refund${n === 1 ? "" : "s"} failed (${BRAND})`;
  const intro = `${n === 1 ? "A parent's USD 0.50 card check has" : n + " parents' USD 0.50 card checks have"} not been refunded: Stripe refused the refund several times. Every page promises the refund straight away.`;
  const todo = `Refund each payment by hand in the Stripe dashboard (Payments, search for the payment intent), then delete its row: delete from public.card_refunds where payment_intent = '<id>'. Retries stop after ${p.maxAttempts} tries. Until the row is gone, this email comes again once a day.`;
  const lines = p.rows.map(r => `${r.paymentIntent}: ${r.attempts} failed tries since ${r.createdAt}; last error: ${r.lastError || "(none)"}`);
  const text = [intro, "", ...lines, "", todo, ...textEnd()].join("\n");
  const html = layout({
    heading: "Card check refunds need you",
    paragraphs: [esc(intro), ...lines.map(esc), esc(todo)],
    footer: [],
  });
  return { subject, text, html };
}

/**
 * To the consenting parent when their child asks to share progress with
 * another adult. Nothing goes to that adult unless the parent approves.
 * @param {{ studentEmail: string, contactEmail: string, approveUrl: string, declineUrl: string, privacyUrl: string, manageUrl?: string, revokeUrl?: string }} p
 */
export function contactApprovalEmail(p) {
  const subject = `Approve a tutor or teacher for your child's ${BRAND} reports?`;
  const intro = `${p.studentEmail} asked to share their daily ${BRAND} progress with ${p.contactEmail}.`;
  const what = `If you approve, we email ${p.contactEmail} to confirm their address. After that they get a short daily report: your child's email address, questions answered, accuracy, study time, streak and estimated score. Each report lets them stop it. You can remove them, turn sharing off or withdraw consent at any time.`;
  const no = `If you decline, or do nothing for 14 days, we delete the request and never contact them.`;
  const days = LINK_TTL_DAYS.approve;
  const life = `For your safety, the Approve and Decline links work once and for ${days} days. After that you can still approve or decline from "Manage your consent" in any of our emails to you. Whenever someone is approved, we email you straight away.`;
  const links = [...(p.manageUrl ? [`Manage your consent: ${p.manageUrl}`] : []), ...(p.revokeUrl ? [`Withdraw consent and delete the account: ${p.revokeUrl}`] : [])];
  const text = [intro, "", what, "", no, "", life, "", `Approve: ${p.approveUrl}`, `Decline: ${p.declineUrl}`, "", ...links, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Approve this person?",
    paragraphs: [esc(intro), esc(what), esc(no), esc(life), `<a href="${esc(p.declineUrl)}" style="color:#4a4570">Decline</a>`],
    button: { label: `Approve ${p.contactEmail}`, url: p.approveUrl },
    footer: [[...(p.manageUrl ? [footLink(p.manageUrl, "Manage your consent")] : []), ...(p.revokeUrl ? [footLink(p.revokeUrl, "Withdraw consent and delete the account")] : []), footLink(p.privacyUrl, "Privacy notice")].join(" · ")],
  });
  return { subject, text, html };
}

/**
 * To the consenting parent as soon as an adult is approved, from the approve
 * page or the manage page (compliance R5-1): a link loaded but not pressed
 * stays live in that browser's history, so on a shared computer someone else
 * could approve an adult. The parent always hears of it at once, with fresh
 * links to remove that adult (before they confirm, they never get a report).
 * @param {{ studentEmail: string, contactEmail: string, manageUrl: string, revokeUrl?: string, privacyUrl: string }} p
 */
export function contactApprovedEmail(p) {
  const accessUrl = accessUrlOf(p.privacyUrl);
  const subject = `You approved ${p.contactEmail} to get ${BRAND} reports`;
  const intro = `You approved ${p.contactEmail} to get daily reports about ${p.studentEmail}'s ${BRAND} practice. We've emailed them to confirm their address. Their reports start only after they confirm.`;
  const notYou = `If this wasn't you, or you've changed your mind, remove them with "Manage your consent" below. If you remove them before they confirm, they never get a report.`;
  const safety = `For your safety each link in this email works once and for 7 days; every daily report brings new ones.`;
  const lost = `Lost this email, or a link has been used or expired? Get new links at ${accessUrl}.`;
  const text = [intro, "", notYou, "", `Manage your consent (remove them): ${p.manageUrl}`, ...(p.revokeUrl ? [`Withdraw consent and delete the account: ${p.revokeUrl}`] : []), "", safety, "", lost, "",
    `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "You approved a tutor or teacher",
    paragraphs: [esc(intro), esc(notYou), esc(safety)],
    button: { label: "Remove them or manage your consent", url: p.manageUrl },
    footer: [esc(lost), [...(p.revokeUrl ? [footLink(p.revokeUrl, "Withdraw consent and delete the account")] : []), footLink(p.privacyUrl, "Privacy notice")].join(" · "), `Questions: ${esc(PRIVACY_CONTACT)}`],
  });
  return { subject, text, html };
}

/**
 * Sent when a contact is added in Settings (for a student who needed consent,
 * only after their parent approved). Reports only start after this is
 * confirmed, so a mistyped address never gets them. The subject doesn't name
 * the student: it shows on lock screens of an address that may be mistyped.
 * @param {{ studentEmail: string, confirmUrl: string, privacyUrl: string, parentApproved?: boolean }} p
 */
export function contactInviteEmail(p) {
  const subject = `Confirm to get ${BRAND} practice reports`;
  const intro = `${p.studentEmail} added this address to get a short daily email about their ${BRAND} practice: questions answered, accuracy, study time, streak and estimated score.` +
    (p.parentApproved ? ` Their parent or guardian approved this.` : "");
  const ask = `Reports only start if you confirm. Every report has a link to stop them.`;
  const ignore = `Didn't expect this? Ignore this email and you won't hear from us again.`;
  const text = [intro, "", ask, "", `Confirm: ${p.confirmUrl}`, "", ignore, "", `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Get daily progress reports?",
    paragraphs: [esc(intro), esc(ask)],
    button: { label: "Yes, send me reports", url: p.confirmUrl },
    footer: [esc(ignore), footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

const signed = (/** @type {number | null} */ v) => (v === null ? "" : v > 0 ? `up ${v}` : v < 0 ? `down ${-v}` : "no change");

/**
 * The daily report. `summary` comes from report-core.js buildSummary().
 * For the consenting parent (revokeUrl set): the manage and withdraw links and
 * who else gets this report (otherRecipients).
 * @param {ReturnType<typeof import("./report-core.js").buildSummary>} s
 * @param {{ studentEmail: string, appUrl: string, unsubscribeUrl: string, privacyUrl: string, revokeUrl?: string | null, manageUrl?: string | null, otherRecipients?: string[] }} p
 */
export function dailyReportEmail(s, p) {
  const dayName = formatDay(s.day);
  const subject = `${BRAND} daily report: ${dayName}`;
  const parent = !!p.revokeUrl;
  const manageUrl = p.manageUrl || (p.revokeUrl ? p.revokeUrl.replace("a=revoke", "a=manage") : null);
  /** @type {[string, string][]} */
  const rows = [];
  if (s.active) {
    rows.push(["Questions answered", s.answered + (s.accuracy !== null ? ` (${s.accuracy}% correct)` : "")]);
    for (const [k, label] of /** @type {const} */ ([["rw", "Reading and Writing"], ["math", "Math"]])) {
      const sec = s.sections[k];
      if (sec.answered) rows.push([label, `${sec.answered} answered, ${sec.accuracy}% correct`]);
    }
    rows.push(["Time studied", s.minutes === 1 ? "1 minute" : `${s.minutes} minutes`]);
  } else {
    rows.push(["Practice", "No practice on this day"]);
  }
  const e = s.estimate;
  if (e.asOf) {
    const parts = [];
    if (e.rw !== null) parts.push(`Reading and Writing ${e.rw}${e.trend.rw !== null ? ` (${signed(e.trend.rw)} on the week before)` : ""}`);
    if (e.math !== null) parts.push(`Math ${e.math}${e.trend.math !== null ? ` (${signed(e.trend.math)} on the week before)` : ""}`);
    const total = e.total !== null ? `${e.total} total. ` : "";
    rows.push([`Estimated ${B.markTest(s.test.name)} score`, total + parts.join("; ") + (e.asOf !== s.day ? ` (from practice on ${formatDay(e.asOf)})` : "")]);
  }
  if (s.streak) {
    const asOf = s.streak.asOf && s.streak.asOf !== s.day ? ` (as of ${formatDay(s.streak.asOf)})` : "";
    rows.push(["Daily-goal streak", `${s.streak.current} ${s.streak.current === 1 ? "day" : "days"}${asOf}; best ${s.streak.best}`]);
  }
  const intro = `Here is how ${p.studentEmail} practised on ${dayName}.`;
  const note = `Scores are estimates from practice sets, not official College Board scores.`;
  const why = `You get this email because you confirmed that you'd like reports about ${p.studentEmail}'s ${BRAND} practice.`;
  const others = p.otherRecipients || [];
  const who = parent ? (others.length ? `This report also goes to: ${others.join(", ")}. You can remove anyone, or turn sharing off, from "Manage your consent".` : `Nobody else gets this report.`) : "";
  const text = [intro, "", ...rows.map(([a, b]) => `${a}: ${b}`), "", note, "", `Open ${BRAND}: ${p.appUrl}`, "", ...(who ? [who, ""] : []), why,
    `Stop these emails: ${p.unsubscribeUrl}`, ...(manageUrl ? [`Manage your consent: ${manageUrl}`] : []), ...(p.revokeUrl ? [`Withdraw consent and delete the account: ${p.revokeUrl}`] : []),
    `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const rowsHtml = `<table role="presentation" style="width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:14px">${rows.map(([a, b]) =>
    `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #f4f4fa;color:#4a4570;font-weight:600;vertical-align:top;width:42%">${esc(a)}</td><td style="padding:8px 0;border-top:1px solid #f4f4fa">${esc(b)}</td></tr>`).join("")}</table>`;
  const html = layout({
    heading: `Daily report: ${dayName}`,
    paragraphs: [esc(intro)],
    rowsHtml: rowsHtml + `<p style="font-size:12px;color:#6e6985;margin:8px 0 0">${esc(note)}</p>` + (who ? `<p style="font-size:13px;color:#4a4570;margin:12px 0 0">${esc(who)}</p>` : ""),
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [esc(why),
      [footLink(p.unsubscribeUrl, "Stop these emails"), ...(manageUrl ? [footLink(manageUrl, "Manage your consent")] : []),
        ...(p.revokeUrl ? [footLink(p.revokeUrl, "Withdraw consent and delete the account")] : []), footLink(p.privacyUrl, "Privacy notice")].join(" · ")],
  });
  return { subject, text, html };
}
