// ============================================================
// "Book a 15-minute call with Andy" for the HPC Camp 2027 (rramelbourne.com/tours/call).
// Shared by the page and api/hpc-call-book.js, so both use the same slots and rules.
//
// Andy, 10 Dec 2026:
//   - 15-minute individual calls. No more than 3 a day, and never back to back.
//   - The customer only sees the time options; the details go in Andy's diary.
//
// Andy, 18 Dec 2026: "release Monday through to Wednesday next week. I can have 3 calls a day
// ... between 8:30 and 5 o'clock ... always check my diary ... I still have space this
// afternoon ... I don't want to be doing it on a Saturday and Sunday."
//
// So CALL_SCHEDULE lists, per weekday, only start times that were free in Andy's Outlook
// calendar when released (at least 30 minutes clear of his meetings). Starts are 45 minutes
// apart or more, so two calls are never back to back, and a day closes once 3 are booked
// (counted by Melbourne date, so a call booked earlier in the day counts too). The database
// enforces both as well (migration 20261210_hpc_call_bookings).
// To add days, add them to CALL_SCHEDULE (weekdays only). If Andy's diary fills a time later,
// insert a row with status 'blocked' for it: that hides the time without counting towards the 3.
// ============================================================
import { EMAIL_RE, normMobile, fmtTime, fmtDayShort, fmtDayLong } from './hpcInfoNight.js';

// ELITE (Andy, 16 Dec 2026: "secure now or book a call ... I've allowed for 3 calls a day"):
// the Elite Program 2027 has its own call page (/elite-royals/call) but shares Andy's one
// diary: the same times, the same 3-a-day cap and never back to back, whichever program the
// caller asks about. `program` is saved with the booking ('hpc' or 'elite').
export const CALL_PROGRAMS = {
    hpc: {
        key: 'hpc', name: 'HPC Camp 2027', about: 'the Rajasthan Royals High Performance Centre Camp 2027',
        route: '/tours/call', secure: '/tours#register', page: '/tours',
        ageBands: [{ value: '12-14', label: '12–14' }, { value: '15-17', label: '15–17' }, { value: '18-24', label: '18–24' }],
    },
    elite: {
        key: 'elite', name: 'Elite Program 2027', about: 'the Elite Program 2027',
        route: '/elite-royals/call', secure: '/elite-royals#register', page: '/elite-royals',
        ageBands: [{ value: '10-11', label: '10–11' }, { value: '12-14', label: '12–14' }, { value: '15-17', label: '15–17' }, { value: '18-25', label: '18–25' }],
    },
};
export const programOf = (key) => CALL_PROGRAMS[key] || CALL_PROGRAMS.hpc;

export const CALL_ROUTE = '/tours/call';
export const CALL_URL = `https://rramelbourne.com${CALL_ROUTE}`;
export const CALL_MIN = 15;
export const MAX_PER_DAY = 3;
export const MIN_GAP_MIN = 15; // never back to back
export const NOTICE_MIN = 120; // a slot closes 2 hours before it starts
export const CALLER = { name: 'Andy Crook', role: 'Academy Director' };

// Weekdays only, Melbourne dates and times. December and January are daylight time (UTC+11).
// Times checked against Andy's Outlook calendar on Fri 18 Dec 2026 (11:40am).
export const CALL_SCHEDULE = {
    '2026-12-18': ['14:00', '14:45', '15:30'], // Fri afternoon (an 11:00 call booked direct counts towards the 3)
    '2026-12-21': ['09:30', '11:45', '16:00', '16:45'], // Mon: Spartan 9:30–11 (added 19 Dec), lunch 12:30–2:30, ops meeting 2:30–3:30
    '2026-12-22': ['12:00', '12:45', '15:30', '16:15'], // Tue: meetings 8:30–9:30 (Ballarat), 10:30–11:30 and 2–3
    '2026-12-23': ['13:00', '14:00', '16:00'], // Wed: cricket 7–10, interview 11–12, parade email 2:30–3:30
    // Andy, 19 Dec 2026: "Allow people to book from Jan 4 onwards too on weekdays under the same rules".
    // Checked against his Outlook calendar on Sat 19 Dec 2026. Lunch 12–1 kept free.
    '2027-01-04': ['09:00', '10:00', '11:00', '13:00', '16:00'], // Mon: ops meeting 2:30–3:30
    '2027-01-05': ['08:30', '09:15', '13:00'], // Tue: Zoom 10–11 and 11–12, Knox City 2–3, cricket from 4
    '2027-01-06': ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'], // Wed: clear
    '2027-01-07': ['08:30', '09:15', '11:00', '15:00'], // Thu: call 10–10:30, DVCA 1–2, cricket from 4
    '2027-01-08': ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00'], // Fri: Zoom 9–9:30
    '2027-01-11': ['09:00', '10:00', '11:00', '13:00', '16:00'], // Mon: ops meeting 2:30–3:30
    '2027-01-12': ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'], // Tue: cricket from 4
    '2027-01-13': ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'], // Wed: clear (Info Night is 8pm)
    '2027-01-14': ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'], // Thu: cricket from 4
    '2027-01-15': ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'], // Fri: clear
};
export const CALL_DAYS = Object.keys(CALL_SCHEDULE);
const OFFSET = '+11:00';
const OFFSET_MS = 11 * 3600000;

const ms = (x) => new Date(x).getTime();
export const slotIso = (day, time) => new Date(`${day}T${time}:00${OFFSET}`).toISOString();
export const ALL_SLOTS = CALL_DAYS.flatMap((day) => CALL_SCHEDULE[day].map((t) => ({ day, iso: slotIso(day, t) })));
const melbDay = (t) => new Date(t + OFFSET_MS).toISOString().slice(0, 10);
export const isSlot = (iso) => ALL_SLOTS.some((s) => ms(s.iso) === ms(iso));
const dayOf = (iso) => ALL_SLOTS.find((s) => ms(s.iso) === ms(iso))?.day || null;

// taken: start times (ISO) of rows that hold a slot (booked or blocked).
// booked: start times of real bookings only (the daily cap counts these).
// Returns [{ day, label, labelLong, slots: [{ iso, time }] }]: only times a customer can pick.
export function availableDays({ taken = [], booked = taken, now = new Date() } = {}) {
    const takenMs = taken.map(ms);
    const bookedMs = booked.map(ms);
    const nowMs = ms(now);
    const today = melbDay(nowMs);
    return CALL_DAYS.filter((day) => day >= today).map((day) => { // past days drop off the picker
        const daySlots = ALL_SLOTS.filter((s) => s.day === day);
        const countToday = bookedMs.filter((t) => melbDay(t) === day).length;
        const slots = countToday >= MAX_PER_DAY ? [] : daySlots
            .filter((s) => ms(s.iso) - nowMs >= NOTICE_MIN * 60000)
            .filter((s) => !takenMs.some((t) => Math.abs(t - ms(s.iso)) < (CALL_MIN + MIN_GAP_MIN) * 60000))
            .map((s) => ({ iso: s.iso, time: fmtTime(s.iso) }));
        const first = daySlots[0].iso;
        return { day, label: fmtDayShort(first), labelLong: fmtDayLong(first), slots };
    });
}

export const isAvailable = (iso, opts) => availableDays(opts).some((d) => d.slots.some((s) => ms(s.iso) === ms(iso)));

// "Tuesday 15 December 2026 at 11:30am (Melbourne time)"
export const fmtCallLong = (iso) => `${fmtDayLong(iso)} at ${fmtTime(iso)} (Melbourne time)`;
export const fmtCallShort = (iso) => `${fmtDayShort(iso)} · ${fmtTime(iso)}`;

export const CALL_MAX = { name: 120, email: 200, mobile: 30, player_name: 120, question: 1000 };
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Returns { errors, clean }. Availability is checked separately (it needs the bookings).
export function validateCallBooking(body = {}) {
    const errors = {};
    const slot_start = typeof body.slot_start === 'string' && isSlot(body.slot_start) ? new Date(body.slot_start).toISOString() : null;
    if (!slot_start) errors.slot_start = 'Please choose a time.';
    const name = str(body.name, CALL_MAX.name);
    if (name.length < 2) errors.name = 'Please enter your name.';
    const email = str(body.email, CALL_MAX.email).toLowerCase();
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email.';
    const mobile = normMobile(body.mobile);
    if (!mobile) errors.mobile = 'Please enter an Australian mobile, e.g. 0412 345 678.';
    // No required tick (Andy, 26 Dec 2026): booking the time is the agreement to the call. The tick only
    // opts in to program emails (CLAUDE.md: no required tick boxes on free sign-ups).
    const program = programOf(body.program);
    const age = str(body.player_age_band, 20);
    const clean = {
        slot_start,
        slot_day: slot_start ? dayOf(slot_start) : null,
        name,
        email,
        mobile,
        player_name: str(body.player_name, CALL_MAX.player_name) || null,
        player_age_band: program.ageBands.some((a) => a.value === age) ? age : null,
        question: str(body.question, CALL_MAX.question) || null,
        consent_call: body.consent_call === true,
        program: program.key,
    };
    return { errors, clean };
}

// ---- Calendar file for the customer ----------------------------------------------------------
const icsDate = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
export function buildCallIcs({ uid, slot_start, mobile, now = new Date(), program = 'hpc' }) {
    const pr = programOf(program);
    const end = new Date(ms(slot_start) + CALL_MIN * 60000);
    const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rajasthan Royals Academy Melbourne//HPC Call//EN', 'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:hpc-call-${uid}@rramelbourne.com`,
        `DTSTAMP:${icsDate(now)}`,
        `DTSTART:${icsDate(slot_start)}`,
        `DTEND:${icsDate(end)}`,
        `SUMMARY:${icsText(`Call with Andy Crook: ${pr.name}`)}`,
        `DESCRIPTION:${icsText(`Andy Crook, Academy Director, will call you on ${mobile}. 15 minutes about ${pr.about}. Need to change it? Email info@rramelbourne.com.`)}`,
        'LOCATION:Phone call',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', `DESCRIPTION:${icsText('Andy calls you in 15 minutes')}`, 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR',
    ];
    return `${lines.join('\r\n')}\r\n`;
}

// True while any call time is still ahead (links to /tours/call hide themselves after that).
export const callBookingOpen = (now = new Date()) => ALL_SLOTS.some((s) => ms(s.iso) - ms(now) >= NOTICE_MIN * 60000);
