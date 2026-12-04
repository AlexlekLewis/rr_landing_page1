import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// A swipeable row of slides: native scroll-snap (thumb swipe on phones, trackpad on
// desktop), arrow buttons, and a "3 / 12" counter. Used for the Elite Program photos and
// videos. Each slide is whatever the page renders; `slideClass` sets its width.
//   <Carousel label="Elite Program photos" slideClass="w-[86%] sm:w-[46%]">{slides}</Carousel>
const Carousel = ({ label, slideClass = 'w-[86%] sm:w-[46%] lg:w-[38%]', children }) => {
    const track = useRef(null);
    const slides = React.Children.toArray(children);
    const [at, setAt] = useState(0);

    const onScroll = useCallback(() => {
        const el = track.current;
        if (!el || !el.children.length) return;
        const w = el.children[0].getBoundingClientRect().width + 16;
        setAt(Math.min(slides.length - 1, Math.round(el.scrollLeft / w)));
    }, [slides.length]);

    useEffect(() => {
        const el = track.current;
        el?.addEventListener('scroll', onScroll, { passive: true });
        return () => el?.removeEventListener('scroll', onScroll);
    }, [onScroll]);

    const go = (dir) => {
        const el = track.current;
        if (!el) return;
        const next = Math.max(0, Math.min(slides.length - 1, at + dir));
        el.children[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    };

    const arrow = 'flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/30 text-white transition-colors hover:border-rr-pink hover:bg-rr-pink disabled:opacity-30 disabled:hover:border-white/30 disabled:hover:bg-transparent';

    return (
        <div role="region" aria-roledescription="carousel" aria-label={label}>
            <div ref={track}
                className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-2 sm:-mx-8 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {slides.map((s, i) => (
                    <div key={i} className={`shrink-0 snap-start ${slideClass}`} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
                        {s}
                    </div>
                ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4">
                <p className="text-sm font-black tabular-nums tracking-widest text-white/70">
                    <span className="text-white">{String(at + 1).padStart(2, '0')}</span> / {String(slides.length).padStart(2, '0')}
                </p>
                <div className="flex gap-3">
                    <button type="button" className={arrow} onClick={() => go(-1)} disabled={at === 0} aria-label="Previous"><ChevronLeft className="h-5 w-5" /></button>
                    <button type="button" className={arrow} onClick={() => go(1)} disabled={at >= slides.length - 1} aria-label="Next"><ChevronRight className="h-5 w-5" /></button>
                </div>
            </div>
        </div>
    );
};

export default Carousel;
