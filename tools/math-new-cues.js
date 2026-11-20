#!/usr/bin/env node
// Answer-cue tables for the served (medium/hard) math-new items: key rank among numeric choices,
// key as the unique longest text choice, stored key position, small typed answers.
//   node tools/math-new-cues.js [repoRoot]
// Measured answer-cue tables for the served (medium/hard) math-new items.
const raw=require(require("path").resolve(process.argv[2] || ".", "data/v4/math.json"));const S=raw.strings;
const num=t=>{t=String(t).replace(/−/g,"-").replace(/[$,%°]/g,"").trim();let m;if((m=/^(-?\d+(?:\.\d+)?)$/.exec(t)))return+m[1];if((m=/^(-?)(\d+)\/(\d+)$/.exec(t)))return(m[1]?-1:1)*m[2]/m[3];return null};
const F={};
for(const r of raw.questions){const kit=r.k!==undefined?raw.kits[r.k]:null;const h=kit?raw.codes[kit[0]]:"";if(!/^mn-/.test(h)||r.d==="easy")continue;
 const f=F[h]=F[h]||{n:0,typed:0,rank:[0,0,0,0],longest:0,text:0,pos:[0,0,0,0],small:{}};f.n++;
 if(r.a){f.typed++;if(/^[0-4]$/.test(r.a[0]))f.small[r.a[0]]=(f.small[r.a[0]]||0)+1;continue}
 const o=r.o.map(i=>S[i]);f.pos[r.c]++;const v=o.map(num);
 if(v.every(x=>x!==null)){f.rank[v.slice().sort((a,b)=>a-b).indexOf(v[r.c])]++}else{f.text++;const L=o.map(x=>x.length);if(L.filter(x=>x>=L[r.c]).length===1)f.longest++}}
console.log("family".padEnd(20),"served".padStart(6),"typed%".padStart(7),"rank lo..hi (numeric MC)".padStart(26),"key longest (text MC)".padStart(22),"position A/B/C/D".padStart(18),"  small typed answers");
for(const[h,f]of Object.entries(F).sort())console.log(h.padEnd(20),String(f.n).padStart(6),(100*f.typed/f.n).toFixed(0).padStart(7),f.rank.join("/").padStart(26),(f.text?f.longest+"/"+f.text:"-").padStart(22),f.pos.join("/").padStart(18),"  "+JSON.stringify(f.small));
