// Thank-you emails (Andy, 30 Dec 2026): one after every payment and free sign-up, never two.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    LEDGER, FROM, needsThankYou, purchaseContent, purchaseThankYou, runSignupThankYous, sendOnce, SIGNUPS, MAX_ATTEMPTS,
} from '../_lib/thankYou.js';
import { eliteEmail } from '../_lib/eliteProgram.js';
import { hpcEmail } from '../_lib/hpcCamp.js';
import { buildOrderConfirmationEmail } from '../_lib/orderEmail.js';

// A small in-memory stand-in for the Supabase client: just the calls thankYou.js makes.
const fakeDb = (tables = {}, { noLedger = false } = {}) => {
    const db = { [LEDGER]: [], ...tables };
    const from = (t) => {
        if (t === LEDGER && noLedger) {
            const err = { data: null, error: { code: '42P01', message: 'no such table' } };
            return { insert: async () => err };
        }
        let rows = db[t] || [];
        const q = {
            insert: async (r) => {
                if (db[t].some((x) => x.key === r.key)) return { error: { code: '23505', message: 'duplicate' } };
                const at = new Date().toISOString();
                db[t].push({ created_at: at, updated_at: at, ...r });
                return { error: null };
            },
            update: (patch) => ({ eq: async (c, v) => { db[t].filter((x) => x[c] === v).forEach((x) => Object.assign(x, patch)); return { error: null }; } }),
            select: () => q,
            eq: (c, v) => { rows = rows.filter((x) => x[c] === v); return q; },
            in: (c, vs) => { rows = rows.filter((x) => vs.includes(x[c])); return q; },
            lt: (c, v) => { rows = rows.filter((x) => x[c] < v); return q; },
            gte: (c, v) => { rows = rows.filter((x) => x[c] >= v); return q; },
            order: () => q,
            limit: () => q,
            maybeSingle: async () => ({ data: rows[0] || null, error: null }),
            then: (ok) => ok({ data: rows, error: null }),
        };
        return q;
    };
    return { from, db };
};
const okFetch = () => vi.fn(async () => ({ ok: true, json: async () => ({ id: 're_1' }) }));
const badFetch = () => vi.fn(async () => ({ ok: false, status: 500, text: async () => 'down' }));
const FILED = { statusCode: 200, payload: { received: true } };
const session = (over = {}) => ({
    id: 'cs_1', payment_status: 'paid', amount_total: 12995, metadata: {},
    customer_details: { email: 'pat@example.com', name: 'Pat Lee' }, line_items: { data: [{ description: 'Membership', quantity: 1 }] }, ...over,
});
const SQUAD_ID = '11111111-1111-4111-8111-111111111111';
const squadDb = () => fakeDb({
    performance_squads_registrations: [{ id: SQUAD_ID, player_name: 'Sam Lee', parent_name: 'Pat Lee', email: 'pat@example.com', venue_name: 'Mickleham Indoor Sports Centre' }],
});
const squad = session({ metadata: { source: 'performance-squad-join', registration_id: SQUAD_ID } });

beforeEach(() => { process.env.RESEND_API_KEY = 're_x'; vi.spyOn(console, 'warn').mockImplementation(() => {}); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { delete process.env.RESEND_API_KEY; vi.restoreAllMocks(); });

describe('payments', () => {
    it('thanks a Performance Squads family once, from info@, even if Stripe repeats the event', async () => {
        const sb = squadDb(); const fetchImpl = okFetch();
        expect(await purchaseThankYou(sb, squad, null, FILED, { fetchImpl })).toEqual({ sent: true });
        expect(await purchaseThankYou(sb, squad, null, FILED, { fetchImpl })).toEqual({ skipped: 'already_handled' });
        expect(fetchImpl).toHaveBeenCalledTimes(1);
        const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
        expect(body.from).toBe(FROM);
        expect(body.from).toContain('<info@rramelbourne.com>');
        expect(body.to).toEqual(['pat@example.com']);
        for (const s of ['Hi Pat', 'Thank you', 'Sam Lee is now registered', 'We look forward to', '$129.95', 'Mickleham']) expect(body.text).toContain(s);
        expect(sb.db[LEDGER][0]).toMatchObject({ status: 'sent', message: null });
    });
    it('leaves alone payments that send their own email, unpaid ones, and ones not filed', () => {
        for (const source of ['elite-program-2027', 'hpc-camp-2027', 'academy-shop']) expect(needsThankYou(session({ metadata: { source } }), FILED)).toBe(false);
        expect(needsThankYou(session(), { statusCode: 200, payload: { ownEmail: true } })).toBe(false);
        expect(needsThankYou(session({ payment_status: 'unpaid' }), FILED)).toBe(false);
        expect(needsThankYou(session(), { statusCode: 500, payload: {} })).toBe(false);
        expect(needsThankYou(session(), FILED)).toBe(true);
    });
    it('sends nothing at all until the record table exists', async () => {
        const fetchImpl = okFetch();
        const out = await purchaseThankYou(fakeDb({}, { noLedger: true }), session(), null, FILED, { fetchImpl });
        expect(out.error).toBeTruthy();
        expect(fetchImpl).not.toHaveBeenCalled();
    });
    it('covers private coaching, Junior Royals, and a payment it has never seen', async () => {
        const id = SQUAD_ID;
        const sb = fakeDb({
            premium_private_coaching_requests: [{ id, parent_name: 'Pat Lee', player_first_name: 'Sam', player_last_name: 'Lee', coach_slug: 'mihiraj-jayasekara', centre: 'mickleham', package_sessions: 5 }],
            jr_term4_waitlist: [{ id, player_name: 'Sam Lee', parent_name: 'Pat Lee' }],
        });
        const pc = await purchaseContent(sb, session({ metadata: { source: 'premium-private-coaching', booking_id: id } }));
        expect(pc.text).toContain('private coaching with Mihiraj Jayasekara');
        const jr = await purchaseContent(sb, session({ client_reference_id: id }), { program: 'junior_royals', program_label: 'x' });
        expect(jr.text).toContain('Sam Lee is now registered');
        const other = await purchaseContent(sb, session());
        expect(other.subject).toBe('Thank you for your payment');
        expect(other.text).toContain('Membership');
    });
    it('escapes what people type', async () => {
        const c = await purchaseContent(fakeDb(), session({ customer_details: { email: 'a@b.c', name: '<img>' } }));
        expect(c.html).not.toContain('<img>');
    });
});

describe('failed sends', () => {
    it('are tried again by the cron, then stop', async () => {
        const sb = squadDb();
        await purchaseThankYou(sb, squad, null, FILED, { fetchImpl: badFetch() });
        const row = sb.db[LEDGER][0];
        expect(row).toMatchObject({ status: 'failed', attempts: 1 });
        const later = new Date(Date.now() + 6 * 60 * 1000);
        const good = okFetch();
        expect((await runSignupThankYous(sb, { now: later, fetchImpl: good })).retried).toBe(1);
        expect(row).toMatchObject({ status: 'sent', message: null });
        expect((await runSignupThankYous(sb, { now: later, fetchImpl: good })).retried).toBe(0);
        Object.assign(row, { status: 'failed', attempts: MAX_ATTEMPTS, message: { to: 'x' } });
        expect((await runSignupThankYous(sb, { now: later, fetchImpl: good })).retried).toBe(0);
        expect(good).toHaveBeenCalledTimes(1);
    });
});

describe('free sign-ups', () => {
    const at = (min) => new Date(Date.now() - min * 60000).toISOString();
    it('one email per family, and none for old sign-ups', async () => {
        const sb = fakeDb({
            invitation_list_registrations: [
                { id: 1, submission_id: 's1', contact_name: 'Pat Lee', email: 'pat@example.com', campaign: 'ravenhall-opening-session', created_at: at(5) },
                { id: 2, submission_id: 's1', contact_name: 'Pat Lee', email: 'pat@example.com', campaign: 'ravenhall-opening-session', created_at: at(5) },
                { id: 3, submission_id: 's0', contact_name: 'Old', email: 'old@example.com', campaign: 'ravenhall-opening-session', created_at: at(600) },
            ],
            upcoming_program_interest: [
                { id: 9, name: 'Kim', email: 'Kim@example.com', program_interest: 'Junior Royals', created_at: at(3) },
                { id: 10, name: 'Kim', email: 'kim@example.com', program_interest: 'Junior Royals', created_at: at(2) },
            ],
        });
        const fetchImpl = okFetch();
        const out = await runSignupThankYous(sb, { fetchImpl });
        expect(out).toMatchObject({ sent: 2, failed: 0, errors: [] });
        await runSignupThankYous(sb, { fetchImpl });
        expect(fetchImpl).toHaveBeenCalledTimes(2);
    });
    it('one email when a form saves to two lists, and none for a booking still to be paid', async () => {
        const sb = fakeDb({
            upcoming_program_interest: [{ id: 1, name: 'Kim', email: 'kim@example.com', created_at: at(3) }],
            newsletter_subscribers: [{ id: 2, first_name: 'Kim', email: 'kim@example.com', created_at: at(3) }, { id: 3, first_name: null, email: 'new@example.com', created_at: at(3) }],
            coaching_opportunities_applications: [{ id: 4, full_name: 'Jo Park', email: 'jo@example.com', created_at: at(3) }],
            applications: [{ id: 5, first_name: 'Jo', email: 'jo@example.com', created_at: at(3) }],
            performance_squad_leads: [
                { id: 6, player_name: 'A', email: 'trial@example.com', trial_sessions: 2, created_at: at(3) },
                { id: 7, player_name: 'B', email: 'interest@example.com', trial_sessions: null, created_at: at(3) },
            ],
        });
        const out = await runSignupThankYous(sb, { fetchImpl: okFetch() });
        expect(out.errors).toEqual([]);
        expect(sb.db[LEDGER].map((r) => r.to_email).sort()).toEqual(['interest@example.com', 'jo@example.com', 'kim@example.com', 'new@example.com']);
    });
    it('without a recipient or a key, nothing is sent', async () => {
        const fetchImpl = okFetch();
        expect(await sendOnce(fakeDb(), 'k', { to: null }, { fetchImpl })).toEqual({ skipped: 'no_recipient' });
        delete process.env.RESEND_API_KEY;
        expect(await sendOnce(fakeDb(), 'k', { to: 'a@b.c' }, { fetchImpl })).toEqual({ skipped: 'no_api_key' });
        expect(fetchImpl).not.toHaveBeenCalled();
    });
});

describe('wording', () => {
    const elite = eliteEmail({ player_first_name: 'Sam', player_last_name: 'Lee', parent_name: 'Pat Lee', plan: 'full', schedule: [{ due: null, cents: 299500 }], shirt_has: true, preferred_session: 'mon', preferred_weekend: 'sat', venue: 'ravenhall', preferred_weekend_venue: 'ravenhall' });
    const camp = hpcEmail({ player_name: 'Sam Lee', parent_name: 'Pat Lee', plan: 'full', schedule: [{ due: null, cents: 698900 }], kit_summary: 'Full kit' });
    const shop = buildOrderConfirmationEmail({ customerName: 'Pat', items: [], fulfillmentMethod: 'pickup', totalCents: 2995 });
    it('Elite, camp and shop say thank you and look forward too', () => {
        for (const e of [elite, camp, shop]) { expect(e.subject).toMatch(/^Thank you/); expect(e.html).toMatch(/look forward/i); }
        expect(elite.text).toContain('Sam Lee is now registered');
        expect(camp.text).toContain('Whitewall Sport Tours');
    });
    it("follows Andy's wording rules", () => {
        const all = [elite.html, camp.html, shop.html, ...SIGNUPS.map((s) => s.build({ name: 'Kim', contact_name: 'Kim', parent_name: 'Kim', program_interest: 'Junior Royals', campaign: 'ravenhall-opening-session' }).html)];
        for (const h of all) expect(h.replace(/font-family/g, "")).not.toMatch(/T20 Elite|famil(y|ies)|limited spots|webinar|finding a way to win|Royals Melbourne Academy|undefined|null/i);
    });
});
