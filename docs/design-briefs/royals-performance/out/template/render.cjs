// node render.cjs <data name>   e.g. node render.cjs sharvi-bellur  -> ../sharvi-bellur/*.png
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const D=process.argv[2]||'sharvi-bellur',out=path.join(__dirname,'..',D);fs.mkdirSync(out,{recursive:true});
const FR=[['feed','1-Feed-1080x1350',1080,1350],['feed','Carousel-1-Cover-1080x1350',1080,1350],['moment','Carousel-2-The-Moment-1080x1350',1080,1350],['chase','Carousel-3-The-Chase-1080x1350',1080,1350],['numbers','Carousel-4-The-Numbers-1080x1350',1080,1350],['story','2-Story-1080x1920',1080,1920],['hero','3-Web-Hero-1600x900',1600,900]];
(async()=>{const b=await chromium.launch();for(const [f,n,w,h] of FR){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+path.join(__dirname,'spotlight.html')+`?f=${f}&d=${D}`);await p.waitForSelector('body[data-ready]');await p.waitForTimeout(400);
await p.screenshot({path:path.join(out,`Royals-Spotlight-${D}-${n}.png`),clip:{x:0,y:0,width:w,height:h}});await p.close();console.log(n)}await b.close()})();
