/* global process */
// One way to send a text from the site (Andy, 11 Dec 2026: "Can't you use our Sinch account?").
// Sinch first (the Academy's account), Twilio as a fallback (api/_lib/privateCoachingSend.js).
//
// Sinch env (Vercel, Production), from the Sinch dashboard → SMS → APIs:
//   SINCH_SERVICE_PLAN_ID   the Service plan ID
//   SINCH_API_TOKEN         the API token for that plan
//   SINCH_FROM              the Sinch number or sender name, e.g. +61400000000 or RoyalsMelb
//   SINCH_REGION            optional: au (default), us, eu, ca, br (the region the account is in)
import { sendSms as sendTwilio, twilioReady } from './privateCoachingSend.js';
import { auMobileDigits } from './privateCoachingAlert.js';

export const sinchReady = (env = process.env) => !!(env.SINCH_SERVICE_PLAN_ID && env.SINCH_API_TOKEN && env.SINCH_FROM);
export const smsReady = (env = process.env) => sinchReady(env) || twilioReady();

export async function sendSinch(toMobile, body, { env = process.env, fetchImpl = globalThis.fetch } = {}) {
    const region = (env.SINCH_REGION || 'au').toLowerCase();
    const from = String(env.SINCH_FROM).replace(/^\+/, '');
    const r = await fetchImpl(`https://${region}.sms.api.sinch.com/xms/v1/${env.SINCH_SERVICE_PLAN_ID}/batches`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.SINCH_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [auMobileDigits(toMobile)], body }),
    });
    if (!r.ok) throw new Error(`Sinch ${r.status}: ${(await r.text().catch(() => '')).slice(0, 200)}`);
    return r.json().catch(() => ({}));
}

export async function sendText(toMobile, body, opts = {}) {
    const env = opts.env || process.env;
    if (sinchReady(env)) return sendSinch(toMobile, body, opts);
    if (twilioReady()) return sendTwilio(toMobile, body);
    throw new Error('no text service set up');
}
