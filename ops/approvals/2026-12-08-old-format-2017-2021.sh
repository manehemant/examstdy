#!/usr/bin/env bash
# Owner approval: old-format MSCE past papers 2017-2021 (PUP Class 5 / PSS Class 8;
# banks msse-en, msse-intel, msse-math, msse-mr). One command, run by the owner:
#
#   cd ~/Projects/SATPrep && git fetch origin msse-pyq-old-approve-2017-2021 && \
#     git show origin/msse-pyq-old-approve-2017-2021:ops/approvals/2026-12-08-old-format-2017-2021.sh | bash
#
#   add "-s -- --dry-run" after "bash" to rehearse (nothing is committed, pushed or kept).
#
# What it does: fetches msse-pyq-old-approve-2017-2021, adds its own worktree
# .claude/worktrees/owner-approve-1721-<stamp> (refuses if that exists), then per year
#   node tools/review.js promote <ids> --to reviewed --by owner --note <reports>
#   node tools/review.js approve <ids> --by owner --note "Release: <reports>" --spotcheck <reviewer 2% samples>
# (the same shape as the 2022-2026 approval, 285727ca), runs validate-content, commits,
# pushes HEAD:msse-pyq-old-approve-2017-2021 (never forced), removes the worktree and prunes.
# The main checkout (any branch, dirty or not) is only fetched into, never changed.
#
# Options: --dry-run            pass --dry-run to review.js; no commit, no push, worktree removed
#          --exclude-disputed   also leave out the draft key_disputed items (KD_* lists below)
#          --verbose            print every review.js line (default: refusals, skips, totals)
#
# WHICH ITEMS (worked out from the final reviews; the script re-checks the lists against
# the files before it changes anything and stops on any difference):
#   every live (not retired) item and set stimulus in content/msse-{en,intel,math,mr}/
#   {pup,pss}-pyq-<year>.jsonl whose review.status is draft, minus the exclusions below.
#   Sets are included because a set's questions only ship with their stimulus (2022-2026
#   approved all their sets the same way).
#
#   year  final review (reports/content/)                promotable  -flagged  items  +sets  = listed  served
#   2017  2026-12-08-msse-pyq-old-2017-audit3.md (PASS)       378        8      370    21      391     266
#   2018  2026-12-07-msse-pyq-old-2018-audit.md round 2       403       13      390    26      416     305
#   2019  2026-12-07-msse-pyq-old-2019-audit.md round 2       406        6      400    27      427     289
#   2020  2026-12-07-msse-pyq-old-2020-audit.md round 2       205        8      197    12      209     115
#   2021  2026-12-07-msse-pyq-old-2021-audit.md round 3       410       13      397    30      427     253
#   total                                                    1802       48     1754   116     1870    1228
#   ("promotable" is the reviewer's count of live scored items; 2018's 403 already leaves out
#   pruaz9g6bl. "served" = listed items that are not sets, not key_disputed and not t1; it
#   matches each report's served count.)
#
#   Included although key_disputed (status draft; reviewers passed them as promotable, and
#   2022-2026 approved such items: they ship in the full papers, never in practice):
#   2017: 4, 2018: 6, 2019: 12, 2020: 3, 2021: 6 = 31 (KD_<year> lists; --exclude-disputed drops them).
#
# EXCLUDED (not passed to review.js at all):
#   - msse-intel:pruaz9g6bl (2018 PSS P2 Q36, English medium): owner-blocked key row; its
#     _pyq-keys row departs from the MSCE row-1 rule. Held by the coordinator (2018 audit
#     section 9, scorecard held: true; the report's table calls it msse-en:, the file is msse-intel).
#     Also status flagged and key_disputed.
#   - status flagged (all key_disputed; promote refuses flagged items):
#     2017 (8): en:wt7n0jbe3s en:ipqr5bs9b6 intel:rperx8aqc3 intel:15yi72maz5 intel:y1f76lghd0
#               mr:v9qxi3fvq4 mr:h8bv0qxk1i mr:sdpwb4fihe
#     2018 (13, + pruaz9g6bl): en:lb00gw04gf en:rnfl5ip2ph intel:piqm5jjrdk intel:36h45jksk2
#               intel:af0gy5sulv intel:4432a37jbh intel:i2e2vj4x45 intel:pkzezko9wd intel:sxn4jm8of1
#               intel:6gf5cw3v88 mr:3lijm5bz3d mr:luf3d81i4r mr:pq0wk52rp6
#     2019 (6): intel:br34477ayr intel:8s06i18tez intel:5ccheijwrr math:eami6ss0lo mr:j4wfrtoe66
#               mr:kpgxq796xt
#     2020 (8): en:b4be8t0dgz intel:1iuae7cxu0 intel:3mfj2nrszq intel:he7rd03ovy math:ct6ymemas8
#               math:finp6e0sni math:5durl2rqwf mr:ec6f075a3k
#     2021 (13): en:127v88xobl en:49oo8rftc5 en:ka7nxk5izl intel:oyt013fzgy intel:iatmgsyy3b
#               intel:8qkrtxxykx intel:5uirg511za intel:zo6u4p27s8 intel:a4jvuavg1j mr:cjxj0o89lf
#               mr:m4ngukkc6i mr:gjjh6mw150 mr:prms2m8ci6
#   - retired (past review):
#     2017 (4): en:ma2jd3cz5v intel:eck28j2xfm math:ee2ol5grtc math:ft7hhbf76i
#     2018 (9): en:mhzh6jii6u en:8ztwwkxk9g en:wqkqt6my8d en:yagkpa4rhe intel:neo7lbt0ni
#               intel:ff9cobk5ho intel:i74fkg24wb intel:4ry30rd90l mr:ptu97woxqs
#     2019 (16): en:zni6plk3ab en:s77i5kesex intel:h3378uhybc intel:otrwx87l8x intel:g5o1b83zk4
#               intel:1kuo6fvmwm intel:u34z9tpxkv intel:ryd86dziew intel:n4qympqdv2 intel:zorsq7sra1
#               intel:8fhjwymaaf intel:zmjivsjn3z math:2magru20ya math:lrp0u8v5ly math:sdrlcf80dc
#               math:hmkmy6tsux
#     2020 (11): intel:q2rl4vo5ma intel:qhbi3tkchz math:c3qowjquvx math:olwszxf6yp math:t68s14n0dq
#               math:cp4uwdm4ai math:59v30c3vma math:1qi1ua0pq3 mr:rlmj6ktuep mr:i6gr27fowq mr:1pgujul92j
#     2021 (1): math:fwm4gnwwd4
#   - held by a reviewer: none (every final scorecard reads held: false, except pruaz9g6bl).
#   - 2020 PSS: not in the batch (only an interim key exists); only pup-pyq-2020 is listed.
#
# Do not edit content/_pyq-keys/ here or anywhere else in this run.

main() {
  local BRANCH=msse-pyq-old-approve-2017-2021
  local DRY=0 EXCL_KD=0 VERBOSE=0 a
  for a in "$@"; do
    case "$a" in
      --dry-run) DRY=1 ;;
      --exclude-disputed) EXCL_KD=1 ;;
      --verbose) VERBOSE=1 ;;
      -h|--help) sed -n '2,20p' "${BASH_SOURCE[0]:-/dev/null}" 2>/dev/null || echo "options: --dry-run --exclude-disputed --verbose"; return 0 ;;
      *) echo "unknown option: $a (use --dry-run, --exclude-disputed, --verbose)"; return 2 ;;
    esac
  done

  # Generated from the files at aaa95ea8 (live, status draft, not pruaz9g6bl), in file order.
  # IDS_<year>: items and set stimuli; KD_<year>: draft key_disputed items.
  # 2017: 387 + 4 = 391
  IDS_2017=(
    msse-en:0ukka9ndw3 msse-en:4jrl4tnazp msse-en:3nvw7mz8lj msse-en:ywif65rf7a msse-en:cp9jlzqgay msse-en:5q87y1lnt7
    msse-en:6bseqbznld msse-en:6qvtnl7567 msse-en:z65xlw89jl msse-en:7mcpln1val msse-en:hzv2jcdiv8 msse-en:rroqrsb5b4
    msse-en:8qbsra40ql msse-en:i05faxs7sb msse-en:at12pf4aqm msse-en:d5w4kn3enl msse-en:2jq3uu1pvh msse-en:qs7mhx2fmg
    msse-en:i8at434dis msse-en:he8w6pyw0f msse-en:e5f4pg3wgu msse-en:5sixhmabu9 msse-en:u4ou74nlwf msse-en:2s1tbw3e8q
    msse-en:t5egbi46g8 msse-en:mf1olko9lm msse-en:cv29g8mgf2 msse-en:rknmdx2ekr msse-en:052y3nm2eb msse-en:ff1mlyk5jp
    msse-en:w2j3cavz52 msse-en:ufb4sw1waw msse-en:kngqclbonh msse-en:anrdziuwmx msse-en:ib9aw4heh3 msse-en:6mqech4s9k
    msse-en:78trh4b3pq msse-en:vwp4ckh4q3 msse-en:d551iolg14 msse-en:q2ie9oo69m msse-en:q0sisxqk6o msse-en:81zkpu7qtt
    msse-en:shaarf4mr9 msse-en:8x6gjz4a2y msse-en:du65y6eplj msse-en:t3rr2f3tr2 msse-en:jla4pgpvhj msse-en:z5vbat9ye4
    msse-en:b7qllxcx0a msse-en:z712nrlqxp msse-en:w1pz4uk1z8 msse-en:zyfagc9el6 msse-en:whvkustvvu msse-en:27fkmzc3gc
    msse-en:9v68fcdvw7 msse-en:wisdblz01q msse-en:uez7m50mmc msse-en:9wflhujdwy msse-en:3f9v7bkwuo msse-en:wy6ps3q7iz
    msse-en:fdjdz81tjg msse-en:2k2ch8vsbj msse-en:4k8ekr93gr msse-en:h4xjfjegfw msse-en:7emlwi3khi msse-en:ba3phakiw1
    msse-en:1r10xwhqxk msse-en:kse61x6r8s msse-en:9g4pt94ir0 msse-en:mjh32kf7kk msse-en:bvjjm5v7z7 msse-en:szkjapup45
    msse-en:ud18idf5fx msse-en:5kan6srex2 msse-en:wv78yv8f81 msse-en:o45veamp50 msse-en:x1sn91j46t msse-en:8e00bqbusk
    msse-en:mdoidh6tdp msse-en:qqbeztnjja msse-en:d4fkoo8drn msse-en:t15x166jga msse-en:gygiuocb4h msse-en:tf7tjkgbud
    msse-en:cgp8teth5r msse-en:leq9o1xjse msse-en:fumbk2e3b1 msse-en:elbiu2mali msse-en:r4c3hxjb3i msse-en:qqopk3b1g3
    msse-en:8fjz87f0f5 msse-en:xr5oa6y0ti msse-en:0d7ytdd237 msse-en:zhrhw0sfiy msse-en:6huarv8z1y msse-en:v9utdv5fdi
    msse-en:ujwit1e4q6 msse-en:ie1chfufzp msse-en:1jdxhy7qte msse-en:hco57mr6k5 msse-en:oj1ozogoqd msse-en:ukd9rmvcrj
    msse-en:lxklj6az05 msse-en:fyapmp7ru9 msse-en:ufrpaaj2yc msse-en:jizv4ke556 msse-intel:uz71ikiswq msse-intel:tknxyzc06m
    msse-intel:9ah81ybuo3 msse-intel:lzoyvxama8 msse-intel:kre8ack2fa msse-intel:oldpecly4j msse-intel:65xvsc1z8j msse-intel:udddbsdynf
    msse-intel:kyqzr62xzk msse-intel:oma4ckwf1l msse-intel:iruqzka92a msse-intel:e0hqktzvzj msse-intel:etu3xvergs msse-intel:e26l7sec14
    msse-intel:tyib6e4ub0 msse-intel:jq9zm32h9i msse-intel:sceb46nuvh msse-intel:pq6uyx2cqx msse-intel:gjumafbhaa msse-intel:hp3j6l6ha4
    msse-intel:k1e584iff8 msse-intel:mac0u6yzp0 msse-intel:kkzkmd02r9 msse-intel:sma7n00jph msse-intel:132wf7ptnk msse-intel:b0hu1jz5dy
    msse-intel:z5ltjiy8qu msse-intel:9qifm5decb msse-intel:6jplszvxbv msse-intel:lqq32az8tq msse-intel:tfe1481gu8 msse-intel:0s566u4mti
    msse-intel:fo8y8eao3p msse-intel:8a36xzh9t7 msse-intel:a1ulhjm4w7 msse-intel:op4ws1k7e8 msse-intel:6baroysf9h msse-intel:mbvcgl6e1n
    msse-intel:x41faum7f8 msse-intel:3q2v8mzs0w msse-intel:n40yyisu9j msse-intel:zxchzrnlrs msse-intel:utxjy8hxr3 msse-intel:xl59pox5ak
    msse-intel:gfvgothel6 msse-intel:sdwubc8jm2 msse-intel:hyvbsv81ys msse-intel:2cwndaq4g8 msse-intel:f5f57n01bp msse-intel:kmtmcvag8g
    msse-intel:1jasoogxh4 msse-intel:8y91spfyaa msse-intel:mv8zuv4jrm msse-intel:ek5wwsyaxr msse-intel:c78aa591zd msse-intel:32gtneajpd
    msse-intel:3mz7pl1yak msse-intel:e4mgp85z05 msse-intel:puii70605k msse-intel:1jnc89zz1f msse-intel:ff578anavr msse-intel:ekvykymikh
    msse-intel:a5ea86smr2 msse-intel:p2pggqi3na msse-intel:7qnnpefxzk msse-intel:r6cngeycdg msse-intel:d950yeouzm msse-intel:ltrhxl4s2n
    msse-intel:ew3p4z963a msse-intel:8gr06dhrqm msse-intel:yzvvwuwjph msse-intel:kogr97ep1r msse-intel:u19agpc2od msse-intel:p99ce3yd8k
    msse-intel:lqxj9gzpjx msse-intel:g4j6g3856m msse-intel:4rl74u4ng8 msse-intel:6fthxh73hz msse-intel:0y7lth0z7s msse-intel:arfpyr82tt
    msse-intel:1jwreb97my msse-intel:3s5v87v1k2 msse-intel:zikcve4gms msse-intel:drqhiawoco msse-intel:bslrvka2td msse-intel:19l7bxh527
    msse-intel:xfd47lnigk msse-intel:3yuel38ptj msse-intel:nh02kjekfh msse-intel:aov3apmu3a msse-intel:lqex8iwryt msse-intel:3w282jj7ap
    msse-intel:81zgixm0w7 msse-intel:ljhv71mwq6 msse-intel:dsyczf4p5s msse-intel:y1lkf16tq3 msse-intel:0clu08tjc1 msse-intel:ahdd5b5ob6
    msse-intel:p9p3gu4wqa msse-intel:muaj2on6ty msse-intel:y7jmwzi3sp msse-math:cwqyfkrkb4 msse-math:nlr7az36dh msse-math:4qyjgoqdmc
    msse-math:p8kr5775a8 msse-math:qdm4egm8n0 msse-math:xbkpalfmel msse-math:wnbad61952 msse-math:0wp7zcgm7m msse-math:of2wosffif
    msse-math:hypyobpbh7 msse-math:t7202drvvz msse-math:ddd21ttwec msse-math:h2jitcv48x msse-math:zydw5953pq msse-math:2hquvo5fa7
    msse-math:xbsnqi7ymo msse-math:93u8q1tuqa msse-math:2jt6lrowmb msse-math:1z5l8vrb3i msse-math:4iannbdgjy msse-math:10mbd9he6o
    msse-math:xmjhkf1ulc msse-math:rnx608o9q7 msse-math:a1vngny3va msse-math:8qf2bd67kr msse-math:pvx1xmexlg msse-math:rrh61r0vl2
    msse-math:l3tdpidmj3 msse-math:3uatohp0lm msse-math:cfjm2rf8nv msse-math:pq0um5jmey msse-math:sd4gkf15h7 msse-math:0plnhviats
    msse-math:wbfd3g6ubx msse-math:j4zq6he7r8 msse-math:s81w31lnjh msse-math:ig4zin45ho msse-math:c7ljjwihp2 msse-math:4tplnff6gz
    msse-math:i1hez8x2a3 msse-math:uxjxtpsb1c msse-math:ktzwszkq00 msse-math:1rcphzhqin msse-math:7d18fmhnz8 msse-math:uude4popgq
    msse-math:c5efnv6p7z msse-math:1ifdb49fun msse-math:4cxpepfpjv msse-math:9zgaba2hiv msse-math:z2y9jn524z msse-math:g3x50jqxee
    msse-math:24j7a326ms msse-math:xzth2mm8la msse-math:q0c6luwicu msse-math:cks5vidam1 msse-math:fcbt55ucut msse-math:yo2nq1fxdq
    msse-math:rhu9ckfrl9 msse-math:abzcmtq94x msse-math:v5p5v2oxlk msse-math:rcb4xcobrg msse-math:pcis5o3tre msse-math:bizq82jyel
    msse-math:fyzyu3tqup msse-math:zez95kbl7b msse-math:d7h8i7385n msse-math:opx2dd3ebt msse-math:sbwbkrbejq msse-math:xt08aknt7y
    msse-math:ltdy1wv8qa msse-math:9xmr1twg00 msse-math:5zoc4iy2vl msse-math:xev3gjaiwk msse-math:x04tiz6hgs msse-math:ujmd9e1jy8
    msse-math:ej6ednh3fe msse-math:lt8n6h6uhg msse-math:j9uuawyuxz msse-math:5inpty4wt0 msse-math:9do982bt44 msse-math:ik8expyl8q
    msse-math:2129ubzvhu msse-math:ivcnasrat2 msse-math:myllyy6m90 msse-math:j1kgkqdelw msse-math:gbzwqzmne1 msse-math:56yd1xxsfv
    msse-math:hp4crxbn15 msse-math:w3xaooetsk msse-math:4yw3nrqibx msse-math:e05sjjw7rd msse-math:4htygmybmx msse-math:h2b9yjwgb6
    msse-math:iwqnc04f7l msse-math:j0f20o18iz msse-math:j5lt4yvvhq msse-math:5ooljgu9j5 msse-math:6nid3i9a10 msse-math:5xaxxzy5yx
    msse-math:oorrnrhlcy msse-math:ktcu1r16px msse-mr:20smeoftzv msse-mr:dut5k8fsrl msse-mr:tooick6msm msse-mr:5rlylevdtg
    msse-mr:tdtl64355y msse-mr:tttacujkeu msse-mr:y6xo5m9jno msse-mr:7rzvhm8zyj msse-mr:psttwagnt0 msse-mr:kckhfbhqt6
    msse-mr:7zlk0ec2xu msse-mr:c3sz1k5wyc msse-mr:3u728ram94 msse-mr:2wx7xd8zjm msse-mr:sn4kkeh7b2 msse-mr:mxkv8hlax6
    msse-mr:ir1non3and msse-mr:vjurbwkicn msse-mr:yaf1nte2n0 msse-mr:64vzf0jyeh msse-mr:bzmxy1hi7k msse-mr:ushg78c6gn
    msse-mr:05dcug085f msse-mr:o76co5lpee msse-mr:h58z8usob2 msse-mr:q0h0nktufl msse-mr:gfvrxjvlld msse-mr:2t7cuc76rz
    msse-mr:ogfl4469xt msse-mr:gfpcaq7p29 msse-mr:qzzpiqojo8 msse-mr:2wy0692wpb msse-mr:gkfy1xjddi msse-mr:eiq7f9eu9x
    msse-mr:8oec0ey1i0 msse-mr:3arxed8v28 msse-mr:8yzj2lwj9i msse-mr:4s0a36gqmp msse-mr:j48iorb2wr msse-mr:crrx0u9sm0
    msse-mr:z6sc5zrwxv msse-mr:4w6aja2z6s msse-mr:xtoea0vyal msse-mr:7ftral66ue msse-mr:5n0o2efo11 msse-mr:jh7h64s97q
    msse-mr:sa5ewwffqi msse-mr:4rygr8p1up msse-mr:ubwgamlc4c msse-mr:9f6refma9k msse-mr:vw5edbdc6d msse-mr:94qm17j7ng
    msse-mr:3cg4xmm92y msse-mr:tkjow5eorv msse-mr:qsa66pdxrp msse-mr:0u4yfswuhx msse-mr:fta34f06vt msse-mr:kdbe8k46wz
    msse-mr:9mww26xdw1 msse-mr:gi544wtm55 msse-mr:j88t5m8du9 msse-mr:biat1r5jlt msse-mr:q10c3ct30u msse-mr:lges4fvr7d
    msse-mr:pa6sqpeyyj msse-mr:fmvpk606r0 msse-mr:7ygv611s42 msse-mr:bslc11wwuw msse-mr:e9zld5o9kj msse-mr:u4xm3ve3kc
    msse-mr:dyqaz3d10p msse-mr:a4xz4dliu6 msse-mr:7qbik0bk5b msse-mr:5446r2zwec msse-mr:rhb4qrzf5l msse-mr:y56wlyx2ps
    msse-mr:qzg1ti9sg3 msse-mr:rw3i4ktxsz msse-mr:5kwn30itxd
  )
  KD_2017=(
    msse-en:sub0qce3gp msse-en:6vpaykzu06 msse-intel:n0zdtdosob msse-math:d7v6mk6g0d
  )
  # 2018: 410 + 6 = 416
  IDS_2018=(
    msse-en:vi21dt56ya msse-en:jr581zs1gi msse-en:tzg0i606iy msse-en:hi0phm481q msse-en:7eph0pn0x6 msse-en:srtm9ppj9n
    msse-en:64etufi64z msse-en:ep1nc67deh msse-en:sor3xopyiu msse-en:k0zcbht4tc msse-en:83dtz8nym6 msse-en:0xfhymya1a
    msse-en:br2dluqlhq msse-en:xa51qae011 msse-en:owvh7grcyc msse-en:4h4w68ajlp msse-en:0qxx7x7q7w msse-en:2bemoizkzz
    msse-en:6lpjtfrd2h msse-en:tn72gdb65z msse-en:nw3cr8jp1h msse-en:hy661j4r1c msse-en:2mshqku0xi msse-en:yyvrm8ij0n
    msse-en:0uxba8x7j3 msse-en:4uqjmxyz6d msse-en:l8scorgqfs msse-en:rt0wq9oycj msse-en:m4uf4zzzcd msse-en:b1z53nemw1
    msse-en:5jagdmqk7t msse-en:xgzjovnh97 msse-en:c38sstpp73 msse-en:6uip10903u msse-en:95hrfp27wn msse-en:hk34zap0mm
    msse-en:v93658pmo2 msse-en:tc5snaeb9t msse-en:a111l0xvz6 msse-en:ajbspmy7xt msse-en:bnj5lpbqjq msse-en:sd0h0x05nx
    msse-en:3d89z5tda8 msse-en:yk6uwqsffb msse-en:atbtvg0y7j msse-en:94slxejmpx msse-en:qkw5llrvw4 msse-en:d63cpemypf
    msse-en:bnzrbdliq9 msse-en:qmy6m7st2e msse-en:7kjrxyjyo2 msse-en:958yj2r57q msse-en:583w7ksnbl msse-en:yo4jviwu8k
    msse-en:e4813849vj msse-en:1ljg4a3xdg msse-en:5h876q60cu msse-en:g5382wrjea msse-en:mxgcs6ndcw msse-en:39yjwghvh6
    msse-en:74hltr5hiy msse-en:veov5fg524 msse-en:wdrq4tmud7 msse-en:qnejhn3x70 msse-en:ed0d7mbhql msse-en:a3lh03oxdv
    msse-en:kgsgbqyh3d msse-en:wtxz4lcaxb msse-en:tkk8ym2vu5 msse-en:ohe5vdmcp8 msse-en:k0qjlzbavv msse-en:5n2u7o36rk
    msse-en:kehrm86l1d msse-en:y9aklf70m3 msse-en:rxgryzyajs msse-en:b0ea2stptk msse-en:c2w3gtectq msse-en:pvp9f9veve
    msse-en:cemvmaigjx msse-en:5mg6gpaivb msse-en:50o3aef6zx msse-en:52fttrb9jm msse-en:szy903pop4 msse-en:lqf3txrvgi
    msse-en:zktmvuxudf msse-en:kb3gu382my msse-en:jardvvazqj msse-en:eqcg1onajw msse-en:v4ath2ex4r msse-en:ut3asvearm
    msse-en:6n5rxmb0h7 msse-en:s0qosfjv5h msse-en:byxtwpdxde msse-en:pihypih2iz msse-en:q1xeiothx9 msse-en:soq08ek7ql
    msse-en:y91iishxq0 msse-en:xft82hf2nw msse-en:xh0ghot789 msse-en:et25i1p989 msse-en:y31i8ct6bg msse-en:er4q78zzjj
    msse-en:sipf1joxi4 msse-en:6hx8x3dfhq msse-en:gwfjmh0536 msse-en:kk1kmyf5b9 msse-intel:dt0ify1get msse-intel:7gvaqun2r7
    msse-intel:y7ua245fxm msse-intel:nobv5t0mka msse-intel:82oy2ugf12 msse-intel:jq4o1oll8x msse-intel:n2egxc7d8v msse-intel:l8yy7ljdc0
    msse-intel:rqxgyh25m2 msse-intel:uytuaj7vcw msse-intel:ccaqqtcgbq msse-intel:jym3t5oe5r msse-intel:z8blkxn0n5 msse-intel:197b5ig6xs
    msse-intel:5eml1yr506 msse-intel:786cn27t1v msse-intel:0hhxeq03p6 msse-intel:waqprr4azw msse-intel:gdb39hwti2 msse-intel:xpuqw8bwgi
    msse-intel:7noxqittp7 msse-intel:3nlytsmsfi msse-intel:yihmwmanll msse-intel:34movgv7tw msse-intel:gb6t98c0h0 msse-intel:34qpcqqo5s
    msse-intel:ur9xl7g62r msse-intel:vmwpk0dvjp msse-intel:fdvmlwtgpq msse-intel:ihp22ty2jj msse-intel:0i2ggsvo21 msse-intel:3ldiy8wox8
    msse-intel:hfail2e1jz msse-intel:0czb2xaa4q msse-intel:imnun8qud1 msse-intel:w09usn0cyq msse-intel:8z7fmaqzur msse-intel:o4nnnght5e
    msse-intel:7rrajyh20f msse-intel:pnoboe6rtv msse-intel:ig9bp3nigj msse-intel:qpuyzn89me msse-intel:qt8yape5w9 msse-intel:7z4owuditw
    msse-intel:ubx6vipvil msse-intel:e9rml3hf4g msse-intel:q8mnlqt1qk msse-intel:kev7kfgdjp msse-intel:2dugfbx106 msse-intel:tm0ocb7j0n
    msse-intel:j3v4410n2u msse-intel:ipola1sbuz msse-intel:x7bkj5ynp4 msse-intel:rv3t3kjzme msse-intel:xbuux6sha5 msse-intel:r7qtvm6vfz
    msse-intel:km0p7ednmy msse-intel:ixcvx68fko msse-intel:9fge2mw1t0 msse-intel:g45dspr71w msse-intel:mpc3urdiyo msse-intel:6w7wti90zq
    msse-intel:73xjc7u1il msse-intel:fo0pa63gtm msse-intel:nhcn120utj msse-intel:wzq9guak31 msse-intel:uvf06bjm3a msse-intel:83kperc7ja
    msse-intel:obtcdz0fc2 msse-intel:s4ppnmg417 msse-intel:kjhvq9hne1 msse-intel:81dtqoec0w msse-intel:yyytyjym8e msse-intel:m2wr94zu3k
    msse-intel:i5k6qb1vv7 msse-intel:fqzecv2ytj msse-intel:w4pw8obx0v msse-intel:vsji01frz6 msse-intel:nsaklkko4s msse-intel:hgy90eiwwu
    msse-intel:xobu8wg5u3 msse-intel:tdv1fh081w msse-intel:umpu4gwwcj msse-intel:6js9ddqm91 msse-intel:gvfa0oiava msse-intel:9v93fcf14j
    msse-intel:8sfz9dzp1s msse-intel:qsm8ljjimq msse-intel:pxhnuro25e msse-intel:si7r15wquj msse-intel:16fljk1fy9 msse-intel:sm3zok998e
    msse-intel:wyc4o0hjtw msse-intel:rh4jisy0tl msse-intel:4u7fnqxorh msse-intel:no5zv6m0ee msse-intel:uhsvgyzhhf msse-intel:8swy6i26fs
    msse-math:fg382lxbfk msse-math:9tl4sc8pxw msse-math:3v4d3bradv msse-math:nujijn0y3n msse-math:a3ybrnc0uw msse-math:o9mhnox58j
    msse-math:7j3hk3rj8k msse-math:0kanh8ag1n msse-math:kk5bsxui6h msse-math:aplzq6v576 msse-math:1g6i9eqo3c msse-math:pb9zrmibdz
    msse-math:16ylloqqr3 msse-math:cvqzidvcxz msse-math:6tzm3yxv5k msse-math:na3ps3koie msse-math:hbs9vymw1c msse-math:2bjw5mvv6t
    msse-math:28poo9fyvl msse-math:ra3l9zv69f msse-math:lpqz1ahu0q msse-math:j0wwmkjfsw msse-math:f3li7nr98c msse-math:z3wglmisxz
    msse-math:vjwuxask4k msse-math:2qpxamwl6h msse-math:eks46uwug1 msse-math:l7xkvkxdy1 msse-math:6xl0jwm5ep msse-math:8a06sn2qqc
    msse-math:q4v82ulpin msse-math:yv8vqxfwsu msse-math:j2g3vk9a3y msse-math:q5auw5g0j9 msse-math:4193dhjyuh msse-math:6mdxvhue55
    msse-math:w2dvr58e6f msse-math:m5avgafqrr msse-math:jbrlw7u0nz msse-math:j10lcye238 msse-math:omlfy4j5u1 msse-math:o0elozczal
    msse-math:vszt3ohouc msse-math:khrphhsbii msse-math:xombtcbp86 msse-math:vmhdl34itn msse-math:iy6abpfwde msse-math:y8om0nkij7
    msse-math:3qo7br9ikz msse-math:hpjttbt5yu msse-math:1jwshqtawd msse-math:zo7zniwnmp msse-math:l4xkxh5s7h msse-math:e1y81suw0r
    msse-math:q7b5ldkwou msse-math:0iee8mftum msse-math:e5qls4hwyi msse-math:cu5rfqlc2l msse-math:sihaafx61h msse-math:p8kijyu8ah
    msse-math:esbkvwrki3 msse-math:iyhl29tji3 msse-math:lyvsyq6f1f msse-math:ilx14674xp msse-math:c62dqhywfk msse-math:2axn2w29y4
    msse-math:z4kiboj4tp msse-math:4ztxkqeozk msse-math:rallv78k9n msse-math:y1o8nwdjcd msse-math:bjkk41d0mv msse-math:nxbgkhya89
    msse-math:1yeiyrgmes msse-math:90ejc21oya msse-math:olrzjxysb6 msse-math:6xvg29m2ow msse-math:piyw1t6nw0 msse-math:fp2l3ttn6l
    msse-math:p3yzce4x4i msse-math:7jboonxwpc msse-math:o7zwz13v6r msse-math:9vlxnao6tj msse-math:0oky8z21a9 msse-math:6omi20xpoc
    msse-math:vwsvs91yjq msse-math:ut9ogah7v1 msse-math:d1ylk2al0o msse-math:9w8m40iuwb msse-math:ra6icxzpcq msse-math:y9qkbefs4p
    msse-math:h7u4s9dpuq msse-math:2sjj7qewuw msse-math:jxvuhd8br2 msse-math:zhle0d21oy msse-math:0pgo0uixsn msse-math:glj1h3n7p2
    msse-math:xwcxugi1jy msse-math:k6ka91rk0g msse-math:opw40z1o6h msse-math:lysv6jw4l0 msse-math:9e5zrqwdee msse-math:dm481uz4tp
    msse-math:mxg8s40awj msse-math:6igjwygay4 msse-mr:lamdreno4y msse-mr:2qvxujdwhp msse-mr:ir2o104ezn msse-mr:e9mvzs3q8c
    msse-mr:mbpj0p29ru msse-mr:tn4xnk6w3x msse-mr:mye6121b16 msse-mr:y03qera9ef msse-mr:uk89kw6b96 msse-mr:ql76i1unkm
    msse-mr:vvbzrbvcbt msse-mr:7bhepryzk9 msse-mr:96x1y75pw1 msse-mr:ugeua9k0m2 msse-mr:dxpvfvf233 msse-mr:wv5fckgyq4
    msse-mr:42fetbp8yt msse-mr:3y3t1m0j5b msse-mr:vebtr28hl6 msse-mr:y35ai5ipxi msse-mr:59g4uwx5da msse-mr:5oej9976zx
    msse-mr:949g48wrdv msse-mr:sazotedc35 msse-mr:672a84bxhx msse-mr:igoflxfhc2 msse-mr:kpkeuc7x04 msse-mr:1xuvrzmja6
    msse-mr:04rpw4n1xb msse-mr:jklv9s5r7p msse-mr:cqtcfvbaam msse-mr:h0nknzexq7 msse-mr:owp86jollb msse-mr:p7s3i0gbdg
    msse-mr:wxsckr3a4b msse-mr:3t4eavgpw4 msse-mr:oxeh8ry1fj msse-mr:becbkhd2oe msse-mr:n4ctip8yd9 msse-mr:ymm2o2odka
    msse-mr:i53t351f3g msse-mr:uf15o1pj1o msse-mr:bmb0f6y4c2 msse-mr:tw1jb725jd msse-mr:3sgks24u4q msse-mr:fo4q2pj5zt
    msse-mr:01rt0ifh6v msse-mr:rdpo9pjenq msse-mr:emowv9u07w msse-mr:dm5yorshdy msse-mr:1roi9hwnya msse-mr:jpgmfucu10
    msse-mr:x7jta6chhy msse-mr:5v6dmq9kie msse-mr:bf7d0fyukq msse-mr:vwoi49dzxy msse-mr:9yahdh7dde msse-mr:jtlnjj7l0q
    msse-mr:3shld1ly90 msse-mr:0a8iuwq6ow msse-mr:ds607xtstl msse-mr:g5hodwrbne msse-mr:hz0ksdjgs4 msse-mr:kvd1ayl6b5
    msse-mr:hkzsbo9rdt msse-mr:0fk6z86w9y msse-mr:72vy9oeu4r msse-mr:uojgp4h937 msse-mr:pur2m1f2xr msse-mr:e95is5iqlx
    msse-mr:o5mqnr7gtg msse-mr:r1di0csi8f msse-mr:zx3p6pjys6 msse-mr:p6iqnc6z9u msse-mr:85pt9bxfci msse-mr:mf4du7qqjf
    msse-mr:yn0sdwoa5k msse-mr:c769kudzty msse-mr:dova6ptmy2 msse-mr:3plc411uw0 msse-mr:u4lrgbkxun msse-mr:i8umuogf1j
    msse-mr:47lgz6auw0 msse-mr:8vihopw4y9 msse-mr:o2cakhmfbt msse-mr:w0b8t5hl7q msse-mr:j4ipo9b4ut msse-mr:ezdgaac1yd
    msse-mr:epw7ncvijo msse-mr:auoe5fkldi msse-mr:ufz0jgl9w9 msse-mr:tophobb2ge msse-mr:8rvegeiiq3 msse-mr:j7udnvuz4l
    msse-mr:fnmxxr1ej2 msse-mr:w6p4shyldi msse-mr:27owf2vusw msse-mr:y9cqz2f6w0 msse-mr:u3p5q3j9e9 msse-mr:xfchsgqqfn
    msse-mr:sc4vfgwttp msse-mr:idir3rra11
  )
  KD_2018=(
    msse-intel:62ds3y38ey msse-intel:scivcyuoc5 msse-intel:jzekgpgh9s msse-mr:9xi6j7lpe5 msse-mr:o4kft8t0jz msse-mr:2s046ci4sd
  )
  # 2019: 415 + 12 = 427
  IDS_2019=(
    msse-en:b4unbh74h6 msse-en:6mg46pfbzr msse-en:os2772kl16 msse-en:1976k74jca msse-en:9fv3bcl3dy msse-en:qgmsspp73m
    msse-en:p7z5w0aprj msse-en:tnzf0fn5f9 msse-en:oi805mwr0q msse-en:rpy2xcwf1t msse-en:93ilaqfhy0 msse-en:h1nn8xizg7
    msse-en:egorlwwdt6 msse-en:0fuirhesia msse-en:zfg6ruz5cc msse-en:gr1zrnkj3h msse-en:5wc3a258m4 msse-en:r5ol2lmm1f
    msse-en:vh6ybbxg0t msse-en:at3bpr1pmn msse-en:kp9qrgj26a msse-en:drpwgaed8n msse-en:f1gx55wp47 msse-en:k0b1oswlqd
    msse-en:gazn6do3v1 msse-en:k4q7tzrelf msse-en:ygjipbnrbw msse-en:3ogxjycw3o msse-en:lxmcggfb6k msse-en:1vpxr3g5kb
    msse-en:6s8239aadf msse-en:q7duhk177e msse-en:taddfl9uv7 msse-en:ejzy9l4t08 msse-en:he5t0cwd5d msse-en:fgu337yo7f
    msse-en:wr24i6dz0q msse-en:r3iulyak2n msse-en:keavndpxp9 msse-en:4yq63fdabl msse-en:8g6t7p4olg msse-en:ar4aqyo48z
    msse-en:mkuo5848hq msse-en:d5eyr9s7ia msse-en:h0gf7llvyb msse-en:rdxs6f5e8v msse-en:r1j6rznhn5 msse-en:xh6ytugw7a
    msse-en:0g3zppwug1 msse-en:5blktk2xbk msse-en:8wbcvqatj0 msse-en:wwkp36ekkk msse-en:u7rdsl7e4v msse-en:tq3ftlbfmk
    msse-en:08i51oz6mp msse-en:s6wmf1gm1l msse-en:ffqod11loh msse-en:nckwyy0jkb msse-en:snp1igrzty msse-en:6tnxgk0mjn
    msse-en:c10vhw3p4c msse-en:0viokqhto1 msse-en:5kobtgz66t msse-en:1nudxvq0ff msse-en:tpfqj2xojg msse-en:idknc4c2vh
    msse-en:g88a7ygvb0 msse-en:f6kt44upcn msse-en:6vazg98847 msse-en:sbyizrepou msse-en:ml5dey63xq msse-en:j10a1w7dgc
    msse-en:vqlmqve2ri msse-en:2bxal61i6p msse-en:7oomyovjft msse-en:2095et27w2 msse-en:f5iyfs5b30 msse-en:qvt5stqatn
    msse-en:h6v04gnrnj msse-en:1g6hcp9gkv msse-en:1xed7qtksn msse-en:hljscx2zuz msse-en:u7r01yzuw7 msse-en:idcqg4mc5x
    msse-en:yzve2k6zzf msse-en:hh6qb2qx7e msse-en:gypp82rru7 msse-en:xegun2oaxy msse-en:mqw8168k08 msse-en:7toav451xx
    msse-en:m724g8myrt msse-en:hjho3dmwft msse-en:7a9927vhu7 msse-en:ptnoba0368 msse-en:c03wibaqg4 msse-en:edsv3d9790
    msse-en:0gjoauafsb msse-en:sfhpm59vvo msse-en:8dlaeic3rs msse-en:2q0rp70d52 msse-en:62qwew0o69 msse-en:wql15bjhyj
    msse-en:lfq4s0wi5p msse-en:tlnhoehkee msse-en:a20uid789v msse-en:6a75bdkrda msse-en:tcs7sy94ne msse-en:k65curkyq3
    msse-en:xvvc70vyo7 msse-intel:p2qrx0n023 msse-intel:w0p6iu4kwv msse-intel:mudyhdmqsj msse-intel:8vzq2fiq4w msse-intel:rn46hhki7t
    msse-intel:11cls29b6k msse-intel:ewopedscvd msse-intel:vbd5b8381f msse-intel:fl2qd7daqb msse-intel:47epiiv77a msse-intel:wauauhozpc
    msse-intel:dposifpmhn msse-intel:fnr8chka3d msse-intel:2npzqk9mlr msse-intel:00yuvczk0d msse-intel:peyy1tpry7 msse-intel:d4t6esgmay
    msse-intel:cmqf4opv7n msse-intel:i7uyqq5v1q msse-intel:5l1zc31twg msse-intel:6o7zwjer6g msse-intel:i23w0y83d2 msse-intel:vx0r6qbguo
    msse-intel:81vv1sf3xn msse-intel:awpnp4is3m msse-intel:0dyrl9ujub msse-intel:lwyj3v57ch msse-intel:hwhipz9run msse-intel:3kk4bdd71f
    msse-intel:r81jwm8k3n msse-intel:r4uew9827x msse-intel:l5n0zlcqvr msse-intel:6xz2421s0f msse-intel:dm5k3n7ldd msse-intel:om3e5b4vgi
    msse-intel:7raa4akeve msse-intel:yvykl40eph msse-intel:3fiqf2pngx msse-intel:7frgq56ijr msse-intel:szv45d89ad msse-intel:vrw2yh7fs7
    msse-intel:jn1a3j5q3m msse-intel:mqdblzupqv msse-intel:cqfvusgfpy msse-intel:fnirfjokyd msse-intel:6278fwd9pv msse-intel:y5ik116t5q
    msse-intel:i2qqvd5pqi msse-intel:hc013gy0jj msse-intel:mtr42ae9gl msse-intel:y8lftixy73 msse-intel:j0yirl9f67 msse-intel:cyeewog8vy
    msse-intel:2itdfpf0l6 msse-intel:kw7986xe4d msse-intel:f2id4s3tea msse-intel:gtplzoiqyk msse-intel:zo2j3y025l msse-intel:rv1ogkxnrg
    msse-intel:gju4jmotow msse-intel:zkigwxcq86 msse-intel:omteg7tbec msse-intel:36r9ohm0r3 msse-intel:eee37ond38 msse-intel:w9e3acew0o
    msse-intel:3fubrytd57 msse-intel:8g5o2nxeh0 msse-intel:cew0f5njq1 msse-intel:sr27z93x99 msse-intel:ufkfs8mf7d msse-intel:e6i0kt06f3
    msse-intel:0r8tzj1l86 msse-intel:846pakxdha msse-intel:o0ccohznvk msse-intel:fjjw9yttwm msse-intel:8hgu5q5eja msse-intel:6pd2ywja80
    msse-intel:l5yg1a1vug msse-intel:99fa2ejafe msse-intel:ikzzt4loje msse-intel:ygdxckpf0w msse-intel:k6z8ur4hgq msse-intel:5sane7s40r
    msse-intel:ikgy0o7ijv msse-intel:ja5e6eanno msse-intel:g9qw8kusp9 msse-intel:h4oh6b9qjf msse-intel:hfz8mevrnv msse-intel:5jqiqym54l
    msse-intel:qpt3c34xfh msse-intel:54qs90omb3 msse-intel:aih8fbd0se msse-intel:m6a79na052 msse-intel:ytm3zwl171 msse-intel:rcobtkrjcq
    msse-intel:3nt6xojan4 msse-intel:d0mtses9fl msse-intel:dtjy4ytg4e msse-intel:6o7t09m02h msse-intel:c2oeuto832 msse-intel:367uje9sj7
    msse-intel:eqx0ymtp1u msse-intel:1us34owb99 msse-intel:cj8uuz4xje msse-math:i6veg4kssi msse-math:rvv7nmqqqv msse-math:8tmoyg9u58
    msse-math:9xbi69oazf msse-math:mc8vsyf8py msse-math:n0el8epxae msse-math:rk4duofqtj msse-math:8rez78q504 msse-math:nj58zi3ou9
    msse-math:c1p0tg995x msse-math:swqcunjl0x msse-math:gb7mfbz7ao msse-math:jwv332v5fq msse-math:za5zji87qi msse-math:ahf2ecnxe2
    msse-math:69m9w0jy5a msse-math:olav37hkux msse-math:gn7y8f1z6d msse-math:z21dxzetbg msse-math:aba0uano2y msse-math:xvqo4ikpqc
    msse-math:i4avo1mmjh msse-math:g02rqtpy26 msse-math:jxm86p417x msse-math:5pp69t43hz msse-math:dkaj2ba5s3 msse-math:hv2y4mpqxr
    msse-math:y1vn16c1yj msse-math:8x1ubmwnaj msse-math:uwrz5ktodg msse-math:t4r4ezxh6r msse-math:ern0xibbo9 msse-math:wgux8d0ux5
    msse-math:mjkgyib361 msse-math:22lxhe1foy msse-math:fojbaas7g8 msse-math:fy37482hyk msse-math:ndzim24fbg msse-math:wyz5fpcxe1
    msse-math:zlg80uuzr4 msse-math:yckn5istpb msse-math:bqrqbn0sgl msse-math:rdchmycr8n msse-math:o2x6su3u4r msse-math:2doq1tm84l
    msse-math:6h2ckzhvkm msse-math:tzosqv844a msse-math:lyi5rdmj9j msse-math:e14bbr7kjh msse-math:1e1z53sb85 msse-math:yasltvc3g7
    msse-math:79eejy90o1 msse-math:mkmpjg0xpb msse-math:xfvpz4mdjj msse-math:s47fy0z2mu msse-math:fxwg004kjb msse-math:5jcncjh9cz
    msse-math:aifvxfzavv msse-math:xkxmy6a6lc msse-math:v2u2jf8r0l msse-math:jmf51zy32i msse-math:lllmm07r37 msse-math:bgajuchhj9
    msse-math:ah0pa0bwa4 msse-math:itj3b46v6t msse-math:gxirjv2cf4 msse-math:c0652uti30 msse-math:dx402w5mmh msse-math:15d212wi1z
    msse-math:ln648tbw7b msse-math:fxwwgwww8i msse-math:3a2lpjqvkn msse-math:tm8jbwd38y msse-math:jwii9xv1sd msse-math:0fxsy2h1ew
    msse-math:yw40ikisao msse-math:lf362g59zy msse-math:99cu492mjo msse-math:hqlbo36rn7 msse-math:vyomubdb0n msse-math:8wt541uofq
    msse-math:6czgif7x6e msse-math:lrc3m2dutn msse-math:z4l1p78tv7 msse-math:0ydxsrx7j1 msse-math:f9bqcge8mo msse-math:86ufd5cbvc
    msse-math:wwum4d8bq1 msse-math:t41vyxpael msse-math:a1jw9bx4mk msse-math:jo60b2gia3 msse-math:ylbzopmmgn msse-math:roh44ijkyo
    msse-math:qs676l4wva msse-math:6dqlv7dzom msse-math:10ualzbrag msse-math:c95txy8fpq msse-math:n8rxutg8ip msse-math:004a3d1478
    msse-math:tk235zds3e msse-mr:yati6xuf85 msse-mr:i5pgq2el1i msse-mr:gcth58ek56 msse-mr:ks3e2r6bev msse-mr:okqnu990i3
    msse-mr:ggo6fl3lvs msse-mr:7kfm48j4xd msse-mr:wmcan0jrrj msse-mr:acl3pbfzny msse-mr:vizkxv4of3 msse-mr:54ppax9sry
    msse-mr:s0hpjs4eni msse-mr:dc1twguzax msse-mr:in9ekpnxat msse-mr:csnrz1flm9 msse-mr:n06gc3noo3 msse-mr:ozbl4gb5mw
    msse-mr:2zqmeecfd3 msse-mr:dy136w5szr msse-mr:9qxm6n6skn msse-mr:4k9efhvd9f msse-mr:askchbz3um msse-mr:eb5twi5l8h
    msse-mr:wbavm2nyaf msse-mr:4qi735c0a1 msse-mr:g5lh5k6dx6 msse-mr:o3isy4deyk msse-mr:xgk2p3qkwj msse-mr:obin1m06r6
    msse-mr:ao5gw4lfbk msse-mr:ttr96x6el6 msse-mr:38j7synnb6 msse-mr:j9vmtv8pio msse-mr:whvx4hxab5 msse-mr:48a4j7wgfe
    msse-mr:jxvtbb7k9d msse-mr:yxfsmqx53i msse-mr:hnyr2pl55f msse-mr:spmkm24w2f msse-mr:32z16fly91 msse-mr:k8oq8gta43
    msse-mr:r29vfr0jwe msse-mr:fxpav86z5k msse-mr:wsptpq5voo msse-mr:wlyev1c5pa msse-mr:qcz7861sr2 msse-mr:utfekgb0gk
    msse-mr:ua9av64xcp msse-mr:hf4gzfnle2 msse-mr:rxl6hwlh4p msse-mr:zgl0t287qf msse-mr:hgjdn98zg3 msse-mr:rewf4vlyu5
    msse-mr:1gm8beptsg msse-mr:u2gndetlpz msse-mr:40r320mw6b msse-mr:64gshsvk4k msse-mr:zlkmst9x00 msse-mr:psb87rn2t6
    msse-mr:cq2pjczkgi msse-mr:o3bpclpath msse-mr:3iksdd2ivm msse-mr:pd0j21pihk msse-mr:yshuol3ous msse-mr:0f3kcz3iq3
    msse-mr:fr0rw4ef9v msse-mr:mkkxxg4km1 msse-mr:o2vzcxzf8o msse-mr:xxvff9sfgn msse-mr:m3m44zjinl msse-mr:xud03j6z9e
    msse-mr:xcpb3np9lb msse-mr:7klph7hiv6 msse-mr:nk3c8rjvs9 msse-mr:beyug3iac5 msse-mr:kxhmc19h62 msse-mr:z518dukh5v
    msse-mr:wbuvhqu62h msse-mr:r3oux0pt72 msse-mr:mdyzkis36n msse-mr:587q3e9crn msse-mr:cbwiaozvpj msse-mr:xnir8vp67k
    msse-mr:eu4d1cgowb msse-mr:hlpljd2534 msse-mr:f7k2ap9udx msse-mr:fpbd1a69l5 msse-mr:g36phum8cu msse-mr:ra53ba61om
    msse-mr:fqvidb9fko msse-mr:ij7n7viw4c msse-mr:zwyw20x2u8 msse-mr:wattnuwx11 msse-mr:25ssdkl3vw msse-mr:591pdedkyt
    msse-mr:2g5zbv672m msse-mr:xabrs4udiw msse-mr:hqguhqosuc msse-mr:z1g7dx0l1s msse-mr:hc47vt6tgl msse-mr:ec7npx3iks
    msse-mr:prr9xy8o9o
  )
  KD_2019=(
    msse-en:c34fmalrzb msse-intel:0idijz0yza msse-intel:j0ezx55f6u msse-intel:2bju1pj75y msse-intel:ycjdluiws8 msse-math:fgc8hqty0j
    msse-math:zepge8li2x msse-mr:nsow9f12c5 msse-mr:q7466hfir5 msse-mr:xl48uq64rp msse-mr:y6m8nnwtkx msse-mr:zxta3k152v
  )
  # 2020: 206 + 3 = 209
  IDS_2020=(
    msse-en:uff41hy9tq msse-en:da25anje57 msse-en:evbng2qx8e msse-en:0gfjf7z2ny msse-en:qujmlu6e09 msse-en:4svnoe8e4e
    msse-en:2ymjrr86bd msse-en:fpa6ghqbcl msse-en:bfrej1dxse msse-en:425948j92e msse-en:x4vw1kk2mk msse-en:6q54h8htdq
    msse-en:ngaviudgi0 msse-en:9qv5uxww2c msse-en:9rdekyag9a msse-en:0wlmd11mez msse-en:ui9pia7xo8 msse-en:qcwfdbtdti
    msse-en:69imqeoudq msse-en:9z39ir6dnl msse-en:0lcq8b2t2e msse-en:hzabocn4qb msse-en:bpdq4r887o msse-en:5a6naererk
    msse-en:lazr6wi3cx msse-en:t8vgt8up5j msse-en:aee1ydrr7i msse-en:yca7j5er21 msse-en:vn9tbbrriy msse-en:ngw955edrz
    msse-en:o0htu3m7yo msse-en:g2brmuahrq msse-en:rl5z1fm8ef msse-en:j22rcrbapn msse-en:r3d33y705p msse-en:4dvk7pksjc
    msse-en:dp1shcnv2q msse-en:3uoyl1zdvl msse-en:b8nltn194l msse-en:owapzvv373 msse-en:ukn1aelsxu msse-en:8edafi86f6
    msse-en:zzksigt6j7 msse-en:0sdoltt8lw msse-en:gxry5dwwsc msse-en:6qbzko2x2p msse-en:995654jkvz msse-en:27undxjafo
    msse-en:wu9nle43ph msse-en:zp5k6w34u0 msse-en:q2tzxll3jt msse-en:72l51lxb5e msse-en:3ycdmhizj6 msse-en:i8kq9tgifj
    msse-en:64odqde23t msse-intel:90j6s3th4j msse-intel:5nrkbq1el0 msse-intel:1k1ru6f7uo msse-intel:6ruadda480 msse-intel:m6dtf2msro
    msse-intel:zer1p4q43c msse-intel:4t3izz4qyq msse-intel:yw4cre3sod msse-intel:0j9smzldgb msse-intel:5x5p43gx6p msse-intel:inc0ud9rbu
    msse-intel:qmr84g8d16 msse-intel:pcw7zon132 msse-intel:5uveavdwrc msse-intel:okra1nl9tn msse-intel:1bedqb2wdj msse-intel:eu9w37jgdm
    msse-intel:zuh0emapi9 msse-intel:x6epknwnwn msse-intel:105456xebp msse-intel:s24fj102u4 msse-intel:rgn11y6xoh msse-intel:s4x6m2ops0
    msse-intel:u1arlx9buy msse-intel:wryoszh1cp msse-intel:ayixh5nphc msse-intel:sbg32pe5iy msse-intel:6squd2u6a4 msse-intel:6zs4ica1xf
    msse-intel:rudqtwwwmp msse-intel:84bzjww8il msse-intel:0mlyyr3ymj msse-intel:mofeb4ojtc msse-intel:n7tns2283p msse-intel:59ep3yy2dd
    msse-intel:70m2iflz9p msse-intel:ld33150xvc msse-intel:ifga50n82h msse-intel:nm2cmdbaen msse-intel:uwq6kmpyev msse-intel:o3127ovyc7
    msse-intel:rhfzq0e82s msse-intel:s9ycz5tm3c msse-intel:utmo3wtkpa msse-intel:cd2tpmjj9p msse-intel:hbq620o6wc msse-intel:5znq1i54wb
    msse-intel:ilnqqovp78 msse-intel:dr5fr8m4yt msse-intel:tpughr3qw9 msse-intel:dvkfirfees msse-intel:36zz4302nm msse-intel:bqf9nxntsd
    msse-intel:p9o1kcbnuk msse-intel:1ub1pde83k msse-intel:6isz4m4beb msse-math:0igy3033fl msse-math:lu3fhc2tcx msse-math:zo2n1xft6e
    msse-math:0wspkff5e8 msse-math:1sczm1tj3e msse-math:l9bfo00znp msse-math:9a2o3jz3kd msse-math:4afoxrcjjg msse-math:pmf6utwyh9
    msse-math:11wxnplala msse-math:41kqfy9pep msse-math:ohdeyiz178 msse-math:kfs5694xmm msse-math:nptmr3n411 msse-math:c44wxteshn
    msse-math:v41rsw4jco msse-math:skp78soh6j msse-math:c6n3xdvlwp msse-math:etmiws1x53 msse-math:2xcijazw7s msse-math:lk63mdevoq
    msse-math:tzmoivsfdi msse-math:5vbgsp8k1q msse-math:d7mr55u544 msse-math:zhgmzyph4t msse-math:u24l7k1jf5 msse-math:m7zjop9s6j
    msse-math:n6s72koj9p msse-math:01xh5djakv msse-math:8rk3dmpglf msse-math:o9itvamvrx msse-math:ibdyg9xm4l msse-math:jacpb3bhjy
    msse-math:xm25jrif59 msse-math:93mqk83qaa msse-math:0p23mmiisc msse-math:ztmz9ojcrl msse-math:8huzvdfxom msse-math:vgci2iwc7n
    msse-math:l3ndp2aiyz msse-math:jgf84yb59z msse-math:bfuzxsx1i6 msse-math:jmhfndzpw5 msse-math:kyabkst3rz msse-math:ydk12h1uh4
    msse-mr:x7awuu5lp9 msse-mr:uwnkc9zfo1 msse-mr:u5k78smrl8 msse-mr:odjwyd52m9 msse-mr:fav6z9na2p msse-mr:dlr0qfasw1
    msse-mr:korb9qs7y7 msse-mr:jfszweu32p msse-mr:8pc9mckngb msse-mr:8wc85vcngu msse-mr:5pjudc8y9x msse-mr:g5pg4eylkg
    msse-mr:oto6ldp0sr msse-mr:7yrjzq1e2x msse-mr:5g2glqvows msse-mr:dd8auyedzl msse-mr:g6jhr1ahtm msse-mr:qt19msm7xp
    msse-mr:yuog4oy8as msse-mr:4l5i42zwop msse-mr:m0yuc3mbw8 msse-mr:m94lhw2dzx msse-mr:subet8wmmj msse-mr:jz26fmfc2d
    msse-mr:f45apjwkqz msse-mr:54rtpjy2ab msse-mr:w1qks2d04b msse-mr:gjy8xnphv2 msse-mr:5an82tt2ce msse-mr:onv05kxujt
    msse-mr:4e2titrdvc msse-mr:dbe83ms9rd msse-mr:ctxjm30i7v msse-mr:2o8wc1jsyn msse-mr:2njxphzdsv msse-mr:05eqlgyugr
    msse-mr:mpqyhgyo4r msse-mr:5rtg4onant msse-mr:hgqprrntju msse-mr:gfivb2yf8f msse-mr:zgkd0h9t9o msse-mr:kgtccum3ya
    msse-mr:v711ez8yro msse-mr:l059pncy82 msse-mr:412ergwvb6 msse-mr:9oabr7bgug msse-mr:a8jiie5jvp msse-mr:uc64jrhrx2
    msse-mr:3ivhtxczdk msse-mr:k6eckvhqm4
  )
  KD_2020=(
    msse-intel:x9z39tib2g msse-intel:pelevqhrtk msse-mr:1ton8nhtye
  )
  # 2021: 421 + 6 = 427
  IDS_2021=(
    msse-en:ra7q21uxzb msse-en:km27kppx9g msse-en:ibzrp4j93b msse-en:zdk821o5kh msse-en:h2rzqb1jhf msse-en:daltygs5u7
    msse-en:n2rbochny2 msse-en:ybm0090vfn msse-en:cwz152qrzb msse-en:x5pxlq9a60 msse-en:mv2p5ipwrc msse-en:fppjohpte8
    msse-en:hyq6jsyqzj msse-en:jp9770oopn msse-en:s6vh6q5wd4 msse-en:zx7qpfir35 msse-en:nvhqs8woxo msse-en:gvg140bg1t
    msse-en:u7e7evl3z9 msse-en:ejpcemhdwf msse-en:h61xetuxum msse-en:kb31j40gth msse-en:2uud69wkbu msse-en:e624rj4tue
    msse-en:57425dinw9 msse-en:q0wae6ekih msse-en:prd2ri8jzh msse-en:abfv6a4986 msse-en:304ce7zlzs msse-en:39alioaml4
    msse-en:yjnsi5cznz msse-en:x60c6kwh8z msse-en:8gvx50du18 msse-en:qo7z1b6qm1 msse-en:fqpji0b0kw msse-en:d4bn8xb9fl
    msse-en:xjarc7a7yt msse-en:6ohazflrdl msse-en:5nkwcla90m msse-en:zh12jbwlkx msse-en:n16mgkhd6u msse-en:lpp7awjc7c
    msse-en:jzh5xw8sfb msse-en:dqtb40ma13 msse-en:g2xyitofca msse-en:r5vrnrqt5p msse-en:ct8rbptv7q msse-en:xwqp4uuovj
    msse-en:2lbpc0hey7 msse-en:d0ysj2gtsr msse-en:r6pdbk8wfk msse-en:g1l1i8ntik msse-en:vlq91a8yv5 msse-en:r6xgyknvn9
    msse-en:mupdmtvxro msse-en:dx0o4ydf8o msse-en:29b0gqed7o msse-en:s19r9qr6rs msse-en:o3zj2qqp83 msse-en:y69h1e5xg8
    msse-en:2z0nlwlg1y msse-en:ya87k4p6t8 msse-en:efw1ot6gsc msse-en:xvc42roxi6 msse-en:2zgvfiz4vf msse-en:fvnttq0bfv
    msse-en:fheprelox5 msse-en:qslq201z6n msse-en:rghyxk7gb0 msse-en:s3e9egla73 msse-en:dkqi3pv4q2 msse-en:hzinsycvmb
    msse-en:k0cz86k1p4 msse-en:4p7paheads msse-en:jmn9wsgws1 msse-en:ypwe3sa6sy msse-en:703fjkc1ye msse-en:1sm24hzdl3
    msse-en:qg02qernel msse-en:ya6sl33vpm msse-en:vose5nrtlu msse-en:nm26sfgo37 msse-en:v8th7uhrhu msse-en:bt2fhfhzh2
    msse-en:pwz0x29dc1 msse-en:e390sj3mye msse-en:484z06a5ba msse-en:p1muq5acth msse-en:ymrc51jfx9 msse-en:x4n0xfg0ee
    msse-en:i0zgtth6d3 msse-en:7hd5bkuvu2 msse-en:w7pl8ewz4f msse-en:64tsjcgoa8 msse-en:saqmhoozry msse-en:2b39vfoc26
    msse-en:xaanxa0k9y msse-en:gr2fwnzemp msse-en:51mf724uk6 msse-en:hj2tip9fim msse-en:e25kborc2b msse-en:b1mq9hv4m3
    msse-en:tetntzobqe msse-en:c832uql8qd msse-en:6ex0rfu4j7 msse-en:sevebpaf9m msse-en:59kmdp8qrk msse-en:lsi81epz4w
    msse-en:cywiayg6lz msse-intel:clr7aqid0b msse-intel:zllyx6u5xb msse-intel:m17or2yrn1 msse-intel:v5x9jm7d5t msse-intel:86viqdus0e
    msse-intel:ruo41ktlr4 msse-intel:q3st6q1ucm msse-intel:mw1wwode94 msse-intel:dj0bj9xro6 msse-intel:0me85plksq msse-intel:4uucszed8r
    msse-intel:4qhamgcdhh msse-intel:27v84aakjm msse-intel:nbna2sy7h9 msse-intel:0qz3mwfv7l msse-intel:xgdxrhhj7h msse-intel:a6mpw6sf1x
    msse-intel:6n1vqysms6 msse-intel:se69cn97uo msse-intel:k05wz88x6s msse-intel:ww01xo5v8q msse-intel:69qe132lya msse-intel:t7o7dume05
    msse-intel:ttu82qx99p msse-intel:r6ch0388mh msse-intel:fzdp029xtz msse-intel:3619sbjxxl msse-intel:l851q2ptqh msse-intel:5ubtuer1n8
    msse-intel:zhd8ly75b6 msse-intel:00zghw81xi msse-intel:mjvy2q2aw0 msse-intel:zbjna2kybe msse-intel:5qo2ecga4t msse-intel:6hlsrr44ow
    msse-intel:3xt1xcfkhk msse-intel:dox3k6l5ef msse-intel:4k0hi0v7y4 msse-intel:mcj2jrah0w msse-intel:1b79kufi7w msse-intel:zg1f1mln65
    msse-intel:1fgfydxrd6 msse-intel:7m2555v1tv msse-intel:fqc6wlcfaj msse-intel:9pktfqrt7a msse-intel:ylsgbx9uid msse-intel:zbokwz5qx2
    msse-intel:zhzli130g3 msse-intel:tpcxb9w83f msse-intel:782l9f8wy6 msse-intel:wshjrkdke5 msse-intel:gu8tz603cz msse-intel:ugddyhwmzq
    msse-intel:z0wfhmwdi2 msse-intel:uw8csboon4 msse-intel:aq8p2ih83u msse-intel:x4obop7sg0 msse-intel:x34b3gwl7x msse-intel:hhkwetxqgx
    msse-intel:lvxmvfr1il msse-intel:k6ug33ymeg msse-intel:hkosnw7nff msse-intel:t6voz2o2lb msse-intel:r7kuzfbvi8 msse-intel:ud7rq2lu6i
    msse-intel:sfrvom6leh msse-intel:yvjxpqsu1a msse-intel:uz18ehpkyf msse-intel:gamle6sgyn msse-intel:8sspns3fkk msse-intel:lncwpo9prk
    msse-intel:3xs8s89a3g msse-intel:kzhk6ybyp2 msse-intel:h6cxsa86y1 msse-intel:zo934fxh9h msse-intel:3rhyw5sfe3 msse-intel:jeowzi0mge
    msse-intel:7kv2d7vuvf msse-intel:mocz1pmq25 msse-intel:i0zqzjhmph msse-intel:1yskrw9sgr msse-intel:5fk08io75f msse-intel:7t5jmx4qu8
    msse-intel:sgyx5423qf msse-intel:ltulyn48du msse-intel:f8snur0o5v msse-intel:b5i84ez56v msse-intel:5r50ryvq5i msse-intel:w3k2ldolpr
    msse-intel:sdqfp8j0lg msse-intel:2a6glm14cb msse-intel:da0z3te32t msse-intel:du0mv4l6fu msse-intel:pk8cirhu5c msse-intel:xd02pi7stp
    msse-intel:18vm8qozqo msse-intel:o40zp9dcrx msse-intel:wg6x9ozjps msse-intel:dgne0bqzrp msse-intel:pe9sryte9b msse-intel:bxxjttg4ld
    msse-intel:bmtgnvlc56 msse-intel:y8rrk8kcw1 msse-intel:5obwsre4wm msse-intel:avazdusjj9 msse-intel:mh6iazz5tj msse-math:o6lq963fg2
    msse-math:s6gm8j5gg0 msse-math:mrosi15v92 msse-math:z17p7zel1b msse-math:828fsticss msse-math:opjz4omer5 msse-math:xd58adcx09
    msse-math:v1sx06t8kp msse-math:34velfxdpn msse-math:wiwyrth55e msse-math:rr0vzu2yhi msse-math:k1qo7ptu9g msse-math:06r0r5fr73
    msse-math:pr8eq1jp6d msse-math:01p7rj81qh msse-math:ffvonb4z87 msse-math:s454kb89k5 msse-math:t2quwpcisd msse-math:j7sllfqhy3
    msse-math:lwotykz6gu msse-math:5nlxaeno7o msse-math:7hpg6exdum msse-math:mmplu4x2sq msse-math:u504unzt34 msse-math:bqsismxph1
    msse-math:4du7ez2tur msse-math:lp17cwubjv msse-math:p7b7dv14ww msse-math:37qm1z7ass msse-math:linhn26eu2 msse-math:npuowyg1wt
    msse-math:rt9coxed99 msse-math:ghr1jd5tu8 msse-math:tig8ty83pr msse-math:v74wbyxiea msse-math:pt24ptdal6 msse-math:9ykcadb8pj
    msse-math:7gcuhh9p22 msse-math:w3f2snlqui msse-math:10cq5pu0ai msse-math:4tip1aa5sn msse-math:4yk6bbq2yw msse-math:48obcxj3u1
    msse-math:j1ktdvnrxh msse-math:1a5uh3tjyl msse-math:pps7lsyahi msse-math:qhy56nz93p msse-math:1zqs2cp9as msse-math:p0rbsde542
    msse-math:wlxruhwhwz msse-math:esf89osx4e msse-math:8b9uifkiaa msse-math:n5cx3i9z2p msse-math:l1hlwadqeo msse-math:y8c45wayn7
    msse-math:7zkqpo7x8h msse-math:tp76b2mtqz msse-math:9xv7949208 msse-math:v3uojc3e6e msse-math:5f987av99m msse-math:tddw7u61kk
    msse-math:7k3up7pqhb msse-math:9lr5n52kew msse-math:9d7kjkhxy0 msse-math:ketfqnem09 msse-math:g3s3s2us4e msse-math:pcp5uoi8vk
    msse-math:k6fzfzbl4u msse-math:46s4woihqi msse-math:qttszn7ypl msse-math:qmlsgo0h6g msse-math:0ofn7tnlkx msse-math:m089c1c1gg
    msse-math:5s94q9hcrk msse-math:fwmt48oos2 msse-math:8pgjurcgqg msse-math:29y8aafygd msse-math:gmlimycxyq msse-math:had2mrk3l8
    msse-math:o93ircotzo msse-math:drzpwer4hq msse-math:wxt4s4wim7 msse-math:uu54pjzk01 msse-math:n6yvdswqll msse-math:ztiny2rn1u
    msse-math:26c1nhdxr4 msse-math:4rg63sfasf msse-math:qq7b3y73cs msse-math:u3iu5cunid msse-math:nktrwsyj98 msse-math:tnn439sjgp
    msse-math:m2366x22kh msse-math:wsxedhekdh msse-math:3ysddbu1zc msse-math:t22473bkcj msse-math:96xgpf9wn9 msse-math:o3esaynuy9
    msse-math:j5bm1961j2 msse-math:wf2z5dd18k msse-math:jrmiqgsr71 msse-math:a75o5edd03 msse-math:ic0xd8mbhz msse-mr:na3iogcfyi
    msse-mr:iuqfy9hq3y msse-mr:js2rq6iqzb msse-mr:etekj1ayg9 msse-mr:v4gh7rh95i msse-mr:43987joor7 msse-mr:br4r7dhhvk
    msse-mr:zme3v96dxb msse-mr:33lfe2ea6r msse-mr:693akdmvj2 msse-mr:4dns4uviez msse-mr:8tjoaoekkp msse-mr:5np1asr3i0
    msse-mr:i3za5jlemb msse-mr:2srhpvryv2 msse-mr:875kq1qxut msse-mr:q1pupen7jb msse-mr:m58yz0wbwy msse-mr:3v50was2qn
    msse-mr:tepf2ffs13 msse-mr:1d8c15mr0l msse-mr:8772cmvzin msse-mr:i15er0xrsg msse-mr:zrxigw63om msse-mr:uq1qz4kxlv
    msse-mr:0u0dbhbxeg msse-mr:fmhjf7wgfi msse-mr:lpn9k121kn msse-mr:l39eongogx msse-mr:imeg7sjiib msse-mr:2h8dbn79z2
    msse-mr:p6uj88zgrx msse-mr:2v7yh0ulgi msse-mr:g053ar2c3g msse-mr:xj1a225iye msse-mr:zhrczo1hfp msse-mr:z4zmma2fre
    msse-mr:xh3zr4al3m msse-mr:s5qw19kn3y msse-mr:0g4pibv86m msse-mr:21wwkthw2j msse-mr:7zkaj2kkzm msse-mr:0650qxkufg
    msse-mr:48g2creyji msse-mr:c3p8bnau6i msse-mr:9s45mgfpgn msse-mr:xjzdwuyo4y msse-mr:5els1b9uzp msse-mr:hrjdnsot6x
    msse-mr:3014u5zpjq msse-mr:scgx9m6wpe msse-mr:8gqfi7mplv msse-mr:nfk66zn0qg msse-mr:5e72p309qz msse-mr:daf7ex6aun
    msse-mr:e9uvvdql2p msse-mr:zs87gzv2k6 msse-mr:q2q4amdvea msse-mr:99tkpd87gr msse-mr:1e7mrrif32 msse-mr:f1n38z6npb
    msse-mr:7yeurl2xxc msse-mr:20qymd7tmi msse-mr:rgi6nhj08d msse-mr:uuw9n17pn4 msse-mr:gvhokqn812 msse-mr:52x6a4b2ww
    msse-mr:ib6xydhgla msse-mr:v15w8ymrvc msse-mr:rbbs9ug2yd msse-mr:lg5f1lz2pr msse-mr:x98b914his msse-mr:c1h6pckg6b
    msse-mr:4i2x6befno msse-mr:s7b7i29a0q msse-mr:cqpjrzaro1 msse-mr:nvgppnjogq msse-mr:wjiwtqr0ul msse-mr:y37p7ijirm
    msse-mr:etckuwk8uu msse-mr:9xj4y6ivvq msse-mr:58mxrfh8wt msse-mr:phocx1v57k msse-mr:5v8e21nbx8 msse-mr:9e5zkdlchq
    msse-mr:bpn3uxlvmk msse-mr:ldcgdxxozy msse-mr:kzojrunwal msse-mr:2148j5o7y7 msse-mr:wlr3la1tdt msse-mr:lx7zykfb29
    msse-mr:cleeul8p6e msse-mr:rs00yy9ik2 msse-mr:afwxzb8sc7 msse-mr:jz5ysalgdv msse-mr:6z1bwf2qgs msse-mr:9cgycgtjeg
    msse-mr:etuszta3zu msse-mr:es9ezxjb5v msse-mr:k2765bcjqs msse-mr:x7jz3uho8n msse-mr:foonpvn2u6 msse-mr:od81q4c233
    msse-mr:rs3u2h6kf9
  )
  KD_2021=(
    msse-en:f63dylqedj msse-intel:yy2k5oq6at msse-intel:7umilcyaf7 msse-intel:850z9fat7m msse-math:ky8eooz3y3 msse-mr:f2415bi3i0
  )

  # --- find the main checkout: from the script's own path, else the current directory ---
  local start="" common REPO
  if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then start=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); fi
  # --git-common-dir may print a relative path; resolve it from the directory it was asked in.
  common_dir() { local d; d=$(git rev-parse --git-common-dir 2>/dev/null </dev/null) && [ -n "$d" ] && cd "$d" && pwd; }
  common=""
  [ -n "$start" ] && common=$(cd "$start" && common_dir)
  [ -z "$common" ] && common=$(common_dir)
  if [ -z "$common" ]; then echo "ERROR: run this from inside the SATPrep repository (cd ~/Projects/SATPrep)"; return 1; fi
  REPO=$(cd "$common/.." && pwd)   # common dir is <repo>/.git, also from inside a worktree
  if [ ! -f "$REPO/tools/review.js" ] && [ ! -d "$REPO/.git" ]; then echo "ERROR: $REPO does not look like the SATPrep checkout"; return 1; fi
  command -v node >/dev/null 2>&1 || { echo "ERROR: node is not on PATH"; return 1; }

  local STAMP NAME WT
  STAMP=$(date +%Y%m%d-%H%M%S)
  NAME="owner-approve-1721-$([ $DRY = 1 ] && echo dryrun-)$STAMP"
  WT="$REPO/.claude/worktrees/$NAME"
  echo "== Owner approval, old-format PUP/PSS 2017-2021$([ $DRY = 1 ] && echo ' (DRY RUN)')"
  echo "   repo:     $REPO"
  echo "   worktree: $WT (branch $NAME, tracking origin/$BRANCH)"
  print_spotcheck_reminder

  if [ -e "$WT" ]; then echo "ERROR: $WT already exists; not touching it"; return 1; fi
  cd "$REPO" || return 1
  if git show-ref --verify --quiet "refs/heads/$NAME" </dev/null; then echo "ERROR: branch $NAME already exists"; return 1; fi
  # Explicit refspec, so origin/<branch> is current even with a narrowed remote fetch config.
  git fetch origin "refs/heads/$BRANCH:refs/remotes/origin/$BRANCH" </dev/null || { echo "ERROR: git fetch origin $BRANCH failed"; return 1; }
  mkdir -p "$REPO/.claude/worktrees"
  git worktree add -q --track -b "$NAME" "$WT" "origin/$BRANCH" </dev/null || { echo "ERROR: git worktree add failed"; return 1; }
  echo "   base:     $(git -C "$WT" log -1 --format='%h %s' </dev/null)"

  # Removes the worktree and its local branch (never anything pushed).
  cleanup() {
    cd "$REPO" || return
    git worktree remove --force "$WT" </dev/null && echo "   removed worktree $WT"
    git worktree prune </dev/null
    git branch -D "$NAME" </dev/null >/dev/null 2>&1
  }
  trap 'echo; echo "interrupted"; cleanup; exit 130' INT TERM

  cd "$WT" || { cleanup; return 1; }

  # --- the lists must still match the files (live, draft, minus the exclusions above) ---
  local y ok=1 ids_name kd_name
  for y in 2017 2018 2019 2020 2021; do
    ids_name="IDS_$y[@]"; kd_name="KD_$y[@]"
    if [ $EXCL_KD = 1 ]; then set -- "${!ids_name}"; else set -- "${!ids_name}" "${!kd_name}"; fi
    node -e "$CHECK_JS" "$y" "$EXCL_KD" "$@" </dev/null || ok=0
  done
  if [ $ok = 0 ]; then
    echo "ERROR: the ID lists no longer match origin/$BRANCH (already approved, or the content moved). Nothing changed."
    cleanup; return 1
  fi
  echo "   lists checked against the files: OK"

  local DRYARG=""; [ $DRY = 1 ] && DRYARG="--dry-run"
  local TOTAL_P=0 TOTAL_A=0 TOTAL_R=0 SUMMARY="" ABORT=0
  local note spot pm pu pr am au ar apend
  for y in 2017 2018 2019 2020 2021; do
    ids_name="IDS_$y[@]"; kd_name="KD_$y[@]"
    if [ $EXCL_KD = 1 ]; then set -- "${!ids_name}"; else set -- "${!ids_name}" "${!kd_name}"; fi
    note=$(year_note "$y"); spot=$(year_spot "$y")
    echo
    echo "== $y: $# items"
    echo "-- promote --to reviewed"
    run_review promote "$@" --to reviewed --by owner --note "$note" || { ABORT=1; break; }
    pm=$R_MOVED pu=$R_UNCH pr=$R_REF
    echo "-- approve"
    run_review approve "$@" --by owner --note "Release: $note" --spotcheck "$spot" || { ABORT=1; break; }
    am=$R_MOVED au=$R_UNCH ar=$R_REF apend=$R_PENDING
    if [ $DRY = 1 ]; then
      # Dry run writes nothing, so approve sees the items still at draft: each refusal
      # "promote it to reviewed first" for an item promote would have moved is expected.
      ar=$((ar - apend))
      SUMMARY="$SUMMARY$(printf '\n   %s  listed %3d | promote: would move %3d, unchanged %d, refused %d | approve: would move %3d once promoted, refused %d' "$y" "$#" "$pm" "$pu" "$pr" "$((am + apend))" "$ar")"
      TOTAL_A=$((TOTAL_A + am + apend))
    else
      SUMMARY="$SUMMARY$(printf '\n   %s  listed %3d | promoted %3d (unchanged %d, refused %d) | approved %3d (unchanged %d, refused %d)' "$y" "$#" "$pm" "$pu" "$pr" "$am" "$au" "$ar")"
      TOTAL_A=$((TOTAL_A + am))
    fi
    TOTAL_P=$((TOTAL_P + pm)); TOTAL_R=$((TOTAL_R + pr + ar))
    eval "A_$y=$am"
  done
  if [ $ABORT = 1 ]; then
    echo "ERROR: review.js stopped with a usage error (see above). Nothing committed."
    cleanup; return 1
  fi

  echo
  echo "== validate-content msse-en msse-intel msse-math msse-mr"
  if ! node tools/validate-content.js msse-en msse-intel msse-math msse-mr --quiet </dev/null; then
    echo "ERROR: validation failed; nothing committed or pushed."
    cleanup; return 1
  fi

  echo
  echo "== Summary$([ $DRY = 1 ] && echo ' (dry run: nothing written)')$SUMMARY"
  echo "   total: promote $TOTAL_P, approve $TOTAL_A, refused $TOTAL_R$([ $EXCL_KD = 1 ] && echo ' (--exclude-disputed)')"

  if [ $DRY = 1 ]; then
    echo
    echo "== Dry run: no commit, no push."
    cleanup
    print_spotcheck_reminder
    return 0
  fi

  # --- commit only the five years' PUP/PSS files ---
  git add -u content/msse-en content/msse-intel content/msse-math content/msse-mr </dev/null
  local stray
  stray=$(git status --porcelain </dev/null | grep -vE '^M  content/msse-(en|intel|math|mr)/p(up|ss)-pyq-20(1[7-9]|2[01])\.jsonl$')
  if [ -n "$stray" ]; then
    echo "ERROR: unexpected changes, not committing:"; echo "$stray"
    cleanup; return 1
  fi
  if git diff --cached --quiet </dev/null; then
    echo "Nothing to commit (already approved?)."; cleanup; return 0
  fi
  local nfmt msg
  nfmt=$(fmt_n "$TOTAL_A")
  msg="Owner approval: old-format PUP/PSS 2017–2021 ($nfmt items, --by owner)

ops/approvals/2026-12-08-old-format-2017-2021.sh run by the owner: promote to reviewed, then
approve, --by owner with the reviewers' 2% spot checks. 2017: $A_2017, 2018: $A_2018,
2019: $A_2019, 2020: $A_2020 (PUP only), 2021: $A_2021 (items plus set stimuli); $TOTAL_R refused.
Skipped: msse-intel:pruaz9g6bl (owner-blocked key row) and the other 48 flagged
(key-disputed) items$([ $EXCL_KD = 1 ] && echo ', plus the 31 draft key-disputed items (--exclude-disputed)'); retired items untouched.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git commit -q -m "$msg" </dev/null || { echo "ERROR: git commit failed; worktree kept at $WT"; return 1; }
  echo "   committed $(git log -1 --format='%h %s' </dev/null)"
  if ! git push origin "HEAD:$BRANCH" </dev/null; then
    echo "ERROR: push failed (never forced). The commit is kept in $WT (branch $NAME)."
    echo "  Retry:    cd \"$WT\" && git pull --rebase origin $BRANCH && git push origin HEAD:$BRANCH"
    echo "  Then:     cd \"$REPO\" && git worktree remove \"$WT\" && git worktree prune && git branch -D $NAME"
    return 1
  fi
  echo "   pushed to origin/$BRANCH"
  cleanup
  print_spotcheck_reminder
  return 0
}

# run_review <review.js args...>: runs it (adding --dry-run when asked), prints refusals,
# skips and its totals line (every line with --verbose), and sets R_MOVED, R_UNCH, R_REF,
# R_PENDING (refusals "promote it to reviewed first"). Returns 1 only on a usage error.
run_review() {
  local out rc
  out=$(node tools/review.js "$@" $DRYARG </dev/null 2>&1); rc=$?
  R_MOVED=$(printf '%s\n' "$out" | grep -cE '^(moved|would move) ')
  R_UNCH=$(printf '%s\n' "$out" | grep -c '^skip ')
  R_REF=$(printf '%s\n' "$out" | grep -c '^REFUSED ')
  R_PENDING=$(printf '%s\n' "$out" | grep -cE '^REFUSED [^ ]+: (draft|auto-checked|solved-agree) -> approved is not allowed: promote it to reviewed first$')
  if [ $VERBOSE = 1 ]; then
    printf '%s\n' "$out"
  elif [ $DRY = 1 ]; then
    printf '%s\n' "$out" | grep -vE '^(moved|would move) |^REFUSED [^ ]+: (draft|auto-checked|solved-agree) -> approved is not allowed: promote it to reviewed first$'
    [ "$R_PENDING" -gt 0 ] && echo "   ($R_PENDING 'promote it to reviewed first' refusals hidden: expected in a dry run)"
  else
    printf '%s\n' "$out" | grep -vE '^(moved|would move) '
  fi
  [ $rc = 2 ] && return 1
  return 0
}

year_note() {
  case "$1" in
    2017) echo "MSCE February 2017 old-format PUP/PSS papers (practice for msse-4/msse-7): solver reports/content/solver/msse-pyq-old-2017-2026-12-07.md and msse-pyq-old-2017-recheck-2026-12-08.md; review reports/content/2026-12-08-msse-pyq-old-2017-audit.md, re-review 2026-12-08-msse-pyq-old-2017-rereview.md, change audit 2026-12-08-msse-pyq-old-2017-audit3.md (PASS, 378 promotable, none held; final head msse-pyq-old-2017-review3 b52ceda7); flagged key-disputed items left out" ;;
    2018) echo "MSCE February 2018 old-format PUP/PSS papers (practice for msse-4/msse-7): solver reports/content/solver/msse-pyq-old-2018-2026-12-07.md; audit and round-2 re-review reports/content/2026-12-07-msse-pyq-old-2018-audit.md (PASS, 403 promotable; final head msse-pyq-old-2018-review2 71732b77); msse-intel:pruaz9g6bl (owner-blocked key row) and flagged key-disputed items left out" ;;
    2019) echo "MSCE February 2019 old-format PUP/PSS papers (practice for msse-4/msse-7): solver reports/content/solver/msse-pyq-old-2019-2026-12-07.md; audit and round-2 re-review reports/content/2026-12-07-msse-pyq-old-2019-audit.md (PASS, 406 promotable; final head msse-pyq-old-2019-review2 9859f761); flagged key-disputed items left out" ;;
    2020) echo "MSCE February 2020 old-format PUP papers (practice for msse-4; PSS 2020 not in the batch): solver reports/content/solver/msse-pyq-old-2020-2026-12-07.md; audit and round-2 re-review reports/content/2026-12-07-msse-pyq-old-2020-audit.md (PASS, 205 promotable; final head msse-pyq-old-2020-review2 a51af9c7); flagged key-disputed items left out" ;;
    2021) echo "MSCE 2021 old-format PUP/PSS papers (practice for msse-4/msse-7): solver reports/content/solver/msse-pyq-old-2021-2026-12-07.md; audit and round-2/3 re-reviews reports/content/2026-12-07-msse-pyq-old-2021-audit.md (PASS, 410 promotable; final head msse-pyq-old-2021-review3 f7e345e4); flagged key-disputed items left out" ;;
  esac
}

# The reviewers' recorded 2% human spot samples (the "where recorded" review.js asks for).
year_spot() {
  case "$1" in
    2017) echo "xp-quality-reviewer 2% spot samples, seed 20261208 (round 1: msse-math:4yw3nrqibx, msse-intel:1jnc89zz1f, msse-math:sbwbkrbejq, msse-en:6qvtnl7567, msse-math:93u8q1tuqa; re-review: msse-math:3uatohp0lm, msse-intel:gfvgothel6; audit3: msse-intel:n40yyisu9j) and the directed check of booklet 0502-A page 1 '1962' (msse-mr:2t7cuc76rz), reports/content/2026-12-08-msse-pyq-old-2017-audit.md section 11, -rereview.md section 9, -audit3.md section 6" ;;
    2018) echo "xp-quality-reviewer 2% spot sample, seed 20261207 (msse-intel:imnun8qud1, msse-intel:6js9ddqm91, msse-intel:gvfa0oiava, msse-intel:gb6t98c0h0, msse-math:fp2l3ttn6l, msse-math:cu5rfqlc2l; stands after round 2), reports/content/2026-12-07-msse-pyq-old-2018-audit.md section 11 and round 2" ;;
    2019) echo "xp-quality-reviewer 2% spot sample, seed 20261207 (msse-intel:fjjw9yttwm, msse-intel:6o7t09m02h, msse-intel:dtjy4ytg4e, msse-intel:dposifpmhn, msse-math:jwv332v5fq, msse-math:gb7mfbz7ao; stands after round 2), reports/content/2026-12-07-msse-pyq-old-2019-audit.md section 11 and round 2" ;;
    2020) echo "xp-quality-reviewer 2% spot sample, seed 20261207 (msse-intel:5znq1i54wb, msse-intel:1ub1pde83k; round 2 msse-intel:dr5fr8m4yt), reports/content/2026-12-07-msse-pyq-old-2020-audit.md section 11 and round 2" ;;
    2021) echo "xp-quality-reviewer 2% spot sample, seed 20261207 (msse-intel:o40zp9dcrx, msse-intel:b5i84ez56v, msse-intel:mocz1pmq25, msse-intel:mjvy2q2aw0; round 2 msse-intel:3rhyw5sfe3, msse-mr:q2q4amdvea, msse-en:vlq91a8yv5; round 3 msse-intel:6n1vqysms6), reports/content/2026-12-07-msse-pyq-old-2021-audit.md section 11 and rounds 2-3" ;;
  esac
}

print_spotcheck_reminder() {
  echo
  echo "   REMINDER, owner spot checks for 2017 (audit3 section 6):"
  echo "   - msse-intel:n40yyisu9j (PUP 2017 P2 Q64): compare the alt text with the figure, in particular"
  echo "     where the trapezium's top-right corner sits relative to the circle (audit3 section 3)."
  echo "   - Booklet 0502-A (PUP 2017 P2, English medium), page 1: the peacock passage prints 1962"
  echo "     (set msse-mr:2t7cuc76rz, and msse-mr:qzzpiqojo8's explanation)."
  echo
}

fmt_n() { if [ "$1" -ge 1000 ]; then printf '%d,%03d' $(($1 / 1000)) $(($1 % 1000)); else printf '%d' "$1"; fi; }

# Recomputes one year's list from the files (live, status draft, not pruaz9g6bl; without
# key_disputed items under --exclude-disputed) and compares it with the embedded list.
CHECK_JS='
const fs = require("fs"), path = require("path");
const [y, exclKd, ...ids] = process.argv.slice(1);
const want = new Set();
for (const b of ["msse-en", "msse-intel", "msse-math", "msse-mr"]) for (const e of ["pup", "pss"]) {
  const f = path.join("content", b, e + "-pyq-" + y + ".jsonl");
  if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, "utf8").split("\n")) {
    if (!l.trim()) continue;
    const it = JSON.parse(l);
    if (it.retired || !it.review || it.review.status !== "draft" || it.id === "msse-intel:pruaz9g6bl") continue;
    if (exclKd === "1" && it.provenance && it.provenance.pyq && it.provenance.pyq.key_disputed) continue;
    want.add(it.id);
  }
}
const got = new Set(ids);
const miss = [...want].filter(i => !got.has(i)), extra = [...got].filter(i => !want.has(i));
if (got.size !== ids.length) { console.log(y + ": duplicate IDs in the list"); process.exit(1); }
if (miss.length || extra.length) {
  console.log(y + ": list differs from the files. Live draft but not listed: " + (miss.join(" ") || "none") + ". Listed but not live draft: " + (extra.join(" ") || "none"));
  process.exit(1);
}
'

main "$@"
