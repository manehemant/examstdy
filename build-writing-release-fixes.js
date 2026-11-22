/*
 * SAT Writing release fixes (2026-11-21), used by build-bank.js repetitionPass (never by the browser).
 *
 * The final re-audit (reports/content/2026-11-21-writing-final-reaudit.md) asked for
 * retire / relabel changes on the refill (build-writing-refill.js) and style-fill
 * (build-writing-style-fill.js) items. They are listed here by question ID:
 *   retire   served no more (data/legacy/retired-repetition.json); the item stays in its
 *            module and is still built, so no other item's place in the stream moves
 *   medium   relabelled medium (difficulty isn't hashed, so the ID doesn't change)
 *   hint     a better-fitting hint code (hints aren't hashed either)
 * Text fixes are made in the modules themselves (those items get new IDs).
 */
"use strict";
const ids = (s) => s.trim().split(/\s+/);
const RETIRE = {};
const add = (reason, list) => { for (const id of ids(list)) RETIRE[id] = reason; };
// Refill, A6: short lists with a repeated lead word (play easy).
add("plays-easy", "w66cc108431 w71a2ebc4f0 wcfb2f13de5 w2b14781337 we524731634 w7fcce4c145");
// Refill, A7: medium items that play easy (numeral possessives, FANBOYS commas, colon
// before a list, a single "will" option, plain antecedents, a clause that defines the word).
add("plays-easy", `wd7d745271b wd4a8cd62f4 wf6db8beaea w4416dd9e26 w4493fdbffd w57db616bf5 w865a9dd5f5 w9eb2c1273d we622af491c
  wf3efee05bb we1fba4cec0 w8c7234ffe4 wec3642a967
  w37aef3f16d w3074e1f5e1 w8b4e94e369 we9e8bc319d w222fcda642 wc31c796756
  w861cdcefd3 w1224f6c850 w35e75a3e0e w34ec999894 w288964a516 wf74d2b05d9
  we0aaab46bc w076751cf44 w07bd638590 w93792e2864
  w3fdafda5ba w42e8453b1a w7750199d1c wed875d169b wf4ac153db4 w6cd5c7cfff w18f6f74b65 wde77f4a5ab`);
// Style fill, B1: two defensible answers (second failed build; dropped).
add("two-answers", "web5a77cb9e");
// Style fill, B4: near-duplicates of refill or production items.
add("near-duplicate", "w5411656fcf w53479c3e7b wed8b37f479 w5154a711f1 w3eae0c3dce wae8aabd0f6 w192cf5452e w40257c0680 w8b00b44cfc w03c80fc1e8");
// Style fill, B5: rank 2 (plays easy).
// Final solve (2026-11-21, reports/content/2026-11-21-writing-release-solve.md): plays easy.
add("plays-easy", "w9fb8fd2f74");
add("plays-easy", "wb2b6acb935 w7a131796d0 w455b909843 w4a0a328058 w4de9196a6e web51401a4a w8b7f15d93d w088d996877");

// Relabelled medium by ID (plays SAT medium). Whole groups are in MEDIUM_GROUP below.
const MEDIUM = new Set(ids(`
  wa59609c7f9
  w728445f51a w6e3b0626b0 w681c96416b w2229a2b153 w398bac6f7a wbd8f0e7152 w84f2fa4f9c w397de7c5f9 w711fb81f00 wd034718707
  w9f73547652 w2110d3e340 wd833e316f7 w1b84438fba w7aa5b0d4ed w1ecef27eb8 w200974a40e w4d177a554a w486ac6dc0f w4bed853887 wd5b8b14dd0 wa6ca917fa2
  w1d19cde908 w2a9b63f867 wcda8901549 w370d2ff47e wfa569a6276`));
// Whole groups relabelled medium (by the item's _repl), apart from KEEP_HARD.
const MEDIUM_GROUP = new Set(["refill modifier-hard", "refill parallel-hard", "style-fill sf-boundary-hard", "style-fill sf-possessive-hard",
  "style-fill sf-parallel-hard", "style-fill sf-modifier-hard"]);
const KEEP_HARD = new Set(ids("w578708af39 w54918e5b09 w8eee841971 wc24ba9aac5 w29d16248b4"));

// Hints: "punct-adverb" ("Words like however and therefore ...") only where such a word is in
// the choices; otherwise the colon or sentence-boundary hint (A9, B8). Restrictive "who" and
// "however they like" (B7) get the appositive hint.
const ADVERB = /\b(however|therefore|accordingly|moreover|consequently|nevertheless|instead|meanwhile|furthermore|thus|in fact|as a result|in response|for example|otherwise|still)\b/i;
const HINT = { wd8b222ac71: "punct-appos", w50ae136594: "punct-appos" };
function hintFor(id, q) {
  if (HINT[id]) return HINT[id];
  if (q._hint !== "punct-adverb") return null;
  const opts = q.options.map(String).join(" ");
  if (ADVERB.test(opts)) return null;
  return q.options[q.correct].includes(":") ? "punct-colon" : "punct-splice";
}
function apply(id, q) {
  const tag = String(q._repl || "").replace(/ \(relabeled\)$/, "");
  if (!/^(refill|style-fill) /.test(tag)) return;
  if (RETIRE[id] && !q._refillRetire) q._refillRetire = RETIRE[id];
  if (MEDIUM.has(id) || (MEDIUM_GROUP.has(tag) && !KEEP_HARD.has(id))) q._difficulty = "medium";
  const h = hintFor(id, q);
  if (h) q._hint = h;
}
// IDs replaced by this round's text fixes (never in production): listed as retired so
// every earlier branch ID is accounted for.
const REPLACED = ids("w9779ec8cca w4e7f793831 w06fba2214a w067ed050d0 w4bcf2e2833 wacad55c555");
module.exports = { REPLACED, RETIRE, MEDIUM, MEDIUM_GROUP, KEEP_HARD, apply };
