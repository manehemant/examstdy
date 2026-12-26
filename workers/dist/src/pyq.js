/*
 * PYQ Management helpers for the "pyq" job (jobs/pyq.ts; docs/architecture/PYQ_Management.md).
 * Pure functions (and one guarded fetch), unit-tested in test/pyq.test.ts:
 *   - public web only: the Source Discovery Agent searches the open web
 *     (official and other public sites; no fixed list), so every URL the
 *     harness fetches is checked: http(s) on the standard ports, a public
 *     hostname that resolves only to public addresses (no loopback, private,
 *     link-local, metadata or other internal ranges), checked again on every
 *     redirect;
 *   - the discovery inventory an agent returns (papers and rights evidence) is
 *     checked against the project's years; what fails is reported, not dropped;
 *   - documents are fetched with a size cap, an allowed type and a SHA-256;
 *   - duplicate detection: a normalised stem-and-options fingerprint across
 *     every bank in the clone, earlier imports and the batch itself;
 *   - flagging: an item that fails a check is set to review status "flagged"
 *     with the reason. Its text is never edited.
 */
import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";
export function hostOf(url) {
    try {
        const u = new URL(url);
        return (u.protocol === "https:" || u.protocol === "http:") && u.hostname ? u.hostname.toLowerCase().replace(/\.$/, "") : null;
    }
    catch {
        return null;
    }
}
// ── Public web only ──
// An address that isn't on the public internet: loopback, private, CGNAT, link-local (cloud
// metadata), multicast, reserved, unspecified, and their IPv6 forms (incl. IPv4-mapped).
export function privateAddress(ip) {
    const v = net.isIP(ip);
    if (v === 4) {
        const [a, b] = ip.split(".").map(Number);
        return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
            || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
    }
    if (v === 6) {
        const s = ip.toLowerCase().replace(/^\[|\]$/g, "");
        const mapped = /^(?:0*:)*:?ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(s);
        if (mapped)
            return privateAddress(mapped[1]);
        return s === "::" || s === "::1" || /^f[cd]/.test(s) || /^fe[89ab]/.test(s) || /^ff/.test(s) || /^2001:db8/.test(s) || /^64:ff9b/.test(s);
    }
    return true; // not an address at all
}
// The URL shape the harness accepts: http(s), default ports, a dotted public hostname (no IP literal
// in a private range, no credentials, no "localhost"/".internal"/".local").
export function urlShapeOk(url) {
    let u;
    try {
        u = new URL(url);
    }
    catch {
        return "not a URL";
    }
    if (u.protocol !== "https:" && u.protocol !== "http:")
        return "not an http(s) URL";
    if (u.username || u.password)
        return "credentials in the URL";
    if (u.port && u.port !== "80" && u.port !== "443")
        return "a non-standard port";
    const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (net.isIP(h))
        return privateAddress(h) ? "a private or internal address" : null;
    if (!h.includes(".") || /(^|\.)(localhost|local|internal|intranet|lan|home|corp)$/.test(h) || h === "metadata.google.internal")
        return "an internal hostname";
    return null;
}
const defaultLookup = async (host) => (await dns.lookup(host, { all: true, verbatim: true })).map(a => a.address);
// Every address the hostname resolves to must be public (refuses DNS that points inside).
export async function assertPublicUrl(url, lookup = defaultLookup) {
    const bad = urlShapeOk(url);
    if (bad)
        throw new Error(`refused: ${bad}`);
    const h = new URL(url).hostname.replace(/^\[|\]$/g, "");
    if (net.isIP(h))
        return;
    let addrs;
    try {
        addrs = await lookup(h);
    }
    catch (e) {
        throw new Error(`couldn't resolve ${h}: ${e.message}`);
    }
    if (!addrs.length)
        throw new Error(`couldn't resolve ${h}`);
    if (addrs.some(privateAddress))
        throw new Error(`refused: ${h} resolves to a private or internal address`);
}
const STR = (n) => ({ type: "string", maxLength: n });
export const DISCOVER_SCHEMA = {
    type: "object", additionalProperties: false, required: ["papers", "missing", "evidence"],
    properties: {
        papers: { type: "array", items: { type: "object", additionalProperties: false, required: ["year", "paper", "url", "source_type"], properties: {
                    year: { type: "integer" }, paper: STR(80), session: STR(80), url: STR(1000), source_type: { type: "string", enum: ["official", "third_party"] }, publisher: STR(200), note: STR(500)
                } } },
        missing: { type: "array", items: { type: "object", additionalProperties: false, required: ["year"], properties: { year: { type: "integer" }, note: STR(500) } } },
        evidence: { type: "array", items: { type: "object", additionalProperties: false, required: ["url", "kind", "assessment", "summary"], properties: {
                    url: STR(1000), kind: { type: "string", enum: ["terms", "licence", "permission", "copyright_notice", "other"] }, publisher: STR(200),
                    assessment: { type: "string", enum: ["permits", "restricts", "unclear"] }, summary: STR(2000), excerpt: STR(2000)
                } } },
        notes: STR(3000),
    },
};
const clean = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const nameOk = (s, n) => !!s && s.length <= n && !/[<>\r\n]/.test(s);
// What the harness accepts from the agent's inventory; the rest is rejected with a reason.
export function checkInventory(inv, years) {
    const ok = [], rejected = [];
    const seen = new Set();
    for (const p of inv.papers || []) {
        const paper = clean(p.paper, 200), session = clean(p.session, 200), publisher = clean(p.publisher, 300);
        const url = String(p.url || "").trim();
        const shape = urlShapeOk(url);
        const why = !Number.isInteger(p.year) || p.year < years[0] || p.year > years[1] ? "year outside the project" :
            !nameOk(paper, 80) ? "bad paper name" : session && !nameOk(session, 80) ? "bad session name" : publisher && !nameOk(publisher, 200) ? "bad publisher name" :
                url.length > 1000 ? "URL too long" : shape ? shape :
                    p.source_type !== "official" && p.source_type !== "third_party" ? "no source type" :
                        seen.has(p.year + "|" + paper + "|" + url) ? "listed twice" : "";
        if (why) {
            rejected.push({ url, reason: why });
            continue;
        }
        seen.add(p.year + "|" + paper + "|" + url);
        ok.push({ year: p.year, paper, session: session || undefined, url, source_type: p.source_type, publisher: publisher || undefined, note: p.note ? clean(p.note, 500) : undefined });
    }
    const evidence = [];
    const seenEv = new Set();
    for (const e of inv.evidence || []) {
        const url = String(e.url || "").trim(), summary = clean(e.summary, 2000), publisher = clean(e.publisher, 300);
        const why = url.length > 1000 ? "URL too long" : urlShapeOk(url) || (!["terms", "licence", "permission", "copyright_notice", "other"].includes(e.kind) ? "bad evidence kind" :
            !["permits", "restricts", "unclear"].includes(e.assessment) ? "bad assessment" : !summary ? "no summary" : publisher && !nameOk(publisher, 200) ? "bad publisher name" :
                seenEv.has(url) ? "listed twice" : "");
        if (why) {
            rejected.push({ url, reason: "evidence: " + why });
            continue;
        }
        seenEv.add(url);
        evidence.push({ url, kind: e.kind, assessment: e.assessment, summary, publisher: publisher || undefined, excerpt: e.excerpt ? String(e.excerpt).slice(0, 2000) : undefined });
    }
    return { ok, evidence, rejected };
}
// GET a document from the public web: every hop (at most 5 redirects) checked
// with assertPublicUrl; a PDF, HTML or plain-text body of at most maxBytes; its SHA-256.
export async function fetchDoc(url, maxBytes, fetchImpl = fetch, lookup = defaultLookup, timeoutMs = 60000) {
    let cur = url;
    for (let hop = 0; hop <= 5; hop++) {
        await assertPublicUrl(cur, lookup);
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), timeoutMs);
        let res;
        try {
            res = await fetchImpl(cur, { redirect: "manual", signal: ctl.signal, headers: { "user-agent": "examstdy-pyq-worker", accept: "application/pdf,text/html;q=0.8,text/plain;q=0.5" } });
        }
        finally {
            clearTimeout(t);
        }
        if (res.status >= 300 && res.status < 400) {
            const loc = res.headers.get("location");
            if (!loc)
                throw new Error(`HTTP ${res.status} without a location`);
            cur = new URL(loc, cur).toString();
            continue;
        }
        if (!res.ok)
            throw new Error(`HTTP ${res.status}`);
        const type = String(res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        const mime = type === "application/pdf" ? "application/pdf" : type === "text/html" ? "text/html" : type === "text/plain" ? "text/plain" : null;
        if (!mime)
            throw new Error(`not a PDF, HTML or text document (${type || "no type"})`);
        const len = Number(res.headers.get("content-length") || 0);
        if (len > maxBytes)
            throw new Error(`too large (${len} bytes; the limit is ${maxBytes})`);
        const chunks = [];
        let n = 0;
        const reader = res.body ? res.body.getReader() : null;
        if (!reader)
            throw new Error("empty response");
        for (;;) {
            const { done, value } = await reader.read();
            if (done)
                break;
            n += value.byteLength;
            if (n > maxBytes) {
                await reader.cancel().catch(() => undefined);
                throw new Error(`too large (over ${maxBytes} bytes)`);
            }
            chunks.push(Buffer.from(value));
        }
        if (!n)
            throw new Error("empty document");
        const buf = Buffer.concat(chunks);
        if (mime === "application/pdf" && buf.subarray(0, 5).toString("latin1") !== "%PDF-")
            throw new Error("says PDF but isn't one");
        return { buf, mime, sha256: crypto.createHash("sha256").update(buf).digest("hex"), bytes: n, finalUrl: cur };
    }
    throw new Error("too many redirects");
}
export function htmlToText(html) {
    return html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/(p|div|li|tr|h[1-6])>/gi, "\n").replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        .replace(/[ \t]+/g, " ").replace(/\n\s*\n\s*\n+/g, "\n\n").trim();
}
// A pack's banks, in either shape pack.json uses: syllabus.banks (JEE, NEET) or a list of { bank } (UPSC, MPSC, GRE).
export function packBanks(pj) {
    const s = pj && pj.syllabus;
    const raw = Array.isArray(s) ? s.map(x => x && x.bank) : s && Array.isArray(s.banks) ? s.banks : [];
    return [...new Set(raw.filter((b) => typeof b === "string" && /^[a-z][a-z0-9-]{0,19}$/.test(b)))];
}
export const slugPaper = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "paper";
const norm = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/\$[^$]*\$/g, m => m.replace(/\s+/g, "")).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// The same question: the same normalised stem and the same set of options (order ignored).
export function fingerprint(it) {
    const en = (it.content && it.content.en) || {};
    const stem = norm(en.stem || "");
    if (stem.length < 12)
        return null; // too short to call a duplicate on its own
    const opts = (en.options || []).map(norm).filter(Boolean).sort();
    return crypto.createHash("sha256").update(stem + "\u0001" + opts.join("\u0002")).digest("hex");
}
// newIds' items that repeat an earlier item: one already in the banks, or an
// earlier one in this batch (the first copy stays; later copies are flagged).
export function findDuplicates(existing, fresh) {
    const seen = new Map();
    for (const it of existing) {
        const f = fingerprint(it);
        if (f && !seen.has(f))
            seen.set(f, it.id);
    }
    const out = [];
    for (const it of fresh) {
        const f = fingerprint(it);
        if (!f)
            continue;
        const prev = seen.get(f);
        if (prev && prev !== it.id)
            out.push({ id: it.id, of: prev });
        else
            seen.set(f, it.id);
    }
    return out;
}
// Flag an item for the review pipeline (restricted: never served, never rephrased).
export function flagItem(it, reason, by, at) {
    const from = (it.review && it.review.status) || "draft";
    it.review = { ...(it.review || {}), status: "flagged", log: [...((it.review && it.review.log) || []), { from, to: "flagged", by, at, note: reason.slice(0, 900) }] };
    return it;
}
