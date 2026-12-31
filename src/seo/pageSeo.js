import { COACHES } from '../components/premium-coaching/premiumCoachingData.js';
// Central SEO config for all public pages, consumed by <RouteSeo/> (react-helmet-async).
// One entry per public route. Titles target the non-branded category terms we currently
// rank for NOTHING on (per the GSC baseline: 100% branded traffic today).
//   - title:       aim <= 60 chars (Google truncates beyond ~60)
//   - description: aim <= 155 chars
//   - canonical:   optional path override (defaults to baseUrl + pathname)
//   - ogImage:     optional path override (defaults to SITE.defaultOgImage)
// Canonical URLs only: use /mickleham (not the /private-coaching 308) and /elite-royals
// as the primary for the shared Elite/PowerGame page (/PGP2026 canonicalises to it).

import { NEWS_STORIES } from '../components/news/newsStories.js';
import { INVITATION_SEO } from '../components/invitation/invitations.js';
import { LOCATIONS_SEO } from '../components/locations/venues.js';

export const SITE = {
  name: 'Rajasthan Royals Academy Melbourne',
  baseUrl: 'https://rramelbourne.com',
  // 1200x630 share cards, one per main page (public/assets/share). Made by scripts/share-cards.cjs.
  defaultOgImage: '/assets/share/academy.jpg',
  locale: 'en_AU',
};

// Fallback for any public route not explicitly listed below.
export const DEFAULT_SEO = {
  title: 'Rajasthan Royals Academy Melbourne | Cricket Coaching',
  description:
    "Melbourne's Rajasthan Royals cricket academy — junior programs, elite squads, private coaching and holiday camps.",
};

// /PGP2026: the closed 2026 Power Game page. /elite-royals is now the Elite Program 2027 page.
const ELITE = {
  title: 'Power Pre-Season: Elite Cricket Melbourne | Rajasthan Royals',
  description:
    'An 8-week elite cricket pre-season in Melbourne — build power with bat and ball and start round one ahead. For rep, Premier and pathway players.',
};

export const PAGE_SEO = {
  // Invitation-list pages (/ravenhall …): titles and share images live with each
  // campaign in components/invitation/invitations.js.
  ...INVITATION_SEO,
  // Spin Club — ANNOUNCED 26 Sep 2026 (Alex): it is in the nav, the home-page
  // modal and the ticker, so the noindex came off and the route went into the
  // sitemap. A page we promote to every visitor should not be hidden from search.
  // Power League nomination day: first set for Sun 25 Oct 2026 (rained out), now
  // Sun 15 Nov 2026 (Alex, 30 Oct 2026). Nominations close Tue 10 Nov, 9pm. This
  // page is time-boxed, so take it down or repoint it after the day.
  '/power-league': {
    title: 'Play in the Power League | Rajasthan Royals Academy Melbourne',
    description:
      'Play one T20 game alongside Rajasthan Royals Academy Performance Squad players in Melbourne on Sunday 15 November, games from 1pm, Montmorency Park. Ages 10 to 25, any club. $35 incl. GST, only if picked. Nominations close Tuesday 10 November, 9pm.',
  },
  // "Junior Royals are coming to Lower Plenty" (the event's name since 18 Oct 2026).
  // First set for Sun 25 Oct 2026 (called off for the weather, 23 Oct); BACK ON for
  // Sun 15 Nov 2026 (Alex, 30 Oct 2026), so it is indexed and in the sitemap again.
  // Shared off the flyer QR and in WhatsApp, so it is prerendered with its own card
  // (rebuilt with the new date). Facts mirror
  // components/lower-plenty-junior-royals-day/lpJrDayData.js.
  // REVIEW 16 NOV 2026: the morning is over.
  '/lower-plenty-junior-royals-day': {
    title: 'Junior Royals Are Coming to Lower Plenty | Melbourne',
    description:
      'New date: Sunday 15 November, 9–11am. A morning of cricket for players aged 7 to 12 at Lower Plenty Oval South, Montmorency Park, Melbourne. $10 incl. GST.',
    ogImage: '/assets/lower-plenty/lower-plenty-jr-day-og.png',
  },
  '/spin-club': {
    title: 'Spin Bowling Coaching Melbourne | Royals Spin Club',
    description:
      'A Wednesday night club for spin bowlers aged 10 to 25, at Mickleham and Cranbourne North. Run by Rajasthan Royals Academy Melbourne. $60 a week holds your spot.',
    // A shared link is how most people meet this page — off a poster QR, or
    // forwarded in WhatsApp. The logo told them nothing, so this card carries
    // the headline, the price and both coaches.
    ogImage: '/assets/spin-club-og.png',
    // First structured data on the site. Every value here is also on the page;
    // if one changes in scOptions.js, change it here too.
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Rajasthan Royals Spin Club',
      description:
        'A Wednesday night coaching program for spin bowlers aged 10 to 25, working on the technical, tactical and mental sides of spin bowling — including building plans for a batter, executing them, and setting fields for T20, one-day and two-day cricket.',
      provider: {
        '@type': 'SportsOrganization',
        name: 'Rajasthan Royals Academy Melbourne',
        url: 'https://rramelbourne.com',
      },
      url: 'https://rramelbourne.com/spin-club',
      inLanguage: 'en-AU',
      audience: {
        '@type': 'Audience',
        audienceType: 'Spin bowlers aged 10 to 25',
        suggestedMinAge: 10,
        suggestedMaxAge: 25,
      },
      offers: {
        '@type': 'Offer',
        price: '60.00',
        priceCurrency: 'AUD',
        category: 'Weekly subscription',
        description: 'A weekly subscription: one 1.5-hour Wednesday session each week, $60 a week, GST included.',
        url: 'https://rramelbourne.com/spin-club',
        availability: 'https://schema.org/InStock',
      },
      hasCourseInstance: [
        {
          '@type': 'CourseInstance',
          name: 'Spin Club North — Mickleham',
          courseMode: 'onsite',
          courseWorkload: 'PT1H30M',
          courseSchedule: {
            '@type': 'Schedule',
            repeatFrequency: 'P1W',
            byDay: 'https://schema.org/Wednesday',
            startDate: '2026-12-02',
            startTime: '18:00',
            endTime: '19:30',
            scheduleTimezone: 'Australia/Melbourne',
          },
          location: {
            '@type': 'Place',
            name: 'Mickleham Indoor Sports Centre',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Mickleham',
              addressRegion: 'VIC',
              addressCountry: 'AU',
            },
          },
        },
        {
          '@type': 'CourseInstance',
          name: 'Spin Club South — Cranbourne North',
          courseMode: 'onsite',
          courseWorkload: 'PT1H30M',
          courseSchedule: {
            '@type': 'Schedule',
            repeatFrequency: 'P1W',
            byDay: 'https://schema.org/Wednesday',
            startDate: '2026-12-02',
            startTime: '18:00',
            endTime: '19:30',
            scheduleTimezone: 'Australia/Melbourne',
          },
          location: {
            '@type': 'Place',
            name: 'Elite Cricket Centre',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Cranbourne North',
              addressRegion: 'VIC',
              addressCountry: 'AU',
            },
          },
        },
      ],
    },
  },
  // Junior sessions with Siddhartha Lahiri: Cranbourne North Sun 4 Oct and
  // Mickleham Mon 5 Oct 2026 (src/components/sid-juniors). Linked from the
  // all-families email, so the card matters when a parent forwards it:
  // scripts/prerender-seo.mjs bakes these tags into dist/sid-juniors/index.html.
  // Ages, dates and price are confirmed. Sid is the guest coach, and his
  // attendance is "scheduled", never certain, as everywhere on the page. The
  // first sentence carries the facts, so a truncated snippet still has them.
  // FINISHED 16 Oct 2026: both dates have passed, so the card says so if an
  // old link is forwarded. The page itself is noindex and out of the sitemap.
  '/sid-juniors': {
    title: 'Junior Sessions with Siddhartha Lahiri | Royals Academy',
    description:
      'Junior coaching sessions for players aged 8 to 16 at Cranbourne North and Mickleham, Melbourne, on 4 and 5 October 2026. Both dates have passed and bookings are closed.',
    ogImage: '/assets/performance-squads/sid-lahiri-coaching-2026.jpg',
  },
  '/': {
    title: 'Rajasthan Royals Academy Melbourne | Cricket Coaching',
    description:
      "Melbourne's Rajasthan Royals cricket academy — junior programs, Performance Squads, private coaching and holiday camps in North and South-East Melbourne.",
  },
  // REVIEW 16 Dec 2026 — Term 4 facts in the description. Prerendered by
  // scripts/prerender-seo.mjs so shared links get a preview card.
  // HPC Camp 2027 free info nights (Zoom). Meta ads land here; indexable.
  '/tours/info-night': {
    ogImage: '/assets/share/info-night.jpg',
    title: 'Free Info Night | HPC Camp 2027 | Rajasthan Royals Academy Melbourne',
    description:
      'For players aged 12 to 24 and their parents: a free 45-minute online info night with Andy Crook and Alex Lewis about the Rajasthan Royals High Performance Centre Camp in Nagpur, 27 March – 10 April 2027. Bring your questions.',
  },
  // The camp page sets its own title in the browser (IndiaTour2026.jsx); this is what a shared link shows.
  '/tours': {
    ogImage: '/assets/share/camp.jpg',
    title: 'Rajasthan Royals High Performance Centre Camp, 27 March – 10 April 2027 | Rajasthan Royals Academy Melbourne',
    description:
      'Two weeks at the home of the Royals in Nagpur, India, 27 March to 10 April 2027. For players aged 12 to 24. Now booking.',
  },
  '/tours/call': {
    ogImage: '/assets/share/camp.jpg',
    title: 'Book a Call with Andy | HPC Camp 2027 | Rajasthan Royals Academy Melbourne',
    description:
      'Prefer a quick chat? Pick a time and Andy Crook, Academy Director, will call you for 15 minutes about the Rajasthan Royals High Performance Centre Camp in Nagpur, 27 March – 10 April 2027.',
  },
  '/junior-royals': {
    ogImage: '/assets/share/junior-royals.jpg',
    title: 'Junior Cricket Coaching Melbourne | Rajasthan Royals',
    description:
      'Junior Royals: weekly cricket coaching in Melbourne for boys and girls aged 7 to 12. Register your interest for 2027 and be the first to know when sessions open at your centre.',
  },
  // Elite Program 2027 (Andy, 4 Dec 2026). The closed 2026 Power Game page keeps /PGP2026.
  '/elite-royals': {
    ogImage: '/assets/share/elite.jpg',
    title: 'Elite Program 2027 | Rajasthan Royals Academy Melbourne',
    description:
      'Designed to create modern all-format players. Rajasthan Royals Academy Melbourne Elite Program 2027: 360 power hitting, skills, fielding and match smarts. Starts April 2027.',
  },
  '/elite-royals/call': {
    ogImage: '/assets/share/elite.jpg',
    title: 'Book a Call with Andy | Elite Program 2027 | Rajasthan Royals Academy Melbourne',
    description: 'Prefer a quick chat? Pick a time and Andy Crook, Academy Director, will call you for 15 minutes about the Elite Program 2027.',
  },
  '/elite-royals/confirmed': { title: 'You\'re in | Elite Program 2027', noindex: true },
  '/PGP2026': { ...ELITE },
  // Royals Private Coaching: public from 23 Nov 2026 (Andy: live, on the home page, in the nav).
  '/private-coaching': {
    ogImage: '/assets/share/private-coaching.jpg',
    title: 'Private Cricket Coaching | Rajasthan Royals Academy',
    description:
      '1-to-1 and training partner cricket coaching with Royals Academy coaches and tech: Match Centre, bowling maps, heat maps. Cranbourne North, Hallam, Mickleham, Ravenhall.',
  },
  '/private-coaching/success': { title: 'Booking Confirmed | Royals Private Coaching', noindex: true },
  '/private-coaching/partner': { title: 'Training Partner Form | Royals Private Coaching', noindex: true },
  '/private-coaching/pay': { title: 'Confirm and Pay | Royals Private Coaching', noindex: true },
  // Each coach's own page (Andy, 22 Nov 2026), and their private coach page (noindex).
  ...Object.fromEntries(COACHES.flatMap((c) => [
    [`/private-coaching-${c.slug}`, {
      ogImage: '/assets/share/private-coaching.jpg',
      title: `${c.name} | Private Cricket Coaching | Rajasthan Royals Academy`,
      description: `Private cricket coaching with ${c.name}, Rajasthan Royals Academy coach${c.centres.length ? ` at ${c.centres.map((x) => ({ 'cranbourne-north': 'Cranbourne North', hallam: 'Hallam', mickleham: 'Mickleham', ravenhall: 'Ravenhall' }[x] || x)).join(' and ')}` : ''}. 1-to-1 and training partner sessions with Royals coaching tech.`,
    }],
    [`/private-coaching-${c.slug}/coach`, { title: `Coach page | ${c.name}`, noindex: true }],
  ])),
  '/mickleham': {
    title: 'Private Cricket Coaching Melbourne | Rajasthan Royals',
    description:
      '1-to-1 and small-group private cricket coaching in Melbourne (Mickleham). Personalised batting, bowling and fielding with Royals coaches.',
  },
  '/junior-royals-holiday': {
    title: 'Holiday Cricket Programs Melbourne | Rajasthan Royals',
    description:
      'School-holiday cricket camps in Melbourne — skills, games and fun for young cricketers, run by Rajasthan Royals Academy.',
  },
  '/power-game-masterclass': {
    title: 'Power Hitting Masterclass Melbourne | Rajasthan Royals',
    description:
      'A two-session power-hitting masterclass in Melbourne for cricketers aged 14 and up — mechanics, bat swing, video analysis and exit velocity testing.',
    noindex: true,
  },
  // Private link, handed out by Alex to current Academy players who cannot make a
  // trial date. Deliberately NOT in the sitemap and not linked from any page, and
  // noindex so it stays out of search results if the address ever gets shared.
  // The Performance Squads' permanent landing page (Alex, 2 October 2026):
  // trial dates, the program and membership. Public and indexed. Kept generic
  // on purpose — no dates — because the trial dates on the page change.
  // scripts/prerender-seo.mjs bakes these tags into dist/performance-squads/index.html.
  '/performance-squads': {
    title: 'Cricket Performance Squads Melbourne | Rajasthan Royals',
    description:
      'Rajasthan Royals Academy Performance Squads for players 10 to 25 in North and South-East Melbourne. Weekly training, T20 matches, trial dates, membership.',
    ogImage: '/assets/performance-squads/selected-player-fist-pump.png',
  },
  // It must not be discoverable: it is a no-fee route into the squads sitting
  // beside a paid one, so anyone finding it organically would skip the trial fee.
  // Deliberately NOT added to robots.txt — that file is public, so listing the
  // path there would advertise the very URL we are trying to keep quiet.
  '/performance-squads/interest': {
    title: "Can't Make a Trial? | Performance Squads | Rajasthan Royals Academy",
    description:
      'For current Rajasthan Royals Academy players who cannot attend a September Performance Squads trial.',
    noindex: true,
  },
  // Open age T20 trials at Cranbourne North and Mickleham, headlined by
  // Siddhartha Lahiri, Head of International Player Development and Performance
  // Coach at the Rajasthan Royals — both roles, in the same words as the page and
  // the posters (Alex, 27 September 2026). PUBLIC AND PROMOTED, so no noindex here: the
  // whole point is that it is found and shared. Copy is the source of truth in
  // src/components/open-age-trial/openAgeData.js (SEO) and mirrored here.
  // These tags reach a social crawler ONLY because scripts/prerender-seo.mjs
  // bakes this route's head into dist/performance-squads-open-trial/index.html at build time.
  // RouteSeo alone runs in JavaScript, which no crawler executes.
  // NOTE: the Sid photo is portrait (900x1349) and social cards are wide, so it
  // crops. Swap ogImage for a 1200x630 crop when one exists.
  // "is coming to", never "is at" — his attendance is scheduled, not certain,
  // and the page hedges it in four places. The card must not out-promise it.
  // Sid is coming to BOTH sessions (Alex, 26 September 2026).
  // FINISHED 16 Oct 2026 — mirrors openAgeData SEO. Noindex, out of the sitemap.
  '/performance-squads-open-trial': {
    title: 'Open Age T20 Trials, Mickleham & Cranbourne North | Royals',
    description:
      'Open age T20 trials for players 16 to 25 at Mickleham and Cranbourne North, Melbourne, on 4 and 5 October 2026. Both dates have passed and bookings are closed. Register interest in the next Performance Squads intake.',
    ogImage: '/assets/performance-squads/sid-lahiri-riyan-parag.jpg',
  },
  '/coaches': {
    title: 'Our Cricket Coaches | Rajasthan Royals Academy',
    description:
      'Meet the Rajasthan Royals Academy Melbourne coaching team — experienced, accredited coaches developing players The Royals Way.',
  },
  '/academy-shop': {
    title: 'Cricket Academy Shop | Rajasthan Royals Melbourne',
    description:
      'The official Rajasthan Royals Academy Melbourne shop — training kit, playing uniform and academy merchandise.',
  },
  '/careers': {
    title: 'Cricket Coaching Jobs Melbourne | Rajasthan Royals',
    description:
      'Coach cricket with Rajasthan Royals Academy Melbourne. Performance Squad, Junior Royals and Cadet coaching roles at Mickleham and Cranbourne North.',
  },
  '/coaching-opportunities': {
    title: 'Cricket Coaching Jobs Melbourne | Rajasthan Royals',
    description:
      "Coach at one of Australia's most progressive cricket academies. Explore coaching opportunities with Rajasthan Royals Academy Melbourne.",
  },
  '/reviews': {
    title: 'Reviews | Rajasthan Royals Academy Melbourne',
    description:
      'What Melbourne families say about Rajasthan Royals Academy — read reviews from our cricket coaching community.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Rajasthan Royals Academy Melbourne',
    description:
      'How Rajasthan Royals Academy Melbourne collects, uses and protects your personal information.',
  },
  '/terms-conditions': {
    title: 'Terms & Conditions | Rajasthan Royals Academy',
    description:
      'The terms and conditions for using the Rajasthan Royals Academy Melbourne website and programs.',
  },
};

// NEWS & FEATURES (Andy, 14 Nov 2026): the /news page and one entry per story, built from
// components/news/newsStories.js so a new story gets its own share preview (headline,
// summary, photo) with no extra step. scripts/prerender-seo.mjs bakes these into the HTML.
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
// Our centres (Andy, 27 Nov 2026): /locations and one page per venue. Titles, descriptions and
// the local-business structured data are built from components/locations/venues.js.
Object.assign(PAGE_SEO, LOCATIONS_SEO);
PAGE_SEO['/programs'] = {
  title: 'Cricket Programs Melbourne | Rajasthan Royals Academy',
  description: 'Every Rajasthan Royals Academy Melbourne program in one place: Junior Royals, Spin Club, Performance Squads, Private Coaching and our High Performance Camp in India.',
};
PAGE_SEO['/news'] = {
  title: 'News & Features | Rajasthan Royals Academy Melbourne',
  description: 'News and features from Rajasthan Royals Academy Melbourne: our programs, our players, tours and the wider Royals family.',
};
for (const s of NEWS_STORIES) {
  PAGE_SEO[`/news/${s.slug}`] = {
    title: clip(`${s.title.replace(/[“”]/g, '"')} | RRA Melbourne`, 90),
    description: clip(s.excerpt, 160),
    ogImage: s.heroImage,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: s.title,
      description: s.excerpt,
      image: [`${SITE.baseUrl}${s.heroImage}`],
      datePublished: s.publishedAt,
      publisher: { '@type': 'Organization', name: SITE.name, url: SITE.baseUrl },
      mainEntityOfPage: `${SITE.baseUrl}/news/${s.slug}`,
    },
  };
}
