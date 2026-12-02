import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Trophy, Plane, Tag, ArrowRight, ChevronDown, MessageCircle, Mail, Video, Clock, Users } from 'lucide-react';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import { track as pixel } from '../../lib/metaPixel';
import Navbar from '../Navbar';
import Footer from '../Footer';
import HpcHero from './HpcHero';
import HpcQuestionForm from './HpcQuestionForm';
import ITInfoNightForm from './ITInfoNightForm';
import { faq, priceLine, scrollToId, HOSTS, BOOK_HREF, PRICES_HREF } from './hpcHubCopy';
import { COVER, openSessions, fmtSessionLabel } from '../../lib/hpcInfoNight';
import { smsHref } from '../../lib/hpcQuestion';
import { SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';

// ---------------------------------------------------------------------------
// rramelbourne.com/hpc: the ONE short link for the Rajasthan Royals HPC Camp 2027 (Andy,
// 2 Dec 2026). Meta ads, emails, the Instagram bio and WhatsApp all point here. Three clear
// choices: a free Info Night (primary), ask a question, or secure your place (/tours#register).
// Same look as /tours (Navbar india-tour variant, Footer, rr-* colours, Montserrat).
// Words and Q&A: ./hpcHubCopy.js (every answer from site copy). Title/description:
// src/seo/pageSeo.js. /hpc#info-night and /hpc#questions scroll to the section on load.
// ---------------------------------------------------------------------------

const NAV_LINKS = [
    { label: 'INFO NIGHT', id: 'info-night' },
    { label: 'Q&A', id: 'questions' },
];
const HASH_TARGETS = ['info-night', 'questions', 'secure'];

const Eyebrow = ({ children, tone = 'pink' }) => (
    <p className={`text-xs font-black uppercase tracking-[0.28em] mb-3 ${tone === 'pink' ? 'text-rr-pink' : 'text-white/70'}`}>{children}</p>
);

// ---- Key facts -------------------------------------------------------------------------------
const Facts = ({ price }) => {
    const items = [
        { icon: CalendarDays, big: 'Two weeks', small: '14 nights on site at the Royals HPC' },
        { icon: Trophy, big: 'Royals coaching', small: 'Coached by Royals staff in Nagpur' },
        { icon: Plane, big: 'Flights & meals', small: 'Flights, meals and coaching included' },
        ...(price ? [{ icon: Tag, big: `From ${price.from}`, small: price.note, accent: true }] : []),
    ];
    return (
        <section className="bg-white border-b border-slate-100" aria-label="Key facts">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
                <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
                    {items.map(({ icon: Icon, big, small, accent }) => (
                        <li key={big} className={`rounded-2xl p-4 md:p-6 ${accent ? 'bg-rr-dark text-white' : 'bg-slate-50 text-rr-dark border border-slate-100'}`}>
                            <Icon className="w-6 h-6 text-rr-pink" aria-hidden="true" />
                            <p className="mt-3 text-lg md:text-2xl font-black uppercase tracking-tight leading-none">{big}</p>
                            <p className={`mt-2 text-xs md:text-sm font-semibold leading-snug ${accent ? 'text-white/75' : 'text-rr-charcoal/80'}`}>{small}</p>
                        </li>
                    ))}
                </ul>
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    {price && <p className="text-xs md:text-sm text-rr-charcoal/70 font-medium">Everyone else from {price.everyoneElse}. Academy members save $500 on every option.</p>}
                    <Link to={PRICES_HREF} data-cta="hpc-facts-prices" className="inline-flex items-center gap-2 text-sm font-black text-rr-pink uppercase tracking-wider hover:underline">
                        See full prices and what’s included <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </section>
    );
};

// ---- Free Info Night ---------------------------------------------------------------------------
const Hosts = () => (
    <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3" aria-label="Your hosts">
        {HOSTS.map((h) => (
            <div key={h.name} className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-2 sm:gap-4 bg-white rounded-2xl border border-slate-200 p-3 sm:pr-4">
                <img src={h.img} alt={h.name} width="64" height="64" loading="lazy" className="w-16 h-16 rounded-full object-cover object-top border-2 border-rr-pink/70 shrink-0" />
                <div className="min-w-0">
                    <div className="text-rr-dark font-black uppercase tracking-wide text-sm leading-tight">{h.name}</div>
                    <div className="text-rr-charcoal/70 text-[11px] sm:text-xs font-semibold leading-snug mt-0.5">{h.role}</div>
                </div>
            </div>
        ))}
    </div>
);

const InfoNight = ({ sessions, onTrack }) => (
    <section className="bg-slate-50 py-14 md:py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] gap-x-14 gap-y-8 items-start">
            {/* Phones: intro and hosts, then the form, then what we'll cover. Desktop: words left, form right. */}
            <div className="lg:col-start-1 lg:row-start-1">
                <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 bg-white border border-slate-200 rounded-full px-4 py-2 mb-5">
                    <span className="flex items-center gap-1.5 text-[11px] font-black text-rr-dark uppercase tracking-[0.16em]"><Video className="w-3.5 h-3.5 text-rr-pink" /> Zoom</span>
                    <span className="flex items-center gap-1.5 text-[11px] font-black text-rr-dark uppercase tracking-[0.16em]"><Clock className="w-3.5 h-3.5 text-rr-pink" /> 45 min</span>
                    <span className="text-[11px] font-black text-rr-pink uppercase tracking-[0.16em]">Free</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-rr-dark uppercase tracking-tighter leading-[0.92]">
                    Join a free <span className="block text-rr-pink">Info Night</span>
                </h2>
                <p className="mt-5 text-base md:text-lg text-rr-charcoal font-medium leading-relaxed">
                    45 minutes on Zoom, 8pm Melbourne time, with Andy Crook and Alex Lewis. Bring your questions.
                </p>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-black text-rr-dark">
                    <Users className="w-4 h-4 text-rr-pink" aria-hidden="true" /> Players and parents welcome.
                </p>
                <Hosts />
            </div>
            <div id="info-night-form" className="scroll-mt-24 lg:col-start-2 lg:row-start-1 lg:row-span-2">
                <h3 className="sr-only">Save your place at an Info Night</h3>
                {sessions.length ? (
                    <ITInfoNightForm onTrack={onTrack} scrollTargetId="info-night-form" />
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-7 sm:p-10 text-center" data-no-sessions>
                        <h3 className="text-2xl md:text-3xl font-black text-rr-dark uppercase tracking-tight">No Info Nights are open right now</h3>
                        <p className="text-rr-charcoal font-medium mt-4">Ask us anything and Andy or Alex will reply, or go straight to booking.</p>
                        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
                            <button type="button" onClick={() => scrollToId('questions')} data-cta="hpc-nosessions-question" className="inline-flex items-center justify-center bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full">Ask a question</button>
                            <Link to={BOOK_HREF} data-cta="hpc-nosessions-secure" className="inline-flex items-center justify-center border-2 border-slate-200 hover:border-rr-pink text-rr-dark font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full">Secure your place</Link>
                        </div>
                    </div>
                )}
            </div>

            <div className="lg:col-start-1 lg:row-start-2">
                <h3 className="text-xs font-black text-rr-dark uppercase tracking-widest">What we’ll cover</h3>
                <ul className="mt-3 space-y-2.5">
                    {COVER.map((c) => (
                        <li key={c} className="flex gap-3 text-[15px] text-rr-charcoal font-medium leading-snug">
                            <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-rr-pink/10 text-rr-pink flex items-center justify-center text-xs font-black" aria-hidden="true">✓</span>
                            {c}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </section>
);

// ---- Questions & answers -----------------------------------------------------------------------
const FaqItem = ({ item, open, onToggle }) => (
    <li className="border-b border-slate-200 last:border-0">
        <h3>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={`faq-${item.id}`}
                id={`faq-${item.id}-q`}
                data-faq={item.id}
                className="w-full flex items-center justify-between gap-4 py-4 md:py-5 text-left"
            >
                <span className="text-base md:text-lg font-black text-rr-dark leading-snug">{item.q}</span>
                <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center transition-colors ${open ? 'bg-rr-pink text-white' : 'bg-slate-100 text-rr-dark'}`}>
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </span>
            </button>
        </h3>
        <div id={`faq-${item.id}`} role="region" aria-labelledby={`faq-${item.id}-q`} hidden={!open} className="pb-5 pr-2 md:pr-12">
            {item.a.map((p) => <p key={p} className="text-[15px] md:text-base text-rr-charcoal font-medium leading-relaxed mb-2 last:mb-0">{p}</p>)}
            {item.link && (
                <Link to={item.link.href} data-cta={`hpc-faq-${item.id}`} className="mt-3 inline-flex items-center gap-2 text-sm font-black text-rr-pink hover:underline">
                    {item.link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
            )}
        </div>
    </li>
);

const Questions = ({ onTrack }) => {
    const items = useMemo(() => faq(), []);
    const [open, setOpen] = useState(items[0]?.id || null);
    return (
        <section className="bg-white py-14 md:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="max-w-3xl">
                    <Eyebrow>Questions & answers</Eyebrow>
                    <h2 className="text-4xl md:text-6xl font-black text-rr-dark uppercase tracking-tighter leading-[0.92]">
                        Your questions, <span className="text-rr-pink">answered</span>
                    </h2>
                    <p className="mt-5 text-base md:text-lg text-rr-charcoal font-medium leading-relaxed">
                        Straight answers for players and parents. Can’t see yours? Ask us below.
                    </p>
                </div>

                <ul className="mt-8 md:mt-10 max-w-4xl border-t border-slate-200" data-faq-list>
                    {items.map((item) => (
                        <FaqItem key={item.id} item={item} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} />
                    ))}
                </ul>

                <div id="ask" className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-12 items-start scroll-mt-24">
                    <div>
                        <h3 className="text-3xl md:text-4xl font-black text-rr-dark uppercase tracking-tight leading-none">
                            Ask us <span className="text-rr-pink">anything</span>
                        </h3>
                        <p className="mt-3 mb-6 text-rr-charcoal font-medium">Andy or Alex will reply within one business day.</p>
                        <HpcQuestionForm onTrack={onTrack} />
                    </div>
                    <div className="space-y-4 lg:pt-[92px]">
                        <div className="rounded-2xl bg-gradient-to-br from-rr-dark via-rr-navy to-rr-blue p-6 md:p-8 text-white">
                            <h3 className="text-2xl font-black uppercase tracking-tight">Prefer to text?</h3>
                            <p className="mt-2 text-white/80 font-medium">Send us a text and we’ll get back to you.</p>
                            <a href={smsHref()} data-cta="hpc-text" className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-6 py-4 rounded-full transition-colors">
                                <MessageCircle className="w-4 h-4" aria-hidden="true" /> Text {SMS_DISPLAY}
                            </a>
                            <a href={`mailto:${INFO_EMAIL}?subject=${encodeURIComponent('HPC Camp 2027 question')}`} data-cta="hpc-email" className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-white/30 hover:border-rr-pink text-white font-black tracking-wide text-sm px-6 py-3.5 rounded-full transition-colors break-all">
                                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" /> {INFO_EMAIL}
                            </a>
                        </div>
                        <button type="button" onClick={() => scrollToId('info-night')} data-cta="hpc-ask-live" className="w-full text-left rounded-2xl border border-slate-200 bg-slate-50 hover:border-rr-pink p-5 md:p-6 transition-colors">
                            <span className="block text-base font-black text-rr-dark">Or ask Andy and Alex live at the next Info Night.</span>
                            <span className="mt-1 inline-flex items-center gap-2 text-sm font-black text-rr-pink uppercase tracking-wider">Save a free place <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

// ---- Secure your place ---------------------------------------------------------------------------
const Secure = ({ price }) => (
    <section className="bg-white pb-16 md:pb-24 px-4 sm:px-6">
        <div className="relative overflow-hidden max-w-6xl mx-auto rounded-3xl bg-rr-dark text-white px-6 py-10 md:px-14 md:py-16">
            <div className="absolute -top-24 -right-16 w-80 h-80 bg-rr-pink/25 rounded-full blur-[110px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-16 w-80 h-80 bg-rr-blue/30 rounded-full blur-[110px] pointer-events-none" />
            <div className="relative grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-8 items-center">
                <div>
                    <Eyebrow tone="light">Ready to go?</Eyebrow>
                    <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.92]">
                        Secure <span className="text-rr-pink">your place</span>
                    </h2>
                    {price ? (
                        <p className="mt-5 text-base md:text-lg text-white/85 font-medium leading-relaxed">
                            <span className="font-black text-white">From {price.from}</span> · {price.note}. Everyone else from {price.everyoneElse}. Flights, 14 nights at the centre, meals and coaching in one price.
                        </p>
                    ) : (
                        <p className="mt-5 text-base md:text-lg text-white/85 font-medium">Bookings for this camp have closed.</p>
                    )}
                    {price?.tier === 'early' && <p className="mt-3 text-sm font-black text-rr-pink uppercase tracking-widest">Early Bird prices end 31 December</p>}
                </div>
                {price && (
                    <div className="flex flex-col gap-3">
                        <Link to={BOOK_HREF} data-cta="hpc-secure-block" className="group w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-wider whitespace-nowrap text-base sm:text-lg px-6 sm:px-8 py-5 rounded-full transition-all duration-300 shadow-[0_0_36px_rgba(225,31,143,0.45)]">
                            Secure your place <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                        </Link>
                        <Link to={PRICES_HREF} data-cta="hpc-secure-prices" className="text-center text-sm font-bold text-white/75 hover:text-white underline-offset-4 hover:underline">See every price and payment plan</Link>
                    </div>
                )}
            </div>
        </div>
    </section>
);

// ---- Mobile sticky bar ---------------------------------------------------------------------------
// Shows once the hero's buttons are off screen; hides while the Info Night form, the booking
// block or the footer is in view, so it never covers them. Respects the iPhone home bar.
const StickyBar = ({ hasSessions, canBook }) => {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const ids = ['hero', 'info-night-form', 'secure', 'hpc-footer'];
        const visible = new Set();
        let io;
        try {
            io = new IntersectionObserver((entries) => {
                entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
                setShow(visible.size === 0);
            }, { threshold: 0 });
            ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
        } catch { return undefined; }
        return () => io?.disconnect();
    }, []);
    if (!hasSessions && !canBook) return null;
    return (
        <div
            className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-rr-dark/95 backdrop-blur border-t border-white/10 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${show ? 'translate-y-0' : 'translate-y-full'}`}
            aria-hidden={!show}
            data-sticky-bar
        >
            <div className="flex gap-2">
                {hasSessions && (
                    <button type="button" tabIndex={show ? 0 : -1} onClick={() => scrollToId('info-night')} data-cta="hpc-sticky-infonight"
                        className="flex-1 inline-flex items-center justify-center bg-rr-pink text-white font-black uppercase tracking-wide whitespace-nowrap text-[13px] px-2 py-3.5 rounded-full">
                        Free Info Night
                    </button>
                )}
                {canBook && (
                    <Link to={BOOK_HREF} tabIndex={show ? 0 : -1} data-cta="hpc-sticky-secure"
                        className={`flex-1 inline-flex items-center justify-center font-black uppercase tracking-wide whitespace-nowrap text-[13px] px-2 py-3.5 rounded-full ${hasSessions ? 'bg-white text-rr-dark' : 'bg-rr-pink text-white'}`}>
                        Secure your place
                    </Link>
                )}
            </div>
        </div>
    );
};

// ---- The page ------------------------------------------------------------------------------------
const HpcHub = () => {
    const { trackEvent } = usePageAnalytics('/hpc', { sections: ['hero', 'facts', 'info-night', 'questions', 'secure'] });
    const sessions = useMemo(() => openSessions(), []);
    const price = useMemo(() => priceLine(), []);
    const viewed = useRef(false);

    useEffect(() => {
        if (viewed.current) return;
        viewed.current = true;
        pixel('ViewContent', { content_name: 'HPC Camp 2027 hub', content_category: 'hpc-camp-2027' });
    }, []);

    // Links can go straight to a section: /hpc#info-night, /hpc#questions (and #secure). The page
    // renders after the lazy route loads, so wait a moment before scrolling.
    useEffect(() => {
        const id = window.location.hash.replace('#', '');
        if (!HASH_TARGETS.includes(id)) { window.scrollTo(0, 0); return undefined; }
        const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            <Navbar variant="india-tour" navLinksOverride={NAV_LINKS} ctaLabelOverride="SECURE YOUR PLACE" ctaTargetOverride="secure" />
            <main className="flex-1 w-full overflow-hidden">
                <div id="hero">
                    <HpcHero early={price?.tier === 'early'} nextNight={sessions[0] ? fmtSessionLabel(sessions[0]) : null} />
                </div>
                <div id="facts"><Facts price={price} /></div>
                <div id="info-night" className="scroll-mt-16"><InfoNight sessions={sessions} onTrack={trackEvent} /></div>
                <div id="questions" className="scroll-mt-16"><Questions onTrack={trackEvent} /></div>
                <div id="secure" className="scroll-mt-24"><Secure price={price} /></div>
            </main>
            <div id="hpc-footer">
                <p className="bg-white py-5 px-6 text-center text-xs text-rr-charcoal/60 font-medium">Tour operated by Whitewall Sport Tours.</p>
                <Footer />
            </div>
            <StickyBar hasSessions={sessions.length > 0} canBook={Boolean(price)} />
        </div>
    );
};

export default HpcHub;
