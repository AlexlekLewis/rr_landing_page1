/* global process */
// ============================================================
// POST /api/hpc-info-night-register: sign-up for a free HPC Camp 2027 info night
// (rramelbourne.com/tours/info-night). Free, so no shirt step and no governance boxes.
//
// 1. validate (same rules as the page, src/lib/hpcInfoNight.js); the night must still be open;
// 2. save to hpc_info_night_registrations: a repeat sign-up for the same night (same email)
//    updates that row and sends the confirmation again;
// 3. email the confirmation with the Zoom link and an .ics (api/_lib/hpcInfoNight.js);
// 4. Meta Conversions API Lead, event_id = registration id (fire-and-forget, never fails this);
// 5. answer { ok: true, id, session }.
// Env: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL, HPC_INFO_NIGHT_ZOOM_LINKS,
//      META_CAPI_ACCESS_TOKEN (optional). The migration must be applied first.
// ============================================================
import { validateRegistration, validateDetails, sessionById, fmtSessionLabel, PAGE_URL } from '../src/lib/hpcInfoNight.js';
import { TABLE, getSupabase, clientIp, buildEmailFor, sendEmail, envWithLinks } from './_lib/hpcInfoNight.js';
import { sendMetaLead } from './_lib/metaCapi.js';

const ATTR = { utm_source: 200, utm_medium: 200, utm_campaign: 200, utm_content: 200, utm_term: 200, fbclid: 255, fbc: 255, fbp: 255 };
const short = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

export function attributionColumns(req, body = {}) {
    const a = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
    const out = {};
    for (const [k, max] of Object.entries(ATTR)) out[k] = short(a[k], max);
    out.page_referrer = short(body.page_referrer, 500);
    out.user_agent = short(req?.headers?.['user-agent'], 500);
    out.client_ip = clientIp(req);
    return out;
}

// Insert, or on a repeat (same email, same night) update the existing row.
export async function saveRegistration(sb, row) {
    const { data, error } = await sb.from(TABLE).insert(row).select('*').single();
    if (!error) return { reg: data, repeat: false };
    if (error.code !== '23505') throw new Error(error.message);
    const { data: upd, error: updErr } = await sb.from(TABLE)
        .update({ ...row, updated_at: new Date().toISOString(), cancelled_at: null, confirmation_sent_at: null })
        .eq('session_id', row.session_id)
        .eq('email', row.email)
        .select('*')
        .single();
    if (updErr) throw new Error(updErr.message);
    return { reg: upd, repeat: true };
}

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot: a hidden field people never see. Bots fill it.
    if (typeof body.website === 'string' && body.website.trim()) return res.status(400).json({ error: 'Please try again.' });
    if (JSON.stringify(body).length > 10000) return res.status(413).json({ error: 'That’s too much text. Please shorten your question.' });

    // Thank-you screen extras: { action: 'details', id, player_name, suburb, cricket_level, question }.
    // Only fills the optional columns of the row whose id the sign-up just returned.
    if (body.action === 'details') {
        const d = validateDetails(body);
        if (!d.ok) return res.status(400).json({ error: 'Nothing to save.' });
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'Not set up yet.' });
        const { data, error } = await getSupabase().from(TABLE)
            .update({ ...d.set, updated_at: new Date().toISOString() }).eq('id', d.id).select('id');
        if (error) { console.error('hpc info night details failed:', error.message); return res.status(500).json({ error: 'We couldn’t save that. Please try again.' }); }
        if (!data?.length) return res.status(404).json({ error: 'We couldn’t find your sign-up.' });
        return res.status(200).json({ ok: true });
    }

    const now = new Date();
    const { errors, clean } = validateRegistration(body, { now });
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'Registrations are not set up yet. Please email info@rramelbourne.com.' });

    const session = sessionById(clean.session_id);
    const sb = getSupabase();
    let reg;
    try {
        ({ reg } = await saveRegistration(sb, { ...clean, session_start: session.startIso, ...attributionColumns(req, body) }));
    } catch (e) {
        console.error('hpc info night save failed:', e.message);
        return res.status(500).json({ error: 'We couldn’t save your place. Please try again, or email info@rramelbourne.com.' });
    }

    // Started now, awaited at the end, so it runs alongside the email and can't hold it up.
    const lead = sendMetaLead({
        eventId: reg.id,
        person: { email: reg.email, phone: reg.mobile, name: reg.parent_name, fbc: reg.fbc, fbp: reg.fbp, ip: reg.client_ip, userAgent: reg.user_agent },
        sourceUrl: PAGE_URL,
        contentName: 'HPC Camp 2027 info night',
    }).catch(() => null);

    // Confirmation. If it fails, the place is still saved and the cron retries in ~15 minutes.
    try {
        const email = buildEmailFor('confirmation', reg, { now, env: await envWithLinks(sb) });
        await sendEmail({ to: reg.email, ...email });
        await sb.from(TABLE).update({ confirmation_sent_at: new Date().toISOString() }).eq('id', reg.id);
    } catch (e) {
        console.error(`hpc info night confirmation ${reg.id} failed:`, e.message);
    }

    try { await lead; } catch { /* never fails the request */ }

    return res.status(200).json({
        ok: true,
        id: reg.id,
        session: { id: session.id, startIso: session.startIso, durationMin: session.durationMin, label: fmtSessionLabel(session) },
    });
}
