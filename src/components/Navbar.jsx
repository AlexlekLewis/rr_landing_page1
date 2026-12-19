import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Button from './Button';
import { ROUTE as ELITE_ROUTE, earlyBirdLive } from '../lib/eliteProgram2027';
import { priceTier as hpcPriceTier, DEPOSIT as HPC_DEPOSIT } from '../lib/hpcCamp2027';
import { PROGRAM_ROW as LP_JR_DAY_ROW, LP_JR_DAY_ROUTE, lpJrDayOpen } from './lower-plenty-junior-royals-day/lpJrDayPromo';

const LP1_NAV = [
    { label: 'PROGRAM OVERVIEW', id: 'program-overview' },
    { label: 'COACHING & LEADERSHIP', id: 'coaches' },
    { label: 'FAQ', id: 'faq' },
];

const LP2_NAV = [
    { label: 'THE PROGRAM', id: 'program-at-a-glance' },
    { label: 'PRICING', id: 'pricing' },
];

const LC_NAV = [
    { label: 'PROGRAM', id: 'program-overview' },
    { label: 'COACHES', id: 'coaches' },
    { label: 'APP', id: 'app' },
    { label: 'LOCATIONS', id: 'locations' },
];

// India Tour 2026 — on-page section anchors (ids set in IndiaTour2026.jsx)
const IT_NAV = [
    // Andy, 2 Dec 2026: "very bunched up", so four links. Sept 2026, videos and packing
    // are a scroll away under these.
    { label: 'EXPERIENCE', id: 'inside' },
    { label: 'THE HPC', id: 'home-of-the-royals' },
    { label: 'COACHES', id: 'coaching' },
    { label: 'PRICES', id: 'pricing' },
];

const HOME_NAV = [
    { label: 'About', id: 'about' },
    { label: 'Coaches', id: 'coaches' },
    { label: 'Private Coaching', route: '/private-coaching' },
    { label: 'Coach With Us', route: '/careers' },
    { label: 'News', route: '/news' },
    { label: 'FAQ', id: 'faq' },
];

// Mickleham Open Day — real on-page sections (anchors that exist on the page)
const MICKLEHAM_NAV = [
    { label: 'THE DAY', id: 'whats-on' },
    { label: 'THE PROGRAM', id: 'elite-info' },
];

// The Coaches page — on-page section anchors
const COACHES_NAV = [
    { label: 'LEADERSHIP', id: 'leadership' },
    { label: 'OUR MISSION', id: 'mission' },
    { label: 'THE COACHES', id: 'bios' },
];

// Private Coaching page — on-page section anchors
const PC_NAV = [
    { label: 'HOW IT WORKS', id: 'how-it-works' },
    { label: 'COACHES', id: 'coaches' },
    { label: 'PRICING', id: 'pricing' },
];

// This dropdown appears on EVERY page, so a stale badge here is wrong everywhere.
// Two rules: only claim "now open"/"enrolling" for something a visitor can join
// today, and only link to pages that render this Navbar. /elite-royals is now the
// Elite Program 2027 page, open and with this Navbar, so it is back (9 Dec 2026).
// The Masterclass was added 20 Aug 2026; it renders this Navbar (variant
// 'masterclass'), so it satisfies the same rule.
//
// Ordered: things a visitor can join today first, closed programs last.
// BADGE REVIEW DATES — a badge here is wrong on every page once it expires:
//   Holiday early bird — 30 Aug 2026
//   Masterclass        — 13 Sep 2026 (drop the row after the second session)
//   Open Age T20 Trial + Junior sessions with Sid — both finished 4–5 Oct;
//                        rows taken off 16 Oct 2026. Pages stay up, closed.
//   Junior Royals      — Term 4: Mondays at Mickleham (26 Oct – 14 Dec), Wednesdays
//                        at Cranbourne North (28 Oct – 16 Dec), 5–7pm (Alex, 19 Oct 2026). REVIEW 16 DEC 2026.
//   Junior Royals are coming to Lower Plenty — $10, Sun 25 Oct 2026, ages 7–12
//                        (Alex, 16 Oct 2026). The row hides itself when
//                        registrations close, Fri 23 Oct 9:00pm (lpJrDayOpen).
//                        REVIEW 26 OCT 2026: pull the row and its import.
//   Spin Club          — every Wednesday, weekly subscription, $60 incl. GST
//                        (Alex, 27 Nov 2026; spin-club/scOptions.js).
//                        REVIEW 18 DEC 2026: Christmas break until 27 Jan.
export const PROGRAMS_DROPDOWN = [
    // Elite Program 2027 (Andy, 9 Dec 2026: "make this discoverable now on home page"). The page
    // now renders this Navbar. The badge switches itself after the early bird (31 Dec 2026).
    { label: 'Elite Program 2027 · ages 10-25', route: ELITE_ROUTE, badge: earlyBirdLive() ? 'Early bird until 31 Dec' : 'Starts 13 April 2027', badgeColor: 'bg-rr-pink' },
    ...(lpJrDayOpen() ? [{ label: LP_JR_DAY_ROW.navLabel, route: LP_JR_DAY_ROUTE, badge: LP_JR_DAY_ROW.navBadge, badgeColor: 'bg-rr-pink' }] : []),
    { label: 'Spin Club · Spinners 10-25', route: '/spin-club', badge: 'Wednesdays · $60 a week', badgeColor: 'bg-rr-pink' },
    // REVIEW 16 Dec 2026 — last Term 4 session; the badge is wrong after that.
    // Holiday camp (/junior-royals-holiday) taken off every promo surface 5 Oct 2026
    // (Alex): that camp finished 2 Oct. The page stays at its address for old links.
    { label: 'Junior Royals', route: '/junior-royals', badge: 'Join any week', badgeColor: 'bg-green-500' },
    { label: 'Performance Squads', route: '/performance-squads', badge: 'Register Your Interest', badgeColor: 'bg-green-500' },
    { label: 'Private Coaching', route: '/private-coaching', badge: 'Enquire now · all four centres', badgeColor: 'bg-green-500' },
    // Closed but real — it belongs here rather than in the home-page modal.
    { label: 'Rajasthan Royals High Performance Centre Camp · India', route: '/tours', badge: hpcPriceTier() === 'early' ? `Early Bird · secure for $${HPC_DEPOSIT}` : 'Now Booking', badgeColor: 'bg-green-500' },
];

// navLinksOverride replaces the variant's section links (e.g. /junior-royals).
// ctaLabelOverride / ctaTargetOverride let a page whose call to action changes
// with its own state (the open age trial: "book" once dates exist, "get the
// dates" before that) set the bar's button without this file importing that
// page's config. Every existing caller passes neither and is unaffected.
const Navbar = ({ variant = 'lp1', onRegisterClick, ctaLabelOverride, ctaTargetOverride, navLinksOverride }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [programsOpen, setProgramsOpen] = useState(false);
    const [mobileProgramsOpen, setMobileProgramsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const isLP2 = variant === 'lp2';
    const isLP3 = variant === 'lp3';
    const isHoliday = variant === 'holiday';
    const isHome = variant === 'home';
    const isLittleCrickets = variant === 'junior-royals';
    const isShop = variant === 'shop';
    const isPowerGame = variant === 'power-game';
    const isMickleham = variant === 'mickleham';
    const isCoaches = variant === 'coaches';
    const isPrivateCoaching = variant === 'private-coaching';
    const isIndiaTour = variant === 'india-tour';
    const isPerformanceSquads = variant === 'performance-squads';
    // Selected-player welcome page: same chrome as Performance Squads, but the CTA
    // takes a selected player to the confirmation form, not the trial registration.
    const isPSWelcome = variant === 'performance-squads-welcome';
    const isMasterclass = variant === 'masterclass';
    // Open age T20 trial. Same chrome as Performance Squads, but its own CTA:
    // the squads variant's REGISTER INTEREST points at a booking panel this
    // page does not have while its dates are pending.
    const isOpenAgeTrial = variant === 'open-age-trial';

    const navLinks = navLinksOverride || ((isLP3 || isHoliday || isShop || isPerformanceSquads || isPSWelcome || isMasterclass || isPowerGame || isOpenAgeTrial) ? [] : isIndiaTour ? IT_NAV : isPrivateCoaching ? PC_NAV : isCoaches ? COACHES_NAV : isMickleham ? MICKLEHAM_NAV : isHome ? HOME_NAV : isLittleCrickets ? LC_NAV : (isLP2 ? LP2_NAV : LP1_NAV));
    // Standalone pages (Mickleham, Coaches, Private Coaching, India Tour) get the full site nav: Home + the Programs dropdown of live pages.
    const showProgramsDropdown = isHome || isMickleham || isCoaches || isPrivateCoaching || isIndiaTour || isPerformanceSquads || isPSWelcome || isMasterclass || isOpenAgeTrial;
    const showHomeLink = isMickleham || isCoaches || isPrivateCoaching || isIndiaTour || isPerformanceSquads || isPSWelcome || isMasterclass || isOpenAgeTrial;
    const showCTA = !isShop && !isPowerGame;
    const showHamburger = !isShop;

    // Junior Royals (isLittleCrickets): the CTA points at the Term 4 booking form
    // (Mondays at Mickleham, Wednesdays at Cranbourne North, paid from 19 Oct 2026). One
    // label on the whole page: "Secure Your Place".
    const ctaLabel = ctaLabelOverride || (isPSWelcome ? 'CONFIRM YOUR PLACE' : isMasterclass ? 'BOOK YOUR PLACE' : isPerformanceSquads ? 'REGISTER INTEREST' : isIndiaTour ? 'BOOK NOW' : isHome ? 'REGISTER NOW' : isMickleham ? 'BOOK ELITE TRIAL' : isCoaches ? 'EXPLORE PROGRAMS' : isLittleCrickets ? 'SECURE YOUR PLACE' : isLP2 ? 'SECURE YOUR PLACE NOW' : isHoliday ? 'SECURE YOUR PLACE' : 'REGISTER INTEREST');
    const ctaTarget = ctaTargetOverride || (isPSWelcome ? 'confirm' : isMasterclass ? 'register' : isPerformanceSquads ? 'register-pay' : isIndiaTour ? 'register' : isMickleham ? 'register' : isCoaches ? 'join' : isPrivateCoaching ? 'eoi-form' : isLP2 ? 'checkout' : isHoliday ? 'secure-form' : isLittleCrickets ? 'registration-form' : 'apply-form');

    const scrollToForm = () => {
        if (isHome && onRegisterClick) {
            onRegisterClick();
            setMobileMenuOpen(false);
            return;
        }
        document.getElementById(ctaTarget)?.scrollIntoView({ behavior: 'smooth' });
        setMobileMenuOpen(false);
    };

    const handleNavClick = (id) => {
        // Pages with folded sections (e.g. /tours "Everything about the camp") open the one asked for.
        try { window.dispatchEvent(new CustomEvent('rr:open-section', { detail: id })); } catch { /* old browsers */ }
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        setMobileMenuOpen(false);
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setProgramsOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 py-2 transition-all duration-300">
                <div
                    className="absolute inset-0 shadow-lg"
                    style={{ background: 'var(--color-rr-pink)' }}
                />

                <div className="relative container mx-auto px-6 flex justify-between items-center">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-4">
                        <img
                            src="/assets/MELBOURNE_OFFICIAL.png"
                            alt="Rajasthan Royals Academy Melbourne"
                            className="h-16 md:h-24 w-auto object-contain brightness-0 invert"
                        />
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center space-x-6">
                        {/* Home link (standalone pages) */}
                        {showHomeLink && (
                            <Link to="/" className="text-sm font-semibold text-white hover:text-pink-200 transition-colors">
                                HOME
                            </Link>
                        )}

                        {/* Programs dropdown */}
                        {showProgramsDropdown && (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setProgramsOpen(o => !o)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-white hover:text-pink-200 transition-colors"
                                >
                                    <span className="whitespace-nowrap">PROGRAMS</span>
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${programsOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {programsOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.97 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute top-full left-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60]"
                                        >
                                            {PROGRAMS_DROPDOWN.map((p, i) => {
                                                const borderClass = i < PROGRAMS_DROPDOWN.length - 1 ? 'border-b border-slate-100' : '';
                                                if (p.comingSoon) {
                                                    return (
                                                        <div
                                                            key={p.label}
                                                            className={`flex items-center justify-between px-5 py-4 ${borderClass}`}
                                                        >
                                                            <p className="font-black text-rr-dark text-sm uppercase tracking-wide">{p.label}</p>
                                                            <span className="shrink-0 px-2.5 py-1 rounded-full bg-rr-pink/10 text-rr-pink text-[10px] font-bold uppercase tracking-wider">
                                                                {p.badge}
                                                            </span>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <Link
                                                        key={p.route}
                                                        to={p.route}
                                                        onClick={() => setProgramsOpen(false)}
                                                        className={`flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors group ${borderClass}`}
                                                    >
                                                        <div>
                                                            <p className="font-black text-rr-dark text-sm uppercase tracking-wide">{p.label}</p>
                                                            <div className="flex items-center gap-1.5 mt-1">
                                                                <span className={`w-1.5 h-1.5 rounded-full ${p.badgeColor}`} />
                                                                <span className="text-xs font-bold text-rr-charcoal/60 uppercase tracking-wide">{p.badge}</span>
                                                            </div>
                                                        </div>
                                                        <ChevronDown className="w-4 h-4 text-rr-charcoal/30 -rotate-90 group-hover:text-rr-pink group-hover:translate-x-1 transition-all" />
                                                    </Link>
                                                );
                                            })}
                                            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                                                <Link
                                                    to="/programs"
                                                    onClick={() => { setProgramsOpen(false); setTimeout(() => document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' }), 100); }}
                                                    className="text-xs font-bold text-rr-pink hover:text-rr-light-pink uppercase tracking-widest transition-colors"
                                                >
                                                    View All Programs →
                                                </Link>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {navLinks.map((link) => (
                            link.route ? (
                                <Link
                                    key={link.route}
                                    to={link.route}
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-pink-300 transition-colors whitespace-nowrap"
                                >
                                    {link.label.toUpperCase()}
                                    {link.tag && (
                                        <span className="inline-flex items-center gap-1 text-green-300 font-bold">
                                            ({link.tag.toUpperCase()})
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                        </span>
                                    )}
                                </Link>
                            ) : (
                                <a
                                    key={link.id}
                                    href={`#${link.id}`}
                                    onClick={(e) => { e.preventDefault(); handleNavClick(link.id); }}
                                    className="text-sm font-semibold text-white hover:text-pink-300 transition-colors whitespace-nowrap"
                                >
                                    {link.label.toUpperCase()}
                                </a>
                            )
                        ))}

                        {/* Shop link */}
                        <Link
                            to="/academy-shop"
                            className="flex items-center gap-1.5 text-sm font-black text-white bg-rr-blue hover:bg-rr-dark px-4 py-1.5 rounded-full transition-all duration-200 uppercase tracking-widest"
                        >
                            🛒 Shop
                        </Link>

                        {!isLP3 && showCTA && (
                            <Button onClick={scrollToForm} variant={isHome ? "white" : "blue"} className="text-sm px-6 py-2">
                                {ctaLabel}
                            </Button>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    {!isLP3 && showHamburger && (
                        <button
                            className="md:hidden text-white p-2 focus:outline-none"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Toggle menu"
                        >
                            {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
                        </button>
                    )}
                </div>
            </nav>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ type: 'tween', duration: 0.3 }}
                        className="fixed inset-0 z-[55] pt-20 overflow-y-auto"
                        style={{
                            background: 'linear-gradient(180deg, var(--color-rr-navy) 0%, var(--color-rr-blue) 50%, var(--color-rr-pink) 100%)',
                        }}
                    >
                        <div className="flex flex-col items-center space-y-6 pt-10 px-6">
                            {/* Home link (standalone pages) */}
                            {showHomeLink && (
                                <Link
                                    to="/"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-2xl font-bold text-white hover:text-pink-300 transition-colors tracking-wider"
                                >
                                    HOME
                                </Link>
                            )}

                            {/* Programs section in mobile */}
                            {showProgramsDropdown && (
                                <div className="w-full max-w-xs">
                                    <button
                                        onClick={() => setMobileProgramsOpen(o => !o)}
                                        className="flex items-center justify-center gap-2 text-2xl font-bold text-white tracking-wider w-full"
                                    >
                                        PROGRAMS
                                        <ChevronDown className={`w-5 h-5 transition-transform ${mobileProgramsOpen ? 'rotate-180' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {mobileProgramsOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden mt-4 space-y-3"
                                            >
                                                {PROGRAMS_DROPDOWN.map(p => (
                                                    p.comingSoon ? (
                                                        <div
                                                            key={p.label}
                                                            className="flex items-center justify-between bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                                                        >
                                                            <p className="text-white font-bold text-sm uppercase tracking-wide">{p.label}</p>
                                                            <span className="shrink-0 px-2.5 py-1 rounded-full bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider">
                                                                {p.badge}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <Link
                                                            key={p.route}
                                                            to={p.route}
                                                            onClick={() => setMobileMenuOpen(false)}
                                                            className="flex items-center justify-between bg-white/10 border border-white/20 rounded-xl px-4 py-3"
                                                        >
                                                            <div>
                                                                <p className="text-white font-bold text-sm uppercase tracking-wide">{p.label}</p>
                                                                <p className="text-white/60 text-xs font-medium">{p.badge}</p>
                                                            </div>
                                                            <ChevronDown className="w-4 h-4 text-white/40 -rotate-90" />
                                                        </Link>
                                                    )
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {navLinks.map((link) => (
                                link.route ? (
                                    <Link
                                        key={link.route}
                                        to={link.route}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="inline-flex items-center gap-2 text-2xl font-bold text-white hover:text-pink-300 transition-colors tracking-wider"
                                    >
                                        {link.label.toUpperCase()}
                                        {link.tag && (
                                            <span className="inline-flex items-center gap-1.5 text-green-300">
                                                ({link.tag.toUpperCase()})
                                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                            </span>
                                        )}
                                    </Link>
                                ) : (
                                    <a
                                        key={link.id}
                                        href={`#${link.id}`}
                                        onClick={(e) => { e.preventDefault(); handleNavClick(link.id); }}
                                        className="text-2xl font-bold text-white hover:text-pink-300 transition-colors tracking-wider"
                                    >
                                        {link.label.toUpperCase()}
                                    </a>
                                )
                            ))}

                            {/* Shop link */}
                            <Link
                                to="/academy-shop"
                                onClick={() => setMobileMenuOpen(false)}
                                className="text-2xl font-black text-rr-pink tracking-wider"
                            >
                                🛒 SHOP
                            </Link>

                            {showCTA && (
                                <Button onClick={scrollToForm} variant="blue" className="text-lg px-10 py-4 mt-4">
                                    {ctaLabel}
                                </Button>
                            )}

                            <a
                                href="https://www.rajasthanroyals.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-white/60 hover:text-white transition-colors mt-8"
                            >
                                rajasthanroyals.com
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
