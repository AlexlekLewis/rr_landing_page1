import { describe, it, expect } from 'vitest';
import { ALL_SLOTS, CALL_DAYS, availableDays, isAvailable, validateCallBooking, slotIso, fmtCallLong, callBookingOpen, buildCallIcs } from './hpcCallBooking.js';

const before = new Date('2026-12-10T00:00:00Z');

describe('call slots (Andy, 10 Dec 2026)', () => {
    it('only 11–12 and 1–2 Melbourne time, weekdays next week', () => {
        expect(CALL_DAYS).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']);
        const times = new Set(ALL_SLOTS.map((s) => fmtCallLong(s.iso).match(/at (.*) \(/)![1]));
        expect([...times]).toEqual(['11:00am', '11:30am', '1:00pm', '1:30pm']);
        for (const s of ALL_SLOTS) expect(new Date(s.iso).getUTCDay()).toBeGreaterThanOrEqual(1);
    });
    it('slots in a day never touch: at least 15 minutes between calls', () => {
        for (const d of CALL_DAYS) {
            const t = ALL_SLOTS.filter((s) => s.day === d).map((s) => new Date(s.iso).getTime()).sort();
            for (let i = 1; i < t.length; i++) expect(t[i] - t[i - 1]).toBeGreaterThanOrEqual(30 * 60000);
        }
    });
    it('4 options a day, closing once 3 are booked', () => {
        const d = '2026-12-15';
        expect(availableDays({ now: before }).find((x) => x.day === d)!.slots).toHaveLength(4);
        const booked = [slotIso(d, '11:00'), slotIso(d, '13:00')];
        expect(availableDays({ taken: booked, now: before }).find((x) => x.day === d)!.slots.map((s) => s.time)).toEqual(['11:30am', '1:30pm']);
        const three = [...booked, slotIso(d, '11:30')];
        expect(availableDays({ taken: three, now: before }).find((x) => x.day === d)!.slots).toEqual([]);
        expect(availableDays({ taken: three, now: before }).find((x) => x.day === '2026-12-16')!.slots).toHaveLength(4);
    });
    it('a blocked slot hides that time but does not count towards the 3', () => {
        const d = '2026-12-16';
        const taken = [slotIso(d, '11:00'), slotIso(d, '11:30'), slotIso(d, '13:00')];
        const days = availableDays({ taken, booked: [slotIso(d, '11:00')], now: before });
        expect(days.find((x) => x.day === d)!.slots.map((s) => s.time)).toEqual(['1:30pm']);
    });
    it('closes a time 2 hours before it starts, and the links hide after the last day', () => {
        const now = new Date(new Date(slotIso('2026-12-14', '11:00')).getTime() - 60 * 60000);
        expect(isAvailable(slotIso('2026-12-14', '11:00'), { now })).toBe(false);
        expect(isAvailable(slotIso('2026-12-14', '13:00'), { now })).toBe(true);
        expect(callBookingOpen(before)).toBe(true);
        expect(callBookingOpen(new Date('2026-12-19T00:00:00Z'))).toBe(false);
    });
});

describe('validateCallBooking', () => {
    const ok = { slot_start: slotIso('2026-12-17', '13:30'), name: 'Sam Lee', email: 'Sam@Example.com ', mobile: '+61 412 345 678', consent_call: true };
    it('accepts the minimum and cleans it', () => {
        const { errors, clean } = validateCallBooking(ok);
        expect(errors).toEqual({});
        expect(clean).toMatchObject({ email: 'sam@example.com', mobile: '0412345678', slot_day: '2026-12-17', player_age_band: null, question: null });
    });
    it('needs a real slot, name, email, mobile and consent', () => {
        const { errors } = validateCallBooking({ slot_start: '2026-12-17T05:00:00.000Z' });
        expect(Object.keys(errors).sort()).toEqual(['consent_call', 'email', 'mobile', 'name', 'slot_start']);
    });
    it('drops unknown age bands', () => {
        expect(validateCallBooking({ ...ok, player_age_band: '30+' }).clean.player_age_band).toBeNull();
        expect(validateCallBooking({ ...ok, player_age_band: '15-17' }).clean.player_age_band).toBe('15-17');
    });
    it('the customer calendar file says Andy calls them', () => {
        const ics = buildCallIcs({ uid: 'x', slot_start: ok.slot_start, mobile: '0412 345 678', now: before });
        expect(ics).toContain('DTSTART:20261217T023000Z');
        expect(ics).toContain('DTEND:20261217T024500Z');
        expect(ics).toContain('will call you on 0412 345 678');
    });
});
