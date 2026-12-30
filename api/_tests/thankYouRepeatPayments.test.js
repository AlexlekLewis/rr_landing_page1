// Andy, 30 Dec 2026: "People who pay get a thank you and confirmation email. For Performance
// Squads, we don't need to do it everytime that they pay." The first payment is a checkout and is
// thanked; every later weekly or monthly payment is an invoice event and must send no email.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

let event;
vi.mock('stripe', () => ({
    default: class {
        webhooks = { constructEvent: () => event };
        checkout = { sessions: { retrieve: async () => event.data.object } };
    },
}));
vi.mock('@supabase/supabase-js', () => ({
    createClient: () => ({
        from: () => {
            const q = { then: (ok) => ok({ data: [], error: null }), maybeSingle: async () => ({ data: null, error: null }) };
            for (const m of ['select', 'eq', 'neq', 'limit', 'insert', 'update', 'upsert']) q[m] = () => q;
            return q;
        },
    }),
}));
const { default: handler } = await import('../stripe-webhook.js');

const call = async () => {
    const res = { status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
    await handler({ method: 'POST', headers: {}, async *[Symbol.asyncIterator]() { yield Buffer.from('{}'); } }, res);
    return res;
};
const emails = () => fetch.mock.calls.filter(([url]) => String(url).includes('resend.com'));

beforeEach(() => {
    Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk_test_x', SUPABASE_SERVICE_ROLE_KEY: 'x', RESEND_API_KEY: 're_x' });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => '', json: async () => ({ id: 're_1' }) })));
    for (const m of ['log', 'warn', 'error']) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete process.env.RESEND_API_KEY; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('repeat payments', () => {
    it.each([
        ['Performance Squads', 'performance-squad-join', 'Squad Fee'],
        ['Junior Royals weekly', undefined, 'Junior Royals Term 4 - Weekly Payment'],
        ['Spin Club', undefined, 'Spin Club'],
        ['Elite instalments', 'elite-program-2027', 'Elite Program 2027'],
        ['India camp instalments', 'hpc-camp-2027', 'HPC Camp 2027'],
    ])('%s: no email on a later payment', async (_n, source, description) => {
        event = { type: 'invoice.paid', data: { object: {
            id: 'in_1', subscription: 'sub_1', billing_reason: 'subscription_cycle', amount_paid: 2995, customer_email: 'pat@example.com',
            subscription_details: { metadata: source ? { source } : {} }, lines: { data: [{ description }] },
        } } };
        expect((await call()).code).toBe(200);
        expect(emails()).toHaveLength(0);
    });
    it('Performance Squads: one email on the first payment', async () => {
        event = { type: 'checkout.session.completed', data: { object: {
            id: 'cs_1', payment_status: 'paid', amount_total: 12995, subscription: 'sub_1',
            metadata: { source: 'performance-squad-join', registration_id: '11111111-1111-4111-8111-111111111111' },
            customer_details: { email: 'pat@example.com', name: 'Pat Lee' }, line_items: { data: [] },
        } } };
        expect((await call()).code).toBe(200);
        expect(emails()).toHaveLength(1);
    });
});
