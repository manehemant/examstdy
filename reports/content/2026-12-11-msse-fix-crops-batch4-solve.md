# Crop batch 4: blind solve (msse-intel, MSCE PUP Class 5 2026 Paper 2)

Branch `msse-fix-crops-batch4` at f698e266. I solved from the keyless copy (`tools/strip-keys.js`, 14 rows) and recorded all answers before opening `content/msse-intel/pup-pyq-2026.jsonl`. Options are fixed-order figure labels, so I did not shuffle them. Small details (Q42 parts, Q64 shading, Q65 cross or plus) were zoomed with Pillow before deciding.

**Result:** 12 of 12 keys AGREE. Both set figures match their alts and stimuli. No crop lost an instruction, a label or an option: the printed text options of Q26 and Q75 are in the item's options. All corrected explanations (en and mr) are right. There are no blocking issues, only minor notes.

| id | Q | blind answer (working) | conf. | key | verdict | crop / alt | level (stored → view) | notes |
|---|---|---|---|---|---|---|---|---|
| lff9mekwdy | 37-38 set | Venn values 17, 8, 20, 15, 5, 4, 13 | high | n/a | AGREE | crop ok; alt exact | n/a | The children's keys check out too: 5+4=9 and 17+20+13=50 |
| hh57or8cwy | 48-49 set | Table C ○, T ⊕, R ●, Y 卐, B +, V △, M ▼, A ↑, E ↓ | high | n/a | AGREE | crop ok; alt and stimulus exact | n/a | The children's keys check out too: BRAVE = +●↑△↓, CAR = ○↑● |
| t9tgxskdoj | 26 | (1) "2": 3 touches 2, 5, 1, 6, so 3 is opposite 4; 5 touches 3, 2, 4, 6, so 5 is opposite 1; that leaves 6 opposite 2 | high | (1) | AGREE | ok | hard/4 → mh/3 suggested | Plays medium-hard |
| hidiwn2k0f | 29 | (3) hexagon: 5→3 sides is −2, so 8→6 | high | (3) | AGREE | ok | medium/2: agree with change | |
| 1jyqc0zoft | 36 | (4): even and prime overlap (2), both inside numbers | high | (4) | AGREE | ok | mh/3 ok | The hint nearly settles it, but it is acceptable |
| 8hx768b2iz | 42 | (2): (1) has no knot ring and a straight strip; (3) blob is a pointed drop; (4) bow upside down and strip tip black | high | (2) | AGREE | ok | mh/3 ok | Explanation matches the zoomed figure |
| uebp1qiikk | 51 | (3): fig 1 turned 90° anticlockwise gives > with white at the top and black at the bottom; (4) is a mirror | high | (3) | AGREE | ok | mh/3: agree with change | Hint states the rule (minor) |
| npq13lzpzc | 52 | (2) II: E, X, H are symmetric about a horizontal axis; I is too, M, N and P are not | high | (2) | AGREE | ok | mh/3 ok | Hint states the rule, so hint + options gives the key (minor) |
| s4g6fm2hs8 | 54 | (2): reversed 5, then reversed 7 | high | (2) | AGREE | alt correct; it necessarily describes the answer | mh/3 → medium/2 suggested | |
| 89dxa3scom | 55 | (1): flip top and bottom; half-circle over left and top triangles, white dot left, black dot top | high | (1) | AGREE | ok; alt exact | medium/2 ok | |
| almexxv59s | 64 | (1): 2 of 8 shaded (a quarter); the others are half | high | (1) | AGREE | alt omits shading counts, so it cannot be solved from the alt | mh/3 ok | Corrected explanation (2 of 8) is right |
| t4cgpki4ps | 65 | (3): × instead of +; the others have the same three signs in the same cyclic order | high | (3) | AGREE | alt names "cross", which leaks the answer (acceptable) | medium/1 MSCE-easy: agree with change | |
| 9u47xuv61a | 71 | (2): segments vanish anticlockwise (top, UL falling half, left middle, then LL rising half) | high | (2) | AGREE | ok; alt no longer states the rule | hard/4 ok | |
| ico8c4fef8 | 75 | (1) 8: left triangle 4+1, right triangle 2+1, nothing crosses the diagonal (TR–M is not collinear with either midline) | high | (1) | AGREE | ok; alt no longer counts | mh/3: agree with change | |

## Level changes (author)
- hidiwn2k0f mh/3 → medium/2: agree.
- uebp1qiikk hard/4 → mh/3: agree. Spotting the mirror trap keeps it above medium.
- ico8c4fef8 hard/4 → mh/3: agree. It is a standard 8-triangle count.
- t4cgpki4ps mh/3 → medium/1 (MSCE-easy): agree. It is the easiest item in the batch.

## Minor notes (feedback file, all severity minor, none blocking)
- almexxv59s: give the shaded counts in the alt.
- npq13lzpzc, uebp1qiikk: the hints name the rule. Soften them.
- t4cgpki4ps: the alt leaks the answer via "cross". Noted only.
- t9tgxskdoj: consider changing hard/4 to mh/3.
- s4g6fm2hs8: consider changing mh/3 to medium/2.

There were no open feedback lines addressed to the solver.
