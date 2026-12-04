import React from 'react';
import { bookNowCopy } from '../../lib/hpcBookNow';

// "Don't want to wait?" box on /tours/info-night and its thank-you screen (Andy, 4 Dec 2026:
// "even on the info night … don't want to wait type of scenario. Click here and pay your deposit
// … to secure your place"). Links to the booking form on /tours (#register). A plain <a>, not a
// router Link, so the browser jumps to #register after /tours loads.
// Wording by date: src/lib/hpcBookNow.js.

const ITBookNowCard = ({ cta = 'info-night-book-now', dark = false, now }) => {
    const c = bookNowCopy(now);
    if (!c) return null;
    return (
        <div className={`rounded-2xl p-5 sm:p-6 text-left ${dark ? 'bg-white/10 border border-white/15' : 'bg-rr-dark text-white'}`} data-book-now>
            {c.badge && (
                <span className="inline-block bg-rr-pink text-white text-[11px] font-black uppercase tracking-[0.1em] whitespace-nowrap rounded-full px-3 py-1 mb-3">{c.badge}</span>
            )}
            <p className="text-lg sm:text-xl font-black uppercase tracking-tight leading-tight text-white">Don’t want to wait?</p>
            <p className="mt-2 text-sm sm:text-[15px] text-white/80 font-medium leading-relaxed">{c.body}</p>
            <a href="/tours#register" data-cta={cta}
                className="mt-4 inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-white hover:bg-rr-pink hover:text-white text-rr-dark font-black uppercase tracking-wider whitespace-nowrap text-sm px-5 sm:px-7 py-4 rounded-full transition-colors">
                Secure my place now
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </a>
        </div>
    );
};

export default ITBookNowCard;
