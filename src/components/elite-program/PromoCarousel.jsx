import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Promo carousel hero, in the style of the home page banner (home-v2 Banner): one slide per
// part of the 12 weeks, centred with its neighbours peeking, moving on every 5 seconds and
// looping. Arrows and swipe; pauses on hover, while off screen, in a hidden tab and for
// reduced motion. Phones: photo on top, words underneath.
//   <PromoCarousel slides={PROMO_SLIDES} renderCta={(s) => <Btn/>} />
// The first slide carries the page's <h1>; the others use <h2>.

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const PromoCarousel = ({ slides, renderCta, renderBadge, renderStamp }) => {
    const n = slides.length;
    const all = [slides[n - 1], ...slides, slides[0]]; // clones at both ends for the loop
    const trackRef = useRef(null);
    const viewRef = useRef(null);
    const [pos, setPos] = useState(1);
    const [animate, setAnimate] = useState(false);
    const [offset, setOffset] = useState(0);
    const timer = useRef(null);
    const visible = useRef(true);
    const sx = useRef(null);

    const real = useCallback((p) => (p > n ? p - n : p < 1 ? p + n : p), [n]);
    const measure = useCallback(() => {
        const track = trackRef.current; const view = viewRef.current;
        if (!track || !view || !track.children[0]) return;
        const w = track.children[0].getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        setOffset((view.getBoundingClientRect().width - w) / 2 - pos * (w + gap));
    }, [pos]);
    useEffect(() => { measure(); }, [measure]);

    // Same safeguards as the home banner: ignore height-only resizes (phone address bar), and
    // always land back on a real slide after passing a clone.
    const lastW = useRef(typeof window !== 'undefined' ? window.innerWidth : 0);
    useEffect(() => {
        const r = () => {
            if (window.innerWidth === lastW.current) return;
            lastW.current = window.innerWidth;
            setAnimate(false); setPos(real); measure();
        };
        window.addEventListener('resize', r); return () => window.removeEventListener('resize', r);
    }, [measure, real]);
    useEffect(() => {
        if (pos >= 1 && pos <= n) return undefined;
        const t = setTimeout(() => { setAnimate(false); setPos(real); }, 700);
        return () => clearTimeout(t);
    }, [pos, n, real]);

    const go = useCallback((d) => { setAnimate(true); setPos((p) => real(p) + d); }, [real]);
    const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
    const start = useCallback(() => {
        if (reduceMotion()) return; stop();
        timer.current = setInterval(() => { if (visible.current && !document.hidden) go(1); }, 5000);
    }, [go]);
    useEffect(() => { start(); return stop; }, [start]);
    useEffect(() => {
        const el = viewRef.current; if (!el || typeof IntersectionObserver === 'undefined') return undefined;
        const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }, { threshold: 0.25 });
        io.observe(el); return () => io.disconnect();
    }, []);
    const onEnd = (e) => {
        if (e && e.target !== trackRef.current) return;
        if (pos < 1 || pos > n) { setAnimate(false); setPos(real); }
    };
    const jumpTo = (i) => { setAnimate(true); setPos(i + 1); start(); };
    const active = real(pos) - 1;

    const slide = (s, i, clone) => {
        const isActive = i === pos;
        const Heading = s.h1 && !clone ? 'h1' : 'h2';
        return (
            <article key={`${s.key}-${i}`} aria-roledescription="slide" aria-label={`${((i - 1 + n) % n) + 1} of ${n}`} aria-hidden={clone || !isActive || undefined}
                className={`relative w-[88vw] max-w-[1180px] shrink-0 overflow-hidden rounded-md bg-rr-navy text-white transition-[filter] duration-500 sm:aspect-[16/9] sm:w-[84vw] ${isActive ? '' : 'brightness-[.7]'}`}>
                <img src={s.img} alt={clone ? '' : s.alt} loading={i <= 2 ? 'eager' : 'lazy'} fetchPriority={i === 1 ? 'high' : undefined}
                    className={`aspect-[16/10] w-full object-cover sm:absolute sm:aspect-auto sm:h-full ${s.layout === 'split' ? 'sm:inset-y-0 sm:right-0 sm:left-auto sm:w-[58%]' : 'sm:inset-0'}`} style={{ objectPosition: s.pos }} />
                <div className="absolute inset-0 hidden sm:block" style={{ backgroundImage: s.layout === 'split'
                    ? 'linear-gradient(90deg, rgba(0,18,51,1) 0%, rgba(0,18,51,1) 42%, rgba(0,18,51,.45) 46%, rgba(0,18,51,0) 52%)'
                    : s.layout === 'bottom'
                    ? 'linear-gradient(0deg, rgba(0,18,51,.97) 0%, rgba(0,18,51,.88) 45%, rgba(0,18,51,.35) 66%, rgba(0,18,51,0) 82%)'
                    : 'linear-gradient(90deg, rgba(0,18,51,.94) 0%, rgba(0,18,51,.72) 40%, rgba(0,18,51,0) 72%)' }} />
                {renderStamp && !clone && <div {...(!isActive ? { inert: '' } : {})}>{renderStamp(s)}</div>}
                <div className={`relative flex flex-col gap-3 p-5 sm:absolute sm:bottom-0 sm:left-0 ${s.layout === 'bottom' ? 'sm:max-w-[78%]' : s.layout === 'split' ? 'sm:max-w-[46%]' : s.wide ? 'sm:max-w-[66%]' : 'sm:max-w-[56%]'} sm:p-12`}>
                    <span className={`text-[11px] font-black uppercase tracking-[0.25em] ${s.layout === 'bottom' ? 'text-white' : 'text-rr-light-pink'}`}>{s.kicker}</span>
                    <Heading className={`text-[30px] font-black uppercase leading-[0.92] tracking-tight ${s.layout === 'split' ? 'sm:text-[clamp(28px,3vw,44px)]' : 'sm:text-[clamp(34px,4.2vw,64px)]'}`}>
                        {s.title.map((t, k) => <span key={t} className={`block ${k === s.accent ? 'text-rr-pink' : ''}`}>{t}</span>)}
                    </Heading>
                    <p className="max-w-[520px] text-sm font-semibold leading-relaxed text-white/90 sm:text-base">{s.line}</p>
                    {s.facts && <p className="text-[11px] font-black uppercase tracking-widest text-white">{s.facts}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-3" {...(clone || !isActive ? { inert: '' } : {})}>
                        {renderCta(s)}
                        {renderBadge && renderBadge(s)}
                    </div>
                </div>
            </article>
        );
    };

    const arrow = 'flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/40 bg-rr-navy/60 text-white backdrop-blur-sm transition-colors hover:border-rr-pink hover:bg-rr-pink';
    return (
        <section className="relative bg-rr-navy pb-8 pt-4 sm:pb-10" aria-roledescription="carousel" aria-label="Inside the Elite Program">
            <div onMouseEnter={stop} onMouseLeave={start}
                onTouchStart={(e) => { sx.current = e.touches[0].clientX; stop(); }}
                onTouchEnd={(e) => { if (sx.current === null) return; const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx.current = null; start(); }}>
                <div className="overflow-hidden" ref={viewRef}>
                    <div ref={trackRef} onTransitionEnd={onEnd} style={{ transform: `translateX(${offset}px)` }}
                        className={`flex items-stretch gap-4 ${animate ? 'transition-transform duration-[600ms] ease-[cubic-bezier(.22,.61,.36,1)]' : ''}`}>
                        {all.map((s, i) => slide(s, i, i === 0 || i === n + 1))}
                    </div>
                </div>
                <div className="mx-auto mt-5 flex max-w-[1180px] items-center justify-between gap-4 px-5">
                    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a slide">
                        {slides.map((s, i) => (
                            <button key={s.key} type="button" role="tab" aria-selected={i === active} aria-label={s.tab} onClick={() => jumpTo(i)}
                                className={`rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-widest transition-colors ${i === active ? 'bg-rr-pink text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
                                {s.tab}
                            </button>
                        ))}
                    </div>
                    <div className="hidden shrink-0 gap-2 sm:flex">
                        <button type="button" className={arrow} aria-label="Previous slide" onClick={() => { go(-1); start(); }}><ChevronLeft className="h-5 w-5" /></button>
                        <button type="button" className={arrow} aria-label="Next slide" onClick={() => { go(1); start(); }}><ChevronRight className="h-5 w-5" /></button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PromoCarousel;
