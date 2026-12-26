# Multi-exam platform: architecture and phased plan

Owner decisions (2026-11-13): one platform with SATPrep as its first exam pack under a new umbrella brand (name pending); exam packs JEE Main, NEET, GRE, UPSC and MPSC Prelims, then JEE Advanced; English first, Hindi next, Marathi with MPSC; platform-first (SATPrep's own launch paused); keep the existing dashboard charts and visual scheme as they are. Work runs from the owner's MacBook.

Defaults taken until the owner says otherwise: SAT content is frozen during Phase 1 (bug fixes only); MPSC content is authored in Phase 3 and launched with Marathi in Phase 5; JEE Main launches at the end of Phase 2 (with JEE Maths), NEET at the end of Phase 3 (with Biology), GRE first (mid Phase 2).

## Principles
- SAT is hardcoded in about 25 places (`script.js`, `irt.js`, `coach.js`, `sync.js`, `report-core.js`, `index.html`, `brand.js`, `sw.js`, the SQL allowlist). The engines underneath (3PL EAP scoring, spaced review, streaks, planner, figures, sync merge rules, consent) are generic.
- Pull SAT's constants out into a declarative **exam pack**. Keep every `sat-prep-*` key, data path and question ID byte-for-byte. New packs sit alongside with namespaced keys and chunked content.
- Keep the no-build architecture: classic IIFE scripts that set globals (as `irt.js`, `coach.js`, `spr.js` do).
- Tests reach into `script.js` globals (`currentQuestions`, `q._section`, `q._id`) and diff `script.js` against git; keep those global names (or alias them) and the question fields `_id`, `_topic`, `_section`, `_difficulty`, `_spr`, `options`, `correct`, `answers`.
- `build-bank.js` (around line 5064) checks `script.js`/`sw.js` contain `const DATA_DIR = "data/v4/"` and rewrites `DATA_VERSION` in `sw.js`; both checks move to the pack manifest.

## 1. Exam-pack model

Layout:
```
core/            loader.js, qtypes/*.js, scoring.js (from irt.js), planner (from coach.js), i18n.js, storage-keys.js, migrate.js
packs/<id>/      pack.json (declarative), pack.js (hooks: scoring maps, numeric rules, legacy migrations), REVIEW.md, i18n/<lang>.json
content/<bank>/  shared item banks: sat-r, sat-w, sat-m, phy, chem, math-in, bio, gre-v, gre-q, gs, csat, mh-gs, ca
```
Packs reference banks; they don't own items (JEE Main and NEET both use `phy` and `chem` with different chapter weights and level bands). Registration: `self.EXAM_PACKS.register(packJson, hooks)`.

pack.json (abridged; every exam fact carries `source` and `verifiedOn`):
```jsonc
{
  "id": "jee-main", "version": "2027.1", "status": "beta|live|hidden",
  "names": {"en": "JEE Main", "hi": "..."},
  "trademark": {"mark": null, "notice": {"en": "...not affiliated with NTA..."}},
  "languages": {"ui": ["en","hi"], "content": ["en","hi"], "bilingualToggle": true},
  "audience": {"typicalAge": [16,19], "minorsExpected": true, "countries": ["IN"]},
  "onboarding": {"stage": {"options": ["class11","class12","dropper"], "levelPrior": {"class11":"easy","class12":"medium","dropper":"medium-hard"}},
                 "examDate": true, "target": {"kind": "percentile|marks|scaled", "min": 0, "max": 100}},
  "syllabus": [{"subject": "phy", "bank": "phy", "name": {},
                "chapters": [{"id": "phy.kinematics", "weight": 0.04, "class": 11,
                              "topics": [{"id": "phy.kinematics.projectile", "icon": "", "tip": {}}]}]}],
  "variants": [{"id": "2027", "default": true}],                    // SAT: psat89, psat, sat
  "paper": {"mode": "cbt|omr", "totalMinutes": 180, "breaks": [],
            "sections": [{"id": "phy-a", "subject": "phy", "count": 20, "qtype": ["mcq-single"], "attemptRule": {"compulsory": 20},
                          "blueprint": {"byChapterWeight": true, "difficultyMix": {"easy": 0.3, "medium": 0.5, "hard": 0.2}}, "marking": "jee-main-mcq"}],
            "adaptivity": {"kind": "none|module|section"},
            "tools": {"calculator": "none|basic|desmos", "referenceSheet": false, "periodicTable": false}},
  "marking": {"jee-main-mcq": {"correct": 4, "wrong": -1, "blank": 0},
              "jadv-multi": {"full": 4, "partial": [[3,3],[2,2],[1,1]], "anyWrong": -2, "blank": 0}},
  "scoring": {"model": "irt-scaled|raw-marks|qualifying|rubric", "scales": [{"id": "total", "min": 0, "max": 300}],
              "bands": {"kind": "percentile", "table": "bands/2026.json", "label": "estimate"}, "qualifying": null},
  "practice": {"setLengths": [5,10,20], "defaultLength": 10, "difficulties": ["auto","mixed","easy","medium","hard"], "qtypeShare": {"numeric": 0.2}},
  "levels": {"ladder": ["easy","medium","medium-hard","hard"], "default": "medium"},
  "irt": {"bByDifficulty": {}, "aByQtype": {}, "cByQtype": {"mcq-single": "auto"}, "thetaSpan": 2.2, "practiceReach": 1.0},
  "dashboard": {"series": [{"key": "phy", "color": "s1"}, {"key": "chem", "color": "s2"}, {"key": "math", "color": "s3"}],
                "chartScale": {"min": 0, "max": 100, "unit": "marks"}, "thresholds": [], "estimateCard": {"total": "sum", "showBand": true}},
  "keys": {"prefix": "xp.jee-main."}                                 // SAT: legacy "sat-prep-"
}
```

Chapter weights (compliance N1, 2026-12-09): a chapter with a `weight` is shown as "about N% (official)" unless it has `"estimated": true` or a past-paper count `method` (`...-pyq-count-<from>-<to>`). An official weight must name its source: `"weightSource": "<source id>"`, an entry of the pack's `sources` / `facts.sources` that has an https `url` and `"byConductingBody": true` (set that flag only on documents the conducting body itself publishes). Today: msse-4 and msse-7 (`msce-syllabus-2025-11`, MSCE's भारांश) and GRE `gre-v.rc` (`ets-verbal`). Both fields are notes for the validator: published pack.js leaves them out. `node tools/build-packs.js --check` fails on an uncited official weight, and prints a `warn` line (exit code unchanged) when a live (unpaused) pack's `facts.verifiedOn` is over 180 days old or missing (N2: re-verify yearly). tests/pack-facts-test.js covers both.

Question types (registry in `core/qtypes.js` (E1.4, 6d06eb5); each supplies render, response, score, IRT guessing floor, review HTML):

| qtype | Used by | Notes |
|---|---|---|
| `mcq-single` (k options) | all | generalises `renderChoices`; `OPTION_KEYS` must not assume 4 (GRE has 5) |
| `mcq-multi` | JEE Advanced, GRE | partial marking from the scheme |
| `numeric` | SAT SPR, JEE, GRE | `spr.js` becomes the SAT policy; others `{integer, decimals, range, fractionBoxes}` |
| `assertion-reason`, `statement-count`, `match-list` | NEET, UPSC, JEE | `mcq-single` with a structured stem |
| `matrix-match` | JEE Advanced | grid with partial marking |
| `multi-blank`, `select-two`, `quant-comparison` | GRE | |
| `set` | all | parent stimulus with child items; generalises `passage` |
| `written` | UPSC Mains, GRE AWA | word limit, rubric |

Question schema (authoring form; shipped chunks stay an interned compact "format 4"):
```jsonc
{ "id": "phy:a7k2m9q4xz", "bank": "phy", "rev": 3, "origin": "generated|authored|ai-drafted",
  "generator": {"name": "kin-projectile", "seed": 1234, "template": "v2"},
  "qtype": "mcq-single", "set": null,
  "syllabus": {"topic": "phy.kinematics.projectile", "alsoIn": []},
  "packs": {"jee-main": {"level": "medium"}, "neet": {"level": "hard"}},
  "content": {"en": {"stem": "", "options": [], "explanation": "", "hint": "", "why": []}, "hi": {"tr": {"status": "reviewed"}}},
  "key": {"correct": [1]},
  "math": "katex", "fig": null,
  "difficulty": {"label": "medium", "toughness": 3, "irt": {"a": null, "b": null, "c": null, "source": "prior|calibrated", "n": 0}},
  "provenance": {"sources": [{"kind": "ncert", "ref": ""}], "pyq": null, "asOf": null, "validUntil": null},
  "review": {"status": "draft|auto-checked|solved-agree|reviewed|approved|flagged|rejected|retired", "log": []},
  "renamedFrom": [], "retired": null }
```
IDs: SAT keeps `[rwm]` + 10 hex (`STABLE_ID_RE` unchanged). New banks use `<bank>:<10 chars>`. Generated items keep content-hash IDs over the English canonical text (translations never change an ID). Authored items get an ID minted at creation; fixes bump `rev`, and a key/options change records `resetProgress: true` so clients drop that item's review state.

## 2. Generalising SAT-specific code

| Where | Hardcoded | Becomes |
|---|---|---|
| `script.js` `SECTION_LABELS`, `TOPIC_NAMES/ICONS/TIPS/DIFFICULTY`, `SECTION_TOPICS`, `TOPIC_SECTION`, `RW_DOMAINS`, `MATH_DOMAINS`, `TOPIC_DOMAIN`, `orderByDomain`, `domainRank`, `typeRank` | 35 topics, 3 sections, 8 domains | built from `pack.syllabus`; SAT's pack reproduces the same objects; keep global names as views |
| `SECTIONS`, `DATA_FORMAT`, `DATA_RELEASE`, `DATA_DIR`, `ID_SECTION`, `sectionOfId`, `loadSection`, `expandSection`, `ensureSections`, `sectionData` | 3 files | `core/loader.js` `ensureChunks(ids)` from the manifest; SAT manifest = the 3 `data/v4` files |
| `SCHEMA_KEY/VERSION`, `ensureMigrated`, `migrateMistakeIds`, `renameSeenIds`, `renameTestIds`, `LEGACY_ID_RE` | one schema, one `renames.json` | SAT schema 6 logic into `packs/sat/pack.js`; new banks get per-bank `idEpoch` and delta rename files; applied epochs in `xp.pf.schema` |
| `QUESTIONS_PER_SET`, `SET_LENGTHS`, `DIFFICULTIES`, `SPR_SHARE`, `pickPracticeSet`, `pickByLevel`, `practicePool`, `sectionsFor` | SAT practice rules | `pack.practice`, `pack.levels` |
| `isSpr`, `renderChoices`, `renderSprEntry`, `onSprInput`, `handleSubmit`, `syncOptions`, `selectOption`, `toggleStrike`, `OPTION_KEYS`, `showAnswered`, `choiceNotes*`, `historyRecord`, `reviewItemHtml`, `mathHtml` | 4-option MCQ / SPR | qtype registry; add KaTeX + mhchem (self-hosted in `vendor/`), a chemical-structure renderer, an `img` figure type |
| `TESTS`, `DEFAULT_TEST`, `testInfo`, `currentTest`, `sectionScore`, `markedName`, `GRADE_TEST`, `isValidTarget`, `convertTarget`, `retargetForm`, `syncTestFields`, `syncGradeNote` | College Board scales | `pack.variants`, `pack.scoring.scales`, `pack.onboarding` |
| `loadScores`, `recordDailyScores`, `setResponses`, `migrateHistory` | rw/math buckets | per-pack score key, series from `pack.dashboard.series`; `migrateHistory` stays SAT-only |
| `renderProgressChart` | rw/math series, `chart-rw/chart-math`, static legend in `index.html`, `en-US` dates | **same SVG geometry and look**; series and scale from the pack; CSS `--chart-s1..s4` with `s1 = --chart-rw`, `s2 = --chart-math`; generated legend; optional dashed thresholds; locale dates |
| `renderPsatScores` | SAT two-section total | `renderEstimateCard(pack)`: sum, marks with percentile band, GS + CSAT pass chip; keep SAT DOM IDs |
| `TEST_MODULES`, `BREAK_MS`, `TIER_MIX`, `buildModule`, `drawQuestion`, `moduleNeeds`, `submitModule`, `finishFullTest`, `showTestReport`, `loadFullTest`, `loadTestHistory` (drops entries without `sections.rw`/`math`), `isIrtScored`, `testSectionScaled`, `moduleResponses` | SAT 4-module MST | `pack.paper`-driven runner: `dynamic` builder (SAT) and `form` builder (pre-assembled forms); per-pack test-history keys; OMR mode |
| `LEVEL_SECTIONS`, `skillLevels`, `recordLevelSets`, `renderSkillLevel`, `levelEstimate`, `planState` (`targetScore / 2`), `planSig`; `coach.js` `LEVELS`, `GRADES`, `GRADE_LEVEL`, `gradeLevel`, `levelState`, `buildPlan`, `testInterval` | grades 8–12, two sections | level per pack per series; prior from `onboarding.stage.levelPrior`; gaps per series against target × series weight |
| `coach.js` ~520 hint/rationale codes | SAT dictionary | `packs/sat/coach-codes.js`; authored items carry inline localised hints |
| `irt.js` `CONFIG`, `SCALES`, `itemParams`, `route`, `domainCounts` | digital SAT | `core/scoring.js` keeps `prob`, `eap`, `estimate`, `practiceEstimate`, `scaleFraction`; SAT `CONFIG` moves verbatim to `packs/sat/scoring.js` (done in E1.5, 241c042); `IRT` stays a global facade |
| raw-marks scoring (new) | — | θ → expected marks via the paper's test characteristic curve under the marking scheme, with an attempt policy; marks → percentile band from a yearly table, labelled "estimate" |
| `index.html` section cards, `onboardGrade`, `settingsTest`, `psatBlock`, chart legend, Desmos/`refBtn` | static SAT DOM | rendered from the pack; pack switcher in the header; "My exams" in settings; tools per pack |
| `brand.js` `MARKS`, `markTest`, `testsLine`, `trademarkNotice` | College Board only | umbrella brand plus `packs[*].trademark` |
| `sw.js` `DATA_DIR`, `DATA_VERSION`, `SHELL_FILES` | one data cache | manifest-driven caches keyed by chunk hash; per-chapter offline download |
| `sync.js` `PREFIX`, `STRATEGY`, `LOCAL_ONLY`, `ID_KEYS`, `SCHEMA_MIN`, `buildDigest`; `backend.js` `PROGRESS_KEYS`; SQL `progress_key_ok`, `progress_limit` (64) | 17 fixed keys | pattern allowlist (section 4); digest and `report-core.js` per pack |
| `account.js` grade 1–12, `saveSignupGrade`, `applyGrade` | SAT grade | sign-up asks for exam(s), then pack onboarding; grade stays for SAT |
| `build-bank.js` `DATA_RELEASE`, `DATA_DIR`, `sw.js` stamping | single bank | `tools/build-content.js` compiles banks to chunks + `manifest.json`; SAT output byte-identical (checksum gate) |
| UI strings, `plural()` | English | `core/i18n.js`: `t(key, vars)`, `Intl.PluralRules`, `Intl.NumberFormat("en-IN")`, `Intl.DateTimeFormat`, Devanagari fonts |

## 3. Data and content architecture
- Authoring source of truth: git, JSONL sharded by chapter (`content/<bank>/<chapter>.jsonl`). Generated items aren't stored (seeds, templates, renames are). Authored items live in a separate private content repo once volume grows.
- `tools/build-content.js` validates (schema, keys solved, KaTeX parses, figures), interns, and writes content-addressed chunks `content-dist/<bank>/<chapter>.<hash>.<lang>.json` (50–300 KB gzip) plus `packs/<id>.manifest.<hash>.json` with counts per topic × difficulty × qtype. Translation chunks hold only localised strings keyed by ID (bilingual toggle).
- Full tests use pre-assembled forms (`forms/<pack>/<formId>.json`); weekly shared mocks give real percentiles. SAT keeps its dynamic `buildModule`.
- Serving: free chunks on static hosting; premium chunks, forms and current-affairs archives in Supabase Storage with signed URLs against entitlement, cached by the service worker. Postgres holds a published index (`content.items_pub`), not full text.
- Calibration: append-only `item_responses` (consent- and age-gated, pseudonymous), nightly fit of a/b and item-health flags. New processing purpose: privacy notice update and consent notice version bump.
- Only `approved` items ship to paid packs. "Report a problem" on every item feeds `content_reports`.
- SAT's `data/v4` and `renames.json` stay as they are.

## 4. Accounts and progress
- SAT keeps all 17 `sat-prep-*` keys. Generic ones (`settings`, `layout`, `daily`, `goal`, `stats`, `activity`, `badges`, `study-time`) become platform-wide under their current names (streaks count every exam; zero migration). `stats.topics` takes namespaced topic IDs.
- New keys: pack-scoped `xp.<pack>.(profile|scores|tests|fulltest|level|plan|practice)`; bank-scoped `xp.<bank>.(seen|mistakes)` (a JEE+NEET student never re-sees a physics item); platform `xp.pf.(enrol|schema|locale)`.
- SQL migration `20270xxx_platform.sql`: `progress_key_ok` = old list OR `^xp\.[a-z0-9-]{2,20}\.(profile|scores|tests|fulltest|level|plan|practice|seen|mistakes|enrol|schema|locale)$` with the scope in `packs`/`banks`; `progress_limit` 64 → ~200; same rule in `backend.js` and `sync.js` (unit test asserts all three agree).
- New tables: `packs`, `enrolments` (RLS own rows; RPC validates the pack), `entitlements` (service role), `content_reports`, `item_responses`, later `written_answers`/`evaluations`. `profiles` gains `locale`, `active_pack`.
- India consent: `consent.js` already has `IN: 18`. Add a `verified_adult` method for IN (DPDP Rule 10; DigiLocker) with `email_plus` as interim subject to legal view; SQL `consent_method_for('IN')`; IN consent templates. DPDP s.9(3): no tracking, behavioural monitoring or targeted ads for under-18s; get a view on whether adaptive practice counts. Supabase Mumbai region.

## 5. Phases (gates: tester, compliance, content reviewer)

**Phase 1: platform core, SAT on the pack model, zero behaviour change (5–7 weeks)**
- E1.1 Golden master: seeded runs recording question picks, scores, plan, chart SVG and localStorage after scripted sessions; pixel baselines; data checksums.
- E1.2 `packs/sat/pack.json` and `pack.js`; `script.js` constants become views.
- E1.3 `core/loader.js` + manifest; SAT manifest wraps the 3 files; build checks move to the manifest.
- E1.4 qtype registry with `mcq-single` and `numeric`; SAT render identical.
- E1.5 `irt.js` → `core/scoring.js` + SAT config facade.
- E1.6 Pack-driven dashboard (chart series, estimate card, level and plan).
- E1.7 Storage-key layer, sync pattern allowlist, SQL migration (packs, enrolments, entitlements), mock parity.
- E1.8 i18n framework and English string extraction; umbrella brand in `brand.js`; pack switcher behind a flag.
- Gate: every existing suite passes; golden master identical; pixel diff zero at the standard widths; data checksums unchanged; compliance on brand, trademarks, privacy key list and the new SQL.

**Phase 2: content platform, Physics + Chemistry, JEE Maths, GRE (12–16 weeks; GRE ~week 10, JEE Main at the end)**
- E2.1 Content toolchain (validator, `build-content.js`, KaTeX/mhchem, chem/circuit/img figures, review pipeline, content-status dashboard, Report a problem).
- E2.2 qtypes (`mcq-multi`, `multi-blank`, `select-two`, `quant-comparison`, `set`, numeric variants), GRE calculator, form builder/runner, section adaptivity, OMR mode.
- E2.3 Raw-marks scoring, percentile bands, marking schemes, qualifying rules.
- E2.4 Content: `phy` + `chem` ~9k, `math-in` ~6k (~65% generated), GRE Quant ~3k, Verbal ~2.5k, AWA prompts.
- E2.5 Packs `jee-main` and `gre`; enrolment onboarding; ETS notice.
- E2.6 Payments per pack (INR, Razorpay vs Stripe India, UPI Autopay).

**Phase 3: NEET Biology, UPSC Prelims, MPSC content, current-affairs pipeline (14–18 weeks)**
- `bio` ~7.6k authored (NEET launch); `gs` ~8k; `csat` ~3k; UPSC Prelims pack (English).
- CA pipeline: primary sources only (PIB, PRS, RBI, Gazette, SC judgments, ministry releases; news only as leads); daily summaries + 5–10 MCQs; fact-checker requires a quoted primary source per claim; `asOf`/`validUntil` with re-verification; monthly compilations.
- MPSC `mh-gs` authored in English and Marathi; launch in Phase 5.

**Phase 4: JEE Advanced (8–12 weeks)**: `matrix-match`, partial-marking `mcq-multi`, paragraph sets, yearly pattern variants, ~5k toughness 4–5 items double-solved with CAS and units checks.

**Phase 5: Hindi, then Marathi (6–10 weeks, can start mid Phase 3)**: UI catalogues, Hindi item translations with CSTT glossaries and back-translation review, Marathi with MPSC, Devanagari rendering tests.

**Phase 6: Mains written answers with AI evaluation (10–14 weeks)**: typed or photo answers, per-question rubric, Claude API evaluation with structured output, calibration against human evaluators (±1 of 10 on 80%), reused for GRE AWA.

## 6. Content strategy

| Pack | Generators | Authored / AI-drafted and reviewed |
|---|---|---|
| Physics | parametric numericals (~45%), units-checked solvers | conceptual, graph, diagram, multi-concept |
| Chemistry | physical numericals (~30%) | organic, named reactions, inorganic NCERT facts (~70%) |
| JEE Maths | ~65% with CAS key verification | multi-concept |
| NEET Biology | genetics probability (~5%) | NCERT line-anchored; `provenance.sources` mandatory |
| GRE | Quant/QC/DI (~80%) | TC, SE, RC written from scratch; never ETS material |
| UPSC/MPSC GS | none | every fact cites a primary or government source |
| CSAT | quant/reasoning (~60%) | RC passages |
| CA | none | daily pipeline with mandatory fact-check |
| JEE Advanced | some numerical templates | most items, expert-grade |

Pipeline per pack: author → blind item-solver (never sees the key) → pack reviewer → content-reviewer sample audit → human spot check of 2% plus all flags. Per-pack `REVIEW.md`, per-bank `STYLE.md` and glossary.

Risks: factual accuracy (Biology, GS, CA) is the largest; stale facts (`validUntil`); past-paper licensing (ship "pyq-inspired" metadata only until counsel signs off); ETS: "GRE®" with "GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS."; JEE/NEET/UPSC/MPSC never implying affiliation, no emblems; CCPA 2024 coaching-ad guidelines and ASCI (no rank guarantees; percentiles are estimates).

## 7. Agent team changes
- Rename `satprep-*` agents to the brand prefix once the name is fixed (`xp-` until then).
- New: `core-developer` / `pack-developer` (disjoint files), `content-author-stem`, `content-author-bio`, `content-author-humanities`, `item-solver`, `pack-content-reviewer`, `exam-pattern-analyst`, `current-affairs-editor`, `fact-checker`, `translator-hi`, `translator-mr`, `translation-reviewer`, `psychometrician`, later `answer-evaluator-calibrator`.
- Extend `compliance-reviewer` with DPDP and Rules, CCPA coaching guidelines, ASCI, Emblem Act, ETS marks. Pause growth-writer and campaign-manager.
- Backlog becomes an index of lanes (one dev lane, several content lanes writing only `content/<bank>/` and `reports/content/`), with epics in `ops/epics/`.

## 8. Open questions for the owner
1. Budget for human subject experts (a part-time NEET Biology teacher, a UPSC-qualified editor)?
2. DPDP: verified-adult consent at launch or after the Rule 10 phase-in; whether adaptive practice is "behavioural monitoring"; SMS/WhatsApp consent channel (TRAI DLT); MoE coaching guidelines for under-16s.
3. Past papers: legal opinion on reproducing them.
4. Umbrella brand name and domain (needed before Phase 1 ends).
5. Payments in India: Razorpay vs Stripe, UPI Autopay, INR prices, per-pack vs all-access, free-tier scope.
6. Agent capacity and cost: ~45k authored items in year 1 needs a token budget; who approves spend?
7. Infrastructure: cloud scheduling for the daily current-affairs job; Supabase Mumbai.
8. Premium content behind signed URLs weakens anonymous offline use; accepted?
