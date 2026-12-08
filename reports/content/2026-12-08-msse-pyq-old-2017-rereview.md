# MSCE February 2017 old-format papers: re-review after fix round 2

**Verdict: FAIL, on PSS Paper 2 only, for one item. PUP P1, PUP P2 and PSS P1 PASS.**

- **May be promoted now: 377 of the 378 live items.** The full ID list is in the appendix, and `held: false` in the round-1 and round-2 scorecards together.
- **Held: 1.** msse-intel:g4j6g3856m (PSS P2 Q49, medium t1). Its round-2 hint is a giveaway. That hint was my own round-1 wording, so the author is not at fault. The fix is in section 2.
- **Practice would serve 269** of the 377. The other 108 are 12 key_disputed and 96 t1 items, all kept out of practice.
- **Promotion and flagged items.** The coordinator promotes and the owner approves. Eight disputed items have review.status `flagged`, so the coordinator decides how they move.

**Run details**

- **Date:** 2026-12-08. **Reviewer:** xp-quality-reviewer, running unattended on Dhruv's PC.
- **Branch:** `msse-pyq-old-2017-review2` at 6428cc1f (= origin/msse-pyq-old-2017-fix2).
- **Content fix:** df7ba931. Commit 6428cc1f only marks the feedback lines fixed.
- **Inputs:**
  - my round-1 audit `2026-12-08-msse-pyq-old-2017-audit.md` and its scorecards (7aac9aca);
  - the fact-check `factcheck/msse-pyq-old-2017-facts.md`;
  - `feedback/msse-pyq-old-2017.jsonl` and `-facts.jsonl`.

## 1. Scope checks

| Check | Result |
|---|---|
| Files changed by 7aac9aca..df7ba931 under `content/` | 8 files: `msse-{en,intel,math,mr}/{pup,pss}-pyq-2017.jsonl`. Nothing else under `content/` changed. |
| Entries changed | **74** (73 scored items and 1 set stimulus, 2t7cuc76rz), found by a field-level diff. Every one traces to a round-1 author line or a fact-check line. No unrequested change was found. |
| Fields changed | 30 hints, 24 levels, 14 explanations, 12 source sets, 2 alt texts, 2 stems (underline notes only), 1 dispute (d7v6mk6g0d), plus notes and rev bumps |
| Keys, options, fixedOrder | **Unchanged on all 74.** No `key`, option or option-order field differs. |
| Key files `content/_pyq-keys/*` | **Unchanged** (7aac9aca..6428cc1f) |
| df7ba931..6428cc1f | Only the two feedback files changed (status, fixedIn and note). Lines were neither deleted nor reordered. |
| `node tools/validate-content.js msse-math msse-intel msse-mr msse-en --strict --sweep` | 0 errors in each bank. Each bank has 2 warnings, because there is no packs/msse-4 or msse-7 `pack.json` (the same as round 1). |
| The same with `--base 270d4d70` | 0 errors, so the rev bumps and logs are consistent |
| Generator `--check` | Not applicable, because these are past-paper items with no generator |
| Hint script | Every hint is in the script of its item. The only Latin/Devanagari mismatches the script finds are items whose stems are digits only. |
| Hint/alt word overlap with the key alone | 0 hits on the changed items |

## 2. Blocking finding: msse-intel:g4j6g3856m (PSS P2 Q49, held)

- **The item.** The stem says: “A ला C, B ला D, C ला E … कोणाला ‘P’ म्हणावे ?” The options are N, R, Q and S, and the key is N.
- **The round-2 hint gives it away.** The hint is ‘संकेताचा नियम ओळखा आणि तो उलट दिशेने लावा.’ (find the rule and apply it backwards), which is the wording I proposed in round 1.
  - Going backwards from P, N is the only option that comes before it, because R, Q and S all follow P.
  - So the hint and the options together leave only the key without any counting. The direction is the very trap the item tests (P → R).
- **Fix (author line appended).** Use ‘अक्षरमालेत A पासून C पर्यंत किती अक्षरे पुढे जावे लागते ते मोजा.’
  - This gives the gap but not the direction, so N and R both stay open.
  - The level stays medium t1.
- **The error was the reviewer's.** The author applied my wording exactly. Before any future suggested hint goes into a feedback line, I will run the hint-plus-options test on it.

## 3. Round-1 lines, checked against the content

All 59 author lines from round 1 are marked fixed. I checked every one against the content.

| Group | Items | Result |
|---|---|---|
| Critical: d7v6mk6g0d, no correct option | 1 | **Closed.** key_disputed is set. The key_dispute names 98576 (not offered) and MSCE's 97856. The key, key row and level are unchanged. Re-computed by script: the multiples of 8 among the arrangements of 5 to 9 are, from the top, 98576, 97856 and 97568. |
| Code-hint fails: kmtmcvag8g, 1jasoogxh4, 8y91spfyaa, p99ce3yd8k, lqxj9gzpjx | 5 | **Pass.** The shared-letter/shared-sign hints fit stems where the order differs. I re-derived each key: भरण = ⊡○△ → ‘△ ○ ⊡’; वकम/UFO = ÷×□ → ‘× □ ÷’; दसक = 6,7,0 → 760; 4,0 = र,क → कर = हस्त, किरण. No hint separates the options alone. |
| Wrong-language hints: arfpyr82tt, 1jwreb97my | 2 | **Pass.** The hints are now in Marathi and fit the pyramid. They don't settle (2) against (1)/(4), or (3) against (4), without the pyramid. |
| No passage: gkfy1xjddi, eiq7f9eu9x, 8oec0ey1i0 | 3 | **Pass.** ‘तिन्ही वाक्ये एकाच दिवसाबद्दल आहेत …’ points to the agreement across the three blanks. The trap 2 ऑक्टोबर/म. गांधी still needs knowledge. |
| Inverted task: 8yzj2lwj9i, q10c3ct30u | 2 | **Pass.** Both hints now ask whether the pair is opposite. |
| Type misfit: u4ou74nlwf, gfvgothel6; cannot help: jizv4ke556 | 3 | **Pass.** jizv4ke556's hint adds nothing beyond the stem's ‘short duration’, and the item is t1. |
| Giveaways: nlr7az36dh, yaf1nte2n0 | 2 | **Pass.** The divide-first rule is gone (en and mr), and the explanation names the distractor by value. yaf1nte2n0 has a method-only hint and is now t1. |
| Alt text: n40yyisu9j | 1 | **Pass on the fault, minor flag.** The text no longer states membership or ‘in all three’. Checked against the figure image, ‘right side … passing under the circle’ is inaccurate: the side crosses the circle's lower part. Minor author line appended. |
| Easy-playing t3 → t1: zydw5953pq, ujwit1e4q6 | 2 | **Pass.** Both are medium t1 with the MSCE-easy note, and label, toughness and pack level agree. |
| Held flags → t1 (14) | 14 | **Pass.** All 14 are medium t1 with the MSCE-easy note. xbkpalfmel's ‘(six squares)’ is gone, and its alt text matches the figure. |
| One-notch lowerings: 3uatohp0lm, hzv2jcdiv8, kdbe8k46wz, rnx608o9q7, mbvcgl6e1n, e05sjjw7rd, lzoyvxama8 | 7 | **Pass.** Six are t3 → medium t2 and lzoyvxama8 is t4 → medium-hard t3. Labels and pack levels match, and each reads at its new level. |
| Minor hint and text lines | 17 | **Pass.** These are 4qyjgoqdmc, ltdy1wv8qa (en and mr), 5inpty4wt0, 5446r2zwec, hco57mr6k5, e5f4pg3wgu, ir1non3and, ud18idf5fx, 0clu08tjc1, ahdd5b5ob6, ie1chfufzp, wt7n0jbe3s, wbfd3g6ubx, j88t5m8du9 and rperx8aqc3, plus g4j6g3856m (failed, section 2) and sub0qce3gp (ruled in section 5). wbfd3g6ubx: the wrong ‘1,050’ clause is gone. j88t5m8du9: the explanation now matches the poem. rperx8aqc3: MSCE's unpublished breakdown is gone. |

- **Level after the round.**
  - medium t1: 98; medium t2: 91; medium-hard t3: 146; hard t4: 43. No item is labelled easy.
  - t1 is 98 of 378 (26%), below MSCE's own 30% easy share.
- **Blind re-solve of the 73 changed scored items.**
  - Method: I solved from the keyless copy (stem and options only), then compared with `key.correct`. Numerics were recomputed by script:
    - profit 1,150; loss 11,500; 11.5 km; 36√3; 990;
    - only 999 − 444 = 555 fits;
    - the 8-divisibility list above.
  - The figure items were checked against the stored images, or (gfvgothel6, 0clu08tjc1, ahdd5b5ob6, dsyczf4p5s) accepted on the official key, as in round 1.
  - **Wrong keys: 0.**

## 4. Fact-check lines

| Item | Line | Result |
|---|---|---|
| qzzpiqojo8 | 1962 stated as our fact | **Pass.** The explanation now separates the passage's 1962 from the official 1963, with the CCRT source. Key unchanged. |
| 2t7cuc76rz | Year note on the stimulus | **Accepted** (ruling in section 5) |
| 2wx7xd8zjm | Disputed idiom sense | **Pass.** The fact-checker's wording is used. No sense is committed to, and the key holds. |
| eiq7f9eu9x, 8oec0ey1i0, jla4pgpvhj, w1pz4uk1z8, a5ea86smr2 | Sources, or clauses trimmed | **Pass.** The क्रांती दिन, Mothers' Day, rising-point and lac clauses are trimmed. The Nehru clause is kept with a PMO source, which the fact-checker could not open; it is a distractor rationale and not key-bearing. |
| 9qifm5decb, 65xvsc1z8j, utxjy8hxr3, xl59pox5ak, dsyczf4p5s | Key-bearing sources added | **Pass.** Balbharati VII, NCERT and NIOS references match the claims. 9qifm5decb now says Pradhan, as the source does. The explanation's Pingle/Rawaji spelling differs from the printed stem's Pingale/Ravaji; this is trivial. |
| 94qm17j7ng, gfvrxjvlld, 5kwn30itxd, rw3i4ktxsz | Still unsourced | **Promotable as is** (ruling in section 5) |

## 5. Rulings on the open points

### 5a. Four key-bearing facts with no reachable official source: promote all four as is

**Why all four may be promoted:**

1. **The key's authority is MSCE's final key.** These are `origin: pyq` items with `key_source: official`, and the stored answer is MSCE's published answer.
   - The solver matched every key to the final PDFs.
   - The fact-checker found no contrary evidence and rated all four `minor` (‘source to add’). It did not raise any of them as major or as key_disputed.
   - Under PIPELINE.md only `critical` and `major` lines block a round.
2. **The facts are standard school-level literary history.** Every Marathi reference agrees on them, and the only thing missing is a reachable official page. That is a network limit on this PC (marathi.gov.in, the Vishwakosh and the Sahitya Akademi do not resolve), not a doubt about the facts.
3. **The text is now honest about it.**
   - Each explanation either credits MSCE's final key or makes no claim beyond the standard attribution, and the unsourced extras have been trimmed.
   - Each item's notes record the missing source and the date of the attempt.
4. **Holding them would not protect students from a wrong answer.** It would only delay four correct items for an infrastructure reason.

**Per item:**

- **94qm17j7ng (गीतरामायण, medium t2):** promote.
  - The explanation is trimmed to ‘ग. दि. माडगूळकर यांनी रचले; MSCE च्या अंतिम उत्तरसूचीतही हेच उत्तर आहे.’
  - The two Madgulkars among the options are a near-twin pair that holds the key. These are printed options, recorded and not held, as in round 1.
- **gfvrxjvlld (ग्रामगीता, medium t1):** promote. It is out of practice in any case.
- **5kwn30itxd (pen names, medium-hard t3):** promote. The key needs three pairs right and माधवानुज wrong, and all five attributions are standard.
- **rw3i4ktxsz (Phule's works, medium-hard t3):** promote.
  - Three of the four titles are now sourced (Balbharati Std 8 History).
  - Even if ‘अस्पृश्यांची कैफियत’ were not Phule's, ‘गुलाम’ would still not be a Phule title (he wrote गुलामगिरी), so it cannot become a wrong key. At worst the item would have a second answer.
  - The risk is very low, because the title is in the Phule समग्र वाङ्मय.

**Condition.** The four fact lines stay **open (minor)**. I added a `to: "fact-checker"` line for each, so a run with working network access can add the sources before owner approval if it can. Their absence does not block promotion.

### 5b. sub0qce3gp hint: the author's wording is accepted, and it is better than mine

- **The author's hint:** ‘Decide what ‘lost’ means in the passage, then find the word with the opposite meaning.’
  - It leaves open both words MSCE accepted, *won* and *lifted* (*gain* is ruled out only through the passage sense).
- **Why my wording was worse.** My wording (‘the opposite of lose in a contest’) points at *won* alone, but the stored key is *lifted* (option 1).
  - On a full-paper review, a student who followed my hint would be marked wrong.
- **Result.** The author's hint passes the hint-plus-options test and fits the antonym task. The item is disputed and out of practice.
- I closed the point in the scorecards, so no feedback line is needed.

### 5c. 2t7cuc76rz: the note is accepted, and the reading goes on the owner's directed check

- **What the note says.** ‘‘1962’ is printed so in the passage (as typed from the booklet page image; not re-read against the scan in this round); the official year is 1963 (CCRT …). Kept as printed.’
- **The note is honest about how far the reading has been checked.**
  - The passage was typed from the page image at import and compared with the solver's OCR, which would catch a wrong digit (line breaks are another matter).
  - The note does not claim more than that.
- **What rides on it.** No key depends on the year (qzzpiqojo8's key is राष्ट्रीय पक्षी). Only qzzpiqojo8's explanation line ‘उताऱ्यात 1962 छापले आहे’ rests on it.
- **Action.** I did not hold anything. I added a `to: "fact-checker"` scan-check line (confirm on booklet 0502-A, then drop the ‘not re-read’ clause), and I put the reading on the owner's directed check (section 9).

## 6. New cues from the rewritten hints and alt text

- **Hints.** None of the 30 changed hints leaves only the key with the options, except g4j6g3856m (section 2).
  - **hco57mr6k5** (‘Put each word before a noun and see whether it describes that noun’) states the adjective test implied by the stem's own term. It gives nothing about which words pass, because *buy* and *cook* still need judging. Pass.
  - **e5f4pg3wgu** (‘say the sentence aloud’) uses the a/an-by-sound skill the item tests, and the item is t1. Pass.
- **Unchanged hint on a changed item: xbkpalfmel.** ‘Count the squares in each figure’ leaves only figure (4) once the figure is read (5, 5, 5, 6).
  - The hint with the options alone settles nothing, and the item is t1, so it is a **minor flag** and is not held.
  - Suggested replacement: ‘Recall how many squares make a pentomino.’ Author line appended.
- **Alt text.**
  - n40yyisu9j no longer states the answer. Its numbers are listed in spatial order (1, 2, 4, 3, 5, 6, 7), which puts 4 next to 2; this does not single out 4 among the options 2, 5, 4 and 6.
  - xbkpalfmel's alt text describes the shapes without the count.
- **Printed-option cue rules.** No option or key changed, so the round-1 cue table (section 7 of the audit) stands. The rates are unchanged, and the three rules at the 15-point line (third-ranked value, factor hub n = 9, stem overlap n = 20) act only on official printed options. They are recorded and not held.
  - The only effect of the round is on the served pool: 17 more t1 items and 1 more disputed item.

## 7. Counts (from the files)

| Paper | Live | Held | Promotable | Disputed | t1 | Served | Verdict |
|---|---|---|---|---|---|---|---|
| PUP Paper 1 | 101 | 0 | 101 | 2 | 28 | 71 | PASS |
| PUP Paper 2 | 104 (+1 retired) | 0 | 104 | 3 | 32 | 69 | PASS |
| PSS Paper 1 | 98 (+3 retired) | 0 | 98 | 1 | 21 | 76 | PASS |
| PSS Paper 2 (Marathi medium) | 75 | 1 | 74 | 6 | 15 | 53 | FAIL |
| **Total** | **378 (+4 retired)** | **1** | **377** | **12** | **96** | **269** | |

- **review.status:** 370 draft and 8 flagged. No item has been promoted. I made no status changes.
- **Scorecards for this round (74 entries):** `2026-12-08-msse-pyq-old-2017-rereview.scorecards.jsonl`.
  - 70 pass and 1 set stimulus (pass).
  - 2 flags, not held: n40yyisu9j and xbkpalfmel.
  - 1 fail, held: g4j6g3856m.
  - The other 304 live items keep their round-1 scorecards, all `held: false`.

## 8. Error rates (Wilson 95%)

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong key among undisputed items (batch) | 0/366 | 0% | 0–1.04% |
| Wrong key among changed scored items | 0/73 | 0% | 0–5.00% |
| Fail among changed scored items | 1/73 | 1.37% | 0.24–7.36% |
| Hint fail among items whose hint changed | 1/30 | 3.33% | 0.59–16.67% |
| Held (batch) | 1/378 | 0.26% | 0.05–1.48% |
| Disputed (out of practice, full papers only) | 12/378 | 3.17% | 1.83–5.47% |

## 9. Human spot check

- **Random 2% sample.**
  - Pool: the 66 changed items that passed, are scored and are not disputed.
  - Sample: ceil(2% × 66) = 2 items, drawn with seed 20261208 (a mulberry32 Fisher–Yates shuffle of the sorted pool, script in the reviewer's scratch).

| ID | Paper | Q | Level | What to look at |
|---|---|---|---|---|
| msse-math:3uatohp0lm | PUP P1 | 52 | medium t2 (lowered from t3) | Does it read as medium? |
| msse-intel:gfvgothel6 | PUP P2 | 68 | hard t4 | New classification hint, against the figure |

- **Directed check (not random).** On booklet 0502-A (PUP P2, English medium), page 1, check that the peacock passage prints **1962** (2t7cuc76rz, and qzzpiqojo8's explanation).

## 10. Feedback appended

Eight new lines were appended to `reports/content/feedback/msse-pyq-old-2017.jsonl` (now 160 lines), all `open`. No existing line was edited.

| To | Severity | ID | What |
|---|---|---|---|
| author | major | g4j6g3856m | Hint giveaway (the reviewer's own wording); new hint given |
| author | minor | xbkpalfmel | Hint ‘count the squares’; prefer ‘recall how many squares make a pentomino’ |
| author | minor | n40yyisu9j | Alt text ‘passing under the circle’ is inaccurate |
| fact-checker | minor | 94qm17j7ng, gfvrxjvlld, 5kwn30itxd, rw3i4ktxsz | Add sources on a machine with access; promotable meanwhile |
| fact-checker | minor | 2t7cuc76rz | Confirm 1962 on the scan |

- **No solver lines.** This was a change audit of author edits, and the solver was not part of the round.
- **Round status.** One major line is open (g4j6g3856m). After the hint fix, a change audit of that one item is enough (a hint-only edit).

## Appendix: item IDs that may be promoted now (377)

IDs are given without the `msse-` prefix (`en:` is `msse-en:`, and so on). Every live item is listed except msse-intel:g4j6g3856m.

- **PUP P1 (101):** en:2jq3uu1pvh, en:2s1tbw3e8q, en:5q87y1lnt7, en:5sixhmabu9, en:6bseqbznld, en:6qvtnl7567, en:7mcpln1val, en:8qbsra40ql, en:at12pf4aqm, en:cp9jlzqgay, en:cv29g8mgf2, en:d5w4kn3enl, en:e5f4pg3wgu, en:he8w6pyw0f, en:hzv2jcdiv8, en:i05faxs7sb, en:i8at434dis, en:mf1olko9lm, en:qs7mhx2fmg, en:rknmdx2ekr, en:rroqrsb5b4, en:t5egbi46g8, en:u4ou74nlwf, en:ywif65rf7a, en:z65xlw89jl, math:0plnhviats, math:0wp7zcgm7m, math:10mbd9he6o, math:1ifdb49fun, math:1rcphzhqin, math:1z5l8vrb3i, math:2hquvo5fa7, math:2jt6lrowmb, math:3uatohp0lm, math:4cxpepfpjv, math:4iannbdgjy, math:4qyjgoqdmc, math:4tplnff6gz, math:7d18fmhnz8, math:8qf2bd67kr, math:93u8q1tuqa, math:9zgaba2hiv, math:a1vngny3va, math:c5efnv6p7z, math:c7ljjwihp2, math:cfjm2rf8nv, math:d7v6mk6g0d, math:ddd21ttwec, math:g3x50jqxee, math:h2jitcv48x, math:hypyobpbh7, math:i1hez8x2a3, math:ig4zin45ho, math:j4zq6he7r8, math:ktzwszkq00, math:l3tdpidmj3, math:nlr7az36dh, math:of2wosffif, math:p8kr5775a8, math:pq0um5jmey, math:pvx1xmexlg, math:qdm4egm8n0, math:rnx608o9q7, math:rrh61r0vl2, math:s81w31lnjh, math:sd4gkf15h7, math:t7202drvvz, math:uude4popgq, math:uxjxtpsb1c, math:wbfd3g6ubx, math:wnbad61952, math:xbkpalfmel, math:xbsnqi7ymo, math:xmjhkf1ulc, math:z2y9jn524z, math:zydw5953pq, mr:05dcug085f, mr:2wx7xd8zjm, mr:3u728ram94, mr:5rlylevdtg, mr:64vzf0jyeh, mr:7rzvhm8zyj, mr:7zlk0ec2xu, mr:bzmxy1hi7k, mr:c3sz1k5wyc, mr:gfvrxjvlld, mr:h58z8usob2, mr:ir1non3and, mr:kckhfbhqt6, mr:mxkv8hlax6, mr:o76co5lpee, mr:psttwagnt0, mr:q0h0nktufl, mr:sn4kkeh7b2, mr:tdtl64355y, mr:tttacujkeu, mr:ushg78c6gn, mr:v9qxi3fvq4, mr:vjurbwkicn, mr:y6xo5m9jno, mr:yaf1nte2n0
- **PUP P2 (104):** en:6mqech4s9k, en:78trh4b3pq, en:81zkpu7qtt, en:8x6gjz4a2y, en:anrdziuwmx, en:b7qllxcx0a, en:d551iolg14, en:du65y6eplj, en:ff1mlyk5jp, en:ib9aw4heh3, en:jla4pgpvhj, en:kngqclbonh, en:q0sisxqk6o, en:q2ie9oo69m, en:shaarf4mr9, en:sub0qce3gp, en:t3rr2f3tr2, en:ufb4sw1waw, en:vwp4ckh4q3, en:w1pz4uk1z8, en:w2j3cavz52, en:whvkustvvu, en:z5vbat9ye4, en:z712nrlqxp, en:zyfagc9el6, intel:0s566u4mti, intel:132wf7ptnk, intel:1jasoogxh4, intel:2cwndaq4g8, intel:3q2v8mzs0w, intel:65xvsc1z8j, intel:6baroysf9h, intel:6jplszvxbv, intel:8a36xzh9t7, intel:8y91spfyaa, intel:9ah81ybuo3, intel:9qifm5decb, intel:a1ulhjm4w7, intel:b0hu1jz5dy, intel:e0hqktzvzj, intel:e26l7sec14, intel:etu3xvergs, intel:f5f57n01bp, intel:fo8y8eao3p, intel:gfvgothel6, intel:gjumafbhaa, intel:hp3j6l6ha4, intel:hyvbsv81ys, intel:iruqzka92a, intel:jq9zm32h9i, intel:k1e584iff8, intel:kkzkmd02r9, intel:kmtmcvag8g, intel:kre8ack2fa, intel:kyqzr62xzk, intel:lqq32az8tq, intel:lzoyvxama8, intel:mac0u6yzp0, intel:mbvcgl6e1n, intel:mv8zuv4jrm, intel:n40yyisu9j, intel:oldpecly4j, intel:oma4ckwf1l, intel:op4ws1k7e8, intel:pq6uyx2cqx, intel:rperx8aqc3, intel:sceb46nuvh, intel:sdwubc8jm2, intel:sma7n00jph, intel:tfe1481gu8, intel:tknxyzc06m, intel:tyib6e4ub0, intel:udddbsdynf, intel:utxjy8hxr3, intel:uz71ikiswq, intel:x41faum7f8, intel:xl59pox5ak, intel:z5ltjiy8qu, intel:zxchzrnlrs, mr:2wy0692wpb, mr:3arxed8v28, mr:3cg4xmm92y, mr:4rygr8p1up, mr:4s0a36gqmp, mr:4w6aja2z6s, mr:5n0o2efo11, mr:7ftral66ue, mr:8oec0ey1i0, mr:8yzj2lwj9i, mr:94qm17j7ng, mr:9f6refma9k, mr:crrx0u9sm0, mr:eiq7f9eu9x, mr:gfpcaq7p29, mr:gkfy1xjddi, mr:h8bv0qxk1i, mr:j48iorb2wr, mr:jh7h64s97q, mr:qzzpiqojo8, mr:sa5ewwffqi, mr:ubwgamlc4c, mr:vw5edbdc6d, mr:xtoea0vyal, mr:z6sc5zrwxv
- **PSS P1 (98):** en:1r10xwhqxk, en:2k2ch8vsbj, en:3f9v7bkwuo, en:4k8ekr93gr, en:5kan6srex2, en:7emlwi3khi, en:8e00bqbusk, en:9g4pt94ir0, en:9wflhujdwy, en:ba3phakiw1, en:bvjjm5v7z7, en:d4fkoo8drn, en:fdjdz81tjg, en:h4xjfjegfw, en:kse61x6r8s, en:mdoidh6tdp, en:mjh32kf7kk, en:o45veamp50, en:qqbeztnjja, en:szkjapup45, en:ud18idf5fx, en:wv78yv8f81, en:wy6ps3q7iz, en:x1sn91j46t, math:2129ubzvhu, math:4htygmybmx, math:4yw3nrqibx, math:56yd1xxsfv, math:5inpty4wt0, math:5ooljgu9j5, math:5xaxxzy5yx, math:5zoc4iy2vl, math:6nid3i9a10, math:9do982bt44, math:9xmr1twg00, math:abzcmtq94x, math:bizq82jyel, math:cks5vidam1, math:d7h8i7385n, math:e05sjjw7rd, math:ej6ednh3fe, math:fcbt55ucut, math:fyzyu3tqup, math:gbzwqzmne1, math:h2b9yjwgb6, math:hp4crxbn15, math:ik8expyl8q, math:ivcnasrat2, math:iwqnc04f7l, math:j0f20o18iz, math:j1kgkqdelw, math:j5lt4yvvhq, math:j9uuawyuxz, math:ktcu1r16px, math:lt8n6h6uhg, math:ltdy1wv8qa, math:myllyy6m90, math:oorrnrhlcy, math:opx2dd3ebt, math:pcis5o3tre, math:q0c6luwicu, math:rcb4xcobrg, math:rhu9ckfrl9, math:sbwbkrbejq, math:ujmd9e1jy8, math:v5p5v2oxlk, math:w3xaooetsk, math:x04tiz6hgs, math:xev3gjaiwk, math:xt08aknt7y, math:xzth2mm8la, math:yo2nq1fxdq, math:zez95kbl7b, mr:0u4yfswuhx, mr:5446r2zwec, mr:5kwn30itxd, mr:7qbik0bk5b, mr:7ygv611s42, mr:9mww26xdw1, mr:a4xz4dliu6, mr:biat1r5jlt, mr:bslc11wwuw, mr:dyqaz3d10p, mr:e9zld5o9kj, mr:fmvpk606r0, mr:fta34f06vt, mr:gi544wtm55, mr:j88t5m8du9, mr:kdbe8k46wz, mr:lges4fvr7d, mr:pa6sqpeyyj, mr:q10c3ct30u, mr:qzg1ti9sg3, mr:rhb4qrzf5l, mr:rw3i4ktxsz, mr:sdpwb4fihe, mr:u4xm3ve3kc, mr:y56wlyx2ps
- **PSS P2 (74):** en:0d7ytdd237, en:1jdxhy7qte, en:6huarv8z1y, en:6vpaykzu06, en:8fjz87f0f5, en:cgp8teth5r, en:elbiu2mali, en:fumbk2e3b1, en:fyapmp7ru9, en:hco57mr6k5, en:ie1chfufzp, en:ipqr5bs9b6, en:jizv4ke556, en:leq9o1xjse, en:lxklj6az05, en:oj1ozogoqd, en:qqopk3b1g3, en:r4c3hxjb3i, en:ufrpaaj2yc, en:ujwit1e4q6, en:ukd9rmvcrj, en:v9utdv5fdi, en:wt7n0jbe3s, en:xr5oa6y0ti, en:zhrhw0sfiy, intel:0clu08tjc1, intel:0y7lth0z7s, intel:15yi72maz5, intel:19l7bxh527, intel:1jnc89zz1f, intel:1jwreb97my, intel:32gtneajpd, intel:3mz7pl1yak, intel:3s5v87v1k2, intel:3w282jj7ap, intel:3yuel38ptj, intel:4rl74u4ng8, intel:6fthxh73hz, intel:7qnnpefxzk, intel:81zgixm0w7, intel:8gr06dhrqm, intel:a5ea86smr2, intel:ahdd5b5ob6, intel:aov3apmu3a, intel:arfpyr82tt, intel:bslrvka2td, intel:c78aa591zd, intel:d950yeouzm, intel:drqhiawoco, intel:dsyczf4p5s, intel:e4mgp85z05, intel:ekvykymikh, intel:ew3p4z963a, intel:ff578anavr, intel:kogr97ep1r, intel:ljhv71mwq6, intel:lqex8iwryt, intel:lqxj9gzpjx, intel:ltrhxl4s2n, intel:muaj2on6ty, intel:n0zdtdosob, intel:nh02kjekfh, intel:p2pggqi3na, intel:p99ce3yd8k, intel:p9p3gu4wqa, intel:puii70605k, intel:r6cngeycdg, intel:u19agpc2od, intel:xfd47lnigk, intel:y1f76lghd0, intel:y1lkf16tq3, intel:y7jmwzi3sp, intel:yzvvwuwjph, intel:zikcve4gms
