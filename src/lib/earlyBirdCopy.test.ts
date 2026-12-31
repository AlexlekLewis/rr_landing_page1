import { describe, it, expect, vi, afterEach } from 'vitest';
// Early bird wording must drop out by itself on 1 January 2027 (11:59pm 31 Dec 2026, Melbourne).
const load = async (iso: string) => {
    vi.resetModules();
    vi.useFakeTimers({ now: new Date(iso) });
    const { FAQS } = await import('../components/elite-program/eliteData');
    const { ANNOUNCEMENTS } = await import('../components/home-page/openDaysData');
    const { COVER } = await import('./hpcInfoNight');
    return JSON.stringify([FAQS, ANNOUNCEMENTS.filter((a: any) => a.key === 'elite-program-2027'), COVER]);
};
describe('early bird wording', () => {
    afterEach(() => vi.useRealTimers());
    it('shows until 31 December', async () => {
        const s = await load('2026-12-31T12:00:00Z');
        expect(s).toMatch(/2,599/);
        expect(s).toMatch(/Early Bird ends/);
    });
    it('is gone from 1 January, and the price stays $2,995', async () => {
        const s = await load('2026-12-31T13:30:00Z');
        expect(s).not.toMatch(/early bird|2,599|54\.15/i);
        expect(s).toMatch(/2,995/);
    });
});
