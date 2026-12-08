import React, { useRef, useState } from 'react';

// The approved 48-second HPC promo film (Video Studio agent, 2 Dec 2026), in the hero so anyone
// landing on /tours can play it (Andy: "a web and phone-based version of our video").
//   wide  = 16:9 full-frame cut (laptops, landscape screens) /tours/hpc-promo-16x9-full.mp4
//           (Video Studio agent, 7 Dec 2026, approved by Andy; replaced the side-panel cut)
//   tall  = 9:16 phone cut (phones)      /tours/hpc-promo-9x16.mp4
// Nothing downloads until play is pressed (preload="none"), so the page stays fast on mobile data.
const FILMS = {
    wide: { src: '/tours/hpc-promo-16x9-full.mp4', poster: '/tours/hpc-promo-16x9-full.jpg', aspect: 'aspect-video' },
    tall: { src: '/tours/hpc-promo-9x16.mp4', poster: '/tours/hpc-promo-9x16.jpg', aspect: 'aspect-[9/16]' },
};

const ITHeroFilm = ({ variant = 'wide', className = '', onPlay }) => {
    const f = FILMS[variant];
    const ref = useRef(null);
    const [started, setStarted] = useState(false);

    const play = () => {
        const el = ref.current;
        if (!el) return;
        setStarted(true);
        el.controls = true;
        el.play().catch(() => { /* the browser's own play button is showing now */ });
        try { onPlay?.(variant); } catch { /* never blocks */ }
    };

    return (
        <figure className={`relative overflow-hidden rounded-3xl border-4 border-white/10 bg-black shadow-[0_32px_80px_rgba(0,0,0,0.55)] ${f.aspect} ${className}`} data-hero-film={variant}>
            <video
                ref={ref}
                src={f.src}
                poster={f.poster}
                preload="none"
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
                aria-label="Rajasthan Royals High Performance Centre: 48-second film"
            />
            {!started && (
                <button
                    type="button"
                    onClick={play}
                    data-cta={`hero-film-${variant}`}
                    className={`group absolute inset-0 flex bg-gradient-to-t from-rr-dark/70 via-transparent to-transparent ${
                        variant === 'wide' ? 'items-end justify-end p-5' : 'items-center justify-center'
                    }`}
                    aria-label="Play the 48-second film"
                >
                    <span className="w-20 h-20 rounded-full bg-rr-pink group-hover:bg-rr-light-pink shadow-[0_0_40px_rgba(229,6,149,0.55)] flex items-center justify-center transition-transform group-hover:scale-105">
                        <svg className="w-8 h-8 text-white ml-1" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                    </span>
                    <span className="absolute bottom-4 left-4 right-4 text-left text-white text-xs font-black uppercase tracking-[0.2em] drop-shadow">
                        ▶ Watch the film · 48 sec
                    </span>
                </button>
            )}
        </figure>
    );
};

export default ITHeroFilm;
