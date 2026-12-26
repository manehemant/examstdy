// Review sheets for the Marathi drafts of shared MSSE math/intel items: one sheet per source file.
// usage: node make-sheets.js <repo> <outdir>
const fs = require("fs"), path = require("path");
const [repo, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SHIP = ["reviewed", "approved"];
const DEV = /[ऀ-ॿ]/, LAT = /[A-Za-z]/g;
const DIG = s => s.replace(/[०-९]/g, d => "०१२३४५६७८९".indexOf(d));
const nums = s => (DIG(String(s)).replace(/,/g, "").match(/\d+(?:\.\d+)?/g) || []).sort().join(" ");
const flat = v => v == null ? [] : typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(flat) : typeof v === "object" ? Object.values(v).flatMap(flat) : [];
const index = [];
for (const bank of ["msse-math", "msse-intel"]) {
  for (const f of fs.readdirSync(path.join(repo, "content", bank)).filter(f => f.endsWith(".jsonl")).sort()) {
    const lines = fs.readFileSync(path.join(repo, "content", bank, f), "utf8").split("\n");
    const rows = [];
    lines.forEach((line, i) => {
      if (!line.trim()) return;
      const it = JSON.parse(line), m = it.content.mr, e = it.content.en;
      if (!m || it.retired || it.review.status !== "approved") return;
      if (SHIP.includes(m.tr.status) && m.tr.rev === it.rev) return;
      const flags = [];
      for (const k of Object.keys(e)) {
        const es = flat(e[k]).join(" "), ms = flat(m[k]).join(" ");
        if (!ms && es) flags.push(k + ": missing in mr");
        if (ms && es === ms && (es.match(LAT) || []).length >= 6) flags.push(k + ": identical to English");
        if (ms && !DEV.test(ms) && (es.match(LAT) || []).length >= 12) flags.push(k + ": no Devanagari");
        if ((es.split("$").length) !== (ms.split("$").length) && ms) flags.push(k + ": $ count en " + (es.split("$").length - 1) + " mr " + (ms.split("$").length - 1));
        if (["stem", "stimulus"].includes(k) && nums(es) !== nums(ms)) flags.push(k + ": numbers en [" + nums(es) + "] mr [" + nums(ms) + "]");
      }
      if (Array.isArray(e.options)) {
        if (!Array.isArray(m.options) || m.options.length !== e.options.length) flags.push("options: count differs");
        else e.options.forEach((o, j) => { if (typeof o === "string" && nums(o) !== nums(m.options[j])) flags.push(`option ${j + 1}: numbers en [${nums(o)}] mr [${nums(m.options[j])}]`); });
      }
      const p = (it.provenance || {}).pyq || {};
      const { tr, ...mr } = m;
      rows.push({ id: it.id, line: i + 1, qtype: it.qtype, rev: it.rev, key: it.key, paper: p.paper, q: p.question_number, src: p.source_url,
        fig: it.fig ? { src: path.join("content", bank, it.fig.src || "").replace(/\\/g, "/"), alt: it.fig.alt } : null, set: it.set || undefined,
        flags, en: e, mr });
    });
    if (!rows.length) continue;
    const name = bank + "__" + f.replace(".jsonl", "");
    fs.writeFileSync(path.join(out, name + ".sheet.jsonl"), rows.map(r => JSON.stringify(r)).join("\n") + "\n");
    index.push({ sheet: name, file: "content/" + bank + "/" + f, items: rows.length, flagged: rows.filter(r => r.flags.length).length });
  }
}
fs.writeFileSync(path.join(out, "index.json"), JSON.stringify(index, null, 1));
console.log(index.length, "sheets,", index.reduce((a, b) => a + b.items, 0), "items,", index.reduce((a, b) => a + b.flagged, 0), "with flags");
