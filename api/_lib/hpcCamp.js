/* global process */
// ============================================================
// HPC Camp 2027 (rramelbourne.com/tours) — the server side.
//   checkMember()        is this player a member? (name as in the player portal, + DOB when we hold one)
//   buildStripeSession() the Checkout Session params for a booking (prices from src/lib/hpcCamp2027.js)
//   handleHpcCampPaid()  checkout.session.completed → booking paid; instalment subscriptions end on time
//   recordHpcInvoice()   each later payment (invoice.paid / invoice.payment_failed)
//   sendHpcConfirmation()the confirmation email (Resend)
// ============================================================
import { createClient } from '@supabase/supabase-js';
import {
    PROGRAM, PROGRAM_NAME, TOUR_DATES_LABEL, ROUTE, SUCCESS_ROUTE, TERMS_ROUTE,
    nameKey, money, dueLabel, kitSummary, PLAN_LABELS, PAY_EVERY_WEEKS, HOLD_LATER_PAYMENTS,
} from '../../src/lib/hpcCamp2027.js';

export const TABLE = 'hpc_camp_2027_bookings';
export const SOURCE = PROGRAM; // Stripe metadata.source

export const getSupabase = () =>
    createClient(
        process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co',
        process.env.SUPABASE_SERVICE_ROLE_KEY,
    );

const BASE_URL = process.env.VITE_APP_URL || 'https://rramelbourne.com';
export const baseFor = (req) => {
    // Preview deployments send families back to the preview, not the live site.
    const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
    return host && /\.vercel\.app$/.test(host) ? `https://${host}` : BASE_URL;
};

// ---- Membership -----------------------------------------------------------------
// Members (Andy, 1 Dec 2026): attended the T20 Elite Program or Power Game Pre-Season,
// and/or a currently paid-up Performance Squads member. Withdrawn/removed players don't count.
const PROGRAM_LABELS = {
    elite_12week: 'T20 Elite Program',
    power_game: 'Power Game Pre-Season',
    performance_squads: 'Performance Squads',
};

export const matchMember = ({ name, dob }, records) => {
    const key = nameKey(name);
    if (!key) return { member: false };
    const hits = records.filter((r) => r.keys.some((k) => k === key));
    // Where we hold a date of birth it must match too, so a friend's name won't do.
    const ok = hits.filter((r) => !r.dob || !dob || r.dob === dob);
    if (!ok.length) return { member: false };
    const programs = [...new Set(ok.flatMap((r) => r.programs))];
    return { member: true, programs, playerId: ok.find((r) => r.playerId)?.playerId || null };
};

export async function loadMemberRecords(sb) {
    const records = [];
    const { data: parts, error } = await sb
        .from('rra_program_participation')
        .select('player_id, program, status, enrolment_status')
        .in('program', Object.keys(PROGRAM_LABELS))
        .in('status', ['paid', 'scholarship']);
    if (error) throw new Error(`member check failed: ${error.message}`);
    const valid = (parts || []).filter((p) => !['withdrawn', 'removed', 'cancelled'].includes(p.enrolment_status || ''));
    const ids = [...new Set(valid.map((p) => p.player_id))];
    if (ids.length) {
        const { data: people, error: e2 } = await sb.from('rra_players_master').select('id, full_name, name_variants, dob, is_test').in('id', ids);
        if (e2) throw new Error(`member check failed: ${e2.message}`);
        for (const m of people || []) {
            if (m.is_test) continue;
            records.push({
                playerId: m.id,
                dob: m.dob || null,
                keys: [m.full_name, ...(m.name_variants || [])].map(nameKey).filter(Boolean),
                programs: valid.filter((p) => p.player_id === m.id).map((p) => PROGRAM_LABELS[p.program]),
            });
        }
    }
    // Live Performance Squads sign-ups, in case they joined after the registry last rebuilt.
    const { data: ps } = await sb.from('performance_squads_registrations').select('player_name, first_name, last_name, dob, paid_at').not('paid_at', 'is', null);
    for (const r of ps || []) {
        records.push({
            playerId: null,
            dob: r.dob || null,
            keys: [r.player_name, `${r.first_name || ''} ${r.last_name || ''}`].map(nameKey).filter(Boolean),
            programs: ['Performance Squads'],
        });
    }
    // Andy/Alex confirmed by hand.
    const { data: ov } = await sb.from('hpc_camp_2027_member_overrides').select('player_name');
    for (const o of ov || []) records.push({ playerId: null, dob: null, keys: [nameKey(o.player_name)], programs: ['Academy member'] });
    return records;
}

export async function checkMember(sb, who) {
    return matchMember(who, await loadMemberRecords(sb));
}

// ---- Stripe ------------------------------------------------------------------------
const toUnix = (iso) => Math.floor(new Date(iso).getTime() / 1000);

// `attribution`: ad tags for the Checkout Session's own metadata only (attributionMetadata()
// in api/_lib/metaCapi.js, plus fbclid), so the webhook's Conversions API Purchase can match
// the payment to the ad click. Not copied onto the payment intent or subscription.
export function buildStripeSession({ booking, plan, kit, base, attribution = {} }) {
    const metadata = {
        source: SOURCE,
        booking_id: booking.id,
        plan: plan.id,
        player_name: booking.player_name.slice(0, 100),
        member: booking.is_member ? 'yes' : 'no',
        ...(/^TEST/.test(booking.notes || '') ? { test: 'yes' } : {}),
    };
    const kitItems = kit.map((l) => ({
        quantity: l.qty,
        price_data: {
            currency: 'aud',
            unit_amount: l.unitCents,
            product_data: { name: `${l.name} (player price)`, description: l.size ? `Size ${l.size} · for ${booking.player_name}` : `For ${booking.player_name}` },
        },
    }));
    const later = plan.schedule.slice(1);
    const tourName = `${/^TEST/.test(booking.notes || '') ? 'TEST $1 · ' : ''}${PROGRAM_NAME} · ${booking.player_name}`;
    const params = {
        client_reference_id: booking.id,
        customer_email: booking.email,
        metadata: { ...attribution, ...metadata },
        success_url: `${base}${SUCCESS_ROUTE}?session_id={CHECKOUT_SESSION_ID}&b=${booking.id}`,
        cancel_url: `${base}${ROUTE}?cancelled=1#register`,
        allow_promotion_codes: false,
        custom_text: {
            submit: { message: `By paying you agree to the tour terms (rramelbourne.com${TERMS_ROUTE}). Payments are non-refundable except where the law requires.` },
        },
    };
    if (!later.length) {
        return {
            ...params,
            mode: 'payment',
            payment_intent_data: { metadata, description: tourName },
            line_items: [
                { quantity: 1, price_data: { currency: 'aud', unit_amount: plan.schedule[0].cents, product_data: { name: /^TEST/.test(booking.notes || '') ? `TEST ($1) · ${PROGRAM_NAME}` : PROGRAM_NAME, description: `${TOUR_DATES_LABEL} · ${booking.player_name} · paid in full` } } },
                ...kitItems,
            ],
        };
    }
    // Later payments: a subscription every PAY_EVERY_WEEKS that starts (trial ends) on the first
    // later date and is ended by the webhook when the last one's period finishes (cancel_at).
    // It charges the usual amount; when the first later payment differs (the flights), the webhook
    // adds the difference, up or down, to that first invoice (first_extra_cents).
    const each = later[later.length - 1].cents;
    return {
        ...params,
        mode: 'subscription',
        line_items: [
            { quantity: 1, price_data: { currency: 'aud', unit_amount: plan.schedule[0].cents, product_data: { name: `${PROGRAM_NAME}: ${plan.id === 'instalments' ? 'deposit (secures the spot)' : 'first payment'}`, description: `${TOUR_DATES_LABEL} · ${booking.player_name} · ${PLAN_LABELS[plan.id]}` } } },
            ...kitItems,
            { quantity: 1, price_data: { currency: 'aud', unit_amount: each, recurring: { interval: 'week', interval_count: PAY_EVERY_WEEKS }, product_data: { name: `${PROGRAM_NAME}: ${later.length === 1 ? 'balance' : 'instalment'}` } } },
        ],
        subscription_data: {
            trial_end: toUnix(later[0].due),
            description: `${PROGRAM_NAME} · ${booking.player_name} · ${later.map((x) => `${money(x.cents)} on ${dueLabel(x.due)}`).join(', ')}`,
            metadata: { ...metadata, last_due: later[later.length - 1].due, payments: String(later.length), first_extra_cents: String(later[0].cents - each), hold: HOLD_LATER_PAYMENTS && plan.id === 'instalments' ? 'yes' : 'no' },
        },
        payment_method_collection: 'always',
        // Later payments come off this card automatically, so no buy-now-pay-later methods here.
        payment_method_types: ['card', 'link'],
        custom_text: {
            submit: {
                message:
                    `Today you pay ${money(plan.schedule[0].cents)}${kit.length ? ' plus kit' : ''}. Then ` +
                    `${later.length === 1 ? 'one payment' : `${later.length} payments only`}, taken from this card at 9am: ` +
                    `${later.map((x) => `${money(x.cents)}${x.for ? ` for ${x.for}` : ''} on ${dueLabel(x.due)}`).join(', ')}. Nothing after that. ` +
                    `By paying you agree to the tour terms (rramelbourne.com${TERMS_ROUTE}); payments are non-refundable except where the law requires.`,
            },
        },
    };
}

// ---- Webhook -----------------------------------------------------------------------
export const isHpcSession = (session) => session?.metadata?.source === SOURCE;

export async function handleHpcCampPaid(sb, stripe, session) {
    const id = session.metadata?.booking_id || session.client_reference_id;
    if (!id) return { ignored: 'no booking id' };
    const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;
    const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;

    // End the subscription exactly when the last payment's period finishes, never earlier
    // (subscriptionEnd.js explains why).
    if (subscriptionId) {
        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        const lastDue = sub.metadata?.last_due;
        if (lastDue && !sub.cancel_at) {
            await stripe.subscriptions.update(subscriptionId, {
                cancel_at: toUnix(lastDue) + PAY_EVERY_WEEKS * 7 * 24 * 60 * 60,
                proration_behavior: 'none',
                // Held until the camp is confirmed: invoices are drafted, the card isn't charged.
                // To release: resume collection before the due date. Any invoice already drafted
                // must also be finalised by hand.
                ...(sub.metadata.hold === 'yes' ? { pause_collection: { behavior: 'keep_as_draft' } } : {}),
            });
        }
        // The first later payment (flights) can be more or less than the others. The idempotency key
        // means a webhook retry, or the success page doing the same job, can't add it twice.
        const extra = Number(sub.metadata?.first_extra_cents || 0);
        if (extra !== 0 && !sub.metadata?.first_extra_added) {
            await stripe.invoiceItems.create({
                customer: customerId || sub.customer,
                subscription: subscriptionId,
                amount: extra,
                currency: 'aud',
                description: `${PROGRAM_NAME}: flight payment adjustment`,
            }, { idempotencyKey: `hpc-first-payment-${subscriptionId}` });
            await stripe.subscriptions.update(subscriptionId, { metadata: { first_extra_added: '1' } });
        }
    }

    const { data, error } = await sb
        .from(TABLE)
        .update({
            status: 'paid',
            paid_at: new Date().toISOString(),
            amount_paid_cents: session.amount_total ?? 0,
            stripe_session_id: session.id,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .neq('status', 'paid')
        .select('*');
    if (error) throw new Error(error.message);
    const row = data?.[0];
    if (row && !row.confirmation_sent_at) {
        try {
            await sendHpcConfirmation(row);
            await sb.from(TABLE).update({ confirmation_sent_at: new Date().toISOString() }).eq('id', id);
        } catch (e) {
            console.warn('HPC confirmation email failed (non-blocking):', e.message);
        }
    }
    return { booking: id, updated: Boolean(row) };
}

const subOfInvoice = (invoice) => {
    const s = invoice?.subscription || invoice?.parent?.subscription_details?.subscription;
    return typeof s === 'string' ? s : s?.id || null;
};

export const isHpcInvoice = (invoice) =>
    (invoice?.subscription_details?.metadata?.source || invoice?.parent?.subscription_details?.metadata?.source) === SOURCE;

export async function recordHpcInvoice(sb, invoice, eventType) {
    const subscriptionId = subOfInvoice(invoice);
    if (!subscriptionId) return { ignored: 'no subscription' };
    // The first invoice is the checkout itself (handled above); only count later payments.
    if (invoice.billing_reason === 'subscription_create') return { ignored: 'first invoice' };
    const { data: row } = await sb.from(TABLE).select('id, amount_paid_cents, later_payments_made').eq('stripe_subscription_id', subscriptionId).maybeSingle();
    if (!row) return { ignored: 'booking not found' };
    if (eventType === 'invoice.paid') {
        if (!invoice.amount_paid) return { ignored: 'zero invoice' };
        await sb.from(TABLE).update({
            amount_paid_cents: row.amount_paid_cents + invoice.amount_paid,
            later_payments_made: row.later_payments_made + 1,
            last_payment_failed_at: null,
            updated_at: new Date().toISOString(),
        }).eq('id', row.id);
        return { booking: row.id, paid: invoice.amount_paid };
    }
    await sb.from(TABLE).update({ last_payment_failed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', row.id);
    return { booking: row.id, failed: true };
}

// ---- Confirmation email ---------------------------------------------------------------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function sendHpcConfirmation(row) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { skipped: true };
    const first = esc(String(row.parent_name || '').split(' ')[0]);
    const schedule = (row.schedule || []).map((s, i) =>
        `<tr><td style="padding:4px 12px 4px 0">${i === 0 ? 'Paid today' : esc(dueLabel(s.due)) + (s.for ? ` (${esc(s.for)})` : '')}</td><td style="padding:4px 0;text-align:right"><b>${money(s.cents)}</b></td></tr>`).join('');
    const html = `
<div style="font-family:Arial,sans-serif;color:#001D48;max-width:560px">
  <h2 style="margin:0 0 12px">You're booked, ${first}!</h2>
  <p><b>${esc(row.player_name)}</b> has a place on the <b>${PROGRAM_NAME}</b>, Nagpur, India, ${TOUR_DATES_LABEL}.</p>
  <p style="margin:18px 0 6px"><b>Your payments (${esc(PLAN_LABELS[row.plan])})</b></p>
  <table style="border-collapse:collapse">${schedule}</table>
  ${row.schedule?.length > 1 ? '<p style="font-size:13px;color:#555">Later payments are taken automatically from the card you used, at 9am on each date.</p>' : ''}
  <p style="margin:18px 0 6px"><b>Royals training kit</b></p>
  <p style="margin:0">${esc(row.kit_summary || 'Already has the full kit')}${row.kit_cents ? ` (${money(row.kit_cents)}, paid today)` : ''}</p>
  <p style="margin:18px 0 6px"><b>What happens next</b></p>
  <ul style="padding-left:18px;margin:0">
    ${row.plan === 'instalments' ? "<li>Andy will give you a call to welcome you and talk you through the payments.</li>" : ''}
    <li>We'll be in touch about passports, visas and travel details.</li>
    <li>Arrange travel insurance that covers cricket (compulsory).</li>
    <li>Kit is handed out before the tour.</li>
  </ul>
  <p style="margin-top:18px">Questions? Text us on 0421 261 825 or email <a href="mailto:info@rramelbourne.com">info@rramelbourne.com</a>.</p>
  <p style="font-size:12px;color:#777">Tour terms: https://rramelbourne.com${TERMS_ROUTE}. Tour operated by Whitewall Sport Tours.</p>
</div>`;
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Royals Melbourne Academy <onboarding@resend.dev>',
            to: [row.email],
            bcc: process.env.RESEND_BCC ? [process.env.RESEND_BCC] : undefined,
            reply_to: 'info@rramelbourne.com',
            subject: `${/^TEST/.test(row.notes || '') ? 'TEST $1 · ' : ''}Booked: ${row.player_name}, ${PROGRAM_NAME}`,
            html,
        }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
    return { sent: true };
}

export { kitSummary };
