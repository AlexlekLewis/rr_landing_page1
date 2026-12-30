/* global process */
// ============================================================
// Elite Program 2027 (rramelbourne.com/elite-royals): the server side. Same pattern as the
// HPC Camp booking (api/_lib/hpcCamp.js), which already runs deposits and instalments.
//   buildStripeSession()     Checkout Session params (prices from src/lib/eliteProgram2027.js)
//   handleElitePaid()        checkout.session.completed → booking paid; instalments end on time
//   recordEliteInvoice()     each later instalment (invoice.paid / invoice.payment_failed)
//   sendEliteConfirmation()  the confirmation email (Resend)
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { endOfLastPeriod } from './subscriptionEnd.js';
import {
    PROGRAM, PROGRAM_NAME, FULL_NAME, PROGRAM_DATES_LABEL, ROUTE, SUCCESS_ROUTE, PLAN_LABELS, MEMBER_LABEL,
    money, dueLabel, preferenceLine, PREFERENCE_PROMISE,
} from '../../src/lib/eliteProgram2027.js';

export const TABLE = 'elite_program_2027_bookings';
export const SOURCE = PROGRAM;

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

const toUnix = (iso) => Math.floor(new Date(iso).getTime() / 1000);
const playerName = (b) => `${b.player_first_name} ${b.player_last_name}`.trim();

// ---- Stripe ------------------------------------------------------------------------
// `kitLines`: [{ name, size, cents }] charged or free kit (free lines go to Stripe at $0 so the
// receipt shows them). `attribution`: ad tags for the session's own metadata only.
export function buildStripeSession({ booking, plan, kitLines, base, attribution = {} }) {
    const name = playerName(booking);
    const metadata = {
        source: SOURCE,
        booking_id: booking.id,
        plan: plan.id,
        player_name: name.slice(0, 100),
        venue: booking.venue,
        preferred_session: booking.preferred_session || '',
        preferred_weekend: booking.preferred_weekend ? `${booking.preferred_weekend_venue}:${booking.preferred_weekend}` : '',
        program_label: `${PROGRAM_NAME} · ${plan.memberRate ? `${MEMBER_LABEL} · ` : ''}${PLAN_LABELS[plan.id]}`,
        member_rate: plan.memberRate ? 'yes' : 'no',
    };
    const rate = plan.memberRate ? ` · ${MEMBER_LABEL}` : '';
    const kitItems = kitLines.map((l) => ({
        quantity: 1,
        price_data: {
            currency: 'aud',
            unit_amount: l.cents,
            product_data: { name: l.name, description: `${l.size ? `Size ${l.size} · ` : ''}for ${name}` },
        },
    }));
    const later = plan.schedule.slice(1);
    const params = {
        client_reference_id: booking.id,
        customer_email: booking.email,
        metadata: { ...attribution, ...metadata },
        success_url: `${base}${SUCCESS_ROUTE}?session_id={CHECKOUT_SESSION_ID}&b=${booking.id}`,
        cancel_url: `${base}${ROUTE}?cancelled=1#register-pay`,
        allow_promotion_codes: false,
    };
    const programLine = (cents, label) => ({
        quantity: 1,
        price_data: {
            currency: 'aud',
            unit_amount: cents,
            product_data: { name: label, description: `${PROGRAM_DATES_LABEL} · Preferred: ${preferenceLine(booking)} · ${name}` },
        },
    });
    if (!later.length) {
        return {
            ...params,
            mode: 'payment',
            payment_intent_data: { metadata, description: `${PROGRAM_NAME}${rate} · ${name} · paid in full` },
            line_items: [programLine(plan.schedule[0].cents, `${FULL_NAME}${rate} · paid in full`), ...kitItems],
        };
    }
    // Later payments: a monthly subscription that starts (trial ends) on the first instalment
    // date and is ended by the webhook when the last one's month finishes (cancel_at).
    // The subscription charges the base amount; leftover cents on the first payment are added
    // to its first invoice by the webhook (first_extra_cents), so the deposit stays exactly $499.
    const each = later[later.length - 1].cents;
    const firstExtra = later[0].cents - each;
    return {
        ...params,
        mode: 'subscription',
        line_items: [
            programLine(plan.schedule[0].cents, `${FULL_NAME}${rate} · deposit`),
            ...kitItems,
            { quantity: 1, price_data: { currency: 'aud', unit_amount: each, recurring: { interval: 'month' }, product_data: { name: `${PROGRAM_NAME}: monthly instalment` } } },
        ],
        subscription_data: {
            trial_end: toUnix(later[0].due),
            description: `${PROGRAM_NAME} · ${name} · ${later.map((x) => `${money(x.cents)} on ${dueLabel(x.due)}`).join(', ')}`,
            metadata: { ...metadata, last_due: later[later.length - 1].due, payments: String(later.length), first_extra_cents: String(firstExtra) },
        },
        payment_method_collection: 'always',
        // Later payments come off this card automatically, so no buy-now-pay-later methods here.
        payment_method_types: ['card', 'link'],
        custom_text: {
            submit: {
                message:
                    `Today you pay the ${money(plan.schedule[0].cents)} deposit${kitLines.some((l) => l.cents) ? ' plus the training shirt' : ''}. Then ` +
                    `${later.length === 1 ? 'one payment' : `${later.length} payments only`} of ${money(each)}${firstExtra ? ` (the first ${money(later[0].cents)})` : ''}, taken from this card at 9am on ` +
                    `${later.map((x) => dueLabel(x.due)).join(', ')}. Nothing after that.`,
            },
        },
    };
}

// ---- Webhook -----------------------------------------------------------------------
export const isEliteSession = (session) => session?.metadata?.source === SOURCE;

export async function handleElitePaid(sb, stripe, session) {
    const id = session.metadata?.booking_id || session.client_reference_id;
    if (!id) return { ignored: 'no booking id' };
    const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;
    const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;

    // End the subscription when the last payment's month finishes (see subscriptionEnd.js).
    if (subscriptionId) {
        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        const lastDue = sub.metadata?.last_due;
        if (lastDue && sub.trial_end && !sub.cancel_at) {
            await stripe.subscriptions.update(subscriptionId, {
                cancel_at: endOfLastPeriod(sub),
                proration_behavior: 'none',
            });
        }
        // Leftover cents (at most 5) go on the first monthly payment, so the deposit is exactly
        // $499 and the total exact. Added once: the flag stops a webhook retry adding it twice.
        const extra = Number(sub.metadata?.first_extra_cents || 0);
        if (extra > 0 && !sub.metadata?.first_extra_added) {
            await stripe.invoiceItems.create({
                customer: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
                subscription: subscriptionId,
                amount: extra,
                currency: 'aud',
                description: `${PROGRAM_NAME}: rounding on the first monthly instalment`,
            });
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
            await sendEliteConfirmation(row);
            await sb.from(TABLE).update({ confirmation_sent_at: new Date().toISOString() }).eq('id', id);
        } catch (e) {
            console.warn('Elite Program confirmation email failed (non-blocking):', e.message);
        }
    }
    return { booking: id, updated: Boolean(row) };
}

const subOfInvoice = (invoice) => {
    const s = invoice?.subscription || invoice?.parent?.subscription_details?.subscription;
    return typeof s === 'string' ? s : s?.id || null;
};

export const isEliteInvoice = (invoice) =>
    (invoice?.subscription_details?.metadata?.source || invoice?.parent?.subscription_details?.metadata?.source) === SOURCE;

export async function recordEliteInvoice(sb, invoice, eventType) {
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

export const shirtLine = (row) => {
    if (row.free_kit_summary) return `Free with pay in full: ${row.free_kit_summary}`;
    if (!row.shirt_has) return `Training shirt, size ${row.shirt_size}, ordered with this booking (${money(row.shirt_cents)})`;
    return 'Already has a Royals Academy training shirt';
};

export async function sendEliteConfirmation(row) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { skipped: true };
    const first = esc(String(row.parent_name || '').split(' ')[0]);
    const schedule = (row.schedule || []).map((s, i) =>
        `<tr><td style="padding:4px 12px 4px 0">${i === 0 ? 'Paid today' : esc(dueLabel(s.due))}</td><td style="padding:4px 0;text-align:right"><b>${money(s.cents)}</b></td></tr>`).join('');
    const html = `
<div style="font-family:Arial,sans-serif;color:#001D48;max-width:560px">
  <h2 style="margin:0 0 12px">You're in, ${first}!</h2>
  <p><b>${esc(row.player_first_name)} ${esc(row.player_last_name)}</b> has a place in the <b>${FULL_NAME}</b>: ${PROGRAM_DATES_LABEL}.</p>
  <p>Your preferred sessions: <b>${esc(preferenceLine(row))}</b>. These are preferences, subject to final availability. ${esc(PREFERENCE_PROMISE)}</p>
  <p style="margin:18px 0 6px"><b>Your payments (${row.member_rate ? `${MEMBER_LABEL}, ` : ''}${esc(PLAN_LABELS[row.plan])})</b></p>
  <table style="border-collapse:collapse">${schedule}</table>
  ${row.schedule?.length > 1 ? '<p style="font-size:13px;color:#555">Later payments are taken automatically from the card you used, at 9am on each date. Nothing after the last one.</p>' : ''}
  <p style="margin:18px 0 6px"><b>Royals training kit</b></p>
  <p style="margin:0">${esc(shirtLine(row))}</p>
  <p style="margin:18px 0 6px"><b>What happens next</b></p>
  <ul style="padding-left:18px;margin:0">
    <li>We'll confirm your sessions before the program starts.</li>
    <li>Kit is handed out at the first session.</li>
  </ul>
  <p style="margin-top:18px">Questions? Text us on 0421 261 825 or email <a href="mailto:info@rramelbourne.com">info@rramelbourne.com</a>.</p>
</div>`;
    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Royals Melbourne Academy <onboarding@resend.dev>',
            to: [row.email],
            bcc: process.env.RESEND_BCC ? [process.env.RESEND_BCC] : undefined,
            reply_to: 'info@rramelbourne.com',
            subject: `You're in: ${row.player_first_name} ${row.player_last_name}, ${PROGRAM_NAME}`,
            html,
        }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
    return { sent: true };
}
