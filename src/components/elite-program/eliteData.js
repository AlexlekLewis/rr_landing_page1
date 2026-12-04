// ─────────────────────────────────────────────────────────────
// ELITE PROGRAM 2027 — /elite-royals
//
// Every fact and every line of copy on the page lives here, so Andy or Alex can
// change one without touching the layout.
//
// LANGUAGE (Andy, 4 Dec 2026): use the same words as the Elite Program 2027 film from
// the Video Studio agent. The program is designed to create modern all-format players, not
// "just T20". The film's approved lines and on-screen words are reused here as written:
//   "One complete program, designed to create modern all-format players. 2026 set the
//    standard. 2027 will be our biggest program yet. Don't miss out."
//   Skills: POWER · 360 · SPEED · SPIN · FIELDING
//   Inside: INDIVIDUALISED SESSIONS · MEASURING IMPROVEMENT · MOVEMENT ANALYSIS ·
//           MATCH CENTRE · MATCHUPS 1V1 · 1V2 · 2V2 · NEUROVISION EYE TRAINING · PACE
//   End card: STARTS TUESDAY 13 APRIL 2027 · ELITE PROGRAM · 12 WEEKS · EARLY BIRD OFFER ·
//             SECURE YOUR PLACE NOW
// Quotes are captioned exactly as spoken in the film. Never "Finding a way to WIN from
// anywhere". Nothing about Mitch Clark / Paarl Royals until that news is public.
//
// DRAFT: this page is NOT approved.
// While DRAFT is true:
//   · a "Draft, awaiting approval" strip shows at the top,
//   · every fact marked `tbc: true` shows a small "to confirm" tag beside it,
//   · the sign-up form checks everything and shows the summary, but takes no
//     booking and no payment (BOOKINGS_OPEN).
// Nothing here goes live until Andy approves it in writing.
// ─────────────────────────────────────────────────────────────

export const ROUTE = '/elite-royals';
export const DRAFT = true;
// Flip only once the price, dates and venues are confirmed AND the bookings
// table, server checkout, confirmation page and Purchase pixel are in (CLAUDE.md).
export const BOOKINGS_OPEN = false;

export const PROGRAM = {
    name: 'Elite Program', // the film's end card (Andy, 3 Dec 2026: "just put the elite program")
    nameTbc: false,
    year: '2027',
    weeks: 12,
    start: 'Starts Tuesday 13 April 2027', // from the film's end card; session times per venue tbc
    startShort: 'Tue 13 April 2027',
    ages: 'Ages 8 and up', // tbc: range, and grouped by skill or age
    agesTbc: true,
    city: 'Melbourne',
};

export const CTA = 'Secure your place now'; // the film's end card (the early bird stays on this page, not in the film: Andy, 4 Dec 2026)

// Venues: only ones Andy has confirmed may be listed publicly.
export const VENUES = [
    { slug: 'mickleham', name: 'Mickleham', detail: 'Mickleham Indoor Sports Centre, Mickleham VIC 3064', tbc: true },
    { slug: 'ravenhall', name: 'Ravenhall', detail: 'M9 Cricket Centre, Ravenhall', tbc: true },
];

// PRICES, incl. GST. 2026 prices are confirmed; the 2027 standard price is not,
// so the page never says "save $X" until Andy sets it (Australian Consumer Law:
// a saving is only advertised against the price families will really pay later).
export const PRICE = {
    offer: 2995, // 2026 standard price, held for 2027 until the deadline
    standard2027: null, // tbc
};

export const OFFER = {
    live: true,
    badge: 'Early bird offer', // on the page only; Andy took it off the film's end card on 4 Dec 2026
    headline: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'Secure your place with the early bird offer and pay the 2026 price for 2027. After the early bird deadline the 2027 price applies.',
    deadline: '2026-12-24T23:59:00+11:00', // tbc: Andy sets the early bird deadline and terms
    deadlineLabel: 'midnight, Thursday 24 December 2026',
    deadlineShort: '24 Dec',
};
export const offerLive = (now = new Date()) => OFFER.live && now < new Date(OFFER.deadline);

export const money = (n) => `$${Number(n).toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0 })}`;

export const HERO = {
    eyebrow: 'Rajasthan Royals Academy Melbourne',
    // The film's approved line: "designed to create modern all-format players".
    title: ['Designed to create', 'modern all\u2011format', 'players.'], // non-breaking hyphen keeps "all-format" together
    accentWord: 1,
    sub: 'One complete program: 360 power hitting, speed, spin and fielding. This isn\u2019t just a coaching session. This is the Royals environment.',
    img: '/assets/elite-program/power-hit.webp',
    imgAlt: 'Elite Program batter finishing a lofted hit in the nets',
    imgPos: '40% 35%',
};

// PROMO CAROUSEL (the hero): one slide per part of the 12 weeks, like the home page banner
// (Andy, 4 Dec 2026: "so people can see the different bits that we actually do very
// clearly ... the good bits of this program"). Words are the film's. First slide = the <h1>.
export const PROMO_SLIDES = [
    {
        key: 'program', tab: 'Elite Program', h1: true, kicker: 'Rajasthan Royals Academy Melbourne · Elite Program 2027',
        title: ['Designed to create', 'modern all\u2011format', 'players.'], accent: 1,
        line: 'One complete program: 360 power hitting, speed, spin and fielding. This isn\u2019t just a coaching session. This is the Royals environment.',
        facts: 'Starts Tuesday 13 April 2027 · 12 weeks · Melbourne',
        img: '/assets/elite-program/power-hit.webp', alt: 'Elite Program batter finishing a lofted hit in the nets', pos: '40% 35%',
    },
    {
        key: '360', tab: '360 power hitting', kicker: 'Inside the 12 weeks · Power · 360',
        title: ['360', 'power hitting.'], accent: 1,
        line: 'Every part of the ground is a scoring area. Power is taught, and so is the reverse sweep. Now it is part of the game.',
        img: '/assets/elite-program/score-360-sweep.webp', alt: 'Batter down on one knee sweeping, the ball at the bat', pos: '55% 55%',
    },
    {
        key: 'speed', tab: 'Speed', kicker: 'Inside the 12 weeks · Speed',
        title: ['The game is', 'speed.'], accent: 1,
        line: 'Pace, with the speed gun on it. Fast-bowling workloads follow Cricket Victoria and Cricket Australia guidance.',
        img: '/assets/elite-program/bowler-delivery.webp', alt: 'Fast bowler at the point of delivery', pos: '55% 30%',
    },
    {
        key: 'spin', tab: 'Spin', kicker: 'Inside the 12 weeks · Spin',
        title: ['Bowl spin.', 'Play spin.'], accent: 1,
        line: 'The skills that take wickets and score runs in every format.',
        img: '/assets/elite-program/spin-delivery.webp', alt: 'Spin bowler at the top of his delivery', pos: '60% 30%',
    },
    {
        key: 'fielding', tab: 'Fielding', kicker: 'Inside the 12 weeks · Fielding',
        title: ['An outstanding', 'fielder.'], accent: 1,
        line: '\u201cThe number one thing is you\u2019ve got to be an outstanding fielder.\u201d Siddhartha Lahiri, Rajasthan Royals.',
        img: '/assets/elite-program/fielding-dive.webp', alt: 'Fielder diving full length to take a catch', pos: '50% 60%',
    },
    {
        key: 'match-centre', tab: 'Match Centre', kicker: 'Inside the 12 weeks · Match Centre · Matchups',
        title: ['Match Centre.', 'Matchups 1v1 · 1v2 · 2v2.'], accent: 1,
        line: 'Wagon wheels and match data from every session, and batter against bowler in match situations.',
        img: '/assets/elite-program/match-centre.webp', alt: 'Coach holding a tablet showing a player\u2019s wagon wheel in Match Centre', pos: '50% 60%',
    },
    {
        key: 'environment', tab: 'Royals environment', kicker: 'Inside the 12 weeks · Individualised sessions',
        title: ['This is the', 'Royals environment.'], accent: 1,
        line: 'Individualised sessions, measuring improvement and movement analysis, coached the Royals way.',
        img: '/assets/elite-program/coach-briefing.webp', alt: 'Coach briefing Elite Program players in the nets', pos: '40% 35%',
    },
];

// News & features strip (Andy, 4 Dec 2026: "so people can see ... what's happening").
export const NEWS = {
    eyebrow: 'News & features',
    title: ['What\u2019s happening at', 'the Academy'],
};

// The story, in the film's words. Quotes are exactly as spoken in the film.
export const STORY = {
    eyebrow: 'The game has changed',
    title: ['The game is power.', 'The game is speed.'],
    titleBy: 'Siddhartha Lahiri, Rajasthan Royals',
    body: [
        'Young players are walking into a different game. Players now need to play every format, in a modern way, here in Melbourne and around the world.',
        'The Elite Program is one complete program, designed to create modern all-format players.',
    ],
    quotes: [
        { text: 'When I was young, growing up playing cricket, reverse sweeps were never heard of.', by: 'Kumar Sangakkara', role: 'Director of Cricket, Rajasthan Royals' },
        { text: 'Now it is part of the game.', by: 'Alex Lewis', role: 'Director of Cricket, Royals Academy Melbourne' },
        { text: 'You have to be curious, curious and creative.', by: 'Kumar Sangakkara', role: 'Director of Cricket, Rajasthan Royals' },
    ],
    formats: ['T20', 'One-day', 'Multi-day', 'All formats'],
};

export const PROOF = [
    { big: 'Star Sports', label: 'As seen on Star Sports India' },
    { big: '12', label: 'weeks' },
    { big: '4 hrs', label: 'contact time a week', tbc: true },
    { big: '13 Apr', label: 'starts Tuesday 13 April 2027' },
];

// The five skills, named as on the film's skill cards: POWER · 360 · SPEED · SPIN · FIELDING.
// Heading: Andy, 30 Nov 2026 ("demands, not asks for").
export const PILLARS_HEADING = ['Five things the', 'modern', 'game demands.'];
export const PILLARS = [
    { key: 'power', title: 'Power.', body: 'Power is a skill, and it can be taught. Players learn where power comes from and how to use it, in every format.', img: '/assets/elite-program/power-hit.webp', alt: 'Elite Program batter finishing a lofted hit in lane one', pos: '40% 40%' },
    { key: '360', title: '360.', body: 'Every part of the ground is a scoring area. 360 power hitting: the reverse sweep, the sweep and the shots players need, and when to play them.', img: '/assets/elite-program/score-360-sweep.webp', alt: 'Elite Program batter down on one knee sweeping, the ball at the bat', pos: '50% 55%' },
    { key: 'speed', title: 'Speed.', body: 'Pace, with the speed gun on it. Fast-bowling workloads follow Cricket Victoria and Cricket Australia guidance.', img: '/assets/elite-program/bowler-delivery.webp', alt: 'Elite Program fast bowler at the point of delivery', pos: '55% 30%' },
    { key: 'spin', title: 'Spin.', body: 'Bowling spin, and playing it. The skills that take wickets and score runs in every format.', img: '/assets/elite-program/spin-delivery.webp', alt: 'Elite Program spin bowler at the top of his delivery', pos: '60% 30%' },
    { key: 'fielding', title: 'Fielding.', quote: 'The number one thing is you\u2019ve got to be an outstanding fielder.', quoteBy: 'Siddhartha Lahiri, Rajasthan Royals', body: 'Diving, catching and throwing, trained in every session.', img: '/assets/elite-program/fielding-dive.webp', alt: 'Elite Program fielder diving full length to take a catch', pos: '50% 60%' },
];

// Inside the program: the film's own labels (Andy, 3 Dec 2026: "Individualised Sessions
// should be the headline here", "Measuring Improvement should be the caption here",
// matchups are "1v1, 1v2, 2v2").
export const INSIDE = {
    title: 'This isn\u2019t just a coaching session.',
    titleAccent: 'This is the Royals environment.',
    intro: 'One complete program across 12 weeks.',
    pillars: [
        { name: 'Individualised sessions', body: 'Each player trains to their own plan.' },
        { name: 'Measuring improvement', body: 'Video and data show where each player is getting better.' },
        { name: 'Movement analysis', body: 'How each player moves, batting, bowling and fielding.' },
        { name: 'Match Centre', body: 'Wagon wheels and match data from every session.' },
        { name: 'Matchups 1v1 · 1v2 · 2v2', body: 'Batter against bowler, in match situations.' },
        { name: 'Neurovision eye training', body: 'Priming the eyes to pick up the ball better.' },
    ],
    takeaways: {
        title: 'What every player takes away',
        items: ['A development plan', 'Their own data from the program', 'Video of their batting and bowling'],
        note: 'Bat data recorded with Str8bat.',
        noteTbc: true,
    },
    structure: [
        { label: 'Length', value: '12 weeks' },
        { label: 'Starts', value: 'Tuesday 13 April 2027' },
        { label: 'Contact time', value: '4 hours a week', tbc: true },
        { label: 'Sessions', value: 'Days and times per venue', tbc: true },
    ],
};

// THE FILM: the Elite Program 2027 film from the Video Studio agent (approved voice line
// and end card, 3-4 Dec 2026; 9:16, about 1:42). Shown straight after the hero.
// `ready: false` until the final render is approved and copied here as FILM.src.
export const FILM = {
    title: 'Elite Program 2027',
    src: '/assets/elite-program/elite-program-2027-film.mp4',
    poster: '/assets/elite-program/film-poster.webp', // portrait, like the film
    ready: false,
    // The film's on-screen cards for its closing line, shown beside it.
    cards: ['Designed to create modern all\u2011format players', '2026 set the standard', '2027 · our biggest program yet', 'Don\u2019t miss out'],
};

// Clips: all from the program's own footage (Drive: General 2026 Content / 23/04/26 RR
// Filming, and T20 Elite Program (Andy phone download)), cut 30 Nov and 4 Dec 2026.
export const VIDEOS = [
    { key: 'andy-qa', title: 'Andy Crook on the program', note: 'Interview', poster: '/assets/elite-program/video-andy-qa.webp', src: '/assets/elite-program/video-andy-qa.mp4', ready: true, sound: true },
    { key: 'power', title: 'Power', poster: '/assets/elite-program/power-hit.webp', src: '/assets/elite-program/clip-power.mp4', ready: true },
    { key: 'sweep', title: '360', poster: '/assets/elite-program/score-360-sweep.webp', src: '/assets/elite-program/clip-sweep.mp4', ready: true },
    { key: 'speed', title: 'Speed', poster: '/assets/elite-program/bowler-delivery.webp', src: '/assets/elite-program/clip-bowler.mp4', ready: true },
    { key: 'spin', title: 'Spin', poster: '/assets/elite-program/spin-delivery.webp', src: '/assets/elite-program/clip-spin.mp4', ready: true },
    { key: 'fielding', title: 'Fielding', poster: '/assets/elite-program/fielding-dive.webp', src: '/assets/elite-program/clip-fielding.mp4', ready: true },
    { key: 'catching', title: 'Catching in the nets', poster: '/assets/elite-program/catching-drill.webp', src: '/assets/elite-program/clip-catching.mp4', ready: true },
    { key: 'drill', title: 'Fielding drill', poster: '/assets/elite-program/drill-low-five.webp', src: '/assets/elite-program/clip-drill.mp4', ready: true },
    { key: 'andy-alex', title: 'Andy Crook and Alex Lewis', note: 'Interview', poster: '/assets/elite-program/video-andy-alex.webp', src: '/assets/elite-program/video-andy-alex.mp4', ready: true, sound: true },
];

export const COACHES = {
    title: 'The people running it',
    people: [
        {
            name: 'Andy Crook',
            role: 'Program lead',
            roleTbc: true,
            img: '/assets/coaches/andy-crook-leader-v3.jpg',
            facts: ['Australian Institute of Sport', 'South Australia Redbacks', 'Lancashire and Northamptonshire', 'T20 Masters World Cup winner'],
        },
        {
            name: 'Alex Lewis',
            role: 'Director of Cricket · Head Coach',
            img: '/assets/coaches/alex-lewis.jpg',
            facts: ['Leads coaching across all Melbourne centres', '22+ years coaching'],
        },
    ],
};

// Photos: all stills from the program's own footage. Consent for each player to be checked
// before the page goes live.
export const GALLERY = [
    { img: '/assets/elite-program/power-hit.webp', alt: 'Batter finishing a lofted drive' },
    { img: '/assets/elite-program/score-360-sweep.webp', alt: 'Batter sweeping from one knee' },
    { img: '/assets/elite-program/bowler-delivery.webp', alt: 'Fast bowler at the point of delivery' },
    { img: '/assets/elite-program/spin-delivery.webp', alt: 'Spin bowler at the top of his delivery' },
    { img: '/assets/elite-program/fielding-dive.webp', alt: 'Fielder diving full length to take a catch' },
    { img: '/assets/elite-program/drill-low-five.webp', alt: 'Players in a fielding drill, coach crouching with them' },
    { img: '/assets/elite-program/coach-briefing.webp', alt: 'Coach in a pink cap briefing players' },
    { img: '/assets/elite-program/batting-lane-3.webp', alt: 'Batter facing up in lane three' },
    { img: '/assets/elite-program/catching-drill.webp', alt: 'Catching drill in the nets' },
    { img: '/assets/elite-program/low-five-2.webp', alt: 'Player and coach low-five during a drill' },
    { img: '/assets/elite-program/nets-wide.webp', alt: 'Players moving between net lanes' },
    { img: '/assets/elite-program/bat-raised.webp', alt: 'Batter with the bat raised in lane two' },
    { img: '/assets/elite-program/coach-talk.webp', alt: 'Coach talking to the group' },
    { img: '/assets/elite-program/waiting-to-bat.webp', alt: 'Player in a helmet waiting to bat' },
    { img: '/assets/elite-program/padded-up.webp', alt: 'Players padded up, heading into the nets' },
];

export const INCLUDED = [
    '12 weeks of the Elite Program, starting Tuesday 13 April 2027',
    'Power, 360, speed, spin and fielding',
    'Individualised sessions, with improvement measured',
    'Match Centre data and video of your player',
];

export const PAY_OPTIONS = [
    { key: 'full', label: 'Pay in full', note: 'One payment today.' },
    { key: 'deposit', label: 'Deposit now, balance later', note: 'Locks in the 2026 price.', tbc: true },
    { key: 'plan', label: 'Payment plan', note: 'Spread across the program.', tbc: true },
];

export const HEARD = ['Instagram or Facebook', 'Google', 'Email from the Academy', 'A coach', 'A friend or teammate', 'My club or school', 'Other'];

export const FAQS = [
    { q: 'Is it just T20?', a: 'No. The Elite Program is designed to create modern all-format players. Players build the power, range and skills of the short formats, and learn to use them in every format of the game.' },
    { q: 'Who is the Elite Program for?', a: 'Players aged 8 and up who play club cricket and want to become modern all-format players.' },
    { q: 'What level does my player need to be?', a: 'They should be playing regular club cricket. If you are unsure, text us and a coach will talk it through with you before you book.' },
    { q: 'When does it start?', a: 'Tuesday 13 April 2027, for 12 weeks, at our Melbourne centres. Session days and times for each venue are shown before you pay.' },
    { q: 'What if we miss a week?', a: 'Tell your coach as early as you can. Make-up options for each venue will be listed here before bookings open.' },
    { q: 'What is the refund policy?', a: 'Our Terms & Conditions set out refunds and changes. Nothing in them limits your rights under the Australian Consumer Law.' },
    { q: 'What does my player need?', a: 'Their own cricket gear and the Royals Academy training shirt. If they do not have the shirt, it is added to your booking ($29.95 incl. GST).' },
];

// The film's closing line and Sid's sign-off, as spoken.
export const FINAL = {
    title: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'Don\u2019t miss out.',
    signoff: 'Let\u2019s play the Royals way. Halla Bol!',
    signoffBy: 'Siddhartha Lahiri, Rajasthan Royals',
};
