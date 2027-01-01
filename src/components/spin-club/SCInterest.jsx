import React, { useEffect, useRef } from 'react';
import RegisterInterest from '../home-v2/RegisterInterest';
import { centreFromUrl, scrollToFormSoon } from '../../lib/centreParam';
import { CLUBS, PROGRAM } from './scOptions';
import '../home-v2/homeV2.css';

// REGISTER YOUR INTEREST (Andy, 23 Nov 2026 and 1 Jan 2027). Interest only: no payment, so the
// shirt and governance-box rules don't apply. Same form and same list as Junior Royals 2027
// (upcoming_program_interest, source = register-interest-spin-club), seen in the Home Leads dashboard.
// A centre page's button arrives with ?centre=<slug>, so that centre is already chosen.
const SCInterest = () => {
    const ref = useRef(null);
    const slug = centreFromUrl();
    const centre = CLUBS.find((c) => c.suburb.toLowerCase().replace(/\s+/g, '-') === slug)?.suburb || '';
    useEffect(() => { if (centre) scrollToFormSoon(ref.current); }, [centre]);
    return (
        <section ref={ref} className="bg-rr-dark py-16 md:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] gap-8 lg:gap-12 items-start">
                <div className="lg:pt-6">
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-3">Spin Club</p>
                    <h2 className="text-3xl md:text-5xl font-black text-white uppercase leading-none mb-4">Register your <span className="text-rr-pink">interest</span></h2>
                    <p className="text-white/80 text-base md:text-lg leading-relaxed mb-4 max-w-lg">
                        For spin bowlers aged {PROGRAM.ages}. Register now and you&rsquo;ll be the first to know when places open at your centre.
                    </p>
                    <p className="text-white/60 text-sm max-w-lg">Free, no commitment, and nothing to pay today.</p>
                </div>
                <div className="bg-white rounded-2xl p-4 md:p-5 shadow-2xl">
                    <RegisterInterest source="spin-club" preset={['Spin Club']} centre={centre} compact />
                </div>
            </div>
        </section>
    );
};

export default SCInterest;
