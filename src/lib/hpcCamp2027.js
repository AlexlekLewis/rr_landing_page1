// ============================================================
// RAJASTHAN ROYALS HIGH PERFORMANCE CENTRE CAMP 2027: prices, payment plans and kit.
// One source of truth for the booking form (what families see) AND the server
// (api/hpc-camp-book.js, what Stripe charges). Andy, 2 Dec 2026.
//
//   Members (T20 Elite Program, Power Game Pre-Season, or currently paid-up Performance
//   Squads, checked by the server against our records) pay $500 less than everyone else.
//   Early Bird until 11:59pm 31 December 2026 (Melbourne). From 1 January 2027 every price
//   goes up $500 and the $499 option is no longer offered.
//
// ONE EARLY BIRD PRICE (Dec 2026): $6,489 members, $6,989 everyone else, however people pay:
//   full         all of it today
//   instalments  $499 today, $2,500 on 22 January 2027, then the rest in two equal
//                payments on 12 February and 5 March ($1,745 members, $1,995 everyone else)
// The first is bigger because it covers the flights (FLIGHT_PAYMENT, DUE.flights). Customers just see an
// instalment (Andy, 30 Dec 2026).
// The $499 (Andy, 16 Dec 2026: "secure your spot for as little as $499") paid by 31 Dec holds the
// Early Bird price. From 1 January the $499 option goes, and "50% now, 50% later" is offered.
// Andy calls each $499 customer as a courtesy.
//   Nothing ever starts with an 8: the top price is $7,999.
//
// Kit (Andy, 10 Dec 2026): kit is required for the tour, but it does NOT have to be paid for
// when booking: customers add it now or pay for it later, before the tour. Everyone pays the
// player price (api/_lib/uniformPricing.js). 3 shirts, 2 shorts and a cap is RECOMMENDED.
//
// No refunds and no adjusting prices down (Andy). No caps on places are ever shown.
// ============================================================
// Sizes come straight from the shop's size data (the same list trainingShirt.js uses), with
// .js extensions so the server (and the Stripe webhook) can load this file in plain Node.
import { TOPS_SIZES, SHORTS_SIZES, PANTS_SIZES, JACKET_SIZES } from '../components/academy-shop/sizeData.js';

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
    flights: at9am('2027-01-22'),
    feb12: at9am('2027-02-12'),
    mar5: at9am('2027-03-05'),
};
// Later payments are a Stripe subscription, which can only repeat at an even gap: every 3 weeks.
// The dates above must stay exactly this far apart.
export const PAY_EVERY_WEEKS = 3;

export const MEMBER_PREMIUM = 500; // non-members pay this much more, on every option
// From 1 January 2027. Publicly worded as "at least $500" (Andy, 2 Dec 2026), so it can go higher.
export const PRICE_RISE = 500;
export const FLIGHT_PAYMENT = 2500; // a return flight (Andy, 30 Dec 2026): the first payment after the $499, due DUE.flights
// While true, later payments on 'Pay over time' are held: Stripe drafts them but charges nobody until
// a person releases each subscription (Resume collection in Stripe) once the camp is confirmed.
export const HOLD_LATER_PAYMENTS = true;
export const DEPOSIT = 499; // 'secure your spot for $499' (Andy, 16 Dec 2026)

// Early Bird member prices (dollars). Everything else is derived from these. 'half' is only sold
// from 1 January, with PRICE_RISE added ($7,499 members, $7,999 everyone else).
const BASE = { full: 6489, half: 6999 };

// Shown wherever people choose how to pay, and in the tour terms.
export const REFUND_NOTE = `If you withdraw, the $${DEPOSIT} is non-refundable, and the payment on 22 January is non-refundable once flights are booked. If we can’t run the camp, you get a full refund.`;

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
    plans.push({ id: 'full', label: PLAN_LABELS.full, tier, totalCents: cents(full), schedule: [{ due: null, cents: cents(full) }], freeKit: tier === 'early' });

    // Early Bird only: $499 holds the pay-in-full price, with no extra charge for paying over time.
    if (tier === 'early') {
        const each = Math.floor(cents(full - DEPOSIT - FLIGHT_PAYMENT) / 2); // never more than the advertised price
        plans.push({
            id: 'instalments', label: PLAN_LABELS.instalments, tier, totalCents: cents(DEPOSIT) + cents(FLIGHT_PAYMENT) + 2 * each,
            schedule: [
                { due: null, cents: cents(DEPOSIT) },
                { due: DUE.flights, cents: cents(FLIGHT_PAYMENT) },
                { due: DUE.feb12, cents: each },
                { due: DUE.mar5, cents: each },
            ],
        });
    }

    if (tier === 'standard' && laterPaymentOpen(DUE.mar5, now)) {
        const half = tourPrice('half', member, tier);
        const first = Math.ceil(half / 2);
        plans.push({
            id: 'half', label: PLAN_LABELS.half, tier, totalCents: cents(half),
            schedule: [{ due: null, cents: cents(first) }, { due: DUE.mar5, cents: cents(half - first) }],
        });
    }
    return plans;
};

export const planFor = (id, opts) => plansFor(opts).find((p) => p.id === id) || null;

// ---- Kit ---------------------------------------------------------------------
// Andy, 2 Dec 2026: "how many would you like to order", with size dropdowns, presented like a
// proper kit order (same pattern as the Performance Squads kit order). Full Royals kit every day
// is compulsory: the family confirms the player will have at least 3 shirts, 2 shorts and a cap,
// counting what they already own, and orders whatever they need. Pants and the fleece are extras.
// Recommended (not required) kit for the tour. KIT_MINIMUM kept as the old name.
export const RECOMMENDED_KIT = { shirt: 3, shorts: 2, cap: 1 };
export const KIT_MINIMUM = RECOMMENDED_KIT;
export const MAX_PER_LINE = 6;

const labels = (sizes) => [...(sizes?.junior || []), ...(sizes?.senior || [])].map((s) => s.label);

export const KIT_ITEMS = [
    { key: 'shirt', name: 'Royals Academy training shirt', short: 'Training shirt', image: '/shop/training-shirt-front.png', sizes: TOPS_SIZES, min: 3 },
    { key: 'shorts', name: 'Royals Academy training shorts', short: 'Training shorts', image: '/shop/training-shorts-front.png', sizes: SHORTS_SIZES, min: 2 },
    { key: 'cap', name: 'Royals Academy cap', short: 'Cap', image: '/shop/pink-cap-front.png', oneSize: true, min: 1 },
    { key: 'pants', name: 'Royals Academy training pants', short: 'Training pants', image: '/shop/training-pants-front.png', sizes: PANTS_SIZES, optional: true },
    { key: 'jacket', name: 'Royals Academy fleece jacket', short: 'Fleece jacket', image: '/shop/fleece-jacket-front.png', sizes: JACKET_SIZES, optional: true },
];
export const kitItem = (key) => KIT_ITEMS.find((i) => i.key === key) || null;
export const sizeLabelsFor = (key) => labels(kitItem(key)?.sizes);
// Kept for older imports: the shirt and shorts size lists.
export const SHIRT_SIZES = labels(TOPS_SIZES);
export const SHORTS_SIZE_LABELS = labels(SHORTS_SIZES);

// Cents. Player price = api/_lib/uniformPricing.js; shop price = academy-shop/shopConfig.js.
export const KIT_PRICES = {
    member: { shirt: 2995, shorts: 3500, cap: 2500, pants: 3700, jacket: 4900 },
    standard: { shirt: 6295, shorts: 5495, cap: 3850, pants: 7695, jacket: 9695 },
};
// What every customer pays for kit: the player price, member or not (Andy, 10 Dec 2026).
export const KIT_PRICE = KIT_PRICES.member;
export const recommendedKitCents = () =>
    RECOMMENDED_KIT.shirt * KIT_PRICE.shirt + RECOMMENDED_KIT.shorts * KIT_PRICE.shorts + RECOMMENDED_KIT.cap * KIT_PRICE.cap;
// Kept for older imports; the member flag no longer changes the price.
export const minimumKitCents = () => recommendedKitCents();

// kit = { lines: [{ key, size, qty }] }. No lines = kit sorted out later (allowed).
export const EMPTY_KIT = { lines: [] };

const cleanLines = (kit) => (Array.isArray(kit?.lines) ? kit.lines : []);

export const kitErrors = (kit) => {
    const e = {};
    const lines = cleanLines(kit);
    if (lines.length > 15) e.kit = 'Please order fewer kit lines.';
    for (const l of lines) {
        const item = kitItem(l?.key);
        const qtyOk = Number.isInteger(l?.qty) && l.qty >= 1 && l.qty <= MAX_PER_LINE;
        const sizeOk = item && (item.oneSize ? !l.size : sizeLabelsFor(item.key).includes(l.size));
        if (!item || !qtyOk || !sizeOk) { e.kit = 'Please check your kit order: choose a size and quantity for each item.'; break; }
    }
    return e;
};

// Early Bird pay in full includes one shirt, one pair of shorts and one cap, nothing more
// (Andy, 30 Dec 2026). Sizes come in kit.free = { shirt, shorts }. Any other kit is bought as usual.
export const FREE_KIT_KEYS = ['shirt', 'shorts', 'cap'];
export const FREE_KIT_LABEL = 'a training shirt, training shorts and a cap';

export const freeKitErrors = (kit, plan) => {
    if (!plan?.freeKit) return {};
    const ok = ['shirt', 'shorts'].every((k) => sizeLabelsFor(k).includes(kit?.free?.[k]));
    return ok ? {} : { kit: 'Please choose a shirt size and a shorts size for the kit included with your booking.' };
};

export const freeKitLines = (kit, plan) =>
    (!plan?.freeKit || Object.keys(freeKitErrors(kit, plan)).length) ? [] : FREE_KIT_KEYS.map((key) => ({
        key, size: kit.free[key] && !kitItem(key).oneSize ? kit.free[key] : null, qty: 1,
        name: kitItem(key).name, unitCents: 0, totalCents: 0, free: true,
    }));

// What the family is buying: [{ key, name, qty, size, unitCents, totalCents }], same size merged.
// The second argument (member) is ignored: everyone pays the player price.
export const kitLines = (kit) => {
    if (Object.keys(kitErrors(kit)).length) return [];
    const p = KIT_PRICE;
    const merged = new Map();
    for (const l of cleanLines(kit)) {
        const id = `${l.key}|${l.size || ''}`;
        merged.set(id, { key: l.key, size: l.size || null, qty: (merged.get(id)?.qty || 0) + l.qty });
    }
    return [...merged.values()]
        .sort((x, y) => KIT_ITEMS.findIndex((i) => i.key === x.key) - KIT_ITEMS.findIndex((i) => i.key === y.key))
        .map((l) => ({ ...l, name: kitItem(l.key).name, unitCents: p[l.key], totalCents: p[l.key] * l.qty }));
};

export const kitTotalCents = (lines) => lines.reduce((s, l) => s + l.totalCents, 0);

// How many of each minimum item are being ordered (for the on-page checklist).
export const orderedCounts = (kit) => {
    const c = { shirt: 0, shorts: 0, cap: 0, pants: 0, jacket: 0 };
    for (const l of cleanLines(kit)) if (c[l.key] !== undefined && Number.isInteger(l.qty)) c[l.key] += l.qty;
    return c;
};

const lineText = (lines) =>
    lines.map((l) => `${l.qty} × ${kitItem(l.key)?.short.toLowerCase() || l.key}${l.size ? ` (size ${l.size})` : ''}`).join(', ');

export const kitSummary = (lines) => {
    const free = lines.filter((l) => l.free);
    const paid = lines.filter((l) => !l.free);
    if (!free.length) return paid.length ? lineText(paid) : 'Kit to be paid later, before the tour';
    return `Included with pay in full: ${lineText(free)}${paid.length ? `. Also ordered: ${lineText(paid)}` : ''}`;
};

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

// Headline price, to the dollar.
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
