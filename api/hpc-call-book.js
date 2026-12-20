/* global process */
// ============================================================
// /api/hpc-call-book: "Book a 15-minute call with Andy" (rramelbourne.com/tours/call, and
// /elite-royals/call with program: 'elite'; one diary for both, Andy 16 Dec 2026).
//   GET  → { days: [{ day, label, labelLong, slots: [{ iso, time }] }] }
//          Only the times a customer can pick. Nothing about who booked or why a time is gone.
//   POST → { slot_start, name, email, mobile, player_name?, player_age_band?, question?, consent_call }
//          1. validate (src/lib/hpcCallBooking.js) and check the time is still free;
//          2. save to hpc_call_bookings (the database also enforces 3 a day, never back to back);
//          3. email the customer (time + .ics) and Andy (all their details), and text Andy;
//          4. Meta Conversions API Lead (fire-and-forget);
//          5. answer { ok: true, id, slot_start }.
// Andy's Outlook diary entry is added from the row (calendar_added_at) by the Academy's
// Microsoft 365 connection; the email to Andy is the immediate copy.
// Env: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, META_CAPI_ACCESS_TOKEN (optional).
// ============================================================
import { validateCallBooking, availableDays, isAvailable, programOf } from '../src/lib/hpcCallBooking.js';
import { getSupabase, sendEmail } from './_lib/hpcInfoNight.js';
import { buildCallCustomerEmail, buildCallAndyEmail, ANDY_EMAIL, andyMobile, smsAndyBooked } from './_lib/hpcCallBooking.js';
import { sendText, smsReady } from './_lib/sms.js';
import { attributionColumns } from './hpc-info-night-register.js';
import { sendMetaLead } from './_lib/metaCapi.js';

export const TABLE = 'hpc_call_bookings';

export async function loadTaken(sb) {
    const { data, error } = await sb.from(TABLE).select('slot_start, status').neq('status', 'cancelled');
    if (error) throw new Error(error.message);
    return {
        taken: (data || []).map((r) => r.slot_start),
        booked: (data || []).filter((r) => r.status === 'booked').map((r) => r.slot_start),
    };
}

export default async function handler(req, res) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'Call bookings are not set up yet. Please text us or email info@rramelbourne.com.' });
    const sb = getSupabase();

    if (req.method === 'GET') {
        try {
            // Every released day from today on (Andy, 19 Dec: book from 4 Jan too). The day buttons wrap, 5 to a row.
            const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Australia/Melbourne' });
            const days = availableDays({ ...(await loadTaken(sb)), now: new Date() }).filter((d) => d.day >= today);
            res.setHeader('Cache-Control', 'no-store');
            return res.status(200).json({ days });
        } catch (e) {
            console.error('hpc call slots failed:', e.message);
            return res.status(500).json({ error: 'We couldn’t load the times. Please refresh.' });
        }
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.website === 'string' && body.website.trim()) return res.status(400).json({ error: 'Please try again.' });
    if (JSON.stringify(body).length > 10000) return res.status(413).json({ error: 'That’s too much text. Please shorten your question.' });

    const { errors, clean } = validateCallBooking(body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });

    let row;
    try {
        const now = new Date();
        if (!isAvailable(clean.slot_start, { ...(await loadTaken(sb)), now })) {
            return res.status(409).json({ error: 'Sorry, that time has just gone. Please pick another.', code: 'slot_taken' });
        }
        const a = attributionColumns(req, body);
        const { data, error } = await sb.from(TABLE).insert({ ...clean, status: 'booked', ...a }).select('*').single();
        if (error) {
            if (error.code === '23505' || /hpc_call_(slot_taken|day_full)/.test(error.message)) {
                return res.status(409).json({ error: 'Sorry, that time has just gone. Please pick another.', code: 'slot_taken' });
            }
            throw new Error(error.message);
        }
        row = data;
    } catch (e) {
        console.error('hpc call booking failed:', e.message);
        return res.status(500).json({ error: 'We couldn’t book that. Please try again, or text us.' });
    }

    const lead = sendMetaLead({
        eventId: `call-${row.id}`,
        person: { email: row.email, phone: row.mobile, name: row.name, fbc: row.fbc, fbp: row.fbp, ip: row.client_ip, userAgent: row.user_agent },
        sourceUrl: `https://rramelbourne.com${programOf(row.program).route}`,
        contentName: `${programOf(row.program).name} call with Andy`,
    }).catch(() => null);

    const stamp = {};
    try {
        await sendEmail({ to: row.email, ...buildCallCustomerEmail(row) });
        stamp.confirmation_sent_at = new Date().toISOString();
    } catch (e) { console.error(`hpc call ${row.id} customer email failed:`, e.message); }
    try {
        await sendEmail({ to: ANDY_EMAIL, replyTo: row.email, ...buildCallAndyEmail(row) });
        stamp.andy_notified_at = new Date().toISOString();
    } catch (e) { console.error(`hpc call ${row.id} Andy email failed:`, e.message); }
    // Text Andy straight away (Andy, 11 Dec 2026: "text my mobile").
    try {
        const to = await andyMobile(sb);
        if (!smsReady()) stamp.andy_sms_error = 'sms-not-set-up';
        else if (!to) stamp.andy_sms_error = 'no-number';
        else { await sendText(to, smsAndyBooked(row)); stamp.andy_sms_at = new Date().toISOString(); }
    } catch (e) { stamp.andy_sms_error = String(e.message).slice(0, 200); console.error(`hpc call ${row.id} Andy text failed:`, e.message); }
    if (Object.keys(stamp).length) await sb.from(TABLE).update(stamp).eq('id', row.id);

    try { await lead; } catch { /* never fails the request */ }
    return res.status(200).json({ ok: true, id: row.id, slot_start: row.slot_start });
}
