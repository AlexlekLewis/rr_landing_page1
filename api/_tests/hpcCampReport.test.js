// HPC Camp daily report: Melbourne days, the funnel counts, and the email.
import { describe, it, expect } from 'vitest';
import { reportWindows, funnel, totals, renderReport, infoNightSummary } from '../_lib/hpcCampReport.js';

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
    const reg = (over) => ({ session_id: '2026-12-17', session_start: '2026-12-17T09:00:00+00:00', parent_name: 'Priya Shah', email: 'priya@x.com', mobile: '0412345678', player_age_band: '15-17', academy_member: 'not-sure', question: 'Food?', utm_source: 'facebook', created_at: at(3), cancelled_at: null, ...over });
    const registrations = [
        reg(),
        reg({ email: 'old@x.com', parent_name: 'Old', created_at: at(-30) }),
        reg({ session_id: '2026-12-29', session_start: '2026-12-29T09:00:00Z', email: 'z@x.com', parent_name: 'Zed', utm_source: null, question: null }),
        reg({ email: 'gone@x.com', cancelled_at: at(4) }),
    ];
    it('counts per night and lists who is new since the last report', () => {
        const s = infoNightSummary(registrations, at(-1));
        expect(s.perSession.map((p) => p.count)).toEqual([2, 1, 0, 0]);
        expect(s.total).toBe(3);
        expect(s.newRows.map((r) => r.parent_name)).toEqual(['Priya Shah', 'Zed']);
    });
    it('adds the section to the email, leaving the rest as it was', () => {
        const without = renderReport({ events, bookings, now: NOW });
        const withInfo = renderReport({ events, bookings, now: NOW, infoNights: { registrations, since: at(-1) } });
        expect(without.html).not.toContain('Info night sign-ups');
        expect(withInfo.subject).toBe(without.subject);
        expect(withInfo.html).toContain('Info night sign-ups');
        expect(withInfo.html).toContain('Thu 17 Dec · 8:00pm');
        expect(withInfo.html).toContain('priya@x.com');
        expect(withInfo.html).toContain('0412345678');
        expect(withInfo.html).toContain('15–17');
        expect(withInfo.html).toContain('member: Not sure');
        expect(withInfo.html).toContain('“Food?”');
        expect(withInfo.html).toContain('source: facebook');
        expect(withInfo.html).not.toContain('old@x.com');
        expect(withInfo.html).not.toContain('gone@x.com');
        // Everything up to and including the sources section is unchanged.
        const head = without.html.split('<p style="font-size:12px;color:#888;margin-top:28px">')[0].trimEnd();
        expect(withInfo.html.startsWith(head)).toBe(true);
    });
    it('defaults "new" to yesterday when no report has been sent yet', () => {
        const r = renderReport({ events, bookings, now: NOW, infoNights: { registrations } });
        expect(r.infoNights.newRows.map((x) => x.parent_name)).toEqual(['Priya Shah', 'Zed']);
    });
});
