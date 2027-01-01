import React, { useState } from 'react';
import { SPIN_MEDIA } from './spinMedia';
import { VideoCard } from '../india-tour-2026/ITVideos';
import { useCarousel, CarouselTrack, CarouselControls } from '../india-tour-2026/ITCarousel';

// Photo and video strip near the top of the page, built like the Junior Royals one: the same
// portrait video player (one plays at a time) with photos the same shape between the clips.
const PhotoCard = ({ p }) => (
    <figure>
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/16]">
            <img src={p.src} alt={p.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <figcaption className="mt-4">
            <span className="block text-sm md:text-base font-black text-white uppercase tracking-wide">{p.title}</span>
            <span className="block text-xs md:text-sm text-white/60 font-medium mt-1">{p.caption}</span>
        </figcaption>
    </figure>
);

const SCMedia = () => {
    const total = SPIN_MEDIA.length;
    const base = useCarousel(total);
    // On a computer four cards show at once, so the last scroll position is card 4. Count that as
    // the end: the counter reads 7 / 7 and the Next arrow switches off.
    const [atEnd, setAtEnd] = useState(false);
    const carousel = {
        ...base,
        index: atEnd ? total - 1 : base.index,
        onScroll: (e) => {
            const el = e.currentTarget;
            base.onScroll();
            setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
        },
    };
    const [activeId, setActiveId] = useState(null);

    return (
        <section className="py-16 md:py-20 bg-rr-dark overflow-hidden" data-spin-media>
            <div className="max-w-6xl mx-auto px-6 [&_[role=region]]:scroll-px-6">
                <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight mb-8">
                    Spin <span className="text-rr-pink">in action</span>
                </h2>
                <CarouselTrack carousel={carousel} label="Photos and videos of spin bowling at the Academy">
                    {SPIN_MEDIA.map((m, i) => (
                        <div key={m.src} data-slide role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${total}`}
                            className="snap-start shrink-0 w-[72%] sm:w-[42%] md:w-[31%] lg:w-[calc((100%-3rem)/4)]">
                            {m.type === 'video'
                                ? <VideoCard v={m} id={i} activeId={activeId} setActiveId={setActiveId} />
                                : <PhotoCard p={m} />}
                        </div>
                    ))}
                </CarouselTrack>
                <CarouselControls carousel={carousel} total={total} prevLabel="Previous" nextLabel="Next" dark idPrefix="spin-media" />
            </div>
        </section>
    );
};

export default SCMedia;
