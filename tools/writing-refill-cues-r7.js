// node tools/writing-refill-cues-r7.js <repo>: token medoid (strict, as the solver counts it), shortest key with ties, and the finite groups' finiteness split.
const R=process.argv[2];const m=require(R+"/build-writing-refill.js")({makeQ:()=>({}),why:(t,c)=>({t,c}),BLANK:"______",Q_CONVENTIONS:"x",Q_PRECISE:"y"});
const tok=s=>s.toLowerCase().replace(/[.,]/g,"").split(/\s+/);
function lev(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const nonfin=x=>/^(which|who|having|to |being|a woman who)/.test(x)||/^\w+ing\b/.test(x)||/^(now|still) \w+ing\b/.test(x)||/^(approved|discovered|held|opened|filled|approving)$/.test(x);
const agg={};
for(const g of m.GROUPS){if(!/^(finite|sv|tense|modifier|parallel)/.test(g.name))continue;const k=/^finite/.test(g.name)?"finite (all)":g.name;const a=agg[k]=agg[k]||{n:0,tm:0,sh:0,odd:0,fk:0};
 for(const it of g.items){a.n++;const o=[it[1],...it[2].map(w=>w[0])];const T=o.map(tok);const t=T.map(x=>T.reduce((q,y)=>q+lev(x,y),0));const mn=Math.min(...t);if(t[0]===mn&&t.filter(x=>x===mn).length===1)a.tm++;if(o.slice(1).every(x=>x.length>=o[0].length))a.sh++;
  if(/^finite/.test(g.name)){const c=o.map(nonfin);if(c.filter(z=>z===c[0]).length===1)a.odd++;if(!c[0])a.fk++;}}}
for(const [k,a] of Object.entries(agg))console.log(k.padEnd(24),String(a.n).padStart(3),"token-medoid(strict)",a.tm,"shortest(ties)",Math.round(100*a.sh/a.n)+"%",k.startsWith("finite")?"| key only one of its finiteness: "+a.odd+" | finite-verb keys: "+a.fk:"");
