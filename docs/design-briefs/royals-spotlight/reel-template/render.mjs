// node render.mjs data/<slug>.json <916|45> [frame,frame,...]  -> frames/<slug>_<aspect>/00000.png + cues.json
import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw;
import fs from 'fs'; import path from 'path';
const dir=path.dirname(new URL(import.meta.url).pathname);
const data=JSON.parse(fs.readFileSync(process.argv[2])); const asp=process.argv[3]||'916', H=asp==='45'?1350:1920;
const out=`${dir}/frames/${data.slug}_${asp}`; fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:H},deviceScaleFactor:1});
await p.goto('file://'+dir+'/reel.html'); await p.evaluate(d=>window.init(d),data); await p.waitForTimeout(300);
const T=await p.evaluate(()=>window.T), N=Math.round(T*24);
const only=process.argv[4]?process.argv[4].split(',').map(Number):null;
for(let i=0;i<N;i++){ if(only&&!only.includes(i))continue; await p.evaluate(t=>window.setT(t),i/24); await p.screenshot({path:`${out}/${String(i).padStart(5,'0')}.png`}); }
fs.writeFileSync(`${out}/cues.json`,JSON.stringify(await p.evaluate(()=>window.CUES))); await b.close(); console.log('done',N);
