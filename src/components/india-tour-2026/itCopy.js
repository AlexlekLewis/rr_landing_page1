// ---------------------------------------------------------------------------
// India Tour — page copy, in two reading levels. One upcoming tour:
// arrive 27 March 2027, depart 10 April 2027 (Andy, 1 Dec 2026). The late
// December 2026 – early January 2027 tour was dropped from the page (Nov 2026).
//
//   simple   : *** THE LIVE COPY — Alex picked this one, 5 Aug 2026. ***
//              Written so a 10-year-old can read it and a busy parent can scan
//              it in about twenty seconds. Short sentences, one idea each,
//              common words, the point first. Same facts, same value — only
//              the language changes. Nothing is dumbed down or dropped.
//   standard : the club voice. Full sentences, adult reader. Kept for
//              comparison and in case we want it back.
//
// The public URL with no parameter gets `simple`. ?read=standard shows the club
// voice; ?read=simple forces simple. When either parameter is present a small
// toggle appears so the two can still be compared side by side.
//
// THE TOURS AND THE PRICE LIVE HERE ONCE. The hero, the pricing section and the
// form all read them, so nothing can be updated in one place and stale in another.
// ---------------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { priceTier } from '../../lib/hpcCamp2027';

// Shown only while the Early Bird runs, so nothing on /tours advertises it after 31 December 2026.
const EARLY = priceTier() === 'early';
const EARLY_LINE_SHORT = EARLY ? ' Early Bird prices until 31 December 2026.' : '';
const EARLY_LINE = EARLY ? ' Early Bird prices end 31 December 2026; from 1 January, prices go up by at least $500.' : '';

// The upcoming tour to the Rajasthan Royals High Performance Centre in Nagpur.
// Exact dates are NOT set, so the tour is named by its window and never by a date.
// The late December 2026 – early January 2027 tour ('2026-12-late-dec-jan') was
// removed from the page in November 2026; its id stays in api/sync-program-signups.js
// so families who already registered against it still read correctly. `id` is what the form stores in
// applications.tour_interest: keep the ids stable once families have registered
// against them, because staff filter on them.
// The dates (Andy, 1 Dec 2026): arrive 27 March 2027, depart 10 April 2027.
// 13 nights, during the IPL season (subject to flights). The page calls it "two weeks".
export const TOUR_ARRIVE = '27 March 2027';
export const TOUR_DEPART = '10 April 2027';
export const TOUR_DATES = '27 March \u2013 10 April 2027';
export const TOUR_NIGHTS = 13;

// Andy, 1 Dec 2026: players must be at least 12 when the tour starts, and parents
// cannot travel. The form refuses a player under 12 on TOUR_START_ISO.
export const MIN_AGE = 12;
export const TOUR_START_ISO = '2027-03-27';
export const TOUR_LENGTH_DAYS = 15;

// id kept as '2027-04-april': families have registered against it.
export const TOURS = [
    { id: '2027-04-april', window: TOUR_DATES },
];

// Estimated price per player (Alex, 29 Sep 2026). It is an ESTIMATE and
// the page always says so: the exact price, and what it includes, are confirmed in
// writing before anyone commits. Don't say what it covers (flights, accommodation,
// meals…) until Alex has confirmed it.
// Changed from $7,000 to $6,000 at the bottom of the range (Andy, 10 Nov 2026).
// Andy, 23 Nov 2026: budget approximately $6,000 to $7,000 per player; final price
// and dates to be confirmed. (Was $6,000–$8,000, and before that $7,000–$8,000.)
export const PRICE_ESTIMATE_AUD = { min: 6000, max: 7000 };

// What the price covers is not confirmed yet, so the pricing section shows a
// "confirmed with the price" note instead of an inclusions list. The `included`
// and `notIncluded` lists below describe the SEPTEMBER 2026 camp (seven nights,
// six coaching days) and are kept only as the record. When Alex confirms what the
// new tours include, rewrite those lists for the new tours FIRST, then set this true.
export const INCLUSIONS_CONFIRMED = false;

// History: the September 2026 camp (19–26 Sep, now run) cost $2,100 for academy
// players and $2,700 for players new to us, both incl GST, plus flights booked
// through a group link. Those prices must not be shown for the new tours.

// "Does your player already train with us?" The form still asks, as a plain
// question with no price attached, and the answer is stored as a label.
export const PLAYER_TYPE_KEYS = ['royals_program', 'external'];

// Master switch for the page. 'open' takes expressions of interest; 'closed'
// shuts the form, drops the register CTAs and shows the closed notice.
//
// From 27 Sep 2026 the page took interest with no dates at all. From 29 Sep 2026
// it names the upcoming tour(s) by window (see TOURS). There is still no
// deadline and no clock. The September 2026 camp's registrations closed on 12 Aug 2026.
export const TOUR_STATUS = 'open';

// Optional deadline for a dated registration window; the hero clock reads it.
// null = no deadline and no clock (a standing expression of interest). To run a
// window again, set an absolute instant such as '2026-08-12T23:59:00+10:00'.
export const REGISTRATIONS_CLOSE_AT = null;

// The official camp document, served from /public. The one we have is the
// September 2026 booklet (its PDF title says so), so the time-neutral page does
// not offer it. The hero and itinerary show the download only when this is set.
// When a dateless version exists, set it back to the same shape:
//   { href: '/rra-high-performance-camp-2026.pdf',
//     filename: 'RRA High Performance Camp 2026.pdf', sizeLabel: '26 MB' }
// (26 MB is a lot on mobile data, so keep the size on the page.)
export const CAMP_PDF = null;

// Players the Rajasthan Royals High Performance Centre is documented as having
// developed. Jaiswal / Jurel / Parag are sourced to Forbes India's
// reporting on the centre; Sooryavanshi and Pretorius come from the camp document.
// Do NOT add a name here without a source — this is public, about real people.
// Sanju Samson was removed (Nov 2026): he no longer plays for the Royals.
export const PRODUCED_HERE = [
    { name: 'Yashasvi Jaiswal', note: 'India Test opener' },
    { name: 'Dhruv Jurel', note: 'India wicketkeeper-batter' },
    { name: 'Riyan Parag', note: 'India international' },
    { name: 'Vaibhav Sooryavanshi', note: 'discovered at the centre' },
    // Brijesh Sharma: discovered at the centre (Andy, 10 Nov 2026).
    { name: 'Brijesh Sharma', note: 'discovered at the centre' },
    { name: 'Luhan-dre Pretorius', note: 'Royals top order' },
];

export const fmtAUD = (n) => `$${Number(n).toLocaleString('en-AU')}`;
// "$6,000–$7,000" — en dash, both sides signed so neither number reads as a total.
export const fmtRangeAUD = (r) => `${fmtAUD(r.min)}–${fmtAUD(r.max)}`;

// --- the new sections (Nov 2026) --------------------------------------------
// Written once in plain English and used by both reading levels.

const VIDEOS_COPY = {
    eyebrow: 'Watch',
    heading: 'Inside The',
    headingAccent: 'Rajasthan Royals HPC',
    lead: 'Hear from the coaches and see what training with the Royals looks like.',
    carouselLabel: 'Videos',
    prevLabel: 'Previous video',
    nextLabel: 'Next video',
};

// Andy, 2 Dec 2026: the 20-slide HPC carousel sits straight under the hero and
// replaces "What You Take Home". The theme line is "Change your game, change your
// life"; keep using the word "experience".
const INSIDE_COPY = {
    eyebrow: 'Change Your Game. Change Your Life.',
    heading: 'The Royals',
    headingAccent: 'Experience',
    lead:
        'Swipe through two weeks at the Rajasthan Royals High Performance Centre: where you ' +
        'stay, where you train and the coaches you learn from.',
    carouselLabel: 'Inside the Rajasthan Royals High Performance Centre Camp',
    prevLabel: 'Previous slide',
    nextLabel: 'Next slide',
};

// Quote bands between sections (Andy, 2 Dec 2026: "use some of the inspiring quotes
// in different places").
const QUOTES = {
    iplStars: {
        line: 'Where IPL stars train.',
        accent: 'For two weeks, so do you.',
    },
    changeYourGame: {
        line: 'Change your game.',
        accent: 'Change your life.',
        sub: 'An experience of a lifetime, at the home of the Rajasthan Royals.',
    },
};

// The home of the Royals (Andy's words, 10 Nov 2026), with the HPC promo video.
// Andy, 1 Dec 2026: frame it as a truly immersive experience: the home of the
// Royals' performance and cricket side, steeped in history, with everything on site.
// "This is almost one of the great cricket experiences in the world."
const HOME_COPY = {
    eyebrow: 'A Truly Immersive Experience',
    heading: 'Step Into The Home Of The',
    headingAccent: 'Rajasthan Royals',
    paragraphs: [
        'The Rajasthan Royals High Performance Centre is the home of the Royals\u2019 performance ' +
            'and cricket side, and it is steeped in history. It is where aspiring Royals players ' +
            'trial for the franchise, and where Brijesh Sharma and Vaibhav Sooryavanshi were discovered.',
        'For two weeks, it is your home too. You live, eat, train and recover inside it. Everything ' +
            'is on site, so nothing else is required.',
        'It is one of the great cricket experiences in the world.',
    ],
    onSiteHeading: 'Everything Is On Site',
    onSite: [
        { title: 'The hotel', body: 'Stay right where you train.' },
        { title: 'Restaurant and Royals Cafe', body: 'Eat under a wall of Royals legends.' },
        { title: 'The IPL trials ground', body: 'Where future Royals are found.' },
        { title: 'Pitches for every scenario', body: 'Superb turf for every match situation.' },
        { title: 'Turf nets', body: 'Ball after ball, session after session.' },
        { title: 'Gym and recovery', body: 'Train hard. Recover like a pro.' },
        { title: 'The Royals change room', body: 'Sit where the Royals sit.' },
        { title: 'The Royals museum', body: 'The club\u2019s history, up close.' },
    ],
    video: {
        src: '/tours/hpc-home-of-the-royals.mp4',
        poster: '/tours/hpc-home-of-the-royals.jpg',
        title: 'The Rajasthan Royals High Performance Centre',
    },
};

// Andy, 1 Dec 2026: kit is NOT in the tour price; Royals kit is worn every day (recommended
// amounts, player price for everyone, buy now or before the tour: Andy, 10 Dec 2026). Players also bring whites, spikes and their own insurance.
const PACKING_COPY = {
    eyebrow: 'Before You Go',
    heading: 'What To',
    headingAccent: 'Bring',
    lead: 'Pack these and you are ready for two weeks at the Rajasthan Royals High Performance Centre.',
    groups: [
        {
            title: 'Royals Academy kit',
            note: 'Required, and worn every day of the tour. Not included in the tour price. Everyone pays the player price: add it when you book, or pay for it later, before the tour.',
            items: ['3 training shirts', '2 pairs of training shorts', '1 Royals Academy cap'],
        },
        {
            title: 'Cricket gear',
            note: 'For training and a possible match on turf.',
            items: [
                'A set of whites for a possible match',
                'Spikes',
                'Your own bat, pads, gloves, helmet and protective gear',
            ],
        },
        {
            title: 'Travel essentials',
            note: 'Sort these out well before you fly.',
            items: [
                'Passport, valid for at least 6 months after you return',
                'Indian visa',
                'Any medication you take, with a doctor\u2019s letter',
                'Sunscreen and a water bottle: it is hot in Nagpur',
            ],
        },
    ],
    insuranceTitle: 'Travel insurance is compulsory',
    insuranceBody:
        'Every player must have their own travel insurance that covers playing cricket, including ' +
        'injury, medical treatment and getting home, as well as cancellation and lost luggage. ' +
        'Injuries and other issues can happen, so check your policy covers sport before you book it.',
};

const SEPTEMBER_COPY = {
    eyebrow: 'September 2026',
    heading: 'Our First Tour,',
    headingAccent: 'In Pictures',
    lead:
        'In September 2026 our first touring group spent a week at the Rajasthan Royals High ' +
        'Performance Centre. This is what your days could look like.',
    stats: [
        { value: '7', label: 'nights at the centre' },
        { value: '6', label: 'full coaching days' },
        { value: '1', label: 'match on turf' },
        { value: '1', label: 'incredibly immersive Royals experience' },
    ],
    dayByDayShow: 'See the day-by-day plan',
    dayByDayHide: 'Hide the day-by-day plan',
    dayByDayLead:
        `The September 2026 plan. The 2027 tour (${TOUR_DATES}) is longer, at two weeks, so its ` +
        'plan will be different.',
    closeLabel: 'Close',
    prevLabel: 'Previous photo',
    nextLabel: 'Next photo',
    carouselLabel: 'Photos from our September 2026 tour',
};

// --- standard -------------------------------------------------------------

const STANDARD = {
    packing: PACKING_COPY,
    home: HOME_COPY,
    videos: VIDEOS_COPY,
    inside: INSIDE_COPY,
    quotes: QUOTES,
    september: SEPTEMBER_COPY,

    hero: {
        badge: 'Expressions Of Interest Open',
        h1: 'Rajasthan Royals High Performance',
        h1Accent: 'Centre Camp',
        kicker: 'Rajasthan Royals Academy Melbourne',
        comingSoon: 'Now Booking',
        comingSoonAction: 'Book Now',
        comingSoonLabel: TOUR_DATES,
        dateline: 'Nagpur, India · Two\u00a0Weeks',
        toursLabel: 'The tour',
        tourLength: `Two weeks \u00b7 ${TOUR_NIGHTS} nights`,
        eligibility: 'For players aged 12 and over. Parents do not travel: players travel with Academy coaches.',
        photoTag: 'Nagpur · September 2026',
        toursNote:
            `Arrive ${TOUR_ARRIVE}, depart ${TOUR_DEPART}.${EARLY_LINE_SHORT}`,
        lead:
            'This is an incredible opportunity to build your skillset in the Rajasthan Royals ' +
            'environment during the IPL season. ' +
            'From 27 March to 10 April 2027 you live and train at the Rajasthan Royals High ' +
            'Performance Centre in Nagpur, coached by Royals staff, and come home a more complete ' +
            'cricketer.',
        priceLabel: 'Estimated price',
        priceUnit: 'per player',
        priceNote:
            `For the two-week tour, ${TOUR_DATES}. This is an estimate, not a final price: ` +
            'before anyone commits, we confirm in writing the exact price and exactly what it includes.',
        seePrice: 'How the price works',
        downloadLabel: 'Download the camp document',
        downloadSub: (size) => `PDF, ${size} — the full programme, coaches and itinerary`,
        cta: 'Book Now',
        countdownLabel: 'Registrations close in',
        countdownUnits: { days: 'Days', hours: 'Hrs', minutes: 'Mins', seconds: 'Secs' },
        countdownNote:
            'Once the clock runs out we close the list and write to everyone who registered.',
        ctaAfterCoaches: {
            heading: 'Book Your Place',
            body: `${TOUR_DATES}.${EARLY_LINE} Academy members save $500.`,
        },
        ctaAfterPricing: {
            heading: 'Ready to put your player forward?',
            body: 'Register your interest and we will write to you with the exact price, what it includes, and whether your player has a place.',
        },
        closedBadge: 'Applications Closed',
        closedHeading: 'Applications for this tour have closed',
        closedBody:
            'This Rajasthan Royals High Performance Centre Camp is now closed to new applications, and our ' +
            'coaches are confirming the touring squad. A new tour will be announced shortly.',
        closedNext: 'New tour announcement coming soon.',
        countdownClosed: 'Applications for this tour have closed.',
        countdownClosedNote:
            'If you still want to be considered, email info@rramelbourne.com and we will tell you ' +
            'whether any places are left.',
    },

    pricing: {
        eyebrow: 'What It Costs',
        heading: `Budget Approximately ${fmtRangeAUD(PRICE_ESTIMATE_AUD)}`,
        headingAccent: 'Per Player',
        intro:
            `Budget for approximately ${fmtAUD(PRICE_ESTIMATE_AUD.min)} to ${fmtAUD(PRICE_ESTIMATE_AUD.max)} ` +
            `per player for the two-week tour (${TOUR_DATES}), with the final price to be confirmed. ` +
            'Before anyone commits, we confirm in writing the exact price and exactly what it includes.',
        includesEyebrow: 'What the price includes',
        includesHeading: 'Not Confirmed Yet',
        includesBody:
            'When we confirm the price for a tour, we will set out in writing exactly what it covers, ' +
            'including whether flights are part of it, and anything you would need to pay for yourself. ' +
            'You will have all of it before you decide.',

        pillarsEyebrow: 'Beyond The Boundary',
        pillarsHeading: 'What A Professional',
        pillarsHeadingAccent: 'Set-Up Covers',
        pillarsLead:
            'A professional set-up coaches more than batting. The plan for our first tour, in September ' +
            '2026, covered these four alongside the cricket.',
        pillars: [
            { title: 'Physical', body: 'Strength and conditioning, injury management, and physio-led rehabilitation fundamentals.' },
            { title: 'Mental', body: 'Focus, resilience, and handling match-day pressure under competitive stress.' },
            { title: 'Nutritional', body: 'Professional education on hydration, pre-game fuelling and recovery diets.' },
            { title: 'Tactical', body: 'Match awareness and game plans, with feedback from the coaches.' },
        ],

        // The day-by-day below is the September 2026 camp's plan, shown as a guide to
        // what a tour at the centre involves. The new tours are longer, so it is
        // labelled as last time's plan, not as theirs.
        itineraryEyebrow: 'September 2026',
        itineraryHeading: 'Our First Tour,',
        itineraryHeadingAccent: 'Day By Day',
        itineraryLead:
            'This was the day-by-day plan for our first tour, in September 2026: six full coaching days ' +
            'between arrival and departure. Mornings built the skill, afternoons applied it, and evenings ' +
            'covered the things that keep a player on the field. The 2027 tour is longer, at two ' +
            'weeks, so its plan will be different.',
        itineraryDays: [
            { when: 'Arrival day', title: 'Arrival', body: 'Land in Nagpur, get picked up, and settle in at the centre. Welcome and orientation.' },
            { when: 'Day 1', title: 'Foundation', body: 'Morning: skill work across batting, bowling and fielding with the Royals coaches. Evening: physio-led injury management.' },
            { when: 'Day 2', title: 'Nets & Skill', body: 'Morning: technical batting and bowling drills, plus core fielding. Afternoon: extended net sessions against varied bowling. Evening: mental strength session one — focus, confidence and handling pressure.' },
            { when: 'Day 3', title: 'Centre Wicket', body: 'Morning: warm-up, skill reinforcement and match-situation fielding. Afternoon: structured centre-wicket practice in a game-like environment. Evening: nutrition and hydration.' },
            { when: 'Day 4', title: 'Centre Wicket', body: 'A second full day in the middle, building on day three under direct coach guidance.' },
            { when: 'Day 5', title: 'Match Day', body: 'Morning: a practice match on turf wickets. Afternoon: post-match feedback and skill work. Evening: mental strength session two — game pressure and decision-making.' },
            { when: 'Day 6', title: 'Closing', body: 'Morning: a light optional net session. Afternoon: group reflection on the week. Evening: closing huddle.' },
            { when: 'Departure day', title: 'Departure', body: 'Farewell and transfer back to Nagpur airport for the flight home.' },
        ],
        includedHeading: 'What your fee covers',
        includedNote: 'Identical for both prices. Once you are in Nagpur, everything below is already paid for.',
        included: [
            {
                title: 'Seven nights inside the Rajasthan Royals High Performance Centre',
                body:
                    'Shared air-conditioned rooms inside the Rajasthan Royals High Performance Centre in ' +
                    'Nagpur. You fly in the day before camp starts, train across six full camp days, and ' +
                    'fly home the day after the last one.',
            },
            {
                title: 'All meals, every day',
                body:
                    'Breakfast, lunch, evening refreshments and dinner, plus drinking water and sports ' +
                    'drinks. You do not need to budget for food while you are there.',
            },
            {
                title: 'Six full days of coaching',
                body:
                    'Turf nets, centre-wicket practice, a practice match on turf, and full use of the ' +
                    'training grounds, gym and indoor facilities.',
            },
            {
                title: 'The resident Royals coaching team',
                body:
                    'Sid Lahiri, Head of International Player Development and Performance Coach at the ' +
                    'Rajasthan Royals, leads the camp. ' +
                    'Batting and leadership with Romi Bhinder — the Rajasthan Royals team manager, who ' +
                    'lives at the centre and trains the Royals players there all year round — and with ' +
                    'Faiz Fazal, a former India international and Ranji Trophy-winning captain. ' +
                    'Somi Bhinder, a resident coach at the centre. Mental ' +
                    'performance with Dr Neeta Adhau.',
            },
            {
                // Andy, 1 Dec 2026: players were NOT filmed or assessed, and no written plan
                // was given. Never claim either.
                title: 'Coaching in every session',
                body:
                    'Royals coaches work with your player in the nets and in the middle throughout the camp.',
            },
            {
                title: 'The full pro support team',
                body:
                    'Strength and conditioning with Raccalerate (Chennai), physio-led injury management, ' +
                    'two mental performance sessions with Dr Neeta Adhau, and nutrition and hydration ' +
                    'education.',
            },
            {
                title: 'Recovery and downtime',
                body: 'Use of the recovery facilities and pool, and the indoor recreation rooms between sessions.',
            },
            {
                title: 'All transport once you land',
                body:
                    'Nagpur airport pick-up and drop-off, and the daily shuttle between the accommodation ' +
                    'and the grounds. Six items of laundry per player are included too.',
            },
        ],

        notIncludedHeading: 'What it does not cover',
        notIncludedNote: 'So there are no surprises later, here is everything you pay for separately.',
        notIncluded: [
            'Flights — see the flights section above; we book these together as a squad',
            'Passport and Indian visa — every traveller needs both, and you pay for your own',
            'Travel insurance — you must have this in place before departure',
            'Vaccinations or any medical costs',
            'Personal spending money and souvenirs',
            'Extra laundry beyond the six items included',
        ],

        howHeading: 'What happens next',
        steps: [
            'Register your interest using the form below. There is nothing to pay today: at this stage we are only collecting enquiries, and registering does not commit you to anything.',
            'We write to you with the exact price, exactly what it includes, and whether your player has a place in the touring squad.',
            'Nothing is booked and nothing is paid until you have all of that in writing and tell us you want the place.',
        ],
    },

    form: {
        badge: 'Expression of Interest',
        heading: 'Register Your',
        headingAccent: 'Interest',
        lead:
            'Add a few quick details and we will write to you with the final price and everything ' +
            'else you need to know.',
        toursHeading: 'The Tour',
        toursLead: `Arrive ${TOUR_ARRIVE}, depart ${TOUR_DEPART}. Players must be 12 or older by ${TOUR_ARRIVE}. Parents do not travel: players travel with Academy coaches.`,
        minAgeError: `Players must be 12 or older by ${TOUR_ARRIVE}, when the tour starts.`,
        toursError: 'Please tick at least one tour.',
        playerTypeHeading: 'Does Your Player Train With Us Now?',
        playerTypeLead: 'Pick the one that describes your player.',
        playerTypeError: 'Please tell us which one describes your player.',
        playerTypes: {
            royals_program: {
                heading: 'Already Training With Us',
                who: 'Your player trains in a Rajasthan Royals Academy Melbourne program now.',
            },
            external: {
                heading: 'New To The Academy',
                who: 'Your player does not train in one of our programs at the moment.',
            },
        },
    },
};

// --- simple ---------------------------------------------------------------
// Grade 4–5 reading level. Short lines. The value still lands.

const SIMPLE = {
    packing: PACKING_COPY,
    home: HOME_COPY,
    videos: VIDEOS_COPY,
    inside: INSIDE_COPY,
    quotes: QUOTES,
    september: SEPTEMBER_COPY,

    hero: {
        badge: 'Now Taking Names',
        h1: 'Rajasthan Royals High Performance',
        h1Accent: 'Centre Camp',
        kicker: 'Rajasthan Royals Academy Melbourne',
        comingSoon: 'Now Booking',
        comingSoonAction: 'Book Now',
        comingSoonLabel: TOUR_DATES,
        dateline: 'Nagpur, India · Two\u00a0Weeks',
        toursLabel: 'The tour',
        tourLength: `Two weeks \u00b7 ${TOUR_NIGHTS} nights`,
        eligibility: 'For players aged 12 and over. Parents do not travel: players travel with Academy coaches.',
        photoTag: 'Nagpur · September 2026',
        toursNote:
            `Arrive ${TOUR_ARRIVE}, leave ${TOUR_DEPART}.${EARLY_LINE_SHORT}`,
        lead:
            'This is an incredible opportunity to build your skillset in the Rajasthan Royals ' +
            'environment during the IPL season. ' +
            'From 27 March to 10 April 2027 you live and train at the Rajasthan Royals High ' +
            'Performance Centre in Nagpur, coached by Royals staff. You come home a better ' +
            'cricketer.',
        priceLabel: 'Estimated price',
        priceUnit: 'per player',
        priceNote:
            `For the two-week tour, ${TOUR_DATES}. It is an estimate, not the final price. ` +
            'Before you say yes, we tell you the exact price and what it covers, in writing.',
        seePrice: 'More about the price',
        downloadLabel: 'Download the camp booklet',
        downloadSub: (size) => `PDF, ${size} — everything about the camp in one file`,
        cta: 'Book Now',
        countdownLabel: 'Sign-ups close in',
        countdownUnits: { days: 'Days', hours: 'Hrs', minutes: 'Mins', seconds: 'Secs' },
        countdownNote:
            'When the clock hits zero we shut the list and write to everyone who signed up.',
        ctaAfterCoaches: {
            heading: 'Book Your Place',
            body: `${TOUR_DATES}.${EARLY_LINE} Academy members save $500.`,
        },
        ctaAfterPricing: {
            heading: 'Want a spot?',
            body: 'Put your name down. We write back with the exact price, what it covers, and whether you have a spot.',
        },
        closedBadge: 'Applications Closed',
        closedHeading: 'Sign-ups for this tour are closed',
        closedBody:
            'You can no longer put your name down for this camp. We will announce a new tour soon.',
        closedNext: 'New tour announcement coming soon.',
        countdownClosed: 'Sign-ups for this tour are closed.',
        countdownClosedNote:
            'You can still email info@rramelbourne.com to ask if there are any spots left.',
    },

    pricing: {
        eyebrow: 'What It Costs',
        heading: `Budget Approximately ${fmtRangeAUD(PRICE_ESTIMATE_AUD)}`,
        headingAccent: 'Per Player',
        intro:
            `Budget for approximately ${fmtAUD(PRICE_ESTIMATE_AUD.min)} to ${fmtAUD(PRICE_ESTIMATE_AUD.max)} ` +
            `per player for the two-week tour (${TOUR_DATES}). The final price is to be confirmed. ` +
            'Before you say yes, we tell you the exact price and what it covers, in writing.',
        includesEyebrow: 'What the price covers',
        includesHeading: 'Not Set Yet',
        includesBody:
            'When we confirm the price for a tour, we tell you exactly what it covers. That includes ' +
            'whether the flights are part of it, and anything you would need to pay for yourself. You ' +
            'get all of it in writing before you decide.',

        pillarsEyebrow: 'More Than Cricket',
        pillarsHeading: 'What A Pro Set-Up',
        pillarsHeadingAccent: 'Works On',
        pillarsLead: 'A pro set-up works on more than your batting. The plan for our first tour, in September 2026, covered these four things.',
        pillars: [
            { title: 'Your body', body: 'Fitness training, and a physio to help prevent and fix niggles.' },
            { title: 'Your head', body: 'How to stay calm, focused and brave when the game gets tight.' },
            { title: 'Your food', body: 'What to eat and drink before you play, and after, so you recover.' },
            { title: 'Your game plan', body: 'How to read the game and plan your innings or your spell.' },
        ],

        // September 2026's plan, shown as a guide (see the note in STANDARD).
        itineraryEyebrow: 'September 2026',
        itineraryHeading: 'Our First Tour,',
        itineraryHeadingAccent: 'Day By Day',
        itineraryLead:
            'This was the plan for our first tour, in September 2026: six days of cricket between the ' +
            'day the team landed and the day it flew home. The 2027 tour is longer, two weeks, so ' +
            'its plan will be different.',
        itineraryDays: [
            { when: 'Arrival day', title: 'Arrive', body: 'Land in Nagpur, get picked up, settle in and meet everyone.' },
            { when: 'Day 1', title: 'First day', body: 'Morning: the coaches watch everyone bat, bowl and field. Evening: a physio session on how to avoid injuries.' },
            { when: 'Day 2', title: 'Nets', body: 'Morning: batting and bowling drills, plus catching and throwing. Afternoon: long net sessions against different bowlers. Evening: how to stay focused under pressure.' },
            { when: 'Day 3', title: 'Middle practice', body: 'Morning: warm-up and fielding in match situations. Afternoon: batting in the middle, like a real game. Evening: what to eat and drink.' },
            { when: 'Day 4', title: 'Middle practice', body: 'Another full day batting and bowling in the middle, with coaches watching every ball.' },
            { when: 'Day 5', title: 'Match day', body: 'Morning: a real match on grass. Afternoon: the coaches say what they saw. Evening: handling pressure in a game.' },
            { when: 'Day 6', title: 'Last day', body: 'Morning: an easy net for anyone who wants one. Afternoon: a group chat about the week. Evening: the closing huddle.' },
            { when: 'Going home', title: 'Fly home', body: 'Back to Nagpur airport for the flight home.' },
        ],
        includedHeading: 'What you get',
        includedNote: 'The same for both prices. Once you land, all of this is already paid for.',
        included: [
            {
                title: 'A bed for 7 nights',
                body:
                    'You share an air-conditioned room inside the Rajasthan Royals High Performance Centre. ' +
                    'You fly in the day before camp, train for six days, then fly home.',
            },
            {
                title: 'All your food',
                body: 'Breakfast, lunch, dinner and snacks. Water and sports drinks too. You bring no food money.',
            },
            {
                title: '6 days of coaching',
                body: 'Nets, practice in the middle, and one real match on grass. Plus the gym and indoor courts.',
            },
            {
                title: 'Top coaches',
                body:
                    'Sid Lahiri is Head of International Player Development and Performance Coach at ' +
                    'the Rajasthan Royals. He runs the Royals academies around the world and leads the ' +
                    'camp. Romi ' +
                    'Bhinder is the Rajasthan Royals team manager — he lives at the centre and coaches ' +
                    'their players all year. Faiz Fazal played for India and captained a title-winning ' +
                    'team. Somi Bhinder is a resident coach at the centre. Dr Neeta Adhau helps you with the mental side.',
            },
            {
                title: 'Coaching every session',
                body: 'Royals coaches work with you in the nets and in the middle all camp.',
            },
            {
                title: 'A fitness and health team',
                body:
                    'Fitness coaches. A physio to keep you safe. Two sessions on staying calm under ' +
                    'pressure. And lessons on what to eat and drink.',
            },
            { title: 'Time to rest', body: 'A pool, recovery rooms, and indoor games between sessions.' },
            {
                title: 'All your travel there',
                body:
                    'We pick you up from the airport and drop you back. A bus takes you to the ground each ' +
                    'day. Six items of washing are done for you.',
            },
        ],

        notIncludedHeading: 'What you pay for yourself',
        notIncludedNote: 'So nothing surprises you later, here is the short list.',
        notIncluded: [
            'The flight — see above; we book the group together',
            'A passport and an India visa — everyone needs both',
            'Travel insurance — you must have this before you fly',
            'Any vaccinations or doctor costs',
            'Spending money and gifts',
            'Extra washing past the six items',
        ],

        howHeading: 'What happens next',
        steps: [
            'Fill in the form below. You pay nothing today. Right now we are just taking names.',
            'We write to you with the exact price, what it covers, and if you have a spot.',
            'Nothing is booked and nothing is paid until you have all of that in writing and say yes.',
        ],
    },

    form: {
        badge: 'Enquiry · No Payment Today',
        heading: 'Put Your Name',
        headingAccent: 'Down',
        lead:
            'Fill this in and we will ' +
            'get back to you with the price and everything else you need to know. You are not paying or ' +
            'promising anything yet.',
        toursHeading: 'The Tour',
        toursLead: `Arrive ${TOUR_ARRIVE}, leave ${TOUR_DEPART}. You must be 12 or older by ${TOUR_ARRIVE}. Parents do not come on the tour: players travel with Academy coaches.`,
        minAgeError: `Players must be 12 or older by ${TOUR_ARRIVE}, when the tour starts.`,
        toursError: 'Please tick at least one tour.',
        playerTypeHeading: 'Does The Player Train With Us Now?',
        playerTypeLead: 'Pick the one that fits the player.',
        playerTypeError: 'Please pick the one that fits the player.',
        playerTypes: {
            royals_program: {
                heading: 'Already With Us',
                who: 'The player trains with us now, in any of our programs.',
            },
            external: {
                heading: 'New To Us',
                who: 'The player does not train with us yet.',
            },
        },
    },
};

export const COPY = { standard: STANDARD, simple: SIMPLE };

export const getCopy = (simple) => (simple ? SIMPLE : STANDARD);

/**
 * Reading-level mode from the URL.
 *   (absent)       → SIMPLE (the live copy), and no toggle is shown to the public
 *   ?read=simple   → simple copy, with the review toggle
 *   ?read=standard → club-voice copy, with the review toggle
 * Returns { simple, showToggle, setMode }.
 */
export const useReadingMode = () => {
    const readParam = () => {
        if (typeof window === 'undefined') return null;
        const v = new URLSearchParams(window.location.search).get('read');
        return v ? v.toLowerCase() : null;
    };

    const [mode, setMode] = useState(readParam);

    useEffect(() => {
        const onPop = () => setMode(readParam());
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);

    const apply = (next) => {
        const url = new URL(window.location.href);
        url.searchParams.set('read', next);
        window.history.replaceState({}, '', url);
        setMode(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Simple is the default: only an explicit ?read=standard opts into the club voice.
    return { simple: mode !== 'standard', showToggle: mode !== null, setMode: apply };
};

/** "Does your player train with us now?" options, in the chosen reading level. */
export const getPlayerTypes = (copy) =>
    PLAYER_TYPE_KEYS.map((key) => ({ key, ...copy.form.playerTypes[key] }));
