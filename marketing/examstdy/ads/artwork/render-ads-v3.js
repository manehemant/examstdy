const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const fs=require('fs');
const OUT=process.env.OUT||__dirname+'/'; // run: INTER_CSS=<inter css with embedded woff2> node render-ads-v3.js
// v3 (2026-11-21, DRAFT for owner review): one of the toughest past-paper questions per exam, answer NOT shown
// (readers try it), "We prepare you for the toughest questions like this. Sign up free at examstdy.com".
// No disclaimer, no non-affiliation line, no age line, no coverage text (owner, 2026-11-21).
// Feed 1080x1350 + square 1080x1080 only (Feed placements; no Stories or Reels).
// Question text is copied verbatim from the bank files (IDs below).
const FONT="<style>"+fs.readFileSync(process.env.INTER_CSS,'utf8')+"</style>";
const LOGO='data:image/png;base64,'+fs.readFileSync('/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/profile-400.png').toString('base64');
const INK='#1e1b3a', TINT='#f5f3ff', ACC='#7c3aed';
const ADS={
 upsc:{item:'gs:hs8k43xuyy (origin/upsc-pyq content/gs/pyq-upsc-2023.jsonl, Q45, key official)',
  pill:'UPSC Prelims 2023 · GS Paper I · Q45',pbg:'#f97316',pfg:INK,
  lead:'Consider the following dynasties:',
  stmts:['Hoysala','Gahadavala','Kakatiya','Yadava'],
  ask:'How many of the above dynasties established their kingdoms in early eighth century AD?',
  opts:['Only one','Only two','Only three','None']},
 mpsc:{item:'mh-gs:fnetfx8kfr (origin/mpsc-pyq content/mh-gs/mpsc-pyq-2022.jsonl, Q86, key MPSC final answer key)',
  pill:'MPSC Prelims 2022 · GS Paper I · Q86',pbg:'#ec4899',pfg:'#fff',
  lead:'',stmts:[],
  ask:"Before the formation of 'All India States Peoples' Congress' at the national level, which of the following organizations was active in Kolhapur to raise the concerns of the people ?",
  opts:['Lok Sabha','Rajya Sabha','Vidhan Sabha','Paropakarini Sabha']},
};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function html(a,w,h){
 const sq=h===w, S=sq?{q:36,o:34,hook:58,bot:40,botS:46,pad:30,gap:14,pt:28}:{q:40,o:38,hook:72,bot:46,botS:54,pad:36,gap:16,pt:34};
 const L='ABCD';
 const opts=a.opts.map((t,i)=>`<div class="o"><span class="l">${L[i]}</span><span>${esc(t)}</span></div>`).join('');
 const st=a.stmts.length?`<div class="st">${a.stmts.map((t,i)=>`<div><b>${i+1}.</b> ${esc(t)}</div>`).join('')}</div>`:'';
 return `<!doctype html><html><head>${FONT}<style>
*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:${INK};background:${TINT}}
.bar{position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
.wrap{position:absolute;left:56px;right:56px;top:${sq?40:52}px;bottom:0;display:flex;flex-direction:column}
.top{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
.hd{display:flex;align-items:center;gap:18px}.hd img{width:${sq?64:76}px;height:${sq?64:76}px;border-radius:16px}.hd .bn{font-weight:800;font-size:${sq?36:40}px;letter-spacing:-.02em}
.pill{align-self:flex-start;margin-top:${S.pt-8}px;background:${a.pbg};color:${a.pfg};font-weight:800;font-size:${sq?30:34}px;padding:10px 26px;border-radius:999px}
.card{margin-top:${S.pt-6}px;background:#fff;border:3px solid #ddd6fe;border-radius:28px;padding:${S.pad}px ${S.pad+4}px ${S.pad-8}px;box-shadow:0 10px 30px rgba(76,29,149,.08)}
.q{font-size:${S.q}px;line-height:1.3;font-weight:600}
.st{display:grid;grid-template-columns:1fr 1fr;gap:${S.gap-6}px 24px;margin:${S.gap}px 0;font-size:${S.q}px;font-weight:800}.st b{color:${ACC}}
.os{margin-top:${S.gap+6}px;display:grid;grid-template-columns:1fr 1fr;gap:${S.gap}px}
.o{display:flex;align-items:center;gap:18px;background:${TINT};border:3px solid #ddd6fe;border-radius:999px;padding:${sq?10:14}px 22px;font-size:${S.o}px;font-weight:700}
.o .l{width:${sq?48:56}px;height:${sq?48:56}px;border-radius:50%;background:#fff;color:${ACC};font-weight:800;font-size:${sq?28:32}px;display:flex;align-items:center;justify-content:center;flex:none}
.ins{margin-top:${S.gap}px;text-align:right;font-size:${sq?26:30}px;font-weight:600;color:${ACC}}
.hook{margin-top:auto;padding-top:${sq?20:26}px;margin-bottom:${sq?20:30}px;font-size:${S.hook}px;line-height:1.1;font-weight:800;letter-spacing:-.025em}.hook em{font-style:normal;color:${ACC}}
.ft{background:${INK};color:#fff;margin:0 -56px;padding:${sq?26:34}px 56px ${sq?30:40}px;line-height:1.25}
.ft .a{font-size:${S.bot}px;font-weight:700}.ft .b{display:block;margin-top:8px;font-size:${S.botS}px;font-weight:800;letter-spacing:-.015em}.ft .b em{font-style:normal;color:#c4b5fd}
</style></head><body><div class="bar"></div><div class="wrap">
<div class="hd"><img src="${LOGO}"><span class="bn">ExamStdy</span></div>
<div class="pill">${a.pill}</div>
<div class="card">${a.lead?`<div class="q">${esc(a.lead)}</div>`:''}${st}<div class="q">${esc(a.ask)}</div><div class="os">${opts}</div><div class="ins">Answer and explanation inside</div></div>
<div class="hook">Can you crack <em>this one?</em></div>
<div class="ft"><span class="a">We prepare you for the toughest<br>questions like this.</span><span class="b">Sign up free at <em>examstdy.com</em></span></div>
</div></body></html>`;
}
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const pg=await b.newPage();
for(const k of Object.keys(ADS)) for(const [w,h,suf] of [[1080,1350,'feed-1080x1350'],[1080,1080,'square-1080x1080']]){
 const f=`${k}-v3-${suf}.png`;await pg.setViewport({width:w,height:h});await pg.setContent(html(ADS[k],w,h),{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);
 const ov=await pg.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();let maxR=0;document.querySelectorAll('.wrap *').forEach(e=>{if(!e.closest('.ft'))maxR=Math.max(maxR,e.getBoundingClientRect().right)});
  return {cardBottom:Math.round(r('.card').bottom),hookTop:Math.round(r('.hook').top),gapCardHook:Math.round(r('.hook').top-r('.card').bottom),ftBottom:Math.round(r('.ft').bottom),maxRight:Math.round(maxR)}});
 await pg.screenshot({path:OUT+f});console.log('ok',f,JSON.stringify(ov));}
await b.close();})();
