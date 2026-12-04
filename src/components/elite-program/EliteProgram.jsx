import React, { useEffect, useState } from 'react';
import { ChevronDown, Check, Play } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import StickyCTA from '../performance-squads/StickyCTA';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import EliteForm from './EliteForm';
import { plansFor, instalmentLine, INSTALMENT_EXTRA, money as centsMoney } from '../../lib/eliteProgram2027';
import Tbc from './ui';
import Carousel from './Carousel';
import PromoCarousel from './PromoCarousel';
import HomeNews from '../news/HomeNews';
import { LEADERS, TEAM } from '../home-v2/homeV2Data';
import {
    ROUTE, DRAFT, PROGRAM, CTA, OFFER, offerLive, STORY, PROOF, PILLARS,
    PILLARS_HEADING, INSIDE, VIDEOS, FILM, COACHES, GALLERY, INCLUDED, FAQS, FINAL, PROMO_SLIDES, NEWS, ENTRY,
} from './eliteData';

// ─────────────────────────────────────────────────────────────
// ELITE PROGRAM 2027 — /elite-royals (live, taking bookings: Andy, 4 Dec 2026)
//
// Order (mobile first), told as one story: early bird bar → promo carousel hero (one slide
// per part of the 12 weeks) → proof → film → the game has changed →
// five things the modern game demands → inside the program → video carousel →
// coaches → photo carousel → news & features → price and offer → sign-up → FAQs → final.
// Every section ends with "Secure your place now" and the early bird offer (Andy, 4 Dec 2026).
// Every photo and video is from the program's own footage. All copy and facts are in
// ./eliteData.js, written in the words of the Elite Program 2027 film.
//
// Look: dark navy with the navy → blue → pink gradient, solid white type with
// Royals Pink words, the trumpeting lion used large, and one diagonal line that
// runs behind every section.
// ─────────────────────────────────────────────────────────────

const SECTIONS = ['hero', 'proof', 'film', 'story', 'pillars', 'inside', 'videos', 'coaches', 'photos', 'news', 'entry', 'price', 'register-pay', 'faq', 'final'];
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
const EarlyBirdBar = () => (offerLive() ? (
    <div className="relative z-10 border-b-2 border-rr-pink bg-rr-navy">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 py-3 text-center">
            <span className="rounded bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-rr-dark">{OFFER.badge}</span>
            <span className="text-sm font-bold text-white">2027 at 2026 prices until {OFFER.deadlineLabel}.<Tbc /></span>
            <button type="button" data-cta onClick={toForm} className="text-sm font-black uppercase tracking-widest text-rr-light-pink underline underline-offset-4 hover:text-white">{CTA}</button>
        </div>
    </div>
) : null);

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
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-10 sm:grid-cols-4 sm:px-8">
            {PROOF.map((p) => (
                <div key={p.label}>
                    <p className="text-4xl font-black leading-none text-white sm:text-5xl">{p.big}<Tbc when={p.tbc} /></p>
                    <p className="mt-2 max-w-[11rem] text-xs font-bold uppercase tracking-wider text-white/85">{p.label}</p>
                </div>
            ))}
        </div>
    </section>
);

const Story = () => (
    <section className="relative overflow-hidden bg-rr-dark py-24 sm:py-32">
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 h-[125%] w-auto -translate-y-1/2 opacity-[0.07]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>{STORY.eyebrow}</Eyebrow>
            <h2 className="mt-5 max-w-4xl text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-7xl">
                {STORY.title[0]} <span className="text-rr-pink">{STORY.title[1]}</span>
            </h2>
            <p className="mt-4 text-xs font-black uppercase tracking-widest text-white/60">{STORY.titleBy}</p>
            <div className="mt-8 max-w-2xl space-y-4">
                {STORY.body.map((t) => <p key={t} className="text-lg font-semibold leading-relaxed text-white/85 sm:text-xl">{t}</p>)}
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-3">
                {STORY.quotes.map((q) => (
                    <figure key={q.text} className="border-l-4 border-rr-pink bg-white/[0.04] p-6">
                        <blockquote className="text-lg font-bold leading-snug text-white">&ldquo;{q.text}&rdquo;</blockquote>
                        <figcaption className="mt-4 text-xs font-black uppercase tracking-widest text-rr-light-pink">{q.by}<span className="mt-1 block font-semibold normal-case tracking-normal text-white/60">{q.role}</span></figcaption>
                    </figure>
                ))}
            </div>
            <ul className="mt-12 flex flex-wrap gap-3">
                {STORY.formats.map((f, i) => (
                    <li key={f} className={`rounded-full border-2 px-5 py-2.5 text-sm font-black uppercase tracking-widest ${i === STORY.formats.length - 1 ? 'border-rr-pink text-rr-pink' : 'border-white/25 text-white'}`}>{f}</li>
                ))}
            </ul>
            <SectionCta />
        </div>
    </section>
);

const Pillars = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line flip />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>One complete program</Eyebrow>
            <H2 className="mt-4 max-w-3xl">{PILLARS_HEADING[0]} <span className="text-rr-pink">{PILLARS_HEADING[1]}</span> {PILLARS_HEADING[2]}</H2>
            <div className="mt-14 space-y-16 sm:space-y-24">
                {PILLARS.map((p, i) => (
                    <article key={p.key} className={`grid items-center gap-6 sm:grid-cols-12 sm:gap-10 ${i % 2 ? 'sm:[&>*:first-child]:order-2' : ''}`}>
                        <div className="sm:col-span-7">
                            <img src={p.img} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[16/10]" style={{ objectPosition: p.pos }} />
                        </div>
                        <div className="sm:col-span-5">
                            <p className="text-6xl font-black leading-none text-rr-pink sm:text-7xl">0{i + 1}</p>
                            <h3 className="mt-3 text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">{p.title}</h3>
                            {p.quote && <blockquote className="mt-4 text-lg font-bold leading-snug text-white">&ldquo;{p.quote}&rdquo;<span className="mt-2 block text-xs font-black uppercase tracking-widest text-rr-light-pink">{p.quoteBy}</span></blockquote>}
                            <p className="mt-4 text-base font-medium leading-relaxed text-white/80">{p.body}</p>
                        </div>
                    </article>
                ))}
            </div>
            <SectionCta />
        </div>
    </section>
);

const Inside = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>Inside the program</Eyebrow>
            <H2 className="mt-4 max-w-4xl">{INSIDE.title} <span className="text-rr-pink">{INSIDE.titleAccent}</span></H2>
            <p className="mt-4 max-w-lg text-lg font-semibold text-white/85">{INSIDE.intro}</p>
            <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {INSIDE.pillars.map((p) => (
                    <div key={p.name} className="border-t-2 border-rr-pink pt-5">
                        <h3 className="text-2xl font-black uppercase text-white">{p.name}<Tbc when={p.tbc} /></h3>
                        {p.body && <p className="mt-2 text-base font-medium leading-relaxed text-white/80">{p.body}</p>}
                    </div>
                ))}
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2">
                <dl className="rounded-2xl border border-white/15 bg-white/[0.04] p-7">
                    {INSIDE.structure.map((s) => (
                        <div key={s.label} className="flex justify-between gap-6 border-b border-white/10 py-3 last:border-0">
                            <dt className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{s.label}</dt>
                            <dd className="text-right text-sm font-bold text-white">{s.value}<Tbc when={s.tbc} /></dd>
                        </div>
                    ))}
                </dl>
                <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-7">
                    <h3 className="text-lg font-black uppercase text-white">{INSIDE.takeaways.title}</h3>
                    <ul className="mt-4 space-y-3">
                        {INSIDE.takeaways.items.map((t) => (
                            <li key={t} className="flex gap-3 text-sm font-semibold text-white/90"><Check className="mt-0.5 h-4 w-4 shrink-0 text-rr-pink" strokeWidth={3} />{t}</li>
                        ))}
                    </ul>
                    <p className="mt-4 text-xs font-medium text-white/60">{INSIDE.takeaways.note}<Tbc when={INSIDE.takeaways.noteTbc} /></p>
                </div>
            </div>
            <SectionCta />
        </div>
    </section>
);

// One video plays at a time; starting one pauses the rest.
const VideoCard = ({ v }) => {
    const play = (e) => document.querySelectorAll('[data-elite-video]').forEach((el) => { if (el !== e.currentTarget) el.pause(); });
    return (
        <figure>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
                {v.ready ? (
                    <video data-elite-video className="h-full w-full object-cover" controls playsInline preload="none" poster={v.poster} muted={!v.sound} onPlay={play}>
                        <source src={v.src} type="video/mp4" />
                    </video>
                ) : (
                    <>
                        <img src={v.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                        <span className="absolute inset-0 flex items-center justify-center bg-rr-navy/30">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rr-pink/90"><Play className="ml-1 h-7 w-7 fill-white text-white" /></span>
                        </span>
                        {DRAFT && <span className="absolute left-3 top-3 rounded bg-amber-300 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-rr-dark">Clip being cut</span>}
                    </>
                )}
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                <span className="text-base font-black uppercase text-white">{v.title}</span>
                {v.note && <span className="text-xs font-bold uppercase tracking-widest text-rr-light-pink">{v.note}</span>}
            </figcaption>
        </figure>
    );
};

// The Elite Program 2027 film, right under the hero: the same words the family has just
// heard in the ad, then the page carries them on.
const Film = () => (
    <section className="bg-rr-dark py-16 sm:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 sm:grid-cols-[minmax(0,360px)_1fr] sm:px-8">
            <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-3xl bg-black">
                {FILM.ready ? (
                    <video className="h-full w-full object-cover" controls playsInline preload="metadata" poster={FILM.poster}>
                        <source src={FILM.src} type="video/mp4" />
                    </video>
                ) : (
                    <>
                        <img src={FILM.poster} alt="" className="h-full w-full object-cover" />
                        <span className="absolute inset-0 flex items-center justify-center bg-rr-navy/40">
                            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-rr-pink"><Play className="ml-1 h-9 w-9 fill-white text-white" /></span>
                        </span>
                        {DRAFT && <span className="absolute left-3 top-3 right-3 rounded bg-amber-300 px-2 py-1 text-center text-[11px] font-black uppercase tracking-wider text-rr-dark">Elite Program 2027 film goes here</span>}
                    </>
                )}
            </div>
            <div>
                <Eyebrow>The film</Eyebrow>
                <ol className="mt-5 space-y-3">
                    {FILM.cards.map((c, i) => (
                        <li key={c} className={`text-3xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl ${i === 0 || i === 3 ? 'text-rr-pink' : 'text-white'}`}>{c}</li>
                    ))}
                </ol>
                <SectionCta />
            </div>
        </div>
    </section>
);

const Videos = () => (
    <section className="bg-rr-dark py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>Film</Eyebrow>
            <H2 className="mt-4 mb-10">Power. 360. Speed. Spin. Fielding.</H2>
            <Carousel label="Elite Program videos" slideClass="w-[88%] sm:w-[62%] lg:w-[48%]">
                {VIDEOS.map((v) => <VideoCard key={v.key} v={v} />)}
            </Carousel>
            <SectionCta />
        </div>
    </section>
);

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

const Photos = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>On the ground</Eyebrow>
            <H2 className="mt-4 mb-10">Elite Program sessions</H2>
            <Carousel label="Elite Program photos" slideClass="w-[88%] sm:w-[62%] lg:w-[48%]">
                {GALLERY.map((g) => (
                    <img key={g.img} src={g.img} alt={g.alt} loading="lazy" className="aspect-video w-full rounded-2xl object-cover" />
                ))}
            </Carousel>
            <SectionCta />
        </div>
    </section>
);

const News = () => (
    <div className="[&_[data-home-news]]:bg-white">
        <HomeNews eyebrow={NEWS.eyebrow} title={<>{NEWS.title[0]} <span className="text-rr-pink">{NEWS.title[1]}</span></>} />
        <div className="bg-white pb-16"><div className="mx-auto max-w-6xl px-6"><SectionCta className="!mt-0" /></div></div>
    </div>
);

const Price = () => (
    <section className="relative overflow-hidden py-20 sm:py-28" style={GRADIENT}>
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-10 top-1/2 h-[110%] w-auto -translate-y-1/2 opacity-[0.10]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 sm:grid-cols-2 sm:px-8">
            <div>
                <Eyebrow><span className="text-white">Price</span></Eyebrow>
                {offerLive() ? (
                    <>
                        <H2 className="mt-4">{OFFER.headline[0]} <span className="text-rr-pink">{OFFER.headline[1]}</span></H2>
                        <p className="mt-5 max-w-md text-base font-semibold leading-relaxed text-white/90">{OFFER.body}</p>
                        <p className="mt-4 text-sm font-black uppercase tracking-widest text-white">Early bird offer ends {OFFER.deadlineLabel}</p>
                    </>
                ) : <H2 className="mt-4">One price. Everything in it.</H2>}
            </div>
            <div className="rounded-3xl border border-white/20 bg-rr-navy/75 p-7 backdrop-blur-sm sm:p-9">
                <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{PROGRAM.name} {PROGRAM.year}, per player</p>
                <p className="mt-2 text-6xl font-black leading-none text-white sm:text-7xl">$2,995</p>
                <p className="mt-2 text-sm font-bold text-white/80">incl. GST. The 2026 price, held for 2027.</p>
                <div className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {plansFor().map((p) => (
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
                <div id="film"><Film /></div>
                <div id="story"><Story /></div>
                <div id="pillars"><Pillars /></div>
                <div id="inside"><Inside /></div>
                <div id="videos"><Videos /></div>
                <div id="coaches"><Coaches /></div>
                <div id="photos"><Photos /></div>
                <div id="news"><News /></div>
                <div id="entry"><Entry /></div>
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
