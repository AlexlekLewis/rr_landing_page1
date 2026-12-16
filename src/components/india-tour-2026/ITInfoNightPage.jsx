import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Video, Clock, CalendarDays } from 'lucide-react';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import Navbar from '../Navbar';
import Footer from '../Footer';
import ITInfoNightForm from './ITInfoNightForm';
import ITBookNowCard from './ITBookNowCard';
import ITCallLink from './ITCallLink';
import { COVER, openSessions, fmtSessionLabel } from '../../lib/hpcInfoNight';
import heroTeamTalk from '../../assets/india-tour-2026/hero-team-talk.webp';
import heroTeamTalkSm from '../../assets/india-tour-2026/hero-team-talk-sm.webp';
import heroTeamTalkSmJpg from '../../assets/india-tour-2026/hero-team-talk-sm.jpg';

// Your hosts for every info night (Andy, 2 Dec 2026: "put both Alex and I in the information
// sessions as the hosts in the marketing"). Titles as on the Coaches page.
const HOSTS = [
    { name: 'Andy Crook', role: 'Academy Director', img: '/assets/coaches/andy-crook-leader-v3.jpg' },
    { name: 'Alex Lewis', role: 'Director of Cricket · Academy Head Coach', img: '/assets/coaches/alex-lewis-v2.jpg' },
];

// /tours/info-night: free info nights for the Rajasthan Royals HPC Camp 2027
// (Meta ads send players and parents here). Same look as /tours: dark hero with the September 2026
// team-talk photo, the brand pink/blue, Montserrat. Phone first: most visitors arrive from
// the Instagram/Facebook in-app browser, so the form sits straight under a short hero.
// Title and description: src/seo/pageSeo.js. Sessions and rules: src/lib/hpcInfoNight.js.

const scrollToForm = () => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });

const ITInfoNightPage = () => {
    const { trackEvent } = usePageAnalytics('/tours/info-night', { sections: ['hero', 'cover', 'register'] });
    const next = openSessions()[0];

    // Phones: a "Save my free place" bar stays on screen until the form is in view (Andy, 8 Dec 2026).
    // Hidden while the hero button is showing, while the form is on screen, and after a sign-up.
    const [barOn, setBarOn] = useState(false);
    const [signedUp, setSignedUp] = useState(false);
    const [coverOpen, setCoverOpen] = useState(false); // phones: the list folds behind a tap
    useEffect(() => {
        const hero = document.querySelector('[data-cta="hero-save-place"]');
        const form = document.getElementById('register');
        if (!hero || !form || typeof IntersectionObserver === 'undefined') return undefined;
        const seen = { hero: true, form: false };
        const io = new IntersectionObserver((entries) => {
            for (const e of entries) seen[e.target === hero ? 'hero' : 'form'] = e.isIntersecting;
            setBarOn(!seen.hero && !seen.form);
        }, { threshold: 0 });
        io.observe(hero);
        io.observe(form);
        return () => io.disconnect();
    }, []);

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            <Navbar variant="india-tour" navLinksOverride={[]} ctaLabelOverride="SAVE MY PLACE" ctaTargetOverride="register" />
            <main className="flex-1 w-full overflow-hidden">
                {/* Hero */}
                <section id="hero" className="relative overflow-hidden bg-rr-dark">
                    <picture>
                        <source type="image/webp" srcSet={`${heroTeamTalkSm} 800w, ${heroTeamTalk} 1600w`} sizes="100vw" />
                        <img src={heroTeamTalkSmJpg} alt="" aria-hidden="true" fetchpriority="high" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[center_45%] opacity-30" />
                    </picture>
                    <div className="absolute inset-0 bg-gradient-to-br from-rr-dark/95 via-rr-dark/80 to-rr-navy/90" />
                    <div className="absolute -top-24 -left-24 w-80 h-80 bg-rr-pink/25 rounded-full blur-[110px] pointer-events-none" />
                    <div className="absolute -bottom-24 -right-16 w-80 h-80 bg-rr-blue/30 rounded-full blur-[110px] pointer-events-none" />
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-rr-pink to-rr-blue" />

                    <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-6 pt-24 md:pt-36 pb-12 md:pb-20">
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                            className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/10 border border-white/15 rounded-full px-4 py-2 mb-5">
                            <span className="flex items-center gap-1.5 text-[11px] font-black text-white uppercase tracking-[0.18em]"><Video className="w-3.5 h-3.5 text-rr-pink" /> Online</span>
                            <span className="flex items-center gap-1.5 text-[11px] font-black text-white uppercase tracking-[0.18em]"><Clock className="w-3.5 h-3.5 text-rr-pink" /> 45 minutes</span>
                            <span className="text-[11px] font-black text-rr-pink uppercase tracking-[0.18em]">Free</span>
                        </motion.div>
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05 }}
                            className="text-4xl sm:text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-[0.95]">
                            Free <span className="block text-rr-pink">Info Night</span>
                        </motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                            className="mt-5 flex items-start gap-3 text-sm md:text-lg font-black text-white uppercase tracking-[0.12em] leading-snug max-w-3xl">
                            <span className="mt-2.5 h-px w-8 bg-gradient-to-r from-rr-pink to-rr-blue shrink-0" />
                            <span>Rajasthan Royals High Performance Centre Camp · Nagpur · 27 March – 10 April 2027</span>
                        </motion.p>
                        {/* Date and button straight after the headline, so they show on the first phone screen (Andy, 6 Dec 2026). */}
                        {next && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                                className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                                <button type="button" onClick={scrollToForm} data-cta="hero-save-place"
                                    className="group bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_28px_rgba(229,6,149,0.45)] inline-flex items-center justify-center gap-3 w-full sm:w-auto">
                                    Save my free place
                                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                                <span className="flex items-center justify-center sm:justify-start gap-2 text-sm text-white/75 font-bold">
                                    <CalendarDays className="w-4 h-4 text-rr-pink" /> Next: {fmtSessionLabel(next)} Melbourne time
                                </span>
                            </motion.div>
                        )}
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
                            className="mt-5 text-base md:text-xl text-white/80 font-medium leading-relaxed max-w-2xl">
                            For players aged 12 to 24 and their parents. 45 minutes online with your hosts, Andy Crook and Alex Lewis: the daily program, the coaches, safety and supervision, prices and payment plans. Bring your questions.
                        </motion.p>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.18 }}
                            className="mt-6 flex flex-wrap gap-x-6 gap-y-3" aria-label="Your hosts">
                            {HOSTS.map((h) => (
                                <div key={h.name} className="flex items-center gap-3 min-w-0">
                                    <img src={h.img} alt={h.name} width="56" height="56" loading="eager"
                                        className="w-14 h-14 rounded-full object-cover object-top border-2 border-rr-pink/70 shrink-0" />
                                    <div className="min-w-0">
                                        <div className="text-white font-black uppercase tracking-wide text-sm leading-tight">{h.name}</div>
                                        <div className="text-white/70 text-xs font-semibold leading-snug">{h.role}</div>
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.25 }}
                            className="mt-4 text-sm text-white/75 font-semibold">
                            Don’t want to wait? <a href="/tours#register" data-cta="hero-book-now" className="text-white font-black underline decoration-rr-pink decoration-2 underline-offset-4 hover:text-rr-pink">Secure your place now</a>
                        </motion.p>
                    </div>
                </section>

                {/* What we'll cover + the form */}
                <section className="bg-slate-50 py-10 md:py-20">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-8 lg:gap-12 items-start">
                        <div id="cover" className="order-2 lg:order-1 lg:sticky lg:top-28">
                            <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-2">In 45 minutes</p>
                            <h2 className="text-3xl md:text-4xl font-black text-rr-dark uppercase tracking-tight leading-none mb-5">What we’ll <span className="text-rr-pink">cover</span></h2>
                            <button type="button" onClick={() => setCoverOpen((o) => !o)} aria-expanded={coverOpen} aria-controls="cover-list" data-cta="cover-toggle"
                                className="lg:hidden w-full flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-5 py-4 text-left font-black text-rr-dark">
                                <span>{coverOpen ? 'Hide the list' : `See all ${COVER.length} topics`}</span>
                                <span className={`text-rr-pink text-xl leading-none transition-transform ${coverOpen ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
                            </button>
                            <ul id="cover-list" className={`space-y-3 ${coverOpen ? 'mt-4' : 'hidden'} lg:mt-0 lg:block`}>
                                {COVER.map((c) => (
                                    <li key={c} className="flex gap-3 text-[15px] md:text-base text-rr-charcoal font-medium leading-snug">
                                        <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-rr-pink/10 text-rr-pink flex items-center justify-center text-xs font-black">✓</span>
                                        {c}
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-7"><ITBookNowCard cta="info-night-secure-place" /></div>
                            <div className={`mt-4 ${signedUp ? '' : 'hidden lg:block'}`}><ITCallLink cta="info-night-call-link" /></div>
                        </div>
                        <div id="register" className="order-1 lg:order-2 scroll-mt-24">
                            <h2 className="sr-only">Save your place</h2>
                            <ITInfoNightForm onTrack={trackEvent} onDone={() => setSignedUp(true)} />
                            {!signedUp && <div className="mt-4"><ITCallLink cta="info-night-form-call-link" /></div>}
                        </div>
                    </div>
                </section>
            </main>
            <p className="bg-white py-5 px-6 text-center text-xs text-rr-charcoal/60 font-medium">Tour operated by Whitewall Sport Tours.</p>
            {next && (
                <div aria-hidden={!(barOn && !signedUp)}
                    className={`md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-rr-dark/95 backdrop-blur border-t border-white/10 transition-transform duration-300 ${barOn && !signedUp ? 'translate-y-0' : 'translate-y-full'}`}
                    data-sticky-save>
                    <button type="button" onClick={scrollToForm} data-cta="sticky-save-place" tabIndex={barOn && !signedUp ? 0 : -1}
                        className="w-full bg-rr-pink active:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-6 py-3.5 rounded-full">
                        Save my free place
                    </button>
                    <p className="mt-1.5 text-center text-[11px] text-white/70 font-bold">Next: {fmtSessionLabel(next)} · Free · 45 min on Zoom</p>
                </div>
            )}
            <Footer />
        </div>
    );
};

export default ITInfoNightPage;
