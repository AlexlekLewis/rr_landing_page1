import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { buildJourney, contactEmail, safePath, signupFetch, signupName, trackJourney, SIGNUP_APIS } from './journey.js';

const memory = () => {
    const s: Record<string, string> = {};
    return { getItem: (k: string) => (k in s ? s[k] : null), setItem: (k: string, v: string) => { s[k] = v; } };
};
const go = (path: string, referrer = '') => {
    const u = new URL(path, 'https://rramelbourne.com');
    (globalThis as any).window.location = { search: u.search, origin: u.origin, pathname: u.pathname };
    (globalThis as any).document = { referrer, cookie: '' };
    trackJourney();
};
const newSession = () => { (globalThis as any).window.sessionStorage = memory(); };
const saved = () => JSON.parse((globalThis as any).window.localStorage.getItem('rra_journey'));
const SB = 'https://x.supabase.co/rest/v1/';

beforeEach(() => { (globalThis as any).window = { localStorage: memory(), sessionStorage: memory() }; });
afterEach(() => {
    delete (globalThis as any).window;
    delete (globalThis as any).document;
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe('journey', () => {
    it('keeps the first visit even with no ad tags, and adds a visit per session', () => {
        go('/', 'https://www.google.com/');
        go('/elite-royals');
        expect(saved().visits).toHaveLength(1);
        expect(saved().visits[0]).toMatchObject({ page: '/', ref: 'google.com' });
        newSession();
        go('/tours?utm_source=meta&utm_medium=paid_social&utm_campaign=x&fbclid=SECRET', 'https://l.facebook.com/');
        expect(saved().visits).toHaveLength(2);
        expect(saved().visits[1]).toMatchObject({ source: 'meta', campaign: 'x', click: 'meta', ref: 'l.facebook.com' });
        expect(saved().pages).toEqual({ '/': 1, '/elite-royals': 1, '/tours': 1 });
        expect(JSON.stringify(saved())).not.toContain('SECRET');
    });

    it('does not count a reload of the same tagged link twice, and ignores our own site as a referrer', () => {
        go('/?utm_source=ig');
        go('/?utm_source=ig', 'https://www.rramelbourne.com/programs');
        expect(saved().count).toBe(1);
        newSession();
        go('/tours', 'https://buy.stripe.com/abc');
        expect(saved().visits[1].ref).toBeUndefined();
    });

    it('caps what it stores but never loses the first visit', () => {
        for (let i = 0; i < 40; i += 1) { newSession(); go(`/p${i}`); }
        expect(saved().visits).toHaveLength(20);
        expect(saved().visits[0].page).toBe('/p0');
        expect(saved().visits[19].page).toBe('/p39');
        expect(saved().count).toBe(40);
        expect(Object.keys(saved().pages)).toHaveLength(30);
    });

    it('never keeps private links, logins or query codes', () => {
        expect(safePath('/offer/abc123token')).toBe('/offer');
        expect(safePath('/rramadmin_26/dashboard')).toBeNull();
        expect(safePath('/eliteprogram2026/playerDNAprofile/x')).toBeNull();
        expect(safePath('/private-coaching-sam/coach')).toBeNull();
        expect(safePath('/tours/')).toBe('/tours');
    });

    it('knows which requests are sign-ups', () => {
        expect(signupName(`${SB}performance_squad_leads?columns=x`, 'POST')).toBe('performance_squad_leads');
        expect(signupName('/api/elite-program-book', 'POST')).toBe('elite-program-book');
        expect(signupName(`${SB}performance_squad_leads`, 'GET')).toBeNull();
        expect(signupName(`${SB}page_analytics`, 'POST')).toBeNull();
        expect(signupName(`${SB}customer_journeys`, 'POST')).toBeNull();
        expect(signupName('/api/stripe-webhook', 'POST')).toBeNull();
    });

    it('uses the parent email when the form has both', () => {
        expect(contactEmail([{ email: 'kid@x.com', parent_email: ' Mum@X.com ' }])).toBe('mum@x.com');
        expect(contactEmail({ player: { email: 'a@b.co' } })).toBe('a@b.co');
        expect(contactEmail({ email: 'nope' })).toBeNull();
    });

    it('skips our own tests, and sign-ups with nothing to match', () => {
        go('/');
        expect(buildJourney('hpc-camp-book', { email: 'a@b.co', source: 'test-link' }, null)).toBeNull();
        expect(buildJourney('create-checkout-session', { items: [] }, null)).toBeNull();
        expect(buildJourney('create-checkout-session', { items: [] }, 'cs_live_1')?.stripe_session_id).toBe('cs_live_1');
    });

    it('saves the journey after a sign-up, and hands the form its response untouched', async () => {
        vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
        vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
        go('/elite-royals', 'https://www.google.com/');
        const f = vi.fn(async (url: string) => new Response(JSON.stringify(String(url).startsWith('/api') ? { id: 1, url: 'https://checkout.stripe.com/c/pay/cs_live_a1B2#x' } : {}), { status: 200 }));
        vi.stubGlobal('fetch', f);
        const r = await signupFetch('/api/elite-program-book', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', heard: 'A coach' }) });
        expect((await r.json()).id).toBe(1);
        expect(f).toHaveBeenCalledTimes(2);
        const [url, init] = f.mock.calls[1] as any;
        expect(url).toBe(`${SB}customer_journeys`);
        expect(JSON.parse(init.body)).toMatchObject({ signup: 'elite-program-book', email: 'a@b.co', heard: 'A coach', stripe_session_id: 'cs_live_a1B2', visit_count: 1 });
    });

    it('never breaks a sign-up: failed sign-ups save nothing, blocked storage is fine', async () => {
        vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
        vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
        go('/');
        const bad = vi.fn(async () => new Response('{}', { status: 400 }));
        vi.stubGlobal('fetch', bad);
        await signupFetch('/api/hpc-question', { method: 'POST', body: '{"email":"a@b.co"}' });
        expect(bad).toHaveBeenCalledTimes(1);
        const broken = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
        (globalThis as any).window = { localStorage: broken, sessionStorage: broken };
        expect(() => go('/')).not.toThrow();
        vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
        expect((await signupFetch('/api/hpc-question', { method: 'POST', body: '{"email":"a@b.co"}' })).ok).toBe(true);
    });
});

// Every form that posts to a sign-up API must go through signupFetch, or its customers have no journey.
describe('sign-up forms', () => {
    const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
        const p = `${dir}/${n}`;
        return statSync(p).isDirectory() ? files(p) : /\.jsx?$/.test(n) ? [p] : [];
    });
    it('send through signupFetch', () => {
        const all = files('src/components').map((p) => readFileSync(p, 'utf8')).join('\n');
        SIGNUP_APIS.forEach((api) => expect(all, api).toContain(`signupFetch('/api/${api}'`));
    });
});
