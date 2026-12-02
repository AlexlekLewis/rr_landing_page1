import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plane, BedDouble, Utensils, Target } from 'lucide-react';
import ITRegisterButton from './ITRegisterButton';
import { plansFor, priceTier, money, headline, dueLabel, minimumKitCents, TERMS_ROUTE } from '../../lib/hpcCamp2027';

// ---------------------------------------------------------------------------
// What it costs (Andy, 2 Dec 2026: "on mobile it's a jumble ... find a better way").
// One decision at a time: a switch for "New to the Academy" / "Academy member" shows just
// that family's three options, each with one big price and a plain "today, then" line.
// Prices come from src/lib/hpcCamp2027.js, the rules the checkout charges. No caps, ever.
// ---------------------------------------------------------------------------

const INCLUDED = [
    { icon: Plane, text: 'Return flights' },
    { icon: BedDouble, text: '14 nights at the centre' },
    { icon: Utensils, text: 'Meals' },
    { icon: Target, text: 'Daily coaching' },
];

const shortDate = (iso) => dueLabel(iso).replace(' 2027', '').replace(/ (\w{3})\w*$/, ' $1');

const whenLine = (p) => {
    const later = p.schedule.slice(1);
    if (!later.length) return [['Today', money(p.schedule[0].cents)]];
    if (later.length === 1) return [['Today', money(p.schedule[0].cents)], [shortDate(later[0].due), money(later[0].cents)]];
    return [['Today', money(p.schedule[0].cents)], [`Then 3 × (${later.map((x) => shortDate(x.due)).join(', ')})`, money(later[0].cents)]];
};

const TAGS = { full: 'Best value', half: 'Popular', instalments: 'Lowest today' };
const NAMES = { full: 'Pay in full', half: '50% now, 50% later', instalments: 'Pay over time' };

const ITPricing = () => {
    const [member, setMember] = useState(false);
    const tier = priceTier();
    if (tier === 'closed') return null;
    const plans = plansFor({ member });
    const dearest = Math.max(...plans.map((p) => p.totalCents));

    return (
        <section className="py-16 md:py-24 bg-slate-50" data-pricing>
            <div className="max-w-5xl mx-auto px-5 sm:px-6">
                <div className="text-center max-w-2xl mx-auto">
                    {tier === 'early' && (
                        <p className="inline-flex items-center gap-2 bg-rr-pink text-white text-[11px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full">
                            Early Bird · ends 31 December
                        </p>
                    )}
                    <h2 className="mt-4 text-3xl md:text-5xl font-black text-rr-dark uppercase tracking-tight leading-none">
                        One price. <span className="text-rr-pink">Everything included.</span>
                    </h2>
                    <p className="mt-4 text-base md:text-lg text-rr-charcoal font-medium">
                        Flights, 14 nights at the centre, meals and coaching.
                    </p>
                </div>

                {/* Who's booking? */}
                <div className="mt-8 flex justify-center">
                    <div role="tablist" aria-label="Pricing for" className="grid grid-cols-2 w-full max-w-md bg-white border border-slate-200 rounded-full p-1.5 shadow-sm">
                        {[[false, 'New to the Academy'], [true, 'Academy member']].map(([m, label]) => (
                            <button
                                key={label}
                                type="button"
                                role="tab"
                                aria-selected={member === m}
                                onClick={() => setMember(m)}
                                data-cta={m ? 'pricing-member' : 'pricing-new'}
                                className={`rounded-full py-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-colors ${member === m ? 'bg-rr-dark text-white' : 'text-rr-charcoal hover:text-rr-dark'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="mt-3 text-center text-xs sm:text-sm text-rr-charcoal/75 font-medium">
                    {member
                        ? 'T20 Elite Program, Power Game Pre-Season or paid-up Performance Squads. Checked when you book.'
                        : 'Academy members save $500 on every option.'}
                </p>

                {/* The options */}
                <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {plans.map((p) => {
                        const saving = dearest - p.totalCents;
                        const best = p.id === 'full';
                        return (
                            <li key={p.id} className={`relative rounded-3xl p-6 ${best ? 'bg-rr-dark text-white shadow-[0_20px_50px_rgba(0,29,72,0.3)]' : 'bg-white border border-slate-200 text-rr-dark'}`} data-price-option={p.id}>
                                <span className={`inline-block text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-full ${best ? 'bg-rr-pink text-white' : 'bg-slate-100 text-rr-charcoal'}`}>
                                    {TAGS[p.id]}
                                </span>
                                <h3 className="mt-3 text-lg font-black uppercase tracking-tight">{NAMES[p.id]}</h3>
                                <p className="mt-1 text-4xl font-black tabular-nums tracking-tight">{headline(p.totalCents)}</p>
                                {saving > 0 && <p className={`text-xs font-bold mt-1 ${best ? 'text-rr-light-pink' : 'text-emerald-700'}`}>Save {headline(saving)} vs paying over time</p>}
                                <dl className={`mt-5 pt-4 border-t space-y-2 text-sm ${best ? 'border-white/15' : 'border-slate-100'}`}>
                                    {whenLine(p).map(([when, amt]) => (
                                        <div key={when} className="flex justify-between gap-3">
                                            <dt className={best ? 'text-white/70' : 'text-rr-charcoal/70'}>{when}</dt>
                                            <dd className="font-bold tabular-nums">{amt}</dd>
                                        </div>
                                    ))}
                                </dl>
                                {p.id === 'full' && <p className="mt-3 text-[11px] text-white/60 font-medium">Or spread it with Zip, Afterpay or Klarna at checkout.</p>}
                            </li>
                        );
                    })}
                </ul>
                {tier === 'early' && (
                    <p className="mt-4 text-center text-xs sm:text-sm font-bold text-rr-dark">
                        From 1 January 2027, all prices go up by at least $500.
                    </p>
                )}

                {/* What's in, what's extra */}
                <div className="mt-10 rounded-3xl bg-white border border-slate-200 p-6 md:p-8">
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-rr-pink">Included in every option</p>
                    <ul className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                        {INCLUDED.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-2.5 text-sm font-bold text-rr-dark">
                                <span className="w-9 h-9 rounded-full bg-rr-pink/10 text-rr-pink flex items-center justify-center shrink-0"><Icon className="w-4 h-4" /></span>
                                {text}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-6 pt-5 border-t border-slate-100 grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="font-black text-rr-dark">Plus: Royals training kit <span className="text-rr-pink">(compulsory)</span></p>
                            <p className="mt-1 text-rr-charcoal font-medium">
                                At least 3 shirts, 2 shorts and a cap, ordered when you book. Minimum kit {money(minimumKitCents(member))}{member ? ' at player price' : ` (members ${money(minimumKitCents(true))})`}.
                            </p>
                        </div>
                        <div>
                            <p className="font-black text-rr-dark">You’ll also need</p>
                            <ul className="mt-1 space-y-1 text-rr-charcoal font-medium">
                                {['Travel insurance that covers cricket', 'Whites, spikes and own cricket gear'].map((x) => (
                                    <li key={x} className="flex gap-2"><Check className="w-4 h-4 text-rr-pink shrink-0 mt-0.5" />{x}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-center gap-3 text-center">
                    <ITRegisterButton label="Book Now" id="pricing-book" />
                    <p className="text-xs text-rr-charcoal/75 font-medium">
                        <Link to={TERMS_ROUTE} className="text-rr-pink font-bold hover:underline">Terms and conditions apply.</Link> Payments are non-refundable except where the law requires. Optional day tours are extra.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default ITPricing;
