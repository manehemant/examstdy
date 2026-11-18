// Edge Function "track" (the owner's admin dashboard; schema:
// 20261119000001_site_stats.sql): first-party, anonymous visit counts sent by
// the site's pages (track.js). Deploy with --no-verify-jwt: visitors aren't
// signed in, and the pages send no Authorization header.
//
//   POST, a text/plain body (navigator.sendBeacon or fetch keepalive, so the
//   browser sends no CORS preflight) of at most 2 KB: one JSON event
//   { type, session, path, exam, ref, utm_source, utm_medium, utm_campaign,
//     utm_content, device, lang, country, returning, own, value, landing }.
//   With no session it is a bare count (the visitor's age isn't known): the
//   database keeps only the day, type, path, exam, referring host, utm tags,
//   device and country.
//   Always 204, whatever happens to the event: the page never waits or sees
//   an error, and nothing tells a caller what was kept.
//
// Privacy (privacy.html, "Visit counts"):
//   * The caller's address is never read here (no x-forwarded-for, no
//     cf-connecting-ip), logged or stored. The User-Agent header is read only
//     to drop known bots, and is never stored or logged. No cookie is read or
//     set.
//   * Only the fields above go on, to track_event(), which validates each one
//     again (a value that doesn't fit is dropped), and keeps the limits per
//     tab session: 300 events and 240 heartbeats a day, 30 a minute.
//   * Events from pages that aren't ours (Origin not in SITE_ORIGINS or
//     SITE_URL) are dropped.
//   * TRACK_ENABLED=0 (a function secret) turns counting off at once.
// The page itself sends nothing for a browser known to be an under-18's, with
// Do Not Track or Global Privacy Control on, on a local test host or with the
// mock backend (track.js).
import { adminClient } from "../_shared/util.ts";

const env = (name: string): string => Deno.env.get(name) ?? "";

const MAX_BODY = 2048;
// Known bots, crawlers, link previews, monitors and HTTP libraries (and an
// empty user agent). Read, never kept.
const BOT_RE = /bot\b|bot\/|crawl|spider|slurp|mediapartners|bingpreview|facebookexternalhit|facebookcatalog|meta-externalagent|embedly|quora link preview|whatsapp|telegram|discord|skypeuripreview|preview|headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|statuscake|python|curl|wget|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|scrapy|ahrefs|semrush|mj12|dotbot|petalbot|yandex|baidu|bytespider|gptbot|claudebot|perplexity|ccbot|applebot|amazonbot/i;
const FIELDS = ["type", "session", "path", "exam", "ref", "utm_source", "utm_medium", "utm_campaign", "utm_content", "device", "lang", "country", "returning", "own", "value", "landing"];

// Per tab session, per instance: at most 40 events a minute before the
// database is asked (a burst from one tab costs nothing); bare counts (no
// session) together at most BARE_PER_MINUTE a minute per instance. In memory only.
const BURST = 40;
const BARE_PER_MINUTE = 1200;
const burst = new Map<string, { minute: number; n: number }>();
let bare = { minute: 0, n: 0 };
function bursting(session: string | null): boolean {
  const minute = Math.floor(Date.now() / 60000);
  if (!session) {
    if (bare.minute !== minute) bare = { minute, n: 0 };
    bare.n++;
    return bare.n > BARE_PER_MINUTE;
  }
  const e = burst.get(session);
  if (!e || e.minute !== minute) {
    if (burst.size > 20000) burst.clear();
    burst.set(session, { minute, n: 1 });
    return false;
  }
  e.n++;
  return e.n > BURST;
}

function allowedOrigins(): string[] {
  const list = env("SITE_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean);
  if (list.length) return list;
  try { return [new URL(env("SITE_URL")).origin]; } catch { return []; }
}

function done(req: Request, origin: string): Response {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (origin && allowedOrigins().includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "content-type";
    headers["Vary"] = "Origin";
  }
  return new Response(null, { status: 204, headers });
}

// The event as track_event() takes it: only the known fields, strings cut
// to 120 characters, booleans and numbers as they are; null if it isn't an
// object with a type.
export function eventFrom(text: string): Record<string, unknown> | null {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const ev: Record<string, unknown> = {};
  for (const k of FIELDS) {
    const v = o[k];
    if (typeof v === "string") ev[k] = v.slice(0, 120);
    else if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v))) ev[k] = v;
  }
  if (typeof ev.type !== "string") return null;
  return ev;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "";
  if (req.method === "OPTIONS") return done(req, origin);
  if (req.method !== "POST" || env("TRACK_ENABLED") === "0") return done(req, origin);
  if (!origin || !allowedOrigins().includes(origin)) return done(req, origin);
  const ua = req.headers.get("User-Agent") ?? "";
  if (!ua || BOT_RE.test(ua)) return done(req, origin);
  const length = Number(req.headers.get("Content-Length") ?? "0");
  if (!Number.isFinite(length) || length > MAX_BODY) return done(req, origin);
  let text = "";
  try { text = await req.text(); } catch { return done(req, origin); }
  if (text.length > MAX_BODY) return done(req, origin);
  const ev = eventFrom(text);
  if (!ev || bursting(typeof ev.session === "string" && ev.session ? ev.session : null)) return done(req, origin);
  try {
    await adminClient().rpc("track_event", { p: ev });
  } catch {
    // Counting never fails a page; nothing about the request is logged.
  }
  return done(req, origin);
});
