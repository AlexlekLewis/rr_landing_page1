import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import GovernanceConsents from '../shared/GovernanceConsents';
import TrainingShirtStep from '../shared/TrainingShirtStep';
import { EMPTY_CONSENTS, consentErrors, consentColumns } from '../../lib/governance';
import { EMPTY_SHIRT, shirtError, needsShirt, suggestedSize, TRAINING_SHIRT } from '../../lib/kit/trainingShirt';
import { SMS_NUMBER, SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';
import { getAttribution } from '../../lib/attribution';
import { REP_GROUPS, CLUB_GROUPS, clearsFloor } from '../power-game/apply/levels';
import { MEMBER_DEFINITION,
    plansFor, isOpen, earlyBirdLive, money, dueLabel, instalmentLine, VENUES, venueName, weekdaysFor, weekendOptionsFor, weekendKey, preferenceLine, PREFERENCE_PROMISE, PREFERENCE_RULE, PROGRAM_NAME,
    MEMBER_PRICE, MEMBER_LABEL, PRICE, COACHING_HOURS, perHour,
    SHIRT_SIZE_LABELS, SHORTS_SIZE_LABELS, MIN_AGE, MAX_AGE, isAdult, STANDARD,
} from '../../lib/eliteProgram2027';
import { HEARD, CTA } from './eliteData';
import { centreFromUrl, scrollToFormSoon } from '../../lib/centreParam';
import useMember from './useMember';

// ─────────────────────────────────────────────────────────────
// ELITE PROGRAM 2027 sign-up: participant → contact → cricket profile and playing standard →
// venue → how you pay → kit → agreements. Ages 10 to 25: 18 and over book for themselves,
// under 18 a parent or guardian books (Andy, 4 Dec 2026).
//
// The browser only SHOWS prices; api/elite-program-book.js decides and charges them (same
// rules, src/lib/eliteProgram2027.js). Pay in full: $2,995 plus a free cap, training shirt
// and training shorts. Instalments: $499 deposit, then monthly payments to 1 June 2027.
// The four governance boxes and the training shirt step block the form (CLAUDE.md); the
// answers are saved with the booking by the server (consentColumns, shirt tag).
// ─────────────────────────────────────────────────────────────

const EMPTY = {
    parent_name: '', email: '', phone: '', player_first_name: '', player_last_name: '',
    player_age: '', club: '', venue: '', preferred_session: '', preferred_weekend: '', member_program: '', plan: '', heard: '', free_shirt_size: '', shorts_size: '',
    rep_level_code: '', club_grade_code: '', rep_history: '', profile_link: '',
};

const labelOf = (groups, code) => groups.flatMap((g) => g.options).find((o) => o.code === code)?.label || '';

const input = (err) => `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink text-sm`;
const Label = ({ htmlFor, children }) => <label htmlFor={htmlFor} className="mb-2 block text-xs font-black uppercase tracking-widest text-rr-dark">{children}</label>;
const Err = ({ msg }) => (msg ? <p className="mt-1 text-xs font-medium text-red-500">{msg}</p> : null);
const Legend = ({ children }) => <h3 className="mb-5 text-base font-black uppercase tracking-widest text-rr-dark">{children}</h3>;

const Choice = ({ on, error, children, ...p }) => (
    <label className={`block cursor-pointer rounded-xl border-2 px-4 py-3 transition-colors ${on ? 'border-rr-pink bg-rr-pink/5' : error ? 'border-red-300' : 'border-slate-200 hover:border-rr-pink/50'}`}>
        <input type="radio" className="sr-only" checked={on} {...p} />
        {children}
    </label>
);

const EliteForm = () => {
    const { member, code: memberCode } = useMember();
    const plans = useMemo(() => plansFor(undefined, { member }), [member]);
    const rootRef = useRef(null);
    const linkedVenue = () => { const c = centreFromUrl(); return VENUES.some((v) => v.slug === c) ? c : ''; };
    const [f, setF] = useState(() => ({ ...EMPTY, venue: linkedVenue() }));
    useEffect(() => { if (linkedVenue()) scrollToFormSoon(rootRef.current); }, []);
    const [shirt, setShirt] = useState(EMPTY_SHIRT);
    const [consents, setConsents] = useState(EMPTY_CONSENTS);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [busy, setBusy] = useState(false);
    const [standardOk, setStandardOk] = useState(false);
    const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

    const plan = plans.find((p) => p.id === f.plan) || null;
    const ageNum = parseInt(f.player_age, 10);
    const ageKnown = ageNum >= MIN_AGE && ageNum <= MAX_AGE;
    const adult = ageKnown && isAdult(ageNum);
    const full = plan?.id === 'full';
    const shirtCents = plan && !full && needsShirt(shirt) ? Math.round(TRAINING_SHIRT.price * 100) : 0;
    const dueToday = plan ? plan.schedule[0].cents + shirtCents : 0;
    const later = plan ? plan.schedule.slice(1) : [];

    const choosePlan = (id) => setF((s) => ({
        ...s,
        plan: id,
        // Pre-fill the free kit sizes from the shirt answer or the player's age.
        free_shirt_size: s.free_shirt_size || (needsShirt(shirt) ? shirt.size : '') || suggestedSize(s.player_age) || '',
    }));

    const validate = () => {
        const e = {};
        if (!f.parent_name.trim()) e.parent_name = adult ? 'Please enter your name.' : 'Please enter the parent or guardian’s name.';
        if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Please enter a valid email.';
        if (f.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a mobile number.';
        if (!f.player_first_name.trim()) e.player_first_name = 'Please enter the participant’s first name.';
        if (!f.player_last_name.trim()) e.player_last_name = 'Please enter the participant’s last name.';
        if (!ageKnown) e.player_age = `The Elite Program is for participants aged ${MIN_AGE} to ${MAX_AGE}.`;
        if (!f.club.trim()) e.club = 'Please enter the participant’s current club.';
        if (!f.club_grade_code) e.club_grade = 'Please choose the highest club grade played.';
        if (!standardOk) e.accept_playing_standard = 'Please confirm you understand the playing standard.';
        if (!f.venue) e.venue = 'Please choose a venue.';
        else {
            if (!f.preferred_session) e.preferred_session = 'Please choose your preferred weeknight.';
            if (!f.preferred_weekend) e.preferred_weekend = 'Please choose your preferred weekend session.';
        }
        if (member && !f.member_program.trim()) e.member_program = 'Please tell us which Royals Academy program the participant has done.';
        if (!plan) e.plan = 'Please choose how you’d like to pay.';
        const s = shirtError(shirt);
        if (s) e.shirt = s;
        if (full && !SHIRT_SIZE_LABELS.includes(f.free_shirt_size)) e.free_shirt_size = 'Please choose a shirt size for the free kit.';
        if (full && !SHORTS_SIZE_LABELS.includes(f.shorts_size)) e.shorts_size = 'Please choose a shorts size for the free kit.';
        return { ...e, ...consentErrors(consents, { adult }) };
    };

    const submit = async (ev) => {
        ev.preventDefault();
        setFormError('');
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) {
            setTimeout(() => document.querySelector('[data-elite-form] .text-red-500')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
            return;
        }
        setBusy(true);
        try {
            try { window.fbq?.('track', 'InitiateCheckout', { content_name: PROGRAM_NAME, value: dueToday / 100, currency: 'AUD' }); } catch { /* never blocks */ }
            const a = getAttribution();
            const r = await fetch('/api/elite-program-book', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    preferred_weekend: f.preferred_weekend.split(':')[1] || '',
                    preferred_weekend_venue: f.preferred_weekend.split(':')[0] || '',
                    member_code: member ? memberCode : '',
                    rep_level: labelOf(REP_GROUPS, f.rep_level_code),
                    club_grade: labelOf(CLUB_GROUPS, f.club_grade_code),
                    meets_standard: clearsFloor(f.rep_level_code) || clearsFloor(f.club_grade_code),
                    accept_playing_standard: standardOk,
                    shirt,
                    consents: consentColumns(consents),
                    source: window.location.search.slice(0, 300),
                    attribution: { utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_content: a.utm_content, utm_term: a.utm_term, fbclid: a.fbclid, fbc: a.fbc, fbp: a.fbp },
                }),
            });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.url) {
                if (j.errors) setErrors(j.errors);
                setFormError(j.error || 'Something went wrong. Please try again.');
                setBusy(false);
                return;
            }
            try { sessionStorage.setItem('elite_program_booking', JSON.stringify({ id: j.id, player: f.player_first_name, dueToday })); } catch { /* ignore */ }
            window.location.href = j.url;
        } catch {
            setFormError('We couldn’t reach the payment page. Please check your connection and try again.');
            setBusy(false);
        }
    };

    const summary = (
        <aside className="rounded-3xl border border-white/20 bg-rr-navy/80 p-6 text-white sm:p-7" data-summary>
            <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">Your booking</p>
            {!plan ? (
                <p className="mt-4 text-sm font-semibold text-white/80">Choose how you’d like to pay to see your total.</p>
            ) : (
                <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                        <dt className="font-semibold">{PROGRAM_NAME}{plan.memberRate ? ` · ${MEMBER_LABEL}` : ''}{full ? ', paid in full' : ''}</dt>
                        <dd className="font-black tabular-nums">{money(plan.totalCents)}</dd>
                    </div>
                    {f.venue && <div className="flex justify-between gap-4 text-white/75"><dt>Preferred venue</dt><dd className="text-right font-semibold">{venueName(f.venue)}</dd></div>}
                    {(f.preferred_session || f.preferred_weekend) && <div className="flex justify-between gap-4 text-white/75"><dt>Preferred sessions</dt><dd className="text-right font-semibold">{preferenceLine({ venue: f.venue, preferred_session: f.preferred_session, preferred_weekend: f.preferred_weekend.split(':')[1], preferred_weekend_venue: f.preferred_weekend.split(':')[0] })}</dd></div>}
                    {full && <div className="flex justify-between gap-4 text-white/75"><dt>Cap, training shirt and shorts</dt><dd className="font-semibold text-rr-light-pink">Free</dd></div>}
                    {!full && shirt.has === 'no' && (
                        <div className="flex justify-between gap-4">
                            <dt className="font-semibold">Training shirt{shirt.size ? `, size ${String(shirt.size).split(' ')[0]}` : ''}</dt>
                            <dd className="font-black tabular-nums">{money(shirtCents)}</dd>
                        </div>
                    )}
                    {!full && shirt.has === 'yes' && <div className="flex justify-between gap-4 text-white/75"><dt>Training shirt</dt><dd className="font-semibold">Already has one</dd></div>}
                    <div className="flex justify-between gap-4 border-t border-white/20 pt-4 text-base">
                        <dt className="font-black uppercase tracking-wider">Pay today</dt>
                        <dd className="font-black tabular-nums">{money(dueToday)} <span className="text-xs font-bold text-white/70">incl. GST</span></dd>
                    </div>
                    {later.map((s) => (
                        <div key={s.due} className="flex justify-between gap-4 text-white/75"><dt>{dueLabel(s.due)}</dt><dd className="font-semibold tabular-nums">{money(s.cents)}</dd></div>
                    ))}
                </dl>
            )}
            <p className="mt-4 text-xs font-medium text-white/60">Questions before you book? Text us on <a className="underline" href={`sms:${SMS_NUMBER}`}>{SMS_DISPLAY}</a> or email <a className="underline" href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a>.</p>
        </aside>
    );

    if (!isOpen()) {
        return (
            <section ref={rootRef} className="bg-rr-dark py-20 sm:py-28" data-elite-form>
                <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
                    <h2 className="text-4xl font-black uppercase text-white">Bookings have closed</h2>
                    <p className="mt-4 text-base font-semibold text-white/80">Email <a className="underline" href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a> and we’ll let you know about the next intake.</p>
                </div>
            </section>
        );
    }

    return (
        <section ref={rootRef} className="bg-rr-dark py-20 sm:py-28" data-elite-form>
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-rr-pink">Sign up</p>
                <h2 className="mt-4 text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">{CTA}</h2>
                <p className="mt-4 max-w-xl text-base font-semibold text-white/80">
                    {member ? `${MEMBER_LABEL}: ${money(MEMBER_PRICE * 100)} for Royals Academy members (${money(PRICE * 100)} after 31 December). ` : earlyBirdLive() ? 'Early bird offer: the 2026 price of $2,995 for 2027. ' : `${money(PRICE * 100)} incl. GST, which is ${perHour(PRICE)} an hour for ${COACHING_HOURS} hours of coaching. `}Pay in full and get a free cap, training shirt and shorts, or secure your spot for $499 and pay the rest monthly to June. For participants aged {MIN_AGE} to {MAX_AGE} who meet the program&apos;s playing standard.
                </p>

                <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
                    <form onSubmit={submit} noValidate className="rounded-3xl bg-white p-6 sm:p-10">
                        <Legend>1. Participant</Legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div><Label htmlFor="ep_first">First name *</Label><input id="ep_first" value={f.player_first_name} onChange={set('player_first_name')} className={input(errors.player_first_name)} /><Err msg={errors.player_first_name} /></div>
                            <div><Label htmlFor="ep_last">Last name *</Label><input id="ep_last" value={f.player_last_name} onChange={set('player_last_name')} className={input(errors.player_last_name)} /><Err msg={errors.player_last_name} /></div>
                            <div><Label htmlFor="ep_age">Age at April 2027 *</Label><input id="ep_age" inputMode="numeric" value={f.player_age} onChange={set('player_age')} className={input(errors.player_age)} /><Err msg={errors.player_age} /><p className="mt-1 text-xs font-medium text-slate-500">Ages {MIN_AGE} to {MAX_AGE}.</p></div>
                        </div>

                        <div className="mt-10"><Legend>2. {adult ? 'Your contact details' : 'Parent or guardian'}</Legend></div>
                        <p className="-mt-3 mb-4 text-xs font-medium text-slate-500">{adult ? 'Participants 18 and over book for themselves.' : 'Participants under 18 are booked by a parent or guardian.'}</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2"><Label htmlFor="ep_parent">{adult ? 'Your name' : 'Parent or guardian name'} *</Label><input id="ep_parent" autoComplete="name" value={f.parent_name} onChange={set('parent_name')} className={input(errors.parent_name)} /><Err msg={errors.parent_name} /></div>
                            <div><Label htmlFor="ep_email">Email *</Label><input id="ep_email" type="email" autoComplete="email" value={f.email} onChange={set('email')} className={input(errors.email)} /><Err msg={errors.email} /></div>
                            <div><Label htmlFor="ep_phone">Mobile *</Label><input id="ep_phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} className={input(errors.phone)} /><Err msg={errors.phone} /></div>
                        </div>

                        <div className="mt-10"><Legend>3. Cricket profile and playing standard</Legend></div>
                        <p className="-mt-3 mb-4 text-sm font-medium text-rr-charcoal">Tell us where the participant has played. Our coaching team reviews every participant against the program&apos;s benchmark.</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2"><Label htmlFor="ep_club">Current club(s) *</Label><input id="ep_club" value={f.club} onChange={set('club')} className={input(errors.club)} /><Err msg={errors.club} /></div>
                            <div>
                                <Label htmlFor="ep_rep">Highest representative level</Label>
                                <select id="ep_rep" value={f.rep_level_code} onChange={set('rep_level_code')} className={input()}>
                                    <option value="">None yet</option>
                                    {REP_GROUPS.map((g) => <optgroup key={g.label} label={g.label}>{g.options.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}</optgroup>)}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="ep_grade">Highest club grade *</Label>
                                <select id="ep_grade" value={f.club_grade_code} onChange={set('club_grade_code')} className={input(errors.club_grade)}>
                                    <option value="">Select grade</option>
                                    {CLUB_GROUPS.map((g) => <optgroup key={g.label} label={g.label}>{g.options.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}</optgroup>)}
                                </select>
                                <Err msg={errors.club_grade} />
                            </div>
                            <div className="sm:col-span-2"><Label htmlFor="ep_history">Representative history and achievements</Label><textarea id="ep_history" rows={3} value={f.rep_history} onChange={set('rep_history')} placeholder="Teams, carnivals, seasons and standout performances" className={input()} /></div>
                            <div className="sm:col-span-2"><Label htmlFor="ep_link">PlayHQ / MyCricket profile link</Label><input id="ep_link" inputMode="url" value={f.profile_link} onChange={set('profile_link')} placeholder="https://" className={input()} /></div>
                        </div>
                        <label className={`mt-5 flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${errors.accept_playing_standard && !standardOk ? 'border-red-300' : standardOk ? 'border-rr-pink bg-rr-pink/5' : 'border-slate-200'}`}>
                            <input type="checkbox" checked={standardOk} onChange={(e) => setStandardOk(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-rr-pink" />
                            <span className="text-sm font-medium leading-relaxed text-rr-charcoal"><b className="text-rr-dark">Playing standard *</b> {STANDARD.agreement} <a href="/junior-royals" target="_blank" rel="noreferrer" className="text-rr-pink underline">Not there yet? Start with Junior Royals.</a></span>
                        </label>
                        <Err msg={!standardOk ? errors.accept_playing_standard : null} />

                        <div className="mt-10"><Legend>4. Preferred venue and sessions</Legend></div>
                        <p className="-mt-3 mb-4 text-sm font-medium text-rr-charcoal">{PREFERENCE_RULE} {PREFERENCE_PROMISE}</p>
                        <div className="grid gap-3 sm:grid-cols-3">
                            {VENUES.map((v) => (
                                <Choice key={v.slug} name="venue" on={f.venue === v.slug} error={errors.venue} onChange={() => setF((s) => ({ ...s, venue: v.slug, ...(s.venue === v.slug ? {} : { preferred_session: '', preferred_weekend: '' }) }))}>
                                    <span className="block text-sm font-black text-rr-dark">{v.name}{v.region ? <span className="font-bold text-rr-charcoal"> · {v.region}</span> : null}</span>
                                    <span className="mt-1 block text-xs font-bold text-rr-dark">{v.venue}</span>
                                    <span className="mt-1 block text-xs font-medium text-rr-charcoal">{v.detail}</span>
                                    <span className="mt-2 block text-xs font-bold text-rr-pink">{v.sessions.map((x) => x.label.split(' ')[0].slice(0, 3)).join(' · ')}</span>
                                </Choice>
                            ))}
                        </div>
                        <Err msg={errors.venue} />
                        {f.venue && (
                            <div className="mt-5 grid gap-5 sm:grid-cols-2" data-preferred-session>
                                <div>
                                    <p className="mb-3 text-sm font-black text-rr-dark">1 weeknight at {VENUES.find((v) => v.slug === f.venue).name} *</p>
                                    <div className="grid gap-2">
                                        {weekdaysFor(f.venue).map((d) => (
                                            <Choice key={d.slug} name="preferred_session" on={f.preferred_session === d.slug} error={errors.preferred_session} onChange={() => setF((s) => ({ ...s, preferred_session: d.slug }))}>
                                                <span className="block text-sm font-black text-rr-dark">{d.label}</span>
                                                {d.time && <span className="block text-xs font-medium text-rr-charcoal">{d.time}</span>}
                                            </Choice>
                                        ))}
                                    </div>
                                    <Err msg={!f.preferred_session ? errors.preferred_session : null} />
                                </div>
                                <div>
                                    <p className="mb-3 text-sm font-black text-rr-dark">1 weekend session{weekendOptionsFor(f.venue).every((o) => o.venue === f.venue) ? ` at ${VENUES.find((v) => v.slug === f.venue).name}` : ''} *</p>
                                    <div className="grid gap-2">
                                        {weekendOptionsFor(f.venue).map((o) => (
                                            <Choice key={weekendKey(o)} name="preferred_weekend" on={f.preferred_weekend === weekendKey(o)} error={errors.preferred_weekend} onChange={() => setF((s) => ({ ...s, preferred_weekend: weekendKey(o) }))}>
                                                <span className="block text-sm font-black text-rr-dark">{o.label}{o.venue !== f.venue ? <span className="font-bold text-rr-charcoal"> · {VENUES.find((v) => v.slug === o.venue).name}</span> : null}</span>
                                                {o.time && <span className="block text-xs font-medium text-rr-charcoal">{o.time}</span>}
                                            </Choice>
                                        ))}
                                    </div>
                                    {!weekendOptionsFor(f.venue).every((o) => o.venue === f.venue) && <p className="mt-2 text-xs font-medium text-slate-500">{VENUES.find((v) => v.slug === f.venue).name} runs weeknights only, so choose a weekend session at another venue.</p>}
                                    <Err msg={!f.preferred_weekend ? errors.preferred_weekend : null} />
                                </div>
                            </div>
                        )}
                        <p className="mt-3 text-xs font-medium text-slate-500">Preferences are subject to final availability. Ravenhall and Mickleham session times are to be confirmed. We’ll confirm your sessions before the program starts on Tuesday 13 April 2027.</p>

                        <div className="mt-10"><Legend>5. How you pay</Legend></div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {plans.map((p) => (
                                <Choice key={p.id} name="plan" on={f.plan === p.id} error={errors.plan} onChange={() => choosePlan(p.id)}>
                                    <span className="flex items-baseline justify-between gap-3">
                                        <span className="block text-sm font-black text-rr-dark">{p.label}</span>
                                        <span className="text-sm font-black text-rr-dark tabular-nums">{money(p.totalCents)}</span>
                                    </span>
                                    {p.id === 'full' ? (
                                        <span className="mt-1 block text-xs font-medium text-rr-charcoal">{money(p.schedule[0].cents)} today. <b className="text-rr-pink">Free cap, training shirt and shorts.</b></span>
                                    ) : (
                                        <span className="mt-1 block text-xs font-medium text-rr-charcoal">{money(p.schedule[0].cents)} deposit today, {instalmentLine(p)}. Same price as paying in full.</span>
                                    )}
                                </Choice>
                            ))}
                        </div>
                        <Err msg={errors.plan} />
                        {member && (
                            <div className="mt-5 rounded-2xl border-2 border-rr-pink/40 bg-rr-pink/5 p-5" data-member>
                                <p className="text-sm font-black uppercase tracking-wider text-rr-dark">{MEMBER_LABEL}</p>
                                <p className="mt-1 text-xs font-medium text-rr-charcoal">{MEMBER_DEFINITION}</p>
                                <div className="mt-3">
                                    <Label htmlFor="ep_member_program">Royals Academy program done *</Label>
                                    <input id="ep_member_program" value={f.member_program} onChange={set('member_program')} placeholder="e.g. Elite Program 2026, Performance Squad" className={input(errors.member_program)} />
                                    <Err msg={errors.member_program} />
                                </div>
                            </div>
                        )}
                        {plan && !full && (
                            <p className="mt-2 text-xs font-medium text-slate-500">Instalments are taken automatically from the card you pay with, at 9am on {later.map((s) => dueLabel(s.due)).join(', ')}. Nothing after that.</p>
                        )}

                        <div className="mt-6">
                            <Label htmlFor="ep_heard">How did you hear about the Elite Program?</Label>
                            <select id="ep_heard" value={f.heard} onChange={set('heard')} className={input()}>
                                <option value="">Select one</option>
                                {HEARD.map((h) => <option key={h}>{h}</option>)}
                            </select>
                        </div>

                        <div className="mt-10"><Legend>6. Training kit</Legend></div>
                        <TrainingShirtStep value={shirt} onChange={setShirt} playerName={f.player_first_name} playerAge={f.player_age} error={errors.shirt} />
                        {full && (
                            <div className="mt-6 rounded-2xl border-2 border-rr-pink/40 bg-rr-pink/5 p-5">
                                <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-rr-dark"><Check className="h-4 w-4 text-rr-pink" strokeWidth={3} />Free with pay in full: cap, training shirt and shorts</p>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <Label htmlFor="ep_free_shirt">Free shirt size *</Label>
                                        <select id="ep_free_shirt" value={f.free_shirt_size} onChange={set('free_shirt_size')} className={input(errors.free_shirt_size)}>
                                            <option value="">Select size</option>
                                            {SHIRT_SIZE_LABELS.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <Err msg={errors.free_shirt_size} />
                                    </div>
                                    <div>
                                        <Label htmlFor="ep_shorts">Free shorts size *</Label>
                                        <select id="ep_shorts" value={f.shorts_size} onChange={set('shorts_size')} className={input(errors.shorts_size)}>
                                            <option value="">Select size</option>
                                            {SHORTS_SIZE_LABELS.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <Err msg={errors.shorts_size} />
                                    </div>
                                </div>
                                <p className="mt-3 text-xs font-medium text-rr-charcoal">The cap is one size. Kit is handed out at the first session.</p>
                            </div>
                        )}

                        <div className="mt-10">
                            <GovernanceConsents value={consents} onChange={setConsents} errors={errors} adult={adult} />
                        </div>

                        <div className="lg:hidden">{summary}</div>
                        {formError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{formError}</p>}
                        <button type="submit" disabled={busy} className="mt-6 w-full rounded-full bg-rr-pink px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition-colors hover:bg-rr-dark disabled:opacity-60">
                            {busy ? 'Opening secure payment…' : plan ? `Continue to payment · ${money(dueToday)}` : 'Continue to payment'}
                        </button>
                        <p className="mt-3 text-center text-xs font-medium text-slate-500">Secure card payment by Stripe. Prices include GST.</p>
                    </form>
                    <div className="hidden lg:sticky lg:top-28 lg:block">{summary}</div>
                </div>
            </div>
        </section>
    );
};

export default EliteForm;
