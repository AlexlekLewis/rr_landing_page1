const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs');
(async()=>{const[,,mode,a,b]=process.argv;const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(__dirname+'/web'+q.url))}catch{r.statusCode=404;r.end()}}).listen(0);const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});await p.goto(`http://127.0.0.1:${s.address().port}/o2.html`);await p.evaluate(()=>window.ready);
const L=mode=='t'?a.split(',').map(Number):[...Array(1604).keys()].filter(i=>i%4==+a);
for(const k of L){const t=mode=='t'?k:k/24;const u=await p.evaluate(t=>{setT(t);return document.getElementById('c').toDataURL('image/png')},t);fs.writeFileSync(mode=='t'?`${__dirname}/pk/z_${String(k.toFixed(2)).padStart(5,'0')}.png`:`${__dirname}/fr2/${String(k).padStart(4,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}
await br.close();s.close()})()
