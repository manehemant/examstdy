// @ts-check
/*
 * The emails the app sends itself (Supabase Auth sends the sign-up, sign-in
 * link and password emails from the templates set in its dashboard; see
 * supabase/README.md). Shared by the Edge Functions and the mock backend, so
 * the mock inbox shows exactly what a parent would get.
 *
 * Each function returns { subject, text, html }. HTML uses inline styles only
 * (mail clients drop <style>), no images, no tracking pixels and no link
 * tracking: links go straight to the app. Every email ends with the one-line
 * non-affiliation note and the address of the full notice, /trademarks/
 * (brand.js trademarkEmailLines; owner, 2026-11-17).
 *
 * Links a consenting parent gets (fresh ones in every email; each works once
 * and for 7 days, used up only when the parent presses the page's button:
 * link_tokens in the schema, H1; the consent request's own link works until
 * the account is confirmed):
 *   manageUrl   confirm.html?a=manage#t=<token>: reports on/off, sharing
 *               off, approve or remove an adult, withdraw
 *   revokeUrl   confirm.html?a=revoke#t=<token>: withdraw and delete
 *   removeUrl   confirm.html?a=remove#t=<token>: remove the one adult just
 *               approved ("You approved …", sent after every approval)
 *   accessUrl   confirm.html?a=parent: ask for new links by email
 * Tokens go in the address's fragment (#t=…), which browsers never send to a
 * server, so they stay out of the web host's access logs.
 *
 * Marathi (Marathi-first screens, 2026-12-06): the emails a parent of the
 * scholarship packs gets (child added, parent PIN reset and changed, payment
 * received, exam ready) take lang: "mr" (the account's user_metadata.lang,
 * which sign-up sets from the page's language, core/i18n.js) and are then
 * written in Marathi, dates and the subject included. The trademark line
 * stays word for word (brand.js). English is the default, unchanged.
 */
import "./brand.js";

// Set by brand.js (imported above for that side effect).
const B = /** @type {{ name: string, mark: string, testsLine: string, trademarkNotice: string, trademarkLine: string, trademarkEmailLines: string[], trademarksUrl: string, operator: { privacyEmail: string }, markTest: (n: string) => string }} */ (
  /** @type {any} */ (globalThis).SATPREP_BRAND);

/** @param {unknown} s */
export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "2026-10-06" -> "Tuesday, October 6" (lang "mr": "मंगळवार, ६ ऑक्टोबर") */
export function formatDay(/** @type {string} */ day, /** @type {string=} */ lang) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "mr" ? "mr-IN" : "en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}
// Marathi wanted (see the top): the account's language is "mr".
const isMr = (/** @type {{ lang?: string }} */ p) => !!p && p.lang === "mr";

const BRAND = B.name;
// A placeholder until the owner sets it in brand.js (privacy.html shows the same).
const PRIVACY_CONTACT = B.operator.privacyEmail;
// Same as consent.js CONSENT_NOTICE_VERSION (the unit test checks): saved with
// every consent. Change both whenever consentNotice() or familyConsentNotice()
// changes. 2026-11-a (platform P2-P4): the parent-first notice for child
// profiles (familyConsentNotice) and its confirmation email (childAddedEmail)
// join the consent notices; consentNotice() itself is unchanged. 2026-11-b
// (compliance P2, F7): both notices name problem reports; the family notice
// names the hosting and email providers' logs and says which progress syncs.
// 2026-11-c (P7 plans, compliance F6, N4; not yet served to real users, so
// the N4 correction keeps the version): the family notice says the free plan's
// limits apply in some exams once plans are available, a plan is the child's record of what was bought for them, only
// the parent buys (Razorpay handles the parent's payment; nothing about the
// child goes to it), and plan offers go only to the parent, never the child.
// 2026-11-d (adults-first launch, ops/launch-adults-first.md): accounts are
// for adults (config.js FEATURES.minorAccounts off); the privacy notice drops
// its parent and child sections (parked in docs/parked/privacy-minor-accounts.html).
// Both notices here are parked with them, their text unchanged; nothing sends
// or shows them while minor accounts are off.
// 2026-11-e (M0 launch measurement): the privacy notice covers where an adult
// came from (source, campaign and ad name, adults' accounts only); the notices
// here are unchanged.
// 2026-12-a: parent accounts open: familyConsentNotice() below is the family
// picker's notice (docs/parked/family-consent-notice-draft.md). consent.js has the same.
export const CONSENT_NOTICE_VERSION = "2026-12-a";

// The page where a parent asks for their links again, next to the privacy notice.
const accessUrlOf = (/** @type {string} */ privacyUrl) => String(privacyUrl).replace(/privacy\.html.*$/, "confirm.html?a=parent");
const footLink = (/** @type {string} */ url, /** @type {string} */ label) => `<a href="${esc(url)}" style="color:#6e6985">${esc(label)}</a>`;

/**
 * @param {{ heading: string, paragraphs: string[], button?: { label: string, url: string }, rowsHtml?: string, footer: string[], mr?: boolean }} p
 *   paragraphs and footer lines are HTML (already escaped by the caller); mr: a Marathi email
 */
function layout(p) {
  const btn = p.button
    ? `<p style="margin:24px 0"><a href="${esc(p.button.url)}" style="display:inline-block;background:#1e1b3a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">${esc(p.button.label)}</a></p>`
    : "";
  const footer = p.footer.concat([esc(B.trademarkLine) + (p.mr ? " ट्रेडमार्क आणि स्पष्टीकरणे: " : " Trademarks and disclaimers: ") + footLink(B.trademarksUrl, B.trademarksUrl)]);
  return `<!doctype html><html${p.mr ? ' lang="mr"' : ""}><body style="margin:0;background:#fafafd;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e1b3a${p.mr ? ";line-height:1.6" : ""}">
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
// The plain-text version's last lines (a Marathi email: the label of the second in Marathi).
const textEnd = (/** @type {boolean=} */ mr) => ["", ...B.trademarkEmailLines.map(x => (mr ? x.replace(/^Trademarks and disclaimers:/, "ट्रेडमार्क आणि स्पष्टीकरणे:") : x))];
// A Marathi email's last lines above the trademark line.
const mrFooter = (/** @type {string} */ privacyUrl) => [`प्रश्न: ${esc(PRIVACY_CONTACT)}`, footLink(privacyUrl, "गोपनीयता सूचना")];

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
    { title: "What we collect", text: `Your child's email address, birth year, country, grade and time zone; their practice answers and scores; their study time; and any problem reports they send about a question (the reason they choose and an optional short comment). We also keep your email address, to ask you and to send you reports. Our hosting and email providers also log IP addresses for security.` },
    { title: "Why", text: `To run their account: to save their progress so they can use any device, to adapt practice to them, and to email you a short daily progress report. We don't show ads, sell data or use trackers.` },
    card
      ? { title: "Who sees their progress", text: `You, and only the tutors or teachers you approve. Your child can ask to share their progress with an adult; we then email you to approve or decline that person, and nothing is sent to them unless you approve. An approved adult gets your child's email address and a daily report (questions answered, accuracy, study time, streak and estimated score). Your own reports list everyone else who gets them.` }
      : { title: "Who sees their progress", text: `Only you: we email you a short daily progress report. Your child can't share their progress with anyone else (such as a tutor or teacher), and we don't share it with anyone.` },
    ...(card ? [{ title: "Your choice about sharing", text: `You can agree to the account without allowing any sharing. Leave "Allow my child to share progress with tutors or teachers I approve" unticked and your child can't ask to share with anyone. If you allow it, you can turn it off again later, or remove one person, from the link in your reports, without deleting the account. This choice is final for this account: if you leave sharing off, or turn it off later, it can't be turned on again.` }] : []),
    { title: "Plans and limits", text: `Free practice in some exams has daily and monthly limits once plans are available. Your child can't buy plans and is never shown prices or plan offers, only that a limit was reached.` },
    { title: "Review, download or delete", text: `Your child can download or delete their data at any time in ${BRAND} (Settings, then Account). You can ask us to review, download or delete your child's data by writing to ${PRIVACY_CONTACT}; we check that you're the parent first.` },
    { title: "Withdraw", text: `You can withdraw your consent at any time with the "Withdraw consent and delete the account" link in the confirmation email we send you after you confirm and in every daily report. For your safety each of these links works once and for 7 days; every email brings new ones, and at ${accessUrl} you can enter your email address and we send you new links at any time. Withdrawing deletes the account and its progress. We keep only a minimal record that consent was given and withdrawn, without names or email addresses. You can also stop your daily reports from the same links without withdrawing.` },
    { title: "If you don't agree", text: `Ignore this email. We won't collect, use or share anything more from your child. The account, which holds only their email, birth year, country, grade and time zone and your email address so we could ask you, is deleted automatically after 30 days. This request works for 7 days.` },
    { title: "How you confirm", text: how },
    { title: "Questions", text: `Write to ${PRIVACY_CONTACT}. Our privacy notice: ${p.privacyUrl}` },
  ];
}

/**
 * The notice a parent reads before adding a child profile (platform P2-P4,
 * parent-first sign-up for under-18s; DPDP s.9, GDPR Art. 8 / 13, COPPA
 * 312.4): on the parent's sign-up form and the "Add a child" form (parent.js
 * shows it from here through the page's copy in account.js), and in the
 * confirmation email (childAddedEmail). Plain text items.
 * Parental consent method: PENDING LEGAL (supabase/README.md, "Family
 * accounts"); for now the parent's confirmed email plus this notice and the
 * confirmation email ("email_plus").
 * @param {{ countryName?: string, consentAge?: number, privacyUrl: string }} p
 * @returns {{ title: string, text: string }[]}
 */
/**
 * The family consent notice (version CONSENT_NOTICE_VERSION, 2026-12-a: the
 * family picker; docs/parked/family-consent-notice-draft.md). Shown on the
 * parent's sign-up and with each child added; never says "verified".
 * @param {{ privacyUrl: string }} p
 */
export function familyConsentNotice(p) {
  return [
    { title: "Who this is for", text: `Children aged 13 to 17 in India use ${BRAND} through a parent or guardian's account. You sign up with your own email, set a parent PIN, and add each child yourself, confirming each time that the child is between 13 and 17. We never ask for your child's email address, phone number, photo or birth year.` },
    { title: "What we collect about your child", text: `The name or nickname you give, that you confirmed they're 13 to 17, the exams they practise, their practice answers and scores, their study time, and the reason they choose if they report a problem with a question (children can't add a comment). Their country is yours. They practise with a 4-digit PIN you choose; we keep it only in a scrambled (hashed) form that can't be turned back into the PIN.` },
    { title: "How your child practises", text: `Only on a device where you are signed in: they choose their name under "Who's practising?" and enter their PIN. Their practice is saved to their own profile under your account, so they carry on where they left off on any device you sign in on. While they practise, your parent page, plans and payments, account settings, data download, deletion, sign-out and switching to another child need your parent PIN, and our server refuses them without it. From the first time a child practises on a device, and from then on, we don't count visits on that device, load Google's sign-in script or read ad links there.` },
    { title: "Why", text: `To run their practice, adapt it to their level, and show you their progress (and email you a report if you choose). We don't show ads, sell data, use trackers, use your child's data for marketing, or use it to plan our content.` },
    { title: "Plans and limits", text: `Free practice in some exams has daily and monthly limits once plans are available (PSAT™ and SAT® practice has none). If you buy a plan for your child, we keep on their profile which plan it is, for which exam, until when, whether it renews and its subscription reference, and the payment record on your account. Only you can buy, from your parent page with your parent PIN; your child can't buy and is never shown prices or plan offers, only that a limit was reached. Payments are handled by Razorpay, our payment processor, with your details; nothing about your child goes to Razorpay.` },
    { title: "Who sees their progress, and who processes it", text: `You, on your parent page, and your child. Reports go only to you. Our providers process it for us: Supabase (our database and sign-in, in Mumbai, India), Render (website hosting), Resend (emails to you) and, only when your child opens the calculator, Desmos (which sees the device's IP address). Our providers log IP addresses for security.` },
    { title: "Your controls and rights", text: `From your parent page you can rename a child, reset their PIN (which also unlocks it), change your parent PIN, choose daily, weekly or no report emails, see their progress, download your data (each child's profile and progress included), and remove a child, which withdraws your consent and deletes their profile and all their progress. You can also ask us to access, correct or delete your child's data by writing to ${PRIVACY_CONTACT}; we reply within 30 days. If you're not satisfied, you can complain to the Data Protection Board of India. We keep only a minimal record that consent was given and when it ended, without names or email addresses.` },
    { title: "How you consent, and an identity check to come", text: `You confirm your email address when you sign up, and you tick the consent box each time you add a child. We then email you a confirmation with how to remove the child and withdraw. Before May 2027 we'll ask you to confirm your identity and age (for example with DigiLocker). If you forget your parent PIN, choose "Forgot PIN?": enter your account password again, or use a one-time link we email you; we email you after any change. If you don't complete the identity check by 31 March 2027, your children's profiles are paused; if it still isn't done, we email you and then delete them after 30 April 2027, and at least 14 days after we email you. If adding a child wasn't you, remove the child or write to us.` },
    { title: "Questions", text: `${BRAND} is run from India by its founder. Write to ${PRIVACY_CONTACT}. Our privacy notice: ${p.privacyUrl}` },
  ];
}


/**
 * The confirmation a parent gets each time they add a child profile (the
 * second step of email plus for the family flow): what was added, the child
 * code, and how to remove the child and withdraw consent.
 * @param {{ childName: string, code?: string|null, addedAt: string, appUrl: string, privacyUrl: string, lang?: string }} p
 */
export function childAddedEmail(p) {
  if (isMr(p)) return childAddedEmailMr(p);
  const when = formatDay(String(p.addedAt).slice(0, 10));
  const subject = `You added ${p.childName} to ${BRAND}`;
  const intro = `On ${when}, you added a child profile for ${p.childName} to your ${BRAND} account and gave consent for them to practise, as their parent or guardian.`;
  // Family picker (20261125000001): no child code; a profile made before still has one.
  const code = p.code
    ? `Their child code is ${p.code}. They sign in with it and the PIN you chose (we can't see or send the PIN). You can reset the PIN at any time on your parent page.`
    : `${p.childName} practises on a device where you're signed in: they choose their name under "Who's practising?" and enter the PIN you chose (we can't see or send the PIN). Leaving their practice needs your parent PIN. You can reset their PIN at any time on your parent page.`;
  const revoke = `If that wasn't you, or you change your mind, sign in to ${BRAND} and remove ${p.childName} on your parent page: that withdraws your consent and deletes their profile and progress. You can also write to ${PRIVACY_CONTACT}.`;
  const text = [intro, "", code, "", revoke, "", `Open ${BRAND}: ${p.appUrl}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: `${p.childName} is set up`,
    paragraphs: [esc(intro), esc(code), esc(revoke)],
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/** childAddedEmail in Marathi. @param {{ childName: string, code?: string|null, addedAt: string, appUrl: string, privacyUrl: string }} p */
function childAddedEmailMr(p) {
  const when = formatDay(String(p.addedAt).slice(0, 10), "mr");
  const subject = `तुम्ही ${BRAND} वर ${p.childName} यांची नोंद केली`;
  const intro = `${when} रोजी तुम्ही तुमच्या ${BRAND} खात्यात ${p.childName} यांची नोंद केली आणि पालक म्हणून त्यांना सराव करण्याची संमती दिली.`;
  const code = p.code
    ? `त्यांचा कोड ${p.code} आहे. ते हा कोड आणि तुम्ही ठेवलेला पिन वापरून साइन इन करतात (पिन आम्हाला दिसत नाही, आम्ही तो पाठवू शकत नाही). पिन तुम्ही कधीही पालकांच्या पानावर बदलू शकता.`
    : `${p.childName} तुम्ही साइन इन केलेल्या डिव्हाइसवर सराव करतील: "कोण सराव करत आहे?" खाली आपले नाव निवडून तुम्ही ठेवलेला पिन टाकतील (पिन आम्हाला दिसत नाही, आम्ही तो पाठवू शकत नाही). सरावातून बाहेर पडण्यासाठी तुमचा पालक-पिन लागतो. त्यांचा पिन तुम्ही कधीही पालकांच्या पानावर बदलू शकता.`;
  const revoke = `हे तुम्ही केले नसेल, किंवा तुमचा विचार बदलला, तर ${BRAND} मध्ये साइन इन करून पालकांच्या पानावर ${p.childName} यांना काढून टाका: त्याने तुमची संमती मागे घेतली जाते आणि त्यांची नोंद व प्रगती पुसली जाते. तुम्ही ${PRIVACY_CONTACT} वरही लिहू शकता.`;
  const text = [intro, "", code, "", revoke, "", `${BRAND} उघडा: ${p.appUrl}`, `गोपनीयता सूचना: ${p.privacyUrl}`, ...textEnd(true)].join("\n");
  const html = layout({
    heading: `${p.childName} यांची नोंद झाली`,
    paragraphs: [esc(intro), esc(code), esc(revoke)],
    button: { label: `${BRAND} उघडा`, url: p.appUrl },
    footer: mrFooter(p.privacyUrl), mr: true,
  });
  return { subject, text, html };
}

/**
 * The identity check notice (the family lock, 20261126000001; compliance C1/C2):
 * sent once to a parent with child profiles and no identity check recorded,
 * from 45 days before app_settings.parent_verify_by. Never says "verified".
 * @param {{ verifyBy: string, deleteAfter: string, appUrl: string, privacyUrl: string }} p
 */
export function parentIdentityCheckEmail(p) {
  const by = formatDay(String(p.verifyBy).slice(0, 10)), del = formatDay(String(p.deleteAfter).slice(0, 10));
  const subject = `Action needed: confirm your identity for your children's ${BRAND} profiles`;
  const intro = `Indian law will soon require a stronger check that the parent or guardian of a child under 18 is an identifiable adult. Please complete our identity and age check on your parent page by ${by}.`;
  const what = `If it isn't done by then, your children's profiles are paused (read only, no report emails). If it still isn't done, we delete them and all their progress after ${del}. Your own account stays.`;
  const text = [intro, "", what, "", `Open ${BRAND}: ${p.appUrl}`, `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Confirm your identity",
    paragraphs: [esc(intro), esc(what)],
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * "Forgot PIN?" (20261127000001_parent_pin_reset.sql, route b): a one-time
 * link to set a new parent PIN, to the parent's confirmed email. 30 minutes, once.
 * @param {{ link: string, privacyUrl: string, lang?: string }} p
 */
export function parentPinResetEmail(p) {
  if (isMr(p)) {
    const intro = `तुमच्या ${BRAND} खात्यासाठी नवा पालक-पिन ठेवण्याची विनंती आली आहे. त्यासाठी ही लिंक ३० मिनिटांच्या आत उघडा. ती एकदाच चालते.`;
    const safe = `ही विनंती तुम्ही केली नसेल, तर हा ईमेल दुर्लक्षित करा: तुमचा पालक-पिन आहे तसाच राहील. तुमच्या ईमेलशिवाय ही लिंक कोणी वापरू शकत नाही.`;
    const text = [intro, "", p.link, "", safe, "", `प्रश्न: ${PRIVACY_CONTACT}`, `गोपनीयता सूचना: ${p.privacyUrl}`, ...textEnd(true)].join("\n");
    const html = layout({ heading: "नवा पालक-पिन ठेवा", paragraphs: [esc(intro), esc(safe)], button: { label: "नवा पालक-पिन ठेवा", url: p.link }, footer: mrFooter(p.privacyUrl), mr: true });
    return { subject: `${BRAND}: नवा पालक-पिन ठेवा`, text, html };
  }
  const subject = `Set a new parent PIN for ${BRAND}`;
  const intro = `Someone asked to set a new parent PIN for your ${BRAND} account. To do it, open this link within 30 minutes. It works once.`;
  const safe = `If that wasn't you, ignore this email: your parent PIN stays as it is. Nobody can use this link without your mailbox.`;
  const text = [intro, "", p.link, "", safe, "", `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Set a new parent PIN",
    paragraphs: [esc(intro), esc(safe)],
    button: { label: "Set a new parent PIN", url: p.link },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * After any parent PIN reset (either route): tells the parent it happened.
 * @param {{ when: string, how: "password" | "link", appUrl: string, privacyUrl: string, lang?: string }} p
 */
export function parentPinChangedEmail(p) {
  if (isMr(p)) {
    const day = formatDay(String(p.when).slice(0, 10), "mr");
    const intro = `${day} रोजी तुमच्या ${BRAND} खात्यासाठी नवा पालक-पिन ठेवला गेला, ${p.how === "password" ? "खात्याचा पासवर्ड टाकल्यानंतर" : "आम्ही ईमेलवर पाठवलेल्या लिंकवरून"}.`;
    const safe = `हे तुम्ही केले नसेल, तर खात्याचा पासवर्ड बदला आणि पालकांच्या पानावरून नवा पालक-पिन ठेवा, किंवा ${PRIVACY_CONTACT} वर लिहा.`;
    const text = [intro, "", safe, "", `${BRAND} उघडा: ${p.appUrl}`, `गोपनीयता सूचना: ${p.privacyUrl}`, ...textEnd(true)].join("\n");
    const html = layout({ heading: "तुमचा पालक-पिन बदलला", paragraphs: [esc(intro), esc(safe)], button: { label: `${BRAND} उघडा`, url: p.appUrl }, footer: mrFooter(p.privacyUrl), mr: true });
    return { subject: `तुमचा ${BRAND} पालक-पिन बदलला`, text, html };
  }
  const when = formatDay(String(p.when).slice(0, 10));
  const subject = `Your ${BRAND} parent PIN was changed`;
  const intro = `On ${when}, a new parent PIN was set for your ${BRAND} account, ${p.how === "password" ? "after your account password was entered" : "from the link we emailed you"}.`;
  const safe = `If that wasn't you, change your account password and set a new parent PIN from your parent page, or write to ${PRIVACY_CONTACT}.`;
  const text = [intro, "", safe, "", `Open ${BRAND}: ${p.appUrl}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Your parent PIN was changed",
    paragraphs: [esc(intro), esc(safe)],
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * Payment confirmation (platform P7): sent to the payer once a payment is
 * recorded (the "razorpay-webhook" or "payments" Edge Function, whichever
 * records it first; receipt_sent_at keeps it to one email per payment). Not
 * a tax invoice: whether and how GST invoices are issued is the owner's open
 * question (supabase/README.md, "Payments (Razorpay)").
 * @param {{ planName: string, examName?: string|null, childName?: string|null, amountText: string, paidAt: string, endsAt: string,
 *   renews: boolean, paymentId: string, reference: string, testMode?: boolean, appUrl: string, privacyUrl: string, lang?: string }} p
 */
export function paymentReceiptEmail(p) {
  if (isMr(p)) return paymentReceiptEmailMr(p);
  const paid = formatDay(String(p.paidAt).slice(0, 10));
  const ends = formatDay(String(p.endsAt).slice(0, 10));
  const what = p.planName + (p.examName ? ` (${p.examName})` : "");
  const subject = `${p.testMode ? "[Test] " : ""}Payment received: ${what}`;
  const intro = `Thank you. On ${paid} we received ${p.amountText} for ${what}${p.childName ? `, for ${p.childName}'s practice` : ""}.`;
  const term = p.renews
    ? `It renews every month until you cancel; the period paid for runs until ${ends}. Cancel any time under Plan and billing (in Settings, or on your parent page for a child's plan): you keep access until the end of the period paid for.`
    : `It runs until ${ends} and doesn't renew by itself.`;
  const test = p.testMode ? `This was a TEST payment (Razorpay test mode): no real money moved.` : "";
  const notInvoice = `This email confirms your payment; it isn't a tax invoice.`;
  const rows = [["Plan", what], ["Amount", p.amountText], ["Paid on", paid], [p.renews ? "Paid until" : "Access until", ends], ["Payment reference", p.paymentId], ["Order reference", p.reference]];
  if (p.childName) rows.splice(1, 0, ["For", p.childName]);
  const text = [intro, "", term, ...(test ? ["", test] : []), "", ...rows.map(([a, b]) => `${a}: ${b}`), "", notInvoice,
    `We never see or store your card, UPI or bank details: Razorpay, our payment processor, handles them.`, "",
    `Open ${BRAND}: ${p.appUrl}`, `Privacy notice: ${p.privacyUrl}`, `Questions: ${PRIVACY_CONTACT}`, ...textEnd()].join("\n");
  const rowsHtml = `<table role="presentation" style="width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:14px">${rows.map(([a, b]) =>
    `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #f4f4fa;color:#4a4570;font-weight:600;vertical-align:top;width:42%">${esc(a)}</td><td style="padding:8px 0;border-top:1px solid #f4f4fa">${esc(b)}</td></tr>`).join("")}</table>`;
  const html = layout({
    heading: `${p.testMode ? "[Test] " : ""}Payment received`,
    paragraphs: [esc(intro), esc(term), ...(test ? [`<b>${esc(test)}</b>`] : [])],
    rowsHtml: rowsHtml + `<p style="font-size:12px;color:#6e6985;margin:8px 0 0">${esc(notInvoice)} We never see or store your card, UPI or bank details: Razorpay, our payment processor, handles them.</p>`,
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/** paymentReceiptEmail in Marathi (references, links and the amount as given). @param {Parameters<typeof paymentReceiptEmail>[0]} p */
function paymentReceiptEmailMr(p) {
  const paid = formatDay(String(p.paidAt).slice(0, 10), "mr");
  const ends = formatDay(String(p.endsAt).slice(0, 10), "mr");
  const what = p.planName + (p.examName ? ` (${p.examName})` : "");
  const test = p.testMode ? `ही चाचणी-पेमेंट होती (Razorpay test mode): खरे पैसे गेले नाहीत.` : "";
  const subject = `${p.testMode ? "[Test] " : ""}पेमेंट मिळाले: ${what}`;
  const intro = `धन्यवाद. ${paid} रोजी ${what}${p.childName ? ` (${p.childName} यांच्या सरावासाठी)` : ""} साठी ${p.amountText} आम्हाला मिळाले.`;
  const term = p.renews
    ? `तुम्ही रद्द करेपर्यंत हे दर महिन्याला नूतनीकरण होते; भरलेला कालावधी ${ends} पर्यंत आहे. "Plan and billing" मधून (सेटिंग्जमध्ये, किंवा मुलाच्या प्लॅनसाठी पालकांच्या पानावर) कधीही रद्द करा: भरलेल्या कालावधीच्या शेवटपर्यंत सराव चालू राहतो.`
    : `हे ${ends} पर्यंत चालते आणि आपोआप नूतनीकरण होत नाही.`;
  const notInvoice = `हा ईमेल पेमेंट मिळाल्याची पावती आहे; हे कर-बीजक (tax invoice) नाही.`;
  const safe = `तुमचे कार्ड, UPI किंवा बँकेचे तपशील आम्ही कधीच पाहत किंवा ठेवत नाही: ते आमचे पेमेंट प्रोसेसर Razorpay हाताळतात.`;
  const rows = [["प्लॅन", what], ["रक्कम", p.amountText], ["भरल्याची तारीख", paid], [p.renews ? "भरलेला कालावधी" : "सराव", ends], ["पेमेंट संदर्भ", p.paymentId], ["ऑर्डर संदर्भ", p.reference]];
  if (p.childName) rows.splice(1, 0, ["कोणासाठी", p.childName]);
  const text = [intro, "", term, ...(test ? ["", test] : []), "", ...rows.map(([a, b]) => `${a}: ${b}`), "", notInvoice, safe, "",
    `${BRAND} उघडा: ${p.appUrl}`, `गोपनीयता सूचना: ${p.privacyUrl}`, `प्रश्न: ${PRIVACY_CONTACT}`, ...textEnd(true)].join("\n");
  const rowsHtml = `<table role="presentation" style="width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:14px">${rows.map(([a, b]) =>
    `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #f4f4fa;color:#4a4570;font-weight:600;vertical-align:top;width:42%">${esc(a)}</td><td style="padding:8px 0;border-top:1px solid #f4f4fa">${esc(b)}</td></tr>`).join("")}</table>`;
  const html = layout({
    heading: `${p.testMode ? "[Test] " : ""}पेमेंट मिळाले`,
    paragraphs: [esc(intro), esc(term), ...(test ? [`<b>${esc(test)}</b>`] : [])],
    rowsHtml: rowsHtml + `<p style="font-size:12px;color:#6e6985;margin:8px 0 0">${esc(notInvoice)} ${esc(safe)}</p>`,
    button: { label: `${BRAND} उघडा`, url: p.appUrl },
    footer: mrFooter(p.privacyUrl), mr: true,
  });
  return { subject, text, html };
}

/**
 * "Your exam is ready" (the exam builder, 20261118000004_exam_builder.sql):
 * sent once to a signed-in adult who asked to be emailed when the practice
 * for an exam they searched for and requested went live. The hourly
 * daily-report run sends it (_shared/exam-build-mail.ts), then deletes the
 * link between the account and the request, so this is the only email about it.
 * @param {{ examName: string, examUrl: string, privacyUrl: string, lang?: string }} p
 */
export function examReadyEmail(p) {
  if (isMr(p)) {
    const intro = `${BRAND} वर ${p.examName} चा सराव सुरू झाला की ईमेल करा, असे तुम्ही सांगितले होते. तो सुरू झाला आहे: अभ्यासक्रम, परीक्षेचे स्वरूप आणि सरावाचे प्रश्न आता उपलब्ध आहेत.`;
    const once = `तुमच्या विनंतीबद्दलचा हा एकमेव ईमेल आहे. तुमचे खाते आणि ही विनंती यांचा संबंध आम्ही आता काढून टाकला आहे.`;
    const text = [intro, "", `${p.examName} उघडा: ${p.examUrl}`, "", once, "", `गोपनीयता सूचना: ${p.privacyUrl}`, `प्रश्न: ${PRIVACY_CONTACT}`, ...textEnd(true)].join("\n");
    const html = layout({ heading: `${p.examName} चा सराव सुरू झाला`, paragraphs: [esc(intro), esc(once)], button: { label: `${p.examName} उघडा`, url: p.examUrl }, footer: mrFooter(p.privacyUrl), mr: true });
    return { subject: `${BRAND} वर ${p.examName} चा सराव सुरू झाला`, text, html };
  }
  const subject = `${p.examName} practice is ready on ${BRAND}`;
  const intro = `You asked us to email you when practice for ${p.examName} was ready on ${BRAND}. It is: its syllabus, exam pattern and practice questions are open now.`;
  const once = `This is the only email about your request. We've now removed the link between your account and it.`;
  const text = [intro, "", `Open ${p.examName}: ${p.examUrl}`, "", once, "", `Privacy notice: ${p.privacyUrl}`, `Questions: ${PRIVACY_CONTACT}`, ...textEnd()].join("\n");
  const html = layout({
    heading: `${p.examName} is ready`,
    paragraphs: [esc(intro), esc(once)],
    button: { label: `Open ${p.examName}`, url: p.examUrl },
    footer: [`Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
  });
  return { subject, text, html };
}

/**
 * A child profile's report to their parent (platform P4), daily or weekly as
 * the parent chose on their parent page, where it can be changed or stopped.
 * daily: the same report as dailyReportEmail(); weekly: the week from
 * report-core.js buildWeekSummary().
 * @param {any} s  buildSummary() (daily) or buildWeekSummary() (weekly)
 * @param {{ childName: string, appUrl: string, privacyUrl: string, weekly?: boolean }} p
 */
export function childReportEmail(s, p) {
  const manage = p.appUrl;
  if (!p.weekly) {
    const m = dailyReportEmail(s, { studentEmail: p.childName, appUrl: p.appUrl, unsubscribeUrl: manage, privacyUrl: p.privacyUrl });
    // Reports for a child profile are changed on the parent page, not by an emailed link.
    return { ...m, text: m.text.replace(/Stop these emails: .*/, `Change or stop these emails on your parent page: ${manage}`) };
  }
  const span = `${formatDay(s.from)} to ${formatDay(s.day)}`;
  const subject = `${BRAND} weekly report for ${p.childName}`;
  /** @type {[string, string][]} */
  const rows = [
    ["Questions answered (all exams)", s.answered + (s.accuracy !== null ? ` (${s.accuracy}% correct)` : "")],
    ["Days practised (all exams)", `${s.activeDays} of 7`],
    ["Time studied (all exams)", s.minutes === 1 ? "1 minute" : `${s.minutes} minutes`],
  ];
  if (s.streak) rows.push(["Daily-goal streak (all exams)", `${s.streak.current} ${s.streak.current === 1 ? "day" : "days"}; best ${s.streak.best}`]);
  const intro = `Here is how ${p.childName} practised from ${span}.`;
  const why = `You get this email because you chose weekly reports for ${p.childName} on your parent page.`;
  const text = [intro, "", ...rows.map(([a, b]) => `${a}: ${b}`), "", `Open ${BRAND}: ${p.appUrl}`, "", why,
    `Change or stop these emails on your parent page: ${manage}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const rowsHtml = `<table role="presentation" style="width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:14px">${rows.map(([a, b]) =>
    `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #f4f4fa;color:#4a4570;font-weight:600;vertical-align:top;width:42%">${esc(a)}</td><td style="padding:8px 0;border-top:1px solid #f4f4fa">${esc(b)}</td></tr>`).join("")}</table>`;
  const html = layout({
    heading: `Weekly report: ${p.childName}`,
    paragraphs: [esc(intro)],
    rowsHtml,
    button: { label: `Open ${BRAND}`, url: p.appUrl },
    footer: [esc(why), [footLink(manage, "Change or stop these emails"), footLink(p.privacyUrl, "Privacy notice")].join(" · ")],
  });
  return { subject, text, html };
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
  const links = [...(p.manageUrl ? [`Manage your consent: ${p.manageUrl}`] : []), ...(p.revokeUrl ? [`Withdraw consent and delete the account: ${p.revokeUrl}`] : [])];
  const text = [intro, "", what, "", no, "", `Approve: ${p.approveUrl}`, `Decline: ${p.declineUrl}`, "", ...links, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: "Approve this person?",
    paragraphs: [esc(intro), esc(what), esc(no), `<a href="${esc(p.declineUrl)}" style="color:#4a4570">Decline</a>`],
    button: { label: `Approve ${p.contactEmail}`, url: p.approveUrl },
    footer: [[...(p.manageUrl ? [footLink(p.manageUrl, "Manage your consent")] : []), ...(p.revokeUrl ? [footLink(p.revokeUrl, "Withdraw consent and delete the account")] : []), footLink(p.privacyUrl, "Privacy notice")].join(" · ")],
  });
  return { subject, text, html };
}

/**
 * To the consenting parent straight after they (or someone at their open
 * link) approved an adult (R5-1: on a shared computer, a link the parent
 * opened but didn't press could be reopened by someone else). The button
 * removes that adult with one press, on its own fresh one-use link.
 * @param {{ studentEmail: string, contactEmail: string, removeUrl: string, privacyUrl: string }} p
 */
export function contactApprovedEmail(p) {
  const accessUrl = accessUrlOf(p.privacyUrl);
  const subject = `You approved ${p.contactEmail} for your child's ${BRAND} reports`;
  const intro = `You approved ${p.contactEmail} to get daily ${BRAND} progress reports about ${p.studentEmail}. We've emailed them to confirm their address; their reports start after they confirm.`;
  const notYou = `If this wasn't you, or you change your mind, remove them with the button below. Nothing else changes. For your safety the button's link works once and for 7 days.`;
  const lost = `To manage sharing or withdraw consent, use the links in your daily reports, or get new links at ${accessUrl}.`;
  const label = `Remove ${p.contactEmail}`;
  const text = [intro, "", notYou, "", `${label}: ${p.removeUrl}`, "", lost, "", `Questions: ${PRIVACY_CONTACT}`, `Privacy notice: ${p.privacyUrl}`, ...textEnd()].join("\n");
  const html = layout({
    heading: `You approved ${p.contactEmail}`,
    paragraphs: [esc(intro), esc(notYou)],
    button: { label, url: p.removeUrl },
    footer: [esc(lost), `Questions: ${esc(PRIVACY_CONTACT)}`, footLink(p.privacyUrl, "Privacy notice")],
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
    // The platform-wide counters count every exam (compliance E2.5, P8, P2 F7); the
    // two section rows are the SAT's own, so they name its test (not a retired one: report-core legacyScale).
    rows.push(["Questions answered (all exams)", s.answered + (s.accuracy !== null ? ` (${s.accuracy}% correct)` : "")]);
    for (const [k, label] of /** @type {const} */ ([["rw", "Reading and Writing"], ["math", "Math"]])) {
      const sec = s.sections[k];
      if (sec.answered) rows.push([s.test.legacyScale ? label : `${B.markTest(s.test.name)} ${label}`, `${sec.answered} answered, ${sec.accuracy}% correct`]);
    }
    rows.push(["Time studied (all exams)", s.minutes === 1 ? "1 minute" : `${s.minutes} minutes`]);
  } else {
    rows.push(["Practice", "No practice on this day"]);
  }
  const e = s.estimate;
  if (e.asOf) {
    const parts = [];
    if (e.rw !== null) parts.push(`Reading and Writing ${e.rw}${e.trend.rw !== null ? ` (${signed(e.trend.rw)} on the week before)` : ""}`);
    if (e.math !== null) parts.push(`Math ${e.math}${e.trend.math !== null ? ` (${signed(e.trend.math)} on the week before)` : ""}`);
    const total = e.total !== null ? `${e.total} total. ` : "";
    rows.push([s.test.legacyScale ? `Estimated score (${s.test.legacyScale} scale)` : `Estimated ${B.markTest(s.test.name)} score`, total + parts.join("; ") + (e.asOf !== s.day ? ` (from practice on ${formatDay(e.asOf)})` : "")]);
  }
  if (s.streak) {
    const asOf = s.streak.asOf && s.streak.asOf !== s.day ? ` (as of ${formatDay(s.streak.asOf)})` : "";
    rows.push(["Daily-goal streak (all exams)", `${s.streak.current} ${s.streak.current === 1 ? "day" : "days"}${asOf}; best ${s.streak.best}`]);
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
