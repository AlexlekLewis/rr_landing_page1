// Builds the Royals Spotlight lockups (SVG with embedded Montserrat + transparent PNG).
// Usage: node build-lockup.cjs   (run from this folder)
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const A=path.join(__dirname,'../template/assets');
const f800=fs.readFileSync(A+'/montserrat-latin-800-normal.woff2').toString('base64');
const f900=fs.readFileSync(A+'/montserrat-latin-900-normal.woff2').toString('base64');
const FONT=`<style>@font-face{font-family:MS;font-weight:800;src:url(data:font/woff2;base64,${f800})}@font-face{font-family:MS;font-weight:900;src:url(data:font/woff2;base64,${f900})}</style>`;
const PINK='#E11F8F',NAVY='#001D48';
// spotlight mark: lamp + beam + pool, drawn in a 120x200 box
function mark(x,y,s,id,lamp){return `<g transform="translate(${x},${y}) scale(${s})">
<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="${PINK}" stop-opacity=".55"/><stop offset="1" stop-color="${PINK}" stop-opacity=".08"/></linearGradient>
<radialGradient id="g${id}"><stop offset="0" stop-color="${lamp}" stop-opacity=".6"/><stop offset="1" stop-color="${lamp}" stop-opacity="0"/></radialGradient><radialGradient id="p${id}"><stop offset="0" stop-color="${PINK}" stop-opacity=".95"/><stop offset=".6" stop-color="${PINK}" stop-opacity=".45"/><stop offset="1" stop-color="${PINK}" stop-opacity="0"/></radialGradient></defs>
<circle cx="60" cy="10" r="16" fill="url(#g${id})"/>
<polygon points="54,10 66,10 118,182 2,182" fill="url(#b${id})"/>
<ellipse cx="60" cy="184" rx="62" ry="14" fill="url(#p${id})"/>
<circle cx="60" cy="10" r="7" fill="${lamp}"/></g>`}
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.setContent(`<svg xmlns="http://www.w3.org/2000/svg">${FONT}<text id="r" font-family="MS" font-weight="800" font-size="44" letter-spacing="15">ROYALS</text><text id="s" font-family="MS" font-weight="900" font-size="132" letter-spacing="-2">SPOTLIGHT</text></svg>`);
await p.waitForTimeout(500);
const m=await p.evaluate(()=>{const r=document.getElementById('r').getBBox(),s=document.getElementById('s').getBBox();return{rw:r.width,sw:s.width}});
const out=[];
// HORIZONTAL: mark 120x200 at left, text block right
for(const [name,txt,lamp] of [['dark','#fff','#fff'],['light',NAVY,NAVY]]){
 const tx=150,W=Math.ceil(tx+m.sw+4),H=200;
 out.push([`royals-spotlight-horizontal-${name}`,W,H,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${FONT}${mark(0,0,1,'h'+name,lamp)}
<text x="${tx+3}" y="66" font-family="MS" font-weight="800" font-size="44" letter-spacing="15" fill="${txt}">ROYALS</text>
<text x="${tx}" y="186" font-family="MS" font-weight="900" font-size="132" letter-spacing="-2" fill="${PINK}">SPOTLIGHT</text></svg>`]);
 // STACKED: mark on top centred, words centred
 const SW=Math.ceil(m.sw+8),SH=200+40+44+18+120,cx=SW/2;
 out.push([`royals-spotlight-stacked-${name}`,SW,SH,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}">${FONT}${mark(cx-60,0,1,'s'+name,lamp)}
<text x="${cx+7}" y="${200+40+34}" text-anchor="middle" font-family="MS" font-weight="800" font-size="44" letter-spacing="15" fill="${txt}">ROYALS</text>
<text x="${cx}" y="${SH-8}" text-anchor="middle" font-family="MS" font-weight="900" font-size="132" letter-spacing="-2" fill="${PINK}">SPOTLIGHT</text></svg>`]);
}
// BADGE (small use, news cards): navy chip, mark + one line
{const fs1=40,rw=m.rw*40/44-6*(15*40/44-8),sw=m.sw*40/132; const W=Math.ceil(24+42+18+rw+14+sw+28),H=72;
 out.push(['royals-spotlight-badge',W,H,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${FONT}<rect width="${W}" height="${H}" rx="6" fill="${NAVY}"/>${mark(24,6,0.3,'bd','#fff')}
<text x="${24+42+18}" y="50" font-family="MS" font-weight="800" font-size="40" letter-spacing="8" fill="#fff">ROYALS</text>
<text x="${24+42+18+rw+14}" y="50" font-family="MS" font-weight="900" font-size="40" letter-spacing="-0.6" fill="${PINK}">SPOTLIGHT</text></svg>`]);}
for(const [n,W,H,svg] of out){fs.writeFileSync(path.join(__dirname,n+'.svg'),svg);
 const q=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});await q.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);await q.waitForTimeout(300);
 await q.screenshot({path:path.join(__dirname,n+'.png'),omitBackground:true,clip:{x:0,y:0,width:W,height:H}});await q.close();console.log(n,W,H)}
await b.close()})();
