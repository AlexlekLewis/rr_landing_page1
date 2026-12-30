/* global process */
// GET /api/thank-you-cron: thank-you emails for free sign-ups, and a second try for any
// thank-you that failed to send. Vercel cron, every 10 minutes (vercel.json).
// Auth: Bearer CRON_SECRET. Env: CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY.
import { getSupabase } from './_lib/hpcInfoNight.js';
import { runSignupThankYous } from './_lib/thankYou.js';

export default async function handler(req, res) {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.CRON_SECRET || token !== process.env.CRON_SECRET) return res.status(401).json({ error: 'unauthorised' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.RESEND_API_KEY) return res.status(500).json({ error: 'not configured' });
    try {
        const out = await runSignupThankYous(getSupabase());
        if (out.errors.length) console.error('thank-you cron:', out.errors.join('; '));
        return res.status(out.errors.length ? 500 : 200).json(out);
    } catch (e) {
        console.error('thank-you cron failed:', e.message);
        return res.status(500).json({ error: e.message });
    }
}
