#!/usr/bin/env node
/*
 * Puts supabase/templates/*.html (and their subjects, from supabase/config.toml)
 * into a hosted project's Auth email settings, through the Supabase Management
 * API. The owner runs it; nothing here stores the token.
 *
 *   node tools/auth-email-templates.js --project-ref <ref>            (dry run: lists what would change)
 *   SUPABASE_ACCESS_TOKEN=... node tools/auth-email-templates.js --project-ref <ref> --apply
 *
 * SUPABASE_ACCESS_TOKEN: a personal access token (Dashboard > Account >
 * Access Tokens), only in the environment of this one command; never written
 * to a file, printed or committed. Revoke it afterwards if it was made for this.
 * Checks before sending: every template links to {{ .SiteURL }}/auth/confirm/
 * with {{ .TokenHash }} (reauthentication: {{ .Token }}), has no image, script
 * or supabase.co link. PATCH /v1/projects/<ref>/config/auth with
 * mailer_subjects_<type> and mailer_templates_<type>_content.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TYPES = ["confirmation", "magic_link", "recovery", "email_change", "invite", "reauthentication"];

function subjects() {
  const toml = fs.readFileSync(path.join(ROOT, "supabase", "config.toml"), "utf8");
  const out = {};
  for (const t of TYPES) {
    const m = new RegExp("\\[auth\\.email\\.template\\." + t + "\\]\\s*\\nsubject = \"([^\"]+)\"").exec(toml);
    if (!m) throw new Error("no subject for " + t + " in supabase/config.toml");
    out[t] = m[1];
  }
  return out;
}

// Problems with one template ([] when fine).
function problems(type, html) {
  const p = [];
  if (type === "reauthentication") { if (!html.includes("{{ .Token }}")) p.push("no {{ .Token }}"); }
  else {
    if (!html.includes("{{ .SiteURL }}/auth/confirm/?token_hash={{ .TokenHash }}&type=")) p.push("no {{ .SiteURL }}/auth/confirm/ link with {{ .TokenHash }}");
    if (!/&next=\{\{ \.RedirectTo \}\}/.test(html)) p.push("next={{ .RedirectTo }} isn't the last parameter");
    if (html.includes("{{ .ConfirmationURL }}")) p.push("uses {{ .ConfirmationURL }} (the supabase.co link)");
  }
  if (/<img|<script|supabase\.co/i.test(html)) p.push("has an image, a script or a supabase.co link");
  if (!html.includes("privacy@examstdy.com")) p.push("no privacy@examstdy.com footer");
  return p;
}

function payload() {
  const subj = subjects();
  const body = {};
  const bad = [];
  for (const t of TYPES) {
    const html = fs.readFileSync(path.join(ROOT, "supabase", "templates", t + ".html"), "utf8");
    for (const x of problems(t, html)) bad.push(t + ": " + x);
    body["mailer_subjects_" + t] = subj[t];
    body["mailer_templates_" + t + "_content"] = html;
  }
  return { body, bad };
}

async function main(argv, env) {
  const i = argv.indexOf("--project-ref");
  const ref = i === -1 ? "" : String(argv[i + 1] || "");
  if (!/^[a-z0-9]{20}$/.test(ref)) { console.error("auth-email-templates: --project-ref <20-character ref> is required"); return 2; }
  const { body, bad } = payload();
  if (bad.length) { console.error("auth-email-templates: not sent:\n  " + bad.join("\n  ")); return 1; }
  for (const t of TYPES) console.log(t.padEnd(17) + JSON.stringify(body["mailer_subjects_" + t]) + "  (" + body["mailer_templates_" + t + "_content"].length + " characters)");
  if (!argv.includes("--apply")) { console.log("dry run: nothing sent. Add --apply (with SUPABASE_ACCESS_TOKEN set) to update project " + ref + "."); return 0; }
  const token = String(env.SUPABASE_ACCESS_TOKEN || "");
  if (!token) { console.error("auth-email-templates: SUPABASE_ACCESS_TOKEN isn't set"); return 2; }
  const res = await fetch("https://api.supabase.com/v1/projects/" + ref + "/config/auth", {
    method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) { console.error("auth-email-templates: " + res.status + " " + (await res.text()).slice(0, 300)); return 1; }
  console.log("updated the Auth email templates of project " + ref + ". Send yourself a password reset to check.");
  return 0;
}

if (require.main === module) main(process.argv.slice(2), process.env).then((c) => process.exit(c));
module.exports = { main, payload, problems, subjects, TYPES };
