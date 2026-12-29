// HPC Camp 2027 info nights: sessions, Melbourne labels, validation, .ics and
// the reminder timing the cron runs on.
import { describe, it, expect } from 'vitest';
import { validateDetails,
    SESSIONS, openSessions, isOpen, fmtSessionLabel, fmtSessionLong, validateRegistration, normMobile,
    buildIcs, dueEmail, nextOpenSession, isEarlyBird, parseLinks, sessionById,
} from './hpcInfoNight.js';

const H = 3600000;
const at = (iso: string, deltaMs = 0) => new Date(new Date(iso).getTime() + deltaMs);
const DEC17 = '2026-12-16T09:15:00Z'; // first night: Wed 16 Dec, 8:15pm Melbourne

describe('sessions', () => {
    it('are all 8:15pm Melbourne and 45 minutes', () => {
        for (const s of SESSIONS) {
            expect(fmtSessionLabel(s)).toMatch(/· 8:15pm$/);
            expect(s.durationMin).toBe(45);
        }
    });
    it('labels the night in Melbourne time, weekday from the date', () => {
        expect(fmtSessionLabel(sessionById('2026-12-16'))).toBe('Wed 16 Dec · 8:15pm');
        expect(fmtSessionLabel(DEC17, ', ')).toBe('Wed 16 Dec, 8:15pm');
        expect(fmtSessionLabel(sessionById('2027-02-03'))).toBe('Wed 3 Feb · 8:15pm');
        expect(fmtSessionLong(DEC17)).toBe('Wednesday 16 December 2026, 8:15pm Melbourne time');
    });
    it('marks 29 Dec as the last chance before Early Bird ends', () => {
        expect(sessionById('2026-12-29')?.label).toBe('Last chance before Early Bird prices end');
    });
});

describe('openSessions', () => {
    it('lists every session before the first one closes', () => {
        expect(openSessions(new Date('2026-12-02T00:00:00Z')).map((s) => s.id)).toEqual(['2026-12-16', '2026-12-29', '2027-01-13', '2027-02-03']);
    });
    it('closes each session 2 hours before it starts', () => {
        expect(isOpen('2026-12-16', at(DEC17, -2 * H - 1))).toBe(true);
        expect(isOpen('2026-12-16', at(DEC17, -2 * H))).toBe(false);
        expect(openSessions(at(DEC17, -H))[0].id).toBe('2026-12-29');
    });
    it('is empty after the last session closes', () => {
        expect(openSessions(new Date('2027-02-03T07:15:00Z'))).toEqual([]);
    });
});

describe('validateRegistration', () => {
    const now = new Date('2026-12-02T00:00:00Z');
    const good = {
        session_id: '2026-12-16', parent_name: 'Priya Shah', attendee_role: 'parent', email: ' Priya@Example.com ', mobile: '+61 412 345 678',
        player_age_band: '12-14', academy_member: 'not-sure', consent_emails: true,
    };
    it('accepts a good sign-up and tidies it', () => {
        const { errors, clean } = validateRegistration(good, { now });
        expect(errors).toEqual({});
        expect(clean).toMatchObject({ email: 'priya@example.com', mobile: '0412345678', player_name: null, suburb: null, cricket_level: null, question: null });
    });
    it('explains each missing field in plain English', () => {
        const { errors } = validateRegistration({}, { now });
        expect(Object.keys(errors).sort()).toEqual(['email', 'mobile', 'parent_name', 'session_id']);
        expect(errors.email).toMatch(/Zoom link/);
    });
    it('lets people sign up without ticking the camp-emails box, and records whether they ticked it (Andy, 26 Dec 2026)', () => {
        const { consent_emails, ...noTick } = good;
        const r = validateRegistration(noTick, { now });
        expect(r.errors).toEqual({});
        expect(r.clean.consent_emails).toBe(false);
        expect(validateRegistration(good, { now }).clean.consent_emails).toBe(true);
    });
    it('only asks for the night, name, email and mobile before sign-up (Andy, 8 Dec 2026)', () => {
        const { attendee_role, player_age_band, academy_member, ...short } = good;
        const { errors, clean } = validateRegistration(short, { now });
        expect(errors).toEqual({});
        expect(clean).toMatchObject({ attendee_role: null, player_age_band: null, academy_member: null });
        expect(validateRegistration({ ...good, academy_member: 'maybe' }, { now }).clean.academy_member).toBeNull();
        expect(validateRegistration(good, { now }).clean).toMatchObject({ attendee_role: 'parent', player_age_band: '12-14', academy_member: 'not-sure' });
    });
    it('rejects a closed session and a non-mobile number', () => {
        const { errors } = validateRegistration({ ...good, mobile: '03 9123 4567' }, { now: at(DEC17, -H) });
        expect(errors.session_id).toMatch(/closed/);
        expect(errors.mobile).toMatch(/Australian mobile/);
    });
    it('keeps an optional suburb, trimmed and capped', () => {
        expect(validateRegistration({ ...good, suburb: '  Point Cook ' }, { now }).clean.suburb).toBe('Point Cook');
        expect(validateRegistration({ ...good, suburb: 'x'.repeat(500) }, { now }).clean.suburb).toHaveLength(80);
        expect(validateRegistration({ ...good, suburb: '' }, { now }).errors).toEqual({});
    });
    it('keeps an optional cricket level from the list only', () => {
        expect(validateRegistration({ ...good, cricket_level: 'premier' }, { now }).clean.cricket_level).toBe('premier');
        expect(validateRegistration({ ...good, cricket_level: 'test-cricket' }, { now }).clean.cricket_level).toBeNull();
        expect(validateRegistration({ ...good, cricket_level: '' }, { now }).errors).toEqual({});
    });
    it('caps field lengths', () => {
        const { clean } = validateRegistration({ ...good, question: 'x'.repeat(5000) }, { now });
        expect(clean.question).toHaveLength(1000);
    });
    it('normalises Australian mobiles', () => {
        expect(normMobile('0412 345 678')).toBe('0412345678');
        expect(normMobile('+61 (0)412-345-678')).toBe('0412345678');
        expect(normMobile('0061412345678')).toBe('0412345678');
        expect(normMobile('12345')).toBeNull();
    });
});

describe('buildIcs', () => {
    const ics = buildIcs(sessionById('2026-12-16'), { uid: 'abc', joinUrl: 'https://zoom.us/j/123', now: new Date('2026-12-02T00:00:00Z') });
    it('has the event in UTC with a 1-hour alarm', () => {
        expect(ics).toContain('UID:abc@rramelbourne.com');
        expect(ics).toContain('DTSTART:20261216T091500Z');
        expect(ics).toContain('DTEND:20261216T100000Z');
        expect(ics).toContain('TRIGGER:-PT1H');
        expect(ics.replace(/\r\n /g, '')).toContain('Join on Zoom: https://zoom.us/j/123');
    });
    it('uses CRLF and folds long lines', () => {
        const lines = ics.split('\r\n');
        expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    });
});

describe('dueEmail (cron timing)', () => {
    const row = (over = {}) => ({ session_id: '2026-12-16', session_start: DEC17, created_at: '2026-12-02T00:00:00Z', confirmation_sent_at: '2026-12-02T00:00:01Z', ...over });
    it('sends the 24h reminder between 24h and 2h before', () => {
        expect(dueEmail(row(), at(DEC17, -24 * H - 1))).toBeNull();
        expect(dueEmail(row(), at(DEC17, -24 * H))).toBe('reminder_24h');
        expect(dueEmail(row(), at(DEC17, -3 * H))).toBe('reminder_24h');
        expect(dueEmail(row(), at(DEC17, -2 * H))).toBeNull();
        expect(dueEmail(row({ reminder_24h_sent_at: 'x' }), at(DEC17, -5 * H))).toBeNull();
    });
    it('skips the 24h reminder for anyone who signed up inside 24 hours', () => {
        expect(dueEmail(row({ created_at: at(DEC17, -10 * H).toISOString() }), at(DEC17, -5 * H))).toBeNull();
    });
    it('sends the 1h reminder from 75 minutes before until the start', () => {
        expect(dueEmail(row({ reminder_24h_sent_at: 'x' }), at(DEC17, -76 * 60000))).toBeNull();
        expect(dueEmail(row({ reminder_24h_sent_at: 'x' }), at(DEC17, -75 * 60000))).toBe('reminder_1h');
        expect(dueEmail(row({ reminder_24h_sent_at: 'x' }), at(DEC17, -1))).toBe('reminder_1h');
        expect(dueEmail(row({ reminder_24h_sent_at: 'x' }), at(DEC17, 0))).toBeNull();
    });
    it('sends the follow-up 15 minutes after the end once attendance is marked, else 13 hours after, for 3 days', () => {
        const done = { reminder_24h_sent_at: 'x', reminder_1h_sent_at: 'x' };
        const end = 45 * 60000;
        for (const attended of [true, false]) {
            expect(dueEmail(row({ ...done, attended }), at(DEC17, end + H / 4 - 1))).toBeNull();
            expect(dueEmail(row({ ...done, attended }), at(DEC17, end + H / 4))).toBe('followup');
        }
        expect(dueEmail(row({ ...done, attended: null }), at(DEC17, end + 13 * H - 1))).toBeNull();
        expect(dueEmail(row({ ...done, attended: null }), at(DEC17, end + 13 * H))).toBe('followup');
        expect(dueEmail(row({ ...done, attended: true, followup_sent_at: 'x' }), at(DEC17, end + 14 * H))).toBeNull();
        expect(dueEmail(row(done), at(DEC17, end + 80 * H))).toBeNull();
    });
    it('retries a confirmation that failed, and never emails a cancelled row', () => {
        expect(dueEmail(row({ confirmation_sent_at: null }), new Date('2026-12-02T00:11:00Z'))).toBe('confirmation');
        expect(dueEmail(row({ confirmation_sent_at: null }), new Date('2026-12-02T00:05:00Z'))).toBeNull();
        expect(dueEmail(row({ cancelled_at: 'x' }), at(DEC17, -3 * H))).toBeNull();
        expect(dueEmail(row({ session_id: 'nope' }), at(DEC17, -3 * H))).toBeNull();
    });
});

describe('helpers', () => {
    it('finds the next open session after a given one', () => {
        expect(nextOpenSession('2026-12-16', new Date('2026-12-16T12:00:00Z'))?.id).toBe('2026-12-29');
        expect(nextOpenSession('2027-02-03', new Date('2027-02-03T12:00:00Z'))).toBeNull();
    });
    it('knows when the Early Bird ends (11:59pm 31 Dec, Melbourne)', () => {
        expect(isEarlyBird(new Date('2026-12-31T12:59:00Z'))).toBe(true);
        expect(isEarlyBird(new Date('2026-12-31T13:00:00Z'))).toBe(false);
    });
    it('reads link env vars safely', () => {
        expect(parseLinks('{"2026-12-16":"https://zoom.us/j/1","x":"http://bad","y":3}')).toEqual({ '2026-12-16': 'https://zoom.us/j/1' });
        expect(parseLinks('not json')).toEqual({});
        expect(parseLinks(undefined)).toEqual({});
    });
});

describe('validateDetails (thank-you screen extras)', () => {
    const id = '53bda75c-1234-4abc-8def-0123456789ab';
    it('keeps only the filled optional fields', () => {
        const d = validateDetails({ id, suburb: ' Truganina ', cricket_level: 'premier', question: '' });
        expect(d).toEqual({ ok: true, id, set: { suburb: 'Truganina', cricket_level: 'premier' } });
    });
    it('rejects a bad id, an empty send, and unknown levels', () => {
        expect(validateDetails({ id: 'abc', suburb: 'x' }).ok).toBe(false);
        expect(validateDetails({ id }).ok).toBe(false);
        expect(validateDetails({ id, cricket_level: 'tests' }).ok).toBe(false);
    });
    it('cannot touch other columns', () => {
        const d = validateDetails({ id, suburb: 'x', email: 'a@b.com', parent_name: 'X', session_id: '2027-01-13' });
        expect(Object.keys(d.set)).toEqual(['suburb']);
    });
    it('takes who is coming, the age and member status (moved here 8 Dec 2026)', () => {
        const d = validateDetails({ id, attendee_role: 'player', player_age_band: '18-24', academy_member: 'yes' });
        expect(d.set).toEqual({ attendee_role: 'player', player_age_band: '18-24', academy_member: 'yes' });
        expect(validateDetails({ id, academy_member: 'perhaps' }).ok).toBe(false);
    });
});
