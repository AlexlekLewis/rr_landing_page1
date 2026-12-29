/* global process */
// ============================================================
// GET /api/hpc-info-night-cron: HPC Camp 2027 info night emails. Vercel cron, every
// 15 minutes (vercel.json). Sends, once each (the *_sent_at columns):
//   the confirmation again if the sign-up's own send failed,
//   the 24h reminder ("Tomorrow night, 8:15pm"), the 1h reminder ("We start at 8:15pm"),
//   the follow-up: 15 min after the session ends for people marked as joined ("Thanks for joining
//   us") or not joined ("Sorry I missed you"); at 10am the next day, in neutral wording, for
//   anyone whose attendance isn't marked.
// Timing rules: dueEmail() in src/lib/hpcInfoNight.js. Cancelled rows are never emailed.
// Auth: Vercel's cron header (Bearer CRON_SECRET), as api/notify-coach-applications.js.
// Env: CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL,
//      HPC_INFO_NIGHT_ZOOM_LINKS, HPC_INFO_NIGHT_RECORDINGS.
// ============================================================
import { getSupabase, runInfoNightCron } from './_lib/hpcInfoNight.js';

export default async function handler(req, res) {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.CRON_SECRET || token !== process.env.CRON_SECRET) return res.status(401).json({ error: 'unauthorised' });
    if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'RESEND_API_KEY not set' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not set' });
    try {
        const out = await runInfoNightCron(getSupabase(), { now: new Date() });
        return res.status(out.failed ? 207 : 200).json(out);
    } catch (e) {
        console.error('hpc info night cron failed:', e.message);
        return res.status(500).json({ error: e.message });
    }
}
