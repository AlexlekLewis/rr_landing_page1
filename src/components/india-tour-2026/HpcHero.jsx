import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircleQuestion, Play, CalendarDays } from 'lucide-react';
import { PromoLoop, FullFilmModal } from './HpcFilm';
import { BOOK_HREF, VIDEO, scrollToId } from './hpcHubCopy';
import { TOUR_DATES_LABEL } from '../../lib/hpcCamp2027';

// /hpc hero: Andy's 15s film (muted loop, "Sound on"), "Where IPL stars train." and the three
// choices: a free Info Night (primary), secure your place, ask a question.
// Phones (most traffic, from the Instagram/Facebook in-app browsers): the film fills the top of
// the screen and the words and buttons sit under it. Desktop: words left, the film right in a
// phone-shaped frame.

const fade = (delay = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: 'easeOut', delay } });

const Sub = ({ className = '' }) => (
    <div className={`flex items-start gap-3 ${className}`}>
        <span className="mt-3 h-px w-8 bg-gradient-to-r from-rr-pink to-rr-blue shrink-0" aria-hidden="true" />
        <p className="text-[15px] md:text-lg text-white/80 font-semibold leading-snug">
            <span className="text-white font-black">Rajasthan Royals High Performance Centre Camp</span>
            {' · '}Nagpur, India{' · '}<span className="whitespace-nowrap">{TOUR_DATES_LABEL}</span>{' · '}
            <span className="text-rr-pink font-black whitespace-nowrap">Players aged 12–24</span>
        </p>
    </div>
);

const HpcHero = ({ early, nextNight }) => {
    const [filmOpen, setFilmOpen] = useState(false);
    const openFilm = () => setFilmOpen(true);

    const ctas = (
        <div className="flex flex-col gap-3 w-full max-w-xl">
            <button
                type="button"
                onClick={() => scrollToId('info-night')}
                data-cta="hpc-hero-infonight"
                className="group w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-[15px] px-6 py-4 rounded-full transition-all duration-300 shadow-[0_0_32px_rgba(225,31,143,0.45)]"
            >
                Join a free Info Night
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </button>
            <div className="grid grid-cols-2 gap-3">
                <Link
                    to={BOOK_HREF}
                    data-cta="hpc-hero-secure"
                    className="inline-flex items-center justify-center text-center bg-white text-rr-dark hover:bg-rr-pink hover:text-white font-black uppercase tracking-wide text-[13px] sm:text-sm px-2 py-3.5 rounded-full transition-colors whitespace-nowrap"
                >
                    Secure your place
                </Link>
                <button
                    type="button"
                    onClick={() => scrollToId('questions')}
                    data-cta="hpc-hero-question"
                    className="inline-flex items-center justify-center gap-2 text-white border border-white/40 hover:border-rr-pink font-black uppercase tracking-wide text-[13px] sm:text-sm px-2 py-3.5 rounded-full transition-colors whitespace-nowrap"
                >
                    <MessageCircleQuestion className="w-4 h-4 text-rr-pink shrink-0" aria-hidden="true" />
                    Ask a question
                </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                {nextNight && (
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-white/80 font-bold">
                        <CalendarDays className="w-4 h-4 text-rr-pink" aria-hidden="true" />
                        Next Info Night: {nextNight} Melbourne time
                    </span>
                )}
                {early && (
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-white font-bold" data-early-bird>
                        <span className="w-1.5 h-1.5 rounded-full bg-rr-pink" aria-hidden="true" />
                        Early Bird prices end 31 December
                    </span>
                )}
            </div>
        </div>
    );

    const watchFull = (
        <button
            type="button"
            onClick={openFilm}
            data-cta="hpc-hero-full-film"
            className="group inline-flex items-center gap-3 text-white/90 hover:text-white font-bold text-sm"
        >
            <span className="w-9 h-9 rounded-full border border-white/40 group-hover:border-rr-pink group-hover:bg-rr-pink flex items-center justify-center transition-colors">
                <Play className="w-4 h-4 ml-0.5" fill="currentColor" aria-hidden="true" />
            </span>
            {VIDEO.full.label}
        </button>
    );

    return (
        <section className="relative overflow-hidden bg-rr-dark">
            <div className="absolute -top-32 -left-24 w-96 h-96 bg-rr-pink/20 rounded-full blur-[130px] pointer-events-none" />
            <div className="absolute bottom-0 -right-24 w-96 h-96 bg-rr-blue/25 rounded-full blur-[130px] pointer-events-none" />

            {/* One tree for every screen, so the film loads once. Phones and tablets: the film
                fills the top of the screen, the words and buttons sit under it. Desktop: words
                left, the film right in a phone-shaped frame. */}
            <div className="relative lg:max-w-6xl lg:mx-auto lg:px-6 lg:pt-32 lg:pb-20 lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:items-center">
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
                    className="relative lg:order-2 lg:justify-self-end lg:w-full lg:max-w-[380px]"
                >
                    <div className="relative h-[60svh] min-h-[360px] max-h-[640px] lg:h-auto lg:min-h-0 lg:max-h-none lg:aspect-[9/16]">
                        <PromoLoop paused={filmOpen} controlClass="right-3 bottom-10 lg:bottom-3" rounded="rounded-none lg:rounded-3xl" className="absolute inset-0 lg:border-4 lg:border-white/10 lg:shadow-[0_30px_80px_rgba(0,0,0,0.5)]" />
                        <div className="lg:hidden absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-rr-dark/80 to-transparent pointer-events-none" />
                        <div className="lg:hidden absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-rr-dark to-transparent pointer-events-none" />
                    </div>
                    <div className="hidden lg:flex mt-5 justify-center">{watchFull}</div>
                </motion.div>

                <div className="relative z-10 px-4 sm:px-6 pt-1 pb-10 lg:order-1 lg:p-0 lg:m-0">
                    <motion.p {...fade(0)} className="hidden lg:block text-xs font-black text-white/60 uppercase tracking-[0.3em] mb-4">Rajasthan Royals Academy Melbourne</motion.p>
                    <motion.h1 {...fade(0.05)} className="text-[2.6rem] leading-[0.92] sm:text-6xl lg:text-6xl xl:text-7xl lg:leading-[0.9] font-black text-white uppercase tracking-tighter">
                        Where IPL <span className="text-rr-pink lg:block">stars train.</span>
                    </motion.h1>
                    <motion.div {...fade(0.12)} className="mt-4 lg:mt-6 max-w-xl"><Sub /></motion.div>
                    <motion.div {...fade(0.18)} className="mt-6 lg:mt-9">{ctas}</motion.div>
                    <div className="mt-6 lg:hidden">{watchFull}</div>
                </div>
            </div>
            <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-rr-pink to-rr-blue" />

            <FullFilmModal open={filmOpen} onClose={() => setFilmOpen(false)} />
        </section>
    );
};

export default HpcHero;
