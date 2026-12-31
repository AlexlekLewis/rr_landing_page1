import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Plane, BedDouble, Utensils, Target } from 'lucide-react';
import ITRegisterButton from './ITRegisterButton';
import { plansFor, priceTier, money, headline, dueLabel, recommendedKitCents, TERMS_ROUTE, DEPOSIT, PLAN_LABELS, REFUND_NOTE, FREE_KIT_LABEL } from '../../lib/hpcCamp2027';

// ---------------------------------------------------------------------------
// What it costs (Andy, 2 Dec 2026: "on mobile it's a jumble ... find a better way").
// Both prices on every card, side by side, member price highlighted in pink (Andy: "why
// aren't you allowing everyone to see the member prices"). Plain "today, then" lines.
// Prices come from src/lib/hpcCamp2027.js, the rules the checkout charges. No caps, ever.
// ---------------------------------------------------------------------------

const INCLUDED = [
    { icon: Plane, text: 'Return flights' },
    { icon: BedDouble, text: '13 nights at the centre' },
    { icon: Utensils, text: 'Meals' },
    { icon: Target, text: 'Daily coaching' },
];

const shortDate = (iso) => dueLabel(iso).replace(' 2027', '').replace(/ (\w{3})\w*$/, ' $1');

// [when, new-to-academy amount, member amount] for each payment date.
const whenRows = (p, m) => {
    const later = p.schedule.slice(1);
    const rows = [['Today', money(p.schedule[0].cents), money(m.schedule[0].cents)]];
    later.forEach((x, i) => rows.push([shortDate(x.due), money(x.cents), money(m.schedule[i + 1].cents)]));
    return rows;
};

const TAGS = { full: 'One payment', half: 'Two payments', instalments: `Secure your spot · ${money(DEPOSIT * 100)}` };
const NAMES = PLAN_LABELS;

const ITPricing = () => {
    const tier = priceTier();
    if (tier === 'closed') return null;
    const std = plansFor({ member: false });
    const mem = plansFor({ member: true });
    const hasDeposit = std.some((p) => p.id === 'instalments');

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
                        Everything included. <span className="text-rr-pink">Members save $500.</span>
                    </h2>
                    <p className="mt-4 text-base md:text-lg text-rr-charcoal font-medium">
                        Flights, 13 nights at the centre, meals and coaching.
                    </p>
                    {/* $499 deposit (Andy, 16 Dec 2026): "early bird offer plus … secure your spot for as little as $499". */}
                    {hasDeposit && (
                        <p className="mt-4 inline-block rounded-2xl bg-rr-dark text-white px-5 py-3 text-sm md:text-base font-bold" data-deposit-line>
                            Secure your spot for as little as <span className="text-rr-pink">{money(DEPOSIT * 100)}</span> today
                            <span className="block text-xs md:text-sm text-white/75 font-medium">Locks in the Early Bird price. It’s part of the total, and the total is the same however you pay. We email you a secure link for each later payment: 22 January, 12 February and 5 March.</span>
                        </p>
                    )}
                </div>

                {/* Two prices, always both visible (Andy, 2 Dec 2026). */}
                <div className="mt-8 rounded-2xl bg-white border-2 border-rr-pink/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                    <p className="text-sm sm:text-base font-black text-rr-dark uppercase tracking-tight shrink-0">Two prices</p>
                    <div className="grid grid-cols-2 gap-2 sm:gap-4 flex-1 text-xs sm:text-sm">
                        <p className="rounded-xl bg-slate-100 px-3 py-2 font-bold text-rr-dark">New to the Academy</p>
                        <p className="rounded-xl bg-rr-pink text-white px-3 py-2 font-bold">Academy member <span className="font-black">· save $500</span></p>
                    </div>
                </div>
                <p className="mt-2 text-xs text-rr-charcoal/75 font-medium">
                    Members are players who did the Elite Program, Power Game Pre-Season or the Nagpur High Performance Camp in 2026, or who are in one of our Performance Squads now. Checked when you book.
                </p>

                {/* The options: both prices on every card */}
                <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {std.map((p, i) => {
                        const m = mem[i];
                        const best = p.id === 'full';
                        const rows = whenRows(p, m);
                        return (
                            <li key={p.id} className={`rounded-3xl overflow-hidden ${best ? 'ring-2 ring-rr-pink shadow-[0_20px_50px_rgba(0,29,72,0.2)]' : 'border border-slate-200'} bg-white`} data-price-option={p.id}>
                                <div className={`px-5 pt-5 pb-4 ${best ? 'bg-rr-dark text-white' : 'bg-white text-rr-dark'}`}>
                                    <span className={`inline-block text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-full ${best ? 'bg-rr-pink text-white' : 'bg-slate-100 text-rr-charcoal'}`}>{TAGS[p.id]}</span>
                                    <h3 className="mt-2.5 text-lg font-black uppercase tracking-tight">{NAMES[p.id]}</h3>
                                    {tier === 'early' && p.id !== 'full' && <p className="text-[11px] text-rr-charcoal/70 font-medium mt-0.5">Same price as paying in full</p>}
                                </div>
                                <div className="grid grid-cols-2">
                                    <div className="px-5 py-4 bg-slate-50">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-rr-charcoal/70">New to the Academy</p>
                                        <p className="mt-1 text-2xl sm:text-3xl font-black text-rr-dark tabular-nums tracking-tight">{headline(p.totalCents)}</p>
                                    </div>
                                    <div className="px-5 py-4 bg-rr-pink/10 border-l border-rr-pink/20">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-rr-pink">Academy member</p>
                                        <p className="mt-1 text-2xl sm:text-3xl font-black text-rr-pink tabular-nums tracking-tight">{headline(m.totalCents)}</p>
                                    </div>
                                </div>
                                <dl className="px-5 py-4 border-t border-slate-100 space-y-1.5 text-xs sm:text-[13px]">
                                    {rows.map(([when, a, b2]) => (
                                        <div key={when} className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-2.5 sm:gap-x-3 items-baseline">
                                            <dt className="text-rr-charcoal/70 font-medium">{when}</dt>
                                            <dd className="font-bold text-rr-dark tabular-nums text-right">{a}</dd>
                                            <dd className="font-bold text-rr-pink tabular-nums text-right min-w-[4.5rem]">{b2}</dd>
                                        </div>
                                    ))}
                                </dl>
                                {p.freeKit && <p className="px-5 pb-4 text-sm text-rr-dark font-bold" data-free-kit-line>Includes {FREE_KIT_LABEL}.</p>}
                                {p.id === 'full' && <p className="px-5 pb-4 -mt-1 text-[11px] text-rr-charcoal/60 font-medium">Or spread it with Zip, Afterpay or Klarna at checkout.</p>}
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
                            <p className="font-black text-rr-dark">Plus: Royals training kit <span className="text-rr-pink">(required, pay now or later)</span></p>
                            <p className="mt-1 text-rr-charcoal font-medium">
                                We recommend 3 shirts, 2 shorts and a cap: {money(recommendedKitCents())} at the player price, which everyone pays. Add it when you book, or pay for it later, before the tour.{tier === 'early' ? ` Pay in full by 31 December and ${FREE_KIT_LABEL} are included.` : ''}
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
                    <ITRegisterButton label={hasDeposit ? `Secure my spot for ${money(DEPOSIT * 100)}` : 'Book Now'} id="pricing-book" />
                    <p className="text-xs text-rr-charcoal/75 font-medium">
                        <Link to={TERMS_ROUTE} className="text-rr-pink font-bold hover:underline">Terms and conditions apply.</Link> {tier === 'early' ? REFUND_NOTE : 'Payments are non-refundable except where the law requires.'} Optional day tours are extra.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default ITPricing;
