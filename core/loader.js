/*
 * Content loader: finds and loads an exam pack's question chunks from its
 * manifest (platform plan, sections 2 and 3).
 *
 * A manifest (packs/<id>/manifest.json) is written by the content build
 * (`node build-bank.js` for SAT) and embedded in packs/<id>/pack.js by
 * tools/build-packs.js, so it is there synchronously, offline from the shell
 * cache, before script.js runs. Load order: core/exam-packs.js, core/loader.js,
 * packs/<id>/pack.js, script.js.
 *
 *   {
 *     "format": 1,               this manifest's own layout
 *     "pack": "sat",
 *     "dataFormat": 3,           the chunk files' format (a decoder below reads it)
 *     "release": 4,              raised whenever question IDs change (see build-bank.js)
 *     "dir": "data/v4/",         where the chunk files are, relative to the page
 *     "version": "01aba9de5bae", hash of the data; sw.js's DATA_VERSION is the same
 *     "chunks": [{ "id": "reading", "file": "reading.json", "idPrefix": "r",
 *                  "topics": [...], "count": 12071, "sha256": "..." }, ...]
 *   }
 *
 * A question ID names its chunk by its prefix (SAT: the first letter, r / w / m;
 * new banks "<bank>:"), and every topic is in exactly one chunk, so either one
 * tells which file to load.
 *
 * New banks (data format 4, written by tools/build-content.js, platform E2.1)
 * are split into one chunk per chapter, so all of a bank's chunks share its
 * "<bank>:" prefix: each such chunk names its "bank", and the manifest's
 * banks[bank].ids file (content-addressed like the chunks) lists which chunk
 * holds which ID, plus renamed and retired IDs. Topics still find their chunk
 * directly. Chunks may have translations (chunk.langs[lang]): only the
 * localised strings, keyed by ID, put on each question as q.tr[lang].
 *
 *   {
 *     "format": 1, "pack": "jee-main", "dataFormat": 4, "release": 1,
 *     "dir": "content-dist/", "version": "...",
 *     "banks": { "phy": { "idPrefix": "phy:", "ids": { "file": "phy/ids.<hash>.json", "bytes": 0, "sha256": "..." } } },
 *     "chunks": [{ "id": "phy.kinematics", "bank": "phy", "idPrefix": "phy:",
 *                  "file": "phy/kinematics.<hash>.en.json", "topics": [...], "count": 3,
 *                  "bytes": 0, "sha256": "...", "langs": { "hi": { "file": ..., "count": 3, ... } } }],
 *     "counts": { topic: { level: { qtype: n } } }, "total": 5
 *   }
 *
 *   LOADER.register(manifest)    checks it, then adds it (one per pack)
 *   LOADER.forPack(id)           that pack's chunk store (the same object every call):
 *     .manifest, .dir, .dataFormat, .release, .version
 *     .chunkIds()                chunk IDs in manifest order (a new array)
 *     .idChunks()                { ID prefix: chunk ID } (a new object)
 *     .data                      chunk ID -> { questions, byId, byTopic }, filled as
 *                                chunks load (callers may read and set entries)
 *     .chunkOfId(id), .chunkOfTopic(topic)     chunk ID or null
 *     .loadChunk(id)             Promise of the chunk's data (one fetch at a time)
 *     .loadChunks(ids)           Promise.all of loadChunk
 *     .missing(ids)              the ones not in memory yet
 *     .ensureChunks(ids)         loads the missing ones; Promise of their data, in order
 *     .expand(id, raw)           a chunk file's JSON -> its data (the decoder)
 *     .bankOfId(id)              the bank of a "<bank>:" ID (null for SAT IDs)
 *     .loadIds(bank)             Promise: loads the bank's ID index (once)
 *     .locate(ids)               Promise of the chunk of each ID (null if unknown),
 *                                following renames; loads ID indexes as needed
 *     .currentId(id)             the ID an old (renamed) ID now has, else id
 *     .isRetired(id)             whether the ID index lists it as retired
 *     .loadLang(id, lang)        Promise: the chunk (loaded if needed) with its
 *                                translation put on each question as q.tr[lang];
 *                                resolves to { questionId: translated fields }
 *   LOADER.fetchJson(url)        fetch + JSON, rejecting with err.status on HTTP errors
 *   LOADER.DataVersionError      the server has data this page can't read (a 404 for
 *                                a chunk, or another data format): reloading helps,
 *                                retrying doesn't
 */
(function (root) {
  "use strict";

  // The server has data this page can't read: the page is an older (or newer)
  // release than the files being served, e.g. a tab left open during a deploy.
  // Unlike a network error, trying again can't help; reloading the app can.
  class DataVersionError extends Error {}

  function fetchJson(url) {
    return fetch(url).then(res => {
      if (!res.ok) {
        const err = new Error("HTTP " + res.status + " for " + url);
        err.status = res.status;
        throw err;
      }
      return res.json();
    });
  }

  // Data formats this loader reads: chunk ID + the file's JSON -> { questions, byId, byTopic }.
  const DECODERS = {
    // Format 3 (build-bank.js): the compact build format, with de-duplicated
    // string and passage tables, turned back into the question objects the UI
    // uses. _hint and _why are code names (see coach.js); kits/codes are
    // optional, so files without them simply have no question-specific hints
    // or notes. Typed-answer (SPR) rows (format 2) and figures (format 3) included.
    3: function expand(section, raw) {
      const S = raw.strings;
      const codes = Array.isArray(raw.codes) ? raw.codes : [];
      const kits = Array.isArray(raw.kits) ? raw.kits : [];
      const questions = raw.questions.map(r => {
        const q = {
          question: S[r.q],
          explanation: S[r.e],
          _topic: r.t || null,
          _section: section,
          _id: r.id,
        };
        if (Array.isArray(r.a)) {
          // Typed answer: no choices, one or more exact accepted answers (see spr.js).
          q._spr = true;
          q.answers = r.a;
          if (typeof r.tol === "number") q.tolerance = r.tol;
        } else {
          q.options = r.o.map(i => S[i]);
          q.correct = r.c;
        }
        if (r.p !== undefined) q.passage = raw.passages[r.p];
        if (r.d) q._difficulty = r.d;
        if (r.tip) q.tip = r.tip;
        if (r.fig && typeof r.fig === "object") q.fig = r.fig;
        // The question's template id (build-bank.js repetitionPass; core/variety.js).
        if (Number.isInteger(r.f)) q._tf = r.f;
        const kit = r.k !== undefined ? kits[r.k] : null;
        if (Array.isArray(kit)) {
          if (codes[kit[0]]) q._hint = codes[kit[0]];
          if (kit.length > 1 && q.options && kit.length - 1 === q.options.length) q._why = kit.slice(1).map(c => codes[c] || "");
        }
        return q;
      });
      const byId = new Map();
      const byTopic = {};
      for (const q of questions) {
        byId.set(q._id, q);
        if (q._topic) (byTopic[q._topic] = byTopic[q._topic] || []).push(q);
      }
      return { questions, byId, byTopic };
    },
    // Format 4 (tools/build-content.js): one chapter of a platform bank, every
    // question type (core/qtypes.js reads q.qtype). The same idea as format 3
    // (strings interned, row fields short), generalised: see FORMAT4 below and
    // content/SCHEMA.md for the row layout.
    4: function expand4(chunk, raw) {
      const S = raw.strings;
      const sets = Array.isArray(raw.sets) ? raw.sets : [];
      const questions = raw.questions.map(r => {
        const q = text4(S, r);
        q._topic = r.t || null;
        q._section = chunk;
        q._id = r.id;
        q._bank = raw.bank;
        q.qtype = r.y || "mcq-single";
        q._rev = r.r || 1;
        if (r.c !== undefined) q.correct = r.c;
        // Other answer sets the exam also accepts (mcq-multi, select-two; core/qtypes.js scores them as right).
        if (Array.isArray(r.ac)) q.acceptSets = r.ac;
        if (Array.isArray(r.a)) q.answers = r.a;
        if (typeof r.tol === "number") q.tolerance = r.tol;
        if (r.rg || r.int || r.dp !== undefined || r.u !== undefined || r.fe) {
          q.numeric = {};
          if (r.rg) q.numeric.range = r.rg;
          if (r.int) q.numeric.integer = true;
          if (r.dp !== undefined) q.numeric.decimals = r.dp;
          if (r.u !== undefined) q.numeric.unit = S[r.u];
          if (r.fe) q.numeric.entry = "fraction";
        }
        const k = r.k;
        if (k) {
          if (k.mx) q.matrix = k.mx;
          if (k.mt) q.match = k.mt;
          if (k.st) q.statementsTrue = k.st;
          if (k.rb) q.rubric = k.rb.map(x => ({ criterion: S[x[0]], marks: x[1] }));
          if (k.wl) q.wordLimit = k.wl;
          if (k.ma !== undefined) q.modelAnswer = S[k.ma];
        }
        if (r.p !== undefined && sets[r.p]) {
          q.passage = S[sets[r.p].s];
          q._set = sets[r.p].id;
          if (sets[r.p].fig) q.passageFig = sets[r.p].fig;
        }
        if (r.d) q._difficulty = r.d;
        if (r.lv) q._levels = r.lv;
        if (r.tg) q._toughness = r.tg;
        if (Array.isArray(r.irt)) q._irt = { a: r.irt[0], b: r.irt[1], c: r.irt[2] };
        if (r.rr) q._resetRev = r.rr;
        if (r.fig && typeof r.fig === "object") q.fig = r.fig;
        if (Array.isArray(r.al)) q._alsoIn = r.al;
        if (r.m === 0) q._math = "none";
        // A previous-year question (content/PYQ.md): exam, year, paper, number, shift, section, key source.
        if (r.py && typeof r.py === "object") q._pyq = { exam: r.py.e, year: r.py.y, paper: r.py.p, n: r.py.n, shift: r.py.s || null, section: r.py.x || null, keySource: r.py.k || "official", asOf: r.py.a ? r.py.y : null, optionMarks: Array.isArray(r.py.om) ? r.py.om : null, noNegative: !!r.py.nn, keyDisputed: !!r.py.kd, disputeNote: typeof r.py.dn === "string" ? r.py.dn : null };
        return q;
      });
      const byId = new Map();
      const byTopic = {};
      for (const q of questions) {
        byId.set(q._id, q);
        if (q._topic) (byTopic[q._topic] = byTopic[q._topic] || []).push(q);
      }
      return { questions, byId, byTopic };
    },
  };

  // Format 4 rows: the text fields, the same in a chunk and in its translations.
  //   q stem, o options, e explanation, h hint, w why (null = nothing to say),
  //   x structured stem parts: [field, code, kind] below (s one string, a list,
  //   b list of lists), all as indexes into strings.
  const FORMAT4 = {
    text: [["question", "q"], ["explanation", "e"], ["hint", "h"]],
    parts: [["assertion", "as", "s"], ["reason", "rs", "s"], ["statements", "st", "a"], ["listI", "l1", "a"], ["listII", "l2", "a"],
      ["quantityA", "qa", "s"], ["quantityB", "qb", "s"], ["blanks", "bl", "b"], ["rows", "rw", "a"], ["cols", "cl", "a"]],
  };
  function text4(S, r) {
    const q = {};
    for (const [field, code] of FORMAT4.text) if (r[code] !== undefined) q[field] = S[r[code]];
    if (q.question === undefined) q.question = "";
    if (q.explanation === undefined) q.explanation = "";
    if (Array.isArray(r.o)) q.options = r.o.map(i => S[i]);
    if (Array.isArray(r.w)) q.why = r.w.map(i => i === null ? "" : S[i]);
    if (r.x) for (const [field, code, kind] of FORMAT4.parts) {
      const v = r.x[code];
      if (v === undefined) continue;
      q[field] = kind === "s" ? S[v] : kind === "a" ? v.map(i => S[i]) : v.map(b => b.map(i => S[i]));
    }
    return q;
  }

  const manifests = {};
  const stores = {};

  // Throws on a manifest the store can't work from (it is generated, so a
  // mistake is a build bug: better a failing test than a page loading nothing).
  function check(m) {
    const fail = (msg) => { throw new Error("content manifest " + (m && m.pack) + ": " + msg); };
    if (!m || m.format !== 1 || typeof m.pack !== "string") fail("needs format 1 and a pack id");
    if (!DECODERS[m.dataFormat]) fail("no decoder for data format " + m.dataFormat);
    if (!Number.isInteger(m.release) || typeof m.dir !== "string" || !m.dir.endsWith("/")) fail("needs a release and a dir ending in /");
    if (!Array.isArray(m.chunks) || m.chunks.length === 0) fail("needs chunks");
    const ids = {}, prefixes = {}, topics = {};
    const isBank = (b) => typeof b === "string" && b !== "";
    for (const c of m.chunks) {
      if (!c || typeof c.id !== "string" || !c.id || ids[c.id]) fail("chunk ids must be unique non-empty strings");
      ids[c.id] = true;
      if (typeof c.file !== "string" || !c.file) fail("chunk " + c.id + " needs a file");
      // Chunks of one bank share its prefix (the bank's ID index tells them apart).
      const shared = isBank(c.bank) && prefixes[c.idPrefix] === c.bank;
      if (typeof c.idPrefix !== "string" || !c.idPrefix || (prefixes[c.idPrefix] && !shared)) fail("chunk " + c.id + " needs its own idPrefix");
      prefixes[c.idPrefix] = isBank(c.bank) ? c.bank : true;
      if (m.dataFormat === 4) {
        const b = m.banks && isBank(c.bank) ? m.banks[c.bank] : null;
        if (!b || b.idPrefix !== c.idPrefix) fail("chunk " + c.id + " needs a bank listed in banks, with the same idPrefix");
        if (c.langs !== undefined && (!c.langs || typeof c.langs !== "object" || Object.values(c.langs).some(l => !l || typeof l.file !== "string" || !l.file))) fail("chunk " + c.id + ": each of langs needs a file");
      }
      if (!Array.isArray(c.topics)) fail("chunk " + c.id + " needs a topic list");
      for (const t of c.topics) {
        if (topics[t]) fail("topic " + t + " in two chunks");
        topics[t] = c.id;
      }
    }
    const list = Object.keys(prefixes);
    for (const a of list) for (const b of list) if (a !== b && b.startsWith(a)) fail("idPrefix " + a + " is the start of " + b);
    if (m.banks !== undefined) {
      if (!m.banks || typeof m.banks !== "object") fail("banks must be an object");
      for (const [b, v] of Object.entries(m.banks)) {
        if (!v || typeof v.idPrefix !== "string" || !v.idPrefix) fail("bank " + b + " needs an idPrefix");
        if (v.ids !== undefined && (!v.ids || typeof v.ids.file !== "string" || !v.ids.file)) fail("bank " + b + ": ids needs a file");
      }
    }
  }

  function register(manifest) {
    check(manifest);
    manifests[manifest.pack] = manifest;
    delete stores[manifest.pack];
    return forPack(manifest.pack);
  }

  function forPack(id) {
    if (stores[id]) return stores[id];
    const m = manifests[id];
    if (!m) throw new Error("no content manifest for pack " + id);
    return (stores[id] = makeStore(m));
  }

  // byPrefix value for a prefix several chunks of one bank share.
  const SHARED = { shared: true };

  function makeStore(m) {
    const decode = DECODERS[m.dataFormat];
    // Image figures (format 4, kind "img"): src is relative to the content dir.
    function expandWithFigs(id, raw) {
      const d = decode(id, raw);
      for (const q of d.questions || []) {
        for (const k of ["fig", "passageFig"]) {
          const f = q[k];
          if (f && f.kind === "img" && typeof f.src === "string" && !/^[a-z]+:|^\//i.test(f.src)) q[k] = Object.assign({}, f, { url: m.dir + f.src });
        }
      }
      return d;
    }
    const byId = {}, byPrefix = new Map(), byTopic = new Map(), bankOf = new Map();
    for (const c of m.chunks) {
      byId[c.id] = c;
      byPrefix.set(c.idPrefix, byPrefix.has(c.idPrefix) ? SHARED : c.id);
      if (typeof c.bank === "string" && c.bank) bankOf.set(c.idPrefix, c.bank);
      for (const t of c.topics) byTopic.set(t, c.id);
    }
    // Single-letter prefixes (SAT) are looked up by the ID's first letter.
    const oneLetter = m.chunks.every(c => c.idPrefix.length === 1);
    const data = {};   // chunk -> { questions: [...], byId: Map, byTopic: { topic: [...] } }
    const loads = {};  // chunk -> in-flight Promise
    // Shared-prefix banks: ID -> chunk, from loaded chunks and ID indexes.
    const idChunk = new Map(), renames = new Map(), retired = new Set();
    const idLoads = {}, idsLoaded = {}, langLoads = {};

    function chunkOfId(id) {
      if (typeof id !== "string") return null;
      if (oneLetter) return byPrefix.get(id.charAt(0)) || null;
      for (const [p, c] of byPrefix) if (id.startsWith(p)) return c === SHARED ? (idChunk.get(id) || null) : c;
      return null;
    }

    function bankOfId(id) {
      if (typeof id !== "string") return null;
      for (const [p, b] of bankOf) if (id.startsWith(p)) return b;
      return null;
    }

    function noteIds(chunk, d) {
      if (byId[chunk] && byPrefix.get(byId[chunk].idPrefix) === SHARED) for (const q of d.questions) idChunk.set(q._id, chunk);
    }

    function chunkOfTopic(topic) {
      return byTopic.get(topic) || null;
    }

    function fileOf(id) {
      return m.dir + (byId[id] ? byId[id].file : id + ".json");
    }

    function loadChunk(id) {
      if (data[id]) return Promise.resolve(data[id]);
      if (!loads[id]) {
        const url = fileOf(id);
        loads[id] = fetchJson(url)
          .catch(err => {
            // A data file that no longer exists means the app was updated on the server.
            if (err && err.status === 404) throw new DataVersionError(url + " is gone (404)");
            throw err;
          })
          .then(raw => {
            if (!raw || typeof raw !== "object" || raw.format !== m.dataFormat || !Array.isArray(raw.questions) || !Array.isArray(raw.strings)) {
              throw new DataVersionError(url + " has format " + (raw && raw.format) + "; this page reads format " + m.dataFormat);
            }
            data[id] = expandWithFigs(id, raw);
            noteIds(id, data[id]);
            return data[id];
          })
          .finally(() => { delete loads[id]; });
      }
      return loads[id];
    }

    function loadChunks(ids) {
      return Promise.all(ids.map(loadChunk));
    }

    function missing(ids) {
      return ids.filter(id => !data[id]);
    }

    function ensureChunks(ids) {
      return loadChunks(missing(ids)).then(() => ids.map(id => data[id]));
    }

    // A bank's ID index: { format: 4, kind: "ids", bank, chunks: { chunk: [ID suffixes] },
    // renames: { old: new }, retired: [IDs] }. Only chunks in this manifest count.
    function loadIds(bank) {
      if (idsLoaded[bank]) return Promise.resolve();
      const b = m.banks && m.banks[bank];
      if (!b || !b.ids) return Promise.resolve();
      if (!idLoads[bank]) {
        const url = m.dir + b.ids.file;
        idLoads[bank] = fetchJson(url)
          .catch(err => {
            if (err && err.status === 404) throw new DataVersionError(url + " is gone (404)");
            throw err;
          })
          .then(raw => {
            if (!raw || raw.format !== 4 || raw.kind !== "ids" || !raw.chunks || typeof raw.chunks !== "object") throw new DataVersionError(url + " is not a format 4 ID index");
            for (const [chunk, list] of Object.entries(raw.chunks)) {
              if (!byId[chunk]) continue;
              for (const suffix of list) idChunk.set(b.idPrefix + suffix, chunk);
            }
            for (const [from, to] of Object.entries(raw.renames || {})) renames.set(from, to);
            for (const id of raw.retired || []) retired.add(id);
            idsLoaded[bank] = true;
          })
          .finally(() => { delete idLoads[bank]; });
      }
      return idLoads[bank];
    }

    function currentId(id) {
      let cur = id;
      for (let i = 0; i < 16 && renames.has(cur); i++) cur = renames.get(cur);
      return cur;
    }

    function isRetired(id) {
      return retired.has(id);
    }

    function locate(ids) {
      const need = new Set();
      for (const id of ids) {
        if (chunkOfId(currentId(id))) continue;
        const b = bankOfId(id);
        if (b && !idsLoaded[b]) need.add(b);
      }
      return Promise.all([...need].map(loadIds)).then(() => ids.map(id => chunkOfId(currentId(id))));
    }

    // Translation chunk: { format: 4, kind: "tr", bank, chunk, lang, strings,
    // questions: [{ id, r: rev, q, o, e, h, w, x }], sets: [{ id, s }] }. A row
    // whose rev isn't the question's is skipped (the build never writes one).
    function loadLang(id, lang) {
      const meta = byId[id] && byId[id].langs && byId[id].langs[lang];
      if (!meta) return Promise.reject(new Error("chunk " + id + " has no " + lang + " translation"));
      const k = id + "/" + lang;
      if (!langLoads[k]) {
        const url = m.dir + meta.file;
        langLoads[k] = Promise.all([loadChunk(id), fetchJson(url)])
          .then(([d, raw]) => {
            if (!raw || raw.format !== 4 || raw.kind !== "tr" || raw.lang !== lang || !Array.isArray(raw.questions) || !Array.isArray(raw.strings)) {
              throw new DataVersionError(url + " is not a format 4 " + lang + " translation");
            }
            const sets = {};
            for (const st of raw.sets || []) sets[st.id] = raw.strings[st.s];
            const out = {};
            for (const r of raw.questions) {
              const q = d.byId.get(r.id);
              if (!q || (r.r || 1) !== q._rev) continue;
              const t = text4(raw.strings, r);
              if (q._set && sets[q._set] !== undefined) t.passage = sets[q._set];
              (q.tr = q.tr || {})[lang] = t;
              out[r.id] = t;
            }
            return out;
          })
          .catch(err => {
            delete langLoads[k];
            if (err && err.status === 404) throw new DataVersionError(url + " is gone (404)");
            throw err;
          });
      }
      return langLoads[k];
    }

    return {
      pack: m.pack,
      manifest: m,
      dir: m.dir,
      dataFormat: m.dataFormat,
      release: m.release,
      version: m.version,
      chunkIds: () => m.chunks.map(c => c.id),
      idChunks: () => Object.fromEntries(m.chunks.map(c => [c.idPrefix, c.id])),
      data,
      chunkOfId,
      chunkOfTopic,
      loadChunk,
      loadChunks,
      missing,
      ensureChunks,
      expand: expandWithFigs,
      bankOfId,
      loadIds,
      locate,
      currentId,
      isRetired,
      loadLang,
    };
  }

  const LOADER = { register, forPack, fetchJson, DataVersionError, FORMAT4 };
  root.LOADER = LOADER;
  if (typeof module !== "undefined" && module.exports) module.exports = LOADER;
})(typeof self !== "undefined" ? self : globalThis);
