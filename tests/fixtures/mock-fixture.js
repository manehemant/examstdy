/*
 * TEST-ONLY content fixture for full mock tests (tests/mock-test.js). Never
 * shipped: render.yaml copies named files only and none of tests/, and
 * tests/mock-test.js checks that a Render-like build has no trace of it. The
 * test injects it into the page (page.addScriptTag), then starts a paper with
 * MOCK.startPlan(paper, MOCK.plan(pack, paper, await MOCK_FIXTURE.pool(id))).
 *
 * The approved banks don't have enough questions for every pattern yet, so
 * MOCK_FIXTURE.pool(packId) returns the pack's real approved questions plus
 * copies of them: for every section of every paper, real questions of the
 * section's type (from any chapter of the pack) copied into the chapters of
 * the section's subject that have questions, round robin, until the section
 * could be filled twice over. A copy has a new ID ("fx<n>~<original id>"),
 * the chapter it was put in (_section, _topic) and _fixture: true; a set is
 * copied whole under a new set ID. Copies render, mark and review exactly as
 * their originals (same type, options, key and explanation).
 */
(function (root) {
  "use strict";
  const SINGLE_LIKE = ["assertion-reason", "statement-count", "match-list"];
  let n = 0;
  function copy(q, chapter, setId) {
    const c = Object.assign({}, q, { _id: "fx" + (n++) + "~" + q._id, _section: chapter, _topic: chapter + ".fixture", _fixture: true });
    if (setId) c._set = setId;
    return c;
  }
  function pool(id) {
    const p = root.EXAM_PACKS.get(id), C = root.RUNNER.ctxFor(p);
    return C.store.ensureChunks(C.order.slice()).then(list => {
      const real = [].concat(...list.map(d => d.questions)).filter(q => q._levels && q._levels[id] && C.chapter[q._section]);
      const out = real.slice();
      const secOf = (subject) => (p.model.sections.find(s => s.subjects.includes(subject)) || {}).id;
      for (const paper of root.MOCK.papers(p)) {
        for (const s of paper.sections) {
          if (s.written || !s.count) continue;
          const chapters = C.order.filter(c => C.chapter[c].subject === s.subject || secOf(C.chapter[c].subject) === s.subject);
          if (!chapters.length) throw new Error("fixture: no chapter with questions for " + id + " " + s.id);
          // Templates: units (a set whole) of the section's type.
          const units = new Map();
          for (const q of real) {
            const ok = s.set ? q._set && q.qtype === s.set.childQtype
              : !q._set && (s.qtype.includes(q.qtype) || (SINGLE_LIKE.includes(q.qtype) && s.qtype.includes("mcq-single")));
            if (!ok) continue;
            const k = q._set || q._id;
            if (!units.has(k)) units.set(k, []);
            units.get(k).push(q);
          }
          const tpl = [...units.values()];
          if (!tpl.length) throw new Error("fixture: no question of " + s.qtype.join("/") + " in " + id + " to copy for " + s.id);
          let made = 0, i = 0;
          while (made < s.count * 2) {
            const u = tpl[i % tpl.length], ch = chapters[i % chapters.length];
            const setId = u[0]._set ? "fxset" + (n++) + "~" + u[0]._set : null;
            for (const q of u) { out.push(copy(q, ch, setId)); made++; }
            i++;
          }
        }
      }
      return out;
    });
  }
  root.MOCK_FIXTURE = { pool };
})(typeof self !== "undefined" ? self : globalThis);
