// /api/hpc-question: "Ask us anything" on /tours#questions. Validation, save, both emails, CAPI Lead.
import { describe, it, expect, vi } from 'vitest';
import { handleQuestion } from '../hpc-question.js';
import { buildTeamEmail, buildAckEmail, INFO_NIGHT_URL, BOOKING_URL, TABLE } from '../_lib/hpcQuestion.js';
import { TEAM_EMAILS } from '../../src/lib/hpcQuestion.js';

const ENV = { SUPABASE_SERVICE_ROLE_KEY: 'srk', RESEND_API_KEY: 're_x' };
const ASKER = 'asker@example.com';
const BODY = {
    name: 'Sam Lee', email: ASKER, mobile: '0412 345 678', role: 'player', question: 'Can I bring my own bat?', website: '',
    attribution: { utm_source: 'facebook', utm_medium: 'paid', utm_campaign: 'hpc', fbc: 'fb.1.1.abc' },
};
const DEC = new Date('2026-12-02T00:00:00Z');

function fakeRes() {
    const res = { statusCode: 0, body: null };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { res.body = b; return res; };
    return res;
}

function fakeSb({ fail = false } = {}) {
    const db = { inserts: [], updates: [] };
    return {
        db,
        from: (t) => ({
            insert: async (row) => {
                if (fail) return { error: { message: 'relation does not exist' } };
                db.inserts.push({ t, row });
                return { error: null };
            },
            update: (payload) => ({ eq: async (k, v) => { db.updates.push({ t, payload, k, v }); return { error: null }; } }),
        }),
    };
}

const req = (body = BODY, method = 'POST') => ({ method, body, headers: { 'user-agent': 'UA', 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } });

describe('handleQuestion', () => {
    it('saves, emails the team (reply-to the asker), acknowledges, and sends the Lead', async () => {
        const sb = fakeSb();
        const send = vi.fn(async () => ({}));
        const lead = vi.fn(async () => ({ ok: true }));
        const res = fakeRes();
        await handleQuestion(req(), res, { env: ENV, sb, send, lead, now: DEC });

        expect(res.statusCode).toBe(200);
        expect(res.body.ok).toBe(true);
        const id = res.body.id;
        expect(id).toMatch(/^[0-9a-f-]{36}$/);

        expect(sb.db.inserts).toHaveLength(1);
        const row = sb.db.inserts[0].row;
        expect(sb.db.inserts[0].t).toBe(TABLE);
        expect(row).toMatchObject({ id, name: 'Sam Lee', email: ASKER, mobile: '0412345678', asker_role: 'player', question: 'Can I bring my own bat?', utm_source: 'facebook', fbc: 'fb.1.1.abc', client_ip: '1.2.3.4', user_agent: 'UA' });

        expect(send).toHaveBeenCalledTimes(2);
        const [team] = send.mock.calls[0];
        expect(team.to).toEqual(TEAM_EMAILS);
        expect(TEAM_EMAILS).toHaveLength(2);
        expect(team.replyTo).toBe(ASKER);
        expect(team.subject).toContain('Sam Lee');
        const [ack] = send.mock.calls[1];
        expect(ack.to).toBe(ASKER);
        expect(ack.replyTo).toBeUndefined();
        expect(ack.text).toContain('within one business day');

        expect(sb.db.updates[0].payload).toHaveProperty('team_notified_at');
        expect(sb.db.updates[0].payload).toHaveProperty('ack_sent_at');

        expect(lead).toHaveBeenCalledTimes(1);
        expect(lead.mock.calls[0][0]).toMatchObject({ eventId: id, contentName: 'HPC Camp question', sourceUrl: 'https://rramelbourne.com/tours' });
    });

    it('still reaches the team when the database write fails', async () => {
        const send = vi.fn(async () => ({}));
        const res = fakeRes();
        await handleQuestion(req(), res, { env: ENV, sb: fakeSb({ fail: true }), send, lead: async () => ({}), now: DEC });
        expect(res.statusCode).toBe(200);
        expect(send).toHaveBeenCalledTimes(2);
    });

    it('fails only when the question could be neither saved nor emailed', async () => {
        const send = vi.fn(async () => { throw new Error('Resend 500'); });
        const res = fakeRes();
        await handleQuestion(req(), res, { env: ENV, sb: fakeSb({ fail: true }), send, lead: async () => ({}), now: DEC });
        expect(res.statusCode).toBe(500);
        expect(send).toHaveBeenCalledTimes(1); // no acknowledgement for a question nobody got
    });

    it('a Lead failure never fails the request', async () => {
        const res = fakeRes();
        await handleQuestion(req(), res, { env: ENV, sb: fakeSb(), send: async () => ({}), lead: async () => { throw new Error('meta down'); }, now: DEC });
        expect(res.statusCode).toBe(200);
    });

    it('refuses bots (honeypot), bad input, huge bodies and GETs', async () => {
        const send = vi.fn();
        const opts = { env: ENV, sb: fakeSb(), send, lead: vi.fn(), now: DEC };
        let res = fakeRes();
        await handleQuestion(req({ ...BODY, website: 'spam.com' }), res, opts);
        expect(res.statusCode).toBe(400);
        res = fakeRes();
        await handleQuestion(req({ ...BODY, email: 'nope' }), res, opts);
        expect(res.statusCode).toBe(400);
        expect(res.body.errors.email).toBeTruthy();
        res = fakeRes();
        await handleQuestion(req({ ...BODY, question: 'x'.repeat(12000) }), res, opts);
        expect(res.statusCode).toBe(413);
        res = fakeRes();
        await handleQuestion(req(BODY, 'GET'), res, opts);
        expect(res.statusCode).toBe(405);
        expect(send).not.toHaveBeenCalled();
        expect(opts.lead).not.toHaveBeenCalled();
    });

    it('says so when nothing is set up', async () => {
        const res = fakeRes();
        await handleQuestion(req(), res, { env: {}, send: vi.fn(), lead: vi.fn(), now: DEC });
        expect(res.statusCode).toBe(503);
    });
});

describe('emails', () => {
    const row = { id: 'q-1', name: 'Priya <b>Shah</b>', email: ASKER, mobile: null, asker_role: 'parent', question: 'What do they eat?\nAny allergies covered?', utm_source: 'homepage', utm_medium: 'onsite' };

    it('team email escapes the question and says who is asking', () => {
        const e = buildTeamEmail(row);
        expect(e.subject).toBe('HPC Camp question from Priya <b>Shah</b> (parent or guardian)');
        expect(e.html).toContain('Priya &lt;b&gt;Shah&lt;/b&gt;');
        expect(e.html).not.toContain('<b>Shah</b>');
        expect(e.text).toContain('Came from: homepage / onsite');
        expect(e.text).toContain('Mobile: not given');
    });

    it('acknowledgement links to the next Info Night and the booking form, in neutral words', () => {
        const e = buildAckEmail(row, { now: DEC });
        expect(e.text).toContain('Andy Crook or Alex Lewis will reply within one business day');
        expect(e.text).toContain('Wednesday 16 December 2026, 8:15pm Melbourne time');
        expect(e.html).toContain(INFO_NIGHT_URL.replace(/&/g, '&amp;'));
        expect(e.html).toContain(BOOKING_URL.replace(/&/g, '&amp;'));
        expect(`${e.text} ${e.html}`).not.toMatch(/your child/i);
    });

    it('acknowledgement skips the Info Night when none is open', () => {
        const e = buildAckEmail(row, { now: new Date('2027-03-01T00:00:00Z') });
        expect(e.text).not.toContain('Info Night');
        expect(e.text).toContain('Secure your place');
    });

    it('links carry their own utm tags, query before the hash', () => {
        expect(INFO_NIGHT_URL).toBe('https://rramelbourne.com/tours/info-night?utm_source=hpc-question&utm_medium=email&utm_campaign=hpc-camp-2027&utm_content=ack-infonight');
        expect(BOOKING_URL).toMatch(/^https:\/\/rramelbourne\.com\/tours\?utm_source=hpc-question.*#register$/);
    });
});
