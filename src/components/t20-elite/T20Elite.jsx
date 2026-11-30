import React, { useEffect, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import StickyCTA from '../performance-squads/StickyCTA';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import T20EliteForm from './T20EliteForm';
import Tbc from './ui';
import {
    ROUTE, DRAFT, PROGRAM, CTA, VENUES, PRICE, OFFER, offerLive, money, HERO, PROOF, PILLARS,
    WHY_TERM_2, INSIDE, VIDEO, COACHES, GALLERY, INCLUDED, FAQS, FINAL,
} from './t20EliteData';

// ─────────────────────────────────────────────────────────────
// T20 ELITE 2027 — /t20-elite (DRAFT, not linked from anywhere)
//
// Order (mobile first): hero → proof → five message pillars → why Term 2 →
// inside the program → video → coaches and the Royals pathway → gallery →
// price and offer → sign-up → FAQs → final call. All copy and facts are in
// ./t20EliteData.js.
//
// Look: dark navy with the navy → blue → pink gradient, solid white type with
// Royals Pink words, the trumpeting lion used large, and one diagonal line that
// runs behind every section.
// ─────────────────────────────────────────────────────────────

const SECTIONS = ['hero', 'proof', 'pillars', 'why', 'inside', 'video', 'coaches', 'gallery', 'price', 'register-pay', 'faq', 'final'];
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

const OfferBadge = () => (offerLive() ? (
    <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/25 bg-rr-navy/70 px-4 py-2 backdrop-blur-sm">
        <span className="text-xs font-black uppercase tracking-widest text-white">{OFFER.badge}</span>
        <span className="text-xs font-bold text-rr-light-pink">ends {OFFER.deadlineShort}<Tbc /></span>
    </div>
) : null);

const Hero = () => (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-rr-navy">
        <img src={HERO.img} alt={HERO.imgAlt} fetchPriority="high" className="absolute right-0 top-0 h-[62%] w-full object-cover sm:h-full sm:w-[66%]" style={{ objectPosition: HERO.imgPos }} />
        {/* Phone: photo on top, fading down into navy. Desktop: photo on the right, fading left. */}
        <div className="absolute inset-0 sm:hidden" style={{ backgroundImage: 'linear-gradient(180deg, rgba(0,29,72,.35) 0%, rgba(0,29,72,.15) 22%, rgba(0,29,72,.9) 52%, #001D48 62%)' }} />
        <div className="absolute inset-0 hidden sm:block" style={{ backgroundImage: 'linear-gradient(90deg, #001D48 0%, #001D48 34%, rgba(0,29,72,.72) 50%, rgba(18,38,170,.18) 74%, rgba(225,31,143,.28) 100%)' }} />
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-0 h-[58%] w-auto opacity-[0.08] sm:-left-24 sm:h-[88%]" />
        <Line />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-12 pt-36 sm:px-8 sm:pb-20">
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
            <p className="mt-4 text-sm font-black uppercase tracking-[0.2em] text-white">
                {PROGRAM.name} {PROGRAM.year}<Tbc when={PROGRAM.nameTbc} />
            </p>
            <h1 className="mt-3 text-[17vw] font-black uppercase leading-[0.86] tracking-tight text-white sm:text-[112px]">
                {HERO.title.map((w, i) => <span key={w} className={`block ${i === HERO.accentWord ? 'text-rr-pink' : ''}`}>{w}</span>)}
            </h1>
            <p className="mt-6 max-w-md text-base font-semibold leading-relaxed text-white/90 sm:text-lg">{HERO.sub}</p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-xs font-black uppercase tracking-widest text-white">
                <li>{PROGRAM.startShort}</li><li className="text-rr-pink">/</li>
                <li>{PROGRAM.weeks} weeks</li><li className="text-rr-pink">/</li>
                <li>{PROGRAM.ages}</li><li className="text-rr-pink">/</li>
                <li>{PROGRAM.city}</li>
            </ul>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Btn>{CTA}</Btn>
                <OfferBadge />
            </div>
        </div>
    </section>
);

const Proof = () => (
    <section className="relative" style={GRADIENT}>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-10 sm:grid-cols-4 sm:px-8">
            {PROOF.map((p) => (
                <div key={p.label}>
                    <p className="text-4xl font-black leading-none text-white sm:text-5xl">{p.big}</p>
                    <p className="mt-2 max-w-[11rem] text-xs font-bold uppercase tracking-wider text-white/85">{p.label}</p>
                </div>
            ))}
        </div>
    </section>
);

const Pillars = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line flip />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>What players learn</Eyebrow>
            <H2 className="mt-4 max-w-3xl">Five things the <span className="text-rr-pink">modern</span> game asks for.</H2>
            <div className="mt-14 space-y-16 sm:space-y-24">
                {PILLARS.map((p, i) => (
                    <article key={p.key} className={`grid items-center gap-6 sm:grid-cols-12 sm:gap-10 ${i % 2 ? 'sm:[&>*:first-child]:order-2' : ''}`}>
                        <div className="sm:col-span-7">
                            <img src={p.img} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[16/10]" style={{ objectPosition: p.pos }} />
                        </div>
                        <div className="sm:col-span-5">
                            <p className="text-6xl font-black leading-none text-rr-pink sm:text-7xl">0{i + 1}</p>
                            <h3 className="mt-3 text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">{p.title}</h3>
                            <p className="mt-4 text-base font-medium leading-relaxed text-white/80">{p.body}</p>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    </section>
);

const Why = () => (
    <section className="relative overflow-hidden py-20 sm:py-28" style={GRADIENT}>
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -right-16 top-1/2 h-[120%] w-auto -translate-y-1/2 opacity-[0.12]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <H2>{WHY_TERM_2.title}</H2>
            <p className="mt-4 max-w-md text-lg font-semibold text-white/90">{WHY_TERM_2.intro}</p>
            <div className="mt-12 grid gap-5 sm:grid-cols-3">
                {WHY_TERM_2.items.map((it) => (
                    <div key={it.n} className="rounded-2xl border border-white/15 bg-rr-navy/60 p-7">
                        <p className="text-sm font-black tracking-widest text-rr-light-pink">{it.n}</p>
                        <h3 className="mt-3 text-2xl font-black uppercase leading-tight text-white">{it.title}</h3>
                        <p className="mt-3 text-sm font-medium leading-relaxed text-white/85">{it.body}</p>
                    </div>
                ))}
            </div>
        </div>
    </section>
);

const Inside = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>The twelve weeks</Eyebrow>
            <H2 className="mt-4">{INSIDE.title}</H2>
            <p className="mt-4 max-w-lg text-lg font-semibold text-white/85">{INSIDE.intro}</p>
            <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {INSIDE.pillars.map((p) => (
                    <div key={p.name} className="border-t-2 border-rr-pink pt-5">
                        <h3 className="text-2xl font-black uppercase text-white">{p.name}<Tbc when={p.tbc} /></h3>
                        <p className="mt-2 text-base font-medium leading-relaxed text-white/80">{p.body}</p>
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
        </div>
    </section>
);

const Video = () => (
    <section className="bg-rr-dark py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <H2 className="text-center">{VIDEO.title}</H2>
            <video className="mx-auto mt-10 aspect-[9/16] w-full max-w-xs rounded-2xl bg-black object-cover" controls playsInline preload="none" poster={VIDEO.poster}>
                <source src={VIDEO.src} type="video/mp4" />
            </video>
            {DRAFT && <p className="mt-3 text-center text-xs font-bold text-amber-300">{VIDEO.caption}</p>}
        </div>
    </section>
);

const Coaches = () => (
    <section className="relative bg-rr-navy py-20 sm:py-28">
        <Line flip />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Eyebrow>Coaches</Eyebrow>
            <H2 className="mt-4">{COACHES.title}</H2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
                {COACHES.people.map((c) => (
                    <div key={c.name} className="flex gap-5 rounded-2xl border border-white/15 bg-white/[0.04] p-5">
                        <img src={c.img} alt={c.name} loading="lazy" className="h-28 w-24 shrink-0 rounded-xl object-cover object-top sm:h-36 sm:w-28" />
                        <div>
                            <h3 className="text-xl font-black uppercase text-white">{c.name}</h3>
                            <p className="mt-1 text-xs font-black uppercase tracking-widest text-rr-light-pink">{c.role}<Tbc when={c.roleTbc} /></p>
                            <ul className="mt-3 space-y-1">
                                {c.facts.map((f) => <li key={f} className="text-sm font-medium text-white/80">{f}</li>)}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
            <a href="/coaches" className="mt-5 inline-block text-sm font-bold text-rr-light-pink underline">Meet the full coaching team</a>
            <div className="mt-14 grid items-center gap-8 sm:grid-cols-2">
                <img src={COACHES.royals.img} alt={COACHES.royals.alt} loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />
                <div>
                    <h3 className="text-3xl font-black uppercase leading-tight text-white">{COACHES.royals.title}</h3>
                    <p className="mt-4 text-base font-medium leading-relaxed text-white/80">{COACHES.royals.body}<Tbc /></p>
                </div>
            </div>
        </div>
    </section>
);

const Gallery = () => (
    <section className="bg-rr-dark py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <H2>On the ground</H2>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {GALLERY.map((g, i) => (
                    <img key={g.img} src={g.img} alt={g.alt} loading="lazy" style={{ objectPosition: g.pos }}
                        className={`w-full rounded-xl object-cover ${i === 0 || i === 5 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'}`} />
                ))}
            </div>
        </div>
    </section>
);

const Price = () => (
    <section className="relative overflow-hidden py-20 sm:py-28" style={GRADIENT}>
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute -left-10 top-1/2 h-[110%] w-auto -translate-y-1/2 opacity-[0.10]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 sm:grid-cols-2 sm:px-8">
            <div>
                <Eyebrow><span className="text-white">Price</span></Eyebrow>
                {offerLive() ? (
                    <>
                        <H2 className="mt-4">{OFFER.headline}</H2>
                        <p className="mt-5 max-w-md text-base font-semibold leading-relaxed text-white/90">{OFFER.body}</p>
                        <p className="mt-4 text-sm font-black uppercase tracking-widest text-white">Offer ends {OFFER.deadlineLabel}<Tbc /></p>
                    </>
                ) : <H2 className="mt-4">One price. Everything in it.</H2>}
            </div>
            <div className="rounded-3xl border border-white/20 bg-rr-navy/75 p-7 backdrop-blur-sm sm:p-9">
                <p className="text-xs font-black uppercase tracking-widest text-rr-light-pink">{PROGRAM.name} {PROGRAM.year}, per player</p>
                <p className="mt-2 text-6xl font-black leading-none text-white sm:text-7xl">{money(PRICE.offer)}</p>
                <p className="mt-2 text-sm font-bold text-white/80">incl. GST. The 2026 price, held for 2027.<Tbc /></p>
                <ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
                    {INCLUDED.map((t) => (
                        <li key={t} className="flex gap-3 text-sm font-semibold text-white"><Check className="mt-0.5 h-4 w-4 shrink-0 text-rr-pink" strokeWidth={3} />{t}</li>
                    ))}
                </ul>
                <p className="mt-6 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">
                    Performance Squad members: {money(PRICE.member)} incl. GST, with 12 weeks of squad fees off.<Tbc />
                </p>
                <p className="mt-3 text-xs font-medium text-white/70">
                    Players train in the Royals Academy training shirt. If your player needs one it is $29.95 incl. GST, added at booking. No other fees.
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
            </div>
        </section>
    );
};

const Final = () => (
    <section className="relative overflow-hidden bg-rr-navy py-24 text-center sm:py-32">
        <img src={LION} alt="" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.08]" />
        <Line />
        <div className="relative mx-auto max-w-3xl px-5">
            <H2>{FINAL.title}</H2>
            <p className="mt-5 text-base font-semibold text-white/85">
                {PROGRAM.start}. {FINAL.body}
                {offerLive() && <> The 2026 price ends {OFFER.deadlineLabel}.</>}
            </p>
            <Btn className="mt-9">{CTA}</Btn>
            <p className="mt-10 text-sm font-black uppercase tracking-[0.3em] text-rr-pink">Halla Bol!</p>
        </div>
    </section>
);

const T20Elite = () => {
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
                <div id="pillars"><Pillars /></div>
                <div id="why"><Why /></div>
                <div id="inside"><Inside /></div>
                <div id="video"><Video /></div>
                <div id="coaches"><Coaches /></div>
                <div id="gallery"><Gallery /></div>
                <div id="price"><Price /></div>
                <div id="register-pay" className="scroll-mt-24"><T20EliteForm venues={VENUES} /></div>
                <div id="faq"><Faq /></div>
                <div id="final"><Final /></div>
                <div id="partners"><PartnerStack theme="dark" /></div>
            </main>
            <Footer />
            {!DRAFT && <StickyCTA label={CTA} />}
        </div>
    );
};

export default T20Elite;
