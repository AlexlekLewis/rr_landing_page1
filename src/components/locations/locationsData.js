// ─────────────────────────────────────────────────────────────
// WHAT IS AT EACH CENTRE: programs, coaches, photos and videos (Andy, 27 Nov 2026: "feed
// through the programs that are actually available ... make sure the coaches that are in those
// locations appear there. So you pull them from the different areas of our website").
//
// Nothing here is typed twice. Each list is read from the page that owns it:
//   programs        → the Programs menu (Navbar PROGRAMS_DROPDOWN, via programs/programsData.js)
//   where they run  → each program's own data file (AT below)
//   coaches         → /coaches (coaches/coachesPageData.js)
//   photos, videos  → the Junior Royals and Private Coaching galleries, tagged by centre (TAGS)
// So a program added to the menu, a coach moved to another centre or a night that has finished
// changes these pages by itself.
// ─────────────────────────────────────────────────────────────

import { ALL_COACHES, coachAt } from '../coaches/coachesPageData';
import { JR_PHOTOS, JR_VIDEOS } from '../junior-royals-t3/jrTerm4Data';
import { RAVENHALL } from '../invitation/invitations';
import { VENUES } from './venues';
import { localProgramsAt, everywherePrograms } from './centrePrograms';

// ── WHAT RUNS AT EACH CENTRE ──────────────────────────────
// Built per centre, from each program's own data, in centrePrograms.js.
export const programsAt = (slug, now = new Date()) => localProgramsAt(slug, now);

// ── COACHES ───────────────────────────────────────────────
// The /coaches list and its own "who coaches where" rule, most experienced first.
export const coachesAt = (slug) => ALL_COACHES.filter((c) => coachAt(c, slug));

// ── PHOTOS AND VIDEOS, TAGGED BY CENTRE ───────────────────
// A photo is tagged to a centre only when the centre is visible in it: the "M" logo on the
// back net is Mickleham Indoor Sports Centre; the "ECC Elite Cricket Centre" boards are
// Cranbourne North (junior-royals-t3/jrTerm4Data.js). Anything we cannot place stays untagged.
//
// TO TAG A PHOTO OR VIDEO: add its file to the list for that centre. It must already be on
// the Junior Royals page (JR_PHOTOS, JR_VIDEOS) or be written out in full in EXTRA below.
// A centre with nothing tagged has no gallery.
const jr = (name) => `/assets/junior-royals/gallery/${name}.webp`;
const jrBenefit = (name) => `/assets/junior-royals/benefits/${name}.webp`;
const jrVideo = (name) => `/junior-royals/videos/${name}.mp4`;

// Media that is not in the Junior Royals lists. Wording as on the page it comes from.
const loc = (name) => `/assets/locations/${name}.webp`;
const EXTRA = [
    // Content Archive selects (RRA_Master_Index, Select = Y), tagged by the venue visible in the photo:
    // the Mickleham Indoor Sports Centre sign, or the Elite Cricket Centre nets (GPS: Cranbourne North).
    // Adults only are named; never a child.
    { type: 'image', src: loc('mick-circle-alex-sid'), alt: 'Players in a circle at Mickleham Indoor Sports Centre with head coach Alex Lewis and Siddhartha Lahiri of the Rajasthan Royals', caption: 'Squad circle with Alex Lewis and Sid Lahiri' }, // A000028
    { type: 'image', src: loc('mick-sid-briefing'), alt: 'Siddhartha Lahiri of the Rajasthan Royals briefing players under the Mickleham Indoor Sports Centre sign', caption: 'Sid Lahiri briefs the squad' }, // A000029
    { type: 'image', src: loc('crn-warm-up-wide'), alt: 'Warm-up on the indoor turf at the Elite Cricket Centre, Cranbourne North', caption: 'Warming up at the Elite Cricket Centre' }, // A000015
    { type: 'image', src: loc('crn-down-the-nets'), alt: 'Batters training down the nets at the Elite Cricket Centre, Cranbourne North, with video tablets on tripods', caption: 'Down the nets, with video on every lane' }, // A000016
    { type: 'image', src: loc('crn-sid-indoor-turf'), alt: 'Siddhartha Lahiri of the Rajasthan Royals with a guest in front of the nets at the Elite Cricket Centre, Cranbourne North', caption: 'Sid Lahiri at the Elite Cricket Centre' }, // A000019
    { type: 'image', src: loc('crn-andy-sid-selfie'), alt: 'Founder Andy Crook with Siddhartha Lahiri of the Rajasthan Royals at the Elite Cricket Centre, Cranbourne North', caption: 'Andy Crook and Sid Lahiri' }, // A000022
    // premium-coaching/premiumCoachingMedia.js VIDEOS
    { type: 'video', src: '/assets/premium-coaching/still-1to2-mickleham.mp4', poster: '/assets/premium-coaching/still-1to2-mickleham.jpg', title: 'Learning together', caption: 'Hands-on with one batter while a second works alongside.' },
];

export const TAGS = {
    mickleham: [
        loc('mick-circle-alex-sid'),
        loc('mick-sid-briefing'),
        jr('girl-batting-pull'),
        jrVideo('pull-shots'),
        jr('batting-with-coach'),
        '/assets/premium-coaching/still-1to2-mickleham.mp4',
        jr('hands-on-batting'),
    ],
    'cranbourne-north': [
        loc('crn-warm-up-wide'),
        loc('crn-down-the-nets'),
        jr('coach-demo-bat'),
        jrBenefit('small-group-two-coaches'),
        jr('ecc-bowling-pair'),
        jrBenefit('warm-up-run'),
        loc('crn-sid-indoor-turf'),
        loc('crn-andy-sid-selfie'),
    ],
    hallam: [],
    ravenhall: [],
};

// Benefit photos carry their file name as a caption on the Junior Royals page (never shown
// there), so they get a real one here.
const CAPTIONS = {
    [jrBenefit('small-group-two-coaches')]: 'Small groups, two coaches',
    [jrBenefit('warm-up-run')]: 'Warming up',
};

const POOL = [
    ...[JR_PHOTOS.hero, JR_PHOTOS.heroFeature, ...JR_PHOTOS.gallery, ...JR_PHOTOS.benefits].map((p) => ({ ...p, type: 'image' })),
    ...JR_VIDEOS.map((v) => ({ ...v, type: 'video' })),
    ...EXTRA,
];

export const mediaAt = (slug) => (TAGS[slug] || []).flatMap((src) => {
    const m = POOL.find((x) => x.src === src);
    return m ? [{ ...m, caption: CAPTIONS[src] || m.caption }] : [];
});

// ── THE CENTRE, WITH EVERYTHING JOINED ON ─────────────────
export const venueView = (v, now = new Date()) => ({
    ...v,
    programs: v.comingSoon ? [] : programsAt(v.slug, now),
    everywhere: v.comingSoon ? [] : everywherePrograms(now),
    coaches: v.comingSoon ? [] : coachesAt(v.slug),
    media: mediaAt(v.slug),
    // Ravenhall's opening sessions are by invitation; the centre page links to that list while it is open.
    invitation: v.invitationRoute && RAVENHALL.route === v.invitationRoute && RAVENHALL.open ? RAVENHALL : null,
});

export const allVenues = (now = new Date()) => VENUES.map((v) => venueView(v, now));

// ── SEARCH (/locations) ───────────────────────────────────
// Matches what a family might type: a suburb, a nearby suburb, a postcode, the centre's name,
// a side of town ("north", "south east", "west"), a program or a coach.
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const searchText = (view) => norm([
    view.name, view.fullName, view.suburb, view.area, view.region, view.address, view.near,
    ...view.programs.map((p) => p.name),
    ...view.coaches.map((c) => c.name),
].join(' '));

export const searchVenues = (views, query) => {
    const words = norm(query).split(' ').filter(Boolean);
    if (!words.length) return views;
    return views.filter((v) => {
        const text = searchText(v);
        return words.every((w) => text.includes(w));
    });
};
