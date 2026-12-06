// The deterministic ranking (scoring.ts) and the blind copy / answer comparison (content.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreCandidates, WEIGHTS } from "../src/scoring.js";
import { blindCopy, compareAnswer, stripKeys, permutation, type Item } from "../src/content.js";
import type { Signals } from "../src/db.js";

const ch = (pack: string, chapter: string, weight: number) => ({ pack, status: "beta", subject: "s", chapter, bank: chapter.split(".")[0], weight, name: chapter });
const chapters = [ch("neet", "phy.kinematics", 0.05), ch("jee-main", "phy.kinematics", 0.04), ch("neet", "bio.cell", 0.1), ch("upsc-pre", "gs.polity", 0.14), ch("upsc-pre", "gs.economy", 0.14), ch("neet", "zzz.none", 0.5)];
const sig = (o: Partial<Signals> = {}): Signals => ({ exam_traffic: [], open_reports: [], requests: [], struggle: [], ...o });
const base = () => ({
  chapters, coverage: new Map<string, Record<string, number>>([["phy.kinematics", { approved: 30 }], ["bio.cell", { approved: 10 }], ["gs.polity", { approved: 30 }]]),
  itemChapter: new Map([["phy:aaaaaaaaaa", "phy.kinematics"]]), signals: sig(), banksWithSyllabus: new Set(["phy", "bio", "gs"]), busyChapters: new Set<string>(), target: 30,
});

test("weights add up to 1 and every part is 0..1", () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0), 1);
  for (const c of scoreCandidates(base())) for (const v of Object.values(c.parts)) assert.ok(v >= 0 && v <= 1, c.key);
});
test("a full chapter with nothing to fix is skipped; a bank without a syllabus is skipped", () => {
  const keys = scoreCandidates(base()).map(c => c.key);
  assert.ok(!keys.includes("chapter:phy.kinematics"));
  assert.ok(!keys.includes("chapter:gs.polity"));
  assert.ok(!keys.includes("chapter:zzz.none"));
  assert.deepEqual(keys.sort(), ["chapter:bio.cell", "chapter:gs.economy"]);
});
test("traffic moves the ranking: with no visits the empty chapter leads; NEET visits put its chapter first", () => {
  const quiet = scoreCandidates(base());
  assert.equal(quiet[0].key, "chapter:gs.economy", "an empty chapter (gap 1) beats a partly filled one");
  const busyNeet = scoreCandidates({ ...base(), coverage: new Map([...base().coverage, ["gs.economy", { approved: 10 }]]), signals: sig({ exam_traffic: [{ exam: "neet", views: 5000, sessions: 900 }] }) });
  assert.equal(busyNeet[0].key, "chapter:bio.cell");
  assert.ok(busyNeet[0].parts.demand > 10 * busyNeet[1].parts.demand, "demand is relative to the busiest chapter of any pack");
});
test("open reports and struggle add to a full chapter; report items are listed", () => {
  const s = scoreCandidates({ ...base(), signals: sig({ open_reports: [{ item_id: "phy:aaaaaaaaaa", open: 3, wrong_answer: 2, packs: ["neet"] }], struggle: [{ pack: "neet", chapter: "phy.kinematics", learners: 12, answered: 400, correct: 120 }] }) });
  const k = s.find(c => c.key === "chapter:phy.kinematics")!;
  assert.ok(k, "kept because of the reports");
  assert.equal(k.parts.reports, 1);
  assert.ok(k.parts.struggle > 0.5);
  assert.deepEqual(k.reportItems, ["phy:aaaaaaaaaa"]);
  assert.deepEqual(k.packs, ["jee-main", "neet"]);
});
test("struggle needs 5 learners; busy chapters are left out; the order is stable", () => {
  const s = scoreCandidates({ ...base(), signals: sig({ struggle: [{ pack: "neet", chapter: "bio.cell", learners: 4, answered: 100, correct: 10 }] }), busyChapters: new Set(["gs.economy"]) });
  assert.equal(s.find(c => c.key === "chapter:bio.cell")!.parts.struggle, 0);
  assert.ok(!s.some(c => c.key === "chapter:gs.economy"));
  assert.deepEqual(scoreCandidates(base()), scoreCandidates(base()));
});
test("a paused pack (pack.json paused, status \"paused\") gets no work; a chapter it shares with an offered pack keeps only that pack", () => {
  const shared = [...chapters, ch("upsc-pre", "bio.cell", 0.5)];
  const s = scoreCandidates({ ...base(), chapters: shared, packStatus: { "upsc-pre": "paused" } });
  assert.ok(!s.some(c => c.packs.includes("upsc-pre")), "no candidate lists the paused pack");
  assert.ok(!s.some(c => c.key === "chapter:gs.economy"), "its own chapters drop out");
  assert.deepEqual(s.find(c => c.key === "chapter:bio.cell")!.packs, ["neet"]);
  assert.deepEqual(scoreCandidates({ ...base(), packStatus: { "upsc-pre": "hidden" } }).map(c => c.key), s.map(c => c.key));
  const req = scoreCandidates({ ...base(), packStatus: { "upsc-pre": "paused" }, signals: sig({ requests: [
    { id: "r1", name: "UPSC", name_norm: "upsc", status: "building", requests: 9, pack_id: "upsc-pre", created_at: "" },
    { id: "r2", name: "CUET UG", name_norm: "cuet ug", status: "building", requests: 2, pack_id: "cuet-ug", created_at: "" }] }) });
  assert.ok(!req.some(c => c.key === "exam:r1") && req.some(c => c.key === "exam:r2"), "a request for a paused pack's id gets no build");
});
test("exam requests in 'building' become new-exam candidates scored by requests", () => {
  const s = scoreCandidates({ ...base(), signals: sig({ requests: [
    { id: "r1", name: "CUET UG", name_norm: "cuet ug", status: "building", requests: 40, pack_id: "cuet-ug", created_at: "" },
    { id: "r2", name: "SSC CGL", name_norm: "ssc cgl", status: "building", requests: 3, pack_id: null, created_at: "" },
    { id: "r3", name: "Queued", name_norm: "queued", status: "queued", requests: 100, pack_id: null, created_at: "" }] }) });
  const r1 = s.find(c => c.key === "exam:r1")!, r2 = s.find(c => c.key === "exam:r2")!;
  assert.equal(r1.score, 0.8);
  assert.ok(r2.score < r1.score && r2.score > 0.3);
  assert.ok(!s.some(c => c.key === "exam:r3"), "queued requests wait for triage");
  assert.deepEqual(r1.packs, ["cuet-ug"]);
});

const item = (o: Partial<Item> = {}): Item => ({ id: "phy:abcdefghij", bank: "phy", qtype: "mcq-single", rev: 1, syllabus: { topic: "phy.x.y" }, packs: { neet: { level: "easy" } },
  content: { en: { stem: "S", options: ["a", "b", "c", "d"], explanation: "because b", hint: "h", why: ["", "", "", ""] } }, key: { correct: [1] },
  review: { status: "draft", log: [{ from: "draft", to: "x", by: "y", at: "z", note: "the key is b" }] }, notes: "key b", ...o });

test("blind copy: every field that can state the key is gone at every level; options shuffled with a recorded permutation", () => {
  const it = item({ content: { en: { stem: "S", options: ["a", "b", "c", "d"], explanation: "E", hint: "H", why: ["1", "2", "3", "4"], note: "key b", nested: { answer: "b", solution: "b" } } } as Item["content"] });
  const { lines, perms } = blindCopy([it], "seed");
  const text = lines[0];
  for (const f of ['"key"', '"explanation"', '"why"', '"hint"', '"answer"', '"solution"', '"note"', '"notes"', '"review"', '"revisions"', '"correct"']) assert.ok(!text.includes(f), f);
  const shown = JSON.parse(text).content.en.options;
  assert.deepEqual(perms[it.id].map(i => ["a", "b", "c", "d"][i]), shown);
  assert.deepEqual(permutation(4, "x"), permutation(4, "x"));
  assert.deepEqual(stripKeys({ a: [{ key: 1, b: { hint: 2, c: 3 } }] }), { a: [{ b: { c: 3 } }] });
});
test("compareAnswer: by option text (order-free), numeric with tolerance, flags and gaps", () => {
  assert.equal(compareAnswer(item(), { id: "x", choices: ["b"] }), "agree");
  assert.equal(compareAnswer(item(), { id: "x", choices: ["c"] }), "disagree");
  assert.equal(compareAnswer(item(), { id: "x", choices: ["nope"] }), "disagree");
  assert.equal(compareAnswer(item(), { id: "x", choices: ["b"], verdict: "ambiguous" }), "flagged");
  assert.equal(compareAnswer(item(), undefined), "missing");
  assert.equal(compareAnswer(item({ qtype: "mcq-multi", key: { correct: [0, 2] } }), { id: "x", choices: ["c", "a"] }), "agree");
  const num = item({ qtype: "numeric", content: { en: { stem: "S" } }, key: { answers: ["7/2"], tolerance: 0.01 } });
  assert.equal(compareAnswer(num, { id: "x", value: "3.5" }), "agree");
  assert.equal(compareAnswer(num, { id: "x", value: "3.6" }), "disagree");
  assert.equal(compareAnswer(item({ qtype: "written", content: { en: { stem: "S" } }, key: {} }), { id: "x", value: "essay" }), "unchecked");
});

// ── The owner's focus (FOCUS_WEIGHTS, NEW_EXAMS) ──
import { applyFocus, focusLine } from "../src/scoring.js";
import { DEFAULT_FOCUS, parseFocus } from "../src/config.js";
const cand = (key: string, packs: string[], score: number, kind: "chapter" | "new-exam" = "chapter") =>
  ({ key, kind, bank: key.split(":")[1]?.split(".")[0] || null, chapter: key.split(":")[1] || null, packs, examRequestId: kind === "new-exam" ? "r1" : null, name: key, score, parts: {}, reportItems: [] });

// A custom map, as FOCUS_WEIGHTS can set (the weights' arithmetic).
const MIXED = { "upsc-pre": 1, "mpsc-pre": 1, gre: 0.6, neet: 0.25, "jee-main": 0.25, "jee-adv": 0, sat: 0 };
test("focus: a candidate's score times the LARGEST weight of its packs, stored as parts.focus; re-ranked", () => {
  const out = applyFocus([cand("chapter:gs.polity", ["mpsc-pre", "upsc-pre"], 0.5), cand("chapter:gre-v.rc", ["gre"], 0.8), cand("chapter:phy.kinematics", ["jee-adv", "jee-main", "neet"], 0.9)], MIXED, false);
  assert.deepEqual(out.map(c => [c.key, c.score, c.parts.focus]), [["chapter:gre-v.rc", 0.48, 0.6], ["chapter:gs.polity", 0.5, 1], ["chapter:phy.kinematics", 0.225, 0.25]].sort((a, b) => Number(b[1]) - Number(a[1])));
});
test("focus (default): only the scholarship exams' chapters (msse-4, msse-7); every other pack drops out", () => {
  const cands = [cand("chapter:msse-math.number-sense", ["msse-4", "msse-7"], 0.4), cand("chapter:msse-intel.series", ["msse-7"], 0.6), cand("chapter:gs.polity", ["mpsc-pre", "upsc-pre"], 0.9), cand("chapter:gre-v.rc", ["gre"], 0.8), cand("chapter:phy.kinematics", ["jee-main", "neet"], 0.9)];
  assert.deepEqual(applyFocus(cands, DEFAULT_FOCUS, false).map(c => [c.key, c.parts.focus]), [["chapter:msse-intel.series", 1], ["chapter:msse-math.number-sense", 1]]);
});
test("focus: weight 0 or an unknown pack drops the candidate (JEE Advanced, SAT, Olympiads); new exams only with NEW_EXAMS on", () => {
  const cands = [cand("chapter:math-in.limits", ["jee-adv"], 0.9), cand("chapter:sat.algebra", ["sat"], 0.9), cand("chapter:olympiad.x", ["imo"], 0.9), cand("exam:r1", [], 0.8, "new-exam"), cand("chapter:csat.numeracy", ["upsc-pre"], 0.1)];
  assert.deepEqual(applyFocus(cands, MIXED, false).map(c => c.key), ["chapter:csat.numeracy"]);
  assert.deepEqual(applyFocus(cands, MIXED, true).map(c => c.key), ["exam:r1", "chapter:csat.numeracy"]);
});
test("FOCUS_WEIGHTS: the default, a custom map, bad input refused; the digest's focus line", () => {
  assert.deepEqual(parseFocus(undefined), { "msse-4": 1, "msse-7": 1 });
  assert.deepEqual(parseFocus('{"gre":1}'), { gre: 1 });
  assert.throws(() => parseFocus('{"gre":-1}'));
  assert.throws(() => parseFocus("[1]"));
  assert.equal(focusLine(DEFAULT_FOCUS), "Focus: Scholarship Class 4 and Scholarship Class 7");
  assert.equal(focusLine(MIXED), "Focus: UPSC and MPSC, then GRE; NEET and JEE Main small share");
});
