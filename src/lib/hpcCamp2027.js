// ============================================================
// RAJASTHAN ROYALS HIGH PERFORMANCE CENTRE CAMP 2027: prices, payment plans and kit.
// One source of truth for the booking form (what families see) AND the server
// (api/hpc-camp-book.js, what Stripe charges). Andy, 2 Dec 2026.
//
//   Members (T20 Elite Program, Power Game Pre-Season, or currently paid-up Performance
//   Squads, checked by the server against our records) pay $500 less than everyone else.
//   Early Bird until 11:59pm 31 December 2026 (Melbourne). From 1 January 2027 every price
//   goes up $500 and "pay over time" is no longer offered (its first payment is 5 January).
//   Nothing ever starts with an 8: the top price is $7,999.
//
// Kit is compulsory and charged with the booking: minimum 3 training shirts, 2 training
// shorts and 1 cap, less anything the player already has. Members pay the player price
// (api/_lib/uniformPricing.js), everyone else the shop price (academy-shop/shopConfig.js).
//
// No refunds and no adjusting prices down (Andy). No caps on places are ever shown.
// ============================================================
// Sizes come straight from the shop's size data (the same list trainingShirt.js uses), with
// .js extensions so the server (and the Stripe webhook) can load this file in plain Node.
import { TOPS_SIZES, SHORTS_SIZES } from '../components/academy-shop/sizeData.js';

export const SHIRT_SIZES = [...TOPS_SIZES.junior, ...TOPS_SIZES.senior].map((s) => s.label);

export const PROGRAM = 'hpc-camp-2027';
export const PROGRAM_NAME = 'Rajasthan Royals High Performance Centre Camp 2027';
export const TOUR_DATES_LABEL = '27 March – 10 April 2027';
export const ROUTE = '/tours';
export const SUCCESS_ROUTE = '/tours/success';
export const TERMS_ROUTE = '/tours/terms';

// Melbourne is on daylight time (UTC+11) for every date below.
export const EARLY_BIRD_ENDS = '2026-12-31T12:59:59Z'; // 11:59:59pm 31 Dec 2026, Melbourne
export const BOOKINGS_CLOSE = '2027-03-05T12:59:59Z'; // 11:59:59pm 5 Mar 2027, Melbourne
// Payments after the first are taken at 9am Melbourne on these days.
const at9am = (ymd) => `${ymd}T09:00:00+11:00`;
export const DUE = {
    jan5: at9am('2027-01-05'),
    feb5: at9am('2027-02-05'),
    mar5: at9am('2027-03-05'),
};

export const MEMBER_PREMIUM = 500; // non-members pay this much more, on every option
// From 1 January 2027. Publicly worded as "at least $500" (Andy, 2 Dec 2026), so it can go higher.
export const PRICE_RISE = 500;
export const DEPOSIT = 1000; // pay over time

// Early Bird member prices (dollars). Everything else is derived from these.
const BASE = { full: 6489, half: 6999, instalments: 7499 };

export const PLAN_LABELS = {
    full: 'Pay in full',
    half: '50% now, 50% later',
    instalments: 'Pay over time',
};

const d = (iso) => new Date(iso).getTime();
const cents = (dollars) => Math.round(dollars * 100);

// 'early' until the Early Bird ends, then 'standard', then 'closed'.
export const priceTier = (now = new Date()) => {
    const t = new Date(now).getTime();
    if (t <= d(EARLY_BIRD_ENDS)) return 'early';
    if (t <= d(BOOKINGS_CLOSE)) return 'standard';
    return 'closed';
};

// Stripe needs a later payment to be at least 48 hours away; we allow three days.
const laterPaymentOpen = (dueIso, now) => d(dueIso) - new Date(now).getTime() > 3 * 24 * 60 * 60 * 1000;

const tourPrice = (plan, member, tier) =>
    BASE[plan] + (member ? 0 : MEMBER_PREMIUM) + (tier === 'standard' ? PRICE_RISE : 0);

// The plans a family can choose right now, each with its full payment schedule (cents).
// schedule[0] is always "today"; later entries carry the ISO time Stripe charges them.
export const plansFor = ({ member, now = new Date() }) => {
    const tier = priceTier(now);
    if (tier === 'closed') return [];
    const plans = [];

    const full = tourPrice('full', member, tier);
    plans.push({ id: 'full', label: PLAN_LABELS.full, tier, totalCents: cents(full), schedule: [{ due: null, cents: cents(full) }] });

    const halfDue = tier === 'early' ? DUE.feb5 : DUE.mar5;
    if (laterPaymentOpen(halfDue, now)) {
        const half = tourPrice('half', member, tier);
        const first = Math.ceil(half / 2);
        plans.push({
            id: 'half', label: PLAN_LABELS.half, tier, totalCents: cents(half),
            schedule: [{ due: null, cents: cents(first) }, { due: halfDue, cents: cents(half - first) }],
        });
    }

    if (tier === 'early') {
        const total = tourPrice('instalments', member, tier);
        const each = Math.round(((total - DEPOSIT) * 100) / 3); // whole cents; members: $2,166.33
        plans.push({
            id: 'instalments', label: PLAN_LABELS.instalments, tier, totalCents: cents(DEPOSIT) + 3 * each,
            schedule: [{ due: null, cents: cents(DEPOSIT) }, { due: DUE.jan5, cents: each }, { due: DUE.feb5, cents: each }, { due: DUE.mar5, cents: each }],
        });
    }
    return plans;
};

export const planFor = (id, opts) => plansFor(opts).find((p) => p.id === id) || null;

// ---- Kit ---------------------------------------------------------------------
export const KIT_MINIMUM = { shirts: 3, shorts: 2, cap: 1 };
export const SHORTS_SIZE_LABELS = [...SHORTS_SIZES.junior, ...SHORTS_SIZES.senior].map((s) => s.label);

// Cents. Player price = api/_lib/uniformPricing.js; shop price = academy-shop/shopConfig.js.
export const KIT_PRICES = {
    member: { shirt: 2995, shorts: 3500, cap: 2500 },
    standard: { shirt: 6295, shorts: 5495, cap: 3850 },
};

export const KIT_NAMES = {
    shirt: 'Royals Academy training shirt',
    shorts: 'Royals Academy training shorts',
    cap: 'Royals Academy cap',
};

// kit = { shirtsOwned: 0-3, shirtSize, shortsOwned: 0-2, shortsSize, capOwned: bool }
export const EMPTY_KIT = { shirtsOwned: null, shirtSize: '', shortsOwned: null, shortsSize: '', capOwned: null };

const inRange = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

export const kitErrors = (kit) => {
    const e = {};
    if (!inRange(kit?.shirtsOwned, 3)) e.shirtsOwned = 'How many Royals Academy training shirts does the player already have?';
    else if (kit.shirtsOwned < 3 && !SHIRT_SIZES.includes(kit.shirtSize)) e.shirtSize = 'Please choose a shirt size.';
    if (!inRange(kit?.shortsOwned, 2)) e.shortsOwned = 'How many Royals Academy training shorts does the player already have?';
    else if (kit.shortsOwned < 2 && !SHORTS_SIZE_LABELS.includes(kit.shortsSize)) e.shortsSize = 'Please choose a shorts size.';
    if (kit?.capOwned !== true && kit?.capOwned !== false) e.capOwned = 'Does the player already have a Royals Academy cap?';
    return e;
};

// What the family must buy: [{ key, name, qty, size, unitCents, totalCents }]
export const kitLines = (kit, member) => {
    if (Object.keys(kitErrors(kit)).length) return [];
    const p = KIT_PRICES[member ? 'member' : 'standard'];
    const lines = [];
    const add = (key, qty, size) => {
        if (qty > 0) lines.push({ key, name: KIT_NAMES[key], qty, size: size || null, unitCents: p[key], totalCents: p[key] * qty });
    };
    add('shirt', 3 - kit.shirtsOwned, kit.shirtSize);
    add('shorts', 2 - kit.shortsOwned, kit.shortsSize);
    add('cap', kit.capOwned ? 0 : 1, null);
    return lines;
};

export const kitTotalCents = (lines) => lines.reduce((s, l) => s + l.totalCents, 0);

export const kitSummary = (lines) =>
    lines.length
        ? lines.map((l) => `${l.qty} × ${l.key === 'cap' ? 'cap' : l.key}${l.size ? ` (size ${l.size})` : ''}`).join(', ')
        : 'Already has the full kit';

// ---- Names (member check) ------------------------------------------------------
// Case, extra spaces, apostrophes and hyphens never count against a family; spelling does.
export const nameKey = (s) =>
    String(s || '')
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

// ---- Display ---------------------------------------------------------------------
export const money = (c) => {
    const v = c / 100;
    return `$${v.toLocaleString('en-AU', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
};

// Headline price, to the dollar (member pay-over-time is $7,498.99: $6,499 doesn't split
// into three equal cent amounts, so families pay a cent less than the advertised $7,499).
export const headline = (c) => money(Math.round(c / 100) * 100);

export const dueLabel = (iso) =>
    iso ? new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Melbourne' }) : 'Today';

// The public price table (Early Bird and from 1 January), for the page and the terms.
export const PRICE_TABLE = (() => {
    const jan = new Date('2027-01-02T00:00:00Z');
    const dec = new Date('2026-12-02T00:00:00Z');
    const row = (member, now) => Object.fromEntries(plansFor({ member, now }).map((p) => [p.id, p]));
    return {
        early: { member: row(true, dec), standard: row(false, dec) },
        later: { member: row(true, jan), standard: row(false, jan) },
    };
})();
