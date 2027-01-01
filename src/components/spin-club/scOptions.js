// Every fact about Spin Club lives here, so the page and the form can never
// disagree with each other. Change a price or a time once, here.
//
// STILL TO CONFIRM (Alex, 27 Sep 2026): how many places there are at each
// centre. Deliberately absent from the page rather than guessed.

export const PROGRAM = {
    academy: 'Rajasthan Royals Academy Melbourne',
    name: 'Spin Club',
    day: 'Wednesday',
    time: '6:00–7:30pm',
    sessionLength: '1.5 hours',
    ages: '10 to 25',
};

// ── REGISTER YOUR INTEREST (Andy, 1 Jan 2027) ───────────────────────────────
// Not on sale: no price and no payment on the page, only the site's register-your-interest
// form. This replaces the $60 weekly subscription (Alex, 27 Nov 2026). The Stripe webhook still
// records that subscription (api/_lib/spinClubSubscription.js), so nobody already on it is affected.
//
// Dates confirmed by Alex, 27 Nov 2026. scOptions.test.ts checks every date is a Wednesday.
// The break line and the centre pages read this.
export const NIGHT_DATES = [
    { label: '2 December', iso: '2026-12-02' },
    { label: '9 December', iso: '2026-12-09' },
    { label: '16 December', iso: '2026-12-16' },
    { label: '27 January', iso: '2027-01-27' },
    { label: '3 February', iso: '2027-02-03' },
    { label: '10 February', iso: '2027-02-10' },
    { label: '17 February', iso: '2027-02-17' },
    { label: '24 February', iso: '2027-02-24' },
    { label: '3 March', iso: '2027-03-03' },
    { label: '10 March', iso: '2027-03-10' },
    { label: '17 March', iso: '2027-03-17' },
    { label: '24 March', iso: '2027-03-24' },
];
export const CHRISTMAS_BREAK = {
    lastNight: 'Wednesday 16 December',
    backOn: 'Wednesday 27 January',
    line: 'On the Christmas break. Back on Wednesday 27 January.',
};

// True until the first night back, so the break line goes by itself.
export const onBreak = (now = new Date()) => now < new Date('2027-01-27T00:00:00+11:00');

// Upcoming nights only, so nothing shows a Wednesday that has passed.
export const upcomingNights = (now = new Date()) => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return NIGHT_DATES.filter((n) => {
        const [y, m, d] = n.iso.split('-').map(Number);
        return new Date(y, m - 1, d) >= today;
    });
};

export const CLUBS = [
    {
        key: 'north',
        name: 'Spin Club North',
        region: "Melbourne's north",
        venue: 'Mickleham Indoor Sports Centre',
        suburb: 'Mickleham',
        coach: {
            name: 'Callum Stow',
            role: 'Royal Spin Coach — Spin Club North',
            // What he bowls himself. NOT what the centre takes — every type of
            // spin is welcome at both centres. See EVERY_SPIN below.
            spin: 'Left-arm wrist spin',
            photo: '/assets/coach-callum-stow.jpg',
            creds: ['Melbourne Renegades, Big Bash', 'Victoria', 'San Francisco Unicorns, MLC'],
            line: 'Callum started at Geelong Cricket Club and Victoria picked him up. He took nine wickets in five games for Victoria at the 2024 Global Super League in Guyana, then took a wicket on debut in the Big Bash and two against the Brisbane Heat in his next match. The Melbourne Renegades have re-signed him every season since, and he spent 2025 with the San Francisco Unicorns in Major League Cricket.',
        },
    },
    {
        key: 'south',
        name: 'Spin Club South',
        region: "Melbourne's south-east",
        venue: 'Elite Cricket Centre',
        suburb: 'Cranbourne North',
        coach: {
            name: 'Harkirat Bajwa',
            role: 'Royal Spin Coach — Spin Club South',
            spin: 'Off spin',
            photo: '/assets/coach-harkirat-bajwa.jpg',
            creds: ['Australia Under-19 World Cup squad', 'Youngest player picked', 'Fitzroy Doncaster'],
            line: 'Harkirat moved to Melbourne from India when he was seven and was bowling in the back yard not long after. At 17 he was the youngest player in Australia\u2019s Under-19 World Cup squad, and the only bottom-age player picked. He is an attacking off spinner who lives on his variations, and he plays his club cricket at Fitzroy Doncaster.',
        },
    },
];

// The headline, set by Alex 9 Oct 2026. "Give it a rip" is the standing tagline.
export const HEADLINE = {
    name: 'Spin Club',
    promise: 'Discover, Develop, Elevate',
    rip: 'Give it a rip!',
};

// Alex created Spin Club and oversees both centres. Title per Alex, 9 Oct 2026.
export const FOUNDER = {
    name: 'Alex Lewis',
    role: 'Academy Head Coach',
    second: 'specialist spin bowling coach',
    line: 'Spin Club was built by Alex Lewis, Academy Head Coach and a specialist spin bowling coach, and he oversees both centres.',
};

// The three things every night works on. The sub-points are the ones Alex says
// most clubs never get to, and where a spinner improves fastest.
export const PILLARS = [
    {
        title: 'Technical',
        body: 'Your grip, your action, your release. The work that makes the ball spin hard and land where you meant it to.',
        points: ['A repeatable action under fatigue', 'A stock ball you trust', 'Variations that actually do something'],
    },
    {
        title: 'Tactical',
        body: 'Most spinners are never taught this part. It is where you can get better fastest.',
        points: [
            'Building a plan for a batter before you bowl',
            'Executing it when the game is moving',
            'Setting a field, and knowing why each fielder is there',
            'How the field changes between T20, one-day and two-day cricket',
        ],
    },
    {
        title: 'Mental',
        body: 'What you do after you get hit. Spin is the one job in cricket where doing it right can still cost you runs.',
        points: ['Staying in the over after a boundary', 'Judging a spell on more than the figures', 'Asking for the ball when it is hard'],
    },
];

// A Royal Spin Coach bowls one type of spin. The centre takes all of them.
// This line exists because "Off spin" under a venue name reads as a restriction.
export const EVERY_SPIN = {
    short: 'Every type of spin, at both centres',
    long: 'Both centres take every type of spin \u2014 off spin, leg spin, left-arm orthodox, left-arm wrist spin, and anyone still working out what it is they bowl. Your Royal Spin Coach bowls one of them. They coach all of them.',
};

export const SQUAD_NOTE = {
    joiners: 'Not in a Performance Squad, and want to be?',
    linkLabel: 'See the Performance Squads',
    href: '/performance-squads',
};

export const INCLUDED = [
    ['1.5 hours, every Wednesday', 'The same night and the same time, every week.'],
    ['A Royal Spin Coach', 'Callum Stow at Mickleham, Harkirat Bajwa at Cranbourne North.'],
    ['Small groups', 'One lane for every three bowlers, so you bowl most of the night.'],
];
