/* global process */
// GET /api/hpc-call-cron: 10-minute reminders for "Book a call with Andy" (Andy, 11 Dec 2026:
// "reminders for me and the person also 10 mins before the call is due"). Vercel cron, every
// 5 minutes (vercel.json). Text + email to the customer and to Andy, once per booking.
// Auth: Vercel's cron header (Bearer CRON_SECRET). Env: CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY,
// RESEND_API_KEY, TWILIO_* (texts; emails still go without it), HPC_CALL_ALERT_MOBILE (optional).
import { getSupabase, sendEmail } from './_lib/hpcInfoNight.js';
import { sendSms, twilioReady } from './_lib/privateCoachingSend.js';
import { runCallReminders } from './_lib/hpcCallBooking.js';

export default async function handler(req, res) {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.CRON_SECRET || token !== process.env.CRON_SECRET) return res.status(401).json({ error: 'unauthorised' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not set' });
    try {
        const out = await runCallReminders(getSupabase(), { now: new Date(), sms: twilioReady() ? sendSms : null, email: sendEmail });
        return res.status(200).json(out);
    } catch (e) {
        console.error('hpc call cron failed:', e.message);
        return res.status(500).json({ error: e.message });
    }
}
