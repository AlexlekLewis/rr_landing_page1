const {chromium}=require('playwright');const d=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
await p.goto('file://'+d+'/deck.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
const n=await p.$$eval('section',x=>x.length);
for(let i=0;i<n;i++){const el=(await p.$$('section'))[i];await el.screenshot({path:`${d}/../png/s${String(i+1).padStart(2,'0')}.png`})}
await p.pdf({path:d+'/../Royals_Mid-Season_Check-In.pdf',width:'1920px',height:'1080px',printBackground:true,preferCSSPageSize:true});
await b.close();console.log(n)})();
