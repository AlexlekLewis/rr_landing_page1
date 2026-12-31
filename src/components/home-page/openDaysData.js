// The current "what's on" announcements for the home page, in display order.
// The first entry is visually highlighted in the modal. Rendered by both the
// home-page modal (OpenDaysModal) and the ticker (OpenDaysTicket).
//
// THE TICKER ONLY SHOWS `name` AND `tag`. Anything that must reach every
// visitor — above all WHO THE THING IS FOR — belongs in the tag, not the
// detail, or the ticker never says it.
//
// KEEP THIS HONEST: anything listed here is being actively promoted to every
// visitor who lands on the home page, so a closed or full program must come out
// the moment it closes. Power Game Pre-Season came out on 6 Aug 2026 and the
// India High Performance Camp on 20 Aug 2026, both because enrolment had
// closed. The School Holiday Camp came out on 26 Sep 2026 (Alex). A closed
// program that is still real belongs in the nav Programs dropdown and the
// sitemap rather than here.
//
// Performance Squads STAYS (Alex, 26 Sep 2026): its September trials are done,
// but the next intake is real, so the row asks for interest instead of
// announcing a closed door. Do not drop this page from the list.
//
// The Open Age T20 Trial and the junior sessions with Sid finished on 4–5 Oct
// 2026 and came out on 16 Oct 2026 (ten days late — check the review dates).
//
// ORDER = nearest real deadline first. Review dates:
//   Power League       — 26 Oct 2026, the day after the game (drops out at 9pm Tue 20 Oct)
//   Performance Squads — when the next intake has dates, put them in the tag
//   Spin Club          — 17 Dec 2026, the start of the Christmas break (back 27 Jan)
//   Junior Royals T4   — 16 Dec 2026, the last Term 4 session
//
// Each item links via a full-page <a href> so the global Meta Pixel PageView
// fires on arrival at the destination. Every line has to make sense to someone
// who has never heard of us — say what the thing is, who it's for, and what
// the next step is.
import { ROUTE as ELITE_ROUTE, earlyBirdLive, DEPOSIT, plansFor } from '../../lib/eliteProgram2027';
import { ANNOUNCEMENT as LP_JR_DAY_ANNOUNCEMENT, lpJrDayOpen } from '../lower-plenty-junior-royals-day/lpJrDayPromo';
import { ANNOUNCEMENT as POWER_LEAGUE_ANNOUNCEMENT, powerLeagueOpen } from '../power-league/plPromo';

// Power League matches, Sun 15 Nov 2026 (Andy, 28 Oct 2026: "add event as Power
// League matches that are now on November 15"). TICKER ONLY, no link. Since 30 Oct
// /power-league describes 15 Nov and takes nominations, so the linked open
// invitation below runs until nominations close (Tue 10 Nov, 9pm) and this line
// takes over after that: the ticker never carries two Power League rows. It drops
// out by itself after the day. REVIEW 16 NOV 2026: remove it.
const POWER_LEAGUE_NOV_ENDS = Date.parse('2026-11-16T00:00:00+11:00');
const POWER_LEAGUE_NOV = {
    key: 'power-league-15-nov',
    name: 'Power League',
    tag: 'Performance Squad T20 matches · Sun 15 Nov',
    tickerOnly: true,
};

// The Elite deposit plan is on offer until bookings close (eliteProgram2027.js).
const depositLive = () => plansFor(new Date()).some((p) => p.id === 'instalments');

const SPIN_CLUB_BACK = Date.parse('2027-01-27T00:00:00+11:00');

export const ANNOUNCEMENTS = [
    ...(!powerLeagueOpen() && Date.now() < POWER_LEAGUE_NOV_ENDS ? [POWER_LEAGUE_NOV] : []),
    // Power League open invitation, now Sun 15 Nov 2026 (first set for 25 Oct, rained
    // out; Alex, 19 Oct 2026: "make sure it's on the main modal"). Nearest real
    // deadline (Tue 10 Nov, 9pm) and it drops out by itself at that moment
    // (powerLeagueOpen). REVIEW 16 NOV 2026: remove it and its import.
    ...(powerLeagueOpen() ? [POWER_LEAGUE_ANNOUNCEMENT] : []),
    // Junior Royals Are Coming to Lower Plenty ($10), now Sun 15 Nov 2026 (first set
    // for 25 Oct, rained out). Nearest real deadline (Fri 13 Nov, 9pm), and it drops
    // out by itself at that moment (lpJrDayOpen). REVIEW 16 NOV 2026: remove it and
    // its import.
    ...(lpJrDayOpen() ? [LP_JR_DAY_ANNOUNCEMENT] : []),
    {
        // Elite Program 2027 (Andy, 9 Dec 2026: "make this discoverable now on home page").
        // Early bird ends 31 Dec 2026; the tag drops the early bird by itself after that.
        key: 'elite-program-2027',
        name: 'Elite Program 2027',
        // Leads with the deposit offer while it runs (Andy, 15 Dec 2026); figures from eliteProgram2027.js.
        tag: [depositLive() && `Secure your spot for $${DEPOSIT.toLocaleString('en-AU')}`, 'Players 10 to 25 · 12 weeks from 13 April', earlyBirdLive() && 'early bird until 31 Dec'].filter(Boolean).join(' · '),
        detail: ['Ravenhall, Mickleham & Hallam', earlyBirdLive() && '2027 at the 2026 price of $2,995 until 31 Dec · Royals Academy members $2,599'].filter(Boolean).join(' · '),
        href: ELITE_ROUTE,
        badge: 'Secure your place',
    },
    {
        // It says "register your interest" rather than "trials full": the
        // September trials and the open age trial are done, and a closed door on
        // the home page loses a player who would have waited.
        key: 'performance-squads',
        name: 'Performance Squads',
        tag: 'Our representative squads, players 10 to 25 · register your interest for the next intake',
        // The promise the Performance Squads page itself makes (TrialsSection).
        detail: 'Mickleham & Cranbourne North · we let you know as soon as the next trial dates are set',
        href: '/performance-squads',
        badge: 'Register interest',
    },
    {
        key: 'spin-club',
        name: 'Spin Club',
        // Weekly subscription since 27 Nov 2026 (spin-club/scOptions.js).
        // On its Christmas break until Wed 27 Jan 2027, then the line goes back by itself.
        tag: `Spin bowlers 10 to 25 · ${Date.now() < SPIN_CLUB_BACK ? 'back Wednesday 27 January' : 'every Wednesday'}, 6:00–7:30pm · $60 a week`,
        detail: 'Mickleham & Cranbourne North · a weekly subscription holds your spot, $60 incl. GST',
        href: '/spin-club',
        badge: 'Hold your spot',
    },
    {
        key: 'junior-royals-t4',
        name: 'Junior Royals',
        // Register interest for 2027 (Andy, 15 Dec 2026), same as the page's own banner.
        tag: 'Weekly coaching for boys and girls aged 7 to 12 · register your interest for 2027',
        detail: 'Be the first to know when 2027 sessions open at your centre · free to register',
        href: '/junior-royals',
        badge: 'Register interest',
    },
];
