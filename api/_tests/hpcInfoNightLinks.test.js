import { describe, it, expect } from 'vitest';
import { envWithLinks, zoomLinkFor, recordingFor } from '../_lib/hpcInfoNight.js';

const fakeSb = (data, error = null) => ({ from: () => ({ select: async () => ({ data, error }) }) });

describe('envWithLinks: Zoom links from hpc_info_night_links', () => {
    it('fills links from the table', async () => {
        const env = await envWithLinks(fakeSb([{ session_id: '2026-12-16', join_url: 'https://us02web.zoom.us/j/1?pwd=x', recording_url: null }]), {});
        expect(zoomLinkFor('2026-12-16', env)).toBe('https://us02web.zoom.us/j/1?pwd=x');
        expect(recordingFor('2026-12-16', env)).toBe(null);
    });
    it('lets the env var win over the table', async () => {
        const env = await envWithLinks(fakeSb([{ session_id: '2026-12-16', join_url: 'https://us02web.zoom.us/j/1' }]),
            { HPC_INFO_NIGHT_ZOOM_LINKS: '{"2026-12-16":"https://us02web.zoom.us/j/2"}' });
        expect(zoomLinkFor('2026-12-16', env)).toBe('https://us02web.zoom.us/j/2');
    });
    it('never throws: errors, missing table or no client keep env as is', async () => {
        const base = { A: 1 };
        expect(await envWithLinks(fakeSb(null, { message: 'no table' }), base)).toBe(base);
        expect(await envWithLinks(null, base)).toBe(base);
        expect(await envWithLinks({ from: () => { throw new Error('x'); } }, base)).toBe(base);
    });
});
