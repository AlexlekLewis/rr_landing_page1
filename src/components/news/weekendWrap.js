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
    id: '2026-12-14',
    label: '14-20 December',
    from: '2026-12-14',
    to: '2026-12-20',
    storySlug: 'weekly-wrap-14-20-december',
    headline: 'Sharma’s 81* and Shah’s 5/45 headline the week',
    knocks: [
        { name: 'Naman Sharma', figure: '81*', detail: 'off 112 · Melbourne University 2nd XI · 7-wicket win' },
        { name: 'Joshua Richardson', figure: '74 & 55', detail: 'South Camberwell T20 · Richmond 3rd XI' },
        { name: 'Aadhya Patel', figure: '70*', detail: 'off 25 · West Point Titans U16 Girls · 7-wicket win' },
        { name: 'Dhruva Bezawada', figure: '64*', detail: 'off 58 · Donvale 2nd XI' },
        { name: 'Ranen Gandhi', figure: '61', detail: 'off 87 · Ringwood 3rd XI' },
        { name: 'Anuki Dassanayake', figure: '57', detail: 'off 68, plus 3/14 · Dandenong Women’s Premier 1sts' },
        { name: 'Mubasheeruddin Jamal Mohammed', figure: '54*', detail: 'off 52, plus 3/15 · Truganina U17 · 52-run win' },
        { name: 'Sahasra Pulibandla', figure: '52*', detail: 'off 41 · North Balwyn U16' },
        { name: 'Kabir Thapar', figure: '51* & 51*', detail: 'Williamstown Colts U15 · Brunswick 3rd XI' },
        { name: 'Aarnav Porwal', figure: '51*', detail: 'off 26 · Kew U16' },
        { name: 'Aviraj Singh Sandhu', figure: '50*', detail: 'off 20 · Seaford U12 · 166-run win' },
        { name: 'Viraaj Singh Sanger', figure: '50*', detail: 'off 35 · Melton South Royals U13 · 18-run win' },
        { name: 'Reyansh Reddy Manthena', figure: '50*', detail: 'off 39 · Williamstown Colts U15 · 100-run win' },
        { name: 'Zaeem Hossain', figure: '50', detail: 'off 51 · Craigieburn' },
    ],
    spells: [
        { name: 'Jinang Shah', figure: '5/45', detail: '10 overs · Bacchus Marsh 1st XI · 4-wicket win' },
        { name: 'Riyan Prajapati', figure: '4/8', detail: '7 overs · Heatherton · 117-run win' },
        { name: 'Upraj Kaura', figure: '4/24', detail: '8 overs · Donnybrook U18 · 17-run win' },
        { name: 'Tanish Billa', figure: '3/7', detail: '4 overs · Ivanhoe Saints U16 · 9-wicket win' },
        { name: 'Anuki Dassanayake', figure: '3/14', detail: '2.3 overs · Dandenong Women’s Premier 1sts' },
        { name: 'Mubasheeruddin Jamal Mohammed', figure: '3/15', detail: '4 overs · Truganina U17 · 52-run win' },
        { name: 'Shivang Kotnala', figure: '3/16', detail: '4 overs, 3 catches · Moorabbin T20 · 7-wicket win' },
        { name: 'Ojas Taneja', figure: '3/28', detail: '4 overs · Brighton U18 · 10-wicket win' },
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
