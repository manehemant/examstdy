/*
 * Exam search (platform P2, ops/backlog.md E1.9): "Which exam are you
 * preparing for?" on the first screen. Forgiving on purpose: an exam is found
 * by its own name, its short forms and common words for it (IIT -> JEE Main,
 * medical -> NEET, IAS or civil services -> UPSC, Rajyaseva -> MPSC), its
 * Hindi and Marathi names, and with a typo or two. Pure functions over the
 * pack registry (EXAM_ROUTER.catalog(): live, beta and coming-soon packs;
 * hidden packs are never in it, so they can't be found), so tests run it in
 * Node too.
 *
 * A search with no match (the exam builder, owner 2026-11-17): a typo gets
 * "Did you mean" (classify: the closest registry exams); an unknown name or a
 * family we don't offer (the Olympiads) gets "Request <exam>": we check it's
 * a public exam and build its practice. The request is the exam's name; a
 * signed-in adult may also ask to be emailed when it's ready (core/workspace.js,
 * supabase/migrations/20261118000004_exam_builder.sql request_exam_build). A
 * copy of the name is kept on this device (satprep:exam-requests, outside the
 * progress keys, so it never syncs). In the demo it stays on the device and
 * in the mock server.
 *
 *   EXAM_SEARCH.search(query, catalog)  [{ id, score, via }] best first ([] for an empty query)
 *   EXAM_SEARCH.normalize(s)            lower case, no punctuation, Devanagari kept
 *   EXAM_SEARCH.distance(a, b)          edit distance (a swap of two letters counts 1)
 *   EXAM_SEARCH.ALIASES                 the extra names per pack id
 *   EXAM_SEARCH.family(query)           a known exam family ExamStdy doesn't offer
 *                                       (FAMILIES: the Olympiads), or null
 *   EXAM_SEARCH.classify(query, catalog) what the picker shows for a query:
 *                                       { kind: "empty" | "match" | "typo" | "family" | "unknown",
 *                                         hits, suggestions (typo: up to 3 ids), family,
 *                                         related ([{ id, subjects }]), name (to request) }
 *   EXAM_SEARCH.RELATED                 a family's exams that practise similar subjects
 *   EXAM_SEARCH.saveRequest(name, storage) / requests(storage)
 */
(function (root) {
  "use strict";

  // Extra names per pack, besides its catalogue name. English, then Hindi, then Marathi.
  const ALIASES = Object.freeze({
    "jee-main": ["jee", "jee main", "jee mains", "iit", "iit jee", "iitjee", "nta jee", "jee paper 1", "aieee", "engineering", "engineering entrance", "btech", "b tech", "be btech",
      "जेईई", "जेईई मेन", "जेईई मेन्स", "आईआईटी", "आईआईटी जेईई", "इंजीनियरिंग",
      "जेईई मुख्य", "आयआयटी", "अभियांत्रिकी"],
    "jee-adv": ["jee advanced", "jee adv", "jee advance", "iit advanced", "iit jee advanced", "jee paper 2 advanced",
      "जेईई एडवांस्ड", "जेईई एडवांस",
      "जेईई ॲडव्हान्स्ड", "जेईई प्रगत"],
    neet: ["neet", "neet ug", "medical", "medical entrance", "mbbs", "doctor", "aipmt", "bds", "bams",
      "नीट", "नीट यूजी", "मेडिकल", "डॉक्टर", "एमबीबीएस",
      "वैद्यकीय", "वैद्यकीय प्रवेश"],
    "upsc-pre": ["upsc", "ias", "ips", "ifs", "civil services", "civil service", "cse", "upsc prelims", "upsc cse", "csat", "gs prelims", "collector",
      "यूपीएससी", "आईएएस", "सिविल सेवा", "संघ लोक सेवा आयोग", "आईपीएस",
      "युपीएससी", "आयएएस", "नागरी सेवा", "केंद्रीय लोकसेवा आयोग"],
    "mpsc-pre": ["mpsc", "rajyaseva", "rajya seva", "state services", "maharashtra psc", "maharashtra public service commission", "mpsc prelims", "mpsc rajyaseva",
      "एमपीएससी", "राज्य सेवा", "महाराष्ट्र लोक सेवा आयोग",
      "राज्यसेवा", "महाराष्ट्र लोकसेवा आयोग", "एमपीएससी राज्यसेवा"],
    sat: ["sat", "psat", "psat 8 9", "psat nmsqt", "psat 10", "digital sat", "college board", "us college admission",
      "सैट", "एसएटी"],
    gre: ["gre", "gre general", "graduate record examination", "ms abroad", "masters abroad", "ms in us",
      "जीआरई"],
  });

  // Exam families people look for that ExamStdy doesn't offer (no pack, no
  // card, no dates promised): the picker says so and offers the request form
  // pre-filled with the family's name, so the request is counted under one
  // name. aliases: whole names (an exact match, a near miss, or the name as
  // words inside the query); stems: a word of the query that starts with one
  // ("olympiads"), is a near miss of one ("olympaid"), or is its first five
  // letters or more ("olymp"). Codes of three or four letters only match
  // exactly ("imo" isn't "ias"). English, then Hindi, then Marathi.
  const FAMILIES = Object.freeze([
    Object.freeze({
      id: "olympiads",
      name: "Olympiads",
      aliases: Object.freeze(["olympiad", "olympiads", "science olympiad", "maths olympiad", "math olympiad", "mathematics olympiad",
        "nso", "imo", "ieo", "nsep", "nsec", "nsejs", "inmo", "ioqm",
        "ओलंपियाड", "ओलिंपियाड", "ऑलिंपियाड", "ऑलिम्पियाड"]),
      stems: Object.freeze(["olympiad", "ओलंपियाड", "ओलिंपियाड", "ऑलिंपियाड", "ऑलिम्पियाड"]),
    }),
  ]);

  // "Meanwhile, these practise similar subjects": for a family we don't offer,
  // the exams that share its subjects (a short, hand-made list; none for an
  // unknown name). subjects is the card's second line.
  const RELATED = Object.freeze({
    olympiads: Object.freeze([
      Object.freeze({ id: "jee-main", subjects: "Physics, Chemistry, Maths" }),
      Object.freeze({ id: "jee-adv", subjects: "Physics, Chemistry, Maths" }),
      Object.freeze({ id: "neet", subjects: "Physics, Chemistry, Biology" }),
    ]),
  });

  // Lower case, accents off Latin letters, punctuation to spaces. Devanagari
  // vowel signs and the virama are marks (\p{M}), so they stay; the joiners
  // some Marathi spellings use (ZWJ, ZWNJ) are dropped.
  function normalize(s) {
    let t = String(s == null ? "" : s).normalize("NFKC").toLowerCase();
    t = t.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
    t = t.replace(/[‌‍]/g, "");
    t = t.replace(/[^\p{L}\p{M}\p{N}\s]+/gu, " ");
    return t.replace(/\s+/g, " ").trim();
  }

  // Optimal string alignment distance over code points: insertions, deletions,
  // substitutions and swaps of neighbours each cost 1.
  function distance(a, b) {
    const x = Array.from(a), y = Array.from(b);
    const m = x.length, n = y.length;
    if (!m) return n;
    if (!n) return m;
    const d = [];
    for (let i = 0; i <= m; i++) { d.push(new Array(n + 1).fill(0)); d[i][0] = i; }
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = x[i - 1] === y[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[m][n];
  }
  // How many typos a word of this length may have and still match.
  function allowed(len) { return len <= 3 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : 3; }
  // A near miss: within the typos allowed for its length. Short words (five
  // letters or fewer, mostly acronyms) may only have a letter missing, added or
  // two swapped, never a different letter: "upcs" is UPSC, but "mpsc" isn't
  // UPSC and "psat" isn't CSAT.
  function nearMiss(a, b) {
    const la = Array.from(a).length, lb = Array.from(b).length;
    const d = distance(a, b);
    if (d > allowed(Math.min(la, lb))) return -1;
    if (d === 1 && Math.min(la, lb) <= 5 && la === lb && Array.from(a).sort().join("") !== Array.from(b).sort().join("")) return -1;
    return d;
  }

  // How well query q (normalized) matches name a (normalized): 0 (not at all) to 100.
  function scoreName(q, a) {
    if (!q || !a) return 0;
    if (q === a) return 100;
    const qs = q.split(" "), as = a.split(" ");
    const qLen = Array.from(q).length;
    // Typing the start of a name: "ne" -> neet, "civil ser" -> civil services.
    if (qLen >= 2 && a.startsWith(q)) return 85 - Math.min(10, Array.from(a).length - qLen);
    // The name inside a longer query ("preparing for neet 2027"), less for each
    // extra word; and a whole-string typo ("neeet", "upcs", "rajyseva"). The
    // better of the two counts, so a close typo of a longer name beats a
    // shorter name that is merely contained ("iit jee advnced": JEE Advanced
    // before JEE Main).
    const inside = as.length <= qs.length && (" " + q + " ").includes(" " + a + " ") ? 80 - 10 * (qs.length - as.length) : 0;
    const d = nearMiss(q, a);
    const typo = d >= 0 ? 78 - 6 * d : 0;
    if (inside || typo) return Math.max(inside, typo);
    // Word by word: every query word starts, or is a near miss of, a word of the name.
    let total = 0;
    for (const w of qs) {
      const wl = Array.from(w).length;
      let best = 0;
      for (const t of as) {
        if (w === t) best = Math.max(best, 1);
        else if (wl >= 2 && t.startsWith(w)) best = Math.max(best, 0.85);
        else {
          const dd = nearMiss(w, t);
          if (dd >= 0) best = Math.max(best, 0.8 - 0.1 * dd);
        }
      }
      if (!best) return 0;
      total += best;
    }
    return Math.round(60 * total / qs.length);
  }

  // [{ id, score, via }] for every catalogue entry that matches, best first;
  // ties keep the catalogue's order.
  function search(query, catalog) {
    const q = normalize(query);
    if (!q) return [];
    const out = [];
    (catalog || []).forEach((e, i) => {
      if (!e || !e.id) return;
      const names = [e.name].concat(ALIASES[e.id] || []);
      let best = 0, via = "";
      for (const n of names) {
        const s = scoreName(q, normalize(n));
        if (s > best) { best = s; via = n; }
      }
      // The description's words count a little (a subject: "biology" -> NEET).
      if (best < 40 && e.description && Array.from(q).length >= 4) {
        const words = normalize(e.description).split(" ");
        if (words.some(w => w === q || (w.startsWith(q) && Array.from(q).length >= 5))) { best = 40; via = "description"; }
      }
      if (best >= 40) out.push({ id: e.id, score: best, via, order: i });
    });
    out.sort((a, b) => b.score - a.score || a.order - b.order);
    // An exact name keeps only the strong runners-up ("iit": JEE Advanced too).
    const top = out.length ? out[0].score : 0;
    return out.filter(r => top < 100 || r.score >= 60).map(({ id, score, via }) => ({ id, score, via }));
  }

  // The family the query names (FAMILIES above), or null.
  function family(query) {
    const q = normalize(query);
    if (!q) return null;
    const words = q.split(" ");
    for (const f of FAMILIES) {
      const byName = f.aliases.some(a => {
        const n = normalize(a);
        return n === q || (" " + q + " ").includes(" " + n + " ") || (Array.from(n).length > 4 && nearMiss(q, n) >= 0);
      });
      const byStem = words.some(w => f.stems.some(st => w.startsWith(st) || (Array.from(w).length >= 5 && st.startsWith(w)) || nearMiss(w, st) >= 0));
      if (byName || byStem) return { id: f.id, name: f.name };
    }
    return null;
  }

  // What the picker shows for a query. "match": the cards (an exact name, the
  // start of one, a name inside the query, a subject); "typo": no name
  // matched as typed, but some are close ("jee mian" -> JEE Main): "Did you
  // mean"; "family": a family we don't offer (it wins over weaker matches:
  // "maths olympiad" isn't JEE); "unknown": nothing close. name is what a
  // request would be for: the family's name, else the query as typed.
  function classify(query, catalog) {
    const q = normalize(query);
    const out = { kind: "empty", hits: [], suggestions: [], family: null, related: [], name: cleanRequest(query) };
    if (!q) return out;
    out.hits = search(query, catalog);
    const fam = family(query);
    if (fam) {
      const have = new Set((catalog || []).map(e => e && e.id));
      return Object.assign(out, { kind: "family", family: fam, name: fam.name, related: (RELATED[fam.id] || []).filter(r => have.has(r.id)) });
    }
    if (!out.hits.length) return Object.assign(out, { kind: "unknown" });
    const top = out.hits[0];
    const whole = top.via && top.via !== "description" && (" " + q + " ").includes(" " + normalize(top.via) + " ");
    if (top.score >= 80 || top.via === "description" || whole) return Object.assign(out, { kind: "match" });
    // The close ones, then the exams whose name starts with the query's first
    // word ("jee mian": JEE Main, then JEE Advanced).
    const ids = out.hits.map(h => h.id);
    const first = q.split(" ")[0];
    if (Array.from(first).length >= 3) {
      for (const e of catalog || []) if (e && e.id && !ids.includes(e.id) && normalize(e.name).split(" ")[0] === first) ids.push(e.id);
    }
    return Object.assign(out, { kind: "typo", suggestions: ids.slice(0, 3) });
  }

  // ── Requests for an exam that isn't here (a copy on this device) ──
  const REQUESTS_KEY = "satprep:exam-requests";
  const MAX_REQUESTS = 20;
  const REQUEST_MAX_LEN = 80;
  function cleanRequest(name) { return String(name == null ? "" : name).replace(/\s+/g, " ").trim().slice(0, REQUEST_MAX_LEN); }
  function requests(storage) {
    try {
      const v = JSON.parse((storage || root.localStorage).getItem(REQUESTS_KEY) || "[]");
      return Array.isArray(v) ? v.filter(r => r && typeof r.name === "string") : [];
    } catch (_) { return []; }
  }
  // Why a name can't be kept, or null: only an exam's name, never something
  // that looks like contact details (an "@", a web address, 6 or more digits),
  // as the server refuses too (compliance P2 F5): the rules of
  // exam_build_clean() (20261118000004_exam_builder.sql): 2 to 80 letters
  // (Latin or Devanagari), digits, spaces and & ( ) - . with a letter, and
  // nothing that looks like a message about a person (PERSONAL: a title, "my
  // name", "call me", phone, WhatsApp, email and the like).
  const NAME_OK = /^[A-Za-z0-9\u00C0-\u024F\u0900-\u097F &().\-]+$/;
  const HAS_LETTER = /[A-Za-z\u00C0-\u024F\u0900-\u097F]/;
  const PERSONAL = /(^|[^a-z])(mr|mrs|miss|shri|smt|my name|i am|call me|call|contact|phone|mobile|whatsapp|telegram|instagram|insta|email|e-mail|gmail|yahoo|hotmail|address)([^a-z]|$)/;
  function requestProblem(name) {
    const n = cleanRequest(String(name == null ? "" : name).normalize("NFC").replace(/[\u200C\u200D]/g, ""));
    if (!n) return "Type the exam's name first.";
    if (/@|https?:|www\./i.test(n) || /[a-z0-9]\.(com|in|org|net|co|io|edu|gov)(\.|\s|$)/i.test(n) || (n.match(/\d/g) || []).length >= 6) return "Type just the exam's name, with no email, web address or phone number.";
    if (Array.from(n).length < 2 || !HAS_LETTER.test(n)) return "Type the exam's name, at least two letters.";
    if (!NAME_OK.test(n)) return "Use only letters, numbers, spaces and & ( ) - . in the exam's name.";
    if (PERSONAL.test(n.toLowerCase())) return "Type just the exam's name, with nothing about you or anyone else.";
    return null;
  }
  // Returns the saved request, or null for a name that can't be kept
  // (requestProblem). The same name again isn't saved twice.
  function saveRequest(name, storage) {
    const n = cleanRequest(name);
    if (requestProblem(n)) return null;
    const list = requests(storage);
    if (!list.some(r => normalize(r.name) === normalize(n))) list.push({ name: n, at: new Date().toISOString() });
    try { (storage || root.localStorage).setItem(REQUESTS_KEY, JSON.stringify(list.slice(-MAX_REQUESTS))); } catch (_) {}
    return { name: n };
  }

  const EXAM_SEARCH = { ALIASES, FAMILIES, RELATED, family, classify, REQUESTS_KEY, REQUEST_MAX_LEN, normalize, distance, scoreName, search, requests, saveRequest, cleanRequest, requestProblem };
  root.EXAM_SEARCH = EXAM_SEARCH;
  if (typeof module !== "undefined" && module.exports) module.exports = EXAM_SEARCH;
})(typeof self !== "undefined" ? self : globalThis);
