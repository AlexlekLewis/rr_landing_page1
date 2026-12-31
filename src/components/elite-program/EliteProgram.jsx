import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Check, Play, MapPin, Star } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import StickyCTA from '../performance-squads/StickyCTA';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import EliteForm from './EliteForm';
import { plansFor, planFor, instalmentLine, DEPOSIT, money as centsMoney, MEMBER_LABEL, MEMBER_DEFINITION, MEMBER_PRICE, PRICE, COACHING_HOURS, WEEKS, HOURS_PER_WEEK, perHour, VENUES, PREFERENCE_RULE } from '../../lib/eliteProgram2027';
import { SMS_NUMBER, SMS_DISPLAY } from '../../lib/academyContact';
import useMember from './useMember';
import Tbc from './ui';
import PromoCarousel from './PromoCarousel';
import ITCallLink from '../india-tour-2026/ITCallLink';
import { callBookingOpen } from '../../lib/hpcCallBooking';

// "Secure now or book a call" (Andy, 16 Dec 2026): a free 15-minute call with Andy, from
// Andy's one call diary (3 a day, shared with the camp). Hidden when no call days are left.
const CALL_HREF = '/elite-royals/call';
import HomeNews from '../news/HomeNews';
import HomeMedia from '../home-page/HomeMedia';
import { LEADERS, TEAM } from '../home-v2/homeV2Data';
import { ELITE_EXTRA_COACHES } from './eliteData';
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
// Royals Pink words and the trumpeting lion used large. No diagonal lines (Andy, 9 Dec 2026).
// ─────────────────────────────────────────────────────────────

const SECTIONS = ['hero', 'proof', 'film', 'news', 'highlights', 'demands', 'coaches', 'entry', 'price', 'register-pay', 'faq', 'final'];
const GRADIENT = { backgroundImage: 'var(--image-gradient-rr)' };
const LION = '/assets/rr-rampant-lion-white.png';

const toForm = () => document.getElementById('register-pay')?.scrollIntoView({ behavior: 'smooth' });

// Each button names itself for the click report (a bare data-cta logged as "true").
const Btn = ({ children, className = '', cta = 'register', ...p }) => (
    <button type="button" data-cta={cta} onClick={toForm} {...p}
        className={`inline-flex items-center justify-center rounded-full bg-rr-pink px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-rr-pink ${className}`}>
        {children}
    </button>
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

// $499 SECURES YOUR SPOT (Andy, 15 Dec 2026: "if people see $500 ... that's gold"). A stamp on
// every hero slide, every button (the bar's included), and the instalment plan below.
// Shown while the instalment plan is open (it closes with bookings, 12 April 2027).
const depositOpen = () => Boolean(planFor('instalments'));
const DepositStamp = () => (depositOpen() ? (
    <button type="button" data-cta="deposit-stamp" data-deposit-stamp onClick={toForm} aria-label={`Secure your spot for $${DEPOSIT}`}
        className="absolute right-3 top-3 z-10 flex h-24 w-24 rotate-[-8deg] flex-col items-center justify-center rounded-full bg-rr-pink text-center text-white shadow-[0_10px_30px_rgba(0,0,0,.35)] ring-4 ring-white transition-transform hover:rotate-0 hover:scale-105 sm:right-8 sm:top-8 sm:h-36 sm:w-36">
        <span className="text-[9px] font-black uppercase leading-tight tracking-wide sm:text-xs">Secure<br />your spot</span>
        <span className="text-3xl font-black leading-none sm:text-5xl">${DEPOSIT}</span>
        <span className="mt-0.5 text-[8px] font-bold uppercase leading-tight tracking-wide text-white/90 sm:text-[10px]">Rest monthly<br />to June</span>
    </button>
) : null);

// Thin bar under the navigation: the early bird offer and the button, always first.
// Members' link (?member=…, Andy 9 Dec 2026): the bar shows the member early bird instead.
// Andy, 20 Dec 2026 (Elite ads: 1,003 clicks in 3 days, 0 bookings, 3% read to the end): the
// first screen now says what it is, the full price and both next steps, so nobody has to
// scroll to find them. The total on the payment plan sits next to the $499 (consumer law:
// when part of a price is shown, the total must be too).
const EarlyBirdBar = () => {
    const { member } = useMember();
    if (!offerLive()) return null;
    const full = member ? MEMBER_PRICE : PRICE;
    return (
    <div className="relative z-10 border-b-2 border-rr-pink bg-rr-navy" data-member-bar={member || undefined} data-quick-start>
        <div className="mx-auto max-w-3xl px-5 py-4 text-center">
            <p className="flex flex-wrap items-center justify-center gap-2">
                <span className="rounded bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-rr-dark">{member ? MEMBER_LABEL : OFFER.badge}</span>
                <span className="text-xs font-bold uppercase tracking-widest text-white/80">ends {OFFER.deadlineShort}</span>
            </p>
            <p className="mt-2 text-base font-black leading-snug text-white sm:text-lg">Elite Program 2027 · 12 weeks from Tuesday 13 April · ages 10 to 25</p>
            <p className="mt-1 text-sm font-medium leading-snug text-white/85">
                {centsMoney(full * 100)} paid in full, with a free cap, training shirt and shorts. Or secure your spot for {centsMoney(DEPOSIT * 100)} and pay the rest monthly to June (same price, {centsMoney(full * 100)} in total).{member ? ` Then ${centsMoney(PRICE * 100)} from 1 January.` : ''}<Tbc />
            </p>
            <div className="mt-3 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
                <button type="button" data-cta="quick-start-secure" onClick={toForm} className="rounded-full bg-rr-pink px-6 py-3 text-sm font-black uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-rr-pink">Secure your spot for {centsMoney(DEPOSIT * 100)}</button>
                {callBookingOpen() && (
                    <a href={CALL_HREF} data-cta="quick-start-call" className="rounded-full border-2 border-white/70 px-6 py-[10px] text-sm font-black uppercase tracking-widest text-white transition-colors hover:border-white hover:bg-white hover:text-rr-navy">Free 15-min call with Andy</a>
                )}
            </div>
        </div>
    </div>
    );
};

// The call to action that closes every section.
const SectionCta = ({ className = '', center = false }) => (
    <div className={`mt-12 flex flex-wrap items-center gap-4 ${center ? 'justify-center' : ''} ${className}`}>
        <Btn cta="section-register">{CTA}</Btn>
        <OfferBadge />
    </div>
);

// Padding clears the fixed navigation bar (80px below 768px wide, 112px from 768px).
const Hero = () => (
    <div className="pt-20 md:pt-28">
        <EarlyBirdBar />
        <PromoCarousel slides={PROMO_SLIDES} renderCta={() => <Btn cta="promo-register">{CTA}</Btn>} renderBadge={() => <OfferBadge />} renderStamp={() => <DepositStamp />} />
    </div>
);

const Proof = () => (
    <section className="relative" style={GRADIENT}>
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/20 sm:grid-cols-3 lg:grid-cols-6">
                {PROOF.map((p) => (
                    <div key={p.label} className="bg-rr-navy/40 px-5 py-6 text-center backdrop-blur-sm">
                        <dd className="text-4xl font-black leading-none tracking-tight text-white tabular-nums">{p.big}</dd>
                        <dt className="mt-2 text-[11px] font-black uppercase tracking-[0.2em] text-white/85">{p.label}</dt>
                    </div>
                ))}
            </dl>
            <p className="mt-4 text-center text-[11px] font-black uppercase tracking-[0.25em] text-white/80">{PROOF_NOTE}</p>
        </div>
    </section>
);


// HIGHLIGHTS in the site's standard photo + video carousel (Andy, 9 Dec 2026).
const Highlights = () => (
    <div>
        <HomeMedia items={HIGHLIGHTS} idPrefix="elite-highlights" eyebrow={HIGHLIGHTS_HEAD.eyebrow}
            title={<>{HIGHLIGHTS_HEAD.title[0]} <span className="text-rr-pink">{HIGHLIGHTS_HEAD.title[1]}</span></>}
            intro="Real sessions from the 2026 program." label="Elite Program photos and videos" sectionClass="pt-16 md:pt-20 pb-6 bg-white" />
        <div className="bg-white pb-16"><div className="mx-auto max-w-6xl px-6"><SectionCta className="!mt-0" /></div></div>
    </div>
);

// VOICES (Andy, 9 Dec 2026: "more visual pop ... neat, concise, but really professional"): the
// rating up front with stars, then every quote as a card in a swipeable row. Nothing rotates, so a
// skim reader sees three quotes at once on a laptop and can swipe on a phone.
const Stars = ({ score, className = 'h-6 w-6' }) => (
    <span className="inline-flex gap-1" role="img" aria-label={`${score} out of 5 stars`}>
        {[0, 1, 2, 3, 4].map((k) => {
            const fill = Math.max(0, Math.min(1, score - k));
            return (
                <span key={k} className={`relative inline-block ${className}`}>
                    <Star className="absolute inset-0 h-full w-full text-white/25" fill="currentColor" strokeWidth={0} />
                    <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                        <Star className={`h-full ${className.split(' ').find((c) => c.startsWith('w-'))} text-amber-300`} fill="currentColor" strokeWidth={0} />
                    </span>
                </span>
            );
        })}
    </span>
);

const Voices = () => {
    const row = useRef(null);
    const nudge = (dir) => { const el = row.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' }); };
    return (
        <section className="relative overflow-hidden bg-rr-dark py-16 sm:py-24" data-voices>
            <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-rr-pink/25 blur-[120px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-0 h-[24rem] w-[24rem] rounded-full bg-blue-600/25 blur-[120px]" />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
                <div className="flex flex-wrap items-end justify-between gap-8">
                    <div className="flex items-center gap-5 sm:gap-7">
                        <p className="text-7xl font-black leading-none tracking-tighter text-white sm:text-8xl">{VOICES.stat.score}<span className="text-3xl text-white/50 sm:text-4xl">/5</span></p>
                        <div>
                            <Stars score={VOICES.stat.score} className="h-6 w-6 sm:h-7 sm:w-7" />
                            <p className="mt-2 max-w-[15rem] text-xs font-black uppercase leading-snug tracking-[0.18em] text-white/75">{VOICES.stat.label}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <H2 className="!text-3xl sm:!text-4xl">{VOICES.title[0]} <span className="text-rr-pink">{VOICES.title[1]}</span></H2>
                        <div className="hidden shrink-0 gap-2 md:flex">
                            <button type="button" onClick={() => nudge(-1)} aria-label="Previous quotes" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-rr-pink"><ChevronLeft className="h-5 w-5" /></button>
                            <button type="button" onClick={() => nudge(1)} aria-label="More quotes" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-rr-pink"><ChevronRight className="h-5 w-5" /></button>
                        </div>
                    </div>
                </div>
                <ul ref={row} className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:scroll-px-8 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden" aria-label="Quotes from 2026 players and parents">
                    {VOICES.quotes.map((q) => {
                        const parent = /parent/i.test(q.by);
                        return (
                            <li key={q.text} className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl bg-white p-6 shadow-2xl shadow-black/30 sm:w-[46%] sm:p-7 lg:w-[calc((100%-2rem)/3)]">
                                <span aria-hidden="true" className="font-serif text-6xl font-black leading-[0.6] text-rr-pink">{'\u201c'}</span>
                                <p className="mt-4 flex-1 text-lg font-bold leading-snug text-rr-dark">{q.text}</p>
                                <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
                                    <span className={`rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-widest text-white ${parent ? 'bg-blue-700' : 'bg-rr-pink'}`}>{parent ? 'Parent' : 'Player'}</span>
                                    <span className="text-[11px] font-black uppercase tracking-widest text-rr-dark/50">Elite Program 2026</span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
                <p className="mt-2 text-center text-[11px] font-black uppercase tracking-[0.2em] text-white/45 md:hidden">Swipe for more</p>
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
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[...TEAM, ...ELITE_EXTRA_COACHES].map((t) => (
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

// The entry standard (Andy, 9 Dec 2026: "clumpy, lumpy ... they skim read"): three facts, the three
// venues as cards with their sessions as chips, then three steps to get in. The refund detail sits
// behind a tap.
const Chip = ({ children, muted = false }) => (
    <span className={`inline-flex items-baseline gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${muted ? 'bg-white/5 text-white/60 ring-1 ring-white/10' : 'bg-white/10 text-white ring-1 ring-white/15'}`}>{children}</span>
);
const SessionChips = ({ list }) => list.map((d) => (
    <Chip key={d.slug}>{d.label.replace(/ (night|afternoon)$/, '')}<span className="font-semibold text-white/55">{d.time || d.label.match(/(night|afternoon)$/)?.[0] || ''}</span></Chip>
));
const WEEKEND_DAYS = new Set(['sat', 'sun']);

const Entry = () => (
    <section className="relative bg-rr-dark py-20 sm:py-28">
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>{ENTRY.eyebrow}</Eyebrow>
            <H2 className="mt-4">{ENTRY.title[0]} <span className="text-rr-pink">{ENTRY.title[1]}</span></H2>

            <dl className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3" data-entry-facts>
                {ENTRY.facts.map((f) => (
                    <div key={f.label} className="bg-rr-dark p-6">
                        <dd className="text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-4xl">{f.big}</dd>
                        <dt className="mt-2 text-xs font-black uppercase tracking-widest text-rr-light-pink">{f.label}</dt>
                        {f.more && <p className="mt-2 text-xs font-medium leading-relaxed text-white/60">{f.more}</p>}
                    </div>
                ))}
            </dl>

            <h3 className="mt-14 text-xl font-black uppercase tracking-tight text-white">{ENTRY.venuesTitle}</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-3" data-entry-venues>
                {VENUES.map((v) => {
                    const nights = v.sessions.filter((d) => !WEEKEND_DAYS.has(d.slug));
                    const weekends = v.sessions.filter((d) => WEEKEND_DAYS.has(d.slug));
                    const timed = v.sessions.some((d) => d.time);
                    return (
                        <article key={v.slug} className="flex flex-col rounded-3xl bg-gradient-to-b from-white/[0.09] to-white/[0.03] p-6 ring-1 ring-white/10">
                            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-rr-pink">{v.region}</p>
                            <h4 className="mt-1 text-2xl font-black uppercase leading-none tracking-tight text-white">{v.name}</h4>
                            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-white/60"><MapPin className="h-3.5 w-3.5" />{v.venue}</p>
                            <p className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Weeknight</p>
                            <div className="mt-2 flex flex-wrap gap-2"><SessionChips list={nights} /></div>
                            <p className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Weekend</p>
                            <div className="mt-2 flex flex-wrap gap-2">{weekends.length ? <SessionChips list={weekends} /> : <Chip muted>{ENTRY.weekendElsewhere[v.slug]}</Chip>}</div>
                            {!timed && <p className="mt-auto pt-5 text-[11px] font-semibold text-white/45">{ENTRY.timesTbc}</p>}
                        </article>
                    );
                })}
            </div>
            <p className="mt-4 max-w-3xl text-sm font-medium text-white/65">{PREFERENCE_RULE}</p>

            <ol className="mt-14 grid gap-4 sm:grid-cols-3" data-entry-steps>
                {ENTRY.steps.map((s, i) => (
                    <li key={s.title} className="flex gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rr-pink text-sm font-black text-white">{i + 1}</span>
                        <div>
                            <p className="text-base font-black uppercase leading-tight text-white">{s.title}</p>
                            <p className="mt-1 text-sm font-medium leading-relaxed text-white/65">{s.body}</p>
                        </div>
                    </li>
                ))}
            </ol>
            <details className="group mt-8 max-w-3xl">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-black uppercase tracking-wider text-rr-light-pink [&::-webkit-details-marker]:hidden">
                    {ENTRY.notYet}<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm font-medium leading-relaxed text-white/70">{ENTRY.note}</p>
            </details>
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
// On phones a list longer than four shows its first three, with one button for the rest
// (Alex, 9 Dec 2026: "optimise for phone"; 80% of visitors are on a phone). Wider screens show all.
const WHY_PHONE_FIRST = 3;
const WhyItems = ({ items }) => {
    const [open, setOpen] = useState(false);
    const fold = items.length > WHY_PHONE_FIRST + 1;
    const more = items.length - WHY_PHONE_FIRST;
    return (
        <div>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {items.map((it, i) => (
                    <li key={it.problem} className={`py-4 ${fold && !open && i >= WHY_PHONE_FIRST ? 'hidden sm:block' : ''}`}>
                        <p className="flex gap-3 text-base font-black leading-snug text-white sm:text-lg"><span aria-hidden="true" className="font-black text-rr-pink">?</span>{it.problem}</p>
                        <blockquote className="ml-6 mt-2.5 border-l-2 border-rr-pink/70 pl-4">
                            <p className="text-[15px] font-medium italic leading-relaxed text-white/85">{'\u201c'}{it.proof}{'\u201d'}</p>
                            <footer className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white/45">{it.by}</footer>
                        </blockquote>
                        {it.stat && (
                            <div className="ml-6 mt-3 rounded-[5px] bg-white/[0.06] px-3 py-2.5" data-why-stat>
                                <p className="text-sm font-black leading-snug text-white">{it.stat.lead}</p>
                                <p className="mt-1 text-xs font-medium leading-relaxed text-white/60">{it.stat.note}</p>
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            {fold && !open && (
                <button type="button" onClick={() => setOpen(true)} data-why-more
                    className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-[5px] border border-white/25 px-4 text-xs font-black uppercase tracking-[0.14em] text-white sm:hidden">
                    Show {more} more questions
                </button>
            )}
        </div>
    );
};
// Players choose their role (batter, bowler, all-rounder), so nobody reads a wall of twelve.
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
            <div role="tabpanel" aria-label={r.label}><WhyItems key={r.key} items={r.items} /></div>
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
    const bothPrices = offerLive() && !memberLive;
    const memberPlans = bothPrices ? plansFor(undefined, { member: true }) : [];
    return (
    <section className="relative overflow-hidden py-20 sm:py-28" style={GRADIENT}>
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-10 top-1/2 h-[110%] w-auto -translate-y-1/2 opacity-[0.10]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 sm:grid-cols-2 sm:px-8">
            <div>
                <Eyebrow><span className="text-white">Price</span></Eyebrow>
                {offerLive() ? (
                    <>
                        <H2 className="mt-4">{OFFER.headline[0]} <span className="text-rr-pink">{OFFER.headline[1]}</span></H2>
                        <p className="mt-5 max-w-md text-base font-semibold leading-relaxed text-white/90">{memberLive ? `${MEMBER_LABEL}: ${centsMoney(MEMBER_PRICE * 100)} for Royals Academy members, then ${centsMoney(PRICE * 100)}. Secure your spot for $499 today and pay the rest monthly up to June, or pay in full and get a free cap, training shirt and shorts.` : OFFER.body}</p>
                        <p className="mt-4 text-sm font-black uppercase tracking-widest text-white">{memberLive ? MEMBER_LABEL : 'Early bird offer'} ends {OFFER.deadlineLabel}</p>
                    </>
                ) : <H2 className="mt-4">One price. Everything in it.</H2>}
            </div>
            <div className="rounded-3xl border border-white/20 bg-rr-navy/75 p-7 backdrop-blur-sm sm:p-9">
                <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{PROGRAM.name} {PROGRAM.year}, per player</p>
                {bothPrices ? (
                    // Alex Lewis, 31 Dec 2026: member and non-member prices side by side, equally clear.
                    <div className="mt-4 grid grid-cols-2 gap-3" data-both-prices>
                        {[['Academy members', MEMBER_PRICE], ['Everyone else', PRICE]].map(([who, price]) => (
                            <div key={who} className="rounded-2xl bg-white/10 px-4 py-4" data-price-for={who}>
                                <p className="text-xs font-black uppercase tracking-wider text-white">{who}</p>
                                <p className="mt-2 text-3xl font-black leading-none text-white tabular-nums sm:text-4xl">{centsMoney(price * 100)}</p>
                                <p className="mt-2 text-xs font-bold text-white/80">incl. GST · {perHour(price)} an hour</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {memberLive && <p className="mt-3 inline-block rounded bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase tracking-widest text-rr-dark">{MEMBER_LABEL}</p>}
                        <p className="mt-2 text-6xl font-black leading-none text-white sm:text-7xl">{centsMoney((memberLive ? MEMBER_PRICE : PRICE) * 100)}</p>
                        <p className="mt-2 text-sm font-bold text-white/80">{memberLive ? `incl. GST. For Royals Academy members, until ${OFFER.deadlineLabel}. Then ${centsMoney(PRICE * 100)}.` : 'incl. GST. The 2026 price, held for 2027.'}</p>
                        <div className="mt-5 rounded-2xl bg-rr-pink px-5 py-4 text-white" data-per-hour>
                            <p className="text-3xl font-black leading-none tabular-nums sm:text-4xl">{perHour(memberLive ? MEMBER_PRICE : PRICE)} <span className="text-lg sm:text-xl">an hour</span></p>
                            <p className="mt-2 text-sm font-bold">{COACHING_HOURS} hours of coaching: {WEEKS} weeks, {HOURS_PER_WEEK} hours a week</p>
                        </div>
                    </>
                )}
                {bothPrices && (
                    <p className="mt-3 text-xs font-semibold leading-relaxed text-white/80" data-member-note>
                        Members: book through the members’ link we sent you, or <a className="underline hover:text-white" href={`sms:${SMS_NUMBER}`}>text us on {SMS_DISPLAY}</a> for it. Member price ends {OFFER.deadlineLabel}.
                    </p>
                )}
                <div className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {plansFor(undefined, { member }).map((p) => (
                        <div key={p.id} className={`rounded-2xl px-4 py-3 ${p.id === 'full' ? 'bg-rr-pink/20 ring-1 ring-rr-pink' : 'bg-white/10 ring-2 ring-amber-300'}`} data-plan={p.id}>
                            {p.id !== 'full' && <p className="mb-1 text-xs font-black uppercase tracking-widest text-amber-300">Secure your spot for ${DEPOSIT}</p>}
                            <p className="flex items-baseline justify-between gap-3 text-sm font-black uppercase tracking-wider text-white">{p.label}{!bothPrices && <span className="tabular-nums">{centsMoney(p.totalCents)}</span>}</p>
                            <p className="mt-1 text-xs font-semibold text-white/85">
                                {p.id === 'full'
                                    ? <>One payment. <b className="text-rr-light-pink">Free cap, training shirt and shorts.</b></>
                                    : <>{bothPrices ? <>{centsMoney(p.schedule[0].cents)} today, then the 1st of each month, February to June.</> : <>{centsMoney(p.schedule[0].cents)} today, {instalmentLine(p)}.</>} The {centsMoney(p.schedule[0].cents)} is part of the total. Same total as paying in full.</>}
                            </p>
                            {bothPrices && (
                                <dl className="mt-3 space-y-1.5 text-xs font-semibold text-white" data-plan-prices>
                                    {[['Members', memberPlans.find((m) => m.id === p.id)], ['Everyone else', p]].filter(([, x]) => x).map(([who, x]) => (
                                        <div key={who} className="flex items-baseline justify-between gap-3">
                                            <dt>{who}</dt>
                                            <dd className="text-right tabular-nums">{x.id === 'full' ? <b>{centsMoney(x.totalCents)}</b> : <>{centsMoney(x.schedule[0].cents)} + {x.schedule.length - 1} x {centsMoney(x.schedule[x.schedule.length - 1].cents)} = <b>{centsMoney(x.totalCents)}</b></>}</dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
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
                {offerLive() && <p className="mt-3 text-xs font-medium leading-relaxed text-white/70" data-member-definition>
                    <b className="text-white/85">Who is a member?</b> {MEMBER_DEFINITION} Member early bird {centsMoney(MEMBER_PRICE * 100)} until {OFFER.deadlineLabel}; then {centsMoney(PRICE * 100)}.
                </p>}
                <Btn cta="offer-register" className="mt-7 w-full">{CTA}</Btn>
                <ITCallLink href={CALL_HREF} cta="elite-call-offer" dark className="mt-4" />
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
        <div className="relative mx-auto max-w-3xl px-5">
            <H2>{FINAL.title[0]} <span className="text-rr-pink">{FINAL.title[1]}</span></H2>
            <p className="mt-6 text-2xl font-black uppercase tracking-tight text-white">{FINAL.body}</p>
            <p className="mt-3 text-base font-semibold text-white/85">
                {PROGRAM.start}. {PROGRAM.weeks} weeks.
                {offerLive() && <> {OFFER.badge} until {OFFER.deadlineLabel}.<Tbc /></>}
            </p>
            <Btn cta="final-register" className="mt-9">{CTA}</Btn>
            <ITCallLink href={CALL_HREF} cta="elite-call-final" dark className="mx-auto mt-5 max-w-md text-left" />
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
