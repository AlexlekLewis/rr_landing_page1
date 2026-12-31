// ─────────────────────────────────────────────────────────────
// EACH PROGRAM, AS IT RUNS AT ONE CENTRE (Andy, 7 Dec 2026: "whenever there's a program running,
// it's very clear on each of the individual location sites what is being run, and it's fully
// available ... adapt everything that is on the main page of that program to the individual
// site where it is being delivered").
//
// One builder per program: (centre slug, now) → the card for that centre, or null when the
// program does not run there (or is not taking families right now). Every fact is read from the
// program's own data file, the same one its own page and booking form read, so a price, a night,
// a coach or a date changed there changes here too. Nothing is typed twice.
//
// The booking button opens the program's own form with this centre already chosen
// (lib/centreParam.js: `?centre=<slug>`). Payment, the training shirt, the governance boxes and
// the confirmation page all stay on the program's form, untouched.
//
// LOCAL programs run at the centre. EVERYWHERE programs (the India camp) are open to players
// from every centre, so every open centre page lists them under their own heading.
// A NEW PROGRAM MUST BE ADDED HERE: locations.test.ts fails until it is.
// ─────────────────────────────────────────────────────────────

import { JR_T4, GROUPS, PRICE as JR_PRICE, nextSession, sessionLong, bookingOpen as jrOpen } from '../junior-royals-t3/jrTerm4Data';
import { PROGRAM as SC, CLUBS as SPIN_CLUBS, PRICES as SC_PRICES, INCLUDED as SC_INCLUDED, CHRISTMAS_BREAK as SC_BREAK, upcomingNights } from '../spin-club/scOptions';
import { ACTIVE_CENTRES as SQUAD_CENTRES, MIN_AGE as PS_MIN, MAX_AGE as PS_MAX, MEMBERSHIP, MEMBER_INCLUDES, money as psMoney } from '../performance-squads/data';
import { CENTRES as PC_CENTRES, COACHES as PC_COACHES, HERO as PC_HERO, FORMATS as PC_FORMATS } from '../premium-coaching/premiumCoachingData';
import { PROGRAM as ELITE, ENTRY as ELITE_ENTRY, INSIDE as ELITE_INSIDE, HERO as ELITE_HERO, CTA as ELITE_CTA, OFFER as ELITE_OFFER, offerLive as eliteOfferLive } from '../elite-program/eliteData';
import { VENUES as ELITE_VENUES, PRICE as ELITE_PRICE, DEPOSIT as ELITE_DEPOSIT, isOpen as eliteOpen, ROUTE as ELITE_ROUTE } from '../../lib/eliteProgram2027';
import { EARLY_BIRD_ENDS as CAMP_EARLY_BIRD_ENDS } from '../../lib/hpcCamp2027';
import { money as eliteMoney } from '../elite-program/eliteData';
import { HPC_CAMP_SLIDE, SLIDE_PHOTO } from '../home-v2/homeV2Data';
import { bookingHref } from '../../lib/centreParam';

const suburbSlug = (suburb) => String(suburb || '').toLowerCase().replace(/\s+/g, '-');
const photo = (route) => SLIDE_PHOTO[route] || {};
const jrMoney = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

// ── JUNIOR ROYALS (junior-royals-t3/jrTerm4Data.js) ───────
const juniorRoyals = (slug, now) => {
    const c = JR_T4.centres.find((x) => x.value === slug);
    if (!c) return null;
    const open = jrOpen(c, now);
    const next = nextSession(c, now);
    return {
        key: 'junior-royals',
        seoName: 'Junior Royals',
        route: '/junior-royals',
        name: 'Junior Royals',
        status: open ? 'Booking now · join any week' : 'On the Christmas break',
        open,
        ages: { min: JR_T4.ageMin, max: JR_T4.ageMax },
        forLine: `Ages ${JR_T4.ages}. ${JR_T4.heroFor[0]}, up to skilled under-10s.`,
        lead: JR_T4.heroLead,
        facts: [
            { k: 'Ages', v: JR_T4.ages },
            { k: 'When', v: `${c.night}: ${GROUPS.map((g) => `ages ${g.ages} ${g.time}`).join(', ')}` },
            { k: 'Price', v: `${jrMoney(JR_PRICE.weekly)} a week, incl. GST. No upfront term fee.` },
            open && next
                ? { k: 'Next session', v: sessionLong(next) }
                : { k: 'Sessions', v: 'On the Christmas break' },
            open && { k: 'Before Christmas', v: `Last session ${c.lastSessionLong}` },
        ].filter(Boolean),
        included: JR_T4.benefits.slice(0, 4).map((b) => b.head),
        note: open ? JR_T4.shirtLine : undefined,
        cta: open ? { label: `${JR_T4.ctaLabel} at ${c.suburb}`, href: bookingHref('/junior-royals', slug, 'registration-form') } : null,
        more: { label: 'Full Junior Royals details', href: '/junior-royals' },
        src: photo('/junior-royals').src,
        alt: photo('/junior-royals').alt,
        position: photo('/junior-royals').position,
    };
};

// ── SPIN CLUB (spin-club/scOptions.js) ────────────────────
const spinClub = (slug, now) => {
    const club = SPIN_CLUBS.find((c) => suburbSlug(c.suburb) === slug);
    const nights = upcomingNights(now);
    if (!club || !nights.length) return null;
    const price = SC_PRICES[0];
    return {
        key: 'spin-club',
        seoName: 'Spin Club',
        route: '/spin-club',
        name: club.name,
        status: `Next night: Wednesday ${nights[0].label}`,
        open: true,
        ages: { min: 10, max: 25 },
        forLine: `Spin bowlers aged ${SC.ages}, every type of spin, any standard.`,
        lead: `${SC.sessionLength} of spin bowling every ${SC.day}, coached by ${club.coach.name} (${club.coach.spin.toLowerCase()}: ${club.coach.creds.join(', ')}).`,
        facts: [
            { k: 'Ages', v: SC.ages },
            { k: 'When', v: `Every ${SC.day}, ${SC.time}` },
            { k: 'Price', v: `${price.headline} ${price.unit}, incl. GST` },
            { k: 'Coach', v: `${club.coach.name}, ${club.coach.role.split(' — ')[0]}` },
            { k: 'Next night', v: `Wednesday ${nights[0].label}` },
        ],
        included: SC_INCLUDED.map(([head]) => head),
        note: SC_BREAK.line,
        cta: { label: `Join ${club.name}`, href: bookingHref('/spin-club', slug, 'apply') },
        more: { label: 'Full Spin Club details', href: '/spin-club' },
        src: club.coach.photo,
        alt: `${club.coach.name}, ${club.coach.role}`,
        position: '50% 20%',
    };
};

// ── PERFORMANCE SQUADS (performance-squads/data.js) ───────
const performanceSquads = (slug) => {
    const c = SQUAD_CENTRES.find((x) => suburbSlug(x.suburb) === slug);
    if (!c) return null;
    return {
        key: 'performance-squads',
        seoName: 'Performance Squads',
        route: '/performance-squads',
        name: `${c.name} Performance Squad`,
        status: 'Register your interest',
        open: true,
        ages: { min: PS_MIN, max: PS_MAX },
        forLine: `Ambitious players aged ${PS_MIN} to ${PS_MAX} who want to train and play the Royals way all year.`,
        lead: `This centre is home of the ${c.name} squad, led by ${c.coachTitle} ${c.coach}.`,
        facts: [
            { k: 'Ages', v: `${PS_MIN} to ${PS_MAX}` },
            { k: 'Training', v: 'Every week, on Monday nights' },
            { k: c.coachTitle, v: c.coach },
            { k: 'Membership', v: `${psMoney(MEMBERSHIP.joiningFee)} joining fee, then ${psMoney(MEMBERSHIP.weeklyFee)} a week` },
            { k: 'Entry', v: 'By trial and selection' },
        ],
        included: MEMBER_INCLUDES.slice(0, 4).map((m) => m.title),
        cta: { label: 'Register Your Interest', href: '/performance-squads' },
        more: null,
        src: photo('/performance-squads').src,
        alt: photo('/performance-squads').alt,
        position: photo('/performance-squads').position,
    };
};

// ── ROYALS PRIVATE COACHING (premium-coaching/premiumCoachingData.js) ──
// No prices on the page (Andy, 18 Nov 2026: the price shows once a family picks a coach).
const privateCoaching = (slug) => {
    const c = PC_CENTRES.find((x) => x.slug === slug);
    if (!c) return null;
    const coaches = PC_COACHES.filter((k) => k.centres.includes(slug)).map((k) => k.name);
    return {
        key: 'private-coaching',
        seoName: 'private coaching',
        route: '/private-coaching',
        name: 'Royals Private Coaching',
        status: 'Bookings open',
        open: true,
        ages: null,
        forLine: 'Players of any age who want their own coach, their own net and real data on their game.',
        lead: `${PC_HERO.forList[1]}, with ${PC_FORMATS.map((f) => f.label).join(' or ')} coaching and our tech in the lane: Match Centre, bowling maps and heat maps.`,
        facts: [
            { k: 'Format', v: PC_HERO.facts[0].value },
            coaches.length && { k: 'Coaches here', v: coaches.join(', ') },
            { k: 'When', v: 'Times you agree with your coach' },
            { k: 'Price', v: 'Shown when you choose a coach and book' },
        ].filter(Boolean),
        included: PC_HERO.forList.slice(0, 3),
        cta: { label: `Find a Coach at ${c.suburb}`, href: bookingHref('/private-coaching', slug, 'coaches') },
        more: { label: 'How private coaching works', href: '/private-coaching' },
        src: photo('/private-coaching').src,
        alt: photo('/private-coaching').alt,
        position: photo('/private-coaching').position,
    };
};

// Two sessions a week (one weeknight, one weekend) at the venues in lib/eliteProgram2027.js.
const eliteSessions = (venue) => {
    const list = (venue.sessions || []).map((x) => (x.time ? `${x.label} ${x.time}` : x.label));
    const away = ELITE_ENTRY.weekendElsewhere?.[venue.slug];
    const days = list.length ? list.join(', ') : 'Session days to be confirmed';
    return `${venue.venue}: ${days}${away ? `. Weekend session: ${away.replace(/^At /, "at ")}` : ''}.`;
};

// ── ELITE PROGRAM 2027 (elite-program/eliteData.js, lib/eliteProgram2027.js) ──
const eliteProgram = (slug, now) => {
    const venue = ELITE_VENUES.find((v) => v.slug === slug);
    if (!venue || !eliteOpen(now)) return null;
    const early = eliteOfferLive(now);
    return {
        key: 'elite-program',
        seoName: 'Elite Program',
        route: ELITE_ROUTE,
        name: `${ELITE.name} ${ELITE.year}`,
        status: early ? `${ELITE_OFFER.badge} · ends ${ELITE_OFFER.deadlineShort}` : 'Booking now',
        open: true,
        ages: { min: 10, max: 25 },
        forLine: `${ELITE.ages}, playing representative or senior club cricket.`,
        lead: ELITE_HERO.sub,
        facts: [
            { k: 'Ages', v: ELITE.ages.replace(/^Ages /, '') },
            { k: 'Starts', v: `${ELITE.startShort} · ${ELITE.weeks} weeks` },
            { k: 'At this centre', v: eliteSessions(venue) },
            early
                ? { k: 'Early bird', v: `${eliteMoney(ELITE_PRICE)} incl. GST, or a ${eliteMoney(ELITE_DEPOSIT)} deposit and the rest monthly` }
                : { k: 'Price', v: 'See the program page' },
            { k: 'Entry', v: (ELITE_ENTRY.facts || []).find((f) => f.label === 'Minimum playing standard')?.more?.split(',')[0] || 'Representative or senior club cricket' },
        ],
        included: ELITE_INSIDE.pillars.slice(0, 4).map((p) => p.name),
        note: early ? ELITE_OFFER.body : undefined,
        cta: { label: ELITE_CTA.replace(/^./, (s) => s.toUpperCase()), href: bookingHref(ELITE_ROUTE, slug, 'register-pay') },
        more: { label: 'Full Elite Program details', href: ELITE_ROUTE },
        src: ELITE_HERO.img,
        alt: ELITE_HERO.imgAlt,
        position: ELITE_HERO.imgPos,
    };
};

// ── OPEN TO EVERY CENTRE ──────────────────────────────────
// High Performance Camp, India (Andy, 7 Dec 2026: "If it's a generic program, for example,
// like the high performance center trip, then that's fine too").
const hpcCamp = () => ({
    key: 'tours',
    route: '/tours',
    name: HPC_CAMP_SLIDE.title,
    status: Date.now() < Date.parse(CAMP_EARLY_BIRD_ENDS) ? 'Now booking · Early Bird' : 'Now booking',
    open: true,
    ages: null,
    forLine: 'Open to players from every centre.',
    lead: `${HPC_CAMP_SLIDE.line}.`,
    facts: [],
    included: [],
    cta: { label: HPC_CAMP_SLIDE.cta, href: HPC_CAMP_SLIDE.href },
    more: { label: 'Come to the Info Night', href: '/tours/info-night' },
    src: HPC_CAMP_SLIDE.src,
    alt: HPC_CAMP_SLIDE.alt,
});

// Program route → builder. Order = the order on the centre page.
export const LOCAL = {
    '/junior-royals': juniorRoyals,
    '/spin-club': spinClub,
    '/performance-squads': performanceSquads,
    [ELITE_ROUTE]: eliteProgram,
    '/private-coaching': privateCoaching,
};
export const EVERYWHERE = {
    '/tours': hpcCamp,
};
// Menu programs that are neither (a one-day event at a club ground, not at a centre).
export const ELSEWHERE = ['/lower-plenty-junior-royals-day'];

// A program whose data file changes shape is left off the centre page instead of crashing it
// (9 Dec 2026: the Elite entry standard was restructured and the Mickleham, Hallam and Ravenhall
// pages went blank). locations.test.ts calls every builder unguarded, so the break is still caught.
const guard = (route, build) => (...args) => {
    try {
        return build(...args);
    } catch (e) {
        if (typeof console !== 'undefined') console.error(`centre pages: ${route} left off`, e);
        return null;
    }
};

export const localProgramsAt = (slug, now = new Date()) =>
    Object.entries(LOCAL).map(([route, build]) => guard(route, build)(slug, now)).filter(Boolean);

export const everywherePrograms = (now = new Date()) =>
    Object.entries(EVERYWHERE).map(([route, build]) => guard(route, build)(now)).filter(Boolean);
