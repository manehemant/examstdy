// @ts-check
/*
 * The rules for a student's list of report contacts (parents, tutors,
 * teachers). Shared by the "account" Edge Function and the mock backend
 * (backend.js), so both behave the same; tests/phase4c-unit-test.js tests them.
 *
 *   * A student old enough for their country (not_required) adds adults
 *     directly: each gets a confirm-your-email invite (approval "none").
 *   * A student whose parent gave consent (confirmed) can only REQUEST an
 *     adult, and only if the parent ticked "Allow my child to share progress
 *     with tutors or teachers I approve" (share_allowed) on a card-check
 *     consent: sharing is a disclosure, which email plus can't cover, so an
 *     email-plus consent never allows it. The request is stored as approval
 *     "requested"; nothing is sent to that adult. The consenting parent gets
 *     an approve/decline email instead.
 *   * The consenting parent (kind "parent") is never removed, whatever list
 *     the student sends; the database refuses too (keep_parent_contact).
 *   * Who gets the daily report (reportRecipients): confirmed, subscribed,
 *     not waiting for approval. The student's own "send the daily report"
 *     switch only covers the other adults: the consenting parent's reports
 *     (and the withdraw link in them) stop only when that parent says so.
 */

export const MAX_CONTACTS = 3;
// Requests the parent didn't approve, and invites the adult didn't confirm,
// are deleted after this many days (run_retention() in the schema).
export const INVITE_TTL_DAYS = 14;

// Emailed links (link_tokens in the schema; H1). Each email gets its own
// links; each works once (loading confirm.html only checks it; the parent's
// button press exchanges it for a page session) and only for this many days
// after it was sent. (The consent request's link, consents.token_hash, works
// until the account is confirmed or the request expires.) Unsubscribe
// links are reusable (List-Unsubscribe one-click, RFC 8058) and can only stop
// or restart reports. The page session lasts SESSION_MINUTES after its last use.
// Approve (and decline) links last 2 days (compliance R5-1, fix round 6): one
// loaded but not pressed stays live in that browser's history, and on a shared
// computer someone else could approve an adult from there. A request still
// open after that is approved or declined from the manage page. Manage and
// withdraw links keep 7 days: they are how a parent revokes (COPPA 312.6),
// and an unpressed one can only stop reports, turn sharing off or withdraw.
// Every approval is also emailed to the parent at once with links to undo it
// (templates.js contactApprovedEmail).
export const LINK_TTL_DAYS = { manage: 7, revoke: 7, approve: 2, contact: INVITE_TTL_DAYS, unsubscribe: 60 };
export const SESSION_MINUTES = 30;
// What each confirm.html action (a=) opens, and which sessions may do it.
export const LINK_PURPOSE = { consent: "consent", manage: "manage", revoke: "revoke", approve: "approve", decline: "approve", contact: "contact", unsubscribe: "unsubscribe" };
export const SESSION_PURPOSES = {
  consent: ["consent"], "consent-card": ["consent"], "consent-card-verify": ["consent"],
  manage: ["manage"], revoke: ["revoke", "manage"], approve: ["approve"], decline: ["approve"],
  contact: ["contact", "unsubscribe"], unsubscribe: ["unsubscribe"],
};

/**
 * @param {{
 *   existing: { id: string, email: string, kind: string, approval?: string }[],
 *   want: unknown,
 *   ownEmail: string,
 *   consentStatus: string,
 *   consentMethod?: string | null,
 *   shareAllowed: boolean,
 * }} p
 * @returns {{ error: { status: number, code: string, message: string } } | { error: null, drop: string[], add: { email: string, approval: "none" | "requested" }[] }}
 */
export function planContacts(p) {
  const fail = (/** @type {number} */ status, /** @type {string} */ code, /** @type {string} */ message) => ({ error: { status, code, message } });
  if (p.consentStatus !== "not_required" && p.consentStatus !== "confirmed") return fail(403, "consent-required", "Available after a parent confirms");
  const own = normEmail(p.ownEmail);
  const parents = p.existing.filter(c => c.kind === "parent");
  const parentEmails = new Set(parents.map(c => c.email));
  const list = Array.isArray(p.want) ? p.want : [];
  // The parent's address in the list just means "keep them", which always happens.
  const want = [...new Set(list.map(normEmail))].filter(e => !parentEmails.has(e));
  if (parents.length + want.length > MAX_CONTACTS) return fail(400, "invalid", `Up to ${MAX_CONTACTS} emails`);
  for (const e of want) {
    if (!isEmail(e)) return fail(400, "invalid", "Enter a valid email");
    if (e === own) return fail(400, "invalid", "That's your own email");
  }
  const have = new Set(p.existing.map(c => c.email));
  const drop = p.existing.filter(c => c.kind !== "parent" && !want.includes(c.email)).map(c => c.id);
  const needsParent = p.consentStatus === "confirmed";
  const add = want.filter(e => !have.has(e)).map(email => ({ email, approval: /** @type {"none" | "requested"} */ (needsParent ? "requested" : "none") }));
  if (needsParent && add.length && !(p.shareAllowed && p.consentMethod === "card")) {
    return fail(403, "sharing-off", p.consentMethod === "card"
      ? "Your parent didn't allow sharing your progress with tutors or teachers."
      : "Sharing your progress with tutors or teachers isn't available for an account a parent confirmed by email.");
  }
  return { error: null, drop, add };
}

/**
 * The contacts who get a student's daily report.
 * @template {{ kind: string, approval?: string, confirmed?: boolean, unsubscribed?: boolean }} T
 * @param {{ reportEnabled: boolean, contacts: T[] }} p
 * @returns {T[]}
 */
export function reportRecipients(p) {
  return p.contacts.filter(c => c.confirmed && !c.unsubscribed && c.approval !== "requested" && (c.kind === "parent" || p.reportEnabled));
}

/** "parent@example.com" -> "pa•••@example.com" (consent.js maskEmail). */
export function maskEmail(/** @type {unknown} */ email) {
  const s = String(email ?? "");
  const at = s.lastIndexOf("@");
  if (at < 1) return s;
  return s.slice(0, Math.min(2, at)) + "•••" + s.slice(at);
}

/** What the app shows for a contact row. */
export function contactStatus(/** @type {{ approval?: string, confirmed_at?: string | null, unsubscribed_at?: string | null }} */ c) {
  if (c.approval === "requested") return "awaiting-parent";
  if (c.unsubscribed_at) return "unsubscribed";
  if (c.confirmed_at) return "active";
  return "invited";
}

export const normEmail = (/** @type {unknown} */ e) => String(e ?? "").trim().toLowerCase();
export const isEmail = (/** @type {string} */ s) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
