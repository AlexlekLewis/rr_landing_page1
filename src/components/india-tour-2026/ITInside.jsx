import React from 'react';
import ITSectionHeader from './ITSectionHeader';
import { useCarousel, CarouselTrack, CarouselControls } from './ITCarousel';
import { HPC_SLIDES } from './itMedia';

// "The Royals Experience": the 20-slide HPC camp carousel, straight under the hero
// so the first thing a family does is look inside the centre, then register
// (Andy, 2 Dec 2026). The last slide is the call to action: tapping it goes to the form.

const scrollToRegister = () =>
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });

const ITInside = ({ copy }) => {
    const c = copy.inside;
    const carousel = useCarousel(HPC_SLIDES.length);
    if (!HPC_SLIDES.length) return null;
    const last = HPC_SLIDES.length - 1;

    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} lead={c.lead} />

                <div className="mt-8 md:mt-10">
                    <CarouselTrack carousel={carousel} label={c.carouselLabel}>
                        {HPC_SLIDES.map((s, i) => {
                            const img = (
                                <img
                                    src={s.src}
                                    srcSet={`${s.small} 720w, ${s.src} 1080w`}
                                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 80vw"
                                    width="1080"
                                    height="1350"
                                    alt={s.alt}
                                    loading={i < 3 ? 'eager' : 'lazy'}
                                    decoding="async"
                                    className="block w-full h-auto"
                                />
                            );
                            return (
                                <div
                                    key={i}
                                    data-slide
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${i + 1} of ${HPC_SLIDES.length}`}
                                    className="snap-start shrink-0 basis-[80%] sm:basis-[46%] lg:basis-[calc((100%-2rem)/3)] overflow-hidden rounded-2xl bg-rr-navy ring-1 ring-rr-dark/10"
                                >
                                    {i === last ? (
                                        <button
                                            type="button"
                                            onClick={scrollToRegister}
                                            data-cta="inside-last-slide"
                                            className="block w-full"
                                        >
                                            {img}
                                        </button>
                                    ) : (
                                        img
                                    )}
                                </div>
                            );
                        })}
                    </CarouselTrack>
                    <CarouselControls
                        carousel={carousel}
                        total={HPC_SLIDES.length}
                        prevLabel={c.prevLabel}
                        nextLabel={c.nextLabel}
                        idPrefix="inside"
                    />
                </div>
            </div>
        </section>
    );
};

export default ITInside;
