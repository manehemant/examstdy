// node tools/writing-refill-cues.js <repo> [mixed|short]
// Cue rates on the refill module: SV progressive-in-mixed-grids, structure shortest (ties) and medoid.
const m=require(process.argv[2]+"/build-writing-refill.js")({makeQ:()=>({}),why:(t,c)=>({t,c}),BLANK:"______",Q_CONVENTIONS:"x",Q_PRECISE:"y"});
const prog=x=>/^(were|was|are|is) (\w+ing|being)\b/.test(x);
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
let mixed=0,mixedProgKey=0,allProg=0,noProg=0;const show=process.argv[3];
const st={};
for(const g of m.GROUPS){for(const it of g.items){const o=[it[1],...it[2].map(w=>w[0])];
 if(/^sv/.test(g.name)){const n=o.filter(prog).length;if(n===2){mixed++;if(prog(o[0]))mixedProgKey++;else if(show==="mixed")console.log("MIX",it[0].slice(0,70),"|",it[1])}else if(n===4)allProg++;else if(n===0)noProg++;}
 if(/modifier|parallel|finite|comparison/.test(g.name)&&g.difficulty==="hard"){const s=st[g.name]=st[g.name]||{n:0,sh:0,med:0};s.n++;const short=o.slice(1).every(x=>x.length>=o[0].length);if(short){s.sh++;if(show==="short")console.log("SHORT",g.name,"|",it[0].slice(0,50),"| K:",it[1],"| W:",o.slice(1).join(" / "))}
  const tot=o.map(a=>o.reduce((q,b)=>q+lev(a,b),0));if(tot[0]===Math.min(...tot))s.med++;}}}
console.log({svMixed:mixed,mixedProgKey,allProg,noProg});
let N=0,S=0;for(const [k,s] of Object.entries(st)){N+=s.n;S+=s.sh;console.log(k,s.n,"shortest(ties)",Math.round(100*s.sh/s.n)+"%","medoid",Math.round(100*s.med/s.n)+"%")}
console.log("structure/hard refill shortest(ties)",S+"/"+N,Math.round(100*S/N)+"%");
