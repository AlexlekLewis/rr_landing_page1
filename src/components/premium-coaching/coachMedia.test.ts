import { describe, it, expect } from 'vitest';
import { mixMedia, sameMomentSideBySide, COACH_MEDIA } from './coachMedia';

const P = (n: string, group?: string) => ({ type: 'image', src: n, group });
const V = (n: string, group?: string) => ({ type: 'video', src: n, group });

describe('coach carousels', () => {
    it('mixes photos and videos', () => {
        expect(mixMedia([P('p1'), P('p2'), P('p3'), P('p4')], [V('v1'), V('v2')]).map((m) => m.src)).toEqual(['p1', 'v1', 'p2', 'p3', 'v2', 'p4']);
    });
    it('never puts two shots of the same moment side by side', () => {
        const out = mixMedia([P('a1', 'a'), P('b1', 'b'), P('a2', 'a'), P('c1', 'c'), P('d1', 'd')], [V('va', 'a'), V('vb', 'b')]);
        expect(sameMomentSideBySide(out)).toBe(false);
        expect(out).toHaveLength(7);
    });
    it('keeps photos and videos mixed (no two videos together)', () => {
        for (const items of Object.values(COACH_MEDIA)) {
            expect(items.some((m, i) => i > 0 && m.type === 'video' && items[i - 1].type === 'video')).toBe(false);
        }
    });
    it('every coach carousel on the site is free of side-by-side repeats', () => {
        for (const items of Object.values(COACH_MEDIA)) expect(sameMomentSideBySide(items)).toBe(false);
    });
});
