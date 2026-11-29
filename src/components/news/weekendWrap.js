// WEEKEND WRAP on the home page (Andy, 23 Nov 2026): the latest weekend's best club performances by
// players in the T20 Elite Program, Power Game Pre-Season and Performance Squads.
//
// The Power Cricket journalist writes each wrap on the Power Cricket site (src/data/weekend-wraps.js
// there) and publishes it at PARTNER_WRAP_URL. This site shows whichever is newer: that feed, or the
// copy below (kept so the section works even if the feed can't be reached). Only the feed file is
// shared: no database, keys or customer data (see network.js).
//
// Who can be named: under-18s in those three programs can be named (their families ticked the consent
// box, Andy 23 Nov 2026). Never name players who are only in Junior Royals.
import { useEffect, useState } from 'react';

export const PARTNER_WRAP_URL = 'https://powercricket.com.au/assets/network/weekend-wrap.json';

export const LOCAL_WRAP = {
    id: '2026-11-27',
    label: '27-29 November',
    from: '2026-11-27',
    to: '2026-11-29',
    storySlug: 'weekend-wrap-27-29-november',
    headline: 'Goel and Yadev fifties shine through a rain-hit weekend',
    knocks: [
        { name: 'Siddhant Goel', figure: '68', detail: 'off 84 · First XI · Sun' },
        { name: 'Yamun Yadev', figure: '60', detail: 'off 72 · Eastern Rebels Grade 4B · Sun' },
    ],
    spells: [],
    fielding: [],
};

/** A wrap from the feed, if it's well formed. */
export const wrapFromFeed = (feed) => {
    const w = feed && feed.version === 1 ? feed.wrap : null;
    return w && w.id && w.label && Array.isArray(w.knocks) ? w : null;
};

/** The newer of two wraps (by the weekend's last day). */
export const newerWrap = (a, b) => (!a ? b : !b ? a : String(b.to) > String(a.to) ? b : a);

let request = null;
export const useWeekendWrap = () => {
    const [wrap, setWrap] = useState(LOCAL_WRAP);
    useEffect(() => {
        let alive = true;
        request ??= fetch(PARTNER_WRAP_URL, { credentials: 'omit' })
            .then((r) => (r.ok ? r.json() : null))
            .then(wrapFromFeed)
            .catch(() => null);
        request.then((remote) => { if (alive) setWrap((w) => newerWrap(w, remote)); });
        return () => { alive = false; };
    }, []);
    return wrap;
};
