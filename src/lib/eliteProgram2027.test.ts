import { describe, it, expect } from 'vitest';
import { plansFor, planFor, INSTALMENT_DATES, PRICE, DEPOSIT, INSTALMENT_EXTRA } from './eliteProgram2027.js';
import { validateBooking } from '../../api/elite-program-book.js';
import { buildStripeSession } from '../../api/_lib/eliteProgram.js';
import { eliteRow, ELITE_HEADERS } from '../../api/sync-program-signups.js';

const sum = (p: { schedule: { cents: number }[] }) => p.schedule.reduce((a, s) => a + s.cents, 0);

describe('Elite Program 2027 plans (Andy, 4 Dec 2026)', () => {
    it('pay in full is $2,995 with the free kit', () => {
        const full = planFor('full', new Date('2026-12-05T00:00:00Z'))!;
        expect(full.totalCents).toBe(PRICE * 100);
        expect(full.schedule).toEqual([{ due: null, cents: 299500 }]);
        expect(full.freeKit).toBe(true);
    });

    it('instalments: $1,000 deposit, then equal monthly payments, last one 1 June 2027, totals exact', () => {
        for (const now of ['2026-12-05', '2026-12-30', '2027-02-10', '2027-04-10']) {
            const p = planFor('instalments', new Date(`${now}T00:00:00Z`))!;
            expect(p.totalCents).toBe((PRICE + INSTALMENT_EXTRA) * 100);
            expect(sum(p)).toBe(p.totalCents);
            expect(p.schedule[0].cents).toBeGreaterThanOrEqual(DEPOSIT * 100);
            expect(p.schedule[0].cents).toBeLessThan(DEPOSIT * 100 + p.schedule.length);
            const later = p.schedule.slice(1);
            expect(new Set(later.map((s) => s.cents)).size).toBe(1);
            expect(later[later.length - 1].due).toBe(INSTALMENT_DATES[INSTALMENT_DATES.length - 1]);
        }
        expect(planFor('instalments', new Date('2026-12-05T00:00:00Z'))!.schedule).toHaveLength(7); // deposit + Jan..Jun
    });

    it('skips an instalment date under three days away; bookings close after 12 April 2027', () => {
        const p = planFor('instalments', new Date('2026-12-30T00:00:00Z'))!;
        expect(p.schedule[1].due).toBe(INSTALMENT_DATES[1]); // 1 Jan is too close, so Feb to Jun
        expect(plansFor(new Date('2027-04-12T00:00:00Z')).map((x) => x.id)).toEqual(['full', 'instalments']);
        expect(plansFor(new Date('2027-04-13T00:00:00Z'))).toEqual([]);
    });
});

describe('Elite Program 2027 server checks', () => {
    const ok = {
        parent_name: 'Pat Parent', email: 'pat@example.com', phone: '0400 000 000',
        player_first_name: 'Sam', player_last_name: 'Player', player_age: '13', venue: 'mickleham', preferred_session: 'tue',
        club: 'Greenvale Kangaroos', club_grade_code: 'SD1', club_grade: 'Sub-District 1st XI', accept_playing_standard: true,
        plan: 'full', shirt: { has: 'yes', size: '' }, free_shirt_size: '28', shorts_size: '12–14',
        consents: { accept_terms: true, accept_player_code: true, accept_parent_code: true, accept_social_media: true },
    };
    it('accepts a complete booking and blocks missing boxes, shirt answer and free-kit sizes', () => {
        expect(validateBooking(ok).errors).toEqual({});
        const e = validateBooking({ ...ok, consents: {}, shirt: { has: '' }, shorts_size: '' }).errors;
        expect(Object.keys(e).sort()).toEqual(['accept_parent_code', 'accept_player_code', 'accept_social_media', 'accept_terms', 'shirt', 'shorts_size'].sort());
    });

    it('participants can choose any of the three venues (Andy, 4 Dec 2026)', () => {
        const day = { ravenhall: 'mon', mickleham: 'tue', hallam: '' };
        for (const venue of ['ravenhall', 'mickleham', 'hallam']) expect(validateBooking({ ...ok, venue, preferred_session: day[venue] }).errors).toEqual({});
        expect(validateBooking({ ...ok, venue: 'perth' }).errors.venue).toBeTruthy();
    });

    it('preferred day: West Mon/Wed nights + Sat/Sun, Mickleham Tue/Thu nights (Andy, 8 Dec 2026)', () => {
        for (const d of ['mon', 'wed', 'sat', 'sun']) expect(validateBooking({ ...ok, venue: 'ravenhall', preferred_session: d }).errors).toEqual({});
        for (const d of ['tue', 'thu']) expect(validateBooking({ ...ok, venue: 'mickleham', preferred_session: d }).errors).toEqual({});
        expect(validateBooking({ ...ok, venue: 'mickleham', preferred_session: 'mon' }).errors.preferred_session).toBeTruthy();
        expect(validateBooking({ ...ok, venue: 'ravenhall', preferred_session: '' }).errors.preferred_session).toBeTruthy();
        // Hallam's days aren't set: no day needed, and any sent is dropped.
        const h = validateBooking({ ...ok, venue: 'hallam', preferred_session: 'mon' });
        expect(h.errors).toEqual({});
        expect(h.clean.preferred_session).toBeNull();
    });

    it('ages 10 to 25; 18+ book for themselves and skip the Parent/Guardian Code; the playing standard is required', () => {
        expect(validateBooking({ ...ok, player_age: '9' }).errors.player_age).toBeTruthy();
        expect(validateBooking({ ...ok, player_age: '26' }).errors.player_age).toBeTruthy();
        const adult = validateBooking({ ...ok, player_age: '19', consents: { ...ok.consents, accept_parent_code: false } });
        expect(adult.errors).toEqual({});
        expect(adult.clean.booked_by).toBe('participant');
        expect(validateBooking(ok).clean.booked_by).toBe('parent');
        expect(Object.keys(validateBooking({ ...ok, accept_playing_standard: false, club: '', club_grade: '' }).errors).sort()).toEqual(['accept_playing_standard', 'club', 'club_grade']);
    });

    it('instalments open a subscription: deposit + shirt today, monthly from 1 Jan, ending after 1 June', () => {
        const plan = planFor('instalments', new Date('2026-12-05T00:00:00Z'))!;
        const s = buildStripeSession({
            booking: { id: 'b1', email: 'pat@example.com', player_first_name: 'Sam', player_last_name: 'Player', venue: 'mickleham' },
            plan, kitLines: [{ name: 'Royals Academy training shirt', size: '28', cents: 2995 }], base: 'https://rramelbourne.com',
        });
        expect(s.mode).toBe('subscription');
        expect(s.line_items.map((l) => l.price_data.unit_amount)).toEqual([100000, 2995, 35750]);
        expect(s.subscription_data.trial_end).toBe(Math.floor(new Date('2027-01-01T09:00:00+11:00').getTime() / 1000));
        expect(s.subscription_data.metadata.last_due).toBe('2027-06-01T09:00:00+10:00');
        expect(s.success_url).toContain('/elite-royals/confirmed?session_id={CHECKOUT_SESSION_ID}&b=b1');
    });

    it('the sheet row lines up with its headers', () => {
        expect(eliteRow({ plan: 'full', schedule: [{ cents: 299500 }], shirt_has: true })).toHaveLength(ELITE_HEADERS.length);
    });
});
