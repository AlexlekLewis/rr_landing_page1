import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import NewsCard from './NewsCard';
import { CoachsCornerShelf } from './CoachsCorner';
import { useStories } from './news';
import { hasShelf, inTopic, isCoachsCorner, liveTopics } from './topics';
import usePageAnalytics from '../../hooks/usePageAnalytics';

// /news: every story, newest first. The newest is the big featured card, then the Coach's Corner
// shelf. The buttons under the heading show one group (topics.js). Stories: newsStories.js.
const SECTIONS = ['hero', 'stories', 'coachs-corner', 'programs'];

const Grid = ({ stories }) => stories.length > 0 && (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${stories.length >= 3 ? 'lg:grid-cols-3' : ''} gap-5`}>
        {stories.map((s) => <NewsCard key={s.id} story={s} />)}
    </div>
);

export const ProgramsCta = () => (
    <section id="programs-cta" className="py-16 md:py-20 bg-rr-dark scroll-mt-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
            <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-3">Play the Royals Way</p>
            <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Find your <span className="text-rr-pink">program</span></h2>
            <p className="text-white/70 font-medium mt-4 max-w-xl mx-auto">Junior coaching, representative squads, private coaching and tours, across Melbourne.</p>
            <a href="/programs" data-cta="news-explore-programs"
                className="mt-8 inline-flex items-center bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm rounded-full px-8 py-4 transition-colors">
                Explore programs
            </a>
        </div>
    </section>
);

const NewsPage = () => {
    usePageAnalytics('/news', { sections: SECTIONS });
    useEffect(() => { window.scrollTo(0, 0); }, []);
    const { stories } = useStories();
    const [params, setParams] = useSearchParams();
    const topics = liveTopics(stories);
    const show = topics.some((t) => t.id === params.get('show')) ? params.get('show') : null;
    // Only `show` changes, so campaign tags in the link (utm_...) are kept.
    const choose = (id) => setParams((p) => { if (id) p.set('show', id); else p.delete('show'); return p; }, { replace: true, preventScrollReset: true });
    // On "Everything", Coach's Corner has its own shelf, so its pieces aren't listed twice.
    const shelf = !show && hasShelf(stories);
    const [lead, ...rest] = shelf ? stories.filter((s) => !isCoachsCorner(s)) : inTopic(stories, show);

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            <Navbar variant="coaches" navLinksOverride={[]} ctaLabelOverride="EXPLORE PROGRAMS" ctaTargetOverride="programs-cta" />
            <main className="flex-1 w-full overflow-hidden">
                <section id="hero" className="pt-32 md:pt-40 pb-10 bg-slate-50">
                    <div className="max-w-6xl mx-auto px-6">
                        <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-3">Rajasthan Royals Academy Melbourne</p>
                        <h1 className="text-4xl md:text-6xl font-black text-rr-dark uppercase tracking-tight">News &amp; <span className="text-rr-pink">features</span></h1>
                        <p className="text-rr-charcoal font-medium mt-4 max-w-2xl">Coaching advice, our players’ best performances, and what is happening across the Academy and the wider Royals family.</p>
                        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Show stories about">
                            {[{ id: null, label: 'Everything' }, ...topics].map((t) => (
                                <button key={t.id || 'all'} type="button" onClick={() => choose(t.id)} aria-pressed={show === t.id} data-cta={`news-show-${t.id || 'all'}`}
                                    className={`min-h-11 rounded-full px-5 text-sm font-bold border transition-colors ${show === t.id ? 'bg-rr-dark text-white border-rr-dark' : 'bg-white text-rr-dark border-slate-300 hover:border-rr-pink hover:text-rr-pink'}`}>
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
                <section id="stories" className="py-12 md:py-16">
                    <div className="max-w-6xl mx-auto px-6 space-y-6">
                        {lead ? <NewsCard story={lead} lead /> : <p className="text-rr-charcoal">No stories yet. Check back soon.</p>}
                        <Grid stories={show ? rest : rest.slice(0, 3)} />
                    </div>
                </section>
                {shelf && <CoachsCornerShelf stories={stories} onShowAll={() => { choose('coachs-corner'); window.scrollTo(0, 0); }} />}
                <section className="py-12 md:py-16">
                    <div className="max-w-6xl mx-auto px-6 space-y-6">
                        {!show && <Grid stories={rest.slice(3)} />}
                        <p className="pt-2 text-sm text-rr-charcoal/70">
                            Looking for photos and videos? They are on the <Link to="/#photos" className="font-bold text-rr-pink hover:underline">home page</Link>.
                        </p>
                    </div>
                </section>
                <ProgramsCta />
            </main>
            <PartnerStack />
            <Footer />
        </div>
    );
};

export default NewsPage;
