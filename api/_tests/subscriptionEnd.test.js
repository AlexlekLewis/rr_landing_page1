import { describe, it, expect, vi } from 'vitest';
import { monthsAfter } from '../_lib/subscriptionEnd.js';
import { handleHpcCampPaid } from '../_lib/hpcCamp.js';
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
    it('camp ends a full 3 weeks after the 5 March payment', async () => {
        expect(await run(handleHpcCampPaid, { metadata: { payments: '3', last_due: '2027-03-05T09:00:00+11:00' } })).toBe('2027-03-25T22:00:00.000Z');
    });
    it('camp: later payments are held until a person releases them, only when marked to hold', async () => {
        for (const [hold, want] of [['yes', { behavior: 'keep_as_draft' }], ['no', undefined]]) {
            const update = vi.fn();
            const stripe = { subscriptions: { retrieve: async () => ({ metadata: { hold, last_due: '2027-03-05T09:00:00+11:00' } }), update } };
            await handleHpcCampPaid({ from: () => q }, stripe, { id: 'cs_1', subscription: 'sub_1', metadata: { booking_id: 'b1' } });
            expect(update.mock.calls[0][1].pause_collection).toEqual(want);
        }
    });
    it('camp flight payment: the difference goes on the first invoice once, up or down', async () => {
        for (const [extra, done, want] of [['-24500', undefined, [-24500]], ['500', undefined, [500]], ['0', undefined, []], ['500', '1', []]]) {
            const create = vi.fn();
            const stripe = { subscriptions: { retrieve: async () => ({ customer: 'cus_1', metadata: { last_due: '2027-03-05T09:00:00+11:00', first_extra_cents: extra, first_extra_added: done } }), update: vi.fn() }, invoiceItems: { create } };
            await handleHpcCampPaid({ from: () => q }, stripe, { id: 'cs_1', subscription: 'sub_1', metadata: { booking_id: 'b1' } });
            expect(create.mock.calls.map((c) => c[0].amount)).toEqual(want);
        }
    });
    it('Elite ends a full month after the 1 June payment', async () => {
        expect(await run(handleElitePaid, { trial_end: u('2027-02-01T09:00:00+11:00'), metadata: { payments: '5', last_due: '2027-06-01T09:00:00+10:00' } })).toBe('2027-06-30T22:00:00.000Z');
    });
});
