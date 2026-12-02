// ============================================================
// HPC Camp 2027 free online info nights (Andy, 2 Dec 2026: "make sure there is an opportunity
// to join the webinars / online Zoom meetings from the page. Make it really easy").
// 45 minutes on Zoom with Andy Crook and Alex Lewis, 8:15pm Melbourne time (Andy, 3 Dec 2026:
// 16 Dec, 29 Dec, 13 Jan, 3 Feb, all 8:15pm). The sign-up page
// itself (SIGNUP_ROUTE, table hpc_info_night_registrations) is built by the Meta Ads Manager
// agent. Set SIGNUPS_OPEN to true when that page is live; until then /tours shows the dates and
// a "text us to save a place" button.
// ============================================================

export const SIGNUP_ROUTE = '/tours/info-night';
export const SIGNUPS_OPEN = true;
export const HOSTS = 'Andy Crook (Academy Director) and Alex Lewis (Director of Cricket)';

// 8:15pm Melbourne (daylight time, UTC+11) on each date.
export const SESSIONS = ['2026-12-16', '2026-12-29', '2027-01-13', '2027-02-03'].map((d) => ({
    id: d,
    startsAt: `${d}T20:15:00+11:00`,
}));

// Sessions still open: each one closes 2 hours before it starts.
export const upcomingSessions = (now = new Date()) =>
    SESSIONS.filter((s) => new Date(s.startsAt).getTime() - 2 * 3600 * 1000 > new Date(now).getTime());

// "Wed 16 Dec · 8:15pm", built from parts so every browser and the server write it the same way.
export const sessionLabel = (s) => {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Australia/Melbourne' })
            .formatToParts(new Date(s.startsAt)).map((x) => [x.type, x.value]),
    );
    return `${p.weekday} ${p.day} ${p.month} · ${p.hour}:${p.minute}${String(p.dayPeriod || '').toLowerCase().replace(/\./g, '')}`;
};
