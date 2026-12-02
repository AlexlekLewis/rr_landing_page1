// /hpc "Ask us anything": validation shared by the page and api/hpc-question.js, the sms link
// and the banner's on-site utm links.
import { describe, it, expect } from 'vitest';
import { validateQuestion, MAX, smsHref, withSource, TEAM_EMAILS } from './hpcQuestion.js';
import { HOST_EMAILS } from './hpcInfoNight.js';

const OK = { name: 'Sam Lee', email: 'Sam@Example.com', mobile: '', role: 'player', question: 'Can I bring my own bat?' };

describe('validateQuestion', () => {
    it('accepts a good question and cleans it', () => {
        const { errors, clean } = validateQuestion({ ...OK, name: '  Sam Lee ' });
        expect(errors).toEqual({});
        expect(clean).toEqual({ name: 'Sam Lee', email: 'sam@example.com', mobile: null, role: 'player', question: 'Can I bring my own bat?' });
    });

    it('needs a name, an email, who is asking and the question', () => {
        const { errors } = validateQuestion({});
        expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'question', 'role']);
    });

    it('checks the email', () => {
        expect(validateQuestion({ ...OK, email: 'sam@example' }).errors.email).toMatch(/doesn’t look right/);
    });

    it('takes players and parents only', () => {
        expect(validateQuestion({ ...OK, role: 'parent' }).errors).toEqual({});
        expect(validateQuestion({ ...OK, role: 'coach' }).errors.role).toBeTruthy();
    });

    it('mobile is optional, but must be an Australian mobile when given', () => {
        expect(validateQuestion({ ...OK, mobile: '+61 412 345 678' }).clean.mobile).toBe('0412345678');
        expect(validateQuestion({ ...OK, mobile: '9999' }).errors.mobile).toMatch(/Australian mobile/);
    });

    it('refuses a question that is too short or over the cap (never silently cut)', () => {
        expect(validateQuestion({ ...OK, question: 'hi' }).errors.question).toBeTruthy();
        expect(validateQuestion({ ...OK, question: 'x'.repeat(MAX.question) }).errors).toEqual({});
        expect(validateQuestion({ ...OK, question: 'x'.repeat(MAX.question + 1) }).errors.question).toMatch(/under 2,000/);
    });

    it('caps the name and email at their limits', () => {
        const { clean } = validateQuestion({ ...OK, name: 'a'.repeat(500) });
        expect(clean.name.length).toBe(MAX.name);
    });

    it('ignores non-string values', () => {
        const { errors } = validateQuestion({ name: 42, email: ['x'], role: { a: 1 }, question: null });
        expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'question', 'role']);
    });
});

describe('contacts', () => {
    it('emails Andy and Alex (the info night hosts)', () => {
        expect(TEAM_EMAILS).toEqual(HOST_EMAILS);
        expect(TEAM_EMAILS).toHaveLength(2);
    });
    it('builds a prefilled sms link to the Academy mobile', () => {
        expect(smsHref()).toMatch(/^sms:0421261825\?&body=Hi%2C%20I%20have%20a%20question/);
    });
});

describe('withSource', () => {
    it('adds the on-site utm tags before the hash', () => {
        expect(withSource('/hpc#info-night', 'homepage')).toBe('/hpc?utm_source=homepage&utm_medium=onsite#info-night');
        expect(withSource('/tours#register', 'news')).toBe('/tours?utm_source=news&utm_medium=onsite#register');
        expect(withSource('/hpc?session=2026-12-17#info-night', 'home')).toBe('/hpc?session=2026-12-17&utm_source=home&utm_medium=onsite#info-night');
    });
    it('leaves the link alone with no source', () => {
        expect(withSource('/hpc#info-night')).toBe('/hpc#info-night');
    });
});
