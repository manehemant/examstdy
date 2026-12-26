/*
 * Exam packs: the registry every exam (SAT first) plugs into, and the views the
 * page reads its exam facts from (platform plan, section 1).
 *
 * A pack is declarative data (packs/<id>/pack.json: names, variants and their
 * score scales, the syllabus, practice settings, onboarding, levels, dashboard
 * series, storage-key prefix) plus hooks for anything procedural or legacy
 * (packs/<id>/pack.js). pack.js embeds its pack.json (tools/build-packs.js),
 * so a pack is there synchronously, from the shell cache when offline, before
 * script.js runs. Load order: core/exam-packs.js, packs/<id>/pack.js, script.js.
 *
 *   EXAM_PACKS.register(packJson, hooks)   checks the pack, then adds it
 *   EXAM_PACKS.get(id)                     { id, json, hooks, model } or null
 *   EXAM_PACKS.active()                    the pack script.js runs (ACTIVE: "sat";
 *                                          the exam workspace a student picked is
 *                                          core/exam-router.js's, platform E1.8)
 *   EXAM_PACKS.views(id)                   new objects in the shapes script.js has
 *                                          always used (see views() below)
 *   EXAM_PACKS.syllabus(id, variant?)      the syllabus to show: papers, subjects,
 *                                          chapters (weight) and their topics (only
 *                                          the variant's subjects when it's given)
 *   EXAM_PACKS.check(packJson, hooks)      throws on a pack the views can't use
 *   EXAM_PACKS.text(v)                     a name written as "x" or { en: "x", mr: ... }, in the page's language
 *   EXAM_PACKS.factValue(v)                a fact written as { value, source,
 *                                          verifiedOn } (or plainly) -> its value
 *   EXAM_PACKS.variantOf(json, id)         the variant with that id, else the default
 *   EXAM_PACKS.variantSubjects(json, id)   the syllabus subjects that variant takes
 *                                          (variants[].subjects), or null: all of them
 *   EXAM_PACKS.mediumVariant(json, medium) the variant onboarding.medium maps a school
 *                                          medium to, or null
 *   EXAM_PACKS.activeVariant(id)           the variant this student practises: the one
 *                                          stored at onboarding, else the default
 *   EXAM_PACKS.needsMedium(id)             true while a pack with onboarding.medium has
 *                                          no medium stored (core/workspace.js asks it)
 *
 * Variant subjects and school medium (the scholarship packs, msse-4 and msse-7,
 * 2026-12-06): variants[].subjects lists the syllabus subjects a variant takes
 * (Marathi medium: Marathi first language, maths, English third language,
 * intelligence test), so practice, mocks and the syllabus of an English-medium
 * student never show Marathi first-language chapters. onboarding.medium
 * ({ options, variant: { medium: variant id } }) is how the student's school
 * medium picks the variant (core/workspace.js asks it). languages.default is
 * the pack's starting language (core/i18n.js reads it), one of languages.ui.
 *
 * Syllabus model: subjects own the topic order (and match the data files:
 * reading, writing, math); sections are what a test scores (rw, math), each
 * made of subjects and split into content domains, which hold the topics
 * (name, icon, tip, fallback difficulty). Every topic is in exactly one
 * subject and one domain.
 *
 * pack.json may write the syllabus in either of two shapes (E1.8):
 *   { subjects, sections }   the model itself (SAT; JEE Main, JEE Advanced and
 *                            NEET, with chapters in the topic position)
 *   [{ subject, bank, paper, name, chapters: [{ id, weight, topics: [{ id }] }] }]
 *                            the plan's shape (GRE, UPSC, MPSC): each paper is a
 *                            section, each subject one domain of it, and its
 *                            chapters are the model's topics
 * Chapter and topic names the plan's shape leaves out come from the content
 * banks' syllabus.json files, which tools/build-packs.js copies into pack.js
 * (hooks.names: { chapters: { id: { name, topics: [[id, name], ...] } } }).
 */
(function (root) {
  "use strict";

  const ACTIVE = "sat";
  const packs = {};

  // Question types a pack's paper may name (platform plan, section 1, plus
  // select-sentence for GRE select-in-passage). core/qtypes.js renders them;
  // a type it doesn't have yet only means that practice isn't runnable yet.
  const QTYPE_NAMES = ["mcq-single", "mcq-multi", "numeric", "assertion-reason", "statement-count", "match-list",
    "matrix-match", "multi-blank", "select-two", "quant-comparison", "select-sentence", "set", "written"];
  const COLORS = ["s1", "s2", "s3", "s4"];

  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const isPosInt = (v) => Number.isInteger(v) && v > 0;
  // Names a pack writes as plain strings or as { en: ..., mr: ... }: the page's language
  // (core/i18n.js) when the pack has it, else English.
  function text(v) {
    if (!isObj(v)) return typeof v === "string" ? v : "";
    const lang = root.I18N && typeof root.I18N.lang === "function" ? root.I18N.lang() : "en";
    return typeof v[lang] === "string" && v[lang] ? v[lang] : (typeof v.en === "string" ? v.en : "");
  }
  // A fact written as { value, source, verifiedOn } (the exam-pattern lane's
  // form for facts with their own source), or plainly.
  function factValue(v) { return isObj(v) && "value" in v && ("source" in v || "verifiedOn" in v) ? v.value : v; }
  // "gs.history" -> "History": a last resort for a chapter with no name anywhere.
  function idName(id) {
    const s = String(id).split(".").pop().replace(/-/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // The syllabus as the model above (a new object; topic objects are copies,
  // with subject and name filled in for the plan's shape).
  function model(json, hooks) {
    const syl = json.syllabus;
    if (!Array.isArray(syl)) return { subjects: syl.subjects, sections: syl.sections, planShape: false };
    const names = (hooks && hooks.names && hooks.names.chapters) || {};
    const paperSections = Array.isArray(factValue((json.paper || {}).sections)) ? factValue(json.paper.sections) : [];
    const subjects = [], sections = [], byPaper = {};
    for (const e of syl) {
      if (!isObj(e) || !Array.isArray(e.chapters)) throw new Error("exam pack " + json.id + ": each syllabus entry needs chapters");
      const paper = e.paper || e.subject;
      subjects.push({ id: e.subject, name: text(e.name), bank: e.bank, paper, topics: e.chapters.map(c => c.id) });
      let sec = byPaper[paper];
      if (!sec) {
        const ps = paperSections.find(s => s && s.id === paper);
        const own = syl.find(x => x.subject === paper);
        // Multi-paper exams (paper.sectionsFrom): the default variant's paper of that id names it.
        const dv = (json.variants || []).find(v => v && v.default) || {};
        const vp = Array.isArray(dv.papers) ? dv.papers.find(x => x && x.id === paper) : null;
        sec = byPaper[paper] = { id: paper, name: (ps && text(ps.name)) || (vp && text(vp.name)) || (own && text(own.name)) || paper, subjects: [], domains: [] };
        sections.push(sec);
      }
      sec.subjects.push(e.subject);
      sec.domains.push({
        id: e.subject, name: text(e.name),
        topics: e.chapters.map(c => ({ ...c, subject: e.subject, name: text(c.name) || (names[c.id] && names[c.id].name) || idName(c.id) })),
      });
    }
    return { subjects, sections, planShape: true };
  }

  // The topics of a pack in subject order, as [{ ...topic, subject }].
  function topicList(m) {
    const byId = {};
    for (const sec of m.sections) for (const d of sec.domains) for (const t of d.topics) byId[t.id] = t;
    const out = [];
    for (const s of m.subjects) for (const id of s.topics) out.push(byId[id]);
    return out;
  }

  // Throws on a pack the views can't be built from (a pack is data a person
  // edits; a mistake should stop the tests, not show a half-empty page).
  function check(json, hooks) {
    const fail = (msg) => { throw new Error("exam pack " + (json && json.id) + ": " + msg); };
    if (!json || typeof json.id !== "string" || !json.syllabus) fail("needs an id and a syllabus");
    if (json.names !== undefined && !text(json.names)) fail("names needs an en name");
    const m = model(json, hooks);
    if (!Array.isArray(m.subjects) || !Array.isArray(m.sections)) fail("syllabus needs subjects and sections");
    const subjects = {}, seen = {};
    for (const s of m.subjects) {
      if (!s || typeof s.id !== "string" || !Array.isArray(s.topics)) fail("each subject needs an id and topics");
      if (subjects[s.id]) fail("subject " + s.id + " listed twice");
      subjects[s.id] = s;
      for (const t of s.topics) {
        if (seen[t]) fail("topic " + t + " in two subjects");
        seen[t] = s.id;
      }
    }
    const placed = {}, sectionIds = {};
    for (const sec of m.sections) {
      if (!sec || typeof sec.id !== "string" || sectionIds[sec.id]) fail("section ids must be unique strings");
      sectionIds[sec.id] = true;
      for (const s of sec.subjects) if (!subjects[s]) fail("section " + sec.id + " names unknown subject " + s);
      for (const d of sec.domains) for (const t of d.topics) {
        if (!seen[t.id]) fail("topic " + t.id + " is in no subject");
        if (placed[t.id]) fail("topic " + t.id + " in two domains");
        if (t.subject !== seen[t.id] || !sec.subjects.includes(t.subject)) fail("topic " + t.id + " has the wrong subject");
        if (t.weight !== undefined && !(isNum(t.weight) && t.weight >= 0 && t.weight <= 1)) fail("topic " + t.id + ": weight must be 0 to 1");
        placed[t.id] = true;
      }
    }
    for (const t of Object.keys(seen)) if (!placed[t]) fail("topic " + t + " is in no domain");
    checkVariants(json, fail, subjects);
    checkOnboarding(json, fail);
    checkPaper(json, subjects, fail);
    checkMarking(json, fail);
    checkSources(json, fail);
    checkPractice(json, fail);
    checkDashboard(json, m, fail);
    checkLanding(json, fail);
  }

  // The signed-out landing (core/landing.js): its questions, its paper and
  // marking, and cut-offs a person types in (a slip shows wrong benchmarks).
  function checkLanding(json, fail) {
    const L = json.landing;
    if (L === undefined) return;
    if (!isObj(L)) fail("landing must be an object");
    if (!Array.isArray(L.five) || !L.five.length || L.five.length > 5 || L.five.some(x => typeof x !== "string" || !/^[a-z0-9-]+:[a-z0-9]{4,24}$/.test(x))) fail("landing.five needs one to five item IDs (bank:id)");
    if (new Set(L.five).size !== L.five.length) fail("landing.five lists an item twice");
    // Spares stand in for one of the five on a screen where it doesn't fit (core/landing.js pick()).
    if (L.spare !== undefined && (!Array.isArray(L.spare) || L.spare.length > 10 || L.spare.some(x => typeof x !== "string" || !/^[a-z0-9-]+:[a-z0-9]{4,24}$/.test(x) || L.five.includes(x)) || new Set(L.spare).size !== L.spare.length)) fail("landing.spare needs up to ten item IDs (bank:id), none of them in five or listed twice");
    const paper = ((json.pyq && json.pyq.papers) || []).find(p => p && p.id === L.paper);
    if (!paper) fail("landing.paper must be a pyq.papers id");
    const mk = json.marking && json.marking[paper.marking];
    if (!mk || !isNum(mk.correct)) fail("landing.paper's marking must be in marking");
    if (!Array.isArray(L.cutoffs)) fail("landing.cutoffs must be a list (empty when none is verified)");
    for (const c of L.cutoffs) {
      if (!isObj(c) || !Number.isInteger(c.year) || !isNum(c.marks) || !isNum(c.outOf) || c.outOf <= 0 || c.marks < 0 || c.marks > c.outOf) fail("landing.cutoffs: each needs a year and marks of outOf");
      if (typeof c.verified !== "boolean" || typeof c.source !== "string" || !c.source) fail("landing.cutoffs " + c.year + ": needs a source and verified true or false");
      if (c.url !== undefined && !/^https:\/\//.test(String(c.url))) fail("landing.cutoffs " + c.year + ": url must be https");
      if (c.qualified !== null && c.qualified !== undefined && !(Number.isInteger(c.qualified) && c.qualified > 0)) fail("landing.cutoffs " + c.year + ": qualified must be a count");
    }
    if (L.pattern !== undefined && !(isObj(L.pattern) && typeof L.pattern.exam === "string" && typeof L.pattern.paper === "string" && text(L.pattern.headline))) fail("landing.pattern needs exam, paper and a headline");
  }

  function checkVariants(json, fail, subjects) {
    if (!Array.isArray(json.variants) || !json.variants.some(v => v && v.default)) fail("needs a default variant");
    const ids = {};
    for (const v of json.variants) {
      if (!isObj(v) || typeof v.id !== "string" || ids[v.id]) fail("variant ids must be unique strings");
      ids[v.id] = true;
      // The subjects a variant takes: known ones, each once; and its papers' sections only from them.
      if (v.subjects !== undefined) {
        if (!Array.isArray(v.subjects) || !v.subjects.length || v.subjects.some(s => typeof s !== "string" || !subjects[s]) || new Set(v.subjects).size !== v.subjects.length) fail("variant " + v.id + ": subjects must list known syllabus subjects, each once");
        for (const p of Array.isArray(v.papers) ? v.papers : []) for (const sec of (p && p.sections) || []) {
          if (sec && typeof sec.subject === "string" && subjects[sec.subject] && !v.subjects.includes(sec.subject)) fail("variant " + v.id + " paper " + p.id + ": section " + sec.id + " is on a subject the variant doesn't take");
        }
      }
      for (const k of ["sectionScale", "totalScale"]) {
        const sc = v[k];
        if (sc !== undefined && sc !== null && !(isObj(sc) && isNum(sc.min) && isNum(sc.max) && sc.min < sc.max)) fail("variant " + v.id + ": " + k + " needs min < max (or null)");
      }
      if (v.papers !== undefined) {
        if (!Array.isArray(v.papers) || !v.papers.length) fail("variant " + v.id + ": papers must be a non-empty list");
        const pids = {};
        for (const p of v.papers) {
          if (!isObj(p) || typeof p.id !== "string" || pids[p.id]) fail("variant " + v.id + ": paper ids must be unique strings");
          pids[p.id] = true;
          if (!Array.isArray(p.sections) || !p.sections.length) fail("variant " + v.id + " paper " + p.id + " needs sections");
        }
      }
    }
  }

  // onboarding.medium (a school medium -> a variant) and languages.default.
  function checkOnboarding(json, fail) {
    const M = json.onboarding && json.onboarding.medium;
    if (M !== undefined) {
      if (!isObj(M) || !Array.isArray(M.options) || !M.options.length || M.options.some(o => typeof o !== "string" || !o) || !isObj(M.variant)) fail("onboarding.medium needs options and a variant map");
      for (const o of M.options) if (!json.variants.some(v => v.id === M.variant[o])) fail("onboarding.medium: medium " + o + " maps to no variant");
    }
    const L = json.languages;
    if (L && L.default !== undefined && !(typeof L.default === "string" && (!Array.isArray(L.ui) || L.ui.includes(L.default)))) fail("languages.default must be one of languages.ui");
  }

  // Paper sections: in paper.sections, or (multi-paper exams) in each
  // variant's papers when paper.sectionsFrom is "variants[].papers".
  function paperSectionLists(json) {
    const P = json.paper;
    if (!isObj(P)) return [];
    const lists = [];
    const top = factValue(P.sections);
    if (Array.isArray(top)) lists.push({ where: "paper", sections: top });
    for (const v of json.variants || []) for (const p of (v && v.papers) || []) lists.push({ where: "variant " + v.id + " paper " + p.id, sections: p.sections });
    return lists;
  }

  function checkPaper(json, subjects, fail) {
    const P = json.paper;
    if (P === undefined) return;
    if (!isObj(P)) fail("paper must be an object");
    const top = factValue(P.sections);
    if (P.sectionsFrom !== undefined) {
      if (P.sectionsFrom !== "variants[].papers") fail("paper.sectionsFrom must be \"variants[].papers\"");
      if (!json.variants.filter(v => v.default).every(v => Array.isArray(v.papers))) fail("paper.sectionsFrom needs papers on the default variant");
    } else if (!Array.isArray(top) || !top.length) fail("paper needs sections (or sectionsFrom)");
    const minutes = factValue(P.totalMinutes);
    if (minutes !== undefined && !isPosInt(minutes)) fail("paper.totalMinutes must be a positive whole number");
    const schemes = isObj(json.marking) ? json.marking : {};
    for (const { where, sections } of paperSectionLists(json)) {
      const ids = {};
      for (const s of sections) {
        const at = where + " section " + (s && s.id);
        if (!isObj(s) || typeof s.id !== "string" || ids[s.id]) fail(where + ": section ids must be unique strings");
        ids[s.id] = true;
        if (!isPosInt(factValue(s.count))) fail(at + ": count must be a positive whole number");
        if (typeof s.subject !== "string") fail(at + " needs a subject");
        const qt = s.qtype;
        if (!Array.isArray(qt) || !qt.length || qt.some(x => !QTYPE_NAMES.includes(x))) fail(at + ": qtype must list known question types (" + JSON.stringify(qt) + ")");
        // Written tasks (GRE's essay) may sit outside the practice syllabus.
        if (!subjects[s.subject] && !qt.every(x => x === "written")) fail(at + " names unknown subject " + s.subject);
        if (s.marking !== undefined && !isObj(schemes[s.marking])) fail(at + ": marking " + s.marking + " isn't in marking");
        if (s.options !== undefined && !(isPosInt(s.options) && s.options >= 2)) fail(at + ": options must be 2 or more");
        if (s.minutes !== undefined && !isPosInt(s.minutes)) fail(at + ": minutes must be a positive whole number");
        if (s.attemptRule !== undefined) {
          const a = s.attemptRule;
          if (!isObj(a) || !["compulsory", "optional"].every(k => a[k] === undefined || (Number.isInteger(a[k]) && a[k] >= 0))) fail(at + ": attemptRule needs whole-number compulsory / optional");
        }
        if (s.numeric !== undefined) {
          const n = s.numeric;
          if (!isObj(n) || ["integer", "nonNegative"].some(k => n[k] !== undefined && typeof n[k] !== "boolean") ||
            (n.decimals !== undefined && !(Number.isInteger(n.decimals) && n.decimals >= 0)) ||
            ["rounding", "entry"].some(k => n[k] !== undefined && typeof n[k] !== "string")) fail(at + ": numeric needs {integer, nonNegative, decimals, rounding, entry}");
        }
        if (s.matchList !== undefined && !(isObj(s.matchList) && isPosInt(s.matchList.listI) && isPosInt(s.matchList.listII))) fail(at + ": matchList needs whole-number listI and listII");
        if (s.set !== undefined) {
          const st = s.set;
          if (!isObj(st) || !isPosInt(st.stems) || !isPosInt(st.perStem) || (st.childQtype !== undefined && !QTYPE_NAMES.includes(st.childQtype))) fail(at + ": set needs stems, perStem and a known childQtype");
        }
      }
    }
  }

  // Marking schemes: fixed marks per outcome, or (multi-correct) full marks
  // with partial rules, either the plan's [[chosen, marks], ...] pairs or the
  // objects JEE Advanced needs: { chosen, minCorrect, marks }.
  function checkMarking(json, fail) {
    if (json.marking === undefined) return;
    if (!isObj(json.marking)) fail("marking must be an object");
    for (const [id, s] of Object.entries(json.marking)) {
      if (!isObj(s)) fail("marking " + id + " must be an object");
      for (const k of ["correct", "wrong", "blank", "full", "otherwise", "anyWrong"]) {
        if (s[k] !== undefined && !isNum(s[k])) fail("marking " + id + ": " + k + " must be a number");
      }
      const p = s.partial;
      if (p === undefined || p === null) continue;
      if (!Array.isArray(p)) fail("marking " + id + ": partial must be a list (or null)");
      for (const r of p) {
        const pair = Array.isArray(r) && r.length === 2 && r.every(isNum);
        const obj = isObj(r) && isPosInt(r.chosen) && isNum(r.marks) && (r.minCorrect === undefined || isPosInt(r.minCorrect));
        if (!pair && !obj) fail("marking " + id + ": each partial rule is [chosen, marks] or { chosen, minCorrect, marks }");
      }
    }
  }

  // Every fact's source names an entry of the pack's sources (top-level
  // sources, or facts.sources), when the pack keeps such a list.
  function checkSources(json, fail) {
    if (json.exam !== undefined && !isObj(json.exam)) fail("exam must be an object");
    const lists = [json.sources, json.facts && json.facts.sources].filter(isObj);
    if (json.sources !== undefined && !isObj(json.sources)) fail("sources must be an object");
    if (!lists.length) return;
    const known = new Set();
    for (const l of lists) for (const [k, v] of Object.entries(l)) {
      if (!isObj(v) || (typeof v.title !== "string" && typeof v.url !== "string")) fail("source " + k + " needs a title or url");
      known.add(k);
    }
    const walk = (o) => {
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (!isObj(o)) return;
      for (const [k, v] of Object.entries(o)) {
        if (k === "source" || (k === "sources" && Array.isArray(v))) {
          for (const r of Array.isArray(v) ? v : [v]) {
            if (typeof r === "string" && /^[a-z0-9][a-z0-9.-]*$/.test(r) && !known.has(r)) fail("source " + r + " is not in sources");
          }
        }
        walk(v);
      }
    };
    walk(json);
  }

  function checkPractice(json, fail) {
    const L = json.levels;
    if (L !== undefined && !(isObj(L) && Array.isArray(L.ladder) && L.ladder.includes(L.default))) fail("levels needs a ladder including its default");
    // Previous year papers (core/pyq.js, content/PYQ.md).
    const Y = json.pyq;
    if (Y !== undefined) {
      if (!isObj(Y) || !Array.isArray(Y.exams) || !Y.exams.length || !Y.exams.every(e => isObj(e) && typeof e.exam === "string" && e.exam)) fail("pyq needs exams: [{ exam, short }]");
      if (!Array.isArray(Y.papers) || !Y.papers.length) fail("pyq needs papers");
      const marks = isObj(json.marking) ? json.marking : {};
      const paperOk = (x) => (x.minutes === undefined || isPosInt(x.minutes)) && (x.count === undefined || isPosInt(x.count)) && (x.marking === undefined || !!marks[x.marking]) &&
        (x.sections === undefined || (Array.isArray(x.sections) && x.sections.every(s => isObj(s) && typeof s.id === "string" && (s.marking === undefined || !!marks[s.marking]))));
      for (const x of Y.papers) if (!isObj(x) || typeof x.id !== "string" || !isPosInt(x.minutes) || !isPosInt(x.count) || !marks[x.marking] || !paperOk(x)) fail("pyq paper " + (x && x.id) + " needs id, minutes, count and a marking scheme in marking");
      if (Y.overrides !== undefined && !(Array.isArray(Y.overrides) && Y.overrides.every(o => isObj(o) && paperOk(o) && (o.years === undefined || (Array.isArray(o.years) && o.years.every(isPosInt)))))) fail("pyq overrides: { exam?, paper?, shift?, year? | years: [from, to], minutes?, count?, marking?, sections? }");
    }
    const R = json.practice && json.practice.pyq;
    if (R !== undefined && !(isObj(R) && (R.reserveRecentYears === undefined || (Number.isInteger(R.reserveRecentYears) && R.reserveRecentYears >= 0)))) fail("practice.pyq.reserveRecentYears is a whole number");
    const P = json.practice;
    if (P === undefined) return; // views() then uses DEFAULT_PRACTICE
    if (!isObj(P)) fail("practice must be an object");
    if (!Array.isArray(P.setLengths) || !P.setLengths.length || !P.setLengths.every(isPosInt) || !P.setLengths.includes(P.defaultLength)) fail("practice needs setLengths (whole numbers) including defaultLength");
    if (!Array.isArray(P.difficulties) || !P.difficulties.every(d => typeof d === "string")) fail("practice needs difficulties");
    if (P.qtypeShare !== undefined && !(isObj(P.qtypeShare) && Object.values(P.qtypeShare).every(v => isNum(v) && v >= 0 && v <= 1))) fail("practice.qtypeShare values must be 0 to 1");
    if (P.mixed !== undefined && !(isObj(P.mixed) && typeof P.mixed.id === "string")) fail("practice.mixed needs an id");
  }
  // Practice settings for a pack that gives none (SAT's values).
  const DEFAULT_PRACTICE = Object.freeze({ setLengths: [5, 10, 20], defaultLength: 10, difficulties: ["auto", "mixed", "easy", "medium", "hard"], qtypeShare: {} });

  // The dashboard block (E1.6): series, chart scale, dashed thresholds, the
  // estimate card and the date locale.
  function checkDashboard(json, m, fail) {
    const D = json.dashboard;
    if (D === undefined) return;
    if (!isObj(D)) fail("dashboard must be an object");
    const keys = [];
    if (D.series !== undefined) {
      if (!Array.isArray(D.series) || !D.series.length) fail("dashboard.series must be a non-empty list");
      for (const x of D.series) {
        if (!isObj(x) || typeof x.key !== "string" || keys.includes(x.key)) fail("dashboard series keys must be unique strings");
        keys.push(x.key);
        if (!COLORS.includes(x.color)) fail("dashboard series " + x.key + ": color must be one of " + COLORS.join(", "));
        if (x.label !== undefined && !text(x.label)) fail("dashboard series " + x.key + ": label must be a name");
        if (x.classKey !== undefined && !/^[a-z0-9-]+$/.test(x.classKey)) fail("dashboard series " + x.key + ": classKey must be a CSS name");
        if (x.weight !== undefined && !(isNum(x.weight) && x.weight >= 0 && x.weight <= 1)) fail("dashboard series " + x.key + ": weight must be 0 to 1");
        if (x.oldKeys !== undefined && !(Array.isArray(x.oldKeys) && x.oldKeys.every(k => typeof k === "string"))) fail("dashboard series " + x.key + ": oldKeys must be strings");
      }
    } else for (const sec of m.sections) keys.push(sec.id);
    const cs = D.chartScale;
    if (cs !== undefined && cs !== "variant" && !(isObj(cs) && isNum(cs.min) && isNum(cs.max) && cs.min < cs.max &&
      (cs.round === undefined || (isNum(cs.round) && cs.round > 0)) && (cs.unit === undefined || typeof cs.unit === "string"))) fail("dashboard.chartScale must be \"variant\" or { min < max, unit, round, name }");
    if (cs === "variant" || cs === undefined) {
      if (!json.variants.every(v => isObj(v.sectionScale))) fail("dashboard.chartScale \"variant\" needs a sectionScale on every variant");
    }
    if (D.thresholds !== undefined) {
      if (!Array.isArray(D.thresholds)) fail("dashboard.thresholds must be a list");
      for (const t of D.thresholds) {
        if (!isObj(t) || !isNum(t.value)) fail("each dashboard threshold needs a value");
        if (t.series !== undefined && !keys.includes(t.series)) fail("dashboard threshold names unknown series " + t.series);
      }
    }
    const ec = D.estimateCard;
    if (ec !== undefined) {
      if (!isObj(ec)) fail("dashboard.estimateCard must be an object");
      if (ec.total !== undefined && ec.total !== "sum" && ec.total !== "none" && !keys.includes(ec.total)) fail("estimateCard.total must be \"sum\", \"none\" or a series key");
      if (ec.showBand !== undefined && typeof ec.showBand !== "boolean") fail("estimateCard.showBand must be true or false");
      if (ec.band !== undefined && !(Array.isArray(ec.band) && ec.band.every((r, i) => Array.isArray(r) && r.length === 2 && r.every(isNum) && (i === 0 || r[0] >= ec.band[i - 1][0])))) fail("estimateCard.band must be ascending [marks, percentile] pairs");
      if (ec.passChip !== undefined && !keys.includes(ec.passChip)) fail("estimateCard.passChip must be a series key");
    }
    if (D.locale !== undefined && typeof D.locale !== "string") fail("dashboard.locale must be a string");
  }

  // A variant by id (an unknown id: the default), and the subjects it takes (null: every subject).
  function variantOf(json, id) {
    const vs = (json && json.variants) || [];
    return vs.find(v => v && v.id === id) || vs.find(v => v && v.default) || vs[0] || null;
  }
  function variantSubjects(json, id) {
    const v = variantOf(json, id);
    return v && Array.isArray(v.subjects) ? v.subjects.slice() : null;
  }
  function mediumVariant(json, medium) {
    const M = json && json.onboarding && json.onboarding.medium;
    if (!isObj(M) || !Array.isArray(M.options) || !M.options.includes(medium) || !isObj(M.variant)) return null;
    const v = variantOf(json, M.variant[medium]);
    return v && v.id === M.variant[medium] ? v.id : null;
  }

  // The stored variant (STORAGE_KEYS.readVariant; xp.pf.enrol), when the pack
  // has it; else the default. Storage may be unavailable: then the default.
  function storedVariant(id) {
    const pack = get(id);
    if (!pack) return null;
    let v = null;
    try { v = root.STORAGE_KEYS && root.localStorage ? root.STORAGE_KEYS.readVariant(root.localStorage, id) : null; } catch (_) { v = null; }
    return v && (pack.json.variants || []).some(x => x && x.id === v) ? v : null;
  }
  function activeVariant(id) {
    const pack = get(id);
    if (!pack) return null;
    const dflt = variantOf(pack.json, null);
    return storedVariant(id) || (dflt ? dflt.id : null);
  }
  function needsMedium(id) {
    const pack = get(id);
    return !!(pack && pack.json.onboarding && pack.json.onboarding.medium) && !storedVariant(id);
  }

  function register(json, hooks) {
    check(json, hooks);
    packs[json.id] = { id: json.id, json, hooks: hooks || {}, model: model(json, hooks) };
    return packs[json.id];
  }

  // The model's names are read in the page's language (text()); a language switch after the packs
  // registered (the sidebar or Settings) rebuilds them before the page redraws (I18N.onChange runs
  // ahead of its redraw), so the syllabus and paper sections follow the switch.
  if (root.I18N && typeof root.I18N.onChange === "function") {
    root.I18N.onChange(() => { for (const p of Object.values(packs)) { try { p.model = model(p.json, p.hooks); } catch (_) {} } });
  }

  function get(id) { return packs[id] || null; }
  function active() { return get(ACTIVE); }

  // A topic → value map in the pack's key order for that field (hooks.topicKeyOrder,
  // for legacy key orders), else in subject order.
  function topicMap(pack, field) {
    const topics = topicList(pack.model);
    const byId = Object.fromEntries(topics.map(t => [t.id, t]));
    const order = (pack.hooks.topicKeyOrder && pack.hooks.topicKeyOrder[field]) || topics.map(t => t.id);
    const out = {};
    for (const id of order) out[id] = field === "name" ? text(byId[id].name) : byId[id][field];
    return out;
  }

  // A variant's section scale: its own, else the dashboard's chart scale, else
  // the pack's first scoring scale (packs like GRE and UPSC score papers, not
  // the variant), else 0–100.
  function variantScale(J, v) {
    if (isObj(v.sectionScale)) return v.sectionScale;
    const cs = (J.dashboard || {}).chartScale;
    if (isObj(cs)) return cs;
    const sc = J.scoring && Array.isArray(J.scoring.scales) && J.scoring.scales[0];
    return isObj(sc) && isNum(sc.min) && isNum(sc.max) ? sc : { min: 0, max: 100 };
  }

  // Fresh objects (callers may extend them) in script.js's long-standing shapes:
  //   sectionLabels    { section or subject id: name, ..., mixed: name }
  //   topicNames / topicIcons / topicTips / topicDifficulty   { topic: value }
  //   sectionTopics    { subject: [topics], ..., section of several subjects: [their topics] }
  //   topicSection     { topic: subject }
  //   domains          { section: [{ key, name, topics: [ids] }] }
  //   topicDomain      { topic: the domain object above (the same object) }
  //   practice         { questionsPerSet, setLengths, difficulties, sprShare }
  //   tests            { variant: { name, min, max } }, defaultTest, gradeTest { grade: variant }
  function views(id) {
    const pack = get(id);
    if (!pack) throw new Error("no exam pack " + id);
    const J = pack.json, syl = pack.model, PR = J.practice || DEFAULT_PRACTICE;
    const subjectName = Object.fromEntries(syl.subjects.map(s => [s.id, text(s.name)]));

    const sectionLabels = {};
    for (const sec of syl.sections) {
      sectionLabels[sec.id] = text(sec.name);
      for (const s of sec.subjects) if (!(s in sectionLabels)) sectionLabels[s] = subjectName[s];
    }
    const mixed = PR.mixed || { id: "mixed", name: "Mixed" };
    sectionLabels[mixed.id] = text(mixed.name);

    const sectionTopics = {}, topicSection = {};
    for (const s of syl.subjects) {
      sectionTopics[s.id] = s.topics.slice();
      for (const t of s.topics) topicSection[t] = s.id;
    }
    for (const sec of syl.sections) {
      if (!(sec.id in sectionTopics)) sectionTopics[sec.id] = [].concat(...sec.subjects.map(s => sectionTopics[s]));
    }

    const domains = {}, topicDomain = {};
    for (const sec of syl.sections) {
      domains[sec.id] = sec.domains.map(d => ({ key: d.id, name: text(d.name), topics: d.topics.map(t => t.id), unscored: !!d.unscored }));
      for (const d of domains[sec.id]) for (const t of d.topics) topicDomain[t] = d;
    }

    const tests = {};
    for (const v of J.variants) {
      const sc = variantScale(J, v);
      tests[v.id] = { name: text(v.name), min: sc.min, max: sc.max };
    }
    const gradeTest = {};
    const grade = (J.onboarding || {}).grade;
    for (const [g, v] of Object.entries((grade && grade.test) || {})) gradeTest[g] = v;

    return {
      sectionLabels,
      topicNames: topicMap(pack, "name"),
      topicIcons: topicMap(pack, "icon"),
      topicTips: topicMap(pack, "tip"),
      topicDifficulty: topicMap(pack, "difficulty"),
      sectionTopics,
      topicSection,
      domains,
      topicDomain,
      practice: {
        questionsPerSet: PR.defaultLength,
        setLengths: PR.setLengths.slice(),
        difficulties: PR.difficulties.slice(),
        sprShare: (PR.qtypeShare || {}).numeric || 0,
      },
      tests,
      defaultTest: J.variants.find(v => v.default).id,
      gradeTest,
    };
  }

  // The syllabus to show a student (the exam workspace, E1.8), as new objects:
  //   [{ id, name, subjects: [{ id, name, chapters: [{ id, name, weight,
  //      estimated, method, topics: [{ id, name }] }] }] }]
  // one entry per section (SAT: rw, math; GRE: verbal, quant; UPSC: gs1,
  // csat). weight is the chapter's share of its paper when the pack gives one
  // (estimated: the conducting body publishes none). A chapter's topics are
  // the pack's own list (plan shape) or the bank's topics marked as in this
  // pack (hooks.names); none when neither is known.
  // variant: only the subjects that variant takes (variants[].subjects), for
  // a pack whose variants say; sections left with none are dropped.
  function syllabus(id, variant) {
    const pack = get(id);
    if (!pack) throw new Error("no exam pack " + id);
    const names = (pack.hooks.names && pack.hooks.names.chapters) || {};
    const only = variant === undefined ? null : variantSubjects(pack.json, variant);
    return pack.model.sections.filter(sec => !only || sec.domains.some(d => only.includes(d.id))).map(sec => ({
      id: sec.id,
      name: text(sec.name),
      subjects: sec.domains.filter(d => !only || only.includes(d.id)).map(d => ({
        id: d.id,
        name: text(d.name),
        chapters: d.topics.map(t => {
          const n = names[t.id] || {};
          const nameOf = Object.fromEntries((n.topics || []).map(([tid, tname]) => [tid, tname]));
          const own = Array.isArray(t.topics) ? t.topics.map(x => ({ id: x.id, name: text(x.name) || nameOf[x.id] || idName(x.id) })) : null;
          return {
            id: t.id,
            name: text(t.name) || n.name || idName(t.id),
            weight: isNum(t.weight) ? t.weight : null,
            estimated: t.estimated === true,
            method: typeof t.method === "string" ? t.method : null,
            topics: own || (n.topics || []).map(([tid, tname]) => ({ id: tid, name: tname })),
          };
        }),
      })),
    }));
  }

  const EXAM_PACKS = { ACTIVE, QTYPE_NAMES, register, get, active, views, syllabus, check, text, factValue, variantOf, variantSubjects, mediumVariant, activeVariant, needsMedium };
  root.EXAM_PACKS = EXAM_PACKS;
  if (typeof module !== "undefined" && module.exports) module.exports = EXAM_PACKS;
})(typeof self !== "undefined" ? self : globalThis);
