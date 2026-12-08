// /api/google-ads-connect: setup code gate, OAuth callback, and the relay (no Google secret leaves the server).
import { describe, it, expect, beforeEach } from 'vitest';
import { handleSetupPost, handleCallback, handleRelay, _internal } from '../google-ads-connect.js';
import { sha256, validPath, cleanSetup, buildAuthUrl, REDIRECT_URI, LOGIN_CUSTOMER_ID } from '../_lib/googleAdsConnect.js';

const NOW = new Date('2026-12-08T06:00:00Z');
const LATER = '2026-12-08T09:00:00Z';
const CLIENT_ID = '472109702451-abc.apps.googleusercontent.com';

function fakeRes() {
    const res = { statusCode: 0, headers: {}, body: null };
    res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { res.body = b; return res; };
    res.send = (b) => { res.body = b; return res; };
    res.end = () => res;
    return res;
}

function fakeSb(row) {
    const db = { row: { id: 1, ...row }, updates: [] };
    return {
        db,
        from: () => ({
            select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: db.row, error: null }) }) }),
            update: (u) => ({ eq: async () => { db.updates.push(u); Object.assign(db.row, u); return { error: null }; } }),
        }),
    };
}

const SETUP = { setup_code_hash: sha256('open-sesame'), setup_expires_at: LATER };
const FORM = { setup_code: 'open-sesame', client_id: CLIENT_ID, client_secret: 'GOCSPX-secret-123', developer_token: 'devtoken-abcdef' };

describe('validPath', () => {
    it('allows Google Ads customer endpoints only', () => {
        expect(validPath('v22/customers:listAccessibleCustomers')).toBe(true);
        expect(validPath('v22/customers/4394473921/googleAds:search')).toBe(true);
        expect(validPath('v22/customers/4394473921/campaigns:mutate')).toBe(true);
        expect(validPath('https://evil.example/x')).toBe(false);
        expect(validPath('v22/customers/439/../../oauth')).toBe(false);
        expect(validPath('../v22/customers/4394473921/googleAds:search')).toBe(false);
        expect(validPath(undefined)).toBe(false);
    });
});

describe('cleanSetup / buildAuthUrl', () => {
    it('rejects a malformed client id', () => {
        expect(cleanSetup({ ...FORM, client_id: 'nope' }).errors.length).toBe(1);
        expect(cleanSetup(FORM).errors).toEqual([]);
    });
    it('asks for offline access to the adwords scope on our redirect', () => {
        const u = new URL(buildAuthUrl(CLIENT_ID, 'st'));
        expect(u.searchParams.get('access_type')).toBe('offline');
        expect(u.searchParams.get('prompt')).toBe('consent');
        expect(u.searchParams.get('redirect_uri')).toBe(REDIRECT_URI);
        expect(u.searchParams.get('scope')).toBe('https://www.googleapis.com/auth/adwords');
    });
});

describe('setup', () => {
    it('refuses a wrong setup code and saves nothing', async () => {
        const sb = fakeSb(SETUP); const res = fakeRes();
        await handleSetupPost({ body: { ...FORM, setup_code: 'guess' } }, res, { sb, now: NOW });
        expect(res.statusCode).toBe(403);
        expect(sb.db.updates).toEqual([]);
    });
    it('refuses once the code has expired or been used', async () => {
        const res1 = fakeRes();
        await handleSetupPost({ body: FORM }, res1, { sb: fakeSb({ ...SETUP, setup_expires_at: '2026-12-08T05:00:00Z' }), now: NOW });
        expect(res1.statusCode).toBe(403);
        const res2 = fakeRes();
        await handleSetupPost({ body: FORM }, res2, { sb: fakeSb({ ...SETUP, setup_used_at: NOW.toISOString() }), now: NOW });
        expect(res2.statusCode).toBe(403);
    });
    it('saves the codes and sends Andy to Google', async () => {
        const sb = fakeSb(SETUP); const res = fakeRes();
        await handleSetupPost({ body: FORM }, res, { sb, now: NOW });
        expect(res.statusCode).toBe(302);
        expect(res.headers.location).toContain('accounts.google.com');
        expect(sb.db.row.client_secret).toBe('GOCSPX-secret-123');
        expect(sb.db.row.oauth_state_hash).toMatch(/^[0-9a-f]{64}$/);
        expect(res.body).toBeNull(); // nothing echoed back
    });
});

describe('callback', () => {
    it('rejects a forged state', async () => {
        const sb = fakeSb({ ...SETUP, client_id: CLIENT_ID, client_secret: 's', oauth_state_hash: sha256('real') });
        const res = fakeRes();
        await handleCallback({ query: { code: 'c', state: 'forged' } }, res, { sb, now: NOW, fetchImpl: async () => { throw new Error('should not call'); } });
        expect(res.statusCode).toBe(403);
    });
    it('stores the refresh token, closes setup and shows a one-time key', async () => {
        const sb = fakeSb({ ...SETUP, client_id: CLIENT_ID, client_secret: 's', oauth_state_hash: sha256('real') });
        const res = fakeRes();
        const fetchImpl = async () => ({ ok: true, json: async () => ({ access_token: 'a', refresh_token: '1//rt', expires_in: 3599 }) });
        await handleCallback({ query: { code: 'c', state: 'real' } }, res, { sb, now: NOW, fetchImpl });
        expect(res.statusCode).toBe(200);
        expect(sb.db.row.refresh_token).toBe('1//rt');
        expect(sb.db.row.setup_used_at).toBe(NOW.toISOString());
        expect(sb.db.row.agent_key_hash).toMatch(/^[0-9a-f]{64}$/);
        expect(res.body).not.toContain('1//rt');
    });
});

describe('relay', () => {
    const CONNECTED = { client_id: CLIENT_ID, client_secret: 's', developer_token: 'dev', refresh_token: '1//rt', agent_key_hash: sha256('agent-key') };
    beforeEach(() => _internal.resetCache());

    it('needs the agent key', async () => {
        const res = fakeRes();
        await handleRelay({ headers: { 'x-agent-key': 'wrong' }, body: { path: 'v22/customers:listAccessibleCustomers' } }, res, { sb: fakeSb(CONNECTED), now: NOW });
        expect(res.statusCode).toBe(401);
    });
    it('blocks paths outside the Google Ads customer API', async () => {
        const res = fakeRes();
        await handleRelay({ headers: { 'x-agent-key': 'agent-key' }, body: { path: 'https://evil.example' } }, res, { sb: fakeSb(CONNECTED), now: NOW });
        expect(res.statusCode).toBe(400);
    });
    it('adds the tokens server-side and forwards to Google Ads', async () => {
        const calls = [];
        const fetchImpl = async (url, init) => {
            calls.push({ url, init });
            if (url.includes('oauth2')) return { ok: true, json: async () => ({ access_token: 'ya29.x', expires_in: 3599 }) };
            return { status: 200, text: async () => JSON.stringify({ resourceNames: ['customers/4394473921'] }) };
        };
        const res = fakeRes();
        await handleRelay({ headers: { 'x-agent-key': 'agent-key' }, body: { path: 'v22/customers:listAccessibleCustomers', method: 'GET' } }, res, { sb: fakeSb(CONNECTED), now: NOW, fetchImpl });
        expect(res.statusCode).toBe(200);
        const ads = calls.find((c) => c.url.startsWith('https://googleads.googleapis.com/'));
        expect(ads.init.headers.Authorization).toBe('Bearer ya29.x');
        expect(ads.init.headers['developer-token']).toBe('dev');
        expect(ads.init.headers['login-customer-id']).toBe(LOGIN_CUSTOMER_ID);
        expect(JSON.stringify(res.body)).not.toContain('ya29');
    });
});
