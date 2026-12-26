/*
 * The strict check of an agent-written pack.json (a new exam), run by the
 * harness before the file is taken, and again by publish after the patch is
 * applied (security review 2026-11-18). A batch whose pack.json fails is
 * refused. Rules:
 *   - shape: every key path must be one the vetted packs already use
 *     (packs/<id>/pack.json in the harness's own clone; array positions as [],
 *     id-like keys such as source ids, bank ids or qtypes as *), so no unknown
 *     key; at most 12 levels deep; at most 1 MB;
 *   - id: ^[a-z0-9][a-z0-9-]{1,19}$ and equal to the folder; any other "id"
 *     value: ^[a-z0-9][a-z0-9.-]{0,99}$;
 *   - names (names.*, name, label, title): letters, digits, spaces and
 *     . , ; : & ( ) ' ’ “ ” – — / + - % § ? ! # ® ™, 1 to 160 characters;
 *   - every string: at most 4000 characters, no control characters, no
 *     U+2028/2029, and none of < > ` or the sequences slash-star, star-slash, ${
 *   - url/href values: https:// only, no spaces or quotes;
 *   - numbers finite, within ±10,000,000; nothing but JSON types.
 */
import fs from "node:fs";
import path from "node:path";
export const PACK_ID_RE = /^[a-z0-9][a-z0-9-]{1,19}$/;
const ID_VALUE_RE = /^[a-z0-9][a-z0-9.-]{0,99}$/;
const NAME_RE = new RegExp("^[\\p{L}\\p{M}\\p{N} .,;:&()'\\u2019\\u201c\\u201d\\u2013\\u2014/+\\-%\\u00a7?!#\\u00ae\\u2122]{1,160}$", "u");
const NAME_KEYS = new Set(["name", "label", "title", "short", "full"]);
const BAD_TEXT = new RegExp("[\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f\\u007f\\u2028\\u2029<>`]|/\\*|\\*/|\\$\\{");
// A key that names something (an id, a qtype, a bank) rather than a field.
const idLike = (k) => /[-.0-9]/.test(k) || /^[a-z]{2,4}$/.test(k) && !["id", "en", "hi", "mr", "url", "key", "max", "min", "low", "mid", "top", "all", "set", "on", "off", "kind", "mode", "name", "note", "unit", "text", "rule", "step", "task", "body", "date", "form", "file", "keys", "ui"].includes(k);
const norm = (p) => p.map(k => (k === "[]" ? "[]" : idLike(k) ? "*" : k)).join(".");
export function keyPaths(v, p = [], out = new Set()) {
    if (Array.isArray(v)) {
        for (const x of v)
            keyPaths(x, p.concat("[]"), out);
        out.add(norm(p.concat("[]")));
        return out;
    }
    if (v && typeof v === "object") {
        for (const [k, x] of Object.entries(v)) {
            out.add(norm(p.concat(k)));
            keyPaths(x, p.concat(k), out);
        }
    }
    return out;
}
// The key paths of the vetted packs (every pack.json in the clone but `except`).
export function knownPaths(repo, except) {
    const out = new Set();
    for (const id of fs.readdirSync(path.join(repo, "packs"))) {
        const f = path.join(repo, "packs", id, "pack.json");
        if (id === except || !fs.existsSync(f))
            continue;
        keyPaths(JSON.parse(fs.readFileSync(f, "utf8")), [], out);
    }
    return out;
}
export function checkPackJson(text, id, known) {
    const errs = [];
    if (Buffer.byteLength(text) > 1024 * 1024)
        return ["pack.json is larger than 1 MB"];
    if (!PACK_ID_RE.test(id))
        return [`invalid pack id ${JSON.stringify(id)}`];
    let data;
    try {
        data = JSON.parse(text);
    }
    catch (e) {
        return ["not JSON: " + e.message];
    }
    if (!data || typeof data !== "object" || Array.isArray(data))
        return ["pack.json must be an object"];
    if (data.id !== id)
        errs.push(`id must be ${JSON.stringify(id)}`);
    const walk = (v, p, depth) => {
        const where = p.join(".") || "(top)";
        if (depth > 12) {
            errs.push(`too deep at ${where}`);
            return;
        }
        if (v === null || typeof v === "boolean")
            return;
        if (typeof v === "number") {
            if (!Number.isFinite(v) || Math.abs(v) > 1e7)
                errs.push(`number out of range at ${where}`);
            return;
        }
        if (typeof v === "string") {
            const key = p[p.length - 1] || "";
            const parent = p[p.length - 2] || "";
            if (v.length > 4000)
                errs.push(`text too long at ${where}`);
            if (BAD_TEXT.test(v))
                errs.push(`forbidden characters at ${where}`);
            if (key === "id" && !ID_VALUE_RE.test(v))
                errs.push(`invalid id at ${where}`);
            if ((NAME_KEYS.has(key) || parent === "names" || (NAME_KEYS.has(parent) && /^[a-z]{2}$/.test(key))) && !NAME_RE.test(v))
                errs.push(`invalid name at ${where}: letters, digits, spaces and . , ; : & ( ) ' / + - % § ? ! # only (1-160)`);
            if (/^(url|href|link)$/i.test(key) && !/^https:\/\/[^\s"'<>`]+$/.test(v))
                errs.push(`invalid url at ${where}`);
            return;
        }
        if (Array.isArray(v)) {
            if (!known.has(norm(p.concat("[]"))))
                errs.push(`unknown list at ${where}`);
            v.forEach(x => walk(x, p.concat("[]"), depth + 1));
            return;
        }
        if (typeof v === "object") {
            for (const [k, x] of Object.entries(v)) {
                if (BAD_TEXT.test(k) || k.length > 80) {
                    errs.push(`invalid key at ${where}`);
                    continue;
                }
                if (!known.has(norm(p.concat(k)))) {
                    errs.push(`unknown key ${p.concat(k).join(".")}`);
                    continue;
                }
                walk(x, p.concat(k), depth + 1);
            }
            return;
        }
        errs.push(`not a JSON value at ${where}`);
    };
    walk(data, [], 0);
    return errs.slice(0, 30);
}
// A new bank's syllabus.json: JSON, ids well formed, no forbidden text.
export function checkSyllabusJson(text, bank) {
    const errs = [];
    if (Buffer.byteLength(text) > 1024 * 1024)
        return ["syllabus.json is larger than 1 MB"];
    let data;
    try {
        data = JSON.parse(text);
    }
    catch (e) {
        return ["not JSON: " + e.message];
    }
    if (!data || typeof data !== "object" || data.bank !== bank)
        errs.push(`bank must be ${JSON.stringify(bank)}`);
    const walk = (v, p, depth) => {
        if (depth > 10) {
            errs.push("too deep");
            return;
        }
        if (typeof v === "string") {
            if (v.length > 4000 || BAD_TEXT.test(v))
                errs.push(`forbidden text at ${p.join(".")}`);
            if (p[p.length - 1] === "id" && !ID_VALUE_RE.test(v))
                errs.push(`invalid id at ${p.join(".")}`);
        }
        else if (typeof v === "number") {
            if (!Number.isFinite(v) || Math.abs(v) > 1e7)
                errs.push(`number out of range at ${p.join(".")}`);
        }
        else if (Array.isArray(v))
            v.forEach(x => walk(x, p.concat("[]"), depth + 1));
        else if (v && typeof v === "object")
            for (const [k, x] of Object.entries(v)) {
                if (BAD_TEXT.test(k) || k.length > 80)
                    errs.push("invalid key");
                else
                    walk(x, p.concat(k), depth + 1);
            }
    };
    walk(data, [], 0);
    return errs.slice(0, 30);
}
// A git diff --raw listing: every touched file is a regular, non-executable file (100644).
export function modesOk(raw) {
    const bad = [];
    for (const line of raw.split("\n").filter(l => l.startsWith(":"))) {
        const [meta, ...rest] = line.split("\t");
        const [, oldMode, newMode] = /^:(\d{6}) (\d{6})/.exec(meta) || [];
        if (![oldMode, newMode].every(m => m === "100644" || m === "000000"))
            bad.push(`${rest.join(" ")} (${oldMode} -> ${newMode})`);
    }
    return bad;
}
// A patch's own headers: no symlink (120000), submodule (160000), executable or binary part.
export function patchModesOk(patch) {
    const bad = [];
    for (const m of patch.matchAll(/^(new file mode|deleted file mode|old mode|new mode|index [0-9a-f]+\.\.[0-9a-f]+) ?(\d{6})?$/gm))
        if (m[2] && m[2] !== "100644")
            bad.push(m[0]);
    if (/^GIT binary patch$|^Binary files /m.test(patch))
        bad.push("binary content");
    return bad;
}
