import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, MapPin, LayoutGrid, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

// "CAN'T FIND WHAT YOU NEED?": register your interest for programs that aren't open yet, or aren't at
// your centre yet (Andy, 9 Dec 2026: "a register your interest for future programs type of section ...
// if they can't find what they need ... ask where they live ... please use world class best practice").
//
// Best practice it follows: options shown as tappable chips (not hidden in a dropdown) and more than
// one can be picked; the essentials first and anything optional clearly marked; one short consent
// line instead of an extra box; newsletter as an opt-in tick in the same form, not a second form;
// a thank-you that says what happens next and offers somewhere to go.
//
// ONE list for every future-program lead: upcoming_program_interest (also used by the Register Now
// drawer, read in the Home Leads dashboard and the unified people sheet). Insert only from the site;
// only Academy staff can read it. Newsletter opt-ins also go to newsletter_subscribers.
// Shown on: the home page, /programs, every centre page (centre pre-selected), the Register Now
// drawer (compact), and linked from the Programs menu ("Can't find what you need?").

const PROGRAMS = [
    'Elite Program', 'Junior Royals', 'Performance Squads', 'Private Coaching', 'Spin Club', 'Holiday programs',
    "Girls' & women's", 'Adult / open age', 'India camp', 'Not sure yet',
];
const CENTRES = ['Mickleham', 'Cranbourne North', 'Hallam', 'Ravenhall', 'Not sure'];
const AGES = ['Under 7', '7–9', '10–12', '13–15', '16–18', '19+ / adult'];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[+()\d\s-]{8,20}$/;

const Chips = ({ options, value, onToggle, multi, label }) => (
    <div className="ri-chips" role="group" aria-label={label}>
        {options.map((o) => {
            const on = multi ? value.includes(o) : value === o;
            return (
                <button key={o} type="button" className={`ri-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onToggle(o)}>
                    {on && <Check aria-hidden="true" />}{o}
                </button>
            );
        })}
    </div>
);

// `preset`: programs already ticked, e.g. ['Junior Royals'] on the Junior Royals 2027 section.
const RegisterInterest = ({ source = 'home', centre = '', compact = false, preset = [] }) => {
    const [programs, setPrograms] = useState(preset.filter((p) => PROGRAMS.includes(p)));
    const [f, setF] = useState({ name: '', email: '', phone: '', suburb: '', centre: CENTRES.includes(centre) ? centre : '', age: '', newsletter: false });
    // Optional extras stay folded away unless a centre is already known (Andy, 9 Dec 2026: "visible but not too big").
    const [more, setMore] = useState(CENTRES.includes(centre));
    const [state, setState] = useState('idle'); // idle | sending | done | error
    const [msg, setMsg] = useState('');
    const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    const toggleProgram = (p) => setPrograms((xs) => (xs.includes(p) ? xs.filter((x) => x !== p) : [...xs, p]));

    const submit = async (e) => {
        e.preventDefault();
        const problem = !programs.length ? 'Choose at least one thing you are looking for.'
            : !f.name.trim() ? 'Please enter your name.'
                : !EMAIL_RE.test(f.email.trim()) ? 'Please enter a valid email address.'
                    : !PHONE_RE.test(f.phone.trim()) ? 'Please enter a valid phone number.'
                        : !f.suburb.trim() ? 'Please tell us the suburb you live in.' : '';
        if (problem) { setState('error'); setMsg(problem); return; }
        setState('sending'); setMsg('');
        const q = new URLSearchParams(window.location.search);
        const utm = { utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign') };
        const email = f.email.trim().slice(0, 254);
        const { error } = await supabase.from('upcoming_program_interest').insert([{
            name: f.name.trim().slice(0, 120),
            email,
            phone: f.phone.trim().slice(0, 20),
            program_interest: programs.join(', ').slice(0, 300),
            suburb: f.suburb.trim().slice(0, 80),
            nearest_centre: f.centre || null,
            age_group: f.age || null,
            source: `register-interest-${source}`.slice(0, 80),
            ...utm,
            page_referrer: document.referrer || null,
        }]);
        if (error) { setState('error'); setMsg('Something went wrong. Please try again, or email info@rramelbourne.com.'); return; }
        if (f.newsletter) {
            // Same opt-in as the newsletter section. A repeat email is fine: it is already on the list.
            await supabase.from('newsletter_subscribers').insert([{
                first_name: f.name.trim().split(/\s+/)[0].slice(0, 80) || null, email, interest: programs[0].slice(0, 60),
                consent: true, source_page: `${window.location.pathname}#register-interest-${source}`.slice(0, 200), ...utm,
            }]);
        }
        // Meta Lead event: what they want only, never personal details.
        try { window.fbq?.('track', 'Lead', { content_name: "Can't find what you need", content_category: programs.join(', ') }); } catch { /* ignore */ }
        setState('done');
    };

    const form = state === 'done' ? (
        <div className="ri-done" role="status">
            <span className="ri-tick"><Check /></span>
            <div>
                <b>Thanks {f.name.trim().split(/\s+/)[0]}, you're on our list.</b>
                <span>We'll contact you as soon as {programs.length === 1 && programs[0] !== 'Not sure yet' ? programs[0] : 'a program that suits you'} opens near {f.suburb.trim()}. Usually by email, sometimes a quick call or text.</span>
                <div className="ri-next">
                    <Link to="/programs" data-cta={`register-interest-${source}-next-programs`}><LayoutGrid /> See what's on now</Link>
                    <Link to="/locations" data-cta={`register-interest-${source}-next-centres`}><MapPin /> Find your nearest centre</Link>
                </div>
            </div>
        </div>
    ) : (
        <form className="ri-form" onSubmit={submit} noValidate>
            <div className="ri-step">
                <span className="ri-q">What are you looking for? <em>Pick any</em></span>
                <Chips options={PROGRAMS} value={programs} onToggle={toggleProgram} multi label="Programs you are interested in" />
            </div>
            <div className="ri-step">
                <span className="ri-q">Your details</span>
                <div className="nl-row">
                    <label className="nl-field"><span>Name</span>
                        <input type="text" autoComplete="name" maxLength={120} value={f.name} onChange={set('name')} placeholder="Parent / guardian or player" />
                    </label>
                    <label className="nl-field"><span>Suburb you live in</span>
                        <input type="text" autoComplete="address-level2" maxLength={80} value={f.suburb} onChange={set('suburb')} placeholder="e.g. Craigieburn" />
                    </label>
                </div>
                <div className="nl-row">
                    <label className="nl-field"><span>Email</span>
                        <input type="email" inputMode="email" autoComplete="email" maxLength={254} value={f.email} onChange={set('email')} placeholder="you@email.com" />
                    </label>
                    <label className="nl-field"><span>Mobile</span>
                        <input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={set('phone')} placeholder="04xx xxx xxx" />
                    </label>
                </div>
            </div>
            {more ? (
                <div className="ri-step">
                    <span className="ri-q">Nearest centre <em>Optional</em></span>
                    <Chips options={CENTRES} value={f.centre} onToggle={(c) => setF((x) => ({ ...x, centre: x.centre === c ? '' : c }))} label="Nearest centre" />
                    <label className="nl-field"><span>Player's age</span>
                        <select value={f.age} onChange={set('age')}>
                            <option value="">Choose (optional)</option>
                            {AGES.map((o) => <option key={o}>{o}</option>)}
                        </select>
                    </label>
                </div>
            ) : (
                <button type="button" className="ri-more" onClick={() => setMore(true)} data-cta={`register-interest-${source}-more`}><Plus /> Add your nearest centre and age (optional)</button>
            )}
            <label className="nl-consent">
                <input type="checkbox" checked={f.newsletter} onChange={set('newsletter')} />
                <span>Also send me the Academy newsletter.</span>
            </label>
            {state === 'error' && <p className="nl-err" role="alert">{msg}</p>}
            <button className="btn nl-btn" type="submit" disabled={state === 'sending'} data-cta={`register-interest-${source}`}>
                {state === 'sending' ? 'Registering…' : <>Register My Interest <ArrowRight /></>}
            </button>
            <p className="ri-legal">Free, no commitment. We'll only contact you about Rajasthan Royals Academy Melbourne programs. <Link to="/privacy-policy">Privacy Policy</Link></p>
        </form>
    );

    if (compact) return <div className="rrh ri-compact">{form}</div>;
    return (
        <section className="strip ri-wrap" id="register-interest">
            <div className="wrap">
                <div className="ri">
                    <div className="ri-copy">
                        <span className="eyebrow">Register your interest</span>
                        <h2>CAN'T FIND WHAT YOU NEED?</h2>
                        <p>A program that isn't open yet, or isn't at your centre yet? Tell us what you want and where you live, and you'll be first to know when it opens near you.</p>
                        <ul className="ri-ticks">
                            <li><Check /> First to hear about new programs and centres</li>
                            <li><Check /> Boys, girls and adults, every age and level</li>
                            <li><Check /> Takes about 30 seconds, free, no commitment</li>
                        </ul>
                    </div>
                    {form}
                </div>
            </div>
        </section>
    );
};

export default RegisterInterest;
