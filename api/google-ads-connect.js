// /api/google-ads-connect: setup form, Google OAuth callback, and the agent's relay to the Google Ads API.
// See api/_lib/googleAdsConnect.js for the why.
import {
    TABLE, REDIRECT_URI, ADS_HOST, LOGIN_CUSTOMER_ID, CUSTOMER_ID,
    getSupabase, sha256, safeEq, randomToken, validPath, buildAuthUrl, cleanSetup,
    setupForm, successPage, errorPage,
} from './_lib/googleAdsConnect.js';

let tokenCache = { token: null, exp: 0 };

const sendHtml = (res, status, html) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(status).send(html);
};

const loadRow = async (sb) => {
    const { data, error } = await sb.from(TABLE).select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
};

const setupOpen = (row, now) =>
    row && row.setup_code_hash && !row.setup_used_at && row.setup_expires_at && new Date(row.setup_expires_at) > now;

export async function handleSetupPost(req, res, { sb = getSupabase(), now = new Date() } = {}) {
    const row = await loadRow(sb);
    if (!setupOpen(row, now)) return sendHtml(res, 403, setupForm('This setup link has expired. Ask Claude for a new setup code.'));
    const { out, errors } = cleanSetup(req.body || {});
    if (errors.length) return sendHtml(res, 400, setupForm(`Please check ${errors.join(', ')}.`));
    if (!safeEq(sha256(out.setup_code), row.setup_code_hash)) return sendHtml(res, 403, setupForm('That setup code is not right. Check it against the chat and try again.'));
    const state = randomToken(24);
    const { error } = await sb.from(TABLE).update({
        client_id: out.client_id, client_secret: out.client_secret, developer_token: out.developer_token,
        oauth_state_hash: sha256(state), updated_at: now.toISOString(),
    }).eq('id', 1);
    if (error) return sendHtml(res, 500, errorPage(`Could not save: ${error.message}`));
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', buildAuthUrl(out.client_id, state));
    return res.status(302).end();
}

export async function handleCallback(req, res, { sb = getSupabase(), now = new Date(), fetchImpl = fetch } = {}) {
    const { code, state, error: gErr } = req.query || {};
    if (gErr) return sendHtml(res, 400, errorPage(`Google said: ${gErr}. If you clicked Cancel, start again from the setup page.`));
    const row = await loadRow(sb);
    if (!setupOpen(row, now) || !row.oauth_state_hash || !safeEq(sha256(state), row.oauth_state_hash)) {
        return sendHtml(res, 403, errorPage('This sign-in link has expired or was already used. Ask Claude for a new setup code.'));
    }
    const r = await fetchImpl('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            code: String(code || ''), client_id: row.client_id, client_secret: row.client_secret,
            redirect_uri: REDIRECT_URI, grant_type: 'authorization_code',
        }).toString(),
    });
    const tok = await r.json().catch(() => ({}));
    if (!r.ok || !tok.refresh_token) {
        return sendHtml(res, 400, errorPage(`Google did not give a permanent sign-in (${tok.error_description || tok.error || r.status}).`));
    }
    const agentKey = randomToken(32);
    const { error } = await sb.from(TABLE).update({
        refresh_token: tok.refresh_token, agent_key_hash: sha256(agentKey), oauth_state_hash: null,
        setup_used_at: now.toISOString(), connected_at: now.toISOString(), updated_at: now.toISOString(),
    }).eq('id', 1);
    if (error) return sendHtml(res, 500, errorPage(`Could not save: ${error.message}`));
    tokenCache = { token: null, exp: 0 };
    return sendHtml(res, 200, successPage(agentKey));
}

async function accessToken(row, fetchImpl, now) {
    if (tokenCache.token && tokenCache.exp > now.getTime() + 60_000) return tokenCache.token;
    const r = await fetchImpl('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: row.client_id, client_secret: row.client_secret,
            refresh_token: row.refresh_token, grant_type: 'refresh_token',
        }).toString(),
    });
    const tok = await r.json().catch(() => ({}));
    if (!r.ok || !tok.access_token) throw new Error(`token refresh failed: ${tok.error_description || tok.error || r.status}`);
    tokenCache = { token: tok.access_token, exp: now.getTime() + (Number(tok.expires_in) || 3600) * 1000 };
    return tokenCache.token;
}

export async function handleRelay(req, res, { sb = getSupabase(), now = new Date(), fetchImpl = fetch } = {}) {
    res.setHeader('Cache-Control', 'no-store');
    const key = req.headers?.['x-agent-key'];
    const row = await loadRow(sb);
    if (!row?.agent_key_hash || !row.refresh_token || !safeEq(sha256(key), row.agent_key_hash)) {
        return res.status(401).json({ error: 'unauthorised' });
    }
    const { path, method = 'POST', body } = req.body || {};
    if (!validPath(path)) return res.status(400).json({ error: 'path not allowed' });
    if (!['GET', 'POST'].includes(method)) return res.status(400).json({ error: 'method not allowed' });
    let token;
    try { token = await accessToken(row, fetchImpl, now); } catch (e) { return res.status(502).json({ error: e.message }); }
    const r = await fetchImpl(ADS_HOST + path, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            'developer-token': row.developer_token,
            'login-customer-id': LOGIN_CUSTOMER_ID,
            'Content-Type': 'application/json',
        },
        body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    });
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 5000) }; }
    return res.status(r.status).json(data);
}

export default async function handler(req, res) {
    try {
        if (req.method === 'POST' && req.headers?.['x-agent-key']) return await handleRelay(req, res);
        if (req.method === 'POST') return await handleSetupPost(req, res);
        if (req.method === 'GET' && (req.query?.code || req.query?.error)) return await handleCallback(req, res);
        if (req.method === 'GET') return sendHtml(res, 200, setupForm());
        res.setHeader('Allow', 'GET, POST');
        return res.status(405).json({ error: 'method not allowed' });
    } catch (e) {
        console.error('google-ads-connect', e);
        return sendHtml(res, 500, errorPage('Unexpected error. Send Claude a photo of this page.'));
    }
}

export const _internal = { CUSTOMER_ID, resetCache: () => { tokenCache = { token: null, exp: 0 }; } };
