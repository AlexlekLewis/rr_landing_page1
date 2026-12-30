// HPC Camp 2027 server rules: who counts as a member, what a booking must contain, and
// exactly what Stripe is asked to charge.
import { describe, it, expect } from 'vitest';
import { matchMember, buildStripeSession, isHpcInvoice } from '../_lib/hpcCamp.js';
import { validateBooking, ageOn, bookingAttribution } from '../hpc-camp-book.js';
import { plansFor, kitLines } from '../../src/lib/hpcCamp2027.js';

const records = [
    { playerId: 'p1', dob: '2012-05-01', keys: ['jake fredericksen'], programs: ['Power Game Pre-Season'] },
    { playerId: 'p2', dob: null, keys: ['joshua richardson', 'josh richardson'], programs: ['Performance Squads'] },
];

describe('member check', () => {
    it('matches the name as in the player portal, ignoring case and spaces', () => {
        expect(matchMember({ name: '  JAKE   Fredericksen ', dob: '2012-05-01' }, records).member).toBe(true);
    });
    it('rejects a misspelling', () => {
        expect(matchMember({ name: 'Jake Fredrickson', dob: '2012-05-01' }, records).member).toBe(false);
    });
    it('needs the date of birth to match when we hold one', () => {
        expect(matchMember({ name: 'Jake Fredericksen', dob: '2013-01-01' }, records).member).toBe(false);
    });
    it('accepts on name alone when we hold no date of birth', () => {
        expect(matchMember({ name: 'Josh Richardson', dob: '2011-02-02' }, records)).toMatchObject({ member: true, programs: ['Performance Squads'] });
    });
});

const good = {
    player_name: 'Sam Player', player_dob: '2013-01-15', parent_name: 'Pat Parent', email: 'pat@example.com', phone: '0400 000 000',
    consents: { accept_terms: true, accept_player_code: true, accept_parent_code: true, accept_social_media: true },
    accept_tour_terms: true, plan: 'full',
    kit: { lines: [{ key: 'shirt', size: '28', qty: 3 }, { key: 'shorts', size: 'S', qty: 1 }], confirmMinimum: true },
};

describe('booking validation', () => {
    it('accepts a complete booking', () => {
        expect(validateBooking(good).errors).toEqual({});
    });
    it('needs all four governance boxes and the tour terms', () => {
        const e = validateBooking({ ...good, consents: {}, accept_tour_terms: false }).errors;
        expect(Object.keys(e).sort()).toEqual(['accept_parent_code', 'accept_player_code', 'accept_social_media', 'accept_terms', 'accept_tour_terms']);
    });
    it('players must be 12 on 27 March 2027', () => {
        expect(ageOn('2015-03-28', '2027-03-27')).toBe(11);
        expect(validateBooking({ ...good, player_dob: '2015-03-28' }).errors.player_dob).toMatch(/12 or older/);
        expect(validateBooking({ ...good, player_dob: '2015-03-27' }).errors.player_dob).toBeUndefined();
    });
    it('kit cannot be skipped', () => {
        expect(validateBooking({ ...good, kit: {} }).errors.kitMinimum).toBeTruthy();
    });
});

const booking = { id: '00000000-0000-0000-0000-000000000001', player_name: 'Sam Player', email: 'pat@example.com', is_member: true };
const DEC = new Date('2026-12-10T00:00:00Z');

describe('Stripe checkout', () => {
    const kit = kitLines(good.kit, true);
    it('pay in full is a one-off payment of the tour plus kit', () => {
        const plan = plansFor({ member: true, now: DEC }).find((p) => p.id === 'full');
        const s = buildStripeSession({ booking, plan, kit, base: 'https://rramelbourne.com' });
        expect(s.mode).toBe('payment');
        expect(s.line_items.reduce((t, l) => t + l.price_data.unit_amount * l.quantity, 0)).toBe(648900 + 3 * 2995 + 3500);
        expect(s.success_url).toContain('/tours/success?session_id={CHECKOUT_SESSION_ID}&b=');
        expect(s.metadata).toMatchObject({ source: 'hpc-camp-2027', booking_id: booking.id, plan: 'full' });
    });
    it('pay over time: deposit and kit today, then flights on 22 January and two more payments', () => {
        const plan = plansFor({ member: false, now: DEC }).find((p) => p.id === 'instalments');
        const s = buildStripeSession({ booking: { ...booking, is_member: false }, plan, kit, base: 'https://rramelbourne.com' });
        expect(s.mode).toBe('subscription');
        const oneOff = s.line_items.filter((l) => !l.price_data.recurring);
        const recurring = s.line_items.filter((l) => l.price_data.recurring);
        expect(oneOff[0].price_data.unit_amount).toBe(49900); // $499 secures the spot
        expect(recurring).toHaveLength(1);
        expect(recurring[0].price_data.unit_amount).toBe(199500);
        expect(recurring[0].price_data.recurring).toEqual({ interval: 'week', interval_count: 3 });
        expect(new Date(s.subscription_data.trial_end * 1000).toISOString()).toBe('2027-01-21T22:00:00.000Z'); // 9am 22 Jan, Melbourne
        expect(s.custom_text.submit.message).toContain('$2,500 for flights on 22 January 2027, $1,995 on 12 February 2027, $1,995 on 5 March 2027');
        expect(s.custom_text.submit.message.length).toBeLessThan(1200);
        expect(s.subscription_data.metadata).toMatchObject({ source: 'hpc-camp-2027', payments: '3', first_extra_cents: '50500', hold: 'yes', last_due: '2027-03-05T09:00:00+11:00' });
    });
    it('50% from 1 January: one later payment on 5 March', () => {
        const plan = plansFor({ member: true, now: new Date('2027-01-02T00:00:00Z') }).find((p) => p.id === 'half');
        const s = buildStripeSession({ booking, plan, kit: [], base: 'https://x' });
        expect(s.line_items.map((l) => l.price_data.unit_amount)).toEqual([375000, 374900]);
        expect(s.subscription_data.metadata.payments).toBe('1');
    });
    it('carries the ad attribution on the Checkout Session metadata only', () => {
        const plan = plansFor({ member: true, now: DEC }).find((p) => p.id === 'full');
        const req = { headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8', 'user-agent': 'UA' } };
        const attribution = bookingAttribution(req, { utm_source: 'facebook', utm_campaign: 'hpc', fbclid: 'abc', fbc: 'fb.1.1.abc', fbp: 'fb.1.2.3', source: 'x' });
        expect(attribution).toEqual({ utm_source: 'facebook', utm_campaign: 'hpc', fbclid: 'abc', fbc: 'fb.1.1.abc', fbp: 'fb.1.2.3', client_ip_address: '1.2.3.4', client_user_agent: 'UA' });
        const s = buildStripeSession({ booking, plan, kit, base: 'https://x', attribution: { ...attribution, source: 'spoof' } });
        expect(s.metadata).toMatchObject({ source: 'hpc-camp-2027', utm_source: 'facebook', fbc: 'fb.1.1.abc', fbclid: 'abc' });
        expect(s.payment_intent_data.metadata.utm_source).toBeUndefined();
    });
    it('recognises its own later-payment invoices', () => {
        expect(isHpcInvoice({ parent: { subscription_details: { metadata: { source: 'hpc-camp-2027' } } } })).toBe(true);
        expect(isHpcInvoice({ subscription_details: { metadata: { source: 'spin-club' } } })).toBe(false);
    });
});

describe('$1 test booking', () => {
    it('labels the Stripe line and metadata as TEST only when the booking is marked TEST', () => {
        const plan = { id: 'full', schedule: [{ due: null, cents: 100 }] };
        const t = buildStripeSession({ booking: { ...booking, notes: 'TEST: $1 end-to-end payment test' }, plan, kit: [], base: 'https://x' });
        expect(t.line_items[0].price_data).toMatchObject({ unit_amount: 100 });
        expect(t.line_items[0].price_data.product_data.name).toMatch(/^TEST \(\$1\)/);
        expect(t.metadata.test).toBe('yes');
        const real = buildStripeSession({ booking, plan: plansFor({ member: true, now: DEC })[0], kit: [], base: 'https://x' });
        expect(real.metadata.test).toBeUndefined();
        expect(real.line_items[0].price_data.product_data.name).not.toMatch(/TEST/);
    });
});
