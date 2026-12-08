// ─────────────────────────────────────────────────────────────
// "Book at this centre" links from the centre pages (/mickleham-indoor-sports-centre etc.).
//
// A centre page links to a program's booking form as `<route>?centre=<slug>#<anchor>`, where
// <slug> is the centre's slug in components/locations/venues.js (mickleham, cranbourne-north,
// hallam, ravenhall). The form reads it once, as its starting value, so the family lands on the
// form with their centre already chosen. They can still change it. An unknown slug is ignored.
// ─────────────────────────────────────────────────────────────

export const CENTRE_PARAM = 'centre';

export const centreFromUrl = (search) => {
    try {
        const s = search ?? (typeof window !== 'undefined' ? window.location.search : '');
        return new URLSearchParams(s).get(CENTRE_PARAM) || '';
    } catch {
        return '';
    }
};

export const bookingHref = (route, slug, anchor) =>
    `${route}?${CENTRE_PARAM}=${encodeURIComponent(slug)}${anchor ? `#${anchor}` : ''}`;

// Scroll the form into view once the page has laid out (the SPA does not follow #anchors on load).
export const scrollToFormSoon = (el) => {
    if (!el || typeof window === 'undefined') return;
    window.setTimeout(() => {
        try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* never block */ }
    }, 450);
};
