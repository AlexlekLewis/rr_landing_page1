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
// LIVE (Andy, 4 Dec 2026: "start pushing this live to elite-royals"). Price, plans and free
// kit: src/lib/eliteProgram2027.js. DRAFT shows amber 'to confirm' tags while editing.
// While DRAFT is true:
//   · a "Draft, awaiting approval" strip shows at the top,
//   · every fact marked `tbc: true` shows a small "to confirm" tag beside it,
//   · the sign-up form checks everything and shows the summary, but takes no
//     booking and no payment (BOOKINGS_OPEN).
// Nothing here goes live until Andy approves it in writing.
// ─────────────────────────────────────────────────────────────

export const ROUTE = '/elite-royals';
export const DRAFT = false;
// Flip only once the price, dates and venues are confirmed AND the bookings
// table, server checkout, confirmation page and Purchase pixel are in (CLAUDE.md).
export const BOOKINGS_OPEN = true;

export const PROGRAM = {
    name: 'Elite Program', // the film's end card (Andy, 3 Dec 2026: "just put the elite program")
    nameTbc: false,
    year: '2027',
    weeks: 12,
    start: 'Starts Tuesday 13 April 2027', // from the film's end card; session times per venue tbc
    startShort: 'Tue 13 April 2027',
    ages: 'Ages 10 to 25', // Andy, 4 Dec 2026
    agesTbc: false,
    city: 'Ravenhall · Mickleham · Hallam',
};

export const CTA = 'Secure your place now'; // the film's end card (the early bird stays on this page, not in the film: Andy, 4 Dec 2026)

// Venues: only ones Andy has confirmed may be listed publicly.


// PRICES, incl. GST. 2026 prices are confirmed; the 2027 standard price is not,
// so the page never says "save $X" until Andy sets it (Australian Consumer Law:
// a saving is only advertised against the price families will really pay later).


export const OFFER = {
    live: true,
    badge: 'Early bird offer',
    headline: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'Early bird offer: secure your place at the 2026 price of $2,995. Pay in full and get a free cap, training shirt and shorts, or pay a $1,000 deposit and the rest monthly up to June.',
    deadline: '2026-12-31T23:59:00+11:00', // EARLY_BIRD_ENDS in src/lib/eliteProgram2027.js
    deadlineLabel: 'midnight, Thursday 31 December 2026',
    deadlineShort: '31 Dec',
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
        key: 'program', tab: 'Elite Program', h1: true, wide: true, kicker: 'Rajasthan Royals Academy Melbourne',
        title: ['Welcome to the', 'Elite Program', '2027.'], accent: 1,
        line: 'Designed to build cricketers for the modern game: all\u2011format players who score 360, hit with power, bowl with speed and spin, and field at the highest level. This isn\u2019t just a coaching session. This is the Royals environment.',
        facts: 'Starts Tuesday 13 April 2027 · 12 weeks · Ravenhall · Mickleham · Hallam',
        img: '/assets/elite-program/squad-huddle.webp', alt: 'The Elite Program squad and coaches in a huddle, arms around each other', pos: '50% 25%', layout: 'split',
    },
    {
        key: '360', tab: '360 power hitting', kicker: 'Inside the 12-week program · Power · 360',
        title: ['360', 'power hitting.'], accent: 1,
        line: 'Every part of the ground is a scoring area. Power is taught, and so is the reverse sweep. Now it is part of the game.',
        img: '/assets/elite-program/hero-power-swing.webp', alt: 'Elite Program batter in the nets, mid power swing', pos: '40% 45%', layout: 'split',
    },
    {
        key: 'speed', tab: 'Speed', kicker: 'Inside the 12-week program · Speed',
        title: ['The game is', 'speed.'], accent: 1,
        line: 'Pace, with the speed gun on it. Fast-bowling workloads follow Cricket Victoria and Cricket Australia guidance.',
        img: '/assets/elite-program/hero-pace-bowler.webp', alt: 'Fast bowler in his delivery stride, ball in hand', pos: '50% 35%', layout: 'split',
    },
    {
        key: 'spin', tab: 'Spin', kicker: 'Inside the 12-week program · Spin',
        title: ['Bowl spin.', 'Play spin.'], accent: 1,
        line: 'The skills that take wickets and score runs in every format.',
        img: '/assets/elite-program/hero-spin-release.webp', alt: 'Bowler releasing the ball in the nets', pos: '50% 50%', layout: 'split',
    },
    {
        key: 'fielding', tab: 'Fielding', kicker: 'Inside the 12-week program · Fielding',
        title: ['An outstanding', 'fielder.'], accent: 1,
        line: '\u201cThe number one thing is you\u2019ve got to be an outstanding fielder.\u201d Siddhartha Lahiri, Rajasthan Royals.',
        img: '/assets/elite-program/hero-fielding-dive.webp', alt: 'Fielder diving full length onto the mat to take the ball', pos: '55% 50%', layout: 'split',
    },
    {
        key: 'match-centre', tab: 'Match Centre', kicker: 'Inside the 12-week program · Match Centre · Matchups',
        title: ['Match Centre.', 'Matchups 1v1 · 1v2 · 2v2.'], accent: 1,
        line: 'Wagon wheels and match data from every session, and batter against bowler in match situations.',
        img: '/assets/elite-program/hero-match-centre.webp', alt: 'Coach holding a tablet showing a player\u2019s wagon wheel in Match Centre', pos: '50% 50%', layout: 'split',
    },
    {
        key: 'environment', tab: 'Royals environment', kicker: 'Inside the 12-week program · Individualised sessions',
        title: ['This is the', 'Royals environment.'], accent: 1,
        line: 'Individualised sessions, measuring improvement and movement analysis, coached the Royals way.',
        img: '/assets/elite-program/hero-alex-coaching.webp', alt: 'Head coach Alex Lewis talking to Elite Program players in the nets', pos: '45% 40%', layout: 'split',
    },
];

// The entry standard (Andy, 4 Dec 2026), shown as its own section before the price.
export const ENTRY = {
    eyebrow: 'The entry standard',
    title: ['A benchmark', 'to get in.'],
    points: [
        { k: 'Ages', v: '10 to 25' },
        { k: 'Venues and days', v: 'West: M9 Sports Centre, Ravenhall, on Monday or Wednesday night, Saturday or Sunday. Mickleham Indoor Sports Centre, Mickleham, on Tuesday or Thursday night. Elite Cricket Centre, Hallam, days to be confirmed. Choose your preferred venue and day; the RRA Melbourne team will endeavour to give you your preferred time.' },
        { k: 'Minimum playing standard', v: 'VMCU / Country representative cricket or higher, or senior club cricket at Premier, Sub-District or association 2nd XI level and up' },
        { k: 'At sign-up', v: 'Each participant nominates where they have played: their club, highest representative level and highest club grade' },
        { k: 'Reviewed', v: 'Our coaching team reviews every participant against the benchmark' },
    ],
    note: 'If a participant isn’t yet at this standard, we reserve the right to recommend a more suitable Royals program, or, if they’d prefer not to continue, to refund the program fee less a $50 administration fee.',
};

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
    { big: '12', label: 'weeks' },
    { big: '4 hrs', label: 'coaching a week', tbc: true },
    { big: '3', label: 'venues across Melbourne' },
    { big: '10–25', label: 'ages' },
    { big: '13 Apr', label: '2027 start' },
];
export const PROOF_NOTE = 'As seen on Star Sports India';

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
        note: '',
        noteTbc: true,
    },
    structure: [
        { label: 'Length', value: '12 weeks' },
        { label: 'Starts', value: 'Tuesday 13 April 2027' },
        { label: 'Contact time', value: '4 hours a week', tbc: true },
        { label: 'Sessions', value: 'Weeknights and weekends, at three venues' },
    ],
};

// THE FILM: the Elite Program 2027 film from the Video Studio agent (approved voice line
// and end card, 3-4 Dec 2026; 9:16, about 1:42). Shown straight after the hero.
// `ready: false` until the final render is approved and copied here as FILM.src.
export const FILM = {
    title: 'Elite Program 2027',
    // Draft 15 from the Video Studio agent, approved by Andy 4 Dec 2026 (9:16, 1:46).
    // Web encode 1080x1920 H.264, ~22 MB, faststart.
    // Portrait (9:16): phones and small screens. Andy, 8 Dec 2026: never change this version.
    src: '/assets/elite-program/elite-program-2027-film.mp4',
    poster: '/assets/elite-program/film-poster-2027.webp',
    // Landscape (16:9): desktop and wide screens, rebuilt from the same edit by the Video Studio.
    // v2 approved by Andy 8 Dec 2026. Web copy (CRF 21, 53 MB) of the Video Studio's 80 MB master.
    wide: {
        src: '/assets/elite-program/elite-program-2027-film-16x9.mp4',
        poster: '/assets/elite-program/film-poster-2027-16x9.webp',
        ready: true,
    },
    length: '1:46',
    ready: true,
};

// WHY THE ELITE PROGRAM. Andy, 8 Dec 2026: "use the problems that our program solved as the
// basis for the section ... that provides the 'why' ... for parents and players." Each problem
// is one the 2026 program solved, and the proof under it is a real 2026 participant's words
// (Supabase: program_feedback end-of-program survey, July 2026, and the players' weekly
// reflections, weeks 4 and 6). Spelling tidied only. Never name a player.
// (Replaces the 7 Dec "Is this you?" questions; the Meta ad copy should follow this.)
const BY_PLAYER = 'Player, Elite Program 2026';
const BY_PARENT = 'Parent, Elite Program 2026';
export const WHY = {
    eyebrow: 'Why the Elite Program',
    intro: 'Built on what players and parents told us after the 2026 program.',
    players: {
        label: 'For players',
        title: ['Is this', 'you?'],
        items: [
            { problem: 'Can\u2019t score all around the ground?', proof: 'The ramp was something I barely ever, if ever, played. Now I\u2019d back myself to play it.', by: BY_PLAYER },
            { problem: 'Can\u2019t clear the rope when the game needs it?', proof: 'Just the ability to hit in the air, feeling confident enough to clear the fence.', by: BY_PLAYER },
            { problem: 'Freeze in a tight chase?', proof: 'I was chasing 14 off 6 balls\u2026 I managed to get 22 off 6 just playing the shots I\u2019m good at.', by: BY_PLAYER },
            { problem: 'Tentative against the short ball?', proof: 'I used to be very tentative and worried I might top-edge it. Now I\u2019m confident hitting anyone for six over square leg.', by: BY_PLAYER },
            { problem: 'Guessing which shot to play?', proof: 'The match centre helped me be smarter about where I need to get the ball into the right gaps.', by: BY_PLAYER },
        ],
    },
    parents: {
        label: 'For parents',
        title: ['Is this your', 'child?'],
        items: [
            { problem: 'Capable of more than they\u2019re showing?', proof: 'Did not realise he could play these shots until these sessions.', by: BY_PARENT },
            { problem: 'Struggling against spin?', proof: 'Happy to see him play spin the way he does now.', by: BY_PARENT },
            { problem: 'Short on confidence?', proof: 'The confidence it gave me.', by: BY_PLAYER },
            { problem: 'Not being pushed at training?', proof: 'Kids challenge themselves every day to get better.', by: BY_PARENT },
            { problem: 'Want coaching that\u2019s properly planned?', proof: 'Exceptionally planned and well-managed coaching sessions.', by: 'Parent and player, Elite Program 2026' },
        ],
    },
    // Travel distance was the main 2026 complaint; solved for 2027 (Andy, 8 Dec 2026: "more places
    // and more opportunities to access this program ... interweaved as a part of the messaging").
    access: {
        problem: 'Too far to travel?',
        answer: 'Not any more.',
        body: 'For 2027 the Elite Program runs at three venues across Melbourne, West, North and South-East, with weeknight and weekend sessions.',
        venues: [
            { region: 'West', place: 'M9 Sports Centre, Ravenhall', days: 'Mon & Wed nights · Sat · Sun' },
            { region: 'North', place: 'Mickleham Indoor Sports Centre', days: 'Tue & Thu nights' },
            { region: 'South-East', place: 'Elite Cricket Centre, Hallam', days: 'Days to be confirmed' },
        ],
    },
    answer: 'If you said yes to any of these, the Elite Program is built for you.',
    answerLine: '12 weeks to build the power, range, skills and game sense the modern game demands, coached the Royals way.',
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

// Coaches: the SAME coaches as the home page (Andy, 4 Dec 2026: "similar to the coaches section
// on the front page ... all the coaches that we've used previously"). The leaders and coaching
// team are imported from home-v2/homeV2Data.js in EliteProgram.jsx, never copied here, so the
// two pages can't drift. Guest coaches are framed but not named until they are announced.
export const COACHES = {
    eyebrow: 'Coaches',
    title: ['World-class coaching.', 'Royals coaches.'],
    sub: 'The Elite Program is coached by the Royals Academy leadership and coaching team, with guest coaches joining across the 12 weeks.',
    guest: {
        eyebrow: 'In addition',
        title: 'Guest coaches',
        body: 'Guest coaches will join the Elite Program across the 12 weeks, in addition to our coaching team. Coaches will be announced very shortly.',
        slots: 3,
    },
};

// Photos: all stills from the program's own footage. Consent for each player to be checked
// before the page goes live.
// The one highlights carousel (Andy, 4 Dec 2026: "one nice carousel like you have on the Junior
// Royals ... shows all the good bits about the program, and images ... little videos"). Photos and
// clips mixed; short clips play muted on a loop when they're on screen, interviews have sound.
const A = '/assets/elite-program/';
export const HIGHLIGHTS = [
    { type: 'photo', src: A + 'squad-together.webp', caption: 'One squad' },
    { type: 'clip', src: A + 'clip-power.mp4', poster: A + 'power-hit.webp', caption: 'Power' },
    { type: 'interview', src: A + 'video-andy-qa.mp4', poster: A + 'video-andy-qa.webp', caption: 'Andy Crook on the program' },
    { type: 'clip', src: A + 'clip-sweep.mp4', poster: A + 'score-360-sweep.webp', caption: '360' },
    { type: 'photo', src: A + 'coach-briefing.webp', caption: 'Coached the Royals way' },
    { type: 'clip', src: A + 'clip-bowler.mp4', poster: A + 'bowler-delivery.webp', caption: 'Speed' },
    { type: 'photo', src: A + 'match-centre.webp', caption: 'Match Centre: data from every session' },
    { type: 'clip', src: A + 'clip-spin.mp4', poster: A + 'spin-delivery.webp', caption: 'Spin' },
    { type: 'clip', src: A + 'clip-fielding.mp4', poster: A + 'fielding-dive.webp', caption: 'Fielding' },
    { type: 'photo', src: A + 'drill-low-five.webp', caption: 'Fielding drills, coach in with the players' },
    { type: 'clip', src: A + 'clip-catching.mp4', poster: A + 'catching-drill.webp', caption: 'Catching in the nets' },
    { type: 'interview', src: A + 'video-andy-alex.mp4', poster: A + 'video-andy-alex.webp', caption: 'Andy Crook and Alex Lewis' },
    { type: 'clip', src: A + 'clip-drill.mp4', poster: A + 'low-five-2.webp', caption: 'Every session, flat out' },
    { type: 'photo', src: A + 'nets-wide.webp', caption: 'Six lanes, one program' },
];

// Statements: the five things, words only, and Sid's line.
export const DEMANDS = {
    quotes: ['The game is power. The game is speed.', 'The number one thing is you\u2019ve got to be an outstanding fielder.'],
    quoteBy: 'Siddhartha Lahiri, Rajasthan Royals',
};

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
    'Match Centre data and video of each participant',
];



export const HEARD = ['Instagram or Facebook', 'Google', 'Email from the Academy', 'A coach', 'A friend or teammate', 'My club or school', 'Other'];

export const FAQS = [
    { q: 'Is it just T20?', a: 'No. The Elite Program is designed to create modern all-format players. Players build the power, range and skills of the short formats, and learn to use them in every format of the game.' },
    { q: 'How much is it, and what is the early bird offer?', a: 'The early bird offer holds the 2026 price of $2,995 incl. GST for the 2027 program. Pay in full and the participant also gets a free Royals Academy cap, training shirt and training shorts.' },
    { q: 'Can I pay in instalments?', a: 'Yes. Pay a $1,000 deposit today, then the rest in equal monthly payments on the 1st of each month, with the last one on 1 June 2027. Paying by instalments costs $150 more ($3,145 incl. GST in total). The payments come off the card you book with, automatically, and stop after the last one.' },
    { q: 'Who is the Elite Program for?', a: 'Participants aged 10 to 25 who meet the program’s playing standard and want to become modern all-format players. Participants 18 and over book for themselves; under 18, a parent or guardian books.' },
    { q: 'What is the playing standard?', a: 'The minimum playing standard is VMCU / Country representative cricket or higher, or senior club cricket at Premier, Sub-District or association 2nd XI level and up. At sign-up each participant nominates where they have played, and our coaching team reviews every participant against this benchmark. If a participant isn’t yet at this standard, we reserve the right to recommend a more suitable Royals program, or, if they’d prefer not to continue, to refund the program fee less a $50 administration fee.' },
    { q: 'Where and when is it?', a: 'The program runs for 12 weeks from Tuesday 13 April 2027. In the West, at M9 Sports Centre in Ravenhall, sessions run on Monday and Wednesday nights, Saturdays and Sundays. At Mickleham Indoor Sports Centre they run on Tuesday and Thursday nights. Days at Elite Cricket Centre in Hallam are still being set. When you book, choose your preferred venue and day: the RRA Melbourne team will endeavour to give you your preferred time, and we will confirm your day and time before the program starts.' },
    { q: 'What if a participant misses a week?', a: 'Tell your coach as early as you can and we will help the participant catch up.' },
    { q: 'What is the refund policy?', a: 'Our Terms & Conditions set out refunds and changes. Nothing in them limits your rights under the Australian Consumer Law.' },
    { q: 'What does a participant need?', a: 'Their own cricket gear and the Royals Academy training shirt. Pay in full and the shirt, shorts and cap are free; on instalments the shirt is $29.95 incl. GST if they need one.' },
];

// The film's closing line and Sid's sign-off, as spoken.
export const FINAL = {
    title: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'More places. More sessions. Don\u2019t miss out.',
    signoff: 'Let\u2019s play the Royals way. Halla Bol!',
    signoffBy: 'Siddhartha Lahiri, Rajasthan Royals',
};
