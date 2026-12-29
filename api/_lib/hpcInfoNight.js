/* global process, Buffer */
// ============================================================
// HPC Camp 2027 info nights: server side. Emails (confirmation, 24h and 1h
// reminders, follow-up), Zoom links, the cron's send loop and markAttendance().
// Sessions, timing rules and the .ics live in src/lib/hpcInfoNight.js (shared with the page).
//
// Env (Vercel):
//   SUPABASE_SERVICE_ROLE_KEY      writes hpc_info_night_registrations
//   RESEND_API_KEY                 sends the emails
//   RESEND_FROM_EMAIL              optional; default "Royals Melbourne Academy <info@rramelbourne.com>"
//   HPC_INFO_NIGHT_ZOOM_LINKS      {"2026-12-16":"https://...zoom.us/j/..."}  (server only, never on the page)
//   HPC_INFO_NIGHT_RECORDINGS      optional {"2026-12-16":"https://..."} for "Sorry we missed you"
//   Either can instead live in the table hpc_info_night_links (session_id, join_url, recording_url),
//   read with the service role. The env var wins where both are set. The repo is public, so the
//   Zoom links are never committed to code.
//   META_CAPI_ACCESS_TOKEN         optional, server-side Lead (api/_lib/metaCapi.js)
// ============================================================
import { createClient } from '@supabase/supabase-js';
import {
    SESSIONS, sessionById, fmtSessionLabel, fmtSessionLong, fmtTime, buildIcs, dueEmail, SENT_COLUMN,
    COVER, HOST, TITLE, EVENT_NAME, TOURS_URL, BOOKING_URL, PAGE_URL, isEarlyBird, nextOpenSession,
    parseLinks, sessionStart, sessionEnd,
} from '../../src/lib/hpcInfoNight.js';

export const TABLE = 'hpc_info_night_registrations';
const FROM_DEFAULT = 'Royals Melbourne Academy <info@rramelbourne.com>';
const REPLY_TO = 'info@rramelbourne.com';
const CAMP_LINE = 'Rajasthan Royals High Performance Centre Camp · Nagpur · 27 March – 10 April 2027';

export const getSupabase = () =>
    createClient(
        process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co',
        process.env.SUPABASE_SERVICE_ROLE_KEY,
    );

export const zoomLinkFor = (sessionId, env = process.env) => parseLinks(env.HPC_INFO_NIGHT_ZOOM_LINKS)[sessionId] || null;
export const recordingFor = (sessionId, env = process.env) => parseLinks(env.HPC_INFO_NIGHT_RECORDINGS)[sessionId] || null;

export const LINKS_TABLE = 'hpc_info_night_links';

// env, with the Zoom and recording links from hpc_info_night_links filled in where the env vars
// don't already have them. Never throws: on any error the emails go out without a link, as before.
export async function envWithLinks(sb, env = process.env) {
    try {
        if (!sb || typeof sb.from !== 'function') return env;
        const { data, error } = await sb.from(LINKS_TABLE).select('session_id, join_url, recording_url');
        if (error || !Array.isArray(data) || !data.length) return env;
        const zoom = {}, rec = {};
        for (const r of data) {
            if (r.join_url) zoom[r.session_id] = r.join_url;
            if (r.recording_url) rec[r.session_id] = r.recording_url;
        }
        return {
            ...env,
            HPC_INFO_NIGHT_ZOOM_LINKS: JSON.stringify({ ...zoom, ...parseLinks(env.HPC_INFO_NIGHT_ZOOM_LINKS) }),
            HPC_INFO_NIGHT_RECORDINGS: JSON.stringify({ ...rec, ...parseLinks(env.HPC_INFO_NIGHT_RECORDINGS) }),
        };
    } catch {
        return env;
    }
}

export const clientIp = (req) => {
    const h = req?.headers || {};
    const fwd = Array.isArray(h['x-forwarded-for']) ? h['x-forwarded-for'][0] : h['x-forwarded-for'];
    return (String(fwd || '').split(',')[0] || h['x-real-ip'] || '').trim().slice(0, 64) || null;
};

// ---- Email look (same shell as api/_lib/orderEmail.js) ------------------------------------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'there';
const P = 'margin:0 0 16px;color:#555;font-size:15px;line-height:1.6';
const H2 = 'margin:0 0 12px;color:#0a0a14;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase';

const button = (href, label) => `
          <table cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td style="border-radius:999px;background:#E11F8F">
            <a href="${esc(href)}" style="display:inline-block;padding:16px 32px;color:#fff;font-size:16px;font-weight:800;text-decoration:none;letter-spacing:.5px">${esc(label)}</a>
          </td></tr></table>`;

const whenBox = (s) => `
          <div style="background:#f7f7fa;border-radius:12px;padding:16px 18px;margin:0 0 20px">
            <p style="margin:0;color:#0a0a14;font-size:17px;font-weight:800">${esc(fmtSessionLong(s))}</p>
            <p style="margin:6px 0 0;color:#555;font-size:14px">45 minutes, online on Zoom, with ${esc(HOST)}.</p>
          </div>`;

const coverHtml = () => `
          <h2 style="${H2}">What we’ll cover</h2>
          <ul style="margin:0 0 20px;padding-left:20px;color:#555;font-size:15px;line-height:1.7">${COVER.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;

const shell = ({ heading, body }) => `<!DOCTYPE html>
<html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.06)">
        <tr><td style="padding:32px;background:linear-gradient(135deg,#E11F8F,#1226AA);text-align:center">
          <img src="https://rramelbourne.com/assets/Logo_White_Transparent.png" alt="Rajasthan Royals Academy Melbourne" width="96" style="display:inline-block;width:96px;height:auto;margin:0 0 12px" />
          <p style="margin:0;color:rgba(255,255,255,.85);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">HPC Camp 2027 · Info Night</p>
          <h1 style="margin:8px 0 0;color:#fff;font-size:26px;font-weight:900;letter-spacing:-0.5px">${esc(heading)}</h1>
        </td></tr>
        <tr><td style="padding:32px">${body}
          <p style="margin:24px 0 0;color:#555;font-size:14px">Questions? Reply to this email or write to <a href="mailto:info@rramelbourne.com" style="color:#E11F8F;text-decoration:none;font-weight:600">info@rramelbourne.com</a>.</p>
        </td></tr>
        <tr><td style="padding:24px 32px;background:#0a0a14;text-align:center">
          <p style="margin:0 0 6px;color:rgba(255,255,255,.7);font-size:12px">${esc(CAMP_LINE)}</p>
          <p style="margin:0;color:rgba(255,255,255,.5);font-size:11px">© Rajasthan Royals Academy Melbourne · <a href="${TOURS_URL}" style="color:rgba(255,255,255,.7)">rramelbourne.com/tours</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

const textFooter = `\n\nQuestions? Reply to this email or write to info@rramelbourne.com.\n\nRajasthan Royals Academy Melbourne\n${CAMP_LINE}\n${TOURS_URL}`;

const googleCalendarUrl = (s, joinUrl) => {
    const d = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const q = new URLSearchParams({
        action: 'TEMPLATE',
        text: EVENT_NAME,
        dates: `${d(sessionStart(s))}/${d(sessionEnd(s))}`,
        details: `Free 45-minute online info night with ${HOST}.${joinUrl ? `\nJoin on Zoom: ${joinUrl}` : '\nThe Zoom link is in your email from info@rramelbourne.com.'}`,
        location: joinUrl || 'Zoom',
    });
    return `https://calendar.google.com/calendar/render?${q}`;
};

// ---- The emails ------------------------------------------------------------------------------
export function buildConfirmationEmail({ reg, session, joinUrl, now = new Date() }) {
    const s = session;
    const subject = `You're in: ${TITLE}, ${fmtSessionLabel(s, ', ')}`;
    const ics = buildIcs(s, { uid: reg.id, joinUrl, now });
    const zoomHtml = joinUrl
        ? `${button(joinUrl, 'Join on Zoom')}<p style="margin:-8px 0 20px;color:#888;font-size:12px;word-break:break-all">Or paste this link: ${esc(joinUrl)}</p>`
        : `<p style="margin:0 0 20px;padding:14px 16px;border-left:4px solid #E11F8F;background:#fff5fb;color:#0a0a14;font-size:15px;font-weight:600">We’ll email you the Zoom link before the session.</p>`;
    const html = shell({
        heading: 'You’re in.',
        body: `
          <p style="margin:0 0 8px;color:#0a0a14;font-size:16px">Hi ${esc(firstName(reg.parent_name))},</p>
          <p style="${P}">Thanks for registering for our free Info Night about the Rajasthan Royals High Performance Centre Camp in Nagpur, 27 March – 10 April 2027.</p>
          <p style="${P}">Players and parents are both welcome, so share the link with anyone else who'll be part of the decision.</p>
          ${whenBox(s)}
          ${zoomHtml}
          <h2 style="${H2}">Add to calendar</h2>
          <p style="${P}">Open the attached <b>hpc-info-night.ics</b> to add it to your phone or computer calendar (with a reminder an hour before), or <a href="${esc(googleCalendarUrl(s, joinUrl))}" style="color:#E11F8F;font-weight:600">add it to Google Calendar</a>. We’ll also remind you the day before and an hour before.</p>
          ${coverHtml()}
          <p style="${P}"><b>Bring your questions.</b> If there’s something you’d like us to cover, just reply to this email.</p>
          <p style="${P}">The camp page: <a href="${TOURS_URL}" style="color:#E11F8F;font-weight:600">rramelbourne.com/tours</a></p>`,
    });
    const text = [
        `Hi ${firstName(reg.parent_name)},`,
        '',
        'Thanks for registering for our free Info Night about the Rajasthan Royals High Performance Centre Camp in Nagpur, 27 March – 10 April 2027.',
        'Players and parents are both welcome, so share the link with anyone else who\'ll be part of the decision.',
        '',
        `When: ${fmtSessionLong(s)}`,
        `45 minutes, online on Zoom, with ${HOST}.`,
        '',
        joinUrl ? `Join on Zoom: ${joinUrl}` : 'We’ll email you the Zoom link before the session.',
        '',
        'Add to calendar: open the attached hpc-info-night.ics file.',
        '',
        'What we’ll cover:',
        ...COVER.map((c) => `- ${c}`),
        '',
        'Bring your questions. If there’s something you’d like us to cover, just reply to this email.',
        '',
        `The camp page: ${TOURS_URL}`,
    ].join('\n') + textFooter;
    return {
        subject,
        html,
        text,
        attachments: [{ filename: 'hpc-info-night.ics', content: Buffer.from(ics, 'utf8').toString('base64'), content_type: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    };
}

export function buildReminderEmail({ kind, reg, session, joinUrl }) {
    const s = session;
    const time = fmtTime(s.startIso);
    const noLink = 'Your Zoom link is on its way in a separate email. If it hasn’t arrived, reply to this one and we’ll send it straight back.';
    const zoomHtml = joinUrl ? button(joinUrl, 'Join on Zoom') : `<p style="${P}">${noLink}</p>`;
    if (kind === 'reminder_24h') {
        const subject = `Tomorrow night, ${time}: ${TITLE}`;
        const html = shell({
            heading: `Tomorrow night, ${time}`,
            body: `
          <p style="margin:0 0 8px;color:#0a0a14;font-size:16px">Hi ${esc(firstName(reg.parent_name))},</p>
          <p style="${P}">A reminder that our free Info Night for the HPC Camp 2027 is tomorrow night.</p>
          ${whenBox(s)}
          ${zoomHtml}
          <p style="${P}"><b>Bring your questions.</b> Andy will cover the daily program, the coaches, safety and supervision, prices and payment plans, and how to book.</p>`,
        });
        const text = [
            `Hi ${firstName(reg.parent_name)},`, '',
            'A reminder that our free Info Night for the HPC Camp 2027 is tomorrow night.', '',
            `When: ${fmtSessionLong(s)} (45 minutes, on Zoom)`, '',
            joinUrl ? `Join on Zoom: ${joinUrl}` : noLink, '',
            'Bring your questions.',
        ].join('\n') + textFooter;
        return { subject, html, text };
    }
    // reminder_1h: the link and little else.
    const subject = `We start at ${time}: ${TITLE}`;
    const html = shell({
        heading: `We start at ${time}`,
        body: `
          <p style="${P}">Hi ${esc(firstName(reg.parent_name))}, the HPC Camp Info Night starts at ${esc(time)} Melbourne time.</p>
          ${zoomHtml}`,
    });
    const text = `Hi ${firstName(reg.parent_name)}, the HPC Camp Info Night starts at ${time} Melbourne time.\n\n${joinUrl ? `Join on Zoom: ${joinUrl}` : noLink}` + textFooter;
    return { subject, html, text };
}

export const nextSessionUrl = (s) =>
    `${PAGE_URL}?session=${encodeURIComponent(s.id)}&utm_source=infonight&utm_medium=email&utm_campaign=hpc-camp-2027&utm_content=missed`;

// Follow-ups are in Andy's voice (Andy, 29 Dec 2026).
const SIGN_HTML = '<p style="margin:0 0 16px;color:#0a0a14;font-size:15px;line-height:1.5"><b>Andy Crook</b><br>Academy Director</p>';
const SIGN_TEXT = 'Andy Crook\nAcademy Director';

export function buildFollowupEmail({ reg, session, recordingUrl = null, now = new Date() }) {
    const early = isEarlyBird(now);
    // $499 deposit (Andy, 16 Dec 2026): secure the spot and the Early Bird price for $499.
    const earlyLine = 'Secure your spot for as little as $499 and lock in the Early Bird price. Early Bird prices end 11:59pm, 31 December 2026 (Melbourne time). From 1 January 2027 every price goes up $500.';
    if (reg.attended === true) {
        const subject = `Thanks for joining us: ${TITLE}`;
        const html = shell({
            heading: 'Thanks for joining us.',
            body: `
          <p style="margin:0 0 8px;color:#0a0a14;font-size:16px">Hi ${esc(firstName(reg.parent_name))},</p>
          <p style="${P}">Thanks for joining us for the HPC Camp Info Night. When you’re ready, you can book online in a few minutes.</p>
          ${button(BOOKING_URL, 'Book a place')}
          ${early ? `<p style="${P}"><b>${esc(earlyLine)}</b></p>` : ''}
          <h2 style="${H2}">Any more questions?</h2>
          <p style="${P}">Ask me anything you didn’t get to on the night. Just reply to this email and I’ll get back to you.</p>
          ${SIGN_HTML}`,
        });
        const text = [
            `Hi ${firstName(reg.parent_name)},`, '',
            'Thanks for joining us for the HPC Camp Info Night. When you’re ready, you can book online in a few minutes:',
            BOOKING_URL, '',
            ...(early ? [earlyLine, ''] : []),
            `Any more questions? Ask me anything you didn’t get to on the night. Just reply to this email and I’ll get back to you.`, '',
            SIGN_TEXT,
        ].join('\n') + textFooter;
        return { subject, html, text };
    }
    const next = nextOpenSession(session.id, now);
    // Nobody marks attendance yet, so `attended` is usually null. Only say "Sorry I missed you"
    // when someone is marked false; otherwise use wording that is right either way.
    const missed = reg.attended === false;
    const heading = missed ? 'Sorry I missed you.' : 'Thanks from all of us.';
    const opening = missed
        ? `Sorry I missed you at the HPC Camp Info Night on ${fmtSessionLabel(session, ', ')}.`
        : `Thanks for joining us for the HPC Camp Info Night on ${fmtSessionLabel(session, ', ')}. If you couldn’t make it, ${next ? 'you’re welcome at the next one' : 'reply to this email and we’ll help with your questions'}.`;
    const subject = missed ? `Sorry I missed you: ${TITLE}` : `Thank you: ${TITLE}`;
    const html = shell({
        heading,
        body: `
          <p style="margin:0 0 8px;color:#0a0a14;font-size:16px">Hi ${esc(firstName(reg.parent_name))},</p>
          <p style="${P}">${esc(opening)}</p>
          ${recordingUrl ? `<h2 style="${H2}">Watch the recording</h2>${button(recordingUrl, 'Watch the recording')}` : ''}
          ${next ? `<h2 style="${H2}">Join the next one</h2><p style="${P}">The next info night is <b>${esc(fmtSessionLong(next))}</b>.</p>${button(nextSessionUrl(next), `Save my place: ${fmtSessionLabel(next, ', ')}`)}` : ''}
          <h2 style="${H2}">Ready to book?</h2>
          <p style="${P}">You can book online in a few minutes: <a href="${esc(BOOKING_URL)}" style="color:#E11F8F;font-weight:600">rramelbourne.com/tours</a>.${early ? ` ${esc(earlyLine)}` : ''}</p>
          <p style="${P}">Got a question? Just reply to this email and I’ll get back to you.</p>
          ${SIGN_HTML}`,
    });
    const text = [
        `Hi ${firstName(reg.parent_name)},`, '',
        opening, '',
        ...(recordingUrl ? [`Watch the recording: ${recordingUrl}`, ''] : []),
        ...(next ? [`The next info night is ${fmtSessionLong(next)}. Save your place: ${nextSessionUrl(next)}`, ''] : []),
        `Ready to book? ${BOOKING_URL}`,
        ...(early ? [earlyLine] : []), '',
        'Got a question? Just reply to this email and I’ll get back to you.', '',
        SIGN_TEXT,
    ].join('\n') + textFooter;
    return { subject, html, text };
}

// ---- Sending -----------------------------------------------------------------------------------
// `to` may be one address or a list; `replyTo` defaults to info@ (api/hpc-question.js sets it to the asker).
export async function sendEmail({ to, subject, html, text, attachments, replyTo }, { env = process.env, fetchImpl = globalThis.fetch } = {}) {
    if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY not set');
    const r = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: env.RESEND_FROM_EMAIL || FROM_DEFAULT,
            to: Array.isArray(to) ? to : [to],
            reply_to: replyTo || REPLY_TO,
            subject,
            html,
            text,
            ...(attachments?.length ? { attachments } : {}),
        }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text().catch(() => '')).slice(0, 300)}`);
    return r.json().catch(() => ({}));
}

// Builds whichever email `kind` is for one registration row.
export function buildEmailFor(kind, reg, { env = process.env, now = new Date() } = {}) {
    const session = sessionById(reg.session_id);
    if (!session) return null;
    const joinUrl = zoomLinkFor(session.id, env);
    if (!joinUrl && kind !== 'followup') console.warn(`HPC info night ${session.id}: no Zoom link in HPC_INFO_NIGHT_ZOOM_LINKS (${kind} for ${reg.id}).`);
    if (kind === 'confirmation') return buildConfirmationEmail({ reg, session, joinUrl, now });
    if (kind === 'reminder_24h' || kind === 'reminder_1h') return buildReminderEmail({ kind, reg, session, joinUrl });
    if (kind === 'followup') return buildFollowupEmail({ reg, session, recordingUrl: recordingFor(session.id, env), now });
    return null;
}

// ---- Cron ------------------------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One cron pass: every row with an email due gets it once. A row is claimed (its *_sent_at
// stamped) before sending, so overlapping runs can't double-send; a failed send un-stamps it
// and the next run retries.
export async function runInfoNightCron(sb, { now = new Date(), env = process.env, send = sendEmail, pauseMs = 550, maxSends = 300 } = {}) {
    const out = { checked: 0, sent: {}, failed: 0, errors: [] };
    env = await envWithLinks(sb, env);
    const since = new Date(now.getTime() - 4 * 86400000).toISOString();
    const { data: rows, error } = await sb.from(TABLE).select('*').is('cancelled_at', null).gte('session_start', since).order('created_at').limit(5000);
    if (error) throw new Error(error.message);
    let sends = 0;
    for (const reg of rows || []) {
        out.checked += 1;
        const kind = dueEmail(reg, now);
        if (!kind) continue;
        if (sends >= maxSends) break;
        const col = SENT_COLUMN[kind];
        const stamp = now.toISOString();
        const { data: claimed, error: claimErr } = await sb.from(TABLE).update({ [col]: stamp }).eq('id', reg.id).is(col, null).select('id');
        if (claimErr) { out.failed += 1; out.errors.push(`${reg.id} claim: ${claimErr.message}`); continue; }
        if (!claimed?.length) continue; // another run got it
        try {
            const email = buildEmailFor(kind, reg, { env, now });
            if (!email) throw new Error('no email for this row');
            await send({ to: reg.email, ...email }, { env });
            out.sent[kind] = (out.sent[kind] || 0) + 1;
            sends += 1;
            if (pauseMs) await sleep(pauseMs); // Resend allows ~2 requests a second
        } catch (e) {
            out.failed += 1;
            out.errors.push(`${reg.id} ${kind}: ${e.message}`);
            await sb.from(TABLE).update({ [col]: null }).eq('id', reg.id);
        }
    }
    return out;
}

// For the later Zoom integration: mark who came to a session (by email). Rows not listed are
// left as they are (null = unknown, which gets wording that is right either way).
export async function markAttendance(sessionId, emails, { sb = getSupabase(), attended = true } = {}) {
    if (!sessionById(sessionId)) throw new Error(`Unknown info night session: ${sessionId}`);
    const list = [...new Set((emails || []).map((e) => String(e || '').trim().toLowerCase()).filter(Boolean))];
    if (!list.length) return { updated: 0 };
    const { data, error } = await sb.from(TABLE).update({ attended, updated_at: new Date().toISOString() }).eq('session_id', sessionId).in('email', list).select('id');
    if (error) throw new Error(error.message);
    return { updated: data?.length || 0 };
}

export { SESSIONS };
