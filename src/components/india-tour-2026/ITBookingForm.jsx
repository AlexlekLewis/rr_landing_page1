import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Ruler, Check, Loader2, Lock } from 'lucide-react';
import DateOfBirthInput from '../DateOfBirthInput';
import GovernanceConsents from '../shared/GovernanceConsents';
import UniformSizeGuideModal from '../power-game/UniformSizeGuideModal';
import { EMPTY_CONSENTS, consentErrors, consentColumns } from '../../lib/governance';
import {
    plansFor, priceTier, kitErrors, kitLines, kitTotalCents, money, headline, dueLabel,
    SHIRT_SIZES, SHORTS_SIZE_LABELS, EMPTY_KIT, KIT_PRICES, TERMS_ROUTE, EARLY_BIRD_ENDS,
} from '../../lib/hpcCamp2027';

// HPC Camp 2027 booking (Andy, 2 Dec 2026: "start selling"). One form, one payment:
//   player → member check → how to pay → compulsory kit → parent → agreements → summary → Stripe.
// The browser only SHOWS prices; api/hpc-camp-book.js decides and charges them (same rules,
// src/lib/hpcCamp2027.js). Governance boxes per CLAUDE.md; kit per Andy (compulsory, 3 shirts,
// 2 shorts, 1 cap, less what they own). No caps on places shown, ever.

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
const heading = 'text-base font-black text-rr-dark uppercase tracking-widest mb-5 pb-3 border-b border-slate-100';
const inputCls = (err) =>
    `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-sm placeholder-slate-400`;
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

const EMPTY = { player_name: '', player_dob: '', player_club: '', medical_notes: '', parent_name: '', email: '', phone: '' };

const ITBookingForm = ({ onTrack }) => {
    // For the daily report: who starts the form, and who presses pay (api/hpc-camp-daily-report.js).
    const started = useRef(false);
    const track = (type, data) => { try { onTrack?.(type, { form: 'hpc-camp-2027', ...data }); } catch { /* never blocks */ } };
    const onFirstTouch = () => { if (!started.current) { started.current = true; track('form_start'); } };
    const [f, setF] = useState(EMPTY);
    const [kit, setKit] = useState(EMPTY_KIT);
    const [consents, setConsents] = useState(EMPTY_CONSENTS);
    const [tourTerms, setTourTerms] = useState(false);
    const [claimed, setClaimed] = useState(false);
    const [member, setMember] = useState({ state: 'idle' }); // idle | checking | yes | no | error
    const [planId, setPlanId] = useState('');
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState('');
    const [guide, setGuide] = useState(false);
    const cancelled = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('cancelled') === '1';
    // Private $1 end-to-end test link: /tours?test=<key> (checked by the server).
    const testKey = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('test') || '' : '';

    const isMember = claimed && member.state === 'yes';
    const tier = priceTier();
    // Test link: show exactly what the server charges (pay in full, $1, kit $0).
    const plans = useMemo(() => {
        const all = plansFor({ member: isMember });
        if (!testKey) return all;
        return all.filter((p) => p.id === 'full').map((p) => ({ ...p, label: `${p.label} (TEST)`, totalCents: 100, schedule: [{ due: null, cents: 100 }] }));
    }, [isMember, testKey]);
    const plan = plans.find((p) => p.id === planId) || null;
    const lines = kitLines(kit, isMember).map((l) => (testKey ? { ...l, unitCents: 0, totalCents: 0 } : l));
    const kitCents = kitTotalCents(lines);
    const age = ageOn(f.player_dob, TOUR_START);

    // A changed name or date of birth needs a fresh member check.
    useEffect(() => { setMember({ state: 'idle' }); }, [f.player_name, f.player_dob]);
    useEffect(() => { if (planId && !plan) setPlanId(''); }, [planId, plan]);

    const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })); };
    const setK = (k) => (v) => { setKit((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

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
        Object.assign(e, kitErrors(kit));
        if (!f.parent_name.trim()) e.parent_name = 'Please enter a parent or guardian’s name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email.';
        if (f.phone.replace(/\D/g, '').length < 8) e.phone = 'Please enter a mobile number.';
        Object.assign(e, consentErrors(consents));
        if (!tourTerms) e.accept_tour_terms = 'Please agree to the tour terms and conditions.';
        return e;
    };

    const submit = async (ev) => {
        ev.preventDefault();
        setFormError('');
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) {
            // Say so beside the button too, then take them to the first thing to fix (consent
            // boxes show their message under the box, so jump to the box itself).
            setFormError('Please complete the items highlighted above.');
            setTimeout(() => {
                const consentKey = Object.keys(e).find((k) => k.startsWith('accept_'));
                const first = document.querySelector('[data-error="true"]')
                    || (consentKey && document.getElementById(consentKey === 'accept_tour_terms' ? 'consent-tour-terms' : `consent-${consentKey}`));
                first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 50);
            return;
        }
        setBusy(true);
        track('form_submit', { plan: plan.id, member: isMember });
        try {
            if (!testKey) try { window.fbq?.('track', 'InitiateCheckout', { content_name: 'HPC Camp 2027', value: (plan.schedule[0].cents + kitCents) / 100, currency: 'AUD' }); } catch { /* never blocks */ }
            const r = await fetch('/api/hpc-camp-book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    member_claimed: claimed,
                    plan: plan.id,
                    kit,
                    consents: consentColumns(consents),
                    accept_tour_terms: tourTerms,
                    source: testKey ? 'test-link' : window.location.search.slice(0, 300),
                    ...(testKey ? { test_key: testKey } : {}),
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

                <form onSubmit={submit} onFocusCapture={onFirstTouch} onPointerDownCapture={onFirstTouch} noValidate className="bg-white rounded-2xl p-6 sm:p-8 md:p-10 space-y-10" data-booking-form>
                    {/* 1. Player */}
                    <div>
                        <h3 className={heading}>The Player</h3>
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
                    </div>

                    {/* 2. Member pricing */}
                    <div data-error={!!errors.member}>
                        <h3 className={heading}>Member Pricing</h3>
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input type="checkbox" className="mt-1 w-5 h-5 accent-rr-pink shrink-0" checked={claimed} onChange={(e) => { setClaimed(e.target.checked); setErrors((x) => ({ ...x, member: undefined })); }} />
                            <span className="text-sm text-rr-charcoal font-medium leading-relaxed">
                                {firstName === 'the player' ? 'The player has' : `${firstName} has`} been in the <b>T20 Elite Program</b> or <b>Power Game Pre-Season</b>, or is a currently paid-up <b>Performance Squads</b> member. Members save $500.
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

                    {/* 3. How to pay */}
                    <div data-error={!!errors.plan}>
                        <h3 className={heading}>How Would You Like To Pay?</h3>
                        <p className="text-sm text-rr-charcoal font-medium -mt-2 mb-4">
                            {isMember ? 'Member prices.' : 'Standard prices.'} Includes return flights, 14 nights at the centre, meals and coaching.
                            {tier === 'early' && ' Early Bird prices end 31 December 2026; from 1 January 2027, all prices go up by at least $500.'}
                        </p>
                        <div className="space-y-3" role="radiogroup" aria-label="Payment options">
                            {plans.map((p) => {
                                const on = planId === p.id;
                                const later = p.schedule.slice(1);
                                return (
                                    <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => { setPlanId(p.id); setErrors((x) => ({ ...x, plan: undefined })); }} data-plan={p.id}
                                        className={`w-full text-left rounded-xl border-2 p-5 transition-all ${on ? 'border-rr-pink bg-rr-pink/5' : `${errors.plan ? 'border-red-300' : 'border-slate-200'} bg-slate-50 hover:border-rr-pink/60`}`}>
                                        <span className="flex items-baseline justify-between gap-4">
                                            <span className="text-sm font-black text-rr-dark uppercase tracking-wide">{p.label}</span>
                                            <span className="text-xl font-black text-rr-dark tabular-nums">{headline(p.totalCents)}</span>
                                        </span>
                                        <span className="block text-xs text-rr-charcoal/75 font-medium mt-1.5 leading-relaxed">
                                            {later.length === 0
                                                ? 'One payment today.'
                                                : `${money(p.schedule[0].cents)} today, then ${later.length === 1 ? money(later[0].cents) : `${later.length} payments of ${money(later[0].cents)}`} on ${later.map((x) => dueLabel(x.due).replace(' 2027', '')).join(', ')} 2027, taken automatically.`}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <Err>{errors.plan}</Err>
                    </div>

                    {/* 4. Kit */}
                    <div>
                        <h3 className={heading}>Royals Training Kit</h3>
                        <p className="text-sm text-rr-charcoal font-medium -mt-2 mb-5 leading-relaxed">
                            Full Royals kit every day is compulsory: at least <b>3 training shirts, 2 training shorts and 1 cap</b>. Tell us what {firstName === 'the player' ? 'they' : firstName} already {firstName === 'the player' ? 'have' : 'has'} and we’ll add the rest
                            {isMember ? ' at the player price.' : ' at the shop price (members pay the player price).'}{' '}
                            <button type="button" onClick={() => setGuide(true)} className="inline-flex items-center gap-1 text-rr-pink font-bold hover:underline"><Ruler className="w-3.5 h-3.5" />Size guide</button>
                        </p>
                        <div className="space-y-6">
                            <div data-error={!!(errors.shirtsOwned || errors.shirtSize)}>
                                <p id="hpc-shirts" className={label}>Training shirts they already have <span className="text-rr-pink">*</span></p>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Count id="hpc-shirts" value={kit.shirtsOwned} max={3} onChange={setK('shirtsOwned')} error={errors.shirtsOwned} />
                                    {kit.shirtsOwned !== null && kit.shirtsOwned < 3 && (
                                        <div className="w-44"><SizeSelect id="hpc-shirt-size" value={kit.shirtSize} options={SHIRT_SIZES} onChange={setK('shirtSize')} error={errors.shirtSize} placeholder="Shirt size…" /></div>
                                    )}
                                </div>
                                <Err>{errors.shirtsOwned || errors.shirtSize}</Err>
                            </div>
                            <div data-error={!!(errors.shortsOwned || errors.shortsSize)}>
                                <p id="hpc-shorts" className={label}>Training shorts they already have <span className="text-rr-pink">*</span></p>
                                <div className="flex flex-wrap items-center gap-3">
                                    <Count id="hpc-shorts" value={kit.shortsOwned} max={2} onChange={setK('shortsOwned')} error={errors.shortsOwned} />
                                    {kit.shortsOwned !== null && kit.shortsOwned < 2 && (
                                        <div className="w-44"><SizeSelect id="hpc-shorts-size" value={kit.shortsSize} options={SHORTS_SIZE_LABELS} onChange={setK('shortsSize')} error={errors.shortsSize} placeholder="Shorts size…" /></div>
                                    )}
                                </div>
                                <Err>{errors.shortsOwned || errors.shortsSize}</Err>
                            </div>
                            <div data-error={!!errors.capOwned}>
                                <p className={label}>Already has a Royals Academy cap? <span className="text-rr-pink">*</span></p>
                                <div className="flex gap-2">
                                    {[['Yes', true], ['No', false]].map(([t, v]) => (
                                        <button key={t} type="button" aria-pressed={kit.capOwned === v} onClick={() => setK('capOwned')(v)}
                                            className={`px-6 h-11 rounded-xl border-2 text-sm font-black transition-colors ${kit.capOwned === v ? 'border-rr-pink bg-rr-pink text-white' : `${errors.capOwned ? 'border-red-300' : 'border-slate-200'} bg-slate-50 text-rr-dark hover:border-rr-pink/60`}`}>{t}</button>
                                    ))}
                                </div>
                                <Err>{errors.capOwned}</Err>
                            </div>
                            {Object.keys(kitErrors(kit)).length === 0 && (
                                <div className="rounded-xl bg-slate-50 border border-slate-200 px-5 py-4 text-sm" data-kit-summary>
                                    {lines.length ? (
                                        <ul className="space-y-1">
                                            {lines.map((l) => (
                                                <li key={l.key} className="flex justify-between gap-4 text-rr-charcoal font-medium">
                                                    <span>{l.qty} × {l.name}{l.size ? `, size ${l.size}` : ''}</span>
                                                    <span className="tabular-nums">{money(l.totalCents)}</span>
                                                </li>
                                            ))}
                                            <li className="flex justify-between gap-4 pt-2 mt-2 border-t border-slate-200 font-black text-rr-dark"><span>Kit, paid today</span><span className="tabular-nums">{money(kitCents)}</span></li>
                                        </ul>
                                    ) : (
                                        <p className="font-bold text-rr-dark">Great, {firstName === 'the player' ? 'they have' : `${firstName} has`} the full kit. Nothing to add.</p>
                                    )}
                                </div>
                            )}
                            <p className={helper}>
                                Player price: shirt {money(KIT_PRICES.member.shirt)}, shorts {money(KIT_PRICES.member.shorts)}, cap {money(KIT_PRICES.member.cap)}. Shop price: shirt {money(KIT_PRICES.standard.shirt)}, shorts {money(KIT_PRICES.standard.shorts)}, cap {money(KIT_PRICES.standard.cap)}.
                            </p>
                        </div>
                    </div>

                    {/* 5. Parent */}
                    <div>
                        <h3 className={heading}>Parent Or Guardian</h3>
                        <div className="space-y-4">
                            <Field id="hpc-parent" title="Full name" value={f.parent_name} onChange={set('parent_name')} error={errors.parent_name} autoComplete="name" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field id="hpc-email" title="Email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@email.com" />
                                <Field id="hpc-phone" title="Mobile" type="tel" value={f.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="0412 345 678" />
                            </div>
                            <p className={helper}>Players travel with Academy coaches; parents do not travel on the tour.</p>
                        </div>
                    </div>

                    {/* 6. Agreements */}
                    <div>
                        <h3 className={heading}>Agreements &amp; Consent</h3>
                        <GovernanceConsents value={consents} onChange={setConsents} errors={errors} />
                        <div id="consent-tour-terms" data-error={!!errors.accept_tour_terms}>
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input type="checkbox" className="mt-0.5 w-5 h-5 accent-rr-pink shrink-0" checked={tourTerms} onChange={(e) => { setTourTerms(e.target.checked); setErrors((x) => ({ ...x, accept_tour_terms: undefined })); }} />
                                <span className="text-sm text-rr-charcoal font-medium leading-relaxed">
                                    I agree to the <a href={TERMS_ROUTE} target="_blank" rel="noopener noreferrer" className="text-rr-pink hover:underline font-bold">tour terms and conditions</a>, including that payments are non-refundable (except where the law requires), the price is fixed when I book, kit and travel insurance covering cricket are compulsory, and later payments are taken from my card on the dates shown.
                                </span>
                            </label>
                            <Err>{errors.accept_tour_terms}</Err>
                        </div>
                    </div>

                    {/* 7. Summary + pay */}
                    <div className="rounded-2xl bg-rr-dark text-white p-6 md:p-7" data-summary>
                        <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-4">Your booking</p>
                        {plan ? (
                            <ul className="space-y-2 text-sm font-medium">
                                <li className="flex justify-between gap-4"><span>Tour, {plan.label.toLowerCase()}{isMember ? ' (member)' : ''}</span><span className="tabular-nums">{money(plan.totalCents)}</span></li>
                                {lines.length > 0 && <li className="flex justify-between gap-4"><span>Royals training kit</span><span className="tabular-nums">{money(kitCents)}</span></li>}
                                <li className="flex justify-between gap-4 pt-3 mt-1 border-t border-white/15 text-lg font-black"><span>Pay today</span><span className="tabular-nums" data-due-today>{money(plan.schedule[0].cents + kitCents)}</span></li>
                                {plan.schedule.slice(1).map((s) => (
                                    <li key={s.due} className="flex justify-between gap-4 text-white/70"><span>{dueLabel(s.due)}</span><span className="tabular-nums">{money(s.cents)}</span></li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-white/70 font-medium">Choose how you’d like to pay to see your total.</p>
                        )}
                        {formError && <p role="alert" className="mt-5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-100 text-sm font-medium px-4 py-3">{formError}</p>}
                        <button type="submit" disabled={busy} data-cta="hpc-book-pay"
                            className="mt-6 w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-all disabled:opacity-60">
                            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-4 h-4" />}
                            {busy ? 'Opening secure payment…' : 'Continue to secure payment'}
                        </button>
                        <p className="mt-3 text-center text-xs text-white/55 font-medium">Payments by Stripe. Tour operated by Whitewall Sport Tours.</p>
                    </div>
                </form>
            </div>
            <UniformSizeGuideModal open={guide} onClose={() => setGuide(false)} />
        </section>
    );
};

export default ITBookingForm;
