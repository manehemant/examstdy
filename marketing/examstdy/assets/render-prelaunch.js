const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const fs=require('fs');
const OUT='/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/';
const FONT="<style>"+fs.readFileSync(process.env.INTER_CSS,'utf8')+"</style>";
const INK='#1e1b3a';
const glow=`background:${INK};background-image:radial-gradient(circle at 92% 0%,rgba(236,72,153,.55),transparent 38%),radial-gradient(circle at 78% 10%,rgba(139,92,246,.6),transparent 45%);`;
const base=(w,h,body,css)=>`<!doctype html><html><head>${FONT}<style>*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#fff}body{${glow}}${css}</style></head><body>${body}</body></html>`;
const pills=fs=>[['JEE','#6366f1','#fff'],['NEET','#10b981',INK],['UPSC','#f97316',INK],['MPSC','#ec4899','#fff']].map(([t,b,c])=>`<span style="background:${b};color:${c};font-weight:800;font-size:${fs}px;padding:${fs*.35}px ${fs*.8}px;border-radius:999px">${t}</span>`).join('');
const NOTICE="ExamStdy is an independent exam-practice platform, coming soon. It is not affiliated with, endorsed by or approved by the National Testing Agency (NTA), the Ministry of Education, the National Medical Commission, the IITs or the Joint Admission Board, the Union Public Service Commission (UPSC) or the Maharashtra Public Service Commission (MPSC). GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS. SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.";
const jobs=[
 ['fb-cover-coming-soon-1702x630.png',1702,630,base(1702,630,`<div class="w"><h1>ExamStdy</h1><p>Daily exam practice. Coming soon.</p><div class="f">Follow for a daily question</div></div>`,
  `.w{position:absolute;left:236px;width:1230px;top:0;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;text-align:center}h1{font-size:120px;font-weight:800;letter-spacing:-.03em;line-height:1}p{font-size:48px;font-weight:600;color:#d9d6ee}.f{margin-top:12px;font-size:30px;font-weight:600;padding:16px 32px;border:3px solid #fff;border-radius:999px}`)],
 ['pinned-post-prelaunch-1080x1350.png',1080,1350,base(1080,1350,`<div class="bar"></div>
  <div class="c"><h1>ExamStdy<br>is coming.</h1><p>Daily exam practice. One question a day, explained.</p><div class="p">${pills(30)}</div><div class="f">Follow for a daily question</div></div>
  <div class="n">${NOTICE}</div>`,
  `.bar{height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}.c{position:absolute;left:72px;right:72px;top:140px}h1{font-size:124px;font-weight:800;letter-spacing:-.03em;line-height:1}p{font-size:44px;line-height:1.3;color:#d9d6ee;margin:44px 0 48px}.p{display:flex;flex-wrap:wrap;gap:16px}.f{display:inline-block;margin-top:56px;font-size:38px;font-weight:600;padding:20px 34px;border:3px solid #fff;border-radius:999px}
  .n{position:absolute;left:72px;right:72px;bottom:52px;font-size:27px;line-height:1.4;color:#d9d6ee;border-top:1px solid rgba(217,214,238,.35);padding-top:22px}`)],
];
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const pg=await b.newPage();
for(const [f,w,h,html] of jobs){await pg.setViewport({width:w,height:h});await pg.setContent(html,{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);await pg.screenshot({path:OUT+f});console.log('ok',f);}await b.close();})();
