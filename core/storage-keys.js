/*
 * Storage keys: the one place that knows which localStorage keys the app owns,
 * what kind each is, whether it syncs and how it merges (platform plan,
 * section 4; E1.7). sync.js and backend.js read their allowlists from here;
 * the server's progress_key_ok() (supabase/migrations/20261113000001_platform.sql)
 * applies the same rule, and tests/phase4c-unit-test.js and
 * tests/phase4c-sql-test.js check that all three agree.
 *
 * Families:
 *   legacy    SAT's sat-prep-* keys, byte for byte as they always were. Eight
 *             of them are platform-wide under their current names (settings,
 *             layout, daily, goal, stats, activity, badges, study-time: streaks
 *             and goals count every exam); the rest belong to the SAT pack or
 *             its banks (sat-r, sat-w, sat-m share sat-prep-seen/-mistakes).
 *   pack      xp.<pack>.(profile|scores|tests|fulltest|level|plan|practice|mocks)
 *   bank      xp.<bank>.(seen|mistakes): a student in two packs that share a
 *             bank (JEE Main and NEET: phy) never sees the same item twice
 *   platform  xp.pf.(enrol|locale|schema); "pf" is never a pack or bank ID
 *
 * Merge: each synced key names a sync.js merger (STRATEGY semantics there);
 * MERGE_CLASS says which of the three kinds it is: union (history-like, never
 * dropped), max (counters) or lww (settings-like, latest change wins).
 *
 * Device-only keys never leave the device: SAT's sat-prep-schema (the ID
 * migration's version), sat-prep-mistakes-copy, sat-prep-layout and
 * sat-prep-history, and xp.pf.schema (the ID epochs this device has applied;
 * like sat-prep-schema it describes this device's data, so it isn't synced),
 * and xp.pf.reports ("Report a problem" reports kept in this browser: demo
 * mode, or no account to send them with; core/report.js), and xp.pf.usage
 * (the free tier's counts on this device: questions today, mocks this month
 * per exam; core/plans.js, platform P7; written only while the paywall is on).
 *
 * Scopes: an xp key syncs only when its pack or bank is known on both sides.
 * SCOPES is the seed of public.packs / public.banks (the migration above) and
 * the mock backend's tables; a new pack is added to all three at once. The SAT
 * pack keeps its legacy keys: packKey("sat", "profile") is "sat-prep-profile".
 *
 * Active exam (E1.8): the exam whose workspace opens at the site's root is the
 * activeExam field of xp.pf.enrol (ACTIVE_EXAM; readActiveExam/writeActiveExam).
 * It is an lww platform key that already syncs (and is in the server's
 * allowlist), so no new key or SQL is needed; the rest of the enrolment object
 * (variant, stage, exam date, target per exam) is for later and is kept as it
 * is when activeExam changes. It is written only when the student picks an
 * exam (the picker, or the switcher in Settings), never on a visit. Its
 * "variants" field ({ pack: variant }, readVariant/writeVariant) holds a
 * pack's variant chosen at onboarding: the scholarship exams' school medium.
 *
 * Platform practice (core/runner.js, E2.5) writes the new packs' keys of the
 * existing kinds only: xp.<pack>.(scores|level|plan|practice) and
 * xp.<bank>.(seen|mistakes). Since the P2-P4 compliance round (2026-11-16,
 * F9: no objection from compliance; coordinator decision) their packs and
 * banks are in SCOPES, the SQL seed (20261116000003_family_compliance.sql)
 * and the mock, so they sync for students and children like SAT's keys, and a
 * parent reads them read-only. xp.<pack>.mocks and xp.pf.reports stay on the
 * device (no merger). The data export includes them all.
 *
 * Mock tests (core/mock.js, P5) keep finished mocks and the one in progress in
 * xp.<pack>.mocks. The kind has no merger, so it is device only for every
 * pack (not in XP_PACK_PATTERN or the server's rule, whatever SCOPES holds),
 * like the other new packs' keys; the data export includes it.
 */
(function (root) {
  "use strict";

  const LEGACY_PREFIX = "sat-prep-";
  const XP_PREFIX = "xp.";
  const PLATFORM_SCOPE = "pf";
  // A pack or bank ID (also public.packs / public.banks id checks).
  const SCOPE_PATTERN = "[a-z0-9][a-z0-9-]{1,19}";
  const SCOPE_RE = new RegExp("^" + SCOPE_PATTERN + "$");

  const MERGE_CLASS = Object.freeze({
    scores: "union", seen: "union", mistakes: "union", tests: "union", badges: "union",
    stats: "max", daily: "max", dayMax: "max", activity: "max",
    lww: "lww",
  });

  // Kinds of xp key and their merger (null: device only).
  const PACK_KINDS = Object.freeze({ profile: "lww", scores: "scores", tests: "tests", fulltest: "lww", level: "lww", plan: "lww", practice: "lww", mocks: null });
  const BANK_KINDS = Object.freeze({ seen: "seen", mistakes: "mistakes" });
  const PLATFORM_KINDS = Object.freeze({ enrol: "lww", locale: "lww", schema: null, reports: null, usage: null });
  // Kinds whose values hold question IDs.
  const ID_KINDS = new Set(["seen", "mistakes", "tests", "fulltest", "mocks"]);

  // SAT's keys. scope: "platform" (every exam), "sat" (the SAT pack) or
  // "sat-banks" (sat-r, sat-w, sat-m together). merge null: device only.
  const L = (scope, kind, merge, extra) => Object.freeze({ family: "legacy", scope, kind, merge, ...(extra || {}) });
  const LEGACY = Object.freeze({
    "sat-prep-scores": L("sat", "scores", "scores"),
    "sat-prep-seen": L("sat-banks", "seen", "seen", { idKey: true }),
    "sat-prep-mistakes": L("sat-banks", "mistakes", "mistakes", { idKey: true }),
    "sat-prep-tests": L("sat", "tests", "tests", { idKey: true }),
    "sat-prep-badges": L("platform", "badges", "badges"),
    "sat-prep-stats": L("platform", "stats", "stats"),
    "sat-prep-daily": L("platform", "daily", "daily"),
    "sat-prep-study-time": L("platform", "study-time", "dayMax"),
    "sat-prep-activity": L("platform", "activity", "activity"),
    "sat-prep-profile": L("sat", "profile", "lww"),
    "sat-prep-goal": L("platform", "goal", "lww"),
    "sat-prep-practice": L("sat", "practice", "lww"),
    "sat-prep-settings": L("platform", "settings", "lww", { keepOnSignOut: true }),
    "sat-prep-level": L("sat", "level", "lww"),
    "sat-prep-plan": L("sat", "plan", "lww"),
    "sat-prep-fulltest": L("sat", "fulltest", "lww", { idKey: true }),
    "sat-prep-schema": L("sat", "schema", null),
    "sat-prep-mistakes-copy": L("sat-banks", "mistakes-copy", null),
    "sat-prep-layout": L("platform", "layout", null, { keepOnSignOut: true }),
    "sat-prep-history": L("sat", "history", null),
  });
  const legacyWhere = (test) => Object.keys(LEGACY).filter(k => test(LEGACY[k]));
  // sync.js STRATEGY, in its order.
  const LEGACY_STRATEGY = Object.freeze(Object.fromEntries(legacyWhere(d => d.merge).map(k => [k, LEGACY[k].merge])));
  const LEGACY_LOCAL_ONLY = Object.freeze(legacyWhere(d => !d.merge));
  const LEGACY_KEEP_ON_SIGN_OUT = Object.freeze(legacyWhere(d => d.keepOnSignOut));
  const LEGACY_ID_KEYS = Object.freeze(legacyWhere(d => d.idKey));
  const PLATFORM_WIDE = Object.freeze(legacyWhere(d => d.scope === "platform"));
  // Rows the server keeps that aren't localStorage keys (sync.js DIGEST_KEY).
  const SERVER_ONLY = Object.freeze(["_digest"]);
  // The 17 keys of the Phase 4c allowlist.
  const LEGACY_SERVER_KEYS = Object.freeze(SERVER_ONLY.concat(Object.keys(LEGACY_STRATEGY)));

  // The synced xp keys as patterns; the SQL migration has these literally.
  const syncedKinds = (kinds) => Object.keys(kinds).filter(k => kinds[k]);
  const XP_PACK_PATTERN = "^xp\\.(" + SCOPE_PATTERN + ")\\.(" + syncedKinds(PACK_KINDS).join("|") + ")$";
  const XP_BANK_PATTERN = "^xp\\.(" + SCOPE_PATTERN + ")\\.(" + syncedKinds(BANK_KINDS).join("|") + ")$";
  const XP_PLATFORM_KEYS = Object.freeze(syncedKinds(PLATFORM_KINDS).map(k => XP_PREFIX + PLATFORM_SCOPE + "." + k));
  const PACK_RE = new RegExp(XP_PACK_PATTERN), BANK_RE = new RegExp(XP_BANK_PATTERN);
  const XP_ANY_RE = new RegExp("^xp\\.(" + SCOPE_PATTERN + ")\\.([a-z-]+)$");

  // Seed of public.packs and public.banks (and the mock's tables).
  const SCOPES = Object.freeze({
    packs: Object.freeze(["sat", "jee-main", "jee-adv", "neet", "upsc-pre", "mpsc-pre", "gre", "msse-4", "msse-7"]),
    banks: Object.freeze(["sat-r", "sat-w", "sat-m", "phy", "chem", "math-in", "bio", "gs", "ca", "csat", "mh-gs", "gre-q", "gre-v",
      "msse-math", "msse-intel", "msse-mr", "msse-en"]),
  });

  const has = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);
  const inList = (list, id) => (list && typeof list.has === "function" ? list.has(id) : Array.prototype.includes.call(list || [], id));

  // A key the app owns (wiped at sign-out, behind the write guard), synced or not.
  function isManaged(key) {
    return typeof key === "string" && (key.startsWith(LEGACY_PREFIX) || key.startsWith(XP_PREFIX));
  }

  // What a key is: { key, family, scope, kind, merge, mergeClass, sync, idKey,
  // keepOnSignOut, platformWide } or null for keys this file doesn't know.
  function describe(key) {
    if (typeof key !== "string") return null;
    if (has(LEGACY, key)) {
      const d = LEGACY[key];
      return { key, family: "legacy", scope: d.scope, kind: d.kind, merge: d.merge, mergeClass: d.merge ? MERGE_CLASS[d.merge] : null,
        sync: !!d.merge, idKey: !!d.idKey, keepOnSignOut: !!d.keepOnSignOut, platformWide: d.scope === "platform" };
    }
    const m = XP_ANY_RE.exec(key);
    if (!m) return null;
    const [, scope, kind] = m;
    const table = scope === PLATFORM_SCOPE ? PLATFORM_KINDS : has(PACK_KINDS, kind) ? PACK_KINDS : has(BANK_KINDS, kind) ? BANK_KINDS : null;
    if (!table || !has(table, kind)) return null;
    const family = table === PLATFORM_KINDS ? "platform" : table === PACK_KINDS ? "pack" : "bank";
    const merge = table[kind];
    const known = family === "platform" || inList(family === "pack" ? SCOPES.packs : SCOPES.banks, scope);
    return { key, family, scope, kind, merge, mergeClass: merge ? MERGE_CLASS[merge] : null,
      sync: !!merge && known, idKey: ID_KINDS.has(kind), keepOnSignOut: false, platformWide: family === "platform" };
  }

  // The sync.js merger of a key that syncs, else null (the client allowlist).
  function strategyFor(key) {
    const d = describe(key);
    return d && d.sync ? d.merge : null;
  }

  // The server's rule (progress_key_ok()): the legacy allowlist and _digest,
  // the two xp.pf keys, or an xp pack/bank key whose scope is in `scopes`
  // (default: SCOPES, the seed). keyShapeOk() is the same without the scope
  // lookup (the table's check constraint).
  function keyShapeOk(key) {
    if (typeof key !== "string") return false;
    return LEGACY_SERVER_KEYS.includes(key) || XP_PLATFORM_KEYS.includes(key) || PACK_RE.test(key) || BANK_RE.test(key);
  }
  function serverKeyOk(key, scopes) {
    if (!keyShapeOk(key)) return false;
    const s = scopes || SCOPES;
    let m = PACK_RE.exec(key);
    if (m) return inList(s.packs, m[1]);
    m = BANK_RE.exec(key);
    if (m) return inList(s.banks, m[1]);
    return true;
  }

  // Key names. The SAT pack and its banks keep their legacy keys.
  function packKey(pack, kind) {
    if (!has(PACK_KINDS, kind)) throw new Error("unknown pack key kind: " + kind);
    if (pack === "sat") return LEGACY_PREFIX + kind;
    if (!SCOPE_RE.test(pack) || pack === PLATFORM_SCOPE) throw new Error("bad pack id: " + pack);
    return XP_PREFIX + pack + "." + kind;
  }
  function bankKey(bank, kind) {
    if (!has(BANK_KINDS, kind)) throw new Error("unknown bank key kind: " + kind);
    if (bank === "sat-r" || bank === "sat-w" || bank === "sat-m") return LEGACY_PREFIX + kind;
    if (!SCOPE_RE.test(bank) || bank === PLATFORM_SCOPE) throw new Error("bad bank id: " + bank);
    return XP_PREFIX + bank + "." + kind;
  }
  // Platform keys: the eight platform-wide legacy names, or xp.pf.*.
  function platformKey(kind) {
    const legacy = LEGACY_PREFIX + kind;
    if (PLATFORM_WIDE.includes(legacy)) return legacy;
    if (has(PLATFORM_KINDS, kind)) return XP_PREFIX + PLATFORM_SCOPE + "." + kind;
    throw new Error("unknown platform key kind: " + kind);
  }

  // The exam workspace that opens at the root (core/exam-router.js).
  const ACTIVE_EXAM = Object.freeze({ key: XP_PREFIX + PLATFORM_SCOPE + ".enrol", field: "activeExam" });
  const readEnrol = (storage) => {
    try {
      const v = JSON.parse(storage.getItem(ACTIVE_EXAM.key) || "null");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch (_) { return {}; }
  };
  // The stored active exam: a pack or bank-shaped ID, else null.
  function readActiveExam(storage) {
    const v = readEnrol(storage)[ACTIVE_EXAM.field];
    return typeof v === "string" && SCOPE_RE.test(v) && v !== PLATFORM_SCOPE ? v : null;
  }
  // Sets it, keeping the rest of the enrolment object. Returns whether it saved.
  function writeActiveExam(storage, id) {
    if (typeof id !== "string" || !SCOPE_RE.test(id) || id === PLATFORM_SCOPE) throw new Error("bad exam id: " + id);
    const enrol = readEnrol(storage);
    if (enrol[ACTIVE_EXAM.field] === id) return true;
    try { storage.setItem(ACTIVE_EXAM.key, JSON.stringify({ ...enrol, [ACTIVE_EXAM.field]: id })); return true; } catch (_) { return false; }
  }

  // "My exams" (platform P2): the exams a student added, the "exams" field of
  // the same xp.pf.enrol object (an array of pack IDs, at most 20; lww, synced
  // like activeExam, so no new key or SQL). Written when the student picks an
  // exam on the picker, switches, or removes one from the list in Settings.
  const MY_EXAMS_FIELD = "exams";
  const MAX_MY_EXAMS = 20;
  function readMyExams(storage) {
    const v = readEnrol(storage)[MY_EXAMS_FIELD];
    return Array.isArray(v) ? v.filter(id => typeof id === "string" && SCOPE_RE.test(id) && id !== PLATFORM_SCOPE).slice(0, MAX_MY_EXAMS) : [];
  }
  function writeMyExams(storage, ids) {
    const enrol = readEnrol(storage);
    const list = [...new Set((ids || []).filter(id => typeof id === "string" && SCOPE_RE.test(id) && id !== PLATFORM_SCOPE))].slice(0, MAX_MY_EXAMS);
    if (JSON.stringify(enrol[MY_EXAMS_FIELD] || []) === JSON.stringify(list)) return true;
    try { storage.setItem(ACTIVE_EXAM.key, JSON.stringify({ ...enrol, [MY_EXAMS_FIELD]: list })); return true; } catch (_) { return false; }
  }
  function addMyExam(storage, id) {
    const list = readMyExams(storage);
    return list.includes(id) ? true : writeMyExams(storage, list.concat(id));
  }
  function removeMyExam(storage, id) { return writeMyExams(storage, readMyExams(storage).filter(x => x !== id)); }

  // A pack's variant chosen at onboarding (the scholarship exams' school medium,
  // 2026-12-06): the "variants" field of the same xp.pf.enrol object, { packId:
  // variantId }, lww and synced with the account's exam choice (no new key or
  // SQL). Written when the student (a parent, for these exams) picks the
  // medium, never on a visit. Which ids a pack has is core/exam-packs.js's.
  const VARIANTS_FIELD = "variants";
  const VARIANT_RE = /^[a-z0-9][a-z0-9-]{0,19}$/;
  function readVariants(storage) {
    const v = readEnrol(storage)[VARIANTS_FIELD];
    const out = {};
    if (v && typeof v === "object" && !Array.isArray(v)) for (const [k, x] of Object.entries(v)) if (SCOPE_RE.test(k) && k !== PLATFORM_SCOPE && typeof x === "string" && VARIANT_RE.test(x)) out[k] = x;
    return out;
  }
  function readVariant(storage, pack) { return readVariants(storage)[pack] || null; }
  function writeVariant(storage, pack, variant) {
    if (typeof pack !== "string" || !SCOPE_RE.test(pack) || pack === PLATFORM_SCOPE) throw new Error("bad exam id: " + pack);
    if (typeof variant !== "string" || !VARIANT_RE.test(variant)) throw new Error("bad variant id: " + variant);
    const enrol = readEnrol(storage);
    const cur = readVariants(storage);
    if (cur[pack] === variant) return true;
    try { storage.setItem(ACTIVE_EXAM.key, JSON.stringify({ ...enrol, [VARIANTS_FIELD]: { ...cur, [pack]: variant } })); return true; } catch (_) { return false; }
  }

  const STORAGE_KEYS = {
    LEGACY_PREFIX, XP_PREFIX, PLATFORM_SCOPE, SCOPE_PATTERN, MERGE_CLASS, PACK_KINDS, BANK_KINDS, PLATFORM_KINDS,
    LEGACY, LEGACY_STRATEGY, LEGACY_LOCAL_ONLY, LEGACY_KEEP_ON_SIGN_OUT, LEGACY_ID_KEYS, PLATFORM_WIDE,
    SERVER_ONLY, LEGACY_SERVER_KEYS, XP_PACK_PATTERN, XP_BANK_PATTERN, XP_PLATFORM_KEYS, SCOPES,
    isManaged, describe, strategyFor, keyShapeOk, serverKeyOk, packKey, bankKey, platformKey,
    ACTIVE_EXAM, readActiveExam, writeActiveExam,
    MY_EXAMS_FIELD, readMyExams, writeMyExams, addMyExam, removeMyExam,
    VARIANTS_FIELD, readVariants, readVariant, writeVariant,
  };
  root.STORAGE_KEYS = STORAGE_KEYS;
  if (typeof module !== "undefined" && module.exports) module.exports = STORAGE_KEYS;
})(typeof self !== "undefined" ? self : globalThis);
