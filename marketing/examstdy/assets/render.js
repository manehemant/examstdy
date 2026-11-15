const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const OUT = '/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/';
const FONT = "<style>"+require("fs").readFileSync(process.env.INTER_CSS,"utf8")+"</style>";
const base = (w,h,body,css='') => `<!doctype html><html><head>${FONT}<style>
*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif}
${css}</style></head><body>${body}</body></html>`;
const INK='#1e1b3a';
const mark = (size, arc=true) => `<svg width="${size}" height="${size}" viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>
<rect width="1080" height="1080" fill="${INK}"/>
${arc?`<path d="M 960 540 A 420 420 0 0 1 540 960" fill="none" stroke="url(#g)" stroke-width="44" stroke-linecap="round"/>`:''}
<text x="548" y="548" text-anchor="middle" dominant-baseline="central" font-family="Inter,system-ui" font-weight="800" font-size="600" fill="#fff">E</text></svg>`;
const pills = (fs) => [['JEE','#6366f1','#fff'],['NEET','#10b981',INK],['UPSC','#f97316',INK],['MPSC','#ec4899','#fff'],['GRE®','#06b6d4',INK],['SAT®','#7c3aed','#fff']]
  .map(([t,b,c])=>`<span style="background:${b};color:${c};font-weight:800;font-size:${fs}px;padding:${fs*.35}px ${fs*.8}px;border-radius:999px">${t}</span>`).join('');
const glow = `background:${INK};background-image:radial-gradient(circle at 92% 0%,rgba(236,72,153,.55),transparent 38%),radial-gradient(circle at 78% 10%,rgba(139,92,246,.6),transparent 45%);`;
const icons = {
 start: mark(560,false),
 jee: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>`,
 neet: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>`,
 upsc: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>`,
 mpsc: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6M3 21h18"/></svg>`,
 gre: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8l10-5 10 5-10 5z"/><path d="M6 10.5V16c3 2.5 9 2.5 12 0v-5.5M22 8v6"/></svg>`,
 tips: `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>`,
};
const hl = {start:INK,jee:'#6366f1',neet:'#10b981',upsc:'#f97316',mpsc:'#ec4899',gre:'#06b6d4',tips:'#f5f3ff'};
const jobs = [
 ['profile-1080.png',1080,1080, base(1080,1080, mark(1080))],
 ['profile-white-1080.png',1080,1080, base(1080,1080, mark(1080).replace(`fill="${INK}"/>`,'fill="#fff"/>').replace('fill="#fff">E','fill="'+INK+'">E'))],
 ['fb-cover-1702x630.png',1702,630, base(1702,630,`<div class="w"><h1>Daily practice for the exam<br>you're preparing for</h1><div class="p">${pills(30)}</div><div class="u">examstdy.com</div></div>`,
   `body{${glow}}.w{position:absolute;left:236px;width:1230px;top:0;height:630px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;color:#fff;text-align:center}
    h1{font-size:72px;font-weight:800;letter-spacing:-.02em;line-height:1.08}.p{display:flex;gap:16px}.u{position:absolute;right:0;bottom:36px;font-weight:600;font-size:28px;color:#d9d6ee}`)],
 ['pinned-post-1080x1350.png',1080,1350, base(1080,1350,`<div class="bar"></div><div class="m">${mark(120,false)}</div>
   <div class="c"><h1>ExamStdy<br>is coming.</h1><p>Daily practice for the exam you're preparing for. One question a day, explained.</p><div class="p">${pills(30)}</div></div>
   <div class="f">Follow for a daily question</div>`,
   `body{${glow}color:#fff}.bar{height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}.m{position:absolute;top:76px;left:72px;border-radius:28px;overflow:hidden;width:120px;height:120px;box-shadow:0 0 0 2px rgba(255,255,255,.15)}
    .c{position:absolute;left:72px;right:72px;top:300px}h1{font-size:128px;font-weight:800;letter-spacing:-.03em;line-height:1}p{font-size:46px;line-height:1.3;color:#d9d6ee;margin:48px 0 56px}.p{display:flex;flex-wrap:wrap;gap:16px}
    .f{position:absolute;left:72px;bottom:80px;font-size:40px;font-weight:600;padding:22px 36px;border:3px solid #fff;border-radius:999px}`)],
 ...Object.keys(hl).map(k=>[`ig-highlight-${k}.png`,1080,1920, base(1080,1920,`<div style="width:1080px;height:1920px;display:flex;align-items:center;justify-content:center;background:${hl[k]}">${k==='start'?`<div style="border-radius:150px;overflow:hidden;width:560px;height:560px">${icons[k]}</div>`:icons[k]}</div>`)]),
];
(async()=>{
 const b = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});
 const pg = await b.newPage();
 for (const [f,w,h,html] of jobs){
  await pg.setViewport({width:w,height:h,deviceScaleFactor:1});
  await pg.setContent(html,{waitUntil:'load'}); await pg.evaluate(()=>document.fonts.ready);
  await pg.screenshot({path:OUT+f}); console.log('ok',f);
 }
 // resized profile exports
 for (const s of [400,320,640,800]){
  await pg.setViewport({width:s,height:s}); await pg.setContent(base(s,s,mark(s)),{waitUntil:'load'}); await pg.evaluate(()=>document.fonts.ready);
  await pg.screenshot({path:OUT+`profile-${s}.png`}); console.log('ok',s);
 }
 await b.close();
})();
