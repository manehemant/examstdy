const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const fs=require('fs');
const OUT=process.env.OUT||__dirname+'/'; // run: INTER_CSS=<inter css with embedded woff2> node render-ads-v4.js
// v4 (2026-12-02, DRAFT for compliance): the "Prelims 5" challenge hook for the landing-v2 page (production 873d3b58).
// The ad's question is question 1 of the five the landing shows (core/landing.js order(): ?q= first, then four
// of pack.json landing.five). Answer NOT shown. No invented numbers: the only figures are the paper's own label
// (year, paper, Q#) and the 5 questions on the landing. No disclaimer, age or coverage line (owner, 2026-11-21).
// Feed 1080x1350 only: these questions don't fit a 1080x1080 square at the owner's large text sizes, and
// 4:5 is a standard Facebook and Instagram Feed size.
// Question text is copied verbatim from the bank files / live question-link payloads (IDs below).
const FONT="<style>"+fs.readFileSync(process.env.INTER_CSS,'utf8')+"</style>";
const LOGO='data:image/png;base64,'+fs.readFileSync('/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/profile-400.png').toString('base64');
const INK='#1e1b3a', TINT='#f5f3ff', ACC='#7c3aed';
const ADS={
 upsc:{item:'gs:1lxle8ppvl (content/gs/pyq-upsc-2024.jsonl, Q18 series A, key UPSC official answer key, level hard)',
  kicker:'The UPSC Prelims 5',pill:'UPSC Prelims 2024 · GS Paper I · Q18',pbg:'#f97316',pfg:INK,
  lead:'Consider the following:',
  stmts:['Carabid beetles','Centipedes','Flies','Termites','Wasps'],
  ask:'Parasitoid species are found in how many of the above kind of organisms?',
  opts:['Only two','Only three','Only four','All five'],grid:true},
 mpsc:{item:'mh-gs:yw4j5aqht4 (content/mh-gs/mpsc-pyq-2023.jsonl, Q32 set A, key MPSC final answer key 18-07-2023, level hard)',
  kicker:'The MPSC Prelims 5',pill:'MPSC Prelims 2023 · GS Paper I · Q32',pbg:'#ec4899',pfg:'#fff',
  lead:'',stmts:[],
  ask:'The Sahyadri range is not straight but at many places it is curved, because',
  opts:['The Sahyadri range is curved at many places because of the headward erosion of the Konkan rivers originating in Sahyadri',
   'The Sahyadri range is curved at many places because of the lateral erosion of the Konkan rivers originating in Sahyadri',
   'The Sahyadri range is curved at many places because of the downward erosion of the Konkan rivers originating in Sahyadri',
   'Due to heavy rainfall the Sahyadri range is heavily eroded and hence it is curved'],grid:false},
};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function html(a,w,h){
 const long=!a.grid, S=long?{q:38,o:31,hook:66,pad:30,gap:12}:{q:40,o:38,hook:72,pad:36,gap:16};
 const L='ABCD';
 const opts=a.opts.map((t,i)=>`<div class="o"><span class="l">${L[i]}</span><span>${esc(t)}</span></div>`).join('');
 const st=a.stmts.length?`<div class="st">${a.stmts.map((t,i)=>`<div><b>${i+1}.</b> ${esc(t)}</div>`).join('')}</div>`:'';
 const dots=[0,1,2,3,4].map(i=>`<i class="${i===0?'on':''}"></i>`).join('');
 return `<!doctype html><html><head>${FONT}<style>
*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:${INK};background:${TINT}}
.bar{position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
.wrap{position:absolute;left:52px;right:52px;top:44px;bottom:0;display:flex;flex-direction:column}
.top{display:flex;align-items:center;justify-content:space-between;gap:20px}
.hd{display:flex;align-items:center;gap:16px}.hd img{width:68px;height:68px;border-radius:16px}.hd .bn{font-weight:800;font-size:38px;letter-spacing:-.02em}
.kick{font-weight:800;font-size:34px;color:${ACC};letter-spacing:-.01em}
.row{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:${long?18:24}px}
.pill{background:${a.pbg};color:${a.pfg};font-weight:800;font-size:32px;padding:10px 24px;border-radius:999px}
.dots{display:flex;align-items:center;gap:10px;font-weight:800;font-size:30px;color:${ACC}}.dots i{width:20px;height:20px;border-radius:50%;background:#ddd6fe;display:block}.dots i.on{background:${ACC}}.dots span{margin-left:8px}
.card{margin-top:${long?16:20}px;background:#fff;border:3px solid #ddd6fe;border-radius:28px;padding:${S.pad}px ${S.pad+2}px ${S.pad}px;box-shadow:0 10px 30px rgba(76,29,149,.08)}
.q{font-size:${S.q}px;line-height:1.28;font-weight:600}
.st{display:grid;grid-template-columns:1fr 1fr;gap:${S.gap-4}px 24px;margin:${S.gap}px 0;font-size:${S.q}px;font-weight:800}.st b{color:${ACC}}
.os{margin-top:${S.gap+4}px;display:grid;grid-template-columns:${a.grid?'1fr 1fr':'1fr'};gap:${S.gap}px}
.o{display:flex;align-items:center;gap:16px;background:${TINT};border:3px solid #ddd6fe;border-radius:${a.grid?'999px':'22px'};padding:${long?'10px 18px':'14px 22px'};font-size:${S.o}px;line-height:1.22;font-weight:${long?600:700}}
.o .l{width:52px;height:52px;border-radius:50%;background:#fff;color:${ACC};font-weight:800;font-size:30px;display:flex;align-items:center;justify-content:center;flex:none;border:2px solid #ddd6fe}
.hook{margin-top:auto;padding-top:20px;margin-bottom:${long?20:28}px;font-size:${S.hook}px;line-height:1.08;font-weight:800;letter-spacing:-.025em}.hook em{font-style:normal;color:${ACC}}
.ft{background:${INK};color:#fff;margin:0 -52px;padding:${long?'26px 52px 32px':'32px 52px 40px'};line-height:1.25}
.ft .a{font-size:42px;font-weight:700}.ft .b{display:block;margin-top:8px;font-size:50px;font-weight:800;letter-spacing:-.015em}.ft .b em{font-style:normal;color:#c4b5fd}
</style></head><body><div class="bar"></div><div class="wrap">
<div class="top"><div class="hd"><img src="${LOGO}"><span class="bn">ExamStdy</span></div><span class="kick">${esc(a.kicker)}</span></div>
<div class="row"><div class="pill">${esc(a.pill)}</div><div class="dots">${dots}<span>1 of 5</span></div></div>
<div class="card">${a.lead?`<div class="q">${esc(a.lead)}</div>`:''}${st}<div class="q">${esc(a.ask)}</div><div class="os">${opts}</div></div>
<div class="hook">Answer this, then 4 more.<br><em>See your score.</em></div>
<div class="ft"><span class="a">We prepare you for questions like this.</span><span class="b">Try all five free at <em>examstdy.com</em></span></div>
</div></body></html>`;
}
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const pg=await b.newPage();
let bad=0;
for(const k of Object.keys(ADS)){
 const [w,h]=[1080,1350], f=`${k}-v4-feed-1080x1350.png`;await pg.setViewport({width:w,height:h});await pg.setContent(html(ADS[k],w,h),{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);
 // Fails if the card runs into the hook, anything leaves the canvas, or the footer is cut off.
 const ov=await pg.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();let maxR=0;document.querySelectorAll('.wrap *').forEach(e=>{if(!e.closest('.ft'))maxR=Math.max(maxR,e.getBoundingClientRect().right)});
  return {cardBottom:Math.round(r('.card').bottom),hookTop:Math.round(r('.hook').top),gapCardHook:Math.round(r('.hook').top-r('.card').bottom),ftBottom:Math.round(r('.ft').bottom),maxRight:Math.round(maxR),inter:document.fonts.check('40px Inter')}});
 if(ov.gapCardHook<0||ov.ftBottom>h+1||ov.maxRight>w-40||!ov.inter){bad++;console.log('LAYOUT PROBLEM',f,JSON.stringify(ov));}
 await pg.screenshot({path:OUT+f});console.log('ok',f,JSON.stringify(ov));}
await b.close();if(bad)process.exit(1);})();
