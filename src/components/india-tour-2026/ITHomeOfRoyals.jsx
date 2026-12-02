import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ITSectionHeader from './ITSectionHeader';
import ITRegisterButton from './ITRegisterButton';
import { VideoCard } from './ITVideos';
import { ON_SITE_PHOTOS } from './itMedia';

// "Step Into The Home Of The Rajasthan Royals": the HPC promo video beside the story
// of the centre, framed as a truly immersive experience (Andy, 1 Dec 2026), then
// "Everything Is On Site": hotel, restaurant and cafe, IPL trials ground, pitches,
// nets, gym and recovery, the Royals change room and the museum.
// One simple outline icon per on-site item, in the order of copy.home.onSite.
const ON_SITE_ICONS = [
    'M3 21h18M5 21V7l7-4 7 4v14M9 21v-4h6v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01', // hotel
    'M6 3v8a2 2 0 002 2h0a2 2 0 002-2V3M8 13v8M16 3c-1.7 0-3 2-3 5s1.3 4 3 4v9', // restaurant
    'M12 15l-3 3m3-3l3 3m-3-3V9m0 0a3 3 0 100-6 3 3 0 000 6z', // trials (player)
    'M4 6h16M4 12h16M4 18h16', // pitches
    'M4 4h16v16H4zM4 9h16M4 14h16M9 4v16M14 4v16', // nets
    'M3 12h4l2-5 4 10 2-5h6', // gym / recovery
    'M8 3h8l1 5H7l1-5zM7 8v13h10V8', // change room
    'M4 21h16M5 10h14M6 10v8M10 10v8M14 10v8M18 10v8M12 3l8 5H4l8-5z', // museum
];

const ITHomeOfRoyals = ({ copy }) => {
    const c = copy.home;
    const [activeId, setActiveId] = useState(null);

    return (
        <section className="relative py-20 md:py-24 bg-rr-navy overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-rr-pink to-transparent" />
            <div className="max-w-6xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,340px)_1fr] gap-10 lg:gap-16 items-center">
                    {/* Portrait video, same player as the home page */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="order-2 lg:order-1 w-full max-w-[300px] sm:max-w-[340px] mx-auto"
                    >
                        <VideoCard v={c.video} id="home" activeId={activeId} setActiveId={setActiveId} />
                    </motion.div>

                    {/* The story */}
                    <div className="order-1 lg:order-2">
                        <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} dark />
                        <div className="space-y-4">
                            {c.paragraphs.map((t, i) => (
                                <motion.p
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.1 + i * 0.06 }}
                                    className={`text-base md:text-lg font-medium leading-relaxed ${i === c.paragraphs.length - 1 ? 'text-white' : 'text-white/75'}`}
                                >
                                    {t}
                                </motion.p>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Everything on site (Andy, 1 Dec 2026) */}
                <div className="mt-14">
                    <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-5">{c.onSiteHeading}</p>
                    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        {c.onSite.map((f, i) => {
                            const photo = ON_SITE_PHOTOS[i];
                            return (
                                <motion.li
                                    key={f.title}
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.04 * i }}
                                    className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-rr-blue/40 to-rr-pink/30"
                                >
                                    {photo ? (
                                        <img
                                            src={photo}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    ) : (
                                        <span className="absolute top-4 left-4 w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={ON_SITE_ICONS[i % ON_SITE_ICONS.length]} />
                                            </svg>
                                        </span>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-rr-navy via-rr-navy/45 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-5">
                                        <span className="block w-7 h-0.5 bg-rr-pink mb-2" />
                                        <h3 className="text-base md:text-xl font-black text-white uppercase tracking-tight leading-[1.05] drop-shadow">
                                            {f.title}
                                        </h3>
                                        <p className="mt-1 text-[11px] md:text-sm text-white/85 font-semibold leading-snug">{f.body}</p>
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ul>
                </div>

                <div className="mt-10">
                    <ITRegisterButton label={copy.hero.cta} id="home-of-royals-register" />
                </div>
            </div>
        </section>
    );
};

export default ITHomeOfRoyals;
