import React from 'react';
import RegisterInterest from '../home-v2/RegisterInterest';
import { GROUPS } from './jrTerm4Data';
import '../home-v2/homeV2.css';

// JUNIOR ROYALS 2027: REGISTER YOUR INTEREST, at the top of /junior-royals (Andy, 15 Dec 2026, via the
// Player & Member Comms session: "register your interest at the top of the junior royals page for 2027
// junior royals"). Interest only: no payment, so the shirt and governance-box rules don't apply.
// Uses the site's one register-your-interest form with Junior Royals already ticked, so these
// families land in the same list as every other future-program lead (upcoming_program_interest,
// source = register-interest-junior-royals-2027), seen in the Home Leads dashboard.
// The December newsletter links here: /junior-royals#interest-2027.
const AGES = `${GROUPS[0].min} to ${GROUPS[GROUPS.length - 1].max}`;

const JR2027Interest = () => (
    <section id="interest-2027" className="scroll-mt-24 bg-rr-dark pt-28 md:pt-32 pb-12 md:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] gap-8 lg:gap-12 items-start">
            <div className="lg:pt-6">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-3">Junior Royals 2027</p>
                <h2 className="text-3xl md:text-5xl font-black text-white uppercase leading-none mb-4">Register your <span className="text-rr-pink">interest</span></h2>
                <p className="text-white/80 text-base md:text-lg leading-relaxed mb-4 max-w-lg">
                    Weekly coaching for boys and girls aged {AGES}. Register now and you'll be the first to know when 2027 sessions open at your centre.
                </p>
                <p className="text-white/60 text-sm max-w-lg">Free, no commitment, and nothing to pay today.</p>
            </div>
            <div className="bg-white rounded-2xl p-4 md:p-5 shadow-2xl">
                <RegisterInterest source="junior-royals-2027" preset={['Junior Royals']} compact />
            </div>
        </div>
    </section>
);

export default JR2027Interest;
