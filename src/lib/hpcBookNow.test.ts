import { describe, it, expect } from 'vitest';
import { bookNowCopy } from './hpcBookNow';

describe('bookNowCopy (Info Night "Don\'t want to wait?" box)', () => {
    it('mentions Early Bird and securing a spot for $500 before 31 Dec 2026 (Melbourne)', () => {
        const c = bookNowCopy(new Date('2026-12-04T05:00:00Z'));
        expect(c?.badge).toBe('Early Bird ends 31 December');
        expect(c?.body).toContain('Secure your spot for as little as $500');
    });
    it('drops the deposit and Early Bird once Early Bird has ended', () => {
        const c = bookNowCopy(new Date('2027-01-02T00:00:00Z'));
        expect(c?.badge).toBeNull();
        expect(c?.body).not.toContain('deposit');
        expect(c?.body).not.toContain('$500');
    });
    it('shows nothing once bookings close', () => {
        expect(bookNowCopy(new Date('2027-03-06T00:00:00Z'))).toBeNull();
    });
});
