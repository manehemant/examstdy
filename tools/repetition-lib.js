/*
 * Repetition keys shared by build-bank.js (template ids, retirements, build
 * guards) and the audits (tests/audit-repetition.js, reports/content/
 * 2026-11-19-repetition-audit.md). Node and browser (core/variety.js has its
 * own copy of choiceKey and isFormatNative, kept identical: tests/variety-test.js).
 *   frame(s)       the function-word skeleton of a text: names and numbers
 *                  masked, content words collapsed to "w"
 *   familyKey(q)   topic | hint | frame(stem) | frame(passage): "same
 *                  generator template" (the audit's frame family)
 *   cloneKey(q)    passage, stem and options with names and numbers masked:
 *                  the same item apart from a name or a number
 *   choiceKey(o)   the four options, lower-cased and sorted
 *   isFormatNative(key)  a choice set that is part of the test format (math
 *                  "0 / 1 / 2 / Infinitely many", scatterplot association,
 *                  statement codes, Assertion-Reason): capped at 40 per bank
 *                  and 2 in a 10-set / 3 in a 20-set, not 10 and 1
 */
(function (root) {
  "use strict";
  const norm = s => String(s || "").replace(/[−–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();
  const maskNum = s => s.replace(/\d+(?:[.,]\d+)*/g, "#");
  const maskNames = s => String(s || "").replace(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/g, "N");
  const FUNC = new Set(("a an the and or but nor so yet for of in on at to from by with without about as than that then this these those " +
    "it its they them their he she his her we our you your i is are was were be been being has have had do does did will would can could " +
    "should may might must not no which who whom whose what when where why how if because while although though after before since until " +
    "also however therefore moreover furthermore instead meanwhile thus still each every some most many more less few all both either neither " +
    "one first second new other only even just very ______ choice text completes best logical precise word phrase").split(" "));
  function frame(s) {
    const toks = maskNum(norm(maskNames(s))).match(/[a-z_#]+|[^\sa-z_#]/g) || [];
    const out = [];
    for (const t of toks) {
      const k = FUNC.has(t) || /^[^a-z]$/.test(t) || t === "#" || t === "n" ? t : "w";
      if (k === "w" && out[out.length - 1] === "w") continue;
      out.push(k);
    }
    return out.join(" ");
  }
  const choiceKey = o => (Array.isArray(o) && o.length ? o.map(norm).sort().join(" | ") : null);
  const FORMAT_NATIVE = [
    /^(?:0|1|2|3|infinitely many|exactly one|exactly two|zero|no solution|one|two|three)( \| (?:0|1|2|3|infinitely many|exactly one|exactly two|zero|no solution|one|two|three))+$/,
    /association/,
    /^(?:[1-4](?:, [1-4])* and [1-4](?: only)?|[1-4] only|all four|only one|only two|only three|neither 1 nor 2|both 1 and 2)( \| |$)/,
    /\ba\b.*\br\b.*(?:true|false)|assertion|reason/,
  ];
  const isFormatNative = key => !!key && FORMAT_NATIVE.some(re => re.test(key));
  const familyKey = q => [q.topic || q._topic || "", q.hint || q._hint || "", frame(q.question || q.q || ""), frame(q.passage || "")].join("|");
  const cloneKey = q => maskNum(norm(maskNames([q.passage || "", q.question || q.q || "", ...(q.options || []).slice().sort()].join(" ¦ "))));
  const api = { norm, maskNum, maskNames, frame, choiceKey, isFormatNative, familyKey, cloneKey };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.REPETITION_LIB = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
