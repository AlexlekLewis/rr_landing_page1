import { describe, it, expect } from 'vitest';
import { ALL_SLOTS, CALL_DAYS, availableDays, isAvailable, validateCallBooking, slotIso, fmtCallLong, callBookingOpen, buildCallIcs } from './hpcCallBooking.js';

const before = new Date('2026-12-10T00:00:00Z');

describe('call slots (Andy, 18 Dec 2026)', () => {
    it('Fri afternoon and Mon–Wed next week, 8:30am–5pm, never a weekend', () => {
        expect(CALL_DAYS.slice(0, 4)).toEqual(['2026-12-18', '2026-12-21', '2026-12-22', '2026-12-23']);
        expect(CALL_DAYS.slice(4)).toEqual(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08',
            '2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15']);
        for (const s of ALL_SLOTS) {
            const melb = new Date(new Date(s.iso).getTime() + 11 * 3600000);
            expect([0, 6]).not.toContain(melb.getUTCDay());
            const mins = melb.getUTCHours() * 60 + melb.getUTCMinutes();
            expect(mins).toBeGreaterThanOrEqual(8 * 60 + 30);
            expect(mins + 15).toBeLessThanOrEqual(17 * 60);
        }
    });
    it('slots in a day never touch: at least 15 minutes between calls', () => {
        for (const d of CALL_DAYS) {
            const t = ALL_SLOTS.filter((s) => s.day === d).map((s) => new Date(s.iso).getTime()).sort();
            for (let i = 1; i < t.length; i++) expect(t[i] - t[i - 1]).toBeGreaterThanOrEqual(30 * 60000);
        }
    });
    it('never offers a time during Andy\'s meetings', () => {
        const busy = [['2027-01-04', '14:30', '15:30'], ['2027-01-05', '10:00', '11:00'], ['2027-01-05', '11:00', '12:00'], ['2027-01-08', '09:00', '09:30'], ['2027-01-05', '16:00', '21:00'], ['2027-01-05', '14:00', '15:00'],
            ['2027-01-07', '10:00', '10:30'], ['2027-01-07', '13:00', '14:00'], ['2027-01-07', '16:00', '21:00'], ['2027-01-11', '14:30', '15:30'],
            ['2027-01-12', '16:00', '21:00'], ['2027-01-14', '16:00', '21:00'], ['2026-12-21', '09:45', '11:00'], ['2026-12-21', '12:30', '15:30'], ['2026-12-22', '08:30', '09:30'], ['2026-12-23', '11:00', '12:00'], ['2026-12-23', '07:00', '10:00'], ['2026-12-23', '14:30', '15:30'], ['2026-12-22', '10:30', '11:30'], ['2026-12-22', '14:00', '15:00']];
        for (const [d, a, b] of busy) {
            const from = new Date(slotIso(d, a)).getTime(); const to = new Date(slotIso(d, b)).getTime();
            for (const s of ALL_SLOTS) {
                const t = new Date(s.iso).getTime();
                expect(t + 15 * 60000 <= from || t >= to).toBe(true);
            }
        }
    });
    it('closes a day once 3 are booked, counting any call that day', () => {
        const d = '2026-12-23';
        expect(availableDays({ now: before }).find((x) => x.day === d)!.slots).toHaveLength(3);
        const booked = [slotIso(d, '09:00'), slotIso(d, '13:00')];
        expect(availableDays({ taken: booked, now: before }).find((x) => x.day === d)!.slots.map((s) => s.time))
            .toEqual(['2:00pm', '4:00pm']);
        const three = [...booked, slotIso(d, '15:00')];
        expect(availableDays({ taken: three, now: before }).find((x) => x.day === d)!.slots).toEqual([]);
        expect(availableDays({ taken: three, now: before }).find((x) => x.day === '2026-12-22')!.slots).toHaveLength(4);
        // Friday: an 11:00 call booked direct (outside the afternoon list) still counts
        const fri = [slotIso('2026-12-18', '11:00'), slotIso('2026-12-18', '14:00'), slotIso('2026-12-18', '15:30')];
        expect(availableDays({ taken: fri, now: before }).find((x) => x.day === '2026-12-18')!.slots).toEqual([]);
    });
    it('a blocked slot hides that time but does not count towards the 3', () => {
        const d = '2026-12-21';
        const taken = [slotIso(d, '09:30'), slotIso(d, '11:45')];
        const days = availableDays({ taken, booked: [slotIso(d, '09:30')], now: before });
        expect(days.find((x) => x.day === d)!.slots.map((s) => s.time)).toEqual(['4:00pm', '4:45pm']);
    });
    it('closes a time 2 hours before it starts, and the links hide after the last day', () => {
        const now = new Date('2026-12-18T00:40:00Z'); // 11:40am Fri
        expect(isAvailable(slotIso('2026-12-18', '14:00'), { now })).toBe(true);
        expect(isAvailable(slotIso('2026-12-18', '14:00'), { now: new Date('2026-12-18T01:30:00Z') })).toBe(false);
        expect(callBookingOpen(before)).toBe(true);
        expect(callBookingOpen(new Date('2026-12-24T00:00:00Z'))).toBe(true); // January is open
        expect(callBookingOpen(new Date('2027-01-16T00:00:00Z'))).toBe(false);
    });
    it('past days drop off the picker', () => {
        const days = availableDays({ now: new Date('2026-12-20T00:00:00Z') }).map((d) => d.day);
        expect(days[0]).toBe('2026-12-21');
        expect(days).toContain('2027-01-04');
        expect(days).toContain('2027-01-15'); // every released day, not just the next 5
    });
});

describe('validateCallBooking', () => {
    const ok = { slot_start: slotIso('2026-12-23', '13:00'), name: 'Sam Lee', email: 'Sam@Example.com ', mobile: '+61 412 345 678', consent_call: true };
    it('accepts the minimum and cleans it', () => {
        const { errors, clean } = validateCallBooking(ok);
        expect(errors).toEqual({});
        expect(clean).toMatchObject({ email: 'sam@example.com', mobile: '0412345678', slot_day: '2026-12-23', player_age_band: null, question: null });
    });
    it('needs a real slot, name, email and mobile; the email tick is optional (Andy, 26 Dec 2026)', () => {
        const { errors } = validateCallBooking({ slot_start: '2026-12-23T05:10:00.000Z' });
        expect(Object.keys(errors).sort()).toEqual(['email', 'mobile', 'name', 'slot_start']);
    });
    it('drops unknown age bands', () => {
        expect(validateCallBooking({ ...ok, player_age_band: '30+' }).clean.player_age_band).toBeNull();
        expect(validateCallBooking({ ...ok, player_age_band: '15-17' }).clean.player_age_band).toBe('15-17');
    });
    it('the customer calendar file says Andy calls them', () => {
        const ics = buildCallIcs({ uid: 'x', slot_start: ok.slot_start, mobile: '0412 345 678', now: before });
        expect(ics).toContain('DTSTART:20261223T020000Z');
        expect(ics).toContain('DTEND:20261223T021500Z');
        expect(ics).toContain('will call you on 0412 345 678');
    });
});
