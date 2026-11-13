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
  };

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
    for (const c of m.chunks) {
      if (!c || typeof c.id !== "string" || !c.id || ids[c.id]) fail("chunk ids must be unique non-empty strings");
      ids[c.id] = true;
      if (typeof c.file !== "string" || !c.file) fail("chunk " + c.id + " needs a file");
      if (typeof c.idPrefix !== "string" || !c.idPrefix || prefixes[c.idPrefix]) fail("chunk " + c.id + " needs its own idPrefix");
      prefixes[c.idPrefix] = true;
      if (!Array.isArray(c.topics)) fail("chunk " + c.id + " needs a topic list");
      for (const t of c.topics) {
        if (topics[t]) fail("topic " + t + " in two chunks");
        topics[t] = c.id;
      }
    }
    const list = Object.keys(prefixes);
    for (const a of list) for (const b of list) if (a !== b && b.startsWith(a)) fail("idPrefix " + a + " is the start of " + b);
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

  function makeStore(m) {
    const decode = DECODERS[m.dataFormat];
    const byId = {}, byPrefix = new Map(), byTopic = new Map();
    for (const c of m.chunks) {
      byId[c.id] = c;
      byPrefix.set(c.idPrefix, c.id);
      for (const t of c.topics) byTopic.set(t, c.id);
    }
    // Single-letter prefixes (SAT) are looked up by the ID's first letter.
    const oneLetter = m.chunks.every(c => c.idPrefix.length === 1);
    const data = {};   // chunk -> { questions: [...], byId: Map, byTopic: { topic: [...] } }
    const loads = {};  // chunk -> in-flight Promise

    function chunkOfId(id) {
      if (typeof id !== "string") return null;
      if (oneLetter) return byPrefix.get(id.charAt(0)) || null;
      for (const [p, c] of byPrefix) if (id.startsWith(p)) return c;
      return null;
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
            data[id] = decode(id, raw);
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
      expand: decode,
    };
  }

  const LOADER = { register, forPack, fetchJson, DataVersionError };
  root.LOADER = LOADER;
  if (typeof module !== "undefined" && module.exports) module.exports = LOADER;
})(typeof self !== "undefined" ? self : globalThis);
