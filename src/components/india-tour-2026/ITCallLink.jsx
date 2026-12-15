import React from 'react';
import { Phone } from 'lucide-react';
import { callBookingOpen, CALL_ROUTE } from '../../lib/hpcCallBooking';

// href: the Elite page passes '/elite-royals/call' (same diary, Andy 16 Dec 2026).

// "Prefer a quick chat? Book a 15-minute call with Andy" (Andy, 10 Dec 2026), on /tours and
// /tours/info-night. A plain <a> so the page starts at the top. Hidden once the call days pass.
const ITCallLink = ({ cta = 'call-link', dark = false, href = CALL_ROUTE, className = '' }) => {
    if (!callBookingOpen()) return null;
    return (
        <a href={href} data-cta={cta}
            className={`${className} group flex items-center gap-4 rounded-2xl p-4 sm:p-5 transition-colors ${dark ? 'bg-white/10 border border-white/15 hover:bg-white/15 text-white' : 'bg-white border-2 border-slate-200 hover:border-rr-pink text-rr-dark'}`}>
            <span className="relative shrink-0">
                <img src="/assets/coaches/andy-crook-leader-v3.jpg" alt="" width="52" height="52" loading="lazy" className="w-[52px] h-[52px] rounded-full object-cover object-top border-2 border-rr-pink/70" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rr-pink text-white flex items-center justify-center"><Phone className="w-3.5 h-3.5" /></span>
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-base font-black uppercase tracking-tight leading-tight">Prefer a quick chat?</span>
                <span className={`block mt-0.5 text-sm font-medium leading-snug ${dark ? 'text-white/75' : 'text-rr-charcoal/80'}`}>Book a free 15-minute call with Andy Crook.</span>
            </span>
            <span className="shrink-0 text-rr-pink font-black text-xl group-hover:translate-x-1 transition-transform" aria-hidden="true">→</span>
        </a>
    );
};

export default ITCallLink;
