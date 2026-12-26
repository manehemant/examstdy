const puppeteer = require('/Users/anuppatil/Projects/SATPrep/tests/node_modules/puppeteer-core');
const fs=require('fs'), path=require('path');
const OUT=process.env.OUT||__dirname+'/'; // run: INTER_CSS=<inter css with embedded woff2> node render-ads-v2.js
// v2 (2026-11-21, draft for owner review): no 18+ line (owner), sign up first ("Free account to start"),
// no "a day" claim (bank ~75 after no-easy), medium/hard audited items only (IDs below).
const FONT="<style>"+fs.readFileSync(process.env.INTER_CSS,'utf8')+"</style>";
const LOGO='data:image/png;base64,'+fs.readFileSync('/Users/anuppatil/Projects/SATPrep/marketing/examstdy/assets/profile-400.png').toString('base64');
const INK='#1e1b3a', TINT='#f5f3ff', ACC='#7c3aed';
const ADS={
 upsc:{item:'csat:szd2fq67i3 rev 2 (medium, approved)',pill:'UPSC Prelims · CSAT practice',pbg:'#f97316',pfg:INK,
  stem:'What number comes next in the series<br><b>5, 7, 12, 22, 39, 65, ?</b>',stemS:'What number comes next<br>in the series<br><b>5, 7, 12, 22, 39, 65, ?</b>',
  opts:[['A','91'],['B','101'],['C','102'],['D','115']],ok:2,
  expl:'Gaps 2, 5, 10, 17, 26 are n² + 1. Next gap: 6² + 1 = 37, so 65 + 37 = 102.',
  foot:'Independent practice, not affiliated with UPSC'},
 mpsc:{item:'csat:uwz23z734l rev 2 (medium, approved)',pill:'MPSC Prelims · CSAT practice',pbg:'#ec4899',pfg:'#fff',
  stem:'What is the units digit of<br><b>8<sup>43</sup> × 7<sup>66</sup>?</b>',
  opts:[['A','2'],['B','6'],['C','8'],['D','9']],ok:2,
  expl:'8<sup>43</sup> ends in 2 (cycle 8, 4, 2, 6); 7<sup>66</sup> ends in 9 (cycle 7, 9, 3, 1). 2 × 9 = 18, so 8.',
  foot:'Independent practice, not affiliated with MPSC'},
};
function html(a,w,h,story){
 const top=story?260:0, bottom=story?350:0, right=story?120:0;
 const opts=a.opts.map(([l,t],i)=>`<div class="o${i===a.ok?' ok':''}"><span class="l">${l}</span><span>${t}</span>${i===a.ok?'<span class="tick">✓</span>':''}</div>`).join('');
 return `<!doctype html><html><head>${FONT}<style>
*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:${INK};background:${TINT}}
.bar{position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(135deg,#8b5cf6,#ec4899)}
.wrap{position:absolute;left:64px;right:${64+right}px;top:${top+56}px;bottom:${story?bottom+130:150}px;display:flex;flex-direction:column}
.hd{display:flex;align-items:center;gap:20px}.hd img{width:76px;height:76px;border-radius:18px}.hd .bn{font-weight:800;font-size:40px;letter-spacing:-.02em}
.pill{align-self:flex-start;margin-top:${story?56:40}px;background:${a.pbg};color:${a.pfg};font-weight:800;font-size:34px;padding:12px 28px;border-radius:999px}
.q{margin-top:${story?44:36}px;font-size:46px;line-height:1.3;font-weight:600}.q b{font-weight:800;font-size:56px;letter-spacing:.01em}
sup{font-size:.6em;vertical-align:.75em;line-height:0}
.os{margin-top:${story?44:36}px;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.o{display:flex;align-items:center;gap:22px;background:#fff;border:3px solid #ddd6fe;border-radius:999px;padding:18px 28px;font-size:44px;font-weight:600;position:relative}
.o .l{width:58px;height:58px;border-radius:50%;background:${TINT};color:${ACC};font-weight:800;font-size:32px;display:flex;align-items:center;justify-content:center;flex:none}
.o.ok{background:#ecfdf5;border-color:#047857;color:#047857;font-weight:800}.o.ok .l{background:#047857;color:#fff}.tick{margin-left:auto;font-size:44px}
.ex{margin-top:${story?40:32}px;background:#fff;border-left:10px solid ${ACC};border-radius:16px;padding:22px 28px;font-size:34px;line-height:1.35}.ex b{color:${ACC};font-weight:800}
.ft{position:absolute;left:${story?64:0}px;right:${story?64+right:0}px;bottom:${story?bottom:0}px;${story?'border-radius:20px;':''}background:${INK};color:#fff;font-size:32px;font-weight:600;padding:22px ${story?32:64}px;line-height:1.35}
.tg{margin-top:auto;padding-top:40px;margin-bottom:${story?36:44}px;font-size:44px;line-height:1.3;font-weight:800;letter-spacing:-.01em}.tg em{font-style:normal;color:${ACC}}
.ft span{color:#fff;font-weight:600;display:block}
</style></head><body><div class="bar"></div><div class="wrap">
<div class="hd"><img src="${LOGO}"><span class="bn">ExamStdy</span></div>
<div class="pill">${a.pill}</div><div class="q">${story&&a.stemS?a.stemS:a.stem}</div><div class="os">${opts}</div>
<div class="ex"><b>Explanation:</b> ${a.expl}</div><div class="tg">Short practice sets, medium to hard.<br><em>A hint and an explanation for every question.</em></div></div>
<div class="ft">examstdy.com · Free account to start<span>${a.foot}</span></div></body></html>`;
}
(async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});const pg=await b.newPage();
for(const k of Object.keys(ADS)) for(const [w,h,story,suf] of [[1080,1350,false,'feed-1080x1350'],[1080,1920,true,'story-1080x1920']]){
 const f=`${k}-v2-${suf}.png`;await pg.setViewport({width:w,height:h});await pg.setContent(html(ADS[k],w,h,story),{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);
 const ov=await pg.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();const ft=r('.ft'),tg=r('.tg'),hd=r('.hd');let maxR=0;document.querySelectorAll('.wrap *,.ft').forEach(e=>{maxR=Math.max(maxR,e.getBoundingClientRect().right)});return {top:Math.round(hd.top),tgBottom:Math.round(tg.bottom),gapExTg:Math.round(tg.top+40-document.querySelector('.ex').getBoundingClientRect().bottom),ftTop:Math.round(ft.top),ftBottom:Math.round(ft.bottom),ftLines:Math.round(ft.height),maxRight:Math.round(maxR)}});
 await pg.screenshot({path:OUT+f});console.log('ok',f,JSON.stringify(ov));}
await b.close();})();
