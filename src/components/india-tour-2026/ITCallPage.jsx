import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Clock, Check, Loader2, ArrowLeft, CalendarDays, MessageSquare } from 'lucide-react';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { getAttribution } from '../../lib/attribution';
import { track as pixel } from '../../lib/metaPixel';
import { validateCallBooking, fmtCallLong, CALL_MAX, CALLER, programOf } from '../../lib/hpcCallBooking';
import { openSessions, fmtSessionLabel } from '../../lib/hpcInfoNight';
import { SMS_NUMBER, SMS_DISPLAY } from '../../lib/academyContact';
import { earlyBirdLive } from '../../lib/eliteProgram2027';

// /tours/call: "Book a 15-minute call with Andy" (Andy, 10 Dec 2026).
// The customer only sees the times that are free (weekdays, times clear in Andy's diary, 3 calls a day,
// never back to back: src/lib/hpcCallBooking.js). Their details go to Andy's diary, not on the page.
// Andy: "make it really easy for them to click to join" — the info night and "secure your
// place" buttons stay on screen the whole way through.

const label = 'block text-xs font-black text-rr-dark uppercase tracking-widest mb-2';
const inputCls = (err) =>
    `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-base placeholder-slate-400`;
const Err = ({ id, children }) => (children ? <p id={id} role="alert" className="text-red-500 text-xs font-medium mt-1.5">{children}</p> : null);
const Optional = () => <span className="text-rr-charcoal/50 normal-case tracking-normal font-semibold">(optional)</span>;

const Field = ({ id, title, value, onChange, error, optional, ...rest }) => (
    <div data-error={!!error}>
        <label htmlFor={id} className={label}>{title} {optional ? <Optional /> : <span className="text-rr-pink">*</span>}</label>
        <input id={id} name={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
            aria-describedby={error ? `${id}-err` : undefined} className={inputCls(error)} {...rest} />
        <Err id={`${id}-err`}>{error}</Err>
    </div>
);

const EMPTY = { slot_start: '', name: '', email: '', mobile: '', player_name: '', player_age_band: '', question: '', consent_call: false, website: '' };

// program 'elite' = /elite-royals/call (Andy, 16 Dec 2026: "secure now or book a call"). Same
// times and the same 3-a-day diary as the camp calls; only the words and buttons change.
const ITCallPage = ({ program = 'hpc' }) => {
    const pr = programOf(program);
    const elite = pr.key === 'elite';
    const { trackEvent } = usePageAnalytics(pr.route, { sections: ['hero', 'book', 'join'] });
    const nextNight = elite ? null : openSessions()[0];
    const [days, setDays] = useState(null);
    const [loadErr, setLoadErr] = useState('');
    const [dayIdx, setDayIdx] = useState(0);
    const [f, setF] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null);
    const leadSent = useRef(false);
    const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

    const fetchDays = () => fetch('/api/hpc-call-book', { cache: 'no-store' })
        .then(async (r) => { const j = await r.json(); if (!r.ok || !Array.isArray(j.days)) throw new Error('load'); return j.days; });
    const apply = (list, keepChoice) => {
        setDays(list);
        setLoadErr('');
        const first = list.findIndex((d) => d.slots.length);
        if (!keepChoice) setDayIdx(first < 0 ? 0 : first);
    };
    const failed = () => setLoadErr('We couldn’t load the times. Please refresh the page.');
    const load = (keepChoice = false) => fetchDays().then((list) => apply(list, keepChoice), failed);
    useEffect(() => {
        let live = true;
        fetchDays().then((list) => live && apply(list, false), () => live && failed());
        return () => { live = false; };
    }, []);

    const anyFree = days?.some((d) => d.slots.length);
    const day = days?.[dayIdx];

    const pick = (iso) => {
        set('slot_start')(iso);
        trackEvent('cta_click', { cta: 'call-pick-time', slot: iso });
        setTimeout(() => document.getElementById('call-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    };

    const submit = async (e) => {
        e.preventDefault();
        setFormError('');
        const { errors: errs } = validateCallBooking(f);
        if (Object.keys(errs).length) {
            setErrors(errs);
            setFormError(errs.slot_start ? 'Please choose a time first.' : 'Please fix the highlighted fields.');
            setTimeout(() => document.querySelector('[data-call-form] [data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
            return;
        }
        setBusy(true);
        trackEvent('form_submit', { form: `${pr.key}-call`, slot: f.slot_start });
        try {
            const a = getAttribution();
            const r = await fetch('/api/hpc-call-book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    program: pr.key,
                    page_referrer: document.referrer || null,
                    attribution: { utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_content: a.utm_content, utm_term: a.utm_term, fbclid: a.fbclid, fbc: a.fbc, fbp: a.fbp },
                }),
            });
            const j = await r.json().catch(() => ({}));
            if (r.status === 409) {
                setF((p) => ({ ...p, slot_start: '' }));
                setFormError(j.error || 'Sorry, that time has just gone. Please pick another.');
                setBusy(false);
                await load(true);
                document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
            if (!r.ok || !j.ok) {
                if (j.errors) setErrors(j.errors);
                setFormError(j.error || 'Something went wrong. Please try again.');
                setBusy(false);
                return;
            }
            if (!leadSent.current) {
                leadSent.current = true;
                pixel('Lead', { content_name: `${pr.name} call with Andy`, content_category: `${pr.key}-call` }, { eventID: `call-${j.id}` });
            }
            setDone({ id: j.id, slot_start: j.slot_start });
            setBusy(false);
            setTimeout(() => document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
        } catch {
            setFormError('We couldn’t reach our server. Please check your connection and try again.');
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            {elite
                ? <Navbar variant="performance-squads" navLinksOverride={[]} ctaLabelOverride="SECURE YOUR SPOT" ctaTargetOverride="join" />
                : <Navbar variant="india-tour" navLinksOverride={[]} ctaLabelOverride="FREE INFO NIGHT" ctaTargetOverride="join" />}
            <main className="flex-1 w-full overflow-hidden pb-28 md:pb-0">
                {/* Hero */}
                <section id="hero" className="relative overflow-hidden bg-rr-dark">
                    <div className="absolute inset-0 bg-gradient-to-br from-rr-dark via-rr-dark/95 to-rr-navy" />
                    <div className="absolute -top-24 -left-24 w-80 h-80 bg-rr-pink/25 rounded-full blur-[110px] pointer-events-none" />
                    <div className="absolute -bottom-24 -right-16 w-80 h-80 bg-rr-blue/30 rounded-full blur-[110px] pointer-events-none" />
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-rr-pink to-rr-blue" />
                    <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-6 pt-24 md:pt-36 pb-8 md:pb-16">
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                            className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/10 border border-white/15 rounded-full px-4 py-2 mb-5">
                            <span className="flex items-center gap-1.5 text-[11px] font-black text-white uppercase tracking-[0.18em]"><Phone className="w-3.5 h-3.5 text-rr-pink" /> Phone call</span>
                            <span className="flex items-center gap-1.5 text-[11px] font-black text-white uppercase tracking-[0.18em]"><Clock className="w-3.5 h-3.5 text-rr-pink" /> 15 minutes</span>
                            <span className="text-[11px] font-black text-rr-pink uppercase tracking-[0.18em]">Free</span>
                        </motion.div>
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }}
                            className="text-4xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tighter leading-[0.95]">
                            Prefer a <span className="text-rr-pink">quick chat?</span>
                        </motion.h1>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                            className="mt-5 flex items-center gap-4">
                            <img src="/assets/coaches/andy-crook-leader-v3.jpg" alt={CALLER.name} width="64" height="64"
                                className="w-16 h-16 rounded-full object-cover object-top border-2 border-rr-pink/70 shrink-0" />
                            <p className="text-[15px] md:text-lg text-white/85 font-medium leading-snug">
                                Pick a time and <span className="text-white font-black">{CALLER.name}</span>, {CALLER.role}, will call you for 15 minutes about {pr.about}.
                            </p>
                        </motion.div>
                    </div>
                </section>

                <section id="book" className="bg-slate-50 py-8 md:py-16 scroll-mt-20">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6">
                        <AnimatePresence mode="wait">
                            {done ? (
                                <motion.div key="done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                                    className="bg-white rounded-3xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-7 sm:p-10 text-center" data-call-success role="status">
                                    <span className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-rr-pink text-white"><Check className="w-8 h-8" strokeWidth={3} /></span>
                                    <h2 className="mt-5 text-2xl md:text-3xl font-black text-rr-dark tracking-tight">Your call is booked.</h2>
                                    <p className="mt-3 text-lg font-black text-rr-pink">{fmtCallLong(done.slot_start)}</p>
                                    <p className="mt-3 text-rr-charcoal font-medium leading-relaxed">Andy will call you on {f.mobile}. We’ve emailed you the details with a calendar file. Can’t see it? Check your junk folder.</p>
                                    <p className="mt-2 text-sm text-rr-charcoal/70 font-medium">Need to change it? Text us on <a href={`sms:${SMS_NUMBER}`} className="text-rr-pink font-bold">{SMS_DISPLAY}</a>.</p>
                                </motion.div>
                            ) : (
                                <motion.form key="form" onSubmit={submit} noValidate data-call-form
                                    className="relative bg-white rounded-3xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 sm:p-8">
                                    {/* Step 1: the time */}
                                    <div data-error={!!errors.slot_start}>
                                        <p className="flex items-center gap-2 text-xs font-black text-rr-pink uppercase tracking-[0.25em]"><span className="w-6 h-6 rounded-full bg-rr-pink text-white flex items-center justify-center text-[11px]">1</span> Choose a time</p>
                                        <p className="mt-2 text-sm text-rr-charcoal/70 font-medium">Melbourne time. Andy calls your mobile.</p>

                                        {!days && !loadErr && (
                                            <div className="mt-5 flex items-center gap-2 text-rr-charcoal/60 text-sm font-semibold"><Loader2 className="w-4 h-4 animate-spin" /> Loading times…</div>
                                        )}
                                        {loadErr && <p role="alert" className="mt-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3">{loadErr}</p>}

                                        {days && !anyFree && (
                                            <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center">
                                                <p className="font-black text-rr-dark">All call times are taken for now.</p>
                                                <p className="mt-1 text-sm text-rr-charcoal/80 font-medium">Text us on <a href={`sms:${SMS_NUMBER}`} className="text-rr-pink font-bold">{SMS_DISPLAY}</a> and we’ll find you a time{elite ? '.' : ', or join a free info night below.'}</p>
                                            </div>
                                        )}

                                        {days && anyFree && (
                                            <>
                                                <div role="tablist" aria-label="Day" className="mt-5 grid grid-cols-5 gap-1.5 sm:gap-3">
                                                    {days.map((d, i) => {
                                                        const on = i === dayIdx;
                                                        const full = !d.slots.length;
                                                        const [wd, dd, mm] = d.label.split(' ');
                                                        return (
                                                            <button key={d.day} type="button" role="tab" aria-selected={on} disabled={full} data-call-day={d.day}
                                                                onClick={() => setDayIdx(i)}
                                                                className={`rounded-2xl border-2 py-3 text-center transition-all ${on ? 'border-rr-pink bg-rr-pink text-white shadow-[0_6px_20px_rgba(229,6,149,0.3)]' : full ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-rr-dark hover:border-rr-pink/60'}`}>
                                                                <span className={`block text-[11px] font-black uppercase tracking-widest ${on ? 'text-white/85' : full ? '' : 'text-rr-charcoal/60'}`}>{wd}</span>
                                                                <span className="block text-xl sm:text-2xl font-black leading-none mt-1">{dd}</span>
                                                                <span className={`block text-[11px] font-bold mt-1 ${on ? 'text-white/85' : full ? '' : 'text-rr-charcoal/60'}`}>{full ? 'Full' : mm}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {day && (
                                                    <div className="mt-5">
                                                        <p className="text-sm font-black text-rr-dark">{day.labelLong.replace(/ \d{4}$/, '')}</p>
                                                        <div role="radiogroup" aria-label="Time" className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
                                                            {day.slots.map((s) => {
                                                                const on = f.slot_start === s.iso;
                                                                return (
                                                                    <button key={s.iso} type="button" role="radio" aria-checked={on} onClick={() => pick(s.iso)} data-call-slot={s.iso}
                                                                        className={`rounded-xl border-2 px-4 py-4 text-lg font-black transition-all ${on ? 'border-rr-pink bg-rr-pink/5 text-rr-pink' : 'border-slate-200 bg-white text-rr-dark hover:border-rr-pink/60'}`}>
                                                                        {on && <Check className="inline w-5 h-5 -mt-1 mr-1.5" strokeWidth={3} />}{s.time}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                                <Err>{errors.slot_start}</Err>
                                            </>
                                        )}
                                    </div>

                                    {/* Step 2: your details (shown once a time is picked) */}
                                    <AnimatePresence>
                                        {f.slot_start && (
                                            <motion.div id="call-details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                                className="overflow-hidden scroll-mt-24">
                                                <div className="mt-8 pt-7 border-t border-slate-100 space-y-4">
                                                    <div className="rounded-2xl bg-rr-dark text-white px-5 py-4 flex items-center gap-3">
                                                        <CalendarDays className="w-5 h-5 text-rr-pink shrink-0" />
                                                        <p className="text-sm sm:text-base font-black leading-snug">{fmtCallLong(f.slot_start)}</p>
                                                    </div>
                                                    <p className="flex items-center gap-2 text-xs font-black text-rr-pink uppercase tracking-[0.25em] pt-2"><span className="w-6 h-6 rounded-full bg-rr-pink text-white flex items-center justify-center text-[11px]">2</span> Your details</p>
                                                    <Field id="call-name" title="Your name" value={f.name} onChange={set('name')} error={errors.name} placeholder="Your full name" autoComplete="name" maxLength={CALL_MAX.name} />
                                                    <Field id="call-mobile" title="Mobile (Andy calls this)" type="tel" inputMode="tel" value={f.mobile} onChange={set('mobile')} error={errors.mobile} placeholder="0412 345 678" autoComplete="tel" maxLength={CALL_MAX.mobile} />
                                                    <Field id="call-email" title="Email" type="email" inputMode="email" value={f.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" maxLength={CALL_MAX.email} />
                                                    <div>
                                                        <p className={label}>Player’s age <Optional /></p>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            {pr.ageBands.map((a) => {
                                                                const on = f.player_age_band === a.value;
                                                                return (
                                                                    <button key={a.value} type="button" aria-pressed={on} onClick={() => set('player_age_band')(on ? '' : a.value)}
                                                                        className={`rounded-xl border-2 py-2.5 text-sm font-black transition-all ${on ? 'border-rr-pink bg-rr-pink/5 text-rr-pink' : 'border-slate-200 bg-slate-50 text-rr-dark'}`}>{a.label}</button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label htmlFor="call-question" className={label}>Anything you’d like Andy to know? <Optional /></label>
                                                        <textarea id="call-question" rows={3} value={f.question} onChange={(e) => set('question')(e.target.value)} maxLength={CALL_MAX.question}
                                                            placeholder="e.g. what a typical day looks like, payment plans…" className={inputCls(false)} />
                                                    </div>

                                                    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                                                        <label htmlFor="call-website">Website</label>
                                                        <input id="call-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website')(e.target.value)} />
                                                    </div>

                                                    <div className="pt-2">
                                                        <label className="flex items-start gap-3 cursor-pointer">
                                                            <input type="checkbox" className="mt-0.5 w-5 h-5 accent-rr-pink shrink-0" checked={f.consent_call} onChange={(e) => set('consent_call')(e.target.checked)} />
                                                            <span className="text-sm text-rr-charcoal font-medium leading-relaxed">Also send me news about {elite ? 'the Elite Program' : 'the camp'}. <span className="text-rr-charcoal/50">(optional)</span></span>
                                                        </label>
                                                        <p className="text-xs text-rr-charcoal/60 font-medium mt-2 leading-relaxed">
                                                            We use your details to arrange your call, and send you news about {elite ? 'the Elite Program' : 'the camp'} if you tick the box. See our{' '}
                                                            <a href="/privacy-policy" target="_blank" rel="noreferrer" className="text-rr-pink font-bold hover:underline">Privacy Policy</a>.
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {formError && <p role="alert" className="mt-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3">{formError}</p>}

                                    {f.slot_start && (
                                        <button type="submit" disabled={busy} data-cta="call-submit"
                                            className="mt-6 w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink disabled:opacity-70 text-white font-black uppercase tracking-widest text-base px-8 py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_28px_rgba(229,6,149,0.45)]">
                                            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Phone className="w-5 h-5" />}
                                            Book my call
                                        </button>
                                    )}
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </section>

                {/* Always one tap to join (Andy, 10 Dec 2026) */}
                <section id="join" className="bg-white py-10 md:py-16 scroll-mt-20">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {nextNight && (
                            <a href="/tours/info-night#register" data-cta="call-page-info-night"
                                className="group rounded-3xl bg-rr-dark text-white p-6 hover:shadow-[0_10px_40px_rgba(229,6,149,0.25)] transition-shadow">
                                <p className="text-[11px] font-black text-rr-pink uppercase tracking-[0.25em]">Free · 45 min on Zoom</p>
                                <p className="mt-2 text-xl font-black uppercase tracking-tight leading-tight">Join the free info night</p>
                                <p className="mt-2 text-sm text-white/75 font-medium">Next: {fmtSessionLabel(nextNight)} Melbourne time, with Andy and Alex.</p>
                                <span className="mt-4 inline-flex items-center gap-2 bg-rr-pink text-white font-black uppercase tracking-widest text-xs px-5 py-3 rounded-full">Save my free place →</span>
                            </a>
                        )}
                        <a href={pr.secure} data-cta="call-page-secure-place"
                            className={`group rounded-3xl border-2 border-slate-200 hover:border-rr-pink p-6 transition-colors ${elite ? 'sm:col-span-2' : ''}`}>
                            <p className="text-[11px] font-black text-rr-pink uppercase tracking-[0.25em]">Ready now?</p>
                            <p className="mt-2 text-xl font-black text-rr-dark uppercase tracking-tight leading-tight">{elite ? 'Secure your spot for $499' : 'Secure your place'}</p>
                            <p className="mt-2 text-sm text-rr-charcoal/80 font-medium">{elite ? `${earlyBirdLive() ? 'Early bird: the 2026 price of $2,995, held for 2027, until midnight 31 December.' : '$2,995 for the 12 weeks.'} Pay the rest monthly up to June, at the same price as paying in full.` : 'Nagpur, 27 March – 10 April 2027. Payment plans available.'}</p>
                            <span className="mt-4 inline-flex items-center gap-2 border-2 border-rr-dark text-rr-dark font-black uppercase tracking-widest text-xs px-5 py-3 rounded-full group-hover:border-rr-pink group-hover:text-rr-pink transition-colors">Book now →</span>
                        </a>
                        <p className="sm:col-span-2 text-center text-sm text-rr-charcoal/70 font-medium flex items-center justify-center gap-2">
                            <MessageSquare className="w-4 h-4 text-rr-pink" /> Rather text? <a href={`sms:${SMS_NUMBER}`} className="text-rr-pink font-bold">{SMS_DISPLAY}</a>
                        </p>
                        <a href={pr.page} className="sm:col-span-2 inline-flex items-center justify-center gap-2 text-sm font-bold text-rr-charcoal/70 hover:text-rr-pink"><ArrowLeft className="w-4 h-4" /> {elite ? 'See the Elite Program' : 'See the camp'}</a>
                    </div>
                </section>
            </main>
            {!elite && <p className="bg-white py-5 px-6 text-center text-xs text-rr-charcoal/60 font-medium">Tour operated by Whitewall Sport Tours.</p>}

            {/* Phones: join buttons always on screen */}
            {elite ? (
            <div className="md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-rr-dark/95 backdrop-blur border-t border-white/10" data-call-sticky>
                <a href={pr.secure} data-cta="call-sticky-secure"
                    className="block text-center bg-rr-pink active:bg-rr-light-pink text-white font-black uppercase tracking-wider text-[13px] px-3 py-3.5 rounded-full">Secure your spot for $499</a>
            </div>
            ) : (
            <div className="md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-rr-dark/95 backdrop-blur border-t border-white/10 grid grid-cols-2 gap-2" data-call-sticky>
                <a href="/tours/info-night#register" data-cta="call-sticky-info-night"
                    className="text-center bg-rr-pink active:bg-rr-light-pink text-white font-black uppercase tracking-wider text-[12px] px-3 py-3.5 rounded-full">Free info night</a>
                <a href="/tours#register" data-cta="call-sticky-secure"
                    className="text-center bg-white text-rr-dark font-black uppercase tracking-wider text-[12px] px-3 py-3.5 rounded-full">Secure my place</a>
            </div>
            )}
            <Footer />
        </div>
    );
};

export default ITCallPage;
