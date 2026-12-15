import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { PromoLoop } from './HpcFilm';
import { HEADLINE, BOOK_HREF, HUB_ROUTE } from './hpcHubCopy';
import { openSessions, fmtSessionLabel } from '../../lib/hpcInfoNight';
import { withSource } from '../../lib/hpcQuestion';
import { TOUR_DATES_LABEL, priceTier, DEPOSIT } from '../../lib/hpcCamp2027';

// ---------------------------------------------------------------------------
// HPC Camp 2027 banner: a self-contained card any page can drop in (built for the home page,
// NOT placed: another session owns that page). It shows Andy's 15s film (muted loop, no sound
// control, so it stays quiet inside another page), "Where IPL stars train.", the next free Info
// Night, and two buttons into the funnel.
//
// USAGE
//   import HpcFunnelBanner from '../india-tour-2026/HpcFunnelBanner';
//   <HpcFunnelBanner source="homepage" />
//
//   source   adds ?utm_source=<source>&utm_medium=onsite to both links, so /tours and the booking
//            form record where the visitor came from (the attribution store keeps it).
//   className  optional, for the outer <section> (e.g. extra margin).
//
// Links: "Join a free Info Night" → /tours/info-night?session=<next night>&utm_… (that night is
// preselected in the form); "Secure your place" → /tours?utm_…#register. Renders nothing once
// bookings close.
// ---------------------------------------------------------------------------

const HpcFunnelBanner = ({ source, className = '' }) => {
    if (priceTier() === 'closed') return null;
    const next = openSessions()[0] || null;
    const infoHref = withSource(next ? `/tours/info-night?session=${next.id}` : `${HUB_ROUTE}#info-night`, source);
    const bookHref = withSource(BOOK_HREF, source);
    const tag = source ? `-${String(source).replace(/[^a-z0-9-]/gi, '').toLowerCase()}` : '';

    return (
        <section className={`px-4 sm:px-6 py-10 md:py-14 bg-white ${className}`} data-hpc-banner>
            <div className="relative overflow-hidden max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-rr-dark via-rr-navy to-rr-blue text-white">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-rr-pink/25 rounded-full blur-[110px] pointer-events-none" />
                <div className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,240px)_1fr] md:grid-cols-[300px_1fr] items-stretch">
                    <Link to={infoHref} aria-label="Join a free Info Night" className="relative block h-[240px] sm:h-auto sm:min-h-[360px]" data-cta={`hpc-banner-film${tag}`}>
                        <PromoLoop soundControl={false} rounded="rounded-none" className="absolute inset-0" />
                        <div className="hidden sm:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-rr-dark/60 to-transparent pointer-events-none" />
                    </Link>
                    <div className="p-5 sm:p-8 md:p-12 flex flex-col justify-center">
                        <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-rr-pink">Rajasthan Royals HPC Camp 2027</p>
                        <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tighter leading-[0.92]">
                            {HEADLINE.replace(' stars train.', '')} <span className="text-rr-pink block">stars train.</span>
                        </h2>
                        <p className="mt-3 text-xs sm:text-sm md:text-base text-white/80 font-semibold leading-snug">
                            Two weeks in Nagpur, India · {TOUR_DATES_LABEL} · Players aged 12–24
                        </p>
                        {next && (
                            <p className="mt-3 inline-flex items-center gap-2 text-xs sm:text-sm font-black text-white">
                                <CalendarDays className="w-4 h-4 text-rr-pink shrink-0" aria-hidden="true" />
                                Next free Info Night: {fmtSessionLabel(next)}
                            </p>
                        )}
                        <div className="mt-5 flex flex-col sm:flex-row gap-2 sm:gap-3">
                            <Link to={infoHref} data-cta={`hpc-banner-infonight${tag}`}
                                className="group inline-flex items-center justify-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-wider text-xs sm:text-sm px-4 sm:px-6 py-3 sm:py-3.5 rounded-full transition-colors">
                                Join a free Info Night <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                            </Link>
                            <Link to={bookHref} data-cta={`hpc-banner-secure${tag}`}
                                className="inline-flex items-center justify-center bg-white/10 hover:bg-white hover:text-rr-dark border border-white/30 text-white font-black uppercase tracking-wider text-xs sm:text-sm px-4 sm:px-6 py-3 sm:py-3.5 rounded-full transition-colors">
                                {priceTier() === 'early' ? `Secure your spot for $${DEPOSIT}` : 'Secure your place'}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HpcFunnelBanner;
