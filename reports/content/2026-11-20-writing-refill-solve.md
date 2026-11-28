# SAT Writing refill: blind solve (2026-11-20)

Branch `origin/writing-refill` at 00b70a4 (worktree, read only). 797 items from `reports/content/2026-11-20-writing-refill-ids.json`, solved from a keyless copy (keys and explanations stripped, options shuffled with a recorded permutation). There are no hint fields in format 3, so the hint-plus-options test does not apply.

## Counts

- Key match: **797/797** (0 disagreements, 0 wrong keys).
- agree: 505
- ambiguous: 6
- style: 198
- level-mismatch: 88

| cell | n | agree | ambiguous | style (cue) | level-mismatch |
|---|---|---|---|---|---|
| grammar/hard | 101 | 7 | 5 | 57 | 32 |
| grammar/medium | 171 | 49 | 0 | 122 | 0 |
| punctuation/hard | 90 | 71 | 0 | 19 | 0 |
| structure/hard | 94 | 79 | 1 | 0 | 14 |
| style/hard | 23 | 0 | 0 | 0 | 23 |
| style/medium | 259 | 259 | 0 | 0 | 0 |
| word-choice/hard | 41 | 22 | 0 | 0 | 19 |
| word-choice/medium | 18 | 18 | 0 | 0 | 0 |

## Ambiguous (two defensible answers)

- `w3bc08c9fb8` (sv-hard, critical). Key "was". "is" is also singular and standard ("What surprised the researchers most is the speed..."); past "adapted" does not rule out present-tense framing
- `w6e180dd26b` (sv-hard, major). Key "were". "are" is also plural; "Among the factors that the committee weighed ... are the cost of land and the distance" is standard (present description of a past deliberation)
- `w131309263f` (sv-hard, major). Key "has lost". "will lose" is also singular and grammatical; nothing in the sentence rules out a prediction (the explanation cites "a change that holds now", which the text does not state); cue: number odd-one-out: key is the only option of its grammatical number (holds in 110/121 SV items)
- `we522cc9aa3` (sv-hard, major). Key "has found". "will find" is also number-neutral and grammatical; the explanation relies on "the find has just been reported", which is not in the text; cue: number odd-one-out: key is the only option of its grammatical number (holds in 110/121 SV items)
- `w13a2da1bd6` (sv-hard, critical). Key "was". "is" is also singular and standard ("What the two surveys measured is not attitudes but behavior")
- `w4fc0f32be1` (modifier-hard, critical). Key "the historian describes daily life in the mill towns.". "Drawing on interviews..., the book describes" is standard: a book can draw on interviews, so B (the book describes) is also correct

The SV explanations for the five SV items rule out the second option with tense context that the sentence does not give.

## Answer cues (no-solve)

- **Pronoun spelling family, 71/71 (pron-agree and pron-agree-hard).** When the key is "its", the options are its, it's, their, they're. When the key is "their", they are their, they're, there, its. So two options starting "it" means the key is "its", and one means "their". You can answer every item without finding the antecedent.
- **SV number odd-one-out, 110/121 (sv-intervening 41/46, sv-inverted-collective 39/41, sv-hard 30/34; 108 of these are filed, the other 2 are already ambiguous).** The key is the only option in the correct grammatical number, and the other three share a number. Picking the odd one out gets the item without finding the subject.
- **No-punctuation key shortest, 19/23 (no-punct-hard).** The exceptions are the four list items (eggs, / hats, / wider sidewalks, / residents, schools).
- **Length by cell (key shortest, ties included):** grammar/medium 39%, grammar/hard 34%, structure/hard 52% (finite 64%, modifier 59%, parallel 60%), punctuation/hard 37%, style/medium 34%, register 48%. Edit-distance medoid = key: modifier-hard 66%, parallel-hard 60%, finite-hard 59%, concise-needed 58%. These are filed as one batch line to the generator, not per item.
- `wd2b09eec2e` (key "not native"): the three distractors (endemic, indigenous, unique) are near-synonyms, so the key is the odd one out.
- Redundancy and concision groups: by design the three distractors paraphrase the context, or are vague, and the key is the semantic odd one out. That is why the "hard" versions are not hard.

## Level (hard labels)

- **tense-hard:** 32/38 are SAT medium, turning on one explicit time marker ("next month", "since 2015", "by the time") or a textbook third conditional. Hard enough to keep: `w4caef5fa34`, `waeade89c35`, `w93dcbd8bfd`, `wb01e7f8f78`, `wf9293bc54e`, `w8017d947ee` (says/rewrote, published/described, scheduled present in a relative clause, "still" after a past clause, were-to conditional, as-soon-as present).
- **finite-hard:** 14/22 are easy-medium, because only one option is a finite verb in a plain sentence. Kept as hard: the reduced-relative or appositive frames (had killed, a woman who grew up, approved, held, discovered, opened, who filled, having waited).
- **precise-hard:** 19/41 use common words whose meaning is spelled out after the colon (succinct, lukewarm, tact, tentative, conditional, selective, faithful, formality, unreliable, abruptly, mixed, ambiguous, in harmony, modest, fragmentary, unrealistic, not native, diverge, specialized). The rest (transient, circumspect, qualify, vindicated, prescient, unfalsifiable, suggestive, meteoric and others) are fair hard items.
- **concise-needed-hard (8) and redundant-context-hard (15):** these have the same format as the medium groups, so they are medium at most.
- **pron-agree-hard (29):** this is the same skill as medium, plus the family cue. It is filed as style with a level note.
- **register (64, style/medium):** the key is the one formal option among slang, which is below medium. Filed as one batch line.

## Facts checked

The named facts check out: Etna in Sicily, glass frogs in Central/South America, Marie Curie's Nobel Prizes in physics and chemistry, Joan Robinson at Cambridge, Halley's next return in 2061, the Treasury at Petra being about 40 m, the Lascaux discovery in 1940, the moa, the spider silk claim, and the bone flutes from a German cave. The rest is generic or fictional context. I found no factual errors.

## Minor notes (agree)

- `w11c9a69d41` (company's): "companies'" is arguable, but "after the merger" points to one company.
- `w830f44072f` (receives): "Everyone who attended ... receives" mixes past and present. The key is right, but "received" would read better.

## Non-agree IDs

**ambiguous / modifier-hard (1):** `w4fc0f32be1`

**ambiguous / sv-hard (5):** `w3bc08c9fb8`, `w6e180dd26b`, `w131309263f`, `we522cc9aa3`, `w13a2da1bd6`

**level-mismatch / concise-needed-hard (8):** `w46d1df483b`, `w18ed0c156e`, `w2c24c2585a`, `wd0b2be1baf`, `w94b06af120`, `wf20f112792`, `w1c4282da6e`, `w55ad55d3ad`

**level-mismatch / finite-hard (14):** `wf993657500`, `w48f76e48e2`, `w1654ee80e9`, `w8c4bb37d64`, `wf23911ddc4`, `wba1d1089f2`, `wf9f35e59cf`, `w8aa5ec6562`, `wad4ddfd2ca`, `w24e53c166f`, `w0d8f2a6f7e`, `w9540420220`, `w507e915ac4`, `w1532b47059`

**level-mismatch / precise-hard (19):** `w385dbbf295`, `wc35670967b`, `wce80560f43`, `wf53361a8a5`, `w5cbfe4575d`, `w81a830508c`, `wf3f73dcc5b`, `wb76b004c77`, `w700bd3bbb1`, `w4397b408d3`, `w32b50ac6d6`, `w276a90a760`, `w85f25b8bbc`, `wa9ff0f2c5b`, `w8014a75083`, `wa1176e4850`, `w8f30007b16`, `wf440603ca4`, `wd2b09eec2e`

**level-mismatch / redundant-context-hard (15):** `w094aea2e9f`, `wff1bd86e8f`, `w2897f3093a`, `w108a00301b`, `w0aa5ce7e8f`, `w0a32421c82`, `w849fb3e2fc`, `w3c55457f95`, `w85d94b20bc`, `wa855f6a9e4`, `we3a3e04e98`, `wa88c34e1c9`, `wf452756e14`, `w3ae71fa464`, `w7c670e21fe`

**level-mismatch / tense-hard (32):** `w144f10f794`, `waad3593a64`, `w8804094b0a`, `weccbe56a7e`, `wde0c74eb09`, `wbda5bd89ab`, `w3c1b3fbe58`, `wf3e024187e`, `w2caae8bfe3`, `w855a57fff0`, `w504a6ab3d8`, `w774ea50950`, `wb93bec4ba3`, `wd9f492eb9c`, `w2ad0dee29b`, `w485b4645f3`, `w7eec1bdaeb`, `w959705940e`, `w206f579469`, `wbd9dc24af6`, `wc5927e40ba`, `w2b97418391`, `wb2d83efa8a`, `wed598c8009`, `w6504dacf48`, `wcec2b66c6e`, `w3cd63a36e4`, `w1f98923823`, `w995a1569d5`, `wf74d2b05d9`, `wbbd98e46f3`, `wcda4b4a66b`

**style / no-punct-hard (19):** `wf17319c985`, `w6be49dbce5`, `w29b0eb14a3`, `w2de49fc019`, `waad52dbfb7`, `w2f6b821b6a`, `wecbd379c84`, `w335fd6cfa8`, `w9fa6f5ccad`, `w21c57276a5`, `w61417a6155`, `wc060e7fec8`, `w76518ed3c5`, `wa866a0f503`, `we17d71dfa9`, `w257c53815d`, `w2176bd88df`, `w75aaed5a32`, `wc7356e9e1a`

**style / pron-agree (42):** `wf1d186d57a`, `w4b157238b5`, `wc43d9ec4cd`, `wd22749fbcb`, `w5f4cfb4fff`, `w377bfec9fa`, `w313eb6cd94`, `w1303c55056`, `w3f71d80bb6`, `w56203a2b1a`, `w7a4d3b35a5`, `w09a2e16780`, `wc3153bde27`, `we7d0b49045`, `w4c75f05ff5`, `w3af9016547`, `w77b1164a10`, `w9734c1e9fe`, `w79231560bc`, `w0049d80903`, `wc1d7d92734`, `wf3ffd1f2b7`, `w9e802d6777`, `w5bd43e61a1`, `w66ae00f249`, `w7e3bb77b9a`, `wa4fcca88ed`, `wb8c34fb189`, `wc1e28da1a6`, `w627f6fac90`, `w7676e56e79`, `wc7b9c30040`, `w35f75139da`, `w10f178af98`, `wf670b6f71f`, `wd693ddf48e`, `wcbef76f903`, `w15be746f9d`, `wde629515e1`, `w0cb9b51206`, `w01e54267f1`, `wefe1058d9e`

**style / pron-agree-hard (29):** `wabddac0e8d`, `w22165969fe`, `w02239f93b5`, `wf0bef36f0e`, `we6f77b9464`, `wed0463b32f`, `wa09e683bb1`, `wde1f03651c`, `w210fc8c77c`, `wad1d96a824`, `w90040ca2f8`, `we69fb183ef`, `w238507bbb3`, `w4c2132046a`, `we94af47bca`, `w3831b3c531`, `w045b2b7236`, `w3d55812e65`, `w3794a9cb68`, `wf935f44e57`, `wa0a86007d2`, `wd080121fac`, `wbb8fc51962`, `wb88d6a8821`, `wed84d5724e`, `w14d13ddea2`, `w761e4c1fb0`, `wdf8dc1d664`, `w84f66a638d`

**style / sv-hard (28):** `w316cb21f45`, `wf072a44156`, `wa1660d8fda`, `w1bf2302d97`, `w82b9a4bc3d`, `w3e9f3bc3b0`, `w957c526543`, `w521a86abe5`, `w7740b07ec5`, `w6cbbbacf73`, `wb7217b772f`, `weea7c820cd`, `wfb83cbe63f`, `wf8c6f08429`, `w277aa3fe54`, `wc5c16e4225`, `w5ca734059b`, `w297dd27775`, `w302908595b`, `w020b7a1270`, `wd72be57f8a`, `wa6949eecfc`, `wbc34c67b8b`, `w0428b16ce1`, `w780882c9f6`, `wd81205a969`, `wd87a5ab4c7`, `w825e07863c`

**style / sv-intervening (41):** `w5711889237`, `w11ced50bc5`, `w2f0763794b`, `wee5a58127c`, `wb4fe6f9aa7`, `wa20269ad0f`, `w7030139e9a`, `w07406b588d`, `w9a6eeb8b6c`, `wfbdf220e53`, `wf377e07570`, `we71fc158ca`, `w16fb031ecd`, `w77da8d6ee7`, `w2540c40904`, `w908d5862fd`, `w9a1f6f4534`, `w764d435fcd`, `w5c8e889bb4`, `w2f0923fee1`, `wa1143de414`, `wd477971057`, `w15f10b7f70`, `w80fa35c66b`, `w631bf7cf16`, `w77d5676281`, `w065ddd14df`, `wffa9b7afcb`, `wb4130b2db6`, `w9d1857d955`, `wbeaa35a3bc`, `wd9e0f0a9c5`, `wb1bb5d59fb`, `w3345c36488`, `wa7156dee3c`, `w2fcf4f4193`, `w9a1adb655f`, `w0273da6872`, `w71fb67f7f2`, `wc3dc1fcc7f`, `w842b5d674a`

**style / sv-inverted-collective (39):** `w567be9d07f`, `w069c638093`, `we3f20315a7`, `w03ec34ce93`, `wd50c752af8`, `w9c97cc577a`, `w1754fecfb1`, `wd2165a49a3`, `wfb440f0a4e`, `w830f44072f`, `w9452ef6c4b`, `w63c7986ec2`, `w66b11a5f7a`, `wece4d59047`, `w3b29b0cdb6`, `w6e5420c18f`, `wb87b0fa453`, `wbfdf0fc52f`, `wb51ef1b8a6`, `w5ec3765fe4`, `w9da982e1a0`, `w77a7ba74b2`, `w79c8869f0b`, `wcb59ee30ea`, `we6573a2a1c`, `wacdf00b4c1`, `w1cb4dbd558`, `wa103186a05`, `w1ab09a612e`, `w52e1fa4b80`, `w4111b17ce4`, `wce6af8ca83`, `wba3283f020`, `w1eb8e4d515`, `wcb89ddc43c`, `w6c11aa1510`, `w4746224ab1`, `wcb69be6942`, `w6fe12e896f`

## Files
- Per-item: `reports/content/2026-11-20-writing-refill-solve.jsonl` (id, blind #, cell, rule, template f, mine, key, verdict, reason, cue flags)
- Feedback: `reports/content/feedback/sat-writing-refill-2026-11-20.jsonl` (292 item lines + 3 batch lines)
- Earlier `to: "solver"` lines in csat/gre-q feedback were applied (shuffle, consensus/medoid, odd-one-out checks) and marked fixed.
