// ============================================================
// HPC CAMP 2027 INFO NIGHTS: free 45-minute Zoom sessions with Andy Crook and Alex Lewis.
// One source of truth for the page (/tours/info-night), the sign-up API
// (api/hpc-info-night-register.js), the reminder cron (api/hpc-info-night-cron.js) and
// Andy's daily report. Plain ES module with .js imports so Node (Vercel) can load it too.
//
// A FREE sign-up: no training-shirt step and no governance boxes (CLAUDE.md scope).
// The page asks for a privacy acknowledgement and a required "happy to receive emails" tick.
//
// BEFORE DEPLOYING: apply supabase/migrations/20261202120000_hpc_info_night_registrations.sql,
// then set SIGNUPS_OPEN = true in src/lib/hpcInfoNights.js so /tours links here.
// The API writes to hpc_info_night_registrations and fails without it.
//
// ZOOM LINKS (Vercel env, server-side only; the page never shows a link, it is emailed):
//   HPC_INFO_NIGHT_ZOOM_LINKS = {"2026-12-16":"https://us06web.zoom.us/j/...","2026-12-29":"https://..."}
//   Keys are the session ids below. A session with no link still takes registrations; its
//   confirmation says "We'll email you the Zoom link before the session" and the 24h and 1h
//   reminders carry the link once it is set (a warning is logged meanwhile).
// RECORDINGS (Vercel env, optional), used in the "Sorry we missed you" follow-up:
//   HPC_INFO_NIGHT_RECORDINGS = {"2026-12-16":"https://zoom.us/rec/share/..."}
// Changing either env var needs a redeploy (or "Redeploy" in Vercel) to take effect.
//
// TO ADD A SESSION: add its date to SESSIONS in src/lib/hpcInfoNights.js (the single list,
// shared with /tours), then add its Zoom link to HPC_INFO_NIGHT_ZOOM_LINKS. Registrations close 2 hours before each start.
// ============================================================

export const PAGE_ROUTE = '/tours/info-night';
export const SITE_URL = 'https://rramelbourne.com';
export const PAGE_URL = `${SITE_URL}${PAGE_ROUTE}`;
export const TOURS_URL = `${SITE_URL}/tours`;
export const BOOKING_URL =
    `${TOURS_URL}?utm_source=infonight&utm_medium=email&utm_campaign=hpc-camp-2027&utm_content=followup`;
export const TZ = 'Australia/Melbourne';
export const HOST = 'your hosts Andy Crook (Academy Director) and Alex Lewis (Director of Cricket and Academy Head Coach)';
export const HOST_EMAILS = ['andy.crook@whitewallsport.com', 'alex.lewis@rramelbourne.com']; // both on every session (Andy, 2 Dec 2026)
export const TITLE = 'HPC Camp Info Night';
export const EVENT_NAME = 'Rajasthan Royals HPC Camp 2027: Info Night';

// Early Bird end (11:59pm 31 Dec 2026, Melbourne), from the camp's own price rules.
import { EARLY_BIRD_ENDS } from './hpcCamp2027.js';
export { EARLY_BIRD_ENDS };

export const DURATION_MIN = 45;
export const CLOSE_BEFORE_MIN = 120; // registrations close 2 hours before the start

// The dates live in ONE place: src/lib/hpcInfoNights.js (shared with the /tours info night
// section). This adds what the sign-up page, emails and cron need on top.
import { SESSIONS as SHARED_SESSIONS } from './hpcInfoNights.js';
const SESSION_EXTRAS = {
    '2026-12-29': { label: 'Last chance before Early Bird prices end', note: 'Early Bird prices end 31 December' },
};
export const SESSIONS = SHARED_SESSIONS.map((s) => ({
    id: s.id,
    startIso: new Date(s.startsAt).toISOString(),
    durationMin: DURATION_MIN,
    label: SESSION_EXTRAS[s.id]?.label || null,
    note: SESSION_EXTRAS[s.id]?.note || null,
}));

export const COVER = [
    'The centre and a day in the life',
    'The Royals coaches',
    'Safety and supervision: players travel and stay with Academy coaches the whole time',
    'What’s included: flights, 13 nights, meals, coaching',
    Date.now() < Date.parse(EARLY_BIRD_ENDS) ? 'Prices and payment plans. Early Bird ends 31 December' : 'Prices and payment plans',
    'How to book',
];

// Who is signing up: players aged 12–24 and parents are all welcome (Andy, 2 Dec 2026:
// "neutral language, and invites parents and adults u25 to attend").
export const ROLES = [
    { value: 'player', label: 'I’m the player' },
    { value: 'parent', label: 'I’m a parent or guardian' },
];

export const AGE_BANDS = [
    { value: '12-14', label: '12–14' },
    { value: '15-17', label: '15–17' },
    { value: '18-24', label: '18–24' },
];

export const MEMBER_OPTIONS = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
    { value: 'not-sure', label: 'Not sure' },
];

// Optional (Andy, 5 Dec 2026): the highest level the player plays now.
export const CRICKET_LEVELS = [
    { value: 'starting', label: 'Just starting out' },
    { value: 'club-junior', label: 'Club juniors' },
    { value: 'club-senior', label: 'Club seniors' },
    { value: 'premier', label: 'Premier Cricket' },
    { value: 'rep', label: 'Representative' },
];

// Field length caps (the API trims to these; the database checks them too).
export const MAX = { parent_name: 120, email: 200, mobile: 30, player_name: 120, suburb: 80, question: 1000 };

const ms = (iso) => new Date(iso).getTime();
const toDate = (now) => (now instanceof Date ? now : new Date(now ?? Date.now()));

export const sessionById = (id) => SESSIONS.find((s) => s.id === id) || null;
export const sessionStart = (s) => new Date(s.startIso);
export const sessionEnd = (s) => new Date(ms(s.startIso) + (s.durationMin || DURATION_MIN) * 60000);
export const closesAt = (s) => new Date(ms(s.startIso) - CLOSE_BEFORE_MIN * 60000);

// Sessions still taking registrations, soonest first. Each closes 2 hours before it starts.
export const openSessions = (now = new Date()) => {
    const t = toDate(now).getTime();
    return SESSIONS.filter((s) => t < closesAt(s).getTime()).sort((a, b) => ms(a.startIso) - ms(b.startIso));
};

export const isOpen = (id, now = new Date()) => openSessions(now).some((s) => s.id === id);

// ---- Melbourne date labels ----------------------------------------------------------------
const parts = (iso, opts) => {
    const out = {};
    for (const p of new Intl.DateTimeFormat('en-AU', { timeZone: TZ, ...opts }).formatToParts(new Date(iso))) out[p.type] = p.value;
    return out;
};

// "8:15pm"
export const fmtTime = (iso) => {
    const p = parts(iso, { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${p.hour}:${p.minute}${String(p.dayPeriod || '').toLowerCase().replace(/\./g, '')}`;
};

// "Thu 17 Dec"
export const fmtDayShort = (iso) => {
    const p = parts(iso, { weekday: 'short', day: 'numeric', month: 'short' });
    return `${p.weekday} ${p.day} ${p.month}`.replace(/\./g, '');
};

// "Thursday 17 December 2026"
export const fmtDayLong = (iso) => {
    const p = parts(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return `${p.weekday} ${p.day} ${p.month} ${p.year}`;
};

const isoOf = (sessionOrIso) => (typeof sessionOrIso === 'string' ? sessionOrIso : sessionOrIso.startIso);

// "Wed 16 Dec · 8:15pm" (Melbourne time). sep: ' · ' on the page, ', ' in email subjects.
export const fmtSessionLabel = (sessionOrIso, sep = ' · ') => {
    const iso = isoOf(sessionOrIso);
    return `${fmtDayShort(iso)}${sep}${fmtTime(iso)}`;
};

// "Wednesday 16 December 2026, 8:15pm Melbourne time"
export const fmtSessionLong = (sessionOrIso) => {
    const iso = isoOf(sessionOrIso);
    return `${fmtDayLong(iso)}, ${fmtTime(iso)} Melbourne time`;
};

// ---- Validation (the page and the API use the same rules) ---------------------------------
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Australian mobile: 04xx xxx xxx or +61 4xx xxx xxx (spaces, dashes and brackets allowed).
export const normMobile = (v) => {
    const raw = String(v || '').trim();
    let d = raw.replace(/[^\d+]/g, '');
    if (d.startsWith('+')) d = d.slice(1);
    else if (d.startsWith('0061')) d = d.slice(2);
    if (d.startsWith('61')) d = `0${d.slice(2).replace(/^0/, '')}`;
    return /^04\d{8}$/.test(d) ? d : null;
};

// Returns { errors, clean }. errors: field → plain-English message. `now` decides which
// sessions are open; pass checkSession: false to skip that (e.g. a draft check).
export function validateRegistration(body = {}, { now = new Date(), checkSession = true } = {}) {
    const errors = {};
    const session_id = str(body.session_id, 20);
    const parent_name = str(body.parent_name, MAX.parent_name);
    const email = str(body.email, MAX.email).toLowerCase();
    const mobileRaw = str(body.mobile, MAX.mobile);
    const mobile = normMobile(mobileRaw);
    const player_name = str(body.player_name, MAX.player_name);
    const attendee_role = str(body.attendee_role, 10);
    const player_age_band = str(body.player_age_band, 10);
    const academy_member = str(body.academy_member, 10);
    const question = str(body.question, MAX.question);
    // Optional (Andy, 5 Dec 2026): so we can see which parts of Melbourne the ads reach.
    const suburb = str(body.suburb, MAX.suburb);
    const levelRaw = str(body.cricket_level, 20);
    const cricket_level = CRICKET_LEVELS.some((l) => l.value === levelRaw) ? levelRaw : null;

    if (!session_id) errors.session_id = 'Please choose a night.';
    else if (!sessionById(session_id)) errors.session_id = 'Please choose one of the nights shown.';
    else if (checkSession && !isOpen(session_id, now)) errors.session_id = 'Registrations for that night have closed. Please choose another night.';
    if (parent_name.length < 2) errors.parent_name = 'Please tell us your name.';
    if (!email) errors.email = 'Please enter your email, so we can send you the Zoom link.';
    else if (!EMAIL_RE.test(email)) errors.email = 'That email doesn’t look right. Please check it.';
    if (!mobileRaw) errors.mobile = 'Please enter your mobile number.';
    else if (!mobile) errors.mobile = 'Please enter an Australian mobile, like 0412 345 678.';
    // Who's coming, the player's age and member status are optional (Andy, 8 Dec 2026: only the night,
    // name, email and mobile before sign-up). They're asked again on the thank-you screen.
    // The camp-emails tick is optional (Andy, 26 Dec 2026): a missed tick was the only thing that could stop
    // a sign-up. The Zoom link and reminders go to everyone; camp marketing only to those who ticked.

    return {
        errors,
        clean: {
            session_id,
            parent_name,
            email,
            mobile: mobile || mobileRaw,
            player_name: player_name || null,
            attendee_role: ROLES.some((r) => r.value === attendee_role) ? attendee_role : null,
            player_age_band: AGE_BANDS.some((a) => a.value === player_age_band) ? player_age_band : null,
            academy_member: MEMBER_OPTIONS.some((m) => m.value === academy_member) ? academy_member : null,
            suburb: suburb || null,
            cricket_level,
            question: question || null,
            consent_emails: body.consent_emails === true,
        },
    };
}

// Optional extras asked on the thank-you screen, after the place is saved (Andy, 6 Dec 2026:
// shorter form before sign-up; 8 Dec: plus who's coming, age and member). Only these seven
// columns can be changed this way.
const pick = (options, v) => { const x = str(v, 20); return options.some((o) => o.value === x) ? x : null; };
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validateDetails(body = {}) {
    const id = str(body.id, 40);
    if (!UUID_RE.test(id)) return { ok: false };
    const levelRaw = str(body.cricket_level, 20);
    const clean = {
        player_name: str(body.player_name, MAX.player_name) || null,
        suburb: str(body.suburb, MAX.suburb) || null,
        cricket_level: CRICKET_LEVELS.some((l) => l.value === levelRaw) ? levelRaw : null,
        question: str(body.question, MAX.question) || null,
        attendee_role: pick(ROLES, body.attendee_role),
        player_age_band: pick(AGE_BANDS, body.player_age_band),
        academy_member: pick(MEMBER_OPTIONS, body.academy_member),
    };
    const set = Object.fromEntries(Object.entries(clean).filter(([, v]) => v !== null));
    return { ok: Object.keys(set).length > 0, id, set };
}

// ---- Calendar file ------------------------------------------------------------------------
const icsDate = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// RFC 5545: lines over 75 octets are folded with CRLF + one space.
const utf8Len = (ch) => {
    const c = ch.codePointAt(0);
    return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
};
const fold = (line) => {
    const out = [];
    let cur = '';
    let len = 0;
    for (const ch of line) {
        const n = utf8Len(ch);
        if (len + n > 75) {
            out.push(cur);
            cur = ' ';
            len = 1;
        }
        cur += ch;
        len += n;
    }
    out.push(cur);
    return out.join('\r\n');
};

// An .ics for one session. joinUrl null = "the Zoom link is in your email" (the page's copy).
export function buildIcs(session, { uid, joinUrl = null, now = new Date() } = {}) {
    const start = sessionStart(session);
    const end = sessionEnd(session);
    const description = [
        `Free ${DURATION_MIN}-minute online info night with ${HOST}.`,
        joinUrl ? `Join on Zoom: ${joinUrl}` : 'The Zoom link is in your confirmation email from info@rramelbourne.com.',
        '',
        'What we’ll cover:',
        ...COVER.map((c) => `- ${c}`),
        '',
        'Bring your questions.',
        `The camp: ${TOURS_URL}`,
    ].join('\n');
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Rajasthan Royals Academy Melbourne//HPC Info Night//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${uid || `hpc-info-night-${session.id}`}@rramelbourne.com`,
        `DTSTAMP:${icsDate(now)}`,
        `DTSTART:${icsDate(start)}`,
        `DTEND:${icsDate(end)}`,
        `SUMMARY:${icsText(EVENT_NAME)}`,
        `DESCRIPTION:${icsText(description)}`,
        `LOCATION:${icsText(joinUrl || 'Zoom (link in your confirmation email)')}`,
        ...(joinUrl ? [`URL:${joinUrl}`] : []),
        'ORGANIZER;CN=Rajasthan Royals Academy Melbourne:mailto:info@rramelbourne.com',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT1H',
        `DESCRIPTION:${icsText(`${TITLE} starts in 1 hour`)}`,
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
    ];
    return `${lines.map(fold).join('\r\n')}\r\n`;
}

// ---- Reminder timing (api/hpc-info-night-cron.js) -----------------------------------------
// Which email, if any, is due for one registration right now. Pure: the cron runs every
// 15 minutes and sends at most one email per row per run; the *_sent_at columns make every
// email go once. Windows (start = session start):
//   confirmation  not sent yet (the sign-up's own send failed), > 10 min after sign-up, before start
//   reminder_24h  start − 24h ≤ now < start − 2h, and they signed up more than 24h before start
//                 (anyone later just got the confirmation with the link)
//   reminder_1h   start − 75 min ≤ now < start
//   followup      end + 15 min (attendance marked) or end + 13h (not marked) ≤ now < end + 3 days
export const H = 3600000;
// Andy, 29 Dec 2026: the follow-up goes straight after the Info Night, not at 11pm.
// That is for people marked as joined or not joined. Anyone not marked yet waits until 10am the next
// day, so there is time to mark them, then gets wording that is right either way.
export const FOLLOWUP_AFTER_MS = 15 * 60000;
export const FOLLOWUP_UNKNOWN_AFTER_MS = 13 * 3600000;

export function dueEmail(row, now = new Date()) {
    if (!row || row.cancelled_at) return null;
    const s = sessionById(row.session_id);
    if (!s) return null;
    const t = toDate(now).getTime();
    const start = ms(row.session_start || s.startIso);
    const end = start + (s.durationMin || DURATION_MIN) * 60000;
    const created = row.created_at ? ms(row.created_at) : 0;

    if (!row.confirmation_sent_at && t < start && t - created > 10 * 60000) return 'confirmation';
    if (!row.reminder_24h_sent_at && t >= start - 24 * H && t < start - 2 * H && created <= start - 24 * H) return 'reminder_24h';
    if (!row.reminder_1h_sent_at && t >= start - 75 * 60000 && t < start) return 'reminder_1h';
    if (!row.followup_sent_at && t >= end + (typeof row.attended === 'boolean' ? FOLLOWUP_AFTER_MS : FOLLOWUP_UNKNOWN_AFTER_MS) && t < end + 72 * H) return 'followup';
    return null;
}

// The *_sent_at column each email stamps.
export const SENT_COLUMN = {
    confirmation: 'confirmation_sent_at',
    reminder_24h: 'reminder_24h_sent_at',
    reminder_1h: 'reminder_1h_sent_at',
    followup: 'followup_sent_at',
};

export const isEarlyBird = (now = new Date()) => toDate(now).getTime() <= ms(EARLY_BIRD_ENDS);

// The next session still open after `afterId` (for "Sorry we missed you").
export const nextOpenSession = (afterId, now = new Date()) => {
    const after = sessionById(afterId);
    return openSessions(now).find((s) => !after || ms(s.startIso) > ms(after.startIso)) || null;
};

// Parse a JSON env var of { sessionId: url }. Bad JSON or non-https values are ignored.
export const parseLinks = (raw) => {
    if (!raw) return {};
    try {
        const obj = JSON.parse(raw);
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
        return Object.fromEntries(Object.entries(obj).filter(([, v]) => typeof v === 'string' && /^https:\/\/\S+$/.test(v.trim())).map(([k, v]) => [k, v.trim()]));
    } catch {
        return {};
    }
};
