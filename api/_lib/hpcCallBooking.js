/* global Buffer, process */
// Emails for "Book a 15-minute call with Andy" (api/hpc-call-book.js).
// The customer gets the time and an .ics. Andy gets every detail they gave, for his diary.
import { buildCallIcs, fmtCallLong, fmtCallShort, CALL_MIN, CALLER, programOf } from '../../src/lib/hpcCallBooking.js';
import { earlyBirdLive } from '../../src/lib/eliteProgram2027.js';
import { SMS_DISPLAY, INFO_EMAIL } from '../../src/lib/academyContact.js';

export const ANDY_EMAIL = 'andy.crook@whitewallsport.com';
const TOURS_URL = 'https://rramelbourne.com/tours';
const INFO_NIGHT_URL = 'https://rramelbourne.com/tours/info-night';
const CAMP_LINE = 'Rajasthan Royals High Performance Centre Camp · Nagpur · 27 March – 10 April 2027';
// Elite Program 2027 calls (Andy, 16 Dec 2026) share the diary; only the words differ.
const SITE = 'https://rramelbourne.com';
const ELITE_LINE = 'Elite Program 2027 · 12 weeks from Tuesday 13 April 2027 · Ravenhall · Mickleham · Hallam';
const isElite = (row) => row?.program === 'elite';
const footLine = (row) => (isElite(row) ? ELITE_LINE : CAMP_LINE);
const kickerOf = (row, what) => `${programOf(row?.program).name} · ${what}`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'there';
const fmtMobile = (m) => String(m || '').replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
const P = 'margin:0 0 16px;color:#555;font-size:15px;line-height:1.6';

const button = (href, label) => `
          <table cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td style="border-radius:999px;background:#E11F8F">
            <a href="${esc(href)}" style="display:inline-block;padding:16px 32px;color:#fff;font-size:16px;font-weight:800;text-decoration:none;letter-spacing:.5px">${esc(label)}</a>
          </td></tr></table>`;

const shell = ({ kicker, heading, body, row }) => `<!DOCTYPE html>
<html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 16px">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.06)">
        <tr><td style="padding:32px;background:linear-gradient(135deg,#E11F8F,#1226AA);text-align:center">
          <img src="https://rramelbourne.com/assets/Logo_White_Transparent.png" alt="Rajasthan Royals Academy Melbourne" width="96" style="display:inline-block;width:96px;height:auto;margin:0 0 12px" />
          <p style="margin:0;color:rgba(255,255,255,.85);font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${esc(kicker)}</p>
          <h1 style="margin:8px 0 0;color:#fff;font-size:26px;font-weight:900;letter-spacing:-0.5px">${esc(heading)}</h1>
        </td></tr>
        <tr><td style="padding:32px">${body}</td></tr>
        <tr><td style="padding:24px 32px;background:#0a0a14;text-align:center">
          <p style="margin:0 0 6px;color:rgba(255,255,255,.7);font-size:12px">${esc(footLine(row))}</p>
          <p style="margin:0;color:rgba(255,255,255,.5);font-size:11px">© Rajasthan Royals Academy Melbourne · <a href="${SITE}${programOf(row?.program).page}" style="color:rgba(255,255,255,.7)">rramelbourne.com${programOf(row?.program).page}</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

export function buildCallCustomerEmail(row, { now = new Date() } = {}) {
    const when = fmtCallLong(row.slot_start);
    const subject = `Booked: your call with Andy, ${fmtCallShort(row.slot_start).replace(' · ', ', ')}`;
    const ics = buildCallIcs({ uid: row.id, slot_start: row.slot_start, mobile: fmtMobile(row.mobile), now, program: row.program });
    const elite = isElite(row);
    const secureUrl = `${SITE}${programOf(row.program).secure}`;
    const html = shell({
        row,
        kicker: kickerOf(row, '15-minute call'),
        heading: 'Your call is booked',
        body: `
          <p style="${P}">Hi ${esc(firstName(row.name))},</p>
          <p style="${P}">Thanks for booking a call. ${esc(CALLER.name)}, ${esc(CALLER.role)}, will ring you then.</p>
          <div style="background:#f7f7fa;border-radius:12px;padding:16px 18px;margin:0 0 20px">
            <p style="margin:0;color:#0a0a14;font-size:17px;font-weight:800">${esc(when)}</p>
            <p style="margin:6px 0 0;color:#555;font-size:14px">${CALL_MIN} minutes · Andy calls you on ${esc(fmtMobile(row.mobile))}</p>
          </div>
          ${elite ? `<p style="${P}">The calendar file attached adds it to your phone. Bring any questions about the Elite Program: the coaching, the venues and session times, the playing standard, prices and payment plans.</p>
          <p style="${P}">Ready before then? Secure your spot for $499 and pay the rest monthly up to June. It’s the same price as paying in full.${earlyBirdLive() ? ' The early bird offer ends at midnight on 31 December.' : ''}</p>
          ${button(secureUrl, 'Secure your spot for $499')}` : `<p style="${P}">The calendar file attached adds it to your phone. Bring any questions about the camp: the program, the coaches, safety and supervision, prices and payment plans.</p>
          <p style="${P}">Ready before then? You can secure your place now, or come to a free online info night.</p>
          ${button(`${TOURS_URL}#register`, 'Secure your place')}
          <p style="margin:0 0 16px;font-size:14px"><a href="${INFO_NIGHT_URL}" style="color:#E11F8F;font-weight:700;text-decoration:none">Join a free info night →</a></p>`}
          <p style="margin:24px 0 0;color:#555;font-size:14px">Need to change the time? Text us on ${esc(SMS_DISPLAY)} or reply to this email (${esc(INFO_EMAIL)}).</p>`,
    });
    const text = [
        `Hi ${firstName(row.name)},`,
        '',
        `Thanks for booking a call. ${CALLER.name}, ${CALLER.role}, will ring you then.`,
        '',
        when,
        `${CALL_MIN} minutes. Andy calls you on ${fmtMobile(row.mobile)}.`,
        '',
        ...(elite ? [`Secure your spot for $499: ${secureUrl}`] : [`Secure your place: ${TOURS_URL}#register`, `Free info night: ${INFO_NIGHT_URL}`]),
        '',
        `Need to change the time? Text us on ${SMS_DISPLAY} or reply to this email (${INFO_EMAIL}).`,
        '',
        'Rajasthan Royals Academy Melbourne',
        footLine(row),
    ].join('\n');
    return {
        subject, html, text,
        attachments: [{ filename: 'call-with-andy.ics', content: Buffer.from(ics, 'utf8').toString('base64') }],
    };
}

const AGE_LABEL = { '10-11': '10–11', '12-14': '12–14', '15-17': '15–17', '18-24': '18–24', '18-25': '18–25' };
export const callDetailLines = (row) => [
    ['About', programOf(row.program).name],
    ['Name', row.name],
    ['Mobile', fmtMobile(row.mobile)],
    ['Email', row.email],
    ['Player', row.player_name],
    ['Player’s age', AGE_LABEL[row.player_age_band]],
    ['Their question', row.question],
    ['Came from', [row.utm_source, row.utm_medium, row.utm_content].filter(Boolean).join(' / ') || null],
].filter(([, v]) => v);

export function buildCallAndyEmail(row) {
    const when = fmtCallLong(row.slot_start);
    const lines = callDetailLines(row);
    const subject = `${isElite(row) ? 'Elite call' : 'Call'} booked: ${row.name}, ${fmtCallShort(row.slot_start).replace(' · ', ', ')}`;
    const html = shell({
        row,
        kicker: kickerOf(row, 'call booking'),
        heading: `Call ${firstName(row.name)}`,
        body: `
          <div style="background:#f7f7fa;border-radius:12px;padding:16px 18px;margin:0 0 20px">
            <p style="margin:0;color:#0a0a14;font-size:17px;font-weight:800">${esc(when)}</p>
            <p style="margin:6px 0 0;color:#555;font-size:14px">${CALL_MIN} minutes · you call them</p>
          </div>
          <table cellpadding="0" cellspacing="0" style="width:100%;font-size:15px;color:#333">
            ${lines.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#888;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${k === 'Mobile' ? `<a href="tel:${esc(row.mobile)}" style="color:#E11F8F;text-decoration:none">${esc(v)}</a>` : esc(v)}</td></tr>`).join('')}
          </table>
          <p style="margin:20px 0 0;color:#888;font-size:13px">They ticked: happy for Andy to call. Reply to this email to write to them.</p>`,
    });
    const text = [`Call booked: ${when}`, '', ...lines.map(([k, v]) => `${k}: ${v}`)].join('\n');
    return { subject, html, text };
}

// ---- Text alerts and the 10-minute reminders (Andy, 11 Dec 2026) -----------------------------
// "Text my mobile" when someone requests a call, and "reminders for me and the person also
// 10 mins before the call is due". Texts go through Sinch, or Twilio (api/_lib/sms.js);
// emails always go too, so nobody misses it if texts aren't set up.
// Andy's mobile is never in this public repo: env HPC_CALL_ALERT_MOBILE, or the row
// key='andy' in academy_alert_contacts (service role only).
export const REMINDER_MIN = 10;

export async function andyMobile(sb, env = process.env) {
    if (env.HPC_CALL_ALERT_MOBILE) return env.HPC_CALL_ALERT_MOBILE;
    try {
        const { data } = await sb.from('academy_alert_contacts').select('mobile').eq('key', 'andy').maybeSingle();
        return data?.mobile || null;
    } catch { return null; }
}

const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const timeOnly = (iso) => fmtCallShort(iso).split(' · ')[1];

export const smsAndyBooked = (row) => cut(`New ${isElite(row) ? 'Elite' : 'HPC'} call request: ${row.name}, ${fmtCallShort(row.slot_start).replace(' · ', ' ')}. Mobile ${fmtMobile(row.mobile)}.${row.question ? ` Q: ${row.question}` : ''}`, 300);
export const smsAndyReminder = (row) => cut(`${isElite(row) ? 'Elite call' : 'Call'} in ${REMINDER_MIN} min (${timeOnly(row.slot_start)}): ${row.name} ${fmtMobile(row.mobile)}${row.player_age_band ? `, player ${AGE_LABEL[row.player_age_band]}` : ''}.${row.question ? ` Q: ${row.question}` : ''}`, 300);
export const smsCustomerReminder = (row) => `Hi ${firstName(row.name)}, Andy Crook from Rajasthan Royals Academy will call you at ${timeOnly(row.slot_start)} (in ${REMINDER_MIN} minutes) about the ${programOf(row.program).name}. Can't talk now? Text us on ${SMS_DISPLAY}.`;

export function buildCallReminderEmail(row) {
    const subject = `In ${REMINDER_MIN} minutes: Andy calls you at ${timeOnly(row.slot_start)}`;
    const html = shell({
        row,
        kicker: kickerOf(row, '15-minute call'),
        heading: `Andy calls you at ${timeOnly(row.slot_start)}`,
        body: `
          <p style="${P}">Hi ${esc(firstName(row.name))},</p>
          <p style="${P}">A quick reminder: ${esc(CALLER.name)} will ring you on ${esc(fmtMobile(row.mobile))} in ${REMINDER_MIN} minutes.</p>
          <p style="margin:24px 0 0;color:#555;font-size:14px">Can't talk now? Text us on ${esc(SMS_DISPLAY)} and we'll find another time.</p>`,
    });
    const text = `Hi ${firstName(row.name)},\n\nA quick reminder: ${CALLER.name} will ring you on ${fmtMobile(row.mobile)} in ${REMINDER_MIN} minutes.\n\nCan't talk now? Text us on ${SMS_DISPLAY}.`;
    return { subject, html, text };
}
export function buildAndyReminderEmail(row) {
    const e = buildCallAndyEmail(row);
    return { ...e, subject: `Call in ${REMINDER_MIN} min: ${row.name} ${fmtMobile(row.mobile)}` };
}

// Due when the call starts in 3 to 12 minutes (the cron runs every 5 minutes) and no reminder went yet.
export const reminderDue = (row, now = new Date()) => {
    if (!row || row.status !== 'booked' || row.reminder_sent_at) return false;
    const mins = (new Date(row.slot_start).getTime() - new Date(now).getTime()) / 60000;
    return mins >= 3 && mins <= 12;
};

// One cron pass. Claims each row first (reminder_sent_at), so a reminder never goes twice.
export async function runCallReminders(sb, { now = new Date(), env = process.env, sms, email } = {}) {
    const from = new Date(new Date(now).getTime() + 3 * 60000).toISOString();
    const to = new Date(new Date(now).getTime() + 12 * 60000).toISOString();
    const { data, error } = await sb.from('hpc_call_bookings').select('*')
        .eq('status', 'booked').is('reminder_sent_at', null).gte('slot_start', from).lte('slot_start', to);
    if (error) throw new Error(error.message);
    const andy = await andyMobile(sb, env);
    const out = { due: 0, sent: [] };
    for (const row of (data || []).filter((r) => reminderDue(r, now))) {
        out.due += 1;
        const { data: claimed } = await sb.from('hpc_call_bookings').update({ reminder_sent_at: new Date().toISOString() })
            .eq('id', row.id).is('reminder_sent_at', null).select('id');
        if (!claimed?.length) continue;
        const log = [];
        const attempt = async (label, fn) => { try { await fn(); log.push(`${label}:ok`); } catch (e) { log.push(`${label}:${String(e.message).slice(0, 80)}`); } };
        if (sms) {
            await attempt('sms-customer', () => sms(row.mobile, smsCustomerReminder(row)));
            if (andy) await attempt('sms-andy', () => sms(andy, smsAndyReminder(row)));
            else log.push('sms-andy:no-number');
        } else log.push('sms:not-set-up');
        await attempt('email-customer', () => email({ to: row.email, ...buildCallReminderEmail(row) }));
        await attempt('email-andy', () => email({ to: ANDY_EMAIL, replyTo: row.email, ...buildAndyReminderEmail(row) }));
        await sb.from('hpc_call_bookings').update({ reminder_log: log.join(' ') }).eq('id', row.id);
        out.sent.push({ id: row.id, log });
    }
    return out;
}
