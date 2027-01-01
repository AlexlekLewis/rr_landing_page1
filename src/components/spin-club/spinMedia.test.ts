import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SPIN_MEDIA } from './spinMedia';

describe('Spin Club photo and video strip', () => {
    const files = SPIN_MEDIA.flatMap((m) => [m.src, 'poster' in m ? m.poster : undefined]).filter((f): f is string => !!f);

    it('every file exists and none is used twice', () => {
        for (const f of files) expect(existsSync(`public${f}`), f).toBe(true);
        const hashes = files.map((f) => createHash('md5').update(readFileSync(`public${f}`)).digest('hex'));
        expect(new Set(hashes).size).toBe(files.length);
    });
    it('mixes photos and videos, never two of a kind side by side', () => {
        for (let i = 1; i < SPIN_MEDIA.length; i++) expect(SPIN_MEDIA[i].type).not.toBe(SPIN_MEDIA[i - 1].type);
    });
    // Andy, 8 Dec 2026: "There's sound always on a video."
    it('every video keeps its sound', () => {
        for (const m of SPIN_MEDIA.filter((x) => x.type === 'video')) {
            expect(readFileSync(`public${m.src}`).includes('mp4a'), m.src).toBe(true);
        }
    });
});
