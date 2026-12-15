// ============================================================
// ELITE PROGRAM 2027 (rramelbourne.com/elite-royals): price, payment plans and free kit.
// One source of truth for the booking form (what families see) AND the server
// (api/elite-program-book.js, what Stripe charges). Andy, 4 Dec 2026:
//
//   "an early bird offer, which is secure at 2026 price of $2,995. They can pay in
//    installments between now and the end of the program, which will cost an additional
//    amount, but they'll need to put a deposit down of $1,000 and pay the remainder ...
//    the last payment can be in June. ... If they pay it all up front, they'll get a free
//    hat, a free shirt, and free shorts."
//
//   Pay in full:  $2,995 today, plus a free cap, training shirt and training shorts.
//   Instalments:  $499 deposit today (Andy, 15 Dec 2026; was $1,000), then the rest of $2,995 + INSTALMENT_EXTRA in equal
//                 monthly payments on the 1st of each month, last one 1 June 2027.
//                 Training shirt rule (CLAUDE.md) applies: $29.95 if they don't have one.
//
// INSTALMENT_EXTRA is Andy's "additional amount". He didn't give a figure on 4 Dec 2026;
// $150 is our default until he does. Change it here and the page, the checkout and the
// emails all follow.
// ============================================================
// .js extensions so the server (and the Stripe webhook) can load this file in plain Node.
import { TOPS_SIZES, SHORTS_SIZES } from '../components/academy-shop/sizeData.js';

export const PROGRAM = 'elite-program-2027'; // Stripe metadata.source
export const PROGRAM_NAME = 'Elite Program 2027';
export const FULL_NAME = 'Rajasthan Royals Academy Melbourne Elite Program 2027';
export const PROGRAM_DATES_LABEL = '12 weeks from Tuesday 13 April 2027';
export const ROUTE = '/elite-royals';
export const SUCCESS_ROUTE = '/elite-royals/confirmed';

export const PRICE = 2995; // dollars, incl. GST: the 2026 price, held for 2027
// MEMBER EARLY BIRD (Andy, 9 Dec 2026): current and previous Royals Academy participants pay
// $2,599 until the early bird ends (midnight 31 Dec 2026), then $2,995 like everyone else.
// Only through the members' link (?member=<code>; the server checks the code, see
// api/_lib/eliteMember.js). The public page never shows this price.
export const MEMBER_PRICE = 2599;
// PER HOUR (Andy, 9 Dec 2026: "a per hour price too"): 12 weeks x 4 hours of coaching a week
// (the page's "4 hrs coaching a week", still to be confirmed by Andy) = 48 hours.
export const WEEKS = 12;
export const HOURS_PER_WEEK = 4;
export const COACHING_HOURS = WEEKS * HOURS_PER_WEEK;
// "$62.40" for $2,995 over 48 hours (rounded to the cent).
export const perHour = (dollars) => `$${(Math.round((dollars * 100) / COACHING_HOURS) / 100).toFixed(2)}`;
export const MEMBER_LABEL = 'Member early bird';
// Who a member is (Andy, 9 Dec 2026: "our current participants or previous participants").
// Shown as fine print under the price, in the FAQ and on the form.
export const MEMBER_DEFINITION = 'A Royals Academy member is a player who is enrolled in, or has previously taken part in, a paid Rajasthan Royals Academy Melbourne program: the Elite Program, Power Game, Performance Squads, Junior Royals, Spin Club, a holiday program or private coaching. The member price is for that player only. We check the program named at sign-up; if we can’t confirm it, we’ll contact you before the program starts.';
export const memberRateLive = (member, now = new Date()) => Boolean(member) && earlyBirdLive(now);
export const priceFor = (member, now = new Date()) => (memberRateLive(member, now) ? MEMBER_PRICE : PRICE);
// DEPOSIT (Andy, 15 Dec 2026: "secure your spot for as little as $500 ... a cool thing that we
// do ... put around so we can actually promote it"). Was $1,000.
export const DEPOSIT = 499; // Andy, 15 Dec 2026: "I wanted $499" (briefly $500; same as the HPC camp)
export const DEPOSIT_PROMO = 'Secure your spot for $499';
export const INSTALMENT_EXTRA = 150; // default until Andy sets it (see above)
export const TRAINING_SHIRT_CENTS = 2995; // UNIFORM_CATALOG.shirt, api/_lib/uniformPricing.js

// Early bird: the badge and bar on the page. Melbourne is on daylight time (UTC+11).
export const EARLY_BIRD_ENDS = '2026-12-31T12:59:59Z'; // 11:59:59pm Thu 31 Dec 2026, Melbourne
export const BOOKINGS_CLOSE = '2027-04-12T13:59:59Z'; // 11:59:59pm Mon 12 Apr 2027 (AEST, UTC+10)

// Instalments are taken at 9am Melbourne on the 1st of each month, January to June 2027.
// Daylight time (UTC+11) ends on Sunday 4 April 2027, so May and June are UTC+10.
export const INSTALMENT_DATES = [
    '2027-01-01T09:00:00+11:00',
    '2027-02-01T09:00:00+11:00',
    '2027-03-01T09:00:00+11:00',
    '2027-04-01T09:00:00+11:00',
    '2027-05-01T09:00:00+10:00',
    '2027-06-01T09:00:00+10:00',
];

export const PLAN_LABELS = {
    full: 'Pay in full',
    instalments: 'Deposit + monthly instalments',
};

// Free with pay in full.
export const FREE_KIT = [
    { key: 'cap', name: 'Royals Academy cap', short: 'Cap', oneSize: true },
    { key: 'shirt', name: 'Royals Academy training shirt', short: 'Training shirt' },
    { key: 'shorts', name: 'Royals Academy training shorts', short: 'Training shorts' },
];
const labels = (sizes) => [...(sizes?.junior || []), ...(sizes?.senior || [])].map((s) => s.label);
export const SHIRT_SIZE_LABELS = labels(TOPS_SIZES);
export const SHORTS_SIZE_LABELS = labels(SHORTS_SIZES);

const t = (iso) => new Date(iso).getTime();
const cents = (dollars) => Math.round(dollars * 100);

export const isOpen = (now = new Date()) => new Date(now).getTime() <= t(BOOKINGS_CLOSE);
export const earlyBirdLive = (now = new Date()) => new Date(now).getTime() <= t(EARLY_BIRD_ENDS);

// Stripe needs a later payment to be at least 48 hours away; we allow three days.
const laterDates = (now) => INSTALMENT_DATES.filter((d) => t(d) - new Date(now).getTime() > 3 * 24 * 60 * 60 * 1000);

// The plans a family can choose right now, each with its full schedule (cents).
// schedule[0] is "today"; later entries carry the ISO time Stripe charges them. The deposit is
// exactly $499 (we advertise "for $499"; Andy, 15 Dec 2026, wanted every surface to match the
// charge). The monthly amount is rounded down to the cent and the leftover cents (at most 5) go
// on the FIRST monthly payment, so the total is exact: e.g. a booking in
// January: $499 today, then 5 x $529.20. (In December it divides evenly: $499, then 6 x $441.) Stripe: the subscription is the base amount; the webhook adds the leftover cents
// to its first invoice (api/_lib/eliteProgram.js, first_extra_cents).
export const plansFor = (now = new Date(), { member = false } = {}) => {
    if (!isOpen(now)) return [];
    const memberRate = memberRateLive(member, now);
    const price = priceFor(member, now);
    const plans = [{ id: 'full', label: PLAN_LABELS.full, totalCents: cents(price), schedule: [{ due: null, cents: cents(price) }], freeKit: true, memberRate }];
    const dates = laterDates(now);
    if (dates.length) {
        const totalCents = cents(price + INSTALMENT_EXTRA);
        const rest = totalCents - cents(DEPOSIT);
        const each = Math.floor(rest / dates.length);
        const first = each + (rest - each * dates.length);
        const deposit = cents(DEPOSIT);
        plans.push({
            id: 'instalments', label: PLAN_LABELS.instalments, totalCents,
            schedule: [{ due: null, cents: deposit }, ...dates.map((due, i) => ({ due, cents: i === 0 ? first : each }))],
            freeKit: false, memberRate,
        });
    }
    return plans;
};
export const planFor = (id, now, opts) => plansFor(now, opts).find((p) => p.id === id) || null;

// ---- Display ---------------------------------------------------------------------
export const money = (c) => {
    const v = c / 100;
    return `$${v.toLocaleString('en-AU', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
};
export const dueLabel = (iso) =>
    iso ? new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Australia/Melbourne' }) : 'Today';
export const shortDue = (iso) =>
    new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'Australia/Melbourne' });

// "6 monthly payments of $357.50, 1 Jan to 1 Jun"
export const instalmentLine = (plan) => {
    const later = plan.schedule.slice(1);
    if (!later.length) return '';
    if (later.length === 1) return `then ${money(later[0].cents)} on ${dueLabel(later[0].due)}`;
    const last = later[later.length - 1];
    const range = `${shortDue(later[0].due)} to ${shortDue(last.due)}`;
    // Leftover cents sit on the first payment: "then 6 monthly payments of $440.83 (the first $440.85), 1 Jan to 1 Jun"
    return later[0].cents === last.cents
        ? `then ${later.length} monthly payments of ${money(last.cents)}, ${range}`
        : `then ${later.length} monthly payments of ${money(last.cents)} (the first ${money(later[0].cents)}), ${range}`;
};

// Participants choose any of the three venues (Andy, 4 Dec 2026: "a person can select any venue
// out of 3 ... look out for more venues"). Add a venue here and the form, checkout, email and
// sheet all follow.
//
// Session days (Andy, 8 Dec 2026): the West (Ravenhall) runs Monday and Wednesday nights plus
// Saturday and Sunday; Mickleham runs Tuesday and Thursday nights. Families choose their PREFERRED
// venue and day; "The RRA Melbourne team will endeavour to give you your preferred time." Hallam's
// days and times are set (below); Ravenhall and Mickleham times are still to be confirmed.
export const VENUES = [
    { slug: 'ravenhall', name: 'Ravenhall', region: 'West', venue: 'M9 Sports Centre', detail: 'Ravenhall VIC',
        sessions: [
            { slug: 'mon', label: 'Monday night' },
            { slug: 'wed', label: 'Wednesday night' },
            { slug: 'sat', label: 'Saturday' },
            { slug: 'sun', label: 'Sunday' },
        ] },
    { slug: 'mickleham', name: 'Mickleham', region: 'North', venue: 'Mickleham Indoor Sports Centre', detail: 'Mickleham VIC 3064',
        sessions: [
            { slug: 'tue', label: 'Tuesday night' },
            { slug: 'thu', label: 'Thursday night' },
        ] },
    // Hallam (Andy, 9 Dec 2026): Tue and Thu nights 5:30 to 9:30pm, Sat and Sun afternoons 2 to 6pm.
    { slug: 'hallam', name: 'Hallam', region: 'South-East', venue: 'Elite Cricket Centre', detail: '8-9 Becon Ct, Hallam VIC 3803',
        sessions: [
            { slug: 'tue', label: 'Tuesday night', time: '5:30–9:30pm' },
            { slug: 'thu', label: 'Thursday night', time: '5:30–9:30pm' },
            { slug: 'sat', label: 'Saturday afternoon', time: '2–6pm' },
            { slug: 'sun', label: 'Sunday afternoon', time: '2–6pm' },
        ] },
];
export const PREFERENCE_PROMISE = 'The RRA Melbourne team will endeavour to give you your preferred time.';
// One weeknight AND one weekend session (Andy, 9 Dec 2026: "It has to be one weekday and one
// weekend ... preferences ... subject to final availability or final confirmation").
export const PREFERENCE_RULE = 'Choose one weeknight and one weekend session. These are your preferences, subject to final availability; we’ll confirm your sessions before the program starts.';
export const sessionsFor = (venueSlug) => VENUES.find((v) => v.slug === venueSlug)?.sessions || [];
export const sessionLabel = (venueSlug, sessionSlug) => { const x = sessionsFor(venueSlug).find((d) => d.slug === sessionSlug); return x ? (x.time ? `${x.label}, ${x.time}` : x.label) : ''; };
// "Monday night, M9 Sports Centre, Ravenhall" (or just the venue when no day was chosen).
export const preferenceLabel = (venueSlug, sessionSlug) => [sessionLabel(venueSlug, sessionSlug), venueName(venueSlug)].filter(Boolean).join(', ');
const WEEKEND = new Set(['sat', 'sun']);
export const weekdaysFor = (venueSlug) => sessionsFor(venueSlug).filter((d) => !WEEKEND.has(d.slug));
// Weekend choices: the venue's own Saturday/Sunday sessions; where it has none (Mickleham), the
// weekend sessions at the other venues.
export const weekendOptionsFor = (venueSlug) => {
    const own = sessionsFor(venueSlug).filter((d) => WEEKEND.has(d.slug)).map((d) => ({ ...d, venue: venueSlug }));
    if (own.length) return own;
    return VENUES.filter((v) => v.slug !== venueSlug)
        .flatMap((v) => v.sessions.filter((d) => WEEKEND.has(d.slug)).map((d) => ({ ...d, venue: v.slug })));
};
export const weekendKey = (o) => `${o.venue}:${o.slug}`;
// "Tuesday night, 5:30–9:30pm (Hallam) + Saturday afternoon, 2–6pm (Hallam)"
export const preferenceLine = ({ venue, preferred_session: wd, preferred_weekend: we, preferred_weekend_venue: wv }) => {
    const nameOf = (slug) => VENUES.find((v) => v.slug === slug)?.name || slug;
    const a = sessionLabel(venue, wd);
    const b = sessionLabel(wv || venue, we);
    return [a && `${a} (${nameOf(venue)})`, b && `${b} (${nameOf(wv || venue)})`].filter(Boolean).join(' + ') || venueName(venue);
};
export const VENUES_LINE = 'M9 Sports Centre, Ravenhall · Mickleham Indoor Sports Centre, Mickleham · Elite Cricket Centre, Hallam';
export const venueName = (slug) => { const v = VENUES.find((x) => x.slug === slug); return v ? `${v.venue}, ${v.name}` : slug; };

// Ages 10 to 25 (Andy, 4 Dec 2026). 18 and over book for themselves and skip the
// Parent/Guardian Code (governance.js { adult: true }); under 18 a parent or guardian books.
export const MIN_AGE = 10;
export const MAX_AGE = 25;
export const ADULT_AGE = 18;
export const isAdult = (age) => parseInt(age, 10) >= ADULT_AGE;

// ---- Entry standard --------------------------------------------------------------
// Andy, 4 Dec 2026: "players need to meet a certain standard, as per our previous edition ...
// they have to nominate ... where they played ... if they don't meet the benchmark, basically we
// reserve the right to recommend a different program for them."
// Wording from the 2026 editions: the T20 Elite Program ("the minimum playing standard for this
// program is VMCU / Country representative cricket or higher") and the Power Game Program
// (club grades that clear the floor; "guided toward another Royals program, or ... a refund of
// the program fee less a $50 administration fee").
export const STANDARD = {
    floor: 'VMCU / Country representative cricket or higher, or senior club cricket at Premier, Sub-District or association 2nd XI level and up',
    agreement:
        'I understand the minimum playing standard for the Elite Program is VMCU / Country representative cricket or higher, ' +
        'or senior club cricket at Premier, Sub-District or association 2nd XI level and up. The coaching team reviews every ' +
        'participant against this benchmark. If a participant isn’t yet at this standard, Rajasthan Royals Academy Melbourne ' +
        'reserves the right to recommend a more suitable Royals program, or, if they’d prefer not to continue, to refund the ' +
        'program fee less a $50 administration fee.',
};
