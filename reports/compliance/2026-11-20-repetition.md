# Compliance review: repetition fixes, `origin/repetition-fixes` @ f1ea5b0 (on distractor-fixes dae2999)

- **Date:** 2026-11-20
- **Reviewer:** satprep-compliance-reviewer. This is not legal advice.
- **Scope:** the diff from the production merge-base to f1ea5b0 (including 4f1b1a7, 3aec34e and dae2999). It covers:
  - `core/variety.js`, `script.js`, `core/runner.js`, `index.html`, `coach.js`, `questions.js`, `build-bank.js`, `build-replacements.js`, `packs/sat/pack.js`, `privacy.html`, `brand.js`;
  - content data: 6,822 SAT Writing items retired and 1,191 distractors replaced.
  - I read these in a temporary worktree.
  - The tester's PASS (`reports/testing/2026-11-20-repetition.md`) was not re-run here.
  - Content quality and provenance belong to satprep-content-reviewer. I checked only my remit.
- **Status:** untracked.

## Verdict: GO WITH CHANGES

**Required at merge:**
- **M1. Merge the two privacy notices together.** This branch and `release-2026-11-20` both edit `privacy.html`. This branch's base lacks 105eeb3's minor-seen and retention wording; the release lacks the variety wording.
  - Whichever ships second must contain **both** edits.
  - Keep `PRIVACY_UPDATED` at the deploy date.
  - Recompute `PRIVACY_PIN` from the merged text.
  - Ship nothing whose notice drops either edit.

## Findings

**Privacy wording.** The practice-progress row adds: "and, in your browser only, which question patterns and answer choices you were shown recently (satprep:variety: no answers, nothing about you; never sent to us)". The purpose adds "keep a set from repeating the same kind of question".
- **Accurate against the code:**
  - `core/variety.js` stores only the last 60 template ids and choice-set keys per section under `satprep:variety`. It records no answers, account or time.
  - It isn't a sync key: it is neither `sat-prep-*` nor `xp.*` (`core/storage-keys.js`), and the server's `progress_key_ok()` would refuse it anyway.
  - It isn't read by `track.js` or sent anywhere.
- **Note V1:**
  - The key isn't cleared on sign-out (`clearProgress()` covers only progress keys) and isn't in the data download.
  - On a shared family device it therefore carries over between a parent, a child and another adult. It holds nothing personal, and the notice makes no claim about sign-out or the download, so it is acceptable.
  - If the owner wants it tidy, clear it with the device progress on sign-out.

**Data minimisation and children.** No new server data, no new external requests, and no tracking. Child mode uses the same device-only key. s.9(3) isn't engaged: this is content rotation, not profiling.

**Trademarks and claims in the changed UI text.**
- New strings:
  - the thin-cell notes ("Few new … questions are left in …, so Auto mixes difficulties instead", "Fewer than … new questions here right now");
  - the pack-quiz note ("You've answered every question in this chapter, so this set repeats questions. More questions are on the way…");
  - new grammar hints and explanations.
- These contain no SAT®, PSAT™ or College Board marks, no score or outcome claims, and no "official" wording.
- "More questions are on the way" is a general promise with no date or number. Acceptable.
- The existing mark uses and disclaimers (`index.html:1022`, `script.js:2912` "Not an official…") are unchanged.

**Content provenance (signs only).**
- The replaced distractors and new templates I sampled are generic grammar items written for ExamStdy: its/it's, except/accept, could have, among/between, as well as, possessives. None of them shows signs of copying from official material.
- Retiring 6,822 name-swapped clones lowers repetition and doesn't raise any compliance issue.
- No referral to satprep-content-reviewer is needed from me.

## External requests

None new.
