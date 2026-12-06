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
    id: '2026-11-30',
    label: '30 November - 6 December',
    from: '2026-11-30',
    to: '2026-12-06',
    storySlug: 'weekly-wrap-30-november-6-december',
    headline: 'Pulibandla’s 78 and Shah’s 4/5 headline the week',
    knocks: [
        { name: 'Sahasra Pulibandla', figure: '78', detail: 'off 45 · Westmeadows Women · 27-run win' },
        { name: 'Rituja Talekar', figure: '65* & 51', detail: 'Western Australia · U19 Female Nationals' },
        { name: 'Mubasheeruddin Jamal Mohammed', figure: '63*', detail: 'off 57 · Williamstown Imperials v Keilor U18' },
        { name: 'Angad Singh Pantlya', figure: '61', detail: 'off 75 · Brunswick 4 · 181-run win' },
        { name: 'Dheer Chaudhari', figure: '55', detail: 'off 59 · Donvale Sunday 3rd XI · 41-run win' },
        { name: 'Yamun Yadev', figure: '54', detail: 'off 55 · Eastern Rebels Grade 4B · 81-run win' },
        { name: 'Shayaan Anwar', figure: '53', detail: 'Beaconsfield U18' },
        { name: 'Ishita Tiwari', figure: '51', detail: 'off 76 · Victoria Metro · U19 Female Nationals' },
        { name: 'Veersumatt Singh Sidhu', figure: '50* & 48', detail: 'Darebin Chargers U16 · two wins' },
        { name: 'Aadhya Patel', figure: '46 & 45', detail: 'Greenvale Kangaroos Women · two wins' },
        { name: 'Zach van der Nest', figure: '45*', detail: 'off 20 · East Sandringham v Parkdale U16' },
    ],
    spells: [
        { name: 'Jinang Shah', figure: '4/5', detail: '3.4 overs · Brown Hill v Bacchus Marsh T20' },
        { name: 'Shaurya Pratap Mondal', figure: '3/6', detail: '3 overs, 3 catches · Mt Waverley T20 · 6-wicket win' },
        { name: 'Angad Singh Pantlya', figure: '3/10', detail: '4 overs · community challenge match' },
        { name: 'Upraj Kaura', figure: '3/12', detail: '6.5 overs · Merrifield U17 · 216-run win' },
        { name: 'Jaskaran Ghotra', figure: '3/15', detail: '4 overs · Richmond 4th XI · 7-wicket win' },
        { name: 'Jayden Valente', figure: '3/16', detail: '5 overs · Rivergum 5th XI' },
        { name: 'Aiden Boby', figure: '3/18', detail: '4 overs, plus 44* · Ringwood 4th XI · 7-wicket win' },
        { name: 'Aarav Bhasin', figure: '3/27', detail: '4 overs · Hampton U18' },
        { name: 'Jake Frederiksen', figure: '3/33', detail: '8 overs · Diamond Creek 1st XI · 70-run win' },
        { name: 'Ananya Mahajan', figure: '3/48', detail: '10 overs · EMP Women’s Premier 1sts · 4-wicket win' },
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
