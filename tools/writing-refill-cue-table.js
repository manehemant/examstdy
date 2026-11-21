// node tools/writing-refill-cue-table.js <repo>
// Per refill group: key shortest (ties counted) and edit-distance medoid key; per cell over the built data.
// per group (refill module) and per cell (built data): shortest-with-ties, strict, medoid
const fs=require("fs"),R=process.argv[2];
const m=require(R+"/build-writing-refill.js")({makeQ:()=>({}),why:(t,c)=>({t,c}),BLANK:"______",Q_CONVENTIONS:"x",Q_PRECISE:"y"});
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const stat=o=>{const k=o[0];const tie=o.slice(1).every(x=>x.length>=k.length);const tot=o.map(a=>o.reduce((q,b)=>q+lev(a,b),0));return{tie,med:tot[0]===Math.min(...tot)}};
for(const g of m.GROUPS){let t=0,md=0;for(const it of g.items){const s=stat([it[1],...it[2].map(w=>w[0])]);if(s.tie)t++;if(s.med)md++;}
 if(/grammar|structure/.test(g.topic))console.log(g.name.padEnd(24),g.topic+"/"+g.difficulty,String(g.items.length).padStart(3),"short(ties)",Math.round(100*t/g.items.length)+"%","medoid",Math.round(100*md/g.items.length)+"%");}
const raw=JSON.parse(fs.readFileSync(R+"/data/v4/writing.json"));const c={};
for(const q of raw.questions){const cell=q.t+"/"+(q.d||"medium");if(!/^(grammar|structure)/.test(cell))continue;const o=q.o.map(i=>raw.strings[i]);const oo=[o[q.c],...o.filter((_,i)=>i!==q.c)];const s=stat(oo);const b=c[cell]=c[cell]||{n:0,t:0,md:0};b.n++;if(s.tie)b.t++;if(s.med)b.md++;}
for(const [k,b] of Object.entries(c))console.log("CELL",k.padEnd(18),b.n,"short(ties)",Math.round(100*b.t/b.n)+"%","medoid",Math.round(100*b.md/b.n)+"%");
