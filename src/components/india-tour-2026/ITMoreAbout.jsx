import React, { useEffect, useState } from 'react';
import { ChevronDown, HelpCircle, CalendarCheck, Landmark, PlayCircle, Users, Backpack, Tag } from 'lucide-react';
import ITQuestions from './ITQuestions';
import ITSeptember2026 from './ITSeptember2026';
import ITHomeOfRoyals from './ITHomeOfRoyals';
import ITQuote from './ITQuote';
import ITVideos from './ITVideos';
import ITCoaching from './ITCoaching';
import ITWhatToBring from './ITWhatToBring';
import ITPricing from './ITPricing';

// "Everything about the camp" (Andy, 11 Dec 2026: "World-class doesn't allow for people just to
// continually scroll and not get the information they need, especially because it's all on the
// phone"). The detail sections that used to follow one after another, about 20 phone screens,
// are now one short list. Each row opens its section; only what someone taps loads.
// Links to /tours#pricing, #coaching, #questions open that row.

const ROWS = [
    { id: 'questions', title: 'Questions & answers', teaser: 'Safety, supervision, flights, food and more', icon: HelpCircle },
    { id: 'pricing', title: 'Prices & payment plans', teaser: 'Early Bird, member prices, pay over time', icon: Tag },
    { id: 'coaching', title: 'The coaching', teaser: 'Who coaches and what a day looks like', icon: Users },
    { id: 'home-of-the-royals', title: 'The High Performance Centre', teaser: 'Where players train, stay and eat', icon: Landmark },
    { id: 'september-2026', title: 'September 2026 tour', teaser: 'Photos from our last group in India', icon: CalendarCheck },
    { id: 'videos', title: 'Videos', teaser: 'See the centre and the players', icon: PlayCircle },
    { id: 'what-to-bring', title: 'What to bring', teaser: 'Kit, gear and the packing list', icon: Backpack },
];
const IDS = ROWS.map((r) => r.id);

const ITMoreAbout = ({ copy, onTrack }) => {
    const [open, setOpen] = useState(() => {
        const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
        return IDS.includes(h) ? h : null;
    });

    // In-page links (e.g. "see prices") open the right row.
    useEffect(() => {
        const onHash = () => {
            const h = window.location.hash.replace('#', '');
            if (!IDS.includes(h)) return;
            setOpen(h);
            setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        };
        const onOpen = (e) => { if (IDS.includes(e.detail)) setOpen(e.detail); };
        window.addEventListener('hashchange', onHash);
        window.addEventListener('rr:open-section', onOpen);
        return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('rr:open-section', onOpen); };
    }, []);

    const toggle = (id) => {
        const next = open === id ? null : id;
        setOpen(next);
        if (next) {
            try { onTrack?.('cta_click', { cta: `more-${id}` }); } catch { /* never blocks */ }
            setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        }
    };

    const body = (id) => {
        switch (id) {
            case 'questions': return <ITQuestions onTrack={onTrack} />;
            case 'pricing': return <ITPricing copy={copy} />;
            case 'coaching': return <><ITCoaching copy={copy} /><ITQuote quote={copy.quotes.changeYourGame} /></>;
            case 'home-of-the-royals': return <><ITHomeOfRoyals copy={copy} /><ITQuote quote={copy.quotes.iplStars} tone="light" /></>;
            case 'september-2026': return <ITSeptember2026 copy={copy} />;
            case 'videos': return <ITVideos copy={copy} />;
            case 'what-to-bring': return <ITWhatToBring copy={copy} />;
            default: return null;
        }
    };

    return (
        <section className="bg-slate-50 py-12 md:py-20" data-more-about>
            <div className="max-w-3xl mx-auto px-4 sm:px-6">
                <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-2 text-center">Want the detail?</p>
                <h2 className="text-3xl md:text-5xl font-black text-rr-dark uppercase tracking-tight leading-none text-center mb-7">
                    Everything about <span className="text-rr-pink">the camp</span>
                </h2>
            </div>
            <ul className="space-y-2.5">
                {ROWS.map(({ id, title, teaser, icon: Icon }) => {
                    const on = open === id;
                    return (
                        <li key={id} id={id} className="scroll-mt-20">
                            <div className="max-w-3xl mx-auto px-4 sm:px-6">
                                <button type="button" onClick={() => toggle(id)} aria-expanded={on} data-more-row={id}
                                    className={`w-full flex items-center gap-4 rounded-2xl border-2 px-4 sm:px-5 py-4 text-left transition-colors ${on ? 'border-rr-pink bg-white' : 'border-slate-200 bg-white hover:border-rr-pink/60'}`}>
                                    <span className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${on ? 'bg-rr-pink text-white' : 'bg-rr-pink/10 text-rr-pink'}`}><Icon className="w-5 h-5" /></span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-black text-rr-dark uppercase tracking-tight leading-tight">{title}</span>
                                        <span className="block mt-0.5 text-xs sm:text-sm text-rr-charcoal/70 font-medium leading-snug">{teaser}</span>
                                    </span>
                                    <ChevronDown className={`w-5 h-5 shrink-0 text-rr-charcoal/50 transition-transform ${on ? 'rotate-180 text-rr-pink' : ''}`} />
                                </button>
                            </div>
                            {on && <div className="mt-2.5 bg-white" data-more-body={id}>{body(id)}</div>}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

export default ITMoreAbout;
