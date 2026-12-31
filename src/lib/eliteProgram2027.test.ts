import { describe, it, expect, vi } from 'vitest';
import { plansFor, planFor, INSTALMENT_DATES, PRICE, DEPOSIT, MEMBER_PRICE, weekendOptionsFor, preferenceLine } from './eliteProgram2027.js';
import { isMemberCode } from '../../api/_lib/eliteMember.js';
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

    it('instalments: exactly $499 deposit, then equal monthly payments, last one 1 June 2027, totals exact', () => {
        for (const now of ['2026-12-05', '2026-12-30', '2027-02-10', '2027-04-10']) {
            const p = planFor('instalments', new Date(`${now}T00:00:00Z`))!;
            expect(p.totalCents).toBe(PRICE * 100);
            expect(sum(p)).toBe(p.totalCents);
            expect(p.schedule[0].cents).toBe(DEPOSIT * 100);
            const later = p.schedule.slice(1);
            expect(new Set(later.slice(1).map((s) => s.cents)).size).toBeLessThanOrEqual(1);
            expect(later[0].cents - later[later.length - 1].cents).toBeGreaterThanOrEqual(0);
            expect(later[0].cents - later[later.length - 1].cents).toBeLessThan(later.length);
            expect(later[later.length - 1].due).toBe(INSTALMENT_DATES[INSTALMENT_DATES.length - 1]);
        }
        expect(planFor('instalments', new Date('2026-12-05T00:00:00Z'))!.schedule).toHaveLength(7); // deposit + Jan..Jun
    });

    it('one price however people pay; on 31 Dec: $499, then 5 x $420 (member) or 5 x $499.20 (Andy, 31 Dec 2026)', () => {
        const now = new Date('2026-12-31T05:00:00Z');
        for (const [member, total, each] of [[true, 259900, 42000], [false, 299500, 49920]] as const) {
            for (const p of plansFor(now, { member })) expect(p.totalCents).toBe(total);
            expect(planFor('instalments', now, { member })!.schedule.map((s) => s.cents)).toEqual([49900, each, each, each, each, each]);
        }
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
        player_first_name: 'Sam', player_last_name: 'Player', player_age: '13', venue: 'mickleham', preferred_session: 'tue', preferred_weekend: 'sat', preferred_weekend_venue: 'ravenhall',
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
        const pick = { ravenhall: ['mon', 'sat', 'ravenhall'], mickleham: ['tue', 'sat', 'ravenhall'], hallam: ['thu', 'sun', 'hallam'] };
        for (const venue of Object.keys(pick)) {
            const [wd, we, wv] = pick[venue];
            expect(validateBooking({ ...ok, venue, preferred_session: wd, preferred_weekend: we, preferred_weekend_venue: wv }).errors).toEqual({});
        }
        expect(validateBooking({ ...ok, venue: 'perth' }).errors.venue).toBeTruthy();
    });

    it('one weeknight + one weekend session (Andy, 9 Dec 2026); Hallam Tue/Thu nights + Sat/Sun afternoons', () => {
        for (const d of ['mon', 'wed']) expect(validateBooking({ ...ok, venue: 'ravenhall', preferred_session: d, preferred_weekend: 'sun', preferred_weekend_venue: 'ravenhall' }).errors).toEqual({});
        for (const d of ['tue', 'thu']) expect(validateBooking({ ...ok, venue: 'hallam', preferred_session: d, preferred_weekend: 'sat', preferred_weekend_venue: 'hallam' }).errors).toEqual({});
        // A weekend day is not a weeknight, and a weeknight is not a weekend session.
        expect(validateBooking({ ...ok, venue: 'ravenhall', preferred_session: 'sat' }).errors.preferred_session).toBeTruthy();
        expect(validateBooking({ ...ok, venue: 'hallam', preferred_session: 'tue', preferred_weekend: 'thu', preferred_weekend_venue: 'hallam' }).errors.preferred_weekend).toBeTruthy();
        // Both are required.
        expect(Object.keys(validateBooking({ ...ok, preferred_session: '', preferred_weekend: '' }).errors).sort()).toEqual(['preferred_session', 'preferred_weekend']);
        // Mickleham has no weekend sessions: its weekend is at Ravenhall or Hallam, never "Mickleham Saturday".
        expect(weekendOptionsFor('mickleham').map((o) => `${o.venue}:${o.slug}`)).toEqual(['ravenhall:sat', 'ravenhall:sun', 'hallam:sat', 'hallam:sun']);
        expect(validateBooking({ ...ok, venue: 'mickleham', preferred_session: 'tue', preferred_weekend: 'sat', preferred_weekend_venue: 'mickleham' }).errors.preferred_weekend).toBeTruthy();
        expect(preferenceLine({ venue: 'hallam', preferred_session: 'tue', preferred_weekend: 'sat', preferred_weekend_venue: 'hallam' }))
            .toBe('Tuesday night, 5:30–9:30pm (Hallam) + Saturday afternoon, 2–6pm (Hallam)');
    });

    it('member early bird: $2,599 with a valid members\' code until 31 Dec, then $2,995 (Andy, 9 Dec 2026)', () => {
        const dec = new Date('2026-12-10T00:00:00Z');
        const jan = new Date('2027-01-02T00:00:00Z');
        expect(planFor('full', dec, { member: true }).totalCents).toBe(MEMBER_PRICE * 100);
        expect(planFor('full', dec, { member: true }).memberRate).toBe(true);
        expect(planFor('instalments', dec, { member: true }).totalCents).toBe(MEMBER_PRICE * 100);
        expect(planFor('full', dec).totalCents).toBe(PRICE * 100);
        expect(planFor('full', jan, { member: true }).totalCents).toBe(PRICE * 100);
        expect(planFor('full', jan, { member: true }).memberRate).toBe(false);
        expect(isMemberCode('royals-k7p4q')).toBe(true);
        expect(isMemberCode('ROYALS-K7P4Q ')).toBe(true);
        expect(isMemberCode('guess')).toBe(false);
        expect(isMemberCode('')).toBe(false);
    });

    it('the members\' code is checked by the server: no code, no member rate, and a member must name their program', () => {
        vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-10T00:00:00Z'));
        try {
            expect(validateBooking({ ...ok, member_code: 'wrong', member_program: 'x' }).clean.member_rate).toBe(false);
            expect(validateBooking({ ...ok, member_code: 'wrong', member_program: 'x' }).clean.member_program).toBeNull();
            const m = validateBooking({ ...ok, member_code: 'royals-k7p4q' });
            expect(m.clean.member_rate).toBe(true);
            expect(m.errors.member_program).toBeTruthy();
            expect(validateBooking({ ...ok, member_code: 'royals-k7p4q', member_program: 'Elite Program 2026' }).errors).toEqual({});
        } finally { vi.useRealTimers(); }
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
        expect(s.line_items.map((l) => l.price_data.unit_amount)).toEqual([49900, 2995, 41600]);
        expect(s.subscription_data.trial_end).toBe(Math.floor(new Date('2027-01-01T09:00:00+11:00').getTime() / 1000));
        expect(s.subscription_data.metadata.last_due).toBe('2027-06-01T09:00:00+10:00');
        expect(s.subscription_data.metadata.first_extra_cents).toBe('0'); // $499 + 6 x $416, divides evenly
        expect(s.success_url).toContain('/elite-royals/confirmed?session_id={CHECKOUT_SESSION_ID}&b=b1');
    });

    it('the sheet row lines up with its headers', () => {
        expect(eliteRow({ plan: 'full', schedule: [{ cents: 299500 }], shirt_has: true })).toHaveLength(ELITE_HEADERS.length);
    });
});
