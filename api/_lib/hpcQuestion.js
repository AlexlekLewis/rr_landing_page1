// ============================================================
// HPC Camp 2027 "Ask us anything" (rramelbourne.com/tours#questions): server side.
// The two emails for api/hpc-question.js. Validation lives in src/lib/hpcQuestion.js
// (shared with the page). Sending reuses sendEmail() from api/_lib/hpcInfoNight.js
// (Resend, same sender as the info night emails).
//
//   1. To Andy and Alex (TEAM_EMAILS), reply-to the asker, so they can just hit reply.
//   2. To the asker: a short "thanks, Andy or Alex will reply within one business day",
//      with links to the Info Night and the booking form. Reply-to info@rramelbourne.com.
// ============================================================
import { PAGE_URL, SITE_URL } from '../../src/lib/hpcQuestion.js';
import { openSessions, fmtSessionLong } from '../../src/lib/hpcInfoNight.js';
import { TOUR_DATES_LABEL } from '../../src/lib/hpcCamp2027.js';

export const TABLE = 'hpc_camp_questions';
const CAMP_LINE = `Rajasthan Royals High Performance Centre Camp · Nagpur · ${TOUR_DATES_LABEL}`;

const utm = (content) => `utm_source=hpc-question&utm_medium=email&utm_campaign=hpc-camp-2027&utm_content=${content}`;
export const INFO_NIGHT_URL = `${SITE_URL}/tours/info-night?${utm('ack-infonight')}`;
export const BOOKING_URL = `${SITE_URL}/tours?${utm('ack-book')}#register`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'there';
const roleLabel = (role) => (role === 'parent' ? 'Parent or guardian' : role === 'player' ? 'Player' : 'Not given');
const P = 'margin:0 0 16px;color:#555;font-size:15px;line-height:1.6';

const button = (href, label, solid = true) => `
          <table cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-radius:999px;${solid ? 'background:#E11F8F' : 'border:2px solid #E11F8F'}">
            <a href="${esc(href)}" style="display:inline-block;padding:14px 28px;color:${solid ? '#fff' : '#E11F8F'};font-size:15px;font-weight:800;text-decoration:none;letter-spacing:.5px">${esc(label)}</a>
          </td></tr></table>`;

// Same look as the info night emails (api/_lib/hpcInfoNight.js, api/_lib/orderEmail.js).
const shell = ({ eyebrow, heading, body }) => `<!DOCTYPE html>
<html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.06)">
        <tr><td style="padding:32px;background:linear-gradient(135deg,#E11F8F,#1226AA);text-align:center">
          <img src="https://rramelbourne.com/assets/Logo_White_Transparent.png" alt="Rajasthan Royals Academy Melbourne" width="96" style="display:inline-block;width:96px;height:auto;margin:0 0 12px" />
          <p style="margin:0;color:rgba(255,255,255,.85);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${esc(eyebrow)}</p>
          <h1 style="margin:8px 0 0;color:#fff;font-size:24px;font-weight:900;letter-spacing:-0.5px">${esc(heading)}</h1>
        </td></tr>
        <tr><td style="padding:32px">${body}
        </td></tr>
        <tr><td style="padding:24px 32px;background:#0a0a14;text-align:center">
          <p style="margin:0 0 6px;color:rgba(255,255,255,.7);font-size:12px">${esc(CAMP_LINE)}</p>
          <p style="margin:0;color:rgba(255,255,255,.5);font-size:11px">© Rajasthan Royals Academy Melbourne · <a href="${PAGE_URL}" style="color:rgba(255,255,255,.7)">rramelbourne.com/tours</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

// To Andy and Alex. Reply-to is the asker.
export function buildTeamEmail(row) {
    const subject = `HPC Camp question from ${row.name} (${roleLabel(row.asker_role).toLowerCase()})`;
    const source = [row.utm_source, row.utm_medium, row.utm_campaign, row.utm_content].filter(Boolean).join(' / ') || 'none';
    const rows = [
        ['Name', row.name],
        ['Who', roleLabel(row.asker_role)],
        ['Email', row.email],
        ['Mobile', row.mobile || 'not given'],
        ['Came from', source],
    ];
    const html = shell({
        eyebrow: 'HPC Camp 2027 · Question',
        heading: `${firstName(row.name)} has a question`,
        body: `
          <div style="background:#f7f7fa;border-radius:12px;padding:16px 18px;margin:0 0 20px">
            <p style="margin:0;color:#0a0a14;font-size:16px;line-height:1.6;white-space:pre-wrap">${esc(row.question)}</p>
          </div>
          <table cellpadding="0" cellspacing="0" style="margin:0 0 20px;font-size:14px;color:#555">
            ${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;font-weight:700;color:#0a0a14">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join('')}
          </table>
          <p style="${P}"><b>Just hit reply</b>: it goes straight to ${esc(row.email)}. We told them Andy or Alex will reply within one business day.</p>
          <p style="margin:0;color:#999;font-size:12px">Saved in Supabase, table ${TABLE}${row.id ? `, id ${esc(row.id)}` : ''}.</p>`,
    });
    const text = [
        `${row.name} (${roleLabel(row.asker_role)}) asked:`,
        '',
        row.question,
        '',
        ...rows.map(([k, v]) => `${k}: ${v}`),
        '',
        `Just hit reply: it goes straight to ${row.email}. We told them Andy or Alex will reply within one business day.`,
        row.id ? `Saved in ${TABLE}, id ${row.id}.` : '',
    ].join('\n');
    return { subject, html, text };
}

// To the asker. Neutral: written to a player or a parent alike.
export function buildAckEmail(row, { now = new Date() } = {}) {
    const next = openSessions(now)[0] || null;
    const subject = 'Thanks for your question: HPC Camp 2027';
    const nightLine = next
        ? `The next free Info Night is ${fmtSessionLong(next)}: 45 minutes on Zoom with Andy and Alex. Players and parents welcome.`
        : null;
    const html = shell({
        eyebrow: 'HPC Camp 2027',
        heading: 'Thanks, we’ve got your question',
        body: `
          <p style="${P}">Hi ${esc(firstName(row.name))},</p>
          <p style="${P}">Thanks for asking. Andy Crook or Alex Lewis will reply within one business day, to this email address.</p>
          <div style="background:#f7f7fa;border-radius:12px;padding:16px 18px;margin:0 0 20px">
            <p style="margin:0 0 6px;color:#0a0a14;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">You asked</p>
            <p style="margin:0;color:#555;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(row.question)}</p>
          </div>
          ${nightLine ? `<p style="${P}">${esc(nightLine)}</p>` : ''}
          ${next ? button(INFO_NIGHT_URL, 'Join a free Info Night') : ''}
          ${button(BOOKING_URL, 'Secure your place', !next)}
          <p style="margin:12px 0 0;color:#555;font-size:14px">Anything else? Reply to this email, write to <a href="mailto:info@rramelbourne.com" style="color:#E11F8F;text-decoration:none;font-weight:600">info@rramelbourne.com</a> or text 0421 261 825.</p>`,
    });
    const text = [
        `Hi ${firstName(row.name)},`,
        '',
        'Thanks for asking. Andy Crook or Alex Lewis will reply within one business day, to this email address.',
        '',
        'You asked:',
        row.question,
        '',
        ...(nightLine ? [nightLine, `Join a free Info Night: ${INFO_NIGHT_URL}`, ''] : []),
        `Secure your place: ${BOOKING_URL}`,
        '',
        'Anything else? Reply to this email, write to info@rramelbourne.com or text 0421 261 825.',
        '',
        'Rajasthan Royals Academy Melbourne',
        CAMP_LINE,
    ].join('\n');
    return { subject, html, text };
}
