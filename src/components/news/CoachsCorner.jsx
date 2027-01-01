import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { storyPath } from './news';
import { isCoachsCorner } from './topics';

// Coach's Corner: one coaching point from one of our coaches, as a short film and an article.
// A Coach's Corner story adds `coach` { name, role, img, href } and `points` [{ label, text }]
// (the lesson in short) to the usual fields in newsStories.js.

/** The lesson in short: numbered points above the article. */
export const LessonPoints = ({ points }) => (
    <section aria-label="The lesson in short" className="mb-8 rounded-2xl bg-rr-dark text-white p-5 md:p-7">
        <h2 className="mb-4 text-[11px] font-black uppercase tracking-[0.2em] text-white/70">The lesson in short</h2>
        <ol className="grid gap-4 sm:grid-cols-2">
            {points.map((p, i) => (
                <li key={p.label} className="flex gap-3">
                    <span className="text-3xl font-black leading-none text-rr-pink tabular-nums" aria-hidden="true">{i + 1}</span>
                    <span>
                        <b className="block text-sm font-black uppercase tracking-wide">{p.label}</b>
                        <span className="block text-sm leading-relaxed text-white/85">{p.text}</span>
                    </span>
                </li>
            ))}
        </ol>
    </section>
);

/** Who is teaching, under the headline. */
export const CoachByline = ({ coach }) => {
    const inner = (
        <>
            <img src={coach.img} alt="" className="w-14 h-14 rounded-full object-cover bg-slate-200" style={{ objectPosition: coach.pos || '50% 20%' }} />
            <span>
                <b className="block font-black text-rr-dark">{coach.name}</b>
                <span className="block text-sm text-rr-charcoal/80">{coach.role}</span>
            </span>
        </>
    );
    return coach.href
        ? <a href={coach.href} data-cta="news-coach-byline" className="mb-6 flex items-center gap-3 hover:opacity-80">{inner}</a>
        : <div className="mb-6 flex items-center gap-3">{inner}</div>;
};

/** The newest Coach's Corner pieces, on /news. Hidden until there are two. */
export const CoachsCornerShelf = ({ stories, onShowAll }) => {
    const items = stories.filter(isCoachsCorner).slice(0, 3);
    if (items.length < 2) return null;
    return (
        <section id="coachs-corner" className="bg-rr-dark text-white py-12 md:py-16 scroll-mt-24">
            <div className="max-w-6xl mx-auto px-6">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Coach’s <span className="text-rr-pink">Corner</span></h2>
                        <p className="mt-2 text-white/75 font-medium max-w-xl">One coaching point at a time, from the people who coach our players. Watch it, then take it to your next session.</p>
                    </div>
                    <button type="button" onClick={onShowAll} data-cta="news-coachs-corner-all"
                        className="inline-flex items-center gap-2 py-2.5 text-xs md:text-sm font-black uppercase tracking-widest hover:text-rr-pink transition-colors">
                        All Coach’s Corner <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
                <div className={`grid gap-6 sm:grid-cols-2 ${items.length === 3 ? 'lg:grid-cols-3' : ''}`}>
                    {items.map((s) => (
                        <Link key={s.id} to={storyPath(s.id)} data-cta={`news-coachs-corner-${s.id}`}
                            className="group block rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-rr-pink/60">
                            <span className="relative block aspect-video overflow-hidden rounded-2xl bg-black/40">
                                <img src={s.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                {s.video && (
                                    <span className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-rr-pink flex items-center justify-center">
                                        <Play className="w-5 h-5 text-white ml-0.5" fill="white" aria-hidden="true" />
                                    </span>
                                )}
                            </span>
                            <span className="mt-4 block text-lg font-black leading-tight group-hover:text-rr-light-pink">{s.title}</span>
                            {s.coach && <span className="mt-1.5 block text-sm text-white/75">With {s.coach.name}</span>}
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};
