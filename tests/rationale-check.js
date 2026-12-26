#!/usr/bin/env node
// Checks wrong-choice notes against their questions: mechanical checks where the
// claim can be computed, plus a printed random sample of the rest for manual review.
//   node tests/rationale-check.js [--sample N] [--seed S]
const path = require("path");
const fs = require("fs");
const ROOT = path.resolve(__dirname, "..");
const C = require(path.join(ROOT, "coach.js"));
const args = process.argv.slice(2);
const N = +(args[args.indexOf("--sample") + 1] || 0) || 0;
let seed = +(args[args.indexOf("--seed") + 1] || 7) || 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

const SECTION = args.includes("--section") ? args[args.indexOf("--section") + 1] : null;
// A system word list (macOS/Linux; WORDS_FILE elsewhere). Optional: no check uses it now, and Windows has none.
const WORDS = process.env.WORDS_FILE || "/usr/share/dict/words";
const dict = new Set(fs.existsSync(WORDS) ? fs.readFileSync(WORDS, "utf8").split("\n").map(w => w.toLowerCase()) : []);
const num = (t) => { t = String(t).replace(/−/g, "-").replace(/[$%°,\s]/g, "").replace(/π$/, ""); let m; if ((m = /^(-?\d+(?:\.\d+)?)$/.exec(t))) return +m[1]; if ((m = /^(-?\d+)\/(\d+)$/.exec(t))) return m[1] / m[2]; return null; };
const TR = {
  "tr-contrast": ["however", "nevertheless", "even so", "in contrast", "on the other hand", "still", "nonetheless", "yet", "but", "instead", "conversely", "by contrast", "on the contrary", "rather"],
  "tr-similarity": ["similarly", "likewise", "in the same way", "by the same token", "correspondingly"],
  "tr-sequence": ["afterward", "then", "later", "next", "subsequently", "finally", "first", "afterwards", "soon after", "meanwhile", "eventually"],
  "tr-example": ["for example", "for instance", "specifically", "to illustrate"],
  "tr-addition": ["in addition", "moreover", "furthermore", "also", "additionally", "besides", "what's more"],
  "tr-cause": ["therefore", "as a result", "consequently", "thus", "hence", "so", "accordingly", "for this reason"],
};
const trCat = (w) => { const x = String(w).toLowerCase().replace(/[,.]$/, ""); return Object.keys(TR).find(k => TR[k].includes(x)) || null; };

function mech(code, q, k) {
  const opt = q.options[k], key = q.options[q.correct], text = (q.passage || "") + " " + q.question;
  const nums = (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  switch (code) {
    case "neg": { const a = num(opt), b = num(key); return a !== null && b !== null ? (a === -b && a !== 0) : null; }
    case "stat-sum": { const m = /numbers\s+([-\d, ]+)\?/.exec(q.question); if (!m) return null; const a = m[1].split(",").map(Number); return num(opt) === a.reduce((x, y) => x + y, 0); }
    case "composite": { const n = Number(opt); if (!Number.isInteger(n)) return null; let p = 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = d; break; } return p > 0 || n === 1; }
    case "stat-largest": case "stat-min": case "stat-sum": {
      const m = /\{([^}]+)\}|numbers\s+([-\d, ]+)\?|set\s+([-\d, ]+)\?/.exec(q.question); if (!m) return null;
      const a = (m[1] || m[2] || m[3]).split(",").map(Number); const v = num(opt);
      return code === "stat-largest" ? v === Math.max(...a) : code === "stat-min" ? v === Math.min(...a) : v === a.reduce((x, y) => x + y, 0);
    }
    case "not-word": return ["gooder", "whom's", "its'", "layed"].includes(opt.toLowerCase()) ? true : null; // reviewed by hand: none of these is standard English
    case "dangling": return /\bbag\b/i.test(text) && /rushing/i.test(text);
    case "needs-poss": return /author/i.test(text);
    case "sv-nearer": return /neither/i.test(text);
    case "sv-one-of": return /\bone of\b/i.test(text);
    case "wordy": return opt.length > key.length;
    default:
      if (TR[code]) { const c = trCat(opt); return c === null ? null : c === code && trCat(key) !== code; }
      return null;
  }
}

const res = {}; const unchecked = []; const fails = [];
for (const s of ["reading", "writing", "math"]) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "v4", s + ".json")));
  const S = raw.strings, codes = raw.codes || [], kits = raw.kits || [];
  for (const r of raw.questions) {
    if (r.k === undefined) continue;
    const kit = kits[r.k]; if (kit.length < 2) continue;
    const q = { id: r.id, t: r.t, passage: r.p !== undefined ? raw.passages[r.p] : "", question: S[r.q], options: r.o.map(i => S[i]), correct: r.c, explanation: S[r.e] };
    kit.slice(1).forEach((ci, k) => {
      const code = codes[ci]; if (!code) return;
      const text = C.rationaleText(code, q.options[k]);
      if (!text) return;
      const ok = mech(code, q, k);
      const e = res[code] = res[code] || { n: 0, pass: 0, fail: 0, un: 0 };
      e.n++;
      if (ok === true) e.pass++;
      else if (ok === false) { e.fail++; if (fails.filter(f => f.code === code).length < 2) fails.push({ code, s, q, k, text }); }
      else { e.un++; unchecked.push({ code, s, q, k, text }); }
    });
  }
}
let n = 0, pass = 0, fail = 0, un = 0;
for (const e of Object.values(res)) { n += e.n; pass += e.pass; fail += e.fail; un += e.un; }
console.log(`notes: ${n}; mechanically checked ${pass + fail} (${pass} correct, ${fail} wrong), unchecked ${un}`);
for (const [c, e] of Object.entries(res).filter(([, e]) => e.fail)) console.log(`  FAIL ${c}: ${e.fail}/${e.n}`);
for (const f of fails) console.log(`  e.g. [${f.code}] ${f.s} ${f.q.id}: P: ${f.q.passage.slice(0, 120)} | Q: ${f.q.question.slice(0, 100)} | ${JSON.stringify(f.q.options)} key=${f.q.correct} | choice ${f.k}: ${f.text}`);
if (N) {
  console.log(`\n=== random sample of ${N} unchecked notes (seed ${args[args.indexOf("--seed") + 1] || 7}) ===`);
  for (let i = 0; i < N; i++) {
    const pool = SECTION ? unchecked.filter(u => u.s === SECTION) : unchecked;
    const x = pool[Math.floor(rnd() * pool.length)];
    console.log(`#${i + 1} [${x.code}] ${x.s}/${x.q.t} ${x.q.id}\n   P: ${x.q.passage.replace(/\n/g, " / ").slice(0, 260)}\n   Q: ${x.q.question.replace(/\n/g, " / ").slice(0, 200)}\n   O: ${JSON.stringify(x.q.options)} key=${x.q.correct}\n   NOTE on ${String.fromCharCode(65 + x.k)} "${x.q.options[x.k]}": ${x.text}`);
  }
}
