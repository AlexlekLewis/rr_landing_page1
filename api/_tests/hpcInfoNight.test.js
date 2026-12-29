// HPC Camp info nights: emails, the sign-up API and the cron's send loop.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    buildConfirmationEmail, buildReminderEmail, buildFollowupEmail, buildEmailFor, runInfoNightCron,
    markAttendance, zoomLinkFor, nextSessionUrl,
} from '../_lib/hpcInfoNight.js';
import handler, { attributionColumns, saveRegistration } from '../hpc-info-night-register.js';
import { sessionById } from '../../src/lib/hpcInfoNight.js';

const S17 = sessionById('2026-12-16');
const REG = { id: 'reg-1', parent_name: 'Priya Shah', email: 'priya@example.com', session_id: '2026-12-16', session_start: S17.startIso };
const ENV = { HPC_INFO_NIGHT_ZOOM_LINKS: '{"2026-12-16":"https://us06web.zoom.us/j/111"}', HPC_INFO_NIGHT_RECORDINGS: '{"2026-12-16":"https://zoom.us/rec/abc"}', RESEND_API_KEY: 're_x' };

// A tiny in-memory stand-in for the Supabase query builder (only what the code uses).
function fakeSb(rows = []) {
    const db = { rows: rows.map((r) => ({ ...r })) };
    const q = (op, payload) => {
        const filters = [];
        let wantSingle = false;
        const api = {
            select: () => api, order: () => api, limit: () => api,
            eq: (k, v) => { filters.push((r) => r[k] === v); return api; },
            is: (k, v) => { filters.push((r) => (r[k] ?? null) === v); return api; },
            gte: (k, v) => { filters.push((r) => r[k] >= v); return api; },
            in: (k, vs) => { filters.push((r) => vs.includes(r[k])); return api; },
            single: () => { wantSingle = true; return api; },
            then: (resolve) => {
                let result;
                if (op === 'insert') {
                    if (db.rows.some((r) => r.email === payload.email && r.session_id === payload.session_id)) result = { data: null, error: { code: '23505', message: 'duplicate' } };
                    else { const row = { id: `reg-${db.rows.length + 1}`, created_at: new Date().toISOString(), ...payload }; db.rows.push(row); result = { data: row, error: null }; }
                } else {
                    const hit = db.rows.filter((r) => filters.every((f) => f(r)));
                    if (op === 'update') hit.forEach((r) => Object.assign(r, payload));
                    result = { data: wantSingle ? hit[0] || null : hit.map((r) => ({ ...r })), error: null };
                }
                return Promise.resolve(result).then(resolve);
            },
        };
        return api;
    };
    return { db, from: () => ({ select: () => q('select'), insert: (p) => q('insert', p), update: (p) => q('update', p) }) };
}

describe('emails', () => {
    it('confirmation: subject, Zoom button, .ics attachment, plain text', () => {
        const e = buildConfirmationEmail({ reg: REG, session: S17, joinUrl: 'https://us06web.zoom.us/j/111', now: new Date('2026-12-02T00:00:00Z') });
        expect(e.subject).toBe("You're in: HPC Camp Info Night, Wed 16 Dec, 8:15pm");
        expect(e.html).toContain('href="https://us06web.zoom.us/j/111"');
        expect(e.html).toContain('Wednesday 16 December 2026, 8:15pm Melbourne time');
        expect(e.html).toContain('https://rramelbourne.com/tours');
        expect(e.text).toContain('Join on Zoom: https://us06web.zoom.us/j/111');
        const ics = Buffer.from(e.attachments[0].content, 'base64').toString('utf8');
        expect(e.attachments[0].filename).toBe('hpc-info-night.ics');
        expect(ics).toContain('DTSTART:20261216T091500Z');
        expect(ics).toContain('UID:reg-1@rramelbourne.com');
        expect(ics).toContain('TRIGGER:-PT1H');
    });
    it('confirmation without a Zoom link promises it later and warns', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const e = buildEmailFor('confirmation', REG, { env: {} });
        expect(e.html).toContain('We’ll email you the Zoom link before the session.');
        expect(warn).toHaveBeenCalled();
        warn.mockRestore();
    });
    it('reminders', () => {
        const r24 = buildReminderEmail({ kind: 'reminder_24h', reg: REG, session: S17, joinUrl: 'https://z/1' });
        expect(r24.subject).toBe('Tomorrow night, 8:15pm: HPC Camp Info Night');
        expect(r24.text).toContain('Bring your questions.');
        const r1 = buildReminderEmail({ kind: 'reminder_1h', reg: REG, session: S17, joinUrl: 'https://z/1' });
        expect(r1.subject).toBe('We start at 8:15pm: HPC Camp Info Night');
        expect(r1.text).toContain('https://z/1');
    });
    it('follow-up for someone who came: booking link and the Early Bird while it lasts', () => {
        const before = buildFollowupEmail({ reg: { ...REG, attended: true }, session: S17, now: new Date('2026-12-16T12:00:00Z') });
        expect(before.subject).toBe('Thanks for coming: HPC Camp Info Night');
        expect(before.html).toContain('utm_source=infonight&amp;utm_medium=email&amp;utm_campaign=hpc-camp-2027&amp;utm_content=followup');
        expect(before.text).toContain('Early Bird prices end');
        const after = buildFollowupEmail({ reg: { ...REG, attended: true }, session: sessionById('2027-01-13'), now: new Date('2027-01-13T12:00:00Z') });
        expect(after.text).not.toContain('Early Bird');
    });
    it('follow-up for someone who missed it: recording, next night, booking link', () => {
        const e = buildFollowupEmail({ reg: { ...REG, attended: false }, session: S17, recordingUrl: 'https://zoom.us/rec/abc', now: new Date('2026-12-16T12:00:00Z') });
        expect(e.subject).toBe('Sorry we missed you: HPC Camp Info Night');
        expect(e.text).toContain('https://zoom.us/rec/abc');
        expect(e.text).toContain(nextSessionUrl(sessionById('2026-12-29')));
        expect(e.text).toContain('utm_content=followup');
        const none = buildFollowupEmail({ reg: { ...REG, attended: false }, session: S17, now: new Date('2026-12-16T12:00:00Z') });
        expect(none.html).not.toContain('Watch the recording');
    });
    it('follow-up when attendance was not recorded never says they missed it', () => {
        const e = buildFollowupEmail({ reg: { ...REG, attended: null }, session: S17, now: new Date('2026-12-16T12:00:00Z') });
        expect(e.subject).toBe('Thank you: HPC Camp Info Night');
        for (const body of [e.html, e.text]) {
            expect(body).not.toMatch(/sorry we missed you/i);
            expect(body).toContain('Thanks for joining us');
        }
        expect(e.text).toContain(nextSessionUrl(sessionById('2026-12-29')));
    });
    it('reads Zoom links from the env only', () => {
        expect(zoomLinkFor('2026-12-16', ENV)).toBe('https://us06web.zoom.us/j/111');
        expect(zoomLinkFor('2026-12-29', ENV)).toBeNull();
    });
});

describe('sign-up API', () => {
    const body = {
        session_id: '2026-12-16', parent_name: 'Priya Shah', attendee_role: 'parent', email: 'Priya@Example.com', mobile: '0412 345 678',
        player_age_band: '15-17', academy_member: 'no', consent_emails: true,
        attribution: { utm_source: 'facebook', fbc: 'fb.1.1.abc', fbp: 'fb.1.2.3', fbclid: 'abc', landing_page: 'ignored' },
    };
    const res = () => { const r = { code: 0, body: null }; r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; return r; };
    beforeEach(() => { vi.useFakeTimers({ now: new Date('2026-12-02T00:00:00Z'), toFake: ['Date'] }); });
    afterEach(() => { vi.useRealTimers(); });

    it('keeps only known attribution keys, plus ip and user agent', () => {
        const cols = attributionColumns({ headers: { 'x-forwarded-for': '1.2.3.4, 9.9.9.9', 'user-agent': 'UA' } }, body);
        expect(cols).toMatchObject({ utm_source: 'facebook', fbc: 'fb.1.1.abc', fbclid: 'abc', utm_medium: null, client_ip: '1.2.3.4', user_agent: 'UA' });
        expect(cols).not.toHaveProperty('landing_page');
    });
    it('a repeat sign-up for the same night updates the row instead of erroring', async () => {
        const sb = fakeSb();
        const a = await saveRegistration(sb, { email: 'p@x.com', session_id: '2026-12-16', parent_name: 'A' });
        const b = await saveRegistration(sb, { email: 'p@x.com', session_id: '2026-12-16', parent_name: 'B' });
        expect(b).toMatchObject({ repeat: true, reg: { id: a.reg.id, parent_name: 'B', confirmation_sent_at: null } });
        expect(sb.db.rows).toHaveLength(1);
    });
    it('rejects a filled honeypot, bad fields and closed nights', async () => {
        const r1 = res(); await handler({ method: 'POST', body: { ...body, website: 'spam' }, headers: {} }, r1);
        expect(r1.code).toBe(400);
        const r2 = res(); await handler({ method: 'POST', body: { ...body, email: 'nope' }, headers: {} }, r2);
        expect(r2.code).toBe(400);
        expect(r2.body.errors.email).toBeTruthy();
        vi.setSystemTime(new Date('2026-12-16T08:00:00Z'));
        const r3 = res(); await handler({ method: 'POST', body, headers: {} }, r3);
        expect(r3.body.errors.session_id).toMatch(/closed/);
    });
});

describe('cron send loop', () => {
    const START = new Date(S17.startIso).getTime();
    const base = { ...REG, created_at: '2026-12-02T00:00:00Z', confirmation_sent_at: '2026-12-02T00:00:01Z', cancelled_at: null };

    it('sends each due email once, stamps it, and skips cancelled rows', async () => {
        const sb = fakeSb([base, { ...base, id: 'reg-2', email: 'x@y.com', cancelled_at: '2026-12-03T00:00:00Z' }]);
        const send = vi.fn().mockResolvedValue({});
        const now = new Date(START - 5 * 3600000);
        const out = await runInfoNightCron(sb, { now, env: ENV, send, pauseMs: 0 });
        expect(out.sent).toEqual({ reminder_24h: 1 });
        expect(send).toHaveBeenCalledTimes(1);
        expect(send.mock.calls[0][0].subject).toBe('Tomorrow night, 8:15pm: HPC Camp Info Night');
        expect(sb.db.rows[0].reminder_24h_sent_at).toBe(now.toISOString());
        const again = await runInfoNightCron(sb, { now, env: ENV, send, pauseMs: 0 });
        expect(again.sent).toEqual({});
        expect(send).toHaveBeenCalledTimes(1);
    });
    it('un-stamps a failed send so the next run retries', async () => {
        const sb = fakeSb([base]);
        const err = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const send = vi.fn().mockRejectedValue(new Error('Resend 500'));
        const out = await runInfoNightCron(sb, { now: new Date(START - 3600000), env: ENV, send, pauseMs: 0 });
        expect(out.failed).toBe(1);
        expect(sb.db.rows[0].reminder_1h_sent_at).toBeNull();
        err.mockRestore();
    });
    it('markAttendance flags the listed emails for one session', async () => {
        const sb = fakeSb([base, { ...base, id: 'reg-2', email: 'other@x.com' }]);
        expect(await markAttendance('2026-12-16', [' PRIYA@example.com '], { sb })).toEqual({ updated: 1 });
        expect(sb.db.rows.map((r) => r.attended ?? null)).toEqual([true, null]);
        await expect(markAttendance('nope', ['a@b.c'], { sb })).rejects.toThrow();
    });
});
