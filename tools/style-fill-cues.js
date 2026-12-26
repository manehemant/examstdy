// node tools/style-fill-cues.js <dir-with-build-writing-style-fill.js>
// Per group: key strictly shortest / shortest with ties / strictly longest, strict token medoid,
// and first-word odd-one-out (three wrong options share a first word the key doesn't have).
const R=process.argv[2]||".";const m=require(require("path").resolve(R,"build-writing-style-fill.js"))({makeQ:()=>({}),why:(t,c)=>({t,c}),BLANK:"______",Q_CONVENTIONS:"x",Q_PRECISE:"y"});
const tok=s=>s.toLowerCase().replace(/[.,]/g,"").split(/\s+/);
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const pct=(a,n)=>String(Math.round(100*a/n)).padStart(3)+"%";
for(const g0 of m.GROUPS){const g={...g0,items:g0.items.filter(Boolean)};if(!g.items.length)continue;let sh=0,tie=0,lo=0,med=0,odd=0;const n=g.items.length;
 for(const it of g.items){const o=[it[1],...it[2].map(w=>w[0])];const L=o.map(x=>x.length);
  if(L.slice(1).every(x=>x>L[0]))sh++;if(L.slice(1).every(x=>x>=L[0]))tie++;if(L.slice(1).every(x=>x<L[0]))lo++;
  const T=o.map(tok);const t=T.map(a=>T.reduce((q,b)=>q+lev(a,b),0));const mn=Math.min(...t);if(t[0]===mn&&t.filter(x=>x===mn).length===1)med++;
  const fw=T.map(x=>x[0]);if(fw[1]===fw[2]&&fw[2]===fw[3]&&fw[0]!==fw[1])odd++;}
 console.log(g.name.padEnd(26),(g.topic+"/"+g.difficulty).padEnd(18),String(n).padStart(3),"shortest",pct(sh,n),"ties",pct(tie,n),"longest",pct(lo,n),"medoid",pct(med,n),"first-word odd",odd);}
