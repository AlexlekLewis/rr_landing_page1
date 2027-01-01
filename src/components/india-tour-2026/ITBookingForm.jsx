import React, { useEffect, useMemo, useRef, useState } from 'react';
import { signupFetch } from '../../lib/journey';
import { motion } from 'framer-motion';
import { Ruler, Check, Loader2, Lock, ChevronDown, Pencil } from 'lucide-react';
import DateOfBirthInput from '../DateOfBirthInput';
import GovernanceConsents from '../shared/GovernanceConsents';
import ITKitOrder from './ITKitOrder';
import HeardQuestion from '../shared/HeardQuestion';
import { EMPTY_CONSENTS, consentErrors, consentColumns } from '../../lib/governance';
import { getAttribution } from '../../lib/attribution';
import {
    plansFor, priceTier, kitErrors, kitLines, freeKitErrors, FREE_KIT_LABEL, kitTotalCents, money, headline, dueLabel,
    SHIRT_SIZES, SHORTS_SIZE_LABELS, EMPTY_KIT, KIT_PRICES, TERMS_ROUTE, EARLY_BIRD_ENDS,
} from '../../lib/hpcCamp2027';

// HPC Camp 2027 booking (Andy, 2 Dec 2026: "start selling"). One form, one payment:
//   how to pay (prices first, smallest first) → player → member check → kit (optional) → parent → agreements → summary → Stripe.
// The browser only SHOWS prices; api/hpc-camp-book.js decides and charges them (same rules,
// src/lib/hpcCamp2027.js). Governance boxes per CLAUDE.md; kit per Andy 10 Dec 2026 (optional,
// player price for everyone, 3 shirts, 2 shorts, 1 cap recommended). No caps on places shown, ever.

const MIN_AGE = 12;
const TOUR_START = '2027-03-27';

const ageOn = (dob, on) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob || '')) return null;
    const [y, m, d] = dob.split('-').map(Number);
    const [Y, M, D] = on.split('-').map(Number);
    return Y - y - (M < m || (M === m && D < d) ? 1 : 0);
};

const label = 'block text-xs font-black text-rr-dark uppercase tracking-widest mb-2';
const helper = 'text-xs text-rr-charcoal/60 font-medium mt-1';
// 16px text on phones: iPhones zoom the whole page in when a smaller field is tapped.
const inputCls = (err) =>
    `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-base sm:text-sm placeholder-slate-400`;
const Err = ({ children }) => (children ? <p role="alert" className="text-red-500 text-xs font-medium mt-1">{children}</p> : null);

const Field = ({ id, title, value, onChange, error, type = 'text', placeholder, optional, hint, autoComplete }) => (
    <div data-error={!!error}>
        <label htmlFor={id} className={label}>
            {title} {optional ? <span className="normal-case font-medium text-rr-charcoal/50">(optional)</span> : <span className="text-rr-pink">*</span>}
        </label>
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} className={inputCls(error)} />
        {hint && <p className={helper}>{hint}</p>}
        <Err>{error}</Err>
    </div>
);

// Segmented 0..max picker ("How many do they already have?").
const Count = ({ id, value, max, onChange, error }) => (
    <div role="radiogroup" aria-labelledby={id} className="flex gap-2">
        {Array.from({ length: max + 1 }, (_, n) => (
            <button
                key={n}
                type="button"
                role="radio"
                aria-checked={value === n}
                onClick={() => onChange(n)}
                className={`w-12 h-11 rounded-xl border-2 text-sm font-black transition-colors ${
                    value === n ? 'border-rr-pink bg-rr-pink text-white' : `${error ? 'border-red-300' : 'border-slate-200'} bg-slate-50 text-rr-dark hover:border-rr-pink/60`
                }`}
            >
                {n}
            </button>
        ))}
    </div>
);

const SizeSelect = ({ id, value, options, onChange, error, placeholder }) => (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls(error)} appearance-none cursor-pointer`}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
);


// The form unfolds one step at a time (Andy, 11 Dec 2026: "the form should just unfold, like book
// here, order clothing here … world-class doesn't allow for people just to continually scroll").
// One step open at a time; a finished step folds to a one-line summary with "Edit".
// Steps stay mounted (hidden, not removed) so nothing typed is lost.
const STEP_KEYS = {
    player: ['player_name', 'player_dob', 'member'],
    pay: ['plan'],
    kit: ['kit'],
    parent: ['parent_name', 'email', 'phone'],
    agree: ['accept_terms', 'accept_player_code', 'accept_parent_code', 'accept_social_media', 'accept_tour_terms'],
};
// Prices come first: nobody has to give a player's name and date of birth to see what it costs.
const STEP_ORDER = ['pay', 'player', 'kit', 'parent', 'agree'];

const Step = ({ id, n, title, summary, open, done, error, onOpen, children }) => (
    <div id={`hpc-step-${id}`} className={`rounded-2xl border-2 transition-colors scroll-mt-24 ${open ? 'border-rr-pink/40 bg-white' : error ? 'border-red-300 bg-red-50/40' : 'border-slate-200 bg-white'}`} data-step={id} data-step-open={open}>
        <button type="button" onClick={onOpen} aria-expanded={open} aria-controls={`hpc-step-${id}-body`}
            className="w-full flex items-center gap-3 text-left px-4 sm:px-5 py-4">
            <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-black ${done && !open ? 'bg-emerald-500 text-white' : open ? 'bg-rr-pink text-white' : error ? 'bg-red-500 text-white' : 'bg-slate-100 text-rr-dark'}`}>
                {done && !open ? <Check className="w-4 h-4" strokeWidth={3} /> : n}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-black text-rr-dark uppercase tracking-widest">{title}</span>
                {!open && (summary || error) && (
                    <span className={`block mt-0.5 text-xs font-semibold truncate ${error ? 'text-red-600' : 'text-rr-charcoal/70'}`}>{error ? 'Needs your attention' : summary}</span>
                )}
            </span>
            {!open && (done
                ? <span className="inline-flex items-center gap-1 text-xs font-bold text-rr-pink"><Pencil className="w-3.5 h-3.5" /> Edit</span>
                : <ChevronDown className="w-5 h-5 text-rr-charcoal/50" />)}
        </button>
        <div id={`hpc-step-${id}-body`} hidden={!open} className="px-4 sm:px-5 pb-5">{children}</div>
    </div>
);

const EMPTY = { player_name: '', player_dob: '', player_club: '', medical_notes: '', parent_name: '', email: '', phone: '' };

const ITBookingForm = ({ onTrack }) => {
    // For the daily report: who starts the form, and who presses pay (api/hpc-camp-daily-report.js).
    const started = useRef(false);
    const track = (type, data) => { try { onTrack?.(type, { form: 'hpc-camp-2027', ...data }); } catch { /* never blocks */ } };
    // A tap or a focused field counts as a start; scrolling past the form does not.
    const onFirstTouch = () => { if (!started.current) { started.current = true; track('form_start'); } };
    const [f, setF] = useState(EMPTY);
    const [kit, setKit] = useState(EMPTY_KIT);
    const [consents, setConsents] = useState(EMPTY_CONSENTS);
    const [tourTerms, setTourTerms] = useState(false);
    const [claimed, setClaimed] = useState(false);
    const [member, setMember] = useState({ state: 'idle' }); // idle | checking | yes | no | error
    const [planId, setPlanId] = useState('');
    const [heard, setHeard] = useState('');
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const [openStep, setOpenStep] = useState('pay');
    const [doneSteps, setDoneSteps] = useState({});
    const cancelled = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('cancelled') === '1';
    // Private $1 end-to-end test link: /tours?test=<key> (checked by the server).
    const testKey = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('test') || '' : '';

    const isMember = claimed && member.state === 'yes';
    const tier = priceTier();
    // Test link: show exactly what the server charges (pay in full, $1, kit $0).
    const standardPlans = useMemo(() => plansFor({ member: false }), []);
    const memberPlans = useMemo(() => plansFor({ member: true }), []);
    // Smallest payment today first, so the deposit is the first thing people see (Andy, 10 Dec 2026).
    const plans = useMemo(() => {
        const all = plansFor({ member: isMember }).sort((a, b) => a.schedule[0].cents - b.schedule[0].cents);
        if (!testKey) return all;
        return all.filter((p) => p.id === 'full').map((p) => ({ ...p, label: `${p.label} (TEST)`, totalCents: 100, schedule: [{ due: null, cents: 100 }] }));
    }, [isMember, testKey]);
    const plan = plans.find((p) => p.id === planId) || null;
    // The smallest amount that secures a place today, and when the next payment is.
    const lowest = plans[0] || null;
    const lowestNext = lowest?.schedule[1]?.due ? dueLabel(lowest.schedule[1].due) : null;
    const lines = kitLines(kit).map((l) => (testKey ? { ...l, unitCents: 0, totalCents: 0 } : l));
    const kitCents = kitTotalCents(lines);
    const age = ageOn(f.player_dob, TOUR_START);

    // A changed name or date of birth needs a fresh member check.
    useEffect(() => { setMember({ state: 'idle' }); }, [f.player_name, f.player_dob]);
    useEffect(() => { if (planId && !plan) setPlanId(''); }, [planId, plan]);

    const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })); };

    const checkMember = async () => {
        if (f.player_name.trim().split(/\s+/).length < 2) { setErrors((e) => ({ ...e, player_name: 'Enter the player’s first and last name, exactly as in the player portal.' })); return; }
        setMember({ state: 'checking' });
        try {
            const r = await fetch('/api/hpc-camp-book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'member', player_name: f.player_name, player_dob: f.player_dob }) });
            const j = await r.json().catch(() => ({}));
            if (!r.ok) setMember({ state: 'error', message: j.error });
            else setMember({ state: j.member ? 'yes' : 'no' });
        } catch {
            setMember({ state: 'error' });
        }
    };

    const validate = () => {
        const e = {};
        if (f.player_name.trim().split(/\s+/).filter(Boolean).length < 2) e.player_name = 'Please enter the player’s first and last name.';
        if (!f.player_dob) e.player_dob = 'Please enter the player’s date of birth.';
        else if (age !== null && age < MIN_AGE) e.player_dob = 'Players must be 12 or older on 27 March 2027.';
        if (claimed && member.state !== 'yes') e.member = 'Please check membership, or untick the box to continue at the standard price.';
        if (!plan) e.plan = 'Please choose how you’d like to pay.';
        Object.assign(e, freeKitErrors(kit, plan), kitErrors(kit));
        if (!f.parent_name.trim()) e.parent_name = 'Please enter a parent or guardian’s name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email.';
        if (f.phone.replace(/\D/g, '').length < 8) e.phone = 'Please enter a mobile number.';
        Object.assign(e, consentErrors(consents));
        if (!tourTerms) e.accept_tour_terms = 'Please agree to the tour terms and conditions.';
        return e;
    };

    // "Continue": check just this step, then fold it and open the next one.
    const goTo = (id) => {
        setOpenStep(id);
        setTimeout(() => document.getElementById(`hpc-step-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    };
    const next = (id) => {
        const all = validate();
        const mine = Object.fromEntries(Object.entries(all).filter(([k]) => STEP_KEYS[id].includes(k)));
        setErrors((e) => ({ ...e, ...Object.fromEntries(STEP_KEYS[id].map((k) => [k, mine[k]])) }));
        if (Object.keys(mine).length) {
            // Which items stopped them at this step, for the report (no personal details).
            track('form_blocked', { step: id, fields: Object.keys(mine).sort().join(',') });
            setTimeout(() => document.querySelector(`#hpc-step-${id} [data-error="true"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
            return;
        }
        setDoneSteps((d) => ({ ...d, [id]: true }));
        track('step_done', { step: id });
        const after = STEP_ORDER[STEP_ORDER.indexOf(id) + 1];
        if (after) goTo(after);
        else { setOpenStep(null); setTimeout(() => document.querySelector('[data-summary]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
    };
    const pendingStep = STEP_ORDER.find((id) => !doneSteps[id]) || null;
    const stepError = (id) => STEP_KEYS[id].some((k) => errors[k]);
    const continueBtn = (id, label = 'Continue') => (
        <button type="button" onClick={() => next(id)} data-step-next={id}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-rr-dark hover:bg-rr-pink text-white font-black uppercase tracking-widest text-sm px-6 py-3.5 rounded-full transition-colors">
            {label}
        </button>
    );

    const submit = async (ev) => {
        ev.preventDefault();
        setFormError('');
        // Not every step is finished yet (e.g. Enter pressed in a field): carry on with the next one.
        if (pendingStep) {
            if (openStep === pendingStep) next(pendingStep); else goTo(pendingStep);
            return;
        }
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) {
            // Which items stopped them, for the report (no personal details).
            track('form_blocked', { fields: Object.keys(e).sort().join(',') });
            // Say so beside the button too, then take them to the first thing to fix (consent
            // boxes show their message under the box, so jump to the box itself).
            setFormError('Please complete the items highlighted above.');
            const firstStep = STEP_ORDER.find((st) => STEP_KEYS[st].some((k) => e[k]));
            if (firstStep) setOpenStep(firstStep);
            setTimeout(() => {
                const consentKey = Object.keys(e).find((k) => k.startsWith('accept_'));
                const first = document.querySelector('[data-step-open="true"] [data-error="true"]')
                    || (consentKey && document.getElementById(consentKey === 'accept_tour_terms' ? 'consent-tour-terms' : `consent-${consentKey}`));
                first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 50);
            return;
        }
        setBusy(true);
        track('form_submit', { plan: plan.id, member: isMember });
        try {
            if (!testKey) try { window.fbq?.('track', 'InitiateCheckout', { content_name: 'HPC Camp 2027', value: (plan.schedule[0].cents + kitCents) / 100, currency: 'AUD' }); } catch { /* never blocks */ }
            const r = await signupFetch('/api/hpc-camp-book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    heard,
                    member_claimed: claimed,
                    plan: plan.id,
                    kit,
                    consents: consentColumns(consents),
                    accept_tour_terms: tourTerms,
                    source: testKey ? 'test-link' : window.location.search.slice(0, 300),
                    ...(testKey ? { test_key: testKey } : {}),
                    // Ad tags (URL first, stored last touch as fallback) for the Stripe session,
                    // so the Conversions API Purchase matches the ad click.
                    // Not on private test-link bookings, so tests never count as ad results.
                    ...(testKey ? {} : { attribution: (() => {
                        const a = getAttribution();
                        return { utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_content: a.utm_content, utm_term: a.utm_term, fbclid: a.fbclid, fbc: a.fbc, fbp: a.fbp };
                    })() }),
                }),
            });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.url) {
                if (j.code === 'member_not_found') setMember({ state: 'no' });
                if (j.errors) setErrors(j.errors);
                setFormError(j.error || 'Something went wrong. Please try again.');
                setBusy(false);
                return;
            }
            try {
                sessionStorage.setItem('hpc_camp_booking', JSON.stringify({ id: j.id, player: f.player_name.split(' ')[0], dueToday: plan.schedule[0].cents + kitCents }));
            } catch { /* ignore */ }
            window.location.href = j.url;
        } catch {
            setFormError('We couldn’t reach the payment page. Please check your connection and try again.');
            setBusy(false);
        }
    };

    if (tier === 'closed') {
        return (
            <section className="py-24 bg-rr-navy">
                <div className="max-w-3xl mx-auto px-6 text-center">
                    <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Bookings Have Closed</h2>
                    <p className="text-white/75 font-medium mt-5">Bookings for the 2027 camp have closed. Questions? Email <a className="underline text-white" href="mailto:info@rramelbourne.com">info@rramelbourne.com</a>.</p>
                </div>
            </section>
        );
    }

    const firstName = f.player_name.trim().split(/\s+/)[0] || 'the player';
    const earlyEnds = new Date(EARLY_BIRD_ENDS).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', timeZone: 'Australia/Melbourne' });

    const kitCount = (key) => (kit.lines || []).filter((l) => l.key === key).reduce((t, l) => t + l.qty, 0);
    const summaries = {
        player: f.player_name ? `${f.player_name}${age !== null ? `, ${age} on 27 March` : ''}${isMember ? ' · member price' : ''}` : '',
        pay: plan ? `${plan.label} · ${money(plan.schedule[0].cents)} today` : '',
        kit: lines.length ? `${kitCount('shirt')} shirts, ${kitCount('shorts')} shorts, ${kitCount('cap')} cap · ${money(kitCents)}` : (doneSteps.kit ? (plan?.freeKit ? 'Shirt, shorts and cap included' : 'Pay for kit later') : ''),
        parent: f.parent_name ? `${f.parent_name} · ${f.email}` : '',
        agree: doneSteps.agree ? 'All agreed' : '',
    };
    const stepProps = (id, n, title) => ({
        id, n, title, summary: summaries[id], open: openStep === id, done: !!doneSteps[id], error: stepError(id),
        onOpen: () => (openStep === id ? setOpenStep(null) : goTo(id)),
    });

    return (
        <section className="py-20 md:py-24 bg-rr-navy">
            <div className="max-w-3xl mx-auto px-6">
                <div className="text-center mb-10">
                    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="inline-flex items-center gap-2 bg-rr-pink/10 border border-rr-pink/30 rounded-full px-4 py-2 mb-6">
                        <span className="w-1.5 h-1.5 rounded-full bg-rr-pink animate-pulse" />
                        <span className="text-xs font-bold text-rr-pink uppercase tracking-widest">
                            {tier === 'early' ? `Early Bird prices end ${earlyEnds}` : 'Now booking'}
                        </span>
                    </motion.div>
                    <h2 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight mb-4">
                        Book Your <span className="text-rr-pink">Place</span>
                    </h2>
                    <p className="text-white/70 font-medium leading-relaxed">
                        27 March – 10 April 2027 at the Rajasthan Royals High Performance Centre, Nagpur. Book in a few minutes and pay securely with Stripe.
                    </p>
                    {lowest && !testKey && (
                        <p className="mt-5 inline-block rounded-2xl bg-white/10 border border-white/20 px-5 py-3 text-white font-bold" data-secure-from>
                            Secure the place today with <span className="text-rr-pink">{money(lowest.schedule[0].cents)}</span>
                            {lowestNext ? <span className="block text-sm text-white/70 font-medium">Nothing more to pay until {lowestNext}.{tier === 'early' && lowest.id === 'instalments' ? ' Locks in the Early Bird price.' : ''}</span> : null}
                        </p>
                    )}
                </div>

                {testKey && (
                    <p className="mb-6 rounded-xl bg-amber-300 text-rr-dark text-sm font-bold px-5 py-4" data-test-banner>
                        TEST MODE: this booking charges $1 (pay in full, kit $0). Fill it in as a family would and pay the $1 with a real card. The Prices section further down still shows the real prices.
                    </p>
                )}
                {cancelled && (
                    <p className="mb-6 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-medium px-5 py-4">
                        Payment wasn’t completed, so nothing was charged. You can book again below.
                    </p>
                )}

                <form onSubmit={submit} onFocusCapture={onFirstTouch} onClickCapture={onFirstTouch} noValidate className="bg-white rounded-2xl p-3 sm:p-6 md:p-8 space-y-3" data-booking-form>
                    {/* 1. How to pay: prices before any personal details */}
                    <Step {...stepProps('pay', 1, 'How you’ll pay')}>
                    <div data-error={!!errors.plan}>
                        <p className="text-sm text-rr-charcoal font-medium mb-4">
                            {isMember ? <b className="text-rr-pink">Member prices applied ($500 off every option).</b> : <>Prices for players new to the Academy. <b className="text-rr-pink">Academy members pay $500 less</b>: tick Member pricing in the next step.</>} Includes return flights, 13 nights at the centre, meals and coaching.
                            {tier === 'early' && ' Early Bird prices end 31 December 2026; from 1 January 2027, all prices go up by at least $500.'}
                        </p>
                        <div className="space-y-3" role="radiogroup" aria-label="Payment options">
                            {plans.map((p) => {
                                const on = planId === p.id;
                                const later = p.schedule.slice(1);
                                return (
                                    <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => { setPlanId(p.id); setErrors((x) => ({ ...x, plan: undefined })); }} data-plan={p.id}
                                        className={`w-full text-left rounded-xl border-2 p-5 transition-all ${on ? 'border-rr-pink bg-rr-pink/5' : `${errors.plan ? 'border-red-300' : 'border-slate-200'} bg-slate-50 hover:border-rr-pink/60`}`}>
                                        <span className="block text-sm font-black text-rr-dark uppercase tracking-wide">{p.label}</span>
                                        {/* $499 deposit (Andy, 16 Dec 2026). */}
                                        {p.id === 'instalments' && !testKey && (
                                            <span className="mt-1 inline-block rounded-full bg-rr-pink text-white text-[10px] font-black uppercase tracking-[0.15em] px-2.5 py-1" data-deposit-tag>
                                                Secure your spot for {money(p.schedule[0].cents)} · holds the Early Bird price
                                            </span>
                                        )}
                                        {p.tier === 'early' && p.id !== 'full' && !testKey && (
                                            <span className="mt-1 block text-xs font-bold text-rr-pink" data-same-price>Same price as paying in full</span>
                                        )}
                                        {p.freeKit && !testKey && <span className="mt-1 block text-xs font-bold text-rr-pink" data-free-kit-tag>Includes {FREE_KIT_LABEL}</span>}
                                        {testKey ? (
                                            <span className="block mt-1 text-xl font-black text-rr-dark tabular-nums">{headline(p.totalCents)}</span>
                                        ) : (
                                            // Both prices, always (Andy, 2 Dec 2026); the one that applies is highlighted.
                                            <span className="mt-2.5 grid grid-cols-2 gap-2">
                                                {[[false, 'New to the Academy'], [true, 'Academy member']].map(([m, lab]) => {
                                                    const pp = (m ? memberPlans : standardPlans).find((x) => x.id === p.id);
                                                    const applies = m === isMember;
                                                    return (
                                                        <span key={lab} className={`rounded-lg px-3 py-2 border ${applies ? (m ? 'bg-rr-pink text-white border-rr-pink' : 'bg-rr-dark text-white border-rr-dark') : (m ? 'bg-rr-pink/10 text-rr-pink border-rr-pink/20' : 'bg-white text-rr-dark border-slate-200')}`}>
                                                            <span className="block text-[10px] font-black uppercase tracking-widest opacity-80">{lab}</span>
                                                            <span className="block text-lg font-black tabular-nums leading-tight">{pp ? headline(pp.totalCents) : '—'}</span>
                                                        </span>
                                                    );
                                                })}
                                            </span>
                                        )}
                                        <span className="block text-xs text-rr-charcoal/75 font-medium mt-2 leading-relaxed">
                                            {!testKey && <b className="text-rr-dark">{isMember ? 'Member: ' : 'New to the Academy: '}</b>}
                                            {later.length === 0
                                                ? (testKey ? 'One payment today.' : 'One payment today. Prefer to spread it? Choose Zip, Afterpay or Klarna at checkout (subject to their approval).')
                                                : `${money(p.schedule[0].cents)} today, then ${later.map((x) => `${money(x.cents)} on ${dueLabel(x.due).replace(' 2027', '')}`).join(', ')} 2027. We’ll email you a payment link before each date.`}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <Err>{errors.plan}</Err>
                    </div>
                    {continueBtn('pay')}
                    </Step>

                    {/* 2. Player (and member pricing) */}
                    <Step {...stepProps('player', 2, 'The player')}>
                        <div className="space-y-4">
                            <Field id="hpc-player" title="Player’s full name" value={f.player_name} onChange={set('player_name')} error={errors.player_name} placeholder="First and last name" autoComplete="off" hint="Spelt exactly as in the player portal, so we can check member pricing." />
                            <div data-error={!!errors.player_dob}>
                                <DateOfBirthInput value={f.player_dob} onChange={set('player_dob')} required />
                                {age !== null && age >= MIN_AGE && <p className={helper}>{age} on 27 March 2027.</p>}
                                <Err>{errors.player_dob}</Err>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field id="hpc-club" title="Club" optional value={f.player_club} onChange={set('player_club')} placeholder="e.g. Kingston Hawthorn CC" />
                                <Field id="hpc-medical" title="Medical or dietary needs" optional value={f.medical_notes} onChange={set('medical_notes')} placeholder="Allergies, conditions, medication" />
                            </div>
                        </div>

                    {/* Member pricing */}
                    <div data-error={!!errors.member} className="mt-6 pt-5 border-t border-slate-100">
                        <p className={label}>Member pricing</p>
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input type="checkbox" className="mt-1 w-5 h-5 accent-rr-pink shrink-0" checked={claimed} onChange={(e) => { setClaimed(e.target.checked); setErrors((x) => ({ ...x, member: undefined })); }} />
                            <span className="text-sm text-rr-charcoal font-medium leading-relaxed">
                                {firstName === 'the player' ? 'The player' : firstName} did the <b>Elite Program</b>, <b>Power Game Pre-Season</b> or the <b>Nagpur High Performance Camp</b> in 2026, or is in one of our <b>Performance Squads</b> now. Members save $500.
                            </span>
                        </label>
                        {claimed && (
                            <div className="mt-4 ml-8">
                                {member.state === 'yes' ? (
                                    <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-bold px-4 py-2" data-member="yes">
                                        <Check className="w-4 h-4" /> Member found. Member prices applied.
                                    </p>
                                ) : (
                                    <>
                                        <button type="button" onClick={checkMember} disabled={member.state === 'checking'} className="inline-flex items-center gap-2 rounded-full border-2 border-rr-pink text-rr-pink hover:bg-rr-pink hover:text-white text-xs font-black uppercase tracking-widest px-5 py-2.5 transition-colors disabled:opacity-60">
                                            {member.state === 'checking' && <Loader2 className="w-4 h-4 animate-spin" />}
                                            Check membership
                                        </button>
                                        {member.state === 'no' && (
                                            <p role="alert" className="text-sm text-red-600 font-medium mt-3" data-member="no">
                                                We couldn’t find {firstName} in our member records. Check the name is spelt exactly as in the player portal and the date of birth is right. Still stuck? Text us on 0421 261 825.
                                            </p>
                                        )}
                                        {member.state === 'error' && <p role="alert" className="text-sm text-red-600 font-medium mt-3">{member.message || 'We couldn’t check just now. Please try again.'}</p>}
                                    </>
                                )}
                                <Err>{errors.member}</Err>
                            </div>
                        )}
                    </div>
                    {continueBtn('player')}
                    </Step>

                    {/* 3. Kit: a proper kit order (Andy, 2 Dec 2026), folded until they get there */}
                    <Step {...stepProps('kit', 3, 'Royals training kit')}>
                        <ITKitOrder
                            freeKit={Boolean(plan?.freeKit)}
                            value={kit}
                            onChange={(k) => { setKit(k); setErrors((e) => ({ ...e, kit: undefined })); }}
                            playerFirst={firstName === 'the player' ? '' : firstName}
                            errors={errors}
                            testMode={Boolean(testKey)}
                        />
                    {continueBtn('kit')}
                    </Step>

                    {/* 4. Parent */}
                    <Step {...stepProps('parent', 4, 'Parent or guardian')}>
                        <div className="space-y-4">
                            <Field id="hpc-parent" title="Full name" value={f.parent_name} onChange={set('parent_name')} error={errors.parent_name} autoComplete="name" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field id="hpc-email" title="Email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@email.com" />
                                <Field id="hpc-phone" title="Mobile" type="tel" value={f.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="0412 345 678" />
                            </div>
                            <p className={helper}>Players travel with Academy coaches; parents do not travel on the tour.</p>
                            <HeardQuestion value={heard} onChange={setHeard} labelClass={label} inputClass={inputCls()} />
                        </div>
                    {continueBtn('parent')}
                    </Step>

                    {/* 5. Agreements */}
                    <Step {...stepProps('agree', 5, 'Agreements')}>
                        <GovernanceConsents value={consents} onChange={setConsents} errors={errors} />
                        <div id="consent-tour-terms" data-error={!!errors.accept_tour_terms}>
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input type="checkbox" className="mt-0.5 w-5 h-5 accent-rr-pink shrink-0" checked={tourTerms} onChange={(e) => { setTourTerms(e.target.checked); setErrors((x) => ({ ...x, accept_tour_terms: undefined })); }} />
                                <span className="text-sm text-rr-charcoal font-medium leading-relaxed">
                                    I agree to the <a href={TERMS_ROUTE} target="_blank" rel="noopener noreferrer" className="text-rr-pink hover:underline font-bold">tour terms and conditions</a>, including that payments are non-refundable (except where the law requires), the price is fixed when I book, travel insurance covering cricket is compulsory, and any later payments are due by the dates shown.
                                </span>
                            </label>
                            <Err>{errors.accept_tour_terms}</Err>
                        </div>
                    {continueBtn('agree', 'Review and pay')}
                    </Step>

                    {/* Summary + pay */}
                    <div className="rounded-2xl bg-rr-dark text-white p-5 md:p-7 !mt-5" data-summary>
                        <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-4">Your booking</p>
                        {plan ? (
                            <ul className="space-y-2 text-sm font-medium">
                                <li className="flex justify-between gap-4"><span>Tour, {plan.label.toLowerCase()}{isMember ? ' (member)' : ''}</span><span className="tabular-nums">{money(plan.totalCents)}</span></li>
                                {plan.freeKit && <li className="flex justify-between gap-4" data-free-kit-summary><span>Training shirt, shorts and cap</span><span>Included</span></li>}
                                {lines.length > 0
                                    ? <li className="flex justify-between gap-4"><span>Royals training kit (player price)</span><span className="tabular-nums">{money(kitCents)}</span></li>
                                    : <li className="flex justify-between gap-4 text-white/70"><span>{plan.freeKit ? 'Extra training kit' : 'Royals training kit'}</span><span>Pay later, before the tour</span></li>}
                                <li className="flex justify-between gap-4 pt-3 mt-1 border-t border-white/15 text-lg font-black"><span>Pay today</span><span className="tabular-nums" data-due-today>{money(plan.schedule[0].cents + kitCents)}</span></li>
                                {plan.schedule.slice(1).map((s) => (
                                    <li key={s.due} className="flex justify-between gap-4 text-white/70"><span>{dueLabel(s.due)}</span><span className="tabular-nums">{money(s.cents)}</span></li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-white/70 font-medium">Choose how you’d like to pay to see your total.</p>
                        )}
                        {formError && <p role="alert" className="mt-5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-100 text-sm font-medium px-4 py-3">{formError}</p>}
                        {/* The pay button appears once every step is done, so nobody presses it on an empty form. */}
                        {pendingStep ? (
                            <p className="mt-5 text-sm text-white/70 font-medium" data-pay-pending>Complete the steps above, then pay here.</p>
                        ) : (
                            <button type="submit" disabled={busy} data-cta="hpc-book-pay"
                                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-wider text-sm sm:text-base px-6 py-4 rounded-full transition-all disabled:opacity-60 whitespace-nowrap">
                                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-4 h-4" />}
                                {busy ? 'Opening payment…' : 'Continue to payment'}
                            </button>
                        )}
                        <p className="mt-3 text-center text-xs text-white/55 font-medium">Payments by Stripe. Tour operated by Whitewall Sport Tours.</p>
                    </div>
                </form>
            </div>
        </section>
    );
};

export default ITBookingForm;
