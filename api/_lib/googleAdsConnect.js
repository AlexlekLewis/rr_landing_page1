/* global process, Buffer */
// ============================================================
// Google Ads connection for the in-house ads agent (Andy, 8 Dec 2026: "much easier if it was all direct").
//
// One serverless function, /api/google-ads-connect, does three jobs:
//   1. SETUP   (GET, no ?code)      a one-page form. Andy pastes the OAuth client ID + secret and the
//                                    developer token, plus a one-time setup code. Nothing is shown back.
//   2. CALLBACK(GET ?code&state)    Google sends Andy back after "Allow"; we swap the code for a
//                                    refresh token, store it, and show a one-time agent key.
//   3. RELAY   (POST, x-agent-key)  the agent's only way in. It sends {path, method, body}; we add the
//                                    short-lived access token + developer token server-side and forward
//                                    to googleads.googleapis.com. No Google secret ever leaves the server.
//
// Secrets live in public.google_ads_connection (RLS on, no policies: service role only).
// Only hashes of the setup code and agent key are stored.
// ============================================================
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export const TABLE = 'google_ads_connection';
export const REDIRECT_URI = 'https://rramelbourne.com/api/google-ads-connect';
export const SCOPE = 'https://www.googleapis.com/auth/adwords';
export const LOGIN_CUSTOMER_ID = '8407588039'; // RRA Melbourne Manager (MCC)
export const CUSTOMER_ID = '4394473921';       // Rajasthan Royals Academy ad account
export const ADS_HOST = 'https://googleads.googleapis.com/';

export const getSupabase = () =>
    createClient(
        process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co',
        process.env.SUPABASE_SERVICE_ROLE_KEY,
    );

export const sha256 = (s) => crypto.createHash('sha256').update(String(s ?? ''), 'utf8').digest('hex');

export const safeEq = (a, b) => {
    const x = Buffer.from(String(a ?? ''), 'utf8');
    const y = Buffer.from(String(b ?? ''), 'utf8');
    return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
};

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');

// Only Google Ads API customer endpoints, e.g.
//   v22/customers:listAccessibleCustomers
//   v22/customers/4394473921/googleAds:search
//   v22/customers/4394473921/campaigns:mutate
const PATH_RE = /^v\d{2}\/customers(:listAccessibleCustomers|\/\d{10}(\/[A-Za-z0-9_]+)*(:[A-Za-z]+)?)$/;
export const validPath = (p) => typeof p === 'string' && p.length <= 200 && PATH_RE.test(p);

export const buildAuthUrl = (clientId, state) => {
    const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: REDIRECT_URI,
        response_type: 'code',
        scope: SCOPE,
        access_type: 'offline',
        prompt: 'consent',
        include_granted_scopes: 'true',
        state,
    }).toString();
    return u.toString();
};

export const cleanSetup = (body = {}) => {
    const s = (v, max) => String(v ?? '').trim().slice(0, max);
    const out = {
        setup_code: s(body.setup_code, 100),
        client_id: s(body.client_id, 200),
        client_secret: s(body.client_secret, 200),
        developer_token: s(body.developer_token, 100),
    };
    const errors = [];
    if (!out.setup_code) errors.push('the setup code');
    if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(out.client_id)) errors.push('the Client ID (it ends in .apps.googleusercontent.com)');
    if (out.client_secret.length < 10) errors.push('the Client secret');
    if (out.developer_token.length < 10) errors.push('the Developer token');
    return { out, errors };
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const page = (title, inner) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title><style>
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f4f5fb;color:#111827}
main{max-width:560px;margin:40px auto;padding:0 16px}.card{background:#fff;border-radius:16px;padding:28px;box-shadow:0 2px 12px rgba(0,0,0,.06)}
h1{font-size:22px;margin:0 0 6px;color:#1b2a6b}p{line-height:1.5}label{display:block;font-weight:600;margin:18px 0 6px}
small{color:#6b7280;font-weight:400;display:block;margin-top:2px}input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:10px;font-size:16px}
button{margin-top:24px;width:100%;padding:14px;border:0;border-radius:999px;background:#e11f8f;color:#fff;font-size:17px;font-weight:700;cursor:pointer}
.err{background:#fef2f2;color:#991b1b;padding:12px;border-radius:10px}.ok{background:#ecfdf5;color:#065f46;padding:12px;border-radius:10px}
code.key{display:block;word-break:break-all;background:#111827;color:#fff;padding:14px;border-radius:10px;font-size:15px;margin:12px 0}
</style></head><body><main><div class="card">${inner}</div></main></body></html>`;

export const setupForm = (error) => page('Connect Google Ads', `
<h1>Connect Google Ads</h1>
<p>Paste the codes in each box, then click the button. Google will then ask you to sign in and click <b>Allow</b>.
Sign in with <b>rracademyaustralia@gmail.com</b>.</p>
${error ? `<p class="err">${esc(error)}</p>` : ''}
<form method="post" autocomplete="off">
<label>Setup code<small>The one-time code Claude gave you in the chat.</small><input name="setup_code" required></label>
<label>Client ID<small>Google Cloud, Clients, RRA Ads Agent. Ends in .apps.googleusercontent.com</small><input name="client_id" required></label>
<label>Client secret<small>In the file you downloaded (client_secret_….json), after "client_secret".</small><input name="client_secret" type="password" required></label>
<label>Developer token<small>Google Ads manager account, Admin, API center, View token.</small><input name="developer_token" type="password" required></label>
<button type="submit">Save and connect to Google</button>
</form>`);

export const successPage = (agentKey) => page('Google Ads connected', `
<h1>Google Ads is connected ✅</h1>
<p class="ok">Claude can now work in account 439-447-3921. Nothing has been changed or switched on.</p>
<p><b>Last step:</b> copy this key. In the Claude chat you'll get a secure box: paste it there, and nowhere else.
It is shown only once.</p>
<code class="key">${esc(agentKey)}</code>
<p>Then you can close this page.</p>`);

export const errorPage = (msg) => page('Google Ads connection', `<h1>Something went wrong</h1><p class="err">${esc(msg)}</p>
<p>Send Claude a photo of this page.</p>`);
