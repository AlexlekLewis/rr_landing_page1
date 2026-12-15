/* global process */
// ============================================================
// GET /api/coaching-daily-report: the daily coaching email to Andy (Andy, 15 Dec 2026:
// "any private coaching requests that come in, one-on-ones or 1 to 2 training partners,
// I want to get that report per day in my inbox", and whether the coach acted on it).
// Vercel cron, 20:30 UTC daily (7:30am Melbourne in summer). Recipients live in
// daily_reports (report = 'coaching-daily'), not in code.
// Auth: Bearer CRON_SECRET, or ?key=<daily_reports.trigger_key>. &dry=1 returns the email as JSON.
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { renderDailyReport } from './_lib/coachingFollowup.js';
import { sendEmail } from './_lib/privateCoachingSend.js';
import { COACHES } from '../src/components/premium-coaching/premiumCoachingData.js';
import { ALEX_ALERT_TO } from './notify-coach-applications.js';

const REPORT = 'coaching-daily';

export default async function handler(req, res) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'not set up' });
    const sb = createClient(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co', process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data: cfg } = await sb.from('daily_reports').select('*').eq('report', REPORT).maybeSingle();
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const key = String(req.query?.key || '');
    const ok = (process.env.CRON_SECRET && token === process.env.CRON_SECRET) || (cfg?.trigger_key && key === cfg.trigger_key);
    if (!ok) return res.status(401).json({ error: 'unauthorised' });
    if (!cfg?.enabled) return res.status(200).json({ skipped: 'report disabled' });

    const now = new Date();
    const since = new Date(now.getTime() - 86400000).toISOString();
    const waitFrom = new Date(now.getTime() - 48 * 3600000).toISOString();
    const recent = new Date(now.getTime() - 30 * 86400000).toISOString();
    const [enq, bookings, answers, waiting, apps, coaches] = await Promise.all([
        sb.from('private_coaching_enquiries').select('*').gte('created_at', since).order('created_at'),
        sb.from('premium_private_coaching_requests').select('*').eq('payment_status', 'paid').gte('paid_at', since).order('paid_at'),
        sb.from('private_coaching_enquiries').select('*').gte('outcome_at', since).order('outcome_at'),
        // With the coach 48h+, and either no answer or "couldn't reach them yet".
        sb.from('private_coaching_enquiries').select('*').gte('created_at', recent).lte('created_at', waitFrom)
            .or('outcome.is.null,outcome.eq.no_answer').neq('status', 'booked').neq('status', 'closed').order('created_at'),
        sb.from('coaching_opportunities_applications').select('full_name, suburb, phone, email, created_at, notified_at').gte('created_at', since).order('created_at'),
        sb.from('private_coaching_coaches').select('coach_slug, name'),
    ]);
    const err = [enq, bookings, answers, waiting, apps].find((r) => r.error);
    if (err) return res.status(500).json({ error: err.error.message });

    const coachNames = Object.fromEntries(COACHES.map((c) => [c.slug, c.name]));
    for (const c of coaches.data || []) coachNames[c.coach_slug] = c.name;
    const report = renderDailyReport({
        now: now.toISOString(), enquiries: enq.data || [], bookings: bookings.data || [], answers: answers.data || [],
        waiting: waiting.data || [], applications: apps.data || [], coachNames, alexTo: ALEX_ALERT_TO,
    });
    if (req.query?.dry === '1') return res.status(200).json(report);

    const to = (cfg.recipients || []).filter(Boolean);
    if (!to.length) return res.status(200).json({ skipped: 'no recipients' });
    await sendEmail({ to, subject: report.subject, html: report.html });
    await sb.from('daily_reports').update({ last_sent_at: now.toISOString() }).eq('report', REPORT);
    return res.status(200).json({ ok: true, to, subject: report.subject });
}
