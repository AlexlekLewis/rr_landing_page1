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

export const ROUTE = '/t20-elite';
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
    term: 'Term 2',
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
    member: 2600, // 2026 Performance Squad member price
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
    sub: 'Twelve weeks of T20 training built on the Rajasthan Royals method. Term 2, while the IPL is on.',
    img: '/assets/news/power-league-15-nov-senior-quick.jpg', // placeholder until Andy supplies the hero
    imgAlt: 'Royals Academy Melbourne fast bowler in training kit at a Power League match',
    imgPos: '62% 22%',
};

export const PROOF = [
    { big: '12', label: 'weeks, one block' },
    { big: '4', label: 'training pillars' },
    { big: '2008', label: 'Rajasthan Royals won the first IPL' },
    { big: 'Term 2', label: 'clear of club season' },
];

// Andy's five message pillars. Headings are his words.
export const PILLARS = [
    {
        key: 'power',
        title: 'Learn power.',
        body: 'Power is a skill, and it is taught. Base, bat speed and contact, measured each week so players see the number move.',
        img: '/assets/news/rra-xi-v-fitzroy-hero.jpg',
        alt: 'Royals Academy batter finishing a lofted shot in a match against Fitzroy Doncaster',
        pos: '30% 30%',
    },
    {
        key: 'situations',
        title: 'Score in all situations.',
        body: 'Powerplay, middle overs, the last five, a chase. Sessions are built from match situations, so players practise the decisions they face on Saturday.',
        img: '/assets/news/power-league-15-nov-chase-scoreboard.jpg',
        alt: 'Royals Academy player beside the scoreboard during a Power League run chase',
        pos: '50% 30%',
    },
    {
        key: '360',
        title: 'Score 360.',
        body: 'Every part of the ground is a scoring area. Players learn the shots and then learn when to play them, with their own wagon wheel to show where the runs came from.',
        img: '/assets/premium-coaching/tech-match-centre.jpg',
        alt: 'Coach holding a tablet showing a player’s scoring wagon wheel',
        pos: '50% 50%',
    },
    {
        key: 'skills',
        title: 'Develop the modern skill set.',
        body: 'Bowling plans, variations, fielding that saves runs, running that makes them. T20, T10, 100-ball and whatever comes next all reward the same skills.',
        img: '/assets/home/spin-club-bowler.jpg',
        alt: 'Royals Academy bowler in delivery stride with a coach watching',
        pos: '70% 30%',
    },
    {
        key: 'environment',
        title: 'Learn in the world’s environment.',
        body: 'The Rajasthan Royals develop players for the IPL. The same coaching method runs through every T20 Elite session in Melbourne.',
        img: '/assets/news/india-tour-warm-up-hpc-wide.jpg',
        alt: 'Royals Academy Melbourne players warming up at the Rajasthan Royals High Performance Centre in India',
        pos: '50% 40%',
    },
];

export const WHY_TERM_2 = {
    title: 'Why Term 2',
    intro: 'Winter is when players change the most. Three reasons.',
    items: [
        { n: '01', title: 'A clear calendar', body: 'It runs outside the summer season, so there are few clashes with club cricket or representative trials.' },
        { n: '02', title: 'Faster learning', body: 'Twelve weeks of concentrated hours with no weekend match load. Players start next summer measurably different.' },
        { n: '03', title: 'The IPL is on', body: 'Every player is watching T20 each night. They see it on screen, then train it that week.' },
    ],
};

// The four training pillars. The mental performance pillar's exact name is tbc.
export const INSIDE = {
    title: 'Inside the program',
    intro: 'Four pillars, trained every week and measured across the twelve.',
    pillars: [
        { name: 'Bowl Strong', body: 'Pace, accuracy and a body that holds up. Bowling loads are planned, never guessed.' },
        { name: '360 Power Game', body: 'Hitting with power to every part of the ground, against pace and spin.' },
        { name: 'Mental performance', body: 'Clear plans under pressure. Play with freedom, play without fear, no judgment.', tbc: true },
        { name: 'Neuro Vision', body: 'Picking up the ball earlier and deciding faster.' },
    ],
    takeaways: {
        title: 'What every player takes away',
        items: [
            'A written development plan, reviewed with a coach',
            'Their own data from the twelve weeks',
            'Video of their batting and bowling',
        ],
        note: 'Bat-sensor data is recorded with Str8bat.',
        noteTbc: true,
    },
    structure: [
        { label: 'Length', value: '12 weeks' },
        { label: 'When', value: 'Term 2, from mid-April 2027', tbc: true },
        { label: 'Sessions', value: 'Days and times per venue', tbc: true },
        { label: 'Format', value: 'Match-play based training' },
    ],
};

export const VIDEO = {
    title: 'See how the Royals coach',
    src: '/assets/powergame/royals-academy-video.mp4', // placeholder: the 2027 feature cut replaces this
    poster: '/assets/powergame/royals-academy-poster.jpg',
    caption: 'Placeholder film. The 60 to 90 second T20 Elite feature video goes here.',
};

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
    royals: {
        title: 'The Royals pathway',
        body: 'Rajasthan Royals Academy Melbourne is the franchise’s academy in Australia. T20 Elite players can also travel to the Royals High Performance Centre in India, with trips planned for April and September 2027.',
        img: '/assets/home/hpc-camp-team-talk.jpg',
        alt: 'Royals coaches and Melbourne academy players in a team talk at the High Performance Centre',
    },
};

// Photos already published on rramelbourne.com. Final picks come from the T20 Elite
// folders in Drive once consent is checked for each player.
export const GALLERY = [
    { img: '/assets/news/rra-xi-v-fitzroy-team.jpg', alt: 'Royals Academy Melbourne XI walking off the field together', pos: '50% 30%' },
    { img: '/assets/news/power-league-15-nov-senior-bowler.jpg', alt: 'Royals Academy bowler releasing the ball in a Power League match', pos: '70% 50%' },
    { img: '/assets/news/india-tour-sid-trivedi-bowling.jpg', alt: 'Coach talking a bowler through his action at the Royals High Performance Centre', pos: '50% 30%' },
    { img: '/assets/premium-coaching/still-hands-on.jpg', alt: 'Coach adjusting a batter’s set-up in the nets', pos: '50% 30%' },
    { img: '/assets/news/power-league-15-nov-ghotra-delivery-wide.jpg', alt: 'Fast bowler delivering to a batter in a Power League match', pos: '50% 60%' },
    { img: '/assets/news/india-tour-faiz-fazal-one-on-one.jpg', alt: 'One-on-one batting coaching on a centre wicket in India', pos: '50% 30%' },
    { img: '/assets/news/power-league-15-nov-royals-flags.jpg', alt: 'Two Royals Academy players talking between innings', pos: '50% 25%' },
    { img: '/assets/news/power-league-keeper-warm-up.jpg', alt: 'Wicketkeeper warming up before a Power League match', pos: '50% 60%' },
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
    { q: 'Who is T20 Elite for?', a: 'Players aged 8 and up who already play club cricket and want to train harder at the modern game. Players are grouped so everyone trains with others at their level.' },
    { q: 'What level does my player need to be?', a: 'They should be playing regular club cricket. If you are unsure, text us and a coach will talk it through with you before you book.' },
    { q: 'Where and when are sessions?', a: 'At our Melbourne centres, starting mid-April 2027 and running for 12 weeks. Session days and times for each venue are confirmed before you pay.' },
    { q: 'What if we miss a week?', a: 'Tell your coach as early as you can. Make-up options depend on your venue and will be listed here before bookings open.' },
    { q: 'What is the refund policy?', a: 'Our Terms & Conditions set out refunds and changes. Nothing in them limits your rights under the Australian Consumer Law.' },
    { q: 'What does my player need?', a: 'Their own cricket gear and the Royals Academy training shirt. If they do not have the shirt, it is added to your booking ($29.95 incl. GST).' },
    { q: 'Will it clash with club cricket?', a: 'It runs in Term 2, outside the summer season, so most players have no club matches or representative trials during the program.' },
    { q: 'How is it different from Junior Royals or Performance Squads?', a: 'Junior Royals teaches the game to younger players. Performance Squads train through the year. T20 Elite is one concentrated 12-week block on the modern game, and it is the most intensive program we run.' },
    { q: 'I am a Performance Squad member. Is there a member price?', a: 'Yes. Performance Squad members pay $2,600 incl. GST, and your squad fees for those 12 weeks come off.' },
];

export const FINAL = {
    title: 'Twelve weeks. One different cricketer.',
    body: 'Places are set per venue and session.',
};
