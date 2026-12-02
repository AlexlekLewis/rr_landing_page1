/* global process */
// ============================================================
// GET /api/hpc-camp-daily-report — the HPC Camp 2027 daily email (Andy, 2 Dec 2026).
// Vercel cron, every day at 20:00 UTC (7am Melbourne in summer, 6am in winter).
// Recipients live in the daily_reports table (report = 'hpc-camp-2027'), not in code.
// Auth: Vercel's cron header (Bearer CRON_SECRET), or ?key=<daily_reports.trigger_key> to send
// one now. Add &dry=1 to get the email back as JSON instead of sending it.
// ============================================================
import { getSupabase } from './_lib/hpcCamp.js';
import { renderReport } from './_lib/hpcCampReport.js';

const REPORT = 'hpc-camp-2027';

export default async function handler(req, res) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'not set up' });
    const sb = getSupabase();
    const { data: cfg } = await sb.from('daily_reports').select('*').eq('report', REPORT).maybeSingle();
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const key = String(req.query?.key || '');
    const ok = (process.env.CRON_SECRET && token === process.env.CRON_SECRET) || (cfg?.trigger_key && key === cfg.trigger_key);
    if (!ok) return res.status(401).json({ error: 'unauthorised' });
    if (!cfg?.enabled) return res.status(200).json({ skipped: 'report disabled' });

    const since = new Date(Date.now() - 8 * 86400000).toISOString();
    const events = [];
    for (let from = 0; from < 50000; from += 1000) {
        const { data, error } = await sb.from('page_analytics')
            .select('session_id, event_type, event_data, referrer, created_at')
            .eq('page_path', '/tours')
            .in('event_type', ['page_view', 'section_visible', 'form_start', 'form_submit'])
            .gte('created_at', since)
            .order('created_at')
            .range(from, from + 999);
        if (error) return res.status(500).json({ error: error.message });
        events.push(...(data || []));
        if (!data || data.length < 1000) break;
    }
    const { data: bookings, error: bErr } = await sb.from('hpc_camp_2027_bookings')
        .select('player_name, parent_name, email, phone, plan, is_member, status, created_at, paid_at, amount_paid_cents, due_today_cents, tour_total_cents, kit_cents, last_payment_failed_at, notes');
    if (bErr) return res.status(500).json({ error: bErr.message });
    const real = (bookings || []).filter((b) => !/^TEST/i.test(b.notes || ''));

    // Info night sign-ups (/tours/info-night). If the table isn't there yet (migration not
    // applied) the report still goes, without that section.
    let infoNights = null;
    const { data: infoRows, error: iErr } = await sb.from('hpc_info_night_registrations')
        .select('session_id, session_start, parent_name, attendee_role, email, mobile, player_name, player_age_band, academy_member, question, utm_source, created_at, cancelled_at');
    if (iErr) console.warn('hpc info night rows not loaded:', iErr.message);
    else infoNights = { registrations: infoRows || [], since: cfg.last_sent_at || null };

    const report = renderReport({ events, bookings: real, infoNights });
    if (req.query?.dry === '1') return res.status(200).json({ subject: report.subject, html: report.html });

    const to = (cfg.recipients || []).filter(Boolean);
    if (!to.length) return res.status(200).json({ skipped: 'no recipients' });
    if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'RESEND_API_KEY not set' });
    const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Royals Melbourne Academy <onboarding@resend.dev>',
            to,
            reply_to: 'info@rramelbourne.com',
            subject: report.subject,
            html: report.html,
        }),
    });
    if (!r.ok) return res.status(502).json({ error: `email failed (${r.status})`, detail: (await r.text()).slice(0, 300) });
    await sb.from('daily_reports').update({ last_sent_at: new Date().toISOString() }).eq('report', REPORT);
    return res.status(200).json({ sent: to.length, subject: report.subject });
}
