// /hpc page words: prices come from the checkout's rules, the Q&A stays within 8–12 questions,
// every answer names its source, and Andy's language rules hold.
import { describe, it, expect } from 'vitest';
import { faq, priceLine, BANNED_PHRASES, SUBLINE, HEADLINE, PRICES_HREF, BOOK_HREF } from './hpcHubCopy.js';

const DEC = new Date('2026-12-02T00:00:00Z');
const JAN = new Date('2027-01-02T00:00:00Z');
const APR = new Date('2027-04-01T00:00:00Z');
const text = (now: Date) => JSON.stringify(faq(now).map(({ q, a }) => ({ q, a })));

describe('priceLine', () => {
    it('is the Early Bird member pay-in-full price in December', () => {
        expect(priceLine(DEC)).toMatchObject({ tier: 'early', from: '$6,489', everyoneElse: '$6,989', note: 'Academy members, pay in full, Early Bird' });
    });
    it('goes up $500 by itself on 1 January', () => {
        expect(priceLine(JAN)).toMatchObject({ tier: 'standard', from: '$6,989', everyoneElse: '$7,489', note: 'Academy members, pay in full' });
    });
    it('is gone once bookings close', () => {
        expect(priceLine(APR)).toBeNull();
    });
});

describe('faq', () => {
    it('has 8 to 12 questions, each with an answer and a source', () => {
        for (const now of [DEC, JAN, APR]) {
            const list = faq(now);
            expect(list.length).toBeGreaterThanOrEqual(8);
            expect(list.length).toBeLessThanOrEqual(12);
            for (const item of list) {
                expect(item.q).toMatch(/\?$/);
                expect(item.a.length).toBeGreaterThan(0);
                expect(item.source).toBeTruthy();
            }
            expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
        }
    });

    it('states prices from the rules, never typed in', () => {
        expect(text(DEC)).toContain('From $6,489 for Academy members paying in full at the Early Bird price');
        expect(text(DEC)).toContain('Pay over time (Early Bird only)');
        expect(text(JAN)).toContain('From $6,989 for Academy members paying in full.');
        expect(text(JAN)).not.toContain('Pay over time');
        expect(text(JAN)).toContain('When do bookings close?');
        expect(text(JAN)).not.toMatch(/early[ -]?bird/i);
        expect(text(APR)).not.toMatch(/early[ -]?bird/i);
    });

    it('answers who travels from the terms', () => {
        expect(text(DEC)).toContain('Parents don’t travel with the tour: players travel with Academy coaches.');
    });

    it('follows the language rules', () => {
        const all = `${text(DEC)} ${text(JAN)} ${SUBLINE} ${HEADLINE}`;
        for (const re of BANNED_PHRASES) expect(all).not.toMatch(re);
    });
});

describe('links', () => {
    it('point at real sections on /tours', () => {
        expect(PRICES_HREF).toBe('/tours#pricing');
        expect(BOOK_HREF).toBe('/tours#register');
    });
});
