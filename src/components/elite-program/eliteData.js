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
//   Skills (film): POWER · 360 · SPEED · SPIN · FIELDING. REPLACED on the page by Andy, 9 Dec 2026:
//   "Speed and spin aren't really a thing. It's the ability to bowl and execute to a plan ...
//   world class and modern language even for the bowlers." The page now uses modern T20
//   language (see PILLARS): range hitting, 360 scoring, bowling to a plan, game smarts,
//   fielding impact. Never "power fielding" (not a cricket term), never pace/speed or spin
//   sold on their own, no "speed gun".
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

import { earlyBirdLive, perHour, PRICE } from '../../lib/eliteProgram2027';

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

// Every button on the page (Andy, 15 Dec 2026: "secure your spot for as little as $500 ... that's gold").
// Was 'Secure your place now', the film's end card; the film itself is unchanged.
export const CTA = 'Secure your spot for $499';

// Venues: only ones Andy has confirmed may be listed publicly.


// PRICES, incl. GST. 2026 prices are confirmed; the 2027 standard price is not,
// so the page never says "save $X" until Andy sets it (Australian Consumer Law:
// a saving is only advertised against the price families will really pay later).


export const OFFER = {
    live: true,
    badge: 'Early bird offer',
    headline: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'Secure your spot for $499 today and pay the rest monthly up to June. Or pay in full and get a free cap, training shirt and shorts. Early bird offer: the 2026 price of $2,995, held for 2027.',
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
    sub: 'One complete program: range hitting, 360 scoring, bowling to a plan, game smarts and fielding impact. This isn\u2019t just a coaching session. This is the Royals environment.',
    img: '/assets/elite-program/power-hit.webp',
    imgAlt: 'Elite Program batter finishing a lofted hit in the nets',
    imgPos: '40% 35%',
};

// PROMO CAROUSEL (the hero): one slide per part of the 12 weeks, like the home page banner
// (Andy, 4 Dec 2026: "so people can see the different bits that we actually do very
// clearly ... the good bits of this program"). Words are the film's. First slide = the <h1>.
export const PROMO_SLIDES = [
    {
        // Opens with T20 (Andy, 15 Dec 2026: "T20 has changed the world of cricket, and the skills
        // demanded of a player in T20 and all formats. This is the program that gives you both ...
        // a potential entry point into the system, and the skills to build your game").
        key: 'program', tab: 'Elite Program', h1: true, wide: true, kicker: 'Elite Program 2027 \u00b7 Rajasthan Royals Academy Melbourne',
        title: ['T20 changed', 'the game.'], accent: 1,
        line: 'The skills it demands now win in every format. The Elite Program gives you both: the skills to build your game, and a pathway to the next level.',
        facts: 'Starts Tuesday 13 April 2027 · 12 weeks · Ravenhall · Mickleham · Hallam',
        img: '/assets/elite-program/squad-huddle.webp', alt: 'The Elite Program squad and coaches in a huddle, arms around each other', pos: '50% 25%', layout: 'split',
    },
    {
        key: '360', tab: 'Range hitting · 360', kicker: 'Inside the 12-week program · Batting',
        title: ['Clear the rope.', 'Score 360.'], accent: 1,
        line: 'Bat speed and clean striking to clear the boundary, and the ramps, sweeps and reverse sweeps that leave no field safe. Then knowing when to play them.',
        img: '/assets/elite-program/hero-power-swing.webp', alt: 'Elite Program batter in the nets, mid power swing', pos: '40% 45%', layout: 'split',
    },
    {
        key: 'bowling', tab: 'Bowling to a plan', kicker: 'Inside the 12-week program · Bowling',
        title: ['Bowl to a', 'plan.'], accent: 1,
        line: 'Pace or spin: on and off pace, hide the ball, nail the yorker, wide or straight. Every ball bowled to your field. Fast-bowling workloads follow Cricket Victoria and Cricket Australia guidance.',
        img: '/assets/elite-program/hero-pace-bowler.webp', alt: 'Bowler in the delivery stride, ball in hand', pos: '50% 35%', layout: 'split',
    },
    {
        key: 'phases', tab: 'Every phase', kicker: 'Inside the 12-week program · Game smarts',
        title: ['Powerplay. Middle.', 'Death.'], accent: 1,
        line: 'Know your job in every phase, with the bat and the ball: the matchups, the field and the option that wins the over.',
        img: '/assets/elite-program/hero-spin-release.webp', alt: 'Bowler releasing the ball in the nets', pos: '50% 50%', layout: 'split',
    },
    {
        key: 'fielding', tab: 'Fielding impact', kicker: 'Inside the 12-week program · Fielding impact',
        title: ['Fielding', 'impact.'], accent: 1,
        line: '\u201cThe number one thing is you\u2019ve got to be an outstanding fielder.\u201d Siddhartha Lahiri, Rajasthan Royals.',
        img: '/assets/elite-program/hero-fielding-stretch.webp', alt: 'Fielder at full stretch, eyes on the ball, taking it just above the mat', pos: '38% 55%', layout: 'split',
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
        img: '/assets/elite-program/hero-alex-front.webp', alt: 'Head coach Alex Lewis coaching Elite Program players at a session', pos: '30% 30%', layout: 'split',
    },
];

// The entry standard (Andy, 4 Dec 2026), shown as its own section before the price.
export const ENTRY = {
    eyebrow: 'The entry standard',
    title: ['A benchmark', 'to get in.'],
    // Three facts to skim (Andy, 9 Dec 2026: "they skim read").
    facts: [
        { big: '10–25', label: 'Ages' },
        { big: '2 a week', label: 'One weeknight + one weekend session' },
        { big: 'Rep or senior club', label: 'Minimum playing standard', more: 'VMCU / Country representative cricket or higher, or senior club cricket at Premier, Sub-District or association 2nd XI level and up' },
    ],
    venuesTitle: 'Venues and sessions',
    // Mickleham has no weekend session of its own.
    weekendElsewhere: { mickleham: 'At Ravenhall or Hallam' },
    timesTbc: 'Times to be confirmed',
    steps: [
        { title: 'Tell us where you play', body: 'Club, highest representative level and highest club grade, at sign-up.' },
        { title: 'Coaches review', body: 'Our coaching team reviews every participant against the benchmark.' },
        { title: 'Sessions confirmed', body: 'We confirm your weeknight and weekend sessions before 13 April.' },
    ],
    notYet: 'Not at the standard yet?',
    note: 'If a participant isn’t yet at this standard, we reserve the right to recommend a more suitable Royals program, or, if they’d prefer not to continue, to refund the program fee less a $50 administration fee.',
};

// News & features strip (Andy, 4 Dec 2026: "so people can see ... what's happening").
export const NEWS = {
    eyebrow: 'News & features',
    title: ['What\u2019s happening at', 'the Academy'],
};

export const PROOF = [
    { big: '12', label: 'weeks' },
    { big: '4 hrs', label: 'coaching a week' },
    { big: perHour(PRICE), label: 'an hour of coaching' },
    { big: '3', label: 'venues across Melbourne' },
    { big: '10–25', label: 'ages' },
    { big: '13 Apr', label: '2027 start' },
];
export const PROOF_NOTE = 'As seen on Star Sports India';

// The five skills, in modern T20 language (Andy, 9 Dec 2026; research on how elite T20 coaches,
// CricViz and the ICC talk about the game). Words only.
export const PILLARS_HEADING = ['Five skills.', 'One complete', 'cricketer.'];
export const PILLARS = [
    { key: 'range', title: 'Range hitting.', body: 'Bat speed, clean striking and clearing the rope, without losing your technique.' },
    { key: '360', title: '360 scoring.', body: 'Ramps, sweeps and reverse sweeps, so no field can box you in. And knowing when to play them.' },
    { key: 'bowling', title: 'Bowling to a plan.', body: 'Pace or spin: on and off pace, hide the ball, wide and straight yorkers, hard lengths. Every ball bowled to your field.' },
    { key: 'smarts', title: 'Game smarts.', body: 'Matchups, phases and Match Centre data. Know your job in the powerplay, the middle overs and the death.' },
    { key: 'fielding', title: 'Fielding impact.', body: 'Catches, direct hits and boundary saves. The runs you save count as much as the runs you make.' },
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
        { label: 'Contact time', value: '4 hours a week' },
        { label: 'Sessions', value: 'One weeknight and one weekend session a week, at three venues' },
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
// basis for the section ... that provides the 'why' ... for parents and players."
//
// Alex, 9 Dec 2026: "reverse engineer the reviews and phrase them as questions, 'is this
// you'." So each question is written FROM one real 2026 review, in the reviewer's own words,
// and that review sits under it as the answer. Every quote is from the end-of-program survey
// (Supabase: program_feedback, July 2026), rated 4 or 5 out of 5; the three 3-out-of-5
// responses are not quoted (Alex: "leave the critical reviews out"). Spelling tidied only.
// Never name a player. Say "player", never "child" (standing Academy rule).
// (The Meta ad copy should follow this.)
const BY_PLAYER = 'Player · 2026';
const BY_PARENT = 'Parent · 2026';
const BY_PLAYER_MC = 'Player · 2026, on Match Centre';
export const WHY = {
    eyebrow: 'Why the Elite Program',
    intro: 'In the words of 2026’s players and parents.',
    players: {
        label: 'For players',
        title: ['Is this', 'you?'],
        // Batters lead with the six things players search Google for (Alex, 9 Dec 2026: "address
        // what people are searching for"): the short ball, sixes, hitting harder, scoring more
        // runs, spin and confidence (Google autocomplete, Australia, and Google Trends, Dec 2026).
        // Each answer is a 2026 player's own words: the end-of-program survey (program_feedback)
        // or their weekly journal (journal_entries, April to June 2026). Bowlers and all-rounders
        // keep their own tabs (Andy, 9 Dec 2026: "a bowling and allround element").
        roles: [
            {
                key: 'bat', label: 'Batters',
                items: [
                    {
                        problem: 'Scared of the short ball?',
                        proof: 'I did really well in the short ball mat. I wasn’t scared of getting hit and middling every ball.',
                        by: BY_PLAYER,
                        // Match Centre (scenario_balls), 2 June to 12 July 2026: balls logged short or
                        // back of a length, the 46 players who faced 20 or more, each player's first 10
                        // against their last 10. Dot balls 39.6% to 25.9%.
                        stat: {
                            lead: 'Balls not scored from: 40% at the start, 26% by the end.',
                            note: 'Match Centre, against short and back-of-a-length bowling: each player\u2019s first 10 balls and their last 10. 46 players, June and July 2026.',
                        },
                    },
                    { problem: 'Want to hit sixes?', proof: 'How to power hit effectively and get a free swing of the bat to hit straight down the ground.', by: BY_PLAYER },
                    { problem: 'Want to hit the ball harder?', proof: 'The snap of the hips and how it affected the power in a shot… without losing my head position and balance.', by: BY_PLAYER },
                    { problem: 'Hitting the fielder instead of the gap?', proof: 'The match centre helped me be smarter about where I need to get the ball into the right gaps.', by: BY_PLAYER_MC },
                    { problem: 'Stuck against spin?', proof: 'Getting to the pitch when working on spin and either going over or driving it.', by: BY_PLAYER },
                    { problem: 'Short on confidence?', proof: 'The confidence it gave me.', by: 'Player · 2026, on what they loved most' },
                ],
            },
            {
                key: 'bowl', label: 'Bowlers',
                items: [
                    { problem: 'Don’t know where batters are hitting you?', proof: 'Helped me to understand where I get hit as a bowler.', by: BY_PLAYER_MC },
                    { problem: 'No plan for the batter in front of you?', proof: 'Very helpful, used it against most batters when I was bowling.', by: BY_PLAYER_MC },
                    { problem: 'Good in the nets, but not in a game?', proof: 'Translated well as a bowler.', by: 'Player · 2026, on match simulation' },
                ],
            },
            {
                key: 'all', label: 'All-rounders',
                items: [
                    { problem: 'Want your batting, bowling and cricket IQ to all improve?', proof: 'I’ve improved heaps with my bowling, my cricket IQ and my batting.', by: BY_PLAYER },
                    { problem: 'Not sure your skills hold up in a match?', proof: 'Good chance to test my improvement and how my skills stood up in a match simulation.', by: BY_PLAYER },
                    { problem: 'Still working out what suits your game?', proof: 'The experimenting and exploring what works for you.', by: BY_PLAYER },
                ],
            },
        ],
    },
    parents: {
        label: 'For parents',
        title: ['Is this your', 'player?'],
        items: [
            { problem: 'Think your player has more shots than they show?', proof: 'Did not realise he could play these shots until these sessions.', by: BY_PARENT },
            { problem: 'Does your player struggle against spin?', proof: 'Happy to see him play spin the way he does now.', by: BY_PARENT },
            { problem: 'Does your player coast at training?', proof: 'Kids challenge themselves every day to get better.', by: BY_PARENT },
            { problem: 'Tired of sessions that feel made up on the night?', proof: 'Exceptionally planned and well-managed coaching sessions.', by: BY_PARENT },
        ],
    },
    // Travel distance was the main 2026 complaint; solved for 2027 (Andy, 8 Dec 2026: "more places
    // and more opportunities to access this program ... interweaved as a part of the messaging").
    access: {
        problem: 'Too far to travel?',
        answer: 'Not any more.',
        body: 'Three venues across Melbourne. One weeknight and one weekend session, at times that suit you.',
        venues: [
            { region: 'West', place: 'M9 Sports Centre, Ravenhall', days: 'Mon & Wed nights \u00b7 Sat \u00b7 Sun' },
            { region: 'North', place: 'Mickleham Indoor Sports Centre', days: 'Tue & Thu nights' },
            { region: 'South-East', place: 'Elite Cricket Centre, Hallam', days: 'Tue & Thu nights \u00b7 Sat & Sun afternoons' },
        ],
    },
    answer: 'Said yes? The Elite Program is built for you.',
    answerLine: '12 weeks of range hitting, 360 scoring, bowling to a plan, game smarts and fielding impact, coached the Royals way.',
};

// Coaches: the SAME coaches as the home page (Andy, 4 Dec 2026: "similar to the coaches section
// on the front page ... all the coaches that we've used previously"). The leaders and coaching
// team are imported from home-v2/homeV2Data.js in EliteProgram.jsx, never copied here, so the
// two pages can't drift. Guest coaches are framed but not named until they are announced.
// The Elite coaching group: the Academy coaching team (home-v2 TEAM) plus the specialists
// Andy added on 9 Dec 2026. Callum has no headshot on file yet, so he shows initials.
export const ELITE_EXTRA_COACHES = [
    { name: 'Harkirat Bajwa', line: 'Spin bowling · Australian U19', img: '/assets/coaches/harkirat-bajwa-halla.jpg', pos: '50% 22%' },
    { name: 'Callum Stow', line: 'Victoria & Melbourne Renegades', img: null },
];
export const COACHES = {
    eyebrow: 'Coaching and leadership',
    title: ['Royals coaching', 'and leadership.'],
    sub: 'The Elite Program is coached by the Royals Academy leadership and coaching team, with guest coaches joining across the 12 weeks.',
    guest: {
        eyebrow: 'In addition',
        title: 'Guest coaches',
        body: 'Guest coaches will join the Elite Program across the 12 weeks, in addition to our coaching team. Coaches will be announced very shortly.',
        slots: 3,
    },
};

// HIGHLIGHTS (Andy, 9 Dec 2026: "The clips don't play. There aren't enough high quality clips
// and decent stills. Also you don't need me speaking in it." Then: "THIS NEEDS TO BE IN THE
// STANDARD CAROUSEL"). The site's standard photo + video carousel (home-page/HomeMedia.jsx, as on
// the home page, Junior Royals and the coach pages). No interviews. Clips are native 1080x1350
// cuts of the 2026 program's own footage (no upscaling), sound kept; tap to play. Photos open full
// screen. Captions in the page's modern language; never name a player.
const A = '/assets/elite-program/';
export const HIGHLIGHTS_HEAD = { eyebrow: 'Inside the 12-week program', title: ['See it', 'in action.'] };
const clip = (key, title) => ({ type: 'video', src: `${A}reel-${key}.mp4`, poster: `${A}reel-${key}.webp`, title });
const photo = (file, caption, alt) => ({ type: 'image', src: A + file, caption, alt: alt || caption });
export const HIGHLIGHTS = [
    clip('power', 'Range hitting'),
    photo('squad-huddle.webp', 'One squad. The Royals way.', 'The Elite Program squad and coaches in a huddle'),
    clip('measure', 'Measured, every session'),
    clip('matchcentre', 'Match Centre: every ball logged'),
    photo('hero-spin-release.webp', 'Hide the ball. Execute.', 'Bowler releasing the ball in the nets'),
    clip('speed', 'Pace, bowled to a plan'),
    clip('spin', 'Spin, bowled to a plan'),
    photo('hero-fielding-stretch.webp', 'Fielding impact', 'Fielder at full stretch, taking the ball just above the mat'),
    clip('coaching', 'Individualised coaching'),
    clip('footwork', 'Movement and footwork'),
    photo('hero-power-swing.webp', 'Clear the rope', 'Batter mid power swing in the nets'),
    clip('briefing', 'The plan, before every session'),
];

// VOICES: one quote at a time, near the price, so the proof is there without a wall of text
// (Andy, 9 Dec 2026). Real 2026 end-of-program survey answers (program_feedback); spelling
// tidied only. 18 responses; coaching rated 4.5 out of 5 on average.
export const VOICES = {
    stat: { big: '4.5/5', score: 4.5, label: 'Coaching, rated by 2026 players and parents' },
    title: ['What players and parents', 'say.'],
    quotes: [
        { text: 'I loved the coaching and how much improvement I felt I had, as well as the coaching structure of Royals.', by: 'Player \u00b7 2026' },
        { text: 'Kids challenge themselves every day to get better. The matchups are a great tool.', by: 'Parent \u00b7 2026' },
        { text: 'I\u2019ve improved heaps with my bowling, my cricket IQ and my batting.', by: 'Player \u00b7 2026' },
        { text: 'Great effort from all the coaches. Exceptionally planned and well-managed coaching sessions. Love it.', by: 'Parent \u00b7 2026' },
        { text: 'I used to be very tentative\u2026 Now I\u2019m confident hitting anyone for six over square leg.', by: 'Player \u00b7 2026' },
        { text: 'Coaching, and positive energy throughout the sessions.', by: 'Parent \u00b7 2026' },
    ],
};

// Statements: the five things, words only, and Sid's line.
export const DEMANDS = {
    quotes: ['The number one thing is you\u2019ve got to be an outstanding fielder.'],
    quoteBy: 'Siddhartha Lahiri, Rajasthan Royals',
};

export const INCLUDED = [
    '12 weeks of the Elite Program, starting Tuesday 13 April 2027',
    'Range hitting, 360 scoring, bowling to a plan, game smarts and fielding impact',
    'Individualised sessions, with improvement measured',
    'Match Centre data and video of each participant',
];



export const HEARD = ['Instagram or Facebook', 'Google', 'Email from the Academy', 'A coach', 'A friend or teammate', 'My club or school', 'Other'];

// The early bird answers drop out by themselves after 31 December 2026.
const EARLY = earlyBirdLive();
export const FAQS = [
    { q: 'Is it just T20?', a: 'No. The Elite Program is designed to create modern all-format players. Players build the power, range and skills of the short formats, and learn to use them in every format of the game.' },
    EARLY ? { q: 'How much is it, and what is the early bird offer?', a: 'The early bird offer holds the 2026 price of $2,995 incl. GST for the 2027 program. Pay in full and the participant also gets a free Royals Academy cap, training shirt and training shorts.' }
        : { q: 'How much is it?', a: 'The 2027 program is $2,995 incl. GST. Pay in full and the participant also gets a free Royals Academy cap, training shirt and training shorts.' },
    EARLY && { q: 'Is there a price for Royals Academy members?', a: 'Yes. Royals Academy members pay the member early bird price of $2,599 incl. GST ($54.15 an hour) until midnight on Thursday 31 December 2026, then $2,995. Book through the members’ link we sent you, or text us and we’ll send it. A member is a player who did the Elite Program, Power Game Pre-Season or the Nagpur High Performance Camp in 2026, or is in one of our Performance Squads now. The member price is for that player only. At sign-up you tell us which program they did, and we check it.' },
    { q: 'What does it work out to per hour?', a: `The program is 12 weeks of 4 hours of coaching a week: 48 hours. At $2,995 that is $62.40 an hour${EARLY ? ', and $54.15 an hour at the member early bird price' : ''}.` },
    { q: 'Can I secure a spot for $499?', a: `Yes. Pay a $499 deposit today, then the rest in equal monthly payments on the 1st of each month, with the last one on 1 June 2027. It’s the same price as paying in full: $2,995 incl. GST${EARLY ? ', or $2,599 at the member early bird price' : ''}. The payments come off the card you book with, automatically, and stop after the last one.` },
    { q: 'Who is the Elite Program for?', a: 'Participants aged 10 to 25 who meet the program’s playing standard and want to become modern all-format players. Participants 18 and over book for themselves; under 18, a parent or guardian books.' },
    { q: 'What is the playing standard?', a: 'The minimum playing standard is VMCU / Country representative cricket or higher, or senior club cricket at Premier, Sub-District or association 2nd XI level and up. At sign-up each participant nominates where they have played, and our coaching team reviews every participant against this benchmark. If a participant isn’t yet at this standard, we reserve the right to recommend a more suitable Royals program, or, if they’d prefer not to continue, to refund the program fee less a $50 administration fee.' },
    { q: 'Where and when is it?', a: 'The program runs for 12 weeks from Tuesday 13 April 2027. Each week is one weeknight and one weekend session. In the West, at M9 Sports Centre in Ravenhall, sessions run on Monday and Wednesday nights, Saturdays and Sundays. At Mickleham Indoor Sports Centre they run on Tuesday and Thursday nights, with the weekend session at Ravenhall or Hallam. At Elite Cricket Centre in Hallam they run on Tuesday and Thursday nights from 5:30 to 9:30pm, and Saturday and Sunday afternoons from 2 to 6pm. When you book, choose your preferred weeknight and weekend session. Preferences are subject to final availability: the RRA Melbourne team will endeavour to give you your preferred time, and we will confirm your sessions before the program starts.' },
    { q: 'What if a participant misses a week?', a: 'Tell your coach as early as you can and we will help the participant catch up.' },
    { q: 'What is the refund policy?', a: 'Our Terms & Conditions set out refunds and changes. Nothing in them limits your rights under the Australian Consumer Law.' },
    { q: 'What does a participant need?', a: 'Their own cricket gear and the Royals Academy training shirt. Pay in full and the shirt, shorts and cap are free; on instalments the shirt is $29.95 incl. GST if they need one.' },
].filter(Boolean);

// The film's closing line and Sid's sign-off, as spoken.
export const FINAL = {
    title: ['2026 set the standard.', '2027 will be our biggest program yet.'],
    body: 'More places. More sessions. Don\u2019t miss out.',
    signoff: 'Let\u2019s play the Royals way. Halla Bol!',
    signoffBy: 'Siddhartha Lahiri, Rajasthan Royals',
};
