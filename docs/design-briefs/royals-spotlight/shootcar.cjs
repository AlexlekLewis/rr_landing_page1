const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const f of ['moment','chase','numbers']){const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://'+__dirname+'/car-'+f+'.html');await p.waitForTimeout(600);await p.screenshot({path:__dirname+'/car-'+f+'.png'});await p.close()}
await b.close()})();
