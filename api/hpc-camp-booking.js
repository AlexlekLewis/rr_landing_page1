/* global process */
// ============================================================
// GET /api/hpc-camp-booking?b=<booking id>&session_id=<Stripe session>
// For the confirmation page (/tours/success). Answers only when the session id matches
// the booking, so a booking id alone reveals nothing. If Stripe says it's paid but the
// webhook hasn't landed yet, marks it paid here (same code path as the webhook).
// ============================================================
import Stripe from 'stripe';
import { TABLE, getSupabase, handleHpcCampPaid } from './_lib/hpcCamp.js';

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
                await handleHpcCampPaid(sb, stripe, session);
                ({ data: row } = await sb.from(TABLE).select('*').eq('id', id).maybeSingle());
            }
        } catch (e) {
            console.warn('hpc booking confirm failed:', e.message);
        }
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
        paid: row.status === 'paid',
        playerFirst: String(row.player_name).split(' ')[0],
        parentFirst: String(row.parent_name).split(' ')[0],
        member: row.is_member,
        plan: row.plan,
        schedule: row.schedule,
        tourTotalCents: row.tour_total_cents,
        kitSummary: row.kit_summary,
        kitCents: row.kit_cents,
        amountPaidCents: row.amount_paid_cents,
        test: /^TEST/.test(row.notes || ''),
    });
}
