// ============================================================
// "Book a 15-minute call with Andy" for the HPC Camp 2027 (rramelbourne.com/tours/call).
// Shared by the page and api/hpc-call-book.js, so both use the same slots and rules.
//
// Andy, 10 Dec 2026:
//   - 15-minute individual calls, from next week (Mon 14 Dec).
//   - Only in the middle of the day: between 11 and 12, and between 1 and 2.
//   - No more than 3 a day, and never back to back.
//   - The customer only sees the time options; the details go in Andy's diary.
//
// So each day offers 11:00, 11:30, 1:00 and 1:30 (Melbourne time). Every slot has a free
// 15 minutes either side, so two calls can never be back to back, and a day closes once
// 3 are booked. The database enforces both as well (migration 20261210_hpc_call_bookings).
// To add days, add dates to CALL_DAYS. To block a slot, insert a row with status 'blocked'.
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

// Weekdays, Melbourne dates. December is daylight time (UTC+11).
export const CALL_DAYS = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'];
export const CALL_TIMES = ['11:00', '11:30', '13:00', '13:30'];
const OFFSET = '+11:00';

const ms = (x) => new Date(x).getTime();
export const slotIso = (day, time) => new Date(`${day}T${time}:00${OFFSET}`).toISOString();
export const ALL_SLOTS = CALL_DAYS.flatMap((day) => CALL_TIMES.map((t) => ({ day, iso: slotIso(day, t) })));
export const isSlot = (iso) => ALL_SLOTS.some((s) => ms(s.iso) === ms(iso));
const dayOf = (iso) => ALL_SLOTS.find((s) => ms(s.iso) === ms(iso))?.day || null;

// taken: start times (ISO) of rows that hold a slot (booked or blocked).
// booked: start times of real bookings only (the daily cap counts these).
// Returns [{ day, label, labelLong, slots: [{ iso, time }] }]: only times a customer can pick.
export function availableDays({ taken = [], booked = taken, now = new Date() } = {}) {
    const takenMs = taken.map(ms);
    const bookedMs = booked.map(ms);
    const nowMs = ms(now);
    return CALL_DAYS.map((day) => {
        const daySlots = ALL_SLOTS.filter((s) => s.day === day);
        const countToday = bookedMs.filter((t) => daySlots.some((s) => ms(s.iso) === t)).length;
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
    if (body.consent_call !== true) errors.consent_call = 'Please tick so Andy can call you.';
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
