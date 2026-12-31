// ---------------------------------------------------------------------------
// /hpc: the HPC Camp 2027 top-of-funnel page (Andy, 2 Dec 2026). Words for the key facts
// strip and the Q&A.
//
// EVERY ANSWER IS A FACT ALREADY ON THE SITE. Each one names its source file. Do not add an
// answer that isn't in one of these (supervision ratios, phones, room sharing, refunds beyond
// the terms page are NOT stated anywhere, so they are not answered here: "We'll cover this at
// the Info Night, or ask us below"):
//   src/lib/hpcCamp2027.js                          prices, plans, dates (the checkout's rules)
//   src/components/india-tour-2026/ITTerms.jsx      /tours/terms
//   src/components/india-tour-2026/ITPricing.jsx    /tours prices, included, also needed
//   src/components/india-tour-2026/itCopy.js        /tours copy (dates, packing, Sept 2026 plan)
//   src/components/india-tour-2026/ITCoaching.jsx   /tours coaches
//   src/lib/hpcInfoNight.js                         info night topics (COVER)
// Prices are never typed in: they come from plansFor() so they change by themselves on 1 January.
// Language (Andy): neutral, for players aged 12–24 AND parents. Never "your child".
// ---------------------------------------------------------------------------

import {
    plansFor, priceTier, headline, money, dueLabel, KIT_PRICES, DEPOSIT, REFUND_NOTE, TERMS_ROUTE, TOUR_DATES_LABEL,
} from '../../lib/hpcCamp2027.js';
import { SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact.js';

// /tours is the one page (Andy, 2 Dec 2026); /hpc and /hpc-camp redirect there.
export const HUB_ROUTE = '/tours';
export const BOOK_HREF = '/tours#register';
// /tours has the prices section at id="pricing" (there is no #prices).
export const PRICES_HREF = '/tours#pricing';
export const HEADLINE = 'Where IPL stars train.';
export const SUBLINE = `Rajasthan Royals High Performance Centre Camp · Nagpur, India · ${TOUR_DATES_LABEL} · Players aged 12–24`;
// Smooth-scroll to a section of /hpc.
export const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export const COVER_FALLBACK = 'We’ll cover this at the Info Night, or ask us below.';

// Info night hosts, titles as on the Coaches page (same as ITInfoNightPage).
export const HOSTS = [
    { name: 'Andy Crook', role: 'Academy Director', img: '/assets/coaches/andy-crook-leader-v3.jpg' },
    { name: 'Alex Lewis', role: 'Director of Cricket · Academy Head Coach', img: '/assets/coaches/alex-lewis-v2.jpg' },
];

export const VIDEO = {
    short: { src: '/tours/hpc-promo-15s.mp4', poster: '/tours/hpc-promo-15s.jpg' },
    full: { src: '/tours/hpc-promo-9x16.mp4', poster: '/tours/hpc-promo-9x16.jpg', label: 'Watch the full film (48s)' },
};

// "From $6,489": Academy members, pay in full. Null once bookings close.
export function priceLine(now = new Date()) {
    const tier = priceTier(now);
    if (tier === 'closed') return null;
    const member = plansFor({ member: true, now })[0];
    const standard = plansFor({ member: false, now })[0];
    return {
        tier,
        from: headline(member.totalCents),
        everyoneElse: headline(standard.totalCents),
        note: tier === 'early' ? 'Academy members, pay in full, Early Bird' : 'Academy members, pay in full',
    };
}

const kitFull = (p) => money(3 * p.shirt + 2 * p.shorts + p.cap);

// The plans on offer right now, in words, from the same rules the checkout charges.
function plansAnswer(now) {
    const plans = plansFor({ member: true, now });
    const out = [];
    for (const p of plans) {
        const later = p.schedule.slice(1);
        if (p.id === 'full') out.push('Pay in full: one payment when you book.');
        if (p.id === 'half') out.push(`50% now, 50% later: half when you book, the rest on ${dueLabel(later[0].due)}.`);
        if (p.id === 'instalments') {
            out.push(`Pay over time (Early Bird only): ${money(DEPOSIT * 100)} when you book, ${money(later[0].cents)} on ${dueLabel(later[0].due)}, then two equal payments on ${dueLabel(later[1].due)} and ${dueLabel(later[2].due)}. It costs the same as paying in full.`);
        }
    }
    return out;
}

// 12 questions families ask. `source` is for the team, never shown.
export function faq(now = new Date()) {
    const tier = priceTier(now);
    const price = priceLine(now);
    const early = tier === 'early';
    return [
        {
            id: 'who',
            q: 'Who is it for?',
            a: [
                'Cricketers aged 12 to 24. Players must be 12 or older on 27 March 2027, when the camp starts.',
                'Academy members and players new to the Academy are both welcome. Players and parents are welcome at the Info Night.',
            ],
            source: 'ITTerms.jsx (Age and supervision); ITPricing.jsx ("New to the Academy"); src/lib/hpcInfoNight.js (ages 12–24)',
        },
        {
            id: 'travel-with',
            q: 'Who travels with the players?',
            a: [
                'Players travel and stay with Academy coaches the whole time.',
                'Safety and supervision is one of the things we go through at every Info Night, or ask us below.',
            ],
            source: 'ITTerms.jsx (Age and supervision); src/lib/hpcInfoNight.js COVER',
        },
        {
            id: 'parents',
            q: 'Do parents need to travel?',
            a: ['No. Parents don’t travel with the tour: players travel with Academy coaches.'],
            source: 'ITTerms.jsx (Age and supervision); itCopy.js hero.eligibility',
        },
        {
            id: 'included',
            q: 'What’s included?',
            a: [
                'Return flights, 13 nights at the Rajasthan Royals High Performance Centre in Nagpur, meals, and daily coaching and training at the centre. Everything is on site: you live, eat, train and recover inside the centre.',
            ],
            source: 'ITTerms.jsx (What’s included); ITPricing.jsx INCLUDED; itCopy.js HOME_COPY',
        },
        {
            id: 'not-included',
            q: 'What isn’t included?',
            a: [
                `Royals training kit (required): we recommend 3 training shirts, 2 shorts and a cap, ${kitFull(KIT_PRICES.member)} at the player price, which everyone pays. Add it when you book, or pay for it later, before the tour.`,
                'Travel insurance that covers playing cricket (compulsory).',
                'A passport valid for at least 6 months after you return, and an Indian visa.',
                'Whites, spikes and your own cricket gear. Optional day tours are paid extras, confirmed closer to the time.',
            ],
            source: 'ITTerms.jsx (kit, insurance, players bring, day tours); ITPricing.jsx (Also needed); itCopy.js PACKING_COPY (passport, visa)',
        },
        {
            id: 'cost',
            q: 'How much does it cost?',
            a: price
                ? [
                    `From ${price.from} for Academy members paying in full${early ? ' at the Early Bird price' : ''}. Everyone else from ${price.everyoneElse}. Members save $500 on every option.${early ? ` Secure your spot for as little as ${money(DEPOSIT * 100)} today and keep the Early Bird price.` : ''}`,
                    'Members are players who did the Elite Program, Power Game Pre-Season or the Nagpur High Performance Camp in 2026, or who are in one of our Performance Squads now.',
                ]
                : ['Bookings for this camp have closed.'],
            link: price ? { href: PRICES_HREF, label: 'See every price' } : null,
            source: 'src/lib/hpcCamp2027.js plansFor(); ITTerms.jsx (Member pricing); ITPricing.jsx',
        },
        {
            id: 'plans',
            q: 'How do the payment plans work?',
            a: tier === 'closed'
                ? ['Bookings for this camp have closed.']
                : [
                    ...plansAnswer(now),
                    'We email you a secure payment link before each date. Nothing is taken automatically.',
                ],
            source: 'src/lib/hpcCamp2027.js plansFor(); ITTerms.jsx (Later payments)',
        },
        {
            id: 'early-bird',
            q: 'When does the Early Bird end?',
            a: early
                ? [
                    'At 11:59pm on 31 December 2026, Melbourne time. From 1 January 2027 every price goes up $500 and the $499 option is no longer offered.',
                    'Bookings close at 11:59pm on 5 March 2027.',
                ]
                : ['The Early Bird ended on 31 December 2026. Bookings close at 11:59pm on 5 March 2027, Melbourne time.'],
            source: 'ITTerms.jsx (Early Bird; Bookings close); src/lib/hpcCamp2027.js EARLY_BIRD_ENDS, BOOKINGS_CLOSE',
        },
        {
            id: 'refunds',
            q: 'What if we can’t go after booking?',
            a: [`The price is fixed when you book. ${early ? REFUND_NOTE : 'Payments are non-refundable, except where the law requires otherwise. If we can’t run the camp, you get a full refund.'} The full tour terms are on one page.`],
            link: { href: TERMS_ROUTE, label: 'Read the tour terms' },
            source: 'ITTerms.jsx (Price and refunds)',
        },
        {
            id: 'day',
            q: 'What happens on a typical day?',
            a: [
                'The 2027 plan isn’t set yet. It’s two weeks, longer than our first tour, so its plan will be different.',
                'On our first tour, in September 2026, mornings built the skill, afternoons applied it in the nets and in the middle, and evenings covered the things that keep a player on the field, like injury management, the mental side and nutrition. We’ll walk through a day at the Info Night.',
            ],
            source: 'itCopy.js pricing.itineraryLead + itineraryDays (September 2026), SEPTEMBER_COPY.dayByDayLead',
        },
        {
            id: 'coaches',
            q: 'Who coaches?',
            a: [
                'Royals coaches at the Rajasthan Royals High Performance Centre. On our first tour in September 2026 the sessions were run by Royals coaches including Sid Lahiri and Romi Bhinder, the Royals team manager, who lives at the centre and trains the Royals players there all year.',
                'Who coaches the 2027 tour is not set yet. Players travel with Academy coaches.',
            ],
            link: { href: '/tours#coaching', label: 'Meet the September 2026 coaches' },
            source: 'ITCoaching.jsx; itCopy.js hero.lead ("coached by Royals staff")',
        },
        {
            id: 'talk',
            q: 'Can I talk to someone first?',
            a: [
                `Yes. Join a free Info Night with Andy Crook and Alex Lewis, ask us below, text ${SMS_DISPLAY} or email ${INFO_EMAIL}.`,
            ],
            source: 'src/lib/hpcInfoNight.js HOST; src/lib/academyContact.js',
        },
    ];
}

// Words that must never appear on the page (Andy's language rules). Checked by the test.
export const BANNED_PHRASES = [/your child/i, /parent info night/i, /\bwebinar\b/i, /limited (places|spots)/i, /spots? left/i];
