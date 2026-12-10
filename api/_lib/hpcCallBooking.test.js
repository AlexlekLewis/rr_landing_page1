import { describe, it, expect } from 'vitest';
import { buildCallCustomerEmail, buildCallAndyEmail } from './hpcCallBooking.js';

const row = { id: 'abc', slot_start: '2026-12-15T00:30:00.000Z', name: 'Sam Lee', email: 'sam@example.com', mobile: '0412345678',
    player_name: null, player_age_band: '12-14', question: 'Payment plans?', utm_source: 'meta', utm_medium: 'paid_social', utm_content: 'PROOF_48s_Pros' };

describe('call booking emails', () => {
    it('customer: the time, the mobile, an .ics, and links to join', () => {
        const e = buildCallCustomerEmail(row);
        expect(e.subject).toBe('Booked: your call with Andy, Tue 15 Dec, 11:30am');
        expect(e.html).toContain('Tuesday 15 December 2026 at 11:30am (Melbourne time)');
        expect(e.html).toContain('0412 345 678');
        expect(e.html).toContain('/tours#register');
        expect(e.html).toContain('/tours/info-night');
        expect(e.attachments[0].filename).toBe('call-with-andy.ics');
        expect(e.html).not.toContain('Payment plans?'); // their details are for Andy, not echoed back
    });
    it('Andy: every detail they gave', () => {
        const e = buildCallAndyEmail(row);
        expect(e.subject).toBe('Call booked: Sam Lee, Tue 15 Dec, 11:30am');
        for (const s of ['Sam Lee', '0412 345 678', 'sam@example.com', '12–14', 'Payment plans?', 'meta / paid_social / PROOF_48s_Pros']) expect(e.text).toContain(s);
        expect(e.html).toContain('tel:0412345678');
    });
});
