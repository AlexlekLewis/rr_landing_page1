// One-off TEST send of a built issue to named people (Andy, 10 Dec 2026: "send it to Alex ... like we're testing it").
// Not a broadcast: no audience, no list. Images load from the public GitHub branch so the test works before the site deploys.
//   RESEND_API_KEY=... node newsletter/test-send.mjs newsletter/issues/L2027-launch.json alex.lewis@rramelbourne.com
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { build, buildText } from './build.mjs';

const [file, ...to] = process.argv.slice(2);
if (!file || !to.length) { console.error('usage: node newsletter/test-send.mjs <issue.json> <email> [email…]'); process.exit(1); }
const BRANCH = process.env.NEWSLETTER_ASSET_BRANCH || 'claude/friendly-fermi-vmjghq';
const RAW = `https://raw.githubusercontent.com/AlexlekLewis/rr_landing_page1/${BRANCH}`;
const issue = JSON.parse(readFileSync(file, 'utf8'));
if (issue.cover) issue.cover.url = `${RAW}/newsletter/out/${basename(file, '.json')}.cover.jpg`;
const unsub = 'mailto:andy.crook@rramelbourne.com?subject=Unsubscribe';
const html = build(issue, { assetBase: `${RAW}/public`, highlightTbc: true, unsubscribeUrl: unsub });
const text = buildText(issue).replace('{{{RESEND_UNSUBSCRIBE_URL}}}', unsub);
const body = {
  from: process.env.NEWSLETTER_FROM || 'Andy Crook | Royals Academy <andy.crook@rramelbourne.com>',
  reply_to: 'andy.crook@rramelbourne.com',
  to, subject: `[TEST] ${issue.subjects[0]}`, html, text,
};
if (!process.argv.includes('--go')) { console.log(`[dry run] would send "${body.subject}" from ${body.from} to ${to.length} recipient(s), ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`); process.exit(0); }
const res = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
console.log(res.status, await res.text());
