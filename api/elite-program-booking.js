/* global process */
// ============================================================
// GET /api/elite-program-booking?b=<booking id>&session_id=<Stripe session>
// For the confirmation page (/elite-royals/confirmed). Answers only when the session id
// matches the booking, so a booking id alone reveals nothing. If Stripe says it's paid but
// the webhook hasn't landed yet, marks it paid here (same code path as the webhook).
// ============================================================
import Stripe from 'stripe';
import { TABLE, getSupabase, handleElitePaid, shirtLine } from './_lib/eliteProgram.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const id = String(req.query?.b || '');
    const sessionId = String(req.query?.session_id || '');
    if (!/^[0-9a-f-]{36}$/i.test(id) || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return res.status(400).json({ error: 'bad request' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'not set up' });

    const sb = getSupabase();
    let { data: row } = await sb.from(TABLE).select('*').eq('id', id).maybeSingle();
    if (!row || row.stripe_session_id !== sessionId) return res.status(404).json({ error: 'not found' });

    if (row.status !== 'paid' && process.env.STRIPE_SECRET_KEY) {
        try {
            const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
            const session = await stripe.checkout.sessions.retrieve(sessionId);
            if (session.status === 'complete' && ['paid', 'no_payment_required'].includes(session.payment_status)) {
                await handleElitePaid(sb, stripe, session);
                ({ data: row } = await sb.from(TABLE).select('*').eq('id', id).maybeSingle());
            }
        } catch (e) {
            console.warn('elite booking confirm failed:', e.message);
        }
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
        paid: row.status === 'paid',
        playerFirst: row.player_first_name,
        parentFirst: String(row.parent_name).split(' ')[0],
        venue: row.venue,
        preferredSession: row.preferred_session || '',
        preferredWeekend: row.preferred_weekend || '',
        preferredWeekendVenue: row.preferred_weekend_venue || '',
        plan: row.plan,
        schedule: row.schedule,
        programTotalCents: row.program_total_cents,
        memberRate: Boolean(row.member_rate),
        kitLine: shirtLine(row),
        amountPaidCents: row.amount_paid_cents,
    });
}
