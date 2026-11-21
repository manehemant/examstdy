// "Sign up first" Facebook cover and pinned post (owner, 2026-11-21: no practice
// questions without an account). Replaces render-now.js's "Try 10 questions free,
// no account needed" wording, which is false once the signup-first release ships.
// Same method as render-now.js: Inter embedded as base64 CSS, headless Chrome.
// Run: INTER_CSS=/path/to/inter-embed.css node marketing/examstdy/assets/render-signup.js
// Rules kept: no SAT®, PSAT or GRE® (or ETS / College Board) on either image; exam names
// descriptive only; no "18+" line (owner removed it from the cover and pinned post);
// no "beginner", "from the basics" or "any level" (no-easy rule, 2026-11-20); global,
// multi-exam framing (not UPSC-only); no question counts (UPSC is about 75 after no-easy).
// Coverage text is hard-coded from packs/registry.js on 2026-11-21: re-render if it changes.
const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const fs=require('fs');
const OUT='/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/';
const FONT=process.env.INTER_CSS?"<style>"+fs.readFileSync(process.env.INTER_CSS,'utf8')+"</style>":"";
if(!FONT)console.warn('INTER_CSS not set: rendering with the system font');
const INK='#1e1b3a', LAV='#d9d6ee';
const glow=`background:${INK};background-image:radial-gradient(circle at 92% 0%,rgba(236,72,153,.55),transparent 38%),radial-gradient(circle at 78% 10%,rgba(139,92,246,.6),transparent 45%);`;
const base=(w,h,body,css)=>`<!doctype html><html><head>${FONT}<style>*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#fff}body{${glow}}${css}</style></head><body>${body}</body></html>`;
const EX={upsc:['UPSC Prelims','#f97316',INK],mpsc:['MPSC Prelims','#ec4899','#fff'],jee:['JEE Main','#6366f1','#fff'],neet:['NEET-UG','#10b981',INK]};
const pill=(k,fs)=>{const[t,b,c]=EX[k];return `<span style="display:inline-block;background:${b};color:${c};font-weight:800;font-size:${fs}px;line-height:1;padding:${Math.round(fs*.38)}px ${Math.round(fs*.75)}px;border-radius:999px;white-space:nowrap">${t}</span>`;};
const NOTICE_IMG="ExamStdy is an independent exam-practice platform. It is not affiliated with, endorsed by or approved by the National Testing Agency (NTA), the Ministry of Education, the National Medical Commission (NMC), the Union Public Service Commission (UPSC) or the Maharashtra Public Service Commission (MPSC).";

const cover=base(1702,630,`<div class="w">
  <h1>One place to find your exam<br>and practise</h1>
  <div class="lab">Early practice now</div>
  <div class="p">${pill('upsc',32)}${pill('mpsc',32)}${pill('jee',32)}${pill('neet',32)}</div>
  <div class="s">Free account to start · Not affiliated with any exam body</div>
  <div class="u">examstdy.com</div></div>`,
 `.w{position:absolute;left:301px;width:1100px;top:0;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  h1{font-size:64px;font-weight:800;letter-spacing:-.025em;line-height:1.08;max-width:1000px}
  .lab{margin-top:28px;font-size:24px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:${LAV}}
  .p{margin-top:14px;display:flex;gap:14px;justify-content:center}
  .s{margin-top:26px;font-size:25px;font-weight:600;color:${LAV}}
  .u{margin-top:22px;font-size:28px;font-weight:700;padding:10px 26px;border:3px solid #fff;border-radius:999px}`);

const row=(keys,txt)=>`<div class="r"><div class="rp">${keys.map(k=>pill(k,40)).join('')}</div><div class="rt">${txt}</div></div>`;
const pinned=base(1080,1350,`<div class="bar"></div>
  <div class="c">
   <div class="brand"><span class="mk">E</span><span class="wm">ExamStdy</span></div>
   <h1 class="h">Find your exam.<br>Start practising.</h1>
   <div class="lab">Early practice · more chapters being added</div>
   ${row(['upsc','mpsc'],'Modern Indian history, polity and CSAT so far')}
   ${row(['jee'],'7 of 65 chapters so far')}
   ${row(['neet'],'7 of 75 chapters so far')}
   <div class="cta">Create a free account to start.</div>
   <div class="sub">Practice starts at medium and moves up to hard.</div>
   <div class="u">examstdy.com</div>
  </div>
  <div class="n">${NOTICE_IMG}</div>`,
 `.bar{height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
  .c{position:absolute;left:72px;right:72px;top:56px}
  .brand{display:flex;align-items:center;gap:20px}.mk{width:60px;height:60px;border-radius:16px;background:#fff;color:${INK};font-weight:800;font-size:38px;display:flex;align-items:center;justify-content:center}.wm{font-size:40px;font-weight:800;letter-spacing:-.02em}
  h1{margin-top:26px;font-size:84px;font-weight:800;letter-spacing:-.03em;line-height:1.02}
  .lab{margin-top:24px;font-size:30px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:${LAV}}
  .r{margin-top:18px}.rp{display:flex;gap:14px}.rt{margin-top:8px;font-size:40px;font-weight:600;line-height:1.2}
  .cta{margin-top:30px;font-size:40px;font-weight:700}
  .sub{margin-top:6px;font-size:32px;font-weight:600;color:${LAV}}
  .u{display:inline-block;margin-top:20px;font-size:38px;font-weight:700;padding:10px 30px;border:3px solid #fff;border-radius:999px}
  .n{position:absolute;left:72px;right:72px;bottom:40px;font-size:26px;line-height:1.36;color:${LAV};border-top:1px solid rgba(217,214,238,.35);padding-top:20px}`);

const jobs=[['fb-cover-signup-1702x630.png',1702,630,cover],['pinned-post-signup-1080x1350.png',1080,1350,pinned]];
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const pg=await b.newPage();
for(const [f,w,h,html] of jobs){await pg.setViewport({width:w,height:h});await pg.setContent(html,{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);
 // Font check: say which family actually rendered the headline.
 const inter=await pg.evaluate(()=>document.fonts.check('800 40px Inter'));
 // Cover guard: nothing inside the bottom-left 400x250 (profile picture) or outside the central 1120 px (mobile crop).
 if(f.startsWith('fb-cover')){const bad=await pg.evaluate(()=>[...document.querySelectorAll('.w *')].filter(e=>!e.children.length||e.tagName==='SPAN').map(e=>{const r=e.getBoundingClientRect();return {t:e.textContent.slice(0,30),l:r.left,r:r.right,b:r.bottom}}).filter(r=>(r.l<400&&r.b>380)||r.l<291||r.r>1411));if(bad.length)throw new Error(f+': outside the safe area '+JSON.stringify(bad));}
 // Overlap guard: the pinned card's content must end above the notice.
 const gap=await pg.evaluate(()=>{const c=document.querySelector('.c'),n=document.querySelector('.n');if(!c||!n)return null;const u=c.lastElementChild.getBoundingClientRect().bottom;return Math.round(n.getBoundingClientRect().top-u);});
 if(gap!==null&&gap<24)throw new Error(f+': content overlaps the notice (gap '+gap+'px)');
 await pg.screenshot({path:OUT+f});console.log('ok',f,gap===null?'':'gap '+gap+'px',inter&&FONT?'Inter embedded':'system font');}
await b.close();})();
