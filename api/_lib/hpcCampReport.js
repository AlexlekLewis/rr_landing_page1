// ============================================================
// HPC Camp 2027 daily report (Andy, 2 Dec 2026): "daily email updates on the number of
// people who have visited the site, the people who have joined, people who have gone to
// fill in and didn't fill it in."
//
// Pure functions (tested in api/_tests/hpcCampReport.test.js). The cron handler in
// api/hpc-camp-daily-report.js loads the rows and sends the email.
// ============================================================
import { money, PLAN_LABELS } from '../../src/lib/hpcCamp2027.js';
import { SESSIONS, fmtSessionLabel, AGE_BANDS, MEMBER_OPTIONS } from '../../src/lib/hpcInfoNight.js';

const TZ = 'Australia/Melbourne';

// Melbourne's UTC offset (minutes) at a given instant, e.g. 660 in summer.
const offsetMinutes = (at) => {
    const s = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' }).formatToParts(at).find((p) => p.type === 'timeZoneName').value;
    const m = s.match(/GMT([+-])(\d{2}):?(\d{2})?/);
    return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
};

const melbDate = (at) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(at); // YYYY-MM-DD

// Midnight Melbourne at the start of `ymd`, as a Date.
const melbMidnight = (ymd) => {
    const guess = new Date(`${ymd}T00:00:00Z`);
    return new Date(guess.getTime() - offsetMinutes(guess) * 60000);
};

// Yesterday (the day being reported) and the last 7 days, in Melbourne time.
export const reportWindows = (now = new Date()) => {
    const today = melbDate(now);
    const todayStart = melbMidnight(today);
    const dayStart = melbMidnight(melbDate(new Date(todayStart.getTime() - 12 * 3600000)));
    const weekStart = melbMidnight(melbDate(new Date(todayStart.getTime() - 6.5 * 86400000)));
    return {
        day: { from: dayStart, to: todayStart, label: dayStart.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }) },
        week: { from: weekStart, to: todayStart },
    };
};

const within = (iso, w) => { const t = new Date(iso).getTime(); return t >= w.from.getTime() && t < w.to.getTime(); };
const sessions = (rows, pred) => new Set(rows.filter(pred).map((r) => r.session_id)).size;

// The funnel for one window. events = page_analytics rows for /tours; bookings = hpc_camp_2027_bookings.
export const funnel = (events, bookings, w) => {
    const ev = events.filter((e) => within(e.created_at, w));
    const bk = bookings.filter((b) => within(b.created_at, w) && b.status !== 'cancelled');
    const paid = bookings.filter((b) => b.status === 'paid' && within(b.paid_at || b.created_at, w));
    return {
        visitors: sessions(ev, (e) => e.event_type === 'page_view'),
        sawForm: sessions(ev, (e) => e.event_type === 'section_visible' && e.event_data?.section === 'register'),
        started: sessions(ev, (e) => e.event_type === 'form_start'),
        pressedPay: Math.max(sessions(ev, (e) => e.event_type === 'form_submit'), bk.length),
        paid: paid.length,
        notFinished: bk.filter((b) => b.status !== 'paid'),
        paidRows: paid,
    };
};

export const totals = (bookings) => {
    const paid = bookings.filter((b) => b.status === 'paid');
    return {
        bookings: paid.length,
        members: paid.filter((b) => b.is_member).length,
        collectedCents: paid.reduce((s, b) => s + (b.amount_paid_cents || 0), 0),
        contractedCents: paid.reduce((s, b) => s + b.tour_total_cents + (b.kit_cents || 0), 0),
        failedPayments: paid.filter((b) => b.last_payment_failed_at).length,
    };
};

const host = (ref) => { try { return new URL(ref).hostname.replace(/^www\./, ''); } catch { return 'Direct / app'; } };
const sourceLabel = (h) => ({ 'l.facebook.com': 'Facebook', 'm.facebook.com': 'Facebook', 'facebook.com': 'Facebook', 'l.instagram.com': 'Instagram', 'instagram.com': 'Instagram', 'google.com': 'Google', 'rramelbourne.com': 'Other pages on our site' }[h] || h);

export const topSources = (events, w, n = 5) => {
    const first = new Map();
    for (const e of events) if (e.event_type === 'page_view' && within(e.created_at, w) && !first.has(e.session_id)) first.set(e.session_id, sourceLabel(e.referrer ? host(e.referrer) : 'Direct / app'));
    const counts = {};
    for (const s of first.values()) counts[s] = (counts[s] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, n);
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');

// Info night sign-ups (hpc_info_night_registrations): live count per night, and who signed
// up since the last report (`since`, an ISO time). Cancelled rows don't count.
export const infoNightSummary = (registrations = [], since) => {
    const live = registrations.filter((r) => !r.cancelled_at);
    const t = since ? new Date(since).getTime() : 0;
    return {
        perSession: SESSIONS.map((s) => ({ session: s, count: live.filter((r) => r.session_id === s.id).length })),
        total: live.length,
        newRows: live.filter((r) => new Date(r.created_at).getTime() >= t).sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    };
};

const AGE_LABEL = Object.fromEntries(AGE_BANDS.map((a) => [a.value, a.label]));
const MEMBER_LABEL = Object.fromEntries(MEMBER_OPTIONS.map((m) => [m.value, m.label]));

const infoNightHtml = (info) => {
    const sessionRows = info.perSession.map(({ session, count }) =>
        `<tr><td style="padding:4px 16px 4px 0">${esc(fmtSessionLabel(session))}</td><td style="font-weight:700">${count}</td></tr>`).join('');
    const person = (r) =>
        `<li style="margin-bottom:8px"><b>${esc(r.parent_name)}</b>${r.attendee_role ? ` (${r.attendee_role === 'player' ? 'player' : 'parent'})` : ''} (<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>, ${esc(r.mobile)})<br><span style="color:#555">${esc(fmtSessionLabel(r.session_start || r.session_id))} · player ${esc(AGE_LABEL[r.player_age_band] || r.player_age_band)}${r.player_name ? ` (${esc(r.player_name)})` : ''} · member: ${esc(MEMBER_LABEL[r.academy_member] || r.academy_member)} · source: ${esc(r.utm_source || 'none')}</span>${r.question ? `<br><span style="color:#555">Question: “${esc(r.question)}”</span>` : ''}</li>`;
    return `
  <h3 style="margin:26px 0 8px">Info night sign-ups</h3>
  <table style="border-collapse:collapse;font-size:14px">${sessionRows}
    <tr><td style="padding:4px 16px 4px 0;border-top:1px solid #eee">Total</td><td style="font-weight:700;border-top:1px solid #eee">${info.total}</td></tr>
  </table>
  <p style="margin:14px 0 6px;font-weight:700">New since the last report</p>
  ${info.newRows.length ? `<ul style="padding-left:18px;margin:0">${info.newRows.map(person).join('')}</ul>` : '<p style="margin:0;color:#555">No new sign-ups.</p>'}`;
};

export function renderReport({ events, bookings, now = new Date(), infoNights = null }) {
    const w = reportWindows(now);
    const d = funnel(events, bookings, w.day);
    const wk = funnel(events, bookings, w.week);
    const t = totals(bookings);
    const src = topSources(events, w.day);
    const info = infoNights ? infoNightSummary(infoNights.registrations, infoNights.since || w.day.from.toISOString()) : null;

    const row = (label, a, b, note = '') =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee">${label}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;font-weight:700">${a}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;color:#555">${b}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#888;font-size:12px">${note}</td></tr>`;

    const person = (b, extra) =>
        `<li style="margin-bottom:8px"><b>${esc(b.player_name)}</b> (parent ${esc(b.parent_name)}, <a href="mailto:${esc(b.email)}">${esc(b.email)}</a>, ${esc(b.phone)})<br><span style="color:#555">${esc(PLAN_LABELS[b.plan])}${b.is_member ? ', member' : ''} · ${extra}</span></li>`;

    const subject = `HPC Camp: ${d.visitors} visitor${d.visitors === 1 ? '' : 's'}, ${d.paid} booking${d.paid === 1 ? '' : 's'} yesterday (${t.bookings} booked in total)`;
    const html = `
<div style="font-family:Arial,sans-serif;color:#001D48;max-width:640px">
  <p style="margin:0;color:#E11F8F;font-weight:700;letter-spacing:2px;font-size:12px;text-transform:uppercase">HPC Camp 2027 · daily report</p>
  <h2 style="margin:6px 0 4px">${esc(w.day.label)}</h2>
  <p style="margin:0 0 18px;color:#555">rramelbourne.com/tours</p>

  <table style="border-collapse:collapse;width:100%;font-size:14px">
    <tr style="background:#f6f7fb"><th style="padding:8px 12px;text-align:left">Step</th><th style="padding:8px 12px;text-align:right">Yesterday</th><th style="padding:8px 12px;text-align:right">Last 7 days</th><th></th></tr>
    ${row('Visited the page', d.visitors, wk.visitors)}
    ${row('Scrolled to the booking form', d.sawForm, wk.sawForm, pct(wk.sawForm, wk.visitors) + ' of visitors (7 days)')}
    ${row('Started filling it in', d.started, wk.started)}
    ${row('Pressed pay (went to Stripe)', d.pressedPay, wk.pressedPay)}
    ${row('<b>Paid and booked</b>', d.paid, wk.paid, pct(wk.paid, wk.visitors) + ' of visitors (7 days)')}
    ${row('Started but didn’t finish', Math.max(d.started - d.paid, 0), Math.max(wk.started - wk.paid, 0))}
  </table>

  <h3 style="margin:26px 0 8px">New bookings yesterday</h3>
  ${d.paidRows.length ? `<ul style="padding-left:18px;margin:0">${d.paidRows.map((b) => person(b, `paid ${money(b.amount_paid_cents || 0)} so far`)).join('')}</ul>` : '<p style="margin:0;color:#555">None yesterday.</p>'}

  <h3 style="margin:26px 0 8px">Went to pay but didn’t finish (follow up)</h3>
  ${d.notFinished.length ? `<ul style="padding-left:18px;margin:0">${d.notFinished.map((b) => person(b, `would have paid ${money(b.due_today_cents)} today`)).join('')}</ul>` : '<p style="margin:0;color:#555">Nobody yesterday.</p>'}
  <p style="font-size:12px;color:#888;margin:6px 0 0">People who started the form but never pressed pay left no details, so they’re counted above but can’t be listed.</p>

  <h3 style="margin:26px 0 8px">Totals so far</h3>
  <table style="border-collapse:collapse;font-size:14px">
    <tr><td style="padding:4px 16px 4px 0">Players booked</td><td style="font-weight:700">${t.bookings} (${t.members} members)</td></tr>
    <tr><td style="padding:4px 16px 4px 0">Collected so far</td><td style="font-weight:700">${money(t.collectedCents)}</td></tr>
    <tr><td style="padding:4px 16px 4px 0">Total booked (incl. later payments and kit)</td><td style="font-weight:700">${money(t.contractedCents)}</td></tr>
    ${t.failedPayments ? `<tr><td style="padding:4px 16px 4px 0;color:#c00">Failed instalments to chase</td><td style="font-weight:700;color:#c00">${t.failedPayments}</td></tr>` : ''}
  </table>

  <h3 style="margin:26px 0 8px">Where yesterday’s visitors came from</h3>
  ${src.length ? `<p style="margin:0">${src.map(([s, n]) => `${esc(s)}: <b>${n}</b>`).join(' · ')}</p>` : '<p style="margin:0;color:#555">No visits yesterday.</p>'}
${info ? infoNightHtml(info) : ''}

  <p style="font-size:12px;color:#888;margin-top:28px">Visitors are counted once per browser session. Sent every morning at about 7am. To add or remove people, edit the daily_reports table in Supabase.</p>
</div>`;
    return { subject, html, day: d, week: wk, totals: t, infoNights: info };
}
