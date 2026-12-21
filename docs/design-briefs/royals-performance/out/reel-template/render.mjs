// node render.mjs data/<slug>.json [frame,frame,...]  -> frames/<slug>/00000.png
import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw;
import fs from 'fs'; import path from 'path';
const dir=path.dirname(new URL(import.meta.url).pathname);
const data=JSON.parse(fs.readFileSync(process.argv[2])); const out=`${dir}/frames/${data.slug}`; fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file://'+dir+'/reel.html'); await p.evaluate(d=>window.init(d),data); await p.waitForTimeout(300);
const T=await p.evaluate(()=>window.T), N=Math.round(T*24);
const only=process.argv[3]?process.argv[3].split(',').map(Number):null;
for(let i=0;i<N;i++){ if(only&&!only.includes(i))continue; await p.evaluate(t=>window.setT(t),i/24); await p.screenshot({path:`${out}/${String(i).padStart(5,'0')}.png`}); }
const cues=await p.evaluate(()=>({SCN:window.SCN,STAMP:window.STAMP,T:window.T}));
fs.writeFileSync(`${out}/cues.json`,JSON.stringify(cues)); await b.close(); console.log('done',N);
