// Makes the 1200x630 pictures people see when a page is shared on WhatsApp, Facebook or iMessage.
// Run: node scripts/share-cards.cjs   (needs Playwright). Output: public/assets/share/<name>.jpg
// Words sit on the panel, never over a player. No prices or closing dates: a shared link lives on.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const PUB = path.join(__dirname, '..', 'public');
const uri = (p) => `data:image/${p.endsWith('webp') ? 'webp' : p.endsWith('png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(path.join(PUB, p)).toString('base64')}`;

const CARDS = [
    ['academy', 'Cricket coaching, Melbourne', 'Train the Royals way', 'assets/elite-program/squad-huddle.webp', '50% 50%'],
    ['camp', '27 March to 10 April 2027', 'High Performance Centre Camp, India', 'assets/home/hpc-camp-team-talk.jpg', '52% 50%'],
    ['info-night', 'Free, online, 45 minutes', 'India Camp Info Night', 'assets/home/hpc-camp-team-talk.jpg', '10% 50%'],
    ['elite', '12 weeks from 13 April', 'Elite Program 2027', 'assets/elite-program/hero-power-swing.webp', '42% 20%'],
    ['junior-royals', 'Boys and girls, 7 to 12', 'Junior Royals', 'assets/community-coaches.jpg', '50% 45%'],
    ['private-coaching', '1-to-1 Academy coaching', 'Private Coaching', 'assets/home/private-coaching-sid-batter-melbourne.jpg', '45% 50%'],
];

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const [name, eyebrow, title, photo, pos] of CARDS) {
        await page.setContent(`<style>
          @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;900&display=swap');
          *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;display:flex;font-family:Montserrat,sans-serif;background:#001D48}
          .p{width:430px;padding:44px 40px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;background:linear-gradient(160deg,#E11F8F 0%,#1226AA 75%,#001D48 100%)}
          .p img{height:230px;align-self:flex-start;margin:-14px 0 0 -52px;filter:brightness(0) invert(1)} h1{font-weight:900;font-size:42px;line-height:1.04;text-transform:uppercase;letter-spacing:-.01em}
          .e{font-weight:700;font-size:21px;margin-bottom:14px} .u{font-weight:700;font-size:20px;margin-top:20px}
          .ph{flex:1;background:url(${uri(photo)}) ${pos}/cover}
        </style><div class="p"><img src="${uri('assets/MELBOURNE_OFFICIAL.png')}"><div><div class="e">${eyebrow}</div><h1>${title}</h1><div class="u">rramelbourne.com</div></div></div><div class="ph"></div>`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: path.join(PUB, 'assets/share', `${name}.jpg`), type: 'jpeg', quality: 84 });
        console.log(name);
    }
    await browser.close();
})();
