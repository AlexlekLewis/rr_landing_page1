/* global process */
// ============================================================
// Thank-you emails: one after EVERY payment and every free sign-up (Andy, 30 Dec 2026:
// "send people a thank you email after every single time from the info account, saying that
// they've been registered ... and we look forward to it").
//
// Who sends what:
//   Elite Program 2027, India camp 2027   their own booking email (eliteProgram.js, hpcCamp.js), in this look
//   Academy Shop                          the order email (orderEmail.js)
//   Power Game (closed)                   pgpEmail.js
//   Info Nights, calls with Andy          their own confirmations
//   every other payment                   purchaseThankYou(), from api/stripe-webhook.js
//   free sign-ups                         signupThankYou(), from api/thank-you-cron.js
//
// Nobody gets two: each email claims one row in customer_thank_you_emails (key = the Stripe
// session id, or the sign-up's id) BEFORE it is sent. If that table is missing, nothing is sent.
// A failed send keeps its row as 'failed' and the cron tries again, up to MAX_ATTEMPTS.
// ============================================================
import { COACHES, CENTRES } from '../../src/components/premium-coaching/premiumCoachingData.js';
import { readCustomFields } from './spinClubSubscription.js';

export const LEDGER = 'customer_thank_you_emails';
export const FROM = 'Rajasthan Royals Academy Melbourne <info@rramelbourne.com>';
export const REPLY_TO = 'info@rramelbourne.com';
export const MAX_ATTEMPTS = 5;

const ACADEMY = 'Rajasthan Royals Academy Melbourne';
const PINK = '#E11F8F';
const NAVY = '#001D48';
const FONT = "Montserrat,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
export const firstName = (n) => clean(n).split(' ')[0] || 'there';
export const dollars = (cents) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format((cents || 0) / 100);

// ---- The look, shared by every thank-you ----------------------------------------------
// rows: [[label, value]] shown as the summary card. next: plain-text bullet points.
export function thankYouHtml({ eyebrow, heading, name, intro = [], rows = [], next = [], closing, smallPrint }) {
    const p = (t) => `<p style="margin:0 0 16px;color:#33415c;font-size:16px;line-height:1.6">${esc(t)}</p>`;
    const h2 = (t) => `<h2 style="margin:26px 0 10px;color:${NAVY};font-size:16px;font-weight:800">${esc(t)}</h2>`;
    const summary = rows.length ? `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;border-radius:12px;margin:4px 0 8px">
            ${rows.map(([k, v], i) => `<tr>
              <td valign="top" style="padding:12px 8px 12px 16px;color:#5b6780;font-size:14px;${i ? 'border-top:1px solid #e1e6f0;' : ''}">${esc(k)}</td>
              <td valign="top" align="right" style="padding:12px 16px 12px 8px;color:${NAVY};font-size:14px;font-weight:700;${i ? 'border-top:1px solid #e1e6f0;' : ''}">${esc(v)}</td>
            </tr>`).join('')}
          </table>` : '';
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#eef1f7;font-family:${FONT}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f7;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
        <tr><td align="center" style="padding:30px 24px;background-color:#1226AA;background-image:linear-gradient(135deg,${PINK},#1226AA)">
          <img src="https://rramelbourne.com/assets/Logo_White_Transparent.png" alt="${ACADEMY}" width="104" style="display:block;width:104px;height:auto;margin:0 auto 14px">
          <p style="margin:0;color:#ffffff;font-size:13px;font-weight:700">${esc(eyebrow)}</p>
          <h1 style="margin:8px 0 0;color:#ffffff;font-size:28px;line-height:1.2;font-weight:800">${esc(heading)}</h1>
        </td></tr>
        <tr><td style="padding:28px 24px">
          <p style="margin:0 0 12px;color:${NAVY};font-size:16px;font-weight:700">Hi ${esc(name)},</p>
          ${intro.map(p).join('')}
          ${summary}
          ${next.length ? `${h2('What happens next')}<ul style="margin:0 0 16px;padding-left:20px;color:#33415c;font-size:15px;line-height:1.7">${next.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
          ${closing ? `<p style="margin:22px 0 16px;color:${NAVY};font-size:16px;line-height:1.6;font-weight:700">${esc(closing)}</p>` : ''}
          <p style="margin:0;color:#33415c;font-size:14px;line-height:1.6">Questions? Reply to this email or text us on <a href="sms:+61421261825" style="color:${PINK};font-weight:700;text-decoration:none">0421 261 825</a>.</p>
          ${smallPrint ? `<p style="margin:18px 0 0;color:#5b6780;font-size:12px;line-height:1.5">${esc(smallPrint)}</p>` : ''}
        </td></tr>
        <tr><td align="center" style="padding:22px 24px;background:${NAVY}">
          <p style="margin:0 0 4px;color:#ffffff;font-size:14px;font-weight:800">HALLA BOL!</p>
          <p style="margin:0;font-size:12px"><a href="https://rramelbourne.com" style="color:#c9d3ea;text-decoration:none">rramelbourne.com</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

export function thankYouText({ heading, name, intro = [], rows = [], next = [], closing, smallPrint }) {
    return [
        heading, '', `Hi ${name},`, '', ...intro.flatMap((t) => [t, '']),
        ...(rows.length ? [...rows.map(([k, v]) => `${k}: ${v}`), ''] : []),
        ...(next.length ? ['What happens next', ...next.map((n) => `- ${n}`), ''] : []),
        ...(closing ? [closing, ''] : []),
        'Questions? Reply to this email or text us on 0421 261 825.',
        ...(smallPrint ? ['', smallPrint] : []),
        '', `${ACADEMY}, rramelbourne.com`,
    ].join('\n');
}

const mail = (subject, content) => ({ subject, html: thankYouHtml(content), text: thankYouText(content) });
const REGISTERED = (who) => `${who} now registered with ${ACADEMY}, and we have your details saved.`;
const LOOK_FORWARD = 'We look forward to seeing you at training.';

// ---- Payments -------------------------------------------------------------------------
// Payments that already send their own email. Never thanked again from here.
const OWN_EMAIL_SOURCES = new Set(['academy-shop', 'elite-program-2027', 'hpc-camp-2027']);

const one = async (sb, table, cols, col, val) => {
    if (!val) return null;
    const { data, error } = await sb.from(table).select(cols).eq(col, val).maybeSingle();
    if (error) throw new Error(`${table}: ${error.message}`);
    return data || null;
};
const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v || '');

// program: { program, program_label } from the webhook's own classifier, or null.
export async function purchaseContent(sb, session, program = null) {
    const m = session.metadata || {};
    const payer = clean(session.customer_details?.name);
    const paid = session.amount_total ? [['Paid today', dollars(session.amount_total)]] : [];
    const row = (k, v) => (clean(v) ? [[k, clean(v)]] : []);
    const base = { to: session.customer_details?.email || session.customer_email || null, kind: m.source || program?.program || 'payment' };

    if (m.source === 'performance-squad-join') {
        const reg = await one(sb, 'performance_squads_registrations', 'player_name, first_name, last_name, parent_name, email, venue_name', 'id', m.registration_id || session.client_reference_id);
        const kit = await one(sb, 'performance_squad_kit_orders', 'items_summary', 'id', m.kit_order_id);
        const player = clean(reg?.player_name || `${reg?.first_name || ''} ${reg?.last_name || ''}`);
        return {
            ...base, to: base.to || reg?.email,
            ...mail(`Thank you: ${player ? `${player} is` : "you're"} in the Performance Squads`, {
                eyebrow: 'Performance Squads', heading: 'Thank you. Your place is confirmed.', name: firstName(reg?.parent_name || payer),
                intro: [`Thank you for joining the Performance Squads. ${REGISTERED(player ? `${player} is` : 'You are')}`],
                rows: [...row('Player', player), ...row('Centre', reg?.venue_name), ...row('Training kit', kit?.items_summary), ...paid],
                next: [
                    'We will be in touch with your squad and training night.',
                    ...(kit ? ['Your training kit is handed out at squad training. Nothing is posted.'] : []),
                    'Your weekly Squad Fee is charged automatically to the card you used today.',
                ],
                closing: LOOK_FORWARD,
            }),
        };
    }

    if (m.source === 'performance-squad-kit') {
        const kit = await one(sb, 'performance_squad_kit_orders', 'items_summary, parent_name, email, player_first_name, player_last_name, fulfillment', 'id', m.kit_order_id || session.client_reference_id);
        return {
            ...base, to: base.to || kit?.email,
            ...mail('Thank you for your training kit order', {
                eyebrow: 'Performance Squads training kit', heading: 'Thank you for your order.', name: firstName(kit?.parent_name || payer),
                intro: ['Thank you for your order. Your payment has gone through and we have everything we need.'],
                rows: [...row('Player', `${kit?.player_first_name || ''} ${kit?.player_last_name || ''}`), ...row('Your order', kit?.items_summary), ...paid],
                next: kit?.fulfillment === 'pickup' ? ['Your kit is handed out at squad training.'] : [],
                closing: LOOK_FORWARD,
            }),
        };
    }

    if (m.source === 'premium-private-coaching') {
        const b = await one(sb, 'premium_private_coaching_requests', 'parent_name, email, player_first_name, player_last_name, coach_slug, centre, format, package_sessions, selected_slots', 'id', m.booking_id || session.client_reference_id);
        const coach = COACHES.find((c) => c.slug === b?.coach_slug)?.name;
        const centre = CENTRES.find((c) => c.slug === b?.centre)?.name;
        const player = clean(`${b?.player_first_name || ''} ${b?.player_last_name || ''}`);
        return {
            ...base, to: base.to || b?.email,
            ...mail(`Thank you: ${player || 'you'}${player ? ' is' : ' are'} booked in for private coaching`, {
                eyebrow: 'Royals Private Coaching', heading: "Thank you. You're booked in.", name: firstName(b?.parent_name || payer),
                intro: [`Thank you for booking private coaching${coach ? ` with ${coach}` : ''}. ${REGISTERED(player ? `${player} is` : 'You are')}`],
                rows: [...row('Player', player), ...row('Coach', coach), ...row('Centre', centre), ...row('Sessions', b?.package_sessions), ...paid],
                next: [b?.selected_slots?.length ? `${coach ? firstName(coach) : 'Your coach'} will see you at your booked times.` : `${coach ? firstName(coach) : 'Your coach'} will contact you to agree your times.`],
                closing: LOOK_FORWARD,
            }),
        };
    }

    // Junior Royals, Spin Club, holiday programs, Payment Links and anything new.
    let player = m.player_name || '';
    let parent = payer;
    if (program?.program === 'junior_royals' && isUuid(session.client_reference_id)) {
        const jr = await one(sb, 'jr_term4_waitlist', 'player_name, parent_name', 'id', session.client_reference_id);
        player = jr?.player_name || player;
        parent = jr?.parent_name || parent;
    } else if (program?.program === 'spin_club') {
        player = readCustomFields(session).player_name || player;
    }
    player = clean(player);
    const NAMES = { junior_royals: 'Junior Royals', spin_club: 'Spin Club', holiday: 'our holiday program', elite: 'the Elite Program', female_kickstart: 'Girls Kickstart' };
    const bought = (session.line_items?.data || []).map((i) => `${i.quantity > 1 ? `${i.quantity} x ` : ''}${clean(i.description)}`).filter(Boolean).join(', ');
    const label = program ? (NAMES[program.program] || null) : null;
    return {
        ...base,
        ...mail(label ? `Thank you for joining ${label}` : 'Thank you for your payment', {
            eyebrow: label ? label.replace(/^(our|the) /, '').replace(/^./, (c) => c.toUpperCase()) : ACADEMY,
            heading: program ? "Thank you. You're registered." : 'Thank you for your payment.', name: firstName(parent),
            intro: [program
                ? `Thank you for ${label ? `joining ${label}` : 'registering'}. ${REGISTERED(player ? `${player} is` : 'You are')}`
                : 'Thank you. Your payment has gone through and we have your details saved.'],
            rows: [...row('Player', player), ...row('What you paid for', bought), ...paid],
            next: program ? ['We will be in touch with anything else you need to know.'] : [],
            closing: program ? LOOK_FORWARD : 'We look forward to seeing you soon.',
        }),
    };
}

// What the webhook answered → does this payment still need a thank-you from here?
export const needsThankYou = (session, outcome) => {
    if (!session?.id || !outcome || outcome.statusCode !== 200) return false;
    if (session.payment_status && !['paid', 'no_payment_required'].includes(session.payment_status)) return false;
    if (OWN_EMAIL_SOURCES.has(session.metadata?.source)) return false;
    // Shop orders (old ones have no source tag) and Power Game sent their own.
    return !outcome.payload?.ownEmail;
};

// ---- Sending, once --------------------------------------------------------------------
async function post(email, key, fetchImpl) {
    const res = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `thank-you/${key}` },
        body: JSON.stringify({
            from: FROM, to: [email.to], bcc: process.env.RESEND_BCC ? [process.env.RESEND_BCC] : undefined,
            reply_to: REPLY_TO, subject: email.subject, html: email.html, text: email.text,
        }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`);
    return (await res.json().catch(() => ({})))?.id || null;
}

async function deliver(sb, key, email, attempts, fetchImpl) {
    try {
        const id = await post(email, key, fetchImpl);
        // The message is only kept while it might need sending again.
        await sb.from(LEDGER).update({ status: 'sent', sent_at: new Date().toISOString(), updated_at: new Date().toISOString(), resend_id: id, attempts, last_error: null, message: null }).eq('key', key);
        return { sent: true };
    } catch (e) {
        await sb.from(LEDGER).update({ status: 'failed', updated_at: new Date().toISOString(), attempts, last_error: String(e.message).slice(0, 300) }).eq('key', key);
        console.warn(`thank-you email failed, will retry (${key}):`, e.message);
        return { sent: false, error: e.message };
    }
}

export async function sendOnce(sb, key, email, { fetchImpl = globalThis.fetch } = {}) {
    if (!process.env.RESEND_API_KEY) return { skipped: 'no_api_key' };
    if (!email?.to) return { skipped: 'no_recipient' };
    const { error } = await sb.from(LEDGER).insert({
        key, kind: email.kind, to_email: String(email.to).toLowerCase(), subject: email.subject, status: 'sending', attempts: 1,
        message: { to: email.to, subject: email.subject, html: email.html, text: email.text },
    });
    if (error?.code === '23505') return { skipped: 'already_handled' };
    if (error) throw new Error(`${LEDGER}: ${error.message}`); // no record, no email
    return deliver(sb, key, email, 1, fetchImpl);
}

// Called by the webhook after Stripe has its answer. Never throws.
export async function purchaseThankYou(sb, session, program, outcome, opts) {
    try {
        if (!needsThankYou(session, outcome)) return { skipped: 'own_email_or_not_filed' };
        return await sendOnce(sb, session.id, await purchaseContent(sb, session, program), opts);
    } catch (e) {
        console.error('purchase thank-you failed (payment is recorded):', e.message);
        return { error: e.message };
    }
}

// ---- Free sign-ups --------------------------------------------------------------------
// Andy, 30 Dec 2026: "anyone who puts details in or registers also need ... [an] acknowledgement
// email". Not here: Info Nights, calls with Andy and camp questions (they send their own), and
// booking forms that go straight to payment (thanked when they pay; unfinished ones get nothing).
//   skip      rows on their way to a payment
//   fallback  tables a form also copies into: only if that address has had no email in the last day
const generic = 'our programs';
export const SIGNUPS = [
    {
        table: 'upcoming_program_interest', kind: 'interest', cols: 'id, created_at, name, email, program_interest',
        key: (r) => `interest:${r.id}`,
        build: (r) => mail("Thank you: you're on our list", {
            eyebrow: 'Register your interest', heading: "Thank you. You're on our list.", name: firstName(r.name),
            intro: [`Thank you for registering your interest in ${clean(r.program_interest).replace(/,?\s*Not sure yet/i, '') || generic}. We have your details saved.`],
            next: ['We will contact you when a program that suits you opens near you.'],
            closing: 'We look forward to seeing you soon.',
        }),
    },
    {
        table: 'invitation_list_registrations', kind: 'invitation-list', cols: 'id, created_at, submission_id, contact_name, email, campaign',
        key: (r) => `invitation:${r.submission_id || r.id}`, // one email per family, however many players
        build: (r) => mail("Thank you: you're on the invitation list", {
            eyebrow: r.campaign === 'ravenhall-opening-session' ? 'Ravenhall opening session' : 'Invitation list',
            heading: "Thank you. You're on the invitation list.", name: firstName(r.contact_name),
            intro: [`Thank you for registering${r.campaign === 'ravenhall-opening-session' ? ' for the opening session at Ravenhall' : ''}. We have your details saved.`],
            next: ['We will email you when the date is set. There is nothing to pay.'],
            closing: 'We look forward to seeing you soon.',
        }),
    },
    {
        table: 'private_coaching_enquiries', kind: 'private-coaching-enquiry', cols: 'id, created_at, parent_name, email, coach_slug',
        key: (r) => `coaching-enquiry:${r.id}`,
        build: (r) => {
            const coach = COACHES.find((c) => c.slug === r.coach_slug)?.name;
            return mail('Thank you for your private coaching enquiry', {
                eyebrow: 'Royals Private Coaching', heading: 'Thank you for your enquiry.', name: firstName(r.parent_name),
                intro: [`Thank you for asking about private coaching${coach ? ` with ${coach}` : ''}. We have your details saved.`],
                next: [`${coach || 'One of our coaches'} will contact you to talk about what you need.`],
                closing: 'We look forward to seeing you soon.',
            });
        },
    },
    {
        table: 'general_enquiries', kind: 'general-enquiry', cols: 'id, created_at, name, email',
        key: (r) => `enquiry:${r.id}`,
        build: (r) => mail('Thank you for getting in touch', {
            eyebrow: ACADEMY, heading: 'Thank you for getting in touch.', name: firstName(r.name),
            intro: ['Thank you for your enquiry. We have your details saved.'],
            next: ['One of our team will contact you to help find the right program for you.'],
            closing: 'We look forward to seeing you soon.',
        }),
    },
    {
        table: 'performance_squad_leads', kind: 'squad-interest', cols: 'id, created_at, player_name, parent_name, email, trial_sessions, on_waitlist',
        key: (r) => `squad-lead:${r.id}`,
        skip: (r) => Boolean(r.trial_sessions) && !r.on_waitlist, // booked trial sessions: thanked on payment
        build: (r) => mail('Thank you for registering for the Performance Squads', {
            eyebrow: 'Performance Squads', heading: 'Thank you. We have your details.', name: firstName(r.parent_name || r.player_name),
            intro: ['Thank you for registering your interest in the Performance Squads. We have your details saved.'],
            next: ['We will contact you about the next opportunity.'],
            closing: 'We look forward to seeing you soon.',
        }),
    },
    ...['coaching_opportunities_applications', 'coaching_enquiries'].map((table) => ({
        table, kind: 'coach-application', cols: 'id, created_at, full_name, email',
        key: (r) => `${table}:${r.id}`,
        build: (r) => mail('Thank you for your interest in coaching with us', {
            eyebrow: 'Coaching careers', heading: 'Thank you. We have your details.', name: firstName(r.full_name),
            intro: [`Thank you for your interest in coaching at ${ACADEMY}. We have your details saved.`],
            next: ['Our coaching team will read what you sent and contact you.'],
            closing: 'We look forward to talking with you.',
        }),
    })),
    {
        table: 'newsletter_subscribers', kind: 'newsletter', cols: 'id, created_at, first_name, email', fallback: true,
        key: (r) => `newsletter:${r.id}`,
        build: (r) => mail("Thank you: you're on our newsletter list", {
            eyebrow: 'The Royals Newsletter', heading: "Thank you. You're on the list.", name: firstName(r.first_name),
            intro: [`Thank you for signing up for news from ${ACADEMY}. We have your details saved.`],
            closing: 'We look forward to keeping you up to date.',
        }),
    },
    {
        table: 'applications', kind: 'application', cols: 'id, created_at, first_name, parent1_name, email', fallback: true,
        key: (r) => `application:${r.id}`,
        build: (r) => mail('Thank you for registering', {
            eyebrow: ACADEMY, heading: 'Thank you. We have your details.', name: firstName(r.parent1_name || r.first_name),
            intro: [`Thank you for registering with ${ACADEMY}. We have your details saved.`],
            next: ['We will contact you about what happens next.'],
            closing: 'We look forward to seeing you soon.',
        }),
    },
];

// Only sign-ups from the last hour, so switching this on never emails old sign-ups.
export const SIGNUP_WINDOW_MS = 60 * 60 * 1000;
// Same person, same form, twice in a day (a double tap, or two tabs): one email.
const REPEAT_MS = 24 * 60 * 60 * 1000;

export async function runSignupThankYous(sb, { now = new Date(), fetchImpl = globalThis.fetch } = {}) {
    const out = { sent: 0, failed: 0, retried: 0, errors: [] };
    // Failed earlier, or left at 'sending' by a crash: try again. Resend's Idempotency-Key covers
    // the case where the first try did go out.
    const { data: stuck, error: stuckErr } = await sb.from(LEDGER).select('key, message, attempts, status, updated_at')
        .in('status', ['failed', 'sending']).lt('attempts', MAX_ATTEMPTS).gte('created_at', new Date(now - 20 * 60 * 60 * 1000).toISOString()).limit(50);
    if (stuckErr) throw new Error(`${LEDGER}: ${stuckErr.message}`);
    for (const r of stuck || []) {
        if (!r.message?.to || now - new Date(r.updated_at) < 5 * 60 * 1000) continue;
        const res = await deliver(sb, r.key, r.message, r.attempts + 1, fetchImpl);
        if (res.sent) out.retried++; else out.failed++;
    }
    for (const s of SIGNUPS) {
        const { data, error } = await sb.from(s.table).select(s.cols).gte('created_at', new Date(now - SIGNUP_WINDOW_MS).toISOString()).order('created_at').limit(100);
        if (error) { out.errors.push(`${s.table}: ${error.message}`); continue; }
        for (const r of data || []) {
            if (!r.email || s.skip?.(r)) continue;
            try {
                let q = sb.from(LEDGER).select('key').eq('to_email', r.email.trim().toLowerCase());
                if (!s.fallback) q = q.eq('kind', s.kind);
                const { data: recent, error: recentErr } = await q.gte('created_at', new Date(now - REPEAT_MS).toISOString()).limit(1);
                if (recentErr) throw new Error(recentErr.message);
                if (recent?.length) continue;
                const res = await sendOnce(sb, s.key(r), { to: r.email.trim(), kind: s.kind, ...s.build(r) }, { fetchImpl });
                if (res.sent) out.sent++; else if (res.error) out.failed++;
            } catch (e) { out.errors.push(`${s.table}: ${e.message}`); }
        }
    }
    return out;
}
