import React, { useMemo, useState } from 'react';
import GovernanceConsents from '../shared/GovernanceConsents';
import TrainingShirtStep from '../shared/TrainingShirtStep';
import { EMPTY_CONSENTS, consentErrors } from '../../lib/governance';
import { EMPTY_SHIRT, shirtError, needsShirt, TRAINING_SHIRT } from '../../lib/kit/trainingShirt';
import { SMS_NUMBER, SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';
import Tbc from './ui';
import { DRAFT, BOOKINGS_OPEN, PROGRAM, PRICE, OFFER, offerLive, money, PAY_OPTIONS, HEARD, CTA } from './t20EliteData';

// ─────────────────────────────────────────────────────────────
// T20 ELITE sign-up: details → options → training shirt → consents → summary.
//
// The family sees the price, any member price, the shirt and the total before
// the last step. The four governance boxes and the mandatory training shirt
// step block the form exactly as on every other paid program (CLAUDE.md).
//
// DRAFT: while BOOKINGS_OPEN is false nothing is saved and nothing is charged.
// A valid form ends on the summary with the payment button switched off. The
// bookings table, server checkout (shirt line added for "No"), confirmation
// page and Purchase pixel are wired in once Andy confirms price, dates and venues.
// ─────────────────────────────────────────────────────────────

const EMPTY = {
    parent_name: '', email: '', phone: '', player_first_name: '', player_last_name: '',
    player_age: '', club: '', venue: '', member: '', pay: 'full', heard: '',
};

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

const T20EliteForm = ({ venues }) => {
    const [f, setF] = useState(EMPTY);
    const [shirt, setShirt] = useState(EMPTY_SHIRT);
    const [consents, setConsents] = useState(EMPTY_CONSENTS);
    const [errors, setErrors] = useState({});
    const [done, setDone] = useState(false);
    const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

    const isMember = f.member === 'yes';
    const place = isMember ? PRICE.member : PRICE.offer;
    const total = useMemo(() => place + (needsShirt(shirt) ? TRAINING_SHIRT.price : 0), [place, shirt]);
    const venue = venues.find((v) => v.slug === f.venue);

    const validate = () => {
        const e = {};
        if (!f.parent_name.trim()) e.parent_name = 'Please enter your name.';
        if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Please enter a valid email.';
        if (f.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a mobile number.';
        if (!f.player_first_name.trim()) e.player_first_name = 'Please enter the player’s first name.';
        if (!f.player_last_name.trim()) e.player_last_name = 'Please enter the player’s last name.';
        const age = parseInt(f.player_age, 10);
        if (!(age >= 8 && age <= 25)) e.player_age = 'T20 Elite is for players aged 8 and up.';
        if (!f.venue) e.venue = 'Please choose a venue.';
        if (!f.member) e.member = 'Please tell us if your player is in a Performance Squad.';
        const s = shirtError(shirt);
        if (s) e.shirt = s;
        return { ...e, ...consentErrors(consents) };
    };

    const submit = (ev) => {
        ev.preventDefault();
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) {
            const first = document.querySelector('[data-t20-form] .text-red-500');
            first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        // BOOKINGS_OPEN false: stop at the summary. No row saved, no payment taken.
        setDone(true);
    };

    const summary = (
        <aside className="rounded-3xl border border-white/20 bg-rr-navy/80 p-6 text-white sm:p-7" data-summary>
            <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">Your booking</p>
            <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                    <dt className="font-semibold">{PROGRAM.name} {PROGRAM.year}{isMember ? ', member price' : offerLive() ? ', 2026 price' : ''}</dt>
                    <dd className="font-black">{money(place)}</dd>
                </div>
                {venue && <div className="flex justify-between gap-4 text-white/75"><dt>Venue</dt><dd className="font-semibold">{venue.name}</dd></div>}
                {shirt.has === 'no' && (
                    <div className="flex justify-between gap-4">
                        <dt className="font-semibold">Training shirt{shirt.size ? `, size ${String(shirt.size).split(' ')[0]}` : ''}</dt>
                        <dd className="font-black">{money(TRAINING_SHIRT.price)}</dd>
                    </div>
                )}
                {shirt.has === 'yes' && <div className="flex justify-between gap-4 text-white/75"><dt>Training shirt</dt><dd className="font-semibold">Already has one</dd></div>}
                <div className="flex justify-between gap-4 border-t border-white/20 pt-4 text-base">
                    <dt className="font-black uppercase tracking-wider">Total</dt>
                    <dd className="font-black">{money(total)} <span className="text-xs font-bold text-white/70">incl. GST</span></dd>
                </div>
            </dl>
            {offerLive() && !isMember && <p className="mt-4 text-xs font-semibold text-white/75">2026 price held until {OFFER.deadlineLabel}.<Tbc /></p>}
            <p className="mt-4 text-xs font-medium text-white/60">Questions before you book? Text us on <a className="underline" href={`sms:${SMS_NUMBER}`}>{SMS_DISPLAY}</a> or email <a className="underline" href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a>.</p>
        </aside>
    );

    return (
        <section className="bg-rr-dark py-20 sm:py-28" data-t20-form>
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-rr-pink">Sign up</p>
                <h2 className="mt-4 text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-6xl">{CTA}</h2>
                <p className="mt-4 max-w-lg text-base font-semibold text-white/80">Five minutes. You see the full total before you pay.</p>

                <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
                    {done ? (
                        <div className="rounded-3xl bg-white p-7 sm:p-10">
                            <h3 className="text-2xl font-black uppercase text-rr-dark">Everything checks out</h3>
                            <p className="mt-3 text-base font-medium leading-relaxed text-rr-charcoal">
                                {f.player_first_name}&apos;s details, venue, training shirt and agreements are complete. The next screen is secure card payment for {money(total)} incl. GST.
                            </p>
                            <button type="button" disabled={!BOOKINGS_OPEN} className="mt-6 w-full rounded-full bg-rr-pink px-8 py-4 text-sm font-black uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40">
                                Pay {money(total)}
                            </button>
                            {!BOOKINGS_OPEN && (
                                <p className="mt-4 rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-rr-dark">
                                    Draft: payment is switched off. Nothing was saved and nothing was charged. Bookings open once the price, dates and venues are confirmed.
                                </p>
                            )}
                            <button type="button" onClick={() => setDone(false)} className="mt-5 text-sm font-bold text-rr-pink underline">Back to edit details</button>
                        </div>
                    ) : (
                        <form onSubmit={submit} noValidate className="rounded-3xl bg-white p-6 sm:p-10">
                            <Legend>1. Parent or guardian</Legend>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2"><Label htmlFor="t20_parent">Your name *</Label><input id="t20_parent" autoComplete="name" value={f.parent_name} onChange={set('parent_name')} className={input(errors.parent_name)} /><Err msg={errors.parent_name} /></div>
                                <div><Label htmlFor="t20_email">Email *</Label><input id="t20_email" type="email" autoComplete="email" value={f.email} onChange={set('email')} className={input(errors.email)} /><Err msg={errors.email} /></div>
                                <div><Label htmlFor="t20_phone">Mobile *</Label><input id="t20_phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} className={input(errors.phone)} /><Err msg={errors.phone} /></div>
                            </div>

                            <div className="mt-10"><Legend>2. Player</Legend></div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div><Label htmlFor="t20_first">First name *</Label><input id="t20_first" value={f.player_first_name} onChange={set('player_first_name')} className={input(errors.player_first_name)} /><Err msg={errors.player_first_name} /></div>
                                <div><Label htmlFor="t20_last">Last name *</Label><input id="t20_last" value={f.player_last_name} onChange={set('player_last_name')} className={input(errors.player_last_name)} /><Err msg={errors.player_last_name} /></div>
                                <div><Label htmlFor="t20_age">Age at April 2027 *</Label><input id="t20_age" inputMode="numeric" value={f.player_age} onChange={set('player_age')} className={input(errors.player_age)} /><Err msg={errors.player_age} /></div>
                                <div><Label htmlFor="t20_club">Cricket club</Label><input id="t20_club" value={f.club} onChange={set('club')} className={input()} /></div>
                            </div>

                            <div className="mt-10"><Legend>3. Your options</Legend></div>
                            <p className="mb-2 text-xs font-black uppercase tracking-widest text-rr-dark">Venue *</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {venues.map((v) => (
                                    <Choice key={v.slug} name="venue" on={f.venue === v.slug} error={errors.venue} onChange={() => setF((s) => ({ ...s, venue: v.slug }))}>
                                        <span className="block text-sm font-black text-rr-dark">{v.name}<Tbc when={v.tbc} /></span>
                                        <span className="mt-1 block text-xs font-medium text-rr-charcoal">{v.detail}</span>
                                    </Choice>
                                ))}
                            </div>
                            <Err msg={errors.venue} />
                            <p className="mt-2 text-xs font-medium text-slate-500">Session days and times for each venue are shown here before bookings open.<Tbc /></p>

                            <p className="mb-2 mt-6 text-xs font-black uppercase tracking-widest text-rr-dark">Is your player in a Performance Squad? *</p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Choice name="member" on={f.member === 'yes'} error={errors.member} onChange={() => setF((s) => ({ ...s, member: 'yes' }))}>
                                    <span className="block text-sm font-black text-rr-dark">Yes, a current member</span>
                                    <span className="mt-1 block text-xs font-medium text-rr-charcoal">Member price {money(PRICE.member)} incl. GST. We check this against your squad.</span>
                                </Choice>
                                <Choice name="member" on={f.member === 'no'} error={errors.member} onChange={() => setF((s) => ({ ...s, member: 'no' }))}>
                                    <span className="block text-sm font-black text-rr-dark">No</span>
                                    <span className="mt-1 block text-xs font-medium text-rr-charcoal">{money(PRICE.offer)} incl. GST{offerLive() ? ', the 2026 price' : ''}.</span>
                                </Choice>
                            </div>
                            <Err msg={errors.member} />

                            <p className="mb-2 mt-6 text-xs font-black uppercase tracking-widest text-rr-dark">How you pay</p>
                            <div className="grid gap-3 sm:grid-cols-3">
                                {PAY_OPTIONS.map((o) => (
                                    <Choice key={o.key} name="pay" on={f.pay === o.key} disabled={DRAFT && o.tbc} onChange={() => setF((s) => ({ ...s, pay: o.key }))}>
                                        <span className={`block text-sm font-black text-rr-dark ${o.tbc ? 'opacity-50' : ''}`}>{o.label}</span>
                                        <span className={`mt-1 block text-xs font-medium text-rr-charcoal ${o.tbc ? 'opacity-50' : ''}`}>{o.note}</span>
                                        <Tbc when={o.tbc} />
                                    </Choice>
                                ))}
                            </div>

                            <div className="mt-6">
                                <Label htmlFor="t20_heard">How did you hear about T20 Elite?</Label>
                                <select id="t20_heard" value={f.heard} onChange={set('heard')} className={input()}>
                                    <option value="">Select one</option>
                                    {HEARD.map((h) => <option key={h}>{h}</option>)}
                                </select>
                            </div>

                            <div className="mt-10"><Legend>4. Training shirt</Legend></div>
                            <TrainingShirtStep value={shirt} onChange={setShirt} playerName={f.player_first_name} playerAge={f.player_age} error={errors.shirt} />

                            <div className="mt-10">
                                <GovernanceConsents value={consents} onChange={setConsents} errors={errors} />
                            </div>

                            <div className="lg:hidden">{summary}</div>
                            <button type="submit" className="mt-6 w-full rounded-full bg-rr-pink px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition-colors hover:bg-rr-dark">
                                Continue to payment
                            </button>
                        </form>
                    )}
                    <div className="hidden lg:sticky lg:top-28 lg:block">{summary}</div>
                </div>
            </div>
        </section>
    );
};

export default T20EliteForm;
