/* global process */
// ============================================================
// Elite Program 2027 booking (rramelbourne.com/elite-royals). Andy, 4 Dec 2026.
//
// GET  /api/elite-program-book?member=<code>  → { member, price } (the members' link check)
// POST /api/elite-program-book  { player…, parent…, venue, plan, shirt, shorts_size, consents,
//                                 member_code?, member_program? }
//   Everything that decides the price happens HERE, never in the browser:
//   1. validate (age 8+, four governance boxes, training shirt answer, sizes);
//   2. plan + schedule from src/lib/eliteProgram2027.js for today's date;
//   3. kit: pay in full = free cap, shirt and shorts ($0 lines); instalments = training shirt
//      at $29.95 if they don't have one (CLAUDE.md shirt rule);
//   4. save the booking, open a Stripe Checkout Session, answer { url }.
// api/stripe-webhook.js marks it paid and runs the later payments.
//
// Env: STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, VITE_APP_URL (optional).
// ============================================================
import Stripe from 'stripe';
import { consentErrors, consentColumns } from '../src/lib/governance.js';
import {
    planFor, isOpen, memberRateLive, priceFor, VENUES, weekdaysFor, weekendOptionsFor, MIN_AGE, MAX_AGE, isAdult, SHIRT_SIZE_LABELS, SHORTS_SIZE_LABELS, TRAINING_SHIRT_CENTS,
} from '../src/lib/eliteProgram2027.js';
import { TABLE, getSupabase, buildStripeSession, baseFor } from './_lib/eliteProgram.js';
import { attributionMetadata } from './_lib/metaCapi.js';
import { isMemberCode } from './_lib/eliteMember.js';

// Training shirt answer, checked here with the same sizes and tag as src/lib/kit/trainingShirt.js
// (that file imports without a .js extension, so plain Node on the server can't load it).
const shirtError = (v) => {
    if (v?.has !== 'yes' && v?.has !== 'no') return 'Please tell us whether the participant already has a training shirt.';
    if (v.has === 'no' && !SHIRT_SIZE_LABELS.includes(v.size)) return 'Please choose a shirt size.';
    return null;
};
const shirtTag = (v) => (v?.has === 'no' ? `|shirt=order-${String(v.size).split(' ')[0]}` : '|shirt=has');

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validateBooking(b) {
    const errors = {};
    const clean = {
        parent_name: str(b.parent_name, 120),
        email: str(b.email, 200).toLowerCase(),
        phone: str(b.phone, 40),
        player_first_name: str(b.player_first_name, 80),
        player_last_name: str(b.player_last_name, 80),
        player_age: parseInt(b.player_age, 10),
        player_club: str(b.club, 120) || null,
        venue: str(b.venue, 40),
        preferred_session: str(b.preferred_session, 10) || null,
        preferred_weekend: str(b.preferred_weekend, 10) || null,
        preferred_weekend_venue: str(b.preferred_weekend_venue, 40) || null,
        heard: str(b.heard, 80) || null,
        source: str(b.source, 300) || null,
        // Where they have played (the entry standard). Labels as shown on the form; codes from
        // src/components/power-game/apply/levels.ts. meets_standard is the form's automatic
        // check against the 2026 floor; the coaching team reviews every booking regardless.
        rep_level_code: str(b.rep_level_code, 20) || null,
        rep_level: str(b.rep_level, 80) || null,
        club_grade_code: str(b.club_grade_code, 20) || null,
        club_grade: str(b.club_grade, 80) || null,
        rep_history: str(b.rep_history, 1000) || null,
        profile_link: str(b.profile_link, 300) || null,
        meets_standard: typeof b.meets_standard === 'boolean' ? b.meets_standard : null,
        // Member early bird: only with a valid members' code while the early bird is on.
        member_rate: memberRateLive(isMemberCode(b.member_code)),
        member_program: str(b.member_program, 200) || null,
    };
    clean.booked_by = isAdult(clean.player_age) ? 'participant' : 'parent';
    if (!clean.parent_name) errors.parent_name = clean.booked_by === 'parent' ? 'Please enter the parent or guardian’s name.' : 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) errors.email = 'Please enter a valid email.';
    if (clean.phone.replace(/\D/g, '').length < 9) errors.phone = 'Please enter a mobile number.';
    if (!clean.player_first_name) errors.player_first_name = 'Please enter the participant’s first name.';
    if (!clean.player_last_name) errors.player_last_name = 'Please enter the participant’s last name.';
    if (!(clean.player_age >= MIN_AGE && clean.player_age <= MAX_AGE)) errors.player_age = `The Elite Program is for participants aged ${MIN_AGE} to ${MAX_AGE}.`;
    if (!VENUES.some((v) => v.slug === clean.venue)) errors.venue = 'Please choose a venue.';
    else {
        // One weeknight at their venue and one weekend session (Andy, 9 Dec 2026).
        if (!weekdaysFor(clean.venue).some((d) => d.slug === clean.preferred_session)) errors.preferred_session = 'Please choose your preferred weeknight.';
        if (!weekendOptionsFor(clean.venue).some((d) => d.slug === clean.preferred_weekend && d.venue === clean.preferred_weekend_venue)) errors.preferred_weekend = 'Please choose your preferred weekend session.';
    }
    if (!clean.player_club) errors.club = 'Please enter the participant’s current club.';
    if (!clean.club_grade) errors.club_grade = 'Please choose the highest club grade played.';
    if (b.accept_playing_standard !== true) errors.accept_playing_standard = 'Please confirm you understand the playing standard.';
    if (clean.member_rate && !clean.member_program) errors.member_program = 'Please tell us which Royals Academy program the participant has done.';
    if (!clean.member_rate) clean.member_program = null;
    if (!['full', 'instalments'].includes(b.plan)) errors.plan = 'Please choose how you’d like to pay.';
    const s = shirtError(b.shirt);
    if (s) errors.shirt = s;
    if (b.plan === 'full') {
        if (!SHIRT_SIZE_LABELS.includes(b.free_shirt_size)) errors.free_shirt_size = 'Please choose a shirt size for the free kit.';
        if (!SHORTS_SIZE_LABELS.includes(b.shorts_size)) errors.shorts_size = 'Please choose a shorts size for the free kit.';
    }
    Object.assign(errors, consentErrors(b.consents || {}, { adult: isAdult(clean.player_age) }));
    return { errors, clean };
}

export default async function handler(req, res) {
    if (req.method === 'GET') {
        const member = memberRateLive(isMemberCode(String(req.query?.member || '')));
        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json({ member, price: priceFor(member) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.STRIPE_SECRET_KEY) return res.status(503).json({ error: 'Bookings are not set up yet.' });
    if (!isOpen()) return res.status(410).json({ error: 'Bookings for the Elite Program 2027 have closed.' });
    const body = req.body || {};

    const { errors, clean } = validateBooking(body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });

    const plan = planFor(body.plan, undefined, { member: clean.member_rate });
    if (!plan) return res.status(400).json({ error: 'That payment option is no longer available. Please choose again.', errors: { plan: 'Please choose again.' } });

    const shirtHas = body.shirt.has === 'yes';
    let kitLines = [];
    let shirtCents = 0;
    let freeKit = null;
    let shirtSize = shirtHas ? null : body.shirt.size;
    if (plan.id === 'full') {
        shirtSize = body.free_shirt_size;
        kitLines = [
            { name: 'Royals Academy cap · free with pay in full', size: 'One size', cents: 0 },
            { name: 'Royals Academy training shirt · free with pay in full', size: shirtSize, cents: 0 },
            { name: 'Royals Academy training shorts · free with pay in full', size: body.shorts_size, cents: 0 },
        ];
        freeKit = `cap, training shirt (size ${shirtSize}), training shorts (size ${body.shorts_size})`;
    } else if (!shirtHas) {
        shirtCents = TRAINING_SHIRT_CENTS;
        kitLines = [{ name: 'Royals Academy training shirt', size: shirtSize, cents: shirtCents }];
    }

    const sb = getSupabase();
    const { data: booking, error } = await sb.from(TABLE).insert({
        ...clean,
        source: `${clean.source || ''}${shirtTag(body.shirt)}`.slice(0, 400),
        plan: plan.id,
        program_total_cents: plan.totalCents,
        due_today_cents: plan.schedule[0].cents + shirtCents,
        schedule: plan.schedule,
        shirt_has: shirtHas,
        shirt_size: shirtSize,
        shorts_size: plan.id === 'full' ? body.shorts_size : null,
        shirt_cents: shirtCents,
        free_kit_summary: freeKit,
        ...consentColumns(body.consents),
        accept_playing_standard: true,
    }).select('*').single();
    if (error) {
        console.error('elite booking insert failed:', error.message);
        return res.status(500).json({ error: 'We couldn’t save your booking. Please try again.' });
    }

    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const attribution = attributionMetadata(req, body.attribution);
        const fbclid = typeof body.attribution?.fbclid === 'string' ? body.attribution.fbclid.trim().slice(0, 255) : '';
        if (fbclid) attribution.fbclid = fbclid;
        const session = await stripe.checkout.sessions.create(buildStripeSession({ booking, plan, kitLines, base: baseFor(req), attribution }));
        await sb.from(TABLE).update({ status: 'sent_to_stripe', stripe_session_id: session.id }).eq('id', booking.id);
        return res.status(200).json({ url: session.url, id: booking.id });
    } catch (e) {
        console.error('elite checkout failed:', e.message);
        return res.status(502).json({ error: 'Payment could not start. Please try again.' });
    }
}
