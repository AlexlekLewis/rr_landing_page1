/* global process */
// ============================================================
// POST /api/hpc-question: "Ask us anything" on rramelbourne.com/tours#questions.
// Free, so no shirt step and no governance boxes (CLAUDE.md scope).
//
// 1. honeypot + size cap, then validate (same rules as the page, src/lib/hpcQuestion.js);
// 2. save to hpc_camp_questions (migration 20261202130000, apply first);
// 3. email the question to Andy and Alex, reply-to the asker (api/_lib/hpcQuestion.js);
// 4. email the asker a short acknowledgement with the Info Night and booking links;
// 5. Meta Conversions API Lead, event_id = row id (fire-and-forget, never fails this);
// 6. answer { ok: true, id }. The page fires the browser Pixel Lead with the same id.
//
// The row id is made here, so the question still reaches Andy and Alex (and the Pixel and
// CAPI ids still match) if the database write fails. It only fails when the question could
// be neither saved nor emailed.
// Env: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL (optional),
//      META_CAPI_ACCESS_TOKEN (optional), META_TEST_EVENT_CODE (optional).
// ============================================================
import crypto from 'node:crypto';
import { validateQuestion, TEAM_EMAILS, PAGE_URL } from '../src/lib/hpcQuestion.js';
import { getSupabase, sendEmail } from './_lib/hpcInfoNight.js';
import { TABLE, buildTeamEmail, buildAckEmail } from './_lib/hpcQuestion.js';
import { attributionColumns } from './hpc-info-night-register.js';
import { sendMetaLead } from './_lib/metaCapi.js';

export const MAX_BODY = 10000;

export async function handleQuestion(req, res, { env = process.env, sb: sbIn, send = sendEmail, lead = sendMetaLead, now = new Date() } = {}) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot: a hidden field people never see. Bots fill it.
    if (typeof body.website === 'string' && body.website.trim()) return res.status(400).json({ error: 'Please try again.' });
    if (JSON.stringify(body).length > MAX_BODY) return res.status(413).json({ error: 'That’s too much text. Please shorten your question.' });

    const { errors, clean } = validateQuestion(body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });

    const canSave = Boolean(env.SUPABASE_SERVICE_ROLE_KEY);
    const canEmail = Boolean(env.RESEND_API_KEY);
    if (!canSave && !canEmail) return res.status(503).json({ error: 'Questions are not set up yet. Please email info@rramelbourne.com.' });

    const row = {
        id: crypto.randomUUID(),
        name: clean.name,
        email: clean.email,
        mobile: clean.mobile,
        asker_role: clean.role,
        question: clean.question,
        ...attributionColumns(req, body),
    };

    const sb = canSave ? (sbIn || getSupabase()) : null;
    let saved = false;
    if (sb) {
        try {
            const { error } = await sb.from(TABLE).insert(row);
            if (error) throw new Error(error.message);
            saved = true;
        } catch (e) {
            console.error('hpc question save failed:', e.message);
        }
    }

    // Started now, awaited at the end, so it runs alongside the emails and can't hold them up.
    const capi = Promise.resolve()
        .then(() => lead({
            eventId: row.id,
            person: { email: row.email, phone: row.mobile, name: row.name, fbc: row.fbc, fbp: row.fbp, ip: row.client_ip, userAgent: row.user_agent },
            sourceUrl: PAGE_URL,
            contentName: 'HPC Camp question',
        }, { env }))
        .catch(() => null);

    const stamps = {};
    let teamSent = false;
    if (canEmail) {
        try {
            await send({ to: TEAM_EMAILS, replyTo: row.email, ...buildTeamEmail(row) }, { env });
            teamSent = true;
            stamps.team_notified_at = new Date().toISOString();
        } catch (e) {
            console.error(`hpc question ${row.id} team email failed:`, e.message);
        }
    }

    if (!saved && !teamSent) {
        try { await capi; } catch { /* never fails the request */ }
        return res.status(500).json({ error: 'We couldn’t send your question. Please try again, or email info@rramelbourne.com.' });
    }

    if (canEmail) {
        try {
            await send({ to: row.email, ...buildAckEmail(row, { now }) }, { env });
            stamps.ack_sent_at = new Date().toISOString();
        } catch (e) {
            console.error(`hpc question ${row.id} acknowledgement failed:`, e.message);
        }
    }

    if (saved && Object.keys(stamps).length) {
        try { await sb.from(TABLE).update(stamps).eq('id', row.id); } catch { /* the row is saved; stamps are a nicety */ }
    }

    try { await capi; } catch { /* never fails the request */ }
    return res.status(200).json({ ok: true, id: row.id });
}

export default function handler(req, res) {
    return handleQuestion(req, res);
}
