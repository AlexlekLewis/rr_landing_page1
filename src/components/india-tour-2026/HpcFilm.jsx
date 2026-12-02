import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, VolumeX, Play, X } from 'lucide-react';
import { VIDEO } from './hpcHubCopy';

// Andy's approved HPC promo films (unedited; web copies in public/tours, 720x1280).
//   PromoLoop     the 15s film: muted, autoplay, loop, inline, with a clear "Sound on" control.
//                 Turning the sound on starts the film again, so the voice-over is heard from
//                 the start. Reduced-motion visitors get the poster and a play button instead.
//   FullFilmModal the 48s film with sound, in a modal (no third-party embeds).

const prefersReducedMotion = () => {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

// className must set the position (e.g. 'absolute inset-0', or 'relative aspect-[9/16]').
export const PromoLoop = ({ className = 'relative', rounded = 'rounded-3xl', soundControl = true, controlClass = 'right-3 bottom-3', paused = false, label = 'Rajasthan Royals High Performance Centre Camp film', onSound }) => {
    const ref = useRef(null);
    const [muted, setMuted] = useState(true);
    const [playing, setPlaying] = useState(false);
    const [still] = useState(prefersReducedMotion);

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        // React doesn't always reflect `muted` onto the element, and iOS only autoplays muted video.
        v.muted = muted;
        if (paused) { v.pause(); return; }
        if (!still || !muted) v.play().catch(() => { /* autoplay blocked: the poster shows */ });
    }, [paused, still, muted]);

    const toggleSound = () => {
        const v = ref.current;
        if (!v) return;
        const next = !muted;
        v.muted = next;
        if (!next) {
            v.currentTime = 0;
            v.play().catch(() => {});
        }
        setMuted(next);
        onSound?.(!next);
    };

    return (
        <div className={`overflow-hidden bg-rr-dark ${rounded} ${className}`}>
            <video
                ref={ref}
                className="absolute inset-0 w-full h-full object-cover"
                src={VIDEO.short.src}
                poster={VIDEO.short.poster}
                muted
                loop
                playsInline
                autoPlay={!still}
                preload={still ? 'none' : 'auto'}
                aria-label={label}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onClick={soundControl ? toggleSound : undefined}
            />
            {soundControl && (
                <button
                    type="button"
                    onClick={toggleSound}
                    data-cta={muted ? 'hpc-video-sound-on' : 'hpc-video-sound-off'}
                    aria-pressed={!muted}
                    className={`absolute ${controlClass} z-10 inline-flex items-center gap-2 rounded-full bg-rr-dark/70 backdrop-blur-sm border border-white/25 text-white px-4 py-2.5 text-xs font-black uppercase tracking-widest hover:bg-rr-pink hover:border-rr-pink transition-colors`}
                >
                    {muted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
                    {muted ? 'Sound on' : 'Sound off'}
                </button>
            )}
            {still && !playing && muted && (
                <button
                    type="button"
                    onClick={toggleSound}
                    aria-label="Play the film with sound"
                    className="absolute inset-0 z-[5] flex items-center justify-center"
                >
                    <span className="w-16 h-16 rounded-full bg-rr-pink text-white flex items-center justify-center shadow-[0_0_40px_rgba(225,31,143,0.5)]">
                        <Play className="w-7 h-7 ml-1" fill="currentColor" />
                    </span>
                </button>
            )}
        </div>
    );
};

export const FullFilmModal = ({ open, onClose }) => {
    const closeRef = useRef(null);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [open, onClose]);

    if (!open || typeof document === 'undefined') return null;
    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label="The full HPC Camp film, 48 seconds"
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={onClose}
            data-full-film
        >
            <div className="relative h-full max-h-[min(88svh,900px)] aspect-[9/16] max-w-full" onClick={(e) => e.stopPropagation()}>
                <video
                    className="w-full h-full rounded-2xl bg-black object-contain"
                    src={VIDEO.full.src}
                    poster={VIDEO.full.poster}
                    controls
                    autoPlay
                    playsInline
                />
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close the film"
                    className="absolute -top-2 -right-2 sm:-right-14 sm:top-0 w-11 h-11 rounded-full bg-white text-rr-dark flex items-center justify-center shadow-lg hover:bg-rr-pink hover:text-white transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>,
        document.body,
    );
};
