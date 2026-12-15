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
    id: '2026-12-07',
    label: '7-13 December',
    from: '2026-12-07',
    to: '2026-12-13',
    storySlug: 'weekly-wrap-7-13-december',
    headline: 'Talekar’s 88 and 80 and Gandhi’s 5/3 headline the week',
    knocks: [
        { name: 'Rituja Talekar', figure: '88 & 80', detail: 'Western Australia · U19 Female Nationals finals' },
        { name: 'Sahasra Pulibandla', figure: '68*', detail: 'off 25 · Mt Waverley U18 · 140-run win' },
        { name: 'Harsh Sinha', figure: '64', detail: 'off 103 · Williamstown Colts v Flemington' },
        { name: 'Mubasheeruddin Jamal Mohammed', figure: '57', detail: 'off 50 · Truganina 1st XI · 28-run win' },
        { name: 'Siddhant Goel', figure: '53*', detail: 'off 34 · Parkdale United v Old Haileyburians U18' },
        { name: 'Joshua Richardson', figure: '46*', detail: 'off 37 · Richmond 4th XI · 8-wicket win' },
        { name: 'Ranen Gandhi', figure: '46*', detail: 'off 39 · U17 Vic Metro v Vic Country · tie' },
        { name: 'Yamun Yadev', figure: '43 & 35', detail: 'Eastern Rebels 4B · Narre North · two wins' },
        { name: 'Dulin Gunawardhana', figure: '37* & 34*', detail: 'Essendon U12 · Greenvale U12' },
        { name: 'Naman Sharma', figure: '37*', detail: 'off 25 · Epping T20 · 7-wicket win' },
        { name: 'Aadhya Patel', figure: '37', detail: 'off 39, plus 2/14 · Greenvale Kangaroos Women' },
        { name: 'Saisha Hans', figure: '36', detail: 'off 22 · Edinburgh Stage 2 · 29-run win' },
        { name: 'Dheer Chaudhari', figure: '34', detail: 'off 63 · Donvale Sunday 3rd XI · 3-wicket win' },
        { name: 'Riaan Pasuleti', figure: '31*', detail: 'off 12 · CUCC Kings U14 · 3-wicket win' },
    ],
    spells: [
        { name: 'Ranen Gandhi', figure: '5/3', detail: '2 overs · Parkdale U18 · 16-run win' },
        { name: 'Gurbir Singh', figure: '4/17 & 4/25', detail: 'St Kilda 2nd XI · two wins' },
        { name: 'Mubasheeruddin Jamal Mohammed', figure: '4/24', detail: '3.4 overs · Carlton 2nd XI · 10-wicket win' },
        { name: 'Shaan Loganathan', figure: '4/27', detail: '4 overs · Dandenong 2nd XI v Prahran' },
        { name: 'Naman Sharma', figure: '3/9', detail: '3 overs · Epping T20 · 7-wicket win' },
        { name: 'Raj Khatusuria', figure: '3/20', detail: '5 overs · Richmond Academy 5 · 6-wicket win' },
        { name: 'Jaskaran Ghotra', figure: '3/28', detail: '4 overs, plus 30 · Richmond 3rd XI · 27-run win' },
    ],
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
