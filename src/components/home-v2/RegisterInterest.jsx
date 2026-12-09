import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

// "Register your interest" for future programs (Andy, 9 Dec 2026: "a register your interest for future
// programs type of section ... name, email and phone number, with a drop down ... if they can't find
// what they need or if the program isn't yet available ... ask where they live"). Saves to
// upcoming_program_interest, the same list as the Register Now drawer, so every lead for a future
// program is in one place: the Home Leads dashboard and the unified people sheet. Insert only from
// the site; only Academy staff can read it. No personal details go to analytics, only the click.

const INTEREST_OPTIONS = [
    'Junior Royals (ages 7–12)',
    'Performance Squads (ages 10–25)',
    'Royals Private Coaching',
    'Spin Club',
    'School holiday programs',
    "Girls' and women's cricket",
    'Adult / open age cricket',
    'High Performance Camp · India',
    'Something else / not sure yet',
];
const CENTRES = ['Mickleham', 'Cranbourne North', 'Hallam', 'Ravenhall', 'None of these / not sure'];
const AGES = ['Under 7', '7–9', '10–12', '13–15', '16–18', '19+ / adult'];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[+()\d\s-]{8,20}$/;

const RegisterInterest = ({ source = 'home-register-interest' }) => {
    const [f, setF] = useState({ name: '', email: '', phone: '', program_interest: '', suburb: '', nearest_centre: '', age_group: '', consent: false });
    const [state, setState] = useState('idle'); // idle | sending | done | error
    const [msg, setMsg] = useState('');
    const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        const problem = !f.name.trim() ? 'Please enter your name.'
            : !EMAIL_RE.test(f.email.trim()) ? 'Please enter a valid email address.'
                : !PHONE_RE.test(f.phone.trim()) ? 'Please enter a valid phone number.'
                    : !f.program_interest ? 'Please choose what you are interested in.'
                        : !f.suburb.trim() ? 'Please tell us the suburb you live in.'
                            : !f.consent ? 'Please tick the box so we can contact you.' : '';
        if (problem) { setState('error'); setMsg(problem); return; }
        setState('sending'); setMsg('');
        const q = new URLSearchParams(window.location.search);
        const { error } = await supabase.from('upcoming_program_interest').insert([{
            name: f.name.trim().slice(0, 120),
            email: f.email.trim().slice(0, 254),
            phone: f.phone.trim().slice(0, 20),
            program_interest: f.program_interest,
            suburb: f.suburb.trim().slice(0, 80),
            nearest_centre: f.nearest_centre || null,
            age_group: f.age_group || null,
            source,
            utm_source: q.get('utm_source'),
            utm_medium: q.get('utm_medium'),
            utm_campaign: q.get('utm_campaign'),
            page_referrer: document.referrer || null,
        }]);
        if (error) { setState('error'); setMsg('Something went wrong. Please try again, or email info@rramelbourne.com.'); return; }
        // Meta Lead event: the program only, never personal details.
        try { window.fbq?.('track', 'Lead', { content_name: 'Register your interest', content_category: f.program_interest }); } catch { /* ignore */ }
        setState('done');
    };

    return (
        <section className="strip ri-wrap" id="register-interest">
            <div className="wrap">
                <div className="ri">
                    <div className="ri-copy">
                        <span className="eyebrow">Register your interest</span>
                        <h2>CAN'T FIND THE RIGHT PROGRAM?</h2>
                        <p>Tell us what you're looking for and where you live. When a program opens that suits you, near you, you'll be the first to know.</p>
                        <ul className="ri-ticks">
                            <li><Check /> Programs that aren't open yet, or not at your centre yet</li>
                            <li><Check /> Boys, girls and adults, every age and level</li>
                            <li><Check /> It takes a minute and costs nothing</li>
                        </ul>
                    </div>
                    {state === 'done' ? (
                        <div className="ri-done" role="status">
                            <span className="ri-tick"><Check /></span>
                            <div>
                                <b>Thanks {f.name.trim().split(' ')[0]}, you're registered.</b>
                                <span>We'll be in touch about {f.program_interest.replace(/ \(.*\)$/, '')} near {f.suburb.trim()}.</span>
                            </div>
                        </div>
                    ) : (
                        <form className="ri-form" onSubmit={submit} noValidate>
                            <label className="nl-field"><span>Name *</span>
                                <input type="text" autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} placeholder="Parent / guardian or player name" />
                            </label>
                            <div className="nl-row">
                                <label className="nl-field"><span>Email *</span>
                                    <input type="email" inputMode="email" autoComplete="email" maxLength={254} value={f.email} onChange={set('email')} placeholder="you@email.com" />
                                </label>
                                <label className="nl-field"><span>Phone *</span>
                                    <input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={set('phone')} placeholder="04xx xxx xxx" />
                                </label>
                            </div>
                            <label className="nl-field"><span>I'm interested in *</span>
                                <select value={f.program_interest} onChange={set('program_interest')}>
                                    <option value="" disabled>Choose a program</option>
                                    {INTEREST_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                                </select>
                            </label>
                            <div className="nl-row">
                                <label className="nl-field"><span>Suburb you live in *</span>
                                    <input type="text" autoComplete="address-level2" maxLength={80} value={f.suburb} onChange={set('suburb')} placeholder="e.g. Craigieburn" />
                                </label>
                                <label className="nl-field"><span>Nearest centre</span>
                                    <select value={f.nearest_centre} onChange={set('nearest_centre')}>
                                        <option value="">Choose (optional)</option>
                                        {CENTRES.map((o) => <option key={o}>{o}</option>)}
                                    </select>
                                </label>
                            </div>
                            <label className="nl-field"><span>Player's age</span>
                                <select value={f.age_group} onChange={set('age_group')}>
                                    <option value="">Choose (optional)</option>
                                    {AGES.map((o) => <option key={o}>{o}</option>)}
                                </select>
                            </label>
                            <label className="nl-consent">
                                <input type="checkbox" checked={f.consent} onChange={set('consent')} />
                                <span>I'm happy for Rajasthan Royals Academy Melbourne to contact me about programs. <Link to="/privacy-policy">Privacy Policy</Link></span>
                            </label>
                            {state === 'error' && <p className="nl-err" role="alert">{msg}</p>}
                            <button className="btn nl-btn" type="submit" disabled={state === 'sending'} data-cta={`register-interest-${source}`}>
                                {state === 'sending' ? 'Registering…' : <>Register My Interest <ArrowRight /></>}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
};

export default RegisterInterest;
