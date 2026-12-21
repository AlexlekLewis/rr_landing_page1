const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [f,w,h] of [['tile',1080,1350],['story',1080,1920],['hero',1600,900]]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+__dirname+'/spotlight.html?fmt='+f);await p.waitForTimeout(700);await p.screenshot({path:__dirname+'/out-'+f+'.png'});await p.close()}
await b.close()})();
