/* global process */
// ============================================================
// Private coaching: make sure every enquiry is acted on (Andy, 15 Dec 2026: "forward that
// immediately to the coach … then wait for 36 to 48 hours, send them an email and ask them
// if they have acted upon that and what the outcome was").
//
// GET (Vercel cron, every 15 min, Bearer CRON_SECRET):
//   1. Any enquiry from the last 30 days that never reached the coach's own inbox
//      (coach_emailed_at null) and whose coach now has an email on file → sent to the coach.
//   2. Any enquiry with the coach 36h+ and no answer → one "did you get in touch?" email,
//      with four one-tap answers. Replies by email go to Andy.
// GET ?id&t&o  (a coach taps an answer): saves it, shows a thank-you page with a note box.
// POST ?id&t&o (the note box): saves the note.
// The answers appear in the daily report (api/coaching-daily-report.js).
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { enquiryAlert } from './private-coaching-enquiry.js';
import { sendEmail, academyInbox } from './_lib/privateCoachingSend.js';
import { OUTCOMES, OUTCOME_STATUS, dueForFollowup, followupEmail, outcomePage, badLinkPage } from './_lib/coachingFollowup.js';

const BASE = process.env.VITE_APP_URL || 'https://rramelbourne.com';
const REPLY_TO = 'andy.crook@whitewallsport.com';
const db = () => createClient(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co', process.env.SUPABASE_SERVICE_ROLE_KEY);
const UUID = /^[0-9a-f-]{36}$/i;

async function recordOutcome(req, res, sb) {
    const id = String(req.query.id || '');
    const t = String(req.query.t || '');
    const o = String(req.query.o || '');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (!UUID.test(id) || !UUID.test(t) || !OUTCOMES[o]) return res.status(404).send(badLinkPage());
    const { data: q } = await sb.from('private_coaching_enquiries').select('*').eq('id', id).eq('outcome_token', t).maybeSingle();
    if (!q) return res.status(404).send(badLinkPage());

    const patch = { outcome: o, outcome_at: new Date().toISOString() };
    if (OUTCOME_STATUS[o] && q.status !== 'booked') patch.status = OUTCOME_STATUS[o];
    let noteSaved = false;
    if (req.method === 'POST') {
        const note = String((req.body && req.body.note) || '').trim().slice(0, 1000);
        patch.outcome_note = note || null;
        noteSaved = true;
    }
    const { error } = await sb.from('private_coaching_enquiries').update(patch).eq('id', id);
    if (error) return res.status(500).send(badLinkPage());
    return res.status(200).send(outcomePage({ ...q, ...patch }, o, BASE, { noteSaved }));
}

export default async function handler(req, res) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'not set up' });
    const sb = db();
    if (req.query && req.query.id) return recordOutcome(req, res, sb);

    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!process.env.CRON_SECRET || token !== process.env.CRON_SECRET) return res.status(401).json({ error: 'unauthorised' });
    if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'RESEND_API_KEY not set' });

    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const [{ data: rows, error }, { data: coaches }, { data: payees }] = await Promise.all([
        sb.from('private_coaching_enquiries').select('*').gte('created_at', since).is('outcome', null).order('created_at').limit(200),
        sb.from('private_coaching_coaches').select('*').eq('active', true),
        sb.from('private_coaching_payees').select('slug, checkin_token'),
    ]);
    if (error) return res.status(500).json({ error: error.message });
    const coachBy = Object.fromEntries((coaches || []).map((c) => [c.coach_slug, c]));
    const hubBy = Object.fromEntries((payees || []).filter((p) => p.checkin_token).map((p) => [p.slug, `${BASE}/private-coaching-${p.slug}/coach?t=${p.checkin_token}`]));
    const inbox = academyInbox();
    const out = { forwarded: [], followedUp: [], failed: [] };

    for (const q of rows || []) {
        const coach = coachBy[q.coach_slug];
        if (!coach?.email || coach.notify_email === false) continue;
        try {
            if (!q.coach_emailed_at) {
                // Never reached the coach: send the enquiry now.
                const alert = enquiryAlert(q, coach, coach.name, hubBy[q.coach_slug] || null);
                await sendEmail({ to: [coach.email], cc: inbox.filter((x) => x !== coach.email), subject: alert.subject, html: alert.html, replyTo: q.email });
                const now = new Date().toISOString();
                await sb.from('private_coaching_enquiries').update({ coach_emailed_at: now, coach_notified_at: q.coach_notified_at || now }).eq('id', q.id);
                out.forwarded.push({ id: q.id, coach: q.coach_slug });
            } else if (dueForFollowup(q)) {
                const mail = followupEmail(q, coach.name, BASE);
                await sendEmail({ to: [coach.email], subject: mail.subject, html: mail.html, replyTo: REPLY_TO });
                await sb.from('private_coaching_enquiries').update({ followup_sent_at: new Date().toISOString() }).eq('id', q.id);
                out.followedUp.push({ id: q.id, coach: q.coach_slug });
            }
        } catch (e) {
            out.failed.push({ id: q.id, error: e.message });
        }
    }
    return res.status(out.failed.length ? 207 : 200).json(out);
}
