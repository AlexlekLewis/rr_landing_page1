import { describe, it, expect } from 'vitest';
import { dueForFollowup, followupEmail, outcomePage, renderDailyReport, OUTCOMES, outcomeLink } from '../_lib/coachingFollowup.js';

const q = {
    id: '11111111-1111-1111-1111-111111111111', outcome_token: '22222222-2222-2222-2222-222222222222',
    created_at: '2026-12-08T07:28:00Z', coach_emailed_at: '2026-12-08T07:28:00Z', coach_slug: 'kavya-khatri',
    parent_name: 'Satish <b>K</b>', player_name: null, phone: '0400 000 000', email: 'a@b.com', suburb: 'Point Cook', format_pref: '1-2', status: 'new',
};
const H = 3600000;

describe('dueForFollowup', () => {
    const t = new Date(q.coach_emailed_at).getTime();
    it('waits 36 hours after the coach got it', () => {
        expect(dueForFollowup(q, t + 35 * H)).toBe(false);
        expect(dueForFollowup(q, t + 36 * H)).toBe(true);
    });
    it('only once, never after an answer, never before it reached the coach', () => {
        expect(dueForFollowup({ ...q, followup_sent_at: 'x' }, t + 40 * H)).toBe(false);
        expect(dueForFollowup({ ...q, outcome: 'booked' }, t + 40 * H)).toBe(false);
        expect(dueForFollowup({ ...q, coach_emailed_at: null }, t + 40 * H)).toBe(false);
    });
});

describe('followupEmail', () => {
    const m = followupEmail(q, 'Kavya Khatri', 'https://rramelbourne.com');
    it('has a signed one-tap link for every answer', () => {
        for (const o of Object.keys(OUTCOMES)) expect(m.html).toContain(outcomeLink('https://rramelbourne.com', q, o).replace(/&/g, '&amp;'));
    });
    it('greets the coach, names the family and escapes it', () => {
        expect(m.html).toContain('Hi Kavya');
        expect(m.html).toContain('Satish &lt;b&gt;K&lt;/b&gt;');
        expect(m.html).toContain('Training partner (1-to-2)');
    });
});

describe('outcomePage', () => {
    it('confirms the answer and offers the others', () => {
        const p = outcomePage(q, 'booked', 'https://rramelbourne.com');
        expect(p).toContain('Booked in');
        expect(p).toContain('o=no_answer');
        expect(p).toContain('<form method="post"');
    });
});

describe('renderDailyReport', () => {
    it('shows all five tables and who it was sent to', () => {
        const r = renderDailyReport({
            now: '2026-12-15T20:30:00Z', enquiries: [q], bookings: [], answers: [{ ...q, outcome: 'booked', outcome_note: 'Sat 10am' }],
            waiting: [{ ...q, coach_slug: 'hamid-qadri' }], applications: [{ full_name: 'Cam R', created_at: q.created_at, notified_at: 'x' }],
            coachNames: { 'kavya-khatri': 'Kavya Khatri', 'hamid-qadri': 'Hamid Qadri' }, alexTo: 'alex.lewis@rramelbourne.com',
        });
        expect(r.subject).toContain('1 enquiry, 0 paid, 1 waiting');
        for (let i = 1; i <= 5; i += 1) expect(r.html).toContain(`<b>${i}. `);
        expect(r.html).toContain('Kavya Khatri');
        expect(r.html).toContain('Sat 10am');
        expect(r.html).toContain('Hamid Qadri');
        expect(r.html).toContain('None in the last 24 hours.');
    });
});
