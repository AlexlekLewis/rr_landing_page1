// ============================================================
// HPC Camp 2027 "Ask us anything" (rramelbourne.com/tours#questions). One source of truth
// for the page form (src/components/india-tour-2026/HpcQuestionForm.jsx) and the API
// (api/hpc-question.js). Plain ES module with .js imports so Node (Vercel) can load it too.
//
// A FREE question form: no training-shirt step and no governance boxes (CLAUDE.md scope).
// Rows go to hpc_camp_questions (supabase/migrations/20261202130000_hpc_camp_questions.sql,
// NOT YET APPLIED: apply it before deploying the API).
// ============================================================

import { EMAIL_RE, normMobile, HOST_EMAILS } from './hpcInfoNight.js';
import { SMS_NUMBER } from './academyContact.js';

export const PAGE_ROUTE = '/tours';
export const SITE_URL = 'https://rramelbourne.com';
export const PAGE_URL = `${SITE_URL}${PAGE_ROUTE}`;
// Who reads every question (Andy, 2 Dec 2026): the same two as the info night hosts. Reply-to is the asker, so they can just hit reply.
export const TEAM_EMAILS = HOST_EMAILS; // Andy Crook and Alex Lewis, the info night hosts

// Neutral: players aged 12–24 and parents are all welcome (Andy, 2 Dec 2026).
export const ROLES = [
    { value: 'player', label: 'I’m the player' },
    { value: 'parent', label: 'I’m a parent or guardian' },
];

// Field length caps (the API trims to these; the database checks them too).
export const MAX = { name: 120, email: 200, mobile: 30, question: 2000 };
export const MIN_QUESTION = 5;

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Returns { errors, clean }. errors: field → plain-English message.
// Mobile is optional; when given it must be an Australian mobile (stored as 04xxxxxxxx).
export function validateQuestion(body = {}) {
    const errors = {};
    const name = str(body.name, MAX.name);
    const email = str(body.email, MAX.email).toLowerCase();
    const mobileRaw = str(body.mobile, MAX.mobile);
    const mobile = mobileRaw ? normMobile(mobileRaw) : null;
    const role = str(body.role, 10);
    // Length is checked on the raw text so an over-long question is refused, not cut short silently.
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    const question = rawQuestion.slice(0, MAX.question);

    if (name.length < 2) errors.name = 'Please tell us your name.';
    if (!email) errors.email = 'Please enter your email, so we can reply.';
    else if (!EMAIL_RE.test(email)) errors.email = 'That email doesn’t look right. Please check it.';
    if (mobileRaw && !mobile) errors.mobile = 'Please enter an Australian mobile, like 0412 345 678, or leave it blank.';
    if (!ROLES.some((r) => r.value === role)) errors.role = 'Please tell us if you’re the player or a parent or guardian.';
    if (rawQuestion.length < MIN_QUESTION) errors.question = 'Please type your question.';
    else if (rawQuestion.length > MAX.question) errors.question = `Please keep it under ${MAX.question.toLocaleString('en-AU')} characters.`;

    return { errors, clean: { name, email, mobile, role, question } };
}

// "Prefer to text?" An sms: link with the message already typed. The "?&body=" form works on
// both iPhone and Android (the same form /tours uses).
export const SMS_BODY = 'Hi, I have a question about the Rajasthan Royals HPC Camp 2027: ';
export const smsHref = (body = SMS_BODY) => `sms:${SMS_NUMBER}?&body=${encodeURIComponent(body)}`;

// Adds ?utm_source=<source>&utm_medium=onsite to an on-site link, keeping any #hash last
// (used by the embeddable banner). No source, no change.
export function withSource(href, source) {
    if (!source) return href;
    const [pathAndQuery, hash] = String(href).split('#');
    const [path, query = ''] = pathAndQuery.split('?');
    const params = new URLSearchParams(query);
    params.set('utm_source', String(source));
    params.set('utm_medium', 'onsite');
    return `${path}?${params.toString()}${hash !== undefined ? `#${hash}` : ''}`;
}
