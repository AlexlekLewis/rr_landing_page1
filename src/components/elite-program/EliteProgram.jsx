import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check, Play, MapPin, Volume2, VolumeX, Quote } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import StickyCTA from '../performance-squads/StickyCTA';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import EliteForm from './EliteForm';
import { plansFor, instalmentLine, INSTALMENT_EXTRA, money as centsMoney, MEMBER_LABEL, MEMBER_PRICE, PRICE } from '../../lib/eliteProgram2027';
import useMember from './useMember';
import Tbc from './ui';
import PromoCarousel from './PromoCarousel';
import HomeNews from '../news/HomeNews';
import { LEADERS, TEAM } from '../home-v2/homeV2Data';
import {
    ROUTE, DRAFT, PROGRAM, CTA, OFFER, offerLive, PROOF, PROOF_NOTE, PILLARS, PILLARS_HEADING,
    COACHES, INCLUDED, FAQS, FINAL, PROMO_SLIDES, NEWS, ENTRY, HIGHLIGHTS, HIGHLIGHTS_HEAD, VOICES, DEMANDS, FILM, WHY,
} from './eliteData';

// ─────────────────────────────────────────────────────────────
// ELITE PROGRAM 2027 — /elite-royals (live, taking bookings: Andy, 4 Dec 2026)
//
// Order (mobile first), told as one story: early bird bar → promo carousel hero (one slide
// per part of the 12 weeks) → key facts → the film and 'Is this you?' questions → news & features → one highlights carousel (photos and
// clips) → five things the modern game demands (words only) → coaches → entry → price → sign-up
// → FAQs → final. Andy, 4 Dec 2026: news near the top, one carousel, no repeated video sections.
// Every section ends with "Secure your place now" and the early bird offer (Andy, 4 Dec 2026).
// Every photo and video is from the program's own footage. All copy and facts are in
// ./eliteData.js, written in the words of the Elite Program 2027 film.
//
// Look: dark navy with the navy → blue → pink gradient, solid white type with
// Royals Pink words, the trumpeting lion used large, and one diagonal line that
// runs behind every section.
// ─────────────────────────────────────────────────────────────

const SECTIONS = ['hero', 'proof', 'film', 'news', 'highlights', 'demands', 'coaches', 'entry', 'price', 'register-pay', 'faq', 'final'];
const GRADIENT = { backgroundImage: 'var(--image-gradient-rr)' };
const LION = '/assets/rr-rampant-lion-white.png';

const toForm = () => document.getElementById('register-pay')?.scrollIntoView({ behavior: 'smooth' });

const Btn = ({ children, className = '', ...p }) => (
    <button type="button" data-cta onClick={toForm} {...p}
        className={`inline-flex items-center justify-center rounded-full bg-rr-pink px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-rr-pink ${className}`}>
        {children}
    </button>
);

// The line in the background: one thin diagonal, pink into blue, crossing each section.
const Line = ({ flip = false }) => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className={`absolute left-[-20%] top-1/2 h-[3px] w-[140%] ${flip ? 'rotate-[9deg]' : '-rotate-[9deg]'}`}
            style={{ backgroundImage: 'linear-gradient(90deg, rgba(225,31,143,0) 0%, #E11F8F 30%, #1226AA 70%, rgba(18,38,170,0) 100%)' }} />
    </div>
);

const Eyebrow = ({ children }) => <p className="text-xs font-black uppercase tracking-[0.28em] text-rr-pink">{children}</p>;
const H2 = ({ children, className = '' }) => <h2 className={`text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-6xl ${className}`}>{children}</h2>;

// The early bird offer, made obvious (Andy, 4 Dec 2026: "very clear that there's an early bird offer").
const OfferBadge = ({ dark = false }) => (offerLive() ? (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full px-4 py-2 ${dark ? 'bg-rr-navy text-white' : 'bg-amber-300 text-rr-dark'}`}>
        <span className="text-xs font-black uppercase tracking-widest">{OFFER.badge}</span>
        <span className="text-xs font-bold">· 2027 at 2026 prices · ends {OFFER.deadlineShort}</span><Tbc />
    </span>
) : null);

// Thin bar under the navigation: the early bird offer and the button, always first.
// Members' link (?member=…, Andy 9 Dec 2026): the bar shows the member early bird instead.
const EarlyBirdBar = () => {
    const { member } = useMember();
    return offerLive() ? (
    <div className="relative z-10 border-b-2 border-rr-pink bg-rr-navy" data-member-bar={member || undefined}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 py-3 text-center">
            <span className="rounded bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-rr-dark">{member ? MEMBER_LABEL : OFFER.badge}</span>
            <span className="text-sm font-bold text-white">{member ? `${centsMoney(MEMBER_PRICE * 100)} for Royals Academy members until ${OFFER.deadlineLabel}. Then ${centsMoney(PRICE * 100)}.` : `2027 at 2026 prices until ${OFFER.deadlineLabel}.`}<Tbc /></span>
            <button type="button" data-cta onClick={toForm} className="text-sm font-black uppercase tracking-widest text-rr-light-pink underline underline-offset-4 hover:text-white">{CTA}</button>
        </div>
    </div>
    ) : null;
};

// The call to action that closes every section.
const SectionCta = ({ className = '', center = false }) => (
    <div className={`mt-12 flex flex-wrap items-center gap-4 ${center ? 'justify-center' : ''} ${className}`}>
        <Btn>{CTA}</Btn>
        <OfferBadge />
    </div>
);

// Padding clears the fixed navigation bar (80px below 768px wide, 112px from 768px).
const Hero = () => (
    <div className="pt-20 md:pt-28">
        <EarlyBirdBar />
        <PromoCarousel slides={PROMO_SLIDES} renderCta={() => <Btn>{CTA}</Btn>} renderBadge={() => <OfferBadge />} />
    </div>
);

const Proof = () => (
    <section className="relative" style={GRADIENT}>
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/20 sm:grid-cols-5">
                {PROOF.map((p, i) => (
                    <div key={p.label} className={`bg-rr-navy/40 px-5 py-6 text-center backdrop-blur-sm ${i === PROOF.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}>
                        <dd className="text-4xl font-black leading-none tracking-tight text-white sm:text-5xl">{p.big}</dd>
                        <dt className="mt-2 text-[11px] font-black uppercase tracking-[0.2em] text-white/85">{p.label}</dt>
                    </div>
                ))}
            </dl>
            <p className="mt-4 text-center text-[11px] font-black uppercase tracking-[0.25em] text-white/80">{PROOF_NOTE}</p>
        </div>
    </section>
);

// HIGHLIGHTS: a grid of the program's own clips and stills (Andy, 9 Dec 2026). Each clip plays
// muted on a loop while it is on screen (iOS and Android both allow muted inline autoplay) and
// pauses off screen; one tap turns its sound on and mutes every other clip. Reduced motion:
// nothing autoplays, a tap plays.
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const ClipTile = ({ h, soundOn, onSound }) => {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        el.muted = true;
        if (typeof IntersectionObserver === 'undefined' || reduceMotion()) return undefined;
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) el.play().catch(() => {});
            else { el.pause(); if (!el.muted) onSound(null); }
        }, { threshold: 0.35 });
        io.observe(el);
        return () => io.disconnect();
    }, [onSound]);
    useEffect(() => { const el = ref.current; if (el) { el.muted = !soundOn; if (soundOn) el.play().catch(() => {}); } }, [soundOn]);
    return (
        <button type="button" onClick={() => onSound(soundOn ? null : h.src)} aria-pressed={soundOn}
            aria-label={`${h.caption}: ${soundOn ? 'turn sound off' : 'play with sound'}`} className="group absolute inset-0 block h-full w-full text-left">
            <video ref={ref} className="h-full w-full object-cover" muted loop playsInline preload="metadata" poster={h.poster} aria-hidden="true">
                <source src={h.src} type="video/mp4" />
            </video>
            <span className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition ${soundOn ? 'bg-rr-pink text-white' : 'bg-black/45 text-white/90 group-hover:bg-black/65'}`}>
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </span>
        </button>
    );
};
const Highlights = () => {
    const [sound, setSound] = useState(null);
    const onSound = React.useCallback((src) => setSound(src), []);
    const tile = 'relative overflow-hidden rounded-2xl bg-rr-navy ring-1 ring-white/10';
    return (
        <section className="bg-rr-dark py-20 sm:py-28">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <Eyebrow>{HIGHLIGHTS_HEAD.eyebrow}</Eyebrow>
                <H2 className="mt-4">{HIGHLIGHTS_HEAD.title[0]} <span className="text-rr-pink">{HIGHLIGHTS_HEAD.title[1]}</span></H2>
                <p className="mt-3 text-sm font-bold text-white/60">Real sessions from 2026. Tap a clip for sound.</p>
                <ul className="mt-10 grid grid-flow-row-dense grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3" data-highlights>
                    {HIGHLIGHTS.map((h) => {
                        if (h.type === 'quote') return (
                            <li key={h.text} className={`${tile} flex aspect-[4/5] flex-col justify-between p-5 sm:p-7`} style={GRADIENT}>
                                <Quote aria-hidden="true" className="h-8 w-8 text-white/80" />
                                <blockquote>
                                    <p className="text-2xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">{h.text}</p>
                                    <footer className="mt-3 text-[11px] font-black uppercase tracking-[0.2em] text-white/80">{h.by}</footer>
                                </blockquote>
                            </li>
                        );
                        const span = h.wide ? 'col-span-2 aspect-[8/5]' : h.wideMobile ? 'col-span-2 aspect-[8/5] lg:col-span-1 lg:aspect-[4/5]' : 'aspect-[4/5]';
                        return (
                            <li key={h.src} className={`${tile} ${span}`}>
                                {h.type === 'photo'
                                    ? <img src={h.src} alt={h.caption} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: h.pos }} />
                                    : <ClipTile h={h} soundOn={sound === h.src} onSound={onSound} />}
                                <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3 pb-3 pt-10 text-xs font-black uppercase tracking-wide text-white sm:px-4 sm:pb-4 sm:text-sm">{h.caption}</p>
                            </li>
                        );
                    })}
                </ul>
                <SectionCta />
            </div>
        </section>
    );
};

// VOICES: one 2026 quote at a time beside the coaching rating, just before the price. Rotates
// every 7 s (paused on hover, focus, or reduced motion); dots to choose.
const Voices = () => {
    const [i, setI] = useState(0);
    const [paused, setPaused] = useState(false);
    const n = VOICES.quotes.length;
    useEffect(() => {
        if (paused || reduceMotion()) return undefined;
        const t = setInterval(() => setI((x) => (x + 1) % n), 7000);
        return () => clearInterval(t);
    }, [paused, n]);
    const q = VOICES.quotes[i];
    return (
        <section className="border-y border-white/10 bg-rr-dark" data-voices onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
            <style>{'@keyframes eliteFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'}</style>
            <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 py-12 sm:px-8 md:grid-cols-[220px_1fr] md:gap-12 md:py-16">
                <div className="flex items-baseline gap-3 md:block">
                    <p className="text-5xl font-black leading-none tracking-tight text-rr-pink md:text-6xl">{VOICES.stat.big}</p>
                    <p className="text-[11px] font-black uppercase leading-snug tracking-[0.18em] text-white/70 md:mt-3">{VOICES.stat.label}</p>
                </div>
                <figure aria-live="polite" className="min-h-[9rem] md:min-h-[7.5rem]">
                    <blockquote key={i} className="animate-[eliteFade_.5s_ease]">
                        <p className="text-xl font-bold leading-snug text-white sm:text-2xl">{'\u201c'}{q.text}{'\u201d'}</p>
                    </blockquote>
                    <figcaption className="mt-3 text-[11px] font-black uppercase tracking-[0.2em] text-white/50">{q.by}</figcaption>
                    <div className="mt-5 flex gap-2" role="group" aria-label="Choose a quote">
                        {VOICES.quotes.map((v, k) => (
                            <button key={v.text} type="button" onClick={() => setI(k)} aria-label={`Quote ${k + 1} of ${n}`} aria-current={k === i}
                                className={`h-1.5 rounded-full transition-all ${k === i ? 'w-8 bg-rr-pink' : 'w-3 bg-white/25 hover:bg-white/50'}`} />
                        ))}
                    </div>
                </figure>
            </div>
        </section>
    );
};

// The five things, as statements: words only, no photos (Andy, 4 Dec 2026).
const Demands = () => (
    <section className="relative overflow-hidden bg-rr-navy py-20 sm:py-28">
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 h-[125%] w-auto -translate-y-1/2 opacity-[0.06]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>Designed to create modern all-format players</Eyebrow>
            <H2 className="mt-4 max-w-3xl">{PILLARS_HEADING[0]} <span className="text-rr-pink">{PILLARS_HEADING[1]}</span> {PILLARS_HEADING[2]}</H2>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-5">
                {PILLARS.map((p, i) => (
                    <li key={p.key} className="bg-rr-navy p-6">
                        <p className="text-sm font-black text-rr-pink">0{i + 1}</p>
                        <h3 className="mt-2 text-2xl font-black uppercase leading-none tracking-tight text-white">{p.title}</h3>
                        <p className="mt-3 text-sm font-medium leading-relaxed text-white/75">{p.body}</p>
                    </li>
                ))}
            </ol>
            <figure className="mt-14 max-w-4xl">
                {DEMANDS.quotes.map((q) => <blockquote key={q} className="text-2xl font-black uppercase leading-tight tracking-tight text-white sm:text-4xl">&ldquo;{q}&rdquo;</blockquote>)}
                <figcaption className="mt-4 text-xs font-black uppercase tracking-widest text-rr-light-pink">{DEMANDS.quoteBy}</figcaption>
            </figure>
            <SectionCta />
        </div>
    </section>
);

// One video plays at a time; starting one pauses the rest.
// The Elite Program 2027 film, right under the hero: the same words the family has just
// heard in the ad, then the page carries them on.
// Coaches, as on the home page (Leadership in home-v2/HomeV2Parts.jsx): the three leaders with
// their approved bios, the coaching team row, then the guest coach framing.
const Coaches = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line flip />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>{COACHES.eyebrow}</Eyebrow>
            <H2 className="mt-4 max-w-4xl">{COACHES.title[0]} <span className="text-rr-pink">{COACHES.title[1]}</span></H2>
            <p className="mt-5 max-w-2xl text-lg font-semibold text-white/85">{COACHES.sub}</p>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
                {LEADERS.map((c) => {
                    const [first, ...rest] = c.name.split(' ');
                    return (
                        <article key={c.name} className="overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04]">
                            <img src={c.img} alt={c.name} loading="lazy" className="aspect-[4/3] w-full object-cover" style={{ objectPosition: "50% 30%" }} />
                            <div className="p-6">
                                <h3 className="text-2xl font-black uppercase leading-none text-white">{first} <span className="text-rr-pink">{rest.join(' ')}</span></h3>
                                <p className="mt-2 text-xs font-black uppercase tracking-widest text-rr-light-pink">{c.role}</p>
                                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-white/60">{c.org}</p>
                                <p className="mt-4 text-sm font-medium leading-relaxed text-white/80">{c.bio}</p>
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
                <h3 className="text-2xl font-black uppercase text-white">Our coaching team</h3>
                <a href="/coaches" className="text-sm font-bold text-rr-light-pink underline">Meet all our coaches</a>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
                {TEAM.map((t) => (
                    <a key={t.name} href="/coaches" className="group text-center">
                        {t.img
                            ? <img src={t.img} alt="" loading="lazy" className="mx-auto aspect-square w-full max-w-[140px] rounded-full object-cover ring-2 ring-white/15 transition group-hover:ring-rr-pink" style={t.pos ? { objectPosition: t.pos } : undefined} />
                            : <span aria-hidden="true" className="mx-auto flex aspect-square w-full max-w-[140px] items-center justify-center rounded-full bg-white/10 text-2xl font-black text-white ring-2 ring-white/15">{t.name.split(' ').map((w) => w[0]).join('')}</span>}
                        <b className="mt-3 block text-sm font-black uppercase text-white">{t.name}</b>
                        <span className="mt-1 block text-xs font-medium text-white/60">{t.line}</span>
                    </a>
                ))}
            </div>

            <div className="mt-14 overflow-hidden rounded-3xl border border-rr-pink/40 p-7 sm:p-10" style={GRADIENT}>
                <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-white">{COACHES.guest.eyebrow}</p>
                        <h3 className="mt-3 text-4xl font-black uppercase leading-none text-white sm:text-5xl">{COACHES.guest.title}</h3>
                        <p className="mt-4 max-w-md text-base font-semibold leading-relaxed text-white/90">{COACHES.guest.body}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        {Array.from({ length: COACHES.guest.slots }).map((_, i) => (
                            <div key={i} className="flex aspect-[3/4] flex-col items-center justify-end rounded-2xl border border-white/25 bg-rr-navy/60 p-3 text-center">
                                <img src={LION} alt="" aria-hidden="true" className="mb-auto mt-3 h-1/2 w-auto opacity-90" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-rr-light-pink">Guest coach</p>
                                <p className="mt-1 text-xs font-black uppercase text-white">Announcing soon</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <SectionCta />
        </div>
    </section>
);

// The entry standard: who the program is for, and the benchmark to get in.
const Entry = () => (
    <section className="relative bg-rr-dark py-20 sm:py-28">
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>{ENTRY.eyebrow}</Eyebrow>
            <H2 className="mt-4">{ENTRY.title[0]} <span className="text-rr-pink">{ENTRY.title[1]}</span></H2>
            <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {ENTRY.points.map((p) => (
                    <div key={p.k} className="border-t-2 border-rr-pink pt-4">
                        <dt className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{p.k}</dt>
                        <dd className="mt-2 text-lg font-bold leading-snug text-white">{p.v}</dd>
                    </div>
                ))}
            </dl>
            <p className="mt-8 max-w-3xl text-sm font-medium leading-relaxed text-white/70">{ENTRY.note}</p>
            <SectionCta />
        </div>
    </section>
);

// The film and who it's for (Andy, 7 Dec 2026): the Video Studio's Elite Program 2027 film
// beside the questions the program answers. The same questions run in the ads.
// Two versions of the film (Andy, 8 Dec 2026): landscape (16:9) on wide screens, portrait (9:16)
// as the screen narrows. Wide = at least 1024px wide AND wider than it is tall, so laptops, desktops
// and landscape tablets get 16:9. Phones always get the original 9:16, even turned sideways (Andy,
// 8 Dec 2026: "I don't want to see that landscape version on a phone"), as do upright tablets. It
// switches live as the window is resized or the device turned, keeping the viewer's place in the
// film (the two versions share one timeline).
const WIDE_QUERY = '(min-width: 1024px) and (min-aspect-ratio: 1/1)';
const useWideFilm = () => {
    const get = () => Boolean(FILM.wide.ready && typeof window !== 'undefined' && window.matchMedia?.(WIDE_QUERY).matches);
    const [wide, setWide] = useState(get);
    useEffect(() => {
        if (!FILM.wide.ready || !window.matchMedia) return undefined;
        const mq = window.matchMedia(WIDE_QUERY);
        const on = () => setWide(mq.matches);
        mq.addEventListener?.('change', on);
        return () => mq.removeEventListener?.('change', on);
    }, []);
    return wide;
};

const FilmPlayer = ({ wide }) => {
    const ref = useRef(null);
    const [playing, setPlaying] = useState(false);
    const v = wide ? FILM.wide : FILM;
    const start = () => { setPlaying(true); requestAnimationFrame(() => ref.current?.play().catch(() => {})); };

    // Format change: changing <source> doesn't reload the video until load(), so the element still
    // holds the old version's position here. Note it, load the other version, carry on from there.
    const loaded = useRef(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        if (!loaded.current) { loaded.current = true; return undefined; }
        const r = { t: el.currentTime, play: !el.paused };
        el.load();
        const go = () => { el.currentTime = r.t; if (r.play) el.play().catch(() => {}); };
        el.addEventListener('loadedmetadata', go, { once: true });
        return () => el.removeEventListener('loadedmetadata', go);
    }, [v.src]);

    return (
        <div className={`relative mx-auto w-full overflow-hidden bg-black shadow-2xl shadow-black/50 ring-1 ring-white/10 ${wide ? 'aspect-video rounded-2xl' : 'aspect-[9/16] max-w-[380px] rounded-3xl'}`}>
            <video ref={ref} data-elite-video className="h-full w-full object-cover" controls={playing} playsInline preload="metadata" poster={v.poster}
                onPlay={(e) => document.querySelectorAll('[data-elite-video]').forEach((el) => { if (el !== e.currentTarget) el.pause(); })}>
                <source src={v.src} type="video/mp4" />
            </video>
            {!playing && (
                <button type="button" onClick={start} className="group absolute inset-0 flex flex-col items-center justify-center bg-rr-dark/15 transition-colors hover:bg-rr-dark/5" aria-label={`Play the ${FILM.title} film, ${FILM.length}`}>
                    <span className="absolute left-4 top-4 rounded-full bg-rr-dark/80 px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-white">The film · {FILM.length}</span>
                    <span className={`flex h-20 w-20 items-center justify-center rounded-full bg-rr-pink shadow-lg ring-4 ring-white/20 transition-transform group-hover:scale-105 ${wide ? 'sm:h-24 sm:w-24' : '-mt-16'}`}><Play className="ml-1 h-9 w-9 fill-white text-white" /></span>
                </button>
            )}
        </div>
    );
};

// Why the Elite Program: the problems the 2026 program solved, for players and for parents,
// each with a real 2026 participant's words as the proof.
const WhyItems = ({ items }) => (
    <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
        {items.map((it) => (
            <li key={it.problem} className="py-4">
                <p className="flex gap-3 text-base font-black leading-snug text-white sm:text-lg"><span aria-hidden="true" className="font-black text-rr-pink">?</span>{it.problem}</p>
                <blockquote className="ml-6 mt-2.5 border-l-2 border-rr-pink/70 pl-4">
                    <p className="text-[15px] font-medium italic leading-relaxed text-white/85">{'\u201c'}{it.proof}{'\u201d'}</p>
                    <footer className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white/45">{it.by}</footer>
                </blockquote>
            </li>
        ))}
    </ul>
);
// Players choose their role (batter, bowler, all-rounder): three problems each, not a wall of nine.
const RolePicker = ({ roles }) => {
    const [role, setRole] = useState(roles[0].key);
    const r = roles.find((x) => x.key === role);
    return (
        <div>
            <div role="tablist" aria-label="Your role" className="mt-5 flex flex-wrap gap-1.5 sm:gap-2">
                {roles.map((x) => (
                    <button key={x.key} type="button" role="tab" aria-selected={role === x.key} onClick={() => setRole(x.key)}
                        className={`rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] sm:px-4 sm:text-[11px] sm:tracking-[0.16em] transition-colors ${role === x.key ? 'border-rr-pink bg-rr-pink/15 text-white' : 'border-white/20 text-white/65 hover:border-white/50 hover:text-white'}`}>
                        {x.label}
                    </button>
                ))}
            </div>
            <div role="tabpanel" aria-label={r.label}><WhyItems items={r.items} /></div>
        </div>
    );
};
const WhyList = ({ side, label = true }) => (
    <div>
        {label && <p className="mb-2 text-xs font-black uppercase tracking-[0.25em] text-rr-light-pink">{side.label}</p>}
        <h3 className="text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-4xl">{side.title[0]} <span className="text-rr-pink">{side.title[1]}</span></h3>
        {side.roles ? <RolePicker roles={side.roles} /> : <WhyItems items={side.items} />}
    </div>
);

// Wide screens: players and parents side by side. Narrower: a switch, so each reads their own five.
const Questions = ({ wide }) => {
    const [who, setWho] = useState('players');
    return (
    <div data-why>
        <Eyebrow>{WHY.eyebrow}</Eyebrow>
        <p className="mt-3 max-w-xl text-base font-medium leading-relaxed text-white/75">{WHY.intro}</p>
        {wide ? (
            <div className="mt-8 grid grid-cols-2 gap-x-12">
                <WhyList side={WHY.players} />
                <WhyList side={WHY.parents} />
            </div>
        ) : (
            <>
                <div role="tablist" aria-label="Who is reading" className="mt-6 inline-flex rounded-full bg-white/10 p-1 ring-1 ring-white/10">
                    {['players', 'parents'].map((k) => (
                        <button key={k} type="button" role="tab" aria-selected={who === k} onClick={() => setWho(k)}
                            className={`rounded-full px-5 py-2 text-xs font-black uppercase tracking-[0.18em] transition-colors ${who === k ? 'bg-rr-pink text-white shadow' : 'text-white/70 hover:text-white'}`}>
                            {WHY[k].label}
                        </button>
                    ))}
                </div>
                <div role="tabpanel" className="mt-6"><WhyList side={WHY[who]} label={false} /></div>
            </>
        )}
        <div className="mt-10 rounded-2xl border border-rr-pink/40 bg-gradient-to-br from-rr-pink/15 to-transparent p-6 sm:p-8" data-why-access>
            <p className="text-2xl font-black uppercase leading-none tracking-tight text-white sm:text-3xl">{WHY.access.problem} <span className="text-rr-pink">{WHY.access.answer}</span></p>
            <p className="mt-3 max-w-2xl text-base font-medium leading-relaxed text-white/80">{WHY.access.body}</p>
            <ul className={`mt-5 grid gap-3 ${wide ? 'grid-cols-3' : 'sm:grid-cols-3'}`}>
                {WHY.access.venues.map((v) => (
                    <li key={v.region} className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                        <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-rr-light-pink"><MapPin aria-hidden="true" className="h-3.5 w-3.5" />{v.region}</p>
                        <p className="mt-1.5 text-sm font-black leading-snug text-white">{v.place}</p>
                        <p className="mt-1 text-xs font-bold text-white/60">{v.days}</p>
                    </li>
                ))}
            </ul>
        </div>
        <p className="mt-10 text-xl font-black uppercase leading-tight tracking-tight text-white sm:text-2xl">{WHY.answer}</p>
        <p className="mt-3 max-w-xl text-base font-medium leading-relaxed text-white/75">{WHY.answerLine}</p>
        <SectionCta />
    </div>
    );
};

const FilmAndQuestions = () => {
    const wide = useWideFilm();
    return (
        <section className="relative overflow-hidden bg-rr-dark py-20 sm:py-28">
            <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/2 h-[120%] w-auto -translate-y-1/2 opacity-[0.05]" />
            {wide ? (
                <div className="relative mx-auto max-w-6xl px-8">
                    <FilmPlayer wide />
                    <div className="mt-16"><Questions wide /></div>
                </div>
            ) : (
                <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[380px_1fr] lg:gap-16">
                    <FilmPlayer />
                    <Questions />
                </div>
            )}
        </section>
    );
};

const News = () => (
    <div className="[&_[data-home-news]]:bg-white">
        <HomeNews eyebrow={NEWS.eyebrow} title={<>{NEWS.title[0]} <span className="text-rr-pink">{NEWS.title[1]}</span></>} />
        <div className="bg-white pb-16"><div className="mx-auto max-w-6xl px-6"><SectionCta className="!mt-0" /></div></div>
    </div>
);

const Price = () => {
    const { member } = useMember();
    const memberLive = member && offerLive();
    return (
    <section className="relative overflow-hidden py-20 sm:py-28" style={GRADIENT}>
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-10 top-1/2 h-[110%] w-auto -translate-y-1/2 opacity-[0.10]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 sm:grid-cols-2 sm:px-8">
            <div>
                <Eyebrow><span className="text-white">Price</span></Eyebrow>
                {offerLive() ? (
                    <>
                        <H2 className="mt-4">{OFFER.headline[0]} <span className="text-rr-pink">{OFFER.headline[1]}</span></H2>
                        <p className="mt-5 max-w-md text-base font-semibold leading-relaxed text-white/90">{memberLive ? `${MEMBER_LABEL}: ${centsMoney(MEMBER_PRICE * 100)} for current and previous Royals Academy participants, then ${centsMoney(PRICE * 100)}. Pay in full and get a free cap, training shirt and shorts, or pay a $1,000 deposit and the rest monthly up to June.` : OFFER.body}</p>
                        <p className="mt-4 text-sm font-black uppercase tracking-widest text-white">{memberLive ? MEMBER_LABEL : 'Early bird offer'} ends {OFFER.deadlineLabel}</p>
                    </>
                ) : <H2 className="mt-4">One price. Everything in it.</H2>}
            </div>
            <div className="rounded-3xl border border-white/20 bg-rr-navy/75 p-7 backdrop-blur-sm sm:p-9">
                <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{PROGRAM.name} {PROGRAM.year}, per player</p>
                {memberLive && <p className="mt-3 inline-block rounded bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-rr-dark">{MEMBER_LABEL}</p>}
                <p className="mt-2 text-6xl font-black leading-none text-white sm:text-7xl">{centsMoney((memberLive ? MEMBER_PRICE : PRICE) * 100)}</p>
                <p className="mt-2 text-sm font-bold text-white/80">{memberLive ? `incl. GST. For current and previous Royals Academy participants, until ${OFFER.deadlineLabel}. Then ${centsMoney(PRICE * 100)}.` : 'incl. GST. The 2026 price, held for 2027.'}</p>
                <div className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {plansFor(undefined, { member }).map((p) => (
                        <div key={p.id} className={`rounded-2xl px-4 py-3 ${p.id === 'full' ? 'bg-rr-pink/20 ring-1 ring-rr-pink' : 'bg-white/10'}`}>
                            <p className="flex items-baseline justify-between gap-3 text-sm font-black uppercase tracking-wider text-white">{p.label}<span className="tabular-nums">{centsMoney(p.totalCents)}</span></p>
                            <p className="mt-1 text-xs font-semibold text-white/85">
                                {p.id === 'full'
                                    ? <>One payment. <b className="text-rr-light-pink">Free cap, training shirt and shorts.</b></>
                                    : <>{centsMoney(p.schedule[0].cents)} deposit today, {instalmentLine(p)}. Includes ${INSTALMENT_EXTRA} for paying by instalments.</>}
                            </p>
                        </div>
                    ))}
                </div>
                <ul className="mt-6 space-y-3">
                    {INCLUDED.map((t) => (
                        <li key={t} className="flex gap-3 text-sm font-semibold text-white"><Check className="mt-0.5 h-4 w-4 shrink-0 text-rr-pink" strokeWidth={3} />{t}</li>
                    ))}
                </ul>
                <p className="mt-3 text-xs font-medium text-white/70">
                    Players train in the Royals Academy training shirt. It's free when you pay in full; on instalments it's $29.95 incl. GST if the participant needs one. No other fees.
                </p>
                <Btn className="mt-7 w-full">{CTA}</Btn>
            </div>
        </div>
    </section>
    );
};

const Faq = () => {
    const [open, setOpen] = useState(null);
    return (
        <section className="bg-rr-navy py-20 sm:py-28">
            <div className="mx-auto max-w-3xl px-5 sm:px-8">
                <H2>Questions</H2>
                <div className="mt-10 divide-y divide-white/15 border-y border-white/15">
                    {FAQS.map((f, i) => (
                        <div key={f.q}>
                            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}
                                className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-bold text-white">
                                {f.q}
                                <ChevronDown className={`h-5 w-5 shrink-0 text-rr-pink transition-transform ${open === i ? 'rotate-180' : ''}`} />
                            </button>
                            {open === i && <p className="pb-6 text-base font-medium leading-relaxed text-white/80">{f.a}</p>}
                        </div>
                    ))}
                </div>
                <SectionCta />
            </div>
        </section>
    );
};

const Final = () => (
    <section className="relative overflow-hidden bg-rr-navy py-24 text-center sm:py-32">
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.08]" />
        <Line />
        <div className="relative mx-auto max-w-3xl px-5">
            <H2>{FINAL.title[0]} <span className="text-rr-pink">{FINAL.title[1]}</span></H2>
            <p className="mt-6 text-2xl font-black uppercase tracking-tight text-white">{FINAL.body}</p>
            <p className="mt-3 text-base font-semibold text-white/85">
                {PROGRAM.start}. {PROGRAM.weeks} weeks.
                {offerLive() && <> {OFFER.badge} until {OFFER.deadlineLabel}.<Tbc /></>}
            </p>
            <Btn className="mt-9">{CTA}</Btn>
            <p className="mt-12 text-lg font-bold text-white">&ldquo;{FINAL.signoff}&rdquo;</p>
            <p className="mt-2 text-xs font-black uppercase tracking-widest text-rr-light-pink">{FINAL.signoffBy}</p>
        </div>
    </section>
);

const EliteProgram = () => {
    usePageAnalytics(ROUTE, { sections: SECTIONS, ctaSelectors: ['[data-cta]'] });
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="relative flex min-h-screen flex-col bg-rr-navy font-sans text-white selection:bg-rr-pink selection:text-white">
            {DRAFT && (
                <div className="fixed inset-x-0 bottom-0 z-[60] bg-amber-300 px-4 py-1.5 text-center text-[11px] font-black uppercase tracking-widest text-rr-dark">
                    Draft, awaiting Andy&apos;s approval. Not live. Amber tags mark facts to confirm.
                </div>
            )}
            <Navbar variant="performance-squads" ctaLabelOverride={CTA.toUpperCase()} ctaTargetOverride="register-pay" />
            <main className="w-full flex-1 overflow-hidden">
                <div id="hero"><Hero /></div>
                <div id="proof"><Proof /></div>
                <div id="film"><FilmAndQuestions /></div>
                <div id="news"><News /></div>
                <div id="highlights"><Highlights /></div>
                <div id="demands"><Demands /></div>
                <div id="coaches"><Coaches /></div>
                <div id="entry"><Entry /></div>
                <div id="voices"><Voices /></div>
                <div id="price"><Price /></div>
                <div id="register-pay" className="scroll-mt-24"><EliteForm /></div>
                <div id="faq"><Faq /></div>
                <div id="final"><Final /></div>
                <div id="partners"><PartnerStack theme="dark" /></div>
            </main>
            <Footer />
            {!DRAFT && <StickyCTA label={CTA} />}
        </div>
    );
};

export default EliteProgram;
