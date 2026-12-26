/*
 * Previous year papers (content/PYQ.md): the real papers of an exam, as items
 * of origin "pyq" in the pack's banks, practised two ways on #ehPractice:
 *
 *   - a full paper, timed as in the exam: one year's paper (or shift) in its
 *     printed order, with that paper's time and marking, run by the mock test
 *     engine (core/mock.js startPlan; results, review and history as a mock's,
 *     kept off the progress chart);
 *   - by topic: a practice set (core/runner.js start({ ids })) of previous-year
 *     questions from one chapter, optionally one year, unseen first.
 *
 * Every previous-year question carries its source line wherever it shows
 * (QTYPES.stemHtml calls labelFor): "UPSC Prelims 2023, GS Paper I, Q12".
 *
 * Driven only by config: packs/<id>/pack.json "pyq" (content/PYQ.md has the
 * schema) and the content manifest's "pyq" index (tools/build-content.js:
 * every paper sitting with its question count, and counts per chapter), so a
 * pack switches the mode on by adding the block once its items are approved.
 * Questions an exam dropped are retired items: they never ship, so a paper
 * shows the questions it was scored on, and says how many were dropped.
 *
 *   PYQ.config(pack)            the pack's normalised pyq config, or null
 *   PYQ.available(pack)         config and at least one paper in the manifest
 *   PYQ.sittings(pack)          [{ key, exam, year, paper, shift, n, name, minutes, count, sections }]
 *   PYQ.paperOf(pack, key)      a sitting as a mock paper (core/mock.js paperOf)
 *   PYQ.labelFor(q, pack?)      "UPSC Prelims 2023, GS Paper I, Q12" (or "")
 *   PYQ.homeHtml(pack)          the workspace card
 *   PYQ.startPaper(key), startTopic(chapter, year)
 *   PYQ.planFor(pack, key, questions)  the paper's plan (pure; tests)
 *
 * Scholarship exams (msse-4, msse-7; 2026-12-06): pyq.media maps the student's
 * variant (school medium) to the shift its language sections were printed
 * under; maths and the intelligence test have no shift. A medium's paper is
 * its own shift's questions plus the shared ones, as one sitting. A paper's
 * variantPaper names the variant paper whose section names, subjects and
 * eligibility line it takes. pyq.exams[].reserveRecentYears overrides the
 * pack's for that exam (old-format papers: none reserved), and
 * practice.pyq.floor keeps past questions rated easy out of practice (full
 * papers show the paper as printed).
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const P = () => root.EXAM_PACKS;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const T = (v) => (P() ? P().text(v) : v && typeof v === "object" ? v.en : v || "");
  // A number in the page's language (Devanagari digits in Marathi, core/i18n.js).
  const num = (n) => (root.I18N && typeof root.I18N.num === "function" && root.I18N.lang() === "mr" ? root.I18N.num(n) : n);
  const KEY_PREFIX = "pyq:";
  const LABEL = "{exam} {year}, {paper}, Q{n}";

  // ── Config (pack.json "pyq") ──
  function config(p) {
    const J = p && p.json, c = J && J.pyq;
    if (!c || typeof c !== "object" || !Array.isArray(c.exams) || !Array.isArray(c.papers)) return null;
    return {
      title: T(c.title) || "Previous year papers",
      intro: T(c.intro) || "",
      notes: Array.isArray(c.notes) ? c.notes.map(T).filter(Boolean) : [],
      // label and short may be { en, mr } (the scholarship packs' Marathi source line, tester B5);
      // the examiner's name comes from the English short ("PUP"), as before.
      label: T(c.label) || LABEL,
      // Devanagari digits in the label only where the pack writes it in Marathi (not UPSC's English one).
      labelMr: !!(c.label && typeof c.label === "object" && c.label.mr && T(c.label) === c.label.mr),
      exams: c.exams.filter(e => e && typeof e.exam === "string").map(e => ({ exam: e.exam, short: T(e.short) || e.exam, optionLabels: e.optionLabels || "letters", listPapers: e.listPapers !== false, examiner: T(e.examiner) || String((e.short && typeof e.short === "object" ? e.short.en : e.short) || e.exam).split(" ")[0],
        reserveRecentYears: Number.isInteger(e.reserveRecentYears) && e.reserveRecentYears >= 0 ? e.reserveRecentYears : null })),
      media: c.media && typeof c.media === "object" ? c.media : null,
      papers: c.papers.filter(x => x && typeof x.id === "string"),
      overrides: Array.isArray(c.overrides) ? c.overrides.filter(o => o && typeof o === "object") : [],
      yearNotes: c.yearNotes && typeof c.yearNotes === "object" ? c.yearNotes : {},
      topicPractice: c.topicPractice !== false,
    };
  }
  function manifestPyq(p) {
    try { const m = root.LOADER.forPack(p.id).manifest; return m && m.pyq ? m.pyq : null; } catch (_) { return null; }
  }
  const keyOf = (s) => KEY_PREFIX + [s.exam, s.year, s.paper, s.shift || ""].join("|");
  function parseKey(key) {
    if (typeof key !== "string" || !key.startsWith(KEY_PREFIX)) return null;
    const [exam, year, paper, shift] = key.slice(KEY_PREFIX.length).split("|");
    return { exam, year: Number(year), paper, shift: shift || null };
  }
  // A paper's settings for one sitting: the paper entry, then every override
  // that matches (exam, year or years [from, to], paper, shift), in order.
  function settings(cfg, exam, year, paperId, shift) {
    const base = cfg.papers.find(x => x.id === paperId && (!x.exam || x.exam === exam));
    if (!base) return null;
    const out = Object.assign({}, base);
    for (const o of cfg.overrides) {
      if (o.exam && o.exam !== exam) continue;
      if (o.paper && o.paper !== paperId) continue;
      if (o.shift && o.shift !== shift) continue;
      if (Number.isInteger(o.year) && o.year !== year) continue;
      if (Array.isArray(o.years) && !(year >= o.years[0] && year <= (o.years[1] || o.years[0]))) continue;
      for (const [k, v] of Object.entries(o)) if (!["exam", "paper", "shift", "year", "years"].includes(k)) out[k] = v;
    }
    return out;
  }
  function examShort(cfg, exam) { const e = cfg.exams.find(x => x.exam === exam); return e ? e.short : exam; }
  // The shift the student's medium was printed under (pyq.media), or null.
  function mediumShift(p, cfg) {
    if (!cfg.media) return null;
    const v = P() && P().activeVariant ? P().activeVariant(p.id) : null;
    return typeof cfg.media[v] === "string" ? cfg.media[v] : null;
  }
  // Manifest sittings, with a medium's shift and the shared questions as one (pyq.media).
  function mediaPapers(p, cfg, list) {
    if (!cfg.media) return list;
    const mine = mediumShift(p, cfg), groups = new Map();
    for (const m of list) {
      if (m.shift && m.shift !== mine) continue;
      const k = [m.exam, m.year, m.paper].join("|");
      const g = groups.get(k) || { exam: m.exam, year: m.year, paper: m.paper, shift: null, n: 0, dropped: 0, leftOut: 0 };
      if (m.shift) g.shift = m.shift;
      g.n += Number(m.n) || 0; g.dropped += Number(m.dropped) || 0; g.leftOut += Number(m.leftOut) || 0;
      groups.set(k, g);
    }
    return [...groups.values()];
  }
  function sittings(p) {
    const cfg = config(p), M = manifestPyq(p);
    if (!cfg || !M || !Array.isArray(M.papers)) return [];
    const out = [];
    for (const m of mediaPapers(p, cfg, M.papers)) {
      if (!cfg.exams.some(e => e.exam === m.exam && e.listPapers)) continue;
      const s = settings(cfg, m.exam, m.year, m.paper, m.shift || null);
      if (!s) continue;
      const name = T(s.name) || m.paper;
      out.push({ key: keyOf(m), exam: m.exam, short: examShort(cfg, m.exam), year: m.year, paper: m.paper, shift: m.shift || null, n: m.n,
        name, fullName: T(s.fullName) || name, shiftName: m.shift && !cfg.media ? (T((s.shifts || {})[m.shift]) || m.shift) : "", minutes: Number(s.minutes) || 0,
        variantPaper: typeof s.variantPaper === "string" ? s.variantPaper : null,
        count: Number(s.count) || m.n, marking: s.marking || null, subject: s.subject || null, sections: Array.isArray(s.sections) ? s.sections : null,
        dropped: Number(m.dropped) || 0, leftOut: Number(m.leftOut) || 0, examiner: (cfg.exams.find(e => e.exam === m.exam) || {}).examiner || String(m.exam).split(" ")[0] });
    }
    const order = cfg.papers.map(x => x.id);
    return out.sort((a, b) => b.year - a.year || order.indexOf(a.paper) - order.indexOf(b.paper) || String(a.shift || "").localeCompare(String(b.shift || "")));
  }
  function available(p) { return sittings(p).length > 0; }

  // ── A sitting as a mock paper (core/mock.js) ──
  function paperOf(p, key) {
    const k = parseKey(key);
    if (!k) return null;
    const s = sittings(p).find(x => x.key === key);
    if (!s) return null;
    const qtypes = ["mcq-single", "statement-count", "match-list", "assertion-reason", "mcq-multi", "numeric", "matrix-match", "set"];
    // The variant paper it is (variantPaper): its sections' names, subjects and counts, for the student's variant.
    const vp = s.variantPaper && P() && P().variantOf ? ((P().variantOf(p.json, P().activeVariant(p.id)) || {}).papers || []).find(x => x && x.id === s.variantPaper) : null;
    const vsec = (id) => (vp && (vp.sections || []).find(x => x && x.id === id)) || {};
    // A section with no name of its own is named for its subject ("मराठी (प्रथम भाषा)", not "fl"; tester B5).
    const subjectName = (sub) => { const m = ((p.model && p.model.subjects) || []).find(x => x.id === sub); return m ? T(m.name) : ""; };
    const secs = s.sections && s.sections.length
      ? s.sections.map(x => ({ id: x.id, name: T(x.name) || T(vsec(x.id).name) || subjectName(x.subject || vsec(x.id).subject) || x.id, subject: x.subject || vsec(x.id).subject || s.subject, count: Number(x.count) || Number(P() ? P().factValue(vsec(x.id).count) : 0) || 0, qtype: qtypes, marking: x.marking || s.marking, minutes: null, set: null, written: false }))
      : [{ id: s.paper, name: s.fullName, subject: s.subject, count: s.count, qtype: qtypes, marking: s.marking, minutes: null, set: null, written: false }];
    return { key, name: titleOf(s), minutes: s.minutes, sections: secs, sectionTimed: false, variantPaper: s.variantPaper || undefined,
      pyq: { exam: s.exam, year: s.year, paper: s.paper, shift: s.shift, count: s.count } };
  }
  function titleOf(s) { return s.short + " " + s.year + " · " + s.name + (s.shiftName ? " · " + s.shiftName : ""); }
  // The paper's questions in printed order; each in its section (by
  // provenance section when the paper has sections, else the one section).
  function planFor(p, key, questions) {
    const paper = paperOf(p, key);
    if (!paper) return null;
    const k = parseKey(key);
    // pyq.media: the medium's shift and the shared (no shift) questions.
    const media = !!(config(p) || {}).media;
    const mine = questions.filter(q => q._pyq && q._pyq.exam === k.exam && q._pyq.year === k.year && q._pyq.paper === k.paper && ((q._pyq.shift || null) === k.shift || (media && !q._pyq.shift)))
      .sort((a, b) => a._pyq.n - b._pyq.n);
    const sections = paper.sections.map(s => ({ ...s, qs: [] }));
    for (const q of mine) {
      const at = sections.length > 1 ? Math.max(0, sections.findIndex(s => s.id === q._pyq.section)) : 0;
      sections[at].qs.push(q);
    }
    for (const s of sections) s.want = s.qs.length;
    const n = mine.length;
    return { paper, sections, questions: [].concat(...sections.map(s => s.qs)), want: n, n, mini: false, minutes: paper.minutes, sectionMinutes: null,
      dropped: Math.max(0, paper.pyq.count - n) };
  }

  // ── The source line on every previous-year question ──
  function labelFor(q, pk) {
    const y = q && q._pyq;
    if (!y) return "";
    const cands = [pk, root.RUNNER && root.RUNNER.pack && root.RUNNER.pack(), root.MOCK && root.MOCK.pack && root.MOCK.pack(), pack];
    for (const p of cands) {
      const cfg = p && config(p);
      if (!cfg || !cfg.exams.some(e => e.exam === y.exam)) continue;
      const s = settings(cfg, y.exam, y.year, y.paper, y.shift);
      const paperName = s ? (T(s.labelName) || T(s.name) || y.paper) : y.paper;
      const n = (v) => (cfg.labelMr ? num(v) : v);
      return cfg.label.replace("{exam}", examShort(cfg, y.exam)).replace("{year}", n(y.year)).replace("{paper}", paperName)
        .replace("{shift}", y.shift ? (T(((s || {}).shifts || {})[y.shift]) || y.shift) : "").replace("{section}", y.section || "").replace("{n}", n(y.n)).replace(/\s+,/g, ",").trim();
    }
    return y.exam + " " + y.year + ", " + y.paper + ", Q" + y.n;
  }

  // ── A paper's meta line: "69 questions (1 dropped by PSS, 5 left out by us: …)" ──
  // Built here in the page's language rather than matched on the page: the DOM matcher read
  // "PSS, 5 left out by us…" as the examiner and left it in English (0g). Marathi needs the
  // examiner as an agent ("परीक्षा परिषदेने"), a singular verb for 1, and Devanagari digits.
  const lang = () => (root.I18N && typeof root.I18N.lang === "function" ? root.I18N.lang() : "en");
  const MSCE = ["UPS", "PSS", "PSE", "PUP"], COMMISSIONS = ["UPSC", "MPSC"];
  const META_EN = { "pyq.meta": "{n} questions", "pyq.metaWhy": "{n} questions ({why})", "pyq.whySep": ", ", "pyq.dropped1": "{m} dropped by {body}", "pyq.dropped": "{m} dropped by {body}",
    "pyq.leftOut1": "{m} left out by us: disputed key", "pyq.leftOut": "{m} left out by us: disputed keys", "pyq.byName": "{body}" };
  function metaText(l, n, dropped, ours, examiner) {
    const mr = l === "mr";
    const S = (k) => { const e = (root.I18N_STRINGS || {})[k]; return (e && typeof e[l] === "string" ? e[l] : null) || META_EN[k] || ""; };
    const digits = (v) => (mr ? String(v).replace(/[0-9]/g, d => "०१२३४५६७८९"[d]) : String(v));
    const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    const body = !mr ? examiner : MSCE.includes(examiner) ? S("pyq.byMsce") : COMMISSIONS.includes(examiner) ? S("pyq.byCommission") : fill(S("pyq.byName"), { body: examiner });
    const why = [dropped ? fill(S(dropped === 1 ? "pyq.dropped1" : "pyq.dropped"), { m: digits(dropped), body }) : "",
      ours ? fill(S(ours === 1 ? "pyq.leftOut1" : "pyq.leftOut"), { m: digits(ours) }) : ""].filter(Boolean).join(S("pyq.whySep"));
    return why ? fill(S("pyq.metaWhy"), { n: digits(n), why }) : fill(S("pyq.meta"), { n: digits(n) });
  }
  // Who accepted a past question's other answer sets (core/qtypes.js "{body} accepted any of these answers"),
  // in the page's language: MSCE's exams name MSCE (Marathi: the परीक्षा परिषद as agent, as in metaText),
  // other examiners as metaText names them. null when the question's exam isn't in the open pack.
  function acceptedBy(q) {
    const e = examConfig(q);
    if (!e) return null;
    const l = lang();
    const S = (k) => { const v = (root.I18N_STRINGS || {})[k]; return v && typeof v[l] === "string" ? v[l] : null; };
    if (MSCE.includes(e.examiner)) return S("pyq.byMsce") || "MSCE";
    if (l !== "mr") return e.examiner;
    return COMMISSIONS.includes(e.examiner) ? S("pyq.byCommission") || e.examiner : (S("pyq.byName") || "{body}").replace("{body}", e.examiner);
  }

  // ── The workspace card (inside #ehPractice, after the mock card) ──
  let pack = null;
  function homeHtml(p) {
    pack = p;
    const cfg = config(p), list = sittings(p);
    if (!cfg || !list.length) return "";
    const C = root.RUNNER.ctxFor(p);
    const hist = root.MOCK ? root.MOCK.history(p.id).filter(e => e.pyq) : [];
    const lastOf = (key) => hist.filter(e => e.paper === key).slice(-1)[0] || null;
    const years = [...new Set(list.map(s => s.year))];
    const paperIds = [...new Set(list.map(s => s.paper))];
    // A no-break space ties a mark to its word ("+2 correct"), so the narrow column header never
    // leaves "+2" at a line's end (tester low, 35111c60, at 1024). The page's translator reads it
    // as a space and writes core/strings.js "mk.noNeg" (English and Marathi), which has its own.
    const marks = (s) => { const m = (p.json.marking || {})[s.marking]; return m ? (root.MOCK && root.MOCK.markingText ? root.MOCK.markingText(m).replace(/([+−]\d[\d.]*) /g, "$1\u00a0") : "") : ""; };
    // A cell's data-label is its column's paper name: the stacked phone table shows it above the cell's buttons.
    const nameOf = (id) => (list.find(x => x.paper === id) || {}).name || id;
    const head = paperIds.map(id => { const s = list.find(x => x.paper === id); return `<th scope="col">${esc(s.name)}<span class="pyq-col-sub">${esc(s.count)} questions · ${esc(minutesText(s.minutes))}${marks(s) ? " · " + esc(marks(s)) : ""}</span></th>`; }).join("");
    const rows = years.map(y => {
      const cells = paperIds.map(id => {
        const ss = list.filter(s => s.year === y && s.paper === id);
        if (!ss.length) return `<td class="pyq-cell is-none" data-label="${esc(nameOf(id))}"><span aria-hidden="true">–</span><span class="sr-only">No paper</span></td>`;
        // Two exams' papers in one cell (msse-7: UPS 7 and the old PSS Class 8 of the same year): each
        // sitting is named for its exam, else its two "Take timed paper" buttons look the same.
        const byExam = new Set(ss.map(s => s.exam)).size > 1;
        return `<td class="pyq-cell" data-label="${esc(nameOf(id))}">` + ss.map(s => {
          const tag = [byExam ? s.short : "", s.shiftName].filter(Boolean).join(" · ");
          // Left out of the paper: dropped by the examiner in its key (provenance.pyq.dropped), or by us
          // (flagged items: an official key we dispute); any other shortfall is counted as ours too.
          const l = lastOf(s.key), missing = Math.max(0, s.count - s.n), dropped = Math.min(missing, s.dropped), ours = missing - dropped;
          return `<div class="pyq-sitting">` + (tag ? `<span class="pyq-shift">${esc(tag)}</span>` : "") +
            `<button type="button" class="btn btn-secondary pyq-go" data-pyq-start="${esc(s.key)}">Take timed paper<span class="sr-only">: ${esc(titleOf(s))}</span></button>` +
            `<span class="pyq-meta">${esc(metaText(lang(), s.n, dropped, ours, s.examiner))}</span>` +
            (l ? `<span class="pyq-last">Last: ${esc(round2(l.total.marks))} / ${esc(round2(l.total.max))}</span>` : "") + `</div>`;
        }).join("") + `</td>`;
      }).join("");
      const note = T(cfg.yearNotes[y]);
      return `<tr><th scope="row" class="pyq-year">${esc(y)}${note ? `<span class="pyq-year-note">${esc(note)}</span>` : ""}</th>${cells}</tr>`;
    }).join("");
    // Practise by topic: our questions and past ones mixed, or past papers only,
    // over a range of the unreserved years (the newest reserveRecentYears are
    // kept for the full papers).
    const open = [...new Set(list.filter(s => !reservedYear(p, s.exam, s.year)).map(s => s.year))].sort((a, b) => a - b);
    const chs = C.order.filter(c => C.chapter[c]);
    const yearOpts = (sel) => open.map(y => `<option value="${y}"${y === sel ? " selected" : ""}>${y}</option>`).join("");
    // Which papers are kept back, named by exam: a year alone was false where one exam's papers of
    // that year are kept and another's are served (the scholarship packs: April 2026 PSE/UPS kept,
    // the 2026 old-format papers in practice; tester 2026-12-08). "2026 PSE 4", "2025–2026 UPSC Prelims".
    const kept = new Map();
    for (const s of list) if (reservedYear(p, s.exam, s.year)) (kept.get(s.exam) || kept.set(s.exam, new Set()).get(s.exam)).add(s.year);
    const reserved = [...kept].map(([exam, ys]) => yearsText([...ys]) + " " + examShort(cfg, exam));
    const topic = cfg.topicPractice && chs.length && open.length
      ? `<h3 class="mk-sub">Practise by topic</h3><div class="pf-choose pyq-topic">` +
        `<label class="pf-field" for="pyqChapter"><span>Topic</span><select id="pyqChapter">` + chs.map(c => `<option value="${esc(c)}">${esc(C.chapter[c].name)}</option>`).join("") + `</select></label>` +
        `<label class="pf-field" for="pyqSource"><span>Questions</span><select id="pyqSource"><option value="mixed">Ours and past papers</option><option value="past">Past papers only</option></select></label>` +
        `<label class="pf-field" for="pyqFrom"><span>Past papers from</span><select id="pyqFrom">${yearOpts(open[0])}</select></label>` +
        `<label class="pf-field" for="pyqTo"><span>to</span><select id="pyqTo">${yearOpts(open[open.length - 1])}</select></label>` +
        `<button type="button" class="btn btn-primary" data-pyq-topic>Start set</button></div>` +
        `<p class="hint">New questions first, the length you chose under Practice by subject, marked like the exam. Every past question shows its year, paper and number.` +
        (reserved.length ? ` Questions from the ${esc(reserved.join(", "))} papers are kept for the full timed papers.` : "") +
        ` Past questions whose answer may have changed since are shown only in their year's paper, marked “As of” that year.</p>`
      : "";
    return `<section class="eh-card pyq-card" id="pyqHome" aria-labelledby="pyqTitle"><h2 id="pyqTitle" class="eh-card-title">${esc(cfg.title)}</h2>` +
      (cfg.intro ? `<p class="mk-intro-text">${esc(cfg.intro)}</p>` : "") +
      `<div class="eh-table-wrap"><table class="eh-table pyq-table" id="pyqTable"><caption class="sr-only">${esc(cfg.title)} by year</caption><thead><tr><th scope="col">Year</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>` +
      topic + cfg.notes.map(n => `<p class="mk-note">${esc(n)}</p>`).join("") + `</section>`;
  }
  // Years in the page's language (l: "en" or "mr", default the page's): consecutive years as a
  // range ("2024–2026"), as before; with a gap, listed ("2023 and 2026", "2021, 2023 and 2026"),
  // since a range would claim the years between (compliance r12 N2). Devanagari digits and
  // core/strings.js "q.and" (आणि) in Marathi: the hint's {list} goes into the Marathi sentence as is.
  function yearsText(years, l) {
    const mr = (l || lang()) === "mr";
    const d = (v) => (mr ? String(v).replace(/[0-9]/g, c => "०१२३४५६७८९"[c]) : String(v));
    const y = years.slice().sort((a, b) => a - b), last = y[y.length - 1];
    if (last - y[0] === y.length - 1) return d(y[0]) + (y.length > 1 ? "–" + d(last) : "");
    const and = ((root.I18N_STRINGS || {})["q.and"] || {})[mr ? "mr" : "en"] || (mr ? "आणि" : "and");
    return y.slice(0, -1).map(d).join(", ") + " " + and + " " + d(last);
  }
  const round2 = (x) => Math.round(x * 100) / 100;
  function minutesText(n) {
    if (!(n > 0)) return "";
    const h = Math.floor(n / 60), m = n % 60;
    return (h ? h + (h === 1 ? " hour" : " hours") : "") + (h && m ? " " : "") + (m ? m + " min" : "");
  }
  function note(text) { const n = $("pfHomeNote"); if (n) { n.textContent = text; n.hidden = false; } }

  // ── Starting ──
  function loadAll(p) {
    const C = root.RUNNER.ctxFor(p);
    // Every chapter with questions, not only the practice ones: a full paper's reserved year
    // and easy questions are kept out of practice but belong in the paper (tester N1).
    return C.store.ensureChunks((C.all || C.order).slice()).then(list => [].concat(...list.map(d => d.questions)).filter(q => q._pyq && q._levels && q._levels[C.id] && C.chapter[q._section]));
  }
  // Sign up first: no past paper or topic set without an account (as core/runner.js
  // and core/mock.js), except in the owner's preview (core/preview.js).
  const inPreview = () => { try { return typeof root.EXAMSTDY_PREVIEW === "function" && root.EXAMSTDY_PREVIEW() === true; } catch (_) { return false; } };
  const signedOut = () => !!(root.SATPREP_GUEST || root.SATPREP_DEVICE_GUEST) && !inPreview();
  function startPaper(key, checked) {
    if (!pack || signedOut() || !root.MOCK) return;
    // Plans (core/plans.js): a full paper counts as a mock for the free tier.
    if (!checked && root.PLANS && root.PLANS.active()) {
      root.PLANS.gateMock(pack.id).then(g => { if (g.ok) { if (g.count) root.PLANS.noteMock(pack.id); startPaper(key, true); } });
      return;
    }
    note("Loading the paper…");
    Promise.all([loadAll(pack), root.EXAM_ROUTER.loadMath().catch(() => null)]).then(([qs]) => {
      const pl = planFor(pack, key, qs);
      if (!pl || !pl.n) { note("That paper couldn't load. Try again later."); return; }
      root.MOCK.startPlan(pl.paper, pl);
    }).catch(err => {
      console.warn("Previous year paper didn't load: " + (err && err.stack || err));
      note("The paper couldn't load. Check your connection and try again.");
    });
  }
  // ── Per-question marking and option labels ──
  // A question's scheme: its section's (base), except a question the exam
  // marks on its own terms: graded option marks (MPSC decision-making: each
  // option earns its marks, never negative; SCORING.marks reads optionMarks),
  // or no negative marking.
  function schemeFor(q, base) {
    const y = q && q._pyq;
    if (!y) return base;
    if (Array.isArray(y.optionMarks) && y.optionMarks.length) return Object.assign({}, base, { correct: Math.max(...y.optionMarks), wrong: 0, optionMarks: y.optionMarks });
    if (y.noNegative) return Object.assign({}, base, { wrong: 0 });
    return base;
  }
  // How the exam labels its options: "letters" (A-D, the default) or "numeric" (1-4, MPSC's booklets).
  function examConfig(q) {
    const y = q && q._pyq;
    if (!y) return null;
    for (const p of [root.RUNNER && root.RUNNER.pack && root.RUNNER.pack(), root.MOCK && root.MOCK.pack && root.MOCK.pack(), pack]) {
      const cfg = p && config(p), e = cfg && cfg.exams.find(x => x.exam === y.exam);
      if (e) return e;
    }
    return null;
  }
  function optionStyle(q) { const e = examConfig(q); return e ? e.optionLabels : "letters"; }

  // ── What practice may draw (owner decisions 2026-11-21) ──
  // The newest practice.pyq.reserveRecentYears years of each exam in the pack
  // (counted back from that exam's newest paper in the manifest, so it rolls
  // forward) are reserved for the full timed papers; and a past question whose
  // answer may have changed (asOf) shows only in its year's paper. Everything
  // else, past or ours, may be drawn by daily practice, sets and mocks.
  // exam: that exam's own count (pyq.exams[].reserveRecentYears) when it has one.
  function reserveYears(p, exam) {
    const cfg = exam ? config(p) : null, e = cfg && cfg.exams.find(x => x.exam === exam);
    if (e && e.reserveRecentYears !== null) return e.reserveRecentYears;
    const r = p && p.json && p.json.practice && p.json.practice.pyq && p.json.practice.pyq.reserveRecentYears;
    return Number.isInteger(r) && r > 0 ? r : 0;
  }
  function newestYear(p, exam) {
    const M = manifestPyq(p);
    let y = -Infinity;
    for (const m of (M && M.papers) || []) if (m.exam === exam && m.year > y) y = m.year;
    return y;
  }
  // practice.pyq.reservedYears: papers kept for the full papers for good, whatever newer paper
  // arrives, each { exam, year } (the scholarship exams' April 2026 new-format papers: a 2027 paper
  // doesn't release them, and the same year's old-format papers, another exam, stay in practice).
  function pinned(p, exam, year) {
    const y = p && p.json && p.json.practice && p.json.practice.pyq && p.json.practice.pyq.reservedYears;
    return Array.isArray(y) && y.some(e => e && e.exam === exam && e.year === year);
  }
  function reservedYear(p, exam, year) {
    if (pinned(p, exam, year)) return true;
    const r = reserveYears(p, exam);
    return r > 0 && year > newestYear(p, exam) - r;
  }
  function isReserved(p, q) { return !!(q && q._pyq && reservedYear(p, q._pyq.exam, q._pyq.year)); }
  function isOutdated(q) { return !!(q && q._pyq && q._pyq.asOf); }
  // May practice (daily plan, sets, mocks, topic sets) show q? Full papers ignore this (inPractice:
  // not reserved, outdated, disputed, below the floor, or another medium's).
  // A disputed official key (or no correct option): kept in full papers, scored by the official key, never in practice.
  function isDisputed(q) { return !!(q && q._pyq && q._pyq.keyDisputed); }
  // practice.pyq.floor: a past question rated easy stays out of practice too (the difficulty floor),
  // and so does one that plays easy (toughness 1) under a medium label (the scholarship exams'
  // old papers, owner's no-easy rule).
  function belowFloor(p, q) {
    const f = p && p.json && p.json.practice && p.json.practice.pyq && p.json.practice.pyq.floor === true;
    return f && (((q._levels && q._levels[p.id]) || q._difficulty) === "easy" || q._toughness === 1);
  }
  // A question link (?q=, core/qlink.js; the landing's ad questions) to a question of a reserved
  // year: shown, unless the pack says practice.pyq.linkReserved "landing" (the scholarship exams,
  // whose newest paper is only a full mock): then only a question its landing list names
  // (pack.json landing.five, landing.spare or landing.linkOnly), the explicit showcase exception.
  // linkOnly: an ad's question that opens from its ?q= link but never shows by default (one
  // medium's question, e.g. msse-4 Q31 Marathi medium, tools/landing-five.js). They still count in full papers.
  // Under the floor (toughness 1, or rated easy) never: a link opens a one-question practice set, and
  // practice keeps those out (tester B3, ea50bca5; the build writes no link file for them either). A
  // payload's stand-in carries the file's toughness and levels (core/qlink.js accept, r18: a stale
  // file the host still serves is refused signed out too); the signed-in set (core/runner.js loadLinked) checks the item.
  function linkable(p, q) {
    if (q && q._pyq && belowFloor(p, q)) return false;
    if (!q || !q._pyq || !isReserved(p, q)) return true;
    const pp = p && p.json && p.json.practice && p.json.practice.pyq;
    if (!pp || pp.linkReserved !== "landing") return true;
    const L = p.json.landing || {}, short = (id) => String(id).slice(String(id).indexOf(":") + 1);
    const want = short(q._id);
    return [].concat(L.five || [], L.spare || [], L.linkOnly || []).some(id => short(id) === want);
  }
  // Our own questions under the floor too: one that plays easy (toughness 1) stays out of practice.
  const ownBelowFloor = (p, q) => !!(p && p.json && p.json.practice && p.json.practice.pyq && p.json.practice.pyq.floor === true) && q._toughness === 1;
  // pyq.media: a past question printed for one medium (provenance.pyq.shift) is practice only for that
  // medium's students, as its full paper is (mediaPapers, planFor); the shared questions (no shift) for
  // all. Else English-medium students got the Marathi-only PSS 2017 Paper 2 in Marathi (tester B1, ea50bca5).
  // Read from pack.json here, not config(): inPractice runs on every question of a pool.
  function otherMedium(p, q) {
    const media = q._pyq.shift && p && p.json && p.json.pyq && p.json.pyq.media;
    if (!media || typeof media !== "object") return false;
    const v = P() && P().activeVariant ? P().activeVariant(p.id) : null;
    return media[v] !== q._pyq.shift;
  }
  function inPractice(p, q) { return !q || (!q._pyq ? !ownBelowFloor(p, q) : !isReserved(p, q) && !isOutdated(q) && !isDisputed(q) && !belowFloor(p, q) && !otherMedium(p, q)); }

  // A topic set (pure; tests): from one chapter's questions, the practice-safe
  // ones; source "past" keeps only past questions; past questions only from
  // the years [from, to]; units (a set's questions) whole, unseen first.
  function topicIds(p, questions, opts) {
    const o = opts || {}, cfg = config(p);
    const from = Number(o.from) || -Infinity, to = Number(o.to) || Infinity;
    const qs = questions.filter(q => inPractice(p, q) && (q._pyq
      ? (!cfg || cfg.exams.some(e => e.exam === q._pyq.exam)) && q._pyq.year >= from && q._pyq.year <= to
      : o.source !== "past"));
    const seen = o.seen || new Set(), random = o.random || Math.random, len = o.length || 10;
    const groups = new Map();
    for (const q of qs) { const k = q._set || q._id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
    const units = [...groups.values()];
    for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [units[i], units[j]] = [units[j], units[i]]; }
    units.sort((a, b) => (a.some(q => seen.has(q._id)) ? 1 : 0) - (b.some(q => seen.has(q._id)) ? 1 : 0));
    const ids = [];
    for (const u of units) {
      if (ids.length >= len) break;
      if (ids.length && ids.length + u.length > len + 1) continue;
      for (const q of u.slice().sort((a, b) => (a._pyq ? a._pyq.n : 0) - (b._pyq ? b._pyq.n : 0))) ids.push(q._id);
    }
    return ids;
  }
  function startTopic(chapter, source, from, to) {
    if (!pack || !chapter || signedOut()) return;
    const C = root.RUNNER.ctxFor(pack), cfg = config(pack);
    note("Loading questions…");
    C.store.ensureChunks([chapter]).then(list => {
      const pool = [].concat(...list.map(d => d.questions)).filter(q => q._levels && q._levels[C.id]);
      const seen = new Set();
      for (const b of C.banks) { try { for (const id of JSON.parse(localStorage.getItem(root.STORAGE_KEYS.bankKey(b, "seen")) || "[]")) seen.add(id); } catch (_) {} }
      const len = (() => { const s = $("pfLength"); return s ? Number(s.value) || 10 : 10; })();
      const ids = topicIds(pack, pool, { source, from, to, seen, length: len });
      if (!ids.length) { note("There are no questions for that choice."); return; }
      const range = from && to ? (String(from) === String(to) ? " " + from : " " + from + "–" + to) : "";
      root.RUNNER.start({ ids, length: ids.length,
        label: (C.chapter[chapter] ? C.chapter[chapter].name : "Topic") + (source === "past" ? " · " + cfg.title + range : " · with past papers" + range) });
    }).catch(err => {
      console.warn("Topic set didn't load: " + (err && err.stack || err));
      note("Those questions couldn't load. Check your connection and try again.");
    });
  }
  // In the review of a disputed question: provenance.pyq.key_dispute ("UPSC's key: option (c). Many solvers argue ..."),
  // then which key the paper was marked by, from q._pyq.keySource: our solved key (the examiner's key not found),
  // the examiner's provisional key, or the examiner's key (named: "MSCE's key"; ExamStdy's wording is never "official").
  // In the page's language (r25, tester Info 1 of r23: English on Marathi pages), from core/strings.js
  // pyq.disputed / pyq.marked*; the English here is the line as it always was. Marathi names the
  // provisional key's examiner in the genitive (परीक्षा परिषदेच्या), as metaText names it as agent.
  const KEY_EN = { "pyq.disputed": "Disputed key.", "pyq.markedSolved": "Marked here by our solved key.", "pyq.markedProvisional": "Marked here by {body}'s provisional key.",
    "pyq.markedOfficial": "Marked here by {body}'s key.", "pyq.ofName": "{body}" };
  function keyWord(k) { const l = lang(), e = (root.I18N_STRINGS || {})[k]; return (e && typeof e[l] === "string" ? e[l] : null) || KEY_EN[k] || ""; }
  function markedBy(q) {
    const ks = q._pyq.keySource;
    if (ks === "solved") return keyWord("pyq.markedSolved");
    // The examiner's name, the way the provisional line names it (genitive on a Marathi page).
    const e = examConfig(q), name = e ? e.examiner : String(q._pyq.exam).split(" ")[0];
    // English names MSCE for its paper codes (PUP, PSS, PSE, UPS), never the code itself (r43 B1).
    const body = lang() !== "mr" ? (MSCE.includes(name) ? "MSCE" : name) : MSCE.includes(name) || name === "MSCE" ? keyWord("pyq.ofMsce") : COMMISSIONS.includes(name) ? keyWord("pyq.ofCommission") : keyWord("pyq.ofName").replace("{body}", name);
    if (ks === "official-provisional") return keyWord("pyq.markedProvisional").replace("{body}", body);
    return keyWord("pyq.markedOfficial").replace("{body}", body);
  }
  // The item's own note (provenance.pyq.key_dispute) is written in English only (content/PYQ.md), so a
  // Marathi page shows the fixed words alone rather than an English sentence inside Marathi.
  function disputeHtml(q) {
    if (!isDisputed(q)) return "";
    const note = lang() === "mr" ? "" : esc(q._pyq.disputeNote || "") + " ";
    return '<div class="pyq-dispute"><b>' + esc(keyWord("pyq.disputed")) + "</b> " + note + esc(markedBy(q)) + "</div>";
  }
  // "As of 2019": a past question whose answer may have changed since.
  function asOfText(q) { return isOutdated(q) ? "As of " + q._pyq.asOf + ": the answer may have changed since" : ""; }

  if (typeof document !== "undefined") document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-pyq-start],[data-pyq-topic]");
    if (!el || !pack) return;
    if (el.dataset.pyqStart) startPaper(el.dataset.pyqStart);
    else if (el.hasAttribute("data-pyq-topic")) startTopic(($("pyqChapter") || {}).value, ($("pyqSource") || {}).value, ($("pyqFrom") || {}).value, ($("pyqTo") || {}).value);
  });

  root.PYQ = { config, mediumShift, belowFloor, linkable, otherMedium, available, sittings, paperOf, planFor, labelFor, metaText, yearsText, acceptedBy, asOfText, disputeHtml, isDisputed, markedBy, schemeFor, optionStyle, homeHtml, startPaper, startTopic, topicIds, inPractice, isReserved, isOutdated, reserveYears, newestYear, parseKey, KEY_PREFIX };
  if (typeof module !== "undefined" && module.exports) module.exports = root.PYQ;
})(typeof self !== "undefined" ? self : globalThis);
