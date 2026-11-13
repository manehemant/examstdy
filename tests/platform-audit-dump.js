#!/usr/bin/env node
// Content-audit helper: prints platform-bank items in SHIPPED order (from a
// format-4 build, e.g. content-preview/ after `node tools/build-content.js --include-drafts`).
//   node tests/platform-audit-dump.js gre-v [--keys] [--root content-preview]
// Without --keys the dump is keyless (for blind solving); with --keys it adds
// the key, explanation, hint, why, level, toughness and the source notes.
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const bank = args.find(a => !a.startsWith('--'));
const withKeys = args.includes('--keys');
const ri = args.indexOf('--root');
const root = path.resolve(__dirname, '..', ri >= 0 ? args[ri + 1] : 'content-preview');
if (!bank) { console.error('usage: platform-audit-dump.js <bank> [--keys]'); process.exit(2); }

const dir = path.join(root, 'content-dist', bank);
const L = 'ABCDEFGH';
const src = {};
for (const f of fs.readdirSync(path.join(__dirname, '..', 'content', bank))) {
  if (!f.endsWith('.jsonl')) continue;
  for (const line of fs.readFileSync(path.join(__dirname, '..', 'content', bank, f), 'utf8').split('\n')) {
    if (line.trim()) { const it = JSON.parse(line); src[it.id] = it; }
  }
}
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.en.json')).sort()) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const S = i => (i == null ? null : c.strings[i]);
  console.log(`\n######## ${c.chunk} (${c.count})`);
  let lastSet = -1;
  for (const q of c.questions) {
    if (q.p != null && q.p !== lastSet) {
      lastSet = q.p;
      console.log(`\n==== SET ${c.sets[q.p].id}\n${S(c.sets[q.p].s)}\n`);
    }
    const y = q.y || 'mcq-single';
    console.log(`\n--- ${q.id}  [${y}]  topic=${q.t}${q.al ? ' also=' + q.al.join(',') : ''}`);
    console.log('Q: ' + S(q.q));
    if (q.x && q.x.qa != null) console.log('  Quantity A: ' + S(q.x.qa) + '\n  Quantity B: ' + S(q.x.qb));
    if (q.o) q.o.forEach((o, i) => console.log(`  ${L[i]}. ${S(o)}`));
    if (q.x && q.x.bl) q.x.bl.forEach((b, j) => console.log(`  Blank ${j + 1}: ` + b.map((o, i) => `${L[i]}. ${S(o)}`).join(' | ')));
    if (!withKeys) continue;
    const key = Array.isArray(q.c) ? q.c.map(i => L[i]).join(',') : q.c != null ? L[q.c] : '';
    console.log(`KEY: ${key}${q.a ? ' answer=' + JSON.stringify(q.a) : ''}${q.tol != null ? ' tol=' + q.tol : ''}${q.fe ? ' fractionEntry' : ''}${q.dp != null ? ' dp=' + q.dp : ''}${q.int ? ' int' : ''}`);
    console.log(`LEVEL: ${q.d} toughness=${q.tg} rev=${q.r}`);
    console.log('EXPL: ' + S(q.e));
    console.log('HINT: ' + S(q.h));
    if (q.w) q.w.forEach((w, i) => w != null && console.log(`  why ${L[i]}: ${S(w)}`));
    const s = src[q.id];
    if (s && s.notes) console.log('NOTES: ' + s.notes);
    if (s && s.generator) console.log('GEN: ' + JSON.stringify(s.generator));
  }
}
