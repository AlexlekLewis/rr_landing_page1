import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ITRegisterButton from './ITRegisterButton';
import { openSessions } from '../../lib/hpcInfoNight';
import { plansFor, priceTier, money, headline, dueLabel, PLAN_LABELS, KIT_PRICES, TERMS_ROUTE } from '../../lib/hpcCamp2027';

// ---------------------------------------------------------------------------
// What it costs (Andy, 2 Dec 2026). Prices come from src/lib/hpcCamp2027.js, the same
// rules the checkout charges, so the page can never disagree with Stripe. The Early Bird
// switches to the 1 January prices by itself. No caps on places, ever.
// ---------------------------------------------------------------------------

const INCLUDED = ['Return flights', '14 nights at the Rajasthan Royals High Performance Centre', 'Meals', 'Daily coaching and training at the centre'];

const later = (p) => {
    const l = p.schedule.slice(1);
    if (!l.length) return 'One payment';
    if (l.length === 1) return `${money(p.schedule[0].cents)} now, ${money(l[0].cents)} on ${dueLabel(l[0].due).replace(' 2027', '')}`;
    return `${money(p.schedule[0].cents)} deposit, then 3 × ${money(l[0].cents)} (5 Jan, 5 Feb, 5 Mar)`;
};

const PriceCard = ({ title, sub, plans, dark }) => (
    <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`rounded-2xl p-7 md:p-8 ${dark ? 'bg-rr-navy text-white' : 'bg-white border border-slate-200 text-rr-dark'}`}
    >
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-rr-pink">{sub}</p>
        <h3 className="text-2xl font-black uppercase tracking-tight mt-1">{title}</h3>
        <ul className="mt-6 space-y-5">
            {plans.map((p) => (
                <li key={p.id} className={`flex items-start justify-between gap-4 pb-5 border-b last:border-0 last:pb-0 ${dark ? 'border-white/10' : 'border-slate-100'}`}>
                    <span>
                        <span className="block text-sm font-black uppercase tracking-wide">{PLAN_LABELS[p.id]}</span>
                        <span className={`block text-xs font-medium mt-1 ${dark ? 'text-white/65' : 'text-rr-charcoal/70'}`}>{later(p)}</span>
                    </span>
                    <span className="text-2xl md:text-3xl font-black tabular-nums whitespace-nowrap">{headline(p.totalCents)}</span>
                </li>
            ))}
        </ul>
    </motion.div>
);

const ITPricing = () => {
    const tier = priceTier();
    if (tier === 'closed') return null;
    const member = plansFor({ member: true });
    const standard = plansFor({ member: false });

    return (
        <section className="py-20 md:py-24 bg-slate-50" data-pricing>
            <div className="max-w-6xl mx-auto px-6">
                <div className="max-w-3xl">
                    <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-3">
                        {tier === 'early' ? 'Early Bird · Ends 31 December 2026' : 'What It Costs'}
                    </p>
                    <h2 className="text-4xl md:text-5xl font-black text-rr-dark uppercase tracking-tight leading-none mb-5">
                        From {headline(member[0].totalCents)} <span className="text-rr-pink">All-Inclusive</span>
                    </h2>
                    <p className="text-base md:text-lg text-rr-charcoal font-medium leading-relaxed">
                        Flights, 14 nights at the centre, meals and coaching, in one price. Academy members save $500 on every option.
                        {tier === 'early' && ' Early Bird prices end 11:59pm, 31 December 2026. From 1 January 2027, all prices go up $500.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
                    <PriceCard dark title="Academy Members" sub="T20 Elite · Power Game Pre-Season · Performance Squads" plans={member} />
                    <PriceCard title="Everyone Else" sub="New to the Academy" plans={standard} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                        <h3 className="text-sm font-black text-rr-dark uppercase tracking-widest">Included</h3>
                        <ul className="mt-3 space-y-2 text-sm text-rr-charcoal font-medium">
                            {INCLUDED.map((x) => <li key={x} className="flex gap-2"><span className="text-rr-pink font-black">✓</span>{x}</li>)}
                        </ul>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                        <h3 className="text-sm font-black text-rr-dark uppercase tracking-widest">Royals Kit (Compulsory)</h3>
                        <p className="mt-3 text-sm text-rr-charcoal font-medium leading-relaxed">
                            At least 3 training shirts, 2 shorts and a cap, bought with your booking (less anything you already have). Members pay the player price: full kit {money(3 * KIT_PRICES.member.shirt + 2 * KIT_PRICES.member.shorts + KIT_PRICES.member.cap)}. Everyone else {money(3 * KIT_PRICES.standard.shirt + 2 * KIT_PRICES.standard.shorts + KIT_PRICES.standard.cap)}.
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                        <h3 className="text-sm font-black text-rr-dark uppercase tracking-widest">Also Needed</h3>
                        <p className="mt-3 text-sm text-rr-charcoal font-medium leading-relaxed">
                            Travel insurance that covers cricket (compulsory), whites, spikes and their own gear. Optional day tours are paid extras, confirmed closer to the time.
                        </p>
                    </div>
                </div>

                <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-5">
                    <ITRegisterButton label="Book Now" id="pricing-book" />
                    <p className="text-sm text-rr-charcoal/80 font-medium">
                        <Link to={TERMS_ROUTE} className="text-rr-pink font-bold hover:underline">Terms and conditions apply.</Link> Payments are non-refundable except where the law requires.
                    </p>
                </div>
                {openSessions().length > 0 && <p className="mt-5 text-sm text-rr-charcoal/80 font-medium">
                    <Link to="/tours/info-night" data-cta="pricing-info-night" className="text-rr-pink font-bold hover:underline">Not ready to book? Join a free parent info night</Link>
                </p>}
            </div>
        </section>
    );
};

export default ITPricing;
