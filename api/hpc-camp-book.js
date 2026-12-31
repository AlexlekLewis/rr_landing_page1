/* global process */
// ============================================================
// HPC Camp 2027 booking (rramelbourne.com/tours). Andy, 2 Dec 2026.
//
// POST /api/hpc-camp-book  { action: 'member', player_name, player_dob }
//   → { member: true|false }   the form's "check membership" button
//
// POST /api/hpc-camp-book  { player…, parent…, member_claimed, plan, kit, consents, accept_tour_terms }
//   Everything that decides the price happens HERE, never in the browser:
//   1. validate (age 12+ on 27 Mar 2027, four governance boxes, tour terms, compulsory kit);
//   2. membership: only if the family ticked "member", checked against our records by the
//      player's name exactly as in the player portal (+ date of birth where we hold one);
//   3. price + plan from src/lib/hpcCamp2027.js for today's date (Early Bird / from 1 Jan);
//   4. save the booking, open a Stripe Checkout Session, answer { url }.
// api/stripe-webhook.js marks it paid and runs the later payments.
//
// Env: STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, VITE_APP_URL (optional).
// ============================================================
import Stripe from 'stripe';
import { consentErrors, consentColumns } from '../src/lib/governance.js';
import { planFor, kitErrors, kitLines, freeKitErrors, freeKitLines, kitTotalCents, kitSummary, priceTier } from '../src/lib/hpcCamp2027.js';
import { TABLE, getSupabase, checkMember, buildStripeSession, baseFor } from './_lib/hpcCamp.js';
import { attributionMetadata } from './_lib/metaCapi.js';

// Ad attribution for the Stripe session metadata (the browser's getAttribution(), with the
// request's ip and user agent). hpc_camp_2027_bookings has no utm/fbc columns, so this is
// not saved on the booking row; `source` still keeps the landing query string.
export function bookingAttribution(req, attribution) {
    const out = attributionMetadata(req, attribution);
    const fbclid = attribution && typeof attribution.fbclid === 'string' ? attribution.fbclid.trim().slice(0, 255) : '';
    if (fbclid) out.fbclid = fbclid;
    return out;
}

const TOUR_START = '2027-03-27';
const MIN_AGE = 12;

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime());
export const ageOn = (dob, on) => {
    const [y, m, d] = dob.split('-').map(Number);
    const [Y, M, D] = on.split('-').map(Number);
    return Y - y - (M < m || (M === m && D < d) ? 1 : 0);
};

export function validateBooking(b) {
    const errors = {};
    const player_name = str(b.player_name, 120);
    const player_dob = str(b.player_dob, 10);
    const parent_name = str(b.parent_name, 120);
    const email = str(b.email, 200).toLowerCase();
    const phone = str(b.phone, 40);
    if (player_name.split(/\s+/).filter(Boolean).length < 2) errors.player_name = 'Please enter the player’s first and last name.';
    if (!isDate(player_dob)) errors.player_dob = 'Please enter the player’s date of birth.';
    else if (ageOn(player_dob, TOUR_START) < MIN_AGE) errors.player_dob = 'Players must be 12 or older on 27 March 2027.';
    if (!parent_name) errors.parent_name = 'Please enter a parent or guardian’s name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email.';
    if (phone.replace(/\D/g, '').length < 8) errors.phone = 'Please enter a mobile number.';
    Object.assign(errors, consentErrors(b.consents || {}));
    if (b.accept_tour_terms !== true) errors.accept_tour_terms = 'Please agree to the tour terms and conditions.';
    Object.assign(errors, kitErrors(b.kit || {}));
    if (!['full', 'half', 'instalments'].includes(b.plan)) errors.plan = 'Please choose how you’d like to pay.';
    return {
        errors,
        clean: {
            player_name, player_dob, parent_name, email, phone,
            player_club: str(b.player_club, 120) || null,
            medical_notes: str(b.medical_notes, 1000) || null,
            source: str(b.source, 300) || null,
        },
    };
}

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'Bookings are not set up yet.' });
    const body = req.body || {};
    const sb = getSupabase();

    if (body.action === 'member') {
        const name = str(body.player_name, 120);
        const dob = isDate(str(body.player_dob, 10)) ? str(body.player_dob, 10) : null;
        if (!name) return res.status(400).json({ error: 'Enter the player’s name first.' });
        try {
            const m = await checkMember(sb, { name, dob });
            return res.status(200).json({ member: m.member });
        } catch (e) {
            console.error(e.message);
            return res.status(502).json({ error: 'We couldn’t check membership just now. Please try again.' });
        }
    }

    if (priceTier() === 'closed') return res.status(410).json({ error: 'Bookings for the 2027 camp have closed.' });
    if (!process.env.STRIPE_SECRET_KEY) return res.status(503).json({ error: 'Payments are not set up yet.' });

    const { errors, clean } = validateBooking(body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });

    let member = { member: false };
    if (body.member_claimed === true) {
        try {
            member = await checkMember(sb, { name: clean.player_name, dob: clean.player_dob });
        } catch (e) {
            console.error(e.message);
            return res.status(502).json({ error: 'We couldn’t check membership just now. Please try again.' });
        }
        if (!member.member) {
            return res.status(409).json({
                error: 'We couldn’t find that player in our member records. Check the name is spelt exactly as in the player portal, or untick "member" to continue at the standard price.',
                code: 'member_not_found',
            });
        }
    }

    // $1 end-to-end test (Andy, 2 Dec 2026): a private /tours?test=<key> link. Same form, Stripe,
    // webhook, thank-you page and email as a real booking, but pay in full for $1 with kit at $0.
    // The row is marked TEST so reports and totals skip it. Key: hpc_camp_2027_settings.test_key.
    let isTest = false;
    if (typeof body.test_key === 'string' && body.test_key.length >= 16) {
        const { data: setting } = await sb.from('hpc_camp_2027_settings').select('value').eq('key', 'test_key').maybeSingle();
        isTest = Boolean(setting?.value) && setting.value === body.test_key;
        if (!isTest) return res.status(403).json({ error: 'That test link is not valid.' });
    }

    let plan = planFor(isTest ? 'full' : body.plan, { member: member.member });
    if (!plan) return res.status(400).json({ error: 'That payment option is no longer available. Please choose again.', errors: { plan: 'Please choose again.' } });
    const freeErrors = freeKitErrors(body.kit, plan);
    if (freeErrors.kit) return res.status(400).json({ error: 'Please check the form.', errors: freeErrors });
    let kit = [...freeKitLines(body.kit, plan), ...kitLines(body.kit, member.member)];
    if (isTest && plan) {
        plan = { ...plan, totalCents: 100, schedule: [{ due: null, cents: 100 }] };
        kit = kit.map((l) => ({ ...l, unitCents: 0, totalCents: 0 }));
    }
    const kitCents = kitTotalCents(kit);

    const { data: booking, error } = await sb.from(TABLE).insert({
        ...clean,
        member_claimed: body.member_claimed === true,
        is_member: member.member,
        member_programs: member.programs || null,
        member_player_id: member.playerId || null,
        price_tier: plan.tier,
        plan: plan.id,
        tour_total_cents: plan.totalCents,
        due_today_cents: plan.schedule[0].cents + kitCents,
        kit_cents: kitCents,
        schedule: plan.schedule,
        kit: body.kit,
        kit_summary: kitSummary(kit),
        shirt_size: kit.filter((l) => l.key === 'shirt').map((l) => `${l.qty}×${l.size}`).join(', ') || null,
        shorts_size: kit.filter((l) => l.key === 'shorts').map((l) => `${l.qty}×${l.size}`).join(', ') || null,
        ...consentColumns(body.consents),
        accept_tour_terms: true,
        notes: isTest ? 'TEST: $1 end-to-end payment test' : null,
    }).select('*').single();
    if (error) {
        console.error('hpc booking insert failed:', error.message);
        return res.status(500).json({ error: 'We couldn’t save your booking. Please try again.' });
    }

    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const session = await stripe.checkout.sessions.create(buildStripeSession({ booking, plan, kit, base: baseFor(req), attribution: bookingAttribution(req, body.attribution) }));
        await sb.from(TABLE).update({ status: 'sent_to_stripe', stripe_session_id: session.id }).eq('id', booking.id);
        return res.status(200).json({ url: session.url, id: booking.id });
    } catch (e) {
        console.error('hpc checkout failed:', e.message);
        return res.status(502).json({ error: 'Payment could not start. Please try again.' });
    }
}
