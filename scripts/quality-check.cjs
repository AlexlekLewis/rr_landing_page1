// QUALITY CHECK: opens every public page on a phone screen and lists anything a customer would trip on.
// Run: node scripts/quality-check.cjs [site address] [ISO date to pretend it is]
// Checks: pages that don't load, broken pictures and links, dead buttons, sideways scrolling, missing
// title/description, shared-link picture, offers past their closing date, words we don't use.
// It only reads: it never submits a form, and it blocks analytics so it isn't counted as a visitor.
const { chromium } = require('playwright');

const BASE = (process.argv[2] || 'https://rramelbourne.com').replace(/\/$/, '');
const NOW = process.argv[3] ? new Date(process.argv[3]) : new Date();
const LIVE = 'https://rramelbourne.com';
const BANNED = /T20 Elite|webinar|Future Royals|Mini Royals|lorem ipsum|undefined|\bNaN\b|limited (spots|places)|(places|spots) are limited|Finding a way to win|be the first to review/i;
const ENDS = /[^\n]*(?:until|ends?|before|by)(?: \w+,?){0,3} (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?: (20\d\d))?[^\n]*/gi;
const strip = (u) => u.split('#')[0].split('?')[0];

(async () => {
    const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
    const queue = [...sitemap.matchAll(/<loc>([^<]*)/g)].map((m) => m[1].replace(LIVE, BASE));
    const seen = new Set(queue);
    const problems = [];
    const files = new Map();
    const add = (page, what) => problems.push(`${page.replace(BASE, '') || '/'} | ${what}`);
    const browser = await chromium.launch();

    const open = async (url) => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        try {
            await page.clock.setFixedTime(NOW);
            await page.route('**/*', (r) => (r.request().method() === 'GET' && !/facebook|posthog|googletag|google-analytics|clarity/.test(r.request().url()) ? r.continue() : r.abort()));
            page.on('pageerror', (e) => add(url, `page error: ${e.message.slice(0, 120)}`));
            const raw = await (await fetch(url, { headers: { 'user-agent': 'facebookexternalhit/1.1' } })).text();
            const share = raw.match(/property="og:image" content="([^"]*)/);
            if (!share) add(url, 'no picture or title when the link is shared');
            else files.set(share[1].replace(LIVE, BASE), url);
            const res = await page.goto(url, { waitUntil: 'load', timeout: 30000 });
            if (!res.ok()) add(url, `page answers ${res.status()}`);
            await page.waitForTimeout(1500);
            const d = await page.evaluate(async () => {
                document.querySelectorAll('details').forEach((x) => { x.open = true; });
                for (let y = 0; y < document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => { setTimeout(r, 60); }); }
                await new Promise((r) => { setTimeout(r, 600); });
                return {
                    text: document.body.innerText,
                    title: document.title,
                    desc: document.querySelector('meta[name=description]')?.content,
                    wide: document.documentElement.scrollWidth - window.innerWidth,
                    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.src).map((i) => i.src),
                    links: [...document.querySelectorAll('a')].map((a) => [a.innerText.trim().slice(0, 40), a.getAttribute('href'), a.href]),
                };
            });
            if (d.text.length < 400) add(url, 'almost empty page');
            if (/page not found|404/i.test(d.text.slice(0, 600))) add(url, 'shows "page not found"');
            if (!d.title || !d.desc) add(url, 'no title or description for Google');
            if (d.wide > 2) add(url, `scrolls sideways by ${d.wide}px on a phone`);
            d.broken.forEach((b) => add(url, `broken picture ${b}`));
            // Old news stories, legal pages and tour terms are records, so their past dates are fine.
            if (!/\/news\/|privacy|terms/.test(url)) {
                const word = d.text.match(BANNED);
                if (word) add(url, `wording: "${word[0]}"`);
                for (const m of d.text.matchAll(ENDS)) {
                    // No year written: take the one that puts the date nearest to today.
                    const at = (y) => new Date(`${m[1]} ${m[2]} ${y} 23:59:59 GMT+1100`);
                    const y0 = NOW.getFullYear();
                    const when = m[3] ? at(m[3]) : [y0 - 1, y0, y0 + 1].map(at).sort((p, q) => Math.abs(p - NOW) - Math.abs(q - NOW))[0];
                    const paused = /christmas/i.test(m[0]) && NOW < new Date('2027-01-27T00:00:00+11:00');
                    if (when < NOW && !paused) add(url, `past date still showing: "${m[0].trim().slice(0, 110)}"`);
                }
            }
            for (const [text, href, full] of d.links) {
                if (!href || href === '#') { add(url, `button goes nowhere: "${text}"`); continue; }
                const u = strip(full).replace(LIVE, BASE);
                if (!u.startsWith(BASE) || /admin/i.test(u)) continue;
                if (/\.\w{2,4}$/.test(u.replace(BASE, ''))) files.set(u, url);
                else if (!seen.has(u) && !seen.has(u.replace(/\/$/, '')) && seen.size < 150) { seen.add(u); queue.push(u); }
            }
        } catch (e) { add(url, `did not open: ${e.message.split('\n')[0].slice(0, 120)}`); }
        await ctx.close();
    };

    let next = 0;
    let busy = 0;
    await new Promise((done) => {
        const go = () => {
            if (next >= queue.length && !busy) { done(); return; }
            while (busy < 6 && next < queue.length) { busy += 1; open(queue[next++]).finally(() => { busy -= 1; go(); }); }
        };
        go();
    });
    await browser.close();
    await Promise.all([...files].map(async ([f, from]) => { const r = await fetch(f, { method: 'HEAD' }).catch(() => null); if (!r?.ok || /text\/html/.test(r.headers.get('content-type') || '')) add(from, `missing file ${f}`); }));
    console.log(`${seen.size} pages and ${files.size} files checked, ${new Set(problems).size} problems`);
    [...new Set(problems)].sort().forEach((p) => console.log(p));
})();
