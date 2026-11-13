/*
 * Question types (platform plan, section 1, "Question types"): everything
 * about a question that depends on how it is answered, for any exam pack.
 * script.js draws the quiz, the feedback and the answer review; each type
 * draws its own part of them and reads, scores and stores its own answers.
 *
 *   QTYPES.register(name, impl)   adds a type (refuses one missing a method)
 *   QTYPES.get(name)              the type, or null
 *   QTYPES.of(question)           the type of a question: its own qtype when
 *                                 that is registered, else as before qtypes
 *                                 existed (_spr -> numeric, else mcq-single)
 *   QTYPES.ofRecord(record)       the type of an answer record (script.js
 *                                 historyRecord(): spr -> numeric)
 *   QTYPES.letter(i)              "A", "B", ... for choice i
 *   QTYPES.optionKeys(k)          shortcut keys of k choices: letters a.. and
 *                                 digits 1..9 -> choice index
 *   QTYPES.ui(helpers)            the page's display helpers (script.js sets
 *                                 them; see UI below)
 *
 * A type (impl) supplies:
 *   typed, strikeable              typed answer (keys go to the box) / choices can be crossed out
 *   newStruck(q)                   cross-out state of a fresh question
 *   render(el, q, st)              its input into the answer container el
 *   sync(el, q, st, view)          reflect the state (view: { answered, selected });
 *                                  returns whether the answer can be submitted
 *   complete(st)                   a full-test answer is given (selected / typed)
 *   response(st, selected)         the answer to submit, { picked, response }, or null
 *   score(q, resp)                 whether that answer is right
 *   scoreSaved(q, a), save(st),    a full test's stored answer: score it, store it,
 *   restore(st, a, struck),        put it back on screen, and as record fields
 *   fromSaved(a)
 *   key(q)                         the right choice for an answer record (null if typed)
 *   markAnswered(el, q, answer)    the reviewed state of the input
 *   feedback(q, picked, topic)     { lead, notes }: HTML before and after the explanation
 *   yourAnswer(a), rightAnswer(a)  an answer record's answers as text
 *   reviewOptionsHtml(a, omitted, yourAns, rightAns), reviewFilledHtml(a)
 *                                  its part of the answer review
 *   guessFloor(q, rule, adjust)    IRT guessing floor c, as SCORING.guessFloor
 *                                  (core/scoring.js) gives it for this type
 *
 * Classic script, no build step: sets the QTYPES global (and module.exports
 * under Node). Load it after spr.js and core/scoring.js and before script.js.
 */
(function (root) {
  "use strict";

  const METHODS = ["newStruck", "render", "sync", "complete", "response", "score", "scoreSaved", "save", "restore",
    "fromSaved", "key", "markAnswered", "feedback", "yourAnswer", "rightAnswer", "reviewOptionsHtml", "reviewFilledHtml", "guessFloor"];
  const types = {};

  function register(name, impl) {
    const missing = METHODS.filter(m => typeof impl[m] !== "function");
    if (missing.length) throw new Error("qtype " + name + ": missing " + missing.join(", "));
    impl.name = name;
    types[name] = impl;
    return impl;
  }
  function get(name) { return Object.prototype.hasOwnProperty.call(types, name) ? types[name] : null; }
  function of(q) {
    const own = q && q.qtype ? get(q.qtype) : null;
    return own || types[q && q._spr ? "numeric" : "mcq-single"];
  }
  function ofRecord(a) {
    const own = a && a.qtype ? get(a.qtype) : null;
    return own || types[a && a.spr ? "numeric" : "mcq-single"];
  }

  function letter(i) { return String.fromCharCode(65 + i); }
  // Letters for every choice (up to 26), digits for the first nine.
  function optionKeys(k) {
    const keys = {};
    for (let i = 0; i < k && i < 26; i++) keys[letter(i).toLowerCase()] = i;
    for (let i = 0; i < k && i < 9; i++) keys[String(i + 1)] = i;
    return keys;
  }

  // The page's helpers (script.js): mathHtml, escapeHtml, filledTextHtml,
  // BLANK, rationaleText(code, option), guideFor(topic), testMode(), and the
  // handlers select(i), strike(i), input(inputEl).
  const UI = {};
  function ui(helpers) { Object.assign(UI, helpers); return UI; }

  function floor(name, k, rule, adjust) {
    if (root.SCORING) return root.SCORING.guessFloor(name, k, rule, adjust);
    // (core/scoring.js not loaded: the same rule)
    if (typeof rule === "number") return rule;
    if (rule === undefined && name === "numeric") return 0;
    return (adjust === undefined ? 0.88 : adjust) / (k > 1 ? k : 4);
  }

  // ── mcq-single: one right answer among k choices ──
  // Choices are buttons A, B, C… with a cross-out button each (Bluebook's
  // answer eliminator); letter or number keys pick one, Shift+letter crosses out.

  // Why the wrong choices are wrong: only choices whose distractor the build
  // knows how it was made carry a code (see coach.js); the others get no note
  // rather than a guess. The student's own wrong choice comes first.
  function notes(options, why, picked) {
    if (!Array.isArray(why) || !Array.isArray(options)) return [];
    const out = [];
    options.forEach((opt, i) => {
      const text = why[i] ? UI.rationaleText(why[i], opt) : "";
      if (text) out.push({ i, letter: letter(i), text, picked: i === picked });
    });
    return out.sort((a, b) => (b.picked ? 1 : 0) - (a.picked ? 1 : 0) || a.i - b.i);
  }
  function notesHtml(options, why, picked, topic) {
    const list = notes(options, why, picked);
    const guide = UI.guideFor(topic);
    if (!list.length && !guide) return "";
    return `<div class="feedback-why"><div class="why-title">Why the other choices are wrong</div>` +
      (list.length ? `<ul class="why-list">${list.map(n => `<li${n.picked ? ' class="why-picked"' : ""}><b class="why-letter">${n.letter}</b> <span>${UI.mathHtml(n.text)}${n.picked ? ' <span class="why-tag">(your answer)</span>' : ""}</span></li>`).join("")}</ul>` : "") +
      (guide ? `<p class="why-guide">${UI.escapeHtml(guide)}</p>` : "") + `</div>`;
  }

  register("mcq-single", {
    typed: false,
    strikeable: true,
    notes, notesHtml,
    choices(q) { return q && Array.isArray(q.options) ? q.options.length : 0; },
    newStruck(q) { return q.options.map(() => false); },
    render(el, q) {
      el.setAttribute("aria-label", "Answer choices");
      el.innerHTML = "";
      const doc = el.ownerDocument;
      q.options.forEach((opt, i) => {
        const L = letter(i);
        const row = doc.createElement("div");
        row.className = "option-row";
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "option";
        btn.setAttribute("data-idx", i);
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML = `<span class="option-letter" title="Press ${L}${i < 9 ? " or " + (i + 1) : ""}">${L}</span><span class="option-text">${UI.mathHtml(opt)}</span><span class="sr-only struck-note"> (crossed out)</span>`;
        btn.addEventListener("click", () => UI.select(i));
        const strike = doc.createElement("button");
        strike.type = "button";
        strike.className = "strike-btn";
        strike.setAttribute("data-idx", i);
        strike.addEventListener("click", () => UI.strike(i));
        row.append(btn, strike);
        el.appendChild(row);
      });
    },
    sync(el, q, st, view) {
      el.querySelectorAll(".option-row").forEach((row, i) => {
        const btn = row.querySelector(".option");
        const strike = row.querySelector(".strike-btn");
        const L = letter(i);
        const struck = st.struck[i];
        const selected = !view.answered && i === view.selected;
        btn.classList.toggle("selected", selected);
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
        btn.classList.toggle("struck", struck && !btn.classList.contains("correct"));
        strike.hidden = view.answered;
        strike.setAttribute("aria-pressed", struck ? "true" : "false");
        strike.setAttribute("aria-label", struck ? "Undo cross out of choice " + L : "Cross out choice " + L);
        strike.title = (struck ? "Undo cross out" : "Cross out " + L) + " (Shift+" + L + ")";
        strike.innerHTML = struck ? "Undo" : `<span class="strike-letter" aria-hidden="true">${L}</span>`;
      });
      return view.selected !== null;
    },
    complete(st) { return st.selected !== null; },
    // A crossed-out choice can't be submitted.
    response(st, selected) {
      if (selected === null || st.struck[selected]) return null;
      return { picked: selected, response: null };
    },
    score(q, resp) { return resp.picked === q.correct; },
    scoreSaved(q, a) { return a === q.correct; },
    save(st) { return st.selected; },
    restore(st, a, struck) {
      st.selected = Number.isInteger(a) ? a : null;
      if (Array.isArray(struck)) st.struck = struck.map(Boolean).slice(0, st.struck.length);
    },
    fromSaved(a) { return { picked: Number.isInteger(a) ? a : null, response: null }; },
    key(q) { return q.correct; },
    markAnswered(el, q, answer) {
      el.querySelectorAll(".option").forEach((b, i) => {
        b.disabled = true;
        b.classList.remove("selected");
        b.classList.toggle("correct", i === q.correct);
        b.classList.toggle("wrong", i === answer.picked && !answer.isCorrect);
      });
    },
    // A text with a blank is shown completed with the right choice.
    feedback(q, picked, topic) {
      const lead = q.passage && q.passage.includes(UI.BLANK)
        ? `<div class="feedback-filled"><span class="filled-label">Completed text</span> ${UI.filledTextHtml(q.passage, q.options[q.correct])}</div>` : "";
      return { lead, notes: notesHtml(q.options, q._why, picked, topic) };
    },
    yourAnswer(a) { return a.options[a.picked]; },
    rightAnswer(a) { return a.options[a.correct]; },
    reviewOptionsHtml(a) {
      return a.options.map((opt, i) => {
        let cls = "detail-option";
        let tag = "";
        if (i === a.correct) { cls += " correct"; tag = " · correct answer"; }
        if (i === a.picked && !a.isCorrect) { cls += " wrong"; tag = " · your answer"; }
        else if (i === a.picked && a.isCorrect) { tag = " · your answer"; }
        const L = letter(i);
        const note = a.why && a.why[i] ? UI.rationaleText(a.why[i], opt) : "";
        return `<div class="${cls}"><span class="detail-letter">${L}</span><span>${UI.mathHtml(opt)}${tag ? '<span class="detail-tag">' + tag + '</span>' : ''}` +
          `${note ? '<span class="detail-why">' + UI.mathHtml(note) + '</span>' : ''}</span></div>`;
      }).join("");
    },
    reviewFilledHtml(a) {
      return a.passage.includes(UI.BLANK) ? `<div class="detail-filled"><b>Completed text.</b> ${UI.filledTextHtml(a.passage, a.options[a.correct])}</div>` : "";
    },
    guessFloor(q, rule, adjust) { return floor("mcq-single", this.choices(q), rule, adjust); },
  });

  // ── numeric: a typed number (SAT student-produced response) ──
  // A text box instead of choices, with a live preview of exactly what will be
  // submitted. The rules are SAT's (spr.js, the College Board's): fractions or
  // decimals, up to 5 characters (6 for a negative), no mixed numbers or symbols.
  const S = () => root.SPR;

  function displayNumber(t) { return String(t).replace(/^-/, "−"); }
  // A parsed answer as it would print: −7/4 as a stacked fraction, decimals as typed.
  function valueHtml(p) {
    const sign = p.sign < 0 && p.num !== 0 ? "−" : "";
    if (p.kind === "fraction") {
      return `${sign}<span class="frac"><span>${p.num}</span><span class="sr-only"> over </span><span>${p.den}</span></span>`;
    }
    return UI.escapeHtml(sign + S().sanitize(p.text).text.replace(/^-/, ""));
  }
  // "7/4 (or 1.75)", and "4 or −4" when several values are right.
  function answerSummary(answers) {
    return (answers || []).map(a => {
      const forms = S().typedForms(a);
      const list = forms.length ? forms : [a];
      return displayNumber(list[0]) + (list.length > 1 ? " (or " + list.slice(1).map(displayNumber).join(", ") + ")" : "");
    }).join(" or ");
  }
  function previewHtml(text, dropped) {
    const p = S().preview(text);
    let html = `<span class="spr-preview-label">Answer preview:</span> `;
    if (p.empty) html += `<span class="spr-preview-empty">nothing entered yet</span>`;
    else if (p.valid) html += `<span class="spr-preview-value">${valueHtml(p)}</span>`;
    else html += `<span class="spr-preview-bad">${UI.escapeHtml(p.message)}</span>`;
    if (dropped) html += `<span class="spr-note">Only digits, a decimal point, a fraction bar (/) and a minus sign can be entered.</span>`;
    return html;
  }
  function updatePreview(doc, text, dropped) {
    const el = doc.getElementById("sprPreview");
    if (!el) return;
    el.innerHTML = previewHtml(text, dropped);
  }

  register("numeric", {
    typed: true,
    strikeable: false,
    displayNumber, valueHtml, answerSummary, previewHtml, updatePreview,
    choices() { return 0; },
    newStruck() { return []; },
    render(el, q, st) {
      el.setAttribute("aria-label", "Your answer");
      el.innerHTML = `
    <div class="spr">
      <label class="spr-label" for="sprInput">Your answer</label>
      <input id="sprInput" class="spr-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off"
        spellcheck="false" enterkeyhint="${UI.testMode() ? "next" : "done"}" aria-describedby="sprPreview" />
      <div id="sprPreview" class="spr-preview" aria-live="polite"></div>
      <details class="spr-help">
        <summary>How to enter your answer</summary>
        <ul>
          <li>Type a whole number, a decimal or a fraction, such as 12, 3.5 or 7/2. Start a negative answer with a minus sign.</li>
          <li>You can use up to 5 characters, or 6 for a negative answer.</li>
          <li>Fractions don't need to be reduced. If a fraction doesn't fit, enter its decimal instead.</li>
          <li>If a decimal has more digits than fit, round or cut it off, but fill every space: 2/3 is .6666 or .6667, not .67.</li>
          <li>Mixed numbers aren't accepted: enter 3 1/2 as 7/2 or 3.5.</li>
          <li>Leave out symbols such as $, % and commas.</li>
        </ul>
      </details>
    </div>`;
      const doc = el.ownerDocument;
      const input = doc.getElementById("sprInput");
      input.value = st.answer ? st.answer.response : st.response;
      input.addEventListener("input", () => UI.input(input));
      updatePreview(doc, input.value, false);
    },
    // Typing: the box keeps only what can be entered (SPR.clean).
    input(input, st) {
      const cleaned = S().clean(input.value);
      if (cleaned.text !== input.value) {
        input.value = cleaned.text;
        input.setSelectionRange(cleaned.text.length, cleaned.text.length);
      }
      st.response = cleaned.text;
      updatePreview(input.ownerDocument, st.response, cleaned.dropped);
    },
    sync(el, q, st, view) {
      const input = el.ownerDocument.getElementById("sprInput");
      if (input) input.disabled = view.answered;
      return S().preview(st.response).valid;
    },
    complete(st) { return S().preview(st.response).valid; },
    response(st) {
      if (!S().preview(st.response).valid) return null;
      return { picked: null, response: S().sanitize(st.response).text };
    },
    score(q, resp) { return S().check(resp.response, q.answers, q.tolerance); },
    scoreSaved(q, a) { return S().check(String(a), q.answers, q.tolerance); },
    save(st) { return st.response || null; },
    restore(st, a) { st.response = typeof a === "string" ? a : ""; },
    fromSaved(a) { return { picked: null, response: typeof a === "string" ? a : null }; },
    key() { return null; },
    markAnswered(el, q, answer) {
      const input = el.ownerDocument.getElementById("sprInput");
      if (input) { input.disabled = true; input.value = answer.response; }
      const box = el.querySelector(".spr");
      if (box) { box.classList.toggle("correct", answer.isCorrect); box.classList.toggle("wrong", !answer.isCorrect); }
    },
    feedback(q) {
      return {
        lead: `<div class="feedback-answer">${q.answers.length > 1 ? "Correct answers" : "Correct answer"}: <b>${UI.escapeHtml(answerSummary(q.answers))}</b></div>`,
        notes: "",
      };
    },
    yourAnswer(a) { return displayNumber(a.response); },
    rightAnswer(a) { return answerSummary(a.answers); },
    reviewOptionsHtml(a, omitted, yourAns, rightAns) {
      return `<div class="detail-option correct"><span class="detail-letter">✓</span><span>${UI.escapeHtml(rightAns)}<span class="detail-tag"> · correct answer</span></span></div>` +
        (omitted ? "" : `<div class="detail-option${a.isCorrect ? "" : " wrong"}"><span class="detail-letter">✎</span><span>${UI.escapeHtml(yourAns)}<span class="detail-tag"> · your answer</span></span></div>`);
    },
    reviewFilledHtml() { return ""; },
    guessFloor(q, rule, adjust) { return floor("numeric", 0, rule, adjust); },
  });

  const QTYPES = { register, get, of, ofRecord, letter, optionKeys, ui, METHODS };
  root.QTYPES = QTYPES;
  if (typeof module !== "undefined" && module.exports) module.exports = QTYPES;
})(typeof self !== "undefined" ? self : globalThis);
