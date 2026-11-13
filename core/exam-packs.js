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
 *   EXAM_PACKS.register(packJson, hooks)   checks the syllabus, then adds the pack
 *   EXAM_PACKS.get(id)                     { id, json, hooks } or null
 *   EXAM_PACKS.active()                    the pack in use (ACTIVE: "sat" until
 *                                          the pack switcher exists)
 *   EXAM_PACKS.views(id)                   new objects in the shapes script.js has
 *                                          always used (see views() below)
 *
 * Syllabus model: subjects own the topic order (and match the data files:
 * reading, writing, math); sections are what a test scores (rw, math), each
 * made of subjects and split into content domains, which hold the topics
 * (name, icon, tip, fallback difficulty). Every topic is in exactly one
 * subject and one domain.
 */
(function (root) {
  "use strict";

  const ACTIVE = "sat";
  const packs = {};

  // The topics of a pack in subject order, as [{ ...topic, subject }].
  function topicList(json) {
    const byId = {};
    for (const sec of json.syllabus.sections) for (const d of sec.domains) for (const t of d.topics) byId[t.id] = t;
    const out = [];
    for (const s of json.syllabus.subjects) for (const id of s.topics) out.push(byId[id]);
    return out;
  }

  // Throws on a syllabus the views can't be built from (a pack is data a person
  // edits; a mistake should stop the tests, not show a half-empty page).
  function check(json) {
    const fail = (msg) => { throw new Error("exam pack " + (json && json.id) + ": " + msg); };
    if (!json || typeof json.id !== "string" || !json.syllabus) fail("needs an id and a syllabus");
    const subjects = {}, seen = {};
    for (const s of json.syllabus.subjects) {
      if (subjects[s.id]) fail("subject " + s.id + " listed twice");
      subjects[s.id] = s;
      for (const t of s.topics) {
        if (seen[t]) fail("topic " + t + " in two subjects");
        seen[t] = s.id;
      }
    }
    const placed = {};
    for (const sec of json.syllabus.sections) {
      for (const s of sec.subjects) if (!subjects[s]) fail("section " + sec.id + " names unknown subject " + s);
      for (const d of sec.domains) for (const t of d.topics) {
        if (!seen[t.id]) fail("topic " + t.id + " is in no subject");
        if (placed[t.id]) fail("topic " + t.id + " in two domains");
        if (t.subject !== seen[t.id] || !sec.subjects.includes(t.subject)) fail("topic " + t.id + " has the wrong subject");
        placed[t.id] = true;
      }
    }
    for (const t of Object.keys(seen)) if (!placed[t]) fail("topic " + t + " is in no domain");
    if (!json.variants || !json.variants.some(v => v.default)) fail("needs a default variant");
  }

  function register(json, hooks) {
    check(json);
    packs[json.id] = { id: json.id, json, hooks: hooks || {} };
    return packs[json.id];
  }

  function get(id) { return packs[id] || null; }
  function active() { return get(ACTIVE); }

  // A topic → value map in the pack's key order for that field (hooks.topicKeyOrder,
  // for legacy key orders), else in subject order.
  function topicMap(pack, field) {
    const topics = topicList(pack.json);
    const byId = Object.fromEntries(topics.map(t => [t.id, t]));
    const order = (pack.hooks.topicKeyOrder && pack.hooks.topicKeyOrder[field]) || topics.map(t => t.id);
    const out = {};
    for (const id of order) out[id] = byId[id][field];
    return out;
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
    const J = pack.json, syl = J.syllabus;
    const subjectName = Object.fromEntries(syl.subjects.map(s => [s.id, s.name]));

    const sectionLabels = {};
    for (const sec of syl.sections) {
      sectionLabels[sec.id] = sec.name;
      for (const s of sec.subjects) if (!(s in sectionLabels)) sectionLabels[s] = subjectName[s];
    }
    sectionLabels[J.practice.mixed.id] = J.practice.mixed.name;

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
      domains[sec.id] = sec.domains.map(d => ({ key: d.id, name: d.name, topics: d.topics.map(t => t.id) }));
      for (const d of domains[sec.id]) for (const t of d.topics) topicDomain[t] = d;
    }

    const tests = {};
    for (const v of J.variants) tests[v.id] = { name: v.name, min: v.sectionScale.min, max: v.sectionScale.max };
    const gradeTest = {};
    for (const [g, v] of Object.entries(J.onboarding.grade.test)) gradeTest[g] = v;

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
        questionsPerSet: J.practice.defaultLength,
        setLengths: J.practice.setLengths.slice(),
        difficulties: J.practice.difficulties.slice(),
        sprShare: J.practice.qtypeShare.numeric,
      },
      tests,
      defaultTest: J.variants.find(v => v.default).id,
      gradeTest,
    };
  }

  const EXAM_PACKS = { ACTIVE, register, get, active, views };
  root.EXAM_PACKS = EXAM_PACKS;
  if (typeof module !== "undefined" && module.exports) module.exports = EXAM_PACKS;
})(typeof self !== "undefined" ? self : globalThis);
