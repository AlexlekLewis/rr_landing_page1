import { describe, it, expect, vi } from 'vitest';
import { monthsAfter } from '../_lib/subscriptionEnd.js';
import { handleElitePaid } from '../_lib/eliteProgram.js';

const u = (iso) => new Date(iso).getTime() / 1000;
const q = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : k === 'select' ? async () => ({ data: [] }) : () => q) });
const run = async (handler, sub) => {
    const update = vi.fn();
    const stripe = { subscriptions: { retrieve: async () => sub, update }, invoiceItems: { create: vi.fn() } };
    await handler({ from: () => q }, stripe, { id: 'cs_1', subscription: 'sub_1', metadata: { booking_id: 'b1' } });
    return new Date(update.mock.calls[0][1].cancel_at * 1000).toISOString();
};

describe('the last payment is never cut short', () => {
    it('counts months as Stripe does, including short months', () => {
        expect(monthsAfter(u('2027-01-31T22:00:00Z'), 1)).toBe(u('2027-02-28T22:00:00Z'));
        expect(monthsAfter(u('2027-01-31T22:00:00Z'), 5)).toBe(u('2027-06-30T22:00:00Z'));
    });
    it('Elite ends a full month after the 1 June payment', async () => {
        expect(await run(handleElitePaid, { trial_end: u('2027-02-01T09:00:00+11:00'), metadata: { payments: '5', last_due: '2027-06-01T09:00:00+10:00' } })).toBe('2027-06-30T22:00:00.000Z');
    });
});
