// The customer journey: how each new customer found us and what they looked at before signing up.
// Andy, 1 Jan 2027: "build into every new customer that comes onboard, what their journey was to
// us. I want to track what works for us."
//
// attribution.js only remembers ad links. This also remembers visits with no tags (Google search,
// Instagram profile, typed in), and the pages seen. It stays in the visitor's own browser until
// they sign up or start a payment; then one row goes to customer_journeys with the email they
// typed. People who never sign up are never recorded there.
//
// Every sign-up is covered from two places, so forms need no code of their own:
//   - forms that save straight to Supabase: src/lib/supabase.js uses signupFetch for all its calls
//   - forms that post to /api: they call signupFetch instead of fetch
// A new sign-up table or API must be added to SIGNUP_TABLES / SIGNUP_APIS below.
//
// Nothing here may ever break a page or a sign-up: storage can be blocked, so everything is wrapped.

import { UTM_KEYS } from './attribution.js';

const KEY = 'rra_journey';
const SESSION_KEY = 'rra_journey_visit';
const MAX_VISITS = 20; // the first visit is always kept, plus the latest 19
const MAX_PAGES = 30;
const SAME_SITE = /(^|\.)(rramelbourne\.com|stripe\.com)$/i;

// Sign-ups saved straight to Supabase by the website.
export const SIGNUP_TABLES = [
    'applications', 'general_enquiries', 'upcoming_program_interest', 'newsletter_subscribers',
    'performance_squad_leads', 'performance_squads_registrations', 'invitation_list_registrations',
    'jr_term4_waitlist', 'holiday_camp_interest', 'spin_club_subscriptions', 'match_registrations',
    'coaches_day_registrations', 'lower_plenty_junior_royals_day_registrations', 'masterclass_registrations',
    'private_coaching_eoi', 'private_coaching_waitlist', 'power_game_inquiries',
];
// Sign-ups and checkouts that go through our own API.
export const SIGNUP_APIS = [
    'elite-program-book', 'hpc-camp-book', 'hpc-info-night-register', 'hpc-call-book', 'hpc-question',
    'performance-squad-checkout', 'private-coaching-enquiry', 'private-coaching-pay', 'create-checkout-session',
];

export const HEARD_OPTIONS = ['Instagram or Facebook', 'Google', 'Email from the Academy', 'A coach', 'A friend or teammate', 'My club or school', 'Other'];

const cut = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : undefined);
const read = () => {
    try {
        const j = JSON.parse(window.localStorage.getItem(KEY));
        return j && Array.isArray(j.visits) ? j : null;
    } catch { return null; }
};
const write = (j) => { try { window.localStorage.setItem(KEY, JSON.stringify(j)); } catch { /* blocked */ } };
const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Path only: never the query (it can hold codes). Private links and logins are not recorded.
export const safePath = (path) => {
    const p = String(path || '/').toLowerCase().replace(/\/+$/, '') || '/';
    if (/^\/(rramadmin|eliteprogram2026\/playerdnaprofile)/.test(p)) return null;
    if (p.startsWith('/offer/')) return '/offer';
    if (/^\/private-coaching-[^/]+\/coach$/.test(p)) return null;
    return p.slice(0, 120);
};

const referrerHost = () => {
    try {
        const r = document.referrer;
        if (!r) return undefined;
        const host = new URL(r).hostname.replace(/^www\./, '');
        return SAME_SITE.test(host) ? undefined : host.slice(0, 100);
    } catch { return undefined; }
};

// Call on first load and on every route change.
export function trackJourney(now = Date.now()) {
    try {
        const page = safePath(window.location.pathname);
        if (!page) return;
        const params = new URLSearchParams(window.location.search);
        const tags = {};
        UTM_KEYS.forEach((k) => { const v = cut(params.get(k), 120); if (v) tags[k.slice(4)] = v; });
        if (params.get('fbclid')) tags.click = 'meta';
        else if (params.get('gclid') || params.get('gbraid') || params.get('wbraid')) tags.click = 'google';

        let open = null;
        try { open = window.sessionStorage.getItem(SESSION_KEY); } catch { /* blocked */ }
        const j = read() || { id: newId(), count: 0, visits: [], pages: {} };
        const last = j.visits[j.visits.length - 1];
        // A new visit = a new browser session, or arriving again through a different tagged link.
        const newTags = Object.keys(tags).length > 0 && (!last || ['source', 'medium', 'campaign', 'content', 'click'].some((k) => tags[k] !== last[k]));
        if (!open || !last || newTags) {
            const ref = referrerHost();
            j.visits.push({ at: new Date(now).toISOString(), page, ...(ref ? { ref } : {}), ...tags });
            j.count += 1;
            if (j.visits.length > MAX_VISITS) j.visits = [j.visits[0], ...j.visits.slice(1 - MAX_VISITS)];
            try { window.sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* blocked */ }
        }
        if (j.pages[page] || Object.keys(j.pages).length < MAX_PAGES) j.pages[page] = (j.pages[page] || 0) + 1;
        write(j);
    } catch { /* never block the page */ }
}

// Which sign-up a request is, or null. Only POSTs to the lists above count.
export function signupName(url, method = 'GET') {
    if (String(method).toUpperCase() !== 'POST') return null;
    const path = String(url).split('?')[0];
    const api = path.match(/(?:^|\.[a-z]+)\/api\/([a-z0-9-]+)$/)?.[1];
    if (api) return SIGNUP_APIS.includes(api) ? api : null;
    const table = path.match(/\/rest\/v1\/([a-z0-9_]+)$/)?.[1];
    return table && SIGNUP_TABLES.includes(table) ? table : null;
}

// The adult's email where the form has both: most players are under 18.
export function contactEmail(body) {
    const row = Array.isArray(body) ? body[0] : body;
    if (!row || typeof row !== 'object') return null;
    const from = [row, row.player, row.customer].filter((o) => o && typeof o === 'object');
    for (const key of ['parent_email', 'parent1_email', 'guardian1_email', 'email', 'customer_email']) {
        for (const o of from) {
            if (typeof o[key] === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o[key].trim())) return o[key].trim().toLowerCase().slice(0, 254);
        }
    }
    return null;
}

const isTest = (row) => !!row && (/^test/i.test(row.source || '') || !!row.test_key || (Array.isArray(row) && isTest(row[0])));

export function buildJourney(signup, body, checkoutId) {
    if (isTest(body)) return null;
    const email = contactEmail(body);
    if (!email && !checkoutId) return null; // nothing to match it to
    const j = read();
    if (!j) return null;
    const row = Array.isArray(body) ? body[0] : body;
    return {
        signup,
        email,
        stripe_session_id: checkoutId || null,
        heard: cut(row?.heard, 80) || null,
        visitor_id: String(j.id).slice(0, 64),
        visit_count: j.count,
        first_visit_at: j.visits[0]?.at || null,
        visits: j.visits,
        pages: j.pages,
    };
}

function send(row) {
    const url = import.meta.env?.VITE_SUPABASE_URL;
    const key = import.meta.env?.VITE_SUPABASE_ANON_KEY;
    if (!row || !url || !key) return;
    // keepalive: most sign-ups leave for Stripe straight after.
    globalThis.fetch(`${url}/rest/v1/customer_journeys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}`, Prefer: 'return=minimal' },
        body: JSON.stringify(row),
        keepalive: true,
    }).catch(() => { });
}

// Drop-in for fetch. Returns exactly what fetch returns; if the request was a sign-up that
// worked, the journey is saved as well.
export async function signupFetch(input, init) {
    const res = await globalThis.fetch(input, init);
    try {
        const signup = signupName(typeof input === 'string' ? input : input?.url || input, init?.method);
        if (signup && res.ok && typeof init?.body === 'string') {
            const body = JSON.parse(init.body);
            let checkoutId = null;
            if (SIGNUP_APIS.includes(signup)) {
                const out = await res.clone().json().catch(() => null);
                checkoutId = String(out?.url || '').match(/cs_(?:live|test)_[A-Za-z0-9]+/)?.[0] || null;
            }
            send(buildJourney(signup, body, checkoutId));
        }
    } catch { /* the sign-up itself already worked */ }
    return res;
}
