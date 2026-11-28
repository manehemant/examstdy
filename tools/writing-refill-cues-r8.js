// node tools/writing-refill-cues-r8.js <dir-with-build-writing-refill.js>: progressive-filler and key-length cues in sv-medium-r7 (runs from a git show extract).
const R=process.argv[2];const m=require(R+"/build-writing-refill.js")({makeQ:()=>({}),why:(t,c)=>({t,c}),BLANK:"______",Q_CONVENTIONS:"x",Q_PRECISE:"y"});
const g=m.GROUPS.find(g=>g.name==="sv-medium-r7");let n=0,mixed=0,mixedProgKey=0,progFill=0,sh=0,shStrict=0;
for(const it of g.items){n++;const o=[it[1],...it[2].map(w=>w[0])];const prog=x=>/^(were|was|are|is) (\w+ing|being)\b/.test(x)||/\bing\b/.test(x);const P=o.map(x=>/ing\b/.test(x));const np=P.filter(Boolean).length;
 if(np===2){mixed++;if(P[0])mixedProgKey++;else progFill++;}
 if(o.slice(1).every(x=>x.length>=o[0].length))sh++;if(o.slice(1).every(x=>x.length>o[0].length))shStrict++;}
console.log("sv-medium-r7",n,"| mixed progressive grids",mixed,"(key progressive",mixedProgKey+", progressive only as filler",progFill+") | key shortest strict",shStrict,"ties",sh);
