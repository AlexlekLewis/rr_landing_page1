// ============================================================
// Private coaching follow-up and the daily coaching report (Andy, 15 Dec 2026).
// Pure functions, no network: the "did you get in touch?" email to a coach, the page a
// coach sees after tapping an answer, and the daily report to Andy. Used by
// api/private-coaching-followup.js and api/coaching-daily-report.js, tested in
// api/_tests/coachingFollowup.test.js.
// ============================================================

export const OUTCOMES = {
    booked: 'Booked in',
    deciding: 'Spoke to them, still deciding',
    no_answer: "Couldn't reach them yet",
    not_going_ahead: 'Not going ahead',
};
// What each answer does to the enquiry's status (shown in the coach's own page too).
export const OUTCOME_STATUS = { booked: 'booked', deciding: 'contacted', no_answer: null, not_going_ahead: 'closed' };
export const FORMATS = { '1-1': '1-to-1', '1-2': 'Training partner (1-to-2)', 'not-sure': 'Not sure yet' };

export const FOLLOWUP_AFTER_HOURS = 36;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const first = (n) => String(n || '').trim().split(' ')[0];
const melb = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) =>
    (iso ? new Date(iso).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', ...opts }) : '-');
const day = (iso) => melb(iso, { weekday: 'short', day: 'numeric', month: 'short' });

export const outcomeLink = (base, q, outcome) => `${base}/api/private-coaching-followup?id=${q.id}&t=${q.outcome_token}&o=${outcome}`;

// Due a follow-up: reached the coach 36h+ ago, not asked yet, no answer yet.
export const dueForFollowup = (q, now = Date.now()) => !!(q.coach_emailed_at && !q.followup_sent_at && !q.outcome
    && now - new Date(q.coach_emailed_at).getTime() >= FOLLOWUP_AFTER_HOURS * 3600000);

export function followupEmail(q, coachName, base) {
    const btn = (o, bg) => `<a href="${esc(outcomeLink(base, q, o))}" style="display:block;margin:0 0 10px;padding:14px 18px;border-radius:12px;background:${bg};color:#fff;font-weight:700;font-size:15px;text-decoration:none;text-align:center">${esc(OUTCOMES[o])}</a>`;
    const who = q.player_name ? `${q.parent_name} (for ${q.player_name})` : q.parent_name;
    const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;color:#111">
<p style="margin:0 0 4px;font-size:12px;color:#E11F8F;font-weight:700;text-transform:uppercase;letter-spacing:.1em">Royals Private Coaching: quick check</p>
<p style="margin:0 0 6px;font-size:16px">Hi ${esc(first(coachName))},</p>
<p style="margin:0 0 16px;font-size:15px;line-height:1.5">On ${esc(day(q.coach_emailed_at || q.created_at))} we sent you a private coaching enquiry from <b>${esc(who)}</b>, ${esc(q.suburb)}${q.format_pref && q.format_pref !== 'not-sure' ? ` (${esc(FORMATS[q.format_pref])})` : ''}. Did you get in touch, and what happened? Tap one:</p>
${btn('booked', '#1A9E52')}${btn('deciding', '#1226AA')}${btn('no_answer', '#B26B00')}${btn('not_going_ahead', '#555')}
<p style="margin:14px 0 4px;font-size:14px;color:#444">Their details again: ${esc(q.phone)} · <a href="mailto:${esc(q.email)}">${esc(q.email)}</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#666">Sent automatically by rramelbourne.com. It takes one tap, and you can add a note after.</p></div>`;
    return { subject: `Did you get in touch with ${q.parent_name}? (private coaching)`, html };
}

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{margin:0;background:#0B1220;color:#fff;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif}main{max-width:520px;margin:0 auto;padding:40px 20px}
.k{font-size:12px;color:#FF5CB4;font-weight:700;text-transform:uppercase;letter-spacing:.12em}h1{font-size:26px;margin:8px 0 12px}p{line-height:1.5;color:#D7DCE5}
textarea{width:100%;box-sizing:border-box;min-height:110px;border-radius:12px;border:1px solid #33405A;background:#131C2E;color:#fff;padding:12px;font:inherit}
button{margin-top:12px;width:100%;padding:14px;border:0;border-radius:999px;background:#E11F8F;color:#fff;font-weight:700;font-size:16px}
.o{display:inline-block;margin:6px 6px 0 0;padding:8px 12px;border-radius:999px;border:1px solid #33405A;color:#D7DCE5;text-decoration:none;font-size:14px}</style></head><body><main>${body}</main></body></html>`;

export function outcomePage(q, outcome, base, { noteSaved = false } = {}) {
    const others = Object.keys(OUTCOMES).filter((o) => o !== outcome)
        .map((o) => `<a class="o" href="${esc(outcomeLink(base, q, o))}">${esc(OUTCOMES[o])}</a>`).join('');
    if (noteSaved) {
        return page('Thanks', `<div class="k">Royals Private Coaching</div><h1>Thanks, saved.</h1><p>Your note on ${esc(q.parent_name)} is with the Academy.</p>`);
    }
    return page('Thanks', `<div class="k">Royals Private Coaching</div><h1>Thanks: ${esc(OUTCOMES[outcome])}</h1>
<p>We've noted that for ${esc(q.parent_name)}${q.player_name ? ` (${esc(q.player_name)})` : ''}. Anything to add? Times agreed, what they want to work on, why it didn't go ahead.</p>
<form method="post" action="${esc(outcomeLink(base, q, outcome))}"><textarea name="note" maxlength="1000" placeholder="Optional note">${esc(q.outcome_note || '')}</textarea><button type="submit">Save note</button></form>
<p style="margin-top:24px;font-size:14px">Tapped the wrong one? ${others}</p>`);
}

export const badLinkPage = () => page('Link not found', '<div class="k">Royals Private Coaching</div><h1>That link has expired.</h1><p>Please text or email the Academy with an update instead.</p>');

// ── Daily report to Andy ──────────────────────────────────────────────────────
const table = (head, rows, empty) => (rows.length
    ? `<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin:0 0 6px"><tr>${head.map((h) => `<th align="left" style="background:#F3F4F6">${esc(h)}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td valign="top">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`
    : `<p style="margin:0 0 6px;font-size:13px;color:#666">${esc(empty)}</p>`);
const h = (n, t) => `<p style="margin:18px 0 6px;font-size:15px"><b>${n}. ${esc(t)}</b></p>`;
const money = (cents) => (cents == null ? '-' : `$${(cents / 100).toFixed(2).replace(/\.00$/, '')}`);

// data: { now, enquiries (last 24h), bookings (paid last 24h), answers (outcome in last 24h),
//         waiting (no answer, 48h+ with the coach), applications (last 24h), coachNames: {slug: name},
//         alexTo: string }
export function renderDailyReport(d) {
    const name = (slug) => d.coachNames[slug] || slug || 'Match me';
    const sent = (q) => (q.coach_emailed_at ? `Yes, ${melb(q.coach_emailed_at, { hour: 'numeric', minute: '2-digit' })}` : 'No: no email on file, came to you');
    const sections = [
        h(1, `New private coaching enquiries (${d.enquiries.length})`),
        table(['When', 'Family', 'Player', 'Suburb', '1-to-1 or 1-to-2', 'Coach', 'Sent to coach'],
            d.enquiries.map((q) => [melb(q.created_at), q.parent_name, q.player_name || 'Same', q.suburb, FORMATS[q.format_pref] || '-', name(q.coach_slug), sent(q)]),
            'None in the last 24 hours.'),
        h(2, `Paid private coaching bookings (${d.bookings.length})`),
        table(['Paid', 'Family', 'Player', 'Format', 'Sessions', 'Paid $', 'Coach'],
            d.bookings.map((b) => [melb(b.paid_at), b.parent_name, [b.player_first_name, b.player_last_name].filter(Boolean).join(' '), FORMATS[b.format] || b.format || '-', b.package_sessions ?? '-', money(b.amount_paid_cents), name(b.coach_slug)]),
            'None in the last 24 hours.'),
        h(3, `Coaches' answers: did they act on it? (${d.answers.length})`),
        table(['Coach', 'Family', 'Enquired', 'Answer', 'Note'],
            d.answers.map((q) => [name(q.coach_slug), q.parent_name, day(q.created_at), OUTCOMES[q.outcome] || q.outcome, q.outcome_note || '']),
            'No new answers in the last 24 hours.'),
        h(4, `Waiting on the coach: no answer yet (${d.waiting.length})`),
        table(['Coach', 'Family', 'Phone', 'Enquired', 'Asked coach', 'Last answer'],
            d.waiting.map((q) => [name(q.coach_slug), q.parent_name, q.phone, day(q.created_at), q.followup_sent_at ? day(q.followup_sent_at) : 'Not yet', q.outcome ? OUTCOMES[q.outcome] : 'None']),
            'Nothing outstanding.'),
        h(5, `Coaching role applications (${d.applications.length})`),
        table(['When', 'Name', 'Suburb', 'Phone', 'Email', 'Sent to Alex'],
            d.applications.map((a) => [melb(a.created_at), a.full_name, a.suburb || '-', a.phone || '-', a.email || '-', a.notified_at ? 'Yes' : 'Sending']),
            'None in the last 24 hours.'),
    ];
    const subject = `Daily coaching report: ${melb(d.now, { weekday: 'short', day: 'numeric', month: 'short' })} · ${d.enquiries.length} enquir${d.enquiries.length === 1 ? 'y' : 'ies'}, ${d.bookings.length} paid, ${d.waiting.length} waiting`;
    const html = `<div style="font-family:Calibri,Arial,sans-serif;max-width:900px;color:#111">${sections.join('')}
<p style="margin:18px 0 0;font-size:12px;color:#666">Last 24 hours to ${esc(melb(d.now))}. Enquiries go straight to the coach; 36 hours later the coach is asked what happened, and their answer shows in table 3. Applications go to ${esc(d.alexTo)}.</p></div>`;
    return { subject, html };
}
