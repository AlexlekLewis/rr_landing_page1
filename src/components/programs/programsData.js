// ─────────────────────────────────────────────────────────────
// /programs: ONE PAGE WITH EVERY PROGRAM (Andy, 23 Nov 2026: "I want a page dedicated to
// programs ... a catch-all page so people can select where they might want to go to").
// Every "View All Programs" / "Explore All Programs" button on the site lands here.
//
// The list is the Programs menu itself (Navbar PROGRAMS_DROPDOWN), so a program added to or
// taken off the menu is added to or taken off this page too. The words on each card are the
// What's On lines (home-page/openDaysData ANNOUNCEMENTS) where a program has one, otherwise
// the wording already approved on that program's own page (EXTRA below). Photos: the home-page
// banner photo for that program.
// ─────────────────────────────────────────────────────────────

import { PROGRAMS_DROPDOWN } from '../Navbar';
import { priceTier } from '../../lib/hpcCamp2027';
import { ANNOUNCEMENTS } from '../home-page/openDaysData';
import { SLIDE_PHOTO, HPC_CAMP_SLIDE } from '../home-v2/homeV2Data';

// Names, photos and wording for programs that have no What's On line.
const EXTRA = {
    '/spin-club': { name: 'Spin Club' },
    // Royals Private Coaching (Andy, 23 Nov 2026: every private coaching link goes to /private-coaching).
    // Wording: the page's own SEO description (seo/pageSeo.js). Photo: the page's hero (homeV2Data).
    '/private-coaching': {
        name: 'Royals Private Coaching',
        line: '1-to-1 and training partner coaching with Royals Academy coaches and tech: Match Centre, bowling maps, heat maps.',
        detail: 'Cranbourne North, Hallam, Mickleham and Ravenhall · enquire now',
        cta: 'Enquire Now',
    },
    '/tours': {
        name: 'High Performance Camp · India',
        line: HPC_CAMP_SLIDE.line,
        // Dates per /tours (Andy, 1 Dec 2026): arrive 27 March, depart 10 April 2027.
        detail: `Two weeks at the home of the Royals, 27 March to 10 April 2027. Now booking${priceTier() === 'early' ? ': Early Bird prices until 31 December 2026' : ''}.`,
        src: HPC_CAMP_SLIDE.src,
        alt: HPC_CAMP_SLIDE.alt,
        cta: 'Book Now',
    },
};

export const ALL_PROGRAMS = PROGRAMS_DROPDOWN.map((p) => {
    const a = ANNOUNCEMENTS.find((x) => x.href === p.route) || {};
    const x = EXTRA[p.route] || {};
    const photo = SLIDE_PHOTO[p.route] || {};
    return {
        route: p.route,
        name: x.name || a.name || p.label,
        badge: p.badge,
        green: /green/.test(p.badgeColor || ''),
        line: x.line || a.tag || '',
        detail: x.detail || a.detail || '',
        src: x.src || photo.src || '/assets/hero-vs-full.jpg',
        alt: x.alt || photo.alt || '',
        position: photo.position,
        cta: x.cta || 'View Program',
    };
});
