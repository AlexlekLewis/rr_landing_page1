import React, { useMemo, useRef, useState } from 'react';
import { signupFetch } from '../../lib/journey';
import { Link } from 'react-router-dom';
import { Check, Loader2, CalendarPlus, ArrowLeft } from 'lucide-react';
import { getAttribution } from '../../lib/attribution';
import ITBookNowCard from './ITBookNowCard';
import { track as pixel } from '../../lib/metaPixel';
import { trackGoogleAdsConversion } from '../../lib/googleAds';
import {
    openSessions, sessionById, fmtSessionLabel, validateRegistration, buildIcs, ROLES, AGE_BANDS, MEMBER_OPTIONS, CRICKET_LEVELS, MAX,
} from '../../lib/hpcInfoNight';

// Sign-up for a free HPC Camp 2027 info night (/tours/info-night).
// FREE, so no training-shirt step and no governance boxes (CLAUDE.md). The Zoom link is
// never on the page: api/hpc-info-night-register.js emails it.

const label = 'block text-xs font-black text-rr-dark uppercase tracking-widest mb-2';
const helper = 'text-xs text-rr-charcoal/60 font-medium mt-1';
const inputCls = (err) =>
    `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-base placeholder-slate-400`;
const Err = ({ id, children }) => (children ? <p id={id} role="alert" className="text-red-500 text-xs font-medium mt-1.5">{children}</p> : null);
const Optional = () => <span className="normal-case tracking-normal font-medium text-rr-charcoal/50">(optional)</span>;
const Req = () => <span className="text-rr-pink">*</span>;

const Field = ({ id, title, value, onChange, error, type = 'text', placeholder, optional, autoComplete, inputMode, maxLength }) => (
    <div data-error={!!error}>
        <label htmlFor={id} className={label}>{title} {optional ? <Optional /> : <Req />}</label>
        <input
            id={id} name={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
            autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
            className={inputCls(error)}
        />
        <Err id={`${id}-err`}>{error}</Err>
    </div>
);

// Pill radios for short choices (age band, member).
// optional: tapping the chosen option again clears it. cols: 2 for longer labels.
const Pills = ({ id, title, options, value, onChange, error, optional = false, cols = 3 }) => (
    <div data-error={!!error}>
        <p id={id} className={label}>{title} {optional ? <Optional /> : <Req />}</p>
        <div role="radiogroup" aria-labelledby={id} className={`grid ${cols === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
            {options.map((o) => {
                const on = value === o.value;
                return (
                    <button
                        key={o.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(optional && on ? '' : o.value)} data-value={o.value}
                        className={`min-h-12 px-2 py-2 rounded-xl border-2 text-sm font-black transition-colors ${on ? 'border-rr-pink bg-rr-pink text-white' : `${error ? 'border-red-300' : 'border-slate-200'} bg-slate-50 text-rr-dark hover:border-rr-pink/60`}`}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
        <Err>{error}</Err>
    </div>
);

// Thank-you screen: the optional questions, asked after the place is saved so the sign-up form
// stays short (Andy, 6 Dec 2026; who's coming, age and member moved here 8 Dec). Saves through the
// same API with action 'details'.
const TailorNight = ({ id, track }) => {
    const [d, setD] = useState({ attendee_role: '', player_age_band: '', academy_member: '', player_name: '', suburb: '', cricket_level: '', question: '' });
    const [state, setState] = useState('idle'); // idle | busy | saved | error
    const setK = (k) => (v) => setD((x) => ({ ...x, [k]: v }));
    const any = Object.values(d).some((v) => String(v).trim());
    const save = async (e) => {
        e.preventDefault();
        if (!any || state === 'busy') return;
        setState('busy');
        try {
            const r = await fetch('/api/hpc-info-night-register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'details', id, ...d }) });
            const j = await r.json().catch(() => ({}));
            setState(r.ok && j.ok ? 'saved' : 'error');
            if (r.ok && j.ok) track('form_details', { fields: Object.keys(d).filter((k) => String(d[k]).trim()).join(',') });
        } catch { setState('error'); }
    };
    if (state === 'saved') {
        return <p className="mt-7 rounded-xl bg-slate-50 border border-slate-200 text-rr-dark text-sm font-bold px-4 py-3" data-details-saved>Thanks, that helps us plan the night.</p>;
    }
    return (
        <form onSubmit={save} className="mt-7 text-left rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-5" data-details-form>
            <div>
                <p className="text-lg font-black text-rr-dark tracking-tight">Help us tailor the night</p>
                <p className={helper}>A few quick questions. Skip any you like.</p>
            </div>
            <Pills id="in-role" title="Who’s coming?" optional cols={2} options={ROLES} value={d.attendee_role} onChange={setK('attendee_role')} />
            <Pills id="in-age" title="Player’s age" optional options={AGE_BANDS} value={d.player_age_band} onChange={setK('player_age_band')} />
            <Pills id="in-member" title="Is the player an Academy member?" optional options={MEMBER_OPTIONS} value={d.academy_member} onChange={setK('academy_member')} />
            <Field id="in-player" title="Player’s name (if it’s not you)" optional value={d.player_name} onChange={setK('player_name')} placeholder="First name is fine" autoComplete="off" maxLength={MAX.player_name} />
            <Field id="in-suburb" title="Your suburb" optional value={d.suburb} onChange={setK('suburb')} placeholder="e.g. Point Cook" autoComplete="address-level2" maxLength={MAX.suburb} />
            <Pills id="in-level" title="Highest level the player plays now" optional cols={2} options={CRICKET_LEVELS} value={d.cricket_level} onChange={setK('cricket_level')} />
            <div>
                <label htmlFor="in-question" className={label}>Anything you’d like us to cover? <Optional /></label>
                <textarea id="in-question" rows={3} value={d.question} onChange={(e) => setK('question')(e.target.value)} maxLength={MAX.question} placeholder="e.g. what a typical day looks like, food, phones" className={`${inputCls(false)} resize-y`} />
            </div>
            {state === 'error' && <p role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3">That didn’t save. Please try again.</p>}
            <button type="submit" disabled={!any || state === 'busy'} data-cta="info-night-details"
                className="w-full inline-flex items-center justify-center gap-2 bg-rr-dark hover:bg-rr-pink disabled:opacity-40 text-white font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full transition-colors">
                {state === 'busy' && <Loader2 className="w-4 h-4 animate-spin" />} Send
            </button>
        </form>
    );
};

const EMPTY = { session_id: '', parent_name: '', email: '', mobile: '', attendee_role: '', player_age_band: '', player_name: '', academy_member: '', cricket_level: '', suburb: '', question: '', consent_emails: false, website: '' };

const downloadIcs = (session, id) => {
    try {
        const blob = new Blob([buildIcs(session, { uid: id })], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'hpc-info-night.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch { /* nothing to do */ }
};

// scrollTargetId: the section to bring into view after a sign-up ('register' on /tours/info-night,
// 'info-night' on /hpc).
const ITInfoNightForm = ({ onTrack, onDone, now, scrollTargetId = 'register' }) => {
    const sessions = useMemo(() => openSessions(now || new Date()), [now]);
    const preselect = useMemo(() => {
        try {
            const want = new URLSearchParams(window.location.search).get('session');
            return sessions.some((s) => s.id === want) ? want : '';
        } catch { return ''; }
    }, [sessions]);

    const [f, setF] = useState(() => ({ ...EMPTY, session_id: preselect || (sessions.length === 1 ? sessions[0].id : '') }));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null); // { id, session }
    const started = useRef(false);
    const leadSent = useRef(false);

    const track = (type, data) => { try { onTrack?.(type, { form: 'hpc-info-night', ...data }); } catch { /* never blocks */ } };
    const onFirstTouch = () => { if (!started.current) { started.current = true; track('form_start'); } };
    const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined })); };

    if (!sessions.length && !done) {
        return (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-7 sm:p-10 text-center" data-closed>
                <h2 className="text-2xl md:text-3xl font-black text-rr-dark uppercase tracking-tight">Registrations for info nights are closed</h2>
                <p className="text-rr-charcoal font-medium mt-4">You can still read all about the camp and book online.</p>
                <Link to="/tours" className="inline-flex items-center gap-2 mt-7 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-colors">
                    See the camp
                </Link>
            </div>
        );
    }

    if (done) {
        const s = sessionById(done.session?.id) || sessionById(f.session_id);
        const when = s ? fmtSessionLabel(s, ', ') : '';
        return (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-7 sm:p-10 text-center" data-success role="status">
                <span className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-rr-pink text-white"><Check className="w-7 h-7" strokeWidth={3} /></span>
                <h2 className="mt-5 text-2xl md:text-3xl font-black text-rr-dark tracking-tight">You’re in: {when}.</h2>
                <p className="mt-3 text-rr-charcoal font-medium leading-relaxed">We’ve emailed you the Zoom link. Can’t see it? Check your junk folder, or email <a className="text-rr-pink font-bold" href="mailto:info@rramelbourne.com">info@rramelbourne.com</a>.</p>
                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                    {s && (
                        <button type="button" onClick={() => { downloadIcs(s, done.id); track('cta_click', { cta: 'add-to-calendar' }); }} data-cta="info-night-calendar"
                            className="inline-flex items-center justify-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full transition-colors">
                            <CalendarPlus className="w-5 h-5" /> Add to calendar
                        </button>
                    )}
                    <Link to="/tours" data-cta="info-night-back" className="inline-flex items-center justify-center gap-2 border-2 border-slate-200 hover:border-rr-pink text-rr-dark font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Back to the camp
                    </Link>
                </div>
                <TailorNight id={done.id} track={track} />
                <div className="mt-7"><ITBookNowCard cta="info-night-success-book-now" /></div>
            </div>
        );
    }

    const submit = async (e) => {
        e.preventDefault();
        setFormError('');
        const { errors: errs } = validateRegistration(f, { now: new Date() });
        if (Object.keys(errs).length) {
            setErrors(errs);
            setFormError('Please fix the highlighted fields.');
            // So the report can show where people get stuck (Andy, 26 Dec 2026).
            track('form_error', { fields: Object.keys(errs).sort().join(',') });
            setTimeout(() => document.querySelector('[data-info-night-form] [data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
            return;
        }
        setBusy(true);
        track('form_submit', { session: f.session_id });
        try {
            const a = getAttribution();
            const r = await signupFetch('/api/hpc-info-night-register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    page_referrer: (typeof document !== 'undefined' && document.referrer) || null,
                    attribution: { utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_content: a.utm_content, utm_term: a.utm_term, fbclid: a.fbclid, fbc: a.fbc, fbp: a.fbp },
                }),
            });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.ok) {
                if (j.errors) setErrors(j.errors);
                setFormError(j.error || 'Something went wrong. Please try again.');
                setBusy(false);
                return;
            }
            if (!leadSent.current) {
                leadSent.current = true;
                pixel('Lead', { content_name: 'HPC Camp 2027 info night', content_category: 'hpc-info-night' }, { eventID: j.id });
                trackGoogleAdsConversion('hpcInfoNight', { transactionId: j.id });
            }
            setDone({ id: j.id, session: j.session });
            try { onDone?.(); } catch { /* never blocks */ }
            setBusy(false);
            setTimeout(() => document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
        } catch {
            setFormError('We couldn’t reach our server. Please check your connection and try again.');
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} onFocusCapture={onFirstTouch} onPointerDownCapture={onFirstTouch} noValidate className="relative bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 sm:p-8 space-y-7" data-info-night-form>
            {/* 1. The night */}
            <div data-error={!!errors.session_id}>
                <p id="in-session" className={label}>Choose a night <Req /></p>
                <p className="text-xs text-rr-charcoal/70 font-medium -mt-1 mb-3">All 8:15pm Melbourne time, 45 minutes, on Zoom.</p>
                <div role="radiogroup" aria-labelledby="in-session" className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    {sessions.map((s) => {
                        const on = f.session_id === s.id;
                        return (
                            <button
                                key={s.id} type="button" role="radio" aria-checked={on} onClick={() => set('session_id')(s.id)} data-session={s.id}
                                className={`relative text-left rounded-xl border-2 px-4 py-3 transition-all ${on ? 'border-rr-pink bg-rr-pink/5' : `${errors.session_id ? 'border-red-300' : 'border-slate-200'} bg-slate-50 hover:border-rr-pink/60`}`}
                            >
                                <span className="flex items-start gap-3">
                                    <span className={`mt-px w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${on ? 'border-rr-pink bg-rr-pink' : 'border-slate-300 bg-white'}`}>
                                        {on && <span className="w-2 h-2 rounded-full bg-white" />}
                                    </span>
                                    <span>
                                        <span className="block text-base font-black text-rr-dark">{fmtSessionLabel(s)}</span>
                                        {s.label && <span className="block mt-0.5 text-xs font-bold text-rr-pink">{s.label}</span>}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
                <Err>{errors.session_id}</Err>
            </div>

            {/* 2. You */}
            <div className="space-y-4">
                <Field id="in-name" title="Your name" value={f.parent_name} onChange={set('parent_name')} error={errors.parent_name} placeholder="Your full name" autoComplete="name" maxLength={MAX.parent_name} />
                <Field id="in-email" title="Email" type="email" inputMode="email" value={f.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" maxLength={MAX.email} />
                <div>
                    <Field id="in-mobile" title="Mobile" type="tel" inputMode="tel" value={f.mobile} onChange={set('mobile')} error={errors.mobile} placeholder="0412 345 678" autoComplete="tel" maxLength={MAX.mobile} />
                    {!errors.mobile && <p className={helper}>For a text if anything changes on the night.</p>}
                </div>
            </div>

            {/* Honeypot: hidden from people, bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label htmlFor="in-website">Website</label>
                <input id="in-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website')(e.target.value)} />
            </div>

            {/* 4. Camp emails: optional (Andy, 26 Dec 2026). Everyone gets the Zoom link and reminders. */}
            <div className="pt-5 border-t border-slate-100">
                <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" className="mt-0.5 w-5 h-5 accent-rr-pink shrink-0" checked={f.consent_emails} onChange={(e) => set('consent_emails')(e.target.checked)} />
                    <span className="text-sm text-rr-charcoal font-medium leading-relaxed">Also send me news about the camp. <Optional /></span>
                </label>
                <p className="text-xs text-rr-charcoal/60 font-medium mt-3 leading-relaxed">
                    We use your details to send your Zoom link and reminders, and camp news if you tick the box. See our{' '}
                    <a href="/privacy-policy" target="_blank" rel="noreferrer" className="text-rr-pink font-bold hover:underline">Privacy Policy</a>.
                </p>
            </div>

            {formError && <p role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3">{formError}</p>}

            <button type="submit" disabled={busy} data-cta="info-night-submit"
                className="w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink disabled:opacity-70 text-white font-black uppercase tracking-widest text-base px-8 py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_28px_rgba(229,6,149,0.45)]">
                {busy && <Loader2 className="w-5 h-5 animate-spin" />}
                Save my place
            </button>
            <p className="text-center text-xs text-rr-charcoal/60 font-medium -mt-3">Free. No obligation to book.</p>
        </form>
    );
};

export default ITInfoNightForm;
