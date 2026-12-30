// The HPC Camp 2027 price rules (Andy, 2 Dec 2026). If one of these fails, a family
// would be charged something we have not agreed to.
import { describe, it, expect } from 'vitest';
import {
    plansFor, freeKitLines, freeKitErrors, kitSummary, priceTier, kitLines, kitErrors, kitTotalCents, recommendedKitCents, nameKey, money, headline, PRICE_TABLE, PAY_EVERY_WEEKS,
} from './hpcCamp2027.js';

const DEC = new Date('2026-12-10T00:00:00Z');
const LAST_MINUTE = new Date('2026-12-31T12:59:00Z'); // 11:59pm 31 Dec, Melbourne
const NEW_YEAR = new Date('2026-12-31T13:00:01Z'); // 12:00am 1 Jan, Melbourne
const FEB = new Date('2027-02-20T00:00:00Z');
const MAR_4 = new Date('2027-03-04T00:00:00Z');
const AFTER = new Date('2027-03-06T00:00:00Z');

const totals = (member: boolean, now: Date) =>
    Object.fromEntries(plansFor({ member, now }).map((p) => [p.id, p.totalCents / 100]));

describe('Early Bird prices (until 31 Dec 2026)', () => {
    it('members', () => {
        expect(totals(true, DEC)).toEqual({ full: 6489, instalments: 6489 });
    });
    it('non-members pay $500 more on every option', () => {
        expect(totals(false, DEC)).toEqual({ full: 6989, instalments: 6989 });
    });
    it('still applies at 11:59pm on 31 December, Melbourne time', () => {
        expect(priceTier(LAST_MINUTE)).toBe('early');
        expect(priceTier(NEW_YEAR)).toBe('standard');
    });
});

describe('From 1 January 2027', () => {
    it('every price is $500 more and the $499 option is gone', () => {
        expect(totals(true, NEW_YEAR)).toEqual({ full: 6989, half: 7499 });
        expect(totals(false, NEW_YEAR)).toEqual({ full: 7489, half: 7999 });
    });
    it('50% later is offered until three days before its 5 March payment', () => {
        expect(totals(false, FEB)).toEqual({ full: 7489, half: 7999 });
        expect(totals(false, MAR_4)).toEqual({ full: 7489 });
    });
    it('bookings close after 5 March 2027', () => {
        expect(priceTier(AFTER)).toBe('closed');
        expect(plansFor({ member: true, now: AFTER })).toEqual([]);
    });
});

describe('nothing ever starts with an 8', () => {
    it('across every option, member or not, before and after 1 January', () => {
        for (const now of [DEC, NEW_YEAR, FEB]) {
            for (const member of [true, false]) {
                for (const p of plansFor({ member, now })) expect(p.totalCents).toBeLessThan(800000);
            }
        }
    });
});

describe('payment schedules', () => {
    it('add up to the price, and the first payment is today', () => {
        for (const now of [DEC, NEW_YEAR]) {
            for (const member of [true, false]) {
                for (const p of plansFor({ member, now })) {
                    expect(p.schedule.reduce((s, x) => s + x.cents, 0)).toBe(p.totalCents);
                    expect(p.schedule[0].due).toBeNull();
                }
            }
        }
    });
    it('one Early Bird price, however people pay', () => {
        for (const member of [true, false]) {
            expect(new Set(plansFor({ member, now: LAST_MINUTE }).map((p) => headline(p.totalCents)))).toEqual(new Set([member ? '$6,489' : '$6,989']));
        }
    });
    it('$499 now, $2,500 for flights on 22 January, then two equal payments', () => {
        const p = (member: boolean) => plansFor({ member, now: LAST_MINUTE }).find((x) => x.id === 'instalments')!;
        expect(p(true).schedule.map((s) => s.cents)).toEqual([49900, 250000, 174500, 174500]);
        expect(p(false).schedule.map((s) => s.cents)).toEqual([49900, 250000, 199500, 199500]);
        expect(p(true).schedule.slice(1).map((s) => s.due!.slice(0, 10))).toEqual(['2027-01-22', '2027-02-12', '2027-03-05']);
    });
    it('payment dates are exactly the gap Stripe repeats at', () => {
        for (const now of [DEC, NEW_YEAR]) {
            for (const p of plansFor({ member: true, now })) {
                const t = p.schedule.slice(1).map((s) => new Date(s.due!).getTime());
                t.slice(1).forEach((x, i) => expect(x - t[i]).toBe(PAY_EVERY_WEEKS * 7 * 24 * 60 * 60 * 1000));
            }
        }
    });
});

describe('kit (Andy, 10 Dec 2026: optional, player price for everyone)', () => {
    const recommended = { lines: [{ key: 'shirt', size: '28', qty: 3 }, { key: 'shorts', size: 'S', qty: 2 }, { key: 'cap', qty: 1 }] };
    it('recommended kit is $184.85 for everyone, member or not', () => {
        expect(kitTotalCents(kitLines(recommended, true))).toBe(18485);
        expect(kitTotalCents(kitLines(recommended, false))).toBe(18485);
        expect(recommendedKitCents()).toBe(18485);
    });
    it('customers order how many they want, any sizes, plus optional extras', () => {
        const k = { lines: [{ key: 'shirt', size: '28', qty: 1 }, { key: 'shirt', size: '28', qty: 1 }, { key: 'shirt', size: 'S (38)', qty: 1 }, { key: 'jacket', size: 'M', qty: 1 }] };
        expect(kitLines(k).map((l) => [l.key, l.size, l.qty, l.totalCents])).toEqual([
            ['shirt', '28', 2, 5990], ['shirt', 'S (38)', 1, 2995], ['jacket', 'M', 1, 4900],
        ]);
    });
    it('Early Bird pay in full includes one shirt, one shorts and one cap, and nothing else does', () => {
        const get = (id: string, now: string) => plansFor({ member: true, now: new Date(now) }).find((p) => p.id === id);
        const full = get('full', '2026-12-31T12:00:00Z');
        const kit = { lines: [], free: { shirt: '28', shorts: 'S' } };
        expect(freeKitLines(kit, full).map((l) => [l.key, l.size, l.qty, l.totalCents])).toEqual([['shirt', '28', 1, 0], ['shorts', 'S', 1, 0], ['cap', null, 1, 0]]);
        expect(freeKitErrors({ lines: [], free: { shirt: '28' } }, full).kit).toBeTruthy();
        expect(kitSummary(freeKitLines(kit, full))).toMatch(/^Included with pay in full: 1 × training shirt \(size 28\)/);
        for (const p of [get('instalments', '2026-12-31T12:00:00Z'), get('full', '2027-01-02T00:00:00Z')]) {
            expect(freeKitLines(kit, p)).toEqual([]);
            expect(freeKitErrors({}, p)).toEqual({});
        }
    });
    it('can be left for later, but any line ordered needs a size and a sensible quantity', () => {
        expect(kitErrors({})).toEqual({});
        expect(kitErrors({ lines: [], mode: 'later' })).toEqual({});
        expect(kitLines({})).toEqual([]);
        expect(kitErrors({ lines: [{ key: 'shirt', qty: 2 }] }).kit).toBeTruthy();
        expect(kitErrors({ lines: [{ key: 'shirt', size: '28', qty: 9 }] }).kit).toBeTruthy();
        expect(kitErrors({ lines: [{ key: 'socks', size: 'M', qty: 1 }] }).kit).toBeTruthy();
        expect(kitLines({ lines: [{ key: 'shirt', qty: 2 }] })).toEqual([]);
    });
});

describe('name check', () => {
    it('ignores case, spaces, hyphens and apostrophes but not spelling', () => {
        expect(nameKey("  Jake  O'Brien-Smith ")).toBe('jake o brien smith');
        expect(nameKey('JAKE OBRIEN')).not.toBe(nameKey('Jake O Brien'));
    });
});

describe('display', () => {
    it('formats money', () => {
        expect(money(648900)).toBe('$6,489');
        expect(money(216633)).toBe('$2,166.33');
    });
    it('public table matches the agreed prices', () => {
        expect(PRICE_TABLE.early.member.full.totalCents).toBe(648900);
        expect(PRICE_TABLE.later.standard.half.totalCents).toBe(799900);
        expect(PRICE_TABLE.later.member.instalments).toBeUndefined();
    });
});
