// HPC Camp daily report: Melbourne days, the funnel counts, and the email.
import { describe, it, expect } from 'vitest';
import { reportWindows, funnel, totals, renderReport } from '../_lib/hpcCampReport.js';

// 7am Melbourne, Thursday 10 December 2026 (UTC+11) = 20:00 UTC on the 9th.
const NOW = new Date('2026-12-09T20:00:00Z');

describe('report windows', () => {
    it('reports on yesterday, midnight to midnight, Melbourne time', () => {
        const w = reportWindows(NOW);
        expect(w.day.from.toISOString()).toBe('2026-12-08T13:00:00.000Z');
        expect(w.day.to.toISOString()).toBe('2026-12-09T13:00:00.000Z');
        expect(w.day.label).toBe('Wednesday 9 December');
        expect(w.week.from.toISOString()).toBe('2026-12-02T13:00:00.000Z');
    });
    it('handles winter time (UTC+10) too', () => {
        const w = reportWindows(new Date('2027-06-09T21:00:00Z'));
        expect(w.day.from.toISOString()).toBe('2027-06-08T14:00:00.000Z');
    });
});

const at = (h) => new Date(Date.UTC(2026, 11, 8, 13 + h)).toISOString(); // h hours into 9 Dec, Melbourne
const ev = (s, type, h, data = {}) => ({ session_id: s, event_type: type, created_at: at(h), event_data: data, referrer: null });
const events = [
    ev('a', 'page_view', 1), ev('a', 'page_view', 2), ev('b', 'page_view', 3), ev('c', 'page_view', 4),
    ev('a', 'section_visible', 1, { section: 'register' }), ev('b', 'section_visible', 3, { section: 'register' }),
    ev('a', 'form_start', 1), ev('b', 'form_start', 3), ev('a', 'form_submit', 2),
    ev('z', 'page_view', -30), // the day before: 7-day count only
];
const bookings = [
    { player_name: 'A', parent_name: 'P', email: 'a@x', phone: '1', plan: 'full', is_member: true, status: 'paid', created_at: at(2), paid_at: at(2), amount_paid_cents: 667385, due_today_cents: 667385, tour_total_cents: 648900, kit_cents: 18485 },
    { player_name: 'B', parent_name: 'Q', email: 'b@x', phone: '2', plan: 'half', is_member: false, status: 'sent_to_stripe', created_at: at(3), due_today_cents: 375000, tour_total_cents: 749900, kit_cents: 0 },
];

describe('funnel', () => {
    it('counts each visitor once and follows them down the page', () => {
        const f = funnel(events, bookings, reportWindows(NOW).day);
        expect(f).toMatchObject({ visitors: 3, sawForm: 2, started: 2, pressedPay: 2, paid: 1 });
        expect(f.notFinished.map((b) => b.player_name)).toEqual(['B']);
        expect(funnel(events, bookings, reportWindows(NOW).week).visitors).toBe(4);
    });
    it('totals only paid bookings', () => {
        expect(totals(bookings)).toMatchObject({ bookings: 1, members: 1, collectedCents: 667385, contractedCents: 667385 });
    });
    it('renders the email with the follow-up list', () => {
        const r = renderReport({ events, bookings, now: NOW });
        expect(r.subject).toBe('HPC Camp: 3 visitors, 1 booking yesterday (1 booked in total)');
        expect(r.html).toContain('Went to pay but didn’t finish');
        expect(r.html).toContain('b@x');
    });
});

describe('info night sign-ups', () => {
    it('counts per session, and says when the page is not live yet', async () => {
        const { infoNightSummary } = await import('../_lib/hpcCampReport.js');
        const rows = [
            { created_at: at(2), session_date: '2026-12-17' },
            { created_at: at(-40), session_starts_at: '2026-12-29T20:00:00+11:00' },
            { created_at: at(3), session_date: '2026-12-17', notes: 'TEST' },
        ];
        const s = infoNightSummary(rows, reportWindows(NOW));
        expect(s).toMatchObject({ total: 2, yesterday: 1, week: 2 });
        expect(s.bySession.slice(0, 2)).toEqual([['Thu 17 Dec · 8:00pm', 1], ['Tue 29 Dec · 8:00pm', 1]]);
        expect(renderReport({ events, bookings, infoNights: null, now: NOW }).html).toContain('sign-up page isn’t live yet');
    });
});
