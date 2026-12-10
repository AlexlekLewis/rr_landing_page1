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

import { reminderDue, smsCustomerReminder, smsAndyReminder, smsAndyBooked, runCallReminders } from './hpcCallBooking.js';

describe('10-minute reminders (Andy, 11 Dec 2026)', () => {
    const r = { ...row, status: 'booked', reminder_sent_at: null }; // 11:30am Tue 15 Dec Melbourne
    const at = (iso) => new Date(iso);
    it('due 3 to 12 minutes before, once, only for booked calls', () => {
        expect(reminderDue(r, at('2026-12-15T00:20:00Z'))).toBe(true);
        expect(reminderDue(r, at('2026-12-15T00:15:00Z'))).toBe(false);
        expect(reminderDue(r, at('2026-12-15T00:28:00Z'))).toBe(false);
        expect(reminderDue({ ...r, reminder_sent_at: 'x' }, at('2026-12-15T00:20:00Z'))).toBe(false);
        expect(reminderDue({ ...r, status: 'cancelled' }, at('2026-12-15T00:20:00Z'))).toBe(false);
    });
    it('texts say who, when and how to reach us', () => {
        expect(smsCustomerReminder(r)).toBe('Hi Sam, Andy Crook from Rajasthan Royals Academy will call you at 11:30am (in 10 minutes) about the HPC Camp 2027. Can\'t talk now? Text us on 0421 261 825.');
        expect(smsAndyReminder(r)).toBe('Call in 10 min (11:30am): Sam Lee 0412 345 678, player 12–14. Q: Payment plans?');
        expect(smsAndyBooked(r)).toBe('New HPC call request: Sam Lee, Tue 15 Dec 11:30am. Mobile 0412 345 678. Q: Payment plans?');
    });
    it('sends text + email to both, and never twice', async () => {
        const updates = [];
        let claimed = false;
        const q = (result) => {
            const o = { select: () => o, eq: () => o, is: () => o, gte: () => o, lte: () => o, maybeSingle: () => Promise.resolve({ data: { mobile: '0400111222' } }),
                update: (v) => { updates.push(v); return o; }, then: (res) => res(result()) };
            return o;
        };
        const sb = { from: (t) => (t === 'academy_alert_contacts' ? q(() => ({})) : q(() => {
            const last = updates[updates.length - 1];
            if (last && 'reminder_sent_at' in last) { const ok = !claimed; claimed = true; updates.pop(); updates.push({ claimed: true }); return { data: ok ? [{ id: r.id }] : [] }; }
            return { data: [r] };
        })) };
        const sms = []; const mail = [];
        const out = await runCallReminders(sb, { now: at('2026-12-15T00:20:00Z'), env: {}, sms: async (to, b) => sms.push([to, b]), email: async (m) => mail.push(m.to) });
        expect(out.sent).toHaveLength(1);
        expect(sms.map((s) => s[0])).toEqual(['0412345678', '0400111222']);
        expect(mail).toEqual(['sam@example.com', 'andy.crook@whitewallsport.com']);
    });
});
