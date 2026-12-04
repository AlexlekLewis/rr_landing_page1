// ─────────────────────────────────────────────────────────────
// T20 ELITE 2027 — /t20-elite
//
// Every fact and every line of copy on the page lives here, so Andy or Alex can
// change one without touching the layout.
//
// DRAFT (30 Nov 2026): this page is NOT approved and NOT linked from anywhere.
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
    name: 'T20 Elite', // tbc: Aug 2026 the team discussed "Rajasthan Royals Academy T20 Program"
    nameTbc: true,
    year: '2027',
    weeks: 12,
    start: 'Starts mid-April 2027', // tbc: exact date, session days and times per venue
    startShort: 'April 2027',
    ages: 'Ages 8 and up', // tbc: range, and grouped by skill or age
    city: 'Melbourne',
};

export const CTA = 'Secure your place';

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
    badge: '2027 at 2026 prices',
    headline: 'Book before Christmas. Pay the 2026 price.',
    body: 'Families who secure a 2027 place before the deadline pay this year’s price. After the deadline the 2027 price applies.',
    deadline: '2026-12-24T23:59:00+11:00', // tbc: Andy sets the deadline
    deadlineLabel: 'midnight, Thursday 24 December 2026',
    deadlineShort: '24 Dec',
};
export const offerLive = (now = new Date()) => OFFER.live && now < new Date(OFFER.deadline);

export const money = (n) => `$${Number(n).toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0 })}`;

export const HERO = {
    eyebrow: 'Rajasthan Royals Academy Melbourne',
    title: ['Fearless', 'modern', 'cricket.'],
    accentWord: 1, // "modern" in Royals Pink
    sub: 'Young players are stepping into a different game. T20 Elite trains the skills it now demands.',
    img: '/assets/elite-program/drill-low-five.webp', // from the T20 Elite shoot; swap for Andy's chosen hero
    imgAlt: 'T20 Elite players in a fielding drill with their coach',
    imgPos: '55% 40%',
};

// The story, in Andy's words (30 Nov 2026): young players are coming into a completely
// different world; T20 and short-format skills are a necessity to play in the local and
// global game now.
export const STORY = {
    eyebrow: 'The game has changed',
    title: ['Young players are walking into', 'a different world.'],
    body: [
        'The game they are stepping into is not the one most people picture.',
        'T20 and short-format skills are now a necessity to play, here in Melbourne and around the world.',
    ],
    formats: ['T20', 'T10', '100-ball', 'Whatever comes next'],
};

export const PROOF = [
    { big: '12', label: 'weeks of training' },
    { big: '4', label: 'training pillars' },
    { big: '8+', label: 'ages', tbc: true },
    { big: '2027', label: 'starts in April', tbc: true },
];

// Andy's five message pillars. Headings are his words.
export const PILLARS_HEADING = ['Five things the', 'modern', 'game demands.'];
export const PILLARS = [
    { key: 'power', title: 'Learn power.', body: 'Hitting with power is a skill, and it can be taught. Players learn where power comes from and how to use it.', img: '/assets/elite-program/power-hit.webp', alt: 'T20 Elite batter finishing a lofted drive in lane one', pos: '40% 40%' },
    { key: 'situations', title: 'Score in all situations.', body: 'Powerplay, middle overs, the last overs, a chase. Players train for the situations they will meet in a match.', img: '/assets/elite-program/batting-lane-3.webp', alt: 'T20 Elite batter facing up in lane three', pos: '45% 50%' },
    { key: '360', title: 'Score 360.', body: 'Every part of the ground is a scoring area. Players learn the shots, and when to play them.', img: '/assets/elite-program/score-360-sweep.webp', alt: 'T20 Elite batter down on one knee sweeping, the ball at the bat', pos: '50% 55%' },
    { key: 'skills', title: 'Develop the modern skill set.', body: 'T20, T10, 100-ball and whatever comes next ask for the same things: power, range, skill with the ball and fielding that changes games.', img: '/assets/elite-program/bowler-delivery.webp', alt: 'T20 Elite fast bowler at the point of delivery', pos: '55% 30%' },
    { key: 'environment', title: 'Learn in the world\u2019s environment.', body: 'Coached the Rajasthan Royals way, at Rajasthan Royals Academy Melbourne.', img: '/assets/elite-program/coach-briefing.webp', alt: 'T20 Elite coach briefing players in the nets', pos: '40% 35%' },
];

// The four training pillars. The mental performance pillar's exact name is tbc.
export const INSIDE = {
    title: 'Inside the program',
    intro: 'Four training pillars across twelve weeks.',
    pillars: [
        { name: 'Bowl Strong' },
        { name: '360 Power Game' },
        { name: 'Mental performance', tbc: true },
        { name: 'Neuro Vision' },
    ],
    takeaways: {
        title: 'What every player takes away',
        items: ['A development plan', 'Their own data from the program', 'Video of their batting and bowling'],
        note: 'Bat data recorded with Str8bat.',
        noteTbc: true,
    },
    structure: [
        { label: 'Length', value: '12 weeks' },
        { label: 'Starts', value: 'Mid-April 2027', tbc: true },
        { label: 'Sessions', value: 'Days and times per venue', tbc: true },
        { label: 'Format', value: 'Match-play based training' },
    ],
};

// Videos: all from the T20 Elite shoot (Drive: Content / General 2026 Content /
// 23/04/26 RR Filming / Raw videos, walkaround). `ready: false` = the clip still has to be
// cut from the raw file; the card shows its still until it is.
// Clips cut 30 Nov 2026 from working copies in Drive: T20 Elite Program /
// Website working copies (Claude, safe to delete).
// THE FILM: the Elite Program 2027 film from the Video Studio agent (approved voice line
// and end card, 3-4 Dec 2026). Shown straight after the hero. `ready: false` until the
// final render is approved and saved here; until then the slot shows its poster.
export const FILM = {
    title: 'Elite Program 2027',
    src: '/assets/elite-program/elite-program-2027-film.mp4',
    poster: '/assets/elite-program/power-hit.webp',
    ready: false,
};

export const VIDEOS = [
    { key: 'andy-qa', title: 'Andy Crook on T20 Elite', note: 'Interview', poster: '/assets/elite-program/video-andy-qa.webp', src: '/assets/elite-program/video-andy-qa.mp4', ready: true, sound: true },
    { key: 'power', title: 'Power hitting', poster: '/assets/elite-program/power-hit.webp', src: '/assets/elite-program/clip-power.mp4', ready: true },
    { key: 'sweep', title: 'Sweeping to score 360', poster: '/assets/elite-program/score-360-sweep.webp', src: '/assets/elite-program/clip-sweep.mp4', ready: true },
    { key: 'bowler', title: 'Fast bowling', poster: '/assets/elite-program/bowler-delivery.webp', src: '/assets/elite-program/clip-bowler.mp4', ready: true },
    { key: 'drill', title: 'Fielding drill', poster: '/assets/elite-program/drill-low-five.webp', src: '/assets/elite-program/clip-drill.mp4', ready: true },
    { key: 'catching', title: 'Catching in the nets', poster: '/assets/elite-program/catching-drill.webp', src: '/assets/elite-program/clip-catching.mp4', ready: true },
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

// Photos: all stills from the T20 Elite shoot. Consent for each player to be checked
// before the page goes live.
export const GALLERY = [
    { img: '/assets/elite-program/power-hit.webp', alt: 'Batter finishing a lofted drive' },
    { img: '/assets/elite-program/score-360-sweep.webp', alt: 'Batter sweeping from one knee' },
    { img: '/assets/elite-program/bowler-delivery.webp', alt: 'Fast bowler at the point of delivery' },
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
    '12 weeks of coached T20 Elite sessions',
    'All four training pillars, every week',
    'A written development plan and coach review',
    'Your player’s data and video from the program',
];

export const PAY_OPTIONS = [
    { key: 'full', label: 'Pay in full', note: 'One payment today.' },
    { key: 'deposit', label: 'Deposit now, balance later', note: 'Locks in the 2026 price.', tbc: true },
    { key: 'plan', label: 'Payment plan', note: 'Spread across the program.', tbc: true },
];

export const HEARD = ['Instagram or Facebook', 'Google', 'Email from the Academy', 'A coach', 'A friend or teammate', 'My club or school', 'Other'];

export const FAQS = [
    { q: 'Who is T20 Elite for?', a: 'Players aged 8 and up who play club cricket and want to train for the modern game.' },
    { q: 'What level does my player need to be?', a: 'They should be playing regular club cricket. If you are unsure, text us and a coach will talk it through with you before you book.' },
    { q: 'Where and when are sessions?', a: 'At our Melbourne centres, starting mid-April 2027 and running for 12 weeks. Session days and times for each venue are shown before you pay.' },
    { q: 'What if we miss a week?', a: 'Tell your coach as early as you can. Make-up options for each venue will be listed here before bookings open.' },
    { q: 'What is the refund policy?', a: 'Our Terms & Conditions set out refunds and changes. Nothing in them limits your rights under the Australian Consumer Law.' },
    { q: 'What does my player need?', a: 'Their own cricket gear and the Royals Academy training shirt. If they do not have the shirt, it is added to your booking ($29.95 incl. GST).' },
];

export const FINAL = {
    title: ['The modern game', 'is here.'],
    body: 'Secure a 2027 place.',
};
